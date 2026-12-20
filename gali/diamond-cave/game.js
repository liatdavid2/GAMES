"use strict";
const $=id=>document.getElementById(id);
const phases=[{gems:5,rocks:4},{gems:8,rocks:6},{gems:10,rocks:8}];
const hues=[193,285,325,105,43,220];
let stage=0,total=0,found=0,playing=false,muted=false,best=0,ctx;
try{best=Number(localStorage.getItem('diamond-cave-best')||0)||0}catch{}
function sound(type){
  if(muted)return;
  try{
    ctx ||= new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const notes=type==='rock'?[180]:type==='win'?[523,659,784,1046]:[740,988];
    notes.forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.09;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.2)});
  }catch{}
}
function update(){
  $('level').textContent=(stage+1)+' / '+phases.length;
  $('count').textContent=found+' / '+phases[stage].gems;
  $('score').textContent=total;$('best').textContent=best;
  const percent=Math.round(found/phases[stage].gems*100);
  $('bar').style.width=percent+'%';
  $('bar').parentElement.setAttribute('aria-valuenow',percent);
}
function save(){if(total>best){best=total;try{localStorage.setItem('diamond-cave-best',String(best))}catch{}}}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function popup(emoji,title,description,label,action){
  playing=false;$('hero').textContent=emoji;$('heading').textContent=title;$('description').textContent=description;$('action').textContent=label;$('action').onclick=action;$('overlay').hidden=false;$('action').focus();
}
function startLevel(){
  found=0;playing=true;$('overlay').hidden=true;$('items').replaceChildren();
  $('message').textContent='אספו את כל היהלומים הנוצצים!';
  const config=phases[stage];
  const deck=shuffle([...Array(config.gems).fill('gem'),...Array(config.rocks).fill('rock'),...Array(18-config.gems-config.rocks).fill('empty')]);
  deck.forEach((kind,i)=>{
    if(kind==='empty'){const blank=document.createElement('div');blank.setAttribute('aria-hidden','true');$('items').append(blank);return}
    const button=document.createElement('button');button.className='item '+kind;
    button.type='button';button.setAttribute('aria-label',kind==='gem'?'יהלום':'אבן');
    button.style.setProperty('--h',hues[Math.floor(Math.random()*hues.length)]);
    button.style.setProperty('--delay',(-Math.random()*2.3)+'s');
    button.style.setProperty('--rotation',(Math.random()*30-15)+'deg');
    button.innerHTML=kind==='gem'?'<span class="shape" aria-hidden="true"><span class="facet"></span><span class="ridge"></span><span class="gleam">✦</span></span>':'<span class="shape" aria-hidden="true"></span>';
    button.addEventListener('click',()=>choose(button,kind));
    $('items').append(button);
  });update();
}
function choose(button,kind){
  if(!playing||button.disabled)return;
  if(kind==='rock'){
    sound('rock');button.classList.remove('shake');void button.offsetWidth;button.classList.add('shake');
    $('message').textContent='זו אבן! חפשו יהלום נוצץ ✨';
    return;
  }
  sound('gem');button.disabled=true;button.classList.add('collected');found++;total+=10;save();update();
  const burst=document.createElement('span');burst.className='burst';burst.textContent='+10 ✦';
  const r=button.getBoundingClientRect(), a=$('arena').getBoundingClientRect();burst.style.left=(r.left-a.left+r.width/2-22)+'px';burst.style.top=(r.top-a.top+10)+'px';$('arena').append(burst);setTimeout(()=>burst.remove(),800);
  $('message').textContent='כל הכבוד! עוד '+(phases[stage].gems-found)+' יהלומים';
  if(found===phases[stage].gems){
    playing=false;sound('win');
    if(stage===phases.length-1){
      popup('🏆','כל הכבוד! מצאתם את האוצר!','אספתם '+phases.reduce((a,b)=>a+b.gems,0)+' יהלומים וצברתם '+total+' נקודות!','שחקו שוב',newGame);
    }else{
      popup('🌟','כל היהלומים נמצאו!','שלב '+(stage+1)+' הושלם. מוכנים למערה הבאה?','לשלב הבא',()=>{stage++;startLevel()});
    }
  }else if(document.activeElement===button){$('items').querySelector('button:not(:disabled)')?.focus({preventScroll:true})}
}
function newGame(){stage=0;total=0;found=0;startLevel()}
$('action').onclick=newGame;
$('restart').onclick=()=>{stage=0;total=0;found=0;update();$('items').replaceChildren();$('message').textContent='אספו את היהלומים, לא את האבנים!';popup('💎','ציידי היהלומים!','לחצו על היהלומים והיזהרו מהאבנים!','בואו נשחק!',newGame)};
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'🔇':'🔊';$('sound').setAttribute('aria-label',muted?'הפעלת צלילים':'כיבוי צלילים');if(!muted)sound('gem')};
update();
