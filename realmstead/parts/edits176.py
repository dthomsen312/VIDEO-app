# edits176: lamps. The owner, 29 December: "There's no light coming from light bulbs. They don't look real. I just want you to add a lot more reality to the
# game. Lights should emit a colored light." See parts/lamps.js (what they are, where, the map of their light) and parts/lamps.glsl (what a surface makes of it).
import json as _json

# 1. the lamps themselves, their glass and flames, the map of their light
cut("const streetLampMat=new THREE.MeshBasicMaterial({color:0xfff2c8});\n","function lanternTick(){","")
r("streetLampMat.color.setRGB(0.66+0.34*n,0.62+0.24*n,0.52-0.04*n); ","")
r(" LAMPPOOL.mat.opacity=0.42*n; }"," }")
r("const LAMPPOOL=(()=>{","const LAMP_GLSL="+_json.dumps(rd('lamps.glsl'))+";\n"+rd('lamps.js')+"\nconst LAMPPOOL=(()=>{")
# (the discs of light laid on the ground under street lamps are not needed any more)
cut("  const now=performance.now(); if(now<LAMPPOOL.t) return; LAMPPOOL.t=now+700;","  M.count=n; imSend(M.instanceMatrix,n);\n","  LAMPPOOL.m.count=0;   // (edits176) their light is in the map of light now")
r("  LAMPPOOL.m.count=0;   // (edits176) their light is in the map of light now  M.count=n; imSend(M.instanceMatrix,n);\n","  LAMPPOOL.m.count=0;   // (edits176) their light is in the map of light now\n")

# 2. every surface with a grain takes their light
r("uWin:TEXU.uWin}); }\nconst CLAY_SURF","uWin:TEXU.uWin,tLmp:LMP.U.map,uLmp:LMP.U.k,uLmpO:LMP.U.own,uLmpN:LMP.U.n,uLmpB:LMP.U.b,uLmpH:LMP.U.h}); }\nconst CLAY_SURF")
r("uniform float uNight;\\nuniform vec4 uSnow;\\n'+sh.fragmentShader\n    .replace('#include <lights_phong_pars_fragment>',SURF_PARS","uniform float uNight;\\nuniform vec4 uSnow;\\n'+LAMP_GLSL+sh.fragmentShader\n    .replace('#include <lights_phong_pars_fragment>',SURF_PARS")
r("cs*(1.0-clayIndoor); }\\n if(vSurf>9.5){ vec2 gq","cs*(1.0-clayIndoor); }\\n if(uLmp.x>0.0||uLmpN.x>0.5) outgoingLight+=lampLight(vClayP,sOn>0.5?sWN:normalize((vec4(normal,0.0)*viewMatrix).xyz),clayIndoor)*diffuseColor.rgb;\\n if(vSurf>9.5){ vec2 gq")

# 3. where they stand: by doors, in streets and halls, on towers, at inns and on what is built
cut("function doorLamp(B,put,x,z0){ const ir=","// ================= the towers of a town's wall","")
r("    put(B,fb,xb,(g-0.06+yl+0.33)/2,0,0,0.03,g-0.06-yl-0.33,0.03,I);\n","    put(B,fb,xb,(g-0.06+yl+0.40)/2,0,0,0.025,g-0.06-yl-0.40,0.025,I); lampPut(B,put,'street',xb,yl,0,HGLOW); }\n")
cut("    put(B,CGEO.cone4,xb,yl+0.3,0,Math.PI/4,0.26,0.18,0.26,I);","}\n// a guild hall in the Flemish way","")
r("    const l=new THREE.Mesh(bx,streetLampMat); l.position.set(x,2.99,z); l.scale.set(0.22,0.31,0.22); g.add(l);\n    for(const sx of [-1,1]) for(const sz of [-1,1]) addMesh(g,bx,I,x+sx*0.113,2.99,z+sz*0.113,0.026,0.33,0.026);\n    addMesh(g,bx,I,x,3.16,z,0.29,0.035,0.29); addMesh(g,CGEO.cone4,I,x,3.255,z,0.25,0.17,0.25,Math.PI/4); addMesh(g,CGEO.ball,I,x,3.36,z,0.04,0.05,0.04);\n",
  "    const sd=lampSeed(t.x+x,t.z+z), l=new THREE.Mesh(merge([lampGlass('street',new THREE.Matrix4(),sd)]),streetLampMat); l.position.set(x,2.99,z); g.add(l);   // (edits176)\n    addMesh(g,lampShape('street',lampFrame('street')),I,x,2.99,z,1,1,1); addMesh(g,lampShape('font',lampFont),matOf('#8a6a34'),x,2.835,z,1,1,1); addMesh(g,lampShape('wick',lampWick),matOf('#1a1511'),x,2.915,z,1,1,1);\n")
r("ly:t.y+y0+0.6}); };","ly:t.y+y0+0.6,sd}); };")
r("  yield* townSquares(c,groups,glow,slice,pause);\n","  yield* townSquares(c,groups,glow,slice,pause); c._glow=glow;\n")
r("  if(b.glow.length) add(merge(b.glow),streetLampMat);\n","  n._glow=b.glow; if(b.glow.length) add(merge(b.glow),streetLampMat);\n")
r("if(glow.length) g.add(new THREE.Mesh(merge(glow),streetLampMat));","s._glow=glow; s._glowG=g; if(glow.length) g.add(new THREE.Mesh(merge(glow),streetLampMat));")

# (the wheels of candles in a tavern: wicks, and where their flames stand)
r("  { const n=Math.round((2*D-1.95)/1.2), z0=-D+1.25,","  h._lfl=[]; h._lfw=[]; { const n=Math.round((2*D-1.95)/1.2), z0=-D+1.25,")
r("PSURF=8; put(B,CGEO.ball,x,y+0.145,q,0,0.011,0.026,0.011,'#ffc266',H); } } }","put(B,lampShape('wick',lampWick),x,y+0.119,q,0,1,1,1,'#1a1511',H); if(!i) h._lfw.push([t.x,y+0.2,z]); h._lfl.push([x,y+0.122,q,h._lfw[h._lfw.length-1]]); } } }")

# (the lanterns of a shop at its third size)
cut("  const lantern=(x,y,z)=>{ put(box,x,y+0.2,z,0.014,0.16,0.014,iron);","  if(s.stall){\n    cloth(0,0.6,0.595,1.98,0.5);","  const glow=[], lantern=(x,y,z)=>lampPut(M4(),(B,g,X,Y,Z,r,a,b,d,c)=>P.push({g,m:TRS(X,Y,Z,r,a,b,d),c,surf:PSURF}),'door',x,y-0.085,z,glow,s.x+x,s.z+z);   // (edits176)\n")
r("    return {P,fl,cy:lv>1?4.05:3.3,","    return {P,fl,glow,cy:lv>1?4.05:3.3,")
r("  return {P,fl,cy:lv>1?4.0:3.45,","  return {P,fl,glow,cy:lv>1?4.0:3.45,")
r("g.rotation.y=s.face; g.castShadow=g.receiveShadow=true; scene.add(g);\n      const at=(a,b)=>rotL(s.x,s.z,s.face,a,b)","g.rotation.y=s.face; g.castShadow=g.receiveShadow=true; if(D.glow.length) g.add(new THREE.Mesh(merge(D.glow),streetLampMat)); scene.add(g); g.updateMatrixWorld(true);\n      const at=(a,b)=>rotL(s.x,s.z,s.face,a,b)")
r("full:0,fl:D.fl.map(f=>{","full:0,_lmp:lampList(D.glow,g.matrixWorld,null),fl:D.fl.map(f=>{")
r("scene.remove(m.g); m.g.geometry.dispose(); m.g=null; }","scene.remove(m.g); m.g.geometry.dispose(); for(const c of m.g.children) c.geometry.dispose(); m.g=null; }")

# 4. each frame; the four real lights are left to fires and hearths; your own lantern a small natural pool
r("flagsTick(t); lanternTick(); rtMark('flags');","flagsTick(t); lanternTick(); lampTick(); rtMark('flags');")
cut("  // (v123) after dark the street lamps nearest you light the ground as well","  // (v127) the hearth of the home you are in is a fire too","")
cut("    if(f&&f.k==='lamp'){ l.position.set(f.x,f.ly+2.5,f.z);","if(f&&f.torch){","    ")
# (a light whose `decay` is under nothing falls off as a flame's does: half as bright as at hand 1.2 m off, a fifth at 2.5 m, none at its reach)
r("const lantern=new THREE.PointLight(0xffb866,0,11,2); scene.add(lantern);","""{ const C=THREE.ShaderChunk, a='const in float decayExponent ) {'; C.bsdfs=C.bsdfs.replace(a,a+'\\nif( decayExponent < 0.0 ){ float q=lightDistance/cutoffDistance; q*=q; q=max( 1.0-q*q, 0.0 ); return q*q/( 1.0-decayExponent*lightDistance*lightDistance ); }'); }   // (edits176)
const lantern=new THREE.PointLight(0xffa654,0,11,-0.7); scene.add(lantern);""")
r("bloom:0.055,lift:0.0,","bloom:0.055,lift:0.0,",1)
r("lantern:1.3});","lantern:0.85});")
r("lanternR:11","lanternR:9.5")
r("lantern.distance=under?26:LOOK.lanternR;\n  if(player) lantern.position.set(player.x,player.y+2.3,player.z);","lantern.distance=under?26:LOOK.lanternR; lantern.decay=under?2:-0.7; if(!under&&player&&player.inHouse) lantern.intensity*=0.7;   // (a room has its own fire and candles)\n  if(player){ const a=player.face||0, b=under?0:1; lantern.position.set(player.x+(Math.sin(a)*0.42+Math.cos(a)*0.34)*b,player.y+(under?2.3:1.25),player.z+(Math.cos(a)*0.42-Math.sin(a)*0.34)*b); }")

# 5. made ready behind the loading card
r("  inst(WIN_MAT); mesh(FARL.mat);","  mesh(streetLampMat); inst(WIN_MAT); mesh(FARL.mat);")
r("CROWD.warm=true; armWarm(); handsWarm(true);","CROWD.warm=true; armWarm(); handsWarm(true); LSPR.M.visible=true; LSPR.g.instanceCount=Math.max(1,LSPR.n);")
r("  furnWarm(false); CROWD.warm=false; try{ handsWarm(false);","  LSPR.M.visible=false; LSPR.g.instanceCount=LSPR.n; furnWarm(false); CROWD.warm=false; try{ handsWarm(false);")
