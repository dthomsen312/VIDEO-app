// ---- where a small bridge meets its path (edits216) ----
// (the owner, 30 December, a picture of a bridge in a swamp: its deck began with an upright front of boards a metre over the bank, the
// path ran past it, one rail ended over the water.) A bridge's ramps were 1.2 to 8 m long by a sum from the land as made (bridgePlan), while
// the road's own ground lies elsewhere, eased along the road and eased again once all roads are laid; they ran straight on whatever way
// the road went, and with a bank slanting to the deck a corner hung over the water. Of 184 ends in eight worlds 73 were wrong one way or
// another. Now a bridge is a line of points from foot to foot (b.N): its deck from bank to bank, and at each end a ramp that follows the
// road's line out to the first place where the road lies whole and level under both its corners and the climb is easy. It is fitted to the
// ground as it is (bridgeFit), and again when that ground has moved (bridgesRefit). What the roads go by (x, z, L, yD: bridgePlan's) stays.
const BR_ST=0.5;   // a way out from a bank is gone through half a metre at a time
// the road's line from a bridge's bank outward (e: 0 the bank it comes from, 1 the far one), 16 m at the most: halfway to the next water it bridges, or to the
// road's end (where that is within 6 m of the bank, straight on over it: another road goes on from there)
function brNext(BS,p,e){ let gap=1e9, q0=null; for(const q of BS.all) if(q!==p&&q.ok){ const g=e?q.e0-p.e1:p.e0-q.e1; if(g>-1e-6&&g<gap){ gap=g; q0=q; } } return [gap,q0]; }
function brLine(pts,BS,p,e){ const {cum,len}=BS, end=cum[pts.length-1], s0=e?Math.min(end,p.e1):Math.max(0,p.e0), max=clamp(Math.min(e?end-s0:s0,brNext(BS,p,e)[0]/2-0.3),0,16), o=[]; for(let s=0;s<=max+1e-6;s+=BR_ST) o.push(bridgeAt(pts,cum,len,e?s0+s:s0-s));
  const m=o.end=o.length-1; if(max>=(e?end-s0:s0)-1e-6&&m<12){ const a=o[Math.max(0,m-3)], c=o[m]; let x=c[0]-a[0], z=c[1]-a[1], l=Math.hypot(x,z); if(l<0.2){ const d=e?1:-1; x=p.ux*d; z=p.uz*d; l=1; } for(let k=1;m+k<=12;k++) o.push([c[0]+x/l*BR_ST*k,c[1]+z/l*BR_ST*k]); }
  return o; }
// an islet under 11 m between two bridged waters of one road has no room for two ramps: the decks go on over it and meet at its middle, at one height. {w: from the bank
// to the middle, L: from bank to bank, the same points for both bridges, mate: what the other is of}
function brIsle(pts,BS,p,e){ const [g,q]=brNext(BS,p,e); if(!q||g>11) return null; const {cum,len}=BS, s0=e?p.e1:p.e0, at=s=>bridgeAt(pts,cum,len,s), w=[], L=[], n=Math.max(4,Math.ceil(g/BR_ST)), a=e?s0:s0-g; for(let s=0;s<g/2-0.15;s+=BR_ST) w.push(at(e?s0+s:s0-s)); w.push(at(e?s0+g/2:s0-g/2)); for(let k=0;k<=n;k++) L.push(at(a+g*k/n)); return {w,L,mate:brKind(q),key:brKey(q)}; }
const brKey=p=>Math.round(p.mx)+','+Math.round(p.mz);
// do they meet so? the other bridge stands, and no other road comes out onto the islet
function brJoin(b,e){ const J=b.isle[e]; return J&&BRIDGES.some(o=>o.key===J.key&&o.isle.some(q=>q&&q.key===b.key))&&brCross(b,J.L,1.9)>1e8?J:null; }
const brKind=p=>hash2(Math.round(p.mx),Math.round(p.mz),91)<(Math.hypot(p.B[0]-p.A[0],p.B[1]-p.A[1])<=24?0.5:0.3)?'stone':'wood';
const brTop=L=>{ let m=0; for(const g of brGround(L,1.9)) m=Math.max(m,g[0]); return Math.max(1.35,m+0.06); };   // how high the two decks meet
// the way a ramp takes: a metre straight on from the deck, then over into the road's line, its corners rounded
function brWay(b,w,e){ const dx=e?b.ux:-b.ux, dz=e?b.uz:-b.uz, A=w[0]; let off=0, Q=w.map(q=>[q[0],q[1]]);
  for(let j=1;j<Math.min(w.length,7);j++){ const x=w[j][0]-A[0], z=w[j][1]-A[1]; off=Math.max(off,Math.abs(x*dz-z*dx),j*BR_ST*0.7-(x*dx+z*dz)); }
  if(off>0.2&&w.length>7){ const V=[A,[A[0]+dx,A[1]+dz],...w.slice(6)]; Q=[[A[0],A[1]]]; let k=0, left=BR_ST, p=V[0];
    while(k+1<V.length&&Q.length<34){ const q=V[k+1], l=Math.hypot(q[0]-p[0],q[1]-p[1]); if(l<left){ left-=l; p=q; k++; continue; } p=[p[0]+(q[0]-p[0])*left/l,p[1]+(q[1]-p[1])*left/l]; Q.push(p); left=BR_ST; } }
  for(let it=0;it<16;it++) Q=Q.map((q,j)=>j<3||j===Q.length-1?q:[(Q[j-1][0]+2*q[0]+Q[j+1][0])/4,(Q[j-1][1]+2*q[1]+Q[j+1][1])/4]);
  return Q; }
// how the ground lies under a way h wide to each side: at each point its highest and its lowest across it
function brGround(Q,h){ const n=Q.length, o=[]; for(let j=0;j<n;j++){ const a=Q[Math.max(0,j-1)], c=Q[Math.min(n-1,j+1)], l=Math.hypot(c[0]-a[0],c[1]-a[1])||1, nx=-(c[1]-a[1])/l*h, nz=(c[0]-a[0])/l*h, x=Q[j][0], z=Q[j][1], g=[groundAt(x,z),groundAt(x+nx,z+nz),groundAt(x-nx,z-nz)]; o.push([Math.max(...g),Math.min(...g)]); } return o; }
const brSeg=(x,z,L)=>{ let m=L.length>1?1e9:Math.hypot(x-L[0][0],z-L[0][1]); for(let k=0;k+1<L.length;k++){ const a=L[k], c=L[k+1], dx=c[0]-a[0], dz=c[1]-a[1], t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1); m=Math.min(m,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)); } return m; };
// how far out along a way another road first comes over its side: a ramp ends short of that, or it would bar the other road
function brCross(b,Q,h){ let lim=1e9; const x0=Q[0][0], z0=Q[0][1], R=Q.length*BR_ST+3;
  for(const r of roads){ if(r.mtn||r.pts===b.pts) continue; const L=r.pts; for(let k=0;k+1<L.length;k++){ const a=L[k], c=L[k+1], l=Math.hypot(c[0]-a[0],c[1]-a[1]); if(Math.hypot((a[0]+c[0])/2-x0,(a[1]+c[1])/2-z0)>l/2+R) continue;
      const n=Math.max(1,Math.ceil(l/0.4)); for(let i=0;i<=n;i++){ const x=a[0]+(c[0]-a[0])*i/n, z=a[1]+(c[1]-a[1])*i/n; let m=1e9, jm=0; for(let j=0;j<Q.length;j++){ const d=Math.hypot(Q[j][0]-x,Q[j][1]-z); if(d<m){ m=d; jm=j; } } if(m>h-0.35&&m<h+0.35&&jm>1&&jm<Q.length-1) lim=Math.min(lim,jm*BR_ST); } } }
  return lim; }
// by how many degrees the road goes on from a way's point j another way than the ramp comes down there
function brTurn(Q,w,j){ const a=Q[Math.max(0,j-2)], c=Q[j], n=w.length-1; let k=0, m=1e9; for(let i=0;i<=n;i++){ const d=Math.hypot(w[i][0]-c[0],w[i][1]-c[1]); if(d<m-1e-9){ m=d; k=i; } } const p=w[Math.min(k,Math.max(0,n-2))], q=w[Math.min(n,k+4)], ux=c[0]-a[0], uz=c[1]-a[1], vx=q[0]-p[0], vz=q[1]-p[1]; return Math.acos(clamp((ux*vx+uz*vz)/((Math.hypot(ux,uz)*Math.hypot(vx,vz))||1),-1,1))*57.3; }
// where an end's ramp comes down (q.j, counted along its way) and how high it is there: the nearest place where it climbs easily, both its corners
// stand on the ground, no ground stands through it, it lies on the road (not past its end) and no other road comes in from the side
function brFoot(q){ const {Q,G,w,y,lim}=q, n=Q.length-1; let best=Infinity; if(q.J){ q.j=n; q.po=0; q.pi=0; for(let i=0;i<=n;i++){ const p=G[i][0]+0.04-(y+(q.yF-y)*i/n); if(p>q.po){ q.po=p; q.pi=i; } } return; }
  for(let j=Math.min(n,2);j<=n;j++){ const s=Math.max(0.5,j*BR_ST), yF=G[j][0]+0.03, k=Math.min(n,j+2); let po=0, pi=0; for(let i=0;i<j;i++){ const p=G[i][0]+0.04-(y+(yF-y)*i/j); if(p>po){ po=p; pi=i; } }
    const c=6*Math.max(0,Math.abs(y-yF)/s-0.16)+3*Math.max(0,G[j][0]-G[j][1]-0.08)+5*po+0.03*s+Math.max(0,brSeg(Q[j][0],Q[j][1],w)-0.25)+Math.max(0,Math.abs(G[k][0]-yF)-0.3)+0.03*Math.max(0,brTurn(Q,w,j)-10)+(s>lim?1.2:0)+0.3*Math.max(0,(j-w.end)*BR_ST-0.5);
    if(c<best-1e-9){ best=c; q.j=j; q.yF=yF; q.po=po; q.pi=pi; } }
  q.cost=best; }
// a way's points from 0 to j without those that lie within 5 cm of the line between their neighbours
function brThin(Q,j){ const keep=new Set([0,j]), go=(a,c)=>{ let m=0.05, k=-1; for(let i=a+1;i<c;i++){ const d=brSeg(Q[i][0],Q[i][1],[Q[a],Q[c]]); if(d>m){ m=d; k=i; } } if(k>0){ keep.add(k); go(a,k); go(k,c); } }; go(0,j); return [...keep].sort((a,c)=>a-c); }
// lays a bridge on the ground as it is now: its line of points b.N ({x, z, y, and cx, cz: across it, cut to meet the next piece}; the deck runs from
// b.iA to the next), what is walked (b.ramps) and its rails (b.cols). True when anything of it has moved
function bridgeFit(b){ const h=b.W/2, was=b.N;
  const E=[0,1].map(e=>{ const J=brJoin(b,e); if(J){ const y=brTop(J.L); return {w:J.w,Q:J.w,G:brGround(J.w,h),J,lim:1e9,y,yF:y}; }
    const w=b.way[e], Q=brWay(b,w,e), G=brGround(Q,h), n=Q.length-1; let lev=G[n][0]; for(let j=Math.min(3,n);j<=n;j++) if(G[j][0]-G[j][1]<0.12){ lev=G[j][0]; break; } return {w,Q,G,lim:brCross(b,Q,h),y:Math.max(1.35,lev+0.06)}; });
  const [a,c]=E, D=brGround(yFill(0,1,Math.max(2,Math.ceil(b.Lw)),v=>[a.Q[0][0]+(c.Q[0][0]-a.Q[0][0])*v,a.Q[0][1]+(c.Q[0][1]-a.Q[0][1])*v]),h);
  for(let it=0;it<5;it++){ const d=a.y-c.y, m=(a.J||c.J?0.22:0.14)*b.Lw; if(d>m) c.y=a.y-m; else if(-d>m) a.y=c.y-m;   // (the deck climbs from the lower bank to the higher, gently)
    let up=0; D.forEach((g,i)=>{ up=Math.max(up,g[0]+0.06-(a.y+(c.y-a.y)*i/(D.length-1))); }); if(up>0){ a.y+=up; c.y+=up; }
    let ok=up<=0; for(const q of E){ brFoot(q); if(q.po>0.02&&q.j>q.pi){ q.y+=Math.min(0.6,q.po*q.j/(q.j-q.pi)); ok=false; } } if(ok) break; }
  for(const q of E) brFoot(q);
  const N=[]; E.forEach((q,e)=>{ const L=brThin(q.Q,q.j).map(i=>({x:q.Q[i][0],z:q.Q[i][1],y:q.y+(q.yF-q.y)*(q.j?i/q.j:0)})); if(e) N.push(...L); else { N.push(...L.reverse()); b.iA=N.length-1; } });
  const n=N.length-1, dir=[]; for(let i=0;i<n;i++){ const x=N[i+1].x-N[i].x, z=N[i+1].z-N[i].z, l=Math.hypot(x,z)||1; dir.push([x/l,z/l,l]); }
  N.forEach((p,i)=>{ const u=dir[Math.max(0,i-1)], v=dir[Math.min(n-1,i)]; let x=u[0]+v[0], z=u[1]+v[1]; const l=Math.hypot(x,z)||1; x/=l; z/=l; const k=1/Math.max(0.5,x*u[0]+z*u[1]); p.cx=z*k; p.cz=-x*k; p.k=k; });
  b.N=N; b.G=[a.G,c.G]; b.Q=[a.Q,c.Q]; b.lim=[a.lim,c.lim]; b.join=[a.J?a.yF:0,c.J?c.yF:0]; b.nr=roads.length;
  b.ramps=[]; b.cols=[]; const ra=b.kind==='stone'?0.2:0.12;
  for(let i=0;i<n;i++){ const p=N[i], q=N[i+1], [dx,dz,l]=dir[i], s=(q.y-p.y)/l, e0=i?h*Math.sqrt(Math.max(0,p.k*p.k-1)):0, e1=i<n-1?h*Math.sqrt(Math.max(0,q.k*q.k-1)):0, hx=(l+e0+e1)/2, m=(l+e1-e0)/2, rot=Math.atan2(-dz,dx);
    b.ramps.push({x:p.x+dx*m,z:p.z+dz*m,rot,hx,hz:h,y0:p.y-s*e0,y1:q.y+s*e1,deck:1,br:hx+1});
    for(const sg of [-1,1]){ const o=sg*(h-ra), x0=p.x+p.cx*o, z0=p.z+p.cz*o, x1=q.x+q.cx*o, z1=q.z+q.cz*o, L=Math.hypot(x1-x0,z1-z0); if(L<0.05) continue; const k=Math.max(1,Math.ceil(L/4)), rt=Math.atan2(-(z1-z0),x1-x0);
      for(let f=0;f<k;f++){ const t=(f+0.5)/k, ya=p.y+(q.y-p.y)*f/k, yb=p.y+(q.y-p.y)*(f+1)/k, x=x0+(x1-x0)*t, z=z0+(z1-z0)*t; b.cols.push({x,z,rot:rt,hx:L/k/2,hz:ra,hi:Math.max(ya,yb)+1.0,lo:i===b.iA?Math.min(ya,yb)-0.35:Math.min(groundAt(x,z)-0.5,Math.min(ya,yb)-0.35),house:true,br:L/k/2+1}); } } }
  // on a hillside the foot is level with the higher side of the path: where its middle lies lower by a hand or more, broad steps of stone go on down to it
  b.steps=[null,null]; E.forEach((q,e)=>{ const p=N[e?n:0], [dx,dz]=dir[e?n-1:0], s=e?1:-1, g=t=>groundAt(p.x+dx*s*t,p.z+dz*s*t); if(q.J||p.y-g(0.05)<0.2) return; let k=1; while(k<6&&g(k*0.36)<p.y-k*0.19-0.1) k++; const l=k*0.36, y=g(l)+0.03; b.steps[e]={k,y};
    b.ramps[e?'push':'unshift']({x:p.x+dx*s*l/2,z:p.z+dz*s*l/2,rot:Math.atan2(-dz,dx),hx:l/2,hz:h,y0:e?p.y:y,y1:e?y:p.y,deck:1,st:1,br:l/2+1}); });
  return !was||was.length!==N.length||N.some((p,i)=>Math.abs(p.x-was[i].x)+Math.abs(p.z-was[i].z)+Math.abs(p.y-was[i].y)>0.02); }
// the ground a bridge was laid on has moved (roads eased, a town grown, a hole dug by its foot), or another road comes in by it since
function bridgeStale(b){ if(!b.way) return false; const h=b.W/2; for(const e of [0,1]){ const G=brGround(b.Q[e],h); for(let j=0;j<G.length;j++) if(Math.abs(G[j][0]-b.G[e][j][0])>0.02||Math.abs(G[j][1]-b.G[e][j][1])>0.02) return true; const was=b.join[e]; if(was&&Math.abs(brTop(b.isle[e].L)-was)>0.02) return true; if(b.nr!==roads.length&&(!!brJoin(b,e)!==!!was||!was&&brCross(b,b.Q[e],h)!==b.lim[e])) return true; } b.nr=roads.length; return false; }
let brQ=0;
function bridgesRefit(one){ if(!BRIDGES.length) return; let any=false; const L=one?[BRIDGES[brQ++%BRIDGES.length]]:BRIDGES; for(const b of L) if(bridgeStale(b)&&bridgeFit(b)){ any=true; b.redo=true; } if(any) wallsFor=-1; }
// the bridges of a road just laid (its ground already laid)
function bridgesMake(pts,BS){
  const made=[]; for(const p of BS.sp){ if(p.open) continue; const key=brKey(p); if(BRIDGES.some(b=>b.key===key||bridgeOn(b,p.mx,p.mz,1.5))) continue;
    const ux=p.ux, uz=p.uz, A=p.A, B=p.B, Lw=Math.hypot(B[0]-A[0],B[1]-A[1]), pl=bridgePlan(p), L=pl.LA+Lw+pl.LB, cx=(pl.FA[0]+pl.FB[0])/2, cz=(pl.FA[1]+pl.FB[1])/2;
    const kind=brKind(p), W=kind==='stone'?3.8:3.2;
    const b={key,x:cx,z:cz,rot:Math.atan2(-uz,ux),ry:Math.atan2(ux,uz),ux,uz,L,W,LA:pl.LA,LB:pl.LB,Lw,yD:pl.yD,kind,mesh:null,ramps:[],cols:[],pts,isle:[brIsle(pts,BS,p,0),brIsle(pts,BS,p,1)]};
    if(BRIDGES.some(o=>bridgeHit(o,b,1)&&!o.isle.some(q=>q&&q.key===key))) continue;   // (a crossing that could not be taken over the bridge beside it)
    b.way=[brLine(pts,BS,p,0),brLine(pts,BS,p,1)]; BRIDGES.push(b); made.push(b); }
  for(const b of made) bridgeFit(b);
}
// ---- how it is drawn: every piece of it a leg long at the most, its ends cut to meet the next leg's ----
// a piece of timber between two ends of four corners each (gone round the same way), its grain from the one to the other; and a block of stone
function brBar(S,A,B,sd,no){ const m=[0,1,2].map(i=>(A[0][i]+A[1][i]+A[2][i]+A[3][i]+B[0][i]+B[1][i]+B[2][i]+B[3][i])/8), D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]), L=D(A[0],B[0]);
  const Q=(a,b,c,d,g)=>{ const n=S.nq(a,b,c)||S.nq(b,d,c); if(!n) return; const f=[0,1,2].map(i=>(a[i]+b[i]+c[i]+d[i])/4-m[i]); if(n[0]*f[0]+n[1]*f[1]+n[2]*f[2]<0) S.quad(b,a,d,c,g); else S.quad(a,b,c,d,g); };
  for(let k=0;k<4;k++) if(!(no&&no.includes(k))){ const j=(k+1)%4; Q(A[k],B[k],A[j],B[j],grain(1,L,Math.max(0.03,D(A[k],A[j])),sd+k)); } const w=D(A[0],A[1]), h=D(A[1],A[2]); if(!(no&&no.includes(4))) Q(A[0],A[1],A[3],A[2],grain(3,h,w,sd)); if(!(no&&no.includes(5))) Q(B[0],B[1],B[3],B[2],grain(3,h,w,sd)); }
function brBlock(W,A,B){ const m=[0,1,2].map(i=>(A[0][i]+A[1][i]+A[2][i]+A[3][i]+B[0][i]+B[1][i]+B[2][i]+B[3][i])/8);
  const F=L=>{ const p=L[0], q=L[1], r=L[2], u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]], v=[r[0]-p[0],r[1]-p[1],r[2]-p[2]], n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], l=Math.hypot(...n); if(l<1e-7) return; const f=[0,1,2].map(i=>(L[0][i]+L[1][i]+L[2][i]+L[3][i])/4-m[i]), s=n[0]*f[0]+n[1]*f[1]+n[2]*f[2]<0?-1:1; W.face(s<0?L.reverse():L,n.map(x=>x/l*s)); };
  for(let k=0;k<4;k++){ const j=(k+1)%4; F([A[k],B[k],B[j],A[j]]); } F([A[0],A[1],A[2],A[3]]); F([B[0],B[1],B[2],B[3]]); }
function bridgeMesh(b){
  const h=b.W/2, iA=b.iA, n=b.N.length-1, P=[], F=TRS(b.x,0,b.z,b.ry,1,1,1), box=CGEO.box, cyl=CGEO.cyl, wood=b.kind==='wood';
  const put=(g,x,y,z,ry,sx,sy,sz,c,rx,surf)=>P.push({g,m:M4().multiplyMatrices(F,TRS(x,y,z,ry||0,sx,sy,sz,rx||0)),c,surf});
  // its points in its own frame: z along the deck, x across; the ground there; and dice of its own
  const M=b.N.map(q=>{ const dx=q.x-b.x, dz=q.z-b.z; return {x:dx*b.uz-dz*b.ux,z:dx*b.ux+dz*b.uz,y:q.y,cx:q.cx*b.uz-q.cz*b.ux,cz:q.cx*b.ux+q.cz*b.uz}; }), len=M.slice(1).map((q,i)=>Math.hypot(q.x-M[i].x,q.z-M[i].z));
  const gnd=(x,z)=>groundAt(b.x+x*b.uz+z*b.ux,b.z-x*b.ux+z*b.uz), bx=Math.round(b.x*10), bz=Math.round(b.z*10), h1=(i,s)=>hash2(bx+i,bz,s);
  const inks=new Map(), ink=(c,sf)=>{ const k=c+(sf||''); let I=inks.get(k); if(!I) inks.set(k,I={S:sf?wallShape():roofShell(),c,sf}); return I.S; };
  // a point of leg i: t along it, o across, v over the deck; a piece laid along a leg; one across it
  const at=(i,t,o,v)=>{ const p=M[i], q=M[i+1], x=p.x+p.cx*o, z=p.z+p.cz*o; return [x+(q.x+q.cx*o-x)*t,p.y+(q.y-p.y)*t+v,z+(q.z+q.cz*o-z)*t]; };
  const end=(i,t,o0,o1,v0,v1)=>[at(i,t,o0,v1),at(i,t,o1,v1),at(i,t,o1,v0),at(i,t,o0,v0)];
  const lay=(S,i,t0,t1,o0,o1,v0,v1,sd)=>S.nq?brBar(S,end(i,t0,o0,o1,v0,v1),end(i,t1,o0,o1,v0,v1),sd||0):brBlock(S,end(i,t0,o0,o1,v0,v1),end(i,t1,o0,o1,v0,v1));
  const over=(S,i,t0,t1,o0,o1,v0,v1,sd)=>brBar(S,[at(i,t0,o0,v1),at(i,t1,o0,v1),at(i,t1,o0,v0),at(i,t0,o0,v0)],[at(i,t0,o1,v1),at(i,t1,o1,v1),at(i,t1,o1,v0),at(i,t0,o1,v0)],sd);
  // an upright piece on leg i at t, o: half sizes a along the leg and w across, from y0 to y1; its top drawn in by k
  const stand=(S,i,t,o,a,w,y0,y1,sd,k)=>{ const c=at(i,t,o,0), p=at(i,0,o,0), q=at(i,1,o,0), l=Math.hypot(q[0]-p[0],q[2]-p[2])||1, dx=(q[0]-p[0])/l, dz=(q[2]-p[2])/l, ring=(y,f)=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>[c[0]+dx*a*u*f+dz*w*v*f,y,c[2]+dz*a*u*f-dx*w*v*f]), A=ring(y0,1), B=ring(y1,1); if(S.nq){ brBar(S,B,A,sd,k?[4]:null); if(k) brBar(S,ring(y1+k,0.55),B,sd,[5]); } else { brBlock(S,A,B); if(k) brBlock(S,B,ring(y1+k,0.35)); } };
  const low=(i,t,o)=>{ const p=at(i,t,o,0); return gnd(p[0],p[2]); };
  // the edge of a stretch of legs i0 to i1, k posts' places along it: [leg, t]
  const edge=(i0,i1,o,gap)=>{ const L=[]; let s=0; for(let i=i0;i<=i1;i++){ const p=at(i,0,o,0), q=at(i,1,o,0), l=Math.hypot(q[0]-p[0],q[2]-p[2]); L.push(l); s+=l; } const k=Math.max(1,Math.round(s/gap)), out=[]; for(let f=0;f<=k;f++){ let d=s*f/k, i=0; while(i<L.length-1&&d>L[i]+1e-6){ d-=L[i]; i++; } out.push([i0+i,L[i]>1e-6?Math.min(1,d/L[i]):0]); } return out; };
  const parts=[[0,iA-1],[iA,iA],[iA+1,n-1]].filter(q=>q[1]>=q[0]), zA=M[iA].z, zB=M[iA+1].z, yAt=z=>M[iA].y+(M[iA+1].y-M[iA].y)*(z-zA)/(zB-zA);
  // where two decks meet over an islet there is no foot, and one of the two has the posts there
  const bare=e=>b.join[e]>0&&!(wood?b.isle[e].mate==='wood'&&e===1:b.isle[e].mate==='wood'||e===1);
  // a sill of flat stones across each foot, let into the ground, flush with the deck's end
  for(const e of [0,1]){ const T=b.steps[e], i=e?n-1:0; if(T) for(let k=0;k<T.k;k++){ const y0=at(i,e,0,0)[1], y=y0+(T.y-y0)*(k+0.55)/T.k; let o=-h-0.1; for(let q=0;q<3;q++){ const o1=q===2?h+0.1:-h-0.1+(b.W+0.2)*(q+1+0.5*(h1(q+k*3,47+e)-0.5))/3, v=y-0.012*h1(q+k*3,49+e), F=(t,g)=>[[o+g,v],[o1-g,v],[o1-g,v-1.3],[o+g,v-1.3]].map(([w,y])=>{ const p=at(i,e?1+t/len[i]:-t/len[i],w,0); return [p[0],y,p[2]]; }); brBlock(ink('#978f83',STONE_S),F(k*0.36,0.006),F((k+1)*0.36+0.03,0.006)); o=o1; } } }
  for(const e of [0,1]) if(!b.join[e]&&!b.steps[e]){ const i=e?n-1:0, t=e?1:0, k=4, l=len[i], st=ink('#8a847a',STONE_S); let o=-h-0.16; for(let q=0;q<k;q++){ const o1=q===k-1?h+0.16:-h-0.16+(b.W+0.32)*(q+1+0.3*(h1(q,41+e)-0.5))/k, d=0.36+0.14*h1(q,43+e), v=-0.012-0.014*h1(q,45+e), A=[at(i,t,o+0.012,v),at(i,t,o1-0.012,v),at(i,t,o1-0.012,-0.45),at(i,t,o+0.012,-0.45)], f=e?1+d/l:-d/l, y=at(i,t,0,0)[1], B=[[o+0.03,v-0.012],[o1-0.03,v-0.012],[o1-0.03,-0.45],[o+0.03,-0.45]].map(([w,v])=>{ const p=at(i,f,w,0); return [p[0],y+v,p[2]]; }); brBlock(st,A,B); o=o1; } }
  if(wood){
    const PL=['#6e5236','#5f4630','#77593b','#664b33','#6a4e35','#5a422d'], BM='#4b3826', PO='#463322', ST='#8a847a'; let pn=0;
    for(let i=0;i<n;i++){ const k=Math.max(1,Math.round(len[i]/0.285)), cut=q=>q<=0?0:q>=k?1:(q+0.22*(h1(pn+q,51)-0.5))/k, g=0.007/len[i];
      // the deck: boards across it, no two as wide or as long; round a bend each is sawn to a wedge
      for(let q=0;q<k;q++,pn++){ const v=0.012*(h1(pn,53)-0.5); over(ink(PL[Math.floor(h1(pn,5)*PL.length)]),i,cut(q)+g,cut(q+1)-g,-h+0.02-0.03*(h1(pn,55)-0.5),h-0.02+0.03*(h1(pn,57)-0.5),v-0.062,v,pn*7); }
      // under the boards three beams, one of them along each edge; at a ramp's sides boards go on down from the edge into the ground
      for(const o of [-1,0,1]) lay(ink(BM),i,0,1,o?o*(h-0.07)-0.06:-0.09,o?o*(h-0.07)+0.06:0.09,-0.33,-0.07,i*5+o+60);
      if(i!==iA) for(const sg of [-1,1]){ let dp=0; for(const t of [0,0.25,0.5,0.75,1]) dp=Math.max(dp,at(i,t,sg*h,0)[1]-low(i,t,sg*h)); for(let c=0;c<12&&0.34+c*0.2<dp+0.12;c++) lay(ink(PL[Math.floor(h1(i*13+c,sg+61)*PL.length)]),i,0,1,sg*(h-0.04),sg*(h-0.004),-0.335-c*0.2-0.192,-0.335-c*0.2,i*9+c*3+sg+70); } }
    // where the deck leaves each bank it lies on a wall of stone standing in the bank; between, trestles: a cap under the beams on two piles, braced where they stand tall
    for(const e of [0,1]){ const z=e?zB:zA, s=e?1:-1, top=yAt(z)-0.335; let g=0.1; for(const o of [-h,0,h]) for(const d of [-0.5,0.5]) g=Math.min(g,gnd(o,z+d)); g-=0.6; put(box,0,(g+top)/2,z+s*0.12,0,b.W+0.3,top-g,0.84,ST,0,1); const pt=Math.min(0.25,top-0.3); if(pt-g>0.3) put(box,0,(g+pt)/2,z+s*0.12,0,b.W+0.56,pt-g,1.1,'#7f796f',0,1); }
    const nb=Math.max(2,Math.round((zB-zA)/3.2)+1);
    for(let k=1;k<nb-1;k++){ const z=zA+(zB-zA)*k/(nb-1), capY=yAt(z)-0.455; put(box,0,capY,z,0,b.W+0.3,0.24,0.28,BM); let lo=1e9;
      for(const x of [-(h-0.45),h-0.45]){ const g=Math.min(gnd(x,z),0.2)-0.5; lo=Math.min(lo,g); put(cyl,x,(g+capY-0.12)/2,z,0,0.14,capY-0.12-g,0.14,PO); }
      if(capY-0.12-lo>1.4){ const x0=-(h-0.45), ya=Math.max(lo+0.4,-1.3), yb=capY-0.25, dl=Math.hypot(-2*x0,yb-ya), r=Math.atan2(yb-ya,-2*x0); put(box,0,(ya+yb)/2,z+0.17,Math.PI/2,0.05,0.12,dl,BM,-r); put(box,0,(ya+yb)/2,z-0.17,Math.PI/2,0.05,0.12,dl,BM,r); } }
    // the rails: posts bolted to the deck's edge (a ramp's stand in the ground), a stouter one at each corner of it, a handrail on them and a rail between
    const po=ink(PO), ra=ink(BM); let sd=0;
    for(const sg of [-1,1]){ const o=sg*(h+0.066); parts.forEach(([i0,i1])=>{ const L=edge(i0,i1,o,1.75); L.forEach(([i,t],f)=>{ if(f===L.length-1&&i1<n-1) return; const y=at(i,t,o,0)[1], foot=(i===0&&t<1e-6)||(i===n-1&&t>1-1e-6); if(foot&&bare(i===0&&t<1e-6?0:1)) return; const w=foot?0.085:0.06, c=foot?(i?1:-1)*0.06/len[i]:0; stand(po,i,t-c,o+sg*(w-0.06),w,w,i0===iA&&!(f===0)?y-0.36:Math.min(low(i,t,o)-0.4,y-0.4),foot?y+1.1:y+0.985,sd++,foot?0.05:0); });
        for(let i=i0;i<=i1;i++){ const a=i===0?0.03/len[0]:0, z=i===n-1?1-0.03/len[i]:1; lay(ra,i,a,z,o-0.058,o+0.058,0.985,1.055,sd+i); lay(ra,i,a,z,sg*(h-0.03)-0.028,sg*(h-0.03)+0.028,0.46,0.57,sd+i+3); } }); }
  } else {
    const S1='#9d978c', S2='#aaa499', S3='#8f8a80', CB='#8a8379', wl=ink(S1,1), cp=ink(S2,1), pl=ink(S3,1), cb=ink(CB,1);
    // round arches over the water, piers between them with cutwaters up and down stream, the abutments at the ends; the wall over each arch follows the deck
    const na=clamp(Math.round((zB-zA)/7),1,4), z0=zA-0.3, z1=zB+0.3, aw=(z1-z0)/na, ab=-0.4, tz=z=>clamp((z-zA)/(zB-zA),0,1);
    for(let i=0;i<na;i++){ const a=z0+aw*i, top=Math.min(yAt(Math.max(a,zA)),yAt(Math.min(a+aw,zB)))-0.45; put(BR_ARCH,0,ab,a+aw/2,Math.PI/2,aw+0.02,top-ab,b.W-0.1,S1,0,1);
      const t0=tz(a), t1=tz(a+aw), q0=end(iA,t0,-h,h,0,-0.04), q1=end(iA,t1,-h,h,0,-0.04); for(const q of [q0,q1]) q[2][1]=q[3][1]=top-0.03; brBlock(wl,q0,q1); }
    for(let i=0;i<=na;i++){ const z=z0+aw*i, g=Math.min(gnd(0,z),ab)-0.7, e=i===0||i===na;
      put(box,0,(g+ab)/2,z,0,b.W-0.1,ab-g,e?0.9:0.18*aw+0.45,S3,0,1);
      if(!e) for(const sx of [-1,1]) put(box,sx*(h-0.05),(g+0.9)/2,z,Math.PI/4,0.9,0.9-g,0.9,S3,0,1); }
    for(let i=0;i<n;i++){ // up each bank a ramp walled down into the ground; cobbles on top; a parapet along each side under its coping
      if(i!==iA){ const q=[end(i,0,-h,h,0,-0.04),end(i,1,-h,h,0,-0.04)]; q.forEach((r,t)=>{ const g=Math.min(low(i,t,-h),low(i,t,0),low(i,t,h),r[0][1]-0.4)-0.6; r[2][1]=r[3][1]=g; }); brBlock(wl,q[0],q[1]); }
      lay(cb,i,0,1,-h+0.39,h-0.39,-0.06,0.004);
      for(const sg of [-1,1]){ const o0=sg<0?-h:h-0.4, o1=o0+0.4; lay(wl,i,0,1,o0,o1,-0.05,0.76); brBlock(cp,[at(i,0,o0+0.02,0.88),at(i,0,o1-0.02,0.88),at(i,0,o1+0.05,0.76),at(i,0,o0-0.05,0.76)],[at(i,1,o0+0.02,0.88),at(i,1,o1-0.02,0.88),at(i,1,o1+0.05,0.76),at(i,1,o0-0.05,0.76)]); } }
    // a pillar where the climb ends and one at each corner of the bridge, capped
    for(const sg of [-1,1]) for(const [i,t,w,v] of [[0,0,0.29,0.96],[iA,0,0.25,0.9],[iA,1,0.25,0.9],[n-1,1,0.29,0.96]]){ if(i===iA?b.join[t]&&len[t?n-1:0]<0.8&&(t?n-1:0)!==iA:bare(t)) continue; const o=sg*(h-0.2), y=at(i,t,o,0)[1], c=i===iA?0:(t?1:-1)*0.2/len[i]; stand(pl,i,t-c,o,w,w,i===iA?y-0.4:Math.min(low(i,t,o)-0.5,y-0.5),y+v,0,0); stand(cp,i,t-c,o,w+0.05,w+0.05,y+v,y+v+0.1,0,0.13); }
  }
  for(const [k,I] of inks) if(I.S.geo){ const g=I.S.geo('br'+b.key+k); if(g.index.count) P.push({g,m:F,c:I.c,surf:I.sf||2}); }
  if(b.mesh){ scene.remove(b.mesh); b.mesh.geometry.dispose(); } b.redo=false;
  const m=new THREE.Mesh(mergeIdx(P),cityMat); m.customDepthMaterial=cityDepthMat; m.castShadow=true; m.receiveShadow=true; scene.add(m); b.mesh=m;
}
