// ================= towns that are planned as a whole (world version 23) =================
// (the owner, 16 Dec: "walls and the houses collide ... pathways to the cities don't really align ... come up with a
// system where you can randomly generate these environments without making them collide ... make the cities actually
// walkable and make sense") A town is now drawn as a plan before anything is built. First its gates, set where the
// country roads come in; then its streets, from each gate to the heart of the town, with cross streets and lanes
// between them; then plots along both sides of every street, each tried as a whole rectangle against everything
// already on the plan with a yard's breadth to spare; last the yards, lamps and stalls in what is left. Nothing is
// put down that does not fit, so nothing stands in anything else, and every door opens on a street. The plan depends
// only on the town itself: as a town rises more of its plots are built on, and its walls and streets never move
const CITY_KINDS23={
  village:Object.assign({},CITY_KINDS14.village,{R:52,ring:11,houses:16}),
  town:Object.assign({},CITY_KINDS14.town,{R:76,ring:14,houses:44}),
  city:Object.assign({},CITY_KINDS14.city,{R:124,castle:24,ring:44,houses:96}),
  grand:Object.assign({},CITY_KINDS14.grand,{R:156,castle:34,ring:58,houses:160}),
  empire:Object.assign({},CITY_KINDS14.empire,{R:244,castle:46,ring:82,houses:330}),
};
const WALL23=7.2;   // clear ground kept inside a town wall: the stairs up to the walk, and room to pass them
const ang23=a=>((a%6.2832)+6.2832)%6.2832, angd23=(a,b)=>Math.abs(((a-b)%6.2832+9.4248)%6.2832-3.1416);
// the sizes of a town, the same at every stage of its life
function size23(c){
  const K=c.K; c.R=K.R; if(c.kind==='village') c.Rf=null;
  if(K.castle){ c.castle0=K.castle; c.castle=K.castle; if(!c.cstyle){ const fac=c.t&&c.t.fac; c.cstyle=fac==='dom'?'concentric':fac==='vael'?'water':'fairy'; hcache.clear(); } }
  c.ring=K.castle?r2(c.castle*1.42+(c.cstyle==='water'?15:10)):K.ring;
  const sq=c.kind==='empire'?19:c.kind==='grand'?16:13;
  c.square=c.castle?{x:c.x,z:r2(c.z+c.ring+sq*0.42),r:sq}:null;
  c.anchor=c.castle?{x:c.x,z:r2(c.z+c.ring+sq*0.42+5)}:{x:r2(c.x+Math.cos(c.angles[0])*(c.ring-2.6)),z:r2(c.z+Math.sin(c.angles[0])*(c.ring-2.6))};
  c.court=c.castle?{x:c.x,z:c.z+c.castle-4.5}:null;
  // the cross streets: two rows of houses, back to back with their yards, between each and the next
  const rs=[]; c.innerR=0;
  if(c.grid){ c.gS=r2(c.R*0.8); c.gB=33; }
  else if(c.kind==='empire'){ const a=c.ring+31; rs.push(a,a+42,a+73); c.innerR=r2(a+21.5); }
  else if(K.castle){ const out=c.R-WALL23-13.5, n=Math.max(1,Math.round((out-c.ring)/32)); for(let i=1;i<=n;i++) rs.push(r2(c.ring+(out-c.ring)*i/n)); }
  else if(c.kind==='town') rs.push(47);
  // streets of its own between the gates, where those stand far apart: from the castle road to the last cross street
  c.ia23=[]; if(K.castle){ const A=c.angles.map(ang23).sort((a,b)=>a-b), most=c.kind==='empire'?0.95:1.3; for(let i=0;i<A.length;i++){ const a0=A[i], w=(i+1<A.length?A[i+1]:A[0]+6.2832)-a0, n=Math.max(0,Math.round(w/most)-1); for(let q=1;q<=n;q++) c.ia23.push(Math.round((a0+w*q/(n+1)+(hash2(c.seed%9973,i*9+q,303)-0.5)*0.16)*1e4)/1e4); } }
  c.rs23=rs; c.mid=rs[0]||0; c.outer=rs[1]||0; c.xr=rs.slice(2);
}
// the outline of the wall: it swells and narrows between the gates, and keeps to the circle near each gate
function wallLine23(c){
  if(!c.K.wallH||c.grid){ c.Rf=null; return; }
  const R=c.R, p1=(c.seed%997)/997*6.283, p2=(c.seed%613)/613*6.283, g0=34/R, A=c.angles, amp=0.15*Math.min(1,74/R);
  const gd=a=>{ let m=9; for(const g of A) m=Math.min(m,angd23(a,g)); return m; };
  c.Rf=a=>R*(1-amp*(0.5+0.5*(0.6*Math.sin(2*a+p1)+0.4*Math.sin(3*a+p2)))*smooth(g0,g0+0.5,gd(a)));
}
// ---- the plan: streets as lines with a width, and a chart of how far every spot is from the nearest street's edge ----
function plan23(c){
  if(c._p23) return c._p23;
  if(!c.rs23) size23(c);
  const R=c.R, K=c.K, r=mulberry((c.seed^0x23a7c1)>>>0), st=[], A=c.angles.map(ang23), rs=c.rs23, hasWall=!!K.wallH;
  const big=c.kind==='empire'||c.kind==='grand', wMain=big?8.4:c.kind==='city'?7.6:c.kind==='town'?7:5.2, wRing=big?6.4:5.8, wLane=4.4;
  const pol=(a,d)=>[Math.cos(a)*d,Math.sin(a)*d], street=(p,w,k,x)=>{ if(p.length>1) st.push(Object.assign({p,w,k},x||{})); };
  if(c.grid){
    // a planned town: two main streets crossing at the square, and lanes a block off on either side
    const S=c.gS, B=c.gB, E=S-WALL23-1.5, gate=a=>A.some(g=>angd23(g,a)<0.1);
    for(const [a,ux,uz] of [[0,1,0],[Math.PI/2,0,1],[Math.PI,-1,0],[Math.PI*1.5,0,-1]]){ const L=gate(a)?S+12:E, p=[]; for(let t=c.ring-2;t<=L+0.01;t+=3) p.push([ux*t,uz*t]); street(p,wMain,'main',{a,out:gate(a)}); }
    for(const s of [-1,1]) for(const ax of [0,1]){ const p=[]; for(let t=-E+wLane;t<=E-wLane;t+=3) p.push(ax?[t,s*B]:[s*B,t]); street(p,5.4,'ring'); }
  } else {
    // from each gate to the middle: each street bends a little on its way, and runs straight through its gates
    const r0=c.castle?c.ring:c.ring-2, bump=(d,a,b)=>{ if(d<=a||d>=b) return 0; const u=Math.sin(Math.PI*(d-a)/(b-a)); return u*u; };
    const legs=c.innerR?[[r0+6,c.innerR-15],[c.innerR+15,R-24]]:[[r0+6,R-24]];
    const bends=A.map((a,i)=>legs.map(()=>(c.castle&&i===0?0:(r()<0.5?-1:1)*(3+r()*(c.kind==='village'?4:6)))));
    if(c.rv24) A.forEach((a,i)=>{ if(angd23(a,c.rv24.an)<1e-3) bends[i]=bends[i].map(()=>0); });   // (world version 24: the bridge street runs straight)
    const wayA=(i,d)=>{ let off=0; legs.forEach((l,k)=>{ off+=bends[i][k]*bump(d,l[0],l[1]); }); return A[i]+off/Math.max(20,d); };
    const END=hasWall?R+12:R+10;
    A.forEach((a,i)=>{ const p=[], s0=c.castle&&i===0?c.castle+1:r0; for(let d=s0;d<END+3;d+=3) p.push(pol(wayA(i,Math.min(d,END)),Math.min(d,END))); street(p,c.castle&&i===0?wMain+2.4:wMain,'main',{a,out:true,i}); });
    const LAST=rs.length?rs[rs.length-1]:c.ring;
    c.ia23.forEach((a,i)=>{ const k=(r()<0.5?-1:1)*(2+r()*5), p=[], e=LAST*(c.Rf&&!c.innerR?0.35+0.65*c.Rf(a)/R:1), s1=c.innerR?c.innerR+14:e, w=d=>a+(c.innerR?0:k*bump(d,r0+5,e))/Math.max(20,d); for(let d=r0;d<e+3;d+=3) p.push(pol(w(Math.min(d,e)),Math.min(d,e))); street(p,wRing,'main',{a}); });
    // the road round the castle, and the cross streets, following the line of the wall
    const ph=r()*6.28, rr=(k,a)=>{ const b=k<0?c.ring:rs[k]; if(k<0) return b; const f=c.Rf&&!c.innerR?c.Rf(a)/R:1; const q=c.innerR?(k===0?1.5:4.5):2.8; return (b+q*Math.sin(3*a+ph+k*1.2)+q*0.5*Math.sin(5*a-ph))*(0.35+0.65*f); };
    const loop=k=>{ const b=k<0?c.ring:rs[k], n=Math.ceil(6.2832*b/3), p=[]; for(let i=0;i<=n;i++){ const a=i/n*6.2832; p.push(pol(a,rr(k,a))); } return p; };
    if(c.castle) street(loop(-1),wRing,'ring',{loop:1,inner:1});
    rs.forEach((_,k)=>street(loop(k),wRing,'ring',{loop:1}));
    // lanes cut the long blocks between one cross street and the next
    const S2=A.concat(c.ia23.map(ang23)).sort((a,b)=>a-b), N=S2.length;
    for(let k=c.castle?-1:0;k<rs.length-1;k++){ if(c.innerR&&k===0) continue;   // (not through the inner wall)
      for(let i=0;i<N;i++){ const a0=S2[i], a1=i+1<N?S2[i+1]:S2[0]+6.2832, b0=k<0?c.ring:rs[k], bm=(b0+rs[k+1])/2, arc=(a1-a0)*bm, n=Math.floor(arc/58);
        for(let q=1;q<=n;q++){ const a=a0+(a1-a0)*q/(n+1)+(r()-0.5)*0.06, sk=(r()-0.5)*7/bm, d0=rr(k,a), d1=rr(k+1,a+sk), p=[]; for(let j=0;j<=10;j++){ const t=j/10; p.push(pol(a+sk*t,d0+(d1-d0)*t)); } street(p,wLane,'lane'); } } }
    // a town without a castle: lanes from its square toward the cross street where the gates leave a wide gap
    if(!c.castle&&rs.length) for(let i=0;i<N;i++){ const a0=S2[i], a1=i+1<N?S2[i+1]:S2[0]+6.2832; const n=Math.floor((a1-a0)/1.75); for(let q=1;q<=n;q++){ const a=a0+(a1-a0)*q/(n+1), d1=rr(0,a), p=[]; for(let j=0;j<=12;j++) p.push(pol(a,r0+(d1-r0)*j/12)); street(p,wLane+0.4,'lane'); } }
    // a village: a back lane curls off its main way
    if(c.kind==='village'&&N){ const a0=S2[0], a1=N>1?S2[1]:S2[0]+6.2832, wide=S2.map((a,i)=>[a,(i+1<N?S2[i+1]:S2[0]+6.2832)-a]).sort((p,q)=>q[1]-p[1])[0];
      const a=wide[0]+wide[1]*0.5, sg=r()<0.5?-1:1, p=[]; for(let j=0;j<=12;j++){ const t=j/12; p.push(pol(a+sg*0.5*t*t,r0+(R-14-r0)*t)); } street(p,wLane,'lane'); }
  }
  if(c.rv24) riverPlan24(c,st);   // (world version 24: a river town's streets stop at its quays, but for the bridge street)
  // the chart: metres from each spot to the nearest street's edge (below nought: on the street)
  const L=Math.ceil(R+17), n=2*L+1, sd=new Float32Array(n*n).fill(9);
  for(const s of st){ const hw=s.w/2, M=hw+8.5; for(let q=0;q<s.p.length-1;q++){ const [ax,az]=s.p[q], [bx,bz]=s.p[q+1], dx=bx-ax, dz=bz-az, l2=dx*dx+dz*dz||1;
    for(let i=Math.max(0,Math.floor(Math.min(ax,bx)-M+L));i<=Math.min(n-1,Math.ceil(Math.max(ax,bx)+M+L));i++) for(let j=Math.max(0,Math.floor(Math.min(az,bz)-M+L));j<=Math.min(n-1,Math.ceil(Math.max(az,bz)+M+L));j++){
      const x=i-L, z=j-L, t=clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1), d=Math.hypot(x-ax-dx*t,z-az-dz*t)-hw; const k=j*n+i; if(d<sd[k]) sd[k]=d; } } }
  return c._p23={st,L,n,sd,A};
}
function sd23(p,x,z){ const L=p.L, n=p.n, u=x+L, v=z+L; if(u<0||v<0||u>=n-1||v>=n-1) return 9; const i=u|0, j=v|0, f=u-i, g=v-j, k=j*n+i, S=p.sd; return (S[k]*(1-f)+S[k+1]*f)*(1-g)+(S[k+n]*(1-f)+S[k+n+1]*f)*g; }
function pave23(c,x,z){
  const dx=x-c.x, dz=z-c.z, lim=(c.K.R+16)*(c.grid?1.1:1); if(dx>lim||dx<-lim||dz>lim||dz<-lim) return 0;
  const p=plan23(c);
  if(c.square){ const sx=x-c.square.x, sz=z-c.square.z; if(sx*sx+sz*sz<c.square.r*c.square.r) return 2; } else if(dx*dx+dz*dz<c.ring*c.ring) return 2;
  return sd23(p,dx,dz)<0?1:0;
}
// ---- the plots ----
const SAT23=(A,B,m)=>{ const ac=Math.cos(A.ry), as=Math.sin(A.ry), bc=Math.cos(B.ry), bs=Math.sin(B.ry), dx=B.x-A.x, dz=B.z-A.z; if(dx*dx+dz*dz>(A.q+B.q+m)*(A.q+B.q+m)) return false;
  for(const [ux,uz] of [[ac,-as],[as,ac],[bc,-bs],[bs,bc]]){ const ra=A.hx*Math.abs(ac*ux-as*uz)+A.hz*Math.abs(as*ux+ac*uz), rb=B.hx*Math.abs(bc*ux-bs*uz)+B.hz*Math.abs(bs*ux+bc*uz); if(Math.abs(dx*ux+dz*uz)>ra+rb+m) return false; } return true; };
function box23(x,z,ry,hx,hz){ return {x,z,ry,hx,hz,q:Math.hypot(hx,hz)}; }
// may this rectangle be built on? (town's own frame; m: the room kept from its neighbours)
function fits23(c,p,G,b,m,st){
  const cs=Math.cos(b.ry), sn=Math.sin(b.ry), R=c.R, wall=c.K.wallH?WALL23:3, kp=c.castle?c.castle+(c.cstyle==='water'?13:6):0;
  const nx=Math.ceil(b.hx*2/1.6), nz=Math.ceil(b.hz*2/1.6), sq=c.square;
  for(let i=0;i<=nx;i++) for(let j=0;j<=nz;j++){ const lx=-b.hx+2*b.hx*i/nx, lz=-b.hz+2*b.hz*j/nz, x=b.x+lx*cs+lz*sn, z=b.z-lx*sn+lz*cs;
    if(sd23(p,x,z)<st) return false;
    const d=Math.hypot(x,z);
    if(c.rv24&&Math.abs(x*c.rv24.nx+z*c.rv24.nz-c.rv24.p0)<c.rv24.S+0.6) return false;   // (nothing on a river town's quays or in its river)
    if(c.grid?Math.max(Math.abs(x),Math.abs(z))>c.gS-wall:d>(c.Rf?c.Rf(Math.atan2(z,x)):R)-wall) return false;
    if(c.innerR&&Math.abs(d-c.innerR)<WALL23) return false;
    if(sq?Math.hypot(x+c.x-sq.x,z+c.z-sq.z)<sq.r+0.6:d<c.ring+0.6) return false;
    if(kp&&Math.abs(x)<kp&&Math.abs(z)<kp) return false; }
  const i0=Math.floor((b.x-b.q-12)/16), i1=Math.floor((b.x+b.q+12)/16), j0=Math.floor((b.z-b.q-12)/16), j1=Math.floor((b.z+b.q+12)/16);
  for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const L=G.get(i*4099+j); if(L) for(const o of L) if(SAT23(o,b,m)) return false; }
  return true;
}
function keep23(G,b){ const k=Math.floor(b.x/16)*4099+Math.floor(b.z/16); let L=G.get(k); if(!L){ L=[]; G.set(k,L); } L.push(b); }
function plots23(c){
  const p=plan23(c); if(p.plots) return p;
  const r=mulberry((c.seed^0x51c0de)>>>0), G=new Map(), vil=c.kind==='village', plots=[], fronts=[];
  // the fronts houses may stand along, the best first: the square, the road round the castle, main streets, cross streets, lanes
  if(!c.castle){ const q=[], n=40; for(let i=0;i<=n;i++){ const a=i/n*6.2832; q.push([Math.cos(a)*(c.ring+0.3),Math.sin(a)*(c.ring+0.3)]); } fronts.push({p:q,hw:0,side:-1,k:'square',pr:0}); }
  else { const S=c.square, q=[], n=36; for(let i=0;i<=n;i++){ const a=i/n*6.2832; q.push([S.x-c.x+Math.cos(a)*(S.r+0.3),S.z-c.z+Math.sin(a)*(S.r+0.3)]); } fronts.push({p:q,hw:0,side:-1,k:'square',pr:0}); }
  for(const s of p.st) for(const side of [-1,1]){ if(s.inner&&side===1) continue; fronts.push({p:s.p,hw:s.w/2,side,k:s.k,pr:s.inner?1:s.k==='main'?2:s.k==='ring'?3:4}); }
  fronts.sort((a,b)=>a.pr-b.pr);
  for(const f of fronts){ let L=0; f.s=[0]; for(let i=1;i<f.p.length;i++){ L+=Math.hypot(f.p[i][0]-f.p[i-1][0],f.p[i][1]-f.p[i-1][1]); f.s.push(L); } f.L=L; }
  const at=(f,s)=>{ let i=1; while(i<f.s.length-1&&f.s[i]<s) i++; const a=f.p[i-1], b=f.p[i], l=f.s[i]-f.s[i-1]||1, t=(s-f.s[i-1])/l; return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),(b[0]-a[0])/l,(b[1]-a[1])/l]; };
  // (side 1 is the street's right hand: for the rings, which run round clockwise as the map lies, the inside)
  const spot=(f,s,w,d,set)=>{ const [px,pz,ux,uz]=at(f,s), nx=-uz*f.side, nz=ux*f.side, o=f.hw+set+d/2; return box23(px+nx*o,pz+nz*o,Math.atan2(-nx,-nz),w/2,d/2); };
  const put=(b,o)=>{ keep23(G,b); const q=Object.assign({t:'plot',x:b.x,z:b.z,ry:b.ry,w:r2(b.hx*2),d:r2(b.hz*2),dist:Math.hypot(b.x,b.z),sd:(Math.round(b.x*97)*73856093^Math.round(b.z*89)*19349663^c.seed)>>>0},o); plots.push(q); return q; };
  // the great buildings first, each on the best front that has room for it
  const sp=[]; if(c.K.wallH) sp.push(c.kind==='empire'||c.kind==='grand'?['cathedral',15,27]:['chapel',8.4,5.8]);
  if(!vil) sp.push(c.kind==='town'?['markethall',10,7]:['markethall',14,9]); if(!vil&&c.kind!=='town') sp.push(['guild',12,9]); sp.push(vil?['smithy',5.2,4.6]:['smithy',5.8,5]);
  for(const [kind,w,d] of sp){ let done=false; const F=kind==='smithy'?fronts.filter(f=>f.pr>=2).concat(fronts):fronts;
    for(const f of F){ if(done) break; const off=r()*f.L; for(let s=0;s<f.L&&!done;s+=2){ const q=(s+off)%f.L; if(q<w/2||q>f.L-w/2) continue; const b=spot(f,q,w,d,kind==='cathedral'?2.2:1); if(!fits23(c,p,G,b,1.6,0.55)) continue; put(b,{sp:kind}); done=true; } } }
  // then homes, side by side along every front
  const inR=c.castle?c.ring+(c.kind==='empire'?30:22):0, midR=c.castle?(c.innerR||c.rs23[0]||c.ring)+14:c.ring+16;
  for(const f of fronts){ let s=r()*1.5; let guard=0;
    while(s<f.L&&guard++<900){
      const a=at(f,Math.min(f.L,s+4)), dc=Math.hypot(a[0],a[1]), zone=c.castle&&dc<inR?'inner':dc<midR?'middle':'outer';
      const w=r2(zone==='inner'?9+r()*2.2:vil?6+r()*1.8:6.4+r()*2.4), d=r2(zone==='inner'?9+r()*1.4:vil?7+r()*1.4:8+r()*1.8), gap=vil?4+r()*5:zone==='inner'?2.2+r()*0.8:2.3+r()*1.3;
      if(s+w>f.L+1.5) break;
      const b=spot(f,s+w/2,w,d,vil?1.6+r()*1.2:0.75+r()*0.5); if(!fits23(c,p,G,b,vil?2.6:1.95,0.5)){ s+=1.3; continue; }
      put(b,{zone,fr:f.k}); s+=w+gap; } }
  // built from the middle outward as the town rises
  // (world version 24) a river town grows across its bridge too: its far bank is built from the bridge's foot outward
  const rv=c.rv24, dO=q=>{ if(!rv||q.x*rv.nx+q.z*rv.nz<rv.p0) return q.dist; const e=rv.p0+rv.S; return Math.min(q.dist,Math.hypot(q.x-rv.nx*e,q.z-rv.nz*e)+10); };
  plots.forEach(q=>{ q.o=q.sp?-1:dO(q)+((q.sd>>>5)%100)*0.12*(vil?1.6:1); }); plots.sort((a,b)=>a.o-b.o);
  p.G=G; p.plots=plots; return p;
}
function cap23(c){ const p=plots23(c), n=p.plots.reduce((s,q)=>s+(q.sp?0:1),0), t=c.t?c.t.tier:5, b=c.kind==='village'?2:c.kind==='town'?3:c.kind==='city'?4:5; return Math.min(c.K.houses*1.5|0,Math.round(n*clamp(0.74+(t-b)*0.045,0.45,1))); }
// ---- yards, lamps, trees: what fills the ground the houses leave ----
function* yards23(c,col){
  const p=plots23(c), G=new Map(), r=mulberry((c.seed^0x9a4d)>>>0), vil=c.kind==='village'; c.decor=[]; if(!c.outsk) c.outsk=[];
  for(const h of c.houses) keep23(G,box23(h.x-c.x,h.z-c.z,h.ry,h.w/2,h.d/2));
  // (a doorway and the steps before it stay clear, and so do a wing and an outside stair)
  const free=(x,z,q)=>!colsHit(x,z,q)&&!footHit(c,x,z,q)&&groundAt(x,z)>0.8;
  const clear=(b,m,st)=>fits23(c,p,G,b,m,st);
  const town=c.t?TIERS[c.t.tier].col+2:0, off=(x,z,q)=>!LTW.some(s=>Math.hypot(s.x-x,s.z-z)<TIERS[s.tier].col+q)&&!structsNear(x,z,3).some(s=>s!==c.t&&Math.hypot(s.x-x,s.z-z)<q+(footR(s.type)||1));
  const lamp=(x,z)=>{ if(c.rv24&&Math.abs((x-c.x)*c.rv24.nx+(z-c.z)*c.rv24.nz-c.rv24.p0)<c.rv24.S) return;   // (world version 24: none on a bridge or a quay)
    if(free(x,z,0.5)&&off(x,z,1)&&!c.decor.some(o=>o.k==='lamp'&&Math.hypot(o.x-x,o.z-z)<9)){ c.decor.push({k:'lamp',x,z}); col({x,z,post:true,pr:0.16,house:true}); } };
  for(const s of p.st){ if(s.k==='lane'&&vil) continue; let acc=5, sd=1; for(let i=1;i<s.p.length;i++){ const a=s.p[i-1], b=s.p[i], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; acc+=l; if(acc<(vil?22:13)) continue; acc=0; sd=-sd; const nx=-(b[1]-a[1])/l*sd, nz=(b[0]-a[0])/l*sd, o=s.w/2+0.15, x=b[0]+nx*o, z=b[1]+nz*o;
      if(Math.hypot(x,z)>c.R-(c.K.wallH?6:2)||sd23(p,x,z)<-0.05||(c.grid&&Math.max(Math.abs(x),Math.abs(z))>c.gS-5)||(c.square&&Math.hypot(x+c.x-c.square.x,z+c.z-c.square.z)<c.square.r+1)) continue; lamp(c.x+x,c.z+z); } }
  yield;
  // a piece in a yard: kept off the streets, the houses and whatever else stands there
  const piece=(t,x,z,ry,hx,hz,extra,solid)=>{ const b=box23(x,z,ry,hx,hz); if(!clear(b,0.55,0.5)) return false;
    const cs=Math.cos(ry), sn=Math.sin(ry); for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const px=c.x+x+i*hx*cs+j*hz*sn, pz=c.z+z-i*hx*sn+j*hz*cs; if(!free(px,pz,0.3)||!off(px,pz,1)) return false; }
    if(c.hl25&&FLAT25.has(t)&&!flat25(c.x+x,c.z+z,ry,hx,hz)) return false;   // (world version 25: on a hillside, a piece that stands flat goes only where the ground under it is near level)
    keep23(G,b); c.outsk.push(Object.assign({t,x:r2(c.x+x),z:r2(c.z+z),ry:r2(ry),cx:r2(c.x+x),cz:r2(c.z+z)},extra||{}));
    if(solid){ const w={x:c.x+x,z:c.z+z,house:true}; if(solid.pr) Object.assign(w,{post:true,pr:solid.pr}); else Object.assign(w,{rot:ry,hx:solid.hx,hz:solid.hz}); if(solid.hi) w.hi=groundAt(c.x+x,c.z+z)+solid.hi; col(w); } return true; };
  // behind each home, as far as its plot goes: a garden bed, a tree, a shed, hay, a bench by the wall
  let n=0; for(const h of c.houses){ if((++n&15)===0) yield; if(h.sp) continue; const q=mulberry((Math.round(h.x*31)^Math.round(h.z*17)^0x77)>>>0), cs=Math.cos(h.ry), sn=Math.sin(h.ry), to=(lx,lz)=>[h.x-c.x+lx*cs+lz*sn,h.z-c.z-lx*sn+lz*cs];
    const tries=vil?6:3; for(let k=0;k<tries;k++){ const v=q(), lx=(q()-0.5)*(h.w+(vil?9:2)), lz=-h.d/2-1.4-q()*(vil?7:3.4), [x,z]=to(lx,lz);
      if(v<0.34) piece('bed',x,z,h.ry+(q()<0.3?Math.PI/2:0),3.1,0.8,{k:Math.floor(q()*4)});
      else if(v<0.6){ const s=0.8+q()*0.35; piece('tree',x,z,q()*6.28,1.2,1.2,{k:Math.floor(q()*9),f:Math.floor(q()*3),s:r2(s)},{pr:0.3}); }
      else if(v<0.7) piece('shed',x,z,h.ry,1.7,1.4,{},{hx:1.6,hz:1.3}); else if(v<0.8) piece('hay',x,z,q()*3,0.7,0.7,{},{pr:0.6}); else if(v<0.88) piece('trough',x,z,h.ry,1.05,0.4,{},{hx:1,hz:0.35}); else if(v<0.95) piece('sacks',x,z,h.ry,0.9,0.5,{}); else piece('cart',x,z,h.ry+Math.PI/2*q(),1.5,0.9,{},{hx:1.2,hz:0.7}); } }
  yield;
  // green corners: trees and a bench wherever a good piece of ground is left over
  const E=c.grid?c.gS:c.R; for(let k=0,m=Math.round(E*(vil?1.1:1.7));k<m;k++){ const a=r()*6.2832, d=c.grid?0:Math.sqrt(r())*E, x=c.grid?(r()-0.5)*2*E:Math.cos(a)*d, z=c.grid?(r()-0.5)*2*E:Math.sin(a)*d, v=r();
    if(c.kind==='empire'&&Math.hypot(x,z)>c.rs23[2]+20) continue;
    const wallRoom=c.grid?c.gS-Math.max(Math.abs(x),Math.abs(z)):(c.Rf?c.Rf(Math.atan2(z,x)):c.R)-Math.hypot(x,z); if(c.K.wallH&&wallRoom<WALL23+1) continue;
    if(v<0.72){ if(clear(box23(x,z,0,1.3,1.3),1,1)&&free(c.x+x,c.z+z,1.1)&&off(c.x+x,c.z+z,2)){ keep23(G,box23(x,z,0,1.3,1.3)); c.decor.push({k:'tree',x:c.x+x,z:c.z+z}); col({x:c.x+x,z:c.z+z,post:true,pr:0.3,house:true}); } }
    else if(v<0.86) piece('bench',x,z,r()*6.28,1,0.35,{}); else piece('tree',x,z,r()*6.28,1.3,1.3,{k:Math.floor(r()*9),f:Math.floor(r()*3),s:r2(0.95+r()*0.4)},{pr:0.3}); }
  // the square: a statue in a capital, seats round its edge
  if(c.square){ const S=c.square; for(let k=0;k<4;k++){ const a=0.2+k*1.5708, x=S.x+Math.cos(a)*(S.r-2.2), z=S.z+Math.sin(a)*(S.r-2.2); if(free(x,z,1.1)){ c.outsk.push({t:'bench',x:r2(x),z:r2(z),ry:r2(Math.PI/2-a),cx:r2(x),cz:r2(z)}); } } }
}
// ---- the walking network: points along every street, across the square and out through the gates ----
function walk23(c,nadd){
  const p=plan23(c), at=(q)=>nadd(c.x+q[0],c.z+q[1]);
  for(const s of p.st){ let last=-1, first=-1; const Q=[s.p[0]]; let acc=0; for(let i=1;i<s.p.length;i++){ let a=s.p[i-1]; const b=s.p[i]; let L=Math.hypot(b[0]-a[0],b[1]-a[1]); while(acc+L>=3.9){ const t=(3.9-acc)/L; a=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]; Q.push(a); L=Math.hypot(b[0]-a[0],b[1]-a[1]); acc=0; } acc+=L; } Q.push(s.p[s.p.length-1]);
    for(const q of Q){ const k=at(q); if(k>=0){ last=k; if(first<0) first=k; } }
    if(s.k==='main'&&c.castle&&s.i===0&&first>=0) c.southIn=first; if(s.out&&last>=0) c.gateOut.push(last); }
  const S=c.square||{x:c.x,z:c.z,r:c.ring}, ok=c.square?0:(c.t?TIERS[c.t.tier].col+1.5:4); for(let x=-S.r+2;x<=S.r-2;x+=4.4) for(let z=-S.r+2;z<=S.r-2;z+=4.4){ const d=Math.hypot(x,z); if(d<S.r-1.4&&d>ok) nadd(S.x+x,S.z+z); }
}
