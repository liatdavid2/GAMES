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
  ['tattoo_menorah_gold','חנוכייה זהובה'],['tattoo_torch','לפיד האור'],['tattoo_coins','דמי חנוכה']
 ],
 glasses:[['none','בלי משקפיים',null,'🚫'],['glasses_classic','משקפי שמש קלאסיים'],['glasses_star','משקפי שמש זהב וכוכבים'],['glasses_dreidel','משקפי סביבונים כחולים'],['glasses_rainbow','משקפי שמש קשת'],['glasses_menorah','משקפי חנוכייה זהובים'],['glasses_royal','משקפי נסיכה'],['glasses_pink','משקפי לבבות']],
 headwear:[['none','בלי כובע',null,'🚫'],['crown_princess_star','כתר נסיכת חנוכה'],['headband_fairy_hanukkah','קשת פיית חנוכה'],['hat_rainbow_magic','כובע קשת קסום'],['headband_princess_rainbow','קשת נסיכות וסביבונים'],['crown_menorah','כתר חנוכייה'],['crown_star','כתר מגן דוד'],['crown_candles','כתר נרות'],['hat_magic','כובע קסמים'],['kippah','כיפה חגיגית'],['headband_dreidel','קשת סביבונים']],
 fun:[['none','בלי שפם',null,'🚫'],['moustache_dreidel','שפם סביבונים',null,'🥸'],['moustache_gold','שפם זהב',null,'〰️'],['moustache_fire','שפם להבות',null,'🔥'],['effect_stars','כוכבים עפים',null,'✨'],['effect_dreidel','סביבונים מסתובבים',null,'🌀'],['effect_coins','גשם מטבעות',null,'🪙'],['effect_fireworks','זיקוקי חנוכה',null,'🎆']]
};
const state={tab:'tattoos',tattoo:'none',glasses:'none',headwear:'none',moustache:'none',effect:'none',tattooSize:1.05,headwearSize:1.05,glassesSize:1.05,tattooPosition:'both',animateAssets:false,facing:'user',running:false,stream:null,model:null,faces:null,lastVideoTime:-1,lastDetect:0,painting:false,pending:false};
const allAssetNames=[...new Set([...DATA.tattoos,...DATA.headwear,...DATA.glasses].map(x=>x[0]).filter(x=>x!=='none'))];
const imgs={};
for(const name of allAssetNames){const im=new Image();im.src=`assets/${name}.${name.startsWith('glasses_')?'svg':'png'}`;imgs[name]=im;}
const asset=(name)=>imgs[name]?.complete&&imgs[name]?.naturalWidth?imgs[name]:null;
function tabs(){document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('selected',b.dataset.tab===state.tab);b.setAttribute('aria-selected',String(b.dataset.tab===state.tab));});
 const holder=$('#choices');holder.replaceChildren();
 const entries=DATA[state.tab];
 for(const [id,label,_,fallback] of entries){const btn=document.createElement('button');btn.className='choice';btn.type='button';btn.dataset.id=id;btn.setAttribute('aria-label',label);
 const im=imgs[id];if(im){const thumb=document.createElement('img');thumb.src=im.src;thumb.alt='';btn.append(thumb);}else{const icon=document.createElement('span');icon.className='icon';icon.textContent=fallback||'✨';btn.append(icon);}
 const caption=document.createElement('span');caption.textContent=label;btn.append(caption);holder.append(btn);
 btn.addEventListener('click',()=>{if(state.tab==='tattoos')state.tattoo=id;else if(state.tab==='headwear')state.headwear=id;else if(state.tab==='glasses')state.glasses=id;else if(id==='none'){state.moustache='none';state.effect='none';}else if(id.startsWith('moustache'))state.moustache=id;else state.effect=state.effect===id?'none':id;refreshSelected();});}
 refreshSelected();}
function refreshSelected(){document.querySelectorAll('.choice').forEach(b=>{const id=b.dataset.id;const sel=state.tab==='tattoos'?state.tattoo===id:state.tab==='headwear'?state.headwear===id:state.tab==='glasses'?state.glasses===id:id.startsWith('effect')?state.effect===id:state.moustache===id;const selected=sel&&id!=='none';b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));});}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{state.tab=b.dataset.tab;tabs();}));
$('#tattooSize').addEventListener('input',e=>state.tattooSize=Number(e.target.value)/100);
$('#headwearSize').addEventListener('input',e=>state.headwearSize=Number(e.target.value)/100);
$('#glassesSize').addEventListener('input',e=>state.glassesSize=Number(e.target.value)/100);
document.querySelectorAll('input[name="tattooPosition"]').forEach(radio=>radio.addEventListener('change',e=>{if(e.target.checked)state.tattooPosition=e.target.value;}));
$('#recordMusic').addEventListener('change',()=>{const enabled=$('#recordMusic').checked;$('#melodyStyle').disabled=!enabled;});
$('#resetButton').addEventListener('click',()=>{state.tattoo='none';state.headwear='none';state.glasses='none';state.moustache='none';state.effect='none';tabs();});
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
// Headwear is anchored by its lower edge to the hairline, not by its center.
// Do not pass through imageAt(..., keepInFrame=true): the latter's vertical
// clamping used to move tall tiaras down onto eyes when a face was near an edge.
const headwearPlacement={
 crown_menorah:{width:1.27,below:.02},
 crown_star:{width:1.24,below:.02},
 crown_candles:{width:1.24,below:.03},
 crown_princess_star:{width:.94,below:.075},
 headband_fairy_hanukkah:{width:.91,below:.09},
 headband_princess_rainbow:{width:.95,below:.095},
 headband_dreidel:{width:1.22,below:.055},
 hat_magic:{width:1.16,below:.07},
 hat_rainbow_magic:{width:.98,below:.08},
 kippah:{width:1.02,below:.015}
};
function drawHeadwear(name,headX,hairlineY,faceW,faceH,angle,size){
 const im=asset(name);if(!im)return;
 const placement=headwearPlacement[name]||{width:1.15,below:.04};
 const artW=faceW*placement.width*size;
 const artH=artW*im.naturalHeight/im.naturalWidth;
 // Anchor the last visible edge at the hairline (slightly below for headbands).
 // Limited upward fit adjustment helps close-up selfies without forcing art down.
 const baseY=hairlineY+faceH*placement.below;
 const available=Math.max(0,baseY-8);
 const fitFactor=Math.max(.58,Math.min(1,available/Math.max(1,artH)));
 const finalW=artW*fitFactor, finalH=artH*fitFactor;
 ctx.save();ctx.translate(headX,baseY);ctx.rotate(angle);
 ctx.drawImage(im,-finalW/2,-finalH,finalW,finalH);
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
     const baseW=width*(state.tattooPosition==='forehead'?.42:.57)*state.tattooSize;
     const w=baseW*pulse;
     imageAt(state.tattoo,p.x,p.y,w,0,rot+(j===1?-.06:.06),true);
     if(anim){
       sparkle(p.x-w*.22,p.y-w*.16,Math.max(3,w*.04),glowPhase+j);
       sparkle(p.x+w*.20,p.y+w*.14,Math.max(3,w*.032),-glowPhase-j);
     }
   }
 }
 if(state.glasses!=='none'){
   const eyeCenterX=(leftEye.x+rightEye.x)/2,eyeCenterY=(leftEye.y+rightEye.y)/2;
   imageAt(state.glasses,eyeCenterX,eyeCenterY,width*1.27*state.glassesSize*(anim?1+0.015*Math.sin(now*.01+i):1),0,rot,true);
 }
 if(state.headwear!=='none'){
   const headX=(pos(landmarks,127).x+pos(landmarks,356).x)/2;
   drawHeadwear(state.headwear,headX,forehead.y,width,height,rot,state.headwearSize);
 }
 if(state.moustache!=='none') moustache(nose.x,nose.y+height*.105,width*.59*state.headwearSize,rot,state.moustache);
 if(state.effect!=='none'){
  const t=now*.001;
  for(let j=0;j<8;j++){
   const phase=t*.75+j*1.73+i*.7,xx=forehead.x+Math.cos(phase+j)*width*(.68+(j%3)*.12),yy=forehead.y+Math.sin(phase*1.4+j)*height*.60;
   if(state.effect==='effect_stars')sparkle(xx,yy,Math.max(3,width*.035)*(1+.25*Math.sin(phase)),phase);
   if(state.effect==='effect_dreidel')imageAt('tattoo_dreidels',xx,yy,width*.27,0,phase,true);
   if(state.effect==='effect_coins')imageAt('tattoo_coins',xx,yy,width*.20,0,phase,true);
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
 // Greeting in picture and live preview. Draw after mirrored camera, so Hebrew remains readable.
 const fontSize=Math.max(23,Math.min(cw*.067,49));ctx.font=`900 ${fontSize}px system-ui, Arial`;ctx.textAlign='center';ctx.textBaseline='middle';
 const greetingY=ch-fontSize*0.9-12;ctx.shadowBlur=14;ctx.shadowColor='#ffb54c';ctx.lineWidth=Math.max(4,fontSize*.15);ctx.strokeStyle='#42245b';ctx.strokeText('✨ חנוכה שמח! ✨',cw/2,greetingY);ctx.fillStyle='#ffe5a0';ctx.fillText('✨ חנוכה שמח! ✨',cw/2,greetingY);ctx.shadowBlur=0;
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
 try{if(!navigator.mediaDevices?.getUserMedia)throw Error('נדרש HTTPS ודפדפן עם תמיכה במצלמה.');await openCam();state.running=true;$('#welcome').hidden=true;$('#saveButton').disabled=false;$('#shareButton').disabled=false;$('#flipButton').disabled=false;$('#recordButton').disabled=false;$('#recordStatus').textContent='מוכנים לסרטון חנוכה ✨';requestAnimationFrame(loop);void setupFaceModel();}
 catch(e){alert(cameraError(e));$('#startButton').disabled=false;}});
$('#retryButton').addEventListener('click',()=>void setupFaceModel());
$('#flipButton').addEventListener('click',async()=>{if(recordingState.phase!=='idle')return;state.running=false;cancelAnimationFrame(frameHandle);const old=state.facing;state.facing=old==='user'?'environment':'user';try{await openCam();}catch(e){state.facing=old;try{await openCam();}catch(e2){alert(cameraError(e2));return;}}state.running=true;requestAnimationFrame(loop);});
function photoBlob(){return new Promise((resolve,reject)=>{draw(performance.now());canvas.toBlob(blob=>blob?resolve(blob):reject(Error('לא ניתן להכין תמונה')),'image/png');});}
async function savePhoto(){if(!state.running)return;try{const blob=await photoBlob();const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`hanukkah-magic-${Date.now()}.png`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch(e){alert(e.message);}}
$('#saveButton').addEventListener('click',savePhoto);
$('#shareButton').addEventListener('click',async()=>{if(!state.running)return;try{const blob=await photoBlob();const file=new File([blob],`hanukkah-magic-${Date.now()}.png`,{type:'image/png'});
 if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'חנוכה שמח!'});}
 else await savePhoto();
 }catch(e){if(e.name!=='AbortError')alert('לא ניתן לשתף כרגע, השתמשו בשמירת תמונה.');}});
window.addEventListener('pagehide',()=>{state.running=false;cancelAnimationFrame(frameHandle);stop();});


// Original, short festive melody: synthesized live with Web Audio and mixed into the captured canvas stream.
// No music files, third-party audio, microphone upload or background server are used.
const recordingState={phase:'idle',recorder:null,stream:null,micStream:null,audioContext:null,destination:null,
  liveOscillators:[],countdown:null,stopTimer:null,tickTimer:null,startedAt:0,maxSeconds:15,chunks:[],result:null,extension:'webm',mime:'video/webm'};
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
function hz(midi){return 440*Math.pow(2,(midi-69)/12);}
function scheduleTone(ctxAudio,destination,note,start,length,gainValue,wave='sine',attack=.012){
 if(start>=ctxAudio.currentTime+999999)return; // no-op guard
 const osc=ctxAudio.createOscillator(),env=ctxAudio.createGain();
 const safeLength=Math.max(.05,length);
 osc.type=wave;osc.frequency.setValueAtTime(hz(note),start);
 env.gain.setValueAtTime(.0001,start);
 env.gain.exponentialRampToValueAtTime(gainValue,start+Math.min(attack,safeLength*.3));
 env.gain.exponentialRampToValueAtTime(.0001,start+safeLength);
 osc.connect(env);env.connect(destination);
 osc.start(start);osc.stop(start+safeLength+.02);
 recordingState.liveOscillators.push(osc);
}
function playBellsDance(ctxAudio,destination,duration){
 const eighth=0.185,begin=ctxAudio.currentTime+0.04;
 const musicOut=ctxAudio.createGain();musicOut.gain.value=0.40;musicOut.connect(destination);musicOut.connect(ctxAudio.destination);
 const tone=(n,t,l,g,w='sine',a=.012)=>{if(t<begin+duration-.03)scheduleTone(ctxAudio,musicOut,n,t,Math.min(l,begin+duration-t-.02),g,w,a)};
 const melody=[[0,74,2],[2,78,1],[3,81,2],[5,78,1],[6,76,2],[8,74,1],[9,71,3],[12,74,1],[13,76,1],[14,78,2],[16,81,2],[18,83,2],[20,81,1],[21,78,3],[24,81,2],[26,83,1],[27,86,2],[29,83,1],[30,81,2],[32,78,1],[33,76,3],[36,78,1],[37,81,1],[38,79,2],[40,76,2],[42,74,3],[45,74,3]];
 const phrase=48,chordRoots=[50,47,55,52,50,55,47,50];
 for(let cycle=0;cycle<Math.ceil(duration/(phrase*eighth));cycle++){
  const offset=cycle*phrase;
  for(const [step,note,len] of melody){const t=begin+(offset+step)*eighth;if(t>=begin+duration-.05)break;tone(note,t,eighth*len*.91,.14,'sine',.006);tone(note+12,t,eighth*len*.48,.023,'triangle',.006);}
  for(let bar=0;bar<8;bar++){const step=offset+bar*6,root=chordRoots[bar],t=begin+step*eighth;if(t>=begin+duration-.05)break;tone(root,t,eighth*2.5,.050,'triangle');tone(root+12,t+eighth*3,eighth*2,.024,'triangle');tone(root+16,t+eighth*3,eighth*1.8,.018,'sine');tone(root+19,t+eighth*3,eighth*1.8,.018,'sine');tone(93,t+eighth*2,eighth*.22,.009,'sine',.003);tone(93,t+eighth*5,eighth*.22,.009,'sine',.003);}
 }
}
function playDreidelPop(ctxAudio,destination,duration){
 const beat=0.26,begin=ctxAudio.currentTime+0.04;
 const musicOut=ctxAudio.createGain();musicOut.gain.value=0.42;musicOut.connect(destination);musicOut.connect(ctxAudio.destination);
 const tone=(n,t,l,g,w='triangle',a=.01)=>{if(t<begin+duration-.03)scheduleTone(ctxAudio,musicOut,n,t,Math.min(l,begin+duration-t-.02),g,w,a)};
 const melody=[[0,76,1],[1,79,1],[2,81,2],[4,79,1],[5,76,1],[6,74,2],[8,76,1],[9,79,1],[10,81,2],[12,83,1],[13,81,1],[14,79,2]];
 const bass=[50,50,55,57,50,47,55,57];
 for(let cycle=0;cycle<Math.ceil(duration/(16*beat));cycle++){
  const off=cycle*16;
  for(const [step,note,len] of melody){const t=begin+(off+step)*beat;if(t>=begin+duration-.05)break;tone(note,t,beat*len*.88,.12,'triangle');tone(note+12,t,beat*len*.40,.018,'square');}
  for(let bar=0;bar<8;bar++){const t=begin+(off+bar*2)*beat;if(t>=begin+duration-.05)break;const root=bass[bar];tone(root,t,beat*.95,.055,'sawtooth');tone(root+7,t+beat,beat*.85,.03,'triangle');tone(95,t+beat*.5,beat*.10,.012,'sine',.004);}
 }
}
function playLightsParty(ctxAudio,destination,duration){
 const beat=0.22,begin=ctxAudio.currentTime+0.04;
 const musicOut=ctxAudio.createGain();musicOut.gain.value=0.40;musicOut.connect(destination);musicOut.connect(ctxAudio.destination);
 const tone=(n,t,l,g,w='sine',a=.008)=>{if(t<begin+duration-.03)scheduleTone(ctxAudio,musicOut,n,t,Math.min(l,begin+duration-t-.02),g,w,a)};
 const melody=[[0,74,1],[1,76,1],[2,78,1],[3,81,1],[4,78,1],[5,76,1],[6,74,2],[8,76,1],[9,78,1],[10,81,1],[11,83,1],[12,81,1],[13,78,1],[14,76,2]];
 const chords=[[50,57,62],[55,62,67],[57,64,69],[50,57,62]];
 for(let cycle=0;cycle<Math.ceil(duration/(16*beat));cycle++){
  const off=cycle*16;
  for(const [step,note,len] of melody){const t=begin+(off+step)*beat;if(t>=begin+duration-.05)break;tone(note,t,beat*len*.9,.11,'sine');tone(note+12,t,beat*len*.35,.016,'triangle');}
  for(let bar=0;bar<4;bar++){const t=begin+(off+bar*4)*beat;if(t>=begin+duration-.05)break;for(const [idx,n] of chords[bar].entries()){tone(n,t+idx*beat*.15,beat*2.8,.024,'triangle');} tone(chords[bar][0]-12,t,beat*1.2,.05,'square'); tone(95,t+beat*2,beat*.15,.012,'sine',.004);}
 }
}
function playSelectedMelody(ctxAudio,destination,duration){
 const choice=($('#melodyStyle')?.value)||'bellsDance';
 if(choice==='dreidelPop') return playDreidelPop(ctxAudio,destination,duration);
 if(choice==='lightsParty') return playLightsParty(ctxAudio,destination,duration);
 return playBellsDance(ctxAudio,destination,duration);
}
function recordButtonState(){
 const recording=recordingState.phase==='recording',busy=recordingState.phase==='countdown'||recordingState.phase==='stopping';
 const button=$('#recordButton');button.classList.toggle('is-recording',recording);
 button.textContent=recording?'⏹ סיום הקלטה':busy?'⏳ מתכוננים...':'🔴 התחלת הקלטה';
 button.disabled=!state.running||busy;
 $('#recordLength').disabled=recording||busy;
 $('#recordMusic').disabled=recording||busy;
 $('#melodyStyle').disabled=recording||busy||!$('#recordMusic').checked;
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
 recordingState.maxSeconds=Number($('#recordLength').value)||15;
 recordingState.mime=mime;recordingState.extension=mime.includes('mp4')?'mp4':'webm';
 const wantMusic=$('#recordMusic').checked,wantMic=$('#recordMic').checked;
 try{
  // Create and resume audio on the real user click, before the countdown, for iOS support.
  if(wantMusic||wantMic){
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
    // Continue recording with music/video even when microphone is denied.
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
  if(wantMusic&&recordingState.audioContext){playSelectedMelody(recordingState.audioContext,recordingState.destination,recordingState.maxSeconds);}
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
  recordingStatus(`✅ הסרטון מוכן! ${(blob.size/1048576).toFixed(1)} MB — אפשר לשמור או לשתף.`);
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
 recordingStatus('הסרטון הועבר להורדות. אם הוא לא נשמר בטלפון, נסו שיתוף וידאו.');
}
async function shareVideo(){
 if(!recordingState.result)return;
 const file=videoFile();
 try{
  if(navigator.canShare?.({files:[file]})&&navigator.share)await navigator.share({files:[file],title:'חנוכה שמח!'});
  else downloadVideo();
 }catch(err){if(err?.name!=='AbortError')recordingStatus('שיתוף אינו נתמך במכשיר; השתמשו בשמירת וידאו.');}
}
$('#recordButton').addEventListener('click',()=>recordingState.phase==='recording'?stopVideoRecording():beginVideoRecording());
$('#downloadVideoButton').addEventListener('click',downloadVideo);
$('#shareVideoButton').addEventListener('click',shareVideo);
window.addEventListener('pagehide',()=>{
 if(recordingState.phase==='recording')stopVideoRecording();
 else cleanupRecordMedia();
});

recordButtonState();
$('#melodyStyle').disabled=!$('#recordMusic').checked;
