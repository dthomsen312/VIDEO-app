# edits125: a realm makes no peace of its own with a side fighting for one of its fires (#87)
# Every new day after the first, an AI realm at war with a player's realm made peace at random (15% less its
# aggression). In the middle of your fight for one of its fires that was a truce you never asked for: the fight lost,
# its soldiers and ruler standing again. It made the conquest test's capital check fail now and then (whole file only:
# the first day's dealings return early). Now the roll is skipped while one of that side's people (you, or a friend,
# by the host's count) is in a fight for one of the realm's fires; you can still offer peace, and with the fight over
# the roll comes back.

r("function aslHeld(t){ return !!t&&ASL.size>0&&ASL.has(t.id); }\n",
  """function aslHeld(t){ return !!t&&ASL.size>0&&ASL.has(t.id); }
// (edits125) is one of a side's people (you, or a friend: their realm) in a fight for one of this realm's fires
function aslFoughtBy(fid,side){
  if(!ASL.size||!side) return false;
  for(const A of ASL.values()){ if(A.fac!==fid) continue;
    for(const uid of A.by.keys()){ const f=uid===MY_ID?player.fac:(net.avatars.find(a=>a.uid===uid&&!a.gone)||{}).fac; if(f===side) return true; } }
  return false;
}
""")
r("      else if(Math.random()<0.15*(1-ai.aggression)) setWar(ai.id,pSide.id,false);",
  "      else if(!aslFoughtBy(ai.id,pSide.id)&&Math.random()<0.15*(1-ai.aggression)) setWar(ai.id,pSide.id,false);   // (edits125) not while that side fights for one of its fires")
