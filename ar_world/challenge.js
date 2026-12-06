(() => {
'use strict';
const ADVANCED=new URLSearchParams(location.search).get('age')==='6';
const INTERVAL=120000,KEY='arworld.learning.v1'+(ADVANCED?'.6':'');
let state={elapsed:0,count:0,question:null};
try{const stored=JSON.parse(sessionStorage.getItem(KEY)||'null');if(stored&&Number.isFinite(stored.elapsed)&&Number.isFinite(stored.count))state=stored;}catch{}
const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(state));}catch{}};
const words=['אפס','אחת','שתיים','שלוש','ארבע','חמש','שש','שבע','שמונה','תשע','עשר'];
const random=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=random(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;}
const validNumber=n=>Number.isInteger(n)&&n>=0&&n<=10;
function options(answer,max=10){
 const set=new Set([answer]);while(set.size<3){const n=max===20?random(Math.max(0,answer-4),Math.min(max,answer+4)):random(0,max);set.add(n);}
 return shuffle([...set]);
}
function mathQuestion(){
 const ops=['+','−','×','÷'];
 if(!Array.isArray(state.ops)||!state.ops.length||!state.ops.every(op=>ops.includes(op)))state.ops=shuffle(ops);
 const op=state.ops.pop();let a,b,answer;
 if(op==='+'){a=random(1,19);b=random(1,20-a);answer=a+b;}
 else if(op==='−'){a=random(1,20);b=random(1,a);answer=a-b;}
 else if(op==='×'){a=random(2,10);b=random(2,Math.floor(20/a));answer=a*b;}
 else {b=random(2,10);answer=random(2,Math.floor(20/b));a=b*answer;}
 return {version:3,phase:'math',op,a,b,answer,options:options(answer,20)};
}
function makeQuestion(){
 if(ADVANCED)return mathQuestion();
 if(!Array.isArray(state.deck)||!state.deck.length||!state.deck.every(validNumber))state.deck=shuffle(Array.from({length:11},(_,i)=>i));
 const answer=state.deck.pop();
 return {version:2,phase:'number',answer,options:options(answer)};
}
// Keep pending questions only if they match the selected activity and range.
function validQuestion(q){
 const max=ADVANCED?20:10;
 const inRange=n=>Number.isInteger(n)&&n>=0&&n<=max;
 if(!q||!inRange(q.answer)||!Array.isArray(q.options)||q.options.length!==3||!q.options.every(inRange)||new Set(q.options).size!==3||!q.options.includes(q.answer))return false;
 if(!ADVANCED)return q.version===2&&['number','trace'].includes(q.phase);
 if(q.version!==3||q.phase!=='math'||!inRange(q.a)||!inRange(q.b))return false;
 return q.op==='+'?q.a+q.b===q.answer:q.op==='−'?q.a-q.b===q.answer:q.op==='×'?q.a*q.b===q.answer:q.op==='÷'&&q.b!==0&&q.a/q.b===q.answer;
}
if(state.question&&!validQuestion(state.question)){state.question=makeQuestion();save();}
const style=document.createElement('style');style.textContent=`
#arworld-challenge{box-sizing:border-box;border:0;border-radius:28px;max-width:min(92vw,490px);width:490px;max-height:94dvh;padding:clamp(16px,4vw,28px);background:linear-gradient(160deg,#faf2ff,#f6e9ff 70%,#fff6e9);color:#32166b;box-shadow:0 18px 80px #13072c88;font-family:system-ui,Arial,sans-serif;text-align:center;overflow:auto;direction:rtl}
#arworld-challenge:not([open]){display:none!important}#arworld-challenge[open]{display:block}#arworld-challenge::backdrop{background:#140a308c;backdrop-filter:blur(6px)}
#arworld-challenge *{box-sizing:border-box}
#arworld-challenge h2{font-size:clamp(23px,5vw,33px);margin:2px 0 6px}
#arworld-challenge .robot-challenge{width:105px;height:90px;object-fit:contain;mix-blend-mode:multiply;margin:auto;display:block}
#arworld-challenge .prompt{font-size:clamp(23px,6vw,34px);font-weight:900;line-height:1.25;margin:10px 0;direction:rtl}
#arworld-challenge .math-prompt{direction:ltr;font-size:clamp(31px,9vw,48px);white-space:nowrap;font-variant-numeric:tabular-nums}
#arworld-challenge .step{font-size:14px;font-weight:750;color:#7352a2;margin:4px 0}
#arworld-challenge .answer-row{display:flex;justify-content:center;gap:10px;margin:18px 0;direction:ltr}
#arworld-challenge button{font:inherit;cursor:pointer;color:#301560;min-height:44px;box-shadow:none}
#arworld-challenge .answer{font-size:clamp(26px,7vw,42px);font-weight:900;flex:1;max-width:105px;aspect-ratio:1;background:#dac2ff;border:2px solid #fff;border-radius:20px;padding:6px}
#arworld-challenge .answer:nth-child(1){background:#ffe09c}#arworld-challenge .answer:nth-child(3){background:#9ce9e9}
#arworld-challenge .answer:disabled{opacity:.52;cursor:default}
#arworld-challenge .answer.right{background:#8cf0ae;opacity:1}
#arworld-challenge .feedback{font-weight:750;min-height:28px;margin:10px 0}
#arworld-challenge .speak,#arworld-challenge .trace-reset,#arworld-challenge .trace-help{border:1px solid #cbb2ee;background:white;border-radius:100px;padding:8px 14px;margin:3px}
#arworld-challenge .number-clue{font-size:clamp(38px,12vw,64px);font-weight:900;line-height:1.1;color:#7132bb;margin:10px auto;direction:ltr}
#arworld-challenge .trace-note{font-size:15px;font-weight:700;color:#7352a2;margin:6px 0}
#arworld-challenge .trace-progress{height:10px;width:min(100%,245px);display:block;margin:8px auto;accent-color:#7132bb}
#arworld-challenge .trace-canvas{width:min(100%,290px);height:auto;aspect-ratio:1;border:2px solid #c7a6f1;border-radius:20px;background:white;display:block;margin:8px auto;touch-action:none}
#arworld-challenge .continue{display:block;width:100%;border:0;border-radius:16px;background:#7132bb;color:white;padding:12px;font-size:19px;font-weight:900;margin-top:12px}
#arworld-challenge .continue[hidden]{display:none}
#arworld-challenge button:focus-visible{outline:3px solid #7837e0;outline-offset:3px}
`;document.head.append(style);
const dialog=document.createElement('dialog');dialog.id='arworld-challenge';dialog.setAttribute('aria-labelledby','challenge-title');
dialog.innerHTML='<img class="robot-challenge" src="../assets/worlds/robot.webp" alt=""><h2 id="challenge-title">אתגר המספרים!</h2><div class="step"></div><div class="prompt"></div><button type="button" class="speak">🔊 השמעת השאלה</button><div class="task"></div><div class="feedback" role="status" aria-live="polite"></div><button type="button" class="continue" hidden>המשך למשחק ✨</button>';
document.body.append(dialog);
const step=dialog.querySelector('.step'),prompt=dialog.querySelector('.prompt'),task=dialog.querySelector('.task'),feedback=dialog.querySelector('.feedback'),next=dialog.querySelector('.continue'),speak=dialog.querySelector('.speak');
let completed=false,attempts=0;
function localVoice(){
 if(!('speechSynthesis' in window))return null;
 return speechSynthesis.getVoices().find(v=>/^he([-_]|$)|^iw([-_]|$)/i.test(v.lang)&&v.localService);
}
function addClue(q){
 if(task.querySelector('.number-clue'))return;
 const el=document.createElement('div');el.className='number-clue';el.textContent=q.answer;el.setAttribute('aria-label','המספר '+words[q.answer]);task.prepend(el);
}
function say(){
 const q=state.question;if(!q)return;
 const voice=localVoice();
 if(!voice){if(q.phase==='math'){feedback.textContent='פתרו את התרגיל ובחרו את התשובה.';}else if(q.phase==='number'){addClue(q);feedback.textContent='בחרו את המספר שנראה כך.';}else feedback.textContent='עקבו באצבע אחרי הקווים.';return;}
 speechSynthesis.cancel();
 const mathWords={'+':'ועוד','−':'פחות','×':'כפול','÷':'לחלק ל'};
 const utterance=new SpeechSynthesisUtterance(q.phase==='math'?'כמה זה '+q.a+' '+mathWords[q.op]+' '+q.b+'?':q.phase==='number'?'איפה המספר '+words[q.answer]+'?':'כתבו את המספר '+words[q.answer]+' לפי הקווים.');
 utterance.lang=voice.lang;utterance.voice=voice;utterance.rate=.82;speechSynthesis.speak(utterance);
}
function success(){if(completed)return;completed=true;feedback.textContent=ADVANCED?'כל הכבוד! תשובה נכונה! ✨':'כל הכבוד! זיהיתם וכתבתם את המספר! ✨';next.hidden=false;for(const b of task.querySelectorAll('button'))b.disabled=true;next.focus();}
function numberChoices(q){
 const row=document.createElement('div');row.className='answer-row';
 for(const value of q.options){
  const b=document.createElement('button');b.type='button';b.className='answer';b.textContent=value;
  b.onclick=()=>{if(completed||!['number','math'].includes(q.phase))return;
   if(value===q.answer){
    if(q.phase==='math'){b.classList.add('right');success();}
    else{q.phase='trace';save();renderQuestion();if(localVoice())say();}
   }
   else{attempts++;b.disabled=true;feedback.textContent='כמעט! נסו שוב.';if(q.phase==='number')addClue(q);}
  };row.append(b);
 }task.append(row);
}
const PATHS={
  0:[[[.50,.17],[.37,.22],[.30,.36],[.28,.50],[.30,.66],[.37,.78],[.50,.82],[.63,.78],[.70,.66],[.72,.50],[.70,.36],[.63,.22],[.50,.17]]],
  1:[[[.42,.28],[.52,.18],[.52,.82]]],
  2:[[[.30,.32],[.34,.22],[.50,.17],[.65,.22],[.70,.34],[.65,.46],[.30,.81],[.72,.81]]],
  3:[[[.30,.21],[.65,.21],[.49,.48],[.65,.49],[.72,.62],[.66,.76],[.51,.82],[.30,.75]]],
  4:[[[.63,.18],[.27,.58],[.75,.58]],[[.63,.18],[.63,.82]]],
  5:[[[.69,.20],[.34,.20],[.32,.49],[.53,.44],[.67,.52],[.72,.67],[.61,.80],[.43,.82],[.30,.74]]],
  6:[[[.64,.20],[.48,.22],[.35,.37],[.29,.59],[.34,.75],[.48,.82],[.65,.76],[.71,.61],[.64,.49],[.50,.44],[.34,.51]]],
  7:[[[.28,.20],[.72,.20],[.46,.82]]],
  8:[[[.5,.48],[.33,.35],[.34,.23],[.50,.17],[.66,.23],[.67,.35],[.5,.48],[.32,.60],[.32,.73],[.50,.82],[.68,.73],[.68,.60],[.50,.48]]],
  9:[[[.68,.49],[.53,.53],[.36,.46],[.29,.33],[.35,.21],[.50,.17],[.65,.23],[.71,.39],[.66,.60],[.56,.74],[.40,.82]]]
};
// 10 is traced left-to-right, digit by digit, within one writing area.
PATHS[10]=[
 [[.18,.30],[.29,.18],[.29,.82]],
 [[.68,.18],[.57,.22],[.52,.36],[.50,.50],[.52,.66],[.57,.78],[.68,.82],[.79,.78],[.84,.66],[.86,.50],[.84,.36],[.79,.22],[.68,.18]]
];
function trace(q){
 const note=document.createElement('div');note.className='trace-note';note.textContent='עקבו עם האצבע או העכבר לאורך הקווים.';task.append(note);
 const c=document.createElement('canvas');c.className='trace-canvas';c.width=c.height=300;c.setAttribute('aria-label','ציור מספר '+q.answer);task.append(c);
 const progress=document.createElement('progress');progress.className='trace-progress';progress.max=100;progress.value=0;progress.setAttribute('aria-label','התקדמות בציור');task.append(progress);
 const ctx=c.getContext('2d'),paths=PATHS[q.answer];let marks=[],active=null,last=null,pointer=null,covered=new Set(),samples=[],groups=[];
 for(const line of paths){
  const start=samples.length;
  for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*35));for(let j=0;j<=count;j++)samples.push([(a[0]+(b[0]-a[0])*j/count)*300,(a[1]+(b[1]-a[1])*j/count)*300]);}
  groups.push([start,samples.length]);
 }
 function draw(){
  ctx.clearRect(0,0,300,300);ctx.lineCap='round';ctx.lineJoin='round';
  for(const line of paths){ctx.beginPath();line.forEach((p,i)=>i?ctx.lineTo(p[0]*300,p[1]*300):ctx.moveTo(p[0]*300,p[1]*300));ctx.strokeStyle='#edddfb';ctx.lineWidth=32;ctx.stroke();ctx.setLineDash([4,10]);ctx.lineWidth=3;ctx.strokeStyle='#9265c2';ctx.stroke();ctx.setLineDash([]);}
  ctx.strokeStyle='#7435be';ctx.lineWidth=14;
  for(const stroke of marks){ctx.beginPath();stroke.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));if(stroke.length===1)ctx.lineTo(stroke[0][0]+.01,stroke[0][1]);ctx.stroke();}
  progress.value=Math.round(covered.size/samples.length*100);
 }
 function point(e){const r=c.getBoundingClientRect();return [(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*300/r.height];}
 function mark(p){
  active.push(p);const prior=last||p,steps=Math.max(1,Math.ceil(Math.hypot(p[0]-prior[0],p[1]-prior[1])/5));
  for(let i=0;i<=steps;i++){const t=i/steps,x=prior[0]+(p[0]-prior[0])*t,y=prior[1]+(p[1]-prior[1])*t;samples.forEach((v,j)=>{if(Math.hypot(v[0]-x,v[1]-y)<26)covered.add(j);});}
  last=p;draw();
 }
 c.addEventListener('pointerdown',e=>{if(completed||pointer!==null||e.button!==0)return;e.preventDefault();pointer=e.pointerId;c.setPointerCapture(pointer);active=[];marks.push(active);last=null;mark(point(e));});
 c.addEventListener('pointermove',e=>{if(active&&!completed&&e.pointerId===pointer)mark(point(e));});
 function finish(e){if(!active||e.pointerId!==pointer)return;active=null;last=null;pointer=null;
  // Require coverage of each stroke, including BOTH digits in 10.
  const allStrokes=groups.every(([start,end])=>{let n=0;for(let i=start;i<end;i++)if(covered.has(i))n++;return n/(end-start)>=.65;});
  if(covered.size/samples.length>=.77&&allStrokes){progress.value=100;success();}else feedback.textContent='יופי! המשיכו לאורך המספר.';
 }
 c.addEventListener('pointerup',e=>{if(active&&e.pointerId===pointer)mark(point(e));finish(e);});c.addEventListener('pointercancel',finish);c.addEventListener('lostpointercapture',finish);
 const reset=document.createElement('button');reset.type='button';reset.className='trace-reset';reset.textContent='לצייר מחדש';reset.onclick=()=>{marks=[];active=null;last=null;pointer=null;covered.clear();draw();feedback.textContent='';};task.append(reset);draw();
}
function renderQuestion(){
 const q=state.question;completed=false;attempts=0;
 prompt.classList.toggle('math-prompt',q.phase==='math');
 if(q.phase==='math'){
  step.textContent='אתגר חשבון · גיל 6 ומעלה';
  prompt.textContent=q.a+' '+q.op+' '+q.b+' = ?';
  feedback.textContent='';task.replaceChildren();next.hidden=true;numberChoices(q);
  return;
 }
 step.textContent=q.phase==='number'?'שלב 1 מתוך 2 · זיהוי':'שלב 2 מתוך 2 · כתיבה';
 prompt.textContent=q.phase==='number'?'איפה המספר '+words[q.answer]+'?':'כתבו את המספר '+q.answer;
 feedback.textContent='';task.replaceChildren();next.hidden=true;
 if(q.phase==='trace')trace(q);
 else {numberChoices(q);if(!localVoice()){addClue(q);feedback.textContent='בחרו את המספר שנראה כך.';}}
}
function show(){
 if(dialog.open)return;
 if(!state.question)state.question=makeQuestion();save();renderQuestion();
 dialog.showModal();if(localVoice())say();
}
speak.onclick=say;
dialog.addEventListener('cancel',e=>e.preventDefault());
next.onclick=()=>{if(!completed)return;if('speechSynthesis' in window)speechSynthesis.cancel();dialog.close();state.elapsed=0;state.count++;state.question=null;save();last=performance.now();};
function recording(){try{return !!window.ARWorldRecording?.()||!!document.querySelector('#recordIndicator:not([hidden])')||!!document.querySelector('.record-action[aria-pressed=true]');}catch{return false;}}
let last=performance.now();
function update(){const now=performance.now(),delta=Math.min(1500,Math.max(0,now-last));last=now;if(document.hidden||dialog.open)return;
 state.elapsed=Math.min(INTERVAL,state.elapsed+delta);save();if((state.question||state.elapsed>=INTERVAL)&&!recording())show();
}
setInterval(update,500);document.addEventListener('visibilitychange',()=>{last=performance.now();save();});window.addEventListener('pagehide',save);
if((state.question||state.elapsed>=INTERVAL)&&!recording())show();
})();
