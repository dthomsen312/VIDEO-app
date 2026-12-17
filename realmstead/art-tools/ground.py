import numpy as np,json,glob
from PIL import Image
from scipy import ndimage as ni
M={f.split('/')[-1][:-4]:f for f in glob.glob('/home/claude/art/mvm/**/T_*.png',recursive=True)}
src='/home/claude/art/src/'
def op(p,s): return np.asarray(Image.open(p).convert('RGB').resize((s,s),Image.LANCZOS)).astype(np.float32)/255
def flat(a,sig,k):
    b=ni.gaussian_filter(a,(sig,sig,0),mode='wrap'); m=a.mean((0,1)); return np.clip(a*(1-k+k*m/np.maximum(b,.02)),0,1)
def ph(n,k=0.7): return flat(op(src+n+'_diff.jpg',1024),90,k),op(src+n+'_nor_gl.jpg',512),op(src+n+'_disp.jpg',512)[...,0]
def kit(n,k=0.5):
    a=op(M['T_'+n+'_BaseColor'],1024); nn=op(M['T_'+('Brick' if n=='RedBrick' else n)+'_Normal'],512); l=op(M['T_'+n+'_BaseColor'],512).mean(2); return flat(a,120,k),nn,np.clip((l-l.min())/(np.ptp(l)+1e-6),0,1)
def wood():
    a=Image.open(M['T_WoodTrim_BaseColor']).convert('RGB').crop((0,10,2048,560)).resize((1024,512),Image.LANCZOS); n=Image.open(M['T_WoodTrim_Normal']).convert('RGB').crop((0,10,2048,560)).resize((512,256),Image.LANCZOS)
    a=np.asarray(a).astype(np.float32)/255; n=np.asarray(n).astype(np.float32)/255; a=np.concatenate([a,np.roll(a[::-1],330,1)],0); m=n[::-1].copy(); m[...,1]=1-m[...,1]; n=np.concatenate([n,np.roll(m,165,1)],0); l=a[::2,::2].mean(2); lm=a@np.array([.35,.5,.15],np.float32); hue=np.array([1.30,.96,.62],np.float32); a=np.clip(a*.22+lm[...,None]*hue*.78,0,1)  # woodhue
    return flat(a,60,.4),n,np.clip((l-l.min())/np.ptp(l),0,1)
L=[('grass',ph('Grass004')),('dirt',ph('rocky_trail_02',.8)),('forest',ph('forrest_ground_01',.8)),('rock',ph('Rock030',.6)),('sand',ph('coast_sand_01',.85)),('snow',ph('Snow010A',.9)),('scree',ph('gray_rocks',.6)),('cobble',ph('cobblestone_floor_08',.6)),('brick',kit('Brick',.85)),('stone',kit('UnevenBrick',.75)),('plaster',kit('Plaster',.6)),('tiles',kit('RoundTiles',.6)),('wood',wood()),('thatch',ph('thatch_roof_angled',.7))]
mean=[];A=[];N=[]
for n,(a,nn,h) in L:
    lin=a**2.2; mean.append([round(float(x),4) for x in lin.mean((0,1))]); A.append(a); h=(h-np.quantile(h,.01))/(np.quantile(h,.99)-np.quantile(h,.01)+1e-6); N.append(np.dstack([nn[...,0],nn[...,1],np.clip(h,0,1)])); print(n,mean[-1],round(float(lin.std()),3))
for i in (0,7):
    Image.fromarray((np.concatenate(A[i:i+7],0)*255).astype('u1')).save(f'/home/claude/art/out/ground{i//7}.webp',quality=80,method=6)
Image.fromarray((np.concatenate(N,0)*255).astype('u1')).save('/home/claude/art/out/groundn.jpg',quality=87,subsampling=0)
json.dump(mean,open('/home/claude/art/out/mean.json','w'))
sh=np.concatenate([np.concatenate([x[::3,::3] for x in A[i:i+7]],1) for i in (0,7)],0); Image.fromarray((sh*255).astype('u1')).resize((1680,480)).save('/home/claude/art/groundsheet.jpg',quality=88)
