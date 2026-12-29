# Real rock (edits180): outcrops that hold iron, coal, silver or gold, a clay bank, dripstone, rubble and a few wild plants, for caves and hillsides.
# The stone is scanned (Poly Haven, CC0): two or three scans grown together make an outcrop; the dripstone and the clay are modelled here (their
# insides worked out point by point, as a solid, and skinned). Each is slimmed to a few hundred triangles, its detail kept in a picture of slopes;
# the ore is painted in where it would run through the solid stone, so a vein goes on round a corner.
# 1. <python with bpy, numpy, pillow, scipy> -I art-tools/rocks.py bake <folder of models> <work folder> [name,name…]     (work/<name>.npz: colour, slopes, shade, where each texel lies)
# 2. <the same python> -I art-tools/rocks.py sheet <folder of models> <work folder> <out>                                   (rocks.webp, rocksn.jpg, rocks.bin, rocks.json)
import sys,os,math,json,struct
import numpy as np
MODE,SRC,WORK=sys.argv[1:4]; os.makedirs(WORK,exist_ok=True)
S=512
# name: tile (w,h), triangles near, middle, far, and its scans: (model, part of its name, scale, turn in degrees, place). x across the face, y toward its back, z up
ITEMS=dict(
 iron0=dict(s=(S,S),t=(720,250,90),p=[('boulder_01','',1.0,(0,0,80),(0.0,0.10,0.02),(1.0,0.9,1.15)),('rock_moss_set_02','rock11',0.52,(0,0,20),(-0.86,-0.18,0.05),(1,1,1)),('rock_moss_set_02','rock12',0.42,(0,0,200),(0.82,-0.30,-0.02),(1,1,1))]),
 iron1=dict(s=(S,S),t=(720,250,90),p=[('namaqualand_boulder_06','',1.42,(0,0,95),(0.12,0.10,-0.05),(1,1,1.1)),('rock_moss_set_02','rock13',0.55,(0,0,120),(-0.72,-0.05,0.10),(1,1,1.1)),('rock_moss_set_02','rock08',0.40,(0,0,20),(0.55,-0.55,0.0),(1,1,1))]),
 coal0=dict(s=(S,S),t=(720,250,90),p=[('namaqualand_boulder_03','',0.66,(0,0,90),(0.06,0.12,-0.02),(1.0,0.75,1.15)),('rock_moss_set_01','rock03',0.42,(0,0,40),(-0.80,-0.22,0.06),(1,1,1.1))]),
 coal1=dict(s=(S,S),t=(700,250,90),p=[('rock_07','',5.6,(0,0,95),(0.0,0.08,-0.04),(1,0.9,1.2)),('rock_moss_set_02','rock10',0.42,(0,0,170),(0.72,-0.35,0.0),(1,1,1.2))]),
 silv0=dict(s=(S,S),t=(720,250,90),p=[('namaqualand_boulder_04','',0.60,(0,0,185),(0.05,0.10,-0.04),(1.1,0.9,1.0)),('rock_moss_set_02','rock07',0.5,(0,0,60),(-0.78,-0.22,0.0),(1,1,1.2))]),
 silv1=dict(s=(S,S),t=(720,250,90),p=[('rock_moss_set_01','rock06',0.62,(0,0,75),(0.05,0.12,0.22),(1,1,1.25)),('rock_moss_set_02','rock09',0.5,(0,0,10),(0.62,-0.42,0.0),(1,1,1.1)),('rock_moss_set_02','rock08',0.45,(0,0,210),(-0.78,-0.15,0.0),(1,1,1.2))]),
 gold0=dict(s=(S,S),t=(760,260,90),p=[('stone_01','',12.5,(0,0,185),(0.0,0.10,0.06),(1.0,0.95,1.35)),('rock_moss_set_02','rock12',0.42,(0,0,70),(0.80,-0.32,0.0),(1,1,1))]),
 gold1=dict(s=(S,S),t=(760,260,90),p=[('namaqualand_boulder_05','',1.45,(0,0,10),(0.0,0.10,-0.04),(1,1,1.45)),('rock_moss_set_02','rock11',0.5,(0,0,250),(-0.74,-0.25,0.08),(1,1,1.1))]),
 rubble=dict(s=(S,S//2),t=(420,170,60),p=[('rock_moss_set_02',n,k,(tx,ty,a),(x,y,z),(1,1,1)) for n,k,a,x,y,z,tx,ty in [('rock08',0.42,20,-0.42,0.10,-0.03,0,0),('rock09',0.36,130,0.10,0.30,-0.03,20,0),('rock12',0.30,220,0.52,0.05,-0.02,0,25),('rock13',0.24,80,0.02,-0.20,0.0,0,0),('rock10',0.20,300,-0.30,-0.36,-0.02,0,10),('rock11',0.17,10,0.36,-0.38,0.0,30,0),('rock07',0.22,170,-0.70,-0.16,-0.02,0,0),('rock08',0.17,250,0.74,-0.26,-0.02,0,0),('rock09',0.15,60,-0.05,-0.52,-0.02,0,0)]]),
 clay=dict(s=(S,S),t=(900,300,110),made='clay'),
 stag=dict(s=(S,S),t=(760,260,90),made='stag'),
 stal=dict(s=(S,S),t=(760,260,90),made='stal'),
 colm=dict(s=(S//2,S),t=(560,220,80),made='colm'),
 curt=dict(s=(S//2,S),t=(620,250,130),made='curt'),
 stub=dict(s=(S,S//2),t=(420,160,60),made='stub'),
)
# ---- noise, for thousands of points at once
def h3(i,j,k,s):
    h=(i.astype(np.int64)*374761393+j.astype(np.int64)*668265263+k.astype(np.int64)*2147483647+int(s)*1442695041)&0xffffffff; h=((h^(h>>13))*1274126177)&0xffffffff; h=((h^(h>>16))*2246822519)&0xffffffff; return ((h^(h>>15))&0xffffff).astype(np.float32)/16777216
def vn(p,s=0):   # value noise 0..1
    q=np.floor(p); f=(p-q).astype(np.float32); q=q.astype(np.int64); u=f*f*f*(f*(f*6-15)+10); r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): r=r+h3(q[...,0]+a,q[...,1]+b,q[...,2]+c,s)*(u[...,0] if a else 1-u[...,0])*(u[...,1] if b else 1-u[...,1])*(u[...,2] if c else 1-u[...,2])
    return r
def fb(p,s=0,o=4,g=0.5):   # several sizes of it, about -1..1
    t=0;a=1;n=0
    for i in range(o): t=t+(vn(p*(2.03**i),s+i*17)*2-1)*a; n+=a; a*=g
    return t/n*1.6
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def smin(a,b,k): h=np.clip(0.5+0.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
# ---- solids made here: a function that is below nought inside
def spire(P,x,y,r0,h,tip,sd,lean=(0,0),hang=False):   # one dripstone: widest at its foot, ribbed where each drip's rim froze, its end blunt (standing) or fine (hanging)
    z=P[...,2]; t=np.clip(z/h,0,1); cx=x+lean[0]*t*t; cy=y+lean[1]*t*t; dx=P[...,0]-cx; dy=P[...,1]-cy; d=np.sqrt(dx*dx+dy*dy); a=np.arctan2(dy,dx)
    if hang: r=tip+(r0-tip)*(1-t)**0.85*0.80
    else: b=r0*(0.50+0.46*(1-t)**1.3); cp=min(r0*0.62,h*0.6); u=np.clip((z-(h-cp))/cp,0,0.999); r=b*np.sqrt(1-u*u)**1.15   # its top a dome, as drops left it
    r=r+(r0*0.42)*np.exp(-t*h/0.12)
    rb=vn(np.stack([z*0+sd,z*(17 if hang else 14)+0.5*np.cos(a+sd),z*0+3],-1),7)-0.5; r=r*(1+0.15*rb*sm(0.0,0.2,t)+0.018*np.sin(z*(70 if hang else 58)+2*np.cos(a))+0.11*fb(np.stack([dx*3+sd,dy*3,z*2.1],-1),int(sd*7)+5,3)+0.05*np.cos(a*7+sd*3+2*z)*(1-t))
    if not hang: return np.where(z>h,np.sqrt(d*d+(z-h)**2),(d-r)*np.where(z>h-min(r0*0.62,h*0.6),0.6,0.86))
    return np.where(z>h-tip,np.sqrt(d*d+np.maximum(0,z-(h-tip))**2)-tip,(d-r)*0.86)
def stoneSet(P,L,mound,sd,hang=False):
    v=None
    for i,(x,y,r,h,tip,lx,ly) in enumerate(L): q=spire(P,x,y,r,h,tip,sd+i*3.7,(lx,ly),hang); v=q if v is None else smin(v,q,0.09)
    x,y,z=P[...,0],P[...,1],P[...,2]; m=z-mound(x,y)-0.035*fb(P*5.5,int(sd)+31,3)-0.012*np.sin((np.hypot(x,y)*30+4*fb(P*2.2,int(sd)+9,2))); return smin(v,m*0.8,0.13)
PLAIN=[False]   # the plain one, to be slimmed: without cracks and spade lines (a slimmed crack is a torn hole)
def solid(kind):   # -> the function, its box (lo, hi), how fine the net
    if kind=='stag':
        L=[(0.04,0.06,0.25,1.42,0.055,0.03,-0.02),(-0.30,0.02,0.19,0.94,0.05,-0.03,0.0),(0.36,-0.02,0.20,0.72,0.06,0.02,0.0),(0.16,-0.30,0.15,0.46,0.05,0.0,-0.02),(-0.16,-0.27,0.13,0.62,0.035,0.0,-0.03),(-0.58,-0.12,0.15,0.36,0.055,0,0),(0.62,-0.26,0.12,0.24,0.05,0,0),(0.24,0.32,0.17,1.02,0.04,0.02,0.03),(-0.40,0.34,0.17,0.52,0.05,0,0)]
        return lambda P:stoneSet(P,L,lambda x,y:0.20*np.exp(-(x*x*1.6+y*y*2.6))-0.10-0.38*sm(0.45,0.96,np.hypot(x,y*1.25)),1.3),((-0.95,-0.75,-0.28),(0.95,0.75,1.52)),0.0125
    if kind=='stub':
        L=[(0.0,0.0,0.15,0.40,0.055,0,0),(-0.26,0.10,0.12,0.24,0.05,0,0),(0.27,-0.06,0.13,0.30,0.055,0,0),(0.10,-0.24,0.10,0.16,0.05,0,0),(-0.18,-0.20,0.11,0.19,0.05,0,0),(0.46,0.16,0.10,0.14,0.05,0,0),(-0.48,-0.06,0.10,0.15,0.045,0,0),(0.16,0.24,0.11,0.20,0.05,0,0)]
        return lambda P:stoneSet(P,L,lambda x,y:0.12*np.exp(-(x*x*2.2+y*y*4))-0.07-0.34*sm(0.36,0.78,np.hypot(x,y*1.3)),8.1),((-0.78,-0.58,-0.22),(0.78,0.58,0.50)),0.011
    if kind=='stal':   # hangs from z=0 downward: made standing, turned over after
        L=[(0.03,0.04,0.21,1.28,0.016,0.02,0.01),(-0.27,0.05,0.17,0.78,0.018,-0.02,0.0),(0.31,0.0,0.18,0.92,0.016,0.01,0.0),(0.14,-0.23,0.12,0.44,0.02,0,0),(-0.12,-0.22,0.13,0.62,0.015,0,-0.01),(-0.52,-0.06,0.14,0.40,0.018,0,0),(0.58,-0.14,0.13,0.52,0.016,0,0),(0.20,0.27,0.13,0.56,0.018,0,0),(-0.34,0.28,0.13,0.34,0.02,0,0),(0.80,0.10,0.10,0.22,0.02,0,0),(-0.76,0.12,0.10,0.18,0.02,0,0),(-0.02,-0.40,0.09,0.20,0.018,0,0)]
        return lambda P:stoneSet(P,L,lambda x,y:0.13*np.exp(-(x*x*1.3+y*y*3))-0.07-0.40*sm(0.52,1.04,np.hypot(x,y*1.5)),4.4,True),((-1.05,-0.68,-0.28),(1.05,0.62,1.36)),0.0125
    if kind=='colm':   # a column, floor to roof: two that met, thick at both ends, waisted, fluted all the way
        H=4.0
        def f(P):
            x,y,z=P[...,0],P[...,1],P[...,2]; t=z/H; a=np.arctan2(y,x); w=0.05*fb(np.stack([z*0.7,z*0+2,z*0],-1),3,2); w2=0.05*fb(np.stack([z*0.7,z*0+9,z*0],-1),4,2); d=np.hypot(x-w,y-w2)
            r=0.235+0.20*np.exp(-np.maximum(z,0)/0.42)+0.26*np.exp(-np.maximum(H-z,0)/0.50)+0.05*np.sin(z*2.1+1)
            r=r*(1+0.10*np.cos(a*5+4.5*fb(np.stack([x*2,y*2,z*0.6],-1),8,2)+z*0.5)+0.07*np.cos(a*11+3*fb(np.stack([x*3,y*3,z*0.9+4],-1),18,2)+z)+0.10*(vn(np.stack([a*0.8+3,z*5.5+0.8*np.cos(a*2),z*0],-1),6)-0.5)+0.26*fb(np.stack([x*2.2,y*2.2,z*0.9],-1),21,4)); v=(d-r)*0.8
            for i,(px,py,q,h) in enumerate([(0.34,-0.10,0.15,0.95),(-0.30,-0.20,0.14,0.62),(-0.10,0.36,0.13,0.44)]): v=smin(v,spire(P,px,py,q,h,0.05,i*2.3+11),0.10)
            Q=np.stack([x,y,H-z],-1)
            for i,(px,py,q,h) in enumerate([(0.36,0.06,0.15,1.05),(-0.28,-0.24,0.14,0.70),(0.06,0.38,0.12,0.50),(-0.40,0.14,0.11,0.36)]): v=smin(v,spire(Q,px,py,q,h,0.016,i*3.1+17,hang=True),0.10)
            return np.maximum(v,np.maximum(-0.28-z,z-H-0.28))
        return f,((-0.72,-0.72,-0.30),(0.72,0.72,4.30)),0.02
    if kind=='curt':   # a drapery: a thin folded sheet along the roof, its lower edge scalloped, a few tips on it (made standing, turned over after)
        def f(P):
            x,y,z=P[...,0],P[...,1],P[...,2]; b=0.17*np.sin(x*3.1+0.6)+0.095*np.sin(x*8.3+1.9*np.sin(z*1.3))*sm(0.0,0.5,z)+0.055*np.sin(x*17+z*2.2)*sm(0.1,0.7,z); th=0.030+0.10*np.exp(-np.maximum(z,0)/0.10)+0.009*(vn(np.stack([z*0,z*20-3*np.abs(x),z*0],-1),4)-0.5)+0.016*fb(P*5,5,3)
            e=0.96+0.26*np.sin(x*2.3+2)+0.12*np.sin(x*9.5)+0.05*np.sin(x*23)-0.95*sm(0.62,1.0,np.abs(x)); v=np.maximum(np.abs(y-b)-th,(z-e)*0.7)
            for i,(px,h,r) in enumerate([(-0.50,1.15,0.075),(0.02,1.18,0.07),(0.40,0.98,0.08),(0.72,0.70,0.08),(-0.80,0.62,0.09)]): v=smin(v,spire(P,px,0.17*math.sin(px*3.1+0.6),r,h,0.014,i*2.9+3,hang=True),0.05)
            m=z-(0.10*np.exp(-(y*y*7))-0.07-0.34*sm(0.74,1.12,np.abs(x))-0.34*sm(0.14,0.44,np.abs(y)))-0.02*fb(P*6,41,3); return smin(v,m*0.8,0.10)
        return f,((-1.12,-0.45,-0.26),(1.12,0.45,1.30)),0.0125
    if kind=='clay':   # a bank of wet clay cut back with the spade: x along it, its cut face toward -y; its top falls away behind
        def f(P):
            x,y,z=P[...,0],P[...,1],P[...,2]; q=P*np.array([1,1,1],np.float32); ln=0.10*np.sin(x*1.7+0.7)+0.06*np.sin(x*4.1)
            top=0.66+0.07*np.sin(x*1.9+0.4)+0.04*fb(P*1.6,3,3)-1.10*sm(0.76,1.36,np.abs(x))-1.05*sm(0.10,1.0,y)
            # three steps of the spade, each cut a hand further back, every cut a shallow hollow as wide as the blade, its lower end where the clod was levered off
            zw=z+0.02+0.035*np.sin(x*2.3)+0.045*fb(np.stack([x*2.6,z*0,z*0+3],-1),61,2); step=np.floor(zw/0.235); lz=zw/0.235-step; off=h3((step*7+3).astype(np.int64),step.astype(np.int64)*0,step.astype(np.int64)*0,5)
            u=x/0.18+off+0.16*np.sin(z*7+step*2)+0.55*fb(np.stack([x*2.4,step*5.0,z*0],-1),63,2); c=np.floor(u); fu=(u-c)*2-1; rr=h3(c.astype(np.int64),step.astype(np.int64),step.astype(np.int64)*0,9); face=-0.40+ln+0.115*step+0.034*(rr-0.5)*2+0.022*(1-fu*fu)*-1+0.030*sm(0.86,1.0,lz)*-1+0.05*(lz-0.5)*(0.6+0.8*rr)+0.055*np.maximum(0,rr-0.72)*3+(0 if PLAIN[0] else 0.0035)*np.sin(x*150+c*2+3*rr)+0.016*fb(P*np.array([6,6,3.5],np.float32),15,3)
            edge=sm(0.72,1.12,np.abs(x)); face=face*(1-edge)+(-0.40+0.55*edge+0.10*fb(P*2.2,23,3))*edge
            v=np.maximum(face-y,z-top)*0.8
            # the dry top has cracked: narrow gaps round palm-wide cakes
            g=np.stack([x*6.2+0.5*fb(P*3,7,2),y*6.2+0.5*fb(P*3,8,2),z*0],-1); gi=np.floor(g).astype(np.int64); d1=np.full(x.shape,9.0,np.float32); d2=d1.copy()
            for i in (-1,0,1):
                for j in (-1,0,1): a=gi[...,0]+i; b=gi[...,1]+j; d=np.hypot(a+h3(a,b,a*0,61)-g[...,0],b+h3(a,b,a*0,62)-g[...,1]); d2=np.where(d<d1,d1,np.minimum(d2,d)); d1=np.minimum(d1,d)
            if not PLAIN[0]: v=v+0.034*(1-sm(0.02,0.16,d2-d1))*sm(top-0.10,top-0.01,z)
            # what slid down: a tongue of slumped clay, and clods the spade threw, with one flat cut side
            v=smin(v,(z-(0.17-0.52*np.clip(-0.36-y,0,9)-0.42*sm(0.30,0.68,-0.36-y)+0.05*fb(P*2.7,33,3)-0.55*sm(0.62,1.24,np.abs(x+0.05))-0.09*sm(0.0,0.5,x)))*0.7,0.09)
            for i,(px,py,pz,r,a) in enumerate([(-0.46,-0.66,0.07,0.115,0.3),(-0.18,-0.80,0.05,0.10,1.2),(0.30,-0.62,0.05,0.125,2.0),(0.58,-0.74,0.03,0.095,0.8),(0.05,-0.58,0.10,0.09,2.6),(0.86,-0.48,0.02,0.11,1.7),(-0.84,-0.50,0.03,0.10,2.9)]):
                ca,sa=math.cos(a),math.sin(a); X=(x-px)*ca+(y-py)*sa; Y=-(x-px)*sa+(y-py)*ca; Z=z-pz; e=0.45*np.sqrt((X/1.25)**2+Y*Y+(Z/0.82)**2)+0.55*np.maximum(np.maximum(np.abs(X)/1.2,np.abs(Y+0.2*X)),np.abs(Z+0.25*Y)/0.75)*1.12-r*(1+0.22*fb(P*7+i*5,50+i,3)); e=np.maximum(e,X*0.8+Z*0.35-r*0.52); v=np.minimum(v,e*0.8)
            return np.maximum(v,-0.30-z)
        return f,((-1.36,-1.02,-0.32),(1.36,1.0,0.86)),0.0135
def skinned(kind,wide=1.0):   # the solid's skin: a corner in every cell the skin runs through, a face across every edge it cuts
    f,(lo,hi),h=solid(kind); h=h*wide; lo=np.array(lo); n=[int(math.ceil((b-a)/h))+1 for a,b in zip(lo,hi)]; F=np.empty(n,np.float32); gy,gz=np.meshgrid(lo[1]+h*np.arange(n[1]),lo[2]+h*np.arange(n[2]),indexing='ij')
    for i in range(0,n[0],8):
        xs=lo[0]+h*np.arange(i,min(n[0],i+8)); P=np.empty((len(xs),n[1],n[2],3),np.float32); P[...,0]=xs[:,None,None]; P[...,1]=gy; P[...,2]=gz; F[i:i+len(xs)]=f(P)
    for a in range(3): I=[slice(None)]*3; I[a]=[0,-1]; F[tuple(I)]=np.maximum(F[tuple(I)],0.2*h)   # closed at the box's sides
    s=F<0; c=np.zeros([m-1 for m in n],np.uint8); E=[(0,0,0),(1,0,0),(0,1,0),(1,1,0),(0,0,1),(1,0,1),(0,1,1),(1,1,1)]; w=lambda A,e:A[e[0]:n[0]-1+e[0],e[1]:n[1]-1+e[1],e[2]:n[2]-1+e[2]]
    for e in E: c+=w(s,e)
    m=(c>0)&(c<8); ids=np.full(m.shape,-1,np.int64); ids[m]=np.arange(m.sum()); C=np.argwhere(m); acc=np.zeros((len(C),3)); num=np.zeros(len(C))
    for a in range(8):
        for b in range(a+1,8):
            if sum(abs(p-q) for p,q in zip(E[a],E[b]))!=1: continue
            va=w(F,E[a])[m]; vb=w(F,E[b])[m]; k=(va<0)!=(vb<0); t=np.where(k,va/np.where(k,va-vb,1),0); p=np.array(E[a])+t[:,None]*(np.array(E[b])-np.array(E[a])); acc+=p*k[:,None]; num+=k
    V=lo+(C+acc/num[:,None])*h; Q=[]
    for ax in range(3):
        o=[slice(0,m-1) for m in n]; q=[slice(0,m-1) for m in n]; q[ax]=slice(1,n[ax]); A=s[tuple(o)]; B=s[tuple(q)]; k=np.argwhere(A!=B); u,v=[(1,2),(2,0),(0,1)][ax]; k=k[(k[:,u]>0)&(k[:,v]>0)]; du=np.zeros(3,int); du[u]=1; dv=np.zeros(3,int); dv[v]=1; g=lambda p:ids[p[:,0],p[:,1],p[:,2]]; q4=np.stack([g(k),g(k-du),g(k-du-dv),g(k-dv)],1); fl=A[k[:,0],k[:,1],k[:,2]]; q4[~fl]=q4[~fl][:,::-1]; Q.append(q4)
    Q=np.concatenate(Q); Q=Q[(Q>=0).all(1)]
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components   # (crumbs off the skin go: a slimmed crumb still costs four triangles)
    lb=connected_components(coo_matrix((np.ones(len(Q)*3),(np.repeat(Q[:,0],3),Q[:,1:].ravel())),shape=(len(V),)*2),directed=False)[1]; cn=np.bincount(lb[Q[:,0]],minlength=lb.max()+1); Q=Q[cn[lb[Q[:,0]]]>260/wide**2]; use=np.unique(Q); re=np.full(len(V),-1); re[use]=np.arange(len(use)); V=V[use]; Q=re[Q]
    print(kind,'net',n,len(V),'corners in',int((cn>260).sum()),'pieces of',int((cn>0).sum()),flush=True); return V,Q
if MODE=='bake':
    import bpy
    from mathutils import Vector
    ONLY=sys.argv[4].split(',') if len(sys.argv)>4 and sys.argv[4]!='all' else None
    def wipe():
        bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.use_denoising=False; s.cycles.device='CPU'; s.render.bake.margin=8
        w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.light_settings.distance=0.7
    def only(*o):
        bpy.ops.object.select_all(action='DESELECT')
        for x in o: x.select_set(True)
        bpy.context.view_layer.objects.active=o[-1]
    def join(obs,name):
        only(*obs)
        if len(obs)>1: bpy.ops.object.join()
        o=bpy.context.view_layer.objects.active; o.name=name; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); return o
    tris=lambda o:sum(len(p.vertices)-2 for p in o.data.polygons)
    def slim(o,t,weld=True):
        only(o)
        if weld: bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=2e-5); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.object.mode_set(mode='OBJECT')
        n=tris(o)
        if n>t: m=o.modifiers.new('d','DECIMATE'); m.ratio=t/n; m.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier=m.name)
        return o
    def emit(kind,back=[]):   # what the fine shape's materials show while they are copied off: their colour or their place
        for m in bpy.data.objects['hi'].data.materials:
            n=m.node_tree.nodes; l=m.node_tree.links; b=next(x for x in n if x.type=='BSDF_PRINCIPLED'); o=next(x for x in n if x.type=='OUTPUT_MATERIAL'); e=n.get('E') or n.new('ShaderNodeEmission'); e.name='E'
            for k in list(e.inputs['Color'].links): l.remove(k)
            if kind=='pos':
                g=n.new('ShaderNodeNewGeometry'); a=n.new('ShaderNodeVectorMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=(0.1,)*3; a.inputs[2].default_value=(0.5,)*3; l.new(g.outputs['Position'],a.inputs[0]); l.new(a.outputs[0],e.inputs['Color']); l.new(e.outputs[0],o.inputs['Surface'])
            elif kind=='col':
                s=b.inputs['Base Color']
                if s.is_linked: l.new(s.links[0].from_socket,e.inputs['Color'])
                else: e.inputs['Color'].default_value=s.default_value
                l.new(e.outputs[0],o.inputs['Surface'])
            else: l.new(b.outputs[0],o.inputs['Surface'])
    def shape(o):   # one corner for each place, slope and spot on the sheet that differ
        d=o.data; d.calc_loop_triangles(); uv=d.uv_layers.active.data; nm=d.corner_normals; V={}; vl=[]; ix=[]
        for t in d.loop_triangles:
            for li,vi in zip(t.loops,t.vertices):
                c=d.vertices[vi].co; n=nm[li].vector; u=uv[li].uv; key=(vi,round(n.x*40),round(n.y*40),round(n.z*40),round(u.x*4096),round(u.y*4096)); i=V.get(key)
                if i is None: i=V[key]=len(vl); vl.append((c.x,c.z,-c.y,n.x,n.z,-n.y,u.x,1-u.y))   # (x, up, toward you)
                ix.append(i)
        return np.array(vl,np.float64),np.array(ix,np.uint16)
    def strip(lo,parts,hang,z0):
        import bmesh
        from mathutils.bvhtree import BVHTree
        T=[BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()) for o in parts] if len(parts)>1 else []; b=bmesh.new(); b.from_mesh(lo.data); dead=[]
        def within(p,own):
            for i,t in enumerate(T):
                q=t.find_nearest(p)
                if q[0] is not None and (p-q[0]).dot(q[1])<-0.012: return True   # (its own skin is at most a hair away)
            return False
        for f in b.faces:
            c=f.calc_center_median(); up=-f.normal.z if hang else f.normal.z; low=(-c.z if hang else c.z)
            if (up<-0.55 and low<z0) or (T and all(within(v.co,0) for v in f.verts) and within(c,0)): dead.append(f)
        bmesh.ops.delete(b,geom=dead,context='FACES'); b.to_mesh(lo.data); b.free(); return len(dead)
    def righted(lo,hi):
        import bmesh
        from mathutils.bvhtree import BVHTree
        T=BVHTree.FromObject(hi,bpy.context.evaluated_depsgraph_get()); b=bmesh.new(); b.from_mesh(lo.data); bad=[]
        for f in b.faces:
            q=T.find_nearest(f.calc_center_median())
            if q[0] is not None and f.normal.dot(q[1])<-0.25: bad.append(f)
        k=len(bad); bmesh.ops.delete(b,geom=bad,context='FACES'); e=[x for x in b.edges if x.is_boundary and x.verts[0].co.z>-0.06 and x.verts[1].co.z>-0.06] if bad else []
        if e: bmesh.ops.holes_fill(b,edges=e,sides=9); bmesh.ops.triangulate(b,faces=[f for f in b.faces if len(f.verts)>3])
        b.to_mesh(lo.data); b.free(); return k
    def one(name,I):
        wipe(); obs=[]; lows=[]
        if 'made' in I:
            V,Q=skinned(I['made'])
            if I['made'] in('stal','curt'): V=V*np.array([1,1,-1]); Q=Q[:,::-1]
            d=bpy.data.meshes.new('hi'); d.from_pydata(V.tolist(),[],Q.tolist()); d.update(); o=bpy.data.objects.new('hi',d); bpy.context.scene.collection.objects.link(o); m=bpy.data.materials.new('m'); m.use_nodes=True; d.materials.append(m); d.polygons.foreach_set('use_smooth',[True]*len(d.polygons)); hi=o
            lo=hi.copy(); lo.data=hi.data.copy(); bpy.context.scene.collection.objects.link(lo); lo.name='lo'; lo.data.materials.clear()
            if name in('clay','stag'):
                PLAIN[0]=True; V,Q=skinned(I['made'],1.7); PLAIN[0]=False; d2=bpy.data.meshes.new('plain'); d2.from_pydata(V.tolist(),[],Q.tolist()); d2.update(); d2.polygons.foreach_set('use_smooth',[True]*len(d2.polygons)); lo.data=d2
            slim(lo,int(I['t'][0]*1.12)); print('turned',righted(lo,hi)); print('hidden',strip(lo,[],I['made'] in('stal','curt'),-0.10))
        else:
            tot=0
            for i,(mdl,part,k,rot,at,st) in enumerate(I['p']):
                was=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(SRC,mdl,mdl+'.gltf')); new=[o for o in bpy.data.objects if o not in was]; keep=[o for o in new if o.type=='MESH' and part in o.name][0]
                only(keep); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); keep.data=keep.data.copy(); keep.rotation_mode='XYZ'; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
                for o in new:
                    if o!=keep: bpy.data.objects.remove(o)
                P=np.empty(len(keep.data.vertices)*3); keep.data.vertices.foreach_get('co',P); P=P.reshape(-1,3); c=(P.min(0)+P.max(0))/2; c[2]=P[:,2].min(); a=[math.radians(q) for q in rot]
                import mathutils
                M=mathutils.Matrix.Translation(at)@mathutils.Matrix.Diagonal((*[k*q for q in st],1))@mathutils.Euler(a,'XYZ').to_matrix().to_4x4()@mathutils.Matrix.Translation([-q for q in c]); keep.data.transform(M); keep.data.update(); obs.append(keep); sz=(P.max(0)-P.min(0))*k; tot+=float(sz[0]*sz[1]+sz[1]*sz[2]+sz[0]*sz[2])
                # its slim shape: a share of the triangles by its size
                L=keep.copy(); L.data=keep.data.copy(); bpy.context.scene.collection.objects.link(L); L.data.materials.clear(); lows.append((L,float(sz[0]*sz[1]+sz[1]*sz[2]+sz[0]*sz[2])))
            for L,a in lows: slim(L,max(36,int(I['t'][0]*a/tot)))
            lo=join([L for L,_ in lows],'lo'); print('hidden',strip(lo,obs,False,0.10)); hi=join(obs,'hi'); hi.data.name='hi'
        # what lies far under the ground is never seen
        P=np.empty(len(hi.data.vertices)*3); hi.data.vertices.foreach_get('co',P); P=P.reshape(-1,3); print(name,'fine',tris(hi),'slim',tris(lo),'from',np.round(P.min(0),2),'to',np.round(P.max(0),2),flush=True)
        while lo.data.uv_layers: lo.data.uv_layers.remove(lo.data.uv_layers[0])
        only(lo); bpy.ops.mesh.customdata_custom_splitnormals_clear(); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(62)); lo.data.uv_layers.new(name='uv'); w,h=I['s']
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=4.0/min(w,h),area_weight=0.3,correct_aspect=False,scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
        bpy.ops.object.mode_set(mode='OBJECT')
        if w!=h: q=np.empty(len(lo.data.loops)*2,np.float32); lo.data.uv_layers.active.data.foreach_get('uv',q); q=q.reshape(-1,2); q*=(h/w,1) if w>h else (1,w/h); lo.data.uv_layers.active.data.foreach_set('uv',q.ravel())
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin_method='FRACTION',margin=4.0/min(w,h),rotate=w==h); bpy.ops.object.mode_set(mode='OBJECT')
        bm=bpy.data.materials.new('bake'); bm.use_nodes=True; lo.data.materials.append(bm); node=bm.node_tree.nodes.new('ShaderNodeTexImage'); bm.node_tree.nodes.active=node; size=float((P.max(0)-P.min(0)).max())
        def bake(kind,samples,**k):
            im=bpy.data.images.new('b',w,h,float_buffer=True); im.colorspace_settings.name='Non-Color'; node.image=im; bpy.context.scene.cycles.samples=samples; only(hi,lo); bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=size*0.035,max_ray_distance=size*0.08,margin=8,**k); return np.array(im.pixels[:]).reshape(h,w,4)[::-1][...,:3].astype(np.float32)
        emit('col'); col=bake('EMIT',4); emit('pos'); pos=(bake('EMIT',1)-0.5)*10; emit(''); nor=bake('NORMAL',4,normal_space='TANGENT'); wn=bake('NORMAL',2,normal_space='OBJECT')*2-1
        ao=bake('AO',72)[...,0]; L0=shape(lo); out=[L0]
        for t in I['t'][1:]:
            q=lo.copy(); q.data=lo.data.copy(); bpy.context.scene.collection.objects.link(q); slim(q,t,False); only(q); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(80)); out.append(shape(q))
        np.savez(os.path.join(WORK,name+'.npz'),col=col,pos=pos,nor=nor,wn=wn,ao=ao,**{f'{a}{i}':v for i,L in enumerate(out) for a,v in zip('vi',L)}); print(name,[len(L[1])//3 for L in out],'tris',[len(L[0]) for L in out],'corners',flush=True)
    for k,I in ITEMS.items():
        if ONLY is None or k in ONLY: one(k,I)
# ---- the sheet: each piece's own picture, the ore painted in by where each texel lies in the stone; colours as light, not as on screen
LUM=np.array([0.3,0.6,0.1],np.float32); V3=lambda *c:np.array(c,np.float32)
def mix(a,b,t): t=t[...,None] if np.ndim(t)==2 else t; return a*(1-t)+b*t
def ridge(P,s,o=3): return np.abs(fb(P,s,o))
def cells(P,s):   # the nearest of scattered points: its number (0..1) and how near the edge to the next one is
    g=np.floor(P).astype(np.int64); d1=np.full(P.shape[:-1],9.0,np.float32); d2=d1.copy(); idn=np.zeros_like(d1)
    for i in (-1,0,1):
        for j in (-1,0,1):
            for k in (-1,0,1):
                a,b,c=g[...,0]+i,g[...,1]+j,g[...,2]+k; d=np.sqrt((a+h3(a,b,c,s)-P[...,0])**2+(b+h3(a,b,c,s+1)-P[...,1])**2+(c+h3(a,b,c,s+2)-P[...,2])**2); n=d<d1; d2=np.where(n,d1,np.minimum(d2,d)); idn=np.where(n,h3(a,b,c,s+3),idn); d1=np.where(n,d,d1)
    return idn,d2-d1
def turn(P,a,b): ca,sa,cb,sb=math.cos(a),math.sin(a),math.cos(b),math.sin(b); x=P[...,0]*ca+P[...,1]*sa; y=-P[...,0]*sa+P[...,1]*ca; z=P[...,2]; return np.stack([x,y*cb+z*sb,-y*sb+z*cb],-1)
def host(D,c,g=0.9,keep=0.25):   # the scan's own marks in the stone's colour, a little of its own colour kept
    col=D['col']; L=col@LUM; m=D['on']; mean=float(np.exp(np.log(np.maximum(L[m],1e-3)).mean())); d=np.clip(L/mean,0.15,4)**g; q=col/np.maximum(L,1e-3)[...,None]; return V3(*c)*d[...,None]*mix(np.ones_like(q),q/np.maximum(q[m].mean(0),1e-3),np.full(L.shape,keep,np.float32))
def seams(P,S,seed,warp=0.10):   # sheets of ore through the stone: each (which way it faces, how far out, how thick) -> how near the middle of one, over its thickness there
    r=np.full(P.shape[:-1],9.0,np.float32)
    for i,(n,c,w) in enumerate(S):
        n=np.array(n,float); n/=np.linalg.norm(n); f=np.abs(P@n.astype(np.float32)-c+warp*fb(P*1.9+i*7,seed+i,3)+0.028*fb(P*8+i*3,seed+40+i,2)); t=w*np.clip(0.62+0.75*fb(P*1.6+i*5,seed+80+i,2),0.10,1.7); r=np.minimum(r,f/np.maximum(t,1e-3))
    return r
def paint(name,D):   # -> colour, shine (0 dull, 0.35 wet or waxy, 1 metal), and how far each texel's slope is turned (two numbers)
    P=D['pos']; k=name[:4]; sd=int(name[-1])*50+7 if name[-1].isdigit() else 7; sh=np.zeros(P.shape[:2],np.float32); tl=np.zeros(P.shape[:2]+(2,),np.float32); up=D['wn'][...,2]; dust=sm(0.55,0.95,up+0.25*fb(P*4,3,2))
    if k=='gold':
        c=host(D,(0.135,0.118,0.100),0.95,0.35); W=[((0.55,0.25,0.80),0.62,0.075),((-0.62,0.2,0.62),0.30,0.060),((0.80,0.15,-0.25),-0.18,0.042),((0.1,0.3,0.95),0.98,0.055)] if name=='gold0' else [((-0.50,0.25,0.83),0.52,0.080),((0.70,0.2,0.55),0.42,0.060),((0.95,0.1,0.12),-0.32,0.045),((-0.15,0.35,0.9),0.95,0.050)]
        r=seams(P,W,sd); q=1-sm(0.82,1.08,r); near=1-sm(1.0,2.4,r)
        c=mix(c,c*V3(1.5,0.86,0.42),near*sm(-0.15,0.35,fb(P*5,sd+1,3))*0.85)   # rust in the stone beside it
        mk=np.clip(0.80+0.30*fb(P*7,sd+2,3)+0.10*fb(P*40,sd+3,2),0.35,1.2); Q=V3(0.66,0.63,0.57)*mk[...,None]; Q=mix(Q,V3(0.36,0.37,0.36),sm(0.15,0.5,fb(P*4.5,sd+4,2))*0.6); Q=mix(Q,V3(0.42,0.21,0.06),sm(0.02,0.0,np.abs(fb(P*9,sd+5,3))-0.02)*0.75); Q=mix(Q,V3(0.40,0.22,0.09),sm(0.55,0.95,r)*0.6); c=mix(c,Q,q); sh=np.maximum(sh,q*0.22)
        rich=sm(-0.30,0.25,fb(P*2.6,sd+6,2)); th=1-sm(0.050,0.076,ridge(P*np.array([9.5,9.5,7.5],np.float32),sd+7,3)); fl=sm(0.66,0.72,vn(P*38,sd+8))*sm(0.35,0.6,vn(P*9,sd+9)); nug=sm(0.69,0.74,vn(P*14,sd+10)+0.10*(vn(P*50,sd+16)-0.5))
        g=np.clip(np.maximum(np.maximum(th*rich,fl*(0.4+0.6*rich)),nug*rich),0,1)*(1-sm(0.62,0.98,r)); g=np.maximum(g,0.9*sm(0.80,0.84,vn(P*60,sd+11))*near*(1-q)*sm(0.0,0.3,fb(P*3,sd+12,2)))
        G=V3(0.98,0.60,0.105)*(0.80+0.50*vn(P*85,sd+13))[...,None]; c=mix(c,G,g); sh=np.maximum(sh,g); tl+=np.stack([vn(P*38,sd+14)-0.5,vn(P*38,sd+15)-0.5],-1)*(g*0.9)[...,None]
    elif k=='silv':
        c=host(D,(0.092,0.092,0.096),0.95,0.10); W=[((0.35,0.2,0.92),0.55,0.150),((-0.75,0.2,0.55),0.22,0.095),((0.9,0.2,0.2),0.35,0.06)] if name=='silv0' else [((-0.40,0.2,0.90),0.50,0.155),((0.72,0.2,0.62),0.45,0.095),((0.92,0.1,-0.2),-0.30,0.06)]
        r=seams(P,W,sd,0.08); q=1-sm(0.90,1.10,r); edge=sm(0.74,0.88,r)*q*sm(-0.25,0.25,fb(P*5.5,sd+20,2)); T=turn(P,0.5,0.7); idn,e=cells(T*np.array([30,30,22],np.float32),sd+3); idb,_=cells(T*np.array([11,11,8],np.float32),sd+5)
        M=V3(0.225,0.238,0.272)*(0.62+0.26*idn+0.42*idb)[...,None]; M=M*(0.70+0.30*sm(0.02,0.10,e))[...,None]; tar=sm(0.02,0.42,fb(P*4.2,sd+6,3)); M=mix(M,V3(0.050,0.044,0.052)*(0.7+0.7*idb)[...,None],tar*0.86); M=mix(M,V3(0.16,0.10,0.085),sm(0.25,0.55,fb(P*6,sd+7,2))*0.45)
        wire=(1-sm(0.018,0.036,ridge(P*9,sd+8,3)))*sm(0.05,0.35,fb(P*2.8,sd+9,2)); M=mix(M,V3(0.66,0.67,0.68),wire); c=mix(c,M,q); c=mix(c,V3(0.375,0.365,0.345)*(0.8+0.3*vn(P*30,sd+10))[...,None],edge*0.75); sh=np.maximum(q*(1-edge)*np.where(tar>0.5,0.55,0.86),wire*q)
        sp=sm(0.84,0.90,vn(P*26,sd+11))*(1-q)*sm(2.2,1.1,r)*0.7; c=mix(c,V3(0.20,0.21,0.24),sp); sh=np.maximum(sh,sp*0.8); tl+=np.stack([idn-0.5,h3((idn*9999).astype(np.int64),(idn*0).astype(np.int64),(idn*0).astype(np.int64),4)-0.5],-1)*(q*(1-edge)*0.75)[...,None]
    elif k=='iron':
        c=host(D,(0.150,0.088,0.062),0.9,0.35); T=turn(P,0.4 if name=='iron0' else -0.5,0.30 if name=='iron0' else -0.24); z=T[...,2]+0.055*fb(P*2.1,sd,3)+0.012*fb(P*9,sd+1,2); a=vn(np.stack([z*9.5,z*0+sd,z*0],-1),sd+2); b=vn(np.stack([z*27,z*0+sd,z*0],-1),sd+3); band=sm(0.44,0.54,a*0.66+b*0.34); on=sm(-0.42,-0.12,fb(P*1.25,sd+4,2)); L=D['lum']
        red=mix(V3(0.270,0.078,0.037),V3(0.175,0.046,0.027),vn(P*3.2,sd+21))*(0.62+0.5*L)[...,None]; dark=V3(0.050,0.041,0.042)*(0.55+0.6*L)[...,None]; o=mix(red,dark,band); o=mix(o,V3(0.265,0.118,0.040)*(0.6+0.45*L)[...,None],np.maximum(sm(0.22,0.60,fb(P*4.2,sd+5,3))*0.55,dust*0.15)); c=mix(c,o,on); sh=np.maximum(sh,on*band*0.20)
        idn,e=cells(P*np.array([12,12,12],np.float32),sd+6); lump=np.maximum(sm(0.02,0.30,fb(P*2.4,sd+7,2)),band*0.55)*on; K=mix(V3(0.034,0.027,0.028),V3(0.085,0.034,0.024),sm(0.12,0.0,e))*(0.75+0.8*idn)[...,None]; c=mix(c,K,lump*0.68); sh=np.maximum(sh,lump*0.30*sm(0.0,0.10,e)); tl+=np.stack([idn-0.5,vn(P*12,sd+8)-0.5],-1)*(lump*0.5)[...,None]
    elif k=='coal':
        c=host(D,(0.120,0.110,0.098),0.95,0.2); T=turn(P,0.2,0.16 if name=='coal0' else -0.12); z=T[...,2]+0.030*fb(P*2.0,sd,3)+0.006*fb(P*11,sd+1,2); zz=lambda f,s:vn(np.stack([z*f,z*0+sd,z*0],-1),s); seam=sm(0.33,0.40,zz(4.6,sd+2)*0.75+zz(13,sd+3)*0.25+0.30*sm(0.0,0.22,z)*sm(1.05,0.80,z)); part=sm(0.74,0.80,zz(26,sd+4))*sm(-0.5,0.1,fb(P*2.6,sd+22,2))
        co=np.stack([T[...,0]*6.5,T[...,1]*6.5,z*17],-1); i1,e=cells(co,sd+6); i2=h3((i1*65536).astype(np.int64),(i1*0).astype(np.int64),(i1*0).astype(np.int64),sd+7); bright=sm(0.45,0.60,zz(31,sd+8)*0.6+i1*0.4); L=D['lum']
        K=V3(0.0125,0.0125,0.0145)*(0.7+0.8*i1+0.3*L)[...,None]; K=mix(K,V3(0.030,0.029,0.029)*(0.6+0.5*L)[...,None],(1-bright)*0.8); K=K*(0.62+0.38*sm(0.0,0.09,e))[...,None]; blk=seam*(1-part*0.9); c=mix(c,c*V3(0.55,0.52,0.5),sm(0.1,0.5,fb(P*5,sd+9,2))*0.6); c=mix(c,K,blk); sh=np.maximum(sh,blk*(0.30+0.34*bright)); tl+=np.stack([i1-0.5,i2-0.5],-1)*(blk*0.55)[...,None]; c=mix(c,V3(0.150,0.098,0.056),part*seam*sm(0.15,0.5,fb(P*7,sd+10,2))*0.6)
    elif k=='rubb':
        c=host(D,(0.150,0.138,0.120),0.95,0.25); c=mix(c,V3(0.17,0.145,0.11),dust*0.30)
    elif k=='clay':
        x,y,z=P[...,0],P[...,1],P[...,2]; zz=z+0.035*np.sin(x*1.4+0.5)+0.020*fb(P*2.5,3,3)-0.05*np.maximum(0,y+0.2); w=vn(np.stack([zz*11,zz*0,zz*0],-1),5); w2=vn(np.stack([zz*31,zz*0,zz*0+4],-1),6); c=mix(V3(0.232,0.108,0.056),V3(0.290,0.165,0.085),sm(0.42,0.62,w)); c=mix(c,V3(0.180,0.158,0.136),sm(0.62,0.74,w2)*0.85); c=mix(c,V3(0.150,0.066,0.040),sm(0.30,0.18,w)*0.8); c=c*(0.86+0.30*(vn(P*6,8)*0.6+vn(P*22,9)*0.4))[...,None]
        top=sm(0.55,0.85,up)*sm(0.36,0.52,z); wet=(1-sm(0.34,0.62,z+0.10*fb(P*3,12,2)))*(1-top); wet=np.maximum(wet,(1-top)*0.55); c=mix(c,V3(0.370,0.252,0.168)*(0.80+0.30*vn(P*15,10))[...,None],top*0.92); lo=1-sm(0.02,0.22,z); c=c*(1-0.30*np.maximum(wet*0.8,lo))[...,None]; sm_=vn(np.stack([x*4+z*2,y*0,z*70+6*fb(P*3,14,2)],-1),11); c=c*(0.90+0.18*sm_)[...,None]; sh=wet*(0.30+0.14*vn(P*5,13)); tl[...,1]+=(sm_-0.5)*0.30*(1-top); D['dirt']=1
    else:   # dripstone: cream where water still runs, ochre and rust where it lingered, soot-brown in the hollows; at its foot and round its rim it is the cave's own stone
        x,y,z=P[...,0],P[...,1],P[...,2]; hang=k in('stal','curt'); q=turn(P,0.63,0.0)+0.09*np.stack([fb(P*2.7,41,3),fb(P*2.7,42,3),fb(P*2.7,43,3)],-1); run=fb(q*V3(8,8,0.9),31,4,0.62); fine=fb(q*V3(27,27,3.0),33,3,0.65); age=fb(q*V3(1.9,1.9,1.2),35,3); f2=fine
        c=mix(V3(0.495,0.420,0.318),V3(0.400,0.292,0.186),sm(-0.45,0.65,run+0.5*age)); c=mix(c,V3(0.590,0.540,0.445),sm(0.10,0.70,fine+0.3*run)*0.5); c=mix(c,V3(0.250,0.158,0.090),sm(0.20,0.85,age+0.45*run)*0.6); rib=vn(np.stack([z*0,z*(34 if k!='colm' else 17)+1.6*fb(P*2.4,36,2),z*0+2],-1),44)-0.5; c=c*(1+0.12*rib+0.16*(vn(P*41,37)-0.5)+0.10*(vn(P*90,38)-0.5))[...,None]
        base=sm(0.10,-0.10,-z if hang else z); base=np.maximum(base*0.9,sm(0.62,1.0,np.hypot(x,y*1.3))*(1 if k in('stag','stub','stal') else 0)*(sm(0.30,0.05,np.abs(z)))); base=np.maximum(base,sm(3.9,4.15,z)) if k=='colm' else base
        c=mix(c,V3(0.150,0.128,0.102)*(0.75+0.5*vn(P*9,39))[...,None],np.clip(sm(0.15,0.85,base*(0.95+0.5*run)+0.12*fine),0,1)*0.9); sh=np.clip(0.30+0.10*f2-0.18*base,0.05,0.42)
    return c,sh,tl
def place(items,W):
    at={}; H=max(4096,0); free=[(0,0,W,H)]
    for k in sorted(items,key=lambda k:(-items[k]['s'][1],-items[k]['s'][0])):
        w,h=items[k]['s']; b=min((r for r in free if r[2]>=w and r[3]>=h),key=lambda r:(r[1],r[0])); free.remove(b); x,y,fw,fh=b; at[k]=(x,y,w,h)
        if fw>w: free.append((x+w,y,fw-w,h))
        if fh>h: free.append((x,y+h,fw,fh-h))
    return at,max(y+h for x,y,w,h in at.values())
def srgb(x): x=np.clip(x,0,1); return np.where(x<0.0031308,x*12.92,1.055*x**(1/2.4)-0.055)
def record(V,ix,at,W,H,B):   # 16 bytes a corner: place, spare, slope, spot on the sheet
    x,y,w,h=at; mn=V[:,:3].min(0); sz=np.maximum(V[:,:3].max(0)-mn,1e-4); rec=np.zeros(len(V),dtype=[('p','<u2',3),('k','<u2'),('n','i1',4),('u','<u2',2)]); rec['p']=np.round((V[:,:3]-mn)/sz*65535); nn=V[:,3:6]/np.maximum(np.linalg.norm(V[:,3:6],axis=1,keepdims=True),1e-6); rec['n'][:,:3]=np.round(nn*127); rec['u']=np.round(np.clip(np.stack([(x+V[:,6]*w)/W,(y+V[:,7]*h)/H],1),0,1)*65535)
    while len(B)%4: B.append(0)
    o=len(B); B+=rec.tobytes(); i=len(B); B+=ix.astype('<u2').tobytes(); return [o,len(V),i,len(ix),*[round(float(v),4) for v in mn],*[round(float(v),4) for v in sz]]
def main():
    from PIL import Image
    OUT=sys.argv[4]; os.makedirs(OUT,exist_ok=True); W=2048; have={k:I for k,I in ITEMS.items() if os.path.exists(os.path.join(WORK,k+'.npz'))}; at,H=place(ITEMS,W); H=int(math.ceil(H/256)*256); C=np.zeros((H,W,3),np.uint8); N=np.zeros((H,W,3),np.uint8); N[...]=(128,128,0); J={}; B=bytearray()
    for k,I in have.items():
        z=np.load(os.path.join(WORK,k+'.npz')); D={a:z[a] for a in ('col','pos','nor','wn','ao')}; x,y,w,h=at[k]; D['on']=np.abs(D['pos']+5).sum(-1)>0.01; L=D['col']@LUM; m=D['on']; D['lum']=np.clip(L/max(1e-3,float(np.median(L[m]))),0.2,3) if L[m].max()>0 else np.ones_like(L)
        c,sh,tl=paint(k,D); ao=np.clip(D['ao'],0,1); a=0.34+0.66*ao**1.15; c=c*a[...,None]; C[y:y+h,x:x+w]=(srgb(c)*255+0.5).astype(np.uint8); n=D['nor'].copy(); nz=np.maximum(n[...,2:3]*2-1,0.25); q=(n[...,:2]*2-1)+tl*0.8; l=np.maximum(1,np.linalg.norm(q,axis=-1,keepdims=True)/0.92); q=q/l; N[y:y+h,x:x+w,:2]=np.clip((q*0.5+0.5)*255+0.5,0,255); N[y:y+h,x:x+w,2]=np.clip(sh,0,1)*255
        J[k]=[record(z['v%d'%i],z['i%d'%i],at[k],W,H,B) for i in range(3)]; print(k,[q[3]//3 for q in J[k]],'tris; size',J[k][0][7:],flush=True)
    Image.fromarray(C).save(os.path.join(OUT,'rocks.png')); Image.fromarray(C).save(os.path.join(OUT,'rocks.webp'),quality=74,method=6); N2=Image.fromarray(N).resize((W//2,H//2),Image.BOX); N2.save(os.path.join(OUT,'rocksn.jpg'),quality=84,subsampling=0); open(os.path.join(OUT,'rocks.bin'),'wb').write(B); json.dump(dict(w=W,h=H,items=J),open(os.path.join(OUT,'rocks.json'),'w'),separators=(',',':')); print('sheet',W,H,[(f,os.path.getsize(os.path.join(OUT,f))) for f in ('rocks.webp','rocksn.jpg','rocks.bin','rocks.json')])
if MODE=='sheet': main()
