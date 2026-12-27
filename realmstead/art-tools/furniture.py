# Real furniture (edits152): models from Poly Haven (CC0) and a few made here from their pictures (a plain bed, pillows, a rug), each slimmed
# to a few hundred or thousand triangles, its carving kept in a picture of slopes, its soft shade in its colours, all on one sheet.
# Run: <python with bpy, numpy, pillow> -I art-tools/furniture.py <folder of models, one folder each> <folder of surface pictures, made by furniture_tex.py> <out> [name,name…|all] [<an earlier out>]
#   with names and an earlier out only those pieces are made again, the rest are taken from it (tiles.json says where they lay)
# Out: furn.webp (colours), furnn.jpg (slopes in r and g, b: how much it shines), furn.bin (shapes), furn.json (what is where in both)
import bpy,bmesh,sys,os,math,json,struct
import numpy as np
from PIL import Image
from mathutils import Vector,noise
SRC,TEX,OUT=sys.argv[1:4]; ONLY=sys.argv[4].split(',') if len(sys.argv)>4 and sys.argv[4]!='all' else None; WAS=sys.argv[5] if len(sys.argv)>5 else None
os.makedirs(OUT,exist_ok=True)
W,H=2048,4096
# name: model, triangles, tile (w,h), which of its parts (None: all); turned: made round from the model's own outline; tub: a hollow, tapered box;
# flat: only what lies in one plane is joined up (boards stay flat); cut: turned only up to that share of its height; kind 1: tinted by the game;
# reach: how far over the slim shape the fine one is looked for, and how deep (shares of its size); tone: its colours times this (dark woods lifted, reds and oranges calmed)
ITEMS=dict(
 gbed=dict(m='GothicBed_01',t=3600,s=(1024,1024)),
 bed=dict(made='bed',t=2600,s=(1024,1024)),
 press=dict(m='GothicCabinet_01',t=3000,s=(1024,512),shut=True),
 drawers=dict(m='GothicCommode_01',t=1500,s=(512,512)),
 shelves=dict(m='wooden_bookshelf_worn',t=1200,flat=True,s=(512,512)),
 table=dict(m='WoodenTable_01',t=952,s=(512,512)),
 desk=dict(m='wooden_table_02',t=196,s=(512,256)),
 round=dict(m='round_wooden_table_01',t=1400,s=(512,512)),
 settle=dict(m='painted_wooden_bench',t=630,s=(512,512)),
 chair=dict(m='gallinera_chair',t=1500,s=(512,512)),
 throne=dict(m='WoodenChair_01',t=2400,s=(512,512)),
 rocker=dict(m='Rockingchair_01',t=1500,s=(512,512)),
 stool=dict(m='wooden_stool_01',t=600,s=(256,256)),
 chest=dict(m='treasure_chest',t=2600,s=(1024,512),parts=('bottom','handle','lock'),hollow=True),
 lid=dict(m='treasure_chest',t=1700,s=(512,512),parts=('lid',)),
 crate=dict(m='wooden_crate_02',t=700,s=(512,256)),
 barrel=dict(m='wine_barrel_01',t=800,turned=28,s=(512,512)),
 bucket=dict(m='wooden_bucket_01',t=700,s=(256,256)),
 basket=dict(m='wicker_basket_01',t=1000,tub=True,s=(256,256)),
 wheel=dict(m='spinning_wheel_01',t=2600,s=(512,512)),
 books=dict(m='book_encyclopedia_set_01',t=600,s=(256,256),parts=('book01','book02','book03','book04','book05','book06','book07')),
 goblet=dict(m='brass_goblets',t=560,turned=18,s=(128,256),parts=('goblet_01',)),
 bowl=dict(m='wooden_bowl_02',t=600,turned=18,rings=7,cut=0.62,s=(128,128)),
 plate=dict(m='carved_wooden_plate',t=180,s=(128,128)),
 pot=dict(m='brass_pot_01',t=520,s=(256,256)),
 pan=dict(m='brass_pot_02',t=420,s=(256,256)),
 candle=dict(m='brass_candleholders',t=520,s=(256,256),parts=('holder_01',)),
 lantern=dict(m='wooden_lantern_01',t=900,s=(256,256)),
 shield=dict(m='kite_shield',t=700,s=(256,512)),
 pillow=dict(made='pillow',t=420,s=(256,256)),
 rug=dict(made='rug',t=900,s=(512,512)),
 crock=dict(m='ceramic_pot',t=520,s=(256,256)),
 jar=dict(m='ceramic_vase_02',t=300,s=(256,256),kind=1,reach=(0.05,0.12)),
 jug=dict(m='ceramic_vase_04',t=420,s=(256,256),kind=1,reach=(0.04,0.10)),
 onion=dict(m='yellow_onion',t=110,s=(128,128),reach=(0.09,0.20)),
 apple=dict(m='food_apple_01',t=110,s=(128,128),reach=(0.09,0.20)),
 herbs=dict(paint='herbs',s=(64,64)),
)
TONE=dict(gbed=(1.5,1.6,1.6),press=(1.35,1.45,1.5),drawers=(1.4,1.6,1.7),round=(1.35,1.7,1.7),chair=(1.6,1.6,1.6),rocker=(1.35,1.6,1.7),wheel=(1.35,1.4,1.4),books=(1.2,1.2,1.2),settle=(1.15,1.4,1.35),
 table=(1.0,1.02,1.45),desk=(0.88,0.98,1.15),bowl=(0.85,1.0,1.3))
# stains as wide as a hand made a table top look painted: (how much of what is wider than `s` texels is evened out, how far its colour goes to a plain oak's)
CALM=dict(table=(0.78,0.6,15))
S=bpy.context.scene
def wipe():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.use_denoising=False; s.cycles.device='CPU'; s.render.bake.margin=6
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.light_settings.distance=0.6
def only(*o):
    bpy.ops.object.select_all(action='DESELECT')
    for x in o: x.select_set(True)
    bpy.context.view_layer.objects.active=o[-1]
def join(obs,name):
    for o in obs: o.data=o.data.copy()
    only(*obs)
    if len(obs)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; o.name=name; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); return o
def tris(o): return sum(len(p.vertices)-2 for p in o.data.polygons)
def slim(o,t):
    only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=2e-5); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.object.mode_set(mode='OBJECT')
    n=tris(o)
    if n>t:
        m=o.modifiers.new('d','DECIMATE'); m.ratio=t/n; m.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier=m.name)
    return o
def turned(hi,P,seg,cup,cut=1.0,rings=None):   # a shape turned on a lathe: the model's widest place at each height, a barrel's head let in below its rim, a cup hollow
    c=(P.min(0)+P.max(0))/2; z0,z1=P[:,2].min(),P[:,2].min()+cut*(P[:,2].max()-P[:,2].min()); H=z1-z0; rad=np.hypot(P[:,0]-c[0],P[:,1]-c[1]); R=rad.max(); q=[]; lv=np.linspace(0,1,rings or (15 if cup else 11))
    for t in lv:
        m=np.abs(P[:,2]-(z0+t*H))<H*0.035; q.append((float(np.percentile(rad[m],99)) if m.any() else 0.02*R,float(z0+t*H)))
    hit,at,_,_=hi.ray_cast(Vector((c[0]+0.05*R,c[1],z1+H)),Vector((0,0,-1))); k=float(at.z) if hit else z0+0.9*H; top=q[-1][0]; prof=[(0.0,z0)]+q+[(top*0.93,z1)]
    if cup: prof+=[(max(0.1*R,a-0.07*R),z) for a,z in q[::-1] if z>k+0.03*H and z<z1-0.02*H]+[(0.0,k)]
    else: prof+=[(top*0.925,k),(0.0,k)]
    v=[];f=[];ring=[]
    for a,z in prof:
        if a<1e-6: ring.append([len(v)]); v.append((c[0],c[1],z)); continue
        ring.append([len(v)+i for i in range(seg)]); v+=[(c[0]+a*math.cos(i/seg*2*math.pi),c[1]+a*math.sin(i/seg*2*math.pi),z) for i in range(seg)]
    for A,B in zip(ring,ring[1:]):
        for i in range(seg):
            j=(i+1)%seg
            if len(A)==1 and len(B)==1: continue
            f.append((A[0],B[j],B[i]) if len(A)==1 else (A[i],A[j],B[0]) if len(B)==1 else (A[i],A[j],B[j],B[i]))
    return v,f
def tub(P):   # an open box with rounded corners, wider at the top: its sides seen from without and within
    z0,z1=P[:,2].min(),P[:,2].max(); H=z1-z0; c=(P.min(0)+P.max(0))/2; v=[];f=[];ring=[]
    def loop(hx,hy,z,rc):
        o=len(v)
        for qx,qy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
            for a in (0,45,90): t=math.radians(a0+a); v.append((c[0]+qx*(hx-rc)+rc*math.cos(t),c[1]+qy*(hy-rc)+rc*math.sin(t),z))
        ring.append(list(range(o,o+12)))
    E=[]
    for t in (0.04,0.35,0.68,1.0):
        m=np.abs(P[:,2]-(z0+t*H))<H*0.12; E.append((float(np.abs(P[m,0]-c[0]).max()),float(np.abs(P[m,1]-c[1]).max()),z0+(t if t>0.1 else 0)*H))
    rc=0.12*min(E[0][:2])
    for a,b,z in E: loop(a,b,z,rc)
    for a,b,z in E[::-1]: loop(a*0.945,b*0.945,max(z,z0+0.10*H),rc)
    for A,B in zip(ring,ring[1:]):
        for i in range(12): j=(i+1)%12; f.append((A[i],A[j],B[j],B[i]))
    f.append(tuple(ring[0][::-1])); f.append(tuple(ring[-1])); return v,f
# ---- the few made here
def pic(mat,path,scale,blend=0.25,space='sRGB'):
    n=mat.node_tree.nodes; l=mat.node_tree.links; i=n.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(path); i.image.colorspace_settings.name=space; i.projection='BOX'; i.projection_blend=blend; c=n.new('ShaderNodeTexCoord'); m=n.new('ShaderNodeMapping'); m.inputs['Scale'].default_value=scale; l.new(c.outputs['Object'],m.inputs['Vector']); l.new(m.outputs['Vector'],i.inputs['Vector']); return i
def material(name,col,nor,scale,tint=(1,1,1),strength=1.0,lo=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; i=pic(m,col,scale); x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs['Factor'].default_value=1.0; l.new(i.outputs['Color'],x.inputs[6]); x.inputs[7].default_value=(*tint,1); l.new(x.outputs[2],b.inputs['Base Color'])
    if nor: j=pic(m,nor,scale,space='Non-Color'); q=n.new('ShaderNodeBump'); q.inputs['Strength'].default_value=strength; q.inputs['Distance'].default_value=0.004; l.new(j.outputs['Color'],q.inputs['Height']); l.new(q.outputs['Normal'],b.inputs['Normal'])
    b.inputs['Metallic'].default_value=0.0; return m
def mesh(name,v,f,mat,smooth=True):
    d=bpy.data.meshes.new(name); d.from_pydata(v,[],f); d.update(); o=bpy.data.objects.new(name,d); bpy.context.scene.collection.objects.link(o); d.materials.append(mat)
    for p in d.polygons: p.use_smooth=smooth
    return o
def beam(mat,x0,x1,y0,y1,z0,z1,bev=0.008):   # a squared timber, its edges worn
    o=mesh('beam',[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],mat,False); only(o); m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=2; bpy.ops.object.modifier_apply(modifier='b'); return o
def soft(mat,w,l,h,at,n=44,puff=0.42,wr=0.006,seed=0.0,sag=0.0,name='soft'):   # a stuffed thing: full in the middle, thin at its seams, creased toward its corners
    v=[];f=[]
    for side in (1,-1):
        for j in range(n+1):
            for i in range(n+1):
                a=i/n*2-1; b=j/n*2-1; ea=1-abs(a)**4.5; eb=1-abs(b)**4.5; t=max(0.0,ea*eb)**puff; pin=1-0.07*(a*a*b*b)*2
                x=a*w/2*pin; y=b*l/2*pin; q=Vector((x*9+seed,y*9,side*3.0+seed)); c=noise.fractal(q,1.0,2.1,3)*wr*(0.4+1.2*(1-t)); r=abs(math.sin((math.atan2(b,a))*11+noise.noise(q)*4))*(1-t)*wr*1.2
                v.append((at[0]+x,at[1]+y,at[2]+side*(h/2*t+c*t+r*t)-(sag*(1-(a*a+b*b)/2) if side>0 else 0)))
    k=(n+1)**2
    for s in (0,1):
        for j in range(n):
            for i in range(n):
                p=s*k+j*(n+1)+i; q=(p,p+1,p+n+2,p+n+1); f.append(q if s==0 else q[::-1])
    return mesh(name,v,f,mat)
def spread(mat,w,y0,y1,top,drop,edge,seed=0.0,n=(70,60),name='spread'):   # a blanket laid over a bed: flat on top, down over both sides in folds
    v=[];f=[];nx,ny=n; L=w/2+drop
    for j in range(ny+1):
        for i in range(nx+1):
            s=(i/nx*2-1)*L; y=y0+(y1-y0)*j/ny; a=abs(s); sg=1 if s>0 else -1; R=0.10
            if a<w/2-R: x=s; z=top
            elif a<w/2-R+R*math.pi/2: t=(a-(w/2-R))/R; x=sg*(w/2-R+R*math.sin(t)); z=top-R+R*math.cos(t)
            else: x=sg*w/2; z=top-R-(a-(w/2-R+R*math.pi/2))
            hang=max(0.0,min(1.0,(a-w/2+0.02)/drop)); q=noise.noise(Vector((s*2.3+seed,y*3.1,seed)))*0.5+noise.noise(Vector((s*6+seed,y*6.5,seed+9)))*0.28
            x+=sg*hang*(0.020+0.013*math.sin(y*10+noise.noise(Vector((y*2,seed,sg*3)))*4)); z+=q*0.020*(1-hang)+hang*0.006*math.sin(y*6+seed+sg)
            v.append((x,y,z))
    for j in range(ny):
        for i in range(nx): p=j*(nx+1)+i; f.append((p,p+1,p+nx+2,p+nx+1))
    o=mesh(name,v,f,mat); only(o); m=o.modifiers.new('t','SOLIDIFY'); m.thickness=edge; m.offset=1; bpy.ops.object.modifier_apply(modifier='t'); return o
def T(k): return os.path.join(TEX,k)
def made(kind):
    wood=lambda s=1.0: material('wood',T('wood.jpg'),T('woodn.png'),(0.9*s,0.9*s,0.9*s),strength=0.5); linen=material('linen',T('cloth.jpg'),T('clothh.png'),(4.5,4.5,4.5),(1.25,1.18,1.02),0.35); wool=material('wool',T('cloth.jpg'),T('clothh.png'),(3.2,3.2,3.2),(1.35,1.32,1.28),0.7)
    if kind=='pillow': return [(soft(linen,0.62,0.42,0.17,(0,0,0.085),wr=0.007),1)]
    if kind=='rug':
        m=bpy.data.materials.new('rug'); m.use_nodes=True; n=m.node_tree.nodes; i=n.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(T('rug.png')); c=n.new('ShaderNodeTexCoord'); p=n.new('ShaderNodeMapping'); m.node_tree.links.new(c.outputs['Generated'],i.inputs['Vector']); m.node_tree.links.new(i.outputs['Color'],n['Principled BSDF'].inputs['Base Color'])
        v=[];f=[];nx,ny=36,54
        for j in range(ny+1):
            for a in range(nx+1):
                x=a/nx-0.5; y=(j/ny-0.5)*1.5; e=min(0.5-abs(x),0.75-abs(y)); z=0.014+0.004*noise.noise(Vector((x*5,y*5,1)))+0.012*max(0,noise.noise(Vector((x*3.1,y*2.3,7))))*max(0,1-e*7); x+=0.006*math.sin(y*7)*(1 if abs(x)>0.3 else 0.3); v.append((x,y,z))
        for j in range(ny):
            for a in range(nx): p0=j*(nx+1)+a; f.append((p0,p0+1,p0+nx+2,p0+nx+1))
        o=mesh('rug',v,f,m); only(o); q=o.modifiers.new('t','SOLIDIFY'); q.thickness=0.013; q.offset=-1; bpy.ops.object.modifier_apply(modifier='t'); return [(o,0)]
    if kind=='bed':
        w=wood(); P=[]; X=0.54; Y=1.03
        for sx in (-1,1):
            P+= [beam(w,sx*X-0.045,sx*X+0.045,Y-0.09,Y,0,1.06,0.012), beam(w,sx*X-0.045,sx*X+0.045,-Y,-Y+0.09,0,0.66,0.012), beam(w,sx*X-0.02,sx*X+0.02,-Y+0.06,Y-0.06,0.26,0.44,0.006)]
            for y,z in ((Y-0.045,1.06),(-Y+0.045,0.66)):
                bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=0.05,location=(sx*X,y,z+0.035)); k=bpy.context.object; k.data.materials.append(w); bpy.ops.object.shade_smooth(); P.append(k)
        for n,(z0,z1) in enumerate(((0.30,0.51),(0.52,0.74),(0.75,0.95))): P.append(beam(w,-X+0.03,X-0.03,Y-0.066,Y-0.03,z0,z1,0.006))
        P.append(beam(w,-X+0.03,X-0.03,-Y+0.03,-Y+0.066,0.24,0.42,0.006)); P.append(beam(w,-X+0.03,X-0.03,-Y+0.03,-Y+0.066,0.43,0.58,0.006)); P.append(beam(w,-X+0.02,X-0.02,-Y+0.07,Y-0.07,0.27,0.30,0.002))
        ticking=material('tick',T('cloth.jpg'),T('clothh.png'),(4,4,4),(1.15,1.05,0.82),0.5)
        C=[(o,0) for o in P]; C.append((soft(ticking,0.98,1.90,0.24,(0,0,0.42),n=50,puff=0.3,wr=0.004,seed=3),2)); C.append((spread(wool,1.15,-0.93,0.44,0.565,0.17,0.020,seed=2.0),1)); C.append((spread(linen,1.17,0.36,0.52,0.586,0.14,0.014,seed=5.0,n=(70,14)),2)); C.append((soft(linen,0.66,0.40,0.17,(0.02,0.70,0.60),wr=0.007,seed=4),2)); return C
    raise Exception(kind)
# ---- one thing: its fine shape, its slim one, the pictures of the first laid on the second
def rewire(m,what):   # what the material shows: its colour or its shine
    n=m.node_tree.nodes; l=m.node_tree.links; b=next((x for x in n if x.type=='BSDF_PRINCIPLED'),None); o=next(x for x in n if x.type=='OUTPUT_MATERIAL'); e=n.new('ShaderNodeEmission'); s=b.inputs['Base Color' if what=='col' else 'Metallic']
    if s.is_linked: l.new(s.links[0].from_socket,e.inputs['Color'])
    else: v=s.default_value; e.inputs['Color'].default_value=(v[0],v[1],v[2],1) if what=='col' else (v,v,v,1)
    old=o.inputs['Surface'].links[0].from_socket; l.new(e.outputs['Emission'],o.inputs['Surface']); return lambda:l.new(old,o.inputs['Surface'])
def one(name,I):
    wipe(); kinds=None
    if 'made' in I:
        P=made(I['made']); obs=[o for o,k in P]; kinds=[]
        for o,k in P:
            a=o.data.attributes.new('kind','INT','FACE'); a.data.foreach_set('value',[k]*len(o.data.polygons))
    else:
        d=os.path.join(SRC,I['m']); bpy.ops.import_scene.gltf(filepath=os.path.join(d,I['m']+'.gltf')); obs=[o for o in bpy.data.objects if o.type=='MESH' and (not I.get('parts') or any(p in o.name for p in I['parts']))]
        if I.get('shut'):   # its doors closed: each turned back about its hinge until it lies along the front
            for o in obs:
                if 'door' in o.name: o.rotation_mode='XYZ'; o.rotation_euler=(o.rotation_euler[0],o.rotation_euler[1],0)
        for o in obs:
            a=o.data.attributes.new('kind','INT','FACE'); a.data.foreach_set('value',[I.get('kind',0)]*len(o.data.polygons))
    for o in obs: o.data.materials[0] if o.data.materials else None
    hi=join(obs,'hi'); P=np.empty(len(hi.data.vertices)*3); hi.data.vertices.foreach_get('co',P); P=P.reshape(-1,3); mn,mx=P.min(0),P.max(0); size=float((mx-mn).max())
    if name in('gbed',):   # its cover is cloth: every face paler than the wood
        im=next(n.image for m in hi.data.materials for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and 'diff' in n.image.name.lower()); iw,ih=im.size; px=np.array(im.pixels[:]).reshape(ih,iw,4); uv=hi.data.uv_layers.active.data; k=[]
        for p in hi.data.polygons: u=np.mean([uv[l].uv[:] for l in p.loop_indices],0); c=px[int(u[1]%1*ih)%ih,int(u[0]%1*iw)%iw]; k.append(1 if min(c[:3])>0.3 else 0)
        hi.data.attributes['kind'].data.foreach_set('value',k)
    lo=hi.copy(); lo.data=hi.data.copy(); bpy.context.scene.collection.objects.link(lo); lo.name='lo'; lo.data.materials.clear()
    while lo.data.uv_layers: lo.data.uv_layers.remove(lo.data.uv_layers[0])
    if I.get('turned') or I.get('tub'):
        v,f=turned(hi,P,I['turned'],name in('goblet','bowl'),I.get('cut',1.0),I.get('rings')) if I.get('turned') else tub(P); bpy.data.objects.remove(lo); d=bpy.data.meshes.new('lo'); d.from_pydata(v,[],f); d.update(); lo=bpy.data.objects.new('lo',d); bpy.context.scene.collection.objects.link(lo); only(lo); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    elif I.get('flat'):
        only(lo); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=2e-5); bpy.ops.mesh.dissolve_limited(angle_limit=math.radians(1.5)); bpy.ops.object.mode_set(mode='OBJECT'); print(name,'flat',tris(lo)); slim(lo,I['t'])
    else: slim(lo,I['t'])
    only(lo); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(24 if I.get('flat') else 42)); lo.data.uv_layers.new(name='uv')
    w,h=I['s']; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=3.0/min(w,h),area_weight=0.0,correct_aspect=False,scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin_method='FRACTION',margin=3.0/min(w,h),rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
    bm=bpy.data.materials.new('bake'); bm.use_nodes=True; lo.data.materials.append(bm); node=bm.node_tree.nodes.new('ShaderNodeTexImage'); bm.node_tree.nodes.active=node
    far=I.get('reach') or ((0.03,0.07) if I.get('turned') or I.get('tub') else (0.012,0.03))
    def bake(kind,samples,**k):
        im=bpy.data.images.new('b',w,h,float_buffer=True); im.colorspace_settings.name='Non-Color' if kind!='EMIT' else 'Linear Rec.709'; node.image=im; bpy.context.scene.cycles.samples=samples; only(hi,lo); bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=size*far[0],max_ray_distance=size*far[1],margin=6,**k); a=np.array(im.pixels[:]).reshape(h,w,4)[::-1]; return a
    back=[rewire(m,'col') for m in hi.data.materials]; col=bake('EMIT',4)[...,:3]; [b() for b in back]
    back=[rewire(m,'met') for m in hi.data.materials]; met=bake('EMIT',4)[...,0]; [b() for b in back]
    nor=bake('NORMAL',4,normal_space='TANGENT')[...,:3]
    if name not in('lantern','hanging','goblet','bowl','plate','pillow','rug','candle','onion','apple'): bpy.ops.mesh.primitive_plane_add(size=6,location=(0,0,float(mn[2])-0.002)); fl=bpy.context.object
    ao=bake('AO',96)[...,0]
    def shape(o):   # one corner for each place, slope and spot on the sheet that differ
        d=o.data; d.calc_loop_triangles(); uv=d.uv_layers.active.data; nm=d.corner_normals; kd=d.attributes.get('kind'); V={}; vl=[]; ix=[]
        for t in d.loop_triangles:
            kf=kd.data[t.polygon_index].value if kd else 0
            for li,vi in zip(t.loops,t.vertices):
                c=d.vertices[vi].co; n=nm[li].vector; u=uv[li].uv; key=(vi,round(n.x*60),round(n.y*60),round(n.z*60),round(u.x*4096),round(u.y*4096),kf); i=V.get(key)
                if i is None: i=V[key]=len(vl); vl.append((c.x,c.z,-c.y,n.x,n.z,-n.y,u.x,1-u.y,kf))   # (x, up, toward you)
                ix.append(i)
        return np.array(vl,dtype=np.float64),np.array(ix,dtype=np.uint16)
    return dict(col=col,nor=nor,ao=ao,met=met,shape=shape(lo))
def painted(name,I):   # drawn here, no model: a bunch of herbs tied with twine and hung to dry, its leaves of a few shades (kind 1: the game gives the herb its colour)
    w,h=I['s']; R=np.random.default_rng(7); col=np.ones((h,w,3)); t=np.linspace(0,1,h)[:,None]; V=[]; X=[]
    for c in range(8):   # a strip each: 0 the twine, 1 the stalks, 2..7 leaves, darkest first; each dark at its foot, a pale rib down its middle
        a=np.linspace(-1,1,w//8)[None,:]; b=np.array([(0.42,0.31,0.17),(0.40,0.37,0.24)][c] if c<2 else (1,1,1))*(1 if c<2 else 0.26+0.075*c); g=(0.75+0.25*np.sin(t*40+a*3)) if c==0 else (0.45+0.55*t**0.7)*(1-0.12*np.abs(a))+0.10*np.exp(-(a*5)**2)*(c>1)
        col[:,c*(w//8):(c+1)*(w//8)]=(b[None,None,:]*np.broadcast_to(g,(h,w//8))[...,None])**2.2*1.25
    def add(P,N,UV,F,k): o=len(V); V.extend((*p,*n,*u,k) for p,n,u in zip(P,N,UV)); X.extend(o+i for f in F for i in f)
    def tube(A,ra,strip,k):   # three-sided, along the points A
        A=[np.array(p,float) for p in A]; P=[];N=[];U=[];F=[]
        for i,p in enumerate(A):
            d=A[min(i+1,len(A)-1)]-A[max(i-1,0)]; d/=np.linalg.norm(d); q=np.cross(d,(0.3,0.1,0.95) if abs(d[1])>0.5 else (0,1,0)); q/=np.linalg.norm(q); e=np.cross(d,q)
            for j in range(3): b=j*2.0944; n=q*math.cos(b)+e*math.sin(b); P.append(p+n*ra[i]); N.append(n); U.append(((strip+0.25+0.25*j)/8,0.03+0.94*i/(len(A)-1)))
        for i in range(len(A)-1):
            for j in range(3): a=i*3+j; b=i*3+(j+1)%3; F+=[(a,b,b+3),(a,b+3,a+3)]
        add(P,N,U,[f if np.dot(np.cross(P[f[1]]-P[f[0]],P[f[2]]-P[f[0]]),N[f[0]]+N[f[1]]+N[f[2]])>0 else f[::-1] for f in F],k)
    tube([(0,0.62,0),(0,0.40,0)],[0.004,0.004],0,0); tube([(0.0,0.445,0),(0.0,0.405,0)],[0.021,0.021],0,0)
    for n in range(17):
        a=n*2.39996; q=math.sqrt((n+0.5)/17); L=0.36+0.05*R.random(); o=np.array((math.cos(a),0,math.sin(a))); top=o*0.010*q+np.array((0,0.47+0.02*R.random(),0)); tie=o*0.012*q+np.array((0,0.425,0)); sp=0.105*q+0.012
        S0=[top,tie,tie+o*sp*0.45+np.array((0,-L*0.45,0)),tie+o*sp*1.05+np.array((0,-L,0))]; tube(S0,[0.0028,0.0032,0.0024,0.0012],1,1)
        for m in range(8):   # leaves in turn round the stalk, a little longer toward the middle
            f=0.24+0.76*(m+R.random()*0.6)/8; p=tie+o*sp*(f**1.15)+np.array((0,-L*f,0)); b=a+m*2.4+R.random(); d=np.array((math.cos(b)*0.72,-0.70,math.sin(b)*0.72)); d/=np.linalg.norm(d); l=0.060*(0.75+0.5*math.sin(f*math.pi))*(0.85+0.3*R.random()); q2=np.cross(d,(0,1,0)); q2/=np.linalg.norm(q2); up=np.cross(q2,d); up*=np.sign(up[1]) or 1
            wd=l*0.17; P=[p,p+d*l*0.45+q2*wd-up*wd*0.35,p+d*l-up*l*0.10,p+d*l*0.45-q2*wd-up*wd*0.35]; c=2+min(5,int((0.35*R.random()+0.65*q*(0.4+0.6*f))*6)); U=[((c+0.5)/8,0.02),((c+0.94)/8,0.5),((c+0.5)/8,0.98),((c+0.06)/8,0.5)]
            for sd in (1,-1): F=[(0,1,2),(0,2,3)]; nn=np.cross(P[1]-P[0],P[2]-P[0]); fl=(np.dot(nn,up*sd)>0); add([v+up*sd*0.0004 for v in P],[up*sd]*4,U,[x if fl else x[::-1] for x in F],1)
    v=np.array(V,dtype=np.float64); one=np.ones((h,w)); return dict(col=col,nor=np.dstack([one*0.50196,one*0.50196,one]),ao=one,met=one*0,shape=(v,np.array(X,dtype=np.uint16)))
def srgb(x): x=np.clip(x,0,1); return np.where(x<0.0031308,x*12.92,1.055*x**(1/2.4)-0.055)
# ---- the sheet: rows of tiles, the tallest first
def place(items):
    at={}; free=[(0,0,W,H)]
    for k in sorted(items,key=lambda k:(-items[k]['s'][1],-items[k]['s'][0])):
        w,h=items[k]['s']; b=min((r for r in free if r[2]>=w and r[3]>=h),key=lambda r:(r[1],r[0])); free.remove(b); x,y,fw,fh=b; at[k]=(x,y,w,h)
        if fw>w: free.append((x+w,y,fw-w,h))
        if fh>h: free.append((x,y+h,fw,fh-h))
    return at
def main():
    at=place(ITEMS); C=np.zeros((H,W,3),np.uint8); N=np.zeros((H,W,3),np.uint8); N[...]=(128,128,0); J={}; B=bytearray(); used=0; N2=np.zeros((H//2,W//2,3),np.uint8); N2[...]=(128,128,0); half=lambda k:tuple(v//2 for v in at[k])
    if WAS: was=json.load(open(os.path.join(WAS,'furn.json')))['items']; wt=json.load(open(os.path.join(WAS,'tiles.json'))); wc=np.array(Image.open(os.path.join(WAS,'furn.png')).convert('RGB')); wn=np.array(Image.open(os.path.join(WAS,'furnn.jpg')).convert('RGB')); wb=open(os.path.join(WAS,'furn.bin'),'rb').read()
    for k,I in ITEMS.items():
        if ONLY and k not in ONLY:
            if not WAS or k not in was: continue
            a,b,w,h=wt[k]; x,y,_,_=at[k]; q=was[k]; used=max(used,y+h); C[y:y+h,x:x+w]=wc[b:b+h,a:a+w]; N2[y//2:(y+h)//2,x//2:(x+w)//2]=wn[b//2:(b+h)//2,a//2:(a+w)//2]; rec=np.frombuffer(wb,dtype=[('p','<u2',3),('k','<u2'),('n','i1',4),('u','<u2',2)],count=q['n'],offset=q['o']).copy(); u=rec['u'].astype(np.float64)/65535; u[:,0]+=(x-a)/W; u[:,1]+=(y-b)/H; rec['u']=np.round(np.clip(u,0,1)*65535).astype(np.uint16)
            while len(B)%4: B.append(0)
            o=len(B); B+=rec.tobytes(); o2=len(B); B+=wb[q['i']:q['i']+q['c']*2]; J[k]=dict(q,o=o,i=o2); continue
        r=painted(k,I) if 'paint' in I else one(k,I); x,y,w,h=at[k]; ao=np.clip(r['ao'],0,1)[...,None]; ao=0.42+0.58*ao**1.1
        C[y:y+h,x:x+w]=(srgb(r['col']*ao)*255+0.5).astype(np.uint8); n=r['nor']; N[y:y+h,x:x+w,0]=np.clip(n[...,0]*255+0.5,0,255); N[y:y+h,x:x+w,1]=np.clip(n[...,1]*255+0.5,0,255); N[y:y+h,x:x+w,2]=np.clip(r['met']*255,0,255); used=max(used,y+h)
        V,ix=r['shape']; mn=V[:,:3].min(0); mx=V[:,:3].max(0); sz=np.maximum(mx-mn,1e-4); q=np.round((V[:,:3]-mn)/sz*65535).astype(np.uint16); nn=V[:,3:6]/np.maximum(np.linalg.norm(V[:,3:6],axis=1,keepdims=True),1e-6); uv=np.stack([(x+V[:,6]*w)/W,(y+V[:,7]*h)/H],1)
        rec=np.zeros(len(V),dtype=[('p','<u2',3),('k','<u2'),('n','i1',4),('u','<u2',2)]); rec['p']=q; rec['k']=V[:,8].astype(np.uint16); rec['n'][:,:3]=np.round(nn*127).astype(np.int8); rec['u']=np.round(np.clip(uv,0,1)*65535).astype(np.uint16)
        while len(B)%4: B.append(0)
        o=len(B); B+=rec.tobytes(); o2=len(B); B+=ix.astype('<u2').tobytes(); J[k]=dict(o=o,n=len(V),i=o2,c=len(ix),mn=[round(float(v),4) for v in mn],sz=[round(float(v),4) for v in sz])
        print(k,len(ix)//3,'tris',len(V),'corners; size',J[k]['sz'],flush=True)
        X,Y,w2,h2=half(k); N2[Y:Y+h2,X:X+w2]=np.array(Image.fromarray(N[y:y+h,x:x+w]).resize((w2,h2),Image.BOX))
    H2=int(math.ceil(used/256)*256); Image.fromarray(C[:H2]).save(os.path.join(OUT,'furn.png')); json.dump(at,open(os.path.join(OUT,'tiles.json'),'w')); D=C[:H2].astype(np.float32)
    for k,g in TONE.items():
        if k in J: x,y,w,h=at[k]; D[y:y+h,x:x+w]=np.minimum(255,D[y:y+h,x:x+w]*np.array(g)/(1+(np.array(g)-1)*(D[y:y+h,x:x+w]/255)))   # (what is pale already stays below white)
    for k,(e,t,s) in CALM.items():
        if k in J:
            from scipy.ndimage import gaussian_filter as G
            x,y,w,h=at[k]; q=D[y:y+h,x:x+w]; m=(q.max(2)>10).astype(np.float32); g=lambda a:G(a*m,s)/np.maximum(G(m,s),1e-3); L=q@np.array([0.3,0.59,0.11],np.float32); mean=float((L*m).sum()/m.sum())
            u=np.clip(mean/np.maximum(g(L),4),0.4,2.2)**e; edge=np.clip(g(L)/mean,0,1); u=np.where(edge<0.55,np.minimum(u,1.15),u); q=q*u[...,None]; L=q@np.array([0.3,0.59,0.11],np.float32); D[y:y+h,x:x+w]=np.clip(q+(L[...,None]*np.array([1.34,0.95,0.62],np.float32)-q)*t,0,255)
    Image.fromarray((D+0.5).astype(np.uint8)).save(os.path.join(OUT,'furn.webp'),quality=86,method=6); Image.fromarray(N2[:H2//2]).save(os.path.join(OUT,'furnn.jpg'),quality=88,subsampling=0); open(os.path.join(OUT,'furn.bin'),'wb').write(B); json.dump(dict(w=W,h=H2,full=H,items=J),open(os.path.join(OUT,'furn.json'),'w'),separators=(',',':')); print('sheet',W,H2,'shapes',len(B))
main()
