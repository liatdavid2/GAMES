'use strict';
const $=id=>document.getElementById(id),c=$('view'),display=c.getContext('2d'),v=$('source'),stage=$('stage');
const fxLayer=document.createElement('canvas');let g=display;const fxContext=fxLayer.getContext('2d');
const colors=['#56e9ff','#ff82ce','#a4ff6a','#c6a5ff','#ffce65','#ff8b73'];
const cdn='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
let stream=null,model=null,epoch=0,people=[],serial=0,fx='neon',lastVideo=-1,lastTrack=-Infinity,rec=null,cap=null,timer=0,audio=null,busy=false,recordUrl='';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const status=s=>$('status').textContent=s;
function buttons(){const on=!!stream;$('start').disabled=busy;$('stop').disabled=!on||busy||!!rec;$('photo').disabled=!on;$('record').disabled=!on||busy||!window.MediaRecorder||!c.captureStream;$('camera').disabled=busy||!!rec;$('count').disabled=busy||!!rec;$('mic').disabled=!!rec;}
async function cameras(){try{const selected=$('camera').value,dev=await navigator.mediaDevices.enumerateDevices();$('camera').replaceChildren(new Option('Default',''));for(const d of dev.filter(a=>a.kind==='videoinput'))$('camera').append(new Option(d.label||'Camera '+$('camera').length,d.deviceId));if([...$('camera').options].some(o=>o.value===selected))$('camera').value=selected;}catch{}}
async function load(e){status('Loading dancer tracking…');const {PoseLandmarker,FilesetResolver}=await import(cdn+'/vision_bundle.mjs');const files=await FilesetResolver.forVisionTasks(cdn+'/wasm');const m=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:Number($('count').value),minPoseDetectionConfidence:.4,minPosePresenceConfidence:.4,minTrackingConfidence:.45});if(e!==epoch){m.close();return;}model=m;status('Ready — dance into the camera view.');}
function stop(){++epoch;model?.close();model=null;stream?.getTracks().forEach(t=>t.stop());stream=null;v.srcObject=null;people=[];lastVideo=-1;lastTrack=-Infinity;$('welcome').hidden=false;busy=false;buttons();status('Camera is off.');}
async function start(){if(busy||stream)return;busy=true;buttons();let e=++epoch;try{const id=$('camera').value;const s=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30},...(id?{deviceId:{exact:id}}:{facingMode:{ideal:'user'}})},audio:false});if(e!==epoch){s.getTracks().forEach(t=>t.stop());return;}stream=s;v.srcObject=s;await v.play();if(e!==epoch)return;c.width=v.videoWidth||1280;c.height=v.videoHeight||720;$('welcome').hidden=true;await cameras();try{await load(e);}catch(err){console.warn(err);status('Tracking could not load. Check internet and restart camera.');}}catch(err){if(e===epoch){stop();status('Cannot start camera. Check permission and use HTTPS.');}}finally{if(e===epoch){busy=false;buttons();}}}
function pnt(p){return{x:($('mirror').checked?1-p.x:p.x)*c.width,y:p.y*c.height,ok:(p.visibility??1)>.45&&(p.presence??1)>.45&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1};}
function update(lms,t){const old=people.filter(p=>t-p.seen<550),used=new Set(),next=[];
 for(const lm of lms){const pts=lm.map(pnt),a=pts[11],b=pts[12],h1=pts[23],h2=pts[24];
 const shoulder=a.ok&&b.ok?mid(a,b):a.ok?a:b.ok?b:null,hip=h1.ok&&h2.ok?mid(h1,h2):h1.ok?h1:h2.ok?h2:null;
 if(!shoulder&&!hip)continue;
 const center=shoulder||{x:hip.x,y:hip.y-c.height*.12};
 const measured=Math.max(12,a.ok&&b.ok?dist(a,b):0,h1.ok&&h2.ok?dist(h1,h2)*1.2:0,shoulder&&hip?dist(shoulder,hip)*.82:0);
 let w=measured,best=null,d=Math.max(w*2,c.height*.12);for(const o of old)if(!used.has(o)){const n=dist(o.center,center);if(n<d){best=o;d=n;}}
 if(best){used.add(best);w=best.w*.78+measured*.22;}
 const p=best||{id:serial++,trails:{},bursts:[],steps:[],lastJump:-Infinity,lastClap:-Infinity,lastFeet:{},baseY:center.y,seen:t,center};
 const dt=Math.max(16,t-p.seen),dy=center.y-p.center.y;
 const hipPoint=hip||{x:center.x,y:center.y+w*1.2};
 const bodyPoint=mid(center,hipPoint), moving={};
 const prevGap=p.pts?.[15]?.ok&&p.pts?.[16]?.ok?dist(p.pts[15],p.pts[16]):Infinity;
 if(best&&dt<220&&dy/dt<-.55&&t-p.lastJump>550){p.lastJump=t;p.bursts.push({x:center.x,y:center.y-w*.4,t});}
 if(best&&pts[15].ok&&pts[16].ok&&prevGap>w*.36&&dist(pts[15],pts[16])<w*.23&&t-p.lastClap>650){p.lastClap=t;p.bursts.push({...mid(pts[15],pts[16]),t});}
 p.motionSamples??={};
 for(const [i,q] of [[15,pts[15]],[16,pts[16]],[33,{...bodyPoint,ok:!!(shoulder&&hip)}]]){
  let trail=(p.trails[i]||[]).filter(q=>t-q.t<1150),prev=p.motionSamples[i];
  moving[i]=false;
  if(q.ok){
   const delta=prev?dist(prev,q):0,elapsed=prev?t-prev.t:Infinity;
   const threshold=Math.max(2.5,w*.035);
   if(prev&&elapsed<=220&&delta>threshold&&delta<w*1.45){
    moving[i]=true;p.lastMotion=t;p['moving'+i]=t;
    if(!trail.length||t-trail.at(-1).t>220){trail=[];trail.push({...prev,t:t-Math.min(100,elapsed)});}
    trail.push({...q,t,speed:Math.min(1,delta/(w*.22))});p.motionSamples[i]={...q,t};
   }else if(!prev||elapsed>130||delta>=w*1.45){p.motionSamples[i]={...q,t};}
  }else delete p.motionSamples[i];
  p.trails[i]=trail.slice(-38);
 }
 p.moving=moving;
 p.pts=pts;p.center=center;p.hip=hip||{x:center.x,y:center.y+w*1.2};p.w=w;p.seen=t;p.bursts=p.bursts.filter(b=>t-b.t<850);p.steps=p.steps.filter(b=>t-b.t<800);next.push(p);
 }for(const o of old)if(!used.has(o)&&t-o.seen<220)next.push(o);people=next;
}
/* Layered luminous paths: independent of facing direction; no skeleton or wing overlays. */
function path(points,col,width,alpha=1){if(points.length<2||width<=0||alpha<=0)return;g.globalAlpha=clamp(alpha,0,1);g.strokeStyle=col;g.lineWidth=Math.max(.35,width);g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length-1;i++){const m=mid(points[i],points[i+1]);g.quadraticCurveTo(points[i].x,points[i].y,m.x,m.y);}g.lineTo(points.at(-1).x,points.at(-1).y);g.stroke();}
function glowPath(points,col,w,alpha=1){if(points.length<2)return;path(points,col,w*5.2,alpha*.055);path(points,col,w*3.1,alpha*.12);path(points,col,w*1.65,alpha*.34);path(points,col,w*.82,alpha*.9);path(points,'#fff',w*.24,alpha*.95);}
function electricPath(points,col,w,alpha){if(points.length<2)return;g.save();g.lineCap='round';g.lineJoin='round';for(const [k,a,c] of [[5,.08,col],[2.6,.20,col],[1,.82,col],[.27,.98,'#ffffff']]){g.strokeStyle=c;g.globalAlpha=alpha*a;g.lineWidth=Math.max(.45,w*k);g.beginPath();g.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)g.lineTo(points[i].x,points[i].y);g.stroke();}g.restore();}
function spark(x,y,r,col,alpha){if(r<=0||alpha<=0)return;g.save();g.globalAlpha=clamp(alpha,0,1);g.fillStyle=col;g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x+r*.12,y-r*.12,x+r,y);g.quadraticCurveTo(x+r*.12,y+r*.12,x,y+r);g.quadraticCurveTo(x-r*.12,y+r*.12,x-r,y);g.quadraticCurveTo(x-r*.12,y-r*.12,x,y-r);g.fill();g.restore();}
function orb(x,y,r,col,alpha){if(r<1||alpha<=0)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.2,col);q.addColorStop(1,col+'00');g.fillStyle=q;g.globalAlpha=clamp(alpha,0,1);g.fillRect(x-r,y-r,r*2,r*2);}
function trails(p,t,col,ids){for(const i of ids){const tr=(p.trails[i]||[]).filter(q=>t-q.t<850);if(tr.length<2)continue;const w=p.w;for(let j=1;j<tr.length;j++){const a=clamp(1-(t-tr[j].t)/850,0,1);const seg=tr.slice(Math.max(0,j-2),j+1);glowPath(seg,col,w*.042*(.25+.75*a),a);if(j%3===0)spark(tr[j].x+Math.sin(j*5+t*.002)*w*.06,tr[j].y+Math.cos(j*3)*w*.06,w*.028*a,'#fff',a*.7);}const q=tr.at(-1);if(p.pts[i].ok&&t-p.seen<160)orb(q.x,q.y,w*.14,col,.65);}}
function swirl(p,t,col,phase=0){const w=p.w,center=mid(p.center,p.hip),points=[];for(let j=0;j<=32;j++){const u=j/32,a=t*.003+phase+u*Math.PI*2.05;points.push({x:center.x+Math.cos(a)*w*(.85+.2*u),y:center.y+(u-.5)*w*1.9+Math.sin(a)*w*.25});}glowPath(points,col,w*.038,.62);for(let j=0;j<points.length;j+=7)spark(points[j].x,points[j].y,w*.045,col,.8);}
function bolt(a,b,w,col,t){const out=[a],n=24,d=Math.max(1,dist(a,b)),nx=-(b.y-a.y)/d,ny=(b.x-a.x)/d;for(let j=1;j<n;j++){const u=j/n,k=(Math.sin(j*3.1+t*.005)+.45*Math.sin(j*6.2))*w*.24*Math.sin(Math.PI*u);out.push({x:a.x+(b.x-a.x)*u+nx*k,y:a.y+(b.y-a.y)*u+ny*k});}out.push(b);electricPath(out,col,w*.048,.95);for(let j=3;j<n;j+=3){const q=out[j],sign=j%2?1:-1,branch=[q];for(let k=1;k<7;k++)branch.push({x:q.x+(b.x-a.x)/d*w*.13*k+nx*sign*w*.18*k+Math.sin(k*4+j)*w*.06,y:q.y+(b.y-a.y)/d*w*.13*k+ny*sign*w*.18*k+Math.cos(k*5+j)*w*.06});electricPath(branch,col,w*.022,.8);}orb(a.x,a.y,w*.32,col,.95);spark(a.x,a.y,w*.12,'#ffffff',.9);}
function flame(a,b,w,t){const d=Math.max(1,dist(a,b)),ux=(b.x-a.x)/d,uy=(b.y-a.y)/d;
 // Flowing strands fan from the exact wrist anchor and coil outward.
 for(let k=0;k<5;k++){const pts=[];for(let j=0;j<=32;j++){const u=j/32,turn=u*10+t*.006+k*.7,sw=Math.sin(turn)*w*(.15+.75*u)*u,along=d*u+Math.cos(turn)*w*.28*u;pts.push({x:a.x+ux*along+uy*sw,y:a.y+uy*along-ux*sw});}glowPath(pts,k%2?'#ffb12b':'#ff641b',w*(.068-k*.008),.88-k*.08);for(let j=4;j<pts.length;j+=6){const q=pts[j];if(k===0||k===2)orb(q.x,q.y,w*.14,'#ff8b27',.36);spark(q.x+uy*Math.sin(j*3+k)*w*.23,q.y-ux*Math.sin(j*3+k)*w*.23,w*.029,'#ffdf83',.78);}}
 orb(a.x,a.y,w*.29,'#ff9c22',.95);spark(a.x,a.y,w*.12,'#fff1c0',.9);
}
function heart(x,y,r,col,alpha){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,r*.7);g.bezierCurveTo(-r*1.6,-r*.45,-r*.55,-r,0,-r*.35);g.bezierCurveTo(r*.55,-r,r*1.6,-r*.45,0,r*.7);g.closePath();for(const [k,a] of [[.22,.12],[.10,.5],[.035,.95]]){g.globalAlpha=alpha*a;g.strokeStyle=k===.035?'#fff':col;g.lineWidth=Math.max(.7,r*k);g.stroke();}g.restore();}
function floorRing(x,y,r,col,alpha){if(r<1||alpha<=0)return;for(const [k,a] of [[.14,.12],[.055,.6],[.018,.9]]){g.globalAlpha=clamp(alpha*a,0,1);g.strokeStyle=k===.018?'#fff':col;g.lineWidth=Math.max(.5,r*k);g.beginPath();g.ellipse(x,y,r,r*.32,0,0,Math.PI*2);g.stroke();}}
function halo(p,t,palette,kind){
 const w=p.w,center=mid(p.center,p.hip),seed=p.id*2.31,cloud=kind==='galaxy',gold=kind==='gold';
 for(let k=0;k<3;k++){const pts=[];for(let j=0;j<=64;j++){const u=j/64,a=t*.0025+seed+k*.46+u*Math.PI*2.15,r=w*(1.10+.19*Math.sin(u*7+k));pts.push({x:center.x+Math.cos(a)*r,y:center.y+(u-.5)*w*1.75+Math.sin(a)*w*.28});}glowPath(pts,palette[k%palette.length],w*(.057-k*.012),.70-k*.12);
 for(let j=1;j<pts.length;j+=2){const q=pts[j],a=j*2.399+seed+k*3,r=w*(.08+.13*Math.sin(j*3.7+t*.001));spark(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r,w*(.012+.018*Math.abs(Math.sin(j*7))),palette[(j+k)%palette.length],.58);if(j%9===0)orb(q.x,q.y,w*.15,palette[k%palette.length],.24);}
 }
 for(let j=0;j<(cloud?48:26);j++){const a=j*2.399+seed+t*.0006,r=w*(.85+.52*Math.abs(Math.sin(j*7.3))),x=center.x+Math.cos(a)*r,y=center.y+Math.sin(a)*w*1.15;const alpha=.25+.45*(.5+.5*Math.sin(t*.002+j));spark(x,y,w*(.012+.021*Math.abs(Math.sin(j*4))),gold?'#fff3b0':palette[j%palette.length],alpha);}
}
function aurora(p,t){
 for(const i of [15,16]){const tr=(p.trails[i]||[]).filter(q=>t-q.t<850);if(tr.length<2)continue;const w=p.w, rainbow=['#7df7ff','#9d8cff','#ff89e5','#7affb8'];
 for(let k=0;k<4;k++){const pts=tr.map((q,j)=>{const u=j/(tr.length-1),a=Math.sin(j*.4+t*.003+k*.8)*(1-u)*w*.22;return{x:q.x+a,y:q.y+Math.cos(j*.35+t*.002+k)*(1-u)*w*.12};});glowPath(pts,rainbow[k],w*(.07-k*.012),.65);}
 }
}
/* A luminous fabric mesh follows actual recorded wrist/torso paths.
   No autonomous orbit: static poses create no new geometry. */
function ribbon(p,t,id,palette,wide=1){
 const raw=(p.trails[id]||[]).filter(q=>t-q.t<1150);if(raw.length<2)return;
 const w=p.w,pts=[];
 // Low-pass the historical samples (not the live wrist anchor), then resample.
 const sm=raw.map((q,i)=>{if(i===0||i===raw.length-1)return q;const a=raw[i-1],b=raw[i+1];return {...q,x:(a.x+2*q.x+b.x)/4,y:(a.y+2*q.y+b.y)/4};});
 for(let j=0;j<sm.length-1;j++){const a=sm[Math.max(0,j-1)],b=sm[j],c=sm[j+1],d=sm[Math.min(sm.length-1,j+2)];const n=Math.max(2,Math.min(5,Math.ceil(dist(b,c)/Math.max(4,w*.065))));for(let k=0;k<n;k++){const u=k/n,u2=u*u,u3=u2*u,cat=q=>.5*(2*b[q]+(-a[q]+c[q])*u+(2*a[q]-5*b[q]+4*c[q]-d[q])*u2+(-a[q]+3*b[q]-3*c[q]+d[q])*u3);pts.push({x:cat('x'),y:cat('y'),t:b.t+(c.t-b.t)*u,speed:c.speed||.35});}}
 pts.push(sm.at(-1));if(pts.length<2)return;
 // Continuous, restrained luminous fibers. No quads that can fold or overlap.
 const field=pts.map((q,j)=>{const a=pts[Math.max(0,j-3)],b=pts[Math.min(pts.length-1,j+3)],dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy)),u=j/(pts.length-1),life=clamp(1-(t-q.t)/1150,0,1);return{...q,nx:-dy/d,ny:dx/d,u,life};});
 // Use consistently oriented normals so a turn cannot flip the ribbon inside-out.
 for(let j=1;j<field.length;j++){const a=field[j-1],b=field[j];if(a.nx*b.nx+a.ny*b.ny<0){b.nx=-b.nx;b.ny=-b.ny;}const nx=a.nx*.45+b.nx*.55,ny=a.ny*.45+b.ny*.55,d=Math.max(.01,Math.hypot(nx,ny));b.nx=nx/d;b.ny=ny/d;}
 g.save();g.globalCompositeOperation='source-over';const width=w*wide*(id===33?.17:.25);
 const make=(offset,phase)=>field.map(q=>{const taper=Math.sin(Math.PI*q.u)**.7,spread=width*taper*(.5+.5*q.life),bend=offset*spread+Math.sin(q.u*5+phase)*spread*.12;return{x:q.x+q.nx*bend,y:q.y+q.ny*bend,life:q.life,u:q.u};});
 // Diffuse colored silk, with thin threads and tapered sparkling ends.
 for(let k=0;k<9;k++){const offset=(k-4)/4,col=palette[Math.min(palette.length-1,Math.floor(k*palette.length/9))],line=make(offset,k*.55);
  for(let j=1;j<line.length;j+=5){const end=Math.min(line.length,j+5),segment=line.slice(j-1,end);const q=field[Math.min(field.length-1,j+2)],alpha=q.life*Math.sin(Math.PI*q.u)**.45;
   path(segment,col,width*.28,alpha*.13);path(segment,col,width*.12,alpha*.34);path(segment,col,width*.025,alpha*.63);
  }
 }
 for(let k=0;k<12;k++){const offset=(k-5.5)/5.5,line=make(offset,k*.34),col=palette[k%palette.length];for(let j=1;j<line.length;j+=7){const q=field[j],alpha=q.life*Math.sin(Math.PI*q.u)**.5;path(line.slice(j-1,j+7),col,Math.max(.65,w*.0035),alpha*.48);}}
 for(let j=4;j<field.length;j+=5){const q=field[j],a=j*2.399,r=width*Math.sin(Math.PI*q.u),x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r;g.globalCompositeOperation='lighter';spark(x,y,Math.max(.6,w*.011*q.life),palette[j%palette.length],q.life*.68);if(j%15===0)orb(x,y,w*.045,palette[j%palette.length],q.life*.23);}
 g.restore();
}
const motionPalettes={neon:['#27c8ff','#3ccfff','#a18bff','#ff45d0','#ffb5ec'],gold:['#d66b18','#f3a02a','#ffcf65','#ec9a30','#ffe3a1'],galaxy:['#5b73ff','#9a5cff','#ce81ff','#f19bff','#5bdeff'],rainbow:['#ff6b88','#ffbf41','#dafa62','#49e9b2','#44ceff','#8b7aff','#f184e7'],kpop:['#ff62bd','#ffb3e8','#b08bff','#6ae6ff','#ffd0f4']};
function effects(p,t){
 if(t-p.seen>250||t-(p.lastMotion??-Infinity)>1150)return;
 const {pts,w}=p,col=colors[p.id%colors.length],fresh=t-p.seen<170;g.save();g.globalCompositeOperation='lighter';
 if(fx==='powers'){
  if(fresh)for(const [i,j] of [[15,13],[16,14]])if(pts[i].ok&&pts[j].ok&&t-(p['moving'+i]??-Infinity)<160){const a=pts[i],b=pts[j],d=Math.max(1,dist(a,b)),len=Math.max(w*3.5,Math.min(c.width,c.height)*.42),end={x:a.x+(a.x-b.x)/d*len,y:a.y+(a.y-b.y)/d*len};if(i===15)bolt(a,end,w,'#54baff',t);else flame(a,end,w,t);}
  ribbon(p,t,15,['#478dff','#b3eaff','#ffffff'],.7);ribbon(p,t,16,['#ff651a','#ffb53c','#ffeaba'],.7);
 }else{
  const palette=fx==='together'?[col,'#ffffff',col]:motionPalettes[fx]||motionPalettes.neon;
  for(const i of [15,16])ribbon(p,t,i,palette,1.45);
  if(['gold','galaxy','together','rainbow'].includes(fx))ribbon(p,t,33,palette,.68);
  if(fx==='kpop')for(const i of [15,16]){const tr=p.trails[i]||[];for(let j=2;j<tr.length;j+=4){const q=tr[j],life=clamp(1-(t-q.t)/1150,0,1);if(life>0)heart(q.x,q.y,w*.13*life,'#ff72d5',life*.8);}}
 }
 for(const b of p.bursts){const u=clamp((t-b.t)/850,0,1);for(let i=0;i<9;i++){const a=i*Math.PI*2/9;spark(b.x+Math.cos(a)*w*u,b.y+Math.sin(a)*w*u,w*.075*(1-u),col,(1-u)*.85);}}
 g.restore();}
function frame(t){requestAnimationFrame(frame);if(!stream||v.readyState<2)return;g.save();g.globalAlpha=1;if($('mirror').checked){g.translate(c.width,0);g.scale(-1,1);}g.drawImage(v,0,0,c.width,c.height);g.restore();if(model&&v.currentTime!==lastVideo&&t-lastTrack>=66){lastVideo=v.currentTime;lastTrack=t;try{update(model.detectForVideo(v,t).landmarks,t);}catch(err){console.warn(err);people=[];}}if(fx!=='none'&&people.length){if(fxLayer.width!==c.width||fxLayer.height!==c.height){fxLayer.width=c.width;fxLayer.height=c.height;}g=fxContext;g.clearRect(0,0,c.width,c.height);try{for(const p of people)effects(p,t);}finally{g=display;}DanceBloom.draw(fxLayer,display);}}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);status('Saved to your device downloads.');}
$('start').onclick=start;$('stop').onclick=stop;$('camera').onchange=()=>{if(stream&&!rec){stop();start();}};$('count').onchange=async()=>{if(!stream||busy)return;busy=true;buttons();const e=++epoch;model?.close();model=null;people=[];try{await load(e);}catch{status('Tracking could not load. Restart camera.');}finally{busy=false;buttons();}};$('mirror').onchange=()=>{people=[];};
document.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{fx=b.dataset.fx;for(const p of people){p.trails={};p.bursts=[];p.motionSamples={};p.lastMotion=-Infinity;p.moving15=p.moving16=-Infinity;}document.querySelectorAll('[data-fx]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
$('full').onclick=async()=>{try{if(stage.requestFullscreen){await stage.requestFullscreen();return;}}catch{}stage.classList.add('projecting');};$('exitFull').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();stage.classList.remove('projecting');};
$('photo').onclick=()=>c.toBlob(b=>{if(b)download(b,'dance-'+Date.now()+'.png');},'image/png');
$('record').onclick=async()=>{if(rec){if(rec.state==='recording')rec.stop();else if(recordUrl){const a=document.createElement('a');a.href=recordUrl;a.download='dance-'+Date.now()+($('record').dataset.ext||'.webm');a.click();URL.revokeObjectURL(recordUrl);recordUrl='';rec=null;$('record').textContent='● Record Video';buttons();status('Video saved to your device downloads.');}return;}busy=true;buttons();try{if($('mic').checked)audio=await navigator.mediaDevices.getUserMedia({audio:true});cap=ARVideo.capture(c);for(const t of audio?.getAudioTracks()||[])cap.stream.addTrack(t);const chunks=[];rec=ARVideo.createRecorder(cap.stream);const r=rec;r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};r.onstop=()=>{clearTimeout(timer);cap?.stop();audio?.getTracks().forEach(t=>t.stop());audio=null;$('live').hidden=true;const type=r.mimeType||chunks[0]?.type||'video/webm',blob=new Blob(chunks,{type});if(!ARVideo.valid(blob)){rec=null;$('record').textContent='● Record Video';status('No valid recording.');}else{recordUrl=URL.createObjectURL(blob);$('record').dataset.ext=type.includes('mp4')?'.mp4':'.webm';$('record').textContent='↓ Save Video';status('Video ready. Select Save Video.');}buttons();};r.start(ARVideo.TIMESLICE);timer=setTimeout(()=>{if(r.state==='recording')r.stop();},ARVideo.MAX_MS);$('live').hidden=false;$('record').textContent='■ Stop Recording';status('Recording — up to 5 minutes.');}catch(err){cap?.stop();audio?.getTracks().forEach(t=>t.stop());audio=null;rec=null;status('Recording could not start. Check permissions.');}finally{busy=false;buttons();}};
window.addEventListener('pagehide',()=>{if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop());audio?.getTracks().forEach(t=>t.stop());});buttons();cameras();requestAnimationFrame(frame);
