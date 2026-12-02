'use strict';
/* Transparent PNG decals extracted from the approved artwork, not photos of faces.
   Map the eye axis and forehead to the live mesh. */
const FaceArt=(()=>{
 const styles=[['fairy','פיית קריסטלים'],['butterfly','פרפר קסום'],['heart-tiara','כתר לב'],['moon','ירח וכוכבים'],['ice','נסיכת קרח'],['flowers','פרחי אביב'],['rainbow','כנפי קשת'],['dragonfly','שפירית'],['gold-tiara','כתר זהב'],['filigree','עיטורי כסף'],['crystals','יהלומי קשת'],['cat','חתולה ורודה']];
 // Source eye centers and forehead calibration in the 384x341 reference tiles.
 const calib=[[125,284,251,62],[110,270,252,62],[112,271,252,62],[108,270,252,62],[116,274,247,58],[110,269,247,58],[111,270,247,58],[109,270,247,58],[113,274,240,56],[110,270,240,56],[111,270,240,56],[110,269,240,56]];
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
  const ux=dx/span,uy=dy/span,k=Math.max(.5,Math.min(1.4,Number(position.scale??100)/100));
  const factor=span/(xr-xl)*k,ax=ux*factor,ay=uy*factor,bx=-ay,by=ax;
  const ox=Number(position.x??0)*span/100,oy=Number(position.y??0)*span/100;
  const cx=m.x+ux*ox-uy*oy,cy=m.y+uy*ox+ux*oy;
  return {ax,ay,bx,by,tx:cx-ax*xm-bx*ey,ty:cy-ay*xm-by*ey,ey};
 }
 function draw(c,p,style,zone,col,strength,position={}){
  const im=images.get(style),a=placement(p,style,position);if(!im?.complete||!im.naturalWidth||!a)return;
  const {ax,ay,bx,by,tx,ty,ey}=a;
  c.save();c.beginPath();path(c,p,MakeupGeometry.faceOval);for(const ids of MakeupGeometry.eyeRings)path(c,p,ids);c.clip('evenodd');
  c.transform(ax,ay,bx,by,tx,ty);
  if(zone==='forehead'||zone==='eyes'){c.beginPath();if(zone==='forehead')c.rect(0,0,384,ey-49);else c.rect(0,ey-49,384,341-(ey-49));c.clip();}
  c.globalAlpha*=.48+Math.max(1,Math.min(5,strength))*.104;c.drawImage(im,0,0,384,341);c.restore();
 }
 return {styles,draw,preview,placement};
})();
