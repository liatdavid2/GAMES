'use strict';
const $=id=>document.getElementById(id),c=$('view'),g=c.getContext('2d'),v=$('source'),stage=$('stage');
const colors=['#56e9ff','#ff82ce','#a4ff6a','#c6a5ff','#ffce65','#ff8b73'];
const cdn='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
let stream=null,model=null,epoch=0,people=[],serial=0,fx='mixed',lastVideo=-1,lastTrack=-Infinity,trackCost=0,rec=null,cap=null,timer=0,audio=null,busy=false,recordUrl='';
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
const motionTracks=new Map();
function effects(p,t){
 if(t-p.seen>Math.max(650,trackCost*4)||!$('hands-on').checked)return;
 const scale=[0,1,1.45,2][+$('hands-size').value];
 for(const [i,j,f] of [[15,13,19],[16,14,20]]){
  const a=p.pts[i],b=p.pts[j],finger=p.pts[f];
  if(!a?.ok)continue;
  const tip=finger?.ok&&dist(a,finger)<p.w*.65?finger:a;
  const base=b?.ok?b:p.center;
  const angle=Math.atan2(tip.y-base.y,tip.x-base.x);
  const id=fx==='mixed'?(i===15?'lightning':'fire'):fx;
  ARDancePower.draw(g,id,t,tip,angle,scale,p.id*2+i);
 }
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
 for(let y=2;y<H-2;y+=3)for(let x=2;x<W-2;x+=3){
  if(alpha(x,y)<140)continue;
  const dx=alpha(x-2,y)-alpha(x+2,y),dy=alpha(x,y-2)-alpha(x,y+2);
  const d=Math.hypot(dx,dy);if(d<100)continue;
  if(contour.some(q=>Math.hypot(q.x-x,q.y-y)<5))continue;
  contour.push({x,y,nx:dx/d,ny:dy/d});
 }
outlineSeen=t;outlineReady=true;
}
function drawOutline(t){
 if(!$('glow-outline').checked||!outlineReady||t-outlineSeen>1000)return;
 const style=$('outline-style').value,scale=[0,1,1.6,2.25][+$('outline-size').value],mirror=$('mirror').checked;
 const short=Math.min(c.width,c.height),W=Math.round(c.width*.5),H=Math.round(c.height*.5);
 const art=['butterfly','star','heart','flower'].includes(style);
 const palette={neon:'#a36aff',ice:'#65dfff',fire:'#ff782d',galaxy:'#a580ff',rainbow:'#ff77c9'};
 if(!art){
 if(outlineLayer.width!==W||outlineLayer.height!==H){outlineLayer.width=W;outlineLayer.height=H;}
 ol.clearRect(0,0,W,H);ol.save();
 if(mirror){ol.translate(W,0);ol.scale(-1,1);}
 const r=Math.max(3,short*.008*scale);
 for(let k=0;k<12;k++){const a=k*Math.PI/6;ol.drawImage(outlineMask,Math.cos(a)*r,Math.sin(a)*r,W,H);}
 ol.globalCompositeOperation='source-in';
 const grad=ol.createLinearGradient(0,0,W,H);
 grad.addColorStop(0,palette[style]);grad.addColorStop(.5,style==='rainbow'?'#54edff':'#fff');grad.addColorStop(1,style==='rainbow'?'#ffda55':palette[style]);
 ol.fillStyle=grad;ol.fillRect(0,0,W,H);ol.restore();
 ol.globalCompositeOperation='destination-out';ol.save();if(mirror){ol.translate(W,0);ol.scale(-1,1);}ol.drawImage(outlineMask,0,0,W,H);ol.restore();ol.globalCompositeOperation='source-over';
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.86;g.shadowColor=palette[style];g.shadowBlur=short*.028*scale;g.drawImage(outlineLayer,0,0,c.width,c.height);g.shadowBlur=0;g.drawImage(outlineLayer,0,0,c.width,c.height);g.restore();
 }
 const kind=art?style:style==='ice'?'snowflake':style==='fire'?'fire':style==='galaxy'?'galaxy':null;
 if(!kind)return;
 const im=auraImages[kind];if(!im?.complete||!im.naturalWidth)return;
 const step=Math.max(1,Math.ceil(contour.length/(art?68:32)));
 for(let k=0;k<contour.length;k+=step){
 const q=contour[k],phase=t*.003+k*2.4,offset=short*(.019+.013*Math.sin(phase))*scale;
 const x=(mirror?1-q.x/outlineMask.width:q.x/outlineMask.width)*c.width+(mirror?-1:1)*q.nx*offset;
 const y=q.y/outlineMask.height*c.height+q.ny*offset;
 const size=short*(.031+.017*(k%3))*scale,flap=kind==='butterfly'?.55+.45*Math.abs(Math.sin(phase*3)):1;
 g.save();g.translate(x,y);g.rotate(Math.sin(phase)*.35);g.globalAlpha=.92;g.drawImage(im,-size*flap/2,-size/2,size*flap,size);g.restore();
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
 drawOutline(now);for(const p of people)effects(p,now);
}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);status('Saved to your device downloads.');}
$('start').onclick=start;$('stop').onclick=stop;$('camera').onchange=()=>{if(stream&&!rec){stop();start();}};$('count').onchange=async()=>{if(!stream||busy)return;busy=true;buttons();const e=++epoch;model?.close();model=null;people=[];try{await load(e);}catch{status('Tracking could not load. Restart camera.');}finally{busy=false;buttons();}};$('mirror').onchange=()=>{people=[];motionTracks.clear();};
$('hand-power').onchange=()=>{fx=$('hand-power').value;};
for(const key of ['hands','outline']){$(key+'-size').oninput=()=>{$(key+'-value').textContent=['','Small','Medium','Large'][+$(key+'-size').value];};}
$('full').onclick=async()=>{try{if(stage.requestFullscreen){await stage.requestFullscreen();return;}}catch{}stage.classList.add('projecting');};$('exitFull').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();stage.classList.remove('projecting');};
$('photo').onclick=()=>c.toBlob(b=>{if(b)download(b,'dance-'+Date.now()+'.png');},'image/png');
$('record').onclick=async()=>{if(rec){if(rec.state==='recording')rec.stop();else if(recordUrl){const a=document.createElement('a');a.href=recordUrl;a.download='dance-'+Date.now()+($('record').dataset.ext||'.webm');a.click();URL.revokeObjectURL(recordUrl);recordUrl='';rec=null;$('record').textContent='● Record Video';buttons();status('Video saved to your device downloads.');}return;}busy=true;buttons();try{if($('mic').checked)audio=await navigator.mediaDevices.getUserMedia({audio:true});cap=captureDance();for(const t of audio?.getAudioTracks()||[])cap.stream.addTrack(t);const chunks=[];rec=createDanceRecorder(cap.stream);const r=rec;r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};r.onstop=()=>{clearTimeout(timer);cap?.stop();audio?.getTracks().forEach(t=>t.stop());audio=null;$('live').hidden=true;const type=r.mimeType||chunks[0]?.type||'video/webm',blob=new Blob(chunks,{type});if(!ARVideo.valid(blob)){rec=null;$('record').textContent='● Record Video';status('No valid recording.');}else{recordUrl=URL.createObjectURL(blob);$('record').dataset.ext=type.includes('mp4')?'.mp4':'.webm';$('record').textContent='↓ Save Video';status('Video ready. Select Save Video.');}buttons();};r.start(ARVideo.TIMESLICE);timer=setTimeout(()=>{if(r.state==='recording')r.stop();},ARVideo.MAX_MS);$('live').hidden=false;$('record').textContent='■ Stop Recording';status('Recording — up to 5 minutes.');}catch(err){cap?.stop();audio?.getTracks().forEach(t=>t.stop());audio=null;rec=null;status('Recording could not start. Check permissions.');}finally{busy=false;buttons();}};
window.addEventListener('pagehide',()=>{if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop());audio?.getTracks().forEach(t=>t.stop());});buttons();cameras();requestAnimationFrame(frame);


