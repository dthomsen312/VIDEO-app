# edits216: bridges one walks onto from the path, a real stair up a realm's wall, one wall where a town's wall stands, willow strands
# ---- 1. a small bridge meets its path at both ends (bridgeway.js) ----
W=rd('bridgeway.js')
cut("// the bridges of a road just laid (its ground already laid): what is walked","function bridgesClear(){",W)
cut("// how a bridge is drawn: in its own frame, z along it","function markTrail(pts,mtn,hsIn){","")
r("(brT-=dt)>0) return; brT=0.4; const cx=camera.position.x","(brT-=dt)>0) return; brT=0.4; bridgesRefit(true); const cx=camera.position.x")
r("if(!b.mesh){ if(d<520&&!built){ bridgeMesh(b); built=true; } continue; } b.mesh.visible=d<1100;","if(!b.mesh||b.redo){ if(d<520&&!built){ bridgeMesh(b); built=true; } if(!b.mesh) continue; } b.mesh.visible=d<1100;")
r("if(r.done){ smoothJob=null; roadsSmoothed=true; J.n=r.value; return; }","if(r.done){ smoothJob=null; roadsSmoothed=true; J.n=r.value; bridgesRefit(); return; }")
r("function smoothRoads(Z){ const g=smoothGen(Z||null); for(;;){ const r=g.next(); if(r.done) return r.value; } }","function smoothRoads(Z){ const g=smoothGen(Z||null); for(;;){ const r=g.next(); if(r.done){ bridgesRefit(); return r.value; } } }")
# ---- 2. the stair up a realm's wall is a stair of stone built against it (wallstair.js) ----
r("function* wallsGen(){ const _t0=performance.now();",rd('wallstair.js')+"function* wallsGen(){ const _t0=performance.now();")
r("rot:-ac-Math.PI/2,hx,hz:0.7,y0:gy,y1:wt.hi,br:hx+1,rail:true};","rot:-ac-Math.PI/2,hx,hz:0.7,y0:gy,y1:wt.hi,br:hx+1,rail:true,tx:t.x,tz:t.z,tr:r};")
cut("  // each flight of stairs: a run of stone steps, one box per step","  const fm=yield* mk(gateFlagGeo",'''  yield; const SG=stairGeos(), SL=yield* stairGen(steps,pillars,tall);
  const sm=yield* mk(SG[0],wallMat,SL.steps,q=>{ dummy.position.set(q.x,q.y,q.z); dummy.rotation.set(0,q.rot,0); dummy.scale.set(q.w,1,q.d); });
  yield* tint(sm,SL.steps,q=>tmpC.setRGB(q.v,q.v,q.v));
  const rm=yield* mk(SG[1],wallMat,SL.timbers,q=>{ dummy.position.set(q.x,q.y,q.z); dummy.rotation.set(0,q.rot,q.tilt); dummy.scale.set(q.sx,q.sy,q.sz); });
  yield* tint(rm,SL.timbers,()=>tmpC.setRGB(1,1,1));
''')
# ---- 4. a willow's strands are twigs (willow.js); a signpost stands in the game's light and haze (signpost.js) ----
r("const WIND_PARS='attribute vec4 fl;",rd('willow.js')+"const WIND_PARS='attribute vec4 fl;")
r("function buildSignposts(){ signJob=null;",rd('signpost.js')+"function buildSignposts(){ signJob=null;")
cut("function signBoardTex(text){","// ---- what a signpost is made of (edits216) ----","")
r("if(o.geometry) o.geometry.dispose(); if(o.material&&o.material!==signPostMat) o.material.dispose(); }); signGroup=null; }","if(o.geometry) o.geometry.dispose(); if(o.userData.own) o.material.dispose(); }); signGroup=null; }")
cut("    const post=new THREE.Mesh(signPostGeo,signPostMat); post.position.set(px,gy+1.35,pz); grp.add(post);","    yield;\n  }\n  signSwap(grp,boards,spots.length);","    signMake(grp,px,gy,pz,lines); boards+=lines.length;\n")
r("const signPostGeo=new THREE.BoxGeometry(0.16,2.7,0.16), signPostMat=new THREE.MeshLambertMaterial({color:'#6b4f37'}), signBoardGeo=new THREE.PlaneGeometry(1.7,0.34);\n","")
r("mesh(FOOT_MAT[0]); mesh(signPostMat); mesh(new THREE.MeshLambertMaterial({map:tex}));","mesh(FOOT_MAT[0]); mesh(new THREE.MeshLambertMaterial({map:tex}));")
# ---- 5. the far land runs on 4 m under the squares of land that are loaded: it lies a metre lower than they do, and was cut away right at their
# edge, so from below, up a slope, one saw between the two (a thin white line down a mountain: the sky and the sea behind it) ----
r("if(mu.x>0.0&&mu.y>0.0&&mu.x<1.0&&mu.y<1.0&&texture2D(mask,mu).r>0.5) discard; }'); };","if(mu.x>0.0&&mu.y>0.0&&mu.x<1.0&&mu.y<1.0&&texture2D(mask,mu).r>0.5){ vec2 e=sign(fract(mu*'+FARL.MN.toFixed(1)+')-0.5)*4.0/maskS; if(texture2D(mask,vec2(mu.x+e.x,mu.y)).r>0.5&&texture2D(mask,vec2(mu.x,mu.y+e.y)).r>0.5&&texture2D(mask,mu+e).r>0.5) discard; } }'); };")
