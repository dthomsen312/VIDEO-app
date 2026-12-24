# edits131: soldiers going out of sight keep their wounds (#87, the critic's survey A6)
# A fire's guards are shown only within 110 m of a player and a city's garrison within its reach and 130 m; out of sight
# they were taken away, and coming back you met them made afresh, whole, however you had wounded them: two steps back
# out of reach healed them. Now the wounds of those going out of sight are kept on the fire or the city (`wnd`, the
# worst first) and given to those made when you come back, healed in full over the three minutes in which those cut
# down stand again (ASL_AWAY), and only to soldiers of the same realm.
r("function dropGuards(t){ for(const m of t.gv) if(!m.dead){ m.dead=true; scene.remove(m.rig.g); } t.gv=null; }",
  """function dropGuards(t){ t.wnd=keepWounds(t.gv,t.fac); for(const m of t.gv) if(!m.dead){ m.dead=true; scene.remove(m.rig.g); } t.gv=null; }
// (edits131) the wounds of soldiers going out of sight, kept for those made when you come back, healing in full over the
// three minutes in which those cut down stand again
function keepWounds(L,fac){ const f=[]; for(const m of L||[]) if(!m.dead&&m.hp<m.maxHp) f.push(m.hp/m.maxHp); return f.length?{f:f.sort((a,b)=>a-b),t:time,fac}:null; }
function giveWound(o,m){ const W=o.wnd; if(!W) return; if(W.fac!==m.fac){ o.wnd=null; return; }
  const f=W.f.shift(); if(f!==undefined) m.hp=Math.max(1,Math.min(m.maxHp,m.maxHp*(f+(time-W.t)*600/ASL_AWAY))); if(!W.f.length) o.wnd=null; }""")
r("function dropGarrison(c){ if(!c.garr) return; for(",
  "function dropGarrison(c){ if(!c.garr) return; c.wnd=keepWounds(c.garr,c.t&&c.t.fac); for(")
r("      if(p.perch!==undefined&&archer) m.perch=p.perch;\n      c.garr.push(m); appearMade(tA);",
  "      if(p.perch!==undefined&&archer) m.perch=p.perch;\n      giveWound(c,m); c.garr.push(m); appearMade(tA);")
r("      t.gv.push(spawnUnit('soldier',t.fac,p.x,p.z,'garrison',{post:p,traffic:true,guardOf:t.id,archer:i%3===2})); appearMade(tA);",
  "      { const m=spawnUnit('soldier',t.fac,p.x,p.z,'garrison',{post:p,traffic:true,guardOf:t.id,archer:i%3===2}); giveWound(t,m); t.gv.push(m); } appearMade(tA);")
