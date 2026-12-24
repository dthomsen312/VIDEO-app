# edits113: many settlements, held while you can keep them and defend them (the owner, 24 December: "I also want people to
# be able to build multiple settlements, so long as they can upkeep them and defend them from other players and random
# crusaders and attackers. Then they should be able to have as many lands as they want").
# - Raiders: once a realm holds two fires or more (from the third day, while its ruler is in the world), a warband of
#   outlaws now and then sets out from the wilds against one of them, in the open (the war bar counts it down): the more
#   fires, the more often. It goes for the fire it can hope to take (`raidPick`: rich and lightly held; the realm's
#   greatest fire, and a fire where a band was broken, least). An unguarded fire falls and outlaws hold it, and its land,
#   with guards of their own until someone cuts them down in one life and takes it back. What the outlaws learn of a realm
#   is kept (`RAID.mem`): a band broken there makes the next bigger but slower to come; a fire taken, the next sooner.
#   Never a kingdom's capital (a human-ruled kingdom's): its fall would give the outlaws the whole realm.
# - A fire that goes out (burnt down, put out, doused) sends its guards home to their realm's host, or a kingdom's to its
#   garrison; outlaws scatter. None is left at it for whoever lights it again (whoever did, inherited them).
# - The guards at your fires eat from your stores, half what a villager eats (soldiers of your host posted at a fire while
#   you are away are not counted): the more lands you hold and guard, the more food it takes.
# - The outlaws are known on every page from a world's start (a friend's page held back an outlaw hold's every change, and
#   dropped an outlaw warband from its war bar), with a colour for the land they hold, and they never fall.

# the outlaws, from a world's start, with a colour for their land (and nothing remembered of raids in another world)
r("factions=[]; facById={}; rel={};", "factions=[]; facById={}; outlawFac(); RAID.mem={}; RAID.live=[]; rel={};")
r("grudges:{},outlaw:true}; return facById[OUT]; }", "grudges:{},outlaw:true,col3:new THREE.Color('#4a3e34')}; return facById[OUT]; }")
# who never fall (their last hold gone dark, their camps and warbands live on)
r("  if(!f||f.fallen||facTowers(f.id).length) return;", "  if(!f||f.fallen||f.outlaw||facTowers(f.id).length) return;")

# a fire gone dark sends its guards home
r("      t.fac=null; buildTowerMesh(t); updateClaim(t,true); checkFallen(F);",
  "      fireOut(t,F); t.fac=null; buildTowerMesh(t); updateClaim(t,true); checkFallen(F);")
r("else { const f=facById[s.fac]; s.fac=null; s.fuel=0;", "else { const f=facById[s.fac]; fireOut(s,f); s.fac=null; s.fuel=0;")
r("""  t.fac=null; t.fuel=0; buildTowerMesh(t); updateClaim(t,true);
  if(seen){""", """  fireOut(t,F); t.fac=null; t.fuel=0; buildTowerMesh(t); updateClaim(t,true);
  if(seen){""")
# and a fire lit again (or taken up by a kingdom) has no guards from before
r("t.fac=fac; t.fuel=Math.min(TIERS[t.tier].cap,10);", "t.fac=fac; t.guard=0; t.reserve=0; t.fuel=Math.min(TIERS[t.tier].cap,10);")
r("t.fac=f.id; t.fuel=TIERS[t.tier].cap*0.6;", "t.fac=f.id; t.guard=0; t.reserve=0; t.fuel=TIERS[t.tier].cap*0.6;")

# the guards at your fires eat
r("  C.foodDebt+=vill.length*0.04*(1-0.15*S.health);", "  C.foodDebt+=vill.length*0.04*(1-0.15*S.health)+guardFood(player.fac);")

# raiders: a day's chance, the end of each raid, the warband's own word, and its way home to the wilds
r("  courtDay(); fiefDay(); farDay(day);", "  courtDay(); fiefDay(); farDay(day); raidDay(day);")
r("absentTick(); garrisonTick(); aslTick(); followTick();", "absentTick(); garrisonTick(); aslTick(); raidTick(); followTick();")
r("  if(T&&humanRealm(T)) noteFac(T.id,'An army of '+n+' from '+A.name", "  if(T&&humanRealm(T)&&fac!==OUT) noteFac(T.id,'An army of '+n+' from '+A.name")
r("function armyHome(a){ a.state='home'; const cap=capitalOf(a.fac); if(cap) armyRoute(a,cap.x,cap.z); }",
  "function armyHome(a){ a.state='home'; const cap=a.raid?null:capitalOf(a.fac); if(cap) armyRoute(a,cap.x,cap.z); else if(a.raid&&a.home) armyRoute(a,a.home.x,a.home.z); }")
# a blow on an outlaw hold's guard opens the fight for it as at any fire (the guards cut down stand again at your death)
r("""  if(!fid||fid===h.fac||fid==='outlaws') return;
  const f=facById[fid]; if(!f) return;
  const uid=h===player?MY_ID:h.uid;
  if(m&&!net.guest()){ const ft=aslFire(m); if(ft&&ft.fac===fid) aslOpen(ft,uid); }   // (edits112)""",
"""  if(!fid||fid===h.fac) return;
  const uid=h===player?MY_ID:h.uid;
  if(m&&!net.guest()){ const ft=aslFire(m); if(ft&&ft.fac===fid) aslOpen(ft,uid); }   // (edits112; edits113: an outlaw hold's too)
  if(fid==='outlaws') return;
  const f=facById[fid]; if(!f) return;""")

r("function armyHome(a){", """// ================= (edits113) raiders: outlaw warbands against a realm of several fires =================
const RAID={mem:{},live:[]}, RAID_FIRES=2, RAID_DAY=3;
function raidMem(fid){ return RAID.mem[fid]||(RAID.mem[fid]={won:0,lost:0,beat:{}}); }
function raidHere(F){ return net.active?rulerHere(F):rulesFac(F.id); }
// how well a fire is held: its guards (a kingdom's capital, its garrison), its own people at it, a town's walls
function raidGuard(t){
  const F=facById[t.fac];
  let d=t.isCapital&&F&&!isFounded(F)?(F.garrison||0):(t.guard||0);
  for(const h of humans()) if(h.fac===t.fac&&Math.hypot(h.x-t.x,h.z-t.z)<120) d+=6;
  if(t.tier>=3) d+=2;
  return d;
}
// the fire a warband goes for: the richest it can hope to take; not soon where a band was broken; the realm's greatest least
function raidPick(F,own){
  const M=raidMem(F.id), top=own.slice().sort((a,b)=>b.tier-a.tier)[0];
  let best=null,bs=-1e9;
  for(const t of own){
    const s=(1+t.tier)/(1+raidGuard(t))-((M.beat[t.id]||0)>time?5:0)-(t===top&&own.length>1?0.8:0)+Math.random()*0.1;
    if(s>bs){ bs=s; best=t; }
  }
  return best;
}
// where a band sets out: dry land no realm holds and no town covers, out of everyone's sight, 260-420 m from the fire
function raidFrom(t){
  const a0=Math.random()*6.2832;
  for(let k=0;k<32;k++){
    const a=a0+k*2.39996, d=260+((k*7)%5)*40, x=t.x+Math.sin(a)*d, z=t.z+Math.cos(a)*d;
    if(groundAt(x,z)<1||ownerAt(x,z)||cityOf(x,z,30)||nearestHuman(x,z).d<200) continue;
    return {x,z};
  }
  return null;
}
// a band's size: by the fire's worth and the realm's lands; bigger where bands were broken before
function raidSize(F,t){
  const M=raidMem(F.id), k=clamp(1+0.25*M.lost-0.1*M.won,0.8,2);
  return Math.round(clamp((4+t.tier*2+facTowers(F.id).length*0.6)*k,6,30));
}
// a day's chance of a raid: more lands, more raids; sooner where fires were taken, later where bands were broken
function raidChance(F,nf){
  const M=raidMem(F.id), often=clamp(1+0.2*M.won-0.15*M.lost,0.5,1.5);
  return Math.min(0.5,(0.12+0.05*Math.max(0,nf-RAID_FIRES))*often);
}
function raidDay(day){
  if(net.guest()||day<RAID_DAY) return;
  for(const F of factions){
    if(F.fallen||!humanRealm(F)||!raidHere(F)) continue;
    const all=facTowers(F.id); if(all.length<RAID_FIRES) continue;
    const own=all.filter(t=>!t.isCapital); if(!own.length) continue;   // (never a kingdom's capital: its fall gives up the whole realm)
    if(RAID.live.some(a=>a.raid.fac===F.id)) continue;
    if(Math.random()>=raidChance(F,all.length)) continue;
    const t=raidPick(F,own), from=t&&raidFrom(t);
    if(from) raidOn(F,t,from);
  }
}
const RAID_DIR=['north','north-east','east','south-east','south','south-west','west','north-west'];
function raidOn(F,t,from){
  outlawFac();
  const n=raidSize(F,t), a=raiseArmy(OUT,from,t,n,Math.floor(n*0.2),{ram:0,treb:0});
  if(!a) return null;
  a.raid={fac:F.id,fire:t.id}; RAID.live.push(a);
  const ang=Math.atan2(from.x-t.x,-(from.z-t.z)), dir=RAID_DIR[Math.round(((ang+6.2832)%6.2832)/0.7854)%8];
  noteFac(F.id,'A warband of '+n+' outlaws marches on your '+TIERS[t.tier].name+' from the '+dir+'.','#d0614f',true);
  return a;
}
// the end of each raid (on the host): the fire taken, or the band broken (a fire gone to someone else meanwhile teaches nothing)
function raidTick(){
  if(net.guest()||!RAID.live.length) return;
  for(const a of RAID.live){
    const t=structById.get(a.raid.fire), F=facById[a.raid.fac], M=raidMem(a.raid.fac);
    if(t&&t.fac===OUT){ a.raid.done=true; M.won++;
      if(F&&!rulesFac(F.id)) noteFac(F.id,'Outlaws have taken your '+TIERS[t.tier].name+'.','#d0614f',true);   // (on your own page the capture says so)
      continue; }
    if(!(a.gone||a.state==='home'||a.n<3)) continue;
    a.raid.done=true;
    if(!t||!F||t.fac!==a.raid.fac) continue;
    M.lost++; M.beat[t.id]=time+2;
    noteFac(F.id,'The outlaw warband at your '+TIERS[t.tier].name+' is broken.','#d8ae57',true);
  }
  RAID.live=RAID.live.filter(a=>!a.raid.done);
}
// a fire gone dark: its guards go home to their realm's host (a kingdom's to its garrison); outlaws scatter
function fireOut(t,F){
  const n=Math.floor(t.guard||0);
  if(F&&n>0){
    if(rulesFac(F.id)&&colony||net.active&&humanRealm(F)){ const P=troopsOf(F.id); P.army=(P.army||0)+n; noteFac(F.id,n+(n>1?' guards come':' guard comes')+' home from your '+TIERS[t.tier].name+'.',F.color); }
    else if(!F.outlaw) F.garrison=(F.garrison||0)+n;
  }
  t.guard=0; t.reserve=0;
}
// what the guards at a realm's fires eat in a colony tick: half what a villager eats (a posted reserve is the host's)
function guardFood(fid){ let n=0; for(const t of towers) if(t.fac===fid) n+=Math.max(0,(t.guard||0)-(t.reserve||0)); return n*0.02; }
function armyHome(a){""")

r("get ASL(){ return ASL; }, econTick", "get ASL(){ return ASL; }, econTick, get RAID(){ return RAID; }, raidDay, raidOn, raidFrom, raidTick, raidPick, raidSize, raidChance, armyTick, fuelTick")
