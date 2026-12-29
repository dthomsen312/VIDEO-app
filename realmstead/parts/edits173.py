# (29 Dec) The owner's laptop (an Apple M1) drew half its play at the sixth of seven sizes, 960x541 stretched over a screen of 2880x1624, though its card has the fourth
# (1320x744, gathered to 2240x1263) ready in 11 ms of 16.7. "I just want to see the game look more realistic": all that was made finer came out blurred there. Three faults.

# 1. What made the picture smaller was not the picture: a road laid, a town's shapes sent to the card, the browser tidying up. Each gives a handful of late frames, and
# six within two seconds were enough; after that the sharpness came back a size at a time, 45 seconds apart. parts/quality.js tells a hold-up from a picture too heavy by
# how the late frames lie, and its opening lines say how
cut("function qualityTick(ms,own=0,pic=0){","function qualKeep(){","")
upto("const QUAL={own:0,pic:0,late:0,","kept:-1};\n",rd('quality.js'))
r("  QUAL.mr=0;   // (edits66) each level counts its own missed frames\n","")
r("QUAL.clock=0; QUAL.slow=QUAL.easy=0; QUAL.chk=0;","qualFresh();")
# (a new key: the old one holds sizes sunk for hold-ups)
r("realmstead.qual4","realmstead.qual5",3); r("for(const k of ['','2','3']) localStorage.removeItem('realmstead.qual'+k);","for(const k of ['','2','3','4']) localStorage.removeItem('realmstead.qual'+k);")

# 2. The card's clock was read in three spans added up (shadows, scene, what is laid over it). An Apple card has the next span under way before the last is done, so the sum
# counted much of it twice: 19 ms told for pictures all in time. Four of five are now read in one span, first to last; the fifth in its eight parts, for the report
r("m:[],s:[],shK:0.5,ms:0,avg:0,sh:0,ma:0,af:0,cur:null,pa:null,fn:0};","m:[],s:[],shK:0.5,ms:0,cur:null,pa:null,paL:-1,fn:0};")
r("""// (edits167) CLK: the card's own clock. e: the browser's way to it; f: the picture being timed; live: timed and not read yet; m, s: the last
// readings at this size, ms (the scene and all after it; the shadows, which are not drawn with every picture: shK the share that are); ms: a picture's time
// by the middle one of the last five readings, avg: by all at this size, the newest counting most
""","""// (edits167) CLK: the card's own clock. e: the browser's way to it; f: the picture being timed; live: timed and not read yet; m, s: the last five readings at this
// size, ms, of pictures without the shadows drawn anew and with (shK: the share that are); ms: a picture's time by the middle ones; pa: its parts
""")
r("function clkTo(k){ const f=CLK.f, gl=renderer.getContext(), T=CLK.e.TIME_ELAPSED_EXT; if(CLK.cur)","function clkTo(k){ const f=CLK.f; if(k&&CLK.cur&&!f.fine) return; const gl=renderer.getContext(), T=CLK.e.TIME_ELAPSED_EXT; if(CLK.cur)")
r("// from here on the card works at k ('sh' the shadows, 'ma' the scene, 'af' what is laid over it; null: the picture is done)","// from here on the card works at k (null: the picture is done); (edits173) all in one span, but for a picture read part by part")
r("C.f={q:[],lvl:QUAL.lvl,n:0,fine:++C.fn%5===0}; clkTo('ma'); }","C.f={q:[],lvl:QUAL.lvl,n:0,fine:++C.fn%5===0,sh:renderer.shadowMap.needsUpdate}; clkTo('ma'); }")
upto("  C.live=null; const bad=gl.getParameter(C.e.GPU_DISJOINT_EXT)","  clkTake(o.ma,o.af,sh?o.sh:undefined); }\n","""  C.live=null; const bad=gl.getParameter(C.e.GPU_DISJOINT_EXT), o={}; let all=0; for(const [k,q] of f.q){ if(!bad){ const v=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6; o[k]=(o[k]||0)+v; all+=v; } gl.deleteQuery(q); }
  if(bad||f.lvl!==QUAL.lvl) return; if(f.fine){ const w=C.pa&&C.paL===f.lvl?0.3:1, P=C.pa||[]; C.pa=['sh','ma','w','b','a','f','t','s'].map((k,i)=>{ const p=P[i]||0; return k==='sh'&&!f.sh?p:p+((o[k]||0)-p)*w; }); C.paL=f.lvl; return; }
  clkTake(all,f.sh); }
""")
cut("function clkTake(ma,af,sh){","// what a picture would take at size l","""// one picture's time, ms, and whether its shadows were drawn anew
function clkTake(ms,sh){ const C=CLK, L=sh?C.s:C.m; C.seen++; C.top=Math.max(C.top||0,ms); if(C.seen===6&&C.top<0.02){ C.on=false; return; }   // (a clock that stands still)
  L.push(ms); if(L.length>5) L.shift(); if(C.m.length+C.s.length<3) return; const a=C.m.length?clkMid(C.m):-1, b=C.s.length?clkMid(C.s):-1; C.ms=a<0?b:b<0?a:a+(b-a)*C.shK; }
""")
r("CLK.m.length=CLK.s.length=0; CLK.ms=CLK.avg=0;","CLK.m.length=CLK.s.length=0; CLK.ms=0;")
r("if(CLK.f) clkTo(CLK.f.fine?'w':'af'); POST.dc=","if(CLK.f) clkTo('w'); POST.dc=")
r("gp:CLK.on?[CLK.sh,CLK.ma,CLK.af,CLK.ms].map(v=>Math.round(v*10)/10):0,","gp:CLK.on?[CLK.ms,CLK.m.length?clkMid(CLK.m):0,CLK.s.length?clkMid(CLK.s):0,QUAL.okG].map(v=>Math.round(v*10)/10):0,tr:QUAL.tr,wa:WATR.on?1:0,")
r("(edits167: gp, the card's own time over the shadows, the scene and what is laid over it, and a picture's in all)","(edits173: gp, a picture's time by the card's own clock: in all, without shadows, with, and the most told while all was on time; tr: late frames each half second and the sizes; wa: water in view)")
r("  QUAL.nw=QUAL.np=QUAL.ups=QUAL.uf=0;\n","  QUAL.nw=QUAL.np=QUAL.ups=QUAL.uf=0; QUAL.tr='';\n")

# 3. The gathering of the picture over frames (fxTAA) and its laying on the canvas took a third of a whole frame there: parts/gather.js
r("const fxDown=qmat({t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}},",rd('gather.js')+"const fxDown=qmat({t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}},")
r("POST.ldr=g?mk(W,H,THREE.UnsignedByteType):null; }","POST.ldr=g?mk(W,H,THREE.UnsignedByteType):null; POST.s=gatherTarget(W,H); }")
upto("clkFi('t'); { const T=fxTAA.uniforms;","fxPass(fxTAA,POST.h1); const q=POST.h0;","clkFi('t'); { gatherPass(); const q=POST.h0;")
r("for(const m of [fxCopy,fxAO,fxAOB,fxTAA,fxShow,","for(const m of [fxCopy,fxAO,fxAOB,fxTAA,fxSum,fxGather,fxShow,")

# 4. At the fourth size the canvas was 1.4 dots to one, which the browser stretches softly over a screen of 1.8 or 2: it is the screen's own now, and larger at the smaller sizes
# (paid for by 3)
r("outK=[2,2,2,1.4,1.25,1.1,1][QUAL.lvl]||1; texSharp(QUAL.lvl<2?6:QUAL.lvl<3?4:2); resize();","outK=[2,2,2,2,1.5,1.25,1.1][QUAL.lvl]||1; texSharp(QUAL.lvl<2?6:QUAL.lvl<5?4:2); resize();")

# 5. Stone, tiles, boards, bark, leaves, cloth and faces were read from their pictures as coarsely as the small drawn picture needs, so what thirty-two frames gathered was
# blurred before it was gathered. They are read as finely as the canvas can show (uFine: the drawn picture's dots to the canvas's), lines and joints worked out in the shader too
r("const TEXU={tA:{value:null},","const TEXU={uFine:{value:1},tA:{value:null},")
r("function surfUniforms(sh){ Object.assign(sh.uniforms,{uCloud:PAINTU.cloud,","function surfUniforms(sh){ Object.assign(sh.uniforms,{uFine:TEXU.uFine,uCloud:PAINTU.cloud,")
r("uniform sampler2DArray tA; uniform sampler2DArray tN; uniform vec3 tMean[17];","uniform float uFine; uniform sampler2DArray tA; uniform sampler2DArray tN; uniform vec3 tMean[17];")
r("  sRough=0.9; float px=max(length(gr.xy),length(gr.zw)); bool lime=false, tile=false;","  sRough=0.9; gr*=uFine; float px=max(length(gr.xy),length(gr.zw)); bool lime=false, tile=false;")
r("vec2 s0=dFdx(q), s1=dFdy(q), hs=vec2(h21(vec2(sd,3.0)),h21(vec2(sd,8.0)));","vec2 s0=dFdx(q)*uFine, s1=dFdy(q)*uFine, hs=vec2(h21(vec2(sd,3.0)),h21(vec2(sd,8.0)));")
r("  float px=max(length(p0),length(p1)), L=12.0, keep=0.14,","  float px=max(length(p0),length(p1))*uFine, L=12.0, keep=0.14,")
r("vec3 N=normalize(vClayN), p=vClayP, dx=dFdx(p), dy=dFdy(p); float dist=1.0/gl_FragCoord.w,","vec3 N=normalize(vClayN), p=vClayP, dx=dFdx(p)*uFine, dy=dFdy(p)*uFine; float dist=1.0/gl_FragCoord.w,")
# (leaves are cut out in the shadows' picture as well, which has dots of its own: uFineL is 1 there)
r("const LEAF_CUT=`precision highp sampler2DArray; uniform sampler2DArray tL;","const LEAF_CUT=`precision highp sampler2DArray; uniform float uFineL; uniform sampler2DArray tL;")
r("vec2 u=vec2(vFu.x,1.0-vFu.y), a=dFdx(u), b=dFdy(u), f=u;","vec2 u=vec2(vFu.x,1.0-vFu.y), a=dFdx(u)*uFineL, b=dFdy(u)*uFineL, f=u;")
r("m.onBeforeCompile=sh=>{ clayShader(sh); Object.assign(sh.uniforms,{uTime:windU.time,","m.onBeforeCompile=sh=>{ clayShader(sh); Object.assign(sh.uniforms,{uFineL:TEXU.uFine,uTime:windU.time,")
r("floraDepth.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,{uTime:windU.time,","floraDepth.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,{uFineL:{value:1},uTime:windU.time,")
r("vec4 t=texture(tL,vec3(f,k)); t.a*=rim?","vec4 t=textureGrad(tL,vec3(f,k),a*m,b*m); t.a*=rim?")
r("vec2 lu=dFdx(vFu)*512.0, lw=dFdy(vFu)*512.0;","vec2 lu=dFdx(vFu)*512.0*uFine, lw=dFdy(vFu)*512.0*uFine;")
r("vec3 t=texture(tB,uu).rgb, n=texture(tBn,uu).rgb*2.0-1.0;","float bi=log2(uFine); vec3 t=texture(tB,uu,bi).rgb, n=texture(tBn,uu,bi).rgb*2.0-1.0;")
r("t=textureGrad(tA,lv,dFdx(e)*0.5,dFdy(e)*0.5).rgb;","t=textureGrad(tA,lv,dFdx(e)*0.5*uFine,dFdy(e)*0.5*uFine).rgb;")
r("vec3 p=vClayP*S1, dx=dFdx(vClayP)*S1, dy=dFdy(vClayP)*S1,","vec3 p=vClayP*S1, dx=dFdx(vClayP)*S1*uFine, dy=dFdy(vClayP)*S1*uFine,")
r("vec4 tc=texture(uArr,vec3(vUv,max(L,0.0)));","vec4 tc=texture(uArr,vec3(vUv,max(L,0.0)),log2(uFine));")
r("vec4 tc=texture(uArr,vec3(vCwUv,max(vCwMark.x,0.0)));","vec4 tc=texture(uArr,vec3(vCwUv,max(vCwMark.x,0.0)),log2(uFine));")
r("vec3 q=texture2D(uFurnN,vUv).xyz, N=normalize(vClayN);","vec3 q=texture2D(uFurnN,vUv,log2(uFine)).xyz, N=normalize(vClayN);")
r("'vec4 t=texture(tL,vec3(vMu.x,1.0-vMu.y,12.0)); vec2 ts=vMu*512.0, q1=dFdx(ts), q2=dFdy(ts);","'vec4 t=texture(tL,vec3(vMu.x,1.0-vMu.y,12.0),log2(uFine)); vec2 ts=vMu*512.0*uFine, q1=dFdx(ts), q2=dFdy(ts);")
r("  C.lights_fragment_begin='#ifdef CLAY\\n#define LIT(v)","  C.map_fragment=C.map_fragment.replace('texture2D( map, vUv )','\\n#ifdef CLAY\\ntexture2D( map, vUv, log2(uFine) )\\n#else\\ntexture2D( map, vUv )\\n#endif\\n');   // (edits173)\n  C.lights_fragment_begin='#ifdef CLAY\\n#define LIT(v)")
r("  POST.W=W; POST.H=H; POST.reset=true;\n}","  POST.W=W; POST.H=H; POST.reset=true; TEXU.uFine.value=POST.gather?clamp(W/el.width,0.4,1):1;\n}")

# 6. A lawn at the third and fourth size had fewer than half its tufts and stood in clumps on bare ground: three quarters of them close it, for a thirtieth more work
r("U.uK.value=QUAL.lvl>=5?0.25:QUAL.lvl>=4?0.33:QUAL.lvl>=2?0.45:QUAL.lvl===1?0.72:1;","U.uK.value=QUAL.lvl>=5?0.25:QUAL.lvl>=4?0.45:QUAL.lvl>=1?0.72:1;")
