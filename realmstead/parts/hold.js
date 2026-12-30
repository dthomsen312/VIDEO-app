// ---- (edits174) stones and logs hold you where they are seen (the owner, 29 December: "able to walk through a boulder ...
// I gotta walk through them. Same with parts of the log") ----
// A stone is drawn stretched and tilted, on the high slopes up to twenty metres across; it held you as a circle with a flat
// top. Now a boulder, a stone, a vein, a block of ice or a fallen log holds people and beasts by the shape that is drawn. The
// first time somebody comes near one, its faces are set where they stand (HOLD.S, the last 64 kept). What of it lies between
// the knee and the head of whoever comes makes an outline on the ground they are kept out of (holdRing, one for each eighth
// of a metre up, made when first asked for); what lies under their knee they step onto, and there they stand on the stone.
const HOLD={S:new Map(),n:0,knee:0.4,head:1.75,top:-1e9};
const lies=o=>{ const D=OBJ[o.t]; return D.col>0&&D.top>0; }, lieReach=o=>o.s*(o.t===LOG?1.5:1.35);
function holdShape(o){
  const k=o.mi===undefined?-1:o.mi; let S=HOLD.S.get(o); if(S&&S.k===k&&S.y===o.y&&S.s===o.s){ S.n=++HOLD.n; return S; }
  const g=GEO[meshKey(o)], P=g.attributes.position.array, I=g.index?g.index.array:null, m=objMatrix(o,'main').elements, W=new Float32Array(P.length); let R=0, lo=1e9, hi=-1e9;
  for(let a=0;a<P.length;a+=3){ const x=P[a], y=P[a+1], z=P[a+2], X=m[0]*x+m[4]*y+m[8]*z+m[12]-o.x, Y=m[1]*x+m[5]*y+m[9]*z+m[13], Z=m[2]*x+m[6]*y+m[10]*z+m[14]-o.z; W[a]=X; W[a+1]=Y; W[a+2]=Z; R=Math.max(R,X*X+Z*Z); if(Y<lo) lo=Y; if(Y>hi) hi=Y; }
  const a=o.t===LOG?o.rot||0:0; S={k,log:o.t===LOG,c:Math.cos(a),q:Math.sin(a),x:o.x,z:o.z,y:o.y,s:o.s,bare:!o.ore&&!featAt(o.x,o.z),W,I,nt:(I?I.length:P.length/3)/3,R:Math.sqrt(R),lo,hi,L:new Map(),n:++HOLD.n}; HOLD.S.set(o,S);
  if(HOLD.S.size>64){ let old=null, b=Infinity; for(const [q,T] of HOLD.S) if(T.n<b){ b=T.n; old=q; } HOLD.S.delete(old); }
  return S; }
// the outline of what of it stands between height k/8 and as much further up as a body does, or null: as seen from its middle all
// round, bays and all (q), which is what stops you. A side of it that lies under the ground stops nobody who comes near (f: which sides are seen): a great one on a steep slope has half of itself in the hill; but nobody is ever within it, under a face that hangs over the slope either
function holdRing(S,k){
  let r=S.L.get(k); if(r!==undefined) return r; r=null; const y0=k/8, y1=y0+HOLD.head-HOLD.knee, W=S.W, I=S.I, Q=[], E=[], C=[], D=[];
  if(y0<S.hi&&y1>S.lo) for(let t=0;t<S.nt;t++){ C.length=0; const i0=(I?I[t*3]:t*3)*3, i1=(I?I[t*3+1]:t*3+1)*3, i2=(I?I[t*3+2]:t*3+2)*3, a=W[i0+1], b=W[i1+1], c=W[i2+1]; if((a<y0&&b<y0&&c<y0)||(a>y1&&b>y1&&c>y1)) continue;
    // (a face cut to the band, first by its floor, then by its top)
    C.push(W[i0],a,W[i0+2],W[i1],b,W[i1+2],W[i2],c,W[i2+2]);
    for(const [y,s] of [[y0,1],[y1,-1]]){ D.length=0; for(let i=0,n=C.length;i<n;i+=3){ const j=(i+3)%n, u=(C[i+1]-y)*s, v=(C[j+1]-y)*s; if(u>=0) D.push(C[i],C[i+1],C[i+2]); if((u<0)!==(v<0)){ const f=u/(u-v); D.push(C[i]+(C[j]-C[i])*f,y,C[i+2]+(C[j+2]-C[i+2])*f); } } C.length=0; for(const v of D) C.push(v); }
    // (each side of it in steps of half a metre: is that step seen, or under the ground)
    for(let i=0,n=C.length;i<n;i+=3){ const j=(i+3)%n, dx=C[j]-C[i], dy=C[j+1]-C[i+1], dz=C[j+2]-C[i+2], m=S.bare?Math.max(1,Math.ceil(Math.hypot(dx,dz)*2)):1; let px=C[i], pz=C[i+2], pu=S.bare&&groundAt(S.x+px,S.z+pz)>C[i+1]+0.03;
      for(let h=1;h<=m;h++){ const f=h/m, x=C[i]+dx*f, z=C[i+2]+dz*f, u=S.bare&&groundAt(S.x+x,S.z+z)>C[i+1]+dy*f+0.03; Q.push([px,pz]); E.push(px,pz,x,z,pu&&u?0:1); px=x; pz=z; pu=u; } } }
  if(Q.length>2){ Q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]); const H=[], turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    for(const L of [Q,Q.slice().reverse()]){ const n0=H.length; for(const p of L){ while(H.length-n0>1&&turn(H[H.length-2],H[H.length-1],p)<=1e-7) H.pop(); H.push(p); } H.pop(); }
    if(H.length>2){ let x=0, z=0, m=0; for(let i=0;i<H.length;i++){ const p=H[i], q=H[(i+1)%H.length], w=p[0]*q[1]-q[0]*p[1]; m+=w; x+=(p[0]+q[0])*w; z+=(p[1]+q[1])*w; } if(Math.abs(m)>1e-6){ x/=3*m; z/=3*m; } else { x=H[0][0]; z=H[0][1]; }
      let far=0; for(const p of H) far=Math.max(far,Math.hypot(p[0]-x,p[1]-z)); const N=clamp(Math.ceil(far*42),56,168), st=6.283185/N, A=new Float32Array(N), V=new Float32Array(N);
      for(let i=0;i<E.length;i+=5){ const ax=E[i]-x, az=E[i+1]-z, bx=E[i+2]-x, bz=E[i+3]-z, w=ax*bz-az*bx; if(Math.abs(w)<1e-9) continue; let f=Math.atan2(az,ax)/st, g=Math.atan2(bz,bx)/st; if(g-f>N/2) g-=N; else if(f-g>N/2) f-=N; const lo=Math.ceil(Math.min(f,g)), hi=Math.floor(Math.max(f,g)); for(let j=lo;j<=hi;j++){ const u=Math.cos(j*st), v=Math.sin(j*st), l=w/(u*(bz-az)-v*(bx-ax)), n=(j%N+N)%N; if(l>A[n]) A[n]=l; if(E[i+4]&&l>V[n]) V[n]=l; } }
      // (a corner between two of them: both reach out to it, so that the side from one to the other leaves nothing of it outside; not a log's, whose end they would widen)
      if(!S.log) for(let h=0;h<E.length*2/5;h++){ const i=(h>>1)*5+(h&1)*2, ax=E[i]-x, az=E[i+1]-z, l=Math.hypot(ax,az), f=Math.floor(Math.atan2(az,ax)/st), a=(f%N+N)%N, b=(a+1)%N; if(l>A[a]&&l>A[b]*0.98) A[a]=l; if(l>A[b]&&l>A[a]*0.98) A[b]=l; }
      const q=new Float32Array(N*2); for(let i=0;i<N;i++){ q[i*2]=x+Math.cos(i*st)*A[i]; q[i*2+1]=z+Math.sin(i*st)*A[i]; } r={q,x,z,f:A.map((v,i)=>V[i]>v-0.06?1:0),e:new Float32Array(E),y:y0}; } }
  S.L.set(k,r); return r; }
// the highest face of it over a point, not above lim
function holdTop(S,x,z,lim){
  const W=S.W, I=S.I; let h=-1e9;
  for(let t=0;t<S.nt;t++){ const a=(I?I[t*3]:t*3)*3, b=(I?I[t*3+1]:t*3+1)*3, c=(I?I[t*3+2]:t*3+2)*3, ax=W[a]-x, az=W[a+2]-z, bx=W[b]-x, bz=W[b+2]-z, cx=W[c]-x, cz=W[c+2]-z, u=bx*cz-bz*cx, v=cx*az-cz*ax, w=ax*bz-az*bx;
    if((u<0||v<0||w<0)&&(u>0||v>0||w>0)) continue; const d=u+v+w; if(d===0) continue; const y=(u*W[a+1]+v*W[b+1]+w*W[c+1])/d; if(y<=lim&&y>h) h=y; }
  return h; }
// (edits208) those who walk by themselves, and whoever looks ahead for a way, are kept out of a plainer outline round the same
// part of it: how far it reaches in 32 directions (a log's along and across it), worked out in a fiftieth of the time. A search
// for a way up a slope of boulders asks for some 150 of them, one for each eighth of a metre it climbs: 100 to 300 ms with the other
const HWX=new Float64Array(32), HWZ=new Float64Array(32); for(let i=0;i<32;i++){ HWX[i]=Math.cos(i/32*6.283185307); HWZ[i]=Math.sin(i/32*6.283185307); }
function holdWide(S,k){
  let H=S.L.get(k+1e5); if(H!==undefined) return H; H=null; const y0=k/8, y1=y0+HOLD.head-HOLD.knee, W=S.W, I=S.I, c=S.c, s=S.q;
  if(y0<S.hi&&y1>S.lo){ H=new Float32Array(32).fill(-1e9); let n=0; const put=(X,Z)=>{ const x=X*c-Z*s, z=X*s+Z*c; n++; for(let i=0;i<16;i++){ const d=x*HWX[i]+z*HWZ[i]; if(d>H[i]) H[i]=d; if(-d>H[i+16]) H[i+16]=-d; } };
    for(let a=0;a<W.length;a+=3) if(W[a+1]>=y0&&W[a+1]<=y1) put(W[a],W[a+2]);
    for(let t=0,m=S.nt*3;t<m;t++){ const i=(I?I[t]:t)*3, u=t%3===2?t-2:t+1, j=(I?I[u]:u)*3, a=W[i+1], b=W[j+1]; if((a<y0)!==(b<y0)){ const f=(y0-a)/(b-a); put(W[i]+(W[j]-W[i])*f,W[i+2]+(W[j+2]-W[i+2])*f); } if((a<y1)!==(b<y1)){ const f=(y1-a)/(b-a); put(W[i]+(W[j]-W[i])*f,W[i+2]+(W[j+2]-W[i+2])*f); } }
    if(n<3) H=null; }
  S.L.set(k+1e5,H); return H; }
// (straight back over its nearest side, and turned a little away from its middle as well, so that nobody stays leaning at its face)
function holdKeep(e,o,H,S){
  const X=e.x-o.x, Z=e.z-o.z, c=S.c, s=S.q, x=X*c-Z*s, z=X*s+Z*c; let b=-1e9, k=0; for(let i=0;i<32;i++){ const d=x*HWX[i]+z*HWZ[i]-H[i]; if(d>b){ if(d>=e.r) return; b=d; k=i; } }
  let nx=HWX[k], nz=HWZ[k]; if(e!==navProbe){ const l=Math.hypot(x,z); if(l>0.01){ const ux=nx*0.6+x/l*0.4, uz=nz*0.6+z/l*0.4, v=ux*nx+uz*nz; if(v>0.3){ nx=ux/v; nz=uz/v; } } }
  const p=e.r-b; e.x+=(nx*c+nz*s)*p; e.z+=(nz*c-nx*s)*p; }
// you kept out of an outline: straight back from its nearest side, so that you slide along it
function holdOut(e,o,L,S){
  const r=L.q, f=L.f, x=e.x-o.x, z=e.z-o.z, n=r.length; let q=1e9, qx=0, qz=0, ex=0, ez=0, inn;
  // (within it or not: on the inner side of the one side of it that lies this way from its middle)
  { const N=n/2, i=Math.floor(((Math.atan2(z-L.z,x-L.x)/6.283185)%1+1)%1*N)%N, j=(i+1)%N, ax=r[i*2], az=r[i*2+1]; inn=(r[j*2]-ax)*(z-az)-(r[j*2+1]-az)*(x-ax)>0;
    // (on a low place of the stone between two high ones, where none of it is over their knee: only its own faces keep them off)
    if(inn&&holdTop(S,x,z,1e9)<=L.y){ const E=L.e; for(let i=0;i<E.length;i+=5){ const ax=E[i], az=E[i+1], bx=E[i+2]-ax, bz=E[i+3]-az, l=bx*bx+bz*bz, u=l<1e-10?0:clamp(((x-ax)*bx+(z-az)*bz)/l,0,1), px=x-ax-bx*u, pz=z-az-bz*u, w=px*px+pz*pz; if(w<q){ q=w; qx=px; qz=pz; } }
      const d=Math.sqrt(q); if(d<e.r&&d>1e-5){ e.x+=qx/d*(e.r-d); e.z+=qz/d*(e.r-d); } return; } }
  for(let all=false;;all=true){ for(let i=0;i<n;i+=2){ if(!all&&!f[i/2]&&!f[(i/2+1)%(n/2)]) continue; const ax=r[i], az=r[i+1], bx=r[(i+2)%n]-ax, bz=r[(i+3)%n]-az, l=bx*bx+bz*bz; if(l<1e-10) continue; const u=clamp(((x-ax)*bx+(z-az)*bz)/l,0,1), px=x-ax-bx*u, pz=z-az-bz*u, w=px*px+pz*pz; if(w<q){ q=w; qx=px; qz=pz; ex=bx; ez=bz; } }
    if(q<1e9||all||!inn) break; }
  if(q>=1e9) return; const d=Math.sqrt(q); if(!inn&&d>=e.r) return; let nx, nz; if(d>1e-5){ const s=inn?-1/d:1/d; nx=qx*s; nz=qz*s; } else { const l=Math.hypot(ex,ez)||1; nx=ez/l; nz=-ex/l; }
  const p=inn?e.r+d:e.r-d; e.x+=nx*p; e.z+=nz*p; }
function holdBy(e,o,ey,up){
  const dx=e.x-o.x, dz=e.z-o.z, d=dx*dx+dz*dz, q=lieReach(o)+0.3+e.r; if(d>=q*q) return; const S=holdShape(o); if(d>=(S.R+e.r)*(S.R+e.r)) return;
  const y=ey===undefined?o.y:e===navProbe?ey-0.4:ey; if(y>S.hi+0.5||y+HOLD.head<S.lo) return;   // (navProbe: the look ahead for a way asks from mid-stride)
  const k=Math.ceil((y+HOLD.knee)*8-1e-6); if(e===player){ const r=holdRing(S,k); if(r) holdOut(e,o,r,S); } else { const H=holdWide(S,k); if(H) holdKeep(e,o,H,S); }
  if(up){ const h=holdTop(S,e.x-o.x,e.z-o.z,k/8+0.001); if(h>e.standTop){ e.standTop=h; if(e===player) HOLD.top=h; } } }
// a square's stones and logs, each with its number among its kind, by which it is tilted when it is drawn (buildObjMeshes gives
// the same ones): one in a square not drawn yet lies as it will be seen
function lieList(c){ if(c.lieO===c.objs) return c.lie; c.lieO=c.objs; c.lie=c.objs.filter(lies); c.lieR=0; const n={};
  for(const o of c.objs){ const k=meshKey(o); if(k){ o.mi=n[k]||0; n[k]=o.mi+1; } } for(const o of c.lie) c.lieR=Math.max(c.lieR,lieReach(o)); return c.lie; }
function holdNear(x,z,f,a,b){ const R=11;
  for(let cz=Math.floor((z-R)/CHUNK), z1=Math.floor((z+R)/CHUNK), x1=Math.floor((x+R)/CHUNK);cz<=z1;cz++) for(let cx=Math.floor((x-R)/CHUNK);cx<=x1;cx++){
    const c=chunks.get(ck(cx,cz)); if(!c||!c.objs) continue; const L=lieList(c), q=c.lieR+1.2, dx=Math.max(cx*CHUNK-x,x-(cx+1)*CHUNK,0), dz=Math.max(cz*CHUNK-z,z-(cz+1)*CHUNK,0); if(dx*dx+dz*dz>q*q) continue;
    for(let i=0;i<L.length;i++) if(L[i].alive) f(L[i],a,b); } }
const _hoB=(o,e,ey)=>holdBy(e,o,ey,ey!==undefined);
function holdAll(e,ey){ if(e===player) HOLD.top=-1e9; holdNear(e.x,e.z,_hoB,e,ey); }
// a log or a low stone just ahead that a hop clears: how high it lies there
function holdLow(x,z,y){ let h=-1e9; holdNear(x,z,o=>{ const q=lieReach(o)+0.3; if((x-o.x)*(x-o.x)+(z-o.z)*(z-o.z)>q*q) return; const S=holdShape(o); if(S.hi<=y+1.3) h=Math.max(h,holdTop(S,x-o.x,z-o.z,y+1.4)); }); return h; }
// one that would lie across a road or a mountain path, or before a cave's mouth, is not there
function lieRoad(o){ const q=lieReach(o)+(o.t===LOG?0.2:0.6), n=Math.ceil(q/CELL), i0=Math.round(o.x/CELL), j0=Math.round(o.z/CELL); if(trails.size) for(let i=i0-n;i<=i0+n;i++) for(let j=j0-n;j<=j0+n;j++) if(trails.has(gk(i,j))&&Math.hypot(i*CELL-o.x,j*CELL-o.z)<q) return true; return false; }
