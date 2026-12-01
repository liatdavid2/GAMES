"""Build mouth sprites with a fixed upper lip and moving lower lip, from original art."""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parent/'assets'
im=np.array(Image.open(root/'unicorn.png').convert('RGB'))
x,y,w,h=704,366,118,90
original=im[y:y+h,x:x+w].copy()
X,Y=np.meshgrid(np.arange(w,dtype=np.float32)+x,np.arange(h,dtype=np.float32)+y)
# Upper lip follows the original curved muzzle. Lower lip follows the original smile.
xs=[704,722,727,735,744,754,766,777,785,791,798,822]
top=np.interp(X,xs,[377,377,381,391,397,401,404,404,403,403,403,403]).astype(np.float32)
bottom=np.interp(X,xs,[377,377,383,402,419,430,435,432,415,404,403,403]).astype(np.float32)
span=np.maximum(bottom-top,0)
# The darkest inner mouth is collapsed toward the fixed lip line, not erased/inpainted.
frames=[]
for shape in [0,1,2]:
 for i in range(24):
  f=i/23
  scale=.045+.955*f
  # Round and wide variants use subtly different curvature / opening profiles.
  center=np.exp(-((X-762)/23)**2)
  profile=1 if shape==0 else (.62+.38*center if shape==1 else 1-.22*center)
  gap=span*scale*profile
  if shape==0 and i==23:
   frames.append(original.copy()); continue
  d=Y-top; limit=np.minimum(np.maximum(450-top,span+5),70)
  src=np.where(d<0,d,np.where(d<=gap,d/np.maximum(scale*profile,0.045),span+(d-gap)*(limit-span)/np.maximum(limit-gap,1)))
  src=np.where((d>limit)|(span<.5),d,src)
  # Keep the nose, cheek and outer face unchanged. At closure retain a fine natural lip seam.
  out=cv2.remap(original,(X-x).astype('float32'),(top+src-y).astype('float32'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
  frames.append(out)
sheet=np.concatenate([np.concatenate(frames[i:i+24],axis=1) for i in range(0,len(frames),24)],axis=0)
Image.fromarray(sheet).save(root/'mouth.png',optimize=True)
# Developer preview of the closed/half/full states in context.
previews=[]
for i in [0,4,10,16,23]:
 a=im.copy(); a[y:y+h,x:x+w]=frames[i]; previews.append(a[340:480,685:840])
Image.fromarray(np.concatenate(previews,axis=1)).resize((1162,210)).save('/mnt/data/mouth-v2-preview.png')
