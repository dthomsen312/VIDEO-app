import json as _j,base64 as _b
A=HERE+'/parts/baked/'
art=rd('art.js').replace('@MEAN@',open(A+'mean.json').read()).replace('@META@',open(A+'flora.json').read()).replace('@FLORA@',_b.b64encode(open(A+'flora.bin','rb').read()).decode())
cut("const CLAY_TEX=`","// what a part is made of, from its shape and colour",art+"\n")
r("const CLAY_ROUND=0.7;","const CLAY_ROUND=FACE_ROUND;")
# which way the grain of a timber runs: along its longest side
G="""const _gs=new THREE.Vector3(), _ga=new THREE.Vector3();
function grainOf(g,m,sf){ if(sf!==2) return sf; if(!g.boundingBox) g.computeBoundingBox(); g.boundingBox.getSize(_gs); const e=m?m.elements:null; let best=-1, by=1; for(let i=0;i<3;i++){ const s=[_gs.x,_gs.y,_gs.z][i]; _ga.set(e?e[i*4]:i===0?1:0,e?e[i*4+1]:i===1?1:0,e?e[i*4+2]:i===2?1:0); const l=_ga.length()*s; if(l>best){ best=l; by=Math.abs(_ga.y)/(_ga.length()||1); } } return by>0.72?2:2.3; }
"""
r("function merge(parts){\n",G+"function merge(parts){\n")
r("m=p.m||I, sf=p.surf!==undefined?p.surf:surfOf(p.g,c);","m=p.m||I, sf=grainOf(p.g,p.m,p.surf!==undefined?p.surf:surfOf(p.g,c));")
r("nm.getNormalMatrix(p.m); const sf=p.surf!==undefined?p.surf:surfOf(p.g,C);","nm.getNormalMatrix(p.m); const sf=grainOf(p.g,p.m,p.surf!==undefined?p.surf:surfOf(p.g,C));")
# ---------- the land ----------
cut("terrainMat.onBeforeCompile=sh=>{ clayShader(sh);","terrainMat.extensions={derivatives:true};","""const landShader=sh=>{ clayShader(sh); sh.vertexShader='attribute float pave;\\nvarying float vPave;\\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\\nvPave=pave;'); sh.fragmentShader=sh.fragmentShader.replace('void main() {',LAND_GLSL+'\\nvoid main() {').replace('claySurface(diffuseColor.rgb);','landSurface(diffuseColor.rgb);').replace('if(vSurf<0.5){','if(false){'); };
terrainMat.onBeforeCompile=landShader;
""")
r("FARL.mat=new THREE.MeshLambertMaterial({vertexColors:true});","FARL.mat=toonMat({vertexColors:true});")
cut("FARL.mat.onBeforeCompile=sh=>{","FARL.mat.customProgramCacheKey=","""FARL.mat.onBeforeCompile=sh=>{ landShader(sh); Object.assign(sh.uniforms,FARL.U); sh.fragmentShader='uniform sampler2D mask; uniform vec2 maskO; uniform float maskS;\\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\\n{ vec2 mu=(vClayP.xz-maskO)/maskS; if(mu.x>0.0&&mu.y>0.0&&mu.x<1.0&&mu.y<1.0&&texture2D(mask,mu).r>0.5) discard; }'); };
""")
r("R0:16,R1:3200,RINGS:36,SEG:96,MN:32}","R0:24,R1:3300,RINGS:84,SEG:240,MN:32}")
r("g.setIndex(idx); const gf=g.toNonIndexed(); g.dispose(); gf.computeVertexNormals(); gf.computeBoundingSphere();","g.setIndex(idx); const gf=g; gf.computeVertexNormals(); gf.computeBoundingSphere();")
# ---------- plants ----------
r("const DEC_KEYS=['dec','decB','decC'], SMALL_KEYS","const DEC_KEYS=['dec','decB','decC','mapl','birch'], SMALL_KEYS")
r("function meshKey(o){ return o.t===TREE?DEC_KEYS[o.var||0]:OBJ[o.t].mesh; }","function meshKey(o){ if(o.t===TREE){ const v=o.var||0; return v===2&&o.hue===1&&!o.pink?'mapl':DEC_KEYS[v]; } if(o.t===BIRCH) return 'birch'; if(isRock(o.t)) return ROCKS[(hash2(Math.round(o.x*7),Math.round(o.z*7),55)*3.999)|0]; return OBJ[o.t].mesh; }")
cut("function buildObjMeshes(c){","// matrix for one part of an object: 'trunk' or 'main'","")
r("""  if(part==='trunk'){ const w=o.t===BIRCH?0.75:1; dummy.scale.set(s*w,s*o.ys*(o.t===PINE?0.85:1),s*w); }
  else if(o.t===BIRCH) dummy.scale.set(s*0.72,s*o.ys*1.1,s*0.72);
  else if(o.t===TREE||o.t===PINE||o.t===PALM||o.t===JUNGLE||o.t===WILLOW||o.t===ACACIA||o.t===CACTUS) dummy.scale.set(s,s*o.ys,s);""","""  if(hasTrunk(o)){ const a=s*Math.pow(o.ys,0.5), b=s*Math.pow(o.ys,0.78); dummy.scale.set(a,b,a); }
  else if(o.t===CACTUS) dummy.scale.set(s,s*o.ys,s);""")
r("  if(isTree(o.t)){ M.trunk.setMatrixAt(o.ti,show?objMatrix(o,'trunk'):ZERO); M.trunk.instanceMatrix.needsUpdate=true; }","  if(hasTrunk(o)) M[trunkKey(o)].setMatrixAt(o.ti,show?objMatrix(o,'trunk'):ZERO);")
r("    if(isTree(o.t)){ _hM.copy(objMatrix(o,'trunk')).premultiply(_hT); M.trunk.setMatrixAt(o.ti,_hM); M.trunk.instanceMatrix.needsUpdate=true; }","    if(hasTrunk(o)){ _hM.copy(objMatrix(o,'trunk')).premultiply(_hT); M[trunkKey(o)].setMatrixAt(o.ti,_hM); }")
r("    if(isTree(o.t)){ M.trunk.setColorAt(o.ti,tmpC2.copy(TRUNK_COL[o.t]).multiplyScalar(o.v)); }","    if(hasTrunk(o)) M[trunkKey(o)].setColorAt(o.ti,tmpC2.setScalar(o.v*(o.t===DEAD?0.92:1)));")
r("    else if(FULL_COLOR.has(o.t)){ tmpC.setRGB(o.v,o.v,o.v);","    else if(FULL_COLOR.has(o.t)){ if(CROWN_C[o.t]) tmpC.copy(CROWN_C[o.t]).multiplyScalar(o.v); else tmpC.setRGB(o.v,o.v,o.v);")
for _k in ("ROCK||o.t===BOULDER",): pass
s=s.replace("M.rock.setColorAt(o.mi,tmpC)","M[meshKey(o)].setColorAt(o.mi,tmpC)")
r("if(SB.w>0.5) tmpC.lerp(SB.pal.snow,0.35); M[meshKey(o)]","M[meshKey(o)]")
r("else if(o.t===BUSH){ M.bush.setColorAt(o.mi,SB.pal.bush); }","else if(o.t===BUSH){ M.bush.setColorAt(o.mi,tmpC.set('#5d8f3f').multiply(SB.pal.bush).multiplyScalar(o.v)); }")
r("  else if(o.t===PINE){ out.copy(SB.pal.pine);","  else if(o.t===PINE){ out.copy(PINE_C);")
r("const PINK_SPR=new THREE.Color('#f2a9c4')","const PINE_C=new THREE.Color('#3d7246'), PINK_SPR=new THREE.Color('#f2a9c4')")
r("  if(o.t===BIRCH){ out.copy(SB.pal.birch); }","  if(o.t===BIRCH){ out.copy(SB.pal.birch).multiplyScalar(0.9); }")
r("  const mt=toonMat({vertexColors:true,transparent:true,opacity:1,depthWrite:false});\n  const mc=toonMat({vertexColors:true,transparent:true,opacity:1,depthWrite:false});","  const mt=makeFlora(true), mc=makeFlora(true);")
r("  if(isTree(o.t)){ const p=ghostPart(g,'trunk',g.mt); p.matrix.copy(objMatrix(o,'trunk')); p.visible=true; g.mt.color.copy(TRUNK_COL[o.t]).multiplyScalar(o.v); g.mt.opacity=1; }","  if(hasTrunk(o)){ const p=ghostPart(g,trunkKey(o),g.mt); p.matrix.copy(objMatrix(o,'trunk')); p.visible=true; g.mt.color.setScalar(o.v); g.mt.opacity=1; }")
r("canopyColor(o,g.mc.color); else g.mc.color.setRGB(o.v,o.v,o.v);","canopyColor(o,g.mc.color); else g.mc.color.copy(CROWN_C[o.t]||tmpC.setScalar(o.v));")
r("g.mt.opacity=Math.max(0.28,g.mt.opacity-dt*4); g.mc.opacity=Math.max(0.2,g.mc.opacity-dt*4);","g.mt.opacity=Math.max(0.35,g.mt.opacity-dt*4); g.mc.opacity=Math.max(0.16,g.mc.opacity-dt*4);")
r("    if(!c.group) continue;\n    tmpSphere.center.copy(c.center); tmpSphere.radius=c.radius+30;","    if(!c.group) continue;\n    tmpSphere.center.copy(c.center); tmpSphere.radius=c.radius+30; c.fv=0;")
r("visible=vis&&!(DEC_KEYS.includes(k)&&SB.w>=0.5)&&!(SMALL_KEYS.has(k)&&d>130);","visible=!(SMALL_KEYS.has(k)&&d>90); c.fv=vis||d<50?1:0;")
r("  syncDecor();\n  // a block's mesh","  syncDecor(); forestSync();\n  // a block's mesh")
r("const ghostPool=[];",rd('forest.js')+"\nconst ghostPool=[];")
r("new THREE.InstancedMesh(GEO[k],swayGrass,cap)","new THREE.InstancedMesh(GEO[k],FLORA[k]?floraMat:swayGrass,cap)")
r("const im=new THREE.InstancedMesh(GEO.wheat,swayTree,spots.length);","const im=new THREE.InstancedMesh(GEO.wheat,floraMat,spots.length); im.customDepthMaterial=floraDepth;")
r("  streamChunks(focusX,focusZ,running?2:3);","  TEXU.uWin.value=SB.w; farForest(focusX,focusZ,running?1.2:3); streamChunks(focusX,focusZ,running?2:3);")
# ---------- light ----------
r("  fire:1.6,fireR:14,lamp:1.1,lampR:10,lantern:1.0,lanternR:11};","  fire:1.6,fireR:14,lamp:1.1,lampR:10,lantern:1.0,lanternR:11};\nObject.assign(LOOK,{sun:3.9,sunC:[1,0.91,0.76],lowC:[1,0.52,0.24],hemi:0.98,skyC:[0.42,0.60,1.0],gndC:[0.36,0.31,0.20],duskC:[0.62,0.42,0.62],moon:0.34,moonC:[0.46,0.62,1.0],nHemi:0.17,nSkyC:[0.26,0.38,0.8],nGndC:[0.08,0.09,0.13],noon:0.06,hiT:[1.03,1.0,0.95],shT:[0.95,0.99,1.07],sat:1.1,bloom:0.055,lift:0.0,rays:0.38,expo:0.94,nExpo:1.5,ao:0.75,fire:2.5,lamp:1.5,lantern:1.3});")
r("POST={on:true,rt:null,a:null,b:null,W:0,H:0,paint:false,","POST={on:true,rt:null,all:null,W:0,H:0,paint:false,")
cut("const postFinal=new THREE.ShaderMaterial({vertexShader:PV","function setFx(on){",rd('post.js'))
r("steps:[[1,2048],[0.85,2048],[0.72,1024]]","steps:[[1,4096],[0.85,2048],[0.7,2048],[0.55,1024]]")
r("sun.shadow.mapSize.set(2048,2048);","sun.shadow.mapSize.set(4096,4096);")
r("cityOf(focusX,focusZ,10)?40:55;","cityOf(focusX,focusZ,10)?48:72;")
# ---------- water ----------
r("water.rotation.x=-Math.PI/2; water.receiveShadow=true; scene.add(water);","water.rotation.x=-Math.PI/2; water.receiveShadow=true; scene.add(water);\n"+rd('water.js'))
r("  waterMat.color.copy(SB.pal.water); waterMat.opacity=frozen()?0.97:0.82;","  waterMat.color.copy(SB.pal.water); waterMat.opacity=frozen()?0.97:0.82;\n  { const U=WATR.U; WATR.mesh.position.set(Math.round(focusX/50)*50,0,Math.round(focusZ/50)*50); U.uT.value=t; U.uCol.value.setRGB(0.09,0.29,0.31); U.uIce.value=frozen()?1:0; U.rough.value=weather.amt; U.uAmb.value.copy(hemi.color).multiplyScalar(hemi.intensity);\n    TEXU.uSunD.value.copy(lightDir); TEXU.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity*0.42); const wa=weather.amt; TEXU.uHaze.value.set(lerp(60,8,wa),lerp(0.00058,0.0034,wa*(weather.kind==='snow'?1:0.75))*(1+0.35*dusk),0.0055,1); SUN_SKY.copy(sun.color).multiplyScalar(sunUp?sunK*(1-wa*0.85):0); }")
r("const waterNormals=(()=>{","const SUN_SKY=new THREE.Color(1,0.9,0.7);\nconst waterNormals=(()=>{")
# ---------- sky ----------
cut("  fragmentShader:[\n    'uniform vec3 top,hor,sunCol,sunDir,moonDir,cloudCol;","sky.renderOrder=-10;","""  fragmentShader:`uniform vec3 top,hor,sunCol,sunDir,moonDir,cloudCol,sunLin; uniform float moonAmt,uTime,cloudAmt; uniform sampler2D tC; varying vec3 vP;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1.0,0.0)),f.x),mix(h2(i+vec2(0.0,1.0)),h2(i+vec2(1.0,1.0)),f.x),f.y); }
float fb(vec2 p){ float t=0.0, a=0.5; for(int i=0;i<5;i++){ t+=vn(p)*a; p=p*2.07+vec2(1.7,9.2); a*=0.5; } return t; }
void main(){ vec3 d=normalize(vP); float h=max(d.y,0.0); vec3 c=mix(hor,top,(sqrt(h+0.004)-0.0632)/0.9388); c*=c*1.12; c*=mix(0.8,1.0,smoothstep(-0.3,0.02,d.y));
 float s=max(dot(d,normalize(sunDir)),0.0), m=max(dot(d,normalize(moonDir)),0.0); c+=sunLin*(pow(s,6.0)*0.10+pow(s,40.0)*0.28+pow(s,400.0)*0.9); float disc=smoothstep(0.99985,0.99993,s)*60.0; vec3 mo=vec3(0.75,0.82,1.0)*(smoothstep(0.99955,0.9997,m)*2.2+pow(m,260.0)*0.22+pow(m,18.0)*0.02)*moonAmt;
 float cov=0.0; if(d.y>0.002){ float az=atan(d.z,d.x)*0.159155+uTime*0.00035, el=asin(d.y)*0.63662; vec3 q=texture2D(tC,vec2(az,el)).rgb; float th=mix(0.62,0.12,smoothstep(0.3,0.75,cloudAmt)); cov=smoothstep(th*0.6,th*0.6+0.42,q.g)*smoothstep(0.004,0.07,d.y); float l=pow(q.r,1.7);
  vec3 sh=mix(hor*hor,top*top,0.35)*0.95+vec3(0.02), li=sunLin*1.35+mix(hor*hor,top*top,0.2)*0.75+cloudCol*cloudCol*0.04; vec3 cc=mix(sh,li,smoothstep(0.12,0.95,l)); cc+=sunLin*pow(s,10.0)*(1.0-cov)*1.4*q.g; cc=mix(cc,c,(1.0-smoothstep(0.0,0.22,d.y))*0.55);
  // a heavy sky when the weather closes in
  float ov=smoothstep(0.55,0.92,cloudAmt); if(ov>0.0){ vec2 uv=d.xz/(d.y+0.14)*1.2+vec2(uTime*0.012,uTime*0.005); float n=fb(uv*0.8)*0.7+fb(uv*2.3+3.0)*0.3; vec3 gr=mix(hor*hor*0.62,hor*hor*1.05,n); cc=mix(cc,gr,ov); cov=mix(cov,1.0,ov*smoothstep(0.0,0.12,d.y)*(0.75+0.25*n)); }
  c=mix(c,cc,cov*0.97); }
 c+=(sunLin*disc+mo)*(1.0-cov*0.96); gl_FragColor=vec4(sqrt(max(c,0.0)),1.0); }`
}));
""")
r("uTime:{value:0},cloudCol:","uTime:{value:0},sunLin:{value:new THREE.Color(1,0.9,0.7)},tC:TEXU.tC,cloudCol:")
r("  scene.background.copy(vHor); scene.fog.color.copy(vHor);","  scene.background.copy(vHor); scene.fog.color.copy(vHor); skyU.sunLin.value.copy(SUN_SKY);")
# the old lumps of cloud are gone: the sky has real ones
r("const m=new THREE.Mesh(cloudGeo,cloudMat); m.castShadow=false;","const m=new THREE.Mesh(cloudGeo,cloudMat); m.castShadow=false; cloudMat.visible=false;")
# ---------- the meadow, in the same light ----------
r("  const m=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});\n  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,U);","  const m=toonMat({side:THREE.DoubleSide});\n  m.onBeforeCompile=s=>{ clayShader(s); Object.assign(s.uniforms,U);")
r("\n      .replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\\n#ifdef DOUBLE_SIDED\\n vLightBack=vLightFront; vIndirectBack=vIndirectFront;\\n#endif')","")
r("diffuseColor.rgb=vG*mix(0.7,1.3,vH)+vec3(0.05,0.055,0.0)*vH*vH;');","float n1=vnz(vClayP.xz*0.045+3.0), n2=vnz(vClayP.xz*0.19+9.0); vec3 c2=vG*vG, gt=mix(c2*vec3(1.08,0.96,0.66),c2*vec3(0.66,0.86,0.66),n2)*(0.74+0.34*n1+0.18*n2); vec4 t=texture(tL,vec3(vMu.x,1.0-vMu.y,12.0)); vec2 ts=vMu*512.0, q1=dFdx(ts), q2=dFdy(ts); t.a*=1.0+0.3*max(0.0,0.5*log2(max(dot(q1,q1),dot(q2,q2))+1e-6)); if(t.a<0.42) discard; diffuseColor.rgb=sqrt(gt*t.rgb*t.rgb*mix(3.6,5.6,vH)*mix(0.82,1.2,vnz(vClayP.xz*1.1))); sTrans=0.4+0.4*vH; sAO=mix(0.9,1.0,vH); sRough=0.85; sSpec=0.015; sWN=normalize(vec3(vClayN.x*0.35,1.0,vClayN.z*0.35)); sOn=1.0;');")
# ---------- loading ----------
r('<div id="hud" hidden','<div id="artload"><b>Realmstead</b><div id="artbar"><i></i></div></div>\n<div id="hud" hidden')
r("initStore();\n// ================= playtest bots","initStore(); artLoad();\n// ================= playtest bots")
r("window.realmstead={pth,","window.realmstead={BEASTS,raiseArmy,get roadH(){return roadH;},wallBetween,cityStations,getActionsX:getActions,beastDie,beastStep,byRoad23,buildTerrainFn:buildTerrain,caveDress23,homeGoods,stealFrom,watchers,HEAT,HOMEB,chestsNear,placedChests,world23,plan23,plots23,paveOne,slopeAt,get spawn(){return spawnPt;},get features(){return features;},get cities(){return CITIES;},newWorld,ensureReg,sField,floorAt,forestSync,farForest,farPlants,chunkAt,FARL,farLandStep,ART,TEXU,FOREST,WATR,FARM,QUAL,POST,TV,floraMat,terrainMat,vcMat,cityMat,FLORA,renderer,scene,camera,sun,hemi,pth,")

# the spiky tufts give way to the meadow: what is left of them grows only past its edge
r("for(const k of ['grass','flower','fern','reed','shrub','tall','spike']){","for(const k of ['flower','fern','reed','shrub','spike']){")
r("      else if(k==='shrub') tmpC.copy(SB.pal.fern).multiplyScalar(it.v*0.86);","      else if(k==='shrub') tmpC.copy(SB.pal.fern).lerp(tmpC2.set('#7f9a4a'),0.35+0.1*it.hue).multiplyScalar(it.v*1.08);")

s=s.replace("'Clay effects: '","'Effects: '")
