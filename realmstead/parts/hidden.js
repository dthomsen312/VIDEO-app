// ================= what stands hidden is not drawn (edits206) =================
// (the owner: "It needs to play smooth as possible".) In a street seven in ten of the triangles a frame still drew stood behind the first row of
// houses, behind the town's wall, or beside the picture. So each frame begins with a small picture of its own, 160 dots by 90, worked out in plain
// code: how near the nearest thing nobody sees through stands in every direction. What lies wholly behind it is left out of that very frame.
// - What hides: homes, guild halls, cathedrals and towns' walls, each as a plain solid that lies a hand's breadth inside what is drawn, by the flat
//   faces it has (a home: four walls, two slopes, its ground). A dot is taken only where a solid covers all of it, at the farthest it is there; where
//   a window, a shop's front or an open door lets you look in, no dot is taken. The home you are in, and those folded away before it, hide nothing.
// - What is hidden: the blocks of a town's shape by squares of ten metres (seen.js lays their lists so), plants one by one (those beside the picture
//   too), the stretches of a realm's wall, people.
// - What is hidden still throws its shadow: for the length of the picture it stands on a layer of its own (SHADOW_ONLY) that only the shadows draw.
const SHADOW_ONLY=5;
const HID={on:true,in:false,W:160,H:90,Z:new Float32Array(14400),M:new Int32Array(14400),st:0,n:0,x:0,far:260,min:0.02,glass:20,gap:90,key:'',was:new Float64Array(16),L:[],lx:1e9,lz:0,lt:-1e9,of:null,off:[],show:[],
  ox:0,oy:0,oz:0,tx:1,ty:1,F:[0,0,0],I:[0,0,0],J:[0,0,0]};
// the camera's axis, the way across and the way up, each with what it is at the eye: a point's own three numbers along them (across and up by the picture's half breadth)
const HV=new Float64Array(12), HO=new Float64Array(32), HN=new Float64Array(32), HEL=new Float64Array(48), HEU=new Float64Array(48), HER=new Float64Array(48), HD=new Float64Array(24);
// a box between two corners: 0 seen, 1 hidden, 2 beside the picture, 3 seen and wholly within the picture
function hidBox(x0,y0,z0,x1,y1,z1){ const X=HID, V=HV, abs=Math.abs, cx=(x0+x1)*0.5, cy=(y0+y1)*0.5, cz=(z0+z1)*0.5, hx=(x1-x0)*0.5, hy=(y1-y0)*0.5, hz=(z1-z0)*0.5, fx=V[0], fy=V[1], fz=V[2], ax=V[4], ay=V[5], az=V[6], bx=V[8], by=V[9], bz=V[10];
  const w=fx*cx+fy*cy+fz*cz-V[3], a=ax*cx+ay*cy+az*cz-V[7], b=bx*cx+by*cy+bz*cz-V[11]; let e=abs(fx+ax)*hx+abs(fy+ay)*hy+abs(fz+az)*hz, all=w+a>=e; if(w+a<-e) return 2;
  e=abs(fx-ax)*hx+abs(fy-ay)*hy+abs(fz-az)*hz; if(w-a<-e) return 2; all=all&&w-a>=e; e=abs(fx+bx)*hx+abs(fy+by)*hy+abs(fz+bz)*hz; if(w+b<-e) return 2; all=all&&w+b>=e; e=abs(fx-bx)*hx+abs(fy-by)*hy+abs(fz-bz)*hz; if(w-b<-e) return 2; all=all&&w-b>=e;
  e=abs(fx)*hx+abs(fy)*hy+abs(fz)*hz; if(w<-e) return 2; const n=w-e; if(!X.n) return all?3:0; if(n<0.2) return 0;
  // where its corners stand in the picture, and whether every dot between them has something nearer
  let u0=1e9, u1=-1e9, v0=1e9, v1=-1e9; const wx=fx*hx, wy=fy*hy, wz=fz*hz, px=ax*hx, py=ay*hy, pz=az*hz, qx=bx*hx, qy=by*hy, qz=bz*hz;
  for(let k=0;k<8;k++){ const i=k&1?1:-1, j=k&2?1:-1, l=k&4?1:-1, d=1/(w+i*wx+j*wy+l*wz), u=(a+i*px+j*py+l*pz)*d, v=(b+i*qx+j*qy+l*qz)*d; if(u<u0) u0=u; if(u>u1) u1=u; if(v<v0) v0=v; if(v>v1) v1=v; }
  const W=X.W, H=X.H, Z=X.Z; let i0=Math.floor((u0+1)*0.5*W-0.25), i1=Math.floor((u1+1)*0.5*W+0.25), j0=Math.floor((v0+1)*0.5*H-0.25), j1=Math.floor((v1+1)*0.5*H+0.25); if(i0<0) i0=0; if(i1>=W) i1=W-1; if(j0<0) j0=0; if(j1>=H) j1=H-1;
  const s=1.0002/n; for(let j=j0;j<=j1;j++) for(let k=j*W+i0,z=j*W+i1;k<=z;k++) if(Z[k]<=s) return 0; return 1; }
// a solid of flat faces (p: n of them, each its way out and how far along it, by fours; its middle, its reach) set into the small picture, but for the dots marked last
function hidFill(p,n,cx,cy,cz,R){ const X=HID, F=X.F, I=X.I, J=X.J, W=X.W, H=X.H, V=HV, zc=V[0]*cx+V[1]*cy+V[2]*cz-V[3]; if(zc<-R) return 0;
  // (the rows the ball round it reaches)
  let j0=0, j1=H; if(zc>R*1.05){ const yc=(V[8]*cx+V[9]*cy+V[10]*cz-V[11])*X.ty, a=yc-R, b=yc+R, lo=a/(a>0?zc+R:zc-R)/X.ty, hi=b/(b>0?zc-R:zc+R)/X.ty; j0=Math.max(0,Math.floor((lo+1)*0.5*H)); j1=Math.min(H,Math.ceil((hi+1)*0.5*H)); if(j0>=j1) return 0; }
  // its faces turned toward the eye, and those turned away: along a way of looking a+b·column+c·row, how far off each is
  let no=0, ni=0; for(let k=0;k<n;k++){ const a=k*4, x=p[a], y=p[a+1], z=p[a+2], m=p[a+3]-x*X.ox-y*X.oy-z*X.oz, T=m<0?HO:HN, q=(m<0?no++:ni++)*4; T[q]=m; T[q+1]=x*F[0]+y*F[1]+z*F[2]; T[q+2]=x*I[0]+y*I[1]+z*I[2]; T[q+3]=x*J[0]+y*J[1]+z*J[2]; }
  if(!no) return 0; let nl=0, nu=0, nr=0;
  // the line of sight meets it where it has passed every face turned toward it before any turned away: straight edges in the picture, each to the left, to the right, or level
  const half=(a,b,c)=>{ if(b>1e-12){ HEL[nl++]=-a/b; HEL[nl++]=-c/b; } else if(b<-1e-12){ HEU[nu++]=-a/b; HEU[nu++]=-c/b; } else { HER[nr++]=a; HER[nr++]=c; } };
  for(let k=0;k<no;k++){ const o=k*4, m=HO[o], a=HO[o+1], b=HO[o+2], c=HO[o+3]; half(-a,-b,-c); for(let q=0;q<ni;q++){ const i=q*4, l=HN[i]; half(m*HN[i+1]-l*a,m*HN[i+2]-l*b,m*HN[i+3]-l*c); }
    const g=b/m, h=c/m; HD[k*3]=a/m+Math.min(0,g)+Math.min(0,h); HD[k*3+1]=g; HD[k*3+2]=h; }
  const Z=X.Z, M=X.M, st=X.st; let pl=1, ph=0, any=0;
  for(let j=j0;j<=j1;j++){ let lo=0, hi=W; for(let k=0;k<nr;k+=2) if(HER[k]+HER[k+1]*j<=0){ hi=-1; break; } if(hi>=0){ for(let k=0;k<nl;k+=2){ const v=HEL[k]+HEL[k+1]*j; if(v>lo) lo=v; } for(let k=0;k<nu;k+=2){ const v=HEU[k]+HEU[k+1]*j; if(v<hi) hi=v; } }
    // a dot is covered where the edges above and below it both hold its two corners
    if(lo<=hi&&pl<=ph){ const a=Math.ceil(lo>pl?lo:pl), b=Math.floor(hi<ph?hi:ph); if(b>a){ let k=(j-1)*W+a; const e=(j-1)*W+b, r=j-1; any+=b-a; let v=HD[0]+HD[2]*r+HD[1]*a, w=no>1?HD[3]+HD[5]*r+HD[4]*a:1e9, q=no>2?HD[6]+HD[8]*r+HD[7]*a:1e9, y=no>3?HD[9]+HD[11]*r+HD[10]*a:1e9; const g=HD[1], h=no>1?HD[4]:0, l=no>2?HD[7]:0, f=no>3?HD[10]:0;
        for(;k<e;k++,v+=g,w+=h,q+=l,y+=f){ let m=v<w?(v<q?v:q):(w<q?w:q); if(y<m) m=y; if(m>Z[k]&&M[k]!==st) Z[k]=m; } } }
    else if(any&&lo>hi) break; pl=lo; ph=hi; }
  return any; }
// ---- what hides ----
const hidFaces=(cs,sn,x,y,z,hx,hy,hz)=>{ const a=cs*x-sn*z, b=sn*x+cs*z; return [cs,0,-sn,a+hx,-cs,0,sn,-a+hx,sn,0,cs,b+hz,-sn,0,-cs,-b+hz,0,1,0,y+hy,0,-1,0,-y+hy]; };
const hidRoof=h=>h.kind==='guild'?guildRoof(h):roofOf(h);
// a home's solid is made when it is first in the picture: its walls to the eaves and under its roof two flat slopes, below the curve the tiles have
function hidSolid(S){ const h=S.h; if(h&&h.kind!=='cathedral'){ const cs=Math.cos(h.ry), sn=Math.sin(h.ry), W=h.w/2-0.04, D=h.d/2-0.04, G=h.kind==='guild', R=hidRoof(h), sl=R.rh*0.94*1.204/R.S, l=Math.hypot(1,sl), top=S.y+S.ry, a=cs*h.x-sn*h.z, b=sn*h.x+cs*h.z, m=sl/l, q=G?a:b, ux=G?cs*m:sn*m, uz=G?-sn*m:cs*m;
    S.p=new Float64Array([cs,0,-sn,a+W,-cs,0,sn,-a+W,sn,0,cs,b+D,-sn,0,-cs,-b+D,ux,1/l,uz,top/l+m*q,-ux,1/l,-uz,top/l-m*q,0,-1,0,-(S.y-S.ry)]); S.n=7; return; }
  S.p=new Float64Array(hidFaces(S.cs,S.sn,S.x,S.y,S.z,S.hx,S.ry,S.hz)); S.n=6; }
function hidTown(D){ if(D.L) return D.L; const L=D.L=[], box=(x,y,z,cs,sn,hx,hy,hz,o)=>L.push(Object.assign({x,y,z,cs,sn,hx,hz,rx:Math.abs(cs)*hx+Math.abs(sn)*hz,ry:hy,rz:Math.abs(sn)*hx+Math.abs(cs)*hz,r:Math.hypot(hx,hy,hz),p:null,n:0,h:null,G:null,O:null,d:0},o));
  for(const h of D.houses){ const k=h.kind, cs=Math.cos(h.ry), sn=Math.sin(h.ry); if(k==='house'||k==='guild'){ const y0=h.y-1.5, y1=h.y+homeEaves(h)+hidRoof(h).rh*0.94*0.985-0.12; box(h.x,(y0+y1)/2,h.z,cs,sn,h.w/2-0.04,(y1-y0)/2,h.d/2-0.04,{h}); } else if(k==='cathedral') box(h.x,h.y+5,h.z,cs,sn,h.w/2-0.05,6.9,h.d/2-0.05,{h}); }
  // a wall's stretches, up to four of them as one where they stand nearly in line; two that meet reach into one another, so no light comes through between
  const S=D.segs||[], N=S.length, E=s=>{ const l=(s.len-0.15)/2, c=Math.cos(s.ry)*l, q=-Math.sin(s.ry)*l; return [[s.x-c,s.z-q],[s.x+c,s.z+q]]; }, off=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]), meet=(s,o)=>o&&!o.broken&&o.ring===s.ring&&Math.abs(o.top-s.top)<0.05&&E(s).some(a=>E(o).some(b=>off(a,b)<0.6));
  for(let i=0;i<N;){ if(S[i].broken||S[i].top===undefined){ i++; continue; } const G=[S[i]]; let j=i+1; while(j<N&&G.length<4&&meet(G[G.length-1],S[j])) G.push(S[j++]);
    for(;;){ const P=G.flatMap(E); let a=P[0], b=P[1], d=-1; for(const p of P) for(const q of P) if(off(p,q)>d){ d=off(p,q); a=p; b=q; } const ux=(b[0]-a[0])/d, uz=(b[1]-a[1])/d; let sag=0; for(const p of P) sag=Math.max(sag,Math.abs((p[0]-a[0])*uz-(p[1]-a[1])*ux)); if(sag>0.5&&G.length>1){ G.pop(); j--; continue; }
      // (at an end where the next stretch goes on it reaches a little farther)
      const end=p=>[S[i-1],S[j]].some(o=>o&&!o.broken&&o.ring===G[0].ring&&E(o).some(q=>off(p,q)<0.6))?0.35:-0.05, ea=end(a), eb=end(b), th=0.86-sag, y0=Math.min(...G.map(s=>s.y))-1, y1=G[0].top-0.05, k=(eb-ea)/2; box((a[0]+b[0])/2+ux*k,(y0+y1)/2,(a[1]+b[1])/2+uz*k,ux,-uz,(d+ea+eb)/2,(y1-y0)/2,th,{G}); break; }
    i=j; }
  return L; }
// a home's places one can look in by that lie on a face turned toward the eye: their dots marked, so that its solid leaves them open. false: one is too near the lens to say
function hidOpen(S,d){ const X=HID, h=S.h, V=HV, cs=S.cs, sn=S.sn, px=X.ox-h.x, py=X.oy-h.y, pz=X.oz-h.z, lx=px*cs-pz*sn, lz=px*sn+pz*cs, W=X.W, H=X.H, M=X.M, st=++X.st; let ok=true;
  if(!S.O){ const O=S.O=[]; if(h.kind!=='cathedral'){ for(const o of winAll(h)) O.push([o.f,o.x,o.y,o.z,o.w/2,o.h/2,1]); for(const o of homeWins(h).front) if(o.shop) O.push([0,o.c,(o.b+o.t)/2,h.d/2,o.w/2,(o.t-o.b)/2,0]); if(h.wing){ const G=wingOf(h); O.push([3,h.w/2,1.2,(G.z0+G.z1)/2,(G.z1-G.z0)/2,1.3,0]); } } }
  const one=(f,x,y,z,w,q)=>{ if((f===0?lz-z:f===1?z-lz:f===2?x-lx:lx-x)<=0.02) return; w+=0.06; q+=0.06; let u0=1e9, u1=-1e9, v0=1e9, v1=-1e9, n=0; for(let k=0;k<4;k++){ const e=k&1?w:-w, X1=f<2?x+e:x, Z1=f<2?z:z+e, wx=h.x+X1*cs+Z1*sn, wy=h.y+y+(k&2?q:-q), wz=h.z-X1*sn+Z1*cs, t=V[0]*wx+V[1]*wy+V[2]*wz-V[3]; if(t<0.1){ n++; continue; } const u=(V[4]*wx+V[5]*wy+V[6]*wz-V[7])/t, v=(V[8]*wx+V[9]*wy+V[10]*wz-V[11])/t; if(u<u0) u0=u; if(u>u1) u1=u; if(v<v0) v0=v; if(v>v1) v1=v; }
    if(n){ if(n<4) ok=false; return; } const i0=Math.max(0,Math.floor((u0+1)*0.5*W-0.3)), i1=Math.min(W-1,Math.floor((u1+1)*0.5*W+0.3)), j0=Math.max(0,Math.floor((v0+1)*0.5*H-0.3)), j1=Math.min(H-1,Math.floor((v1+1)*0.5*H+0.3)); for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++) M[j*W+i]=st; };
  const near=d-S.r<X.glass; for(const o of S.O) if(near||!o[6]) one(o[0],o[1],o[2],o[3],o[4],o[5]);
  const L=DOORL.get(h); if(L){ for(const q of L) if(q.k!=='room'&&q.k!=='wing'&&(q.a>0.004||q.to>0.004||q.no)){ const D=q.W; one(Math.abs(D.r)<0.1?0:D.r<0?2:3,D.x,D.y+D.hh/2,D.z,D.w/2,D.hh/2); } } else { const D=houseDoor(h); if(D) one(0,D.dx,D.dh/2,h.d/2,D.dw/2,D.dh/2); }
  return ok; }
const hidNearer=(a,b)=>a.d-b.d;
// the small picture for the camera as it stands (once a frame)
function hidSee(){ const X=HID, C=camera, e=C.matrixWorld.elements, B=X.was, k=C.fov+','+C.aspect+','+C.zoom+','+X.on; let same=X.key===k; for(let i=0;same&&i<16;i++) if(B[i]!==e[i]) same=false; if(same) return; X.key=k; B.set(e);
  const ty=X.ty=Math.tan(C.fov*Math.PI/360)/C.zoom, tx=X.tx=ty*C.aspect, x=X.ox=e[12], y=X.oy=e[13], z=X.oz=e[14], V=HV; for(let i=0;i<3;i++){ const f=-e[8+i], r=e[i], u=e[4+i]; V[i]=f; V[4+i]=r/tx; V[8+i]=u/ty; X.F[i]=f-tx*r-ty*u; X.I[i]=r*2*tx/X.W; X.J[i]=u*2*ty/X.H; }
  V[3]=V[0]*x+V[1]*y+V[2]*z; V[7]=V[4]*x+V[5]*y+V[6]*z; V[11]=V[8]*x+V[9]*y+V[10]*z; X.n=0; if(!X.on||BM.open) return;
  // the solids about you that are large enough to hide anything, the nearest first
  const now=performance.now(), L=X.L; if(X.of!==CITIES||now-X.lt>250||Math.abs(x-X.lx)+Math.abs(z-X.lz)>2){ X.of=CITIES; X.lt=now; X.lx=x; X.lz=z; L.length=0; for(const c of CITIES) if(c.drawn&&c.mesh&&!c.bare&&c.mesh.visible&&Math.hypot(c.x-x,c.z-z)<c.R+X.far) for(const S of hidTown(c.drawn)){ const d=S.d=Math.hypot(S.x-x,S.y-y,S.z-z); if(d<X.far&&S.r>X.min*Math.max(1,d-S.r)) L.push(S); } L.sort(hidNearer); }
  if(!L.length) return; X.Z.fill(0); const own=running&&player?player.inHouse:null, N=SEE.cutN.value;
  for(const S of L){ const h=S.h; if(h){ if(h===own||h.hid!==undefined&&(h.hid===N.x||h.hid===N.y||h.hid===N.z)) continue; } else if(S.G.some(s=>s.broken)) continue;
    const q=hidBox(S.x-S.rx,S.y-S.ry,S.z-S.rz,S.x+S.rx,S.y+S.ry,S.z+S.rz); if(q===1||q===2) continue; if(!S.p) hidSolid(S); if(h){ if(!hidOpen(S,S.d)) continue; } else X.st++; if(hidFill(S.p,S.n,S.x,S.y,S.z,S.r)) X.n++; } }
// ---- what is hidden ----
const hidTile=t=>hidBox(t.b[0]-t.r,t.b[1]-t.r,t.b[2]-t.r,t.b[3]+t.r,t.b[4]+t.r,t.b[5]+t.r)===1;   // (a stretch of a realm's wall: wallCull)
// the box of a mesh of a town or a castle, in the world, and its squares' (seen.js)
function hidOf(m){ const g=m.geometry, U=g.userData.seen, C=U&&U.cells||null, D=m.userData, Q=D.hq; if(Q&&Q.c===C) return Q; if(!g.boundingBox) g.computeBoundingBox(); m.updateWorldMatrix(true,false); const e=m.matrixWorld.elements, b=g.boundingBox, still=e[0]===1&&!e[12]&&!e[13]&&!e[14], N=D.hq={c:C,b:null,cl:null,run:null,nr:0};
  const at=q=>{ if(still) return q; const B=new Float64Array(q.length); for(let i=0;i<q.length;i+=6){ const cx=(q[i]+q[i+3])/2, cy=(q[i+1]+q[i+4])/2, cz=(q[i+2]+q[i+5])/2, hx=(q[i+3]-q[i])/2, hy=(q[i+4]-q[i+1])/2, hz=(q[i+5]-q[i+2])/2; for(let k=0;k<3;k++){ const c=e[k]*cx+e[4+k]*cy+e[8+k]*cz+e[12+k], h=Math.abs(e[k])*hx+Math.abs(e[4+k])*hy+Math.abs(e[8+k])*hz; B[i+k]=c-h; B[i+3+k]=c+h; } } return B; };
  N.b=at(Float64Array.of(b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z)); if(C){ N.cl={}; for(const k of ['all','rest','far']) N.cl[k]=C[k]&&{at:C[k].at,box:at(C[k].box)}; N.run=new Int32Array(C.n*2); m.onBeforeRender=hidBefore; m.onAfterRender=hidAfter; } return N; }
function hidMesh(m){ if(!m.visible||m.userData.key==='glow') return; const X=HID, N=hidOf(m), b=N.b, q=hidBox(b[0],b[1],b[2],b[3],b[4],b[5]); N.nr=0; if(q===1||q===2){ m.layers.set(SHADOW_ONLY); X.off.push(m); return; } if(!N.cl||q===3&&!X.n) return;
  // the stretches of its list whose squares are seen, those that follow one another as one
  const C=N.cl, R=N.run, k=m.geometry.userData.seen.k; let n=0, end=-1, all=true; for(let l=0;l<2;l++){ const Q=l?k===0?C.rest:null:k===2?C.far:C.all; if(!Q) continue; const A=Q.at, B=Q.box; for(let i=0,j=0;i<A.length;i+=2,j+=6){ const h=hidBox(B[j],B[j+1],B[j+2],B[j+3],B[j+4],B[j+5]); if(h===1||h===2){ all=false; continue; } if(n&&A[i]-end<=X.gap) R[n*2-1]=A[i]+A[i+1]-R[n*2-2]; else { R[n*2]=A[i]; R[n*2+1]=A[i+1]; n++; } end=A[i]+A[i+1]; } }
  if(all) return; if(!n){ m.layers.set(SHADOW_ONLY); X.off.push(m); return; } N.nr=n; }
// (as the picture draws it: the first stretch by three.js, the others with the same shape and shader still set)
function hidBefore(r,s,c,g){ const N=this.userData.hq; if(!HID.in||!HID.on||!N.nr) return; g.drawRange.start=N.run[0]; g.drawRange.count=N.run[1]; }
function hidAfter(r,s,c,g){ const N=this.userData.hq; if(!HID.in||!HID.on||!N.nr) return; const R=N.run, n=N.nr, I=r.info.render, U=g.userData.seen; if(n>1){ const gl=r.getContext(), A=g.index.array, b=A.BYTES_PER_ELEMENT, t=b===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT; for(let i=1;i<n;i++){ const k=R[i*2+1]; gl.drawElements(gl.TRIANGLES,k,t,R[i*2]*b); I.calls++; I.triangles+=k/3; HID.x+=k; } }
  const q=U.k===1?U.all:U.k===2?U.far:null; g.setDrawRange(q?q[0]:0,q?q[1]:U.n); }
// lists of many like things (plants, the garden beds' crops, door leaves): the box round each, bent as far as the wind bends it, and round all of one
// square, bed or door. A list is laid out by whoever makes it; it throws the shadows, and a second one beside it holds those of the picture
const HLIST=()=>({k:{},no:0,ob:new Float64Array(0),st:new Uint8Array(0),key:0,wd:9,a:null}), HPL=HLIST(), HBED=HLIST(), HDOOR=HLIST();
let hidI=new Int32Array(512);
// how far from its stem a shape reaches when the wind bends it this hard (WIND_GLSL: a tall crown's top the farthest), its foot and its top
function hidBend(g,W){ const D=g.userData, L=D.bend||(D.bend={}), k=Math.round(W*10); if(L[k]) return L[k]; const P=g.attributes.position, F=g.attributes.fl; let r=0, y0=1e9, y1=-1e9; for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), w=F?F.getW(i):0, h=y>0?y:0, q=Math.sqrt(x*x+z*z)+(w>0.001?0.0672*W*Math.max(w*h,h>1.2?h*h*0.16:0):0); if(q>r) r=q; if(y<y0) y0=y; if(y>y1) y1=y; } const t=F?0.06*W:0; return L[k]={r:r+t,y0:y0-t,y1:y1+t}; }
// ms: the meshes, cnt: how many of each, own: whose square each is of, no: how many squares (none: each stands for itself)
function hidLay(P,ms,cnt,own,no){ const wd=no?Math.ceil(windU.strength.value*2.5+0.1)/2.5:0; P.wd=no?wd:9; P.a=[ms,cnt,own,no]; P.no=no; P.key=(P.key+1)|0; if(P.st.length<no){ P.st=new Uint8Array(no*2); P.ob=new Float64Array(no*12); } const O=P.ob; for(let i=0;i<no*6;i++) O[i]=i%6<3?1e9:-1e9;
  for(const kk in P.k) P.k[kk].n=0;
  for(const kk in cnt){ const n=cnt[kk], m=ms[kk]; if(!n||!m) continue; let q=P.k[kk]; if(!q||q.m!==m){ if(q&&q.v){ scene.remove(q.v); q.v.dispose(); } const c=m.instanceMatrix.count, v=new THREE.InstancedMesh(m.geometry,m.material,c); v.zo=m.zo; v.instanceMatrix.setUsage(THREE.DynamicDrawUsage); v.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(c*3),3); v.instanceColor.setUsage(THREE.DynamicDrawUsage); v.frustumCulled=false; v.receiveShadow=m.receiveShadow; v.visible=false; v.count=0; scene.add(v); q=P.k[kk]={m,v,B:new Float32Array(c*6),n:0,p:-1,h:0}; }
    q.n=n; q.own=no?own[kk]:null; const A=m.instanceMatrix.array, B=q.B, g=hidBend(m.geometry,wd), r=g.r+0.02, cy=(g.y0+g.y1)/2, hy=(g.y1-g.y0)/2+0.02;
    for(let i=0;i<n;i++){ const o=i*16, j=i*6; if(Math.abs(A[o+1])+Math.abs(A[o+9])<1e-4){ const e=Math.sqrt(Math.max(A[o]*A[o]+A[o+2]*A[o+2],A[o+8]*A[o+8]+A[o+10]*A[o+10]))*r, h=Math.abs(A[o+5])*hy, y=A[o+13]+A[o+5]*cy; B[j]=A[o+12]-e; B[j+1]=y-h; B[j+2]=A[o+14]-e; B[j+3]=A[o+12]+e; B[j+4]=y+h; B[j+5]=A[o+14]+e; }
      else for(let k=0;k<3;k++){ const c=A[o+4+k]*cy+A[o+12+k], h=(Math.abs(A[o+k])+Math.abs(A[o+8+k]))*r+Math.abs(A[o+4+k])*hy; B[j+k]=c-h; B[j+3+k]=c+h; }
      if(no){ const t=q.own[i]*6; for(let k=0;k<3;k++){ if(B[j+k]<O[t+k]) O[t+k]=B[j+k]; if(B[j+3+k]>O[t+3+k]) O[t+3+k]=B[j+3+k]; } } } } }
// of each kind those in the picture and not hidden, one after another; sent to the card only when they are others than the frame before
function hidList(P){ if(windU.strength.value>P.wd) hidLay(P,...P.a); const X=HID, O=P.ob, T=P.st; for(let i=0;i<P.no;i++){ const o=i*6; T[i]=O[o]>1e8?2:hidBox(O[o],O[o+1],O[o+2],O[o+3],O[o+4],O[o+5]); }
  for(const kk in P.k){ const q=P.k[kk], m=q.m, n=q.n; if(!n||!m.visible) continue; if(hidI.length<n) hidI=new Int32Array(n*2); const own=q.own, B=q.B, I=hidI; let p=0, h=P.key; for(let i=0;i<n;i++){ const t=own?T[own[i]]:0; if(t===1||t===2) continue; if(t!==3||X.n){ const j=i*6, s=hidBox(B[j],B[j+1],B[j+2],B[j+3],B[j+4],B[j+5]); if(s===1||s===2) continue; } I[p++]=i; h=Math.imul(h^i+1,16777619); }
    const v=q.v; if(h!==q.h||p!==q.p){ q.h=h; q.p=p; const A=m.instanceMatrix.array, C=m.instanceColor.array, a=v.instanceMatrix, c=v.instanceColor, M=a.array, K=c.array; for(let i=0;i<p;){ const s=I[i]; let e=i+1; while(e<p&&I[e]===I[e-1]+1) e++; if(e-i>6){ M.set(A.subarray(s*16,(s+e-i)*16),i*16); K.set(C.subarray(s*3,(s+e-i)*3),i*3); i=e; } else { for(let k=0,o=s*16,t=i*16;k<16;k++) M[t+k]=A[o+k]; K[i*3]=C[s*3]; K[i*3+1]=C[s*3+1]; K[i*3+2]=C[s*3+2]; i++; } }
      if(p){ imSend(a,p); imSend(c,p); } }
    v.count=p; if(p){ v.visible=true; X.show.push(v); } m.layers.set(SHADOW_ONLY); X.off.push(m); } }
// what this frame's picture leaves out; and afterwards all as it was
function hidLook(){ const X=HID; if(X.off.length) hidEnd(); if(!X.on) return; seenAll(hidMesh); hidList(HPL); hidList(HBED); hidList(HDOOR); }
function hidEnd(){ const X=HID; for(const m of X.off) m.layers.set(0); X.off.length=0; for(const v of X.show) v.visible=false; X.show.length=0; X.key=''; }
