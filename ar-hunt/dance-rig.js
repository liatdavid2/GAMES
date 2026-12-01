'use strict';
// Original articulated 2D characters. Coordinates come from the live pose, never a canned dance.
const DanceRig=(()=>{
 const mix=(a,b,k)=>a+(b-a)*k, mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const joints=[0,7,8,11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32];
 const valid=p=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&(p.visibility??1)>=.32&&(p.presence??1)>=.25&&!p.held;
 function project(p,w,h){const s=Math.min(600/w,600/h);return {x:320+(.5-p.x)*w*s,y:320+(p.y-.5)*h*s,z:-(p.z||0)*w*s*.50,visibility:p.visibility??1,presence:p.presence??1,inFrame:p.x>.025&&p.x<.975&&p.y>.025&&p.y<.975};}
 function projectPose(lm,w,h){return lm.map(p=>project(p,w,h));}
 function center(p){return [23,24].every(i=>visible(p[i]))?mid(p[23],p[24]):mid(p[11],p[12]);}
 const visible=p=>valid(p)&&p.inFrame!==false;
 function usable(p){return p.length>=33&&[11,12].every(i=>visible(p[i]))&&dist(p[11],p[12])>5;}
 function leg(p,side){return (side===0?[23,25,27]:[24,26,28]).every(i=>visible(p[i]));}
 function arm(p,side){return (side===0?[11,13,15]:[12,14,16]).every(i=>visible(p[i]));}
 function prepare(raw){let q=raw.map(x=>({...x})),s=mid(q[11],q[12]),w=dist(q[11],q[12]);if(![23,24].every(i=>visible(q[i]))){let dx=q[12].x-q[11].x,dy=q[12].y-q[11].y,sign=dx>=0?1:-1;let h={x:s.x-dy*sign*1.05,y:s.y+Math.abs(dx)*1.05};q[23]={x:h.x-dx*.34,y:h.y-dy*.34,visibility:1,synthetic:true};q[24]={x:h.x+dx*.34,y:h.y+dy*.34,visibility:1,synthetic:true};}if(!visible(q[0]))q[0]={x:s.x,y:s.y-w*.66,visibility:1,synthetic:true};return q;}
 function update(old,obs,dt=66){let delta=old?{x:center(obs).x-center(old).x,y:center(obs).y-center(old).y}:{x:0,y:0};const result=obs.map((p,i)=>{const q=old?.[i],isArm=[13,14,15,16].includes(i),isLeg=[23,24,25,26,27,28].includes(i),isHip=[23,24].includes(i),isKnee=[25,26].includes(i),isAnkle=[27,28].includes(i);
   if((isArm||isLeg)&&!visible(p)){
     // Retain each limb joint indefinitely while the same body is tracked.
     if(q&&(visible(q)||q.held)){return {...q,held:true,inFrame:false,age:(q.age||0)+dt};}
     return {...p,held:false};
   }
   if(!valid(p)){let age=(q?.age||0)+dt;if(q&&(valid(q)||q.held)&&age<420)return {...q,x:q.x+delta.x,y:q.y+delta.y,age,held:true,inFrame:false};return {...p,age,held:false};}
   if(!q||(!valid(q)&&!q.held))return {...p,age:0,held:false};
   let d=dist(q,p),k=clamp(.65+d/40,.65,.96),freeze=.85;
   if(isHip){k=clamp(.82+d/24,.82,.992);freeze=.35;}
   else if(isKnee){k=clamp(.84+d/22,.84,.993);freeze=.45;}
   else if(isAnkle){k=clamp(.86+d/20,.86,.995);freeze=.55;}
   else if(isLeg){k=clamp(.82+d/24,.82,.993);freeze=.45;}
   else if(isArm){freeze=.95;}
   if((isArm||isLeg)&&d<freeze)return {...p,x:q.x,y:q.y,z:q.z??p.z,age:0,held:false};
   return {...p,x:mix(q.x,p.x,k),y:mix(q.y,p.y,k),z:mix(q.z||0,p.z||0,k),age:0,held:false};});
  for(const i of [13,14,15,16])if(result[i].held&&old?.[i]){const si=(i===13||i===15)?11:12;result[i].x=old[i].x+result[si].x-old[si].x;result[i].y=old[i].y+result[si].y-old[si].y;}
  for(const i of [23,24,25,26,27,28])if(result[i]?.held&&old?.[i]){let si=i<25?(i===23?11:12):i<27?(i===25?23:24):(i===27?25:26);if(result[si]&&old[si]){result[i].x=old[i].x+result[si].x-old[si].x;result[i].y=old[i].y+result[si].y-old[si].y;}}
  return result;}
 function geometry(p){let s=mid(p[11],p[12]),h=mid(p[23],p[24]),t=Math.max(12,dist(s,h)),w=Math.max(10,dist(p[11],p[12]));return {s,h,t,w,head:Math.max(26,Math.max(w*1.43,t*.86)),angle:Math.atan2(h.y-s.y,h.x-s.x)-Math.PI/2};}
 function armGeometry(p,side){let {t,w}=geometry(p),shoulder=p[11+side],other=p[12-side],sign=Math.sign(shoulder.x-other.x)||(side===0?-1:1),usableJoint=v=>v&&(visible(v)||v.held)&&Number.isFinite(v.x)&&Number.isFinite(v.y),e=p[13+side],r=p[15+side];let upper=usableJoint(e)?e:{x:shoulder.x+sign*w*.38,y:shoulder.y+t*.30};let lower=usableJoint(r)?r:{x:upper.x+sign*w*.18,y:upper.y+t*.28};return {shoulder,upper,lower};}
 function bounds(raw){let p=prepare(raw),{s,h,t,w,head}=geometry(p),nose=p[0];let a=[s,h,...[11,12,23,24,25,26,27,28].filter(i=>visible(raw[i])).map(i=>raw[i]),...Object.values(armGeometry(p,0)),...Object.values(armGeometry(p,1))];return {minX:Math.min(...a.map(v=>v.x-w*.55),nose.x-head*.72,h.x-w*1.6),maxX:Math.max(...a.map(v=>v.x+w*.55),nose.x+head*.72,h.x+w*1.8),minY:Math.min(...a.map(v=>v.y-w*.5),nose.y-head*.9),maxY:Math.max(...a.map(v=>v.y+w*.48),h.y+t*.35)};}
 const palettes={unicorn:['#f1d6ef','#fffafa','#ab79b5','#d18ce8','#f0bd67'],dino:['#8bca2b','#e4fb9b','#508c22','#ffd277','#f6e7a4'],robot:['#4e9dd4','#d9f7ff','#34577e','#ffbe63','#98e9ff'],fairy:['#a96ad6','#ffdeee','#784291','#b4efff','#ffdf91'],lion:['#d79143','#ffe1a1','#93512e','#c96a44','#f9cc6d'],alien:['#91ca36','#e3ffa1','#4a932c','#88d5ed','#c9ff81'],dragon:['#a861e4','#e5b4ff','#7739a6','#ae89e5','#ffce75'],octopus:['#e04eb6','#ffb4e4','#9e2885','#f2a9d7','#dcd1ff'],penguin:['#384c6b','#fff8e9','#1f324e','#ffb34c','#e0f0ff'],pirate:['#3d5785','#f9e2bd','#303b60','#e7b359','#c54b62'],wizard:['#6547b9','#ece0ff','#412d83','#ffd76b','#ab8ef3']};
 function oval(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);}
 function fill(c,color,stroke,width=1){c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
 function ellipse(c,x,y,rx,ry,color,stroke,width=1){oval(c,x,y,rx,ry);fill(c,color,stroke,width);}
 function grad(c,x,y,rx,ry,light,base,dark){let g=c.createRadialGradient(x-rx*.32,y-ry*.38,0,x,y,Math.max(rx,ry)*1.25);g.addColorStop(0,light);g.addColorStop(.58,base);g.addColorStop(1,dark);return g;}
 function jewel(c,x,y,r,color='#f6a9ff'){ellipse(c,x,y,r,r,grad(c,x,y,r,r,'#fff',color,'#9c4caa'),'#fff0a9',r*.12);ellipse(c,x-r*.26,y-r*.28,r*.17,r*.1,'#fff');}
 function star(c,x,y,r,col){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,z=i%2?r*.43:r;c.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z);}c.closePath();fill(c,col);}
 function curve(c,a,b,d,width,color){c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(b.x,b.y,d.x,d.y);c.lineWidth=width;c.lineCap='round';c.strokeStyle=color;c.stroke();}
 function segment(c,a,b,r1,r2,p){const length=Math.max(.5,dist(a,b));c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x)-Math.PI/2);let g=c.createLinearGradient(-Math.max(r1,r2),0,Math.max(r1,r2),0);g.addColorStop(0,p[2]);g.addColorStop(.23,p[0]);g.addColorStop(.48,p[1]);g.addColorStop(.72,p[0]);g.addColorStop(1,p[2]);c.beginPath();c.moveTo(-r1,0);c.bezierCurveTo(-r1,-r1*.78,r1,-r1*.78,r1,0);c.quadraticCurveTo(r1*.95,length*.52,r2,length);c.bezierCurveTo(r2,length+r2*.9,-r2,length+r2*.9,-r2,length);c.quadraticCurveTo(-r1*.95,length*.52,-r1,0);c.closePath();fill(c,g,p[2],Math.max(.55,r1*.065));c.restore();}
 function limb(c,a,b,d,width,p,kind,foot=false,toe){const r=width*.5;segment(c,a,b,r,r*.82,p);segment(c,b,d,r*.85,r*.66,p);if(kind!=='robot'){ellipse(c,b.x,b.y,r*.78,r*.78,grad(c,b.x,b.y,r*.78,r*.78,p[1],p[0],p[2]));}if(kind==='robot'){ellipse(c,b.x,b.y,r*.89,r*.89,grad(c,b.x,b.y,r,r,p[1],p[3],p[2]),p[2],1);ellipse(c,b.x,b.y,r*.36,r*.36,p[2]);}c.save();c.translate(d.x,d.y);let angle=Math.atan2(d.y-b.y,d.x-b.x)-Math.PI/2;if(foot&&toe&&valid(toe)&&dist(toe,d)>2)angle=clamp(Math.atan2(toe.y-d.y,toe.x-d.x)-Math.PI/2,-1.35,1.35);c.rotate(angle);let end=['unicorn','penguin','robot','pirate','wizard'].includes(kind)?p[3]:p[0];if(!foot&&typeof CinemaRig!=='undefined'&&CinemaRig.hand(c,kind,r*1.05,1,true)){c.restore();return;}if(kind==='unicorn'){c.beginPath();c.roundRect(-r*.94,-r*.4,r*1.88,r*1.55,r*.33);fill(c,grad(c,0,0,r,r,'#fff0ff',end,'#8d4ea2'),p[2],r*.08);ellipse(c,0,-r*.29,r*.90,r*.16,p[4]);star(c,0,r*.29,r*.32,'#fff1b6');}
 else if(foot){ellipse(c,0,r*.25,r*1.13,r*.86,grad(c,0,0,r,r,p[1],end,p[2]),p[2],r*.08);ellipse(c,-r*.2,0,r*.38,r*.16,'#ffffff45');}
 else{ellipse(c,0,r*.22,r*.87,r*1.03,grad(c,0,0,r,r,p[1],end,p[2]),p[2],r*.08);if(kind==='lion'||kind==='dino'||kind==='dragon')for(let i=-1;i<=1;i++)ellipse(c,i*r*.36,r*.75,r*.17,r*.12,p[1]);if(kind==='octopus')for(let i=0;i<2;i++)ellipse(c,0,r*(.15+i*.49),r*.23,r*.15,p[3]);}c.restore();}
 function wings(c,kind,w,t,p){for(let sign of [-1,1]){c.save();c.scale(sign,1);c.beginPath();c.moveTo(w*.27,t*.43);c.bezierCurveTo(w*.52,-t*.57,w*1.68,-t*.45,w*1.22,t*.28);c.bezierCurveTo(w*1.60,t*.90,w*.76,t*.98,w*.27,t*.54);c.closePath();fill(c,grad(c,w*.8,t*.2,w*.7,t*.5,'#f6fdff',p[3],p[2]),p[2],1.5);for(let k=0;k<3;k++)curve(c,{x:w*.3,y:t*.47},{x:w*.66,y:t*.03+k*t*.18},{x:w*(1.19-k*.08),y:t*(-.12+k*.34)},1.6,'#ffffffa0');c.restore();}}
 function tail(c,kind,h,w,t,p){let a={x:h.x+w*.18,y:h.y},b={x:h.x+w*1.40,y:h.y+t*.57},d={x:h.x+w*1.42,y:h.y-t*.24};if(kind==='unicorn'){for(let i=0;i<5;i++){let off=(i-2)*w*.065;curve(c,{x:a.x,y:a.y+off},{x:b.x+off,y:b.y+off},{x:d.x+off,y:d.y},w*.15,['#e875bb','#ffc87e','#a6e6c3','#76c7ed','#ad7ae4'][i]);}star(c,d.x+w*.12,d.y-w*.12,w*.09,'#fff1a3');}else{curve(c,a,b,d,w*.30,p[2]);curve(c,a,b,d,w*.25,p[0]);curve(c,a,b,d,w*.07,p[1]);if(kind==='lion')ellipse(c,d.x,d.y,w*.18,w*.23,p[3],p[2]);if(kind==='dragon')star(c,d.x,d.y,w*.23,p[4]);}}
 function render(c,kind,raw,face,mouth,drawHead){if(!usable(raw))return false;const p=prepare(raw),d=designs[kind],pal=palettes[kind]||[d.base,d.light,d.dark,d.base,"#fbd5a0"],[base,light,dark,accent,gold]=pal,{s,h,t,w,head,angle}=geometry(p);let width=Math.max(w*.36,t*.21),bw=w*.59;const legs=[leg(raw,0),leg(raw,1)];if(legs.every(Boolean)){const f=mid(p[27],p[28]);ellipse(c,f.x,f.y+width*.62,w*.82,width*.22,'#100b2c55');}
 if(['fairy','dragon'].includes(kind)){c.save();c.translate(s.x,s.y);c.rotate(angle);wings(c,kind,w,t,pal);c.restore();}if(legs.every(Boolean)&&['dino','dragon','lion','unicorn'].includes(kind))tail(c,kind,h,w,t,pal);if(kind==='octopus'&&legs.every(Boolean)){for(let sign of [-1,1])for(let k=1;k<=2;k++){const a={x:h.x+sign*w*.25,y:h.y-t*.1},b={x:h.x+sign*w*(.45+k*.25),y:h.y+t*.40},d={x:h.x+sign*w*(.55+k*.28),y:h.y+t*(.30-k*.09)};curve(c,a,b,d,width*.62,dark);curve(c,a,b,d,width*.52,base);curve(c,a,b,d,width*.14,light);}}
 if(legs[0])limb(c,p[23],p[25],p[27],width*1.08,pal,kind,true,p[31]);if(legs[1])limb(c,p[24],p[26],p[28],width*1.08,pal,kind,true,p[32]);
 const nose=p[0],hc={x:nose.x,y:nose.y-head*.13};segment(c,s,{x:hc.x,y:hc.y+head*.28},width*.56,width*.47,pal);
 // Torso contour and costume, designed independently for each species.
 c.save();c.translate(s.x,s.y);c.rotate(angle);let torsoGradient=grad(c,0,t*.43,bw,t*.72,light,base,dark);
 if(kind==='robot'){c.beginPath();c.roundRect(-bw,-t*.10,bw*2,t*1.19,bw*.30);fill(c,torsoGradient,dark,1.6);c.beginPath();c.roundRect(-bw*.72,t*.16,bw*1.44,t*.57,bw*.19);fill(c,'#243f68',light,1.5);ellipse(c,0,t*.37,bw*.40,bw*.40,grad(c,0,t*.37,bw*.4,bw*.4,'#fff7c7',accent,'#d4773a'));for(let i=-1;i<=1;i++)ellipse(c,i*bw*.33,t*.86,bw*.09,bw*.09,gold);}
 else{c.beginPath();c.moveTo(-bw*.55,-t*.12);c.bezierCurveTo(-bw*1.05,-t*.07,-bw*1.08,t*.32,-bw*.84,t*.65);c.bezierCurveTo(-bw*.70,t*1.26,bw*.70,t*1.26,bw*.84,t*.65);c.bezierCurveTo(bw*1.08,t*.32,bw*1.05,-t*.07,bw*.55,-t*.12);c.quadraticCurveTo(0,-t*.24,-bw*.55,-t*.12);c.closePath();fill(c,torsoGradient,dark,Math.max(.8,w*.012));
 if(['fairy','wizard'].includes(kind)){c.beginPath();c.moveTo(-bw*.48,t*.35);c.quadraticCurveTo(-bw*.88,t*.72,-bw*1.16,t*1.06);c.quadraticCurveTo(0,t*1.28,bw*1.16,t*1.06);c.quadraticCurveTo(bw*.88,t*.72,bw*.48,t*.35);c.closePath();fill(c,grad(c,0,t*.76,bw,t*.5,gold,base,dark),dark,1.4);for(let i=-2;i<=2;i++)curve(c,{x:i*bw*.16,y:t*.49},{x:i*bw*.32,y:t*.83},{x:i*bw*.45,y:t*1.05},1.5,'#ffffff42');jewel(c,0,t*.34,bw*.20,gold);star(c,0,t*.78,bw*.28,gold);}
 else{ellipse(c,0,t*.48,bw*.72,t*.48,grad(c,0,t*.40,bw*.72,t*.48,'#fffdf9',light,base));if(kind==='unicorn'){curve(c,{x:-bw*.63,y:t*.08},{x:0,y:t*.27},{x:bw*.63,y:t*.08},w*.055,gold);jewel(c,0,t*.20,bw*.22,'#e871ca');star(c,0,t*.64,bw*.27,'#f3be70');}if(kind==='pirate'){for(let i=0;i<3;i++)curve(c,{x:-bw*.60,y:t*(.28+i*.17)},{x:0,y:t*(.34+i*.17)},{x:bw*.60,y:t*(.28+i*.17)},w*.055,pal[4]);curve(c,{x:-bw*.72,y:t*.78},{x:0,y:t*.84},{x:bw*.72,y:t*.78},w*.16,dark);jewel(c,0,t*.82,bw*.17,gold);}if(kind==='alien'){ellipse(c,0,t*.4,bw*.29,bw*.29,dark);star(c,0,t*.4,bw*.25,gold);}if(kind==='dragon'||kind==='dino'){for(let k=0;k<3;k++)curve(c,{x:-bw*.53,y:t*(.38+k*.19)},{x:0,y:t*(.44+k*.19)},{x:bw*.53,y:t*(.38+k*.19)},1.8,'#97675540');}if(kind==='octopus'){for(let k=-2;k<=2;k++)ellipse(c,k*bw*.25,t*.76,bw*.09,bw*.07,accent);}}
 }if(typeof CinemaRig!=='undefined')CinemaRig.torso(c,kind,w,t);c.restore();
 // Arms in front of torso, so crossed-arm dancing also reads naturally.
 let leftArm=armGeometry(p,0),rightArm=armGeometry(p,1);limb(c,leftArm.shoulder,leftArm.upper,leftArm.lower,width*.91,pal,kind);limb(c,rightArm.shoulder,rightArm.upper,rightArm.lower,width*.91,pal,kind);
 c.save();c.translate(hc.x,hc.y);c.rotate(face.roll||0);drawHead(kind,mouth,face,head);c.restore();return true;}
 function demo(){let p=Array.from({length:33},()=>({x:320,y:280,visibility:0}));for(const [i,x,y] of [[0,320,143],[7,285,145],[8,355,145],[11,258,225],[12,382,225],[13,210,285],[14,430,282],[15,189,210],[16,452,200],[23,282,385],[24,358,385],[25,270,460],[26,374,444],[27,266,535],[28,414,500]])p[i]={x,y,visibility:1,inFrame:true};return p;}
 const full=p=>[0,11,12,13,14,15,16,23,24,25,26,27,28].every(i=>valid(p[i])&&p[i].inFrame!==false);
 return {projectPose,center,usable,update,render,demo,valid,visible,leg,arm,joints,bounds,full};
})();
