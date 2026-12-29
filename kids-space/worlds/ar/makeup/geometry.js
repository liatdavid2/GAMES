'use strict';
/* Local surface anchors: each dab stores its triangle and barycentric weights,
   never its screen coordinate. Reproject for every detected face frame. */
const MakeupGeometry=(()=>{
 const outer=[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146];
 const inner=[78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95];
 const cheeks=[{center:50,ring:[116,117,118,101,36,205,187,147,123]},{center:280,ring:[345,346,347,330,266,425,411,376,352]}];
 const eyes=[[33,246,161,160,159,158,157,173,133],[263,466,388,387,386,385,384,398,362]];
 // Eyelid band: derive the upper boundary from the lower eyebrow and upper eyelid.
 // Virtual vertices are recomputed each frame, so barycentric strokes follow expression and tilt.
 const brows=[[46,53,52,65,55],[276,283,282,295,285]];
 const faceOval=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
 const eyeRings=[ [...eyes[0],155,154,153,145,144,163,7], [...eyes[1],382,381,380,374,373,390,249] ];
 const browRings=[[46,53,52,65,55,107,66,105,63,70],[276,283,282,295,285,336,296,334,293,300]];
 const nostrilRings=[[98,97,2,326,327,294,278,344,440,275,4,45,220,115,48,64]];
 const shadowTop=eyes.map((ids,s)=>ids.map((_,i)=>500+s*16+i));
 const shadowRings=eyes.map((ids,s)=>[...ids,...shadowTop[s].slice().reverse()]);
 const wideCheeks=cheeks.map((c,s)=>({center:c.center,ring:c.ring.map((_,i)=>540+s*16+i)}));
 const bronzeRings=wideCheeks.map(c=>c.ring);
 // Forehead band: top oval and an inner offset boundary, above the brows.
 const forehead=[162,21,54,103,67,109,10,338,297,332,284,251,389],foreInner=forehead.map((_,i)=>590+i);
 bronzeRings[2]=[...forehead,...foreInner.slice().reverse()];
 // Separate narrow nose-side and wider jaw strips, recomputed from each face frame.
 const noseSides=[[193,122,196,3,51,45,220,115,48,64],[417,351,419,248,281,275,440,344,278,294]];
 const jawBands=[[234,93,132,58,172,136,150,149,176,148,152],[454,323,361,288,397,365,379,378,400,377,152]];
 const bronzeStrips=[...noseSides.map((edge,i)=>({edge,inner:edge.map((_,j)=>620+i*16+j),toward:i?280:50,factor:.19})),...jawBands.map((edge,i)=>({edge,inner:edge.map((_,j)=>660+i*16+j),toward:1,factor:.24}))];
 for(const {edge,inner} of bronzeStrips)bronzeRings.push([...edge,...inner.slice().reverse()]);
 function augment(pts){const q=withShadow(pts);if(!pts[454]||!pts[234])return q;for(let s=0;s<2;s++){const c=cheeks[s],a=pts[c.center];for(let i=0;i<c.ring.length;i++){const b=pts[c.ring[i]];q[wideCheeks[s].ring[i]]={x:a.x+(b.x-a.x)*1.40,y:a.y+(b.y-a.y)*1.38};}}const nose=pts[1];forehead.forEach((id,i)=>{let v=pts[id];q[foreInner[i]]={x:v.x+(nose.x-v.x)*.23,y:v.y+(nose.y-v.y)*.23};});for(const {edge,inner,toward,factor} of bronzeStrips){const a=pts[toward];edge.forEach((id,i)=>{const b=pts[id];if(a&&b)q[inner[i]]={x:b.x+(a.x-b.x)*factor,y:b.y+(a.y-b.y)*factor};});}return q;}
 const lowerEyes=[[33,7,163,144,145,153,154,155,133],[263,249,390,373,374,380,381,382,362]];
 const linePaths={liner:[outer],pencil:[...eyes,...lowerEyes],lash:eyes};
 function lineHit(p,pts,tool,tol){let best=null;for(const [side,ids] of linePaths[tool].entries()){let n=tool==='liner'?ids.length:ids.length-1;for(let i=0;i<n;i++){const a=pts[ids[i]],b=pts[ids[(i+1)%ids.length]],s=segment(p,a,b);if(s.d<=tol&&(!best||s.d<best.d))best={side,i,t:s.t,d:s.d};}}return best;}
 function lineCoverage(hit,pts,tool,radius){
   const ids=linePaths[tool][hit.side],closed=tool==='liner',n=closed?ids.length:ids.length-1;
   const lengths=[],offsets=[0];for(let i=0;i<n;i++){lengths.push(dist(pts[ids[i]],pts[ids[(i+1)%ids.length]]));offsets.push(offsets[i]+lengths[i]);}
   const total=offsets[n];if(total<.001)return [];const center=offsets[hit.i]+lengths[hit.i]*hit.t,lo=center-radius,hi=center+radius,out=[];
   for(let i=0;i<n;i++){if(lengths[i]<.001)continue;for(const shift of closed?[-total,0,total]:[0]){const a=Math.max(lo,offsets[i]+shift),b=Math.min(hi,offsets[i+1]+shift);if(b>a)out.push({side:hit.side,i,from:clamp((a-offsets[i]-shift)/lengths[i],0,1),to:clamp((b-offsets[i]-shift)/lengths[i],0,1)});}}
   return out;
 }
 function mergeLineDabs(old,added){const all=[...old,...added].sort((a,b)=>a.side-b.side||a.i-b.i||a.from-b.from),out=[];for(const d of all){const last=out[out.length-1];if(last&&last.side===d.side&&last.i===d.i&&d.from<=last.to+1e-6)last.to=Math.max(last.to,d.to);else out.push({...d});}return out;}
 function linePosition(d,pts,tool,t){const ids=linePaths[tool][d.side],a=pts[ids[d.i]],b=pts[ids[(d.i+1)%ids.length]];return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};}
 function headBasis(p){let a=p[10],b=p[152],w=scale(p),n=Math.max(1,dist(a,b));return {a,w,down:{x:(b.x-a.x)/n,y:(b.y-a.y)/n},right:{x:(b.y-a.y)/n,y:-(b.x-a.x)/n}};}
 function hairAnchor(q,p){let {a,w,down,right}=headBasis(p),x=q.x-a.x,y=q.y-a.y;return {u:(x*right.x+y*right.y)/w,v:(x*down.x+y*down.y)/w};}
 function hairResolve(d,p){let {a,w,down,right}=headBasis(p);return {x:a.x+w*(d.u*right.x+d.v*down.x),y:a.y+w*(d.u*right.y+d.v*down.y)};}
 function withShadow(pts){const q=pts.slice();for(let s=0;s<2;s++){const eye=eyes[s],brow=brows[s];for(let i=0;i<eye.length;i++){const e=pts[eye[i]],j=i/(eye.length-1)*(brow.length-1),k=Math.floor(j),f=j-k,a=pts[brow[k]],b=pts[brow[Math.min(k+1,brow.length-1)]];if(!e||!a||!b)continue;const u=.82+.13*Math.sin(Math.PI*i/(eye.length-1));q[shadowTop[s][i]]={x:e.x+(a.x+(b.x-a.x)*f-e.x)*u,y:e.y+(a.y+(b.y-a.y)*f-e.y)*u};}}return q;}
 const shadowTriangles=eyes.flatMap((ids,s)=>ids.slice(0,-1).flatMap((v,i)=>[[v,ids[i+1],shadowTop[s][i]],[ids[i+1],shadowTop[s][i+1],shadowTop[s][i]]]));
 const lipTriangles=outer.flatMap((v,i)=>{let j=(i+1)%outer.length;return [[v,outer[j],inner[i]],[outer[j],inner[j],inner[i]]];});
 const wideTriangles=wideCheeks.flatMap(({center,ring})=>ring.map((v,i)=>[center,v,ring[(i+1)%ring.length]]));
 const stripTriangles=bronzeStrips.flatMap(({edge,inner})=>edge.slice(0,-1).flatMap((v,i)=>[[v,edge[i+1],inner[i]],[edge[i+1],inner[i+1],inner[i]]]));
 const bronzeTriangles=[...wideTriangles,...forehead.slice(0,-1).flatMap((v,i)=>[[v,forehead[i+1],foreInner[i]],[forehead[i+1],foreInner[i+1],foreInner[i]]]),...stripTriangles];
 const cheekTriangles=cheeks.flatMap(({center,ring})=>ring.map((v,i)=>[center,v,ring[(i+1)%ring.length]]));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function bary(p,a,b,c){let den=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(Math.abs(den)<.0001)return null;let u=((b.y-c.y)*(p.x-c.x)+(c.x-b.x)*(p.y-c.y))/den,v=((c.y-a.y)*(p.x-c.x)+(a.x-c.x)*(p.y-c.y))/den;return [u,v,1-u-v];}
 function segment(p,a,b){let dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/Math.max(.0001,dx*dx+dy*dy),0,1);let point={x:a.x+t*dx,y:a.y+t*dy};return {t,point,d:dist(p,point)};}
 function resolve(anchor,pts){let a=anchor.ids.map(i=>pts[i]);return {x:a.reduce((s,p,i)=>s+p.x*anchor.w[i],0),y:a.reduce((s,p,i)=>s+p.y*anchor.w[i],0)};}
 function anchor(p,pts,tool,tolerance=0){const triangles=tool==='lip'?lipTriangles:tool==='shadow'?shadowTriangles:tool==='bronzer'?bronzeTriangles:pts[540]?wideTriangles:cheekTriangles;let closest=null;for(let ids of triangles){let v=ids.map(i=>pts[i]);if(v.some(p=>!p))continue;let w=bary(p,...v);if(w&&w.every(n=>n>=-1e-7))return {ids,w};if(tolerance>0&&w){for(let j=0;j<3;j++){let k=(j+1)%3,s=segment(p,v[j],v[k]);if(s.d<=tolerance&&(!closest||s.d<closest.d)){let w=[0,0,0];w[j]=1-s.t;w[k]=s.t;closest={ids,w,d:s.d};}}}}return closest;}
 function lashHit(p,pts,tol){let best=null;for(let side=0;side<eyes.length;side++)for(let i=0;i<eyes[side].length-1;i++){let ids=eyes[side],a=pts[ids[i]],b=pts[ids[i+1]];let s=segment(p,a,b);if(s.d<=tol&&(!best||s.d<best.d))best={side,i,t:s.t,d:s.d};}return best;}
 function scale(pts){return Math.max(12,dist(pts[234],pts[454]));}
 function cover(w,h,vw,vh){let s=Math.max(w/vw,h/vh);return {x:(w-vw*s)/2,y:(h-vh*s)/2,w:vw*s,h:vh*s};}
 function project(lm,rect){return augment(lm.map(p=>({x:rect.x+(1-p.x)*rect.w,y:rect.y+p.y*rect.h,z:p.z})));}
 // The mesh does not include actual ears. Estimate lobes from the lateral face contour.
 function earPose(pts,side){const ids=side===0?[234,93,132,33]:[454,323,361,263],a=pts[ids[0]],b=pts[ids[1]],c=pts[ids[2]],eye=pts[ids[3]],top=pts[10],chin=pts[152];if([a,b,c,eye,top,chin].some(q=>!q||!Number.isFinite(q.x)||!Number.isFinite(q.y)))return null;const w=scale(pts),n=Math.max(1,dist(top,chin)),down={x:(chin.x-top.x)/n,y:(chin.y-top.y)/n},right={x:down.y,y:-down.x},sign=Math.sign((a.x-pts[1].x)*right.x+(a.y-pts[1].y)*right.y)||1;const outward={x:right.x*sign,y:right.y*sign};const span=dist(a,eye),other=pts[side===0?454:234],otherEye=pts[side===0?263:33],ratio=span/Math.max(1,dist(other,otherEye));return {x:b.x*.64+c.x*.36+outward.x*w*.075,y:b.y*.64+c.y*.36+outward.y*w*.075,angle:Math.atan2(-down.x,down.y),scale:w,down,right,visible:ratio>.30};}
 function earHit(q,pts){let best=null;for(let side=0;side<2;side++){const e=earPose(pts,side);if(!e||!e.visible)continue;const d=dist(q,e);if(d<e.scale*.24&&(!best||d<best.d))best={side,d};}return best;}
 function earOffset(q,p,side){const e=earPose(p,side),dx=q.x-e.x,dy=q.y-e.y;return {u:clamp((dx*e.right.x+dy*e.right.y)/e.scale,-.18,.18),v:clamp((dx*e.down.x+dy*e.down.y)/e.scale,-.18,.18)};}
 function earResolve(e,d){return {...e,x:e.x+e.scale*((d.u||0)*e.right.x+(d.v||0)*e.down.x),y:e.y+e.scale*((d.u||0)*e.right.y+(d.v||0)*e.down.y)};}
 return {earOffset,earResolve,augment,wideCheeks,bronzeRings,linePaths,lineHit,lineCoverage,mergeLineDabs,linePosition,hairAnchor,hairResolve,earPose,earHit,outer,inner,cheeks,eyes,brows,faceOval,eyeRings,browRings,nostrilRings,shadowRings,withShadow,bary,anchor,resolve,lashHit,scale,cover,project,dist,clamp};
})();
if(typeof module!=='undefined')module.exports=MakeupGeometry;
