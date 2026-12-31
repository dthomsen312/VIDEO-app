# edits220: the signs of the trades (parts/signs.js): over every shop, tavern, inn and hall hangs its trade's own emblem, about a metre large, from an arm
# of wrought iron over the street, read from either end of it
# 1. the emblems, the arms, and where they hang
r("function yardParts(o,B,put,fc){",rd('signs.js')+"function yardParts(o,B,put,fc){")
# 2. the small things that hung under the eave are gone; a home's set of goods takes its sign's parts (signOn), its lantern with them
cut("// Over its front, for those who can't read, hangs the trade's own thing","// how high the underside of a one-storey house's eave is","// (edits220) what hangs over its front: signs.js\nconst SIGNS=new Proxy({},{get:(o,k)=>SIGN_OF[k]});\n")
cut("function signOn(S,h){\n  const [k,s0,m,K,twin]=","// sacks beside a house or a mill","")
r("for(const [g,x,y,z,ry,sx,sy,sz,c,sf,rx] of S.B){ PSURF=sf; put(B,g,x,y,z,ry,sx,sy,sz,c,undefined,rx); } PSURF=PS; }","const pk0=PK; for(const b of S.B){ const [g,x,y,z,ry,sx,sy,sz,c,sf,rx]=b; PSURF=sf; if(b.sgn) PK=8; put(B,g,x,y,z,ry,sx,sy,sz,c,undefined,rx); PK=pk0; } PSURF=PS; if(S.lamp){ PK=8; lampPut(B,put,'door',S.lamp[0],S.lamp[1],S.lamp[2],HGLOW); PK=pk0; } }")
cut("// ---- signs: what a house is, hung from an iron arm by its door and read without a word ----","// a mortar and its pestle; an open book; a coin","")
cut("  hangSign(S,h,-1.3,[[-0.1,0.02],[0.1,0.02]],","\nBUILT.healer=","  });")
cut("  hangSign(S,h,-1.42,[[-0.14,0.02],[0.14,0.02]],","\nBUILT.library=","  });")
cut("  hangSign(S,h,-0.98,[[0,0.004]],","\nBUILT.mint=","  });")
r("SIGNS.florist=['fpot',1.5,{},[[0,-0.17,0.006],[0,0.17,0.006]]];\n","")
# 3. what one builds (signBuilt: a post of its own before it), the inns by the roads, the halls of the guild and the market, the smithies
r("BUILT[s.type](s,kit,g); tyDress(s,kit); kit.done(); }","BUILT[s.type](s,kit,g); signBuilt(s,kit); tyDress(s,kit); kit.done(); }")
r("{dry:1,steps:innSteps,shop:'tavern',fl:2,","{dry:1,inn:1,steps:innSteps,shop:'tavern',fl:2,")
r("  const box=CGEO.box, w=h.w, d=h.d, t=HT, H=h.hid, D=houseDoor(h);\n","  const box=CGEO.box, w=h.w, d=h.d, t=HT, H=h.hid, D=houseDoor(h); if(h.kind!=='house') signDraw(h,B,put);\n")
# 4. their places in a town, when all else in it has been laid (nothing moves for them)
r("}\n// ---- city meshes: every house, stall and wall of a city merged into one ----","  yield; yield* signsFit(c);   // (edits220)\n}\n// ---- city meshes: every house, stall and wall of a city merged into one ----")
# 5. what hangs stirs in the wind: a joined shape says in its four bytes for walls how deep under the arm a point is, which way the street runs, when its
#    sign swings, and by 17 that it hangs. A sign takes its shadow from a step and a half nearer the sun: its own, which stands still, would flicker on it
r("    if(g.index){ const I=g.index.array, m=g.index.count; for(let i=0;i<m;i++) idx[k+i]=I[i]+v; k+=m; }","    if(p.g.userData.hang){ const di=Math.round((Math.atan2(e10,e8)/6.283185+1)%1*255), ph=(Math.imul(Math.round(e12*7)^0x2f1b,31)^Math.round(e14*7)*17)&255; for(let i=0;i<n;i++){ const o=(v+i)*4; wal[o]=clamp(Math.round(-A[i*3+1]*150),0,255); wal[o+1]=di; wal[o+2]=ph; wal[o+3]=17; } }\n    if(g.index){ const I=g.index.array, m=g.index.count; for(let i=0;i<m;i++) idx[k+i]=I[i]+v; k+=m; }")
r("""  sh.vertexShader='attribute vec4 wall;\\nvarying vec4 vWall;\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nvWall=wall;');""",
  """  sh.uniforms.uSgT=windU.time; sh.uniforms.uSgS=windU.strength; sh.uniforms.uSgD=TEXU.uSunD;
  sh.vertexShader='attribute vec4 wall;\\nvarying vec4 vWall;\\nuniform float uSgT;\\nuniform float uSgS;\\nuniform vec3 uSgD;\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nvWall=wall; float sgH=step(abs(wall.w*255.0-17.0),0.5);\\nif(sgH>0.5){ float a=wall.y*6.283185, q=wall.z*31.0; transformed.xz+=vec2(cos(a),sin(a))*wall.x*1.7*(0.026*sin(uSgT*1.55+q)+0.014*sin(uSgT*2.6+q*1.7)+0.008)*min(uSgS,1.6); vWall=vec4(0.0); }')
    .replace('#include <shadowmap_vertex>','#include <shadowmap_vertex>\\n#ifdef USE_SHADOWMAP\\n#if NUM_DIR_LIGHT_SHADOWS > 0\\n if(sgH>0.5) vDirectionalShadowCoord[0]+=directionalShadowMatrix[0]*vec4(uSgD*1.6,0.0);\\n#endif\\n#endif');""")
# 6. their metal is lit as metal is (METAL_GLSL), by a surface of its own (SGM), so that nothing else in a town changes
r("const cityMat=toonMat({vertexColors:true});","function signShader(sh){ sh.fragmentShader='float mtPaint=0.0;\\n'+sh.fragmentShader.replace('clayWeather(diffuseColor.rgb);','if(vSurf>0.27&&vSurf<0.29){ sRough=0.36; sSpec=1.0; }\\nclayWeather(diffuseColor.rgb);').replace('if(uCloud.z>0.0&&clayIndoor<1.0){ vec2 cq=vClayP.xz*0.011+uCloud.xy;',METAL_GLSL.replace('if(vSurf>0.2&&vSurf<0.45){','if(vSurf>0.27&&vSurf<0.29){')+'if(uCloud.z>0.0&&clayIndoor<1.0){ vec2 cq=vClayP.xz*0.011+uCloud.xy;'); }\nconst cityMat=toonMat({vertexColors:true});")
r("wallShader(sh); cutShader(sh); winShader(sh); }; cityMat.customProgramCacheKey=()=>'cityHideSeeWallCutWin';","wallShader(sh); cutShader(sh); winShader(sh); signShader(sh); }; cityMat.customProgramCacheKey=()=>'cityHideSeeWallCutWinSign';")
r("wallShader(sh); cutShader(sh); winShader(sh); sh.uniforms.uFade=this.userData.uFade;","wallShader(sh); cutShader(sh); winShader(sh); signShader(sh); sh.uniforms.uFade=this.userData.uFade;")
r("'cityHideSeeWallCutWinFade'","'cityHideSeeWallCutWinSignFade'")
# 7. all of them made while the world loads, not in the first town one walks into
r("squareWarm(); hallWarm(); guildWarm();","squareWarm(); hallWarm(); guildWarm(); signWarm();")
# 8. a shop's name floats under its emblem, not before it
r("L[L.length-1].pl=[...rotL(h.x,h.z,h.ry,shopX(h),h.d/2+0.5),h.y+2.75];","L[L.length-1].pl=signPlate(h,shopX(h),h.d/2+0.5);")
r("pl:[last().x,last().z,h.y+2.75]});","pl:signPlate(h,shopX(h),P.D+0.5)});")
r("up=s.sk?shopRaise(s):0; if(s.pl) return {a,b,","up=s.sk?shopRaise(s):0; if(s.pl&&s.pl[3]) return {a,b,x:s.pl[0],z:s.pl[1],y:s.pl[2],top:1,far:16,big:1}; if(s.pl) return {a,b,")
r("sp.scale.set(T.w*k,T.h*k,1);","sp.scale.set(T.w*k,T.h*k,1); if(p.top) sp.position.y-=T.h*k/2;")
# 9. one's own shop: its awning ends before the sign; at the third size the gold frame went round the old small sign, now the new one is crowned and the
#    second pennant flies over that
r("const x0=sx+0.17, x1=cx+1.2;","const x0=sx+0.17, x1=signRoom(s.hs,cx+1.2);")
r("stall:false,fl:h.fl,bar:T?rotL(","stall:false,fl:h.fl,hs:h,bar:T?rotL(")
r("lantern(x1-0.12,2.12,fz+1.36); staff(x1-0.05,2.5,fz+1.42,1.45);","lantern(x1-0.12,2.12,fz+1.36); signGild(s.hs,put,staff,x1,fz); }")
cut("    for(const y of [2.22,2.88]) put(box,sx,y,fz+0.75,0.1,0.05,0.8,SHOP_GOLD);","  return {P,fl,glow,cy:lv>1?4.0:3.45,cx,cz:fz+(lv>1?1.65:0.75)}; }","")
# 10. before a tavern a second goblet stands by the jug on the cask: with its small sign one of the things on the street had gone that tell what it is
r("furnOn(S.L,b,'goblet',0.604,0.13,-0.05,2,0.8,{out:1});","furnOn(S.L,b,'goblet',0.604,0.13,-0.05,2,0.8,{out:1}); furnOn(S.L,b,'goblet',0.604,0.045,0.122,4.1,0.8,{out:1});")
# 11. what one sets down where one looks (edits221, when it is in the page): it stands before you with its sign, and nothing is set down into a sign or so
#     that its own would hang into what stands there
if 'function setGhost(' in globals()['s']:
    r("BUILT[id](s,K,new THREE.Group()); const B=K.bits();","BUILT[id](s,K,new THREE.Group()); signBuilt(s,K); g.userData.sg=K.mini.houses.map(signRect).filter(Boolean); const B=K.bits();")
    r("  if(blocks.size) for(const b of blocks.values()) if(Math.abs(b.i-x)<16&&Math.abs(b.j-z)<16&&insideBox(b.i,b.j,x,z,ry,hw+0.8,hd+0.8)) return 'Something is in the way';\n","  { const w=signBars(id,x,z,ry,R); if(w) return w; }\n  if(blocks.size) for(const b of blocks.values()) if(Math.abs(b.i-x)<16&&Math.abs(b.j-z)<16&&insideBox(b.i,b.j,x,z,ry,hw+0.8,hd+0.8)) return 'Something is in the way';\n")
# 12. on a building site (edits224, when it is in the page) its sign is hung out last of all: rsePlan's last work, after windows, shutters and door
if 'function* rsePlan(' in globals()['s']:
    r("BUILT[id](q,K,new THREE.Group());","BUILT[id](q,K,new THREE.Group()); signBuilt(q,K);")
    r("A=b.big.concat(b.sm);","A=signLast(K,b.big.concat(b.sm));")
    r("  const fr=L.filter(a=>a.st===1&&","  for(const a of L) if(a.p.sgn) a.st=6;   // (edits220)\n  const fr=L.filter(a=>a.st===1&&")
    r("else add(6,Math.floor(","else add(6,a.p.sgn?1e3+a.p.sgn:Math.floor(")
    r("st===6&&l.m<3","st===6&&l.m<3&&u.k<1e3")
