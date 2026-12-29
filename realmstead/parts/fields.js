
// ================= the land inside a town's walls (edits188, world version 27) =================
// (the owner, 29 December: "I want you to make sure that things are spaced out well in the kingdoms and that there's extra land, if there is extra land, between the
// walls and the houses, that land gets used as farmland or training grounds for troops, or whatever else you can think of, maybe stables, so that there's not horses
// running around the kingdoms randomly.") A town's training ground, its stable and the paddock beside it are part of its plan, set down before its homes. What its
// homes leave free is parcelled out anew each time the town is laid out: along every street, the outermost first, as deep as the land is open there, side by side with
// one fence between two of them: fields of the garden beds' own crops in rows of earth, orchards, a drying green, hay meadows. All of it is worked out again from the
// town; nothing is saved. c.l27: {drill, stable, pad, fields, orch, green, hay, all, T}, places in the world's own measure.
const WALL27=5.0;   // how near the middle line of a town's wall a fence may come: a siege ladder's rope comes down 3.9 m inside it, and people pass there
const DRY27={line:5.2};
// how far inside its wall (a village: its edge) a place is, in the town's own frame
const in27=(c,x,z)=>c.grid?c.gS-Math.max(Math.abs(x),Math.abs(z)):(c.Rf?c.Rf(Math.atan2(z,x)):c.R)-Math.hypot(x,z);
// ---- the ground a metre at a time: 1 where something may stand. Shut are the streets, the square, the castle and its moat, a river and its quays, the ground under
// the walls, and before each gate ----
function map27(c,p){
  if(p.F0) return p.F0.slice(); const n=p.n, L=p.L, F=new Uint8Array(n*n), wall=c.K.wallH?WALL27:2.5, sq=c.square, kp=c.castle?c.castle+(c.cstyle==='water'?13:6):0, rv=c.rv24, A=(c.K.wallH?c.angles:[]).map(a=>c.grid?[Math.round(Math.cos(a))*c.gS,Math.round(Math.sin(a))*c.gS]:[Math.cos(a)*c.R,Math.sin(a)*c.R]);
  for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const x=i-L, z=j-L, k=j*n+i; if(p.sd[k]<0.5||in27(c,x,z)<wall) continue; const d=Math.hypot(x,z);
    if(sq?Math.hypot(x+c.x-sq.x,z+c.z-sq.z)<sq.r+0.8:d<c.ring+0.8) continue; if(kp&&Math.abs(x)<kp&&Math.abs(z)<kp) continue; if(c.innerR&&Math.abs(d-c.innerR)<WALL23) continue;
    if(rv&&Math.abs(x*rv.nx+z*rv.nz-rv.p0)<rv.S+0.9) continue; if(A.some(g=>(x-g[0])**2+(z-g[1])**2<144)) continue; F[k]=1; }
  p.F0=F; return F.slice(); }
// a box taken out of it (or, v given, written into it)
function mark27(p,F,b,m,v){ const n=p.n, L=p.L, q=Math.hypot(b.hx,b.hz)+m+1, cs=Math.cos(b.ry), sn=Math.sin(b.ry), i0=Math.max(0,Math.floor(b.x+L-q)), i1=Math.min(n-1,Math.ceil(b.x+L+q)), j0=Math.max(0,Math.floor(b.z+L-q)), j1=Math.min(n-1,Math.ceil(b.z+L+q));
  for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const dx=i-L-b.x, dz=j-L-b.z; if(Math.abs(dx*cs-dz*sn)<=b.hx+m&&Math.abs(dx*sn+dz*cs)<=b.hz+m) F[j*n+i]=v||0; } }
const open27=(p,F,x,z)=>{ const i=Math.round(x)+p.L, j=Math.round(z)+p.L; return i>=0&&j>=0&&i<p.n&&j<p.n&&F[j*p.n+i]===1; };
// is all of a rectangle open?
const all27=(p,F,b)=>{ const cs=Math.cos(b.ry), sn=Math.sin(b.ry), nx=Math.ceil(b.hx*2), nz=Math.ceil(b.hz*2); for(let i=0;i<=nx;i++) for(let j=0;j<=nz;j++){ const u=-b.hx+2*b.hx*i/nx, v=-b.hz+2*b.hz*j/nz; if(!open27(p,F,b.x+u*cs+v*sn,b.z-u*sn+v*cs)) return false; } return true; };
// ---- one side of a street as a chart: s along it, o out from its edge (its direction eased from bend to bend, so that what lies far out lies smoothly too) ----
function side27(P,hw,side,k){ const S=[0], T=[]; for(let i=1;i<P.length;i++) S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  for(let i=0;i<P.length;i++){ const a=P[Math.max(0,i-1)], b=P[Math.min(P.length-1,i+1)], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; T.push([(b[0]-a[0])/l,(b[1]-a[1])/l]); }
  return {P,S,T,hw,side,k,L:S[S.length-1],i:1}; }
function pos27(f,s,o){ const S=f.S; let i=f.i; if(S[i-1]>s||i>=S.length) i=1; while(i<S.length-1&&S[i]<s) i++; f.i=i; const t=clamp((s-S[i-1])/(S[i]-S[i-1]||1),0,1), a=f.P[i-1], b=f.P[i], u=f.T[i-1], v=f.T[i]; let ux=u[0]+(v[0]-u[0])*t, uz=u[1]+(v[1]-u[1])*t; const l=Math.hypot(ux,uz)||1; ux/=l; uz/=l;
  const nx=-uz*f.side, nz=ux*f.side, w=f.hw+o; return [a[0]+(b[0]-a[0])*t+nx*w,a[1]+(b[1]-a[1])*t+nz*w,ux,uz,nx,nz]; }
// how much longer a step along the street is out there (over one outside a bend, under one inside it), and which way a thing there faces the street
const span27=(f,s,o)=>{ const a=pos27(f,Math.max(0,s-1),o), x=a[0], z=a[1], b=pos27(f,Math.min(f.L,s+1),o); return Math.max(0.3,Math.hypot(b[0]-x,b[1]-z)/Math.max(0.1,Math.min(f.L,s+1)-Math.max(0,s-1))); };
const face27=q=>Math.atan2(-q[4],-q[5]);
// every street's two sides, the outermost first; in the wide belt of a great capital a path runs round between two rows of parcels
function sides27(c,p){ if(p.sides) return p.sides; const L=[]; for(const s of p.st) for(const side of [-1,1]) if(!(s.inner&&side===1)) L.push(side27(s.p,s.w/2,side,s.k));
  if(c.K.wallH&&!c.grid&&c.rs23.length){ for(let r=c.rs23[c.rs23.length-1]+31;r<c.R-24;r+=29){ const n=Math.ceil(6.2832*r/4), P=[]; for(let i=0;i<=n;i++){ const a=i/n*6.2832; P.push([Math.cos(a)*r,Math.sin(a)*r]); } L.push(side27(P,1.1,-1,'path')); } }
  for(const f of L){ let r=0; for(let i=0;i<8;i++){ const q=pos27(f,(i+0.5)/8*f.L,7); r+=Math.hypot(q[0],q[1]); } f.r=r/8+(f.k==='ring'?40:0); }
  return p.sides=L.sort((a,b)=>b.r-a.r); }

// ---- the training ground, the stable and its paddock: with the plan, before the homes ----
function hold27(c,p,G){
  p.l27={}; if(!c.K.wallH) return; const F=map27(c,p); for(const L of G.values()) for(const b of L) mark27(p,F,b,2.4);
  const S=sides27(c,p).filter(f=>f.k!=='path'), q=mulberry((c.seed^0x7d27)>>>0), far=(c.rs23&&c.rs23.length?c.rs23[c.rs23.length-1]:c.R*0.55)-4;
  const take=(sizes)=>{ for(const [w,d] of sizes) for(const near of [1,0]) for(const f of S){ if(f.L<w) continue; const off=q()*f.L; for(let i=0;i<f.L;i+=2.5){ const s=(i+off)%f.L; if(s<w/2||s>f.L-w/2) continue; const a=pos27(f,s,1.0+d/2); if(near&&Math.hypot(a[0],a[1])<far) continue; const b=box23(a[0],a[1],face27(a),w/2,d/2); if(!all27(p,F,b)) continue; mark27(p,F,b,1.2); keep23(G,box23(b.x,b.z,b.ry,b.hx+0.3,b.hz+0.3)); return b; } } return null; };
  p.l27.drill=take([[27,13.5],[25,12.5],[24,11.5],[22,11],[20,10.5],[19,10],[17,9.6],[15,9.2]]);
  p.l27.yard=take([[35,13.5],[33,12.5],[31,11.5],[29,11],[27.5,10.5],[26,10]]); }

// ---- all of it, once the homes stand. col: what one runs into; G: the boxes of what stands (the yards' own pieces); lim: no further from the middle than this ----
function* land27(c,col,G,lim){
  const p=plots23(c), n=p.n, F=map27(c,p), first=!c.l27||c.l27.at!==c.houses, l=first?(c.l27={fields:[],orch:[],green:[],hay:[],all:[],drill:null,stable:null,pad:null,T:new Uint8Array(n*n),at:c.houses}):c.l27, q=mulberry((c.seed^0x27f1^(lim?1:0))>>>0), big=c.kind!=='town'&&c.kind!=='village', X=c.x, Z=c.z;
  const HALF={bed:[3.1,0.8],shed:[1.7,1.4],tree:[1.2,1.2],stable:[7.2,2.7],mill:[2.6,2.6],stand:[6.3,2.2],tent:[2.3,2.3],cart:[1.5,0.9],statue:[1.6,1.6],trough:[1.1,0.4],yew:[1.8,1.8],maypole:[3,3]};
  for(const L of G.values()) for(const b of L) mark27(p,F,b,0.7);
  for(const h of c.houses) mark27(p,F,box23(h.x-X,h.z-Z,h.ry,h.w/2,h.d/2),1.7);
  for(const o of c.foot) mark27(p,F,box23(o.x-X,o.z-Z,o.rot||0,o.hx,o.hz),0.6);
  for(const o of c.outsk){ const a=o.L?[o.L/2,0.2]:HALF[o.t]||[0.8,0.8]; mark27(p,F,box23(o.x-X,o.z-Z,o.ry||0,a[0],a[1]),0.8); }
  for(const o of c.decor) mark27(p,F,box23(o.x-X,o.z-Z,0,0.3,0.3),o.k==='tree'?1.2:0.3);
  for(const s of LTW) if(Math.hypot(s.x-X,s.z-Z)<c.R+20) mark27(p,F,box23(s.x-X,s.z-Z,0,TIERS[s.tier].col,TIERS[s.tier].col),1.5);
  for(const s of structsNear(X,Z,c.R+4)) if(s.type!=='tower'&&s!==c.t){ const r=footR(s.type)||1.5; mark27(p,F,box23(s.x-X,s.z-Z,0,r,r),1.2); }
  yield;
  const gy=(x,z)=>groundAt(X+x,Z+z), dry=(x,z)=>gy(x,z)>0.8;
  const set=(t,x,z,ry,extra,solid)=>{ const o=Object.assign({t,x:r2(X+x),z:r2(Z+z),ry:r2(ry),cx:r2(X+x),cz:r2(Z+z)},extra||{}); c.outsk.push(o); if(solid){ const w={x:X+x,z:Z+z,house:true}; if(solid.pr) Object.assign(w,{post:true,pr:solid.pr}); else Object.assign(w,{rot:ry,hx:solid.hx,hz:solid.hz}); if(solid.hi) w.hi=gy(x,z)+solid.hi; col(w); } return o; };
  // a run of fence through a line of places ([x,z] each)
  const rail=L=>{ for(let i=1;i<L.length;i++){ const [ax,az]=L[i-1], [bx,bz]=L[i], dx=bx-ax, dz=bz-az, d=Math.hypot(dx,dz); if(d<0.5) continue; set('fence',(ax+bx)/2,(az+bz)/2,Math.atan2(-dz,dx),{L:r2(d+0.04)},{hx:d/2,hz:0.2,hi:1.05}); } };
  const cutUp=(at,len)=>{ const m=Math.max(1,Math.round(len/3.1)), L=[]; for(let i=0;i<=m;i++) L.push(at(i/m)); return L; };
  const tread=b=>mark27(p,l.T,b,0,1);
  // ---- what the plan holds ----
  if(first&&p.l27){ const W=b=>(u,v)=>{ const cs=Math.cos(b.ry), sn=Math.sin(b.ry); return [b.x+u*cs+v*sn,b.z-u*sn+v*cs]; }, rec=(k,b,go,gi)=>{ const o={k,x:X+b.x,z:Z+b.z,ry:b.ry,hx:b.hx,hz:b.hz,bx:[[X+b.x,Z+b.z,b.ry,b.hx,b.hz]],go:[X+go[0],Z+go[1]],gi:[X+gi[0],Z+gi[1]]}; l.all.push(o); mark27(p,F,b,0.9); keep23(G,box23(b.x,b.z,b.ry,b.hx+0.2,b.hz+0.2)); return o; };
    // a fence round a rectangle, open for w metres about u on one of its sides (0 the street's, 1 its left, end on)
    const round=(b,sd,u,w)=>{ const P=W(b), a=b.hx-0.1, e=b.hz-0.1, line=(x0,z0,x1,z1)=>rail(cutUp(t=>P(lerp(x0,x1,t),lerp(z0,z1,t)),Math.hypot(x1-x0,z1-z0)));
      if(sd===0){ line(-a,e,u-w/2,e); line(u+w/2,e,a,e); } else line(-a,e,a,e); line(a,e,a,-e); line(a,-e,-a,-e); if(sd===1){ line(-a,-e,-a,u-w/2); line(-a,u+w/2,-a,e); } else line(-a,-e,-a,e); };
    const D=p.l27.drill; if(D){ const P=W(D), hx=D.hx, hz=D.hz, gx=hx-2.3, go=P(gx,hz+0.9), gi=P(gx,hz-1.5), at=(t,u,v,ry,ex,so)=>{ const k=P(u,v); return set(t,k[0],k[1],D.ry+ry,ex,so); }; round(D,0,gx,2.6); const o=l.drill=rec('drill',D,go,gi); tread(box23(D.x,D.z,D.ry,hx-0.5,hz-0.5)); tread(box23(...P(gx,hz+0.4),D.ry,1.2,1));
      // butts at the left end, shot at from the right; the pells stand along the back, behind the archers' ground
      const lanes=hz>5.6?[-0.3,2.0,hz-2.1]:[0.6,hz-1.9], sx=Math.min(hx-4.2,-hx+17.5); o.st=[]; for(const v of lanes) at('butt',-hx+1.6,v,-Math.PI/2,null,{pr:0.6});
      const np=Math.max(3,Math.min(5,Math.floor((2*hx-6)/3.1))); for(let i=0;i<np;i++){ const u=-hx+3.4+i*3.1; at('dummy',u,-hz+1.7,(hash2(i,Math.round(D.x),27)-0.5)*0.3,null,{pr:0.3}); }
      at('rack',hx-1.0,-hz+3.0,-Math.PI/2,null,{hx:1,hz:0.3}); at('banner',hx-0.9,hz-2.6,0,null,{pr:0.1}); at('trough',hx-3.4,-hz+1.0,0,null,{hx:1,hz:0.35}); if(hx>10) at('bench',hx-6.6,-hz+0.9,0,null);
      // where they stand, and which way they look: at the pells with a blade, at the line with a bow
      const st=(u,v,a,k)=>{ const e=P(u,v); o.st.push({x:X+e[0],z:Z+e[1],face:D.ry+a,k}); }; for(const i of [1,0,2]) st(-hx+3.4+i*3.1+0.1,-hz+1.7+1.12,Math.PI,'cut'); st(sx,lanes[lanes.length-1],-Math.PI/2,'bow'); st(sx,lanes[lanes.length-2],-Math.PI/2,'bow'); if(np>3) st(-hx+3.4+9.4,-hz+1.7+1.12,Math.PI,'cut'); }
    const Y=p.l27.yard; if(Y){ const P=W(Y), hx=Y.hx, hz=Y.hz, w=14.9, pw=2*hx-w-0.3, sc=P(-hx+w/2,0), pc=P(hx-pw/2,0), S=box23(sc[0],sc[1],Y.ry,w/2,hz), D2=box23(pc[0],pc[1],Y.ry,pw/2,hz), Q=W(D2), zg=Math.min(hz-2.3,hz*0.35), sp=P(-hx+w/2,-hz+3.0);
      l.stable=rec('stable',S,P(-hx+w/2,hz+0.8),P(-hx+w/2,hz-1.5)); l.pad=rec('pad',D2,Q(-pw/2-1.1,zg),Q(-pw/2+1.3,zg)); round(D2,1,zg,2.0); set('stable',sp[0],sp[1],Y.ry,null,{hx:7.2,hz:2.7});
      l.stable.bay=[0,1,2,3,4].map(i=>{ const k=P(-hx+w/2-5.6+i*2.8,-hz+2.9); return {x:X+k[0],z:Z+k[1]}; }); l.stable.front=[0,1,2,3,4].map(i=>{ const k=P(-hx+w/2-5.6+i*2.8,-hz+7.0); return {x:X+k[0],z:Z+k[1]}; }); l.stable.open=false;
      const at=(t,k,ry,ex,so)=>set(t,k[0],k[1],Y.ry+ry,ex,so); at('trough',Q(pw/2-1.3,-hz+2.2),Math.PI/2,null,{hx:1,hz:0.35}); at('hay',Q(pw/2-1.6,hz-1.7),0,null,{pr:0.6}); if(hz>5.4) at('cart',P(-hx+2.0,hz-2.0),Math.PI/2+0.2,null,{hx:1.2,hz:0.7}); at('sacks',P(hx-pw-2.2,hz-1.1),0.1); l.pad.tr=Q(pw/2-1.3,-hz+2.2).map((v,i)=>v+(i?Z:X));
      tread(box23(S.x,S.z,Y.ry,w/2-0.2,hz)); for(const [u,v,r] of [[-pw/2+0.8,zg,2.6],[pw/2-2.2,-hz+2.2,1.9]]) tread(box23(...Q(u,v),Y.ry,r,r*0.9)); }
    yield; }
  // ---- the rest, a street's side at a time ----
  const dep=(f,s)=>{ let o=1.4; for(;o<25;o+=0.9){ const k=pos27(f,s,o); if((lim&&Math.hypot(k[0],k[1])>lim)||!open27(p,F,k[0],k[1])) break; } return o-0.9; };
  // the straight back line with the most land before it that stays on open ground: the edge of the lower hull over the middle
  const back=(D,a,b)=>{ const H=[]; for(let i=Math.floor(a);i<=Math.ceil(b)&&i<D.length;i++){ const y=D[i]; while(H.length>1){ const [x1,y1]=H[H.length-2], [x2,y2]=H[H.length-1]; if((y2-y1)*(i-x1)>=(y-y1)*(x2-x1)) H.pop(); else break; } H.push([i,y]); } const m=(a+b)/2; let k=1; while(k<H.length-1&&H[k][0]<m) k++; if(H.length<2) return [H[0][1],H[0][1]]; const [x0,y0]=H[k-1], [x1,y1]=H[k], g=(y1-y0)/(x1-x0); return [y0+(a-x0)*g,y0+(b-x0)*g]; };
  const ORDER=['field','orch','field','green','field','hay','field','field','orch','field','hay','field','orch']; let turn=0, hayN=0;
  const CR=['wheat','cabbage','wheat','carrot','flax','pumpkin','wheat','beans','corn','cabbage'];
  function plot(f,a,b,d,L0,want,m){ // a: from, b: to (along the street), d: how deep at each, L0: the depth of the fence that stands at a already, m: how many rows of crops lie end to end
    const w=b-a, dm=(d[0]+d[1])/2, mid=(a+b)/2, o0=0.9, dAt=s=>d[0]+(d[1]-d[0])*(s-a)/w, P=(s,o)=>{ const k=pos27(f,s,o); return [k[0],k[1]]; };
    let lo=1e9, hi=-1e9; for(const u of [0.05,0.5,0.95]) for(const v of [0.1,0.5,0.95]){ const s=a+w*u, k=pos27(f,s,o0+(dAt(s)-o0)*v), y=gy(k[0],k[1]); lo=Math.min(lo,y); hi=Math.max(hi,y); } if(lo<0.8) return null;
    let kind=want; if(kind==='green'&&(l.green.length>=(big?3:1)||dm<5.5||w<8||hi-lo>1.2)) kind='field'; if(hi-lo>2.6&&kind==='field') kind=turn%2?'orch':'hay'; if(kind==='hay'&&dm<6.5) kind='field'; if(kind==='field'&&!m) kind=dm>7?'hay':'orch';
    const sg=kind==='field'&&m?(()=>{ const U=6.4/span27(f,mid,(o0+dm)/2), nl=Math.floor(m/2); return m===1?a+1.0+0.75:a+(w-(m*U+1.5))/2+nl*U+0.75; })():mid, k0=pos27(f,mid,(o0+dm)/2), o={k:kind,x:X+k0[0],z:Z+k0[1],ry:face27(k0),hx:w/2*Math.min(span27(f,mid,o0),span27(f,mid,dm)),hz:(Math.min(d[0],d[1])-o0)/2,bx:[],street:f.k!=='path'}, g0=P(sg,-0.1), g1=P(sg,o0+1.3); o.go=[X+g0[0],Z+g0[1]]; o.gi=[X+g1[0],Z+g1[1]];
    // its fence: along the street with a way in, along its back and its right side; on its left only what the last one's did not reach
    const wd=kind==='field'?1.5:2.2, along=(s0,s1,oa,ob)=>{ if(s1-s0<0.4) return; rail(cutUp(t=>P(lerp(s0,s1,t),lerp(oa,ob,t)),(s1-s0)*span27(f,(s0+s1)/2,(oa+ob)/2))); }, across=(s,oa,ob)=>{ if(ob-oa<0.4) return; rail(cutUp(t=>P(s,lerp(oa,ob,t)),ob-oa)); };
    if(kind!=='green'){ along(a,sg-wd/2,o0,o0); along(sg+wd/2,b,o0,o0); along(a,b,d[0],d[1]); across(b,o0,d[1]); if(L0<d[0]-0.4) across(a,Math.max(o0,L0),d[0]); }
    // the ground is taken
    const ns=Math.max(1,Math.ceil(w/4)); for(let i=0;i<ns;i++){ const s0=a+w*i/ns, s1=a+w*(i+1)/ns, sm=(s0+s1)/2, dd=dAt(sm), k=pos27(f,sm,dd/2), bx=box23(k[0],k[1],face27(k),(s1-s0)/2*Math.max(span27(f,sm,0.5),span27(f,sm,dd))+0.05,dd/2); o.bx.push([X+bx.x,Z+bx.z,bx.ry,bx.hx,bx.hz]); keep23(G,bx); mark27(p,F,bx,0.45); if(kind==='field') mark27(p,l.T,box23(bx.x,bx.z,bx.ry,bx.hx,bx.hz-0.5),0,1); }
    const own=[], fit=(x,z,ry,hx,hz,m)=>{ const bx=box23(x,z,ry,hx,hz); if(own.some(e=>SAT23(e,bx,m))) return false; own.push(bx); return true; }, inside=(s,o,m)=>s>a+m&&s<b-m&&o>o0+m&&o<dAt(s)-m, H=(i,j)=>hash2(Math.round(o.x*3)+i*7,Math.round(o.z*3)+j*11,2701);
    if(kind==='field'){ const crop=CR[Math.floor(H(1,1)*CR.length)], two=m>=3&&H(1,2)<0.5?CR[Math.floor(H(1,3)*CR.length)]:crop, nl=Math.floor(m/2); o.crop=crop; o.row=[]; let r=0;
      for(let q0=o0+1.05+0.75;;q0+=1.95){ const k=span27(f,sg,q0), U=6.4/k; let any=0; for(let e=-(m===1?0:nl);e<(m===1?1:m-nl);e++){ const s=sg+(e<0?-1:1)*(0.75+3.2)/k+(e<0?(e+1)*U:e*U); if(s-3.1/k<a+0.55||s+3.1/k>b-0.55) continue; const dd=Math.min(dAt(s-3/k),dAt(s+3/k)); if(q0+0.75>dd-0.75) continue; const v=pos27(f,s,q0), ry=face27(v); if(!dry(v[0],v[1])||!fit(v[0],v[1],ry,3.05,0.74,0.12)) continue; set('bed',v[0],v[1],ry,{fd:1,crop:e<0?crop:two}); any++; r++; }
        if(!any||q0>26) break; const v=pos27(f,sg,q0); o.row.push([X+v[0],Z+v[1],Math.atan2(v[2],v[3])]); }
      if(!r) return o; const e=P(sg,Math.min(dAt(sg)-1.0,o0+1.05+o.row.length*1.95+0.2)); if(H(2,2)<0.6) set('scarecrow',e[0],e[1],o.ry+(H(2,3)-0.5)*0.8,null,{pr:0.2}); }
    else if(kind==='orch'){ o.row=[]; for(let j=0,q0=o0+2.1;q0<26;q0+=4.5,j++){ const k=span27(f,mid,q0), st=4.7/k, nt=Math.floor((w-3.4/k)/st); let any=0; for(let i=0;i<=nt;i++){ const s=mid+(i-nt/2)*st+(j%2?st*0.22:-st*0.22)*(nt?1:0)+(H(i,j)-0.5)*0.8, oo=q0+(H(i+5,j)-0.5)*0.7; if(!inside(s,oo,1.45)) continue; const v=pos27(f,s,oo); if(!dry(v[0],v[1])||!fit(v[0],v[1],0,1.1,1.1,0.5)) continue; set('tree',v[0],v[1],H(i,j+9)*6.28,{k:Math.floor(H(i+2,j)*9),f:Math.floor(H(3,3)*3),s:r2(0.95+H(i,j+4)*0.35)},{pr:0.3}); o.row.push([X+v[0]+1.0,Z+v[1],-Math.PI/2]); any++; } if(!any&&q0>dm) break; } }
    else if(kind==='green'){ o.row=[]; const nl=Math.max(1,Math.min(4,Math.floor((dm-o0-2.2)/2.3))), nc=w>14?2:1; for(let j=0;j<nl;j++) for(let i=0;i<nc;i++){ const q0=o0+1.9+j*2.3, k=span27(f,mid,q0), s=mid+(nc>1?(i?1:-1)*3.4/k:0); if(q0+0.8>dAt(s)) continue; const v=pos27(f,s,q0), ry=face27(v); if(!fit(v[0],v[1],ry,2.75,0.4,0.5)) continue; set('dryline',v[0],v[1],ry,{k:Math.floor(H(i,j)*97)},{hx:0.09,hz:0.09}); const e=pos27(f,s+0.6/k,q0-0.75); o.row.push([X+e[0],Z+e[1],Math.atan2(v[4],v[5])]); }
      for(const s of [a+1.7,b-1.7]){ const v=pos27(f,s,Math.min(dAt(s)-1.7,o0+4)); if(fit(v[0],v[1],0,1.1,1.1,0.4)) set('tree',v[0],v[1],H(7,7)*6,{k:Math.floor(H(5,5)*9),f:Math.floor(H(5,6)*3),s:1.1},{pr:0.3}); } const v=pos27(f,a+3.6,o0+0.4); if(w>10&&fit(v[0],v[1],face27(v),1,0.4,0.2)) set('bench',v[0],v[1],face27(v)); }
    else { hayN++; for(let j=0,q0=o0+2.3;q0<26;q0+=4.8,j++) for(let i=0,k=span27(f,mid,q0),nt=Math.floor((w-3.6/k)/(5.4/k));i<=nt;i++){ const s=mid+(i-nt/2)*5.4/k+(H(i,j)-0.5)*1.4, oo=q0+(H(i+4,j)-0.5)*1.2; if(!inside(s,oo,1.3)||Math.abs(s-sg)<1.4&&oo<o0+3) continue; const v=pos27(f,s,oo); if(!dry(v[0],v[1])||!fit(v[0],v[1],0,0.9,0.9,0.8)) continue; const cart=i===0&&j===0&&w>13; set(cart?'cart':'hay',v[0],v[1],H(i,j+3)*3,null,cart?{hx:1.2,hz:0.7}:{pr:0.6}); } }
    l[kind==='field'?'fields':kind].push(o); l.all.push(o); return o; }
  // a stretch of open frontage cut into parcels, each as wide as so many rows of crops
  function lay(f,D,a,b){ const len=b-a; if(len<6.6) return;
    // (where the open land grows much deeper of a sudden, two stretches)
    let at=-1, jump=3.4; for(let i=a+8;i<=b-8;i++){ const j=Math.abs(D[i]-D[i-1]); if(j>jump){ jump=j; at=i; } } if(at>0){ lay(f,D,a,at-1); lay(f,D,at,b); return; }
    const d=back(D,a,b), dm=Math.max(4,(d[0]+d[1])/2), U=6.4/span27(f,(a+b)/2,(0.9+dm)/2), most=dm>15?4:3; let np=1, m=0; for(;np<60;np++){ m=Math.floor((len-3.4*np)/U); if(m<=most*np) break; } m=Math.max(0,m);
    const N=Array.from({length:np},(_,i)=>Math.floor(m*(i+1)/np)-Math.floor(m*i/np)), slack=(len-3.4*np-m*U)/np; let s=a, last=-1;
    for(let i=0;i<np;i++){ const e=i===np-1?b:s+3.4+N[i]*U+slack, g=back(D,s,e); if(e-s<6||Math.min(g[0],g[1])<4.3||(g[0]+g[1])/2<5){ last=-1; s=e; continue; } const o=plot(f,s,e,g,last,ORDER[turn++%ORDER.length],N[i]); last=o&&o.k!=='green'?g[1]:-1; s=e; } }
  for(const f of sides27(c,p)){ if(lim&&f.k==='path') continue; yield; const n1=Math.floor(f.L), D=new Float32Array(n1+1); for(let s=0;s<=n1;s++) D[s]=dep(f,s);
    for(let i=0;i<=n1;){ if(D[i]<4.8){ i++; continue; } let j=i; while(j<n1&&D[j+1]>=4.8) j++; lay(f,D,i,j); i=j+1; } }
}
// what is left after that, wherever a square of seven metres is still bare: a tree or two, a hay cock, a bed of the garden kind. piece: the yards' own
function* fill27(c,G,piece){ const p=plots23(c), n=p.n, L=p.L, F=map27(c,p); for(const g of G.values()) for(const b of g) mark27(p,F,b,0.4); for(const o of c.decor) mark27(p,F,box23(o.x-c.x,o.z-c.z,0,0.3,0.3),o.k==='tree'?1.2:0.2); for(const o of c.foot) mark27(p,F,box23(o.x-c.x,o.z-c.z,o.rot||0,o.hx,o.hz),0.3);
  const S=new Uint8Array(n*n), K=6; for(let j=0;j<n;j++){ if((j&63)===63) yield; for(let i=0;i<n;i++){ const k=j*n+i; S[k]=F[k]?Math.min(200,1+Math.min(i?S[k-1]:0,j?S[k-n]:0,i&&j?S[k-n-1]:0)):0; if(S[k]<K) continue;
    const x=i-L-(K-1)/2, z=j-L-(K-1)/2, v=hash2(Math.round(x*3),Math.round(z*3),2711), w=hash2(Math.round(x*3),Math.round(z*3),2712), a=w*6.28; let ok=false;
    if(v<0.3) ok=piece('bed',x,z,Math.round(w*4)*Math.PI/2+0.06,3.1,0.8,{k:Math.floor(w*4)}); if(!ok&&v<0.45) ok=piece('hay',x,z,a,0.7,0.7,{},{pr:0.6}); if(!ok){ ok=piece('tree',x-1.2,z-0.8,a,1.2,1.2,{k:Math.floor(w*9),f:Math.floor(v*30)%3,s:r2(1+w*0.35)},{pr:0.3}); if(w<0.5) piece('bench',x+1.3,z+1.0,a,1,0.35,{}); }
    for(let y=0;y<K;y++) for(let u=0;u<K;u++){ F[(j-y)*n+i-u]=0; S[(j-y)*n+i-u]=0; } } } }
// is this place trodden bare?
function tread27(c,x,z){ const l=c.l27, p=c._p23; if(!l||!p) return false; const i=Math.round(x-c.x)+p.L, j=Math.round(z-c.z)+p.L; return i>=0&&j>=0&&i<p.n&&j<p.n&&l.T[j*p.n+i]===1; }
