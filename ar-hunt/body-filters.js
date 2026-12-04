
'use strict';
const $ = id => document.getElementById(id), c = $('view'), g = c.getContext('2d'), v = $('source');
let facing='user', switching=false, noticeTimer=0;
const viewport = $('editViewport');
let stream = null, model = null, faceModel = null, epoch = 0, last = -1, rec = null, timer = 0, url = '', anchors = {}, maskReady = false, recordMode = 'record';

const META = {
  crown: {
    label: '👑 זרים וכתרים',
    sizeLabel: 'גודל כתר / זר',
    xLabel: 'ימינה / שמאלה',
    yLabel: 'למעלה / למטה',
    width: 1.12,
    offset: 0.07,
    vertical: 0.94,
    maxSize: 180,
    maxShift: 180,
    items: ['rose:ורדים','violet:פרחים סגולים','sunflower:חמניות','lily:שושן לבן','blue:כתר כחול','crystal:כתר קריסטל','ruby:כתר אדום','pearl:כתר פנינים']
  },
  mask: {
    label: '🎭 מסכות עיניים',
    sizeLabel: 'גודל מסכה',
    xLabel: 'ימינה / שמאלה',
    yLabel: 'למעלה / למטה',
    width: 1.25,
    offset: 0.02,
    vertical: 0.58,
    maxSize: 180,
    maxShift: 140,
    items: ['ladybug:חיפושית מופלאה','bat:באטמן','wonder:גיבורת על','ice:קרח','butterfly:פרפר','unicorn:חד קרן','flower:פרחים','star:כוכב','iron:שריון']
  },
  wing: {
    label: '🦋 כנפיים',
    sizeLabel: 'גודל כנפיים',
    xLabel: 'ימינה / שמאלה',
    yLabel: 'למעלה / למטה',
    width: 2.65,
    offset: 0.38,
    vertical: 0.50,
    maxSize: 250,
    maxShift: 220,
    items: ['fairy:פיה','butterfly:פרפר כחול','ice:קרח','angel:מלאך','pink:פרפר ורוד','flower:פרחים','dragon:דרקון','peacock:טווס','gold:זהב']
  }
};

META.crown.items.push(...["new-rescue:חילוץ", "new-heart:לב", "new-frost:קרח", "new-fairyflower:פרחי פיה", "new-horn:חד קרן", "new-sea:ים", "new-rainbow:קשת", "new-jungle:ג׳ונגל", "new-candy:ממתקים", "new-moon:ירח", "new-royal:מלכותי", "new-daisy:חרציות"]);
META.mask.items.push(...["new-dot:חיפושית", "new-darkbat:עטלף", "new-web:עכביש", "new-frost:קרח", "new-fairy:פיה", "new-horn:חד קרן", "new-fox:שועל", "new-panda:פנדה", "new-rescue:חילוץ", "new-sea:ים", "new-rainbow:קשת", "new-goldstar:כוכב"]);
META.wing.items.push(...["new-rose:פיה ורודה", "new-frost:קריסטל", "new-white:מלאך לבן", "new-rainbow:קשת", "new-tropical:טווס", "new-fire:דרקון אש", "new-rescue:חילוץ", "new-sea:ים", "new-garden:פרחים", "new-sunset:שקיעה", "new-moon:ירח", "new-royal:זהב"]);
META.hat={label:'🎩 כובעים',width:1.35,offset:.10,vertical:.95,maxSize:220,items:['fire:כבאי','pilot:טייס','wizard:קוסם','party:מסיבה','space:חלל','cat:חתול','rabbit:ארנב','chef:שף','winter:חורף','pirate:פיראט','safari:ספארי','stars:כוכבים'].map(x=>'new-'+x)};
META.ear={label:'🐾 אוזני חיות',width:1.45,offset:.13,vertical:.78,maxSize:220,items:['dog:כלב','cat:חתול','rabbit:ארנב','fox:שועל','panda:פנדה','deer:אייל']};

const picked = Object.fromEntries(Object.keys(META).map(k=>[k,'none']));
const imgs = {};
const settings = Object.fromEntries(Object.keys(META).map(k=>[k,{size:1,x:0,y:0}]));

function preload(){
  for(const [kind, meta] of Object.entries(META)){
    for(const entry of meta.items){
      const [id] = entry.split(':');
      const im = new Image();
      im.src = 'assets/accessories/' + kind + '-' + id + '.png?v=11';
      imgs[kind + '-' + id] = im;
    }
  }
}

let activeKind='crown', editing=false, openKind=null, drag=null;
const overlay=$('editOverlay'), og=overlay.getContext('2d'), boxes={};
function syncViewportAspect(){
  if(!viewport || !c.width || !c.height) return;
  viewport.style.aspectRatio = `${c.width} / ${c.height}`;
}

const captureIcons={record:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="2"/>',save:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',processing:'<path d="M12 3a9 9 0 1 1-9 9"/>',photo:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>'};
function captureIcon(k){return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+captureIcons[k]+'</svg>';}
function setRecordButton(mode){
 recordMode=mode; const btn=$('record'); const labels={record:['●','הקלטת סרטון'],stop:['■','עצירת הקלטה'],processing:['…','מכין סרטון'],save:['⬇','שמירת וידאו']}; const [symbol,label]=labels[mode];btn.innerHTML=captureIcon(mode)+'<span class="capture-label">'+label+'</span>';btn.setAttribute('aria-label',label);btn.dataset.mode=mode;updateCameraButton();btn.disabled=mode==='processing'||(mode==='record'&&(!stream||!c.captureStream||!window.MediaRecorder));
}

function createPicker(){
 const host=$('filters'); host.replaceChildren();
 host.parentElement.hidden=!openKind;
 $('editToggle').hidden=!Object.values(picked).some(x=>x!=='none');
 $('editToggle').setAttribute('aria-pressed',String(editing));
 const tabs=$('categoryTabs'); tabs.replaceChildren();
 for(const kind of ['crown','mask','hat','wing','ear']){const meta=META[kind];
  const b=document.createElement('button'); b.innerHTML='<span class="cat-icon">'+meta.label.split(' ')[0]+'</span><span class="cat-name">'+({crown:'כתרים',mask:'מסכות',hat:'כובעים',wing:'כנפיים',ear:'אוזניים'}[kind])+'</span>'; b.title=meta.label; b.setAttribute('aria-label',meta.label); b.setAttribute('aria-pressed',openKind===kind); b.onclick=()=>{activeKind=kind;editing=false;openKind=openKind===kind?null:kind;createPicker();}; tabs.append(b);
 }
 
 if(openKind){const kind=openKind, row=document.createElement('div'); row.className='accessory-row'; const title=document.createElement('h2');title.className='gallery-title';title.textContent=META[kind].label;host.append(title);
 for(const entry of ['none:ללא',...META[kind].items]){const [id,label]=entry.split(':');const b=document.createElement('button');b.className='accessory-choice';b.setAttribute('aria-pressed',picked[kind]===id);b.title=label;
 if(id==='none'){const x=document.createElement('span');x.className='none-symbol';x.textContent='⊘';b.append(x);}else{const im=imgs[kind+'-'+id].cloneNode();im.alt=label;b.append(im);}const cap=document.createElement('span');cap.className='accessory-label';cap.textContent=label;b.append(cap);
 b.onclick=()=>{picked[kind]=id;activeKind=kind;editing=id!=='none';openKind=null;last=-1;createPicker();};row.append(b);}
 host.append(row);const close=document.createElement('button');close.className='drawer-close';close.textContent='×';close.setAttribute('aria-label','סגירת אביזרים');close.onclick=()=>{openKind=null;createPicker();};host.append(close);requestAnimationFrame(()=>row.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'}));}
 if(!openKind)return;
 const tools=document.createElement('div');tools.className='ar-edit-tools';
 const reset=document.createElement('button');reset.textContent='איפוס אביזר';reset.onclick=()=>{settings[activeKind]={size:1,x:0,y:0};};
 const done=document.createElement('button');done.textContent=editing?'סיום עריכה':'עריכת מיקום וגודל';done.onclick=()=>{editing=!editing;openKind=null;createPicker();};const remove=document.createElement('button');remove.textContent='מחיקה';remove.onclick=()=>{picked[activeKind]='none';createPicker();};tools.append(reset,done,remove);host.append(tools);
}
const layer = document.createElement('canvas'), lg = layer.getContext('2d');
const matte = document.createElement('canvas'), mg = matte.getContext('2d');

let lastFaceSeen=-Infinity;
let frame={x:0,y:0,w:c.width,h:c.height};
function point(p){ return { x: frame.x+(facing==='user'?1-p.x:p.x)*frame.w, y: frame.y+p.y*frame.h }; }
function updateFrame(){const vw=v.videoWidth||960,vh=v.videoHeight||720;let w=vw,h=vh;if(recordMode==='stop'||recordMode==='processing'){w=c.width;h=c.height;}if(c.width!==w||c.height!==h){c.width=w;c.height=h;anchors={};maskReady=false;last=-1;}const scale=Math.min(w/vw,h/vh);frame={x:(w-vw*scale)/2,y:(h-vh*scale)/2,w:vw*scale,h:vh*scale};}
function valid(p){ return p && (p.visibility ?? 1) > .35 && (p.presence ?? 1) > .35 && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1; }
function pair(a, b){ a = point(a); b = point(b); if(a.x > b.x) [a,b] = [b,a]; return { x:(a.x+b.x)/2, y:(a.y+b.y)/2, w:Math.hypot(b.x-a.x,b.y-a.y), angle:Math.atan2(b.y-a.y,b.x-a.x) }; }
function smooth(k, n){ if(drag?.kind===k)return; const o = anchors[k]; if(!o){ anchors[k] = {...n}; return; } for(const key of ['x','y','w','angle']){ let d = n[key] - o[key]; if(Math.abs(d) > (key === 'angle' ? .015 : 2)) o[key] += d * (Math.abs(d)>(key==='angle'?.15: o.w*.12)?.82:.55); } }
function segmentation(mask){
  const w = mask.width, h = mask.height, arr = mask.getAsFloat32Array();
  matte.width = w; matte.height = h;
  const data = mg.createImageData(w, h);
  for(let i=0;i<arr.length;i++) data.data[i*4 + 3] = Math.round(255 * Math.max(0, Math.min(1, (arr[i] - .2) / .5)));
  mg.putImageData(data, 0, 0); maskReady = true;
}
// Approximate foreground silhouette when the segmentation mask is unavailable.
// Coordinates are in the original, unmirrored camera frame.
function poseMatte(p){
 if(!p||!valid(p[11])||!valid(p[12]))return false;
 matte.width=320;matte.height=Math.round(320*v.videoHeight/Math.max(1,v.videoWidth));
 const q=i=>({x:p[i].x*matte.width,y:p[i].y*matte.height});
 const a=q(11),b=q(12),w=Math.hypot(a.x-b.x,a.y-b.y);if(w<3)return false;
 mg.fillStyle='#fff';mg.strokeStyle='#fff';mg.lineCap='round';mg.lineJoin='round';
 const line=(i,j,r)=>{if(!valid(p[i])||!valid(p[j]))return;const a=q(i),b=q(j);mg.lineWidth=w*r;mg.beginPath();mg.moveTo(a.x,a.y);mg.lineTo(b.x,b.y);mg.stroke();};
 if(valid(p[23])&&valid(p[24])){mg.beginPath();for(const [n,i] of [11,12,24,23].entries()){const t=q(i);n?mg.lineTo(t.x,t.y):mg.moveTo(t.x,t.y);}mg.closePath();mg.fill();mg.lineWidth=w*.25;mg.stroke();}else{mg.lineWidth=w*.85;mg.beginPath();mg.moveTo((a.x+b.x)/2,(a.y+b.y)/2);mg.lineTo((a.x+b.x)/2,(a.y+b.y)/2+w*1.5);mg.stroke();}
 for(const [i,j,r] of [[11,13,.32],[13,15,.24],[12,14,.32],[14,16,.24],[23,25,.42],[25,27,.3],[24,26,.42],[26,28,.3]])line(i,j,r);
 if(valid(p[0])){const n=q(0);mg.beginPath();mg.ellipse(n.x,n.y-w*.08,w*.38,w*.48,0,0,Math.PI*2);mg.fill();}return true;
}
function poseHead(p){if(!valid(p[7])||!valid(p[8]))return;const a=pair(p[7],p[8]);if(a.w<4)return;const top={...a,y:a.y-a.w*.64};for(const k of ['crown','hat','ear'])smooth(k,top);if(valid(p[2])&&valid(p[5]))smooth('mask',pair(p[2],p[5]));}
function clamp(n,a,b){ return Math.max(a, Math.min(b, n)); }

function drawAsset(ctx,kind,anchor){
 const im=imgs[kind+'-'+picked[kind]]; if(!anchor||!im?.complete||!im.naturalWidth)return;
 const m=kind==='hat'&&picked.hat==='new-space'?{...META.hat,width:1.75,vertical:.36,offset:.10}:META[kind],cfg=settings[kind],base=Math.max(1,anchor.w);
 const w=base*m.width*cfg.size,h=w*im.naturalHeight/im.naturalWidth,angle=anchor.angle||0;
 const ax=anchor.x+cfg.x*base,ay=anchor.y+cfg.y*base+m.offset*base;
 const dx=0,dy=h*(.5-m.vertical),cx=ax-Math.sin(angle)*dy,cy=ay+Math.cos(angle)*dy;
 boxes[kind]={cx,cy,w,h,angle,base};
 ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();
}
function local(b,p){const x=p.x-b.cx,y=p.y-b.cy,co=Math.cos(b.angle),si=Math.sin(b.angle);return {x:x*co+y*si,y:-x*si+y*co};}
function displayScale(){const r=overlay.getBoundingClientRect();return Math.min(r.width/overlay.width,r.height/overlay.height)||1;}
function pointer(e){const r=overlay.getBoundingClientRect(),s=displayScale();return {x:(e.clientX-r.left-(r.width-overlay.width*s)/2)/s,y:(e.clientY-r.top-(r.height-overlay.height*s)/2)/s};}
function drawEditor(){
 if(overlay.width!==c.width||overlay.height!==c.height){overlay.width=c.width;overlay.height=c.height;}
 og.clearRect(0,0,overlay.width,overlay.height);const b=boxes[activeKind];if(!editing||!b)return;
 const unit=1/displayScale();og.save();og.translate(b.cx,b.cy);og.rotate(b.angle);og.strokeStyle='#b67aff';og.lineWidth=2*unit;og.setLineDash([5*unit,4*unit]);og.strokeRect(-b.w/2,-b.h/2,b.w,b.h);og.setLineDash([]);
 for(const x of [-b.w/2,b.w/2])for(const y of [-b.h/2,b.h/2]){og.beginPath();og.arc(x,y,7*unit,0,Math.PI*2);og.fillStyle='white';og.fill();og.stroke();}og.restore();
}
overlay.addEventListener('pointerdown',e=>{
 if(drag)return;
 const p=pointer(e),tol=24/displayScale();
 const hit=(k,allowCorner)=>{const b=boxes[k];if(!b)return false;const q=local(b,p);return Math.abs(q.x)<=b.w/2+(allowCorner?tol:0)&&Math.abs(q.y)<=b.h/2+(allowCorner?tol:0);};
 let kind=editing&&hit(activeKind,true)?activeKind:['mask','crown','hat','ear','wing'].find(k=>hit(k,false));
 if(!kind){editing=false;openKind=null;createPicker();return;}
 activeKind=kind;editing=true;openKind=null;createPicker();
 const b=boxes[kind],q=local(b,p);
 const corner=Math.abs(Math.abs(q.x)-b.w/2)<tol&&Math.abs(Math.abs(q.y)-b.h/2)<tol;
 drag={id:e.pointerId,kind,p,b:{...b},cfg:{...settings[kind]},corner,r:Math.max(1,Math.hypot(q.x,q.y))};
 overlay.setPointerCapture(e.pointerId);e.preventDefault();
});
overlay.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag,p=pointer(e),cfg=settings[d.kind];if(d.corner){const q=local(d.b,p);const size=clamp(d.cfg.size*Math.hypot(q.x,q.y)/d.r,.25,META[d.kind].maxSize/100);const dh=d.b.h*(size/d.cfg.size-1)*(.5-(d.kind==='hat'&&picked.hat==='new-space'?.36:META[d.kind].vertical));cfg.size=size;cfg.x=d.cfg.x+Math.sin(d.b.angle)*dh/d.b.base;cfg.y=d.cfg.y-Math.cos(d.b.angle)*dh/d.b.base;}else{cfg.x=d.cfg.x+(p.x-d.p.x)/d.b.base;cfg.y=d.cfg.y+(p.y-d.p.y)/d.b.base;}e.preventDefault();});
for(const name of ['pointerup','pointercancel','lostpointercapture'])overlay.addEventListener(name,e=>{if(drag?.id===e.pointerId)drag=null;});
function previewAnchor(k){const w=c.width,h=c.height;return {x:w*.5,y:h*({crown:.27,mask:.38,wing:.56,hat:.27,ear:.27}[k]),w:Math.min(w,h)*({crown:.23,mask:.22,wing:.28,hat:.23,ear:.23}[k]),angle:0};}
function renderFrame(ts){
  requestAnimationFrame(renderFrame);
  if(!stream || v.readyState < 2){
    for(const k of Object.keys(boxes))delete boxes[k];
    syncViewportAspect();
    g.fillStyle='#272449';g.fillRect(0,0,c.width,c.height);
    for(const k of ['wing','ear','hat','crown','mask']) drawAsset(g,k,previewAnchor(k));
    drawEditor();return;
  }
  for(const k of Object.keys(boxes))delete boxes[k];
  updateFrame();
  g.fillStyle='#21182f';g.fillRect(0,0,c.width,c.height);
  g.save(); if(facing==='user'){g.translate(c.width,0);g.scale(-1,1);}g.drawImage(v,frame.x,frame.y,frame.w,frame.h);g.restore();

  if(v.currentTime !== last){
    last = v.currentTime;
    try {
      if(model && Object.values(picked).some(x=>x!=='none')){
        const r = model.detectForVideo(v, ts);
        const p = r.landmarks[0];
        if(p && valid(p[11]) && valid(p[12])) smooth('wing', pair(p[11], p[12]));
        if(p){if(!faceModel||!anchors.crown||ts-lastFaceSeen>250)poseHead(p);}
        try { if(r.segmentationMasks?.[0] && p) segmentation(r.segmentationMasks[0]); else if(p && poseMatte(p))maskReady=true; } catch(err){if(p && poseMatte(p))maskReady=true;}
        finally { for(const m of r.segmentationMasks ?? []) m.close(); }
      }
    } catch(err){console.warn(err);}
    try {
      if(faceModel && (['crown','mask','hat','ear'].some(k=>picked[k]!=='none'))){
        const res = faceModel.detectForVideo(v, ts);
        const p = res.faceLandmarks?.[0];
        if(p){
          lastFaceSeen=ts;
          smooth('mask', pair(p[33], p[263]));
          const crownBase = pair(p[234], p[454]);
          const top = point(p[10]);
          crownBase.x = top.x; crownBase.y = top.y;
          smooth('crown', crownBase); smooth('hat',crownBase); smooth('ear',crownBase);
        }
      }
    } catch(err){ console.warn(err); }
  }

  if(maskReady && anchors.wing && picked.wing !== 'none'){
    layer.width = c.width; layer.height = c.height; lg.clearRect(0,0,layer.width,layer.height);
    drawAsset(lg, 'wing', anchors.wing);
    lg.globalCompositeOperation = 'destination-out';
    lg.save(); if(facing==='user'){lg.translate(c.width, 0); lg.scale(-1, 1);} lg.drawImage(matte,frame.x,frame.y,frame.w,frame.h); lg.restore();
    lg.globalCompositeOperation = 'source-over';
    g.drawImage(layer, 0, 0);
  }
  if(picked.wing !== 'none' && !maskReady){
    // Preview only on editor overlay; never burn unoccluded wings into saved media.
  }
  for(const k of ['ear','hat']) if(picked[k]!=='none'&&anchors[k]) drawAsset(g,k,anchors[k]);
  if(picked.crown !== 'none'&&anchors.crown) drawAsset(g, 'crown', anchors.crown);
  if(picked.mask !== 'none'&&anchors.mask) drawAsset(g, 'mask', anchors.mask);
  const pendingWing=picked.wing!=='none'&&(!maskReady||!anchors.wing);
  const pendingFace=['crown','mask','hat','ear'].some(k=>picked[k]!=='none'&&!anchors[k]);
  if((model||faceModel)&&recordMode==='record') $('message').textContent=pendingWing?'כנפיים: הציגו ראש וכתפיים לזיהוי הגוף. תצוגה זמנית בלבד.':pendingFace?'תצוגה זמנית — הציגו פנים למצלמה.':'המצלמה פעילה. גררו אביזר או פינה לשינוי גודל.';
  drawEditor();
}
requestAnimationFrame(renderFrame);

$('start').onclick = async () => {
  if(stream||$('start').disabled)return;
  const e = ++epoch; $('start').disabled = true; $('save').disabled=true;
  try {
    const st = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:{exact:facing}, width:{ideal:1280},height:{ideal:matchMedia('(max-width:800px) and (orientation:portrait)').matches?960:720},...(matchMedia('(max-width:800px) and (orientation:portrait)').matches?{resizeMode:{ideal:'none'}}:{}) }, audio:false });
    if(e !== epoch){ st.getTracks().forEach(t=>t.stop()); return; }
    stream = st; v.srcObject = st; await v.play();
    if(matchMedia('(max-width:800px)').matches){
      const track=st.getVideoTracks()[0], zoom=track?.getCapabilities?.().zoom;
      if(zoom && Number.isFinite(zoom.min)){try{await track.applyConstraints({advanced:[{zoom:zoom.min}]});}catch(err){console.debug('Minimum camera zoom unavailable',err);}}
    }
    updateCameraButton();
    $('end').disabled = false; updatePhotoButton(); $('record').disabled = !c.captureStream || !window.MediaRecorder;
    if(recordMode!=='save'&&recordMode!=='processing')setRecordButton('record');else setRecordButton(recordMode);
    $('message').textContent = 'טוען זיהוי גוף ופנים…';
    const cdn = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
    const { PoseLandmarker, FaceLandmarker, FilesetResolver } = await import(cdn + '/vision_bundle.mjs');
    const files = await FilesetResolver.forVisionTasks(cdn + '/wasm');
    const results = await Promise.allSettled([PoseLandmarker.createFromOptions(files, {
      baseOptions:{ modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task' },
      runningMode:'VIDEO', numPoses:1, minPoseDetectionConfidence:.35,minPosePresenceConfidence:.35,minTrackingConfidence:.35, outputSegmentationMasks:true
    }), FaceLandmarker.createFromOptions(files, {
        baseOptions:{ modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task' },
        runningMode:'VIDEO', numFaces:1
    })]);
    if(e!==epoch){for(const r of results)if(r.status==='fulfilled')r.value.close();return;}
    model=results[0].status==='fulfilled'?results[0].value:null;
    faceModel=results[1].status==='fulfilled'?results[1].value:null;
    last=-1;
    $('message').textContent=model&&faceModel?'המצלמה פעילה. בחרו אביזרים.': 'חלק ממודלי הזיהוי לא נטענו. בדקו חיבור לאינטרנט והפעילו מחדש.';
  } catch(err){
    $('message').textContent = 'לא ניתן להפעיל מצלמה או זיהוי גוף. בדקו הרשאות וחיבור לאינטרנט.';
    if(stream)stop();
    $('start').disabled = false; updateCameraButton(); updatePhotoButton();
  }
};

function updateCameraButton(){
 const b=$('flipCamera'); if(!b)return;
 b.disabled=switching||recordMode==='stop'||recordMode==='processing';
 b.title=b.getAttribute('aria-label')||'';
 b.setAttribute('aria-label',facing==='user'?'מעבר למצלמה אחורית':'מעבר למצלמה קדמית');
 b.title=b.getAttribute('aria-label');
 b.querySelector('small').textContent=facing==='user'?'קדמית':'אחורית';
}
function notifyDownload(name){
 const n=$('saveNotice'); n.textContent='ההורדה נשלחה: '+name+' · חפשו בתיקיית הורדות (Downloads) או בהורדות הדפדפן. במכשירים מסוימים תתבקשו לבחור מיקום שמירה.';
 n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,9000);
}
$('flipCamera').onclick=async()=>{
 if(switching||recordMode==='stop'||recordMode==='processing')return;
 switching=true;const previous=facing;const hadCamera=!!stream;facing=facing==='user'?'environment':'user';updateCameraButton();
 try{if(hadCamera){stop();await $('start').onclick();if(!stream){facing=previous;await $('start').onclick();$('message').textContent='המצלמה השנייה אינה זמינה.';}}}
 finally{switching=false;updateCameraButton();}
};
function stop(){
  if(rec?.state === 'recording') finishRecording();
  ++epoch; model?.close(); model = null; faceModel?.close(); faceModel = null;
  anchors = {}; maskReady = false; lastFaceSeen=-Infinity; stream?.getTracks().forEach(t=>t.stop()); stream = null; v.srcObject = null; last = -1;
  $('start').disabled = false; $('end').disabled = $('save').disabled = $('record').disabled = true;
  setRecordButton(recordMode==='save'||recordMode==='processing'?recordMode:'record'); updatePhotoButton();
  g.clearRect(0,0,c.width,c.height); $('message').textContent = 'המצלמה כבויה.';
}
$('editToggle').onclick=()=>{if(picked[activeKind]==='none')activeKind=Object.keys(picked).find(k=>picked[k]!=='none')||'crown';editing=!editing;openKind=null;createPicker();};
$('clearAll').onclick=()=>{editing=false;openKind=null;for(const k of Object.keys(picked)){picked[k]='none';settings[k]={size:1,x:0,y:0};}createPicker();};
$('end').onclick = stop; window.addEventListener('pagehide', stop);
function updatePhotoButton(){const b=$('save'),label=stream?'שמירת תמונה':'פתיחת מצלמה';b.disabled=!stream&&$('start').disabled;b.setAttribute('aria-label',label);b.title=label;b.innerHTML=captureIcon('photo')+'<span class="capture-label">'+label+'</span>';}
$('save').onclick = () => { if(!stream){$('start').onclick();return;} const a = document.createElement('a'); a.download = 'ar-accessory-'+Date.now()+'.png'; a.href = c.toDataURL('image/png'); document.body.append(a);a.click();a.remove();notifyDownload(a.download); };
function finishRecording(){if(rec?.state==='recording'){setRecordButton('processing');rec.stop();}}
$('record').onclick=()=>{
 if(recordMode==='save'&&url){$('download').click();notifyDownload($('download').download);const old=url;url='';setTimeout(()=>URL.revokeObjectURL(old),60000);setRecordButton('record');$('message').textContent='ההורדה נפתחה. אפשר להקליט שוב.';return;}
 if(recordMode==='stop'){finishRecording();return;}if(recordMode!=='record'||!stream)return;
 if(Object.keys(picked).some(k=>picked[k]!=='none'&&(!anchors[k]||(k==='wing'&&!maskReady)))){$('message').textContent='האביזרים עדיין לא זוהו. התרחקו מעט והציגו את הגוף לפני ההקלטה.';return;}
 let cs;try{cs=c.captureStream(30);const chunks=[];const mime=['video/mp4','video/webm;codecs=vp8','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));const r=new MediaRecorder(cs,mime?{mimeType:mime}:{});rec=r;let failed=false;r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};r.onerror=()=>{failed=true;if(r.state!=='inactive')finishRecording();};r.onstop=()=>{clearTimeout(timer);cs.getTracks().forEach(t=>t.stop());rec=null;const type=r.mimeType||chunks[0]?.type||'video/webm';const blob=new Blob(chunks,{type});if(failed||!blob.size){setRecordButton('record');$('message').textContent='לא התקבל סרטון תקין.';return;}if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);$('download').href=url;$('download').download='ar-accessory-'+Date.now()+'.'+(type.includes('mp4')?'mp4':'webm');setRecordButton('save');$('message').textContent='הסרטון מוכן לשמירה.';};r.start(250);setRecordButton('stop');$('message').textContent='מקליט וידאו…';timer=setTimeout(finishRecording,60000);
 }catch(e){cs?.getTracks().forEach(t=>t.stop());rec=null;setRecordButton('record');$('message').textContent='הקלטה אינה נתמכת במכשיר זה.';}
};

updatePhotoButton();
preload();
createPicker();
setRecordButton('record');
