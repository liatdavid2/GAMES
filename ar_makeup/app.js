'use strict';
(()=>{
const $=id=>document.getElementById(id),canvas=$('mirror'),ctx=canvas.getContext('2d'),video=$('video'),G=MakeupGeometry;
const layer=document.createElement('canvas'),lx=layer.getContext('2d'),featherLayer=document.createElement('canvas'),fx=featherLayer.getContext('2d'),shineLayer=document.createElement('canvas'),sx=shineLayer.getContext('2d');
const CDN='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21',MODEL='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const options={bronzer:{colors:['#9b7b68','#8a6d5d','#b19078','#75584a','#c2a289','#a88774','#6b5448','#d4b39c'],name:'ברונזר',instruction:'מרחי ברונזר טבעי על הלחיים, המצח, צדדי האף וקו הלסת — עם קצוות רכים ומתפיידים מאוד.',radius:[.075,.108,.145,.188,.240]},liner:{colors:['#8d5b66','#7e4b58','#70414d','#985d69','#6b4540','#5f3a38','#8e4f48','#a5625d'],name:'תוחם שפתיים',instruction:'בחרי תוחם שפתיים כהה ועדין. הקו יופיע אוטומטית לאורך קו המתאר של השפתיים.',radius:[.004,.006,.0085,.012,.016]},pencil:{colors:['#2f2425','#58433a','#38354a','#594564','#33505c','#725344'],name:'עיפרון עיניים',instruction:'בחרי עיפרון עיניים טבעי, וקבעי את עובי הקו בעזרת המחוון.',radius:[.006,.009,.013,.018,.024]},hair:{colors:['#df7daa','#a883e7','#59bfd0','#dfa44d','#e47a45','#bf4f7b','#8fc9ea','#dbc8ef','#7edaa3','#ff7d7d','#b27a52','#ffffff','#6e5fd8','#ffc66c'],name:'פס בשיער',instruction:'בחרי אחד מתוך כמה צבעים לשיער וגררי אצבע על השיער בלבד.',radius:[.018,.028,.042,.060,.085]},ear:{colors:['#ffd38a','#f0a7cf','#e4e8ff','#b9a6f5','#8fe4e6','#ffce80','#f6b7cc','#a8dcff'],name:'עגילים',instruction:'בחרי עגיל וגררי אותו לאוזן, או געי ליד האוזן במסך.',radius:[.035,.045,.055,.065,.075]},lip:{colors:['#b96c7d','#ca8290','#d99ba6','#b77480','#c88d80','#ad758f','#a36678','#b7224b','#e9a6bd','#9e77d1','#e07b54','#bd3659','#f3c6d8'],instruction:'גררי אצבע על השפתיים כדי למרוח אודם נסיכותי ועדין.',name:'אודם',radius:[.012,.019,.027,.037,.049]},blush:{colors:['#df7893','#d9688a','#ee9baa','#e48e75','#cc76a0','#d995c5'],instruction:'מרחי סומק עדין בתנועות מעגליות על הלחיים.',name:'סומק',radius:[.042,.065,.090,.120,.150]},shadow:{colors:['#d38ba9','#b68acc','#c79b83','#dcb6ae','#a7a5d8','#ae7499','#c8b1db','#f7d58a','#8fbbdc','#6cbcaf','#e992ba','#b5a5eb','#9c7bb3','#f1e3ca'],instruction:'מרחי צללית מעל הריסים ועד מתחת לגבות.',name:'צלליות',radius:[.014,.022,.031,.042,.053]},lash:{colors:['#2d1f2f','#3d3043','#4f4157','#27416f','#4167a8','#24536e','#6d5071'],instruction:'בחרי צבע וסגנון ריסים — המסקרה תופיע אוטומטית על הריסים.',name:'מסקרה',radius:[.025,.032,.04,.05,.06]}};
options.tattoo={colors:['#9e2457','#b88442','#58405b','#b469b2','#e5c7a0','#354052','#d984a4'],name:'קעקועי פנים',instruction:'בחרי תמונה — העיצוב יופיע מיד על המצח וסביב העיניים.',radius:[.035,.045,.055,.065,.075]};
let tool='lip',choices={lip:0,blush:0,shadow:0,lash:0,ear:0,bronzer:0,liner:0,pencil:0,hair:0,tattoo:0},stream=null,tracker=null,epoch=0,busy=false,pts=null,raw=null,faceTime=0,lastVideo=-1,lastDetect=-Infinity,lastTip='',strokes=[],active=null,pointer=null,lastPoint=null,rect=null;
const hairMask=document.createElement('canvas'),hm=hairMask.getContext('2d',{willReadFrequently:true});
let hairSegmenter=null,hairLoading=false,hairError=false,hairStamp=-Infinity,hairVideo=-1,hairData=null;
const HAIR_MODEL='https://storage.googleapis.com/mediapipe-models/image_segmenter/hair_segmenter/float32/latest/hair_segmenter.tflite';
async function loadHair(){if(hairSegmenter||hairLoading||hairError||!stream)return;hairLoading=true;const run=epoch;status('טוענים זיהוי שיער…');try{const {ImageSegmenter,FilesetResolver}=await import(CDN+'/vision_bundle.mjs');const files=await FilesetResolver.forVisionTasks(CDN+'/wasm');if(run!==epoch)return;const seg=await ImageSegmenter.createFromOptions(files,{baseOptions:{modelAssetPath:HAIR_MODEL,delegate:'CPU'},runningMode:'VIDEO',outputCategoryMask:false,outputConfidenceMasks:true});if(run!==epoch){seg.close();return;}hairSegmenter=seg;status('זיהוי שיער מוכן. צבעי פס על השיער.');}catch(e){if(run===epoch){hairError=true;status('זיהוי שיער לא נטען. שאר כלי האיפור זמינים. נסי להפעיל מחדש את המצלמה.');}}finally{if(run===epoch)hairLoading=false;}}
function updateHair(t){if(!hairSegmenter||!pts||video.currentTime===hairVideo||t-hairStamp<135)return;hairVideo=video.currentTime;try{hairSegmenter.segmentForVideo(video,t,result=>{const m=result.confidenceMasks?.[1];if(!m)return;const a=m.getAsFloat32Array(),w=m.width,h=m.height;hairMask.width=w;hairMask.height=h;const im=hm.createImageData(w,h);for(let i=0;i<a.length;i++){let v=G.clamp((a[i]-.35)/.55,0,1);im.data[i*4+3]=Math.round(255*v*v*(3-2*v));}hm.putImageData(im,0,0);hairData=im;hairStamp=t;});}catch(e){hairStamp=-Infinity;hairData=null;hairError=true;hairSegmenter?.close();hairSegmenter=null;status('זיהוי השיער הופסק. שאר כלי האיפור פועלים.');}}
function hairHit(q){if(!hairData||!rect||performance.now()-hairStamp>500)return false;const x=Math.floor((1-(q.x-rect.x)/rect.w)*hairData.width),y=Math.floor((q.y-rect.y)/rect.h*hairData.height);return x>=0&&y>=0&&x<hairData.width&&y<hairData.height&&hairData.data[(y*hairData.width+x)*4+3]>90;}
const finishOptions={lip:[['cream','קרמי'],['gloss','גלוס'],['pearl','פנינה'],['glitter','נצנצים'],['ombre','אומברה']],shadow:[['matte','מט'],['pearl','פנינה'],['glitter','נצנצים'],['gold','זהב נוצץ'],['rainbow','קשת מנצנצת']],lash:[['natural','טבעי'],['soft','מלא עדין'],['full','מלא'],['dramatic','דרמטי'],['doll','בובתית']],hair:[['solid','רגיל'],['rainbow','קשת בענן']]};const finishes={lip:'gloss',shadow:'glitter',lash:'soft',hair:'solid'};
const jewelNames=['לב זהב','לב ורוד','פנינה','כוכב סגול','טיפת טורקיז','כתר','פרח ורוד','יהלום כחול'];
const settings=Object.fromEntries(Object.keys(options).map(t=>[t,{size:3,strength:3,brightness:0}]));
settings.bronzer.strength=4;
settings.blush.strength=4;
settings.bronzer.brightness=0;
settings.liner.brightness=16;
let tattooStyle='fairy',tattooZone='full';
const tattooPosition={scale:100,x:0,y:0};
function tuneColor(color,b){const rgb=hexRgb(color),v=Number(b)||0,k=Math.abs(v)/100;return '#'+[rgb.r,rgb.g,rgb.b].map(x=>Math.round(v>=0?x+(255-x)*k:x*(1-k)).toString(16).padStart(2,'0')).join('');}
function strokeColor(s){if(s.tool==='hair'&&s.finish==='rainbow')return '__rainbow__';return tuneColor(s.color,settings[s.tool].brightness);}
function recolor(t,c){for(const s of strokes)if(s.tool===t)s.color=c;}
const MAX_DABS=1800;let dabCount=0;
function status(s){$('status').textContent=s;}
function tip(s){if(lastTip!==s){$('tip').textContent=s;lastTip=s;}}
function live(s,ready=false){$('live').textContent=s;$('live').classList.toggle('ready',ready);}
function buttons(){const has=!!stream&&!!pts&&performance.now()-faceTime<400;$('photo').disabled=!has;$('undo').disabled=!strokes.length;$('clear').disabled=!strokes.length&&!pendingAuto.size;$('start').disabled=busy||!!stream;$('startInside').disabled=busy||!!stream;$('stop').hidden=!stream&&!busy;}
const AUTO_TOOLS=new Set(['lip','blush','shadow','bronzer','liner','pencil','lash']);
const pendingAuto=new Set();
function faceLightEnabled(){return $('faceLight').checked;}
function recalcDabs(){dabCount=strokes.filter(s=>!G.linePaths[s.tool]).reduce((n,s)=>n+s.dabs.length,0);}
function autoApply(t){if(!AUTO_TOOLS.has(t))return;pendingAuto.add(t);if(stream&&pts&&performance.now()-faceTime<400)flushAuto();}
function createAutoStroke(t,p){
 const cfg=settings[t],base=options[t].radius[cfg.size-1],w=G.scale(p);let dabs=[];
 if(G.linePaths[t]){for(const [side,ids] of G.linePaths[t].entries())for(let i=0;i<ids.length-(t==='liner'?0:1);i++)dabs.push({side,i,from:0,to:1});}
 else if(t==='blush'){dabs=G.cheeks.flatMap(c=>[{ids:[c.center,c.ring[0]],w:[.78,.22],r:base*1.38},{ids:[c.center,c.ring[1]],w:[.62,.38],r:base*.95}]);}
 else if(t==='bronzer'){
  // Soft highlights/contour placed on local facial surfaces, not filled polygons.
  for(const c of G.cheeks)dabs.push({ids:[c.center,c.ring[0]],w:[.72,.28],r:base*1.12});
  for(const [i,ring] of G.bronzeRings.entries()){if(i<2)continue;const n=ring.length/2, stride=i===2?3:2;for(let j=1;j<n;j+=stride){dabs.push({ids:[ring[j],ring[ring.length-1-j]],w:[.30,.70],r:Math.min(base*(i===2?.52:i<5?.24:.42),i<5&&i!==2?.04:.10)});}}
 }else{
  const rings=t==='lip'?[G.outer]:G.shadowRings;const step=Math.max(2,w*(t==='lip'?.012:.016));
  for(const ids of rings){const xs=ids.map(i=>p[i].x),ys=ids.map(i=>p[i].y);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const dx=Math.max(step,(x1-x0)/24),dy=Math.max(step,(y1-y0)/12);for(let y=y0+dy*.5;y<=y1;y+=dy)for(let x=x0+dx*.5;x<=x1;x+=dx){const a=G.anchor({x,y},p,t,0);if(a)dabs.push({...a,r:Math.max(base,t==='lip'?.023:.035)});}}
  // Thin lips or closed eyes may have no grid centers. Sample each strip directly.
  if(!dabs.length&&t==='lip')for(let i=0;i<G.outer.length;i++)dabs.push({ids:[G.outer[i],G.inner[i]],w:[.5,.5],r:Math.max(base,.023)});
  if(!dabs.length&&t==='shadow')for(const ring of G.shadowRings)for(let i=0;i<ring.length/2;i++)dabs.push({ids:[ring[i],ring[ring.length-1-i]],w:[.5,.5],r:Math.max(base,.035)});
 }
 return {tool:t,finish:finishes[t],color:options[t].colors[choices[t]],size:cfg.size,strength:cfg.strength,dabs,auto:true};
}
function flushAuto(){for(const t of [...pendingAuto]){pendingAuto.delete(t);try{const s=createAutoStroke(t,pts);if(!s.dabs.length)continue;strokes=strokes.filter(x=>x.tool!==t);strokes.push(s);recalcDabs();}catch(e){console.error('Automatic makeup',t,e);status('לא ניתן למרוח את הכלי. אפשר לבחור שוב.');}}buttons();}
for(const t of AUTO_TOOLS)options[t].instruction='בחרי צבע — '+options[t].name+' יימרח אוטומטית על האזור המתאים.';
function gem(c,x,y,r,col,kind){c.save();c.translate(x,y);const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#fff9ed');g.addColorStop(.26,col);g.addColorStop(.67,col);g.addColorStop(1,'#74557e');c.fillStyle=g;c.strokeStyle='#e6b15c';c.lineWidth=r*.11;c.beginPath();if(kind==='heart'){c.moveTo(0,r*.9);c.bezierCurveTo(-r*1.4,-r*.04,-r*.92,-r*1.08,0,-r*.45);c.bezierCurveTo(r*.92,-r*1.08,r*1.4,-r*.04,0,r*.9);}else if(kind==='star'||kind==='flower'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=r*(i%2?(kind==='star'?.44:.66):1);c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}}else if(kind==='diamond'){c.moveTo(0,-r);c.lineTo(r*.84,0);c.lineTo(0,r);c.lineTo(-r*.84,0);}else if(kind==='drop'){c.moveTo(0,-r);c.bezierCurveTo(r*1.2,r*.3,r*.70,r,0,r);c.bezierCurveTo(-r*.70,r,-r*1.2,r*.3,0,-r);}else if(kind==='crown'){c.moveTo(-r,r*.65);c.lineTo(-r,-r*.65);c.lineTo(-r*.38,-r*.12);c.lineTo(0,-r);c.lineTo(r*.38,-r*.12);c.lineTo(r,-r*.65);c.lineTo(r,r*.65);}else c.arc(0,0,r*.8,0,Math.PI*2);c.closePath();c.fill();c.stroke();c.fillStyle='#ffffffb8';c.beginPath();c.ellipse(-r*.23,-r*.35,r*.19,r*.105,-.5,0,Math.PI*2);c.fill();c.restore();}
function drawJewel(c,x,y,r,id,angle=0){c.save();c.translate(x,y);c.rotate(angle);const col=options.ear.colors[id],kind=['heart','heart','pearl','star','drop','crown','flower','diamond'][id];gem(c,0,0,r*.24,'#fff0c6','pearl');c.strokeStyle='#e6bb78';c.lineWidth=r*.12;c.beginPath();c.moveTo(0,r*.10);c.lineTo(0,r*.57);c.stroke();gem(c,0,r*1.18,r*.78,col,kind);if(id===2)gem(c,0,r*2.02,r*.25,'#fff8ee','pearl');c.restore();}
function jewelIcon(id){const c=document.createElement('canvas');c.width=84;c.height=105;drawJewel(c.getContext('2d'),42,15,30,id);return c.toDataURL();}
function placeJewel(q,id){if(!stream||!pts||performance.now()-faceTime>=400)return false;const hit=G.earHit(q,pts);if(!hit){tip('גררי את העגיל ליד תנוך האוזן.');return false;}if(dabCount>=MAX_DABS){tip('יש הרבה איפור — אפשר לבטל או לנקות.');return false;}strokes.push({tool:'ear',jewel:id,size:Number($('size').value),dabs:[{side:hit.side,...G.earOffset(q,pts,hit.side)}]});dabCount++;buttons();tip('העגיל נצמד לאוזן!');return true;}
function dragJewel(e,id,b){if(e.button!==0)return;e.preventDefault();choices.ear=id;const ghost=new Image();ghost.src=jewelIcon(id);ghost.className='jewel-ghost';document.body.append(ghost);const move=ev=>{if(ev.pointerId!==e.pointerId)return;ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';};move(e);b.setPointerCapture(e.pointerId);const end=ev=>{if(ev.pointerId!==e.pointerId)return;b.removeEventListener('pointermove',move);b.removeEventListener('pointerup',end);b.removeEventListener('pointercancel',end);b.removeEventListener('lostpointercapture',end);ghost.remove();if(ev.type==='pointerup'){const r=canvas.getBoundingClientRect();if(ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom)placeJewel(point(ev),id);}choose('ear');};b.addEventListener('pointermove',move);b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('lostpointercapture',end);}
function renderJewels(p){const slots=new Map();for(const s of strokes)if(s.tool==='ear')slots.set(s.dabs[0].side,s);for(const [side,s] of slots){let e=G.earPose(p,side);if(e?.visible){e=G.earResolve(e,s.dabs[0]);drawJewel(ctx,e.x,e.y,e.scale*options.ear.radius[s.size-1],s.jewel,e.angle);}}}
function choose(t){tool=t;const cfg=settings[t];$('size').value=cfg.size;$('strength').value=cfg.strength;$('brightness').value=cfg.brightness;$('brightnessValue').textContent=cfg.brightness>0?'+'+cfg.brightness:cfg.brightness;$('sizeLabel').textContent=['קטן מאוד','קטן','בינוני','גדול','גדול מאוד'][cfg.size-1];$('brightnessWrap').hidden=t==='ear'||t==='tattoo';$('paletteLabel').hidden=$('colors').hidden=t==='tattoo';$('tattooWrap').hidden=t!=='tattoo';$('size').hidden=$('size').previousElementSibling.hidden=t==='tattoo';document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===t)));$('instruction').textContent=options[t].instruction;const isEar=t==='ear';$('paletteLabel').textContent=isEar?'בחרי עגילים':'בחירת צבע';$('colors').classList.toggle('jewels',isEar);$('strengthLabel').hidden=$('strength').hidden=isEar;const sizeText=isEar?'גודל עגיל ':t==='tattoo'?'גודל עיטור ':t==='pencil'?'עובי עיפרון ':t==='liner'?'עובי תוחם ':t==='lash'?'מלאות / גודל ':AUTO_TOOLS.has(t)?'גודל / כיסוי ':'גודל מברשת ';$('size').previousElementSibling.firstChild.textContent=sizeText;$('finishWrap').hidden=!finishOptions[t];$('finishes').replaceChildren();for(const [id,label] of finishOptions[t]||[]){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(finishes[t]===id));b.onclick=()=>{finishes[t]=id;if(t!=='hair')for(const s of strokes)if(s.tool===t)s.finish=id;choose(t);if(AUTO_TOOLS.has(t))autoApply(t,false);};$('finishes').append(b);}$('colors').replaceChildren();options[t].colors.forEach((c,i)=>{let b=document.createElement('button');b.type='button';b.style.setProperty('--swatch',c);b.title=isEar?jewelNames[i]:`${options[t].name} — צבע ${i+1}`;b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(i===choices[t]));if(isEar){const im=new Image();im.src=jewelIcon(i);im.alt='';b.append(im);b.onpointerdown=e=>dragJewel(e,i,b);}else if(['pearl','glitter','gold','rainbow'].includes(finishes[t]))b.classList.add('has-shimmer');b.onclick=()=>{choices[t]=i;if(t!=='ear'&&t!=='hair')recolor(t,options[t].colors[i]);choose(t);if(AUTO_TOOLS.has(t))autoApply(t);};$('colors').append(b);});tip(options[t].instruction);if(t==='hair'&&stream&&tracker)loadHair();}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{choose(b.dataset.tool);if(AUTO_TOOLS.has(b.dataset.tool))autoApply(b.dataset.tool,false);});choose(tool);
$('size').oninput=()=>{settings[tool].size=Number($('size').value);$('sizeLabel').textContent=['קטן מאוד','קטן','בינוני','גדול','גדול מאוד'][settings[tool].size-1];if(AUTO_TOOLS.has(tool))autoApply(tool,false);else if(tool==='tattoo')for(const s of strokes)if(s.tool==='tattoo')s.size=settings.tattoo.size;};
$('strength').oninput=()=>{settings[tool].strength=Number($('strength').value);for(const s of strokes)if(s.tool===tool)s.strength=settings[tool].strength;};
$('brightness').oninput=()=>{settings[tool].brightness=Number($('brightness').value);$('brightnessValue').textContent=Number($('brightness').value)>0?'+'+$('brightness').value:$('brightness').value;};
function applyTattoo(){strokes=strokes.filter(s=>s.tool!=='tattoo');strokes.push({tool:'tattoo',style:tattooStyle,zone:tattooZone,size:settings.tattoo.size,position:{...tattooPosition},color:options.tattoo.colors[0],strength:settings.tattoo.strength,dabs:[]});recalcDabs();buttons();}
for(const [id,name] of FaceArt.styles){const b=document.createElement('button');b.type='button';const im=new Image();im.src=FaceArt.preview(id);im.alt='';b.append(im,document.createTextNode(name));b.dataset.art=id;b.setAttribute('aria-pressed',String(id===tattooStyle));b.onclick=()=>{tattooStyle=id;document.querySelectorAll('[data-art]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.art===id)));applyTattoo();};$('tattooStyles').append(b);}
function updateTattooPosition(){
 for(const [key,id] of [['scale','tattooScale'],['x','tattooX'],['y','tattooY']]){
  $(id).value=tattooPosition[key];$(id+'Value').textContent=key==='scale'?tattooPosition[key]+'%':(tattooPosition[key]>0?'+':'')+tattooPosition[key];
 }
 for(const s of strokes)if(s.tool==='tattoo')s.position={...tattooPosition};
}
for(const [key,id] of [['scale','tattooScale'],['x','tattooX'],['y','tattooY']])$(id).oninput=()=>{tattooPosition[key]=Number($(id).value);updateTattooPosition();};
$('tattooReset').onclick=()=>{Object.assign(tattooPosition,{scale:100,x:0,y:0});updateTattooPosition();};
$('tattooZone').onchange=()=>{tattooZone=$('tattooZone').value;if(strokes.some(s=>s.tool==='tattoo'))applyTattoo();};
$('eraseTool').onclick=()=>{pendingAuto.delete(tool);strokes=strokes.filter(s=>s.tool!==tool);dabCount=strokes.filter(s=>!G.linePaths[s.tool]).reduce((n,s)=>n+s.dabs.length,0);buttons();};
function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const d=Math.min(devicePixelRatio||1,1.6,1280/Math.max(r.width,r.height)),w=Math.round(r.width*d),h=Math.round(r.height*d);if(canvas.width!==w||canvas.height!==h){canvas.width=layer.width=featherLayer.width=shineLayer.width=w;canvas.height=layer.height=featherLayer.height=shineLayer.height=h;if(raw&&video.videoWidth){rect=G.cover(w,h,video.videoWidth,video.videoHeight);pts=G.project(raw,rect);}}}
new ResizeObserver(resize).observe(canvas);resize();
function polygon(c,ids,p){if(!ids.length)return;c.moveTo(p[ids[0]].x,p[ids[0]].y);for(let i=1;i<ids.length;i++)c.lineTo(p[ids[i]].x,p[ids[i]].y);c.closePath();}
function mask(c,t,p){c.beginPath();if(t==='lip'){polygon(c,G.outer,p);polygon(c,G.inner,p);}else if(t==='shadow')G.shadowRings.forEach(ids=>polygon(c,ids,p));else if(t==='bronzer')G.bronzeRings.forEach(ids=>polygon(c,ids,p));else (p[540]?G.wideCheeks:G.cheeks).forEach(q=>polygon(c,q.ring,p));}
function hexRgb(h){let x=h.replace('#','');if(x.length===3)x=x.split('').map(v=>v+v).join('');let n=parseInt(x,16);return {r:(n>>16)&255,g:(n>>8)&255,b:n&255};}
function rgba(h,a){let c=hexRgb(h);return `rgba(${c.r},${c.g},${c.b},${a})`;}
const sprites=new Map();
function sprite(c,t){
 const key=c+t;if(sprites.has(key))return sprites.get(key);
 const s=document.createElement('canvas');s.width=s.height=128;const x=s.getContext('2d');
 if(c==='__rainbow__'){
  const lg=x.createLinearGradient(0,0,128,128);
  [['0','#ff5f8f'],['.18','#ff9d4d'],['.36','#ffe36a'],['.54','#66d98f'],['.72','#63c8ff'],['.88','#9b7cff'],['1','#ff7dc8']].forEach(([stop,col])=>lg.addColorStop(Number(stop),col));
  x.fillStyle=lg;x.fillRect(0,0,128,128);
  const mask=x.createRadialGradient(64,64,0,64,64,64);
  [[0,.85],[.20,.75],[.45,.42],[.68,.18],[.84,.05],[1,0]].forEach(([r,a])=>mask.addColorStop(r,`rgba(255,255,255,${a})`));
  x.globalCompositeOperation='destination-in';x.fillStyle=mask;x.fillRect(0,0,128,128);
  x.globalCompositeOperation='source-over';
  if(sprites.size>300)sprites.delete(sprites.keys().next().value);sprites.set(key,s);return s;
 }
 const g=x.createRadialGradient(64,64,0,64,64,64);
 // Smooth, continuous falloff to transparent. No constant-opacity outer ring.
 const stops=t==='bronzer'?[[0,.66],[.18,.58],[.36,.40],[.54,.20],[.72,.07],[.88,.012],[1,0]]:(t==='blush'||t==='hair')?[[0,.66],[.22,.56],[.45,.34],[.65,.15],[.82,.035],[1,0]]:t==='shadow'?[[0,.72],[.35,.52],[.65,.20],[.85,.035],[1,0]]:[[0,.85],[.45,.67],[.78,.22],[1,0]];
 for(const [r,a] of stops)g.addColorStop(r,rgba(c,a));x.fillStyle=g;x.fillRect(0,0,128,128);if(sprites.size>300)sprites.delete(sprites.keys().next().value);sprites.set(key,s);return s;
}
function featherMask(p,t){
 fx.clearRect(0,0,featherLayer.width,featherLayer.height);
 const rings=t==='lip'?[G.outer,G.inner]:t==='shadow'?G.shadowRings:(t==='bronzer'||t==='blush')?[G.faceOval]:(p[540]?G.wideCheeks:G.cheeks).map(q=>q.ring),w=G.scale(p);
 fx.save();fx.fillStyle='#fff';fx.strokeStyle='#fff';fx.lineJoin='round';fx.lineCap='round';
 if(t==='lip'){mask(fx,t,p);fx.fill('evenodd');}else for(const ids of rings){fx.beginPath();polygon(fx,ids,p);fx.fill();}
 // Erase along the border, from a broad low-opacity band to a fully transparent edge.
 // The same mask is applied once, after ALL brush dabs, so layering cannot sharpen the border.
 fx.globalCompositeOperation='destination-out';const n=16,smooth=x=>x*x*(3-2*x);
 for(const ids of rings){const vs=ids.map(i=>p[i]),xs=vs.map(q=>q.x),ys=vs.map(q=>q.y);const span=Math.min(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
 let f=t==='lip'?Math.max(.65,Math.min(w*.011,span*.16)):Math.max(1,Math.min(w*(t==='bronzer'?.045:t==='blush'?.085:.025),span*(t==='bronzer'?.15:t==='blush'?.36:.24)));
 fx.beginPath();polygon(fx,ids,p);for(let i=n;i>=1;i--){fx.lineWidth=2*f*i/n;fx.globalAlpha=1-smooth((i-1)/n)/smooth(i/n);fx.stroke();}}
 if((t==='blush'||t==='bronzer')&&p[540]){
   fx.globalAlpha=1;fx.globalCompositeOperation='destination-in';fx.beginPath();polygon(fx,G.faceOval,p);fx.fill();
   fx.globalCompositeOperation='destination-out';for(const ids of [...(t==='bronzer'?[]:[G.faceOval]),...G.eyeRings,...G.browRings,G.outer,...G.nostrilRings]){fx.beginPath();polygon(fx,ids,p);if(ids!==G.faceOval)fx.fill();const f=w*(t==='bronzer'?.018:.028);for(let i=n;i>=1;i--){fx.lineWidth=2*f*i/n;fx.globalAlpha=1-smooth((i-1)/n)/smooth(i/n);fx.stroke();}fx.globalAlpha=1;}
 }
 fx.restore();
}
function finishDab(c,s,d,p,q,r,i){const f=s.finish;if(!f||f==='matte'||f==='cream')return;const w=G.scale(p);if(f==='gloss'||f==='ombre'){const g=c.createRadialGradient(q.x,q.y-r*.23,0,q.x,q.y-r*.23,r*.75);g.addColorStop(0,f==='gloss'?'#fff2f550':'#fff2f52e');g.addColorStop(1,'#fff2f500');c.fillStyle=g;c.fillRect(q.x-r,q.y-r,r*2,r*2);return;}if(f==='pearl'){const g=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r*.92);g.addColorStop(0,'#fff3df42');g.addColorStop(1,'#fff3df00');c.fillStyle=g;c.fillRect(q.x-r,q.y-r,r*2,r*2);return;}for(let j=0;j<7;j++){const rand=k=>{const v=Math.sin((i+1)*127.1+(j+1)*311.7+k*74.7)*43758.5453;return v-Math.floor(v);};const weights=d.w.map((v,k)=>v*.80+rand(k)*.20),sum=weights.reduce((a,b)=>a+b,0),pos=G.resolve({ids:d.ids,w:weights.map(v=>v/sum)},p);if(G.dist(pos,q)>r*.88)continue;const sz=Math.max(.25,w*(.00065+rand(4)*.00145));c.fillStyle=f==='gold'?['#e5b45e','#ffdd9a','#fff7e0'][j%3]:f==='rainbow'?['#e6a1ca','#b8e8fa','#f1cc83','#bda9ef','#fff'][j%5]:['#fff4ed','#d9a7cf','#e6c6a0','#fff'][j%4];c.globalAlpha=(.20+s.strength*.08)*(.35+rand(3)*.65);c.save();c.translate(pos.x,pos.y);c.rotate(rand(5)*Math.PI);c.fillRect(-sz,-sz*.38,sz*2,sz*.76);if(rand(6)>.94){c.globalAlpha*=.7;c.fillStyle='#fff8ec';c.fillRect(-sz*.18,-sz*1.4,sz*.36,sz*2.8);}c.restore();}}

function renderFaceLight(p){
 if(!faceLightEnabled())return;
 const c=p[1],w=G.scale(p),fore=G.resolve({ids:[10,168],w:[.55,.45]},p),leftCheek=G.resolve({ids:[50,205,117],w:[.46,.30,.24]},p),rightCheek=G.resolve({ids:[280,425,346],w:[.46,.30,.24]},p),noseBridge=G.resolve({ids:[6,168],w:[.55,.45]},p),chin=G.resolve({ids:[17,152],w:[.52,.48]},p);
 sx.clearRect(0,0,shineLayer.width,shineLayer.height);sx.save();sx.beginPath();polygon(sx,G.faceOval,p);sx.clip();
 const glow=(x,y,rx,ry,a,col='255,242,232')=>{sx.save();sx.translate(x,y);sx.scale(Math.max(1,rx),Math.max(1,ry));const g=sx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.42,`rgba(${col},${a*.44})`);g.addColorStop(.78,`rgba(${col},${a*.12})`);g.addColorStop(1,`rgba(${col},0)`);sx.fillStyle=g;sx.fillRect(-1.2,-1.2,2.4,2.4);sx.restore();};
 glow(c.x,c.y-w*.02,w*.66,w*.82,.14,'255,241,230');
 glow(fore.x,fore.y,w*.33,w*.20,.16,'255,248,242');
 glow(leftCheek.x,leftCheek.y,w*.18,w*.11,.17,'255,235,228');
 glow(rightCheek.x,rightCheek.y,w*.18,w*.11,.17,'255,235,228');
 glow(noseBridge.x,noseBridge.y,w*.09,w*.26,.14,'255,245,238');
 glow(chin.x,chin.y,w*.14,w*.08,.11,'255,240,235');
 sx.restore();
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.82;ctx.drawImage(shineLayer,0,0);ctx.restore();
 ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.28;ctx.drawImage(shineLayer,0,0);ctx.restore();
}

function renderLip3D(p){
 const f=finishes.lip;if(f==='cream'||f==='glitter')return;
 const left=p[61],right=p[291],width=Math.max(1,G.dist(left,right));
 const angle=Math.atan2(right.y-left.y,right.x-left.x), lower=p[17],inside=p[14],top=p[0],innerTop=p[13];
 sx.clearRect(0,0,shineLayer.width,shineLayer.height);sx.save();
 function glint(a,b,opacity,rx){const h=Math.max(.6,G.dist(a,b));const center={x:a.x+(b.x-a.x)*.48,y:a.y+(b.y-a.y)*.48};sx.save();sx.translate(center.x,center.y);sx.rotate(angle);sx.scale(Math.max(1,width*rx),Math.max(.6,h*.34));const g=sx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(255,247,241,${opacity})`);g.addColorStop(.45,`rgba(255,247,241,${opacity*.48})`);g.addColorStop(1,'rgba(255,247,241,0)');sx.fillStyle=g;sx.fillRect(-1,-1,2,2);sx.restore();}
 const a=(f==='gloss'?.15:f==='pearl'?.08:.045)*(settings.lip.strength/5);
 glint(inside,lower,a,.32);glint(innerTop,top,a*.42,.20);sx.restore();
 sx.save();sx.globalCompositeOperation='destination-in';sx.drawImage(layer,0,0);sx.restore();ctx.save();ctx.globalCompositeOperation='screen';ctx.drawImage(shineLayer,0,0);ctx.restore();
}
function renderPaint(p,t){
 const ss=strokes.filter(s=>s.tool===t);if(!ss.length)return;
 lx.clearRect(0,0,layer.width,layer.height);lx.save();
 
 const w=G.scale(p);
 if(t==='lip'&&ss.some(s=>s.auto)){const s=ss.at(-1);lx.globalAlpha=.80;lx.fillStyle=strokeColor(s);lx.fillRect(0,0,layer.width,layer.height);}
 else for(const s of ss){const a=t==='bronzer'?.26+s.strength*.09:t==='blush'?.29+s.strength*.10:t==='shadow'?.22+s.strength*.08:.18+s.strength*.065;for(const d of s.dabs){const q=G.resolve(d,p),r=Math.max(1,d.r*w)*(t==='blush'?1.40:t==='bronzer'?1.45:1);lx.globalAlpha=a;let color=strokeColor(s);if(s.finish==='ombre'&&t==='lip'){const left=p[61],right=p[291],dx=right.x-left.x,dy=right.y-left.y,u=G.clamp(((q.x-left.x)*dx+(q.y-left.y)*dy)/Math.max(1,dx*dx+dy*dy),0,1),mix=.27*Math.sin(Math.PI*u),rgb=hexRgb(color);color='#'+[rgb.r,rgb.g,rgb.b].map(v=>Math.round(v+(255-v)*mix).toString(16).padStart(2,'0')).join('');}lx.drawImage(sprite(color,t),q.x-r,q.y-r,r*2,r*2);}}

 lx.restore();
 featherMask(p,t);lx.save();lx.globalCompositeOperation='destination-in';lx.drawImage(featherLayer,0,0);lx.restore();
 ctx.save();
 if(t==='bronzer'){// Warm tint retains skin texture; stronger visible pigment without blurring the camera.
 const brightness=settings[t].brightness,k=settings[t].strength/5;ctx.globalAlpha=.20+.25*k;ctx.globalCompositeOperation='soft-light';ctx.drawImage(layer,0,0);ctx.globalAlpha=(.10+.19*k)*(1-Math.max(0,brightness)/100);ctx.globalCompositeOperation='multiply';ctx.drawImage(layer,0,0);ctx.globalAlpha=.13+.18*k+Math.max(0,brightness)/100*.16;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0);}
 else if(t==='blush'){ctx.globalAlpha=.72;ctx.globalCompositeOperation='soft-light';ctx.drawImage(layer,0,0);ctx.globalAlpha=.20+.21*(settings[t].strength/5)+Math.max(0,settings[t].brightness)/100*.24;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0);}
 else if(t==='shadow'){ctx.globalAlpha=.47;ctx.globalCompositeOperation='multiply';ctx.drawImage(layer,0,0);ctx.globalAlpha=.34+Math.max(0,settings[t].brightness)/100*.42;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0);}
 else{const k=settings[t].strength/5,bright=settings[t].brightness;ctx.globalAlpha=.20+.62*k;ctx.globalCompositeOperation='color';ctx.drawImage(layer,0,0);ctx.globalAlpha=.06+.12*k;ctx.globalCompositeOperation='soft-light';ctx.drawImage(layer,0,0);ctx.globalAlpha=.035+.11*k+Math.max(0,bright)/100*.30;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0);}
 ctx.restore();
 if(ss.some(s=>t==='lip'?s.finish==='glitter':s.finish&&s.finish!=='cream'&&s.finish!=='matte')){sx.clearRect(0,0,shineLayer.width,shineLayer.height);sx.save();if(t==='lip'){mask(sx,t,p);sx.clip('evenodd');}let idx=0;for(const s of ss)for(const d of s.dabs){const q=G.resolve(d,p),r=Math.max(1,d.r*w);sx.globalAlpha=.65;finishDab(sx,s,d,p,q,r,idx++);}sx.restore();sx.save();sx.globalCompositeOperation='destination-in';sx.drawImage(featherLayer,0,0);sx.restore();if(t==='lip'){sx.save();sx.globalCompositeOperation='destination-in';sx.drawImage(layer,0,0);sx.restore();}ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=t==='lip'?.38:.86;ctx.drawImage(shineLayer,0,0);ctx.restore();}
 if(t==='lip')renderLip3D(p);
}
function renderLashes(p){
 const ss=strokes.filter(s=>s.tool==='lash');if(!ss.length)return;
 const top=p[10],chin=p[152],n=Math.max(1,G.dist(top,chin)),up={x:(top.x-chin.x)/n,y:(top.y-chin.y)/n};
 const styleMap={natural:{density:1,length:.72,fan:.70,thick:.95,alpha:.92,center:0},soft:{density:2,length:.88,fan:.82,thick:1.06,alpha:1,center:.05},full:{density:3,length:1.02,fan:.96,thick:1.18,alpha:1,center:.10},dramatic:{density:4,length:1.18,fan:1.08,thick:1.34,alpha:1,center:.16},doll:{density:3,length:1.12,fan:.72,thick:1.24,alpha:1,center:.28}};
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const s of ss){const style=styleMap[s.finish]||styleMap.soft;ctx.strokeStyle=strokeColor(s);ctx.globalAlpha=(.36+s.strength*.06)*style.alpha;
   for(const d of s.dabs){
     const ids=G.eyes[d.side],w=G.dist(p[ids[0]],p[ids.at(-1)]),a=G.linePosition(d,p,'lash',d.from),b=G.linePosition(d,p,'lash',d.to),mid=(d.from+d.to)/2;
     const outer=p[ids[0]],inner=p[ids.at(-1)],span=Math.max(1,G.dist(outer,inner)),out={x:(outer.x-inner.x)/span,y:(outer.y-inner.y)/span};
     const baseLen=w*(.060+s.size*.014)*style.length,curve=.18+style.fan*.10;
     ctx.lineWidth=Math.max(.6,w*(.0074+.0025*s.strength)*style.thick);
     ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
     const sampleCount=style.density+1;const samples=[];
     for(let j=0;j<sampleCount;j++){const k=d.from+(d.to-d.from)*(j/(sampleCount-1||1));if(k>=d.from&&k<=d.to)samples.push(k);}if(!samples.length)samples.push(mid);
     ctx.beginPath();
     for(const k of samples){
       const q=G.linePosition(d,p,'lash',k),edge=Math.abs(k-.5)*2,centerBoost=1-edge,segBoost=1-Math.abs((d.i/(ids.length-1||1))-.5)*.55;
       const len=baseLen*(.92+style.center*centerBoost+segBoost*.16);
       const lean=(.18*(1-d.i/(ids.length-1||1))*style.fan)+centerBoost*.06*(s.finish==='doll'?1:0);
       const c1x=q.x+up.x*len*.54+out.x*len*curve*.12, c1y=q.y+up.y*len*.54+out.y*len*curve*.12;
       const ex=q.x+(up.x+out.x*lean)*len, ey=q.y+(up.y+out.y*lean)*len;
       ctx.moveTo(q.x,q.y);ctx.quadraticCurveTo(c1x,c1y,ex,ey);
     }
     ctx.stroke();
     if(s.finish==='dramatic'||s.finish==='full'){ctx.globalAlpha*=.5;ctx.lineWidth*=.52;ctx.stroke();ctx.globalAlpha/=.5;ctx.lineWidth/=.52;}
   }
 }
 ctx.restore();
}
function renderLine(p,t){const ss=strokes.filter(s=>s.tool===t);if(!ss.length)return;lx.clearRect(0,0,layer.width,layer.height);const w=G.scale(p);lx.save();lx.lineCap='round';lx.lineJoin='round';for(const s of ss){const isP=t==='pencil';lx.strokeStyle=strokeColor(s);lx.globalAlpha=isP?(0.18+s.strength*.045):t==='liner'?(0.26+s.strength*.055):(.40+s.strength*.085);lx.lineWidth=Math.max(isP?0.44:0.55,w*(isP?0.0011:t==='liner'?0.00165:0.003)+w*s.size*(isP?0.00115:t==='liner'?0.00085:0.0014));lx.beginPath();for(const d of s.dabs){const a=G.linePosition(d,p,t,d.from),b=G.linePosition(d,p,t,d.to);lx.moveTo(a.x,a.y);lx.lineTo(b.x,b.y);}lx.stroke();if(isP){lx.globalAlpha*=.55;lx.lineWidth*=.52;lx.stroke();}}lx.restore();ctx.save();if(t==='pencil'){ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.38;ctx.drawImage(layer,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.14+Math.max(0,settings[t].brightness)/100*.16;ctx.drawImage(layer,0,0);}else{ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.72;ctx.drawImage(layer,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.62;ctx.drawImage(layer,0,0);}ctx.restore();}
function renderHair(p){const ss=strokes.filter(s=>s.tool==='hair');if(!ss.length||!hairData||performance.now()-hairStamp>500)return;const w=G.scale(p);lx.clearRect(0,0,layer.width,layer.height);lx.save();for(const s of ss){lx.globalAlpha=.25+s.strength*.09;for(const d of s.dabs){const q=G.hairResolve(d,p),r=Math.max(1,d.r*w);lx.drawImage(sprite(strokeColor(s),'hair'),q.x-r,q.y-r,r*2,r*2);}}lx.globalAlpha=1;lx.globalCompositeOperation='destination-in';lx.translate(canvas.width,0);lx.scale(-1,1);lx.imageSmoothingEnabled=true;lx.drawImage(hairMask,rect.x,rect.y,rect.w,rect.h);lx.restore();ctx.save();ctx.globalAlpha=.70;ctx.globalCompositeOperation='color';ctx.drawImage(layer,0,0);ctx.globalAlpha=.30+Math.max(0,settings.hair.brightness)/100*.42;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0);ctx.restore();}
function renderTattoos(p){const slots=new Map();for(const s of strokes)if(s.tool==='tattoo')slots.set(s.zone,s);for(const s of slots.values())FaceArt.draw(ctx,p,s.style,s.zone,strokeColor(s),s.strength,s.position);}
function guides(p){if(!$('guide').checked||active||strokes.some(s=>s.tool===tool))return;ctx.save();ctx.strokeStyle='#fff1f2cc';ctx.lineWidth=Math.max(1,G.scale(p)*.006);ctx.setLineDash([4,5]);if(tool==='ear'){for(let side=0;side<2;side++){let e=G.earPose(p,side);if(e?.visible){ctx.beginPath();ctx.arc(e.x,e.y,e.scale*.045,0,Math.PI*2);ctx.stroke();}}}else if(tool==='hair'||tool==='tattoo'){ctx.restore();return;}else if(tool==='lash'||tool==='liner'||tool==='pencil'){for(const ids of (G.linePaths[tool]||G.eyes)){ctx.beginPath();ids.forEach((i,j)=>j?ctx.lineTo(p[i].x,p[i].y):ctx.moveTo(p[i].x,p[i].y));if(tool==='liner')ctx.closePath();ctx.stroke();}}else{mask(ctx,tool,p);ctx.stroke();}ctx.restore();}
function drawCamera(){if(!stream||video.readyState<2||!video.videoWidth)return false;rect=G.cover(canvas.width,canvas.height,video.videoWidth,video.videoHeight);ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.translate(canvas.width,0);ctx.scale(-1,1);ctx.drawImage(video,rect.x,rect.y,rect.w,rect.h);ctx.restore();return true;}
let lastRenderError='';
function drawEffects(withGuide=true){if(!pts||performance.now()-faceTime>=400)return;try{renderFaceLight(pts);renderHair(pts);renderPaint(pts,'bronzer');renderPaint(pts,'blush');renderPaint(pts,'lip');renderPaint(pts,'shadow');renderLine(pts,'liner');renderLine(pts,'pencil');renderLashes(pts);renderJewels(pts);renderTattoos(pts);if(withGuide)guides(pts);lastRenderError='';}catch(e){const msg=String(e);if(msg!==lastRenderError){lastRenderError=msg;console.error('Makeup renderer',e);status('שגיאה באפקט האיפור. המצלמה ממשיכה לפעול.');} // Reset drawing state including any unbalanced save/clip.
 for(const c of [canvas,layer,featherLayer,shineLayer])c.width=c.width;drawCamera();}}
function compose(withGuide=true){if(drawCamera())drawEffects(withGuide);}
function updateFace(lm,t){if(!lm||lm.length<468){pts=raw=null;return;}const old=raw;raw=lm.map((q,i)=>{let p=old?.[i];if(!p)return q;let d=Math.hypot(q.x-p.x,q.y-p.y),k=d>.004?1:.88;return {x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,z:q.z};});rect=G.cover(canvas.width,canvas.height,video.videoWidth,video.videoHeight);pts=G.project(raw,rect);faceTime=t;}
function tick(t){requestAnimationFrame(tick);if(!stream||video.readyState<2)return;try{if(tracker&&video.currentTime!==lastVideo&&t-lastDetect>=32){lastVideo=video.currentTime;lastDetect=t;try{let r=tracker.detectForVideo(video,t);updateFace(r.faceLandmarks?.[0],t);}catch(e){console.warn(e);pts=raw=null;tracker.close();tracker=null;live('שגיאת מעקב');status('זיהוי הפנים הופסק. כבי והפעילי שוב את המצלמה.');}}if(tracker){let ready=!!pts&&t-faceTime<400;live(ready?'✦ פנים מזוהות':'מחפשים פנים…',ready);if(!ready)tip('הביטי במצלמה והישארי בתאורה טובה.');else {if(pendingAuto.size)flushAuto();if(!active)tip(options[tool].instruction);}}if(tool==='hair'||strokes.some(s=>s.tool==='hair'))updateHair(t);compose();buttons();}catch(e){console.error('Frame update',e);drawCamera();}}
requestAnimationFrame(tick);
async function start(){if(stream||busy)return;const run=++epoch;busy=true;buttons();live('פותחים מצלמה…');status('מבקשים הרשאת מצלמה.');try{if(!navigator.mediaDevices?.getUserMedia)throw Error('HTTPS required');const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960},height:{ideal:720},frameRate:{ideal:30}},audio:false});if(run!==epoch){s.getTracks().forEach(t=>t.stop());return;}stream=s;video.srcObject=s;await video.play();if(run!==epoch)return;$('welcome').hidden=true;live('טוענים זיהוי פנים…');tip('טוענים את המראה הקסומה…');status('מורידים את מודל זיהוי הפנים. התמונות נשארות במכשיר.');const {FaceLandmarker,FilesetResolver}=await import(CDN+'/vision_bundle.mjs');const files=await FilesetResolver.forVisionTasks(CDN+'/wasm');if(run!==epoch)return;const cfg={baseOptions:{modelAssetPath:MODEL,delegate:'GPU'},runningMode:'VIDEO',numFaces:1,minFaceDetectionConfidence:.5,minFacePresenceConfidence:.5,minTrackingConfidence:.5,outputFaceBlendshapes:false,outputFacialTransformationMatrixes:false};let m;try{m=await FaceLandmarker.createFromOptions(files,cfg);}catch(e){m=await FaceLandmarker.createFromOptions(files,{...cfg,baseOptions:{...cfg.baseOptions,delegate:'CPU'}});}if(run!==epoch){m.close();return;}tracker=m;if(tool==='hair')loadHair();lastDetect=-Infinity;lastVideo=-1;status('מסיבת הנסיכות מוכנה! איפור טבעי עם גוונים רכים, תאורת פנים אופציונלית, קעקועי פנים מפורטים ושמירה על מרקם העור והשפתיים.');live('מחפשים פנים…');}catch(e){console.error(e);if(run===epoch){stop();status('לא ניתן לפתוח את המצלמה או מודל הפנים. בדקי הרשאה, חיבור לאינטרנט ופתיחה ב־HTTPS או localhost.');}}finally{if(run===epoch){busy=false;buttons();}}}
function stop(){pendingAuto.clear();++epoch;hairSegmenter?.close();hairSegmenter=null;hairLoading=false;hairError=false;hairData=null;hairStamp=-Infinity;hairVideo=-1;busy=false;tracker?.close();tracker=null;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;pts=raw=null;strokes=[];dabCount=0;active=null;pointer=null;lastPoint=null;ctx.clearRect(0,0,canvas.width,canvas.height);$('welcome').hidden=false;live('מצלמה כבויה');tip(options[tool].instruction);buttons();}
$('start').onclick=$('startInside').onclick=start;$('stop').onclick=stop;
function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
function paint(q){if(!active||!pts||performance.now()-faceTime>=400)return;const width=G.scale(pts),r=options[active.tool].radius[active.size-1];let d;if(G.linePaths[active.tool]){const t=active.tool,hit=G.lineHit(q,pts,t,Math.max(9,width*Math.max(.045,r*1.6)));if(!hit){tip(options[t].instruction);return;}const added=G.lineCoverage(hit,pts,t,Math.max(2.5,width*(t==='lash'?.023:.012)+width*r*.45));if(!added.length)return;if(!active.dabs.length)strokes.push(active);active.dabs=G.mergeLineDabs(active.dabs,added);tip(`${options[t].name} · הצבע נצמד לפנים`);buttons();return;}if(dabCount>=MAX_DABS){tip('יש הרבה איפור — אפשר לבטל או לנקות.');return;}if(active.tool==='hair'){if(!hairSegmenter){loadHair();tip(hairError?'זיהוי השיער אינו זמין.':'טוענים זיהוי שיער…');return;}if(hairHit(q))d={...G.hairAnchor(q,pts),r};}else{d=G.anchor(q,pts,active.tool,active.tool==='lip'?width*.018:active.tool==='bronzer'?width*.025:0);if(d)d.r=r;}if(!d){tip(active.tool==='lip'?'האודם נצבע על השפתיים בלבד.':active.tool==='blush'?'מרחי סומק על הלחיים.':active.tool==='shadow'?'מרחי צללית בין הריסים לגבות.':options[active.tool].instruction);return;}if(!active.dabs.length)strokes.push(active);active.dabs.push(d);dabCount++;tip(`${options[active.tool].name} · הצבע נצמד לפנים`);buttons();}
canvas.addEventListener('pointerdown',e=>{if(pointer!==null||!pts||!stream||performance.now()-faceTime>=400)return;e.preventDefault();if(AUTO_TOOLS.has(tool)){autoApply(tool);return;}if(tool==='ear'){placeJewel(point(e),choices.ear);return;}if(tool==='tattoo'){applyTattoo();return;}pointer=e.pointerId;canvas.setPointerCapture(pointer);active={tool,finish:finishes[tool],color:options[tool].colors[choices[tool]],size:Number($('size').value),strength:Number($('strength').value),dabs:[]};lastPoint=point(e);paint(lastPoint);});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||!active)return;e.preventDefault();const q=point(e),old=lastPoint||q,width=pts?G.scale(pts):100,step=G.linePaths[active.tool]?Math.max(1,width*.006):Math.max(1.5,width*options[active.tool].radius[active.size-1]*.32),n=Math.min(160,Math.max(1,Math.ceil(G.dist(old,q)/step)));for(let i=1;i<=n;i++)paint({x:old.x+(q.x-old.x)*i/n,y:old.y+(q.y-old.y)*i/n});lastPoint=q;});
function finish(e){if(e.pointerId!==pointer)return;if(e.type==='pointerup'&&active)paint(point(e));pointer=null;active=null;lastPoint=null;buttons();}for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,finish);
$('undo').onclick=()=>{let s=strokes.pop();if(s&&!G.linePaths[s.tool])dabCount-=s.dabs.length;active=null;buttons();};$('clear').onclick=()=>{pendingAuto.clear();strokes=[];active=null;dabCount=0;buttons();tip(options[tool].instruction);};$('photo').onclick=()=>{if(!stream||!pts)return;compose(false);canvas.toBlob(b=>{if(!b)return;let u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=`makeup-ar-${Date.now()}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);status('התמונה נשמרה מקומית במכשיר.');},'image/png');};
window.addEventListener('pagehide',stop);buttons();
})();
