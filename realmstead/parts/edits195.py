# The stands of a town's square and its market stalls (#175): the notice board, the trading post, the bank and the town's stable as built
# things of oak, stone, iron and cloth with real goods on them, that hold whoever walks into them; market stalls under a cloth that sags.
q_=rd('square.js'); i_=q_.index('// a market stall: oak posts on stone')
cut("function buildTownProps(c){","// ================= travel: inns on the roads, stables, coaches, boats =================",q_[:i_])
cut("function stallParts(s,B,put){","// ================= a town's walls (edits158) =================",q_[i_:])
# held again when a town has been laid out anew as it grew (its bumps are made new then)
r("  for(const c of CITIES) if(!c.townMesh&&Math.abs(c.x-player.x)+Math.abs(c.z-player.z)<c.R+260) buildTownProps(c);",
  "  for(const c of CITIES) if((!c.townMesh||c._sqh!==c.cols)&&Math.abs(c.x-player.x)+Math.abs(c.z-player.z)<c.R+260) buildTownProps(c);")
# what lies on them is drawn with the shops' goods
r("    for(const s of g.stalls) if(s.kind) see(s,s.x,s.y+1.4,s.z,stallSet);",
  "    for(const s of g.stalls) if(s.kind) see(s,s.x,s.y+1.4,s.z,stallSet); if(g.townMesh) for(const s of townSpots(g)) if(s.kind!=='board'&&s.kind!=='guild') see(s,s.x,s.y+1.2,s.z,squareSet);")
# what one looks at
r("aimB(s.x,s.z,s.y+0.1,s.y+2.5,1.36,0.22,s.face)","aimB(s.x,s.z,s.y+0.1,s.y+2.6,1.36,0.3,s.face)")
r("aimB(s.x,s.z,s.y+0.1,s.y+2.4,1.2,0.6,s.face)","aimB(s.x,s.z,s.y+0.05,s.y+1.7,1.24,0.62,s.face)")
r("aimB(s.x,s.z,s.y+0.1,s.y+3.0,1.42,0.72,s.face)","aimB(s.x,s.z,s.y+0.1,s.y+3.0,1.4,0.72,s.face)")
# the ways of whoever walks through a town go round the stands (squareHold: `at`, and the points between two of a town's)
r("  const path=[]; if(dist[b]<Infinity) for(let v=b;v>=0;v=prev[v]) path.push(N[v]);",
  "  const path=[]; if(dist[b]<Infinity) for(let v=b;v>=0;v=prev[v]){ path.push(N[v].at||N[v]); if(prev[v]>=0){ const e=N[v].adj.find(q=>q[0]===prev[v]); if(e&&e[2]) path.push(...e[2]); } }")
r("function strollPoint(c){\n  const r=Math.random(), sp=shopStroll(c)||stroll27(c); if(sp) return sp;","function strollPick(c){\n  const r=Math.random(), sp=shopStroll(c)||stroll27(c); if(sp) return sp;")
r("  const n=c.nodes[(Math.random()*c.nodes.length)|0]; return {x:n.x,z:n.z};","  const n0=c.nodes[(Math.random()*c.nodes.length)|0], n=n0.at||n0; return {x:n.x,z:n.z};")
# their shapes, behind the loading card
r("furnWarm(true); bedsWarm();","furnWarm(true); bedsWarm(); squareWarm();")
# what lies on the stands can be taken like what lies on a stall, and is gone until morning
r("q=make===boardSet?'b':make===stallSet?'s':''; return q?","q=make===boardSet?'b':make===stallSet||make===squareSet?'s':''; return q?")
r("function stkLift(stn,acts){","""// (a stand on the square: the spot it stands on)
const stkStand=stn=>{ const s=stn.city&&['market','bank','coach'].includes(stn.kind)&&townSpots(stn.city).find(s=>s.kind===stn.kind&&Math.abs(s.x-stn.x)+Math.abs(s.z-stn.z)<1); return s?[s,'s',squareSet]:null; };
function stkLift(stn,acts){""")
r("  if(AIM.near) return; const A=stkCounter(stn); if(!A||stkShop(A[0])) return;","  if(AIM.near) return; const A=stkCounter(stn)||stkStand(stn); if(!A||stkShop(A[0])) return;")
r("{key:'',more:1,label:PLACES[T.tab].n+' · '+T.v,ok:true,of:stn,run}); }   // (edits181)","{key:'',more:1,label:PLACES[T.tab].n+' · '+T.v,ok:true,of:stn,run}); stkLift(stn,acts); }   // (edits181)")

# no stand on a bench of the square; its name over its roof, not before its cloth
r("if(ok) best={kind,x,z,y,face:Math.atan2(a0.x-x,a0.z-z)}; }","if(ok&&!spotBench(c,kind,x,z,Math.atan2(a0.x-x,a0.z-z))) best={kind,x,z,y,face:Math.atan2(a0.x-x,a0.z-z)}; }")
r("y:(s.y||0)+(town?2.6:s.kind==='furnace'","y:(s.y||0)+(town?SQPLATE[s.kind]:s.kind==='furnace'")
