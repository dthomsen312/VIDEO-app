# edits127: armies that fight out of sight fight fairly, and their archers fall with them (#87, the critic's war survey)
# In the half-second step that reckons a field battle no one sees, the army first in the list lost men by its foe's
# full numbers, then the foe lost men by the first army's numbers already cut: of two equal armies the one raised second
# always won, the first breaking a step before. And an army's archers never fell (not in the field, at a siege, or when
# one was cut down in sight), so a beaten army's archers outnumbered its men and its blows grew harder as it died. Now
# every army in a battle is reckoned from the numbers both sides had as the step began, then each takes its losses and,
# broken, runs for home; an army losing men loses archers in proportion (`armyLose`), and an archer cut down in sight is
# one archer fewer.

r("function armyTick(dt){\n",
  """// (edits127) an army loses k men: its archers fall with it, in proportion
function armyLose(a,k){ const n0=a.n; a.n=Math.max(0,a.n-k); if(a.arch>0) a.arch=n0>0?Math.min(a.arch,a.arch*a.n/n0):0; }
function armyTick(dt){
""")
r("  // two hostile armies that meet fight it out in the field\n  for(const a of armies){\n",
  "  // two hostile armies that meet fight it out in the field (edits127: every battle reckoned before any takes its losses)\n  const fought=[];\n  for(const a of armies){\n")
r("""      // seen by no one: numbers, archers and spirit decide it
      if(!a.vis.length&&!foe.vis.length){ const pw=foe.n*(1+(foe.arch||0)/Math.max(1,foe.n)*0.3)*(0.7+Math.random()*0.6); a.n=Math.max(0,a.n-pw*0.05*dt); }
      // a broken army runs for home
      const routed=a.vis.length>=4?a.vis.filter(m=>m.rout).length/a.vis.length:0;
      if(routed>0.6||a.n<a.n0*0.4){ armyHome(a); if(player.fac&&atWar(a.fac,player.fac)&&nearestHuman(a.x,a.z).d<300) courtVictory(); if(nearestHuman(a.x,a.z).d<300) note('🏳 The army of '+facById[a.fac].name+' breaks and flees!',facById[foe.fac].color,true); }
    }
  }
""", """      // seen by no one: numbers, archers and spirit decide it (from the numbers both had as the step began)
      a._loss=0; if(!a.vis.length&&!foe.vis.length){ const pw=foe.n*(1+(foe.arch||0)/Math.max(1,foe.n)*0.3)*(0.7+Math.random()*0.6); a._loss=pw*0.05*dt; }
      fought.push([a,foe]);
    }
  }
  // (edits127) then each takes its losses; a broken army runs for home
  for(const [a,foe] of fought){
    if(a._loss) armyLose(a,a._loss);
    const routed=a.vis.length>=4?a.vis.filter(m=>m.rout).length/a.vis.length:0;
    if(routed>0.6||a.n<a.n0*0.4){ armyHome(a); if(player.fac&&atWar(a.fac,player.fac)&&nearestHuman(a.x,a.z).d<300) courtVictory(); if(nearestHuman(a.x,a.z).d<300) note('🏳 The army of '+facById[a.fac].name+' breaks and flees!',facById[foe.fac].color,true); }
  }
""")
# an archer cut down in sight: one archer fewer
r("  if(m.army&&!m.army.gone) m.army.n=Math.max(0,m.army.n-1);\n",
  "  if(m.army&&!m.army.gone){ const a=m.army; a.n=Math.max(0,a.n-1); if(m.archer) a.arch=Math.max(0,(a.arch||0)-1); else if(a.arch>a.n) a.arch=a.n; }   // (edits127) an archer cut down is one archer fewer\n")
# at a siege reckoned out of sight, and the guards it leaves at a fire it takes
r("      a.n=Math.max(0,a.n-Math.ceil(Math.max(1,def)*0.05*walls*rnd));",
  "      armyLose(a,Math.ceil(Math.max(1,def)*0.05*walls*rnd));   // (edits127) its archers fall with it")
r("captureTower(T,a.fac); T.guard=Math.min(Math.floor(a.n*0.4),guardsFor(T)); a.n-=T.guard; a.state='home';",
  "captureTower(T,a.fac); T.guard=Math.min(Math.floor(a.n*0.4),guardsFor(T)); armyLose(a,T.guard); a.state='home';")
# an army sent with no archers has none (it was given a quarter of its men as archers), and the archers of your army
# come home to your host as archers (they came back as men of the foot)
r("arch:arch||Math.floor(n*0.25),",
  "arch:arch==null?Math.floor(n*0.25):Math.max(0,Math.min(arch,n)),")
r("const P=troopsOf(a.fac); P.army=(P.army||0)+Math.floor(a.n); noteFac(a.fac,'Your army is home: '",
  "const P=troopsOf(a.fac), k=Math.floor(a.n); P.army=(P.army||0)+k; P.archers=(P.archers||0)+Math.min(k,Math.floor(a.arch||0)); noteFac(a.fac,'Your army is home: '")
