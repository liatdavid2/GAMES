(()=>{const {base,el,button,intro,picture,label,paint,palette,colors}=CreativeWorlds.helpers;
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

function experiment(panel,k,kind){
 const data={light:{title:'Light Lab',icon:'🔦',rounds:[['☀️','🪟','🧱',0],['🔦','📄','🪟',1],['☀️','🪨','💧',1]]},gravity:{title:'Gravity Lab',icon:'🌍',rounds:[['🍎','⬇️','⬆️',0],['⚽','⬆️','⬇️',1],['🪨','⬇️','➡️',0]]},magnet:{title:'Magnet Pairs',icon:'🧲',rounds:[['N','S','N',0],['S','S','N',1],['N','N','S',1]]}}[kind];let i=0;const board=el('div','science60-board'),options=el('div','cw-tools'),msg=el('div','cw-status');panel.append(el('h2','cw-title',data.title),board,options,msg);function draw(){const r=data.rounds[i];board.replaceChildren(el('span','science60-icon',data.icon),el('span','science60-icon',r[0]),el('span','science60-icon','❓'));options.replaceChildren();for(let j=0;j<2;j++)options.append(button(r[j+1],k.guard(()=>{if(j!==r[3]){msg.textContent='↻';return}msg.textContent='⭐';i++;if(i===data.rounds.length){k.complete();i=0}draw()}),'cw-btn science60-choice'));}draw();}
CreativeWorlds.factories.science=(root,api)=>base(root,api,[['🎨 Colors',mixing],['🧲 Magnets',magnets],['💡 Circuits',circuit],['🔦 Light Lab',(p,k)=>experiment(p,k,'light')],['🌍 Gravity Lab',(p,k)=>experiment(p,k,'gravity')],['🧲 Magnet Pairs',(p,k)=>experiment(p,k,'magnet')],['Sink or Float',Science61.sink],['Grow a Plant',Science61.plant],['Gear Factory',Science61.gears]]);
})();