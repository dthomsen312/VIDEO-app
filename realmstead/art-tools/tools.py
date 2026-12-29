# Tools and what one works at (edits174): a joiner's bench, a plane, a mallet, chisels, shavings; a pitchfork, a rake, a scythe, a besom; a grindstone and a
# wheelbarrow. Each is made by one function, once fine (its edges broken, its grain and rust from photographs and noise) and once slim: the slim one carries
# the picture of the fine one. Read by furniture.py, whose names it uses (bpy, math, np, Vector, noise, mesh, only, T). Blender's axes: z up, the front toward -y.
from mathutils import Matrix
import random
V3=Vector; I4=Matrix.Identity(4)
def at(x,y,z,rx=0,ry=0,rz=0): return Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')
class Make:
    def __init__(self,fine): self.fine=fine; self.P=[]; self.M={}; self.r=random.Random(7)
    # ---- what things are made of: colours as light. `edge`: where an edge is rubbed bright
    def edge(self,n,l,r):
        b=n.new('ShaderNodeBevel'); b.samples=6; b.inputs['Radius'].default_value=r; g=n.new('ShaderNodeNewGeometry'); d=n.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; l.new(b.outputs['Normal'],d.inputs[0]); l.new(g.outputs['Normal'],d.inputs[1])
        m=n.new('ShaderNodeMapRange'); m.inputs['From Min'].default_value=0.995; m.inputs['From Max'].default_value=0.86; l.new(d.outputs['Value'],m.inputs['Value']); return m.outputs['Result']
    def fog(self,n,l,s,lo,hi,det=4):   # patches: 0 below lo of a noise, 1 above hi
        c=n.new('ShaderNodeTexCoord'); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=s; t.inputs['Detail'].default_value=det; l.new(c.outputs['Object'],t.inputs['Vector']); m=n.new('ShaderNodeMapRange'); m.inputs['From Min'].default_value=lo; m.inputs['From Max'].default_value=hi; l.new(t.outputs['Fac'],m.inputs['Value']); return m.outputs['Result']
    def mix(self,n,l,f,a,b,mode='MIX',k=1.0):
        x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=mode
        if hasattr(f,'links'):
            if k!=1.0: q=n.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=k; l.new(f,q.inputs[0]); f=q.outputs[0]
            l.new(f,x.inputs['Factor'])
        else: x.inputs['Factor'].default_value=f
        for s,i in ((a,6),(b,7)):
            if hasattr(s,'links'): l.new(s,x.inputs[i])
            else: x.inputs[i].default_value=(*s,1)
        return x.outputs[2]
    def mat(self,k):
        if not self.fine: k='slim'
        if k in self.M: return self.M[k]
        m=bpy.data.materials.new(k); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; self.M[k]=m
        if k=='slim': return m
        W=dict(oak=('oak',(1.15,1.02,0.86),0.55),pale=('ash',(0.84,0.94,1.00),0.4),ash=('ash',(0.74,0.80,0.80),0.35),grey=('oak',(1.0,0.96,0.92),0.6),dark=('oak',(0.62,0.50,0.40),0.5),elm=('ash',(0.44,0.46,0.46),0.35)).get(k)
        if W:
            f,tint,bump=W; img=lambda q,sp:(lambda i:(setattr(i,'image',bpy.data.images.load(T(q))),setattr(i.image.colorspace_settings,'name',sp),i)[2])(n.new('ShaderNodeTexImage')); c=img(f+'.jpg','sRGB'); h=img(f+'h.png','Non-Color')
            q=n.new('ShaderNodeBump'); q.inputs['Strength'].default_value=bump; q.inputs['Distance'].default_value=0.003; l.new(h.outputs['Color'],q.inputs['Height']); l.new(q.outputs['Normal'],b.inputs['Normal'])
            x=self.mix(n,l,1.0,c.outputs['Color'],tint,'MULTIPLY'); x=self.mix(n,l,self.fog(n,l,7.0,0.45,0.75),x,(0.55,0.47,0.40),'MULTIPLY',0.75)   # handled and dirty in places
            x=self.mix(n,l,self.edge(n,l,0.005),x,(0.50,0.40,0.28),'MIX',0.45); l.new(x,b.inputs['Base Color']); return m
        if k=='end':   # sawn across the grain
            i=n.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(T('end.jpg')); x=self.mix(n,l,1.0,i.outputs['Color'],(0.62,0.52,0.42),'MULTIPLY'); l.new(x,b.inputs['Base Color']); return m
        if k in('iron','steel'):
            hot=k=='steel'; x=self.mix(n,l,self.fog(n,l,38.0,0.35,0.62),(0.060,0.056,0.053) if not hot else (0.17,0.165,0.16),(0.030,0.028,0.027) if not hot else (0.10,0.095,0.09)); ru=self.fog(n,l,22.0,0.52 if not hot else 0.60,0.70,6); x=self.mix(n,l,ru,x,(0.135,0.060,0.028),'MIX',0.85)
            x=self.mix(n,l,self.edge(n,l,0.004),x,(0.34,0.325,0.31),'MIX',0.7); l.new(x,b.inputs['Base Color']); q=n.new('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=-0.6; q.inputs[2].default_value=0.85; l.new(ru,q.inputs[0]); l.new(q.outputs[0],b.inputs['Metallic'])
            t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=60; c=n.new('ShaderNodeTexCoord'); l.new(c.outputs['Object'],t.inputs['Vector']); q=n.new('ShaderNodeBump'); q.inputs['Strength'].default_value=0.35; q.inputs['Distance'].default_value=0.002; l.new(t.outputs['Fac'],q.inputs['Height']); l.new(q.outputs['Normal'],b.inputs['Normal']); return m
        if k=='sand':   # a grindstone
            x=self.mix(n,l,self.fog(n,l,14.0,0.3,0.7,8),(0.40,0.36,0.30),(0.27,0.245,0.205)); x=self.mix(n,l,self.fog(n,l,120.0,0.55,0.7),x,(0.16,0.145,0.125),'MIX',0.6); l.new(x,b.inputs['Base Color']); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=90; c=n.new('ShaderNodeTexCoord'); l.new(c.outputs['Object'],t.inputs['Vector']); q=n.new('ShaderNodeBump'); q.inputs['Strength'].default_value=0.4; q.inputs['Distance'].default_value=0.003; l.new(t.outputs['Fac'],q.inputs['Height']); l.new(q.outputs['Normal'],b.inputs['Normal']); return m
        C=dict(hole=(0.008,0.006,0.005),wet=(0.035,0.040,0.040),cord=(0.24,0.165,0.085),twig=(0.095,0.060,0.036),twig2=(0.15,0.10,0.060),curl=(0.66,0.50,0.31),curl2=(0.56,0.40,0.235))[k]
        x=self.mix(n,l,self.fog(n,l,30.0,0.35,0.7),C,tuple(c*0.68 for c in C)); l.new(x,b.inputs['Base Color']); return m
    # ---- shapes; each has the grain of its wood along its own length
    def grain(self,o,ax,S):   # where each face lies on the photograph: along the piece, across it; its ends sawn
        d=o.data; uv=d.uv_layers.new(name='grain').data; a=V3(ax).normalized(); r=self.r; ou,ov=r.random(),r.random(); ends=len(d.materials)>1
        for p in d.polygons:
            t=a.cross(p.normal); e=t.length<0.45
            if e: t=V3((0,0,1)) if abs(a.z)<0.9 else V3((1,0,0)); t=(t-a*t.dot(a)).normalized(); s=a.cross(t)
            else: t.normalize()
            if e and ends: p.material_index=1
            for li,vi in zip(p.loop_indices,p.vertices):
                c=d.vertices[vi].co
                uv[li].uv=((0.5+c.dot(s)/0.30,0.5+c.dot(t)/0.30) if e else (ou+c.dot(a)/S,ov+c.dot(t)/S))
    def put(self,o,mat,M=I4,ax=None,S=0.9,smooth=False,kind=0):
        if self.fine:
            wood=mat in('oak','pale','ash','grey','dark','elm')
            if wood: o.data.materials.append(self.mat('end'))
            if ax is not None: self.grain(o,ax,S)
        for p in o.data.polygons: p.use_smooth=smooth
        o.data.transform(M); self.P.append((o,kind)); return o
    def box(self,mat,x0,x1,y0,y1,z0,z1,ax=(1,0,0),bev=0.004,M=I4,S=0.9,sh=None):   # a squared piece; sh(x,y,z): its corners moved
        v=[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]; v=[sh(*p) for p in v] if sh else v
        o=mesh('box',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],self.mat(mat),False)
        if self.fine and bev: only(o); m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=3; bpy.ops.object.modifier_apply(modifier='b')
        return self.put(o,mat,M,ax,S)
    def poly(self,mat,Q,t,ax=(1,0,0),bev=0.003,M=I4,S=0.9,smooth=False):   # an outline in x and z, t thick along y, its middle at y 0
        n=len(Q); v=[(x,-t/2,z) for x,z in Q]+[(x,t/2,z) for x,z in Q]; ar=sum(Q[i][0]*Q[(i+1)%n][1]-Q[(i+1)%n][0]*Q[i][1] for i in range(n)); q=list(range(n)); q=q if ar>0 else q[::-1]
        f=[tuple(q),tuple(i+n for i in q[::-1])]+[(q[(i+1)%n],q[i],q[i]+n,q[(i+1)%n]+n) for i in range(n)]; o=mesh('poly',v,f,self.mat(mat),False)
        if self.fine and bev: only(o); m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=3; m.limit_method='ANGLE'; m.angle_limit=math.radians(28); bpy.ops.object.modifier_apply(modifier='b')
        return self.put(o,mat,M,ax,S,smooth)
    def rod(self,mat,L,r,lo=5,hi=16,M=I4,S=0.5,cap=True,flat=1.0,wob=0.0):   # round, along the points L, r thick (one number or one a point); flat: thinner one way
        A=[V3(p) for p in L]; R=list(r) if hasattr(r,'__len__') else [r]*len(A)
        if self.fine and len(A)>2:   # the bends drawn smooth
            B=[];Q=[]; m=6
            for i in range(len(A)-1):
                p0,p1,p2,p3=A[max(0,i-1)],A[i],A[i+1],A[min(len(A)-1,i+2)]
                for e in range(m): u=e/m; B.append(0.5*((2*p1)+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3)); Q.append(R[i]+(R[i+1]-R[i])*u)
            A=B+[A[-1]]; R=Q+[R[-1]]
        k=hi if self.fine else lo; v=[]; rings=[]; u=None; run=0; T0=[]; ln=[]
        for i,p in enumerate(A):
            d=(A[min(i+1,len(A)-1)]-A[max(i-1,0)]).normalized(); u=(u-d*u.dot(d)).normalized() if u is not None else (V3((0,1,0)) if abs(d.y)<0.9 else V3((1,0,0))).cross(d).normalized(); w=d.cross(u); run+=(p-A[i-1]).length if i else 0; ln.append(run)
            e=(1+wob*noise.noise(p*9)) if self.fine and wob else 1; k2=1.0 if self.fine else 1/math.cos(math.pi/k)**0.5; v+=[p+(u*math.cos(j/k*2*math.pi)+w*math.sin(j/k*2*math.pi)*flat)*R[i]*e*k2 for j in range(k)]
        n=len(A); f=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n-1) for j in range(k)]
        if cap: f+=[tuple(range(k))[::-1],tuple((n-1)*k+j for j in range(k))]
        o=mesh('rod',[tuple(p) for p in v],f,self.mat(mat),True); d=o.data
        if self.fine:
            if mat in('oak','pale','ash','grey','dark','elm'): d.materials.append(self.mat('end'))
            uv=d.uv_layers.new(name='grain').data; ou,ov=self.r.random(),self.r.random()
            for p in d.polygons:
                e=len(p.vertices)>4
                if e and len(d.materials)>1: p.material_index=1
                js=[vi%k for vi in p.vertices]; wrap=max(js)-min(js)>1
                for li,vi in zip(p.loop_indices,p.vertices):
                    i,j=divmod(vi,k); j=j+k if wrap and j==0 else j; uv[li].uv=(0.5+0.10*math.cos(j/k*6.2832),0.5+0.10*math.sin(j/k*6.2832)) if e else (ou+ln[i]/S,ov+j/k*2*math.pi*max(R)/S)
        for p in d.polygons: p.use_smooth=len(p.vertices)==4
        d.transform(M); self.P.append((o,0)); return o
    def turn(self,mat,Q,lo=6,hi=28,M=I4,S=0.4):   # turned on a lathe about z: Q of (radius, height)
        return self.rod(mat,[(0,0,z) for r,z in Q],[r for r,z in Q],lo,hi,M,S) if not self.fine else self._turn(mat,Q,hi,M,S)
    def _turn(self,mat,Q,k,M,S):
        v=[(r*math.cos(j/k*2*math.pi),r*math.sin(j/k*2*math.pi),z) for r,z in Q for j in range(k)]; n=len(Q); f=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n-1) for j in range(k)]+[tuple(range(k))[::-1],tuple((n-1)*k+j for j in range(k))]
        o=mesh('turn',v,f,self.mat(mat),True); only(o); m=o.modifiers.new('b','BEVEL'); m.width=0.0015; m.segments=2; m.limit_method='ANGLE'; m.angle_limit=math.radians(35); bpy.ops.object.modifier_apply(modifier='b'); o=self.put(o,mat,M,(0,0,1),S,True); self.round(o,M,S); return o
    def round(self,o,M,S):   # (its photograph laid round it, not face by face)
        d=o.data; uv=d.uv_layers['grain'].data; I=M.inverted(); ou,ov=self.r.random(),self.r.random(); R=max(math.hypot(*(I@v.co)[:2]) for v in d.vertices)
        for p in d.polygons:
            if p.material_index==1: continue
            q=[I@d.vertices[i].co for i in p.vertices]; m=sum((V3((c.x,c.y,0)) for c in q),V3((0,0,0))); a0=math.atan2(m.y,m.x)
            for li,c in zip(p.loop_indices,q): b=math.atan2(c.y,c.x)-a0 if math.hypot(c.x,c.y)>1e-6 else 0; b=(b+PI)%(2*PI)-PI; uv[li].uv=(ou+c.z/S,ov+(a0+b)*R/S)
    def blade(self,mat,A,B,t,M=I4):   # between a back (A, t thick) and an edge (B, sharp): two bevelled sides
        if self.fine:
            def fine(L):
                L=[V3(p) for p in L]; o=[]
                for i in range(len(L)-1):
                    p0,p1,p2,p3=L[max(0,i-1)],L[i],L[i+1],L[min(len(L)-1,i+2)]
                    for e in range(8): u=e/8; o.append(0.5*((2*p1)+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3))
                return o+[L[-1]]
            A,B=fine(A),fine(B)
        A=[V3(p) for p in A]; B=[V3(p) for p in B]; n=len(A); y=V3((0,t/2,0)); v=[]
        for a,b in zip(A,B): v+=[a-y,a+y,b]
        f=[]
        for i in range(n-1): q=i*3; f+=[(q,q+2,q+5,q+3),(q+1,q+4,q+5,q+2),(q,q+3,q+4,q+1)]
        f+=[(0,1,2),((n-1)*3,(n-1)*3+2,(n-1)*3+1)]; o=mesh('blade',[tuple(p) for p in v],f,self.mat(mat),False); only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); return self.put(o,mat,M,None)
PI=math.pi
def tool(k,fine):
    K=Make(fine); box,poly,rod,turn,blade=K.box,K.poly,K.rod,K.turn,K.blade; X=(1,0,0); Y=(0,1,0); Z=(0,0,1)
    if k=='bench':   # a joiner's bench: a thick front plank, a tray behind it, a vise on its left leg, a holdfast through the top, a shelf below
        box('pale',-0.77,0.77,-0.33,0.02,0.812,0.91,X,0.007,S=1.3); box('oak',-0.735,0.735,0.02,0.285,0.838,0.858,X,0.002,S=1.1); box('oak',-0.77,0.77,0.285,0.325,0.80,0.912,X,0.004,S=1.1)
        for s in (-1,1): box('oak',*sorted((s*0.77,s*0.735)),0.02,0.285,0.812,0.911,Y,0.003)
        for s in (-1,1):
            box('oak',s*0.60-0.0475,s*0.60+0.0475,-0.325,-0.23,0,0.812,Z,0.006); box('oak',s*0.60-0.0425,s*0.60+0.0425,0.215,0.30,0,0.812,Z,0.006); box('oak',s*0.60-0.022,s*0.60+0.022,-0.23,0.215,0.13,0.215,Y); box('oak',s*0.60-0.022,s*0.60+0.022,-0.23,0.215,0.69,0.79,Y)
        for y in (-0.30,0.236): box('oak',-0.5525,0.5525,y,y+0.045,0.12,0.22,X)
        for i in range(5): y=-0.31+i*0.121; box('grey',-0.60+0.008*(i%2),0.60-0.01*((i+1)%2),y,y+0.113,0.2205,0.242+0.002*(i%2),X,0.003) if 0<i<4 else box('grey',-0.55,0.55,y,y+0.113,0.2205,0.242,X,0.003)
        q=[(-0.085,0.05),(0.085,0.05),(0.085,0.80)]+[(0.085*math.cos(a),0.80+0.085*math.sin(a)) for a in ((PI*j/12 for j in range(1,12)) if fine else (PI*j/4 for j in range(1,4)))]+[(-0.085,0.80)]
        poly('elm',q,0.052,Z,0.006,at(-0.60,-0.366,0)); rod('elm',[(-0.60,-0.33,0.62),(-0.60,-0.40,0.62)],0.027,6,20); turn('elm',[(0.030,0),(0.047,0.004),(0.047,0.052),(0.036,0.062)],7,28,at(-0.60,-0.392,0.62,PI/2)); c,s=math.cos(1.05),math.sin(1.05); rod('ash',[(-0.60-c*0.17,-0.424,0.62-s*0.17),(-0.60+c*0.17,-0.424,0.62+s*0.17)],0.0115,5,16)
        for e in (-1,1): turn('ash',[(0.010,-0.012),(0.019,-0.008),(0.019,0.008),(0.010,0.012)],5,20,at(-0.60+e*c*0.17,-0.424,0.62+e*s*0.17,0,PI/2-1.05))
        box('elm',-0.68,-0.655,-0.20,-0.17,0.90,0.94,Z,0.003); rod('iron',[(0.44,-0.13,0.86),(0.44,-0.13,1.04),(0.435,-0.13,1.075),(0.40,-0.135,1.10),(0.34,-0.142,1.085),(0.285,-0.15,1.01),(0.272,-0.152,0.965)],[0.0105,0.0105,0.0110,0.0115,0.0110,0.0105,0.0095],5,14); poly('iron',[(-0.03,0),(0.03,0),(0.022,0.012),(-0.022,0.012)],0.045,X,0.002,at(0.268,-0.153,0.9355,0,0,0.12)); box('pale',0.13,0.36,-0.21,-0.10,0.9105,0.935,X,0.002)   # (a block held fast)
        if fine:
            for i in range(6): x=-0.45+i*0.2; box('hole',x-0.011,x+0.011,-0.296,-0.274,0.9085,0.9106,X,0)
            for i in range(5): box('hole',-0.606,-0.594,-0.3935,-0.3915,0.14+i*0.07,0.152+i*0.07,X,0)
    elif k=='plane':   # a wooden jack plane, its iron wedged in
        poly('elm',[(-0.135,0),(0.135,0),(0.135,0.050),(0.122,0.066),(-0.122,0.066),(-0.135,0.050)],0.066,X,0.0035,S=0.6); a=0.80; M=at(0.028,0,0.012,0,-a)
        if fine: box('hole',-0.052,0.060,-0.024,0.024,0.0655,0.0668,X,0)
        box('steel',-0.0022,0.0022,-0.023,0.023,0.02,0.170,Z,0.0008,M); box('ash',0.0025,0.020,-0.0225,0.0225,0.03,0.148,Z,0.003,M,sh=lambda x,y,z:(0.0025+(x-0.0025)*(0.45+0.55*(z-0.03)/0.118),y,z))
        poly('elm',[(-0.122,0.062),(-0.066,0.062),(-0.072,0.090),(-0.079,0.118),(-0.066,0.140),(-0.084,0.150),(-0.112,0.142),(-0.108,0.118),(-0.102,0.092)],0.026,Z,0.007,S=0.5); rod('elm',[(0.092,0,0.060),(0.092,0,0.080),(0.100,0,0.098),(0.114,0,0.110)],[0.0125,0.0115,0.0115,0.0075],5,16)
    elif k=='mallet':   # a joiner's mallet, head up
        poly('elm',[(-0.082,0.245),(0.082,0.245),(0.072,0.345),(-0.072,0.345)],0.072,X,0.006,S=0.5); box('ash',-0.016,0.016,-0.011,0.011,0,0.356,Z,0.005,S=0.5,sh=lambda x,y,z:(x*(0.80+0.20*z/0.356),y,z))
    elif k=='chisel':   # handle up
        turn('ash',[(0.0085,0.130),(0.0115,0.150),(0.0148,0.190),(0.0150,0.215),(0.0125,0.245),(0.0095,0.252)],6,24); turn('iron',[(0.0112,0.122),(0.0112,0.140)],6,24); rod('steel',[(0,0,0.128),(0,0,0.092)],[0.0065,0.0055],4,14); box('steel',-0.0105,0.0105,-0.003,0.003,0,0.095,Z,0.0008,sh=lambda x,y,z:(x*(0.62 if z>0.05 else 1),y if z>0.05 or y>0 else 0.0024,z))
    elif k=='curls':   # shavings
        R=random.Random(3)
        for i in range(22):
            a,d=R.random()*6.283,0.17*math.sqrt(R.random()); r0=0.010+0.009*R.random(); n=34 if fine else 7; tn=0.9+1.3*R.random(); w=0.009+0.011*R.random(); M=at(d*math.cos(a)*1.25,d*math.sin(a)*0.8,r0*1.05+0.012*(i%4==0),0,0,R.random()*3.14); v=[];f=[]
            for j in range(n+1): t=j/n; th=t*tn*6.283; r=r0*(0.45+0.75*t); v+=[(r*math.cos(th),-w,r*math.sin(th)),(r*math.cos(th),w+0.004*math.sin(t*9+i),r*math.sin(th))]
            for j in range(n): f.append((j*2,j*2+1,j*2+3,j*2+2))
            o=mesh('curl',v,f,K.mat('curl' if i%3 else 'curl2'),True); only(o); m=o.modifiers.new('t','SOLIDIFY'); m.thickness=0.0009 if fine else 0.0011; m.offset=0; bpy.ops.object.modifier_apply(modifier='t'); K.put(o,'curl',M,None,smooth=True)
    elif k=='fork':   # a hay fork, tines up
        rod('ash',[(0,0,0),(0.004,0,0.45),(-0.004,0,0.9),(0,0,1.32)],[0.0165,0.0170,0.0165,0.0150],6,18,wob=0.06); rod('iron',[(0,0,1.27),(0,0,1.38),(0,0,1.40)],[0.0195,0.0175,0.011],6,18)
        for s in (-1,0,1): rod('iron',[(0,0,1.385),(s*0.055,-0.004,1.405),(s*0.088,-0.012,1.46),(s*0.095,-0.026,1.56),(s*0.093,-0.020,1.66),(s*0.090,0.004,1.73)] if s else [(0,0,1.39),(0,-0.012,1.47),(0,-0.026,1.57),(0,-0.020,1.67),(0,0.004,1.74)],[0.0085,0.0085,0.008,0.0072,0.0055,0.0015] if s else [0.0085,0.008,0.0072,0.0055,0.0015],4,12)
    elif k=='rake':   # a wooden hay rake, head up
        rod('ash',[(0,0,0),(0.006,0,0.6),(-0.004,0,1.2),(0,0,1.66)],[0.0155,0.0160,0.0155,0.0140],6,18,wob=0.06); box('grey',-0.33,0.33,-0.021,0.021,1.64,1.682,X,0.006,S=0.6)
        for s in (-1,1): rod('ash',[(0,-0.004,1.27),(s*0.09,-0.006,1.44),(s*0.215,0,1.65)],0.0068,4,12)
        for i in range(11): x=-0.30+i*0.06; rod('ash',[(x,0.018,1.661),(x,-0.055,1.660),(x,-0.108,1.656)],[0.0075,0.0068,0.0042],4,10)
    elif k=='scythe':   # as it hangs: the snath upright, the blade across the top
        rod('ash',[(0,0,0),(0.030,0,0.30),(0.028,0,0.62),(-0.012,0,1.0),(-0.030,0,1.30),(-0.012,0,1.52)],[0.0165,0.0175,0.0180,0.0175,0.0170,0.0165],6,18,wob=0.05)
        for z,x in ((0.36,0.03),(0.86,0.0)): rod('elm',[(x,-0.010,z),(x,-0.075,z+0.004)],0.008,4,12); rod('elm',[(x-0.012,-0.078,z-0.060),(x-0.012,-0.080,z),(x-0.012,-0.078,z+0.062)],[0.0125,0.0145,0.0120],5,16)
        rod('iron',[(-0.014,0,1.455),(-0.012,0,1.475)],0.021,6,18); rod('iron',[(-0.012,0,1.50),(-0.012,0,1.515)],0.021,6,18); rod('iron',[(-0.012,-0.012,1.46),(-0.004,-0.016,1.505),(0.05,-0.012,1.538)],0.0065,4,12)
        A=[(0.03,-0.012,1.552),(0.17,-0.012,1.598),(0.34,-0.012,1.608),(0.52,-0.012,1.572),(0.68,-0.012,1.488),(0.79,-0.012,1.372)]; B=[(0.035,-0.012,1.505),(0.17,-0.012,1.532),(0.335,-0.012,1.538),(0.50,-0.012,1.508),(0.655,-0.012,1.442),(0.79,-0.012,1.370)]; blade('steel',A,B,0.006)
    elif k=='besom':   # a birch broom, its twigs down
        rod('ash',[(0,0,0.34),(0.004,0,0.75),(-0.003,0,1.1),(0,0,1.42)],[0.0150,0.0155,0.0150,0.0135],6,18,wob=0.08)
        if fine:
            R=random.Random(5)
            for i in range(230):
                a=R.random()*6.283; q=math.sqrt(R.random()); r0=0.034*q; r1=(0.105*q+0.008*R.random()); z1=0.0+0.05*R.random(); b=a+R.uniform(-0.25,0.25); rod('twig' if i%3 else 'twig2',[(r0*math.cos(a),r0*math.sin(a),0.53+0.03*R.random()),((r0*0.55+r1*0.45)*math.cos(a),(r0*0.55+r1*0.45)*math.sin(a),0.29),(r1*math.cos(b),r1*math.sin(b),z1)],[0.0026,0.0023,0.0013],4,4)
            for z in (0.505,0.445): rod('cord',[(0.0375*math.cos(j/24*6.2832),0.0375*math.sin(j/24*6.2832),z+0.004*math.sin(j)) for j in range(25)],0.0052,5,6,cap=False)
        else: rod('twig',[(0,0,0.0),(0,0,0.11),(0,0,0.30),(0,0,0.445),(0,0,0.555)],[0.098,0.094,0.066,0.041,0.037],9)
    elif k=='grind':   # a grindstone in its frame, a trough of water under it, a crank
        n=40 if fine else 16; rod('sand',[(0,-0.045,0.665),(0,0.045,0.665)],0.285,n,64); rod('iron',[(0,-0.235,0.665),(0,0.17,0.665)],0.0125,5,16)
        for y in (-0.115,0.115): box('oak',-0.50,0.50,y-0.028,y+0.028,0.585,0.655,X,0.005); [box('oak',-0.035,0.035,-0.032,0.032,0,0.62,Z,0.005,at(s*0.40,y,0),sh=lambda x,yy,z,s=s,y=y:(x+s*0.10*(1-z/0.62),yy+(0.07 if y>0 else -0.07)*(1-z/0.62),z)) for s in (-1,1)]
        for s in (-1,1): box('oak',s*0.455-0.03,s*0.455+0.03,-0.087,0.087,0.592,0.648,Y,0.004); box('oak',s*0.452-0.018,s*0.452+0.018,-0.155,0.155,0.20,0.25,Y,0.004)
        poly('grey',[(-0.30,0.375),(-0.27,0.30),(0.27,0.30),(0.30,0.375),(0.30,0.455),(-0.30,0.455)],0.172,X,0.006)
        if fine: box('wet',-0.275,0.275,-0.066,0.066,0.4545,0.4562,X,0)
        rod('iron',[(0,-0.225,0.665),(0.020,-0.232,0.665),(0.155,-0.235,0.60),(0.170,-0.238,0.59)],0.0115,5,14); rod('ash',[(0.165,-0.235,0.592),(0.165,-0.345,0.592)],[0.017,0.0155],6,18)
    elif k=='barrow':   # a barrow of one wheel, resting on it and on two legs; its handles toward -x
        W=at(0.70,0,0.215,PI/2); n=28 if fine else 14; [poly('oak',q,0.048,X,0.002,at(0.70,0,0.215,0,0.35)) for q in ([[(0.2*math.cos(a),0.2*math.sin(a)) for a in [A+(B-A)*i/12 for i in range(13)]] for A,B in ((0.30,PI-0.30),(PI+0.30,2*PI-0.30))]+[[(0.2*math.cos(a),0.2*math.sin(a)) for a in [A+(B-A)*i/6 for A,B in ((-0.285,0.285),(PI-0.285,PI+0.285)) for i in range(7)]]] if fine else [[(0.2*math.cos(i/14*2*PI),0.2*math.sin(i/14*2*PI)) for i in range(14)]])]; rod('iron',[(0.70,-0.026,0.215),(0.70,0.026,0.215)],0.2145,n,48,cap=False); rod('iron',[(0.70,-0.026,0.215),(0.70,-0.0245,0.215)],[0.2145,0.196],n,48,cap=False); rod('iron',[(0.70,0.026,0.215),(0.70,0.0245,0.215)],[0.2145,0.196],n,48,cap=False)
        for s in (-1,1): turn('elm',[(0.045,-0.052),(0.052,-0.046),(0.052,-0.024)] if s<0 else [(0.052,0.024),(0.052,0.046),(0.045,0.052)],8,28,W)
        rod('iron',[(0.70,-0.115,0.215),(0.70,0.115,0.215)],0.0125,5,14)
        for s in (-1,1):
            A=V3((0.80,s*0.085,0.215)); B=V3((-0.78,s*0.285,0.515)); d=B-A; L=d.length; e=d.normalized(); u=V3((0,0,1)); u=(u-e*u.dot(e)).normalized(); w=e.cross(u); M=Matrix((( e.x,w.x,u.x,A.x),(e.y,w.y,u.y,A.y),(e.z,w.z,u.z,A.z),(0,0,0,1))); box('ash',0,L-0.24,-0.024,0.024,-0.028,0.028,X,0.006,M); rod('ash',[(L-0.25,0,0),(L-0.10,0,0),(L,0,0)],[0.026,0.020,0.021],6,18,M)
            q=A+e*1.12; box('oak',q.x-0.025,q.x+0.025,q.y+s*0.012-0.022,q.y+s*0.012+0.022,0,q.z+0.01,Z,0.005)
            for h in (0.30,0.86): q=A+e*h; box('oak',q.x-0.02,q.x+0.02,q.y+s*0.030-0.012,q.y+s*0.030+0.012,q.z-0.03,q.z+0.235,Z,0.004)
            a=A+e*0.22; b=A+e*1.02; g=b-a; ll=g.length; g=g.normalized(); w2=g.cross(u); Q=lambda up:Matrix(((g.x,w2.x,u.x,a.x),(g.y,w2.y,u.y,a.y+s*0.010),(g.z,w2.z,u.z,a.z+up),(0,0,0,1))); [box('grey',0,ll,-0.009,0.009,0,0.088,X,0.003,Q(up)) for up in (0.040,0.138)]
        e=(V3((-0.78,0,0.515))-V3((0.80,0,0.215))).normalized(); up=V3((-e.z*-1,0,0)); th=math.atan2(0.30,1.58)
        for i in range(8): h=0.24+i*0.098; x=0.80-h*math.cos(th); z=0.215+h*math.sin(th); hw=0.085+h/1.62*0.20+0.030; box('grey',-0.046,0.046,-hw,hw,0.0285,0.0465,Y,0.003,at(x,0,z,0,th))
        x=0.80-0.20*math.cos(th); z=0.215+0.20*math.sin(th); [box('grey',-0.010,0.010,-0.150-i*0.012,0.150+i*0.012,0.03+i*0.098,0.123+i*0.098,Y,0.003,at(x,0,z,0,th+0.24)) for i in range(3)]
    else: raise Exception(k)
    return K.P
