# The people's clothes for the game (edits204, parts/wear.js): the garments (garments/, README.md) draped over the artist's two
# townspeople, and those bodies cut into the parts that can be dyed and hidden, laid into
#   clothes.webp   squares of 512, one under the other: how bright the cloth is (150 of 255 its dye as it is)
#   clothesm.webp  the same squares, kept sharp: red how much is the second cloth (lining, band), green how much is leather or metal
#   clothes.json   n squares; b, for each body: parts (n name, c whose colour: 0 its own 1 coat 2 skin 3 hair 4 shirt 5 legs 6 head
#                  7 cape 8 apron, g the body's own group, d dyed from the squares, b a colour of its own), t the part of each triangle of the
#                  body's levels, f the same for its far shapes (art/crowd.json), hide the parts out of sight beneath a garment, g the garments.
# python -I pack.py <dye.png> <folder with the garments' .npz>... <out folder>
import sys,os,json,base64,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from base import Body
from isl import islands
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); DYE,OUT=sys.argv[1],sys.argv[-1]; SRC=sys.argv[2:-1]; S=512
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
page=open(os.path.join(ROOT,'public','index.html')).read(); i=page.index('window.PEOPLE_LOD=')+18; LOD=json.JSONDecoder().raw_decode(page[i:])[0]; CR=json.load(open(os.path.join(ROOT,'public','art','crowd.json')))
# what each island of the artist's clothes picture is: whose colour it takes (isl.py lists them); left away: his shoulder straps and pins, her straps and buckles
CLOTH={'peasant_m':({1:[0,1,*range(6,22),26,27,*range(30,35)],4:[2,3,24,25],5:[4,5]},[22,23,28,29],lambda q:np.isin(q,[20,21])),
       'peasant_f':({1:[10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,28,30,31,34,35,42,43,48,73,74,75,88,89],4:[2,3,27,29,32,33,36,37,*range(49,70),56,57,71,72],2:[0,1,4,5]},[6,7,8,9],lambda q:(q>=15)&(q<=39))}
NAME={0:'own',1:'coat',2:'skin',3:'hair',4:'shirt',5:'legs'}; SLOT=dict(kirtle=1,tunic=1,robe=1,apron=8,leather=8,coif=6,hat=6,cap=6,veil=6,cape=7,hood=7)
CELL=dict(kirtle=(512,256),robe=(512,256),tunic=(512,128),apron=(256,256),cape=(256,256),hood=(256,256),veil=(256,256),hat=(256,128),cap=(128,128),coif=(128,128))
garm={}
for d in SRC:
    for p in sorted(glob.glob(os.path.join(d,'*_[mf].npz'))):
        n=os.path.basename(p)[:-4]; k,sx=n[:-2],n[-1]
        if k in SLOT: garm[('peasant_'+sx,k)]=dict(np.load(p))
# ---- the squares: the body's dyes first, the far bodies' dyes second (their cells as in crowd.webp), the garments in what is free ----
tiles=[np.zeros((S,S,3),np.uint8) for _ in range(2)]; tiles[0][:]=np.array(Image.open(DYE).convert('RGB').resize((S,S),Image.LANCZOS)); tiles[1][...,0]=120
free=[(1,256,256,256,256),(1,384,0,128,256)]; place={}
def room(w,h):
    for j,(t,x,y,W,H) in enumerate(free):
        if W>=w and H>=h:
            free.pop(j)
            if H>h: free.insert(j,(t,x,y+h,W,H-h))
            if W>w: free.insert(j,(t,x+w,y,W-w,h))
            free.sort(key=lambda f:f[3]*f[4]); return t,x,y
    tiles.append(np.zeros((S,S,3),np.uint8)); tiles[-1][...,0]=120; free.append((len(tiles)-1,0,0,S,S)); return room(w,h)
PAD=4; sheets={}
for key in sorted(garm,key=lambda k:(-CELL[k[1]][0]*CELL[k[1]][1],k)):
    G=garm[key]; w,h=CELL[key[1]]; im=G['pic']; sig=hash(im.tobytes())
    if sig in sheets: place[key]=sheets[sig]; continue
    t,x,y=room(w,h); a=np.asarray(Image.fromarray(im).resize((w-2*PAD,h-2*PAD),Image.BOX if im.shape[0]>h else Image.LANCZOS)); tiles[t][y:y+h,x:x+w]=np.pad(a,((PAD,PAD),(PAD,PAD),(0,0)),'edge'); place[key]=sheets[sig]=(t,x+PAD,y+PAD,w-2*PAD,h-2*PAD)
J={'n':0,'b':{}}
for k in ('peasant_m','peasant_f'):
    B=Body(k); L=islands(B); q=B.pieces(); n=len(B.I); own={g for (b,g) in garm if b==k}; kind=np.zeros(n,int); gone=np.zeros(n,bool); slots,away,straps=CLOTH[k]
    for i,g in enumerate(B.parts): kind[B.G==i]=3 if 'Hair' in g else 2 if ('Regular_' in g or 'Superhero_' in g) else 0
    cloth=B.G==0; kind[cloth]=1
    for c,ids in slots.items(): kind[cloth&np.isin(L,ids)]=c
    gone[cloth&np.isin(L,away)]=True; gone|=cloth&straps(q)&~np.isin(L,sum(slots.values(),[])); strap=gone.copy()
    # a part: one group, one colour, hidden by the same garments; groups of few triangles go to the likest part that is not hidden by more
    gs=sorted(own); H=np.zeros((n,len(gs)),bool)
    for j,g in enumerate(gs): H[:,j]=garm[(k,g)]['hide']
    # nobody goes without a skirt, tunic or gown: what every one of them hides is never seen
    base=[j for j,g in enumerate(gs) if g in ('kirtle','tunic','robe')]
    if base: gone|=H[:,base].all(1)
    # nor his shirt within the coat's own sleeves (white specks stood out of the shoulders)
    if k=='peasant_m': gone|=cloth&(kind==4)&(np.abs(B.P[B.I][:,:,0]).max(1)<0.306)
    room_for=24-len(gs); code=(H*(1<<np.arange(len(gs)))).sum(1)
    def group(code): return np.unique(np.stack([B.G,kind,code],1)[~gone],axis=0,return_inverse=True,return_counts=True)
    while True:
        u,inv,ct=group(code)
        # (a handful of triangles goes to the part most like it)
        few=[a for a in np.argsort(ct) if ct[a]<12 and any(b!=a and u[b][0]==u[a][0] and u[b][1]==u[a][1] for b in range(len(u)))]
        if few:
            a=few[0]; g0,k0,c0=u[a]; b=min((b for b in range(len(u)) if b!=a and u[b][0]==g0 and u[b][1]==k0),key=lambda b:(bin(u[b][2]^c0).count('1'),-ct[b])); code[(B.G==g0)&(kind==k0)&(code==c0)&~gone]=u[b][2]; continue
        if len(u)<=room_for: break
        o=np.argsort(ct); done=False
        for a in o:
            g0,k0,c0=u[a]; T=[b for b in range(len(u)) if b!=a and u[b][0]==g0 and u[b][1]==k0 and (u[b][2]&~c0)==0]
            if T: b=max(T,key=lambda b:(bin(u[b][2]).count('1'),ct[b])); code[(B.G==g0)&(kind==k0)&(code==c0)&~gone]=u[b][2]; done=True; break
        if not done: raise SystemExit(f'{k}: {len(u)} parts, room for {room_for}')
    part=np.full(n,255,np.uint8); part[~gone]=inv.reshape(-1); parts=[]; hide={g:[] for g in gs}; tints=[None]*len(B.parts)
    src=json.JSONDecoder().raw_decode(open(os.environ.get('RS_ORIG',os.path.join(ROOT,'parts','orig.html'))).read().split('/*PACK*/',1)[1])[0]['bodies'][k]['groups']
    for i,(g,c,h) in enumerate(u):
        d=int(g==0); p=dict(n=NAME[c]+str(i),c=int(c),g=int(g),d=d)
        if k=='peasant_m' and c==4: p['z']=-0.005   # (his rolled sleeves lie on bare arms: WPULL's 2 cm would sink them)
        if c==0 and src[g].get('tint'): p['b']=src[g]['tint']
        if d and c==2: p['b']='#b18160'
        parts.append(p)
        for j,x in enumerate(gs):
            if h>>j&1: hide[x].append(i)
    print(k,len(u),'parts',len(gs),'garments',[(parts[i]['n'],int(ct[i]),[gs[j] for j in range(len(gs)) if u[i][2]>>j&1]) for i in range(len(u))],'left away',int(gone.sum()))
    # points strewn over the body as made: where, which way, on which triangle, at which place of the picture
    rng=np.random.default_rng(7); A=B.P[B.I]; nr=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]); ar=np.linalg.norm(nr,axis=1); m=np.maximum(3,np.ceil(ar/ar.sum()*260000)).astype(int); T=np.repeat(np.arange(n),m); r=rng.random((len(T),2)); f=r.sum(1)>1; r[f]=1-r[f]; w=np.stack([1-r.sum(1),r[:,0],r[:,1]],1)
    PP=(A[T]*w[:,:,None]).sum(1); NN=(B.N[B.I[T]]*w[:,:,None]).sum(1); UU=(B.U[B.I[T]]*w[:,:,None]).sum(1)
    # (what a far shape's triangle is, is asked of the piece its corners belong to: a sleeve and the shirt a finger's breadth beneath it
    # are not told apart by nearness. The far bodies' straps have grown into the coat beneath them:
    # there they are the coat; a strap with no coat near it, at her thigh, is left away: -1)
    pc=np.zeros(B.n,int); pc[B.I.reshape(-1)]=np.repeat(q,3); none=np.array([p for p in range(q.max()+1) if strap[q==p].all()],int); trees={}
    for far in (0,1):
        for g in range(len(B.parts)):
            M=(B.G[T]==g)&~(strap[T]&bool(far)); X=np.concatenate([PP[M],NN[M]*0.02],1); C=kind[T[M]]==1; C=C if C.any() else C|True; trees[far,g]=(cKDTree(np.concatenate([X,q[T[M]][:,None]*5.0],1)),cKDTree(X[C]),np.where(M)[0],np.where(M)[0][C])
    def near(P,N,g,v3,far=0):
        a=pc[v3]; c=np.where(a[:,1]==a[:,2],a[:,1],a[:,0]); X=np.concatenate([P,N*0.02],1); t,t0,ids,ids0=trees[far,g]; o=ids[t.query(np.concatenate([X,c[:,None]*5.0],1))[1]]; m=np.isin(c,none)
        if far and m.any(): dd,ii=t0.query(X[m]); o[m]=np.where(dd>0.06,-1,ids0[ii])
        return o
    W3=np.array([[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.46,.46,.08],[.46,.08,.46],[.08,.46,.46]])
    def of(I,G,N=None,far=0):
        out=np.full(len(I),255,np.uint8)
        for g in np.unique(G):
            t=np.where(G==g)[0]; P=(B.P[I[t]][:,None]*W3[None,:,:,None]).sum(2); Q=((B.N[I[t]] if N is None else N[t])[:,None]*W3[None,:,:,None]).sum(2); s=near(P.reshape(-1,3),Q.reshape(-1,3),g,np.repeat(I[t],len(W3),0),far); c=np.where(s<0,255,part[T[s]]).reshape(len(t),-1); out[t]=[np.bincount(x,minlength=256).argmax() for x in c]
        return out
    lods=[part]
    for l in LOD[k]:
        I=np.frombuffer(base64.b64decode(l['i']),np.uint32 if l.get('i32') else np.uint16).astype(int).reshape(-1,3); G=np.zeros(len(I),int)
        for i,(s0,c0) in enumerate(l['g']): G[s0//3:(s0+c0)//3]=i
        lods.append(of(I,G))
    far=[]; dye=tiles[0].astype(float)
    for lv,f in enumerate(CR[k]):
        v=np.frombuffer(base64.b64decode(f['v']),np.uint16).astype(int); x=np.frombuffer(base64.b64decode(f['x']),np.uint16).astype(int).reshape(-1,3); g=np.frombuffer(base64.b64decode(f['p']),np.uint8)[x[:,0]].astype(int); uv=np.frombuffer(base64.b64decode(f['u']),np.uint16).reshape(-1,2)/65535.0*S
        nn=np.frombuffer(base64.b64decode(f['m']),np.int8).reshape(-1,3)/127.0; pt=of(v[x],g,nn[x],1)
        if k=='peasant_m': pt[np.isin(pt,[i for i,p in enumerate(parts) if p['c']==4])&(np.abs(B.P[v[x]][:,:,0]).max(1)<0.306)]=255   # (his shirt within the coat's own sleeves: in the plainest shape a tip of it stood out of the shoulder)
        far.append({'t':b64(pt),'d':[0,0],'l':1})
        # their dyes, dot by dot, from the same place on the body as made, and carried a few dots past each piece's edge
        cell=np.zeros((S,S,3)); hit=np.zeros((S,S),bool); lo=np.floor(uv.min(0)-6).astype(int).clip(0); hi=np.ceil(uv.max(0)+6).astype(int).clip(0,S)
        for t in np.where(g==0)[0]:
            a=uv[x[t]]; l0=np.floor(a.min(0)-0.5).astype(int).clip(0); h0=np.ceil(a.max(0)+0.5).astype(int).clip(0,S); yy,xx=np.mgrid[l0[1]:h0[1],l0[0]:h0[0]]; P=np.stack([xx+.5,yy+.5],-1).reshape(-1,2); M=np.stack([a[1]-a[0],a[2]-a[0]],1)
            if abs(np.linalg.det(M))<1e-9: continue
            st=np.linalg.solve(M,(P-a[0]).T).T; w=np.stack([1-st.sum(1),st[:,0],st[:,1]],1); ok=(w>-0.08).all(1)
            if not ok.any(): continue
            w=w[ok].clip(0); w/=w.sum(1)[:,None]; s=near(w@B.P[v[x[t]]],w@nn[x[t]],0,np.repeat(v[x[t]][None],len(w),0),1); u2=(UU[s]*S-0.5).clip(0,S-1.001); a0=u2.astype(int); fr=(u2-a0)[:,:,None]; d=lambda i,j:dye[(a0[:,1]+j).clip(0,S-1),(a0[:,0]+i).clip(0,S-1)]; c=d(0,0)*(1-fr[:,0])*(1-fr[:,1])+d(1,0)*fr[:,0]*(1-fr[:,1])+d(0,1)*(1-fr[:,0])*fr[:,1]+d(1,1)*fr[:,0]*fr[:,1]
            r0=P[ok].astype(int); cell[r0[:,1],r0[:,0]]=c; hit[r0[:,1],r0[:,0]]=True
        ys,xs=np.where(hit); gy,gx=np.mgrid[lo[1]:hi[1],lo[0]:hi[0]]; Q=np.stack([gy.ravel(),gx.ravel()],1); c=128 if lv else 256; mid=((uv.min(0)+uv.max(0))/2).astype(int); box=np.array([mid[1]//c*c,mid[0]//c*c]); Q=Q[(Q[:,0]>=box[0])&(Q[:,1]>=box[1])]; Q=Q[(Q[:,0]<box[0]+c)&(Q[:,1]<box[1]+c)]; s=cKDTree(np.stack([ys,xs],1)).query(Q)[1]; tiles[1][Q[:,0],Q[:,1]]=np.clip(cell[ys[s],xs[s]]+.5,0,255)
    gout={}
    for g in gs:
        G=garm[(k,g)]; t,px,py,pw,ph=place[(k,g)]; lv=[]
        for l in range(3):
            P,N,U,F=G[f'P{l}'],G[f'N{l}'],G[f'U{l}'],G[f'F{l}']; lo=P.min(0); sc=np.maximum(1e-9,(P.max(0)-lo)/65535); w=np.asarray(G[f'sw{l}'],float); w=w/w.sum(1)[:,None]; w8=np.floor(w*255).astype(int); w8[np.arange(len(w8)),w.argmax(1)]+=255-w8.sum(1)
            u=np.stack([(px+U[:,0].clip(0,1)*pw)/S,(py+U[:,1].clip(0,1)*ph)/S],1); N=N/np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None]
            lv.append(dict(n=len(P),lo=[round(float(v),6) for v in lo],sc=[float('%.9g'%v) for v in sc],p=b64(np.round((P-lo)/sc).astype(np.uint16)),m=b64(np.round(N*127).astype(np.int8)),u=b64(np.round(u*65535).astype(np.uint16)),j=b64(G[f'sj{l}'].astype(np.uint8)),w=b64(w8.astype(np.uint8)),x=b64(F.astype(np.uint16))))
        gout[g]=dict(c=SLOT[g],l=t,lv=lv); print('  ',g,'triangles',[len(G[f'F{l}']) for l in range(3)],'corners',[len(G[f'P{l}']) for l in range(3)],'hides',int(G['hide'].sum()),'at',place[(k,g)])
    J['b'][k]=dict(parts=parts,t=[b64(p) for p in lods],f=far,hide=hide,g=gout)
J['n']=len(tiles); A=np.concatenate(tiles,0); os.makedirs(OUT,exist_ok=True)
Image.fromarray(np.stack([A[...,0]]*3,-1)).save(os.path.join(OUT,'clothes.webp'),quality=88,method=6); Image.fromarray(np.stack([A[...,1],A[...,2],np.zeros_like(A[...,0])],-1)).save(os.path.join(OUT,'clothesm.webp'),lossless=True,method=6,quality=100)
json.dump(J,open(os.path.join(OUT,'clothes.json'),'w'),separators=(',',':')); print(len(tiles),'squares',{f:os.path.getsize(os.path.join(OUT,f)) for f in ('clothes.webp','clothesm.webp','clothes.json')})
if os.environ.get('SHOW'): Image.fromarray(np.concatenate(tiles,1)).save(os.environ['SHOW'])
