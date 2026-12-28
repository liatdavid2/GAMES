/* Top-level AR world controller. Same-origin local profile, timer and learning as Kids Space. */
(()=>{'use strict';
 const root=new URL('.',document.currentScript.src),home=new URL('../index.html#/',root);
 const gameId=document.currentScript.dataset?.game==='art'?'art':'ar';
 const KEY='kids-space-v1',LEASE='kids-space-active-v1',TAB=crypto.randomUUID?crypto.randomUUID():String(Math.random());
 const EVERY=300,streams=new Set();let suspended=true,generation=0,profileId=null,quiz=null,leaseMine=false,active=false,lastTick=performance.now(),bar,clock,practice,dialog;
 const media=navigator.mediaDevices;
 if(media?.getUserMedia){
  const original=media.getUserMedia.bind(media);
  media.getUserMedia=async constraints=>{
   const mark=generation;
   if(suspended)throw new DOMException('AR is paused','NotAllowedError');
   const stream=await original(constraints);
   if(suspended||mark!==generation){stream.getTracks().forEach(t=>t.stop());throw new DOMException('AR is paused','AbortError')}
   streams.add(stream);return stream;
  };
 }
 function pause(){
  suspended=true;generation++;
  try{window.KidsSpaceStopAR?.();window.KidsSpaceStopDraw?.()}catch{}
  for(const stream of streams){stream.getTracks().forEach(t=>t.stop())}streams.clear();
  for(const v of document.querySelectorAll('video,audio'))try{v.pause();if(v.srcObject)v.srcObject.getTracks().forEach(t=>t.stop())}catch{}
 }
 function resume(){suspended=false}
 window.KidsSpaceARBridge={pause,resume};
 window.KidsSpaceWorld={profileId:()=>profileId,active:()=>active&&!suspended&&!quiz, reward(n=1){if(!active||suspended||quiz)return;const d=read();if(d&&allowed(d.p)){const reward=Math.min(10,Math.max(0,Number(n)||0));d.p.stats.stars+=reward;window.Learning.updateGame(d.p,gameId,{stars:reward});write(d.s)}}};
 const day=()=>{let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 function read(){try{const s=JSON.parse(localStorage.getItem(KEY));const p=s?.profiles?.find(x=>x.id===s.active)||s?.profiles?.[0];if(!p)return null;if(p.stats.day!==day())p.stats={day:day(),seconds:0,since:0,stars:p.stats.stars||0,correct:0};if(!p.clock42){if(Number(p.interval)===5)p.interval=2;p.clock42=true;}p.devMode=!!s.developer;return {s,p}}catch{return null}}
 function write(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch{return false}}
 function subject(p){const mode=p.games?.[gameId]?.mode;return p.devMode||p.learningEnabled===false||mode==='off'?'off':mode==='math'||mode==='english'?mode:'mixed'}
 function remaining(p){return p.devMode?359999:Math.max(0,p.daily*60-p.stats.seconds)}
 function allowed(p){return (p?.devMode||p?.games?.[gameId]?.enabled===true)&&remaining(p)>0&&(!profileId||p.id===profileId)}
 function acquire(){try{const l=JSON.parse(localStorage.getItem(LEASE)||'null');if(l&&l.tab!==TAB&&Date.now()-l.at<2500){leaseMine=false;return false}localStorage.setItem(LEASE,JSON.stringify({tab:TAB,at:Date.now()}));leaseMine=true;return true}catch{return false}}
 function release(){if(leaseMine)try{const l=JSON.parse(localStorage.getItem(LEASE)||'null');if(l?.tab===TAB)localStorage.removeItem(LEASE)}catch{}leaseMine=false}
 function exit(){active=false;pause();release();location.replace(home.href)}
 function make(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
 function format(n){n=Math.ceil(n);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
 function update(p){if(clock)clock.textContent='◷ '+(p.devMode?'DEV ∞':format(remaining(p)));if(practice)practice.hidden=subject(p)==='off'}
 function showQuiz(entry=false){
  const d=read();if(!active||quiz||!d||!allowed(d.p)||subject(d.p)==='off')return;
  pause();const mode=subject(d.p),kind=mode==='mixed'?(d.p.stats.correct%2?'english':'math'):mode,q=window.Learning.question(kind,d.p);quiz={q,answered:false,attempted:false,deadline:LearningClock.deadline(d.p)};const token=quiz;
  dialog.replaceChildren();
  const h=make('h2','',kind==='math'?'🔢 Math time!':'🔤 English time!'),question=make('div','ks-question'),choices=make('div','ks-choices'),feedback=make('p','ks-feedback','');
  feedback.setAttribute('aria-live','polite');if(q.age<=6||kind==='math'||['trace-letter','first-letter'].includes(q.kind))choices.classList.add('visual-choices');
  const answer=(choice,b)=>{if(quiz!==token||quiz.answered)return;const data=read();if(!data||!allowed(data.p)){exit();return}const correct=choice===q.answer;window.Learning.recordAnswer(data.p,q,!quiz.attempted,correct);quiz.attempted=true;if(!write(data.s)){exit();return}if(!correct){b.classList.add('wrong');b.disabled=true;feedback.textContent='Almost! Try again 😊';return}quiz.answered=true;data.p.stats.correct++;data.p.stats.stars++;data.p.stats.since=0;LearningClock.reset(data.p);if(!write(data.s)){exit();return}b.classList.add('correct');feedback.textContent='Great job! ⭐ You earned a star';for(const x of choices.children)x.disabled=true;quiz=null;dialog.close();lastTick=performance.now();if(active&&document.visibilityState==='visible')resume()};if(q.kind==='validated-trace'){question.append(window.Learning.renderTrace(q,()=>answer(q.answer,make('button','')),()=>{const data=read();if(quiz===token&&data){window.Learning.recordAnswer(data.p,q,!quiz.attempted,false);quiz.attempted=true;write(data.s)}}))}else{question.append(window.Learning.renderPrompt(q,'ks-question'));for(const choice of q.options){const b=make('button','',choice);b.onclick=()=>answer(choice,b);choices.append(b)}}
  const back=make('a','ks-back','🏠 Home');back.href=home.href;back.setAttribute('data-v-icon','🏠');
  dialog.append(h,question,choices,feedback);dialog.showModal();
 }
 function tick(progress=true){
  const now=performance.now(),delta=Math.min(2,Math.max(0,(now-lastTick)/1000));lastTick=now;
  if(!active||document.visibilityState!=='visible')return;
  const d=read();if(!d||!allowed(d.p)||!acquire()){exit();return}
  if(progress){if(!d.p.devMode)d.p.stats.seconds+=delta;if(!quiz&&subject(d.p)!=='off')d.p.stats.since+=delta;if(!write(d.s)){exit();return}}
  update(d.p);if(!allowed(d.p)){exit();return}
  if(quiz&&subject(d.p)==='off'){quiz=null;dialog.close();resume()}
  if(!quiz&&subject(d.p)!=='off'&&LearningClock.due(d.p))showQuiz();
 }
 // Icon-led gameplay; keep the original labels for accessibility and dynamic state.
 function visualControls(){
  const path=location.pathname;
  const defs=gameId==='art'?{backGallery:'▣',saveGallery:'💾',undo:'↶',clear:'🗑️',save:'⬇️',eraser:'⌫'}:
   path.includes('/makeup/')?{start:'📷',stop:'■',switchCam:'🔄',photoTop:'📸',mobileSave:'📸',recordTop:'🔴',recordVideo:'🔴',filtersToggle:'🎨',tattooReset:'↻',tattooEdit:'↔',undo:'↶',clear:'🗑️'}:
   path.includes('body-filters')?{start:'📷',end:'■',save:'📸',record:'🔴',flipCamera:'🔄',editToggle:'↔',clearAll:'🗑️'}:
   path.includes('studio.html')?{danceMode:'🕺',portraitMode:'🎤',style2D:'🎨',style3D:'✨',wideView:'⛶',bgToggle:'🎥',previewToggle:'📷',enable:'📷',disable:'■',record:'🔴',stop:'■',photo:'📸',download:'⬇️',erase:'🗑️',retryPose:'↻'}:{};
  const install=(b,glyph)=>{
   if(!b)return;
   const refresh=()=>{const text=b.textContent?.trim()||b.title||glyph;const record=/^(record|recordTop|recordVideo)$/.test(b.id||'');let icon=record&&/stop/i.test(text)?'■':glyph;
    if(b.getAttribute?.('aria-pressed')==='true'&&(b.id==='bgToggle'||b.id==='previewToggle'))icon+=' ✓';
    b.setAttribute('data-v-icon',icon);b.setAttribute('aria-label',text);b.title=text;};
   refresh();if(typeof MutationObserver!=='undefined'){const obs=new MutationObserver(refresh);obs.observe(b,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});}
  };
  for(const [id,icon] of Object.entries(defs))install(document.getElementById?.(id),icon);
  if(path.includes('/makeup/'))for(const b of document.querySelectorAll('[data-tool]')){const type=b.dataset.tool,icon=({lip:'💋',blush:'🖌️',shadow:'🎨',lash:'👁️',liner:'✎',pencil:'✎',hair:'🌈',tattoo:'🦋'})[type];if(icon)install(b,icon)}
 }
 function init(){
  const d=read();if(!d||!allowed(d.p)||!acquire()){exit();return}profileId=d.p.id;active=true;window.Learning.updateGame(d.p,gameId,{visits:1});if(!write(d.s)){exit();return}lastTick=performance.now();
  document.body.classList.add('ks-ar-page');document.body.classList.add('ks-visual-game');if(d.p.age<=5)document.body.classList.add('ks-visual-young');visualControls();if(location.pathname.includes('/makeup/'))document.body.classList.add('ks-ar-makeup');
  bar=make('nav','ks-arbar');bar.setAttribute('aria-label','Kids Space controls');const back=make('a','ks-back','🏠 Home');back.href=home.href;clock=make('span','ks-clock');practice=make('button','ks-practice','Practice');practice.onclick=()=>showQuiz();back.setAttribute('data-v-icon','🏠');practice.setAttribute('data-v-icon','✏️');bar.append(back,clock,practice,window.Learning.fullscreenButton());document.body.prepend(bar);
  dialog=make('dialog','ks-learning-dialog');dialog.addEventListener('cancel',e=>e.preventDefault());document.body.append(dialog);
  update(d.p);if(subject(d.p)!=='off'&&LearningClock.due(d.p))showQuiz();else resume();
  setInterval(tick,1000);
 }
 document.addEventListener('DOMContentLoaded',init,{once:true});
 window.addEventListener('pagehide',()=>{if(active&&document.visibilityState==='visible')tick();pause();release();active=false});
 window.addEventListener('pageshow',e=>{if(e.persisted){const d=read();if(!d||!allowed(d.p)||!acquire()){exit();return}active=true;lastTick=performance.now();tick(false);if(!quiz){if(subject(d.p)!=='off'&&LearningClock.due(d.p))showQuiz();else resume()}}});
 document.addEventListener('visibilitychange',()=>{lastTick=performance.now();if(document.hidden){pause();release()}else if(active){tick(false);if(!quiz)resume()}});
 window.addEventListener('storage',e=>{if(e.key?.startsWith(LearningClock.prefix)){const d=read();if(d&&quiz&&LearningClock.deadline(d.p)>quiz.deadline){quiz=null;dialog.close();resume()}return}if(active&&(e.key===KEY||e.key===null)){const d=read();if(!d||!allowed(d.p)){exit();return}update(d.p);if(quiz&&subject(d.p)==='off'){quiz=null;dialog.close();resume()}}});
})();
