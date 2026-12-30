# the artist's clothes picture (peasant_m, peasant_f) as a dye picture: RED how bright the cloth is (150 = its dye as it is), GREEN the second cloth, BLUE leather and metal
# python -I dye.py <out.png>   (then pack.py)
import sys,os,io,base64; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from base import Body,pack
from isl import islands
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as edt
S=1024; b=pack()['bodies']['peasant_m']; T=np.array(Image.open(io.BytesIO(base64.b64decode(b['tex'][b['groups'][0]['t']].split(',',1)[1]))).convert('RGB').resize((S,S),Image.LANCZOS)).astype(float); LUM=T@np.array([0.3,0.55,0.15])
def mask(B,L,ids):
    m=Image.new('L',(S,S),0); d=ImageDraw.Draw(m)
    for t in np.where(np.isin(L,ids))[0]: d.polygon([tuple(x*S) for x in B.U[B.I[t]]],fill=255)
    return np.array(m)>0
def part(m,gain,soft,lo=0.5,hi=1.45,wide=0):
    # the painted light and shade against the piece's own middle tone; soft: how much its smallest spots are smoothed (the darkest pieces hold little but noise)
    W=m.astype(float); f=lambda s:G(LUM*W,s)/np.maximum(1e-3,G(W,s)); L=np.where(m,LUM,0); a=f(soft) if soft else LUM; med=np.median(a[m]); D=(a+med*0.12)/(med*1.12)
    if wide: D=D/((f(wide)+med*0.12)/(med*1.12))**0.6
    return np.clip(D**gain,lo,hi)
R=np.full((S,S),1.0); GR=np.zeros((S,S)); BL=np.zeros((S,S)); COV=np.zeros((S,S),bool)
Bm,Bf=Body('peasant_m'),Body('peasant_f'); Lm,Lf=islands(Bm),islands(Bf)
M=[ # body, islands, gain, soft, second cloth, leather
 (Bm,Lm,[0,1],1.0,0.7,0,0),(Bm,Lm,[2,3,24,25],0.55,2.2,0,0),(Bm,Lm,[4,5],0.42,2.6,0,0),(Bm,Lm,[6,7,33,34,8,9,10,11,20,21,27,30,31,32],0.8,1.0,0,1),(Bm,Lm,list(range(12,20)),0.6,1.0,0,1),(Bm,Lm,[26],1.0,0.6,0,1),
 (Bf,Lf,[16,17,18,19,26,31,34,35,42,43,28,30],0.75,1.2,0,0),(Bf,Lf,[22,23,24,25],0.4,2.4,1,0),(Bf,Lf,[36,37],0.9,0.8,0,0),(Bf,Lf,[2,3],1.0,0.8,0,0),(Bf,Lf,[0,1,4,5],0.45,2.0,0,0),(Bf,Lf,[6,7,8,9],0.45,2.4,0,0)]
rest=[i for i in range(Lf.max()+1) if i not in sum([m[2] for m in M if m[0] is Bf],[]) and not (Lf==i).sum()==0]
for i in rest:
    if set(np.unique(Lf[Lf==i]))==set(): continue
    t=np.where(Lf==i)[0]; x=np.abs(Bf.P[Bf.I[t],0]).mean()
    if x>0.4: M.append((Bf,Lf,[i],0.5,1.2,0,0))
for B,L,ids,gain,soft,g,b in M:
    # every island for itself: the two sides of a sleeve are not one shade in the painting
    for i in ids:
        m=mask(B,L,[i])
        if m.sum()<40: continue
        d=part(m,gain,soft); R[m]=d[m]; GR[m]=g; BL[m]=b; COV|=m
# the brown bands round the shirt's neck, its hem and its sleeves are its second cloth
m=mask(Bm,Lm,[0,1]); hue=(T[...,0]-T[...,2])/np.maximum(8,LUM); band=G(((LUM<np.median(LUM[m])*0.72)&(hue>0.35)&m).astype(float),1.6)>0.5; GR[band]=1
L=LUM.copy(); r=band
if r.any(): md=np.median(L[r]); R[r]=np.clip(((L[r]+md*0.15)/(md*1.15))**0.8,0.6,1.35)
near=edt(~COV,return_distances=False,return_indices=True); far=edt(~COV); keep=far<14
out=np.stack([np.clip(R*150,0,255),GR*255,BL*255],-1); out=np.where(COV[...,None],out,out[near[0],near[1]]); im=Image.fromarray(out.astype(np.uint8)).resize((512,512),Image.LANCZOS); im.save(sys.argv[1])
