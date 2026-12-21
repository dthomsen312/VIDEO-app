# edits82: the forest laid out again only when it must (the owner, 20 December: "It's literally unplayable because it's so
# choppy and so laggy ... It needs to play smooth as possible").
#
# Every plant and stone of the land in view is drawn by kind and level of detail, laid out afresh into one drawing per kind
# and level whenever the land in view changes (`forestSync`): about 1 ms of the game's work and about 1 MB sent to the
# graphics card each time. In a new world's first 20 s on seed 4242, walking with the camera turning slowly, it was laid out
# in a quarter of all frames, mostly every second frame (`tests/play/forestlay.test.mjs`: 231 of 1200):
# - each time a square of land crossed the edge of the view (195 of them): what was laid out was exactly the squares in view;
# - each time a square near by had its own trees made (33): its far trees, which stand where its own will, were already
#   laid out, and the forest was laid out again in the frame its own came.
# Now what is laid out is the land in a wider view (`forestView`: `FOREST.mh` radians more to each side, about 9 degrees, and
# `FOREST.mu` more upward, about 3, where the land far off crossed the top of the view as the camera rose and fell; `md`
# downward, none), and each square keeps what it was laid out as (`c.fl`: 2 its far trees, 1 its own, 0 none). The forest is
# laid out again for the view only when a square in the camera's own view (`c.fv`, by the same rule as before) is not laid
# out as it is now, so turning the camera lays it out once in each FOREST.mh of turning; a square whose own trees are made
# is laid out with them at once if it is in view (as its far trees were, it is not laid out as it is now), else with the
# next layout, so making them no longer marks the whole forest to be laid out again unless they were laid out already
# (`buildObjMeshes`: a square made again). Everything else lays it out as before: a square's plants changed, the far
# forest's reach moved, its new squares (shown together, at most 0.3 s late), the camera's walk (2.5 m in a quiet frame, 6 m
# in a busy one), winter's bare trees, and never two frames running. The same walk: 63 layouts in 1200 frames, every square
# in view drawn.

r("const FOREST={m:{},dirty:true,x:1e9,y:0,z:1e9,key:0};",
  "const FOREST={m:{},dirty:true,x:1e9,y:0,z:1e9,key:0,mh:0.16,mu:0.05,md:0};")

# the wider view the forest is laid out for
r("function forestSync(){\n",
  """// (edits82) the camera's view widened by FOREST.mh to each side, FOREST.mu up and FOREST.md down: the land the forest is laid out for
const FVIEW={P:new THREE.Matrix4(),M:new THREE.Matrix4(),F:new THREE.Frustum()};
function forestView(){
  const C=camera, n=C.near, tv=Math.tan(THREE.MathUtils.DEG2RAD*0.5*C.fov)/(C.zoom||1), th=tv*C.aspect;
  const a=Math.atan(tv), H=Math.tan(Math.min(1.45,Math.atan(th)+FOREST.mh)), U=Math.tan(Math.min(1.45,a+FOREST.mu)), D=Math.tan(Math.min(1.45,a+FOREST.md));
  FVIEW.P.makePerspective(-n*H,n*H,n*U,-n*D,n,C.far); FVIEW.M.multiplyMatrices(FVIEW.P,C.matrixWorldInverse); FVIEW.F.setFromProjectionMatrix(FVIEW.M);
  return FVIEW.F; }
function forestSync(){
""")

cut("  const cp=camera.position, F=FOREST; let key=0, pend=0;",
    "  const q=QUAL.lvl>=4?0.5:QUAL.lvl>=2?0.6:QUAL.lvl===1?0.8:1, D0=(26*q)**2",
"""  const cp=camera.position, F=FOREST; let need=0, pend=0; const bare=SB.w>=0.5, now=performance.now();
  // (edits48) a far square made in play waits (pend) and is shown with the others made meanwhile, at the next layout or 0.3 s
  // after the last. (edits82) What is laid out is the land in a wider view (forestView), each square keeping what it was laid
  // out as (c.fl: 2 its far trees, 1 its own, 0 none); the forest is laid out again for the view only when a square in the
  // camera's own view (c.fv) is not laid out as it is now
  for(const c of chunks.values()){
    if(!c.group){ if(c.farM){ if(c.farM.pend){ pend++; c.fv=0; continue; } tmpSphere.center.copy(c.center0); tmpSphere.radius=CHUNK*0.8+22; c.fv=frustum.intersectsSphere(tmpSphere)?2:0; } else c.fv=0; }
    if(c.fv&&c.fl!==c.fv) need++; }
  const mv=Math.abs(cp.x-F.x)+Math.abs(cp.z-F.z), flush=pend>0&&now-(F.t||0)>300&&F.madeFr!==FARM.fr;
  if(!flush&&!F.dirty&&!need&&mv<2.5&&bare===F.bare) return;
  if(!flush&&!F.dirty&&!need&&bare===F.bare&&mv<6&&(CHW.gms>2||CHW.dran||CHW.far)) return;   // the walk alone waits for a quiet frame
  if(bare===F.bare&&F.lastFr===FARM.fr-1) return;   // never two frames running: what came up meanwhile is laid out together a frame later
  const OF=forestView();
  for(const c of chunks.values()){ let l=0;
    if(!c.group){ if(c.farM){ c.farM.pend=0; tmpSphere.center.copy(c.center0); tmpSphere.radius=CHUNK*0.8+22; l=c.fv||OF.intersectsSphere(tmpSphere)?2:0; } }
    else { tmpSphere.center.copy(c.center); tmpSphere.radius=c.radius+30; l=c.fv||OF.intersectsSphere(tmpSphere)?1:0; }
    c.fl=l; }
  CHW.fs=flush?'flush':F.dirty?'dirty':need?'key':bare!==F.bare?'bare':'walk';
  F.dirty=false; F.key=(F.key+1)|0; F.t=now; F.lastFr=FARM.fr; F.x=cp.x; F.z=cp.z; F.bare=bare;
""")
# lay out the squares laid out as their far trees or their own (c.fl), not only those in the camera's own view
r("for(const c of chunks.values()){ if(!c.fv) continue; if(c.fv===2){ const f=c.farM;",
  "for(const c of chunks.values()){ if(!c.fl) continue; if(c.fl===2){ const f=c.farM;", 2)

# a square's own trees made: the whole forest marked to be laid out again only if they were laid out already (a square made
# again); else they come with the next layout, at once if the square is in view (forestSync's need)
r("function buildObjMeshes(c){\n  const cnt={};",
  "function buildObjMeshes(c){\n  const d0=FOREST.dirty, cnt={};")
r("  for(const o of c.objs) writeObj(o); c.objKey=null; colorObjs(c); FOREST.dirty=true; }",
  "  for(const o of c.objs) writeObj(o); c.objKey=null; colorObjs(c); FOREST.dirty=d0||c.fl===1; }")
