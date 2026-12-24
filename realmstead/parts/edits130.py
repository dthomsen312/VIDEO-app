# edits130: your army on the march is saved home in your host; a friend's archers too; a world begun or loaded anew keeps
# none of the last one's armies (#87, the critic's survey A12)
# Armies are not saved: a save folds each AI realm's marching armies back into its garrison and a friend's into their host
# (`tp`), so on load they are home. But your own, in a world of your own, were left out: the men you sent were gone from
# your host (`colony`) and lost with the save, which is made every so often and on leaving the page. A friend's archers
# went back as men but not as archers (since edits127 an army's archers come home as archers). And no world begun or
# loaded anew cleared the armies of the one before: they walked on in the new world, aimed at the old one's fires.
r("    colony, skills, disc:discSave(),",
  "    colony:colonySave(), skills, disc:discSave(),")
r("archers:f.tp.archers||0}:undefined",
  "archers:(f.tp.archers||0)+armies.filter(a=>a.fac===f.id&&!a.gone).reduce((s,a)=>s+Math.min(Math.floor(a.n),Math.floor(a.arch||0)),0)}:undefined")
r("function saveGame(id){",
  """// (edits130) your armies on the march saved as home in your host, as an AI realm's are in its garrison, with their archers
function colonySave(){
  if(!colony||net.active||!player||!player.fac) return colony;
  const mine=armies.filter(a=>!a.gone&&a.fac===player.fac); if(!mine.length) return colony;
  const k=mine.reduce((s,a)=>s+Math.floor(a.n),0), ka=mine.reduce((s,a)=>s+Math.min(Math.floor(a.n),Math.floor(a.arch||0)),0);
  return Object.assign({},colony,{army:(colony.army||0)+k,archers:(colony.archers||0)+ka});
}
function saveGame(id){""")
r("function baseReset(seed){ WAR.known=null; WAR.near=false;",
  "function baseReset(seed){ WAR.known=null; WAR.near=false;\n  for(const a of armies) armyHide(a); armies=[];   // (edits130) none of the last world's armies")
