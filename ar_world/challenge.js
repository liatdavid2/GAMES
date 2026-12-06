(() => {
'use strict';
const INTERVAL=300000,KEY='arworld.learning.v1';
let state={elapsed:0,count:0,question:null};
try{const stored=JSON.parse(sessionStorage.getItem(KEY)||'null');if(stored&&Number.isFinite(stored.elapsed)&&Number.isFinite(stored.count))state=stored;}catch{}
const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(state));}catch{}};
const age=()=>{try{return Math.max(3,Math.min(8,Number(localStorage.getItem('arworld.age')||6)||6));}catch{return 6}};
const words=['אפס','אחת','שתיים','שלוש','ארבע','חמש','שש','שבע','שמונה','תשע','עשר'];
const random=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=random(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;}
function options(answer,max){const set=new Set([answer]);while(set.size<3)set.add(random(0,max));return shuffle([...set]);}
function makeQuestion(){
 const a=age(),n=state.count;
 if(a<=3||a<=5&&n%3===0){const answer=random(1,a===3?5:9);return {kind:'number',answer,options:options(answer,a===3?5:9),prompt:'איפה המספר '+words[answer]+'?',clue:'בחרו את המספר המתאים.'};}
 if(a<=5&&n%3===1){const answer=random(1,a===4?5:9);return {kind:'count',answer,options:options(answer,9),prompt:'כמה כוכבים יש כאן?',clue:'ספרו את הכוכבים.'};}
 if(a<=5)return {kind:'trace',answer:random(1,9),prompt:'ציירו את המספר לפי הקווים',clue:'עקבו באצבע אחרי המספר.'};
 const max=a===6?10:a===7?20:30;
 const x=random(1,max-1),y=random(1,max-x),sub=n%2===1;
 const answer=sub?x:x+y;return {kind:'math',answer,options:options(answer,max),prompt:sub?`${x+y} − ${y} = ?`:`${x} + ${y} = ?`,clue:'בחרו את התשובה הנכונה.'};
}
const style=document.createElement('style');style.textContent=`
#arworld-challenge{box-sizing:border-box;border:0;border-radius:28px;max-width:min(92vw,490px);width:490px;max-height:94dvh;padding:clamp(16px,4vw,28px);background:linear-gradient(160deg,#faf2ff,#f6e9ff 70%,#fff6e9);color:#32166b;box-shadow:0 18px 80px #13072c88;font-family:system-ui,Arial,sans-serif;text-align:center;overflow:auto;direction:rtl}
#arworld-challenge:not([open]){display:none!important}#arworld-challenge[open]{display:block}#arworld-challenge::backdrop{background:#140a308c;backdrop-filter:blur(6px)}
#arworld-challenge *{box-sizing:border-box}
#arworld-challenge h2{font-size:clamp(23px,5vw,33px);margin:2px 0 6px}
#arworld-challenge .robot-challenge{width:105px;height:90px;object-fit:contain;mix-blend-mode:multiply;margin:auto;display:block}
#arworld-challenge .prompt{font-size:clamp(23px,6vw,34px);font-weight:900;line-height:1.25;margin:10px 0;direction:rtl}
#arworld-challenge .math-prompt{direction:ltr}
#arworld-challenge .answer-row{display:flex;justify-content:center;gap:10px;margin:18px 0;direction:ltr}
#arworld-challenge button{font:inherit;cursor:pointer;color:#301560;min-height:44px;box-shadow:none}
#arworld-challenge .answer{font-size:clamp(26px,7vw,42px);font-weight:900;flex:1;max-width:105px;aspect-ratio:1;background:#dac2ff;border:2px solid #fff;border-radius:20px;padding:6px}
#arworld-challenge .answer:nth-child(1){background:#ffe09c}#arworld-challenge .answer:nth-child(3){background:#9ce9e9}
#arworld-challenge .answer:disabled{opacity:.52;cursor:default}
#arworld-challenge .answer.right{background:#8cf0ae;opacity:1}
#arworld-challenge .feedback{font-weight:750;min-height:28px;margin:10px 0}
#arworld-challenge .speak,#arworld-challenge .trace-reset,#arworld-challenge .trace-help{border:1px solid #cbb2ee;background:white;border-radius:100px;padding:8px 14px;margin:3px}
#arworld-challenge .stars{font-size:32px;line-height:1.5;max-width:270px;margin:auto}
#arworld-challenge .trace-canvas{width:min(100%,245px);height:auto;aspect-ratio:1;border:2px solid #c7a6f1;border-radius:20px;background:white;display:block;margin:8px auto;touch-action:none}
#arworld-challenge .continue{display:block;width:100%;border:0;border-radius:16px;background:#7132bb;color:white;padding:12px;font-size:19px;font-weight:900;margin-top:12px}
#arworld-challenge .continue[hidden]{display:none}
#arworld-challenge button:focus-visible{outline:3px solid #7837e0;outline-offset:3px}
`;document.head.append(style);
const dialog=document.createElement('dialog');dialog.id='arworld-challenge';dialog.setAttribute('aria-labelledby','challenge-title');
dialog.innerHTML='<img class="robot-challenge" src="../assets/worlds/robot.webp" alt=""><h2 id="challenge-title">אתגר הקסם!</h2><div class="prompt"></div><button type="button" class="speak">🔊 השמעת השאלה</button><div class="task"></div><div class="feedback" role="status" aria-live="polite"></div><button type="button" class="continue" hidden>המשך למשחק ✨</button>';
document.body.append(dialog);
const prompt=dialog.querySelector('.prompt'),task=dialog.querySelector('.task'),feedback=dialog.querySelector('.feedback'),next=dialog.querySelector('.continue'),speak=dialog.querySelector('.speak');
let completed=false,attempts=0;
function localVoice(){
 if(!('speechSynthesis' in window))return null;
 return speechSynthesis.getVoices().find(v=>/^he([-_]|$)|^iw([-_]|$)/i.test(v.lang)&&v.localService);
}
function say(){
 const voice=localVoice();if(!voice){feedback.textContent='אין קול עברי במכשיר. אפשר להיעזר בציור או בטקסט.';if(state.question?.kind==='number')addClue(state.question);return;}
 const q=state.question;if(!q)return;speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(q.kind==='math'?'בחרו את התשובה הנכונה':q.prompt);utterance.lang=voice.lang;utterance.voice=voice;utterance.rate=.85;speechSynthesis.speak(utterance);
}
function addClue(q){if(task.querySelector('.stars'))return;const el=document.createElement('div');el.className='stars';el.textContent='⭐'.repeat(q.answer);el.setAttribute('aria-label',q.answer+' כוכבים');task.prepend(el);}
function success(){if(completed)return;completed=true;feedback.textContent='כל הכבוד! ✨';next.hidden=false;for(const b of task.querySelectorAll('button'))b.disabled=true;next.focus();}
function numberChoices(q){
 const row=document.createElement('div');row.className='answer-row';
 for(const value of q.options){const b=document.createElement('button');b.type='button';b.className='answer';b.textContent=value;b.onclick=()=>{if(completed)return;if(value===q.answer){b.classList.add('right');success();}else{attempts++;b.disabled=true;feedback.textContent='כמעט! נסו שוב.';if(q.kind==='number'&&attempts>=1)addClue(q);if(attempts>=2)feedback.textContent='נשארה תשובה אחת — בחרו אותה.';}};row.append(b);}task.append(row);
}
const PATHS={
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
function trace(q){
 const c=document.createElement('canvas');c.className='trace-canvas';c.width=c.height=300;c.setAttribute('aria-label','ציור מספר '+q.answer);task.append(c);const ctx=c.getContext('2d'),paths=PATHS[q.answer];let marks=[],active=null,last=null,covered=new Set(),samples=[];
 for(const line of paths)for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*35));for(let j=0;j<=count;j++)samples.push([(a[0]+(b[0]-a[0])*j/count)*300,(a[1]+(b[1]-a[1])*j/count)*300]);}
 function draw(){ctx.clearRect(0,0,300,300);ctx.lineCap='round';ctx.lineJoin='round';for(const line of paths){ctx.beginPath();line.forEach((p,i)=>i?ctx.lineTo(p[0]*300,p[1]*300):ctx.moveTo(p[0]*300,p[1]*300));ctx.strokeStyle='#edddfb';ctx.lineWidth=32;ctx.stroke();ctx.setLineDash([4,11]);ctx.lineWidth=3;ctx.strokeStyle='#9265c2';ctx.stroke();ctx.setLineDash([]);}ctx.strokeStyle='#7435be';ctx.lineWidth=13;for(const stroke of marks){ctx.beginPath();stroke.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();}}
 function point(e){const r=c.getBoundingClientRect();return [(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*300/r.height];}
 function mark(p){active.push(p);const prior=last||p;const d=Math.hypot(p[0]-prior[0],p[1]-prior[1]);for(let i=0;i<=Math.max(1,Math.ceil(d/5));i++){const t=i/Math.max(1,Math.ceil(d/5)),x=prior[0]+(p[0]-prior[0])*t,y=prior[1]+(p[1]-prior[1])*t;samples.forEach((v,j)=>{if(Math.hypot(v[0]-x,v[1]-y)<30)covered.add(j);});}last=p;draw();}
 c.addEventListener('pointerdown',e=>{if(completed)return;e.preventDefault();c.setPointerCapture(e.pointerId);active=[];marks.push(active);last=null;mark(point(e));});
 c.addEventListener('pointermove',e=>{if(active&&!completed)mark(point(e));});
 const finish=()=>{if(!active)return;active=null;last=null;if(covered.size/samples.length>=.72)success();else feedback.textContent='יופי! המשיכו לאורך המספר.';};c.addEventListener('pointerup',finish);c.addEventListener('pointercancel',finish);
 const reset=document.createElement('button');reset.className='trace-reset';reset.textContent='לצייר מחדש';reset.onclick=()=>{marks=[];covered.clear();draw();feedback.textContent='';};task.append(reset);
 const help=document.createElement('button');help.className='trace-help';help.textContent='במקום ציור: בחירת מספר';help.onclick=()=>{task.replaceChildren();prompt.textContent='איפה המספר '+words[q.answer]+'?';state.question={kind:'number',answer:q.answer,options:options(q.answer,9),prompt:prompt.textContent};save();numberChoices(state.question);};task.append(help);draw();
}
function show(){
 if(dialog.open)return;completed=false;attempts=0;if(!state.question)state.question=makeQuestion();save();const q=state.question;
 prompt.textContent=q.prompt;prompt.classList.toggle('math-prompt',q.kind==='math');feedback.textContent='';task.replaceChildren();next.hidden=true;
 if(q.kind==='trace')trace(q);else{if(q.kind==='count')addClue(q);numberChoices(q);if(q.kind==='number'&&!localVoice())addClue(q);}
 dialog.showModal();if(q.kind!=='math'&&localVoice())say();
}
speak.onclick=say;
dialog.addEventListener('cancel',e=>e.preventDefault());
next.onclick=()=>{if(!completed)return;dialog.close();state.elapsed=0;state.count++;state.question=null;save();last=performance.now();};
function recording(){try{return !!window.ARWorldRecording?.()||!!document.querySelector('#recordIndicator:not([hidden])')||!!document.querySelector('.record-action[aria-pressed=true]');}catch{return false;}}
let last=performance.now();
function update(){const now=performance.now(),delta=Math.min(1500,Math.max(0,now-last));last=now;if(document.hidden||dialog.open)return;
 state.elapsed=Math.min(INTERVAL,state.elapsed+delta);save();if((state.question||state.elapsed>=INTERVAL)&&!recording())show();
}
setInterval(update,500);document.addEventListener('visibilitychange',()=>{last=performance.now();save();});window.addEventListener('pagehide',save);
if((state.question||state.elapsed>=INTERVAL)&&!recording())show();
})();
