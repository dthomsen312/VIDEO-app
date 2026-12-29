# Real furniture (edits152): models from Poly Haven (CC0) and a few made here from their pictures (a plain bed, pillows, a rug), each slimmed
# to a few hundred or thousand triangles, its carving kept in a picture of slopes, its soft shade in its colours, all on one sheet.
# (edits159) and goods for shops and stalls: scanned loaves, fruit and tools, and more made here (goods() below), painted corner by corner.
# (edits174) and tools: scanned axes, a pick, a spade, a trowel, a war hammer, a mace, a dagger; the rest made in tools.py.
# Run: <python with bpy, numpy, pillow> -I art-tools/furniture.py <folder of models, one folder each> <folder of surface pictures, made by furniture_tex.py> <out> [name,name…|all] [<an earlier out>]
#   with names and an earlier out only those pieces are made again, the rest are taken from it (tiles.json says where they lay)
# Out: furn.webp (colours), furnn.jpg (slopes in r and g, b: how much it shines), furn.bin (shapes), furn.json (what is where in both)
import bpy,bmesh,sys,os,math,json,struct
import numpy as np
from PIL import Image
from mathutils import Vector,noise
SRC,TEX,OUT=sys.argv[1:4]; ONLY=sys.argv[4].split(',') if len(sys.argv)>4 and sys.argv[4]!='all' else None; WAS=sys.argv[5] if len(sys.argv)>5 else None
os.makedirs(OUT,exist_ok=True)
W,H=2048,5120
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
 # goods (edits159). obj: a scan from ambientCG, its long side made so many metres; made + low: a slim shape of the same making; bare: no floor under it while its shade is worked out
 loaf=dict(obj='3DBread003',long=0.27,t=260,s=(256,256),reach=(0.05,0.12)),
 long=dict(obj='3DBread011',long=0.44,t=240,s=(256,256),reach=(0.05,0.12)),
 pears=dict(m='food_pears_asian_01',t=420,s=(256,256),reach=(0.06,0.14)),
 hammer=dict(m='cross_pein_hammer',t=170,s=(128,256),bare=True),
 saw=dict(m='handsaw_wood',t=230,s=(256,128),bare=True,flat=True,sharp=True),
 board=dict(m='wooden_cutting_board',t=140,s=(256,128)),
 fpot=dict(m='planter_pot_clay',t=300,turned=16,rings=7,ray=True,reach=(0.075,0.15),s=(256,128)),
 sack=dict(made='sack',s=(256,256),kind=1,low=True,reach=(0.05,0.12)),
 bolt=dict(made='bolt',s=(256,256),kind=1,low=True,bare=True,reach=(0.03,0.08)),
 fold=dict(made='fold',s=(256,128),kind=1,low=True,reach=(0.05,0.12)),
 fish=dict(made='fish',s=(256,128),low=True,bare=True,reach=(0.03,0.08)),
 ham=dict(made='ham',s=(128,256),low=True,bare=True,reach=(0.05,0.12)),
 links=dict(made='links',s=(128,128),low=True,bare=True,reach=(0.03,0.08)),
 pie=dict(made='pie',s=(256,128),low=True,reach=(0.05,0.12)),
 cheese=dict(made='cheese',s=(256,128),low=True,reach=(0.05,0.12)),
 boots=dict(made='boots',s=(256,256),low=True,reach=(0.04,0.10)),
 shoe=dict(made='shoe',s=(128,128),low=True,bare=True,reach=(0.05,0.12)),
 anvil=dict(made='anvil',s=(256,256),low=True,reach=(0.04,0.10)),
 tapers=dict(made='tapers',s=(128,256),low=True,bare=True,reach=(0.03,0.08)),
 cabbage=dict(made='cabbage',s=(256,128),low=True,reach=(0.11,0.24)),
 # tools (edits174). tool: made in tools.py; smooth: the bends up to so many degrees are round
 bench=dict(tool='bench',s=(1024,512),smooth=75),
 axe=dict(m='wooden_axe_02',t=560,s=(256,256),bare=True),
 hatchet=dict(m='wooden_axe',t=520,s=(256,256),bare=True),
 pick=dict(m='picke_dirty_01',t=760,s=(256,512),bare=True),
 spade=dict(m='rusted_spade_01',t=700,s=(256,512),bare=True),
 trowel=dict(m='trowel_01',t=240,s=(128,128),bare=True),
 maul=dict(m='ornate_war_hammer',t=440,s=(128,256),bare=True),
 mace=dict(m='ornate_medieval_mace',t=600,s=(128,256),bare=True),
 dagger=dict(m='ornate_medieval_dagger',t=460,s=(128,256),bare=True),
 plane=dict(tool='plane',s=(256,128),smooth=75),
 mallet=dict(tool='mallet',s=(128,128),bare=True,smooth=75),
 chisel=dict(tool='chisel',s=(128,128),bare=True,smooth=75),
 curls=dict(tool='curls',s=(128,128),smooth=75,reach=(0.01,0.03)),
 fork=dict(tool='fork',s=(128,256),bare=True,smooth=100),
 rake=dict(tool='rake',s=(128,256),bare=True,smooth=75),
 scythe=dict(tool='scythe',s=(256,256),bare=True,smooth=75),
 besom=dict(tool='besom',s=(128,256),bare=True,smooth=75,reach=(0.02,0.07)),
 grind=dict(tool='grind',s=(512,256),smooth=75),
 barrow=dict(tool='barrow',s=(512,256),smooth=75),
)
TONE=dict(gbed=(1.5,1.6,1.6),press=(1.35,1.45,1.5),drawers=(1.4,1.6,1.7),round=(1.35,1.7,1.7),chair=(1.6,1.6,1.6),rocker=(1.35,1.6,1.7),wheel=(1.35,1.4,1.4),books=(1.2,1.2,1.2),settle=(1.15,1.4,1.35),
 table=(1.0,1.02,1.45),desk=(0.88,0.98,1.15),bowl=(0.85,1.0,1.3),loaf=(1.25,1.0,0.7),long=(1.8,1.32,0.82),pears=(1.3,1.25,0.95))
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
def turned(hi,P,seg,cup,cut=1.0,rings=None,ray=False):   # a shape turned on a lathe: the model's widest place at each height, a barrel's head let in below its rim, a cup hollow
    c=(P.min(0)+P.max(0))/2; z0,z1=P[:,2].min(),P[:,2].min()+cut*(P[:,2].max()-P[:,2].min()); H=z1-z0; rad=np.hypot(P[:,0]-c[0],P[:,1]-c[1]); R=rad.max(); q=[]; lv=np.linspace(0,1,rings or (15 if cup else 11))
    for t in lv:
        m=np.abs(P[:,2]-(z0+t*H))<H*0.035; q.append((float(np.percentile(rad[m],99)) if m.any() else math.nan,float(z0+t*H)))
    if ray:   # its outside, felt for from sixteen sides at each height (a scan has corners on its inner side too)
        q=[]
        for t in lv:
            z=z0+min(0.985,max(0.015,t))*H; got=[]
            for i in range(16):
                a=i*math.pi/8; ok,at,_,_=hi.ray_cast(Vector((c[0]+3*R*math.cos(a),c[1]+3*R*math.sin(a),z)),Vector((-math.cos(a),-math.sin(a),0)))
                if ok: got.append(math.hypot(at.x-c[0],at.y-c[1]))
            q.append((float(np.median(got)),float(z0+t*H)))
    got=[(z,a) for a,z in q if a==a]; q=[(float(np.interp(z,[g[0] for g in got],[g[1] for g in got])),z) for a,z in q]   # (a height with no corner of the model's lies on the line between its neighbours)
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
# ---- goods (edits159): each is made by one function at any fineness, so its slim shape is the same thing with fewer corners. A making gives a list of (corners, faces, colours, shine); colours as light, not as on screen
def n3(x,y,z,s=1.0,o=3): return noise.fractal(Vector((x*s,y*s,z*s)),1.0,2.1,o)
def sm(a,b,x): t=min(1.0,max(0.0,(x-a)/(b-a))); return t*t*(3-2*t)
def lay(K,t):   # along a list of (where, how much), smoothly
    K=np.array(K,float); i=int(np.clip(np.searchsorted(K[:,0],t)-1,0,len(K)-2)); a,b=K[i],K[i+1]; k=min(1.0,max(0.0,(t-a[0])/(b[0]-a[0]))); k=k*k*(3-2*k) if len(K)>2 else k; return a[1]+(b[1]-a[1])*k
def mixc(a,b,t): return tuple(p+(q-p)*t for p,q in zip(a,b))
def skin(R,close=True,o=0):   # faces between rings of as many corners each, the first and last closed
    n=len(R[0]); f=[(o+i*n+j,o+i*n+(j+1)%n,o+(i+1)*n+(j+1)%n,o+(i+1)*n+j) for i in range(len(R)-1) for j in range(n)]
    if close: f+=[tuple(o+j for j in range(n))[::-1],tuple(o+(len(R)-1)*n+j for j in range(n))]
    return f
def rings(m,n,at,close=True):   # at(t,a): a corner, its colour, its shine; t up the rings 0..1, a round them 0..2 pi
    v=[];c=[];g=[];R=[]
    for i in range(m+1):
        r=[]
        for j in range(n): p,col,me=at(i/m,j/n*2*math.pi); v.append(p); c.append(col); g.append(me); r.append(p)
        R.append(r)
    return v,skin(R,close),c,g
def goods(k,fine):
    F=lambda hi,lo: hi if fine else lo
    if k=='sack':   # a full sack tied at the neck, its cloth drawn into pleats under the cord
        K=[(0,0.115),(0.035,0.17),(0.11,0.197),(0.33,0.206),(0.52,0.186),(0.66,0.137),(0.755,0.060),(0.80,0.041),(0.85,0.060),(0.93,0.086),(1,0.092)]; H=0.62
        def at(t,a):
            u=min(1,t/0.9); inn=t>0.9; r=lay(K,u)*(1 if not inn else 1-(t-0.9)*7); z=H*u-(0.10*(t-0.9)/0.1 if inn else 0); pl=sm(0.42,0.76,u)
            q=1+0.085*n3(math.cos(a)*1.1,math.sin(a)*1.1,u*2.6+5,1.2)*(1-0.5*pl)+pl*(0.055+0.10*sm(0.82,1,u))*math.sin(a*11+2.5*n3(math.cos(a),math.sin(a),2,1.0))*F(1,0.0)
            x=math.cos(a)*r*q*1.05+0.018*math.sin(u*3.4); y=math.sin(a)*r*q*0.90; z+=0.012*n3(x*4,y*4,z*4)*sm(0,0.1,u); return (x,y,max(0.0,z)),(1,1,1),0.0
        P=[rings(F(110,11),F(110,14),at)]
        if fine:
            for w in range(2): P.append(rings(60,10,lambda t,a,w=w:((0.018*math.sin(0.8*3.4)+(0.047+0.0075*math.cos(a))*math.cos(t*2*math.pi),(0.044+0.0075*math.cos(a))*math.sin(t*2*math.pi),0.489+w*0.013+0.0075*math.sin(a)),(0.20,0.13,0.06),0.0),False))
        return P
    if k=='bolt':   # a roll of cloth on end: its turns show at both ends
        L=0.62; N=9
        if not fine: return [rings(1,14,lambda t,a:((0.079*math.cos(a),0.079*math.sin(a),t*L),(1,1,1),0.0))]
        v=[];f=[];c=[];q=48*N
        for i in range(q+1):
            a=i/48*2*math.pi; r=0.010+0.0076*i/48; e=0.004*noise.noise(Vector((i/48*0.9,3,1)))+0.0015*math.sin(a*2)
            for j in range(13): v.append((r*math.cos(a),r*math.sin(a),-0.003+e+(L+0.006)*j/12)); c.append((0.86,0.86,0.86))
        for i in range(q):
            for j in range(12): p=i*13+j; f.append((p,p+13,p+14,p+1))
        return [(v,f,c,None,0.0052)]
    if k=='fold':   # a length of cloth folded over and over
        if not fine:
            Q=[(1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)]; R=[]; v=[]
            for z,s in ((0,0.965),(0.02,1),(0.105,1),(0.128,0.95)): r=[(qx*(0.18*s-0.02)+0.02*math.cos(math.radians(a0+a)),qy*(0.13*s-0.02)+0.02*math.sin(math.radians(a0+a)),z) for qx,qy,a0 in Q for a in (0,90)]; R.append(r); v+=r
            return [(v,skin(R),[(1,1,1)]*len(v),None)]
        P=[]
        for i in range(5):
            n=40; w,l,h=0.358+0.006*math.sin(i*2.1),0.256+0.006*math.cos(i*1.7),0.0262; v=[];f=[];c=[]; ro=0.02*math.sin(i*2.7); ox=0.003*math.sin(i*4.1)
            for side in (1,-1):
                for b in range(n+1):
                    for a in range(n+1):
                        x=a/n*2-1; y=b/n*2-1; e=max(0.0,(1-abs(x)**14)*(1-abs(y)**14))**0.45; X=x*w/2; Y=y*l/2; Z=0.0125+i*0.0242+side*h/2*e+0.0022*n3(X*7,Y*7,i*3)+0.0014*math.sin(X*60+3*n3(X*5,Y*5,i))*e; v.append((X*math.cos(ro)-Y*math.sin(ro)+ox,X*math.sin(ro)+Y*math.cos(ro),Z)); c.append((0.9,0.9,0.9))
            q=(n+1)**2
            for s in (0,1):
                for b in range(n):
                    for a in range(n): p=s*q+b*(n+1)+a; t=(p,p+1,p+n+2,p+n+1); f.append(t if s==0 else t[::-1])
            P.append((v,f,c,None))
        return P
    if k=='fish':   # a trout on its side: nose at -x, back at +y
        B=[(0,0.003),(0.03,0.013),(0.10,0.027),(0.22,0.037),(0.40,0.041),(0.60,0.033),(0.80,0.017),(0.93,0.0105),(1,0.012)]; L=0.29
        def at(t,a):
            h=lay(B,t); y=math.cos(a)*h*(1.0 if math.cos(a)>0 else 0.94); z=math.sin(a)*h*0.44; x=-L/2+L*t; d=math.cos(a); back,side,belly=(0.030,0.050,0.045),(0.36,0.41,0.39),(0.74,0.73,0.66)
            c=mixc(side,back,sm(0.15,0.62,d+0.10*n3(x*30,d*3,1))); c=mixc(c,belly,sm(0.25,0.75,-d)); w=0.86+0.28*abs(math.sin(t*88+(math.floor(a*9)%2)*1.57))*sm(0.22,0.3,t); c=tuple(q*w for q in c)
            if d>-0.1 and n3(x*70,math.degrees(a)*0.12,4,1.0,1)>0.42 and t>0.2: c=mixc(c,(0.02,0.022,0.02),0.8)
            if 0.18<t<0.235-0.03*d*d: c=mixc(c,(0.10,0.045,0.035),0.55*sm(0.18,0.20,t))
            e=math.hypot((t-0.085)*L,y-0.0065)
            if e<0.0078: c=(0.42,0.32,0.10) if e>0.0046 else (0.004,0.004,0.004)
            if t<0.055 and abs(d+0.35)<0.16: c=(0.08,0.05,0.045)
            return (x,y,0.0181+z),c,0.5
        P=[rings(F(150,9),F(64,6),at)]
        def fin(pts,nx,ny,ray):   # a thin sheet between four curves' corners
            v=[];f=[];c=[]
            for s in (0.0011,-0.0011):
                for i in range(nx+1):
                    for j in range(ny+1):
                        u=i/nx;w=j/ny; p=[(1-u)*((1-w)*pts[0][q]+w*pts[1][q])+u*((1-w)*pts[2][q]+w*pts[3][q]) for q in (0,1)]; p[0]+=ray*u*(-abs(w*2-1)*-0.5-0.25); v.append((p[0],p[1],0.0181+s*(1-0.6*u))); c.append(tuple(q*(0.75+0.35*math.sin(w*46)) for q in (0.16,0.15,0.11)))
            q=(nx+1)*(ny+1)
            for s in (0,1):
                for i in range(nx):
                    for j in range(ny): p=s*q+i*(ny+1)+j; t=(p,p+1,p+ny+2,p+ny+1); f.append(t if s else t[::-1])
            return v,f,c,None
        g=F((20,40),(1,2)); P+= [fin([(L/2-0.004,-0.0115),(L/2-0.004,0.0115),(L/2+0.052,-0.043),(L/2+0.052,0.043)],*g,0.03), fin([(-0.028,0.036),(0.040,0.030),(-0.004,0.064),(0.045,0.044)],*F((14,30),(1,1)),0), fin([(0.052,-0.024),(0.092,-0.016),(0.072,-0.045),(0.100,-0.028)],*F((12,20),(1,1)),0)]
        return P
    if k=='ham':   # a smoked leg hung by its hock
        A=[(0,0.012),(0.05,0.062),(0.15,0.097),(0.31,0.112),(0.48,0.098),(0.64,0.066),(0.78,0.043),(0.875,0.034),(0.90,0.017),(0.955,0.0145),(0.985,0.021),(1,0.008)]; H=0.46
        def at(t,a):
            r=lay(A,t)*(1+0.06*n3(math.cos(a),math.sin(a),t*3,1.4)); x=r*math.cos(a)+0.028*math.sin(math.pi*t); y=r*math.sin(a)*0.70; z=t*H; lump=n3(x*9,y*9,z*9)
            c=mixc((0.27,0.095,0.030),(0.43,0.20,0.065),0.5+0.8*lump); face=sm(0.35,0.95,-math.sin(a)+0.15*lump)*(1-sm(0.40,0.60,t))*sm(0.03,0.12,t); fat=max(0,1-abs(face-0.45)/0.38); c=mixc(c,(0.17,0.026,0.016),sm(0.5,0.8,face)); c=mixc(c,(0.66,0.46,0.25),0.85*fat*sm(0.1,0.35,face))
            if t>0.88: c=mixc((0.60,0.48,0.30),(0.40,0.28,0.15),0.5+lump)
            return (x,y,z),c,0.30
        P=[rings(F(120,10),F(80,9),at)]
        if fine: P.append(rings(40,8,lambda t,a:((0.004+(0.022+0.003*math.cos(a))*math.cos(t*2*math.pi),(0.020+0.003*math.cos(a))*math.sin(t*2*math.pi),0.424+0.003*math.sin(a)),(0.24,0.16,0.08),0.0),False))
        return P
    if k=='links':   # a string of sausages hung by its two ends
        N=9; W=0.085; S=0.33
        def path(u): q=u*2-1; return W*q+0.004*math.sin(u*31), S*(abs(q)**2.4)+0.004*math.sin(u*40+1)
        def at(t,a):
            u=t; x,z=path(u); x1,z1=path(min(1,u+0.004)); x0,z0=path(max(0,u-0.004)); d=math.hypot(x1-x0,z1-z0); tx,tz=(x1-x0)/d,(z1-z0)/d; q=(u*N)%1; r=0.0165*max(0.16,(1-abs(q*2-1)**7))**0.5; y=0.006*math.sin(math.floor(u*N)*2.4)
            m=n3(x*50,math.sin(a)*2,z*50); c=mixc((0.20,0.040,0.020),(0.33,0.10,0.045),0.5+m); c=mixc(c,(0.55,0.32,0.20),sm(0.32,0.5,m)); c=tuple(v*(0.45+0.55*sm(0.03,0.16,min(q,1-q))) for v in c); return (x-tz*r*math.cos(a),y+r*math.sin(a),0.017+z+tx*r*math.cos(a)),c,0.36
        if fine: return [rings(260,20,at)]
        return [rings(N*3,5,lambda t,a:at(min(1,(math.floor(t*N*3+0.01)//3+(0.0,0.22,0.78)[int(t*N*3+0.01)%3])/N) if t<0.999 else 1.0,a))]
    if k=='pie':   # a raised pie: a pinched rim, a browned lid with a hole for the steam and leaves of paste round it
        A=[(0,0.0,0.0),(0.02,0.100,0.0),(0.10,0.106,0.006),(0.42,0.117,0.054),(0.47,0.128,0.056),(0.53,0.129,0.067),(0.58,0.119,0.0705),(0.63,0.111,0.064),(0.72,0.095,0.070),(0.90,0.040,0.080),(0.955,0.013,0.0815),(0.965,0.010,0.068),(1,0.0005,0.066)]; T=[q[0] for q in A]; R=[q[1] for q in A]; Z=[q[2] for q in A]
        def at(t,a):
            r=float(np.interp(t,T,R)); z=float(np.interp(t,T,Z)); w=sm(0.42,0.50,t)*(1-sm(0.58,0.66,t)); r+=w*0.0050*math.sin(a*30)*F(1,0); z+=w*0.0022*math.cos(a*30)*F(1,0); x=r*math.cos(a); y=r*math.sin(a); g=n3(x*16,y*16,z*16); c=mixc((0.60,0.33,0.105),(0.38,0.155,0.040),min(1,max(0,0.42+0.9*g)))
            if fine and 0.68<t<0.93:
                s=(a*5/(2*math.pi))%1-0.5; p=(r-0.024)/0.066; b=0.27*math.sin(math.pi*min(1,max(0,p)))**0.7
                if abs(s)<b: z+=0.0042*(1-(abs(s)/b)**4); c=mixc(c,(0.66,0.40,0.14),0.6); c=mixc(c,(0.24,0.09,0.025),0.75*max(0,1-abs(abs(s)/b-0.94)*12)+0.45*max(0,1-abs(s)*34))
            c=mixc(c,(0.22,0.075,0.020),0.65*w*(0.5+0.5*math.sin(a*30))); c=mixc(c,(0.03,0.012,0.006),sm(0.955,0.97,t)); c=mixc(c,(0.30,0.13,0.04),0.5*(1-sm(0.02,0.2,t))); return (x,y,z),c,0.12
        if fine: return [rings(240,220,at)]
        K=[0,0.02,0.42,0.53,0.63,0.90,0.965]; return [rings(6,16,lambda t,a:at(K[int(t*6+0.01)],a))]
    if k=='cheese':   # a wheel with a wedge cut out of it, the cut toward you
        G=math.radians(27); R0=0.15; H=0.092; A=[(0,0,0),(0.30,0.90,0),(0.36,0.975,0.05),(0.42,1.0,0.16),(0.58,1.0,0.84),(0.64,0.975,0.95),(0.70,0.90,1),(1,0,1)]
        mm,nn=F(70,7),F(120,12); v=[];c=[];f=[]; P=np.array(A)
        for i in range(mm+1):
            t=A[i][0] if not fine else i/mm; r=float(np.interp(t,P[:,0],P[:,1]))*R0; z=float(np.interp(t,P[:,0],P[:,2]))*H
            for j in range(nn+1):
                a=-math.pi/2+G+(2*math.pi-2*G)*j/nn; x=r*math.cos(a); y=r*math.sin(a); g=n3(x*14,y*14,z*14); q=mixc((0.47,0.245,0.055),(0.30,0.135,0.030),0.5+0.9*g); q=tuple(u*(0.93+0.07*math.sin(x*700)*math.sin(y*700+z*700)) for u in q); v.append((x,y,z+0.0015*g*(1 if fine else 0))); c.append(q)
        for i in range(mm):
            for j in range(nn): p=i*(nn+1)+j; f.append((p,p+1,p+nn+2,p+nn+1))
        P2=[(v,f,c,[0.18]*len(v))]
        for s in (0,1):   # the cut faces: a pale paste, a few eyes, darker toward the rind
            a=-math.pi/2+(G if s==0 else -G); nx,nz=F((60,40),(1,1)); v=[];c=[];f=[]
            for i in range(nx+1):
                for j in range(nz+1):
                    r=R0*0.985*i/nx; z=H*(0.012+0.976*j/nz); e=min(1-i/nx,j/nz,1-j/nz)*3; q=mixc((0.52,0.33,0.10),(0.80,0.62,0.29),sm(0.0,0.35,e)); h=n3(r*60+s*9,z*60,s*5,1.0,1); q=mixc(q,(0.42,0.26,0.09),0.8*sm(0.46,0.54,h)); v.append((r*math.cos(a),r*math.sin(a),z)); c.append(tuple(u*(0.96+0.08*n3(r*90,z*90,s)) for u in q))
            for i in range(nx):
                for j in range(nz): p=i*(nz+1)+j; t=(p,p+nz+1,p+nz+2,p+1); f.append(t if s==0 else t[::-1])
            P2.append((v,f,c,None))
        return P2
    if k=='boots':   # a pair: sole, foot, creased ankle, a turned-down top one can see into; toes toward you (-y)
        back=[(0,0.070),(0.045,0.074),(0.10,0.059),(0.15,0.060),(0.27,0.067)]; front=[(0,-0.176),(0.022,-0.180),(0.040,-0.166),(0.055,-0.133),(0.070,-0.098),(0.088,-0.071),(0.110,-0.057),(0.15,-0.056),(0.27,-0.068)]; wide=[(0,0.040),(0.025,0.044),(0.055,0.040),(0.09,0.036),(0.13,0.038),(0.27,0.053)]; P=[]
        for s in (1,-1):
            def at(t,a,s=s):
                inn=t>0.93; z=0.27*min(1,t/0.93)**(1.25)-(0.07*(t-0.93)/0.07 if inn else 0); zz=min(0.27,z) if not inn else 0.27; yb,yf,w=lay(back,zz),lay(front,zz),lay(wide,zz); so=z<0.011 and not inn; k=1.045 if so else 1.0; cu=sm(0.226,0.231,z)*(0 if inn else 1); k+=0.075*cu
                if inn: k=0.90
                ca,sa=math.cos(a),math.sin(a); cy=(yb+yf)/2; y=cy+(yb-yf)/2*k*sa; x=w*k*ca*(1-0.17*math.exp(-((y+0.012)/0.042)**2)*(1-sm(0.03,0.06,z)))*(1+0.10*sm(0,-0.12,y)*0+0.12*math.exp(-((y+0.105)/0.045)**2)*(1-sm(0.03,0.06,z))); an=math.exp(-((z-0.115)/0.035)**2)*(0 if inn else 1); g=n3(x*18,y*18,z*18+s)
                if fine: e=0.0026*an*math.sin(z*300+3*g+2*sa); x+=e*ca; y+=e*sa; x+=0.002*g*ca; y+=0.002*g*sa
                c=mixc((0.125,0.050,0.020),(0.075,0.030,0.013),0.5+g); c=mixc(c,(0.25,0.13,0.065),0.55*sm(-0.13,-0.18,y)*sm(0.1,0.5,0.4+g)); c=mixc(c,(0.19,0.092,0.042),0.7*cu)
                if so: c=(0.030,0.018,0.011)
                if inn: c=(0.020,0.012,0.008)
                ro=0.10*s; X=x*math.cos(ro)-y*math.sin(ro)+s*0.062; Y=x*math.sin(ro)+y*math.cos(ro)+(0.018 if s<0 else 0); return (X,Y,max(0,z)),c,0.10
            if fine: P.append(rings(130,90,at))
            else: K=[0,0.075,0.26,0.36,0.47,0.62,0.80,0.93,1.0]; P.append(rings(8,10,lambda t,a,at=at:at(K[int(t*8+0.01)],a)))
        return P
    if k=='shoe':   # a horseshoe laid flat, its heels toward you
        def at(t,a):
            th=math.radians(-58+296*t); q=int(a/(math.pi/2)+0.01)%4 if not fine else None; ca,sa=math.cos(a),math.sin(a); m=max(abs(ca),abs(sa)); bx,bz=ca/m,sa/m; w=0.0115-0.003*abs(t*2-1)**3; r=0.058+w*bx; z=0.0045+0.0045*bz; x=r*math.cos(th); y=r*1.10*math.sin(th)-0.008
            g=n3(x*45,y*45,z*45); c=mixc((0.055,0.049,0.046),(0.17,0.070,0.030),sm(0.05,0.5,g)); c=mixc(c,(0.26,0.25,0.24),0.7*sm(0.75,1.0,abs(bx))*sm(-0.2,0.3,g)); me=0.75
            if bz>0.5:
                e=min(abs(t-u) for u in (0.16,0.25,0.34,0.66,0.75,0.84)); 
                if abs(bx-0.1)<0.42 and e<0.012: c=(0.006,0.005,0.005); me=0.0
                elif abs(bx-0.1)<0.28 and 0.10<t<0.90 and abs(t-0.5)>0.10: c=tuple(u*0.55 for u in c)
            return (x,y,z),c,me
        if fine: return [rings(200,48,at)]
        return [rings(12,4,lambda t,a:at(t,a+math.pi/4))]
    if k=='anvil':   # its face worn bright, a horn at -x, a heel at +x
        def box8(z,hx,hy,b,cx=0): return [(cx+qx*(hx-(b if e==ex else 0)),qy*(hy-(b if e!=ex else 0)),z) for qx,qy,ex in ((1,1,0),(-1,1,1),(-1,-1,0),(1,-1,1)) for e in (0,1)]
        A=[(0,0.150,0.105,0.012),(0.040,0.150,0.105,0.014),(0.058,0.112,0.076,0.016),(0.100,0.082,0.052,0.016),(0.150,0.084,0.050,0.014),(0.186,0.128,0.055,0.010),(0.205,0.165,0.058,0.006),(0.256,0.165,0.058,0.004)]
        def paint(p):
            x,y,z=p; g=n3(x*16,y*16,z*16); c=mixc((0.040,0.037,0.036),(0.105,0.052,0.028),sm(0.05,0.55,g)); top=sm(0.2535,0.2555,z); c=mixc(c,(0.33,0.32,0.30),top*sm(-0.75,0.1,g+0.3)); c=mixc(c,(0.22,0.21,0.20),0.5*sm(0.050,0.057,abs(y))*sm(0.2,0.25,z))
            if top>0.5 and abs(x-0.125)<0.013 and abs(y)<0.013: c=(0.004,0.004,0.004)
            return c
        def fill(R,nn,mm):   # rings cut finer, both ways
            if nn==1 and mm==1: return R
            o=[]
            for i in range(len(R)-1):
                for e in range(mm):
                    u=e/mm; a=[tuple(p+(q-p)*u for p,q in zip(P,Q)) for P,Q in zip(R[i],R[i+1])]; o.append([tuple(a[j][w]+(a[(j+1)%len(a)][w]-a[j][w])*h/nn for w in range(3)) for j in range(len(a)) for h in range(nn)])
            a=R[-1]; o.append([tuple(a[j][w]+(a[(j+1)%len(a)][w]-a[j][w])*h/nn for w in range(3)) for j in range(len(a)) for h in range(nn)]); return o
        def lid(r,nn):   # the face, cut finer from its edge to its middle
            cx=sum(p[0] for p in r)/len(r); cy=sum(p[1] for p in r)/len(r); return [[(cx+(x-cx)*(1-e/nn),cy+(y-cy)*(1-e/nn),z) for x,y,z in r] for e in range(1,nn)]
        R=fill([box8(z,hx,hy,b) for z,hx,hy,b in A],F(12,1),F(9,1)); R+=lid(R[-1],F(40,1)) if fine else []
        S=[[( -0.165-0.225*u,(0.056*(1-u)**0.62+0.003)*math.cos(j/F(40,6)*2*math.pi),0.2535-(0.030*(1-u)**0.7+0.003)*(1-math.sin(j/F(40,6)*2*math.pi))) for j in range(F(40,6))] for u in ([i/50 for i in range(51)] if fine else (0,0.35,0.72,1.0))]
        h8=lambda x,s:[(x,y,z) for y,z in ((0.05*s,0.212),(0.05*s,0.250),(0.046*s,0.2545),(-0.046*s,0.2545),(-0.05*s,0.250),(-0.05*s,0.212))]; E=fill([h8(0.165,1),h8(0.235,1)],F(10,1),F(24,1)); O=[]
        for r in (R,S,E): v=[p for q in r for p in q]; O.append((v,skin(r),[paint(p) for p in v],[0.85]*len(v)))
        return O
    if k=='tapers':   # tallow candles tied in a bundle, standing
        P=[]; L=0.24
        for i,(x,y) in enumerate([(0,0)]+[(0.0232*math.cos(j*math.pi/3+0.2),0.0232*math.sin(j*math.pi/3+0.2)) for j in range(6)]):
            l=L*(1+0.05*math.sin(i*2.3))
            def at(t,a,x=x,y=y,l=l,i=i):
                u=t/0.90; wick=t>0.90; r=(0.0112*(1+0.05*n3(i*3,t*9,a*0.3)) if u<0.965 else 0.0112*max(0.15,1-((u-0.965)/0.035)**2)**0.5) if not wick else 0.0013; z=l*min(1,u)+(0.016*(t-0.90)/0.10 if wick else 0); c=mixc((0.80,0.69,0.44),(0.62,0.48,0.25),0.4*(1-sm(0,0.25,u))+0.3*n3(x*80,z*30,i)); c=(0.10,0.075,0.05) if wick else c; return (x+r*math.cos(a),y+r*math.sin(a),z),c,0.12
            P.append(rings(F(80,1),F(24,6),at if fine else (lambda t,a,x=x,y=y,l=l:((x+0.0112*math.cos(a),y+0.0112*math.sin(a),l*t),(1,1,1),0))))
        for w in range(F(3,0)): P.append(rings(50,8,lambda t,a,w=w:(((0.0352+0.0024*math.cos(a))*math.cos(t*2*math.pi)*(1+0.03*math.cos(t*12*math.pi)),(0.0352+0.0024*math.cos(a))*math.sin(t*2*math.pi)*(1+0.03*math.cos(t*12*math.pi)),0.112+w*0.0046+0.0024*math.sin(a)),(0.26,0.17,0.085),0.0),False))
        return P
    if k=='cabbage':   # leaf over leaf, each with its pale ribs and a turned edge
        D=[]; q=np.random.default_rng(5)
        for i in range(15): el=[1.45,1.15,1.05,0.95,0.75,0.65,0.6,0.5,0.35,0.3,0.25,0.15,0.05,0.0,-0.05][i]; az=i*2.4; D.append((np.array((math.cos(el)*math.cos(az),math.cos(el)*math.sin(az),math.sin(el))),0.86-0.0*i,q.random()))
        def at(t,a):
            th=t*math.pi; d=np.array((math.sin(th)*math.cos(a),math.sin(th)*math.sin(a),-math.cos(th))); best=0.074 if fine else 0.0895; c=(0.32,0.44,0.15)
            for i,(e,wd,s) in enumerate(D):
                u=np.cross((0,0,1.0),e); u/=max(1e-6,np.linalg.norm(u)); up=np.cross(e,u); p=float(d@e); X=float(d@u); Y=float(d@up)
                if p<0.1: continue
                ed=math.hypot(X,Y)/(wd*(1+0.07*math.sin(math.atan2(Y,X)*9+i)))
                if ed>1: continue
                r=0.076+0.0011*i+0.0095*ed**7+0.0022*math.exp(-(X/0.045)**2) if fine else 0.0895   # (the slim one smooth: its leaves are in the picture)
                if r>best:
                    rib=math.exp(-(X/0.035)**2); v=abs(math.sin((abs(X)*1.0+(Y+0.9)*0.75)*17)); ve=max(0,1-v*7)*(1-ed)*0.7; best=r; g=(0.30+0.03*s,0.44+0.03*s,0.145) if i>6 else (0.47+0.04*s,0.58,0.23); c=mixc(g,(0.70,0.76,0.48),0.75*min(1,max(rib,ve*0.8))); c=mixc(c,(0.13,0.21,0.06),0.5*sm(0.88,0.995,ed))
            p=d*best; return (float(p[0]),float(p[1]),float(max(0,p[2]*0.90+0.060))),c,0.06
        return [rings(F(190,8),F(220,12),at)]
    raise Exception(k)
def sold(k):   # the fine one, painted: the sack in sackcloth, cloth goods woven, the rest in their own colours
    O=[]; m=bpy.data.materials.new('paint'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; a=n.new('ShaderNodeVertexColor'); a.layer_name='Col'; g=n.new('ShaderNodeAttribute'); g.attribute_name='shine'; l.new(a.outputs['Color'],b.inputs['Base Color']); l.new(g.outputs['Fac'],b.inputs['Metallic'])
    cloth=dict(sack=lambda:material('hess',T('hessian_diff.jpg'),T('hessian_disp.jpg'),(3.2,3.2,3.2),(1.5,1.45,1.35),0.5),bolt=lambda:material('wool',T('cloth.jpg'),T('clothh.png'),(3.4,3.4,3.4),(1.15,1.12,1.08),0.6),fold=lambda:material('wool',T('cloth.jpg'),T('clothh.png'),(3.4,3.4,3.4),(1.15,1.12,1.08),0.6)).get(k)
    cloth=cloth() if cloth else None
    for i,q in enumerate(goods(k,True)):
        v,f,c,me=q[:4]; o=mesh('g%d'%i,v,f,cloth if cloth and not(k=='sack' and i) else m); d=o.data; ca=d.color_attributes.new('Col','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',[x for u in c for x in (*u,1.0)]); s=d.attributes.new('shine','FLOAT','POINT'); s.data.foreach_set('value',[float(x) for x in me] if me else [0.0]*len(v))
        only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
        if len(q)>4: z=o.modifiers.new('t','SOLIDIFY'); z.thickness=q[4]; z.offset=0; bpy.ops.object.modifier_apply(modifier='t')
        O.append((o,1 if k in('bolt','fold') or (k=='sack' and i==0) else 0))
    return O
def slimmed(k):   # the slim one of the same making
    v=[];f=[]
    for q in goods(k,False): o=len(v); v+=q[0]; f+=[tuple(o+i for i in p) for p in q[1]]
    return v,f
# ---- one thing: its fine shape, its slim one, the pictures of the first laid on the second
def rewire(m,what):   # what the material shows: its colour or its shine
    n=m.node_tree.nodes; l=m.node_tree.links; b=next((x for x in n if x.type=='BSDF_PRINCIPLED'),None); o=next(x for x in n if x.type=='OUTPUT_MATERIAL'); e=n.new('ShaderNodeEmission'); s=b.inputs['Base Color' if what=='col' else 'Metallic']
    if s.is_linked: l.new(s.links[0].from_socket,e.inputs['Color'])
    else: v=s.default_value; e.inputs['Color'].default_value=(v[0],v[1],v[2],1) if what=='col' else (v,v,v,1)
    old=o.inputs['Surface'].links[0].from_socket; l.new(e.outputs['Emission'],o.inputs['Surface']); return lambda:l.new(old,o.inputs['Surface'])
def one(name,I):
    wipe(); kinds=None
    if 'made' in I:
        P=sold(I['made']) if I.get('low') else made(I['made']); obs=[o for o,k in P]; kinds=[]
        for o,k in P:
            a=o.data.attributes.new('kind','INT','FACE'); a.data.foreach_set('value',[k]*len(o.data.polygons))
    elif 'tool' in I:
        P=tool(I['tool'],True); obs=[o for o,k in P]
        for o,k in P: a=o.data.attributes.new('kind','INT','FACE'); a.data.foreach_set('value',[k]*len(o.data.polygons))
    elif 'obj' in I:
        d=os.path.join(SRC,'..','acg',I['obj'],'x'); f=I['obj']+'_SQ-1K-JPG'; bpy.ops.wm.obj_import(filepath=os.path.join(d,f+'.obj'),use_split_objects=False); o=next(o for o in bpy.data.objects if o.type=='MESH'); only(o); k=I['long']/max(o.dimensions); o.scale=[a*k for a in o.scale]; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        m=bpy.data.materials.new('scan'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; i=n.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(os.path.join(d,f+'_Color.jpg')); j=n.new('ShaderNodeTexImage'); j.image=bpy.data.images.load(os.path.join(d,f+'_NormalGL.jpg')); j.image.colorspace_settings.name='Non-Color'; q=n.new('ShaderNodeNormalMap'); l.new(i.outputs['Color'],b.inputs['Base Color']); l.new(j.outputs['Color'],q.inputs['Color']); l.new(q.outputs['Normal'],b.inputs['Normal']); o.data.materials.clear(); o.data.materials.append(m); obs=[o]
        a=o.data.attributes.new('kind','INT','FACE'); a.data.foreach_set('value',[0]*len(o.data.polygons))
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
    if I.get('turned') or I.get('tub') or I.get('low') or 'tool' in I:
        v,f=toolslim(I['tool']) if 'tool' in I else slimmed(I['made']) if I.get('low') else turned(hi,P,I['turned'],name in('goblet','bowl','fpot'),I.get('cut',1.0),I.get('rings'),I.get('ray')) if I.get('turned') else tub(P); bpy.data.objects.remove(lo); d=bpy.data.meshes.new('lo'); d.from_pydata(v,[],f); d.update(); lo=bpy.data.objects.new('lo',d); bpy.context.scene.collection.objects.link(lo); only(lo); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    elif I.get('flat'):
        only(lo); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=2e-5); bpy.ops.mesh.dissolve_limited(angle_limit=math.radians(1.5)); bpy.ops.object.mode_set(mode='OBJECT'); print(name,'flat',tris(lo)); slim(lo,I['t'])
    else: slim(lo,I['t'])
    if I.get('sharp'):   # (a blade: its two sides truly flat and each face with its own slope: slivers of no width would pull their neighbours' slopes round)
        mid=float((mn[0]+mx[0])/2)
        only(hi); bpy.ops.mesh.customdata_custom_splitnormals_clear(); bpy.ops.object.shade_flat()   # (the model's own slopes run in a fan over its flat blade)
        for v in lo.data.vertices:
            if abs(v.co.x-mid)<0.004: v.co.x=mid+math.copysign(0.0012,v.co.x-mid)
    only(lo)
    if I.get('sharp'): bpy.ops.mesh.customdata_custom_splitnormals_clear()   # (a scan carries its own slopes, and they outlive every reshaping)
    bpy.ops.object.shade_flat() if I.get('sharp') else bpy.ops.object.shade_smooth_by_angle(angle=math.radians(I.get('smooth',24 if I.get('flat') else 42))); lo.data.uv_layers.new(name='uv')
    w,h=I['s']; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=3.0/min(w,h),area_weight=0.0,correct_aspect=False,scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin_method='FRACTION',margin=3.0/min(w,h),rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
    bm=bpy.data.materials.new('bake'); bm.use_nodes=True; lo.data.materials.append(bm); node=bm.node_tree.nodes.new('ShaderNodeTexImage'); bm.node_tree.nodes.active=node
    far=I.get('reach') or ((0.03,0.07) if I.get('turned') or I.get('tub') else (0.012,0.03))
    def bake(kind,samples,**k):
        im=bpy.data.images.new('b',w,h,float_buffer=True); im.colorspace_settings.name='Non-Color' if kind!='EMIT' else 'Linear Rec.709'; node.image=im; bpy.context.scene.cycles.samples=samples; only(hi,lo); bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=size*far[0],max_ray_distance=size*far[1],margin=6,**k); a=np.array(im.pixels[:]).reshape(h,w,4)[::-1]; return a
    back=[rewire(m,'col') for m in hi.data.materials]; col=bake('EMIT',4)[...,:3]; [b() for b in back]
    back=[rewire(m,'met') for m in hi.data.materials]; met=bake('EMIT',4)[...,0]; [b() for b in back]
    nor=bake('NORMAL',4,normal_space='TANGENT')[...,:3]
    if not I.get('bare') and name not in('lantern','hanging','goblet','bowl','plate','pillow','rug','candle','onion','apple'): bpy.ops.mesh.primitive_plane_add(size=6,location=(0,0,float(mn[2])-0.002)); fl=bpy.context.object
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
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tools.py')).read())
def toolslim(k):   # the slim one of the same making
    v=[];f=[]
    for o,_ in tool(k,False): b=len(v); v+=[tuple(c.co) for c in o.data.vertices]; f+=[tuple(b+i for i in p.vertices) for p in o.data.polygons]; bpy.data.objects.remove(o)
    return v,f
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
    if WAS: was=json.load(open(os.path.join(WAS,'furn.json')))['items']; wt=json.load(open(os.path.join(WAS,'tiles.json'))); wc=np.array(Image.open(os.path.join(WAS,'furn.png')).convert('RGB')); wn=np.array(Image.open(next(p for p in (os.path.join(WAS,'furnn.png'),os.path.join(WAS,'furnn.jpg')) if os.path.exists(p))).convert('RGB')); wb=open(os.path.join(WAS,'furn.bin'),'rb').read()
    for k,I in ITEMS.items():
        if ONLY and k not in ONLY:
            if not WAS or k not in was: continue
            a,b,w,h=wt[k]; x,y,_,_=at[k]; q=was[k]; used=max(used,y+h); C[y:y+h,x:x+w]=wc[b:b+h,a:a+w]; N2[y//2:(y+h)//2,x//2:(x+w)//2]=wn[b//2:(b+h)//2,a//2:(a+w)//2]; rec=np.frombuffer(wb,dtype=[('p','<u2',3),('k','<u2'),('n','i1',4),('u','<u2',2)],count=q['n'],offset=q['o']).copy(); u=rec['u'].astype(np.float64)/65535; u[:,1]*=json.load(open(os.path.join(WAS,'furn.json')))['full']/H; u[:,0]+=(x-a)/W; u[:,1]+=(y-b)/H; rec['u']=np.round(np.clip(u,0,1)*65535).astype(np.uint16)
            while len(B)%4: B.append(0)
            if 'made' in I and I.get('kind')==1: rec['k'][:]=1   # (all of it cloth: the game dyes it)
            o=len(B); B+=rec.tobytes(); o2=len(B); B+=wb[q['i']:q['i']+q['c']*2]; J[k]=dict(q,o=o,i=o2); continue
        r=painted(k,I) if 'paint' in I else one(k,I); x,y,w,h=at[k]; ao=np.clip(r['ao'],0,1)[...,None]; ao=0.42+0.58*ao**1.1
        C[y:y+h,x:x+w]=(srgb(r['col']*ao)*255+0.5).astype(np.uint8); n=r['nor']; N[y:y+h,x:x+w,0]=np.clip(n[...,0]*255+0.5,0,255); N[y:y+h,x:x+w,1]=np.clip(n[...,1]*255+0.5,0,255); N[y:y+h,x:x+w,2]=np.clip(r['met']*255,0,255); used=max(used,y+h)
        V,ix=r['shape']; mn=V[:,:3].min(0); mx=V[:,:3].max(0); sz=np.maximum(mx-mn,1e-4); q=np.round((V[:,:3]-mn)/sz*65535).astype(np.uint16); nn=V[:,3:6]/np.maximum(np.linalg.norm(V[:,3:6],axis=1,keepdims=True),1e-6); uv=np.stack([(x+V[:,6]*w)/W,(y+V[:,7]*h)/H],1)
        rec=np.zeros(len(V),dtype=[('p','<u2',3),('k','<u2'),('n','i1',4),('u','<u2',2)]); rec['p']=q; rec['k']=1 if 'made' in I and I.get('kind')==1 else V[:,8].astype(np.uint16); rec['n'][:,:3]=np.round(nn*127).astype(np.int8); rec['u']=np.round(np.clip(uv,0,1)*65535).astype(np.uint16)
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
    Image.fromarray((D+0.5).astype(np.uint8)).save(os.path.join(OUT,'furn.webp'),quality=86,method=6); Image.fromarray(N2[:H2//2]).save(os.path.join(OUT,'furnn.png')); Image.fromarray(N2[:H2//2]).save(os.path.join(OUT,'furnn.jpg'),quality=88,subsampling=0); open(os.path.join(OUT,'furn.bin'),'wb').write(B); json.dump(dict(w=W,h=H2,full=H,items=J),open(os.path.join(OUT,'furn.json'),'w'),separators=(',',':')); print('sheet',W,H2,'shapes',len(B))
main()
