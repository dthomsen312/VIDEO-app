// ================= roofs (edits160) =================
// A roof was two thin curved sheets, one a little under the other and both open at the eaves: from the street they read as paper blades, and
// you could look in between them. Now it is one thing with a thickness, made to its house's measures: tiles closed all round, on boards, with
// the rafters' feet under the eaves, a board up each verge and a course of tiles along the ridge; or one thick rounded coat of straw with a
// cap along its top. Its curve is the one it had. Where a neighbour stands close, eaves or verges are cut short (roofTrims), so that no roof
// passes into another roof or wall. A lean-to (a workshop's roof, the hood over a door) is made the same way.
const roofProf=u=>u>=1?-0.075:Math.pow(1-u,1.32)-0.075*Math.pow(u,6);   // height along the slope: u 0 at the ridge, 1 at the eave's lip
// a ridge roof over walls w by d, rh high: how high its tiles stand over any place (from the walls' top), its ridge dipping toward the middle
function ridgeRoof(w,d,rh,t){ const S=t.S||(d+0.8)*0.575, L=t.L||w+0.7; return {w,d,rh,S,L,f:t.f,b:t.b,l:t.l,r:t.r,open:!!t.open,Y:(x,z)=>{ const y=rh*roofProf(Math.abs(z)/S); return y>0?y*(1-0.055*(1-Math.min(1,(2*x/L)*(2*x/L)))):y; }}; }
const ROOF_T={tile:0.07,board:0.115,verge:0.26,foot:0.2,straw:0.315};   // down from the top: the tiles' underside, the boards', the verge boards', the rafters' feet; the straw's
// how far a home's roof reaches past its walls when nothing stands close
const roofFull=h=>{ const j=homeJet(h)*2, d=h.d+j, w=h.w+j; return {f:0.075*d+0.46,b:0.075*d+0.46,l:0.538*(w+0.7)-w/2,r:h.wing&&h.fl===1?0.2:0.538*(w+0.7)-w/2,wo:0.45,wf:0.25,wb:0.2}; };
const trimOf=(o,full)=>{ let t=TRIM.get(o); if(!t){ const c=cityOf(o.x,o.z,8); if(c&&(c.houses.includes(o)||(c.outsk||[]).includes(o))){ const G=roofTrims(c,null); while(!G.next().done){} } t=TRIM.get(o)||full(o); } return t; };
function roofOf(h){ const t=trimOf(h,roofFull); const j=homeJet(h)*2, w=h.w+j, d=h.d+j, rh=h.fl===1?Math.min(d*0.55+0.4,4.6):d*0.55+0.4, R=ridgeRoof(w,d,rh,t); R.t=t; return R; }
// the small windows in the front slope of a taller home's roof: where each one's little house stands, and the foot of its gable
function dormersOf(h){ if(h._dm) return h._dm; const L=h._dm=[], hv=hash2(Math.round(h.x*3),Math.round(h.z*3),901); if(GEN<9||h.fl<2||h.hall||hv<=0.45) return L;
  const j=homeJet(h)*2, ow=h.w+j, od=h.d+j, y=homeEaves(h)+(od*0.55+0.4)*0.32, z=od/4+0.25; for(const x of ow>6.5?[-ow*0.24,ow*0.24]:[hv>0.7?-ow*0.18:ow*0.18]) L.push({x,y,z}); return L; }
// such a window, x, y its middle, z the face of its wall
function loftWin(B,put,x,y,z,bc,lit,hid){ const fb=CGEO.fbox, at=(dx,dy,dz,sx,sy,sz)=>put(B,fb,x+dx,y+dy,z+dz,0,sx,sy,sz,bc,hid); PSURF=lit?6:7; PANE=true; put(B,fb,x,y,z+0.02,0,0.62,0.64,0.03,lit?'#3c4452':'#2c3038',hid); PANE=false; PSURF=undefined;
  for(const s of [-1,1]) at(s*0.345,0,0.035,0.09,0.64,0.11); at(0,0.365,0.04,0.84,0.09,0.12); at(0,-0.365,0.065,0.88,0.09,0.17); at(0,0,0.03,0.04,0.64,0.05); }
// the plane of a lean-to over a workshop wing: from the house's wall down to its outer eave, x from the house's middle
const WING_TOP=2.9, WING_LOW=2.4, wingY=(W,x)=>WING_TOP-(WING_TOP-WING_LOW)*(x-W.x0)/(W.x1+0.5-W.x0);

// ---- the shell: rows of points joined into faces, each face's timber lying where it was cut ----
const roofShell=()=>{ const P=[], N=[], I=[], W=[]; let k=0;
  const add=(p,n,w)=>{ P.push(p[0],p[1],p[2]); N.push(n[0],n[1],n[2]); if(w) W.push(w[0],w[1],w[2]); return k++; };
  const nq=(a,b,c)=>{ const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2]; let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx; const l=Math.hypot(x,y,z); return l<1e-9?null:[x/l,y/l,z/l,l]; };
  const S={add,I,nq,
    // a flat piece with four corners, a b along its grain, c d the other edge: seen from outside a is left of b and c lies under a
    quad(a,b,c,d,g){ const n=nq(a,b,c)||nq(b,d,c); if(!n) return; const u=g?1+Math.round(Math.min(254,g[1])):0, v=g?1+Math.round(Math.min(254,g[2])):0, q=g?[[g[0],1,1],[g[0],u,1],[g[0],1,v],[g[0],u,v]]:[]; const i=add(a,n,q[0]); add(b,n,q[1]); add(c,n,q[2]); add(d,n,q[3]); I.push(i,i+2,i+1,i+1,i+2,i+3); },
    // two rows of points, the upper seen running to the right over the lower; the light runs smoothly along them. g(m): the timber of point m, above and below
    strip(A,B,g,na,nb){ const n=A.length, F=[]; for(let m=0;m+1<n;m++) F.push(nq(A[m],A[m+1],B[m])||nq(A[m+1],B[m+1],B[m])); if(!F.some(Boolean)) return; const at=m=>{ const p=F[m-1], q=F[m], s=[0,0,0]; for(const f of [p,q]) if(f){ s[0]+=f[0]; s[1]+=f[1]; s[2]+=f[2]; } const l=Math.hypot(s[0],s[1],s[2]); return l<1e-6?[0,1,0]:[s[0]/l,s[1]/l,s[2]/l]; };
      const i=k; for(let m=0;m<n;m++){ const q=at(m), w=g?g(m):null; add(A[m],na?na[m]:q,w&&w[0]); add(B[m],nb?nb[m]:q,w&&w[1]); } for(let m=0;m+1<n;m++) if(F[m]) I.push(i+m*2,i+m*2+1,i+m*2+2,i+m*2+2,i+m*2+1,i+m*2+3); },
    // a stick of timber from p to q, square to its way: w wide (level; for an upright one along x), h high (an upright one along z); the faces named in o left out (t top, a its start, z its end)
    stick(p,q,w,h,sd,o){ o=o||''; const L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]), d=[(q[0]-p[0])/L,(q[1]-p[1])/L,(q[2]-p[2])/L], hl=Math.hypot(d[0],d[2]), s=hl<1e-3?[1,0,0]:[-d[2]/hl,0,d[0]/hl], u=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]], c=u[1]<0?-1:1;
      const at=(e,a,b)=>[0,1,2].map(i=>(e?q:p)[i]+s[i]*a*w/2+u[i]*c*b*h/2), gh=grain(1,L,h,sd), gw=grain(1,L,w,sd+9), ge=()=>grain(3,h,w,sd);
      const Q=(a,b,cc,dd,g)=>{ const n=nq(a,b,cc); const m=[0,1,2].map(i=>(a[i]+b[i]+cc[i]+dd[i])/4-(p[i]+q[i])/2); if(n&&n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0) S.quad(b,a,dd,cc,g); else S.quad(a,b,cc,dd,g); };
      Q(at(0,1,1),at(1,1,1),at(0,1,-1),at(1,1,-1),gh); Q(at(0,-1,1),at(1,-1,1),at(0,-1,-1),at(1,-1,-1),gh); Q(at(0,-1,-1),at(1,-1,-1),at(0,1,-1),at(1,1,-1),gw); if(!/t/.test(o)) Q(at(0,-1,1),at(1,-1,1),at(0,1,1),at(1,1,1),gw);
      if(!/z/.test(o)) Q(at(1,-1,1),at(1,1,1),at(1,-1,-1),at(1,1,-1),ge()); if(!/a/.test(o)) Q(at(0,-1,1),at(0,1,1),at(0,-1,-1),at(0,1,-1),ge()); },
    geo(key,near){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setIndex(I); const U=g.userData; U.clayI=g; U.hk=strHash(key)%1e6+1e6; U.shell=true; if(near) U.near=true;
      if(W.length){ const n=k, w={s:new Float32Array(n),u:new Uint8Array(n),v:new Uint8Array(n)}; for(let i=0;i<n;i++){ w.s[i]=W[i*3]; w.u[i]=W[i*3+1]; w.v[i]=W[i*3+2]; } U.wd=w; } return g; } };
  return S; };
// timber's numbers (see woodPart): kind 0 boards side by side (wide: how many), 1 one piece, 3 a sawn end; what its two bytes come to at its far edges
function grain(kind,len,wide,sd){ const fit=(v,s)=>{ let k=0; while(k<7&&s*0.992<v){ s*=2; k++; } return k; }; if(kind===3) return [2+(3*4096+2*512+3*64+(sd&63))/32768,150,150];
  const l=Math.min(len,31.7), a=fit(l,0.25), b=fit(wide,kind?0.25:1); return [2+(kind*4096+a*512+b*64+(sd&63))/32768,l/(0.25*2**a)*256,wide/((kind?0.25:1)*2**b)*256]; }

// where a covering's picture lies: metres along the ridge and up from the eaves (each side its own way up), and on round its edges. As one lies on
// a roof whose slope and ridge bend, courses taken from the place in the world broke at every face
function roofLay(Y,X,Z,base,sd){ const fit=(v,s)=>{ let k=0; while(k<7&&s*0.992<v){ s*=2; k++; } return k; }, z0=Z[0], z1=Z[Z.length-1], N=40, arc=[0,0], T=[[],[]]; [z0,z1].forEach((e,q)=>{ let l=0; T[q].push(0); for(let i=1;i<=N;i++){ const a=e*(i-1)/N, b=e*i/N; l+=Math.hypot(b-a,Y(0,b)-Y(0,a)); T[q].push(l); } arc[q]=l; });
  const Lu=X[X.length-1]-X[0]+0.9, Lv=Math.max(...arc)+0.45, eu=fit(Lu,0.25), ev=fit(Lv,0.25), su=0.25*2**eu, sv=0.25*2**ev, sf=base+((sd&63)*64+eu*8+ev)/32768, by=v=>1+Math.round(clamp(v*256,0,254));
  return (x,z,du,dv,back)=>{ const q=z<0||(z===0&&back)?0:1, e=q?z1:z0, t=e?Math.min(N,z/e*N):0, i=Math.min(N-1,Math.floor(t)), l=T[q][i]+(T[q][i+1]-T[q][i])*(t-i); return [sf,by((x-X[0]+0.45+(du||0))/su),by((arc[q]-l+0.4-(dv||0))/sv)]; }; }
// a covering whose top is Y(x,z), bent along the lines X and Z (both ends its edges, each side of a ridge by itself): the top, from `in0` in from the edge; then rings round
// its four sides, each [in from the edge, down from the top] for the eaves (E) and for the verges (V); the last goes in to the rectangle IN
function roofCover(S,o){ const {Y,X,Z,E,V}=o, x0=X[0], x1=X[X.length-1], z0=Z[0], z1=Z[Z.length-1], cx=(v,d)=>clamp(v,x0+d,x1-d), cz=(v,d)=>clamp(v,z0+d,z1-d), up=(x,z)=>{ const e=0.012, s=z<0||(z===0&&o.side<0)?-1:1, a=Math.abs(z), y=v=>Y(x,s*v), k=(y(a+e)-y(Math.max(0,a-e)))/(e+Math.min(a,e))*s, q=(Y(x+e,z)-Y(x-e,z))/(2*e), l=Math.hypot(q,1,k); return [-q/l,1/l,-k/l]; };
  if(o.top!==false){ const d=E[0][0], parts=o.ridge?[Z.filter(z=>z<=1e-9),Z.filter(z=>z>=-1e-9)]:[Z];
    parts.forEach((L,pi)=>{ o.side=parts.length===2&&pi===0?-1:1; for(let j=0;j+1<L.length;j++){ const A=X.map(x=>{ const a=cx(x,d), b=cz(L[j],d); return [a,Y(a,b),b]; }), B=X.map(x=>{ const a=cx(x,d), b=cz(L[j+1],d); return [a,Y(a,b),b]; }); S.strip(A,B,o.lay?m=>[o.lay(A[m][0],A[m][2],0,0,o.side<0),o.lay(B[m][0],B[m][2],0,0,o.side<0)]:null,A.map(p=>up(p[0],p[2])),B.map(p=>up(p[0],p[2]))); } }); o.side=0; }
  const XR=X.slice().reverse(), ZR=Z.slice().reverse(), n=E.length, IN=o.in;
  const row=(q,k)=>{ const ev=!(q&1), r=(ev?E:V)[k], d=r[0], h=r[1], last=IN&&k===n-1, fx=v=>last?clamp(v,IN[0],IN[1]):cx(v,d), fz=v=>last?clamp(v,IN[2],IN[3]):cz(v,d), p=(x,z)=>{ const a=fx(x), b=fz(z); return [a,Y(a,b)-h,b]; }; return q===0?X.map(x=>p(x,z1)):q===1?ZR.map(z=>p(x1,z)):q===2?XR.map(x=>p(x,z0)):Z.map(z=>p(x0,z)); };
  const SD=[0,1,2,3].map(q=>{ const L=[]; for(let k=0;k<n;k++) L.push(row(q,k)); return L; });
  // (a rounded edge: each ring's light lies between the face over it and the one under it)
  const NR=o.soft?SD.map(L=>{ const F=[]; for(let k=0;k+1<n;k++) F.push(L[k].map((p,m)=>{ const a=L[k], b=L[k+1], i=Math.min(m,a.length-2); return S.nq(a[i],a[i+1],b[i])||S.nq(a[i+1],b[i+1],b[i])||[0,-1,0]; })); return L.map((R,k)=>R.map((p,m)=>{ if(k===0) return up(p[0],p[2]); const a=F[k-1][m], b=F[Math.min(k,n-2)][m], s=[a[0]+b[0],a[1]+b[1],a[2]+b[2]], l=Math.hypot(...s)||1; return [s[0]/l,s[1]/l,s[2]/l]; })); }):null;
  const run=[E,V].map(R=>{ let l=0; return R.map((r,k)=>{ if(k) l+=Math.hypot(r[0]-R[k-1][0],r[1]-R[k-1][1]); return l; }); }), lay=(q,k)=>m=>[k,k+1].map(j=>{ const p=SD[q][j][m], r=run[q&1][j]; return q&1?o.lay(q===1?X[X.length-1]:X[0],p[2],q===1?r:-r,0):o.lay(p[0],q===0?z1:z0,0,r); });
  for(let q=0;q<4;q++) for(let k=0;k+1<n;k++){ if(o.skip&&o.skip(q,k)) continue; S.strip(SD[q][k],SD[q][k+1],o.wood?o.wood(q,k,SD[q][k],SD[q][k+1]):o.lay?lay(q,k):null,NR&&NR[q][k],NR&&NR[q][k+1]); }
  // (where an eave and a verge hang down differently their corner is closed)
  for(let q=0;q<4;q++) for(let k=0;k+1<n;k++){ const A=SD[q][k], B=SD[(q+1)%4][k], C=SD[q][k+1], D=SD[(q+1)%4][k+1]; if(o.skip&&(o.skip(q,k)||o.skip((q+1)%4,k))) continue; const a=A[A.length-1], c=C[C.length-1]; if(Math.abs(a[1]-B[0][1])+Math.abs(c[1]-D[0][1])>1e-6) S.quad(a,B[0],c,D[0],o.wood?grain(1,0.2,0.06,7):null); } }
const roofBoards=(sd,step)=>(q,k,A,B)=>{ // boards run level along the eaves; under a verge they come out from the wall
  let L=0; const at=A.map((p,m)=>{ if(m) L+=Math.hypot(p[0]-A[m-1][0],p[1]-A[m-1][1],p[2]-A[m-1][2]); return L; }), w=Math.max(...A.map((p,m)=>Math.hypot(p[0]-B[m][0],p[1]-B[m][1],p[2]-B[m][2]))), by=v=>1+Math.round(clamp(v,0,254));
  if(w<=0.34||!(q&1)){ const g=w>0.34?grain(0,L,Math.max(1,Math.round(w/step)),sd+q):grain(1,L,w,sd+q*7+k); return m=>[[g[0],by(at[m]/L*g[1]),1],[g[0],by(at[m]/L*g[1]),by(g[2])]]; }
  const g=grain(0,w,Math.max(1,Math.round(L/step)),sd+q); return m=>[[g[0],by(g[1]),by(at[m]/L*g[2])],[g[0],1,by(at[m]/L*g[2])]]; };

// An open roof (R.open: a shed's, a stable's, a churchyard gate's) is seen from below: its boards or its straw go on up to the ridge, and rafters
// carry them, in pairs with a ridge board between. underOf: how deep under its top its underside lies; seatOf: how far it is let down so that its rafters
// rest on the wall plates; ridgeOf: the ridge board's lower edge under the ridge
const RAFT=0.1, underOf=(straw,k)=>(straw?ROOF_T.straw:ROOF_T.board)*k, ridgeOf=(straw,k)=>underOf(straw,k)+0.17*k,
  seatOf=(R,straw,k)=>{ const z=R.d/2, m=(R.Y(0,z-0.1)-R.Y(0,z+0.1))/0.2; return R.Y(0,z)-underOf(straw,k)-RAFT*k*Math.hypot(1,m)+0.015; };
// the underside from each eave (e in from its edge) up to the ridge, bent as the top is. tim(A,B,s): the timber or straw of the strip between two rows
function roofUnder(a,R,u,e,X,Z,tim){ const x0=X[0], x1=X[X.length-1], xs=X.map(x=>clamp(x,x0+e,x1-e)), xr=xs.slice().reverse();
  for(const s of [1,-1]){ const L=Z.filter(z=>z*s>=0).map(z=>Math.min(Math.abs(z),(s>0?Z[Z.length-1]:-Z[0])-e)).sort((p,q)=>p-q), row=z=>(s>0?xr:xs).map(x=>[x,R.Y(x,s*z)-u,s*z]); for(let j=0;j+1<L.length;j++) if(L[j+1]-L[j]>1e-6){ const A=row(L[j]), B=row(L[j+1]); a.strip(A,B,tim(A,B,s,j)); } } }
function roofRafters(a,R,u,e,k,X,Z,sd){ const x0=X[0], x1=X[X.length-1], rf=RAFT*k, n=Math.max(2,Math.round((x1-x0-0.34*k)/(0.62*k)));
  for(let i=0;i<=n;i++){ const x=x0+e+0.06*k+(x1-x0-2*e-0.12*k)*i/n; for(const s of [1,-1]){ const L=[0.02,R.d*0.27,(s>0?Z[Z.length-1]:-Z[0])-e-0.02]; for(let j=0;j<2;j++){ const p=L[j], q=L[j+1], h=u+rf/2*Math.hypot(1,(R.Y(x,s*p)-R.Y(x,s*q))/(q-p))-0.004; a.stick([x,R.Y(x,s*p)-h,s*p],[x,R.Y(x,s*q)-h,s*q],0.075*k,rf,(sd+i*5+j*2)&63,j?'ta':'taz'); } } }
  const at=i=>{ const x=x0+e+0.02+(x1-x0-2*e-0.04)*i/4; return [x,R.Y(x,0)-u-0.085*k,0]; }; for(let i=0;i<4;i++) a.stick(at(i),at(i+1),0.05*k,0.17*k,(sd+31+i)&63,(i?'a':'')+(i<3?'z':'')); }
// ---- a ridge roof's pieces: {skin, wood, feet, cap}. k (1) thins its tiles, boards and verge boards, for a dormer ----
const ROOFS=new Map();
function roofPieces(R,straw,k){ k=k||1; const key=[R.w,R.d,R.rh,R.f,R.b,R.l,R.r,k].map(v=>Math.round(v*100)).join()+(straw?'s':'')+(R.open?'o':''); let g=ROOFS.get(key); if(g) return g; if(ROOFS.size>160) ROOFS.clear(); g={}; ROOFS.set(key,g);
  const T=ROOF_T, x0=-R.w/2-R.l, x1=R.w/2+R.r, z0=-R.d/2-R.b, z1=R.d/2+R.f, X=[], Z=[], nx=k<1?2:6, nz=k<1?4:7, sd=Math.round(R.w*37+R.d*11)&63, wi=k<1?0.02:0.1; for(let i=0;i<=nx;i++) X.push(x0+(x1-x0)*i/nx); for(let i=-nz;i<=nz;i++) Z.push(i<0?-z0*i/nz:z1*i/nz);
  const IN=R.open?null:[-R.w/2+wi,R.w/2-wi,-R.d/2+wi,R.d/2-wi];
  if(straw){ const s=T.straw*k, E=[[0.13*k,0],[0.05*k,0.03*k],[0.008,0.09*k],[0,0.155*k],[0.035*k,0.235*k],[0.11*k,0.29*k],[0.23*k,s],[0.23*k,s]]; const a=roofShell(), lay=roofLay(R.Y,X,Z,5,sd); roofCover(a,{Y:R.Y,X,Z,E,V:E,in:IN,ridge:true,soft:true,lay}); if(R.open) roofUnder(a,R,s,0.23*k,X,Z,(A,B,q)=>m=>[lay(A[m][0],A[m][2],0,0,q<0),lay(B[m][0],B[m][2],0,0,q<0)]); g.skin=a.geo('straw'+key);
    if(R.open){ const c=roofShell(); roofRafters(c,R,s,0.23*k,k,X,Z,sd); g.wood=c.geo('raft'+key); }
    // a cap of straw laid over the ridge and cut to points along both its edges
    if(k===1){ const c=roofShell(), n=Math.max(8,Math.round((x1-x0-0.12)/0.27)), xs=[]; for(let i=0;i<=n;i++) xs.push(x0+0.06+(x1-x0-0.12)*i/n); const up=0.065, lo=i=>i%2?0.62:0.44, P=(x,z,h)=>[x,R.Y(x,z)+h,z];
      for(const s of [1,-1]){ const L=s>0?xs:xs.slice().reverse(), J=i=>s>0?i:n-i, r0=L.map(x=>[x,R.Y(x,0.05)+up+0.035,0]), r1=L.map(x=>P(x,s*0.16,up)), r2=L.map((x,i)=>P(x,s*lo(J(i)),up)), r3=L.map((x,i)=>P(x,s*(lo(J(i))+0.012),-0.02)); c.strip(r0,r1); c.strip(r1,r2); c.strip(r2,r3);
        // its two ends
        const e=(x,m)=>{ const q=[[x,R.Y(x,0.05)+up+0.035,0],P(x,s*0.16,up),P(x,s*lo(m),up)], b=[[x,R.Y(x,0.05)-0.12,0],P(x,s*0.16,-0.05),P(x,s*lo(m),-0.05)], o=(x>0)===(s>0); for(let i=0;i<2;i++) o?c.quad(q[i+1],q[i],b[i+1],b[i]):c.quad(q[i],q[i+1],b[i],b[i+1]); }; e(xs[0],0); e(xs[n],n); }
      g.cap=c.geo('strawcap'+key); }
    return g; }
  { const a=roofShell(), t=T.tile*k, E=[[0,0],[0.024*k,t],[0.1*k,t]]; roofCover(a,{Y:R.Y,X,Z,E,V:E,ridge:true,lay:roofLay(R.Y,X,Z,4,sd)}); g.skin=a.geo('tile'+key); }
  // the boards under the tiles, with a deeper board up each verge
  { const a=roofShell(), b=T.board*k, v=T.verge*k, i0=0.055*k, i1=0.1*k; roofCover(a,{Y:R.Y,X,Z,E:[[i0,0.03*k],[i0,b],[i1,b],[i1,b],[i1,b]],V:[[i0,0.03*k],[i0,v],[i1,v],[i1,b],[i1,b]],in:IN,ridge:true,top:false,wood:roofBoards(sd,0.21)});
    if(R.open){ roofUnder(a,R,b,i1,X,Z,(A,B,q,j)=>{ const w=Math.abs(A[0][2]-B[0][2]), G=grain(0,x1-x0,Math.max(1,Math.round(w/(0.21*k))),sd+j*3+(q>0?0:7)), by=v=>1+Math.round(clamp(v,0,254)); return m=>[[G[0],by(m/(A.length-1)*G[1]),1],[G[0],by(m/(A.length-1)*G[1]),by(G[2])]]; }); roofRafters(a,R,b,i1,k,X,Z,sd); }
    g.wood=a.geo('board'+key); }
  if(k>0.6){
    // the rafters' feet
    if(!R.open){ const a=roofShell(), n=Math.max(4,Math.round((x1-x0-0.5)/0.62)); for(const [s,e] of [[1,z1],[-1,-z0]]){ if(e-R.d/2<0.3) continue; for(let i=0;i<=n;i++){ const x=x0+0.25+(x1-x0-0.5)*i/n; if(Math.abs(x)>R.w/2-0.14) continue; const y=z=>R.Y(x,s*z)-T.board*k-0.035, za=R.d/2-0.08, zb=e-0.13; a.stick([x,y(za),s*za],[x,y(zb),s*zb],0.075,0.09,(sd+i*5)&63,'ta'); } }
    g.feet=a.geo('feet'+key,true); }
    // ridge tiles, each lapped over the next
    const c=roofShell(), m=Math.max(6,Math.round((x1-x0)/0.46)), q=[[-0.17,0.014],[-0.075,0.036],[0,0.056],[0.075,0.036],[0.17,0.014]], pt=(x,j,h)=>[x,(j===2?R.Y(x,0.03):R.Y(x,q[j][0]))+q[j][1]+h,q[j][0]];
    for(let i=0;i<m;i++){ const a0=x0+0.004+(x1-x0-0.008)*i/m, a1=x0+0.004+(x1-x0-0.008)*(i+1)/m, up=i<m/2?0.022:0, dn=i<m/2?0:0.022; const L=[0,1,2,3,4].map(j=>pt(a0,j,up)), M=[0,1,2,3,4].map(j=>pt(a1,j,dn)); c.strip(M,L);   // (the laps face the ends)
      const face=(U,s)=>{ const D=U.map((p,j)=>[p[0],p[1]-(i===0||i===m-1?0.1:0.045),p[2]]); s>0?c.strip(U.slice().reverse(),D.slice().reverse()):c.strip(U,D); }; if(up||i===0) face(L,-1); if(dn||i===m-1) face(M,1);
      // its two lower edges
      for(const j of [0,4]){ const A=j?[L[4],M[4]]:[M[0],L[0]], D=A.map(p=>[p[0],p[1]-0.045,p[2]*0.97]); c.strip(A,D); } }
    g.cap=c.geo('cap'+key); }
  return g; }
// a lean-to: w along the wall (x), from the wall at z 0 out to z `out`, its top from y0 there falling k a metre; the ends may reach e0 and e1 past w
function pentPieces(w,out,k,e0,e1,o){ o=o||{}; const th=o.k||1, key=['pent',w,out,k,e0,e1,th,o.feet||0,o.wall||0].map(v=>typeof v==='number'?Math.round(v*100):v).join(); let g=ROOFS.get(key); if(g) return g; g={}; ROOFS.set(key,g);
  const T=ROOF_T, x0=-w/2-e0, x1=w/2+e1, Y=(x,z)=>-k*z, X=[x0,(x0+x1)/2,x1], t=T.tile*th, b=T.board*th, v=(T.board+0.055)*th, i0=0.045*th, i1=0.085*th, back=(q,j)=>q===2;
  { const a=roofShell(), E=[[0,0],[0.024,t],[0.09,t]]; roofCover(a,{Y,X,Z:[-0.06,out/2,out],E,V:E,skip:back}); g.skin=a.geo('t'+key); }
  { const a=roofShell(); roofCover(a,{Y,X,Z:[-0.06,out/2,out],E:[[i0,0.03],[i0,b],[i1,b],[i1,b],[i1,b]],V:[[i0,0.03],[i0,v],[i1,v],[i1,b],[i1,b]],in:[x0+i1,x1-i1,-0.06,-0.059],top:false,wood:roofBoards(Math.round(w*31)&63,0.2),skip:back}); g.wood=a.geo('b'+key); }
  if(o.feet){ const a=roofShell(), n=Math.max(2,Math.round((x1-x0-0.4)/0.62)); for(let i=0;i<=n;i++){ const x=x0+0.2+(x1-x0-0.4)*i/n; a.stick([x,Y(0,o.feet)-b-0.04,o.feet],[x,Y(0,out-0.12)-b-0.04,out-0.12],0.075,0.09,(i*7+3)&63,'ta'); } g.feet=a.geo('f'+key,true); }
  return g; }
// set out a roof made of such pieces: its frame B, where, its turn, the tiles' (or straw's) colour, the timber's, its tag
function putRoof(B,put,G,x,y,z,ry,straw,rc,wood,hid){ const p0=PSURF; PSURF=straw?5:4; put(B,G.skin,x,y,z,ry,1,1,1,rc,hid); if(G.cap) put(B,G.cap,x,y,z,ry,1,1,1,shade(rc,straw?0.84:0.86),hid); PSURF=2; if(G.wood) put(B,G.wood,x,y,z,ry,1,1,1,wood,hid); if(G.feet&&G.feet.index.count) put(B,G.feet,x,y,z,ry,1,1,1,wood,hid); PSURF=p0; }

// ---- where a neighbour stands close ----
// Each thing is boxes in its own frame: a body (its walls, never moved) or a roof that reaches past them on each side by so much. Places
// where two would share room are gathered on a grid; then the longer reach gives way, five centimetres at a time, until none is left.
const TRIM=new WeakMap(), TRIM_MIN=0.1;
const SHED={w:3,d:2.4,y:2.3,rh:1.05}, shedFull=()=>({f:0.36,b:0.36,l:0.3,r:0.3});
function* roofTrims(c,pause){
  const L=[], add=(o,x,z,ry,y,t,boxes)=>{ const r=Math.max(...boxes.map(b=>Math.hypot(Math.max(Math.abs(b.x0),Math.abs(b.x1))+0.8,Math.max(Math.abs(b.z0),Math.abs(b.z1))+1.3))); L.push({o,x,z,c:Math.cos(ry),s:Math.sin(ry),y,t,boxes,r}); };
  // (x0..z1 the walls' lines; k: which reach goes with each of the four sides, x0 x1 z0 z1; lo, hi: its underside and top at a place)
  for(const h of c.houses){ if(h.kind==='house'){ const t=roofFull(h), j=homeJet(h)*2, w=h.w+j, d=h.d+j, y0=homeEaves(h), R=ridgeRoof(w,d,h.fl===1?Math.min(d*0.55+0.4,4.6):d*0.55+0.4,t), B=[{x0:-h.w/2,x1:h.w/2,z0:-h.d/2,z1:h.d/2,lo:()=>-3,hi:(x,z)=>y0+R.Y(x,z)+0.1}]; if(j) B.push({x0:-w/2,x1:w/2,z0:-d/2,z1:d/2,lo:()=>2.9,hi:(x,z)=>y0+R.Y(x,z)+0.1});
      B.push({x0:-w/2,x1:w/2,z0:-d/2,z1:d/2,k:['l','r','b','f'],lo:(x,z)=>y0+R.Y(x,z)-0.3,hi:(x,z)=>y0+R.Y(x,z)+0.04});
      if(h.wing){ const W=wingOf(h), Y=(x)=>wingY(W,x); B.push({x0:W.x0,x1:W.x1,z0:W.z0,z1:W.z1,lo:()=>-3,hi:Y}); B.push({x0:W.x0,x1:W.x1,z0:W.z0,z1:W.z1,k:[null,'wo','wb','wf'],lo:x=>Y(x)-0.22,hi:x=>Y(x)+0.03}); }
      add(h,h.x,h.z,h.ry,h.y,t,B); }
    else if(h.kind==='cathedral') add(h,h.x,h.z,h.ry,h.y,{ap:2.4},[{x0:-h.w/2-1,x1:h.w/2+1,z0:-h.d/2,z1:h.d/2,lo:()=>-3,hi:()=>24},{x0:-3.2,x1:3.2,z0:-h.d/2,z1:0,k:[null,null,'ap',null],lo:()=>-3,hi:()=>14}]); }
  for(const o of c.outsk||[]) if(o.t==='shed') add(o,o.x,o.z,o.ry,groundAt(o.x,o.z),shedFull(),[{x0:-1.6,x1:1.6,z0:-1.3,z1:1.3,lo:()=>-1,hi:()=>2.4},{x0:-1.5,x1:1.5,z0:-1.2,z1:1.2,k:['l','r','b','f'],lo:(x,z)=>2.3+shedY(x,z)-0.2,hi:(x,z)=>2.3+shedY(x,z)+0.03}]);
  if(pause&&pause()) yield;
  const G=new Map(); L.forEach((a,i)=>{ const k=Math.floor(a.x/28)*4099+Math.floor(a.z/28); let l=G.get(k); if(!l) G.set(k,l=[]); l.push(i); });
  const M=0.07, reach=(b,t,i)=>b.k&&b.k[i]?t[b.k[i]]:0, near=(a,b)=>{ // the places the two share, each with how far past its walls it lies on each side
    const C=[]; for(const p of a.boxes) for(const q of b.boxes){ if(!p.k&&!q.k) continue; const px0=p.x0-reach(p,a.t,0)-M, px1=p.x1+reach(p,a.t,1)+M, pz0=p.z0-reach(p,a.t,2)-M, pz1=p.z1+reach(p,a.t,3)+M, qx0=q.x0-reach(q,b.t,0)-M, qx1=q.x1+reach(q,b.t,1)+M, qz0=q.z0-reach(q,b.t,2)-M, qz1=q.z1+reach(q,b.t,3)+M;
      // q's corners in a's frame
      let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9; for(const [x,z] of [[qx0,qz0],[qx1,qz0],[qx0,qz1],[qx1,qz1]]){ const X=b.x+x*b.c+z*b.s-a.x, Z=b.z-x*b.s+z*b.c-a.z, u=X*a.c-Z*a.s, v=X*a.s+Z*a.c; if(u<u0) u0=u; if(u>u1) u1=u; if(v<v0) v0=v; if(v>v1) v1=v; }
      u0=Math.max(u0,px0); u1=Math.min(u1,px1); v0=Math.max(v0,pz0); v1=Math.min(v1,pz1); if(u1<=u0||v1<=v0) continue;
      const nu=Math.ceil((u1-u0)/0.12), nv=Math.ceil((v1-v0)/0.12); for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++){ const u=u0+(u1-u0)*i/nu, v=v0+(v1-v0)*j/nv, X=a.x+u*a.c+v*a.s-b.x, Z=a.z-u*a.s+v*a.c-b.z, x=X*b.c-Z*b.s, z=X*b.s+Z*b.c; if(x<qx0||x>qx1||z<qz0||z>qz1) continue;
        const a0=a.y+p.lo(u,v), a1=a.y+p.hi(u,v), b0=b.y+q.lo(x,z), b1=b.y+q.hi(x,z); if(a0>b1+0.05||b0>a1+0.05) continue; C.push([p.k?[p.x0-u,u-p.x1,p.z0-v,v-p.z1]:null,p.k,q.k?[q.x0-x,x-q.x1,q.z0-z,z-q.z1]:null,q.k]); } }
    return C; };
  let n=0; for(let i=0;i<L.length;i++){ const a=L[i], ci=Math.floor(a.x/28), cj=Math.floor(a.z/28); for(let u=-1;u<2;u++) for(let v=-1;v<2;v++) for(const k of G.get((ci+u)*4099+cj+v)||[]){ if(k<=i) continue; const b=L[k]; if(Math.hypot(a.x-b.x,a.z-b.z)>a.r+b.r) continue;
      let C=near(a,b); const live=(d,ks,t)=>{ if(!d) return true; for(let e=0;e<4;e++) if(d[e]>(ks[e]?t[ks[e]]:0)+M) return false; return true; };
      for(let g=0;g<160&&C.length;g++){ C=C.filter(q=>live(q[0],q[1],a.t)&&live(q[2],q[3],b.t)); if(!C.length) break; const W=new Map(); for(const q of C) for(const [d,ks,o] of [[q[0],q[1],a],[q[2],q[3],b]]) if(d) for(let e=0;e<4;e++) if(d[e]>0&&ks[e]&&o.t[ks[e]]>(ks[e]==='ap'?0:TRIM_MIN)){ const w=W.get(o)||W.set(o,{}).get(o); w[ks[e]]=(w[ks[e]]||0)+1; }
        let best=null, top=0; for(const w of W.values()) for(const e in w) if(w[e]>top) top=w[e]; for(const [o,w] of W) for(const e in w) if(w[e]>=top*0.6&&(!best||o.t[e]>best.o.t[best.e])) best={o,e}; if(!best) break; best.o.t[best.e]=Math.max(best.e==='ap'?0:TRIM_MIN,best.o.t[best.e]-0.05); }
      if(pause&&(++n&7)===0&&pause()) yield; } }
  for(const a of L) TRIM.set(a.o,a.t);
}
const shedY=(x,z)=>SHED.rh*roofProf(Math.abs(z)/((SHED.d+0.8)*0.575));
// a bed laid through a shed is not planted
const BEDX=new WeakMap(), bedOff=o=>{ let v=BEDX.get(o); if(v===undefined){ v=false; const c=cityOf(o.x,o.z,8), cs=Math.cos(o.ry), sn=Math.sin(o.ry); for(const s of (c&&c.outsk)||[]){ if(v||s.t!=='shed'||Math.hypot(o.x-s.x,o.z-s.z)>5.2) continue; const cc=Math.cos(s.ry), ss=Math.sin(s.ry);
    for(let i=-6;i<=6&&!v;i++) for(let j=-1;j<=1;j++){ const lx=i*0.51, lz=j*0.76, X=o.x+lx*cs+lz*sn-s.x, Z=o.z-lx*sn+lz*cs-s.z; if(Math.abs(X*cc-Z*ss)<1.65&&Math.abs(X*ss+Z*cc)<1.35){ v=true; break; } } } BEDX.set(o,v); } return v; };

// the house whose wall a thing leans on (its back is toward the wall)
const houseBy=o=>{ const c=cityOf(o.x,o.z,8), X=o.x-Math.sin(o.ry)*0.6, Z=o.z-Math.cos(o.ry)*0.6; return (c&&c.houses.find(h=>{ const dx=X-h.x, dz=Z-h.z; if(Math.abs(dx)+Math.abs(dz)>14) return false; const cs=Math.cos(h.ry), sn=Math.sin(h.ry); return Math.abs(dx*cs-dz*sn)<h.w/2&&Math.abs(dx*sn+dz*cs)<h.d/2; }))||null; };

// what leans on a house: [{t, x, z}] in the house's own frame
const LEAN=new WeakMap(), leansOn=h=>{ const c=cityOf(h.x,h.z,8), O=c&&c.outsk||[]; if(!O.length) return []; let L=LEAN.get(c); if(!L||L.n!==O.length){ L={n:O.length,m:new Map()}; LEAN.set(c,L);
    for(const o of O) if(o.hx&&/^(wbutt|woodpile|barrels|dbench)$/.test(o.t)){ const g=houseBy(o); if(!g) continue; const cs=Math.cos(g.ry), sn=Math.sin(g.ry), dx=o.x-g.x, dz=o.z-g.z, l=L.m.get(g)||[]; l.push({t:o.t,x:dx*cs-dz*sn,z:dx*sn+dz*cs}); L.m.set(g,l); } }
  return L.m.get(h)||[]; };

// ---- timbers and small things of one shape ----
const BITS=new Map(), bitOf=(key,make,near)=>{ let g=BITS.get(key); if(!g){ const S=roofShell(); make(S); BITS.set(key,g=S.geo(key,near)); } return g; };
// what a door's hood rests on: from the head of each doorpost a rafter out under the boards, and a brace up to it (x from the door's middle, z from the wall)
const hoodArms=dw=>bitOf('hood'+dw,S=>{ for(const s of [-1,1]){ const x=s*(dw/2+0.1), y=z=>2.965-0.31*z-0.092-0.052; S.stick([x,y(0.24),0.24],[x,y(0.9),0.9],0.1,0.1,s+9,'ta'); S.stick([x,1.98,0.27],[x,y(0.72)-0.03,0.72],0.09,0.09,s+3,'az'); } });
// a door standing open, its hinges on the left post, z0 the wall's inner face: planks on ledges, strap hinges, a ring to pull it by
function openDoor(B,put,D,z0){ const box=CGEO.box, lx=D.dx-D.dw/2+0.08, a=0.35, sa=Math.sin(a), ca=Math.cos(a), L=D.dw*0.84, H=D.dh, p0=PSURF, on=(u,v,y,sx,sy,sz,c)=>put(B,box,lx+v*ca-u*sa,y,z0-v*sa-u*ca,a,sx,sy,sz,c), Y=H>3?[0.5,H*0.5,H-0.6]:[0.42,H-0.5];   // (u along the leaf from its hinges, v out of its face)
  PSURF=2.1; on(L/2,0,H/2,0.06,H-0.1,L,'#6a4c34'); PSURF=2.3; for(const y of Y) on(L/2,0.045,y,0.045,0.15,L-0.14,'#523a28'); PSURF=0.3; for(const y of Y) on(L*0.36,-0.036,y,0.014,0.06,L*0.66,'#35322f'); on(L-0.14,-0.038,1.12,0.016,0.13,0.07,'#35322f'); on(L-0.14,-0.05,1.06,0.02,0.02,0.09,'#4a4641'); PSURF=p0; }
// flowers in a window's box: leaves in a heap, some hanging over its front, and two lots of blossoms over them
function boxFlowers(L,n){ const key='flowers'+Math.round(L*100)+'.'+n; let g=BITS.get(key); if(g) return g; const q=mulberry(971+n*77), A=roofShell(), B=[roofShell(),roofShell()];
  const leaf=(S,x,y,z,a,e,l,w)=>{ const c=Math.cos(a), s=Math.sin(a), ce=Math.cos(e), se=Math.sin(e), o=[x,y,z], t=[x+s*ce*l,y+se*l,z+c*ce*l], m=[x+s*ce*l*0.45,y+se*l*0.45+0.012,z+c*ce*l*0.45], p=[m[0]+c*w,m[1],m[2]-s*w], r=[m[0]-c*w,m[1],m[2]+s*w], N=(u)=>{ const v=[s*0.35+u*c*0.4,0.8,c*0.35-u*s*0.4], k=Math.hypot(...v); return v.map(i=>i/k); };
    const i=S.add(o,N(0)); S.add(p,N(1)); S.add(t,N(0)); S.add(r,N(-1)); S.I.push(i,i+1,i+2,i,i+2,i+3,i,i+2,i+1,i,i+3,i+2); };
  for(let i=0;i<46;i++){ const x=(i/45-0.5)*L*0.96+(q()-0.5)*0.05, z=(q()-0.5)*0.1, over=i%4===0; leaf(A,x,over?0.03:0.02+q()*0.07,over?0.06:z,over?(q()-0.5)*1.2:q()*6.283,over?-0.5-q()*0.5:0.25+q()*0.8,0.08+q()*0.05,0.026+q()*0.014); }
  const at=[]; for(let i=0;i<34&&at.length<20;i++){ const S=B[i%2], x=((i*0.618)%1-0.5)*L*0.94, over=i%5===2, y=over?0.015+q()*0.02:0.09+q()*0.08, z=over?0.12+q()*0.03:(q()-0.4)*0.13, r=0.022+q()*0.014; if(at.some(p=>Math.hypot(p[0]-x,p[1]-y,p[2]-z)<p[3]+r+0.004)) continue; at.push([x,y,z,r]); const k=S.add([x,y+r*0.8,z],[0,1,0]); const f=[[1,0],[0,1],[-1,0],[0,-1]].map(([a,b])=>S.add([x+a*r,y,z+b*r],[a*0.9,0.43,b*0.9])), b=S.add([x,y-r*0.7,z],[0,-1,0]); for(let m=0;m<4;m++){ const u=f[m], v=f[(m+1)%4]; S.I.push(k,v,u,b,u,v); } }
  g={leaf:A.geo('leaf'+key,true),a:B[0].geo('a'+key,true),b:B[1].geo('b'+key,true)}; BITS.set(key,g); return g; }
// the round end of a great church: half of an oval drum, w to either side and reach out from the wall (at z 0, going back), h high, with a base, a cornice and half a cone over it
const apseGeo=(w,out,h,rh)=>{ const key=['apse',w,out,h,rh].map(v=>typeof v==='number'?Math.round(v*100):v).join(); let g=BITS.get(key); if(g) return g; const D=wallShape(), C=wallShape(), n=20, a0=Math.PI, a1=Math.PI*2, k=1/w;
  D.turn([[1+0.12*k,-3],[1+0.12*k,0.7],[1,0.84],[1,h-0.62]],a0,a1,n); C.turn([[1,h-0.62],[1+0.09*k,h-0.5],[1+0.09*k,h-0.3],[1+0.2*k,h-0.12],[1+0.2*k,h]],a0,a1,n);
  const R=wallShape(); R.turn([[1+0.17*k,h-0.03],[1+0.3*k,h-0.06],[1+0.33*k,h+0.02],[0.52,h+rh*0.47],[0,h+rh]],a0,a1,n); g={wall:D.geo('w'+key),band:C.geo('c'+key),roof:R.geo('r'+key)}; BITS.set(key,g); return g; };
