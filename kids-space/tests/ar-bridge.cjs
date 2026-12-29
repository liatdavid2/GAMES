const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','worlds/ar','kids-space-bridge.js'),'utf8');
const learning=fs.readFileSync(path.join(__dirname,'..','learning/index.js'),'utf8');
class El{
 constructor(t){this.tagName=t;this.children=[];this.textContent='';this.className='';this.classList={add(){},remove(){}};this.open=false;this.disabled=false}
 append(...n){this.children.push(...n)}prepend(...n){this.children.unshift(...n)}replaceChildren(...n){this.children=n}setAttribute(){}addEventListener(){}showModal(){this.open=true}close(){this.open=false}
}
const walk=(node,p)=>{if(p(node))return node;for(let x of node.children||[]){let r=walk(x,p);if(r)return r}};
const nowDay=()=>{let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
function initial(mode='mixed',enabled=true){return {active:'p',profiles:[{id:'p',age:6,level:'auto',daily:45,learningEnabled:enabled,games:{ar:{enabled:true,mode}},stats:{day:nowDay(),seconds:0,since:0,stars:0,correct:0},custom:[]}]}}
function harness(store,filename='index.html',game='ar'){
 const handlers={},wh={},body=new El('body');let ms=0,interval,redirect,stopped=0,delegate=0,resolvePending;
 const document={currentScript:{src:'https://example.test/kids-space/worlds/ar/kids-space-bridge.js',dataset:{game}},body,visibilityState:'visible',querySelectorAll:()=>[],createElement:t=>new El(t),addEventListener:(e,f)=>handlers[e]=f};
 const window={addEventListener:(e,f)=>wh[e]=f,KidsSpaceStopAR:()=>delegate++};
 const mediaDevices={getUserMedia:()=>new Promise(resolve=>resolvePending=resolve)};
 const location={href:'https://example.test/kids-space/worlds/ar/'+filename,pathname:'/kids-space/worlds/ar/'+filename,replace:u=>redirect=u};
 const ctx={window,document,navigator:{mediaDevices},location,URL,DOMException,crypto:require('node:crypto').webcrypto,performance:{now:()=>ms},setInterval:f=>interval=f,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},Math,Date};
 vm.createContext(ctx);vm.runInContext(learning,ctx);vm.runInContext(source,ctx);handlers.DOMContentLoaded();
 return {window,body,mediaDevices,advance(n){for(let i=0;i<n;i++){ms+=1000;interval()}},leave(){wh.pagehide()},redirect:()=>redirect,findText:t=>walk(body,e=>e.textContent===t),dialog:()=>walk(body,e=>e.tagName==='dialog'),makeStream:()=>({getTracks:()=>[{stop(){stopped++}}]}),resolve(s){resolvePending(s)},stopped:()=>stopped};
}
(async()=>{
 const store=new Map([['kids-space-v1',JSON.stringify(initial())]]);
 let a=harness(store);assert.equal(a.redirect(),undefined);assert.equal(a.dialog().open,true);assert(a.findText('🔢 Math time!'));assert.equal(a.window.KidsSpaceWorld.active(),false);await assert.rejects(a.mediaDevices.getUserMedia({video:true}),{name:'NotAllowedError'});
 const answer=(h,label)=>{const choices=walk(h.body,e=>e.className==='ks-choices');assert(!h.findText(label));for(const btn of choices.children){btn.onclick();if(!h.dialog().open)break;assert(btn.disabled);assert(!h.window.KidsSpaceWorld.active())}assert(!h.dialog().open);assert(h.window.KidsSpaceWorld.active());};
 answer(a,'Start AR World');assert(a.window.KidsSpaceWorld.active());a.advance(200);a.leave();
 let b=harness(store,'ar-hunt/body-filters.html');assert(b.dialog().open);assert(b.findText('🔤 English time!'));answer(b,'Start AR World');b.advance(299);assert(!b.dialog().open);b.advance(1);assert(b.findText('🔢 Math time!'));answer(b,'Back to AR World');b.leave();
 const off=harness(new Map([['kids-space-v1',JSON.stringify(initial('mixed',false))]]));off.advance(650);assert.equal(off.dialog().open,false);
 let request=off.mediaDevices.getUserMedia({video:true});off.resolve(off.makeStream());await request;off.window.KidsSpaceARBridge.pause();assert.equal(off.stopped(),1);await assert.rejects(off.mediaDevices.getUserMedia({video:true}),{name:'NotAllowedError'});off.window.KidsSpaceARBridge.resume();
 request=off.mediaDevices.getUserMedia({video:true});off.window.KidsSpaceARBridge.pause();off.resolve(off.makeStream());await assert.rejects(request,{name:'AbortError'});assert.equal(off.stopped(),2);
 const missing=harness(new Map());assert.equal(missing.redirect(),'https://example.test/kids-space/');
 const locked=initial();locked.profiles[0].stats.seconds=2700;assert.equal(harness(new Map([['kids-space-v1',JSON.stringify(locked)]])).redirect(),'https://example.test/kids-space/');
 const ds=initial();ds.profiles[0].games.art={enabled:true,mode:'english'};const draw=harness(new Map([['kids-space-v1',JSON.stringify(ds)]]),'index.html','art');assert(draw.findText('🔤 English time!'));assert(!draw.findText('Start Draw World'));answer(draw,'Start Draw World');draw.advance(300);assert(draw.dialog().open);answer(draw,'Back to Draw World');
 console.log('PASS: standalone AR/Draw entry exercises, five-minute exercises, parent opt-out, camera pause, protection for missing or expired profile.');
})().catch(e=>{console.error(e);process.exit(1)});
