
// ================= the land inside a town's walls (edits188, world version 27) =================
// (the owner, 29 December: "I want you to make sure that things are spaced out well in the kingdoms and that there's extra land, if there is extra land, between the
// walls and the houses, that land gets used as farmland or training grounds for troops, or whatever else you can think of, maybe stables, so that there's not horses
// running around the kingdoms randomly.") A town's training ground, its stable and the paddock beside it are part of its plan, set down before its homes. What its
// homes leave free is parcelled out anew each time the town is laid out: along every street, the outermost first, as deep as the land is open there, side by side with
// one fence between two of them: fields of the garden beds' own crops in rows of earth, orchards, a drying green, hay meadows. All of it is worked out again from the
// town; nothing is saved. c.l27: {drill, stable, pad, fields, orch, green, hay, all, T}, places in the world's own measure.
const WALL27=5.0;   // how near the middle line of a town's wall a fence may come: a siege ladder's rope comes down 3.9 m inside it, and people pass there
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
  p.l27.yard=take([[35,13.5],[33,12.5],[31,11.5],[29,11],[27.5,10.5],[26,10]]); if(!p.l27.yard&&(p.l27.yard=take([[20,20],[19,19.5],[18,19],[17.6,18]]))) p.l27.yard.deep=1; }   // (where no street has so long a side free: the paddock behind the stable, not beside it)

// how much ground a piece takes (half sizes)
const HALF27={bed:[3.1,0.8],shed:[1.7,1.4],tree:[1.2,1.2],stable:[7.2,2.7],mill:[2.6,2.6],stand:[6.3,2.2],tent:[2.3,2.3],cart:[1.5,0.9],statue:[1.6,1.6],trough:[1.1,0.4],well:[1.3,1.3],yew:[1.8,1.8],maypole:[3,3],lych:[1.6,1.2],tomb:[1.3,0.7],quintain:[1.2,1.2],dryline:[2.75,0.4]};
// ---- all of it, once the homes stand. col: what one runs into; G: the boxes of what stands (the yards' own pieces); lim: no further from the middle than this ----
function* land27(c,col,G,lim){
  const p=plots23(c), n=p.n, F=map27(c,p), first=!c.l27||c.l27.at!==c.houses, l=first?(c.l27={fields:[],orch:[],green:[],hay:[],all:[],drill:null,stable:null,pad:null,T:new Uint8Array(n*n),P:new Uint8Array(n*n),at:c.houses}):c.l27, q=mulberry((c.seed^0x27f1^(lim?1:0))>>>0), big=c.kind!=='town'&&c.kind!=='village', X=c.x, Z=c.z;
  for(const L of G.values()) for(const b of L) mark27(p,F,b,0.7);
  for(const o of l.all) for(const b of o.bx) mark27(p,F,box23(b[0]-X,b[1]-Z,b[2],b[3],b[4]),0.45);
  for(const h of c.houses) mark27(p,F,box23(h.x-X,h.z-Z,h.ry,h.w/2,h.d/2),1.7);
  for(const o of c.foot) if(!o.land) mark27(p,F,box23(o.x-X,o.z-Z,o.rot||0,o.hx,o.hz),0.6);
  for(const o of c.outsk){ const a=o.L?[o.L/2,0.2]:HALF27[o.t]||[0.8,0.8]; mark27(p,F,box23(o.x-X,o.z-Z,o.ry||0,a[0],a[1]),0.8); }
  for(const o of c.decor) mark27(p,F,box23(o.x-X,o.z-Z,0,0.3,0.3),o.k==='tree'?1.2:0.3);
  for(const s of LTW) if(Math.hypot(s.x-X,s.z-Z)<c.R+20) mark27(p,F,box23(s.x-X,s.z-Z,0,TIERS[s.tier].col,TIERS[s.tier].col),1.5);
  for(const s of structsNear(X,Z,c.R+4)) if(s.type!=='tower'&&s!==c.t){ const r=footR(s.type)||1.5; mark27(p,F,box23(s.x-X,s.z-Z,0,r,r),1.2); }
  yield;
  const gy=(x,z)=>groundAt(X+x,Z+z), dry=(x,z)=>gy(x,z)>0.8, flat=(x,z,r)=>!c.hl25||flat25(X+x,Z+z,0,r,r);   // (flat: on a hillside, near level ground for what stands flat)
  const set=(t,x,z,ry,extra,solid)=>{ const o=Object.assign({t,x:r2(X+x),z:r2(Z+z),ry:r2(ry),cx:r2(X+x),cz:r2(Z+z)},extra||{}); c.outsk.push(o); if(solid){ const w={x:X+x,z:Z+z,house:true}; if(solid.pr) Object.assign(w,{post:true,pr:solid.pr}); else Object.assign(w,{rot:ry,hx:solid.hx,hz:solid.hz}); if(solid.hi) w.hi=gy(x,z)+solid.hi; col(w); } return o; };
  // a run of fence through a line of places ([x,z] each)
  const rail=L=>{ for(let i=1;i<L.length;i++){ const [ax,az]=L[i-1], [bx,bz]=L[i], dx=bx-ax, dz=bz-az, d=Math.hypot(dx,dz); if(d<0.5||sd23(p,(ax+bx)/2,(az+bz)/2)<0.12) continue; set('fence',(ax+bx)/2,(az+bz)/2,Math.atan2(-dz,dx),{L:r2(d+0.04)},{hx:d/2,hz:0.2,hi:1.05}); } };
  const cutUp=(at,len)=>{ const m=Math.max(1,Math.round(len/3.1)), L=[at(0)], go=(s,e,k)=>{ const a=at(s), b=at(e), t=(s+e)/2, q=at(t), x=(a[0]+b[0])/2, z=(a[1]+b[1])/2; if(k<2&&(Math.hypot(q[0]-x,q[1]-z)>0.12||sd23(p,x,z)<0.35||Math.hypot(b[0]-a[0],b[1]-a[1])>1.6&&Math.abs(gy(b[0],b[1])-gy(a[0],a[1]))>0.7)){ go(s,t,k+1); go(t,e,k+1); } else L.push(b); }; for(let i=0;i<m;i++) go(i/m,(i+1)/m,0); return L; };   // (a sharp bend, or a steep bank, in shorter pieces)
  const tread=b=>mark27(p,l.T,b,0,1), own=b=>mark27(p,l.T,b,0,2);
  // ---- what the plan holds ----
  if(first&&p.l27){ const W=b=>(u,v)=>{ const cs=Math.cos(b.ry), sn=Math.sin(b.ry); return [b.x+u*cs+v*sn,b.z-u*sn+v*cs]; }, rec=(k,b,go,gi)=>{ const o={k,x:X+b.x,z:Z+b.z,ry:b.ry,hx:b.hx,hz:b.hz,bx:[[X+b.x,Z+b.z,b.ry,b.hx,b.hz]],go:[X+go[0],Z+go[1]],gi:[X+gi[0],Z+gi[1]]}; l.all.push(o); own(b); mark27(p,l.P,b,0,l.all.length); mark27(p,F,b,0.9); keep23(G,box23(b.x,b.z,b.ry,b.hx+0.2,b.hz+0.2)); return o; };
    // a fence round a rectangle, open for w metres about u on one of its sides (0 the street's, 1 its left, end on)
    const round=(b,sd,u,w)=>{ const P=W(b), a=b.hx-0.1, e=b.hz-0.1, line=(x0,z0,x1,z1)=>rail(cutUp(t=>P(lerp(x0,x1,t),lerp(z0,z1,t)),Math.hypot(x1-x0,z1-z0)));
      if(sd===0){ line(-a,e,u-w/2,e); line(u+w/2,e,a,e); } else line(-a,e,a,e); line(a,e,a,-e); line(a,-e,-a,-e); if(sd===1){ line(-a,-e,-a,u-w/2); line(-a,u+w/2,-a,e); } else line(-a,-e,-a,e); };
    const D=p.l27.drill; if(D){ const P=W(D), hx=D.hx, hz=D.hz, gx=hx-2.3, go=P(gx,hz+0.9), gi=P(gx,hz-1.5), at=(t,u,v,ry,ex,so)=>{ const k=P(u,v); return set(t,k[0],k[1],D.ry+ry,ex,so); }; round(D,0,gx,2.6); const o=l.drill=rec('drill',D,go,gi); tread(box23(D.x,D.z,D.ry,hx-0.5,hz-0.5)); tread(box23(...P(gx,hz+0.4),D.ry,1.2,1));
      // butts at the left end, shot at from the right; the pells stand along the back, behind the archers' ground
      const lanes=hz>5.6?[-0.3,2.0,hz-2.1]:[0.6,hz-1.9], sx=Math.min(hx-4.2,-hx+17.5); o.st=[]; for(const v of lanes) at('butt',-hx+1.6,v,-Math.PI/2,null,{pr:0.6});
      const np=Math.max(3,Math.min(5,Math.floor((2*hx-6)/3.1))); for(let i=0;i<np;i++){ const u=-hx+3.4+i*3.1; at('dummy',u,-hz+1.7,(hash2(i,Math.round(D.x),27)-0.5)*0.3,null,{pr:0.3}); }
      at('rack',hx-1.0,-hz+3.0,-Math.PI/2,null,{hx:1,hz:0.3}); at('banner',hx-0.9,hz-2.6,0,null,{pr:0.1}); at('trough',hx-3.4,-hz+1.0,0,null,{hx:1,hz:0.35}); if(hx>10) at('bench',hx-6.6,-hz+0.9,0,null);
      // where they stand, and which way they look: at the pells with a blade, at the line with a bow
      const st=(u,v,a,k)=>{ const e=P(u,v); o.st.push({x:X+e[0],z:Z+e[1],face:D.ry+a,k}); }; const cut=i=>st(-hx+3.4+i*3.1+0.1,-hz+1.7+1.12,Math.PI,'cut'), bow=i=>st(sx,lanes[lanes.length-1-i],-Math.PI/2,'bow'); cut(1); bow(0); cut(0); cut(2); bow(1); if(np>3) cut(3); }
    const Y=p.l27.yard; if(Y){ const P=W(Y), hx=Y.hx, hz=Y.hz, deep=Y.deep, w=deep?2*hx:14.9, su=deep?hx-7.35:-hx+w/2, sv=deep?hz-7.4:-hz+3.0, ug=deep?-hx+(2*hx-14.7)/2:0, zp=deep?hz-5.3:0, SB=P(deep?0:su,zp), S=box23(SB[0],SB[1],Y.ry,w/2,deep?5.3:hz);
      const pw=deep?2*hx:2*hx-w-0.3, ph=deep?hz-5.45:hz, pc=deep?P(0,-hz+ph):P(hx-pw/2,0), D2=box23(pc[0],pc[1],Y.ry,pw/2,ph), Q=W(D2), zg=Math.min(hz-2.3,hz*0.35), sp=P(su,sv);
      l.stable=rec('stable',S,P(su,hz+0.8),P(su,hz-1.5)); l.pad=deep?rec('pad',D2,Q(ug,ph+1.1),Q(ug,ph-1.3)):rec('pad',D2,Q(-pw/2-1.1,zg),Q(-pw/2+1.3,zg)); if(deep) round(D2,0,ug,2.0); else round(D2,1,zg,2.0); set('stable',sp[0],sp[1],Y.ry,null,{hx:7.2,hz:2.7});
      const five=v=>[0,1,2,3,4].map(i=>{ const k=P(su-5.6+i*2.8,v); return {x:X+k[0],z:Z+k[1]}; }); l.stable.bay=five(sv-0.1); l.stable.front=five(sv+4.0); l.stable.way=deep?[P(ug,sv+4.0)].map(k=>({x:X+k[0],z:Z+k[1]})):[];
      const at=(t,k,ry,ex,so)=>set(t,k[0],k[1],Y.ry+ry,ex,so); at('trough',Q(pw/2-1.3,-ph+2.2),Math.PI/2,null,{hx:1,hz:0.35}); at('hay',Q(pw/2-1.6,ph-1.7),0,null,{pr:0.6}); if(!deep&&hz>5.4) at('cart',P(-hx+2.0,hz-2.0),Math.PI/2+0.2,null,{hx:1.2,hz:0.7}); at('sacks',deep?P(hx-1.4,hz-1.0):P(hx-pw-2.2,hz-1.1),0.1); l.pad.tr=Q(pw/2-1.3,-ph+2.2).map((v,i)=>v+(i?Z:X));
      tread(box23(S.x,S.z,Y.ry,w/2-0.2,S.hz)); for(const [u,v,r] of deep?[[ug,ph-0.8,2.4],[pw/2-2.2,-ph+2.2,1.9]]:[[-pw/2+0.8,zg,2.6],[pw/2-2.2,-ph+2.2,1.9]]) tread(box23(...Q(u,v),Y.ry,r,r*0.9)); }
    yield; }
  // ---- the rest, a street's side at a time ----
  const dep=(f,s)=>{ let o=1.4, far=25; if(f.hw){ const k=pos27(f,s,0.8); if(sd23(p,k[0],k[1])<0.4) return 0; const a=pos27(f,Math.max(0,s-1.5),0), b=pos27(f,Math.min(f.L,s+1.5),0), t=-((b[4]-a[4])*k[2]+(b[5]-a[5])*k[3])/3; if(t>0.02) far=Math.min(far,0.62/t-f.hw); } for(;o<far;o+=0.9){ const k=pos27(f,s,o); if((lim&&Math.hypot(k[0],k[1])>lim)||!open27(p,F,k[0],k[1])||sd23(p,k[0],k[1])<0.55) break; } return o-0.9; };
  // the straight back line with the most land before it that stays on open ground: the edge of the lower hull over the middle
  const back=(D,a,b)=>{ const H=[]; for(let i=Math.floor(a);i<=Math.ceil(b)&&i<D.length;i++){ const y=D[i]; while(H.length>1){ const [x1,y1]=H[H.length-2], [x2,y2]=H[H.length-1]; if((y2-y1)*(i-x1)>=(y-y1)*(x2-x1)) H.pop(); else break; } H.push([i,y]); } const m=(a+b)/2; let k=1; while(k<H.length-1&&H[k][0]<m) k++; if(H.length<2) return [H[0][1],H[0][1]]; const [x0,y0]=H[k-1], [x1,y1]=H[k], g=(y1-y0)/(x1-x0); return [y0+(a-x0)*g,y0+(b-x0)*g]; };
  const ORDER=c.K.wallH?['field','orch','field','green','field','hay','field','field','orch','field','hay','field','orch']:['field','field','orch','green','field','hay','field','orch']; let turn=0, hayN=0;
  const KG=['cabbage','carrot','onion','beans','tomato','cabbage','flax','pumpkin','onion','carrot'];
  const CR=['wheat','cabbage','wheat','carrot','flax','pumpkin','wheat','beans','corn','cabbage'];
  function plot(f,a,b,d,L0,want,m){ // a: from, b: to (along the street), d: how deep at each, L0: the depth of the fence that stands at a already, m: how many rows of crops lie end to end
    const w=b-a, dm=(d[0]+d[1])/2, mid=(a+b)/2, o0=0.9, dAt=s=>d[0]+(d[1]-d[0])*(s-a)/w, P=(s,o)=>{ const k=pos27(f,s,o); return [k[0],k[1]]; }, mid0=P(mid,(o0+dm)/2);
    let lo=1e9, hi=-1e9; for(const u of [0.05,0.5,0.95]) for(const v of [0.1,0.5,0.95]){ const s=a+w*u, k=pos27(f,s,o0+(dAt(s)-o0)*v), y=gy(k[0],k[1]); lo=Math.min(lo,y); hi=Math.max(hi,y); } if(lo<0.8) return null;
    let kind=want; const lawn=l.green.length<(big?3:1)&&dm>=5.5&&w>=8&&hi-lo<=1.2&&f.k!=='croft'; if(kind==='green'&&!lawn) kind='field'; if(lawn&&!l.green.length&&l.all.length>=4&&dm<13) kind='green'; if(kind==='field'&&hi-lo>0.2*Math.max(9,Math.hypot(w,dm))) kind=turn%2?'orch':'hay'; if(kind==='hay'&&dm<6.5) kind='field'; 
    const own=[], H=(i,j)=>hash2(Math.round((X+mid0[0])*3)+i*7,Math.round((Z+mid0[1])*3)+j*11,2701), fit=(x,z,ry,hx,hz,m)=>{ const bx=box23(x,z,ry,hx,hz); if(own.some(e=>SAT23(e,bx,m))) return false; own.push(bx); return true; };
    // its outline; a row of crops keeps a foot clear of it
    const E=[], ne=Math.max(2,Math.ceil(w/3)); for(let i=0;i<=ne;i++) E.push(P(a+w*i/ne,o0)); for(let i=0;i<=ne;i++){ const s=b-w*i/ne; E.push(P(s,dAt(s))); }
    const within=(x,z)=>{ let q=false; for(let i=0,j=E.length-1;i<E.length;j=i++){ const [x0,z0]=E[i], [x1,z1]=E[j]; if((z0>z)!==(z1>z)&&x<(x1-x0)*(z-z0)/(z1-z0)+x0) q=!q; } return q; }, clearOf=(x,z,ry,hx,hz)=>{ const cs=Math.cos(ry), sn=Math.sin(ry); for(const u of [-1,-0.33,0.33,1]) for(const v of [-1,1]) if(!within(x+u*hx*cs+v*hz*sn,z-u*hx*sn+v*hz*cs)) return false; return !E.some(e=>{ const dx=e[0]-x, dz=e[1]-z; return Math.abs(dx*cs-dz*sn)<hx&&Math.abs(dx*sn+dz*cs)<hz; }); };
    const croft=f.k==='croft', gate=()=>{ const U=6.4/span27(f,mid,(o0+dm)/2), nl=Math.floor(m/2); return m===1?(croft?mid:a+1.0+0.75):a+(w-(m*U+1.5))/2+nl*U+0.75; };
    const put=(L,s,q0,k,turn,cr)=>{ for(const e of [0,0.35,-0.35,0.75,-0.75]){ const v=pos27(f,s+e/k,q0), ry=face27(v)+(turn?Math.PI/2:0); if(!clearOf(v[0],v[1],ry,3.3,turn?0.85:1.0)||!dry(v[0],v[1])||!fit(v[0],v[1],ry,3.05,0.74,0.12)) continue; L.push([v[0],v[1],ry,cr]); return true; } return false; };
    const rows=sg=>{ const L=[], R=[]; let qe=0; const crop=CR[Math.floor(H(1,1)*CR.length)], two=m>=3&&H(1,2)<0.5?CR[Math.floor(H(1,3)*CR.length)]:crop, nl=Math.floor(m/2);
      for(let q0=o0+1.05+0.75;;q0+=1.95){ const k=span27(f,sg,q0), U=6.4/k; let any=0; for(let e=-(m===1?0:nl);e<(m===1?1:m-nl);e++){ const s=croft&&m===1?mid:sg+(e<0?-1:1)*(0.75+3.2)/k+(e<0?(e+1)*U:e*U); if(croft&&dm>10.5&&q0+0.75>Math.min(dAt(s-3/k),dAt(s+3/k))-4.6) continue; if(put(L,s,q0,k,0,croft?KG[Math.floor(H(R.length,31)*KG.length)]:e<0?crop:two)) any++; }
        if(!any||q0>26){ qe=q0-0.75; break; } const v=pos27(f,sg,q0); R.push([X+v[0],Z+v[1],Math.atan2(v[2],v[3])]); }
      // (what narrows to a point behind them: rows the other way)
      if(!croft){ const qm=qe+3.4, k=span27(f,mid,qm), nr=Math.floor((w*k-1.7)/1.95); for(let i=0;i<nr;i++) put(L,mid+(i-(nr-1)/2)*1.95/k,qm,k,1,two); } return {L,R,crop}; };
    const turned=()=>{ const L=[], R=[], crop=CR[Math.floor(H(1,1)*CR.length)], two=w>16&&H(1,2)<0.5?CR[Math.floor(H(1,3)*CR.length)]:crop; let q0=o0+3.9; for(let j=0;j<4;j++,q0+=7.6){ const k=span27(f,mid,q0), nc=Math.floor((w*k-0.9)/1.95); let any=0; for(let i=0;i<nc;i++){ const s=mid+(i-(nc-1)/2)*1.95/k; if(croft&&dm>12&&q0+3.1>dAt(s)-3.9) continue; if(put(L,s,q0,k,1,croft?KG[Math.floor(H(L.length,31)*KG.length)]:i<nc/2?crop:two)){ any++; if(i<nc-1){ const v=pos27(f,s+0.975/k,q0+(H(i,j+40)-0.5)*3); R.push([X+v[0],Z+v[1],Math.atan2(v[4],v[5])]); } } } if(!any) break; } return {L,R,crop,turn:1}; };
    const even=Math.abs(d[0]-d[1])<0.5&&[a+1,mid,b-1].every(q=>Math.abs(span27(f,q,dm)-1)<0.02), of=croft?0.7:0, ns=even?1:Math.max(1,Math.ceil(w/2.8)), BX=[]; for(let i=0;i<ns;i++){ const s0=a+w*i/ns, s1=a+w*(i+1)/ns, sm=(s0+s1)/2, dd=dAt(sm), nd=even?1:Math.max(1,Math.round(dd/6)); for(let j=0;j<nd;j++){ const h=(dd-of)/nd, oo=of+h*(j+0.5), k=pos27(f,sm,oo); BX.push(box23(k[0],k[1],face27(k),(s1-s0)/2*span27(f,sm,oo)+0.05,h/2+0.02)); } }
    let R27=null; const TR=[]; if(kind==='field'){ const A=m?rows(gate()):{L:[],R:[]}, ka=own.splice(0), B=turned(); R27=B.L.length>A.L.length*(croft?0.99:1.15)&&B.R.length?B:A; if(R27===A){ own.length=0; own.push(...ka); } const A2=BX.reduce((q,e)=>q+4*e.hx*e.hz,0); if(croft&&dm>(R27.turn?12:10.5)) for(const u of w>11?[0.24,0.72]:[0.5]) for(const e of [0,0.16,-0.16]){ const s=a+w*(u+(H(4,1)-0.5)*0.12+e), v=pos27(f,s,dAt(s)-2.3); if(dry(v[0],v[1])&&fit(v[0],v[1],0,1.1,1.1,0.4)){ TR.push([v[0],v[1],u*9|0]); break; } }
      if(R27.L.length+TR.length*1.5<Math.max(1,Math.floor(A2/24-1))){ TR.length=0; R27=null; own.length=0; kind=dm>7&&!croft&&turn%2?'hay':'orch'; } }
    const sg=R27&&!R27.turn&&m?gate():mid, k0=pos27(f,mid,(o0+dm)/2), o={k:kind,x:X+k0[0],z:Z+k0[1],ry:face27(k0),hx:w/2*Math.min(span27(f,mid,o0),span27(f,mid,dm)),hz:(Math.min(d[0],d[1])-o0)/2,bx:[],street:f.k!=='path'&&f.k!=='croft',croft:f.k==='croft'}, g0=P(sg,-0.1), g1=P(sg,o0+1.3); o.go=[X+g0[0],Z+g0[1]]; o.gi=[X+g1[0],Z+g1[1]];
    // its fence: along the street with a way in, along its back and its right side; on its left only what the last one's did not reach
    const wd=kind==='field'?1.5:2.2, along=(s0,s1,oa,ob)=>{ if(s1-s0<0.4) return; rail(cutUp(t=>P(lerp(s0,s1,t),lerp(oa,ob,t)),(s1-s0)*span27(f,(s0+s1)/2,(oa+ob)/2))); }, across=(s,oa,ob)=>{ if(ob-oa<0.4) return; rail(cutUp(t=>P(s,lerp(oa,ob,t)),ob-oa)); };
    if(kind!=='green'){ along(a,sg-wd/2,o0,o0); along(sg+wd/2,b,o0,o0); along(a,b,d[0],d[1]); across(b,o0,d[1]); if(L0<d[0]-0.4) across(a,Math.max(o0,L0),d[0]); }
    // the ground is taken
    for(const bx of BX){ o.bx.push([X+bx.x,Z+bx.z,bx.ry,bx.hx,bx.hz]); keep23(G,bx); mark27(p,F,bx,0.45); mark27(p,l.T,bx,0,kind==='field'?1:2); mark27(p,l.P,bx,0,l.all.length+1); }
    const inside=(s,o,m)=>s>a+m&&s<b-m&&o>o0+m&&o<dAt(s)-m;
    if(kind==='field'){ o.crop=R27.crop; o.row=R27.R; for(const [x,z,ry,cr] of R27.L) set('bed',x,z,ry,{fd:1,crop:cr});
      if(o.croft){ for(const [x,z,i] of TR) set('tree',x,z,H(i,9)*6.28,{k:Math.floor(H(i,2)*9),f:Math.floor(H(i,3)*3),s:r2(0.9+H(4,4)*0.3)},{pr:0.3}); l.fields.push(o); l.all.push(o); return o; }
      const kt=span27(f,mid,o0+3.9), e=R27.turn?P(mid+(Math.floor((w*kt-0.9)/1.95)%2?0.975/kt:0),Math.min(dAt(mid)-1.0,o0+7.6)):P(sg,Math.min(dAt(sg)-1.0,o0+1.05+o.row.length*1.95-0.05)); if(H(2,2)<0.6) set('scarecrow',e[0],e[1],o.ry+(H(2,3)-0.5)*0.8,null,{pr:0.2}); }
    else if(kind==='orch'){ o.row=[]; for(let j=0,q0=o0+2.1;q0<26;q0+=4.5,j++){ const k=span27(f,mid,q0), st=4.7/k, nt=Math.floor((w-3.4/k)/st); let any=0; for(let i=0;i<=nt;i++){ const s=mid+(i-nt/2)*st+(j%2?st*0.22:-st*0.22)*(nt?1:0)+(H(i,j)-0.5)*0.8, oo=q0+(H(i+5,j)-0.5)*0.7; if(!inside(s,oo,1.45)) continue; const v=pos27(f,s,oo); if(!dry(v[0],v[1])||!fit(v[0],v[1],0,1.1,1.1,0.5)) continue; set('tree',v[0],v[1],H(i,j+9)*6.28,{k:Math.floor(H(i+2,j)*9),f:Math.floor(H(3,3)*3),s:r2(0.95+H(i,j+4)*0.35)},{pr:0.3}); o.row.push([X+v[0]+1.0,Z+v[1],-Math.PI/2]); any++; } if(!any&&q0>dm) break; } }
    else if(kind==='green'){ o.row=[]; const nl=Math.max(1,Math.min(4,Math.floor((dm-o0-2.2)/2.3))), nc=w>14?2:1; for(let j=0;j<nl;j++) for(let i=0;i<nc;i++){ const q0=o0+1.9+j*2.3, k=span27(f,mid,q0), s=mid+(nc>1?(i?1:-1)*3.4/k:0); if(q0+0.8>dAt(s)) continue; const v=pos27(f,s,q0), ry=face27(v); if(!fit(v[0],v[1],ry,2.75,0.4,0.5)) continue; set('dryline',v[0],v[1],ry,{k:Math.floor(H(i,j)*97)},{hx:0.09,hz:0.09}); const e=pos27(f,s+0.6/k,q0-0.75); o.row.push([X+e[0],Z+e[1],Math.atan2(v[4],v[5])]); }
      for(const s of [a+1.7,b-1.7]){ const v=pos27(f,s,Math.min(dAt(s)-1.7,o0+4)); if(fit(v[0],v[1],0,1.1,1.1,0.4)) set('tree',v[0],v[1],H(7,7)*6,{k:Math.floor(H(5,5)*9),f:Math.floor(H(5,6)*3),s:1.1},{pr:0.3}); } const v=pos27(f,a+3.6,o0+0.4); if(w>10&&flat(v[0],v[1],0.9)&&fit(v[0],v[1],face27(v),1,0.4,0.2)) set('bench',v[0],v[1],face27(v)); }
    else { hayN++; for(let j=0,q0=o0+2.3;q0<26;q0+=4.8,j++) for(let i=0,k=span27(f,mid,q0),nt=Math.floor((w-3.6/k)/(5.4/k));i<=nt;i++){ const s=mid+(i-nt/2)*5.4/k+(H(i,j)-0.5)*1.4, oo=q0+(H(i+4,j)-0.5)*1.2; if(!inside(s,oo,1.3)||Math.abs(s-sg)<1.4&&oo<o0+3) continue; const v=pos27(f,s,oo); const cart=i===0&&j===0&&w>13; if(!dry(v[0],v[1])||!flat(v[0],v[1],cart?0.8:0.35)||!fit(v[0],v[1],0,0.9,0.9,0.8)) continue; set(cart?'cart':'hay',v[0],v[1],H(i,j+3)*3,null,cart?{hx:1.2,hz:0.7}:{pr:0.6}); }
      if(!own.length){ const v=pos27(f,a+w*0.32,o0+(dm-o0)*0.55); if(dry(v[0],v[1])&&flat(v[0],v[1],0.35)&&fit(v[0],v[1],0,0.9,0.9,0)) set('hay',v[0],v[1],H(1,3)*3,null,{pr:0.6}); } }
    l[kind==='field'?'fields':kind].push(o); l.all.push(o); return o; }
  // a stretch of open frontage cut into parcels, each as wide as so many rows of crops
  function lay(f,D,a,b){ const len=b-a; if(len<6.6) return;
    // (where the open land grows much deeper of a sudden, two stretches)
    let at=-1, jump=3.4; for(let i=a+8;i<=b-8;i++){ const j=Math.abs(D[i]-D[i-1]); if(j>jump){ jump=j; at=i; } } if(at>0){ lay(f,D,a,at-1); lay(f,D,at,b); return; }
    const d=back(D,a,b), dm=Math.max(4,(d[0]+d[1])/2), U=6.4/span27(f,(a+b)/2,(0.9+dm)/2), most=dm>15?4:3; let np=1, m=0; for(;np<60;np++){ m=Math.floor((len-3.4*np)/U); if(m<=most*np) break; } m=Math.max(0,m);
    const N=Array.from({length:np},(_,i)=>Math.floor(m*(i+1)/np)-Math.floor(m*i/np)), slack=(len-3.4*np-m*U)/np; let s=a, last=-1;
    for(let i=0;i<np;i++){ const e=i===np-1?b:s+3.4+N[i]*U+slack, g=back(D,s,e); if(e-s<6||Math.min(g[0],g[1])<4.3||(g[0]+g[1])/2<5){ last=-1; s=e; continue; } if(g[0]>2.1*g[1]) g[0]=2.1*g[1]; if(g[1]>2.1*g[0]) g[1]=2.1*g[0]; if((e-s)*(g[0]+g[1])<92&&f.k!=='croft'){ last=-1; s=e; continue; } const o=plot(f,s,e,g,last,f.k==='croft'?'field':ORDER[turn++%ORDER.length],N[i]); last=o&&o.k!=='green'?g[1]:-1; s=e; } }
  const along27=f=>{ const n1=Math.floor(f.L), D=new Float32Array(n1+1); for(let s=0;s<=n1;s++) D[s]=dep(f,s); for(let i=0;i<=n1;){ if(D[i]<4.8){ i++; continue; } let j=i; while(j<n1&&D[j+1]>=4.8) j++; lay(f,D,i,j); i=j+1; } };
  for(const f of sides27(c,p)){ if(lim&&f.k==='path') continue; yield; along27(f); }
  // behind each home that has open ground there its croft, as wide as its plot
  let nh=0; if(first) for(const h of c.houses){ if(h.sp) continue; if((++nh&7)===0) yield; const cs=Math.cos(h.ry), sn=Math.sin(h.ry), w=h.w/2+2.1, lz=-h.d/2-1.15, at=u=>[h.x-X+u*cs+lz*sn,h.z-Z-u*sn+lz*cs]; along27(side27([at(-w),at(0),at(w)],0,-1,'croft')); }
}
// what is left after that, wherever a square of seven metres is still bare: a tree or two, a hay cock, a bed of the garden kind. piece: the yards' own
function* fill27(c,G,piece,lim){ const p=plots23(c), n=p.n, L=p.L, F=map27(c,p); for(const g of G.values()) for(const b of g) mark27(p,F,b,0.4); for(const o of c.decor) mark27(p,F,box23(o.x-c.x,o.z-c.z,0,0.3,0.3),o.k==='tree'?1.2:0.2); for(const o of c.foot) mark27(p,F,box23(o.x-c.x,o.z-c.z,o.rot||0,o.hx,o.hz),0.3); for(const o of c.outsk){ const a=o.L?[o.L/2,0.2]:HALF27[o.t]||[0.9,0.9]; mark27(p,F,box23(o.x-c.x,o.z-c.z,o.ry||0,a[0],a[1]),0.5); }
  const S=new Uint8Array(n*n), K=6; for(let j=0;j<n;j++){ if((j&63)===63) yield; for(let i=0;i<n;i++){ const k=j*n+i; S[k]=F[k]&&!(lim&&Math.hypot(i-L,j-L)>lim)?Math.min(200,1+Math.min(i?S[k-1]:0,j?S[k-n]:0,i&&j?S[k-n-1]:0)):0; if(S[k]<K) continue;
    const x=i-L-(K-1)/2, z=j-L-(K-1)/2, v=hash2(Math.round(x*3),Math.round(z*3),2711), w=hash2(Math.round(x*3),Math.round(z*3),2712), a=w*6.28; let ok=false;
    if(v<0.3) ok=piece('bed',x,z,Math.round(w*4)*Math.PI/2+0.06,3.1,0.8,{k:Math.floor(w*4)}); if(!ok&&v<0.45) ok=piece('hay',x,z,a,0.7,0.7,{},{pr:0.6}); if(!ok){ ok=piece('tree',x-1.2,z-0.8,a,1.2,1.2,{k:Math.floor(w*9),f:Math.floor(v*30)%3,s:r2(1+w*0.35)},{pr:0.3}); if(w<0.5) piece('bench',x+1.3,z+1.0,a,1,0.35,{}); }
    for(let y=0;y<K;y++) for(let u=0;u<K;u++){ F[(j-y)*n+i-u]=0; S[(j-y)*n+i-u]=0; } } } }
// what the ground there belongs to: 0 nothing of this, 1 earth trodden or turned, 2 the grass of an orchard, a green or a meadow
function lot27(c,x,z){ const l=c.l27, p=c._p23; if(!l||!p) return 0; const i=Math.round(x-c.x)+p.L, j=Math.round(z-c.z)+p.L; return i>=0&&j>=0&&i<p.n&&j<p.n?l.T[j*p.n+i]:0; }
const tread27=(c,x,z)=>lot27(c,x,z)===1;
// the plan's own two grounds, before a home is set down: neither a wing nor an outside stair nor anything of a yard comes to stand on them
function foot27(c){ const k=plots23(c).l27; if(k) for(const b of [k.drill,k.yard]) if(b) c.foot.push({x:c.x+b.x,z:c.z+b.z,rot:b.ry,hx:b.hx,hz:b.hz,land:true}); }

// how large the plot of a new home is: along the street, deep, and whether a long house stands there (its ridge along the street)
function plot27(zone,vil,r){ const q=r(), a=r(), b=r(); if(zone==='inner') return q<0.24?[r2(13+a*2),r2(9+b*0.8),1]:[r2(10.4+a*2.2),r2(9.6+b*1.4),0]; if(vil) return q<0.32?[r2(10.6+a*2),r2(7+b*0.6),1]:[r2(7.2+a*1.8),r2(7.6+b*1.2),0]; return q<0.27?[r2(11.2+a*2),r2(7.2+b),1]:[r2(7.6+a*2.1),r2(8.6+b*1.6),0]; }

// ---- a strip of a field: the garden beds' plants, picked as they are, on a low bank of earth that lies on the land however that slopes ----
const FAR27=118;
function fd27(b){ const g=(u,v)=>groundAt(b.x+u*b.cs+v*b.sn,b.z-u*b.sn+v*b.cs); b.fd=1; b.ax=(g(3,0)-g(-3,0))/6; b.az=(g(0,0.8)-g(0,-0.8))/1.6; b.y=(g(3,0)+g(-3,0)+2*g(0,0))/4; }
// how high its raked earth stands over the land: the beds' own ridges, falling away to nothing round the edge
const earth27=(K,x,z)=>{ const q=Math.max((Math.abs(x)-2.88)/0.22,(Math.abs(z)-0.55)/0.24), e=bedRidge(K,x,z)-0.1; return q<=0?e:q>=1?-0.025:lerp(e,-0.025,q*q*(3-2*q)); };
// as it is seen from afar, in the town's own mesh: a low bank, its top flat; near you the raked earth covers it
const bank27=()=>yg('bank27',()=>{ const W=wallShape(), y=0.05, a=[2.84,0.5], b=[3.08,0.72], T=[[-a[0],y,a[1]],[a[0],y,a[1]],[a[0],y,-a[1]],[-a[0],y,-a[1]]], F=[[-b[0],-0.07,b[1]],[b[0],-0.07,b[1]],[b[0],-0.07,-b[1]],[-b[0],-0.07,-b[1]]], N=[[0,0.87,0.49],[0.87,0.49,0],[0,0.87,-0.49],[-0.87,0.49,0]]; W.face(T,[0,1,0]); for(let i=0;i<4;i++){ const j=(i+1)%4; W.face([F[i],F[j],T[j],T[i]],N[i]); } return W.geo('bank27'); });
function strip27(o,B,put){ const b={x:o.x,z:o.z,cs:Math.cos(o.ry||0),sn:Math.sin(o.ry||0)}; fd27(b); const p0=PSURF; PSURF=0; put(M4().multiplyMatrices(B,new THREE.Matrix4().set(1,0,0,0, b.ax,1,b.az,b.y-groundAt(o.x,o.z), 0,0,1,0, 0,0,0,1)),bank27(),0,0,0,0,1,1,1,'#4a3827'); PSURF=p0; }
// its earth near you, in the land's own soil: ridges, crumbs and clods, every point set on the ground under it
function soil27(b,P,C,I){ const K=CROPS[b.crop], NX=24, NZ=13, o=P.length/3, c=new THREE.Color(), A=new THREE.Color('#4b3828'), D=new THREE.Color('#6e553f'), h=(i,j)=>hash2(Math.round(b.x*7)+i*3,Math.round(b.z*7)+j*5,182), at=(lx,lz,y,k)=>{ const x=b.x+lx*b.cs+lz*b.sn, z=b.z-lx*b.sn+lz*b.cs; P.push(x,groundAt(x,z)+y,z); c.copy(A).lerp(D,clamp(k,0,1)); C.push(c.r,c.g,c.b); };
  for(let j=0;j<=NZ;j++) for(let i=0;i<=NX;i++){ const e=i===0||i===NX||j===0||j===NZ, lx=(i/NX*2-1)*3.1+(e?0:(h(i,j)-0.5)*0.12), lz=(j/NZ*2-1)*0.79+(e?0:(h(i+90,j)-0.5)*0.05), y=earth27(K,lx,lz); at(lx,lz,y+(e?0:(h(i,j+60)-0.5)*0.026),(y-0.066)*13+(h(i+30,j+30)-0.5)*0.6+0.12); }
  for(let j=0;j<NZ;j++) for(let i=0;i<NX;i++){ const a=o+j*(NX+1)+i; I.push(a,a+NX+1,a+1,a+1,a+NX+1,a+NX+2); }
  for(let q=0;q<16;q++){ const n=P.length/3, lx=(h(q,200)*2-1)*2.9, lz=(h(q,201)*2-1)*0.66, r=0.014+0.024*h(q,202)*h(q,203), y=earth27(K,lx,lz), t=h(q,204)*6.283, k=0.2+h(q,205)*0.6; for(let i=0;i<5;i++) at(lx+Math.cos(t+i*1.257)*r*(0.8+0.5*h(q,i+210)),lz+Math.sin(t+i*1.257)*r*(0.8+0.5*h(q,i+220)),y-0.006,k); at(lx,lz,y+r*0.75,k+0.15); for(let i=0;i<5;i++) I.push(n+i,n+5,n+(i+1)%5); } }
// a whole strip from thirty metres on: one plant in so many, as much broader, so that it has the look of the strip nearer by at a third of its cost. [one in, how much broader]
const THIN27={cabbage:[2,1.4],carrot:[2,1.55],onion:[3,1.8],pumpkin:[1,1],corn:[3,1.75],tomato:[3,1.65],beans:[2,1.4],wheat:[4,2],flax:[4,2]};
// how a strip d (squared) metres off is drawn: true, plant by plant, by whoever asks; else here, all of it as one shape; or not at all
function far27(b,d,W,D){ if(d<W[4]) D.S.add(b); if(d<W[1]||BEDT.m[b.k]&&d<900) return true; if(d<W[3]){ bedWx(b); bedPut(bedBatch(b.crop,d<W[2]?2:3,3),b.W,0,b.WC,0,1); } return false; }

// ---- the drying green: two posts, a line between them, the wash on it ----
const YD27={post:()=>yWood('dry27',S=>{ yRod(S,[[0,-0.35,0],[0.008,0.9,0.004],[0,2.02,0]],[0.058,0.053,0.046],8,21,{k:[1,0.92]}); S.stick([0,1.9,-0.2],[0,1.9,0.2],0.05,0.055,33); }),
  line:()=>yg('dryl27',()=>yWeld(armAlong(yFill(-2.6,2.6,10,x=>[x,1.93-0.16*(1-(x/2.6)**2),0]),()=>armOval(4,0.007),[0,1,0]),'dryl27',true)),
  cloth:k=>ySheet('dryc27'+k,()=>{ const [w,d,n]=[[1.3,1.18,12],[0.62,0.72,7],[0.95,0.95,9],[1.5,0.8,12]][k]; return yFill(0,1,6,v=>yFill(-w/2,w/2,n,(x,i)=>[x*(1-0.03*v),-d*v+0.012*Math.sin(i*2.3+k)*v,(0.03+0.055*v)*Math.sin(i*(k%2?1.7:1.25)+k*2+v*0.8)*Math.min(1,v*2.5)+0.05*v*v])); })};
function dry27(o,q,P,gy){ const L=2.6, a=gy(-L,0), b=gy(L,0), m=(a+b)/2, DYE=['#e6dccb','#ded3bd','#e9e2d4','#c9b48f','#8c4b3c','#4f6a80','#a88c4a']; P(2,YD27.post(),YC.old,-L,a,0,q()*0.2); P(2,YD27.post(),YC.old,L,b,0,Math.PI+q()*0.2); P(0,YD27.line(),YC.rope,0,m,0);
  let x=-2.25; const s=Math.floor(q()*4); for(let i=0;i<5;i++){ const k=(s+i*3+Math.floor(q()*2))%4, w=[1.3,0.62,0.95,1.5][k]; if(x+w>2.3) break; const X=x+w/2; P(CLOTH_S,YD27.cloth(k),DYE[Math.floor(q()*q()*7.99)%7],X,m+1.925-0.16*(1-(X/2.6)**2),0,q()<0.5?0:Math.PI); x+=w+0.12+q()*0.35; } }

// ---- ways in for people: from the street through the gap, and on to the far end. A dozen at most a town: what one can walk to is gone through whenever somebody sets out ----
function net27(c){ const l=c.l27, N=c.nodes, n0=N.length, near=(x,z)=>{ const Q=[]; for(let i=0;i<n0;i++){ const d=Math.hypot(N[i].x-x,N[i].z-z); if(d<12) Q.push([d,i]); } return Q.sort((a,b)=>a[0]-b[0]).slice(0,12); };
  const link=(i,j)=>{ const d=Math.hypot(N[i].x-N[j].x,N[i].z-N[j].z); N[i].adj.push([j,d]); N[j].adj.push([i,d]); }, add=(x,z,lot)=>{ const n={x,z,adj:[]}; if(lot) n.lot=1; N.push(n); return N.length-1; };
  const free=(a,b)=>{ const d=Math.hypot(b.x-a.x,b.z-a.z), m=Math.ceil(d/0.35)||1; for(let i=0;i<=m;i++){ const x=a.x+(b.x-a.x)*i/m, z=a.z+(b.z-a.z)*i/m; if(colsNear(x,z).some(w=>colHit(w,x,z,0.33))) return false; } return true; };
  const enter=(o,from)=>{ const g={x:o.go[0],z:o.go[1]}, i={x:o.gi[0],z:o.gi[1]}; if(!free(g,i)) return; let at=-1, k=0; for(const [,j] of from===undefined?near(g.x,g.z):[[0,from]]){ if(!free(N[j],g)) continue; if(at<0) at=add(g.x,g.z); link(at,j); if(++k>1) break; } if(at<0) return; o.nd=add(i.x,i.z,1); link(at,o.nd);
    if((o.k==='field'||o.k==='green')&&o.row&&o.row.length>2){ const e=o.row[o.row.length-1]; if(free(i,{x:e[0],z:e[1]})) link(o.nd,o.nd2=add(e[0],e[1],1)); } };
  if(l.drill) enter(l.drill); if(l.stable){ enter(l.stable); let k=l.stable.nd; if(k!==undefined&&l.stable.way.length){ const w=l.stable.way[0], j=add(w.x,w.z,1); if(free(N[k],N[j])) link(k,j); k=j; } if(l.pad&&k!==undefined) enter(l.pad,k); }
  // (of the rest those spread widest round the town, the first ones by the streets most walked)
  const pick=(L,m)=>{ const O=[]; while(O.length<m){ let b=null, bs=-1e9; for(const o of L){ if(!o.street||O.includes(o)||!(o.row&&o.row.length)&&o.k!=='hay') continue; let s=O.length?1e9:-Math.hypot(o.x-c.x,o.z-c.z); for(const e of O) s=Math.min(s,Math.hypot(o.x-e.x,o.z-e.z)); if(s>bs){ bs=s; b=o; } } if(!b) break; O.push(b); } O.forEach(o=>enter(o)); };
  const big=c.kind!=='village'&&c.kind!=='town'; pick(l.fields,big?6:3); pick(l.orch,big?2:1); pick(l.green,big?2:1); pick(l.hay,1); }
// the point of the walking net nearest to a place on fenced ground: one inside the same fence
function node27(c,x,z){ const l=c.l27, p=c._p23; if(!l||!p||l.at!==c.houses) return -1; const i=Math.round(x-c.x)+p.L, j=Math.round(z-c.z)+p.L; if(i<0||j<0||i>=p.n||j>=p.n) return -1; const o=l.all[l.P[j*p.n+i]-1]; if(!o||o.nd===undefined) return -1; const N=c.nodes, d=k=>Math.hypot(N[k].x-x,N[k].z-z); return o.nd2!==undefined&&d(o.nd2)<d(o.nd)?o.nd2:o.nd; }
const lots27=(c,k)=>c.l27&&c.l27.at===c.houses?c.l27[k].filter(o=>o.nd!==undefined):[];

// ---- who has work there: farmers in the rows, woodcutters among the trees and at the stable, water carriers at the wash and the troughs ----
function work27(m){ const c=m.city, l=c.l27, j=m.job; if(!l||l.at!==c.houses) return null; const any=(L,k)=>L.length?L[Math.floor(k*L.length)%L.length]:null, r=Math.random(), at=(o,s)=>{ const q=any(o.row||[],Math.random()); return q?{x:q[0]+rand(-s,s),z:q[1]+rand(-s,s),face:q[2]}:null; };
  if(j==='farmer'){ const o=any(lots27(c,'fields'),(m.roll*97)%1); return o&&at(o,0.15); }
  if(j==='woodcutter'){ if(l.stable&&l.stable.nd!==undefined&&r<0.4){ const f=any(l.stable.front,Math.random()); return {x:f.x,z:f.z,face:l.stable.ry+Math.PI}; } const o=any(lots27(c,r<0.7?'orch':'hay'),(m.roll*53)%1); return o&&(at(o,0.1)||{x:o.gi[0],z:o.gi[1]}); }
  if(j==='water'){ if(r<0.55){ const o=any(lots27(c,'green'),(m.roll*31)%1); return o&&at(o,0.1); } if(r<0.8&&l.pad&&l.pad.nd!==undefined) return {x:l.pad.gi[0],z:l.pad.gi[1],face:Math.atan2(l.pad.tr[0]-l.pad.gi[0],l.pad.tr[1]-l.pad.gi[1])}; }
  return null; }
// a stroll goes out there too now and then
function stroll27(c){ if(!c.l27||Math.random()>0.16) return null; const L=lots27(c,'orch').concat(lots27(c,'green'),lots27(c,'hay')); if(!L.length) return null; const o=L[Math.floor(Math.random()*L.length)]; return {x:o.gi[0]+rand(-0.4,0.4),z:o.gi[1]+rand(-0.4,0.4)}; }
// ---- soldiers of the garrison at their drill: by day at the pells and the butts, a stroke or a shot at a time, with a breath between ----
const drillers27=c=>GEN>=27&&c.l27&&c.l27.drill&&c.l27.at===c.houses?c.l27.drill.st.slice(0,c.kind==='empire'||c.kind==='grand'?6:c.kind==='city'?5:4):[];
const day27=()=>{ const t=time-Math.floor(time); return nightAmount()<=0.3&&!(t>0.42&&t<0.7); };
function drillMade27(c,fac,st,homes,night){ const h=c.houses.find(q=>q.hall)||homes[Math.floor(Math.random()*homes.length)], day=day27(), at=night?h.door:day?st:c.nodes[Math.floor(Math.random()*c.nodes.length)], m=makeCitizen(c,'guard',fac,at.x,at.z,h,st.k); m.st27=st; if(night){ m.hidden=true; m.goal='home'; m.rig.g.visible=false; } else if(day){ m.goal='work'; m.atWork=true; m.face=m.faceS=st.face; m.waitT=rand(15,50); m.workT=rand(0.2,2.5); } return m; }
const drillGap27=m=>Math.random()<0.17?rand(3.5,7.5):m.st27.k==='bow'?rand(2.4,4):rand(0.85,1.6);

// ---- the town's own horses: by day in the paddock, one left in its stall; in to the stable one behind another as evening comes, out again in the morning.
// They belong to the town, are no beasts of the wild, and every page has them for itself, as an inn's ----
function steedOff27(m){ if(m.rig.beast) beastDrop(m.rig); scene.remove(m.rig.g); }
function steedsOff27(c){ for(const m of c.steeds||[]) steedOff27(m); c.steeds=null; }
function steedNew27(c,i){ const l=c.l27, h=hash2(Math.round(c.x*3)+i*13,Math.round(c.z*3)+i*7,2731), coat=COATS[Math.floor(h*COATS.length)], v=Math.floor(h*97)%((VARIANTS.horse||[0]).length), R=makeAnimal('horse',coat,v), S=l.stable, inn=i===0||!day27(), b=S.bay[i], p=inn?b:spot27(c,null)||b, m={kind:'horse',x:p.x,z:p.z,y:groundAt(p.x,p.z),coat,v,rig:R,roll:h,hn:Math.floor(h*65535),swing:0,hurt:0,walk:0,moving:false,i,at:inn?'stall':'pad',way:null,wait:rand(1,14),town:c};
  m.face=m.faceS=inn?S.ry:Math.random()*6.283; R.g.position.set(m.x,m.y,m.z); R.g.rotation.y=m.face; return m; }
// a place in the paddock a horse may walk straight to: clear of the fence, the trough, the hay and the others and where they are going
function spot27(c,m){ const l=c.l27, D=l.pad, cs=Math.cos(D.ry), sn=Math.sin(D.ry), at=(u,v)=>({x:D.x+u*cs+v*sn,z:D.z-u*sn+v*cs}), O=c.outsk.filter(o=>(o.t==='trough'||o.t==='hay')&&Math.hypot(o.x-D.x,o.z-D.z)<D.hx+D.hz), H=(c.steeds||[]).filter(o=>o!==m&&o.at!=='stall');
  for(let k=0;k<14;k++){ const p=at((Math.random()*2-1)*(D.hx-1.35),(Math.random()*2-1)*(D.hz-1.35)), a=m||p, dx=p.x-a.x, dz=p.z-a.z, L=Math.hypot(dx,dz)||1e-6; if(m&&L<2.2) continue;
    const off=(q,r)=>{ const t=clamp(((q.x-a.x)*dx+(q.z-a.z)*dz)/(L*L),0,1); return Math.hypot(a.x+dx*t-q.x,a.z+dz*t-q.z)>r||m&&t===0&&Math.hypot(a.x-q.x,a.z-q.z)>0.9; };
    if(O.every(o=>off(o,1.5))&&H.every(o=>off(o,1.75)&&(!o.way||off(o.way[o.way.length-1],1.75)))) return p; } return null; }
function steedStep27(c,m,dt){ const l=c.l27, S=l.stable, D=l.pad, day=day27(), P=k=>({x:k[0],z:k[1]}); m.moving=false; m.wait-=dt;
  const busy=()=>c.steeds.some(o=>o!==m&&o.at==='way'), i=m.i;
  if(!m.way){ if(m.at==='pad'&&!day&&m.wait<6&&!busy()){ m.at='way'; m.to='stall'; m.way=[P(D.gi),P(D.go),...S.way,S.front[i],S.bay[i]]; } else if(m.at==='stall'&&day&&i>0&&m.wait<=0&&!busy()){ const p=spot27(c,Object.assign({},m,P(D.gi))); if(p){ m.at='way'; m.to='pad'; m.way=[S.front[i],...S.way,P(D.go),P(D.gi),p]; } else m.wait=5; } else if(m.at==='pad'&&day&&m.wait<=0){ const p=spot27(c,m); if(p) m.way=[p]; m.wait=rand(9,26); } }
  if(m.way){ const p=m.way[0], dx=p.x-m.x, dz=p.z-m.z, d=Math.hypot(dx,dz), last=m.way.length===1; if(d<(last?0.12:0.4)){ m.way.shift(); if(!m.way.length){ m.way=null; if(m.at==='way') m.at=m.to; m.wait=m.at==='stall'?rand(2,9):rand(8,26); if(m.at==='stall') m.face=S.ry; } }
    else { const f=Math.atan2(dx,dz), near=c.steeds.some(o=>{ if(o===m||o.at==='stall') return false; const ex=o.x-m.x, ez=o.z-m.z, e=Math.hypot(ex,ez); return e<1.6&&ex*dx+ez*dz>0; });
      // (one in its way: it stands and lets that one pass, or looks for another place)
      if(near&&m.at==='pad'){ m.way=null; m.wait=rand(2,6); } else if(!near||m.stay>3){ m.face=f; const t=Math.abs(((f-m.faceS+9.4248)%6.2832)-3.1416), v=(m.at==='way'?1.45:1.15)*clamp(1.25-t,0.15,1)*Math.min(1,d/0.5+0.25), s=Math.min(d,v*dt); m.x+=dx/d*s; m.z+=dz/d*s; m.walk+=s*2; m.moving=true; if(!near) m.stay=0; } else m.stay=(m.stay||0)+dt; } }
  m.faceS=angLerp(m.faceS,m.face,dt*2.6); m.y=groundAt(m.x,m.z); const R=m.rig; R.g.position.set(m.x,m.y,m.z); R.g.rotation.y=m.faceS; R.mov=m.moving; if(!beastStep(R,m,dt)) animAnimal(R,m,dt); }
function land27Tick(dt){ for(const c of CITIES){ const l=c.l27, on=c.spawned&&l&&l.pad&&l.stable&&l.at===c.houses; if(c.steeds&&(!on||c.steeds.of!==l)) steedsOff27(c); if(!on) continue; const H=c.steeds||(c.steeds=Object.assign([],{of:l})), n=l.pad.hx*l.pad.hz>28?5:4;
  if(H.length<n&&folkOk()){ const t=performance.now(); H.push(steedNew27(c,H.length)); appearMade(t); } for(const m of H) steedStep27(c,m,dt); } }
// a wild horse that has strayed into a town makes for the nearest gate and out of it, some way off; near the edge of a village straight out. None comes up within thirty metres of one
function stray27(m,dt){ const c=CITIES.length?cityOf(m.x,m.z,m.out27?14:2):null; if(!c||!c.gateOut||!c.gateOut.length){ m.out27=null; return false; } const d=Math.hypot(m.x-c.x,m.z-c.z)||1;
  if(!m.out27||m.stuck>4){ const N=c.nodes, out=(x,z)=>{ const e=Math.hypot(x-c.x,z-c.z)||1; return {x:c.x+(x-c.x)/e*(c.R+30),z:c.z+(z-c.z)/e*(c.R+30)}; }; m.goal=null;
    if(d>c.R*(c.K.wallH?1.02:0.62)) m.out27=[out(m.x,m.z)]; else { const g=c.gateOut.map(i=>N[i]).sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z))[m.stuck>4&&c.gateOut.length>1?1:0]; m.out27=cityRoute(c,m.x,m.z,g.x,g.z).concat([out(g.x,g.z)]); } m.stuck=0; }
  const p=m.out27[0]; if(Math.hypot(p.x-m.x,p.z-m.z)<1.1){ m.out27.shift(); if(!m.out27.length) m.out27=null; return true; } moveMob(m,p.x,p.z,2.6,dt); return true; }
