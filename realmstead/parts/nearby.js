// ================= what stands near you (edits147) =================
// Two things kept the game from running evenly. A shape's points go to the graphics card the first time it is drawn, so the first
// sight of a great capital sent 77 MB in one frame, and a turn of the head ten. And every town of the world was made at the start
// and kept (363 MB of points, most of it kilometres away), and made again whole, in one frame, when a gate broke or it changed hands.
//
// ---- the card is handed what will soon be seen, a little a frame ----
// sendMesh(m) asks for a mesh's points to be sent, and the scene is looked through a little a frame for shapes that have never been
// drawn. A mesh with nothing to draw (an empty range) does it: three.js sends the points before it counts them.
const SEND=(()=>{
  const mat=new THREE.RawShaderMaterial({vertexShader:'attribute vec3 position; void main(){ gl_Position=vec4(position,1.0); }',fragmentShader:'precision mediump float; void main(){ gl_FragColor=vec4(0.0); }',depthTest:false,depthWrite:false});
  const none=new THREE.BufferGeometry(), s=new THREE.Scene(), pool=[]; s.autoUpdate=false; none.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3)); none.setDrawRange(0,0);
  for(let i=0;i<12;i++){ const m=new THREE.Mesh(none,mat); m.frustumCulled=false; m.matrixAutoUpdate=false; m.visible=false; s.add(m); pool.push(m); }
  return {s,pool,none,part:new THREE.BufferGeometry(),nil:{start:0,count:0},rt:null,now:[],q:[],walk:[],mb:1e6}; })();
SEND.part.drawRange=SEND.nil;
// is this shape on the card? (three.js listens for the end of every shape it has sent)
const onCard=g=>!!(g._listeners&&g._listeners.dispose&&g._listeners.dispose.length);
function sendMesh(m,now){ const g=m.geometry; if(!g||!g.attributes||!g.attributes.position||g.sendQ||onCard(g)) return; g.sendQ=1; (now?SEND.now:SEND.q).push(m); }
const attrData=a=>a.isInterleavedBufferAttribute?a.data:a;
function geoBytes(g){ let b=g.index?g.index.array.byteLength:0; for(const k in g.attributes) b+=attrData(g.attributes[k]).array.byteLength; return b; }
function sendTick(){
  const S=SEND; if(window.__noDraw) return;
  // (shapes that stand in the scene and have never been drawn: what lies behind you, land just made)
  if(!S.walk.length) S.walk.push(scene);
  for(let k=90;k>0&&S.walk.length;k--){ const o=S.walk.pop(); if(!o.visible) continue; if(o.geometry) sendMesh(o,true); const C=o.children; for(let i=0;i<C.length;i++) S.walk.push(C[i]); }
  let left=S.mb, n=0; const put=(g,b)=>{ const m=S.pool[n++]; m.geometry=g; m.visible=true; left-=b; }, held=[];
  while(left>0&&n<S.pool.length){
    const Q=S.now.length?S.now:S.q; if(!Q.length) break;
    const m=Q[0], g=m.geometry; let p=m; while(p.parent) p=p.parent;
    if(onCard(g)||g.gone||(p!==scene&&!m.userData.ahead)){ g.sendQ=0; Q.shift(); continue; }
    const L=g.sendL||(g.sendL=geoBytes(g)>S.mb*1.2?Object.values(g.attributes):[]);
    // (a great one goes a kind of number at a time: its places, its colours, ..., and is whole when the last has gone)
    if(L.length){ if(n&&left<S.mb) break; const a=L.pop(); S.part.attributes={position:a}; put(S.part,attrData(a).array.byteLength); break; }
    Q.shift(); g.sendQ=0; held.push([g,g.drawRange]); g.drawRange=S.nil; put(g,g.sendL&&geoBytes(g)>S.mb*1.2?(g.index?g.index.array.byteLength:0):geoBytes(g)); g.sendL=null;
  }
  if(!n) return;
  if(!S.rt) S.rt=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false});
  const t=renderer.getRenderTarget(); renderer.setRenderTarget(S.rt); renderer.render(S.s,postCam); renderer.setRenderTarget(t);
  for(const [g,d] of held) g.drawRange=d; for(let i=0;i<n;i++){ S.pool[i].geometry=S.none; S.pool[i].visible=false; }
}
const landBeside=c=>!!player&&Math.abs((c.cx+0.5)*CHUNK-player.x)<=CHUNK*1.5&&Math.abs((c.cz+0.5)*CHUNK-player.z)<=CHUNK*1.5;
// a land job's last step: the piece it made goes to the card before it is put in place (1: no more of the job this frame)
function* handOver(m){ if(!running||window.__noDraw) return; m.userData.ahead=true; m.geometry.sendQ=1; SEND.now.unshift(m); for(let k=0;k<30&&!onCard(m.geometry);k++) yield 1; }

// ---- the parts of a town's square joined into one shape, sharing points where the sources do (boxes, cylinders) and keeping their
// normals: about a third fewer points to shade. A normal and a colour are three bytes each: colours are written as bytes anyway,
// and a point takes 32 bytes, not 48. A slice at a time where `pause` says the time is up ----
function* mergeIdxGen(parts,pause){
  let nv=0, ni=0, anyHid=false; const src=[];
  for(const p of parts){ const g=p.g.index?clayGeoIdx(p.g):clayGeo(p.g), n=g.attributes.position.count; nv+=n; ni+=g.index?g.index.count:n; if(p.hid) anyHid=true; src.push(g); }
  if(pause&&pause()) yield;
  const pos=new Float32Array(nv*3), nor=new Int8Array(nv*4), col=new Uint8Array(nv*4), srf=new Float32Array(nv), hid=anyHid?new Float32Array(nv):null, idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
  // (v124) for the outer parts of a house: each point's height above the foot of the house and its depth below the
  // eaves, as a byte each over 16 m (stored upside down, so nothing, the default, means "not a house wall")
  // (v126) two more bytes for the indoor cut-away: the third marks the shell of a building, the fourth what a marked part is fixed to (see PK)
  const wal=new Uint8Array(nv*4), nm=new THREE.Matrix3(), C=new THREE.Color();
  let v=0, k=0;
  for(let pi=0;pi<parts.length;pi++){
    if(pause&&(pi&15)===15&&pause()) yield;
    const p=parts[pi], g=src[pi], A=g.attributes.position.array, B=g.attributes.normal.array, n=g.attributes.position.count, e=p.m.elements;
    C.set(p.c); nm.getNormalMatrix(p.m); const N=nm.elements, sf=grainOf(p.g,p.m,p.surf!==undefined?p.surf:surfOf(p.g,C)), r=Math.round(C.r*255), gr=Math.round(C.g*255), b=Math.round(C.b*255), hd=p.hid||0;
    const e0=e[0],e1=e[1],e2=e[2],e4=e[4],e5=e[5],e6=e[6],e8=e[8],e9=e[9],e10=e[10],e12=e[12],e13=e[13],e14=e[14], n0=N[0],n1=N[1],n2=N[2],n3=N[3],n4=N[4],n5=N[5],n6=N[6],n7=N[7],n8=N[8];
    let top=-1e9;
    for(let i=0,j=0,o=v*3,q=v*4;i<n;i++,j+=3,o+=3,q+=4){
      const x=A[j], y=A[j+1], z=A[j+2], Y=e1*x+e5*y+e9*z+e13; pos[o]=e0*x+e4*y+e8*z+e12; pos[o+1]=Y; pos[o+2]=e2*x+e6*y+e10*z+e14; if(Y>top) top=Y;
      const a=B[j], c=B[j+1], d=B[j+2], nx=n0*a+n3*c+n6*d, ny=n1*a+n4*c+n7*d, nz=n2*a+n5*c+n8*d, l=127/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
      nor[q]=Math.round(nx*l); nor[q+1]=Math.round(ny*l); nor[q+2]=Math.round(nz*l); col[q]=r; col[q+1]=gr; col[q+2]=b; srf[v+i]=sf; if(hid) hid[v+i]=hd; }
    if(p.by!==undefined&&!p.det&&p.k!==8){
      // a part that rises past the eaves (a gable end, a chimney) has no eaves over it
      const ev=top<=p.ty+0.25;
      for(let i=0;i<n;i++){ const y=pos[(v+i)*3+1]; wal[(v+i)*4]=Math.round(255*(1-clamp((y-p.by)/16,0,1))); wal[(v+i)*4+1]=ev?Math.round(255*(1-clamp((p.ty-y)/16,0,1))):0; } }
    // (the third byte: the shell of a home, whatever is not wholly inside its walls and is not marked otherwise; the fourth: what a marked part is fixed to, see PK. A first try also took thin things inside the walls for fabric: it cut stairs in half)
    { const kk=p.k||0; if(kk>=1&&kk<=6){ for(let i=0;i<n;i++) wal[(v+i)*4+3]=kk*40; } else if(kk!==7&&kk!==8&&p.by!==undefined&&(!p.det||p.inw)){ for(let i=0;i<n;i++) wal[(v+i)*4+2]=255; } }
    if(g.index){ const I=g.index.array, m=g.index.count; for(let i=0;i<m;i++) idx[k+i]=I[i]+v; k+=m; } else { for(let i=0;i<n;i++) idx[k+i]=v+i; k+=n; }
    v+=n;
  }
  if(pause&&pause()) yield;
  const g=new THREE.BufferGeometry(), four=a=>new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a,4),3,0,true);
  g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',four(nor)); g.setAttribute('color',four(col));
  if(hid) g.setAttribute('hid',new THREE.BufferAttribute(hid,1)); g.setAttribute('surf',new THREE.BufferAttribute(srf,1)); g.setAttribute('wall',new THREE.BufferAttribute(wal,4,true));
  g.setIndex(new THREE.BufferAttribute(idx,1)); g.computeBoundingSphere();
  return g;
}
function mergeIdx(parts){ const G=mergeIdxGen(parts,null); let r; do r=G.next(); while(!r.done); return r.value; }
// a castle's shape, joined the same way, 3 ms at a time
function* castleGeo(parts){ let t=performance.now(); const G=mergeIdxGen(parts,()=>performance.now()-t>3); let r; while(!(r=G.next()).done){ yield; t=performance.now(); } return r.value; }
// a number that says whether a square's parts are the ones it was made of (where each stands, its shape, colour and marks)
const _hf=new Float32Array(1), _hu=new Uint32Array(_hf.buffer);
function partsHash(L){ let h=L.length|0; const num=x=>{ _hf[0]=x; h=Math.imul(h^_hu[0],16777619); h=h<<13|h>>>19; };
  for(const p of L){ const e=p.m.elements; num(p.g.id); for(let i=0;i<15;i++) if((i&3)!==3) num(e[i]); if(typeof p.c==='string'){ for(let i=1;i<p.c.length;i++) h=Math.imul(h^p.c.charCodeAt(i),16777619); } else num(p.c&&p.c.isColor?p.c.getHex():p.c||0);
    num(p.hid||0); num(p.surf===undefined?-1:p.surf); num(p.by===undefined?-1e4:p.by); num(p.ty||0); h=Math.imul(h^((p.k||0)+(p.det||0)*16+(p.inw?64:0)+(p.pn?128:0)),16777619); }
  return h; }

// ---- a town's shape is made as you come within reach of its sight, and let go when you are far ----
// `bare`: it has no shape, or not yet all of it. Its people, walls, trade and owners go on all the same: they are not in its shape.
const TOWNR={m:300,gone:260,x:1e9,z:1e9,L:null}, MJOB={ms:4,t0:0,step:0};
// how many metres beyond being seen it is (0 or less: in sight), from the camera or from you, whichever is nearer
function townFar(c){ const x=running&&player?player.x:TV.fx, z=running&&player?player.z:TV.fz; return Math.min(Math.hypot(c.x-camera.position.x,c.z-camera.position.z),Math.hypot(c.x-x,c.z-z))-Math.min(scene.fog.far,520)-c.R-20; }
// whose it is, and its stalls' colours and trades
function townNamed(c){ const f=c.t&&c.t.fac||null, col=f&&facById[f]?facById[f].color:'#6a6560'; c.builtFac=f; c.stalls.forEach((s,i)=>{ s.fc=col; s.kind=STALL_KINDS[i%8]; }); }
function townStop(c){ meshJobs.delete(c); c._mjob=null; c._hurry=false; if(c._mnew){ for(const m of c._mnew) if(!m.parent||m.parent!==c.mesh){ m.geometry.gone=true; m.geometry.dispose(); } c._mnew=null; } }
function townDrop(c){ if(!c.mesh) return; scene.remove(c.mesh); for(const m of c.mesh.children){ m.geometry.gone=true; m.geometry.dispose(); DFADE.delete(m); } c.mesh=null; }
function townBare(c){ townStop(c); townDrop(c); c.bare=true; c.smoke=[]; SMOKE.dirty=true; }
function townNow(c){ townStop(c); const G=cityMeshGen(c,false); while(!G.next().done){} c._mnew=null; }
// made (again): all at once behind the loading card, else a few milliseconds a frame: what stood before stands until the new is ready
function buildCityMesh(c){ townNamed(c); if(!running){ townBare(c); return; } cityMeshLater(c); if(meshJobs.has(c)) c._hurry=true; }
function cityMeshLater(c){ townNamed(c); const d=townFar(c); if(d>(c.mesh?TOWNR.m+TOWNR.gone:TOWNR.m)){ townBare(c); return; } townStop(c); if(!c.mesh) c.bare=true; c._mjob=cityMeshGen(c,true); meshJobs.add(c); }
function meshJobsTick(){
  const T=TOWNR, x=running&&player?player.x:TV.fx, z=running&&player?player.z:TV.fz, hop=T.L!==CITIES||Math.hypot(x-T.x,z-T.z)>50; T.x=x; T.z=z; T.L=CITIES;
  let b=null, bd=1e9;
  for(const c of CITIES){ const d=townFar(c);
    if(c.bare){ if(d<0&&(hop||!running)){ townNow(c); continue; } if(d>T.m+T.gone){ if(meshJobs.has(c)) townBare(c); } else if(d<T.m&&!meshJobs.has(c)) cityMeshLater(c); }
    else if(c.mesh&&d>T.m+T.gone) townBare(c);
    if(meshJobs.has(c)){ const q=d-(c._hurry?1e6:0); if(q<bd){ bd=q; b=c; } } }
  if(!b) return;
  // (in sight and not there yet: sooner; a gate broken before your eyes: within half a second)
  MJOB.ms=b.bare&&townFar(b)<0?9:b._hurry?6:jobMs(4,0.6); const t=MJOB.t0=performance.now(); const r=b._mjob.next(); MJOB.step=performance.now()-t; if(r.done){ meshJobs.delete(b); b._mjob=null; b._mnew=null; b._hurry=false; }
}
// (for the tests that look at towns all over the world: every town's shape made, and kept)
function townsAll(){ TOWNR.m=1e9; for(const c of CITIES) if(c.bare) townNow(c); }
// the squares of a town's shape (the end of cityMeshGen): one that is as it was keeps its mesh; the others are made, the nearest
// first, and handed to the card; what stood before stands until they are all there
function* townSquares(c,groups,glow,slice,pause){
  const cx=camera.position.x, cz=camera.position.z, was=new Map(), keep=[], made=c._mnew=[], grp=new THREE.Group(), bare=!c.mesh, TS=30, wait=[];
  if(c.mesh) for(const m of c.mesh.children) was.set(m.userData.key,m); else { c.mesh=grp; scene.add(grp); }
  if(glow.length) groups.set('glow',glow);
  const land=()=>{ for(let i=wait.length-1;i>=0;i--) if(window.__noDraw||onCard(wait[i].geometry)){ grp.add(wait[i]); wait.splice(i,1); } };
  const order=[]; for(const [key,list] of groups){ const e=list[0].m.elements; order.push([key,list,Math.hypot(e[12]-cx,e[14]-cz)+(key[0]==='b'||key==='glow'?0:300)]); } order.sort((a,b)=>a[2]-b[2]);
  for(const [key,list] of order){
    const hs=partsHash(list), o=was.get(key); if(o&&o.userData.hs===hs){ keep.push(o); if(pause()) yield; continue; }
    const m=new THREE.Mesh(yield* mergeIdxGen(list,slice?pause:null),key==='glow'?streetLampMat:cityMat); m.userData.key=key; m.userData.hs=hs; m.userData.ahead=true; made.push(m);
    if(key!=='glow'){ m.customDepthMaterial=cityDepthMat; m.castShadow=true; m.receiveShadow=true; }
    if(key[0]==='s'||key[0]==='m'){ m.castShadow=false; const t=+key.slice(1), ti=Math.floor(t/1000), tj=t-ti*1000; m.userData.detail=true; m.userData.dr=key[0]==='m'?115:58; m.userData.cx=c.x+(ti-50+0.5)*TS; m.userData.cz=c.z+(tj-50+0.5)*TS;
      { const far=Math.hypot(c.x-camera.position.x,c.z-camera.position.z)>c.R+120, on=!far&&Math.hypot(m.userData.cx-camera.position.x,m.userData.cz-camera.position.z)<m.userData.dr;   // (edits29) as it should be at once: a town made again as it grows does not fade its near details out and in
        m.userData.f=m.userData.ft=on?1:0; m.visible=on;
        if(on&&!DETAIL_WARM){ DETAIL_WARM=true; m.userData.fm=detailMat(1); m.material=m.userData.fm; m.userData.warm=3; DFADE.add(m); } } }
    if(slice) sendMesh(m); if(bare){ if(slice) wait.push(m); else grp.add(m); } land();
    if(pause()) yield; }
  if(slice&&c.t&&c.t.group) c.t.group.traverse(o=>{ if(o.geometry) sendMesh(o); });
  for(let k=0;k<900&&slice&&!window.__noDraw&&made.some(m=>!onCard(m.geometry));k++){ land(); yield; }
  if(!bare){ for(const m of keep) grp.add(m); for(const m of made) grp.add(m); townDrop(c); c.mesh=grp; scene.add(grp); } else for(const m of wait) grp.add(m);
  c.bare=false;
}
