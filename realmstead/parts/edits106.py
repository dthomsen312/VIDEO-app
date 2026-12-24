# edits106: the path points at where a good you are short of comes from (the owner, 23 December: "I just want to make sure
# that there's a constant tycoon progression ... they should never feel stumped, like they need an item they can't receive or
# find anywhere in the world"). The Town Square asks for planks, and while planks were short the path pointed at a town's
# notice board, where no plank is to be had; the City Center pointed at your fire whatever it lacked, and nothing pointed past
# it. Now 'A realm of your own' asks for a lumber camp first (its saw bench saws planks by hand, edits103), and a fire's goal
# points at your own source of the first good its cost still lacks (`shortAt`, `SHORT_AT`: the camp's saw bench or a sawmill
# for planks, a kiln for bricks, a forge for steel, iron ore near you or a mine that has iron, the rocks near you or a mine for
# stone, a cave mine for silver and gold; ore and rocks on land already made, `nearKnown`), else at the nearest trading post (`postAt`: the town's market spot, its gate from
# outside the town; every good on the ladder is sold there, edits102), and with everything held at your fire. A Grand Beacon
# goal ends 'Strength', pointing so for its steel. No new words: the pointer is the path's own marker.

r("""const fireGoal=(id,tier,rw)=>""",
  """// (edits106) where a good the path asks for comes from: your own source for it, else the nearest trading post
const postAt=()=>{ const c=nearTown(); if(!c) return null; if(cityOf(player.x,player.z,0)!==c) return gateOf(c); return townSpots(c).find(s=>s.kind==='market')||gateOf(c); };
const myWork=(t,f)=>near(structs,s=>s.type===t&&(s.owner===MY_ID||(!!player.fac&&s.fac===player.fac))&&(!f||f(s)));
const sawAt=()=>{ const s=myWork('lumber'); return s&&s.stations&&s.stations.find(q=>q.kind==='saw')||null; };
// (the land near you as made: asked every 0.4 s for as long as a fire's goal lasts, so no land is made for it on the spot)
const nearKnown=(r,f)=>near(objsNearKnown(player.x,player.z,r),f);
const SHORT_AT={planks:()=>sawAt()||myWork('sawmill'),bricks:()=>myWork('kiln'),steel:()=>myWork('forge'),
  iron:()=>nearKnown(75,o=>o.t===IRON)||myWork('mine',s=>s.ores&&s.ores.iron),stone:()=>nearKnown(75,o=>o.t===ROCK||o.t===BOULDER)||myWork('mine'),
  silver:()=>myWork('cavemine'),gold:()=>myWork('cavemine'),wood:()=>nearKnown(60,o=>isWoody(o.t)&&!o.giant)||myWork('lumber')};
const shortAt=cost=>{ for(const k in cost){ if(k==='coins'||(inv[k]||0)>=cost[k]) continue; const f=SHORT_AT[k], at=(f&&f())||postAt(); if(at) return at; } return homeFire(); };
const fireGoal=(id,tier,rw)=>""")
cut(""" {n:'A realm of your own',when:ownsRealm,g:[
  Object.assign(fireGoal('square',3,[40,120]),""", """  {id:'lumber',""",
  """ {n:'A realm of your own',when:ownsRealm,g:[
  {id:'lumber',ic:'wood',key:'B',t:'Build a lumber camp',ok:()=>hasWork('lumber')||cnt('build_lumber')>0,need:()=>effCost({wood:30,stone:10}),at:homeFire,rw:[20,60]},
  Object.assign(fireGoal('square',3,[40,120]),{at:()=>shortAt(TIERS[3].cost)}),
  {id:'house',ic:'hut',key:'B',t:'Build a house',ok:()=>hasS('hut'),need:()=>effCost({wood:30,stone:10}),at:homeFire,rw:[20,60]},
""")
r("""  {id:'lumber',ic:'wood',key:'B',t:'Build a lumber camp',ok:()=>hasWork('lumber')||cnt('build_lumber')>0,need:()=>effCost({wood:30,stone:10}),at:homeFire,rw:[20,60]},
  {id:'farm',""", """  {id:'farm',""")
r("""  fireGoal('center',4,[80,200]),""", """  Object.assign(fireGoal('center',4,[80,200]),{at:()=>shortAt(TIERS[4].cost)}),""")
r("""  {id:'two',ic:'torch',t:'Hold two fires',n:2,v:()=>facTowers(player.fac).length,rw:[80,180]}]},""",
  """  {id:'two',ic:'torch',t:'Hold two fires',n:2,v:()=>facTowers(player.fac).length,rw:[80,180]},
  Object.assign(fireGoal('beacon',5,[120,300]),{at:()=>shortAt(TIERS[5].cost)})]},""")
