# edits153: water only where water is (owner, 27 December: "make sure that when I'm digging down, I don't see water at water level if I'm on
# land. That would be annoying if a person was just trying to dig a hole and they were just constantly swimming in water or looking at
# water ... Maybe make it so that the water is only generated where water should be generated"). A pit on dry land and a cave are dry however
# deep, to look at and to stand in; ground dug open from a river or the sea fills as far as a way leads under the water's level, a bank left
# standing holds it, and packed shut it is dry again. dry.js says where water is; here is everything that asks.
r("// one cell: a river's own current; still water by a river's mouth",rd('dry.js')+"// one cell: a river's own current; still water by a river's mouth")
r("WATR.U.tF={value:FLOWM.tex};","WATR.U.tDry={value:null}; WATR.U.uDry={value:new THREE.Vector4(0,0,0,0)}; WATR.U.tF={value:FLOWM.tex};")
r("DRY.tex.generateMipmaps=false; DRY.tex.needsUpdate=true;","DRY.tex.generateMipmaps=false; DRY.tex.needsUpdate=true; WATR.U.tDry.value=DRY.tex;")
# 1. what is drawn: the water's own picture, and the plain sheet of it where the picture's effects are off
DRYGL="if(uDry.w>0.5){ vec2 du=(%s-uDry.xy)*uDry.z; if(du.x>0.0&&du.y>0.0&&du.x<1.0&&du.y<1.0&&texture2D(tDry,du).r<0.04) discard; }"
r("fragmentShader:LZ+`uniform sampler2D tS,tW,tF; uniform vec2 res,uFC;","fragmentShader:LZ+`uniform sampler2D tS,tW,tF,tDry; uniform vec4 uDry; uniform vec2 res,uFC;")
r("if(zs<zw-0.015-zw*0.0025) discard;\n vec3 V=cameraPosition-wp;","if(zs<zw-0.015-zw*0.0025) discard;\n "+DRYGL%"wp.xz"+"\n vec3 V=cameraPosition-wp;")
r("water.rotation.x=-Math.PI/2; water.receiveShadow=true; scene.add(water);","""water.rotation.x=-Math.PI/2; water.receiveShadow=true; scene.add(water);
waterMat.onBeforeCompile=sh=>{ sh.uniforms.tDry=WATR.U.tDry; sh.uniforms.uDry=WATR.U.uDry; sh.vertexShader='varying vec2 vDry;\\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\\nvDry=(modelMatrix*vec4(transformed,1.0)).xz;');
  sh.fragmentShader='uniform sampler2D tDry; uniform vec4 uDry; varying vec2 vDry;\\n'+sh.fragmentShader.replace('void main() {','void main() { """+DRYGL%"vDry"+"""'); };""")
# (the sea's level is left undrawn deep in a cave; not while you swim in a deep cutting of your own)
r("WATR.mesh.visible=!(player.under&&player.y<groundAt(player.x,player.z)-5);","WATR.mesh.visible=!(player.under&&!DRY.wet.size&&player.y<groundAt(player.x,player.z)-5);")
# 2. the ground's own changes: dug, packed, levelled, a clay pit's works, a friend's, a world loaded or left
r("  psCache.clear();\n  dirtyGround(x-R,x+R,z-R,z+R,false); digSettle(x-R,x+R,z-R,z+R);   // (edits116)","  psCache.clear(); wetDug(out);\n  dirtyGround(x-R,x+R,z-R,z+R,false); digSettle(x-R,x+R,z-R,z+R);   // (edits116)")
r("  psCache.clear(); if(xa<1e9){ dirtyGround(xa,xb,za,zb,false);","  psCache.clear(); if(xa<1e9){ wetDug(list.slice(0,600)); dirtyGround(xa,xb,za,zb,false);")
r("  if(!n) return 0;\n  dirtyGround(x-R,x+R,z-R,z+R,mode==='path');","  if(!n) return 0;\n  if(mode!=='path') wetCols(sent);\n  dirtyGround(x-R,x+R,z-R,z+R,mode==='path');")
r("if(sent.length){ hcache.clear(); dirtyGround(cx-R,","if(sent.length){ hcache.clear(); wetCols(sent); dirtyGround(cx-R,")
r("    hcache.clear();\n    if(xa<1e9){ dirtyGround(xa,xb,za,zb,!!d.path);","    hcache.clear();\n    if(xa<1e9){ if(!d.path) wetCols(d.c.slice(0,400)); dirtyGround(xa,xb,za,zb,!!d.path);")
r("terra.clear(); paths.clear(); flowCache.clear(); foam.length=0;","terra.clear(); paths.clear(); flowCache.clear(); foam.length=0; dryReset();")
r("  powerTick(0); buildHotbar(); renderRes();\n  streamChunks(player.x,player.z,14);\n}\nfunction ago(","  powerTick(0); buildHotbar(); renderRes(); wetAll();\n  streamChunks(player.x,player.z,14);\n}\nfunction ago(")
r("  if(HITSTOP>0&&!net.active){ HITSTOP-=dt; return; }","  dryTick();\n  if(HITSTOP>0&&!net.active){ HITSTOP-=dt; return; }")
# 3. you: you swim where water is, on the ground's own floor where it is not; come up through it, never in one jump
r("swimming=g0<-1.3&&!frozen()&&player.y<0.4;\n  player.swimming=swimming;","gw=waterBed(player.x,player.y,player.z,g0), swimming=gw<-1.3&&!frozen()&&player.y<0.4;\n  player.swimming=swimming; player.bedW=gw;")
r("  if(((g0<-0.2&&player.y<0.2)||(g0<3&&(player.blockedSteep||0)>0))&&!frozen())","  if(((gw<-0.2&&player.y<0.2)||(g0<3&&(player.blockedSteep||0)>0))&&!frozen())")
r("  else if(g0<-0.3&&!frozen()&&player.y<0.2) spd*=0.62;","  else if(gw<-0.3&&!frozen()&&player.y<0.2) spd*=0.62;")
r("  if(ground<0) floor=frozen()?0:ground<-1.3?-1.05+Math.sin(performance.now()/650)*0.04:ground;","  if(ground<0&&floatY(player.x,player.y,player.z)>-1e8) floor=frozen()?0:ground<-1.3?Math.max(ground,Math.min(-1.05+Math.sin(performance.now()/650)*0.04,player.y+dt*4)):ground;")
r("(player.wetT||0)>14&&(groundAt(player.x,player.z)<-0.2||","(player.wetT||0)>14&&((player.bedW===undefined?groundAt(player.x,player.z):player.bedW)<-0.2||")
# (whoever was 30 m under the sea's level was "lost to the deep": the great caves go down past 50, and nobody had been able to get there)
r("  if(player.y<-30) die('You were lost to the deep.');","  if(lostDeep(player.x,player.y,player.z)) die('You were lost to the deep.');")
r("  if(!(y>-30)){ if(PCH.dry) return Object.assign({},PCH.dry);","  if(lostDeep(x,y,z)){ if(PCH.dry) return Object.assign({},PCH.dry);")
r("  if(groundAt(x,z)<-1.2&&deckAt(x,z)<-1e8){ const w=dryNear(x,z);\n    if(w){","  if(groundAt(x,z)<-1.2&&deckAt(x,z)<-1e8&&waterHere(x,y,z)){ const w=dryNear(x,z);\n    if(w){")
r("player.grounded&&!player.swimming&&player.y>-30&&groundAt(player.x,player.z)>0.2)","player.grounded&&!player.swimming&&!lostDeep(player.x,player.y,player.z)&&groundAt(player.x,player.z)>0.2)")
# 4. everyone else: people, animals, a friend's figure, a tame dragon
r(":Math.max(mobFloor(m.x,m.y,m.z,m.r),!m.pup&&m.standTop>-1e8?m.standTop:-1e9,deckAt(m.x,m.z),frozen()?0:-0.9); }",":Math.max(bodyFloor(m,m.r),!m.pup&&m.standTop>-1e8?m.standTop:-1e9,deckAt(m.x,m.z)); }")
r("  m.y=Math.max(mobFloor(m.x,m.y,m.z,1),frozen()?0:-0.9);","  m.y=bodyFloor(m,1);")
r("  m.y=Math.max(mobFloor(m.x,m.y,m.z,m.r),frozen()?0:-0.9,LADS.length?ladderAt(m,m.y):-1e9);","  m.y=Math.max(bodyFloor(m,m.r),LADS.length?ladderAt(m,m.y):-1e9);")
r("const h=Math.max(groundAt(x,z),deckAt(x,z),frozen()?0:-0.9);","const g=groundAt(x,z), h=Math.max(g,deckAt(x,z),g<0?floatY(x,g,z):-1e9);")
r("if(gN<-1.2&&gN<standH-0.01&&!frozen()&&deckAt(nx,nz)<-1e8&&!m.onLad)","if(gN<-1.2&&gN<standH-0.01&&!frozen()&&deckAt(nx,nz)<-1e8&&!m.onLad&&waterHere(nx,gN,nz))")
r("if(gN<-0.3&&gN<standH-0.01&&deckAt(nx,nz)<-1e8)","if(gN<-0.3&&gN<standH-0.01&&deckAt(nx,nz)<-1e8&&waterHere(nx,gN,nz))")
r("      if(groundAt(m.x,m.z)<-1.3&&!frozen()&&deckAt(m.x,m.z)<-1e8&&!(m.y>0.3)&&","      if(groundAt(m.x,m.z)<-1.3&&!frozen()&&deckAt(m.x,m.z)<-1e8&&!(m.y>0.3)&&waterHere(m.x,m.y,m.z)&&")
# 5. what is heard: no water in a dry pit
r("  if(groundAt(x,z)<-0.45){ const k=waterKind(x,z); best[k]=0; }","  if(lowWet(x,z)<-0.45){ const k=waterKind(x,z); best[k]=0; }")
r("if(groundAt(px,pz)>=-0.45) continue;","if(lowWet(px,pz)>=-0.45) continue;")
# 6. ground dug or hollow where no water stands is not dark and wet, however low it lies (grow under 0 says so)
r("    if(kind===1){ rockColor(info[o+4],info[o],info[o+3],tmpC); }\n    else if(kind===2){","    if(kind&&info[o]<1.25&&dryFace((pos[f*9]+pos[f*9+3]+pos[f*9+6])/3,info[o],(pos[f*9+2]+pos[f*9+5]+pos[f*9+8])/3)) gv=-1;\n    if(kind===1){ rockColor(info[o+4],info[o],info[o+3],tmpC); }\n    else if(kind===2){")
r("float wet=1.0-smoothstep(0.12,0.75+0.4*n2,p.y);","float wet=(1.0-smoothstep(0.12,0.75+0.4*n2,p.y))*(1.0-clamp(-vGrow,0.0,1.0));")
r("smoothstep(0.17,0.42,dot(N,normalize(cameraPosition-p)))),vGrow);","smoothstep(0.17,0.42,dot(N,normalize(cameraPosition-p)))),max(vGrow,0.0));")
r("tk=vGrow*smoothstep(16.0,40.0,dist);","tk=max(vGrow,0.0)*smoothstep(16.0,40.0,dist);")
r("sTrans=gG/gW*uGF.w*vGrow;","sTrans=gG/gW*uGF.w*max(vGrow,0.0);")
