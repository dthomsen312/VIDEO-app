# (27 December, the owner, with pictures: "a lot of these things look very fake and plastic"; "the way the crown sits on the
# king's head. It just feels off"; "make sure that all the textures in the game interact with each other, and nothing really
# clips") What people hold and wear, made to measure: parts/arms.js. Tests: tests/play/arms.test.mjs, figures.test.mjs.
#
# 1. the shapes, in place of the old ones (each made the first time it is asked for)
cut("const RG={\n","const BLACK=matOf('#141414'),",rd('arms.js')+rd('necks.js')+"""const RG={}; for(const [k,g] of [['crown'],['sword'],['spear'],['hatchet'],['pickaxe'],['ipick'],['shovel']]) Object.defineProperty(RG,k,{get:()=>armGeo(g||k)});
""")
# (the fairest two skins were paler than anyone's: they burnt out white in the sun)
r("SKIN=['#e4c4a0','#c99a72','#a8754e','#f0d4b8','#8a5a3c'], HAIR=['#3b2a1e','#6b4a2a','#1e1a18','#a87a3a','#8a8a86','#b0522e'];\nlet bowG=null;\nconst bowGeo=()=>bowG||(bowG=new THREE.TorusGeometry(0.42,0.03,4,9,Math.PI*0.9));\n","SKIN=['#c79b78','#b5825a','#936241','#d0a88e','#6e442c'], HAIR=['#3b2a1e','#6b4a2a','#1e1a18','#a87a3a','#8a8a86','#96512f'];\n")
# 2. metal: `surf` 0.2 to 0.45 (over 0.35 mail) on what is drawn with vcMat. It has next to no colour of its own but shows what is
# round it, the sky where it is turned up, the ground and the dark of far things where it is not, so it brightens and darkens as it
# moves; and nothing that moves wears the mottling laid out in the world
r("const vcMat=toonMat({vertexColors:true}); vcMat.onBeforeCompile=sh=>{ clayShader(sh); seeShader(sh); }; vcMat.customProgramCacheKey=()=>'vcSee';","""const METAL_GLSL=`if(vSurf>0.2&&vSurf<0.45){ vec3 mN=normalize(vClayN), mV=normalize(cameraPosition-vClayP), mR=reflect(-mV,mN), mC=diffuseColor.rgb; float mail=step(0.35,vSurf), nv=clamp(dot(mN,mV),0.0,1.0), open=mix(1.0,0.2,clayIndoor)*sAO;
 vec3 mF=mC+(1.0-mC)*pow(1.0-nv,5.0)*0.4, sky=vec3(0.5), sunl=vec3(0.0), amb=irradiance*0.3183;
#ifdef USE_FOG
 sky=mix(fogColor,uSkyT,(sqrt(max(mR.y,0.0)+0.004)-0.0632)/0.9388); sky*=sky*0.95; sky=mix(vec3(dot(sky,LUM)),sky,0.32-0.2*mail);
#endif
#if NUM_DIR_LIGHTS > 0
 sunl=directionalLights[0].color*max(uSunD.y,0.0);
#endif
 vec3 low=vec3(0.19,0.165,0.12)*(amb+sunl*0.45), env=mix(low,sky,smoothstep(-0.2-0.5*mail,0.2+0.4*mail,mR.y));
 env*=1.0-(1.0-mail)*exp(-14.0*(mR.y-0.04)*(mR.y-0.04))*(0.5+0.4*sin(mR.x*7.0+0.8)*cos(mR.z*6.0-0.4));
 reflectedLight.directDiffuse*=mix(0.1,0.2,mail); reflectedLight.indirectDiffuse=mix(vec3(dot(reflectedLight.indirectDiffuse,LUM)),reflectedLight.indirectDiffuse,0.35);
 outgoingLight=mF*env*open*mix(1.0,0.5,mail)+min(reflectedLight.directSpecular*mC,vec3(1.6))*mix(1.0,0.4,mail)+reflectedLight.directDiffuse+reflectedLight.indirectDiffuse*mix(0.2,0.6,mail); }
`;
function metalShader(sh){ sh.fragmentShader=sh.fragmentShader.replace('if(vSurf<0.5){ float pv=','if(vSurf<0.2&&diffuseColor.a>0.5){ float pv=').replace('clayWeather(diffuseColor.rgb);','if(vSurf>0.2&&vSurf<0.45){ sRough=0.36; sSpec=1.0; if(vSurf>0.35){ sRough=0.62; vec2 mu=vCut; float odd=mod(floor(mu.y),2.0), mr=length((fract(vec2(mu.x+0.5*odd,mu.y))-0.5)*vec2(1.0,1.15)); diffuseColor.rgb*=mix(0.93,mix(0.6,1.25,1.0-smoothstep(0.05,0.17,abs(mr-0.34))),1.0-smoothstep(0.2,0.55,max(fwidth(mu.x),fwidth(mu.y)))); } }\\nclayWeather(diffuseColor.rgb);').replace('{ vec2 cq=vClayP.xz*0.011+uCloud.xy;',METAL_GLSL+'{ vec2 cq=vClayP.xz*0.011+uCloud.xy;'); }
const vcMat=toonMat({vertexColors:true}); vcMat.onBeforeCompile=sh=>{ clayShader(sh); seeShader(sh); roomShader(sh); metalShader(sh); }; vcMat.customProgramCacheKey=()=>'vcMetal';""")
# 3. who carries what. Townsfolk: an apron and a basket of loaves, a hide apron and a hammer, a hoe, an axe, a pail, a strongbox
r("  citG={apron:new THREE.BoxGeometry(0.5,0.6,0.05),hat:new THREE.ConeGeometry(0.5,0.3,8),hood:new THREE.ConeGeometry(0.31,0.45,8),bucket:new THREE.CylinderGeometry(0.15,0.12,0.26,8),loaf:new THREE.BoxGeometry(0.36,0.16,0.2),crate:new THREE.BoxGeometry(0.42,0.3,0.34),\n    hammer:merge([{g:new THREE.CylinderGeometry(0.035,0.035,0.62,5),m:RT(Math.PI/2,0,0,0,0,0.26),c:'#6b4f37'},{g:new THREE.BoxGeometry(0.12,0.24,0.14),m:T(0,0,0.56),c:'#4a4a50'}])};\n","  citG={apron:armApron(),hood:armHood()}; citG.apron.userData.low=()=>citG.apronLow||(citG.apronLow=armApron(true)); citG.hood.userData.low=()=>citG.hoodLow||(citG.hoodLow=armHood(true));\n")
r("const parts=o.parts=[], put=(bone,g,col,m)=>parts.push({bone,g,c:col,m});","const parts=o.parts=[], put=(bone,g,col,m)=>parts.push({bone,g,c:col,m}), hold=(bone,k)=>parts.push(armPart(bone,k));")
r("  if(job==='baker') put('spine',cg.apron,'#f4f1ea',MX(0,-0.08,0.16,0.8,1,1,0.12));\n  if(job==='smith'){ put('spine',cg.apron,'#6b4a32',MX(0,-0.08,0.16,0.8,1,1,0.12)); put('handR',cg.hammer,null,MX(0,0,0,1)); }\n  if(job==='farmer') put('handR',RG.shovel,null,MX(0,0,0,1));\n  if(job==='priest') put('head',cg.hood,S.b,MX(0,0.42,-0.02,0.75));\n  if(job==='woodcutter') put('handR',RG.hatchet,null,MX(0,0,0,1));\n  if(job==='guard') put('handR',RG.spear,null,MX(0,0,0,1));\n  if(job==='water') put('handL',cg.bucket,'#7a5a3a',MX(0,-0.12,0,1));\n  if(job==='baker') put('handL',cg.loaf,'#c08a4a',MX(0,-0.05,0.12,1));\n  if(job==='merchant') put('handL',cg.crate,'#a07a4a',MX(0,-0.08,0.16,1));\n","""  if(job==='baker'){ put('spine',cg.apron,'#a79e8b',MX(0,0,0,1)); hold('handL','basket'); }
  if(job==='smith'){ put('spine',cg.apron,'#5b3f2b',MX(0,0,0,1)); hold('handR','hammer'); }
  if(job==='farmer') hold('handR','hoe');
  if(job==='priest') o.hood=true, parts.push({bone:'head',g:cg.hood,c:shade(S.b,1.15),m:new THREE.Matrix4().makeRotationFromQuaternion(SKULL_Q)});
  if(job==='woodcutter') hold('handR','axe');
  if(job==='guard') hold('handR','spear');
  if(job==='water') hold('handL','pail');
  if(job==='merchant') hold('handL','coffer');
""")
# soldiers, kings, and your own people at their work
r("    if(ar){ parts.push({bone:'handL',g:bowGeo(),c:'#6b4f37',m:MX(0,0,0.05,1,1,1,0,Math.PI/2,0)}); parts.push({bone:'spine',g:uBox(),c:'#5a4030',m:MX(0.1,0.28,-0.2,0.14,0.5,0.14,0,0,0.3)}); }","    if(ar) parts.push(armPart('handL','bow'),armPart('spine','quiver'));")
r("parts.push({bone:'handR',g:sw?RG.sword:RG.spear,c:null,m:MX(0,0,0,1)}); parts.push({bone:'handL',g:RG.shield,c:S.a,slot:'shield',m:MX(-0.1,0.12,0.08,el?1.15:1)}); }","parts.push(armPart('handR',sw?'sword':'spear')); parts.push({bone:'handL',g:uBox(),c:S.a,slot:'shield',m:MX(0,0,0,el?1.08:1)}); }")
r("parts:[{bone:'handR',g:RG.sword,c:null,m:MX(0,0,0,1)}]}); hp=700; }","parts:[armPart('handR','kingsword')]}); hp=700; }")
r("const JOB_TOOL={lumber:'hatchet',mine:'pickaxe',cavemine:'pickaxe',claypit:'pickaxe',farm:'hatchet'};","const JOB_TOOL={lumber:'axe',mine:'ipick',cavemine:'ipick',claypit:'shovel',farm:'sickle'};")
r("m.toolMesh=new THREE.Mesh(RG[tk],vcMat);","m.toolMesh=armMesh(tk);")
# 4. on them: the crown and the helms on the skull, a shield by its grip, everything turned in the fist as it is carried
cut("const PPL_HELM=new Map(); let PPL_NAPE=null,","function pplGear(m){ if(m.pplGear) return m.pplGear;","""const PPL_HELM=new Map(), PPL_SHIELD=new Map(); let PPL_NAPE=null;
function pplShieldGeo(col,low){ const key=low?col+'|low':col; let g=PPL_SHIELD.get(key); if(g) return g;
  g=armMerge(armShield(col,low)); PPL_SHIELD.set(key,g); if(!low) g.userData.low=()=>pplShieldGeo(col,true); return g; }
function pplHelmGeo(st,pl,low){ if(st!=='plume') pl=''; const key=st+'|'+pl+(low?'|low':''); let g=PPL_HELM.get(key); if(g) return g;
  g=armMerge(armHelm(st,pl||'#8a8a86',low)); PPL_HELM.set(key,g); if(!low) g.userData.low=()=>pplHelmGeo(st,pl,true); return g; }
""")
cut("function pplGear(m){ if(m.pplGear) return m.pplGear;","// the artist's people as painted, measured unlit from eight sides","""function pplGear(m){ if(m.pplGear) return m.pplGear; const L=[], K=m.rig.look||{}, add=(bone,g,col,o)=>{ const x=new THREE.Mesh(g,col?toonMat({color:col}):vcMat); x.castShadow=x.receiveShadow=true; L.push(Object.assign({bone,mesh:x},o)); return x; };
  for(const p of K.parts||[]){
    if(p.slot==='shield'&&(p.c0||p.c)){ add('handL',pplShieldGeo(p.c0||p.c)).scale.setScalar(p.m?p.m.elements[0]:1); continue; }
    const rest=p.arm?ARM_REST[p.arm]:undefined, x=add(p.bone,p.g,p.arm?null:p.c,p.arm?{rest,bow:p.arm==='bow',hang:/^(pail|basket|coffer)$/.test(p.arm)}:{}); if(p.m) p.m.decompose(x.position,x.quaternion,x.scale); if(rest!==undefined) x.rotation.x=rest; }
  if(K.crown){ const c=add('head',RG.crown); c.quaternion.copy(SKULL_Q); c.position.set(0,0.13,0).applyQuaternion(SKULL_Q); }
  if((m.kind==='soldier'||m.job==='guard')&&K.helm) add('head',pplHelmGeo(K.helm===true?'plain':K.helm,K.plume||'#8a8a86')).quaternion.copy(SKULL_Q);
  return m.pplGear=L; }
""")
r("const PPL_HELM_C={spike:'#6a6c72',plume:'#c8ccd4',gilt:'#a07c2c',leather:'#9b7a52',plain:'#a9aeb6'};","const PPL_HELM_C={spike:'#66686d',plume:'#a9adb2',gilt:'#a39f92',leather:'#7a5636',plain:'#85888d'};")
r("lerp(new THREE.Color('#e2b33a'),0.45)","lerp(new THREE.Color(ARM_C.gold),0.45)")
# (the jointed figure that stands in for all this on an old graphics card)
r("  if(o.crown) B.add('head',RG.crown,MX(0,1.82,-0.008,0.326,0.36,0.326),null);","  if(o.crown) B.add('head',RG.crown,MX(0,1.775,-0.008,1.12),null);")
r("      M.multiply(MX(0.05,0.04,0.06,0.82*s.x,0.82*s.x,0.82*s.x,0,Math.PI/2+0.95,0)); }","      M.multiply(new THREE.Matrix4().makeBasis(new THREE.Vector3(0.81,0,0.59),new THREE.Vector3(0.59,0,-0.81),new THREE.Vector3(0,1,0))).multiply(new THREE.Matrix4().makeScale(s.x,s.x,s.x)); }")
r("      if(p.bone==='handR'){ if(!g.boundingBox)","      if(p.bone==='handR'&&p.arm&&p.arm!=='spear') M.multiply(new THREE.Matrix4().makeRotationX(ARM_REST[p.arm]||0)); else if(p.bone==='handR'){ if(!g.boundingBox)")
# 5. standing, walking and striking with them
r("    PEOPLE.ready=true; }\n","    neckSet(); armClips(); PEOPLE.ready=true; }\n")
r("  if(want!==M.base){ if(M.prev&&M.prev!==M.baseA) M.prev.stop();","  if(R.m) want=armWant(want,R.m,dt); const same=want!==M.base&&armGait(want)===armGait(M.base);\n  if(want!==M.base){ if(M.prev&&M.prev!==M.baseA) M.prev.stop();")
r("a.time=0.22; } a.play(); M.baseA=a; M.base=want; }","a.time=0.22; } a.play(); if(same&&M.prev) a.time=M.prev.time; M.baseA=a; M.base=want; }")
r("const a=act(R.shotClip||'Sword_Regular_A'); a.setLoop(THREE.LoopOnce,1); a.clampWhenFinished=true; a.reset(); a.timeScale=a.getClip().duration/0.4;","const hn=R.shotClip||armHit(R.m), a=act(hn); a.setLoop(THREE.LoopOnce,1); a.clampWhenFinished=true; a.reset(); a.timeScale=a.getClip().duration/(ARM_SPAN[hn]||0.4);")
r("m.moving,m.swing,R.climbV!==undefined,dt,false,(m.speedNow||0)>4);","m.moving,m.swing,R.climbV!==undefined,dt,false,(m.speedNow||0)>4); armHands(m,F);")
# your own tools, and a friend's
r("for(const t of ['hatchet','pickaxe','sword','shovel']){ const m=new THREE.Mesh(RG[t],vcMat); m.visible=false; m.castShadow=true; m.rotation.x=0; player.rig.handR.add(m); player.tools[t]=m; }","for(const t of ['hatchet','pickaxe','sword','shovel']){ const m=armMesh(t); m.visible=false; player.rig.handR.add(m); player.tools[t]=m; }")
cut("  // (v156, the critic: \"at rest the axe hangs blade-down by the knee\")","  // the paraglider's canopy, shown only in flight","")
r("for(const t of ['hatchet','pickaxe','sword','shovel']){ const m=new THREE.Mesh(RG[t],vcMat); m.visible=false; m.castShadow=true; if(rig.model) m.rotation.x={hatchet:-1.6,pickaxe:-1.6,sword:1.3,shovel:1.2}[t]||0; rig.handR.add(m); tools[t]=m; }","for(const t of ['hatchet','pickaxe','sword','shovel']){ const m=armMesh(t); m.visible=false; rig.handR.add(m); tools[t]=m; }")
r("    if(player.tools.pickaxe){ const pg=","    armTools(player.tools,R);\n    if(player.tools.pickaxe){ const pg=")
r("    for(const k in a.tools) a.tools[k].visible=k===a.tool&&!a.swim;\n","    for(const k in a.tools) a.tools[k].visible=k===a.tool&&!a.swim; armTools(a.tools,R);\n")
# made behind the loading card
r("    try{ crowdInit(); }catch(e){ CROWD.on=false; console.error(e); } CROWD.warm=true;\n","    try{ crowdInit(); }catch(e){ CROWD.on=false; console.error(e); } CROWD.warm=true; armWarm();\n")
# (the stand-in carries the plain shapes: someone seldom drawn that way cost each army's first soldier 8 ms, its fine sword and shield laid into the figure)
r("let pm=p.m?p.m.clone():new THREE.Matrix4(), g=p.g, c=p.c||null;","let pm=p.m?p.m.clone():new THREE.Matrix4(), g=p.g.userData.low?p.g.userData.low():p.g, c=p.c||null;")
r("g=pplShieldGeo(p.c0||p.c); c=null; shieldL=true;","g=pplShieldGeo(p.c0||p.c,true); c=null; shieldL=true;")
# (under a hood the hair is tucked away, as under a helm)
r("    helm:key==='soldier_m'&&o.helm?(o.helm===true?'plain':o.helm):null,crown:!!o.crown,","    helm:key==='soldier_m'&&o.helm?(o.helm===true?'plain':o.helm):null,hood:!!o.hood,crown:!!o.crown,")
r("x.color.copy(L.hairT); x.visible=!L.helm; }","x.color.copy(L.hairT); x.visible=!L.helm&&!L.hood; }")
