# edits157: windows you can see through, both ways. The owner, 27 December: "I want you to also make sure that the windows are see-through so that you have a higher chance of
# people seeing you when you're stealing things in the houses." (parts/windows.js says how it works.)
# 1. The glass, the rooms' light and who can be seen through a window
r("const cityMat=toonMat({vertexColors:true}); cityMat.onBeforeCompile=",rd('windows.js')+"const cityMat=toonMat({vertexColors:true}); cityMat.onBeforeCompile=")
r("cityMat.onBeforeCompile=sh=>{ clayShader(sh); hideShader(sh); seeShader(sh); wallShader(sh); cutShader(sh); }; cityMat.customProgramCacheKey=()=>'cityHideSeeWallCut';","cityMat.onBeforeCompile=sh=>{ clayShader(sh); hideShader(sh); seeShader(sh); wallShader(sh); cutShader(sh); winShader(sh); }; cityMat.customProgramCacheKey=()=>'cityHideSeeWallCutWin';")
r("const DETAIL_BUILD=function(sh){ clayShader(sh); hideShader(sh); seeShader(sh); wallShader(sh); cutShader(sh); ","const DETAIL_BUILD=function(sh){ clayShader(sh); hideShader(sh); seeShader(sh); wallShader(sh); cutShader(sh); winShader(sh); ")
r("m.customProgramCacheKey=()=>'cityHideSeeWallCutFade';","m.customProgramCacheKey=()=>'cityHideSeeWallCutWinFade';")
r("function* cityMeshGen(c,slice){\n","function* cityMeshGen(c,slice){\n  roomsPut(c);\n")
r("  furnTick(dt);\n  rtMark('camera');","  furnTick(dt); winsTick(dt);\n  rtMark('camera');")
r("  mesh(FARL.mat); mesh(wingMat);","  inst(WIN_MAT); mesh(FARL.mat); mesh(wingMat);")
# 2. A town's walls: the board that stood in every window gives way to glass near you, a home's inside seen from outside it is lit as a room, by its lamp after dark
r(" if(low>0.5&&vClayP.y>uCutY-(code>0.5&&code<4.5?0.3:0.0)) discard; } } }')\n",""" if(low>0.5&&vClayP.y>uCutY-(code>0.5&&code<4.5?0.3:0.0)) discard; } } }
if(vRm.z>0.0){ if(vSurf>5.5&&vSurf<7.5){ float wk=smoothstep(uWinNear.x,uWinNear.y,distance(vClayP,cameraPosition)); if(wk<0.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))>=wk) discard; }
 if(uRoomOn>0.5&&cutMine<0.5){ vec2 re=abs(vRm.xy)-vRm.zw; float r1=max(re.x,re.y); if(r1<-0.1&&vRl.x>-0.05&&vRl.x<vRl.y){ rmO=1.0-smoothstep(-0.24,-0.1,r1); clayIndoor=max(clayIndoor,step(0.5,rmO)); cutIn=vec3(rmO,-0.28-re.x,-0.28-re.y); rmF=vRl.z*roomFall(vRn,normalize(vClayN)); } } }')
""".replace('\n','\\n',2))
r("irradiance*=mix(1.0,vClayN.y>0.75?0.8:0.62,cutIn.x);\\nif(vClayN.y<-0.7&&cutIn.x>0.5)","irradiance*=mix(1.0,(vClayN.y>0.75?0.8:0.62)*(rmO>0.0?0.6:1.0),cutIn.x); irradiance=mix(irradiance,vec3(dot(irradiance,vec3(0.3,0.55,0.15))),0.55*cutIn.x);\\nif(vClayN.y<-0.7&&cutIn.x>0.5)")
r("vec3 an=abs(normalize(vClayN)); float fy=vClayP.y-uFloorY;","vec3 an=abs(normalize(vClayN)); float fy=rmO>0.0?vRl.x-roomFloor(vRl.x):vClayP.y-uFloorY;")
r("'outgoingLight+=diffuseColor.rgb*uFill*cutIn.x;\\n if(vSurf>7.5&&vSurf<8.5){ outgoingLight=diffuseColor.rgb*1.45; } else if(vSurf>5.5&&vSurf<8.5){ if(cutMine>0.5","'outgoingLight+=diffuseColor.rgb*(rmO>0.0?uFill*0.2+uLampC*rmF:uFill)*cutIn.x;\\n if(vSurf>7.5&&vSurf<8.5){ outgoingLight=diffuseColor.rgb*1.45; } else if(vSurf>5.5&&vSurf<8.5){ if(vRm.z>0.0){ vec3 wv=normalize(cameraPosition-vClayP), wn=normalize(vClayN), rim=uSkyT;\\n#ifdef USE_FOG\\n rim=fogColor;\\n#endif\\n wn*=dot(wn,wv)<0.0?-1.0:1.0; float wf=0.07+0.88*pow(1.0-max(dot(wn,wv),0.0),5.0); outgoingLight=mix(vec3(0.045,0.040,0.034)*(1.0-0.9*uNight)+uLampC*0.25*vRl.z,winSky(reflect(-wv,wn),rim),wf); }\\n else if(cutMine>0.5")
# 3. Lit floor by floor, as the rooms behind them are
r("{ const lit=hash2(Math.round((h.x+o.c)*7),Math.round((h.z+mid)*7+at*13),761)<0.55; PSURF=lit?6:7;","{ const lit=winLit(h,mid<3?0:mid<5.8?1:mid<8.6?2:3); PSURF=lit?6:7;")
# 4. Furniture, people and what they carry, in the rooms of others: the room's shade and its lamp (your own home's as before)
r("sh.uniforms.uFloorY=SEE.floorY; sh.uniforms.uFill=SEE.fill;\n  sh.vertexShader=sh.vertexShader.replace(","sh.uniforms.uFloorY=SEE.floorY; sh.uniforms.uFill=SEE.fill; if(inside){ roomsBind(sh); sh.vertexShader='varying vec2 vRoom;\\n'+ROOMS_GLSL+sh.vertexShader.replace('vCut=vec2(cutU,cutV); }','vCut=vec2(cutU,cutV); } vRoom=roomsAt(vClayP,normalize(vClayN+vec3(0.0,1e-5,0.0)));'); }\n  sh.vertexShader=sh.vertexShader.replace(")
r("uniform vec3 uFill;\\nuniform vec3 uTint;\\nfloat fOwn=0.0;\\n'+sh.fragmentShader\n","uniform vec3 uFill;\\nuniform vec3 uTint;\\nfloat fOwn=0.0;\\n'+(inside?'varying vec2 vRoom;\\nuniform vec3 uLampC;\\n':'')+sh.fragmentShader\n")
r("(1.0-smoothstep(0.0,0.6,fy))*step(-0.05,fy)); } }`","(1.0-smoothstep(0.0,0.6,fy))*step(-0.05,fy)); } }\n sAO*=1.0-0.4*vRoom.x*(1.0-fOwn);`")
r("'outgoingLight+=diffuseColor.rgb*uFill*fOwn;\\n gl_FragColor","'outgoingLight+=diffuseColor.rgb*(uFill*fOwn'+(inside?'+(uFill*0.2+uLampC*vRoom.y)*vRoom.x*(1.0-fOwn)':'')+');\\n gl_FragColor")
r("sh.uniforms.uWing=SEE.wing; sh.uniforms.uFill=SEE.fill;\n  sh.fragmentShader='uniform float uCut;","sh.uniforms.uWing=SEE.wing; sh.uniforms.uFill=SEE.fill; roomsBind(sh); roomLights(sh,'rmIn','vRoom.x'); sh.vertexShader='varying vec2 vRoom;\\n'+ROOMS_GLSL+sh.vertexShader.replace('vCut=vec2(cutU,cutV); }','vCut=vec2(cutU,cutV); } vRoom=roomsAt(vClayP,normalize(vClayN+vec3(0.0,1e-5,0.0)));');\n  sh.fragmentShader='varying vec2 vRoom;\\nuniform vec3 uLampC;\\nuniform float uCut;")
r("{ rmIn=1.0; clayIndoor=1.0; } }')","{ rmIn=1.0; clayIndoor=1.0; } }\\nif(vRoom.x>0.5) clayIndoor=1.0;')")
r("'irradiance*=mix(1.0,vClayN.y>0.75?0.8:0.62,rmIn);\\n#include <lights_fragment_end>')","'irradiance*=mix(1.0,vClayN.y>0.75?0.8:0.62,rmIn)*mix(1.0,vClayN.y>0.75?0.48:0.37,vRoom.x*(1.0-rmIn)); irradiance=mix(irradiance,vec3(dot(irradiance,vec3(0.3,0.55,0.15))),0.55*max(vRoom.x,rmIn));\\n#include <lights_fragment_end>')")
r("outgoingLight+=diffuseColor.rgb*uFill*rmIn;","outgoingLight+=diffuseColor.rgb*(uFill*rmIn+(uFill*0.2+uLampC*vRoom.y)*vRoom.x*(1.0-rmIn));")
r("+');\\n gl_FragColor = vec4( outgoingLight, diffuseColor.a );');\n}\nconst FURN_WILD=","+');\\n gl_FragColor = vec4( outgoingLight, diffuseColor.a );');\n  if(inside){ roomLights(sh,'fOwn','vRoom.x'); sh.fragmentShader=sh.fragmentShader.replace('irradiance*=sAO;','irradiance*=sAO; irradiance=mix(irradiance,vec3(dot(irradiance,vec3(0.3,0.55,0.15))),0.55);'); }\n}\nconst FURN_WILD=")
# (the open sky's blue is half gone by the time its light has come in at a window: in your own rooms too, or a room would change its colour as you step in)
# 5. What stands in the homes you can see into: through any window or the open door, while the line from the camera to it passes one (before: through the open door
# alone). At most one home's furniture is worked out a turn, so a street you run down never costs a long frame
cut("  const c=on?cityOf(P.x,P.z,2):null; if(c) for(const o of c.houses){ if(o===h||o.kind!=='house') continue; const dx=P.x-o.x, dz=P.z-o.z; if(dx*dx+dz*dz>400) continue;","  for(const k of F.ids){ const L=F.q[k], n=L.length; let m=F.mesh[k];","""  const c=on?cityOf(P.x,P.z,24):null, FL=FURN.fl; FL.length=0; let fresh=0; if(c) for(const o of c.houses){ if(o===h||o.kind!=='house') continue; const dx=P.x-o.x, dz=P.z-o.z, far=Math.hypot(dx,dz)-Math.hypot(o.w,o.d)*0.5; if(far>WINS.near.value.y) continue;
    if(!o._fu&&fresh++>0){ F.dirty=true; continue; } const E=winEyes(o,P); if(!E.L.length) continue;
    if(winSeen(E,hearthX(o),0.7,-o.d/2+0.7,0.4,0.4,0)) FL.push([far,o]);
    for(const p of homeFurn(o)){ if(p.sm&&far>7) continue; const r=Math.hypot(p.s[0],p.s[2])/2, hy=p.s[1]/2; if(!winSeen(E,p.x,p.y+hy,p.z,r,hy,p.L)) continue; const m=furnM(o,p); if((m[12]-P.x)*F.f.x+(m[13]-P.y)*F.f.y+(m[14]-P.z)*F.f.z<-r) continue; furnTint(o,p); F.q[p.k].push(p); }
    if(o.abed) furnCover(o,0); }
  FL.sort(winNear); for(const f of FL) if(fires.length<4) fires.push(f[1]);
""")
r("const HFIRE={h:[],","FURN.fl=[];\nconst HFIRE={h:[],")
# 6. Who can see you: a line of sight passes a window and an open door, from the street into a home, out of one, or through a room from side to side
r("  return !wallBetween(m.x,my,m.z,player.x,player.y+1.2,player.z); }","  return sightClear(m.x,my,m.z,player.x,player.y+1.2,player.z); }")
# (someone passing within a few steps glances to the side: a street's folk walk along the windows, never toward them)
r("(m.faceS!==undefined?m.faceS:m.face||0)))>1.2) return false;","(m.faceS!==undefined?m.faceS:m.face||0)))>(d<4.5?1.65:1.2)) return false;")
# 7. Which of the fires and lamps are in the room with you
r("  if(player) lantern.position.set(player.x,player.y+2.3,player.z);","  if(player) lantern.position.set(player.x,player.y+2.3,player.z); { const q=WINS.pt.value; for(let i=0;i<4;i++) q[i]=fires[i]&&fires[i].hearth?1:0; q[4]=player&&player.inHouse?1:0; }")
# 8. Close to a wall in first person a round hole opened in it (whatever of a building is within 1.7 m of the lens is cut away, for the camera behind you)
r("SEE.n.value=running&&player&&!player.indoors&&!BM.open?1.7:0;","SEE.n.value=running&&player&&!player.indoors&&!BM.open?1.7*(1-FPK):0;")
# 9. Shutters of painted boards (each was one flat plate of colour)
r("    for(const s of [-1,1]) Q(o.c+s*(o.w/2+0.27),mid,out*(t/2+0.05),0.38,hh+0.08,0.07,sc);\n","    PSURF=2.1; for(const s of [-1,1]) Q(o.c+s*(o.w/2+0.27),mid,out*(t/2+0.05),0.38,hh+0.08,0.07,sc); PSURF=undefined;\n")
# 10. What stands in a home is used, and named, from inside it: a larder was emptied, a hearth cooked at, a bed slept in through the wall from the street
r("L.push({kind,x:p[0],z:p[1],y:h.y}); }, seat=","L.push({kind,x:p[0],z:p[1],y:h.y,in:h.kind==='house'&&Math.abs(lz)<h.d/2?h:null}); }, seat=")
r("for(const st of cityStations(c)) if(Math.hypot(st.x-x,st.z-z)<r) out.push(st);","for(const st of cityStations(c)) if(Math.hypot(st.x-x,st.z-z)<r&&!(st.in&&player&&player.inHouse!==st.in)) out.push(st);")
