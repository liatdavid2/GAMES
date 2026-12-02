const assert=require('node:assert/strict'),G=require('./geometry.js');
const p=Array.from({length:478},()=>({x:0,y:0}));
function ellipse(ids,cx,cy,rx,ry){ids.forEach((id,i)=>{let a=Math.PI+i*Math.PI*2/ids.length;p[id]={x:cx+rx*Math.cos(a),y:cy+ry*Math.sin(a)};});}
ellipse(G.outer,200,240,45,19);ellipse(G.inner,200,240,30,7);
for(const [i,c] of G.cheeks.entries()){let x=i?275:125;p[c.center]={x,y:195};ellipse(c.ring,x,195,25,20);}
p[234]={x:95,y:190};p[454]={x:305,y:190};
G.eyes.forEach((ids,i)=>ids.forEach((id,j)=>{let x=i?245:120;p[id]={x:x+j*5,y:145-7*Math.sin(j*Math.PI/(ids.length-1))};}));
let lip=G.anchor({x:200,y:227},p,'lip'),blush=G.anchor({x:120,y:195},p,'blush');assert(lip&&blush);assert.equal(G.anchor({x:200,y:240},p,'lip'),null);assert.equal(G.anchor({x:200,y:195},p,'blush'),null);
const close=(a,b)=>assert(Math.abs(a-b)<1e-7);
for(const [a,expected] of [[lip,{x:200,y:227}],[blush,{x:120,y:195}]]){let q=G.resolve(a,p);close(q.x,expected.x);close(q.y,expected.y);for(let r of [0,.5,-.8,1.2]){let transform=q=>({x:35+1.4*(q.x*Math.cos(r)-q.y*Math.sin(r)),y:80+1.4*(q.x*Math.sin(r)+q.y*Math.cos(r))});let actual=G.resolve(a,p.map(transform)),target=transform(expected);close(actual.x,target.x);close(actual.y,target.y);}}
assert(G.lashHit({x:140,y:138},p,5));assert.equal(G.lashHit({x:200,y:240},p,8),null);
let rect=G.cover(300,500,640,480),q=G.project([{x:.2,y:.4}],rect)[0];close(q.x,rect.x+.8*rect.w);close(q.y,rect.y+.4*rect.h);console.log('PASS: lip/cheek regions, mouth exclusion, translation/rotation/scale anchors, lash targeting, mirrored video projection');
// Brow/upper lid strip must follow face rotation, not paint the eyeball.
G.brows.forEach((ids,i)=>ids.forEach((id,j)=>{p[id]={x:(i?245:120)+j*10,y:122-4*Math.sin(j*Math.PI/4)};}));
let s=G.withShadow(p),target={x:140,y:132};let eye=G.anchor(target,s,'shadow');assert(eye);assert.equal(G.anchor({x:140,y:150},s,'shadow'),null);assert.equal(G.anchor({x:140,y:115},s,'shadow'),null);
for(const r of [0,.5,-.8,1.2]){let tf=q=>({x:25+1.2*(q.x*Math.cos(r)-q.y*Math.sin(r)),y:17+1.2*(q.x*Math.sin(r)+q.y*Math.cos(r))});let q=G.resolve(eye,G.withShadow(p.map(tf))),v=tf(target);close(q.x,v.x);close(q.y,v.y);}
console.log('PASS: eyeshadow targeting, eye exclusion, rotation and scale');
// Expanded cheek mesh, outline brushes and head-relative hair anchors.
p[10]={x:200,y:60};p[152]={x:200,y:300};p[1]={x:200,y:170};
const wide=G.augment(p),q7={x:155,y:195};assert.equal(G.anchor(q7,p,'blush'),null);assert(G.anchor(q7,wide,'blush'));assert(G.anchor(q7,wide,'bronzer'));
assert(G.lineHit(p[G.outer[0]],wide,'liner',3));assert(G.lineHit(p[G.eyes[0][2]],wide,'pencil',3));
let hair=G.hairAnchor({x:120,y:55},wide),hr=G.hairResolve(hair,wide.map(q=>q&&({x:q.x+21,y:q.y+12})));close(hr.x,141);close(hr.y,67);
console.log('PASS: enlarged blush, bronzer, outline tools, head-relative hair anchors');
// V8: full continuous coverage even across unequal-length landmark segments.
for(const [side,ids] of G.linePaths.pencil.entries())if(side>=2)ids.forEach((id,j)=>{if(j>0&&j<ids.length-1)p[id]={x:(side===2?120:245)+j*5,y:145+7*Math.sin(j*Math.PI/(ids.length-1))};});
for(const tool of ['liner','pencil','lash'])for(const [side,ids] of G.linePaths[tool].entries()){
 const count=tool==='liner'?ids.length:ids.length-1;let merged=[];
 for(let i=0;i<count;i++){
  const a=p[ids[i]],b=p[ids[(i+1)%ids.length]];
  const n=Math.max(1,Math.ceil(G.dist(a,b)/2));
  for(let j=0;j<=n;j++)merged=G.mergeLineDabs(merged,G.lineCoverage({side,i,t:j/n},p,tool,3));
 }
 for(let i=0;i<count;i++){const v=merged.find(d=>d.i===i);assert(v,`${tool} missing ${side}:${i}`);close(v.from,0);close(v.to,1);}
 const v=merged[0],a=G.linePosition(v,p,tool,.4),tf=q=>({x:20-q.y*1.4,y:33+q.x*1.4});const b=G.linePosition(v,p.map(tf),tool,.4);close(b.x,tf(a).x);close(b.y,tf(a).y);
}
const seam=G.lineCoverage({side:0,i:0,t:0},p,'liner',4);assert(seam.some(d=>d.i===0));assert(seam.some(d=>d.i===G.outer.length-1));
const merged=G.mergeLineDabs([{side:0,i:1,from:.1,to:.4}],[{side:0,i:1,from:.3,to:.6}]);assert.deepEqual(merged,[{side:0,i:1,from:.1,to:.6}]);
console.log('PASS: V8 continuous full-path coverage, lip seam, interval merging and transformed line coordinates');
// V10: user-defined lobe adjustment follows translation, scale and head roll.
p[93]={x:91,y:202};p[132]={x:102,y:219};p[323]={x:309,y:202};p[361]={x:298,y:219};
const e=G.earPose(p,0),drop={x:e.x-8,y:e.y+5},offset=G.earOffset(drop,p,0);let adjusted=G.earResolve(e,offset);close(adjusted.x,drop.x);close(adjusted.y,drop.y);
const tf=q=>({x:20-q.y*1.4,y:33+q.x*1.4}),adjusted2=G.earResolve(G.earPose(p.map(tf),0),offset);close(adjusted2.x,tf(drop).x);close(adjusted2.y,tf(drop).y);
console.log('PASS: V10 earring custom drop offset and rotation/scale tracking');
