// ================= the lie of the land: realms far apart, and the roads between them (world version 23) =================
// (the owner, 16 Dec: "there's really no space between these cities ... I want them to be way more spaced out, so it
// creates more of an adventure" and "the pathways to the cities don't really align") The seats of the realms and their
// towns are chosen first, all together, well apart. Then the ways between neighbours are searched for across the bare
// land, and each town's gates are set where those ways come in: a road and its gate are one line. Roads are smooth
// curves from gate to gate, they join one another instead of running side by side, and ford or dam shallow water
const SPREAD23={dom:1330,vael:1010,sun:760,hollow:390}, G23=12, WAYD=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1],[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
// a way across the land from one place to another: a list of points 4 m apart, smoothed. avoid(x,z): ground it may not cross
// (the land's height is kept on a grid of six metres, shared by every search until the land changes)
let HC23=new Map(), HCn=-1; const h23=(a,b)=>{ const k=(a+32768)*65536+(b+32768); let h=HC23.get(k); if(h===undefined){ h=heightAt(a*6,b*6); HC23.set(k,h); } return h; };
function way23(...a){ const G=way23Gen(...a); let r=G.next(); while(!r.done) r=G.next(); return r.value; }
// (hard(x,z): ground it may not cross, nor step over between two cells, even near its two ends, which avoid leaves open;
// only the two ends themselves are)
function* way23Gen(x0,z0,x1,z1,H,avoid,lim,onr,hard){   // (a slice at a time, so laying roads in play never holds up a frame)
  const cv=CITIES.length*7+SEED*64; if(HCn!==cv||HC23.size>900000){ HC23=new Map(); HCn=cv; }
  const S=G23, si=Math.round(x0/S), sj=Math.round(z0/S), key=(i,j)=>(i+8192)*16384+(j+8192), cell=new Map(), tx=Math.round(x1/S), tz=Math.round(z1/S);
  const at=(i,j)=>{ const k=key(i,j); let c=cell.get(k); if(c===undefined){ const x=i*S, z=j*S, ends=(Math.abs(i-si)<3&&Math.abs(j-sj)<3)||(Math.abs(i-tx)<3&&Math.abs(j-tz)<3); c=(avoid&&!ends&&avoid(x,z))||(hard&&!(i===si&&j===sj)&&!(i===tx&&j===tz)&&hard(x,z))?null:{h:h23(i*2,j*2),n:1+0.5*vnoise(x/90+3.1,z/90-7.7,77),r:onr?onr(x,z):1}; cell.set(k,c); } return c; };
  const step=(a,b,d)=>{ const s=Math.abs(a.h-b.h)/d; if(s>0.62) return Infinity; let c=d*(1+s*5+s*s*110); const lo=Math.min(a.h,b.h); if(lo<0.4){ if(lo<-7) return Infinity; c*=4+Math.max(0,-lo)*2.5; } return c*b.n*b.r; };
  const g=new Map(), came=new Map(), open=new Heap(), hf=(i,j)=>Math.hypot(tx-i,tz-j)*S*(onr?0.62:1); g.set(key(si,sj),0); open.push([hf(si,sj),si,sj]); let it=0, found=false;
  while(open.size&&it++<(lim||30000)){ if((it&127)===0) yield; const [f,i,j]=open.pop(), k=key(i,j), gc=g.get(k); if(f-hf(i,j)>gc+1e-6) continue; if(i===tx&&j===tz){ found=true; break; }
    const A=at(i,j); if(!A) continue;
    for(const [di,dj] of WAYD){ const ni=i+di, nj=j+dj, B=at(ni,nj); if(!B) continue; if(hard&&(hard((i+di/4)*S,(j+dj/4)*S)||hard((i+di/2)*S,(j+dj/2)*S)||hard((i+di*0.75)*S,(j+dj*0.75)*S))) continue; let c; const d=Math.hypot(di,dj)*S;
      if(Math.abs(di)+Math.abs(dj)===3){ const hm=h23(i*2+di,j*2+dj), M={h:hm,n:B.n,r:B.r}; c=step(A,M,d/2)+step(M,B,d/2); } else c=step(A,B,d);
      if(c===Infinity) continue; const nk=key(ni,nj), ng=gc+c, o=g.get(nk); if(o===undefined||ng<o){ g.set(nk,ng); came.set(nk,k); open.push([ng+hf(ni,nj),ni,nj]); } } }
  way23.it=it; if(!found) return null;
  let P=[], k=key(tx,tz); while(k!==undefined){ const i=Math.floor(k/16384)-8192, j=k-(i+8192)*16384-8192; P.push([i*S,j*S]); k=came.get(k); } P.reverse(); P[0]=[x0,z0]; P[P.length-1]=[x1,z1]; if(P.length<2) P=[[x0,z0],[x1,z1]];
  P.cost=g.get(key(tx,tz));
  // pull it taut where a straight line is as easy, then round its corners
  const lineCost=(a,b)=>{ const L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.ceil(L/8)); let c=0, q={h:H(a[0],a[1]),n:1,r:1}; for(let s=1;s<=n;s++){ const x=lerp(a[0],b[0],s/n), z=lerp(a[1],b[1],s/n); if(s<n&&((avoid&&avoid(x,z))||(hard&&hard(x,z)))) return Infinity; const w={h:H(x,z),n:1+0.5*vnoise(x/90+3.1,z/90-7.7,77),r:onr?onr(x,z):1}, e=step(q,w,L/n); if(e===Infinity) return Infinity; c+=e; q=w; } return c; };
  const Q=[P[0]], sc=[]; const SC=q=>sc[q]===undefined?(sc[q]=lineCost(P[q],P[q+1])):sc[q]; let i=0; while(i<P.length-1){ let best=i+1; for(let j=Math.min(P.length-1,i+7);j>i+1;j--){ let pc=0; for(let q=i;q<j;q++) pc+=SC(q); const lc=lineCost(P[i],P[j]); if(lc<Infinity&&lc<=pc*1.04){ best=j; break; } } Q.push(P[best]); i=best; yield; }
  return smooth23(Q);
}
// round the corners of a line and set its points 4 m apart
function smooth23(Q){
  for(let k=0;k<3;k++){ const O=[Q[0]]; for(let i=0;i<Q.length-1;i++){ const a=Q[i], b=Q[i+1]; if(i>0) O.push([a[0]*0.75+b[0]*0.25,a[1]*0.75+b[1]*0.25]); if(i<Q.length-2) O.push([a[0]*0.25+b[0]*0.75,a[1]*0.25+b[1]*0.75]); } O.push(Q[Q.length-1]); Q=O; }
  const out=[Q[0]]; let acc=0; for(let i=1;i<Q.length;i++){ let a=Q[i-1]; const b=Q[i]; let L=Math.hypot(b[0]-a[0],b[1]-a[1]); while(acc+L>=4){ const t=(4-acc)/L; a=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]; out.push(a); L=Math.hypot(b[0]-a[0],b[1]-a[1]); acc=0; } acc+=L; }
  const e=Q[Q.length-1], l=out[out.length-1]; if(Math.hypot(e[0]-l[0],e[1]-l[1])<1.5&&out.length>1) out.pop(); out.push(e); return out.map(p=>[r2(p[0]),r2(p[1])]);
}
// ---- where everything stands: chosen before anything is built ----
let TAKEN23=null;
// how far past its own reach a town keeps from the start. (18 Dec, the bots on seed 90210: "no town grew round your Town
// Square") A Town Square grows a town only where no other town stands within the two towns' reach and 20 m more
// (playerTown), and most players light their first fire a little way from the start, by the trees they cut. So the
// towns chosen here keep a town's reach, those 20 m and 40 m more from the start: a fire lit anywhere within 40 m of it
// has room for a town of its own. A realm founding a town later in play keeps 50 m from where the player stands, as before
const startGap23=()=>TAKEN23?cityK('town').R+20+40:50;
function world23(base){
  const S=spawnPt, sites=[], links=[]; TAKEN23=sites; const t0=performance.now();
  const free=(x,z,R,gap)=>sites.every(s=>Math.hypot(s.x-x,s.z-z)>s.R+R+gap);
  const H=heightAt, avoidOf=(a,b)=>(x,z)=>{ for(const s of sites) if(s!==a&&s!==b&&(s.x-x)*(s.x-x)+(s.z-z)*(s.z-z)<(s.R+26)*(s.R+26)) return true; return false; };
  const tryAt=(kind,x,z,from,gap,lim,find)=>{ const c=(find||findCitySite)(x,z,kind,S); if(!c||!free(c.x,c.z,cityK(kind).R,gap)||(c.h>58&&gap>200)) return null; const s={x:c.x,z:c.z,h:c.h,kind,R:cityK(kind).R,an:[]}; if(c.rv) s.rv=1; if(c.hl) s.hl=c.hl; if(from){ sites.push(s); const w=way23(from.x,from.z,s.x,s.z,H,avoidOf(from,s),lim||16000); sites.pop(); if(!w) return null; s.way=w; } return s; };
  // the four seats, each in its own quarter of the land
  const caps=FACTION_DEFS.map((d,i)=>{ const kind=d.id==='dom'?'empire':cityKindFor(d.tier), a0=base+i*1.5+(hash2(i,5,7)-0.5)*0.6, D=SPREAD23[d.id]+hash2(i,9,9)*120; let s=null;
    for(let q=0;q<9&&!s;q++){ const a=a0+(q%2?1:-1)*Math.ceil(q/2)*0.28, dd=D*(1+(q>4?0.12:0)); s=tryAt(kind,S.x+Math.cos(a)*dd,S.z+Math.sin(a)*dd,q<7&&sites.length?sites.slice().sort((m,n)=>Math.hypot(m.x-S.x-Math.cos(a)*dd,m.z-S.z-Math.sin(a)*dd)-Math.hypot(n.x-S.x-Math.cos(a)*dd,n.z-S.z-Math.sin(a)*dd))[0]:S,q<6?300:140,70000); }
    if(s){ s.fac=d.id; s.cap=true; s.grid=d.id==='sun'; sites.push(s); } return s; });
  // each realm's own towns, on the far side of its country as often as the near
  const plan={dom:['town','village'],vael:['town','village'],sun:['village'],hollow:['village']}, rest=[];
  FACTION_DEFS.forEach((d,i)=>{ const cap=caps[i]; if(!cap) return; plan[d.id].forEach((kind,k)=>{ const K=cityK(kind), out=Math.atan2(cap.z-S.z,cap.x-S.x); let s=null;
    const at=q=>{ const a=out+(k?1:-1)*(0.7+hash2(i,k+q*7,61)*1.2)+q*1.1*(k?1:-1), dd=cap.R+K.R+330+hash2(i,k+q*7,62)*230-q*8; return [cap.x+Math.cos(a)*dd,cap.z+Math.sin(a)*dd]; };
    // (world version 24) first, near the places it would be looked for, a river running past: a town is set astride it
    if(GEN>=24&&d.id!=='sun'&&RIV24[kind]) for(let q=0;q<4&&!s;q++) s=tryAt(kind,...at(q),cap,270,undefined,findRiverSite24);
    // (world version 25) then, for a village, the side of a hill running evenly past: no more than two in a world
    if(GEN>=25&&d.id!=='sun'&&kind==='village'&&sites.filter(o=>o.hl).length<2) for(let q=0;q<4&&!s;q++) s=tryAt(kind,...at(q),cap,270,undefined,findHillSite25);
    for(let q=0;q<10&&!s;q++) s=tryAt(kind,...at(q),cap,q<7?270:170);
    if(s){ s.fac=d.id; s.grid=d.id==='sun'; sites.push(s); rest.push(s); } }); });
  // which towns a road joins: neighbours with no third town between them; every town gets two ways out where the land lets it
  const N=sites.length, D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), E=[]; for(let i=0;i<N;i++) for(let j=i+1;j<N;j++){ const d=D(sites[i],sites[j]); if(!sites.some((s,k)=>k!==i&&k!==j&&Math.max(D(s,sites[i]),D(s,sites[j]))<d*0.94)) E.push([d,i,j]); } E.sort((a,b)=>a[0]-b[0]);
  const deg=new Array(N).fill(0), par=sites.map((_,i)=>i), fnd=i=>{ while(par[i]!==i) i=par[i]; return i; }, tried=new Set();
  const link=(i,j,lim)=>{ const k=Math.min(i,j)+'_'+Math.max(i,j); if(tried.has(k)) return false; tried.add(k); const a=sites[i], b=sites[j], w=way23(a.x,a.z,b.x,b.z,H,avoidOf(a,b),lim||26000); if(!w) return false; links.push({i,j,w,d:w.length*4}); deg[i]++; deg[j]++; par[fnd(i)]=fnd(j); return true; };
  for(const [d,i,j] of E) if(d<1900||fnd(i)!==fnd(j)) link(i,j);
  // any town left out, and any with a single road, reaches for the next nearest
  for(let g=0;g<14;g++){ let b=null; for(let i=0;i<N;i++) for(let j=i+1;j<N;j++){ if(fnd(i)===fnd(j)||tried.has('far'+i+'_'+j)) continue; const d=D(sites[i],sites[j]); if(!b||d<b[0]) b=[d,i,j]; } if(!b) break; tried.add('far'+b[1]+'_'+b[2]); tried.delete(b[1]+'_'+b[2]); link(b[1],b[2],120000); }
  for(let i=0;i<N;i++) if(deg[i]<2) for(const [,j] of sites.map((s,j)=>[D(s,sites[i]),j]).filter(p=>p[1]!==i&&p[0]<1500).sort((a,b)=>a[0]-b[0]).slice(0,4)) if(link(i,j)) break;
  // the gates: where each way crosses the town's edge. A castle's south street takes the way nearest to it; ways that come in close together share a gate
  const bear=(s,w,rev)=>{ const P=rev?w.slice().reverse():w; for(const p of P){ const dx=p[0]-s.x, dz=p[1]-s.z; if(Math.hypot(dx,dz)>s.R+46) return Math.atan2(dz,dx); } const e=P[P.length-1]; return Math.atan2(e[1]-s.z,e[0]-s.x); };
  sites.forEach((s,i)=>{ const B=[]; for(const l of links) if(l.i===i||l.j===i) B.push({l,a:ang23(bear(s,l.w,l.j===i))}); const cas=!!cityK(s.kind).castle, A=cas?[Math.PI/2]:[], sep=s.kind==='village'?0.9:s.kind==='town'?0.95:0.62;
    if(s.grid){ const Q=[Math.PI/2,Math.PI,Math.PI*1.5,0]; for(const b of B) b.g=Q.slice().sort((p,q)=>angd23(p,b.a)-angd23(q,b.a))[0]; for(const b of B) if(!A.some(a=>angd23(a,b.g)<0.1)) A.push(b.g); if(A.length===1) A.push(ang23(A[0]+Math.PI)); }
    else { if(cas&&B.length){ const b=B.slice().sort((p,q)=>angd23(p.a,Math.PI/2)-angd23(q.a,Math.PI/2))[0]; if(angd23(b.a,Math.PI/2)<1.25) b.g=Math.PI/2; }
      for(const b of B){ if(b.g!==undefined) continue; let n=null, nd=9; for(const a of A){ const d=angd23(a,b.a); if(d<nd){ nd=d; n=a; } } if(nd<sep) b.g=n; else { A.push(b.a); b.g=b.a; } }
      if(A.length<2&&s.kind!=='village') A.push(ang23(A[0]+Math.PI+(hash2(Math.round(s.x),3,9)-0.5)*0.8)); }
    if(s.rv) riverGates24(s,A,B);
    s.an=A.map(a=>Math.round(a*1e4)/1e4); for(const b of B) if(b.l.i===i) b.l.gi=b.g; else b.l.gj=b.g; });
  TAKEN23=null; world23.ms=Math.round(performance.now()-t0); for(const l of links) delete l.w;
  return {caps,rest,sites,links};
}
// ---- the end of a town's street, and the straight run out of its gate ----
function exits23(c){ if(c._ex23) return c._ex23; const E=[], g=c.gates.filter(g=>g.ring!=='inner'); if(g.length) for(const q of g) E.push({x:q.x,z:q.z,ux:Math.cos(q.a),uz:Math.sin(q.a),a:q.a}); else for(const a of c.angles) E.push({x:c.x+Math.cos(a)*(c.R-4),z:c.z+Math.sin(a)*(c.R-4),ux:Math.cos(a),uz:Math.sin(a),a}); return c._ex23=E; }
const run23=c=>c.site==='lake'?78:c.K.wallH?34:24;
function out23(c,e){ const n=Math.ceil(run23(c)/4), P=[]; for(let i=0;i<=n;i++) P.push([r2(e.x+e.ux*i*4),r2(e.z+e.uz*i*4)]); return P; }
function exitTo23(c,a,tx,tz){ let b=null, bs=1e9; for(const e of exits23(c)){ const s=a!==undefined?angd23(e.a,a):-((tx-e.x)*e.ux+(tz-e.z)*e.uz)/(Math.hypot(tx-e.x,tz-e.z)||1); if(s<bs){ bs=s; b=e; } } return b; }
// lay a road: {a, b: towns by number, ga, gb: the gates} or {x, z: from here to the nearest road, or to tx, tz}
function* road23Gen(job){
  const avoid=(x,z)=>{ for(const c of CITIES){ const r=(c.grid?c.gS*1.2:c.R)+14, dx=x-c.x, dz=z-c.z; if(dx*dx+dz*dz<r*r&&!(c.grid&&Math.max(Math.abs(dx),Math.abs(dz))>c.gS+16)) return true; } const i=Math.round(x/CELL), j=Math.round(z/CELL); if(colFeat(i,j)&&featBlocks(i,j)) return true; return structs.length?near23(x,z):false; };
  const near23=(x,z)=>{ for(const s of structs) if(s.type!=='vent'&&!s.city&&Math.abs(s.x-x)<9&&Math.abs(s.z-z)<9&&!(s.x===job.x&&s.z===job.z)&&!(s.x===job.tx&&s.z===job.tz)) return true; return false; };
  const onr=(x,z)=>{ const i=Math.round(x/CELL), j=Math.round(z/CELL); let on=1; for(const [a,b] of [[0,0],[2,0],[-2,0],[0,2],[0,-2],[4,0],[-4,0],[0,4],[0,-4]]){ const k=gk(i+a,j+b), v=roadH.get(k); if(v&&v[3]) return Math.abs(v[0]-heightAt((i+a)*CELL,(j+b)*CELL))>1.5?45:4; if(a*a+b*b<9&&trails.has(k)) on=0.5; } return on; };   // (a mountain trail's shelf is crossed, never followed)
  let pre=null, post=null, s, t; const A=job.a!==undefined?CITIES[job.a]:cityOf(job.x,job.z,4); let B=job.b!==undefined?CITIES[job.b]:job.tx!==undefined?cityOf(job.tx,job.tz,4):null;
  // (the nearest road that isn't this town's own street end, nor within 40 m of a place in skip)
  const nearest=skip=>{ let bd=1e9, b=null; for(const r of roads){ if(r.mtn) continue; for(let k=0;k<r.pts.length;k+=3){ const p=r.pts[k], d=Math.hypot(p[0]-job.x,p[1]-job.z); if(d<bd&&!(A&&Math.hypot(p[0]-A.x,p[1]-A.z)<A.R+60)&&!skip.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<40)){ bd=d; b=p; } } } return [b,bd]; };
  if(job.b===undefined&&job.tx===undefined){ // to the nearest road that isn't this town's own street end
    let bd; [t,bd]=nearest([]);
    if(!t||bd<9) return; if(bd>1500) return; }
  else t=B?[B.x,B.z]:[job.tx,job.tz];
  if(A){ const e=exitTo23(A,job.ga,t[0],t[1]); if(!e) return; pre=out23(A,e); s=pre[pre.length-1]; } else s=[job.x,job.z];
  if(B&&B!==A){ const e=exitTo23(B,job.gb,s[0],s[1]); if(e){ post=out23(B,e).reverse(); t=post[0]; } }
  // (18 Dec) from a mountain path's foot the road is first laid and eased on trial (spurStep23). One with a step in it is
  // searched for again, three times at most, round the place where the step was; a step by the foot sets it off another
  // way, straight for 16 m (a quarter turn one way, then the other, then straight back); a step where it meets the road
  // takes it to another road. Then the foot is left without a road
  const holes=[], skip=[], hard=(x,z)=>holes.some(h=>(h[0]-x)*(h[0]-x)+(h[1]-z)*(h[1]-z)<100); let away=null, turn=0;
  for(let tries=0;;tries++){
  const w=yield* way23Gen(s[0],s[1],t[0],t[1],heightAt,avoid,job.join||job.b!==undefined?150000:60000,onr,holes.length?hard:undefined); if(!w) return; yield;
  // (where the straight run from a gate meets the open road, one easy curve and no corner)
  const ease=(P,Q)=>{ const k=Math.min(6,P.length-3,Q.length-2); if(k<2) return P.slice(0,-1).concat(Q); const a=P[P.length-1-k], c=P[P.length-1], b=Q[k], M=[]; const n=Math.max(3,Math.round((Math.hypot(c[0]-a[0],c[1]-a[1])+Math.hypot(b[0]-c[0],b[1]-c[1]))/4.4)); for(let i=1;i<n;i++){ const u=i/n, v=1-u; M.push([r2(v*v*a[0]+2*u*v*c[0]+u*u*b[0]),r2(v*v*a[1]+2*u*v*c[1]+u*u*b[1])]); } return P.slice(0,P.length-k).concat(M,Q.slice(k)); };
  let full=pre?ease(pre,w):w; if(post) full=ease(full,post);
  // where it runs along a road already laid, that road serves: only the stretches on new ground are laid
  const G=new Map(), gk8=(x,z)=>Math.floor(x/8)*100003+Math.floor(z/8); for(const r of roads){ if(r.mtn) continue; r.pts.forEach(p=>{ const k=gk8(p[0],p[1]); let L=G.get(k); if(!L){ L=[]; G.set(k,L); } L.push(p); }); }
  const hit=p=>{ let b=null, bd=9.5; for(let a=-2;a<=2;a++) for(let q=-2;q<=2;q++){ const L=G.get((Math.floor(p[0]/8)+a)*100003+Math.floor(p[1]/8)+q); if(L) for(const o of L){ const d=Math.hypot(o[0]-p[0],o[1]-p[1]); if(d<bd){ bd=d; b=o; } } } return b; };
  const on=full.map(hit), runs=[]; let a=-1; for(let k=0;k<=full.length;k++){ const free=k<full.length&&!on[k]; if(free&&a<0) a=k; else if(!free&&a>=0){ runs.push([a,k-1]); a=-1; } }
  // (a touch of road shorter than 40 m is a crossing, not a shared way)
  const M=[]; for(const q of runs){ const l=M[M.length-1]; if(l&&q[0]-l[1]<10) l[1]=q[1]; else M.push(q.slice()); }
  const lay=[]; for(const [i0,i1] of M){ if(i1-i0<4) continue; const P=full.slice(i0,i1+1); if(i0>0&&on[i0-1]) P.unshift(on[i0-1]); if(i1<full.length-1&&on[i1+1]) P.push(on[i1+1]); lay.push(P); }
  if(job.foot){ let bad=null; for(const P of lay){ bad=yield* spurStep23(P); if(bad) break; } if(bad){ spurStep23.n=(spurStep23.n||0)+1; if(spurStep23.log) spurStep23.log.push({x:job.x,z:job.z,t:tries,bad:bad.map(Math.round),to:t.map(Math.round),from:s.map(Math.round),n:full.length,lay:lay.map(P=>P.length)}); if(tries>=3){ spurStep23.lost=(spurStep23.lost||0)+1; return; } holes.push(bad);
    if(!A&&Math.hypot(bad[0]-job.x,bad[1]-job.z)<24){ if(away===null) away=Math.atan2(bad[1]-job.z,bad[0]-job.x); const a=away+[Math.PI/2,-Math.PI/2,Math.PI][Math.min(2,turn++)]; pre=[]; for(let i=0;i<=4;i++) pre.push([r2(job.x+Math.cos(a)*i*4),r2(job.z+Math.sin(a)*i*4)]); s=pre[4]; }
    else if(Math.hypot(bad[0]-t[0],bad[1]-t[1])<24){ skip.push(bad); const [n,bd]=nearest(skip); if(!n||bd>1500){ spurStep23.lost=(spurStep23.lost||0)+1; return; } t=n; }
    yield; continue; } yield; }
  for(const P of lay){ const r=addRoad(P,A?[A.x,A.z]:[job.x,job.z]); if(job.b!==undefined) r.hw=1; }
  return; }
}
// ---- (18 Dec) a road tried before it is laid ----
// Seed 909's road from a mountain path's foot stepped 4.6 m down onto another path's shelf four metres off; seed 3's
// crossed a stack of one path's hairpins; seed 17's climbed the bank its own path's foot was cut into (the bots' roads
// test: 11 cliffs on 6 of 21 seeds, every one on such a road). The way was found across the bare land on a 12 m grid, blind
// to the shelves the paths cut, and no road paints over a shelf or eases it. So the road is laid on trial and eased as the
// roads are once all are laid (smoothGen: a cell within 0.75 m of each neighbour, a path's shelf, a town's ground and the
// roads already there standing as they are), the ground along it measured, and the land put back as it was. Returns the
// first place with a step a walker could not climb (more than a metre in a metre) or a cliff by the bots' roads test (more
// than 2.2 m and steeper than 1 in 1 between two of its points), or null.
// A road laid over open land is smooth by its making (its height an average along it, level across), so a step can only be
// where it comes near something already there: a road, a path's shelf, a town. Only those stretches are tried, each with
// 48 m of the road either side, a stretch of 40 points a slice (a whole road at once took up to 90 ms, and roads are laid while you play)
function* spurStep23(P){
  const O=[[0,0],[4,0],[-4,0],[0,4],[0,-4],[3,3],[3,-3],[-3,3],[-3,-3],[8,0],[-8,0],[0,8],[0,-8],[6,6],[6,-6],[-6,6],[-6,-6]];
  const near=([x,z])=>(CITIES.length&&cityOf(x,z,12))||O.some(([a,b])=>roadH.has(gk(Math.round((x+a)/CELL),Math.round((z+b)/CELL))));
  const W=[]; for(let k=0;k<P.length;k++) if(near(P[k])){ const a=Math.max(0,k-12), b=Math.min(P.length-1,k+12), l=W[W.length-1]; if(l&&a<=l[1]+1) l[1]=b; else W.push([a,b]); }
  // (measured 40 points at a time, but for the 8 at either end where it was cut out of the road: a stretch's own height is
  // the road's only six points in from a cut, and the ground at a point is laid from the road 7 m round it)
  let bad=null; for(const [a,b] of W){ const lo=a?a+8:0, hi=b<P.length-1?b-8:b;
    for(let c=lo;c<hi;c+=40){ const e=Math.min(hi,c+40), s0=Math.max(a,c-8), s1=Math.min(b,e+8), t0=performance.now();
    bad=spurPart23(P.slice(s0,s1+1),c-s0,s1-e);
    const ms=performance.now()-t0; spurStep23.ms=(spurStep23.ms||0)+ms; spurStep23.max=Math.max(spurStep23.max||0,ms); spurStep23.calls=(spurStep23.calls||0)+1; if(spurStep23.all) spurStep23.all.push(ms);
    if(bad) return bad; yield; } }
  return null;
}
// (one stretch: laid, eased, measured but for m0 points at its start and m1 at its end, and taken up again)
function spurPart23(P,m0,m1){
  const snap=new Map(), SH=ROAD_SH;
  for(let k=0;k<P.length-1;k++){ const [ax,az]=P[k], [bx,bz]=P[k+1];
    for(let i=Math.floor((Math.min(ax,bx)-SH)/CELL);i<=Math.ceil((Math.max(ax,bx)+SH)/CELL);i++) for(let j=Math.floor((Math.min(az,bz)-SH)/CELL);j<=Math.ceil((Math.max(az,bz)+SH)/CELL);j++){ const q=gk(i,j); if(!snap.has(q)) snap.set(q,roadH.get(q)); } }
  flattenRoad(P,null,false);
  const C=[], at=new Map(); for(const [q,o] of snap){ const v=roadH.get(q); if(v&&v!==o&&!v[3]&&v[1]>=0.3){ at.set(q,C.length); C.push(q); } }
  const N=C.length, val=new Float64Array(N), nb=new Int32Array(N*4), fx=new Float64Array(N*4), D4=[[1,0],[0,1],[-1,0],[0,-1]];
  for(let n=0;n<N;n++){ val[n]=roadH.get(C[n])[0]; const [i,j]=gkDecode(C[n]);
    for(let d=0;d<4;d++){ const q=gk(i+D4[d][0],j+D4[d][1]), m=at.get(q); nb[n*4+d]=m===undefined?-1:m; fx[n*4+d]=NaN;
      if(m===undefined){ const v=roadH.get(q), x=(i+D4[d][0])*CELL, z=(j+D4[d][1])*CELL; if(v&&!v[3]&&v[1]>=0.3) fx[n*4+d]=v[0]; else if((v&&v[3]&&v[1]>=0.3)||(CITIES.length&&cityOf(x,z,10))) fx[n*4+d]=groundAt(x,z); } } }
  for(let it=0;it<200;it++){ let moved=0;
    for(let n=0;n<N;n++) for(let d=0;d<4;d++){ const m=nb[n*4+d], hn=m<0?fx[n*4+d]:val[m]; if(hn!==hn) continue; const diff=val[n]-hn; if(Math.abs(diff)<=0.75) continue;
      const ex=(Math.abs(diff)-0.75)*Math.sign(diff); if(m<0) val[n]-=ex; else { val[n]-=ex/2; val[m]+=ex/2; } moved++; }
    if(!moved) break; }
  for(let n=0;n<N;n++) roadH.get(C[n])[0]=val[n];
  let bad=null; const town=(x,z)=>CITIES.some(c=>Math.hypot(c.x-x,c.z-z)<c.R+4);
  for(let k=m0+1;k<P.length-m1&&!bad;k++){ const [ax,az]=P[k-1], [bx,bz]=P[k]; if(town(ax,az)||town(bx,bz)) continue;
    const L=Math.hypot(bx-ax,bz-az)||1, ga=groundAt(ax,az), gb=groundAt(bx,bz); if(Math.abs(gb-ga)>2.2&&Math.abs(gb-ga)/L>1.0){ bad=[bx,bz]; break; }
    const n=Math.max(1,Math.ceil(L)); let g0=ga; for(let s=1;s<=n;s++){ const x=lerp(ax,bx,s/n), z=lerp(az,bz,s/n), g=groundAt(x,z); if(Math.abs(g-g0)>L/n){ bad=[x,z]; break; } g0=g; } }
  for(const [q,o] of snap){ if(o===undefined) roadH.delete(q); else roadH.set(q,o); } psCache.clear();
  return bad;
}
// ---- the way by road, for carts, armies and travellers: along the roads themselves, and through the gates ----
let NET23=null;
function net23(){
  let k=CITIES.length*1e6; for(const r of roads) if(!r.mtn) k+=r.pts.length; if(NET23&&NET23.k===k&&NET23.r===roads) return NET23;
  const P=[], adj=[], G=new Map(), kk=(x,z)=>Math.floor(x/10)*100003+Math.floor(z/10); roads.forEach((r,ri)=>{ if(r.mtn) return; r.pts.forEach((p,i)=>{ const n=P.length; P.push([p[0],p[1],ri]); adj.push([]); if(i){ const d=Math.hypot(p[0]-P[n-1][0],p[1]-P[n-1][1]); adj[n].push([n-1,d]); adj[n-1].push([n,d]); } const q=kk(p[0],p[1]); let L=G.get(q); if(!L){ L=[]; G.set(q,L); } L.push(n); }); });
  for(let n=0;n<P.length;n++){ const i=Math.floor(P[n][0]/10), j=Math.floor(P[n][1]/10); for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const L=G.get((i+a)*100003+j+b); if(L) for(const m of L) if(m>n&&P[m][2]!==P[n][2]){ const d=Math.hypot(P[m][0]-P[n][0],P[m][1]-P[n][1]); if(d<9){ adj[n].push([m,d]); adj[m].push([n,d]); } } } }
  // a road runs on through a town: in at one gate, along its streets and out at another
  const at=(x,z)=>{ let b=-1, bd=10; const i=Math.floor(x/10), j=Math.floor(z/10); for(let a=-1;a<=1;a++) for(let q=-1;q<=1;q++){ const L=G.get((i+a)*100003+j+q); if(L) for(const n of L){ const d=Math.hypot(P[n][0]-x,P[n][1]-z); if(d<bd){ bd=d; b=n; } } } return b; };
  CITIES.forEach((c,ci)=>{ const X=[]; for(const e of exits23(c)){ const n=at(e.x+e.ux*12,e.z+e.uz*12); if(n>=0) X.push([n,e]); } for(const a of X) for(const b of X) if(a!==b) adj[a[0]].push([b[0],1.15*(Math.hypot(a[1].x-c.anchor.x,a[1].z-c.anchor.z)+Math.hypot(b[1].x-c.anchor.x,b[1].z-c.anchor.z)),ci,a[1],b[1]]); });
  return NET23={k,r:roads,P,adj,G,kk};
}
function streets23(c,fx,fz,tx,tz){ const N=c.nodes; if(!N.length) return null; let s=-1,t=-1,sd=1e9,td=1e9; N.forEach((p,i)=>{ const a=Math.hypot(p.x-fx,p.z-fz), b=Math.hypot(p.x-tx,p.z-tz); if(a<sd){ sd=a; s=i; } if(b<td){ td=b; t=i; } });
  const D=new Map([[s,0]]), C=new Map(), H=new Heap(); H.push([0,s]); while(H.size){ const [d,i]=H.pop(); if(d>D.get(i)) continue; if(i===t) break; for(const [j,l] of N[i].adj){ const q=d+l; if(!D.has(j)||q<D.get(j)){ D.set(j,q); C.set(j,i); H.push([q,j]); } } }
  if(!D.has(t)) return null; const out=[]; for(let k=t;k!==undefined;k=C.get(k)) out.push([N[k].x,N[k].z]); return out.reverse(); }
function byRoad23(x0,z0,x1,z1){
  const W=net23(); if(W.P.length<2) return null; const A=cityOf(x0,z0,4), B=cityOf(x1,z1,4); if(A&&A===B) return null;
  const ends=(c,x,z)=>{ const out=[]; if(c){ for(const e of exits23(c)){ const p=near(e.x+e.ux*12,e.z+e.uz*12,10); if(p>=0) out.push([p,Math.hypot(e.x-c.anchor.x,e.z-c.anchor.z)*1.15,e]); } } else { const p=near(x,z,240); if(p>=0) out.push([p,Math.hypot(W.P[p][0]-x,W.P[p][1]-z)*1.5,null]); } return out; };
  const near=(x,z,r)=>{ let b=-1, bd=r; const i=Math.floor(x/10), j=Math.floor(z/10), m=Math.ceil(r/10); for(let a=-m;a<=m;a++) for(let q=-m;q<=m;q++){ const L=W.G.get((i+a)*100003+j+q); if(L) for(const n of L){ const d=Math.hypot(W.P[n][0]-x,W.P[n][1]-z); if(d<bd){ bd=d; b=n; } } } return b; };
  const S=ends(A,x0,z0), T=ends(B,x1,z1); if(!S.length||!T.length) return null; const goal=new Map(T.map(t=>[t[0],t])), D=new Map(), C=new Map(), H=new Heap(), src=new Map();
  for(const s of S){ D.set(s[0],s[1]); src.set(s[0],s); H.push([s[1],s[0]]); } let best=1e12, bt=null;
  while(H.size){ const [d,i]=H.pop(); if(d>D.get(i)) continue; if(d>=best) break; const t=goal.get(i); if(t&&d+t[1]<best){ best=d+t[1]; bt=t; } for(const g of W.adj[i]){ const j=g[0], q=d+g[1]; if(!D.has(j)||q<D.get(j)){ D.set(j,q); C.set(j,[i,g]); src.delete(j); H.push([q,j]); } } }
  if(!bt) return null; let M=[], k=bt[0], k0=k; while(k!==undefined){ M.push([W.P[k][0],W.P[k][1]]); k0=k; const u=C.get(k); if(u&&u[1].length>2){ const c=CITIES[u[1][2]], a=u[1][3], b=u[1][4], s=streets23(c,a.x,a.z,b.x,b.z); if(s) for(let i=s.length-1;i>=0;i--) M.push(Object.assign(s[i],{in:1})); } k=u?u[0]:undefined; } M.reverse();
  const s0=S.find(s=>s[0]===k0)||S[0];
  if(A){ const p=streets23(A,A.anchor.x,A.anchor.z,s0[2].x+s0[2].ux*9,s0[2].z+s0[2].uz*9); M=(p||[[A.anchor.x,A.anchor.z]]).concat(M.filter(q=>q.in||Math.hypot(q[0]-A.x,q[1]-A.z)>A.R+10)); } else { const a=astar(x0,z0,M[0][0],M[0][1],'near',9000); if(!a) return null; M=a.concat(M.slice(1)); }
  if(B){ const p=streets23(B,bt[2].x+bt[2].ux*9,bt[2].z+bt[2].uz*9,B.anchor.x,B.anchor.z); M=M.filter(q=>q.in||Math.hypot(q[0]-B.x,q[1]-B.z)>B.R+10).concat(p||[[B.anchor.x,B.anchor.z]]); } else { const e=M[M.length-1], a=astar(e[0],e[1],x1,z1,'near',9000); if(!a) return null; M=M.concat(a.slice(1)); }
  return M;
}
// a town founded later: one gate toward the road it will be joined by, and others away from it
function found23(x,z,kind,fac){
  // raised where roads already run: its gates stand where they cross its edge
  const R1=cityK(kind).R+18, X=[]; for(const r of roads){ if(r.mtn) continue; for(let k=1;k<r.pts.length;k++){ const a=r.pts[k-1], q=r.pts[k], da=Math.hypot(a[0]-x,a[1]-z)-R1, dq=Math.hypot(q[0]-x,q[1]-z)-R1; if(da*dq<0){ const g=ang23(Math.atan2(q[1]-z,q[0]-x)); if(X.length<5&&X.every(o=>angd23(o,g)>0.9)) X.push(g); } } }
  let b=null, bd=1e9; for(const r of roads){ if(r.mtn) continue; for(let k=0;k<r.pts.length;k+=4){ const d=Math.hypot(r.pts[k][0]-x,r.pts[k][1]-z); if(d<bd){ bd=d; b=r.pts[k]; } } }
  if(!b){ const c=CITIES.slice().sort((p,q)=>Math.hypot(p.x-x,p.z-z)-Math.hypot(q.x-x,q.z-z))[0]; b=c?[c.x,c.z]:[x+1,z]; }
  const a=X.length?X[0]:ang23(Math.atan2(b[1]-z,b[0]-x)), K=cityK(kind), A=K.castle?[Math.PI/2]:[]; if(!K.castle||angd23(a,Math.PI/2)>0.8) A.push(a); const h=hash2(Math.round(x),Math.round(z),77);
  for(const g of X) if(A.every(q=>angd23(q,g)>0.85)) A.push(g); if(A.length<2) A.push(ang23(A[0]+Math.PI+(h-0.5)*0.7)); if(kind!=='village'&&A.length<3){ const c=ang23(A[0]+Math.PI/2*(h<0.5?1:-1)); if(A.every(q=>angd23(q,c)>0.7)) A.push(c); }
  const grid=fac==='sun'; return {an:(grid?[...new Set(A.map(q=>Math.round(q/(Math.PI/2))%4))].map(q=>q*Math.PI/2):A).map(q=>Math.round(q*1e4)/1e4),grid};
}
// the roads a new town stands on are taken up inside its walls, and met again at its gates
function cutRoads23(c){
  if(!c||!c.v23) return; const R=c.R+6, R2=(c.R+10)*(c.R+10); let any=false; const add=[];
  for(const r of roads){ if(r.mtn) continue; const runs=[]; let q=[]; for(const p of r.pts){ if(Math.hypot(p[0]-c.x,p[1]-c.z)>R) q.push(p); else if(q.length){ runs.push(q); q=[]; } } if(q.length) runs.push(q); if(runs.length===1&&runs[0].length===r.pts.length) continue; any=true; const L=runs.filter(o=>o.length>3).sort((a,b)=>b.length-a.length); r.pts=L[0]||[]; for(const o of L.slice(1)) add.push({pts:o,from:r.from}); }
  if(any){ for(let i=roads.length-1;i>=0;i--) if(!roads[i].mtn&&roads[i].pts.length<2) roads.splice(i,1); roads.push(...add); for(const k of [...roadH.keys()]){ const ij=gkDecode(k), x=ij[0]*CELL-c.x, z=ij[1]*CELL-c.z; if(x*x+z*z<R2){ roadH.delete(k); trails.delete(k); } } hcache.clear(); roadsDirty(c); routeCache.clear(); signFor=-1; BIGMAP.roadKey=''; }
  roadSpurs=false; NET23=null; }
// the realms' towns, raised where the plan put them
function towns23(W){
  for(const s of W.rest){ const d=FACTION_DEFS.find(f=>f.id===s.fac);
    const city=makeCity(s.x,s.z,s.kind,s.h,null,0,{an:s.an,grid:s.grid,rv:s.rv,hl:s.hl}); barCity(city); hcache.clear(); clearCityGround(city);
    const t=addStruct('tower',s.x,s.z,{fac:d.id,tier:s.kind==='town'?3:2,city}); city.t=t; s.city=city; cityLayout(city); buildCityMesh(city); updateClaim(t,true);
    const at=()=>city.nodes.length?city.nodes[(Math.random()*city.nodes.length)|0]:city;
    for(let n=0;n<(s.kind==='town'?4:2);n++){ const p=at(); spawnUnit('soldier',d.id,p.x,p.z,'patrol'); }
    for(let n=0;n<3;n++){ const p=at(); spawnUnit('villager',d.id,p.x,p.z); } }
}
