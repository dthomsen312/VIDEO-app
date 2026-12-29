// ================= the castle: what holds you =================
// All of it from the plan (castlePlan): what is solid on a storey is its blocks less its rooms, doorways and passages; floors are the rooms' and the
// doorways'; stairs wind by one rule for how high they are where, which their shapes use too (coilRise), so feet and steps agree.

// ---- stairs that wind (kinds of ramp: rampOne hands them here) ----
// coil 1: round a square well, a turn a storey, level before each doorway. coil 2: round a tower's wall, from a0 on through da. coil 3: a round floor
// with the gap the stair from below comes up through.
// how far along its turn one is in a square well, 0 to 1, from the middle of its landing
const coilRing=(r,lx,lz)=>{ const a=r.hx-r.sw/2, b=r.hz-r.sw/2, kx=Math.abs(lx)/a, kz=Math.abs(lz)/b, k=1/Math.max(kx,kz,1e-6), x=lx*k, z=lz*k; return kx>=kz?(x>0?z:2*b+2*a-z):(z>0?b+a-x:3*b+3*a+x); };
const coilSpot=(r,lx,lz)=>{ const P=4*(r.hx+r.hz-r.sw), f=r.turn*(coilRing(r,lx,lz)-r.s0)/P; return f-Math.floor(f); };
// the place on its middle line at share f, and the way there from the middle
function coilAt(r,f){ const a=r.hx-r.sw/2, b=r.hz-r.sw/2, P=4*(a+b); let s=((r.s0+r.turn*f*P+b)%P+P)%P-b; if(s<b) return [a,s]; s-=b; if(s<2*a) return [a-s,b]; s-=2*a; if(s<2*b) return [-a,b-s]; return [-a+s-2*b,-b]; }
const coilRise=(r,f)=>clamp((f-r.f0)/(1-2*r.f0),0,1);
function coilMake(r){ const c=Math.round(Math.cos(r.at)), s=Math.round(Math.sin(r.at)); r.s0=0; r.s0=coilRing(r,c*r.hx,s*r.hz); const P=4*(r.hx+r.hz-r.sw); r.f0=r.land/2/P; const A=f=>{ const p=coilAt(r,f); return Math.atan2(p[1],p[0]); }; r.aL=A(r.f0); r.aE=A(1-r.f0); return r; }
// kept on one side (sd: 1 the way angles grow) of a line out from the middle at angle A
function coilRay(q,A,sd,m){ const c=Math.cos(A), s=Math.sin(A); if(q[0]*c+q[1]*s<=0) return false; const d=(q[1]*c-q[0]*s)*sd; if(d>=m||d<-0.7) return false; q[0]-=s*sd*(m-d); q[1]+=c*sd*(m-d); return true; }
const _coilq=[0,0];
function coilOne(e,ey,r){
  const q=_coilq; let lx=e.x-r.x, lz=e.z-r.z; const er=e.r||0.4;
  if(r.coil===1){ if(Math.abs(lx)>r.hx+0.1||Math.abs(lz)>r.hz+0.1||ey<r.lev[0]-0.8) return; const L=r.lev, n=L.length-1; let f=coilSpot(r,lx,lz); const u=coilRise(r,f); let h=-1e9, at=-1;
    for(let i=0;i<=n;i++){ if(i===n&&f>=r.f0) break; const y=i<n?L[i]+(L[i+1]-L[i])*u:L[n]; if(ey>=y-0.75&&y>h){ h=y; at=i; } }
    q[0]=lx; q[1]=lz; let moved=false;
    // under the lowest turn it is walled up: one stays on the landing
    if(h<-1e8){ moved=f<0.5?coilRay(q,r.aL,-r.turn,0):coilRay(q,r.aE,r.turn,er*0.85); if(!moved){ const p=coilAt(r,0); q[0]=p[0]; q[1]=p[1]; moved=true; } h=L[0]; }
    else { if(ey<L[0]+0.6&&f>0.5) moved=coilRay(q,r.aE,r.turn,er*0.85)||moved; else if(ey<L[0]+0.6&&f<r.f0) moved=coilRay(q,r.aE,r.turn,er*0.85)||moved;
      // the rail across the last landing, where the stair goes no further up
      if(Math.abs(ey-L[n])<0.7&&(f<r.f0+0.02||f>1-r.f0)) moved=coilRay(q,r.aL,-r.turn,er*0.85)||moved;
      if(Math.abs(ey-h)<0.9){ const ix=r.hx-r.sw+er*0.85, iz=r.hz-r.sw+er*0.85, ax=ix-Math.abs(q[0]), az=iz-Math.abs(q[1]); if(ax>0&&az>0){ if(ax<az) q[0]=Math.sign(q[0]||1)*ix; else q[1]=Math.sign(q[1]||1)*iz; moved=true; } } }
    if(moved){ e.x=r.x+q[0]; e.z=r.z+q[1]; }
    e.standTop=Math.max(e.standTop,h); return; }
  let d=Math.hypot(lx,lz); if(d<1e-4) d=1e-4; const W=2*Math.PI, a=Math.atan2(lz,lx), rel=((a-r.a0)%W+W)%W;
  if(r.coil===3){ if(d>r.r||ey<r.y0-0.7) return; if(r.ga&&d>r.r0-0.03&&d<r.r1+0.03&&rel>r.ga&&rel<r.gb) return; e.standTop=Math.max(e.standTop,r.y0); return; }
  if(d>r.r1+er+0.1||ey<r.y0-0.75||ey>r.y1+1.5) return; let nd=d; q[0]=lx; q[1]=lz; let ray=false;
  for(let g=rel;g<=r.da+1e-6;g+=W){ const t=g/r.da, h=r.y0+(r.y1-r.y0)*t, under=g<=r.gs+1e-6;
    if(ey>=h-0.75){ if(d>r.r0-0.06&&d<r.r1+0.12) e.standTop=Math.max(e.standTop,h); if(Math.abs(ey-h)<0.62&&h>r.y0+0.45&&h<r.y1-0.32&&d>r.r0-er*0.4&&d<r.r1+0.12) nd=Math.max(nd,r.r0+er*0.85); }
    else if(under&&g<W&&d>r.r0-er&&d<r.r1+0.12) nd=Math.min(nd,r.r0-er);
    // on the floor it comes up to: the rail round its gap
    if(ey>=r.y1-0.3&&g>=r.ga&&h<r.y1-0.75){ if(d<(r.r0+r.r1)/2) nd=Math.min(nd,r.r0-er*0.85); else if(r.deck) nd=Math.max(nd,r.r1+er*0.85); } }
  // the masonry's end under the flight (from the room), and on a tower's top the rail across the near end of the gap
  if(d>r.r0-er*0.3&&d<r.r1+0.12){ if(ey<r.y0+1) ray=coilRay(q,r.a0+r.gs,1,er*0.9); else if(r.deck&&ey>=r.y1-0.3) ray=coilRay(q,r.a0+r.ga,-1,er*0.85); }
  if(ray){ e.x=r.x+q[0]; e.z=r.z+q[1]; } else if(nd!==d){ e.x=r.x+lx/d*nd; e.z=r.z+lz/d*nd; } }

// ---- a round wall with doorways through it (a collider's rd) ----
function roundHold(e,w,dx,dz){ const R=w.rd, er=e.r||0.4, d=Math.hypot(dx,dz)||1e-4; if(d>R.r+er||(d<R.ri-er&&!R.full)) return;
  if(!R.full) for(const D of R.doors){ if(D.dn!==undefined&&e.y!==undefined&&w.hi!==undefined&&e.y>w.hi-D.dn+1.0) continue; const a=dx*D.c+dz*D.s, q=dx*D.s-dz*D.c-D.off; if(a<=0||Math.abs(q)>=D.hw) continue; const m=D.hw-er; if(Math.abs(q)<=m) return;
    const sg=q>0?1:-1, k=D.off+sg*D.hw, ai=Math.sqrt(Math.max(0,R.ri*R.ri-k*k)), ao=Math.sqrt(Math.max(0,R.r*R.r-k*k)); let na=a, nq=sg*m;
    if(a<ai||a>ao){ const ea=a<ai?ai:ao, u=a-ea, v=q-sg*D.hw, l=Math.hypot(u,v)||1e-4; if(l>=er) return; na=ea+u/l*er; nq=sg*D.hw+v/l*er; }
    nq+=D.off; e.x=w.x+na*D.c+nq*D.s; e.z=w.z+na*D.s-nq*D.c; e.blockedBy=e.blockedBy||w; return; }
  const to=!R.full&&d<(R.ri+R.r)/2?R.ri-er:R.r+er; if(!R.full&&d<R.ri-er) return; e.x=w.x+dx/d*to; e.z=w.z+dz/d*to; }

// ---- boxes, floors, ramps ----
// where a leaf hangs in a tower's wall, from the tower's middle along the way out
const casMid=(t,d)=>(Math.sqrt(t.r*t.r-d.off*d.off)+Math.sqrt(t.ri*t.ri-d.off*d.off))/2;
// the way out of a tower through whatever stands beyond its own wall, to the room it leads to: its rectangle, how one walks it (ax, sg), where the room's wall is (at), its middle (u)
function castlePass(Q,t,d){ const G=Q.gate, c=Math.round(Math.cos(d.dir)), s=Math.round(Math.sin(d.dir)), T=d.to==='gateway'?{x0:-G.pw,x1:G.pw,z0:G.z0,z1:G.z1}:Q.rooms[d.to]; if(!T||(Math.abs(c)+Math.abs(s))!==1) return null; const e=c>0?T.x0:c<0?T.x1:s>0?T.z0:T.z1, m=t[c?'z':'x']+(c?-c:s)*d.off, a=t[c?'x':'z']; if(e===undefined) return null; const lo=Math.min(a,e)-0.02, hi=Math.max(a,e)+0.02, q=c?{x0:lo,x1:hi,z0:m-d.w/2,z1:m+d.w/2}:{x0:m-d.w/2,x1:m+d.w/2,z0:lo,z1:hi}; return Object.assign(q,{ax:c?'x':'z',sg:c||s,at:e,u:m}); }
function castleHold(Q){ return castleRun(castleHolding(Q)); }
function* castleHolding(Q){
  const boxes=[], floors=[], ramps=[], S=CASW.slab, H=Q.H, th=Q.th, R=Q.rooms, lv=Q.lv, W=Q.W, G=Q.gate, U=v=>[...new Set(v.map(x=>Math.round(x*1e4)/1e4))].sort((a,b)=>a-b);
  const box=(x0,x1,z0,z1,lo,hi,o)=>{ if(x1-x0>0.01&&z1-z0>0.01) boxes.push(Object.assign({x:(x0+x1)/2,z:(z0+z1)/2,hx:(x1-x0)/2,hz:(z1-z0)/2,lo,hi},o)); }, floor=(x0,x1,z0,z1,y)=>{ if(x1-x0>0.01&&z1-z0>0.01) floors.push({x0,x1,z0,z1,y}); };
  // what is left of some rectangles when others are taken out of them, in as few pieces as will do
  const rd=x=>Math.round(x*1e4)/1e4, left=(rects,voids,put)=>{ const E=[...rects,...voids,...voids.flatMap(v=>v.holes||[])], X=U(E.flatMap(r=>[r.x0,r.x1])), Z=U(E.flatMap(r=>[r.z0,r.z1])), nx=X.length-1, ix=new Map(X.map((x,i)=>[x,i])), iz=new Map(Z.map((z,i)=>[z,i])), C=new Uint8Array(nx*Z.length), runs=[]; let open=[];
    const at=r=>[ix.get(rd(r.x0)),ix.get(rd(r.x1)),iz.get(rd(r.z0)),iz.get(rd(r.z1))], fill=(r,v,h)=>{ const [a,b,c,d]=at(r), H=h&&h.map(at); for(let j=c;j<d;j++) for(let i=a;i<b;i++) if(!H||!H.some(q=>i>=q[0]&&i<q[1]&&j>=q[2]&&j<q[3])) C[j*nx+i]=v; }; for(const r of rects) fill(r,1); for(const v of voids) fill(v,0,v.holes);
    for(let j=0;j+1<Z.length;j++){ const row=[]; let a=null; for(let i=0;i<X.length;i++){ const on=i<nx&&C[j*nx+i]===1; if(on&&a===null) a=X[i]; if(!on&&a!==null){ row.push([a,X[i]]); a=null; } }
      const next=[]; for(const [p,q] of row){ const o=open.find(o=>o.x0===p&&o.x1===q&&o.z1===Z[j]); if(o){ o.z1=Z[j+1]; next.push(o); } else { const n={x0:p,x1:q,z0:Z[j],z1:Z[j+1]}; runs.push(n); next.push(n); } } open=next; }
    for(const r of runs) put(r.x0,r.x1,r.z0,r.z1); };
  const doorR=d=>d.ax==='x'?{x0:d.p0-0.02,x1:d.p1+0.02,z0:d.u-d.w/2,z1:d.u+d.w/2}:{x0:d.u-d.w/2,x1:d.u+d.w/2,z0:d.p0-0.02,z1:d.p1+0.02};
  // the way out of a tower through whatever stands beyond its own wall, to the room it leads to
  const pass=(t,d)=>castlePass(Q,t,d);
  const passes=[]; for(const t of Q.towers) for(const d of t.doors){ const T=R[d.to]; if(d.to!=='gateway'&&(!T||T.out)) continue; const r=pass(t,d); if(r) passes.push(Object.assign(r,{k:d.k,y:d.y,t,d})); }
  const RL=Object.values(R).filter(r=>!r.out&&!r.round), at=k=>RL.filter(r=>!r.tower&&r.k<=k&&(k<r.k+r.n||r.id==='wellC')).concat(Q.doors.filter(d=>d.k===k&&d.a.slice(0,1)!=='T'&&d.b.slice(0,1)!=='T'&&!(d.a==='wellC'&&d.b==='top')).map(doorR),passes.filter(p=>p.k===k));
  // ---- the palace, storey by storey; under it and round it the terrace is solid, but for the undercroft and the dungeon ----
  { const pal={x0:-Q.X,x1:Q.X,z0:Q.Z0,z1:Q.Z1}, ter={x0:-H,x1:H,z0:-H+th/2,z1:Q.TF}, B=Q.towers.find(t=>t.id==='BK'), hole={x0:-B.r,x1:B.r,z0:-H,z1:-H+B.r};
    left([ter],at(0).concat(hole),(a,b,c,d)=>box(a,b,c,d,undefined,Q.Y0-0.35));
    for(let k=1;k<=Q.top;k++) left([pal],at(k),(a,b,c,d)=>box(a,b,c,d,lv(k)-S,k===Q.top?Q.RF-0.3:lv(k+1)-S)),yield; }
  yield;
  // ---- the great tower and the stair heads on the roof ----
  { const g=Q.gt, big={x0:g.x0,x1:g.x1,z0:g.z0,z1:g.z1}, wl=0.4, wc=R.wellC;
    for(let j=0;j<Q.nt;j++){ const T=R['T'+j]; left([big],[T,wc].concat(Q.doors.filter(d=>d.a==='T'+j||d.b==='T'+j).map(doorR)),(a,b,c,d)=>box(a,b,c,d,T.y0-S,j===Q.nt-1?Q.KH-0.3:T.y1)); }
    left([{x0:wc.x0-wl,x1:wc.x1+wl,z0:wc.z0-wl,z1:wc.z1+wl}],[wc,doorR(Q.doors.find(d=>d.b==='top'))],(a,b,c,d)=>box(a,b,c,d,Q.KH-S,Q.KH+3.6));
    for(const q of ['wellL','wellR']){ const b=Q.blocks.find(b=>b.id===q+'T'); left([b],[R[q],doorR(Q.doors.find(d=>(d.a===q||d.b===q)&&(d.a==='roof'||d.b==='roof')))],(x0,x1,z0,z1)=>box(x0,x1,z0,z1,Q.RF-S,b.y1)); } }
  yield;
  // ---- the gatehouse ----
  { const g={x0:G.x0,x1:G.x1,z0:G.z0,z1:G.z1}, way={x0:-G.pw,x1:G.pw,z0:G.z0-0.1,z1:G.z1+0.1};
    for(let k=0;k<=Q.nh;k++) left([g],at(k).concat(k<2?way:[]),(a,b,c,d)=>box(a,b,c,d,k?lv(k)-S:undefined,k===Q.nh?W-0.3:lv(k+1)-S)); }
  yield;
  // ---- the curtain wall, ending in the towers' own walls; its parapet and the rail on the court's side ----
  const T=Object.fromEntries(Q.towers.map(t=>[t.id,t])), end=(t,o)=>(Math.sqrt(t.ri*t.ri-o*o)+Math.sqrt(t.r*t.r-o*o))/2, a=th/2, wa=Q.wk.a, wb=Q.wk.b, gx=Q.gw+0.35;
  const runs=[['z',-1,-H,'BL','SL',-H,0],['z',-1,-H,'SL','FL',0,H],['z',1,H,'BR','SR',-H,0],['z',1,H,'SR','FR',0,H],['x',-1,-H,'BL','BK',-H,0],['x',-1,-H,'BK','BR',0,H],['x',1,H,'FL','GL',-H,T.GL.x],['x',1,H,'GR','FR',T.GR.x,H]];
  for(const [ax,sd,c,p,q,u0,u1] of runs){ const A=u0+end(T[p],a), B=u1-end(T[q],a), put=(x0,x1,z0,z1,lo,hi)=>ax==='z'?box(x0,x1,z0,z1,lo,hi):box(z0,z1,x0,x1,lo,hi);
    put(c-a,c+a,A,B,undefined,W-0.35); const o0=sd*wa+(sd<0?-(H+a-wa):0), i0=sd*wb-(sd>0?0.24:0); const e=(t,o)=>Math.sqrt(Math.max(0.01,t.r*t.r-o*o))-0.25;
    put(o0,o0+H+a-wa,u0+e(T[p],wa+0.2-H),u1-e(T[q],wa+0.2-H),W-0.3,W+1.35);
    const j=[u0+e(T[p],H-wb),u1-e(T[q],H-wb)]; if(ax==='x'&&sd<0){ put(i0,i0+0.24,Math.max(j[0],-H),Math.min(j[1],-Q.X),W-0.3,W+1.0); put(i0,i0+0.24,Math.max(j[0],Q.X),j[1],W-0.3,W+1.0); } else put(i0,i0+0.24,j[0],j[1],W-0.3,W+1.0); }
  for(const w of Q.walks) if(w.side!=='b2') floor(w.x0,w.x1,w.z0,w.z1,W); else floor(w.x0,w.x1,w.z0-0.05,w.z1+0.05,W);
  // where the walk is broad, behind the palace: a rail at its two ends, over the ground beside
  for(const q of [-1,1]) box(q>0?Q.X-0.3:-Q.X,q>0?Q.X:-Q.X+0.3,-wb+0.3,Q.Z0-0.02,W-0.3,W+1.0);
  yield;
  // ---- the towers ----
  for(const t of Q.towers){ const D=k=>t.doors.filter(d=>d.k===k).map(d=>({c:Math.cos(d.dir),s:Math.sin(d.dir),off:d.off,hw:d.w/2,y:d.y})), wall=(lo,hi,o)=>boxes.push({x:t.x,z:t.z,hx:t.r*0.7,hz:t.r*0.7,lo,hi,rd:Object.assign({ri:t.ri,r:t.r,doors:[]},o,o&&o.doors?{doors:o.doors.map(d=>Object.assign(d,{dn:hi-d.y}))}:null),br:t.r+1.2});
    if(t.base>0) wall(undefined,lv(t.base)-S,{full:true});
    t.ks.forEach((k,i)=>{ const last=k===t.last, y0=lv(k), y1=last?t.h:lv(k+1), da=last?castleSpire(t,y1-y0):t.fd, ga=da-Math.min(2.5,(y1-y0)*0.52)/(y1-y0)*da; wall(k?lv(k)-S:undefined,last?t.h-0.3:y1-S,{doors:D(k)});
      const c={x:t.x,z:t.z,rot:0,hx:t.r*0.72,hz:t.r*0.72}, r0=t.ri-t.sw, fl=Object.assign({coil:2,r0,r1:t.ri,a0:t.fa,da,y0,y1,ga,gs:last?(t.ks[i-1]===undefined?2.6/(y1-y0)*da:t.gp):ga,deck:last},c); (t.fl||(t.fl={}))[k]=fl; ramps.push(fl);
      const below=t.ks[i-1]===undefined?null:{a0:t.fa,ga:t.gp,gb:t.fd}; (t.gap||(t.gap={}))[k]=below;
      ramps.push(Object.assign({coil:3,r:t.ri+0.05,y0,y1:y0,r0,r1:t.ri},c,below||{a0:0})); if(!last) t.gp=ga; else ramps.push(Object.assign({coil:3,r:t.r+0.1,y0:t.h,y1:t.h,r0,r1:t.ri},c,{a0:t.fa+ga,ga:1e-6,gb:da-ga}));
      for(const d of t.doors) if(d.k===k){ const T2=R[d.to], p=passes.find(p=>p.d===d); if(p) floor(p.x0-0.05,p.x1+0.05,p.z0,p.z1,y0); else { const m=(t.ri+t.r)/2, cx=t.x+Math.cos(d.dir)*m+Math.sin(d.dir)*d.off, cz=t.z+Math.sin(d.dir)*m-Math.cos(d.dir)*d.off; ramps.push({x:cx,z:cz,rot:-d.dir,hx:t.tw/2+0.75,hz:d.w/2+0.05,y0,y1:d.to==='court'?0.12:y0}); } } });
    boxes.push({x:t.x,z:t.z,hx:t.r*0.7,hz:t.r*0.7,lo:t.h-0.3,hi:t.h+1.35,rd:{ri:t.r-0.1,r:t.r+0.24,doors:[]},br:t.r+1.2}); }
  yield;
  // ---- floors ----
  floor(-H,H,Q.TF,H,0.12); floor(-G.pw-0.1,G.pw+0.1,G.z0,G.z1,0.12); left([{x0:-H,x1:H,z0:-H,z1:Q.TF}],[R.wellL,R.wellR],(a,b,c,d)=>floor(a,b,c,d,Q.Y0));
  for(const r of RL){ const gal=r.gal; if(r.well){ if(r.k===0||r.id==='wellC') floor(r.x0,r.x1,r.z0,r.z1,r.y0); continue; } left([r],r.holes,(x0,x1,z0,z1)=>floor(x0-0.05,x1+0.05,z0-0.05,z1+0.05,r.y0));
    if(gal) for(let k=2;k<=Q.nh;k++){ const y=lv(k); floor(r.x0-0.05,r.x0+gal,r.z0-0.05,r.z1+0.05,y); floor(r.x1-gal,r.x1+0.05,r.z0-0.05,r.z1+0.05,y); floor(r.x0,r.x1,r.z1-gal,r.z1+0.05,y);
      box(r.x0+gal-0.16,r.x0+gal,r.z0,r.z1-gal,y-0.35,y+1.05); box(r.x1-gal,r.x1-gal+0.16,r.z0,r.z1-gal,y-0.35,y+1.05); box(r.x0+gal-0.16,r.x1-gal+0.16,r.z1-gal,r.z1-gal+0.16,y-0.35,y+1.05); } }
  for(const d of Q.doors){ const r=doorR(d); d.ax==='x'?floor(r.x0-0.1,r.x1+0.1,r.z0-0.05,r.z1+0.05,d.y):floor(r.x0-0.05,r.x1+0.05,r.z0-0.1,r.z1+0.1,d.y); }
  // the roof, the great tower's top and the balcony, open where the stairs come up
  const wells=['wellL','wellR','wellC'].map(k=>R[k]); left([{x0:-Q.X,x1:Q.X,z0:Q.Z0,z1:Q.Z1}],wells,(a,b,c,d)=>floor(a,b,c,d,Q.RF)); left([Q.gt],[R.wellC],(a,b,c,d)=>floor(a,b,c,d,Q.KH));
  for(const d of Q.decks) if(d.id==='balcony'){ floor(d.x0,d.x1,d.z0-0.05,d.z1,d.y); box(d.x0,d.x0+0.22,d.z0,d.z1,d.y-0.3,d.y+1.05); box(d.x1-0.22,d.x1,d.z0,d.z1,d.y-0.3,d.y+1.05); box(d.x0,d.x1,d.z1-0.22,d.z1,d.y-0.3,d.y+1.05); } else if(d.id==='gate'){ floor(d.x0,d.x1,d.z0,d.z1,d.y); box(d.x0,d.x1,d.z0,d.z0+0.26,d.y-0.3,d.y+1.05); box(d.x0,d.x1,d.z1-0.5,d.z1,d.y-0.3,d.y+1.35); for(const q of [-1,1]) box(q>0?gx-0.26:-gx,q>0?gx:-gx+0.26,G.z0,wb,d.y-0.3,d.y+1.05); }
  { const e=0.5, P=(x0,x1,z0,z1,y)=>{ box(x0,x1,z0,z0+e,y-0.3,y+1.35); box(x0,x1,z1-e,z1,y-0.3,y+1.35); box(x0,x0+e,z0,z1,y-0.3,y+1.35); box(x1-e,x1,z0,z1,y-0.3,y+1.35); }; P(-Q.X,Q.X,Q.Z0,Q.Z1,Q.RF); P(Q.gt.x0,Q.gt.x1,Q.gt.z0,Q.gt.z1,Q.KH); }
  yield;
  // ---- stairs ---- first the great one before the palace
  { const L=Q.SF-Q.TF; ramps.unshift({x:0,z:Q.TF+L/2,rot:Math.PI/2,hx:L/2,hz:Q.SW/2,y0:0.12,y1:Q.Y0}); for(const q of [-1,1]){ for(const f of castleFlank(Q)) box(q>0?Q.SW/2:-Q.SW/2-0.8,q>0?Q.SW/2+0.8:-Q.SW/2,f.z0,f.z1,undefined,f.y); box(q>0?Q.SW/2+0.8:-H,q>0?H:-Q.SW/2-0.8,Q.TF-0.42,Q.TF,Q.Y0-0.4,Q.Y0+1.0); } }
  for(const c of Q.coils){ const lev=[]; for(let k=c.k0;k<=c.k1;k++) lev.push(lv(k)); if(c.more) for(let j=1;j<=c.more;j++) lev.push(Q.RF+Q.pt*j); c.lev=lev; ramps.push(c.rp=coilMake({coil:1,x:c.x,z:c.z,rot:0,hx:c.hx,hz:c.hz,sw:c.sw,at:c.at,turn:c.turn,land:Math.max(1.5,c.sw),lev,y0:lev[0],y1:lev[lev.length-1]})); }
  // the porch's piers, the walls' pilasters
  { const P=castlePorchB(Q); for(const q of [-1,1]) for(const [a,b] of [[P.z1-P.p,P.z1],[Q.Z1,Q.Z1+0.35]]) box(q>0?P.w-P.p:-P.w,q>0?P.w:-P.w+P.p,a,b,Q.Y0-0.4,Q.lv(2)-0.35);
    for(const p of castlePils(Q)){ const o=p.side==='f'?[p.u-p.w,p.u+p.w,Q.Z1,Q.Z1+p.d]:p.side==='l'?[-Q.X-p.d,-Q.X,p.u-p.w,p.u+p.w]:[Q.X,Q.X+p.d,p.u-p.w,p.u+p.w]; box(...o,Q.Y0-0.4,Q.RF-1); } }
  if(Q.style==='concentric'){ const O=castleRingAt(Q); for(const e of O.E) for(const [p,q] of e.segs){ const m=(p+q)/2, c=Math.cos(e.dir), s=Math.sin(e.dir); boxes.push({x:e.mx-s*m,z:e.mz+c*m,hx:(q-p)/2,hz:th/2,hi:O.wo,walk:true,rot:e.rot}); } for(const t of O.T) boxes.push({x:t.x,z:t.z,hx:t.r*0.7,hz:t.r*0.7,hi:t.h,rd:{ri:0,r:t.r,doors:[],full:true},br:t.r+1.2}); }
  if(Q.style==='water') for(const q of [-1,1]) box(q*(Q.gw+1.6)-0.26,q*(Q.gw+1.6)+0.26,H+2.4,H+10.3,-2.4,0.94);
  yield;
  // the hall's galleries stand on pillars
  Q.pillars=castlePillars(Q); for(const p of Q.pillars) boxes.push({x:p.x,z:p.z,hx:p.r,hz:p.r,post:true,pr:p.r,lo:p.y0-0.3,hi:p.y1});
  // and the hearths stand out from the walls
  { const F=castleFit(Q); for(const id in F) for(const h of F[id].hearths){ const w=h.w/2+0.3, a=h.at, b=h.at+h.sg*h.d; h.ax==='x'?box(Math.min(a,b),Math.max(a,b),h.u-w,h.u+w,h.y-0.3,h.y+2.6):box(h.u-w,h.u+w,Math.min(a,b),Math.max(a,b),h.y-0.3,h.y+2.6); } }
  yield;
  // furniture: what stands along the walls square to them, tables, casks and stools round
  yield* castleLaying(Q);
  { const L=castleLay(Q); for(const id in L) for(const p of L[id]){ if(p.no||p.h<0.3) continue; const o={lo:p.y-0.1,hi:p.y+p.h}, sq=Math.abs(Math.sin(p.ry*2))<0.02; if(p.k==='round'||p.k==='stool'||p.k==='barrel'||p.k==='vat'||(!sq&&p.k==='chair')){ const q=p.w/2-0.02; boxes.push(Object.assign({x:p.x,z:p.z,hx:q,hz:q,post:true,pr:q},o)); } else if(sq){ const c=Math.abs(Math.sin(p.ry))>0.5; boxes.push(Object.assign({x:p.x,z:p.z,hx:(c?p.d:p.w)/2,hz:(c?p.w:p.d)/2},o)); } else boxes.push(Object.assign({x:p.x,z:p.z,hx:p.w/2,hz:p.d/2,rot:p.ry},o)); } }
  for(const b of castleYard(Q).boxes) boxes.push(b);
  return {boxes,floors,ramps}; }
// how far round a tower's last stair winds, from the wall walk to its top: as steep as the others
const castleSpire=(t,rise)=>rise*1.12/(t.ri-t.sw/2);
// the pillars of the hall's arcades, and of the vaults of the undercroft: where they stand, from what height to what
function castlePillars(Q){ const L=[], R=Q.rooms, h=R.hall, g=h.gal, n=Math.max(3,Math.round((h.z1-h.z0-g)/(Q.big?4.6:4.1))), xs=[h.x0+g-0.08,h.x1-g+0.08], r=Q.big?0.34:0.27; Q.bays={n,z0:h.z0,z1:h.z1-g};
  for(let k=1;k<=Q.nh;k++){ const y0=Q.lv(k), y1=k<Q.nh?Q.lv(k+1)-CASW.slab:h.y1; for(let i=1;i<=n;i++){ const z=h.z0+(h.z1-g-h.z0)*i/n+(i===n?0.08:0); for(const x of xs) L.push({x,z,r,y0,y1,k,hall:true}); } const m=Q.big===2?3:Q.big?3:1; for(let i=1;i<=m;i++){ if(m%2&&i===(m+1)/2) continue; L.push({x:xs[0]+(xs[1]-xs[0])*i/(m+1),z:h.z1-g+0.08,r,y0,y1,k,hall:true}); } }
  for(const id of ['kitchen','cellar']){ const A=R[id], B=casBays(Q,A); for(let i=1;i+1<B.x.length;i++) for(let j=1;j+1<B.z.length;j++) L.push({x:B.x[i],z:B.z[j],r:0.33,y0:A.y0,y1:A.y1,k:0,room:id}); }
  return L; }
// ---- the places the realm's life knows by name ---- (the ruler's day, guards, prisoners, sieges, the bots: all of them read keep.*)
// the dais: how deep it is and half its breadth
const castleDais=Q=>({d:Q.big===2?5.2:Q.big?4.6:3.9,w:Q.Xh-Q.g-(Q.big?0.9:0.45),h:0.5});
function castleKeep(Q,hold){ const R=Q.rooms, Y0=Q.Y0, D=castleDais(Q), h=R.hall, zb=h.z0, bed=R[Object.keys(R).find(k=>R[k].use==='bed')], st=[], w=Object.values(R).find(r=>r.use==='war'), ch=Object.values(R).find(r=>r.use==='chapel'), ga=R.gaol, Dn=Q.dungeon;
  for(const [k,d] of [[1,0.8],[2,0.4],[3,0]]) hold.floors.push({x0:-D.w-d*0.9,x1:D.w+d*0.9,z0:zb,z1:zb+D.d+d,y:Y0+D.h*k/3});
  // (aim: the box of what one sees and touches, in the castle's own frame)
  const aim=(x,z,y0,y1,hx,hz,ry)=>({x,z,y0,y1,hx,hz,ry:ry||0}), wx=(w.x0+w.x1)/2, wz=(w.z0+w.z1)/2, cx=(ch.x0+ch.x1)/2, long=w.x1-w.x0>=w.z1-w.z0;
  st.push({kind:'warmap',x:wx,z:wz+(long?1.35:2.0),y:w.y0,aim:aim(wx,wz,w.y0,w.y0+0.95,1.5,0.85,long?0:Math.PI/2)},{kind:'altar',x:cx,z:ch.z0+3.3,y:ch.y0,aim:aim(cx,ch.z0+1.15,ch.y0,ch.y0+1.7,1.15,0.43)});
  for(let i=0;i<5;i++){ const c=R['cell'+i], up=i<3, z=up?ga.z0+0.45:ga.z1-0.45, x=(c.x0+c.x1)/2; st.push({kind:'cell',cell:i,x,z,y:0.15,pdz:(c.z0+c.z1)/2-z,aim:aim(x,up?ga.z0-0.4:ga.z1+0.4,0.12,2.2,0.6,0.2)}); }
  st.push({kind:'jail',x:ga.x1-0.9,z:(ga.z0+ga.z1)/2,y:0.15,aim:aim(ga.x1-0.45,(ga.z0+ga.z1)/2,0.12,1.9,0.4,0.6)});
  { const L=castleLay(Q); for(const id in L) for(const p of L[id]) if((p.k==='chair'||p.k==='settle'||p.k==='stool')&&!p.no&&R[id]&&!R[id].cell) st.push({kind:'seat',x:p.x+(p.k==='settle'?0:Math.sin(p.ry)*0.04),z:p.z+(p.k==='settle'?0:Math.cos(p.ry)*0.04),y:p.y,face:p.ry,aim:aim(p.x,p.z,p.y,p.y+p.h,p.w/2,p.d/2,p.ry)}); }
  const yard=castleYard(Q); for(const q of yard.st) st.push(q);
  // the king stands before his throne; the feast is at the high table's end of the long tables; in the hall there is no wing to go to
  return {bwell:yard.well,torches:[],floors:hold.floors,ramps:hold.ramps,rooms:Object.values(R).filter(r=>!r.out),stations:st,throne:{x:0,z:zb+2.5},feast:{x:Math.min(1.5,Q.Xh*0.2),z:zb+D.d+2.6},bed:{x:(bed.x0+bed.x1)/2,z:(bed.z0+bed.z1)/2,y:bed.y0},
    route:[{x:0,z:Q.SF+1.6},{x:0,z:Q.TF-1.2},{x:0,z:Q.Z1+1.4},{x:0,z:Q.Z1-Q.to-1.4}],wingDoor:{x:1e6,z:0},K:Q.K,Y0,z:Q.rooms.wellC.z0+(Q.rooms.wellC.z1-Q.rooms.wellC.z0)/2,inner:Q.Xh}; }
// which room of a castle a place is in: the room itself, or the half of a doorway next to it (e: how far past its walls it reaches). x z: from the castle's middle, y over its court
function castleRoomAt(Q,x,y,z,e){ let best=null; for(const r of Q.list||(Q.list=Object.values(Q.rooms).filter(r=>!r.out))){ if(y<r.y0-(r.well?1.2:0.8)||y>r.y1+(r.well?0:0.3)) continue; if(r.round){ if((x-r.x)**2+(z-r.z)**2<(r.ri+(e||0))**2) return r; continue; } const u=Math.max(r.x0-x,x-r.x1,r.z0-z,z-r.z1); if(u<=0&&!(r.holes&&r.holes.some(h=>x>h.x0&&x<h.x1&&z>h.z0&&z<h.z1))) return r; if(e&&u<e&&u>0&&(!best||u<best[0])) best=[u,r]; } return best&&best[1]; }
// the room one stands in, as the rest of the game knows a keep's room (its middle, half its size, how high its ceiling is)
const castleIn=(t,q)=>q._in&&q._in.t===t?q._in:(q._in={t,q,x:t.x+(q.x0+q.x1)/2,z:t.z+(q.z0+q.z1)/2,hx:(q.x1-q.x0)/2,hz:(q.z1-q.z0)/2,y:t.y,lv:[[1e9,q.y1-0.2]],close:2.6});
// the castle of a town, from its plan (or as it was, in a world of before version 23)
// (in steps, so that a castle grown in play is worked out a little a frame: towerPrep)
const castleRun=G=>{ let r; do r=G.next(); while(!r.done); return r.value; };
function castleMade(t,co){ return castleRun(castleMaking(t,co)); }
function* castleMaking(t,co){ const fc=t.fac?facById[t.fac].color:'#4a4744'; if(!(t.city&&t.city.v23)) return castleParts(co.H,fc,t.tier,co.style); const Q=castlePlan(co.H,co.style); yield; const hold=yield* castleHolding(Q); yield; const keep=castleKeep(Q,hold); yield;
  const sets=yield* castleSetting(Q,fc); yield; sets.push(castleCourt(Q,fc,t)); yield;
  return {plan:Q,parts:sets.flat(),sets,top:Q.KH+4.0,boxes:hold.boxes,flags:castleFlags(Q),keep}; }
// its shapes, each a mesh of its own: the last of a new castle is what stands in its court, drawn while one can see it (casYardLook)
function* castleShapes(cp){ const G=[]; G.dispose=()=>{ for(const g of G) g.dispose(); }; for(const P of cp.sets||[cp.parts]) G.push(yield* castleGeo(P)); return G; }
function castleMeshes(t,g,cp,G){ if(t.casG) for(const q of t.casG) q.dispose(); G=G||(cp.sets||[cp.parts]).map(P=>mergeIdx(P)); t.casG=G; t.casYard=null; G.forEach((q,i)=>{ const m=new THREE.Mesh(q,vcMat); m.castShadow=m.receiveShadow=true; g.add(m); if(cp.sets&&i===G.length-1){ t.casYard=m; m.visible=!running; } }); }
