# (edits221) buy a shop, set it down where you look, turn it with the mouse wheel; it sells and earns from then on (parts/setdown.js; docs/owntown.md)
SD=rd('setdown.js')
r("// ================= title & boot =================\n",SD+"\n// ================= title & boot =================\n")
# ---- where it stands: where you look, turned as you please ----
r("function placementSpot(id){ if(id==='treehouse') return treeSpot();","function placementSpot(id){ if(id==='treehouse') return treeSpot(); if(setWay(id)) return setSpot(id);")
r("const s=Math.sign(e.deltaY); if(AIM.open){ aimMove(s); return; }\n","const s=Math.sign(e.deltaY); if(AIM.open){ aimMove(s); return; } if(player&&player.build&&setTurn(e)) return;\n")
r("tg.innerHTML=p.ok?'Click to place '+esc(ALLB.find(b=>b.id===player.build).name):","tg.innerHTML=p.ok?'Click to place '+esc(ALLB.find(b=>b.id===player.build).name)+(setWay(player.build)?'<br><span style=\"font-size:12px;opacity:.8\">Scroll to turn</span>':''):")
r("  for(const k in ghostPlace) ghostPlace[k].visible=false;\n","  for(const k in ghostPlace) ghostPlace[k].visible=false; setDraw(dt);\n")
r("const p=placementSpot(player.build), g=ghostPlace[player.build];    const hgt=","const p=placementSpot(player.build), g=setWay(player.build)?null:ghostPlace[player.build];    const hgt=")
# ---- built: it keeps the heading you gave it, its coins are its price whatever your skill ----
r("face:id==='hut'&&d.face!==undefined?+d.face:undefined","face:(id==='hut'||SETD[id])&&d.face!==undefined?+d.face:undefined")
r("for(const r in cost) o[r]=Math.max(1,Math.ceil(cost[r]*k)); return o; }","for(const r in cost) o[r]=cost.firm&&r==='coins'?cost[r]:Math.max(1,Math.ceil(cost[r]*k)); return o; }")
r("  // in a shared world the host raises it, and everyone sees it a moment later\n","  if(SETD[id]){ SDN.new={k:shopKey(p.x,p.z)}; SHOPR.t=0; }\n  // in a shared world the host raises it, and everyone sees it a moment later\n")
# ---- the wheel's page ----
r('<button class="tab" id="tab-work">Work</button>','<button class="tab" id="tab-town">Town</button><button class="tab" id="tab-work">Work</button>')
r("for(const t of ['land','work','craft']) $('tab-'+t).addEventListener(","for(const t of ['land','town','work','craft']) $('tab-'+t).addEventListener(")
r("for(const t of ['land','work','craft']) $('tab-'+t).classList.toggle(","for(const t of ['land','town','work','craft']) $('tab-'+t).classList.toggle(")
r("const all=wheelTab==='land'?BUILD:wheelTab==='work'?WORK:CRAFT,","const all=wheelTab==='land'?BUILD:wheelTab==='town'?TOWNB:wheelTab==='work'?WORK:CRAFT,")
r("  if(wheelTab==='work'&&!ruler) $('w-info').innerHTML=","  if((wheelTab==='work'||wheelTab==='town')&&!ruler) $('w-info').innerHTML=")
r("function cardLock(it){\n","function cardLock(it){\n  if(SETD[it.id]) return townLock(it);\n")
r("toggleWheel(WORK_IDS.has(player.build)?'work':'land'); });","toggleWheel(SETD[player.build]?'town':WORK_IDS.has(player.build)?'work':'land'); });")
# ---- a shop like the towns': found by its place, its trader, its till ----
r("for(const s of shopList(c)) if(s.k===k) return s; return null; }\nconst shopWorth=","for(const s of shopList(c)) if(s.k===k) return s; return setBy(k); }\nconst shopWorth=")
r("const shopTake=(s,lv)=>3.2*Math.pow(shopWorth(s),0.6)*SHOP_SIZE[lv],","const shopTake=(s,lv)=>3.2*Math.pow(shopWorth(s),0.6)*SHOP_SIZE[lv]*setShare(s),")
r("if(SHOPS[s.k]||shopShut(s)||shopsMine().length>=shopLimit()||(inv.coins||0)<w) return false;","if(s.set||SHOPS[s.k]||shopShut(s)||shopsHeld().length>=shopLimit()||(inv.coins||0)<w) return false;")
r("shopSettle(s.k); inv.coins-=p; q.lv=o.lv+1;","shopSettle(s.k); inv.coins-=p; if(q.sd) q.pd=(q.pd||0)+p; q.lv=o.lv+1;")
r("function shopSell(s){ const o=SHOPS[s.k]; if(!o||o.o!==MY_ID) return false;","function shopSell(s){ const o=SHOPS[s.k]; if(!o||o.o!==MY_ID) return false; if(s.set) return setSell(s);")
r("  const R=shopRecs(), now=performance.now();\n  for(const k in R){ const o=SHOPS[k], q=R[k];","  setOwned(); const R=shopRecs(), now=performance.now();\n  for(const k in R){ const o=SHOPS[k], q=R[k]; if(q.sd&&!setKeep(k,q)) continue;")
r("if(!lv){ delete SHOPS[k]; return; } if(!shopBy(k)||(!o&&Object.keys(SHOPS).filter(q=>SHOPS[q].o===uid).length>=20)) return;","{ const q=setBy(k); if(q){ if(setHolder(q.set)!==uid) return; if(!lv){ delete SHOPS[k]; setDown(q.set); return; } SHOPS[k]={o:uid,lv}; return; } } if(!lv){ delete SHOPS[k]; return; } if(!shopBy(k)||(!o&&Object.keys(SHOPS).filter(q=>SHOPS[q].o===uid&&!setBy(q)).length>=20)) return;")
r("const s=shopBy(st.sk); return s&&(inv.coins||0)>=shopWorth(s)&&shopsMine().length<shopLimit()&&","const s=shopBy(st.sk); return s&&!s.set&&(inv.coins||0)>=shopWorth(s)&&shopsHeld().length<shopLimit()&&")
r("more=S.length<shopLimit(), up=","more=shopsHeld().length<shopLimit(), up=")
r("  const L=salesOf(c), n=shopsMine().length,","  const L=salesOf(c), n=shopsHeld().length,")
r("+Math.floor(shopSum(shopWorth(s),SHOPS[s.k].lv)*0.7)});","+(s.set?setValue(s.k):Math.floor(shopSum(shopWorth(s),SHOPS[s.k].lv)*0.7))});")
# ---- who stands behind its counter ----
r("  for(const c of CITIES){ if(!c.spawned||c.inn||Math.hypot(px-c.x,pz-c.z)>c.R+70) continue;\n    const W=now<0.5","  setKeepers(0.4); for(const c of setTowns()){ if(!c.spawned||c.inn||Math.hypot(px-c.x,pz-c.z)>c.R+70) continue;\n    const W=now<0.5")
r("function ctrServe(){ let b=null, bd=4; for(const c of CITIES) if(c.spawned)","function ctrServe(){ let b=null, bd=4; for(const c of setTowns()) if(c.spawned)")
r("if(!me||!c||c.inn) return []; const N=dayNames(c).L,","if(!me||!c||c.inn||c.own) return []; const N=dayNames(c).L,")
r("function keeperAI(m){\n  const h=tavernOf(m.city);","function keeperAI(m){\n  const h=m.tvH||tavernOf(m.city);")
# ---- your own people come by ----
r("  const home=m.hut||capitalOf(m.fac);\n  if(home&&home.city&&","  if(OWNT.by.size&&setErrand(m,dt)) return;\n  const home=m.hut||capitalOf(m.fac);\n  if(home&&home.city&&")
# ---- a realm that takes the fire takes them too ----
r("for(const s of structs){ if(!WORK_IDS.has(s.type)||s.fac!==old||Math.hypot(s.x-t.x,s.z-t.z)>TIERS[t.tier].radius) continue; s.fac=fid;","for(const s of structs){ if(!(WORK_IDS.has(s.type)||SETD[s.type])||s.fac!==old||Math.hypot(s.x-t.x,s.z-t.z)>(SETD[s.type]?NEIGHBOURHOOD:TIERS[t.tier].radius)||SETD[s.type]&&facTowers(old).some(f=>f!==t&&Math.hypot(f.x-s.x,f.z-s.z)<Math.hypot(t.x-s.x,t.z-s.z))) continue; s.fac=fid; OWNT.v=-1;")
# ---- the ghost's shader, made behind the loading card ----
r("mesh(burnMat); mesh(toonMat({map:tex}));","mesh(burnMat); mesh(setMat(cityMat)[1]); mesh(toonMat({map:tex}));")
