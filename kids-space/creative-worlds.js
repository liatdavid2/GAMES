/* Original virtual DIY and science activities; no downloads, camera or external services. */
(()=>{
'use strict';
const catalog=[
{id:'diy',title:'DIY World',desc:'Build, cook and design your nails',icon:'🧰',small:'🧁',tiny:'💅',a:'#e57383',b:'#704dc2'},
{id:'science',title:'Science World',desc:'Explore colors, magnets and circuits',icon:'🔬',small:'🧲',tiny:'💡',a:'#0c9ca3',b:'#3655a4'}
];
const el=(tag,cls='',txt)=>{const e=document.createElement(tag);e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const colors=[['Rose','#f0529d'],['Coral','#ff805d'],['Gold','#ffd04f'],['Mint','#46d7ac'],['Sky','#5dbcf9'],['Violet','#9866f5'],['White','#f4f8ff'],['Navy','#354676']];
const paint=(e,c)=>{e.style.background=c};
function button(txt,fn,cls='cw-btn'){const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b}
function palette(parent,onChange,initial=0){
 let active=initial;const row=el('div','cw-palette'),buttons=[];
 for(const [i,[name,c]] of colors.entries()){const b=button('',()=>{if(onChange(i)!==false){active=i;buttons.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===active))) }},'cw-swatch');paint(b,c);b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',String(i===active));buttons.push(b);row.append(b)}parent.append(row);
}
function base(root,api,activities){
 let completed=api.getProgress?.().rounds||0,dead=false;
 const nav=el('div','cw-tabs'),score=el('div','cw-score','⭐ '+completed+' activities completed'),stage=el('div','cw-stage'),panels=[],tabs=[];
 root.classList.add('creative-area');root.append(nav,score,stage);
 const allowed=()=>!dead&&api.active();
 const guard=fn=>()=>{if(allowed())fn()};
 const complete=()=>{if(!allowed())return;api.reward(3);api.progress?.({rounds:1});score.textContent='⭐ '+(++completed)+' activities completed'};
 const kit={guard,allowed,complete};
 activities.forEach(([label,create],i)=>{
  const panel=el('section','cw-activity');panel.hidden=i!==0;panels.push(panel);stage.append(panel);
  const tab=button(label,guard(()=>{panels.forEach((p,j)=>p.hidden=j!==i);tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))}),'cw-tab');tab.setAttribute('aria-pressed',String(i===0));tabs.push(tab);nav.append(tab);create(panel,kit);
 });
 return{destroy(){dead=true}};
}
function intro(panel,title,desc){panel.append(el('h2','cw-title',title),el('p','cw-help',desc));const msg=el('p','cw-status');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');return msg}
function build(panel,k){
 let chosen=0,erase=false,finished=false,tiles=Array(48).fill(null);
 const msg=intro(panel,'Block Builder','Build a house, castle or robot with colorful blocks. Tap squares to place a block.');
 const grid=el('div','cw-build'),cells=[],controls=el('div','cw-tools');panel.append(grid);
 function render(){tiles.forEach((v,i)=>{const b=cells[i];paint(b,v===null?'':colors[v][1]);b.classList.toggle('filled',v!==null);b.setAttribute('aria-label','Block '+(i+1)+(v===null?' empty':' '+colors[v][0]));});const n=tiles.filter(x=>x!==null).length;msg.textContent=finished?'Your creation is complete! ⭐':n+' blocks placed · Place at least 8 to finish';finish.disabled=finished||n<8;}
 for(let i=0;i<tiles.length;i++){const b=button('',k.guard(()=>{tiles[i]=erase?null:chosen;render()}),'cw-block');cells.push(b);grid.append(b)}
 palette(panel,i=>{if(!k.allowed())return false;chosen=i;erase=false;eraser.setAttribute('aria-pressed','false')});
 const eraser=button('⌫ Eraser',k.guard(()=>{erase=!erase;eraser.setAttribute('aria-pressed',String(erase))}));eraser.setAttribute('aria-pressed','false');
 const finish=button('✓ Finish build',k.guard(()=>{if(finished||tiles.filter(x=>x!==null).length<8)return;finished=true;k.complete();render()}),'cw-btn cw-primary');
 controls.append(eraser,button('New build',k.guard(()=>{tiles.fill(null);finished=false;render()})),finish);panel.append(controls,msg);render();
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
 const have=r.goal.map((_,j)=>placed.filter(x=>x===j).length);recipe.replaceChildren(el('strong','',r.name+' recipe'));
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
 function render(){nails.forEach((b,i)=>{paint(b,painted[i]===null?'#f2ccd1':colors[painted[i]][1]);b.textContent=stickers[i];b.setAttribute('aria-label','Nail '+(i+1)+(painted[i]===null?' unpainted':' '+colors[painted[i]][0]));});finish.disabled=finished||painted.some(x=>x===null);msg.textContent=finished?'Beautiful design! ⭐':painted.filter(x=>x!==null).length+'/5 nails painted'}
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
 const draw=()=>{target.replaceChildren(el('span','','Make '+mixes[round].name),el('span','cw-target-swatch'));paint(target.children[1],mixes[round].color);beaker.replaceChildren();selected.forEach(name=>{const drop=el('span','cw-drop',name);paint(drop,baseColors[name]);beaker.append(drop)});if(!selected.length)beaker.textContent='Choose two colors';};
 for(const n of Object.keys(baseColors)){const b=button(n,k.guard(()=>{if(done)return;if(selected.length===2)selected=[];selected.push(n);draw();if(selected.length===2){const result=mixes.find(m=>m.pair.every(x=>selected.includes(x)));if(result){beaker.replaceChildren(el('div','cw-result',result.name));paint(beaker.children[0],result.color)}if(result===mixes[round]){done=true;k.complete();msg.textContent='Correct! '+selected.join(' + ')+' makes '+result.name+' ⭐';next.disabled=false}else msg.textContent='Try a different pair.'}}));paint(b,baseColors[n]);choices.append(b)}
 const next=button('Next color',k.guard(()=>{round=(round+1)%mixes.length;selected=[];done=false;next.disabled=true;draw();msg.textContent=''}),'cw-btn cw-primary');next.disabled=true;controls.append(button('Empty cup',k.guard(()=>{if(!done){selected=[];draw();msg.textContent=''}})),next);draw();
}
function magnets(panel,k){
 const objects=[['📎','Steel paper clip',true,'Steel contains iron.'],['🪵','Wood block',false,'Wood is not attracted to ordinary magnets.'],['🥫','Steel can',true,'Steel is usually magnetic.'],['🧴','Plastic bottle',false,'Plastic is not magnetic.'],['🧻','Aluminum foil',false,'Aluminum is not attracted noticeably to an ordinary magnet.'],['🔩','Iron bolt',true,'Iron is attracted to a magnet.']];
 let i=0,done=false;const msg=intro(panel,'Magnet Lab','Which objects are attracted to an ordinary magnet?');
 const display=el('div','cw-magnet'),question=el('p','cw-question'),actions=el('div','cw-tools');panel.append(display,question,actions,msg);
 function draw(){display.replaceChildren(el('span','cw-magnet-icon','🧲'),el('span','cw-object',done?'🏆':objects[i][0]));question.textContent=done?'All 6 objects sorted!':(i+1)+'/6 · '+objects[i][1];yes.disabled=no.disabled=done;}
 function answer(value){if(done)return;const o=objects[i];if(value!==o[2]){msg.textContent='Try again! Think about what it is made of.';return}msg.textContent='Correct! '+o[3];i++;if(i===objects.length){done=true;k.complete();msg.textContent+=' ⭐ Experiment complete!'}draw()}
 const yes=button('🧲 Attracted',k.guard(()=>answer(true)),'cw-btn cw-primary'),no=button('Not attracted',k.guard(()=>answer(false)));actions.append(yes,no,button('Start again',k.guard(()=>{i=0;done=false;draw();msg.textContent=''})));draw();
}
function circuit(panel,k){
 let battery=false,bulb=false,closed=false,finished=false;
 const msg=intro(panel,'Circuit Lab','Build a virtual circuit: connect a battery and bulb, then close the switch.');
 const board=el('div','cw-circuit'),cell=el('div','cw-part','🔋'),lamp=el('div','cw-part','💡'),sw=el('div','cw-part','⏻'),wire=el('div','cw-wire');board.append(wire,cell,lamp,sw);
 const controls=el('div','cw-tools');panel.append(board,controls,msg);
 const a=button('Connect battery',k.guard(()=>{battery=!battery;render()})),b=button('Connect bulb',k.guard(()=>{bulb=!bulb;render()})),c=button('Close switch',k.guard(()=>{closed=!closed;render()}));
 function render(){const lit=battery&&bulb&&closed;cell.classList.toggle('connected',battery);lamp.classList.toggle('connected',bulb);lamp.classList.toggle('lit',lit);sw.classList.toggle('connected',closed);wire.classList.toggle('lit',lit);a.textContent=battery?'Battery ✓':'Connect battery';b.textContent=bulb?'Bulb ✓':'Connect bulb';c.textContent=closed?'Switch closed ✓':'Close switch';a.setAttribute('aria-pressed',String(battery));b.setAttribute('aria-pressed',String(bulb));c.setAttribute('aria-pressed',String(closed));msg.textContent=lit?'The bulb lights up! Current flows through the closed circuit. ⭐':'The bulb needs a complete closed circuit.';if(lit&&!finished){finished=true;k.complete()}}
 controls.append(a,b,c,button('Reset',k.guard(()=>{battery=bulb=closed=finished=false;render()})));render();
}
const factories={diy:(root,api)=>base(root,api,[['🧱 Build',build],['🍕 Cooking',cooking],['💅 Nails',nails]]),science:(root,api)=>base(root,api,[['🎨 Colors',mixing],['🧲 Magnets',magnets],['💡 Circuits',circuit]])};
window.CreativeWorlds={catalog,factories};
})();
