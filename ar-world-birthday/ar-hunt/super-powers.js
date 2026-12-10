/* Hand-anchored cinematic effects. Transparent art, animated deformation and particles.
   No accumulated drawing: each frame is composited straight into the camera canvas. */
window.ARPower=(()=>{
 const items=[['fire','🔥','Fire'],['ice','❄️','Ice'],['lightning','⚡','Lightning'],['rainbow','🌈','Rainbow'],['galaxy','🌌','Galaxy'],['nature','🌿','Nature'],['water','💧','Water']];
 const colors={fire:['#ffb242','#ff6418','#fff2b1'],ice:['#9bdfff','#4ca9ff','#f2ffff'],lightning:['#a9bdff','#735dff','#ffffff'],rainbow:['#ff68bd','#ffb94f','#75efab','#67d4ff','#ba8bff'],galaxy:['#a280ff','#ed69ff','#77cfff'],nature:['#a9ef74','#48d67a','#fff5ca'],water:['#62deff','#279aff','#e8ffff']};
 const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=x=>x*x*(3-2*x);
 const art={};
 for(const id of [...items.map(x=>x[0]),'spark']){const im=new Image();im.src='assets/powers/'+id+'.webp';art[id]=im;}
 let hands=[],serial=0;
 function reset(){hands=[];}
 function update(landmarks,point,now){
  const old=hands.slice(),next=[];
  for(const lm of landmarks||[]){
   if(lm.length<21)continue;
   const p=[0,5,9,13,17].map(i=>point(lm[i])),x=(p[1].x+p[2].x+p[3].x+p[4].x)*.16+p[0].x*.36,y=(p[1].y+p[2].y+p[3].y+p[4].y)*.16+p[0].y*.36;
   const w=Math.max(8,Math.hypot(p[1].x-p[4].x,p[1].y-p[4].y),Math.hypot(p[2].x-p[0].x,p[2].y-p[0].y)*.8);
   if(!Number.isFinite(x+y+w))continue;
   const extended=[[5,6,8],[9,10,12],[13,14,16],[17,18,20]].filter(([b,j,t])=>{const a=point(lm[b]),q=point(lm[j]),z=point(lm[t]);return Math.hypot(z.x-a.x,z.y-a.y)>Math.hypot(q.x-a.x,q.y-a.y)*1.45;}).length;
   const open=extended>=2;
   let best=-1,d=w*3;old.forEach((h,i)=>{const z=Math.hypot(x-h.x,y-h.y);if(z<d){d=z;best=i;}});
   const prev=best>=0?old.splice(best,1)[0]:null,k=.76;
   next.push({x:prev?prev.x+(x-prev.x)*k:x,y:prev?prev.y+(y-prev.y)*k:y,w:prev?prev.w+(w-prev.w)*.6:w,open,charge:prev?.charge||0,clock:prev?.clock||now,now,seed:prev?.seed??++serial});
  }
  hands=next;
 }
 function glow(g,x,y,r,color,alpha){if(r<.5)return;const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,'#fff');grad.addColorStop(.14,color);grad.addColorStop(.45,color+'66');grad.addColorStop(1,color+'00');g.globalAlpha=alpha;g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);}
 function ready(im){return im?.complete&&im.naturalWidth>0;}
 // Horizontal strips share the same base, but travel in a wave toward the tip.
 // This produces flowing flames, ribbons and water rather than a rigid scaling animation.
 function warped(g,im,w,h,t,amp,speed){const n=26,sw=im.naturalWidth,sh=im.naturalHeight;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,u=1-(a+b)*.5,dx=Math.sin(t*speed-u*7)*amp*u*u+Math.sin(t*speed*.53-u*13)*amp*.35*u;g.drawImage(im,0,sh*a,sw,sh*(b-a),-w/2+dx,-h+h*a,w,h*(b-a)+.7);}}
 function particle(g,x,y,r,col,alpha,star){if(star&&ready(art.spark)){g.globalAlpha=alpha;g.drawImage(art.spark,x-r,y-r,r*2,r*2);}else glow(g,x,y,r,col,alpha);}
 function draw(g,id,now){if(!colors[id])return;const p=colors[id],im=art[id];
  for(const hand of hands){if(now-hand.now>220)continue;
   const dt=clamp(now-hand.clock,0,85);hand.clock=now;hand.charge=clamp(hand.charge+dt*(hand.open?1/2100:-1/420),0,1);const q=ease(hand.charge);
   if(hand.charge<=.002)continue;
   const s=now/1000+hand.seed*.71,base=clamp(hand.w,14,Math.min(g.canvas.width,g.canvas.height)*.30);
   const height=Math.min(g.canvas.height*.62,base*(.18+q*3.45)),fade=clamp(hand.charge*7,0,1);
   const width=ready(im)?height*im.naturalWidth/im.naturalHeight:height*.65;
   g.save();g.translate(hand.x,hand.y);g.lineCap='round';g.lineJoin='round';
   g.globalCompositeOperation='lighter';glow(g,0,0,Math.max(3,base*(.13+q*.61)),p[0],fade*.58);
   g.globalCompositeOperation='source-over';g.globalAlpha=fade;
   if(ready(im)){
    if(id==='fire'||id==='water'||id==='rainbow'||id==='nature'){
     const amp=width*(id==='fire'?.12:id==='water'?.08:.045);warped(g,im,width,height,s,amp,id==='fire'?5.6:2.8);
    }else if(id==='ice'){
     // A cluster grows upward from the palm; its crystal facets remain crisp.
     g.drawImage(im,-width/2,-height,width,height);
     g.save();g.globalCompositeOperation='screen';const shimmer=(Math.sin(s*2.4)+1)/2;glow(g,width*.12,-height*.64,height*.10,'#b7edff',shimmer*.44*fade);g.restore();
    }else if(id==='galaxy'){
     g.save();g.translate(0,-height*.48);g.rotate(Math.sin(s*.55)*.16);g.drawImage(im,-width/2,-height*.52,width,height);g.restore();
    }else{
     warped(g,im,width,height,s,width*.025,7);
    }
   }else{g.globalCompositeOperation='lighter';glow(g,0,-height*.4,height*.42,p[0],fade*.8);}
   g.globalCompositeOperation='lighter';
   const count=8+Math.floor(q*15);
   for(let i=0;i<count;i++){
    const u=(s*(.45+(i%4)*.13)+i*.6180339)%1,a=i*2.399+s*(id==='galaxy'?1.9:1.1),env=Math.sin(Math.PI*u);
    const x=Math.sin(a+u*3)*width*(.20+u*.44),y=-height*(.08+u*.96);
    const r=Math.max(1.2,base*(.026+(i%3)*.015))*(.55+q);
    particle(g,x,y,r,p[i%p.length],fade*env*.85,id==='rainbow'||id==='galaxy'||id==='nature');
   }
   // Animated, thin branching arcs travel upward over the detailed lightning sprite.
   if(id==='lightning'&&q>.12){for(let j=0;j<3;j++){g.globalAlpha=fade*.68;g.strokeStyle=p[j];g.lineWidth=Math.max(.7,base*.018);g.beginPath();g.moveTo(0,0);for(let i=1;i<=7;i++)g.lineTo(Math.sin(i*2.8+j+s*7)*width*.28*i/7,-height*i/7);g.stroke();}}
   g.restore();
  }
 }
 return {items,update,draw,reset,get visible(){return hands.length>0;}};
})();
