// ================= a river through a town: under its walls, along its quays (edits165) =================
// The quays, the bridge, the bridges that carry the town's wall, the steps to the water, the posts and their chains. What stands where is
// planned by river24Build as it always was (the town is laid out round that, in old worlds too); riverFit then fits it, once the whole town
// stands: the bridge under the wall turns to the wall's own line, the quays run up to it, the steps get a landing, the edge its chains.
// All of it is stone cut to meet, each face given the way it looks. Near the water the stone is wet (its surf, 1.25 for a wall and 1.46 for
// a single stone, tells claySurface).
const RIVC={face:'#8a8377',cope:'#9b9487',ring:'#958e82',ring2:'#867f73',vault:'#6a655b',deck:'#918a7d',tread:'#968f82',riser:'#7f796d',post:'#89827a',iron:'#4b4640'};
// (land: how high a landing stands over the water, low enough to haul yourself onto; rise, tread: a step's; rec: how deep the steps are let
// into the quay; out: how far their landing stands out from it; edge: how far the posts stand back from the edge, post: from one to the next,
// eye: how high their chains hang, hold: how far from a post's middle)
const RIV2={land:0.24,rise:0.195,tread:0.30,rec:1.7,out:0.9,edge:0.28,post:2.1,eye:0.76,hold:0.165};
const RIVG=new Map();
// one shape, made once (`mid`: seen within about 115 m only)
const rivG=(k,make,mid)=>{ const key='rv'+k.map(v=>typeof v==='number'?Math.round(v*1000):v).join(); let g=RIVG.get(key); if(!g){ if(RIVG.size>600) RIVG.clear(); const W=rivShape(); make(W); g=W.geo(key); if(mid) g.userData.mid=true; RIVG.set(key,g); } return g; };
// a shape whose faces are given with the way they look, their corners in either order
function rivShape(){ const W=wallShape(), f=W.face;
  W.f=(L,n)=>{ const a=n[0].length; let x=0, y=0, z=0; for(let i=0;i<L.length;i++){ const p=L[i], q=L[(i+1)%L.length]; x+=(p[1]-q[1])*(p[2]+q[2]); y+=(p[2]-q[2])*(p[0]+q[0]); z+=(p[0]-q[0])*(p[1]+q[1]); }
    let d=0; for(const m of a?n:[n]) d+=x*m[0]+y*m[1]+z*m[2]; if(d<0){ L=L.slice().reverse(); if(a) n=n.slice().reverse(); } f(L,n); };
  return W; }
// stones laid end to end along x, z0 to z1 across and y0 to y1 high, each about `len` long, its upper edges taken off by b. x0, x1: where the
// row ends, or [at z0, at z1] for an end cut on the slant
function rivStones(W,x0,x1,z0,z1,y0,y1,len,b,sd){
  const A=x0.length?x0:[x0,x0], E=x1.length?x1:[x1,x1], l=(E[0]+E[1]-A[0]-A[1])/2; if(l<0.05) return; const n=Math.max(1,Math.round(l/len)), q=Math.SQRT1_2, y=y1-b, M=(A[0]+A[1])/2;
  const at=(i,z)=>i===0?A[0]+(A[1]-A[0])*(z-z0)/(z1-z0):i===n?E[0]+(E[1]-E[0])*(z-z0)/(z1-z0):M+l*(i+(hash2(sd,i,91)-0.5)*0.34)/n;
  for(let i=0;i<n;i++){ const a=z=>at(i,z), e=z=>at(i+1,z), u=z0+b, v=z1-b, P=[a(u)+b,y1,u], Q=[e(u)-b,y1,u], R=[e(v)-b,y1,v], S=[a(v)+b,y1,v];
    W.f([P,Q,R,S],[0,1,0]); W.f([[a(z0),y,z0],[e(z0),y,z0],Q,P],[0,q,-q]); W.f([[a(z1),y,z1],[e(z1),y,z1],R,S],[0,q,q]); W.f([[a(z0),y,z0],[a(z1),y,z1],S,P],[-q,q,0]); W.f([[e(z0),y,z0],[e(z1),y,z1],R,Q],[q,q,0]); }
  W.f([[A[0],y0,z0],[E[0],y0,z0],[E[0],y,z0],[A[0],y,z0]],[0,0,-1]); W.f([[A[1],y0,z1],[E[1],y0,z1],[E[1],y,z1],[A[1],y,z1]],[0,0,1]);
  for(const [X,s] of [[A,-1],[E,1]]){ const dz=z1-z0, dx=X[1]-X[0], h=Math.hypot(dz,dx); W.f([[X[0],y0,z0],[X[1],y0,z1],[X[1],y,z1],[X[0],y,z0]],[s*dz/h,0,-s*dx/h]); }
  W.f([[A[0],y0,z0],[E[0],y0,z0],[E[1],y0,z1],[A[1],y0,z1]],[0,-1,0]); }

// ---- a bridge over the river on round arches, drawn along the river: x across it, z down it. Its two faces run on the slant m (z = m x ± H):
// the bridge under a wall lies along the wall, its vaults and piers along the water. X: how far its faces reach; W, n: the water's half width
// and the arches over it ----
function rivArches(W,n,top){ const aw=2*W/n, hw=0.43*aw, sp=0.3, ri=Math.min(hw*1.12,Math.max(0.9,top-0.92-sp)), K=13;
  return {aw,hw,sp,ri,K,xc:i=>-W+aw*(i+0.5),at:(i,k)=>{ const a=Math.PI*i/K, x=Math.cos(a)/hw, y=Math.sin(a)/ri, l=Math.hypot(x,y); return [-hw*Math.cos(a)-k*x/l,sp+ri*Math.sin(a)+k*y/l]; },inw:i=>{ const a=Math.PI*i/K, x=Math.cos(a)/hw, y=-Math.sin(a)/ri, l=Math.hypot(x,y); return [x/l,y/l,0]; },
    top:x=>sp+ri*Math.sqrt(Math.max(0,1-x*x/(hw*hw)))}; }
function rivSpan(W,n,m,H,X,top,bed){ const A=rivArches(W,n,top), {aw,hw,sp,K}=A, l=Math.hypot(1,m), Z=(x,s,d)=>m*x+s*(H+(d||0)), key=[W,n,m,H,X,top,bed];
  const wall=rivG(['w',...key],S=>{ for(const s of [-1,1]){ const N=[-m*s/l,0,s/l], F=(x0,x1,y0,y1)=>S.f([[x0,y0,Z(x0,s)],[x1,y0,Z(x1,s)],[x1,y1,Z(x1,s)],[x0,y1,Z(x0,s)]],N), c=-m*s*H/(l*l);
      for(let a=0;a<n;a++){ const x=A.xc(a); for(let i=0;i<K;i++){ const p=A.at(i,0), q=A.at(i+1,0); S.f([[x+p[0],p[1],Z(x+p[0],s)],[x+q[0],q[1],Z(x+q[0],s)],[x+q[0],top,Z(x+q[0],s)],[x+p[0],top,Z(x+p[0],s)]],N); } if(a) F(x-aw+hw,x-hw,bed,top); }
      F(c-X/l,-W+aw/2-hw,bed,top); F(W-aw/2+hw,c+X/l,bed,top); }
    for(let a=0;a<n;a++) for(const e of [-1,1]){ const x=A.xc(a)+e*hw; S.f([[x,bed,Z(x,-1)],[x,bed,Z(x,1)],[x,sp,Z(x,1)],[x,sp,Z(x,-1)]],[-e,0,0]); } });
  const vault=rivG(['v',...key],S=>{ for(let a=0;a<n;a++){ const x=A.xc(a); for(let i=0;i<K;i++){ const p=A.at(i,0), q=A.at(i+1,0), u=A.inw(i), v=A.inw(i+1); S.f([[x+p[0],p[1],Z(x+p[0],-1)],[x+p[0],p[1],Z(x+p[0],1)],[x+q[0],q[1],Z(x+q[0],1)],[x+q[0],q[1],Z(x+q[0],-1)]],[u,u,v,v]); } } });
  // each arch's ring of stones, standing 5 cm out, every other one longer, the key longest; over a pier two rings meet
  const ring=o=>rivG(['r',o,...key],S=>{ const d=0.05*l; for(let a=0;a<n;a++) for(let i=o;i<K;i+=2){ const k=i===(K-1)/2?0.5:o?0.34:0.42, xc=A.xc(a), b=aw/2-0.012; let P=[A.at(i,0),A.at(i+1,0),A.at(i+1,k),A.at(i,k)]; P=clipTo2(clipTo2(P,1,0,-b),-1,0,-b); if(P.length<3) continue;
      const mx=P.reduce((t,p)=>t+p[0],0)/P.length, my=P.reduce((t,p)=>t+p[1],0)/P.length;
      for(const s of [-1,1]){ S.f(P.map(p=>[xc+p[0],p[1],Z(xc+p[0],s,d)]),[-m*s/l,0,s/l]); P.forEach((p,j)=>{ const q=P[(j+1)%P.length]; let nx=q[1]-p[1], ny=p[0]-q[0]; const h=Math.hypot(nx,ny); if(h<0.01) return; if((p[0]-mx)*nx+(p[1]-my)*ny<0){ nx=-nx; ny=-ny; } S.f([[xc+p[0],p[1],Z(xc+p[0],s)],[xc+q[0],q[1],Z(xc+q[0],s)],[xc+q[0],q[1],Z(xc+q[0],s,d)],[xc+p[0],p[1],Z(xc+p[0],s,d)]],[nx/h,ny/h,0]); }); } } },true);
  // a pointed breakwater before each pier, upstream and down, under a sloping cap
  const cut=n<2?null:rivG(['c',...key],S=>{ const b=aw/2-hw, B=b+0.03, q=0.07*l, P=0.62, y1=1.05, y2=1.56; for(let i=1;i<n;i++) for(const s of [-1,1]){ const x0=-W+aw*i, at=(x,d,y)=>[x0+x,y,Z(x0+x,s,d)], T=at(0,0,y2);
      for(const e of [-1,1]){ const N=[e*(P-q)-m*s*B,0,s*B], h=Math.hypot(N[0],N[2]); S.f([at(e*B,0,bed),at(e*B,q,bed),at(e*B,q,y1),at(e*B,0,y1)],[e,0,0]); S.f([at(e*b,0,bed),at(e*B,0,bed),at(e*B,0,y1),at(e*b,0,y1)],[0,0,-s]);
        const u=at(e*B,q,y1), v=at(0,P,y1), w=at(e*B,0,y1); S.f([at(e*B,q,bed),at(0,P,bed),v,u],[N[0]/h,0,N[2]/h]); for(const L of [[u,v,T],[w,u,T]]){ const a=[0,1,2].map(k=>L[1][k]-L[0][k]), c=[0,1,2].map(k=>L[2][k]-L[0][k]); let f=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]]; const g=Math.hypot(...f)*(f[1]<0?-1:1); f=f.map(t=>t/g); S.f(L,f); } } } });
  return {wall,vault,ring:[ring(0),ring(1)],cut}; }
// the iron grate behind both faces of such a bridge: upright bars a hand apart from the river's bed into the vault, flat bands across them
function rivGrate(W,n,m,H,top,bed){ return rivG(['g',W,n,m,H,top,bed],S=>{ const A=rivArches(W,n,top), l=Math.hypot(1,m), r=0.0275, nb=Math.round(2*A.hw/0.24), sb=2*A.hw/nb;
  for(let a=0;a<n;a++) for(const s of [-1,1]){ const xc=A.xc(a), Z=(x,d)=>m*x+s*(H-0.24*l+d);
    for(let j=0;j<nb;j++){ const x=-A.hw+sb*(j+0.5), y=A.top(Math.abs(x)-r)+0.04, z=Z(xc+x,0); S.box(xc+x-r,xc+x+r,bed,y,z-r,z+r,'tb'); }
    for(const y of [-0.7,0.47,1.3]){ const hb=y<A.sp?A.hw:A.hw*Math.sqrt(Math.max(0,1-((y-A.sp)/A.ri)**2)), x0=xc-hb-0.02, x1=xc+hb+0.02, u=r-0.008, v=r+0.018*l, h=0.035, N=[-m*s/l,0,s/l], Q=(d,y0,y1,e,n)=>S.f([[x0,y0,Z(x0,d)],[x1,y0,Z(x1,d)],[x1,y1,Z(x1,e)],[x0,y1,Z(x0,e)]],n);
      Q(v,y-h,y+h,v,N); Q(u,y-h,y+h,u,N.map(t=>-t)); Q(u,y+h,y+h,v,[0,1,0]); Q(u,y-h,y-h,v,[0,-1,0]); } } },true); }

// ---- what lies on a bridge, in its own frame: x along its rails, z across. The walk, the course under its edge, a parapet along each side
// between square pillars, its coping laid stone by stone. hx, hz: half the walk; ends: how far down its ends go; rails: [z, pillars' x …] ----
function rivWalk(hx,hz,top,ends,rails,strings){ return rivG(['d',hx,hz,top,ends,...rails.map(r=>r.map(v=>Math.round(v*1000)).join('_')),...strings.map(r=>r.map(v=>Math.round(v*1000)).join('/'))],S=>{
  S.f([[-hx,top,-hz],[hx,top,-hz],[hx,top,hz],[-hx,top,hz]],[0,1,0]); for(const e of [-1,1]) S.f([[e*hx,ends,-hz],[e*hx,ends,hz],[e*hx,top,hz],[e*hx,top,-hz]],[e,0,0]);
  for(const [z,x0,x1] of strings){ const s=Math.sign(z), P=[[z,top-0.36],[z+s*0.09,top-0.31],[z+s*0.09,top-0.13],[z,top-0.07]]; for(let i=0;i<3;i++){ const [a,y0]=P[i], [b,y1]=P[i+1], h=Math.hypot(b-a,y1-y0); S.f([[x0,y0,a],[x1,y0,a],[x1,y1,b],[x0,y1,b]],[0,-(b-a)*s/h,s*(y1-y0)/h]); } for(const [x,e] of [[x0,-1],[x1,1]]) S.f(P.map(([a,y])=>[x,y,a]),[e,0,0]); }
  for(const [z,...X] of rails){ const y=top+0.92; S.box(X[0],X[X.length-1],top,y,z-0.2,z+0.2,'b'); for(const x of X) S.box(x-0.31,x+0.31,top,top+1.14,z-0.31,z+0.31,'b'); } }); }
function rivCope(top,rails){ return rivG(['k',top,...rails.map(r=>r.map(v=>Math.round(v*1000)).join('_'))],S=>{ rails.forEach(([z,...X],r)=>{ X.forEach((x,i)=>{ const y=top+1.14; rivStones(S,x-0.37,x+0.37,z-0.37,z+0.37,y,y+0.13,9,0.025,r*9+i); const a=0.31, t=[x,y+0.31,z]; for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){ const h=Math.hypot(0.18,a); S.f([[x+u*a-v*a,y+0.13,z+v*a+u*a],[x+u*a+v*a,y+0.13,z+v*a-u*a],t],[u*0.18/h,a/h,v*0.18/h]); }
    if(i+1<X.length) rivStones(S,x+0.31,X[i+1]-0.31,z-0.26,z+0.26,top+0.92,top+1.04,0.95,0.02,r*31+i*7+3); }); }); },true); }

// ---- a length of quay. x runs along the river, z away from its middle; `ps` the bank, `ts` which way from the bridge: its head, nearer the
// bridge, at x = ts L/2. d: metres in from the edge ----
const rivSteps=(top)=>{ const n=Math.max(4,Math.round((top-RIV2.land)/RIV2.rise)); return {n,rise:(top-RIV2.land)/n,run:(n-1)*RIV2.tread}; };
function rivQuay(o,top,bed){ const L=o.L, w=o.w, ps=o.ps, ts=o.ts||1, st=o.st?RIV2.rec:0, D=d=>ps*(d-w/2), xa=ts*(L/2+0.01), xe=o.xe||[-ts*(L/2+0.01),-ts*(L/2+0.01)], x1=-ts*L/2, key=[L,w,ps,ts,st,...xe,top,bed,o.op?1:0], up=[0,1,0], q=Math.SQRT1_2;
  const xs=d=>xe[0]+(xe[1]-xe[0])*d/w;   // (its outer end, d metres in)
  const base=rivG(['q',...key],S=>{ S.f([[xa,bed,D(st)],[xs(st),bed,D(st)],[xs(st),top,D(st)],[xa,top,D(st)]],[0,0,-ps]); S.f([[xa,top,D(st)],[xs(st),top,D(st)],[xe[1],top,D(w)],[xa,top,D(w)]],up); S.f([[xa,top-0.2,D(w)],[xe[1],top-0.2,D(w)],[xe[1],top,D(w)],[xa,top,D(w)]],[0,0,ps]);
    if(st) S.f([[x1,RIV2.land-0.1,D(0)],[x1,RIV2.land-0.1,D(st)],[x1,top,D(st)],[x1,top,D(0)]],[ts,0,0]);
    if(o.op){ const dx=xe[1]-xe[0], h=Math.hypot(dx,w); S.f([[xe[0],bed,D(0)],[xe[1],bed,D(w)],[xe[1],top,D(w)],[xe[0],top,D(0)]],[-ts*w/h,0,ps*ts*dx/h]); } });
  const cope=rivG(['o',...key],S=>{ const row=(a,b,d0,d1,sd)=>{ const [z0,z1]=ps>0?[D(d0),D(d1)]:[D(d1),D(d0)], [A,B]=ts>0?[b,a]:[a,b], e=v=>v.length?(ps>0?v:[v[1],v[0]]):v; rivStones(S,e(A),e(B),z0,z1,top-0.17,top+0.012,1.05,0.018,Math.round(L*100)+sd); };
    if(!st) row(ts*L/2,o.xe?[xs(-0.05),xs(0.55)]:-ts*L/2,-0.05,0.55,1); else row(ts*L/2,-ts*(L/2+0.5),st-0.05,st+0.5,2); },true);
  if(!st) return {base,cope};
  // the steps, let into the quay, and the landing they end on
  const {n,rise,run}=rivSteps(top), X=s=>ts*(L/2-s), T=RIV2.tread, R=RIV2.rec, b=0.016, lo=RIV2.land, out=RIV2.out;
  const tread=rivG(['t',...key],S=>{ for(let k=1;k<n;k++){ const y=top-k*rise, a=X((k-1)*T), e=X(k*T), f=X(k*T-b); S.f([[a,y,D(0)],[f,y,D(0)],[f,y,D(R)],[a,y,D(R)]],up); S.f([[f,y,D(0)],[e,y-b,D(0)],[e,y-b,D(R)],[f,y,D(R)]],[-ts*q,q,0]); }
    const [x0,x2]=ts>0?[X(L),X(run)]:[X(run),X(L)], [z0,z1]=ps>0?[D(-out-0.04),D(R)]:[D(R),D(-out-0.04)]; rivStones(S,x0,x2,z0,z1,lo-0.15,lo,1.1,0.02,5); });
  const riser=rivG(['s',...key],S=>{ for(let k=1;k<=n;k++){ const y=top-k*rise, x=X((k-1)*T), y1=y+rise-(k>1?b:0); S.f([[x,y,D(0)],[x,y,D(R)],[x,y1,D(R)],[x,y1,D(0)]],[-ts,0,0]);
      if(k<n){ const e=X(k*T), f=X(k*T-b); S.f([[x,bed,D(0)],[e,bed,D(0)],[e,y-b,D(0)],[f,y,D(0)],[x,y,D(0)]],[0,0,-ps]); } }
    const y=lo-0.15, a=X(run), e=X(L); S.f([[a,bed,D(-out)],[e,bed,D(-out)],[e,y,D(-out)],[a,y,D(-out)]],[0,0,-ps]); S.f([[a,bed,D(-out)],[a,bed,D(0)],[a,y,D(0)],[a,y,D(-out)]],[ts,0,0]); S.f([[e,bed,D(-out)],[e,bed,D(0)],[e,y,D(0)],[e,y,D(-out)]],[-ts,0,0]); });
  // the coping along the wall over the landing's far end
  const end=rivG(['e',...key],S=>{ const [a,e]=ps>0?[D(0.56),D(R-0.06)]:[D(R-0.06),D(0.56)]; rivStones(S,a,e,ts>0?-0.05:-0.5,ts>0?0.5:0.05,top-0.17,top+0.012,1.1,0.018,7); },true);
  return {base,cope,tread,riser,end}; }
// a post of turned stone, and the iron round its neck that the chains hang from
const rivPost=()=>rivG(['p'],S=>S.turn([[0.17,-0.03],[0.17,0.1],[0.145,0.13],[0.125,0.65],[0.158,0.7],[0.158,0.81],[0.135,0.85],[0.07,0.905],[0,0.92]],0,Math.PI*2,10),true);
const rivNeck=()=>rivG(['n'],S=>{ S.turn([[0.15,0.725],[0.17,0.73],[0.17,0.79],[0.15,0.795]],0,Math.PI*2,10); },true);

// how all this is drawn (from outskirtParts): heights are the river's own (o.top, o.bed), not the ground's
function riverParts24(o,B,put){
  const P0=PSURF, y0=-B.elements[13], top=o.top, bed=o.bed-0.7, p=(g,c,sf,x,z,ry,y)=>{ if(!g) return; PSURF=sf; put(B,g,x||0,y0+(y||0),z||0,ry||0,1,1,1,c); }, C=RIVC, WET=1.25, ONE=1.46;
  if(o.t==='quay'){ const Q=rivQuay(o,top,bed), ts=o.ts||1; p(Q.base,C.face,WET); p(Q.cope,C.cope,1.47); p(Q.tread,C.tread,ONE); p(Q.riser,C.riser,WET);
    if(Q.end) p(Q.end,C.cope,1.47,-ts*o.L/2,0,-Math.PI/2);   // (its x lies along the quay's z)
    for(const [x,d] of o.posts||[]){ const z=o.ps*(d-o.w/2); p(rivPost(),C.post,1.47,x,z,0,top); p(rivNeck(),C.iron,0.3,x,z,0,top); } }
  else { const gate=o.t==='wgate', m=o.m||0, l=Math.hypot(1,m), W=o.W, hz=gate?o.hz:o.F, hx=gate?o.hx:o.S, H=hz*l, G=rivSpan(W,o.n,m,H,gate?hx:W+0.02,top,bed), d=gate?o.dr:0, px=(W+0.55)*l, zr=hz-0.25;
    p(G.wall,C.face,WET,0,0,d); p(G.vault,C.vault,WET,0,0,d); p(G.ring[0],C.ring,ONE,0,0,d); p(G.ring[1],C.ring2,ONE,0,0,d); p(G.cut,C.face,WET,0,0,d); if(gate) p(rivGrate(W,o.n,m,H,top,bed),C.iron,0.3,0,0,d);
    const rails=gate?[[-zr,-hx+0.31,-px-m*zr,px-m*zr,hx-0.31],[zr,-px+m*zr,px+m*zr]]:[[-zr,-px,px],[zr,-px,px]], str=gate?[[-hz,-hx,hx],[hz,-W*l+m*hz,W*l+m*hz]]:[[-hz,-W,W],[hz,-W,W]];
    p(rivWalk(hx,hz,top,gate?bed:top-0.2,rails,str),C.deck,1); p(rivCope(top,rails),C.cope,1.47); }
  PSURF=P0; }

// ---- fitting it to the town once the town's plan stands ----
// a collider moved to another place, filed again where it now is
function colMove(c,w,o){ const k=c.cols.indexOf(w); if(k>=0) c.cols.splice(k,1); for(let i=Math.floor((w.x-w.br)/CG);i<=Math.floor((w.x+w.br)/CG);i++) for(let j=Math.floor((w.z-w.br)/CG);j<=Math.floor((w.z+w.br)/CG);j++){ const L=cityGrid.get(cgKey(i,j)), q=L?L.indexOf(w):-1; if(q>=0) L.splice(q,1); } Object.assign(w,o); addCol(c,w); }
function riverFit(c,col){
  const v=c.rv24, K=c._rvw; c.chains=[]; if(!v||!K) return; c._rvw=null; const W=v.W, S=v.S, F=v.F, top=r2(c.h+0.06), ryQ=Math.atan2(v.uz,-v.ux), ryB=Math.atan2(-v.nz,v.nx), edge={};
  const at=(p,t)=>[c.x+v.nx*(v.p0+p)+v.ux*t,c.z+v.nz*(v.p0+p)+v.uz*t], pt=(x,z)=>[(x-c.x)*v.nx+(z-c.z)*v.nz-v.p0,(x-c.x)*v.ux+(z-c.z)*v.uz];
  // the bridge's rails, out to their pillars' far sides
  if(K.br){ const [x,z]=at(0,0); Object.assign(K.br,{x,z,ry:ryB}); for(const w of K.par) colMove(c,w,{hx:W+0.86}); }
  // the bridge under the wall: along the wall's own line over the water
  for(const g of K.gates){ const o=g.o, t0=pt(o.x,o.z)[1], near=c.segs.filter(s=>Math.hypot(s.x-o.x,s.z-o.z)<o.hx+5), P=[]; for(const s of near) for(let d=-s.len/2;d<=s.len/2;d+=0.25) { const q=pt(s.x+Math.cos(s.ry)*d,s.z-Math.sin(s.ry)*d); if(Math.abs(q[0])<=W+0.5) P.push(q); }
    let b=t0, m=0; { const a=Math.cos(o.ry)*v.nx-Math.sin(o.ry)*v.nz; m=-(Math.sin(o.ry)*v.nx+Math.cos(o.ry)*v.nz)/a; } if(P.length>8){ let sp=0, st=0, pp=0, tt=0; for(const q of P){ sp+=q[0]; st+=q[1]; } sp/=P.length; st/=P.length; for(const q of P){ pp+=(q[0]-sp)**2; tt+=(q[0]-sp)*(q[1]-st); } m=tt/pp; b=st-m*sp; }
    const l=Math.hypot(1,m), s=m*v.p0-b>0?1:-1, Np=-s*m/l, Nt=s/l, ry=Math.atan2(Np*v.nx+Nt*v.ux,Np*v.nz+Nt*v.uz), cs=Math.cos(ry), sn=Math.sin(ry), [x,z]=at(0,b), hz=o.hz, a=cs*v.nx-sn*v.nz, wor=(p,q)=>[x+p*cs+q*sn,z-p*sn+q*cs];   // (N: toward the town's middle, which lies at p = -p0)
    let hx=S*l+Math.abs(m)*hz+0.35; const free=X=>{ for(const e of [-1,1]) for(let u=S*l;u<=X+0.2;u+=0.5) for(let w=1.4;w<=hz+0.2;w+=0.75){ const q=wor(e*u,w); if(footHit(c,q[0],q[1],0.2)) return false; } return true; }; while(hx>S*l+0.25&&!free(hx)) hx-=0.25;
    Object.assign(o,{x,z,ry,hx,Wx:W*l,W,m,dr:ryB-ry}); const rail=q=>wor(m*q,q), zr=hz-0.25, [ix,iz]=rail(zr), [ox,oz]=wor(0,-zr);
    colMove(c,g.box,{x,z,rot:ry,hx}); colMove(c,g.out,{x:ox,z:oz,rot:ry,hx,hz:0.25,hi:top+1.05}); colMove(c,g.inn,{x:ix,z:iz,rot:ry,hx:(W+0.86)*l,hz:0.25}); edge[Math.sign(t0)]=p=>b+m*p+hz/a;
    // (what stands before each pier, for whoever swims at it)
    const E=1+m*m; for(let i=1;i<v.n;i++) for(const q of [-1,1]){ const p=-W+2*W/v.n*i, [px,pz]=at(p,b+m*p+q*(hz*Math.sqrt(E)+0.16)); col({x:px,z:pz,post:true,pr:0.3,hi:1.3,house:true,fx:1}); }
    // the wall and its towers over the water stand on it: their feet end in its stone, not in the arches
    const over=(X,Z,r)=>{ const q=pt(X,Z); return Math.abs(q[0])<W+0.3+r&&Math.abs(q[1]-b-m*q[0])<hz*l; };
    for(const s of near) if(over(s.x,s.z,s.len/2)) s.ft=top-0.3-s.y; for(const t of c.wtowers) if(over(t.x,t.z,t.r)) t.ft=top-0.3-t.y; }
  // the quays: each as long as it is, the last of each bank up to the bridge under the wall
  const runs=new Map(); for(const o of c.outsk) if(o.t==='quay'){ const k=o.ps*2+o.ts, [x,z]=at(o.ps*(W+S)/2,o.ts*(o.t0+o.t1)/2); Object.assign(o,{x,z,ry:ryQ,L:o.t1-o.t0,w:S-W}); let L=runs.get(k); if(!L) runs.set(k,L=[]); L.push(o); }
  for(const L of runs.values()){ L.sort((a,b)=>a.t0-b.t0); const o=L[L.length-1], ps=o.ps, ts=o.ts, tc=ts*(o.t0+o.t1)/2, E=edge[ts]; let end=o.t1-0.4;
    if(E){ const a=E(ps*W), b=E(ps*S), f=ts*Math.max(ts*a,ts*b); o.xe=[tc-a,tc-b]; end=ts*E(ps*(W+RIV2.edge))-0.5; const l=ts*f-o.t1; if(l>0.05){ const [x,z]=at(ps*(W+S)/2,ts*(o.t1+l/2)); col({x,z,rot:ryQ,hx:l/2+0.02,hz:(S-W)/2,hi:top,walk:true,house:true,fx:1}); } }
    else o.op=1;
    // posts along its edge, a chain from each to the next; round the steps' cut, open at their head and on their landing
    const st=L.find(q=>q.st), e=RIV2.edge, R=RIV2.rec+e, legs=st?[[[e,F+0.5],[e,st.t0-0.25]],[[R,st.t0+0.25],[R,st.t1+e],[e,st.t1+e],[e,end]]]:[[[e,F+0.5],[e,end]]];
    for(const P of legs){ let last=null; const post=(d,t)=>{ const q=L.find(o=>t<=o.t1)||o, w=at(ps*(W+d),ts*t); (q.posts||(q.posts=[])).push([(q.t0+q.t1)/2*ts-ts*t,d]); if(last){ const dx=w[0]-last[0], dz=w[1]-last[1], h=Math.hypot(dx,dz), u=RIV2.hold/h, y=top+RIV2.eye; c.chains.push({a:[last[0]+dx*u,y,last[1]+dz*u],b:[w[0]-dx*u,y,w[1]-dz*u]}); } last=w; };
      for(let i=0;i+1<P.length;i++){ const [d0,t0]=P[i], [d1,t1]=P[i+1], h=Math.hypot(d1-d0,t1-t0); if(h<0.6) continue; const n=Math.max(1,Math.round(h/RIV2.post)); for(let k=i?1:0;k<=n;k++) post(d0+(d1-d0)*k/n,t0+(t1-t0)*k/n);
        const [x,z]=at(ps*(W+(d0+d1)/2),ts*(t0+t1)/2); col({x,z,rot:Math.abs(d1-d0)>0.1?ryB:ryQ,hx:h/2+0.12,hz:0.05,lo:top-0.5,hi:top+0.85,house:true,over:1,chain:1,fx:1}); } } }
  // the steps to the water: a flight, then a landing you walk out on
  const Z=rivSteps(top); for(const {o,r} of K.st){ const ps=o.ps, ts=o.ts, a=o.t0+Z.run, lo=RIV2.land+Z.rise/2, hi=top, [x,z]=at(ps*(W+RIV2.rec/2),ts*(o.t0+Z.run/2)), [lx,lz]=at(ps*(W+(RIV2.rec-RIV2.out)/2),ts*(a+o.t1)/2);
    Object.assign(r,{x,z,rot:ryQ,hx:Z.run/2,y0:ts>0?lo:hi,y1:ts>0?hi:lo}); c.ramps.push({x:lx,z:lz,rot:ryQ,hx:(o.t1-a)/2,hz:(RIV2.rec+RIV2.out)/2,y0:RIV2.land,y1:RIV2.land,flat:true,qs:1,ws:-ps,land:1}); }
}
// the land as it is drawn under a town's walls: the river's bed runs on beneath the bridge that carries them (you stand on that bridge:
// the ground itself, whole there since such towns first were, is left as it is), and in the cut of the steps no bank shows. For a square of
// land: how high it is at each of its points; `.cell`: how high a cell of it may stand at most
function riverOpen(X0,Z0,X1,Z1){ let L=null, S=null; for(const c of CITIES){ if(!c.rv24||c.x+c.R+6<X0||c.x-c.R-6>X1||c.z+c.R+6<Z0||c.z-c.R-6>Z1) continue; (S||(S=[])).push(c); if(c.Rf&&c.K&&c.K.wallH) (L||(L=[])).push(c); }
  if(!S) return gridH; const H=!L?(i,j)=>gridH(i,j):(i,j)=>{ const h=gridH(i,j); if(h<-1) return h; for(const c of L){ const v=c.rv24, dx=i*CELL-c.x, dz=j*CELL-c.z, p=Math.abs(dx*v.nx+dz*v.nz-v.p0); if(p>v.Wc+6) continue; const d=Math.hypot(dx,dz); if(Math.abs(d-c.Rf(Math.atan2(dz,dx)))>=v.Dd+0.5) continue;
      const k=smooth(c.R-4,c.R+10,d)*5, e=k<0.05?(p<v.Wc?1:0):1-smooth(v.Wc-1,v.Wc+k,p); if(e>0) return lerp(h,Math.min(h,v.bed),e); } return h; };
  H.cell=(i,j)=>{ for(const c of S){ const v=c.rv24, dx=(i+0.5)*CELL-c.x, dz=(j+0.5)*CELL-c.z, p=dx*v.nx+dz*v.nz-v.p0, e=(Math.abs(v.nx)+Math.abs(v.nz))*CELL/2, q=Math.abs(p); if(q<v.W-e||q>v.W+RIV2.rec+e) continue; const t=dx*v.ux+dz*v.uz, a=v.F+4.2, b=a+(r2(c.h+0.06)-ST24)/0.6; if(Math.abs(t)>a-e&&Math.abs(t)<b+e&&(c.kind!=='village'||p*t>0)) return v.bed; } return 1e9; };
  return H; }

// ---- the chains: one drawing of those near you, link by link, and one of the rest, plainer; the lists are made again as you go ----
const CHAINS={near:null,far:null,t:-9,of:null,x:1e9,z:1e9,cap:[26,150],R:[13,60]};
function chainG(far){ const SAG=0.2, L=1.78, P=[], N=[], at=u=>[u*L,-4*SAG*u*(1-u)], tri=(a,b,c)=>{ const p=[a,b,c].map(q=>q[0]), n=[0,1,2].map(k=>a[1][k]+b[1][k]+c[1][k]), u=[0,1,2].map(k=>p[1][k]-p[0][k]), v=[0,1,2].map(k=>p[2][k]-p[0][k]); const d=(u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2]; for(const q of d<0?[a,c,b]:[a,b,c]){ P.push(q[0][0]/L,q[0][1],q[0][2]); const h=Math.hypot(q[1][0]*L,q[1][1],q[1][2]); N.push(q[1][0]*L/h,q[1][1]/h,q[1][2]/h); } };
  const tube=(C,shut,r)=>{ const n=C.length, V=C.map(([o,A,B])=>[0,1,2].map(k=>{ const a=k/3*6.2832+0.5, c=Math.cos(a), s=Math.sin(a), m=[0,1,2].map(q=>A[q]*c+B[q]*s); return [[0,1,2].map(q=>o[q]+m[q]*r),m]; })); for(let i=0;i<(shut?n:n-1);i++) for(let k=0;k<3;k++){ const a=V[i][k], b=V[i][(k+1)%3], c=V[(i+1)%n][(k+1)%3], d=V[(i+1)%n][k]; tri(a,b,c); tri(a,c,d); } };
  const dir=u=>{ const y=-4*SAG*(1-2*u), l=Math.hypot(L,y); return [L/l,y/l]; };
  if(far){ const C=[]; for(let i=0;i<=8;i++){ const [x,y]=at(i/8), [tx,ty]=dir(i/8); C.push([[x,y,0],[-ty,tx,0],[0,0,1]]); } tube(C,false,0.016); }
  else for(let i=0;i<26;i++){ const u=(i+0.5)/26, [x,y]=at(u), [tx,ty]=dir(u), W=i%2?[0,0,1]:[-ty,tx,0], V=i%2?[-ty,tx,0]:[0,0,1], C=[]; for(let j=0;j<6;j++){ const a=j/6*6.2832, c=Math.cos(a), s=Math.sin(a), h=Math.hypot(c/0.044,s/0.025); C.push([[x+tx*c*0.044+W[0]*s*0.025,y+ty*c*0.044+W[1]*s*0.025,W[2]*s*0.025],[(tx*c/0.044+W[0]*s/0.025)/h,(ty*c/0.044+W[1]*s/0.025)/h,W[2]*s/0.025/h],V]); } tube(C,true,0.0085); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.userData.clay=g; return merge([{g,c:RIVC.iron,surf:0.3}]); }
function chainsMake(){ const X=CHAINS; if(X.near) return; for(const [k,i] of [['near',0],['far',1]]){ const n=X.cap[i], m=X[k]=new THREE.InstancedMesh(chainG(i),vcMat,n); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3); m.count=0; m.visible=false; m.frustumCulled=false; m.castShadow=false; m.receiveShadow=true; for(let q=0;q<n;q++){ m.instanceMatrix.array[q*16+5]=1; m.instanceMatrix.array[q*16+15]=1; } } }
function chainsTick(t){ const X=CHAINS, cx=camera.position.x, cz=camera.position.z; if(X.of===CITIES&&t>=X.t&&t-X.t<0.5&&Math.hypot(cx-X.x,cz-X.z)<1) return; chainsMake(); X.t=t; X.of=CITIES; X.x=cx; X.z=cz; const n=[0,0], M=[X.near,X.far], [r0,r1]=X.R;
  for(const c of CITIES){ const L=c.chains; if(!L||!L.length||Math.hypot(c.x-cx,c.z-cz)>c.R+r1+10) continue; for(const s of L){ const [ax,ay,az]=s.a, dx=s.b[0]-ax, dz=s.b[2]-az, q=Math.hypot(ax+dx/2-cx,az+dz/2-cz); if(q>r1) continue; const i=q<r0&&n[0]<X.cap[0]?0:1; if(n[i]>=X.cap[i]) continue;
      const A=M[i].instanceMatrix.array, k=n[i]++*16, l=Math.hypot(dx,dz); A[k]=dx; A[k+2]=dz; A[k+8]=-dz/l; A[k+10]=dx/l; A[k+12]=ax; A[k+13]=ay; A[k+14]=az; } }
  for(const i of [0,1]){ const m=M[i]; if(m.parent!==scene) scene.add(m); m.count=n[i]; m.visible=n[i]>0; if(n[i]) imSend(m.instanceMatrix,n[i]); } }
