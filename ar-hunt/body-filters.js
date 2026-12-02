 'use strict';
const $=id=>document.getElementById(id),c=$('view'),g=c.getContext('2d'),v=$('source');
let stream=null,model=null,faceModel=null,epoch=0,last=-1,rec=null,timer=0,url='',anchors={},maskReady=false;
const choices={crown:['rose:ורדים','violet:פרחים סגולים','sunflower:חמניות','lily:שושן לבן','blue:כתר כחול','crystal:כתר קריסטל','ruby:כתר אדום','pearl:כתר פנינים'],mask:['ladybug:חיפושית מופלאה','bat:באטמן','wonder:גיבורת על','ice:קרח','butterfly:פרפר','unicorn:חד קרן','flower:פרחים','star:כוכב','iron:שריון'],wing:['fairy:פיה','butterfly:פרפר כחול','ice:קרח','angel:מלאך','pink:פרפר ורוד','flower:פרחים','dragon:דרקון','peacock:טווס','gold:זהב']};
const picked={},imgs={},sizes={crown:1,mask:1,wing:1};
for(const [kind,items] of Object.entries(choices)){const section=document.createElement('div');section.style.cssText='width:100%;margin:8px 0';const title=document.createElement('h3');title.textContent={crown:'זרים וכתרים',mask:'מסכות עיניים',wing:'כנפיים'}[kind];section.append(title);const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;overflow-x:auto;padding:6px';section.append(row);for(const entry of ['none:ללא',...items]){const [id,label]=entry.split(':');const b=document.createElement('button');b.style.cssText='min-width:90px;display:grid;justify-items:center;gap:4px';b.setAttribute('aria-pressed',id==='none');if(id!=='none'){const im=new Image();im.src='assets/accessories/'+kind+'-'+id+'.png';imgs[kind+'-'+id]=im;const preview=im.cloneNode();preview.style.cssText='width:76px;height:54px;object-fit:contain';b.append(preview);}b.append(document.createTextNode(label));b.onclick=()=>{picked[kind]=id;for(const x of row.children)x.setAttribute('aria-pressed',x===b);};row.append(b);}const controls=document.createElement('div');controls.style.cssText='display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:6px';const label=document.createElement('label');label.htmlFor='size-'+kind;label.textContent='גודל '+({crown:'כתר / זר',mask:'מסכה',wing:'כנפיים'}[kind]);const slider=document.createElement('input');slider.type='range';slider.id='size-'+kind;slider.min='50';slider.max=kind==='wing'?'250':'180';slider.step='5';slider.value='100';slider.style.cssText='flex:1;min-width:100px;max-width:320px;accent-color:#8654cc';const value=document.createElement('output');value.textContent='100%';value.htmlFor=slider.id;const reset=document.createElement('button');reset.type='button';reset.textContent='איפוס גודל';function update(){sizes[kind]=Number(slider.value)/100;value.textContent=slider.value+'%';}slider.addEventListener('input',update);reset.onclick=()=>{slider.value='100';update();};controls.append(label,slider,value,reset);section.append(controls);$('filters').append(section);}
const layer=document.createElement('canvas'),lg=layer.getContext('2d'), matte=document.createElement('canvas'),mg=matte.getContext('2d');
function point(p){return {x:(1-p.x)*c.width,y:p.y*c.height};}
function valid(p){return p&&(p.visibility??1)>.65&&(p.presence??1)>.5&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1;}
function pair(a,b){a=point(a);b=point(b);if(a.x>b.x)[a,b]=[b,a];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,w:Math.hypot(b.x-a.x,b.y-a.y),angle:Math.atan2(b.y-a.y,b.x-a.x)};}
function smooth(k,n){const o=anchors[k];if(!o){anchors[k]=n;return;}for(const key of ['x','y','w','angle']){let d=n[key]-o[key];if(Math.abs(d)>(key==='angle'?.015:2))o[key]+=d*.35;}}
function asset(ctx,kind,a,width,offset,vertical=.5){const im=imgs[kind+'-'+picked[kind]];if(!a||!im?.complete||!im.naturalWidth)return;const w=a.w*width*sizes[kind],h=w*im.height/im.width;ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.angle);ctx.drawImage(im,-w/2,offset*a.w-h*vertical,w,h);ctx.restore();}
function segmentation(m){const w=m.width,h=m.height,arr=m.getAsFloat32Array();matte.width=w;matte.height=h;const data=mg.createImageData(w,h);for(let i=0;i<arr.length;i++)data.data[i*4+3]=Math.round(255*Math.max(0,Math.min(1,(arr[i]-.25)/.45)));mg.putImageData(data,0,0);maskReady=true;}
function tick(t){requestAnimationFrame(tick);if(!stream||v.readyState<2)return;if(rec?.state!=='recording'&&(c.width!==v.videoWidth||c.height!==v.videoHeight)){c.width=v.videoWidth;c.height=v.videoHeight;anchors={};}g.save();g.translate(c.width,0);g.scale(-1,1);g.drawImage(v,0,0,c.width,c.height);g.restore();if(v.currentTime!==last){last=v.currentTime;try{if(model&&picked.wing&&picked.wing!=='none'){const r=model.detectForVideo(v,t);const p=r.landmarks[0];if(p&&valid(p[11])&&valid(p[12]))smooth('wing',pair(p[11],p[12]));maskReady=false;try{if(r.segmentationMasks?.[0])segmentation(r.segmentationMasks[0]);}finally{for(const m of r.segmentationMasks??[])m.close();}}if(faceModel&&(picked.crown&&picked.crown!=='none'||picked.mask&&picked.mask!=='none')){const p=faceModel.detectForVideo(v,t).faceLandmarks[0];if(p){smooth('mask',pair(p[33],p[263]));const a=pair(p[234],p[454]);const top=point(p[10]);a.x=top.x;a.y=top.y;smooth('crown',a);}}}catch(e){console.warn(e);maskReady=false;}}
if(maskReady&&anchors.wing&&picked.wing!=='none'){layer.width=c.width;layer.height=c.height;asset(lg,'wing',anchors.wing,2.65,.38);lg.globalCompositeOperation='destination-out';lg.save();lg.translate(c.width,0);lg.scale(-1,1);lg.drawImage(matte,0,0,c.width,c.height);lg.restore();lg.globalCompositeOperation='source-over';g.drawImage(layer,0,0);}
asset(g,'crown',anchors.crown,1.12,.07,.86);asset(g,'mask',anchors.mask,1.25,.02,.58);}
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
    const {PoseLandmarker, FaceLandmarker, FilesetResolver} = await import(cdn+'/vision_bundle.mjs');
    const files = await FilesetResolver.forVisionTasks(cdn+'/wasm');
    const m = await PoseLandmarker.createFromOptions(files, {
      baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},
      runningMode:'VIDEO', numPoses:1, outputSegmentationMasks:true
    });
    if(e!==epoch){ m.close(); return; }
    model = m; try { const f=await FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'VIDEO',numFaces:1}); if(e!==epoch){f.close();return;} faceModel=f; } catch(err){console.warn(err);} $('message').textContent='המצלמה פעילה. בחרו אביזרים והציגו ראש וכתפיים.';
  } catch(err){ $('message').textContent='לא ניתן להפעיל מצלמה או זיהוי גוף. בדקו הרשאות וחיבור לאינטרנט.'; if(!stream) $('start').disabled=false; }
};
function stop(){
  if(rec?.state==='recording') rec.stop(); ++epoch; model?.close(); model=null; faceModel?.close(); faceModel=null; anchors={}; maskReady=false; stream?.getTracks().forEach(t=>t.stop()); stream=null; v.srcObject=null; last=-1;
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
