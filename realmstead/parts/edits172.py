# (29 Dec) The owner, 28 December: "The taverns still look outdated, the windows don't work, the layout doesn't make sense. I want there to be 2 floors. And you're able
# to rent a room for the night on the 2nd floor. If you pay for it.", "The player should be able to close and open all doors in the game", "I want all windows in the game
# to be see-through", "Right now, it all just looks like Roblox stuff". The towns' taverns had it since edits169; the inns along the roads were still one room of boxes with
# painted windows, a gap for a door, beds in the bar, nobody there, and a roof on four posts for a stable with no horse in it.

# 1. An inn stands where it stood, and is a tavern as the towns have them (tavern.js), built with the kit of what you build (build.js): parts/inns.js. The scan that finds
# its place is as it was; it lays the inn out instead of a room of boxes
cut("        // a two-storey inn facing the road, a stable beside it\n","        INNS.push(n); acc=0; break;","""        yield* innLay(n,r,k);   // (edits172) the house, its steps, its stable and yard: inns.js
""")
r("        INNS.push(n); acc=0; break;","        INNS.push(n); innGround(n); acc=0; break;")
cut("// a roadside inn you walk into: one long common room (12 x 8 m)","function dockMesh(d){",rd('inns.js'))
r("""  travelT+=dt; if(travelT<1) return; travelT=0;
  if(!innJob&&innOK) innStep(3);
  for(const n of INNS) if(!n.mesh&&Math.abs(n.x-player.x)+Math.abs(n.z-player.z)<260) innMesh(n);
""","""  innBeasts(dt); innFolkStep();
  travelT+=dt; if(travelT<1) return; travelT=0;
  if(!innJob&&innOK) innStep(3);
  innTick();
""")
r("  for(const n of [...INNS,...DOCKS]) if(n.mesh) scene.remove(n.mesh); INNS=[]; DOCKS=[];","  innsClear(); for(const n of DOCKS) if(n.mesh) scene.remove(n.mesh); INNS=[]; DOCKS=[];")

# 2. What one does there. At the bar what a town's tavern sells; the news there brings work, as a night at the old inn did. The stable's horse is the one that stands there
r("for(const n of INNS) if(Math.abs(n.x-x)+Math.abs(n.z-z)<r+16) for(const st of n.stations) if(Math.hypot(st.x-x,st.z-z)<r) out.push(st); for(const d of DOCKS)","for(const n of INNS) if(Math.abs(n.x-x)+Math.abs(n.z-z)<r+16){ const st=n.stations[1]; if(Math.hypot(st.x-x,st.z-z)<r) out.push(st); } for(const d of DOCKS)")
cut("// ---- rest at an inn: health, a meal, the night passes, and a rumour of work ----","// the nearest dry ground you could walk away from: above the water","")
r("""  if(st.kind==='inn'){ acts.push({key:'E',label:'🍺 '+st.inn.name+' · rest, eat, hear rumours · 3 🪙',ok:(inv.coins||0)>=3,run:()=>innRest(st.inn)}); }
  else if(st.kind==='stable'){ acts.push({key:'E',label:'🐴 Hire a horse until tomorrow · 5 🪙',ok:(inv.coins||0)>=5&&!player.riding,run:()=>rentHorse(st,false)}); acts.push({key:'G',label:'Buy a horse · 30 🪙',ok:(inv.coins||0)>=30&&!player.riding,run:()=>rentHorse(st,true)});
""","""  if(st.kind==='stable'){ if(!innHas(st.inn)) acts.push({key:'',label:'🐴 The stable is empty today',ok:false}); else { acts.push({key:'E',label:'🐴 Hire a horse until tomorrow · 5 🪙',ok:(inv.coins||0)>=5&&!player.riding,run:()=>rentHorse(st,false)}); acts.push({key:'G',label:'Buy a horse · 30 🪙',ok:(inv.coins||0)>=30&&!player.riding,run:()=>rentHorse(st,true)}); }
""")
r("  inv.coins-=cost; spawnAnimal('horse',st.x+1.5,st.z+1.5); const m=mobs[mobs.length-1]; m.tamed=true;","  inv.coins-=cost; const m=st.inn?innHire(st.inn):spawnAnimal('horse',st.x+1.5,st.z+1.5); m.tamed=true;")
r("""  if(j) lines.push('Word is, '+j.icon+' '+j.title+' pays '+j.reward+' 🪙.');
""","""  if(j) lines.push('Word is, '+j.icon+' '+j.title+' pays '+j.reward+' 🪙.');
  if(j&&player.inHouse&&player.inHouse.own&&player.inHouse.own.inn&&jobsState().jobs.length<3) takeJob(c,j);   // (edits172) far from the town's board
""")
# its stations are found as a town's are, its name hangs by the door and the stable's before the stable
r("""if(Math.hypot(st.x-x,st.z-z)<r&&(!st.in||inHome(st.in,x,z))) out.push(st);
  return out;
}
function nearStation(kind){""","""if(Math.hypot(st.x-x,st.z-z)<r&&(!st.in||inHome(st.in,x,z))) out.push(st);
  for(const n of INNS) if(n.houses&&Math.abs(n.x-x)+Math.abs(n.z-z)<r+22) for(const st of n.stations) if(st.kind!=='inn'&&st.kind!=='stable'&&Math.hypot(st.x-x,st.z-z)<r&&(!st.in||inHome(st.in,x,z))) out.push(st);   // (edits172)
  return out;
}
function nearStation(kind){""")
r("const a=SHOP_NAME[s.shop]; if(!a||","const a=s.name||SHOP_NAME[s.shop]; if(!a||")
r("const b=s.sk?shopPlate(s):'', up=","const b=s.what||(s.sk?shopPlate(s):''), up=")

# 3. It is one of the homes the rest of the game finds: its furniture, windows, doors, lights, smoke and small pieces
r("const minis=()=>{ if(MINI.ver!==structVer){ MINI.ver=structVer; MINI.L=structs.filter(s=>s.mini); } return MINI.L; };","const minis=()=>{ if(MINI.ver!==structVer||MINI.inn!==INNS||MINI.n!==INNS.length){ MINI.ver=structVer; MINI.inn=INNS; MINI.n=INNS.length; MINI.L=structs.filter(s=>s.mini).concat(INNS.filter(n=>n.mini)); } return MINI.L; };   // (edits172: the inns by the roads too)")
r("function builtNear(cx,cz){ for(const s of structs){ const m=s.small; if(!m) continue;","function builtNear(cx,cz){ for(const Q of [structs,INNS]) for(const s of Q){ const m=s.small; if(!m) continue;")
r("""const d=Math.hypot(p.x-cx,p.z-cz); if(d<S.RANGE) L.push([d,p]); }   // (edits136)
""","""const d=Math.hypot(p.x-cx,p.z-cz); if(d<S.RANGE) L.push([d,p]); }   // (edits136)
  for(const n of INNS){ const p=n.plume; if(!p||p.h===inH) continue; const d=Math.hypot(p.x-cx,p.z-cz); if(d<S.RANGE) L.push([d,p]); }   // (edits172)
""")
# the kit: a home laid out without its shape (dry), or its shape from the record laid out before (rec); steps of one's own (steps); and its eaves
# where they are, over the upper floor of a house that has one: all that stood upstairs had counted as its shell
r("  const K={put,gy,W,q,fc,mini,ramps,soil,\n","  const K={put,gy,W,q,fc,mini,ramps,soil,cols,st,glow,\n")
r("if(H){ p.by=HY; p.ty=HY+HOUSE_G; }","if(H){ p.by=HY; p.ty=HY+homeEaves(H); }")
r("if(y+b.max.y*Math.abs(sy)<=HOUSE_G+0.25){ if(Math.abs(x)+ex<H.w/2-0.3","if(y+b.max.y*Math.abs(sy)<=homeEaves(H)+0.25){ if(Math.abs(x)+ex<H.w/2-0.3")
r("      const h=Object.assign({x:p[0],z:p[1],ry:hr,kind:'house',style:'plain',","      const h=o&&o.rec||Object.assign({x:p[0],z:p[1],ry:hr,kind:'house',style:'plain',")
r("      h.y=Math.min(Math.max(at(0,0),hi-FT+0.03),at(D.dx,d/2+0.4)+2.4); mini.houses.push(h);","      if(!o||!o.rec) h.y=Math.min(Math.max(at(0,0),hi-FT+0.03),at(D.dx,d/2+0.4)+2.4); mini.houses.push(h);")
r("h._chim=null; HGLOW=glow; houseParts(h,HM,put,fc); HGLOW=null; H=null;","h._chim=null; if(!o||!o.dry){ HGLOW=glow; houseParts(h,HM,put,fc); HGLOW=null; } H=null;")
# (a floor lies no lower than the ground one steps out on: under a bank by the road one could walk in, and not out again)
r("FT=FLOOR_TOP(), hs=Math.min(2.2,Math.max(0.92,D.dw/2+0.22));\n","FT=FLOOR_TOP(), hs=Math.min(2.2,Math.max(0.92,D.dw/2+0.22)); for(let b=0.1;b<1.2;b+=0.25) for(const a of [-0.7,0,0.7]) hi=Math.max(hi,at(D.dx+a,d/2+b));   // (edits172)\n")
r("      if(Math.min(at(D.dx-hs+0.12,d/2+0.3),at(D.dx+hs-0.12,d/2+0.3),at(D.dx,d/2+0.35)-0.1)<h.y-0.04){","      if(!(h.steps&&h.steps(K,h,dy))&&Math.min(at(D.dx-hs+0.12,d/2+0.3),at(D.dx+hs-0.12,d/2+0.3),at(D.dx,d/2+0.35)-0.1)<h.y-0.04){")
r("    done(){ flush(); const big=P.filter(p=>!p.sm)","""    // (edits172) its parts as they are, for one who joins them a slice at a time
    bits(){ flush(); return {big:P.filter(p=>!p.sm),sm:P.filter(p=>p.sm),soil,glow}; },
    done(){ flush(); const big=P.filter(p=>!p.sm)""")
# upstairs in such a home only its roof folds away, for the view from outside your head
r("{ hid=h.hid; player.indoors=true; player.inHouse=h; break; }   // (edits162)","{ if(h.fl===2&&py-h.y>HOUSE_G-0.6) roof=h.hid+0.25; else hid=h.hid; player.indoors=true; player.inHouse=h; break; }   // (edits162, edits172)")
upto("  // a roadside inn's roof lifts off while you are in its common room\n","if(n.roof.visible===inside) n.roof.visible=!inside; }\n","")
r(" for(const n of INNS) if(n.roof&&Math.abs(n.x-px)+Math.abs(n.z-pz)<16) n.roof.visible=true; }","}")
# its shape is made when no town's is
r("""  if(!b) return;
  // (in sight and not there yet: sooner;""","""  innLook(hop); if(!b){ innWork(); return; }   // (edits172)
  // (in sight and not there yet: sooner;""")

# 4. Its floors, stairs and steps hold whoever stands on them (a town's homes are asked in houseFloors)
r("""  const HL=c._hf.get(cgKey(Math.floor(e.x/CG),Math.floor(e.z/CG))); if(!HL) return;
  for(const h of HL){
""","""  const HL=c._hf.get(cgKey(Math.floor(e.x/CG),Math.floor(e.z/CG))); if(HL) homeFloors(HL,e,ey);
}
// (edits172) the floors and stairs of these homes
function homeFloors(HL,e,ey){
  for(const h of HL){
""")
r("if(CITIES.length) houseFloors(e,ey); if(LADS.length){","if(CITIES.length) houseFloors(e,ey); { const n=innAt(e.x,e.z); if(n&&n.ramps){ for(const w of n.ramps) rampOne(e,ey,w); homeFloors(n.houses,e,ey); } } if(LADS.length){")

# 5. Its people: travellers with their own hours (innAI), its keeper named for the inn; its hours a tavern's, its chests poor travellers'
r("m.path=null; return; }\n  const night=nightAmount()>0.55;\n  if(m.hidden){ if(night) return;","m.path=null; return; }\n  if(m.city.inn){ innAI(m,dt); return; }   // (edits172)\n  const night=nightAmount()>0.55;\n  if(m.hidden){ if(night) return;")
r(":m.kind==='citizen'?JOB_NAME[m.job]+' of '+facById[m.fac].name:",":m.kind==='citizen'?JOB_NAME[m.job]+' of '+(m.job==='keeper'&&m.city&&m.city.inn?m.city.name:facById[m.fac].name):")
r("if(h&&h.own) return h.own.owner===MY_ID||(!!player.fac&&h.own.fac===player.fac);","if(h&&h.own) return h.own.inn?rulesFac(h.own.fac):h.own.owner===MY_ID||(!!player.fac&&h.own.fac===player.fac);")
r("if(h.own) return [6.5,20];","if(h.own&&!h.own.inn) return [6.5,20];")
r("  const p=pth(), hm=p.hm||(p.hm={}), k=homeKey(stn), d=theftDay(); if(hm[k]!==undefined&&d-hm[k]<4) return null;\n","  const p=pth(), hm=p.hm||(p.hm={}), k=homeKey(stn), d=theftDay(); if(hm[k]!==undefined&&d-hm[k]<4) return null;\n  const let_=stn.room!==undefined; if(let_&&hash2(Math.round(stn.x*2)+Math.floor(d/4)*7,Math.round(stn.z*2),177)<0.55) return null;   // (edits172) a room to let: nobody in it as often as not, else what a traveller has with them\n")
r("rich=c&&c.kind==='village'?0:h&&h.zone==='inner'?2:","rich=let_||c&&c.kind==='village'?0:h&&h.zone==='inner'?2:")

# 6. Its ground: a yard of trodden earth from its walls to the road; no tree or stone in its way; nobody digs or builds there; the eye behind you stays out of its walls
r("""  const N=T.nf, trailF=new Uint8Array(N);
""","""  const innN=INNS.filter(n=>n.houses&&Math.abs(n.x-x0-CHUNK/2)<CHUNK/2+16&&Math.abs(n.z-z0-CHUNK/2)<CHUNK/2+16); for(const n of innN) hsNear.push(n.houses[0]);   // (edits172)
  const N=T.nf, trailF=new Uint8Array(N);
""")
r("      trailF[f]=isPath===1||isPath===2?1:0;   // (v157)","      if(innN.length&&!isPath) for(const n of innN){ const q=innLoc(n,fpx,fpz); if(innYard(n,q[0],q[1])){ isPath=2; break; } }   // (edits172)\n      trailF[f]=isPath===1||isPath===2?1:0;   // (v157)")
r("  if(inClear(x,z,crownR(t,s))||thClear(x,z)||","  if(inClear(x,z,crownR(t,s))||INNS.length&&innWays(x,z,Math.max(crownR(t,s),objWide(o)))||thClear(x,z)||")
r("  if(CITIES.length&&cityOf(x,z,4)) return 'The city’s streets and walls are not yours to dig';\n","  if(CITIES.length&&cityOf(x,z,4)) return 'The city’s streets and walls are not yours to dig';\n  if(innFoot(x,z)) return 'Too close to a building';\n")
r("  if(ok&&onRoad(x,z,Math.min(foot,4))){ok=false;why='Keep the road clear';}\n","  if(ok&&onRoad(x,z,Math.min(foot,4))){ok=false;why='Keep the road clear';}\n  if(ok){ const n=innAt(x,z); if(n&&innClose(n,x,z,foot)){ok=false;why='Something is in the way';} }   // (edits172)\n")
r("""if(!w.gate&&!w.animal&&!w.chain&&(!skip||w.own!==skip)&&inBox(w)&&tall(w)) return true; }
""","""if(!w.gate&&!w.animal&&!w.chain&&(!skip||w.own!==skip)&&inBox(w)&&tall(w)) return true; }
  if(innGrid.size){ const L=innGrid.get((Math.floor(x/WG)+5000)*10007+(Math.floor(z/WG)+5000)); if(L) for(const w of L) if((!skip||w.own!==skip)&&inBox(w)&&tall(w)) return true; }   // (edits172)
""")

# 7. The game's own playtest walks to its yard, eats at its bar and hires the horse
r("""if(n){ const st=n.stations[0]; const w=await goTo(st.x,st.z,{label:'Walking to '+n.name,r:1.4,timeout:200}); if(!w.ok){ bad.push('could not reach '+n.name+': '+w.why); place(st.x,st.z); }
      give('coins',20); player.hp=50; const a=getActions().find(a=>/rest/.test(a.label)); if(!a) bad.push('no rest at the inn'); else { a.run(); if(player.hp<100) bad.push('rest did not heal'); }
""","""if(n){ const st=n.nodes[0]; const w=await goTo(st.x,st.z,{label:'Walking to '+n.name,r:1.4,timeout:200}); if(!w.ok){ bad.push('could not reach '+n.name+': '+w.why); place(st.x,st.z); }
      give('coins',20); player.food=30; const q=n.stations.find(s=>s.kind==='shop'); place(q.x,q.z); player.y=q.y+0.15; await tick(3); const a=getActions().find(a=>/hot meal/.test(a.label)); if(!a) bad.push('no meal at the inn'); else { a.run(); if(player.food<90) bad.push('the meal did not feed'); }
""")
# (the steps before a home you build are of the stone of the wall they stand by, their treads worn, not whiter than all round them by lamplight)
r("as(RUBBLE_S,()=>put(M,S.geo('steps'),0,0,0,0,1,1,1,'#8a857b')); as(STONE_S,()=>put(M,T2.geo('treads'),0,0,0,0,1,1,1,'#97917f'));","as(1,()=>put(M,S.geo('steps'),0,0,0,0,1,1,1,'#8a857b')); as(STONE_S,()=>put(M,T2.geo('treads'),0,0,0,0,1,1,1,'#7f796d'));")
