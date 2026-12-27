# (27 December, the owner: "a lot of these things look very fake and plastic ... it feels very overwhelmingly detailed ... less
# grainy and noisy while still keeping the amount of detail"; "the way the crown sits on the king's head. It just feels off"; "a
# much better game with Beautiful assets ... A vibrant and almost real sense of community") Everyone a real figure, near and far:
# parts/crowd.js. Tests: tests/play/figures.test.mjs, folk.test.mjs.
#
# 1. the crowd: its code, its art, its shaders made ready behind the loading card
r("""// the scarf and cape of whoever you serve
function setRigColors(R,fid){""",rd('crowd.js')+"""// the scarf and cape of whoever you serve
function setRigColors(R,fid){""")
r("const ART={n:0,need:12,","const ART={n:0,need:13,")
r("pic('cloudn.webp').then(cloudInit), furnLoad(pic,small)","pic('cloudn.webp').then(cloudInit), furnLoad(pic,small), crowdLoad(pic)")
r("    if(pplArrBuild()){ renderer.initTexture(PPLA.tex);","    try{ crowdInit(); }catch(e){ CROWD.on=false; console.error(e); } CROWD.warm=true;\n    if(pplArrBuild()){ renderer.initTexture(PPLA.tex);")
r("  furnWarm(false); for(const o of kinds) scene.remove(o);","  furnWarm(false); CROWD.warm=false; for(const o of kinds) scene.remove(o);")
# 2. each frame: whoever is in reach of the view, awake and without a figure of their own goes into the crowd
r("""  vculFrame();
  for(const m of mobs){""","""  vculFrame(); const cwOn=crowdBegin();
  for(const m of mobs){""")
r("const v=m.ppl?2:vculOut(R)?1:0; if(v){ R.vc=v;","const v=m.ppl?2:vculOut(R)?1:cwOn&&m.pose!=='sleep'?3:0; if(v){ R.vc=v;")
r("      if(R.g.visible||R.model) animRig(R,m.walk*0.55,","      if(R.vc===3) crowdAdd(m,dt);\n      if(R.g.visible||R.model) animRig(R,m.walk*0.55,")
r("  beastsTick(dt); rtMark('characters'); mpRender(dt);","  if(cwOn) crowdSend();\n  beastsTick(dt); rtMark('characters'); mpRender(dt);")
r("far=vis&&R.far&&m.pose!=='sleep'","far=!(CROWD.ok&&CROWD.on)&&vis&&R.far&&m.pose!=='sleep'")
# 3. the nearest twelve within 18 m wear figures of their own (32 m while the rest were mannequins), going on in their stride
r("if(d<PPL_NEAR) near.push([d,m]); }","if(d<(CROWD.ok&&CROWD.on?CROWD.near:PPL_NEAR)) near.push([d,m]); }")
r("const M=F.model; M.lx=undefined; M.spd=0; m.nearK=0.5;","const M=F.model; M.lx=undefined; M.spd=0; crowdGive(M,m); m.nearK=0.5;")
r("function pplTake(F){ const m=F.m; if(m){ m.ppl=null;","function pplTake(F){ const m=F.m; if(m){ m.ppl=null; crowdBack(F.model,m);")
# (one of them on a ladder climbs it: only the mannequins did)
r("  animModel(F,m.walk,m.moving,m.swing,false,dt,false,(m.speedNow||0)>4);","  F.climbV=R.climbV; F.climbLean=R.climbLean; animModel(F,m.walk,m.moving,m.swing,R.climbV!==undefined,dt,false,(m.speedNow||0)>4);")
r("  F.mesh.scale.setScalar(L.sc); }","  F.mesh.scale.setScalar(L.sc); F.sc0=L.sc; }")
# 4. what they carry: drawn with the gear of the nearest
r("""function gearAdd(o,k){
  if(o.matrixWorld.determinant()<0) return;""","""function gearAdd(o,k,at){ const mw=at||o.matrixWorld;   // (`at`: where someone of the crowd has it)
  if(mw.determinant()<0) return;""")
r("const I=e.mesh; I.instanceMatrix.array.set(o.matrixWorld.elements,e.n*16);","const I=e.mesh; I.instanceMatrix.array.set(mw.elements,e.n*16);")
r("GEAR.sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld)))","GEAR.sp.copy(g.boundingSphere).applyMatrix4(mw)))")
r("  e.n++; o.visible=false; GEAR.hid.push(o); }","  e.n++; if(!at){ o.visible=false; GEAR.hid.push(o); } }")
r("if(ok) gearScan(a); } }\n  for(const [key,e] of S){","if(ok) gearScan(a); } }\n  if(CROWD.ok&&CROWD.list.length) crowdThings();\n  for(const [key,e] of S){")
# 5. their clothes seen from inside too (a collar and a sleeve were open to whatever stood behind), without the clay's mottling
r("const m=toonMat({skinning:true}), tint=[], layer=new Float32Array(8);","const m=toonMat({skinning:true,side:THREE.DoubleSide}), tint=[], layer=new Float32Array(8);")
r("sh.fragmentShader='precision highp sampler2DArray;\\nuniform sampler2DArray uArr;\\nuniform vec3 uTint[8];\\nuniform float uLayer[8];\\nflat varying float vPart;\\n'+\n      sh.fragmentShader.replace(","sh.fragmentShader='precision highp sampler2DArray;\\nuniform sampler2DArray uArr;\\nuniform vec3 uTint[8];\\nuniform float uLayer[8];\\nflat varying float vPart;\\n'+\n      pplPlain(sh.fragmentShader).replace(")
# (and in your own room, the room's light on them and on what they carry: roomShader in parts/crowd.js)
r("m.onBeforeCompile=sh=>{ clayShader(sh); sh.uniforms.uArr=PPLA.U;","m.onBeforeCompile=sh=>{ clayShader(sh); roomShader(sh); sh.uniforms.uArr=PPLA.U;")
r("GEAR.colMov||(GEAR.colMov=toonMat({color:'#ffffff',opacity:0}))","gearColMov()")
r("function gearSet(key,o,k,cap,old){","function gearColMov(){ return GEAR.colMov||(GEAR.colMov=Object.assign(toonMat({color:'#ffffff',opacity:0}),{onBeforeCompile:sh=>{ clayShader(sh); roomShader(sh); },customProgramCacheKey:()=>'gearCol'})); }\nfunction gearSet(key,o,k,cap,old){")
r("inst(GEAR.colMat).instanceColor=","inst(gearColMov()).instanceColor=")
# (a helm of 640 to 810 triangles and a shield of 300 on someone of 520: past 17 m plainer ones, in the same colours)
r("function pplShieldGeo(col){ let g=PPL_SHIELD.get(col); if(g) return g;","function pplShieldGeo(col,low){ const key=low?col+'|low':col; let g=PPL_SHIELD.get(key); if(g) return g;")
r("""  const P=[{g:uBox(),m:MX(0,0.155,0,0.06,0.31,0.5),c:top},{g:uBox(),m:MX(0,-0.155,0,0.06,0.31,0.5),c:bot}];
  for(const z of""","""  const P=low?[{g:uBox(),m:MX(0.004,0,0,0.056,0.63,0.52),c:shade(iron,0.9)},{g:uBox(),m:MX(-0.02,0.133,0,0.034,0.266,0.42),c:shade(top,0.97)},{g:uBox(),m:MX(-0.02,-0.133,0,0.034,0.266,0.42),c:shade(bot,0.97)},{g:uSph(6,4),m:MX(-0.038,0,0,0.045,0.085,0.085),c:'#5e646c'}]:[{g:uBox(),m:MX(0,0.155,0,0.06,0.31,0.5),c:top},{g:uBox(),m:MX(0,-0.155,0,0.06,0.31,0.5),c:bot}];
  if(!low){ for(const z of""")
r("  for(const y of [0.15,-0.15]) P.push({g:uBox(),m:MX(0.034,y,0,0.014,0.05,0.42),c:'#4a3626'});","  for(const y of [0.15,-0.15]) P.push({g:uBox(),m:MX(0.034,y,0,0.014,0.05,0.42),c:'#4a3626'}); }")
r("g=merge(P); PPL_SHIELD.set(col,g); return g; }","g=merge(P); PPL_SHIELD.set(key,g); if(!low) g.userData.low=()=>pplShieldGeo(col,true); return g; }")
r("function pplHelmGeo(st,pl){ const key=st+'|'+pl; let g=PPL_HELM.get(key); if(g) return g;","function pplHelmGeo(st,pl,low){ const key=st+'|'+pl+(low?'|low':''); let g=PPL_HELM.get(key); if(g) return g;")
r("const P=[], DOME=PPL_DOME||(PPL_DOME=new THREE.SphereGeometry(1,28,9,0,Math.PI*2,0,Math.PI/2)), RIM=PPL_RIM||(PPL_RIM=new THREE.CylinderGeometry(1,1,1,28)),","const P=[], DOME=low?new THREE.SphereGeometry(1,10,4,0,Math.PI*2,0,Math.PI/2):PPL_DOME||(PPL_DOME=new THREE.SphereGeometry(1,28,9,0,Math.PI*2,0,Math.PI/2)), RIM=low?new THREE.CylinderGeometry(1,1,1,10):PPL_RIM||(PPL_RIM=new THREE.CylinderGeometry(1,1,1,28)),")
r("P.push({g:PPL_NAPE||(PPL_NAPE=new THREE.CylinderGeometry(1,1.12,1,16,1,true,Math.PI*0.55,Math.PI*0.9)),","P.push({g:low?new THREE.CylinderGeometry(1,1.12,1,5,1,true,Math.PI*0.55,Math.PI*0.9):PPL_NAPE||(PPL_NAPE=new THREE.CylinderGeometry(1,1.12,1,16,1,true,Math.PI*0.55,Math.PI*0.9)),")
r("P.push({g:uSph(12,8),m:MX(0,0.4,-0.04,0.032,0.1,0.2,-0.2),c:pl});","P.push({g:low?uSph(6,4):uSph(12,8),m:MX(0,0.4,-0.04,0.032,0.1,0.2,-0.2),c:pl});")
r("g=merge(P); PPL_HELM.set(key,g); return g; }","g=merge(P); PPL_HELM.set(key,g); if(!low) g.userData.low=()=>pplHelmGeo(st,pl,true); return g; }")

# 6. (for the checks: the crowd, and whether it draws)
r("window.realmstead={pouchFoot,","window.realmstead={CROWD,pouchFoot,")
# 7. The jointed figure that stands in for someone (asleep in bed, or on a graphics card that cannot draw the crowd) gets its shape when it is
# first to be drawn, not when the person is made: a town's folk and an army are made in a fraction of the time, and most never need one
r("function makeRig(o){\n",r"""// a stand-in without its shape yet: its bones as they stand, what it is made of kept (`later`), at most two a frame made whole (`rigWhole`)
const RIG_NONE=new THREE.BufferGeometry(); RIG_NONE.setAttribute('position',new THREE.BufferAttribute(new Float32Array(0),3)); RIG_NONE.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1); const RIGW={n:0,made:0};
function rigLater(B){ const mesh=new THREE.SkinnedMesh(RIG_NONE,rigMat), slots={}; for(const p of B.parts) if(p.slot) slots[p.slot]=[]; mesh.castShadow=mesh.receiveShadow=true; mesh.add(B.list[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(B.list)); return {mesh,slots}; }
function rigWhole(R){ const B=R.later; if(!B) return; R.later=null; RIGW.made++; const T=new SkinB(); T.bones=B.bones; T.parts=B.parts; T.list=B.list.map(()=>new THREE.Bone()); const q=T.buildP(); R.mesh.geometry=q.mesh.geometry; R.slots=q.slots; }   // (other bones for the making: its own may be posed by now)
function makeRig(o,later){
""")
r("  const {mesh,slots}=B.buildP(), g=new THREE.Group(); g.add(mesh);","  const {mesh,slots}=later?rigLater(B):B.buildP(), g=new THREE.Group(); g.add(mesh);")
r("  return {g,mesh,slots,far,look:o,inner:b.root,legL:b.legL,","  return {g,mesh,slots,later:later?B:null,far,look:o,inner:b.root,legL:b.legL,")
r("R=makeRig(pplClay(o,L)); R.pl=L;","R=makeRig(pplClay(o,L),CROWD.ok&&CROWD.on); R.pl=L;")
r("  const a=R.mesh.geometry.attributes.color, C=new THREE.Color(c);","  if(R.later){ for(const p of R.later.parts) if(p.slot===slot) p.c=c; return; }\n  const a=R.mesh.geometry.attributes.color, C=new THREE.Color(c);")
r("      if(R.vc===3) crowdAdd(m,dt);\n","      if(R.vc===3) crowdAdd(m,dt); else if(R.later&&R.g.visible&&!m.ppl&&(!cwOn||RIGW.n++<2)) rigWhole(R);\n")
r("vculFrame(); const cwOn=crowdBegin();","vculFrame(); const cwOn=crowdBegin(); RIGW.n=0;")
