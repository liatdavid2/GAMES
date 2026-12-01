'use strict';
// Only the separate birthday studio uses these extensions.
function createMotionStudio(){
 const lim=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,k)=>a+(b-a)*k;
 const rest=[{x:118,y:485,open:0,angle:-.5},{x:522,y:485,open:0,angle:.5}];
 const hands=rest.map(h=>({...h})),goals=rest.map(h=>({...h,seen:-1e9}));
 let model=null,pending=null,last=-1e9,videoTime=-1,mode='off',n=0,faceAt=null,tongue=0,auto=0,streak=0,manual=false,error='',pose=null,posePending=null,poseMode='off',poseLast=-1e9,poseData=[],poseAt=-1e9; const frame=document.createElement('canvas'); const fc=frame.getContext('2d');
 const sample=document.createElement('canvas');sample.width=64;sample.height=40;const sc=sample.getContext('2d',{willReadFrequently:true});
 function load(CDN){if(model)return Promise.resolve(model);if(!pending){mode='loading';error='';pending=(async()=>{const {HandLandmarker,FilesetResolver}=await import(CDN+'/vision_bundle.mjs');const files=await FilesetResolver.forVisionTasks(CDN+'/wasm');model=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:8,minHandDetectionConfidence:.30,minHandPresenceConfidence:.30,minTrackingConfidence:.30});mode='ready';return model;})().catch(e=>{mode='error';error=String(e?.message||e);pending=null;console.warn('Hand tracking',e);return null});}return pending;}
 function loadPose(CDN){if(pose)return Promise.resolve(pose);if(!posePending){poseMode='loading';posePending=(async()=>{const {PoseLandmarker,FilesetResolver}=await import(CDN+'/vision_bundle.mjs');const files=await FilesetResolver.forVisionTasks(CDN+'/wasm');pose=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:4,minPoseDetectionConfidence:.35,minPosePresenceConfidence:.35,minTrackingConfidence:.35});poseMode='ready';return pose;})().catch(e=>{poseMode='error';console.warn('Pose fallback',e);return null});}return posePending;}
 function noteFace(lm,video,scores){faceAt={x:lm[1].x,y:lm[1].y,width:Math.max(.06,Math.abs(lm[263].x-lm[33].x)),at:performance.now()};
  if(!document.getElementById('autoTongue').checked){auto=0;streak=0;return;}
  const direct=Number(scores.tongueOut||0);if(direct>.25){auto=lim(direct*2.5,0,1);streak=3;return;}
  // Estimate tongue using the open mouth and the area below it, relative to cheek color.
  const l=lm[61],r=lm[291],top=lm[13],inner=lm[14],outer=lm[17];
  const vw=video.videoWidth,vh=video.videoHeight,w=Math.hypot((r.x-l.x)*vw,(r.y-l.y)*vh),gap=Math.hypot((inner.x-top.x)*vw,(inner.y-top.y)*vh);
  if(w<10||gap<w*.075||Math.abs(r.y-l.y)*vh>w*.55){streak=Math.max(0,streak-1);auto=streak>=2?1:0;return;}
  const cx=(l.x+r.x)/2*vw,oy=outer.y*vh,ty=top.y*vh,x=cx-w*.44,y=ty-w*.035,h=Math.max(w*.56,oy-ty+w*.37);
  if(x<0||y<0||x+w*.88>vw||y+h>vh){auto=0;streak=0;return;}
  try{sc.drawImage(video,x,y,w*.88,h,0,0,64,40);const d=sc.getImageData(0,0,64,40).data;
   const chrom=(R,G,B)=>(R-G)/Math.max(50,R+G+B);let bg=0,count=0;for(let j=0;j<40;j++)for(const i of [1,3,60,62]){const k=(j*64+i)*4;bg+=chrom(d[k],d[k+1],d[k+2]);count++;}bg/=count;
   const lower=Math.max(3,Math.min(32,Math.round((oy-y)/h*40)));let inside=0,below=0,rows=0;
   for(let j=2;j<39;j++){let hits=0;for(let i=15;i<49;i++){let k=(j*64+i)*4,R=d[k],G=d[k+1],B=d[k+2];if(R>65&&R-G>14&&chrom(R,G,B)>Math.max(.045,bg+.018)&&B>G*.76&&R>B*.98)hits++;}if(hits>=7){if(j<lower)inside++;else if(j>lower+1){below++;rows=Math.max(rows,hits);}}}
   const sensitivity=Number(document.getElementById('tongueSensitivity')?.value||1);const hit=(below>=Math.ceil(3/sensitivity)&&inside>=2&&rows>=7)||(inside>=Math.ceil(9/sensitivity)&&gap>w*.18&&below>=1);
   streak=hit?Math.min(5,streak+2):Math.max(0,streak-1);auto=streak>=2?1:0;
  }catch(e){auto=0;streak=0;}
 }
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 function openness(l){let sum=0;for(const [base,mid,tip] of [[5,6,8],[9,10,12],[13,14,16],[17,18,20]]){let ratio=dist(l[base],l[tip])/Math.max(.0001,dist(l[base],l[mid])+dist(l[mid],l[tip]));sum+=lim((ratio-.55)/.35,0,1);}return sum/4;}
 function ingest(list,t,center=null){const data=list.filter(l=>l?.length===21).map(l=>({l,x:1-l[0].x}));n=data.length;let used=new Set();if(data.length===2)data.sort((a,b)=>a.x-b.x);for(let i=0;i<data.length;i++){let {l,x}=data[i];let side=typeof l.side==='number'?l.side:(data.length===2?i:(x<(center??(faceAt?1-faceAt.x:.5))?0:1));
   if(used.has(side))side=1-side;if(used.has(side))continue;
   const wrist=l[0],mid=l[9];const px=lim(x*640,45,595),py=lim(wrist.y*640,50,575);const angle=Math.atan2(-(mid.x-wrist.x),-(mid.y-wrist.y));Object.assign(goals[side],{x:px,y:py,angle:lim(angle,-2.1,2.1),open:l.poseFallback?.65:openness(l),seen:t});used.add(side);
  }}
 function detect(video,t,CDN,needed=2){if(video.readyState<2||t-last<100||video.currentTime===videoTime)return;last=t;videoTime=video.currentTime;const vw=video.videoWidth,vh=video.videoHeight;if(!vw||!vh)return; if(frame.width!==vw||frame.height!==vh){frame.width=vw;frame.height=vh;}fc.drawImage(video,0,0,vw,vh);
  let list=[];if(model)try{list=model.detectForVideo(frame,performance.now()).landmarks||[];}catch(e){console.warn(e);mode='error';error=String(e?.message||e);model?.close();model=null;pending=null;}
  if(list.length<needed&&(mode==='ready'||mode==='error')){if(poseMode==='off')loadPose(CDN);if(pose&&t-poseLast>250){poseLast=t;try{poseData=pose.detectForVideo(frame,performance.now()).landmarks||[];poseAt=t;}catch(e){poseMode='error';pose?.close();pose=null;poseData=[];console.warn(e);}}}
  const bodies=t-poseAt<900?poseData:[];n=list.length;return {hands:list,bodies};
 }
 function update(t,live){for(let i=0;i<2;i++){let g=goals[i],h=hands[i];if(!live||t-g.seen>1100)g=rest[i];for(let k of ['x','y','open','angle'])h[k]=mix(h[k],g[k],.44);}if(!live||!faceAt||t-faceAt.at>1100){auto=0;streak=0;}tongue=mix(tongue,manual||auto?1:0,.42);return tongue;}
 function reset(){faceAt=null;auto=0;streak=0;manual=false;tongue=0;n=0;last=-1e9;videoTime=-1;poseAt=-1e9;poseData=[];goals.forEach((g,i)=>Object.assign(g,rest[i],{seen:-1e9}));}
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
 return {load,noteFace,detect,update,reset,drawArms,drawTongue,ingest, get status(){return mode},get count(){return n},get poseStatus(){return poseMode},get error(){return error},get autoTongue(){return auto},get handPositions(){return hands.map(h=>({...h}))},get manual(){return manual},set manual(v){manual=!!v;},get tongue(){return tongue}};
}
const MotionStudio=createMotionStudio();
