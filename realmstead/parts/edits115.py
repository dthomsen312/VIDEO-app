# edits115: the pouch (the owner, 20 December: "lose all items, coins and tools but keep realm status"; "all of their stuff
# to sit in a pouch ... If bandits kill you, they take your pouch. And you have to fight them to get it back. But if an animal
# kills you, they won't take your pouch ... They'll just eat the food that you had in it"). Death takes all you carry (every
# good, the pocket coin, the fish, every tool, a carried dragon egg) into one leather pouch where you fell, and nothing of
# your realm: fires, buildings, standing, troops, the cart and the bank stay as they were (a death cost a tenth of your
# standing and scattered 30% of your troops; it took 60% of your goods and all your coin, and half the cart's crates). A
# beast that kills you eats the food in it; bandits carry it to their camp (or a hideout of their own, three of them round a
# fire) and stand over it until beaten; another player who cuts you down gets it all. E by it: Take. It is drawn where it
# lies, glinting, marked on the compass and both maps, and saved with you (colony.pouches); the game saves as you fall and
# as you rise, so a reload never undoes a death. The pouch itself: parts/pouch.js (written on the 20th in a side lane).

# who struck the blow travels with it, to the death it causes: a beast, a soldier or an outlaw (by id), another player
r("function die(cause){\n  aslDie();   // (edits112)", rd('pouch.js')+"\nfunction die(cause,by){\n  aslDie();   // (edits112)")
r("function hurtPlayer(dmg,cause,ctx){", "function hurtPlayer(dmg,cause,ctx,by){")
r("  if(player.hp<=0) die(cause);\n}", "  if(player.hp<=0) die(cause,by);\n}")
r("function hurtHuman(h,dmg,cause){ if(h===player) hurtPlayer(dmg,cause); else net.hurtRemote(h,dmg,cause); }",
  "function hurtHuman(h,dmg,cause,by){ if(h===player) hurtPlayer(dmg,cause,undefined,by); else net.hurtRemote(h,dmg,cause,by); }")
r("  hurtRemote(a,dmg,cause){ this.toPeer(a.uid,{t:'hurt',dmg:Math.round(dmg),cause}); },",
  "  hurtRemote(a,dmg,cause,by){ this.toPeer(a.uid,{t:'hurt',dmg:Math.round(dmg),cause,by}); },")
r("hurtHuman(P,F.bite,F.hunt); } return; }", "hurtHuman(P,F.bite,F.hunt,{k:'beast',kind:m.kind}); } return; }")
r("hurtHuman(target,16,'Dragonfire.'); return; }", "hurtHuman(target,16,'Dragonfire.',{k:'beast',kind:'dragon'}); return; }")
r("if(e===player) hurtPlayer(dmg,who+' cut you down.'); else if(e.isAvatar) net.hurtRemote(e,dmg,who+' cut you down.');",
  "if(e===player) hurtPlayer(dmg,who+' cut you down.',undefined,killerOf(m)); else if(e.isAvatar) net.hurtRemote(e,dmg,who+' cut you down.',killerOf(m));")
r("projectiles.push({mesh,sx,sy,sz,tx,ty,tz,T,t:0,arc:kind==='stone'?d*0.35:d*0.08,kind,dmg,fac,to,byPlayer});",
  "projectiles.push({mesh,sx,sy,sz,tx,ty,tz,T,t:0,arc:kind==='stone'?d*0.35:d*0.08,kind,dmg,fac,to,byPlayer,src:from&&from.id});")
r("else if(e===player) hurtPlayer(p.dmg,'An arrow from the walls of '+(facById[p.fac]?facById[p.fac].name:'a kingdom')+' found you.');",
  "else if(e===player) hurtPlayer(p.dmg,'An arrow from the walls of '+(facById[p.fac]?facById[p.fac].name:'a kingdom')+' found you.',undefined,{k:p.fac===OUT?'outlaw':'soldier',id:p.src});")
r("else if(e.isAvatar) net.hurtRemote(e,p.dmg,'Arrows of '+(facById[p.fac]?facById[p.fac].name:'a kingdom')+'.');",
  "else if(e.isAvatar) net.hurtRemote(e,p.dmg,'Arrows of '+(facById[p.fac]?facById[p.fac].name:'a kingdom')+'.',{k:p.fac===OUT?'outlaw':'soldier'});")
r("      } else hurtPlayer(dmg,String(d.cause||'You were struck down.'));",
  "      } else hurtPlayer(dmg,String(d.cause||'You were struck down.'),undefined,pouchBy(d.by));")

# death: the pouch takes what you carry; the realm stays as it was; saved as you fall
r("""  // slain by another player: they take what you drop
  const killer=player.lastPvp&&performance.now()-player.lastPvp.t<4000?player.lastPvp.uid:null, loot={};
  // you lose your pocket coin and most of what you carry; coin in the bank is safe
  for(const r of RES){ const keep=r==='coins'?0:Math.floor(inv[r]*0.4); if(inv[r]-keep>0) loot[r]=inv[r]-keep; inv[r]=keep; }
  // some standing, and some of your troops scatter
  { const F=player.fac&&facById[player.fac]; if(F&&F.standing) F.standing=Math.floor(F.standing*0.9); if(net.active){ if(playerRules()) net.req({op:'fell'}); } else if(colony&&colony.army){ const lost=Math.ceil(colony.army*0.3); colony.army-=lost; colony.archers=Math.min(colony.archers||0,colony.army); } }
  if(killer&&net.active&&Object.keys(loot).length) net.toPeer(killer,{t:'give',cargo:loot,why:'loot'});
""", """  // (edits115) all you carry goes into one pouch where you fell (another player who cut you down gets it all); your
  // realm stays as it was: fires, buildings, standing, troops and the bank
  pouchDrop(by);
""")
r("""  // your cart stays where you fell, and whoever was about takes half its crates
  { const C=cartState(); if(C){ C.hitched=false; const lost=Math.ceil(C.crates.length/2); if(lost) C.crates.splice(0,lost); } }""",
  """  // your cart stays where you fell, its crates in it
  { const C=cartState(); if(C) C.hitched=false; }""")
r("  showOverlay('death');\n}\nfunction foesNear(", "  showOverlay('death');\n  pouchSave(true);   // (edits115)\n}\nfunction foesNear(")
# rising: a line on where the pouch went, and a save
r("  Object.assign(player,{x:pt.x,z:pt.z,y:groundAt(pt.x,pt.z)+0.5,vy:0,hp:100,food:70,warm:80,alive:true});\n",
  "  Object.assign(player,{x:pt.x,z:pt.z,y:groundAt(pt.x,pt.z)+0.5,vy:0,hp:100,food:70,warm:80,alive:true});\n  if(PCH.line){ note(PCH.line,'#d8ae57'); PCH.line=null; }   // (edits115)\n")
r("  hideOverlay('death'); requestLock();\n}", "  hideOverlay('death'); requestLock();\n  pouchSave(false);   // (edits115)\n}")

# another player's loot: fish too, a slain player's tools (never one worse than yours, nor better than one can be) and eggs
r("""      const c={}; for(const k in d.cargo||{}){ const v=Math.floor(+d.cargo[k]||0); if(v>0&&(RES.includes(k))) c[k]=v; }
      for(const k in c) inv[k]=(inv[k]||0)+c[k]; renderRes();""",
  """      const c={}; for(const k in d.cargo||{}){ const v=Math.min(1e6,Math.floor(+d.cargo[k]||0)); if(v>0&&(RES.includes(k)||k==='fish')) c[k]=v; }
      for(const k in c) inv[k]=(inv[k]||0)+c[k];
      if(d.why==='loot'){ let t=0; for(const k of POUCH_TOOLS){ const n=Math.min(Math.floor(+((d.tools||{})[k])||0),k==='pickaxe'?2:1); if(n>(inv[k]||0)){ inv[k]=n; t=1; } } if(t) buildHotbar();
        if(colony&&Array.isArray(d.eggs)){ const E=d.eggs.filter(e=>Number.isInteger(e)&&e>=0&&e<DRAGON_COLS.length); if(E.length) colony.eggs=(colony.eggs||[]).concat(E).slice(0,12); } }
      renderRes();""")

# E by a pouch (first, before a chest's); the pouch drawn, glinting and kept on dug ground each frame on every page
r("  chestActions(acts); giveBackAction(acts);", "  pouchActions(acts); chestActions(acts); giveBackAction(acts);")
r("  moraleTick(dt); workTick(dt); travelTick(dt); farTick(dt); sndTick(dt);", "  moraleTick(dt); workTick(dt); travelTick(dt); farTick(dt); sndTick(dt); pouchTick(dt);")
# marks: the compass and both maps
r("  jobMarks(g,toPx,round); pathMarks(g,toPx,round);", "  jobMarks(g,toPx,round); pathMarks(g,toPx,round); pouchMapMarks(g,toPx,round);")
r("  pathMarks(g,toPx,false);", "  pathMarks(g,toPx,false); pouchMapMarks(g,toPx,false);")
r("  for(const j of colony?jobsState().jobs:[]) if(j.to&&j.to!==PT.at) put(j.to.x,j.to.z,'#b9f08a',dot(5),dist(j.to.x,j.to.z));",
  "  for(const p of colony?pouchList():[]) put(p.x,p.z,pouchCol(p),(x,y)=>pouchGlyph(g,x,y,6,pouchCol(p)),dist(p.x,p.z),true);\n  for(const j of colony?jobsState().jobs:[]) if(j.to&&j.to!==PT.at) put(j.to.x,j.to.z,'#b9f08a',dot(5),dist(j.to.x,j.to.z));")
# a camp cleared gives up what it kept; a new world or a load draws none of the last one's
r("if(!live.length){ JR(j).units=null; payJob(j,", "if(!live.length){ JR(j).units=null; pouchFreeJob(j); payJob(j,")
r("function newWorld(seed){ for(const k in PROF) delete PROF[k]; pmark();", "function newWorld(seed){ for(const k in PROF) delete PROF[k]; pmark(); pouchClear();")
r("  colony=Object.assign(newColony(),d.colony||{});", "  colony=Object.assign(newColony(),d.colony||{}); pouchClear();")

r("window.realmstead={", "window.realmstead={get pouches(){ return colony?pouchList():[]; },POUCHRT,hurtPlayer,spawnAnimal,get floats(){ return floats.map(f=>f.t); },")
