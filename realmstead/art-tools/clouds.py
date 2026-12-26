# The clouds' noise (edits146), in one grey picture (so that a lossy picture keeps each kind whole), one under the other:
# two cubes of 64 voxels a side that tile every way, each its 64 layers as 8 by 8 tiles: billows (a soft gradient noise
# whose hollows are filled by round cells) and finer cells for the ragged edges; then where air rises and the heaps
# stand, seen from above: 16 layers of 256 by 256, two across, each a little later than the one before, going round,
# spread evenly over the 256 steps (above 0.6 of them: four tenths of the sky). Run: python3 art-tools/clouds.py
# (writes public/art/cloudn.webp)
import os
import numpy as np
from PIL import Image
N=64; grid=lambda *n:np.stack(np.meshgrid(*[(np.arange(k)+0.5)/k for k in n],indexing='ij'),-1); P=grid(N,N,N); three=lambda f:np.array(f if isinstance(f,tuple) else (f,f,f))
def perlin(f,seed,P=P):
    f=three(f); r=np.random.default_rng(seed); g=r.normal(size=(*f,3)); g/=np.linalg.norm(g,axis=-1,keepdims=True)
    q=P*f; i=np.floor(q).astype(int); t=q-i; u=t*t*t*(t*(t*6-15)+10); out=0
    for dx in (0,1):
        for dy in (0,1):
            for dz in (0,1):
                c=g[(i[...,0]+dx)%f[0],(i[...,1]+dy)%f[1],(i[...,2]+dz)%f[2]]; d=t-np.array([dx,dy,dz])
                w=(u[...,0] if dx else 1-u[...,0])*(u[...,1] if dy else 1-u[...,1])*(u[...,2] if dz else 1-u[...,2]); out=out+w*(c*d).sum(-1)
    return out
def cells(f,seed,soft=0,P=P):   # 1 at a cell's heart, 0 at its edge; soft: cells melt into one another
    f=three(f); r=np.random.default_rng(seed); pts=r.random((*f,3)); q=P*f; i=np.floor(q).astype(int); t=q-i; best=np.full(P.shape[:3],9.0); s=0
    for dx in (-1,0,1):
        for dy in (-1,0,1):
            for dz in (-1,0,1):
                c=pts[(i[...,0]+dx)%f[0],(i[...,1]+dy)%f[1],(i[...,2]+dz)%f[2]]+np.array([dx,dy,dz]); d=np.sqrt(((c-t)**2).sum(-1)); best=np.minimum(best,d)
                if soft: s=s+np.exp(-soft*d)
    return 1-np.minimum(-np.log(s)/soft if soft else best,1)
one=lambda v:(v-v.min())/(v.max()-v.min())
def spread(v,k):   # spread over the 256 steps by rank a little, so that a cover of 0.4 covers about 0.4 of the sky
    r=np.argsort(np.argsort(v.ravel())).reshape(v.shape)/(v.size-1); return v*(1-k)+r*k
pf=one(sum(perlin(4*2**k,10+k)*0.55**k for k in range(4))); wf=cells(4,20)*0.625+cells(8,21)*0.25+cells(16,22)*0.125; lo=wf*0.9
billows=spread(one(lo+pf*(1-lo)),0.6)
fine=spread(one(cells(8,30)*0.55+cells(16,31)*0.3+cells(28,32)*0.15),0.4)
Q=grid(256,256,16); rise=spread(one(one(cells((26,26,4),40,9,Q))*0.52+one(cells((15,15,3),41,9,Q))*0.50+one(perlin((3,3,1),42,Q)+perlin((7,7,2),43,Q)*0.6)*0.62),1)
A=np.zeros((N*16+2048,N*8),np.uint8)
for k,v in enumerate((billows,fine)):
    for z in range(N): y,x=divmod(z,8); A[(k*8+y)*N:(k*8+y+1)*N,x*N:(x+1)*N]=(v[:,:,z].T*255+0.5).astype('u1')
for z in range(16): y,x=divmod(z,2); A[1024+y*256:1280+y*256,x*256:x*256+256]=(rise[:,:,z].T*255+0.5).astype('u1')
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','art','cloudn.webp')
Image.fromarray(A).convert('RGB').save(out,quality=82,method=6); B=np.asarray(Image.open(out).convert('L')).astype(int); print(os.path.getsize(out),'bytes; off by at most',np.abs(B-A).max(),'mean',np.abs(B-A).mean().round(2))
