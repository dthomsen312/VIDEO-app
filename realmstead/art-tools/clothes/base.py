# What the makers of the people's clothes (edits204) share: the artist's bodies out of the people pack (parts/orig.html), in any
# moment of any clip; cloth draped on a body as it stands, put back to how the body was made (`unskin`), so that it follows the bones;
# a quick picture of it all. Metres; y up, the face toward +z, the left hand toward +x. Blender (z up) gets (x,-z,y).
import json,base64,os,sys,math
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); ORIG=os.environ.get('RS_ORIG',os.path.join(HERE,'..','..','parts','orig.html'))
_J=None
def pack():
    global _J
    if _J is None:
        s=open(ORIG).read(); i=s.index('/*PACK*/')+8; _J=json.JSONDecoder().raw_decode(s[i:])[0]
    return _J
def _d(t,ty): return np.frombuffer(base64.b64decode(t),dtype=ty)
class Body:
    # P,N,U: corners, their directions, their place on the picture; I: triangles (n,3); G: the triangles' part (B.parts[g]); sj,sw: four bones and weights
    def __init__(s,k):
        b=pack()['bodies'][k]; n=b['nv']; s.k=k; s.n=n
        s.P=_d(b['pos'],np.uint16).reshape(n,3)*np.array(b['psc'])+np.array(b['plo']); s.N=_d(b['nrm'],np.int8).reshape(n,3)/127.0; s.N/=np.maximum(1e-6,np.linalg.norm(s.N,axis=1))[:,None]
        s.U=_d(b['uv'],np.uint16).reshape(n,2)*np.array(b['usc'])+np.array(b['ulo'])
        I=_d(b['idx'],np.uint32 if b.get('i32') else np.uint16).astype(int); s.I=I.reshape(-1,3); s.G=np.zeros(len(s.I),int); s.parts=[g['k'] for g in b['groups']]
        for i,g in enumerate(b['groups']): s.G[g['s']//3:(g['s']+g['c'])//3]=i
        s.sj=_d(b['sj'],np.uint8).reshape(n,4).astype(int); w=_d(b['sw'],np.uint8).reshape(n,4)/255.0; s.sw=w/w.sum(1)[:,None]
        S=b['skel']; s.names=S['names']; s.par=S['par']; s.rest=np.array(S['rest'],float); s.arm=np.array(S['arm'],float).reshape(4,4).T; s.ibm=_d(S['ibm'],np.float32).reshape(-1,4,4).transpose(0,2,1).astype(float); s.bone={x:i for i,x in enumerate(s.names)}
    # its separate pieces (corners that lie on one another are one): a label for each triangle, the largest piece 0
    def pieces(s):
        q=np.unique(np.round(s.P*4000).astype(int),axis=0,return_inverse=True)[1].reshape(-1); par=np.arange(q.max()+1)
        def f(a):
            while par[a]!=a: par[a]=par[par[a]]; a=par[a]
            return a
        T=q[s.I]; g0=s.G
        for a,b,c in T:
            a,b,c=f(a),f(b),f(c); par[b]=a; par[f(c)]=a
        r=np.array([f(t[0]) for t in T])*10+g0; u,inv,ct=np.unique(r,return_inverse=True,return_counts=True); o=np.argsort(-ct); rk=np.empty_like(o); rk[o]=np.arange(len(o)); return rk[inv.reshape(-1)]
def clip(name):
    c=next(c for c in pack()['clips'] if c['n']==name); q=_d(c['q'],np.int16); at=0; tr=[]
    for b,kind,nf in c['tr']:
        d=3 if kind else 4; tr.append((b,kind,nf,(q[at:at+nf*d]/(4096.0 if kind else 32767.0)).reshape(nf,d))); at+=nf*d
    return dict(d=c['d'],fps=c['fps'],tr=tr,n=max(t[2] for t in tr))
def _trs(r):
    x,y,z,w=r[3:7]; M=np.eye(4); M[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],[2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]])*np.array(r[7:10]); M[:3,3]=r[:3]; return M
# each bone's matrix at frame f of a clip (None: as made): multiply a corner of the body as made by it
def pose(B,name=None,f=0):
    L=B.rest.copy()
    if name:
        for b,kind,nf,v in clip(name)['tr']: L[b][0:3 if kind else 0]=v[min(nf-1,f)] if kind else L[b][0:0]; L[b][3:7]=L[b][3:7] if kind else v[min(nf-1,f)]
    W=[]
    for i in range(len(B.names)): W.append((W[B.par[i]] if B.par[i]>=0 else B.arm)@_trs(L[i]))
    return np.array([W[i]@B.ibm[i] for i in range(len(W))])
def _mix(sj,sw,M): return np.einsum('nk,nkij->nij',sw,M[sj])
def skin(P,sj,sw,M): X=_mix(sj,sw,M); return np.einsum('nij,nj->ni',X[:,:3,:3],P)+X[:,:3,3]
def skinN(N,sj,sw,M): X=_mix(sj,sw,M)[:,:3,:3]; n=np.einsum('nij,nj->ni',X,N); return n/np.maximum(1e-9,np.linalg.norm(n,axis=1))[:,None]
# a cloth's corners as they lie on the posed body, put back to the body as made, for the bones and weights they will have
def unskin(P,sj,sw,M): X=_mix(sj,sw,M); return np.linalg.solve(X[:,:3,:3],(P-X[:,:3,3])[:,:,None])[:,:,0]
def unskinN(N,sj,sw,M): X=_mix(sj,sw,M)[:,:3,:3]; n=np.linalg.solve(X,N[:,:,None])[:,:,0]; return n/np.maximum(1e-9,np.linalg.norm(n,axis=1))[:,None]
def top4(W):
    # W (n, bones) -> the four largest, adding up to one
    j=np.argsort(-W,axis=1)[:,:4]; w=np.take_along_axis(W,j,1); return j,w/np.maximum(1e-9,w.sum(1))[:,None]
def normals(P,F):
    n=np.zeros_like(P); c=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); 
    for k in range(3): np.add.at(n,F[:,k],c)
    return n/np.maximum(1e-12,np.linalg.norm(n,axis=1))[:,None]
# a picture (Blender's Cycles): L = [(P,F,(r,g,b) or one colour a corner), ...]; ang: from which side (0 the front), size of the picture, what height it looks at
def shot(path,L,ang=0.5,w=420,h=720,y=0.92,dist=3.1,el=0.12,smooth=True,samples=24,N=None):
    import bpy
    from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.render.resolution_x=w; s.render.resolution_y=h; s.view_settings.view_transform='Standard'
    W=bpy.data.worlds.new('w'); s.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(0.55,0.62,0.72,1); W.node_tree.nodes['Background'].inputs[1].default_value=0.9
    for i,(P,F,c) in enumerate(L):
        me=bpy.data.meshes.new('m%d'%i); me.from_pydata([(p[0],-p[2],p[1]) for p in P],[],[tuple(int(v) for v in f) for f in F]); o=bpy.data.objects.new('o%d'%i,me); s.collection.objects.link(o); m=bpy.data.materials.new('c%d'%i); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=0.9
        c=np.asarray(c,float)
        if c.ndim==1: b.inputs['Base Color'].default_value=(*(c**2.2),1)
        else:
            a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([c**2.2,np.ones((len(c),1))],1).astype(np.float32).ravel()); v=m.node_tree.nodes.new('ShaderNodeVertexColor'); v.layer_name='c'; m.node_tree.links.new(v.outputs[0],b.inputs['Base Color'])
        me.materials.append(m)
        if smooth:
            for p in me.polygons: p.use_smooth=True
        me.validate()
    g=bpy.data.meshes.new('g'); g.from_pydata([(-6,-6,0),(6,-6,0),(6,6,0),(-6,6,0)],[],[(0,1,2,3)]); go=bpy.data.objects.new('g',g); s.collection.objects.link(go)
    l=bpy.data.lights.new('s','SUN'); l.energy=3.2; l.angle=0.03; lo=bpy.data.objects.new('s',l); lo.rotation_euler=(0.75,0.15,ang+0.6); s.collection.objects.link(lo)
    c=bpy.data.cameras.new('c'); c.lens=50; co=bpy.data.objects.new('c',c); s.collection.objects.link(co); s.camera=co; e=Vector((math.sin(ang)*dist*math.cos(el),-math.cos(ang)*dist*math.cos(el),y+math.sin(el)*dist)); co.location=e; co.rotation_euler=(Vector((0,0,y))-e).to_track_quat('-Z','Y').to_euler()
    s.render.filepath=path; bpy.ops.render.render(write_still=True)
