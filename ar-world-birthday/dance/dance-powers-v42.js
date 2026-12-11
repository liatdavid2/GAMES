/* Local-only fingertip VFX. Each effect originates at the current distal landmark. */
window.ARDancePower=(()=>{
 const fingers=[['lightning','⚡','Lightning'],['ice','❄️','Ice Spikes'],['fire','🔥','Fire'],['water','💧','Water Jets'],['rainbow','🌈','Rainbow'],['nature','🌿','Magic Vines'],['galaxy','🌌','Galaxy'],['energy','✨','Energy Beams'],['crystal-butterfly','🦋','Butterflies'],['spring','🌸','Flowers'],['gems','💎','Crystal Gems'],['stars','⭐','Rainbow Stars'],['water-pearls','🫧','Water Pearls'],['snow','❄️','Snowflakes'],['spark','✨','Stardust'],['lights','🌈','Color Lights']];
 const jets=new Set(fingers.slice(0,8).map(x=>x[0])),art={},palette=['#ff79b8','#ffc655','#83ec91','#56d9ff','#b28aff'];
 const colors={lightning:'#b28aff',ice:'#9ceaff',fire:'#ff9a22',water:'#54deff',rainbow:'#ff8acb',nature:'#a6ec65',galaxy:'#b18aff',energy:'#ffd68a'};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),tau=Math.PI*2;
 for(const [id] of fingers)if(!['energy','gems','stars','lights'].includes(id)){const im=new Image();im.src='../ar-hunt/assets/powers/'+id+'.webp';art[id]=im;}
 let hands=[],serial=0;
 function reset(){hands=[];}
 function resetCharge(){for(const h of hands)for(const t of h.tips) {t.start=h.now;t.motion=0;t.bend=0;}}
 function update(landmarks,point,now){
  const old=hands.slice(),next=[];
  for(const lm of landmarks||[]){
   if(lm.length<21)continue;const q=lm.map(point),p=q[9],w=Math.max(8,Math.hypot(q[5].x-q[17].x,q[5].y-q[17].y),Math.hypot(q[0].x-p.x,q[0].y-p.y)*.8);
   if(!Number.isFinite(p.x+p.y+w))continue;
   let best=-1,d=w*3;old.forEach((h,i)=>{const z=Math.hypot(p.x-h.x,p.y-h.y);if(z<d){d=z;best=i;}});
   const prev=best>=0?old.splice(best,1)[0]:null;
   const tips=[4,8,12,16,20].map((i,j)=>{
    const a=q[i],b=q[i-1],c=q[i-2],len=Math.hypot(a.x-b.x,a.y-b.y),prior=prev?.tips[j];
    const valid=Number.isFinite(a.x+a.y+b.x+b.y)&&lm[i].x>=0&&lm[i].x<=1&&lm[i].y>=0&&lm[i].y<=1&&len>1;
    const dot=((a.x-b.x)*(b.x-c.x)+(a.y-b.y)*(b.y-c.y))/Math.max(1,len*Math.hypot(b.x-c.x,b.y-c.y));
    const extended=dot>-.15;
    const dt=Math.max(16,now-(prev?.now??now));
    const dx=a.x-(prior?.x??a.x),dy=a.y-(prior?.y??a.y);
    const motion=clamp((prior?.motion??0)*Math.exp(-dt/450)+Math.hypot(dx,dy)/w*.32,0,1);
    const ang=Math.atan2(a.y-b.y,a.x-b.x);
    const bend=clamp((prior?.bend??0)*.72+(-dx*Math.sin(ang)+dy*Math.cos(ang))/w*.5,-1,1);
    return {motion,bend,x:a.x,y:a.y,angle:Math.atan2(a.y-b.y,a.x-b.x),valid,extended,start:valid&&extended&&prior?.valid&&prior.extended?prior.start:now,len};
   });
   next.push({x:p.x,y:p.y,w,now,tips,seed:prev?.seed??++serial});
  }hands=next;
 }
 function glow(g,x,y,r,c,a){if(r<.5)return;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'#ffffff');gr.addColorStop(.18,c);gr.addColorStop(.48,c+'66');gr.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}
 function line(g,points,c,w,a){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
 function ready(im){return im?.complete&&im.naturalWidth>0;}
 function stream(g,im,w,h,t,amp,bend=0){const n=12;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,u=1-(a+b)/2,dx=(Math.sin(t-u*7)*amp+bend*h*.28)*u*u;g.drawImage(im,0,im.naturalHeight*a,im.naturalWidth,im.naturalHeight*(b-a),-w/2+dx,-h+h*a,w,h*(b-a)+.5);}}
 function bolt(g,h,w,t,bend){
  const curve=u=>bend*h*.28*u*u;
  const pts=[[0,0]],n=18;
  for(let j=1;j<=n;j++){const u=j/n;pts.push([curve(u)+(Math.sin(j*2.8+t*8)+.45*Math.sin(j*5.7-t*5))*w*.36*u,-h*u]);}
  function stroke(p,k){line(g,p,'#3679ff',Math.max(2,w*.26*k),.12);line(g,p,'#628fff',Math.max(1,w*.11*k),.45);line(g,p,'#b4e6ff',Math.max(1,w*.036*k),.95);line(g,p,'#fff',Math.max(.7,w*.014*k),.95);}
  stroke(pts,1);
  for(let k=0;k<6;k++){const j=3+k*2,[x,y]=pts[j],side=k%2?1:-1,branch=[[x,y]];for(let m=1;m<=5;m++)branch.push([x+side*w*m*.55+Math.sin(m*3+k+t*4)*w*.3,y-h*.035*m]);stroke(branch,.55);}
 }
 function star(g,r,col,t){g.save();g.rotate(t*.35);g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.43:r;const x=Math.cos(a)*d,y=Math.sin(a)*d;i?g.lineTo(x,y):g.moveTo(x,y);}g.closePath();g.globalAlpha=.95;g.fillStyle=col;g.fill();g.strokeStyle='#ffffff';g.lineWidth=Math.max(.8,r*.08);g.stroke();g.restore();}
 function gem(g,r,col){g.globalAlpha=.95;g.fillStyle=col;g.beginPath();g.moveTo(0,-r);g.lineTo(r*.9,-r*.3);g.lineTo(r*.55,r*.45);g.lineTo(0,r);g.lineTo(-r*.55,r*.45);g.lineTo(-r*.9,-r*.3);g.closePath();g.fill();line(g,[[0,-r],[r*.35,-r*.3],[0,r],[-r*.35,-r*.3],[0,-r]],'#fff',Math.max(.7,r*.06),.85);line(g,[[-r*.9,-r*.3],[r*.9,-r*.3]],'#fff',Math.max(.7,r*.05),.8);}
 function drawFingers(g,id,now,scale=1){
  if(!fingers.some(a=>a[0]===id))return;
  for(const h of hands){if(now-h.now>120)continue;
   for(let i=0;i<h.tips.length;i++){
    const tip=h.tips[i];if(!tip.valid)continue;const jet=jets.has(id);if(jet&&!tip.extended)continue;
    const t=now*.001+i*.73+h.seed*.37,q=clamp((now-tip.start)/950+tip.motion*.55,0,1),growth=.16+.84*q*q*(3-2*q);
    const W=g.canvas.width,H=g.canvas.height,short=Math.min(W,H),diag=Math.hypot(W,H);
    const ux=Math.cos(tip.angle),uy=Math.sin(tip.angle);
    const edge=Math.min(ux>0?(W-tip.x)/ux:ux<0?-tip.x/ux:Infinity,uy>0?(H-tip.y)/uy:uy<0?-tip.y/uy:Infinity);
    const primary=i===1||i===2;
    const reach=Math.max(short*.35,Math.min(diag*1.22,edge+short*.15))*scale*.65;
    const base=clamp(short*(jet?.105:.065)*(1+tip.motion*.48),12,short*.18)*scale;
    const height=jet?reach*growth*(primary?1:.72):base*(1.4+tip.motion*1.5),im=art[id],col=colors[id]||palette[i];
    g.save();g.translate(tip.x,tip.y);g.rotate(tip.angle+Math.PI/2);g.lineCap='round';g.lineJoin='round';
    g.globalCompositeOperation='lighter';glow(g,0,0,Math.max(2,base*.25),col,.65);
    if(jet){
     g.globalAlpha=.95;g.globalCompositeOperation='source-over';
     if(id==='lightning'){g.globalCompositeOperation='lighter';bolt(g,height,base*growth,t,tip.bend);}
     else if(id==='energy'){g.globalCompositeOperation='lighter';line(g,[[0,0],[0,-height]],'#b28aff',base*.17,.35);line(g,[[0,0],[0,-height]],'#ffe6a2',base*.07,.95);for(let k=1;k<=3;k++){g.globalAlpha=.75;g.strokeStyle='#ffd68a';g.lineWidth=Math.max(.8,base*.028);g.beginPath();g.ellipse(0,-height*k/4,base*.24,base*.09,Math.sin(t+k)*.4,0,tau);g.stroke();}}
     else if(ready(im)){
      const width=Math.min(base*2.1*growth,height*im.naturalWidth/im.naturalHeight);
      if(id==='ice')stream(g,im,width,height,t*.7,width*.035,tip.bend);
      else if(id==='galaxy'){g.translate(0,-height*.57);g.rotate(t*.45);g.drawImage(im,-width/2,-height*.43,width,height*.86);g.rotate(-t*.45);g.translate(0,height*.57);}
      else stream(g,im,width,height,t*(id==='fire'?5:3),width*.21,tip.bend);
     }
     g.globalCompositeOperation='lighter';for(let k=0;k<3;k++){const u=(t*.8+k/3)%1;glow(g,Math.sin(t*2+k)*base*.23*u,-height*u,Math.max(1,base*.045),col,Math.sin(Math.PI*u)*.85);}
    }else{
     g.translate(0,-height*.47);
     if(id==='lights')glow(g,0,0,height*.55,palette[i],.85);
     else if(id==='stars')star(g,height*.49,palette[i],t);
     else if(id==='gems')gem(g,height*.48,palette[i]);
     else if(ready(im)){g.globalCompositeOperation='source-over';g.globalAlpha=.94;const w=height*im.naturalWidth/im.naturalHeight*(id==='crystal-butterfly'?.72+.28*Math.cos(t*5)**2:1);g.drawImage(im,-w/2,-height/2,w,height);}
     g.globalCompositeOperation='lighter';glow(g,Math.sin(t*2)*height*.4,-height*.3,height*.09,'#ffffff',.7);
    }g.restore();
   }
  }
 }
 function draw(g,id,now,tip,angle,scale,seed){
 hands=[{now,seed,tips:[{...tip,angle,valid:true,extended:true,start:now-950,motion:.25,bend:Math.sin(now*.002+seed)*.25}]}];
 drawFingers(g,id,now,scale);
 }
 return {draw};
})();
