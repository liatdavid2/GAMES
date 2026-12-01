'use strict';
// Local art and animated feature strips, generated from original character illustrations.
const CinemaRig=(()=>{
 const art={};
 function load(src){return new Promise((ok,fail)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=fail;i.src='assets/cinema/'+src;});}
 function preload(k){if(!CINEMA_DATA[k]||art[k])return;const data=CINEMA_DATA[k],a=art[k]={ready:false};
 Promise.all([load(k+'-head.webp'),...data.patches.map(p=>load(p.file))]).then(([head,...features])=>{Object.assign(a,{head,features,ready:true});}).catch(e=>console.warn('Illustrated head unavailable',k,e));
 load(k+'-torso.webp').then(i=>a.torso=i).catch(()=>{});load(k+'-hand.webp').then(i=>a.hand=i).catch(()=>{});}
 function draw(c,k,mouth,face,size){const a=art[k],d=CINEMA_DATA[k];if(!a?.ready)return false;const ratio=size/Math.max(d.w,d.h); c.save(); c.scale(ratio,ratio); c.translate(-d.w/2,-d.h/2);c.drawImage(a.head,0,0,d.w,d.h);const values=[Math.max(mouth,(face.smile||0)*.42,(face.tongue||0)*.4),face.left,face.right];for(let j=0;j<3;j++){const q=d.patches[j],v=Math.max(0,Math.min(1,Number(values[j])||0)),i=Math.round(v*(q.frames-1));c.drawImage(a.features[j],i*q.w,0,q.w,q.h,q.x,q.y,q.w,q.h);}if(face.tongue>.45){const q=d.patches[0],x=q.x+q.w*.5,y=q.y+q.h*.63,t=face.tongue;let g=c.createLinearGradient(x,y,x,y+q.h*.45);g.addColorStop(0,'#b83d6b');g.addColorStop(1,'#ff8bb4');c.beginPath();c.ellipse(x,y+q.h*.12*t,q.w*.17,q.h*.25*t,0,0,Math.PI*2);c.fillStyle=g;c.fill();}c.restore();return true;}
 function torso(c,k,w,t){const a=art[k];if(!a?.torso)return false; // draw the texture within the existing rig; the original limbs and tracking stay live.
 const i=a.torso; c.save();c.beginPath();c.ellipse(0,t*.50,w*.61,t*.68,0,0,Math.PI*2);c.clip(); c.drawImage(i,-w*.60,-t*.08,w*1.20,t*1.17);c.restore();return true;}
 function hand(c,k,r,side=1,down=false,close=0){const im=art[k]?.hand;if(!im)return false;const w=r*1.9,h=w*im.height/im.width; c.save();if(down)c.rotate(Math.PI);if(side<0)c.scale(-1,1);c.scale(1,1-.13*close);c.drawImage(im,-w/2,-h*.68,w,h);c.restore();return true;}
 return {preload,draw,torso,hand,has:k=>!!CINEMA_DATA[k]};
})();
