# What stands near you (nearby.js): a town's shape is made as you come within reach of its sight and let go when you are far, a
# slice a frame, only the squares that changed; and whatever will soon be seen is handed to the graphics card a little a frame.
_nb=rd('nearby.js')
cut("// the same, but sharing vertices where the source shapes do (boxes, cylinders) and keeping their normals: about a third","// a city's mesh, all at once (while a world is made)","")
cut("// a city's mesh, all at once (while a world is made)","// ---- (world version 20) what stands on a great capital's outer ground","const meshJobs=new Set();\n"+_nb)
r("  let t0=performance.now(); const pause=()=>slice&&performance.now()-t0>6;\n","  let t0=0; const pause=()=>slice&&performance.now()-MJOB.t0>MJOB.ms;\n")
r("  const swapOld=()=>{ if(c.mesh){ scene.remove(c.mesh); c.mesh.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); c.mesh=null; } };\n  if(!slice) swapOld();\n","")
r("  c.builtFac=fac;\n  if(!P.length){ swapOld(); c.smoke=[]; SMOKE.dirty=true; return; }\n","  if(!P.length){ townDrop(c); c.bare=false; c.smoke=[]; SMOKE.dirty=true; return; }\n")
cut("  const grp=new THREE.Group();\n  for(const [key,list] of groups){","// the small details of a town's squares show within about 70 m","  yield* townSquares(c,groups,glow,slice,pause);\n  c.smoke=smokeLit(SMc); SMOKE.dirty=true;\n}\n")
r("  for(const c of CITIES){ if(c.mesh){ scene.remove(c.mesh); c.mesh.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); } }\n  CITIES=[];","  for(const c of CITIES) townBare(c);\n  CITIES=[]; meshJobs.clear(); SEND.q.length=0; SEND.now.length=0;")
r("if(!window.__noDraw) cloudTick(dt); renderFrame(dl,dusk);","if(!window.__noDraw) cloudTick(dt); sendTick(); renderFrame(dl,dusk);")
# (a piece of land is handed to the card before it is put in place; not one made again beside you, as you dig: that shows at once)
r("J.g=(function*(){ J.T=yield* terrainGen(c); yield; yield* colorGen(c,J.T); })();","J.g=(function*(){ J.T=yield* terrainGen(c); yield; yield* colorGen(c,J.T); if(kind==='build'||!landBeside(c)) yield* handOver(J.T.terrain); })();")
r("for(;;){ const r=J.g.next(); if(r.done){ gJob=null; groundDone(J); return; } if(performance.now()-t0>=ms) return; }","for(;;){ const r=J.g.next(); if(r.done){ gJob=null; groundDone(J); return; } if(r.value===1||performance.now()-t0>=ms) return; }")
# (a castle's shape joined as a town's squares are: points shared, normals and colours a byte each; less than half the size)
r("const geo=yield* mergeGen(cp.parts); if(!towers.includes(t))","const geo=yield* castleGeo(cp.parts); if(!towers.includes(t))")
r("const cm=new THREE.Mesh(hit?pre.geo:merge(cp.parts),vcMat);","const cm=new THREE.Mesh(hit?pre.geo:mergeIdx(cp.parts),vcMat);")
r("window.realmstead={get SHOPS(){","window.realmstead={townsAll,get SHOPS(){")
# A village's smoke from afar: it had grown to half as strong as it was made (changes of the picture since), and it is how one
# with nothing finds the first village: a column seen from 160 m and more is drawn denser, as a long look through it is
r("  vA=aP.y*smoothstep(0.0,0.012,u)*pow(1.0-u,1.2)*(1.0-0.3*uW.z)*(1.0-smoothstep(560.0,700.0,dc))*smoothstep(1.5,5.0,-mv.z);","  vA=min(0.92,aP.y*(1.0+1.1*smoothstep(160.0,400.0,dc)))*smoothstep(0.0,0.012,u)*pow(1.0-u,1.2)*(1.0-0.3*uW.z)*(1.0-smoothstep(560.0,700.0,dc))*smoothstep(1.5,5.0,-mv.z);")
