// ================= river towns (world version 24) =================
// (the owner, 17 Dec: towns that fit their land, and "a river through a town with a bridge and gates on either side")
// Where a river runs straight past a place planned for a village or a town, the town is set beside it so that the
// river runs through its outer part: the square and the fire stand on one bank, more homes on the far bank. Inside the
// town the river runs in a straight channel between stone quays, with stairs down to the water; a stone bridge carries
// a street from the square across to a gate on the far bank; and where a town wall crosses the river it stands on an
// arched water gate. Outside the town the channel bends back into the river's own bed. A water gate stands on ground
// of its own (a dam inside it, behind its grilles); a bridge (since 18 Dec) is a bridge: the river runs on under its
// arches, between piers, deep enough to swim, and people, carts and armies walk over its deck (deckAt), never through
// the water under it. Only the fact that a town is a river town is saved: where its river runs is worked
// out again from the land's noise and the town's place, the same every time.
// The sizes of each kind: p, how far the town's middle stands from the river's middle line; Wq, half the water's
// breadth between the quays; Bd, half the causeway's breadth; n, the bridge's arches
const RIV24={village:{p:[24.5,27],Wq:4.5,Bd:1.8,n:2},town:{p:[28.5,34],Wq:5.5,Bd:2.2,n:3}};
const ST24=-1.3;   // (18 Dec) how far under the water a river stair's lowest step lies: deeper than a swimmer's feet
const rf24=(x,z)=>fbm(x/560,z/560,7,4)-0.5;   // nought along a river's middle line (see rawH6, the rivers)
const grad24=(x,z)=>[(rf24(x+1,z)-rf24(x-1,z))*0.5,(rf24(x,z+1)-rf24(x,z-1))*0.5];
// the nearest point of a river's middle line, found by stepping down the noise (null if none is near)
function onRiver24(x,z){
  for(let k=0;k<14;k++){ const f=rf24(x,z), [gx,gz]=grad24(x,z), g2=gx*gx+gz*gz; if(g2<1e-14) return null;
    let sx=-f*gx/g2, sz=-f*gz/g2; const L=Math.hypot(sx,sz); if(L>60){ sx*=60/L; sz*=60/L; } x+=sx; z+=sz;
    if(L<0.01) return {x,z,gx,gz}; }
  return null;
}
// where a river crosses a circle round (cx, cz): the angles at which the noise that carves it changes sign
function ring24(cx,cz,r,n){ const X=[]; let a0=0, f0=rf24(cx+r,cz);
  for(let i=1;i<=n;i++){ const a=i/n*6.2832, f=rf24(cx+Math.cos(a)*r,cz+Math.sin(a)*r);
    if((f0<0)!==(f<0)){ let lo=a0, hi=a, fl=f0; for(let k=0;k<8;k++){ const m=(lo+hi)/2, fm=rf24(cx+Math.cos(m)*r,cz+Math.sin(m)*r); if((fm<0)===(fl<0)){ lo=m; fl=fm; } else hi=m; } X.push((lo+hi)/2); }
    a0=a; f0=f; }
  return X; }
// a town's river: the straight line it runs on through the town, from where the river comes in at the town's edge to
// where it leaves (n: across it, away from the town's middle; u: along it; p0: how far off the middle it runs), and
// its sizes. With check: null unless this is a good place for a river town of this kind (the river comes in and goes
// out once each, runs on along the same line beyond, through dry land that lies low and level)
function river24Geo(cx,cz,kind,check){
  const Q=RIV24[kind]; if(!Q) return null; const R=cityK(kind).R, re=R+10, X=ring24(cx,cz,re,72); if(X.length!==2) return null;
  const E=X.map(a=>[cx+Math.cos(a)*re,cz+Math.sin(a)*re]); let ux=E[1][0]-E[0][0], uz=E[1][1]-E[0][1]; const L=Math.hypot(ux,uz); if(L<1) return null; ux/=L; uz/=L;
  let an=Math.atan2(-ux,uz); if((E[0][0]-cx)*Math.cos(an)+(E[0][1]-cz)*Math.sin(an)<0) an+=Math.PI;
  an=Math.round(ang23(an)*1e5)/1e5; const nx=Math.cos(an), nz=Math.sin(an), p0=Math.round(((E[0][0]+E[1][0]-2*cx)*nx+(E[0][1]+E[1][1]-2*cz)*nz)*50)/100;
  const sg=rf24(cx,cz)<0?1:-1, gE=E.map(e=>{ const [gx,gz]=grad24(e[0],e[1]); return Math.hypot(gx,gz)||1e-3; }), Wq=Q.Wq, Wc=Wq+2, S=Wc+2.85;
  // W: the water's half-breadth (the quays' faces); Wc: the channel's; S: the quays' back edge; Pc: the quay lane's
  // middle; F (and B): the bridge's half-breadth; Dd: the dam's under a wall; bed: the channel's floor; g0, g1: how
  // fast the noise rises across the river where it leaves the town on either side (t below and above nought)
  const v={an,nx,nz,ux:-nz,uz:nx,p0,sg,W:Wq,Wc,S,Pc:S+2.6,Bd:Q.Bd,F:Q.Bd+2.6,B:Q.Bd+2.6,Dd:2.5,bed:-2.4,n:Q.n};
  const tE=E.map(e=>(e[0]-cx)*v.ux+(e[1]-cz)*v.uz); v.g0=tE[0]<tE[1]?gE[0]:gE[1]; v.g1=tE[0]<tE[1]?gE[1]:gE[0];
  if(!check) return v;
  if(p0<Q.p[0]||p0>Q.p[1]) return null;
  // further out the river runs on along the same line, once each way
  const Y=ring24(cx,cz,R+34,96); if(Y.length!==2) return null; let side=0;
  for(const a of Y){ const dx=Math.cos(a)*(R+34), dz=Math.sin(a)*(R+34); if(Math.abs(dx*nx+dz*nz-p0)>16) return null; side+=Math.sign(dx*v.ux+dz*v.uz); }
  if(side!==0) return null;
  // a river through dry land, not an arm of a lake or the sea: both banks stand above the water
  let wet=0; for(const f of [-0.8,-0.4,0,0.4,0.8]) for(const sd of [-1,1]){ const p=p0+sd*(S+10); if(rawH(cx+nx*p+v.ux*f*R,cz+nz*p+v.uz*f*R)<0.4) wet++; }
  if(wet>2) return null;
  // the lie of the land the town stands on (leaving out the river and its low banks): low, level enough, and the river
  // not wandering far into either bank inside the town
  let s1=0,s2=0,m=0;
  for(const rr of [0,0.35,0.7,1]){ const k=rr?14:1; for(let i=0;i<k;i++){ const a=i/k*6.2832+rr, dx=Math.cos(a)*rr*R, dz=Math.sin(a)*rr*R, f=rf24(cx+dx,cz+dz), P=dx*nx+dz*nz-p0;
    if(Math.abs(P)>20&&Math.sign(f*sg)!==Math.sign(P)) return null;
    if(Math.abs(f)<0.03) continue; const h=rawH(cx+dx,cz+dz); s1+=h; s2+=h*h; m++; } }
  if(m<20) return null; const mean=s1/m, sd=Math.sqrt(Math.max(0,s2/m-mean*mean)); if(mean>10||mean<0.8||sd>4) return null;
  v.mean=mean; v.sd=sd; return v;
}
// (world23) a place for a river town near (x, z): beside a river, at the town's distance from it, on whichever bank
// suits best. Searched like findCitySite, in rings round the place asked for: each point is moved onto the river it is
// near, then out from it to where the town's middle would stand
function findRiverSite24(x,z,kind,avoid){
  const K=cityK(kind), Q=RIV24[kind]; if(!Q) return null; const pm=(Q.p[0]+Q.p[1])/2, seen=new Set(); let best=null;
  for(let r=0;r<=240;r+=30){ const n=r?Math.round(r/15):1;
    for(let k=0;k<n;k++){ const a=k/n*6.2832+r*0.13, o=onRiver24(x+Math.cos(a)*r,z+Math.sin(a)*r); if(!o) continue; const g=Math.hypot(o.gx,o.gz);
      for(const sd of [-1,1]){ let cx=o.x+sd*o.gx/g*pm, cz=o.z+sd*o.gz/g*pm;
        for(let q=0;q<3;q++){ const v=river24Geo(cx,cz,kind,false); if(!v) break; cx-=v.nx*(pm-v.p0); cz-=v.nz*(pm-v.p0); }
        cx=r2(cx); cz=r2(cz); const key=Math.round(cx/10)*100003+Math.round(cz/10); if(seen.has(key)) continue; seen.add(key);
        if(Math.hypot(cx-x,cz-z)>300||rawH(cx,cz)<1) continue;
        if(TAKEN23&&TAKEN23.some(c=>Math.hypot(c.x-cx,c.z-cz)<c.R+K.R+270)) continue;   // (as far from the other towns as world23 asks)
        if(CITIES.some(c=>Math.hypot(c.x-cx,c.z-cz)<c.R+K.R+70)||(avoid&&Math.hypot(avoid.x-cx,avoid.z-cz)<K.R+startGap23())) continue;
        const v=river24Geo(cx,cz,kind,true); if(!v) continue;
        const h=r2(clamp(v.mean,2.2,2.8)), score=v.sd+Math.abs(v.mean-h)*0.6+Math.hypot(cx-x,cz-z)*0.012;   // (a river town lies low, its quays a man's height or so above the water)
        if(!best||score<best.score) best={x:cx,z:cz,h,score,rv:1}; } } }
  return best;
}
// (world23, the gates) a river town's ways in: no gate where the river crosses its edge (nor so near that the stairs
// up its wall would reach the water gate); one on the far bank where the bridge street leaves (the way that comes in
// nearest moves there); and a walled town's on the near bank too. The ways that used a gate that moved go with it
function riverGates24(s,A,B){
  const v=river24Geo(s.x,s.z,s.kind,false); if(!v) return; const R=s.R, an=v.an, walled=!!cityK(s.kind).wallH, lim=v.S+(walled?22:8), Pg=g=>R*Math.cos(g-an)-v.p0, map=new Map();
  for(let i=0;i<A.length;i++){ if(Math.abs(Pg(A[i]))>=lim) continue; let best=null;
    for(const dir of [-1,1]) for(let k=1;k<320;k++){ const g=ang23(A[i]+dir*k*0.01); if(Math.abs(Pg(g))>=lim){ if(!best||k<best[1]) best=[g,k]; break; } }
    if(best){ map.set(A[i],best[0]); A[i]=best[0]; } }
  let j=-1, jd=0.45; A.forEach((g,i)=>{ const d=angd23(g,an); if(d<jd){ jd=d; j=i; } }); if(j>=0){ map.set(A[j],an); A[j]=an; } else A.push(an);
  if(walled&&!A.some(g=>Pg(g)<-lim)) A.push(ang23(an+Math.PI));
  // gates that have come close together are one (the bridge street's is kept)
  const out=[]; for(const g of A.slice().sort((a,b)=>(b===an)-(a===an))){ const q=out.find(o=>angd23(o,g)<0.3); if(q!==undefined) map.set(g,q); else out.push(g); }
  A.length=0; A.push(...out);
  for(const b of B){ let g=b.g; for(let q=0;q<6&&map.has(g)&&map.get(g)!==g;q++) g=map.get(g); b.g=g; }
}
// (cityFlatten) the ground of a river town: levelled to the town's height, but for the channel, carved down to the
// river's bed (and left whole under the bridge and the water gates). Beyond the town's edge the channel bends back
// into the river's own bed, which is left as it lies, banks and all
function riverFlat24(c,dx,dz,d,h,w){
  const v=c.rv24, R=c.R, p=dx*v.nx+dz*v.nz-v.p0;
  let rf=0, m=0; if(d>R+2){ rf=rf24(c.x+dx,c.z+dz); m=(1-smooth(0.004,0.03,Math.abs(rf)))*smooth(R+2,R+10,d); }
  let H=h+(c.h-h)*w*(1-m);
  if(d<R+26){
    const t=dx*v.ux+dz*v.uz, q=d>R+2?lerp(p,v.sg*rf/(t<0?v.g0:v.g1),smooth(R+2,R+18,d)):p, aq=Math.abs(q);
    if(aq<v.Wc+6){
      if(c.Rf&&Math.abs(d-c.Rf(Math.atan2(dz,dx)))<v.Dd) return H;
      // (a sheer edge inside the town, where the quays stand; out past its edge, a sloping bank)
      const k=smooth(R-4,R+10,d)*5, e=k<0.05?(aq<v.Wc?1:0):1-smooth(v.Wc-1,v.Wc+k,aq), cw=e*(1-smooth(R+16,R+26,d));
      if(cw>0) H=lerp(H,Math.min(H,v.bed),cw); } }
  return H;
}
// (plan23) a river town's streets: the bridge street runs on across the river; every other street stops at the lane
// along its bank; and on each bank a lane runs behind the quay, as far as the town goes
function riverPlan24(c,st){
  const v=c.rv24, Pc=v.Pc, P=q=>q[0]*v.nx+q[1]*v.nz-v.p0, out=[];
  for(const s of st){
    if(s.k==='main'&&s.out&&angd23(s.a,v.an)<1e-3){ out.push(s); continue; }
    const runs=[]; let cur=[];
    for(let i=0;i<s.p.length;i++){ const q=s.p[i], pq=P(q);
      if(i){ const r=s.p[i-1], pr=P(r); for(const b of [-Pc,Pc]) if((pr-b)*(pq-b)<0){ const f=(b-pr)/(pq-pr), m=[r[0]+(q[0]-r[0])*f,r[1]+(q[1]-r[1])*f]; if(Math.abs(pr)>=Pc){ cur.push(m); runs.push(cur); cur=[]; } else cur=[m]; } }
      if(Math.abs(pq)>=Pc) cur.push(q); }
    if(cur.length) runs.push(cur);
    if(s.loop&&runs.length>1&&Math.abs(P(s.p[0]))>=Pc){ const last=runs.pop(); runs[0]=last.concat(runs[0].slice(1)); }
    for(const p of runs){ let L=0; for(let i=1;i<p.length;i++) L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]); if(L<3) continue;
      const o=Object.assign({},s,{p}); delete o.loop; o.out=!!s.out&&p[p.length-1]===s.p[s.p.length-1]; out.push(o); }
  }
  const lim=a=>c.K.wallH&&c.Rf?c.Rf(a)-7.5:c.R-3;
  for(const sd of [-1,1]){ const pp=v.p0+sd*Pc; let run=[]; const end=()=>{ if(run.length>1) out.push({p:run,w:4.4,k:'quay'}); run=[]; };
    for(let t=-c.R-12;t<=c.R+12;t+=3){ const x=v.nx*pp+v.ux*t, z=v.nz*pp+v.uz*t; if(Math.hypot(x,z)<lim(Math.atan2(z,x))) run.push([r2(x),r2(z)]); else end(); } end(); }
  st.length=0; st.push(...out);
}
// (cityLayoutGen, after the walls) the river's stonework: the quays, with stairs down to the water, the bridge and the
// water gates. Their tops are level with the town and can be walked on; their faces keep swimmers out of the stone
function river24Build(c,col){
  const v=c.rv24, top=r2(c.h+0.06), R=c.R, walled=!!c.K.wallH&&!!c.Rf, Wq=v.W, S=v.S, F=v.F, wq=S-Wq, bed=v.bed;
  const at=(p,t)=>[c.x+v.nx*(v.p0+p)+v.ux*t,c.z+v.nz*(v.p0+p)+v.uz*t];
  const ryQ=Math.atan2(v.uz,-v.ux), ryB=Math.atan2(-v.nz,v.nx);   // (a quay's own x runs along the river, the bridge's across it)
  const put=(o,x,z)=>{ c.outsk.push(Object.assign(o,{x:r2(x),z:r2(z),cx:r2(x),cz:r2(z),top,bed})); };
  // where the wall crosses the river: a water gate, and the quays stop at its inner face
  const wg=[]; if(walled) for(const sd of [-1,1]){ let t=sd*Math.sqrt(Math.max(1,R*R-v.p0*v.p0));
    for(let k=0;k<5;k++){ const [x,z]=at(0,t), r=c.Rf(Math.atan2(z-c.z,x-c.x)); t=sd*Math.sqrt(Math.max(1,r*r-v.p0*v.p0)); }
    const [x,z]=at(0,t), a=Math.atan2(z-c.z,x-c.x), sn=Math.max(0.3,Math.abs(-Math.sin(a)*v.nx+Math.cos(a)*v.nz)); wg.push({t,a,x,z,sn}); }
  const inside=(p,t)=>{ const [x,z]=at(p,t), d=Math.hypot(x-c.x,z-c.z); return walled?d<c.Rf(Math.atan2(z-c.z,x-c.x))-(v.Dd+2.7):d<R-2; };
  // the quays, in lengths of about four metres from the bridge outward, along both banks
  const stairs=c.kind==='village'?[[-1,-1],[1,1]]:[[-1,-1],[-1,1],[1,1],[1,-1]], Ls=(top-ST24)/0.6;
  for(const ps of [-1,1]) for(const ts of [-1,1]){
    let tm=F; while(tm<R+30&&inside(ps*Wq,ts*(tm+0.25))&&inside(ps*S,ts*(tm+0.25))) tm+=0.25; if(tm-F<2) continue;
    const st=stairs.some(q=>q[0]===ps&&q[1]===ts)&&tm-F>4.2+Ls+2, cuts=[];
    if(st){ cuts.push([F,F+4.2,0],[F+4.2,F+4.2+Ls,1]); const r0=F+4.2+Ls, n=Math.max(1,Math.round((tm-r0)/4.2)); for(let i=0;i<n;i++) cuts.push([r0+(tm-r0)*i/n,r0+(tm-r0)*(i+1)/n,0]); }
    else { const n=Math.max(1,Math.round((tm-F)/4.2)); for(let i=0;i<n;i++) cuts.push([F+(tm-F)*i/n,F+(tm-F)*(i+1)/n,0]); }
    cuts.forEach(([t0,t1,s],i)=>{ const L=t1-t0, tc=ts*(t0+t1)/2, pc=ps*(Wq+S)/2, [x,z]=at(pc,tc);
      put({t:'quay',ry:r2(ryQ),L:r2(L),w:r2(wq),ps,st:s,sd:s?ts:0,k:i},x,z);
      if(!s){ col({x,z,rot:ryQ,hx:L/2+0.02,hz:wq/2,hi:top,walk:true,house:true}); return; }
      // a stair down to the water, let into the quay's face: it climbs toward the bridge
      const [bx,bz]=at(ps*(Wq+1.7+S)/2,tc), [rx,rz]=at(ps*(Wq+0.85),tc);
      col({x:bx,z:bz,rot:ryQ,hx:L/2+0.02,hz:(wq-1.7)/2,hi:top,walk:true,house:true});
      // (ws: the side of it the water is on. Below its steps it is solid stone: whoever cannot step onto it is kept out)
      c.ramps.push({x:rx,z:rz,rot:ryQ,hx:L/2,hz:0.85,y0:ts>0?ST24:top,y1:ts>0?top:ST24,flat:true,qs:1,ws:-ps}); });
  }
  // the bridge: its deck, level with the quays from bank to bank; parapets along its sides over the water
  { const [x,z]=at(0,0); put({t:'bridge',ry:r2(ryB),W:Wq,S,F,n:v.n},x,z);
    c.ramps.push({x,z,rot:ryB,hx:S,hz:F,y0:top,y1:top,flat:true,deck:1});
    // under it, the stone a swimmer meets: the piers between the arches and the ends on the quays. A swimmer goes
    // through the middle of each arch, where the vault is high enough over the water (under: not in the way of the
    // walkers' network, which runs over the deck)
    const aw=2*Wq/v.n, fw=0.3*aw, xs=[-S]; for(let i=0;i<v.n;i++){ const xc=-Wq+aw*(i+0.5); xs.push(xc-fw,xc+fw); } xs.push(S);
    for(let i=0;i<xs.length;i+=2){ const x0=xs[i], x1=xs[i+1], [px,pz]=at((x0+x1)/2,0); col({x:px,z:pz,rot:ryB,hx:(x1-x0)/2,hz:F+0.35,hi:top,walk:true,house:true,under:1}); }
    for(const sz of [-1,1]){ const [qx,qz]=at(0,sz*(F-0.25));
      col({x:qx,z:qz,rot:ryB,hx:Wq+0.4,hz:0.25,hi:top+1.05,lo:top-0.6,house:true}); } }   // (the parapets stand on the deck: a swimmer passes under them)
  // the water gates: the wall carried over the river on arches, with iron grilles to the outside
  for(const g of wg){ const ry=Math.atan2(-Math.cos(g.a),-Math.sin(g.a)), hx=S/g.sn+0.6, hz=v.Dd+2.6;
    put({t:'wgate',ry:r2(ry),hx:r2(hx),hz,Wx:r2(Wq/g.sn),n:v.n},g.x,g.z); col({x:g.x,z:g.z,rot:ry,hx,hz,hi:top,walk:true,house:true});
    // a battlement along its outer edge, a balustrade along the inner over the water (local z runs inward)
    const sn=Math.sin(ry), cs=Math.cos(ry), W=Math.min(Wq/g.sn,hx-0.8);
    col({x:g.x-sn*(hz-0.3),z:g.z-cs*(hz-0.3),rot:ry,hx,hz:0.3,hi:top+1.4,house:true});
    col({x:g.x+sn*(hz-0.25),z:g.z+cs*(hz-0.25),rot:ry,hx:W+0.4,hz:0.25,hi:top+1.05,house:true}); }
}
// how the river's stonework is drawn (from outskirtParts): heights are the river's own (o.top, o.bed), not the ground's
function riverParts24(o,B,put){
  const box=CGEO.box, arch=CGEO.arch, y0=B.elements[13], Y=y=>y-y0, top=o.top, bed=o.bed-0.7, S1='#9d978c', S2='#aaa499', S3='#8f8a80', DK='#24211e', WL='#5f6650', IRON='#2e2e33';
  const P0=PSURF; PSURF=1;
  // a face of arches across a span (x from -W to W), its front at z, facing the way of sz: openings springing just
  // under the water and a solid band from their crown to the top. With dark: the dark that fills every opening, from
  // this face through to the one opposite (in front of the ground the bridge or the dam stands on)
  const arches=(W,n,z,sz,dark,grille)=>{ const aw=2*W/n, ab=-0.3, ah=top-0.55-ab, T=0.7;
    put(B,box,0,Y((bed+ab)/2),z-sz*T/2,0,2*W,ab-bed,T,S3);
    for(let i=0;i<n;i++){ const x=-W+aw*(i+0.5); put(B,arch,x,Y(ab),z-sz*T/2,0,aw+0.01,ah,T,S1);
      PSURF=0; if(dark) put(B,box,x,Y(ab+0.39*ah),0,0,aw*0.88,0.8*ah,2*(Math.abs(z)-T-0.02),DK);
      if(grille){ const nb=Math.max(3,Math.round(aw*0.86/0.42)); for(let q=0;q<nb;q++){ const bx=x-aw*0.43+aw*0.86*(q+0.5)/nb, hh=ah*0.78*Math.sqrt(Math.max(0.05,1-Math.pow((bx-x)/(aw*0.43),2)))*0.94; put(B,box,bx,Y(ab+hh/2),z-sz*0.3,0,0.07,hh,0.07,IRON); }
        for(const f of [0.3,0.55]) put(B,box,x,Y(ab+ah*f),z-sz*0.3,0,aw*0.84,0.07,0.07,IRON); }
      PSURF=1; }
    for(let i=1;i<n;i++){ const x=-W+aw*i; put(B,box,x,Y((bed+1.1)/2),z+sz*0.05,Math.PI/4,1.05,1.1-bed,1.05,S3); }   // cutwaters between the arches
  };
  if(o.t==='quay'){ const L=o.L, w=o.w, ps=o.ps, zw=-ps*w/2, stw=o.st?1.7:0;
    put(B,box,0,Y((bed+top)/2),(zw+ps*stw+ps*w/2)/2,0,L+0.02,top-bed,w-stw,S1);
    put(B,box,0,Y(top+0.04),zw+ps*(stw+0.23),0,L+0.03,0.14,0.62,S2);   // the coping along the edge
    PSURF=0; put(B,box,0,Y(0.2),zw+ps*(stw-0.015),0,L,0.7,0.04,WL); PSURF=1;   // the weed line at the water
    if(o.st){ const n=Math.max(4,Math.round((top-ST24)/0.3)), run=L/n;
      for(let q=0;q<n;q++){ const yk=ST24+(top-ST24)*(q+1)/n, xk=o.sd*(-L/2+run*(q+0.5)); put(B,box,xk,Y((bed+yk)/2),zw+ps*0.85,0,run+0.01,yk-bed,1.7,S2); } }
    else if(o.k%2===0) put(B,CGEO.cyl,0,Y(top+0.38),zw+ps*0.55,0,0.17,0.62,0.17,'#3a3630');   // a mooring post
  }
  else if(o.t==='bridge'){ const W=o.W, S=o.S, F=o.F, n=o.n, aw=2*W/n, ab=-0.3, ah=top-0.55-ab;
    put(B,box,0,Y(top-0.3),0,0,2*S,0.6,2*F,S2);   // the deck
    // (18 Dec) the river runs on under it: a vault for each arch, right through from one face to the other, on piers
    // standing in the river with a cutwater up and down stream; its ends rest on the quays
    for(let i=0;i<n;i++) put(B,arch,-W+aw*(i+0.5),Y(ab),0,0,aw+0.01,ah,2*F,S1);
    for(let i=1;i<n;i++){ const x=-W+aw*i; put(B,box,x,Y((bed+ab)/2),0,0,0.14*aw+0.3,ab-bed,2*F,S3);
      for(const sz of [-1,1]) put(B,box,x,Y((bed+1.1)/2),sz*(F+0.05),Math.PI/4,1.05,1.1-bed,1.05,S3); }
    for(const ex of [-1,1]) put(B,box,ex*(W+S)/2,Y((bed+top-0.6)/2),0,0,S-W,top-0.6-bed,2*F,S1);
    for(const sz of [-1,1]){
      put(B,box,0,Y(top+0.5),sz*(F-0.25),0,2*W+0.8,1.0,0.5,S1); put(B,box,0,Y(top+1.06),sz*(F-0.25),0,2*W+0.95,0.12,0.64,S2);   // the parapet and its coping
      for(const ex of [-1,1]){ put(B,box,ex*(W+0.75),Y(top+0.66),sz*(F-0.25),0,0.72,1.32,0.72,S3); put(B,CGEO.ball,ex*(W+0.75),Y(top+1.46),sz*(F-0.25),0,0.26,0.26,0.26,S2); } } }
  else if(o.t==='wgate'){ const hx=o.hx, hz=o.hz, W=Math.min(o.Wx,hx-0.8);
    put(B,box,0,Y(top-0.3),0,0,2*hx,0.6,2*hz,S2);   // the platform the wall stands on
    for(const sz of [-1,1]){ arches(W,o.n,sz*hz,sz,sz>0,sz<0);
      for(const ex of [-1,1]) put(B,box,ex*(W+hx)/2,Y((bed+top-0.6)/2),sz*(hz-0.35),0,hx-W,top-0.6-bed,0.7,S1); }
    for(const ex of [-1,1]) put(B,box,ex*(hx-0.6),Y((bed+top-0.6)/2),0,0,1.2,top-0.6-bed,2*hz-1.4,S1);
    // the battlement to the outside (merlons every 1.6 metres), the balustrade to the inside
    put(B,box,0,Y(top+0.5),-(hz-0.3),0,2*hx,1.0,0.6,S1); put(B,box,0,Y(top+1.04),-(hz-0.3),0,2*hx+0.06,0.1,0.7,S2);
    const nm=Math.max(2,Math.round(2*hx/1.6)); for(let q=0;q<nm;q++) put(B,box,-hx+2*hx*(q+0.5)/nm,Y(top+1.42),-(hz-0.3),0,0.82,0.66,0.6,S1);
    put(B,box,0,Y(top+0.5),hz-0.25,0,2*W+0.8,1.0,0.5,S1); put(B,box,0,Y(top+1.06),hz-0.25,0,2*W+0.95,0.12,0.64,S2); }
  PSURF=P0;
}
