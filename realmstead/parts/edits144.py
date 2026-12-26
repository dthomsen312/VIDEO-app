# edits144: shops of your own (the owner, 26 December: "a tycoon that genuinely feels like there is a lot of social mobility
# and upward mobility ... even if you're starting at the bottom with nothing"; the design:
# docs/superpowers/specs/2026-12-26-climb-design.md). The code: parts/shops.js. Here: where it joins the game.
r("// ================= title & boot =================",rd('shops.js')+"\n// ================= title & boot =================")
r("function tradePt(){ return 0; }\n","")
r("function tradeRow(){ return ['None','',0]; }\n","")
r("  if(run){ standTick(dt); greetTick(dt); pathTick(dt);","  if(run){ shopTick(dt); standTick(dt); greetTick(dt); pathTick(dt);")
# ---- a counter knows the shop it belongs to; its plate says whose that is, or its price ----
r("""if(h.shop){ at(h,'shop',shopX(h),h.d/2+1.1); L[L.length-1].shop=h.shop;""","""if(h.shop){ at(h,'shop',shopX(h),h.d/2+1.1); L[L.length-1].shop=h.shop; if(SHOP_WORTH[h.shop]) L[L.length-1].sk=shopKey(h.x,h.z);""")
r("""at(h,'shop',shopX(h)+1.6,h.d/2-1.2); L[L.length-1].shop='tavern'; }""","""at(h,'shop',shopX(h)+1.6,h.d/2-1.2); L[L.length-1].shop='tavern'; L[L.length-1].sk=shopKey(h.x,h.z); }""")
r("""if(s.work) L.push({kind:'shop',shop:STALL_KINDS[i%8],x:s.work.x,z:s.work.z,y:s.y,stall:true}); });""","""if(s.work) L.push({kind:'shop',shop:STALL_KINDS[i%8],x:s.work.x,z:s.work.z,y:s.y,stall:true,sk:shopKey(s.x,s.z)}); });""")
r("""if(s.kind==='shop'){ const a=SHOP_NAME[s.shop]; if(!a) return null; if(s.pl) return {a,b:'',x:s.pl[0],z:s.pl[1],y:s.pl[2],far:16,big:1}; return s.stall?{a,b:'',x:s.x,z:s.z,y:(s.y||0)+2.6,far:12,big:1}:null; }""",
  """if(s.kind==='shop'){ const a=SHOP_NAME[s.shop]; if(!a) return null; const b=s.sk?shopPlate(s):'', up=s.sk?shopRaise(s):0; if(s.pl) return {a,b,x:s.pl[0]+(up?(s.x-s.pl[0])*1.6:0),z:s.pl[1]+(up?(s.z-s.pl[1])*1.6:0),y:s.pl[2]+up,far:16,big:1}; return s.stall?{a,b,x:s.x,z:s.z,y:(s.y||0)+2.6+up,far:12,big:1}:null; }""")
r("""else if(stn&&stn.kind==='shop'){ const T=SHOP_TRADE[stn.shop]||[]; T.forEach(""","""else if(stn&&stn.kind==='shop'){ const T=SHOP_TRADE[stn.shop]||[]; if(!shopActs(stn,acts)) T.forEach(""")
r("""    if(stn.shop==="tavern"){ const left=diceLeft(stn);""","""    shopSale(stn,acts);
    if(stn.shop==="tavern"){ const left=diceLeft(stn);""")
# ---- those out for a stroll come by the shops people hold ----
r("""function strollPoint(c){
  const r=Math.random();""","""function strollPoint(c){
  const r=Math.random(), sp=shopStroll(c); if(sp) return sp;""")
# ---- the flags fly in the towns' own batch, the coins turn ----
r("""  flagIM.count=n; imSend(flagIM.instanceMatrix,n);""","""  if(SHOPM.size) n=shopFlags(n,t); shopCoins(t);
  flagIM.count=n; imSend(flagIM.instanceMatrix,n);""")
# ---- saved with the world, told to friends, asked of the host ----
r("""embargo:Object.keys(embargo), chron:chronicle.slice(-120),""","""embargo:Object.keys(embargo), shops:SHOPS, chron:chronicle.slice(-120),""")
r("""chronicle=Array.isArray(d.chron)?d.chron.slice(-120):[];""","""chronicle=Array.isArray(d.chron)?d.chron.slice(-120):[]; shopsReset(d.shops);""")
r("""  colony=newColony(); skills=newSkills(); terra.clear();""","""  shopsReset(null); colony=newColony(); skills=newSkills(); terra.clear();""")
r("""    case 'forgive': for(const f of factions) setGrudge(f,uid,-1); return;""","""    case 'shop': shopReq(d,uid); return;   // (edits144)
    case 'forgive': for(const f of factions) setGrudge(f,uid,-1); return;""")
r("""    case 'fs': applyState(d); return;""","""    case 'fs': applyState(d); return;
    case 'shops': shopTold(d.s); return;   // (edits144)""")
r("""ar:armies.filter(a=>!a.gone).map(armyWire)},{f:fl});""","""ar:armies.filter(a=>!a.gone).map(armyWire)},{f:fl}); shopSend(full);""")
# ---- its ledger: L at the counter ----
r("""<section id="place" class="overlay" hidden>""","""<section id="shop" class="overlay" hidden><div class="sheet" style="max-width:760px"><div class="sheet-head"><h2 id="shop-title">Shop</h2><button class="btn" data-close="shop">Close <kbd>L</kbd></button></div><div id="shop-body"></div></div></section>
<section id="place" class="overlay" hidden>""")
r("""'pause','death','town','court','gift','place']""","""'pause','death','town','court','gift','place','shop']""")
r("""    for(const id of ['gift','guide','wheel','realm','colony','mapview','town','court','place']) if""","""    for(const id of ['gift','guide','wheel','realm','colony','mapview','town','court','place','shop']) if""")
r("""  if(c==='KeyL'){ toggleOverlay('place'); return; }   // (edits143)""","""  if(c==='KeyL'){ if(!$('shop').hidden){ hideOverlay('shop'); requestLock(); return; } const a=!anyOverlay()&&player.alive&&getActions().find(a=>a.key==='L'); if(a) a.run(); else toggleOverlay('place'); return; }   // (edits143, edits144)""")
r("""for(const o of ['wheel','realm','colony','mapview','place']) $(o).hidden=true;""","""for(const o of ['wheel','realm','colony','mapview','place','shop']) $(o).hidden=true;""")
r("""if(id==='place') renderPlace();""","""if(id==='place') renderPlace(); if(id==='shop') renderShop();""")
r("""for(const id of ['realm','colony','mapview','wheel','town','court','place']) $(id)""","""for(const id of ['realm','colony','mapview','wheel','town','court','place','shop']) $(id)""")
r("""const big=['guide','realm','colony','mapview','town','court','wheel','gift','place'].some""","""const big=['guide','realm','colony','mapview','town','court','wheel','gift','place','shop'].some""")
r("""  <tr><td><kbd>L</kbd></td><td>Your place in the world</td></tr>""","""  <tr><td><kbd>L</kbd></td><td>Your place in the world · at a shop’s counter, buy it or see its ledger</td></tr>""")
# ---- your shops on your place in the world; a click marks the way ----
r("""<span class="pwx">'+(w.next?esc(w.next)+' <u>+'+n1(w.gain)+'</u>':'')+'</span></div>').join('')+'</div>';""","""<span class="pwx">'+(w.next?esc(w.next)+(w.gain?' <u>+'+n1(w.gain)+'</u>':''):'')+'</span></div>').join('')+'</div>'+shopCards();""")
r("""if(h!==STAND.pg||!$('place-body').firstChild){ STAND.pg=h; $('place-body').innerHTML=h; } }""","""if(h!==STAND.pg||!$('place-body').firstChild){ STAND.pg=h; $('place-body').innerHTML=h; $('place-body').querySelectorAll('[data-goshop]').forEach(b=>b.onclick=()=>shopWay(b.dataset.goshop)); } }""")
# ---- the path: a stall of your own once you have been paid ----
r("""  {id:'ally',ic:'flag',key:'R',t:'Make an ally',""","""  {id:'stall',ic:'coins',t:'Buy a stall',when:()=>!!stallNear()||shopsMine().length>0,ok:()=>shopsMine().length>0,need:()=>{ const s=stallNear(); return {coins:s?shopWorth(s):25}; },at:()=>stallAt(),rw:[10,60]},
  {id:'ally',ic:'flag',key:'R',t:'Make an ally',""")
r("""  {id:'three',ic:'chest',t:'Open chests',n:5,""","""  {id:'grow',ic:'coins',t:()=>{ const u=shopNext(); return u?'Make your '+shopName(u.s).toLowerCase()+' bigger':'Make a shop bigger'; },when:()=>shopsMine().length>0,ok:()=>shopsMine().some(k=>SHOPS[k].lv>1),need:()=>{ const u=shopNext(); return {coins:u?u.p:40}; },at:()=>{ const u=shopNext(); return u?{x:u.s.cx,z:u.s.cz}:null; },rw:[20,80]},
  {id:'three',ic:'chest',t:'Open chests',n:5,""")
r("""  {id:'two',ic:'torch',t:'Hold two fires',n:2,""","""  {id:'shops',ic:'coins',t:'Own shops',n:3,v:()=>shopsMine().length,when:()=>shopLimit()>2,rw:[80,160]},
  {id:'two',ic:'torch',t:'Hold two fires',n:2,""")
# ---- your shops on the compass and the maps ----
r("""  for(const j of colony?jobsState().jobs:[]) if(j.to&&j.to!==PT.at)""","""  for(const [,m] of SHOPM) if(m.full>=0.5&&Math.hypot(m.x-player.x,m.z-player.z)>4) put(m.cx,m.cz,'#ffc83a',dot(5));
  for(const j of colony?jobsState().jobs:[]) if(j.to&&j.to!==PT.at)""")
r("""  const w=pth().wp; if(w) put(w.x,w.z,'#63c7ff'); if(PT.at)""","""  for(const k in SHOPS) if(SHOPS[k].o===MY_ID){ const i=k.indexOf(','), [x,y]=toPx(+k.slice(0,i),+k.slice(i+1)); g.fillStyle='#ffc83a'; g.strokeStyle='#0c0a07'; g.lineWidth=1.5; g.beginPath(); g.arc(x,y,round?3.5:5,0,6.2832); g.fill(); g.stroke(); }
  const w=pth().wp; if(w) put(w.x,w.z,'#63c7ff'); if(PT.at)""")
# ---- a friend's step, by their name: over their head and in the list of who is here ----
r("""  pr.up=net.active&&p&&playerRules()&&colony&&colony.unpaid?1:null;""","""  pr.st=net.active&&p&&running&&colony?myStep().i:0;   // (edits144) your step in the world
  pr.up=net.active&&p&&playerRules()&&colony&&colony.unpaid?1:null;""")
r("""  a.tool=pr.tl||''; a.ride=pr.rd|0;""","""  a.tool=pr.tl||''; a.ride=pr.rd|0; a.st=clamp(pr.st|0,0,STEPS.length-1);""")
r("""html=esc(nameOf(a.uid))+(F?'<small""","""html=stepMark(a.st)+esc(nameOf(a.uid))+(F?'<small""")
r("""rows.push({uid:a.uid,fac:a.fac,host:a.peer===MP.hostPeer});""","""rows.push({uid:a.uid,fac:a.fac,st:a.st,host:a.peer===MP.hostPeer});""")
r("""const rows=[{uid:MY_ID,fac:player&&player.fac,me:true,host:net.isHost}];""","""const rows=[{uid:MY_ID,fac:player&&player.fac,st:player&&colony?myStep().i:0,me:true,host:net.isHost}];""")
r("""+esc(r.me?'You':nameOf(r.uid))+""","""+stepMark(r.st)+esc(r.me?'You':nameOf(r.uid))+""")
# ---- the styles ----
r("""/* the path, in the Realm panel */""","""/* a shop's ledger, and your shops on your place in the world (edits144) */
#place .sheet,#shop .sheet{max-height:calc(100vh - 48px);display:flex;flex-direction:column}#place-body,#shop-body{overflow:auto;min-height:0;scrollbar-width:thin}
.stm{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em;margin-right:.3em;color:var(--gold)}.stm svg{width:100%;height:100%;display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.8))}
#shop-title small{font:700 16px var(--body);color:var(--muted);margin-left:8px}
.shs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.shc{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 10px 12px;border-radius:16px;border:2px solid rgba(255,226,170,.14);background:rgba(255,255,255,.035);opacity:.62;min-width:0}.shc svg{width:100%;display:block;border-radius:10px;background:linear-gradient(180deg,#38465a,#221d17 88%)}
.shc.nx,.shc.on{opacity:1}.shc.on{border-color:var(--gold);box-shadow:0 0 22px rgba(255,205,80,.28)}.shc.nx{border-color:rgba(255,205,95,.45)}.shc b{font:800 24px/1 var(--display);color:var(--gold)}.shc b small{font:700 13px var(--body);color:var(--muted)}.shc i{font:700 14.5px var(--body);min-height:44px;display:flex;align-items:center;gap:5px;color:#d9d2c4}.shc .btn{min-height:44px;width:100%;display:flex;align-items:center;justify-content:center;gap:6px}
.shr{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:12px;align-items:center;margin-top:12px;font-weight:700}.shr>.btn{display:flex;align-items:center;gap:5px;min-height:40px}.shb{position:relative;height:30px;border-radius:10px;background:rgba(255,255,255,.09);overflow:hidden}.shb i{position:absolute;inset:0 auto 0 0;background:linear-gradient(180deg,#ffdf74,#e39a1e);border-radius:10px 0 0 10px}.shb.st i{background:linear-gradient(180deg,#8fbf6a,#4f7d3a)}.shb em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:4px;font:800 14.5px var(--body);color:#fff;text-shadow:0 1px 3px #000,0 0 2px #000}
.sht{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.sht .btn{font-size:14px;padding:7px 12px}.shf{display:flex;align-items:center;gap:12px;margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,226,170,.14);font-weight:700;color:#d9d2c4;flex-wrap:wrap}.shf .shc-h{margin-left:auto;display:flex;align-items:center;gap:5px;color:var(--gold);font:800 18px var(--display)}.shf .btn{display:flex;align-items:center;gap:5px}.shf .bad{color:#ff8a70}
.pshops{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin-top:16px}.pshop{text-align:left;display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-radius:14px;border:1.5px solid rgba(255,226,170,.16);background:rgba(255,255,255,.04);color:#fff;cursor:pointer;font:700 13px var(--body);min-width:0}.pshop:hover{border-color:var(--gold)}.pshop b{font:800 16px var(--display)}.pshop span{color:var(--muted)}.pshop .shb{height:22px;margin-top:4px}.pshop .shb em{font-size:12.5px}.pshop.full{border-color:rgba(255,205,95,.6)}
/* the path, in the Realm panel */""")
# ---- for tests ----
r("""window.realmstead={get FAR(){ return FAR; },""","""window.realmstead={get SHOPS(){ return SHOPS; },SHOPM,SHOPR,shopList,shopBy,get FAR(){ return FAR; },""")
