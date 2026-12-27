# The land, near and far: sand combed by the wind, dry grass the colour of straw, red rock in beds; past the loaded land a finer
# shape with rock, gullies, snow by height and woods to the horizon, its shore where the shore is; clearer air, bluer with distance;
# and a gentler distance blur.
# ---- the ground's surface (ground.glsl), and the thick grass in the same colours
cut("const LAND_GLSL=`\n","const FACE_ROUND=0.12;","const LAND_GLSL=`\n"+rd('ground.glsl')+"`;\nconst DRY_GLSL=LAND_GLSL.slice(LAND_GLSL.indexOf('float dryK('),LAND_GLSL.indexOf('varying float vPave;'));\n")
r("varying float vCrop;\\n'+s.fragmentShader.replace('#include <color_fragment>'","varying float vCrop;\\n'+s.fragmentShader.replace('void main() {',DRY_GLSL+'\\nvoid main() {').replace('#include <color_fragment>'")
r("vec3 c2=vG*vG, gt=mix(","float dk=dryK(vG*vG)*(1.0-vCrop); vec3 c2=grassy(vG*vG,dk), gt=mix(")
r("t2=mix(t2,vec3(dot(t2,vec3(0.2126,0.7152,0.0722))),vCrop);","t2=mix(t2,vec3(dot(t2,vec3(0.2126,0.7152,0.0722))),max(vCrop,dk));")
r("gt*t2*mix(3.6,5.6,vH)","gt*t2*mix(2.1,4.4,vH)")
r("sTrans=(0.4+0.4*vH)","sTrans=(0.30+0.35*vH)")
r("[0.30,0.48,0.05,0.6]","[0.225,0.36,0.053,0.6]")
# ---- leaves (leaf.glsl): half the size, darker, less of the sun through them
cut("const LEAF_CUT=`","function makeFlora(ghost){","const LEAF_CUT=`"+rd('leaf.glsl')+"`;\n")
r("mix(vec3(1.0),tc*1.5,tk)*mix(0.5,1.08,vFl.y); sTrans=0.85; sRough=0.66;","mix(vec3(1.0),tc*1.2,tk)*mix(0.5,1.08,vFl.y); sTrans=0.62; sRough=0.66;")
r("vec3 tc=tint*tint; tc*=mix(vec3(0.80,0.92,0.95)","vec3 tc=leafy(tint*tint); tc*=mix(vec3(0.80,0.92,0.95)")
# ---- a cactus: dusty green, dark down its grooves, its spines a pale line along each rib (one flat bright green it was)
r("  GLOD.cactus=[GEO.cactus,","""  // (each point's colour from where it stands round its own column)
  const dye=(g,fine)=>{ const LB=[[0.34,2.9,11,T(0,0,0)],[0.2,0.75,8,RT(0,0,-Math.PI/2,0.15,1.25,0)],[0.2,1.25,8,T(0.82,1.16,0)],[0.17,0.65,8,RT(0,0,Math.PI/2,-0.12,0.95,0)],[0.17,1.0,8,T(-0.7,0.87,0)]].map(l=>[l[0],l[1],l[2],l[3].clone().invert()]), V=new THREE.Vector3(), P=g.attributes.position, C=g.attributes.color;
    for(let i=0;i<P.count;i++){ if(C.getX(i)>0.6) continue; let bd=9, k=0; for(const [r,h,n,m] of LB){ V.fromBufferAttribute(P,i).applyMatrix4(m); const q=Math.hypot(V.x,V.z), d=Math.max(0,q/r-1.1)+Math.max(0,-V.y,V.y-h); if(d<bd){ bd=d; k=Math.cos(Math.atan2(V.z,V.x)*n); } }
      const s=fine?0.62+0.30*(0.5+0.5*k):0.80, w=fine?smooth(0.7,1,k)*0.55:0.10; C.setXYZ(i,lerp(0.42*s,0.66,w),lerp(0.50*s,0.64,w),lerp(0.32*s,0.48,w)); } return g; };
  GLOD.cactus=[GEO.cactus,""")
r("cactL(8,4,[0,0.86,1],[0,0.9,1],null)];","cactL(8,4,[0,0.86,1],[0,0.9,1],null)]; GLOD.cactus.forEach((g,i)=>dye(g,i<2));")
# ---- the far land (farland.js)
cut("// ---- the far land: past the loaded chunks, the land out to the horizon is one light backdrop (a few thousand","function farLandTick(px,pz){",rd('farland.js'))
r("FARL.maskTex.needsUpdate=true; FARL.U.maskO.value.set(pcx*CHUNK,pcz*CHUNK);","FARL.maskTex.needsUpdate=true; FARL.U.maskO.value.set(pcx*CHUNK,pcz*CHUNK); FARL.U.uWoodR.value=(QUAL.lvl>=2?8:FARM.R)*CHUNK;")
# ---- the air: thinner, and it takes the red of a far thing before the blue, so hills go blue with distance, not milky; all of it by
# the land's own end. In rain and snow it is a plain grey, as thick as it was
_HZ="mix(vec3(1.0),vec3(0.74,0.95,1.32),clamp(uHaze.x/60.0,0.0,1.0))"
r("float hz=(1.0-exp(-max(0.0,rl-uHaze.x)*uHaze.y))*uHaze.w*mix(1.0,exp(-max(0.0,vClayP.y-14.0)*uHaze.z),0.75);","vec3 hz=(1.0-exp(-max(0.0,rl-uHaze.x)*uHaze.y*"+_HZ+"))*uHaze.w*mix(1.0,exp(-max(0.0,vClayP.y-14.0)*uHaze.z),0.75); hz=mix(hz,vec3(uHaze.w),smoothstep(2500.0,3100.0,rl));")
r("gl_FragColor.rgb=mix(gl_FragColor.rgb,hc,saturate(hz));","gl_FragColor.rgb=mix(gl_FragColor.rgb,hc,clamp(hz,0.0,1.0));")
r("float hz=(1.0-exp(-max(0.0,dist-uHaze.x)*uHaze.y))*uHaze.w, sd=max(dot(-V,uSunD),0.0);","vec3 hz=(1.0-exp(-max(0.0,dist-uHaze.x)*uHaze.y*"+_HZ+"))*uHaze.w; hz=mix(hz,vec3(uHaze.w),smoothstep(2500.0,3100.0,dist)); float sd=max(dot(-V,uSunD),0.0);")
r("lerp(0.00058,0.0034,wa*","lerp(0.00036,0.0034,wa*")
# ---- the blur of far things: none for the first seventy metres past what you look at, then a little, never past two thirds of it
r("z>dofF+60.0){","z>dofF+70.0){")
r("f0=min(smoothstep(dofF+60.0,dofF+250.0,z),smoothstep(dofF+60.0,dofF+250.0,zn)), f1=smoothstep(dofF+250.0,dofF+800.0,z);","f0=min(smoothstep(dofF+70.0,dofF+420.0,z),smoothstep(dofF+70.0,dofF+420.0,zn)), f1=smoothstep(dofF+600.0,dofF+2200.0,z);")
r("texture2D(tDn1,vUv).rgb,f1*0.7),min(dof*f0*0.85,1.0));","texture2D(tDn1,vUv).rgb,f1*0.45),min(dof*f0*0.7,1.0));")
r("float hz=(1.0-exp(-max(0.0,rl-uHaze.x)*uHaze.y))*uHaze.w*mix(1.0,exp(-max(0.0,vWp.y-14.0)*uHaze.z),0.75);","vec3 hz=(1.0-exp(-max(0.0,rl-uHaze.x)*uHaze.y*"+_HZ+"))*uHaze.w*mix(1.0,exp(-max(0.0,vWp.y-14.0)*uHaze.z),0.75);")
# ---- your own shadow, as you walk: the picture is gathered over frames, each place on the ground from where it was (edits142), so a shadow that
# keeps its place on the screen while the ground goes by under it all but went out, and came back as you stood. Where the sun's (or the
# moon's) ray to a place passes through you, this frame counts for most of it; and for a little more of your own figure (0.55, not 0.45)
r("k:{value:0.1},still:{value:0}},LZ+`uniform sampler2D t,h;","k:{value:0.1},still:{value:0},shP:{value:new THREE.Vector4(0,-1e4,0,0.45)},shD:{value:new THREE.Vector3(0,1,0)}},LZ+`uniform vec4 shP; uniform vec3 shD; uniform sampler2D t,h;")
r(" float now=1.0-smoothstep(0.5,0.9,am), was="," vec2 zx=shP.xz-wp.xz; float zt=dot(zx,shD.xz)/(dot(shD.xz,shD.xz)+1e-4), sh=step(0.0,zt)*smoothstep(shP.w*1.6,shP.w,length(zx-shD.xz*zt))*step(wp.y+shD.y*zt,shP.y+shP.w+1.95)*smoothstep(0.1,0.6,mv);\n float now=1.0-smoothstep(0.5,0.9,am), was=")
r("mix(clamp(k+mv*0.004,k,0.35)*mix(0.12,1.0,near),mix(0.75,0.45,own),mo)","mix(mix(clamp(k+mv*0.004,k,0.35)*mix(0.12,1.0,near),0.6,sh),mix(0.75,0.55,own),mo)")
r("U.still.value=POST.still; }","U.still.value=POST.still; const p=player, s=sun.position, g=sun.target.position; if(p) U.shP.value.set(p.x,p.y,p.z,p.riding?1.3:0.45); else U.shP.value.y=-1e4; U.shD.value.set(s.x-g.x,s.y-g.y,s.z-g.z).normalize(); }")
# ---- the first realm's wagon to come by made a shader in play (its flag's cloth, seen from both sides): made behind the card like the rest.
# (16 of the 22 bots and 57 test files replayed with every shader logged: it was the only one left)
r("mesh(pool23); mesh(toonMat({map:tex}));","mesh(pool23); mesh(toonMat({map:tex})); mesh(toonMat({side:THREE.DoubleSide}));")
