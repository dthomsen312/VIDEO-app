# edits120: abandon your realm (the owner, playing on 20 December: "Right now, I don't know if there's a way to abandon my
# realm, period. I want you to be able to abandon your realm.")
# Ruling a realm of your own, P asks once and P again gives it up; the Kingdoms page has a button that asks the same way
# (a second press or click within ABANDON_GAP ms of the first is a double tap, not an answer). Given up, every fire of the
# realm goes out and its land lies open (dark fires anyone may light again, as when its last fire burns out), its
# soldiers and people go, its wars end, and you belong to no realm, keeping all you carry. A torch lit after that founds
# a realm of yours again. Wearing a kingdom's crown, you step down instead: the kingdom stands with its fires and
# soldiers, rules itself again, and in a day crowns a ruler of its own. A friend's realm is given up by the host.

# P, ruling a realm that stands: the way to give it up, asked once more
r("function pledge(sure){\n  if(net.active){",
  "function pledge(sure){\n"
  "  if(player.fac&&playerRules()&&facById[player.fac]&&!facById[player.fac].fallen){ abandonAsk(); return; }   // (edits120)\n"
  "  if(net.active){")

r("let LEAVE_ARM=0;\nfunction pledge(sure){",
  "// (edits120) abandon your realm: asked once (a note, or the Kingdoms page's button saying so), given up when asked again\n"
  "// within 5 s, but not by a double tap (ABANDON_GAP ms). A kingdom whose crown you wear: you step down from its throne\n"
  "const ABANDON={until:0,at:0}, ABANDON_GAP=450;\n"
  "const abandonArmed=()=>ABANDON.until>performance.now();\n"
  "function abandonAsk(how){\n"
  "  const F=player.fac&&facById[player.fac], now=performance.now(); if(!F) return;\n"
  "  if(abandonArmed()){ if(now-ABANDON.at>=ABANDON_GAP){ ABANDON.until=0; abandonRealm(); } return; }\n"
  "  ABANDON.until=now+5000; ABANDON.at=now;\n"
  "  if(how!=='page') note(isFounded(F)?'🏳 Abandon '+F.name+'? Its fires go out and its land lies open. Press P again to abandon it.':'👑 Step down from the throne of '+F.name+'? Press P again.',F.color,true);\n"
  "}\n"
  "function abandonRealm(){\n"
  "  const F=player.fac&&facById[player.fac]; if(!F) return;\n"
  "  player.fac=null; setRigColors(player.rig,null);\n"
  "  if(!isFounded(F)){\n"
  "    // the kingdom goes on without you: it rules itself again, and in a day crowns a ruler of its own\n"
  "    F.ruler='ai'; F.keyHeld=false; F.kingDeadAt=time; F.away=true;\n"
  "    note('👑 You step down from the throne of '+F.name+'.',F.color,true); chron('👑','You stepped down from the throne of '+F.name,F.color);\n"
  "  } else {\n"
  "    note('🏳 You abandoned '+F.name+'. Its fires are out and its land lies open.',F.color,true); chron('🏳','You abandoned '+F.name,F.color,1);\n"
  "    if(net.guest()) net.req({op:'abandon',id:F.id}); else realmAbandoned(F);\n"
  "  }\n"
  "  renderRes();\n"
  "}\n"
  "// the world's part (the host's, for a friend's realm): every fire out and its land open, its soldiers sent home and not\n"
  "// kept, then the fall of a realm with no fire (checkFallen: its people gone, its wars over), told as an abandoning\n"
  "function realmAbandoned(F){\n"
  "  if(!F||F.fallen) return;\n"
  "  for(const t of towers) if(t.fac===F.id){ fireOut(t,F); t.fac=null; t.fuel=0; t.reserve=0; buildTowerMesh(t); updateClaim(t,true); }\n"
  "  const tp=troopsOf(F.id); tp.army=0; tp.archers=0;\n"
  "  ABANDONING=F.id; try{ checkFallen(F); } finally { ABANDONING=null; }\n"
  "}\n"
  "// the Kingdoms page's way out: the same asking, by clicks\n"
  "function abandonButton(body){\n"
  "  const F=player.fac&&facById[player.fac]; if(!F||F.fallen||!playerRules()) return;\n"
  "  const b=document.createElement('button'); b.className='btn'; b.style.margin='0 0 14px';\n"
  "  b.textContent=(isFounded(F)?'🏳 Abandon ':'👑 Step down from the throne of ')+F.name+(abandonArmed()?' · again to confirm':'');\n"
  "  b.onclick=()=>{ abandonAsk('page'); renderRealm(); setTimeout(()=>{ if(!$('realm').hidden) renderRealm(); },5100); }; body.appendChild(b);\n"
  "}\n"
  "let LEAVE_ARM=0;\nfunction pledge(sure){")

# a realm given up falls as one whose last fire went out, but told as abandoned, with no word to begin again
r("function checkFallen(f){",
  "var ABANDONING=null;   // (edits120) the realm being given up, while it falls\n"
  "function checkFallen(f){")
r("  if(isFounded(f)){ noteFac(f.id,'Your last fire has gone out. Light a new torch to begin again.',f.color,true); if(net.active) gnote(f.name+' has fallen.',f.color); }",
  "  if(isFounded(f)&&ABANDONING===f.id){ if(net.active) gnote(f.name+' lies abandoned.',f.color); }\n"
  "  else if(isFounded(f)){ noteFac(f.id,'Your last fire has gone out. Light a new torch to begin again.',f.color,true); if(net.active) gnote(f.name+' has fallen.',f.color); }")

# a friend gives up their realm: the host does the world's part
r("    case 'rename': { const R=facById[d.id]; if(R&&R.ruler===uid) R.name=cleanName(d.name); return; }",
  "    case 'rename': { const R=facById[d.id]; if(R&&R.ruler===uid) R.name=cleanName(d.name); return; }\n"
  "    case 'abandon': { const R=facById[d.id]; if(R&&R.ruler===uid&&isFounded(R)&&!R.fallen){ if(h) h.fac=null; realmAbandoned(R); } return; }   // (edits120)")

# the Kingdoms page: ruling a realm of your own, under its name; wearing a kingdom's crown, under 'You rule'
r("MP.renameT=setTimeout(()=>net.req({op:'rename',id:MY_REALM,name:facById[MY_REALM].name}),700); } });\n  } else {",
  "MP.renameT=setTimeout(()=>net.req({op:'rename',id:MY_REALM,name:facById[MY_REALM].name}),700); } });\n"
  "    abandonButton(body);   // (edits120)\n"
  "  } else {")
r("      b.textContent='🏳 Leave '+F.name+' · standing '+st+' → '+Math.floor(st/2); b.onclick=()=>{ pledge(true); renderRealm(); }; body.appendChild(b); }\n",
  "      b.textContent='🏳 Leave '+F.name+' · standing '+st+' → '+Math.floor(st/2); b.onclick=()=>{ pledge(true); renderRealm(); }; body.appendChild(b); }\n"
  "    if(player.fac&&playerRules()) abandonButton(body);   // (edits120)\n")
