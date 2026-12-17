# edits8: smooth frames. Nothing here changes any world: only what is kept once worked out, and how much work a single
# frame takes on (the rest waits for the next frames)

# (1) the land's height at each grid point, kept once worked out: in tiles of 16 x 16 points, up to 4,000 tiles (a
# million points, about 8 MB), and when more are wanted the tiles least lately used are let go. It was a Map of single
# points, emptied whole at 90,000: the realms' walls, the roads, the far land and the chunks round the player took
# turns at emptying it, and a frame spent a tenth of a second and more working the land out again from its noise
r("""let hcache=new Map();
function gridH(i,j){
  const k=gk(i,j);
  let h=hcache.get(k);
  if(h===undefined){ if(hcache.size>90000) hcache.clear(); h=heightAt(i*CELL,j*CELL); hcache.set(k,h); }
""","""class HCache{
  constructor(){ this.t=new Map(); this.k=NaN; this.a=null; this.n=0; }
  clear(){ this.t.clear(); this.k=NaN; this.a=null; }
  // (a copy for a town's growth, worked out on the side: see growCity)
  clone(){ const o=new HCache(); for(const [k,e] of this.t) o.t.set(k,{a:e.a.slice(),u:e.u}); o.n=this.n; return o; }
  tile(tk){ let e=this.t.get(tk); if(!e){ if(this.t.size>=HC_MAX) this.drop(); e={a:new Float64Array(256).fill(NaN),u:0}; this.t.set(tk,e); } e.u=++this.n; this.k=tk; return this.a=e.a; }
  // the eighth of the tiles least lately used
  drop(){ const u=[...this.t.values()].map(e=>e.u).sort((a,b)=>a-b)[this.t.size>>3]; for(const [k,e] of this.t) if(e.u<=u) this.t.delete(k); this.k=NaN; this.a=null; }
}
const HC_MAX=4000;
let hcache=new HCache();
function gridH(i,j){
  const k=gk(i,j), tk=(i>>4)*65536+(j>>4), T=tk===hcache.k?hcache.a:hcache.tile(tk), o=((j&15)<<4)|(i&15);
  let h=T[o];
  if(h!==h){ h=heightAt(i*CELL,j*CELL); T[o]=h; }
""")
r("grid,cache:new Map(hcache),","grid,cache:hcache.clone(),")

# (2) the chunks round the player: while playing, one heavy piece of work a frame, building a chunk or rebuilding one
# whose ground has changed (it was two builds, and up to four rebuilds, a frame: a third of a second when the roads
# were laid round you), and two chunks recoloured at most. A chunk takes 30 to 50 ms to build; at a sprint a new one
# is wanted about every half second
r("farForest(focusX,focusZ,running?1.2:3); streamChunks(focusX,focusZ,running?2:3);","farForest(focusX,focusZ,running?1.2:3); streamChunks(focusX,focusZ,running?1:3);")
r("""    if(c.terrainDirty){ rebuildTerrain(c); rc++; }
    if(c.colorKey!==keyNow){ colorChunk(c); rc++; }""","""    if(c.terrainDirty){ if(built>=budget) continue; rebuildTerrain(c); built++; rc++; }
    if(c.colorKey!==keyNow){ colorChunk(c); rc+=2; }""")

# (3) the inns along the roads and the landing stages on the shores are looked for a few milliseconds a frame (all at
# once, the search held a frame up for a third of a second once the roads were done); the search goes in the same
# order, so the same inns and stages come of it. innScan still does it all at once (the playtests use it)
r("""function innScan(){
  for(const r of roads){""","""let innJob=null;
function innScan(){ if(innJob){ while(!innJob.next().done); innJob=null; } const g=innScanGen(); while(!g.next().done); }
function innStep(ms){ if(!innJob) innJob=innScanGen(); const t0=performance.now(), n0=INNS.length; let done=false;
  do{ if(innJob.next().done){ done=true; break; } } while(performance.now()-t0<ms);
  if(done) innJob=null; if(INNS.length!==n0) innGridBuild(); return done; }
function* innScanGen(){
  for(const r of roads){""")
r("INNS.some(n=>Math.hypot(n.x-bx,n.z-bz)<240)) continue;\n","INNS.some(n=>Math.hypot(n.x-bx,n.z-bz)<240)) continue;\n      yield;\n")
r("key.dockDone=true;\n    let best=null;","key.dockDone=true; yield;\n    let best=null, q=0;")
r("for(let a=0;a<6.283&&!best;a+=r>s.R?0.09:0.2){ const x=s.x+Math.cos(a)*r,","for(let a=0;a<6.283&&!best;a+=r>s.R?0.09:0.2){ if((++q&7)===0) yield; const x=s.x+Math.cos(a)*r,")
r("""  travelT+=dt; if(travelT<1) return; travelT=0;
  // inns are raised once the roads are all laid and eased: a road laid later beside one would move the ground under it
  if(net.guest()||(!roadQueue.length&&roadsSmoothed)){ const nInn=INNS.length; innScan(); if(INNS.length!==nInn) innGridBuild(); }""","""  // inns are raised once the roads are all laid and eased: a road laid later beside one would move the ground under it
  const innOK=net.guest()||(!roadQueue.length&&roadsSmoothed);
  if(innJob&&innOK) innStep(3);
  travelT+=dt; if(travelT<1) return; travelT=0;
  if(!innJob&&innOK) innStep(3);""")
r("INNS=[]; DOCKS=[]; innGrid=new Map();","INNS=[]; DOCKS=[]; innJob=null; innGrid=new Map();")

# (4) the realms' walls are first built while the world is made or loaded, behind the loading card: that first build
# tries every stair on every tall wall (the answers are kept), and in play it held a frame up for a quarter of a second
r("setTimeout(()=>{ const _ts=performance.now(); try{ setup(); } finally {","setTimeout(()=>{ const _ts=performance.now(); try{ setup(); try{ rebuildWalls(); }catch(e){ console.error(e); } } finally {")

# (5) while playing, the ground of a chunk is built, rebuilt or recoloured a slice at a time, a few milliseconds a
# frame over several frames, and shown only once it is whole (a chunk at once held a frame up for 40 to 120 ms: one
# with caves or arches in it the longest). The chunks right round the player, and every chunk while the world is
# being made, are still built at once. A chunk whose ground changed before it was ever built is built once, not built
# and then rebuilt straight after
r("""function buildTerrain(c){
  const N=CS, i0=c.cx*N, j0=c.cz*N;""","""function buildTerrain(c){
  const g=terrainGen(c); let r; while(!(r=g.next()).done); const T=r.value, key=SB.key+'|'+claimVersion; colorRun(c,T);
  c.terrain=T.terrain; c.info=T.info; c.fcell=T.fcell; c.nf=T.nf; c.center=T.center; c.radius=T.radius; c.colorKey=key;
  return T.terrain;
}
// the ground of a chunk, worked out a row at a time (and a reshaped cell at a time where caves and arches are)
function* terrainGen(c){
  const N=CS, i0=c.cx*N, j0=c.cz*N;""")
r("""  const P=[0,0,0,0,0,0,0,0,0,0,0,0], S=[0,0,0,0], E=[];
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    const gi=i0+i, gj=j0+j;""","""  const P=[0,0,0,0,0,0,0,0,0,0,0,0], S=[0,0,0,0], E=[];
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    if(!i&&j) yield;
    const gi=i0+i, gj=j0+j;""")
r("""    // a reshaped cell: march its tetrahedra through every layer the rock can reach
""","""    // a reshaped cell: march its tetrahedra through every layer the rock can reach
    yield;
""")
r("geo.computeVertexNormals(); smoothNormals(geo); geo.computeBoundingSphere();","geo.computeVertexNormals(); yield; smoothNormals(geo); geo.computeBoundingSphere();")
cut("  c.terrain=mesh; c.info=info; c.fcell=fcell; c.nf=nf; c.colorKey='';","function buildChunk(c){","""  return {terrain:mesh,info,fcell,nf,center:new THREE.Vector3(c.cx*CHUNK+CHUNK/2,(hmax+hmin)/2,c.cz*CHUNK+CHUNK/2),radius:CHUNK*0.75+Math.max(10,(hmax-hmin)/2+4)};
}
""")
r("""function buildChunk(c){
  const group=new THREE.Group();""","""function buildChunk(c){
  c.terrainDirty=false;
  const group=new THREE.Group();""")
r("""  c.group.add(buildTerrain(c));
  for(const o of c.objs){""","""  c.group.add(buildTerrain(c));
  settleObjs(c);
}
// the trees, rocks and ore of a chunk settle onto its new ground (and what the ground now covers is gone)
function settleObjs(c){
  for(const o of c.objs){""")
# the colours: worked out for a mesh T (the chunk's own, or the one being built for it), a few hundred triangles at a time
r("""function colorChunk(c){
  const info=c.info, a=c.terrain.geometry.attributes.color.array, pos=c.terrain.geometry.attributes.position.array;""","""function colorChunk(c){ const key=SB.key+'|'+claimVersion; colorRun(c,c); c.colorKey=key; }
function colorRun(c,T){ const g=colorGen(c,T); while(!g.next().done); }
function* colorGen(c,T){
  const info=T.info, a=T.terrain.geometry.attributes.color.array, pos=T.terrain.geometry.attributes.position.array;""")
r("""  const N=c.nf, trailF=c._trailF&&c._trailF.length===N?c._trailF:(c._trailF=new Uint8Array(N)); trailF.fill(0);
  for(let f=0;f<N;f++){
    const o=f*6, kind=info[o+5];""","""  const N=T.nf, trailF=new Uint8Array(N);
  for(let f=0;f<N;f++){
    if((f&255)===255) yield;
    const o=f*6, kind=info[o+5];""")
r("      const pk=c.fcell[f];\n","      const pk=T.fcell[f];\n")
r("""  // soft ground: each corner takes mostly the average of the triangles that meet there, so the land shades in""","""  yield;
  // soft ground: each corner takes mostly the average of the triangles that meet there, so the land shades in""")
r("""  { const pa=c.terrain.geometry.attributes.pave; if(pa){ const pv=pa.array; pv.fill(0);""","""  yield;
  { const pa=T.terrain.geometry.attributes.pave; if(pa){ const pv=pa.array; pv.fill(0);""")
r("""  c.terrain.geometry.attributes.color.needsUpdate=true;
  c.colorKey=SB.key+'|'+claimVersion;
}""","""  T.terrain.geometry.attributes.color.needsUpdate=true;
}""")
# the work, one job at a time: building a chunk that has come into reach first (nearest first), then rebuilding one whose
# ground has changed, then recolouring one
r("""function streamChunks(px,pz,budget){""","""let gJob=null;
function groundJob(c,kind){
  const J={c,kind,key:SB.key+'|'+claimVersion,terrain:c.terrain,T:null};
  if(kind==='color'){ J.T=c; J.g=colorGen(c,c); return J; }
  c.terrainDirty=false;   // (what is built is the ground as it is now: a change made meanwhile marks it again)
  J.g=(function*(){ J.T=yield* terrainGen(c); yield; yield* colorGen(c,J.T); })();
  return J;
}
function groundDone(J){
  const c=J.c, T=J.T;
  if(J.kind==='color'){ if(c.terrain===J.terrain) c.colorKey=J.key; return; }
  const fresh=chunks.get(ck(c.cx,c.cz))===c&&(J.kind==='build'?!c.group:c.group&&c.terrain===J.terrain);
  if(!fresh){ T.terrain.geometry.dispose(); return; }
  if(J.kind==='build'){ c.group=new THREE.Group(); c.group.add(T.terrain); }
  else { c.group.remove(J.terrain); J.terrain.geometry.dispose(); c.group.add(T.terrain); }
  c.terrain=T.terrain; c.info=T.info; c.fcell=T.fcell; c.nf=T.nf; c.center=T.center; c.radius=T.radius; c.colorKey=J.key;
  if(J.kind==='build'){ buildObjMeshes(c); scene.add(c.group); } else settleObjs(c);
}
// a few ms of the job a frame (more for the ground right round the player, where a change should show at once)
function groundRun(pcx,pcz){
  const J=gJob, dx=J.c.cx-pcx, dz=J.c.cz-pcz, d2=dx*dx+dz*dz;
  if(d2>(LOAD_R+1)*(LOAD_R+1)){ gJob=null; if(J.kind!=='color'){ if(J.T) J.T.terrain.geometry.dispose(); if(J.kind==='rebuild') J.c.terrainDirty=true; } return; }
  const ms=d2<=2?12:d2<=8?8:5, t0=performance.now();   // (more when the land being built is near: it has fallen behind)
  for(;;){ const r=J.g.next(); if(r.done){ gJob=null; groundDone(J); return; } if(performance.now()-t0>=ms) return; }
}
function streamChunks(px,pz,budget){""")
r("""    if(!c.group){ if(built>=budget) break; buildChunk(c); built++; }
    if(!c.decor&&w[0]<=DECOR_R*DECOR_R&&built<budget+1){""","""    if(!c.group){
      if(budget<=1&&w[0]>2){ if(!gJob) gJob=groundJob(c,'build'); break; }
      if(built>=budget) break; buildChunk(c); built++; }
    if(!c.decor&&w[0]<=DECOR_R*DECOR_R&&built<(budget<=1?1:budget+1)){""")
r("""    if(c.terrainDirty){ if(built>=budget) continue; rebuildTerrain(c); built++; rc++; }
    if(c.colorKey!==keyNow){ colorChunk(c); rc+=2; }
    if(c.objKey!==SB.key){ colorObjs(c); rc++; }
    if(c.decor&&c.decorKey!==SB.key){ colorDecor(c); rc++; }
    if(rc>=4) break;
  }
}""","""    if(budget<=1){ if(!gJob&&c.terrainDirty) gJob=groundJob(c,'rebuild'); }
    else {
      if(c.terrainDirty){ if(built>=budget) continue; rebuildTerrain(c); built++; rc++; }
      if(c.colorKey!==keyNow){ colorChunk(c); rc+=2; }
    }
    if(c.objKey!==SB.key){ colorObjs(c); rc++; }
    if(c.decor&&c.decorKey!==SB.key){ colorDecor(c); rc++; }
    if(rc>=4) break;
  }
  if(budget<=1){
    if(!gJob) for(const w of want){ const c=chunks.get(ck(w[1],w[2])); if(c&&c.group&&c.colorKey!==keyNow){ gJob=groundJob(c,'color'); break; } }
    if(gJob) groundRun(pcx,pcz);
  }
}""")
r("  chunks.clear(); hcache.clear(); clearZones=[];","  chunks.clear(); gJob=null; hcache.clear(); clearZones=[];")

# (6) the realms' walls are rebuilt (when a claim changes) a few milliseconds a frame: the new walls are worked out
# on the side, and stand in for the old ones all at once when whole (at once, a rebuild held a frame up 20 to 30 ms,
# every half second while realms grew). rebuildWalls still does it all at once
r("""function rebuildWalls(){ const _t0=performance.now();
  for(const m of wallMeshes){ scene.remove(m); if(m.dispose) m.dispose(); }
  wallMeshes=[]; wallGrid=new Map(); rampGrid=new Map(); gates=[];""","""let wallJob=null;
function rebuildWalls(){ const J=wallJobNew(); while(!wallRun(J,1e9)); wallsFor=J.v; }
function wallJobNew(){ wallJob=null; wallsFor=-2; return {g:wallsGen(),st:[[],new Map(),new Map(),[]],v:claimVersion}; }
// a slice of the work: the new walls are in place only while it runs (and for good once they are whole)
function wallRun(J,ms){
  const old=[wallMeshes,wallGrid,rampGrid,gates]; [wallMeshes,wallGrid,rampGrid,gates]=J.st; let done=false;
  try{ const t0=performance.now(); do{ if(J.g.next().done){ done=true; break; } } while(performance.now()-t0<ms); }
  catch(e){ if(wallJob===J) wallJob=null; throw e; }
  finally{ J.st=[wallMeshes,wallGrid,rampGrid,gates]; if(!done) [wallMeshes,wallGrid,rampGrid,gates]=old; }
  if(!done) return false;
  for(const m of old[0]){ scene.remove(m); if(m.dispose) m.dispose(); }
  return true;
}
function* wallsGen(){ const _t0=performance.now();""")
r("""    let run=0; const ring=new Map(), stairReq=[];""","""    yield;
    let run=0; const ring=new Map(), stairReq=[];""")
r("for(const s of steps) if(s.rail&&!climbs(s)) gone.add(s);","for(const s of steps) if(s.rail){ if(!climbs(s)) gone.add(s); yield; }")
r("""  wallsFor=claimVersion; wallDebug={tall,steps,ms:performance.now()-_t0,climbMs:wallDebugClimb};""","""  wallDebug={tall,steps,ms:performance.now()-_t0,climbMs:wallDebugClimb};""")
r("""  wallTimer-=dt; if(wallsFor!==claimVersion&&wallTimer<=0){ wallTimer=0.5; rebuildWalls(); }""","""  wallTimer-=dt;
  if(wallJob){ const J=wallJob; if(wallRun(J,running?3:12)){ wallJob=null; if(wallsFor===-2) wallsFor=J.v; } }
  else if(wallsFor!==claimVersion&&wallTimer<=0){ wallTimer=0.5; wallJob=wallJobNew(); }""")
r("for(const m of wallMeshes) scene.remove(m); wallMeshes=[]; wallGrid=new Map(); gates=[]; wallsFor=-1; stairOK.clear();","for(const m of wallMeshes) scene.remove(m); wallMeshes=[]; wallGrid=new Map(); gates=[]; wallsFor=-1; wallJob=null; stairOK.clear();")
# (for the playtests) the walls and the ground work, to be looked at and set going
r("get claimWalls(){ return wallDebug; },","get claimWalls(){ return wallDebug; }, rebuildWalls, wallsRedo:()=>{ wallsFor=-1; wallTimer=0; }, wallsState:()=>({v:claimVersion,wallsFor,job:wallJob,grid:wallGrid,ramps:rampGrid,gates,meshes:wallMeshes}), groundState:()=>({job:gJob,key:SB.key+'|'+claimVersion}),")
