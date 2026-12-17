# real plants for the game: Quaternius' Ultimate Stylized Nature (CC0) -> light, instanced shapes with three levels of detail
import bpy,numpy as np,json,base64,math,sys
S='/home/claude/art/usn/ultimate-stylized-nature/sources/FBX/'
rng=np.random.default_rng(7)
BARK={'NormalTree_Bark':10,'BirchTree_Bark':11,'PineTree_Bark':12,'PalmTree_Trunk':13,'MapleTree_Bark':14}
LEAF={'NormalTree_Leaves':0,'BirchTree_Leaves':0,'Bush_Leaves':0,'MapleTree_Leaves':1,'PineTree_Leaves':2,'PalmTree_Leaves':3,'Flowers':4}
def load(n):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=S+n+'.fbx'); bpy.context.view_layer.update()
    return [o for o in bpy.context.scene.objects if o.type=='MESH'][0]
def arrays(o,keep,ratio=None):
    # triangles of the chosen materials as corner arrays, y up
    import bmesh
    me=o.data.copy(); mats=[s.material.name if s.material else '-' for s in o.material_slots]
    ob=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(ob); ob.matrix_world=o.matrix_world.copy()
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm,geom=[f for f in bm.faces if mats[f.material_index] not in keep],context='FACES'); bm.to_mesh(me); bm.free()
    if ratio and ratio<1:
        if ratio<0.6 or True:
            bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.5); bm.to_mesh(me); bm.free()
        m=ob.modifiers.new('d','DECIMATE'); m.ratio=ratio; 
        me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    me.calc_loop_triangles(); M=np.eye(4); M[:3,:3]*=abs(o.scale[0]); R=np.eye(3)
    co=np.array([v.co[:] for v in me.vertices])@M[:3,:3].T+M[:3,3]; cn=np.array([n.vector[:] for n in me.corner_normals])@R.T
    uv=np.zeros((len(me.loops),2)); 
    if me.uv_layers: me.uv_layers[0].data.foreach_get('uv',u:=np.zeros(len(me.loops)*2)); uv=u.reshape(-1,2)
    T=np.array([t.loops[:] for t in me.loop_triangles]); V=np.array([t.vertices[:] for t in me.loop_triangles]); P=np.array([me.polygons[t.polygon_index].index for t in me.loop_triangles]); mi=np.array([mats[t.material_index] for t in me.loop_triangles])
    f=lambda a:a
    p=f(co[V]); n=f(cn[T]); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
    return dict(p=p,n=n,u=uv[T],m=mi,poly=P)
def cards(A):
    # the quads of a crown: [card][6 corners]
    k,c=np.unique(A['poly'],return_counts=True); assert (c==2).all(),c
    o=np.argsort(A['poly'],kind='stable'); sh=lambda a:a[o].reshape((len(k),6)+a.shape[2:])
    return dict(p=sh(A['p']),n=sh(A['n']),u=sh(A['u']))
def skyocc(pts,cen,rad,nd=14):
    # how much sky each point sees past the leaf cards
    i=np.arange(nd)+.5; y=i/nd; ph=i*2.399963; d=np.stack([np.sqrt(1-y*y)*np.cos(ph),y,np.sqrt(1-y*y)*np.sin(ph)],1)
    out=np.zeros(len(pts))
    for q in d:
        for s in range(0,len(pts),400):
            v=cen[None]-pts[s:s+400,None]; t=v@q; dist=np.linalg.norm(v-t[...,None]*q,axis=-1); out[s:s+400]+=np.exp(-0.2*((dist<rad)&(t>rad*1.2)).sum(1))
    return out/nd
def pick(C,n,seed,grow=0.92):
    N=len(C['p']); 
    if n>=N: return C
    # well spread: the farthest points first
    cen=C['p'].mean(1); r=np.random.default_rng(seed); idx=[int(r.integers(N))]; D=np.linalg.norm(cen-cen[idx[0]],axis=1)
    D=D*(0.75+0.25*r.random(N))
    while len(idx)<n: j=int(D.argmax()); idx.append(j); D=np.minimum(D,np.linalg.norm(cen-cen[j],axis=1)*(0.75+0.25*r.random(N)))
    idx=np.array(idx); k=math.sqrt(N/n)*grow if n<N else 1; k=min(k,4.6)
    p=C['p'][idx]; c=p.mean(1,keepdims=True); return dict(p=c+(p-c)*k,n=C['n'][idx],u=C['u'][idx])
OUT={}
def put(key,lod,parts):
    # parts: (p[T,3,3], n, u, layer, ao[T,3], tint, sway)
    P=np.concatenate([a[0].reshape(-1,3) for a in parts]); N=np.concatenate([a[1].reshape(-1,3) for a in parts]); U=np.concatenate([a[2].reshape(-1,2) for a in parts])
    L=np.concatenate([np.full(a[0].size//3,a[3]) for a in parts]); O=np.concatenate([a[4].reshape(-1) for a in parts]); T=np.concatenate([np.full(a[0].size//3,a[5]) for a in parts]); W=np.concatenate([np.full(a[0].size//3,a[6]) for a in parts])
    OUT.setdefault(key,{})[lod]=dict(P=P,N=N,U=U,L=L,O=O,T=T,W=W)
def tree(name,tk,ck,height,nl,nb,leaf=None,wide=1.0,trunkw=1.0,squash=None,extra=None):
    o=load(name); mats=[s.material.name for s in o.material_slots]; bk=[m for m in mats if m in BARK]; lf=[m for m in mats if m in LEAF]
    B0=arrays(o,bk); top=B0['p'][...,1].max()
    A=arrays(o,lf) if lf else None
    if A: top=max(top,A['p'][...,1].max())
    sc=height/top; S3=np.array([sc*wide,sc,sc*wide])
    base=B0['p'].reshape(-1,3); foot=base[base[:,1]<base[:,1].min()+0.25]; cx=foot[:,[0,2]].mean(0); off=np.array([cx[0],0,cx[1]])
    fix=lambda p:(p-off)*S3
    C=cards(A) if (A is not None and leaf!='comp') else None
    if C: C['p']=fix(C['p']); 
    if C is not None and squash: 
        y=C['p'].mean(1)[:,1]; keep=y>np.quantile(y,squash[0]); C={k:v[keep] for k,v in C.items()}; c=C['p'].mean(1,keepdims=True); ym=c[...,1].mean(); nc=c.copy(); nc[...,1]=ym+(c[...,1]-ym)*squash[1]; nc[...,[0,2]]*=squash[2]; C['p']=C['p']-c+nc
    if leaf=='comp': fa=fix(A['p']); cen=fa.mean(1); rad=0.28
    elif C is not None: cen=C['p'].mean(1); rad=np.sqrt(np.median(np.linalg.norm(np.cross(C['p'][:,1]-C['p'][:,0],C['p'][:,2]-C['p'][:,0]),axis=1)))*0.5
    for lod in range(4):
        nb_=nb if len(nb)>3 else tuple(nb)+(14,); r=nb_[lod]/len(B0['p']); B=arrays(o,bk,r) if r<1 else B0; p=fix(B['p']); ly=BARK[bk[0]]
        p[...,0]*=trunkw; p[...,2]*=trunkw
        ao=np.clip(0.45+0.55*(skyocc(p.reshape(-1,3),cen,rad) if lf else np.ones(p.size//3)),0,1); g=np.clip(p[...,1].reshape(-1)/0.7,0,1); ao=ao*(0.6+0.4*g)
        put(tk,lod,[(p,B['n'],B['u'],ly,ao,0.0,0.25)])
        if not lf: continue
        if leaf=='comp':
            nl_=tuple(nl)+(60,); Q=arrays(o,lf,nl_[lod]/len(A['p'])) if nl_[lod]<len(A['p']) else A; q=fix(Q['p']); a=np.clip(0.3+0.95*skyocc(q.mean(1),cen,rad),0,1)[:,None].repeat(3,1)
            c=q.reshape(-1,3).copy(); out=np.hypot(c[:,0],c[:,2]); a=np.clip(a.reshape(-1)*(0.62+0.5*np.clip(out/(out.max()*0.8),0,1)),0,1.1)
            nn=Q['n']*0.55+np.array([0,0.35,0])+ (q*np.array([1,0,1]))/ (np.linalg.norm(q*np.array([1,0,1]),axis=-1,keepdims=True)+0.4)*0.45; nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
            put(ck,lod,[(q,nn,Q['u'],LEAF[lf[0]],a,1.0,1.0)]+(extra(lod) if extra else []))
        else:
            D=pick(C,(tuple(nl)+(13,))[lod],3+lod); c=D['p'].mean(1); a=np.clip(0.26+1.05*skyocc(c,cen,rad),0,1)
            parts=[(D['p'].reshape(-1,3,3),D['n'].reshape(-1,3,3),D['u'].reshape(-1,3,2),LEAF[lf[0]] if leaf is None else leaf,np.repeat(a,6).reshape(-1,3),1.0,1.0)]
            put(ck,lod,parts+(extra(lod) if extra else []))
    print(name,tk,ck,{k:[len(OUT[k][l]['P'])//3 for l in OUT[k]] for k in (tk,ck) if k in OUT},flush=True)
# ---- trees
tree('NormalTree_2','trunk','dec',6.2,(1150,360,95),(1300,300,70))
tree('NormalTree_1','trunkB','decB',7.0,(1250,380,100),(1300,300,70))
tree('MapleTree_5','trunkC','decC',6.0,(648,300,100),(1300,300,70),leaf=0,wide=0.92)
tree('MapleTree_2','trunkM','mapl',6.0,(648,300,100),(1300,300,70),wide=0.9)
tree('BirchTree_2','trunkW','birch',7.2,(900,300,85),(1100,260,60))
tree('PineTree_2','trunkP','pine',7.6,(2232,900,300),(700,180,50),leaf='comp',wide=1.18)
tree('DeadTree_7','trunkD',None,5.2,(0,0,0),(1500,380,90))
tree('PalmTree_1','palmT','palm',7.4,(576,576,240),(184,184,60),leaf='comp',wide=0.82)
tree('MapleTree_3','jungT','jungle',12.0,(1100,360,110),(1400,320,80),leaf=0,wide=0.72,trunkw=1.5)
tree('MapleTree_1','acacT','acacia',5.2,(520,220,80),(1000,240,60),leaf=0,squash=(0.35,0.38,1.25))
def strands(lod):
    n=(130,70,30,10)[lod]; r=np.random.default_rng(5); ps=[];ns=[];us=[]
    for i in range(n):
        a=i*2.39996; R=1.1+1.9*math.sqrt((i+.5)/n); x,z=math.cos(a)*R,math.sin(a)*R; y0=4.5-0.25*R*R*0.35+r.random()*0.5; L=1.5+1.6*r.random(); w=(0.3,0.42,0.7,1.3)[lod]; t=a+r.random()*1.6; dx,dz=math.cos(t)*w,math.sin(t)*w
        bow=0.28; pts=[(x,y0,z),(x*1.09,y0-L*0.45,z*1.09),(x*1.12,y0-L,z*1.12)]
        for s in range(2):
            A_,B_=np.array(pts[s]),np.array(pts[s+1]); d=np.array([dx,0,dz]); q=[A_-d,A_+d,B_+d,B_-d]; v0,v1=1-s*.5,1-(s+1)*.5; uu=[(0,v0),(1,v0),(1,v1),(0,v1)]
            nn=np.array([x,1.6,z]); nn/=np.linalg.norm(nn)
            for T_ in ((0,2,1),(0,3,2)): ps.append([q[k] for k in T_]); us.append([uu[k] for k in T_]); ns.append([nn]*3)
    ps=np.array(ps); return [(ps,np.array(ns),np.array(us),5,np.clip(0.55+0.12*(ps[...,1]-1.5),0.5,1),1.0,1.6)]
tree('NormalTree_5','willT','willow',5.4,(420,180,60),(1000,240,60),wide=1.05,extra=strands)
# ---- bushes, with berries on the ones that bear them
def ico(c,r,col_uv):
    t=(1+5**.5)/2; V=np.array([[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]],float); V/=np.linalg.norm(V[0]); F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]
    V2=V[np.array(F)]; return V2*r+np.array(c),V2
def bush(name,key,h,n,berries=0,wide=1.0):
    o=load(name); A=arrays(o,['Bush_Leaves']); C=cards(A); sc=h/C['p'][...,1].max(); C['p']=C['p']*np.array([sc*wide,sc,sc*wide]); cen=C['p'].mean(1); rad=0.1*sc
    for lod in range(3):
        D=pick(C,n[lod],9+lod); c=D['p'].mean(1); a=np.clip(0.3+0.95*skyocc(c,cen,rad),0,1)*np.clip(0.55+c[:,1]/h*0.6,0,1)
        parts=[(D['p'].reshape(-1,3,3),D['n'].reshape(-1,3,3),D['u'].reshape(-1,3,2),0,np.repeat(a,6).reshape(-1,3),1.0,0.8)]
        if berries and lod<2:
            R=np.random.default_rng(2); bi=R.permutation(len(C['p']))[:berries if lod==0 else berries//2]; V=[];N=[]
            for b in bi:
                q=C['p'][b].mean(0); nn=C['n'][b].mean(0); v,m=ico(q+nn*0.05,0.052 if lod==0 else 0.075,None); V.append(v);N.append(m)
            V=np.concatenate(V);N=np.concatenate(N); parts.append((V,N,np.zeros(V.shape[:2]+(2,)),20,np.ones(V.shape[:2]),0.0,0.8))
        put(key,lod,parts)
    print(key,[len(OUT[key][l]['P'])//3 for l in OUT[key]])
bush('Bush','bush',1.05,(330,130,45),berries=15,wide=1.1)
bush('Bush','shrub',0.62,(190,80,26),wide=1.5)
# ---- rocks: the shape only (the stone itself is drawn by the game's rock texture)
for i,(n,k) in enumerate((('Rock_2','rock'),('Rock_5','rockB'),('Rock_3','rockC'),('Rock_1','rockD'))):
    o=load(n); m=[s.material.name for s in o.material_slots]; A=arrays(o,m); p=A['p'].reshape(-1,3); c=(p.max(0)+p.min(0))/2; h=p.max(0)-p.min(0); sc=np.array([1.95/h[0],1.5/h[1],1.95/h[2]]); sc=sc**0.75*(sc.mean()**0.25)
    for lod,r in enumerate((1,0.5,0.22)):
        B=A if r==1 else arrays(o,m,r); q=(B['p']-np.array([c[0],p[:,1].min(),c[2]]))*sc; q[...,1]-=0.28; ao=np.clip(0.6+0.5*(q[...,1]+0.3),0.6,1); put(k,lod,[(q,B['n'],B['u'],21,ao,1.0,0.0)])
    print(k,[len(OUT[k][l]['P'])//3 for l in OUT[k]],q.reshape(-1,3).max(0).round(2),q.reshape(-1,3).min(0).round(2))
# ---- small plants as crossed cards and flower heads
def card(c,w,h,yaw,lean,uv=(0,0,1,1),bend=0.0,seg=1):
    ps=[];ns=[];us=[]; d=np.array([math.cos(yaw),0,math.sin(yaw)]); f=np.array([-math.sin(yaw),0,math.cos(yaw)]); L=lean; a=np.array(c,float); y=0
    for s in range(seg):
        up=np.array([f[0]*math.sin(L),math.cos(L),f[2]*math.sin(L)]); b=a+up*h/seg; n=np.cross(up,d); n=n*0.25+np.array([0,1,0]); n/=np.linalg.norm(n)
        q=[a-d*w/2,a+d*w/2,b+d*w/2,b-d*w/2]; v0,v1=uv[1]+(uv[3]-uv[1])*s/seg,uv[1]+(uv[3]-uv[1])*(s+1)/seg; uu=[(uv[0],v0),(uv[2],v0),(uv[2],v1),(uv[0],v1)]
        for T_ in ((0,1,2),(0,2,3)): ps.append([q[k] for k in T_]); us.append([uu[k] for k in T_]); ns.append([n]*3)
        a=b; L+=bend/seg
    return np.array(ps),np.array(ns),np.array(us)
def cat(l): return tuple(np.concatenate([x[i] for x in l]) for i in range(3))
aoy=lambda p,h:np.clip(0.45+0.6*p[...,1]/h,0.4,1.05)
R=np.random.default_rng(3)
fern=cat([card((0,0.02,0),0.42,0.95,i*2*math.pi/7+R.random()*.3,0.55+0.25*R.random(),bend=0.75,seg=3) for i in range(7)]); put('fern',0,[(*fern,6,aoy(fern[0],.5),1.0,.7)])
reed=cat([card((R.random()*.3-.15,0,R.random()*.3-.15),0.5,1.5+R.random()*.35,i*1.05,0.05+.1*R.random(),bend=.12,seg=2) for i in range(4)]); put('reed',0,[(*reed,8,aoy(reed[0],.9),0.0,1.0)])
wh=cat([card((R.random()*.5-.25,0,R.random()*.5-.25),0.62,1.2,i*0.9,0.04+.12*R.random(),bend=.14,seg=2) for i in range(6)]); put('wheat',0,[(*wh,7,aoy(wh[0],.8),1.0,1.0)])
fx=cat([card((R.random()*.24-.12,0,R.random()*.24-.12),0.6,0.95,i*0.8,0.06+.14*R.random(),bend=.14,seg=2) for i in range(5)]); put('fiber',0,[(*fx,9,aoy(fx[0],.6),0.0,1.0)])
# flower heads from the pack's own petals, on a bed of small leaves
def flowers(n,h,uvb,size):
    H=[];S_=[]
    for i in range(n):
        a=i*2.4; r=0.05+0.2*math.sqrt(i/n); x,z=math.cos(a)*r,math.sin(a)*r; y=h*(0.75+.5*R.random()); t=R.random()*6.28; tilt=.35*R.random()+.1
        e1=np.array([math.cos(t),math.sin(tilt)*.6,math.sin(t)]); e2=np.array([-math.sin(t),-math.sin(tilt)*.4,math.cos(t)]); c=np.array([x*1.3,y,z*1.3]); q=[c-e1*size-e2*size,c+e1*size-e2*size,c+e1*size+e2*size,c-e1*size+e2*size]; uu=[(uvb[0],uvb[1]),(uvb[2],uvb[1]),(uvb[2],uvb[3]),(uvb[0],uvb[3])]
        for T_ in ((0,2,1),(0,3,2)): H.append(([q[k] for k in T_],[[0,1,0]]*3,[uu[k] for k in T_]))
        S_.append(card((x*.6,0,z*.6),0.012,y*1.02,t,0.12*R.random(),uv=(.48,.4,.5,.6)))
    hp=tuple(np.array([q[i] for q in H],float) for i in range(3)); st=cat(S_)
    lv=cat([card((0,0.0,0),0.2,0.17,i*1.26+.4,.75,bend=.5,seg=1) for i in range(5)])
    return hp,st,lv
for lod in (0,):
    hp,st,lv=flowers(6,0.3,(0.0,0.0,1.0,1.0),0.062); put('flower',0,[(*hp,15,np.ones(hp[0].shape[:2]),1.0,.9),(*st,22,np.full(st[0].shape[:2],.8),0.0,.9),(*lv,0,np.full(lv[0].shape[:2],.75),0.5,.5)])
    sp=cat([card((0,0.12,0),0.2,0.62,i*math.pi/3,0.0) for i in range(3)]); lv=cat([card((0,0.0,0),0.26,0.22,i*1.26+.4,.8,bend=.5) for i in range(5)]); put('spike',0,[(*sp,16,np.clip(.6+.6*sp[0][...,1],0,1.05),1.0,.9),(*lv,0,np.full(lv[0].shape[:2],.7),0.5,.5)])
# ---- pack: positions 16 bit, normals 8 bit, uv 16 bit, the rest 8 bit
blob=bytearray(); meta={}
for k in OUT:
    meta[k]=[]
    for l in sorted(OUT[k]):
        a=OUT[k][l]; P=a['P']; lo=P.min(0); hi=P.max(0); rg=np.maximum(hi-lo,1e-6)
        q=np.round((P-lo)/rg*65535).astype('<u2'); n=np.clip(np.round(a['N']*127),-127,127).astype('i1'); u=a['U']; ulo=u.min(0); uhi=u.max(0); ur=np.maximum(uhi-ulo,1e-6); uq=np.round((u-ulo)/ur*65535).astype('<u2')
        ex=np.stack([a['L'],np.round(np.clip(a['O'],0,1.2)/1.2*255),np.round(a['T']*255),np.round(np.clip(a['W'],0,2)/2*255)],1).astype('u1')
        rec=np.concatenate([q.view('u1').reshape(len(q),6),n.view('u1').reshape(len(q),3),uq.view('u1').reshape(len(q),4),ex],1)
        uniq,inv=np.unique(rec,axis=0,return_inverse=True); inv=inv.reshape(-1)
        # order the points as they are met, so the list squeezes well
        first=np.full(len(uniq),1<<30); np.minimum.at(first,inv,np.arange(len(inv))); od=np.argsort(first); rk=np.empty_like(od); rk[od]=np.arange(len(od)); uniq=uniq[od]; inv=rk[inv]
        assert len(uniq)<65536
        while len(blob)%2: blob.append(0)
        o=len(blob); blob+=uniq[:,0:6].tobytes()+uniq[:,9:13].tobytes()+uniq[:,6:9].tobytes()+uniq[:,13:17].tobytes()
        while len(blob)%2: blob.append(0)
        oi=len(blob); blob+=inv.astype('<u2').tobytes()
        meta[k].append([o,len(uniq),oi,len(inv)]+[round(float(x),4) for x in (*lo,*rg)]+[round(float(x),4) for x in (*ulo,*ur)])
json.dump(meta,open('/home/claude/art/out/flora.json','w'),separators=(',',':')); open('/home/claude/art/out/flora.bin','wb').write(blob); print('bytes',len(blob),len(json.dumps(meta)))
