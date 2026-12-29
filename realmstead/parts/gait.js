// ================= feet that stand on the ground (edits179) =================
// (the owner, 29 Dec: "make sure that the skeletons underneath the horses and the animals and the players kind of make sense, and they contact the
// ground when they run ... it doesn't look like they're really running in the real environment") The artist's walk and gallop were played faster or slower
// than their own pace, up to a cap: at the speeds things really go a planted foot slid half a stride. Here each beast's gaits are worked out anew when its
// motions are made: the artist's back, neck, head and tail, and legs that follow their feet: a foot comes down, stays where it is while the body goes over it,
// rolls off its toe, folds and reaches forward again. A clip goes one stride (`lam`, metres at size 1) however fast it is played, so it is played by the ground
// covered (beastStep) and a foot that is down does not slide.
const GAIT={
  // when each foot comes down (left hind, right hind, left fore, right fore: shares of a stride), how long it stays (hind, fore), how high it is carried (of
  // the leg), how far it folds, how it rolls off its toe, how much of the artist's back and neck, the body's bounce and rocking
  walk:{o:[0,0.5,0.25,0.75],d:[0.62,0.6],h:[0.075,0.1],f:[0.75,1.0],r:[0.5,0.45],from:'Walk',k:0.8,b:0.012,n:2,p:0,N:20},
  trot:{o:[0,0.5,0.5,0],d:[0.4,0.38],h:[0.12,0.17],f:[0.95,1.35],r:[0.6,0.55],from:'Walk',k:0.35,b:0.028,n:2,p:0,N:20},
  canter:{o:[0.3,0,0.62,0.3],d:[0.32,0.3],h:[0.15,0.2],f:[1.0,1.45],r:[0.7,0.6],from:'Run',k:0.55,b:0.03,n:1,p:0.055,N:24},
  gallop:{o:[0.15,0,0.58,0.41],d:[0.25,0.24],h:[0.21,0.27],f:[1.2,1.7],r:[0.75,0.7],from:'Run',k:0.7,b:0.022,n:1,p:0.05,N:28},
  // (what bounds rather than gallops: both hind feet nearly together, then both fore)
  bound:{o:[0.09,0,0.58,0.47],d:[0.24,0.25],h:[0.2,0.24],f:[1.1,1.5],r:[0.75,0.7],from:'Run',k:0.8,b:0.03,n:1,p:0.05,N:24} };
const gSm=(a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); }, gFr=x=>x-Math.floor(x);
function gMul(a,b){ return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]; }
const gInv=q=>[-q[0],-q[1],-q[2],q[3]], gRx=t=>[Math.sin(t/2),0,0,Math.cos(t/2)];
function gRot(q,v){ const x=q[0],y=q[1],z=q[2],w=q[3], a=2*(y*v[2]-z*v[1]), b=2*(z*v[0]-x*v[2]), c=2*(x*v[1]-y*v[0]); return [v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]; }
const gAdd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], gSub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
function gNl(a,b,t){ const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1, q=[0,1,2,3].map(i=>a[i]*(1-t)+s*b[i]*t), l=Math.hypot(...q)||1; return q.map(x=>x/l); }
// where every joint is and how it is turned, from each joint's own turn and place
function gFK(par,q,t,W){ W=W||{q:[],p:[]}; for(let i=0;i<par.length;i++){ const j=par[i]; if(j<0){ W.q[i]=q[i]; W.p[i]=t[i]; } else { W.q[i]=gMul(W.q[j],q[i]); W.p[i]=gAdd(W.p[j],gRot(W.q[j],t[i])); } } return W; }
// two bones in the plane the leg swings in: the turns that bring the end of the second to (y,z) from the first's root; bent the way `side` tells
const g2len=v=>Math.hypot(v[1],v[2]), g2ang=v=>Math.atan2(v[2],-v[1]);   // (angle: 0 straight down, forward positive)
// a beast's skeleton: its joints as they stand, its four legs (left hind, right hind, left fore, right fore) and their feet
function gaitRig(h,foot){ const N=h.names, id=n=>N.indexOf(n), q0=h.rest.map(r=>r.slice(3,7)), t0=h.rest.map(r=>r.slice(0,3)), W0=gFK(h.par,q0,t0), farm=id('FrontFoot_L')>=0, own=id('IKFrontLeg_L')<0&&!farm, L=[];
  for(const [s,f] of [['_L',0],['_R',0],['_L',1],['_R',1]]){ const n=farm?(f?['FrontUpLeg','FrontLowLeg']:['BackUpLeg','BackLowLeg']):f?['FrontUpperLeg','FrontLowerLeg']:['BackLeg','BackUpperLeg','BackLowerLeg'];
    const c=n.map(x=>id(x+s)), ft=farm?[id((f?'FrontFoot':'BackFoot')+s)]:own?[id((f?'FF':'FFB')+s)]:[id((f?'IKFrontLeg':'IKBackLeg')+s),id((f?'FF':'FFB')+s)], sh=farm?-1:f?id('FrontShoulder'+s):-1, E=W0.p[ft[0]], F=foot[ft[ft.length-1]]||foot[ft[0]]||{toe:E[2]+0.2,heel:E[2]-0.1,y:0};
    const P=c.map(i=>W0.p[i]), leg={f,s,c,ft,sh,own,E,toe:[E[0],F.y,F.toe],heel:[E[0],F.y,F.heel],P,x:E[0]}; leg.v=[]; for(let i=0;i<c.length;i++) leg.v.push(gSub(i+1<c.length?P[i+1]:E,P[i]));
    // the shoulder blade: a real joint of the horse's own; of the others, whose blade does not turn, the foreleg's top is moved along the arc of one
    // (which way the middle joint bends, as the leg stands: a horse's knee forward, a dog's elbow back)
    { const V=leg.v, a=V.length===3?gAdd(V[0],V[2]):V[0], b=g2ang(a)-g2ang(V[1]); leg.sd=Math.abs(b)>0.03?Math.sign(b):f||V.length===3?1:-1; }
    if(f){ const top=own?W0.p[sh]:gAdd(P[0],[0,0.42*(P[0][1]-E[1]),-0.06*(P[0][1]-E[1])]); leg.top=top; leg.a=gSub(P[0],top); }
    L.push(leg); }
  return {h,N,par:h.par,q0,t0,W0,L,H:W0.p[L[0].c[0]][1],farm,own,top:id(farm?'Body':'Body'),id}; }
function gTwo(u,v,y,z,side){ const a=g2len(u), b=g2len(v), d=Math.min(Math.hypot(y,z),(a+b)*0.9995), dir=Math.atan2(z,-y), lo=Math.abs(a-b)*1.02, D=Math.max(d,lo), A=Math.acos(Math.min(1,Math.max(-1,(a*a+D*D-b*b)/(2*a*D)))), B=Math.acos(Math.min(1,Math.max(-1,(b*b+D*D-a*a)/(2*b*D))));
  // (u's angle then v's; a turn about x by t takes an angle down by t)
  return [g2ang(u)-(dir+side*A),g2ang(v)-(dir-side*B),d]; }
const gLean=(G,l,W,E)=>{ const i=l.c[0], a=((E[0]-W.p[i][0])-(l.E[0]-G.W0.p[i][0]))/Math.max(0.3,W.p[i][1]-E[1])/2; return [0,0,a,1-a*a/2]; };
const gRyz=(v,t)=>{ const c=Math.cos(t), s=Math.sin(t); return [v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c]; };
// one leg set so that its foot is at `toe` (its place there, y and z) turned by `pt`: W the body's joints as they are now; k how far the knee gives (the fore leg
// carried forward: how far the blade swings, `sg`). Writes the legs' own turns into q (and places into t)
function gaitLeg(G,l,q,t,W,toe,pt,sg){ const P=G.par, e=gRyz(gSub(l.E,l.toe),pt), E=[l.E[0],toe[0]+e[1],toe[1]+e[2]], lz=gLean(G,l,W,E);   // (the foot keeps its own line; the leg leans as the body sways over it)
  const set=(i,th)=>{ const w=gMul(lz,gMul(gRx(th),G.W0.q[i])), p=P[i]; q[i]=gMul(gInv(p<0?[0,0,0,1]:W.q[p]),w); W.q[i]=w; if(p>=0) W.p[i]=gAdd(W.p[p],gRot(W.q[p],t[i])); };
  let miss=0;
  if(!l.f&&l.c.length===3){ const p=W.p[l.c[0]], u=gAdd(l.v[0],l.v[2]), y=E[1]-p[1], z=E[2]-p[2], [a,b,d]=gTwo(u,l.v[1],y,z,l.sd); set(l.c[0],a); set(l.c[1],b); set(l.c[2],a); miss=Math.hypot(y,z)-d; }
  else if(!l.f){ const p=W.p[l.c[0]], y=E[1]-p[1], z=E[2]-p[2], [a,b,d]=gTwo(l.v[0],l.v[1],y,z,l.sd); set(l.c[0],a); set(l.c[1],b); miss=Math.hypot(y,z)-d; }
  else { let th=sg; const base=l.own?W.p[l.sh]:gAdd(W.p[l.sh>=0?l.sh:l.c[0]],gSub(l.top,G.W0.p[l.sh>=0?l.sh:l.c[0]]));
    // on the ground the knee is straight: the blade turns until the leg reaches; in the air the blade swings and the knee gives
    if(th===null){ const v=gAdd(l.v[0],l.v[1]), y=E[1]-base[1], z=E[2]-base[2], r=gTwo(l.a,v,y,z,1); th=Math.max(-0.62,Math.min(0.62,r[0])); miss=Math.hypot(y,z)-r[2]; }
    const d0=gSub(gRyz(l.a,th),l.a); if(l.own) set(l.sh,th); else if(l.sh>=0){ const p=P[l.sh], v=gRot(gInv(W.q[p]),d0); t[l.sh]=gAdd(t[l.sh],v); W.p[l.sh]=gAdd(W.p[l.sh],d0); } else { const p=P[l.c[0]], v=gRot(gInv(W.q[p]),d0); t[l.c[0]]=gAdd(t[l.c[0]],v); }
    const i=l.c[0]; W.p[i]=gAdd(W.p[P[i]],gRot(W.q[P[i]],t[i])); const p=W.p[i], y=E[1]-p[1], z=E[2]-p[2], [a,b,d]=gTwo(l.v[0],l.v[1],y,z,l.sd); set(i,a); set(l.c[1],b); miss=Math.max(miss,Math.hypot(y,z)-d); l.th=th; }
  const f=l.ft[0]; if(l.own){ const w=gMul(gRx(pt),G.W0.q[f]), p=P[f]; q[f]=gMul(gInv(W.q[p]),w); W.q[f]=w; W.p[f]=gAdd(W.p[p],gRot(W.q[p],t[f])); } else { q[f]=gMul(gRx(pt),G.W0.q[f]); t[f]=E; W.q[f]=q[f]; W.p[f]=E; if(l.ft[1]>=0&&l.ft[1]!==undefined) q[l.ft[1]]=G.q0[l.ft[1]]; }
  return miss; }
// an artist's clip read as numbers: a joint's turn and place at any share u of it, going round
function gaitRead(h,c,raw){ const T=new Map(); let o=0; for(const [b,k,n] of c.tr){ const d=k?3:4, v=new Float32Array(n*d); for(let i=0;i<n*d;i++) v[i]=raw[o++]/32767*(k?c.m:1); T.set(b*2+k,{n,d,v}); }
  const at=(b,k,u,round)=>{ const s=T.get(b*2+k); if(!s) return null; const {n,d,v}=s; if(n===1) return Array.from(v); const m=n-1, x=round?gFr(u)*m:Math.min(1,Math.max(0,u))*m, i=Math.min(m-1,Math.floor(x)), f=x-i, g=j=>{ j=round?((j%m)+m)%m:Math.min(m,Math.max(0,j)); return v.subarray(j*d,j*d+d); };
    const a=g(i-1), p=g(i), r=g(i+1), e=g(i+2), out=[], sg=w=>d===4&&(w[0]*p[0]+w[1]*p[1]+w[2]*p[2]+w[3]*p[3])<0?-1:1, sa=sg(a), sr=sg(r), se=sg(e);
    for(let q=0;q<d;q++){ const y0=a[q]*sa, y1=p[q], y2=r[q]*sr, y3=e[q]*se; out.push(y1+0.5*f*(y2-y0+f*(2*y0-5*y1+4*y2-y3+f*(3*(y1-y2)+y3-y0)))); }
    if(d===4){ const l=Math.hypot(...out)||1; for(let q=0;q<4;q++) out[q]/=l; } return out; };
  return {T,at,d:c.d,n:c.n}; }
// when in the artist's gallop (or walk) the right hind foot comes down, so that its back and neck go with the new feet
function gaitWhen(G,A){ if(A.mid!==undefined) return A.mid; const l=G.L[1], f=l.ft[0], S=48, y=[], z=[]; for(let i=0;i<S;i++){ const p=A.at(f,1,i/S,true)||G.t0[f]; y.push(p[1]); z.push(p[2]); } let best=0, bw=-1;
  // (the middle of its time on the ground, weighed by how low it is, while it goes back)
  const lo=Math.min(...y), hi=Math.max(...y); let cs=0, sn=0; for(let i=0;i<S;i++){ const back=z[(i+1)%S]<z[i]-1e-4, w=back?Math.max(0,1-(y[i]-lo)/(0.22*(hi-lo)+1e-6)):0; cs+=w*Math.cos(i/S*6.28318); sn+=w*Math.sin(i/S*6.28318); } return gFr(Math.atan2(sn,cs)/6.28318); }
// one gait of one beast: `lam` its stride and `gt` which (GAIT); A the artist's clip its back comes from. Made a moment of the stride at a time (it can wait for the next
// frame at each `yield`), or at once
function gaitMake(G,A,gt,lam,o){ const it=gaitGen(G,A,gt,lam,o); let r; do r=it.next(); while(!r.done); return r.value; }
function* gaitGen(G,A,gt,lam,o){ const D=Object.assign({},GAIT[gt],o||{}), N=D.N, nb=G.N.length, H=G.H, mid=gaitWhen(G,A), body=G.id('Body'), root=G.farm?G.id('root'):-1, Q=[], T=[], skip=new Set();
  for(const l of G.L){ for(const i of l.c) skip.add(i); for(const i of l.ft) skip.add(i); if(l.sh>=0) skip.add(l.sh); }
  const hm=(D.o[1]+D.d[0]/2), legs=G.L.map((l,i)=>{ const dt=Math.min(D.d[l.f],(l.f?0.84:0.9)*H/lam), S=lam*dt, c=l.toe[2]+(D.c?D.c[l.f]*H:0)+(l.f?0.02:0.0)*H; return {l,o:D.o[i],d:dt,S,z1:c+S/2,z0:c-S/2,h:D.h[l.f]*H,fo:D.f[l.f],ro:D.r[l.f]}; });
  // (a foot's place and turn at a share of the stride)
  const foot=(g,ph)=>{ const u=gFr(ph-g.o); if(u<g.d){ const s=u/g.d; return {on:true,z:g.z1-g.S*s,y:0,p:g.ro*Math.pow(Math.max(0,(s-0.62)/0.38),2),s}; }
    const w=(u-g.d)/(1-g.d), k0=-Math.min(1.3,0.42*(1-g.d)/g.d)*g.S, k1=-Math.min(1.0,0.34*(1-g.d)/g.d)*g.S, w2=w*w, w3=w2*w, z=g.z0*(2*w3-3*w2+1)+k0*(w3-2*w2+w)+g.z1*(3*w2-2*w3)+k1*(w3-w2);
    const y=g.h*Math.pow(Math.sin(Math.PI*Math.pow(w,g.l.f?0.82:0.9)),1.15); let p=g.ro*(1-gSm(0,0.3,w))+g.fo*Math.sin(Math.PI*Math.min(1,Math.pow(w/0.86,0.75)))*(w<0.86?1:0)-0.16*gSm(0.6,0.92,w)*(1-gSm(0.93,1,w)); return {on:false,z,y,p,w}; };
  // the back, neck, head and tail as the artist moves them, less of it, and the body's own bounce and rocking
  const base=ph=>{ const u=gFr(ph-hm+mid), q=[], t=[]; for(let b=0;b<nb;b++){ q[b]=G.q0[b]; t[b]=G.t0[b]; if(skip.has(b)) continue; const r=A.at(b,0,u,true), m=A.at(b,1,u,true); if(r) q[b]=gNl(G.q0[b],r,b===body?D.k*0.8:/Tail|Ear/.test(G.N[b])?1:D.k); if(m) t[b]=G.t0[b].map((x,i)=>x+(m[i]-x)*(i===1?0.3:i===2?0.35:0.5)*D.k); }
    const mdl=D.n===2?D.d[0]/2:D.o[1]+0.5*(D.o[2]+D.d[1]-D.o[1]); t[body]=[t[body][0],t[body][1]-D.b*H*Math.cos(6.28318*D.n*(ph-mdl)),t[body][2]]; if(D.p) q[body]=gMul(gRx(-D.p*Math.cos(6.28318*(ph-hm))),q[body]); return [q,t]; };
  // how far the body must come down for every foot on the ground to reach it: smoothly round the stride
  const M=N, need=[]; for(let i=0;i<M;i++){ const [q,t]=base(i/M), W=gFK(G.par,q,t); let n=0; for(let it=0;it<4;it++){ let x=0; for(const g of legs){ const F=foot(g,i/M); if(F.on){ const l=g.l; l.x=W.p[l.c[0]][0]; x=Math.max(x,gaitLeg(G,l,q.slice(),t.slice(),{q:W.q.slice(),p:W.p.slice()},[F.y+n,F.z],F.p,l.f?null:0)); } } if(x<1e-3) break; n+=x*1.25; } need.push(n); yield; }
  const flat=need.map((v,i)=>{ let s=0, k=0; for(let j=-M/4;j<=M/4;j++){ const w=Math.exp(-j*j/(M*M/40)); s+=w*need[((i+j)%M+M)%M]; k+=w; } return s/k; }); let lift=0; need.forEach((v,i)=>{ lift=Math.max(lift,v-flat[i]); }); const drop=ph=>{ const x=gFr(ph)*M, i=Math.floor(x), f=x-i; return lift+flat[i%M]*(1-f)+flat[(i+1)%M]*f; };
  // the fore legs' blades: turned as the foot on the ground asks, and carried smoothly over from its leaving it to its coming down
  const blade=(g,ph)=>{ const [q,t]=base(ph); t[body]=[t[body][0],t[body][1]-drop(ph),t[body][2]]; const W=gFK(G.par,q,t), F=foot(g,ph); g.l.x=W.p[g.l.c[0]][0]; gaitLeg(G,g.l,q,t,W,[F.y,F.z],F.p,null); return g.l.th; };
  for(const g of legs) if(g.l.f){ g.b0=blade(g,g.o+g.d*0.999); g.b1=blade(g,g.o+0.001); yield; }
  let miss=0; for(let i=0;i<=N;i++){ const ph=(i%N)/N, [q,t]=base(ph); t[body]=[t[body][0],t[body][1]-drop(ph),t[body][2]]; const W=gFK(G.par,q,t);
    for(const g of legs){ const F=foot(g,ph), l=g.l; l.x=W.p[l.c[0]][0]; const s=!l.f||F.on?null:g.b0+(g.b1-g.b0)*gSm(0.12,0.86,F.w)+(g.b1-g.b0)*0.12*Math.sin(Math.PI*F.w); const m=gaitLeg(G,l,q,t,W,[F.y,F.z],F.p,l.f?s:0); if(F.on) miss=Math.max(miss,m); if(D.toes) D.toes(q,W,l,F); }
    Q.push(q); T.push(t); yield; }
  const tr=gaitTracks(G,Q,T,N);
  return {gt,lam,N,tr,drop:lift,miss,o:D.o,d:D.d,feet:legs.map(g=>({o:g.o,d:g.d,z:g.l.toe[2]+(D.c?D.c[g.l.f]*H:0)+(g.l.f?0.02:0)*H,x:g.l.E[0],S:g.S}))}; }

// ---- the soles: of each foot the points it moves, how low they are, where its toe and its heel ----
function gaitFeet(h,pos,sj,sw,ib){ const farm=h.names.includes('FrontFoot_L'), id=n=>h.names.indexOf(n), W=gFK(h.par,h.rest.map(r=>r.slice(3,7)),h.rest.map(r=>r.slice(0,3))), o={}, n=pos.length/3;
  for(const nm of farm?['FrontFoot_L','FrontFoot_R','BackFoot_L','BackFoot_R']:['FF_L','FF_R','FFB_L','FFB_R']){ const b=id(nm), e=b*16, V=[]; if(b<0) continue;
    for(let i=0;i<n;i++){ let w=0; for(let c=0;c<4;c++) if(sj[i*4+c]===b) w+=sw[i*4+c]/255; if(w<0.5) continue; const x=pos[i*3], y=pos[i*3+1], z=pos[i*3+2]; V.push(gAdd(W.p[b],gRot(W.q[b],[ib[e]*x+ib[e+4]*y+ib[e+8]*z+ib[e+12],ib[e+1]*x+ib[e+5]*y+ib[e+9]*z+ib[e+13],ib[e+2]*x+ib[e+6]*y+ib[e+10]*z+ib[e+14]]))); }
    let y=1e9, hi=-1e9; for(const v of V){ y=Math.min(y,v[1]); hi=Math.max(hi,v[1]); } let toe=-1e9, heel=1e9; for(const v of V) if(v[1]<y+Math.max(0.05,(hi-y)*0.25)){ toe=Math.max(toe,v[2]); heel=Math.min(heel,v[2]); } o[b]={y,toe,heel}; }
  return o; }
// a leg from where its top is now to its foot raised or let down by `dy` (a stone under it, the land falling away): its two bones alone turn, the foot keeps its own turn
function gaitNudge(G,l,q,t,W,dy){ const P=G.par, f=l.ft[0], e=W.p[f], E=[e[0],e[1]+dy,e[2]], fq=W.q[f], i=l.c[0], p=W.p[i], y=E[1]-p[1], z=E[2]-p[2], three=l.c.length===3, u=three?gAdd(l.v[0],l.v[2]):l.v[0], [a,b,d]=gTwo(u,l.v[1],y,z,l.sd);
  const lz=gLean(G,l,W,E), set=(i,th)=>{ const w=gMul(lz,gMul(gRx(th),G.W0.q[i])), p=P[i]; q[i]=gMul(gInv(W.q[p]),w); W.q[i]=w; W.p[i]=gAdd(W.p[p],gRot(W.q[p],t[i])); };
  set(i,a); set(l.c[1],b); if(three) set(l.c[2],a); const j=P[f]; if(l.own) q[f]=gMul(gInv(W.q[j]),fq); else t[f]=j<0?E:gRot(gInv(W.q[j]),gSub(E,W.p[j])); return Math.hypot(y,z)-d; }
// ---- one beast's motions carried over to another whose joints lie elsewhere: every joint turns in the world as it did (`ref` a rig, `A` its clip read), its body
// moves in the measure of its legs. What comes back is read as the artist's own clip is (gaitMake)
function gaitLend(R0,A,G,S,gain){ const k=G.H/R0.H, nb=G.N.length, F=[], T=[], map=G.N.map(n=>R0.N.indexOf(n)), bd=G.id('Body'), b0=R0.id('Body');
  for(let i=0;i<=S;i++){ const u=i/S, q=R0.q0.map((r,b)=>A.at(b,0,u,false)||r), t=R0.t0.map((r,b)=>A.at(b,1,u,false)||r), W=gFK(R0.par,q,t), wq=[], o=[]; for(let b=0;b<nb;b++){ const m=map[b], p=G.par[b]; let d=m<0?(p<0?[0,0,0,1]:wq[p]):gMul(W.q[m],gInv(R0.W0.q[m])); if(gain&&gain[G.N[b]]&&p>=0){ const r=gMul(gInv(wq[p]),d), g=gain[G.N[b]], a=2*Math.acos(Math.min(1,Math.abs(r[3])))*g, s=Math.hypot(r[0],r[1],r[2]); if(s>1e-6){ const e=Math.sin(a/2)/s*(r[3]<0?-1:1); d=gMul(wq[p],[r[0]*e,r[1]*e,r[2]*e,Math.cos(a/2)]); } } wq[b]=d; o[b]=p<0?gMul(d,G.W0.q[b]):gMul(gInv(gMul(wq[p],G.W0.q[p])),gMul(d,G.W0.q[b])); }
    F.push(o); T.push(gAdd(G.t0[bd],gSub(W.p[b0],R0.W0.p[b0]).map(x=>x*k))); }
  const at=(b,kind,u,round)=>{ if(kind&&b!==bd) return null; const x=(round?gFr(u):Math.min(1,Math.max(0,u)))*S, i=Math.min(S-1,Math.floor(x)), f=x-i; return kind?T[i][0]===undefined?null:[0,1,2].map(j=>T[i][j]*(1-f)+T[i+1][j]*f):gNl(F[i][b],F[i+1][b],f); };
  return {at,d:A.d,F,T,S}; }
// a motion on the spot (standing, grazing, looking about) with the feet where they stand: the legs follow the body
function gaitStand(G,L,N,o){ o=o||{}; const Q=[], T=[], bd=G.id('Body'); for(let i=0;i<=N;i++){ const u=i/N, q=G.q0.map((r,b)=>L.at(b,0,u,false)||r), t=G.t0.map((r,b)=>L.at(b,1,u,false)||r); let W;
    if(!o.free) for(let it=0;it<3;it++){ W=gFK(G.par,q,t); let miss=0; for(const l of G.L){ l.x=W.p[l.c[0]][0]; miss=Math.max(miss,gaitLeg(G,l,q,t,W,[0,l.toe[2]],0,l.f?0:0)); } if(miss<1e-3) break; t[bd]=[t[bd][0],t[bd][1]-miss*1.2,t[bd][2]]; }
    if(o.low){ W=gFK(G.par,q,t); t[bd]=[t[bd][0],t[bd][1]-o.low(W),t[bd][2]]; }
    Q.push(q); T.push(t); } return gaitTracks(G,Q,T,N); }
function gaitTracks(G,Q,T,N){ const tr=[], nb=G.N.length; for(let b=0;b<nb;b++){ let dq=0, dt=0; for(let i=0;i<=N;i++){ if(i){ const a=Q[i-1][b], c=Q[i][b]; if(a[0]*c[0]+a[1]*c[1]+a[2]*c[2]+a[3]*c[3]<0) Q[i][b]=c.map(x=>-x); } for(let j=0;j<4;j++) dq=Math.max(dq,Math.abs(Q[i][b][j]-Q[0][b][j])); for(let j=0;j<3;j++) dt=Math.max(dt,Math.abs(T[i][b][j]-T[0][b][j])); }
    if(dq>1e-4) tr.push([b,0,Float32Array.from(Q.flatMap(q=>q[b]))]); else tr.push([b,0,Float32Array.from(Q[0][b])]); if(dt>1e-4) tr.push([b,1,Float32Array.from(T.flatMap(t=>t[b]))]); else if(G.t0[b].some((x,j)=>Math.abs(x-T[0][b][j])>1e-4)) tr.push([b,1,Float32Array.from(T[0][b])]); } return tr; }
