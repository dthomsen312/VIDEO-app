# The horse: Lyndon Daniels' "Realtime Rancher's 3D Model Pack" (CC0, https://opengameart.org/content/realtime-ranchers-3d-model-pack), a heavy cob
# modelled and painted from photographs, but standing still and with no bones. Here it is made a riding horse (longer in the leg, narrower, smaller
# feet), given a skeleton that takes the motions of the horse it replaces (Quaternius, CC0: the bones' names are kept), plainer shapes for farther off,
# its painting turned into one that takes any coat (light and dark only, the white of its face and feet evened out), and its tack: saddle, blanket,
# girth, stirrups, breast strap and bridle, cut to its own hide and moved by the same bones.
# Run: <blender python> -I art-tools/horse.py <folder with the pack's horse.zip unpacked> public/art
import sys,os,json,struct,math,numpy as np
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
SRC,OUT=sys.argv[-2],sys.argv[-1]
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
        if n=='Body' or n.startswith('Tail') and n!='Tail1': continue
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
if __name__=='__main__':
    clear(); o=body(); W=heat(o); s=W.sum(1); print('weighed',len(W),'bare',int((s<.5).sum()),{n:round(float(W[:,i].sum())) for i,n in enumerate(NAMES)})
    np.savez(OUT+'/body.npz',W=W,**{k:v for k,v in zip(('P','N','t','uv'),arrays(o))})
    for k,n in ((1,2000),(2,520)):
        c=plainer(o,n,True); np.savez(OUT+'/body%d.npz'%k,W=weights(c),**{a:v for a,v in zip(('P','N','t','uv'),arrays(c))}); print(k,len(c.data.vertices),len(c.data.polygons))
