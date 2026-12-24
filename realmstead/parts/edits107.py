# edits107: settlers come to a Hearth, and lost workers are replaced (the owner, 23 December: "I just want you to make sure
# that there's a constant tycoon progression. Somebody can go from one thing to the next, to the next ... they should never
# feel stumped"). A realm's villagers came only from houses (two or three moved into each as it was built), and a house needs
# the Town Square: a realm at the Hearth had no one to work the lumber camp the path asks for, and a villager lost was never
# replaced. Now while your people are fed (`colonyTick`, not `C.hungry`) a newcomer comes to your highest fire every 0.15 of a
# day (`NEWC`, kept for the visit only), while there is room (`newcomerRoom`): two for each fire of yours at the Hearth or
# better and one for each bed of your houses (two a house, three with Health at 2), less your living villagers (not the hired,
# not those on the road). A friend's page asks the host ({op:'newcomer'}), which counts the room again on its own page and
# sends one at most every 0.12 of a day for each realm (`F.ncT`, kept for the visit only). The Hearth's line says so. The
# realms run by the game grow as before (`aiEconomy`).

r("""col:1.4,reach:4.5,unlock:'Raise levies here'""", """col:1.4,reach:4.5,unlock:'Settlers come · raise levies here'""")

r("""// one colony tick runs every in-game hour or so
function colonyTick(){""",
  """// (edits107) room for newcomers in a realm: two for each of its fires at the Hearth or better and h for each of its houses, less
// its living villagers (the hired and those on the road apart); and one come to its highest fire
const NEWC={t:-9,told:false};
function newcomerRoom(fac,h){
  let room=0; for(const t of towers) if(t.fac===fac&&t.tier>=2) room+=2;
  if(!room) return 0;
  for(const s of structs) if(s.type==='hut'&&s.fac===fac) room+=h;
  for(const m of mobs) if(m.kind==='villager'&&!m.dead&&m.fac===fac&&!m.hiredUntil&&!m.traffic&&!m.envoy) room--;
  return room;
}
function newcomerCome(fac){
  let t=null; for(const q of towers) if(q.fac===fac&&q.tier>=2&&(!t||q.tier>t.tier)) t=q;
  if(!t) return null;
  const sp=fireSpot(t,6); return spawnUnit('villager',fac,sp.x,sp.z);
}
// one colony tick runs every in-game hour or so
function colonyTick(){""")

r("""  renderRes(); if(!$('colony').hidden) renderColony();""",
  """  // (edits107) settlers: while your people are fed, one comes to your highest fire now and then while there is room
  if(!C.hungry&&time-NEWC.t>=0.15){ const h=S.health>=2?3:2;
    if(newcomerRoom(player.fac,h)>0){ NEWC.t=time; if(net.guest()) net.req({op:'newcomer',fac:player.fac,h}); else newcomerCome(player.fac);
      if(!NEWC.told){ NEWC.told=true; note('Settlers come to your fire.','#d8ae57'); } } }
  renderRes(); if(!$('colony').hidden) renderColony();""")

r("""    case 'levy': if(mine) spawnUnit('soldier',fac,+d.x||h.x,+d.z||h.z,'guard'); return;""",
  """    case 'levy': if(mine) spawnUnit('soldier',fac,+d.x||h.x,+d.z||h.z,'guard'); return;
    // (edits107) a friend's realm asks for a newcomer: counted again here, one at most every 0.12 of a day for each realm
    case 'newcomer': if(mine&&time-(F.ncT===undefined?-9:F.ncT)>=0.12&&newcomerRoom(fac,clamp(+d.h||2,2,3))>0){ F.ncT=time; newcomerCome(fac); } return;""")
