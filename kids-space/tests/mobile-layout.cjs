const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const app=read('core/app.js'),draw=read('worlds/draw/index.html'),css=read('style.css'),bridge=read('worlds/ar/kids-space-bridge.js');
assert(app.includes("classList.add('ks-game-mode')")&&app.includes("classList.remove('ks-game-mode')"));
assert(app.includes("'← Home'")&&app.includes("clock.id='gameTime'"));
assert(css.includes('100dvh')&&css.includes('.ks-game-mode>.topbar'));
assert(bridge.includes('window.Learning.fullscreenButton()'));
assert.equal((draw.match(/id="saveGallery"/g)||[]).length,1);
assert(draw.indexOf('id="saveGallery"')<draw.indexOf('id="paper"'));
assert(draw.indexOf('id="saveStatus"')<draw.indexOf('id="paper"'));
const button=()=>({setAttribute(k,v){this[k]=v}});
const document={createElement:button,documentElement:{},fullscreenEnabled:false};
const ctx={window:{},document,Math};vm.createContext(ctx);vm.runInContext(read('learning/index.js'),ctx);
(async()=>{
 assert(ctx.window.Learning.fullscreenButton().hidden);
 document.fullscreenEnabled=true;document.documentElement.requestFullscreen=async()=>{document.fullscreenElement=document.documentElement};document.exitFullscreen=async()=>{document.fullscreenElement=null};
 const b=ctx.window.Learning.fullscreenButton();assert(!b.hidden);await b.onclick();assert(document.fullscreenElement);assert.equal(b['aria-label'],'Exit full screen');await b.onclick();assert(!document.fullscreenElement);
 console.log('PASS: responsive game navigation, visible gallery save above drawing, fullscreen API toggle and unsupported-browser fallback.');
})().catch(e=>{console.error(e);process.exitCode=1});
