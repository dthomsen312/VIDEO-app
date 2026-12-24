# edits134: a city's shown garrison, or a fire's shown guards, thins when its realm has fewer men (#87, the critic's survey
# A7). The garrison stands at its posts only while someone is near (garrisonTick), as many as the realm keeps there, and
# it only ever added men: a realm that sent half its garrison to war (planArmies, a great host's levy), or whose men went
# hungry and deserted, still showed every man it had before to whoever watched, and they fought as if it had them. Now the
# men it no longer has leave, one a tick: one who is not fighting and is out of everyone's reach (45 m), farthest first.
r("function dropGarrison(c){", """// (edits134) more shown than the realm now keeps there: one who is not fighting and is out of everyone's reach leaves
function thinShown(L,want){
  if(!L||L.length<=want) return; let best=null, bd=45;
  for(const m of L){ if(m.dead||m.enemy) continue; const d=nearestHuman(m.x,m.z).d; if(d>bd){ bd=d; best=m; } }
  if(best){ L.splice(L.indexOf(best),1); best.dead=true; if(best.rig) scene.remove(best.rig.g); }
}
function dropGarrison(c){""")
r("    const want=Math.min(Math.ceil(F.garrison||0),c.K.wallH?22:12);\n    if(c.garr.length>=want) continue;",
  "    const want=Math.min(Math.ceil(F.garrison||0),c.K.wallH?22:12);\n    thinShown(c.garr,want);   // (edits134)\n    if(c.garr.length>=want) continue;")
r("    const want=Math.min(Math.ceil(t.guard),8);\n    const gs=gates.filter(g=>g.tower===t&&!g.road).slice(0,2);",
  "    const want=Math.min(Math.ceil(t.guard),8);\n    thinShown(t.gv,want);   // (edits134)\n    const gs=gates.filter(g=>g.tower===t&&!g.road).slice(0,2);")
