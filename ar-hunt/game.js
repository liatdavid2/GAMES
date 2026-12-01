'use strict';
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),store='ar-hunt-v8-progress';
const ROUTE=Array.from({length:10},(_,i)=>i+1);
let state;function initial(){return {done:[],route:[...ROUTE],introSeen:false}}
try{state=JSON.parse(localStorage.getItem(store))}catch{}
if(!state||!Array.isArray(state.done)||state.done.length>10||state.done.some((n,i)=>n!==i+1))state=initial();
state.route=[...ROUTE];
if(params.has('start')){state=initial();save();history.replaceState(null,'',location.pathname)}
function save(){try{localStorage.setItem(store,JSON.stringify(state))}catch{}}function expected(){return state.route[state.done.length]}
let current=0,mode='',stream=null,starting=false,scanBusy=false,lastScan=0,detector=null,voiceURL='',voiceToken=0,audio=new Audio(),audioCtx,analyser,buf,level=0,speaking=false,answered=false;audio.preload='auto';audio.playsInline=true;
function notice(s){$('camNotice').textContent=s;$('camNotice').hidden=!s;}
async function startCamera(){if(starting||stream)return;starting=true;try{if(!navigator.mediaDevices?.getUserMedia)throw Error('HTTPS');stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});if(mode==='finish'){stream.getTracks().forEach(t=>t.stop());stream=null;return;} $('world').srcObject=stream;await $('world').play();notice('');}catch(e){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;notice('המצלמה אינה זמינה. בדקו הרשאה בדפדפן. המשחק עדיין עובד.');}finally{starting=false}}
// Camera starts automatically, before any interaction. Browser permission cannot be bypassed.
startCamera();
function stopVoice(){voiceToken++;speaking=false;audio.pause();window.speechSynthesis?.cancel();level=0;}
function initAudio(){try{if(!audioCtx){audioCtx=new (window.AudioContext||window.webkitAudioContext)();analyser=audioCtx.createAnalyser();analyser.fftSize=1024;buf=new Uint8Array(analyser.fftSize);audioCtx.createMediaElementSource(audio).connect(analyser);analyser.connect(audioCtx.destination);}audioCtx.resume().catch(()=>{});}catch(e){console.warn(e)}}
// Resolve both phase recordings before the child taps an answer.
const prepared=new Map();
function prepareClip(id){
 if(prepared.has(id))return prepared.get(id);
 const entry={done:false,source:null};prepared.set(id,entry);
 entry.promise=(async()=>{
  let blob;try{blob=await voiceGet(id)}catch{}
  if(blob){entry.source=blob;return;}
  const extensions=['mp3','m4a','webm','ogg','wav'];
  const found=await Promise.all(extensions.map(async ext=>{try{const url='assets/audio/'+clipName(id,ext);const r=await fetch(url,{method:'HEAD'});return r.ok&&!/text\/html/i.test(r.headers.get('content-type')||'')?url:null}catch{return null}}));
  entry.source=found.find(Boolean)||null;
 })().finally(()=>{entry.done=true});return entry;
}
function prepareVoice(n){prepareClip(clipId(n,n===0?'intro':'riddle'));if(n>0){prepareClip(clipId(n,'task'));prepareClip(clipId(n,'hint'));}}
function voiceNote(s){let el=$(mode==='award'?'awardVoiceNotice':current===0?'storyNotice':'voiceNotice');el.textContent=s;el.hidden=!s}
function tts(token,text){let synth=window.speechSynthesis,voice=synth?.getVoices().find(v=>/^(he|iw)([-_]|$)/i.test(v.lang));if(!voice){voiceNote('להורה: אין הקלטה או קול עברי. הקריאו את הטקסט או הוסיפו הקלטה במסך ההורים.');return;}let u=new SpeechSynthesisUtterance(text);u.lang=voice.lang;u.voice=voice;u.rate=.9;u.onstart=()=>{if(token===voiceToken)speaking=true};u.onend=()=>{if(token===voiceToken)speaking=false};u.onerror=e=>{if(token===voiceToken){speaking=false;voiceNote('אם לא נשמע קול, לחצו על הרמקול.')}};synth.speak(u);voiceNote('');}
async function playVoice(){
 if(mode!=='open'&&mode!=='intro'&&mode!=='award')return;
 stopVoice();const token=voiceToken,n=current,phase=mode==='award'?'hint':n===0?'intro':answered?'task':'riddle';initAudio();voiceNote('');
 const entry=prepareClip(clipId(n,phase));if(!entry.done)await entry.promise;if(token!==voiceToken)return;
 const text=clipText(n,phase);
 if(entry.source){
  audio.removeAttribute('src');if(voiceURL){URL.revokeObjectURL(voiceURL);voiceURL='';}
  if(entry.source instanceof Blob){voiceURL=URL.createObjectURL(entry.source);audio.src=voiceURL;}else audio.src=entry.source;
  try{await audio.play();if(token===voiceToken)speaking=true;}catch{if(token===voiceToken)voiceNote('לחצו על הרמקול כדי לנגן את ההקלטה.');}
 }else tts(token,text);
}
audio.onended=()=>{speaking=false};audio.onpause=()=>{speaking=false};audio.onerror=()=>{speaking=false;if(mode==='open'||mode==='intro'||mode==='award')voiceNote('הקובץ לא התנגן. נסו MP3 או M4A, או הקריאו את הטקסט.');};window.speechSynthesis?.getVoices();
function setProp(m){$('propArt').textContent=m.icon;$('propArt').className=m.kind==='unicorn'?'orb-art':'';document.documentElement.style.setProperty('--accent',m.color);$('prop').setAttribute('aria-label','פתיחת '+m.prop);}
function station(n){$('story').hidden=true;if(n!==expected()){scanMode('זה כרטיס אחר. חפשו את הכרטיס הבא.');return;}stopVoice();current=n;mode='closed';answered=false;let m=MISSIONS[n-1];$('scan').hidden=true;$('finish').hidden=true;$('magic').hidden=false;$('magic').classList.remove('open');$('avatar').hidden=true;$('mission').hidden=true;$('sparkles').replaceChildren();$('prop').hidden=false;$('prop').disabled=false;setProp(m);$('unicorn').hidden=m.kind!=='unicorn';$('drawing').hidden=m.kind==='unicorn';$('drawing').innerHTML=characterSVG(m.kind);prepareVoice(n);}
function burst(){let e=$('sparkles');e.replaceChildren();for(let i=0;i<20;i++){let p=document.createElement('i'),a=i/20*Math.PI*2,r=65+Math.random()*95;p.textContent=i%3===0?'✧':'✦';p.style.setProperty('--x',Math.cos(a)*r+'px');p.style.setProperty('--y',Math.sin(a)*r+'px');p.style.setProperty('--d',Math.random()*.15+'s');p.style.setProperty('--s',12+Math.random()*16+'px');e.append(p)}}
$('prop').onclick=()=>{if(mode!=='closed')return;mode='open';let m=MISSIONS[current-1];$('prop').disabled=true;$('magic').classList.add('open');$('avatar').hidden=false;burst();$('mission').hidden=false;$('progress').textContent=`תחנה ${current} מתוך 10 · 🗝️ ${state.done.length}`; $('riddle').textContent=m.riddle;$('feedback').textContent='';$('task').textContent=m.task;$('taskBox').hidden=true;$('replay').textContent='🔊 שמעו את החידה שוב';$('replay').setAttribute('aria-label','השמעה חוזרת של החידה');$('answers').replaceChildren();m.answers.forEach(([icon,label],i)=>{let b=document.createElement('button');let s=document.createElement('span');s.textContent=icon;b.append(s,document.createTextNode(label));b.onclick=()=>{if(answered)return;if(i===m.correct){answered=true;b.classList.add('good');$('feedback').textContent='כל הכבוד! עכשיו המשימה הקבוצתית.';$('taskBox').hidden=false;[...$('answers').children].forEach(x=>x.disabled=true);$('replay').textContent='🔊 שמעו את הפעילות שוב';$('replay').setAttribute('aria-label','השמעה חוזרת של הפעילות');playVoice();}else{b.classList.add('wrong');$('feedback').textContent='נסו שוב יחד!';}};$('answers').append(b)});playVoice();};
$('replay').onclick=playVoice;
$('done').onclick=()=>{if(mode!=='open'||!answered||current!==expected())return;stopVoice();state.done.push(current);save();showAward();};
function renderKeys(el){el.replaceChildren();for(let i=0;i<10;i++){let key=document.createElement('span');key.textContent=i<state.done.length?'🗝️':'🔒';key.className=i<state.done.length?'earned':'locked';key.setAttribute('aria-hidden','true');el.append(key);}el.setAttribute('aria-label',`${state.done.length} מתוך 10 מפתחות`);}
function showAward(){mode='award';$('mission').hidden=$('scan').hidden=$('story').hidden=$('finish').hidden=true;$('magic').hidden=false;$('keyAward').hidden=false;let n=expected();$('awardCount').textContent=`אספתם ${state.done.length} מתוך 10 מפתחות הקסם!`;renderKeys($('awardKeys'));$('awardHint').textContent=hintText(current);$('awardReplay').textContent=n?'🔊 שמעו את הרמז שוב':'🔊 שמעו איפה האוצר';$('nextStation').textContent=n?'לחיפוש התחנה הבאה ←':'פתיחת האוצר 🎁';playVoice();}
$('awardReplay').onclick=playVoice;
$('nextStation').onclick=()=>{if(mode!=='award')return;stopVoice();$('keyAward').hidden=true;if(expected())scanMode();else finish();};
function finish(){$('keyAward').hidden=$('story').hidden=true;mode='finish';stopVoice();$('magic').hidden=$('mission').hidden=$('scan').hidden=true;$('finish').hidden=false;$('rewards').textContent='🗝️ '.repeat(10).trim();$('treasureHint').textContent=window.HUNT_CLUES?.treasure||'חזרו למארגן יום ההולדת לקבל את האוצר האמיתי!';if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}}
function scanMode(message=''){$('keyAward').hidden=$('story').hidden=true;stopVoice();mode='scan';$('magic').hidden=$('mission').hidden=$('finish').hidden=true;$('scan').hidden=false;let n=expected();if(!n){finish();return;}
$('scantext').textContent=(message?message+'\n':'')+`חפשו וסרקו את כרטיס ה־QR של תחנה ${n} ${MISSIONS[n-1].icon} · ${MISSIONS[n-1].prop}`;
$('keyProgress').textContent=`🗝️ ${state.done.length} מתוך 10 מפתחות`;
$('scanHint').textContent=window.HUNT_CLUES?.locations?.[n-1]||'ההורה ייתן לכם רמז למיקום הכרטיס.';
}
$('manual').onclick=()=>{if(confirm('להורה בלבד: לפתוח את התחנה הבאה בלי לסרוק?'))station(expected())};
function parseQR(s){if(!s)return 0;let m=String(s).match(/^ARHUNT:(\d{1,2})$/);if(m)return +m[1];try{let u=new URL(s);if(u.origin===location.origin&&u.pathname.replace(/index\.html$/,'').replace(/\/$/,'')===location.pathname.replace(/index\.html$/,'').replace(/\/$/,'')&&u.searchParams.has('station'))return +u.searchParams.get('station')}catch{}return 0;}
try{if(window.BarcodeDetector)detector=new BarcodeDetector({formats:['qr_code']})}catch{}
let scanCanvas=document.createElement('canvas'),sc=scanCanvas.getContext('2d',{willReadFrequently:true});
async function scanFrame(t){requestAnimationFrame(scanFrame);if(mode!=='scan'||!stream||$('world').readyState<2||scanBusy||t-lastScan<260)return;lastScan=t;scanBusy=true;try{let found=[];if(detector){try{found=(await detector.detect($('world'))).map(x=>x.rawValue)}catch{detector=null}}if(!found.length&&window.jsQR){let w=$('world').videoWidth,h=$('world').videoHeight,k=Math.min(1,900/Math.max(w,h));scanCanvas.width=Math.round(w*k);scanCanvas.height=Math.round(h*k);sc.drawImage($('world'),0,0,scanCanvas.width,scanCanvas.height);let data=sc.getImageData(0,0,scanCanvas.width,scanCanvas.height),r=window.jsQR(data.data,data.width,data.height,{inversionAttempts:'dontInvert'});if(r)found=[r.data];}if(mode==='scan')for(let s of found){let n=parseQR(s);if(n>=1&&n<=10){station(n);break}}}catch(e){console.warn(e)}finally{scanBusy=false}}
requestAnimationFrame(scanFrame);
function tick(t){requestAnimationFrame(tick);if(mode!=='open'&&mode!=='intro'&&mode!=='award')return;let target=0;if(speaking){if(!audio.paused&&analyser&&buf){analyser.getByteTimeDomainData(buf);let sum=0;for(let x of buf){let v=(x-128)/128;sum+=v*v}target=Math.pow(Math.max(0,Math.min(1,(Math.sqrt(sum/buf.length)-.009)*16)),.65)}else target=(.25+.55*Math.abs(Math.sin(t/125)))*(.4+.6*Math.abs(Math.sin(t/530)));}level+=(target-level)*(target>level?.55:.32);animateCharacter(current===0?INTRO.kind:MISSIONS[current-1].kind,level,t);}
function showIntro(){stopVoice();current=0;mode='intro';$('scan').hidden=$('finish').hidden=$('mission').hidden=true;$('magic').hidden=false;$('magic').classList.add('open');$('prop').hidden=true;$('avatar').hidden=false;$('unicorn').hidden=true;$('drawing').hidden=false;$('drawing').innerHTML=characterSVG(INTRO.kind);document.documentElement.style.setProperty('--accent',INTRO.color);$('storyText').textContent='שלום ילדים! אני ניצוץ הקוסם. '+INTRO.task;$('story').hidden=false;prepareVoice(0);burst();playVoice();}
$('storyReplay').onclick=playVoice;
$('beginHunt').onclick=()=>{if(mode!=='intro')return;stopVoice();state.introSeen=true;save();if(direct===1||params.has('demo'))station(1);else scanMode('ההרפתקה מתחילה!');};
requestAnimationFrame(tick);let direct=Number(params.get('station'));if(state.done.length===10)finish();else if(state.done.length===0&&!state.introSeen)showIntro();else if(direct>=1&&direct<=10)station(direct);else if(params.has('demo')&&state.done.length===0)station(1);else scanMode();
window.addEventListener('pagehide',()=>{stopVoice();stream?.getTracks().forEach(t=>t.stop())});window.addEventListener('pageshow',e=>{if(e.persisted){stream=null;startCamera()}});
