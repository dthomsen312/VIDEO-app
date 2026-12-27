# The surface pictures that were drawings (stone, rubble, lime, tiles, timber, every bark) made from photographs, three more
# (log ends, bark for logs, woven cloth), and the leaves' colour run out past their edges, so no leaf has a dark rim.
# usage: python photos.py <downloads> <out>     (reads the art as it stands in public/art; all CC0)
#   <downloads>/tx: Poly Haven 1k  <name>_diff.jpg _nor.* _disp.*    <downloads>/acg/<Id>: ambientCG 1K-JPG, unzipped
import sys,os,glob,json
import numpy as np
from PIL import Image
from scipy import ndimage as ni
D,O=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; ART=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','art')+'/'
G,H=1024,512; LUM=np.array([.28,.62,.10])
def op(p,s): return np.asarray(Image.open(p).convert('RGB').resize((s,s),Image.LANCZOS)).astype(np.float32)/255
def one(n,k):
    f=glob.glob(D+'tx/'+n+'_'+k+'.*') if k in('diff','nor','disp') and not n[0].isupper() else glob.glob(D+'acg/'+n+'/*'+{'diff':'Color','nor':'NormalGL','disp':'Displacement'}[k]+'.jpg'); return f[0] if f else None
def flat(a,sig,k):   # its large stains evened out, so the picture does not show where it repeats
    b=ni.gaussian_filter(a,(sig,sig,0),mode='wrap'); m=a.mean((0,1)); return np.clip(a*(1-k+k*m/np.maximum(b,.02)),0,1)
def calm(a,k,s=1.1):   # the finest grain taken down by k: what is smaller than a finger reads as noise, not as detail
    b=ni.gaussian_filter(a,(s,s,0),mode='wrap'); return b+(a-b)*(1-k)
def tame(a,k):   # light and dark drawn together by k, about the mean
    m=a.mean((0,1)); return np.clip(m+(a-m)*(1-k),0,1)
def photo(n,sig=90,k=.5,c=.35,t=0.,rot=0):
    a=flat(op(one(n,'diff'),G),sig,k); a=tame(calm(a,c),t); nn=op(one(n,'nor'),H); d=one(n,'disp'); h=op(d,H).mean(2) if d else op(one(n,'diff'),H).mean(2)
    if rot: a=np.rot90(a).copy(); nn=np.rot90(nn).copy(); h=np.rot90(h).copy(); x,y=nn[...,0].copy(),nn[...,1].copy(); nn[...,0],nn[...,1]=1-y,x
    return a,nn,h
def ends():
    # four cut ends in one picture: two with their bark on, two hewn. The colour runs out past the rim
    A=np.zeros((G,G,3),np.float32); N=np.zeros((H,H,3),np.float32)+np.array([.5,.5,1.]); Z=np.zeros((H,H),np.float32)
    for q,n in enumerate(('TreeEnd002','TreeEnd003','TreeEnd001','TreeEnd005')):
        s=G//2; a=op(one(n,'diff'),1024); m=op(glob.glob(D+'acg/'+n+'/*Opacity.jpg')[0],1024).mean(2)>.5; m=ni.binary_erosion(ni.binary_fill_holes(m),iterations=3)
        i=ni.distance_transform_edt(~m,return_distances=False,return_indices=True); a=a[i[0],i[1]]; y,x=np.nonzero(m); cx,cy=(x.min()+x.max())/2,(y.min()+y.max())/2; r=max(np.ptp(x),np.ptp(y))/2
        def to(b,S):   # the rim brought to a circle that fills 0.94 of its quarter
            yy,xx=np.mgrid[0:S,0:S]; u,v=(xx+.5)/S*2-1,(yy+.5)/S*2-1; an=np.arctan2(v,u); rad=np.hypot(u,v)/.94
            R=np.array([np.max(np.nonzero(m[np.clip((cy+np.arange(620)*np.sin(t)).astype(int),0,1023),np.clip((cx+np.arange(620)*np.cos(t)).astype(int),0,1023)])[0]) for t in np.linspace(-np.pi,np.pi,181)]).astype(float); R=ni.gaussian_filter1d(R[:-1],2,mode='wrap'); R=np.append(R,R[0])
            rr=np.interp(an,np.linspace(-np.pi,np.pi,181),R)*np.minimum(rad,1.06); f=b.shape[0]/1024
            return np.stack([ni.map_coordinates(b[...,c],[(cy+np.sin(an)*rr)*f,(cx+np.cos(an)*rr)*f],order=1,mode='nearest') for c in range(b.shape[2])],-1)
        oy,ox=(q//2)*s,(q%2)*s; A[oy:oy+s,ox:ox+s]=to(calm(a,.2),s); nn=op(one(n,'nor'),1024)[i[0],i[1]]; hs=H//2; N[oy//2:oy//2+hs,ox//2:ox//2+hs]=to(nn,hs); Z[oy//2:oy//2+hs,ox//2:ox//2+hs]=to(a.mean(2,keepdims=True),hs)[...,0]
    return A,N,Z
def layer(a,nn,h):
    h=(h-np.quantile(h,.01))/(np.quantile(h,.99)-np.quantile(h,.01)+1e-6); return a,np.dstack([nn[...,0],nn[...,1],np.clip(h,0,1)])
old0,old1=Image.open(ART+'ground0.webp').convert('RGB'),Image.open(ART+'ground1.webp').convert('RGB'); oldn=Image.open(ART+'groundn.jpg').convert('RGB')
def kept(i): im,k=(old0,i) if i<7 else (old1,i-7); w=im.width; a=np.asarray(im.crop((0,k*w,w,k*w+w))).astype(np.float32)/255; w=oldn.width; return a,np.asarray(oldn.crop((0,i*w,w,i*w+w))).astype(np.float32)/255
if 'surf' in sys.argv[3:] or len(sys.argv)<4:
    L=[kept(i) for i in range(7)]
    L=[(calm(a,k),n) for (a,n),k in zip(L,(.35,.4,.45,.35,.4,0,.4))]
    L+=[(calm(kept(7)[0],.3),kept(7)[1]),layer(*photo('medieval_blocks_03',90,.45,.45,.1)),layer(*photo('stone_wall',90,.5,.35,.12)),layer(*photo('painted_plaster_wall',120,.6,.3)),layer(*photo('clay_roof_tiles_03',120,.5,.35)),layer(*photo('Wood092',150,.45,.1,0,1)),(calm(kept(13)[0],.4),kept(13)[1])]
    L+=[layer(*ends()),layer(*photo('Bark002',90,.5,.25,.05,1)),layer(*photo('Fabric045',60,.8,.1))]
    lin=lambda a: np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4); mean=[[round(float(x),4) for x in lin(a.astype(np.float64)).mean((0,1))] for a,_ in L]
    for i,(p,q) in enumerate(((0,7),(7,14),(14,17))): Image.fromarray((np.concatenate([a for a,_ in L[p:q]],0)*255+.5).astype('u1')).save(O+f'ground{i}.webp',quality=82,method=6)
    Image.fromarray((np.concatenate([n for _,n in L],0)*255+.5).astype('u1')).save(O+'groundn.jpg',quality=80,subsampling=0)
    json.dump(mean,open(O+'mean.json','w')); print('TMEAN='+json.dumps(mean)); print('spread',[round(float((a@LUM).std()/(a@LUM).mean()),3) for a,_ in L])
def birch():
    R=np.random.default_rng(7); S=512
    def nz(sy,sx): z=ni.gaussian_filter(R.standard_normal((S,S)),(sy,sx),mode='wrap'); return z/z.std()
    b=.80+.045*nz(26,9)+.03*nz(3,14)+.02*nz(1.2,7); rgb=np.stack([b,b*.965,b*.90],-1); rgb+=np.clip(nz(40,12)-.7,0,2)[...,None]*np.array([.03,-.02,-.05]); h=.6+.05*nz(3,14); d=np.zeros((S,S))
    yy,xx=np.mgrid[0:S,0:S]
    def dash(x,y,w,t,k):
        dx=(xx-x+S/2)%S-S/2; dy=(yy-y+S/2)%S-S/2; q=np.clip(1-(dx/w)**2,0,1)**.7*t; return k*np.clip(1.4-np.abs(dy+1.5*np.sin(dx*.07+y))/np.maximum(q,1e-3),0,1)*(np.abs(dx)<w)
    for _ in range(190): d=np.maximum(d,dash(R.integers(S),R.integers(S),R.uniform(7,34),R.uniform(.9,2.0),R.uniform(.35,.8)))
    for _ in range(7): d=np.maximum(d,dash(R.integers(S),R.integers(S),R.uniform(40,85),R.uniform(6,15),.92))
    d=ni.gaussian_filter(d,.7,mode='wrap')*(.86+.14*np.clip(nz(1.5,3),-1,1)); rgb=rgb*(1-d[...,None])+np.array([.20,.165,.14])*d[...,None]; h=h-.35*d; gy,gx=np.gradient(ni.gaussian_filter(h,.8,mode='wrap')); n=np.stack([-gx*7,gy*7,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=2,keepdims=True); return np.clip(rgb,0,1).astype(np.float32),(n*.5+.5).astype(np.float32)
if 'bark' in sys.argv[3:] or len(sys.argv)<4:
    old=Image.open(ART+'bark.jpg').convert('RGB'); om=[(np.asarray(old.crop((0,i*512,512,i*512+512)))/255.)**2 for i in range(5)]; print('old bark means',[np.round(x.mean((0,1)),3).tolist() for x in om])
    def bk(n,want,c=.25,k=.5): a=calm(flat(op(one(n,'diff'),512),60,k),c); m=(a**2).mean((0,1)); a=np.sqrt(np.clip(a**2*(np.array(want)/m),0,1)); nn=op(one(n,'nor'),512); return a,nn
    B=[bk('Bark002',(.150,.112,.080)),birch(),bk('Bark004',(.175,.118,.085)),bk('palm_bark',(.165,.130,.095)),bk('bark_willow_02',(.150,.130,.108))]
    Image.fromarray((np.concatenate([a for a,_ in B],0)*255+.5).astype('u1')).save(O+'bark.jpg',quality=86); Image.fromarray((np.concatenate([n for _,n in B],0)*255+.5).astype('u1')).save(O+'barkn.jpg',quality=80,subsampling=0)
if 'leaf' in sys.argv[3:] or len(sys.argv)<4:
    c=np.asarray(Image.open(ART+'leaf.jpg').convert('RGB')).astype(np.float32)/255; al=np.asarray(Image.open(ART+'leafa.jpg').convert('L')).astype(np.float32)/255; S=512; out=[]
    for i in range(c.shape[0]//S):
        a,m=c[i*S:i*S+S].copy(),al[i*S:i*S+S]; k=ni.binary_erosion(m>.75,iterations=2); k=k if k.sum()>800 else m>.6
        # thin things (stalks, needles) would be lost by paring them: there the opaque heart is kept as it is
        thin=(m>.6)&~ni.binary_dilation(k,iterations=4); k|=thin; j=ni.distance_transform_edt(~k,return_distances=False,return_indices=True); a=a[j[0],j[1]]
        if i<2:   # broad leaves: each leaf one soft tone with its rib, not stripes
            lb,n=ni.label(m>.4); mean=ni.mean(a[...,0],lb,range(1,n+1)); g=np.concatenate([[.8],mean])[lb]; g=g[j[0],j[1]]; s=ni.gaussian_filter(a[...,0],1.6); a=np.repeat((g+(s-g)*.62)[...,None],3,2)
        out.append(a)
    Image.fromarray((np.clip(np.concatenate(out,0),0,1)*255+.5).astype('u1')).save(O+'leaf.jpg',quality=88,subsampling=0)
