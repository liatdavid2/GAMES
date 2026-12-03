'use strict';
(()=>{
const $=id=>document.getElementById(id),canvas=$('mirror'),ctx=canvas.getContext('2d'),video=$('video'),G=MakeupGeometry;
const layer=document.createElement('canvas'),lx=layer.getContext('2d'),featherLayer=document.createElement('canvas'),fx=featherLayer.getContext('2d'),shineLayer=document.createElement('canvas'),sx=shineLayer.getContext('2d');
const CDN='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21',MODEL='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const options={bronzer:{colors:['#9b7b68','#8a6d5d','#b19078','#75584a','#c2a289','#a88774','#6b5448','#d4b39c'],name:'ברונזר',instruction:'מרחי ברונזר טבעי על הלחיים, המצח, צדדי האף וקו הלסת — עם קצוות רכים ומתפיידים מאוד.',radius:[.075,.108,.145,.188,.240]},liner:{colors:['#8d5b66','#7e4b58','#70414d','#985d69','#6b4540','#5f3a38','#8e4f48','#a5625d'],name:'תוחם שפתיים',instruction:'בחרי תוחם שפתיים כהה ועדין. הקו יופיע אוטומטית לאורך קו המתאר של השפתיים.',radius:[.004,.006,.0085,.012,.016]},pencil:{colors:['#2f2425','#58433a','#38354a','#594564','#33505c','#725344'],name:'עיפרון עיניים',instruction:'בחרי עיפרון עיניים טבעי, וקבעי את עובי הקו בעזרת המחוון.',radius:[.006,.009,.013,.018,.024]},hair:{colors:['#df7daa','#a883e7','#59bfd0','#dfa44d','#e47a45','#bf4f7b','#8fc9ea','#dbc8ef','#7edaa3','#ff7d7d','#b27a52','#ffffff','#6e5fd8','#ffc66c'],name:'פס בשיער',instruction:'בחרי אחד מתוך כמה צבעים לשיער וגררי אצבע על השיער בלבד.',radius:[.018,.028,.042,.060,.085]},ear:{colors:['#ffd38a','#f0a7cf','#e4e8ff','#b9a6f5','#8fe4e6','#ffce80','#f6b7cc','#a8dcff'],name:'עגילים',instruction:'בחרי עגיל וגררי אותו לאוזן, או געי ליד האוזן במסך.',radius:[.035,.045,.055,.065,.075]},lip:{colors:['#b96c7d','#ca8290','#d99ba6','#b77480','#c88d80','#ad758f','#a36678','#b7224b','#e9a6bd','#9e77d1','#e07b54','#bd3659','#f3c6d8'],instruction:'גררי אצבע על השפתיים כדי למרוח אודם נסיכותי ועדין.',name:'אודם',radius:[.012,.019,.027,.037,.049]},blush:{colors:['#df7893','#d9688a','#ee9baa','#e48e75','#cc76a0','#d995c5'],instruction:'מרחי סומק עדין בתנועות מעגליות על הלחיים.',name:'סומק',radius:[.042,.065,.090,.120,.150]},shadow:{colors:['#d38ba9','#b68acc','#c79b83','#dcb6ae','#a7a5d8','#ae7499','#c8b1db','#f7d58a','#8fbbdc','#6cbcaf','#e992ba','#b5a5eb','#9c7bb3','#f1e3ca'],instruction:'מרחי צללית מעל הריסים ועד מתחת לגבות.',name:'צלליות',radius:[.014,.022,.031,.042,.053]},lash:{colors:['#2d1f2f','#3d3043','#4f4157','#27416f','#4167a8','#24536e','#6d5071'],instruction:'בחרי צבע וסגנון ריסים — המסקרה תופיע אוטומטית על הריסים.',name:'מסקרה',radius:[.025,.032,.04,.05,.06]}};
options.tattoo={colors:['#9e2457','#b88442','#58405b','#b469b2','#e5c7a0','#354052','#d984a4'],name:'קעקועי פנים',instruction:'בחרי עיטור וגררי אותו על הפנים. גררי פינה לשינוי גודל.',radius:[.035,.045,.055,.065,.075]};
options.necklace={colors:Array(8).fill("#ffffff"),name:"שרשראות",instruction:"בחרי שרשרת והזיזי אותה על הצוואר. משכי פינה לשינוי גודל.",radius:[.035,.045,.055,.065,.075]};
options.none={colors:[],name:'ללא',instruction:'לא נבחר כלי. אפשר לצלם כמו שהוא או לבחור כלי אחר.',radius:[.01,.01,.01,.01,.01]};
let tool='lip',choices={necklace:0,none:0,lip:0,blush:0,shadow:0,lash:0,ear:0,bronzer:0,liner:0,pencil:0,hair:0,tattoo:0},stream=null,tracker=null,epoch=0,busy=false,pts=null,raw=null,faceTime=0,lastVideo=-1,lastDetect=-Infinity,lastTip='',strokes=[],active=null,pointer=null,lastPoint=null,rect=null;
const hairMask=document.createElement('canvas'),hm=hairMask.getContext('2d',{willReadFrequently:true});
let hairSegmenter=null,hairLoading=false,hairError=false,hairStamp=-Infinity,hairVideo=-1,hairData=null;
const HAIR_MODEL='https://storage.googleapis.com/mediapipe-models/image_segmenter/hair_segmenter/float32/latest/hair_segmenter.tflite';
async function loadHair(){if(hairSegmenter||hairLoading||hairError||!stream)return;hairLoading=true;const run=epoch;status('טוענים זיהוי שיער…');try{const {ImageSegmenter,FilesetResolver}=await import(CDN+'/vision_bundle.mjs');const files=await FilesetResolver.forVisionTasks(CDN+'/wasm');if(run!==epoch)return;const seg=await ImageSegmenter.createFromOptions(files,{baseOptions:{modelAssetPath:HAIR_MODEL,delegate:'CPU'},runningMode:'VIDEO',outputCategoryMask:false,outputConfidenceMasks:true});if(run!==epoch){seg.close();return;}hairSegmenter=seg;status('זיהוי שיער מוכן. צבעי פס על השיער.');}catch(e){if(run===epoch){hairError=true;status('זיהוי שיער לא נטען. שאר כלי האיפור זמינים. נסי להפעיל מחדש את המצלמה.');}}finally{if(run===epoch)hairLoading=false;}}
function updateHair(t){if(!hairSegmenter||!pts||video.currentTime===hairVideo||t-hairStamp<135)return;hairVideo=video.currentTime;try{hairSegmenter.segmentForVideo(video,t,result=>{const m=result.confidenceMasks?.[1];if(!m)return;const a=m.getAsFloat32Array(),w=m.width,h=m.height;hairMask.width=w;hairMask.height=h;const im=hm.createImageData(w,h);for(let i=0;i<a.length;i++){let v=G.clamp((a[i]-.35)/.55,0,1);im.data[i*4+3]=Math.round(255*v*v*(3-2*v));}hm.putImageData(im,0,0);hairData=im;hairStamp=t;});}catch(e){hairStamp=-Infinity;hairData=null;hairError=true;hairSegmenter?.close();hairSegmenter=null;status('זיהוי השיער הופסק. שאר כלי האיפור פועלים.');}}
function hairHit(q){if(!hairData||!rect||performance.now()-hairStamp>500)return false;const x=Math.floor((1-(q.x-rect.x)/rect.w)*hairData.width),y=Math.floor((q.y-rect.y)/rect.h*hairData.height);return x>=0&&y>=0&&x<hairData.width&&y<hairData.height&&hairData.data[(y*hairData.width+x)*4+3]>90;}
const finishOptions={lip:[['cream','קרמי'],['gloss','גלוס'],['pearl','פנינה'],['glitter','נצנצים'],['ombre','אומברה']],shadow:[['matte','מט'],['pearl','פנינה'],['glitter','נצנצים'],['gold','זהב נוצץ'],['rainbow','קשת מנצנצת']],lash:[['natural','טבעי'],['soft','מלא עדין'],['full','מלא'],['dramatic','דרמטי'],['doll','בובתית']],hair:[['solid','רגיל'],['rainbow','קשת בענן']]};const finishes={lip:'gloss',shadow:'glitter',lash:'soft',hair:'solid'};
const jewels=[["mickey","מיקי מאוס",0.085,0.5],["minnie","מיני מאוס",0.09,0.5],["snowflake","אלזה · פתית קרח",0.085,0.5],["mermaid","אריאל · זנב בת ים",0.125,0.12],["rose","בל · ורד",0.086,0.5],["sun","רפונזל · שמש",0.09,0.5],["slipper","סינדרלה · נעל קריסטל",0.082,0.5],["stitch","סטיץ׳",0.088,0.5],["rumi","רומי · K-pop",0.105,0.42],["butterfly","פרפר יהלומים",0.085,0.5],["heart","לב יהלומים",0.082,0.5],["bow","פפיון ופנינה",0.12,0.27],["diamond","יהלום צמוד",0.065,0.5],["pearl","יהלום ופנינה",0.15,0.13],["gold-bow","פפיון זהב ופנינה",0.12,0.24],["gold-flower","פרח זהב ופנינה",0.14,0.14],["gold-heart","לב זהב ופנינה",0.13,0.25],["gold-crown","כתר זהב ופנינה",0.14,0.22],["teardrop","טיפות יהלום",0.16,0.13]];
const jewelNames=jewels.map(j=>j[1]);options.ear.colors=jewels.map(()=> '#ddd6cc');options.ear.instruction='בחרי עגילים וגררי כל מסגרת למיקום הרצוי. גררי פינה לשינוי הגודל.';
const jewelImages=[]; // Earrings removed in V29.
const settings=Object.fromEntries(Object.keys(options).map(t=>[t,{size:3,strength:3,brightness:0}]));
settings.bronzer.strength=4;
settings.blush.strength=4;settings.hair.size=5;settings.hair.strength=5;options.hair.instruction='בחרי צבע וגררי על השיער עם מברשת רחבה, או בחרי קשת בענן לצביעה של כל השיער.';
settings.bronzer.brightness=0;
settings.liner.brightness=16;
let tattooStyle='fairy',tattooZone='full';
const tattooPosition={scale:100,x:0,y:0};
let tattooEditing=true,tattooDrag=null;
let earEditing=true,earDrag=null;
let necklaceEditing=true,necklaceDrag=null;
const necklaceNames=["לב ופנינים","פפיון זהב","כוכבי כסף","פרחי פנינה","כתר סגול","פרפר לילך","קריסטל ורוד","קשת יהלומים"];
const necklaceImages=necklaceNames.map((_,i)=>{const im=new Image();im.src=`assets/necklaces/${i}.png`;return im;});
function tuneColor(color,b){const rgb=hexRgb(color),v=Number(b)||0,k=Math.abs(v)/100;return '#'+[rgb.r,rgb.g,rgb.b].map(x=>Math.round(v>=0?x+(255-x)*k:x*(1-k)).toString(16).padStart(2,'0')).join('');}
function strokeColor(s){if(s.tool==='hair'&&s.finish==='rainbow')return '__rainbow__';return tuneColor(s.color,settings[s.tool].brightness);}
function recolor(t,c){for(const s of strokes)if(s.tool===t)s.color=c;}
const MAX_DABS=1800;let dabCount=0;
function status(s){const el=$('status');el.textContent=s;el.hidden=!/לא ניתן|שגיא|הופסק|לא נטען|נשמרה/.test(s);}
function tip(s){if(lastTip!==s){$('tip').textContent=s;lastTip=s;}}
function live(s,ready=false){$('live').textContent=s;$('live').classList.toggle('ready',ready);}
function buttons(){const has=!!stream&&video.readyState>=2;$('photoTop').disabled=$('shutter').disabled=$('mobileSave').disabled=!has;$('undo').disabled=!history.length;$('clear').disabled=!strokes.length&&!pendingAuto.size&&!armed.size;$('stop').hidden=!stream&&!busy;$('start').hidden=!!stream&&!busy;$('start').disabled=busy;$('start').textContent=busy?'פותחים מצלמה…':'📷 הפעלת מצלמה';}
const AUTO_TOOLS=new Set(['lip','blush','shadow','liner','pencil','lash']);
const pendingAuto=new Set(),armed=new Set(),history=[];
function remember(){history.push(JSON.parse(JSON.stringify({strokes,choices,settings,finishes,armed:[...armed],pending:[...pendingAuto],tattooStyle,tattooZone,tattooPosition})));if(history.length>35)history.shift();}
function syncSelection(){const picked=armed.has(tool);const none=document.querySelector('#colors .no-choice');if(none)none.setAttribute('aria-pressed',String(!picked));document.querySelectorAll('#colors [data-color]').forEach(b=>b.setAttribute('aria-pressed',String(picked&&Number(b.dataset.color)===choices[tool])));document.querySelectorAll('[data-art]').forEach(b=>b.setAttribute('aria-pressed',String(armed.has('tattoo')&&b.dataset.art===tattooStyle)));const noArt=document.querySelector('#tattooStyles .no-choice');if(noArt)noArt.setAttribute('aria-pressed',String(!armed.has('tattoo')));}
function removeOne(t){remember();pendingAuto.delete(t);armed.delete(t);strokes=strokes.filter(s=>s.tool!==t);active=null;pointer=null;tattooDrag=null;earDrag=null;if(t==='ear')setEarEditing(false);if(t==='necklace')setNecklaceEditing(false);if(t==='tattoo')setTattooEditing(false);recalcDabs();syncSelection();buttons();}
function noneButton(t){const b=document.createElement('button');b.type='button';b.className='no-choice';b.title='ללא '+options[t].name;b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(!armed.has(t)));b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/></svg>';b.onclick=()=>removeOne(t);return b;}

function recalcDabs(){dabCount=strokes.filter(s=>!G.linePaths[s.tool]).reduce((n,s)=>n+s.dabs.length,0);}
function autoApply(t){if(!AUTO_TOOLS.has(t))return;armed.add(t);pendingAuto.add(t);if(stream&&pts&&performance.now()-faceTime<400)flushAuto();}
function createAutoStroke(t,p){
 const cfg=settings[t],base=options[t].radius[cfg.size-1],w=G.scale(p);let dabs=[];
 if(G.linePaths[t]){for(const [side,ids] of G.linePaths[t].entries())for(let i=0;i<ids.length-(t==='liner'?0:1);i++)dabs.push({side,i,from:0,to:1});}
 else if(t==='blush'){dabs=G.cheeks.flatMap(c=>[{ids:[c.center,c.ring[0]],w:[.78,.22],r:base*1.38},{ids:[c.center,c.ring[1]],w:[.62,.38],r:base*.95}]);}
 else if(t==='bronzer'){dabs=[{ids:[50],w:[1],r:base}];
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
function jewelDimensions(r,id){const im=jewelImages[id],j=jewels[id];if(!im?.complete||!im.naturalWidth||!j)return null;const h=r/.055*j[2];return {h,w:h*im.naturalWidth/im.naturalHeight,anchor:j[3]};}
function drawJewel(c,x,y,r,id,angle=0){const im=jewelImages[id],j=jewels[id],dim=jewelDimensions(r,id);if(!dim)return;const {h,w}=dim;c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=1;c.drawImage(im,-w/2,-h*j[3],w,h);c.restore();}
function jewelIcon(id){return jewelImages[id]?.src||'';}
// A selection creates both earrings even before the first tracked face arrives.
function selectJewel(id){
 if(!jewels[id])return;
 remember();armed.add('ear');choices.ear=id;setEarEditing(true);
 const offsets=new Map(strokes.filter(s=>s.tool==='ear').map(s=>[s.dabs[0].side,s]));
 strokes=strokes.filter(s=>s.tool!=='ear');
 for(const side of [0,1]){const old=offsets.get(side),d=old?.dabs[0];strokes.push({tool:'ear',jewel:id,size:old?.size||settings.ear.size,zoom:old?.zoom||1,dabs:[{side,u:d?.u||0,v:d?.v||0}]});}
 recalcDabs();syncSelection();buttons();
}
// Each earring has a face-relative position and independent proportional zoom.
function earFrames(p){
 const d=canvas.width/Math.max(1,canvas.getBoundingClientRect().width),out=[];
 for(const s of strokes){if(s.tool!=='ear')continue;const base=G.earPose(p,s.dabs[0].side);if(!base?.visible)continue;
  const e=G.earResolve(base,s.dabs[0]),dim=jewelDimensions(e.scale*options.ear.radius[s.size-1]*(s.zoom||1),s.jewel);if(!dim)continue;
  const {w,h,anchor}=dim,cy=h*(.5-anchor),hw=Math.max(w/2+5*d,25*d),hh=Math.max(h/2+5*d,25*d);
  const local=[{x:-hw,y:cy-hh},{x:hw,y:cy-hh},{x:hw,y:cy+hh},{x:-hw,y:cy+hh}];
  const map=q=>({x:e.x+q.x*e.right.x+q.y*e.down.x,y:e.y+q.x*e.right.y+q.y*e.down.y});
  out.push({s,base,e,dim,local,corners:local.map(map),hw,hh,cy,d});
 }return out;
}
function renderJewels(p){for(const f of earFrames(p)){const {s,e}=f;drawJewel(ctx,e.x,e.y,e.scale*options.ear.radius[s.size-1]*(s.zoom||1),s.jewel,e.angle);}}
function setEarEditing(v){earEditing=v;earDrag=null;}
function drawEarFrames(){if(tool!=='ear'||!earEditing||!armed.has('ear'))return;
 for(const f of earFrames(pts)){const d=f.d;ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.beginPath();f.corners.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();ctx.strokeStyle='#321346';ctx.lineWidth=4*d;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.5*d;ctx.stroke();for(const q of f.corners){ctx.beginPath();ctx.arc(q.x,q.y,6*d,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#ce53ff';ctx.lineWidth=2*d;ctx.stroke();}ctx.restore();}
}
function earLocal(q,e){const dx=q.x-e.x,dy=q.y-e.y;return {x:(dx*e.right.x+dy*e.right.y)/e.scale,y:(dx*e.down.x+dy*e.down.y)/e.scale};}
function beginEarDrag(ev){if(earDrag||!pts)return;const q=point(ev);let best=null;
 for(const f of earFrames(pts)){const near=f.corners.map(c=>G.dist(c,q)),i=near.indexOf(Math.min(...near)),v=earLocal(q,f.e),x=v.x*f.e.scale,y=v.y*f.e.scale,inside=Math.abs(x)<=f.hw&&Math.abs(y-f.cy)<=f.hh;
  // A generous corner target, but leave the middle free to drag the earring.
  const corner=near[i]<=15*f.d?i:-1;if(corner<0&&!inside)continue;const score=corner>=0?near[i]:G.dist(q,f.e)+20*f.d;if(!best||score<best.score)best={f,corner,score};
 }
 if(!best)return;const {f,corner}=best;if(!earEditing){setEarEditing(true);return;}
 remember();const dab=f.s.dabs[0],start=earLocal(q,f.base),zoom=f.s.zoom||1;
 // Use the actual touch point as resize vector to avoid a jump on pointerdown.
 const center={x:dab.u||0,y:dab.v||0},v={x:start.x-center.x,y:start.y-center.y};
 earDrag={id:ev.pointerId,side:dab.side,corner,start,center,v,zoom};canvas.setPointerCapture(ev.pointerId);buttons();
}
function moveEarDrag(ev){const g=earDrag;if(!g||ev.pointerId!==g.id||!pts||tool!=='ear'||performance.now()-faceTime>=400)return;const s=strokes.find(s=>s.tool==='ear'&&s.dabs[0].side===g.side),base=G.earPose(pts,g.side);if(!s||!base?.visible)return;ev.preventDefault();const q=earLocal(point(ev),base),dab=s.dabs[0];
 if(g.corner<0){dab.u=G.clamp(g.center.x+q.x-g.start.x,-.65,.65);dab.v=G.clamp(g.center.y+q.y-g.start.y,-.65,.65);}
 else{const len2=g.v.x*g.v.x+g.v.y*g.v.y;if(len2>1e-8){const projection=((q.x-g.start.x)*g.v.x+(q.y-g.start.y)*g.v.y)/len2;s.zoom=G.clamp(g.zoom*(1+projection),.35,3);}}
}
function currentNecklace(){return strokes.find(s=>s.tool==='necklace');}
function setNecklaceEditing(v){necklaceEditing=v;necklaceDrag=null;$('necklaceEdit').textContent=v?'סיום עריכה':'עריכת מיקום וגודל';}
function selectNecklace(i){if(!necklaceImages[i])return;remember();const old=currentNecklace();strokes=strokes.filter(s=>s.tool!=='necklace');strokes.push({tool:'necklace',jewel:i,u:old?.u||0,v:old?.v||0,zoom:old?.zoom||1,dabs:[]});choices.necklace=i;armed.add('necklace');setNecklaceEditing(true);recalcDabs();syncSelection();buttons();}
function neckBase(p){const a=p?.[10],b=p?.[152],l=p?.[234],r=p?.[454];if(!a||!b||!l||!r)return null;const n=G.dist(a,b),w=G.dist(l,r);if(n<10||w<10)return null;const down={x:(b.x-a.x)/n,y:(b.y-a.y)/n},right={x:down.y,y:-down.x};return {x:b.x+down.x*w*.30,y:b.y+down.y*w*.30,down,right,scale:w,angle:Math.atan2(-down.x,down.y)};}
function neckFrame(p){const s=currentNecklace(),base=neckBase(p);if(!s||!base)return null;const im=necklaceImages[s.jewel];if(!im?.complete||!im.naturalWidth)return null;const w=base.scale*.79*(s.zoom||1),h=w*im.naturalHeight/im.naturalWidth,x=base.x+base.scale*(base.right.x*s.u+base.down.x*s.v),y=base.y+base.scale*(base.right.y*s.u+base.down.y*s.v);const d=canvas.width/Math.max(1,canvas.getBoundingClientRect().width),hw=w/2+5*d,hh=h/2+5*d;const local=[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]];return {s,base,im,w,h,x,y,d,hw,hh,corners:local.map(([u,v])=>({x:x+base.right.x*u+base.down.x*v,y:y+base.right.y*u+base.down.y*v}))};}
function renderNecklace(p){const f=neckFrame(p);if(!f)return;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.base.angle);ctx.globalAlpha=1;ctx.drawImage(f.im,-f.w/2,-f.h/2,f.w,f.h);ctx.restore();}
function drawNecklaceFrame(){if(tool!=='necklace'||!necklaceEditing)return;const f=neckFrame(pts);if(!f)return;ctx.save();ctx.beginPath();f.corners.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();ctx.strokeStyle='#321346';ctx.lineWidth=4*f.d;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.5*f.d;ctx.stroke();for(const q of f.corners){ctx.beginPath();ctx.arc(q.x,q.y,6*f.d,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#ce53ff';ctx.lineWidth=2*f.d;ctx.stroke();}ctx.restore();}
function beginNecklaceDrag(e){const f=neckFrame(pts);if(!f)return;const q=point(e),dist=f.corners.map(c=>G.dist(c,q)),near=Math.min(...dist),loc=earLocal(q,f.base),dx=loc.x-f.s.u,dy=loc.y-f.s.v,corner=near<=17*f.d;if(!corner&&(Math.abs(dx*f.base.scale)>f.hw||Math.abs(dy*f.base.scale)>f.hh))return;if(!necklaceEditing){setNecklaceEditing(true);return;}remember();necklaceDrag={id:e.pointerId,start:loc,u:f.s.u,v:f.s.v,zoom:f.s.zoom||1,corner,dx,dy};canvas.setPointerCapture(e.pointerId);}
function moveNecklaceDrag(e){const g=necklaceDrag,s=currentNecklace(),base=neckBase(pts);if(!g||g.id!==e.pointerId||!s||!base||tool!=='necklace'||performance.now()-faceTime>=400)return;e.preventDefault();const q=earLocal(point(e),base);if(g.corner){const den=g.dx*g.dx+g.dy*g.dy;if(den>.00001)s.zoom=G.clamp(g.zoom*((q.x-g.u)*g.dx+(q.y-g.v)*g.dy)/den,.35,2.2);}else{s.u=G.clamp(g.u+q.x-g.start.x,-1.6,1.6);s.v=G.clamp(g.v+q.y-g.start.y,-1,1.7);}}
$('necklaceEdit').onclick=()=>setNecklaceEditing(!necklaceEditing);
$('necklaceReset').onclick=()=>{const s=currentNecklace();if(!s)return;remember();Object.assign(s,{u:0,v:0,zoom:1});setNecklaceEditing(true);buttons();};

function choose(t){if(!(t in options)||t==='ear'||t==='bronzer')t='none';if(t!==tool){tattooDrag=null;earDrag=null;if(t==='tattoo')setTattooEditing(true);if(t==='ear')setEarEditing(true);if(t==='necklace')setNecklaceEditing(true);necklaceDrag=null;}tool=t;$('necklaceWrap').hidden=t!=='necklace';document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===t)));if(t==='none'){$('instruction').textContent=options.none.instruction;$('finishWrap').hidden=true;$('tattooWrap').hidden=true;$('paletteLabel').hidden=true;$('colors').hidden=true;$('strengthLabel').hidden=$('strength').hidden=true;$('size').hidden=$('size').previousElementSibling.hidden=true;$('brightnessWrap').hidden=true;tip(options.none.instruction);return;}const cfg=settings[t];$('size').value=cfg.size;$('strength').value=cfg.strength;$('brightness').value=cfg.brightness;$('brightnessValue').textContent=cfg.brightness>0?'+'+cfg.brightness:cfg.brightness;$('sizeLabel').textContent=['קטן מאוד','קטן','בינוני','גדול','גדול מאוד'][cfg.size-1];$('brightnessWrap').hidden=t==='necklace'||t==='ear'||t==='tattoo'||t==='hair';$('paletteLabel').hidden=$('colors').hidden=t==='tattoo';$('tattooWrap').hidden=t!=='tattoo';$('size').hidden=$('size').previousElementSibling.hidden=t==='necklace'||t==='tattoo'||t==='hair'||t==='ear';$('instruction').textContent=options[t].instruction;const isEar=t==='ear',isNeck=t==='necklace';$('paletteLabel').textContent=isNeck?'בחרי שרשרת':isEar?'בחרי עגילים':'בחירת צבע';$('colors').classList.toggle('jewels',isEar||isNeck);$('colors').classList.toggle('necklaces',isNeck);$('strengthLabel').hidden=$('strength').hidden=isEar||isNeck||t==='hair';const sizeText=isEar?'גודל עגיל ':t==='tattoo'?'גודל עיטור ':t==='pencil'?'עובי עיפרון ':t==='liner'?'עובי תוחם ':t==='lash'?'מלאות / גודל ':AUTO_TOOLS.has(t)?'גודל / כיסוי ':'גודל מברשת ';$('size').previousElementSibling.firstChild.textContent=sizeText;$('finishWrap').hidden=!finishOptions[t];$('finishes').replaceChildren();for(const [id,label] of finishOptions[t]||[]){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(finishes[t]===id));b.onclick=()=>{remember();finishes[t]=id;if(t==='hair'){if(id==='rainbow'){armed.add(t);strokes=strokes.filter(s=>s.tool!=='hair');strokes.push({tool:'hair',finish:'rainbow',whole:true,color:'#ffffff',size:5,strength:5,dabs:[]});recalcDabs();loadHair();}else{strokes=strokes.filter(s=>s.tool!=='hair'||!s.whole);recalcDabs();}}if(t!=='hair')for(const s of strokes)if(s.tool===t)s.finish=id;choose(t);if(AUTO_TOOLS.has(t)&&armed.has(t))autoApply(t,false);buttons();};$('finishes').append(b);}$('colors').replaceChildren(noneButton(t));(options[t].colors||[]).forEach((c,i)=>{let b=document.createElement('button');b.type='button';b.style.setProperty('--swatch',c);b.title=isNeck?necklaceNames[i]:isEar?jewelNames[i]:`${options[t].name} — צבע ${i+1}`;b.setAttribute('aria-label',b.title);b.dataset.color=i;b.setAttribute('aria-pressed',String(armed.has(t)&&i===choices[t]));if(isEar||isNeck){const im=new Image();im.src=isNeck?necklaceImages[i].src:jewelIcon(i);im.alt='';b.append(im,document.createTextNode(isNeck?necklaceNames[i]:jewelNames[i]));}else if(['pearl','glitter','gold','rainbow'].includes(finishes[t]))b.classList.add('has-shimmer');b.onclick=()=>{if(isNeck){selectNecklace(i);return;}if(isEar){selectJewel(i);return;}remember();armed.add(t);choices[t]=i;if(t==='hair')finishes.hair='solid';if(t!=='ear'&&t!=='hair')recolor(t,options[t].colors[i]);choose(t);if(AUTO_TOOLS.has(t))autoApply(t);buttons();};$('colors').append(b);});tip(options[t].instruction);if(t==='hair'&&stream&&tracker)loadHair();}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>choose(b.dataset.tool));choose(tool);
$('size').oninput=()=>{if(tool==='none')return;settings[tool].size=Number($('size').value);$('sizeLabel').textContent=['קטן מאוד','קטן','בינוני','גדול','גדול מאוד'][settings[tool].size-1];if(AUTO_TOOLS.has(tool)&&armed.has(tool))autoApply(tool,false);else if(tool==='tattoo'||tool==='ear')for(const s of strokes)if(s.tool===tool)s.size=settings[tool].size;};
$('strength').oninput=()=>{if(tool==='none')return;settings[tool].strength=Number($('strength').value);for(const s of strokes)if(s.tool===tool)s.strength=settings[tool].strength;};
$('brightness').oninput=()=>{if(tool==='none')return;settings[tool].brightness=Number($('brightness').value);$('brightnessValue').textContent=Number($('brightness').value)>0?'+'+$('brightness').value:$('brightness').value;};
function applyTattoo(){armed.add('tattoo');tattooDrag=null;setTattooEditing(true);strokes=strokes.filter(s=>s.tool!=='tattoo');strokes.push({tool:'tattoo',style:tattooStyle,zone:tattooZone,size:settings.tattoo.size,position:{...tattooPosition},color:options.tattoo.colors[0],strength:settings.tattoo.strength,dabs:[]});recalcDabs();buttons();}
$('tattooStyles').append(noneButton('tattoo'));for(const [id,name] of FaceArt.styles){const b=document.createElement('button');b.type='button';const im=new Image();im.src=FaceArt.preview(id);im.alt='';b.append(im,document.createTextNode(name));b.dataset.art=id;b.setAttribute('aria-pressed','false');b.onclick=()=>{remember();tattooStyle=id;applyTattoo();syncSelection();};$('tattooStyles').append(b);}
function updateTattooPosition(){for(const s of strokes)if(s.tool==='tattoo')s.position={...tattooPosition};}
function setTattooEditing(v){tattooEditing=v;$('tattooEdit').textContent=v?'סיום עריכה':'עריכת מיקום וגודל';if(!v)tattooDrag=null;}
$('tattooEdit').onclick=()=>setTattooEditing(!tattooEditing);
$('tattooReset').onclick=()=>{if(currentTattoo())remember();tattooDrag=null;Object.assign(tattooPosition,{scale:100,x:0,y:0});updateTattooPosition();setTattooEditing(true);};
function currentTattoo(){return strokes.find(s=>s.tool==='tattoo');}
function tattooFrame(){const s=currentTattoo();return pts&&s?FaceArt.frame(pts,s):null;}
function drawTattooFrame(){if(tool!=='tattoo'||!tattooEditing)return;const f=tattooFrame();if(!f)return;const d=canvas.width/Math.max(1,canvas.getBoundingClientRect().width);ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.lineJoin='round';ctx.beginPath();f.corners.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();ctx.strokeStyle='#42264d';ctx.lineWidth=4*d;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.8*d;ctx.stroke();for(const q of f.corners){ctx.fillStyle='#fff';ctx.strokeStyle='#8b4d9d';ctx.lineWidth=2*d;ctx.beginPath();ctx.arc(q.x,q.y,7*d,0,Math.PI*2);ctx.fill();ctx.stroke();}ctx.restore();}
function beginTattooDrag(e){if(!currentTattoo())return;const f=tattooFrame();if(!f)return;const q=point(e),d=canvas.width/Math.max(1,canvas.getBoundingClientRect().width),local=FaceArt.inverse(f.a,q);let corner=-1,near=23*d;for(const [i,c] of f.corners.entries()){const dist=G.dist(c,q);if(dist<near){near=dist;corner=i;}}const inside=local.x>=f.b.x0&&local.x<=f.b.x1&&local.y>=f.b.y0&&local.y<=f.b.y1;if(corner<0&&!inside)return;remember();setTattooEditing(true);const base=FaceArt.placement(pts,currentTattoo().style,{});const start=FaceArt.inverse(base,q);tattooDrag={id:e.pointerId,start,pos:{...tattooPosition},corner,anchor:corner>=0?f.local[(corner+2)%4]:null,vector:corner>=0?{x:f.local[corner].x-f.local[(corner+2)%4].x,y:f.local[corner].y-f.local[(corner+2)%4].y}:null};canvas.setPointerCapture(e.pointerId);}
function moveTattooDrag(e){const g=tattooDrag,s=currentTattoo();if(!g||e.pointerId!==g.id||!pts||!s||tool!=='tattoo')return;e.preventDefault();const a=FaceArt.placement(pts,s.style,{});if(!a)return;const q=FaceArt.inverse(a,point(e)),dx=q.x-g.start.x,dy=q.y-g.start.y,units=Math.hypot(a.ax,a.ay)*100/a.span;let x=g.pos.x,y=g.pos.y,scale=g.pos.scale;if(g.corner>=0){const v=g.vector,delta=(dx*v.x+dy*v.y)/(v.x*v.x+v.y*v.y);scale=G.clamp(g.pos.scale+delta*100,35,180);const change=(g.pos.scale-scale)/100;x+=change*(g.anchor.x-a.xm)*units;y+=change*(g.anchor.y-a.ey)*units;}else{x+=dx*units;y+=dy*units;}Object.assign(tattooPosition,{x:G.clamp(x,-110,110),y:G.clamp(y,-110,80),scale});updateTattooPosition();}
$('tattooZone').onchange=()=>{if(currentTattoo())remember();tattooZone=$('tattooZone').value;if(strokes.some(s=>s.tool==='tattoo'))applyTattoo();};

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
 let f=t==='lip'?Math.max(.65,Math.min(w*.011,span*.16)):Math.max(1,Math.min(w*(t==='bronzer'?.065:t==='blush'?.085:.025),span*(t==='bronzer'?.24:t==='blush'?.36:.24)));
 fx.beginPath();polygon(fx,ids,p);for(let i=n;i>=1;i--){fx.lineWidth=2*f*i/n;fx.globalAlpha=1-smooth((i-1)/n)/smooth(i/n);fx.stroke();}}
 if((t==='blush'||t==='bronzer')&&p[540]){
   fx.globalAlpha=1;fx.globalCompositeOperation='destination-in';fx.beginPath();polygon(fx,G.faceOval,p);fx.fill();
   fx.globalCompositeOperation='destination-out';for(const ids of [...(t==='bronzer'?[]:[G.faceOval]),...G.eyeRings,...G.browRings,G.outer,...G.nostrilRings]){fx.beginPath();polygon(fx,ids,p);if(ids!==G.faceOval)fx.fill();const f=w*(t==='bronzer'?.018:.028);for(let i=n;i>=1;i--){fx.lineWidth=2*f*i/n;fx.globalAlpha=1-smooth((i-1)/n)/smooth(i/n);fx.stroke();}fx.globalAlpha=1;}
 }
 fx.restore();
}
function finishDab(c,s,d,p,q,r,i){const f=s.finish;if(!f||f==='matte'||f==='cream')return;const w=G.scale(p);if(f==='gloss'||f==='ombre'){const g=c.createRadialGradient(q.x,q.y-r*.23,0,q.x,q.y-r*.23,r*.75);g.addColorStop(0,f==='gloss'?'#fff2f550':'#fff2f52e');g.addColorStop(1,'#fff2f500');c.fillStyle=g;c.fillRect(q.x-r,q.y-r,r*2,r*2);return;}if(f==='pearl'){const g=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r*.92);g.addColorStop(0,'#fff3df42');g.addColorStop(1,'#fff3df00');c.fillStyle=g;c.fillRect(q.x-r,q.y-r,r*2,r*2);return;}for(let j=0;j<7;j++){const rand=k=>{const v=Math.sin((i+1)*127.1+(j+1)*311.7+k*74.7)*43758.5453;return v-Math.floor(v);};const weights=d.w.map((v,k)=>v*.80+rand(k)*.20),sum=weights.reduce((a,b)=>a+b,0),pos=G.resolve({ids:d.ids,w:weights.map(v=>v/sum)},p);if(G.dist(pos,q)>r*.88)continue;const sz=Math.max(.25,w*(.00065+rand(4)*.00145));c.fillStyle=f==='gold'?['#e5b45e','#ffdd9a','#fff7e0'][j%3]:f==='rainbow'?['#e6a1ca','#b8e8fa','#f1cc83','#bda9ef','#fff'][j%5]:['#fff4ed','#d9a7cf','#e6c6a0','#fff'][j%4];c.globalAlpha=(.20+s.strength*.08)*(.35+rand(3)*.65);c.save();c.translate(pos.x,pos.y);c.rotate(rand(5)*Math.PI);c.fillRect(-sz,-sz*.38,sz*2,sz*.76);if(rand(6)>.94){c.globalAlpha*=.7;c.fillStyle='#fff8ec';c.fillRect(-sz*.18,-sz*1.4,sz*.36,sz*2.8);}c.restore();}}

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
// Smooth, broad contour ribbons, with soft alpha falloff and the original skin texture.
function renderBronzer(p){
 const s=strokes.find(s=>s.tool==='bronzer');if(!s)return;
 const w=G.scale(p),k=s.strength/5,sz=[.78,.90,1,1.13,1.26][s.size-1]||1,col=strokeColor(s);
 const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
 const stamp=(a,b,rx,ry,opacity)=>{const q=mix(a,b,.5);lx.save();lx.translate(q.x,q.y);lx.rotate(Math.atan2(b.y-a.y,b.x-a.x));lx.scale(Math.max(1,rx*w*sz),Math.max(1,ry*w*sz));const g=lx.createRadialGradient(0,0,0,0,0,1);for(const [at,v] of [[0,1],[.23,.88],[.46,.53],[.68,.20],[.85,.045],[1,0]])g.addColorStop(at,rgba(col,opacity*v));lx.fillStyle=g;lx.fillRect(-1,-1,2,2);lx.restore();};
 lx.clearRect(0,0,layer.width,layer.height);lx.save();
 for(const [outer,cheek,jaw1,jaw2,temple,nose1,nose2] of [[234,50,172,148,67,193,64],[454,280,397,377,297,417,294]]){
  // Warm the outer cheek, tapering toward the centre rather than painting a stripe.
  const a=mix(p[outer],p[cheek],.32),b=mix(p[cheek],p[1],.16);stamp(a,b,.25,.145,.82);
  const j1=mix(p[jaw1],p[1],.20),j2=mix(p[jaw2],p[1],.20);stamp(j1,j2,.19,.085,.49);
  const t1=mix(p[temple],p[168],.29),t2=mix(p[10],p[168],.30);stamp(t1,t2,.22,.115,.52);
  stamp(mix(p[nose1],p[1],.12),mix(p[nose2],p[1],.10),.10,.042,.32);
 }
 lx.restore();featherMask(p,'bronzer');lx.save();lx.globalCompositeOperation='destination-in';lx.drawImage(featherLayer,0,0);lx.restore();
 ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.10+.46*k;ctx.drawImage(layer,0,0);ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.14+.32*k;ctx.drawImage(layer,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.055+.13*k+Math.max(0,settings.bronzer.brightness)/100*.23;ctx.drawImage(layer,0,0);ctx.restore();
}
function renderPaint(p,t){
 if(t==='bronzer'){renderBronzer(p);return;}
 const ss=strokes.filter(s=>s.tool===t);if(!ss.length)return;
 lx.clearRect(0,0,layer.width,layer.height);lx.save();
 
 const w=G.scale(p);
 if(t==='lip'&&ss.some(s=>s.auto)){const s=ss.at(-1);lx.globalAlpha=.80;lx.fillStyle=strokeColor(s);lx.fillRect(0,0,layer.width,layer.height);}
 else for(const s of ss){const a=t==='bronzer'?.26+s.strength*.09:t==='blush'?.29+s.strength*.10:t==='shadow'?.22+s.strength*.08:.18+s.strength*.065;for(const d of s.dabs){const q=G.resolve(d,p),r=Math.max(1,d.r*w)*(t==='blush'?1.40:t==='bronzer'?1.45:1);lx.globalAlpha=a;let color=strokeColor(s);if(s.finish==='ombre'&&t==='lip'){const left=p[61],right=p[291],dx=right.x-left.x,dy=right.y-left.y,u=G.clamp(((q.x-left.x)*dx+(q.y-left.y)*dy)/Math.max(1,dx*dx+dy*dy),0,1),mix=.27*Math.sin(Math.PI*u),rgb=hexRgb(color);color='#'+[rgb.r,rgb.g,rgb.b].map(v=>Math.round(v+(255-v)*mix).toString(16).padStart(2,'0')).join('');}lx.drawImage(sprite(color,t),q.x-r,q.y-r,r*2,r*2);}}

 lx.restore();
 featherMask(p,t);lx.save();lx.globalCompositeOperation='destination-in';lx.drawImage(featherLayer,0,0);lx.restore();
 ctx.save();
 if(t==='blush'){ctx.globalAlpha=.72;ctx.globalCompositeOperation='soft-light';ctx.drawImage(layer,0,0);ctx.globalAlpha=.20+.21*(settings[t].strength/5)+Math.max(0,settings[t].brightness)/100*.24;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0);}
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
let rainbowBounds=null,rainbowStamp=-Infinity;
function rainbowGradient(p){
 const w=G.scale(p),a=p[234],b=p[454],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,n=Math.max(1,G.dist(a,b)),ux=(b.x-a.x)/n,uy=(b.y-a.y)/n;
 if(rainbowStamp!==hairStamp||!rainbowBounds){let lo=Infinity,hi=-Infinity;const {width:mw,height:mh,data}=hairData;
  for(let y=0;y<mh;y+=2)for(let x=0;x<mw;x+=2){if(data[(y*mw+x)*4+3]<160)continue;const px=canvas.width-(rect.x+(x+.5)*rect.w/mw),py=rect.y+(y+.5)*rect.h/mh;if(px<0||px>canvas.width||py<0||py>canvas.height)continue;const z=((px-mx)*ux+(py-my)*uy)/w;lo=Math.min(lo,z);hi=Math.max(hi,z);}
  if(!Number.isFinite(lo)||hi-lo<.35){lo=-.7;hi=.7;}const old=rainbowBounds;rainbowBounds=old&&hairStamp-rainbowStamp<600?[old[0]*.65+lo*.35,old[1]*.65+hi*.35]:[lo,hi];rainbowStamp=hairStamp;
 }
 const [lo,hi]=rainbowBounds,g=lx.createLinearGradient(mx+ux*lo*w,my+uy*lo*w,mx+ux*hi*w,my+uy*hi*w);
 const colors=['#e93659','#f18b37','#f4ce49','#55c482','#48a9e3','#6664d5','#b06bd9'];colors.forEach((c,i)=>g.addColorStop(i/6,c));return g;
}
function renderHair(p){const ss=strokes.filter(s=>s.tool==='hair');if(!ss.length||!hairData||!rect||performance.now()-hairStamp>500)return;const w=G.scale(p);lx.clearRect(0,0,layer.width,layer.height);lx.save();const whole=ss.some(s=>s.whole);if(whole){lx.globalAlpha=1;lx.fillStyle=rainbowGradient(p);lx.fillRect(0,0,layer.width,layer.height);}for(const s of ss){if(s.whole)continue;lx.globalAlpha=.70;for(const d of s.dabs){const q=G.hairResolve(d,p),r=Math.max(1,d.r*w);lx.drawImage(sprite(strokeColor(s),'hair'),q.x-r,q.y-r,r*2,r*2);}}lx.globalAlpha=1;lx.globalCompositeOperation='destination-in';lx.translate(canvas.width,0);lx.scale(-1,1);lx.imageSmoothingEnabled=true;lx.drawImage(hairMask,rect.x,rect.y,rect.w,rect.h);lx.restore();ctx.save();ctx.globalAlpha=whole?.90:.76;ctx.globalCompositeOperation='color';ctx.drawImage(layer,0,0);ctx.globalAlpha=whole?.23:.25;ctx.globalCompositeOperation='screen';ctx.drawImage(layer,0,0);ctx.globalAlpha=whole?.19:.24;ctx.globalCompositeOperation='source-over';ctx.drawImage(layer,0,0);ctx.restore();}
function renderTattoos(p){const slots=new Map();for(const s of strokes)if(s.tool==='tattoo')slots.set(s.zone,s);for(const s of slots.values())FaceArt.draw(ctx,p,s.style,s.zone,strokeColor(s),s.strength,s.position);}
function drawCamera(){if(!stream||video.readyState<2||!video.videoWidth)return false;rect=G.cover(canvas.width,canvas.height,video.videoWidth,video.videoHeight);ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.translate(canvas.width,0);ctx.scale(-1,1);ctx.drawImage(video,rect.x,rect.y,rect.w,rect.h);ctx.restore();return true;}
let lastRenderError='';
function drawEffects(withGuide=true){if(!pts||performance.now()-faceTime>=400)return;try{renderHair(pts);renderPaint(pts,'blush');renderPaint(pts,'lip');renderPaint(pts,'shadow');renderLine(pts,'liner');renderLine(pts,'pencil');renderLashes(pts);renderNecklace(pts);renderTattoos(pts);if(withGuide){drawTattooFrame();drawNecklaceFrame();}lastRenderError='';}catch(e){const msg=String(e);if(msg!==lastRenderError){lastRenderError=msg;console.error('Makeup renderer',e);status('שגיאה באפקט האיפור. המצלמה ממשיכה לפעול.');} // Reset drawing state including any unbalanced save/clip.
 for(const c of [canvas,layer,featherLayer,shineLayer])c.width=c.width;drawCamera();}}
function compose(withGuide=true){if(drawCamera())drawEffects(withGuide);}
function updateFace(lm,t){if(!lm||lm.length<468){pts=raw=null;return;}const old=raw;raw=lm.map((q,i)=>{let p=old?.[i];if(!p)return q;let d=Math.hypot(q.x-p.x,q.y-p.y),k=d>.004?1:.88;return {x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,z:q.z};});rect=G.cover(canvas.width,canvas.height,video.videoWidth,video.videoHeight);pts=G.project(raw,rect);faceTime=t;}
function tick(t){requestAnimationFrame(tick);if(!stream||video.readyState<2)return;try{if(tracker&&video.currentTime!==lastVideo&&t-lastDetect>=32){lastVideo=video.currentTime;lastDetect=t;try{let r=tracker.detectForVideo(video,t);updateFace(r.faceLandmarks?.[0],t);}catch(e){console.warn(e);pts=raw=null;tracker.close();tracker=null;live('שגיאת מעקב');status('זיהוי הפנים הופסק. כבי והפעילי שוב את המצלמה.');}}if(tracker){let ready=!!pts&&t-faceTime<400;live(ready?'✦ פנים מזוהות':'מחפשים פנים…',ready);if(!ready)tip('הביטי במצלמה והישארי בתאורה טובה.');else {if(pendingAuto.size)flushAuto();if(!active)tip(options[tool].instruction);}}if(tool==='hair'||strokes.some(s=>s.tool==='hair'))updateHair(t);compose();buttons();}catch(e){console.error('Frame update',e);drawCamera();}}
requestAnimationFrame(tick);
async function start(){if(stream||busy)return;const run=++epoch;busy=true;buttons();live('פותחים מצלמה…');status('מבקשים הרשאת מצלמה.');try{if(!navigator.mediaDevices?.getUserMedia)throw Error('HTTPS required');const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960},height:{ideal:720},frameRate:{ideal:30}},audio:false});if(run!==epoch){s.getTracks().forEach(t=>t.stop());return;}stream=s;video.srcObject=s;await video.play();if(run!==epoch)return;$('welcome').hidden=true;live('טוענים זיהוי פנים…');tip('טוענים את המראה הקסומה…');status('מורידים את מודל זיהוי הפנים. התמונות נשארות במכשיר.');const {FaceLandmarker,FilesetResolver}=await import(CDN+'/vision_bundle.mjs');const files=await FilesetResolver.forVisionTasks(CDN+'/wasm');if(run!==epoch)return;const cfg={baseOptions:{modelAssetPath:MODEL,delegate:'GPU'},runningMode:'VIDEO',numFaces:1,minFaceDetectionConfidence:.5,minFacePresenceConfidence:.5,minTrackingConfidence:.5,outputFaceBlendshapes:false,outputFacialTransformationMatrixes:false};let m;try{m=await FaceLandmarker.createFromOptions(files,cfg);}catch(e){m=await FaceLandmarker.createFromOptions(files,{...cfg,baseOptions:{...cfg.baseOptions,delegate:'CPU'}});}if(run!==epoch){m.close();return;}tracker=m;if(tool==='hair')loadHair();lastDetect=-Infinity;lastVideo=-1;status('');live('מחפשים פנים…');}catch(e){console.error(e);if(run===epoch){stop();status('לא ניתן לפתוח את המצלמה או מודל הפנים. בדקי הרשאה, חיבור לאינטרנט ופתיחה ב־HTTPS או localhost.');}}finally{if(run===epoch){busy=false;buttons();}}}
function stop(){setNecklaceEditing(false);rainbowBounds=null;rainbowStamp=-Infinity;tattooDrag=null;setEarEditing(false);pendingAuto.clear();armed.clear();history.length=0;++epoch;hairSegmenter?.close();hairSegmenter=null;hairLoading=false;hairError=false;hairData=null;hairStamp=-Infinity;hairVideo=-1;busy=false;tracker?.close();tracker=null;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;pts=raw=null;strokes=[];dabCount=0;active=null;pointer=null;lastPoint=null;ctx.clearRect(0,0,canvas.width,canvas.height);$('welcome').hidden=false;live('מצלמה כבויה');tip(options[tool].instruction);syncSelection();buttons();}
$('start').onclick=start;$('stop').onclick=stop;
function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
function paint(q){if(!active||!pts||performance.now()-faceTime>=400)return;const width=G.scale(pts),r=options[active.tool].radius[active.size-1];let d;if(G.linePaths[active.tool]){const t=active.tool,hit=G.lineHit(q,pts,t,Math.max(9,width*Math.max(.045,r*1.6)));if(!hit){tip(options[t].instruction);return;}const added=G.lineCoverage(hit,pts,t,Math.max(2.5,width*(t==='lash'?.023:.012)+width*r*.45));if(!added.length)return;if(!active.dabs.length)strokes.push(active);active.dabs=G.mergeLineDabs(active.dabs,added);tip(`${options[t].name} · הצבע נצמד לפנים`);buttons();return;}if(dabCount>=MAX_DABS){tip('יש הרבה איפור — אפשר לבטל או לנקות.');return;}if(active.tool==='hair'){if(!hairSegmenter){loadHair();tip(hairError?'זיהוי השיער אינו זמין.':'טוענים זיהוי שיער…');return;}if(hairHit(q))d={...G.hairAnchor(q,pts),r};}else{d=G.anchor(q,pts,active.tool,active.tool==='lip'?width*.018:active.tool==='bronzer'?width*.025:0);if(d)d.r=r;}if(!d){tip(active.tool==='lip'?'האודם נצבע על השפתיים בלבד.':active.tool==='blush'?'מרחי סומק על הלחיים.':active.tool==='shadow'?'מרחי צללית בין הריסים לגבות.':options[active.tool].instruction);return;}if(!active.dabs.length)strokes.push(active);active.dabs.push(d);dabCount++;tip(`${options[active.tool].name} · הצבע נצמד לפנים`);buttons();}
canvas.addEventListener('pointerdown',e=>{if(pointer!==null||!pts||!stream||performance.now()-faceTime>=400)return;if(tool==='none'||!armed.has(tool))return;e.preventDefault();if(AUTO_TOOLS.has(tool)||(tool==='hair'&&finishes.hair==='rainbow'))return;if(tool==='necklace'){beginNecklaceDrag(e);return;}if(tool==='ear'){beginEarDrag(e);return;}if(tool==='tattoo'){if(!tattooDrag)beginTattooDrag(e);return;}remember();pointer=e.pointerId;canvas.setPointerCapture(pointer);active={tool,finish:finishes[tool],color:options[tool].colors[choices[tool]],size:tool==='hair'?5:Number($('size').value),strength:tool==='hair'?5:Number($('strength').value),dabs:[]};lastPoint=point(e);paint(lastPoint);});
canvas.addEventListener('pointermove',e=>{if(necklaceDrag){moveNecklaceDrag(e);return;}if(earDrag){moveEarDrag(e);return;}if(tattooDrag){moveTattooDrag(e);return;}if(e.pointerId!==pointer||!active)return;e.preventDefault();const q=point(e),old=lastPoint||q,width=pts?G.scale(pts):100,step=G.linePaths[active.tool]?Math.max(1,width*.006):Math.max(1.5,width*options[active.tool].radius[active.size-1]*.32),n=Math.min(160,Math.max(1,Math.ceil(G.dist(old,q)/step)));for(let i=1;i<=n;i++)paint({x:old.x+(q.x-old.x)*i/n,y:old.y+(q.y-old.y)*i/n});lastPoint=q;});
function finish(e){if(necklaceDrag?.id===e.pointerId){if(e.type==='pointerup')moveNecklaceDrag(e);necklaceDrag=null;return;}if(earDrag?.id===e.pointerId){if(e.type==='pointerup')moveEarDrag(e);earDrag=null;return;}if(tattooDrag?.id===e.pointerId){if(e.type==='pointerup')moveTattooDrag(e);tattooDrag=null;return;}if(e.pointerId!==pointer)return;if(e.type==='pointerup'&&active)paint(point(e));pointer=null;active=null;lastPoint=null;buttons();}for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,finish);
$('undo').onclick=()=>{const last=history.pop();if(!last)return;necklaceDrag=null;tattooDrag=null;earDrag=null;active=null;pointer=null;strokes=last.strokes;Object.assign(choices,last.choices);Object.assign(settings,last.settings);Object.assign(finishes,last.finishes);armed.clear();last.armed.forEach(t=>armed.add(t));pendingAuto.clear();last.pending.forEach(t=>pendingAuto.add(t));tattooStyle=last.tattooStyle;tattooZone=last.tattooZone;Object.assign(tattooPosition,last.tattooPosition);$('tattooZone').value=tattooZone;recalcDabs();choose(tool);syncSelection();buttons();};$('clear').onclick=()=>{remember();setNecklaceEditing(false);tattooDrag=null;setEarEditing(false);pendingAuto.clear();armed.clear();strokes=[];active=null;pointer=null;dabCount=0;setTattooEditing(false);syncSelection();buttons();tip(options[tool].instruction);};const photos=[];
function downloadPhoto(blob){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`kpop-studio-${Date.now()}.png`;link.click();setTimeout(()=>URL.revokeObjectURL(url),3000);status('התמונה נשמרה מקומית במכשיר.');}
function capturePhoto(onPhoto){if(!stream||video.readyState<2)return;compose(false);canvas.toBlob(blob=>{if(blob)onPhoto(blob);},'image/png');}
function addPhoto(blob){photos.unshift({blob,url:URL.createObjectURL(blob)});if(photos.length>12)URL.revokeObjectURL(photos.pop().url);$('galleryOpen').disabled=false;}
function showGallery(){const container=$('galleryPhotos');container.replaceChildren();$('galleryEmpty').hidden=photos.length>0;for(const [i,photo] of photos.entries()){const item=document.createElement('div');item.className='gallery-item';const im=new Image();im.src=photo.url;im.alt=`תמונה ${i+1}`;const save=document.createElement('button');save.type='button';save.textContent='שמירת תמונה';save.onclick=()=>downloadPhoto(photo.blob);item.append(im,save);container.append(item);}if(!$('photoGallery').open)$('photoGallery').showModal();}
const savePhoto=()=>capturePhoto(blob=>{addPhoto(blob);downloadPhoto(blob);});$('photoTop').onclick=$('mobileSave').onclick=savePhoto;$('shutter').onclick=()=>capturePhoto(blob=>{addPhoto(blob);showGallery();});$('galleryOpen').onclick=showGallery;$('galleryClose').onclick=()=>$('photoGallery').close();
window.addEventListener('pagehide',()=>{for(const photo of photos)URL.revokeObjectURL(photo.url);photos.length=0;});
const filtersToggle=$('filtersToggle');function toggleFilters(open){document.body.classList.toggle('filters-open',open);filtersToggle.setAttribute('aria-expanded',String(open));$('filtersArrow').textContent=open?'⌄':'⌃';$('filtersText').textContent=open?'סגירת פילטרים':'פילטרים';if(open)$('filtersPanel').scrollTop=0;requestAnimationFrame(resize);}filtersToggle.onclick=()=>toggleFilters(!document.body.classList.contains('filters-open'));window.addEventListener('pagehide',stop);syncSelection();buttons();
})();
