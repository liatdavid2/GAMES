
'use strict';
const $ = id => document.getElementById(id), c = $('view'), g = c.getContext('2d'), v = $('source');
let stream = null, model = null, epoch = 0, selected = 'royal', last = -1, stable = null, seen = 0, rec = null, timer = 0, url = '';
const options = [
  ['royal','👑 כתר מלכותי'],
  ['mask','🎭 מסכת נשף'],
  ['hero','🦸 מסכת גיבורת־על'],
  ['angel','🪽 כנפי מלאך'],
  ['fairy','🧚 כנפי פיה'],
  ['halo','✨ הילה זוהרת'],
  ['mermaid','🧜 בת ים זוהרת'],
  ['none','ללא אביזר']
];
for (const [id,label] of options) {
  const b = document.createElement('button');
  b.textContent = label;
  b.className = 'choice';
  b.setAttribute('aria-pressed', id === selected);
  b.onclick = () => {
    selected = id;
    for (const x of $('filters').children) x.setAttribute('aria-pressed', x === b);
    $('message').textContent = id === 'none' ? 'ללא אביזר — המצלמה פעילה.' : 'אביזר נבחר: ' + label;
  };
  $('filters').append(b);
}
const good = p => p && p.visibility > .5 && (p.presence ?? 1) > .5 && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1;
const P = (p, i) => p[i] && ({x:(1-p[i].x)*c.width, y:p[i].y*c.height});
const mid = (a,b) => ({x:(a.x+b.x)/2, y:(a.y+b.y)/2});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function gradLinear(x0,y0,x1,y1,stops){const gr=g.createLinearGradient(x0,y0,x1,y1);for(const [o,col] of stops)gr.addColorStop(o,col);return gr;}
function gradRadial(x0,y0,r0,x1,y1,r1,stops){const gr=g.createRadialGradient(x0,y0,r0,x1,y1,r1);for(const [o,col] of stops)gr.addColorStop(o,col);return gr;}
function fillPath(fn, fill, stroke = null, lineWidth = 1.5, shadow = null) {
  g.save();
  if (shadow) {
    g.shadowColor = shadow.color || 'rgba(0,0,0,.35)';
    g.shadowBlur = shadow.blur || 10;
    g.shadowOffsetX = shadow.x || 0;
    g.shadowOffsetY = shadow.y || 4;
  }
  g.beginPath();
  fn();
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.lineWidth = lineWidth; g.strokeStyle = stroke; g.stroke(); }
  g.restore();
}
function drawGem(x,y,r,base,shine='rgba(255,255,255,.9)'){
  const gem = gradRadial(x-r*.25,y-r*.35,r*.2,x,y,r,[[0,shine],[.35,base],[1,'rgba(0,0,0,.15)']]);
  g.fillStyle = gem; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill();
  g.strokeStyle='rgba(255,255,255,.6)'; g.lineWidth=1; g.stroke();
}
function drawSparkle(x,y,s,alpha=.9){
  g.save(); g.translate(x,y); g.globalAlpha=alpha;
  g.strokeStyle='rgba(255,255,255,.95)'; g.lineWidth=Math.max(1,s*.08);
  g.beginPath(); g.moveTo(-s,0); g.lineTo(s,0); g.moveTo(0,-s); g.lineTo(0,s); g.stroke();
  g.rotate(Math.PI/4); g.beginPath(); g.moveTo(-s*.65,0); g.lineTo(s*.65,0); g.moveTo(0,-s*.65); g.lineTo(0,s*.65); g.stroke();
  g.restore();
}
function drawRoyalCrown(head, headW) {
  const w = headW * 1.2, h = w * .55, y = head.y - h * .75;
  g.save(); g.translate(head.x, y);
  const gold = gradLinear(-w/2,0,w/2,h,[[0,'#8b5a15'],[.2,'#f8e18b'],[.5,'#fff5b9'],[.8,'#d39e2d'],[1,'#7b4908']]);
  fillPath(()=>{
    g.moveTo(-w*.48,h*.36); g.lineTo(-w*.42,-h*.02); g.lineTo(-w*.22,h*.1); g.lineTo(-w*.08,-h*.35);
    g.lineTo(0,h*.05); g.lineTo(w*.08,-h*.35); g.lineTo(w*.22,h*.1); g.lineTo(w*.42,-h*.02);
    g.lineTo(w*.48,h*.36); g.quadraticCurveTo(0,h*.54,-w*.48,h*.36);
  }, gold, 'rgba(110,70,10,.85)', 2, {blur:18, y:8, color:'rgba(0,0,0,.28)'});
  g.fillStyle='rgba(255,255,255,.25)'; g.fillRect(-w*.35,h*.18,w*.7,h*.06);
  drawGem(-w*.2,h*.13,h*.09,'#d82455'); drawGem(0,h*.06,h*.11,'#13a6f2'); drawGem(w*.2,h*.13,h*.09,'#2ebf6f');
  drawSparkle(-w*.12,-h*.18,h*.07,.8); drawSparkle(w*.26,-h*.04,h*.06,.75);
  g.restore();
}
function drawHalo(head, headW){
  const rx=headW*.55, ry=headW*.18, cy=head.y-headW*.95;
  g.save(); g.beginPath(); g.ellipse(head.x,cy,rx,ry,0,0,Math.PI*2);
  g.strokeStyle=gradLinear(head.x-rx,cy,head.x+rx,cy,[[0,'rgba(255,225,140,.7)'],[.5,'rgba(255,255,220,.95)'],[1,'rgba(255,210,120,.7)']]);
  g.lineWidth=Math.max(4,headW*.08); g.shadowColor='rgba(255,240,160,.6)'; g.shadowBlur=headW*.22; g.stroke(); g.restore();
}
function drawMask(face, headW, kind='mask'){
  const w=headW*1.12, h=headW*.42, y=face.y-headW*.03;
  const base = kind==='hero'
    ? gradLinear(face.x-w/2,y,face.x+w/2,y+h,[[0,'#331154'],[.5,'#6f25b5'],[1,'#261046']])
    : gradLinear(face.x-w/2,y,face.x+w/2,y+h,[[0,'#111'],[.28,'#6c1146'],[.5,'#cc2a91'],[.72,'#40103e'],[1,'#111']]);
  fillPath(()=>{
    g.moveTo(face.x-w*.5,y+h*.45); g.quadraticCurveTo(face.x-w*.34,y-h*.15,face.x-w*.08,y+h*.18);
    g.quadraticCurveTo(face.x,y-h*.06,face.x+w*.08,y+h*.18); g.quadraticCurveTo(face.x+w*.34,y-h*.15,face.x+w*.5,y+h*.45);
    g.quadraticCurveTo(face.x+w*.18,y+h*.86,face.x,y+h*.7); g.quadraticCurveTo(face.x-w*.18,y+h*.86,face.x-w*.5,y+h*.45);
    g.moveTo(face.x-w*.24,y+h*.35); g.ellipse(face.x-w*.18,y+h*.39,w*.11,h*.16,0,0,Math.PI*2);
    g.moveTo(face.x+w*.24,y+h*.35); g.ellipse(face.x+w*.18,y+h*.39,w*.11,h*.16,0,0,Math.PI*2);
  }, base, 'rgba(255,255,255,.35)', 1.2, {blur:12,y:5,color:'rgba(0,0,0,.22)'});
  g.save();
  g.strokeStyle='rgba(255,255,255,.3)'; g.lineWidth=1.2;
  g.beginPath(); g.moveTo(face.x-w*.28,y+h*.18); g.quadraticCurveTo(face.x,y+h*.55,face.x+w*.28,y+h*.18); g.stroke();
  g.restore();
  g.strokeStyle='rgba(20,20,20,.55)'; g.lineWidth=Math.max(2,headW*.03);
  g.beginPath(); g.moveTo(face.x-w*.48,y+h*.35); g.lineTo(face.x-w*.86,y+h*.18); g.moveTo(face.x+w*.48,y+h*.35); g.lineTo(face.x+w*.86,y+h*.18); g.stroke();
  if(kind!=='hero'){ drawSparkle(face.x+w*.28,y+h*.06,headW*.08,.65); }
}
function wingPath(side, span, height) {
  g.moveTo(0,0);
  g.bezierCurveTo(side*span*.25,-height*.24,side*span*.86,-height*.64,side*span*.98,-height*.06);
  g.bezierCurveTo(side*span*1.04,height*.18,side*span*.84,height*.58,side*span*.56,height*.84);
  g.bezierCurveTo(side*span*.34,height*1.04,side*span*.16,height*.72,0,height*.42);
}
function drawWingFeathers(side, span, height, colorA, colorB, soft=false){
  for(let i=0;i<5;i++){
    const off = i*(height*.12);
    const localSpan = span*(1 - i*.1);
    const localHeight = height*(1 - i*.08);
    const fill = gradLinear(0,0,side*localSpan,localHeight,[[0,colorA],[1,colorB]]);
    fillPath(()=>{
      g.moveTo(0,off*.2);
      g.bezierCurveTo(side*localSpan*.18,-localHeight*.16+off,side*localSpan*.75,-localHeight*.42+off,side*localSpan*.9,off*.32);
      g.bezierCurveTo(side*localSpan*.96,localHeight*.12+off,side*localSpan*.72,localHeight*.56+off,side*localSpan*.42,localHeight*.7+off);
      g.bezierCurveTo(side*localSpan*.2,localHeight*.8+off,side*localSpan*.06,localHeight*.46+off,0,off*.22);
    }, fill, soft ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.4)', 1, {blur:12,y:6,color:'rgba(0,0,0,.18)'});
  }
}
function drawWings(center, bodyW, kind='angel'){
  const span = bodyW * (kind==='angel' ? 1.12 : 1.04), h = bodyW * (kind==='angel' ? 1.24 : 1.14);
  g.save(); g.translate(center.x, center.y - bodyW*.06);
  for(const side of [-1,1]){
    g.save();
    const featherA = kind==='angel' ? 'rgba(255,255,255,.96)' : 'rgba(244,232,255,.72)';
    const featherB = kind==='angel' ? 'rgba(210,225,255,.86)' : 'rgba(171,236,255,.5)';
    drawWingFeathers(side, span, h, featherA, featherB, kind!=='angel');
    if(kind!=='angel'){
      g.globalCompositeOperation='lighter';
      fillPath(()=>wingPath(side, span*.95, h*.96), gradLinear(0,0,side*span,h,[[0,'rgba(255,255,255,.15)'],[.5,'rgba(184,255,255,.24)'],[1,'rgba(255,181,243,.28)']]), null, 0, {blur:20,y:2,color:'rgba(255,255,255,.18)'});
    }
    g.restore();
  }
  g.restore();
}
function drawMermaid(hips, feet, bodyW){
  const len = Math.hypot(feet.x-hips.x, feet.y-hips.y);
  if(len < bodyW*.5) return;
  const angle = Math.atan2(feet.y-hips.y, feet.x-hips.x) - Math.PI/2;
  g.save(); g.translate(hips.x, hips.y); g.rotate(angle);
  const w=bodyW*.52;
  const tailFill = gradLinear(-w,0,w,len,[[0,'#146d8d'],[.25,'#22b0a6'],[.55,'#71f0d4'],[1,'#0f719b']]);
  fillPath(()=>{
    g.moveTo(-w*.58,0); g.quadraticCurveTo(-w*.54,len*.42,-w*.18,len*.9); g.lineTo(w*.18,len*.9);
    g.quadraticCurveTo(w*.54,len*.42,w*.58,0); g.quadraticCurveTo(0,bodyW*.1,-w*.58,0);
  }, tailFill, 'rgba(255,255,255,.25)', 1.2, {blur:16,y:8,color:'rgba(0,0,0,.22)'});
  g.save(); g.clip();
  g.strokeStyle='rgba(225,255,244,.45)'; g.lineWidth=1;
  for(let y=bodyW*.1; y<len*.88; y += bodyW*.11){
    for(let x=-w*.58; x<w*.58; x += bodyW*.13){ g.beginPath(); g.arc(x,y,bodyW*.06,0,Math.PI); g.stroke(); }
  }
  g.restore();
  const finFill = gradLinear(-w, len*.78, w, len*1.18, [[0,'rgba(40,211,214,.95)'],[.5,'rgba(197,255,243,.98)'],[1,'rgba(37,199,215,.95)']]);
  fillPath(()=>{
    g.moveTo(0,len*.82); g.quadraticCurveTo(-w*.86,len*.72,-w*1.08,len*1.02); g.quadraticCurveTo(-w*.48,len*1.26,0,len*1.02);
    g.quadraticCurveTo(w*.48,len*1.26,w*1.08,len*1.02); g.quadraticCurveTo(w*.86,len*.72,0,len*.82);
  }, finFill, 'rgba(255,255,255,.35)', 1.1, {blur:18,y:10,color:'rgba(0,0,0,.18)'});
  drawSparkle(-w*.18, len*.3, bodyW*.06, .7); drawSparkle(w*.2, len*.56, bodyW*.05, .6);
  g.restore();
}
function getAnchors(pose){
  if(!good(pose[11]) || !good(pose[12])) return null;
  const ls=P(pose,11), rs=P(pose,12);
  const shoulder=mid(ls,rs), bodyW=Math.hypot(ls.x-rs.x, ls.y-rs.y);
  if(bodyW < 12) return null;
  const head = good(pose[7]) && good(pose[8]) ? mid(P(pose,7),P(pose,8)) : good(pose[0]) ? {x:P(pose,0).x, y:P(pose,0).y + bodyW*.12} : {x:shoulder.x,y:shoulder.y-bodyW*.72};
  const hips = good(pose[23]) && good(pose[24]) ? mid(P(pose,23),P(pose,24)) : {x:shoulder.x, y:shoulder.y + bodyW*1.35};
  let feet = null; if(good(pose[27]) && good(pose[28])) feet = mid(P(pose,27),P(pose,28));
  return {ls,rs,shoulder,bodyW,head,hips,feet};
}
function drawAccessory(pose){
  if(selected==='none' || !pose) return;
  const a = getAnchors(pose); if(!a) return;
  const headW = a.bodyW*.78;
  if(selected==='royal') drawRoyalCrown(a.head, headW);
  else if(selected==='halo') drawHalo(a.head, headW), drawSparkle(a.head.x-headW*.56,a.head.y-headW*.7,headW*.07,.7), drawSparkle(a.head.x+headW*.62,a.head.y-headW*.6,headW*.06,.65);
  else if(selected==='mask') drawMask(a.head, headW, 'mask');
  else if(selected==='hero') drawMask(a.head, headW, 'hero');
  else if(selected==='angel'){ drawWings(a.shoulder, a.bodyW, 'angel'); drawHalo(a.head, headW); }
  else if(selected==='fairy'){ drawWings(a.shoulder, a.bodyW, 'fairy'); drawRoyalCrown({x:a.head.x,y:a.head.y-headW*.05}, headW*.86); }
  else if(selected==='mermaid' && a.feet){ drawMermaid(a.hips, a.feet, a.bodyW); drawRoyalCrown({x:a.head.x,y:a.head.y-headW*.05}, headW*.8); }
  else if(selected==='mermaid'){ drawRoyalCrown({x:a.head.x,y:a.head.y-headW*.05}, headW*.8); }
}
function tick(t){
  requestAnimationFrame(tick);
  if(!stream || v.readyState < 2) return;
  if(!rec && c.width !== v.videoWidth){ c.width = v.videoWidth; c.height = v.videoHeight; }
  g.save(); g.translate(c.width,0); g.scale(-1,1); g.drawImage(v,0,0,c.width,c.height); g.restore();
  if(model && v.currentTime !== last){
    last = v.currentTime;
    try {
      const result = model.detectForVideo(v, t); const pose = result.landmarks[0];
      if(pose){
        stable = pose.map((n,i)=>{
          const old = stable?.[i];
          if(!good(n)) return old ? {...old} : {...n};
          if(!good(old)) return {...n};
          const d = Math.hypot(n.x-old.x, n.y-old.y);
          const alpha = d < .003 ? 0 : d < .02 ? .35 : .55;
          return alpha === 0 ? {...old} : {...n, x: old.x + (n.x-old.x)*alpha, y: old.y + (n.y-old.y)*alpha};
        });
        seen = t;
      }
    } catch(e){ $('message').textContent='שגיאה בזיהוי הגוף'; }
  }
  if(t-seen < 600 && stable) drawAccessory(stable);
}
requestAnimationFrame(tick);
$('start').onclick = async () => {
  const e = ++epoch; $('start').disabled = true;
  try {
    const st = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280}},audio:false});
    if(e!==epoch){ st.getTracks().forEach(t=>t.stop()); return; }
    stream = st; v.srcObject = st; await v.play();
    $('end').disabled=false; $('save').disabled=false; $('record').disabled=!c.captureStream || !window.MediaRecorder;
    $('message').textContent='טוען זיהוי גוף…';
    const cdn='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
    const {PoseLandmarker, FilesetResolver} = await import(cdn+'/vision_bundle.mjs');
    const files = await FilesetResolver.forVisionTasks(cdn+'/wasm');
    const m = await PoseLandmarker.createFromOptions(files, {
      baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},
      runningMode:'VIDEO', numPoses:1
    });
    if(e!==epoch){ m.close(); return; }
    model = m; $('message').textContent='המצלמה פעילה. בחרו אביזר והציגו ראש וכתפיים; לבת־ים עדיף גם רגליים.';
  } catch(err){ $('message').textContent='לא ניתן להפעיל מצלמה או זיהוי גוף. בדקו הרשאות וחיבור לאינטרנט.'; if(!stream) $('start').disabled=false; }
};
function stop(){
  if(rec?.state==='recording') rec.stop(); ++epoch; model?.close(); model=null; stream?.getTracks().forEach(t=>t.stop()); stream=null; v.srcObject=null; stable=null; last=-1;
  $('start').disabled=false; $('end').disabled=$('save').disabled=$('record').disabled=true; g.clearRect(0,0,c.width,c.height); $('message').textContent='המצלמה כבויה.';
}
$('end').onclick = stop; window.addEventListener('pagehide', stop);
$('save').onclick = ()=>{ const a=document.createElement('a'); a.download='ar-accessory.png'; a.href=c.toDataURL('image/png'); a.click(); };
$('record').onclick = ()=>{
  if(rec?.state==='recording'){ rec.stop(); return; }
  try{
    const cs=c.captureStream(30), chunks=[]; rec=new MediaRecorder(cs);
    rec.ondataavailable=e=>{ if(e.data.size) chunks.push(e.data); };
    rec.onstop=()=>{ clearTimeout(timer); cs.getTracks().forEach(t=>t.stop()); if(url) URL.revokeObjectURL(url); const type=rec.mimeType||'video/webm'; url=URL.createObjectURL(new Blob(chunks,{type})); $('output').src=url; $('output').hidden=false; $('download').href=url; $('download').download='ar-accessory.'+(type.includes('mp4')?'mp4':'webm'); $('download').hidden=false; $('record').textContent='● סרטון'; };
    rec.start(); $('record').textContent='■ סיום'; timer=setTimeout(()=>{ if(rec?.state==='recording') rec.stop(); }, 60000);
  } catch(e){ $('message').textContent='הקלטת וידאו אינה נתמכת במכשיר זה.'; }
};
