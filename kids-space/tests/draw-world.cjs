/* Runtime logic test. Requires @napi-rs/canvas only for this development test. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const files=['templates.js','draw.js'].map(n=>fs.readFileSync(path.join(__dirname,'..','worlds/draw',n),'utf8'));
let rewards=0,downloads=0,active=true;
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.className='';this.textContent='';this.hidden=false;this.disabled=false;this.attributes={};this.style={};this.classList={add(){},toggle(){},remove(){}}}
 append(...n){this.children.push(...n)}replaceChildren(...n){this.children=n}setAttribute(k,v){this.attributes[k]=v}click(){if(!this.disabled){if(this.tagName==='a')downloads++;else this.onclick?.()}}
}
class Canvas extends Node{
 constructor(){super('canvas');this.actual=createCanvas(800,600);this.width=800;this.height=600}
 toDataURL(){return this.actual.toDataURL('image/png')}getContext(t){return this.actual.getContext(t)}getBoundingClientRect(){return{left:0,top:0,width:800,height:600}}setPointerCapture(){}toBlob(fn){fn(new Blob([this.actual.toBuffer('image/png')],{type:'image/png'}))}
}
const names=['gallery','workspace','backGallery','artTitle','toolTitle','hint','brushTools','progress','progressText','meter','undo','clear','save','palette','feedback','eraser','brush','brushValue','templates','paper','myGallery','openMyGallery','galleryOwner','galleryStatus','savedPictures','saveGallery','saveStatus'];
const nodes=Object.fromEntries(names.map(x=>[x,x==='paper'?new Canvas():new Node('div')]));
nodes.brush.value='12';nodes.myGallery.hidden=true;
const tabs=['numbers','letters','free'].map(m=>Object.assign(new Node('button'),{dataset:{mode:m}}));
const records=new Map();const window={KidsSpaceWorld:{active:()=>active,profileId:()=> 'child-a',reward:n=>rewards+=n},GalleryStore:{forProfile(owner){assert.equal(owner,'child-a');return {put:async r=>{records.set(r.id,r);return true},list:async()=>[...records.values()],remove:async id=>records.delete(id)}}}};
const document={getElementById:id=>nodes[id],createElement:tag=>tag==='canvas'?new Canvas():new Node(tag),querySelectorAll:()=>tabs};
const sandbox={window,document,Path2D,URL,Blob,crypto:require('node:crypto').webcrypto,localStorage:{getItem:()=>JSON.stringify({profiles:[{id:'child-a',name:'Child A',avatar:'⭐'}]})},setTimeout:()=>{},confirm:()=>true,Math,console};vm.createContext(sandbox);for(const code of files)vm.runInContext(code,sandbox);
(async()=>{const {templates}=window.DrawTemplates;assert.equal(templates.length,6);assert.equal(nodes.templates.children.length,6);
const c=nodes.paper.actual.getContext('2d');
// Every printed label lies in its own visible, clickable region.
for(const t of templates){const paths=t.regions.map(r=>new Path2D(r.d));for(let i=0;i<t.regions.length;i++){let r=t.regions[i],hit=-1;for(let j=paths.length-1;j>=0;j--)if(c.isPointInPath(paths[j],r.x,r.y)){hit=j;break}assert.equal(hit,i,t.id+' region '+i)}}
function tap(r){nodes.paper.onpointerdown({clientX:r.x,clientY:r.y,pointerId:1,preventDefault(){}})}
nodes.templates.children[0].click();const butterfly=templates[0],first=butterfly.regions[0];nodes.palette.children[(first.c+1)%6].click();tap(first);assert.equal(nodes.meter.value,0);assert.match(nodes.feedback.textContent,/Try color/);nodes.palette.children[first.c].click();tap(first);assert.equal(nodes.meter.value,1);nodes.undo.click();assert.equal(nodes.meter.value,0);
for(const r of butterfly.regions){nodes.palette.children[r.c].click();tap(r)}assert.equal(nodes.meter.value,butterfly.regions.length);assert.equal(rewards,3);
nodes.save.click();assert.equal(downloads,1);
tabs[1].click();nodes.templates.children[0].click();assert.equal(nodes.palette.children[0].attributes['aria-label'],'A Pink');assert.equal(nodes.meter.value,0);
nodes.palette.children[first.c].click();tap(first);assert.equal(nodes.meter.value,1);
tabs[2].click();assert.equal(nodes.brushTools.hidden,false);nodes.palette.children[6].click();nodes.paper.onpointerdown({clientX:100,clientY:100,pointerId:1,preventDefault(){}});nodes.paper.onpointermove({clientX:150,clientY:150,pointerId:1});nodes.paper.onpointerup();assert.notEqual(Array.from(c.getImageData(125,125,1,1).data.slice(0,3)).join(','),'255,255,255');
nodes.undo.click();assert.equal(Array.from(c.getImageData(125,125,1,1).data.slice(0,3)).join(','),'255,255,255');
active=false;nodes.templates.children[1].click();assert.equal(nodes.artTitle.textContent,'Free Drawing');
active=true;await nodes.openMyGallery.onclick();assert.ok(records.size>=3);assert.equal(nodes.savedPictures.children.length,records.size);
const card=nodes.savedPictures.children[0];card.children[3].children[0].click();assert.equal(nodes.meter.value,butterfly.regions.length);assert.equal(nodes.workspace.hidden,false);
await nodes.openMyGallery.onclick();const count=records.size;await nodes.savedPictures.children[0].children[3].children[2].onclick();await nodes.openMyGallery.onclick();assert.equal(records.size,count-1);
console.log('PASS: all 6 templates/visible regions, wrong and correct matches, completion reward, number/letter states, PNG export, freehand strokes, undo and learning pause.');

})().catch(e=>{console.error(e);process.exitCode=1});
