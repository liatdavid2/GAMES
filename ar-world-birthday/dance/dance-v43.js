'use strict';
const $=id=>document.getElementById(id),c=$('view'),g=c.getContext('2d'),v=$('source'),stage=$('stage');
const colors=['#56e9ff','#ff82ce','#a4ff6a','#c6a5ff','#ffce65','#ff8b73'];
const cdn='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
let stream=null,model=null,epoch=0,people=[],serial=0,fx='powers',lastVideo=-1,lastTrack=-Infinity,trackCost=0,rec=null,cap=null,timer=0,audio=null,busy=false,recordUrl='';
const partIds={hands:[15,16]};
const allIds=Object.values(partIds).flat();
const partById=Object.fromEntries(Object.entries(partIds).flatMap(([key,ids])=>ids.map(i=>[i,key])));
const partSettings=Object.fromEntries(Object.keys(partIds).map(key=>[key,{on:true,scale:key==='hands'?1:.72,x:0,y:key==='ankles'?.34:key==='head'?-.55:0}]));
const sizeScale={small:.45,medium:.72,large:1};
function sizeFor(i){const s=partSettings[partById[i]];return s.on?s.scale:0;}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const status=s=>$('status').textContent=s;
function buttons(){const on=!!stream;$('start').disabled=busy;$('stop').disabled=!on||busy||!!rec;$('photo').disabled=!on;$('record').disabled=!on||busy||!window.MediaRecorder||!c.captureStream;$('camera').disabled=busy||!!rec;$('count').disabled=busy||!!rec;$('mic').disabled=!!rec;}
async function cameras(){try{const selected=$('camera').value,dev=await navigator.mediaDevices.enumerateDevices();$('camera').replaceChildren(new Option('Default',''));for(const d of dev.filter(a=>a.kind==='videoinput'))$('camera').append(new Option(d.label||'Camera '+$('camera').length,d.deviceId));if([...$('camera').options].some(o=>o.value===selected))$('camera').value=selected;}catch{}}
async function load(e){status('Loading dancer tracking…');const {PoseLandmarker,FilesetResolver}=await import(cdn+'/vision_bundle.mjs');const files=await FilesetResolver.forVisionTasks(cdn+'/wasm');const m=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:Number($('count').value),minPoseDetectionConfidence:.4,minPosePresenceConfidence:.4,minTrackingConfidence:.45,outputSegmentationMasks:$('glow-outline').checked});if(e!==epoch){m.close();return;}model=m;status('Ready — dance into the camera view.');}
function stop(){clearOutline();motionTracks.clear();++epoch;model?.close();model=null;stream?.getTracks().forEach(t=>t.stop());stream=null;v.srcObject=null;people=[];lastVideo=-1;lastTrack=-Infinity;$('welcome').hidden=false;busy=false;buttons();status('Camera is off.');}
async function start(){if(busy||stream)return;busy=true;buttons();let e=++epoch;try{const id=$('camera').value;const s=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30},...(id?{deviceId:{exact:id}}:{facingMode:{ideal:'user'}})},audio:false});if(e!==epoch){s.getTracks().forEach(t=>t.stop());return;}stream=s;v.srcObject=s;await v.play();if(e!==epoch)return;const dims=ARVideo.dimensions(v.videoWidth||1280,v.videoHeight||720);c.width=dims.width;c.height=dims.height;$('welcome').hidden=true;await cameras();try{await load(e);}catch(err){console.warn(err);status('Tracking could not load. Check internet and restart camera.');}}catch(err){if(e===epoch){stop();status('Cannot start camera. Check permission and use HTTPS.');}}finally{if(e===epoch){busy=false;buttons();}}}
function pnt(p){return{x:($('mirror').checked?1-p.x:p.x)*c.width,y:p.y*c.height,ok:(p.visibility??1)>.45&&(p.presence??1)>.45&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1};}
function update(lms,t){const old=people.filter(p=>t-p.seen<550),used=new Set(),next=[];
 for(const lm of lms){const pts=lm.map(pnt),a=pts[11],b=pts[12],h1=pts[23],h2=pts[24];
 const shoulder=a.ok&&b.ok?mid(a,b):a.ok?a:b.ok?b:null,hip=h1.ok&&h2.ok?mid(h1,h2):h1.ok?h1:h2.ok?h2:null;
 if(!shoulder&&!hip)continue;
 const center=shoulder||{x:hip.x,y:hip.y-c.height*.12};
 const measured=Math.max(12,a.ok&&b.ok?dist(a,b):0,h1.ok&&h2.ok?dist(h1,h2)*1.2:0,shoulder&&hip?dist(shoulder,hip)*.82:0);
 let w=measured,best=null,d=Math.max(w*2,c.height*.12);for(const o of old)if(!used.has(o)){const n=dist(o.center,center);if(n<d){best=o;d=n;}}
 if(best){used.add(best);w=best.w*.78+measured*.22;}
 const p=best||{id:serial++,trails:{},bursts:[],steps:[],lastJump:-Infinity,lastClap:-Infinity,lastFeet:{},baseY:center.y,seen:t,center};
 const dt=Math.max(16,t-p.seen),dy=center.y-p.center.y;
 const hipPoint=hip||{x:center.x,y:center.y+w*1.2};
 const bodyPoint=mid(center,hipPoint), moving={};
 const prevGap=p.pts?.[15]?.ok&&p.pts?.[16]?.ok?dist(p.pts[15],p.pts[16]):Infinity;
 if(best&&dt<220&&dy/dt<-.55&&t-p.lastJump>550){p.lastJump=t;p.bursts.push({x:center.x,y:center.y-w*.4,t});}
 if(best&&pts[15].ok&&pts[16].ok&&prevGap>w*.36&&dist(pts[15],pts[16])<w*.23&&t-p.lastClap>650){p.lastClap=t;p.bursts.push({...mid(pts[15],pts[16]),t});}
 p.motionSamples??={};
 for(const [i,q] of allIds.map(i=>[i,pts[i]])){
  let trail=(p.trails[i]||[]).filter(q=>t-q.t<1150),prev=p.motionSamples[i];
  moving[i]=false;
  if(q.ok){
   const delta=prev?dist(prev,q):0,elapsed=prev?t-prev.t:Infinity;
   const threshold=i===15||i===16?Math.max(2.5,w*.035):Math.max(2.5,w*.028);
   if(prev&&elapsed<=700&&delta>threshold&&delta<w*1.45){
    moving[i]=true;p.lastMotion=t;p['moving'+i]=t;p.directions??={};p.directions[i]={x:(q.x-prev.x)/delta,y:(q.y-prev.y)/delta};
    if(!trail.length||t-trail.at(-1).t>700){trail=[];trail.push({...prev,t:t-Math.min(100,elapsed)});}
    trail.push({...q,t,speed:Math.min(1,delta/(w*.22))});p.motionSamples[i]={...q,t};
   }else if(!prev||elapsed>130||delta>=w*1.45){p.motionSamples[i]={...q,t};}
  }else {delete p.motionSamples[i];p['moving'+i]=-Infinity;if(p.directions)delete p.directions[i];}
  p.trails[i]=trail.slice(-38);
 }
 p.moving=moving;
 p.pts=pts;p.center=center;p.hip=hip||{x:center.x,y:center.y+w*1.2};p.w=w;p.seen=t;p.bursts=p.bursts.filter(b=>t-b.t<850);p.steps=p.steps.filter(b=>t-b.t<800);next.push(p);
 }for(const o of old)if(!used.has(o)&&t-o.seen<220)next.push(o);people=next;
}
function path(points,col,width,alpha=1){if(points.length<2||width<=0||alpha<=0)return;g.globalAlpha=clamp(alpha,0,1);g.strokeStyle=col;g.lineWidth=Math.max(.35,width);g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length-1;i++){const m=mid(points[i],points[i+1]);g.quadraticCurveTo(points[i].x,points[i].y,m.x,m.y);}g.lineTo(points.at(-1).x,points.at(-1).y);g.stroke();}
function glowPath(points,col,w,alpha=1){if(points.length<2)return;path(points,col,w*5.5,alpha*.045);path(points,col,w*3.5,alpha*.10);path(points,col,w*2.1,alpha*.26);path(points,col,w*1.35,alpha*.75);path(points,'#fff',w*.26,alpha*.65);}
function electricPath(points,col,w,alpha){if(points.length<2)return;g.save();g.lineCap='round';g.lineJoin='round';for(const [k,a,c] of [[5,.08,col],[2.6,.20,col],[1,.82,col],[.27,.98,'#ffffff']]){g.strokeStyle=c;g.globalAlpha=alpha*a;g.lineWidth=Math.max(.45,w*k);g.beginPath();g.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)g.lineTo(points[i].x,points[i].y);g.stroke();}g.restore();}
function spark(x,y,r,col,alpha){if(r<=0||alpha<=0)return;g.save();g.globalAlpha=clamp(alpha,0,1);g.fillStyle=col;g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x+r*.12,y-r*.12,x+r,y);g.quadraticCurveTo(x+r*.12,y+r*.12,x,y+r);g.quadraticCurveTo(x-r*.12,y+r*.12,x-r,y);g.quadraticCurveTo(x-r*.12,y-r*.12,x,y-r);g.fill();g.restore();}
function orb(x,y,r,col,alpha){if(r<1||alpha<=0)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.2,col);q.addColorStop(1,col+'00');g.fillStyle=q;g.globalAlpha=clamp(alpha,0,1);g.fillRect(x-r,y-r,r*2,r*2);}
function trails(p,t,col,ids,scale=1){for(const i of ids){const tr=(p.trails[i]||[]).filter(q=>t-q.t<1150);if(tr.length<2)continue;const w=p.w;for(let j=1;j<tr.length;j++){const a=clamp(1-(t-tr[j].t)/1150,0,1),seg=tr.slice(Math.max(0,j-2),j+1),thick=w*.085*scale*(.28+.72*a);glowPath(seg,col,thick,a*.78);if(j%3===0)spark(tr[j].x+Math.sin(j*5)*w*.055,tr[j].y+Math.cos(j*3)*w*.055,w*.023*a,col,a*.75);}const q=tr.at(-1);if(t-(p['moving'+i]??-Infinity)<160)orb(q.x,q.y,w*.19,col,.50);}}
function swirl(p,t,col,phase=0){const w=p.w,center=mid(p.center,p.hip),points=[];for(let j=0;j<=32;j++){const u=j/32,a=t*.003+phase+u*Math.PI*2.05;points.push({x:center.x+Math.cos(a)*w*(.85+.2*u),y:center.y+(u-.5)*w*1.9+Math.sin(a)*w*.25});}glowPath(points,col,w*.038,.62);for(let j=0;j<points.length;j+=7)spark(points[j].x,points[j].y,w*.045,col,.8);}
function bolt(a,b,w,col,t){const out=[a],n=24,d=Math.max(1,dist(a,b)),nx=-(b.y-a.y)/d,ny=(b.x-a.x)/d;for(let j=1;j<n;j++){const u=j/n,k=(Math.sin(j*3.1+t*.005)+.45*Math.sin(j*6.2))*w*.24*Math.sin(Math.PI*u);out.push({x:a.x+(b.x-a.x)*u+nx*k,y:a.y+(b.y-a.y)*u+ny*k});}out.push(b);electricPath(out,col,w*.048,.95);for(let j=3;j<n;j+=3){const q=out[j],sign=j%2?1:-1,branch=[q];for(let k=1;k<7;k++)branch.push({x:q.x+(b.x-a.x)/d*w*.13*k+nx*sign*w*.18*k+Math.sin(k*4+j)*w*.06,y:q.y+(b.y-a.y)/d*w*.13*k+ny*sign*w*.18*k+Math.cos(k*5+j)*w*.06});electricPath(branch,col,w*.022,.8);}orb(a.x,a.y,w*.32,col,.95);spark(a.x,a.y,w*.12,'#ffffff',.9);}
function flame(a,b,w,t){const d=Math.max(1,dist(a,b)),ux=(b.x-a.x)/d,uy=(b.y-a.y)/d;
 // Flowing strands fan from the exact wrist anchor and coil outward.
 for(let k=0;k<5;k++){const pts=[];for(let j=0;j<=32;j++){const u=j/32,turn=u*10+t*.006+k*.7,sw=Math.sin(turn)*w*(.15+.75*u)*u,along=d*u+Math.cos(turn)*w*.28*u;pts.push({x:a.x+ux*along+uy*sw,y:a.y+uy*along-ux*sw});}glowPath(pts,k%2?'#ffb12b':'#ff641b',w*(.068-k*.008),.88-k*.08);for(let j=4;j<pts.length;j+=6){const q=pts[j];if(k===0||k===2)orb(q.x,q.y,w*.14,'#ff8b27',.36);spark(q.x+uy*Math.sin(j*3+k)*w*.23,q.y-ux*Math.sin(j*3+k)*w*.23,w*.029,'#ffdf83',.78);}}
 orb(a.x,a.y,w*.29,'#ff9c22',.95);spark(a.x,a.y,w*.12,'#fff1c0',.9);
}
function heart(x,y,r,col,alpha){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,r*.7);g.bezierCurveTo(-r*1.6,-r*.45,-r*.55,-r,0,-r*.35);g.bezierCurveTo(r*.55,-r,r*1.6,-r*.45,0,r*.7);g.closePath();for(const [k,a] of [[.22,.12],[.10,.5],[.035,.95]]){g.globalAlpha=alpha*a;g.strokeStyle=k===.035?'#fff':col;g.lineWidth=Math.max(.7,r*k);g.stroke();}g.restore();}
function floorRing(x,y,r,col,alpha){if(r<1||alpha<=0)return;for(const [k,a] of [[.14,.12],[.055,.6],[.018,.9]]){g.globalAlpha=clamp(alpha*a,0,1);g.strokeStyle=k===.018?'#fff':col;g.lineWidth=Math.max(.5,r*k);g.beginPath();g.ellipse(x,y,r,r*.32,0,0,Math.PI*2);g.stroke();}}
/* All dance modes emit from actual moving wrists, never from an idle torso. */
const jetPalettes={
 neon:['#44ddff','#ff68da','#8e9cff'],
 gold:['#ffad35','#ffda72','#fff0b3'],
 galaxy:['#785aff','#a98aff','#54ccff'],
 rainbow:['#ff6b88','#ffbf41','#dafa62','#49e9b2','#44ceff','#8b7aff'],
 kpop:['#ff5bbc','#ffb4e7','#b29bff']
};
function handJet(a,b,w,t,palette,mode,strength){
 const d=Math.max(1,dist(a,b)),ux=(b.x-a.x)/d,uy=(b.y-a.y)/d;
 const count=mode==='rainbow'?6:4;
 for(let k=0;k<count;k++){
  const pts=[],col=palette[k%palette.length],phase=k*.76;
  for(let j=0;j<=32;j++){const u=j/32,angle=u*7+t*.004+phase,sw=Math.sin(angle)*w*(.12+.58*u)*u,advance=d*u+Math.cos(angle)*w*.22*u;pts.push({x:a.x+ux*advance+uy*sw,y:a.y+uy*advance-ux*sw});}
  glowPath(pts,col,w*(.075-k*.005),strength*(.78-k*.055));
  for(let j=5;j<pts.length;j+=7){const q=pts[j],offset=Math.sin(j*3+k)*w*.16;const x=q.x+uy*offset,y=q.y-ux*offset;
   if(mode==='kpop'&&k===0&&j%2===1)heart(x,y,w*.12,col,strength*.7);else spark(x,y,w*(mode==='galaxy'?.036:.024),col,strength*.75);
  }
 }
 orb(a.x,a.y,w*.20,palette[0],strength*.75);spark(a.x,a.y,w*.08,palette[0],strength*.85);
}
const motionGroups={15:'hands',16:'hands'};
const motionTracks=new Map();
function drawMotionTrails(p,t){
 const palette=fx==='powers'?['#58bfff','#ff9a39']:fx==='together'?[colors[p.id%colors.length]]:jetPalettes[fx]||jetPalettes.neon;
 for(const [idx,group] of Object.entries(motionGroups)){
  const i=Number(idx),key=p.id+':'+i,q=i===99?{...mid(p.center,p.hip),ok:!!(p.pts[11]?.ok||p.pts[12]?.ok)}:p.pts[i],setting=partSettings[group];
  let tr=motionTracks.get(key);
  if(!setting.on||!q?.ok){motionTracks.delete(key);continue;}
  if(!tr){tr={points:[],seen:-1};motionTracks.set(key,tr);}
  if(tr.seen!==p.seen){
   tr.seen=p.seen;
   const a={x:q.x+setting.x*p.w,y:q.y+setting.y*p.w,t:p.seen},last=tr.points.at(-1);
   if(!last||a.t-last.t>450||dist(a,last)>p.w*2.2)tr.points=[a];
   else if(dist(a,last)>Math.max(2,p.w*.035))tr.points.push(a);
  }
  tr.points=tr.points.filter(a=>t-a.t<850).slice(-14);
  if(tr.points.length<2)continue;
  const col=palette[i%palette.length]||palette[0],width=Math.max(1.5,p.w*setting.scale*(fx==='trace'?.115:.072));
  for(let j=1;j<tr.points.length;j++){
   const a=tr.points[j-1],b=tr.points[j],age=t-b.t;
   const alpha=age<150?1:Math.max(0,1-(age-150)/700);
   if(alpha<=0)continue;
   const prev=tr.points[j-2],next=tr.points[j+1];
   const start=prev?mid(prev,a):a,end=next?mid(b,next):b;
   glowPath([start,a,b,end],col,width*(.45+.55*alpha),alpha*.78);
  }
 }
}
function pruneMotion(t){for(const [key,tr] of motionTracks)if(t-tr.seen>1100)motionTracks.delete(key);}
function effects(p,t){
 if(t-p.seen>Math.max(650,trackCost*4)||!$('hands-on').checked)return;
 const {pts,w}=p,col=colors[p.id%colors.length];partSettings.hands.scale=[0,1,1.45,2][+$('hands-size').value];g.save();g.globalCompositeOperation='lighter';drawMotionTrails(p,t);if(fx==='trace'){g.restore();return;}
 for(const [i,j] of [[15,13],[16,14]]){
  const a=pts[i];
  const scale=sizeFor(i);if(!scale||!a.ok)continue;
  const elbow=pts[j],shoulder=pts[i-4],base=elbow?.ok?elbow:shoulder?.ok?shoulder:p.center;
  let b=base,d=dist(a,b);
  if(d<2){b={x:a.x+(i===15?1:-1),y:a.y};d=1;}
  const trailColor=fx==='powers'?(i===15?'#54baff':'#ff9a39'):fx==='gold'?'#ffcb58':fx==='together'?col:(jetPalettes[fx]||jetPalettes.neon)[i===15?0:1]||col;

  const strength=.88+.12*Math.sin(t*.006+i),len=Math.max(w*3.5,Math.min(c.width,c.height)*.42)*(.45+.55*strength)*scale;
  const end={x:a.x+(a.x-b.x)/d*len,y:a.y+(a.y-b.y)/d*len};
  if(fx==='powers'){if(i===15)bolt(a,end,w*scale,'#54baff',t);else flame(a,end,w*scale,t);}
  else {const palette=fx==='together'?[col,'#ffffff',col]:jetPalettes[fx]||jetPalettes.neon;handJet(a,end,w*scale,t,palette,fx,strength);}
 }
 g.restore();
}
const auraImages=Object.fromEntries(['butterfly','heart','ice','fire','star','flower','galaxy','snowflake'].map(k=>{const im=new Image();im.src='aura-art/ethereal-'+k+'.webp';return [k,im];}));
// Capture actual completed canvas frames with native wall-clock timestamps.
// Avoid the additional full-resolution copy loop used by the shared recorder.
function captureDance(){const output=c.captureStream(30);return {stream:output,stop(){output.getVideoTracks().forEach(track=>track.stop());}};}
function createDanceRecorder(output){
 const hasAudio=output.getAudioTracks().length>0;
 const types=hasAudio?['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/webm;codecs=vp8,opus','video/mp4','video/webm']:['video/mp4;codecs=avc1.42001f','video/webm;codecs=vp8','video/mp4','video/webm'];
 const options={videoBitsPerSecond:5_000_000,...(hasAudio?{audioBitsPerSecond:128_000}:{})};
 for(const mimeType of types){try{if(MediaRecorder.isTypeSupported(mimeType))return new MediaRecorder(output,{...options,mimeType});}catch{}}
 return new MediaRecorder(output,options);
}
// Real silhouette, using the optional pose segmentation mask (not joint geometry).
const outlineMask=document.createElement('canvas'),outlineLayer=document.createElement('canvas');
const om=outlineMask.getContext('2d'),ol=outlineLayer.getContext('2d');
let contour=[];let outlineSeen=-Infinity,outlineReady=false,outlineChanging=false;
function clearOutline(){outlineReady=false;outlineSeen=-Infinity;}
function updateOutline(masks,t){
 if(!$('glow-outline').checked||!masks?.length){clearOutline();return;}
 const W=192,H=Math.max(48,Math.round(W*c.height/c.width));
 if(outlineMask.width!==W||outlineMask.height!==H){outlineMask.width=W;outlineMask.height=H;}
 const pixels=om.createImageData(W,H),data=pixels.data;
 for(const mask of masks){
  const values=mask.getAsFloat32Array(),mw=mask.width,mh=mask.height;
  if(!mw||!mh||values.length<mw*mh)continue;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const sx=Math.min(mw-1,Math.floor(x*mw/W)),sy=Math.min(mh-1,Math.floor(y*mh/H));
   const v=values[sy*mw+sx],a=Math.round(255*clamp((v-.35)/.30,0,1)),j=(y*W+x)*4;
   data[j]=data[j+1]=data[j+2]=255;data[j+3]=Math.max(data[j+3],a);
  }
 }
 om.putImageData(pixels,0,0);
 contour=[];
 const alpha=(x,y)=>x<0||x>=W||y<0||y>=H?0:data[(y*W+x)*4+3];
 for(let y=2;y<H-2;y+=2)for(let x=2;x<W-2;x+=2){
  if(alpha(x,y)<140)continue;
  const dx=alpha(x-2,y)-alpha(x+2,y),dy=alpha(x,y-2)-alpha(x,y+2);
  const d=Math.hypot(dx,dy);if(d<100)continue;
  if(contour.some(q=>Math.hypot(q.x-x,q.y-y)<3))continue;
  contour.push({x,y,nx:dx/d,ny:dy/d});
 }
outlineSeen=t;outlineReady=true;
}
function drawOutline(t){
 if(!$('glow-outline').checked||!outlineReady||t-outlineSeen>1000)return;
 const style=$('outline-style').value,scale=[0,1,1.8,3.0,4.5][+$('outline-size').value],mirror=$('mirror').checked;
 const short=Math.min(c.width,c.height),W=Math.round(c.width*.5),H=Math.round(c.height*.5);
 const art=['butterfly','star','heart','flower'].includes(style);
 const palette={neon:'#a36aff',ice:'#65dfff',fire:'#ff782d',galaxy:'#a580ff',rainbow:'#ff77c9'};
 if(!art){
 if(outlineLayer.width!==W||outlineLayer.height!==H){outlineLayer.width=W;outlineLayer.height=H;}
 ol.clearRect(0,0,W,H);ol.save();
 if(mirror){ol.translate(W,0);ol.scale(-1,1);}
 const r=Math.max(3,short*.015*scale);
 for(let k=0;k<12;k++){const a=k*Math.PI/6;ol.drawImage(outlineMask,Math.cos(a)*r,Math.sin(a)*r,W,H);}
 ol.globalCompositeOperation='source-in';
 const grad=ol.createLinearGradient(0,0,W,H);
 grad.addColorStop(0,palette[style]);grad.addColorStop(.5,style==='rainbow'?'#54edff':'#fff');grad.addColorStop(1,style==='rainbow'?'#ffda55':palette[style]);
 ol.fillStyle=grad;ol.fillRect(0,0,W,H);ol.restore();
 ol.globalCompositeOperation='destination-out';ol.save();if(mirror){ol.translate(W,0);ol.scale(-1,1);}ol.drawImage(outlineMask,0,0,W,H);ol.restore();ol.globalCompositeOperation='source-over';
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.86;g.shadowColor=palette[style];g.shadowBlur=short*.035*scale;g.drawImage(outlineLayer,0,0,c.width,c.height);g.shadowBlur=0;g.drawImage(outlineLayer,0,0,c.width,c.height);g.restore();
 }
 const kind=art?style:style==='ice'?'snowflake':style==='fire'?'fire':style==='galaxy'?'galaxy':null;
 if(!kind)return;
 const im=auraImages[kind];if(!im?.complete||!im.naturalWidth)return;
 const level=+$('outline-size').value, target=(art? [0,65,105,145,220]:[0,36,65,100,150])[level];
 if(!contour.length)return;
 for(let k=0;k<target;k++){
 const q=contour[Math.floor(k*contour.length/target)],phase=t*.0028+k*2.399;
 const variation=(Math.sin(k*13.73)*.5+.5),ring=k%4;
 const offset=short*(.016+ring*.021+.013*Math.sin(phase))*scale;
 const x=(mirror?1-q.x/outlineMask.width:q.x/outlineMask.width)*c.width+(mirror?-1:1)*(q.nx*offset+Math.cos(phase)*short*.012*scale);
 const y=q.y/outlineMask.height*c.height+q.ny*offset+Math.sin(phase)*short*.012*scale;
 const size=short*(.014+.042*variation)*Math.sqrt(scale),flap=kind==='butterfly'?.55+.45*Math.abs(Math.sin(phase*3)):1;
 g.save();g.translate(x,y);g.rotate(Math.sin(phase)*.35);g.globalAlpha=.72+.27*variation;g.drawImage(im,-size*flap/2,-size/2,size*flap,size);g.restore();
 }
}
$('glow-outline').onchange=async()=>{clearOutline();if(!model)return;outlineChanging=true;const current=model;try{await current.setOptions({outputSegmentationMasks:$('glow-outline').checked});}catch(err){console.warn(err);$('glow-outline').checked=false;status('Glow Outline unavailable on this device.');}finally{outlineChanging=false;}};
function frame(t){
 requestAnimationFrame(frame);if(!stream||v.readyState<2)return;
 const recording=rec?.state==='recording';
 // Throttle inference according to actual cost, reserving time for rendering/encoding.
 const interval=recording?Math.max(100,trackCost*2.5):Math.max(66,trackCost*1.5);
 if(model&&!outlineChanging&&v.currentTime!==lastVideo&&t-lastTrack>=interval){
  lastVideo=v.currentTime;lastTrack=t;const begin=performance.now();
  try{model.detectForVideo(v,t,result=>{const now=performance.now();update(result.landmarks,now);if($('glow-outline').checked)try{updateOutline(result.segmentationMasks,now);}catch(err){clearOutline();console.warn(err);}});}catch(err){console.warn(err);people=[];clearOutline();}
  trackCost=trackCost*.7+(performance.now()-begin)*.3;
 }
 const now=performance.now();g.save();g.globalAlpha=1;g.globalCompositeOperation='source-over';
 if($('mirror').checked){g.translate(c.width,0);g.scale(-1,1);}
 g.drawImage(v,0,0,c.width,c.height);g.restore();
 drawOutline(now);pruneMotion(now);for(const p of people)effects(p,now);
}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);status('Saved to your device downloads.');}
$('start').onclick=start;$('stop').onclick=stop;$('camera').onchange=()=>{if(stream&&!rec){stop();start();}};$('count').onchange=async()=>{if(!stream||busy)return;busy=true;buttons();const e=++epoch;model?.close();model=null;people=[];try{await load(e);}catch{status('Tracking could not load. Restart camera.');}finally{busy=false;buttons();}};$('mirror').onchange=()=>{people=[];motionTracks.clear();};
$('hand-power').onchange=()=>{fx=$('hand-power').value;motionTracks.clear();};
$('hands-on').onchange=()=>{motionTracks.clear();};
for(const key of ['hands','outline']){$(key+'-size').oninput=()=>{$(key+'-value').textContent=['','Small','Medium','Large','XL'][+$(key+'-size').value];};}
$('full').onclick=async()=>{try{if(stage.requestFullscreen){await stage.requestFullscreen();return;}}catch{}stage.classList.add('projecting');};$('exitFull').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();stage.classList.remove('projecting');};
$('photo').onclick=()=>c.toBlob(b=>{if(b)download(b,'dance-'+Date.now()+'.png');},'image/png');
$('record').onclick=async()=>{if(rec){if(rec.state==='recording')rec.stop();else if(recordUrl){const a=document.createElement('a');a.href=recordUrl;a.download='dance-'+Date.now()+($('record').dataset.ext||'.webm');a.click();URL.revokeObjectURL(recordUrl);recordUrl='';rec=null;$('record').textContent='● Record Video';buttons();status('Video saved to your device downloads.');}return;}busy=true;buttons();try{if($('mic').checked)audio=await navigator.mediaDevices.getUserMedia({audio:true});cap=captureDance();for(const t of audio?.getAudioTracks()||[])cap.stream.addTrack(t);const chunks=[];rec=createDanceRecorder(cap.stream);const r=rec;r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};r.onstop=()=>{clearTimeout(timer);cap?.stop();audio?.getTracks().forEach(t=>t.stop());audio=null;$('live').hidden=true;const type=r.mimeType||chunks[0]?.type||'video/webm',blob=new Blob(chunks,{type});if(!ARVideo.valid(blob)){rec=null;$('record').textContent='● Record Video';status('No valid recording.');}else{recordUrl=URL.createObjectURL(blob);$('record').dataset.ext=type.includes('mp4')?'.mp4':'.webm';$('record').textContent='↓ Save Video';status('Video ready. Select Save Video.');}buttons();};r.start(ARVideo.TIMESLICE);timer=setTimeout(()=>{if(r.state==='recording')r.stop();},ARVideo.MAX_MS);$('live').hidden=false;$('record').textContent='■ Stop Recording';status('Recording — up to 5 minutes.');}catch(err){cap?.stop();audio?.getTracks().forEach(t=>t.stop());audio=null;rec=null;status('Recording could not start. Check permissions.');}finally{busy=false;buttons();}};
window.addEventListener('pagehide',()=>{if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop());audio?.getTracks().forEach(t=>t.stop());});buttons();cameras();requestAnimationFrame(frame);


