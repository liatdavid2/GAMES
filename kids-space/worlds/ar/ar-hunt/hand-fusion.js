'use strict';
// Fuse the 21 hand landmarks with the owner's pose wrists. Retain the last
// finger shape when temporarily occluded, but let the arm follow pose updates.
const HandFusion=(()=>{
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
 const good=p=>valid(p)&&p.inFrame!==false&&!p.held&&(p.visibility??1)>.32&&(p.presence??1)>.25;
 const width=b=>Math.max(16,distance(b.points[11],b.points[12]));
 function assign(bodies,hands,faces,t){
  const candidates=[],used=new Set(),occupied=new Set();
  for(const b of bodies){b.handSlots=b.handSlots||[null,null];b.hands3D=[];
   const p=b.points,w=width(b),nose=p[0];
   const face=faces.filter(f=>valid(f)&&valid(nose)&&distance(f,nose)<w*.95).sort((a,c)=>distance(a,nose)-distance(c,nose))[0];
   b.nose=face?{x:face.x,y:face.y,size:face.size}:valid(nose)?{x:nose.x,y:nose.y,size:w}:null;
   for(let i=0;i<2;i++){
    const wrist=p[15+i],shoulder=p[11+i],old=b.handSlots[i];
    const anchor=good(wrist)?wrist:old?.wrist|| (valid(wrist)&&wrist.held?wrist:{x:shoulder.x,y:shoulder.y+w*.65});
    for(let j=0;j<hands.length;j++){
     const h=hands[j],q=h.points[0];if(h.id!=null&&b.handSlots[1-i]?.id===h.id)continue;if(!valid(q)||t-h.seen>180)continue;
     const d=distance(anchor,q)/w,reach=distance(shoulder,q)/w;
     if(reach>2.5||d>(good(wrist)?1.0:1.9))continue;
     const continuity=old?Math.min(1,distance(old.wrist,q)/w)*.15:0;const identity=h.id!=null&&old?.id===h.id?-.65:0;
     candidates.push({b,i,j,cost:d+continuity+identity+(good(wrist)?0:.10)});
    }
   }
  }
  candidates.sort((a,b)=>a.cost-b.cost);
  for(const c of candidates){let key=c.b.id+':'+c.i;if(used.has(c.j)||occupied.has(key))continue;used.add(c.j);occupied.add(key);
   const h=hands[c.j],old=c.b.handSlots[c.i];if(!old||old.seen!==h.seen){const wrist=h.points[0];c.b.handSlots[c.i]={seen:h.seen,id:h.id,wrist:{...wrist},points:h.points.map(p=>({...p})),poseWrist:{...c.b.points[15+c.i]}};}
  }
  for(const b of bodies)for(let i=0;i<2;i++){
   const slot=b.handSlots[i];if(!slot)continue;const p=b.points[15+i],fresh=t-slot.seen<=180;
   let dx=0,dy=0;if(!fresh&&good(p)&&valid(slot.poseWrist)){dx=p.x-slot.poseWrist.x;dy=p.y-slot.poseWrist.y;}
   const points=slot.points.map(q=>({...q,x:q.x+dx,y:q.y+dy}));
   b.hands3D[i]={points,seen:slot.seen,tracked:true,side:i};
  }
  return hands.filter((_,i)=>!used.has(i));
 }
 function contact(points,nose){if(!nose||!valid(nose))return null;const radius=Math.max(4,nose.size*.10);let best=null;for(const i of [4,8,12,16,20,9]){const q=points[i];if(!valid(q))continue;const d=distance(q,nose);if(d<=radius&&(!best||d<best.d))best={i,d};}return best;}
 return {assign,contact};
})();
