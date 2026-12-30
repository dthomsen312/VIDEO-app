// ================= the shadows of what stands still, a quarter of them a frame (edits205) =================
// Every frame drew the whole town a second time, as the sun sees it, for the shadow picture: half a million triangles in a street, a third of all
// the graphics card had to do. Walls, roofs, hills and trees do not move, and the sun hardly does in a twentieth of a second. So what stands still
// is drawn into a shadow picture of its own, a quarter of it a frame, in lists of about equal size; when it is whole it takes the place of the one
// before. Each frame copies that and draws over it only what moves: people, animals, wagons, a door that swings, a mill's sails.
// - `S.ready` is the whole one, `S.next` the one being drawn: each keeps the sun's place it was begun with, the size of its box and what is in it.
//   What is not in the whole one, and what of it has set off since, is drawn each frame: nothing is ever without a shadow, and nothing has two but
//   for the blink in which it sets off.
// - The box round you goes along by whole dots of the shadow picture, so shadows' edges lie still as you walk.
// - A jump (a new world, a fall from a fire, the moon for the sun): the whole of it at once, as before.
const SHC={on:true,in:false,N:4,wait:1500,ready:null,next:null,last:null,spare:[],W:0,cam:new THREE.Camera(),list:new THREE.Object3D(),none:[],off:[],kids:[],F:null,X:new THREE.Vector3(),Y:new THREE.Vector3(),Z:new THREE.Vector3(),D:new THREE.Vector3(),n:0,all:0};
const shcMap=w=>new THREE.WebGLRenderTarget(w,w,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat});
function shcDrop(){ const S=SHC; for(const q of [S.ready,S.next]) if(q) q.map.dispose(); for(const m of S.spare) m.dispose(); S.spare.length=0; S.ready=S.next=S.last=null; }
// the sun and its box as a picture of shadows was begun with
function shcHold(q){ const C=sun.shadow.camera; sun.position.copy(q.p); sun.target.position.copy(q.t); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); if(C.right!==q.sb||C.far!==q.far){ C.left=C.bottom=-q.sb; C.right=C.top=q.sb; C.far=q.far; C.updateProjectionMatrix(); } }
// does it stand still? Not what bends with bones, nor what has moved within the last second and a half; lists of things that themselves never move (`land`) do at once
function shcStill(o,now){ const U=o.userData; if(o.isSkinnedMesh) return false; if(U.land||U.key!==undefined) return true;
  const e=o.matrixWorld.elements, v=o.isInstancedMesh?o.instanceMatrix.version*65536+o.count:0; let q=o._still; if(!q){ o._still=[e[12],e[13],e[14],e[0],e[2],e[4],e[6],v,now]; return false; }
  if(q[0]!==e[12]||q[1]!==e[13]||q[2]!==e[14]||q[3]!==e[0]||q[4]!==e[2]||q[5]!==e[4]||q[6]!==e[6]||q[7]!==v){ q[0]=e[12]; q[1]=e[13]; q[2]=e[14]; q[3]=e[0]; q[4]=e[2]; q[5]=e[4]; q[6]=e[6]; q[7]=v; q[8]=now; return false; }
  return now-q[8]>SHC.wait; }
// a new one: where its box stands, what stands still in it, and that in N lists of about as many triangles
function shcBegin(want){ const S=SHC, sh=sun.shadow, now=performance.now(), q={p:new THREE.Vector3().copy(want.p),t:new THREE.Vector3().copy(want.t),sb:want.sb,far:want.far,map:S.spare.pop()||shcMap(S.W),parts:[],k:0,L:[]}, o=S.last;
  if(o&&o.sb===q.sb){ const tx=2*q.sb/S.W, z=S.Z.subVectors(q.p,q.t), l=z.length(); z.divideScalar(l); const x=S.X.set(z.z,0,-z.x).normalize(), y=S.Y.crossVectors(z,x), d=S.D.subVectors(q.t,o.t), a=Math.round(d.dot(x)/tx)*tx-d.dot(x), b=Math.round(d.dot(y)/tx)*tx-d.dot(y); q.t.addScaledVector(x,a).addScaledVector(y,b); q.p.addScaledVector(x,a).addScaledVector(y,b); }
  S.last=q; shcHold(q); sh.updateMatrices(sun); const F=sh.getFrustum(), T=[], woods=[], st=[scene]; let ws=0;
  while(st.length){ const m=st.pop(); if(!m.visible) continue; if(m.isMesh&&m.castShadow&&shcStill(m,now)&&(!m.frustumCulled||F.intersectsObject(m))){ const g=m.geometry, U=g.userData.seen, n=(U?U.n:g.index?Math.min(g.index.count,g.drawRange.count):g.attributes.position.count)*(m.isInstancedMesh?m.count:1); if(n>0){ q.L.push(m); if(m.userData.wood){ woods.push(m); ws+=n; } else T.push([n,m]); } } const C=m.children; for(let i=0;i<C.length;i++) st.push(C[i]); }
  // (a tree passes from one plainness to the next as you walk: all of the woods in one frame, or one could be left out)
  const sum=new Array(S.N).fill(0); for(let i=0;i<S.N;i++) q.parts.push([]); q.parts[0]=woods; sum[0]=ws; T.sort((a,b)=>b[0]-a[0]); for(const [n,m] of T){ let j=0; for(let i=1;i<S.N;i++) if(sum[i]<sum[j]) j=i; q.parts[j].push(m); sum[j]+=n; }
  return q; }
const shcNoClear=()=>{};
const shcHere=m=>{ let v=m.visible, p=m; while(p.parent){ p=p.parent; v=v&&p.visible; } return v&&p===scene; };
// one of its lists drawn (the first onto a clean picture), but for what has gone since the lists were made
function shcPart(q){ const S=SHC, SM=renderer.shadowMap, sh=sun.shadow, L=q.parts[q.k].filter(shcHere), map=sh.map, clear=renderer.clear, R=S.kids; shcHold(q); sh.map=q.map; SM.needsUpdate=true; if(q.k) renderer.clear=shcNoClear; S.list.children=L;
  for(const m of L){ const g=m.geometry, U=g.userData.seen; if(m.children.length){ R.push(m,m.children); m.children=S.none; } if(U&&U.k){ g.setDrawRange(0,U.n); } }
  try{ SHRAW.call(SM,S.sun,S.list,S.cam); } finally{ renderer.clear=clear; sh.map=map; S.list.children=S.none; for(let i=0;i<R.length;i+=2) R[i].children=R[i+1]; R.length=0; for(const m of L){ const g=m.geometry, U=g.userData.seen; if(U&&U.k){ const k=U.k; U.k=0; seenPut(g,U,k); } } }
  q.k++; }
function shcTurn(){ const S=SHC; if(S.ready) S.spare.push(S.ready.map); S.ready=S.next; S.next=null; }
// the whole one copied into the picture the light reads
function shcCopy(a,b){ const gl=renderer.getContext(), P=renderer.properties; renderer.setRenderTarget(b); if(!P.get(a).__webglFramebuffer) return; gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.get(a).__webglFramebuffer); gl.blitFramebuffer(0,0,a.width,a.height,0,0,b.width,b.height,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER,P.get(b).__webglFramebuffer); }
function shcFrame(SM,draw,l,s,c){ const S=SHC, sh=sun.shadow, C=sh.camera, W=sh.mapSize.x, was=renderer.getRenderTarget(), want={p:sun.position.clone(),t:sun.target.position.clone(),sb:C.right,far:C.far}; if(CLK.f) clkTo('sh');
  if(S.W!==W||S.all!==S.N){ shcDrop(); S.W=W; S.all=S.N; } S.sun=l; if(!sh.map){ sh.map=shcMap(W); sh.map.texture.name=sun.name+'.shadowMap'; }
  const r=S.ready; let whole=!r; if(r){ const a=S.X.subVectors(r.p,r.t).normalize(), b=S.Y.subVectors(want.p,want.t).normalize(); whole=a.dot(b)<0.9994||Math.hypot(want.t.x-r.t.x,want.t.z-r.t.z)>14; }
  if(whole){ if(S.next) S.spare.push(S.next.map); S.last=null; S.next=shcBegin(want); while(S.next.k<S.N) shcPart(S.next); shcTurn(); }
  else { if(!S.next) S.next=shcBegin(want); shcPart(S.next); if(S.next.k>=S.N) shcTurn(); }
  const q=S.ready, off=S.off, clear=renderer.clear; shcHold(q); shcCopy(q.map,sh.map); const now=performance.now(); for(const m of q.L) if(m.castShadow&&shcStill(m,now)){ m.castShadow=false; off.push(m); } renderer.clear=shcNoClear; SM.needsUpdate=true;
  try{ draw.call(SM,l,s,c); } finally{ renderer.clear=clear; for(const m of off) m.castShadow=true; off.length=0; sun.position.copy(want.p); sun.target.position.copy(want.t); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); renderer.setRenderTarget(was); } }
{ const SM=renderer.shadowMap, R5=SM.render; SM.render=function(l,s,c){
    if(!SM.enabled||!SM.needsUpdate&&!SM.autoUpdate||!l.length) return R5.call(this,l,s,c);
    if(SHC.on&&SHC.in&&s===scene&&c===camera&&l.length===1&&l[0]===sun&&renderer.capabilities.isWebGL2) return shcFrame(this,R5,l,s,c);
    // (any other picture, a bench's or a check's: all at once, the houses whole)
    const L=[]; seenAll(m=>{ const U=m.geometry.userData.seen; if(U&&U.k){ L.push(m.geometry,U,U.k); seenPut(m.geometry,U,0); } }); try{ return R5.call(this,l,s,c); } finally{ for(let i=0;i<L.length;i+=3) seenPut(L[i],L[i+1],L[i+2]); } }; }
