# edits233 (walls2): the walls a player sets down, a palisade and a wall of rubble, each piece made for its place (parts/walls2.js)
r("function pushOut(", rd('walls2.js')+"\nfunction pushOut(")
# (their shapes stand in the square's mesh; the thing itself keeps an empty group at its place)
cut("  else if(s.type==='wall'){ addMesh(g,G.box,plankMat,0,1.05,0,2,2.1,0.4);", "  else if(s.type==='ruin'){ const h=s.h||1.6;", "  else if(s.type==='wall'||s.type==='stonewall'){}\n")
r("  if(s.type==='wall'||s.type==='stonewall'||s.type==='ruin'){ const half=", "  if(s.type==='wall'||s.type==='stonewall') return swlBoxes(s);\n  if(s.type==='ruin'){ const half=")
# the rubble's picture at its true size, laid flat on the wall whatever way a stone in it is turned
r("{ if(vSurf<1.44){ L=9.0; sc=0.95; keep=0.35; bump=1.2; }", "{ if(vSurf<1.44){ L=9.0; sc=vSurf<1.39?0.55:0.95; keep=0.35; bump=1.2; }")
r("float an=floor(atan(g.z,g.x)/0.0490874+0.5)*0.0490874; T=vec3(-sin(an),0.0,cos(an)); B=cross(g,T);", "bool sq=vSurf>1.36&&vSurf<1.39; float qa=sq?1.5707963:0.0490874, an=floor(atan(g.z,g.x)/qa+0.5)*qa; T=vec3(-sin(an),0.0,cos(an)); B=cross(g,T);")
r("B=normalize(B); float by=max(B.y,0.2); uv=vec2(dot(vClayP.xz,T.xz),vClayP.y/by);", "B=normalize(B); float by=sq?1.0:max(B.y,0.2); uv=vec2(dot(vClayP.xz,T.xz),vClayP.y/by);")
# what shows before one is set down: its outline, not a box
r("new THREE.BoxGeometry(2,2.1,0.4)", "swlGhost(false,1.05)")
r("new THREE.BoxGeometry(2,2.3,0.7)", "swlGhost(true,1.15)")
# ---- what the wall round a player's land is made of: timber, stone, or stone bound with iron, fire by fire ----
# (each stretch, tower, gateway and step drawn among the many of its make; what is near made for its place: swrBuild, swrNear)
r("if(big){ w.tall=true; ring.set(i,w); }", "if(big){ w.tall=true; w.of=t.t; ring.set(i,w); }")
cut("  yield* tint(yield* mk(tallGeo(),tallMat,tall,", "  { const sm=yield* mk(markGeo,wallMat,stones,", "")
cut("  const sm=yield* mk(SG[0],wallMat,SL.steps,", "  const rm=yield* mk(SG[1],wallMat,SL.timbers,", "  yield* swrBuild([tall,pillars,arcs,SL.steps],steps,flags);\n")
r("const tiles=[...T.values()], M0=new Float32Array(n*16),", "const sw=m.userData.sw; if(sw) sw.at=new Int32Array(n), sw.wh=new Int32Array(n), sw.tl=new Int32Array(n); let tn=-1; const tiles=[...T.values()], M0=new Float32Array(n*16),")
r("for(const t of tiles){ t.a=p; for(const i of t.ix){", "for(const t of tiles){ t.a=p; tn++; for(const i of t.ix){ if(sw){ sw.at[i]=p; sw.wh[p]=i; sw.tl[i]=tn; }")
# the work at it, and the men
r("  trodTick(dt);\n", "  trodTick(dt); swrStep(dt);\n")
r("if(m.bld!==undefined&&rseAI(m,dt)) return;", "if(m.bld!==undefined&&(m.swf?swrMan(m,dt):rseAI(m,dt))) return;")
# a fire that becomes a Town Square is walled in timber first
r("if(!t.fac||!(rulesFac(t.fac)||friend)||t.tier<3) return;", "if(!t.fac||!(rulesFac(t.fac)||friend)||t.tier<3) return; swrFirst(t);")
# chosen on the Town page; a friend asks the host
r("  for(const [name,ids] of WSEC[wheelTab]){ let head=false", "  if(wheelTab==='town') swrCards(out);\n  for(const [name,ids] of WSEC[wheelTab]){ let head=false")
r("const id=b.dataset.w; if(!id) return;", "if(b.dataset.wall){ swrPress(+b.dataset.wall); renderWheel(); return; } const id=b.dataset.w; if(!id) return;")
r("case 'upg': { const t=S(d.id);", "case 'wall': { const t=S(d.id); if(t&&t.type==='tower'&&t.fac===fac&&mine) swrOrder(t,d.m|0); return; }\n    case 'upg': { const t=S(d.id);")
# saved, and sent to friends
r("isCapital:!!s.isCapital,", "isCapital:!!s.isCapital,wmk:s.wmk,wnx:s.wnx,wsec:s.wnx?Math.round(s.wsec||0):undefined,")
r("ruinName:s.ruinName||undefined,open:s.open?1:undefined});", "ruinName:s.ruinName||undefined,open:s.open?1:undefined},swrClean(s));")
r("function structSig(s){ return (", "function structSig(s){ return (s.wmk?'w'+s.wmk+(s.wnx||'')+'|':'')+(")
r("isCapital:s.isCapital?1:0,", "isCapital:s.isCapital?1:0,wmk:s.wmk,wnx:s.wnx,wsec:s.wnx?Math.round(s.wsec||0):undefined,")
r("{open:d.open?1:undefined,tier:d.tier,", "{...swrClean(d),open:d.open?1:undefined,tier:d.tier,")
r("let rebuild=false; if(!!d.open!==!!s.open)", "swrTold(s,d); let rebuild=false; if(!!d.open!==!!s.open)")
# what it is worth in a siege: a gate and a stretch bear more or fewer blows, a dragon's fire eats timber, and a ring round open land counts
r("g.hp=(g.hp===undefined?420:g.hp)-dmg;", "g.hp=(g.hp===undefined?420:g.hp)-dmg/swrHold(c.t);")
r("s.hp=(s.hp===undefined?300:s.hp)-dmg;", "s.hp=(s.hp===undefined?300:s.hp)-dmg/swrHold(c.t);")
r("damageGate(c,gi,9,player.fac)", "damageGate(c,gi,swrMk(c.t)===1?18:9,player.fac)")
r("T.isCapital&&T.city?siegeWalls(wallFactor(T.city),a):1", "swrWalls(T,a)")
r("T.isCapital&&T.city?siegeWalls(wallFactor(T.city),E):1", "swrWalls(T,E)")
# the towers of the ring: an open top with a tooth at each corner, no point (the owner, 28 December: "I don't really love the triangle peaks ... you need to get rid of them")
r("C.box(-q,q,y,y+0.3,-q,q,'');", "C.box(-q,q,y,y+0.24,-q,q,''); for(const a of [-1,1]) for(const b of [-1,1]){ const [m,h,t]=SWR_TQ; W.box(a*m-h,a*m+h,y+0.24,T+t,b*m-h,b*m+h,'b'); }")
cut("  for(const [ax,az,bx,bz,n] of [[-o,o,o,o,[0,0.68,0.73]],", "  return PILLG=merge([{g:flatGeo(W.geo('pw'))", "")
# a friend's page asks the host for a piece of wall once: until the host's word comes (a second at most) nothing stands there on its own page yet
r("if(net.guest()){ net.req(Object.assign({op:'build'},d)); if(setWay(id))","if(net.guest()){ net.req(Object.assign({op:'build'},d)); if(id==='wall'||id==='stonewall') player.wsent=(player.wsent||[]).filter(w=>performance.now()-w.t<3000).concat({x:p.x,z:p.z,t:performance.now()}); if(setWay(id))")
r("  if(ok&&isWork){","  if(ok&&player.wsent&&(id==='wall'||id==='stonewall')&&player.wsent.some(w=>performance.now()-w.t<3000&&Math.hypot(w.x-x,w.z-z)<1.2)){ ok=false; why='Something is in the way'; }\n  if(ok&&isWork){")
