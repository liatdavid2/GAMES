/* Original, local-only hand effects; rendered directly into the saved camera canvas. */
window.ARPower=(()=>{
 const items=[['fire','🔥','Fire'],['ice','❄️','Ice'],['lightning','⚡','Lightning'],['rainbow','🌈','Rainbow'],['galaxy','🌌','Galaxy'],['nature','🌿','Nature'],['water','💧','Water']];
 const colors={fire:['#fff6a3','#ff9e23','#ff3c16'],ice:['#ffffff','#a6ebff','#388eff'],lightning:['#ffffff','#b1ebff','#8666ff'],rainbow:['#ff72b8','#ffb44c','#fbf27b','#70ef94','#61cfff','#b78bff'],galaxy:['#ffffff','#aa8bff','#f35cff','#55caff'],nature:['#fff9b4','#78f8a1','#21bb60'],water:['#ffffff','#70eaff','#267cff']};
 const TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 let hands=[], ink=null, brush=null, paused=false, painted=false;
 function clear(){if(ink)brush.clearRect(0,0,ink.width,ink.height);painted=false;paused=true;reset();}
 function resume(){paused=false;reset();}
 function surface(w,h){if(!ink||ink.width!==w||ink.height!==h){const old=ink;ink=document.createElement("canvas");ink.width=w;ink.height=h;brush=ink.getContext("2d");if(old&&painted)brush.drawImage(old,0,0,w,h);if(old)reset();}return brush;}
 function reset(){hands=[];}
 function update(landmarks,point,now){
  const old=hands.slice(),next=[];
  for(const lm of landmarks||[]){
   if(lm.length<21)continue;
   const p=[0,5,9,13,17].map(i=>point(lm[i]));
   const x=p.slice(1).reduce((s,q)=>s+q.x,0)/4*.6+p[0].x*.4,y=p.slice(1).reduce((s,q)=>s+q.y,0)/4*.6+p[0].y*.4;
   const w=Math.max(8,Math.hypot(p[1].x-p[4].x,p[1].y-p[4].y),Math.hypot(p[2].x-p[0].x,p[2].y-p[0].y)*.8);
   const dx=p[2].x-p[0].x,dy=p[2].y-p[0].y,angle=Math.atan2(dy,dx);
   const spread=[8,12,16,20].reduce((s,i)=>s+Math.hypot(point(lm[i]).x-p[0].x,point(lm[i]).y-p[0].y),0)/4;
   const extended=[[5,6,8],[9,10,12],[13,14,16],[17,18,20]].filter(([base,joint,tip])=>{const b=point(lm[base]),j=point(lm[joint]),t=point(lm[tip]);return Math.hypot(t.x-b.x,t.y-b.y)>Math.hypot(j.x-b.x,j.y-b.y)*1.6;}).length;
   const open=extended>=2?clamp((spread/w-.65)/.65,.45,1):0;
   let best=-1,d=w*2.5;old.forEach((h,i)=>{const z=Math.hypot(x-h.x,y-h.y);if(z<d){d=z;best=i;}});
   const prev=best>=0?old.splice(best,1)[0]:null,k=.72;
   next.push({x:prev?prev.x+(x-prev.x)*k:x,y:prev?prev.y+(y-prev.y)*k:y,w:prev?prev.w+(w-prev.w)*k:w,angle:prev?prev.angle+Math.atan2(Math.sin(angle-prev.angle),Math.cos(angle-prev.angle))*k:angle,open:prev?prev.open+(open-prev.open)*k:open,now,previous:prev&&now-prev.now<180&&prev.open>.35?prev.lastInk:null,lastInk:prev&&now-prev.now<180&&prev.open>.35?prev.lastInk:null,inked:false});
  }
  hands=next;
 }
 function glow(g,x,y,r,color,alpha=1){const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,'#ffffff');grad.addColorStop(.18,color);grad.addColorStop(.46,color+'88');grad.addColorStop(1,color+'00');g.globalAlpha=alpha;g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);}
 function stroke(g,pts,color,width,alpha=1){g.globalAlpha=alpha;g.strokeStyle=color;g.lineWidth=width;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
 function crystal(g,x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=.9;g.fillStyle='#b7efff';g.strokeStyle='#f5ffff';g.lineWidth=1.3;g.beginPath();g.moveTo(0,-r);g.lineTo(r*.42,-r*.1);g.lineTo(r*.24,r*.65);g.lineTo(-r*.26,r*.65);g.lineTo(-r*.43,-r*.1);g.closePath();g.fill();g.stroke();stroke(g,[[0,-r],[0,r*.65],[r*.42,-r*.1]],'#4195ed',1.2,.85);g.restore();}

 // Permanent transparent artwork: interpolated stamps plus a continuous core.
 function stamp(g,id,x,y,r,a,seed){
  const p=colors[id];g.save();g.translate(x,y);g.rotate(a);g.lineCap='round';g.lineJoin='round';
  if(id==='ice'){
   glow(g,0,0,r*1.22,'#65bfff',.45);
   for(let j=0;j<5;j++){const z=j*TAU/5+seed*.43,rr=r*(.7+.25*Math.sin(seed+j*2)**2);g.save();g.rotate(z);
    const gr=g.createLinearGradient(-rr*.28,0,rr*.3,0);gr.addColorStop(0,'#267ac7');gr.addColorStop(.38,'#e6fdff');gr.addColorStop(.6,'#8ddbfa');gr.addColorStop(1,'#3a9fea');
    g.globalAlpha=.94;g.fillStyle=gr;g.strokeStyle='#d8faff';g.lineWidth=Math.max(.7,r*.025);g.beginPath();g.moveTo(0,-rr*1.25);g.lineTo(rr*.28,-rr*.28);g.lineTo(rr*.12,rr*.13);g.lineTo(-rr*.17,rr*.13);g.lineTo(-rr*.28,-rr*.28);g.closePath();g.fill();g.stroke();
    stroke(g,[[0,-rr*1.25],[0,-rr*.18],[rr*.28,-rr*.28]],'#ffffff',Math.max(.6,r*.02),.8);g.restore();}
  }else if(id==='fire'){
   glow(g,0,0,r*1.4,'#ff641b',.55);
   for(let j=0;j<3;j++){const z=(j-1)*r*.28,gr=g.createLinearGradient(0,r*.65,0,-r*1.6);gr.addColorStop(0,'#fffbc3');gr.addColorStop(.32,'#ffd54e');gr.addColorStop(.72,'#ff5a16');gr.addColorStop(1,'#e82d1700');g.globalAlpha=.9;g.fillStyle=gr;g.beginPath();g.moveTo(z-r*.38,r*.45);g.bezierCurveTo(z-r*.68,-r*.12,z+r*.17,-r*.74,z-r*.02,-r*(1.3+.2*Math.sin(seed+j)));g.bezierCurveTo(z+r*.6,-r*.56,z+r*.65,r*.42,z-r*.38,r*.45);g.fill();}
  }else if(id==='rainbow'){
   p.forEach((color,i)=>{g.beginPath();g.arc(0,0,r*(.35+i*.12),Math.PI,TAU);g.globalAlpha=.92;g.strokeStyle=color;g.lineWidth=r*.12;g.stroke();});
  }else if(id==='lightning'){
   const pts=[[-r*.9,r*.6],[-r*.35,-r*.35],[r*.05,r*.05],[r*.37,-r*.54],[r*.9,-r*.85]];stroke(g,pts,'#785bff',r*.22,.5);stroke(g,pts,'#88ddff',r*.11,.95);stroke(g,pts,'#fff',r*.035,1);
  }else if(id==='water'){
   glow(g,0,0,r,'#159dff',.5);const gr=g.createLinearGradient(-r,0,r,0);gr.addColorStop(0,'#0a75ca');gr.addColorStop(.5,'#95efff');gr.addColorStop(1,'#1c91f0');g.globalAlpha=.82;g.fillStyle=gr;g.beginPath();g.moveTo(0,-r);g.bezierCurveTo(r*.86,-r*.05,r*.8,r*.7,0,r*.82);g.bezierCurveTo(-r*.8,r*.7,-r*.86,-r*.05,0,-r);g.fill();stroke(g,[[-r*.32,-r*.1],[-r*.4,r*.25],[-r*.2,r*.48]],'#efffff',r*.08,.9);
  }else if(id==='nature'){
   for(let j=0;j<5;j++){g.save();g.rotate(j*TAU/5+seed);g.globalAlpha=.95;g.fillStyle=j%2?'#68db70':'#b4f48d';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-r*.68,-r*.53,0,-r*1.05);g.quadraticCurveTo(r*.68,-r*.53,0,0);g.fill();stroke(g,[[0,0],[0,-r*.92]],'#3c8b48',r*.035,.9);g.restore();}
  }else{
   glow(g,0,0,r*1.3,'#8c5aff',.72);for(let j=0;j<3;j++){g.save();g.rotate(j*1.05);g.beginPath();g.ellipse(0,0,r,r*.35,0,0,TAU);g.globalAlpha=.85;g.strokeStyle=p[j+1];g.lineWidth=r*.075;g.stroke();g.restore();}glow(g,0,0,r*.42,'#f99cff',.95);
  }
  // Tiny luminous highlights add depth without obscuring the camera.
  for(let j=0;j<3;j++){const z=seed+j*2.4;glow(g,Math.cos(z)*r*.95,Math.sin(z)*r*.95,r*.13,p[j%p.length],.85);}
  g.restore();
 }
 function paint(g,id,t){
  const b=surface(g.canvas.width,g.canvas.height);
  if(!paused&&colors[id])for(const h of hands){
   if(h.inked||h.open<.35||t-h.now>220)continue;h.inked=true;
   const r=clamp(h.w*.65,12,Math.min(g.canvas.width,g.canvas.height)*.085),p=h.previous||h;
   const d=Math.hypot(h.x-p.x,h.y-p.y);if(h.previous&&d<r*.2)continue;h.lastInk={x:h.x,y:h.y};
   const n=Math.min(35,Math.max(1,Math.ceil(d/(r*.48))));
   for(let i=1;i<=n;i++){const u=i/n,x=p.x+(h.x-p.x)*u,y=p.y+(h.y-p.y)*u;stamp(b,id,x,y,r,h.angle+Math.PI/2,h.now*.009+i*.3);}
   painted=true;
  }
  if(painted)g.drawImage(ink,0,0);
 }
 function draw(g,id,t){paint(g,id,t);if(paused||!colors[id])return;const palette=colors[id],s=t/1000;
 for(const h of hands){if(t-h.now>220)continue;const r=clamp(h.w*1.35,20,Math.min(g.canvas.width,g.canvas.height)*.23),strength=.3+.7*h.open;
  g.save();g.translate(h.x,h.y);g.rotate(h.angle+Math.PI/2);g.lineCap='round';g.lineJoin='round';g.globalCompositeOperation='lighter';
  glow(g,0,0,r*.75,palette[1],.55*strength);
  if(id==='fire'){
   for(let i=0;i<13;i++){const u=(s*(.65+i%3*.14)+i*.381966)%1,fade=Math.sin(Math.PI*u),x=Math.sin(i*2.4+s*4+u*4)*r*(.17+u*.45),y=-r*u*2.3*strength;
    g.globalAlpha=fade*.7;const grad=g.createLinearGradient(x,y+r*.42,x,y-r*.65);grad.addColorStop(0,'#fff3a0');grad.addColorStop(.35,'#ffad22');grad.addColorStop(1,'#ff3c1600');g.fillStyle=grad;g.beginPath();g.moveTo(x-r*.31,y+r*.3);g.bezierCurveTo(x-r*.45,y-r*.18,x+r*.3,y-r*.28,x+r*.12,y-r*.75);g.bezierCurveTo(x+r*.55,y-r*.1,x+r*.32,y+r*.4,x-r*.31,y+r*.3);g.fill();
   }
  }else if(id==='ice'){
   for(let i=0;i<8;i++){const a=i*TAU/8+s*.5,rr=r*(.55+.3*Math.sin(s*1.8+i)**2)*strength;glow(g,Math.cos(a)*rr,Math.sin(a)*rr-r*.45, r*.38,palette[1],.5);crystal(g,Math.cos(a)*rr,Math.sin(a)*rr-r*.45,r*(.22+i%3*.07),a+Math.PI/2);}
   for(let i=0;i<6;i++){const a=i*TAU/6+s*.2,x=Math.cos(a)*r*.55,y=Math.sin(a)*r*.55;stroke(g,[[0,0],[x,y]],'#d9faff',r*.035,.9);}
  }else if(id==='lightning'){
   for(let i=0;i<7;i++){const a=i*TAU/7+s*.42,pts=[[0,0]];for(let j=1;j<=6;j++){const d=r*j*.27*strength,z=a+Math.sin(j*4+i*2+s*7)*.22;pts.push([Math.cos(z)*d,Math.sin(z)*d]);}stroke(g,pts,palette[2],r*.11,.3);stroke(g,pts,palette[1],r*.045,.95);stroke(g,pts,'#ffffff',r*.014,.95);}
  }else if(id==='rainbow'){
   palette.forEach((color,i)=>{const rr=r*(.55+i*.115)*strength;g.beginPath();g.arc(0,-r*.25,rr,Math.PI+s*.2,TAU+s*.2);g.strokeStyle=color;g.globalAlpha=.85;g.lineWidth=r*.09;g.stroke();});
  }else if(id==='galaxy'){
   for(let i=0;i<3;i++){g.save();g.rotate(s*.5+i*1.05);g.beginPath();g.ellipse(0,0,r*1.35*strength,r*.38*strength,0,0,TAU);g.strokeStyle=palette[i+1];g.globalAlpha=.7;g.lineWidth=r*.035;g.stroke();g.restore();}
   glow(g,0,0,r*.65,palette[2],.72);
  }else if(id==='nature'){
   for(let i=0;i<8;i++){const a=i*2.4+s*.6,rr=r*(.7+.25*Math.sin(s+i))*strength,x=Math.cos(a)*rr,y=Math.sin(a)*rr;g.save();g.translate(x,y);g.rotate(a+s);g.fillStyle=palette[i%2+1];g.globalAlpha=.9;g.beginPath();g.ellipse(0,0,r*.24,r*.09,0,0,TAU);g.fill();stroke(g,[[-r*.2,0],[r*.2,0]],'#e3ffb0',1,.9);g.restore();}
  }else if(id==='water'){
   for(let i=0;i<10;i++){const u=(s*.7+i*.618)%1,x=Math.sin(i*2.4+s*2)*r*u*.9,y=-r*u*2*strength+r*u*u*.7;glow(g,x,y,r*.21,palette[1],Math.sin(Math.PI*u)*.85);g.globalAlpha=.85;g.fillStyle='#9defff';g.beginPath();g.ellipse(x,y,r*.06,r*.13,0,0,TAU);g.fill();}
  }
  for(let i=0;i<12;i++){const u=(s*.55+i*.618)%1,a=i*2.399+s*.8,x=Math.cos(a)*r*(.3+u*1.35)*strength,y=Math.sin(a)*r*(.3+u*1.35)*strength-r*u*.4;glow(g,x,y,r*(.08+(i%3)*.025),palette[i%palette.length],Math.sin(Math.PI*u)*.85);}
  g.restore();
 }}
 return {items,update,draw,reset,clear,resume,pause(){paused=true;reset();},get paused(){return paused;},get painted(){return painted;},get visible(){return hands.length>0;}};
})();
