'use strict';
// Only the separate birthday studio uses these extensions.
const MotionStudio=(()=>{
 const lim=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,k)=>a+(b-a)*k;
 const rest=[{x:118,y:485,open:0,angle:-.5},{x:522,y:485,open:0,angle:.5}];
 const hands=rest.map(h=>({...h})),goals=rest.map(h=>({...h,seen:-1e9}));
 let model=null,pending=null,last=-1e9,videoTime=-1,mode='off',n=0,faceAt=null,tongue=0,auto=0,streak=0,manual=false;
 const sample=document.createElement('canvas');sample.width=64;sample.height=40;const sc=sample.getContext('2d',{willReadFrequently:true});
 function load(CDN){if(model)return Promise.resolve(model);if(!pending){mode='loading';pending=(async()=>{const {HandLandmarker,FilesetResolver}=await import(CDN+'/vision_bundle.mjs');const files=await FilesetResolver.forVisionTasks(CDN+'/wasm');model=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.5,minHandPresenceConfidence:.5,minTrackingConfidence:.5});mode='ready';return model;})().catch(e=>{mode='error';pending=null;console.warn('Hand tracking',e);return null});}return pending;}
 function noteFace(lm,video,scores){faceAt={x:lm[1].x,y:lm[1].y,width:Math.max(.06,Math.abs(lm[263].x-lm[33].x)),at:performance.now()};
  if(!document.getElementById('autoTongue').checked){auto=0;streak=0;return;}
  if(typeof scores.tongueOut==='number'){auto=lim(scores.tongueOut*1.6,0,1);return;}
  // Face Landmarker has no dedicated tongue landmark. Estimate visible pink/red tissue
  // protruding BELOW the lower lip. This is intentionally conservative and optional.
  const l=lm[61],r=lm[291],top=lm[13],inner=lm[14],outer=lm[17];
  const w=Math.abs(r.x-l.x)*video.videoWidth, gap=(inner.y-top.y)*video.videoHeight;
  if(w<12||gap<w*.15||Math.abs(r.y-l.y)*video.videoHeight>w*.35){auto=0;streak=0;return;}
  const x=(l.x+r.x)/2*video.videoWidth-w*.25,y=outer.y*video.videoHeight+w*.025,h=w*.36;
  if(x<0||y<0||x+w*.5>video.videoWidth||y+h>video.videoHeight){auto=0;streak=0;return;}
  try{sc.drawImage(video,x,y,w*.5,h,0,0,64,40);const d=sc.getImageData(0,0,64,40).data;let rows=0,connected=0;
    for(let j=0;j<29;j++){let count=0;for(let i=10;i<54;i++){const k=(j*64+i)*4,R=d[k],G=d[k+1],B=d[k+2];if(R>65&&R-G>27&&R-G>(R+G+B)*.066&&B>G*.82&&R-B>9)count++;}if(count>=13){rows++;connected++;}else if(connected<3)connected=0;}
    const hit=rows>=7&&connected>=3;streak=hit?Math.min(5,streak+1):Math.max(0,streak-2);auto=streak>=3?1:0;
  }catch(e){auto=0;streak=0;}
 }
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 function openness(l){let sum=0;for(const [base,mid,tip] of [[5,6,8],[9,10,12],[13,14,16],[17,18,20]]){let ratio=dist(l[base],l[tip])/Math.max(.0001,dist(l[base],l[mid])+dist(l[mid],l[tip]));sum+=lim((ratio-.55)/.35,0,1);}return sum/4;}
 function ingest(list,t){const data=list.filter(l=>l?.length===21).map(l=>({l,x:1-l[0].x}));n=data.length;let used=new Set();if(data.length===2){data.sort((a,b)=>a.x-b.x);}for(let i=0;i<data.length;i++){let {l,x}=data[i];let side=data.length===2?i:(x<(faceAt?1-faceAt.x:.5)?0:1); // mirrored screen left/right
   // Preserve association when one hand crosses the center, if it is clearly nearer its prior position.
   if(data.length===1){let prev=goals.map((g,j)=>({j,d:Math.abs(g.x-lim(x*640,52,588)),recent:t-g.seen<250})).filter(o=>o.recent).sort((a,b)=>a.d-b.d);if(prev.length&&prev[0].d<95)side=prev[0].j;}
   const wrist=l[0],mid=l[9];const px=lim(x*640,55,585),py=lim(wrist.y*640,75,550);const angle=Math.atan2(-(mid.x-wrist.x),-(mid.y-wrist.y));Object.assign(goals[side],{x:px,y:py,angle:lim(angle,-2.1,2.1),open:openness(l),seen:t});used.add(side);
  }}
 function detect(video,t){if(!model||video.readyState<2||t-last<95||video.currentTime===videoTime)return;last=t;videoTime=video.currentTime;try{ingest(model.detectForVideo(video,t).landmarks||[],t);}catch(e){console.warn(e);mode='error';model?.close();model=null;pending=null;n=0;}}
 function update(t,live){for(let i=0;i<2;i++){let g=goals[i],h=hands[i];if(!live||t-g.seen>380)g=rest[i];for(let k of ['x','y','open','angle'])h[k]=mix(h[k],g[k],.32);}if(!live||!faceAt||t-faceAt.at>450){auto=0;streak=0;}tongue=mix(tongue,manual||auto?1:0,.42);return tongue;}
 function reset(){faceAt=null;auto=0;streak=0;manual=false;tongue=0;n=0;last=-1e9;videoTime=-1;goals.forEach((g,i)=>Object.assign(g,rest[i],{seen:-1e9}));}
 function oval(c,x,y,rx,ry,fill,stroke,w=3){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
 function palette(kind){if(kind==='unicorn')return {base:'#f0ddfa',light:'#fff0fc',dark:'#a875b9',hoof:'#b878df'};let d=designs[kind];return d?{base:d.base,light:d.light,dark:d.dark}: {base:'#cfa9ea',light:'#f6e3ff',dark:'#8a69af'};}
 function arm(c,kind,i,face,front){let h=hands[i],d=palette(kind),sgn=i?1:-1,x=320+face.x+sgn*112,y=410+face.y;let wx=h.x,wy=h.y;let ex=x+sgn*54,ey=(y+wy)/2+30;const overlap=wx>205&&wx<435&&wy<420;
  if(!front){c.save();c.lineCap='round';c.lineJoin='round';for(const [color,width] of [[d.dark,34],[d.base,27],[d.light,9]]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(ex,ey,wx,wy);c.strokeStyle=color;c.lineWidth=width;c.stroke();}if(kind==='robot')oval(c,ex,ey,13,13,d.light,d.dark);c.restore();if(overlap)return;}else if(!overlap)return;
  c.save();c.translate(wx,wy);c.rotate(h.angle);const o=h.open;
  if(kind==='unicorn'){oval(c,0,-10,24,32,d.hoof,d.dark,3);oval(c,-5,-25,12,6,'#e6b2ff');c.beginPath();c.moveTo(-14,4);c.quadraticCurveTo(0,-1,14,4);c.strokeStyle='#f6c968';c.lineWidth=5;c.stroke();}
  else if(kind==='penguin'){oval(c,0,-21,19,42,d.base,d.dark);}
  else if(kind==='octopus'){oval(c,0,-14,20,32,d.base,d.dark);for(let j=0;j<3;j++)oval(c,0,-1-j*13,6,5,d.light);}
  else {c.lineCap='round';for(let j=0;j<4;j++){let x=(j-1.5)*10,tx=x*(.85+o*.55),length=(j===0||j===3?24:32)*(.25+.75*o);for(const [col,w] of [[d.dark,13],[d.light,9]]){c.beginPath();c.moveTo(x,-11);c.lineTo(tx,-13-length);c.strokeStyle=col;c.lineWidth=w;c.stroke();}}oval(c,0,-5,23,22,d.light,d.dark);c.save();c.rotate(-sgn*.65);oval(c,-sgn*20,-5,9,17,d.light,d.dark,2);c.restore();}
  c.restore();}
 function drawArms(c,kind,face,front=false){arm(c,kind,0,face,front);arm(c,kind,1,face,front);}
 function drawTongue(c,x,y,w,h,amount,angle=0){if(amount<.06)return;c.save();c.translate(x,y);c.rotate(angle);c.scale(1,amount);let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#b94a6a');g.addColorStop(.4,'#fa86a2');g.addColorStop(1,'#ffadc2');c.beginPath();c.moveTo(-w*.5,0);c.bezierCurveTo(-w*.56,h*.48,-w*.53,h,w*-.08,h);c.bezierCurveTo(w*.42,h,w*.57,h*.56,w*.5,0);c.quadraticCurveTo(0,-h*.13,-w*.5,0);c.fillStyle=g;c.fill();c.strokeStyle='#b54b75';c.lineWidth=2;c.stroke();c.beginPath();c.moveTo(0,h*.12);c.quadraticCurveTo(-w*.08,h*.38,0,h*.61);c.strokeStyle='#d96084';c.lineWidth=2;c.lineCap='round';c.stroke();c.restore();}
 return {load,noteFace,detect,update,reset,drawArms,drawTongue,ingest, get status(){return mode},get count(){return n},get manual(){return manual},set manual(v){manual=!!v;},get tongue(){return tongue}};
})();
