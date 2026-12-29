# The owner, 29 December: "I also want you to find a better way for the caravans on the horses. They look stupid and I don't want the caravans to go off mountain
# tops. They'll be traveling between cities or through cities to go to other places or towns where they are giving merchandise, depending on the amount of stuff
# that they have, they should have more cards on them as well ... you can upgrade how fast are caravans move through the land how much armor they have and how
# much it takes to take it down". (parts/caravan.js; the horses' harness: harnessCut in parts/stable.js)
cut("function sendCaravan(fac,from,to,cargo,dest){","function spawnCaravan(",'')
cut("function spawnCaravan(","const ESC_SLOTS=",'')
# guards ahead of the team, beside the wagon and behind it (the place is that of the horses; the wagon's tail is 5.2 m behind them)
r("const ESC_SLOTS=[[-1.9,1.2],[1.9,1.2],[-1.9,-3.2],[1.9,-3.2],[0,3.4],[0,-5],[-2.7,-1],[2.7,-1],[-1.4,-6.2],[1.4,-6.2]];","const ESC_SLOTS=[[-1.05,4.1],[1.9,-3.4],[-1.9,-3.4],[1.05,4.1],[-1.0,-6.7],[1.0,-6.7],[-1.95,-0.3],[1.95,-0.3],[-1.95,-5.3],[1.95,-5.3]];")
cut("function trafficTick(){","// whose road this is: the nearest kingdom","")
cut("function spawnTraffic(h){\n  for(let tries=0;tries<10;tries++){","function cargoText(cargo)","")
r("function arriveCaravan(m){ if(m.dead) return; m.arrived=true; m.dead=true; scene.remove(m.rig.g); deliverCargo(m.cargo,m.dest); }\n","")
r("const ESC_SLOTS=[[-1.05,",rd('caravan.js')+"\nconst ESC_SLOTS=[[-1.05,")
# drawn: a wagon with its team, once a frame; whoever drives it sits up there
r("  for(const m of mobs){\n    if(m.dead) continue;\n    const R=m.rig; R.g.position.set(m.x,m.y,m.z);","  for(const m of mobs){\n    if(m.dead) continue;\n    if(m.kind==='caravan'){ wagPose(m,dt); continue; }\n    const R=m.rig; R.g.position.set(m.x,m.y,m.z);")
r("  if(cwOn) crowdSend();\n  beastsTick(dt);","  if(cwOn) crowdSend();\n  wagsTick(dt); beastsTick(dt);")
r("function villagerAI(m,dt){\n","function villagerAI(m,dt){\n  if(m.role==='driver'&&m.seat&&wagDrive(m)) return;\n")
# it holds you
r("  // building blocks\n  if(blocks.size&&ey!==undefined) blockPush(e,ey);\n}","  // building blocks\n  if(blocks.size&&ey!==undefined) blockPush(e,ey);\n  if(e===player&&WAG.near.length) wagHold(e);\n}")
# struck and robbed
r("  m.hp-=dmg; m.hurt=0.2;\n","  if(m.kind==='caravan'){ if(m.arm) dmg*=m.arm; wagHit(m); }\n  m.hp-=dmg; m.hurt=0.2;\n")
r("  if(byPlayer===true){ const a=Math.atan2(m.x-player.x,m.z-player.z); m.x+=Math.sin(a)*0.5; m.z+=Math.cos(a)*0.5; }","  if(byPlayer===true&&m.kind!=='caravan'){ const a=Math.atan2(m.x-player.x,m.z-player.z); m.x+=Math.sin(a)*0.5; m.z+=Math.cos(a)*0.5; }")
r("  beastDie(m); m.dead=true; m.killed=true; scene.remove(m.rig.g);\n","  if(m.kind==='caravan') wagRob(m); else beastDie(m); m.dead=true; m.killed=true; scene.remove(m.rig.g);\n")
r("function strikeFeel(m,S,done){ if(S.heavy||S.crit){","function strikeFeel(m,S,done){ if(m.kind==='caravan'){ const p=wagNear(m,player.x,player.z); wagStrike(m,p,S,done); return; } if(S.heavy||S.crit){")
r("consider(m.x,m.z,m.kind==='horse'?0.9:Math.max(0.6,m.r||0.6),m,'mob',civilian(m)?0.8:0);","{ const P=m.kind==='caravan'&&Math.abs(m.x-player.x)+Math.abs(m.z-player.z)<16?wagNear(m,player.x,player.z):null; consider(P?P[0]:m.x,P?P[1]:m.z,m.kind==='horse'?0.9:Math.max(0.6,m.r||0.6),m,'mob',m.role==='driver'?1.2:civilian(m)?0.8:0); }")
# found, saved and loaded, told to friends
r("  bridgesClear(); roads=[];","  wagsClear(); bridgesClear(); roads=[];")
r("mobs:mobs.filter(m=>!m.dead&&!m.traffic&&","wagons:wagSave(), mobs:mobs.filter(m=>!m.dead&&!m.traffic&&m.kind!=='caravan'&&")
r("if(m.kind===\"caravan\"){ if(m.route&&m.route.length>=4) spawnCaravan(m.fac,pairs(m.route),0,m.cargo||{},m.dest||null,{escorts:2}); continue; }","if(m.kind===\"caravan\"){ wagLoadAll([{f:m.fac,r:m.route,c:m.cargo||{},d:m.dest}]); continue; }")
r("  horsesLoad(d);\n","  horsesLoad(d); wagLoadAll(d.wagons);\n")
r("else if(m.kind==='caravan') e.push(m.cargo||{});","else if(m.kind==='caravan') e.push([m.cargo||{},m.size==='cart'?1:m.size==='strong'?2:0,m.lv?m.lv[1]:0]);")
r("m=spawnCaravan(fac&&facById[fac]?fac:null,[[x,z]],0,ex&&typeof ex==='object'&&!Array.isArray(ex)?ex:{},null);","m=spawnCaravan(fac&&facById[fac]?fac:null,[[x,z]],0,Array.isArray(ex)?ex[0]||{}:ex||{},null,{pup:true,id,size:['wagon','cart','strong'][Array.isArray(ex)?ex[1]|0:0]||'wagon',pl:Array.isArray(ex)?ex[2]|0:0});")
r("    if(kind==='villager'&&ex){ m.jobId=ex[0]||0; tyPup(m,bits,ex); }","    if(kind==='villager'&&ex){ m.jobId=ex[0]||0; tyPup(m,bits,ex); }\n    if(kind==='caravan'&&Array.isArray(ex)){ const j=JSON.stringify(ex[0]); if(j!==m.cj){ m.cj=j; m.cargo=ex[0]||{}; } }")
r("if(died) burst(m.x,m.y+1,m.z,m.fac&&facById[m.fac]?facById[m.fac].color:'#8a2a2a',14); m.dead=true;","if(died) burst(m.x,m.y+1,m.z,m.fac&&facById[m.fac]?facById[m.fac].color:'#8a2a2a',14); if(died&&m.kind==='caravan'){ m.killed=true; wagRob(m); } m.dead=true;")
# (people who stand too close are pushed apart: a wagon is not)
r("if(a.dead||!a.fac||a.pose||a.onLad) continue;","if(a.dead||!a.fac||a.pose||a.onLad||a.kind==='caravan') continue;",2)
# ---- your own caravans: three lines of three steps, as cards where a town keeps its horses and carts ----
r("  ride:{at:'stable',ic:'saddle',","""  wgspeed:{at:'wgspeed',ic:'cart',n:['Greased axles','Iron tyres','Oak springs'],fx:n=>'+'+n*20+'%',w:'caravan speed',c:[{coins:20,iron:4},{coins:60,iron:10},{coins:160,steel:6}]},
  wgarm:{at:'wgarm',ic:'shield',n:['Heavy boards','Iron straps','Iron plates'],fx:n=>'−'+[0,20,35,50][n]+'%',w:'harm to caravans',c:[{coins:20,planks:10},{coins:60,iron:14},{coins:170,steel:10}]},
  wgstr:{at:'wgstr',ic:'crate',n:['Stout frame','Braced frame','Great frame'],fx:n=>'×'+[1,1.5,2.1,3][n],w:'caravan strength',c:[{coins:18,wood:24},{coins:55,planks:16},{coins:150,planks:30,iron:10}]},
  ride:{at:'stable',ic:'saddle',""")
r("  const known=S.visited.map(i=>CITIES[i]).filter(o=>o&&o!==c), D=o=>Math.hypot(o.anchor.x-player.x,o.anchor.z-player.z); out.push(tcHead('coach','Coach'));","  out.push(tcHead('wagons','Your caravans')); if(!player.fac||!playerRules()||!hasWork('market')) out.push(tcard({id:'wg',ic:cic('cart'),st:'lock',why:!player.fac||!playerRules()?['Fire','Torch']:['Market','Yours first']})); else for(const q of wagCards()) out.push(tcard(q.up?Object.assign(q,{a:{'data-cart':q.up}}):q));\n  const known=S.visited.map(i=>CITIES[i]).filter(o=>o&&o!==c), D=o=>Math.hypot(o.anchor.x-player.x,o.anchor.z-player.z); out.push(tcHead('coach','Coach'));")
r("else if(d.cart==='grow') cartGrow(); else {","else if(d.cart==='grow') cartGrow(); else if(KIT[d.cart]) kitUp(d.cart); else {")
# (whoever trades sends their levels along: the wagons of that trade go by them, both ways)
r("net.req({op:'trade',fid:o.F.id,give:o.give,get:o.get,hire:!!o.hire,mk:mk?mk.id:0});","net.req({op:'trade',fid:o.F.id,give:o.give,get:o.get,hire:!!o.hire,mk:mk?mk.id:0,lv:wagLv()});")
r("tradeHost(o.F,o.give,o.get,!!o.hire,mk,MY_ID,player.fac);","tradeHost(o.F,o.give,o.get,!!o.hire,mk,MY_ID,player.fac,wagLv());")
r("function tradeHost(F,give,get,hire,mk,uid,fac){","function tradeHost(F,give,get,hire,mk,uid,fac,lv){ lv=wagLvOk(lv);")
r("sendCaravan(F.id,cap,mk,inbound,{player:uid});","sendCaravan(F.id,cap,mk,inbound,{player:uid},lv);")
r("sendCaravan(fac,mk,cap,outbound,{fac:F.id});","sendCaravan(fac,mk,cap,outbound,{fac:F.id},lv);")
r("tradeHost(T,d.give||{},d.get||{},!!d.hire,S(d.mk),uid,fac); return; }","tradeHost(T,d.give||{},d.get||{},!!d.hire,S(d.mk),uid,fac,d.lv); return; }")
r("function prewarm(){ if(window.__noDraw||!running) return; const t0=performance.now(); try{ pilePrep(); }catch(e){ console.error(e); }","function prewarm(){ if(window.__noDraw||!running) return; const t0=performance.now(); try{ pilePrep(); wagWarm(); }catch(e){ console.error(e); }")
