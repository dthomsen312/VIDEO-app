# edits151: the air (owner, 27 December: "atmosphereic haze", "volumetric clouds and lighting"). A far thing fades into the very colour
# of the sky beside it, a low mist lies over water and valleys at dawn, and the sun's light shows in the air where it falls between shadows,
# at every drawing size. air.js the haze itself, shared by all that is drawn; beams.js the light in it.
# 1. the haze: the sky's own colour beside each thing, one text for land, water and smoke
cut("const HAZE_GLSL=`{","const PAINTU={gf:",rd('air.js')+"""const HAZE_GLSL=`{
#ifdef USE_FOG
 ${airGLSL('vClayP','fogColor','uSkyT')} gl_FragColor.rgb=mix(gl_FragColor.rgb,hc,clamp(hz,0.0,1.0));
#endif
 gl_FragColor.rgb=sqrt(max(gl_FragColor.rgb,0.0)); }`;
""")
r("uniform vec3 uSunC; uniform vec4 uHaze; uniform float uWin;","uniform vec3 uSunC,uSkyT,uSkyL; uniform vec4 uHaze,uMist; uniform float uWin;")
r("uHaze:TEXU.uHaze,uWin:TEXU.uWin}); }","uHaze:TEXU.uHaze,uMist:TEXU.uMist,uSkyT:skyU.top,uSkyL:skyU.sunLin,uWin:TEXU.uWin}); }")
r("uHaze:{value:new THREE.Vector4(40,0.0011,0.006,1)},","uHaze:{value:new THREE.Vector4(40,0.0011,0.006,1)},uMist:{value:new THREE.Vector4(0,0.11,40,0)},")
r("uSunC:TEXU.uSunC,uHaze:TEXU.uHaze,uAmb:","uSunC:TEXU.uSunC,uHaze:TEXU.uHaze,uMist:TEXU.uMist,uSkyL:skyU.sunLin,uAmb:")
r("uniform vec3 uCol,hor,top,uSunD,uSunC,uAmb; uniform vec4 uHaze; varying vec3 wp;","uniform vec3 uCol,hor,top,uSunD,uSunC,uAmb,uSkyL; uniform vec4 uHaze,uMist; varying vec3 wp;")
cut(" vec3 hz=(1.0-exp(-max(0.0,dist-uHaze.x)"," gl_FragColor=vec4(sqrt(max(col,0.0)),1.0); }`});\nWATR.mesh="," { ${airGLSL('wp','hor','top')} col=mix(col,hc,clamp(hz,0.0,1.0)); }\n")
r("uHaze:TEXU.uHaze,uSunD:TEXU.uSunD,uSunC:TEXU.uSunC});\n  const mat=","uHaze:TEXU.uHaze,uMist:TEXU.uMist,uSkyT:skyU.top,uSkyL:skyU.sunLin,uSunD:TEXU.uSunD,uSunC:TEXU.uSunC});\n  const mat=")
r("uniform vec3 uLit,uSunD,uSunC,fogColor; uniform vec4 uHaze;","uniform vec3 uLit,uSunD,uSunC,fogColor,uSkyT,uSkyL; uniform vec4 uHaze,uMist;")
cut("  vec3 hz=(1.0-exp(-max(0.0,rl-uHaze.x)","  gl_FragColor=vec4(sqrt(max(col,0.0)),a);","  { ${airGLSL('vWp','fogColor','uSkyT')} col=mix(col,hc,clamp(hz,0.0,1.0)); }\n")
# how thick it is: by the weather, and the hour; the mist by the hour and the day (some mornings lie in it, some hardly), thickest on a world's first
r("lerp(0.00036,0.0034,wa*(weather.kind==='snow'?1:0.75))*(1+0.35*dusk),0.0055,1);","lerp(L0.haze,0.0034,wa*(weather.kind==='snow'?1:0.75))*(1+0.5*dusk),0.0055,1); { const hr=hourNow(); TEXU.uMist.value.x=L0.mist*(smooth(3.6,5.4,hr)*(1-smooth(7.4,9.8,hr))+0.3*smooth(18.4,19.8,hr)*(1-smooth(21,23.5,hr)))*(1-wa)*(0.6+0.4*Math.sin(Math.floor(time)*2.4+1.3)); }")
r("TEXU.uSunD.value.copy(lightDir);","const L0=LOOK; TEXU.uSunD.value.copy(lightDir);")
r("bloom:0.055,lift:0.0,rays:0.38,","bloom:0.055,lift:0.0,rays:0.38,haze:0.0005,mist:0.004,beam:0.28,beamIn:1,")
# 2. the light in the air: a pass of its own at a quarter of the size, at every drawing size (the eighteen reads a dot it had cost before are gone)
r("const postQuad=new THREE.Mesh(fxQuadGeo,postFinal);",rd('beams.js')+"const postQuad=new THREE.Mesh(fxQuadGeo,postFinal);")
r("tRay:{value:null},res:{value:new THREE.Vector2(1,1)},","tAir:{value:null},tAirW:{value:null},airOn:{value:0},airR:{value:new THREE.Vector2(1,1)},airC:{value:new THREE.Color(0,0,0)},airL:{value:new THREE.Vector3(0,1,0)},airB:{value:0},rayC:{value:new THREE.Color(0,0,0)},res:{value:new THREE.Vector2(1,1)},")
r("rays:{value:0.4},sunPos:{value:new THREE.Vector2(0.5,0.5)},sunVis:{value:0},","sunPos:{value:new THREE.Vector2(0.5,0.5)},")
r("uniform sampler2D tColor,tBloom,tRay,tDn0,tDn1,ao;","uniform sampler2D tColor,tBloom,tAir,tAirW,tDn0,tDn1,ao;")
r("uniform vec2 res,sunPos; uniform vec3 liftC,shadowTint,highTint; uniform float lift,sat,vig,bloom,rays,sunVis,expo,fr;","uniform vec2 res,airR; uniform vec3 liftC,shadowTint,highTint,airC,airL,rayC; uniform float lift,sat,vig,bloom,airOn,airB,expo,fr;")
cut(" if(sunVis>0.001){ vec2 dv="," c*=expo; float l=dot(c,",""" // the light in the air: from the small picture's four dots nearest this one, those as far off counting most; as much of it as there is shade about it
 if(airOn>0.0){ float z=lz(vUv), W=1e-5; vec2 s=vUv*airR-0.5, b=floor(s), f=s-b; vec2 o=vec2(0.0); for(int i=0;i<4;i++){ vec2 e=vec2(mod(float(i),2.0),floor(float(i)*0.5)); vec4 q=texture2D(tAir,(b+e+0.5)/airR); float k=(e.x>0.5?f.x:1.0-f.x)*(e.y>0.5?f.y:1.0-f.y)/(0.04+abs(q.a*P.w-z)/(0.05*z+0.05)); o+=q.rg*k; W+=k; } o/=W;
  vec3 w=texture2D(tAirW,vUv).rgb; float cs=dot(normalize(vec3((vUv*2.0-1.0)/P.xy,-1.0)),airL); c+=airC*o.r*mix(airB,1.0,smoothstep(0.08,0.6,w.b/(w.r+w.b+1e-4)))*(0.5+0.5*min(0.64/pow(max(1.36-1.2*cs,0.05),1.5),4.0))+rayC*o.g; }
""")
r("POST.ao=mk(W/2,H/2,THREE.UnsignedByteType);","POST.ao=mk(W/2,H/2,THREE.UnsignedByteType); POST.air0=mk(W/4,H/4,0,true); POST.air=mk(W/4,H/4); POST.airW0=mk(W/16,H/16); POST.airW=mk(W/64,H/64);")
r("U.tRay.value=POST.dn[2].texture; ","")
r("U.rays.value=L.rays*(1+dusk*0.5); ","")
r("U.sunVis.value=onS?smooth(-0.05,0.2,sunElev())","const rk=onS?L.rays*(1+dusk*0.5)*smooth(-0.05,0.2,sunElev())")
r("  if(QUAL.lvl>=4) U.sunVis.value=0;\n","  airPass(col,bl,dl,rk);\n")
r("for(const m of [fxCopy,fxAO,fxAOB,fxTAA,fxShow,fxDown,fxUp,postFinal])","for(const m of [fxCopy,fxAO,fxAOB,fxTAA,fxShow,fxDown,fxUp,fxAir,fxAirB,postFinal])")
# 3. (the owner: "grainy and noisy") the order the corner shade's sixteen dots begin in held six of its sixteen places twice and six not at
# all, so mixing them left blotches: each place once now, there and in the air
r("const fxAO=qmat({","const BAY=`float bay(vec2 g){ vec2 a=mod(floor(g),4.0), h=mod(a,2.0), k=floor(a*0.5); return 4.0*(2.0*h.x+3.0*h.y-4.0*h.x*h.y)+2.0*k.x+3.0*k.y-4.0*k.x*k.y; }\n`;\nconst fxAO=qmat({")
r("fr:{value:0}},LZ+`uniform vec2 res; uniform float fr; varying vec2 vUv;\nvec3 vp(","fr:{value:0}},LZ+BAY+`uniform vec2 res; uniform float fr; varying vec2 vUv;\nvec3 vp(")
r("vec2 t4=mod(floor(gl_FragCoord.xy),4.0); float nz=(mod(t4.x*5.0+t4.y*9.0+floor(t4.y*0.5)*3.0,16.0)+0.5)/16.0,","float nz=(bay(gl_FragCoord.xy)+0.5)/16.0,")
