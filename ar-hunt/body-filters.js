
'use strict';
const $ = id => document.getElementById(id), c = $('view'), g = c.getContext('2d'), v = $('source');
let stream = null, model = null, faceModel = null, epoch = 0, last = -1, rec = null, timer = 0, url = '', anchors = {}, maskReady = false;

const META = {
  crown: {
    label: '👑 זרים וכתרים',
    sizeLabel: 'גודל כתר / זר',
    xLabel: 'ימינה / שמאלה',
    yLabel: 'למעלה / למטה',
    width: 1.12,
    offset: 0.07,
    vertical: 0.86,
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

const picked = { crown: 'none', mask: 'none', wing: 'none' };
const imgs = {};
const settings = {
  crown: { size: 1, x: 0, y: 0 },
  mask:  { size: 1, x: 0, y: 0 },
  wing:  { size: 1, x: 0, y: 0 }
};

function preload(){
  for(const [kind, meta] of Object.entries(META)){
    for(const entry of meta.items){
      const [id] = entry.split(':');
      const im = new Image();
      im.src = 'assets/accessories/' + kind + '-' + id + '.png';
      imgs[kind + '-' + id] = im;
    }
  }
}

function createPicker(){
  const host = $('filters');
  host.innerHTML = '';
  for(const [kind, meta] of Object.entries(META)){
    const group = document.createElement('section');
    group.className = 'accessory-group';

    const head = document.createElement('div');
    head.className = 'accessory-head';
    head.innerHTML = '<h3>' + meta.label + '</h3>';
    group.append(head);

    const row = document.createElement('div');
    row.className = 'accessory-row';
    group.append(row);

    const allEntries = ['none:ללא', ...meta.items];
    for(const entry of allEntries){
      const [id, label] = entry.split(':');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'accessory-choice';
      b.dataset.kind = kind;
      b.dataset.id = id;
      b.setAttribute('aria-pressed', id === 'none' ? 'true' : 'false');
      if(id !== 'none'){
        const im = imgs[kind + '-' + id].cloneNode();
        im.alt = label;
        b.append(im);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'accessory-placeholder';
        placeholder.textContent = 'ללא';
        b.append(placeholder);
      }
      const cap = document.createElement('span');
      cap.className = 'accessory-label';
      cap.textContent = label;
      b.append(cap);
      b.onclick = () => {
        picked[kind] = id;
        for(const x of row.children){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }
      };
      row.append(b);
    }

    const controls = document.createElement('div');
    controls.className = 'accessory-controls';
    controls.append(
      sliderField(kind, 'size', meta.sizeLabel, 50, meta.maxSize, 5, 100, '%'),
      sliderField(kind, 'x', meta.xLabel, -meta.maxShift, meta.maxShift, 5, 0, 'px'),
      sliderField(kind, 'y', meta.yLabel, -meta.maxShift, meta.maxShift, 5, 0, 'px')
    );
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'reset-accessory';
    reset.textContent = 'איפוס ' + meta.label.replace(/^.?\s*/, '');
    reset.onclick = () => resetKind(kind);
    controls.append(reset);
    group.append(controls);
    host.append(group);
  }
}

function sliderField(kind, prop, labelText, min, max, step, value, suffix){
  const wrap = document.createElement('label');
  wrap.className = 'control-field';
  wrap.htmlFor = kind + '-' + prop;

  const top = document.createElement('div');
  top.className = 'control-top';
  const title = document.createElement('span');
  title.className = 'control-name';
  title.textContent = labelText;
  const out = document.createElement('output');
  out.className = 'control-value';
  out.id = kind + '-' + prop + '-value';
  top.append(title, out);

  const input = document.createElement('input');
  input.type = 'range';
  input.id = kind + '-' + prop;
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(value);
  input.dataset.kind = kind;
  input.dataset.prop = prop;
  input.dataset.suffix = suffix;
  input.oninput = () => applyControl(kind, prop, input.value, suffix);

  wrap.append(top, input);
  queueMicrotask(() => applyControl(kind, prop, value, suffix));
  return wrap;
}

function applyControl(kind, prop, raw, suffix){
  const num = Number(raw);
  if(prop === 'size') settings[kind].size = num / 100;
  else settings[kind][prop] = num;
  const out = $(kind + '-' + prop + '-value');
  if(out) out.textContent = num + suffix;
}

function resetKind(kind){
  for(const prop of ['size','x','y']){
    const input = $(kind + '-' + prop);
    if(!input) continue;
    input.value = prop === 'size' ? '100' : '0';
    applyControl(kind, prop, input.value, input.dataset.suffix || '');
  }
}

const layer = document.createElement('canvas'), lg = layer.getContext('2d');
const matte = document.createElement('canvas'), mg = matte.getContext('2d');

function point(p){ return { x: (1 - p.x) * c.width, y: p.y * c.height }; }
function valid(p){ return p && (p.visibility ?? 1) > .65 && (p.presence ?? 1) > .5 && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1; }
function pair(a, b){ a = point(a); b = point(b); if(a.x > b.x) [a,b] = [b,a]; return { x:(a.x+b.x)/2, y:(a.y+b.y)/2, w:Math.hypot(b.x-a.x,b.y-a.y), angle:Math.atan2(b.y-a.y,b.x-a.x) }; }
function smooth(k, n){ const o = anchors[k]; if(!o){ anchors[k] = {...n}; return; } for(const key of ['x','y','w','angle']){ let d = n[key] - o[key]; if(Math.abs(d) > (key === 'angle' ? .015 : 2)) o[key] += d * .35; } }
function segmentation(mask){
  const w = mask.width, h = mask.height, arr = mask.getAsFloat32Array();
  matte.width = w; matte.height = h;
  const data = mg.createImageData(w, h);
  for(let i=0;i<arr.length;i++) data.data[i*4 + 3] = Math.round(255 * Math.max(0, Math.min(1, (arr[i] - .2) / .5)));
  mg.putImageData(data, 0, 0); maskReady = true;
}
function clamp(n,a,b){ return Math.max(a, Math.min(b, n)); }

function drawAsset(ctx, kind, anchor){
  const id = picked[kind];
  const im = imgs[kind + '-' + id];
  if(!anchor || !im?.complete || !im.naturalWidth || id === 'none') return;
  const meta = META[kind], cfg = settings[kind];
  let w = anchor.w * meta.width * cfg.size;
  let h = w * im.naturalHeight / im.naturalWidth;
  const margin = kind === 'wing' ? 6 : 10;
  let ax = anchor.x + cfg.x;
  let ay = anchor.y + cfg.y + meta.offset * anchor.w;

  const maxCanvasW = c.width - margin * 2;
  const maxCanvasH = c.height - margin * 2;
  if(w > maxCanvasW){ const s = maxCanvasW / w; w *= s; h *= s; }
  if(h > maxCanvasH){ const s = maxCanvasH / h; w *= s; h *= s; }

  ax = clamp(ax, margin + w / 2, c.width - margin - w / 2);
  ay = clamp(ay, margin + h * meta.vertical, c.height - margin - h * (1 - meta.vertical));

  const maxHalfW = Math.max(40, Math.min(ax - margin, c.width - margin - ax));
  const topRoom = (ay - margin) / Math.max(.08, meta.vertical);
  const bottomRoom = (c.height - margin - ay) / Math.max(.08, 1 - meta.vertical);
  const maxHByAnchor = Math.max(60, Math.min(topRoom, bottomRoom));
  const maxWByAnchor = Math.max(60, Math.min(maxHalfW * 2, maxHByAnchor * im.naturalWidth / im.naturalHeight));
  if(w > maxWByAnchor){
    const s = maxWByAnchor / w;
    w *= s; h *= s;
    ax = clamp(ax, margin + w / 2, c.width - margin - w / 2);
    ay = clamp(ay, margin + h * meta.vertical, c.height - margin - h * (1 - meta.vertical));
  }

  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(anchor.angle || 0);
  ctx.drawImage(im, -w / 2, -h * meta.vertical, w, h);
  ctx.restore();
}

function renderFrame(ts){
  requestAnimationFrame(renderFrame);
  if(!stream || v.readyState < 2) return;
  if(rec?.state !== 'recording' && (c.width !== v.videoWidth || c.height !== v.videoHeight)){
    c.width = v.videoWidth; c.height = v.videoHeight; anchors = {};
  }

  g.save(); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(v, 0, 0, c.width, c.height); g.restore();

  if(v.currentTime !== last){
    last = v.currentTime;
    try {
      if(model && picked.wing !== 'none'){
        const r = model.detectForVideo(v, ts);
        const p = r.landmarks[0];
        if(p && valid(p[11]) && valid(p[12])) smooth('wing', pair(p[11], p[12]));
        maskReady = false;
        try { if(r.segmentationMasks?.[0]) segmentation(r.segmentationMasks[0]); }
        finally { for(const m of r.segmentationMasks ?? []) m.close(); }
      }
      if(faceModel && (picked.crown !== 'none' || picked.mask !== 'none')){
        const res = faceModel.detectForVideo(v, ts);
        const p = res.faceLandmarks?.[0];
        if(p){
          smooth('mask', pair(p[33], p[263]));
          const crownBase = pair(p[234], p[454]);
          const top = point(p[10]);
          crownBase.x = top.x; crownBase.y = top.y;
          smooth('crown', crownBase);
        }
      }
    } catch(err){ console.warn(err); maskReady = false; }
  }

  if(maskReady && anchors.wing && picked.wing !== 'none'){
    layer.width = c.width; layer.height = c.height; lg.clearRect(0,0,layer.width,layer.height);
    drawAsset(lg, 'wing', anchors.wing);
    lg.globalCompositeOperation = 'destination-out';
    lg.save(); lg.translate(c.width, 0); lg.scale(-1, 1); lg.drawImage(matte, 0, 0, c.width, c.height); lg.restore();
    lg.globalCompositeOperation = 'source-over';
    g.drawImage(layer, 0, 0);
  }
  if(anchors.crown && picked.crown !== 'none') drawAsset(g, 'crown', anchors.crown);
  if(anchors.mask && picked.mask !== 'none') drawAsset(g, 'mask', anchors.mask);
}
requestAnimationFrame(renderFrame);

$('start').onclick = async () => {
  const e = ++epoch; $('start').disabled = true;
  try {
    const st = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:'user', width:{ ideal:1280 } }, audio:false });
    if(e !== epoch){ st.getTracks().forEach(t=>t.stop()); return; }
    stream = st; v.srcObject = st; await v.play();
    $('end').disabled = false; $('save').disabled = false; $('record').disabled = !c.captureStream || !window.MediaRecorder;
    $('message').textContent = 'טוען זיהוי גוף ופנים…';
    const cdn = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
    const { PoseLandmarker, FaceLandmarker, FilesetResolver } = await import(cdn + '/vision_bundle.mjs');
    const files = await FilesetResolver.forVisionTasks(cdn + '/wasm');
    const pose = await PoseLandmarker.createFromOptions(files, {
      baseOptions:{ modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task' },
      runningMode:'VIDEO', numPoses:1, outputSegmentationMasks:true
    });
    if(e !== epoch){ pose.close(); return; }
    model = pose;
    try {
      const face = await FaceLandmarker.createFromOptions(files, {
        baseOptions:{ modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task' },
        runningMode:'VIDEO', numFaces:1
      });
      if(e !== epoch){ face.close(); return; }
      faceModel = face;
    } catch(err){ console.warn(err); }
    $('message').textContent = 'המצלמה פעילה. בחרו אביזרים וכיוונו גודל ומיקום לפי הצורך.';
  } catch(err){
    $('message').textContent = 'לא ניתן להפעיל מצלמה או זיהוי גוף. בדקו הרשאות וחיבור לאינטרנט.';
    if(!stream) $('start').disabled = false;
  }
};

function stop(){
  if(rec?.state === 'recording') rec.stop();
  ++epoch; model?.close(); model = null; faceModel?.close(); faceModel = null;
  anchors = {}; maskReady = false; stream?.getTracks().forEach(t=>t.stop()); stream = null; v.srcObject = null; last = -1;
  $('start').disabled = false; $('end').disabled = $('save').disabled = $('record').disabled = true;
  g.clearRect(0,0,c.width,c.height); $('message').textContent = 'המצלמה כבויה.';
}
$('end').onclick = stop; window.addEventListener('pagehide', stop);
$('save').onclick = () => { const a = document.createElement('a'); a.download = 'ar-accessory.png'; a.href = c.toDataURL('image/png'); a.click(); };
$('record').onclick = () => {
  if(rec?.state === 'recording'){ rec.stop(); return; }
  try {
    const cs = c.captureStream(30), chunks = []; rec = new MediaRecorder(cs);
    rec.ondataavailable = e => { if(e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      clearTimeout(timer); cs.getTracks().forEach(t=>t.stop()); if(url) URL.revokeObjectURL(url);
      const type = rec.mimeType || 'video/webm'; url = URL.createObjectURL(new Blob(chunks, {type}));
      $('output').src = url; $('output').hidden = false; $('download').href = url; $('download').download = 'ar-accessory.' + (type.includes('mp4') ? 'mp4' : 'webm'); $('download').hidden = false; $('record').textContent = '● סרטון';
    };
    rec.start(); $('record').textContent = '■ סיום'; timer = setTimeout(() => { if(rec?.state === 'recording') rec.stop(); }, 60000);
  } catch(err){ $('message').textContent = 'הקלטת וידאו אינה נתמכת במכשיר זה.'; }
};

preload();
createPicker();
