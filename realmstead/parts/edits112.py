# (edits112) A war won in one life (the owner, 24 December: "I also want somebody to be able to actually win a war by
# defeating the number of troops that the person has ... in one life ... the soldiers respawn ... But they don't respawn
# until the attacker has died. And if the attacker manages to kill all the soldiers before they have the chance to respawn
# ... they have the ability to take the hearth for themselves and claim the land as their own, or as part of their kingdom").
#
# A fire was held while its guards stood (`towerHeld`: its guard pool, or at an AI realm's capital its garrison and its
# ruler), and the realms filled the pools back as one fought: every tick of the realms' economy (about 24 s of play) a
# fire short of guards took one from the garrison at one chance in four, the garrison grew by one and a half, the ruler's
# guard was kept full, a slain ruler came back after a day, and soldiers were raised at any of the realm's fires. Your
# death changed nothing: the guards you had cut down stayed down.
#
# Now a blow of yours on a fire's defenders (a guard of its pool, a soldier of a capital's garrison, its ruler's guard or
# the ruler) or on the held fire opens a fight for that fire (`ASL`, by the fire: who fights it, and what has fallen in it:
# guards, soldiers of the garrison, knights, the ruler). While it is open nothing joins the fire: no guard from the garrison, no
# soldier raised at it, no raising of it a tier, and at a capital no growth of the garrison, no new knight of the ruler's
# guard and no new ruler.
# Soldiers who march back to it from the field still come. The fight closes:
#   - you die (a friend's page tells the host, {op:'died'}, or the host sees their figure dead): every guard, soldier,
#     knight and the ruler that fell in it stand again, no more, and everyone who fought in it is told so; with several of
#     you fighting it, when the last of you is down. Your troops fight in your name: a defender they cut down opens the
#     fight for you as your own blow does (`lastLord`, on a soldier's blow and arrow);
#   - you leave it (more than 170 m past the fire's ground, or your page gone) for three minutes, or are no longer its
#     enemy (a truce, a grudge run out): the same. Troops fighting on after you fall fight in no one's name;
#   - the fire is taken, or its realm falls: nothing comes back.
# Once the last defender is down you are told the fire is yours to take, and standing at it the fire offers "Take this
# <fire> for <your realm>", or "as your own" with no realm yet (a realm of your own is founded, as a blow that broke the
# fire founded one before): the fire is your realm's, its workplaces with it, and a capital's whole realm (`captureTower`,
# `conquer`). A friend takes it through the host ({op:'take'}: the host checks the fire is not held and the friend stands
# at it). While its guards stand the fire names them (`heldWhy`). A friend's page is sent each realm's garrison now
# (`facSync`): it kept the count it loaded with, so a capital whose garrison had fallen still read as held there.
# Nothing saved: a fight lapses with a load or a new host.

r("function defenderFell(m){", r"""// (edits112) a fight for a realm's fire, won or lost in one life: by the fire's id, who fights it (uid -> the last moment
// they were at it), everyone who has fought in it, and what has fallen in it: its guards, soldiers of its realm's garrison,
// knights of its ruler's guard, the ruler
const ASL=new Map(), ASL_AWAY=180, ASL_NEAR=170;
// the fire a defender stands for: a guard's fire, a garrison soldier's capital, the ruler's and its knights' capital
function aslFire(m){
  if(!m) return null;
  if(m.guardOf) return structById.get(m.guardOf)||null;
  if(m.garrOf) return structById.get(m.garrOf)||null;
  if((m.kg||m.kind==='king')&&m.fac){ const F=facById[m.fac]; if(!F||isFounded(F)) return null; const c=capitalOf(m.fac); return c&&c.isCapital?c:null; }
  return null;
}
function aslOpen(t,uid){
  if(!t||!t.fac||!uid||net.guest()||t.type!=='tower') return;
  const F=facById[t.fac]; if(!F||F.fallen) return;
  let A=ASL.get(t.id);
  if(!A){ A={t,fac:t.fac,by:new Map(),who:new Set(),lostT:0,lostG:0,lostK:0,kingFell:false,told:false}; ASL.set(t.id,A); }
  A.by.set(uid,time); A.who.add(uid);
}
// is a fire being fought for: then nothing joins it
function aslHeld(t){ return !!t&&ASL.size>0&&ASL.has(t.id); }
// the fight is over: lost (or left), every defender that fell in it stands again, no more; won or moot, nothing comes
// back. (Whatever else came and went meanwhile stays as it is: soldiers home from the field, an army marched out.)
function aslClose(A,restore){
  ASL.delete(A.t.id);
  if(!restore) return;
  const t=A.t, F=facById[A.fac]; if(!F||F.fallen||t.fac!==A.fac||structs.indexOf(t)<0) return;
  let back=0;
  if(A.lostT){ t.guard=(t.guard||0)+A.lostT; back+=A.lostT; }
  if(A.lostG){ F.garrison=(F.garrison||0)+A.lostG; back+=A.lostG; }
  if(A.kingFell&&!kingOf(F.id)&&F.ruler==='ai'){ const ct=t.city&&t.city.court; spawnUnit('king',F.id,ct?ct.x:t.x+3,ct?ct.z:t.z+3); F.kingDeadAt=-9; back++; }
  if(A.lostK&&kingOf(F.id)){ ensureKingsguard(F,true); back+=A.lostK; }
  // (everyone who fought for it is told: the one who died, and one who left it)
  if(back) for(const uid of A.who) noteTo(uid,F.name+"'s soldiers stand again.",F.color);
}
// one who fought died: a fight none of its fighters are left in is lost
function aslDied(uid){ for(const A of [...ASL.values()]){ if(!A.by.has(uid)) continue; A.by.delete(uid); if(!A.by.size) aslClose(A,true); } }
function aslDie(){ if(net.guest()) net.req({op:'died'}); else aslDied(MY_ID); }
// (every 1.5 s, with the people, on the host) who is still at each fight; three minutes away is a fight left
function aslTick(){
  if(net.guest()||!ASL.size) return;
  for(const A of [...ASL.values()]){
    const t=A.t, F=facById[A.fac];
    if(!F||F.fallen||t.fac!==A.fac||structs.indexOf(t)<0){ ASL.delete(t.id); continue; }
    const reach=ASL_NEAR+(t.city?t.city.R:TIERS[t.tier].radius);
    for(const [uid,seen] of [...A.by]){
      const h=uid===MY_ID?(player.alive?player:null):net.avatars.find(a=>a.uid===uid&&!a.gone);
      if(h&&h!==player&&h.alive===false){ A.by.delete(uid); continue; }   // a friend seen dead (their own word may come late)
      if(h&&!hostileTo(h,A.fac)){ A.by.delete(uid); continue; }   // no longer its enemy: a truce, a grudge run out
      if(h&&Math.hypot(h.x-t.x,h.z-t.z)<reach) A.by.set(uid,time);
      else if((time-seen)*600>ASL_AWAY) A.by.delete(uid);
    }
    if(!A.by.size) aslClose(A,true);
  }
}
// is one who fights alive (your troops fight on after you fall, but no longer in your name)
function aslAlive(uid){ if(uid===MY_ID) return !!player.alive; const a=avByUid(uid); return !!a&&!a.gone&&a.alive!==false; }
// a defender fell: counted in the fight for its fire (one cut down by a player's troops opens it in their lord's name);
// once the last is down, those fighting for the fire are told it is theirs to take
function aslFell(m){
  if(net.guest()) return;
  const t=aslFire(m); if(!t||m.fac!==t.fac) return;
  let A=ASL.get(t.id);
  if(!A&&m.lastLord&&aslAlive(m.lastLord)){ aslOpen(t,m.lastLord); A=ASL.get(t.id); }
  if(!A) return;
  if(m.guardOf) A.lostT++; else if(m.garrOf) A.lostG++; else if(m.kg) A.lostK++; else if(m.kind==='king') A.kingFell=true;
  if(A.told||towerHeld(t)) return;
  A.told=true; const F=facById[A.fac];
  for(const uid of A.by.keys()) noteTo(uid,(F?F.name+"'s":'Its')+' guards have fallen. The '+TIERS[t.tier].name+' is yours to take.',F?F.color:'#d8ae57',true);
}
// at another realm's fire: while it is held its guards are named; once none stand, one who is its enemy and rules a
// realm of their own, or has none yet, may take it (one sworn to a realm they do not rule takes no land for it)
function conquestActs(acts,t,label){
  const F=facById[t.fac]; if(!F) return;
  if(towerHeld(t)){ const w=heldWhy(t); if(w) acts.push({key:'',label:w,ok:true}); return; }
  if(player.fac&&!playerRules()) return;
  if(!hostileToPlayer(t.fac)) return;
  const mine=player.fac&&facById[player.fac];
  acts.push({key:'E',label:'Take this '+label+(mine?' for '+mine.name:' as your own'),ok:true,run:()=>takeFire(t)});
}
function takeFire(t){
  if(!t||!t.fac||t.fac===player.fac||towerHeld(t)||(player.fac&&!playerRules())) return;
  if(!player.fac) foundRealm();
  if(net.guest()){ net.req({op:'take',id:t.id,fac:player.fac}); return; }
  aggression(t.fac);
  captureTower(t,player.fac);
}
function defenderFell(m){ defenderFell0(m); aslFell(m); }
function defenderFell0(m){""")

# one guard is named as one ("Its 1 guard still hold this fire"): the fire's actions show it now
r("return 'Its '+Math.ceil(t.guard)+' guard'+(t.guard>1?'s':'')+' still hold this fire.'; }",
  "const n=Math.ceil(t.guard); return 'Its '+n+(n>1?' guards still hold':' guard still holds')+' this fire.'; }")

# a player's troops fight in their lord's name: whose troop last struck a soldier (a blow, an arrow)
r("else { e.lastHitFac=m.fac; hurtMob(e,dmg*(m.myTroop||", "else { e.lastHitFac=m.fac; e.lastLord=m.troop?m.lord:null; hurtMob(e,dmg*(m.myTroop||")
r("shoot(m,e,'arrow',(e.kind==='dragon'||(e===player&&player.riding&&player.riding.kind==='dragon'))?14:6,m.fac,false); }",
  "shoot(m,e,'arrow',(e.kind==='dragon'||(e===player&&player.riding&&player.riding.kind==='dragon'))?14:6,m.fac,false); if(m.troop) projectiles[projectiles.length-1].lord=m.lord; }")
r("else if(e.kind){ e.lastHitFac=p.fac; hurtMob(e,p.dmg*", "else if(e.kind){ e.lastHitFac=p.fac; e.lastLord=p.lord||null; hurtMob(e,p.dmg*")

# a blow on a fire's defender, or on the held fire, opens the fight for it (yours here; a friend's on the host)
r("  const uid=h===player?MY_ID:h.uid;\n  if(h.fac&&facById[h.fac]&&(h===player?playerRules():facById[h.fac].ruler===uid)){",
  "  const uid=h===player?MY_ID:h.uid;\n  if(m&&!net.guest()){ const ft=aslFire(m); if(ft&&ft.fac===fid) aslOpen(ft,uid); }   // (edits112)\n  if(h.fac&&facById[h.fac]&&(h===player?playerRules():facById[h.fac].ruler===uid)){")
r("    if(towerHeld(s)){ floatText(heldWhy(s)); aggression(s.fac); return; }",
  "    if(towerHeld(s)){ floatText(heldWhy(s)); aggression(s.fac); if(!net.guest()) aslOpen(s,MY_ID); return; }")

# while a fire is fought for nothing joins it: no guard from the garrison, no soldier raised at it; at a capital no growth of
# the garrison, no new knight of the ruler's guard, no new ruler
r("    if(ai&&!f.hungry&&f.garrison<gMax&&stockTake(f,{grain:3,iron:1})) f.garrison+=1.5;",
  "    if(ai&&!f.hungry&&f.garrison<gMax&&!aslHeld(capT)&&stockTake(f,{grain:3,iron:1})) f.garrison+=1.5;")
r("    for(const t of own) if(!t.isCapital&&(t.guard||0)<guardsFor(t)&&f.garrison>10&&Math.random()<0.25){ t.guard=(t.guard||0)+1; f.garrison-=1; }",
  "    for(const t of own) if(!t.isCapital&&(t.guard||0)<guardsFor(t)&&f.garrison>10&&!aslHeld(t)&&Math.random()<0.25){ t.guard=(t.guard||0)+1; f.garrison-=1; }")
r("    if(Math.random()<0.2) ensureKingsguard(f,false);",
  "    if(Math.random()<0.2&&!aslHeld(capT)) ensureKingsguard(f,false);")
r("if(f.kingDeadAt>0&&time-f.kingDeadAt>1&&capT&&f.ruler==='ai'&&!mobs.some(m=>m.kind==='king'&&m.fac===f.id&&!m.dead)){",
  "if(f.kingDeadAt>0&&time-f.kingDeadAt>1&&capT&&f.ruler==='ai'&&!aslHeld(capT)&&!mobs.some(m=>m.kind==='king'&&m.fac===f.id&&!m.dead)){")
r("    if(units<cap&&(ai?!f.hungry&&stockTake(f,{grain:6,iron:2}):f.res>=20&&(f.res-=20,true))){ const t=own[(Math.random()*nb)|0]; const sp=fireSpot(t,4); spawnUnit('soldier',f.id,sp.x,sp.z,'patrol'); continue; }",
  "    const free=ASL.size?own.filter(t=>!aslHeld(t)):own;   // (edits112) none raised at a fire fought for\n    if(units<cap&&free.length&&(ai?!f.hungry&&stockTake(f,{grain:6,iron:2}):f.res>=20&&(f.res-=20,true))){ const t=free[(Math.random()*free.length)|0]; const sp=fireSpot(t,4); spawnUnit('soldier',f.id,sp.x,sp.z,'patrol'); continue; }")

# nor is a fire fought for raised a tier (that heals it and lays a growing capital out again, its broken gates whole)
r("if(ai&&capU&&capU.tier>=2&&capU.tier<TOP_TIER&&Math.random()<0.012&&", "if(ai&&capU&&capU.tier>=2&&capU.tier<TOP_TIER&&!aslHeld(capU)&&Math.random()<0.012&&")
r("const upg=own.filter(t=>!t.isCapital&&t.tier<f.maxOut);", "const upg=own.filter(t=>!t.isCapital&&t.tier<f.maxOut&&!aslHeld(t));")
r("if(fed&&cap.tier<TOP_TIER&&Math.random()<0.45-rank*0.012){", "if(fed&&cap.tier<TOP_TIER&&!aslHeld(cap)&&Math.random()<0.45-rank*0.012){")

# a fire taken: its fight is over, nothing comes back
r("function captureTower(t,fid){\n  const old=t.fac; const nf=facById[fid];",
  "function captureTower(t,fid){\n  ASL.delete(t.id);   // (edits112)\n  const old=t.fac; const nf=facById[fid];")

# at another realm's fire: its guards named while they stand, and once none stand it may be taken
r("sabotage(t)});\n      }\n    }\n  }\n  // your barracks: raise troops (each barracks keeps thirty)",
  "sabotage(t)});\n      }\n    }\n    else conquestActs(acts,t,label);   // (edits112)\n  }\n  // your barracks: raise troops (each barracks keeps thirty)")

# a death ends every fight you were in (a friend's page tells the host)
r("function die(cause){\n  if(pvpDuel){", "function die(cause){\n  aslDie();   // (edits112)\n  if(pvpDuel){")
r("    case 'forgive': for(const f of factions) setGrudge(f,uid,-1); return;",
  """    case 'died': aslDied(uid); return;   // (edits112) a friend died: the fights they were in may be lost
    case 'take': { const s=S(d.id); const rf=typeof d.fac==='string'&&facById[d.fac]&&facById[d.fac].ruler===uid?d.fac:(mine?fac:null);   // (edits112)
      if(!s||s.type!=='tower'||!rf||!s.fac||s.fac===rf||towerHeld(s)||!h||h.alive===false||Math.hypot(h.x-s.x,h.z-s.z)>TIERS[s.tier].col+TIERS[s.tier].reach+3) return;
      aggressionBy(h,s.fac,null); captureTower(s,rf); return; }
    case 'forgive': for(const f of factions) setGrudge(f,uid,-1); return;""")
r("  absentTick(); garrisonTick(); followTick(); siegeTick(); nestTick(); roostTick();",
  "  absentTick(); garrisonTick(); aslTick(); followTick(); siegeTick(); nestTick(); roostTick();")

# a friend's page is sent each realm's garrison, so it knows a capital still held by one (it kept the count it loaded with)
r("hungry:f.hungry?1:0,grudges:f.grudges,", "hungry:f.hungry?1:0,garrison:f.garrison===undefined?undefined:r2(f.garrison),grudges:f.grudges,")

# (for the tests: the fights open now, and the realms' economy tick on an online page)
r("get NEWC(){ return NEWC; }", "get NEWC(){ return NEWC; }, get ASL(){ return ASL; }, econTick")
