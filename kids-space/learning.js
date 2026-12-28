/* Offline English-language learning and age-aware question engine. */
(function(){
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const pictures=[['cat','🐱'],['dog','🐶'],['sun','☀️'],['fish','🐟'],['apple','🍎'],['star','⭐'],['moon','🌙'],['bird','🐦'],['car','🚗'],['flower','🌷'],['red','🔴'],['blue','🔵'],['ball','⚽'],['egg','🥚'],['tree','🌳'],['book','📖'],['bee','🐝'],['cake','🍰'],['duck','🦆'],['train','🚂'],['banana','🍌'],['shoe','👟'],['rain','🌧️'],['key','🔑']];
const vocabulary=[['school','A place where children learn'],['friend','Someone you like and enjoy spending time with'],['happy','Feeling glad'],['water','A clear liquid we drink'],['bread','Food made from flour and baked'],['house','A building people live in'],['window','An opening with glass in a wall'],['chair','Something you sit on'],['green','The color of most leaves'],['yellow','The color of a ripe lemon'],['morning','The first part of the day'],['night','The time when it is dark outside'],['small','The opposite of big'],['big','The opposite of small'],['run','Move quickly on your feet'],['jump','Push yourself up into the air'],['cold','The opposite of hot'],['teacher','A person who helps students learn'],['library','A place to borrow books'],['pencil','Something you use to write and erase']];
const advanced=[
['beautiful','Look at that ___ rainbow!',['hungry','square','asleep']],
['because','I wore my coat ___ it was cold.',['under','blue','always']],
['together','We worked ___ as a team.',['yellow','somebody','never']],
['tomorrow','The day after today is ___.',['yesterday','tonight','afternoon']],
['yesterday','The day before today was ___.',['tomorrow','tonight','next']],
['library','You can borrow books from a ___.',['bakery','station','garage']],
['different','These two shapes are not the same; they are ___.',['equal','identical','similar']],
['usually','I ___ brush my teeth before bed.',['neither','recent','until']],
['important','It is ___ to look both ways before crossing.',['empty','tiny','silent']],
['question','A sentence that asks for information is a ___.',['story','answer','command']],
['answer','A reply to a question is an ___.',['example','alphabet','animal']],
['weather','Rain, sunshine and wind are types of ___.',['music','sports','food']],
['between','The middle chair is ___ the other two.',['above','behind','without']],
['healthy','Eating a variety of nutritious foods helps you stay ___.',['broken','empty','late']],
['remember','The opposite of forget is ___.',['repeat','remove','return']],
['quiet','Please be ___ while the baby sleeps.',['noisy','bright','busy']],
['went','Yesterday I ___ to the park.',['go','going','goes']],
['children','The plural of child is ___.',['childs','childes','childrens']],
['their','The students packed ___ bags.',['there','they','them']],
['were','The birds ___ flying above the trees.',['was','is','be']]
];
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const effectiveAge=(age,level)=>Math.max(3,Math.min(12,(Number(age)||6)+(level==='easy'?-2:level==='hard'?2:0)));
const pick=a=>a[rand(0,a.length-1)];
const uniqueChoices=(answer,others)=>shuffle([answer,...shuffle([...new Set(others)].filter(v=>v!==answer)).slice(0,3)]);
function english(age,level){
 const tier=effectiveAge(age,level);
 if(tier<=4){
  const letter=pick(alphabet),lower=tier===4&&Math.random()<.45,answer=lower?letter.toLowerCase():letter;
  return {subject:'english',kind:'trace-letter',trace:letter,prompt:letter+' = ?',answer,options:uniqueChoices(answer,alphabet.map(c=>lower?c.toLowerCase():c))};
 }
 if(tier<=6){
  const entry=pick(pictures),word=entry[0],letter=word[0].toUpperCase();
  if(tier===5||Math.random()<.6){
   return {subject:'english',kind:'first-letter',prompt:entry[1]+'  _'+word.slice(1),answer:letter,options:uniqueChoices(letter,alphabet)};
  }
  const other=pictures.filter(p=>p[0][0]!==word[0]);
  return {subject:'english',kind:'starts-with',prompt:letter+' → ?',answer:word,options:uniqueChoices(word,other.map(p=>p[0]))};
 }
 if(tier<=9){
  if(Math.random()<.5){const entry=pick(pictures);return {subject:'english',kind:'picture-word',prompt:entry[1]+' = ?',answer:entry[0],options:uniqueChoices(entry[0],pictures.map(p=>p[0]))}}
  const entry=pick(vocabulary);return {subject:'english',kind:'definition',prompt:entry[1]+' = ?',answer:entry[0],options:uniqueChoices(entry[0],vocabulary.map(p=>p[0]))};
 }
 const entry=pick(advanced);return {subject:'english',kind:'sentence',prompt:entry[1],answer:entry[0],options:shuffle([entry[0],...entry[2]])};
}
function math(age,level){
 const tier=effectiveAge(age,level);let a,b,answer,prompt,kind='arithmetic',objects;
 if(tier<=4){
  answer=rand(1,tier===3?5:10);const icon=pick(['⭐','🍎','🐟','🦋','🌷','🚗','⚽','🍌','🐱','🟣']);
  objects=Array(answer).fill(icon);prompt=objects.join(' ')+' = ?';kind='count';
  if(Math.random()<.25){const digit=String(answer),range=Array.from({length:tier===3?5:10},(_,i)=>String(i+1));return {subject:'math',kind:'trace-number',trace:digit,prompt:digit+' = ?',answer:digit,options:uniqueChoices(digit,range)}}
 }else if(tier<=6){
  const limit=tier===5?10:20;
  if(Math.random()<.5){a=rand(1,limit-1);b=rand(1,limit-a);answer=a+b;prompt=a+' + '+b+' = ?'}
  else{a=rand(2,limit);b=rand(1,a);answer=a-b;prompt=a+' − '+b+' = ?'}
 }else if(tier<=8){
  const limit=tier===7?5:10;a=rand(2,limit);b=rand(2,limit);
  if(Math.random()<.5){answer=a*b;prompt=a+' × '+b+' = ?'}else{answer=a;prompt=(a*b)+' ÷ '+b+' = ?'}
 }else if(tier<=10){
  const limit=tier===9?12:25;const op=pick(['+','−','×','÷']);
  if(op==='+'){a=rand(10,tier===9?100:250);b=rand(10,tier===9?100:250);answer=a+b}
  if(op==='−'){a=rand(20,tier===9?100:250);b=rand(1,a);answer=a-b}
  if(op==='×'){a=rand(2,limit);b=rand(2,12);answer=a*b}
  if(op==='÷'){answer=rand(2,limit);b=rand(2,12);a=answer*b}
  prompt=a+' '+op+' '+b+' = ?';
 }else{
  const op=pick(['+','−','×','÷','%']);const limit=tier===11?50:100;
  if(op==='+'){a=rand(100,limit*10);b=rand(10,limit*5);answer=a+b;prompt=a+' + '+b+' = ?'}
  if(op==='−'){a=rand(100,limit*10);b=rand(1,a);answer=a-b;prompt=a+' − '+b+' = ?'}
  if(op==='×'){a=rand(2,limit);b=rand(2,tier===11?12:20);answer=a*b;prompt=a+' × '+b+' = ?'}
  if(op==='÷'){answer=rand(2,limit);b=rand(2,tier===11?12:20);a=answer*b;prompt=a+' ÷ '+b+' = ?'}
  if(op==='%'){a=rand(2,20)*20;b=pick([10,20,25,50]);answer=a*b/100;prompt=b+'% × '+a+' = ?'}
 }
 const min=kind==='count'?1:0,max=kind==='count'?(tier===3?5:10):Math.max(10,answer+Math.max(5,Math.min(20,Math.ceil(answer*.2))));
 const span=kind==='count'?10:Math.max(5,Math.min(20,Math.ceil(answer*.2)));
 const candidates=Array.from({length:Math.min(max,answer+span)-Math.max(min,answer-span)+1},(_,i)=>String(Math.max(min,answer-span)+i));
 const visualOperands=tier===5&&kind==='arithmetic'?{a,b,op:prompt.includes(' + ')?'+':'−'}:undefined;return {subject:'math',kind,prompt,objects,visualOperands,answer:String(answer),options:uniqueChoices(String(answer),candidates)};
}
/* Shared quiz visual for all games. Optional finger/mouse tracing is practice,
   independent of the multiple-choice answer. No text-to-speech or external assets. */
function renderPrompt(q,className){
 const box=document.createElement('div');box.className=className;
 if(q.kind==='count'&&Array.isArray(q.objects)){
  const grid=document.createElement('div');grid.className='question-objects';grid.setAttribute('aria-label','Count the pictures');for(const icon of q.objects){const item=document.createElement('span');item.textContent=icon;grid.append(item)}
  const mark=document.createElement('div');mark.className='question-mark';mark.textContent='= ?';box.append(grid,mark);
 }else if(q.visualOperands){
  const {a,b,op}=q.visualOperands,row=document.createElement('div');row.className='visual-arithmetic';
  const pile=(n,removed=0)=>{const e=document.createElement('div');e.className='visual-pile';for(let i=0;i<n;i++){const dot=document.createElement('span');dot.className=i>=n-removed?'removed':'';dot.textContent='●';e.append(dot)}return e};
  row.append(pile(a,op==='−'?b:0));if(op==='+'){const plus=document.createElement('span');plus.textContent='+';row.append(plus,pile(b))}
  const equation=document.createElement('div');equation.className='visual-equation';equation.textContent=q.prompt;box.append(row,equation);
 }else if(q.kind==='trace-letter'||q.kind==='trace-number'){
  const trace=document.createElement('canvas');trace.className='letter-trace';trace.width=240;trace.height=150;trace.setAttribute('aria-label','Trace '+q.trace);
  const g=trace.getContext?.('2d');
  if(!g){box.textContent=q.prompt;return box}
  g.fillStyle='#f7f4ff';g.fillRect(0,0,240,150);g.font='bold '+(q.trace.length>1?'100':'125')+'px system-ui, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e0d6f5';g.strokeStyle='#a59ac2';g.lineWidth=2;g.setLineDash([4,4]);g.fillText(q.trace,120,82);g.strokeText(q.trace,120,82);g.setLineDash([]);let last=null;
  const point=e=>{const r=trace.getBoundingClientRect();return [(e.clientX-r.left)*240/r.width,(e.clientY-r.top)*150/r.height]};
  trace.onpointerdown=e=>{e.preventDefault();trace.setPointerCapture(e.pointerId);last=point(e);g.fillStyle='#7755cf';g.beginPath();g.arc(last[0],last[1],5,0,Math.PI*2);g.fill()};
  trace.onpointermove=e=>{if(!last)return;const p=point(e);g.strokeStyle='#7755cf';g.lineWidth=10;g.lineCap='round';g.beginPath();g.moveTo(...last);g.lineTo(...p);g.stroke();last=p};
  trace.onpointerup=trace.onpointercancel=trace.onlostpointercapture=()=>{last=null};
  const mark=document.createElement('div');mark.className='question-mark';mark.textContent='= ?';box.append(trace,mark);
 }else{box.textContent=q.prompt;if(q.subject==='math'||['first-letter','starts-with','picture-word'].includes(q.kind))box.className+=' visual-equation'}
 return box;
}
function question(subject,profile){const custom=(profile.custom||[]).filter(q=>q.subject===subject);if(custom.length&&Math.random()<.45){const q=custom[rand(0,custom.length-1)];return {...q,options:shuffle(q.options)}}return subject==='english'?english(profile.age,profile.level):math(profile.age,profile.level)}
/* Progress belongs to the local profile, never to the browser globally. */
const progressNumber=(v,max=1000000000)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
function progress(p){if(!p.progress||typeof p.progress!=='object'||Array.isArray(p.progress))p.progress={};const x=p.progress;for(const key of ['games','learning'])if(!x[key]||typeof x[key]!=='object'||Array.isArray(x[key]))x[key]={};return x}
function gameProgress(p,id){const all=progress(p).games;let r=Object.hasOwn(all,id)?all[id]:null;if(!r||typeof r!=='object')r=all[id]={};r.level=Math.max(1,progressNumber(r.level,1000));for(const key of ['visits','stars','best','rounds','correct'])r[key]=progressNumber(r[key]);return r}
function updateGame(p,id,change){const r=gameProgress(p,id);if(change.level!==undefined)r.level=Math.max(r.level,progressNumber(change.level,1000));if(change.best!==undefined)r.best=Math.max(r.best,progressNumber(change.best));for(const k of ['visits','stars','rounds','correct'])if(change[k]!==undefined)r[k]=progressNumber(r[k]+progressNumber(change[k]));if(r.visits===0)r.visits=1;return r}
function topic(q){if(q.id)return 'Custom';if(q.subject==='math'){if(q.kind==='count')return 'Counting';if(q.kind==='trace-number')return 'Numbers';if(q.prompt.includes('%'))return 'Percentages';if(q.prompt.includes(' + '))return 'Addition';if(q.prompt.includes(' − '))return 'Subtraction';if(q.prompt.includes(' × '))return 'Multiplication';if(q.prompt.includes(' ÷ '))return 'Division';return 'Math'}return ({'trace-letter':'Letters','first-letter':'First letters','starts-with':'Starting letters','picture-word':'Vocabulary','definition':'Vocabulary','sentence':'Sentences'})[q.kind]||'English'}
function recordAnswer(p,q,first,correct){const all=progress(p).learning;const subject=q.subject==='math'?'math':'english';const group=all[subject]||(all[subject]={});const key=topic(q),r=group[key]||(group[key]={attempted:0,firstCorrect:0,solved:0});if(first){r.attempted=progressNumber(r.attempted)+1;if(correct)r.firstCorrect=progressNumber(r.firstCorrect)+1}if(correct)r.solved=progressNumber(r.solved)+1;}
function fullscreenButton(){
 const b=document.createElement('button');b.type='button';b.className='fullscreen-btn';b.textContent='⛶';b.setAttribute('aria-label','Full screen');b.title='Full screen';
 b.hidden=!(document.fullscreenEnabled&&document.documentElement?.requestFullscreen);
 b.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{} b.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen');b.title=document.fullscreenElement?'Exit full screen':'Full screen';};
 return b;
}
window.Learning={fullscreenButton,question,math,english,shuffle,renderPrompt,progress,gameProgress,updateGame,recordAnswer,topic};
})();

/* Shared wall-clock learning deadline, independent of progress writes. */
window.LearningClock=(()=>{const prefix='kids-space-learning-deadline-v42:';const memory={};const minutes=p=>[2,3,5,10].includes(Number(p.interval))?Number(p.interval):2;const key=p=>prefix+p.id;function read(p){try{return JSON.parse(localStorage.getItem(key(p)))||memory[key(p)]}catch{return memory[key(p)]}}function reset(p){const r={interval:minutes(p),due:Date.now()+minutes(p)*60000};memory[key(p)]=r;try{localStorage.setItem(key(p),JSON.stringify(r))}catch{}return r.due}function deadline(p){const r=read(p);return r&&r.interval===minutes(p)&&Number.isFinite(r.due)?r.due:reset(p)}return {deadline,reset,due:p=>Date.now()>=deadline(p),prefix};})();
