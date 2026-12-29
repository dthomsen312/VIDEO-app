# edits181: one place for each thing in a town, and clear cards for what you can buy, build or raise
# The owner, 29 December: "I want you to make sure that there's only one place to do each thing. When you're in the markets, period. And that each of those stalls is
# organized as best as possible ... so that they can see what upgrades they're allowed to have, what it needs, what it takes. And then there also should be cards with
# question marks on them that tell you either what level or what rank your fire has to be at or your realm has to be at in order for you to upgrade ... make this game
# very much so like a cart tycoon."
# The cards, the panels of the town's places, the wheel and the guild's table are in parts/cards.js. Which place holds what:
#   notice board: work. trading post: goods in bulk, crates. bank: savings, loans. stable: horses, your cart, the coach. a shop: its own wares and its own line of what
#   you carry. tavern: drink, a meal, dice, a room. guild: your rank, skills, people for hire, shops for sale. your own shop: its till, stock and books.

# 1. what each shop sells: its own wares and nothing another place in the town has (no: the trades that sell it instead, where the town has one). Goods are bought
# and sold at the trading post, skills are taught at the school, the library or the guild. {id, ic its picture, n its name, v its number, label what it is in words}
cut("const SHOP_TRADE={","function shopTrade(t){","""const SHOP_TRADE={
  butcher:[{id:'cooked',ic:'cooked',n:'Cooked meat',v:'+30 <small>food</small>',label:'Buy cooked meat for 3 coins',give:{coins:3},get:{cooked:1}},{id:'cooked5',ic:'cooked',n:'5 cooked meat',v:'+30 <small>food each</small>',label:'Buy 5 cooked meat for 14 coins',give:{coins:14},get:{cooked:5}}],
  baker:[{id:'bread',ic:'bread',n:'Bread',v:'+40 <small>food</small>',label:'Buy a loaf of bread for 3 coins',give:{coins:3},get:{bread:1}},{id:'bread5',ic:'bread',n:'5 loaves',v:'+40 <small>food each</small>',label:'Buy 5 loaves of bread for 14 coins',give:{coins:14},get:{bread:5}}],
  grocer:[{id:'berries',ic:'berries',n:'4 berries',v:'+8 <small>food each</small>',label:'Buy 4 berries for 2 coins',give:{coins:2},get:{berries:4}},{id:'mush',ic:'mushrooms',n:'3 mushrooms',v:'+6 <small>food each</small>',label:'Buy 3 mushrooms for 4 coins',give:{coins:4},get:{mushrooms:3}},{id:'eggs',ic:'eggs',n:'4 eggs',v:'+12 <small>food each</small>',label:'Buy 4 eggs for 8 coins',give:{coins:8},get:{eggs:4}}],
  tailor:[{id:'cloak',ic:'coat',n:'Warm cloak',now:'warm',s:'warmth',label:'Buy a warm wool cloak for 6 coins · warmth full',give:{coins:6},get:{warmth:1}}],
  library:[{id:'histories',ic:'book',n:'The old histories',v:'+4 <small>intrigue</small> +3 <small>building</small>',label:'Read the old histories for 3 coins · intrigue and building lore',give:{coins:3},xp:{intrigue:4,building:3}}],
  school:[{id:'lessons',ic:'swords',n:'Lessons',v:'+4 <small>combat</small> +4 <small>athletics</small>',label:'Take lessons for 4 coins · combat and athletics',give:{coins:4},xp:{combat:4,athletics:4}}],
  tavern:[{id:'drink',ic:'mug',n:'A drink',v:'The talk',label:'🍺 A drink and the talk at the bar · 2 coins',give:{coins:2},talk:true},{id:'meal',ic:'bowl',n:'A hot meal',now:'food',s:'food',label:'🍲 A hot meal · 4 coins · hunger full',give:{coins:4},get:{food:1}}],
  smith:[],carpenter:[],potter:[],cooper:[],chandler:[],cobbler:[],jeweller:[],
  weaver:[{id:'blanket',ic:'quilt',n:'Thick blanket',now:'warm',s:'warmth',label:'Buy a thick blanket for 5 coins · warmth full',give:{coins:5},get:{warmth:1},no:['tailor']}],
  apothecary:[{id:'draught',ic:'bottle',n:'Healing draught',now:'hp',s:'health',label:'A healing draught for 6 coins · health full',give:{coins:6},get:{health:1},no:['barber']}],
  fishmonger:[{id:'fish',ic:'fish',n:'2 fish',v:'+10 <small>food each</small>',label:'Buy 2 fish for 4 coins',give:{coins:4},get:{fish:2}},{id:'fish6',ic:'fish',n:'6 fish',v:'+10 <small>food each</small>',label:'Buy 6 fish for 11 coins',give:{coins:11},get:{fish:6}}],
  pieshop:[{id:'pie',ic:'pie',n:'A hot pie',now:'food',s:'food',label:'🥧 A hot pie for 3 coins · hunger full',give:{coins:3},get:{food:1}}],
  barber:[{id:'dress',ic:'bandage',n:'Wounds dressed',now:'hp',s:'health',label:'Your wounds dressed for 5 coins · health full',give:{coins:5},get:{health:1}}],
  miller:[{id:'flour',ic:'flour',n:'2 flour',v:'1 '+'<small>loaf</small>',label:'Buy 2 flour for 8 coins',give:{coins:8},get:{flour:2}}],
  stable:[],
};
""")
r("stable:'Livery stable'};","stable:\"Saddler's\"};")
r("  floatText('Done'); renderRes();\n}\n// a home's ground floor is HOUSE_G tall","  sfx('coin',0.6); if(!t.get||t.get.food||t.get.warmth||t.get.health) feed(null,0,t.n,cic(t.ic)); renderRes();\n}\n// a home's ground floor is HOUSE_G tall")

# 2. at a counter, a board, a bank, a craft: one line on the screen, E and one or two words, which opens all there is to do there as cards in one panel (the owner, 29
# December: "way too many options for buttons that show up on the screen ... there should be an E for interact button"). What the panel holds stands behind that line in
# getActions (more: 1, left out on the screen). L is now only ever your place in the world. Shops are bought at the guild
r("""if(stn&&TOWN_KIND[stn.kind]){ const T=TOWN_KIND[stn.kind]; acts.push({key:'E',label:T.icon+' '+T.name,ok:true,run:()=>openTown(stn.city,stn.kind==='board'?'jobs':stn.kind==='coach'?'travel':stn.kind)}); }""",
"""if(stn&&TOWN_KIND[stn.kind]){ const T=TOWN_KIND[stn.kind], run=()=>openTown(stn.city,T.tab); acts.push({of:stn,key:'E',label:T.w,say:T.w,ok:true,run},{key:'',more:1,label:PLACES[T.tab].n+' · '+T.v,ok:true,of:stn,run}); }   // (edits181)""")
cut("  else if(stn&&stn.kind==='shop'){ const T=SHOP_TRADE[stn.shop]||[]; if(!shopActs(stn,acts))","  else if(stn&&stn.kind==='altar')","  else if(stn&&stn.kind==='shop') counterActs(stn,acts);\n")
cut("const TOWN_KIND={","\n","const TOWN_KIND={board:{tab:'jobs',w:'Notices',v:'work'},market:{tab:'market',w:'Trade',v:'goods, crates'},bank:{tab:'bank',w:'Bank',v:'savings, loans'},coach:{tab:'travel',w:'Stable',v:'horses, carts, the coach'},guild:{tab:'guild',w:'Guild',v:'rank, skills, shops'}};   // (edits181)")
cut("  else if(stn&&stn.kind==='craft') CRAFT_TRADE[","  else if(stn&&stn.kind==='jail')","  else if(stn&&stn.kind==='craft') counterActs(stn,acts);\n")
r("acts.push({key:'E',label:'Work at the '+STATION_NAME[stn.kind]+(stn.kind==='anvil'?' · forge an iron pickaxe, an iron sword':' · tools, climbing gear, a paraglider'),ok:true,run:()=>toggleWheel('craft')});","acts.push({of:stn,key:'E',label:stn.kind==='anvil'?'Anvil':'Workbench',say:stn.kind==='anvil'?'Anvil':'Workbench',ok:true,run:()=>toggleWheel('craft')},{key:'',more:1,label:'Work at the '+STATION_NAME[stn.kind]+(stn.kind==='anvil'?' · forge an iron pickaxe, an iron sword':' · tools, climbing gear, a paraglider'),ok:true,of:stn,run:()=>toggleWheel('craft')});")
cut("const CRAFT_NAME={","// ============ what stands in a home ============","""const CRAFT_NAME={loom:'Loom',wheel:"Potter's wheel",quern:'Quern',larder:'Larder'};
const CRAFT_TRADE={
  loom:[{id:'cloth',ic:'quilt',n:'Cloth',label:'Weave 4 flax into cloth · sells for 5 coins',give:{fiber:4},get:{coins:5},b:'Weave'},{id:'lcloak',ic:'coat',n:'Warm cloak',now:'warm',s:'warmth',label:'Weave yourself a warm cloak · 6 flax · warmth full',give:{fiber:6},get:{warmth:1},b:'Weave'}],
  wheel:[{id:'pots',ic:'jar',n:'Pots',label:'Throw pots · 3 clay · sells for 4 coins',give:{clay:3},get:{coins:4},xp:{building:1},b:'Throw'}],
  quern:[{id:'grind',ic:'flour',n:'2 flour',label:'Grind 3 grain into 2 flour',give:{grain:3},get:{flour:2},b:'Grind'}],
  larder:[{id:'loaves',ic:'bread',n:'2 loaves',v:'+40 <small>food each</small>',label:"Buy from the family's stores · 3 coins · 2 bread",give:{coins:3},get:{bread:2}},{id:'lberries',ic:'berries',n:'3 berries',label:'Sell them 3 berries for 1 coin',give:{berries:3},get:{coins:1},b:'Sell'}],
};
""")
cut("function shopActs(st,acts){","// the shop front at each size, in your colours","")
cut("function renderShop(){\n  const el=$('shop-body');","// ---- in your place in the world ----","")
r("?'For sale · '+shopWorth(s)+' coins':''; }","?'For sale at the guild · '+shopWorth(s)+' coins':''; }")
r("  if(c==='KeyL'){ if(!$('shop').hidden){ hideOverlay('shop'); requestLock(); return; } const a=!anyOverlay()&&player.alive&&getActions().find(a=>a.key==='L'); if(a) a.run(); else toggleOverlay('place'); return; }   // (edits143, edits144)",
  "  if(c==='KeyL'){ toggleOverlay('place'); return; }   // (edits143; edits181: always and only your place in the world)")
r("  if(c==='KeyN'&&!anyOverlay()){ openGift(); return; }","  if(cardKeys(c,e)){ e.preventDefault(); return; }   // (edits181)\n  if(c==='KeyN'&&!anyOverlay()){ openGift(); return; }")
r("for(const o of ['wheel','realm','colony','mapview','place','shop']) $(o).hidden=true;","for(const o of ['wheel','realm','colony','mapview','place','shop','town','court']) if(o!==id) $(o).hidden=true;")
r("  for(const o of ['realm','colony','mapview']) $(o).hidden=true;\n  if(!$('pause').hidden||!$('death').hidden) return;\n  wheelTab=tab;","  for(const o of ['realm','colony','mapview','place','shop','town','court']) $(o).hidden=true;\n  if(!$('pause').hidden||!$('death').hidden) return;\n  wheelTab=tab;")
r("  const acts=getActions(); const lines=acts.map(","  const acts=getActions().filter(a=>!a.more); const lines=acts.map(")   # (edits181: more: what the one line opens)

# 3. the places round the square: one panel each. Their code (openTown, renderTown) is in parts/cards.js; the guild has its table there where the town has no guild hall
cut("function openTown(c,tab){ townCity=c; townTab=tab; showOverlay('town'); renderTown(); }","// the board, the trading post and the bank stand round each town's market square","")
r("kinds=['board','market','coach'].concat(c.kind!=='village'?['bank']:[]);","kinds=['board','market','coach'].concat(c.kind!=='village'?['bank']:[],c.houses.some(h=>h.kind==='guild')?[]:['guild']);   // (edits181: the guild last, so nothing else moves)")
r("at(0,3.4,-0.5,CGEO.box,'#8f877a',3,0.3,0.6); at(0,2.6,-0.62,CGEO.cyl,'#d9b040',0.5,0.08,0.5); }","at(0,3.4,-0.5,CGEO.box,'#8f877a',3,0.3,0.6); at(0,2.6,-0.62,CGEO.cyl,'#d9b040',0.5,0.08,0.5); }\n    else if(s.kind==='guild') guildProp(P,s);   // (edits181)")
r("market:['Trading post','buy · sell'],coach:['Coach house','travel'],board:['Notice board','jobs · bounties'],bank:['Bank','savings · loans'],guild:['Guild','work · learn'],","market:['Trading post','goods · crates'],coach:['Stable','horses · carts · coach'],board:['Notice board','work'],bank:['Bank','savings · loans'],guild:['Guild','rank · skills · shops'],")
r("hash2(ci*7+GOODS.indexOf(k),3,77)","hash2(ci*7+postIdx(k),3,77)")
r("  if(jobT<0.5) return; jobT=0;\n","  if(jobT<0.5) return; jobT=0; if(!$('town').hidden) renderTown();   // (edits181)\n")
r("""<div class="sheet" style="max-width:860px">    <div class="sheet-head"><h2 id="town-title">Town</h2><button class="btn" data-close="town">Close <kbd>Esc</kbd></button></div>""","""<div class="sheet" style="max-width:1180px">    <div class="sheet-head"><h2 id="town-title">Town</h2><button class="btn" data-close="town">Close <kbd>E</kbd></button></div>""")
r("""<div class="sheet" style="max-width:760px"><div class="sheet-head"><h2 id="shop-title">Shop</h2><button class="btn" data-close="shop">Close <kbd>L</kbd></button></div>""","""<div class="sheet" style="max-width:1180px"><div class="sheet-head"><h2 id="shop-title">Shop</h2><button class="btn" data-close="shop">Close <kbd>E</kbd></button></div>""")
# the same at the stable of an inn on the road; at a landing stage there is only the boat, and E takes it
cut("  if(st.kind==='stable'){ if(!innHas(st.inn)) acts.push(","  else if(st.kind==='dock')","  if(st.kind==='stable') counterActs(st,acts);   // (edits181)\n")
r("ok:(inv.coins||0)>=4,run:()=>takeBoat(st)});","ok:(inv.coins||0)>=4,of:st,say:'Hire boat',cost:{coins:4},run:()=>takeBoat(st)});")
r("coach:{icon:'🚌',name:'Coach house'}","coach:{icon:'🐴',name:'Stable'}")
# the covered market's two counters opened the trading post's list a second and a third time: the hall is where the town's own people buy
r("    else if(h.kind==='markethall'){ for(const lx of [-h.w/4,h.w/4]){ const p=rotL(h.x,h.z,h.ry,lx,0); L.push({kind:'market',x:p[0],z:p[1],y:h.y,city:c}); } }\n","")
# what of the guild's table one looks at (the lead's aim.js; the line it follows is as it was)
r("  for(const s of townSpots(c)) L.push({kind:s.kind,x:s.x,z:s.z,y:s.y,city:c});","  for(const s of townSpots(c)) L.push({kind:s.kind,x:s.x,z:s.z,y:s.y,city:c}); guildAim(c,L);")
# where the path sends you to buy a shop: the guild of the town whose stall is nearest
r("const stallAt=()=>{ const s=stallNear(); return s?{x:s.cx,z:s.cz}:null; };","const stallAt=()=>{ const s=stallNear(); if(!s) return null; const g=cityOf(player.x,player.z,0)===s.c?guildAt(s.c):gateOf(s.c); return g?{x:g.x,z:g.z}:{x:s.cx,z:s.cz}; };   // (edits181)")

# 4. people are hired at the guild, not in the realm's trade; a cart can be made to carry more
cut("    if(facVillagers(F.id).length>3) out.push({F,hire:true,","  }\n  return out;\n}\nfunction doTrade(o){","")
r("desc:'Level 1: barter and hire. Level 2: coins and the Mint. Every level improves prices.'","desc:'Level 1: barter. Level 2: coins and the Mint. Every level improves prices.'")
r("desc:'Barter with kingdoms at peace with you and hire their workers.'","desc:'Barter with kingdoms at peace with you.'")
r("if(C.crates.length>=CART_MAX){","if(C.crates.length>=cartMax()){")
r("const x=(i%2?0.35:-0.35), z=-0.72+Math.floor(i/2)*0.72, m=new THREE.Matrix4().setPosition(x,1.17,z);","const x=(i%2?0.35:-0.35), z=-0.72+Math.floor(i%6/2)*0.72, y=Math.floor(i/6)*0.66, m=new THREE.Matrix4().setPosition(x,1.17+y,z);")
r("const l=new THREE.Matrix4().setPosition(x,1.49,z);","const l=new THREE.Matrix4().setPosition(x,1.49+y,z);")

# 5. what you carry, bettered at the shops (KIT): half as strong as a gift for each step, and added to it
for a in ["0.1*gift('hide')","0.08*gift('build')","0.15*gift('arm')","0.2*gift('bounty')","0.07*gift('feet')","0.2*gift('belly')","0.25*gift('blood')","0.6*gift('mend')","0.3*gift('luck')","0.3*gift('eye')"]: r(a,a.replace('gift(','boon('))
r("player.riding?(sprint?17:11.5)","player.riding?(sprint?17:11.5)*(1+0.04*kit('ride'))")

# 6. building and making (B, C): the wheel's cards (renderWheel) are in parts/cards.js; so is learning (K)
cut("function renderWheel(){\n","function stanceOf(f){","")
cut("    // the research tree as a map of icons","  } else if(ptab==='trade'){","    h+=techPage();   // (edits181)\n")
r("  body.querySelectorAll('[data-tsel]').forEach(b=>b.addEventListener('click',()=>{ colony._sel=b.dataset.tsel; renderColony(); }));\n","")
cut("    for(const st of STATS){ const l=C.stats[st.id], next=STAT_COST[l+1], hb=hasWork(st.building);","    h+='</div><h3>Workplaces</h3>';","    h+=statCards();   // (edits181)\n")
r("h+='<p class=\"small\" style=\"margin:0\">'+(C.stats.trade>=2?'Prices in coins.':'Barter: goods for goods. Trade level 2 brings coins.')+' Kingdoms only trade with you while at peace.</p>';\n","")
cut("      offers.forEach((o,i)=>{ if(o.F!==lastF){","      body.innerHTML=h;\n      body.querySelectorAll('[data-offer]')","      offers.forEach((o,i)=>{ if(o.F!==lastF){ if(lastF) h+='</div>'; h+='<h3 style=\"margin-top:8px\"><span style=\"color:'+o.F.color+'\">■</span> '+esc(o.F.name)+'</h3><div class=\"tgrid\">'; lastF=o.F; } h+=offerCard(o,i); }); if(lastF) h+='</div>';\n")
r("""<section id="colony" class="overlay" hidden>
  <div class="sheet" style="max-width:920px">""","""<section id="colony" class="overlay" hidden>
  <div class="sheet" style="max-width:1180px">""")

# (two fires stood in one panel under one name: the fire of your land raised once, and the small one for warmth and meat)
r("campfire:{name:'Campfire',hp:60","campfire:{name:'Cooking fire',hp:60")
r("{id:'campfire',name:'Campfire',cost:","{id:'campfire',name:'Cooking fire',cost:")

# 7. the guide's table of the shops
cut("""  <table class="gtable"><tr><th>Shop</th><th>At its counter (E / G)</th></tr>""","  <h3>Workbenches, anvils and furnaces</h3>","""  <table class="gtable"><tr><th>Place</th><th>What is there</th></tr>${[['Notice board','work: jobs, bounties, tournaments'],['Trading post','goods, bought and sold; crates for your cart'],['Bank','savings and loans'],['Stable','horses, your cart, the coach'],['Tavern','a drink and the talk, a hot meal, dice, a room for the night'],['Guild','your rank, skills, workers for hire, shops for sale'],['Library',SHOP_TRADE.library[0].n],['School',SHOP_TRADE.school[0].n]].concat(Object.keys(SHOP_TRADE).filter(k=>!['tavern','library','school'].includes(k)).map(k=>[SHOP_NAME[k],SHOP_TRADE[k].filter(t=>!/^[56] /.test(t.n)).map(t=>t.n.toLowerCase()).concat(KIT_OF[k]?[KIT[KIT_OF[k]].n[0].toLowerCase()+' and better ('+KIT[KIT_OF[k]].w+')']:[]).join(', ')])).map(q=>`<tr><td>${q[0]}</td><td>${q[1]}</td></tr>`).join('')}</table>
""")

r("<td>Your place in the world · at a shop’s counter, buy it or see its ledger</td></tr>","<td>Your place in the world</td></tr>\n  <tr><td><kbd>1</kbd> to <kbd>9</kbd>, or the arrows and <kbd>Enter</kbd></td><td>The cards of the panel that is open</td></tr>")

# 8. the code, and its look
r("// ================= title & boot =================\n",rd('cards.js')+"\n// ================= title & boot =================\n")
r(".pane .cardx,.witem{background:rgba(255,255,255,.045)!important;",".pane .cardx{background:rgba(255,255,255,.045)!important;")
cut(".witem{position:relative;transform:none;width:auto!important;","\n/* gifts */","")
r(".witem{position:absolute;transform:translate(-50%,-50%);width:92px;display:flex;flex-direction:column;align-items:center;gap:3px;background:var(--sheet-2);border:1px solid var(--rule);border-radius:6px;padding:8px 4px;font-size:12px;text-align:center}\n.witem svg{width:30px;height:30px}\n","")
r(".witem .cost{font-size:11px;color:var(--muted);line-height:1.25;font-variant-numeric:tabular-nums}\n.witem .short{color:var(--bad)}\n.witem:hover:not(:disabled),.witem:focus-visible{border-color:var(--gold)}\n.witem:disabled{opacity:.5;cursor:not-allowed}.witem.new{border-color:var(--gold)!important}\n.witem.owned{opacity:.45}\n","")
r(".witem{border-width:2px!important;font-weight:700}\n","")
r(".card,.cardx,.tw-card,.save,.fac,.witem,.pane{border-radius:18px!important}",".card,.cardx,.tw-card,.save,.fac,.pane{border-radius:18px!important}")
r("#wheel .wheel{width:min(960px,100%);","#wheel .wheel{width:min(1180px,100%);")
r("#w-items{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:10px;padding:3px;min-height:0}\n#w-items .sec{grid-column:1/-1;font:800 15px var(--display);color:var(--gold);margin:6px 0 -3px}#w-items .sec:first-child{margin-top:0}\n","")
r("#artload{position:fixed;inset:0;z-index:90;",r"""/* cards: all there is to buy, build, raise and learn (edits181) */
#town-body,#shop-body,#w-items,.tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(206px,1fr));gap:12px;grid-auto-rows:max-content;align-content:start;padding:4px 6px 6px 4px;scrollbar-width:thin}
#w-items{overflow:auto;min-height:0;grid-template-columns:repeat(auto-fill,minmax(172px,1fr));gap:11px}
#town-title,#shop-title{flex:1;display:flex;align-items:center;gap:14px;font:800 32px/1 var(--display);min-width:0}#town-title>svg,#shop-title>svg{width:46px;height:46px;flex:none}#town-title small,#shop-title small{font:800 18px var(--body);color:var(--muted);margin-left:8px}#town-title em,#shop-title em{margin-left:auto;margin-right:6px;display:flex;align-items:center;gap:8px;font:800 26px/1 var(--body);color:var(--gold);font-variant-numeric:tabular-nums}#town-title em .ri,#shop-title em .ri{width:28px;height:28px}
#town .sheet-head,#shop .sheet-head{flex-wrap:nowrap;align-items:center}
.tch{grid-column:1/-1;display:flex;align-items:baseline;gap:12px;font:800 20px/1.1 var(--display);color:var(--gold);margin:8px 2px -3px}.tch:first-child{margin-top:0}.tch small{font:800 15px var(--body);color:var(--muted)}
.tl{position:absolute;left:1px;top:-29px;font:800 20px/1.1 var(--display);color:var(--gold);white-space:nowrap;pointer-events:none}.tl small{font:800 15px var(--body);color:var(--muted);margin-left:9px}.tc.lr{margin-top:31px}#town-body.six{grid-template-columns:repeat(auto-fill,minmax(172px,1fr))}.six .tc{padding-left:9px;padding-right:9px}
.tc{position:relative;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:7px;min-width:0;min-height:196px;padding:14px 12px 12px;border-radius:18px;border:2px solid rgba(255,226,170,.17);background:linear-gradient(180deg,#211c15,#14110c);color:#fff;text-align:center;font:800 16px/1.2 var(--body)}
.tc .pic{width:62px;height:62px;display:grid;place-items:center;position:relative;flex:none}.tc .pic svg{width:100%;height:100%;display:block;filter:drop-shadow(0 3px 5px rgba(0,0,0,.5))}.tc .pic.wd{width:100%;max-width:158px;height:auto;margin:-4px 0 -2px}.tc .pic .in{position:absolute;right:-9px;bottom:-5px;width:32px;height:32px;padding:3px;border-radius:50%;background:#14110c;border:1.5px solid rgba(255,205,95,.5)}
.tc .n{font:800 19px/1.12 var(--display);color:#fff}.tc .v{font:800 23px/1.05 var(--display);color:var(--gold);font-variant-numeric:tabular-nums}.tc .v small{font:800 15px var(--body);color:#d9cba8}.tc .v .ri{width:23px;height:23px;vertical-align:-4px}.tc .s{font:800 15px/1.2 var(--body);color:var(--muted)}
.tc .cost{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:auto}.tc .cost:empty{min-height:0}
.tcc{display:inline-flex;align-items:center;gap:5px;padding:4px 10px 4px 6px;border-radius:999px;background:rgba(255,210,77,.13);border:1.5px solid rgba(255,205,95,.55);color:#ffe3a0;font:800 17px/1 var(--body);font-variant-numeric:tabular-nums;white-space:nowrap}.tcc .ri{width:21px;height:21px;vertical-align:0}
.tcc.no{background:rgba(214,60,38,.2);border-color:#e0654c;color:#fff}.tcc.no em{font-style:normal;color:#ff9a86}
.tc .go,button.go{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:42px;box-sizing:border-box;border-radius:12px;border:1.5px solid rgba(255,226,170,.16);background:rgba(255,255,255,.05);color:#958b7a;font:800 19px/1 var(--display);padding:4px 8px 2px}
.tc.can{border-color:rgba(255,205,95,.72);background:linear-gradient(180deg,#332814,#1a150c)}.tc.can .go:not(:disabled){background:linear-gradient(180deg,#ffe07a,#f2ab27);border-color:#fff0b8;color:#1a1203;box-shadow:0 4px 0 #8f5d0c}button.tc{cursor:pointer;margin:0}button.tc:disabled{cursor:default}button.go{cursor:pointer}button.go:disabled{cursor:default;opacity:.5}
button.tc.can[data-on],.tgrid button.tc.can:hover,.tcol button.tc.can:hover{border-color:#ffe3a0;transform:translateY(-3px);box-shadow:0 0 0 3px rgba(255,205,95,.28),0 12px 28px rgba(255,190,60,.2)}.tc:focus,.tb button:focus,.go:focus,.give:focus{outline:none}button.tc.can{transition:transform .1s,border-color .1s,box-shadow .1s}button.tc.can:active{transform:translateY(0)}
.tc.off>*:not(.tl){opacity:.5}.tc.off{background:linear-gradient(180deg,#1a1712,#110f0b);border-color:rgba(255,226,170,.11)}.tc.own{border-color:rgba(127,179,106,.55)}.tc .ok{color:#8df07a;font:800 24px/1 var(--display);margin-top:auto}.tc.mine{border-color:rgba(127,179,106,.6);background:linear-gradient(180deg,#1f2417,#12140d)}.tc.mine>*:not(.tl),.tc.act>*:not(.tl){opacity:1}.tc.act{border-color:rgba(255,205,95,.4)}.tc.act .go{color:var(--gold)}.tc.gain .v{color:#8df07a}.tc.late{border-color:#e0654c}.tc.w2{grid-column:span 2}
.tc.lock{background:repeating-linear-gradient(135deg,#0d0c0a 0 12px,#100e0b 12px 24px);border:2px dashed rgba(255,226,170,.2);color:#cfc4ae}.pic.sil svg{filter:brightness(0) invert(1)!important;opacity:.13}.tc .q{position:absolute;left:0;right:0;top:12px;font:800 62px/1.05 var(--display);color:#c9a24a;text-shadow:0 2px 12px #000}.tc.shp.lock .pic{width:158px;height:92px}.tc.shp.lock .q{top:26px}
.why{display:flex;flex-direction:column;align-items:center;gap:1px;margin-top:auto;padding-bottom:4px;font:800 21px/1.12 var(--display);color:#f0e4c8}.why small{font:800 14px/1.2 var(--body);color:var(--muted)}
.tcb{display:block;width:100%;height:9px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;flex:none}.tcb i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#f2ab27,#ffe07a);transition:width .25s}.tc.lock .tcb{height:6px}.tc.lock .tcb i{background:#8d6b22}
.go[data-n]{position:relative}.tc[data-n]::before,.go[data-n]:not([data-n=""])::before{content:attr(data-n);position:absolute;left:9px;top:9px;min-width:23px;height:23px;box-sizing:border-box;display:grid;place-items:center;border-radius:7px;background:#000;border:1.5px solid rgba(255,205,95,.5);border-bottom-width:3px;color:var(--gold);font:800 14px/1 var(--body)}.pip{position:absolute;right:11px;top:13px;display:flex;gap:4px}.pip i{width:9px;height:9px;border-radius:3px;background:rgba(255,255,255,.17)}.pip i.on{background:var(--gold)}
.two{display:flex;gap:8px;width:100%}.give{border-radius:12px;border:1.5px solid rgba(255,226,170,.2);background:none;color:#cbbfa8;font:800 15px var(--body);padding:8px 14px;cursor:pointer}.give.big{grid-column:1/-1;justify-self:end;display:flex;align-items:center;gap:7px}
.tc.turn{animation:tcturn .95s cubic-bezier(.3,.9,.3,1)}@keyframes tcturn{0%{transform:perspective(700px) rotateY(180deg);filter:brightness(.3)}55%{transform:perspective(700px) rotateY(0);filter:brightness(1.6);box-shadow:0 0 44px rgba(255,205,80,.85)}100%{transform:perspective(700px);filter:none}}
/* the trading post's list: two goods a row, each with what you have, buy, sell */
.tr{grid-column:span 6;display:grid;grid-template-columns:38px minmax(0,1fr) 44px 146px 146px;align-items:center;gap:8px;padding:3px 9px;border-radius:13px;background:rgba(255,255,255,.04)}#town-body.post{grid-template-columns:repeat(12,minmax(0,1fr));gap:6px 12px}.tr.a{grid-column:1/span 6}#town-body.post .tc{grid-column:span 3}
.tr .pic{width:34px;height:34px}.tr .pic svg{width:100%;height:100%;display:block}.tr .n{font:800 18px/1.1 var(--display);color:#cfc4ae;min-width:0}.tr.has .n{color:#fff}.tr .n small{display:block;font:800 13px/1.2 var(--body);color:#8df07a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tr .hv{text-align:right;font:800 20px var(--body);color:#6f675a;font-variant-numeric:tabular-nums}.tr.has .hv{color:#fff}
.tb{display:flex;gap:6px;justify-content:flex-end}.tb button{height:37px;border-radius:11px;border:1.5px solid rgba(255,205,95,.6);background:rgba(255,205,95,.12);color:#ffe3a0;font:800 18px/1 var(--body);font-variant-numeric:tabular-nums;display:flex;align-items:center;justify-content:center;gap:6px;flex:1;padding:0 6px;cursor:pointer}.tb .q5{flex:0 0 52px;font-size:16px}.tb.sl button{border-color:rgba(141,205,110,.55);background:rgba(127,190,95,.13);color:#c9efb0}.tb button.no{opacity:.3;cursor:default}
.tr.hd{background:none;padding:0 9px;margin:9px 0 -4px;align-items:end}.tr.hd:nth-child(-n+2){margin-top:0}.tnm{grid-column:1/3;font:800 20px/1.1 var(--display);color:var(--gold)}.tr.hd .tb,.tr.hd .hv{font:800 14px/1.1 var(--body);color:var(--muted);justify-content:center}.tr.hd .hv{text-align:right}
/* your rank, at the guild */
.trank{grid-column:1/-1;display:flex;align-items:center;gap:20px;padding:12px 20px;border-radius:18px;border:2px solid rgba(255,205,95,.4);background:linear-gradient(90deg,#332814,#15120c)}.stp{display:flex;align-items:center;gap:10px;color:var(--gold)}.stp svg{width:48px;height:48px}.stp b{font:800 26px/1 var(--display);color:#fff}.stp.nx{color:#8d8474}.stp.nx b{color:#b8ad98;font-size:22px}.trank .mid{flex:1;display:flex;align-items:center;gap:12px;min-width:80px}.trank .mid em{font:800 17px var(--body);color:var(--gold);white-space:nowrap}.trank .tcb{height:13px;flex:1;width:auto}.trank .op{display:flex;gap:7px;flex-wrap:wrap}.trank .op i{font:800 15px var(--body);color:#ffe3a0;border:1.5px solid rgba(255,205,95,.35);border-radius:999px;padding:4px 12px}
/* a counter with few cards is a small panel; the card the arrows or the mouse are on; how many you carry; how the dice fell */
#shop-body.few{grid-template-columns:repeat(var(--n),minmax(0,226px));justify-content:center}
.tb button[data-on]{border-color:#fff0b8!important;box-shadow:0 0 0 3px rgba(255,205,95,.32)}.go[data-on]{border-color:#fff!important;box-shadow:0 0 0 4px rgba(255,224,122,.5),0 4px 0 #8f5d0c!important}.tb button[data-on]{background:rgba(255,205,95,.3)}.tb.sl button[data-on]{border-color:#d6f7c4!important;background:rgba(127,190,95,.32);box-shadow:0 0 0 3px rgba(127,190,95,.35)}.give[data-on]{border-color:#e0654c;color:#ff9a86}
.hvn{position:absolute;right:12px;top:12px;font:800 16px/1 var(--body);color:#d9cba8;font-variant-numeric:tabular-nums}.dc{display:flex;flex-direction:column;align-items:center;justify-content:center;font:400 36px/.86 var(--body);color:#fff}.dc i{font-style:normal;font-size:28px;color:#8d8474}
/* the wheel, the realm */
#w-items .tc{min-height:172px;padding:12px 9px 10px;gap:5px}#w-items .pic{width:52px;height:52px;color:var(--rc,var(--gold))}#w-items .n{font-size:17.5px}#w-items .v{font-size:18px}#w-items .v small{font-size:14px}#w-items .v .ri{width:20px;height:20px}#w-items .s{font-size:14px}#w-items .tcc{font-size:15.5px;padding:3px 8px 3px 5px;gap:4px}#w-items .cost{gap:4px}#w-items .go{min-height:34px;font-size:17px}#w-items .why{font-size:18.5px}#w-items .q{font-size:52px;top:11px}.tc.can.new{border-color:var(--gold);box-shadow:0 0 20px rgba(255,205,80,.35)}
.tcol{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;align-items:start}.tcol>div{display:flex;flex-direction:column;gap:11px}.tcol h3{margin:0;font-size:21px}.tcol .tc{width:100%;min-height:186px}.tcol-h{display:flex;align-items:center;gap:9px;font:800 18px var(--body);color:var(--muted)}.tcol-h b{font:800 30px/1 var(--display);color:var(--gold)}.tcol-h .pic,.tcol-h svg{width:34px;height:34px;display:block}.tcol-h em{margin-left:auto;font:800 19px var(--display);color:#f0e4c8}.kn{display:flex;flex-direction:column;gap:5px}.kn span{display:flex;align-items:center;gap:8px;font:800 16px var(--body);color:#d9d2c4}.kn u{margin-left:auto;text-decoration:none;color:#8df07a}
.cardx.tc{min-height:0;gap:6px}.cardx.tc h3{margin:0;font-size:20px}.cardx.tc .pic{color:var(--gold);width:52px;height:52px;margin-top:9px}.cardx.tc.can{border-color:rgba(255,205,95,.72)!important;background:linear-gradient(180deg,#332814,#1a150c)!important}.cardx.tc .meta{font-size:14.5px;line-height:1.25}.cardx.tc .pips{position:absolute;right:12px;top:12px;margin:0}.cardx.tc.lock .pic{opacity:.35}
@media (max-width:1100px){#town-body,#shop-body,.tgrid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:9px}.tc{min-height:168px;padding:11px 9px 9px;gap:5px}.tc .pic{width:48px;height:48px}.tc .n{font-size:17px}.tc .v{font-size:20px}.tcc{font-size:15px}.tr{grid-template-columns:28px minmax(0,1fr) 34px 108px 108px;gap:5px;padding:4px 6px}.tr .pic{width:26px;height:26px}.tr .n{font-size:15.5px}.tb button{height:34px;font-size:15.5px}.tb .q5{flex-basis:40px;font-size:14px}#w-items{grid-template-columns:repeat(auto-fill,minmax(146px,1fr))}.trank{gap:12px;padding:9px 14px}.trank .op{display:none}}
@media (max-width:820px){.tr,.tr.a{grid-column:1/-1}.tr.hd+.tr.hd{display:none}#town-body.post .tc{grid-column:span 6}.tcol{grid-template-columns:1fr 1fr}.trank{flex-wrap:wrap}}
@media (prefers-reduced-motion:reduce){.tc.turn{animation:none}button.tc.can[data-on]{transform:none}}
#artload{position:fixed;inset:0;z-index:90;""")

# a card wears its mark of being new only while the menu that first shows it stays open
r("  wheelTab=tab; showOverlay('wheel'); renderWheel();\n","  if($('wheel').hidden) TCV.fresh.clear(); wheelTab=tab; showOverlay('wheel'); renderWheel();\n")
