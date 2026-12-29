# The horse: Lyndon Daniels' "Realtime Rancher's 3D Model Pack" (CC0, https://opengameart.org/content/realtime-ranchers-3d-model-pack), a heavy cob
# modelled and painted from photographs, but standing still and with no bones. Here it is made a riding horse (longer in the leg, narrower, smaller
# feet), given a skeleton that takes the motions of the horse it replaces (Quaternius, CC0: the bones' names are kept), plainer shapes for farther off,
# its painting turned into one that takes any coat (light and dark only, the white of its face and feet evened out), and its tack: saddle, blanket,
# girth, stirrups, breast strap and bridle, cut to its own hide and moved by the same bones.
# Run: HORSE_TMP=<a folder of its own> <blender python> -I art-tools/horse.py shapes <folder with the pack's horse.zip unpacked> public/art
# (Blender: the bones' weights and the plainer shapes), then the same with `all` for `shapes` (numpy and scipy alone: everything else, a second or two);
# its painting: art-tools/horse_tex.py
import sys,os,json,struct,math,numpy as np
WHAT,SRC,OUT=sys.argv[-3:]; TMP=os.environ['HORSE_TMP']
if WHAT=='shapes': import bpy
S=.177
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
# ---- the pack's file ----
def obj(f):
    V=[];T=[];G={};cur=None
    for l in open(f,errors='ignore'):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': T.append([float(x) for x in p[1:3]])
        elif p[0]=='o': cur=p[1]
        elif p[0]=='f': G.setdefault(cur,[]).append([([int(a) if a else 1 for a in c.split('/')]+[1])[:2] for c in p[1:]])
    return np.array(V),np.array(T),G
# ---- its joints, in the pack's units (x to its left, y up, z forward) ----
J0={'Body':(0,1.6,-.6),'Back':(0,2.1,-2.5),'Torso':(0,1.9,-1.5),'Torso2':(0,1.7,.2),'Torso3':(0,1.7,1.8),'Neck1':(0,1.75,3.05),'Neck2':(0,2.45,4.2),'Neck3':(0,3.05,5.25),'Head':(0,3.55,6.25),
 'Ear1':(.42,3.75,6.75),'Tail1':(0,2.35,-4.35),'Tail2':(0,1.75,-4.95),'Tail3':(0,1.0,-5.3),'Tail4':(0,.1,-5.45),'Tail5':(0,-.9,-5.5),'Tail6':(0,-1.9,-5.5),'Tail7':(0,-2.8,-5.5),
 'FrontShoulder':(.72,2.35,1.95),'FrontUpperLeg':(1.13,-.85,2.6),'FrontLowerLeg':(1.13,-2.62,2.12),'FF':(1.13,-4.0,1.82),'FT':(1.13,-5.0,2.5),
 'BackLeg':(.8,1.55,-3.2),'BackUpperLeg':(1.12,-.2,-2.55),'BackLowerLeg':(1.1,-2.05,-3.35),'FFB':(1.1,-3.95,-2.85),'FTB':(1.1,-5.0,-1.5)}
PAR={'Body':None,'Back':'Body','Torso':'Back','Torso2':'Torso','Torso3':'Torso2','Neck1':'Torso3','Neck2':'Neck1','Neck3':'Neck2','Head':'Neck3','Ear1':'Head','Tail1':'Back','FrontShoulder':'Torso3','FrontUpperLeg':'FrontShoulder','FrontLowerLeg':'FrontUpperLeg','FF':'FrontLowerLeg','BackLeg':'Back','BackUpperLeg':'BackLeg','BackLowerLeg':'BackUpperLeg','FFB':'BackLowerLeg'}
for i in range(2,8): PAR['Tail%d'%i]='Tail%d'%(i-1)
SIDED=('Ear1','FrontShoulder','FrontUpperLeg','FrontLowerLeg','FF','BackLeg','BackUpperLeg','BackLowerLeg','FFB','FT','FTB')
AX=[('F',['FrontUpperLeg','FrontLowerLeg','FF','FT']),('B',['BackUpperLeg','BackLowerLeg','FFB','FTB'])]
def legaxis(which,y):
    P=np.array([J0[n] for n in dict(AX)[which]]); o=np.argsort(P[:,1]); return np.interp(y,P[o,1],P[o,0]),np.interp(y,P[o,1],P[o,2])
def shape(P,thin=True):
    P=np.array(P,float); x,y,z=P[:,0].copy(),P[:,1].copy(),P[:,2].copy()
    if thin:   # its legs finer about their own axis, the feet a riding horse's
        for w,m in (('F',z>.6),('B',z<=.6)):
            ax,az=legaxis(w,y); k=1-(.13*sm(-1.2,-2.4,y)+.07*sm(-3.8,-4.5,y)); on=m&(y<-1.0)&(np.abs(x)>.15); sg=np.sign(x); x=np.where(on,sg*(ax+(np.abs(x)-ax)*k),x); z=np.where(on,az+(z-az)*k,z)
    # narrower through the barrel, a little through the head
    b=sm(6.6,5.0,z); x=x*(1-.13*b-.03*(1-b))
    # the legs longer from the elbow down
    d=-.75-y; y=y-.20*.5*(d+np.sqrt(d*d+.16))
    return np.stack([x,y,z],1)
GY=shape([[0,-5.0,0]])[0,1]
def metres(P): return (P-np.array([0,GY,0]))*S
J={}
for n,p in J0.items():
    q=metres(shape([p],False))[0]
    if n in SIDED: J[n+'_L']=q; J[n+'_R']=q*np.array([-1,1,1])
    else: J[n]=q
NAMES=[]; 
def add(n):
    if n in NAMES: return
    b=n[:-2] if n.endswith(('_L','_R')) else n; p=PAR[b]
    if p: 
        q=p+n[-2:] if p in SIDED else p; add(q)
    NAMES.append(n)
for n in ['Body','Back','Torso','Torso2','Torso3','Neck1','Neck2','Neck3','Head','Ear1_L','Ear1_R']+['Tail%d'%i for i in range(1,8)]+[b+s for b in ('FrontShoulder','FrontUpperLeg','FrontLowerLeg','FF','BackLeg','BackUpperLeg','BackLowerLeg','FFB') for s in ('_L','_R')]: add(n)
def parent(n):
    b=n[:-2] if n.endswith(('_L','_R')) else n; p=PAR[b]; return -1 if not p else NAMES.index(p+n[-2:] if p in SIDED else p)
NAMES.append('Rein'); PAR['Rein']='Torso2'; J['Rein']=np.array([0,1.672,.43])   # (what the reins' end hangs on: the withers, or a rider's hands)
IDX={n:i for i,n in enumerate(NAMES)}
# ---- shapes, with Blender: bone weights, and plainer copies ----
def clear():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
def meshOf(name,P,F,uv=None):
    m=bpy.data.meshes.new(name); m.from_pydata([tuple(p) for p in P],[],[tuple(f) for f in F]); 
    if uv is not None:
        L=m.uv_layers.new(name='uv'); L.data.foreach_set('uv',np.asarray(uv,np.float32).reshape(-1))
    m.update(); o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o); return o
def active(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
TIPS={'Back':'Tail1','Torso':'Torso2','Torso2':'Torso3','Torso3':'Neck1','Neck1':'Neck2','Neck2':'Neck3','Neck3':'Head'}
def tip(n):
    b,sd=(n[:-2],n[-2:]) if n.endswith(('_L','_R')) else (n,'')
    if b in TIPS: return J[TIPS[b]]
    if b=='Head': return metres(shape([[0,1.7,7.7]]))[0]
    if b=='Ear1': return J[n]+np.array([.03 if sd=='_L' else -.03,.12,.05])
    if b=='FF': return J['FT'+sd]
    if b=='FFB': return J['FTB'+sd]
    if b=='Tail7': return J[n]+np.array([0,-.15,0])
    c=[k for k in NAMES if parent(k)==IDX[n]]; return J[c[0]] if c else J[n]+np.array([0,-.1,0])
def heat(o):
    # Blender's own weighing: how the warmth of each bone spreads over the skin
    A=bpy.data.armatures.new('a'); ao=bpy.data.objects.new('a',A); bpy.context.collection.objects.link(ao); active(ao); bpy.ops.object.mode_set(mode='EDIT')
    for n in NAMES:
        if n in ('Body','Rein') or n.startswith('Tail') and n!='Tail1': continue
        b=A.edit_bones.new(n); h=J[n].copy(); t=tip(n)
        if n=='FrontShoulder_L' or n=='FrontShoulder_R': h=h+(t-h)*.05
        b.head=tuple(h); b.tail=tuple(t)
    bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); ao.select_set(True); bpy.context.view_layer.objects.active=ao
    print(bpy.ops.object.parent_set(type='ARMATURE_AUTO')); W=weights(o); bpy.data.objects.remove(ao); return W
def weights(o):
    W=np.zeros((len(o.data.vertices),len(NAMES))); g={x.index:IDX[x.name] for x in o.vertex_groups if x.name in IDX}
    for v in o.data.vertices:
        for e in v.groups:
            if e.group in g: W[v.index,g[e.group]]=e.weight
    return W
def arrays(o):
    m=o.data; m.calc_loop_triangles(); n=len(m.loop_triangles); t=np.zeros(n*3,int); l=np.zeros(n*3,int); m.loop_triangles.foreach_get('vertices',t); m.loop_triangles.foreach_get('loops',l); P=np.zeros(len(m.vertices)*3); m.vertices.foreach_get('co',P); N=np.zeros(len(m.vertices)*3); m.vertices.foreach_get('normal',N)
    uv=np.zeros(len(m.loops)*2); 
    if m.uv_layers: m.uv_layers[0].data.foreach_get('uv',uv)
    return P.reshape(-1,3),N.reshape(-1,3),t,uv.reshape(-1,2)[l]
def plainer(o,tris,sym=False):
    c=o.copy(); c.data=o.data.copy(); bpy.context.collection.objects.link(c); active(c); n=len(c.data.loop_triangles) or sum(len(p.vertices)-2 for p in c.data.polygons)
    d=c.modifiers.new('d','DECIMATE'); d.ratio=min(1,tris/n); d.use_collapse_triangulate=True
    if sym: d.use_symmetry=True; d.symmetry_axis='X'
    bpy.ops.object.modifier_apply(modifier='d'); return c
def body():
    V,T,G=obj(SRC+'/LD_HorseRtime02.obj'); F=G['Plane']; ids=sorted({c[0]-1 for f in F for c in f}); at={v:i for i,v in enumerate(ids)}
    P=metres(shape(V[ids])); fs=[[at[c[0]-1] for c in f] for f in F]; uv=[T[c[1]-1] for f in F for c in f]; return meshOf('body',P,fs,uv)
# ---- what is written: each shape its corners, their weights (four bones at most) and what they are made of ----
COAT,HOOF,HAIR,EYE,LEATHER,METAL,WOOL,DARK=range(8)
def qn(v): return v/np.maximum(1e-9,np.linalg.norm(v,axis=-1,keepdims=True))
def smoothN(P,F):
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); N=np.zeros_like(P)
    for a in range(3): np.add.at(N,F[:,a],fn)
    return qn(N)
def four(W):
    W=np.maximum(W,0); o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w=np.where(w<.02,0,w); w/=np.maximum(1e-9,w.sum(1,keepdims=True)); return np.where(w>0,o,0),w
def soften(W,F,n=3):
    A=[[] for _ in range(len(W))]
    E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0); d=np.bincount(E.reshape(-1),minlength=len(W))[:,None]
    for _ in range(n):
        S=np.zeros_like(W); np.add.at(S,E[:,0],W[E[:,1]]); np.add.at(S,E[:,1],W[E[:,0]]); W=.5*W+.5*S/np.maximum(1,d)
    return W/W.sum(1,keepdims=True)
class Geo:
    def __init__(s): s.P=[];s.N=[];s.uv=[];s.m=[];s.c=[];s.W=[];s.F=[];s.n=0
    def add(s,P,N,uv,mat,W,F,col=None):
        n=len(P); s.P.append(P);s.N.append(N);s.uv.append(uv);s.m.append(np.broadcast_to(np.asarray(mat),(n,)).copy());s.c.append(np.ones((n,3)) if col is None else np.broadcast_to(np.asarray(col,float),(n,3)).copy()); s.W.append(W); s.F.append(np.asarray(F).reshape(-1,3)+s.n); s.n+=n
    def out(s):
        P,N,uv,m,c,W,F=[np.concatenate(x) for x in (s.P,s.N,s.uv,s.m,s.c,s.W,s.F)]
        # corners that are the same made one
        k=np.c_[np.round(P*1e4),np.round(N*40),np.round(uv*4096),m,np.round(c*255)].astype(np.int64); _,i,v=np.unique(k,axis=0,return_index=True,return_inverse=True); F=v.reshape(-1)[F]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
        return P[i],N[i],uv[i],m[i],c[i],W[i],F
blob=bytearray()
def put(a):
    while len(blob)%4: blob.append(0)
    o=len(blob); blob.extend(a.tobytes()); return o
def write(g):
    P,N,uv,m,c,W,F=g.out(); j,w=four(W); wq=np.round(w*255).astype(int); wq[np.arange(len(wq)),wq.argmax(1)]+=255-wq.sum(1); lo,hi=P.min(0),P.max(0); sc=np.maximum(1e-9,(hi-lo)/65535); ul,uh=uv.min(0),uv.max(0); us=np.maximum(1e-9,(uh-ul)/65535)
    print('   ',len(P),'corners',len(F),'triangles'); return {'nv':len(P),'ni':F.size,'lo':lo.tolist(),'sc':sc.tolist(),'ul':ul.tolist(),'us':us.tolist(),'pos':put(np.round((P-lo)/sc).astype(np.uint16)),'nrm':put(np.round(np.clip(N,-1,1)*127).astype(np.int8)),'uv':put(np.round((uv-ul)/us).astype(np.uint16)),'m':put(m.astype(np.uint8)),'col':put(np.round(np.clip(c,0,1)*255).astype(np.uint8)),'sj':put(j.astype(np.uint8)),'sw':put(wq.astype(np.uint8)),'idx':put(F.astype(np.uint16))}
def coatW(W,P):
    # a leg's weight never crosses to the other side, and the hooves are of one piece
    W=W.copy()
    for n in NAMES:
        if n.endswith('_L'): W[P[:,0]<-.004,IDX[n]]=0
        if n.endswith('_R'): W[P[:,0]>.004,IDX[n]]=0
    for b,z in (('FF',1),('FFB',-1)):
        for sd,sg in (('_L',1),('_R',-1)):
            k=IDX[b+sd]; lo=(P[:,1]<J[b+sd][1]*.62)&(P[:,0]*sg>0)&((P[:,2]>.05) if z>0 else (P[:,2]<.05)); W[lo]=0; W[lo,k]=1
    return W/np.maximum(1e-9,W.sum(1,keepdims=True))
def neckW(P):
    # the mane goes with the neck it hangs from, the forelock with the head
    ks=['Torso3','Neck1','Neck2','Neck3','Head']; z=np.array([J[k][2] for k in ks]); z=np.r_[z[1:]-(z[1:]-z[:-1])*.5]; W=np.zeros((len(P),len(NAMES))); c=np.stack([sm(q-.07,q+.07,P[:,2]) for q in z],1); c=np.c_[np.ones(len(P)),c,np.zeros(len(P))]
    for i,k in enumerate(ks): W[:,IDX[k]]=c[:,i]-c[:,i+1]
    return W
def tailW(P):
    ks=['Tail%d'%i for i in range(1,8)]; y=np.array([J[k][1] for k in ks]); q=np.interp(-P[:,1],-y,np.arange(7)); i=np.minimum(6,np.floor(q).astype(int)); f=q-i; W=np.zeros((len(P),len(NAMES))); a=[IDX[k] for k in ks]
    for r in range(len(P)): W[r,a[i[r]]]+=1-f[r]; W[r,a[min(6,i[r]+1)]]+=f[r]
    return W
def nearest(P,Q): 
    from scipy.spatial import cKDTree
    return cKDTree(P).query(Q)[1]
def hair(G,V,T,k):
    F=G[k]; ids=sorted({c[0]-1 for f in F for c in f}); at={v:i for i,v in enumerate(ids)}; P=metres(shape(V[ids],False)); return meshOf(k,P,[[at[c[0]-1] for c in f] for f in F],[T[c[1]-1] for f in F for c in f])
def eyes(G,V,n):
    o=[]
    for k in ('Sphere.002_Sphere.004','Sphere'):
        q=metres(shape(V[sorted({c[0]-1 for f in G[k] for c in f})],False)); c=(q.min(0)+q.max(0))/2; r=(q.max(0)-q.min(0)).mean()/2; o.append((c,r))
    return o
def ball(c,r,nu,nv):
    P=[];F=[]
    for i in range(nv+1):
        a=math.pi*i/nv
        for j in range(nu): b=2*math.pi*j/nu; P.append([math.sin(a)*math.cos(b),math.cos(a),math.sin(a)*math.sin(b)])
    for i in range(nv):
        for j in range(nu): a=i*nu+j;b=i*nu+(j+1)%nu; F+=[[a,b,a+nu],[b,b+nu,a+nu]]
    P=np.array(P); return c+P*r,P,np.array(F)
# ---- its tack: cut to its own hide. Every piece is laid out on the hide (along the barrel and round it; round the head's own axis) and stands off it by its
# own thickness, so nothing sinks in and nothing floats; it takes the bones' weights of the hide it lies on, the saddle those of the back under the seat ----
class Skin:
    def __init__(s,P,F): s.a=P[F[:,0]]; s.u=P[F[:,1]]-s.a; s.v=P[F[:,2]]-s.a
    def cast(s,O,D,only=None):
        a,u,v=(s.a,s.u,s.v) if only is None else (s.a[only],s.u[only],s.v[only]); out=np.full(len(O),np.nan)
        for k in range(0,len(O),48):
            o=O[k:k+48,None]; d=D[k:k+48,None]; h=np.cross(d,v[None]); q=(u[None]*h).sum(-1); f=1/np.where(np.abs(q)<1e-13,1e-13,q); r=o-a[None]; x=f*(r*h).sum(-1); c=np.cross(r,u[None]); y=f*(d*c).sum(-1); t=f*(v[None]*c).sum(-1); t=np.where((x>=-1e-6)&(y>=-1e-6)&(x+y<=1+1e-6)&(t>1e-6)&(np.abs(q)>1e-13),t,np.inf).min(1); out[k:k+48]=np.where(np.isfinite(t),t,np.nan)
        return out
def fill(R):   # (a ray that met nothing takes its neighbour's)
    R=R.copy()
    for r in R:
        b=np.isnan(r)
        if b.any() and not b.all(): r[b]=np.interp(np.flatnonzero(b),np.flatnonzero(~b),r[~b])
    for c in R.T:
        b=np.isnan(c)
        if b.any() and not b.all(): c[b]=np.interp(np.flatnonzero(b),np.flatnonzero(~b),c[~b])
    return R
class Round:
    # the hide as a distance from an axis: `at` along it, `an` round it (0 on top, or down the face)
    def __init__(s,skin,A,B,up,n,m,R0=1.2,only=None):
        s.A=np.array(A,float); s.D=np.array(B,float)-s.A; s.L=np.linalg.norm(s.D); s.D/=s.L; s.up=np.array(up,float); s.up-=s.D*(s.up@s.D); s.up/=np.linalg.norm(s.up); s.sd=np.array([1.,0,0]); s.n=n; s.m=m
        T=np.linspace(0,1,n); G=np.linspace(-math.pi,math.pi,m); O=[];Q=[]
        for t in T:
            c=s.A+s.D*s.L*t
            for g in G: d=s.up*math.cos(g)+s.sd*math.sin(g); O.append(c+d*R0); Q.append(-d)
        s.R=fill((R0-skin.cast(np.array(O),np.array(Q),only)).reshape(n,m)); s.S=np.zeros((n,m)); r=s.R; q=(G[1]-G[0]); st=np.sqrt(((r[:,1:]+r[:,:-1])/2*q)**2+(r[:,1:]-r[:,:-1])**2); s.S[:,1:]=np.cumsum(st,1); s.S-=s.S[:,m//2:m//2+1]
    def lay(s,at,an,h=0.):
        at=np.asarray(at,float); an=np.asarray(an,float); at,an,h=np.broadcast_arrays(at,an,h); x=np.clip(at/s.L,0,1)*(s.n-1); y=(np.clip(an,-math.pi,math.pi)+math.pi)/(2*math.pi)*(s.m-1); i=np.minimum(x.astype(int),s.n-2); j=np.minimum(y.astype(int),s.m-2); f=x-i; g=y-j
        r=s.R[i,j]*(1-f)*(1-g)+s.R[i+1,j]*f*(1-g)+s.R[i,j+1]*(1-f)*g+s.R[i+1,j+1]*f*g; d=np.cos(an)[...,None]*s.up+np.sin(an)[...,None]*s.sd; return s.A+s.D*np.clip(at,0,s.L)[...,None]+d*(r+h)[...,None]
    def angle(s,at,arc):   # the angle at which a tape laid from the top reaches `arc` metres down
        at,arc=np.broadcast_arrays(np.asarray(at,float),np.asarray(arc,float)); G=np.linspace(-math.pi,math.pi,s.m); out=np.zeros(at.shape); 
        for k in np.ndindex(at.shape): x=np.clip(at[k]/s.L,0,1)*(s.n-1); i=min(int(x),s.n-2); S=s.S[i]*(1-x+i)+s.S[i+1]*(x-i); out[k]=np.interp(arc[k],S,G)
        return out
def sheet(P,c,wrap=False):
    # a net of points as triangles, facing away from `c`
    n,m=P.shape[:2]; F=[]
    for i in range(n-1):
        for j in range(m-1): a=i*m+j; F+=[[a,a+1,a+m],[a+1,a+m+1,a+m]]
    F=np.array(F); Q=P.reshape(-1,3); fn=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]]); o=(fn*(Q[F].mean(1)-c)).sum()
    if o<0: F=F[:,::-1]
    return Q,smoothN(Q,F),F
def tack(g,hide,H,W,k,skin,bar,face):
    from scipy.spatial import cKDTree
    tree=cKDTree(H); near=lambda P,n=5: (lambda d,i: (W[i]*(1/(d+.004)**2)[...,None]).sum(1)/(1/(d+.004)**2).sum(1)[:,None])(*tree.query(P,n))
    q=lambda *a: a[k]; add=lambda P,N,F,mat,col,w: g.add(P,N,np.zeros((len(P),2)),mat,w,F,col); one=lambda n: np.zeros((n,len(NAMES)))
    zb=lambda z: z-bar.A[2]   # (metres along the barrel from its axis' start)
    seatW=near(np.array([[x,1.5,z] for x in (-.1,0,.1) for z in (-.05,.08,.2)]),12).mean(0)
    def rigid(n): w=one(n); w[:]=seatW; return w
    # a net over the barrel: `z` and `arc` (metres down from the top, + its left) with a height over the hide, its rim taken down to the hide
    def over(Z,A,Hh,mat,col,w=None,c=(0,1.2,.05),rim=True):
        if rim:
            Z=np.pad(Z,1,'edge'); A=np.pad(A,1,'edge'); Hh=np.pad(Hh,1,'constant',constant_values=.0005)
        P=bar.lay(zb(Z),bar.angle(zb(Z),A),Hh); Q,N,F=sheet(P,np.array(c)); add(Q,N,F,mat,col,near(Q) if w is None else rigid(len(Q)))
    def strap(f,n,wd,th,mat,col,c,w=None,ends=True):
        # f(share along, metres across, height) -> a place: four points across, bevelled
        t=np.linspace(0,1,n)[:,None]; o=np.array([-.5,-.36,.36,.5])*wd; h=np.array([.0008,th,th,.0008]); P=f(np.broadcast_to(t,(n,4)),np.broadcast_to(o,(n,4)),np.broadcast_to(h,(n,4)))
        Q,N,F=sheet(P,np.array(c)); add(Q,N,F,mat,col,near(Q) if w is None else w(Q))
    def rod(P,r,nn,mat,col,w,closed=False):
        # a round bar along the points
        P=np.array(P,float); n=len(P); T=np.gradient(P,axis=0) if not closed else np.roll(P,-1,0)-np.roll(P,1,0); T=qn(T); u=np.array([.31,.87,.38]); A=qn(np.cross(T,u)); B=np.cross(T,A); a=np.arange(nn)/nn*2*math.pi; N=(A[:,None]*np.cos(a)[None,:,None]+B[:,None]*np.sin(a)[None,:,None]); Q=P[:,None]+N*(np.broadcast_to(r,(n,))[:,None,None]); F=[]
        for i in range(n if closed else n-1):
            for j in range(nn): a0=i*nn+j; b0=i*nn+(j+1)%nn; i2=(i+1)%n; a1=i2*nn+j; b1=i2*nn+(j+1)%nn; F+=[[a0,b0,a1],[b0,b1,a1]]
        Q=Q.reshape(-1,3); N=N.reshape(-1,3); F=np.array(F); fn=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]])
        if (fn*N[F].mean(1)).sum()<0: F=F[:,::-1]
        add(Q,N,F,mat,col,w(Q))
    L1=(1,1,1); L2=(.72,.7,.68); BLK=(.42,.40,.40)
    # the blanket: woven wool to the elbow, its lower edge a little uneven, thicker at the hem
    nz,na=q((13,27),(6,11),(3,7)); z=np.linspace(-.30,.365,nz); a=np.linspace(-.50,.50,na); Z,A=np.meshgrid(z,a,indexing='ij'); A=A*(1+.018*np.sin(Z*21)*np.sign(1)); hem=np.maximum(np.abs(Z-.0325)/.3325,np.abs(A)/.5); over(Z,A,.010+.004*sm(.86,.93,hem)+.0025*np.sin(Z*34+np.sign(A))*sm(.25,.5,np.abs(A)),WOOL,L1)
    BL=.014
    # the flaps: one piece of leather a side, from under the seat down the barrel, round at the foot
    nz,na=q((11,9),(5,4),(3,3))
    for sd in (1,-1):
        t=np.linspace(-1,1,nz); z=.085+.205*t; foot=.475-.10*np.abs(t)**3.2-.035*sm(.2,-1,t); Z=np.repeat(z[:,None],na,1); A=sd*(.10+(foot[:,None]-.10)*np.linspace(0,1,na)[None]); over(Z,A,np.full(Z.shape,BL+.0075),LEATHER,L2)
        if k<2:   # the skirt over the stirrup bar, and the knee roll
            m=q(7,4); t=np.linspace(-1,1,m); z=.150+.115*t; ft=.285-.05*np.abs(t)**3; Z=np.repeat(z[:,None],5,1); A=sd*(.10+(ft[:,None]-.10)*np.linspace(0,1,5)[None]); over(Z,A,np.full(Z.shape,BL+.0165),LEATHER,(.9,.88,.86))
        if k==0: strap(lambda t,o,h: bar.lay(zb(.262-.03*t+o),bar.angle(zb(.262-.03*t),sd*(.20+.20*t)),BL+.0075+h),6,.034,.016,LEATHER,(.8,.78,.76),(0,1.2,.05))
    # the seat with its pommel and cantle: the height of the leather over the hide, along the back and out from the middle
    nz,na=q((23,19),(11,9),(7,5)); zc=np.array([-.222,-.214,-.196,-.176,-.150,-.115,-.06,.02,.09,.15,.195,.228,.258,.288,.312,.330,.338]); hc=np.array([.018,.100,.158,.170,.140,.098,.070,.058,.058,.066,.084,.112,.142,.146,.118,.060,.018]); wc=np.array([.225,.232,.240,.245,.240,.225,.205,.190,.185,.180,.172,.160,.150,.140,.130,.118,.108]); cr=np.array([.30,.32,.36,.40,.42,.42,.40,.36,.34,.32,.28,.24,.22,.22,.22,.22,.22])
    z=np.interp(np.linspace(0,1,nz),np.linspace(0,1,len(zc)),zc); a=np.linspace(-1,1,na); a=np.sign(a)*np.abs(a)**.85; Hz,Wz,Cr=[np.interp(z,zc,v)[:,None] for v in (hc,wc,cr)]; Z=np.repeat(z[:,None],na,1); A=a[None]*Wz; e=1-sm(0,1,np.clip((np.abs(a)[None]-Cr)/(1-Cr),0,1))**1.0; over(Z,A,BL+.016+(Hz-.016)*e,LEATHER,L1,w=1)
    if k<2:   # (the welt along the pommel's and the cantle's edge)
        for z0,wd in ((-.176,.21),(.275,.125)):
            t=np.linspace(-1,1,q(13,7)); h=np.interp(z0,zc,hc); c0=np.interp(z0,zc,cr); w0=np.interp(z0,zc,wc); e=1-sm(0,1,np.clip((np.abs(t)*wd/w0-c0)/(1-c0),0,1)); P=bar.lay(zb(np.full(len(t),z0)),bar.angle(zb(np.full(len(t),z0)),t*wd),BL+.016+(h-.016)*e+.002); rod(P,.0065,q(6,4),LEATHER,BLK,lambda Q: rigid(len(Q)))
    if k==0:   # brass nails
        for z0,wd,n in ((-.140,.20,11),(.232,.12,7)):
            for t in np.linspace(-1,1,n):
                h=np.interp(z0,zc,hc); c0=np.interp(z0,zc,cr); w0=np.interp(z0,zc,wc); e=1-sm(0,1,np.clip((abs(t)*wd/w0-c0)/(1-c0),0,1)); p=bar.lay(zb(z0),bar.angle(zb(z0),t*wd),BL+.016+(h-.016)*e+.0005); c=np.array([0,1.25,z0]); u=qn(p-c); x=qn(np.cross(u,[0,0,1.])); y=np.cross(u,x); r=.0065; P=np.array([p+u*.0035]+[p+(x*math.cos(b)+y*math.sin(b))*r for b in np.arange(5)*2*math.pi/5]); F=np.array([[0,1+i,1+(i+1)%5] for i in range(5)]); fn=np.cross(P[F[0,1]]-P[F[0,0]],P[F[0,2]]-P[F[0,0]]); F=F if fn@u>0 else F[:,::-1]; add(P,np.vstack([u]+[qn(u+.8*(q2-p)/r) for q2 in P[1:]]),F,METAL,(1,.80,.42),rigid(6))
    # the girth, from under one flap round the belly to the other, with its buckles
    s0=.36; zg=.225; S=lambda sd: bar.angle(zb(zg),sd*s0); a0=float(S(1)); a1=2*math.pi+float(S(-1)); wrap=lambda x: np.where(x>math.pi,x-2*math.pi,x)
    strap(lambda t,o,h: bar.lay(zb(zg+o),wrap(a0+(a1-a0)*t),BL*np.clip((np.abs(t-.5)-.36)/.06,0,1)+h+.001),q(23,11,7),.085,.007,WOOL,(.62,.56,.48),(0,1.2,zg))
    if k==0:
        for sd in (1,-1):
            for dz in (-.022,.022): strap(lambda t,o,h: bar.lay(zb(zg+dz+o),bar.angle(zb(zg),sd*(.415+.10*t)),BL+.009+h),5,.022,.005,LEATHER,BLK,(0,1.2,zg))
    # the breast strap: from the flaps' front round the chest
    skc=skin; n=q(25,11,7); ph=np.linspace(-1,1,n); 
    def chest(t,o,h):
        f=(t*2-1); an=f*math.radians(103); y=1.165+.135*np.abs(f)**1.6+o; c=np.stack([np.zeros_like(y),y,np.full_like(y,.30)],-1); d=np.stack([np.sin(an),np.zeros_like(an),np.cos(an)],-1); r=1.2-skc.cast((c+d*1.2).reshape(-1,3),(-d).reshape(-1,3),chestF).reshape(y.shape); r=np.where(np.isnan(r),.27,r); return c+d*(r+h+.0015+.012*np.clip((np.abs(f)-.93)/.07,0,1))[...,None]
    if k<2: strap(chest,n,.042,.0065,LEATHER,L2,(0,1.2,.35))
    if k==0:   # the strap from it between the forelegs to the girth, and the ring where they meet
        def between(t,o,h):
            y=1.15-.27*t**.8; zz=np.interp(t,[0,.35,.7,1],[.66,.60,.42,.24]); pz=np.stack([o,y,zz],-1); d=np.stack([np.zeros_like(o),-.25-1.2*t,1.05-1.05*t],-1); d=qn(d); c=pz-d*.12; r=1.0-skc.cast((c+d*1.0).reshape(-1,3),(-d).reshape(-1,3),chestF).reshape(y.shape); r=np.where(np.isnan(r),.12,r); return c+d*(r+h+.002)[...,None]
        strap(between,10,.026,.005,LEATHER,L2,(0,1.2,.35))
    # stirrups: the leather down the flap, then hanging free; the iron with its tread
    for sd in (1,-1):
        zt=.205; tr=np.array([sd*.352,.925,.225]); eye=tr+np.array([0,.152,0]); n=q(9,5,3); an=bar.angle(zb(np.full(n,zt)),sd*np.linspace(.27,.47,n)); U=bar.lay(zb(np.full(n,zt)),an,BL+.0185); D=np.array([U[-1]*(1-t)+eye*t for t in np.linspace(0,1,q(5,3,2))[1:]]); C=np.vstack([U,D]); T=qn(np.gradient(C,axis=0)); Sx=np.array([0,0,1.]); Nn=qn(np.cross(T,Sx)); Nn=np.where((Nn[:,:1]*sd)<0,-Nn,Nn); w=.026
        P=np.stack([C-Sx*w/2,C-Sx*w*.36+Nn*.004,C+Sx*w*.36+Nn*.004,C+Sx*w/2,C+Sx*w*.36-Nn*.003,C-Sx*w*.36-Nn*.003,C-Sx*w/2],1); Q=P.reshape(-1,3); m=7; F=[]
        for i in range(len(C)-1):
            for j in range(m-1): a_=i*m+j; F+=[[a_,a_+1,a_+m],[a_+1,a_+m+1,a_+m]]
        F=np.array(F); N=np.tile(np.array([[0,-1.],[1,-.4],[1,.4],[0,1],[-1,.4],[-1,-.4],[0,-1]]),(len(C),1)); N=qn(np.repeat(Nn,m,0)*N[:,:1]+Sx*N[:,1:]); fn=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]]); F=F if (fn*N[F].mean(1)).sum()>0 else F[:,::-1]; add(Q,N,F,LEATHER,L2,rigid(len(Q)))
        if k<2:
            t=np.linspace(0,1,q(13,7)); arch=np.stack([tr[0]+.0*t,tr[1]+.142*np.sin(np.pi*t)**.62,tr[2]+.066*np.cos(np.pi*t)],-1); rod(arch,np.interp(t,[0,.5,1],[.0062,.0048,.0062]),q(6,4),METAL,(.66,.66,.68),lambda Q: rigid(len(Q)))
            bx=np.array([[x,y,z] for x in (-.026,.026) for y in (-.004,.004) for z in (-.068,.068)])+tr; I=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]
            for f in I:
                p4=bx[f]; nn=np.cross(p4[1]-p4[0],p4[2]-p4[0]); nn/=np.linalg.norm(nn); 
                if nn@(p4.mean(0)-tr)<0: nn=-nn; p4=p4[::-1]
                add(p4,np.tile(nn,(4,1)),np.array([[0,1,2],[0,2,3]]),METAL,(.55,.55,.57),rigid(4))
    # the bridle, laid round the head's own axis (0 down the face, a quarter turn at the cheeks)
    r90=math.radians; HD=lambda n: (lambda w: (w.__setitem__((slice(None),IDX['Head']),1),w)[1])(one(n)); hw=lambda Q: HD(len(Q)); cc=face.A+face.D*face.L*.5
    if k<2:
        lay=lambda at,an,h: face.lay(at,an,h+.0015)
        strap(lambda t,o,h: lay(BR['nose']+o,(t*2-1)*math.pi*.999,h),q(23,11),.024,.005,LEATHER,L1,cc,hw)
        strap(lambda t,o,h: lay(BR['brow']+.028*np.abs(t*2-1)+o,(t*2-1)*r90(94),h),q(15,7),.020,.0045,LEATHER,L1,cc,hw)
        for sd in (1,-1):
            strap(lambda t,o,h: lay(BR['brow']-.055+(BR['bit']-.03-BR['brow']+.055)*t,sd*(r90(92)-r90(14)*t)+o/.085,h+.0015),q(9,5),.018,.0045,LEATHER,L1,cc,hw)
            strap(lambda t,o,h: lay(BR['brow']+.01+.05*np.sin(math.pi*t*.5)+o,sd*(r90(96)+r90(83)*t),h),q(8,4),.013,.004,LEATHER,L2,cc,hw)
        n=q(9,5); strap(lambda t,o,h: lay(BR['brow']-.055+o*.9,(t*2-1)*r90(92),h+.012*np.cos((t*2-1)*1.5)**2),n,.022,.005,LEATHER,L1,cc,hw)
    ring={}
    for sd in (1,-1):
        c=face.lay(BR['bit'],sd*r90(78),.006); ring[sd]=c; a=np.arange(q(12,8,4))/q(12,8,4)*2*math.pi
        if k<2: rod(c+np.stack([sd*.002*np.ones_like(a),.026*np.cos(a),.026*np.sin(a)],-1),.0036,q(5,4),METAL,(.70,.70,.72),hw,True)
    # the reins: from the rings along the neck, outside mane and all, to the withers or the rider's hands
    for sd in (1,-1):
        n=q(17,9,5); t=np.linspace(0,1,n); a=ring[sd]+np.array([0,0,-.026]); b=J['Rein']+np.array([sd*.03,0,0]); C=a+(b-a)*t[:,None]; C[:,1]-=.055*np.sin(math.pi*t)
        O=C.copy(); O[:,0]=sd*.8; X=.8-allskin.cast(O,np.tile([-sd*1.,0,0],(n,1))); X=np.where(np.isnan(X),0,X)+.010; x=np.maximum(np.abs(C[:,0]),np.where((t>.10)&(t<.97),X,0)); 
        for _ in range(3): x=np.maximum(x,np.convolve(np.pad(x,1,'edge'),[.25,.5,.25],'valid')); x[0]=abs(a[0]); x[-1]=abs(b[0])
        C[:,0]=sd*x; T=qn(np.gradient(C,axis=0)); Sx=qn(np.cross(T,[sd*1.,0,0])); Nn=qn(np.cross(Sx,T)); w=.016; cs=[(-w/2,0),(0,.003),(w/2,0),(0,-.003)]; P=np.stack([C+Sx*u+Nn*v for u,v in cs+cs[:1]],1); Q=P.reshape(-1,3); m=5; F=[]
        for i in range(n-1):
            for j in range(4): a_=i*m+j; F+=[[a_,a_+1,a_+m],[a_+1,a_+m+1,a_+m]]
        F=np.array(F); N=np.stack([Sx*u*60+Nn*v*300 for u,v in cs+cs[:1]],1).reshape(-1,3); N=qn(N); fn=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]]); F=F if (fn*N[F].mean(1)).sum()>0 else F[:,::-1]
        wn=near(C,8); hd=one(n); hd[:,IDX['Head']]=1; rn=one(n); rn[:,IDX['Rein']]=1; e0=(1-sm(0,.16,t))[:,None]; e1=sm(.62,1,t)[:,None]; w4=wn*(1-e0)*(1-e1)+hd*e0+rn*e1; add(Q,N,F,LEATHER,L2,np.repeat(w4/w4.sum(1,keepdims=True),m,0))
    # (the reins' ends joined in a loop over the withers)
    if k<2: t=np.linspace(-1,1,q(7,4)); rod(np.stack([t*.032,J['Rein'][1]-.004-.012*(1-t*t),J['Rein'][2]-.05*(1-t*t)],-1),.0042,4,LEATHER,L2,lambda Q: (lambda w: (w.__setitem__((slice(None),IDX['Rein']),1),w)[1])(one(len(Q))))
BR=dict(brow=.115,nose=.335,bit=.43)
LV=(('hide',(None,2100,560)),('BezierCurve_Mesh',(1700,620,150)),('BezierCurve.005_Mesh.005',(1000,380,110)))
def shapes():
    clear(); V,T,G=obj(SRC+'/LD_HorseRtime02.obj'); O={}; o=body(); O['W']=heat(o)
    for nm,tr in LV:
        h=o if nm=='hide' else hair(G,V,T,nm)
        for k,n in enumerate(tr):
            c=h if n is None else plainer(h,n,nm=='hide')
            for a,v in zip('PNtu',arrays(c)): O['%s|%d|%s'%(nm,k,a)]=v
    np.savez(TMP+'/shapes.npz',**O); print('shapes',{k:v.shape for k,v in O.items() if k.endswith('t')})
def all():
    global chestF,allskin
    V,T,G=obj(SRC+'/LD_HorseRtime02.obj'); O=np.load(TMP+'/shapes.npz'); P,N,t,uv=[O['hide|0|'+a] for a in 'PNtu']; W=O['W']; F=t.reshape(-1,3); W=soften(coatW(W,P),F,2); W=coatW(W,P); N0=N; H={}
    print('the hide',len(P),len(F)); skin=Skin(P,F); mc=P[F].mean(1); hm=[O[nm+'|0|'+a] for nm in ('BezierCurve_Mesh',) for a in 'Pt']; allskin=Skin(np.vstack([P,hm[0]]),np.vstack([F,hm[1].reshape(-1,3)+len(P)]))
    leg=(mc[:,1]<.93)&(np.abs(mc[:,0])>.07)&((mc[:,2]>.30)|(mc[:,2]<-.25)); chestF=np.flatnonzero((mc[:,2]>-.1)&(mc[:,2]<1.05)&~((mc[:,1]<.80)))
    bar=Round(skin,(0,1.22,-.34),(0,1.22,.42),(0,1,0),39,145,only=np.flatnonzero((mc[:,2]>-.7)&(mc[:,2]<.8)&~leg)); face=Round(skin,(0,1.735,1.13),(0,1.29,1.395),(0,.5,1),41,97,R0=.6,only=np.flatnonzero(mc[:,2]>.95))
    for k in range(3):
        g=Geo(); p,n,v,u=[O['hide|%d|%s'%(k,a)] for a in 'PNtu']; i=np.arange(len(P)) if k==0 else nearest(P,p); w=W[i]; n=N0[i]
        hoof=(p[:,1]<np.where(p[:,2]>0,J['FF_L'][1],J['FFB_L'][1])*.43); g.add(p[v],n[v],u*np.array([.5,1]),np.where(hoof,HOOF,COAT)[v],w[v],np.arange(len(v)))
        for nm,fn in (('BezierCurve_Mesh',neckW),('BezierCurve.005_Mesh.005',tailW)):
            p,n,v,u=[O['%s|%d|%s'%(nm,k,a)] for a in 'PNtu']; g.add(p[v],n[v],u*np.array([.5,1])+np.array([.5,0]),HAIR,fn(p)[v],np.arange(len(v)))
        for c,r in eyes(G,V,k):
            p,n,f=ball(c,r*1.02,*((10,8),(6,4),(4,3))[k]); w=np.zeros((len(p),len(NAMES))); w[:,IDX['Head']]=1; g.add(p,n,np.zeros((len(p),2)),EYE,w,f)
        H['g%d'%k]=write(g); tack(g,None,P,W,k,skin,bar,face); H['t%d'%k]=write(g)
    return H,dict(P=P,F=F,N=N,W=W)
def rest():
    r=[]
    for i,n in enumerate(NAMES): p=parent(n); q=J[n]-(J[NAMES[p]] if p>=0 else 0); r.append([round(float(x),5) for x in q])
    return r
if __name__=='__main__':
    if WHAT=='shapes': shapes(); sys.exit()
    H,B=all(); np.savez(TMP+'/hide.npz',**B)
    js=json.dumps({'names':NAMES,'par':[parent(n) for n in NAMES],'at':rest(),**H},separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
    open(OUT+'/horse.bin','wb').write(struct.pack('<I',len(js))+js+bytes(blob)); print('horse.bin',(4+len(js)+len(blob))//1024,'KB')
