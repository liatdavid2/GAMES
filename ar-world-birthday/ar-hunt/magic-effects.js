/* Stable artwork + lightweight, continuous, transparent canvas effects.
   Drawn into the actual recording canvas, not a CSS overlay. */
window.ARMagic=(()=>{
 const TAU=Math.PI*2;
 const themes={rainbow:['#ff63b9','#ffbb52','#fff077','#65f6b7','#50cfff','#b493ff'],pop:['#f647ff','#9b72ff','#55dcff','#ff9bd9'],ice:['#b5ebff','#75cfff','#e6d5ff','#ffffff'],sport:['#52e9ff','#aaff59','#ffd75e','#e2ffff'],gold:['#fff5bd','#ffd76b','#ff9cf1','#ffffff']};
 const hash=s=>{let v=2166136261;for(let i=0;i<s.length;i++){v^=s.charCodeAt(i);v=Math.imul(v,16777619);}return v>>>0;};
 const cache=new Map();
 function sprite(color){if(cache.has(color))return cache.get(color);const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,0,32,32,31);r.addColorStop(0,'#fff');r.addColorStop(.12,color);r.addColorStop(.42,color+'77');r.addColorStop(1,color+'00');g.fillStyle=r;g.fillRect(0,0,64,64);g.fillStyle='#fff';g.beginPath();g.moveTo(32,6);g.quadraticCurveTo(35,29,58,32);g.quadraticCurveTo(35,35,32,58);g.quadraticCurveTo(29,35,6,32);g.quadraticCurveTo(29,29,32,6);g.fill();cache.set(color,c);return c;}
 function theme(id){if(/soccer|hero|adventure|rescue|fire|dragon|bat|iron/.test(id))return 'sport';if(/kpop|stage|music|headphone|neon/.test(id))return 'pop';if(/ice|frost|crystal|snow|space/.test(id))return 'ice';if(/rainbow|unicorn|butterfly|magic-heart|magic-buckle|peacock|sunset/.test(id))return 'rainbow';return 'gold';}
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let enabled=true;
 function trail(ctx,w,h,t,palette,kind,type){
  const radiusX=w*(kind==='wing'?.54:.58),radiusY=Math.min(h*.54,w*.38),cycle=t*.45;
  const a=cycle*TAU,span=1.15+Math.sin(t*1.1)*.25;
  ctx.save();ctx.lineCap='round';ctx.globalCompositeOperation='lighter';
  // Short luminous arcs expand around the stable item; no full-screen flashes.
  for(let i=0;i<palette.length;i++){
   const offset=(i-(palette.length-1)/2)*Math.max(1,w*.012),start=a-i*.095;
   ctx.beginPath();ctx.ellipse(0,h*.04,Math.max(1,radiusX+offset),Math.max(1,radiusY+offset*.48),-.2,start,start+span);ctx.strokeStyle=palette[i];ctx.globalAlpha=.13;ctx.lineWidth=Math.max(1,w*.027);ctx.stroke();ctx.globalAlpha=.58;ctx.lineWidth=Math.max(.65,w*.007);ctx.stroke();
  }
  // A small rainbow blooms outward and fades, in the same local anchor coordinates.
  if(type==='rainbow'&&['chest','wing','belt','wrist'].includes(kind)){
   const u=(t*.32)%1,fade=Math.sin(Math.PI*u)**2;
   for(let i=0;i<palette.length;i++){
    const r=w*(.28+u*.28+i*.013),ry=Math.max(2,Math.min(h*.6,r*.64));
    ctx.beginPath();ctx.ellipse(0,-h*.12-u*h*.18,r,ry,0,Math.PI*1.05,Math.PI*1.95);
    ctx.strokeStyle=palette[i];ctx.globalAlpha=fade*.44;ctx.lineWidth=Math.max(.7,w*.011);ctx.stroke();
   }
  }
  const px=radiusX*Math.cos(a+span),py=h*.04+radiusY*Math.sin(a+span);ctx.globalAlpha=.8;const s=Math.max(5,Math.min(30,w*.13));ctx.drawImage(sprite(palette[0]),px-s/2,py-s/2,s,s);ctx.restore();
 }
 function draw(ctx,kind,id,slot,w,h,now){
  if(!enabled||reduced?.matches||w<8||h<4)return;
  const type=theme(id),palette=themes[type],seed=hash(kind+'/'+id+'/'+slot),t=now*.001+(seed%1000)*.005;
  const subtle=kind==='mask'||kind==='ear',small=kind==='wrist'||kind==='knee'||kind==='shoe';
  ctx.save();ctx.globalCompositeOperation='lighter';
  if(!subtle && (['chest','belt','wing','wrist','shoe'].includes(kind)||type==='pop'||type==='sport'))trail(ctx,w,h,t,palette,kind,type);
  const n=subtle?3:small?4:kind==='wing'?8:6;
  for(let i=0;i<n;i++){
   const phase=(t*(.27+(i%3)*.047)+i*.6180339)%1;
   const envelope=Math.sin(Math.PI*phase)**2;
   const angle=((seed%360)*Math.PI/180+i*2.399963)+phase*.24;
   let x=Math.cos(angle)*w*(.39+phase*.22),y=Math.sin(angle)*h*(.36+phase*.20);
   if(subtle){x=(i%2?1:-1)*w*(.43+phase*.06);y=-h*(.22+phase*.14);}
   if(kind==='shoe')y=h*(.37+phase*.18);
   const size=Math.max(3,Math.min(35,w*(subtle?.055:.105)*(0.65+envelope*.55)));
   ctx.globalAlpha=envelope*(subtle?.55:.82);
   ctx.drawImage(sprite(palette[(i+seed)%palette.length]),x-size/2,y-size/2,size,size);
   if(!subtle&&!small&&i%2===0){ctx.globalAlpha=envelope*.42;ctx.fillStyle=palette[(i+1)%palette.length];ctx.beginPath();ctx.arc(x*.86,y*.86,Math.max(.65,size*.065),0,TAU);ctx.fill();}
  }
  ctx.restore();
 }
 return {draw,setEnabled:v=>{enabled=!!v;},get enabled(){return enabled;}};
})();
