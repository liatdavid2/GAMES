
'use strict';
const $ = id => document.getElementById(id), c = $('view'), g = c.getContext('2d'), v = $('source');
let facing='user', switching=false, noticeTimer=0, micPending=false, statusUntil=0, audioRequest=0;
const viewport = $('editViewport');
let stream = null, model = null, faceModel = null, epoch = 0, last = -1, rec = null, timer = 0, url = '', anchors = {}, maskReady = false, recordMode = 'record';

const META = {
  crown: {
    label: '👑 Flower Crowns and Tiaras',
    sizeLabel: 'Crown Size',
    xLabel: 'Right / Left',
    yLabel: 'Up / Down',
    width: 1.12,
    offset: 0.07,
    vertical: 0.94,
    maxSize: 180,
    maxShift: 180,
    items: ['rose:Roses','violet:Purple Flowers','sunflower:Sunflowers','lily:White Lily','blue:Blue Crown','crystal:Crystal Crown','ruby:Red Crown','pearl:Pearl Crown']
  },
  mask: {
    label: '🎭 Eye Masks',
    sizeLabel: 'Mask Size',
    xLabel: 'Right / Left',
    yLabel: 'Up / Down',
    width: 1.25,
    offset: 0.02,
    vertical: 0.58,
    maxSize: 180,
    maxShift: 140,
    items: ['ladybug:Ladybug','bat:Bat Mask','wonder:Superhero','ice:Ice','butterfly:Butterfly','unicorn:Unicorn','flower:Flowers','star:Star','iron:Armor']
  },
  wing: {
    label: '🦋 Wings',
    sizeLabel: 'Wing Size',
    xLabel: 'Right / Left',
    yLabel: 'Up / Down',
    width: 2.65,
    offset: 0.38,
    vertical: 0.50,
    maxSize: 250,
    maxShift: 220,
    items: ['fairy:Fairy','butterfly:Blue Butterfly','ice:Ice','angel:Angel','pink:Pink Butterfly','flower:Flowers','dragon:Dragon','peacock:Peacock','gold:Gold']
  }
};

META.crown.items.push(...["new-rescue:Rescue", "new-heart:Heart", "new-frost:Ice", "new-fairyflower:Fairy Flowers", "new-horn:Unicorn", "new-sea:Ocean", "new-rainbow:Rainbow", "new-jungle:Jungle", "new-candy:Candy", "new-moon:Moon", "new-royal:Royal", "new-daisy:Daisies"]);
META.mask.items.push(...["new-dot:Ladybug", "new-darkbat:Bat", "new-web:Spider", "new-frost:Ice", "new-fairy:Fairy", "new-horn:Unicorn", "new-fox:Fox", "new-panda:Panda", "new-rescue:Rescue", "new-sea:Ocean", "new-rainbow:Rainbow", "new-goldstar:Star"]);
META.wing.items.push(...["new-rose:Pink Fairy", "new-frost:Crystal", "new-white:White Angel", "new-rainbow:Rainbow", "new-tropical:Peacock", "new-fire:Fire Dragon", "new-rescue:Rescue", "new-sea:Ocean", "new-garden:Flowers", "new-sunset:Sunset", "new-moon:Moon", "new-royal:Gold"]);
META.hat={label:'🎩 Hats',width:1.35,offset:.10,vertical:.95,maxSize:220,items:['fire:Firefighter','pilot:Pilot','wizard:Wizard','party:Party','space:Space','cat:Cat','rabbit:Rabbit','chef:Chef','winter:Winter','pirate:Pirate','safari:Safari','stars:Stars'].map(x=>'new-'+x)};
META.ear={label:'🐾 Animal Ears',width:1.45,offset:.13,vertical:.78,maxSize:220,items:['dog:Dog','cat:Cat','rabbit:Rabbit','fox:Fox','panda:Panda','deer:Deer']};

const BODY_KINDS=['chest','belt','wrist','knee','shoulder','shoe'];
const paired=new Set(['wrist','knee','shoulder','shoe']);
const kindOf=k=>k.split(':')[0];
const slots=k=>paired.has(k)?[k+':L',k+':R']:[k];
const bodyItems={"chest":["butterfly:Rainbow Butterfly","heart:Crystal Heart","star:Star Shield","rainbow:Rainbow in Clouds","unicorn:Unicorn"],"belt":["heart:Winged Heart","butterfly:Purple Butterfly","star:Rainbow Star","flower:Pink Flowers","ice:Ice Crystal"],"wrist":["gem:Purple Gem","rainbow:Rainbow Star","ice:Snowflake","flower:Pink Flower","star:Superhero Star"],"knee":["star:Gold Star","heart:Crystal Heart","ice:Snowflake","rainbow:Rainbow in Clouds","butterfly:Magic Butterfly"],"shoulder":["flower:Pink Flowers","butterfly:Rainbow Butterfly","gold:Golden Wings","ice:Blue Crystals","rainbow:Rainbow Feathers"],"shoe":["butterfly:Winged Shoe","heart:Pink Heart Shoe","rainbow:Rainbow Shoe","ice:Ice Shoe","star:Superhero Shoe"]};
for(const [k,label,width] of [['chest','👕 Chest Badges',.92],['belt','🎀 Belts',1.15],['wrist','💎 Bracelets',.34],['knee','⭐ Knee Pads',.40],['shoulder','🌸 Shoulders',.43],['shoe','👟 Shoes',.64]]) META[k]={label,width,offset:0,vertical:.5,maxSize:250,items:bodyItems[k]};
const COLLECTIONS={"chest":["rainbow-1:Rainbow – Royal Heart","rainbow-2:Rainbow – Rainbow Star","rainbow-3:Rainbow – Rainbow Butterfly","kpop-1:K-pop – Chrome Heart","kpop-2:K-pop – Star Microphone","kpop-3:K-pop – Headphones and Lightning","crystal-1:Crystal Fairies – Winged Heart","crystal-2:Crystal Fairies – Snowflake","crystal-3:Crystal Fairies – Crystal Flower","hero-1:Neon Heroes – Winged Star","hero-2:Neon Heroes – Lightning Shield","hero-3:Neon Heroes – Winged Heart","soccer-1:Sports – Soccer Ball and Trophy","soccer-2:Sports – Basketball and Hoop","soccer-3:Sports – Tennis and Rackets","stage-1:Stage Stars – Winged Microphone","stage-2:Stage Stars – Headphones","stage-3:Stage Stars – Music Heart","adventure-1:Adventures – Race Car","adventure-2:Adventures – Space Rocket","adventure-3:Adventures – Robot"],"belt":["rainbow-1:Rainbow – Rainbow and Clouds","rainbow-2:Rainbow – Winged Heart","rainbow-3:Rainbow – Rainbow Star","kpop-1:K-pop – Holographic Star","kpop-2:K-pop – Pink Heart","kpop-3:K-pop – Lightning","crystal-1:Crystal Fairies – Transparent Butterfly","crystal-2:Crystal Fairies – Gem","crystal-3:Crystal Fairies – Snowflakes","hero-1:Neon Heroes – Equalizer","hero-2:Neon Heroes – Winged Star","hero-3:Neon Heroes – Lightning","soccer-1:Sports – Soccer Belt","soccer-2:Sports – Basketball Belt","soccer-3:Sports – Tennis Belt","stage-1:Stage Stars – Star and Chain","stage-2:Stage Stars – Chrome Lightning","stage-3:Stage Stars – Music Heart","adventure-1:Adventures – Speedometer","adventure-2:Adventures – Compass","adventure-3:Adventures – Lightning"],"wrist":["rainbow-1:Rainbow – Colorful Star","rainbow-2:Rainbow – Heart and Gems","rainbow-3:Rainbow – Rainbow and Clouds","kpop-1:K-pop – Equalizer","kpop-2:K-pop – Crystal Heart","kpop-3:K-pop – Microphone","crystal-1:Crystal Fairies – Crystal Butterfly","crystal-2:Crystal Fairies – Ice","crystal-3:Crystal Fairies – Pink Flower","hero-1:Neon Heroes – Star","hero-2:Neon Heroes – Star Wings","hero-3:Neon Heroes – Equalizer","soccer-1:Sports – Soccer Sweatband","soccer-2:Sports – Basketball Sweatband","soccer-3:Sports – Tennis Sweatband","stage-1:Stage Stars – Equalizer","stage-2:Stage Stars – Lightning","stage-3:Stage Stars – Star","adventure-1:Adventures – Dinosaur","adventure-2:Adventures – Lightning","adventure-3:Adventures – Star"],"knee":["rainbow-1:Rainbow – Rainbow Star","rainbow-2:Rainbow – Colorful Heart","rainbow-3:Rainbow – Rainbow Butterfly","kpop-1:K-pop – Neon Star","kpop-2:K-pop – Chrome Heart","kpop-3:K-pop – Neon Lightning","crystal-1:Crystal Fairies – Butterfly","crystal-2:Crystal Fairies – Snowflake","crystal-3:Crystal Fairies – Pink Flower","hero-1:Neon Heroes – Blue Star","hero-2:Neon Heroes – Wings","hero-3:Neon Heroes – Lightning","soccer-1:Sports – Blue Knee Pad","soccer-2:Sports – Orange Knee Pad","soccer-3:Sports – Green Knee Pad","stage-1:Stage Stars – Star","stage-2:Stage Stars – Lightning","stage-3:Stage Stars – Equalizer","adventure-1:Adventures – Racing","adventure-2:Adventures – Space","adventure-3:Adventures – Robot"],"shoulder":["rainbow-1:Rainbow – Rainbow Feathers","rainbow-2:Rainbow – Clouds and Ribbons","rainbow-3:Rainbow – Rainbow Crystal","kpop-1:K-pop – Stage Stars","kpop-2:K-pop – Pink Feathers","kpop-3:K-pop – Stage Crystal","crystal-1:Crystal Fairies – Crystal Feathers","crystal-2:Crystal Fairies – Blue Ice","crystal-3:Crystal Fairies – Pink Flower","hero-1:Neon Heroes – Star","hero-2:Neon Heroes – Star Wings","hero-3:Neon Heroes – Crystals","soccer-1:Sports – Soccer Badge","soccer-2:Sports – Basketball Badge","soccer-3:Sports – Tennis Badge","stage-1:Stage Stars – Chrome Feathers","stage-2:Stage Stars – Lightning","stage-3:Stage Stars – Stage Lights","adventure-1:Adventures – Dinosaur","adventure-2:Adventures – Robot Star","adventure-3:Adventures – Exploration"],"shoe":["rainbow-1:Rainbow – Winged Star","rainbow-2:Rainbow – Winged Heart","rainbow-3:Rainbow – Rainbow Butterfly","kpop-1:K-pop – Pink Heart","kpop-2:K-pop – Black Star","kpop-3:K-pop – Silver Lightning","crystal-1:Crystal Fairies – Purple Butterfly","crystal-2:Crystal Fairies – Blue Ice","crystal-3:Crystal Fairies – Pink Flower","hero-1:Neon Heroes – Star","hero-2:Neon Heroes – Wings","hero-3:Neon Heroes – Lightning","soccer-1:Sports – Soccer Shoe","soccer-2:Sports – Basketball Shoe","soccer-3:Sports – Tennis Shoe","stage-1:Stage Stars – Blue Lightning","stage-2:Stage Stars – Pink Heart","stage-3:Stage Stars – Purple Star","adventure-1:Adventures – Racing","adventure-2:Adventures – Space","adventure-3:Adventures – Robot"]};
for(const k of BODY_KINDS) META[k].items.push(...COLLECTIONS[k]);
// New generated artwork, with fixed silhouettes and live lighting effects.
META.wing.items.push('magic-rainbow:Glowing Rainbow Wings');
META.crown.items.push('magic-tiara:Sparkling Diamond Tiara');
META.mask.items.push('magic-fairy:Glowing Fairy Mask');
META.chest.items.push('magic-heart:Magic Rainbow Heart','magic-soccer:Classic Soccer Trophy','magic-headphones:Magic K-pop Headphones');
META.wrist.items.push('magic-cuff:Winged Heart Bracelet');
META.belt.items.push('magic-buckle:Magic Rainbow Belt');
META.shoulder.items.push('magic-crystal:Magic Crystal Shoulders');
const STYLES=[["all","All"],["rainbow","🌈 Rainbow"],["kpop","🎤 K-pop"],["crystal","💎 Crystal"],["hero","⚡ Neon Heroes"],["soccer","⚽ Soccer"],["stage","🎧 Stage Stars"],["adventure","🚀 Adventures"],["classic","✨ Classic"]];
META.crown.items.push('sports-headband-1:Soccer Headband','sports-headband-2:Basketball Headband','sports-headband-3:Tennis Headband');
let styleFilter="all";
if(window.ARWorld?.id==='sports'){Object.assign(META.crown,{label:'🏅 Headbands',width:1.07,offset:.22,vertical:.5});}

if(window.ARWorld)for(const [kind,meta] of Object.entries(META))meta.items=meta.items.filter(entry=>window.ARWorld.match(kind,entry));

const picked = Object.fromEntries(Object.keys(META).map(k=>[k,'none']));
const imgs = {};
const settings = Object.fromEntries(Object.keys(META).map(k=>[k,{size:1,x:0,y:0}]));

function preload(){
  for(const [kind, meta] of Object.entries(META)){
    for(const entry of meta.items){
      const [id] = entry.split(':');
      const im = new Image();
      im.dataset.src = 'assets/accessories/' + kind + '-' + id + '.png?v=15';
      imgs[kind + '-' + id] = im;
    }
  }
}

function assetImage(kind,id){const im=imgs[kind+'-'+id];if(im&&!im.getAttribute('src')) im.src=im.dataset.src;return im;}
let fingerSize=.8,powerSize=.8,fingerPower='none',power='none', handModel=null, handLoad=null, handError=false, handVideo=-1, handTime=-Infinity;
let activeKind='crown', activeSlot='crown', editing=false, openKind=null, drag=null;
const overlay=$('editOverlay'), og=overlay.getContext('2d'), boxes={};
function syncViewportAspect(){
  if(!viewport || !c.width || !c.height) return;
  viewport.style.aspectRatio = `${c.width} / ${c.height}`;
}

const captureIcons={record:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="2"/>',save:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',processing:'<path d="M12 3a9 9 0 1 1-9 9"/>',photo:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>'};
function captureIcon(k){return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+captureIcons[k]+'</svg>';}
function setRecordButton(mode){
 recordMode=mode; const btn=$('record'); const labels={record:['●','Record Video'],stop:['■','Stop Recording'],processing:['…','Preparing Video'],save:['⬇','Save Video']}; const [symbol,label]=labels[mode];btn.innerHTML=captureIcon(mode)+'<span class="capture-label">'+label+'</span>';btn.setAttribute('aria-label',label);btn.title=mode==='record'?ARVideo.LIMIT_MESSAGE:label;btn.dataset.mode=mode;updateCameraButton();btn.disabled=mode==='processing'||(mode==='record'&&(!stream||!c.captureStream||!window.MediaRecorder));
}

function createPicker(){
 const host=$('filters'); host.replaceChildren();
 host.parentElement.hidden=!openKind;
 $('editToggle').hidden=!Object.values(picked).some(x=>x!=='none');
 $('editToggle').setAttribute('aria-pressed',String(editing));
 const tabs=$('categoryTabs'), scroll=tabs.scrollLeft, scrollY=tabs.scrollTop; tabs.replaceChildren();
 for(const kind of ['power','fingers','crown','mask','hat','wing','ear',...BODY_KINDS]){const meta=kind==='power'?{label:'⚡ Super Powers',items:ARPower.items}:kind==='fingers'?{label:'✨ Magic Fingers',items:ARPower.fingers}:META[kind];if(!meta.items.length)continue;
  const b=document.createElement('button'); b.innerHTML='<span class="cat-icon">'+meta.label.split(' ')[0]+'</span><span class="cat-name">'+({power:'Powers',fingers:'Fingers',crown:window.ARWorld?.id==='sports'?'Headbands':'Crowns',mask:'Masks',hat:'Hats',wing:'Wings',ear:'Ears',chest:'Chest',belt:'Belts',wrist:'Bracelets',knee:'Knee Pads',shoulder:'Shoulders',shoe:'Shoes'}[kind])+'</span>'; b.title=meta.label; if((kind==='power'&&power!=='none')||(kind==='fingers'&&fingerPower!=='none'))b.classList.add('power-active'); b.setAttribute('aria-label',meta.label); b.setAttribute('aria-pressed',openKind===kind); b.onclick=()=>{if(kind!=='power'&&kind!=='fingers'){activeKind=kind;activeSlot=slots(kind)[0];}editing=false;openKind=openKind===kind?null:kind;createPicker();}; tabs.append(b);
 }
 tabs.scrollLeft=scroll;tabs.scrollTop=scrollY;
 
 if(openKind==='power'||openKind==='fingers'){
  const isFinger=openKind==='fingers';
  {const sizes=document.createElement('div');sizes.className='style-bar power-sizes';for(const [label,value] of (isFinger?[['Small',.8],['Medium',1.15],['Large',1.6]]:[['Small',.8],['Medium',1],['Large',1.25]])){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String((isFinger?fingerSize:powerSize)===value));b.onclick=()=>{if(isFinger){fingerSize=value;ARPower.setFingerSize(value);}else{powerSize=value;ARPower.setSize(value);}createPicker();};sizes.append(b);}host.append(sizes);}
  const row=document.createElement('div');row.className='accessory-row power-row';
  for(const [id,icon,label] of [['none','⊘','Off'],...(isFinger?ARPower.fingers:ARPower.items)]){
   const b=document.createElement('button');b.className='accessory-choice power-choice';b.setAttribute('aria-pressed',String((isFinger?fingerPower:power)===id));b.setAttribute('aria-label',label);b.title=label;
   const glyph=document.createElement('span');glyph.className='power-icon';glyph.textContent=icon;const name=document.createElement('span');name.className='power-name';name.textContent=label;if(id!=='none'&&id!=='lights'){const im=document.createElement('img');im.src='assets/powers/'+id+'.webp';im.alt='';b.append(im,name);}else b.append(glyph,name);
   b.onclick=()=>{if(isFinger)fingerPower=id;else{power=id;ARPower.resetCharge();}handVideo=-1;openKind=null;createPicker();if(id!=='none'&&stream)loadHandModel();};row.append(b);
  }
  host.append(row);const close=document.createElement('button');close.className='drawer-close';close.textContent='×';close.setAttribute('aria-label','Close Powers');close.onclick=()=>{openKind=null;createPicker();};host.append(close);return;
 }
 if(openKind){const kind=openKind, row=document.createElement('div'); row.className='accessory-row'; const title=document.createElement('h2');title.className='gallery-title';title.textContent=META[kind].label;host.append(title);const fx=document.createElement('button');fx.className='magic-toggle';fx.textContent=window.ARMagic?.enabled?'✨ Effects On':'✨ Effects Off';fx.setAttribute('aria-pressed',String(window.ARMagic?.enabled));fx.onclick=()=>{window.ARMagic?.setEnabled(!window.ARMagic.enabled);fx.textContent=window.ARMagic.enabled?'✨ Effects On':'✨ Effects Off';fx.setAttribute('aria-pressed',String(window.ARMagic.enabled));};host.append(fx);
 let items=META[kind].items;
 if(!window.ARWorld&&BODY_KINDS.includes(kind)){const styleBar=document.createElement('div');styleBar.className='style-bar';styleBar.setAttribute('aria-label','Accessory Style');for(const [key,label] of STYLES){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(styleFilter===key));b.onclick=()=>{styleFilter=key;createPicker();};styleBar.append(b);}host.append(styleBar);requestAnimationFrame(()=>styleBar.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'}));if(styleFilter==='classic')items=items.filter(e=>!COLLECTIONS[kind].includes(e));else if(styleFilter!=='all')items=items.filter(e=>e.startsWith(styleFilter+'-'));}
 for(const entry of ['none:None',...items]){const [id,label]=entry.split(':');const b=document.createElement('button');b.className='accessory-choice';b.setAttribute('aria-pressed',picked[kind]===id);b.title=label;
 if(id==='none'){const x=document.createElement('span');x.className='none-symbol';x.textContent='⊘';b.append(x);}else{const src=imgs[kind+'-'+id];const im=document.createElement('img');im.src=src.dataset.src;im.alt=label;im.loading='lazy';b.append(im);}const cap=document.createElement('span');cap.className='accessory-label';cap.textContent=label;b.append(cap);
 b.onclick=()=>{picked[kind]=id;activeKind=kind;activeSlot=slots(kind)[0];settings[kind]={size:1,x:0,y:0};editing=false;openKind=null;last=-1;createPicker();};row.append(b);}
 host.append(row);const close=document.createElement('button');close.className='drawer-close';close.textContent='×';close.setAttribute('aria-label','Close Accessories');close.onclick=()=>{openKind=null;createPicker();};host.append(close);requestAnimationFrame(()=>row.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'}));}
 if(!openKind)return;
 const tools=document.createElement('div');tools.className='ar-edit-tools';
 const reset=document.createElement('button');reset.textContent='Reset Accessory';reset.onclick=()=>{settings[activeKind]={size:1,x:0,y:0};};
 const done=document.createElement('button');done.textContent=editing?'Done Editing':'Move and Resize';done.onclick=()=>{editing=!editing;openKind=null;createPicker();};const remove=document.createElement('button');remove.textContent='Delete';remove.onclick=()=>{picked[activeKind]='none';createPicker();};tools.append(reset,done,remove);host.append(tools);
}
const layer = document.createElement('canvas'), lg = layer.getContext('2d');
const matte = document.createElement('canvas'), mg = matte.getContext('2d');

let lastFaceSeen=-Infinity;
let frame={x:0,y:0,w:c.width,h:c.height};
function point(p){ return { x: frame.x+(facing==='user'?1-p.x:p.x)*frame.w, y: frame.y+p.y*frame.h }; }
function updateFrame(){const vw=v.videoWidth||960,vh=v.videoHeight||720;let w=vw,h=vh;if(recordMode==='stop'||recordMode==='processing'){w=c.width;h=c.height;}if(c.width!==w||c.height!==h){c.width=w;c.height=h;anchors={};bodyScale=0;bodySeen=0;maskReady=false;last=-1;}const scale=Math.min(w/vw,h/vh);frame={x:(w-vw*scale)/2,y:(h-vh*scale)/2,w:vw*scale,h:vh*scale};}
function valid(p){ return p && (p.visibility ?? 1) > .35 && (p.presence ?? 1) > .35 && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1; }
function pair(a, b){ a = point(a); b = point(b); if(a.x > b.x) [a,b] = [b,a]; return { x:(a.x+b.x)/2, y:(a.y+b.y)/2, w:Math.hypot(b.x-a.x,b.y-a.y), angle:Math.atan2(b.y-a.y,b.x-a.x) }; }
function smooth(k, n){ if(drag?.slot===k)return; const o = anchors[k]; if(!o){ anchors[k] = {...n}; return; } for(const key of ['x','y','w','angle']){ let d = n[key] - o[key]; if(key==='angle')d=Math.atan2(Math.sin(d),Math.cos(d)); if(Math.abs(d) > (key === 'angle' ? .015 : 2)) o[key] += d * (Math.abs(d)>(key==='angle'?.15: o.w*.12)?.82:.55); } }
function segmentation(mask){
  const w = mask.width, h = mask.height, arr = mask.getAsFloat32Array();
  matte.width = w; matte.height = h;
  const data = mg.createImageData(w, h);
  for(let i=0;i<arr.length;i++) data.data[i*4 + 3] = Math.round(255 * Math.max(0, Math.min(1, (arr[i] - .2) / .5)));
  mg.putImageData(data, 0, 0); maskReady = true;
}
// Approximate foreground silhouette when the segmentation mask is unavailable.
// Coordinates are in the original, unmirrored camera frame.
function poseMatte(p){
 if(!p||!valid(p[11])||!valid(p[12]))return false;
 matte.width=320;matte.height=Math.round(320*v.videoHeight/Math.max(1,v.videoWidth));
 const q=i=>({x:p[i].x*matte.width,y:p[i].y*matte.height});
 const a=q(11),b=q(12),w=Math.hypot(a.x-b.x,a.y-b.y);if(w<3)return false;
 mg.fillStyle='#fff';mg.strokeStyle='#fff';mg.lineCap='round';mg.lineJoin='round';
 const line=(i,j,r)=>{if(!valid(p[i])||!valid(p[j]))return;const a=q(i),b=q(j);mg.lineWidth=w*r;mg.beginPath();mg.moveTo(a.x,a.y);mg.lineTo(b.x,b.y);mg.stroke();};
 if(valid(p[23])&&valid(p[24])){mg.beginPath();for(const [n,i] of [11,12,24,23].entries()){const t=q(i);n?mg.lineTo(t.x,t.y):mg.moveTo(t.x,t.y);}mg.closePath();mg.fill();mg.lineWidth=w*.25;mg.stroke();}else{mg.lineWidth=w*.85;mg.beginPath();mg.moveTo((a.x+b.x)/2,(a.y+b.y)/2);mg.lineTo((a.x+b.x)/2,(a.y+b.y)/2+w*1.5);mg.stroke();}
 for(const [i,j,r] of [[11,13,.32],[13,15,.24],[12,14,.32],[14,16,.24],[23,25,.42],[25,27,.3],[24,26,.42],[26,28,.3]])line(i,j,r);
 if(valid(p[0])){const n=q(0);mg.beginPath();mg.ellipse(n.x,n.y-w*.08,w*.38,w*.48,0,0,Math.PI*2);mg.fill();}return true;
}
function poseHead(p){if(!valid(p[7])||!valid(p[8]))return;const a=pair(p[7],p[8]);if(a.w<4)return;const top={...a,y:a.y-a.w*.64};for(const k of ['crown','hat','ear'])smooth(k,top);if(valid(p[2])&&valid(p[5]))smooth('mask',pair(p[2],p[5]));}
// Each limb has its own anchor. Use shoulder/hip span as a stable body scale.
let bodyScale=0,bodySeen=0;
const seen={};
function trackBody(p,ts){
 const ok=i=>valid(p[i]);
 const q=i=>point(p[i]);
 const mid=(a,b,t=.5)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
 const len=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
 const shoulders=ok(11)&&ok(12)?pair(p[11],p[12]):null;
 const hips=ok(23)&&ok(24)?pair(p[23],p[24]):null;
 const observed=Math.max(shoulders?.w||0,(hips?.w||0)*1.18);
 if(observed>5){bodyScale=bodyScale?bodyScale*.35+observed*.65:observed;bodySeen=ts;}
 if(!bodyScale||ts-bodySeen>650)return;
 const set=(slot,pos,angle=0,w=bodyScale)=>{if(!Number.isFinite(angle)||w<2)return;seen[slot]=ts;smooth(slot,{...pos,w,angle});};
 if(shoulders){const h=hips||{x:shoulders.x,y:shoulders.y+bodyScale*1.25};set('chest',mid(shoulders,h,.38),shoulders.angle);}
 if(hips)set('belt',hips,hips.angle,Math.max(hips.w,bodyScale*.72));
 for(const [side,sh,el,wr,hp,kn,an,heel,toe] of [['L',11,13,15,23,25,27,29,31],['R',12,14,16,24,26,28,30,32]]){
  if(ok(sh))set('shoulder:'+side,q(sh),shoulders?.angle||0);
  if(ok(wr)&&ok(el)){const a=q(el),b=q(wr);let angle=Math.atan2(b.y-a.y,b.x-a.x)-Math.PI/2;angle=Math.atan2(Math.sin(angle),Math.cos(angle));if(angle>Math.PI/2)angle-=Math.PI;if(angle< -Math.PI/2)angle+=Math.PI;set('wrist:'+side,mid(b,a,.12),angle);}
  if(ok(kn)){const a=ok(hp)?q(hp):q(kn),b=q(kn);let angle=Math.atan2(b.y-a.y,b.x-a.x)-Math.PI/2;set('knee:'+side,b,angle);}
  if(ok(an)){const a=q(an),b=ok(toe)?q(toe):{x:a.x,y:a.y+bodyScale*.15};const heelP=ok(heel)?q(heel):a;let angle=Math.atan2(b.y-heelP.y,b.x-heelP.x);const flip=b.x<heelP.x;if(flip)angle+=Math.PI;angle=Math.atan2(Math.sin(angle),Math.cos(angle));const slot='shoe:'+side;set(slot,mid(a,b,.56),angle,Math.max(bodyScale*.7,Math.min(bodyScale*1.25,len(heelP,b)*2)));if(anchors[slot])anchors[slot].flip=flip;}
 }
}
function visibleAnchor(slot,ts=performance.now()){return anchors[slot]&&(!BODY_KINDS.includes(kindOf(slot))||ts-(seen[slot]??-Infinity)<450)?anchors[slot]:null;}
function clamp(n,a,b){ return Math.max(a, Math.min(b, n)); }

function drawAsset(ctx,kind,anchor,slot=kind){
 const im=assetImage(kind,picked[kind]); if(!anchor||!im?.complete||!im.naturalWidth)return;
 const m=kind==='hat'&&picked.hat==='new-space'?{...META.hat,width:1.75,vertical:.36,offset:.10}:META[kind],cfg=settings[kind],base=Math.max(1,anchor.w);
 const w=base*m.width*cfg.size,h=w*im.naturalHeight/im.naturalWidth,angle=anchor.angle||0;
 const ax=anchor.x+cfg.x*base,ay=anchor.y+cfg.y*base+m.offset*base;
 const dx=0,dy=h*(.5-m.vertical),cx=ax-Math.sin(angle)*dy,cy=ay+Math.cos(angle)*dy;
 boxes[slot]={cx,cy,w,h,angle,base};
 ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);if(anchor.flip||(kind==='shoulder'&&(picked.shoulder==='magic-crystal'||COLLECTIONS.shoulder.some(e=>e.startsWith(picked.shoulder+':')))&&anchors['shoulder:L']&&anchors['shoulder:R']&&anchor.x>(anchors['shoulder:L'].x+anchors['shoulder:R'].x)/2))ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h/2,w,h);window.ARMagic?.draw(ctx,kind,picked[kind],slot,w,h,performance.now());ctx.restore();
}
function local(b,p){const x=p.x-b.cx,y=p.y-b.cy,co=Math.cos(b.angle),si=Math.sin(b.angle);return {x:x*co+y*si,y:-x*si+y*co};}
function displayScale(){const r=overlay.getBoundingClientRect();return Math.min(r.width/overlay.width,r.height/overlay.height)||1;}
function pointer(e){const r=overlay.getBoundingClientRect(),s=displayScale();return {x:(e.clientX-r.left-(r.width-overlay.width*s)/2)/s,y:(e.clientY-r.top-(r.height-overlay.height*s)/2)/s};}
function drawEditor(){
 if(overlay.width!==c.width||overlay.height!==c.height){overlay.width=c.width;overlay.height=c.height;}
 og.clearRect(0,0,overlay.width,overlay.height);const b=boxes[activeSlot]||slots(activeKind).map(k=>boxes[k]).find(Boolean);if(!editing||!b)return;
 const unit=1/displayScale();og.save();og.translate(b.cx,b.cy);og.rotate(b.angle);og.strokeStyle='#b67aff';og.lineWidth=2*unit;og.setLineDash([5*unit,4*unit]);og.strokeRect(-b.w/2,-b.h/2,b.w,b.h);og.setLineDash([]);
 for(const x of [-b.w/2,b.w/2])for(const y of [-b.h/2,b.h/2]){og.beginPath();og.arc(x,y,7*unit,0,Math.PI*2);og.fillStyle='white';og.fill();og.stroke();}og.restore();
}
overlay.addEventListener('pointerdown',e=>{
 if(drag)return;
 const p=pointer(e),tol=24/displayScale();
 const hit=(k,allowCorner)=>{const b=boxes[k];if(!b)return false;const q=local(b,p);return Math.abs(q.x)<=b.w/2+(allowCorner?tol:0)&&Math.abs(q.y)<=b.h/2+(allowCorner?tol:0);};
 let slot=editing&&hit(activeSlot,true)?activeSlot:['mask','crown','hat','ear',...BODY_KINDS.flatMap(slots),'wing'].find(k=>hit(k,false));
 if(!slot){editing=false;openKind=null;createPicker();return;}
 const kind=kindOf(slot);activeKind=kind;activeSlot=slot;editing=true;openKind=null;createPicker();
 const b=boxes[slot],q=local(b,p);
 const corner=Math.abs(Math.abs(q.x)-b.w/2)<tol&&Math.abs(Math.abs(q.y)-b.h/2)<tol;
 drag={id:e.pointerId,kind,slot,p,b:{...b},cfg:{...settings[kind]},corner,r:Math.max(1,Math.hypot(q.x,q.y))};
 overlay.setPointerCapture(e.pointerId);e.preventDefault();
});
overlay.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag,p=pointer(e),cfg=settings[d.kind];if(d.corner){const q=local(d.b,p);const size=clamp(d.cfg.size*Math.hypot(q.x,q.y)/d.r,.25,META[d.kind].maxSize/100);const dh=d.b.h*(size/d.cfg.size-1)*(.5-(d.kind==='hat'&&picked.hat==='new-space'?.36:META[d.kind].vertical));cfg.size=size;cfg.x=d.cfg.x+Math.sin(d.b.angle)*dh/d.b.base;cfg.y=d.cfg.y-Math.cos(d.b.angle)*dh/d.b.base;}else{cfg.x=d.cfg.x+(p.x-d.p.x)/d.b.base;cfg.y=d.cfg.y+(p.y-d.p.y)/d.b.base;}e.preventDefault();});
for(const name of ['pointerup','pointercancel','lostpointercapture'])overlay.addEventListener(name,e=>{if(drag?.id===e.pointerId)drag=null;});
function previewAnchor(k){const w=c.width,h=c.height;return {x:w*.5,y:h*({crown:.27,mask:.38,wing:.56,hat:.27,ear:.27}[k]),w:Math.min(w,h)*({crown:.23,mask:.22,wing:.28,hat:.23,ear:.23}[k]),angle:0};}
function renderFrame(ts){
  requestAnimationFrame(renderFrame);
  if(!stream || v.readyState < 2){
    for(const k of Object.keys(boxes))delete boxes[k];
    syncViewportAspect();
    g.fillStyle='#272449';g.fillRect(0,0,c.width,c.height);
    for(const k of ['wing','ear','hat','crown','mask']) drawAsset(g,k,previewAnchor(k));
    drawEditor();return;
  }
  for(const k of Object.keys(boxes))delete boxes[k];
  updateFrame();
  g.fillStyle='#21182f';g.fillRect(0,0,c.width,c.height);
  g.save(); if(facing==='user'){g.translate(c.width,0);g.scale(-1,1);}g.drawImage(v,frame.x,frame.y,frame.w,frame.h);g.restore();

  if((power!=='none'||fingerPower!=='none')&&handModel&&v.currentTime!==handVideo&&ts-handTime>=0){
    handVideo=v.currentTime;handTime=ts;
    try{ARPower.update(handModel.detectForVideo(v,ts).landmarks,point,ts);}catch(err){ARPower.reset();console.warn(err);}
  }
  if(v.currentTime !== last){
    last = v.currentTime;
    try {
      if(model && Object.values(picked).some(x=>x!=='none')){
        const r = model.detectForVideo(v, ts);
        const p = r.landmarks[0];
        if(p && valid(p[11]) && valid(p[12])) smooth('wing', pair(p[11], p[12]));
        if(p){trackBody(p,ts);if(!faceModel||!anchors.crown||ts-lastFaceSeen>250)poseHead(p);}
        try { if(picked.wing==='none')maskReady=false; else if(r.segmentationMasks?.[0] && p) segmentation(r.segmentationMasks[0]); else if(p && poseMatte(p))maskReady=true; } catch(err){if(p && poseMatte(p))maskReady=true;}
        finally { for(const m of r.segmentationMasks ?? []) m.close(); }
      }
    } catch(err){console.warn(err);}
    try {
      if(faceModel && (['crown','mask','hat','ear'].some(k=>picked[k]!=='none'))){
        const res = faceModel.detectForVideo(v, ts);
        const p = res.faceLandmarks?.[0];
        if(p){
          lastFaceSeen=ts;
          smooth('mask', pair(p[33], p[263]));
          const crownBase = pair(p[234], p[454]);
          const top = point(p[10]);
          crownBase.x = top.x; crownBase.y = top.y;
          smooth('crown', crownBase); smooth('hat',crownBase); smooth('ear',crownBase);
        }
      }
    } catch(err){ console.warn(err); }
  }

  if(maskReady && anchors.wing && picked.wing !== 'none'){
    layer.width = c.width; layer.height = c.height; lg.clearRect(0,0,layer.width,layer.height);
    drawAsset(lg, 'wing', anchors.wing);
    lg.globalCompositeOperation = 'destination-out';
    lg.save(); if(facing==='user'){lg.translate(c.width, 0); lg.scale(-1, 1);} lg.drawImage(matte,frame.x,frame.y,frame.w,frame.h); lg.restore();
    lg.globalCompositeOperation = 'source-over';
    g.drawImage(layer, 0, 0);
  }
  if(picked.wing !== 'none' && !maskReady){
    // Preview only on editor overlay; never burn unoccluded wings into saved media.
  }
  for(const k of ['ear','hat']) if(picked[k]!=='none'&&anchors[k]) drawAsset(g,k,anchors[k]);
  if(picked.crown !== 'none'&&anchors.crown) drawAsset(g, 'crown', anchors.crown);
  if(picked.mask !== 'none'&&anchors.mask) drawAsset(g, 'mask', anchors.mask);
  for(const k of BODY_KINDS)if(picked[k]!=='none')for(const slot of slots(k)){const a=visibleAnchor(slot,ts);if(a)drawAsset(g,k,a,slot);}
  if(power!=='none')ARPower.draw(g,power,ts);if(fingerPower!=='none')ARPower.drawFingers(g,fingerPower,ts);
  const pendingBody=BODY_KINDS.some(k=>picked[k]!=='none'&&!slots(k).some(slot=>visibleAnchor(slot,ts)));
  const pendingWing=picked.wing!=='none'&&(!maskReady||!anchors.wing);
  const pendingFace=['crown','mask','hat','ear'].some(k=>picked[k]!=='none'&&!anchors[k]);
  if((model||faceModel||power!=='none'||fingerPower!=='none')&&recordMode==='record'&&!micPending&&performance.now()>statusUntil) $('message').textContent=(power!=='none'||fingerPower!=='none')?(handError?'Hand tracking unavailable. Select the power again to retry.':!handModel?'Loading super powers…':(power!=='none'?'Open your palm to charge your power · close your fist to shrink it.':'Show your fingers to activate their magic.')):pendingWing?'Wings: show your head and shoulders for tracking. Preview only.':pendingBody?'Move back a little so the camera can see the selected body parts.':pendingFace?'Preview only — face the camera.':'Camera is on. Drag an accessory or its corner to resize.';
  drawEditor();
}
requestAnimationFrame(renderFrame);

async function loadHandModel(){
 if(!stream||handModel||handLoad)return;const e=epoch;handError=false;
 const task=(async()=>{try{
  const cdn='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
  const {HandLandmarker,FilesetResolver}=await import(cdn+'/vision_bundle.mjs');
  const files=await FilesetResolver.forVisionTasks(cdn+'/wasm');
  if(e!==epoch||!stream)return;
  const tracker=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.5,minHandPresenceConfidence:.5,minTrackingConfidence:.5});
  if(e!==epoch||!stream){tracker.close();return;}handModel=tracker;handVideo=-1;handTime=-Infinity;
 }catch(err){if(e===epoch)handError=true;console.warn(err);}})();
 handLoad=task;await task;if(handLoad===task)handLoad=null;
}
async function openCamera(){
  if(stream)return;
  const e = ++epoch; $('start').disabled = true; $('save').disabled=true; updateCameraButton();
  try {
    const st = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:facing==='user'?{ideal:'user'}:{exact:'environment'}, width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30},...(matchMedia('(max-width:800px) and (orientation:portrait)').matches?{resizeMode:{ideal:'none'}}:{}) }, audio:false });
    if(e !== epoch){ st.getTracks().forEach(t=>t.stop()); return; }
    stream = st; v.srcObject = st; await v.play();if(power!=='none'||fingerPower!=='none')loadHandModel();
    if(matchMedia('(max-width:800px)').matches){
      const track=st.getVideoTracks()[0], zoom=track?.getCapabilities?.().zoom;
      if(zoom && Number.isFinite(zoom.min)){try{await track.applyConstraints({advanced:[{zoom:zoom.min}]});}catch(err){console.debug('Minimum camera zoom unavailable',err);}}
    }
    updateCameraButton();
    $('end').disabled = false; updatePhotoButton(); $('record').disabled = !c.captureStream || !window.MediaRecorder;
    if(recordMode!=='save'&&recordMode!=='processing')setRecordButton('record');else setRecordButton(recordMode);
    $('message').textContent = 'Loading body and face tracking…';
    const cdn = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
    const { PoseLandmarker, FaceLandmarker, FilesetResolver } = await import(cdn + '/vision_bundle.mjs');
    const files = await FilesetResolver.forVisionTasks(cdn + '/wasm');
    const results = await Promise.allSettled([PoseLandmarker.createFromOptions(files, {
      baseOptions:{ modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task' },
      runningMode:'VIDEO', numPoses:1, minPoseDetectionConfidence:.35,minPosePresenceConfidence:.35,minTrackingConfidence:.35, outputSegmentationMasks:true
    }), FaceLandmarker.createFromOptions(files, {
        baseOptions:{ modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task' },
        runningMode:'VIDEO', numFaces:1
    })]);
    if(e!==epoch){for(const r of results)if(r.status==='fulfilled')r.value.close();return;}
    model=results[0].status==='fulfilled'?results[0].value:null;
    faceModel=results[1].status==='fulfilled'?results[1].value:null;
    last=-1;
    $('message').textContent=model&&faceModel?'Camera is on. Choose your accessories.': 'Some tracking models could not load. Check your internet connection and restart.';
  } catch(err){
    $('message').textContent = 'Cannot start camera or body tracking. Check permissions and internet connection.';
    if(stream)stop();
    $('start').disabled = false; updateCameraButton(); updatePhotoButton();
  }
}
$('start').onclick = toggleCamera;

function updateCameraButton(){
 const flip=$('flipCamera');
 if(flip){
   flip.disabled=switching||micPending||recordMode==='stop'||recordMode==='processing';
   flip.setAttribute('aria-label',!stream?'Start Camera':facing==='user'?'Switch to Rear Camera':'Switch to Front Camera');
   flip.title=flip.getAttribute('aria-label')||'';
   if(flip.querySelector('small')) flip.querySelector('small').textContent=facing==='user'?'Front':'Rear';
 }
 const start=$('start');
 if(!start) return;
 const busy = switching || micPending || recordMode==='stop'||recordMode==='processing';
 let label='Start Camera';
 let icon='◉';
 if(stream){
   label = facing==='user' ? 'Switch to Rear' : 'Switch to Front';
   icon = '⟳';
 }
 start.disabled = busy;
 start.setAttribute('aria-label', label);
 start.title = label;
 start.innerHTML = '<span>'+icon+'</span>'+label;
}
function notifyDownload(name){
 const n=$('saveNotice'); n.textContent='Download started: '+name+' · Check Downloads or your browser downloads. Some devices ask where to save.';
 n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,9000);
}
async function toggleCamera(){
 if(switching||micPending||recordMode==='stop'||recordMode==='processing') return;
 switching = true;
 const previous = facing;
 const hadCamera = !!stream;
 if(hadCamera) facing = facing==='user' ? 'environment' : 'user';
 updateCameraButton();
 try{
   if(hadCamera){
     stop();
     await openCamera();
     if(!stream){
       facing = previous;
       await openCamera();
       $('message').textContent = 'The other camera is unavailable.';
     }
   } else {
     await openCamera();
   }
 } finally {
   switching = false;
   updateCameraButton();
   updatePhotoButton();
 }
}
$('flipCamera').onclick = toggleCamera;
function stop(){
  if(rec?.state === 'recording') finishRecording();
  ++audioRequest; micPending=false; ++epoch; model?.close(); model = null; faceModel?.close(); faceModel = null;handModel?.close();handModel=null;handLoad=null;handError=false;handVideo=-1;handTime=-Infinity;ARPower.reset();
  anchors = {}; bodyScale=0;bodySeen=0;for(const k of Object.keys(seen))delete seen[k]; maskReady = false; lastFaceSeen=-Infinity; stream?.getTracks().forEach(t=>t.stop()); stream = null; v.srcObject = null; last = -1;
  $('start').disabled = false; $('end').disabled = $('save').disabled = $('record').disabled = true;
  setRecordButton(recordMode==='save'||recordMode==='processing'?recordMode:'record'); updatePhotoButton(); updateCameraButton();
  g.clearRect(0,0,c.width,c.height); $('message').textContent = 'Camera is off.';
}
$('editToggle').onclick=()=>{if(picked[activeKind]==='none')activeKind=Object.keys(picked).find(k=>picked[k]!=='none')||'crown';activeSlot=slots(activeKind).find(k=>boxes[k])||slots(activeKind)[0];editing=!editing;openKind=null;createPicker();};
$('clearAll').onclick=()=>{power='none';fingerPower='none';ARPower.reset();editing=false;openKind=null;for(const k of Object.keys(picked)){picked[k]='none';settings[k]={size:1,x:0,y:0};}createPicker();};
$('end').onclick = stop; window.addEventListener('pagehide', stop);
function updatePhotoButton(){const b=$('save'),label=stream?'Save Photo':'Start Camera';b.disabled=!stream&&$('start').disabled;b.setAttribute('aria-label',label);b.title=label;b.innerHTML=captureIcon('photo')+'<span class="capture-label">'+label+'</span>';}
$('save').onclick = () => { if(!stream){toggleCamera();return;} const a = document.createElement('a'); a.download = 'ar-accessory-'+Date.now()+'.png'; a.href = c.toDataURL('image/png'); document.body.append(a);a.click();a.remove();notifyDownload(a.download); };
function finishRecording(){if(rec?.state==='recording'){setRecordButton('processing');rec.stop();}}
$('record').onclick=async()=>{
 if(recordMode==='save'&&url){$('download').click();notifyDownload($('download').download);const old=url;url='';setTimeout(()=>URL.revokeObjectURL(old),60000);setRecordButton('record');$('message').textContent='Download started. You can record again.';return;}
 if(recordMode==='stop'){finishRecording();return;}if(recordMode!=='record'||!stream||micPending)return;
 // Recording is independent of body and face tracking; detected accessories are rendered as they become available.
 let cs,mic,capture;const request=++audioRequest;micPending=true;$('record').disabled=true;updateCameraButton();$('message').textContent='Requesting microphone permission for music and sound…';
 try{mic=await navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:{ideal:false},noiseSuppression:{ideal:false},autoGainControl:{ideal:false}}});
 if(request!==audioRequest||!stream){mic.getTracks().forEach(t=>t.stop());return;}
 if(!mic.getAudioTracks().length)throw Error('No audio track');
 capture=ARVideo.capture(c);cs=capture.stream;for(const t of mic.getAudioTracks())cs.addTrack(t);const chunks=[],budget=ARVideo.budget();const r=ARVideo.createRecorder(cs);rec=r;let failed=false;r.ondataavailable=e=>{if(e.data.size){chunks.push(e.data);budget.add(e.data,finishRecording);}};r.onerror=()=>{failed=true;if(r.state!=='inactive')finishRecording();};r.onstop=()=>{clearInterval(timer);capture?.stop();cs.getTracks().forEach(t=>t.stop());rec=null;const type=r.mimeType||chunks[0]?.type||'video/webm';const blob=new Blob(chunks,{type});if(failed||!ARVideo.valid(blob)){setRecordButton('record');$('message').textContent='No valid video was recorded.';statusUntil=performance.now()+10000;return;}if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);$('download').href=url;$('download').download='ar-accessory-'+Date.now()+'.'+(type.includes('mp4')?'mp4':'webm');setRecordButton('save');$('message').textContent='Video ready to save (high-quality 480p).';};r.start(ARVideo.TIMESLICE);micPending=false;setRecordButton('stop');$('message').textContent='Recording in high-quality 480p · up to 5 minutes';const recordStarted=performance.now();timer=setInterval(()=>budget.tick(performance.now()-recordStarted,finishRecording),250);
 }catch(e){capture?.stop();cs?.getTracks().forEach(t=>t.stop());mic?.getTracks().forEach(t=>t.stop());if(request!==audioRequest)return;rec=null;micPending=false;setRecordButton('record');statusUntil=performance.now()+9000;$('message').textContent= e.name==='NotAllowedError'?'Allow microphone access in site permissions to record with music.':'Cannot start recording with audio. Check microphone and browser.';} finally{if(request===audioRequest){micPending=false;updateCameraButton();}}
};

updatePhotoButton();
preload();
ARPower.setSize(powerSize);ARPower.setFingerSize(fingerSize);
createPicker();
setRecordButton('record');

window.ARWorldRecording=()=>!!rec||micPending||recordMode==="processing";
