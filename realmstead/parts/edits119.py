# edits119: gates shut only on enemies and threats (the owner, 20 December: "I also don't think the city gates should
# always close on people all the time. Even if you have your own realm, period. They should only close on you when you're
# at war or you pose a threat to them. Ways that could start a war would be harming a soldier, killing a civilian, harming
# a civilian would not put you at war. Only killing a civilian will put you at war. So if you accidentally click one and
# hit it, it will make you get chased away. But after 2 minutes, the guards will forget and stop chasing you. Or if you
# leave the city, they won't chase you past the gates. But then after 2 minutes, you're able to walk back in.")
# Sworn to a realm of your own is no longer enough to shut another's gates on you: war, a grudge (you struck one of its
# soldiers, or killed one of its people), or an affront does. An affront is a blow on a townsperson or villager that
# leaves them standing: for two minutes the realm's soldiers come for you inside the town where it happened (out of town,
# within 30 m of where it happened), never past its gates, and every gate of the realm shuts on you. Beaten down by its
# watch in that time you are put out of the gate, not killed. A blow that fells one of its people is war, as a blow on
# one of its soldiers is (or a grudge, with no realm of your own to go to war).

# the affront: one per realm in single player, one per player in a shared world (sent to friends with the realm)
r("function setGrudge(f,uid,t){",
  "// (edits119) affronts: a blow on one of a realm's people that left them standing. For two minutes (AFFRONT_DAYS of the\n"
  "// day's DAY_SEC) its soldiers come for you within a.r of (a.x,a.z): the town where it happened, out to just past its\n"
  "// gates, or 30 m round the place out of town; and every gate of the realm shuts on you (gateHostile)\n"
  "const AFFRONT_DAYS=0.2;\n"
  "const affrontOf=(f,uid)=>net.active?((f.affronts&&f.affronts[uid])||null):(f.affront||null);\n"
  "function setAffront(f,uid,a){ if(net.active){ const g=f.affronts||(f.affronts={}); for(const k in g) if(g[k].t<time) delete g[k]; if(a) g[uid]=a; else delete g[uid]; } else f.affront=a||null; }\n"
  "function affronted(h,fid){ const f=facById[fid]; if(!f) return false; const a=affrontOf(f,h===player?MY_ID:h.uid); return !!a&&a.t>time; }\n"
  "function affrontHere(h,f){ const a=affrontOf(f,h===player?MY_ID:h.uid); return !!a&&a.t>time&&(h.x-a.x)*(h.x-a.x)+(h.z-a.z)*(h.z-a.z)<a.r*a.r; }\n"
  "function setGrudge(f,uid,t){")

# its soldiers are out for you while you are within reach of the place
r("  if(grudgeOf(f,h===player?MY_ID:h.uid)>time) return true;",
  "  if(grudgeOf(f,h===player?MY_ID:h.uid)>time) return true;\n"
  "  if(affrontHere(h,f)) return true;")

# a blow on a townsperson is an affront, not war; one that fells them is war (below, killMob)
r("  if(h.fac&&facById[h.fac]&&(h===player?playerRules():facById[h.fac].ruler===uid)){",
  "  if(m&&civilian(m)&&!m.dead&&!(h.fac&&atWar(h.fac,fid))){ affrontBy(h,f,m,uid); return; }   // (edits119)\n"
  "  if(h.fac&&facById[h.fac]&&(h===player?playerRules():facById[h.fac].ruler===uid)){")
r("function hitStruct(s){",
  "// (edits119) the watch turns out against h: the town's soldiers near, and two from its nearest post if there are none\n"
  "function affrontBy(h,f,m,uid){\n"
  "  const c=cityOf(m.x,m.z,4), town=c&&c.t&&c.t.fac===f.id?c:null; let x=m.x, z=m.z, r=30;\n"
  "  if(town){ const og=(town.gates||[]).filter(g=>g.ring!=='inner'); x=town.x; z=town.z; r=(og.length?Math.max(...og.map(g=>Math.hypot(g.x-town.x,g.z-town.z))):town.R)+3; }\n"
  "  const was=affronted(h,f.id); setAffront(f,uid,{t:time+AFFRONT_DAYS,x:r2(x),z:r2(z),r:r2(r),c:town?CITIES.indexOf(town):-1});\n"
  "  const A=mobs.filter(o=>o.kind==='soldier'&&!o.dead&&o.fac===f.id&&!o.myTroop&&!o.troop&&!o.swayed&&o.perch===undefined&&Math.hypot(o.x-h.x,o.z-h.z)<60&&(o.x-x)*(o.x-x)+(o.z-z)*(o.z-z)<r*r);\n"
  "  for(const o of A.slice(0,6)){ o.enemy=h; o.think=3; }\n"
  "  if(A.length<2&&town&&!was){ const gp=(town.guardPosts&&town.guardPosts.length?town.guardPosts:town.nodes||[]).slice().sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z)).find(p=>Math.hypot(p.x-h.x,p.z-h.z)>16);\n"
  "    if(gp) for(let i=0;i<2-A.length;i++){ const o=spawnUnit('soldier',f.id,gp.x+i*1.2,gp.z,'patrol'); if(o){ o.enemy=h; o.think=3; } } }\n"
  "}\n"
  "function hitStruct(s){")
r("  if(byPlayer&&byPlayer!==true){ net.toPeer(byPlayer,{t:'kill'",
  "  // (edits119) felling one of a realm's people is war, as a blow on one of its soldiers is (or a grudge, with no realm)\n"
  "  if(byPlayer&&m.fac&&civilian(m)&&!net.guest()){ const h=byPlayer===true?player:net.avatars.find(a=>a.uid===byPlayer); if(h) aggressionBy(h,m.fac,null); }\n"
  "  if(byPlayer&&byPlayer!==true){ net.toPeer(byPlayer,{t:'kill'")
# the townsperson cries out (on the page of whoever struck: a friend's blow goes to the host as a request)
r("  burst(m.x,m.y+1.2,m.z,'#b33a2e',5);",
  "  burst(m.x,m.y+1.2,m.z,'#b33a2e',5);\n"
  "  if(civilian(m)&&m.fac&&m.fac!==player.fac) say23(m,'Guards!');   // (edits119)")

# the gates: shut at war, under a grudge, and while an affront lasts, wherever you are; not for being sworn to another
r("""  // (v133, the owner, 28 Nov: "when you're sworn to one civilization, you can't go past the first ring of ... another
  // civilization's town ... there's going to be a gate that closes every time you get close. But if you're part of
  // that civilization, you can walk into the center") sworn to another realm, and not its ally, the gates shut on you
  if(e===player) return hostileToPlayer(fac)||(!net.active&&!!player.fac&&player.fac!==fac&&!pacts[relKey(player.fac,fac)]);
  if(e.isAvatar) return hostileTo(e,fac);""",
  """  // (edits119, the owner, 20 Dec: "I also don't think the city gates should always close on people all the time. Even
  // if you have your own realm ... They should only close on you when you're at war or you pose a threat to them") at
  // war, under a grudge, and for two minutes after a blow on one of its people; no longer for being sworn to another
  // realm (v133, 28 Nov)
  if(e===player) return hostileToPlayer(fac)||affronted(player,fac);
  if(e.isAvatar) return hostileTo(e,fac)||affronted(e,fac);""")
r("closes against you: you are sworn to '+facById[player.fac].name+'.'", "closes against you.'")

# beaten down by the watch while an affront lasts: out of the gate, not dead
r("  if(!player.alive||guardBlow23(dmg,cause)) return;",
  "  if(!player.alive||guardBlow23(dmg,cause)||affrontBlow(dmg,cause)) return;")
r("// caught: no one dies for a loaf.",
  "// (edits119) chased off for a blow on one of a realm's people, and beaten down by its watch: put out of its gate, not\n"
  "// killed (out of town, past the edge of where they chase you). Not at war with it, nor under its grudge: then it is real\n"
  "const AFFB={busy:false};\n"
  "function affrontBlow(dmg,cause){\n"
  "  if(AFFB.busy) return true; if(player.hp-dmg>34) return false;\n"
  "  const s=String(cause); let F=null, a=null; for(const f of factions){ const q=affrontOf(f,MY_ID); if(q&&q.t>time&&s.indexOf(f.name)>=0){ F=f; a=q; break; } }\n"
  "  if(!F||(player.fac&&atWar(player.fac,F.id))||grudgeOf(F,MY_ID)>time) return false;\n"
  "  AFFB.busy=true; player.hurt=0.35;\n"
  "  fadeTo(()=>{ AFFB.busy=false; if(player.riding) dismount(); player.hp=Math.max(player.hp,45); player.vx=player.vz=player.vy=0; const c=a.c>=0?CITIES[a.c]:null;\n"
  "    let e; if(c) e=exitTo23Any(c); else { const dx=player.x-a.x, dz=player.z-a.z, d=Math.hypot(dx,dz)||1, k=(a.r+12)/d; e=[a.x+dx*k,a.z+dz*k,Math.atan2(dx,dz)]; }\n"
  "    player.x=e[0]; player.z=e[1]; player.y=groundAt(e[0],e[1])+0.05; player.face=e[2]; cam.yaw=e[2]; });\n"
  "  return true; }\n"
  "// caught: no one dies for a loaf.")

# friends: the host sends each realm's affronts with it, as it sends grudges
r("grudges:f.grudges,lastOffer:f.lastOffer", "grudges:f.grudges,affronts:f.affronts,lastOffer:f.lastOffer")
