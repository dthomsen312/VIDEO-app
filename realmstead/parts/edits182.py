# The owner, 28 and 29 December: "I don't like the way the workbench looks. I think it needs to be a distinguishable design with like a hammer." "The workbench
# looks terrible. I really don't love all these simple assets that you make. I think they need to be much more detailed, much more realistic."
# 1. A joiner's bench in the furniture's picture (art-tools/tools.py): a thick top with a tray behind it, a vise on its leg, a board held under an iron holdfast.
# On it a hammer, a plane among its shavings, a mallet and chisels; behind it a rack on the wall. Real tools (Poly Haven, CC0): axe, hatchet, pick, spade, trowel, maul,
# mace, dagger; made to go with them: plane, mallet, chisel, fork, rake, scythe, besom, grindstone, wheelbarrow.
r("tapers:[0.0679,0.2513,0.0634],cabbage:[0.179,0.1406,0.179]});","""tapers:[0.0679,0.2513,0.0634],cabbage:[0.179,0.1406,0.179],
  bench:[1.54,1.1124,0.779],axe:[0.0511,0.7048,0.226],hatchet:[0.0479,0.6299,0.2154],pick:[0.5495,1.1155,0.0698],spade:[0.1682,1.1011,0.0459],trowel:[0.0988,0.1031,0.347],maul:[0.1449,0.7118,0.0349],mace:[0.0954,0.6268,0.1024],dagger:[0.1198,0.3495,0.0258],
  plane:[0.27,0.15,0.066],mallet:[0.164,0.356,0.072],chisel:[0.0322,0.252,0.0279],curls:[0.4161,0.051,0.283],fork:[0.2069,1.7407,0.0527],rake:[0.66,1.6822,0.1294],scythe:[0.8383,1.6098,0.1149],besom:[0.1961,1.4201,0.1991],grind:[1.07,0.9528,0.562],barrow:[1.6963,0.6305,0.6093]});   // (edits182: the workbench and the tools)""")
r("'apple','onion']);   // (too low or too small for the shadow map)","'apple','onion','hatchet','trowel','maul','mace','dagger','plane','mallet','chisel','curls']);   // (too low or too small for the shadow map)")

# the bench with what lies on it, its middle at x, z (its back 35 cm behind that), and the rack behind it on a wall whose face is at z0
r("// all of a home's furniture: the main pieces and,","""// (edits182) a joiner's bench: its top 0.91 over its foot, before the tray at 0.858; a vise at its left end, a board under a holdfast at the right
const WBEN=[1.54,1.1124,0.7], WING_F=0.06, RACK={w:1.3,y0:1.24,y1:1.86,t:0.024};
function benchSet(out,b,o){ const on=(k,up,x,z,ry,s,m)=>{ const p=furnOn(out,b,k,up,x,z,ry,s,Object.assign({},o,m)); p.shelf=p.y; return p; };
  on('hammer',0.91,-0.37,0.07,0.95,1.08,LIE); on('plane',0.91,-0.03,0.1,0.1,1); on('curls',0.91,-0.05,-0.02,0.3,[0.21,0.03,0.12]); on('curls',0.244,0.12,-0.04,0.5,1);
  on('mallet',0.858,-0.45,-0.2,QT+0.06,1,LIE); on('chisel',0.858,-0.05,-0.23,QT-0.1,1,LIE); on('chisel',0.858,0.24,-0.17,QT+0.12,1.05,LIE); return on; }
// what hangs on the rack: a saw over a row of chisels, a hammer, a hatchet, a mallet
function rackSet(out,L,x,z0,o){ const z=z0+RACK.t+0.004, hang=(k,dx,y,s,ry)=>{ const S=FSZ[k], d=(ry?S[0]:S[2])*s; return furnAdd(out,k,L,x+dx,z+d/2,ry||0,s,Object.assign({y,shelf:y,sm:1,wall:4},o)); };
  hang('saw',-0.27,1.64,1,QT); for(let i=0;i<4;i++) hang('chisel',-0.51+i*0.14,1.32,[0.95,1.05,0.88,1][i]); hang('hammer',0.17,1.46,1.05); hang('mallet',0.35,1.42,0.95); hang('hatchet',0.54,1.31,0.78,QT); }
// what stands in a workshop wing (a town gives a home its wing after its furniture was first asked for: a list of its own), and all of a home's with it
function homeAll(h){ if(!h.wing) return homeFurn(h); if(h._fw) return h._fw; const L=[], Wg=wingOf(h), x=(Wg.x0+Wg.x1)/2, o={wing:1}; benchSet(L,furnAdd(L,'bench',0,x,Wg.z0+HT+0.41,0,WBEN,{y:WING_F,wing:1}),o); rackSet(L,0,x,Wg.z0+HT,o); return h._fw=homeFurn(h).concat(L); }
// the rack itself: boards on the wall, a rail over them, a bar the chisels stand behind, a peg under each of the others
function rackPut(B,put,x,z0){ const k=PK, s=PSURF, box=CGEO.fbox; PK=4; PSURF=2.3; put(B,box,x,(RACK.y0+RACK.y1)/2,z0+RACK.t/2-0.003,0,RACK.w,RACK.y1-RACK.y0,RACK.t+0.006,'#8a6a48'); PSURF=2;
  put(B,box,x,RACK.y1+0.02,z0+0.026,0,RACK.w+0.06,0.05,0.052,'#6b4f37'); put(B,box,x-0.3,1.44,z0+0.067,0,0.62,0.036,0.012,'#6b4f37'); for(const e of [-1,1]) put(B,box,x-0.3+e*0.3,1.44,z0+0.041,0,0.02,0.036,0.04,'#6b4f37'); PSURF=0.3;
  for(const [dx,y] of [[0.17-0.036,1.7445],[0.17+0.036,1.7445],[0.35-0.05,1.6465],[0.35+0.05,1.6465],[0.54+0.045,1.685]]) put(B,CGEO.cyl8,x+dx,y,z0+0.048,0,0.0045,0.056,0.0045,'#4a4640',0,Math.PI/2); PSURF=s; PK=k; }
// all of a home's furniture: the main pieces and,""")
r("  if(h.bench) furnAdd(out,'candle',0,h.benchX+0.62,-D+0.42,0,0.8,{y:0.91,shelf:0.91,sm:1});","""  if(h.bench){ const on=benchSet(out,furnAdd(out,'bench',0,h.benchX,-D+HT+0.355,0,WBEN)); on('candle',0.91,0.62,0.02,0,0.8); rackSet(out,0,h.benchX,-D+HT); }
""")

# the boxes go: the bench of a home and that of its wing
r("  if(h.bench){ const x=h.benchX, z=-d/2+0.6; put(B,box,x,0.86,z,0,1.5,0.1,0.7,'#9a7448'); for(const [a,b] of [[0.66,0.28],[-0.66,0.28],[0.66,-0.28],[-0.66,-0.28]]) put(B,box,x+a,0.42,z+b,0,0.1,0.84,0.1,'#6b4f37'); put(B,box,x-0.55,1.0,z+0.1,0,0.22,0.18,0.3,'#4a4a50'); put(B,box,x+0.25,0.93,z+0.05,0.3,0.55,0.03,0.14,'#b9bcc2'); PK=4; put(B,box,x,1.35,z-0.32,0,1.3,0.7,0.05,'#7a5a3e'); PK=0; }",
  "  if(h.bench) rackPut(B,put,h.benchX,-d/2+HT);")
r("    const x=cx, z=Wg.z0+0.6; PK=7; put(B,box,x,0.86,z,0,1.5,0.1,0.7,'#9a7448'); for(const [a,b] of [[0.66,0.28],[-0.66,0.28],[0.66,-0.28],[-0.66,-0.28]]) put(B,box,x+a,0.42,z+b,0,0.1,0.84,0.1,'#6b4f37');\n    put(B,box,x-0.5,1.0,z+0.1,0,0.22,0.18,0.3,'#4a4a50'); put(B,box,x+0.3,0.93,z+0.05,0.3,0.55,0.03,0.14,'#b9bcc2'); PK=0; put(B,box,x,1.4,Wg.z0+t+0.03,0,1.3,0.7,0.05,'#7a5a3e'); PK=7;",
  "    PK=0; rackPut(B,put,cx,Wg.z0+t); PK=7;")

# 2. Seen from outside: through the wing's window and its open door, as a room is through its own. In your own eyes from the house itself the wing is out of sight. What
# hangs on a wall goes with that wall when it is lowered for the camera (jars on their shelves hung on in the air).
r("add(q[3],false,W2-HT/2,1,s); };\n  a([W.front,W.back,W.left,W.right],h.w/2,h.d/2,0); const j=homeJet(h);","add(q[3],false,W2-HT/2,1,s); };\n  if(h.wing){ const G=wingOf(h), o={}, d=(DOORL.get(h)||[]).find(q=>q.k==='wing'); if(E.x-G.x1>0.02) E.L.push({ax:false,at:G.x1-HT/2,c:(G.z0+G.z1)/2,w:0.31,b:1.25,t:1.85,s:9,o}); if(E.z-G.z1>0.02&&!(d&&d.a<0.02)) E.L.push({ax:true,at:G.z1-HT/2,c:(G.dx0+G.dx1)/2,w:(G.dx1-G.dx0)/2,b:0,t:2.1,s:9,o}); }   // (edits182)\n  a([W.front,W.back,W.left,W.right],h.w/2,h.d/2,0); const j=homeJet(h);")
r("for(const p of homeFurn(o)){ if(p.sm&&far>7) continue;","for(const p of homeAll(o)){ if(p.sm&&far>7) continue;")
r("if(!winSeen(E,p.x,p.y+hy,p.z,r,hy,p.L)) continue; const m=furnM(o,p);","if(!winSeen(E,p.x,p.y+hy,p.z,r,hy,p.wing?9:p.L)) continue; const m=furnM(o,p);")
r("for(const p of homeFurn(h)){ if(Math.abs(p.L-l)>1) continue; const T=","for(const p of homeAll(h)){ if(Math.abs(p.L-l)>1||(p.wing&&FPON&&!player.inWing)||(p.wall&&wallLow(p))) continue; const T=")
r("function furnTick(dt){\n","// is the wall this hangs on lowered for the camera now? (walls 1 to 4: right, left, front, back)\nfunction wallLow(p){ if(FPON||SEE.cutY.value>1e5||!SEE.dd||p.L) return false; const k=p.wall; return (k<3?SEE.dd[0]*(k===1?1:-1):SEE.dd[1]*(k===3?1:-1))>0.2; }\nfunction furnTick(dt){\n")
r("      cutDress(h,lvl,player.inWing,ddx,ddz,inn);\n","      SEE.dd=[ddx,ddz]; cutDress(h,lvl,player.inWing,ddx,ddz,inn);\n")
r("{y:1.775,shelf:1.775,sm:1,c:k==='crock'?undefined:clayC(h,984+i)}","{y:1.775,shelf:1.775,sm:1,wall:2,c:k==='crock'?undefined:clayC(h,984+i)}")
r("{y:1.78,shelf:1.78,sm:1,c:clayC(h,e<0?988:989)}","{y:1.78,shelf:1.78,sm:1,wall:1,c:clayC(h,e<0?988:989)}")
r("for(const p of homeFurn(h)){ const leg=LEGGED.has(p.k); if(p.sm||p.flat||p.k==='lid'||p.shelf!==undefined||(leg?n2:n)>=BLOB_MAX) continue; const fy=furnY(p.L);","for(const p of homeAll(h)){ const leg=LEGGED.has(p.k); if(p.sm||p.flat||p.k==='lid'||p.shelf!==undefined||(leg?n2:n)>=BLOB_MAX) continue; const fy=p.wing?WING_F:furnY(p.L);")

# 3. The same bench in what you build (hut, barracks) and in a joiner's shop
r("  const b=S.pure('table',2.27,0.95,-QT,[1.5,0.86,0.62],{top:1.0,fx:1}); S.over(b,'saw',0.86,-0.35,0.06,QT+0.1,1,FLAT); S.over(b,'hammer',0.86,0.18,0.08,0.4,1,LIE); S.over(b,'board',0.86,0.5,-0.05,0.1,1);","  benchSet(S.L,S.pure('bench',2.235,0.95,-QT,WBEN,{top:1.1,fx:1}));")
r("  const b=S.pure('table',3.46,0.75,-QT,[1.6,0.86,0.62],{top:1.0,fx:1}); S.over(b,'hammer',0.86,-0.2,0.08,0.3,1,LIE); S.over(b,'saw',0.86,0.3,0.04,QT+0.1,1,FLAT); S.over(b,'board',0.86,-0.55,-0.04,0.1,1);","  benchSet(S.L,S.pure('bench',3.565,0.75,-QT,WBEN,{top:1.1,fx:1}));")
r("const t=S.at('table',0.4,-1.62,0,[1.6,0.82,0.6]); S.over(t,'saw',0.82,-0.35,0,QT+0.1,1,FLAT); S.over(t,'hammer',0.82,0.2,0.02,0.4,1,LIE); S.over(t,'bowl',0.82,0.58,-0.05,0,1.4);","const t=S.at('bench',0.4,-1.62,0,WBEN); t.top=t.y+0.95; benchSet(S.L,t);")
# (a wing's bench stands clear of the stones at the wall's foot, so what stops you there stands 5 cm further out too)
r("[cx,Wg.z0+0.6,0.75,0.36,undefined,1.1]","[cx,Wg.z0+0.65,0.75,0.36,undefined,1.1]")
