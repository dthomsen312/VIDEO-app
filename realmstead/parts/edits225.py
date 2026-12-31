# edits225: the land round a player's own Town Square stays open (parts/ownland.js): no town grows there, it reaches ninety metres and more, and what stood on the grown
# town's square is bought and set down
OL=rd('ownland.js')
r("// ================= title & boot =================",OL+"// ================= title & boot =================")
# 1. a fire raised to a Town Square: its land opens, no town
r("  if(t.city){ growCity(t.city); return; }\n  for(const kind of ['town','village']){","  if(t.city){ growCity(t.city); return; }\n  if(t.open||owlOn()){ owlOpen(t,friend); return; }   // (edits225)\n  for(const kind of ['town','village']){")
r("  if(!t.fac||t.fuel<=0) return 0;\n  const T=TIERS[t.tier], f=t.fuel/T.cap;","  if(!t.fac||t.fuel<=0) return 0;\n  if(t.open&&!t.city) return owlR(t);   // (edits225)\n  const T=TIERS[t.tier], f=t.fuel/T.cap;")
r("  t.fac=fid; t.reserve=0; t.hp=t.maxHp*0.4; t.fuel=Math.max(t.fuel,TIERS[t.tier].cap*0.3); buildTowerMesh(t); updateClaim(t,true);\n","  t.fac=fid; t.reserve=0; t.hp=t.maxHp*0.4; t.fuel=Math.max(t.fuel,TIERS[t.tier].cap*0.3); owlMark(t); buildTowerMesh(t); updateClaim(t,true);\n")
r("  for(const t of towers) if(t.fac===O.id){ t.fac=N.id; t.isCapital=false; buildTowerMesh(t); updateClaim(t,true); }","  for(const t of towers) if(t.fac===O.id){ t.fac=N.id; t.isCapital=false; owlMark(t); buildTowerMesh(t); updateClaim(t,true); }")
# saved, loaded, told
r("rn:s.rn,pk:s.pk,hutN:s.hutN})),","rn:s.rn,pk:s.pk,hutN:s.hutN,open:s.open})),")
r("    if(s.type==='tower') Object.assign(o,{tier:s.tier,fuel:s.fuel,isCapital:s.isCapital,ruinName:s.ruinName||undefined});","    if(s.type==='tower') Object.assign(o,{tier:s.tier,fuel:s.fuel,isCapital:s.isCapital,ruinName:s.ruinName||undefined,open:s.open?1:undefined});")
r("  for(const c of CITIES) absorbStructs(c);   // (v114) a world saved","  for(const t of towers) owlMark(t);   // (edits225)\n  for(const c of CITIES) absorbStructs(c);   // (v114) a world saved")
r("+','+Math.round((s.rr||0)*2):''); }\nfunction structUpd(s){ return {","+','+Math.round((s.rr||0)*2):'')+(s.open?'|o':''); }\nfunction structUpd(s){ return {open:s.open,")
r("  if(d.type==='tower') Object.assign(o,{tier:d.tier,fuel:d.fuel,isCapital:!!d.isCapital,","  if(d.type==='tower') Object.assign(o,{open:d.open?1:undefined,tier:d.tier,fuel:d.fuel,isCapital:!!d.isCapital,")
r("  if(s.type==='tower'){\n    let rebuild=false;\n","  if(s.type==='tower'){\n    let rebuild=false; if(!!d.open!==!!s.open){ s.open=d.open?1:undefined; rebuild=true; wallsFor=-1; OWNT.v=-1; }   // (edits225)\n")
# 2. its square
r("    for(let i=0;i<4;i++){ const a=i*1.571+0.4; lampPost(Math.cos(a)*6.4,Math.sin(a)*6.4); bench(Math.cos(a+0.6)*4.4,Math.sin(a+0.6)*4.4,-(a+0.6)+Math.PI/2); }\n","    for(let i=0;i<4;i++){ const a=i*1.571+0.4; lampPost(Math.cos(a)*6.4,Math.sin(a)*6.4); }\n    owlSquare(t,g,gy,gLo,gHi,4.993,4.4);   // (edits225)\n")
cut("    { const wx=4.6, wz=-1.6, w0=gy(wx,wz), wl=gLo(wx,wz,1.04)-0.1;","    top=1.55+up; for(const a of [0.4+0.785,0.4+2.356,0.4+3.93,0.4+5.5])","")
r("if(!castleBoxes){ t.floors=null; t.ramps=null; t.rooms=null; t.stations=null; }\n}","if(!castleBoxes){ t.floors=null; t.ramps=null; t.rooms=null; t.stations=null; }\n  owlMade(t);   // (edits225)\n}")
r("if(running&&!BM.open) for(const c of CITIES) if(c.mesh&&!c.bare) for(const w of [c.well,c.bwell]){ if(!w||n>=W.cap||","if(running&&!BM.open) for(const w of owlWells()){ if(!w||n>=W.cap||")
r("P.alive===false||!CITIES.length) return null; const c=cityOf(P.x,P.z,4), by=w=>w&&Math.hypot(P.x-w.x,P.z-w.z)<2.25&&Math.abs(P.y-w.y)<1.3; return c?by(c.well)?c.well:by(c.bwell)?c.bwell:null:null; };",
  "P.alive===false) return null; const c=CITIES.length?cityOf(P.x,P.z,4):null, by=w=>w&&Math.hypot(P.x-w.x,P.z-w.z)<2.25&&Math.abs(P.y-w.y)<1.3; return (c?by(c.well)?c.well:by(c.bwell)?c.bwell:null:null)||owlWell(by); };")
r("  else if(t.tier===4){\n    // a city centre: a stepped stone dais","  else if(t.open&&!t.city&&t.tier>=4){ const q=owlFire(t,g,gy,gLo,gHi,lampPost,flag,pave,pave2); top=q.top; heap=q.heap; addMesh(g,pileRim(),st,0,q.top,0,q.rim,q.rim,q.rim); }   // (edits225)\n  else if(t.tier===4){\n    // a city centre: a stepped stone dais")
r("mdwRedo(t.x,t.z,FIRE_PAVE[Math.min(t.tier|0,5)]+0.6);","mdwRedo(t.x,t.z,owlPave(t)+0.6);")
r("for(const t of towers){ const r=FIRE_PAVE[Math.min(t.tier|0,5)]; if(!r) continue;","for(const t of towers){ const r=owlPave(t); if(!r) continue;")
r("  clearArea(t.x,t.z,TOWER_CLEAR[tier]);\n  towerSoon(t);","  clearArea(t.x,t.z,t.open&&!t.city&&tier>=4?OWP+0.6:TOWER_CLEAR[tier]);\n  towerSoon(t);")
r("s.maxHp=TIERS[d.tier].hp; clearArea(s.x,s.z,TOWER_CLEAR[d.tier]); rebuild=true;","s.maxHp=TIERS[d.tier].hp; clearArea(s.x,s.z,s.open&&!s.city&&d.tier>=4?OWP+0.6:TOWER_CLEAR[d.tier]); rebuild=true;")
# (room for the great square is kept from the Hearth on)
r("const k=TOWER_CLEAR[Math.min(s.tier,TOWER_CLEAR.length-1)]+0.6; if(rectsMeet(","const k=s.tier>=2&&!s.city&&(s.open||owlOn())&&s.fac&&humanRealm(facById[s.fac])?13:TOWER_CLEAR[Math.min(s.tier,TOWER_CLEAR.length-1)]+0.6; if(rectsMeet(")
# 3. how far a fire's ground reaches
r("const R=c?c.R:TIERS[T.tier].radius; let n=0;","const R=c?c.R:owlReach(T); let n=0;")
r("(SETD[rseOf(s.type)]?NEIGHBOURHOOD:TIERS[t.tier].radius)","(SETD[rseOf(s.type)]?NEIGHBOURHOOD:owlReach(t))")
r("const reach=ASL_NEAR+(t.city?t.city.R:TIERS[t.tier].radius);","const reach=ASL_NEAR+(t.city?t.city.R:owlReach(t));")
r("d=TIERS[b.tier].radius+rand(8,16);","d=owlReach(b)+rand(8,16);")
r("<K.R+cityK('town').R+20)) continue;","<K.R+Math.max(cityK('town').R+20,(o.r||0)+8))) continue;")
r("const fireV=(a,b)=>a.radius+' → '+b.radius;","const fireV=t=>owlNext(t).join(' → ');")
r("v:fireV(TIERS[t.tier],N),s:'steps of land'","v:fireV(t),s:'steps of land'")
r("unlock:'Houses draw villagers to your land'","unlock:'Room to build a town of your own'")
r("<td>${T.radius} steps</td>","<td>${owlOn()?Math.max(T.radius,OWL_R[Math.min(TIERS.indexOf(T),8)]||0):T.radius} steps</td>")
# 4. your own towns: every open fire is one, with the stands set down round it
r("for(const s of structs){ const h=SETD[s.type]&&s.mini&&s.mini.houses[0]; if(!h) continue; let t=null, bd=1e9; for(const f of towers){",
  "const at=(t,s)=>{ const id=t?t.id:0; let c=M.get(id); if(!c){ const o=old.get(id); c=o&&o.t===t?o:setTownNew(t||{fac:s.fac,x:s.x,z:s.z,tier:2}); c.was=c.houses; c.set=[]; c.pub=[]; M.set(id,c); T.L.push(c); } return c; };   // (edits225: pub, its stands)\n  for(const t of towers) if(t.open&&t.fac&&humanRealm(facById[t.fac])) at(t);\n  for(const s of structs){ const h=SETD[s.type]&&s.mini&&s.mini.houses[0]; if(!h&&!owlPub(s)) continue; let t=null, bd=1e9; for(const f of towers){")
r("    const id=t?t.id:0; let c=M.get(id); if(!c){ const o=old.get(id); c=o&&o.t===t?o:setTownNew(t||{fac:s.fac,x:s.x,z:s.z,tier:2}); c.was=c.houses; c.set=[]; M.set(id,c); T.L.push(c); } c.set.push(s); }",
  "    const c=at(t,s); (h?c.set:c.pub).push(s); }")
r("{ c.houses=H; c.stations=null; c._tavH=undefined; } c.was=null; c.R=0;","{ c.houses=H; c.stations=null; c._tavH=undefined; } c.was=null; c.R=c.t.open&&!c.t.city?c.t.r||0:0;\n    { const Q=c.pub.sort((a,b)=>a.id-b.id).flatMap(s=>s.spots||[]); if(Q.length!==c.townSpots.length||Q.some((q,i)=>q!==c.townSpots[i])){ c.townSpots=Q; c.stations=null; } for(const q of Q) c.R=Math.max(c.R,Math.hypot(q.x-c.x,q.z-c.z)+8); }")
r("  get folkFac(){ return t.fac; }, get kind(){ return t.city?t.city.kind:t.tier>=5?'city':t.tier>=4?'town':'village'; },","  get folkFac(){ return t.fac; }, get builtFac(){ return t.fac; }, get kind(){ return t.city?t.city.kind:t.open?cityKindFor(t.tier)||'village':t.tier>=5?'city':t.tier>=4?'town':'village'; },")
r("for(const c of OWNT.L) if(c.set.includes(s)) return c; return null; }","for(const c of OWNT.L) if(c.set.includes(s)||c.pub.includes(s)) return c; return null; }")
r("const cityIdx=c=>CITIES.indexOf(c);","const cityIdx=c=>c.own?-2-(c.t.id|0):CITIES.indexOf(c);   // (edits225: cityBy)")
r("const C=CITIES[j.city]; if(C) j.to={x:C.anchor.x,z:C.anchor.z};","const C=cityBy(j.city); if(C) j.to={x:C.anchor.x,z:C.anchor.z};")
r("  const c=CITIES[j.city], F=c&&facById[c.builtFac];","  const c=cityBy(j.city), F=c&&facById[c.builtFac];")
r("if(j.kind==='lost'&&j.got){ const C=CITIES[j.city];","if(j.kind==='lost'&&j.got){ const C=cityBy(j.city);")
r("const r=JR(j), C=CITIES[j.city], D=CITIES[j.dest];","const r=JR(j), C=cityBy(j.city), D=cityBy(j.dest);")
r("const T=structById.get(j.keep), r=JR(j), C=CITIES[j.city];","const T=structById.get(j.keep), r=JR(j), C=cityBy(j.city);")
r("held.rescued=true; const C=CITIES[J.city];","held.rescued=true; const C=cityBy(J.city);")
r("else if(d.coach!==undefined) coachTo(CITIES[+d.coach]);","else if(d.coach!==undefined) coachTo(cityBy(+d.coach));")
r("  const known=S.visited.map(i=>CITIES[i]).filter(o=>o&&o!==c), D=o=>","  const known=S.visited.map(i=>CITIES[i]).filter(o=>o&&o!==c).concat(owlHave('coach',c)), D=o=>")
r("  const S=jobsState(), seen=S.visited.map(i=>CITIES[i]).filter(o=>o&&o!==c), coins=","  const S=jobsState(), seen=S.visited.map(i=>CITIES[i]).filter(o=>o&&o!==c).concat(owlHave('market',c)), coins=")
# 5. the stands: placed as shops are, at once; what stands before them stays clear
r("const setWay=id=>!!SETD[id]||!AIM.near&&SETF.has(id);","const setWay=id=>!!SETD[id]||!!OWK[id]||!AIM.near&&SETF.has(id);")
r("tier=D?D.tier:id==='hut'?3:0, front=","tier=D?D.tier:id==='hut'||OWK[id]?3:0, front=")
r("  else if(hi-lo>2.4||Math.max(hi-mid,mid-lo)>1.7) return 'Too steep to build here';","  else if(OWK[id]?hi-lo>0.75:hi-lo>2.4||Math.max(hi-mid,mid-lo)>1.7) return OWK[id]?'Needs level ground':'Too steep to build here';")
r("  { const w=signBars(id,x,z,ry,R); if(w) return w; }","  { const w=signBars(id,x,z,ry,R)||owlBars(id,x,z,ry,R); if(w) return w; }")
r("const SET_DOOR=new Set([...SET_ROW,'market','barracks','warroom']);","const SET_DOOR=new Set([...SET_ROW,'market','barracks','warroom','t_board','t_coach','t_guild']);")
r("face:(id==='hut'||id==='hitch'||SETD[id])&&d.face!==undefined?+d.face:undefined","face:(id==='hut'||id==='hitch'||SETD[id]||OWK[id])&&d.face!==undefined?+d.face:undefined")
r("  if(SETD[it.id]) return townLock(it);","  if(SETD[it.id]||OWK[it.id]) return townLock(it);")
r("const aimSpot=(st,f)=>{ const s=","const aimSpot=(st,f)=>{ if(st.spot) return f(st.spot); const s=")
r("const stkStand=stn=>{ const s=stn.city&&!stn.in&&","const stkStand=stn=>{ const s=stn.city&&!stn.in&&!stn.spot&&")
r("  else if(stn&&TOWN_KIND[stn.kind]){ const T=TOWN_KIND[stn.kind],","  else if(stn&&TOWN_KIND[stn.kind]&&(!stn.spot||stn.city)){ const T=TOWN_KIND[stn.kind],")
# your market is a trading post: its middle stand
r("BUILT.market=(s,K)=>{ const T=MARKET[Math.floor(K.q()*4)]; [-3.1,0,3.1].forEach((x,i)=>K.stall(x,0.2,T[i]));","BUILT.market=(s,K)=>{ const T=MARKET[Math.floor(K.q()*4)]; s.spots=[]; [-3.1,0,3.1].forEach((x,i)=>i===1&&owlPub(s)?owlStand(s,K,'market',0,0.2):K.stall(x,0.2,T[i]));   // (edits225)\n ")
# 6. the path sends you to your own, if it is nearer
r("const boardAt=()=>{ const c=nearTown(); if(!c) return null; if(!cityOf(player.x,player.z,0)) return gateOf(c); return townSpots(c).find(s=>s.kind==='board')||gateOf(c); };",
  "const boardAt=()=>{ const c=nearTown(), own=owlNear('board'), q=!c?null:!cityOf(player.x,player.z,0)?gateOf(c):townSpots(c).find(s=>s.kind==='board')||gateOf(c); return own&&q?near([own,q]):own||q; };")
r("const stableAt=()=>near([inTown(","const stableAt=()=>near([owlNear('coach'),inTown(")
r("const postAt=()=>{ const c=nearTown(); if(!c) return null; if(cityOf(player.x,player.z,0)!==c) return gateOf(c); return townSpots(c).find(s=>s.kind==='market')||gateOf(c); };",
  "const postAt=()=>{ const c=nearTown(), own=owlNear('market'), q=!c?null:cityOf(player.x,player.z,0)!==c?gateOf(c):townSpots(c).find(s=>s.kind==='market')||gateOf(c); return own&&q?near([own,q]):own||q; };")
# 7. the game's own playtest: a fire on open land has no town, its land grows
r("    if(!t.city) bad.push('no town grew round your Town Square'","    if(t.open&&!t.city){ const r3=t.r; while(t.tier<8) up(); if(r3<60||t.r<r3) bad.push('the open land of your fire: '+Math.round(r3)+' m at a Town Square, '+Math.round(t.r)+' m now'); }   // (edits225)\n    else if(!t.city) bad.push('no town grew round your Town Square'")
r("your fire grew a '+t.city.kind+' of '+t.city.houses.length+' buildings'","'+(t.city?'your fire grew a '+t.city.kind+' of '+t.city.houses.length+' buildings':'the land of your fire lies open for '+Math.round(t.r)+' m')")

# a friend who stands where you stand is not what you look at (E went to them instead of the board before you both)
r("  if(o.rig||FAUNA[o.kind]||o.kind==='dragon') return [aimMob(o)];","  if(o.uid!==undefined&&o.alive!==undefined&&o.type===undefined&&player&&o!==player&&Math.hypot(o.x-player.x,o.z-player.z)<0.36) return [];   // (edits225)\n  if(o.rig||FAUNA[o.kind]||o.kind==='dragon') return [aimMob(o)];")
