# (edits217) The owner's recording and pictures of 31 December: riding to a town in the rain. Its checks: tests/play/ride.test.mjs, tests/play/rain.test.mjs.
# ---- the horse's jump (parts/leap.js): it floated over the meadow with its legs galloping on ----
r("function beastShot(B,n,dur){", rd('leap.js')+"function beastShot(B,n,dur){")
r("N,still?null:{free:true,low:steedLow})); }); q.push(done); return q; }", "N,still?null:{free:true,low:steedLow})); }); q.push(()=>{ L.Jump=gaitClip(h,'Jump',1,LEAP.N,leapMake(STEED.G)); }); q.push(done); return q; }")
r("if(B.shot) B.shot.setEffectiveWeight(B.sw); B.mixer.update(dt); }", "if(B.shot) B.shot.setEffectiveWeight(B.sw); leapPlay(B); B.mixer.update(dt); }")
r("  // (farther off it moves at half the rate: nobody can tell)\n  B.acc=(B.acc||0)+dt;", "  if(B.C.Jump) leapStep(B,m,dt);\n  // (farther off it moves at half the rate: nobody can tell)\n  B.acc=(B.acc||0)+dt;")
r("BLAND.n>=BLAND.max||B.sw>0.02||", "BLAND.n>=BLAND.max||B.sw>0.02||B.leap>0.35||")
r("if(B.gn===g.n) trackBeast(R,B,m,g,B.ph,ph);", "if(B.gn===g.n&&!(B.leap>0.3)) trackBeast(R,B,m,g,B.ph,ph);")
# (its rider goes with it: forward over its neck as it rises)
r("g.rotation.set(_rsE.x*0.55,m.rig.g.rotation.y,_rsE.z*0.7);", "g.rotation.set(_rsE.x*0.55+(B.leap||0)*(0.34-0.42*(B.lu||0)),m.rig.g.rotation.y,_rsE.z*0.7);")

# ---- the mouse: any key or click while you play catches it again; a browser that will not give it lets you look round all the same; its pointer shows only when there is something to point at ----
r("function requestLock(){ if(!$('title').hidden&&$('loading').hidden) return;", """const LOOKM={free:false,out:false,t:-1e9,on:null};
const lookPlay=()=>running&&!paused&&!BM.open&&!!player&&player.alive&&!anyOverlay();
function lookGrab(){ LOOKM.out=false; if(locked||!lookPlay()) return; const n=performance.now(); if(n-LOOKM.t<500) return; LOOKM.t=n; requestLock(); }
function lookTick(){ const on=lookPlay()&&!LOOKM.out; if(on!==LOOKM.on){ LOOKM.on=on; document.body.classList.toggle('play',on); } }
function requestLock(){ if(!$('title').hidden&&$('loading').hidden) return;""")
r("document.addEventListener('pointerlockchange',()=>{ locked=document.pointerLockElement===cvs; if(!locked) mouseDown=false; });",
  "document.addEventListener('pointerlockchange',()=>{ locked=document.pointerLockElement===cvs; if(!locked){ mouseDown=false; if(lookPlay()) LOOKM.out=true; } else { LOOKM.free=LOOKM.out=false; LOOKM.t=-1e9; if(running&&!lookPlay()) document.exitPointerLock(); } });\ndocument.addEventListener('pointerlockerror',()=>{ LOOKM.free=true; });")
r("  if(!locked&&e.button===0) requestLock();\n", "  lookGrab();\n")
r("  if(locked||dragging){ cam.yaw-=e.movementX*0.0028;", "  if(locked||dragging||LOOKM.free&&!LOOKM.out){ cam.yaw-=e.movementX*0.0028;")
r("  if(AIM.open&&aimPress(c)){ e.preventDefault(); return; }\n  keys[c]=true;\n", "  if(AIM.open&&aimPress(c)){ e.preventDefault(); return; }\n  keys[c]=true; if(!e.repeat) lookGrab();\n")
r("function updateHUD(dt){\n  hudTimer-=dt;", "function updateHUD(dt){\n  lookTick(); hudTimer-=dt;")
r("#game{position:fixed;inset:0;", "body.play,body.play *{cursor:none!important}\n#game{position:fixed;inset:0;")

# ---- a treasure convoy: one at a time, and none for two minutes after it set out ----
r("const roll=Math.random(), strong=roll<0.045, foot=", "const roll=Math.random(), strong=roll<0.045&&!(Math.abs(time-WAG.strongT)<0.2)&&!mobs.some(m=>m.kind==='caravan'&&m.size==='strong'&&!m.dead), foot=")
r("    if(strong){ if(rare) Object.assign(x,{odd:{size:'wagon',find:rare}});", "    if(strong){ WAG.strongT=time; if(rare) Object.assign(x,{odd:{size:'wagon',find:rare}});")

# ---- rain and snow (parts/rain.js) ----
cut("const WN=1800, wGeo=new THREE.BufferGeometry()", "function updateWeather(dt){\n", rd('rain.js'))
cut("  wPts.visible=weather.amt>0.02&&!(player&&player.under);\n", "\n// ================= saving =================\n", "  rainTick(dt);\n}\n")
r("platesDraw(); if(CLK.f) clkTo(null);", "rainDraw(); platesDraw(); if(CLK.f) clkTo(null);", 2)
r("render(0.001); render(0.001); platesWarm(); }", "render(0.001); render(0.001); platesWarm(); rainWarm(); }")
# how wet the land is: earth, paving and roofs darken in the rain and shine a little; water stands on bare flat ground
r("uFrame:{value:0}};\n", "uFrame:{value:0},uWet:{value:0}};\n")
r("Object.assign(sh.uniforms,{uFine:TEXU.uFine,uCloud:PAINTU.cloud,", "Object.assign(sh.uniforms,{uFine:TEXU.uFine,uWet:TEXU.uWet,uCloud:PAINTU.cloud,")
r("uniform float uNight;\\nuniform vec4 uSnow;\\n'+LAMP_GLSL+sh.fragmentShader", "uniform float uNight;\\nuniform float uWet;\\nuniform vec4 uSnow;\\n'+LAMP_GLSL+sh.fragmentShader")
r("A*=mix(1.0,0.52,wet); ro=mix(ro,0.4,wet); sSpec=mix(0.03,0.05,wet);\n", """A*=mix(1.0,0.52,wet); ro=mix(ro,0.4,wet); sSpec=mix(0.03,0.05,wet);
  if(uWet>0.003){ float rn=uWet*smoothstep(0.3,0.75,N.y)*(1.0-wet), gr=clamp(gG/gW,0.0,1.0), pd=rn*(1.0-gr)*smoothstep(0.93,0.99,N.y)*smoothstep(0.55,0.66,vnz(p.xz*0.31+9.0)*0.62+vnz(p.xz*1.3+4.0)*0.38), gz=pow(1.0-clamp(normalize(cameraPosition-p).y,0.0,1.0),5.0);
    A*=mix(1.0,mix(0.58,0.80,gr),rn)*(1.0-0.3*pd); ro=mix(ro,mix(0.42,0.75,gr),rn); ro=mix(ro,0.09,pd); nw=normalize(mix(nw,N,0.92*pd)); sSpec=mix(sSpec,0.04,rn); A=mix(A,vec3(0.50,0.54,0.60),(0.24*rn*(1.0-gr)+0.62*pd)*gz); }
""")
r("  if(uSnow.w>0.0&&vSurf>3.5){ vec2 sd=vClayP.xz-uSnow.xy;", "  if(uWet>0.003&&vSurf>3.5&&vSurf<5.2){ float up=uWet*smoothstep(0.05,0.45,N.y); c*=1.0-0.30*up; sRough=mix(sRough,0.5,up); }\n  if(uSnow.w>0.0&&vSurf>3.5){ vec2 sd=vClayP.xz-uSnow.xy;")
