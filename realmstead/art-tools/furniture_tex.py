import numpy as np, sys
from PIL import Image
A,O=sys.argv[1:3]; op=lambda p:Image.open(p).convert('RGB')
op(A+'/Wood060/Wood060_1K-JPG_Color.jpg').rotate(90).save(O+'/wood.jpg',quality=95)   # its grain upright
Image.open(A+'/Wood060/Wood060_1K-JPG_Displacement.jpg').convert('L').rotate(90).save(O+'/woodn.png')
op(A+'/Fabric045/Fabric045_1K-JPG_Color.jpg').save(O+'/cloth.jpg',quality=95); Image.open(A+'/Fabric045/Fabric045_1K-JPG_Displacement.jpg').convert('L').save(O+'/clothh.png')
# a rug, knotted: a field of diamonds in a border, drawn knot by knot (so slanting lines go in steps), over a real weave
W,H=112,168; red=np.array([0.36,0.075,0.055]); blue=np.array([0.055,0.09,0.17]); cream=np.array([0.62,0.53,0.38]); ochre=np.array([0.50,0.29,0.08]); green=np.array([0.10,0.15,0.09])
g=np.zeros((H,W,3)); rs=np.random.RandomState(4)
for y in range(H):
    for x in range(W):
        e=min(x,W-1-x,y,H-1-y); c=red
        if e<3: c=blue
        elif e<5: c=ochre
        elif e<17:   # border: a row of stepped flowers
            c=blue; along=(y if min(x,W-1-x)<min(y,H-1-y) else x); a=abs((along%14)-6.5); b=abs(e-10.5); c=cream if a+b<2.2 else red if a+b<4.6 else ochre if abs(a+b-6)<0.9 else blue
        elif e<19: c=cream
        elif e<21: c=green
        else:
            u=x-(W-1)/2; v=y-(H-1)/2; per=42; vv=(v+per/2)%per-per/2; d=abs(u)*0.95+abs(vv)*1.35
            if d<4: c=cream
            elif d<8: c=blue
            elif d<11: c=ochre
            elif d<19: c=red*1.18
            elif d<21.5: c=cream
            elif d<25: c=blue
            else:
                q=abs(((abs(u)+3)%9)-4.5)+abs(((abs(v)+2)%9)-4.5); c=ochre if q<1.6 else red*0.82
        g[y,x]=c
g*=1+0.10*(rs.rand(H,1,1)-0.5)*2*0.7+0.12*(rs.rand(H,W,1)-0.5)   # dye lots by the row, and knot by knot
k=8; G=np.kron(g,np.ones((k,k,1)))   # 896 x 1344
w=np.asarray(op(A+'/Carpet015/Carpet015_1K-JPG_Color.jpg').convert('L'),float)/255; w=w/w.mean(); w=np.tile(w,(2,2))[:H*k,:W*k]
yy=np.arange(H*k)%k/k; xx=np.arange(W*k)%k/k; knot=(0.80+0.28*np.sin(np.pi*yy))[:,None]*(0.88+0.16*np.sin(np.pi*xx))[None,:]
G=G*(0.35+0.65*w[...,None])*knot[...,None]; wear=np.asarray(Image.fromarray((rs.rand(12,8)*255).astype(np.uint8)).resize((W*k,H*k),Image.BICUBIC),float)/255; G=G*(0.9+0.25*wear[...,None])+0.012*wear[...,None]
s=np.clip(G,0,1); s=np.where(s<0.0031308,s*12.92,1.055*s**(1/2.4)-0.055); Image.fromarray((s*255).astype(np.uint8)).save(O+'/rug.png')
# (edits182) for the tools made in tools.py: an old oak board, a smooth ash one (their grain level), and a log's sawn end cut out of its picture
from PIL import ImageOps
for n,o in (('Wood049','oak'),('Wood094','ash')): op(A+'/%s/%s_1K-JPG_Color.jpg'%(n,n)).save(O+'/%s.jpg'%o,quality=94); ImageOps.autocontrast(Image.open(A+'/%s/%s_1K-JPG_Displacement.jpg'%(n,n)).convert('L'),cutoff=1).save(O+'/%sh.png'%o)
e=op(A+'/TreeEnd004/TreeEnd004_1K-JPG_Color.jpg'); w,h=e.size; e.crop((int(w*0.24),int(h*0.22),int(w*0.80),int(h*0.78))).resize((768,768),Image.LANCZOS).save(O+'/end.jpg',quality=94)
