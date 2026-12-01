'use strict';
// Full-body rig: screen-space landmarks, not pre-scripted dance animations.
const DanceRig=(()=>{
 const mix=(a,b,k)=>a+(b-a)*k, mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const joints=[0,7,8,11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32];
 const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&(p.visibility??1)>=.32&&(p.presence??1)>=.25;
 function project(p,w,h){const s=Math.min(600/w,600/h);return {x:320+(0.5-p.x)*w*s,y:320+(p.y-.5)*h*s,visibility:p.visibility??1,presence:p.presence??1};}
 function projectPose(lm,w,h){return lm.map(p=>project(p,w,h));}
 function center(p){return mid(p[23],p[24]);}
 function usable(p){return p.length>=33&&[11,12,23,24].every(i=>valid(p[i]))&&dist(p[11],p[12])>5;}
 function update(old,obs){return obs.map((p,i)=>{const q=old?.[i];if(!valid(p)&&valid(q))return {...q,visibility:p.visibility,presence:p.presence};if(!q||!valid(q))return {...p};return {...p,x:mix(q.x,p.x,.65),y:mix(q.y,p.y,.65)};});}
 function ellipse(c,x,y,rx,ry,fill,stroke,width=2){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
 function line(c,a,b,width,color){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.stroke();}
 const palettes={unicorn:['#fff1fc','#c69ce1','#8656a9','#d9a5f5'],dino:['#70ce88','#d8f5a6','#2f805e','#ffd47d'],robot:['#76c7f1','#d5f3ff','#31577d','#ffce78'],fairy:['#bc82e6','#ffe0ef','#8e4aa7','#b4efff'],lion:['#e7a252','#ffe2a1','#99532e','#fbd378'],alien:['#94dda0','#e2f9b9','#397f73','#88d5ed'],dragon:['#ef9870','#ffe2aa','#a24f57','#b890e5'],octopus:['#b58be9','#ebcaff','#694ca4','#edb3ed'],penguin:['#405976','#fff7e7','#223b57','#ffb34c'],pirate:['#48618d','#f9e2bd','#343b60','#ffd76b'],wizard:['#7653c5','#ece0ff','#48328c','#ffd76b']};
 function limb(c,a,b,d,width,p,kind,foot=false){if(!valid(a)||!valid(b)||!valid(d))return;const [base,light,dark,accent]=p;for(const [col,w] of [[dark,width+2],[base,width],[light,width*.32]]){line(c,a,b,w,col);line(c,b,d,w*.88,col);}if(kind==='robot')ellipse(c,b.x,b.y,width*.51,width*.51,accent,dark,1.4);c.save();c.translate(d.x,d.y);c.rotate(Math.atan2(d.y-b.y,d.x-b.x)-Math.PI/2);const end=kind==='unicorn'||kind==='penguin'||kind==='robot'||foot?accent:light;ellipse(c,0,width*.13,width*.58,width*(foot?.58:.68),end,dark,1.6);if(kind==='octopus')ellipse(c,0,width*.2,width*.25,width*.25,accent);c.restore();}
 function star(c,x,y,r,col){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,z=i%2?r*.44:r;c.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z);}c.closePath();c.fillStyle=col;c.fill();}
 function render(c,kind,p,face,mouth,drawHead){if(!usable(p))return false;const pal=palettes[kind]||palettes.robot,[base,light,dark,accent]=pal;const s=mid(p[11],p[12]),h=mid(p[23],p[24]),torso=Math.max(12,dist(s,h)),shoulder=Math.max(10,dist(p[11],p[12])),width=Math.max(shoulder*.32,torso*.19),angle=Math.atan2(h.y-s.y,h.x-s.x)-Math.PI/2;
  // All joints follow the real video coordinates, including vertical translation for jumps.
  if(valid(p[27])&&valid(p[28])){let f=mid(p[27],p[28]);ellipse(c,f.x,f.y+width*.6,shoulder*.72,width*.24,'#130e3040');}
  if(['fairy','dragon'].includes(kind)){c.save();c.translate(s.x,s.y);c.rotate(angle);for(const sign of [-1,1]){c.save();c.scale(sign,1);c.rotate(.12);ellipse(c,shoulder*.76,torso*.25,shoulder*.60,torso*.43,accent,dark,2);ellipse(c,shoulder*.60,torso*.67,shoulder*.42,torso*.28,accent,dark,1.5);c.restore();}c.restore();}
  if(['dino','dragon','lion','unicorn'].includes(kind)){c.beginPath();c.moveTo(h.x,h.y);c.quadraticCurveTo(h.x+shoulder*1.1,h.y+torso*.48,h.x+shoulder*1.3,h.y-torso*.25);c.strokeStyle=dark;c.lineWidth=width*.65+2;c.lineCap='round';c.stroke();c.strokeStyle=kind==='unicorn'?accent:base;c.lineWidth=width*.65;c.stroke();}
  limb(c,p[23],p[25],p[27],width*.94,pal,kind,true);limb(c,p[24],p[26],p[28],width*.94,pal,kind,true);
  limb(c,p[11],p[13],p[15],width*.72,pal,kind);limb(c,p[12],p[14],p[16],width*.72,pal,kind);
  c.save();c.translate(s.x,s.y);c.rotate(angle);let bw=shoulder*.55;
  if(kind==='robot'){c.beginPath();c.roundRect(-bw,-torso*.12,2*bw,torso*1.2,Math.max(3,bw*.23));c.fillStyle=base;c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke();ellipse(c,0,torso*.4,bw*.55,torso*.21,light,dark);for(let j=-1;j<=1;j++)ellipse(c,j*bw*.28,torso*.44,bw*.09,bw*.09,accent);}
  else if(kind==='fairy'||kind==='wizard'){ellipse(c,0,torso*.32,bw*.77,torso*.47,base,dark);c.beginPath();c.moveTo(-bw*.45,torso*.38);c.lineTo(-bw*1.15,torso*1.04);c.quadraticCurveTo(0,torso*1.24,bw*1.15,torso*1.04);c.lineTo(bw*.45,torso*.38);c.closePath();c.fillStyle=base;c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke();star(c,0,torso*.25,bw*.35,'#ffe58c');}
  else {ellipse(c,0,torso*.48,bw,torso*.65,base,dark,2);ellipse(c,0,torso*.53,bw*.67,torso*.44,light);if(kind==='pirate'){line(c,{x:-bw*.65,y:torso*.75},{x:bw*.65,y:torso*.75},width*.32,dark);ellipse(c,0,torso*.75,width*.26,width*.22,accent,dark,1);}if(kind==='unicorn'||kind==='alien')star(c,0,torso*.40,bw*.40,accent);if(kind==='octopus'){for(let j=0;j<4;j++){const x=(j-1.5)*bw*.58;c.beginPath();c.moveTo(x,torso*.77);c.quadraticCurveTo(x*1.6,torso*1.19,x*1.9,torso*.95);c.lineWidth=width*.46;c.strokeStyle=base;c.stroke();}}}c.restore();
  const nose=valid(p[0])?p[0]:{x:s.x,y:s.y-torso*.35};const headSize=Math.max(34,Math.min(180,Math.max(shoulder*1.20,torso*.67)));const headCenter={x:nose.x,y:nose.y-headSize*.10};
  line(c,s,{x:headCenter.x,y:headCenter.y+headSize*.30},width*.77,dark);line(c,s,{x:headCenter.x,y:headCenter.y+headSize*.30},width*.68,base);
  c.save();c.translate(headCenter.x,headCenter.y);c.rotate(face.roll||0);drawHead(kind,mouth,face,headSize);c.restore();return true;
 }
 function demo(){let p=Array.from({length:33},()=>({x:320,y:280,visibility:0}));for(const [i,x,y] of [[0,320,153],[7,285,145],[8,355,145],[11,258,225],[12,382,225],[13,220,290],[14,420,290],[15,215,360],[16,425,360],[23,282,385],[24,358,385],[25,280,460],[26,360,460],[27,274,535],[28,366,535]])p[i]={x,y,visibility:1};return p;}
 return {projectPose,center,usable,update,render,demo,valid,joints};
})();
