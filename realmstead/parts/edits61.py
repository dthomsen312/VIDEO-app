# edits61: the realm walls drawn only where the camera or the sun's shadow can see them (the owner, 20 December: "It's
# literally unplayable because it's so choppy and so laggy"). Every realm's walls in the world were one mesh per part
# (`wallMeshes`: stretches, tall stretches, marker stones and their bands, gate posts, stairs, rails, gate flags), drawn whole
# every frame, kilometres off as near, in the picture and again in the shadow picture: on seed 4242 some 5900 parts, 134K
# triangles in each picture at the start, 45% of the shadow picture. Now each part's place is put in a square of land when
# the walls are built (`wallPrep`, the squares' parts kept together, `userData.wc`), and before each frame is drawn
# (`wallCull`, from `renderFrame`) only the squares within the camera's view or the shadow's reach go to the graphics card:
# their parts are packed at the front of the mesh's buffers and the mesh draws that many, sent only when the squares in
# view change.

r("""function* wallsGen(){ const _t0=performance.now();""",
  """const WALLC={tile:64,F:new THREE.Frustum(),M:new THREE.Matrix4()};
function wallPrep(m){
  const n=m.instanceMatrix.count, A=m.instanceMatrix.array, C=m.instanceColor?m.instanceColor.array:null, g=m.geometry;
  if(!g.boundingSphere) g.computeBoundingSphere(); const gr=g.boundingSphere.radius+g.boundingSphere.center.length(), T=new Map();
  for(let i=0;i<n;i++){ const o=i*16, x=A[o+12], y=A[o+13], z=A[o+14], k=(Math.floor(x/WALLC.tile)+5000)*10007+(Math.floor(z/WALLC.tile)+5000);
    let t=T.get(k); if(!t){ t={ix:[],b:[1e9,1e9,1e9,-1e9,-1e9,-1e9],r:0}; T.set(k,t); } t.ix.push(i); const b=t.b;
    if(x<b[0]) b[0]=x; if(y<b[1]) b[1]=y; if(z<b[2]) b[2]=z; if(x>b[3]) b[3]=x; if(y>b[4]) b[4]=y; if(z>b[5]) b[5]=z;
    const s=Math.sqrt(Math.max(A[o]*A[o]+A[o+1]*A[o+1]+A[o+2]*A[o+2],A[o+4]*A[o+4]+A[o+5]*A[o+5]+A[o+6]*A[o+6],A[o+8]*A[o+8]+A[o+9]*A[o+9]+A[o+10]*A[o+10]))*gr; if(s>t.r) t.r=s; }
  const tiles=[...T.values()], M0=new Float32Array(n*16), C0=C?new Float32Array(n*3):null; let p=0;
  for(const t of tiles){ t.a=p; for(const i of t.ix){ M0.set(A.subarray(i*16,i*16+16),p*16); if(C0) C0.set(C.subarray(i*3,i*3+3),p*3); p++; } t.e=p; const b=t.b;
    t.s=new THREE.Sphere(new THREE.Vector3((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2),Math.hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2])/2+t.r); t.ix=null; }
  m.userData.wc={tiles,M0,C0,vis:new Uint8Array(tiles.length),n:-1};
}
function wallCull(){
  if(!wallMeshes.length) return;
  camera.updateMatrixWorld(); WALLC.F.setFromProjectionMatrix(WALLC.M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  let SF=null; if(renderer.shadowMap.enabled&&sun.castShadow){ sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); sun.shadow.updateMatrices(sun); SF=sun.shadow.getFrustum(); }
  for(const m of wallMeshes){ if(!m.userData.wc) wallPrep(m); const W=m.userData.wc, T=W.tiles; let ch=W.n<0;
    for(let i=0;i<T.length;i++){ const s=T[i].s, v=WALLC.F.intersectsSphere(s)||(SF&&m.castShadow&&SF.intersectsSphere(s))?1:0; if(v!==W.vis[i]){ W.vis[i]=v; ch=true; } }
    if(!ch) continue;
    const A=m.instanceMatrix.array, C=m.instanceColor?m.instanceColor.array:null; let p=0;
    for(let i=0;i<T.length;i++) if(W.vis[i]){ const t=T[i]; A.set(W.M0.subarray(t.a*16,t.e*16),p*16); if(C&&W.C0) C.set(W.C0.subarray(t.a*3,t.e*3),p*3); p+=t.e-t.a; }
    W.n=p; m.count=p; m.visible=p>0;
    if(p){ const R=m.instanceMatrix.updateRange; R.offset=0; R.count=p*16; m.instanceMatrix.needsUpdate=true;
      if(C&&W.C0){ const Q=m.instanceColor.updateRange; Q.offset=0; Q.count=p*3; m.instanceColor.needsUpdate=true; } }
  }
}
function* wallsGen(){ const _t0=performance.now();""")

r("""  if(window.__noDraw) return;
  water.visible=!POST.on;""",
  """  if(window.__noDraw) return;
  wallCull();
  water.visible=!POST.on;""")
