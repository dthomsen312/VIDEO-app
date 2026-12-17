# packs free CC0 animals (Quaternius: Ultimate Animated Animals, Farm Animals) into one small file for the game
import json,base64,struct,sys,numpy as np
G='/home/claude/art/an/g/'
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(f):
    g=json.load(open(G+f+'.gltf')); bufs=[base64.b64decode(b['uri'].split(',',1)[1]) if b['uri'].startswith('data') else open(G+b['uri'],'rb').read() for b in g['buffers']]
    def acc(i):
        a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; n=NC[a['type']]; t=CT[a['componentType']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0); sz=np.dtype(t).itemsize*n
        if st and st!=sz: r=np.stack([np.frombuffer(bufs[v['buffer']],t,n,o+k*st) for k in range(a['count'])])
        else: r=np.frombuffer(bufs[v['buffer']],t,n*a['count'],o).reshape(a['count'],n)
        if a.get('normalized'): r=r.astype(np.float32)/np.iinfo(t).max
        return r
    return g,acc
def qn(q): return q/np.maximum(1e-9,np.linalg.norm(q,axis=-1,keepdims=True))
def trs(n):
    if 'matrix' in n: return np.array(n['matrix'],float).reshape(4,4).T
    t=n.get('translation',[0,0,0]); x,y,z,w=n.get('rotation',[0,0,0,1]); s=n.get('scale',[1,1,1])
    R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
    M=np.eye(4); M[:3,:3]=R*np.array(s); M[:3,3]=t; return M
CL={'Idle':'Idle','Idle_2':'Idle2','Eating':'Eat','Walk':'Walk','Gallop':'Run','Attack':'Hit','Attack_Headbutt':'Hit','Death':'Die','Idle_HitReact1':'Ouch','WalkSlow':'Walk','Run':'Run','Jump':'Hop'}
blob=bytearray(); out={}
def put(a):
    while len(blob)%4: blob.append(0)
    o=len(blob); blob.extend(a.tobytes()); return o
def pack(name,f,fps=14,shape=None,keep=None,horn=None,smooth=52):
    g,acc=load(f); sk=g['skins'][0]; J=sk['joints']; nodes=g['nodes']; par={}
    for i,n in enumerate(nodes):
        for c in n.get('children',[]): par[c]=i
    ji={j:k for k,j in enumerate(J)}; order=sorted(range(len(J)),key=lambda k:depth(par,J[k]))
    remap={k:q for q,k in enumerate(order)}; names=[nodes[J[k]]['name'].replace('.','_') for k in order]
    P=[]; rest=[]; tops={}
    arm=None
    for k in order:
        j=J[k]; p=par.get(j); P.append(remap[ji[p]] if p in ji else -1); n=nodes[j]; rest.append([*n.get('translation',[0,0,0]),*n.get('rotation',[0,0,0,1]),*n.get('scale',[1,1,1])])
        if p not in ji and arm is None:
            M=np.eye(4); q=p
            while q is not None: M=trs(nodes[q])@M; q=par.get(q)
            arm=M
    ibm=acc(sk['inverseBindMatrices'])[order].astype(np.float32)
    mesh=next(n for n in nodes if 'mesh' in n and 'skin' in n); prims=g['meshes'][mesh['mesh']]['primitives']
    pos=[];nrm=[];jo=[];we=[];sl=[];idx=[];b=0; mats=[]
    for p in prims:
        A=p['attributes']; v=acc(A['POSITION']).astype(np.float64); pos.append(v); nrm.append(acc(A['NORMAL']).astype(np.float64)); jo.append(np.vectorize(lambda q:remap[q])(acc(A['JOINTS_0']))); w=acc(A['WEIGHTS_0']).astype(np.float64); we.append(w/np.maximum(1e-9,w.sum(1,keepdims=True)))
        m=g['materials'][p['material']]; mats.append([m['name'],m.get('pbrMetallicRoughness',{}).get('baseColorFactor',[.8,.8,.8,1])[:3]]); sl.append(np.full(len(v),len(mats)-1)); idx.append(acc(p['indices']).reshape(-1).astype(np.int64)+b); b+=len(v)
    pos=np.concatenate(pos);nrm=np.concatenate(nrm);jo=np.concatenate(jo);we=np.concatenate(we);sl=np.concatenate(sl);idx=np.concatenate(idx)
    # antlers are a piece of their own, fixed to the head: made one with the rest. A goat's horns are drawn here
    M0=lambda r: trs({'translation':r[0:3],'rotation':r[3:7],'scale':r[7:10]}); W0=[None]*len(P)
    for k in range(len(P)): W0[k]=(W0[P[k]] if P[k]>=0 else arm)@M0(rest[k])
    IB0=ibm.reshape(-1,4,4).transpose(0,2,1).astype(float)
    def fixed(hk,Vw,Nw,I,mat):
        nonlocal pos,nrm,jo,we,sl,idx
        Q=np.linalg.inv(W0[hk]@IB0[hk]); v=(Q[:3,:3]@Vw.T).T+Q[:3,3]; n=qn((Q[:3,:3]@Nw.T).T); idx=np.concatenate([idx,I+len(pos)]); pos=np.concatenate([pos,v]); nrm=np.concatenate([nrm,n]); j=np.zeros((len(v),4),int); j[:,0]=hk; jo=np.concatenate([jo,j]); w=np.zeros((len(v),4)); w[:,0]=1; we=np.concatenate([we,w]); mats.append(mat); sl=np.concatenate([sl,np.full(len(v),len(mats)-1)])
    for i,n in enumerate(nodes):
        if 'mesh' in n and 'skin' not in n and par.get(i) in ji:
            hk=remap[ji[par[i]]]; X=W0[hk]@trs(n)
            for p in g['meshes'][n['mesh']]['primitives']:
                v=acc(p['attributes']['POSITION']).astype(float); nn=acc(p['attributes']['NORMAL']).astype(float); m=g['materials'][p['material']]; fixed(hk,(X[:3,:3]@v.T).T+X[:3,3],qn((X[:3,:3]@nn.T).T),acc(p['indices']).reshape(-1).astype(np.int64),['Horns',m.get('pbrMetallicRoughness',{}).get('baseColorFactor',[.4,.3,.2,1])[:3]])
    if horn:
        hk=names.index('Head'); SM0=np.stack([W0[k]@IB0[k] for k in range(len(P))]); V=np.einsum('vj,vjab,vb->va',we,SM0[jo],np.c_[pos,np.ones(len(pos))])[:,:3]; hm=np.where(jo==hk,we,0).sum(1)>.7; mid=V[hm&(np.abs(V[:,0])<.14)]; topv=mid[mid[:,1].argmax()]
        for sg in (-1,1):
            vs=[]; ns=[]; I=[]; R=7; N=6
            for a in range(R+1):
                u=a/R; c=topv+np.array([sg*(.09+.16*u*u),-.05+.62*np.sin(u*2.2)*horn,(-.06-.78*u**1.15)*horn]); rad=.095*(1-.88*u)*horn**.5
                for b in range(N): th=b/N*6.2832; d=np.array([np.cos(th),np.sin(th)*.6,np.sin(th)*.8]); vs.append(c+d*rad); ns.append(d)
            for a in range(R):
                for b in range(N): q=a*N+b; q1=a*N+(b+1)%N; I+= [q,q1,q+N,q1,q1+N,q+N]
            fixed(hk,np.array(vs),np.array(ns),np.array(I,dtype=np.int64),['Horns',[.16,.13,.1]])
    # where each joint sits in the bind pose
    bind=np.linalg.inv(ibm.reshape(-1,4,4).transpose(0,2,1).astype(np.float64)); jp=bind[:,:3,3]
    if shape: pos,nrm,sl=shape(dict(pos=pos,nrm=nrm,jo=jo,we=we,sl=sl,names=names,jp=jp,mats=mats,par=P))
    if smooth: # soft where the skin runs on, crisp at a fold
        K={}; 
        for i,k in enumerate(map(tuple,np.round(pos*1500).astype(np.int64))): K.setdefault(k,[]).append(i)
        T3=pos[idx.reshape(-1,3)]; fn=np.cross(T3[:,1]-T3[:,0],T3[:,2]-T3[:,0]); acc3=np.zeros_like(pos)
        for a in range(3): np.add.at(acc3,idx.reshape(-1,3)[:,a],fn)
        fnv=qn(acc3); cut=np.cos(np.radians(smooth)); N2=nrm.copy()
        for L in K.values():
            F=fnv[L]; D=F@F.T>cut; N2[L]=qn((D[:,:,None]*acc3[L][None]).sum(1))
        bad=~np.isfinite(N2).all(1)|(np.abs(N2).sum(1)<.5); N2[bad]=nrm[bad]; nrm=N2
    # in the world, as it stands (arm * bind * ibm = arm)
    W=(arm[:3,:3]@pos.T).T+arm[:3,3]; lo,hi=pos.min(0),pos.max(0); sc=np.maximum(1e-6,(hi-lo)/65535)
    h={'nv':len(pos),'ni':len(idx),'lo':lo.tolist(),'sc':sc.tolist(),'names':names,'par':P,'rest':[[round(float(x),5) for x in r] for r in rest],'arm':[round(float(x),6) for x in arm.T.reshape(-1)],'mats':mats,'box':[[round(float(x),3) for x in W.min(0)],[round(float(x),3) for x in W.max(0)]],'clips':[]}
    h['pos']=put(np.round((pos-lo)/sc).astype(np.uint16)); h['nrm']=put(np.round(np.clip(nrm,-1,1)*127).astype(np.int8)); h['sj']=put(jo.astype(np.uint8)); wq=np.round(we*255).astype(int); wq[np.arange(len(wq)),wq.argmax(1)]+=255-wq.sum(1); h['sw']=put(np.clip(wq,0,255).astype(np.uint8)); h['sl']=put(sl.astype(np.uint8)); h['idx']=put(idx.astype(np.uint16)); h['ibm']=put(ibm.astype(np.float32))
    def fk(loc):
        Wm=[None]*len(P)
        for k in range(len(P)): Wm[k]=(Wm[P[k]] if P[k]>=0 else arm)@loc[k]
        return Wm
    def M(r): return trs({'translation':r[0:3],'rotation':r[3:7],'scale':r[7:10]})
    Wr=fk([M(r) for r in rest]); IB=ibm.reshape(-1,4,4).transpose(0,2,1).astype(float); SM=np.stack([Wr[k]@IB[k] for k in range(len(P))]); ph=np.c_[pos,np.ones(len(pos))]; Wp=np.einsum('vj,vjab,vb->va',we,SM[jo],ph)[:,:3]
    h['box']=[[round(float(x),3) for x in Wp.min(0)],[round(float(x),3) for x in Wp.max(0)]]
    used=set()
    for a in g['animations']:
        nm=a['name'].split('|')[-1]
        if nm not in CL or CL[nm] in used or (keep and CL[nm] not in keep): continue
        if nm=='WalkSlow' and not keep: continue
        used.add(CL[nm]); tr=[]; data=[]; dur=max(g['accessors'][s['input']]['max'][0] for s in a['samplers']); nf=max(2,int(round(dur*fps))+1); T=np.linspace(0,dur,nf)
        for c in a['channels']:
            node=c['target'].get('node'); path=c['target']['path']
            if node not in ji or path=='scale' : continue
            s=a['samplers'][c['sampler']]; t=acc(s['input']).reshape(-1).astype(float); v=acc(s['output']).astype(float)
            if s.get('interpolation')=='CUBICSPLINE': v=v.reshape(len(t),3,-1)[:,1]
            if path=='rotation':
                v=qn(v); 
                for i in range(1,len(v)):
                    if (v[i]*v[i-1]).sum()<0: v[i]=-v[i]
            R=np.stack([np.interp(T,t,v[:,k]) for k in range(v.shape[1])],1)
            if path=='rotation': R=qn(R)
            b=rest[remap[ji[node]]]; r0=np.array(b[3:7] if path=='rotation' else b[0:3]); still=np.ptp(R,axis=0).max()<(2e-3 if path=='rotation' else 2e-3*max(1,np.abs(v).max()))
            if still: R=R[:1]
            if path=='translation' and still and np.abs(R[0]-r0).max()<1e-3*max(1,np.abs(r0).max()): continue
            tr.append([remap[ji[node]],0 if path=='rotation' else 1,len(R)]); data.append(R)
        # stride: while a foot is down, the ground goes by under it
        feet=[i for i,n in enumerate(names) if n.startswith(('FF_','FFB_','FrontFoot','BackFoot'))]; gs=0
        if CL[nm] in('Walk','Run'):
            full={}
            for (j,kd,n_),R_ in zip(tr,data): full[(j,kd)]=np.repeat(R_,nf,0) if len(R_)==1 else R_
            tp=[]
            for q_ in range(nf):
                loc=[]
                for k in range(len(P)):
                    r_=list(rest[k]); 
                    if (k,0) in full: r_[3:7]=full[(k,0)][q_]
                    if (k,1) in full: r_[0:3]=full[(k,1)][q_]
                    loc.append(M(r_))
                Wm=fk(loc); tp.append([Wm[f][:3,3] for f in feet])
            tp=np.array(tp); ys=tp[:,:,1]; vz=np.diff(tp[:,:,2],axis=0)*((nf-1)/dur); lowm=ys[:-1]<ys.min(0)+0.16*np.maximum(1e-6,np.ptp(ys,axis=0)); gs=float(np.median(np.abs(vz[lowm]))) if lowm.any() else 0
        mx=max([1e-6]+[np.abs(R).max() for R,q in zip(data,tr) if q[1]==1]); q=np.concatenate([np.round((R/(mx if k[1] else 1))*32767).astype(np.int16).reshape(-1) for R,k in zip(data,tr)])
        h['clips'].append({'n':CL[nm],'d':round(float(dur),4),'fps':round((nf-1)/dur,5),'m':round(float(mx),6),'g':round(gs,3),'tr':tr,'q':put(q)})
    out[name]=h; print(name,'v',h['nv'],'t',h['ni']//3,'box',h['box'],[(c['n'],c['d'],c['g']) for c in h['clips'] if c['g']],'mats',[m[0] for m in mats],len(blob)//1024,'KB')
def depth(par,j):
    d=0
    while j in par: j=par[j]; d+=1
    return d
# ---- reshaping one beast into another: each part scaled about its own joint, and filled out along its skin ----
def welded(pos,nrm):
    K={}; key=np.round(pos*2000).astype(np.int64)
    for i,k in enumerate(map(tuple,key)): K.setdefault(k,[]).append(i)
    N=nrm.copy()
    for L in K.values(): N[L]=nrm[L].sum(0)
    return qn(N)
def reshape(parts,fat,extra=None):
    def f(o):
        pos,nrm,jo,we,names,jp=o['pos'].copy(),o['nrm'],o['jo'],o['we'],o['names'],o['jp']; N=welded(pos,nrm); grow=np.zeros(len(pos)); 
        for pat,amt in fat:
            ks=[i for i,n in enumerate(names) if any(n.startswith(q) for q in pat)]; grow+=amt*np.where(np.isin(jo,ks),we,0).sum(1)
        pos+=N*grow[:,None]
        for pat,root,s in parts:
            ks=[i for i,n in enumerate(names) if any(n.startswith(q) for q in pat)]; c=jp[names.index(root)]; w=np.where(np.isin(jo,ks),we,0).sum(1)[:,None]; pos=pos*(1-w)+(c+(pos-c)*np.array(s))*w
        sl=o['sl']
        if extra: pos,sl=extra(o,pos,sl)
        return pos,nrm,sl
    return f
LEGS=['FrontUpper','FrontLower','BackUpper','BackLower','BackLeg','FF_','FFB_','FrontShoulder','BackShoulder']; TORSO=['Torso','Back','Body']
def stripes(o,pos,sl):   # dark bars across the back, the legs and the tail of a tiger
    names,jo,we,nrm=o['names'],o['jo'],o['we'],o['nrm']; main=max(sl)+1; o['mats'].append(['Stripe',[.02,.02,.02]]); top=np.argmax(we,1); bn=[names[jo[i,top[i]]] for i in range(len(pos))]; z=pos[:,2]; y=pos[:,1]
    out=sl.copy(); tri=len(sl)//1
    return pos,out
def build(all=True):
    for n,f in [('stag','Stag'),('doe','Deer'),('horse','Horse'),('donkey','Donkey'),('cow','Cow'),('bull','Bull'),('wolf','Wolf'),('fox','Fox'),('dog','Husky')]: pack(n,f)
    # a bear: broad, deep and low, thick legs, small round ears, hardly a tail
    pack('bear','Husky',shape=reshape([(['Ear'],'Ear1_L',(1,1,1)),(['Tail'],'Tail1',(.02,.02,.02))],[(TORSO,.20),(['Neck'],.16),(['Head'],.07),(['FrontUpper','BackUpper','FrontShoulder','BackShoulder','BackLeg'],.13),(['FrontLower','BackLower','FF_','FFB_'],.085)],ears(.5)))
    # great cats: a long low body, short muzzle, round ears, a thin long tail
    cat=[(TORSO,.05),(['Neck'],.06),(['Head'],.03),(['FrontUpper','BackUpper','FrontShoulder','BackShoulder','BackLeg'],.05),(['FrontLower','BackLower'],.035),(['Tail'],-.085)]
    pack('tiger','Wolf',shape=reshape([],cat,ears(.55,muzzle=.72)))
    pack('lion','Wolf',shape=reshape([],cat+[(['Neck2','Neck3'],.20),(['Neck1'],.10)],ears(.6,muzzle=.74,mane=True)))
    pack('lioness','Wolf',shape=reshape([],cat,ears(.6,muzzle=.74)))
    # a goat: a slight deer with a short neck, swept horns and a beard
    pack('goat','Deer',shape=reshape([],[(TORSO,.07),(['Neck'],.05)],ears(.9)),horn=1.0)
    pack('pig','FPig',fps=20); pack('boar','FPig',fps=20,shape=reshape([],[(['Shoulders','Neck'],.16)],None)); pack('sheep','FSheep',fps=20)
    open('/home/claude/art/out/beasts.bin','wb').write(b''.join([struct.pack('<I',0)]))
    js=json.dumps(out,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4); open('/home/claude/art/out/beasts.bin','wb').write(struct.pack('<I',len(js))+js+bytes(blob)); print('beasts.bin',(4+len(js)+len(blob))//1024,'KB, header',len(js)//1024)
def ears(k,muzzle=None,mane=False,horns=False):
    def f(o,pos,sl):
        names,jo,we,jp=o['names'],o['jo'],o['we'],o['jp']; sl=sl.copy()
        for s in ('_L','_R'):
            ks=[i for i,n in enumerate(names) if n.startswith('Ear') and n.endswith(s)]
            if not ks: continue
            c=jp[names.index('Ear1'+s)]; w=np.where(np.isin(jo,ks),we,0).sum(1)[:,None]; pos=pos*(1-w)+(c+(pos-c)*k)*w
        hd=names.index('Head'); wh=np.where(jo==hd,we,0).sum(1); c=jp[hd]
        if muzzle: # draw the snout back toward the skull, and broaden it
            ax=o.get('fwd',None); d=pos-c; m=wh>.5; L=d[m].max(0)-d[m].min(0); a=int(np.argmax(np.abs(d[m]).max(0)))
            z=d[:,a]; far=np.percentile(z[m],99) if abs(d[m][:,a].max())>abs(d[m][:,a].min()) else np.percentile(z[m],1); t=np.clip(z/far,0,1)*wh; pos=pos.copy(); pos[:,a]=c[a]+d[:,a]*(1-(1-muzzle)*t)
            for b in range(3):
                if b!=a: pos[:,b]=c[b]+d[:,b]*(1+.22*t)
        if mane:
            ks=[i for i,n in enumerate(names) if n in('Neck2','Neck3','Neck1')]; w=np.where(np.isin(jo,ks),we,0).sum(1); o['mats'].append(['Mane',[.09,.035,.012]]); sl[w>.45]=len(o['mats'])-1
        return pos,sl
    return f
if __name__=='__main__': build()
