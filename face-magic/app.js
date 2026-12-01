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
 glasses:[
  ['none','בלי משקפיים',null,'🚫'],
  ['gls_candles_blue','נרות חגיגיים כחולים'],
  ['gls_donuts_gold','סופגניות וזהב'],
  ['gls_dreidels_blue','סביבונים כחולים'],
  ['gls_menorah_gold','חנוכיות זהובות'],
  ['gls_heart_bow','לבבות וסרט חגיגי'],
  ['gls_donut_purple','סופגנייה סגולה'],
  ['gls_gifts','מתנות חנוכה'],
  ['gls_dreidels_gold','סביבונים מוזהבים'],
  ['glasses_soccer_hanukkah','כדורגל חנוכה ⚽']
 ],
 headwear:[
  ['none','בלי כובע או כתר',null,'🚫'],
  ['crown_hanukkiah_bows','כתר חנוכייה וסרטים'],
  ['crown_pink_sufganiyot','כתר נרות וסופגניות'],
  ['crown_golden_dreidels','כתר סביבונים'],
  ['crown_royal_sufganiyot','כתר סופגניות מלכותי'],
  ['hat_candles_gold','כובע נרות חגיגי'],
  ['hat_menorah_sufganiyah','כובע חנוכייה וסופגנייה'],
  ['crown_purple_sufganiyot','כתר סגול לחנוכה'],
  ['hat_soccer_menorah','כובע כדורגל וחנוכייה'],
  ['crown_menorah','כתר חנוכייה זהוב'],
  ['crown_candles','כתר אורות חנוכה']
 ],
 fun:[
  ['none','בלי שפם ואפקטים',null,'🚫'],
  ['moustache_dreidel','שפם סביבונים',null,'🥸'],
  ['moustache_gold','שפם זהוב',null,'🥸'],
  ['moustache_fire','שפם להבות',null,'🔥'],
  ['effect_hanukkiot','חנוכיות מרחפות',null,'🕎'],
  ['effect_sufganiyot','סופגניות ברקע',null,'🍩'],
  ['effect_dreidel_party','סביבונים נוצצים',null,'🌀'],
  ['effect_candles_glow','נרות זוהרים',null,'🕯️'],
  ['effect_gelt_gold','דמי חנוכה',null,'🪙'],
  ['effect_gifts','מתנות חנוכה',null,'🎁'],
  ['effect_festive','חגיגת חנוכה',null,'✨'],
  ['effect_fireworks','זיקוקים עדינים',null,'🎆']
 ]
};
const state={tab:'tattoos',tattoo:'none',glasses:'none',headwear:'none',moustache:'none',effect:'none',tattooSize:1.05,headwearSize:1.05,glassesSize:1.05,effectSize:1,tattooPosition:'forehead',animateAssets:false,facing:'user',running:false,stream:null,model:null,faces:null,lastVideoTime:-1,lastDetect:0,painting:false,pending:false};
const extraEffectAssets=['fx_gelt','fx_candle','fx_gift','fx_dreidel'];
const allAssetNames=[...new Set([...DATA.tattoos,...DATA.headwear,...DATA.glasses].map(x=>x[0]).filter(x=>x!=='none').concat(extraEffectAssets))];
const imgs={};
const assetExt=name=>'png';
for(const name of allAssetNames){const im=new Image();im.src=`assets/${name}.${assetExt(name)}?v=hanukkah-approved-v5-20261129`;imgs[name]=im;}
const asset=(name)=>imgs[name]?.complete&&imgs[name]?.naturalWidth?imgs[name]:null;
// Illustrated previews for background-only effects, not bare emoji thumbnails.
const effectThumbAssets={
 effect_hanukkiot:'tattoo_menorah_gold',
 effect_sufganiyot:'tattoo_donut',
 effect_dreidel_party:'fx_dreidel',
 effect_candles_glow:'fx_candle',
 effect_gelt_gold:'fx_gelt',
 effect_gifts:'fx_gift',
 effect_festive:'fx_gift'
};
function tabs(){document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('selected',b.dataset.tab===state.tab);b.setAttribute('aria-selected',String(b.dataset.tab===state.tab));});
 const holder=$('#choices');holder.replaceChildren();
 const entries=DATA[state.tab];
 for(const [id,label,_,fallback] of entries){const btn=document.createElement('button');btn.className='choice';btn.type='button';btn.dataset.id=id;btn.setAttribute('aria-label',label);
 const im=imgs[id]||imgs[effectThumbAssets[id]];if(im){const thumb=document.createElement('img');thumb.src=im.src;thumb.alt='';btn.append(thumb);}else{const icon=document.createElement('span');icon.className='icon';icon.textContent=fallback||'✨';btn.append(icon);}
 const caption=document.createElement('span');caption.textContent=label;btn.append(caption);holder.append(btn);
 btn.addEventListener('click',()=>{if(state.tab==='tattoos')state.tattoo=id;else if(state.tab==='headwear')state.headwear=id;else if(state.tab==='glasses')state.glasses=id;else if(id==='none'){state.moustache='none';state.effect='none';}else if(id.startsWith('moustache'))state.moustache=id;else state.effect=state.effect===id?'none':id;refreshSelected();});}
 refreshSelected();}
function refreshSelected(){document.querySelectorAll('.choice').forEach(b=>{const id=b.dataset.id;const sel=state.tab==='tattoos'?state.tattoo===id:state.tab==='headwear'?state.headwear===id:state.tab==='glasses'?state.glasses===id:id.startsWith('effect')?state.effect===id:state.moustache===id;const selected=sel&&id!=='none';b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));});}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{state.tab=b.dataset.tab;tabs();}));
document.querySelectorAll('input[name="tattooPosition"]').forEach(radio=>radio.addEventListener('change',e=>{if(e.target.checked)state.tattooPosition=e.target.value;}));
$('#tattooSize')?.addEventListener('input',e=>{state.tattooSize=parseFloat(e.target.value)||1.05;});
$('#headwearSize')?.addEventListener('input',e=>{state.headwearSize=parseFloat(e.target.value)||1.05;});
$('#effectSize')?.addEventListener('input',e=>{state.effectSize=parseFloat(e.target.value)||1;});
$('#resetButton').addEventListener('click',()=>{state.tattoo='none';state.headwear='none';state.glasses='none';state.moustache='none';state.effect='none';state.tattooSize=1.05;state.headwearSize=1.05;state.effectSize=1;state.tattooPosition='forehead';const ts=$('#tattooSize'),hs=$('#headwearSize'),forehead=$('input[name="tattooPosition"][value="forehead"]');if(ts)ts.value='1.05';if(hs)hs.value='1.05';const es=$('#effectSize');if(es)es.value='1.00';if(forehead)forehead.checked=true;tabs();});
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
 crown_hanukkiah_bows:{width:1.22,below:.12},
 crown_pink_sufganiyot:{width:1.24,below:.12},
 crown_golden_dreidels:{width:1.22,below:.12},
 crown_royal_sufganiyot:{width:1.22,below:.12},
 crown_purple_sufganiyot:{width:1.21,below:.12},
 hat_candles_gold:{width:1.16,below:.065},
 hat_menorah_sufganiyah:{width:1.17,below:.065},
 hat_soccer_menorah:{width:1.15,below:.07},
 crown_menorah:{width:1.22,below:.13},
 crown_candles:{width:1.20,below:.13}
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
   imageAt(state.glasses,eyeCenterX,eyeCenterY,width*1.12*(anim?1+0.015*Math.sin(now*.01+i):1),0,rot,false);
 }
 if(state.headwear!=='none'){
   const headX=(pos(landmarks,127).x+pos(landmarks,356).x)/2;
   drawHeadwear(state.headwear,headX,forehead.y,width,height,rot);
 }
 if(state.moustache!=='none') moustache(nose.x,nose.y+height*.105,width*.59,rot,state.moustache);

}
// Background effects are rendered in the actual camera coordinates, with a
// face-exclusion clip: they cannot cover a detected face even at maximum size.
// No background replacement, uploads or segmentation are needed.
function drawBackgroundEffects(now){
 if(state.effect==='none')return;
 const vw=video.videoWidth,vh=video.videoHeight;
 if(!vw||!vh)return;
 const size=Math.min(vw,vh)*.68*state.effectSize;
 const spots=[
  [.08,.12],[.27,.08],[.52,.09],[.75,.07],[.92,.13],
  [.07,.33],[.93,.33],[.06,.55],[.94,.57],
  [.09,.75],[.92,.79],[.19,.92],[.44,.91],[.68,.93],[.83,.91]
 ];
 ctx.save();
 // Use an even-odd path to keep the canvas outside expanded, face-sized ellipses.
 // Each exclusion also protects hairline and the outer cheeks.
 const faces=state.faces?.faceLandmarks||[];
 if(faces.length){
  // Subtract every face separately: an intersection of these clips also
  // protects overlapping faces when several people appear in the same frame.
  for(const lm of faces){
   const left=pos(lm,234),right=pos(lm,454),forehead=pos(lm,10),chin=pos(lm,152);
   const w=span(left,right),h=span(forehead,chin);
   const cx=(left.x+right.x)/2;
   const cy=(forehead.y+chin.y)/2-h*.085;
   const rot=Math.atan2(right.y-left.y,right.x-left.x);
   const rx=Math.max(25,w*.94),ry=Math.max(30,h*.86);
   ctx.beginPath();
   ctx.rect(0,0,vw,vh);
   ctx.moveTo(cx+Math.cos(rot)*rx,cy+Math.sin(rot)*rx);
   ctx.ellipse(cx,cy,rx,ry,rot,0,Math.PI*2);
   ctx.clip('evenodd');
  }
 }
 const time=now*.001;
 for(let j=0;j<spots.length;j++){
  const [fx,fy]=spots[j];
  const phase=time*.74+j*1.59;
  const x=vw*fx+Math.sin(phase)*vw*.014;
  const y=vh*fy+Math.cos(phase*1.16)*vh*.012;
  const spin=Math.sin(phase*.9)*.19;
  const baseSize=size*.21*(.95+.05*Math.sin(phase));
  let sticker=null;
  if(state.effect==='effect_hanukkiot') sticker='tattoo_menorah_gold';
  else if(state.effect==='effect_sufganiyot') sticker='tattoo_donut';
  else if(state.effect==='effect_dreidel_party') sticker='fx_dreidel';
  else if(state.effect==='effect_candles_glow') sticker='fx_candle';
  else if(state.effect==='effect_gelt_gold') sticker='fx_gelt';
  else if(state.effect==='effect_gifts') sticker='fx_gift';
  else if(state.effect==='effect_festive'){
   const mix=['tattoo_menorah_gold','tattoo_donut','fx_dreidel','fx_gelt','fx_candle','fx_gift'];
   sticker=mix[j%mix.length];
  }
  if(sticker){
   imageAt(sticker,x,y,baseSize*(sticker==='tattoo_donut'?.82:1),0,spin*.55,false);
  }else if(state.effect==='effect_fireworks'){
   const r=size*.09;
   for(let k=0;k<9;k++){
    const a=k*Math.PI*2/9+phase*.13;
    ctx.strokeStyle=k%2?'#ffe7a1':'#7bd3ff';
    ctx.lineWidth=Math.max(1.2,size*.0045);
    ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r*.25,y+Math.sin(a)*r*.25);
    ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);ctx.stroke();
   }
  }
 }
 ctx.restore();
}
function draw(now=0){
 if(!state.running||video.readyState<2||!video.videoWidth)return;
 const cw=canvas.width,ch=canvas.height,vw=video.videoWidth,vh=video.videoHeight;
 // Render the *entire camera frame* into the export canvas (no letterbox or black bars).
 // The exported image/video uses the camera's aspect ratio, independently of sidebar/layout.
 ctx.save();ctx.scale(cw/vw,ch/vh);
 if(state.facing==='user'){ctx.translate(vw,0);ctx.scale(-1,1);}
 ctx.drawImage(video,0,0,vw,vh);
 drawBackgroundEffects(now);
 if(state.faces?.faceLandmarks?.length){state.faces.faceLandmarks.forEach((lm,i)=>faceEffects(lm,i,now));}
 ctx.restore();
}
let frameHandle=0;
function loop(now){if(!state.running)return;
 if(video.readyState>=2&&state.model&&video.currentTime!==state.lastVideoTime&&now-state.lastDetect>90){state.lastVideoTime=video.currentTime;state.lastDetect=now;
  try{state.faces=state.model.detectForVideo(video,now);}catch(e){console.warn('Face detection frame error',e);}
 }
 if(video.readyState>=2)draw(now);
 frameHandle=requestAnimationFrame(loop);
}
// The canvas bitmap is the actual camera frame, not the size/shape of the browser panel.
// The panel may have spare space around the camera, but exported PNG/video will not.
// Keep the full 1080p camera frame when available; never downscale to the
// narrow right-hand menu or the CSS size of the live preview.
function resizeCanvas(){
 let width,height;
 if(video.videoWidth>0 && video.videoHeight>0){
  const shrink=Math.min(1,1920/Math.max(video.videoWidth,video.videoHeight));
  width=Math.max(1,Math.round(video.videoWidth*shrink));
  height=Math.max(1,Math.round(video.videoHeight*shrink));
 }else{
  // Before camera permission, use the panel size; the camera dimensions replace it immediately.
  const bounds=$('#cameraZone').getBoundingClientRect();
  width=Math.max(1,Math.round(bounds.width));
  height=Math.max(1,Math.round(bounds.height));
 }
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
}
window.addEventListener('resize',resizeCanvas);
video.addEventListener('resize',resizeCanvas);
resizeCanvas();
function stop(){state.stream?.getTracks().forEach(t=>t.stop());state.stream=null;}
async function openCam(){
 stop();
 // Ask for Full HD at 30fps when supported. Browsers select a lower camera
 // resolution automatically on devices that cannot provide 1080p.
 const constraints={video:{
  facingMode:{ideal:state.facing},
  width:{ideal:1920},height:{ideal:1080},
  frameRate:{ideal:30,max:30}
 },audio:false};
 let stream;try{stream=await navigator.mediaDevices.getUserMedia(constraints);}catch(e){if(e.name==='OverconstrainedError')stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});else throw e;}
 video.srcObject=stream;state.stream=stream;await video.play();
 if(!video.videoWidth)await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('לא התקבלה תמונה מהמצלמה')),10000);video.addEventListener('loadedmetadata',()=>{clearTimeout(timer);resolve();},{once:true});});
 resizeCanvas(); // Crucial: recording and photo saving must use the new camera aspect ratio.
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
    
  } finally {
    state.pending=false;
    $('#loading').hidden=true;
  }
}
function cameraError(e){if(!window.isSecureContext)return 'פתחו דרך GitHub Pages בכתובת https:// ולא כקובץ file://';if(e.name==='NotAllowedError')return 'המצלמה חסומה: אפשרו גישה למצלמה בהגדרות האתר.';return String(e.message||e);}
$('#startButton').addEventListener('click',async()=>{$('#startButton').disabled=true;
 try{if(!navigator.mediaDevices?.getUserMedia)throw Error('נדרש HTTPS ודפדפן עם תמיכה במצלמה.');await openCam();state.running=true;$('#welcome').hidden=true;$('#saveButton').disabled=false;$('#recordButton').disabled=false;$('#recordStatus').textContent='מוכנים לסרטון חנוכה ✨';requestAnimationFrame(loop);void setupFaceModel();}
 catch(e){alert(cameraError(e));$('#startButton').disabled=false;}});
$('#retryButton').addEventListener('click',()=>void setupFaceModel());
function photoBlob(){return new Promise((resolve,reject)=>{draw(performance.now());canvas.toBlob(blob=>blob?resolve(blob):reject(Error('לא ניתן להכין תמונה')),'image/png');});}
async function savePhoto(){if(!state.running)return;try{const blob=await photoBlob();const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`hanukkah-magic-${Date.now()}.png`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch(e){alert(e.message);}}
$('#saveButton').addEventListener('click',savePhoto);
window.addEventListener('pagehide',()=>{state.running=false;cancelAnimationFrame(frameHandle);stop();});


// Video capture always requests microphone audio; no music tracks or server upload.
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
 try{
  // Always record the participants' voices; ask for microphone access
  // only when the user starts a video. Never produce a silent recording
  // if microphone access is blocked or unavailable.
  recordingStatus('🎤 מבקשים אישור למיקרופון...');
  try{
   recordingState.micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
  }catch(err){
   if(err?.name==='NotAllowedError'||err?.name==='PermissionDeniedError'){
    throw new Error('כדי להקליט וידאו עם קול, יש לאשר גישה למיקרופון בהגדרות האתר.');
   }
   if(err?.name==='NotFoundError'||err?.name==='DevicesNotFoundError'){
    throw new Error('לא נמצא מיקרופון במכשיר. הקלטת הווידאו מחייבת מיקרופון.');
   }
   throw new Error('לא ניתן לפתוח את המיקרופון: '+String(err?.message||err));
  }
  if(!recordingState.micStream.getAudioTracks().some(t=>t.readyState==='live')){
   throw new Error('אין ערוץ קול פעיל מהמיקרופון. יש לנסות שוב.');
  }
  for(let seconds=3;seconds>0;seconds--){
   if(recordingState.phase!=='countdown')return;
   recordingStatus(`מתחילים בעוד ${seconds}... 🎬`);
   await new Promise(resolve=>{recordingState.countdown=setTimeout(resolve,1000);});
  }
  if(!state.running)throw new Error('המצלמה אינה פעילה');
  // Record the full-size export canvas at up to 30 fps, independent of
  // the preview's CSS dimensions.
  resizeCanvas();
  draw(performance.now());
  const capture=canvas.captureStream(30);
  const tracks=[...capture.getVideoTracks(),...recordingState.micStream.getAudioTracks()];
  recordingState.stream=new MediaStream(tracks);
  // The old 2.4 Mb/s bitrate made camera footage and detailed filters
  // visibly blurry. Choose a higher target matched to the actual video size.
  // These are requested bitrates; the browser encoder may choose a lower one.
  const pixels=canvas.width*canvas.height;
  const videoBps=pixels>=2560*1440?12000000:
   pixels>=1920*1080?8500000:
   pixels>=1280*720?5500000:3500000;
  // Some devices claim MP4 support but reject the constructed stream; the error is surfaced.
  recordingState.recorder=new MediaRecorder(recordingState.stream,{
   mimeType:mime,
   videoBitsPerSecond:videoBps,
   audioBitsPerSecond:128000
  });
  recordingState.chunks=[];
  recordingState.recorder.ondataavailable=e=>{if(e.data?.size)recordingState.chunks.push(e.data);};
  recordingState.recorder.onerror=e=>{console.error('Recording error',e);recordingStatus('אירעה תקלה בהקלטה. נסו שוב.');if(recordingState.phase==='recording')stopVideoRecording();};
  recordingState.recorder.onstop=finishVideoRecording;
  recordingState.recorder.start(500);
  recordingState.startedAt=performance.now();recordingState.phase='recording';
  
  recordButtonState();
  recordingState.tickTimer=setInterval(()=>{
    const elapsed=(performance.now()-recordingState.startedAt)/1000;
    recordingStatus(`🔴 מקליטים ${Math.min(recordingState.maxSeconds,Math.floor(elapsed))}/${recordingState.maxSeconds} שניות`);
  },250);
  recordingStatus(`🔴 מקליטים · ${canvas.width}×${canvas.height} · עד ${recordingState.maxSeconds} שניות`);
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


// Phone-only controls mirror the existing photo/video actions. We deliberately
// keep all face tracking, MediaRecorder, image saving, and desktop UI unchanged.
const mobilePanel=$('#controlPanel');
const mobileToolbar=$('#mobileToolbar');
const mobileMenuButton=$('#mobileFiltersButton');
const mobileBackdrop=$('#mobileFiltersBackdrop');
const mobilePhoto=$('#mobilePhotoButton');
const mobileRecord=$('#mobileRecordButton');
const mobileDownload=$('#mobileDownloadVideo');
const mobileStatus=$('#mobileRecordStatus');
const mobileLayout=window.matchMedia('(max-width:700px), (max-width:1024px) and (pointer:coarse)');
let mobileMenuOpen=false;
function toggleMobileFilters(open){
 mobileMenuOpen=mobileLayout.matches && Boolean(open);
 mobilePanel.classList.toggle('mobile-open',mobileMenuOpen);
 mobileMenuButton.setAttribute('aria-expanded',String(mobileMenuOpen));
 mobileBackdrop.hidden=!mobileMenuOpen;
 if(mobileMenuOpen)mobilePanel.scrollTop=0;
}
mobileMenuButton.addEventListener('click',()=>toggleMobileFilters(!mobileMenuOpen));
$('#mobileCloseFilters').addEventListener('click',()=>toggleMobileFilters(false));
mobileBackdrop.addEventListener('click',()=>toggleMobileFilters(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobileMenuOpen)toggleMobileFilters(false);});
mobileLayout.addEventListener('change',()=>toggleMobileFilters(false));
// Applying a decoration closes the panel; category switching and size sliders keep it open.
$('#choices').addEventListener('click',e=>{if(e.target.closest('.choice'))toggleMobileFilters(false);});
$('#resetButton').addEventListener('click',()=>toggleMobileFilters(false));
mobilePhoto.addEventListener('click',()=>$('#saveButton').click());
mobileRecord.addEventListener('click',()=>$('#recordButton').click());
mobileDownload.addEventListener('click',()=>$('#downloadVideoButton').click());
function syncMobileActions(){
 const save=$('#saveButton'),record=$('#recordButton'),result=$('#recordResult');
 mobilePhoto.disabled=save.disabled;
 mobileRecord.disabled=record.disabled;
 const recording=record.classList.contains('is-recording');
 mobileRecord.classList.toggle('is-recording',recording);
 mobileRecord.textContent=recording?'⏹ סיום':record.disabled&&!save.disabled?'⏳ וידאו':'🔴 וידאו';
 mobileDownload.hidden=result.hidden;
 mobileToolbar.querySelector('.mobile-toolbar-actions').classList.toggle('has-download',!result.hidden);
 const txt=$('#recordStatus').textContent.trim();
 const show=recording || (!record.disabled && /מתחילים|הקלט|מיקרופון|לא ניתן|תקלה|סרטון מוכן|מכינים|אישור/.test(txt) && !/מוכנים|אפשר להקליט/.test(txt)) || (record.disabled&&!save.disabled);
 mobileStatus.hidden=!show;
 if(show)mobileStatus.textContent=txt;
}
const mobileObserver=new MutationObserver(syncMobileActions);
for (const id of ['saveButton','recordButton','recordResult']) {
 mobileObserver.observe($('#'+id),{attributes:true,attributeFilter:['disabled','hidden','class'],childList:true,subtree:true});
}
mobileObserver.observe($('#recordStatus'),{childList:true,subtree:true});
syncMobileActions();
