'use strict';
// Original portrait mascots, local vector artwork. No external character assets.
const PORTRAIT_EXTRAS=[{kind:'mermaid',character:'בת הים'},{kind:'princess',character:'הנסיכה'},{kind:'fox',character:'פוקסי השועל'},{kind:'cat',character:'מיקה החתולה'},{kind:'bunny',character:'בוני הארנב'},{kind:'bear',character:'דובי הדוב'},{kind:'panda',character:'פופי הפנדה'}];
Object.assign(designs,{
 mermaid:{base:'#f6c5ad',light:'#ffe6d7',dark:'#814d9c',face:'<path d="M43 126 Q12 32 78 28 Q120 0 172 33 Q225 59 196 194 Q176 227 143 199 L67 208Z" fill="#ad54ce"/><path d="M36 127 Q15 183 63 218 L79 161 M187 126 Q222 178 184 214 L166 161" fill="#519ddc"/>',detail:'<path d="M42 90 Q64 34 117 44 Q150 34 192 91 Q153 74 124 64 Q95 95 42 90Z" fill="#bf6edb"/><path d="M45 58 Q51 34 61 50 Q75 37 75 61 L64 77Z" fill="#ffdaa4"/>'},
 princess:{base:'#f8cbb0',light:'#ffe8d6',dark:'#a45b67',face:'<path d="M43 110 Q15 22 120 22 Q225 22 197 118 L200 200 Q169 218 149 187 L80 190 Q48 221 29 195Z" fill="#a96639"/>',detail:'<path d="M43 101 Q62 38 120 49 Q171 40 195 102 Q147 92 120 67 Q92 94 43 101Z" fill="#bb844d"/><path d="M74 49 L70 22 L96 40 L120 11 L143 40 L170 22 L165 49Z" fill="#ffd36f" stroke="#b77936" stroke-width="3"/><ellipse cx="120" cy="36" rx="9" ry="13" fill="#f18dca"/>'},
 fox:{base:'#ec8a49',light:'#ffd5a2',dark:'#994b38',face:'<path d="M43 108Q22 58 29 22Q71 30 95 62M197 108Q218 58 211 22Q169 30 145 62" fill="#e77d48" stroke="#994b38" stroke-width="4"/><path d="M39 39Q62 49 77 73L50 90Z M201 39Q178 49 163 73L190 90Z" fill="#ffc3a9"/>',detail:'<path d="M40 132Q75 128 120 158Q165 128 200 132Q194 200 120 207Q46 200 40 132" fill="#fff2d9"/><ellipse cx="120" cy="137" rx="10" ry="7" fill="#603443"/><path d="M65 146l-13 5m123-5 13 5" stroke="#c38a79" stroke-width="3" stroke-linecap="round"/>'},
 cat:{base:'#c9a4e9',light:'#f7e7ff',dark:'#79569b',face:'<path d="M42 103Q23 54 35 20Q76 29 97 64M198 103Q217 54 205 20Q164 29 143 64" fill="#bf97e4" stroke="#79569b" stroke-width="4"/><path d="M43 38Q66 47 80 74L51 84Z M197 38Q174 47 160 74L189 84Z" fill="#f7b5d4"/>',detail:'<path d="M120 56l-9 20 9-7 9 7Z M96 59l-6 16m54-16 6 16" stroke="#9866ba" stroke-width="5" stroke-linecap="round"/><ellipse cx="120" cy="151" rx="44" ry="32" fill="#fff0fc"/><path d="M112 137Q120 133 128 137L120 145Z" fill="#df819f"/><path d="M66 148l-30-7m29 17-29 6m138-16 30-7m-29 17 29 6" stroke="#79569b" stroke-width="2.5" stroke-linecap="round"/>'},
 bunny:{base:'#d4dcef',light:'#fff9ff',dark:'#887fae',face:'<ellipse cx="83" cy="53" rx="25" ry="51" transform="rotate(-15 83 53)" fill="#e7e1f4" stroke="#887fae" stroke-width="4"/><ellipse cx="157" cy="53" rx="25" ry="51" transform="rotate(15 157 53)" fill="#e7e1f4" stroke="#887fae" stroke-width="4"/><ellipse cx="83" cy="52" rx="12" ry="36" transform="rotate(-15 83 52)" fill="#f4b9d1"/><ellipse cx="157" cy="52" rx="12" ry="36" transform="rotate(15 157 52)" fill="#f4b9d1"/>',detail:'<ellipse cx="120" cy="153" rx="47" ry="34" fill="#fff"/><path d="M111 136Q120 131 129 136L120 145Z" fill="#d98eaa"/><ellipse cx="64" cy="144" rx="13" ry="8" fill="#f0b1c8"/><ellipse cx="176" cy="144" rx="13" ry="8" fill="#f0b1c8"/>'},
 bear:{base:'#bc8258',light:'#f9d9ac',dark:'#784d3b',face:'<circle cx="54" cy="64" r="32" fill="#bc8258" stroke="#784d3b" stroke-width="4"/><circle cx="186" cy="64" r="32" fill="#bc8258" stroke="#784d3b" stroke-width="4"/><circle cx="54" cy="64" r="18" fill="#eebca0"/><circle cx="186" cy="64" r="18" fill="#eebca0"/>',detail:'<ellipse cx="120" cy="151" rx="48" ry="37" fill="#ffe5be"/><ellipse cx="120" cy="136" rx="13" ry="9" fill="#75453b"/><ellipse cx="116" cy="133" rx="4" ry="2" fill="#fff8df"/>'},
 panda:{base:'#d8dbe9',light:'#fffdf7',dark:'#3a405a',face:'<circle cx="55" cy="59" r="30" fill="#3a405a"/><circle cx="185" cy="59" r="30" fill="#3a405a"/>',detail:'<ellipse cx="88" cy="111" rx="31" ry="38" transform="rotate(19 88 111)" fill="#42465e"/><ellipse cx="152" cy="111" rx="31" ry="38" transform="rotate(-19 152 111)" fill="#42465e"/><ellipse cx="120" cy="151" rx="42" ry="31" fill="#fffdf7"/><ellipse cx="120" cy="137" rx="11" ry="7" fill="#34384e"/><ellipse cx="57" cy="149" rx="10" ry="6" fill="#f7c4d1"/><ellipse cx="183" cy="149" rx="10" ry="6" fill="#f7c4d1"/>'}
});
const PortraitRig=(()=>{
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),mix=(a,b,k)=>a+(b-a)*k;
 const palette={unicorn:['#f0d6ef','#fffaff','#ab79b5'],penguin:['#435673','#cbdbe8','#243650'],panda:['#43485f','#a1a9bf','#30354a'],robot:['#6bade7','#d5f7ff','#34577e']};
 function colors(kind){let d=designs[kind];return palette[kind]||[d.base,d.light,d.dark];}
 function oval(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
 function grad(c,x,y,r,p){let g=c.createRadialGradient(x-r*.3,y-r*.4,1,x,y,r*1.4);g.addColorStop(0,p[1]);g.addColorStop(.65,p[0]);g.addColorStop(1,p[2]);return g;}
 function fill(c,g,stroke,w){c.fillStyle=g;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
 function hand(c,kind,h,size){let p=colors(kind),a=h.points[0],b=h.points[9],angle=Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2,r=size*.18;
 c.save();c.translate(b.x,b.y);c.rotate(angle);c.shadowColor='#100b3540';c.shadowBlur=r*.22;c.shadowOffsetY=r*.09;
 if(typeof CinemaRig!=='undefined'){const ext=([8,12,16,20].reduce((sum,i)=>sum+dist(h.points[i],a)/Math.max(1,dist(h.points[i-3],a)),0)/4);if(CinemaRig.hand(c,kind,r,h.side,false,Math.max(0,Math.min(1,2-ext)))){c.restore();return;}}
 if(kind==='unicorn'||kind==='penguin'){c.beginPath();c.roundRect(-r*.74,-r,r*1.48,r*1.83,r*.52);fill(c,grad(c,0,0,r,p),p[2],r*.07);if(kind==='unicorn'){c.beginPath();c.roundRect(-r*.73,-r*.98,r*1.46,r*.66,r*.20);fill(c,'#ca80df','#a565bf',r*.05);} }
 else {let fingerTips=[8,12,16,20],fingers=[5,9,13,17],spacing=r*.42;for(let i=0;i<4;i++){let extension=Math.max(0,Math.min(1,(dist(h.points[fingerTips[i]],a)/Math.max(1,dist(h.points[fingers[i]],a))-1)*1.8));let x=(i-1.5)*spacing,top=-r*(.62+extension*.95)*(i===0||i===3?.88:1);c.beginPath();c.roundRect(x-r*.20,top,r*.40,-top+r*.40,r*.20);fill(c,grad(c,x,top+r*.4,r*.7,p),p[2],r*.05);}c.save();c.rotate(h.side<0?-.55:.55);oval(c,h.side*r*.65,-r*.12,r*.31,r*.58);fill(c,grad(c,0,0,r,p),p[2],r*.05);c.restore();oval(c,0,r*.10,r*.80,r*.79);fill(c,grad(c,0,0,r,p),p[2],r*.06);if(['fox','cat','bunny','bear','panda','lion'].includes(kind)){oval(c,0,r*.20,r*.34,r*.28);fill(c,'#edb2c5');for(let i=-1;i<=1;i++){oval(c,i*r*.27,-r*.19,r*.10,r*.12);fill(c,'#f5c3d1');}}if(kind==='robot'){oval(c,0,r*.1,r*.30,r*.30);fill(c,'#ffda84',p[2],r*.06);}}
 c.restore();}
 function fallbackHand(face,side){let size=face.size||320;let palm={x:face.x+side*size*.60,y:face.y+size*.18};let wrist={x:palm.x+side*size*.05,y:palm.y+size*.14};let pts=Array.from({length:21},()=>({x:palm.x,y:palm.y}));pts[0]=wrist;pts[1]={x:palm.x+side*size*.03,y:palm.y+size*.08};pts[5]={x:palm.x-side*size*.16,y:palm.y-size*.01};pts[9]={x:palm.x,y:palm.y};pts[13]={x:palm.x+side*size*.13,y:palm.y+size*.02};pts[17]={x:palm.x+side*size*.24,y:palm.y+size*.07};for(const [tip,base,lift,spread] of [[8,5,.37,-.10],[12,9,.44,-.02],[16,13,.39,.08],[20,17,.30,.16]]){pts[tip]={x:palm.x+side*size*spread,y:palm.y-size*lift};pts[tip-1]={x:(pts[base].x+pts[tip].x)/2,y:(pts[base].y+pts[tip].y)/2};}pts[4]={x:palm.x-side*size*.28,y:palm.y+size*.01};pts[3]={x:(pts[1].x+pts[4].x)/2,y:(pts[1].y+pts[4].y)/2};pts[2]={x:(pts[1].x+pts[3].x)/2,y:(pts[1].y+pts[3].y)/2};return {points:pts,side};}
 function bounds(f){let s=f.size,pts=(f.hands||[]).map(h=>h.points[9]);return {minX:Math.min(f.x-s*.64,...pts.map(p=>p.x-s*.36)),maxX:Math.max(f.x+s*.64,...pts.map(p=>p.x+s*.36)),minY:Math.min(f.y-s*.67,...pts.map(p=>p.y-s*.36)),maxY:Math.max(f.y+s*.95,...pts.map(p=>p.y+s*.36))};}
 function render(c,kind,f,drawHead){let size=f.size,p=colors(kind),r=size*.4,shirt=['fairy','wizard','pirate'].includes(kind)?['#a46ad5','#f6d3fa','#76438f']:p;c.save();c.translate(f.x,f.y);c.rotate(f.state.roll||0);c.beginPath();c.roundRect(-r*.81,r*.61,r*1.62,r*1.62,r*.42);fill(c,grad(c,0,r*1.25,r,shirt),shirt[2],r*.03);oval(c,0,r*1.46,r*.53,r*.60);fill(c,grad(c,0,r*1.3,r*.65,[p[1],p[1],p[0]]));if(kind==='robot'||['fairy','wizard','pirate','alien'].includes(kind)){oval(c,0,r*1.30,r*.20,r*.20);fill(c,grad(c,0,r*1.3,r*.2,['#ffbd56','#fff5c2','#bc7e37']));}c.restore();for(const h of (f.hands||[])){let a={x:f.x+h.side*r*.76,y:f.y+r*.99},w=h.points[0],e=h.elbow||armPose(a,w,h.side,r).elbow;c.save();c.beginPath();c.moveTo(a.x,a.y);c.lineTo(e.x,e.y);c.lineTo(w.x,w.y);c.strokeStyle=p[2];c.lineWidth=r*.36;c.lineCap='round';c.stroke();c.strokeStyle=p[0];c.lineWidth=r*.30;c.stroke();c.restore();}c.save();c.translate(f.x,f.y);c.rotate(f.state.roll||0);drawHead(kind,f.voice,f.state,size);c.restore();for(const h of (f.hands||[])){if(h.side===f.micSide){const q=h.points[9];c.save();c.translate(q.x,q.y);c.rotate(.16);c.lineWidth=r*.025;c.strokeStyle='#182237';c.fillStyle='#35445e';c.beginPath();c.roundRect(-r*.085,-r*.55,r*.17,r*.80,r*.07);c.fill();c.stroke();c.fillStyle='#a6b6c9';c.beginPath();c.ellipse(0,-r*.60,r*.155,r*.19,0,0,Math.PI*2);c.fill();c.stroke();c.strokeStyle='#53637a';for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(-r*.115,-r*.60+j*r*.045);c.lineTo(r*.115,-r*.60+j*r*.045);c.stroke();}c.restore();oval(c,q.x,q.y,r*.21,r*.18);fill(c,grad(c,q.x,q.y,r*.26,p),p[2],r*.02);for(let j=0;j<3;j++){oval(c,q.x-r*.035+j*r*.065,q.y-r*.025,r*.034,r*.105);fill(c,p[0]);}}else hand(c,kind,h,size);}}
 function demo(){let make=(x,y,side)=>{let p=Array.from({length:21},(_,i)=>({x:x+Math.sin(i)*8,y:y-10-i*.4}));p[0]={x,y:y+23};p[9]={x,y};for(let i of [8,12,16,20])p[i]={x:x+(i-14)*2,y:y-37};return {points:p,side};};return {x:320,y:302,size:365,state:{left:1,right:1,gaze:0,roll:0,jaw:0},voice:0,hands:[make(137,340,-1),make(503,340,1)]};}
 // Keep the last observed pose relative to its owner's head, including finger positions.
 function toLocal(f,points){return points.map(p=>({x:(p.x-f.x)/f.size,y:(p.y-f.y)/f.size,z:(p.z||0)/f.size}));}
 function toWorld(f,points){return points.map(p=>({x:f.x+p.x*f.size,y:f.y+p.y*f.size,z:(p.z||0)*f.size}));}
 // Solve a two-bone arm, choosing the elbow outside the torso. Clamp impossible reach,
 // but leave intentional crossed hands and nose touches intact.
 function armPose(shoulder,wrist,side,r){let dx=wrist.x-shoulder.x,dy=wrist.y-shoulder.y,d=Math.hypot(dx,dy),max=r*1.96;let w={...wrist};if(d>max){w.x=shoulder.x+dx*max/d;w.y=shoulder.y+dy*max/d;dx=w.x-shoulder.x;dy=w.y-shoulder.y;d=max;}const ux=d>1e-3?dx/d:0,uy=d>1e-3?dy/d:1,L=Math.max(r*.76,d*.51),h=Math.sqrt(Math.max(0,L*L-d*d*.25));let nx=-uy,ny=ux;if(nx*side+ny*.22<0){nx=-nx;ny=-ny;}return {wrist:w,elbow:{x:shoulder.x+dx*.5+nx*h,y:shoulder.y+dy*.5+ny*h,z:w.z||0}};}
 function fitHand(f,h){const r=f.size*.4,side=h.side,shoulder={x:f.x+side*r*.76,y:f.y+r*.91},arm=armPose(shoulder,h.points[0],side,r);const dx=arm.wrist.x-h.points[0].x,dy=arm.wrist.y-h.points[0].y;return {...h,points:h.points.map(p=>({...p,x:p.x+dx,y:p.y+dy})),elbow:arm.elbow};}
 function withMic(f){const side=1,r=f.size*.4;let hands=(f.hands||[]).map(h=>({...h,points:h.points.map(p=>({...p}))}));let h=hands.find(h=>h.side===side);if(!h){h=fallbackHand(f,side);hands.push(h);}if(!h.tracked){const target={x:f.x+r*.69,y:f.y+r*.80},p=h.points[9],dx=target.x-p.x,dy=target.y-p.y;h.points=h.points.map(q=>({...q,x:q.x+dx,y:q.y+dy}));}return {...f,micSide:side,hands:hands.map(h=>fitHand(f,h))};}
 function assign(faces,hands){
   const candidates=[],used=new Set(),occupied=new Set();
   for(const f of faces){f.hands=[];f.handSlots=f.handSlots||{left:null,right:null};}
   for(let i=0;i<hands.length;i++){
     const h=hands[i],p=h.points[0];
     if(!p||p.inFrame===false||!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;
     for(const f of faces){if(dist(p,f)/Math.max(1,f.size)>1.45)continue;
       for(const side of [-1,1]){const key=side<0?'left':'right',other=f.handSlots[side<0?'right':'left'],slot=f.handSlots[key];
         if(h.id!=null&&other?.id===h.id)continue;
         if(h.label&&other?.label===h.label&&slot?.label!==h.label)continue;
         if(h.label&&slot?.label&&slot.label!==h.label)continue;
         const anchor=slot?toWorld(f,slot.points)[0]:fallbackHand(f,side).points[0];
         let cost=dist(p,anchor)/Math.max(1,f.size)+(slot?0:.12);
         if(h.id!=null&&slot?.id===h.id)cost-=1.0;
         if(h.label&&slot?.label===h.label)cost-=.35;
         candidates.push({i,f,key,side,cost});
       }
     }
   }
   candidates.sort((a,b)=>a.cost-b.cost);
   for(const q of candidates){const k=q.f.id+':'+q.key;if(used.has(q.i)||occupied.has(k))continue;
     const observed=hands[q.i],prior=q.f.handSlots[q.key];
     if(!prior||prior.seen!==observed.seen){let pts=toLocal(q.f,observed.points);
       if(prior)pts=pts.map((p,i)=>{const old=prior.points[i];return dist(old,p)*q.f.size<1.25?old:{x:mix(old.x,p.x,.90),y:mix(old.y,p.y,.90),z:mix(old.z||0,p.z||0,.90)};});
       q.f.handSlots[q.key]={points:pts,seen:observed.seen,id:observed.id,label:observed.label||prior?.label||''};
     }
     used.add(q.i);occupied.add(k);
   }
   for(const f of faces){for(const side of [-1,1]){const key=side<0?'left':'right',slot=f.handSlots[key];f.hands.push(fitHand(f,slot?{points:toWorld(f,slot.points),side,tracked:true,seen:slot.seen,id:slot.id}:fallbackHand(f,side)));}
     const [l,r]=f.hands;if(dist(l.points[0],r.points[0])<f.size*.11&&l.seen!==r.seen){const stale=(l.seen??-1)<(r.seen??-1)?0:1;const side=stale===0?-1:1;f.hands[stale]=fitHand(f,fallbackHand(f,side));}
   }
   return faces;
 }
 return {render,bounds,demo,assign,armPose,withMic};
})();
