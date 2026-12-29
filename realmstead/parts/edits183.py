# The owner, 29 December: "The player should be able to create their own stable. At their stable, they should be able to upgrade, depending on their level and
# resources, their horse's. These upgrades for the horse should include the ability to walk through water or swim, to learn how to swim. And then the player should
# also be able to upgrade how high the horse can jump and how fast the horse can go. The player can also upgrade how much health the horse has and if it has armor or
# not, and what kind. ... If a player loses track of their horse while playing the game and decides to walk away from it, wherever it is, that horse will
# automatically return home. It will start walking on the pathway to get home. If this happens, another player can steal it. ... The owner should be able to upgrade
# how many horses they have the capacity to own to, with the maximum being 3 horses."
# What it is made of and how it all works: parts/stable.js.

# 1. The stable among the buildings you raise: a kind of its own, on level ground of your realm's land; anyone of a realm may, not its ruler alone.
r("function pushOut(e,withObjs){",rd('stable.js')+"\nfunction pushOut(e,withObjs){")
r("pasture:{name:'Farmhouse',hp:220}","pasture:{name:'Farmhouse',hp:220},stable:{name:'Stable',hp:240}")
r("farm:[13,17],pasture:[20,27],","farm:[13,17],pasture:[20,27],stable:[14.6,10],")
r("'claypit','farm','pasture','bakery','icecut','kiln','sawmill'","'claypit','farm','pasture','stable','bakery','icecut','kiln','sawmill'")
r("desc:'A paddock for animals you lead home. Two of a kind breed.'},","desc:'A paddock for animals you lead home. Two of a kind breed.'},\n  {id:'stable',name:'Stable',cost:{wood:40,stone:10},slots:0,desc:'A home for your horse. Here it learns to swim, to leap and to run.'},")
r("  bakery:'<svg viewBox=","  stable:'<svg viewBox=\"0 0 32 32\"><path d=\"M4 15L16 6l12 9v13H4z\" fill=\"#6b4f37\"/><path d=\"M2 16.5L16 5.5l14 11\" fill=\"none\" stroke=\"#b3965a\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M10 28V17h12v11z\" fill=\"#241a12\"/><path d=\"M14.2 26.5c-.6-3-.4-5 .7-6.400l-.5-2.200 1.700 1.200c2.700.7 4.200 2.700 4.600 5l-1.600 1.200-2-.9c-.4.800-.2 1.500.1 2.100z\" fill=\"#a8713f\"/><path d=\"M10 24.500h12\" stroke=\"#8a6744\" stroke-width=\"1.700\"/></svg>',\n  bakery:'<svg viewBox=")
r("['People',['market','school','healer','yard','barracks','warroom']]","['People',['stable','market','school','healer','yard','barracks','warroom']]")
r("    if(!playerRules()){ok=false;why='Only a ruler can build workplaces';}","    if(!playerRules()&&id!=='stable'){ok=false;why='Only a ruler can build workplaces';}\n    else if(id==='stable'&&(why=stableBad(x,z,face))) ok=false;")
r("  if(!player.fac||!playerRules()) return 'Found or rule a realm first';","  if(!player.fac||!playerRules()&&it.id!=='stable') return 'Found or rule a realm first';")
r("case 'build': if(mine&&ALLB.find(","case 'build': if((mine||d.type==='stable'&&fac)&&ALLB.find(")
r("    if(!net.guest()&&DIG_FIRST.has(type)){","    if(type==='stable') s.lvl=stalls(s);\n    if(!net.guest()&&DIG_FIRST.has(type)){")
r("  if(s.lad){ s.lad.live=false;","  if(s.type==='stable') stableDrop(s);\n  if(s.lad){ s.lad.live=false;")
# (trodden earth may have an outline of its own: under the stable's roof and before it)
r("function trod(K,x,z,rx,rz,c){","function trod(K,x,z,rx,rz,c,L){")
r("out=yFill(0,n-1,n-1,i=>{ const a=i/n*6.283185; return K.W(x+Math.cos(a)*rx*w(a),z+Math.sin(a)*rz*w(a)); })","out=L?L.map(p=>K.W(p[0],p[1])):yFill(0,n-1,n-1,i=>{ const a=i/n*6.283185; return K.W(x+Math.cos(a)*rx*w(a),z+Math.sin(a)*rz*w(a)); })")

# 2. Whose a horse is and what it knows: taming, taking, riding out of its box, buying, saving, the world's friends.
r("  if(!m.tamed){ if((inv.grain||0)<2) return; inv.grain-=2; renderRes(); m.tamed=true; m.owner=MY_ID; note('The horse takes the grain and lets you climb on. It is yours now.','#d8ae57'); }","  if(!horseMount(m)) return;")
r("  m.ridden=false; m.x=player.x; m.z=player.z; m.home={x:m.x,z:m.z}; m.moving=false;","  m.ridden=false; m.lv=null; m.x=player.x; m.z=player.z; m.home={x:m.x,z:m.z}; m.moving=false;")
r("  if(player.riding) return [{key:'E',label:'Dismount',ok:true,run:dismount}];","  if(player.riding) return [{of:player.riding,key:'E',label:'Dismount',say:'Get off',ok:true,run:dismount}];")
# (the line as it was, or as the one E button's edits187 has it: this file goes after that one)
_hz="  const hl=mobs.filter(m=>m.kind==='horse'&&!m.dead" if "  const hl=mobs.filter(m=>m.kind==='horse'&&!m.dead" in s else "  const hz=mobs.find(m=>m.kind==='horse'&&!m.dead"
cut(_hz,"  const t=nearestTower();","  horseActions(acts);\n")
r("  cartActions(acts); duelActions(acts); herdActions(acts);","  stableActions(acts); cartActions(acts); duelActions(acts); herdActions(acts);")
r("  inv.coins-=cost; const m=st.inn?innHire(st.inn):spawnAnimal('horse',st.x+1.5,st.z+1.5); m.tamed=true; m.owner=MY_ID; if(!buy) m.rentedTill=time+1;","  if(buy&&!horseRoom(MY_ID)){ floatText('No stall free'); return; }\n  if(net.guest()&&HTK.want) return; inv.coins-=cost; if(net.guest()){ horseSent(st,buy,cost); renderRes(); return; } const m=st.inn?innHire(st.inn):spawnAnimal('horse',st.x+1.5,st.z+1.5); m.tamed=true; m.owner=MY_ID; if(!buy) m.rentedTill=time+1; else horseNew(m,MY_ID);")
r("cargo:m.cargo,dest:m.dest,dg:m.kind==='dragon'","cargo:m.cargo,dest:m.dest,hr:m.kind==='horse'&&m.hr||undefined,rt:m.kind==='horse'&&m.rentedTill||undefined,dg:m.kind==='dragon'")
r("  for(const m of mobs) if(m.kind==='villager'){ const hut=structs.find(","  horsesLoad(d);\n  for(const m of mobs) if(m.kind==='villager'){ const hut=structs.find(")
r("lvl:s.lvl,herd:s.herd}))","lvl:s.lvl,herd:s.herd,mem:s.mem}))")
r("lvl:s.lvl,herd:s.herd&&typeof s.herd==='object'?cleanHerd(s.herd):undefined};","lvl:s.lvl,herd:s.herd&&typeof s.herd==='object'?cleanHerd(s.herd):undefined,mem:memClean(s.mem)};")

# 3. What it does when it is left (its own mind before the animals'), and the thief's before the soldiers'.
r("    if(m.tamed){ if(!m.home) m.home={x:m.x,z:m.z};","    if(m.tamed){ if(horseMind(m,dt)) return; if(!m.home) m.home={x:m.x,z:m.z};")
r("  if(m.stayT>0&&!m.goal&&m.think>0){ m.moving=false; return; }","  if(m.stayT>0&&!m.goal&&m.think>0&&!(m.kind==='horse'&&m.tamed)){ m.moving=false; return; }")
r("function soldierAI(m,dt){","function soldierAI(m,dt){\n  if(m.hm&&thiefMind(m,dt)) return;   // (edits183) after somebody's horse")
r("  workerFell(m); defenderFell(m); moraleBlow(m); herdFell(m);","  workerFell(m); defenderFell(m); moraleBlow(m); herdFell(m); horseFell(m);")
r("sndTick(dt); pouchTick(dt);","sndTick(dt); pouchTick(dt); stableTick(dt);")

# 4. Water and height: a horse goes as deep as it has learnt, swims at the water's face, and is where its rider is in a leap.
r("if(gN<-1.2&&gN<standH-0.01&&!frozen()&&deckAt(nx,nz)<-1e8&&!m.onLad&&waterHere(nx,gN,nz)){","if(gN<-1.2&&gN<standH-0.01&&!frozen()&&!horseSwims(m)&&deckAt(nx,nz)<-1e8&&!m.onLad&&waterHere(nx,gN,nz)){")
r("if(gN<-0.3&&gN<standH-0.01&&deckAt(nx,nz)<-1e8&&waterHere(nx,gN,nz)){","if(gN<(m.hr&&m.hr.l[0]?m.hr.l[0]>1?-99:-1.15:-0.3)&&gN<standH-0.01&&deckAt(nx,nz)<-1e8&&waterHere(nx,gN,nz)){")
r("function mobY(m){ return ","function mobY(m){ if(m.kind==='horse'){ const y=m.ridden?rideY(m):null; return y!==null?y:horseFloat(m,Math.max(bodyFloor(m,m.r),!m.pup&&m.standTop>-1e8?m.standTop:-1e9,deckAt(m.x,m.z))); } return ")
r("  m.y=Math.max(bodyFloor(m,m.r),LADS.length?ladderAt(m,m.y):-1e9);","  m.y=Math.max(bodyFloor(m,m.r),LADS.length?ladderAt(m,m.y):-1e9); if(m.kind==='horse') m.y=mobY(m);")

# (in its own box its saddle hangs on the pegs)
r("const steedTack=(R,m)=>!!(m.tack||m.ridden||m.tamed||(R.saddle&&R.saddle.visible))&&!R.cart;","const steedTack=(R,m)=>!!(m.tack||m.ridden||(m.tamed||(R.saddle&&R.saddle.visible))&&!horseBare(m))&&!R.cart;")
# 5. In the saddle: how fast, how high, how deep.
r("  let spd=player.riding?(sprint?17:11.5)*(1+0.04*kit('ride')):","  let spd=player.riding?(sprint?17:11.5)*(1+0.04*kit('ride'))*horseSpd(player.riding):")
r("  if(swimming){ spd=sprint?6.2:4.5;","  if(swimming){ spd=player.riding?(horseLv(player.riding,'swim')>2?(sprint?8:6.4):(sprint?4.2:3.4)):sprint?6.2:4.5;")
r("    else if(player.riding&&up&&sl>MAX_RIDE&&!(onBuilt&&g1<=player.y+0.4)){ blocked=true; player.blockedSteep=1.5; }","    else if(player.riding&&up&&sl>MAX_RIDE&&!(onBuilt&&g1<=player.y+0.4)&&!(g0<0.3&&g1<2.4&&horseLv(player.riding,'swim')>0)){ blocked=true; player.blockedSteep=1.5; }\n    else if(player.riding&&horseWet(player.riding,nx,nz)){ if(!horseWet(player.riding,nx,player.z)) nz=player.z; else if(!horseWet(player.riding,player.x,nz)) nx=player.x; else blocked=true; }")
r("    if(swimming||h.dead){ dismount(); }","    if(h.dead||(swimming&&!horseSwims(h))) horseThrow(h);")
r("    else { player.r=0.8; h.x=player.x; h.z=player.z;","    else { if(g0>0.2) h.dryAt=[player.x,player.z]; player.r=0.8; h.x=player.x; h.z=player.z;")
r("const k=swimming?0.75:0.3; player.x+=fl.dx*fl.speed*k*dt; player.z+=fl.dz*fl.speed*k*dt; } }","const k=swimming?0.75:0.3, cx=player.x+fl.dx*fl.speed*k*dt, cz=player.z+fl.dz*fl.speed*k*dt; if(!player.riding||!horseWet(player.riding,cx,cz)){ player.x=cx; player.z=cz; } } }")
r("ground<-1.3?Math.max(ground,Math.min(-1.05+Math.sin(performance.now()/650)*0.04,player.y+dt*4)):ground;","ground<-1.3?Math.max(ground,Math.min((player.riding?-1.3:-1.05)+Math.sin(performance.now()/650)*0.04,player.y+dt*4)):ground;")
r("&&!steepHere&&!player.sliding){ player.vy=8.6+0.15*(lvlOf(skills.athletics)-1);","&&!steepHere&&!player.sliding){ player.vy=player.riding&&player.riding.kind==='horse'?Math.sqrt(48*HLEAP[horseLv(player.riding,'jump')])+0.05*(lvlOf(skills.athletics)-1):8.6+0.15*(lvlOf(skills.athletics)-1);")
r("  player.lpx=player.x; player.lpz=player.z; if(player.grounded) player.lf=player.y;","  player.lpx=player.x; player.lpz=player.z; if(player.grounded) player.lf=player.y; if(player.riding&&player.riding.kind==='horse') player.riding.y=player.y;   // (edits183) under you in a leap and in the water")
r("  dmg*=(colony&&colony.armor)||1; if(colony&&colony.tech&&colony.tech.armour) dmg*=0.85; player.hp-=dmg;","  if(!drain&&player.riding&&player.riding.kind==='horse'&&!(ctx&&ctx.kind==='fall')&&!/^(Raw|You starved|The cold)/.test(cause||'')) dmg=horseBlow(player.riding,dmg);   // (edits183)\n  dmg*=(colony&&colony.armor)||1; if(colony&&colony.tech&&colony.tech.armour) dmg*=0.85; player.hp-=dmg;")
r("else { R.mov=!!m.moving||m.swing>0; if(!beastStep(R,m,dt)){ animAnimal(R,m,dt); rigFlash(R,m.hurt>0); }","else { R.mov=!!m.moving||m.swing>0; if(!beastStep(R,m,dt)){ animAnimal(R,m,dt); rigFlash(R,m.hurt>0); } if(m.kind==='horse'&&(m.hr||R.bard)){ horseDress(R,m); horsePose(R,m,dt); }")

# 6. Online: the host keeps every horse; its record goes with it, and friends ask for what they do with theirs.
r("m.archer?1:0,m.slot|0]);\n  return e;\n}","m.archer?1:0,m.slot|0]);\n  if(m.kind==='horse'&&m.tamed&&(m.hr||m.rentedTill)) e[9]=hrOut(m);   // (edits183)\n  return e;\n}")
r("    m.seen=now;\n    if(player.riding===m) return;","    m.seen=now;\n    if(kind==='horse') hrRead(m,e[9]);   // (edits183)\n    if(player.riding===m){ if(kind==='horse'){ m.hp=hp; if(ex&&ex[1]&&ex[1]!==MY_ID&&!(m.onT>now)){ m.ridden=false; m.owner=ex[1]; player.riding=null; } } return; }")
r("if(player.riding===m){ player.riding=null; }","if(player.riding===m){ if(m.kind==='horse'&&died){ m.dead=true; horseThrow(m); } player.riding=null; }")
r("      if(d.on){ if(m.tamed&&m.owner&&m.owner!==uid) return; m.tamed=true; m.owner=uid; m.ridden=uid;","      if(d.on){ if(m.tamed&&m.owner&&m.owner!==uid){ if(!horseOpen(m,uid)||!horseRoom(uid)) return; horseTake(m,uid); } else if(!m.tamed||!m.owner){ if(!horseRoom(uid)) return; m.tamed=true; m.owner=uid; m.hr=null; horseNew(m,uid); } m.lv=null; m.onT=performance.now()+3000; m.offT=0; m.ridden=uid;")
r("      else { m.ridden=false; if(d.x!==undefined){ m.x=+d.x; m.z=+d.z; }","      else { if(m.owner!==uid) return; m.ridden=false; m.lv=null; m.onT=0; m.offT=performance.now()+2000; if(d.x!==undefined){ m.x=+d.x; m.z=+d.z; }")
r("    case 'penup': {","    case 'hup': case 'hwear': case 'hlet': case 'hcall': case 'hhit': case 'hbuy': case 'stup': horseReq(d,uid); return;   // (edits183)\n    case 'penup': {")
r("+'|'+(s.lvl||'')+'|'+(s.herd?JSON.stringify(s.herd):''); }","+'|'+(s.lvl||'')+'|'+(s.herd?JSON.stringify(s.herd):'')+(s.mem?JSON.stringify(s.mem):''); }")
r("lvl:s.lvl||undefined,herd:s.herd||undefined}; }","lvl:s.lvl||undefined,herd:s.herd||undefined,mem:s.mem||undefined}; }")
r("herd:d.herd&&typeof d.herd==='object'?cleanHerd(d.herd):undefined};","herd:d.herd&&typeof d.herd==='object'?cleanHerd(d.herd):undefined,mem:memClean(d.mem)};")
r("  if(s.type==='pasture'){ if(d.herd&&typeof d.herd==='object')","  if(s.type==='stable'){ s.mem=memClean(d.mem); const lv=clamp(d.lvl|0||1,1,3); if(lv!==stalls(s)){ s.lvl=lv; rebuildStruct(s); } }\n  if(s.type==='pasture'){ if(d.herd&&typeof d.herd==='object')")
# (a friend's horse in the saddle goes as fast as it has learnt, and is at its rider's height)
r("m.speedNow=a.moving?(a.sprint?17:11.5):0; if(a.moving) m.walk+=(a.sprint?17:11.5)*dt*0.55;","m.speedNow=a.moving?(a.sprint?17:11.5)*horseSpd(m):0; if(a.moving) m.walk+=(a.sprint?17:11.5)*dt*0.55;")

# 7. Its page: the horses' own pictures over the cards of what they can learn (cards, keys and marks as at a counter, parts/cards.js).
r("""<section id="shop" class="overlay" hidden>""","""<section id="stable" class="overlay" hidden><div class="sheet" style="max-width:1180px"><div class="sheet-head"><h2 id="stable-title">Stable</h2><button class="btn" data-close="stable">Close <kbd>E</kbd></button></div><div id="stable-body" class="tgrid"></div></div></section>\n<section id="shop" class="overlay" hidden>""")
for a,b in [("#town-title,#shop-title{","#town-title,#shop-title,#stable-title{"),("#town-title>svg,#shop-title>svg{","#town-title>svg,#shop-title>svg,#stable-title>svg{"),("#town-title small,#shop-title small{","#town-title small,#shop-title small,#stable-title small{"),
            ("#town-title em,#shop-title em{","#town-title em,#shop-title em,#stable-title em{"),("#town-title em .ri,#shop-title em .ri{","#town-title em .ri,#shop-title em .ri,#stable-title em .ri{"),("#town .sheet-head,#shop .sheet-head{","#town .sheet-head,#shop .sheet-head,#stable .sheet-head{")]: r(a,b)
r("/* a shop's ledger, and your shops on your place in the world (edits144) */","""/* your stable (edits183) */
#stable-title em .ri+.ri,#stable-title em .ri:not(:first-child){margin-left:12px}#stable-body{grid-template-columns:repeat(6,minmax(0,1fr))}#stable-body .tc{padding-left:9px;padding-right:9px}#stable-body .tc .v small{display:block;margin-bottom:2px}
.tc.sth{padding:8px 8px 10px;min-height:0;justify-content:flex-start;font-family:inherit}button.tc.sth{cursor:pointer}.sth .hpc{display:grid;place-items:center;width:100%;aspect-ratio:1200/590;border-radius:12px;overflow:hidden;background:#17130e}.sth .hpc img{width:100%;height:100%;object-fit:cover;display:block}.sth .hpc svg{width:26%;opacity:.55}.tc.sth::before{z-index:1}
.sth .n{font-size:23px!important;margin-top:2px}.sth .n small{font:800 15px var(--body);color:var(--muted);margin-left:9px}.tc.sth.mine{border-color:var(--gold);background:linear-gradient(180deg,#332814,#1a150c)}.tc.sth.own{border-color:rgba(255,226,170,.17)}.tc.sth.own .hpc img{filter:brightness(.72)}button.tc.sth[data-on] .hpc img{filter:none}.tc.nxt{justify-content:center}.tc.nxt .pic{width:92px;height:92px}
.stw{grid-column:1/-1;display:flex;gap:8px;align-items:center}.stw button{border-radius:12px;border:1.5px solid rgba(255,226,170,.2);background:none;color:#cbbfa8;font:800 16px var(--body);padding:8px 16px;cursor:pointer}.stw button.on{border-color:var(--gold);color:var(--gold);background:rgba(255,205,95,.08)}.stw .lg{margin-left:auto;opacity:.75}.stw button[data-on]{box-shadow:0 0 0 3px rgba(255,205,95,.28)}.stw button:focus{outline:none}
@media (max-width:820px){#stable-body{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* a shop's ledger, and your shops on your place in the world (edits144) */""")
r("if(id==='shop') renderShop();","if(id==='shop') renderShop(); if(id==='stable') stableDraw();")
r("const tcPan=()=>['town','shop','wheel'].find(","const tcPan=()=>['town','shop','wheel','stable'].find(")
r("for(const id of ['town','shop','wheel']) tcBox(id).addEventListener('mousemove',","$('stable-body').addEventListener('click',stableClick);\nfor(const id of ['town','shop','wheel','stable']) tcBox(id).addEventListener('mousemove',")
# (the lists of pages, each as it was or with edits187's menu in front: the stable's page is one more; and Tab closes it there)
for a in ["for(const id of ['gift','guide','wheel','realm','colony','mapview','town','court','place','shop']) if(!$(id).hidden)","for(const id of ['realm','colony','mapview','wheel','town','court','place','shop']) $(id).addEventListener(",
          "const big=['guide','realm','colony','mapview','town','court','wheel','gift','place','shop']","for(const o of ['wheel','realm','colony','mapview','place','shop','town','court']) if(o!==id)","for(const o of ['realm','colony','mapview','place','shop','town','court']) $(o).hidden=true;"]:
    if a not in s: a=a.replace("['","['menu','",1)
    r(a,a.replace("']","','stable']",1))
_tab="for(const id of ['guide','wheel','realm','colony','mapview','town','court','place','shop']) if(!$(id).hidden)"
if _tab in s: r(_tab,_tab.replace("']","','stable']",1))
# (E held on nothing calls your horse: edits187 knows when nothing lies under your look)
if "function aimDown(){" in s: r("const L=AIM.acts; if(!L.length) return; if(L.length<2)","const L=AIM.acts; if(!L.length){ HCALL.go=1; return; } if(L.length<2)")
r("'gift','place','shop'].some(id=>!$(id).hidden); }","'gift','place','shop','stable'].some(id=>!$(id).hidden); }")
r("  inst(trkMesh().material);","  inst(trkMesh().material); stableWarm(L,g,tex);   // (edits183) horses' armour, the names over the boxes, the horses' pictures")
# (getting off reaches the host before the rider is seen on foot: for two seconds what is seen does not count; and nobody is seen on another's horse)
r("const m=mobs.find(x=>x.id===a.ride&&x.kind==='horse'&&!x.dead); if(m){ m.ridden=a.uid||true;","const m=mobs.find(x=>x.id===a.ride&&x.kind==='horse'&&!x.dead); if(m&&!(m.offT>performance.now())&&(!m.owner||m.owner===a.uid)){ m.ridden=a.uid||true;")
