# The far people's own picture (edits154): each part of a body's far shape (shapes.mjs) unwrapped, and painted from the same part of
# the body as made, in its usual colours and in the other colourway: crowd.webp, two squares of 512 side by side (two layers of
# the people's pictures in the game), and crowd.json, the shapes: for each body and level its error in metres, its corners (the
# body's own corner, the part, the place on the picture, which way it looks), its triangles, and where each colourway's picture lies.
# python -I bake.py <shapes.json> <out folder>
import bpy,sys,os,json,base64,struct,math
import numpy as np
from PIL import Image
from mathutils import Vector
SRC,OUT=sys.argv[-2:]; os.makedirs(OUT,exist_ok=True); J=json.load(open(SRC)); TMP=os.path.join(OUT,'tmp'); os.makedirs(TMP,exist_ok=True)
CELL=[256,128]; W,H=1024,512
# where each picture lies on the sheet (two squares of 512, side by side: two layers in the game)
PLACE={('peasant_m',0,0):(0,0),('peasant_m',0,1):(256,0),('peasant_f',0,0):(0,256),('peasant_f',0,1):(256,256),('soldier_m',0,0):(512,0),
  ('peasant_m',1,0):(768,0),('peasant_m',1,1):(896,0),('peasant_f',1,0):(768,128),('peasant_f',1,1):(896,128),('soldier_m',1,0):(512,256)}
sheet=np.zeros((H,W,3),np.uint8); sheet[:]=(90,74,54); info={}
def wipe():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.use_denoising=False; s.cycles.samples=8; s.render.bake.margin=5; s.render.bake.margin_type='EXTEND'
def only(*o):
    bpy.ops.object.select_all(action='DESELECT')
    for x in o: x.select_set(True)
    bpy.context.view_layer.objects.active=o[-1]
def pic(url,name):
    p=os.path.join(TMP,name+'.jpg'); open(p,'wb').write(base64.b64decode(url.split(',')[1])); im=bpy.data.images.load(p); im.colorspace_settings.name='Non-Color'; return im
def paint(name,img):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); o=n.new('ShaderNodeOutputMaterial'); e=n.new('ShaderNodeEmission'); t=n.new('ShaderNodeTexImage'); t.image=img; t.extension='EXTEND'; m.node_tree.links.new(t.outputs[0],e.inputs[0]); m.node_tree.links.new(e.outputs[0],o.inputs[0]); return m
def obj(name,P,F,UV=None,mat=None):
    ids=sorted({i for f in F for i in f}); at={v:i for i,v in enumerate(ids)}; me=bpy.data.meshes.new(name); me.from_pydata([tuple(P[i]) for i in ids],[],[tuple(at[i] for i in f) for f in F]); 
    if UV is not None:
        l=me.uv_layers.new(name='uv'); 
        for p in me.polygons:
            for q in p.loop_indices: u=UV[ids[me.loops[q].vertex_index]]; l.data[q].uv=(u[0],1-u[1])
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if mat: me.materials.append(mat)
    for p in me.polygons: p.use_smooth=True
    return o,ids
for k,B in J.items():
    P=np.array(B['pos'],np.float32).reshape(-1,3); N=np.array(B['nrm'],np.float32).reshape(-1,3); UV=np.array(B['uv'],np.float32).reshape(-1,2); info[k]=[]
    for lv,L in enumerate(B['low']):
        C=CELL[lv]; wipe(); lows=[]
        for g,ix in enumerate(L['g']):
            if not ix: continue
            F=np.array(ix).reshape(-1,3); o,ids=obj('low%d'%g,P,F.tolist()); o['part']=g; lows.append((o,ids,g))
        # unwrapped together, so they share the square by their size
        only(*[o for o,_,_ in lows]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.uv.smart_project(angle_limit=math.radians(70),island_margin=0.0,area_weight=0.3); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin_method='FRACTION',margin=(3.0 if lv==0 else 2.0)/C,rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
        imgs={}
        for look in (0,1):
            if look and not any(B['alt']): continue
            im=bpy.data.images.new('b',C,C,float_buffer=True); im.colorspace_settings.name='Non-Color'; first=True
            for o,ids,g in lows:
                url=(B['alt'][g] if look and B['alt'][g] else B['tex'][g]); hf=np.array(B['high'][g]).reshape(-1,3)
                hi,_=obj('hi%d_%d'%(g,look),P,hf.tolist(),UV,paint('p%d_%d'%(g,look),pic(url,'%s_%d_%d'%(k,g,look))))
                bm=bpy.data.materials.new('bake'); bm.use_nodes=True; o.data.materials.clear(); o.data.materials.append(bm); nd=bm.node_tree.nodes.new('ShaderNodeTexImage'); nd.image=im; bm.node_tree.nodes.active=nd
                only(hi,o); bpy.ops.object.bake(type='EMIT',use_selected_to_active=True,cage_extrusion=0.03,max_ray_distance=0.09,margin=0,use_clear=first,target='IMAGE_TEXTURES'); first=False
                bpy.data.objects.remove(hi)
            a=np.array(im.pixels[:],np.float32).reshape(C,C,4); imgs[look]=a
        # the corners: one for each place, part and spot on the picture, with the body's own corner it stands for
        V=[]; X=[]; seen={}
        for o,ids,g in lows:
            me=o.data; uvl=me.uv_layers.active.data; pool=np.array(ids); PP=P[pool]; NN=N[pool]
            for p in me.polygons:
                fn=np.array(p.normal)
                for q in p.loop_indices:
                    v=np.array(me.vertices[me.loops[q].vertex_index].co,np.float32); u=uvl[q].uv; d=((PP-v)**2).sum(1); c=np.where(d<=d.min()+1e-9)[0]; i=int(pool[c[np.argmax(NN[c]@fn)]])
                    key=(i,g,round(u.x*4096),round(u.y*4096))
                    if key not in seen: seen[key]=len(V); V.append((i,g,u.x,u.y))
                    X.append(seen[key])
        cov=float((imgs[0][...,3]>0.5).mean()); NR=[L['n'][v[1]][str(v[0])] for v in V]
        for look,a in imgs.items():
            m=a[...,3]>0.5; rgb=a[...,:3].copy(); 
            # every dot with no shape on it takes its nearest painted one's colour
            from scipy.ndimage import distance_transform_edt as edt
            ij=edt(~m,return_distances=False,return_indices=True); rgb=rgb[ij[0],ij[1]]; x,y=PLACE[(k,lv,look)]; sheet[y:y+C,x:x+C]=np.clip(rgb[::-1]*255+0.5,0,255).astype(np.uint8)
        info[k].append(dict(e=round(L['e'],4),t=len(X)//3,v=V,x=X,m=NR,at=[PLACE[(k,lv,l)] for l in sorted(imgs)],cell=C)); print(k,lv,'corners',len(V),'triangles',len(X)//3,'covered',round(cov,2),flush=True)
def b(a,t): return base64.b64encode(np.asarray(a,t).tobytes()).decode()
out={}
for k,I in info.items():
    out[k]=[]
    for L in I:
        V=L['v']; x0,y0=L['at'][0]; C=L['cell']; lay=x0//512   # the place on the picture, of its layer's square, in 1/65535ths, from its top
        out[k].append(dict(e=L['e'],n=len(V),v=b([v[0] for v in V],'<u2'),p=b([v[1] for v in V],'u1'),m=b([round(c*127) for q in L['m'] for c in q],'i1'),u=b([c for v in V for c in ((x0%512+v[2]*C)/512*65535,(y0+(1-v[3])*C)/512*65535)],'<u2'),x=b(L['x'],'<u2'),l=lay,a=([(L['at'][1][0]%512-x0%512)/512,(L['at'][1][1]-y0)/512,L['at'][1][0]//512] if len(L['at'])>1 else None)))
Image.fromarray(sheet).save(os.path.join(OUT,'crowd.png')); Image.fromarray(sheet).save(os.path.join(OUT,'crowd.webp'),quality=90,method=6)
json.dump(out,open(os.path.join(OUT,'crowd.json'),'w'),separators=(',',':')); print(os.path.getsize(os.path.join(OUT,'crowd.webp')),os.path.getsize(os.path.join(OUT,'crowd.json')))
