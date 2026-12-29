/* Native canvas simulates rendering and key/pointer events; no browser required. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this.events={};this.textContent='';this.className='';if(tag==='canvas')this.c=createCanvas(720,440)}
 append(...n){this.children.push(...n)}setAttribute(){}setPointerCapture(){}getContext(t){return this.c.getContext(t)}
 getBoundingClientRect(){return{left:0,top:0,width:720,height:440}}
 addEventListener(e,f){(this.events[e]??=[]).push(f)}removeEventListener(e,f){this.events[e]=(this.events[e]||[]).filter(x=>x!==f)}
 emit(e,data={}){for(const f of this.events[e]||[])f({preventDefault(){},pointerId:1,...data})}
}
const src=fs.readFileSync(path.join(__dirname,'..','worlds/adventure/index.js'),'utf8');
const gameSource=fs.readFileSync(path.join(__dirname,'..','core/games.js'),'utf8');
function harness(id,stored={level:1}){
 let active=false,frames=new Map(),clock=0,serial=0,rewards=0;
 const root=new El('section'),document=new El('document'),window={};document.createElement=t=>new El(t);
 const sandbox={window,document,requestAnimationFrame:f=>{frames.set(++serial,f);return serial},cancelAnimationFrame:id=>frames.delete(id),Math,console};
 vm.createContext(sandbox);vm.runInContext(src,sandbox);vm.runInContext(fs.readFileSync(path.join(__dirname,'..','shared/creative-worlds.js'),'utf8'),sandbox);vm.runInContext(gameSource,sandbox);
 assert.equal(window.Games.catalog.length,13);
 const game=window.Games.mount(id,root,{active:()=>active,reward:n=>rewards+=n,getProgress:()=>({...stored}),progress:patch=>{stored.level=Math.max(stored.level,patch.level||1);stored.rounds=(stored.rounds||0)+(patch.rounds||0)},notify(){}});
 const canvas=root.children[1],controls=root.children[2],score=root.children[0].children[0];
 const advance=n=>{for(let i=0;i<n;i++){clock+=16.67;const current=[...frames.entries()];frames.clear();for(const [,f] of current)f(clock)}};
 const hash=()=>require('node:crypto').createHash('sha256').update(canvas.c.toBuffer('image/png')).digest('hex');
 return {game,root,document,canvas,controls,score,advance,hash,frames,rewards:()=>rewards,activate:()=>active=true,deactivate:()=>active=false}
}
for(const id of ['bubble-world','robot-jump','adventure-world','monster-truck']){
 const h=harness(id);h.advance(1);const before=h.hash();const key=id==='bubble-world'?' ': 'ArrowRight';
 h.document.emit('keydown',{key});h.advance(15);assert.equal(h.hash(),before,id+' must not move during a quiz');
 h.activate();
 if(id==='bubble-world'){h.canvas.emit('pointerdown',{clientX:360,clientY:80})}else{h.controls.children[1].emit('pointerdown')}
 h.advance(15);assert.notEqual(h.hash(),before,id+' responds to touch');
 h.deactivate();h.advance(1);const paused=h.hash();h.advance(15);assert.equal(h.hash(),paused,id+' freezes during learning');
 h.activate();h.controls.children.at(-1).onclick();h.advance(1);assert.equal(h.score.textContent.includes('1'),true);
 h.game.destroy();assert.equal(h.frames.size,0);assert.equal((h.document.events.keydown||[]).length,0);
}
console.log('PASS: four new games mounted, canvas rendered, touch controls, quiz freeze, restart and cleanup; thirteen games in catalog.');

for(const id of ['bubble-world','robot-jump','adventure-world','monster-truck']){
 const h=harness(id,{level:4});h.advance(1);assert.match(h.score.textContent,/(Level|Track) 4/);h.game.destroy()
}
const saved={level:1};let truck=harness('monster-truck',saved);truck.activate();truck.controls.children[1].emit('pointerdown');truck.advance(750);assert.equal(saved.level,2);assert.equal(saved.rounds,1);truck.game.destroy();
truck=harness('monster-truck',saved);truck.advance(1);assert.match(truck.score.textContent,/Track 2/);truck.game.destroy();
console.log('PASS: all adventure games restore saved levels; finishing a truck track unlocks the next track on reopen.');
