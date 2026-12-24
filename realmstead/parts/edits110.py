# (edits110) Workers alone outside the walls can be killed unseen (the owner, 23 December: "An enemy would also be able to
# sneak kill these people if nobody saw them. While they're outside the walls of your city or town working").
#
# A villager at work stood safe wherever it worked: no soldier took a villager as its foe, no beast hunted one, and from 12 m
# it saw every soldier and beast and ran. Now a villager at work outside its realm's walls (a fire's circle from the Town
# Square up, inside its wall ring, `circleTier` 3) and its realm's towns (`beyondWalls`), with no soldier or ruler of its
# realm or an ally, and no player of one, within 30 m (`workerGuarded`), is exposed (`m.exposed`, worked out with the rest of
# its look round once a second, `villagerLook`): busy, it sees only what comes within 4 m in front of it, and what it has
# seen it watches while near (12 m, a person 10), so a foe it runs from stays its foe and it stays exposed while it runs. A
# blow it never saw coming kills it (`hurtMob`: from a soldier, an arrow or a beast; `sneakBlow` for a player's blow, yours
# in `attackMob` and a friend's in `hostReq`, only from one whose realm was at war with its realm before the blow). Soldiers
# of a realm the AI rules, at war with its realm, and outlaws take an exposed worker as their foe (never a player's troops
# or a realm a player rules), and let it go once it is not exposed; a hunting beast with no one within its sense goes for
# the nearest exposed worker within it (`preyHunt`: looked for twice a second, given up after 7 s as a chase of you is),
# its bite a little weaker on one that sees it. A realm loses at most one worker so in five minutes (`F.lossT`, `lossCool`:
# no worker of a realm within five minutes of its last such loss is exposed; not saved or sent, so a load or a new host
# begins afresh), and its ruler is told ('A worker was killed outside your walls.', `workerFell`, by `noteFac`: a friend's
# realm on their page). No one earns anything for it: the killing of a townsperson earns nothing as before, and a blow on a
# townsperson no longer counts as combat practice (it gave a point of practice and renown, as every blow does).

# the worker's look round: exposed or not, and what it sees
r("""function villagerAI(m,dt){""", """// (edits110) workers alone outside the walls: see edits110.py
// outside every walled circle of realm fid (its fires from the Town Square up, inside their wall ring) and its towns
function beyondWalls(fid,x,z){
  for(const c of claimCircles()) if(c.fac===fid&&c.t&&circleTier(c)>=3){ const r=c.r-1.1, dx=x-c.x, dz=z-c.z; if(dx*dx+dz*dz<r*r) return false; }
  for(const k of CITIES) if(k.t&&k.t.fac===fid){ const dx=x-k.x, dz=z-k.z; if(dx*dx+dz*dz<k.R*k.R) return false; }
  return true;
}
// within five minutes (half a day) of realm fid's last worker killed outside its walls
const lossCool=fid=>{ const F=facById[fid]; return !!(F&&F.lossT!==undefined&&time>=F.lossT&&time-F.lossT<0.5); };
// a soldier or the ruler of its realm or an ally, or a player of one, within 30 m
function workerGuarded(m){
  const f=m.fac;
  for(const o of mobs){ if(o.dead||(o.kind!=='soldier'&&o.kind!=='king')||!o.fac||o.captive||o.jailed||(o.fac!==f&&!allied(o.fac,f))) continue; const dx=o.x-m.x, dz=o.z-m.z; if(dx*dx+dz*dz<900) return true; }
  for(const h of humans()){ if(!h.fac||(h.fac!==f&&!allied(h.fac,f))) continue; const dx=h.x-m.x, dz=h.z-m.z; if(dx*dx+dz*dz<900) return true; }
  return false;
}
const workerFoe=(o,m)=>beast(o)||(!!o.fac&&atWar(o.fac,m.fac)&&o.kind==='soldier');
// sets m.exposed; for an exposed worker sets what it sees and answers true, else false (the look round as before follows)
function villagerLook(m){
  const prev=m.threat;
  const ex=!!m.job&&(m.working||(m.exposed===true&&!!prev))&&!!m.fac&&m.fac!=='outlaws'&&!lossCool(m.fac)&&beyondWalls(m.fac,m.x,m.z)&&!workerGuarded(m);
  m.exposed=ex;
  if(!ex) return false;
  m.threat=null;
  // what it has seen it watches while near
  if(prev&&!prev.dead){
    const hu=prev===player||!!prev.isAvatar, d=Math.hypot(prev.x-m.x,prev.z-m.z);
    if(hu?(prev.alive!==false&&!prev.gone&&d<10&&hostileTo(prev,m.fac)):(d<12&&workerFoe(prev,m))){ m.threat=prev; return true; }
  }
  // busy, it sees only what comes within 4 m in front of it
  const fx=Math.sin(m.face||0), fz=Math.cos(m.face||0); let bd=16;
  for(const o of mobs){ if(o.dead||o===m) continue; const dx=o.x-m.x, dz=o.z-m.z, d2=dx*dx+dz*dz; if(d2<bd&&dx*fx+dz*fz>=0&&workerFoe(o,m)){ bd=d2; m.threat=o; } }
  for(const h of humans()){ const dx=h.x-m.x, dz=h.z-m.z, d2=dx*dx+dz*dz; if(d2<bd&&dx*fx+dz*fz>=0&&hostileTo(h,m.fac)){ bd=d2; m.threat=h; } }
  return true;
}
// a blow struck by h (you or a friend) on an exposed worker that has not seen it coming, h's realm at war with its realm
const sneakBlow=(h,m)=>!!(h&&m&&m.kind==='villager'&&!m.dead&&m.exposed===true&&!m.threat&&h.fac&&m.fac&&h.fac!==m.fac&&atWar(h.fac,m.fac)&&!lossCool(m.fac));
// an exposed worker killed: its realm told, and none of its workers exposed for five minutes
function workerFell(m){
  if(m.kind!=='villager'||m.exposed!==true||!m.fac||lossCool(m.fac)) return;
  const F=facById[m.fac]; if(!F) return;
  F.lossT=time;
  if(humanRealm(F)) noteFac(F.id,'A worker was killed outside your walls.','#d0614f',true);
}
// a hunter with no one near goes for the nearest exposed worker within its sense, and gives up after 7 s
function preyHunt(m,F,sense,dt){
  let v=m.prey;
  if(v&&(v.dead||v.exposed!==true||lossCool(v.fac)||Math.hypot(v.x-m.x,v.z-m.z)>sense*1.6)) v=m.prey=null;
  m.pk=(m.pk||0)-dt;
  if(!v&&m.pk<=0){
    m.pk=0.5; let bd=sense*sense;
    for(const o of mobs){ if(o.kind!=='villager'||o.dead||o.exposed!==true) continue; const dx=o.x-m.x, dz=o.z-m.z, d2=dx*dx+dz*dz; if(d2<bd){ bd=d2; v=o; } }
    if(v&&lossCool(v.fac)) v=null;
    m.prey=v; m.pchase=0;
  }
  if(!v) return false;
  m.pchase=(m.pchase||0)+dt;
  if(m.pchase>7){ m.prey=null; m.pchase=0; m.calm=12; return false; }
  const d=Math.hypot(v.x-m.x,v.z-m.z);
  if(d>F.r+1.1){ moveMob(m,v.x,v.z,F.chase*uphillK(m.x,m.z,v.x,v.z),dt); return true; }
  m.moving=false; m.face=Math.atan2(v.x-m.x,v.z-m.z);
  if(m.atk<=0){ m.atk=F.rate; m.swing=1; hurtMob(v,v.threat?F.bite*0.6:F.bite,false); if(v.dead){ m.prey=null; m.calm=12; } }
  return true;
}
function villagerAI(m,dt){""")

r("""  if(m.think<=0){ m.think=1; m.threat=null; for(const o of mobs){ if(o.dead||o===m) continue; if((beast(o)||(o.fac&&atWar(o.fac,m.fac)&&o.kind==='soldier'))&&Math.hypot(o.x-m.x,o.z-m.z)<12){ m.threat=o; break; } } for(const h of humans()) if(hostileTo(h,m.fac)&&Math.hypot(h.x-m.x,h.z-m.z)<10){ m.threat=h; break; } }""",
  """  if(m.think<=0){ m.think=1; if(!villagerLook(m)){ m.threat=null; for(const o of mobs){ if(o.dead||o===m) continue; if((beast(o)||(o.fac&&atWar(o.fac,m.fac)&&o.kind==='soldier'))&&Math.hypot(o.x-m.x,o.z-m.z)<12){ m.threat=o; break; } } for(const h of humans()) if(hostileTo(h,m.fac)&&Math.hypot(h.x-m.x,h.z-m.z)<10){ m.threat=h; break; } } }""")

# soldiers of a realm the AI rules, at war, and outlaws take an exposed worker; they let it go once it is not exposed
r("""o.kind!=='villager'&&o.kind!=='citizen'""",
  """(o.kind==='villager'?(o.exposed===true&&!m.troop&&!m.myTroop&&!humanRealm(facById[m.fac])&&!lossCool(o.fac)):o.kind!=='citizen')""")
r("""if(e.dead||(e===player&&(!player.alive||!hostileToPlayer(m.fac,m)))""",
  """if(e.dead||(e.kind==='villager'&&(e.exposed!==true||lossCool(e.fac)))||(e===player&&(!player.alive||!hostileToPlayer(m.fac,m)))""")

# a blow it never saw coming kills it (soldiers, arrows, beasts: by no player)
r("""  if(m.elite) dmg*=0.75;
  if(m.dead) return;
  m.hp-=dmg; m.hurt=0.2;""", """  if(m.elite) dmg*=0.75;
  if(m.dead) return;
  if(byPlayer===false&&dmg>0&&m.kind==='villager'&&m.exposed===true&&!m.threat&&!lossCool(m.fac)) dmg=Math.max(dmg,m.hp);
  m.hp-=dmg; m.hurt=0.2;""")

# your blow, and a friend's: at war before the blow
r("""function attackMob(m){
  addXp('combat',1);""", """function attackMob(m){
  if(!civilian(m)) addXp('combat',1);""")
r("""  if(m.fac){ if(net.guest()) net.req({op:'aggr',fid:m.fac}); else aggression(m.fac,m); }
  const h0=m.hp; hurtMob(m,d*hitMult(player,m),true); strikeFeel(m,S,h0-m.hp);""",
  """  const sk=sneakBlow(player,m);
  if(m.fac){ if(net.guest()) net.req({op:'aggr',fid:m.fac}); else aggression(m.fac,m); }
  const h0=m.hp; hurtMob(m,sk?m.hp:d*hitMult(player,m),true); strikeFeel(m,S,h0-m.hp);""")
r("""    case 'hit': { const m=M(d.id); if(!m||!h) return; if(m.fac) aggressionBy(h,m.fac,m); hurtMob(m,n(d.dmg),uid===MY_ID?true:uid); return; }""",
  """    case 'hit': { const m=M(d.id); if(!m||!h) return; const sk=sneakBlow(h,m); if(m.fac) aggressionBy(h,m.fac,m); hurtMob(m,sk?m.hp:n(d.dmg),uid===MY_ID?true:uid); return; }""")

# the realm told, and five minutes before another
r("""defenderFell(m); moraleBlow(m); if(byPlayer===true) jobKill(m);""",
  """workerFell(m); defenderFell(m); moraleBlow(m); if(byPlayer===true) jobKill(m);""")

# hunters with no one near go for an exposed worker
r("""    } else m.chasing=0;
""", """    } else m.chasing=0;
    if(m.kind!=='boar'&&m.calm<=0&&!want&&preyHunt(m,F,sense,dt)) return;
""")

# (for the online troops test) this page's pace of asking for settlers, `NEWC` (edits107), reachable: a friend's page may
# have asked already in the tests before, and holds its next ask 0.15 of a day
r("get DECO(){ return DECO; }, get chunks(){ return chunks; }",
  "get DECO(){ return DECO; }, get NEWC(){ return NEWC; }, get chunks(){ return chunks; }")
