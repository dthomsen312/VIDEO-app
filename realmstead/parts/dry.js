// ================= water only where water is (edits153) =================
// (the owner, 27 December: "when I'm digging down, I don't see water at water level if I'm on land ... make it so that the water is
// only generated where water should be generated") The water's level is one plane under the whole world. There is water under it where
// the land as made lies lower (the sea, rivers, ponds), and where a way open under the level leads on from there: a trench dug from a
// river fills as far as it goes. Every other hollow is dry: a pit on dry land, a clay pit, a cave however deep.
// DRY.wet: the points of the ground's own grid (k3), in ground dug or hollow, that water has run to. Each page works them out from the
// ground alone, so all pages agree and nothing of it is sent or saved. DRY.cand: the columns dug, packed or levelled at the water's level.
const DRY={N:256,wet:new Set(),cand:new Set(),q:[],job:null,gen:null,full:true,box:null,i0:0,j0:0,feats:-1,sm:false,data:null,back:null,tex:null};
DRY.data=new Uint8Array(DRY.N*DRY.N).fill(255); DRY.back=new Uint8Array(DRY.N*DRY.N);
DRY.tex=new THREE.DataTexture(DRY.data,DRY.N,DRY.N,THREE.LuminanceFormat); DRY.tex.magFilter=DRY.tex.minFilter=THREE.LinearFilter; DRY.tex.generateMipmaps=false; DRY.tex.needsUpdate=true;
// the points beside a point: joined by an edge of the six tetrahedra each cell of the ground is split in
const WDIR=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1]]; for(let n=0;n<7;n++) WDIR.push(WDIR[n].map(v=>-v));
const madeH=(i,j)=>terra.size?gridH(i,j)-(terra.get(gk(i,j))||0):gridH(i,j);
// a point at or under the water's level (k 0 is the level): in the water of the land as made; in any water
const natWet=(i,k,j)=>{ const m=madeH(i,j); return m<0&&k*VC>m&&pointS(i,k,j)<0; };
const wetPt=(i,k,j)=>DRY.wet.has(k3(i,k,j))||natWet(i,k,j);
const natBy=(i,k,j)=>{ for(const d of WDIR) if(k+d[1]<=0&&natWet(i+d[0],k+d[1],j+d[2])) return true; return false; };
const wetBy=(i,k,j)=>{ for(const d of WDIR) if(k+d[1]<=0&&wetPt(i+d[0],k+d[1],j+d[2])) return true; return false; };
// from one point the water runs on to every open one beside it
function wetOn(i,k,j,W,q,seen){ for(const d of WDIR){ const b=k+d[1]; if(b>0) continue; const a=i+d[0], c=j+d[2], key=k3(a,b,c); if(W.has(key)||pointS(a,b,c)>=0||natWet(a,b,c)) continue; W.add(key); q.push(a,b,c); if(seen) wetBox(a,c); } }
function wetBox(i,j){ const B=DRY.box; if(!B) DRY.box=[i,i,j,j]; else { if(i<B[0]) B[0]=i; if(i>B[1]) B[1]=i; if(j<B[2]) B[2]=j; if(j>B[3]) B[3]=j; } }
function wetRun(t){ const q=DRY.q; let n=0; while(q.length){ const j=q.pop(), k=q.pop(), i=q.pop(); wetOn(i,k,j,DRY.wet,q,true); if((++n&15)===0&&performance.now()>t) return; } }
// ground changed at these points ([i,k,j]): opened ones beside water fill, and it runs on; one filled in may have shut water off from
// what lay behind it, so all that water had run to is gone over again from where it comes in (a slice a frame)
function wetDug(L){ DRY.fk=NaN; const W=DRY.wet, all=!!DRY.job&&DRY.job.all; let shut=!!DRY.job;
  for(const e of L){ const i=e[0], k=e[1], j=e[2]; if(!(k<=0)||!Number.isFinite(i+j)) continue; if(k===0) DRY.cand.add(gk(i,j)); wetBox(i,j); const key=k3(i,k,j);
    if(pointS(i,k,j)<0){ if(!W.has(key)&&!natWet(i,k,j)&&wetBy(i,k,j)){ W.add(key); DRY.q.push(i,k,j); } }
    else if(W.delete(key)) shut=true; else if(W.size){ const m=madeH(i,j); if(m<0&&k*VC>m) shut=true; } }
  wetRun(performance.now()+1.5); if(shut) wetJobNew(all?wetPts():wetKeys(),all); dryBox(); }
function wetCols(L){ psCache.clear(); const P=[]; for(const e of L){ if(!Number.isFinite(e[0]+e[1])) continue; for(let k=0;k>-5;k--) P.push([e[0],k,e[1]]); } wetDug(P); }
const wetAt=key=>{ const k=key%1024-512, a=gkDecode((key-k-512)/1024); return [a[0],k,a[1]]; };
function* wetKeys(){ for(const key of DRY.wet) yield wetAt(key); }
function* wetPts(){ for(const key of edits.keys()){ const p=wetAt(key); if(p[1]>0) continue; if(p[1]===0) DRY.cand.add(gk(p[0],p[2])); yield p; }
  for(const [g,v] of terra){ if(v>=0) continue; const a=gkDecode(g); DRY.cand.add(g); for(let k=0;k>-5;k--) yield [a[0],k,a[1]]; } }
function wetJobNew(it,all){ DRY.job={it,all:!!all,W:new Set(),q:[]}; }
function wetJob(t){ const J=DRY.job, W=J.W, q=J.q; let n=0;
  for(;;){ if(q.length){ const j=q.pop(), k=q.pop(), i=q.pop(); wetOn(i,k,j,W,q); }
    else { const r=J.it.next(); if(r.done) break; const p=r.value, key=k3(p[0],p[1],p[2]); if(!W.has(key)&&pointS(p[0],p[1],p[2])<0&&!natWet(p[0],p[1],p[2])&&natBy(p[0],p[1],p[2])){ W.add(key); q.push(p[0],p[1],p[2]); } }
    if((++n&15)===0&&performance.now()>t) return; }
  DRY.job=null; for(const key of DRY.wet) if(!W.has(key)){ const p=wetAt(key); wetBox(p[0],p[2]); } for(const key of W) if(!DRY.wet.has(key)){ const p=wetAt(key); wetBox(p[0],p[2]); }
  DRY.wet=W; DRY.fk=NaN; dryBox(); }
// the whole of it afresh: a world loaded (at once), its roads laid (slow: a slice a frame)
function wetAll(slow){ DRY.q.length=0; if(!slow){ DRY.wet.clear(); DRY.cand.clear(); } wetJobNew(wetPts(),true); if(!slow) wetJob(Infinity); DRY.full=true; }
function dryReset(){ const D=DRY; D.fk=NaN; D.wet.clear(); D.cand.clear(); D.q.length=0; D.job=D.gen=D.box=null; D.full=true; D.sm=false; D.feats=-1; D.data.fill(255); D.tex.needsUpdate=true; WATR.U.uDry.value.w=0; }
// where the water is left undrawn: a map of the columns round you (512 m across), 0 at a dry hollow open at the water's level and at the
// ground right round it, 255 elsewhere; the water's shader leaves out what falls on 0
function* dryFill(D,i0,j0,ia,ib,ja,jb){ const N=DRY.N; ia=Math.max(ia,i0); ib=Math.min(ib,i0+N-1); ja=Math.max(ja,j0); jb=Math.min(jb,j0+N-1); if(ia>ib||ja>jb) return 0; let m=0, n=0;
  for(let j=ja;j<=jb;j++) D.fill(255,(j-j0)*N+ia-i0,(j-j0)*N+ib-i0+1);
  const put=(i,j)=>{ if(i<ia-1||i>ib+1||j<ja-1||j>jb+1||pointS(i,0,j)>=0||wetPt(i,0,j)) return; m++; n+=8;
    for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const x=i+a, y=j+b; if(x<ia||x>ib||y<ja||y>jb||((a||b)&&wetPt(x,0,y))) continue; D[(y-j0)*N+x-i0]=0; } };
  for(const g of DRY.cand){ const i=Math.floor(g/100003)-50000; put(i,g-(i+50000)*100003-50000); if(++n>=128){ n=0; yield; } }
  for(const f of features){ if(f.kind==='arch'||f.y0>0.1||f.x1<ia*CELL-2||f.x0>ib*CELL+2||f.z1<ja*CELL-2||f.z0>jb*CELL+2) continue; if(!f._dry) yield* hollowCols(f); const L=f._dry; for(let q=0;q<L.length;q+=2){ put(L[q],L[q+1]); if(++n>=128){ n=0; yield; } } }
  return m; }
// the columns where a cave's own hollow crosses the water's level (found once)
function* hollowCols(f){ const L=[]; let n=0; const at=(i,j)=>{ n++; if(pointS(i,0,j)<0&&madeH(i,j)>=0) L.push(i,j); };
  if(f.GB&&f.cell){ const Q=f.GB; for(let q=0;q<Q.length;q+=2){ const c=f.cell(Q[q]*8+4,Q[q+1]*8+4); if(!c||c.lo>2.1||c.hi<-2.1) continue; for(let a=0;a<4;a++) for(let b=0;b<4;b++) at(4*Q[q]+a,4*Q[q+1]+b); if(n>=32){ n=0; yield; } } }
  else for(let i=Math.ceil(f.x0/CELL);i<=f.x1/CELL;i++){ for(let j=Math.ceil(f.z0/CELL);j<=f.z1/CELL;j++) at(i,j); if(n>=32){ n=0; yield; } }
  f._dry=L; }
function drySent(m){ DRY.tex.needsUpdate=true; const U=WATR.U.uDry.value; U.set((DRY.i0-0.5)*CELL,(DRY.j0-0.5)*CELL,1/(DRY.N*CELL),m); }
// after a change: its own part of the map at once, and the ground there coloured again (wet earth is darker)
function dryBox(){ const B=DRY.box; if(!B) return; DRY.box=null; const D=DRY, g=dryFill(D.data,D.i0,D.j0,B[0]-1,B[1]+1,B[2]-1,B[3]+1); let r; do r=g.next(); while(!r.done); drySent(r.value>0||WATR.U.uDry.value.w>0?1:0); if(D.gen){ D.gen=null; D.full=true; }
  for(let cx=Math.floor((B[0]-1)*CELL/CHUNK);cx<=Math.floor((B[1]+1)*CELL/CHUNK);cx++) for(let cz=Math.floor((B[2]-1)*CELL/CHUNK);cz<=Math.floor((B[3]+1)*CELL/CHUNK);cz++){ const c=chunks.get(ck(cx,cz)); if(c) c.colorKey=''; } }
function dryTick(){ const D=DRY, t0=performance.now();
  if(D.sm!==roadsSmoothed){ D.sm=roadsSmoothed; if(D.sm&&(edits.size||terra.size)) wetAll(true); }
  if(D.q.length){ wetRun(t0+0.4); if(!D.q.length) dryBox(); return; }
  if(D.job){ wetJob(t0+0.4); return; }
  const h=D.N/2, ci=Math.round(camera.position.x/CELL)-h, cj=Math.round(camera.position.z/CELL)-h;
  if(!D.gen&&(D.full||D.feats!==features.length||Math.abs(ci-D.i0)>24||Math.abs(cj-D.j0)>24)){ D.full=false; D.feats=features.length; D.gi=ci; D.gj=cj; D.gen=dryFill(D.back,ci,cj,ci,ci+D.N-1,cj,cj+D.N-1); }
  if(D.gen) for(;;){ const r=D.gen.next(); if(r.done){ const b=D.back; D.back=D.data; D.data=b; D.tex.image.data=b; D.i0=D.gi; D.j0=D.gj; D.gen=null; drySent(r.value>0?1:0); break; } if(performance.now()-t0>0.3) break; } }
// is there water here, for someone whose feet are at height y? (asked where the floor lies under the water's level)
const DRYQ=[[0,0],[1,0],[0,1],[1,1]];
function dugOrLow(x,z){ if(featAt(x,z)) return true; if(!terra.size) return false; const i=Math.floor(x/CELL), j=Math.floor(z/CELL); return terra.has(gk(i,j))||terra.has(gk(i+1,j))||terra.has(gk(i,j+1))||terra.has(gk(i+1,j+1)); }
function waterHere(x,y,z){ if(!dugOrLow(x,z)) return true; const i=Math.floor(x/CELL), j=Math.floor(z/CELL), k=Math.min(-1,Math.floor(y/VC));
  for(const q of DRYQ) if(wetPt(i+q[0],k+1,j+q[1])||wetPt(i+q[0],k,j+q[1])) return true; return false; }
// rock between someone down there and the open air over the water: a flooded way under the ground holds nobody up
function rockOver(x,y,z){ if(y>-1.5||!featAt(x,z)) return false; for(let h=-0.15;h>y+1.6;h-=1.2) if(sField(x,h,z)>0) return true; return false; }
// the height water, or the ice on it, holds a body at (none: -1e9); where a body stands on a floor that lies under the water's level
function floatY(x,y,z){ return waterHere(x,y,z)&&!rockOver(x,y,z)?frozen()?0:-0.9:-1e9; }
function bodyFloor(m,r){ const f=mobFloor(m.x,m.y,m.z,r); return f<0?Math.max(f,floatY(m.x,m.y===undefined||!isFinite(m.y)?f:m.y,m.z)):f; }
// the bed of the water someone at height y is in: the land's own where nobody dug; the real floor of flooded ground; over 0 on dry ground
function waterBed(x,y,z,g){ if(!dugOrLow(x,z)) return g; return waterHere(x,y,z)?Math.min(g,floorAt(x,y,z)):Math.max(g,0); }
// a face of dug or hollow ground where no water stands, however low: dry to look at too (its cell's answer kept for the faces after it)
function dryFace(x,y,z){ const k=k3(Math.floor(x/CELL),Math.floor(y/VC),Math.floor(z/CELL)); if(DRY.fk!==k){ DRY.fk=k; DRY.fv=!waterHere(x,Math.min(y,-0.05),z); } return DRY.fv; }
// fallen out of the world: far down with no hollow of the ground there (the great caves go down past 50 m)
const lostDeep=(x,y,z)=>!(y>-30||(y>-200&&featAt(x,z)));
const lowWet=(x,z)=>{ const g=groundAt(x,z); return g<0&&terra.size&&!waterHere(x,g,z)?0:g; };   // the land's height, but no lower than the water's level where levelled ground is dry
