# The rare finds (edits189): twelve scanned works from Poly Haven (CC0), each slimmed to one or a few thousand triangles, its carving kept in a
# picture of slopes and its soft shade in its colours, all on a sheet of their own. Baked with furniture.py's own tools (read here without its last line).
# Run: <python with bpy, numpy, pillow> -I art-tools/finds.py <folder of models: name/name.gltf> - <out> [name,name…|all] [<an earlier out>]
# Out: finds.webp (colours), findsn.jpg (slopes in r and g, b: metal), finds.bin (shapes, 16 bytes a corner), finds.json (what is where)
import os
_f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'furniture.py'); _t=open(_f,encoding='utf8').read().rstrip()
assert _t.endswith('\nmain()'); exec(compile(_t[:-len('main()')],_f,'exec'))
W,H=2048,2048
# back: a picture on a wall, the faces behind it left away. bare: no floor under it while its shade is worked out
ITEMS=dict(
 king=dict(m='gothic_statue',t=5200,s=(1024,1024)),
 whale=dict(m='bronze_whale_statue',t=1900,s=(512,512)),
 bust=dict(m='marble_bust_01',t=2600,s=(512,512)),
 lion=dict(m='lion_head',t=2600,s=(512,512)),
 steed=dict(m='horse_head',t=1900,s=(512,512)),
 bull=dict(m='bull_head',t=2200,s=(512,512)),
 vase=dict(m='antique_ceramic_vase_01',t=1300,s=(512,512)),
 estoc=dict(m='antique_estoc',t=1200,s=(1024,256),bare=True),
 mill=dict(m='fancy_picture_frame_01',t=460,s=(1024,512),bare=True,back=True),
 street=dict(m='fancy_picture_frame_02',t=2200,s=(1024,512),bare=True,back=True),
 horse=dict(m='horse_statue_01',t=2200,s=(512,256)),
 cat=dict(m='concrete_cat_statue',t=1300,s=(512,256)))
LIFT=dict(king=1.25,whale=1.5,lion=1.5,steed=1.45,bull=1.5,estoc=1.15)   # dark bronze, lifted: in a room it would be a black shape
NOW=[None]; _join=join
def join(obs,name):
    for q in obs:
        if q.data.shape_keys: only(q); q.shape_key_clear()   # (a model made to move: as it stands)
    o=_join(obs,name)
    if name=='hi' and ITEMS[NOW[0]].get('back'):
        import bmesh; b=bmesh.new(); b.from_mesh(o.data); y=max(v.co.y for v in b.verts); bmesh.ops.delete(b,geom=[f for f in b.faces if f.normal.y>0.85 and min(v.co.y for v in f.verts)>y-0.02],context='FACES'); b.to_mesh(o.data); b.free()
    return o
def main():
    os.makedirs(OUT,exist_ok=True); at=place(ITEMS); J={}; B=bytearray(); D=np.zeros((H,W,3),np.float32); N2=np.zeros((H//2,W//2,3),np.uint8); N2[...]=(128,128,0)
    for k,I in ITEMS.items():
        part=os.path.join(WAS or OUT,k+'.npz')
        if ONLY and k not in ONLY: z=np.load(part); r=dict(col=z['col'],nor=z['nor'],ao=z['ao'],met=z['met'],shape=(z['v'],z['ix']))
        else: NOW[0]=k; r=one(k,I); np.savez_compressed(os.path.join(OUT,k+'.npz'),col=r['col'],nor=r['nor'],ao=r['ao'],met=r['met'],v=r['shape'][0],ix=r['shape'][1])
        x,y,w,h=at[k]; ao=0.42+0.58*np.clip(r['ao'],0,1)[...,None]**1.1; c=srgb(r['col']*ao)*255; g=LIFT.get(k,1.0); D[y:y+h,x:x+w]=np.minimum(255,c*g/(1+(g-1)*(c/255)))
        n=np.zeros((h,w,3),np.uint8); n[...,0]=np.clip(r['nor'][...,0]*255+0.5,0,255); n[...,1]=np.clip(r['nor'][...,1]*255+0.5,0,255); n[...,2]=np.clip(r['met']*255,0,255); N2[y//2:(y+h)//2,x//2:(x+w)//2]=np.array(Image.fromarray(n).resize((w//2,h//2),Image.BOX))
        V,ix=r['shape']; mn=V[:,:3].min(0); mx=V[:,:3].max(0); sz=np.maximum(mx-mn,1e-4); nn=V[:,3:6]/np.maximum(np.linalg.norm(V[:,3:6],axis=1,keepdims=True),1e-6); uv=np.stack([(x+V[:,6]*w)/W,(y+V[:,7]*h)/H],1)
        rec=np.zeros(len(V),dtype=[('p','<u2',3),('k','<u2'),('n','i1',4),('u','<u2',2)]); rec['p']=np.round((V[:,:3]-mn)/sz*65535).astype(np.uint16); rec['n'][:,:3]=np.round(nn*127).astype(np.int8); rec['u']=np.round(np.clip(uv,0,1)*65535).astype(np.uint16)
        while len(B)%4: B.append(0)
        o=len(B); B+=rec.tobytes(); o2=len(B); B+=ix.astype('<u2').tobytes(); J[k]=dict(o=o,n=len(V),i=o2,c=len(ix),mn=[round(float(v),4) for v in mn],sz=[round(float(v),4) for v in sz]); print(k,len(ix)//3,'tris',len(V),'corners; size',J[k]['sz'],flush=True)
    Image.fromarray((D+0.5).astype(np.uint8)).save(os.path.join(OUT,'finds.webp'),quality=79,method=6); Image.fromarray(N2).save(os.path.join(OUT,'findsn.jpg'),quality=77,subsampling=0); open(os.path.join(OUT,'finds.bin'),'wb').write(B); json.dump(dict(w=W,h=H,items=J),open(os.path.join(OUT,'finds.json'),'w'),separators=(',',':')); print('sheet',W,H,'shapes',len(B))
main()
