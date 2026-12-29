/* Native canvas test for Snake movement, score, persistence and quiz pause. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.textContent='';this.className='';this.style={};if(tag==='canvas')this.canvas=createCanvas(600,420)}
 append(...x){this.children.push(...x)}setAttribute(){}setPointerCapture(){}getContext(t){return this.canvas.getContext(t)}
}
let timer,cleared=false,keys,removed=false,active=true,stars=0,best=0,randomCalls=0;
const document={createElement:t=>new El(t),addEventListener:(e,f)=>{if(e==='keydown')keys=f},removeEventListener:(e,f)=>{if(e==='keydown'&&f===keys)removed=true}};
const math=Object.create(Math);math.random=()=>randomCalls++===0?147.5/277:0;
const window={},ctx={window,document,Math:math,setInterval:f=>{timer=f;return 1},clearInterval:()=>{cleared=true}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'..','core/games.js'),'utf8'),ctx);
assert(window.Games.catalog.some(g=>g.id==='snake'));assert(!window.Games.catalog.some(g=>g.id==='bubbles'));
const root=new El('section'),game=window.Games.mount('snake',root,{active:()=>active,reward:n=>stars+=n,progress:p=>best=Math.max(best,p.best||0),getProgress:()=>({best:6})});
const score=root.children[0].children[0],canvas=root.children[1],dpad=root.children[2],status=root.children[3],restart=root.children[4].children[0];
assert.match(score.textContent,/Best: 6/);
const before=canvas.canvas.toBuffer('image/png');timer();assert.deepEqual(canvas.canvas.toBuffer('image/png'),before);
active=false;dpad.children[3].onclick();timer();assert.deepEqual(canvas.canvas.toBuffer('image/png'),before);
active=true;dpad.children[3].onclick();timer();assert.equal(stars,1);assert.equal(best,1);assert.match(score.textContent,/🍎 1/);
active=false;game.pause();const paused=canvas.canvas.toBuffer('image/png');timer();timer();assert.deepEqual(canvas.canvas.toBuffer('image/png'),paused);
active=true;for(let i=0;i<22;i++)timer();assert.match(status.textContent,/Nice try/);restart.onclick();assert.match(score.textContent,/🍎 0/);assert.match(score.textContent,/Best: 6/);
canvas.onpointerdown({clientX:100,clientY:100,pointerId:1});canvas.onpointerup({clientX:100,clientY:40});timer();assert.equal(status.textContent,'Collect apples!');
game.destroy();assert(cleared&&removed);
console.log('PASS: snake catalog replacement, apple collection, score, touch, wall collision, restart, quiz freeze and cleanup.');
