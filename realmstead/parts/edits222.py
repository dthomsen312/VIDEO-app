# edits222: ways worn by feet (parts/wearpath.js). The owner, 31 December: "Pathways should form naturally in the land"
r("function pushOut(", rd('wearpath.js')+"\nfunction pushOut(")

# ---- seen: one more thing the ground's shader reads, the map of what is trodden round the camera ----
r("varying float vPave;\nuniform vec4 uGF; varying float vGrow;", "varying float vPave;\n#ifndef FARLAND\nuniform sampler2D tTrd; uniform vec3 uTrdC;\n#endif\nuniform vec4 uGF; varying float vGrow;")
r("road=smoothstep(0.3,0.62,road+(n3-0.5)*0.5*step(0.02,road)); pave=smoothstep(0.34,0.6,pave+(n3-0.5)*0.35*step(0.02,pave));\n",
  "road=smoothstep(0.3,0.62,road+(n3-0.5)*0.5*step(0.02,road)); pave=smoothstep(0.34,0.6,pave+(n3-0.5)*0.35*step(0.02,pave));\n"
  """  float lie=0.0, trd=0.0, tdh=0.0; vec3 rdc=c2;
#ifndef FARLAND
  // (edits222) ways worn by feet: the map round the camera has how far each half metre is trodden (parts/wearpath.js). First the grass lies
  // flat and dry, then earth shows through it in places, then there is a clear way, trodden a little into the ground
  { vec2 tq=abs(p.xz-cameraPosition.xz); float tk=texture2D(tTrd,p.xz*0.00390625).r*(1.0-smoothstep(92.0,110.0,max(tq.x,tq.y)))*step(-0.5,vGrow);
    if(tk>0.004){ float e1=vnz(p.xz*3.3+5.0), e2=vnz(p.xz*9.7+2.0), tn=1.0-smoothstep(12.0,38.0,dist);
      lie=smoothstep(0.03,0.34,tk+(e1-0.5)*0.20*min(1.0,tk*4.0)); trd=smoothstep(0.38,0.66,tk+(n3-0.5)*0.24+(e1-0.5)*0.34+(e2-0.5)*0.14*tn)*(1.0-0.7*wS); road=max(road,trd*(1.0-pave)); rdc=mix(c2,uTrdC*mix(0.62,1.0,smoothstep(0.42,0.95,tk)),trd);
      tdh=(-0.045*smoothstep(0.05,0.8,tk)+(0.016*(e1-0.5)+0.007*(e2-0.5))*trd)*tn; } }
#endif
""")
r("    float op=(1.0-road)*(1.0-pave);\n", "    gc=mix(gc,dot(gc,LUM)*vec3(1.62,1.32,0.62),0.65*lie);\n    float op=(1.0-road)*(1.0-pave);\n")
r("vec3 rc=mix(c2*0.62,vec3(0.17,0.115,0.07),0.45)*(0.8+0.4*n1);", "vec3 rc=mix(rdc*0.62,vec3(0.17,0.115,0.07),0.45)*(0.8+0.4*n1);")
r("  // wet ground by the water's edge\n", """#ifndef FARLAND
  { float hx=dFdx(tdh), hy=dFdy(tdh); if(lie>0.0){ vec3 r1=cross(dy,N), r2=cross(N,dx); float dt=dot(dx,r1); nw=normalize(nw*abs(dt)-sign(dt)*uFine*(hx*r1+hy*r2)); } }
#endif
  // wet ground by the water's edge
""")
r("clayShader(sh); sh.uniforms.uGF=PAINTU.gf;", "clayShader(sh); sh.uniforms.uGF=PAINTU.gf; Object.assign(sh.uniforms,TROD.U);")
# the thick grass gives way, lower at the rim; flowers, ferns and tufts keep off it
r("      const drift=smooth(0.28,0.74,vnoise(x/6.5,z/6.5,93)), big=vnoise(x/31,z/31,94);\n", "      const trd=trodGrass(x,z); if(trd>=1) d=0;   // (edits222)\n      const drift=smooth(0.28,0.74,vnoise(x/6.5,z/6.5,93)), big=vnoise(x/31,z/31,94);\n")
r("        terrainColor(hc,0.97,m,0.5,_mc,bio,0,x,z); let crop=0;", "        s*=1-trd; terrainColor(hc,0.97,m,0.5,_mc,bio,0,x,z); let crop=0;")
r("||onRoad(x,z,0.6)||hiddenSurface(x,z,h)||structFootAt(x,z)||innFoot(x,z)||bedUnder(x,z)) continue;", "||onRoad(x,z,0.6)||trodV(x,z)>0.35||hiddenSurface(x,z,h)||structFootAt(x,z)||innFoot(x,z)||bedUnder(x,z)) continue;")

# ---- worn: every walker's steps, a look at each as it moves; the map, the fading, what is told to friends ----
r("    m.y=mobY(m);\n  }\n  navTick();   // (edits208)\n", "    m.y=mobY(m); if(TROD.on) trodStep(m);   // (edits222)\n  }\n  navTick(); trodTick(dt);   // (edits208)\n")

# ---- used: worn ground is the cheaper way, and you walk a little faster on it ----
r("else if(trails.size&&trails.has(pk0)) spd*=1.12;\n", "else if(trails.size&&trails.has(pk0)) spd*=1.12; else if(!player.riding&&trodV(player.x,player.z)>0.6) spd*=1.08;\n")
r("||simT>N.t) m.nav=null;   // (edits139) a man of an army keeps his way round", "||simT>N.t||N.trod&&m.stuck>0.9) m.nav=null;   // (edits139) a man of an army keeps his way round (edits222: whoever is caught on a worn way looks for one round)")
r("  if(m.via&&!ladT){ if(simT>m.via.t||", "  else if(TROD.sq.size&&!m.navJ) trodAsk(m,gx,gz);   // (edits222)\n  if(m.via&&!ladT){ if(simT>m.via.t||")
r("J=NAVJ.q.shift(); if(!J) return;", "J=NAVJ.q.shift()||TROD.q.shift(); if(!J) return;")
r("J.pts=r.value.pts; J.reached=r.value.reached; J.m.navR=J; }", "J.pts=r.value.pts; J.reached=r.value.reached; if(!J.trod||J.pts.length>1) J.m.navR=J; }")
r("m.nav={pts:J.pts,i:1,gx,gz,t:simT+J.life};", "m.nav={pts:J.pts,i:1,gx,gz,t:simT+J.life,trod:J.trod};")
r("const c=(di&&dj?1.414:1)*(st.wet?4:1)*(1+Math.max(0,st.y-y)*0.6), ng=gc+c, old=g.get(nk);", "const c=(di&&dj?1.414:1)*(st.wet?4:1)*(1+Math.max(0,st.y-y)*0.6)*(TROD.sq.size?trodC(trodRaw(ni*S,nj*S)):1), ng=gc+c, old=g.get(nk);")

# ---- kept with the world, told to friends ----
r("terra.clear(); paths.clear(); flowCache.clear(); dryReset();", "terra.clear(); paths.clear(); trodReset(); flowCache.clear(); dryReset();")
r("paths:[...paths].map(k=>gkDecode(k)),\n", "paths:[...paths].map(k=>gkDecode(k)), trod:trodSave(),\n")
r("time=d.time; updateSeason();\n", "time=d.time; updateSeason(); trodReset(d.trod);\n")
r("    case 'city': guestCity(d); return;   // (edits133)\n", "    case 'city': guestCity(d); return;   // (edits133)\n    case 'trod': trodTake(d.q); return;   // (edits222)\n")
