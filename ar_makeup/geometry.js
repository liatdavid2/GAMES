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
 const shadowTop=eyes.map((ids,s)=>ids.map((_,i)=>500+s*16+i));
 const shadowRings=eyes.map((ids,s)=>[...ids,...shadowTop[s].slice().reverse()]);
 function withShadow(pts){const q=pts.slice();for(let s=0;s<2;s++){const eye=eyes[s],brow=brows[s];for(let i=0;i<eye.length;i++){const e=pts[eye[i]],j=i/(eye.length-1)*(brow.length-1),k=Math.floor(j),f=j-k,a=pts[brow[k]],b=pts[brow[Math.min(k+1,brow.length-1)]];if(!e||!a||!b)continue;const u=.30+.38*Math.sin(Math.PI*i/(eye.length-1));q[shadowTop[s][i]]={x:e.x+(a.x+(b.x-a.x)*f-e.x)*u,y:e.y+(a.y+(b.y-a.y)*f-e.y)*u};}}return q;}
 const shadowTriangles=eyes.flatMap((ids,s)=>ids.slice(0,-1).flatMap((v,i)=>[[v,ids[i+1],shadowTop[s][i]],[ids[i+1],shadowTop[s][i+1],shadowTop[s][i]]]));
 const lipTriangles=outer.flatMap((v,i)=>{let j=(i+1)%outer.length;return [[v,outer[j],inner[i]],[outer[j],inner[j],inner[i]]];});
 const cheekTriangles=cheeks.flatMap(({center,ring})=>ring.map((v,i)=>[center,v,ring[(i+1)%ring.length]]));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function bary(p,a,b,c){let den=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(Math.abs(den)<.0001)return null;let u=((b.y-c.y)*(p.x-c.x)+(c.x-b.x)*(p.y-c.y))/den,v=((c.y-a.y)*(p.x-c.x)+(a.x-c.x)*(p.y-c.y))/den;return [u,v,1-u-v];}
 function segment(p,a,b){let dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/Math.max(.0001,dx*dx+dy*dy),0,1);let point={x:a.x+t*dx,y:a.y+t*dy};return {t,point,d:dist(p,point)};}
 function resolve(anchor,pts){let a=anchor.ids.map(i=>pts[i]);return {x:a.reduce((s,p,i)=>s+p.x*anchor.w[i],0),y:a.reduce((s,p,i)=>s+p.y*anchor.w[i],0)};}
 function anchor(p,pts,tool,tolerance=0){const triangles=tool==='lip'?lipTriangles:tool==='shadow'?shadowTriangles:cheekTriangles;let closest=null;for(let ids of triangles){let v=ids.map(i=>pts[i]);if(v.some(p=>!p))continue;let w=bary(p,...v);if(w&&w.every(n=>n>=-1e-7))return {ids,w};if(tolerance>0&&w){for(let j=0;j<3;j++){let k=(j+1)%3,s=segment(p,v[j],v[k]);if(s.d<=tolerance&&(!closest||s.d<closest.d)){let w=[0,0,0];w[j]=1-s.t;w[k]=s.t;closest={ids,w,d:s.d};}}}}return closest;}
 function lashHit(p,pts,tol){let best=null;for(let side=0;side<eyes.length;side++)for(let i=0;i<eyes[side].length-1;i++){let ids=eyes[side],a=pts[ids[i]],b=pts[ids[i+1]];let s=segment(p,a,b);if(s.d<=tol&&(!best||s.d<best.d))best={side,i,t:s.t,d:s.d};}return best;}
 function scale(pts){return Math.max(12,dist(pts[234],pts[454]));}
 function cover(w,h,vw,vh){let s=Math.max(w/vw,h/vh);return {x:(w-vw*s)/2,y:(h-vh*s)/2,w:vw*s,h:vh*s};}
 function project(lm,rect){return withShadow(lm.map(p=>({x:rect.x+(1-p.x)*rect.w,y:rect.y+p.y*rect.h,z:p.z})));}
 return {outer,inner,cheeks,eyes,brows,shadowRings,withShadow,bary,anchor,resolve,lashHit,scale,cover,project,dist,clamp};
})();
if(typeof module!=='undefined')module.exports=MakeupGeometry;
