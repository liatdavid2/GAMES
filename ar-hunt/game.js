'use strict';
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),store='magic-kingdom-tales-v1';
const initial=()=>({done:0,intro:false,pending:false});
let state;try{state=JSON.parse(localStorage.getItem(store))}catch{}
if(!state||!Number.isInteger(state.done)||state.done<0||state.done>10)state=initial();
const direct=Number(params.get('station'));
if(params.has('start')){state=initial();history.replaceState(null,'',location.pathname);}
function save(){try{localStorage.setItem(store,JSON.stringify(state))}catch{}}save();
let mode='',current=0,stream=null,starting=false,cameraGeneration=0,scanBusy=false,lastScan=0,detector=null;
const audio=new Audio();audio.preload='auto';let voiceToken=0,voiceURL='',utterance=null;
const notice=(id,s)=>{$(id).textContent=s;$(id).hidden=!s;};
function stopVoice(){voiceToken++;audio.pause();window.speechSynthesis?.cancel();$('avatar').classList.remove('speaking');notice('voiceNotice','');}
function speaking(on){$('avatar').classList.toggle('speaking',on);}
audio.onended=audio.onpause=()=>speaking(false);
const clips=new Map();
function prepare(n,phase){
 const id=clipId(n,phase);if(clips.has(id))return clips.get(id);
 const entry={ready:false,src:null};clips.set(id,entry);
 entry.promise=(async()=>{try{entry.src=await voiceGet(id)}catch{}if(entry.src)return;
 const found=await Promise.all(['mp3','m4a','webm','ogg','wav'].map(async ext=>{try{const url='assets/audio/'+clipName(id,ext),r=await fetch(url,{method:'HEAD'});return r.ok&&!/text\/html/i.test(r.headers.get('content-type')||'')?url:null}catch{return null}}));entry.src=found.find(Boolean)||null;
 })().finally(()=>entry.ready=true);return entry;
}
function tts(text,token){if(token!==voiceToken)return;const syn=window.speechSynthesis,voice=syn?.getVoices().find(v=>/^(he|iw)([-_]|$)/i.test(v.lang));
if(!syn||!voice){notice('voiceNotice','אין קול עברי במכשיר. אפשר להקריא את הטקסט או להוסיף הקלטה במסך ההורים.');return;}
utterance=new SpeechSynthesisUtterance(text);utterance.lang=voice.lang;utterance.voice=voice;utterance.rate=.88;utterance.onstart=()=>{if(token===voiceToken)speaking(true)};utterance.onend=()=>{if(token===voiceToken)speaking(false)};utterance.onerror=()=>{if(token===voiceToken){speaking(false);notice('voiceNotice','לחצו על הרמקול כדי לשמוע שוב.')}};syn.speak(utterance);}
async function playVoice(n,phase){stopVoice();const token=voiceToken;const entry=prepare(n,phase);
if(!entry.ready)await entry.promise;
if(token!==voiceToken)return;if(!entry.src){tts(clipText(n,phase),token);return;}
if(voiceURL){URL.revokeObjectURL(voiceURL);voiceURL='';}
audio.src=entry.src instanceof Blob?(voiceURL=URL.createObjectURL(entry.src)):entry.src;
try{await audio.play();if(token===voiceToken)speaking(true);}catch{if(token===voiceToken)notice('voiceNotice','לחצו על הרמקול כדי לנגן את ההקלטה.');}}
window.speechSynthesis?.getVoices();
function stopCamera(){cameraGeneration++;stream?.getTracks().forEach(t=>t.stop());stream=null;$('world').srcObject=null;$('camera').textContent='📷';$('camera').setAttribute('aria-label','הפעלת מצלמה');}
async function startCamera(){if(stream||starting)return;starting=true;const gen=++cameraGeneration;try{if(!navigator.mediaDevices?.getUserMedia)throw Error('HTTPS');const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});if(gen!==cameraGeneration){s.getTracks().forEach(t=>t.stop());return;}stream=s;$('world').srcObject=s;await $('world').play();$('camera').textContent='✕';$('camera').setAttribute('aria-label','כיבוי מצלמה');notice('camNotice','');}catch{if(gen===cameraGeneration){stopCamera();notice('camNotice','לא ניתן לפתוח מצלמה. בדקו הרשאות או השתמשו בפתיחה ידנית.');}}finally{starting=false}}
$('camera').onclick=()=>stream?stopCamera():startCamera();
const panels=['story','scan','closed','mission','hint','finish'];
function show(id){panels.forEach(x=>$(x).hidden=x!==id);$('magic').hidden=id==='scan';mode=id;notice('voiceNotice','');}
function progress(){ $('progress').textContent=`✨ ${state.done} מתוך 10 משימות`; }
const asset=(kind,prop=false)=>'assets/tales/cinematic/'+(prop?'prop-':'')+kind+'.webp';
function draw(kind,name){const a=$('avatar');if($('drawing').getAttribute('src')!==asset(kind)){$('drawing').src=asset(kind);} $('drawing').alt=name;a.hidden=false;}
const preloadArt=()=>{for(const m of MISSIONS){for(const prop of [true,false]){const im=new Image();im.src=asset(m.kind,prop)}}const im=new Image();im.src=asset('treasure');}; window.addEventListener('load',preloadArt,{once:true});
function accent(m){document.documentElement.style.setProperty('--accent',m.color);}
function burst(){const e=$('sparkles');e.replaceChildren();for(let i=0;i<28;i++){const p=document.createElement('i'),a=i/28*Math.PI*2,r=60+Math.random()*145;p.textContent=i%3===0?'✧':'✦';p.style.setProperty('--x',Math.cos(a)*r+'px');p.style.setProperty('--y',Math.sin(a)*r+'px');p.style.setProperty('--d',Math.random()*.2+'s');p.style.setProperty('--s',12+Math.random()*20+'px');e.append(p);}}
function showIntro(){current=0;show('story');accent(INTRO);$('magic').classList.add('open');$('prop').hidden=true;draw('star',INTRO.character);$('storyText').textContent=introNarration();prepare(0,'intro');progress();burst();playVoice(0,'intro');}
// Explicit play button unlocks mobile sound. Do not rely on autoplay permission.
$('storyReplay').onclick=()=>playVoice(0,'intro');
$('beginHunt').onclick=()=>{stopVoice();state.intro=true;save();startCamera();if(direct===1||params.has('demo'))station(1);else scanMode();};
function scanMode(message=''){stopVoice();state.pending=false;save();if(state.done===10){finish(false);return;}show('scan');current=0;progress();$('scantext').textContent=(message?message+' · ':'')+`חפשו וסרקו את כרטיס תחנה ${state.done+1}`;$('scanHint').textContent=window.HUNT_CLUES.locations[state.done]||'';}
function station(n){if(!Number.isInteger(n)||n!==state.done+1){scanMode('זה לא הכרטיס הבא');return;}stopVoice();current=n;show('closed');progress();const m=MISSIONS[n-1];accent(m);$('magic').classList.remove('open');$('avatar').hidden=true;$('prop').hidden=false;$('prop').disabled=false;$('propArt').src=asset(m.kind,true);$('propArt').alt=m.prop;$('propName').textContent=m.prop;$('prop').setAttribute('aria-label','פתיחת '+m.prop);$('sparkles').replaceChildren();prepare(n,'task');prepare(n,'hint');}
$('prop').onclick=()=>{if(mode!=='closed')return;const m=MISSIONS[current-1];$('prop').disabled=true;$('magic').classList.add('open');draw(m.kind,m.character);burst();show('mission');$('characterName').textContent=m.character;$('task').textContent=m.task;playVoice(current,'task');};
$('replay').onclick=()=>playVoice(current,'task');
$('done').onclick=()=>{if(mode!=='mission'||current!==state.done+1)return;stopVoice();state.done=current;state.pending=current<10;save();progress();if(current===10)finish(true);else showHint(true);};
function showHint(narrate){current=state.done;const m=MISSIONS[current-1];show('hint');accent(m);$('prop').hidden=true;$('magic').classList.add('open');draw(m.kind,m.character);$('awardHint').textContent=hintText(current);progress();burst();prepare(current,'hint');if(narrate)playVoice(current,'hint');}
$('awardReplay').onclick=()=>playVoice(current,'hint');
$('nextStation').onclick=()=>scanMode();
function finish(narrate){current=10;stopVoice();show('finish');accent(MISSIONS[9]);$('prop').hidden=true;$('magic').classList.add('open');draw('treasure','תיבת האוצר הפתוחה');$('treasureHint').textContent=hintText(10);progress();burst();prepare(10,'hint');if(narrate)playVoice(10,'hint');}
$('finishReplay').onclick=()=>playVoice(10,'hint');
$('manual').onclick=()=>{if(confirm('להורה: לפתוח את התחנה הבאה בלי סריקה?'))station(state.done+1);};
function parseQR(s){if(!s)return 0;let m=String(s).match(/^ARHUNT:(\d{1,2})$/);if(m)return +m[1];try{const u=new URL(s),norm=p=>p.replace(/index\.html$/,'').replace(/\/$/,'');if(u.origin===location.origin&&norm(u.pathname)===norm(location.pathname)&&u.searchParams.has('station'))return +u.searchParams.get('station');}catch{}return 0;}
try{if(window.BarcodeDetector)detector=new BarcodeDetector({formats:['qr_code']})}catch{}
const scanCanvas=document.createElement('canvas'),sc=scanCanvas.getContext('2d',{willReadFrequently:true});
async function scanFrame(t){requestAnimationFrame(scanFrame);if(mode!=='scan'||!stream||$('world').readyState<2||scanBusy||t-lastScan<260)return;lastScan=t;scanBusy=true;try{let found=[];if(detector){try{found=(await detector.detect($('world'))).map(x=>x.rawValue)}catch{detector=null}}if(!found.length&&window.jsQR){const w=$('world').videoWidth,h=$('world').videoHeight,k=Math.min(1,900/Math.max(w,h));scanCanvas.width=Math.round(w*k);scanCanvas.height=Math.round(h*k);sc.drawImage($('world'),0,0,scanCanvas.width,scanCanvas.height);const data=sc.getImageData(0,0,scanCanvas.width,scanCanvas.height),r=window.jsQR(data.data,data.width,data.height,{inversionAttempts:'dontInvert'});if(r)found=[r.data];}if(mode==='scan')for(const s of found){const n=parseQR(s);if(n>=1&&n<=10){station(n);break}}}catch(e){console.warn(e)}finally{scanBusy=false}}
requestAnimationFrame(scanFrame);
if(state.done===10)finish(false);else if(!state.intro)showIntro();else if(state.pending&&direct!==state.done+1)showHint(false);else if(direct>=1&&direct<=10)station(direct);else if(params.has('demo')&&state.done===0)station(1);else scanMode();
if(state.intro)startCamera();
window.addEventListener('pagehide',()=>{stopVoice();stopCamera()});
