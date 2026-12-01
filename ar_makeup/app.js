'use strict';
(()=>{
const $=id=>document.getElementById(id),canvas=$('mirror'),ctx=canvas.getContext('2d'),video=$('video'),G=MakeupGeometry;
const layer=document.createElement('canvas'),lx=layer.getContext('2d'),featherLayer=document.createElement('canvas'),fx=featherLayer.getContext('2d');
const CDN='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21',MODEL='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const options={lip:{colors:['#d8558a','#ea6f9c','#f08aa7','#cf6c86','#e58474','#ba5f9a','#a94d72'],instruction:'גררי אצבע על השפתיים כדי למרוח אודם נסיכותי ועדין.',name:'אודם',radius:[.012,.019,.027,.037,.049]},blush:{colors:['#f3a2b6','#ef92ac','#f8b6bf','#f1ac8d','#e58eb0','#d9a3cb'],instruction:'מרחי סומק עדין בתנועות מעגליות על הלחיים.',name:'סומק',radius:[.033,.048,.065,.082,.103]},shadow:{colors:['#d38ba9','#b68acc','#c79b83','#dcb6ae','#a7a5d8','#ae7499','#c8b1db'],instruction:'גררי אצבע על העפעף העליון כדי למרוח צללית רכה.',name:'צלליות',radius:[.012,.018,.025,.033,.042]},lash:{colors:['#2d1f2f','#4a353c','#5b465a','#43384f','#6d5071'],instruction:'העבירי אצבע בעדינות לאורך קו הריסים העליון למסקרה רכה.',name:'מסקרה',radius:[.025,.032,.04,.05,.06]}};
let tool='lip',choices={lip:0,blush:0,shadow:0,lash:0},stream=null,tracker=null,epoch=0,busy=false,pts=null,raw=null,faceTime=0,lastVideo=-1,lastDetect=-Infinity,lastTip='',strokes=[],active=null,pointer=null,lastPoint=null,rect=null;
const MAX_DABS=1800;let dabCount=0;
function status(s){$('status').textContent=s;}
function tip(s){if(lastTip!==s){$('tip').textContent=s;lastTip=s;}}
function live(s,ready=false){$('live').textContent=s;$('live').classList.toggle('ready',ready);}
function buttons(){const has=!!stream&&!!pts&&performance.now()-faceTime<400;$('photo').disabled=!has;$('undo').disabled=!strokes.length;$('clear').disabled=!strokes.length;$('start').disabled=busy||!!stream;$('startInside').disabled=busy||!!stream;$('stop').hidden=!stream&&!busy;}
function choose(t){tool=t;document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===t)));$('instruction').textContent=options[t].instruction;$('colors').replaceChildren();options[t].colors.forEach((c,i)=>{let b=document.createElement('button');b.type='button';b.style.setProperty('--swatch',c);b.title=`${options[t].name} — צבע ${i+1}`;b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(i===choices[t]));b.onclick=()=>{choices[t]=i;choose(t);};$('colors').append(b);});tip(options[t].instruction);}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>choose(b.dataset.tool));choose(tool);
$('size').oninput=()=>$('sizeLabel').textContent=['קטן מאוד','קטן','בינוני','גדול','גדול מאוד'][Number($('size').value)-1];
function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const d=Math.min(devicePixelRatio||1,1.6,1280/Math.max(r.width,r.height)),w=Math.round(r.width*d),h=Math.round(r.height*d);if(canvas.width!==w||canvas.height!==h){canvas.width=layer.width=featherLayer.width=w;canvas.height=layer.height=featherLayer.height=h;if(raw&&video.videoWidth){rect=G.cover(w,h,video.videoWidth,video.videoHeight);pts=G.project(raw,rect);}}}
new ResizeObserver(resize).observe(canvas);resize();
function polygon(c,ids,p){if(!ids.length)return;c.moveTo(p[ids[0]].x,p[ids[0]].y);for(let i=1;i<ids.length;i++)c.lineTo(p[ids[i]].x,p[ids[i]].y);c.closePath();}
function mask(c,t,p){c.beginPath();if(t==='lip'){polygon(c,G.outer,p);polygon(c,G.inner,p);}else if(t==='shadow')G.shadowRings.forEach(ids=>polygon(c,ids,p));else G.cheeks.forEach(q=>polygon(c,q.ring,p));}
function hexRgb(h){let x=h.replace('#','');if(x.length===3)x=x.split('').map(v=>v+v).join('');let n=parseInt(x,16);return {r:(n>>16)&255,g:(n>>8)&255,b:n&255};}
function rgba(h,a){let c=hexRgb(h);return `rgba(${c.r},${c.g},${c.b},${a})`;}
const sprites=new Map();
function sprite(c,t){
 const key=c+t;if(sprites.has(key))return sprites.get(key);
 const s=document.createElement('canvas');s.width=s.height=128;const x=s.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
 // Smooth, continuous falloff to transparent. No constant-opacity outer ring.
 const stops=t==='blush'?[[0,.66],[.22,.56],[.45,.34],[.65,.15],[.82,.035],[1,0]]:t==='shadow'?[[0,.72],[.35,.52],[.65,.20],[.85,.035],[1,0]]:[[0,.85],[.45,.67],[.78,.22],[1,0]];
 for(const [r,a] of stops)g.addColorStop(r,rgba(c,a));x.fillStyle=g;x.fillRect(0,0,128,128);sprites.set(key,s);return s;
}
function featherMask(p,t){
 fx.clearRect(0,0,featherLayer.width,featherLayer.height);
 const rings=t==='shadow'?G.shadowRings:G.cheeks.map(q=>q.ring),w=G.scale(p);
 fx.save();fx.fillStyle='#fff';fx.strokeStyle='#fff';fx.lineJoin='round';fx.lineCap='round';
 for(const ids of rings){fx.beginPath();polygon(fx,ids,p);fx.fill();}
 // Erase along the border, from a broad low-opacity band to a fully transparent edge.
 // The same mask is applied once, after ALL brush dabs, so layering cannot sharpen the border.
 fx.globalCompositeOperation='destination-out';const n=16,smooth=x=>x*x*(3-2*x);
 for(const ids of rings){const vs=ids.map(i=>p[i]),xs=vs.map(q=>q.x),ys=vs.map(q=>q.y);const span=Math.min(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
 let f=Math.max(1,Math.min(w*(t==='blush'?.075:.020),span*(t==='blush'?.36:.22)));
 fx.beginPath();polygon(fx,ids,p);for(let i=n;i>=1;i--){fx.lineWidth=2*f*i/n;fx.globalAlpha=1-smooth((i-1)/n)/smooth(i/n);fx.stroke();}}
 fx.restore();
}
function renderPaint(p,t){
 const ss=strokes.filter(s=>s.tool===t);if(!ss.length)return;
 lx.clearRect(0,0,layer.width,layer.height);lx.save();
 if(t==='lip'){mask(lx,t,p);lx.clip('evenodd');}
 const w=G.scale(p);
 for(const s of ss){const im=sprite(s.color,t);lx.globalAlpha=t==='blush'?.17+s.strength*.075:t==='shadow'?.22+s.strength*.08:.20+s.strength*.09;
  for(const d of s.dabs){const q=G.resolve(d,p),r=Math.max(1,d.r*w)*(t==='blush'?1.35:1);lx.drawImage(im,q.x-r,q.y-r,r*2,r*2);}}
 lx.restore();
 if(t!=='lip'){featherMask(p,t);lx.save();lx.globalCompositeOperation='destination-in';lx.drawImage(featherLayer,0,0);lx.restore();}
 ctx.save();
 if(t==='blush'){ctx.globalAlpha=.66;ctx.globalCompositeOperation='soft-light';ctx.drawImage(layer,0,0);ctx.globalAlpha=.22;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0);}
 else if(t==='shadow'){ctx.globalAlpha=.47;ctx.globalCompositeOperation='multiply';ctx.drawImage(layer,0,0);ctx.globalAlpha=.29;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0);}
 else{ctx.globalAlpha=.25;ctx.globalCompositeOperation='multiply';ctx.drawImage(layer,0,0);ctx.globalAlpha=.34;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0);ctx.globalAlpha=.12;ctx.globalCompositeOperation='screen';ctx.drawImage(layer,0,0);}
 ctx.restore();
}
function renderLashes(p){const ss=strokes.filter(s=>s.tool==='lash');if(!ss.length)return;const painted=new Map();for(const s of ss)for(const d of s.dabs){painted.set(`${d.side}:${d.i}`,{...d,color:s.color,strength:s.strength,size:s.size});}const top=p[10],chin=p[152],up={x:top.x-chin.x,y:top.y-chin.y},n=Math.max(1,Math.hypot(up.x,up.y));up.x/=n;up.y/=n;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowBlur=2;ctx.shadowColor='rgba(0,0,0,.12)';
 for(const d of painted.values()){
   let ids=G.eyes[d.side],a=p[ids[d.i]],b=p[ids[d.i+1]],eyeWidth=G.dist(p[ids[0]],p[ids.at(-1)]),length=eyeWidth*(.085+d.size*.018),weight=Math.max(.55,eyeWidth*(.008+.0022*d.strength));
   ctx.strokeStyle=d.color;ctx.lineWidth=weight;ctx.globalAlpha=.38+d.strength*.055;
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
   let dx=b.x-a.x,dy=b.y-a.y;for(let j=0;j<3;j++){
     let k=(j+.5)/3,x=a.x+dx*k,y=a.y+dy*k;let outward={x:p[ids[0]].x-p[ids.at(-1)].x,y:p[ids[0]].y-p[ids.at(-1)].y},l=Math.max(1,Math.hypot(outward.x,outward.y));outward.x/=l;outward.y/=l;let lean=.16*(1-d.i/(ids.length-1));
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+up.x*length*.62,y+up.y*length*.62,x+(up.x+outward.x*lean)*length,y+(up.y+outward.y*lean)*length);ctx.stroke();
   }
 }
 ctx.restore();}
function guides(p){if(!$('guide').checked||active||strokes.some(s=>s.tool===tool))return;ctx.save();ctx.strokeStyle='#fff1f2cc';ctx.lineWidth=Math.max(1,G.scale(p)*.006);ctx.setLineDash([4,5]);if(tool==='lash'){for(const ids of G.eyes){ctx.beginPath();ids.forEach((i,j)=>j?ctx.lineTo(p[i].x,p[i].y):ctx.moveTo(p[i].x,p[i].y));ctx.stroke();}}else{mask(ctx,tool,p);ctx.stroke();}ctx.restore();}
function compose(withGuide=true){if(!stream||video.readyState<2||!video.videoWidth)return;rect=G.cover(canvas.width,canvas.height,video.videoWidth,video.videoHeight);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.translate(canvas.width,0);ctx.scale(-1,1);ctx.drawImage(video,rect.x,rect.y,rect.w,rect.h);ctx.restore();if(pts&&performance.now()-faceTime<400){renderPaint(pts,'blush');renderPaint(pts,'lip');renderPaint(pts,'shadow');renderLashes(pts);if(withGuide)guides(pts);}}
function updateFace(lm,t){if(!lm||lm.length<468){pts=raw=null;return;}const old=raw;raw=lm.map((q,i)=>{let p=old?.[i];if(!p)return q;let d=Math.hypot(q.x-p.x,q.y-p.y),k=d>.009?.94:.76;return {x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,z:q.z};});rect=G.cover(canvas.width,canvas.height,video.videoWidth,video.videoHeight);pts=G.project(raw,rect);faceTime=t;}
function tick(t){requestAnimationFrame(tick);if(!stream||video.readyState<2)return;if(tracker&&video.currentTime!==lastVideo&&t-lastDetect>=32){lastVideo=video.currentTime;lastDetect=t;try{let r=tracker.detectForVideo(video,t);updateFace(r.faceLandmarks?.[0],t);}catch(e){console.warn(e);pts=raw=null;tracker.close();tracker=null;live('שגיאת מעקב');status('זיהוי הפנים הופסק. כבי והפעילי שוב את המצלמה.');}}if(tracker){let ready=!!pts&&t-faceTime<400;live(ready?'✦ פנים מזוהות':'מחפשים פנים…',ready);if(!ready)tip('הביטי במצלמה והישארי בתאורה טובה.');else if(!active)tip(options[tool].instruction);}compose();buttons();}
requestAnimationFrame(tick);
async function start(){if(stream||busy)return;const run=++epoch;busy=true;buttons();live('פותחים מצלמה…');status('מבקשים הרשאת מצלמה.');try{if(!navigator.mediaDevices?.getUserMedia)throw Error('HTTPS required');const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960},height:{ideal:720},frameRate:{ideal:30}},audio:false});if(run!==epoch){s.getTracks().forEach(t=>t.stop());return;}stream=s;video.srcObject=s;await video.play();if(run!==epoch)return;$('welcome').hidden=true;live('טוענים זיהוי פנים…');tip('טוענים את המראה הקסומה…');status('מורידים את מודל זיהוי הפנים. התמונות נשארות במכשיר.');const {FaceLandmarker,FilesetResolver}=await import(CDN+'/vision_bundle.mjs');const files=await FilesetResolver.forVisionTasks(CDN+'/wasm');if(run!==epoch)return;const cfg={baseOptions:{modelAssetPath:MODEL,delegate:'GPU'},runningMode:'VIDEO',numFaces:1,minFaceDetectionConfidence:.5,minFacePresenceConfidence:.5,minTrackingConfidence:.5,outputFaceBlendshapes:false,outputFacialTransformationMatrixes:false};let m;try{m=await FaceLandmarker.createFromOptions(files,cfg);}catch(e){m=await FaceLandmarker.createFromOptions(files,{...cfg,baseOptions:{...cfg.baseOptions,delegate:'CPU'}});}if(run!==epoch){m.close();return;}tracker=m;lastDetect=-Infinity;lastVideo=-1;status('מסיבת הנסיכות מוכנה! בחרי כלי, גוון עדין וגררי אצבע על הפנים במסך.');live('מחפשים פנים…');}catch(e){console.error(e);if(run===epoch){stop();status('לא ניתן לפתוח את המצלמה או מודל הפנים. בדקי הרשאה, חיבור לאינטרנט ופתיחה ב־HTTPS או localhost.');}}finally{if(run===epoch){busy=false;buttons();}}}
function stop(){++epoch;busy=false;tracker?.close();tracker=null;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;pts=raw=null;strokes=[];dabCount=0;active=null;pointer=null;lastPoint=null;ctx.clearRect(0,0,canvas.width,canvas.height);$('welcome').hidden=false;live('מצלמה כבויה');tip(options[tool].instruction);buttons();}
$('start').onclick=$('startInside').onclick=start;$('stop').onclick=stop;
function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
function paint(q){if(!active||!pts||performance.now()-faceTime>=400||dabCount>=MAX_DABS)return;const width=G.scale(pts),r=options[active.tool].radius[active.size-1];let d;if(active.tool==='lash'){d=G.lashHit(q,pts,width*Math.max(.027,r));if(d&&active.dabs.some(x=>x.side===d.side&&x.i===d.i))return;}else{d=G.anchor(q,pts,active.tool,active.tool==='lip'?width*.018:0);if(d)d.r=r;}if(!d){tip(active.tool==='lip'?'האודם נצבע על השפתיים בלבד.':active.tool==='blush'?'מרחי סומק על הלחיים.':active.tool==='shadow'?'מרחי צללית על העפעף העליון.':'מרחי מסקרה לאורך הריסים העליונים.');return;}if(!active.dabs.length)strokes.push(active);active.dabs.push(d);dabCount++;tip(`${options[active.tool].name} · הצבע נצמד לפנים`);buttons();}
canvas.addEventListener('pointerdown',e=>{if(pointer!==null||!pts||!stream||performance.now()-faceTime>=400)return;e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);active={tool,color:options[tool].colors[choices[tool]],size:Number($('size').value),strength:Number($('strength').value),dabs:[]};lastPoint=point(e);paint(lastPoint);});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||!active)return;e.preventDefault();const q=point(e),old=lastPoint||q,width=pts?G.scale(pts):100,step=Math.max(1.5,width*options[active.tool].radius[active.size-1]*.32),n=Math.min(80,Math.max(1,Math.ceil(G.dist(old,q)/step)));for(let i=1;i<=n;i++)paint({x:old.x+(q.x-old.x)*i/n,y:old.y+(q.y-old.y)*i/n});lastPoint=q;});
function finish(e){if(e.pointerId!==pointer)return;pointer=null;active=null;lastPoint=null;buttons();}for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,finish);
$('undo').onclick=()=>{let s=strokes.pop();if(s)dabCount-=s.dabs.length;active=null;buttons();};$('clear').onclick=()=>{strokes=[];active=null;dabCount=0;buttons();tip(options[tool].instruction);};$('photo').onclick=()=>{if(!stream||!pts)return;compose(false);canvas.toBlob(b=>{if(!b)return;let u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=`makeup-ar-${Date.now()}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);status('התמונה נשמרה מקומית במכשיר.');},'image/png');};
window.addEventListener('pagehide',stop);buttons();
})();
