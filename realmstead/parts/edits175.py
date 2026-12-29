# The owner, 29 December: "I also don't like the fires. They look stupid and not realistic. There's no coal or logs underneath it. I want a player to be able to
# visually see how much fuel they have left and then add to the stacks. I think there should be 4 levels or 4 variations of the wood. One being a mountain with a
# lot of wood on fire, one being a little bit less, and then a little bit less. So that the player can see when they're running low."
# 1. The wood itself, its coals, how it burns and how it changes: parts/logs.js.
r("function pushOut(",rd('logs.js')+"\nfunction pushOut(")

# 2. The flames can rise from many places at once: each tongue's sheet has a root of its own beside the fire's middle.
r("g.translate(0,0.26,0); return g; })(),   // (edits145) the sheet a fire burns on","g.translate(0,0.26,0); g.setAttribute('root',new THREE.Float32BufferAttribute(new Float32Array(12),3)); return g; })(),   // (edits145) the sheet a fire burns on")
r("const V=`varying vec2 vQ; varying float vPh;","const V=`attribute vec3 root; varying vec2 vQ; varying float vPh;")
r("vec3 o=modelMatrix[3].xyz, d=normalize(cameraPosition-o), sd=normalize(vec3(viewMatrix[0][0],0.0001,viewMatrix[2][0]))","vec3 o=(modelMatrix*vec4(root,1.0)).xyz, d=normalize(cameraPosition-o), sd=normalize(vec3(viewMatrix[0][0],0.0001,viewMatrix[2][0]))")

# A tongue swells low down and draws out to a thin tip that curls, soft at its sides (it was a straight-sided spike).
r("w=(0.27+0.17*mid)*pow(max(1.0-yy,0.0),0.8)*(0.62+0.38*smoothstep(0.0,0.2,y));","w=(0.27+0.15*mid)*2.4*sqrt(yy+0.06)*pow(max(1.0-yy,0.0),1.12); cx+=(nq(vec2(q,yy*1.9-t*1.7))-0.5)*0.46*yy;")
r("float a=smoothstep(0.0,0.13,f)*smoothstep(0.0,0.07,y)","float a=smoothstep(0.0,mix(0.40,0.17,y),f)*(1.0-0.30*smoothstep(0.35,0.95,y))*smoothstep(0.0,0.07,y)")

# The glow that hangs about a fire at night bleached its flames: less of it, and warmer.
r("FIREFX.halo.opacity=0.12+0.75*n;","FIREFX.halo.opacity=0.10+0.36*n;")
r("halo:new THREE.SpriteMaterial({map:tex,color:0xffa850,","halo:new THREE.SpriteMaterial({map:tex,color:0xff8a38,")

# 3. A realm's fire, from the torch to the great beacon: its wood in its basket, ring, pit or bowl.
r("let top=2.6, castleBoxes=null;","let top=2.6, castleBoxes=null, heap=null; const wasHeap=t.pile; t.pile=null;   // (edits175) heap: how big its wood is, where its foot stands, the ground's lean")
r("addMesh(g,G.bowl,st,0,2.45,0,0.35,0.4,0.35); top=2.75;","addMesh(g,torchBasket(),matOf('#37332f'),0,2.42,0,1,1,1); top=2.75; heap=[PILE_K[0],PILE_HK[0],2.424,null];")
cut("    for(let i=0;i<10;i++){ const a=i/10*6.283, x=Math.cos(a)*1.0, z=Math.sin(a)*1.0; addMesh(g,G.orb,","    for(const a of [0.6,2.6,4.6]) bench(","""    for(let i=0;i<14;i++){ const a=i/14*6.283+0.07*Math.sin(i*5.1), d=1.03+0.03*Math.sin(i*3.7), x=Math.cos(a)*d, z=Math.sin(a)*d, k=0.205+0.035*Math.sin(i*2.3+1), h=k*0.82; addMesh(g,fieldStone(i%6),matOf(['#7c7a76','#8d8a84','#726d66','#857c70'][i%4]),x,Math.min(gy(x,z)+0.04,gLo(x,z,k)+h-0.15),z,k*1.12,h,k,i*1.7); }   // (edits122) each on the ground at its place
""")
r("top=0.28; flag(1.9,0,-1.6,3.2,0.8,1);","top=0.28; flag(1.9,0,-1.6,3.2,0.8,1); { let y=gy(0,0); for(let i=0;i<8;i++) y=Math.max(y,(gy(Math.cos(i*0.7854)*0.6,Math.sin(i*0.7854)*0.6)+gy(-Math.cos(i*0.7854)*0.6,-Math.sin(i*0.7854)*0.6))/2); heap=[PILE_K[1],PILE_HK[1],y+0.005,pileLean(gy,0.7)]; }")
r("addMesh(g,G.cyl8,matOf('#3a3632'),0,0.66+up,0,1.1,0.1,1.1);","addMesh(g,G.cyl8,matOf('#3a3632'),0,0.66+up,0,1.25,0.1,1.25); heap=[PILE_K[2],PILE_HK[2],0.712+up,null];")
r("top=cp.top+0.6; t.fireZ=cp.keep.z||0; addMesh(g,G.cyl8,st,0,cp.top+0.2,t.fireZ,1.6,0.8,1.6); addMesh(g,G.bowl,st,0,top-0.2,t.fireZ,2.4,1.4,2.4);","top=cp.top+0.6; t.fireZ=cp.keep.z||0; addMesh(g,G.cyl8,st,0,cp.top+0.2,t.fireZ,1.6,0.8,1.6); addMesh(g,G.bowl,st,0,top-0.2,t.fireZ,2.4,1.4,2.4); addMesh(g,pileRim(),st,0,top+0.12,t.fireZ,1.6,1.6,1.6); heap=[1.63,1.2,top+0.122,null];")
r("addMesh(g,G.bowl,st,0,1.3+up,0,2,1.2,2);","addMesh(g,G.bowl,st,0,1.3+up,0,2,1.2,2); addMesh(g,pileRim(),st,0,1.57+up,0,1.33,1.33,1.33); heap=[PILE_K[3],PILE_HK[3],1.575+up,null];")
r("addMesh(g,G.bowl,st,0,2.75,0,2.6,1.4,2.6);","addMesh(g,G.bowl,st,0,2.75,0,2.6,1.4,2.6); addMesh(g,pileRim(),st,0,3.065,0,1.73,1.73,1.73); heap=[PILE_K[4],PILE_HK[4],3.07,null];")
r("addMesh(g,G.bowl,st,0,12.6,0,3.6,2,3.6);","addMesh(g,G.bowl,st,0,12.6,0,3.6,2,3.6); addMesh(g,pileRim(),st,0,13.05,0,2.4,2.4,2.4); heap=[PILE_K[5],PILE_HK[5],13.055,null];")
r("  bakeGroup(g,new Set([...t.flags,...t.flames]));\n  g.position.set(t.x,t.y,t.z); scene.add(g); t.group=g;","  bakeGroup(g,new Set([...t.flags,...t.flames]));\n  g.position.set(t.x,t.y,t.z); pileSet(t,g,heap[0],heap[1],heap[2],t.fireZ||0,heap[3],wasHeap); scene.add(g); t.group=g;")

# 4. Each frame: the flames flicker about the size their heap gives them; light, sparks and smoke follow the heap.
cut("      const lit=!!s.fac&&s.fuel>0, k=(0.85+Math.sin(t*13+s.x)*0.12+Math.sin(t*7.3)*0.08)*s.flameScale","      const elec=s.powered==='electric'","""      pileStep(s,dt); const lit=!!s.fac&&s.fuel>0, k=(0.92+Math.sin(t*13+s.x)*0.06+Math.sin(t*7.3+s.z)*0.045)*s.pile.g;
""")
r("s.flames[0].scale.set(k,k*1.1,k); s.flames[1].scale.set(0.55*k,0.65*k,0.55*k);","s.flames[0].scale.set(k,k*1.04,k); s.flames[1].scale.set(k,k*0.97,k);")
r("    } else if(s.flames){ const k=0.85+Math.sin(t*13+s.x)*0.12; {","    } else if(s.flames){ if(s.pile) pileStep(s,dt); const k=0.85+Math.sin(t*13+s.x)*0.12; {")
r("const tw=f.type==='tower', tall=tw?f.top+0.6:1.2;","const tw=f.type==='tower', PL=f.pile&&!f.powered?PILE.L[Math.max(1,f.pile.lv)]:null, tall=PL?f.pile.y+f.pile.k*Math.max(1,PL.top*0.8+0.45):tw?f.top+0.6:1.2;")
r("*LOOK.fire*(0.1+0.9*(1-dl)); }\n    else l.intensity=0;","*LOOK.fire*(0.1+0.9*(1-dl))*(PL?PL.l:1); }\n    else l.intensity=0;")
r("s.type==='tower'?Math.sqrt(s.flameScale||1)*1.15:0.85);","(s.type==='tower'?Math.sqrt(s.flameScale||1)*1.15:0.85)*(s.pile?0.35+0.65*PILE.L[s.pile.lv].l:1));")
r("const k=s.type==='tower'?s.flameScale||1:1; return s.firePl={x:_plP.x,y:_plP.y+0.55*k,z:_plP.z,s:((s.id||1)*0.618)%1,h:null,k:Math.min(1.05,0.34+0.11*k),g:1,of:s.flames}; }","const k=s.type==='tower'?s.flameScale||1:1, p=s.pile, pl=p?PILE.L[Math.max(1,p.lv)].s:1; return s.firePl={x:_plP.x,y:_plP.y+(p?s.flames[0].geometry.userData.top*0.62:0.55*k),z:_plP.z,s:((s.id||1)*0.618)%1,h:null,k:Math.min(1.05,0.34+0.11*k)*pl,g:1,of:s.flames}; }")

# 5. The campfire you build: its ring of stones, black inside, round a steady heap of middle size (it is never out: the rules give it no wood to burn down).
cut("  { const e=0.3, gx=(gy(e,0)-gy(-e,0))/(2*e), gz=(gy(0,e)-gy(0,-e))/(2*e), r=Math.atan2(-gx,-gz), t=Math.atan(Math.hypot(gx,gz)); K.P(0,ashBed(0)","// (ash: a low heap with an uneven edge","""  const f1=new THREE.Mesh(G.flame,FLAME.outer), f2=new THREE.Mesh(G.flame,FLAME.inner); f1.renderOrder=1; f2.renderOrder=2; g.add(f1); g.add(f2); s.flames=[f1,f2]; pileSet(s,g,0.6,1,gy(0,0)+0.012,0,pileLean(gy,0.4),null); };
""")
cut("// (ash: a low heap with an uneven edge","\n// the fuel store: a lean-to","")

# 6. What you are asked, in few words, and the logs go on at once.
r("acts.push({key:'E',label:'Add fuel to the '+T.name+' · '+fuelTxt,","acts.push({of:t,key:'E',say:'Add wood',label:'Add wood · '+fuelTxt.replace(' wood',''),")
r("inv.wood-=n; t.fuel+=n; updateClaim(t); renderRes(); floatText('+'+n+' fuel');","inv.wood-=n; t.fuel+=n; if(t.pile) t.pile.nx=0; updateClaim(t); renderRes(); floatText('+'+n+' wood');")

# 7. Made behind the loading card.
r("mesh(pool23); mesh(toonMat({map:tex}));","mesh(pool23); mesh(burnMat); mesh(toonMat({map:tex}));")
r("function prewarm(){ if(window.__noDraw||!running) return; const t0=performance.now();","function prewarm(){ if(window.__noDraw||!running) return; const t0=performance.now(); try{ pilePrep(); }catch(e){ console.error(e); }")

# 8. The hearths of homes, taverns and inns: the wood in them burns as a campfire's does, drawn with the flames for the four you can see.
cut("PSURF=8;\n  for(const [x,z,q,a] of [[-0.27,0.71,0.06,0.4]","  PSURF=0; if(pot){ put(B,CGEO.pot,","\n")
r("put(B,box,hx,y+0.015,fz+0.6,0,1.3,0.03,0.46,'#4a443e'); put(B,CGEO.ball,hx,y+0.015,fz+0.6,0,0.5,0.06,0.19,'#59534c'); ","put(B,box,hx,y+0.015,fz+0.6,0,1.3,0.03,0.46,'#4a443e'); ")
cut("function hearthFires(dt){ const F=HFIRE; if(!F.m) F.m=[0,1,2,3].map(()=>[FLAME.outer,FLAME.inner].map((mt,k)=>{ const m=new THREE.Mesh(G.flame,mt);","// ---- the chest you open at home ----","")
r("const HFIRE={h:[],m:null,t:0,S:0.62};","const HFIRE={h:[],m:null,t:0};")

# 9. An outlaws' camp had a flat drum where its fire should be.
r("  P.push({g:new THREE.CylinderGeometry(0.9,1,0.3,7),m:new THREE.Matrix4().setPosition(0,0.15,0),c:'#5a524a'});\n  const mesh=new THREE.Mesh(merge(P),vcMat);","  const lay=campFire(P,j.to.x,y,j.to.z), mesh=new THREE.Mesh(merge(P),vcMat); lay(mesh);")
r("  // (v123) after dark the street lamps nearest you light the ground as well, with whatever lights the fires leave free\n","  campFires(t,dt,fires);   // (edits175)\n  // (v123) after dark the street lamps nearest you light the ground as well, with whatever lights the fires leave free\n")
r("for(const st of structs){ const p=st.plume||firePlume(st);","for(const Q of [structs,CAMPS]) for(const st of Q){ const p=st.plume||firePlume(st);")

# 10. No grass among the stones of a campfire: its ring is 1.25 m out.
r("const FIRE_PAVE=[0,0.7,1.75,8.2,8.6,11.1];","const FIRE_PAVE=[0,1.3,1.75,8.2,8.6,11.1];")

# 11. The War Room's hearth: the same wood, a little larger.
cut("    for(const a of [-0.25,0.25]){ b.put(CGEO.log,-xi+0.3,0.26,0,0.07,0.07,0.75,a,'#3a2a1e');","    b.col(-xi+0.3,0,0.32,0.9);","")
r("{ const f=new THREE.Mesh(G.flame,FLAME.outer); f.position.set(-xi+0.3,0.62,0); g.add(f); s.flames=[f]; }","s.flames=woodFlames(g,hearthWood(),1.15,5,-xi+0.3,0.201,0,Math.PI/2);")
# ... and the bowl of coals that keeps a dragon's roost warm.
r("const f=new THREE.Mesh(G.flame,FLAME.outer); f.position.set(5.2,1.75,-3.4); f.scale.set(1.3,1.5,1.3); g.add(f); s.flames=[f];","s.flames=woodFlames(g,pileGeo(0.6,3,true),0.6,3,5.2,1.58,-3.4);")
