# edits128: a realm at war marches from its own fire nearest the enemy's (#87, the critic's war survey A13)
# A realm at war sent its army only on an enemy fire within 900 m of its capital (a capital counted 220 m farther), a
# rule measured on the old, closer world that edits3 did not widen when it widened war (a realm declares war on you with
# its nearest fire within 800 m of yours, on another realm within 1500 m): a realm whose capital stood farther off
# never came, though you were told it would march on your lands, and a lone fire of yours that was a capital could not
# be marched on from 680 m. Now each enemy fire is measured from the realm's own fire nearest it, within 900 m, a capital
# still the last choice, and the army sets out from that fire (it goes home to the capital as before).
r('      let best=null,bd=900;\n      for(const t of towers){ if(!t.fac||!atWar(f.id,t.fac)) continue; const d=Math.hypot(t.x-(capT?capT.x:0),t.z-(capT?capT.z:0))+(t.isCapital?220:0); if(d<bd){ bd=d; best=t; } }\n      if(best&&capT){ const n=Math.floor(f.garrison*0.5); f.garrison-=n; raiseArmy(f.id,capT,best,n); }\n',
  '      // (edits128) measured from its own fire nearest each enemy fire (from its capital alone, a realm whose capital stood\n      // over 900 m off never came on a war it declared), and its army sets out from that fire; a capital is still the last choice\n      let best=null,bs=1e9,from=null; const own=facTowers(f.id);\n      for(const t of towers){ if(!t.fac||!atWar(f.id,t.fac)) continue;\n        let o=null,od=900; for(const s of own){ const d=Math.hypot(t.x-s.x,t.z-s.z); if(d<od){ od=d; o=s; } }\n        const sc=od+(t.isCapital?220:0); if(o&&sc<bs){ bs=sc; best=t; from=o; } }\n      if(best&&from&&capT){ const n=Math.floor(f.garrison*0.5); f.garrison-=n; raiseArmy(f.id,from,best,n); }\n')
# the alert of an army marching on your fire says where it comes from, as a raid's does, and names no key (it told you to
# station troops "E at the fire", where E adds fuel and stationing is G, and the game gives no instructions on screen)
r("marches on your '+TIERS[target.tier].name+'. Station troops there (E at the fire) or meet them in the field.','#d0614f',true);",
  "marches on your '+TIERS[target.tier].name+' from the '+RAID_DIR[Math.round(((Math.atan2(from.x-target.x,-(from.z-target.z))+6.2832)%6.2832)/0.7854)%8]+'.','#d0614f',true);")
# a fire's guards (a capital's garrison) are shown whenever an army besieging it is in sight: an outlying fire's guards
# were shown within 110 m of a player, an army within 170 m, so from 110 to 170 m off the army, in sight, was not reckoned
# out of sight and battered the fire down to 55%, while its guards, not shown, could neither fight nor fall: the siege
# stood still for as long as you watched (a capital's garrison, shown within its walls' reach plus 130 m, likewise)
r("function garrisonTick(){\n",
  "const SIEGE_SEEN=new Set();   // (edits128) the fires an army in sight besieges\nfunction garrisonTick(){\n  SIEGE_SEEN.clear(); for(const a of armies) if(!a.gone&&a.state==='siege'&&a.vis.length) SIEGE_SEEN.add(a.target);\n")
r("    const near=nearestHuman(c.x,c.z).d<c.R+130;",
  "    const near=nearestHuman(c.x,c.z).d<c.R+130||SIEGE_SEEN.has(t.id);")
r("    if(nearestHuman(t.x,t.z).d>110){ if(t.gv) dropGuards(t); continue; }",
  "    if(nearestHuman(t.x,t.z).d>110&&!SIEGE_SEEN.has(t.id)){ if(t.gv) dropGuards(t); continue; }")
# and the besiegers close in to strike it: they made for a ring 3 m from the fire, beyond the reach of their blows at a
# campfire or a hearth fire (1 m across, struck from 2.8 m), so those that stood on the ring never struck
r("if(d>reach){ moveMob(m,T.x+Math.cos(m.slot)*3,T.z+Math.sin(m.slot)*3,3.8,dt); siegeBlocked(m); }",
  "if(d>reach){ const ar=Math.min(3,reach-0.5); moveMob(m,T.x+Math.cos(m.slot)*ar,T.z+Math.sin(m.slot)*ar,3.8,dt); siegeBlocked(m); }")
