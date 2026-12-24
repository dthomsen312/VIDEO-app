# edits100: silver and gold veins give silver and gold (the owner, 23 December: "they should never feel stumped, like they need an
# item they can't receive or find anywhere in the world"). The walls of the caves show their ore, silver and gold among the iron
# and coal (more and richer the deeper), but striking a silver or gold vein broke it and gave nothing: hand gathering (`gather`)
# knew iron and coal and not them, so the item was left empty. Now a silver vein gives silver and a gold vein gold, a pickaxe
# needed as for iron, a stone with each blow as iron gives; the iron pickaxe doubles them as it doubles all ore; the bits flying
# to your hands are their colour.

r("""  else if(o.t===COAL){ if(tool!=='pickaxe'){ floatText('Coal needs a pickaxe'); return; } item='coal'; n=2; sk='mining'; }""",
  """  else if(o.t===COAL){ if(tool!=='pickaxe'){ floatText('Coal needs a pickaxe'); return; } item='coal'; n=2; sk='mining'; }
  else if(o.t===SILVERV||o.t===GOLDV){ const g=o.t===GOLDV?'gold':'silver'; if(tool!=='pickaxe'){ floatText((g==='gold'?'Gold':'Silver')+' needs a pickaxe'); return; } item=g; n=1; sk='mining'; give('stone',1); }""")
r("""  if(tool==='pickaxe'&&(inv.pickaxe||0)>=2&&(o.t===ROCK||o.t===BOULDER||o.t===IRON||o.t===COAL||o.t===ICE)) n*=2;""",
  """  if(tool==='pickaxe'&&(inv.pickaxe||0)>=2&&(o.t===ROCK||o.t===BOULDER||o.t===IRON||o.t===COAL||o.t===ICE||o.t===SILVERV||o.t===GOLDV)) n*=2;""")
r("""mushrooms:'#c9a27a',ice:'#d9f0f7'}[item]||'#c9b79a'""",
  """mushrooms:'#c9a27a',ice:'#d9f0f7',silver:'#c9ced6',gold:'#e2b33a'}[item]||'#c9b79a'""")
