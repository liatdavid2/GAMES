'use strict';
// Face Landmarker has smile coefficients, but the shipped model does not reliably
// report tongue protrusion. Look for a connected reddish region crossing the lower lip.
// All processing is local, on a small mouth crop. This is a heuristic, not a trained classifier.
const ExpressionTrack=(()=>{
 const W=64,H=48,clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 let canvas,ctx;
 function scorePixels(data,w,h,lipY){
  const mask=new Uint8Array(w*h),start=Math.max(0,Math.floor(lipY-h*.26)),end=Math.min(h-1,Math.ceil(lipY+h*.29));
  const red=(i)=>{let r=data[i*4],g=data[i*4+1],b=data[i*4+2];return r>55&&r-g>22&&b-g>3&&r>1.21*g&&b>.48*r&&r<250;};
  for(let y=start;y<=end;y++)for(let x=Math.floor(w*.25);x<w*.75;x++)if(red(y*w+x))mask[y*w+x]=1;
  let best=0;
  for(let i=0;i<mask.length;i++)if(mask[i]){let stack=[i],area=0,below=0,above=0,minX=w,maxX=0,maxY=0;mask[i]=0;
   while(stack.length){let j=stack.pop(),x=j%w,y=Math.floor(j/w);area++;if(y>lipY+2)below++;if(y<lipY-1)above++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);for(let k of [x>0?j-1:-1,x<w-1?j+1:-1,j-w,j+w])if(k>=0&&k<mask.length&&mask[k]){mask[k]=0;stack.push(k);}}
   if(above>=7&&below>=12&&maxX-minX>=w*.10&&maxY>lipY+4&&area>=30)best=Math.max(best,clip((below-10)/70)*.65+clip((maxY-lipY-3)/9)*.35);
  }return best;
 }
 function tongue(video,lm,scores){if(Number.isFinite(scores.tongueOut)&&scores.tongueOut>.35)return clip(scores.tongueOut*1.4);if(!video.videoWidth||!video.videoHeight||!lm[61]||!lm[291]||!lm[17]||!lm[13]||!lm[14])return 0;
  const px=i=>({x:lm[i].x*video.videoWidth,y:lm[i].y*video.videoHeight}),a=px(61),b=px(291),lo=px(17),u=px(13),l=px(14),mw=Math.hypot(b.x-a.x,b.y-a.y);
  if(mw<19||Math.hypot(l.x-u.x,l.y-u.y)<mw*.055)return 0;
  try{if(!ctx){canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d',{willReadFrequently:true});}const dx=(b.x-a.x)/mw,dy=(b.y-a.y)/mw,lipY=H*.46,sc=W/(mw*1.15);ctx.setTransform(sc*dx,-sc*dy,sc*dy,sc*dx,W/2-sc*(dx*lo.x+dy*lo.y),lipY-sc*(-dy*lo.x+dx*lo.y));ctx.drawImage(video,0,0);ctx.setTransform(1,0,0,1,0,0);return scorePixels(ctx.getImageData(0,0,W,H).data,W,H,lipY);}catch(e){return 0;}
 }
 function stabilize(raw,old=0){return raw>.52?Math.max(.65,raw):raw>.31&&old>.45?old:0;}
 return {tongue,scorePixels,stabilize};
})();
