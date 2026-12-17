import cv2,numpy as np,glob,os
from PIL import Image
S=[]
for f in sorted(glob.glob('/home/claude/art/src/*_puresky.hdr')):
    a=cv2.imread(f,cv2.IMREAD_UNCHANGED)
    if a is None: print('bad',f); continue
    a=a[...,::-1]; h=a.shape[0]//2; a=a[:h]; mx=a.max(2); mn=a.min(2); s=1-mn/np.maximum(mx,1e-6); sun=np.unravel_index(mx.argmax(),mx.shape); print(os.path.basename(f),a.shape,'sun',sun,'med',np.median(mx).round(3),np.quantile(mx,.99).round(2))
    v=np.clip(a/np.quantile(mx,.97),0,1)**.45; c=np.repeat(np.clip((.55-s)/.35,0,1)[...,None],3,2); S.append(np.concatenate([cv2.resize(v,(900,225)),cv2.resize(c.astype(np.float32),(900,225))],1))
Image.fromarray((np.concatenate(S,0)*255).astype('u1')).save('/home/claude/art/skies.jpg')
