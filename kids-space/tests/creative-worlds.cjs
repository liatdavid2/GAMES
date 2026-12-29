const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
class E{
 constructor(t){this.tagName=t;this.children=[];this.style={};this.textContent='';this.className='';this.hidden=false;this.disabled=false;this.attrs={};this.classList={add(){},toggle(){}}}
 append(...x){this.children.push(...x)}
 replaceChildren(...x){this.children=x;this.textContent=''}
 setAttribute(k,v){this.attrs[k]=v}
 click(){if(!this.disabled)this.onclick?.()}
}
const rootPath=path.join(__dirname,'..'),window={},document={createElement:t=>new E(t)},ctx={window,document,Math};vm.createContext(ctx);
for(const x of ['worlds/adventure/index.js','shared/creative-worlds.js','core/games.js'])vm.runInContext(fs.readFileSync(path.join(rootPath,x),'utf8'),ctx);
assert.equal(window.Games.catalog.length,13);
const find=(n,p)=>p(n)?n:n.children.map(x=>find(x,p)).find(Boolean);
const cls=(n,c)=>find(n,x=>x.className.split(' ').includes(c));
const txt=(n,t)=>find(n,x=>x.textContent===t);
function start(id){let active=false,stars=0,rounds=0;const root=new E('main'),game=window.Games.mount(id,root,{active:()=>active,reward:n=>stars+=n,progress:p=>rounds+=p.rounds||0,getProgress:()=>({rounds:5})});return{root,game,activate:v=>active=v,score:()=>[stars,rounds],tabs:cls(root,'cw-tabs').children,panels:cls(root,'cw-stage').children}}
let a=start('diy'),[build,cook,nails]=a.panels;
assert.equal(a.tabs.length,3);assert(!a.tabs.some(x=>x.textContent.includes('Build')));txt(build,'🩺 Stethoscope').click();assert.deepEqual(a.score(),[0,0]);a.activate(true);
txt(build,'🌡️ Thermometer').click();assert(cls(build,'cw-question').textContent.includes('1/4'));
for(const t of ['🩺 Stethoscope','🌡️ Thermometer','🔦 Exam light','🩹 Bandage'])txt(build,t).click();
assert.deepEqual(a.score(),[3,1]);assert(txt(build,'🩺 Stethoscope').disabled);
a.tabs[1].click();assert(build.hidden&&!cook.hidden);assert(txt(cook,'✓ Serve').disabled);txt(cook,'🌽 Corn').click();assert.equal(cls(cook,'cw-dish').children.length,1);
for(const t of ['🧀 Cheese','🧀 Cheese','🍅 Tomato','🍅 Tomato','🍄 Mushroom'])txt(cook,t).click();assert(!txt(cook,'✓ Serve').disabled);txt(cook,'✓ Serve').click();assert.deepEqual(a.score(),[6,2]);
a.tabs[2].click();assert(!nails.hidden&&cook.hidden);let hand=cls(nails,'cw-hand');for(const n of hand.children)n.click();txt(nails,'✨ Sparkle').click();hand.children[0].click();assert.equal(hand.children[0].textContent,'✨');txt(nails,'✓ Finish design').click();assert.deepEqual(a.score(),[9,3]);a.game.destroy();a.tabs[0].click();assert(!nails.hidden);
let s=start('science'),[mix,mag,circuit]=s.panels;s.activate(true);txt(mix,'Red').click();txt(mix,'Yellow').click();assert.deepEqual(s.score(),[3,1]);assert(!txt(mix,'Next color').disabled);txt(mix,'Next color').click();txt(mix,'Blue').click();txt(mix,'Yellow').click();assert.deepEqual(s.score(),[6,2]);
s.tabs[1].click();txt(mag,'Not attracted').click();assert(cls(mag,'cw-question').textContent.includes('1/6'));for(const v of [true,false,true,false,false,true])txt(mag,v?'🧲 Attracted':'Not attracted').click();assert.deepEqual(s.score(),[9,3]);
s.tabs[2].click();txt(circuit,'Connect battery').click();txt(circuit,'Connect bulb').click();s.activate(false);txt(circuit,'Close switch').click();assert.deepEqual(s.score(),[9,3]);s.activate(true);txt(circuit,'Close switch').click();assert.deepEqual(s.score(),[12,4]);txt(circuit,'Switch closed ✓').click();txt(circuit,'Close switch').click();assert.deepEqual(s.score(),[12,4]);
assert(cls(s.root,'cw-score').textContent.includes('9 activities'));console.log('PASS: Career and Science activities, recipe counts, doctor checkup, nail designs, color mixing, magnetic material sorting, circuit closure, pause and one-time rewards.');

let building=start('building');assert.equal(building.tabs.length,3);
for(let j=0;j<3;j++){
 const p=building.panels[j],stage=cls(p,'cw-blueprint'),palette=cls(p,'cw-part-palette');building.activate(true);building.tabs[j].click();
 const first=stage.children[0];building.activate(false);first.click();assert(!first.className.includes('assembled'));building.activate(true);
 const wrong=stage.children.find(x=>x.textContent!==first.textContent);wrong.click();assert(!wrong.className.includes('assembled'));
 for(const slot of stage.children){const name=slot.textContent;const part=palette.children.find(b=>b.textContent.startsWith(name+' '));assert(part);part.click();slot.click();assert(slot.className.includes('assembled'))}
 assert.deepEqual(building.score(),[(j+1)*3,j+1]);first.click();assert.deepEqual(building.score(),[(j+1)*3,j+1]);assert(txt(p,'↶ Undo').disabled);
}
console.log('PASS: palace, car, robot assembly, matching pieces, gating and cumulative rewards.');
