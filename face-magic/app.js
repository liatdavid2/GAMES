// Hanukkah Face Magic • No photo uploads, accounts or analytics.
const $ = s => document.querySelector(s);
const video=$('#video'),canvas=$('#stage'),ctx=canvas.getContext('2d',{alpha:false});
const DATA = {
 tattoos:[
  ['none','ללא קעקוע',null,'🚫'],
  ['tattoo_menorah_rainbow','חנוכייה קשת בענן'],['tattoo_wand_dreidel','שרביט וסביבון קסומים'],
  ['tattoo_castle_rainbow','טירת נסיכת חנוכה'],['tattoo_dove_candle','יונה ונר קשת'],
  ['tattoo_menorah','חנוכייה פרחונית'],['tattoo_star_floral','מגן דוד עם פרחים'],
  ['tattoo_dreidel_bow','סביבון וסרט'],['tattoo_donut','סופגנייה מתוקה'],
  ['tattoo_stars','כוכבים מנצנצים'],['tattoo_candle_dove','נר ויונה'],
  ['tattoo_star_trail','שובל אור'],['tattoo_dreidels','סביבונים כחולים'],
  ['tattoo_shield','מגן חנוכה'],['tattoo_lion','אריה זהוב'],
  ['tattoo_menorah_gold','חנוכייה זהובה'],['tattoo_torch','לפיד האור'],['tattoo_coins','דמי חנוכה'],['tattoo_soccer_hanukkah','כדורגל חנוכה ⚽']
 ],
 glasses:[['none','בלי משקפיים',null,'🚫'],['glasses_classic','משקפי שמש קלאסיים'],['glasses_star','משקפי שמש זהב וכוכבים'],['glasses_dreidel','משקפי סביבונים כחולים'],['glasses_rainbow','משקפי שמש קשת'],['glasses_menorah','משקפי חנוכייה זהובים'],['glasses_royal','משקפי נסיכה'],['glasses_pink','משקפי לבבות'],['glasses_soccer_hanukkah','משקפי כדורגל ⚽']],
 headwear:[
  ['none','בלי כובע',null,'🚫'],
  ['crown_princess_star','כתר נסיכה ורוד'],
  ['crown_star','כתר יהלומים כחול'],
  ['crown_menorah','כתר חנוכייה זהוב'],
  ['crown_candles','כתר אורות חנוכה'],
  ['crown_soccer_hanukkah','כתר כדורגל חנוכה ⚽'],
  ['hat_magic','כובע חגיגי כחול'],
  ['hat_rainbow_magic','כובע קסמים צבעוני'],
  ['kippah','כיפה חגיגית']
 ],
 backgrounds:[['none','בלי רקע',null,'🚫'],['bg_lights_frame','אורות מלכותיים'],['bg_palace_frame','קסם נסיכות'],['bg_family_frame','חגיגה מתוקה'],['bg_soccer_frame','כדורגל חנוכה ⚽']],
 fun:[['none','בלי שפם',null,'🚫'],['moustache_dreidel','שפם סביבונים',null,'🥸'],['moustache_gold','שפם זהב',null,'〰️'],['moustache_fire','שפם להבות',null,'🔥'],['effect_stars','כוכבים עפים',null,'✨'],['effect_dreidel','סביבונים מסתובבים',null,'🌀'],['effect_coins','גשם מטבעות',null,'🪙'],['effect_fireworks','זיקוקי חנוכה',null,'🎆'],['effect_soccer_hanukkah','כדורי רגל זוהרים',null,'⚽']]
};
const state={tab:'tattoos',tattoo:'none',glasses:'none',background:'none',headwear:'none',moustache:'none',effect:'none',tattooSize:1.05,headwearSize:1.05,glassesSize:1.05,tattooPosition:'forehead',animateAssets:false,facing:'user',running:false,stream:null,model:null,faces:null,lastVideoTime:-1,lastDetect:0,painting:false,pending:false};
const allAssetNames=[...new Set([...DATA.tattoos,...DATA.headwear,...DATA.glasses,...DATA.backgrounds].map(x=>x[0]).filter(x=>x!=='none'))];
const imgs={};
const assetExt=name=>(name.startsWith('glasses_')?'svg':'png');
for(const name of allAssetNames){const im=new Image();im.src=`assets/${name}.${assetExt(name)}`;imgs[name]=im;}
const asset=(name)=>imgs[name]?.complete&&imgs[name]?.naturalWidth?imgs[name]:null;
function tabs(){document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('selected',b.dataset.tab===state.tab);b.setAttribute('aria-selected',String(b.dataset.tab===state.tab));});
 const holder=$('#choices');holder.replaceChildren();
 const entries=DATA[state.tab];
 for(const [id,label,_,fallback] of entries){const btn=document.createElement('button');btn.className='choice';btn.type='button';btn.dataset.id=id;btn.setAttribute('aria-label',label);
 const im=imgs[id];if(im){const thumb=document.createElement('img');thumb.src=im.src;thumb.alt='';btn.append(thumb);}else{const icon=document.createElement('span');icon.className='icon';icon.textContent=fallback||'✨';btn.append(icon);}
 const caption=document.createElement('span');caption.textContent=label;btn.append(caption);holder.append(btn);
 btn.addEventListener('click',()=>{if(state.tab==='tattoos')state.tattoo=id;else if(state.tab==='headwear')state.headwear=id;else if(state.tab==='glasses')state.glasses=id;else if(state.tab==='backgrounds')state.background=id;else if(id==='none'){state.moustache='none';state.effect='none';}else if(id.startsWith('moustache'))state.moustache=id;else state.effect=state.effect===id?'none':id;refreshSelected();});}
 refreshSelected();}
function refreshSelected(){document.querySelectorAll('.choice').forEach(b=>{const id=b.dataset.id;const sel=state.tab==='tattoos'?state.tattoo===id:state.tab==='headwear'?state.headwear===id:state.tab==='glasses'?state.glasses===id:state.tab==='backgrounds'?state.background===id:id.startsWith('effect')?state.effect===id:state.moustache===id;const selected=sel&&id!=='none';b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));});}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{state.tab=b.dataset.tab;tabs();}));
document.querySelectorAll('input[name="tattooPosition"]').forEach(radio=>radio.addEventListener('change',e=>{if(e.target.checked)state.tattooPosition=e.target.value;}));
$('#tattooSize')?.addEventListener('input',e=>{state.tattooSize=parseFloat(e.target.value)||1.05;});
$('#headwearSize')?.addEventListener('input',e=>{state.headwearSize=parseFloat(e.target.value)||1.05;});
$('#resetButton').addEventListener('click',()=>{state.tattoo='none';state.headwear='none';state.glasses='none';state.background='none';state.moustache='none';state.effect='none';state.tattooSize=1.05;state.headwearSize=1.05;state.tattooPosition='forehead';const ts=$('#tattooSize'),hs=$('#headwearSize'),forehead=$('input[name="tattooPosition"][value="forehead"]');if(ts)ts.value='1.05';if(hs)hs.value='1.05';if(forehead)forehead.checked=true;tabs();});
tabs();
function imageAt(name,x,y,width,height=0,angle=0,keepInFrame=false){const im=asset(name);if(!im)return;const h=height||width*im.naturalHeight/im.naturalWidth;let px=x,py=y;if(keepInFrame){const pad=6;px=Math.max(width/2+pad,Math.min(video.videoWidth-width/2-pad,px));py=Math.max(h/2+pad,Math.min(video.videoHeight-h/2-pad,py));}ctx.save();ctx.translate(px,py);ctx.rotate(angle);ctx.drawImage(im,-width/2,-h/2,width,h);ctx.restore();}
function pos(l,i){return {x:l[i].x*video.videoWidth,y:l[i].y*video.videoHeight};}
function span(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function sparkle(x,y,r,t){ctx.save();ctx.translate(x,y);ctx.rotate(t);ctx.fillStyle='#fff6bf';ctx.shadowBlur=r*1.1;ctx.shadowColor='#ffd66d';ctx.beginPath();ctx.moveTo(0,-r);ctx.quadraticCurveTo(r*.14,-r*.13,r*.32,0);ctx.quadraticCurveTo(r*.13,r*.13,0,r);ctx.quadraticCurveTo(-r*.13,r*.13,-r*.32,0);ctx.quadraticCurveTo(-r*.13,-r*.13,0,-r);ctx.fill();ctx.restore();}
function moustache(x,y,w,tilt,kind){
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(w, w);
 const palette=kind==='moustache_fire'?['#ff9d29','#ffda58']:kind==='moustache_dreidel'?['#3e83ff','#f2c666']:['#ffe3a2','#bb751e'];
 for(const side of [-1,1]){ctx.save();ctx.scale(side,1);const grad=ctx.createLinearGradient(0,-.2,.55,.25);grad.addColorStop(0,palette[0]);grad.addColorStop(1,palette[1]);ctx.fillStyle=grad;ctx.strokeStyle='#fff8d2';ctx.lineWidth=.018;
 ctx.beginPath();ctx.moveTo(0,-.04);ctx.bezierCurveTo(.12,-.22,.28,-.23,.43,-.13);ctx.bezierCurveTo(.54,-.11,.54,-.26,.61,-.3);ctx.bezierCurveTo(.7,-.15,.62,.10,.41,.17);ctx.bezierCurveTo(.23,.26,.12,.05,0,.07);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
 ctx.restore();if(kind==='moustache_dreidel'){imageAt('tattoo_dreidels',x-w*.44,y-w*.1,w*.34,0,tilt,true);imageAt('tattoo_dreidels',x+w*.44,y-w*.1,w*.34,0,tilt,true);}if(kind==='moustache_fire'){sparkle(x-w*.56,y-w*.3,w*.07,0);sparkle(x+w*.55,y-w*.3,w*.07,0);}}
// Crowns and hats: show just the decorated crown above the hairline.
// Crown rims blend with the hairline instead of blocking the forehead.
// Hats and kippot are intentionally left intact.
// Crown designs have a flat lower rim and do not use headband arms.
// Fit them proportionally to each detected face; the existing size slider
// permits user adjustment for different hairstyles and camera angles.
const headwearPlacement={
 crown_menorah:{width:1.21,below:.13},
 crown_star:{width:1.21,below:.13},
 crown_candles:{width:1.17,below:.13},
 crown_princess_star:{width:1.22,below:.13},
 crown_soccer_hanukkah:{width:1.20,below:.13},
 hat_magic:{width:1.14,below:.06},
 hat_rainbow_magic:{width:1.13,below:.06},
 kippah:{width:1.10,below:.01}
};
function drawHeadwear(name,headX,hairlineY,faceW,faceH,angle){
 const im=asset(name);if(!im)return;
 const placement=headwearPlacement[name]||{width:1.20,below:.02};
 const shouldOcclude=name.startsWith('crown_');
 const artW=faceW*placement.width*state.headwearSize;
 const artH=artW*im.naturalHeight/Math.max(1,im.naturalWidth);
 const bottomY=faceH*placement.below;
 ctx.save();
 ctx.translate(headX,hairlineY);
 ctx.rotate(angle);
 if(shouldOcclude){
  // Curved hairline follows the face and stays in place as slider changes size:
  // high at the center of the forehead and lower near the temples.
  const halfSpan=Math.max(faceW*.88,artW*.62);
  const middle=faceH*.025, sides=faceH*.13;
  ctx.beginPath();
  ctx.moveTo(-halfSpan,-video.videoHeight*3);
  ctx.lineTo(halfSpan,-video.videoHeight*3);
  ctx.lineTo(halfSpan,sides);
  ctx.bezierCurveTo(halfSpan*.64,faceH*.14,halfSpan*.32,middle,0,middle);
  ctx.bezierCurveTo(-halfSpan*.32,middle,-halfSpan*.64,faceH*.14,-halfSpan,sides);
  ctx.closePath();
  ctx.clip();
 }
 // Upper part may extend off-screen naturally if the face is too close to edge.
 ctx.drawImage(im,-artW/2,bottomY-artH,artW,artH);
 ctx.restore();
}
function drawBackgroundOverlay(name,cw,ch){
 const im=asset(name);if(!im)return;
 // A transparent decorative frame around the camera picture; children stay visible.
 ctx.save();
 ctx.drawImage(im,0,0,cw,ch);
 // Exact, readable Hebrew title only with a selected background.
 const label='חג חנוכה שמח';
 const available=Math.min(cw*.65,cw-24);
 let size=Math.max(14,Math.min(47,cw*.052,ch*.072));
 ctx.font=`900 ${size}px system-ui, "Segoe UI", Arial, sans-serif`;
 while(ctx.measureText(label).width>available&&size>12){size-=1;ctx.font=`900 ${size}px system-ui, "Segoe UI", Arial, sans-serif`;}
 const textWidth=ctx.measureText(label).width;
 const bh=size*1.65,bw=textWidth+size*1.25;
 const bx=(cw-bw)/2,by=Math.min(ch-bh-7,ch*.83);
 // A small royal-blue-and-gold ribbon plaque keeps the text legible above the border.
 ctx.fillStyle='rgba(7,27,77,.90)';ctx.strokeStyle='#ffe19c';ctx.lineWidth=Math.max(1.5,size*.065);
 const rad=Math.min(bh*.32,16);
 ctx.beginPath();ctx.roundRect(bx,by,bw,bh,rad);ctx.fill();ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';
 ctx.shadowColor='rgba(247,189,65,.65)';ctx.shadowBlur=Math.max(3,size*.13);
 ctx.fillStyle='#fff0ba';ctx.fillText(label,cw/2,by+bh/2+size*.03);
 ctx.restore();
}
function faceEffects(landmarks,i,now){
 const left=pos(landmarks,234),right=pos(landmarks,454),forehead=pos(landmarks,10),chin=pos(landmarks,152),leftEye=pos(landmarks,33),rightEye=pos(landmarks,263),nose=pos(landmarks,2);
 const width=span(left,right),height=span(forehead,chin),rot=Math.atan2(rightEye.y-leftEye.y,rightEye.x-leftEye.x);
 const cheeks=[pos(landmarks,205),pos(landmarks,425)];
 const anim=state.animateAssets; const pulse=anim?(1+0.04*Math.sin(now*.006+i)):1; const glowPhase=now*.004+i;
 if(state.tattoo!=='none'){
   const targets=state.tattooPosition==='forehead'?[pos(landmarks,151)]:state.tattooPosition==='right'?[cheeks[0]]:cheeks;
   for(let j=0;j<targets.length;j++){
     let p=targets[j];
     const baseW=width*(state.tattooPosition==='forehead'?.38:.42);
     const w=baseW*state.tattooSize*pulse;
     imageAt(state.tattoo,p.x,p.y,w,0,rot+(j===1?-.06:.06),true);
     if(anim){
       sparkle(p.x-w*.22,p.y-w*.16,Math.max(3,w*.04),glowPhase+j);
       sparkle(p.x+w*.20,p.y+w*.14,Math.max(3,w*.032),-glowPhase-j);
     }
   }
 }
 if(state.glasses!=='none'){
   const eyeCenterX=(leftEye.x+rightEye.x)/2,eyeCenterY=(leftEye.y+rightEye.y)/2;
   imageAt(state.glasses,eyeCenterX,eyeCenterY,width*1.18*(anim?1+0.015*Math.sin(now*.01+i):1),0,rot,true);
 }
 if(state.headwear!=='none'){
   const headX=(pos(landmarks,127).x+pos(landmarks,356).x)/2;
   drawHeadwear(state.headwear,headX,forehead.y,width,height,rot);
 }
 if(state.moustache!=='none') moustache(nose.x,nose.y+height*.105,width*.59,rot,state.moustache);
 if(state.effect!=='none'){
  const t=now*.001;
  for(let j=0;j<8;j++){
   const phase=t*.75+j*1.73+i*.7,xx=forehead.x+Math.cos(phase+j)*width*(.68+(j%3)*.12),yy=forehead.y+Math.sin(phase*1.4+j)*height*.60;
   if(state.effect==='effect_stars')sparkle(xx,yy,Math.max(3,width*.035)*(1+.25*Math.sin(phase)),phase);
   if(state.effect==='effect_dreidel')imageAt('tattoo_dreidels',xx,yy,width*.27,0,phase,true);
   if(state.effect==='effect_coins')imageAt('tattoo_coins',xx,yy,width*.20,0,phase,true);
   if(state.effect==='effect_soccer_hanukkah')imageAt('tattoo_soccer_hanukkah',xx,yy,width*.25,0,phase,true);
   if(state.effect==='effect_fireworks'){for(let k=0;k<7;k++){const a=k*Math.PI*2/7+phase;ctx.strokeStyle=k%2?'#ffe08b':'#8dcaff';ctx.lineWidth=Math.max(1,width*.013);ctx.beginPath();ctx.moveTo(xx+Math.cos(a)*width*.05,yy+Math.sin(a)*width*.05);ctx.lineTo(xx+Math.cos(a)*width*.22,yy+Math.sin(a)*width*.22);ctx.stroke();}}
  }
 }
}
function draw(now=0){
 if(!state.running||video.readyState<2||!video.videoWidth)return;
 const cw=canvas.width,ch=canvas.height,vw=video.videoWidth,vh=video.videoHeight;
 ctx.fillStyle='#060b1d';ctx.fillRect(0,0,cw,ch);
 // Cover entire screen while matching MediaPipe coordinate system to cropped video.
 const scale=Math.min(cw/vw,ch/vh),dx=(cw-vw*scale)/2,dy=(ch-vh*scale)/2;
 ctx.save();ctx.translate(dx,dy);ctx.scale(scale,scale);
 if(state.facing==='user'){ctx.translate(vw,0);ctx.scale(-1,1);}
 ctx.drawImage(video,0,0,vw,vh);
 if(state.faces?.faceLandmarks?.length){state.faces.faceLandmarks.forEach((lm,i)=>faceEffects(lm,i,now));}
 ctx.restore();
 // Background artwork and its single greeting are shown only if one is selected.
 if(state.background!=='none') drawBackgroundOverlay(state.background,cw,ch);
}
let frameHandle=0;
function loop(now){if(!state.running)return;
 if(video.readyState>=2&&state.model&&video.currentTime!==state.lastVideoTime&&now-state.lastDetect>90){state.lastVideoTime=video.currentTime;state.lastDetect=now;
  try{state.faces=state.model.detectForVideo(video,now);}catch(e){console.warn('Face detection frame error',e);}
  const count=state.faces?.faceLandmarks?.length||0;$('#facesPill').textContent=count?`😊 ${count} פנים`:'🔎 מחפשים פנים';
 }
 if(video.readyState>=2)draw(now);
 frameHandle=requestAnimationFrame(loop);
}
// Size Canvas to the camera region (not the full window) now that the controls are above it.
function resizeCanvas(){
 const bounds=canvas.getBoundingClientRect();
 const ratio=Math.min(window.devicePixelRatio||1,2);
 const width=Math.max(1,Math.round(bounds.width*ratio));
 const height=Math.max(1,Math.round(bounds.height*ratio));
 if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height;}
}
window.addEventListener('resize',resizeCanvas);
if('ResizeObserver' in window){new ResizeObserver(resizeCanvas).observe($('#cameraZone'));}
resizeCanvas();
// Show/hide the selector to give more space to the camera without covering it.
$('#toggleOptions').addEventListener('click',()=>{
 const area=$('#optionArea');
 area.hidden=!area.hidden;
 const expanded=!area.hidden;
 $('#toggleOptions').setAttribute('aria-expanded',String(expanded));
 $('#toggleOptions').textContent=expanded?'◀️ סגירה':'▶️ פתיחה';
 $('#controlPanel').classList.toggle('sidebar-collapsed',!expanded);
 resizeCanvas();
});
function stop(){state.stream?.getTracks().forEach(t=>t.stop());state.stream=null;}
async function openCam(){stop();const constraints={video:{facingMode:{ideal:state.facing},width:{ideal:1280},height:{ideal:720}},audio:false};
 let stream;try{stream=await navigator.mediaDevices.getUserMedia(constraints);}catch(e){if(e.name==='OverconstrainedError')stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});else throw e;}
 video.srcObject=stream;state.stream=stream;await video.play();
 if(!video.videoWidth)await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('לא התקבלה תמונה מהמצלמה')),10000);video.addEventListener('loadedmetadata',()=>{clearTimeout(timer);resolve();},{once:true});});
 state.faces=null;state.lastVideoTime=-1;
}
// Face tracking loader adapted from the user's working face-magic.zip (makeLandmarker).
// Use the same three CDN/version attempts and the same GPU -> CPU fallback.
// The files are loaded into the browser, not uploaded to a server.
const MP_SOURCES = [
  {base:'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22',version:'0.10.22'},
  {base:'https://unpkg.com/@mediapipe/tasks-vision@0.10.22',version:'0.10.22'},
  {base:'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21',version:'0.10.21'}
];
const FACE_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
async function setupFaceModel(){
  if (state.pending || state.model) return;
  state.pending=true;
  $('#loading').hidden=false;
  $('#errorBox').hidden=true;
  const errors=[];
  try {
    for (const source of MP_SOURCES) {
      $('#loading').textContent=`טוענים זיהוי פנים (${source.version})... ✨`;
      try {
        // Exactly the package entry point used in the working game.
        const visionModule=await import(`${source.base}/vision_bundle.mjs`);
        const {FaceLandmarker,FilesetResolver}=visionModule;
        if (!FaceLandmarker || !FilesetResolver) throw new Error('FaceLandmarker חסר בספרייה שנטענה');
        const vision=await FilesetResolver.forVisionTasks(`${source.base}/wasm`);
        for (const delegate of ['GPU','CPU']) {
          try {
            state.model=await FaceLandmarker.createFromOptions(vision,{
              baseOptions:{modelAssetPath:FACE_MODEL_URL,delegate},
              runningMode:'VIDEO',numFaces:8,outputFaceBlendshapes:true
            });
            $('#facesPill').textContent='✅ הזיהוי מוכן';
            $('#errorBox').hidden=true;
            return;
          } catch(err) {
            errors.push(`${source.version} ${delegate}: ${String(err?.message||err).slice(0,180)}`);
          }
        }
      } catch(err) {
        errors.push(`${source.version}: ${String(err?.message||err).slice(0,180)}`);
      }
    }
    throw new Error(errors.join(' / ')||'לא הצלחנו לטעון את MediaPipe');
  } catch(err) {
    console.error('MediaPipe failed',err);
    $('#errorBox').hidden=false;
    $('#errorDetails').textContent=String(err?.message||err).slice(0,850);
    $('#facesPill').textContent='⚠️ אין זיהוי';
  } finally {
    state.pending=false;
    $('#loading').hidden=true;
  }
}
function cameraError(e){if(!window.isSecureContext)return 'פתחו דרך GitHub Pages בכתובת https:// ולא כקובץ file://';if(e.name==='NotAllowedError')return 'המצלמה חסומה: אפשרו גישה למצלמה בהגדרות האתר.';return String(e.message||e);}
$('#startButton').addEventListener('click',async()=>{$('#startButton').disabled=true;
 try{if(!navigator.mediaDevices?.getUserMedia)throw Error('נדרש HTTPS ודפדפן עם תמיכה במצלמה.');await openCam();state.running=true;$('#welcome').hidden=true;$('#saveButton').disabled=false;$('#flipButton').disabled=false;$('#recordButton').disabled=false;$('#recordStatus').textContent='מוכנים לסרטון חנוכה ✨';requestAnimationFrame(loop);void setupFaceModel();}
 catch(e){alert(cameraError(e));$('#startButton').disabled=false;}});
$('#retryButton').addEventListener('click',()=>void setupFaceModel());
$('#flipButton').addEventListener('click',async()=>{if(recordingState.phase!=='idle')return;state.running=false;cancelAnimationFrame(frameHandle);const old=state.facing;state.facing=old==='user'?'environment':'user';try{await openCam();}catch(e){state.facing=old;try{await openCam();}catch(e2){alert(cameraError(e2));return;}}state.running=true;requestAnimationFrame(loop);});
function photoBlob(){return new Promise((resolve,reject)=>{draw(performance.now());canvas.toBlob(blob=>blob?resolve(blob):reject(Error('לא ניתן להכין תמונה')),'image/png');});}
async function savePhoto(){if(!state.running)return;try{const blob=await photoBlob();const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`hanukkah-magic-${Date.now()}.png`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch(e){alert(e.message);}}
$('#saveButton').addEventListener('click',savePhoto);
window.addEventListener('pagehide',()=>{state.running=false;cancelAnimationFrame(frameHandle);stop();});


// Video capture with optional microphone audio; no music tracks or server upload.
const recordingState={phase:'idle',recorder:null,stream:null,micStream:null,audioContext:null,destination:null,
  liveOscillators:[],countdown:null,stopTimer:null,tickTimer:null,startedAt:0,maxSeconds:120,chunks:[],result:null,extension:'webm',mime:'video/webm'};
function recordingStatus(message){$('#recordStatus').textContent=message;}
function clearRecordTimers(){for(const name of ['countdown','stopTimer','tickTimer']){if(recordingState[name]!=null){clearTimeout(recordingState[name]);clearInterval(recordingState[name]);recordingState[name]=null;}}}
function cleanupRecordMedia(){
 clearRecordTimers();
 for(const osc of recordingState.liveOscillators){try{osc.stop();}catch(e){}}
 recordingState.liveOscillators.length=0;
 try{recordingState.stream?.getTracks().forEach(t=>t.stop());}catch(e){}
 try{recordingState.micStream?.getTracks().forEach(t=>t.stop());}catch(e){}
 try{recordingState.audioContext?.close();}catch(e){}
 recordingState.stream=null;recordingState.micStream=null;recordingState.audioContext=null;recordingState.destination=null;
 $('#flipButton').disabled=!state.running;
}
function preferredRecordingMime(){
 if(typeof MediaRecorder==='undefined')return null;
 const candidates=[
  'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
  'video/mp4',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm'
 ];
 return candidates.find(type=>MediaRecorder.isTypeSupported(type))||null;
}
function recordButtonState(){
 const recording=recordingState.phase==='recording',busy=recordingState.phase==='countdown'||recordingState.phase==='stopping';
 const button=$('#recordButton');button.classList.toggle('is-recording',recording);
 button.textContent=recording?'⏹ סיים הקלטה':busy?'⏳ מתכוננים...':'🔴 הקלט וידאו';
 button.disabled=!state.running||busy;
 $('#recordMic').disabled=recording||busy;
}
async function beginVideoRecording(){
 if(recordingState.phase!=='idle'||!state.running)return;
 if(typeof canvas.captureStream!=='function'||typeof MediaRecorder==='undefined'){
  recordingStatus('הדפדפן הזה לא תומך בהקלטת וידאו. נסו Chrome או Safari עדכניים.');return;
 }
 const mime=preferredRecordingMime();
 if(!mime){recordingStatus('לא נמצא פורמט הקלטת וידאו שהדפדפן תומך בו.');return;}
 recordingState.phase='countdown';recordButtonState();
 recordingState.result=null;$('#recordResult').hidden=true;
 recordingState.maxSeconds=120;
 recordingState.mime=mime;recordingState.extension=mime.includes('mp4')?'mp4':'webm';
 const wantMic=$('#recordMic').checked;
 try{
  // Create and resume audio on the real user click, before the countdown, for iOS support.
  if(wantMic){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)throw new Error('אין תמיכה בהקלטת שמע בדפדפן');
   recordingState.audioContext=new AC();
   await recordingState.audioContext.resume();
   recordingState.destination=recordingState.audioContext.createMediaStreamDestination();
  }
  if(wantMic){
   try{
    recordingStatus('🎤 מבקשים אישור למיקרופון...');
    recordingState.micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
    const source=recordingState.audioContext.createMediaStreamSource(recordingState.micStream);
    source.connect(recordingState.destination);
   }catch(err){
    // Continue recording without sound when microphone is denied.
    recordingStatus('המיקרופון לא אושר. נמשיך בלי קול מהמשתתפים.');
   }
  }
  for(let seconds=3;seconds>0;seconds--){
   if(recordingState.phase!=='countdown')return;
   recordingStatus(`מתחילים בעוד ${seconds}... 🎬`);
   await new Promise(resolve=>{recordingState.countdown=setTimeout(resolve,1000);});
  }
  if(!state.running)throw new Error('המצלמה אינה פעילה');
  const capture=canvas.captureStream(24);
  const tracks=[...capture.getVideoTracks()];
  if(recordingState.destination)tracks.push(...recordingState.destination.stream.getAudioTracks());
  recordingState.stream=new MediaStream(tracks);
  // Some devices claim MP4 support but reject the constructed stream; the error is surfaced.
  recordingState.recorder=new MediaRecorder(recordingState.stream,{mimeType:mime,videoBitsPerSecond:2400000});
  recordingState.chunks=[];
  recordingState.recorder.ondataavailable=e=>{if(e.data?.size)recordingState.chunks.push(e.data);};
  recordingState.recorder.onerror=e=>{console.error('Recording error',e);recordingStatus('אירעה תקלה בהקלטה. נסו שוב.');if(recordingState.phase==='recording')stopVideoRecording();};
  recordingState.recorder.onstop=finishVideoRecording;
  recordingState.recorder.start(500);
  recordingState.startedAt=performance.now();recordingState.phase='recording';
  $('#flipButton').disabled=true;
  recordButtonState();
  recordingState.tickTimer=setInterval(()=>{
    const elapsed=(performance.now()-recordingState.startedAt)/1000;
    recordingStatus(`🔴 מקליטים ${Math.min(recordingState.maxSeconds,Math.floor(elapsed))}/${recordingState.maxSeconds} שניות`);
  },250);
  recordingStatus(`🔴 מקליטים 0/${recordingState.maxSeconds} שניות`);
  recordingState.stopTimer=setTimeout(stopVideoRecording,recordingState.maxSeconds*1000);
 }catch(e){
  console.error('Could not start recording',e);
  recordingStatus('לא ניתן להתחיל הקלטה: '+String(e?.message||e));
  recordingState.phase='idle';cleanupRecordMedia();recordButtonState();
 }
}
function stopVideoRecording(){
 if(recordingState.phase!=='recording')return;
 recordingState.phase='stopping';clearRecordTimers();recordButtonState();
 recordingStatus('מכינים את הסרטון לשמירה...');
 try{recordingState.recorder?.stop();}catch(e){
  recordingStatus('לא הצלחנו לסיים את ההקלטה: '+String(e.message||e));
  recordingState.phase='idle';cleanupRecordMedia();recordButtonState();
 }
}
function finishVideoRecording(){
 const chunks=recordingState.chunks;
 if(chunks.length){
  const blob=new Blob(chunks,{type:recordingState.recorder?.mimeType||recordingState.mime});
  recordingState.result={blob,extension:recordingState.extension};
  $('#recordResult').hidden=false;
  recordingStatus(`✅ הסרטון מוכן! ${(blob.size/1048576).toFixed(1)} MB — אפשר לשמור לטלפון.`);
 }else{recordingStatus('לא התקבל וידאו מההקלטה. נסו שוב.');}
 recordingState.phase='idle';cleanupRecordMedia();recordButtonState();
}
function videoFile(){
 const result=recordingState.result;
 if(!result)throw new Error('עדיין אין סרטון שמור');
 return new File([result.blob],`hanukkah-magic-${Date.now()}.${result.extension}`,{type:result.blob.type});
}
function downloadVideo(){
 if(!recordingState.result)return;
 const file=videoFile(),url=URL.createObjectURL(file),a=document.createElement('a');
 a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
 recordingStatus('הסרטון נשמר להורדות במכשיר. אפשר למצוא אותו בתיקיית ההורדות (Downloads).');
}
$('#recordButton').addEventListener('click',()=>recordingState.phase==='recording'?stopVideoRecording():beginVideoRecording());
$('#downloadVideoButton').addEventListener('click',downloadVideo);
window.addEventListener('pagehide',()=>{
 if(recordingState.phase==='recording')stopVideoRecording();
 else cleanupRecordMedia();
});

recordButtonState();
