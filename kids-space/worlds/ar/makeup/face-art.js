'use strict';
/* Transparent PNG decals extracted from the approved artwork, not photos of faces.
   Map the eye axis and forehead to the live mesh. */
const FaceArt=(()=>{
 const styles=[['fairy','Crystal fairy'],['butterfly','Magic butterfly'],['heart-tiara','Heart crown'],['moon','Moon and stars'],['ice','Ice princess'],['flowers','Spring flowers'],['rainbow','Rainbow wings'],['dragonfly','Dragonfly'],['gold-tiara','Gold crown'],['filigree','Silver ornaments'],['crystals','Rainbow gems'],['cat','Pink cat']];
 // Source eye centers and forehead calibration in the 384x341 reference tiles.
 const calib=[[125,284,251,62],[110,270,252,62],[112,271,252,62],[108,270,252,62],[116,274,247,58],[110,269,247,58],[111,270,247,58],[109,270,247,58],[113,274,240,56],[110,270,240,56],[111,270,240,56],[110,269,240,56]];
 const bounds=[[33, 81, 372, 270], [26, 100, 368, 262], [28, 79, 364, 266], [20, 83, 364, 265], [28, 64, 372, 257], [27, 57, 371, 258], [25, 76, 367, 257], [21, 94, 369, 258], [30, 48, 371, 243], [31, 75, 369, 251], [26, 67, 366, 251], [20, 78, 364, 249]];
 const images=new Map();
 for(const [id] of styles){const im=new Image();im.src=`assets/face-art/${id}.png`;images.set(id,im);}
 function preview(id){return `assets/face-art/${id}-preview.webp`;}
 function mid(a,b){return {x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
 function path(c,p,ids){ids.forEach((id,i)=>i?c.lineTo(p[id].x,p[id].y):c.moveTo(p[id].x,p[id].y));c.closePath();}
 // A similarity transform: one scale for both axes, no shear or stretching.
 function placement(p,style,position={}){
  const ix=styles.findIndex(s=>s[0]===style);if(ix<0)return null;
  const [xl,xr,ey]=calib[ix],xm=(xl+xr)/2;
  const eyes=[mid(p[33],p[133]),mid(p[263],p[362])].sort((a,b)=>a.x-b.x),[l,r]=eyes,m=mid(l,r);
  const dx=r.x-l.x,dy=r.y-l.y,span=Math.hypot(dx,dy);if(!Number.isFinite(span)||span<2)return null;
  const ux=dx/span,uy=dy/span,k=Math.max(.35,Math.min(1.8,Number(position.scale??100)/100));
  const factor=span/(xr-xl)*k,ax=(ux*Math.cos(position.rotation||0)-uy*Math.sin(position.rotation||0))*factor,ay=(uy*Math.cos(position.rotation||0)+ux*Math.sin(position.rotation||0))*factor,bx=-ay,by=ax;
  const ox=Number(position.x??0)*span/100,oy=Number(position.y??0)*span/100;
  const cx=m.x+ux*ox-uy*oy,cy=m.y+uy*ox+ux*oy;
  return {ax,ay,bx,by,tx:cx-ax*xm-bx*ey,ty:cy-ay*xm-by*ey,ey,xm,span};
 }
 function draw(c,p,style,zone,col,strength,position={}){
  const im=images.get(style),a=placement(p,style,position);if(!im?.complete||!im.naturalWidth||!a)return;
  const {ax,ay,bx,by,tx,ty,ey}=a;
  c.save();
  c.transform(ax,ay,bx,by,tx,ty);
  if(zone==='forehead'||zone==='eyes'){c.beginPath();if(zone==='forehead')c.rect(0,0,384,ey-49);else c.rect(0,ey-49,384,341-(ey-49));c.clip();}
  c.globalAlpha*=.48+Math.max(1,Math.min(5,strength))*.104;c.drawImage(im,0,0,384,341);c.restore();
 }
 function box(style,zone){const i=styles.findIndex(s=>s[0]===style);if(i<0)return null;let [x0,y0,x1,y1]=bounds[i],cut=calib[i][2]-49;if(zone==='forehead')y1=Math.min(y1,cut);if(zone==='eyes')y0=Math.max(y0,cut);return {x0:x0-5,y0:y0-5,x1:x1+5,y1:y1+5};}
 function map(a,q){return {x:a.tx+a.ax*q.x+a.bx*q.y,y:a.ty+a.ay*q.x+a.by*q.y};}
 function inverse(a,q){const x=q.x-a.tx,y=q.y-a.ty,d=a.ax*a.ax+a.ay*a.ay;return {x:(a.ax*x+a.ay*y)/d,y:(a.bx*x+a.by*y)/d};}
 function frame(p,s){const a=placement(p,s.style,s.position),b=box(s.style,s.zone);if(!a||!b)return null;const local=[{x:b.x0,y:b.y0},{x:b.x1,y:b.y0},{x:b.x1,y:b.y1},{x:b.x0,y:b.y1}];return {a,b,local,corners:local.map(q=>map(a,q))};}
 return {styles,draw,preview,placement,frame,map,inverse};
})();
