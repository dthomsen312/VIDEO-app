# edits103: a saw bench at your own lumber camp (the owner, 23 December: "I don't know how somebody's able to upgrade their
# hearth if they need planks that they can't get. On their land ... somebody can make planks without using a windmill. You
# should be able to make planks if you build a lumber yard"). The Town Square asks for 15 planks, and a realm made planks only
# at a sawmill: on a river (most first fires have none), after Carpentry, which a school's scholars learn, who are villagers,
# who come only from houses, which need the Town Square. A lumber camp's shed has a saw table: it is a station now (`saw`),
# and at a camp of your own (yours, or your realm's) you saw planks there by hand, 2 wood a plank, one with E or up to ten
# with G, each counted as got (`give`), so the cards made of planks open. Another realm's saw is theirs. Nothing saved or
# sent: the camp's stations come with its mesh, and the planks are your own goods.

r("""    b.put(CGEO.cyl,0.2,0.95,-1.4,2,0.22,0.22,0,'#7a5a3a'); b.P[b.P.length-1].m.multiply(M4().makeRotationZ(Math.PI/2));
    bbLogs(b,-1.5,2.2,10,Math.PI/2);""",
  """    b.put(CGEO.cyl,0.2,0.95,-1.4,2,0.22,0.22,0,'#7a5a3a'); b.P[b.P.length-1].m.multiply(M4().makeRotationZ(Math.PI/2));
    b.station('saw',0,-0.6); b.col(0,-1.4,1.3,0.3);
    bbLogs(b,-1.5,2.2,10,Math.PI/2);""")

r("""const STATION_NAME={bench:'workbench',anvil:'anvil',furnace:'furnace',hearth:'hearth',bed:'bed'};""",
  """const STATION_NAME={bench:'workbench',anvil:'anvil',furnace:'furnace',hearth:'hearth',bed:'bed',saw:'saw bench'};""")
r("""const PLATE_OF={anvil:['Anvil','iron pickaxe · iron sword'],""", """const PLATE_OF={saw:['Saw bench','planks'],anvil:['Anvil','iron pickaxe · iron sword'],""")

# the camp whose saw a station is, and sawing at it: up to n planks, 2 wood each
r("""function getActions(){
  const acts=[]; if(!player.alive) return acts;""",
  """function sawCamp(st){ return structs.find(s=>s.type==='lumber'&&s.stations&&s.stations.includes(st))||null; }
function sawPlanks(n){
  n=Math.min(n,Math.floor((inv.wood||0)/2)); if(n<1) return;
  inv.wood-=2*n; give('planks',n); addXp('wood',n); sfx('chop'); burst(player.x,player.y+1,player.z,'#c9a06a',4+2*Math.min(n,5));
  floatText('🪚 +'+n+(n>1?' planks':' plank'));
}
// the saw's lines, on the keys still free when the rest near by have taken theirs (a fire, a horse, a fuel store, a barracks)
function sawActs(acts,stn){
  const camp=sawCamp(stn), mine=!!camp&&(camp.owner===MY_ID||(!!player.fac&&camp.fac===player.fac)), n=Math.floor((inv.wood||0)/2), m=Math.max(2,Math.min(10,n));
  if(!mine){ const F=camp&&facById[camp.fac]; acts.push({key:'',label:'🪚 '+(F?F.name+'’s':'Their')+' saw bench',ok:false}); return; }
  const free=()=>['E','G','X','U','Y'].find(k=>!acts.some(a=>a.key===k));
  let k=free(); if(!k) return; acts.push({key:k,label:'🪚 Saw a plank · 2 wood',ok:n>=1,run:()=>sawPlanks(1)});
  k=free(); if(k) acts.push({key:k,label:'🪚 Saw '+m+' planks · '+2*m+' wood',ok:n>=2,run:()=>sawPlanks(10)});
}
function getActions(){
  const acts=[]; if(!player.alive) return acts; let sawSt=null;""")
r("""  else if(stn&&stn.kind==='bed') acts.push({key:'E',label:nightAmount()>0.5?""",
  """  else if(stn&&stn.kind==='saw') sawSt=stn;
  else if(stn&&stn.kind==='bed') acts.push({key:'E',label:nightAmount()>0.5?""")

# (found by review) the saw's lines came in the station chain, before a fire's, a horse's and a fuel store's, and took E and G:
# by a camp beside your fire E sawed a plank where it should have added fuel. They come after those now, on the keys left free.
r("""  // honest work for pay at a farm, mine or mill that isn't yours
""", """  if(sawSt) sawActs(acts,sawSt);
  // honest work for pay at a farm, mine or mill that isn't yours
""")
