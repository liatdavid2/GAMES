"""Optional developer tool: build 2D expression patches from original art."""
from pathlib import Path
import cv2, numpy as np
from PIL import Image
root=Path(__file__).resolve().parent/'assets'; im=np.array(Image.open(root/'unicorn.png').convert('RGB'))
# Isolate only the facial features, leaving the mane, nose and cheeks untouched.
specs={
'mouth':((708,369,112,85),[(720,378),(728,374),(740,390),(757,399),(777,403),(791,397),(795,402),(787,421),(779,435),(765,440),(750,434),(737,419),(729,400),(723,386)],(757,399,.30)),
'eye-left':((565,249,172,115),[(572,299),(591,301),(581,287),(601,291),(592,272),(610,278),(624,269),(642,263),(660,263),(681,270),(696,285),(708,307),(715,332),(716,350),(696,352),(674,353),(645,351),(625,353),(609,346),(601,334),(583,327),(570,314)],(650,331,0)),
'eye-right':((765,250,100,111),[(786,285),(795,268),(807,261),(819,263),(831,271),(846,267),(848,276),(844,287),(856,283),(852,298),(840,309),(831,331),(829,344),(807,349),(789,345),(781,331),(781,309)],(811,330,0))}
def soft(mask): return cv2.GaussianBlur(mask.astype(np.float32)/255,(0,0),1.6)
for key,(box,poly,center) in specs.items():
 x,y,w,h=box; cx,cy,slope=center
 original=im[y:y+h,x:x+w].copy(); m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.array(poly)-[x,y]],255); m=cv2.dilate(m,np.ones((5,5),np.uint8)); a=soft(m)
 # Smooth local reconstruction of the fur behind each feature.
 clean=cv2.inpaint(original,m,5,cv2.INPAINT_TELEA); clean=cv2.GaussianBlur(clean,(0,0),3)
 clean=original*(1-a[...,None])+clean*a[...,None]
 clean=clean.astype(np.uint8)
 X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); line=cy-y+slope*(X-(cx-x)); frames=[]
 for gaze in ([-1,0,1] if key!='mouth' else [0]):
  for i in range(12):
   f=i/11; scale=.07+.93*f
   srcY=(line+(Y-line)/scale).astype(np.float32)
   gazeWeight=np.exp(-((X-(cx-x))/(w*.24))**4-((srcY-(cy-y-15))/(h*.28))**4)
   srcX=(X-gaze*4*gazeWeight*f).astype(np.float32)
   moved=cv2.remap(original,srcX,srcY,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
   ma=cv2.remap(a,srcX,srcY,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
   out=clean*(1-ma[...,None])+moved*ma[...,None]
   if i<3:
    # Draw a soft, curved closed eyelid/smile instead of a razor-thin compressed feature.
    overlay=clean.copy(); curves={'eye-left':[(592,327),(610,334),(630,337),(650,338),(672,336),(693,330),(707,322)],'eye-right':[(786,324),(797,331),(809,333),(821,329),(834,320)],'mouth':[(726,383),(739,393),(752,400),(767,405),(781,406),(791,401)]}; pts=np.array(curves[key],np.int32)-[x,y]; cv2.polylines(overlay,[pts.astype(np.int32)],False,(75,37,78) if key!='mouth' else (137,56,88),3 if key!='mouth' else 2,cv2.LINE_AA); weight=(3-i)/3; out=out*(1-weight)+overlay*weight
   if i==11 and gaze==0:out=original.copy()
   # No patch opacity outside affected region; feather boundaries.
   alpha=np.maximum(a,ma); border=np.minimum.reduce([X,w-1-X,Y,h-1-Y]);alpha*=np.clip(border/3,0,1)
   # Opaque within modified areas; outside original is already identical.
   alpha=np.where(alpha>.015, np.clip(alpha*8,0,1),0)
   frames.append(np.dstack([np.clip(out,0,255).astype(np.uint8),(alpha*255).astype(np.uint8)]))
 sheet=np.concatenate([np.concatenate(frames[j:j+12],axis=1) for j in range(0,len(frames),12)],axis=0)
 Image.fromarray(sheet).save(root/(key+'.png'),optimize=True)
