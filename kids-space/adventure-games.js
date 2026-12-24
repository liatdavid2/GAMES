/* Original offline-friendly games; no external assets or libraries. */
(()=>{
'use strict';
const catalog=[
{id:'bubble-world',title:'Bubble Match',desc:'Aim, match three bubbles and clear the board',icon:'🫧',small:'🎯',tiny:'✦',a:'#2e80ce',b:'#882c94'},
{id:'robot-jump',title:'Robot Jump',desc:'Leap across platforms and reach the charging dock',icon:'🤖',small:'⚡',tiny:'⭐',a:'#227ea5',b:'#433a9a'},
{id:'adventure-world',title:'Island Quest',desc:'Explore magical islands and collect the keys',icon:'🧭',small:'🗝️',tiny:'🌴',a:'#2b967d',b:'#27537b'},
{id:'monster-truck',title:'Monster Truck',desc:'Drive over hills, ramps and collect stars',icon:'🛻',small:'🏁',tiny:'⭐',a:'#d56d49',b:'#613d9c'}
];
const el=(tag,cl,txt)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(txt!==undefined)e.textContent=txt;return e};
const icons={'◀ Aim left':'◀','Aim right ▶':'▶','◀ Left':'◀','Right ▶':'▶','↑ Jump':'⬆','Brake ◀':'◀','Drive ▶':'▶','Shoot':'🎯','Restart level':'↻','Restart track':'↻','Next level':'⏭','Next track':'⏭','Try again':'↻'};const label=(b,txt)=>{b.textContent=txt;if(icons[txt])b.setAttribute('data-v-icon',icons[txt]);};const btn=(txt,fn,cls='btn secondary')=>{const b=el('button',cls,txt);b.type='button';b.onclick=fn;label(b,txt);return b};
const W=720,H=440,clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
function scene(root,api,hint){
 const row=el('div','gamebar'),score=el('span','score'),desc=el('span','muted small game-instruction',hint),status=el('p','feedback'),canvas=el('canvas','gamecanvas adventure-canvas'),controls=el('div','gamecontrols adventure-controls');
 status.setAttribute('role','status');canvas.width=W;canvas.height=H;canvas.tabIndex=0;canvas.setAttribute('aria-label',hint);
 desc.setAttribute('data-v-icon',hint.includes('shoot')?'🔴 🔴 + 🔴 = ✨':hint.includes('keys')?'🧭 → 🗝️':hint.includes('Drive')?'🛻 → 🏁':'🤖 ↑ ⚡');row.append(score,desc);root.append(row,canvas,controls,status);
 const g=canvas.getContext('2d'),held=new Set(),handlers=[];
 const set=(k,on)=>on?held.add(k):held.delete(k);
 function listen(target,event,fn){target.addEventListener(event,fn);handlers.push(()=>target.removeEventListener(event,fn))}
 function hold(text,k){const b=btn(text,()=>{});b.setAttribute('aria-label',text);b.style.touchAction='none';listen(b,'pointerdown',e=>{if(!api.active())return;e.preventDefault();b.setPointerCapture(e.pointerId);set(k,true)});for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(b,event,()=>set(k,false));controls.append(b);return b}
 function keyboard(map){listen(document,'keydown',e=>{const k=map[e.key];if(k&&api.active()){e.preventDefault();set(k,true)}});listen(document,'keyup',e=>{const k=map[e.key];if(k)set(k,false)})}
 function pointer(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
 function loop(step,draw){let id,last=0;const frame=t=>{const dt=Math.min(.035,Math.max(0,(t-(last||t))/1000));last=t;if(api.active())step(dt);else held.clear();draw();id=requestAnimationFrame(frame)};id=requestAnimationFrame(frame);return {pause(){held.clear()},destroy(){cancelAnimationFrame(id);held.clear();handlers.forEach(f=>f())}}}
 function message(t){status.textContent=t}
 return {g,canvas,score,controls,held,hold,keyboard,listen,pointer,loop,message,set};
}
function sky(g,top,bottom){let gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,top);gr.addColorStop(1,bottom);g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#ffffff6b';for(let i=0;i<40;i++){let x=(i*173+31)%W,y=(i*71+17)%320;g.fillRect(x,y,i%3===0?3:1,i%3===0?3:1)}}
function glyph(g,s,x,y,size=28){g.font=size+'px system-ui, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)}
function rect(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function star(g,x,y,r=15){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,v=i%2?r*.46:r;const px=x+Math.cos(a)*v,py=y+Math.sin(a)*v;i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();g.fillStyle='#ffe66c';g.fill();g.strokeStyle='#ffb14e';g.lineWidth=2;g.stroke()}
function keyIcon(g,x,y){g.strokeStyle='#ffe275';g.lineWidth=6;g.beginPath();g.arc(x-8,y,7,0,Math.PI*2);g.stroke();rect(g,x,y-3,19,6,'#ffe275');rect(g,x+11,y+1,4,9,'#ffe275');rect(g,x+17,y+1,4,6,'#ffe275')}
function hero(g,x,y,adventure){g.save();g.translate(x,y);const body=adventure?'#f0ac6d':'#74dbf7';rect(g,6,14,22,17,body);rect(g,3,2,28,17,adventure?'#ffd5a4':'#c4ebff');rect(g,7,7,20,8,'#26374f');rect(g,11,9,3,4,'#75ecff');rect(g,21,9,3,4,'#75ecff');rect(g,0,18,6,12,'#8195ba');rect(g,28,18,6,12,'#8195ba');rect(g,7,30,8,6,'#adbee3');rect(g,20,30,8,6,'#adbee3');if(adventure){rect(g,0,0,34,5,'#ac6a53');rect(g,9,-5,17,7,'#d99861')}else{rect(g,16,-4,2,6,'#bdcfff');rect(g,13,-6,8,4,'#ffca6c')}g.restore()}
function bubbleWorld(root,api){
 const s=scene(root,api,'Tap or click to aim and shoot · arrow keys and Space also work'),g=s.g,R=22,cols=14,rows=8,ox=74,oy=37,dx=44,dy=44,colors=['#ff75b7','#63d7ff','#ffd969','#79efac','#b99bff'];
 let grid,level=api.getProgress?.().level||1,points=0,angle=-Math.PI/2,shot=null,next=0,done=false,failed=false,cool=0;
 const cx=c=>ox+c*dx,cy=r=>oy+r*dy;
 function neighbor(r,c){return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([y,x])=>y>=0&&y<rows&&x>=0&&x<cols)}
 function pick(){const a=[...new Set(grid.flat().filter(v=>v!==null))];return a.length?a[Math.floor(Math.random()*a.length)]:0}
 function update(){s.score.textContent='Level '+level+' · ⭐ '+points}
 function reset(){grid=Array.from({length:rows},(_,r)=>Array.from({length:cols},(_,c)=>r<Math.min(4,2+level)?(Math.floor(c/2)+Math.floor(r/2)+level)%Math.min(5,3+level):null));shot=null;done=failed=false;angle=-Math.PI/2;next=pick();s.message('Match 3 or more bubbles of the same color.');update();label(again,'Restart level')}
 function shoot(){if(!api.active()||shot||done||failed)return;shot={x:W/2,y:397,vx:Math.cos(angle)*680,vy:Math.sin(angle)*680,color:next}}
 function flood(start,pred){let q=[start],seen=new Set([start.join(',')]);for(let i=0;i<q.length;i++)for(const n of neighbor(...q[i])){let k=n.join(',');if(!seen.has(k)&&pred(...n)){seen.add(k);q.push(n)}}return q}
 function attach(hit){
  const b=shot;shot=null;let choices=[];
  if(hit)choices=neighbor(...hit).filter(([r,c])=>grid[r][c]===null);
  else for(let c=0;c<cols;c++)if(grid[0][c]===null)choices.push([0,c]);
  choices.sort((a,bp)=>Math.hypot(cx(a[1])-b.x,cy(a[0])-b.y)-Math.hypot(cx(bp[1])-b.x,cy(bp[0])-b.y));
  if(!choices.length){failed=true;label(again,'Try again');s.message('Try a fresh board!');return}
  const [r,c]=choices[0];grid[r][c]=b.color;
  const cluster=flood([r,c],(y,x)=>grid[y][x]===b.color);
  if(cluster.length>=3){
   for(const [y,x] of cluster)grid[y][x]=null;
   const connected=new Set();for(let x=0;x<cols;x++)if(grid[0][x]!==null)for(const p of flood([0,x],(y,c)=>grid[y][c]!==null))connected.add(p.join(','));
   let n=cluster.length;for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(grid[y][x]!==null&&!connected.has(y+','+x)){grid[y][x]=null;n++}
   points+=n;api.reward(Math.min(10,n));s.message('Great match! +'+n+' stars');update();
  }
  if(grid.flat().every(v=>v===null)){done=true;api.progress?.({level:level+1,rounds:1});label(again,'Next level');s.message('Amazing! Board cleared.');api.reward(3)}
  else if(grid[rows-1].some(v=>v!==null)){failed=true;label(again,'Try again');s.message('The board is full. Try again!')}
  next=pick();
 }
 function aim(p){angle=clamp(Math.atan2(p.y-397,p.x-W/2),-Math.PI+.12,-.12)}
 s.listen(s.canvas,'pointermove',e=>{if(api.active()&&!shot)aim(s.pointer(e))});s.listen(s.canvas,'pointerdown',e=>{if(api.active()){aim(s.pointer(e));shoot()}});
 s.keyboard({ArrowLeft:'left',ArrowRight:'right',' ':'shoot',Enter:'shoot'});s.hold('◀ Aim left','left');s.hold('Aim right ▶','right');s.controls.append(btn('Shoot',shoot,'btn'));
 const again=btn('Restart level',()=>{if(!api.active())return;if(done)level++;reset()});s.controls.append(again);
 function step(dt){if(s.held.has('left'))angle=clamp(angle-dt*1.65,-Math.PI+.12,-.12);if(s.held.has('right'))angle=clamp(angle+dt*1.65,-Math.PI+.12,-.12);cool=Math.max(0,cool-dt);if(s.held.has('shoot')&&!cool){shoot();cool=.35}if(!shot)return;
  shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;if(shot.x<ox){shot.x=ox;shot.vx=Math.abs(shot.vx)}if(shot.x>cx(cols-1)){shot.x=cx(cols-1);shot.vx=-Math.abs(shot.vx)}
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(grid[r][c]!==null&&Math.hypot(cx(c)-shot.x,cy(r)-shot.y)<=R*1.84){attach([r,c]);return}if(shot.y<=oy)attach(null);
 }
 function bubble(x,y,color){g.beginPath();g.arc(x,y,R-2,0,Math.PI*2);g.fillStyle=colors[color];g.fill();g.strokeStyle='#ffffffb0';g.lineWidth=2;g.stroke();g.beginPath();g.arc(x-7,y-8,5,0,Math.PI*2);g.fillStyle='#ffffffb5';g.fill()}
 function draw(){sky(g,'#171643','#21375e');rect(g,ox-R,10,(cols-1)*dx+2*R,352,'#100f3066');for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(grid[r][c]!==null)bubble(cx(c),cy(r),grid[r][c]);if(shot)bubble(shot.x,shot.y,shot.color);else{g.beginPath();g.moveTo(W/2,397);g.lineTo(W/2+Math.cos(angle)*70,397+Math.sin(angle)*70);g.strokeStyle='#ffffffbb';g.lineWidth=4;g.stroke();bubble(W/2,397,next)}}
 reset();let run=s.loop(step,draw);let lastShot=0;run.finger=p=>{if(!p)return;aim(p);if(performance.now()-lastShot>650){shoot();lastShot=performance.now()}};return run
}
function platformWorld(root,api,adventure){
 const s=scene(root,api,adventure?'Move and jump to collect keys, then find the gate.':'Jump between platforms, collect energy and reach the dock.');const g=s.g;
 let level=api.getProgress?.().level||1,world=1880,platforms,items,p,cam=0,done=false,points=0,jumpLatch=false;
 function reset(){world=1880+Math.min(10,level-1)*140;platforms=[{x:0,y:372,w:260},{x:320,y:330,w:190},{x:555,y:283,w:170},{x:780,y:340,w:200},{x:1025,y:288,w:180},{x:1250,y:340,w:190},{x:1495,y:285,w:170},{x:1720,y:370,w:world-1720}];if(level>1){platforms[2].y=260;platforms[4].y=266}items=platforms.slice(1,-1).map((a,i)=>({x:a.x+a.w/2,y:a.y-45,got:false}));p={x:48,y:332,vx:0,vy:0,ground:true,checkpoint:0};done=false;cam=0;jumpLatch=false;label(again,'Restart level');s.message(adventure?'Collect every key to open the gate.':'Collect every energy star to power the dock.');update()}
 function update(){s.score.textContent='Level '+level+' · '+(adventure?'🗝️':'⚡')+' '+items.filter(i=>i.got).length+' / '+items.length}
 function restartAt(){const a=platforms[p.checkpoint];p.x=a.x+28;p.y=a.y-36;p.vy=0;p.ground=true;s.message('Try that jump again!')}
 s.keyboard({ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'jump',w:'jump',' ':'jump'});s.hold('◀ Left','left');s.hold('Right ▶','right');s.hold('↑ Jump','jump');const again=btn('Restart level',()=>{if(api.active()){if(done)level++;reset()}});s.controls.append(again);
 function step(dt){if(done)return;let direction=(s.held.has('right')?1:0)-(s.held.has('left')?1:0);p.vx=direction*260;const j=s.held.has('jump');if(j&&!jumpLatch&&p.ground){p.vy=-565;p.ground=false}jumpLatch=j;
  const before=p.y+36;p.x=clamp(p.x+p.vx*dt,0,world-34);p.vy+=1120*dt;p.y+=p.vy*dt;p.ground=false;
  for(let i=0;i<platforms.length;i++){const a=platforms[i];if(p.vy>=0&&before<=a.y+1&&p.y+36>=a.y&&p.x+29>a.x&&p.x+5<a.x+a.w){p.y=a.y-36;p.vy=0;p.ground=true;if(i>p.checkpoint)p.checkpoint=i;break}}
  if(p.y>H+70)restartAt();for(const i of items)if(!i.got&&Math.hypot(p.x+17-i.x,p.y+18-i.y)<38){i.got=true;points++;api.reward(1);update();s.message(adventure?'Key collected!':'Energy collected!')}
  if(p.x>world-100&&p.ground){if(items.every(i=>i.got)){done=true;api.progress?.({level:level+1,rounds:1});label(again,'Next level');s.message(adventure?'Gate unlocked! Great adventure!':'Dock powered up! Great job!');api.reward(5)}else s.message('Collect all '+(adventure?'keys':'energy stars')+' first.')}
  cam=clamp(p.x-220,0,world-W)
 }
 function draw(){sky(g,adventure?'#194c5e':'#171745',adventure?'#397c6c':'#3b3980');g.save();g.translate(-cam,0);for(let i=0;i<platforms.length;i++){const a=platforms[i];rect(g,a.x,a.y,a.w,28,adventure?'#8c625a':'#414d8d');rect(g,a.x,a.y,a.w,8,adventure?'#6be3a1':'#83cfff');if(adventure)glyph(g,i%2?'🌴':'🌿',a.x+25,a.y-17,28);else{for(let x=a.x+10;x<a.x+a.w-4;x+=32)rect(g,x,a.y+14,14,3,'#87a5df')}}for(const i of items)if(!i.got)(adventure?keyIcon:star)(g,i.x,i.y);rect(g,world-75,310,55,60,'#26324f');rect(g,world-69,315,43,51,adventure?'#99694e':'#80d8ea');rect(g,world-42,342,6,6,'#ffe275');hero(g,p.x,p.y,adventure);g.restore()}
 reset();let run=s.loop(step,draw);run.finger=q=>{s.set('left',!!q&&q.x<p.x-cam-25);s.set('right',!!q&&q.x>p.x-cam+55);s.set('jump',!!q&&q.y<p.y-25)};return run
}
function truckWorld(root,api){
 const s=scene(root,api,'Hold Drive to move, Brake to slow down. Jump on ramps and collect stars.');const g=s.g;
 let level=api.getProgress?.().level||1,x,y,vel,vy,ground,cam,done,items,jumpLatch=false,world;
 function road(t){return 337+40*Math.sin(t/135)+19*Math.sin(t/72+level)+12*Math.sin(t/38)}
 function reset(){world=2400+Math.min(12,level)*200;x=45;y=road(x)-23;vel=vy=0;ground=true;cam=0;done=false;items=Array.from({length:10},(_,i)=>({x:220+i*(world-420)/10,got:false}));label(again,'Restart track');s.message('Reach the finish flag. Collect as many stars as you can!');update()}
 function update(){s.score.textContent='Track '+level+' · ⭐ '+items.filter(i=>i.got).length+' / '+items.length}
 s.keyboard({ArrowRight:'drive',d:'drive',ArrowLeft:'brake',a:'brake',ArrowUp:'jump',' ':'jump'});s.hold('Brake ◀','brake');s.hold('Drive ▶','drive');s.hold('↑ Jump','jump');const again=btn('Restart track',()=>{if(api.active()){if(done)level++;reset()}});s.controls.append(again);
 function step(dt){if(done)return;let drive=s.held.has('drive'),brake=s.held.has('brake');vel=clamp(vel+(brake?-480:drive?240:-115)*dt,0,340);const j=s.held.has('jump');if(j&&!jumpLatch&&ground){vy=-365;ground=false}jumpLatch=j;x=clamp(x+vel*dt,0,world);const target=road(x)-23;if(ground){y=target}else{vy+=850*dt;y+=vy*dt;if(y>=target&&vy>=0){y=target;ground=true;vy=0}}
  for(const i of items)if(!i.got&&Math.hypot(x-i.x,y-(road(i.x)-48))<50){i.got=true;api.reward(1);update()}
  if(x>=world-55){done=true;api.progress?.({level:level+1,rounds:1});label(again,'Next track');s.message('You finished! ⭐');api.reward(3)}cam=clamp(x-210,0,world-W)
 }
 function draw(){sky(g,'#372555','#d07d63');g.save();g.translate(-cam,0);g.beginPath();g.moveTo(cam,H);for(let t=cam;t<=cam+W+8;t+=8)g.lineTo(t,road(t));g.lineTo(cam+W+8,H);g.closePath();g.fillStyle='#654b71';g.fill();g.beginPath();for(let t=cam;t<=cam+W+8;t+=8){if(t===cam)g.moveTo(t,road(t));else g.lineTo(t,road(t))}g.strokeStyle='#ffd69c';g.lineWidth=5;g.stroke();
 for(const i of items)if(!i.got)star(g,i.x,road(i.x)-48,13);glyph(g,'🏁',world-45,road(world-45)-44,40);g.save();g.translate(x,y);g.rotate(ground?Math.atan2(road(x+10)-road(x-10),20):0);rect(g,-32,-18,65,22,'#f67562');rect(g,-6,-32,27,15,'#8de5f7');rect(g,-31,-15,20,10,'#ffb18b');for(const a of [-22,22]){g.beginPath();g.arc(a,10,14,0,Math.PI*2);g.fillStyle='#1d203a';g.fill();g.beginPath();g.arc(a,10,6,0,Math.PI*2);g.fillStyle='#c5c8dc';g.fill()}g.restore();g.restore()}
 reset();let run=s.loop(step,draw);run.finger=q=>{s.set('drive',!!q&&q.x>x-cam+25);s.set('brake',!!q&&q.x<x-cam-25);s.set('jump',!!q&&q.y<y-65)};return run
}
window.AdventureGames={catalog,factories:{'bubble-world':bubbleWorld,'robot-jump':(r,a)=>platformWorld(r,a,false),'adventure-world':(r,a)=>platformWorld(r,a,true),'monster-truck':truckWorld}};
})();
