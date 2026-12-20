# edits81: less garbage in a settled town (the owner, 20 December: "It's literally unplayable because it's so choppy and so
# laggy ... It needs to play smooth as possible").
#
# Standing in the nearest town of seed 4242 the game threw away about 850 KB a frame (drawing off), so memory was cleared
# every few frames. Most of it came from four places, each doing the same work as before now without the garbage:
# - a person's push out of the buildings (`pushOut`, for everyone who moves, every frame) looked over every building in the
#   world for the near ones, reading each one's place from the building itself and the mover's own from the mover: both
#   are objects of many shapes, so each number read was boxed, about 46 bytes a building a call (7.3 KB a person). The buildings' places and reach are kept
#   side by side in arrays now (`SPOS`, `structPos`: made again each tick of the game's clock and whenever a building is added
#   or removed, `structVer`), and the mover's place is read once, and again only after a building near enough to push them;
# - the round map, drawn every second frame, went over every road point of the world, making an array for each, though it
#   shows a disc a few hundred metres across: a road whose box lies wholly off the map is passed over (`roadBox`, each road's
#   box kept and looked at again every 2 s and whenever its points change), and the points, caravans, soldiers, vents and
#   caves are placed without an array a point; what is passed over leaves the canvas as its drawing would have;
# - people pushed apart each frame (`sepPass`, from `update`) put everyone in a new Map of 2 m squares, a new list a square
#   and a boxed number a key: the squares are kept from frame to frame in plain arrays (`SEP`: a list for each square's hash,
#   each square's people in the order of `mobs`), the same people met in the same order;
# - `mobs` was copied every frame to drop the dead: only when someone has died; and the key of two realms (war, pacts,
#   embargoes: `relKey`) was a new string each call: each pair's is kept.

# (beside the buildings list) the buildings' places for pushOut, the people's squares for pushing apart
r("let factions=[], facById={}, rel={}, structs=[], towers=[], mobs=[], vents=[], duel=null, structSeq=0, mobSeq=0;",
  """let factions=[], facById={}, rel={}, structs=[], towers=[], mobs=[], vents=[], duel=null, structSeq=0, mobSeq=0, structVer=0;
// (edits81) the buildings' places and reach side by side, so pushOut's look over them reads plain numbers (read from the
// buildings, objects of many shapes, each was boxed): made again each tick of the clock and when a building comes or goes
const SPOS={x:new Float64Array(256),z:new Float64Array(256),r:new Float64Array(256),n:-1,list:null,t:NaN,v:-1};
function structPos(){ const S=SPOS, L=structs;
  if(S.list===L&&S.n===L.length&&S.v===structVer&&S.t===time) return S;
  const n=L.length; if(n>S.x.length){ const c=Math.max(n,S.x.length*2); S.x=new Float64Array(c); S.z=new Float64Array(c); S.r=new Float64Array(c); }
  for(let i=0;i<n;i++){ const s=L[i]; S.x[i]=s.x; S.z[i]=s.z; S.r[i]=s.big||(s.cols?120:400); }
  S.n=n; S.list=L; S.v=structVer; S.t=time; return S; }
// (edits81) people's 2 m squares for pushing apart, kept from frame to frame: a list for each square's hash (head, tail,
// next), each in the order of mobs; a square's people are the ones of its hash's list standing in it (ci, cj)
const SEP={n:0,head:new Int32Array(4096).fill(-1),tail:new Int32Array(4096),used:new Int32Array(4096),nu:0,next:new Int32Array(512),ci:new Int32Array(512),cj:new Int32Array(512),m:[]};
const sepH=(i,j)=>(Math.imul(i,73856093)^Math.imul(j,19349663))&4095;
// people don't stand inside each other: nudge apart anyone closer than 0.9 m (neighbours found by 2 m squares); then
// nobody stands in a fire's ring of seat stones (the pushing apart could shove them in), and townsfolk step out of the
// player's way
function sepPass(){
  const S=SEP, H=S.head, T=S.tail;
  for(let u=0;u<S.nu;u++) H[S.used[u]]=-1; S.nu=0;
  let n=0;
  for(const a of mobs){ if(a.dead||!a.fac||a.pose) continue;
    if(n>=S.next.length){ const c=S.next.length*2, nx=new Int32Array(c), ni=new Int32Array(c), nj=new Int32Array(c); nx.set(S.next); ni.set(S.ci); nj.set(S.cj); S.next=nx; S.ci=ni; S.cj=nj; }
    a.sepI=n; const i=Math.floor(a.x/2), j=Math.floor(a.z/2), h=sepH(i,j); S.ci[n]=i; S.cj[n]=j; S.next[n]=-1; S.m[n]=a;
    if(H[h]<0){ H[h]=n; S.used[S.nu++]=h; } else S.next[T[h]]=n;
    T[h]=n; n++; }
  for(let q=n;q<S.n;q++) S.m[q]=null; S.n=n;
  const NX=S.next, CI=S.ci, CJ=S.cj, M=S.m;
  for(const a of mobs){ if(a.dead||!a.fac||a.pose) continue; const ci=Math.floor(a.x/2), cj=Math.floor(a.z/2);
    for(let i=ci-1;i<=ci+1;i++) for(let j=cj-1;j<=cj+1;j++) for(let q=H[sepH(i,j)];q>=0;q=NX[q]){ if(CI[q]!==i||CJ[q]!==j) continue; const b=M[q];
      if(b.sepI<=a.sepI) continue; const dx=a.x-b.x,dz=a.z-b.z,d2=dx*dx+dz*dz; if(d2<0.81&&d2>0.0001){ const d=Math.sqrt(d2),p=(0.9-d)/2; a.x+=dx/d*p; a.z+=dz/d*p; b.x-=dx/d*p; b.z-=dz/d*p; } } }
  // (v152, the critic: "two hooded soldiers stand inside the stone ring ... the player's shoulder and the bald
  // townsman's arm occupy the same space")
  const ringOf=t=>t.tier===2?2.2:t.tier===3?2.55:t.tier===1?1.0:0;
  for(const t of towers){ const RR=ringOf(t); if(!RR) continue; const ci=Math.floor(t.x/2), cj=Math.floor(t.z/2);
    for(let i=ci-2;i<=ci+2;i++) for(let j=cj-2;j<=cj+2;j++) for(let q=H[sepH(i,j)];q>=0;q=NX[q]){ if(CI[q]!==i||CJ[q]!==j) continue; const a=M[q];
      const dx=a.x-t.x, dz=a.z-t.z, d=Math.hypot(dx,dz); if(d<RR&&d>0.001&&Math.abs((a.y||0)-(t.y||0))<2){ a.x=t.x+dx/d*RR; a.z=t.z+dz/d*RR; } } }
  if(player&&player.alive&&!player.riding){ const ci=Math.floor(player.x/2), cj=Math.floor(player.z/2);
    for(let i=ci-1;i<=ci+1;i++) for(let j=cj-1;j<=cj+1;j++) for(let q=H[sepH(i,j)];q>=0;q=NX[q]){ if(CI[q]!==i||CJ[q]!==j) continue; const a=M[q];
      if(a.kind==='soldier'&&a.enemy===player) continue; const dx=a.x-player.x, dz=a.z-player.z, d2=dx*dx+dz*dz; if(d2<0.72&&d2>0.0001&&Math.abs((a.y||0)-player.y)<1.5){ const d=Math.sqrt(d2); a.x=player.x+dx/d*0.85; a.z=player.z+dz/d*0.85; } } }
}""")

# a building added or removed: the places kept for pushOut are made again
r("  structs.push(s); return s;\n}", "  structs.push(s); structVer++; return s;\n}")
r("const i=structs.indexOf(s); if(i>=0) structs.splice(i,1); structById.delete(s.id);",
  "const i=structs.indexOf(s); if(i>=0){ structs.splice(i,1); structVer++; } structById.delete(s.id);")

# pushOut: the near buildings found from the places kept side by side
r("""  for(const s of structs){
    const dx=e.x-s.x, dz=e.z-s.z; if(dx*dx+dz*dz>(s.big||(s.cols?120:400))) continue;""",
  """  // (the mover's own place read once, and again only after a building near enough to push them: people are objects of
  // many shapes too, and each reading was boxed)
  const SPq=structPos(), SX=SPq.x, SZ=SPq.z, SR=SPq.r, SL=SPq.list; let ex=e.x, ez=e.z, near=false;
  for(let si=0,sn=SPq.n;si<sn;si++,near&&(ex=e.x,ez=e.z,near=false)){
    const dx=ex-SX[si], dz=ez-SZ[si]; if(dx*dx+dz*dz>SR[si]) continue;
    near=true; const s=SL[si];""")

# the frame's pushing apart: sepPass, the same work in arrays kept from frame to frame
cut("  if(!guest){\n    const SG=new Map(), sk=(i,j)=>(i+50000)*100003+(j+50000);",
    "  if(net.active&&net.isHost) for(const m of mobs) if(m.dead&&m.id&&!m.pup&&m.kind!=='citizen') MP.gone.push([m.id,m.killed?1:0]);",
    "  if(!guest) sepPass();\n")
# the dead dropped from mobs only when someone has died
r("  mobs=mobs.filter(m=>!m.dead);",
  "  { let dead=false; for(let i=0;i<mobs.length;i++) if(mobs[i].dead){ dead=true; break; } if(dead) mobs=mobs.filter(m=>!m.dead); }")

# each pair of realms' key made once
r("const relKey=(a,b)=>a<b?a+'|'+b:b+'|'+a;",
  "const RELK=new Map();   // (edits81) each pair of realms' key made once (it was a new string each call)\n"
  "const relKey=(a,b)=>{ let m=RELK.get(a); if(m===undefined){ m=new Map(); RELK.set(a,m); } let k=m.get(b); if(k===undefined){ k=a<b?a+'|'+b:b+'|'+a; m.set(b,k); } return k; };")

# the round map: roads wholly off it passed over, everything placed without an array a point
r("function drawMap(M,target,round){",
  """// (edits81) a road's box for the round map, looked at again every 2 s and whenever its points change
const ROADBB=new WeakMap();
function roadBox(r,now){ const P=r.pts; let B=ROADBB.get(r);
  if(B&&B.p===P&&B.n===P.length&&now-B.t<2000) return B.b;
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity; for(let i=0;i<P.length;i++){ const p=P[i]; if(p[0]<x0) x0=p[0]; if(p[0]>x1) x1=p[0]; if(p[1]<z0) z0=p[1]; if(p[1]>z1) z1=p[1]; }
  if(!B){ B={p:P,n:0,t:0,b:new Float64Array(4)}; ROADBB.set(r,B); }
  B.p=P; B.n=P.length; B.t=now; B.b[0]=x0; B.b[1]=z0; B.b[2]=x1; B.b[3]=z1; return B.b; }
function drawMap(M,target,round){""")
r("  for(const r of roads){ g.beginPath(); r.pts.forEach((p,i)=>{ const [px,py]=toPx(p[0],p[1]); if(i) g.lineTo(px,py); else g.moveTo(px,py); }); g.stroke(); }",
  """  { const PX=player.x, PZ=player.z, SC=M.scale, W=(Sz/2+4)*SC/k, now=performance.now();
    for(const r of roads){ const B=roadBox(r,now); if(B[0]>PX+W||B[2]<PX-W||B[1]>PZ+W||B[3]<PZ-W) continue; const P=r.pts;
      g.beginPath(); for(let i=0;i<P.length;i++){ const p=P[i], px=Sz/2+(p[0]-PX)/SC*k, py=Sz/2+(p[1]-PZ)/SC*k; if(i) g.lineTo(px,py); else g.moveTo(px,py); } g.stroke(); } }
  const offMap=(px,py,m)=>px<-m||py<-m||px>Sz+m||py>Sz+m;""")
r("  for(const m of mobs){ if(m.dead||m.kind!=='caravan') continue; const [px,py]=toPx(m.x,m.z);",
  "  let skipped=false; for(const m of mobs){ if(m.dead||m.kind!=='caravan') continue; const px=Sz/2+(m.x-player.x)/M.scale*k, py=Sz/2+(m.z-player.z)/M.scale*k; if(offMap(px,py,8)){ skipped=true; continue; }")
r("  for(const t of towers){\n    const [px,py]=toPx(t.x,t.z);",
  "  if(skipped){ g.fillStyle='#f1d48a'; g.strokeStyle='#3a2a1a'; g.lineWidth=1; }\n  for(const t of towers){\n    const px=Sz/2+(t.x-player.x)/M.scale*k, py=Sz/2+(t.z-player.z)/M.scale*k;")
r("  g.fillStyle='#5aa8ff'; for(const v of vents){ const [px,py]=toPx(v.x,v.z);",
  "  g.fillStyle='#5aa8ff'; for(const v of vents){ const px=Sz/2+(v.x-player.x)/M.scale*k, py=Sz/2+(v.z-player.z)/M.scale*k; if(offMap(px,py,8)) continue;")
r("  for(const s of structs){ if(s.type!=='cave') continue; const [px,py]=toPx(s.x,s.z);",
  "  skipped=false; for(const s of structs){ if(s.type!=='cave') continue; const px=Sz/2+(s.x-player.x)/M.scale*k, py=Sz/2+(s.z-player.z)/M.scale*k; if(offMap(px,py,8)){ skipped=true; continue; }")
r("  if(!round){\n    g.font='600 12px \"Nunito\",sans-serif'; g.textAlign='center';",
  "  if(skipped){ g.fillStyle='#141414'; g.strokeStyle='#c9ced6'; g.lineWidth=1; }\n  if(!round){\n    g.font='600 12px \"Nunito\",sans-serif'; g.textAlign='center';")
r("  for(const m of mobs){ if(m.dead||m.kind!=='soldier') continue; const [px,py]=toPx(m.x,m.z);",
  "  let lastOff=null; for(const m of mobs){ if(m.dead||m.kind!=='soldier') continue; const px=Sz/2+(m.x-player.x)/M.scale*k, py=Sz/2+(m.z-player.z)/M.scale*k; if(offMap(px,py,4)){ lastOff=m; continue; } lastOff=null;")
r("  // the unknown: parchment over whatever you have not yet seen",
  "  if(lastOff) g.fillStyle=facById[lastOff.fac].color;\n  // the unknown: parchment over whatever you have not yet seen")

r("PPLA,GEAR,", "PPLA,GEAR,drawMap,sepPass,structPos,SPOS,")
