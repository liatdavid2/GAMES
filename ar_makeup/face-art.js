'use strict';
/* High-detail vector face-art styles anchored to tracked face landmarks. */
const FaceArt=(()=>{
 const styles=[
  ['fairy','פיית פסטל'],
  ['spider','עכבישה עדינה'],
  ['tiara','כתר פרחים'],
  ['ice','נסיכת קרח'],
  ['butterfly','פרפר פיות'],
  ['glam','גלאם עדין'],
  ['stars','כוכבי קסם'],
  ['cat','חתולה נוצצת'],
  ['floral','פרחים ופנינים'],
  ['gothic','דרמה עדינה']
 ];
 const pi=Math.PI, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const random=i=>{const n=Math.sin(i*127.1+73.9)*43758.5453;return n-Math.floor(n);};
 function tint(hex,t){const n=parseInt(hex.slice(1),16);return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.round(v+(t>=0?255-v:v)*t).toString(16).padStart(2,'0')).join('');}
 function strokeCurve(c,pts,w,col,alpha=1){c.save();c.globalAlpha*=alpha;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const p=pts[i],q=pts[i+1];if(q){const mx=(p[0]+q[0])*.5,my=(p[1]+q[1])*.5;c.quadraticCurveTo(p[0],p[1],mx,my);}else c.lineTo(p[0],p[1]);}c.stroke();c.restore();}
 function blob(c,x,y,rx,ry,rot,col,alpha=.9){c.save();c.translate(x,y);c.rotate(rot);const g=c.createRadialGradient(-rx*.18,-ry*.22,Math.min(rx,ry)*.06,0,0,Math.max(rx,ry));g.addColorStop(0,tint(col,.5));g.addColorStop(.55,col);g.addColorStop(1,tint(col,-.18));c.globalAlpha*=alpha;c.fillStyle=g;c.beginPath();c.ellipse(0,0,rx,ry,0,0,2*pi);c.fill();c.restore();}
 function teardrop(c,x,y,s,rot,col,alpha=.92){c.save();c.translate(x,y);c.rotate(rot);const g=c.createLinearGradient(0,-s,0,s);g.addColorStop(0,tint(col,.45));g.addColorStop(.55,col);g.addColorStop(1,tint(col,-.2));c.globalAlpha*=alpha;c.fillStyle=g;c.beginPath();c.moveTo(0,-s);c.bezierCurveTo(s*.85,-s*.15,s*.7,s,0,s*.95);c.bezierCurveTo(-s*.7,s,-s*.85,-s*.15,0,-s);c.closePath();c.fill();c.restore();}
 function pearl(c,x,y,r){const g=c.createRadialGradient(x-r*.25,y-r*.25,r*.05,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.3,'#fff9ef');g.addColorStop(.72,'#d9dce4');g.addColorStop(1,'#8a8f9e');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill();c.fillStyle='#ffffffd8';c.beginPath();c.arc(x-r*.22,y-r*.22,r*.22,0,2*pi);c.fill();}
 function gem(c,x,y,r,col){const g=c.createRadialGradient(x-r*.2,y-r*.22,r*.06,x,y,r);g.addColorStop(0,'#fff7ff');g.addColorStop(.35,tint(col,.44));g.addColorStop(.75,col);g.addColorStop(1,tint(col,-.22));c.fillStyle=g;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.82,y);c.lineTo(x,y+r);c.lineTo(x-r*.82,y);c.closePath();c.fill();c.strokeStyle='#fff9';c.lineWidth=r*.14;c.stroke();}
 function star(c,x,y,r,col,alpha=.9){c.save();c.globalAlpha*=alpha;c.fillStyle=col;c.beginPath();for(let j=0;j<10;j++){const a=-pi/2+j*pi/5,rr=r*(j%2?.42:1),xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr;j?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.closePath();c.fill();c.restore();}
 function swirl(c,x,y,r,col){strokeCurve(c,[[x-r*.95,y+r*.10],[x-r*.42,y-r*.40],[x+r*.55,y-r*.18],[x+r*.18,y+r*.48],[x-r*.22,y+r*.12]],r*.16,col,.95);strokeCurve(c,[[x-r*.45,y+r*.16],[x-r*.02,y-r*.04],[x+r*.18,y+r*.12]],r*.10,tint(col,.44),.95);}
 function web(c,x,y,s,col){c.save();c.strokeStyle=col;c.lineWidth=s*.05;c.lineCap='round';for(let i=0;i<5;i++){const a=-1.18+i*.32;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);c.stroke();}for(const t of [.34,.58,.82]){c.beginPath();for(let i=0;i<5;i++){const a=-1.18+i*.32,px=x+Math.cos(a)*s*t,py=y+Math.sin(a)*s*t;i?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}c.restore();}
 function spider(c,x,y,s,col){c.save();c.strokeStyle=col;c.fillStyle=col;c.lineWidth=s*.045;c.lineCap='round';for(const dir of [-1,1])for(let i=0;i<4;i++){const sy=y-s*.10+i*s*.11;c.beginPath();c.moveTo(x+dir*s*.10,sy);c.lineTo(x+dir*s*(.28+.08*i),sy-s*(.18-.04*i));c.stroke();}c.beginPath();c.ellipse(x,y+s*.04,s*.16,s*.22,0,0,2*pi);c.fill();c.beginPath();c.arc(x,y-s*.18,s*.10,0,2*pi);c.fill();c.restore();}
 function whisker(c,x,y,w,h,col){c.save();c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.45,y+h*.78,x+w,y+h);c.quadraticCurveTo(x+w*.55,y+h*.12,x,y);c.closePath();c.fill();c.restore();}
 function local(c,p,origin,scale,mirror,fn){const a=p[10],b=p[152],ang=Math.atan2(-(b.x-a.x),b.y-a.y);c.save();c.translate(origin.x,origin.y);c.rotate(ang);c.scale(scale*mirror,scale);fn();c.restore();}
 function mid(a,b,k=.5){return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k};}
 function faceDetail(c,p,side,style,col,size){const eyeOuter=p[side?263:33],eyeInner=p[side?362:133],brow=p[side?334:105],browOuter=p[side?300:70],cheek=p[side?280:50],dir=Math.sign(eyeOuter.x-eyeInner.x)||1,ew=MakeupGeometry.dist(eyeOuter,eyeInner);if(ew<8)return;const unit=ew*.76*(.70+size*.10);
 const head=mid(brow,browOuter,.35), cheekOrigin=mid(cheek,eyeOuter,.18), eyeMid=mid(eyeOuter,eyeInner,.5);
 if(style==='fairy'){
  local(c,p,head,unit,dir,()=>{swirl(c,-.55,-.05,.62,'#ffffff');strokeCurve(c,[[-.85,.22],[-.25,-.22],[.55,-.10],[.95,.04]],.10,tint(col,.18),.95);teardrop(c,-.25,.08,.23,0,col,.95);teardrop(c,.10,.01,.20,.18,tint(col,.32),.95);teardrop(c,.42,-.02,.17,-.15,tint(col,.60),.9);for(let j=0;j<4;j++)pearl(c,-.62+j*.27,-.40-.06*Math.sin(j),.04+j*.005);gem(c,.02,.20,.08,'#ff7abf');});
  local(c,p,cheekOrigin,unit,dir,()=>{blob(c,-.02,.02,.44,.16,.05,tint(col,.22),.82);blob(c,.16,.12,.28,.12,.22,'#79d8ff',.78);strokeCurve(c,[[-.30,-.02],[.12,-.22],[.56,-.12],[.92,.06]],.10,col,.95);strokeCurve(c,[[-.04,.18],[.24,-.02],[.64,.10]],.08,'#ffffff',.92);strokeCurve(c,[[.02,.34],[.32,.18],[.72,.28]],.06,'#cfefff',.8);gem(c,.58,-.06,.06,'#ff4cb6');});
 }
 else if(style==='spider'){
  local(c,p,head,unit,dir,()=>{strokeCurve(c,[[-.72,-.18],[-.28,-.36],[.18,-.30],[.60,-.12]],.10,'#1c1b28',.95);});
  local(c,p,cheekOrigin,unit,dir,()=>{web(c,-.02,-.05,.62,'#14111f');spider(c,.20,.42,.44,'#111');});
 }
 else if(style==='tiara'){
  local(c,p,head,unit,dir,()=>{blob(c,-.42,-.02,.42,.30,-.14,'#f8b4dd',.9);blob(c,-.42,-.02,.26,.18,-.14,'#fff3fd',.88);blob(c,.00,-.12,.55,.36,0,tint(col,.22),.92);blob(c,.00,-.12,.34,.22,0,'#ffeaf8',.9);blob(c,.46,-.02,.40,.28,.14,'#a0ddff',.88);strokeCurve(c,[[-.95,.10],[-.58,-.08],[-.18,-.02]],.08,'#ffffff',.92);strokeCurve(c,[[.14,.02],[.56,-.10],[.95,.08]],.08,'#ffffff',.92);for(let j=0;j<7;j++)pearl(c,-.66+j*.22,.18-.06*Math.cos(j*.8),.038+(j%2)*.008);gem(c,.00,.05,.08,'#8fe8ff');});
  local(c,p,cheekOrigin,unit,dir,()=>{swirl(c,-.18,-.02,.48,'#ffffff');star(c,.58,.08,.10,'#ffffff',.9);gem(c,.24,-.10,.06,tint(col,.24));});
 }
 else if(style==='ice'){
  local(c,p,head,unit,dir,()=>{strokeCurve(c,[[-.82,.10],[-.40,-.18],[.04,-.22],[.60,-.06]],.09,'#ffffff',.95);strokeCurve(c,[[-.64,.24],[-.10,.00],[.42,.16]],.08,'#9fd8ff',.95);for(let j=0;j<4;j++)star(c,-.50+j*.32,-.08+.04*(j%2),.07+j*.015,'#e7fbff',.92);});
  local(c,p,cheekOrigin,unit,dir,()=>{blob(c,.00,.02,.45,.16,.05,'#7cc6ff',.78);strokeCurve(c,[[-.34,.00],[.05,-.18],[.50,-.12],[.90,.04]],.09,'#ffffff',.94);strokeCurve(c,[[-.10,.22],[.34,.04],[.70,.16]],.07,'#d7f6ff',.85);pearl(c,.36,-.10,.05);});
 }
 else if(style==='butterfly'){
  local(c,p,head,unit,dir,()=>{blob(c,-.20,.00,.38,.24,-.18,tint(col,.20),.88);blob(c,.22,-.04,.28,.18,.16,col,.9);strokeCurve(c,[[-.64,-.12],[-.20,-.36],[.20,-.30],[.64,-.10]],.08,'#ffffff',.92);star(c,.74,-.28,.11,'#f6e8a2');});
  local(c,p,cheekOrigin,unit,dir,()=>{blob(c,-.14,.00,.38,.14,.12,tint(col,.25),.8);blob(c,.16,.12,.24,.10,.18,col,.82);strokeCurve(c,[[-.20,.02],[.18,-.14],[.56,-.08],[.88,.10]],.08,'#ffffff',.9);for(let j=0;j<3;j++)gem(c,.44+j*.15,-.12-j*.07,.04,'#ffe3fb');});
 }
 else if(style==='glam'){
  local(c,p,eyeMid,unit,dir,()=>{blob(c,-.05,-.10,.52,.18,0,'#111115',.96);strokeCurve(c,[[-.78,-.08],[-.28,-.44],[.12,-.40],[.56,-.10]],.12,'#0d0d10',.98);strokeCurve(c,[[-.60,.28],[-.20,.12],[.18,.22],[.52,.36]],.10,'#0d0d10',.94);for(let j=0;j<3;j++)gem(c,-.20+j*.28,.58+.05*(j%2),.05,'#3f141e');});
 }
 else if(style==='stars'){
  local(c,p,head,unit,dir,()=>{for(let j=0;j<4;j++)star(c,-.55+j*.38,-.10-.18*Math.sin(j*.8),.10+(j%2)*.04,j%2?'#ffe2a1':col,.92);});
  local(c,p,cheekOrigin,unit,dir,()=>{for(let j=0;j<3;j++)star(c,-.18+j*.34,.02-j*.12,.10+j*.02,j%2?'#ffffff':tint(col,.25),.9);pearl(c,.52,.12,.045);});
 }
 else if(style==='cat'){
  local(c,p,head,unit,dir,()=>{strokeCurve(c,[[-.74,-.10],[-.18,-.36],[.34,-.22],[.72,-.02]],.10,'#1f1f2a',.96);});
  local(c,p,cheekOrigin,unit,dir,()=>{for(let j=0;j<3;j++)whisker(c,-.42+j*.02,-.06+j*.18,1.00-j*.10,-.22+j*.18,col);});
 }
 else if(style==='floral'){
  local(c,p,head,unit,dir,()=>{blob(c,-.34,-.02,.28,.18,-.20,'#f8b6df',.92);blob(c,-.08,-.16,.26,.16,-.08,'#ffd4ef',.92);blob(c,.22,-.04,.32,.20,.08,'#8fd9ff',.90);blob(c,.44,.06,.22,.15,.22,'#fff0f8',.88);strokeCurve(c,[[-.82,.10],[-.40,-.12],[.00,-.16],[.44,-.02],[.78,.14]],.08,'#ffffff',.95);for(let j=0;j<6;j++)pearl(c,-.58+j*.22,.18-.05*Math.cos(j*.8),.036+(j%2)*.008);gem(c,.10,.04,.08,'#8be8ff');});
  local(c,p,cheekOrigin,unit,dir,()=>{strokeCurve(c,[[-.34,.00],[-.02,-.20],[.28,-.10],[.62,.08]],.09,col,.94);strokeCurve(c,[[-.02,.24],[.26,.06],[.60,.18]],.07,'#ffffff',.92);star(c,.64,-.10,.09,'#ffffff',.92);gem(c,.34,-.02,.05,'#ff69b4');});
 }
 else if(style==='gothic'){
  local(c,p,eyeMid,unit,dir,()=>{strokeCurve(c,[[-.78,-.06],[-.34,-.42],[.10,-.36],[.56,-.08]],.11,'#16131e',.98);strokeCurve(c,[[-.54,.30],[-.16,.10],[.20,.22],[.54,.38]],.10,'#16131e',.96);for(let j=0;j<4;j++)gem(c,-.22+j*.22,.56+.03*(j%2),.04+(j%2)*.01,'#321019');});
  local(c,p,cheekOrigin,unit,dir,()=>{for(let j=0;j<3;j++)star(c,-.04+j*.26,.06+j*.08,.08-j*.01,j%2?'#25151f':'#4d1d2a',.94);});
 }
 }
 function draw(c,p,style,zone,col,strength,size=3){
  const w=MakeupGeometry.scale(p),center=p[1],opacity=.48+strength*.092;const full=zone==='full';
  c.save();c.globalAlpha=opacity;
  for(let side=0;side<2;side++){
   if(full||zone==='forehead'||zone==='cheeks')faceDetail(c,p,side,style,col,size);
  }
  if((full||zone==='nose')&&style==='cat'){
   local(c,p,center,w*.22*(.70+size*.10),1,()=>{blob(c,0,-.02,.24,.16,0,'#1e1720',.96);});
  }
  c.restore();
 }
 return {styles,draw};
})();
if(typeof module!=='undefined')module.exports=FaceArt;
