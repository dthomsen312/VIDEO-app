import numpy as np,math,cairocffi as C
from PIL import Image,ImageFilter
from scipy import ndimage as ni
U='/home/claude/art/usn/ultimate-stylized-nature/'; import glob
F={f.split('/')[-1][:-4]:f for f in glob.glob(U+'**/*.png',recursive=True)}
S=512; R=np.random.default_rng(4)
def rs(im): return np.asarray(im.resize((S,S),Image.LANCZOS)).astype(float)/255
def bleed(a):
    # colour runs out past the edges, so no dark rim shows when the picture is drawn small
    m=a[...,3]>0.5; i=ni.distance_transform_edt(~m,return_distances=False,return_indices=True); a[...,:3]=a[...,:3][i[0],i[1]]; return a
def leafshade(name,vein=0.1):
    # each leaf on its own: a light rib, one half a little darker, the stalk end deeper than the tip
    a=np.asarray(Image.open(F[name]).convert('RGBA').resize((1024,1024),Image.LANCZOS)).astype(float)/255; lb,n=ni.label(a[...,3]>0.4); v=np.full(a.shape[:2],0.8)
    for k in range(1,n+1):
        y,x=np.nonzero(lb==k); 
        if len(y)<60: continue
        c=np.array([x.mean(),y.mean()]); p=np.stack([x,y],1)-c; w,V=np.linalg.eigh(np.cov(p.T)); ax=V[:,1]; 
        if np.dot(ax,c-512)<0: ax=-ax
        t=p@ax; s=p@np.array([-ax[1],ax[0]]); t=(t-t.min())/(np.ptp(t)+1e-6); sw=np.abs(s).max()+1e-6; s=s/sw
        g=0.62+0.3*t+0.1*np.tanh(s*6)*-1+vein*np.exp(-(s*9)**2)+0.05*np.cos((t*9+np.abs(s)*3.2)*math.pi)*(1-np.exp(-(s*5)**2))+R.uniform(-.07,.07); v[y,x]=g
    o=np.dstack([v,v,v,a[...,3]]); o=np.asarray(Image.fromarray((np.clip(bleed(o),0,1)*255).astype('u1')).resize((S,S),Image.LANCZOS)).astype(float)/255; return o
def grey(name):
    a=rs(Image.open(F[name]).convert('RGBA')); l=a[...,:3]@np.array([.3,.59,.11]); m=a[...,3]>.5; l=l/np.quantile(l[m],.9); a[...,:3]=np.clip(0.2+0.75*l,0,1)[...,None]; return bleed(a)
def canvas():
    s=C.ImageSurface(C.FORMAT_ARGB32,S*2,S*2); c=C.Context(s); c.scale(S*2,S*2); c.set_line_cap(C.LINE_CAP_ROUND); return s,c
def done(s):
    a=np.frombuffer(bytes(s.get_data()),'u1').reshape(S*2,S*2,4).astype(float)/255; al=a[...,3:]; rgb=a[...,2::-1]/np.maximum(al,1e-3); o=np.dstack([np.clip(rgb,0,1),al[...,0]]); o=bleed(o); return np.asarray(Image.fromarray((o*255).astype('u1')).resize((S,S),Image.LANCZOS)).astype(float)/255
def leaf(c,x,y,a,L,W,col,hi=None):
    c.save(); c.translate(x,y); c.rotate(a); c.move_to(0,0); c.curve_to(L*.3,-W,L*.75,-W*.8,L,0); c.curve_to(L*.75,W*.8,L*.3,W,0,0); g=C.LinearGradient(0,0,L,0); hi=hi or tuple(min(1,q*1.35) for q in col); g.add_color_stop_rgb(0,*[q*.75 for q in col]); g.add_color_stop_rgb(1,*hi); c.set_source(g); c.fill(); c.move_to(0,0); c.line_to(L*.9,0); c.set_line_width(W*.12); c.set_source_rgba(1,1,1,.22); c.stroke(); c.restore()
def stalk(c,x0,y0,x1,y1,w,col,b=0.0):
    c.move_to(x0,y0); c.curve_to(x0+b,y0+(y1-y0)*.4,x1-b*.5,y0+(y1-y0)*.7,x1,y1); c.set_line_width(w); c.set_source_rgb(*col); c.stroke()
def willow():
    s,c=canvas(); stalk(c,.5,0,.5,1,.012,(.45,.4,.3))
    for i in range(34):
        y=i/34*.97+.01; sd=1 if i%2 else -1; leaf(c,.5,y,math.pi/2-sd*(.55+R.random()*.35),.2+.08*R.random(),.022,(.68+.14*R.random(),)*3)
    return done(s)
def fern():
    s,c=canvas(); stalk(c,.5,1,.5,.02,.012,(.5,.45,.32))
    for i in range(17):
        t=i/17; y=.97-t*.93; L=.46*math.sin(min(1,(t*1.25+.28))*math.pi*.5)*(1-t)**.55+.02
        for sd in (1,-1):
            a0=-math.pi/2+sd*(1.12-.35*t); n=9
            for k in range(n):
                q=k/n; px=.5+math.cos(a0)*L*q; py=y+math.sin(a0)*L*q; l=L*.15*(1-q)**.6+.006
                for s2 in (1,-1): leaf(c,px,py,a0+s2*.9,l,l*.3,(.62+.16*R.random(),)*3)
            c.move_to(.5,y); c.line_to(.5+math.cos(a0)*L,y+math.sin(a0)*L); c.set_line_width(.004); c.set_source_rgb(.6,.6,.5); c.stroke()
    return done(s)
def wheat():
    s,c=canvas()
    for i in range(11):
        x=.08+i*.084+R.uniform(-.02,.02); tx=x+R.uniform(-.07,.07); ty=.1+.16*R.random(); stalk(c,x,1.02,tx,ty+.16,.007,(.66,.64,.6),R.uniform(-.03,.03))
        for k in range(8):
            y=ty+.17-k*.021
            for sd in (1,-1): leaf(c,tx,y,-math.pi/2+sd*.42,.048,.011,(.82+.1*R.random(),)*3)
            c.move_to(tx,y); c.line_to(tx+R.uniform(-.03,.03),y-.1); c.set_line_width(.0022); c.set_source_rgb(.95,.95,.9); c.stroke()
        if i%2: leaf(c,x,.8-.2*R.random(),-math.pi/2+R.uniform(-.7,.7),.3,.012,(.6,)*3)
    return done(s)
def reed():
    s,c=canvas()
    for i in range(16):
        x=.12+i*.05+R.uniform(-.02,.02); a=-math.pi/2+(x-.5)*.5+R.uniform(-.12,.12); L=.55+.4*R.random(); g=R.random(); leaf(c,x,1.01,a,L,.016,(.2+.08*g,.33+.1*g,.14+.04*g),(.5+.1*g,.6,.28))
    for x,h in ((.34,.1),(.52,.03),(.7,.14)):
        stalk(c,x,1,x+.02,h,.008,(.42,.46,.24)); c.move_to(x+.018,h+.05); c.line_to(x+.02,h+.2); c.set_line_width(.032); c.set_source_rgb(.33,.2,.1); c.stroke(); c.move_to(x+.012,h+.06); c.line_to(x+.013,h+.19); c.set_line_width(.008); c.set_source_rgb(.5,.33,.18); c.stroke()
    return done(s)
def flax():
    s,c=canvas()
    for i in range(10):
        x=.1+i*.088+R.uniform(-.02,.02); tx=x+R.uniform(-.08,.08); ty=.12+.2*R.random(); stalk(c,x,1.02,tx,ty,.007,(.33,.46,.2),R.uniform(-.04,.04))
        for k in range(9): t=k/9; px=x+(tx-x)*t; py=1-(1-ty)*t; leaf(c,px,py,-math.pi/2+(1 if k%2 else -1)*(.5+.3*R.random()),.09,.012,(.32,.5,.22))
        for k in range(5): leaf(c,tx,ty,k*1.2566+.3,.05,.022,(.36,.48,.86),(.66,.76,1)); 
        c.arc(tx,ty,.01,0,7); c.set_source_rgb(.98,.92,.6); c.fill()
    return done(s)
def blossom():
    s,c=canvas()
    for i in range(6): leaf(c,.5,.5,i*math.pi/3+.2,.47,.17,(.82,.82,.82),(1,1,1))
    g=C.RadialGradient(.5,.5,0,.5,.5,.2); g.add_color_stop_rgba(0,.25,.16,.05,.75); g.add_color_stop_rgba(1,.3,.2,.1,0); c.set_source(g); c.arc(.5,.5,.2,0,7); c.fill()
    for i in range(14): a=R.random()*6.28; r=.07*math.sqrt(R.random()); c.arc(.5+math.cos(a)*r,.5+math.sin(a)*r,.018,0,7); c.set_source_rgb(1,.86,.35); c.fill()
    return done(s)
def lupin():
    s,c=canvas(); stalk(c,.5,1,.5,.05,.022,(.3,.42,.18))
    for k in range(20):
        t=k/20; y=.8-t*.74; n=7; w=.17*(1-t)**.75+.02
        for i in range(n): u=(i+.5*(k%2))/(n-1)*2-1; u=max(-1,min(1,u)); b=.62+.3*(1-abs(u))+.08*R.random(); c.save(); c.translate(.5+u*w,y+abs(u)*.02); c.scale(1,1.35); c.arc(0,0,.034*(1-t*.5),0,7); c.restore(); g=C.LinearGradient(0,y-.04,0,y+.04); g.add_color_stop_rgb(0,min(1,b*1.25),min(1,b*1.25),min(1,b*1.25)); g.add_color_stop_rgb(1,b*.6,b*.6,b*.62); c.set_source(g); c.fill()
    return done(s)
def grass():
    s,c=canvas()
    for i in range(46):
        t=i/46; x=.5+(R.random()-.5)*.78; h=(.42+.5*R.random())*(1-abs(x-.5)*.7); b=(x-.5)*.55+R.uniform(-.2,.2); w=.011+.009*R.random(); g=.62+.38*t+R.uniform(-.06,.06)
        x1,y1=x+b,1-h; mx,my=x+b*.25,1-h*.62
        c.move_to(x-w,1.01); c.curve_to(x-w*.9,1-h*.3,mx-w*.8,my,x1,y1); c.curve_to(mx+w*.8,my,x+w*.9,1-h*.3,x+w,1.01); c.close_path(); gr=C.LinearGradient(0,1,0,1-h); gr.add_color_stop_rgb(0,g*.62,g*.62,g*.6); gr.add_color_stop_rgb(.55,g*.9,g*.9,g*.86); gr.add_color_stop_rgb(1,min(1,g*1.12),min(1,g*1.1),g*.92); c.set_source(gr); c.fill()
        c.move_to(x,1); c.curve_to(x,1-h*.3,mx,my,x1,y1); c.set_line_width(w*.35); c.set_source_rgba(1,1,1,.16); c.stroke()
    return done(s)
L=[leafshade('Leaves_BW'),leafshade('MapleTree_Leaves_BW',.06),None,None,rs(Image.open(F['Flowers']).convert('RGBA')),willow(),fern(),wheat(),reed(),flax(),blossom(),lupin(),grass()]
L[2]=grey('PineTree_Leaves'); L[3]=grey('PalmTree_Leaves'); L[4]=bleed(L[4])
# the twig half of the pine picture keeps its own brown: the needles alone take the season's colour
strip=(np.clip(np.concatenate(L,0),0,1)*255).astype('u1'); Image.fromarray(strip[...,:3]).save('/home/claude/art/out/leaf.jpg',quality=86); Image.fromarray(strip[...,3]).save('/home/claude/art/out/leafa.jpg',quality=86)
bk=['NormalTree_Bark','BirchTree_Bark','PineTree_Bark','PalmTree_Trunk','MapleTree_Bark']; A=[];N=[]
for b in bk:
    a=Image.open(F[b]).convert('RGB').resize((S,S),Image.LANCZOS); A.append(np.asarray(a)); n=Image.open(F[b+'_Normal']).convert('RGB').resize((S,S),Image.LANCZOS); N.append(np.asarray(n))
Image.fromarray(np.concatenate(A,0)).save('/home/claude/art/out/bark.jpg',quality=84); Image.fromarray(np.concatenate(N,0)).save('/home/claude/art/out/barkn.jpg',quality=86,subsampling=0)
bg=np.array([.35,.42,.5]); sh=np.concatenate([np.concatenate([np.clip(x[...,:3]*x[...,3:]+bg*(1-x[...,3:]),0,1) for x in L[i:i+6]],1) for i in (0,6)],0); Image.fromarray((sh*255).astype('u1')).resize((1536,512)).save('/home/claude/art/leafsheet.jpg',quality=88)
