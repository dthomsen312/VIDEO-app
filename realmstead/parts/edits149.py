# The way up never waits (the owner, 26 December: "a lot of social mobility and upward mobility for the player to navigate ... even if
# you're starting at the bottom with nothing. You'll be able to figure it out"). A bot played three worlds from nothing, doing what the
# path asks, with a clock on every goal: it stood still where the path did.
# ---- what comes by itself (a dawn; a subject your scholars are at) is passed over: the path asks for the next thing you can do, and
# the goal is marked and paid for the moment it comes
r("function curGoal(){ const p=pth(); for(const C of CHAPTERS) for(const g of C.g) if(!p.done[g.id]&&goalOn(C,g)) return {C,g}; return null; }",
"""const goalWaits=g=>{ try{ return !!(g.wait&&g.wait()&&!goalOk(g)); }catch(e){ return false; } };
function curGoal(){ const p=pth(); let w=null; for(const C of CHAPTERS) for(const g of C.g) if(!p.done[g.id]&&goalOn(C,g)){ if(!goalWaits(g)) return {C,g}; w=w||{C,g}; } return w; }""")
r("{id:'dawn',ic:'sun',t:'See the next dawn',","{id:'dawn',ic:'sun',t:'See the next dawn',wait:()=>true,")
r("{id:'learn',ic:'star',key:'K',t:'Learn something new',ok:()=>Object.keys((colony&&colony.tech)||{}).length>0,",
"{id:'learn',ic:'star',key:'K',t:()=>{ const T=studied(); return T?'Learn '+T.name:'Learn something new'; },ok:()=>Object.keys((colony&&colony.tech)||{}).length>0,wait:studying,n:()=>{ const T=studied(); return T?T.cost:0; },v:()=>Math.floor((colony&&colony.rp)||0),")
# ---- the arrow: the first chest in the open, a horse for hire where none runs wild, and for a sword the iron and then an anvil
r("// (edits106) where a good the path asks for comes from: your own source for it, else the nearest trading post",
"""const studied=()=>colony&&colony.research?TECHS.find(t=>t.id===colony.research):null, studying=()=>!!studied()&&myWorks().some(s=>s.type==='school'&&s.workers&&s.workers.length);
// a chest by the walk to it, one in a cave counting its way down as well (and the first of all in the open, if there is one)
function chestGoal(first){ const under=player.y<groundAt(player.x,player.z)-2.5; let b=null, bd=1e12;
  for(const c of chestsNear(900)){ const w=c.m&&!under?c.m:c, d=Math.hypot(w.x-player.x,w.z-player.z)+(c.m&&!under?(first?2000:6*Math.max(0,c.m.y-c.y)):0); if(d<bd){ bd=d; b=c; } } return chestWay(b); }
const wildHorse=()=>near(mobs,m=>m.kind==='horse'&&!m.dead&&!m.ridden&&(!m.tamed||m.owner===MY_ID));
// a place in the nearest town that has it: its gate, then the place itself once you are within the walls
const inTown=(has)=>{ for(const c of CITIES.filter(c=>c.t&&c.t.fac&&!gateHostile(c,player)).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))){ const s=has(c); if(s) return cityOf(player.x,player.z,0)===c?s:gateOf(c); } return null; };
const stableAt=()=>near([inTown(c=>townSpots(c).find(s=>s.kind==='coach')),...INNS.map(n=>n.stations.find(s=>s.kind==='stable'))].filter(Boolean));
const anvilAt=()=>near([inTown(c=>near(cityStations(c),s=>s.kind==='anvil')),...structs.filter(s=>s.stations&&player.fac&&s.fac===player.fac).map(s=>s.stations.find(q=>q.kind==='anvil'))].filter(Boolean));
// (edits106) where a good the path asks for comes from: your own source for it, else the nearest trading post""")
r("ok:()=>cnt('chest')>0,at:()=>chestWay(nearChest(900)),","ok:()=>cnt('chest')>0,at:()=>chestGoal(true),")
r("v:()=>cnt('chest'),at:()=>chestWay(nearChest(900)),","v:()=>cnt('chest'),at:()=>chestGoal(false),")
r("need:()=>({grain:2}),at:()=>near(mobs,m=>m.kind==='horse'&&!m.dead&&!m.ridden),","need:()=>wildHorse()?{grain:2}:{coins:5},at:()=>wildHorse()||stableAt(),")
r("ok:()=>inv.sword>0,need:()=>({wood:6,iron:6}),at:boardAt,","ok:()=>inv.sword>0,need:()=>({wood:6,iron:6}),at:()=>(inv.wood||0)<6||(inv.iron||0)<6?shortAt({wood:6,iron:6}):anvilAt()||boardAt(),")
# ---- hands: in a player's realm each workplace has one before any has two, and an empty one takes a hand from where there are most
# (one a tick). A school 40 m "further" than the camp never had a scholar, so nothing was ever learned
cut("function assignJobs(fid){\n","// (edits107) room for newcomers in a realm:","""function assignJobs(fid){
  const works=facWorks(fid), own=humanRealm(facById[fid]), slots=s=>WORK.find(w=>w.id===s.type).slots;
  for(const s of works) s.workers=(s.workers||[]).filter(m=>!m.dead&&m.job===s&&m.fac===s.fac);
  const free=m=>{ m.job=null; if(m.toolMesh){ if(m.toolMesh.parent) m.toolMesh.parent.remove(m.toolMesh); m.toolMesh=null; } };
  const give=(m,s)=>{ m.job=s; s.workers.push(m); const tk=JOB_TOOL[s.type]; if(tk&&!m.toolMesh){ m.toolMesh=new THREE.Mesh(RG[tk],vcMat); (m.ppl?m.ppl.handR:m.rig.handR).add(m.toolMesh); } };
  for(const m of facVillagers(fid)){
    if(m.job&&(m.job.fac!==m.fac||structs.indexOf(m.job)<0)) free(m);
    if(m.job) continue;
    let best=null,bd=1e12;
    for(const s of works){ if(s.workers.length>=slots(s)) continue; const d=Math.hypot(s.x-m.x,s.z-m.z)+(s.type==='school'||LEISURE4.has(s.type)?40:0)+(own&&s.workers.length?1e4:0); if(d<bd){bd=d;best=s;} }
    if(best) give(m,best);
  }
  if(!own) return;
  const bare=works.find(s=>!s.workers.length&&slots(s)>0); if(!bare) return;
  let full=null; for(const s of works) if(s.workers.length>1&&(!full||s.workers.length>full.workers.length)) full=s;
  if(full){ const m=full.workers.pop(); woodDrop(m); m.wback=false; m.working=false; m.cpath=null; free(m); give(m,bare); }
}
""")
# ---- from the second fire on: Plenty (works, homes, a first sale, learning, people and their contentment), Riches (shops, and the
# workshops that make what the dear things are made of) and The great game (a rival outgrown, a war room, steel, an army). "Outgrow a
# rival" came at minute 20 with 103 of its 167 and nothing in between for 25 minutes. What earns comes before what costs: a City Center,
# some 500 coins of bricks, planks and iron, was asked for before any stall but the first, and one bot saved half an hour for it; the
# Grand Beacon's 900 coins stood for an hour before every deed of Legend, and is now the last but the crown
r("{id:'shops',ic:'coins',t:'Own shops',n:3,v:()=>shopsMine().length,when:()=>shopLimit()>2,","{id:'shops',ic:'coins',t:'Own shops',n:3,v:()=>shopsMine().length,when:()=>shopLimit()>2,at:()=>stallAt(),")
r("else { if((inv[k]||0)<1) break; inv[k]--; give('coins',sellPrice(c,k)); nudgePrice(c,k,0.96); }","else { if((inv[k]||0)<1) break; inv[k]--; const p=sellPrice(c,k); give('coins',p); tally('sold',p); nudgePrice(c,k,0.96); }")
r("C.crates.splice(i,1); give('coins',p); nudgePrice(c,cr.k,0.9);","C.crates.splice(i,1); give('coins',p); tally('sold',p); nudgePrice(c,cr.k,0.9);")
r("steel:()=>myWork('forge'),","steel:()=>myWork('forge'),grain:()=>nearKnown(75,o=>o.t===WHEAT)||myWork('farm'),")
r("const CHAPTERS=[","""const workGoal=(id,ic,t,rw)=>{ const cost=()=>effCost(WORK.find(w=>w.id===id).cost); return {id,ic,key:'B',t,ok:()=>hasWork(id)||cnt('build_'+id)>0,need:cost,at:()=>shortAt(cost()),rw}; };
// a workshop whose subject must be learned: first the subject (passed over while your scholars are at one), then the place
const knows=id=>!!((colony&&colony.tech)||{})[id], firstLack=id=>{ const T=TECHS.find(t=>t.id===id), q=(T.req||[]).find(r=>!knows(r)); return q?firstLack(q):T; };
const craftGoal=(id,ic,t,tech,rw,when)=>{ const W=workGoal(id,ic,t,rw); return {id,ic,tt:t,get key(){ return knows(tech)?'B':'K'; },t:()=>knows(tech)?t:'Learn '+firstLack(tech).name,ok:W.ok,wait:()=>!knows(tech)&&studying(),need:()=>knows(tech)?W.need():null,at:()=>knows(tech)?W.at():null,when,rw}; };
const shopTop=()=>{ let b=null; for(const k of shopsMine()){ const s=shopBy(k), lv=SHOPS[k].lv; if(!s||lv>2) continue; const p=shopPrice(s,lv+1), c=p+(lv<2?shopPrice(s,3):0); if(!b||c<b.c) b={s,p,c}; } return b; };
const CHAPTERS=[""")
cut("  Object.assign(fireGoal('center',4,[80,200])","  {id:'shops',ic:'coins',t:'Own shops',","")
cut("  {id:'two',ic:'torch',t:'Hold two fires',"," {n:'Legend',g:[","""  {id:'two',ic:'torch',key:'B',t:'Hold two fires',n:2,v:()=>facTowers(player.fac).length,rw:[80,180]}]},
 {n:'Plenty',when:ownsRealm,g:[
  Object.assign(workGoal('mine','stone','Open a mine',[30,90]),{when:()=>hasWork('mine')||landHas().ok}),
  workGoal('market','coins','Raise a market',[30,90]),
  {id:'homes',ic:'hut',key:'B',t:'Build homes',n:3,v:()=>structs.filter(s=>s.type==='hut'&&s.fac===player.fac).length,at:homeFire,rw:[40,110]},
  workGoal('bakery','grain','Open a bakery',[30,90]),
  {id:'sell',ic:'coins',t:'Sell goods',n:60,v:()=>cnt('sold'),at:()=>postAt(),rw:[30,90]},
  {id:'learn3',ic:'star',key:'K',t:'Learn more',n:3,v:()=>Object.keys((colony&&colony.tech)||{}).length,wait:studying,rw:[50,130]},
  {id:'folk',ic:'folk',key:'B',t:'Settle people',n:8,v:()=>citizensOf(player.fac).length,wait:()=>!colony.hungry&&newcomerRoom(player.fac,colony.stats.health>=2?3:2)>0,rw:[50,130]},
  {id:'happy',ic:'heart',key:'K',t:'Keep them content',n:60,v:()=>Math.round(moodOf(player.fac)),rw:[60,150]}]},
 {n:'Riches',when:ownsRealm,g:[
  {id:'shops5',ic:'coins',t:'Own shops',n:5,v:()=>shopsMine().length,when:()=>shopLimit()>4,at:()=>stallAt(),rw:[100,240]},
  {id:'fine',ic:'coins',t:()=>{ const u=shopTop(); return u?'Make your '+shopName(u.s).toLowerCase()+' the finest':'Make a shop the finest'; },when:()=>shopsMine().length>0,ok:()=>shopsMine().some(k=>SHOPS[k].lv>2),need:()=>{ const u=shopTop(); return {coins:u?u.p:75}; },at:()=>{ const u=shopTop(); return u?{x:u.s.cx,z:u.s.cz}:null; },rw:[100,240]},
  craftGoal('sawmill','wood','Raise a sawmill','carpentry',[50,130]),
  Object.assign(workGoal('claypit','stone','Dig a clay pit',[40,110]),{when:()=>hasWork('claypit')||!!landHas().clay,at:()=>hasCost(effCost({wood:20}))?landHas().clay:shortAt(effCost({wood:20}))}),
  craftGoal('kiln','stone','Raise a kiln','masonry',[50,130],()=>hasWork('kiln')||hasWork('claypit')||!!landHas().clay),
  Object.assign(fireGoal('center',4,[80,200]),{at:()=>shortAt(TIERS[4].cost)})]},
 {n:'The great game',when:ownsRealm,g:[
  {id:'outgrow',ic:'flag',t:()=>{ const r=nextRival(); return r?'Outgrow '+r.f.name:'Outgrow a rival'; },ok:()=>{ const L=powerRanks(), i=L.findIndex(r=>r.f.id===player.fac); return i>=0&&i<L.length-1; },n:()=>{ const r=nextRival(); return r?r.p:1; },v:()=>powerOf(facById[player.fac]),rw:[80,200]},
  workGoal('warroom','flag','Raise a war room',[60,150]),
  craftGoal('forge','stone','Raise a forge','smelting',[80,200]),
  {id:'army',ic:'sword',t:'Raise an army',n:30,v:()=>Math.max(Math.floor(troopsOf(player.fac).army||0),cnt('recruit')),at:()=>near(structs,s=>s.type==='barracks'&&s.fac===player.fac),rw:[100,220]}]},
""")
r("  {id:'crown',ic:'crown',t:'Wear the crown',","  {id:'win',ic:'sword',t:'Win a fire in war',when:ownsRealm,ok:()=>cnt('won')>0,rw:[150,400]},\n  Object.assign(fireGoal('beacon',5,[120,300]),{when:ownsRealm,at:()=>shortAt(TIERS[5].cost)}),\n  {id:'crown',ic:'crown',t:'Wear the crown',")
r("barracks:'barracks',sword:'sword',cook:'cook'};","barracks:'barracks',sword:'sword',cook:'cook',mine:'mine',market:'market',homes:'hut',folk:'hut',bakery:'bakery',warroom:'warroom',two:'torch',sawmill:'sawmill',claypit:'claypit',kiln:'kiln',forge:'forge'};")
r("  hut:IC('","""  folk:IC('<circle cx="8" cy="6" r="3.500" fill="#f0d2ae"/><path d="M2 21c0-7 2-10 6-10s6 3 6 10z" fill="#5f86b8"/><circle cx="17" cy="8" r="3" fill="#d9b48c"/><path d="M12.500 21c0-6 1.500-8.500 4.500-8.500s5 2.500 5 8.500z" fill="#c9963a"/>'),
  heart:IC('<path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z" fill="#d0614f"/><path d="M6 6.500c-1 .500-1.500 1.500-1.500 2.500" stroke="#f3b9ab" stroke-width="1.600" fill="none" stroke-linecap="round"/>'),
  hut:IC('""")
# ---- a mine where there is rock within a walk, as a camp stands within a walk of its trees (edits104): three stones within 24 m of the
# place itself were wanted, and round 31337's fire there is no such place, so the mine it was asked for could not be built. Its iron and
# coal are what lies within that walk; with no rock about at all the path does not ask for one
r("function woodsNear(x,z,r,want){","""const woodsNear=(x,z,r,want)=>madeNear(x,z,r,want,isWoody);
function madeNear(x,z,r,want,kind){""")
r("for(const o of c.objs){ if(!o.alive||!isWoody(o.t)) continue; const dx=o.x-x, dz=o.z-z; if(dx*dx+dz*dz<r2&&++n>=want) return n; }",
"for(const o of c.objs){ if(!o.alive||!kind(o.t,o)) continue; const dx=o.x-x, dz=o.z-z; if(dx*dx+dz*dz<r2&&++n>=want) return n; }")
r("// (edits104) how many trees (up to want) stand within r of a place, on land already made: no square made or asked for","// (edits104) how many trees, or things of a kind, up to want, stand within r of a place, on land already made: no square made or asked for")
r("else if(id==='mine'&&!mine.adit&&objsNear(x,z,24).filter(o=>isRock(o.t)).length<3)","else if(id==='mine'&&!mine.adit&&madeNear(x,z,80,3,isRock)<3)")
r("  if(p.mine){ d.adit=p.mine.adit; d.aditZ=p.mine.aditZ; }","  if(p.mine){ d.adit=p.mine.adit; d.aditZ=p.mine.aditZ; Object.assign(d,oreAt(p.x,p.z)); }")
r("const near=objsNear(d.x,d.z,22); o.ores={iron:near.some(o=>o.t===IRON),coal:near.some(o=>o.t===COAL)};","const w=oreAt(d.x,d.z); o.ores={iron:w.iron||!!d.iron,coal:w.coal||!!d.coal};")
r("// raise a building for its owner (you, or another player when you host a shared world)","""// the ore within a walk of a mine (its builder's own page has that land made, the host's may not)
const oreAt=(x,z)=>({iron:madeNear(x,z,80,1,t=>t===IRON)>0,coal:madeNear(x,z,80,1,t=>t===COAL)>0});
// what your land has: rock within a walk of a fire (ok), and red clay flats inside it (a place on them), looked for every three seconds
const ROCKG={at:-1e9,ok:false,clay:null}, clayLand=o=>{ const h=groundAt(o.x,o.z); return ownerAt(o.x,o.z)===player.fac&&regionAt(o.x,o.z,h,moistAt(o.x,o.z),slopeAt(o.x,o.z))===REG_CLAY; };
function landHas(){ const now=performance.now(); if(now-ROCKG.at>3000){ ROCKG.at=now; const F=facTowers(player.fac); ROCKG.ok=F.some(f=>madeNear(f.x,f.z,95,3,isRock)>=3); ROCKG.clay=null;
  F.some(f=>madeNear(f.x,f.z,f.r,1,(t,o)=>t===CLAY&&clayLand(o)&&!!(ROCKG.clay=o))>0); } return ROCKG; }
// raise a building for its owner (you, or another player when you host a shared world)""")
# ---- what is built or raised at home is shown at the greatest of your fires, not the nearest: with all a City Center costs in hand the
# arrow led to a new Torch 150 m off. (The map's mark of home, and where to cook, stay the nearest)
r("const homeFire=()=>player.fac?near(towers,t=>t.fac===player.fac):null,","const myNearFire=()=>player.fac?near(towers,t=>t.fac===player.fac):null, homeFire=()=>{ if(!player.fac) return null; let m=-1; for(const t of towers) if(t.fac===player.fac&&t.tier>m) m=t.tier; return near(towers,t=>t.fac===player.fac&&t.tier===m); },")
r("  const hf=homeFire(); if(hf&&","  const hf=myNearFire(); if(hf&&")
r("ok:()=>cnt('craft_cook')>0,at:homeFire,","ok:()=>cnt('craft_cook')>0,at:myNearFire,")
# (the list of chapters names a workshop by its place, whatever the panel asks for first)
r("+esc(p.done[g.id]||!(g.id==='town'||g.id==='outgrow')||(on&&c.g===g)?val(g.t):","+esc(g.tt&&!(on&&c.g===g)?g.tt:p.done[g.id]||!(g.id==='town'||g.id==='outgrow')||(on&&c.g===g)?val(g.t):")
# ---- the glow round "Choose a gift" was a growing shadow, painted again every frame for as long as the gift waited: now one that is faded
r("color:#1a1203;font:800 16px var(--display);animation:beat 1.1s ease-in-out infinite alternate}","color:#1a1203;font:800 16px var(--display);position:relative}#giftbtn::after{content:'';position:absolute;inset:-2px;border-radius:999px;pointer-events:none;box-shadow:0 0 0 7px rgba(255,205,80,.28);animation:beat 1.1s ease-in-out infinite alternate}")
r("@keyframes beat{from{box-shadow:0 0 0 0 rgba(255,205,80,.1)}to{box-shadow:0 0 0 7px rgba(255,205,80,.28)}}","@keyframes beat{from{opacity:.05}to{opacity:1}}")
r(".fd,#giftbtn,.bar.low,",".fd,#giftbtn::after,.bar.low,")
# ---- a pouch dropped on a face too steep to stand on (or on a ledge of one) lay out of reach for good, with all you carried: it rolls down
# as you would have slid, to ground you can walk away over; to the water's edge under a sea cliff (you can swim there)
r("function pouchSpot(){","""// ground one can walk (or swim) away over from here: 40 m of it, or a good field's worth. If not, the lowest place off its rim
function pouchShut(x0,z0){
  const seen=new Set([0]), q=[[0,0]], h0=groundAt(x0,z0); let low=null, lo=h0-0.2;
  for(let n=0;n<q.length;n++){ const [i,j]=q[n]; if(i*i+j*j>711||q.length>700) return null;
    for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){ const a=i+u, b=j+v, k=a*1000+b; if(seen.has(k)) continue; seen.add(k);
      const x=x0+a*1.5, z=z0+b*1.5, g=groundAt(x,z); if(g<0.2||slopeAt(x,z)<=MAX_WALK*0.95) q.push([a,b]); else if(g<lo){ lo=g; low={x,z}; } } }
  return low||{x:x0,z:z0,pit:1}; }
function pouchFoot(x,z){
  const ok=(x,z)=>groundAt(x,z)<0.2||slopeAt(x,z)<=MAX_WALK*0.92; let s=null;
  for(let k=0;k<10;k++){
    for(let i=0;i<500&&!ok(x,z);i++){ const e=0.6, gx=groundAt(x+e,z)-groundAt(x-e,z), gz=groundAt(x,z+e)-groundAt(x,z-e), L=Math.hypot(gx,gz)||1, nx=x-gx/L*0.6, nz=z-gz/L*0.6, g=groundAt(nx,nz); if(g<0.25||g>=groundAt(x,z)) break; x=nx; z=nz; }
    s=pouchShut(x,z); if(!s||s.pit) break; x=s.x; z=s.z; }
  // the bottom of a hole with steep sides: the nearest open ground round it
  if(s) for(let d=4,n=0;d<130&&n<24;d+=4) for(let a=0;a<6.28;a+=Math.min(1,6/d)){ const X=x+Math.cos(a)*d, Z=z+Math.sin(a)*d; if(groundAt(X,Z)<0.3||!ok(X,Z)) continue; n++; if(!pouchShut(X,Z)) return {x:X,z:Z}; }
  return {x,z}; }
function pouchSpot(){""")
r("  const fy=player.grounded?y:mobFloor(x,y,z); return {x,z,y:fy,f:onLand(x,z,fy)?0:1};","  const fy=player.grounded?y:mobFloor(x,y,z); if(Math.abs(fy-groundAt(x,z))<0.06){ const w=pouchFoot(x,z), far=Math.hypot(w.x-x,w.z-z)>5; return {x:w.x,z:w.z,y:groundAt(w.x,w.z),f:onLand(w.x,w.z,groundAt(w.x,w.z))?0:1,far}; }\n  return {x,z,y:fy,f:1};")
r("  } else PCH.line='Your pouch lies where you fell.';","  } else PCH.line=S.far?'Your pouch rolled down the slope.':'Your pouch lies where you fell.';")
r("window.realmstead={","window.realmstead={pouchFoot,")
