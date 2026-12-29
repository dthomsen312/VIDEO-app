# (edits198) someone behind every counter, the same people every day, and people who stop and talk
# (docs/community.md, slices 1 to 3; the owner, 27 December: "A vibrant and almost real sense of community")
r("function clearCities(){\n  for(const c of CITIES) townBare(c);\n",rd('folk.js')+"function clearCities(){\n  KPR.gone.clear(); KPR.G.length=0; KPR.px=undefined;\n  for(const c of CITIES) townBare(c);\n")
# who someone is comes from their town and their place in its list
r("const m=makeCitizen(c,J[i%J.length],fac,p.x,p.z,home);\n","const m=folkAs(folkSeed(c,i),()=>makeCitizen(c,J[i%J.length],fac,p.x,p.z,home));\n")
r("gp=Q.G[Q.g++], m=makeCitizen(c,'guard',fac,gp.x,gp.z,null);","gp=Q.G[Q.g++], m=folkAs(folkSeed(c,1000+Q.g),()=>makeCitizen(c,'guard',fac,gp.x,gp.z,null));")
r("c.folk.push(drillMade27(c,fac,Q.D[Q.d++],homes,night));","{ const st=Q.D[Q.d++]; c.folk.push(folkAs(folkSeed(c,2000+Q.d),()=>drillMade27(c,fac,st,homes,night))); }")
r("const m=makeCitizen(c,'keeper',fac,h.x,h.z,null); c.folk.push(m); keeperAI(m);","const m=folkAs(folkSeed(c,3000),()=>makeCitizen(c,'keeper',fac,h.x,h.z,null)); c.folk.push(m); keeperAI(m);")
r("const f=facById[fac], P=a=>a[(Math.random()*a.length)|0], cg=citizenGeo(), S=styleOf(fac);","const f=facById[fac], P=a=>a[(dice()*a.length)|0], cg=citizenGeo(), S=styleOf(fac);")
r("const o=Object.assign(folkLook(fac),{skin:P(SKIN),hair:P(HAIR)});","const o=Object.assign(folkLook(fac,dice),{skin:P(SKIN),hair:P(HAIR)});")
r("  const r=Math.random, key=kind==='soldier'||job==='guard'?","  const r=dice, key=kind==='soldier'||job==='guard'?")
# what they wear
r("  if(job==='keeper') put('spine',cg.apron,'#8f8571',MX(0,0,0,1));\n","  if(job==='keeper') put('spine',cg.apron,'#8f8571',MX(0,0,0,1));\n  if(job[1]==='_'&&KEEPS[job.slice(2)][1]) put('spine',cg.apron,KEEPS[job.slice(2)][1],MX(0,0,0,1));\n")
r("if(j==='merchant') return dye(S.a,0.5);","if(j==='merchant'||KEEP_FINE.has(j)) return dye(S.a,0.5);")
# what they do
r("moveMob(m,m.x+Math.sin(a)*5,m.z+Math.cos(a)*5,4.6,dt); m.path=null; return; }\n  if(m.city.inn){","moveMob(m,m.x+Math.sin(a)*5,m.z+Math.cos(a)*5,4.6,dt); m.path=null; return; }\n  if(m.tk&&talkAI(m,dt)) return; if(m.kp){ ctrAI(m,dt); return; }\n  if(m.city.inn){")
r("  if(APPEAR.folk.size) folkStep();","  if(APPEAR.folk.size) folkStep(); ctrTick(dt); talkTick(dt);")
r("F.work=m.working?(j==='farm'?'Farm_Harvest':j==='lumber'||j==='mine'?'TreeChopping_Loop':null):null;","F.work=m.working?(j==='farm'?'Farm_Harvest':j==='lumber'||j==='mine'?'TreeChopping_Loop':null):ctrClip(m);")
r("  if(m.tact&&!m.moving&&!work) o.c=TY.CLIP[m.tact];   // (edits185)\n","  if(m.tact&&!m.moving&&!work) o.c=TY.CLIP[m.tact];   // (edits185)\n  if(m.kact&&!m.moving){ const k=ctrClip(m); if(k) o.c=k; }\n")
r("  const guard=m.kind==='soldier'||m.kind==='king', my=m.pose?","  if(m.ks&&m.ks.b&&Math.abs(angW23((m.faceS===undefined?m.face:m.faceS)-m.kp.face))>1.2) return false;\n  const guard=m.kind==='soldier'||m.kind==='king', my=m.pose?")
r("function shopTrade(t){\n  for(const k in t.give) if((inv[k]||0)<t.give[k]){","function shopTrade(t){\n  if(hasCost(t.give)) ctrServe();\n  for(const k in t.give) if((inv[k]||0)<t.give[k]){")
r("  if(m.dead) return;\n  workerFell(m);","  if(m.dead) return; if(m.kp) KPR.gone.set(m.kp.k,time+3);   // (their counter stands empty for three days)\n  workerFell(m);")
# (a stall's own box would stand between its trader and the one before it)
r("  return sightClear(m.x,my,m.z,player.x,player.y+1.2,player.z); }","  return m.kp&&Math.hypot(player.x-m.kp.cx,player.z-m.kp.cz)<2.6||sightClear(m.x,my,m.z,player.x,player.y+1.2,player.z); }")
# a smith at work is heard down the street
r("m.workT=m.st27?drillGap27(m):rand(0.9,1.7); m.swing=1; } }","m.workT=m.st27?drillGap27(m):rand(0.9,1.7); m.swing=1; if(m.job==='smith') sfxAt('anvil',m.x,m.z,0.5); } }")
r("    case 'clash':","    case 'anvil': sTone('sine',2380*r,2340,0.55,0.05*v); sTone('sine',3720*r,3690,0.3,0.025*v); sTone('square',1190*r,1150,0.04,0.05*v); sNoise('highpass',4200,0.03,0.08*v); break;\n    case 'clash':")
