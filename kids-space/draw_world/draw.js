(()=>{'use strict';
const $=id=>document.getElementById(id),{templates,palette}=window.DrawTemplates,canvas=$('paper'),ctx=canvas.getContext('2d');
const make=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const W=canvas.width,H=canvas.height;
const freeColors=[...palette,{name:'Black',hex:'#262336'},{name:'White',hex:'#ffffff'},{name:'Red',hex:'#f4545e'},{name:'Brown',hex:'#946047'},{name:'Mint',hex:'#aceddc'},{name:'Navy',hex:'#324780'}];
const states=new Map(),rewarded=new Set();let mode='numbers',template=null,chosen=0,eraser=false,strokes=[],stroke=null,keyIndex=-1;
const paths=new Map(templates.map(t=>[t.id,t.regions.map(p=>new Path2D(p.d))]));
const label=(i,m=mode)=>m==='numbers'?String(i+1):String.fromCharCode(65+i);
const active=()=>window.KidsSpaceWorld?.active()===true;
const key=()=>mode+':'+template.id;
let artwork=null,store=null,pending=Promise.resolve(),galleryVersion=0;
function storage(){if(!store){const owner=window.KidsSpaceWorld?.profileId?.();if(!owner||!window.GalleryStore)throw new Error('Gallery unavailable');store=window.GalleryStore.forProfile(owner)}return store}
function newArtwork(){artwork={id:crypto.randomUUID(),createdAt:Date.now(),saved:false};$('saveStatus').textContent=''}
function saveArtwork(manual=false){
 if(!artwork)return pending;
 if(!manual&&!artwork.changed)return pending;
 const a=artwork; if(manual)a.saved=true;
 const record={id:a.id,createdAt:a.createdAt,updatedAt:Date.now(),title:template?.name||'Free Drawing',mode,templateId:template?.id||null,saved:a.saved,rewarded:rewarded.has(keySafe()),data:mode==='free'?{strokes:strokes.map(s=>({color:s.color,size:s.size,points:s.points.map(p=>({...p}))}))}:{filled:[...state().filled],history:[...state().history]}};
 try{let focus=keyIndex;if(mode!=='free'&&focus>=0){keyIndex=-1;render()}record.png=canvas.toDataURL('image/png');if(focus>=0){keyIndex=focus;render()}}catch{$('saveStatus').textContent='Could not capture picture. Download PNG to keep it.';return pending}
 a.changed=false;$('saveStatus').textContent='Saving…';
 pending=pending.catch(()=>{}).then(()=>storage().put(record)).then(ok=>{if(artwork===a){$('saveStatus').textContent=ok?'Saved on this device ✓':'Gallery full (50 pictures). Delete a picture or download PNG.';if(!ok)a.changed=true}}).catch(()=>{if(artwork===a){a.changed=true;$('saveStatus').textContent='Gallery unavailable. Download PNG to keep your picture.'}});
 return pending;
}
function keySafe(){return template?key():'free'}
function changed(){if(artwork){artwork.changed=true;saveArtwork()}}
function tabs(){for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(!$('myGallery').hidden?false:b.dataset.mode===mode));$('openMyGallery').setAttribute('aria-pressed',String(!$('myGallery').hidden))}
function leaveArt(){stopStroke();if(artwork?.changed)saveArtwork();artwork=null;galleryVersion++}
async function showGallery(){
 if(!active())return;leaveArt();$('workspace').hidden=true;$('gallery').hidden=true;$('myGallery').hidden=false;tabs();const version=galleryVersion;
 const area=$('savedPictures');area.replaceChildren();$('galleryStatus').textContent='Loading…';
 try{let d=JSON.parse(localStorage.getItem('kids-space-v1'));const p=d.profiles.find(p=>p.id===window.KidsSpaceWorld.profileId());$('galleryOwner').textContent=p?p.avatar+' '+p.name:''}catch{$('galleryOwner').textContent=''}
 try{await pending;const records=await storage().list();if(version!==galleryVersion||!active()&&$('myGallery').hidden)return;
 $('galleryStatus').textContent=records.length?records.length+' / 50 pictures':'No drawings yet. Create a picture to start your gallery!';
 for(const r of records){const card=make('article','template-card saved-card'),image=make('img');image.src=r.png;image.alt=r.title;card.append(image,make('strong','',r.title),make('p','art-date',(r.saved?'Saved · ':'In progress · ')+new Date(r.updatedAt).toLocaleDateString('en')));const actions=make('div','saved-actions'),edit=make('button','primary','Continue'),download=make('button','secondary','Download'),del=make('button','secondary','Delete');edit.onclick=()=>resumeArt(r);download.onclick=()=>{if(!active())return;const a=make('a');a.href=r.png;a.download='draw-world-'+r.id+'.png';a.click()};del.onclick=async()=>{if(!active()||!confirm('Delete this picture?'))return;try{await storage().remove(r.id);if(version===galleryVersion)showGallery()}catch{$('galleryStatus').textContent='Could not delete. Try again.'}};actions.append(edit,download,del);card.append(actions);area.append(card)}
 }catch{if(version===galleryVersion)$('galleryStatus').textContent='Gallery unavailable in this browser. You can still download PNG pictures.'}
}
function resumeArt(r){
 if(!active())return;const t=templates.find(t=>t.id===r.templateId);if(r.mode!=='free'&&!t)return;
 selectMode(r.mode);if(r.mode==='free'){strokes=r.data.strokes||[]}else{openPage(t);states.set(key(),{filled:new Set(r.data.filled),history:r.data.history.slice()});if(r.rewarded)rewarded.add(key())}artwork={id:r.id,createdAt:r.createdAt,saved:r.saved};render();stopStroke();$('saveStatus').textContent='Saved on this device ✓';
}
function msg(text,error=false){$('feedback').textContent=text;$('feedback').classList.toggle('error',error)}
function state(){if(!states.has(key()))states.set(key(),{filled:new Set(),history:[]});return states.get(key())}
function blank(g){g.fillStyle='#fff';g.fillRect(0,0,W,H)}
function paintTemplate(g,t,filled,preview=false,focus=-1){
 blank(g);g.lineJoin='round';g.lineCap='round';g.lineWidth=4;const ps=paths.get(t.id);
 t.regions.forEach((region,i)=>{
  g.fillStyle=preview||filled.has(i)?palette[region.c].hex:'#fff';g.fill(ps[i]);
  g.strokeStyle=i===focus?'#bd32b8':'#26213e';g.lineWidth=i===focus?7:4;g.stroke(ps[i]);
 });
 if(!preview){g.font='bold 24px system-ui, sans-serif';g.fillStyle='#302a43';g.textAlign='center';g.textBaseline='middle';t.regions.forEach((region,i)=>{if(!filled.has(i))g.fillText(label(region.c),region.x,region.y)})}
}
function render(){
 if(mode==='free'){blank(ctx);for(const s of strokes)drawStroke(s);return}
 if(!template)return;const st=state();paintTemplate(ctx,template,st.filled,false,keyIndex);
 $('progressText').textContent=st.filled.size+' / '+template.regions.length+' colored';$('meter').max=template.regions.length;$('meter').value=st.filled.size;$('undo').disabled=!st.history.length;
}
function buildPalette(){
 const wrap=$('palette');wrap.replaceChildren();const colors=mode==='free'?freeColors:palette;
 colors.forEach((color,i)=>{const b=make('button','color-button');b.type='button';b.setAttribute('aria-pressed',String(i===chosen&&!eraser));b.setAttribute('aria-label',mode==='free'?color.name:label(i)+' '+color.name);const sw=make('span','swatch',mode==='free'?'':label(i));sw.style.backgroundColor=color.hex;if(i===6||i===11)sw.classList.add('text-light');b.append(sw,make('span','label',color.name));b.onclick=()=>{if(!active())return;chosen=i;eraser=false;updatePalette();if(mode!=='free')msg('Find '+label(i)+' in the picture.');};wrap.append(b)})
}
function updatePalette(){for(let i=0;i<$('palette').children.length;i++)$('palette').children[i].setAttribute('aria-pressed',String(i===chosen&&!eraser));$('eraser').setAttribute('aria-pressed',String(eraser))}
function selectMode(m){
 if(!active())return;leaveArt();$('myGallery').hidden=true;mode=m;chosen=0;eraser=false;keyIndex=-1;
 tabs();
 if(mode==='free'){openFree();return}template=null;$('gallery').hidden=false;$('workspace').hidden=true;msg('');
}
function openPage(t){
 if(!active())return;leaveArt();$('myGallery').hidden=true;template=t;states.delete(key());rewarded.delete(key());newArtwork();chosen=0;keyIndex=-1;eraser=false;$('gallery').hidden=true;$('workspace').hidden=false;$('backGallery').hidden=false;$('artTitle').textContent=t.name;$('toolTitle').textContent='Choose a color';$('hint').textContent=mode==='numbers'?'Match each number with its color. Tap a region to fill it.':'Match each English letter with its color. Tap a region to fill it.';$('brushTools').hidden=true;$('progress').hidden=false;buildPalette();msg('Choose '+label(0)+' or any other color to start.');render();
}
function openFree(){
 template=null;strokes=[];newArtwork();$('gallery').hidden=true;$('workspace').hidden=false;$('backGallery').hidden=true;$('artTitle').textContent='Free Drawing';$('brushTools').hidden=false;$('progress').hidden=true;$('toolTitle').textContent='Choose a paint color';$('hint').textContent='Draw with a finger, stylus or mouse.';buildPalette();msg('');render();$('undo').disabled=!strokes.length;
}
function fill(i){
 if(!active()||!template||i<0)return;let st=state(),region=template.regions[i];if(st.filled.has(i)){msg('Already colored! Choose another region.');return}if(region.c!==chosen){msg('Try color '+label(region.c)+' ('+palette[region.c].name+').',true);return}
 st.filled.add(i);st.history.push(i);render();if(st.filled.size===template.regions.length){msg('Amazing! Your picture is complete! ⭐');if(!rewarded.has(key())){rewarded.add(key());window.KidsSpaceWorld.reward(3)}}else msg('Great match! '+(template.regions.length-st.filled.size)+' regions left.');changed();
}
function position(e){let rect=canvas.getBoundingClientRect();return {x:Math.max(0,Math.min(W,(e.clientX-rect.left)*W/rect.width)),y:Math.max(0,Math.min(H,(e.clientY-rect.top)*H/rect.height))}}
function drawStroke(s){
 if(!s.points.length)return;ctx.strokeStyle=s.color;ctx.fillStyle=s.color;ctx.lineWidth=s.size;ctx.lineJoin=ctx.lineCap='round';ctx.beginPath();ctx.moveTo(s.points[0].x,s.points[0].y);for(const p of s.points.slice(1))ctx.lineTo(p.x,p.y);if(s.points.length===1){ctx.arc(s.points[0].x,s.points[0].y,s.size/2,0,Math.PI*2);ctx.fill()}else ctx.stroke();
}
function segment(a,b,s){ctx.beginPath();ctx.strokeStyle=s.color;ctx.lineWidth=s.size;ctx.lineJoin=ctx.lineCap='round';ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
function stopStroke(){const had=!!stroke;stroke=null;if(had)changed();$('undo').disabled=mode==='free'?!strokes.length:template?!state().history.length:true}
window.KidsSpaceStopDraw=stopStroke;
canvas.tabIndex=0;canvas.setAttribute('aria-description','For coloring, use Left and Right arrow keys to select regions and Enter to fill.');
canvas.onpointerdown=e=>{
 if(!active())return;e.preventDefault();let p=position(e);
 if(mode!=='free'){keyIndex=-1;const ps=paths.get(template.id);for(let i=ps.length-1;i>=0;i--)if(ctx.isPointInPath(ps[i],p.x,p.y)){fill(i);return}return}
 if(strokes.length>=250){msg('Picture is full. Undo or save and clear to keep drawing.',true);return}
 stroke={color:eraser?'#ffffff':freeColors[chosen].hex,size:Number($('brush').value),points:[p],pointer:e.pointerId};strokes.push(stroke);drawStroke(stroke);canvas.setPointerCapture(e.pointerId);$('undo').disabled=false;
};
canvas.onpointermove=e=>{if(!stroke||stroke.pointer!==e.pointerId||!active())return;let p=position(e),a=stroke.points[stroke.points.length-1];if(Math.hypot(p.x-a.x,p.y-a.y)<1)return;if(stroke.points.length>=6000){stopStroke();return}stroke.points.push(p);segment(a,p,stroke)};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=stopStroke;
canvas.onkeydown=e=>{if(!active()||mode==='free'||!template)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key)){e.preventDefault();if(e.key==='Enter'||e.key===' '){if(keyIndex<0)keyIndex=0;fill(keyIndex)}else{let step=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;keyIndex=(keyIndex+step+template.regions.length)%template.regions.length;render();msg('Region '+label(template.regions[keyIndex].c)+' selected. Press Enter to fill.')}}};
$('undo').onclick=()=>{if(!active())return;stopStroke();if(mode==='free'){strokes.pop();render();$('undo').disabled=!strokes.length}else{let st=state();st.filled.delete(st.history.pop());render()}msg('Undone.');changed()};
$('clear').onclick=()=>{if(!active())return;stopStroke();if(mode==='free'){if(!strokes.length||confirm('Clear your drawing?')){strokes=[];render();$('undo').disabled=true;msg('A fresh canvas!');changed()}}else if(!state().filled.size||confirm('Start this picture over?')){states.set(key(),{filled:new Set(),history:[]});keyIndex=-1;render();msg('Ready to color again.');changed()}};
$('saveGallery').onclick=()=>{if(active()){stopStroke();saveArtwork(true)}};
$('openMyGallery').onclick=showGallery;
$('save').onclick=()=>{if(!active())return;if(mode!=='free'&&keyIndex>=0){keyIndex=-1;render()}canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),link=make('a');link.href=url;link.download='draw-world-'+(template?.id||'free')+'.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),1500);msg('Picture saved to your device.');},'image/png')};
$('eraser').onclick=()=>{if(!active())return;eraser=!eraser;updatePalette();msg(eraser?'Eraser selected.':'Brush selected.')};
$('brush').oninput=()=>$('brushValue').textContent=$('brush').value;
$('backGallery').onclick=()=>{if(!active())return;leaveArt();$('workspace').hidden=true;$('gallery').hidden=false;template=null};
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>selectMode(b.dataset.mode);
for(const t of templates){const b=make('button','template-card'),preview=make('canvas');preview.width=800;preview.height=600;preview.setAttribute('aria-hidden','true');paintTemplate(preview.getContext('2d'),t,new Set(),true);b.append(preview,make('strong','',t.name));b.onclick=()=>openPage(t);$('templates').append(b)}
})();
