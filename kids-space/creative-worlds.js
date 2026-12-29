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
 const building=activities[0][0].includes("Palace"), sports=slugs[0]==="football-challenge", menu=building||sports; if(menu)root.classList.add('building-menu'); if(sports)root.classList.add("sports-menu"); const selectActivity=slug=>{const i=menu?slugs.indexOf(slug):Math.max(0,slugs.indexOf(slug));panels.forEach((p,j)=>{if(j!==i)p._leave?.();p.hidden=j!==i});tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));if(menu){nav.hidden=i>=0;stage.hidden=i<0;}}; kit.back=()=>{selectActivity('');api.onActivity?.('')};
 activities.forEach(([label,create],i)=>{
  const panel=el('section','cw-activity');panel.hidden=i!==0;panels.push(panel);stage.append(panel);
  const tab=button(label,guard(()=>{selectActivity(slugs[i]);api.onActivity?.(slugs[i])}),'cw-tab');tab.setAttribute('aria-pressed',String(i===0));tabs.push(tab);nav.append(tab);if(building){const im=el('img');im.src=['assets/build39/palace-0.webp','assets/build39/car-0.webp','assets/robot26/bot1.webp','assets/build39/spaceship.webp'][i];im.alt='';tab.removeAttribute('data-v-icon');tab.replaceChildren(el('span','building-title',['Build a Castle','Build a Car','Build a Robot','Build a Spaceship'][i]),im);}else if(sports){const im=el("img");im.src=GameArt.covers[slugs[i]];im.alt="";tab.removeAttribute("data-v-icon");tab.replaceChildren(el("span","building-title",label),im);}else{const im=el('img','activity48');im.src=GameArt.covers[slugs[i]];im.alt='';tab.prepend(im);}if(sports)panel.append(button("← Sports World",kit.back,"cw-btn sports-back"));create(panel,kit);
 });
 selectActivity(api.initialActivity);const observer=building?null:GameArt.observe(root);return{selectActivity,destroy(){observer?.disconnect();dead=true;panels.forEach(p=>{p._leave?.();p._dispose?.()})}};
}
function intro(panel,title,desc){panel.append(el('h2','cw-title',title),el('p','cw-help',desc));const msg=el('p','cw-status');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');return msg}
// Original modular blueprint assembly: choose a part and place it in the matching outline.
const partIcons={Wall:'▰',Tower:'▥',Roof:'▲',Gate:'🚪',Window:'▣',Body:'▰',Cabin:'▱',Wheel:'⚫',Light:'💡',Head:'🤖',Arm:'💪',Leg:'🦿',Eye:'👁',Heart:'♥'};
const blueprints={
 palace:{title:'Build a Palace',bg:'palace',parts:[
  ['Wall','wall',33,44,34,43,'#d5b0fa'],['Tower','tower',13,32,20,55,'#93c3ff'],['Tower','tower',67,32,20,55,'#93c3ff'],
  ['Roof','roof',12,10,22,23,'#ec70bd'],['Roof','roof',66,10,22,23,'#ec70bd'],['Roof','roof',32,22,36,23,'#ec70bd'],
  ['Gate','gate',43,62,14,25,'#76529a'],['Window','window',18,49,10,14,'#fed87c'],['Window','window',72,49,10,14,'#fed87c']
 ]},
 car:{title:'Build a Car',bg:'car',parts:[
  ['Body','car-body',10,47,80,29,'#f16083'],['Cabin','cabin',27,20,49,27,'#59c9ef'],
  ['Wheel','wheel',20,65,19,28,'#354676'],['Wheel','wheel',62,65,19,28,'#354676'],
  ['Light','light',81,52,9,11,'#ffdc64'],['Window','window',36,26,16,15,'#def7ff'],['Window','window',55,26,14,15,'#def7ff']
 ]},
 robot:{title:'Build a Robot',bg:'robot',parts:[
  ['Head','head',34,7,32,24,'#86c9ff'],['Body','robot-body',30,34,40,31,'#a58bff'],
  ['Arm','arm',13,34,15,32,'#64d7c4'],['Arm','arm',72,34,15,32,'#64d7c4'],
  ['Leg','leg',33,68,14,24,'#9bc4ff'],['Leg','leg',53,68,14,24,'#9bc4ff'],
  ['Eye','eye',41,15,7,8,'#fff3a5'],['Eye','eye',52,15,7,8,'#fff3a5'],['Heart','heart',45,43,10,12,'#ff80aa']
 ]}
};
function assembly(panel,k,kind){
 const design=blueprints[kind],parts=design.parts,types=[...new Set(parts.map(p=>p[0]))];
 let selected=types[0],color=null,placed=parts.map(()=>null),history=[],finished=false;
 const msg=intro(panel,design.title,'Pick a part, choose a color if you like, then tap its matching outline.');
 const stage=el('div','cw-blueprint '+design.bg),partBar=el('div','cw-part-palette'),controls=el('div','cw-tools'),slots=[],partButtons=[];
 panel.append(stage,partBar);
 function render(){
  const n=placed.filter(v=>v!==null).length;
  slots.forEach((b,i)=>{const [name,shape]=parts[i];b.className='cw-slot shape-'+shape+(placed[i]!==null?' assembled':'')+(placed[i]===null&&name===selected?' matching':'');b.style.background=placed[i]||'';b.setAttribute('aria-label',name+' '+(placed[i]!==null?'placed':'outline')+' '+(i+1));b.textContent=placed[i]!==null?'':name;picture(b,placed[i]!==null?'':partIcons[name]);});
  partButtons.forEach((b,i)=>{const remaining=parts.filter((p,j)=>p[0]===types[i]&&placed[j]===null).length;b.textContent=types[i]+' '+remaining;picture(b,partIcons[types[i]]+' '+remaining);b.setAttribute('aria-pressed',String(types[i]===selected));});
  undo.disabled=finished||!history.length;
  msg.textContent=finished?'Amazing! Your '+kind+' is complete! ⭐':n+'/'+parts.length+' parts placed';picture(msg,finished?'🏆 ⭐':n+'/'+parts.length+' 🧩');
 }
 parts.forEach(([name,shape,x,y,w,h,defaultColor],i)=>{
  const b=button(name,k.guard(()=>{if(finished||placed[i]!==null)return;if(name!==selected){msg.textContent='Choose '+name+' to fill this outline.';return}
   placed[i]=color||defaultColor;history.push(i);
   if(placed.every(v=>v!==null)){finished=true;k.complete()}else if(!parts.some((p,j)=>p[0]===selected&&placed[j]===null)){selected=parts.find((p,j)=>placed[j]===null)[0]}
   render();
  }),'cw-slot');
  Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});slots.push(b);stage.append(b)
 });
 types.forEach(name=>{const b=button(name,k.guard(()=>{if(!finished){selected=name;render()}}),'cw-btn cw-piece');partButtons.push(b);partBar.append(b)});
 const colorRow=el('div','cw-color-row');const swatches=palette(colorRow,i=>{if(!k.allowed()||finished)return false;color=colors[i][1];return true},-1);
 function original(){color=null;for(const b of swatches.children)b.setAttribute('aria-pressed','false')}
 colorRow.append(button('Original colors',k.guard(()=>{if(!finished)original()}),'cw-btn'));panel.append(colorRow);
 const undo=button('↶ Undo',k.guard(()=>{if(finished||!history.length)return;const i=history.pop();placed[i]=null;selected=parts[i][0];render()}));
 controls.append(undo,button('New build',k.guard(()=>{placed.fill(null);history=[];selected=types[0];original();finished=false;render()}),'cw-btn cw-primary'));panel.append(controls,msg);render();
}
function doctor(panel,k){
 const tasks=[['Listen to Teddy’s heartbeat','🩺','Stethoscope','That is the listening tool!'],['Check Teddy’s temperature','🌡️','Thermometer','That is the temperature tool!'],['Look inside Teddy’s ears','🔦','Exam light','That is the pretend examination light!'],['Cover Teddy’s pretend scrape','🩹','Bandage','Teddy is ready to play again!']];
 const msg=intro(panel,'Doctor’s Office','Play a pretend checkup with a toy patient. Match the tool to each task.');
 const scene=el('div','cw-doctor'),patient=el('span','cw-patient','🧸'),toolIcon=el('span','cw-doctor-tool','🩺'),question=el('p','cw-question'),tools=el('div','cw-tools');scene.append(patient,toolIcon);panel.append(scene,question,tools);
 let index=0,finished=false;const buttons=[];
 function render(){question.textContent=finished?'Teddy’s checkup is complete!':(index+1)+'/'+tasks.length+' · '+tasks[index][0];picture(question,finished?'🏆':(index+1)+'/'+tasks.length+' · 🧸 → '+tasks[index][1]);toolIcon.textContent=finished?'⭐':tasks[index][1];buttons.forEach(b=>b.disabled=finished)}
 for(const [,icon,name] of tasks){const b=button(icon+' '+name,k.guard(()=>{if(finished)return;const task=tasks[index];if(name!==task[2]){msg.textContent='Try another tool.';return}toolIcon.textContent=icon;index++;if(index===tasks.length){finished=true;k.complete();msg.textContent=task[3]+' ⭐'}else msg.textContent=task[3];render()}));buttons.push(b);tools.append(b)}
 panel.append(button('New checkup',k.guard(()=>{index=0;finished=false;toolIcon.textContent='🩺';msg.textContent='';render()}),'cw-btn cw-primary'),msg);render();
}
function cooking(panel,k){
 const recipes=[
 {name:'Pizza',icon:'🍕',base:'🫓',items:[['🧀','Cheese'],['🍅','Tomato'],['🍄','Mushroom'],['🌽','Corn']],goal:[2,2,1,0]},
 {name:'Cupcake',icon:'🧁',base:'🧁',items:[['🍓','Strawberry'],['🫐','Blueberry'],['🍫','Chocolate'],['🍒','Cherry']],goal:[2,1,0,1]},
 {name:'Ice cream',icon:'🍨',base:'🍦',items:[['🍓','Strawberry'],['🍌','Banana'],['🍫','Chocolate'],['🍒','Cherry']],goal:[1,2,1,0]}
 ];let idx=0,placed=[],finished=false;
 const msg=intro(panel,'Cooking Studio','Follow the picture recipe, tap ingredients and finish your dish!');
 const choose=el('div','cw-tools'),plate=el('div','cw-dish'),recipe=el('div','cw-recipe'),ingredients=el('div','cw-ingredients'),controls=el('div','cw-tools');
 panel.append(choose,plate,recipe,ingredients,controls,msg);
 function reset(i=idx){idx=i;placed=[];finished=false;render();msg.textContent='Add the ingredients in the recipe.'}
 recipes.forEach((r,i)=>choose.append(button(r.icon+' '+r.name,k.guard(()=>reset(i)),'cw-btn')));
 function render(){const r=recipes[idx];plate.replaceChildren(el('div','cw-food-base',r.base));placed.forEach((x,i)=>{const item=el('span','cw-food-item',r.items[x][0]);const a=i*2.39996,rad=22+((i*13)%32);item.style.left=(50+Math.cos(a)*rad*.65)+'%';item.style.top=(50+Math.sin(a)*rad*.65)+'%';plate.append(item)});
 const have=r.goal.map((_,j)=>placed.filter(x=>x===j).length);recipe.replaceChildren(picture(el('strong','',r.name+' recipe'),r.icon));
 r.goal.forEach((n,i)=>{if(n)recipe.append(el('span',have[i]===n?'cw-count done':'cw-count',r.items[i][0]+' '+have[i]+'/'+n))});
 ingredients.replaceChildren();r.items.forEach(([icon,name],j)=>{const b=button(icon+' '+name,k.guard(()=>{if(finished)return;if(have[j]>=r.goal[j]){msg.textContent=r.goal[j]?'You have enough '+name.toLowerCase()+'!':'This recipe does not need '+name.toLowerCase()+'.';return}placed.push(j);render();msg.textContent='Nice! Keep following the recipe.'}));b.disabled=finished;ingredients.append(b)});
 finish.disabled=finished||!r.goal.every((n,j)=>have[j]===n);undo.disabled=finished||!placed.length;
 }
 const undo=button('↶ Undo',k.guard(()=>{if(!finished){placed.pop();render()}}));
 const finish=button('✓ Serve',k.guard(()=>{const r=recipes[idx];if(finished||!r.goal.every((n,j)=>placed.filter(x=>x===j).length===n))return;finished=true;k.complete();render();msg.textContent='Delicious! Your '+r.name.toLowerCase()+' is ready. ⭐'}),'cw-btn cw-primary');
 controls.append(undo,button('Start again',k.guard(()=>reset())),finish);reset();
}
function nails(panel,k){
 let chosen=0,decoration='',tool='polish',finished=false,painted=Array(5).fill(null),stickers=Array(5).fill('');
 const msg=intro(panel,'Nail Salon','Choose a polish or sticker, then tap a nail. Create your own style.');
 const hand=el('div','cw-hand'),nails=[],decorations=el('div','cw-tools'),controls=el('div','cw-tools');panel.append(hand);
 function render(){nails.forEach((b,i)=>{paint(b,painted[i]===null?'#f2ccd1':colors[painted[i]][1]);b.textContent=stickers[i];b.setAttribute('aria-label','Nail '+(i+1)+(painted[i]===null?' unpainted':' '+colors[painted[i]][0]));});finish.disabled=finished||painted.some(x=>x===null);msg.textContent=finished?'Beautiful design! ⭐':painted.filter(x=>x!==null).length+'/5 nails painted';picture(msg,finished?'🏆 ⭐':painted.filter(x=>x!==null).length+'/5 💅')}
 for(let i=0;i<5;i++){const b=button('',k.guard(()=>{if(tool==='polish')painted[i]=chosen;else stickers[i]=decoration;render()}),'cw-nail');nails.push(b);hand.append(b)}
 palette(panel,i=>{if(!k.allowed())return false;chosen=i;tool='polish';return true});
 for(const [icon,label] of [['✨','Sparkle'],['🌸','Flower'],['💖','Heart'],['⭐','Star'],['','Remove sticker']])decorations.append(button(icon?icon+' '+label:label,k.guard(()=>{tool='sticker';decoration=icon;msg.textContent='Tap a nail to '+(icon?'add '+label.toLowerCase():'remove its sticker')})));
 const finish=button('✓ Finish design',k.guard(()=>{if(finished||painted.some(x=>x===null))return;finished=true;k.complete();render()}),'cw-btn cw-primary');
 controls.append(button('New design',k.guard(()=>{painted.fill(null);stickers.fill('');tool='polish';finished=false;render()})),finish);panel.append(decorations,controls,msg);render();
}
function mixing(panel,k){
 const mixes=[{pair:['Red','Yellow'],name:'Orange',color:'#f79339'},{pair:['Blue','Yellow'],name:'Green',color:'#41bf76'},{pair:['Blue','Red'],name:'Purple',color:'#a06aec'}],baseColors={Red:'#e64b59',Yellow:'#f8d949',Blue:'#3989e8'};
 let selected=[],round=0,done=false;
 const msg=intro(panel,'Color Lab','Mix two paint colors to make the target color. This is a simplified paint-mixing model.');
 const target=el('div','cw-target'),beaker=el('div','cw-beaker'),choices=el('div','cw-tools'),controls=el('div','cw-tools');panel.append(target,beaker,choices,controls,msg);
 const draw=()=>{target.replaceChildren(picture(el('span','','Make '+mixes[round].name),'🎨 →'),el('span','cw-target-swatch'));paint(target.children[1],mixes[round].color);beaker.replaceChildren();selected.forEach(name=>{const drop=el('span','cw-drop',name);paint(drop,baseColors[name]);beaker.append(drop)});if(!selected.length)beaker.textContent='🎨 + 🎨';};
 for(const n of Object.keys(baseColors)){const b=button(n,k.guard(()=>{if(done)return;if(selected.length===2)selected=[];selected.push(n);draw();if(selected.length===2){const result=mixes.find(m=>m.pair.every(x=>selected.includes(x)));if(result){beaker.replaceChildren(el('div','cw-result',result.name));paint(beaker.children[0],result.color)}if(result===mixes[round]){done=true;k.complete();msg.textContent='Correct! '+selected.join(' + ')+' makes '+result.name+' ⭐';next.disabled=false}else msg.textContent='Try a different pair.'}}));paint(b,baseColors[n]);choices.append(b)}
 const next=button('Next color',k.guard(()=>{round=(round+1)%mixes.length;selected=[];done=false;next.disabled=true;draw();msg.textContent=''}),'cw-btn cw-primary');next.disabled=true;controls.append(button('Empty cup',k.guard(()=>{if(!done){selected=[];draw();msg.textContent=''}})),next);draw();
}
function magnets(panel,k){
 const objects=[['📎','Steel paper clip',true,'Steel contains iron.'],['🪵','Wood block',false,'Wood is not attracted to ordinary magnets.'],['🥫','Steel can',true,'Steel is usually magnetic.'],['🧴','Plastic bottle',false,'Plastic is not magnetic.'],['🧻','Aluminum foil',false,'Aluminum is not attracted noticeably to an ordinary magnet.'],['🔩','Iron bolt',true,'Iron is attracted to a magnet.']];
 let i=0,done=false;const msg=intro(panel,'Magnet Lab','Which objects are attracted to an ordinary magnet?');
 const display=el('div','cw-magnet'),question=el('p','cw-question'),actions=el('div','cw-tools');panel.append(display,question,actions,msg);
 function draw(){display.replaceChildren(el('span','cw-magnet-icon','🧲'),el('span','cw-object',done?'🏆':objects[i][0]));question.textContent=done?'All 6 objects sorted!':(i+1)+'/6 · '+objects[i][1];picture(question,done?'🏆':(i+1)+'/6 · '+objects[i][0]+' + 🧲 = ?');yes.disabled=no.disabled=done;}
 function answer(value){if(done)return;const o=objects[i];if(value!==o[2]){msg.textContent='Try again! Think about what it is made of.';return}msg.textContent='Correct! '+o[3];i++;if(i===objects.length){done=true;k.complete();msg.textContent+=' ⭐ Experiment complete!'}draw()}
 const yes=button('🧲 Attracted',k.guard(()=>answer(true)),'cw-btn cw-primary'),no=button('Not attracted',k.guard(()=>answer(false)));actions.append(yes,no,button('Start again',k.guard(()=>{i=0;done=false;draw();msg.textContent=''})));draw();
}
function circuit(panel,k){
 let battery=false,bulb=false,closed=false,finished=false;
 const msg=intro(panel,'Circuit Lab','Build a virtual circuit: connect a battery and bulb, then close the switch.');
 const board=el('div','cw-circuit'),cell=el('div','cw-part','🔋'),lamp=el('div','cw-part','💡'),sw=el('div','cw-part','⏻'),wire=el('div','cw-wire');board.append(wire,cell,lamp,sw);
 const controls=el('div','cw-tools');panel.append(board,controls,msg);
 const a=button('Connect battery',k.guard(()=>{battery=!battery;render()})),b=button('Connect bulb',k.guard(()=>{bulb=!bulb;render()})),c=button('Close switch',k.guard(()=>{closed=!closed;render()}));
 function render(){const lit=battery&&bulb&&closed;cell.classList.toggle('connected',battery);lamp.classList.toggle('connected',bulb);lamp.classList.toggle('lit',lit);sw.classList.toggle('connected',closed);wire.classList.toggle('lit',lit);label(a,battery?'Battery ✓':'Connect battery');label(b,bulb?'Bulb ✓':'Connect bulb');label(c,closed?'Switch closed ✓':'Close switch');a.setAttribute('aria-pressed',String(battery));b.setAttribute('aria-pressed',String(bulb));c.setAttribute('aria-pressed',String(closed));msg.textContent=lit?'The bulb lights up! Current flows through the closed circuit. ⭐':'The bulb needs a complete closed circuit.';if(lit&&!finished){finished=true;k.complete()}}
 controls.append(a,b,c,button('Reset',k.guard(()=>{battery=bulb=closed=finished=false;render()})));render();
}
const factories={diy:(root,api)=>base(root,api,[['⚽ Football Challenge',(p,k)=>window.Sports51(p,k,'football')],['🏀 Basketball Stars',(p,k)=>window.Sports51(p,k,'basketball')],['🎳 Bowling Champion',(p,k)=>window.Sports51(p,k,'bowling')],['⛳ Mini Golf',(p,k)=>window.Sports51(p,k,'golf')]]),building:(root,api)=>base(root,api,[['🏰 Palace',(p,k)=>window.RobotWorkshop(p,k,'palace')],['🚗 Car',(p,k)=>window.RobotWorkshop(p,k,'car')],['🤖 Robot',(p,k)=>window.RobotWorkshop(p,k)],['🚀 Spaceship',(p,k)=>window.RobotWorkshop(p,k,'space')]]),science:(root,api)=>base(root,api,[['🎨 Colors',mixing],['🧲 Magnets',magnets],['💡 Circuits',circuit]])};
window.CreativeWorlds={catalog,factories};
})();
