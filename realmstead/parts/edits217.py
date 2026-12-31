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
r("render(0.001); render(0.001); platesWarm(); }", "MDW.all=true; render(0.001); render(0.001); platesWarm(); rainWarm(); }")
# (a square of land that gets its colours in one of these two frames has its grass laid again at once, not in the first frames of play)
r("LSPR.M.visible=false; LSPR.g.instanceCount=LSPR.n; furnWarm(false);", "MDW.all=false; LSPR.M.visible=false; LSPR.g.instanceCount=LSPR.n; furnWarm(false);")
# how wet the land is: earth, paving and roofs darken in the rain and shine a little; water stands on bare flat ground
r("uFrame:{value:0}};\n", "uFrame:{value:0},uWet:{value:0}};\n")
r("Object.assign(sh.uniforms,{uFine:TEXU.uFine,uCloud:PAINTU.cloud,", "Object.assign(sh.uniforms,{uFine:TEXU.uFine,uWet:TEXU.uWet,uCloud:PAINTU.cloud,")
r("uniform float uNight;\\nuniform vec4 uSnow;\\n'+LAMP_GLSL+sh.fragmentShader", "uniform float uNight;\\nuniform float uWet;\\nuniform vec4 uSnow;\\n'+LAMP_GLSL+sh.fragmentShader")
r("A*=mix(1.0,0.52,wet); ro=mix(ro,0.4,wet); sSpec=mix(0.03,0.05,wet);\n", """A*=mix(1.0,0.52,wet); ro=mix(ro,0.4,wet); sSpec=mix(0.03,0.05,wet);
  if(uWet>0.003){ float rn=uWet*smoothstep(0.3,0.75,N.y)*(1.0-wet), gr=clamp(gG/gW,0.0,1.0), pd=rn*(1.0-gr)*smoothstep(0.93,0.99,N.y)*smoothstep(0.55,0.66,vnz(p.xz*0.31+9.0)*0.62+vnz(p.xz*1.3+4.0)*0.38), gz=pow(1.0-clamp(normalize(cameraPosition-p).y,0.0,1.0),5.0);
    A*=mix(1.0,mix(0.58,0.80,gr),rn)*(1.0-0.3*pd); ro=mix(ro,mix(0.42,0.75,gr),rn); ro=mix(ro,0.09,pd); nw=normalize(mix(nw,N,0.92*pd)); sSpec=mix(sSpec,0.04,rn); A=mix(A,vec3(0.50,0.54,0.60),(0.24*rn*(1.0-gr)+0.62*pd)*gz); }
""")
r("  if(uSnow.w>0.0&&vSurf>3.5){ vec2 sd=vClayP.xz-uSnow.xy;", "  if(uWet>0.003&&vSurf>3.5&&vSurf<5.2){ float up=uWet*smoothstep(0.05,0.45,N.y); c*=1.0-0.30*up; sRough=mix(sRough,0.5,up); }\n  if(uSnow.w>0.0&&vSurf>3.5){ vec2 sd=vClayP.xz-uSnow.xy;")

# ---- the thick grass takes the tone of the ground it stands on: how light that is, read from the drawn ground's own corners, near and far, at every picture size ----
r("function mdwCell(i,j){ const M=MDW,", """// how light the ground a tuft stands on is, against what the tuft's own colour makes under thick grass (as a root, for the colour is squared), and
// how grassy it is, 0 to 15 (false while that ground is not made, or is carved)
const _ms=[1,15], MDW_T=[[0.225,0.36,0.053],[0.40,0.545,0.11]];
const mdwLay=(r,g,b,k)=>{ const d=smooth(0.72,1.12,r/Math.max(g,0.001)), u=0.2126*0.87*r, v=0.7152*0.91*g, w=0.0722*0.66*b, A=MDW_T[0], B=MDW_T[1]; return 0.86*((1-k)*(u+v+w)+k*1.2*(u*lerp(A[0],B[0],d)+v*lerp(A[1],B[1],d)+w*lerp(A[2],B[2],d))); };
function mdwSoil(x,z,C){ const ux=x/CELL, uz=z/CELL, i=Math.floor(ux), j=Math.floor(uz), cx=Math.floor(i/CS), cz=Math.floor(j/CS), c=chunks.get(ck(cx,cz)), G=c&&c.terrain&&c.terrain.geometry.attributes; if(!G||!G.grow||cellFeat(i,j)) return false;
  let f=((j-cz*CS)*CS+i-cx*CS)*2; if(c.nf!==CS*CS*2){ if(!c.soilF||c.soilF.of!==c.fcell){ const m=new Map(); for(let n=0;n<c.nf;n++) if(!m.has(c.fcell[n])) m.set(c.fcell[n],n); c.soilF={of:c.fcell,m}; } f=c.soilF.m.get(gk(i,j)); if(f===undefined) return false; }
  const fx=ux-i, fz=uz-j, up=fx+fz<=1, o=(up?f:f+1)*3, wa=up?1-fx-fz:1-fz, wb=up?fz:1-fx, wc=up?fx:fx+fz-1, a=G.color.array, g=G.grow.array, p=G.pave.array, at=k=>wa*a[o*3+k]+wb*a[o*3+3+k]+wc*a[o*3+6+k];
  const r=at(0), q=at(1), b=at(2), gr=clamp(wa*g[o]+wb*g[o+1]+wc*g[o+2],0,1), rd=smooth(0.3,0.62,-(wa*p[o]+wb*p[o+1]+wc*p[o+2])), R=r*r, Q=q*q, B=b*b, l=0.2126*R+0.7152*Q+0.0722*B, gq=q/Math.max(r,0.02), br=b/Math.max(r,0.02), wG=Math.max(smooth(0.93,1.04,gq),smooth(0.46,0.36,br)*smooth(0.66,0.76,gq));
  const L=(1-rd)*(wG*mdwLay(R,Q,B,gr)+(1-wG)*l)+rd*(0.34*l+0.055), own=mdwLay(C.r*C.r,C.g*C.g,C.b*C.b,1); _ms[0]=Math.sqrt(clamp(L/Math.max(own,1e-4),0.3,5)); _ms[1]=Math.round(gr*15); return _ms; }
// a square of land whose ground is new, or has new colours: the tufts on it are laid again (nearest first, as they always are)
function mdwGround(){ const M=MDW, H=M.N*M.S/2, x1=Math.floor((player.x+H)/CHUNK), z1=Math.floor((player.z+H)/CHUNK), n=CHUNK/M.S;
  for(let cx=Math.floor((player.x-H)/CHUNK);cx<=x1;cx++) for(let cz=Math.floor((player.z-H)/CHUNK);cz<=z1;cz++){ const c=chunks.get(ck(cx,cz)); if(!c||!c.terrain||!c.colorKey||(c.mdT===c.terrain&&c.mdK===c.colorKey)) continue; c.mdT=c.terrain; c.mdK=c.colorKey;
    let u=c.nf; for(const t of ['color','grow','pave']){ const a=c.terrain.geometry.attributes[t].array; for(let q=0;q<a.length;q+=23) u=(u*1.0009+a[q])%1e6; } if(u===c.mdU) continue; c.mdU=u;   // (coloured again as it was: often, when a realm's land changes somewhere)
    const A=M.at, i0=cx*n, j0=cz*n; for(let k=0;k<A.length;k+=2) if(A[k]>=i0&&A[k]<i0+n&&A[k+1]>=j0&&A[k+1]<j0+n) A[k]=0x7fffffff; M.ptr=0; } }
function mdwCell(i,j){ const M=MDW,""")
r("  if(M.key!==SB.key+SEED){ M.key=SB.key+SEED; M.at.fill(0x7fffffff); M.ptr=0; }", "  if(M.key!==SB.key+SEED){ M.key=SB.key+SEED; M.at.fill(0x7fffffff); M.ptr=0; }\n  mdwGround();")
r("const v=0.95+0.16*hash2(i,j,615), q=k*4, c0=Math.fround(_mc.r*v), c1=Math.fround(_mc.g*v), c2=Math.fround(_mc.b*v*0.95), c3=Math.fround(r1*6.283+crop);",
  "const so=crop?false:mdwSoil(x,z,_mc), v=(0.95+0.16*hash2(i,j,615))*(so?so[0]:1), q=k*4, c0=Math.fround(_mc.r*v), c1=Math.fround(_mc.g*v), c2=Math.fround(_mc.b*v*0.95), c3=Math.fround(r1*6.283+crop+(crop?0:1000*(so?so[1]:15)));")
r("uniform float uT,uR,uW,uA; uniform vec4 uMe,uCK; varying float vH;", "uniform float uT,uR,uW,uA; uniform vec4 uMe,uCK,uGF; varying float vH;")
r("vH=aH; vMu=uv; { float crp=step(50.0,aC.w), n1=", "vH=aH; vMu=uv; float gw9=floor(aC.w*0.001), aw9=aC.w-gw9*1000.0; { float crp=step(50.0,aw9), n1=")
r("'vG=mix(mix(g2*vec3(1.08,0.96,0.66),g2*vec3(0.66,0.86,0.66),n2),g2*uCK.xyz,crp)*(0.74+0.34*n1+0.18*n2);",
  "'vec3 LM=vec3(0.2126,0.7152,0.0722), a0=mix(g2*vec3(1.08,0.96,0.66),g2*vec3(0.66,0.86,0.66),n2)*0.86, a1=a0*mix(uGF.xyz,vec3(0.40,0.545,0.11),dk)*(1.0+uGF.w*0.5*smoothstep(0.17,0.42,normalize(cameraPosition-aP.xyz).y)); a1=mix(a1,a0*dot(a1,LM)/max(dot(a0,LM),0.00001),0.08+0.45*(1.0-gw9/15.0));',\n        'vG=mix(a1,g2*uCK.xyz,crp)*(0.74+0.34*n1+0.18*n2);")
r("float cr=cos(aC.w),sr=sin(aC.w);", "float cr=cos(aw9),sr=sin(aw9);")
r("'vec3 t2=t.rgb*t.rgb*mix(0.92,0.17,smoothstep(0.5,6.0,lg)); t2=mix(t2,vec3(dot(t2,vec3(0.2126,0.7152,0.0722))),vDk.x); diffuseColor.rgb=sqrt(vG*t2*mix(2.1,4.4,vH));',",
  "'vec3 t2=t.rgb*t.rgb; t2=mix(t2,vec3(dot(t2,vec3(0.2126,0.7152,0.0722))),vDk.x); vec3 own=t2*vec3(1.93,1.93,2.16)*mix(0.92,1.95,vH)*mix(1.0,0.87,smoothstep(5.0,24.0,1.0/gl_FragCoord.w));',\n      'diffuseColor.rgb=sqrt(vG*mix(own,t2*mix(0.92,0.17,smoothstep(0.5,6.0,lg))*mix(2.1,4.4,vH),step(vDk.y,0.99)))*(1.0-0.10*uWet);',")

# ---- the City Centre's two upper steps: a comment in the middle of a line (edits122) had swallowed them, so one climbed them on nothing one could see ----
r("   // (edits122) down to the low side addMesh(g,G.cyl8,pave,0,-0.55,0,5.4,2.5,5.4);", " addMesh(g,G.cyl8,pave,0,-0.55,0,5.4,2.5,5.4);")
