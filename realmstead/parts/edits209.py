# (edits209) People who know you by face (docs/community.md, slice 6; the owner, 27 December: "A vibrant and almost real sense of
# community"). Each of a town's people keeps how they think of you, by what you did with them; known.js has it all, and here is where
# the rest of the game tells it and asks it.
r("// ---- (edits144) shops of your own (the owner, 26 December:",rd('known.js')+"// ---- (edits144) shops of your own (the owner, 26 December:")
# what adds to it and what takes from it: bought at a counter, paid work they saw, a theft they saw, a blow, a death in their home
r("  if(b){ const C=PEOPLE.clips.Interact; b.kact=","  knTrade(b);\n  if(b){ const C=PEOPLE.clips.Interact; b.kact=")
r("floatText('Shift done · +'+sh.pay+' 🪙'); renderRes(); }","floatText('Shift done · +'+sh.pay+' 🪙'); renderRes(); knSaw(); }")
r("renown(25); give('coins',j.reward);","renown(25); give('coins',j.reward); knSaw();")
r("  if(F.outlaw||F.fallen) return; HEAT.fac=F.id; HEAT.c=c;","  if(F.outlaw||F.fallen) return; for(const m of W) knGive(m,-2); HEAT.fac=F.id; HEAT.c=c;")
r("  if(m.dead) return;\n  if(byPlayer===false&&dmg>0&&m.kind==='villager'","  if(m.dead) return;\n  if(byPlayer===true&&dmg>0&&m.kind==='citizen') knGive(m,-4);\n  if(byPlayer===false&&dmg>0&&m.kind==='villager'")
r("  if(m.dead) return; if(m.kp) KPR.gone.set(m.kp.k,time+3);","  if(m.dead) return; if(byPlayer===true&&m.kind==='citizen') knDead(m); if(m.kp) KPR.gone.set(m.kp.k,time+3);")
# what they do: eyes, a hand, two steps, a shoulder, a little way beside you
r("if(player.alive&&d<6&&d>0.6&&!m.enemy&&!(m.atk>0)&&!F.work){","if(player.alive&&d<6&&d>0.6&&!m.enemy&&!(m.atk>0)&&!F.work&&knEye(m,d)){")
r("function greetTick(dt){\n","function greetTick(dt){\n  knTick(dt);\n")
r("  const day=Math.floor(time), near=[];\n  for(const m of mobs){ if(!m.ppl||m.greetD===day||m.greet) continue;","  const day=knToday(), near=[]; if(knNext(day)) return;\n  for(const m of mobs){ if(!m.ppl||m.greetD===day||m.greet||m.wb) continue;")
r("function greetHold(m){\n","function greetHold(m,dt){\n")
r("  if(!GRK[m.greet.k].stop) return false;\n","  if(!GRK[m.greet.k].stop) return false; if(m.greet.k==='shun') return knShun(m,dt); if(m.greet.k==='meet') return knMeet(m,dt);\n")
r("if(m.greet&&greetHold(m)) ; else if(","if(m.greet&&greetHold(m,mdt)) ; else if(m.wb&&knWalk(m,mdt)) ; else if(")
r("'Head','upperarm_l','upperarm_r'], _grA=","'Head','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r'], _grA=")
r("if(e<0.002||!K.n) return;\n","if((e<0.002||!K.n)&&!K.arm) return;\n")
r("_grA.set(Math.cos(r),0,-Math.sin(r)); if(!M.bq) M.bq=GR_BONE.map(()=>new THREE.Quaternion());\n  GR_BONE.forEach((n,i)=>{ const b=M.bones[M.B.idx[n]]; M.bq[i].copy(b.quaternion); b.parent","_grA.set(Math.cos(r),0,-Math.sin(r)); knKeep(M);\n  GR_BONE.forEach((n,i)=>{ if(i>6) return; const b=M.bones[M.B.idx[n]]; b.parent")
r(".multiply(_pplQ2).multiply(_pplQ1)); });\n  M.bent=1; }",".multiply(_pplQ2).multiply(_pplQ1)); });\n  if(K.arm) knArm(M,r,g.a,knUp(g.t,g.T),g.t); }")
r("function greetRise(M){ M.bent=0;","function greetRise(M){ M.bent=0; if(M.fs){ knFing(M.B,M.fs).forEach((f,i)=>M.bones[f[0]].quaternion.copy(M.fq[i])); M.fs=''; }")
# a full figure for whoever greets you or has something against you, though others stand a little nearer
r("near.push([d,m]); }\n  near.sort((a,b)=>a[0]-b[0]); const want=new Set(","near.push([d-knPull(m,d),m]); }\n  near.sort((a,b)=>a[0]-b[0]); const want=new Set(")
# you greet first: the action, your own hand from behind and out of your own eyes
r("  AIM.th='bed'; bedActs(acts);   // (edits178)\n","  AIM.th='bed'; bedActs(acts);   // (edits178)\n  knActs(acts);\n")
r("    animRig(R,player.walk,player.moving&&","    if(R.model&&R.model.bent) greetRise(R.model);\n    animRig(R,player.walk,player.moving&&")
r("(keys.ShiftLeft||keys.ShiftRight)&&player.moving);\n    const tool=curTool();","(keys.ShiftLeft||keys.ShiftRight)&&player.moving); knMine(R);\n    const tool=curTool();")
r("  if(P.swing>H.sw+0.05&&!busy){","  if(P.hi>0&&!H.hiT&&!busy){ H.t=0; H.kind='hi'; H.left=true; } H.hiT=P.hi>0;\n  if(P.swing>H.sw+0.05&&!busy){")
r("  const K=H.kind==='open'?H.reach||","  const K=H.kind==='hi'?H.wave||(H.wave=HAND_HI.map(a=>a.length>1?Object.assign(handAt(a,1),{t:a[0]}):{t:a[0]})):H.kind==='open'?H.reach||")
r("L.grip=false; if(H.kind==='open'){","L.grip=false; if(H.kind==='open'||H.kind==='hi'){")
r("L.open=0.7*(1-smooth(0.1,0.24,H.t)); }","L.open=H.kind==='hi'?1:0.7*(1-smooth(0.1,0.24,H.t)); }")
# the name you know them by, and the call
r("m.kind==='citizen'?JOB_NAME[m.job]+' of '+(","m.kind==='citizen'?knLabel(m)||JOB_NAME[m.job]+' of '+(")
r("    case 'whinny':","    case 'hail': { const f=KNW.v; for(const [a,b,t,d] of [[1,1.07,0,0.16],[1.28,1.1,0.18,0.32]]){ sFilt('sawtooth',f*a,f*b,d,0.036*v,'bandpass',540,2.2,t,[5,3]); sFilt('sawtooth',f*a,f*b,d,0.017*v,'bandpass',1450,4,t,[5,3]); } break; }   // (edits209) a call to a friend across the street\n    case 'whinny':")
# a town's square was put up in the one frame you came within 260 m of it (8 to 17 ms: where the stands may be, what holds you there, the
# drawing): now a part each half second while you are still outside, all at once only when you stand there already
r("  for(const c of CITIES) if((!c.townMesh||c._sqh!==c.cols)&&Math.abs(c.x-player.x)+Math.abs(c.z-player.z)<c.R+260) buildTownProps(c);",
  "  let sq=null; for(const c of CITIES){ if(c.townMesh&&c._sqh===c.cols) continue; const d=Math.abs(c.x-player.x)+Math.abs(c.z-player.z); if(d<c.R+40) buildTownProps(c); else if(d<c.R+260&&!sq) sq=c; }\n  if(sq){ if(!sq.townSpots) townSpots(sq); else if(sq._sqh!==sq.cols) squareHold(sq); else buildTownProps(sq); }")
