# The soldiers' leather (edits166). Their coat's picture in the people pack is so dark, and was pressed so small, that its brown fell apart into brown and
# olive patches with hard edges. The ranger wears the same coat, unpressed and in green: its light and shade, in one leather brown, take the place of the
# patches; all the rest of the picture stays.
# python -I coat.py <the soldier's picture> <the ranger's> <out.jpg>   (bodies.soldier_m.tex[0] and bodies.ranger_m.tex[0] of the script block "people-pack")
import sys
import numpy as np
from PIL import Image, ImageFilter
SOLD,RANG,OUT=sys.argv[1:4]
S=Image.open(SOLD).convert('RGB'); R=Image.open(RANG).convert('RGB').resize(S.size,Image.LANCZOS)
s=np.asarray(S).astype(np.float32)/255; r=np.asarray(R).astype(np.float32)/255; lum=np.array([.299,.587,.114],np.float32)
mx=r.max(2); mn=r.min(2); d=np.maximum(mx-mn,1e-6); sat=d/np.maximum(mx,1e-3); ys=s@lum; yr=r@lum
hue=np.where(mx==r[...,1],120+60*(r[...,2]-r[...,0])/d,np.where(mx==r[...,0],60*((r[...,1]-r[...,2])/d%6),240+60*(r[...,0]-r[...,1])/d))
m=(hue>75)&(hue<135)&(sat>0.33)&(yr>0.10)&(ys<0.30)   # the ranger's green, dark on the soldier: the coat, its belt and its caps
w=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32)[...,None]/255
k=np.clip((yr/yr[m].mean())**1.3,0.35,2.2); t=np.clip((k-1)/0.9,-1,1)[...,None]
leather=k[...,None]*np.array([0.232,0.163,0.103],np.float32)*(1+t*np.array([0.02,0.06,0.10],np.float32))   # (paler on the folds, redder in the hollows)
Image.fromarray((np.clip(s*(1-w)+leather*w,0,1)*255+0.5).astype(np.uint8)).save(OUT,quality=88,subsampling=0,optimize=True)
