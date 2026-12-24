# edits138: contentment. One number from 0 to 100 for every realm, worked out once a game day from what its ruler controls:
# its stores, its wars and how they went, how its people are treated, their room, their leisure, what it spends on war
# against what it spends on its community, and whether its army is paid. The number decides who fights: below 25 neither
# its soldiers nor its people, from 25 to 49 both but weary (blows x0.8, morale holds less), from 50 at full strength; its
# people (villagers) only inside its own walls. Soldiers are paid half a coin a man a day; an army unpaid more than two days
# lays down its arms. The chapel, library, flower shop and statue give leisure; the library raises Intellect (each level:
# 6% more from every workplace). A guest ruler's court now turns its day on the guest's own page (mood and taxes moved
# only on the host before).

BLOCK = r"""
// (edits138) contentment: below 25 no one fights for a realm, from 25 to 49 they fight weary, from 50 at full strength
const CONTENT_REFUSE=25, CONTENT_FULL=50, WEARY=0.8, CONTENT_BASE=60, CONTENT_RATE=0.3, ARMY_PAY=0.5, BAND_COL=['#d0614f','#c98a3a','#d8ae57'];
const MEALS={bread:3,cooked:2,milk:1,eggs:1,meat:1.5,grain:1,flour:1.5,berries:0.5,mushrooms:0.5}, MEAL_GROUPS=[['bread','flour','grain'],['meat','cooked','milk','eggs'],['berries','mushrooms']];
const COMMUNAL={chapel:20,library:15,florist:10,statue:10,market:10,bakery:10,school:8,healer:8}, LEISURE4=new Set(['chapel','library','florist','statue']);
const TOWN_PLACES={cathedral:40,chapel:20,markethall:15,guild:10}, TOWN_VALUE={cathedral:400,chapel:115,markethall:150,guild:120}, WAR_BUILDS=new Set(['barracks','yard','ram','ladder','trebuchet']);
const BV={}, buildValue=id=>{ if(BV[id]!==undefined) return BV[id]; const b=ALLB.find(b=>b.id===id); let v=0; if(b&&b.cost) for(const k in b.cost) v+=b.cost[k]*(VALUE[k]||1); return BV[id]=v; };
const citizensOf=fid=>mobs.filter(m=>m.kind==='villager'&&!m.dead&&m.fac===fid&&!m.hiredUntil&&!m.hiredFrom&&!m.traffic&&!m.envoy);
// your realm is gone: no realm, or your own fallen (its last fire out); lighting or taking a fire then founds it anew
const realmGone=()=>!player.fac||player.fac===MY_REALM&&!!facById[MY_REALM]&&!!facById[MY_REALM].fallen;
function moodOf(fid){ if(rulesFac(fid)&&colony&&colony.court) return colony.court.mood; const F=facById[fid]; return F&&typeof F.md==='number'?F.md:62; }
function bandOf(fid){ if(!fid||fid===OUT) return 2; const m=Math.round(moodOf(fid)); return m<CONTENT_REFUSE?0:m<CONTENT_FULL?1:2; }
// an army goes unpaid: yours from your own purse; another player's while they are in the world (an away realm counts as paid)
function unpaid(fid){ if(!fid||fid===OUT) return false; if(rulesFac(fid)&&colony) return !!colony.unpaid; const F=facById[fid]; if(!F||!F.up) return false; return humanRealm(F)?net.avatars.some(a=>!a.gone&&a.fac===fid):true; }
const armyWill=fid=>{ const b=bandOf(fid); return b===0||unpaid(fid)?0:b===1?WEARY:1; };
// rulers, their guard and duellists fight for their own lives whatever their people feel; outlaws have no people
const willing=m=>m.kind==='king'||!!m.kg||!!m.duelist||!m.fac||m.fac===OUT||armyWill(m.fac)>0;
const willMul=a=>(!a||a===player||a.isAvatar||!a.fac||a.fac===OUT||a.kind==='king'||a.kg||a.duelist)?1:(bandOf(a.fac)===1?WEARY:1);
// the men a realm keeps under arms: its host (or an AI realm's garrison), the guards at its fires, its armies on the march
function menOf(fid){ const F=facById[fid]; if(!F) return 0; const ai=!humanRealm(F); let n=ai?Math.floor(F.garrison||0):Math.floor((troopsOf(fid)||{}).army||0);
  for(const t of towers) if(t.fac===fid&&!(ai&&t.isCapital)) n+=Math.max(0,(t.guard||0)-(t.reserve||0));
  for(const a of armies) if(a.fac===fid&&!a.gone) n+=Math.floor(a.n); return n; }
// a battle's record: a fire taken or lost, an army broken, a siege failed, a raid beaten off (the outlaws keep none)
function battleWon(w,l){ if(!w||!l||w===l) return; const W=w!==OUT&&facById[w], L=l!==OUT&&facById[l]; if(W){ W.wl=W.wl||[0,0]; W.wl[0]++; } if(L){ L.wl=L.wl||[0,0]; L.wl[1]++; } }
// the census: whole-number parts, each a ratio to the realm's people, so a hamlet of two and a city of a hundred live by one rule
function contentParts(fid){
  const P={res:0,wars:0,record:0,treat:0,room:0,acts:0,spend:0,pay:0,hungry:false,crush:false};
  const F=facById[fid]; if(!F) return P;
  const own=rulesFac(fid)&&!!colony, health=own&&colony.stats?(colony.stats.health||0):0;
  const N=citizensOf(fid).length, fires=towers.filter(t=>t.fac===fid);
  // 1. stores: days of food, its variety, the purse
  const stock=own?inv:(F.stock||{});
  P.hungry=own?!!colony.hungry:!!F.hungry;
  if(P.hungry) P.res=-20;
  else {
    let food=0; for(const k in MEALS) food+=(stock[k]||0)*MEALS[k];
    const need=own?N*(1-0.15*health)+guardFood(fid)*25:N+menOf(fid)*0.5;
    if(need>0){ const d=food/need; P.res=d<1?-4:d<3?0:d<7?3:6; }
    let g=0; for(const G of MEAL_GROUPS) if(G.some(k=>(stock[k]||0)>=5)) g++;
    P.res+=g>=3?4:g>=2?2:0;
  }
  if(N>=6){ const purse=own?(inv.coins||0)+(colony.bank||0):(F.res||0); P.res+=purse>=5*N?2:purse<=0?-2:0; }
  // 2. wars: each kingdom it fights, and an enemy army at its fires
  let w=0; for(const o of factions) if(o.id!==fid&&o.id!==OUT&&!o.fallen&&atWar(fid,o.id)) w++;
  P.wars=-4*Math.min(3,w);
  if(fires.length&&armies.some(a=>!a.gone&&a.state!=='home'&&a.fac!==fid&&atWar(a.fac,fid)&&fires.some(t=>Math.hypot(t.x-a.x,t.z-a.z)<300))) P.wars-=4;
  // 3. battles won and lost (defeats weigh more, both fade)
  if(F.wl) P.record=clamp(Math.round(2*F.wl[0]-3*F.wl[1]),-12,8);
  // 4. how its people are treated: taxes and the Chancellor (a realm a player rules)
  if(own){ const C=courtState(); if(C){ P.treat=TAXES[C.tax].mood+seatSkill('chancellor'); P.crush=C.tax===3; } }
  // 5. room: the land its fires hold for each of its people, and a roof over each head
  if(N){ let area=0; for(const t of fires) if(t.tier>=2&&t.r>0) area+=Math.PI*t.r*t.r;
    const a=area/N; let r=a>=250?4:a>=150?2:a>=100?0:a>=60?-4:-8; if(N<6&&r<0) r=0;
    if(own) r-=3*Math.max(0,-newcomerRoom(fid,health>=2?3:2));
    P.room=clamp(r,-12,4); }
  // 6. leisure: places for its people in its chapels, libraries, shops, statues, markets and bakeries (half without a keeper)
  // 7. spending: what stands for war against what stands for the community
  let places=0, W=6*menOf(fid), S=0; const kinds=new Set();
  for(const s of structs){ if(s.fac!==fid) continue;
    if(COMMUNAL[s.type]){ const def=WORK.find(d=>d.id===s.type), kept=!def||!def.slots||(s.workers||[]).some(m=>!m.dead);
      places+=COMMUNAL[s.type]*(kept?1:0.5); S+=buildValue(s.type); if(LEISURE4.has(s.type)) kinds.add(s.type); }
    else if(WAR_BUILDS.has(s.type)) W+=buildValue(s.type); }
  for(const c of CITIES) if(c.t&&c.t.fac===fid&&c.houses) for(const h of c.houses){ if(TOWN_PLACES[h.kind]) places+=TOWN_PLACES[h.kind]; if(TOWN_VALUE[h.kind]) S+=TOWN_VALUE[h.kind]; }
  if(N){ const p=places/N; let a=p>=1.5?8:p>=1?5:p>=0.5?2:p>=0.25?0:-6; if(N<6&&a<0) a=0; P.acts=a; }
  P.acts+=kinds.size;
  if(W+S>=60) P.spend=Math.round(16*(0.5-W/(W+S)));
  if(unpaid(fid)) P.pay=-6;
  for(const k in P) if(typeof P[k]==='number') P[k]=P[k]||0;   // (no -0 shown as a part)
  return P;
}
function contentAim(fid){ const p=contentParts(fid); let a=CONTENT_BASE+p.res+p.wars+p.record+p.treat+p.room+p.acts+p.spend+p.pay; if(p.hungry) a=Math.min(a,35); if(p.crush) a=Math.min(a,15); return clamp(a,0,100); }
// once a day (host and single player): records fade, AI realms pay their men and their people's mood moves; another
// player's realm is reckoned on its ruler's own page and comes in their presence
function contentDay(){
  if(net.guest()) return;
  for(const f of factions){
    if(f.id===OUT) continue;
    if(f.wl) f.wl=f.wl.map(v=>v<0.05?0:Math.round(v*85)/100);
    if(f.fallen||f.far) continue;   // a far realm's great host lives off the lands it crosses
    if(rulesFac(f.id)){ if(colony&&colony.court) f.md=Math.round(colony.court.mood); continue; }
    if(humanRealm(f)) continue;
    // its men's pay and what it still owes: from its treasury, then by selling stores it can spare (never its food); more
    // than two days owed and they lay down their arms, as a ruler's do
    const day=menOf(f.id)*ARMY_PAY; let due=(f.pd||0)+day; const fromRes=Math.min(Math.max(0,f.res||0),due); f.res=(f.res||0)-fromRes; due-=fromRes;
    if(due>0&&f.stock) for(const k in f.stock){ if(due<=0) break; if(MEALS[k]) continue; const v=VALUE[k]||1, q=Math.min(Math.floor(f.stock[k]||0),Math.ceil(due/v)); if(q>0){ f.stock[k]-=q; due-=q*v; } }
    f.pd=Math.min(Math.max(0,due),day*3+1); f.up=day>0&&f.pd>day*2+1?1:0;
    const m=typeof f.md==='number'?f.md:62; f.md=Math.round(clamp(m+(contentAim(f.id)-m)*CONTENT_RATE,0,100)*10)/10;
  }
}
// your soldiers' pay, 25 times a day from your purse, then the bank; more than two days owed and they lay down their arms
function payTick(C){
  const men=menOf(player.fac), day=men*ARMY_PAY, was=!!C.unpaid;
  C.payDebt=(C.payDebt||0)+day/25;
  while(C.payDebt>=1){ if((inv.coins||0)>=1) inv.coins--; else if((C.bank||0)>=1) C.bank--; else break; C.payDebt--; }
  C.payDebt=Math.min(C.payDebt,day*3+1);
  C.unpaid=men>0&&C.payDebt>day*2+1;
  if(C.unpaid!==was) note(C.unpaid?'⚑ Your soldiers go unpaid and lay down their arms':'⚑ Your soldiers are paid',C.unpaid?'#d0614f':'#d8ae57',C.unpaid);
}
// inside a realm's own walls: its realm wall (a claim of a Town Square or more) or a walled town of its (a village has none)
function inWalls(fid,x,z){
  for(const c of claimCircles()) if(c.fac===fid&&c.t&&circleTier(c)>=3){ const r=c.r-1.1, dx=x-c.x, dz=z-c.z; if(dx*dx+dz*dz<r*r) return true; }
  for(const k of CITIES) if(k.t&&k.t.fac===fid&&k.K&&k.K.wallH){ const dx=x-k.x, dz=z-k.z; if(dx*dx+dz*dz<k.R*k.R) return true; }
  return false;
}
// a villager takes up arms against a soldier or an enemy at war with its realm, only inside its realm's walls and only while
// its people will fight (four at most against one foe); it drops them the moment it or its foe is outside the walls
function militiaStep(m,dt){
  const e=m.threat;
  if(m.armed&&m.milE!==e) m.milT=0;   // its foe changed: count again before it strikes
  if((m.milT=(m.milT||0)-dt)<=0){ m.milT=1;
    const b=bandOf(m.fac), human=e===player||!!e.isAvatar;
    let ok=b>0&&!!m.fac&&m.fac!==OUT&&!beast(e)&&(e.kind==='soldier'||human&&!!e.fac&&atWar(e.fac,m.fac))&&!e.captive&&!e.jailed&&!e.yielded&&!e.duelist&&m.role!=='traveler'&&!m.hiredUntil&&!m.hiredFrom&&!m.traffic&&!m.envoy&&m.hp>m.maxHp*(b===2?0.4:0.6);
    if(ok&&!(inWalls(m.fac,m.x,m.z)&&inWalls(m.fac,e.x,e.z))) ok=false;
    if(ok&&!(m.armed&&m.milE===e)){ let k=0; for(const o of mobs) if(o!==m&&o.armed&&o.milE===e&&!o.dead&&++k>=4) break; if(k>=4) ok=false; }
    m.armed=ok; m.milE=ok?e:null;
  }
  if(!m.armed) return false;
  const gone=e===player?!player.alive:e.isAvatar?(!e.alive||e.gone):e.dead;
  if(gone||e.captive||e.yielded||!inWalls(m.fac,e.x,e.z)){ m.armed=false; m.milE=null; return false; }
  m.working=false;
  const d=Math.hypot(e.x-m.x,e.z-m.z);
  if(d>1.6){ moveMob(m,e.x,e.z,3.8,dt); if(!inWalls(m.fac,m.x,m.z)){ m.armed=false; m.milE=null; } return true; }
  m.moving=false; m.face=Math.atan2(e.x-m.x,e.z-m.z);
  if((m.atk=(m.atk||0)-dt)<=0){ m.atk=1.2; m.swing=1;
    const dmg=5*hitMult(m,e), who='The people of '+facById[m.fac].name+' cut you down.';
    if(e===player) hurtPlayer(dmg,who,undefined,killerOf(m)); else if(e.isAvatar) net.hurtRemote(e,dmg,who,killerOf(m)); else { e.lastHitFac=m.fac; e.lastLord=null; hurtMob(e,dmg,false); } }
  return true;
}
// a walled fire's people in a siege no one watches: a fifth of a soldier each
function militiaAt(T){
  if(!T||!T.fac) return 0; const c=T.city||null; if(!(T.tier>=3||c&&c.K&&c.K.wallH)) return 0;
  const b=bandOf(T.fac); if(!b) return 0; const R=c?c.R:TIERS[T.tier].radius; let n=0;
  for(const m of mobs) if(m.kind==='villager'&&!m.dead&&m.fac===T.fac&&!m.hiredUntil&&!m.traffic&&!m.envoy&&m.role!=='traveler'&&Math.hypot(m.x-T.x,m.z-T.z)<R) n++;
  return n*0.2*(b===2?1:WEARY);
}
function contentHtml(){
  if(!player.fac||!playerRules()||!colony) return ''; const C=courtState(); if(!C) return '';
  const p=contentParts(player.fac), b=bandOf(player.fac), m=Math.round(C.mood);
  const row=(l,v)=>'<span>'+l+'</span> <b style="text-align:right;color:'+(v>0?'#d8ae57':v<0?'#d0614f':'inherit')+'">'+(v>0?'+':'')+v+'</b> ';
  return '<h3>Contentment</h3><div class="cardx"><div style="display:flex;align-items:center;gap:10px"><div style="flex:1;height:6px;background:#1e1b17;border-radius:3px;overflow:hidden"><i style="display:block;height:100%;width:'+m+'%;background:'+BAND_COL[b]+'"></i></div><b style="color:'+BAND_COL[b]+'">'+m+'</b></div>'+
    '<div class="meta" style="display:grid;grid-template-columns:1fr auto;gap:2px 16px;margin-top:6px">'+row('Stores',p.res)+row('Wars',p.wars)+row('Battles',p.record)+row('Rule',p.treat)+row('Room',p.room)+row('Leisure',p.acts)+row('Spending',p.spend)+(p.pay?row('Pay',p.pay):'')+'</div></div>';
}
"""

# ---- the block goes after WORK_IDS: its constants then exist before anything can use them
r("const WORK_IDS=new Set(WORK.map(w=>w.id));", "const WORK_IDS=new Set(WORK.map(w=>w.id));"+BLOCK)

# ---- the four buildings: what they are, their size, their place in the build menu
r("healer:{name:'Healer',hp:220},", "healer:{name:'Healer',hp:220},chapel:{name:'Chapel',hp:320},library:{name:'Library',hp:260},florist:{name:'Flower Shop',hp:160},statue:{name:'Statue',hp:400},")
r("bakery:[9,7],", "bakery:[9,7],chapel:[8.4,6],library:[7.6,5.8],florist:[5.6,4.8],statue:[2.6,2.6],")
r("'market','school','yard','healer']);", "'market','school','yard','healer','chapel','library','florist']);")   # (a statue does not widen the claim)
r("  {id:'barracks',name:'Barracks',cost:{wood:60,stone:40,iron:10},slots:0,",
  "  {id:'chapel',name:'Chapel',cost:{stone:50,wood:30,planks:10},slots:1,desc:'Where your people gather and pray.'},\n"
  "  {id:'library',name:'Library',cost:{wood:40,stone:30,planks:20},slots:1,desc:'Raises Intellect: your people work better.'},\n"
  "  {id:'florist',name:'Flower Shop',cost:{wood:25,clay:10,fiber:10},slots:1,desc:'Flowers for your streets.'},\n"
  "  {id:'statue',name:'Statue',cost:{stone:60},slots:0,desc:'A figure your people look up to.'},\n"
  "  {id:'barracks',name:'Barracks',cost:{wood:60,stone:40,iron:10},slots:0,")
r("['People',['market','school','healer','yard','barracks']]", "['People',['market','school','healer','yard','barracks']],['Leisure',['chapel','library','florist','statue']]")
r("if(s.type!=='school'&&s.type!=='market') m.swing=1;", "if(s.type!=='school'&&s.type!=='market'&&!LEISURE4.has(s.type)) m.swing=1;")
r("+(s.type==='school'?40:0);", "+(s.type==='school'||LEISURE4.has(s.type)?40:0);")   # production jobs fill first
r("(WORK_IDS.has(s.type)&&s.type!=='mint'&&s.type!=='forge')", "(WORK_IDS.has(s.type)&&s.type!=='mint'&&s.type!=='forge'&&s.type!=='chapel'&&s.type!=='library'&&s.type!=='statue')")   # stone buildings

# ---- soldiers: a realm that will not fight drops its foes (checked each frame, so no blow lands between thinks); weary blows
r("if(e.dead||(e.kind==='villager'&&(e.exposed!==true||lossCool(e.fac)))",
  "if(e.dead||!willing(m)||(e.kind==='villager'&&e.armed!==true&&(e.exposed!==true||lossCool(e.fac)))")
r("o.kind==='villager'?(o.exposed===true&&", "o.kind==='villager'?(o.armed===true||o.exposed===true&&")
r("shoot(m,e,'arrow',(e.kind==='dragon'", "shoot(m,e,'arrow',willMul(m)*((e.kind==='dragon'")
r("?14:6,m.fac,false);", "?14:6),m.fac,false);")
r("if(a.myTroop) k*=1+0.05*seatSkill(\"marshal\");", "if(a.myTroop) k*=1+0.05*seatSkill(\"marshal\"); k*=willMul(a);")
r("m.mor=Math.min(m.elite?90:78,m.mor+st*5)", "m.mor=Math.min((m.elite?90:78)-(bandOf(m.fac)===1?10:0),m.mor+st*5)")
r("const civilian=m=>!!m&&(m.kind==='villager'||", "const civilian=m=>!!m&&(m.kind==='villager'&&!m.armed||")

# ---- citizens defend their town inside its walls
r("  if(m.threat){ m.working=false; const a=Math.atan2(m.x-m.threat.x,m.z-m.threat.z);",
  "  if(m.threat&&militiaStep(m,dt)) return;   // (edits138)\n  if(m.armed&&!m.threat) m.armed=false;\n"
  "  if(m.threat){ m.working=false; const a=Math.atan2(m.x-m.threat.x,m.z-m.threat.z);")

# ---- armies, sieges and raids: will, the record of battles, the people in unseen sieges
r("  const old=t.fac; const nf=facById[fid];", "  const old=t.fac; const nf=facById[fid]; battleWon(fid,old);")
r("  let d=t.isCapital&&F&&!isFounded(F)?(F.garrison||0):(t.guard||0);", "  let d=(t.isCapital&&F&&!isFounded(F)?(F.garrison||0):(t.guard||0))*armyWill(t.fac);")
r("M.lost++; M.beat[t.id]=time+2;", "M.lost++; M.beat[t.id]=time+2; battleWon(F.id,OUT);")
r("a._loss=pw*0.05*dt;", "a._loss=pw*0.05*dt*armyWill(foe.fac);")
r("if(routed>0.6||a.n<a.n0*0.4){ armyHome(a);", "if(routed>0.6||a.n<a.n0*0.4){ armyHome(a); if(!a.raid) battleWon(foe.fac,a.fac);")   # (raidTick records raids)
r("if(!A||A.fallen||a.n<3){ a.gone=true; continue; }", "if(!A||A.fallen||a.n<3){ if(!a.raid&&a.state==='siege'&&T&&T.fac&&T.fac!==a.fac) battleWon(T.fac,a.fac); a.gone=true; continue; }")
r("    if(a.state!=='home'&&!a.defend&&(!T||!T.fac||T.fac===a.fac||!atWar(a.fac,T.fac))){",
  "    if(a.state!=='home'&&armyWill(a.fac)===0) armyHome(a);   // (edits138) an army that will not fight comes home\n"
  "    if(a.state!=='home'&&!a.defend&&(!T||!T.fac||T.fac===a.fac||!atWar(a.fac,T.fac))){")
r("armyLose(a,Math.ceil(Math.max(1,def)*0.05*walls*rnd));", "{ const dw=def*armyWill(T.fac)+militiaAt(T); if(dw>0) armyLose(a,Math.ceil(Math.max(1,dw)*0.05*walls*rnd)); }")
r("def=Math.max(0,def-Math.ceil(a.n*0.06/walls*rnd));", "def=Math.max(0,def-Math.ceil(a.n*armyWill(a.fac)*0.06/walls*rnd));")
r("n=Math.min(n|0,Math.floor(P.army||0)); if(n<6) return null;", "n=Math.min(n|0,Math.floor(P.army||0)); if(n<6||armyWill(fac)===0) return null;")
r("if(ai&&f.garrison>=26&&", "if(ai&&f.garrison>=26&&armyWill(f.id)>0&&")

# ---- AI realms: no war while their people will not fight, peace sooner while they are weary, a chapel when unhappy
r("if(grace&&Math.random()<0.06+ai.aggression*0.35", "if(grace&&bandOf(ai.id)>0&&Math.random()<0.06+ai.aggression*0.35")
r("Math.random()<0.15*(1-ai.aggression)", "Math.random()<0.15*(1-ai.aggression)*(bandOf(ai.id)<2?2:1)")
r("if(atWar(a.id,b.id)){ if(Math.random()<0.3*(1-agg)*(why?0.5:1)) setWar(a.id,b.id,false); }",
  "if(atWar(a.id,b.id)){ if(Math.random()<0.3*(1-agg)*(why?0.5:1)*(Math.min(bandOf(a.id),bandOf(b.id))<2?2:1)) setWar(a.id,b.id,false); }")
r("else if(!allied(a.id,b.id)&&Math.random()<0.08+agg*0.45", "else if(!allied(a.id,b.id)&&bandOf(a.id)>0&&bandOf(b.id)>0&&Math.random()<0.08+agg*0.45")
r("  if(vill.some(m=>!m.job)&&works.length<14&&Math.random()<0.3) aiBuildWork(F,works);",
  "  if(vill.some(m=>!m.job)&&works.length<14&&Math.random()<0.3) aiBuildWork(F,works);\n"
  "  if(bandOf(F.id)<2&&!works.some(s=>s.type==='chapel')&&Math.random()<0.1) aiBuildWork(F,works,'chapel');   // (edits138)")

# ---- Intellect
r("  {id:'trade',name:'Trade and wealth',building:'market',",
  "  {id:'int',name:'Intellect',building:'library',desc:'Every workplace makes 6% more per level.'},\n  {id:'trade',name:'Trade and wealth',building:'market',")
r("function newColony(){ return {stats:{edu:0,str:0,health:0,trade:0},", "function newColony(){ return {payDebt:0,unpaid:false,stats:{edu:0,str:0,health:0,trade:0,int:0},")
r("colony=Object.assign(newColony(),d.colony||{});", "colony=Object.assign(newColony(),d.colony||{}); colony.stats=Object.assign({edu:0,str:0,health:0,trade:0,int:0},colony.stats);")
r("  const out=(r,a)=>{ acc[r]=(acc[r]||0)+a;", "  const iq=1+0.06*((S&&S.int)||0), out=(r,a)=>{ acc[r]=(acc[r]||0)+a*iq;")

# ---- pay, and the court day: the census replaces the old daily pushes; on a guest's page riots and rebels wait for the host
r("C.hungry=C.foodDebt>3; if(C.foodDebt>6) C.foodDebt=6;", "C.hungry=C.foodDebt>3; if(C.foodDebt>6) C.foodDebt=6; payTick(C);")
r("courtDay(); fiefDay(); farDay(day);", "courtDay(); contentDay(); fiefDay(); farDay(day);")
r("if(guest) spoilFood(); else dailyTick(day);", "if(guest){ spoilFood(); if(day>guestCourtDay){ guestCourtDay=day; courtDay(); } } else dailyTick(day);")
r("let lastEcon=0,lastDay=0;", "let lastEcon=0,lastDay=0,guestCourtDay=0;")
r("lastEcon=Math.floor(time/0.04); lastDay=Math.floor(time);", "lastEcon=Math.floor(time/0.04); lastDay=Math.floor(time); guestCourtDay=lastDay;", 3)
r("k:0.6,mood:5}", "k:0.6,mood:8}")
r("k:1.4,mood:-5}", "k:1.4,mood:-10}")
r("k:1.9,mood:-12}", "k:1.9,mood:-24}")
r("const moodFace=m=>m>=70?'😀':m>=45?'🙂':m>=25?'😐':m>=12?'😠':'🔥';", "const moodFace=m=>(m=Math.round(m))>=70?'😀':m>=50?'🙂':m>=25?'😐':m>=12?'😠':'🔥';")
r("else if(h.plot>=2&&Math.random()<0.6) houseRebels(i); }", "else if(h.plot>=2&&!net.guest()&&Math.random()<0.6) houseRebels(i); }")
cut("  // the mood of the people: food, taxes, safety, your Chancellor", "  // riots, then a town going over to a neighbour",
  "  // (edits138) the mood of the people moves a third of the way each day toward what the realm gives them\n"
  "  const band0=bandOf(player.fac);\n"
  "  C.mood=Math.round(clamp(C.mood+(contentAim(player.fac)-C.mood)*CONTENT_RATE,0,100)*10)/10;\n"
  "  { const F=facById[player.fac]; if(F) F.md=Math.round(C.mood); }\n"
  "  const band1=bandOf(player.fac); if(band1!==band0) note(band1===0?'⚑ Your people and soldiers will not fight':band1===1?'⚑ Your people lose heart':'⚑ Your people stand with you',BAND_COL[band1],true);\n")
r("  if(C.mood<20){ C.riot++;", "  if(C.mood<20&&!net.guest()){ C.riot++;")
r("else if(op==='feast'){ if((inv.coins||0)<40){", "else if(op==='feast'){ if(C.feastDay===Math.floor(time)){ floatText('🍗 One feast a day'); return; } C.feastDay=Math.floor(time); if((inv.coins||0)<40){ C.feastDay=-1;")

# ---- what you see: the band's colour on the HUD number and the court bar; the census in the Realm tab; the map shows the same number
r("' <span>'+Math.round(C.mood)+'</span> '", "' <span style=\"color:'+BAND_COL[bandOf(player.fac)]+'\">'+Math.round(C.mood)+'</span> '")
r("(C.mood>45?'#7fd46a':C.mood>20?'#e0b040':'#d0614f')", "BAND_COL[bandOf(player.fac)]")
r("function realmMood(F){\n  if(!F||F.fallen) return null;", "function realmMood(F){\n  if(!F||F.fallen) return null; return Math.round(moodOf(F.id));   // (edits138) the number that decides who fights")
r("h+='<h3>Strength</h3><div class=\"cards\">';", "h+=contentHtml(); h+='<h3>Strength</h3><div class=\"cards\">';")

# ---- saved and sent: a faction's mood and record; presence carries a ruler's mood and unpaid army; an armed villager
r("turned:f.turned,claim:f.claim,heirSince:f.heirSince}))", "turned:f.turned,claim:f.claim,heirSince:f.heirSince,md:f.md,wl:f.wl}))")
r("tp:f.tp?{army:Math.floor(f.tp.army||0),archers:Math.floor(f.tp.archers||0)}:undefined}; }",
  "tp:f.tp?{army:Math.floor(f.tp.army||0),archers:Math.floor(f.tp.archers||0)}:undefined,md:typeof f.md==='number'?Math.round(f.md):undefined,wl:f.wl?[r2(f.wl[0]),r2(f.wl[1])]:undefined}; }")
r("if(net.active&&p&&playerRules()&&colony&&colony.court) pr.md=Math.round(colony.court.mood);",
  "if(net.active&&p&&playerRules()&&colony&&colony.court) pr.md=Math.round(colony.court.mood);\n"
  "  // (edits138) an army its ruler cannot pay; null takes it out again (presence is a patch: a key left out keeps its old value)\n"
  "  pr.up=net.active&&p&&playerRules()&&colony&&colony.unpaid?1:null;")
r("a.md=typeof pr.md==='number'?clamp(Math.round(pr.md),0,100):null;",
  "a.md=typeof pr.md==='number'?clamp(Math.round(pr.md),0,100):null; a.up=pr.up===1; { const F=facById[a.fac]; if(F&&humanRealm(F)&&!rulesFac(F.id)){ if(a.md!==null) F.md=a.md; F.up=a.up?1:0; } }")
r("m.army||m.kg)?256:0);", "m.army||m.kg)?256:0)|(m.armed?512:0);")
r("m.managed=!!(bits&256);", "m.managed=!!(bits&256); m.armed=!!(bits&512);")

# ---- the politics bot leaves the realm content for the bots after it (fight, battle, command)
r("    if(C.houses[2].plot===0&&C.houses[2].loyal<25) bad.push('a disloyal house never plotted');",
  "    if(C.houses[2].plot===0&&C.houses[2].loyal<25) bad.push('a disloyal house never plotted');\n    C.mood=62; C.tax=1;")

# ---- (review) a realm lit again after it fell starts content, and a throne taken keeps its people's mood; the map shows the
# realm's own number on its towns too (the number that decides who fights); the jobs note only for a building with jobs
r("  const f=facById[MY_REALM]; f.fallen=false; f.ruler=MY_ID;",
  "  const f=facById[MY_REALM], anew=f.fallen||player.fac!==MY_REALM; f.fallen=false; f.ruler=MY_ID;\n"
  "  if(anew){ f.md=62; f.wl=[0,0]; f.up=0; f.pd=0; if(colony){ colony.payDebt=0; colony.unpaid=false; if(colony.court){ colony.court.mood=62; colony.court.riot=0; } } }   // (edits138)")
r("  F.ruler=MY_ID; setGrudge(F,MY_ID,-1); player.fac=F.id; duel=null; F.keyHeld=true;",
  "  F.ruler=MY_ID; setGrudge(F,MY_ID,-1); player.fac=F.id; duel=null; F.keyHeld=true;\n"
  "  if(colony){ colony.payDebt=0; colony.unpaid=false; const K=courtState(); if(K){ K.mood=typeof F.md==='number'?F.md:62; K.riot=0; } }   // (edits138) its people's mood is yours now")
r("const md=t.city?townMood(t.city):realmMood(F), mine=player.fac===F.id", "const md=realmMood(F), mine=player.fac===F.id")
r("  if(WORK_IDS.has(id)) note(b.name+' built. Idle villagers will take the jobs here.',col);",
  "  if(WORK_IDS.has(id)&&(b.slots||0)>0) note(b.name+' built. Idle villagers will take the jobs here.',col);")

r("for(const m of mobs) if(m.kind==='villager'&&!m.dead&&m.fac===fac&&!m.hiredUntil&&!m.traffic&&!m.envoy) room--;",
  "for(const m of mobs) if(m.kind==='villager'&&!m.dead&&m.fac===fac&&!m.hiredUntil&&!m.hiredFrom&&!m.traffic&&!m.envoy) room--;")
# a realm whose last fire went out is lit again (by a torch, a fire taken or relit): it is founded anew, as after giving it up
r("if(id==='torch'&&!player.fac) foundRealm();", "if(id==='torch'&&realmGone()) foundRealm();")
r("if(s.hp<=dmg){ if(!player.fac) foundRealm(); by=player.fac; }", "if(s.hp<=dmg){ if(realmGone()) foundRealm(); by=player.fac; }")
r("  if(!player.fac) foundRealm();\n  relightFor(t,MY_ID,player.fac);", "  if(realmGone()) foundRealm();\n  relightFor(t,MY_ID,player.fac);")
r("  if(!t||!t.fac||t.fac===player.fac||towerHeld(t)||(player.fac&&!playerRules())) return;\n  if(!player.fac) foundRealm();",
  "  if(!t||!t.fac||t.fac===player.fac||towerHeld(t)||(player.fac&&!playerRules())) return;\n  if(realmGone()) foundRealm();")
# the host: a guest's fallen realm founded again begins with no record (the guest's page has already begun it anew)
r("      else if(R.ruler===uid) R.fallen=false;",
  "      else if(R.ruler===uid){ if(R.fallen){ R.wl=[0,0]; R.md=62; R.up=0; R.pd=0; } R.fallen=false; }   // (edits138)")

# ---- the four buildings' models and their pictures in the list of works
# edits138 art: the four leisure buildings' models (buildWorkMesh) and their pictures in the list of works (ICONS).
# Each roof is a storybook roof (prismN) sized to stay inside the building's ground (BSIZE), eaves included: its foot is set
# so that its top just covers the wall heads and its underside meets the wall faces (dl, worked out from the curve), its
# gables follow it, and anything proud of the walls (posts, plates, quoins) stops under its eaves.

# the roof, its gables and the boarded ceiling under it (w by d walls h high; rh the rise, SR its span, LR its length)
ROOF = r"""const roofOn=(w,d,h,rh,SR,LR,rc,wc)=>{ const pf=u=>Math.pow(1-u,1.32)-0.075*Math.pow(u,6), dl=0.02*rh-rh*pf((d/2)/(0.575*SR))+0.005, zg=(w/2)/LR, sg=1-0.055*(1-Math.min(1,(zg/0.5)*(zg/0.5))), G=gableGeo(d/2,SR,rh,0.02*rh-dl,sg);
      b.roof(CGEO.prismN,0,h+dl,0,SR,rh,LR,Math.PI/2,rc); for(const sx of [-1,1]) b.roof(G,sx*(w/2-0.13),h,0,1,1,0.26,Math.PI/2,wc); b.roof(B,0,h-0.06,0,w-0.3,0.12,d-0.3,0,'#5a4434'); };"""

r("  else if(t==='school'){", r"""  else if(t==='chapel'){   // (edits138) a chapel of pale stone under a slate roof; its bell tower at the back corner, a pyramid roof and a gold cross; pews before an altar, its candles lit
    const w=7.6, d=5.4, h=4.2, wc='#bdb6a8', st='#aaa396', rc='#4f545c', last=()=>b.P[b.P.length-1], sm=()=>{ last().surf=0; };
    """ + ROOF + r"""
    bbRoom(b,w,d,h,wc,{dx:-2.35,dw:1.4,dh:2.6,win:false,base:'#8f897d',floor:'#a39a8a'});
    roofOn(w,d,h,3.1,5.1,7.5,rc,wc); for(const x of [-1.2,0.9,2.9]) b.roof(B,x,h-0.25,0,0.2,0.26,d-0.3,0,'#4a3a2c');
    // quoins at the free corners, stopping under the eaves
    for(const [sx,sz] of [[-1,1],[1,1],[1,-1]]){ b.put(B,sx*(w/2-0.13),(h-0.24)/2,sz*(d/2-0.13),0.36,h-0.24,0.36,0,st); sm(); }
    // the bell tower: a shaft of the same stone, a belfry with dark openings under pointed heads, a cornice, a pyramid roof, a cross
    const tx=-3.2, tz=-2.0, tw=1.96, tH=9.5;
    b.put(B,tx,(tH-0.4)/2,tz,tw,tH+0.4,tw,0,wc); b.col(tx,tz,tw/2,tw/2);
    b.put(B,tx,7.75,tz,2.0,0.14,2.0,0,st); sm(); b.put(B,tx,tH,tz,2.0,0.2,2.0,0,st); sm();
    for(const [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]]){ const fx=tx+nx*(tw/2+0.01), fz=tz+nz*(tw/2+0.01), ry=nx?Math.PI/2:0;
      b.put(B,fx,8.55,fz,0.46,0.8,0.04,ry,'#1e1c1a'); b.put(B,fx,8.95,fz,0.325,0.325,0.04,ry,'#1e1c1a'); last().m.multiply(M4().makeRotationZ(Math.PI/4)); }
    b.put(CGEO.cone4,tx,tH+0.1+1.4,tz,1.414,2.8,1.414,Math.PI/4,rc); last().surf=4;
    b.put(B,tx,tH+3.15,tz,0.07,0.8,0.07,0,'#d8ae57'); b.put(B,tx,tH+3.3,tz,0.4,0.07,0.07,0,'#d8ae57');
    b.put(B,tx+tw/2+0.02,1.09,-1.73,0.04,1.9,0.7,0,'#4a3524'); b.put(B,tx+tw/2+0.03,2.1,-1.73,0.06,0.14,0.9,0,st); sm();   // the door to its stair, inside
    // lancet windows: dark glass seen from outside, lit by the day seen from inside, a stone sill
    // (the glass inside sits in a dark frame, crossed by its leads)
    const lancet=(cx,cz,ry,y0,ww,wh,glass)=>{ const nx=Math.sin(ry), nz=Math.cos(ry), c=Math.cos(ry), sn=Math.sin(ry), at=(x,o)=>[cx+nx*o+x*c,cz+nz*o-x*sn];
      const pane=(o,e,th,col,sf)=>{ const [px,pz]=at(0,o), dd=(ww+2*e)/Math.SQRT2; b.put(B,px,y0+wh/2-e/2,pz,ww+2*e,wh+e,th,ry,col); last().surf=sf; b.put(B,px,y0+wh,pz,dd,dd,th,ry,col); last().surf=sf; last().m.multiply(M4().makeRotationZ(Math.PI/4)); };
      pane(0.14,0,0.04,'#262a30',0); pane(-0.135,0.06,0.03,'#3a3632',0); pane(-0.14,0,0.04,glass,9);
      { const [px,pz]=at(0,-0.17); b.put(B,px,y0+(wh+ww/2)/2,pz,0.035,wh+ww/2-0.04,0.02,ry,'#2e2a26'); for(const f of [1/3,2/3]) b.put(B,px,y0+wh*f,pz,ww,0.035,0.02,ry,'#2e2a26'); }
      { const [px,pz]=at(0,0.18); b.put(B,px,y0-0.04,pz,ww+0.16,0.08,0.12,ry,st); sm(); } };
    for(const x of [-0.15,2.05]){ lancet(x,d/2-0.13,0,1.6,0.6,1.5,'#76837c'); lancet(x,-(d/2-0.13),Math.PI,1.6,0.6,1.5,'#76837c'); }
    lancet(w/2-0.13,0,Math.PI/2,1.75,0.7,1.9,'#a07a4e'); lancet(-(w/2-0.13),1.0,-Math.PI/2,1.8,0.5,1.3,'#76837c');
    // candles on the walls between the windows
    for(const sz of [-1,1]){ const zf=sz*(d/2-0.26); b.put(B,0.95,2.2,zf-sz*0.09,0.07,0.05,0.18,0,'#3a3632'); b.put(B,0.95,2.245,zf-sz*0.17,0.13,0.03,0.13,0,'#c9a24a'); b.put(B,0.95,2.36,zf-sz*0.17,0.05,0.2,0.05,0,'#efe6d0'); b.put(CGEO.cone4,0.95,2.51,zf-sz*0.17,0.035,0.1,0.035,0,'#ffb24a'); last().surf=8; }
    // a stepped buttress midway along each long wall, its copings under the eaves
    for(const sz of [-1,1]){ b.put(B,0.95,0.95,sz*(d/2+0.14),0.5,2.7,0.28,0,wc); b.put(B,0.95,2.33,sz*(d/2+0.145),0.58,0.07,0.3,0,st); sm(); b.put(B,0.95,2.98,sz*(d/2+0.08),0.42,1.26,0.16,0,wc); b.put(B,0.95,3.64,sz*(d/2+0.09),0.5,0.07,0.2,0,st); sm(); }
    // the doorway: smooth dressed jambs and lintel (over the timber one), a darker tympanum under a pointed hood
    { const dx=-2.35, dw=1.4, dh=2.6, tr=st;
      b.put(B,dx,dh+0.11,d/2+0.065,dw+0.5,0.25,0.15,0,tr); last().surf=0; for(const s2 of [-1,1]){ b.put(B,dx+s2*(dw/2+0.12),dh/2,d/2+0.05,0.24,dh,0.1,0,tr); last().surf=0; }
      b.put(CGEO.cone4,0,0,0,1,1,1,0,'#7e786e'); last().surf=0; last().m=T(dx,dh+0.235+0.37,d/2+0.03).multiply(M4().makeScale(0.8/0.7071,0.74,0.03/0.7071)).multiply(M4().makeRotationY(Math.PI/4));
      for(const s2 of [-1,1]){ const x=dx+s2*0.43, y=dh+0.68; b.put(B,x,y,d/2+0.06,0.16,1.22,0.12,0,tr); last().surf=0; last().m.premultiply(T(-x,-y,-d/2-0.06)).premultiply(M4().makeRotationZ(s2*Math.PI/4)).premultiply(T(x,y,d/2+0.06)); } }
    // pews in three rows either side of the aisle, facing the altar at the east end; a runner up the aisle
    // (the aisle is 1.4 m wide, room to walk up it between the pews' colliders)
    for(const x of [-1.0,0.25,1.5]) for(const zc of [-1.45,1.45]){ b.put(B,x,0.47,zc,0.42,0.07,1.5,0,'#6b4f37'); b.put(B,x-0.2,0.775,zc,0.06,0.55,1.5,0,'#5a4434'); for(const e of [-1,1]) b.put(B,x-0.03,0.58,zc+e*0.75,0.48,0.88,0.06,0,'#5a4434'); b.col(x-0.03,zc,0.25,0.77); }
    b.put(B,0.2,0.15,0,4.2,0.02,0.8,0,'#6e3b36');
    // the altar on a step: a stone table, a linen cloth, a frontal, two candles burning and a gold cross
    const ax=3.0; b.put(B,2.95,0.2,0,1.3,0.12,2.6,0,'#8f897d'); b.put(B,ax,0.71,0,0.8,0.9,1.7,0,'#d6d0c4'); b.put(B,ax,1.175,0,0.86,0.03,1.76,0,'#ece6d8'); b.put(B,ax-0.41,0.86,0,0.02,0.6,1.1,0,'#7a3530');
    for(const z of [-0.62,0.62]){ b.put(B,ax+0.1,1.25,z,0.07,0.12,0.07,0,'#c9a24a'); b.put(B,ax+0.1,1.45,z,0.05,0.28,0.05,0,'#efe6d0'); b.put(CGEO.cone4,ax+0.1,1.65,z,0.04,0.12,0.04,0,'#ffb24a'); last().surf=8; }
    b.put(B,ax+0.2,1.22,0,0.16,0.06,0.16,0,'#c9a24a'); b.put(B,ax+0.2,1.525,0,0.05,0.55,0.05,0,'#d8ae57'); b.put(B,ax+0.2,1.62,0,0.05,0.05,0.3,0,'#d8ae57');
    b.col(ax,0,0.45,0.9);
    s.inner={hx:3.8,hz:2.7};
  }
  else if(t==='library'){   // (edits138) a library of plaster and timber under a slate-blue roof; cases of books along both long walls, high windows over them, a reading table; a board with an open book over its door
    const w=7.0, d=5.2, h=3.6, wc='#d8cfbd', bm='#5a4434', last=()=>b.P[b.P.length-1], S0=()=>{ last().surf=0; };
    """ + ROOF + r"""
    bbRoom(b,w,d,h,wc,{dw:1.4,dh:2.5,win:false,floor:'#6e5640'});
    roofOn(w,d,h,2.6,5.0,7.0,'#56677a',wc);
    // its timber frame: corner posts, studs, a plate along each long wall under the eaves, a beam across each gable end
    for(const sx of [-1,1]) for(const sz of [-1,1]) b.put(B,sx*(w/2-0.08),(h-0.22)/2,sz*(d/2-0.08),0.24,h-0.22,0.24,0,bm);
    for(const sz of [-1,1]) for(const x of sz>0?[-1.25,1.25]:[-1.15,1.15]) b.put(B,x,(h-0.22+0.05)/2,sz*d/2,0.16,h-0.27,0.1,0,bm);
    for(const sx of [-1,1]) b.put(B,sx*w/2,(h-0.22+0.05)/2,0,0.1,h-0.27,0.16,0,bm);
    for(const sz of [-1,1]) b.put(B,0,h-0.12,sz*(d/2-0.08),w+0.08,0.2,0.24,0,bm);
    for(const sx of [-1,1]) b.put(B,sx*(w/2-0.08),h-0.12,0,0.24,0.2,d-0.4,0,bm);
    // windows: dark glass outside, lit glass inside, a timber frame each side, a cross of mullion and transom on the gable ends
    const pane=(cx,cz,ry,y0,ww,wh,cross)=>{ const nx=Math.sin(ry), nz=Math.cos(ry), c=Math.cos(ry), s2=Math.sin(ry), f=(o,x,y,sx,sy,sz)=>{ b.put(B,cx+nx*o+x*c,y,cz+nz*o-x*s2,sx,sy,sz||0.04,ry,bm); };
      f(0.15,0,y0+wh/2,ww+0.2,wh+0.2); b.put(B,cx+nx*0.17,y0+wh/2,cz+nz*0.17,ww,wh,0.04,ry,'#262a30'); S0(); f(0.19,0,y0-0.13,ww+0.3,0.07,0.12);
      f(-0.135,0,y0+wh/2,ww+0.16,wh+0.16,0.03); b.put(B,cx-nx*0.14,y0+wh/2,cz-nz*0.14,ww,wh,0.04,ry,'#8e958a'); last().surf=9;
      if(cross) for(const o of [0.2,-0.17]){ f(o,0,y0+wh*0.62,ww,0.05); f(o,0,y0+wh/2,0.05,wh); } else f(-0.17,0,y0+wh/2,0.05,wh); };
    for(const x of [-2.15,2.15]) pane(x,d/2-0.13,0,2.7,0.9,0.5,false);
    for(const x of [-2.3,0,2.3]) pane(x,-(d/2-0.13),Math.PI,2.7,0.9,0.5,false);
    for(const sx of [-1,1]) for(const z of [-1.2,1.2]) pane(sx*(w/2-0.13),z,sx*Math.PI/2,1.05,0.8,1.3,true);
    // a board over the door with an open book on it
    b.put(B,0,3.0,d/2+0.03,0.84,0.5,0.06,0,'#4a3a2c'); b.put(B,0,3.0,d/2+0.07,0.64,0.38,0.02,0,'#5e2e28'); S0();
    for(const e of [-1,1]){ b.put(B,e*0.155,3.0,d/2+0.085,0.28,0.32,0.02,0,'#e2d6bc'); S0(); last().m.premultiply(T(-e*0.155,-3,0)).premultiply(M4().makeRotationZ(e*-0.09)).premultiply(T(e*0.155,3,0)); }
    b.put(B,0,3.0,d/2+0.1,0.025,0.34,0.02,0,'#3a2420'); S0();
    // the cases: cupboards below, books above in runs of muted red, blue and gold, some leaning, some lying flat
    let q=11; const rnd=()=>(q=(q*16807)%2147483647)/2147483647, BK=['#5a2d27','#68372f','#5a2d27','#3a4249','#424a52','#3a4249','#6e5a36','#77653c','#3c4334','#2f2a26','#634e3c','#857a62'], bk=()=>BK[Math.floor(rnd()*BK.length)];
    const bookcase=(x0,x1,zw,n)=>{ const L=x1-x0, xm=(x0+x1)/2, Z=o=>zw+n*o;
      b.put(B,xm,1.32,Z(0.02),L,2.36,0.04,0,'#3e2e22'); for(const x of [x0+0.025,x1-0.025]) b.put(B,x,1.32,Z(0.19),0.05,2.36,0.38,0,'#5a4434');
      b.put(B,xm,2.53,Z(0.21),L+0.06,0.06,0.42,0,'#5a4434'); b.put(B,xm,0.2,Z(0.19),L,0.12,0.38,0,'#4a3a2c');
      for(const y of [0.8,1.36,1.92]) b.put(B,xm,y,Z(0.19),L-0.1,0.04,0.38,0,'#6b4f37');
      const nd=Math.max(2,Math.round((L-0.1)/1.0)), dw2=(L-0.1)/nd; for(let i=0;i<nd;i++) b.put(B,x0+0.05+dw2*(i+0.5),0.52,Z(0.365),dw2-0.025,0.5,0.03,0,'#5e4836');
      for(const y0 of [0.82,1.38,1.94]){ let x=x0+0.06; while(x<x1-0.16){ const r0=rnd();
        if(r0<0.07&&x<x1-0.3){ const a=-0.22; b.put(B,x+0.03,y0+0.15,Z(0.15),0.045,0.3,0.22,0,bk()); S0(); last().m.premultiply(T(-x-0.03,-y0,0)).premultiply(M4().makeRotationZ(a)).premultiply(T(x+0.03,y0,0)); x+=0.13; continue; }
        if(r0<0.12&&x<x1-0.4){ b.put(B,x+0.13,y0+0.025,Z(0.16),0.25,0.05,0.24,0,bk()); S0(); b.put(B,x+0.13,y0+0.072,Z(0.15),0.21,0.045,0.22,0,bk()); S0(); x+=0.28; continue; }
        const wd=Math.min(x1-0.06-x,0.12+rnd()*0.26), hg=0.27+rnd()*0.13, dp=0.2+rnd()*0.06; if(wd>0.06){ b.put(B,x+wd/2,y0+hg/2,Z(0.04+dp/2),wd,hg,dp,0,bk()); S0(); } x+=wd+0.008+rnd()*0.012; } }
      b.col(xm,Z(0.19),L/2,0.2); };
    bookcase(-3.05,3.05,-(d/2-0.26),1); bookcase(-3.05,-0.95,d/2-0.26,-1); bookcase(0.95,3.05,d/2-0.26,-1);
    // the reading table, benches either side, an open book, a stack of two and a candle
    b.put(B,0,0.82,0,2.0,0.08,0.9,0,'#7a5a3e'); for(const [a,c] of [[0.88,0.36],[-0.88,0.36],[0.88,-0.36],[-0.88,-0.36]]) b.put(B,a,0.46,c,0.09,0.64,0.09,0,'#5a4434');
    for(const sz of [-1,1]){ b.put(B,0,0.46,sz*0.74,1.8,0.06,0.3,0,'#6b4f37'); for(const e of [-1,1]) b.put(B,e*0.75,0.3,sz*0.74,0.06,0.32,0.26,0,'#5a4434'); }
    b.put(B,-0.3,0.87,0.05,0.5,0.02,0.34,0,'#5e2e28'); S0(); for(const e of [-1,1]){ b.put(B,-0.3+e*0.12,0.89,0.05,0.23,0.025,0.3,0,'#e2d6bc'); S0(); }
    b.put(B,0.5,0.89,-0.1,0.32,0.06,0.24,0.3,'#3c4750'); S0(); b.put(B,0.52,0.945,-0.12,0.28,0.05,0.22,0.1,'#6e3a30'); S0();
    b.put(B,0.85,0.9,0.22,0.08,0.06,0.08,0,'#c9a24a'); b.put(B,0.85,1.05,0.22,0.05,0.24,0.05,0,'#efe6d0'); b.put(CGEO.cone4,0.85,1.23,0.22,0.035,0.11,0.035,0,'#ffb24a'); last().surf=8;
    b.col(0,0,1.05,0.5);
    s.inner={hx:3.5,hz:2.6};
  }
  else if(t==='florist'){   // (edits138) a flower shop: plaster and timber under a tiled roof, its door to one side, a shop window over three boxes of flowers, an awning and a sign; inside a counter, a shelf of pots and pails of blooms
    const w=5.0, d=4.0, h=3.0, wc='#ddd0b0', bm='#5a4434', last=()=>b.P[b.P.length-1], S0=()=>{ last().surf=0; }, bloom=Ico(1,0), FL=['#c8963a','#a8403a','#d8ae57','#7a5a8a','#ddd3c0'];
    """ + ROOF + r"""
    bbRoom(b,w,d,h,wc,{dx:-1.35,dw:1.2,dh:2.4,win:false});
    roofOn(w,d,h,2.1,4.15,5.15,'#7f4a35',wc);
    for(const sx of [-1,1]) for(const sz of [-1,1]) b.put(B,sx*(w/2-0.08),(h-0.24)/2,sz*(d/2-0.08),0.24,h-0.24,0.24,0,bm);
    for(const sz of [-1,1]) b.put(B,0,h-0.14,sz*(d/2-0.08),w+0.08,0.2,0.24,0,bm);
    for(const sx of [-1,1]) b.put(B,sx*(w/2-0.08),h-0.14,0,0.24,0.2,d-0.4,0,bm);
    // a mound of leaves and blooms over (x,y,z), sx by sz across
    let q=5; const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
    const blooms=(x,y,z,sx,sz,n,cols,r1)=>{ b.put(bloom,x,y,z,sx,0.15,sz,0,'#4d6b3a'); for(let i=0;i<n;i++){ const r0=(r1||0.075)+rnd()*0.035; b.put(bloom,x+(rnd()-0.5)*sx*1.5,y+0.08+rnd()*0.08,z+(rnd()-0.5)*sz*1.3,r0,r0*0.75,r0,rnd()*3,cols[i%cols.length]); } };
    // windows: dark glass outside, lit inside, a timber frame each side and mullions
    const win=(cx,cz,ry,y0,ww,wh,nm)=>{ const nx=Math.sin(ry), nz=Math.cos(ry), c=Math.cos(ry), s2=Math.sin(ry), f=(o,x,y,sx,sy,sz)=>{ b.put(B,cx+nx*o+x*c,y,cz+nz*o-x*s2,sx,sy,sz||0.04,ry,bm); };
      f(0.15,0,y0+wh/2,ww+0.2,wh+0.2); b.put(B,cx+nx*0.17,y0+wh/2,cz+nz*0.17,ww,wh,0.04,ry,'#262a30'); S0(); f(0.19,0,y0-0.13,ww+0.3,0.07,0.12);
      f(-0.135,0,y0+wh/2,ww+0.16,wh+0.16,0.03); b.put(B,cx-nx*0.14,y0+wh/2,cz-nz*0.14,ww,wh,0.04,ry,'#9a9884'); last().surf=9;
      for(let i=1;i<=nm;i++) for(const o of [0.2,-0.17]) f(o,-ww/2+ww*i/(nm+1),y0+wh/2,0.06,wh); };
    // the shop window, the awning over it, its edge hanging, and three boxes of flowers before it
    { const x0=-0.35, x1=2.05, xm=(x0+x1)/2, y0=0.85, y1=2.15;
      win(xm,d/2-0.13,0,y0,x1-x0,y1-y0,2);
      const ay=2.37, az=d/2+0.18, ax0=xm-0.075, aw=x1-x0+0.35; b.put(B,ax0,ay,az,aw,0.04,0.46,0,'#5e6e4e'); S0(); last().m.premultiply(T(-ax0,-ay,-az)).premultiply(M4().makeRotationX(0.62)).premultiply(T(ax0,ay,az));
      b.put(B,ax0,2.17,d/2+0.36,aw,0.14,0.02,0,'#5e6e4e'); S0();
      for(let i=0;i<3;i++){ const x=x0+0.38+i*0.82; b.put(B,x,0.24,d/2+0.17,0.74,0.48,0.34,0,'#7a5a3e'); b.put(B,x,0.5,d/2+0.17,0.78,0.05,0.38,0,'#5a4434'); blooms(x,0.53,d/2+0.17,0.34,0.15,9,[FL[i%4],FL[(i+1)%4],FL[(i+2)%4],FL[(i+3)%4]],0.095); } }
    // a pail of flowers by the door, and a sign over it: a board with two blooms
    b.put(CGEO.cyl8,-2.22,0.2,d/2+0.2,0.15,0.4,0.15,0,'#6a6e72'); blooms(-2.22,0.43,d/2+0.2,0.15,0.15,4,[FL[3],FL[2],FL[1],FL[4]]);
    b.put(B,-2.22,2.62,d/2+0.19,0.04,0.04,0.38,0,'#3a3a3e'); b.put(B,-2.22,2.42,d/2+0.21,0.04,0.36,0.32,0,'#7a5a3e'); for(const e of [-1,1]) b.put(bloom,-2.22+e*0.03,2.42,d/2+0.21,0.025,0.09,0.09,0,FL[1]);
    // windows in each end and in the back
    for(const sx of [-1,1]) win(sx*(w/2-0.13),0,sx*Math.PI/2,1.2,0.7,0.9,1);
    win(-1.4,-(d/2-0.13),Math.PI,1.3,0.6,0.8,1);
    // inside: a counter at the back with a vase on it, a shelf of potted flowers over it, pails of blooms along the wall
    b.put(B,0.5,0.59,-1.45,2.0,0.9,0.5,0,'#6b4f37'); b.put(B,0.5,1.065,-1.45,2.1,0.05,0.58,0,'#8a6744'); b.col(0.5,-1.45,1.05,0.3);
    b.put(CGEO.cyl8,0.9,1.2,-1.45,0.08,0.22,0.08,0,'#8a8f94'); blooms(0.9,1.34,-1.45,0.1,0.1,3,[FL[0],FL[3],FL[1]]);
    b.put(B,0.5,1.72,-(d/2-0.26)+0.14,1.7,0.05,0.28,0,'#6b4f37'); for(const x of [-0.2,1.2]) b.put(B,x,1.6,-(d/2-0.26)+0.1,0.05,0.18,0.2,0,'#5a4434');
    for(const [x,c] of [[-0.1,[FL[1],FL[4]]],[0.5,[FL[2],FL[0]]],[1.1,[FL[3],FL[4]]]]){ b.put(CGEO.cyl8,x,1.82,-(d/2-0.26)+0.14,0.085,0.15,0.085,0,'#9a5a3a'); blooms(x,1.92,-(d/2-0.26)+0.14,0.09,0.09,3,c,0.06); }
    for(const z of [-0.5,0.4]){ b.put(CGEO.cyl8,2.0,0.34,z,0.16,0.4,0.16,0,'#6a6e72'); blooms(2.0,0.57,z,0.15,0.15,4,z<0?[FL[1],FL[2],FL[1],FL[4]]:[FL[3],FL[0],FL[3],FL[4]]); }
    s.inner={hx:2.5,hz:2};
  }
  else if(t==='statue'){   // (edits138) a statue: a warrior of grey stone on a plinth, robed and cloaked, a helm on his head, a round shield on his arm and his sword raised high
    const sc='#8e8a82', pl='#8f897d', last=()=>b.P[b.P.length-1], S0=()=>{ last().surf=0; }, rotAt=(R,x,y,z)=>{ last().m.premultiply(T(-x,-y,-z)).premultiply(R).premultiply(T(x,y,z)); }, hd=Ico(1,1), knob=Ico(1,0), cone8=new THREE.ConeGeometry(1,1,8), k=1.15, y0=1.34, Y=v=>y0+v*k;
    b.put(B,0,0,0,2.04,0.3,2.04,0,pl); last().surf=1; b.put(B,0,0.25,0,1.8,0.2,1.8,0,pl); last().surf=1; b.put(B,0,0.725,0,1.56,0.75,1.56,0,'#9a9488'); last().surf=1; b.put(B,0,1.18,0,1.8,0.16,1.8,0,pl); last().surf=1;
    b.put(B,0,0.75,0.795,0.84,0.36,0.03,0,'#8a8478'); S0();   // a smooth panel on its face
    b.col(0,0,0.9,0.9);
    b.put(B,0,1.3,0,0.84,0.08,0.66,0,sc); S0();
    for(const sx of [-1,1]){ b.put(B,sx*0.11*k,Y(0.05),0.06*k,0.13*k,0.1*k,0.27*k,0,sc); S0(); b.put(CGEO.post8,0,0,0,1,1,1,0,sc); S0(); last().m=TRS(sx*0.11*k,Y(0.33),0,0,0.095*k,0.58*k,0.105*k,Math.PI); }   // feet, legs
    b.put(CGEO.post8,0,Y(0.79),0,0.28*k,0.5*k,0.22*k,0,sc); S0();   // a tunic to the knee
    b.put(CGEO.post8,0,0,0,1,1,1,0,sc); S0(); last().m=TRS(0,Y(1.33),0,0,0.27*k,0.62*k,0.17*k,Math.PI);   // the body, broad at the chest
    b.put(B,0,Y(1.04),0,0.46*k,0.08*k,0.38*k,0,sc); S0();   // belt
    for(const sx of [-1,1]) b.put(knob,sx*0.25*k,Y(1.6),0,0.12*k,0.1*k,0.12*k,0,sc);
    b.put(CGEO.cyl8,0,Y(1.7),0,0.06*k,0.12*k,0.06*k,0,sc); S0(); b.put(hd,0,Y(1.86),0.01,0.115*k,0.14*k,0.125*k,0,sc);
    b.put(CGEO.cyl8,0,Y(1.93),0.005,0.128*k,0.035*k,0.136*k,0,sc); S0(); b.put(cone8,0,Y(2.03),0.005,0.126*k,0.2*k,0.134*k,0,sc); S0();   // a helm
    b.put(B,0,Y(0.95),-0.19*k,0.56*k,1.3*k,0.05*k,0,sc); S0(); rotAt(M4().makeRotationX(0.1),0,Y(1.6),-0.19*k);   // cloak
    // the left arm bent, a round shield on it
    b.put(B,0.33*k,Y(1.39),0,0.13*k,0.42*k,0.14*k,0,sc); S0();
    b.put(B,0.34*k,Y(1.18)-0.18*k,0,0.12*k,0.36*k,0.13*k,0,sc); S0(); rotAt(M4().makeRotationX(-1.2),0.34*k,Y(1.18),0);
    { const cx=0.43*k, cy=Y(1.12), cz=0.17*k, R=M4().makeRotationY(-0.4).multiply(M4().makeRotationZ(Math.PI/2)); b.put(CGEO.cyl8,0,0,0,0.3*k,0.05*k,0.3*k,0,sc); S0(); last().m.premultiply(R).premultiply(T(cx,cy,cz));
      b.put(knob,cx+0.92*0.035*k,cy,cz+0.39*0.035*k,0.06*k,0.06*k,0.06*k,0,sc); }
    // the right arm raised, the sword in his fist
    { const px=-0.3*k, py=Y(1.6); b.put(B,px,py-0.2*k,0,0.13*k,0.4*k,0.14*k,0,sc); S0(); rotAt(M4().makeRotationZ(-2.6),px,py,0);
      const ex=px+0.4*k*Math.sin(-2.6), ey=py-0.4*k*Math.cos(-2.6); b.put(B,ex,ey-0.18*k,0,0.12*k,0.36*k,0.13*k,0,sc); S0(); rotAt(M4().makeRotationZ(-2.95),ex,ey,0);
      const hx=ex+0.36*k*Math.sin(-2.95), hy=ey-0.36*k*Math.cos(-2.95), R=()=>M4().makeRotationZ(0.19);
      b.put(B,hx,hy,0,0.14*k,0.14*k,0.14*k,0,sc); S0();
      for(const [y,sx,sy,sz] of [[-0.13,0.07,0.07,0.07],[0,0.045,0.2,0.045],[0.12,0.32,0.05,0.06],[0.65,0.075,1.0,0.025]]){ b.put(B,hx,hy+y*k,0,sx*k,sy*k,sz*k,0,sc); S0(); rotAt(R(),hx,hy,0); } }
  }
  else if(t==='school'){""")

# their pictures in the list of works
r('''  healer:'<svg viewBox="0 0 32 32"><path d="M16 4c7 4 10 10 6 18''', '''  chapel:'<svg viewBox="0 0 32 32"><path d="M12 28V18.5l7-6.5 7 6.5V28z" fill="#c8c2b6"/><path d="M10.6 19.6L19 11.8l8.4 7.8" fill="none" stroke="#4f545c" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 28v-3.6a2 2 0 0 1 4 0V28z" fill="#2a2420"/><rect x="4" y="13" width="7" height="15" fill="#d8ae57"/><path d="M3.4 13.4L7.5 6l4.1 7.4z" fill="#4f545c"/><path d="M6.2 20v-2.2a1.3 1.3 0 0 1 2.6 0V20z" fill="#5a4214"/><path d="M7.5 1.2v4.4M5.9 2.8h3.2" stroke="#ffd24d" stroke-width="1.3"/></svg>',
  library:'<svg viewBox="0 0 32 32"><rect x="2.5" y="26" width="27" height="3" fill="#6b4f37"/><rect x="4" y="9" width="4.4" height="17" fill="#8a3a30"/><rect x="9" y="6" width="4" height="20" fill="#3a5a7a"/><rect x="13.6" y="11" width="4.8" height="15" fill="#c9a24a"/><rect x="19" y="8" width="3.8" height="18" fill="#6a2e2a"/><rect x="22.6" y="11.5" width="4.4" height="15" fill="#34506a" transform="rotate(14 24.8 26)"/><path d="M4 12.5h4.4M4 22h4.4M9 9.5h4M9 22.5h4M19 11.5h3.8M19 22.5h3.8" stroke="#d8ae57" stroke-width="1.1"/><path d="M13.6 14h4.8M13.6 22.5h4.8" stroke="#6b4a1e" stroke-width="1.1"/></svg>',
  florist:'<svg viewBox="0 0 32 32"><path d="M10 19c0-3 .5-5.5 1.5-8M16 19v-9M22 19c0-3-.5-5.5-1.5-8" stroke="#5a7a3a" stroke-width="1.8" fill="none"/><path d="M16 17c-3 0-5-1.4-6-3 2.6-.4 4.8.4 6 3zM16 16c2.8 0 4.6-1.6 5.4-3.4-2.4-.2-4.4.8-5.4 3.4z" fill="#4d6b3a"/><circle cx="10.5" cy="10" r="3.6" fill="#c8963a"/><circle cx="16" cy="7" r="3.9" fill="#a8403a"/><circle cx="21.5" cy="10" r="3.6" fill="#7a5a8a"/><circle cx="10.5" cy="10" r="1.3" fill="#6b4a1e"/><circle cx="16" cy="7" r="1.4" fill="#d8ae57"/><circle cx="21.5" cy="10" r="1.3" fill="#d8ae57"/><rect x="4" y="18.5" width="24" height="2.8" fill="#5a4434"/><path d="M5.5 21.3h21l-1.6 7.2H7.1z" fill="#8a6744"/></svg>',
  statue:'<svg viewBox="0 0 32 32"><rect x="5.5" y="27.4" width="21" height="2.6" fill="#7a756c"/><rect x="8" y="21.6" width="16" height="6" fill="#8f8a80"/><rect x="7" y="20.4" width="18" height="2" fill="#a8a296"/><path d="M14.2 20.4v-5h1.6v5zM16.6 20.4v-5h1.6v5z" fill="#c4bfb4"/><path d="M13.4 15.8h5.6l-.5-6.2h-4.6z" fill="#c4bfb4"/><circle cx="16.2" cy="7.4" r="1.9" fill="#c4bfb4"/><path d="M18.6 10.2l1.2 4.6" stroke="#c4bfb4" stroke-width="1.6" stroke-linecap="round"/><path d="M14 10.4L10.8 6.4" stroke="#c4bfb4" stroke-width="1.6" stroke-linecap="round"/><path d="M10.6 6.6L7.6 1.6" stroke="#e8e4da" stroke-width="1.3" stroke-linecap="round"/><path d="M9.2 7.8l3-1.8" stroke="#d8ae57" stroke-width="1.2" stroke-linecap="round"/></svg>',
  healer:'<svg viewBox="0 0 32 32"><path d="M16 4c7 4 10 10 6 18''')
