# edits133: towns in online play (#87, the critic's survey A9, and what it led to). Only the host founds towns, and nothing
# sent a town made in play to a friend's page: a realm's new town, a far realm raised, your own fire grown into a town.
# A friend's page had the fire alone, the host's townsfolk walking streets it did not have, and no walls to stop the friend.
# A friend's own fire raised to a Town Square grew no town anywhere (the host raised its tier and nothing more). And a far
# realm was raised by whichever page came near it: a friend near one raised it on their own page alone, with building
# numbers of their own, and the host never did until the host came near.
r("window.realmstead={get LADS(){ return LADS; },", "window.realmstead={get FAR(){ return FAR; }, get LADS(){ return LADS; },")
# the host alone raises a far realm, when anyone comes near it; the news goes to whoever came near
r("    if(!fr.built&&d<1150) farBuild(fr);",
  "    if(!fr.built&&!net.guest()&&(d<1150||net.active&&nearestHuman(fr.x,fr.z).d<1150)) farBuild(fr);   // (edits133) the host alone, when anyone comes near")
r("  note('🏰 Before you lie the lands of '+fr.name+', a realm of the far country.',fr.color,true);",
  "  { const tx='🏰 Before you lie the lands of '+fr.name+', a realm of the far country.'; if(!net.active) note(tx,fr.color,true); else for(const h of humans()) if(Math.hypot(h.x-fr.x,h.z-fr.z)<1300) noteTo(h===player?MY_ID:h.uid,tx,fr.color,true); }   // (edits133) to whoever came near")
# a town whose mountain trails the host laid again round it: a friend's page does the same
r("if(GEN>=22){ city.mtnOld=pre.mtnOld; hcache.clear(); relayRoadsNear(city); }", "if(GEN>=22){ city.mtnOld=pre.mtnOld; hcache.clear(); relayRoadsNear(city); city.relaid=1; }")
# a friend's fire grows a town on the host as yours does, and the word goes to the friend
r("function playerTown(t){", "function playerTown(t,friend){")
r("  if(!t.fac||!rulesFac(t.fac)||t.tier<3) return;", "  if(!t.fac||!(rulesFac(t.fac)||friend)||t.tier<3) return;   // (edits133) or the host raising a friend's")
r("    note('🏘 Your people raise a '+kind+' round your fire. It grows as your fire does.',facById[t.fac].color,true);",
  "    noteFac(t.fac,'🏘 Your people raise a '+kind+' round your fire. It grows as your fire does.',facById[t.fac].color,true);")
r("note('⛰ Too steep or crowded here for a town · raise a fire on open, level land','#d0614f');", "noteFac(t.fac,'⛰ Too steep or crowded here for a town · raise a fire on open, level land','#d0614f');")
r("d.tier===t.tier+1) setTier(t,t.tier+1); return; }", "d.tier===t.tier+1){ setTier(t,t.tier+1); playerTown(t,true); } return; }   // (edits133) a friend's fire grows a town as yours does")
# the host sends each town as it stands, after its fire and before its roads
r("hostSendState(); hostSendStructs(); hostSendRoads();", "hostSendState(); hostSendStructs(); hostSendCities(); hostSendRoads();")
r("function hostSendRoads(){", """// (edits133) a town raised in play reaches a friend's page: where it stands, its kind and gates, what a saved world keeps
// of a town (to the last digit, so the friend's is the host's), and the friend's page raises it as the host did. A new
// one goes in the second it stands, after its fire and before its roads; and one town again every three seconds, for a
// friend who joined from a world saved before it stood.
function cityWire(c){ return {t:'city',x:c.x,z:c.z,kind:c.kind,h:c.h,an:c.v23?c.angles.slice():undefined,gd:c.v23&&c.grid?1:undefined,rv:c.rv24?1:undefined,hl:c.hl25?[c.hl25.gx,c.hl25.gz]:undefined,site:c.site||undefined,cwi:c.site?c.cwi:undefined,hb:c.harbour?[c.harbour.x,c.harbour.z]:undefined,rc:c.Rcap,qr:c.quarrel||undefined,mt:c.relaid?1:undefined}; }
function hostSendCities(){
  if(!MP.citySent) MP.citySent=new Set(CITIES);   // the towns a friend's page has from the world it joined
  if(!MP.avatars.size) return;
  for(const c of CITIES) if(!MP.citySent.has(c)&&c.t&&MP.sent.has(c.t.id)){ MP.citySent.add(c); mpSend('h',cityWire(c)); }
  MP.cityK=(MP.cityK||0)+1; if(MP.cityK%3===0&&CITIES.length){ const c=CITIES[(MP.cityK/3)%CITIES.length]; if(c.t&&MP.citySent.has(c)) mpSend('h',cityWire(c)); }
}
function hostSendRoads(){""")
# a friend's page: the host's town raised as the host raised it, once its fire is here
r("    case 'rd': if(!MP.roadSeen.has(d.i)){ MP.roadSeen.add(d.i); MP.rdQ.push(d); } return;", """    case 'rd': if(!MP.roadSeen.has(d.i)){ MP.roadSeen.add(d.i); MP.rdQ.push(d); } return;
    case 'city': guestCity(d); return;   // (edits133)""")
r("function onHostMsg(d){", """// (edits133) the host's town on a friend's page: the host's own steps, from what a saved world keeps of a town, once its
// fire is here (it waits for it otherwise); from then on it grows with its fire (applyStructUpd)
function guestCity(d){
  if(!d||!cityK(d.kind)) return; const x=+d.x, z=+d.z, h=+d.h; if(!isFinite(x)||!isFinite(z)||!isFinite(h)) return;
  if(CITIES.some(c=>Math.hypot(c.x-x,c.z-z)<1)) return;
  const t=towers.find(o=>Math.hypot(o.x-x,o.z-z)<1);
  if(!t){ MP.cityWait=(MP.cityWait||[]).filter(q=>Math.hypot(q.x-x,q.z-z)>=1).concat([d]).slice(-24); return; }
  if(t.city) return;
  const pre=d.mt&&GEN>=22?{x,z,R:cityK(d.kind).R}:null; if(pre) mtnBefore(pre);
  const city=makeCity(x,z,d.kind,h,d.site||undefined,d.site?d.cwi:undefined,{an:Array.isArray(d.an)?d.an.map(Number):undefined,grid:!!d.gd,rv:!!d.rv,hl:Array.isArray(d.hl)?d.hl.map(Number):undefined});
  if(d.rc) city.Rcap=+d.rc; if(d.qr) city.quarrel=d.qr;
  barCity(city); hcache.clear(); cutRoads23(city); clearCityGround(city); if(city.site) siteFeatures(city);
  const M=city.R+(GEN>=15?190:GEN>=14?150:60);
  for(const ch of chunks.values()) if(Math.abs((ch.cx+0.5)*CHUNK-x)<M&&Math.abs((ch.cz+0.5)*CHUNK-z)<M){ ch.terrainDirty=true; ch.colorKey=''; }
  for(const o of objsNear(x,z,city.R+6)) if(o.alive&&!o.cleared){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; writeObj(o); }
  city.t=t; t.city=city; cityLayout(city); if(Array.isArray(d.hb)) city.harbour={x:+d.hb[0],z:+d.hb[1]};
  buildCityMesh(city); buildTowerMesh(t); updateClaim(t,true);
  if(pre){ city.mtnOld=pre.mtnOld; hcache.clear(); relayRoadsNear(city); city.relaid=1; }
  wallsFor=-1;
}
function onHostMsg(d){""")
r("""  addStruct(d.type,d.x,d.z,o);
}
function applyStructUpd(d){""", """  addStruct(d.type,d.x,d.z,o);
  if(d.type==='tower'){   // (edits133) a town of the host's that waited for its fire is raised now; a far realm's capital: it is raised
    const i=(MP.cityWait||[]).findIndex(q=>Math.hypot(q.x-d.x,q.z-d.z)<1); if(i>=0) guestCity(MP.cityWait.splice(i,1)[0]);
    if(d.isCapital){ const fr=FAR.find(f=>f.id===d.fac); if(fr) fr.built=true; } }
}
function applyStructUpd(d){""")
r("    if(d.tier!==undefined&&d.tier!==s.tier&&TIERS[d.tier]){ s.tier=d.tier; s.maxHp=TIERS[d.tier].hp; clearArea(s.x,s.z,TOWER_CLEAR[d.tier]); rebuild=true; s.upPending=0; }",
  "    if(d.tier!==undefined&&d.tier!==s.tier&&TIERS[d.tier]){ const up=d.tier>s.tier; s.tier=d.tier; s.maxHp=TIERS[d.tier].hp; clearArea(s.x,s.z,TOWER_CLEAR[d.tier]); rebuild=true; s.upPending=0; if(up&&s.city) growCity(s.city); /* (edits133) its town grows as the host's */ }")
# a road a friend's page has already: a run of a road that a town it raised cut, cut there too
r("function* guestRoadGen(){", """// (edits133) a road this page has already (a run of a road that a town it raised cut, as the host's cut it)
function roadHave(P){ const a=P[0], b=P[P.length-1], n=P.length; return roads.some(r=>!r.mtn&&r.pts.length===n&&Math.abs(r.pts[0][0]-a[0])<0.03&&Math.abs(r.pts[0][1]-a[1])<0.03&&Math.abs(r.pts[n-1][0]-b[0])<0.03&&Math.abs(r.pts[n-1][1]-b[1])<0.03); }
function* guestRoadGen(){""")
r("    else if(pts.length>1) yield* addRoadGen(pts,d.f||null,false,undefined,true);", "    else if(pts.length>1&&!roadHave(pts)) yield* addRoadGen(pts,d.f||null,false,undefined,true);")
