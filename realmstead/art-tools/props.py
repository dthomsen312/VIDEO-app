# The second pack of real things (edits235): lights, hangings, the church's furniture, kitchen, study, armour, trades and yard. Scans of museum pieces and
# models from Sketchfab, Poly Haven and Base Mesh, paintings and tapestries from the Metropolitan and Cleveland museums, all CC0 (docs: sources of edits235).
# Each is cut to a slim shape and one slimmer still for afar; its carving is kept in a picture of slopes, its colours and soft shade on one shared sheet.
# What comes unpainted gets oak, iron, bronze or stone here, its edges rounded and worn; what was painted white or blue goes back to bare oak.
# Run: <python with bpy, numpy, pillow, scipy> -I art-tools/props.py <folder of downloads, one folder each> <surface pictures (furniture_tex.py)> <out> [name,name…|all] [bake|look|pack]
# Out: <out>/<name>.npz for each (names can be made again one by one), then props.webp (colours), propsn.jpg (slopes, b: metal), props.bin (shapes, 12 bytes a corner, about one an index), props.json
import os
_f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'furniture.py'); _t=open(_f,encoding='utf8').read().rstrip()
assert _t.endswith('\nmain()'); exec(compile(_t[:-len('main()')],_f,'exec'))
MODE=sys.argv[5] if len(sys.argv)>5 else 'bake'; W,H=4096,3072
# ---- points, turns, cuts, sizes. In Blender z is up and -y toward you; a piece looks at you
def pts(o): P=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',P); return P.reshape(-1,3)
def setpts(o,P): o.data.vertices.foreach_set('co',P.ravel()); o.data.update()
def turn(o,up=0,tip=0,roll=0):   # degrees: about the upright, toward you, sideways
    from mathutils import Euler
    for e in ((math.radians(tip),0,0),(0,math.radians(roll),0),(0,0,math.radians(up))): o.matrix_world=Euler(e).to_matrix().to_4x4()@o.matrix_world
    only(o); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
def cutoff(o,ax,side,share):   # what lies beyond a plane across it goes: ax 0 1 2, side '<' below or '>' above, share of its length there
    P=pts(o); a,b=P[:,ax].min(),P[:,ax].max(); co=[0,0,0]; no=[0,0,0]; co[ax]=float(a+(b-a)*share); no[ax]=1; m=bmesh.new(); m.from_mesh(o.data); bmesh.ops.bisect_plane(m,geom=m.verts[:]+m.edges[:]+m.faces[:],plane_co=co,plane_no=no,clear_inner=side=='<',clear_outer=side=='>'); m.to_mesh(o.data); m.free()
def fit(o,I):   # to its true size, its foot's middle at the origin
    P=pts(o); mn,mx=P.min(0),P.max(0); k=next(I[a]/(mx-mn)[i] for a,i in (('h',2),('w',0),('d',1)) if a in I); q=np.array(I.get('sq',(1,1,1)),float)*k; setpts(o,(P-[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,mn[2]])*q)
def load(f,name='hi',at=(0,0,0)):
    d=os.path.join(SRC,f); g=next(x for x in sorted(os.listdir(d)) if x.lower().endswith(('.glb','.gltf'))); was=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(d,g)); obs=[o for o in bpy.data.objects if o not in was and o.type=='MESH']
    for o in obs:
        if o.data.shape_keys: only(o); o.shape_key_clear()
    o=join(obs,name)
    for x in [x for x in bpy.data.objects if x not in was and x is not o]: bpy.data.objects.remove(x)
    while len(o.data.uv_layers)>1: o.data.uv_layers.remove(o.data.uv_layers[-1])
    for m in o.data.materials:   # (a picture that was to shine by itself: paint like the others)
        if m and m.use_nodes and not bsdf(m):
            n=m.node_tree.nodes; im=next((x.image for x in n if x.type=='TEX_IMAGE' and x.image),None); n.clear(); b=n.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value=0.7; m.node_tree.links.new(b.outputs[0],n.new('ShaderNodeOutputMaterial').inputs['Surface'])
            if im: t=n.new('ShaderNodeTexImage'); t.image=im; m.node_tree.links.new(t.outputs['Color'],b.inputs['Base Color'])
    for m in o.data.materials:   # (an old way of writing shine makes a mirror of it here: back to paint and wood)
        b=m and bsdf(m); s=b and b.inputs['IOR']
        if s and not s.is_linked and s.default_value>10:
            s.default_value=1.45
            for q in ('Specular IOR Level','Specular Tint'):
                for l in list(b.inputs[q].links): m.node_tree.links.remove(l)
            b.inputs['Specular IOR Level'].default_value=0.3; b.inputs['Specular Tint'].default_value=(1,1,1,1)
    return o
def bsdf(m): return next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
def split(o):   # its loose parts
    only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); was=set(bpy.data.objects); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT'); return [o]+[x for x in bpy.data.objects if x not in was]
def grain(o,s=0.9,seed=None):   # a second picture place for each face: along the part's own length, as the wood grows (or a rope runs)
    P=pts(o); c=P.mean(0); w,v=np.linalg.eigh(np.cov((P-c).T)+np.eye(3)*1e-12); A,B,C=v[:,2],v[:,1],v[:,0]; d=o.data; L=d.uv_layers.get('g') or d.uv_layers.new(name='g'); r=np.random.RandomState(int(abs(c@[7919,104729,1299709])*1000)%2**31 if seed is None else seed); off=r.rand(2)*7
    n=len(d.loops); vi=np.empty(n,int); d.loops.foreach_get('vertex_index',vi); fn=np.empty(len(d.polygons)*3); d.polygons.foreach_get('normal',fn); fn=fn.reshape(-1,3); tot=np.empty(len(d.polygons),int); d.polygons.foreach_get('loop_total',tot); fi=np.repeat(np.arange(len(tot)),tot); Q=P[vi]-c; N=fn[fi]
    a,b,e=Q@A,Q@B,Q@C; end=np.abs(N@A)>0.75; side=np.abs(N@B)>np.abs(N@C); u=np.where(end,b,a); q=np.where(end,e,np.where(side,e,b)); uv=np.stack([u*s+off[0],q*s+off[1]+np.where(side,0.37,0)],1); L.data.foreach_set('uv',uv.astype(np.float32).ravel())
# ---- what the bare ones are made of
def stuff(kind,**o):
    m=bpy.data.materials.new(kind); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=bsdf(m); P=n.new('ShaderNodeTexCoord').outputs['Object']
    def noise_(s,d=6,r=0.6,off=0):
        x=n.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=s; x.inputs['Detail'].default_value=d; x.inputs['Roughness'].default_value=r; q=n.new('ShaderNodeMapping'); q.inputs['Location'].default_value=(off,off*1.7,off*0.3); l.new(P,q.inputs['Vector']); l.new(q.outputs['Vector'],x.inputs['Vector']); return x.outputs[0]
    def ramp(s,a,c): x=n.new('ShaderNodeMapRange'); x.inputs['From Min'].default_value=a; x.inputs['From Max'].default_value=c; l.new(s,x.inputs['Value']); return x.outputs[0]
    def mix(f,a,c,how='MIX'):
        x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=how; l.new(f,x.inputs['Factor']) if hasattr(f,'links') else setattr(x.inputs['Factor'],'default_value',f)
        for v,i in ((a,6),(c,7)): l.new(v,x.inputs[i]) if hasattr(v,'links') else setattr(x.inputs[i],'default_value',(*v,1))
        return x.outputs[2]
    def bump(h,dist,st=1.0,over=None):
        x=n.new('ShaderNodeBump'); x.inputs['Distance'].default_value=dist; x.inputs['Strength'].default_value=st; l.new(h,x.inputs['Height']); over and l.new(over,x.inputs['Normal']); return x.outputs[0]
    def pict(path,s=None,data=False):   # laid along the grain
        i=n.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(path,check_existing=True); i.image.colorspace_settings.name='Non-Color' if data else 'sRGB'; u=n.new('ShaderNodeUVMap'); u.uv_map='g'; q=n.new('ShaderNodeMapping'); q.inputs['Scale'].default_value=(s or 1,s or 1,1); l.new(u.outputs[0],q.inputs['Vector']); l.new(q.outputs[0],i.inputs['Vector']); return i.outputs['Color']
    edge=n.new('ShaderNodeNewGeometry').outputs['Pointiness']; worn=ramp(edge,0.51,0.62); deep=ramp(edge,0.49,0.42); col=met=nor=None
    if kind=='iron':
        col=mix(ramp(noise_(16),0.3,0.7),(0.052,0.047,0.044),(0.105,0.095,0.087)); ru=ramp(noise_(5.5,9,0.72,3),0.54,0.72); col=mix(ru,col,(0.15,0.072,0.032)); col=mix(worn,col,(0.17,0.16,0.15)); nor=bump(noise_(48,3),0.0016,0.7,bump(noise_(9,2),0.006,0.5)); met=n.new('ShaderNodeMath'); met.operation='MULTIPLY_ADD'; l.new(ru,met.inputs[0]); met.inputs[1].default_value=-0.8; met.inputs[2].default_value=0.85; met=met.outputs[0]
    elif kind=='steel': col=mix(ramp(noise_(7,8,0.65),0.35,0.7),(0.40,0.395,0.39),(0.20,0.19,0.185)); col=mix(ramp(noise_(30,9,0.75,5),0.62,0.78),col,(0.11,0.075,0.05)); col=mix(worn,col,(0.55,0.54,0.52)); nor=bump(noise_(22,2),0.0014,0.6); met=1.0
    elif kind in('brass','bronze'):
        a,c,g=((0.47,0.31,0.115),(0.23,0.14,0.055),(0.13,0.11,0.06)) if kind=='brass' else ((0.21,0.14,0.066),(0.095,0.066,0.036),(0.10,0.16,0.115)); col=mix(ramp(noise_(9,7,0.62),0.35,0.68),a,c); col=mix(ramp(noise_(4,9,0.7,2),0.55,0.75),col,g); col=mix(deep,col,(0.05,0.04,0.025)); col=mix(worn,col,tuple(1.35*v for v in a)); nor=bump(noise_(30,2),0.001,0.5); met=0.95
    elif kind=='wax': col=mix(ramp(noise_(30,4),0.35,0.7),(0.80,0.69,0.47),(0.66,0.53,0.32)); nor=bump(noise_(40,3),0.0012,0.6); met=0.0
    elif kind=='stone': col=mix(ramp(noise_(3.2,8,0.66),0.33,0.7),(0.47,0.425,0.345),(0.29,0.262,0.215)); col=mix(ramp(noise_(70,3,0.6,4),0.35,0.75),col,mix(0.55,col,(0.2,0.18,0.15))); col=mix(deep,col,(0.16,0.145,0.12)); col=mix(worn,col,(0.55,0.51,0.43)); nor=bump(noise_(55,6,0.7),0.004,0.8,bump(noise_(9,4),0.012,0.6)); met=0.0
    elif kind=='coal':   # charcoal, ash on its heads, embers in its cracks
        h=noise_(26,5,0.6); col=mix(ramp(h,0.38,0.62),(0.012,0.010,0.009),(0.11,0.10,0.095)); col=mix(ramp(noise_(17,3,0.5,7),0.56,0.70),col,(0.85,0.17,0.02)); nor=bump(h,0.02,1.0); met=0.0
    elif kind=='mail': c=pict(os.path.join(SRC,'ambientcg_Chainmail004','Chainmail004_1K-JPG_Color.jpg'),o.get('s',1.0)); a=pict(os.path.join(SRC,'ambientcg_Chainmail004','Chainmail004_1K-JPG_Opacity.jpg'),o.get('s',1.0),True); col=mix(a,(0.016,0.013,0.011),mix(1.0,c,(0.62,0.60,0.58),'MULTIPLY')); nor=bump(a,0.003,0.9); met=0.7
    elif kind in('oak','ash','dark'):
        c=pict(T('ash.jpg' if kind=='ash' else 'oak.jpg')); h=pict(T('ashh.png' if kind=='ash' else 'oakh.png'),None,True); t=o.get('tint') or dict(oak=(1.02,0.88,0.72),ash=(0.80,0.74,0.60),dark=(0.46,0.35,0.26))[kind]; col=mix(1.0,c,t,'MULTIPLY'); q=mix(1.0,col,(0.46,0.42,0.38),'MULTIPLY'); col=mix(ramp(noise_(2.6,6,0.6),0.42,0.75),col,q); col=mix(deep,col,mix(1.0,col,(0.35,0.31,0.28),'MULTIPLY')); col=mix(worn,col,mix(1.0,col,(1.45,1.40,1.30),'MULTIPLY')); nor=bump(h,0.0022,o.get('b',0.55)); met=0.0
    elif kind=='leather': c=pict(os.path.join(SRC,'ambientcg_Leather033A','Leather033A_1K-JPG_Color.jpg'),1.6); col=mix(1.0,c,o.get('tint') or (1.9,1.9,1.7),'MULTIPLY'); col=mix(worn,col,(0.30,0.19,0.11)); nor=bump(noise_(70,4),0.0014,0.7); met=0.0
    elif kind=='cloth': c=pict(T('hessian_diff.jpg'),3.0); col=mix(1.0,c,o.get('tint') or (1.0,0.92,0.8),'MULTIPLY'); nor=bump(pict(T('hessian_disp.jpg'),3.0,True),0.002,0.7); met=0.0
    elif kind=='tow': col=mix(ramp(noise_(45,6,0.7),0.3,0.7),(0.045,0.030,0.018),(0.17,0.115,0.06)); zz=n.new('ShaderNodeSeparateXYZ'); l.new(P,zz.inputs[0]); col=mix(ramp(zz.outputs[2],o['z0'],o['z1']),col,(0.010,0.009,0.008)); nor=bump(noise_(60,5),0.006,1.0); met=0.0
    l.new(col,b.inputs['Base Color']); nor and l.new(nor,b.inputs['Normal'])
    if hasattr(met,'links'): l.new(met,b.inputs['Metallic'])
    else: b.inputs['Metallic'].default_value=met
    return m
STUFF={}
def of(kind,**o): k=(kind,tuple(sorted(o.items()))); STUFF[k]=STUFF.get(k) or stuff(kind,**o); return STUFF[k]
def worn(o,m,bev=0.003,wear=0.0010,step=0.03,g=0.9):   # a bare part made real: its material, its edges rounded, its faces a little uneven
    o.data.materials.clear(); o.data.materials.append(m); grain(o,g); only(o); bpy.ops.object.shade_flat()
    if bev:
        q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=2; q.limit_method='ANGLE'; q.angle_limit=math.radians(30); bpy.ops.object.modifier_apply(modifier='b')
    e=np.array([(o.data.vertices[a].co-o.data.vertices[b].co).length for a,b in (x.vertices for x in o.data.edges)]); n=int(min(4,max(0,math.ceil(math.log2(max(1.0,np.percentile(e,95)/step)))))); n=min(n,max(0,int(math.log(max(1,160000/max(1,len(o.data.polygons))),4))))
    if n: q=o.modifiers.new('s','SUBSURF'); q.subdivision_type='SIMPLE'; q.levels=n; bpy.ops.object.modifier_apply(modifier='s')
    if wear:
        P=pts(o); N=np.empty(len(P)*3); o.data.vertices.foreach_get('normal',N); N=N.reshape(-1,3); setpts(o,P+N*np.array([noise.noise(Vector(p*21))*0.65+noise.noise(Vector(p*55))*0.35 for p in P])[:,None]*wear)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38)); return o
def twin(o): c=o.copy(); c.data=o.data.copy(); bpy.context.scene.collection.objects.link(c); c.data.materials.clear(); return c
def obj(name,v,f): d=bpy.data.meshes.new(name); d.from_pydata([tuple(map(float,p)) for p in v],[],f); d.update(); o=bpy.data.objects.new(name,d); bpy.context.scene.collection.objects.link(o); return o
def lathe(prof,n,at=(0,0,0),name='l'):   # turned: [(radius, height)…] from below
    v=[];R=[]
    for r,z in prof:
        if r<1e-6: R.append([len(v)]); v.append((at[0],at[1],at[2]+z)); continue
        R.append([len(v)+i for i in range(n)]); v+=[(at[0]+r*math.cos(i/n*2*math.pi),at[1]+r*math.sin(i/n*2*math.pi),at[2]+z) for i in range(n)]
    f=[]
    for A,B in zip(R,R[1:]):
        for i in range(n):
            j=(i+1)%n; q=(A[0],B[j],B[i]) if len(A)==1 and len(B)>1 else (A[i],A[j],B[0]) if len(B)==1 and len(A)>1 else (A[i],A[j],B[j],B[i]) if len(A)>1 else None
            q and f.append(q)
    return obj(name,v,f)
def tube(P,r,n=8,name='t',flat=1.0,close=True):   # a round (or flattened) bar along points; r one number or one each
    P=[np.array(p,float) for p in P]; r=[r]*len(P) if not hasattr(r,'__len__') else r; v=[];q=None
    for i,p in enumerate(P):
        d=P[min(i+1,len(P)-1)]-P[max(i-1,0)]; d/=np.linalg.norm(d)
        if q is None: q=np.cross(d,(0,0,1) if abs(d[2])<0.8 else (0,1,0))
        q=q-d*(q@d); q/=np.linalg.norm(q); e=np.cross(d,q); v+=[tuple(p+(q*math.cos(a)+e*math.sin(a)*flat)*r[i]) for a in (np.arange(n)+0.5)/n*2*math.pi]
    f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(P)-1) for j in range(n)]
    if close: f+=[tuple(range(n))[::-1],tuple((len(P)-1)*n+j for j in range(n))]
    o=obj(name,v,f); return o
def box(x0,x1,y0,y1,z0,z1): return obj('b',[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)])
FL=[]   # where the flames of the piece in hand burn: x, y, z, how big
def both(o,m,**k): lo=twin(o); return worn(o,m,**k),lo   # (the fine one and the slim one of a part made here)
def taper(x,y,z,r,h,fire=1.0,n=7):   # a wax candle, a little burnt down
    FL.append((x,y,z+h,fire)); q=lathe([(0,0),(r,0),(r*1.02,h*0.3),(r*0.97,h*0.93),(r*0.8,h*0.99),(r*0.45,h*0.965),(0.0,h*0.96)],22,(x,y,z)); w=lathe([(0,0),(0.0012,0),(0.0012,0.012),(0,0.012)],5,(x,y,z+h*0.96)); hi=[worn(q,of('wax'),0,0.0006,0.02),worn(w,of('coal'),0,0,0.05)]; return only(*hi) or hi,[lathe([(r,0),(r,h),(0,h)],n,(x,y,z))]
# ---- the pieces that come as they are: a model, turned, cut, brought to its size, and what is added to it
def model(k,I):
    hi=load(I['f'])
    if I.get('pics'):   # (what has no picture on it is the museum's stand)
        ok=[i for i,m in enumerate(hi.data.materials) if any(n.type=='TEX_IMAGE' for n in m.node_tree.nodes)]; m=bmesh.new(); m.from_mesh(hi.data); bmesh.ops.delete(m,geom=[f for f in m.faces if f.material_index not in ok],context='FACES'); m.to_mesh(hi.data); m.free()
    if 'rot' in I: turn(hi,*I['rot'])
    for c in I.get('cut',()): cutoff(hi,*c)
    fit(hi,I); lo=None
    if 'mend' in I:   # (a find's small holes closed again, below a height)
        m=bmesh.new(); m.from_mesh(hi.data); bmesh.ops.remove_doubles(m,verts=m.verts,dist=2e-5); E=[e for e in m.edges if e.is_boundary and max(v.co.z for v in e.verts)<I['mend']]; q=bmesh.ops.holes_fill(m,edges=E,sides=0)['faces']; bmesh.ops.triangulate(m,faces=q); m.to_mesh(hi.data); m.free()
    if 'of' in I:   # unpainted: each loose part gets what it is made of (None: left away, a flame burnt there)
        A=[];B=[]
        for o in split(hi):
            P=pts(o); mn,mx=P.min(0),P.max(0); m=I['of'](mn,mx) if callable(I['of']) else I['of']
            if m is None: FL.append((float((mn[0]+mx[0])/2),float((mn[1]+mx[1])/2),float(mn[2]),I.get('fire',1.0))); bpy.data.objects.remove(o); continue
            lo_=twin(o); s=I.get('low') and I['low'](mn,mx); s and slim(lo_,s); B.append(lo_); A.append(worn(o,of(m) if isinstance(m,str) else of(m[0],**m[1]),I.get('bev',0.003),I.get('wear',0.0010),I.get('step',0.03),I.get('g',0.9)))
        hi=join(A,'hi'); lo=join(B,'lo_')
    if 'oak' in I:   # its paint off: the light and dark of it stay, over oak
        L=split(hi)
        for o in L: grain(o,0.8)
        hi=join(L,'hi')
        for m in hi.data.materials:
            b=bsdf(m); s=b.inputs['Base Color'].links[0].from_socket; im=next(n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and ('diff' in n.image.name.lower() or 'col' in n.image.name.lower())).copy(); im.scale(64,64); q=np.array(im.pixels[:]).reshape(-1,4)[:,:3]; q=q[q.max(1)>0.02]; q=np.where(q<0.04045,q/12.92,((q+0.055)/1.055)**2.4); mean=float(np.median(q@[0.2126,0.7152,0.0722]))
            n=m.node_tree.nodes; l=m.node_tree.links
            i=n.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(T('oak.jpg'),check_existing=True); u=n.new('ShaderNodeUVMap'); u.uv_map='g'; l.new(u.outputs[0],i.inputs['Vector']); bw=n.new('ShaderNodeRGBToBW'); l.new(s,bw.inputs[0]); d=n.new('ShaderNodeMath'); d.operation='DIVIDE'; d.inputs[1].default_value=mean; l.new(bw.outputs[0],d.inputs[0]); e=n.new('ShaderNodeMath'); e.operation='POWER'; e.inputs[1].default_value=I.get('keep',0.55); l.new(d.outputs[0],e.inputs[0]); g=n.new('ShaderNodeClamp'); g.inputs['Min'].default_value=0.3; g.inputs['Max'].default_value=1.45; l.new(e.outputs[0],g.inputs[0])
            x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs['Factor'].default_value=1; l.new(i.outputs[0],x.inputs[6]); x.inputs[7].default_value=(*I['oak'],1); y=n.new('ShaderNodeMix'); y.data_type='RGBA'; y.blend_type='MULTIPLY'; y.inputs['Factor'].default_value=1; l.new(x.outputs[2],y.inputs[6]); l.new(g.outputs[0],y.inputs[7]); l.new(y.outputs[2],b.inputs['Base Color'])
        hi.data.uv_layers.active_index=0; hi.data.uv_layers[0].active_render=True
    return hi,lo

# ---- what is put together or added here
def join2(L): return join([a for a,b in L],'hi'),join([b for a,b in L],'lo_')
def basket(z,k=1.0,x=0,y=0,full=True):   # an iron cresset: the basket of a flambeau, full of pine knots burnt to coal at their heads
    b=load('basemesh_iron-flambeaux-01','bk'); cutoff(b,2,'<',0.60); P=pts(b); c=(P.min(0)+P.max(0))/2; setpts(b,(P-[c[0],c[1],P[:,2].min()])*k+[x,y,z]); L=[]
    for o in split(b): lo=twin(o); slim(lo,150 if len(lo.data.polygons)>200 else 40); L.append((worn(o,of('iron'),0.0008,0.0006,0.02),lo))
    top=float((P[:,2].max()-P[:,2].min())*k+z); R=np.random.RandomState(5)
    if full:
        for i in range(7):
            a=i*2.4+R.rand()*0.5; r=(0.022+0.020*R.rand())*k*(i>0); p0=(x+math.cos(a)*r,y+math.sin(a)*r,z+0.07*k); q=(x+math.cos(a)*r*1.5+0.01*R.randn(),y+math.sin(a)*r*1.5+0.01*R.randn(),top-0.015*k+0.05*R.rand()*k); o=tube([p0,tuple((u+v)/2 for u,v in zip(p0,q)),q],[0.016*k,0.0175*k,0.011*k],7); L.append(both(o,of('tow',z0=top-0.06*k,z1=top),bev=0,wear=0.004,step=0.008))
        FL.append((x,y,top-0.01,1.6*k))
    return L
def outline(o,m=72):   # how far a turned thing reaches from its middle at each height, and where that middle is (old ones lean)
    d=o.data; d.calc_loop_triangles(); V=np.array([v.co[:] for v in d.vertices]); A=V[np.array([t.vertices[:] for t in d.loop_triangles])]; a=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1); g=np.random.default_rng(1); i=g.choice(len(A),200000,p=a/a.sum()); u=np.sort(g.random((200000,2)),axis=1); S=(A[i]*np.stack([u[:,0],u[:,1]-u[:,0],1-u[:,1]],1)[...,None]).sum(1); h=float(V[:,2].max()); k=np.clip((S[:,2]/h*m).astype(int),0,m-1); L=[];C=[]
    for j in range(m):
        q=S[k==j,:2]
        if len(q)>20: c=(np.percentile(q,1,axis=0)+np.percentile(q,99,axis=0))/2; L.append((float(np.percentile(np.hypot(*(q-c).T),96)),(j+0.5)*h/m)); C.append(c)
    Z=[b for a,b in L]; C=np.array(C); return L,h,np.stack([np.polyval(np.polyfit(Z,C[:,i],1),Z) for i in (0,1)],1)   # (it leans as a whole)
def fewer(L,e):   # an outline with only the corners that matter
    a,b=np.array(L[0]),np.array(L[-1]); d=b-a; n=max(float(np.hypot(*d)),1e-9); D=[abs(d[0]*(p[1]-a[1])-d[1]*(p[0]-a[0]))/n for p in L]; i=int(np.argmax(D)); return fewer(L[:i+1],e)[:-1]+fewer(L[i:],e) if D[i]>e and 0<i<len(L)-1 else [L[0],L[-1]]
def m_pewtercup(I):   # a cup turned on a lathe: the coarse one is turned anew after the fine one's outline, its bowl hollow
    q=dict(I); q.pop('make'); hi,_=model('pewtercup',q); L,h,C=outline(hi); Z=[b for a,b in L]; L=fewer(L,0.0014); L[0]=(L[0][0],0.0); L[-1]=(L[-1][0],h); R=[(a,b) for a,b in L if b>0.70*h][::-1]; w=0.0035; lo=lathe(L+[(a-w,b) for a,b in R]+[(max(0.4*R[-1][0],0.01),0.665*h),(0,0.655*h)],18,name='lo_'); P=pts(lo); P[:,0]+=np.interp(P[:,2],Z,C[:,0]); P[:,1]+=np.interp(P[:,2],Z,C[:,1]); setpts(lo,P); return hi,lo
def m_skep(I):   # a hive of coiled straw: turned after its outline, the coils on the picture of slopes
    q=dict(I); q.pop('make'); hi,_=model('skep',q); L,h,C=outline(hi,48); Z=[b for a,b in L]; L=fewer(L,0.004); L[0]=(L[0][0],0.0); L=L[:-1]+[(L[-1][0],h*0.985),(0,h)]; lo=lathe(L,22,name='lo_'); P=pts(lo); P[:,0]+=np.interp(P[:,2],Z,C[:,0]); P[:,1]+=np.interp(P[:,2],Z,C[:,1]); setpts(lo,P); return hi,lo
def m_widetub(I):   # a tub of staves, the slim one a round wall with its floor, two hoops and the rings by which it is carried
    q=dict(I); q.pop('make'); hi,_=model('widetub',q); R=[]
    for o in split(twin(hi)):
        P=pts(o); d=P.max(0)-P.min(0); c=(P.max(0)+P.min(0))/2
        if d.max()<0.17 and abs(c[0])>0.25: slim(o,64); R.append(o)
        else: bpy.data.objects.remove(o)
    r=lambda z:0.243+0.186*z; hoop=lambda a,b,e:lathe([(r(a)-0.004,a),(r(a)+e,a+0.002),(r(b)+e,b-0.002),(r(b)-0.004,b)],24)
    return hi,join([lathe([(r(0),0),(0.3065,0.342),(0.3075,0.35),(0.288,0.35),(0.230,0.034),(0,0.034)],24),hoop(0.008,0.035,0.0075),hoop(0.219,0.246,0.0085)]+R,'lo_')
def m_wallcresset(I):   # on an iron arm from a plate nailed to the wall
    L=basket(0.30,1.18,0,-0.235); m=of('iron')
    L.append(both(box(-0.036,0.036,-0.012,0.0,0.0,0.33),m,bev=0.003,step=0.02)); L.append(both(tube([(0,-0.008,0.255),(0,-0.10,0.262),(0,-0.18,0.27),(0,-0.225,0.292),(0,-0.235,0.325)],0.0125,4),m,bev=0.002,step=0.012)); L.append(both(tube([(0,-0.008,0.055),(0,-0.06,0.075),(0,-0.115,0.14),(0,-0.15,0.215),(0,-0.175,0.262)],0.0095,4),m,bev=0.002,step=0.012))
    for z in (0.03,0.165,0.30): L.append(both(lathe([(0.013,0),(0.011,0.006),(0.0,0.011)],7),m,bev=0,step=0.01)); [turn(o,tip=90) or setpts(o,pts(o)+[0,-0.012,z]) for o in L[-1]]
    return join2(L)
def m_standcresset(I):   # the same on a tall iron stand of three feet, for a court or a gate
    L=basket(1.50,1.25); m=of('iron'); L.append(both(lathe([(0,0.30),(0.017,0.30),(0.016,0.9),(0.0165,1.52),(0,1.52)],8),m,bev=0,wear=0.0012,step=0.03))
    for z,r in ((0.30,0.030),(0.95,0.026),(1.47,0.030)): L.append(both(lathe([(0.014,z-0.018),(r,z-0.010),(r,z+0.010),(0.014,z+0.018)],8),m,bev=0.002,step=0.02))
    for i in range(3): a=i*2.0944+0.5; c,s=math.cos(a),math.sin(a); L.append(both(tube([(c*0.012,s*0.012,0.42),(c*0.05,s*0.05,0.345),(c*0.13,s*0.13,0.20),(c*0.215,s*0.215,0.055),(c*0.255,s*0.255,0.012),(c*0.295,s*0.295,0.012)],[0.013,0.013,0.013,0.013,0.015,0.017],4),m,bev=0.002,step=0.02))
    return join2(L)
def coals(x,y,z,r,h,seed=1,sticks=4):   # a heap of charcoal and ash with embers in it, a few billets on top
    R=np.random.RandomState(seed); o=lathe([(0,0),(r*0.9,0.0),(r,h*0.18),(r*0.86,h*0.55),(r*0.5,h*0.9),(0,h)],28,(x,y,z)); lo=lathe([(r,h*0.1),(r*0.8,h*0.6),(0,h)],9,(x,y,z)); only(o); q=o.modifiers.new('s','SUBSURF'); q.levels=3; bpy.ops.object.modifier_apply(modifier='s'); P=pts(o); c=np.array([x,y,z]); setpts(o,P+np.array([(noise.noise(Vector((p-c)*22))*0.7+abs(noise.noise(Vector((p-c)*48)))*0.5)*Vector((0.3,0.3,1)) for p in P])*h*0.55); L=[(worn(o,of('coal'),0,0,9),lo)]
    for i in range(sticks): a=R.rand()*3.1; d=np.array([math.cos(a),math.sin(a),0.10*R.randn()]); m=np.array([x+R.randn()*r*0.2,y+R.randn()*r*0.2,z+h*(0.86+0.12*i)]); s=r*(0.55+0.3*R.rand()); L.append(both(tube([m-d*s,m,m+d*s],[r*0.075,r*0.085,r*0.07],7),of('tow',z0=z+h*0.5,z1=z+h*1.2),bev=0,wear=0.005,step=0.01))
    FL.append((x,y,z+h*0.8,3.2*r/0.3)); return L
def m_sconce(I):   # a candle on the wall: a beaten plate behind it that throws the light back, an arm, a drip pan
    m=of('brass'); n=18; O=[(-0.055,0.0),(0.055,0.0),(0.062,0.10),(0.058,0.20)]+[(0.058*math.cos(t),0.20+0.085*math.sin(t)*(1+0.35*math.sin(t)**6)) for t in np.linspace(0.12,math.pi-0.12,n)]+[(-0.058,0.20),(-0.062,0.10)]; v=[(x,y,z) for y in (-0.004,0.0) for x,z in O]; k=len(O); f=[tuple(range(k)),tuple(range(2*k-1,k-1,-1))]+[(i,i+k,(i+1)%k+k,(i+1)%k) for i in range(k)]; o=obj('plate',v,f); only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); lo=twin(o); only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.mesh.subdivide(number_cuts=6); bpy.ops.object.mode_set(mode='OBJECT'); P=pts(o); r=np.hypot(P[:,0]/0.055,(P[:,2]-0.165)/0.10); P[:,1]-=0.010*np.clip(1-r,0,1)**0.7*(P[:,1]<-0.002)-0.0030*np.exp(-((r-1.12)/0.06)**2)*(P[:,1]<-0.002)*-1; setpts(o,P); L=[(worn(o,m,0,0.0008,9),lo)]
    L.append(both(tube([(0,-0.003,0.045),(0,-0.035,0.030),(0,-0.075,0.030),(0,-0.098,0.05),(0,-0.10,0.072)],[0.0065,0.0065,0.006,0.006,0.007],6),m,bev=0,step=0.01)); L.append(both(lathe([(0.0,0.072),(0.020,0.072),(0.040,0.079),(0.047,0.090),(0.0445,0.091),(0.036,0.082),(0.013,0.078),(0.0135,0.106),(0.0105,0.106),(0,0.104)],14,(0,-0.10,0)),m,bev=0,step=0.01)); L.append(tuple(join(q,'t') for q in taper(0,-0.10,0.104,0.0098,0.135,0.8))); return join2(L)
def m_armstand(I):   # a harness for foot on its wooden stand: mail shirt, breast and back, a close helm above
    w=of('oak'); L=[both(box(-0.028,0.028,-0.028,0.028,0.05,1.42),w,bev=0.004,wear=0.0015),both(box(-0.19,0.19,-0.022,0.022,1.325,1.375),w,bev=0.006)]
    for a in (45,135):
        q=both(box(-0.30,0.30,-0.042,0.042,0.0,0.055),w,bev=0.006,wear=0.0015); [turn(o,up=a) for o in q]; L.append(q)
    def shirt(n,m,fine):
        K=[(1.415,0.070,0.062),(1.40,0.115,0.080),(1.365,0.195,0.095),(1.30,0.222,0.112),(1.18,0.222,0.128),(1.02,0.208,0.126),(0.92,0.202,0.124),(0.80,0.222,0.142),(0.68,0.240,0.156),(0.575,0.250,0.164)]; v=[];U=[]
        for i in range(m+1):
            t=i/m; z=float(np.interp(t,np.linspace(0,1,len(K)),[q[0] for q in K])); rx=float(np.interp(t,np.linspace(0,1,len(K)),[q[1] for q in K])); ry=float(np.interp(t,np.linspace(0,1,len(K)),[q[2] for q in K])); s=sm(0.5,1.0,t)
            for j in range(n): a=j/n*2*math.pi; g=1+s*(0.055*math.sin(a*7+1.1)+0.03*math.sin(a*11+t*2))+(0.02*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,z*5))) if fine else 0); v.append((rx*g*math.cos(a),ry*g*math.sin(a),z+(s*0.018*math.sin(a*3+0.6)+(0.006*noise.noise(Vector((a*9,1,2))) if fine else 0))*(i==m)))
        f=[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(m) for j in range(n)]; f.append(tuple(m*n+j for j in range(n))[::-1]); return obj('shirt',v,f)
    A=shirt(84,64,True); B=shirt(18,8,False); mail=of('mail',s=5.0); L.append((worn(A,mail,0,0,9,1.0),B)); 
    d=A.data; uv=d.uv_layers['g'].data   # the rings run round the body, not along its planes
    P=pts(A); 
    for p in d.polygons:
        a0=None
        for li in p.loop_indices:
            q=P[d.loops[li].vertex_index]; a=math.atan2(q[1]/0.6,q[0]); a0=a if a0 is None else a0; a+=2*math.pi*round((a0-a)/(2*math.pi)); uv[li].uv=(a*0.20,q[2])
    for s in (-1,1):
        path=[(s*0.165,0,1.355),(s*0.225,0,1.315),(s*0.262,-0.004,1.22),(s*0.278,-0.010,1.10),(s*0.284,-0.012,1.01)]; R_=[0.074,0.086,0.083,0.078,0.083]; o=tube(path,R_,26,flat=0.80); q=tube(path,R_,9,flat=0.80); only(o); z=o.modifiers.new('s','SUBSURF'); z.levels=2; bpy.ops.object.modifier_apply(modifier='s'); L.append((worn(o,mail,0,0.003,0.02,1.0),q))
    st=of('steel')
    for up,y,k in ((0,-0.075,(1.20,1.18,1.0)),(180,0.070,(1.20,0.85,1.0))):   # the breast, and the back made from it
        b=load('basemesh_breastplate-armor-01','bp'); turn(b,up=I.get('bp',0)+up); P=pts(b); mn,mx=P.min(0),P.max(0); c=(mn+mx)/2; setpts(b,(P-[c[0],c[1],mn[2]])*k+[0,y,0.93])
        for o in split(b): q=twin(o); slim(q,150 if len(q.data.polygons)>300 else 40); L.append((worn(o,st,0.0012,0.0010,0.02),q))
    h=load(FROM['closehelm'],'helm'); turn(h,*I.get('helm',(0,0,0))); fit(h,dict(h=0.40)); P=pts(h); setpts(h,P+[0,-0.012,1.365]); thick(h,0.011); q=twin(h); q.data.uv_layers.remove(q.data.uv_layers[0]); shell(q,0.16); slim(q,820); L.insert(0,(h,q)); hi,lo=join2(L); hi.data.uv_layers[0].active_render=True; return hi,lo
def m_quern(I):   # the hand mill: a found upper stone on a nether one, a stick to turn it by
    a=load(FROM['quern'],'up'); turn(a,*I['stone']); fit(a,dict(w=0.47)); P=pts(a); setpts(a,P+[0,0,0.115]); q=twin(a); q.data.uv_layers.remove(q.data.uv_layers[0]); slim(q,300); st=of('stone')
    L=[(a,q),both(lathe([(0,0),(0.262,0.0),(0.268,0.03),(0.262,0.105),(0.245,0.122),(0.0,0.128)],30),of('stone',tint=(0.62,0.58,0.52)),bev=0,wear=0.007,step=0.012)]; L.append(both(tube([(I['peg'][0],I['peg'][1],0.15),(I['peg'][0]*1.02,I['peg'][1]*1.02,0.27),(I['peg'][0],I['peg'][1],0.385)],[0.0155,0.0145,0.0165],8),of('ash'),bev=0,wear=0.0015,step=0.012)); hi,lo=join2(L); hi.data.uv_layers[0].active_render=True; return hi,lo
def leaf(name,pic,box_,G):   # pages with the picture on them: G corner grid [j][i] up from the foot; the picture upright on it
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; i=n.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(os.path.join(SRC,pic,'pic.jpg'),check_existing=True); u=n.new('ShaderNodeUVMap'); u.uv_map='g'; l.new(u.outputs[0],i.inputs[0]); l.new(i.outputs[0],bsdf(m).inputs['Base Color']); bsdf(m).inputs['Metallic'].default_value=0
    ny,nx=len(G),len(G[0]); o=obj(name,[p for r in G for p in r],[(j*nx+a,j*nx+a+1,(j+1)*nx+a+1,(j+1)*nx+a) for j in range(ny-1) for a in range(nx-1)]); o.data.materials.append(m); uv=o.data.uv_layers.new(name='g').data; x0,y0,x1,y1=box_
    for p in o.data.polygons:
        for li in p.loop_indices: v=o.data.loops[li].vertex_index; uv[li].uv=(x0+(x1-x0)*(v%nx)/(nx-1),1-y1+(y1-y0)*(v//nx)/(ny-1))
    for p in o.data.polygons: p.use_smooth=True
    return o
def book(I,at=(0,0,0),tip=0):   # a great book lying open: two swells of leaves, their edges, the boards under them
    w,d=I['page']; pic=I['p']; L=[]; hgt=lambda t,th:th*(0.18+0.82*min(1,(t/0.22))**0.6)*(1-0.30*max(0,(t-0.22)/0.78)**1.5)
    def page(s,nx,ny,th): return [[(s*w*(1-math.cos(math.pi*0.5*0)+ (a/(nx-1))*0.985),(j/(ny-1)-0.5)*d,0.012+hgt(a/(nx-1),th)) for a in (range(nx) if s>0 else range(nx-1,-1,-1))] for j in range(ny)]
    for s,b,th in ((-1,I['left'],0.034),(1,I['right'],0.040)):
        A=leaf('page%d'%s,pic,b,page(s,26,20,th)); B=obj('p',[p for r in page(s,6,2,th) for p in r],[(a,a+1,6+a+1,6+a) for a in range(5)]); L.append((A,B)); E=[];F_=[]
        for y in (-0.5*d,0.5*d):   # the leaves' edges at head and foot, and at the side
            R=page(s,8,2,th)[0]; k=len(E); E+=[(p[0],y,0.012) for p in R]+[(p[0],y,p[2]) for p in R]; F_+=[(k+a,k+a+1,k+8+a+1,k+8+a) if (y<0) else (k+a+1,k+a,k+8+a,k+8+a+1) for a in range(7)]
        x=s*w*0.985; k=len(E); z=0.012+hgt(1.0,th); E+=[(x,-d/2,0.012),(x,d/2,0.012),(x,d/2,z),(x,-d/2,z)]; F_.append((k,k+1,k+2,k+3) if s>0 else (k+1,k,k+3,k+2)); e=obj('edge',E,F_); m=bpy.data.materials.get('leaves')
        if not m:
            m=bpy.data.materials.new('leaves'); m.use_nodes=True; bsdf(m).inputs['Metallic'].default_value=0; n=m.node_tree.nodes; l=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); wv=n.new('ShaderNodeTexWave'); wv.bands_direction='Z'; wv.inputs['Scale'].default_value=130; wv.inputs['Distortion'].default_value=1.6; l.new(tc.outputs['Object'],wv.inputs[0]); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l.new(wv.outputs[1],mx.inputs['Factor']); mx.inputs[6].default_value=(0.30,0.22,0.12,1); mx.inputs[7].default_value=(0.66,0.55,0.37,1); l.new(mx.outputs[2],bsdf(m).inputs['Base Color'])
        q=twin(e); e.data.materials.append(m); e.data.uv_layers.new(name='g'); L.append((e,q))
    L.append(both(box(-w-0.008,w+0.008,-d/2-0.008,d/2+0.008,0.0,0.011),of('leather'),bev=0.003,step=0.03))
    if I.get('clasp'):
        for s in (-1,1):
            for y in (-0.42,0.42): L.append(both(box(s*(w-0.035)-0.028,s*(w-0.035)+0.046*(s>0)+0.028*(s<0)-0.018*(s<0),y*d-0.028,y*d+0.028,-0.001,0.0125),of('brass'),bev=0.002,step=0.02))
    if tip or any(at):
        for q in L:
            for o in q: turn(o,tip=tip); setpts(o,pts(o)+list(at))
    return L
def m_openbook(I): return join2(book(I))
def m_lectern(I):   # the reading desk, a turned post on a cross of beams, a great song book open on its slope
    w=of('oak'); L=[]
    for a in (0,90):
        q=both(box(-0.33,0.33,-0.055,0.055,0.0,0.085),w,bev=0.010,wear=0.0015); [turn(o,up=a) for o in q]; L.append(q)
    for i in range(4):
        a=i*90; q=both(obj('br',[(x,y,z) for y in (-0.020,0.020) for x,z in ((0.05,0.085),(0.25,0.085),(0.05,0.33))],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)]),w,bev=0.004); [turn(o,up=a) for o in q]; L.append(q)
    L.append(both(lathe([(0,0.08),(0.060,0.08),(0.060,0.19),(0.045,0.215),(0.062,0.245),(0.043,0.275),(0.037,0.50),(0.050,0.60),(0.052,0.63),(0.037,0.67),(0.033,0.86),(0.055,0.93),(0.058,0.965),(0.040,0.99),(0.040,1.10),(0,1.10)],12),w,bev=0,wear=0.0012,step=0.02)); tip=38; c,s=math.cos(math.radians(tip)),math.sin(math.radians(tip))
    def slope(o): turn(o,tip=tip); setpts(o,pts(o)+[0,0.02,1.10]); return o
    for x0,x1,y0,y1,z0,z1 in ((-0.31,0.31,-0.235,-0.08,0,0.022),(-0.31,0.31,-0.078,0.078,0,0.022),(-0.31,0.31,0.08,0.235,0,0.022),(-0.32,0.32,-0.262,-0.235,-0.01,0.062),(-0.24,-0.19,-0.20,0.20,-0.03,0),(0.19,0.24,-0.20,0.20,-0.03,0)): q=both(box(x0,x1,y0,y1,z0,z1),w,bev=0.004); [slope(o) for o in q]; L.append(q)
    for q in book(I): 
        for o in q: setpts(o,pts(o)+[0,0.0,0.022]); slope(o)
        L.append(q)
    return join2(L)
def m_potrack(I):   # a bar of iron on the chimney's breast with its hooks
    m=of('iron'); w=I['w']; L=[both(tube([(-w/2,-0.055,0.055),(0,-0.055,0.052),(w/2,-0.055,0.055)],0.0085,6),m,bev=0,step=0.02)]
    for x in (-w/2+0.03,w/2-0.03): L.append(both(tube([(x,0,0.075),(x,-0.03,0.072),(x,-0.055,0.062)],0.0075,4),m,bev=0.001,step=0.02)); L.append(both(box(x-0.02,x+0.02,-0.008,0,0.035,0.115),m,bev=0.002,step=0.02))
    n=I['hooks']
    for i in range(n): x=-w/2+w*(i+0.5)/n; A=[(x,-0.055+0.011*math.cos(t),0.056+0.012*math.sin(t)) for t in np.linspace(2.6,-1.2,5)]+[(x,-0.050,0.02),(x,-0.052,-0.01)]+[(x,-0.067+0.015*math.cos(t),-0.012+0.016*math.sin(t)) for t in np.linspace(-0.2,-2.9,5)]; L.append(both(tube(A,0.0032,4),m,bev=0,step=0.02))
    return join2(L)
FROM=dict(closehelm='sketchfab_c4bd07612f424fcd9f516cbccc2554e6',quern='sketchfab_2fad714c01424d1f9c5ea2a4cc77fe96')
# name: f folder, h w or d its true size (metres) after rot (up, toward you, sideways: degrees) and cut (axis, side, share); t triangles, s tile; me how much it shines; of: what a bare one is made of;
# oak: its paint off, over oak so tinted; add: candles and coals set on it; pics: the stand without a picture goes; patch: a box painted over; bare: no floor under it while its shade is worked out; reach: how far out and in the fine shape is looked for
TAPER=lambda *L:(lambda:[tuple(join(q,'t') for q in taper(*a)) for a in L])
ITEMS=dict(
 # ---- lights
 ironcrown=dict(reach=(0.010,0.024),thin=0.007,rods=(0.125,0.0,0.602,[(0,0,0.66,0,0,0.99,0.007)]+[(0.113*math.cos(a),0.113*math.sin(a),0.540,0.378*math.cos(a),0.378*math.sin(a),0.318,0.007) for a in [math.radians(30+60*i) for i in range(6)]]),f='basemesh_iron-chandelier',h=1.014,t=2300,s=(512,256),bare=True,of=lambda a,b:None if abs(a[2]-0.456)<0.012 and b[0]-a[0]<0.06 and b[1]-a[1]<0.06 and math.hypot(a[0]+b[0],a[1]+b[1])>0.6 else 'wax' if abs(a[2]-0.321)<0.012 and abs(b[2]-0.456)<0.012 and b[0]-a[0]<0.06 and b[1]-a[1]<0.06 else 'iron',bev=0.0012,wear=0.0006,step=0.02),
 wallcresset=dict(make='wallcresset',t=1000,s=(256,256),bare=True,reach=(0.004,0.012)),
 standcresset=dict(make='standcresset',t=1100,s=(256,256),reach=(0.002,0.006)),
 sconce=dict(make='sconce',t=620,s=(256,256),bare=True,reach=(0.03,0.09)),
 brazier=dict(f='basemesh_iron-brazier-01',h=0.66,t=1300,s=(512,256),of='iron',bev=0.0015,add=lambda:coals(0,0,0.37,0.41,0.15),reach=(0.003,0.010)),
 firebasket=dict(f='basemesh_iron-brazier-02',h=1.03,t=1300,s=(256,256),of='iron',bev=0.0012,add=lambda:coals(-0.087,0,0.56,0.225,0.20,3),reach=(0.003,0.008)),
 firepit=dict(burn=((0,0,0.10,2.6),),f='polyhaven_stone_fire_pit',h=0.30,t=1300,s=(512,256)),
 woodcandle=dict(f='polyhaven_wooden_candlestick',h=0.170,cut=((2,'>',0.77),),of='oak',bev=0,wear=0.0006,t=420,s=(128,256),add=TAPER((0,0,0.150,0.0105,0.075))),
 stagcandle=dict(f='sketchfab_1c7cbe001b414b69a9f182257fc04314',h=0.13,t=1000,s=(256,256),me=0.5,add=TAPER((0,-0.0157,0.071,0.0108,0.088))),
 brasscandle=dict(f='sketchfab_c0308e640f7d4b3ca75cf1072b418bb9',h=0.31,t=700,s=(256,256),of='brass',bev=0,wear=0.0006,add=TAPER((0,0,0.262,0.026,0.13))),
 candlebranch=dict(f='sketchfab_fa99528d3f3241ccb891900ed8cbd2d6',h=0.45,t=1500,s=(256,256),me=0.6,add=TAPER((-0.069,-0.120,0.352,0.0095,0.135),(-0.0275,-0.051,0.362,0.0095,0.105),(0.0295,0.0515,0.352,0.0095,0.12),(0.0705,0.1215,0.355,0.0095,0.09)),reach=(0.006,0.016)),
 altarstick=dict(f='basemesh_candle-holder-03',h=0.42,t=700,s=(128,256),of='brass',bev=0,wear=0.0005,add=TAPER((0,0,0.405,0.0165,0.23)),reach=(0.006,0.015)),
 stonelamp=dict(burn=((0,0,0.285,1.0),),f='sketchfab_bed0d84dd9f84e94a79da68a2a76e647',h=0.30,t=420,s=(128,256)),
 # ---- the church
 rood=dict(f='sketchfab_d2404e52b2d144e18f0621903c98c06a',h=1.47,t=1900,s=(512,256),bare=True,reach=(0.006,0.016)),
 madonna=dict(f='sketchfab_1c0ba2ddd6d642dc83630dd9877f4106',h=0.77,t=1900,s=(256,512)),
 sorrow=dict(f='sketchfab_e601c914626e422c83ca161bb300b0f0',h=1.22,cut=((2,'<',0.055),),t=1500,s=(256,512)),
 bishop=dict(f='sketchfab_8dcd995af3cd4a4bb4dbc547e08ef907',h=1.20,t=2000,s=(256,512)),
 kingwood=dict(f='sketchfab_ef1c31051e4446b7a824b6408a6c546d',h=1.01,t=1700,s=(256,512)),
 font=dict(f='sketchfab_751a12da1df14bbdaf127d6f8e3ea4ba',h=0.95,cut=((2,'<',0.063),),t=1300,s=(512,256)),
 pulpit=dict(f='sketchfab_a64da14fe5c84036a1fac1d2615a7f0f',h=1.12,t=2200,s=(512,512)),
 palmass=dict(far=760,f='sketchfab_83db1624fe5443198b3dce6d9cdf31cc',h=1.53,t=2300,s=(512,512),reach=(0.008,0.02)),
 kingtomb=dict(smooth=180,f='sketchfab_1e004f978cd4412d85089c30846b6cce',w=2.45,t=2600,s=(512,512)),
 chalice=dict(thin=0.006,f='sketchfab_a3257df530464f0fac388583081b177c',h=0.21,t=1000,s=(256,256),me=0.8),
 churchbell=dict(f='basemesh_bell-01',h=0.80,t=700,s=(256,256),bare=True,of='bronze',bev=0,wear=0.0015),
 songdesk=dict(far=200,make='lectern',p='cma_1954.145',page=(0.27,0.40),left=(0.02,0.025,0.492,0.97),right=(0.515,0.02,0.985,0.97),clasp=True,t=1500,s=(512,512),reach=(0.004,0.012)),
 # ---- kitchen and hearth
 cauldron=dict(thin=0.012,f='sketchfab_521be39e2ea94bbaa1f06f3e89b0ad97',h=0.30,t=1000,s=(256,256),me=0.4,reach=(0.008,0.02)),
 copperpan=dict(thin=0.012,f='sketchfab_712d1e5c3a944dfba95bafcf92e0aeb2',h=0.40,t=1000,s=(256,256),me=0.5,reach=(0.008,0.02)),
 hangpot=dict(thin=0.01,f='sketchfab_e91ef06837ea42cbbb34a909b9928198',h=0.25,t=1000,s=(256,256),me=0.6,reach=(0.008,0.02)),
 kettle=dict(thin=0.009,f='sketchfab_0ae67606d010469a8e420c87dcce280c',h=0.19,t=1000,s=(256,256),me=0.6,reach=(0.008,0.02)),
 dipper=dict(thin=0.007,f='sketchfab_33e751c2087542618e2e1a9d9ef77af8',h=0.12,t=360,s=(256,128),me=0.5,bare=True,reach=(0.006,0.015)),
 marmortar=dict(thin=0.01,f='sketchfab_7f496438fa8d4f5184a9831933430ecc',h=0.29,t=800,s=(256,256)),
 gothmortar=dict(reach=(0.03,0.07),thin=0.009,f='sketchfab_5347af6773d647ad87b2cde9d2c310f0',h=0.17,t=900,s=(256,256),me=0.5),
 washtub=dict(far=430,thin=0.016,f='sketchfab_87178a5a44fb41258e0d0802d3be9301',h=0.40,t=1300,s=(512,256)),
 widetub=dict(make='widetub',f='polyhaven_wooden_bucket_02',h=0.35,t=900,s=(256,256),reach=(0.03,0.07)),
 sieve=dict(patch=[(-0.135,0.135,-0.135,0.135,0.105,0.1195,(0.20,0.15,0.10))],thin=0.008,f='sketchfab_fedeb2bed6604ce5855621c8cdc19987',t=420,s=(256,256),d=0.30,bare=True),
 quern=dict(make='quern',t=700,s=(256,256),stone=(0,-90,0),peg=(-0.008,-0.168)),
 burlbowl=dict(thin=0.009,f='polyhaven_wooden_bowl_01',h=0.09,t=600,s=(256,128)),
 potrack=dict(make='potrack',w=0.78,hooks=5,t=560,s=(256,128),bare=True,reach=(0.002,0.006)),
 # ---- on the table
 pottjug=dict(f='sketchfab_90c72bb00e0341d4a8e5c2555f77e448',h=0.24,mend=0.17,t=620,s=(256,256)),
 greenjug=dict(f='sketchfab_d7dc9a7f0fcc44eb8609f53a35d1f731',h=0.25,t=700,s=(256,256),me=0.35),
 stonejug=dict(f='sketchfab_0be5750682b64905840ffb7cdbdce5ed',h=0.34,t=760,s=(256,256),me=0.35),
 aquahorse=dict(f='sketchfab_4bdfa94c45de45c88d9c15bf02adf4b8',h=0.28,t=1300,s=(256,256),me=0.6),
 hornofking=dict(weld=3e-4,cloak=0.0038,reach=(0.022,0.055),far=430,f='sketchfab_8224ff719c34483e9effed9aa0d8590e',h=0.38,t=1700,s=(256,256),me=0.7),
 pewtercup=dict(make='pewtercup',reach=(0.02,0.05),f='sketchfab_61fb8d4e16a54a85a8532073d5ffa364',h=0.20,t=420,s=(128,256),me=0.5),
 # ---- furniture
 grainark=dict(f='sketchfab_abfced31176144e48929ea3f170eeb6e',w=1.05,t=1100,s=(512,512)),
 cassone=dict(f='sketchfab_c580f18e25b740e49ce8dd0f8cfd3247',w=1.57,t=1800,s=(512,512)),
 guildchest=dict(f='sketchfab_097a56d1796b40dca05f4c8f14066635',w=0.66,t=1400,s=(512,256)),
 tablecab=dict(f='sketchfab_2f2086b17f52471496f2aa2c7dda4197',w=1.31,t=1100,s=(512,512)),
 sidebox=dict(parts=1,far=420,seen=0.10,core=((0,0.1,0.35),(-0.47,0.47,-0.25,0.25,0.13,0.60)),f='polyhaven_gallinera_table',w=1.10,t=1500,s=(512,256)),
 bookcase=dict(f='basemesh_medieval-bookcase',h=1.75,t=448,s=(512,256),of='oak',bev=0.004,wear=0.0012),
 wallshelf=dict(f='polyhaven_painted_wooden_shelves',h=0.95,t=524,s=(256,256),oak=(0.92,0.78,0.62)),
 trestle=dict(f='polyhaven_painted_wooden_table',w=2.41,sq=(1,0.86,0.81),t=600,s=(512,256),oak=(0.98,0.84,0.68)),
 jointstool=dict(f='polyhaven_painted_wooden_stool',h=0.50,sq=(0.98,0.98,1),t=676,s=(256,256),oak=(0.86,0.72,0.56)),
 milkstool=dict(f='polyhaven_wooden_stool_02',h=0.30,t=560,s=(256,256)),
 logbox=dict(f='polyhaven_wooden_crate_01',w=0.83,t=1100,s=(512,256)),
 # ---- the study
 folio=dict(patch=[(0.05,0.08,0.030,0.1400,0.258,0.314,(0.13,0.036,0.027))],f='sketchfab_d5e50aa7ec6442539955a5033053eaf2',h=0.32,t=800,s=(256,256)),
 openbook=dict(make='openbook',p='met_823979',page=(0.20,0.285),left=(0.152,0.088,0.490,0.885),right=(0.503,0.088,0.855,0.885),t=260,s=(256,256),reach=(0.006,0.02)),
 globe=dict(f='sketchfab_341fa8a777e94883841409438756f747',h=0.69,t=2200,s=(256,256),reach=(0.006,0.015)),
 astrolabe=dict(f='sketchfab_530bd21edcdf4c4695cc4c8af856d6bf',h=0.25,t=900,s=(256,256),me=0.6,bare=True),
 pocketsun=dict(f='sketchfab_b3c273c5a87543cea2830bd14ef90c74',h=0.13,t=520,s=(256,128)),
 gamebox=dict(f='sketchfab_09a5066aca7e42039066092bcebd4465',rot=(0,-90,0),w=0.48,t=420,s=(256,256)),
 # ---- arms
 harness=dict(f='sketchfab_faca2ad557f64809b598c3a646a8804f',h=3.71,t=4600,s=(512,768),reach=(0.004,0.010)),
 armstand=dict(make='armstand',parts=1,far=600,t=2300,s=(512,512),reach=(0.008,0.02)),
 sallet=dict(thin=0.01,f='sketchfab_c1d459a7014442889b1729460b0e4228',h=0.27,t=1100,s=(256,256),me=0.8),
 closehelm=dict(far=430,shell=0.16,reach=(0.022,0.055),thin=0.011,f='sketchfab_c4bd07612f424fcd9f516cbccc2554e6',h=0.39,t=1300,s=(256,256),me=0.8),
 flangemace=dict(f='sketchfab_f8914000ccfe413298c332c4e43dcd83',t=700,s=(256,128),me=0.55,w=0.65,bare=True),
 halberd=dict(noao=1,f='basemesh_halberd',h=2.10,t=500,s=(256,128),bare=True,of=lambda a,b:'steel' if b[0]-a[0]>0.08 else 'ash',bev=0.0012,reach=(0.004,0.012)),
 roundshield=dict(f='basemesh_round-shield',rot=(0,90,0),h=0.75,t=640,s=(256,256),bare=True,of=lambda a,b:'ash' if 0.70<b[0]-a[0]<0.74 else 'leather' if b[0]-a[0]>0.74 else 'iron',dye=lambda a,b:1 if 0.70<b[0]-a[0]<0.74 else 0,bev=0.0015),
 fieldgun=dict(f='sketchfab_f9038ced1a3e4873b403081a7601544f',pics=True,w=2.58,t=2600,s=(512,512),reach=(0.006,0.015)),
 # ---- trades, yard and garden
 firkin=dict(noao=1,patch=[(-0.24,-0.11,-0.125,0.085,0.072,0.252,(0.055,0.040,0.032))],reach=(0.03,0.07),f='sketchfab_1fefea903d374e79be6d0b961a23ca57',h=0.32,t=560,s=(256,256)),
 weights=dict(reach=(0.03,0.07),thin=0.009,f='sketchfab_999d8e9275d4404ab956e39ce57716a0',h=0.28,t=1200,s=(256,128),me=0.5),
 sawhorse=dict(keep=1,far=148,f='basemesh_saw-horse',h=0.62,t=148,s=(256,128),of='ash',bev=0.004,wear=0.0015),
 ladder=dict(keep=1,parts=1,far=146,f='basemesh_wooden-ladder',h=3.0,t=352,s=(256,128),of='ash',bev=0.004,wear=0.0015,bare=True,reach=(0.002,0.006)),
 bellows=dict(f='basemesh_bellows',h=0.62,t=1100,s=(256,256),bare=True,of=lambda a,b:'iron' if b[2]<0.12 else 'oak' if b[2]-a[2]>0.45 else 'leather' if b[0]-a[0]>0.09 or b[2]-a[2]>0.2 else 'brass',low=lambda a,b:420 if b[2]-a[2]>0.2 else 0,bev=0.001,reach=(0.006,0.02)),
 skep=dict(make='skep',reach=(0.05,0.12),f='sketchfab_1c7fcf31196b42cdb6fdcafe7200b64a',h=0.42,t=700,s=(256,256)),
 creel=dict(cloak=0.011,reach=(0.045,0.11),far=300,f='sketchfab_c4142764f11b4640b5951b37c2c4d1a5',h=0.40,t=1000,s=(256,256)),
 staddle=dict(f='basemesh_staddle-stone-01',h=0.62,t=298,s=(256,128),of='stone',bev=0.012,wear=0.008,step=0.02),
 wallfountain=dict(f='basemesh_stone-wall-fountain',h=1.57,t=900,s=(512,256),of='stone',bev=0.008,wear=0.005,step=0.025),
 wayshrine=dict(f='sketchfab_34804b9ead4c46aea0cc33c07ee59824',h=2.45,cut=((2,'<',0.042),),t=1500,s=(256,512)),
 anchor=dict(f='basemesh_anchor-01',h=1.20,t=760,s=(256,128),bare=True,of=lambda a,b:'dark' if b[0]-a[0]>0.3 and b[0]-a[0]<0.6 else 'iron',bev=0.002,wear=0.003),
 cartwheel=dict(f='basemesh_cartwheel',rot=(0,90,0),h=0.90,t=620,s=(256,256),bare=True,of='oak',bev=0.003,wear=0.0015),
 # ---- music, play, the hunt
 huntinghorn=dict(f='sketchfab_fbec40f2c1b947b4a0668d593e3f67c9',h=0.50,t=700,s=(128,256),bare=True,reach=(0.006,0.016)),
 rebec=dict(f='sketchfab_0435eb064a1d44f19d681c769e70b1c2',w=0.63,t=1100,s=(256,256),reach=(0.008,0.02)),
 hurdy=dict(weld=3e-4,bits=0.06,far=430,reach=(0.015,0.04),f='sketchfab_6b00b5930b0f4516964d527ef0731386',w=0.74,t=1500,s=(256,256)),
 toyhorse=dict(f='sketchfab_12e1b114a1334226b4cd460a4179e72c',h=0.24,t=760,s=(256,128)),
 # ---- hung on walls and laid on floors: a picture, what of it is taken (shares: left, top, right, bottom), its size
 tapunicorn=dict(p='met_467642',c=(0.035,0.022,0.965,0.968),w=2.45,h=3.50,s=(384,512),flat='hung'),
 tapfountain=dict(p='met_467638',c=(0.013,0.02,0.985,0.985),w=3.70,h=3.58,s=(512,512),flat='hung'),
 taparms=dict(p='met_468561',c=(0.036,0.036,0.963,0.963),w=3.40,h=3.60,s=(512,512),flat='hung'),
 tapshepherd=dict(p='met_467768',c=(0.022,0.032,0.974,0.968),w=3.00,h=2.90,s=(512,512),flat='hung'),
 taphawk=dict(p='met_467961',c=(0.012,0.012,0.985,0.985),w=3.70,h=3.40,s=(512,512),flat='hung'),
 tapyouth=dict(p='cma_1960.176.2',c=(0.014,0.022,0.988,0.978),w=4.40,h=3.10,s=(768,512),flat='hung'),
 tapmille=dict(p='cma_1942.824',c=(0.012,0.022,0.988,0.962),w=5.20,h=2.20,s=(768,256),flat='hung',tone=(1.35,1.30,1.12),sat=1.35),
 tapharvest=dict(p='cma_1952.544.2',c=(0.052,0.034,0.963,0.968),w=2.10,h=2.09,s=(384,384),flat='hung'),
 tapherald=dict(p='met_468153',c=(0.082,0.047,0.918,0.948),w=1.10,h=2.20,s=(256,512),flat='hung'),
 clothestate=dict(p='met_229157',c=(0.07,0.04,0.93,0.955),w=1.55,h=2.80,s=(256,384),flat='hung',tone=(0.86,0.80,0.80)),
 altarfront=dict(p='met_466187',c=(0.036,0.03,0.945,0.975),w=1.66,h=0.86,s=(512,256),flat='hung',rod=False),
 altarpiece=dict(p='cma_1951.453',c=(0.024,0.035,0.980,0.965),w=1.72,h=0.72,frame=0,deep=0.09,s=(640,256),flat='panel',feet=True),
 stmichael=dict(p='met_437742',c=(0.03,0.03,0.968,0.970),w=0.92,h=0.94,frame=0.075,gold=1,s=(384,384),flat='panel'),
 stjohn=dict(p='met_470875',c=(0.012,0.010,0.985,0.985),w=0.92,h=1.30,frame=0.06,s=(256,384),flat='panel'),
 saints=dict(p='met_459044',c=(0.04,0.03,0.952,0.968),w=0.40,h=0.58,frame=0.045,gold=1,s=(256,384),flat='panel'),
 stmartin=dict(f='sketchfab_7e45386b1c5e4ea0a8ff0bcd00b21bb3',w=1.48,t=120,s=(384,384)),
 huntpic=dict(p='cma_1958.425',c=(0.006,0.008,0.994,0.992),w=1.60,h=1.10,frame=0.08,s=(512,384),flat='panel'),
 couplepic=dict(p='cma_1932.179',c=(0.10,0.01,0.90,0.985),w=0.46,h=0.78,frame=0.065,s=(256,384),flat='panel',tone=(1.25,1.2,1.15)),
 carpetred=dict(p='met_447567',c=(0.122,0.078,0.878,0.922),w=1.07,h=1.78,s=(256,384),flat='carpet',tone=(0.60,0.66,0.62),sat=0.82),
 carpetstar=dict(p='met_451471',c=(0.075,0.036,0.952,0.985),w=2.10,h=3.95,s=(256,512),flat='carpet'),
)
# ---- the flat ones, made without a bake: the picture lies texel for texel on the cloth or board, a strip under it holds the pole's or the frame's wood
def lin(x): return np.where(x<=0.04045,x/12.92,((x+0.055)/1.055)**2.4)
def picture(I,w,h):
    im=Image.open(os.path.join(SRC,I['p'],'pic.jpg')).convert('RGB'); a,b=im.size; q=I['c']; im=im.crop((int(q[0]*a),int(q[1]*b),int(q[2]*a),int(q[3]*b))).resize((w,h),Image.LANCZOS); c=lin(np.asarray(im,float)/255)*np.array(I.get('tone',(1,1,1))); g=c@[0.3,0.59,0.11]; return np.clip(g[...,None]+(c-g[...,None])*I.get('sat',1.0),0,1)
def strip(path,w,h,k,tint): a=lin(np.asarray(Image.open(path).convert('RGB').resize((w,w),Image.LANCZOS),float)/255); i=(np.arange(h)*k).astype(int)%w; return a[i]*np.array(tint)
def grid(X,Y,Z,U,V,kind,back=False):   # corners in rows from the foot up, their slopes from their neighbours
    ny,nx=X.shape; P=np.stack([X,Y,Z],2); du=np.gradient(P,axis=1); dv=np.gradient(P,axis=0); N=np.cross(du,dv); N/=np.linalg.norm(N,axis=2,keepdims=True); v=np.concatenate([P,N,U[...,None],V[...,None],np.full((ny,nx,1),kind,float)],2).reshape(-1,9); f=[]
    for j in range(ny-1):
        for i in range(nx-1): a=j*nx+i; f+=[(a,a+1,a+nx+1),(a,a+nx+1,a+nx)]
    return v,f
def bar(p,q,r,n,u0,u1,v0,v1,kind=0,ends=True):   # a round bar from p to q, its wood along the strip
    p=np.array(p,float); q=np.array(q,float); d=(q-p)/np.linalg.norm(q-p); a=np.cross(d,(0,0,1) if abs(d[2])<0.9 else (0,1,0)); a/=np.linalg.norm(a); b=np.cross(d,a); v=[];f=[]
    for i in range(n+1):
        t=i/n*2*math.pi; m=a*math.cos(t)+b*math.sin(t); v+=[(*(p+m*r),*m,u0,v0+(v1-v0)*i/n,kind),(*(q+m*r),*m,u1,v0+(v1-v0)*i/n,kind)]
    for i in range(n): k=2*i; f+=[(k,k+1,k+3),(k,k+3,k+2)]
    if ends:
        for s,c,e in ((-1,p,0),(1,q,1)): k=len(v); v+=[(*(c+d*s*r*0.5),*(d*s),u0,v0,kind)]+[(*(c+(a*math.cos(t)+b*math.sin(t))*r),*(d*s),u0,v0+(v1-v0)*0.5,kind) for t in np.arange(n)/n*2*math.pi]; f+=[(k,k+1+i,k+1+(i+1)%n) for i in range(n)]
    return flip(np.array(v),f)
def flip(v,f): return v,[t if np.dot(np.cross(v[t[1],:3]-v[t[0],:3],v[t[2],:3]-v[t[0],:3]),v[t[0],3:6]+v[t[1],3:6]+v[t[2],3:6])>=0 else (t[0],t[2],t[1]) for t in f]
def put(L):
    V=[];X=[];o=0
    for v,f in L: V.append(np.asarray(v,float)); X+=[o+i for t in f for i in t]; o+=len(v)
    return np.concatenate(V),np.array(X,dtype=np.uint16)
def fuzz(w,h,s,seed=3):
    from scipy.ndimage import gaussian_filter as G
    q=G(np.random.RandomState(seed).randn(h,w),s,mode='wrap'); return q/q.std()
def hung(k,I):
    tw,th=I['s']; w,h=I['w'],I['h']; rod=I.get('rod',True); sb=16 if rod else 0; ph=th-sb; R=np.random.RandomState(sum(map(ord,k))); l1,l2,l3=R.uniform(0.42,0.60),R.uniform(0.21,0.30),R.uniform(0.9,1.3); p1,p2,p3=R.rand(3)*6.28; g=1.0 if rod else 0.35
    def fold(x,y): t=1-y/h; A=(0.005+0.015*t**0.8)*g; return A*(np.sin(2*math.pi*x/l1+p1+0.5*t)+0.5*np.sin(2*math.pi*x/l2+p2+0.8*t)+0.45*np.sin(2*math.pi*x/l3+p3-1.0*t))+(0.030 if rod else 0.004)+A*1.9
    col=np.zeros((th,tw,3)); nor=np.full((th,tw,3),0.5); nor[...,2]=1; ao=np.ones((th,tw)); col[:ph]=picture(I,tw,ph); x=(np.arange(tw)+0.5)/tw*w-w/2; y=(1-(np.arange(ph)+0.5)/ph)*h; X,Y=np.meshgrid(x,y); Z=fold(X,Y); t=1-Y/h; A=(0.005+0.015*t**0.8)*g; ao[:ph]=np.clip(0.80+0.20*(Z-(0.030 if rod else 0.004)-A*1.9)/(A*1.2)-0.10*np.exp(-t*9),0.45,1.0)
    F=0.0016*fuzz(tw,ph,(9,4),5)+0.0005*fuzz(tw,ph,(1.6,0.8),7); gy,gx=np.gradient(F,h/ph,w/tw); wv=0.05*np.random.RandomState(1).randn(ph,tw); nor[:ph,:,0]=np.clip(0.5-0.5*(gx+wv),0.2,0.8); nor[:ph,:,1]=np.clip(0.5+0.5*(gy+wv*0.6),0.2,0.8)
    nx=max(7,int(w*6.5)); ny=max(3,int(h*2.2)); x=np.linspace(-w/2,w/2,nx+1); e=0.4/tw
    def cloth(nx,ny):
        x=np.linspace(-w/2,w/2,nx+1); y=np.linspace(0,h,ny+1); X,Y=np.meshgrid(x,y); U=np.clip(X/w+0.5,e,1-e); V=(1-Y/h)*(ph-1)/th+0.4/th; Z=fold(X,Y)
        if rod: q=np.round((w+0.001)/0.30); Y=Y-(Y>h*0.999)*0.012*np.sin(math.pi*(X/w+0.5)*q)**2
        return grid(X,Y,Z,U,V,2)
    L=[cloth(nx,ny)]; S=[cloth(max(3,int(w*2.2)),1)]
    if rod:
        c=strip(T('oak.jpg'),tw,8,5,(0.62,0.50,0.38)); col[ph:ph+8]=c; edge=col[2:10].mean((0,1))*0.8; col[ph+8:]=edge*(1+0.10*fuzz(tw,8,(0.6,1.5))[...,None]); ry=h+0.030; z=float(fold(np.array(0.0),np.array(h))); r=0.017; v0,v1=(ph+0.5)/th,(ph+7.5)/th; L.append(bar((-w/2-0.10,ry,z),(w/2+0.10,ry,z),r,8,0.02,0.98,v0,v1)); S.append(bar((-w/2-0.10,ry,z),(w/2+0.10,ry,z),r,3,0.02,0.98,v0,v1,ends=False))
        for s in (-1,1): L.append(bar((s*(w/2+0.10),ry,z),(s*(w/2+0.135),ry,z),r*1.7,6,0.1,0.3,v0,v1))
        n=int(np.round(w/0.30)); lv=(ph+12)/th
        for i in range(n):   # the loops it hangs by
            a=-w/2+w*(i+0.0 if i else 0.0)/n+(0.030 if i==0 else 0); a=-w/2+0.03+(w-0.06)*i/(n-1); zc=float(fold(np.array(a),np.array(h))); v=[]; hw=0.022
            for q,(yy,zz,ny_,nz_) in enumerate(((h-0.012,zc+0.002,0,1),(h+0.020,z+r+0.003,0,1),(ry+r+0.004,z+0.004,0.9,0.44),(ry+0.008,z-r-0.002,0.3,-0.95))): v+=[(a-hw,yy,zz,0,ny_,nz_,0.2+0.02*q,lv,2),(a+hw,yy,zz,0,ny_,nz_,0.3+0.02*q,lv,2)]
            L.append(flip(np.array(v),[(2*q,2*q+1,2*q+3) for q in range(3)]+[(2*q,2*q+3,2*q+2) for q in range(3)]))
    met=np.zeros((th,tw)); return dict(col=col,nor=nor,ao=ao,met=met,shape=put(L),slim=put(S))
def panel(k,I):   # painted boards, in a frame or in a bare edge
    tw,th=I['s']; w,h,f=I['w'],I['h'],I['frame']; sb=24; ph=th-sb; d=I.get('deep',0.045); gold=I.get('gold'); col=np.zeros((th,tw,3)); nor=np.full((th,tw,3),0.5); nor[...,2]=1; ao=np.ones((th,tw)); met=np.zeros((th,tw)); col[:ph]=picture(I,tw,ph); q=0.035*fuzz(tw,ph,0.9,4)+0.05*fuzz(tw,ph,(26,2.2),6); nor[:ph,:,0]=np.clip(0.5+0.5*q,0.3,0.7); nor[:ph,:,1]=np.clip(0.5+0.018*fuzz(tw,ph,0.8,9),0.3,0.7)
    X,Y=np.meshgrid(np.minimum(np.arange(tw),np.arange(tw)[::-1])/tw*w,np.minimum(np.arange(ph),np.arange(ph)[::-1])/ph*h); ao[:ph]=1-0.45*np.exp(-np.minimum(X,Y)/0.016)*(f>0)
    c=strip(T('oak.jpg'),tw,sb,3,(0.50,0.38,0.27)); v=(np.arange(sb)+0.5)/sb
    if gold:
        n=fuzz(tw,sb,(1.2,3),2)[...,None]; b=np.array((0.52,0.34,0.115))*(1+0.13*n); red=np.array((0.16,0.045,0.025)); m=np.clip(fuzz(tw,sb,(1.0,5),8)-0.9,0,1)[...,None]; c=b*(1-m)+red*m; met[ph:]=0.62
    c=c*np.interp(v,[0,0.12,0.30,0.42,0.62,0.74,0.9,1],[0.62,0.85,1.12,0.72,1.0,1.05,0.55,0.5])[:,None,None]; col[ph:]=c; vv=lambda s:(ph+0.6+(sb-1.2)*s)/th; e=0.5/tw
    prof=[(0,0.0,0.0),(0,0.72*d,0.12),(0.22*f,d,0.30),(0.40*f,0.82*d,0.45),(0.66*f,0.86*d,0.66),(0.86*f,0.5*d,0.92),(f,0.46*d,1.0)] if f else [(0,0.0,0.05),(0,d,0.25)]; zf=0.44*d if f else d
    def side(P,L):   # the four sides, mitred at the corners
        for s in range(4):
            for (o0,z0,t0),(o1,z1,t1) in zip(P,P[1:]):
                def at(o,z,t,i):   # out in the frame: o in from its outer edge
                    x,y=w/2+f-o,h/2+f-o; c_=[(-x,-y),(x,-y),(x,y),(-x,y)]; a=c_[s]; b=c_[(s+1)%4]; p=a if i==0 else b; l=(p[0]-a[0])+(p[1]-a[1]); g=abs(a[0]*(s%2==0)+a[1]*(s%2)); u=0.5+((p[0] if s%2==0 else p[1])/(2*max(w,h)/2+2*f))*0.96; return (p[0],p[1]+h/2+f,z),(u,vv(t))
                A,B,C,D=at(o0,z0,t0,0),at(o0,z0,t0,1),at(o1,z1,t1,1),at(o1,z1,t1,0); n=np.cross(np.subtract(B[0],A[0]),np.subtract(D[0],A[0])); l=np.linalg.norm(n)
                if l<1e-9: continue
                n/=l; out=np.array([(0,-1),(1,0),(0,1),(-1,0)][s]); n=n if n[2]>1e-6 or (abs(n[2])<=1e-6 and n[:2]@out>0) else -n; L.append(flip(np.array([(*p,*n,*u,0) for p,u in (A,B,C,D)]),[(0,1,2),(0,2,3)]))
    def face(L): b=f; L.append((np.array([(x,y+h/2+b,zf,0,0,1,min(1-e,max(e,x/w+0.5)),((0.5-y/h)*(ph-1)+0.5)/th,0) for x,y in ((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))]),[(0,1,2),(0,2,3)]))
    L=[]; side(prof,L); face(L); S=[]; side([prof[0],(0,prof[1][1],prof[1][2]),(f,zf,0.8)] if f else prof,S); face(S); return dict(col=col,nor=nor,ao=ao,met=met,shape=put(L),slim=put(S))
def carpet(k,I):
    tw,th=I['s']; w,l=I['w'],I['h']; col=picture(I,tw,th)*(1+0.10*fuzz(tw,th,(0.6,0.9),2)[...,None]); nor=np.full((th,tw,3),0.5); nor[...,2]=1; q=fuzz(tw,th,0.7,3)*0.10; nor[...,0]=np.clip(0.5+0.5*q,0.25,0.75); nor[...,1]=np.clip(0.5+0.05*fuzz(tw,th,0.7,4),0.25,0.75); wear=np.clip(0.94+0.05*fuzz(tw,th,(th/9,tw/7),12),0.8,1.06); e=0.6/tw
    def lay_(nx,ny,fine):
        x=np.linspace(-w/2,w/2,nx+1); y=np.linspace(-l/2,l/2,ny+1); X,Y=np.meshgrid(x,y); Z=np.array([[0.011+(0.0045*noise.noise(Vector((a*2.1,b*1.7,3)))+0.008*max(0,noise.noise(Vector((a*3.3,b*2.1,8)))) if fine else 0.002) for a in x] for b in y]); v,f=grid(X,Z,-Y,np.clip(X/w+0.5,e,1-e),np.clip(0.5-Y/l,e,1-e),2); v[:,3:6]*=np.sign(v[:,4])[:,None]; out=[flip(v,f)]
        for ax in (0,1):
            for s in (0,-1):
                I_=[(s%(ny+1))*(nx+1)+i for i in range(nx+1)] if ax==0 else [j*(nx+1)+s%(nx+1) for j in range(ny+1)]; n=np.array((0,0,1 if s==0 else -1) if ax==0 else (-1 if s==0 else 1,0,0),float); q=[]
                for i in I_: p=v[i].copy(); p[3:6]=n; b=p.copy(); b[1]=0.0; q+=[p,b]
                out.append(flip(np.array(q),[(2*i,2*i+1,2*i+3) for i in range(len(I_)-1)]+[(2*i,2*i+3,2*i+2) for i in range(len(I_)-1)]))
        return out
    return dict(col=np.clip(col,0,1),nor=nor,ao=np.clip(wear,0,1),met=np.zeros((th,tw)),shape=put(lay_(6,10,True)),slim=put(lay_(1,1,False)))
# ---- one thing: its fine shape, its slim one, the pictures of the first laid on the second
def dark(hi,L):   # painted over in boxes: a hive's door, a museum's paper label (x0 x1, y0 y1, z0 z1, the colour)
    for m in hi.data.materials:
        b=bsdf(m); n=m.node_tree.nodes; l=m.node_tree.links; s=b.inputs['Base Color']; src=s.links[0].from_socket; P=n.new('ShaderNodeTexCoord').outputs['Object']; q=n.new('ShaderNodeSeparateXYZ'); l.new(P,q.inputs[0])
        for B in L:
            f=None
            for i in range(3):
                c=(B[2*i]+B[2*i+1])/2; r=(B[2*i+1]-B[2*i])/2; x=n.new('ShaderNodeMath'); x.operation='COMPARE'; l.new(q.outputs[i],x.inputs[0]); x.inputs[1].default_value=c; x.inputs[2].default_value=r
                if f is None: f=x.outputs[0]
                else: y=n.new('ShaderNodeMath'); y.operation='MULTIPLY'; l.new(f,y.inputs[0]); l.new(x.outputs[0],y.inputs[1]); f=y.outputs[0]
            y=n.new('ShaderNodeMix'); y.data_type='RGBA'; l.new(f,y.inputs['Factor']); l.new(src,y.inputs[6]); y.inputs[7].default_value=(*B[6],1); src=y.outputs[2]
        l.new(src,s)
def thick(o,t):   # a beaten pot's two faces lie a hair apart: made with few triangles they would cut through each other, so the inner one is moved in, to a wall t thick
    from mathutils.bvhtree import BVHTree
    m=bmesh.new(); m.from_mesh(o.data); bmesh.ops.remove_doubles(m,verts=m.verts,dist=1e-6); m.normal_update(); B=BVHTree.FromBMesh(m); m.verts.ensure_lookup_table(); P=np.array([v.co[:] for v in m.verts]); N=np.array([v.normal[:] for v in m.verts]); E=np.array([[e.verts[0].index,e.verts[1].index] for e in m.edges]); c=(P.min(0)+P.max(0))/2; w=np.zeros(len(P))
    for i in np.nonzero(((P-c)*N).sum(1)<0)[0]:
        h=B.ray_cast(Vector(P[i]-N[i]*2e-5),Vector(-N[i]),t)
        if h[0] is not None and h[1].dot(Vector(N[i]))<-0.2: w[i]=t-h[3]
    for _ in range(4): a=w.copy(); n=np.ones(len(P)); np.add.at(a,E[:,0],w[E[:,1]]); np.add.at(a,E[:,1],w[E[:,0]]); np.add.at(n,E[:,0],1); np.add.at(n,E[:,1],1); w=a/n
    P+=N*w[:,None]
    for v,q in zip(m.verts,P): v.co=q
    m.to_mesh(o.data); m.free(); o.data.update(); print('  thicker',o.name,int((w>1e-4).sum()),'of',len(P),flush=True)
def fine(k,I):   # the fine shape, and the slim one if it is not simply cut out of the fine one
    wipe(); STUFF.clear(); FL.clear(); hi,lo=globals()['m_'+I['make']](I) if 'make' in I else model(k,I)
    for o in (hi,lo):
        if o and 'thin' in I: thick(o,I['thin'])
    if 'patch' in I: dark(hi,I['patch'])
    if 'add' in I:
        t=I['t']; lo=lo or twin(hi)
        while len(lo.data.uv_layers): lo.data.uv_layers.remove(lo.data.uv_layers[0])
        slim(lo,t); A=I['add'](); hi=join([hi]+[a for a,b in A],'hi'); lo=join([lo]+[b for a,b in A],'lo_')
    hi.data.uv_layers and setattr(hi.data.uv_layers[0],'active_render',True); hi.name='hi'; return hi,lo
def shape(o):   # one corner for each place, slope and spot on the sheet that differ: x, up, toward you
    d=o.data; d.calc_loop_triangles(); uv=d.uv_layers.active.data; nm=d.corner_normals; kd=d.attributes.get('kind'); V={}; vl=[]; ix=[]
    for t in d.loop_triangles:
        kf=kd.data[t.polygon_index].value if kd else 0
        for li,vi in zip(t.loops,t.vertices):
            c=d.vertices[vi].co; n=nm[li].vector; u=uv[li].uv; key=(vi,round(n.x*40),round(n.y*40),round(n.z*40),round(u.x*4096),round(u.y*4096),kf); i=V.get(key)
            if i is None: i=V[key]=len(vl); vl.append((c.x,c.z,-c.y,n.x,n.z,-n.y,u.x,1-u.y,kf))
            ix.append(i)
    return np.array(vl,dtype=np.float64),np.array(ix,dtype=np.uint16)
def less(o,t,big=0.22):   # loose bits too small to be seen from afar go, the smallest first, until it is slim enough (a chain's links, nails)
    if tris(o)<=t: return
    m=bmesh.new(); m.from_mesh(o.data); left=set(m.verts); C=[]; size=max(o.dimensions)
    while left:
        q=[left.pop()]; c=list(q)
        while q:
            for e in q.pop().link_edges:
                for v in e.verts:
                    if v in left: left.discard(v); c.append(v); q.append(v)
        P=np.array([v.co[:] for v in c]); C.append((float(np.linalg.norm(np.ptp(P,axis=0))),c,len({f for v in c for f in v.link_faces})))
    n=tris(o)
    for d,c,f in sorted(C,key=lambda a:a[0]):
        if n<=t or d>size*big: break
        bmesh.ops.delete(m,geom=c,context='VERTS'); n-=f
    m.to_mesh(o.data); m.free(); o.data.update()
def shell(o,share,n=9000):   # a closed helm: the faces within it that hardly anyone could look at go, so that what is left of its triangles makes the outside
    from mathutils.bvhtree import BVHTree
    slim(o,n); m=bmesh.new(); m.from_mesh(o.data); m.normal_update(); B=BVHTree.FromBMesh(m); D=[]; g=math.pi*(3-math.sqrt(5))
    for i in range(48): z=1-(i+0.5)/24; a=math.sqrt(1-z*z); D.append(Vector((a*math.cos(g*i),a*math.sin(g*i),z)))
    F=[]
    for f in m.faces:
        c=f.calc_center_median()+f.normal*2e-4; q=[d for d in D if d.dot(f.normal)>0.1]
        if sum(B.ray_cast(c,d)[0] is None for d in q)<share*len(q): F.append(f)
    a=len(m.faces); bmesh.ops.delete(m,geom=F,context='FACES'); q=bmesh.ops.holes_fill(m,edges=[e for e in m.edges if e.is_boundary],sides=9)['faces']; bmesh.ops.triangulate(m,faces=q); m.to_mesh(o.data); m.free(); o.data.update(); print('  hidden faces',len(F),'of',a,flush=True)
def byparts(o,t):   # thinned part by part: a large plain one keeps its outline beside a small rich one
    n0=tris(o)
    if n0<=t: return o
    name=o.name; L=split(o)
    if len(L)>120: return join(L,name)   # (too many: as a whole)
    A=[sum(p.area for p in q.data.polygons) for q in L]; N=[tris(q) for q in L]; a=sum(A)
    for q,s,n in zip(L,A,N):
        g=max(12,int(t*(0.3*n/n0+0.7*s/a)))
        if n>g: only(q); m=q.modifiers.new('d','DECIMATE'); m.ratio=g/n; m.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d')
    q=join(L,name) if len(L)>1 else L[0]; q.name=name; print('  by parts',len(L),n0,'to',tris(q),flush=True); return q
def hidden(o,k):   # for the slim shape: what hardly shows from without goes (the backs of slats, the inside of a cupboard)
    from mathutils.bvhtree import BVHTree
    m=bmesh.new(); m.from_mesh(o.data); m.faces.ensure_lookup_table(); T=BVHTree.FromBMesh(m); D=[]; n=160
    for i in range(n): z=1-2*(i+0.5)/n; a=i*2.39996; q=math.sqrt(1-z*z); D.append(Vector((q*math.cos(a),q*math.sin(a),z)))
    D=[v for v in D if v.z>-0.15]; kill=[]
    for f in m.faces:
        c=f.calc_center_median()+f.normal*2e-4; L=[v for v in D if v.dot(f.normal)>0.05]; w=sum(1 for v in L if T.ray_cast(c+v*1e-4,v)[0] is None)
        if w<k*max(len(L),1): kill.append(f)
    print('  unseen',len(kill),'of',len(m.faces),flush=True); bmesh.ops.delete(m,geom=kill,context='FACES'); m.to_mesh(o.data); m.free()
def core(o,at,B):   # a plain dark box inside, so that one does not see through between the slats; its colour that of a place within
    d=o.data; v=np.array([x.co[:] for x in d.vertices]); L=min(d.loops,key=lambda l:float(np.sum((v[l.vertex_index]-np.array(at))**2))); uv=tuple(d.uv_layers['uv'].data[L.index].uv); b=box(*B); [b.data.uv_layers.remove(u) for u in list(b.data.uv_layers)]; u=b.data.uv_layers.new(name='uv')
    for q in u.data: q.uv=uv
    b.data.materials.clear(); [b.data.materials.append(m) for m in d.materials]; return b
def rods(o,R):   # for the slim shape: straight bars where the fine one has chains, of the iron seen nearest to a place on it
    d=o.data; v=np.array([x.co[:] for x in d.vertices]); L=min(d.loops,key=lambda l:float(np.sum((v[l.vertex_index]-np.array(R[:3]))**2))); uv=tuple(d.uv_layers['uv'].data[L.index].uv); B=[]
    for x0,y0,z0,x1,y1,z1,w in R[3]:
        b=tube([(x0,y0,z0),(x1,y1,z1)],w,3,close=False); u=b.data.uv_layers.new(name='uv')
        for q in u.data: q.uv=uv
        b.data.materials.clear(); [b.data.materials.append(m) for m in d.materials]; B.append(b)
    return join([o]+B,'sl')
def baked(k,I):
    if 'flat' in I: r=globals()[I['flat']](k,I); return dict(r,fl=[])
    hi,lo=fine(k,I); P=pts(hi); mn,mx=P.min(0),P.max(0); size=float((mx-mn).max()); lo=lo or twin(hi); lo.name='lo'; d=lo.data
    while d.uv_layers: d.uv_layers.remove(d.uv_layers[0])
    if 'shell' in I: shell(lo,I['shell'])
    if 'weld' in I: only(lo); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=I['weld']); bpy.ops.object.mode_set(mode='OBJECT'); print('  welded',len(lo.data.vertices),'corners',tris(lo),'triangles',flush=True)   # (a mesh that came in loose triangles)
    if 'cloak' in I: only(lo); q=lo.modifiers.new('r','REMESH'); q.mode='VOXEL'; q.voxel_size=I['cloak']; bpy.ops.object.modifier_apply(modifier='r'); print('  cloak',tris(lo),flush=True)   # (wickerwork: one smooth skin laid over it)
    if 'bits' in I: less(lo,I['t'],I['bits']); print('  without its bits',tris(lo),flush=True)   # (ornament in many loose bits: on the picture only)
    lo=byparts(lo,I['t']) if 'parts' in I else lo; d=lo.data; d.materials.clear(); slim(lo,int(I['t']*(1 if 'add' not in I else 1.6))); only(lo)
    if d.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(I.get('smooth',42))); d.uv_layers.new(name='uv'); w,h=I['s']; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=2.5/min(w,h),area_weight=0.0,correct_aspect=False,scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin_method='FRACTION',margin=2.5/min(w,h),rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
    bm=bpy.data.materials.new('bake'); bm.use_nodes=True; d.materials.append(bm); node=bm.node_tree.nodes.new('ShaderNodeTexImage'); bm.node_tree.nodes.active=node; far=I.get('reach') or (0.012,0.03)
    def bake(kind,samples,**q):
        im=bpy.data.images.new('b',w,h,float_buffer=True); im.colorspace_settings.name='Non-Color' if kind!='EMIT' else 'Linear Rec.709'; node.image=im; bpy.context.scene.cycles.samples=samples; only(hi,lo); bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=size*far[0],max_ray_distance=size*far[1],margin=5,**q); a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1]
    ms=list({m.name:m for m in hi.data.materials if m}.values()); back=[rewire(m,'col') for m in ms]; col=bake('EMIT',6)[...,:3]; [b() for b in back]; back=[rewire(m,'met') for m in ms]; met=bake('EMIT',4)[...,0]; [b() for b in back]
    if 'me' in I: met=np.full((h,w),float(I['me']),np.float32)
    nor=bake('NORMAL',6,normal_space='TANGENT')[...,:3]
    if not I.get('bare'): bpy.ops.mesh.primitive_plane_add(size=9,location=(0,0,float(mn[2])-0.002)); fl=bpy.context.object
    bpy.data.worlds['w'].light_settings.distance=float(I.get('ao',min(0.6,max(0.10,size*0.5)))); ao=bake('AO',96)[...,0] if 'noao' not in I else np.ones((h,w),np.float32)   # (noao: a scan with two skins in one another)
    if not I.get('bare'): bpy.data.objects.remove(fl)
    sl=twin(lo); d.materials and sl.data.materials.append(bm); only(sl); t=I.get('far') or max(40,int(tris(sl)*0.28)); mid=core(sl,*I['core']) if 'core' in I else None; 'seen' in I and hidden(sl,I['seen']); 'keep' in I or less(sl,int(t*1.3),0.10); sl=byparts(sl,t) if 'parts' in I else sl; only(sl); n=tris(sl); q=sl.modifiers.new('d','DECIMATE'); q.ratio=min(1,t/n); q.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d'); 'keep' in I or less(sl,int(t*1.08)); sl=rods(sl,I['rods']) if 'rods' in I else sl; sl=join([sl,mid],'sl') if mid else sl; sl.data.has_custom_normals and bpy.ops.mesh.customdata_custom_splitnormals_clear(); only(sl); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(58)); r=dict(col=col,nor=nor,ao=ao,met=met,shape=shape(lo),slim=shape(sl),fl=[list(map(float,(f[0],f[2],-f[1],f[3]))) for f in FL+list(I.get('burn',()))]); seen(k,hi,lo,sl,r); return r
# ---- to look at: the fine one and the baked ones side by side
def camera(o,yaw,pitch,res=300):
    P=pts(o); mn,mx=P.min(0),P.max(0); c=(mn+mx)/2; rad=float(np.linalg.norm(mx-mn))/2; a,b=math.radians(yaw),math.radians(pitch); D=rad*3.35; at=Vector(c)+Vector((math.sin(a)*math.cos(b),-math.cos(a)*math.cos(b),math.sin(b)))*D; q=bpy.data.cameras.new('c'); q.lens=60; e=bpy.data.objects.new('c',q); bpy.context.scene.collection.objects.link(e); e.location=at; e.rotation_euler=(Vector(c)-at).to_track_quat('-Z','Y').to_euler(); s=bpy.context.scene; s.camera=e; s.render.resolution_x=s.render.resolution_y=res; s.cycles.samples=20; s.render.image_settings.file_format='JPEG'
def light():
    bpy.data.worlds['w'].node_tree.nodes['Background'].inputs[0].default_value=(0.42,0.44,0.48,1); L=bpy.data.lights.new('s','SUN'); L.energy=3.2; L.angle=0.15; o=bpy.data.objects.new('s',L); bpy.context.scene.collection.objects.link(o); o.rotation_euler=(math.radians(48),math.radians(8),math.radians(-38)); bpy.context.scene.view_settings.view_transform='Standard'
def snap(o,path):
    for x in bpy.data.objects:
        if x.type=='MESH': x.hide_render=x is not o
    bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True)
def seen(k,hi,lo,sl,r):
    if hi is None: return
    light(); camera(hi,VIEW.get(k,28),14); D=os.path.join(OUT,'see'); os.makedirs(D,exist_ok=True); snap(hi,os.path.join(D,k+'_0.jpg'))
    if lo is None: return
    m=bpy.data.materials.new('look'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=bsdf(m); h,w=r['ao'].shape
    def im(a,cs): i=bpy.data.images.new('i',w,h,float_buffer=True); i.colorspace_settings.name=cs; q=np.ones((h,w,4),np.float32); q[...,:3]=a[::-1] if a.ndim==3 else a[::-1][...,None]; i.pixels.foreach_set(q.ravel()); x=n.new('ShaderNodeTexImage'); x.image=i; return x.outputs[0]
    l.new(im(r['col']*(0.42+0.58*np.clip(r['ao'],0,1)[...,None]**1.1),'Linear Rec.709'),b.inputs['Base Color']); q=n.new('ShaderNodeNormalMap'); l.new(im(r['nor'],'Non-Color'),q.inputs['Color']); l.new(q.outputs[0],b.inputs['Normal']); l.new(im(np.clip(r['met'],0,1)*0.75,'Non-Color'),b.inputs['Metallic']); b.inputs['Roughness'].default_value=0.6
    for o,s in ((lo,'1'),(sl,'2')): o.data.materials.clear(); o.data.materials.append(m); snap(o,os.path.join(D,k+'_%s.jpg'%s))
VIEW={}
def sized(a,w,h):   # (baked when its tile had another size)
    if a.shape[:2]==(h,w): return a
    q=a.astype(np.float32); q=q[...,None] if a.ndim==2 else q; q=np.stack([np.array(Image.fromarray(q[...,i]).resize((w,h),Image.BOX)) for i in range(q.shape[2])],-1); return q if a.ndim==3 else q[...,0]
def along(V,ix):   # the triangles one after another over their shared edges, the corners in the order they are first asked for
    T=ix.reshape(-1,3).astype(int); E={}
    for i,t in enumerate(T):
        for a in range(3): E.setdefault(frozenset((t[a],t[(a+1)%3])),[]).append(i)
    done=np.zeros(len(T),bool); L=[]
    for s in range(len(T)):
        q=[s]
        while q:
            i=q.pop()
            if done[i]: continue
            done[i]=True; L.append(i); t=T[i]; q+=[j for a in range(3) for j in E[frozenset((t[a],t[(a+1)%3]))] if not done[j]]
    o=T[L].ravel(); new=np.full(len(V),-1); n=0
    for v in o:
        if new[v]<0: new[v]=n; n+=1
    at=np.empty(n,int); at[new[new>=0]]=np.nonzero(new>=0)[0]; return V[at],new[o]
def short(ix):   # an index list in bytes: how far back each corner lies from the newest (0: a new one; 255 and two bytes: further than 254)
    B=bytearray(); n=0
    for v in ix:
        c=n-int(v); n+=c==0
        if c<255: B.append(c)
        else: B+=bytes((255,c&255,c>>8))
    return B
def pack():
    names=[k for k in ITEMS if os.path.exists(os.path.join(OUT,k+'.npz')) and k not in LEFT]; at=place({k:ITEMS[k] for k in names}); D=np.zeros((H,W,3),np.float32); N2=np.zeros((H//2,W//2,3),np.uint8); N2[...]=(128,128,0); J={}; B=bytearray()
    def shp(V,ix,mn,sz,x,y,w,h):
        V,ix=along(V,ix); nn=V[:,3:6]/np.maximum(np.linalg.norm(V[:,3:6],axis=1,keepdims=True),1e-6); uv=np.stack([(x+V[:,6]*w)/W,(y+V[:,7]*h)/H],1); rec=np.zeros(len(V),dtype=[('p','<u2',3),('n','i1',2),('u','<u2',2)]); rec['p']=np.round(np.clip((V[:,:3]-mn)/sz,0,1)*65535).astype(np.uint16); rec['p'][:,1]=(rec['p'][:,1]&0xfffc)|V[:,8].astype(np.uint16); q=nn/np.abs(nn).sum(1,keepdims=True); a,b=q[:,0],q[:,2]; sg=lambda v:np.where(v<0,-1.0,1.0); u=q[:,1]<0; rec['n'][:,0]=np.round(np.where(u,(1-np.abs(b))*sg(a),a)*127).astype(np.int8); rec['n'][:,1]=np.round(np.where(u,(1-np.abs(a))*sg(b),b)*127).astype(np.int8); rec['u']=np.round(np.clip(uv,0,1)*65535).astype(np.uint16)
        while len(B)%4: B.append(0)
        o=len(B); B.extend(rec.tobytes()); i=len(B); B.extend(short(ix)); return [o,len(V),i,len(ix)]
    for k in names:
        z=np.load(os.path.join(OUT,k+'.npz')); x,y,w,h=at[k]; z={n:sized(z[n],w,h) if n in ('col','ao','nor','met') else z[n] for n in z.files}; e=z['nor'].astype(np.float32)*2-1; e=np.where(e[...,2:]<0,-e,e); z['nor']=e*0.5+0.5; c=srgb(z['col']*(0.42+0.58*np.clip(z['ao'],0,1)[...,None]**1.1))*255; g=np.array(LIFT.get(k,1.0)); D[y:y+h,x:x+w]=np.minimum(255,c*g/(1+(g-1)*(c/255))); n=np.zeros((h,w,3),np.uint8); n[...,0]=np.clip(z['nor'][...,0]*255+0.5,0,255); n[...,1]=np.clip(z['nor'][...,1]*255+0.5,0,255); n[...,2]=np.clip(z['met']*MET.get(k,1.0)*255,0,255); N2[y//2:(y+h)//2,x//2:(x+w)//2]=np.array(Image.fromarray(n).resize((w//2,h//2),Image.BOX))
        V=z['v']; mn=V[:,:3].min(0); mx=V[:,:3].max(0); sz=np.maximum(mx-mn,1e-4); a=shp(V,z['ix'],mn,sz,x,y,w,h); b=shp(z['v2'],z['ix2'],mn,sz,x,y,w,h); mid=np.array([mn[0]+sz[0]/2,mn[1],mn[2]+sz[2]/2]); J[k]=dict(o=a[0],n=a[1],i=a[2],c=a[3],s=b,mn=[round(float(v),4) for v in mn],sz=[round(float(v),4) for v in sz])
        if len(z['fl']): J[k]['fl']=[[round(float(v),3) for v in (*(np.array(f[:3])-mid),f[3]*(0.55 if k=='brazier' else 1))] for f in z['fl']]   # (charcoal burns low)
        print(k,a[3]//3,'tris',a[1],'corners; far',b[3]//3,'; size',J[k]['sz'],flush=True)
    Image.fromarray((D+0.5).astype(np.uint8)).save(os.path.join(OUT,'props.webp'),quality=70,method=6); Image.fromarray(N2).save(os.path.join(OUT,'propsn.jpg'),quality=72,subsampling=0); open(os.path.join(OUT,'props.bin'),'wb').write(B); json.dump(dict(w=W,h=H,items=J),open(os.path.join(OUT,'props.json'),'w'),separators=(',',':')); print(len(J),'things; sheet',W,H,'used',max(at[k][1]+at[k][3] for k in names),'bytes',[os.path.getsize(os.path.join(OUT,f)) for f in ('props.webp','propsn.jpg','props.bin','props.json')])
# how much of its metal a thing shows in the game: the shader's gleam is white, so wrought iron and old bronze take little of it, polished steel all
MET=dict({k:0.55 for k in ('wallcresset','standcresset','brazier','firebasket','anchor','potrack','ironcrown','widetub')},washtub=0.6,fieldgun=0.5,aquahorse=0.66,weights=0.7,churchbell=0.45,hangpot=0.66,kettle=0.7,copperpan=0.8,gothmortar=0.72,dipper=0.8,astrolabe=0.7,rebec=0.0)
LEFT=set(['creel','hurdy','hornofking']); LIFT=dict(cassone=1.35,gothmortar=1.3,firkin=1.35,sidebox=1.25,stonelamp=(0.98,0.84,1.35),aquahorse=(0.95,0.74,0.46))
def late(*a): raise TimeoutError('took too long')
def main():
    import signal; signal.signal(signal.SIGALRM,late); os.makedirs(OUT,exist_ok=True)
    if MODE=='pack': return pack()
    for k,I in ITEMS.items():
        if ONLY and k not in ONLY: continue
        if MODE=='bake' and os.path.exists(m:=os.path.join(OUT,'new')) and os.path.exists(z:=os.path.join(OUT,k+'.npz')) and os.path.getmtime(z)>os.path.getmtime(m): continue   # (made since this round began)
        try:
            signal.alarm(300)
            if MODE=='look':
                if 'flat' in I: continue
                hi,lo=fine(k,I); P=pts(hi); print(k,'size w h d',[round(float(v),3) for v in (P.max(0)-P.min(0))[[0,2,1]]],'tris',tris(hi),'flames',[[round(v,3) for v in f] for f in FL],flush=True); seen(k,hi,None,None,None); continue
            r=baked(k,I); np.savez_compressed(os.path.join(OUT,k+'.npz'),col=r['col'].astype(np.float16),nor=r['nor'].astype(np.float16),ao=r['ao'].astype(np.float16),met=r['met'].astype(np.float16),v=r['shape'][0],ix=r['shape'][1],v2=r['slim'][0],ix2=r['slim'][1],fl=np.array(r['fl'],float)); q=r['shape'][0]; print(k,len(r['shape'][1])//3,'tris',len(q),'corners; far',len(r['slim'][1])//3,'; size',[round(float(v),3) for v in (q[:,:3].max(0)-q[:,:3].min(0))],flush=True)
        except Exception as e: import traceback; print('!!',k,repr(e)); traceback.print_exc()
main()
