/* Lightweight DOM harness: runs the real app timer with a simulated clock. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
class Element {
 constructor(tag='div'){this.tagName=tag;this.children=[];this.className='';this.textContent='';this.style={setProperty(){}};this.classList={toggle(){},add(){},remove(){}};this.disabled=false;this.open=false}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=[...nodes]}
 setAttribute(){}
 addEventListener(){}
 showModal(){this.open=true}
 close(){this.open=false}
}
const files=['learning/index.js','core/app.js'].map(x=>fs.readFileSync(path.join(__dirname,'..',x),'utf8'));
const walk=(e,p)=>{if(p(e))return e;for(const c of e.children||[]){const r=walk(c,p);if(r)return r}};
function harness(initial,realCatalog=false){
 let ms=0,cb,gameApi,storage=new Map();if(initial)storage.set('kids-space-v1',JSON.stringify(initial));
 const nodes=Object.fromEntries(['#app','#modal','#modalBody','#profileBtn','#timer b','#timer','#toast','#homeBtn','#parentBtn'].map(x=>[x,new Element()]));
 const window={addEventListener(){}},games=[{id:'memory',title:'Memory Match',desc:'Find pairs',icon:'🦊',a:'blue',b:'red',small:'✦',tiny:'✦'},{id:'diamonds',title:'Diamond Quest',desc:'Find gems',icon:'💎'}];
 const document={querySelector:s=>nodes[s],createElement:t=>new Element(t),createTextNode:t=>new Element('#text'),addEventListener(){},visibilityState:'visible'};
 const context={window,document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},crypto:require('node:crypto').webcrypto,performance:{now:()=>ms},navigator:{},location:{protocol:'https:'},Games:{catalog:games,mount(id,root,api){gameApi=api;return{destroy(){},pause(){}}}},setInterval:f=>{cb=f},setTimeout(){},clearTimeout(){},confirm:()=>true,console,Math,Date};
 vm.createContext(context);vm.runInContext(files[0],context);context.Learning=window.Learning;if(realCatalog){for(const f of ['worlds/adventure/index.js','shared/creative-worlds.js','core/games.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),context);context.Games.catalog=context.window.Games.catalog;}vm.runInContext(files[1],context);
 return {nodes,gameApi:()=>gameApi,advance(seconds){for(let i=0;i<seconds;i++){ms+=1000;cb()}},state(){return JSON.parse(storage.get('kids-space-v1'))},openGame(name='Memory Match'){const hub=walk(nodes['#app'],e=>e.className==='gamecard'&&walk(e,x=>x.textContent==='Adventure World'));if(hub)hub.onclick();const game=walk(nodes['#app'],e=>e.className==='gamecard'&&walk(e,x=>x.textContent===name));game.onclick()},findText(text){return walk(nodes['#modalBody'],e=>e.textContent===text)}};
}
function answer(t,label){const choices=walk(t.nodes['#modalBody'],e=>e.className==='quizchoices');assert(!t.findText(label));const before=t.state().profiles[0].stats.correct;for(const b of choices.children){b.onclick();if(!t.nodes['#modal'].open)break;assert(b.disabled);assert(t.gameApi().active()===false)}assert(!t.nodes['#modal'].open);assert(t.gameApi().active());assert.equal(t.state().profiles[0].stats.correct,before+1);for(const b of choices.children)b.onclick();assert.equal(t.state().profiles[0].stats.correct,before+1)}
let t=harness();assert.equal(t.state().profiles[0].learningEnabled,true);assert.equal(t.state().profiles[0].games.memory.mode,'mixed');t.openGame();assert(t.nodes['#modal'].open);assert(t.findText('🔢 Math time!'));t.advance(30);assert.equal(t.state().profiles[0].stats.since,0);answer(t,'Start game');t.advance(299);assert.equal(t.nodes['#modal'].open,false);t.advance(1);assert(t.findText('🔤 English time!'));answer(t,'Back to game');t.advance(300);assert(t.findText('🔢 Math time!'));
let s=harness().state();s.profiles[0].learningEnabled=false;let off=harness(s);off.openGame();off.advance(650);assert.equal(off.nodes['#modal'].open,false);assert.equal(off.state().profiles[0].stats.since,0);
s=harness().state();s.profiles[0].games.memory.mode='off';let perGame=harness(s);perGame.openGame();perGame.advance(650);assert.equal(perGame.nodes['#modal'].open,false);
s=harness().state();s.profiles[0].games.memory.mode='english';let en=harness(s);en.openGame();assert(en.findText('🔤 English time!'));answer(en,'Start game');en.advance(300);assert(en.findText('🔤 English time!'));
s=harness().state();s.profiles[0].games.memory.mode='choose';s.profiles[0].interval=15;delete s.profiles[0].learningEnabled;let migrated=harness(s);assert.equal(migrated.state().profiles[0].games.memory.mode,'mixed');migrated.openGame();assert(migrated.nodes['#modal'].open);
let cross=harness();cross.openGame();answer(cross,'Start game');cross.advance(200);cross.nodes['#homeBtn'].onclick();cross.openGame();assert(cross.nodes['#modal'].open);answer(cross,'Start game');cross.advance(299);assert(!cross.nodes['#modal'].open);cross.advance(1);assert(cross.nodes['#modal'].open);
console.log('PASS: entry exercise, correct answer gate, five-minute quiz, alternating subjects, global/per-game opt-out, English-only, migration and re-entry.');

let family=harness().state();let child2=JSON.parse(JSON.stringify(family.profiles[0]));child2.id='sibling-2';child2.name='Sibling';family.profiles.push(child2);family.profiles.forEach(p=>p.learningEnabled=false);
let one=harness(family);one.openGame();one.gameApi().progress({level:4,rounds:3});one.gameApi().reward(5);one.nodes['#homeBtn'].onclick();
let savedFamily=one.state();assert.equal(savedFamily.profiles[0].progress.games.memory.level,4);assert.equal(savedFamily.profiles[0].stats.stars,5);
let reload=harness(savedFamily);reload.openGame();assert.equal(reload.gameApi().getProgress().level,4);
savedFamily.active='sibling-2';let two=harness(savedFamily);two.openGame();assert.equal(two.gameApi().getProgress().level,1);two.gameApi().progress({level:2});assert.equal(two.state().profiles[0].progress.games.memory.level,4);
console.log('PASS: app profile storage, reopening saved progress, isolated sibling game state.');

let old=harness().state();old.profiles[0].games.bubbles={enabled:false,mode:'english'};delete old.profiles[0].games.snake;let updated=harness(old).state();assert.equal(updated.profiles[0].games.snake.enabled,false);assert.equal(updated.profiles[0].games.snake.mode,'english');console.log('PASS: Bubble Pop parental settings migrate to Snake.');
let players=harness().state();players.profiles[0].name='Older';players.profiles[0].stats.stars=9;players.profiles[0].stats.seconds=120;
const younger=JSON.parse(JSON.stringify(players.profiles[0]));younger.id='child-younger';younger.name='Younger';younger.age=3;younger.stats.seconds=40;younger.stats.stars=2;players.profiles.push(younger);players.pin={salt:'test',hash:'test'};
const selectPlayer=harness(players);selectPlayer.nodes['#profileBtn'].onclick();assert(selectPlayer.findText('Choose your player'));const playerList=walk(selectPlayer.nodes['#modalBody'],e=>e.className==='profilelist player-list');assert.equal(playerList.children.length,2);playerList.children[1].onclick();
assert.equal(selectPlayer.state().active,'child-younger');assert.equal(selectPlayer.state().profiles[0].stats.seconds,120);assert.equal(selectPlayer.state().profiles[1].stats.seconds,40);assert.equal(selectPlayer.state().profiles[0].stats.stars,9);assert.equal(selectPlayer.state().profiles[1].stats.stars,2);assert.equal(selectPlayer.nodes['#modal'].open,false);
selectPlayer.nodes['#profileBtn'].onclick();walk(selectPlayer.nodes['#modalBody'],e=>e.className==='profilelist player-list').children[0].onclick();assert.equal(selectPlayer.state().active,players.profiles[0].id);
selectPlayer.nodes['#parentBtn'].onclick();assert(selectPlayer.findText('🔒 Parent access'));assert(!selectPlayer.findText('Add profile'));
console.log('PASS: sibling switching without parent PIN, separate scores and time, Parent Settings still PIN protected.');

const cards=(node)=>{let out=[];if(node.className==='gamecard')out.push(node);for(const ch of node.children||[])out.push(...cards(ch));return out};
const titles=(t)=>cards(t.nodes['#app']).map(c=>walk(c,e=>e.tagName==='h3').textContent);
const grouped=harness(undefined,true);
assert.deepEqual(titles(grouped),['AR World','Draw World','Career World','Building World','Science World','Adventure World']);
cards(grouped.nodes['#app']).at(-1).onclick();
assert.deepEqual(titles(grouped),['Bubble Match','Robot Jump','Island Quest','Monster Truck','Diamond Quest','Memory Match','Snake','Pattern Magic']);
let before=grouped.state().profiles[0].stats.seconds;grouped.advance(30);assert.equal(grouped.state().profiles[0].stats.seconds,before);
grouped.openGame('Island Quest');assert(grouped.nodes['#modal'].open);answer(grouped,'Start game');grouped.gameApi().progress({level:4});
assert.equal(grouped.state().profiles[0].progress.games['adventure-world'].level,4);
walk(grouped.nodes['#app'],e=>e.className.includes('nav-home')).onclick();assert.equal(titles(grouped).length,8);
walk(grouped.nodes['#app'],e=>e.textContent==='← Home').onclick();assert.equal(titles(grouped).length,6);
const lockedState=grouped.state();lockedState.profiles[0].games.snake.enabled=false;
const lockedGame=harness(lockedState,true);cards(lockedGame.nodes['#app']).at(-1).onclick();assert(cards(lockedGame.nodes['#app']).find(c=>walk(c,x=>x.textContent==='Snake')).disabled);
for(const g of ['bubble-world','robot-jump','adventure-world','monster-truck','diamonds','memory','snake','pattern'])lockedState.profiles[0].games[g].enabled=false;
const lockedHub=harness(lockedState,true);assert(cards(lockedHub.nodes['#app']).at(-1).disabled);
console.log('PASS: six-world launcher, eight Adventure games, existing IDs and progress, parent locks, learning gate and return navigation.');

let oldBuild=grouped.state();delete oldBuild.profiles[0].games.building;oldBuild.profiles[0].games.diy={enabled:false,mode:'math'};const migratedBuild=harness(oldBuild,true);assert.equal(migratedBuild.state().profiles[0].games.building.enabled,false);assert.equal(migratedBuild.state().profiles[0].games.building.mode,'math');console.log('PASS: legacy DIY controls migrate to Building World.');
