/* Original virtual DIY and science activities; no downloads, camera or external services. */
(()=>{
'use strict';
const catalog=[
{id:'diy',title:'Sports World',desc:'Football, basketball, bowling and mini golf',icon:'⚽',small:'🏀',tiny:'🏆',a:'#e57383',b:'#704dc2'},
{id:'building',title:'Building World',desc:'Assemble a palace, car and robot',icon:'🏗️',small:'🤖',tiny:'🚗',a:'#eea64d',b:'#5269ba'},
{id:'science',title:'Science World',desc:'Explore colors, magnets and circuits',icon:'🔬',small:'🧲',tiny:'💡',a:'#0c9ca3',b:'#3655a4'}
];
const el=(tag,cls='',txt)=>{const e=document.createElement(tag);e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const colors=[['Rose','#f0529d'],['Coral','#ff805d'],['Gold','#ffd04f'],['Mint','#46d7ac'],['Sky','#5dbcf9'],['Violet','#9866f5'],['White','#f4f8ff'],['Navy','#354676']];
const paint=(e,c)=>{e.style.background=c};
const actionIcons={'Original colors':'🎨','↶ Undo':'↶','New build':'↻','New checkup':'↻','✓ Serve':'✓','Start again':'↻','New design':'↻','✓ Finish design':'✓','Remove sticker':'⊘','Next color':'⏭','Empty cup':'↻','Not attracted':'🧲 ✕','Connect battery':'🔋','Battery ✓':'🔋 ✓','Connect bulb':'💡','Bulb ✓':'💡 ✓','Close switch':'⏻','Switch closed ✓':'⏻ ✓','Reset':'↻','Red':'🔴','Blue':'🔵','Yellow':'🟡'};
const picture=(e,icon)=>{e.setAttribute('data-v-icon',icon);return e};
function label(b,txt){b.textContent=txt;const glyph=actionIcons[txt]||(/^([\p{Extended_Pictographic}️‍]+) /u.exec(txt)?.[1]);if(glyph)picture(b,glyph)}
function button(txt,fn,cls='cw-btn'){const b=el('button',cls,txt);b.type='button';b.onclick=fn;label(b,txt);return b}
function palette(parent,onChange,initial=0){
 let active=initial;const row=el('div','cw-palette'),buttons=[];
 for(const [i,[name,c]] of colors.entries()){const b=button('',()=>{if(onChange(i)!==false){active=i;buttons.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===active))) }},'cw-swatch');paint(b,c);b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',String(i===active));buttons.push(b);row.append(b)}parent.append(row);return row;
}
function base(root,api,activities){
 let completed=api.getProgress?.().rounds||0,dead=false;
 const nav=el('div','cw-tabs'),score=el('div','cw-score','⭐ '+completed+' activities completed'),stage=el('div','cw-stage'),panels=[],tabs=[];
 picture(score,'⭐ '+completed);root.classList.add('creative-area');root.append(nav,score,stage);
 const allowed=()=>!dead&&api.active();
 const guard=fn=>()=>{if(allowed())fn()};
 const complete=()=>{if(!allowed())return;api.reward(3);api.progress?.({rounds:1});score.textContent='⭐ '+(++completed)+' activities completed';picture(score,'⭐ '+completed)};
 const kit={guard,allowed,complete,owner:api.owner};
 const slugs=activities.map(([label])=>label.replace(/^[^A-Za-z]+/,'').toLowerCase().replace(/\s+/g,'-'));
 const building=activities[0][0].includes("Palace"), sports=slugs[0]==="football-challenge", science=slugs[0]==="colors", menu=building||sports||science; if(menu)root.classList.add('building-menu'); if(sports)root.classList.add("sports-menu"); if(science)root.classList.add("science-menu"); const selectActivity=slug=>{const i=menu?slugs.indexOf(slug):Math.max(0,slugs.indexOf(slug));panels.forEach((p,j)=>{if(j!==i)p._leave?.();p.hidden=j!==i});tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));if(menu){nav.hidden=i>=0;stage.hidden=i<0;}}; kit.back=()=>{selectActivity('');api.onActivity?.('')};
 activities.forEach(([label,create],i)=>{
  const panel=el('section','cw-activity');panel.hidden=i!==0;panels.push(panel);stage.append(panel);
  const tab=button(label,guard(()=>{selectActivity(slugs[i]);api.onActivity?.(slugs[i])}),'cw-tab');tab.setAttribute('aria-pressed',String(i===0));tabs.push(tab);nav.append(tab);if(building){const im=el('img');im.src=['worlds/building/assets/build39/palace-0.webp','worlds/building/assets/build39/car-0.webp','worlds/building/assets/robot26/bot1.webp','worlds/building/assets/build39/spaceship.webp'][i];im.alt='';tab.removeAttribute('data-v-icon');tab.replaceChildren(el('span','building-title',['Build a Castle','Build a Car','Build a Robot','Build a Spaceship'][i]),im);}else if(sports||science){const im=el("img");im.src=GameArt.covers[slugs[i]];im.alt="";tab.removeAttribute("data-v-icon");tab.replaceChildren(el("span","building-title",label),im);}else{const im=el('img','activity48');im.src=GameArt.covers[slugs[i]];im.alt='';tab.prepend(im);}if(sports||science)panel.append(button(science?"← Science World":"← Sports World",kit.back,"cw-btn sports-back"));create(panel,kit);
 });
 selectActivity(api.initialActivity);const observer=building?null:GameArt.observe(root);return{selectActivity,destroy(){observer?.disconnect();dead=true;panels.forEach(p=>{p._leave?.();p._dispose?.()})}};
}
function intro(panel,title,desc){panel.append(el('h2','cw-title',title),el('p','cw-help',desc));const msg=el('p','cw-status');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');return msg}
window.CreativeWorlds={catalog,factories:{},helpers:{base,el,button,intro,picture,label,paint,palette,colors}};
})();
