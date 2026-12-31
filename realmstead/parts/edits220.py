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
r("yield; yield* bedsGen(c);   // (edits165, 164)","yield; yield* bedsGen(c); signsFit(c);   // (edits165, 164, 220)")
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
