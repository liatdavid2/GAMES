'use strict';
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),store='fairytale-group-v6';
const initial=()=>({done:0,intro:false,pending:false});
let state;try{state=JSON.parse(localStorage.getItem(store))}catch{}
if(!state||!Number.isInteger(state.done)||state.done<0||state.done>10)state=initial();
const direct=Number(params.get('station'));
if(params.has('start')){state=initial();history.replaceState(null,'',location.pathname);}
function save(){try{localStorage.setItem(store,JSON.stringify(state))}catch{}}save();
let photoMode=false,scanTimer=null,scanTimeout=null,pageActive=true;
let mode='',current=0,transitionTimer=null,voiceFinish=null,facing='environment',stream=null,starting=false,cameraGeneration=0,scanBusy=false,lastScan=0,detector=null;
const audio=new Audio();audio.preload='auto';let voiceToken=0,voiceURL='',utterance=null;
const notice=(id,s)=>{$(id).textContent=s;$(id).hidden=!s;if(id==='camNotice'&&mode==='scan'){ $('scanStatusText').textContent=s||'המצלמה מוכנה · סריקה אוטומטית';$('scanStatus').classList.toggle('error',Boolean(s));$('camNotice').hidden=true; }};
function stopVoice(){voiceFinish=null;voiceToken++;audio.pause();window.speechSynthesis?.cancel();speaking(false);notice('voiceNotice','');}
function speaking(on){$('avatar').classList.toggle('speaking',on);window.TaleActor?.speak(on);}
audio.onplaying=()=>speaking(true);audio.onwaiting=()=>speaking(false);audio.onpause=()=>speaking(false);audio.onerror=()=>speaking(false);audio.onended=()=>{speaking(false);completeVoice()};
function completeVoice(){const f=voiceFinish;voiceFinish=null;f?.();}
const clips=new Map();
function prepare(n,phase){
 const id=clipId(n,phase);if(clips.has(id))return clips.get(id);
 const entry={ready:false,src:null};clips.set(id,entry);
 entry.promise=(async()=>{try{entry.src=await voiceGet(id)}catch{}if(entry.src)return;
 const found=await Promise.all(['mp3','m4a','webm','ogg','wav'].map(async ext=>{try{const url='assets/audio/'+clipName(id,ext),r=await fetch(url,{method:'HEAD'});return r.ok&&!/text\/html/i.test(r.headers.get('content-type')||'')?url:null}catch{return null}}));entry.src=found.find(Boolean)||null;
 })().finally(()=>entry.ready=true);return entry;
}
function tts(text,token){if(token!==voiceToken)return;const syn=window.speechSynthesis,voice=syn?.getVoices().find(v=>/^(he|iw)([-_]|$)/i.test(v.lang));
if(!syn||!voice){notice('voiceNotice','אין קול עברי זמין. לחצו שוב על הרמקול, או הוסיפו הקלטה במסך המוביל.');return;}
utterance=new SpeechSynthesisUtterance(text);utterance.lang=voice.lang;utterance.voice=voice;utterance.rate=.85;utterance.volume=1;utterance.onstart=()=>{if(token===voiceToken)speaking(true)};utterance.onboundary=()=>{if(token===voiceToken)window.TaleActor?.word();};utterance.onend=()=>{if(token===voiceToken){speaking(false);completeVoice()}};utterance.onerror=()=>{if(token===voiceToken){speaking(false);notice('voiceNotice','לחצו על הרמקול כדי לשמוע שוב.')}};syn.speak(utterance);}
async function playVoice(n,phase,onFinish=null){stopVoice();voiceFinish=onFinish;const token=voiceToken;const entry=prepare(n,phase);
if(!entry.ready)await entry.promise;
if(token!==voiceToken)return;if(!entry.src){tts(clipText(n,phase),token);return;}
if(voiceURL){URL.revokeObjectURL(voiceURL);voiceURL='';}
audio.src=entry.src instanceof Blob?(voiceURL=URL.createObjectURL(entry.src)):entry.src;
try{await audio.play();}catch{if(token===voiceToken)notice('voiceNotice','לחצו על הרמקול כדי לנגן את ההקלטה.');}}
window.speechSynthesis?.getVoices();
const wantsCamera=()=>pageActive&&(mode==='scan'||photoMode);
function stopCamera(){$('scanView').classList.remove('ready');cameraGeneration++;stream?.getTracks().forEach(t=>t.stop());stream=null;$('world').srcObject=null;$('camera').textContent='📷';$('camera').setAttribute('aria-label','הפעלת מצלמה');}
async function startCamera(){if(!wantsCamera()||stream||starting)return;starting=true;if(mode==='scan'){$('scanStatusText').textContent='פותחים מצלמה...';$('scanStatus').classList.remove('error');}const gen=++cameraGeneration;let invalidated=false;try{if(!navigator.mediaDevices?.getUserMedia)throw Error('HTTPS');const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:720}}});if(gen!==cameraGeneration||!wantsCamera()){s.getTracks().forEach(t=>t.stop());invalidated=true;return;}stream=s;$('world').srcObject=s;$('world').classList.toggle('mirrored',s.getVideoTracks()[0]?.getSettings?.().facingMode==='user'||(facing==='user'&&!s.getVideoTracks()[0]?.getSettings?.().facingMode));await $('world').play();if(gen!==cameraGeneration){invalidated=true;return;}if(mode==='scan')$('scanView').classList.add('ready');$('camera').textContent='↻';$('camera').setAttribute('aria-label','החלפת מצלמה');notice('camNotice','');}catch{if(gen===cameraGeneration){stopCamera();notice('camNotice',mode==='scan'?'לא ניתן לפתוח מצלמה. בדקו הרשאות או השתמשו בפתיחה ידנית.':'לא ניתן לפתוח מצלמה. אפשר לנסות שוב או לחזור לאגדה.');}else invalidated=true;}finally{starting=false;if(invalidated&&wantsCamera())startCamera();}}
$('camera').onclick=async()=>{if(starting||!wantsCamera())return;if(stream){facing=facing==='environment'?'user':'environment';stopCamera();}await startCamera();};
function updateCameraUI(){const active=wantsCamera();const video=$('world');if(mode==='scan'){if(video.parentElement!==$('scanView'))$('scanView').prepend(video);}else if(video.parentElement!==document.body)document.body.insertBefore(video,document.querySelector('.shade'));document.body.dataset.camera=active?'on':'off';document.body.dataset.photo=photoMode?'on':'off';$('camera').hidden=!active;$('cancelPhoto').hidden=!photoMode;$('photo').textContent=photoMode?'📸 צלמו עכשיו':'📷 צילום עם הדמות';$('finalPhoto').textContent=photoMode?'📸 צלמו עכשיו':'📷 צילום עם האוצר';if(!active){stopCamera();notice('camNotice','');}window.TaleActor?.refresh();}
function endPhoto(){photoMode=false;updateCameraUI();notice('photoNotice','');}
$('cancelPhoto').onclick=endPhoto;
const panels=['story','search','scan','closed','mission','hint','finish'];
function show(id){clearTimeout(transitionTimer);clearInterval(scanTimer);clearTimeout(scanTimeout);scanTimer=null;scanTimeout=null;$('awardKey').hidden=true;document.body.dataset.mode=id;panels.forEach(x=>$(x).hidden=x!==id);$('magic').hidden=false;mode=id;photoMode=false;updateCameraUI();notice('voiceNotice','');if(id==='scan'){scanTimer=setInterval(()=>scanFrame(performance.now()),260);scanTimeout=setTimeout(()=>{if(mode==='scan')searchMode('המצלמה כובתה. לחצו שוב כשתמצאו את הכרטיס.');},45000);}}
function worldScene(kind){document.body.dataset.world=kind;const url='assets/tales/worlds/'+kind+'.webp';$('fairytaleBackground').style.backgroundImage='url("'+url+'")';}
function progress(){ $('keyCount').textContent=`🗝️ ${state.done} מתוך 10 מפתחות`; $('keys').replaceChildren(...Array.from({length:10},(_,i)=>{const e=document.createElement('span');e.textContent='🗝️';e.className=i<state.done?'earned':'unearned';return e})); }
const asset=(kind,prop=false)=>'assets/tales/fairytale/'+(prop?'prop-':'')+kind+'.webp';
function draw(kind,name){const a=$('avatar');window.TaleActor?.select(kind);if($('drawing').getAttribute('src')!==asset(kind)){$('drawing').src=asset(kind);a.style.animation='none';void a.offsetWidth;a.style.animation='';} $('drawing').alt=name;a.hidden=false;if($('drawing').complete)window.TaleActor?.load();}
const preloadArt=()=>{for(const kind of ['intro',...MISSIONS.map(m=>m.kind)]){const bg=new Image();bg.src='assets/tales/worlds/'+kind+'.webp';}for(const m of MISSIONS){for(const prop of [true,false]){const im=new Image();im.src=asset(m.kind,prop)}}const im=new Image();im.src=asset('treasure');}; window.addEventListener('load',preloadArt,{once:true});
function accent(m){document.documentElement.style.setProperty('--accent',m.color);worldScene(m.kind);}
function burst(){const e=$('sparkles');e.replaceChildren();for(let i=0;i<28;i++){const p=document.createElement('i'),a=i/28*Math.PI*2,r=60+Math.random()*145;p.textContent=i%3===0?'✧':'✦';p.style.setProperty('--x',Math.cos(a)*r+'px');p.style.setProperty('--y',Math.sin(a)*r+'px');p.style.setProperty('--d',Math.random()*.2+'s');p.style.setProperty('--s',12+Math.random()*20+'px');e.append(p);}}
function showIntro(){current=0;show('story');accent(INTRO);$('magic').classList.add('open');$('prop').hidden=true;draw('intro',INTRO.character);$('storyText').textContent=introNarration();prepare(0,'intro');progress();burst();}
// Explicit play button unlocks mobile sound. Do not rely on autoplay permission.
$('storyReplay').onclick=()=>playVoice(0,'intro');
$('beginHunt').onclick=()=>{const go=()=>{if(mode!=='story')return;state.intro=true;save();if(direct===1||params.has('demo'))station(1);else searchMode();};if($('beginHunt').dataset.started){go();return;}$('beginHunt').dataset.started='1';$('beginHunt').textContent='המשיכו לתחנה הראשונה ←';playVoice(0,'intro',go);};
// Waiting for children to find a card never starts the camera.
const cardName=m=>m.card||m.prop;
const cardAsset=m=>['aladdin','cinderella','sisters'].includes(m.kind)?'assets/tales/cards/'+m.kind+'.webp':asset(m.kind,true);
function searchMode(message=''){stopVoice();if(state.done===10){finish(false);return;}state.pending=false;save();show('search');current=state.done;const prev=current?MISSIONS[current-1]:INTRO,next=MISSIONS[current];accent(prev);$('magic').classList.add('open');$('prop').hidden=true;draw(prev.kind,prev.character);progress();$('searchTitle').textContent=message||('חפשו את כרטיס תחנה '+(current+1));$('searchHint').textContent=window.HUNT_CLUES.locations[current]||'';$('targetArt').src=cardAsset(next);$('targetArt').alt=cardName(next);$('targetName').textContent=cardName(next);}
function scanMode(){if(!['search','hint'].includes(mode)||state.done===10)return;stopVoice();facing='environment';show('scan');current=state.done;progress();const next=MISSIONS[state.done];$('scanStep').textContent='תחנה '+(state.done+1)+' מתוך 10';$('scantext').textContent='סרקו את כרטיס הקסם';$('scanName').textContent=cardName(next);$('scanArt').src=cardAsset(next);$('scanArt').alt=cardName(next);$('scanHint').textContent='הכניסו את קוד ה־QR למסגרת.';$('scanStatusText').textContent='מחכים למצלמה...';$('scanStatus').classList.remove('error');startCamera();}
$('openScanner').onclick=scanMode;
$('cancelScan').onclick=()=>searchMode();$('scanSwitch').onclick=()=>$('camera').click();
function station(n){if(!Number.isInteger(n)||n!==state.done+1){searchMode('זה לא הכרטיס הבא · המשיכו לחפש');return;}stopVoice();current=n;show('closed');progress();const m=MISSIONS[n-1];accent(m);$('magic').classList.remove('open');$('avatar').hidden=true;$('prop').hidden=false;$('prop').disabled=false;$('propArt').src=asset(m.kind,true);$('propArt').alt=m.prop;$('propName').textContent=m.prop;$('prop').setAttribute('aria-label','פתיחת '+m.prop);$('sparkles').replaceChildren();prepare(n,'task');prepare(n,'hint');transitionTimer=setTimeout(()=>{if(mode==='closed'&&current===n)reveal();},1000);}
function reveal(){if(mode!=='closed')return;const m=MISSIONS[current-1];$('prop').disabled=true;$('magic').classList.add('open');draw(m.kind,m.character);burst();show('mission');$('characterName').textContent=m.character;$('task').textContent=m.task;playVoice(current,'task');}
$('prop').onclick=reveal;
$('replay').onclick=()=>playVoice(current,'task');
$('done').onclick=()=>{if(mode!=='mission'||current!==state.done+1)return;stopVoice();state.done=current;state.pending=current<10;save();progress();if(current===10)finish(true);else showHint(true);};
function showHint(narrate){current=state.done;const m=MISSIONS[current-1];show('hint');accent(m);$('prop').hidden=true;$('magic').classList.add('open');draw(m.kind,m.character);$('awardHint').textContent=hintText(current);progress();burst();prepare(current,'hint');$('awardKey').hidden=false;const advance=()=>{if(mode==='hint'){clearTimeout(transitionTimer);transitionTimer=setTimeout(()=>{if(mode==='hint')searchMode()},1800)}};if(narrate){playVoice(current,'hint',advance);transitionTimer=setTimeout(()=>{if(mode==='hint'&&!$('avatar').classList.contains('speaking'))searchMode()},22000);}else transitionTimer=setTimeout(()=>{if(mode==='hint')searchMode()},6500);}
$('awardReplay').onclick=()=>playVoice(current,'hint');
$('nextStation').onclick=()=>scanMode();
function finish(narrate){current=10;stopVoice();show('finish');accent(MISSIONS[9]);$('prop').hidden=true;$('magic').classList.add('open');draw('treasure','תיבת האוצר הפתוחה');$('treasureHint').textContent=hintText(10);progress();burst();prepare(10,'hint');$('awardKey').hidden=false;if(narrate)playVoice(10,'hint');}
$('finishReplay').onclick=()=>playVoice(10,'hint');
$('manual').onclick=$('manualSearch').onclick=()=>{if(confirm('להורה: לפתוח את התחנה הבאה בלי סריקה?'))station(state.done+1);};
function parseQR(s){if(!s)return 0;let m=String(s).match(/^ARHUNT:(\d{1,2})$/);if(m)return +m[1];try{const u=new URL(s),norm=p=>p.replace(/index\.html$/,'').replace(/\/$/,'');if(u.origin===location.origin&&norm(u.pathname)===norm(location.pathname)&&u.searchParams.has('station'))return +u.searchParams.get('station');}catch{}return 0;}
try{if(window.BarcodeDetector)detector=new BarcodeDetector({formats:['qr_code']})}catch{}
const scanCanvas=document.createElement('canvas'),sc=scanCanvas.getContext('2d',{willReadFrequently:true});
async function scanFrame(t){if(mode!=='scan'||!stream||$('world').readyState<2||scanBusy||t-lastScan<260)return;lastScan=t;scanBusy=true;const gen=cameraGeneration;try{let found=[];if(detector){try{found=(await detector.detect($('world'))).map(x=>x.rawValue)}catch{detector=null}}if(gen!==cameraGeneration||mode!=='scan')return;if(!found.length&&window.jsQR){const w=$('world').videoWidth,h=$('world').videoHeight,k=Math.min(1,900/Math.max(w,h));scanCanvas.width=Math.round(w*k);scanCanvas.height=Math.round(h*k);sc.drawImage($('world'),0,0,scanCanvas.width,scanCanvas.height);const data=sc.getImageData(0,0,scanCanvas.width,scanCanvas.height),r=window.jsQR(data.data,data.width,data.height,{inversionAttempts:'dontInvert'});if(r)found=[r.data];}if(mode==='scan'&&gen===cameraGeneration)for(const s of found){const n=parseQR(s);if(n>=1&&n<=10){station(n);break}}}catch(e){console.warn(e)}finally{scanBusy=false}}
if(state.done===10)finish(false);else if(!state.intro)showIntro();else if(state.pending&&direct!==state.done+1)showHint(false);else if(direct>=1&&direct<=10)station(direct);else if(params.has('demo')&&state.done===0)station(1);else searchMode();
function suspendCamera(){if(mode==='scan')searchMode();else if(photoMode)endPhoto();clearInterval(scanTimer);clearTimeout(scanTimeout);stopCamera();}
window.addEventListener('pagehide',()=>{suspendCamera();pageActive=false;stopVoice();});
window.addEventListener('pageshow',()=>{pageActive=true;});
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendCamera();});


let photoTimer;
function photo(){if(!['mission','finish'].includes(mode))return;if(!photoMode){photoMode=true;facing='user';updateCameraUI();startCamera();return;}const v=$('world'),art=$('drawing');if(!stream||v.readyState<2||!art.complete||!art.naturalWidth){notice('photoNotice','הפעילו מצלמה והמתינו לטעינת הדמות.');return;}const c=document.createElement('canvas'),ctx=c.getContext('2d');const vw=innerWidth,vh=innerHeight,ratio=Math.min(2,1920/Math.max(vw,vh));c.width=Math.round(vw*ratio);c.height=Math.round(vh*ratio);ctx.scale(ratio,ratio);const z=Math.max(vw/v.videoWidth,vh/v.videoHeight),w=v.videoWidth*z,h=v.videoHeight*z;ctx.save();if(v.classList.contains('mirrored')){ctx.translate(vw,0);ctx.scale(-1,1)}ctx.drawImage(v,(vw-w)/2,(vh-h)/2,w,h);ctx.restore();const r=art.getBoundingClientRect(),scale=Math.min(r.width/art.naturalWidth,r.height/art.naturalHeight);const aw=art.naturalWidth*scale,ah=art.naturalHeight*scale;ctx.drawImage(art,r.x+(r.width-aw)/2,r.y+(r.height-ah)/2,aw,ah);c.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='fairytale-'+String(current).padStart(2,'0')+'-'+Date.now()+'.jpg';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),15000);notice('photoNotice','התמונה הועברה להורדות במכשיר.');clearTimeout(photoTimer);photoTimer=setTimeout(()=>notice('photoNotice',''),3500)},'image/jpeg',.94);endPhoto();}
$('photo').onclick=$('finalPhoto').onclick=photo;

// Keep the whole character above the actual control panel on small screens.
function fitGroupArt(){const panel=$(mode);if(!panel||mode==='scan'||innerHeight<=550)return;const bottom=Math.max(110,Math.ceil(panel.getBoundingClientRect().height)+12);document.documentElement.style.setProperty('--group-bottom',bottom+'px');}
if(window.ResizeObserver){const ro=new ResizeObserver(fitGroupArt);panels.forEach(p=>ro.observe($(p)));}window.addEventListener('resize',fitGroupArt);
