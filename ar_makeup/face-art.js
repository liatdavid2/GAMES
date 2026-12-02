'use strict';
/* Original vector face-art. Local feature coordinates are recalculated for each face frame. */
const FaceArt=(()=>{
 const styles=[['bunny','ארנבת נוצצת'],['leopard','נמרה זהובה'],['cat','חתולה'],['butterfly','פרפר פיות'],['floral','פרחים'],['stars','כוכבים ויהלומים'],['heart','לבבות'],['ice','מלכת הקרח']];
 const pi=Math.PI, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const random=i=>{const n=Math.sin(i*127.1+73.9)*43758.5453;return n-Math.floor(n);};
 function tint(hex,t){const n=parseInt(hex.slice(1),16);return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.round(v+(t>=0?255-v:v)*t).toString(16).padStart(2,'0')).join('');}
 function shape(c,color,build,bounds,seed,glitter=true){c.beginPath();build(c);c.fillStyle=color;c.fill();if(!glitter)return;c.save();c.clip();const [x,y,w,h]=bounds;const count=clamp(Math.round(w*h*170),30,330);for(let i=0;i<count;i++){const a=seed*819+i*7,xx=x+random(a)*w,yy=y+random(a+1)*h,r=.008+random(a+2)*.014;c.fillStyle=i%5===0?'#fff9e5':i%3===0?tint(color,.66):tint(color,-.3);const old=c.globalAlpha;c.globalAlpha=old*(.28+random(a+3)*.62);c.save();c.translate(xx,yy);c.rotate(random(a+4)*pi);c.fillRect(-r,-r*.55,2*r,1.1*r);c.restore();c.globalAlpha=old;}c.restore();}
 function leaf(c,x,y,w,h,col,seed){shape(c,col,k=>{k.moveTo(x,y);k.bezierCurveTo(x+w*.22,y-h,x+w*.78,y-h,x+w,y);k.bezierCurveTo(x+w*.65,y-h*.18,x+w*.30,y+h*.36,x,y);k.closePath();},[x,y-h,w,h*1.4],seed);}
 function star(c,x,y,r,col,seed){shape(c,col,k=>{for(let j=0;j<10;j++){const a=-pi/2+j*pi/5,rr=r*(j%2?.39:1);const xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr;j?k.lineTo(xx,yy):k.moveTo(xx,yy);}k.closePath();},[x-r,y-r,r*2,r*2],seed);}
 function gem(c,x,y,r){const g=c.createRadialGradient(x-r*.25,y-r*.3,r*.05,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.25,'#f9f4ed');g.addColorStop(.62,'#b3c0ca');g.addColorStop(.85,'#e9e6df');g.addColorStop(1,'#737883');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x-r*.25,y-r*.3,r*.22,0,2*pi);c.fill();}
 function spot(c,x,y,r,col,seed){const build=k=>{for(let j=0;j<9;j++){const a=j*2*pi/9,rr=r*(.72+random(seed*13+j)*.43);const xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr*.78;j?k.lineTo(xx,yy):k.moveTo(xx,yy);}k.closePath();};shape(c,col,build,[x-r*1.2,y-r,r*2.4,r*2],seed);c.strokeStyle='#3a292d';c.lineWidth=r*.28;c.lineJoin='round';c.beginPath();build(c);c.stroke();}
 function heart(c,x,y,r,col,seed){shape(c,col,k=>{k.moveTo(x,y+r);k.bezierCurveTo(x-r*1.7,y-r*.2,x-r*.8,y-r*1.3,x,y-r*.35);k.bezierCurveTo(x+r*.8,y-r*1.3,x+r*1.7,y-r*.2,x,y+r);k.closePath();},[x-r*1.3,y-r*1.2,r*2.6,r*2.2],seed);}
 function whisker(c,x,y,w,h,col,seed){shape(c,col,k=>{k.moveTo(x,y);k.quadraticCurveTo(x+w*.45,y+h*.75,x+w,y+h);k.quadraticCurveTo(x+w*.50,y+h*.1,x,y);k.closePath();},[x,y+Math.min(0,h)-.06,w,Math.abs(h)+.12],seed);}
 function petal(c,x,y,r,col,seed){for(let i=0;i<5;i++){const a=i*pi*2/5;const xx=x+Math.cos(a)*r*.60,yy=y+Math.sin(a)*r*.60;shape(c,col,k=>k.ellipse(xx,yy,r*.43,r*.31,a,0,2*pi),[xx-r*.45,yy-r*.45,r*.9,r*.9],seed+i);}gem(c,x,y,r*.25);}
 function local(c,p,origin,scale,mirror,fn){const a=p[10],b=p[152],ang=Math.atan2(-(b.x-a.x),b.y-a.y);c.save();c.translate(origin.x,origin.y);c.rotate(ang);c.scale(scale*mirror,scale);fn();c.restore();}
 function mid(a,b,k=.5){return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k};}
 function draw(c,p,style,zone,col,strength,size=3){const w=MakeupGeometry.scale(p),center=p[1],opacity=.48+strength*.092;const full=zone==='full',animal=['bunny','leopard','cat'].includes(style);c.save();c.globalAlpha=opacity;
  // Each eye, cheek and nose is attached independently, rather than using a flat screen sticker.
  for(let side=0;side<2;side++){const eyeOuter=p[side?263:33],eyeInner=p[side?362:133],brow=p[side?334:105],cheek=p[side?280:50],dir=Math.sign(eyeOuter.x-eyeInner.x)||1,ew=MakeupGeometry.dist(eyeOuter,eyeInner);if(ew<w*.075)continue;const unit=ew*.76*(.70+size*.10);
   if(full||zone==='forehead'){const o=mid(brow,p[side?297:67],.24);local(c,p,o,unit,dir,()=>{
     if(style==='bunny'||style==='cat'){leaf(c,-.65,-.04,1.45,.65,'#302c3b',side*50+1);leaf(c,-.61,-.065,1.33,.51,'#fff4e7',side*50+2);leaf(c,-.45,-.09,1.02,.32,col,side*50+3);leaf(c,.15,-.44,.63,.17,'#302c3b',side*50+4);}
     else if(style==='leopard'){for(let j=0;j<6;j++)spot(c,-.57+j*.27,-.14-.27*Math.sin(j*pi/5),.105+(j%3)*.025,col,side*50+j);}
     else if(style==='butterfly'){leaf(c,-.25,.12,1.07,.70,tint(col,.28),side*50+1);leaf(c,-.15,.13,.81,.49,col,side*50+2);star(c,.81,-.41,.14,'#f4dba4',21+side);gem(c,-.16,.03,.075);}
     else if(style==='floral'){for(let j=0;j<3;j++)petal(c,-.4+j*.49,-.14-.18*Math.sin(j*pi/2),.19,col,side*50+j*7);}
     else if(style==='heart'){for(let j=0;j<3;j++)heart(c,-.38+j*.42,-.12-.20*Math.sin(j*pi/2),.15,col,side*50+j);}
     else {for(let j=0;j<4;j++)star(c,-.5+j*.36,-.12-.22*Math.sin(j*pi/3),.11+j%2*.05,style==='ice'?'#d7f3ff':col,side*50+j);gem(c,.72,-.15,.06);}
   });}
   if(full||zone==='cheeks'){local(c,p,cheek,unit,dir,()=>{
    if(animal){for(let j=0;j<3;j++)whisker(c,-.50+j*.035,-.05+j*.18,1.13-j*.12,-.24+j*.22,style==='leopard'?'#302b37':col,side*50+j+6);if(style==='bunny'){for(let j=0;j<3;j++)gem(c,-.36+j*.29,-.38-.06*j,.056);}}
    else if(style==='butterfly'){leaf(c,-.3,-.1,.87,.32,tint(col,.3),side*50+9);leaf(c,-.19,.13,.58,.21,col,side*50+10);for(let j=0;j<3;j++)gem(c,.5+j*.17,-.18-j*.1,.05);}
    else if(style==='floral'){petal(c,.08,-.04,.22,col,side*50+10);petal(c,.48,-.13,.15,tint(col,.30),side*50+20);gem(c,-.35,.1,.065);}
    else if(style==='heart'){for(let j=0;j<3;j++)heart(c,-.27+j*.33,-.04-j*.07,.11+j*.025,col,side*50+10+j);}
    else {for(let j=0;j<3;j++){star(c,-.28+j*.36,-.03-j*.12,.12+j*.035,style==='ice'?'#e2f4ff':col,side*50+10+j);gem(c,-.15+j*.36,.18-j*.1,.044);}}
   });}
  }
  if(full||zone==='nose'){local(c,p,center,w*.22*(.70+size*.10),1,()=>{if(animal){shape(c,'#30232f',k=>{k.moveTo(-.49,-.15);k.bezierCurveTo(-.36,-.41,-.22,-.02,0,-.02);k.bezierCurveTo(.22,-.02,.36,-.41,.49,-.15);k.bezierCurveTo(.62,.08,.28,.25,0,.29);k.bezierCurveTo(-.28,.25,-.62,.08,-.49,-.15);k.closePath();},[-.65,-.43,1.3,.82],74);}else gem(c,0,.02,.08);});}
  if((full||zone==='forehead')&&style==='leopard'){local(c,p,mid(p[168],p[10],.35),w*.20,1,()=>{spot(c,0,.02,.17,col,85);spot(c,-.27,-.35,.16,col,86);spot(c,.27,-.35,.16,col,87);});}
  c.restore();
 }
 return {styles,draw};
})();
if(typeof module!=='undefined')module.exports=FaceArt;
