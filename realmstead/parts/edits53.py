# edits53: a new day without a freeze (the owner, 20 December: "It's literally unplayable because it's so choppy and so
# laggy ... It needs to play smooth as possible"). Once a game day (every 10 minutes of play) the realms grow, and the
# frame the day turned on took 223 to 721 ms on seed 4242 (the frame study of that day, tests/play/daily.test.mjs):
# - a second city growing finished the first one's layout at once (growCity: growStep(1e9), 136-428 ms). In play a city
#   to grow while another is being laid out now waits its turn (growQ) and starts when that one is done;
# - a great city's keep was built again at once each time its capital rose a tier and again when its city was laid
#   out (buildTowerMesh: the castle's parts merged into one mesh, 30-120 ms). In play it is made over a few frames
#   (towerSoon, towerPrep: the castle's parts, then merged 3 ms a frame, mergeGen) and put up whole, the old keep
#   standing meanwhile; small towers, and everything behind the loading card, are built at once as before;
# - an envoy's road between two capitals was searched for whole (dipNote: astar, up to 152 ms). In play it is searched
#   for 2 ms a frame (envoyJobs) and the envoy sets out when it is found;
# - the grown city's mesh came in slices of up to 115 ms (cityMeshGen gave the frame back only after a house or a mesh):
#   it gives it back after each stall, parcel, lamp or tree, after the walls and while sorting the parts.

# a city to grow while another is being laid out waits its turn
r("""function growCity(c){ if(growJob) growStep(1e9); c.capNow=true;""",
  """function growCity(c){ if(growJob){ if(running&&GEN>=9&&CITIES.includes(c)){ if(!growQ.includes(c)) growQ.push(c); return; } growStep(1e9); } c.capNow=true;""")
r("""G.span=Math.round(performance.now()-J.t0);
}""", """G.span=Math.round(performance.now()-J.t0);
  while(!growJob&&growQ.length){ const q=growQ.shift(); if(CITIES.includes(q)) growCity(q); }
}""")
r("""let growJob=null;
function growStep(budget){""", """let growJob=null, growQ=[];
function growStep(budget){""")
r("""CITIES=[]; cityGrid=new Map(); growJob=null;""",
  """CITIES=[]; cityGrid=new Map(); growJob=null; growQ=[]; towerJobs.clear(); CASTLE_PRE.clear(); envoyJobs=[];""")

# the castle's parts merged a slice at a time: merge() with the frame given back every 3 ms
i=s.index('function merge(parts){'); j=s.index('\n}\n',i)+3
g=s[i:j].replace('function merge(parts){','function* mergeGen(parts){ let tY=performance.now();',1)
assert g.count('    if(p.hid) anyHid=true;\n')==1
g=g.replace('    if(p.hid) anyHid=true;\n','    if(p.hid) anyHid=true;\n    if(performance.now()-tY>3){ yield; tY=performance.now(); }\n',1)
s=s[:j]+g+s[j:]

# a great city's keep made over a few frames in play, put up whole
r("""function buildTowerMesh(t){
""", """// (edits53) in play a great city's keep is made over a few frames and put up whole (the old one stands meanwhile)
const towerJobs=new Map(), CASTLE_PRE=new Map();
const castleKey=(t,co)=>co.H+'|'+(t.fac?facById[t.fac].color:'#4a4744')+'|'+t.tier+'|'+co.style;
function towerSoon(t){ if(!running||!(t.city&&t.city.castle&&t.tier>=4)){ buildTowerMesh(t); return; } towerJobs.set(t,towerPrep(t)); }
function* towerPrep(t){
  if(!towers.includes(t)) return; if(!(t.city&&t.city.castle&&t.tier>=4)){ buildTowerMesh(t); return; }
  const co=castleOf(t.city,t), cp=castleParts(co.H,t.fac?facById[t.fac].color:'#4a4744',t.tier,co.style); yield;
  const geo=yield* mergeGen(cp.parts); if(!towers.includes(t)){ geo.dispose(); return; }
  const old=CASTLE_PRE.get(t); if(old) old.geo.dispose(); CASTLE_PRE.set(t,{key:castleKey(t,co),cp,geo}); buildTowerMesh(t);
}
function towerJobsTick(){ for(const [t,G] of towerJobs){ const t0=performance.now(); for(;;){ if(G.next().done){ if(towerJobs.get(t)===G) towerJobs.delete(t); break; } if(performance.now()-t0>3) break; } break; } }
function buildTowerMesh(t){ towerJobs.delete(t); t.builtTier=t.tier;
""")
r("""const co=castleOf(t.city,t), cp=castleParts(co.H,t.fac?facById[t.fac].color:'#4a4744',t.tier,co.style);
    const cm=new THREE.Mesh(merge(cp.parts),vcMat);""",
  """const co=castleOf(t.city,t), pre=CASTLE_PRE.get(t), hit=!!pre&&pre.key===castleKey(t,co), cp=hit?pre.cp:castleParts(co.H,t.fac?facById[t.fac].color:'#4a4744',t.tier,co.style); if(pre){ CASTLE_PRE.delete(t); if(!hit) pre.geo.dispose(); }
    const cm=new THREE.Mesh(hit?pre.geo:merge(cp.parts),vcMat);""")
r("""clearArea(t.x,t.z,TOWER_CLEAR[tier]);
  buildTowerMesh(t); updateClaim(t,true);""", """clearArea(t.x,t.z,TOWER_CLEAR[tier]);
  towerSoon(t); updateClaim(t,true);""")
r("""else buildCityMesh(c); if(c.t) buildTowerMesh(c.t); wallsFor=-1;""", """else buildCityMesh(c); if(c.t) towerSoon(c.t); wallsFor=-1;""")
r("""else buildCityMesh(c); lap("mesh"); if(c.t) buildTowerMesh(c.t); lap("tower");""", """else buildCityMesh(c); lap("mesh"); if(c.t) towerSoon(c.t); lap("tower");""")

# an envoy's road searched for 2 ms a frame in play
r("""  const route=astar(from.x,from.z,to.x,to.z,'caravan',20000)||[[from.x,from.z],[to.x,to.z]];
  const v=spawnUnit('villager',a.id,from.x+2,from.z+2,'traveler',{route,idx:0,traffic:true,trafficLead:true,lane:0}); v.envoy=true; v.name='Envoy of '+a.name;
  escortFor(v,0);
}""", """  const go=route=>{ route=route||[[from.x,from.z],[to.x,to.z]];
    const v=spawnUnit('villager',a.id,from.x+2,from.z+2,'traveler',{route,idx:0,traffic:true,trafficLead:true,lane:0}); v.envoy=true; v.name='Envoy of '+a.name;
    escortFor(v,0); };
  if(!running){ go(astar(from.x,from.z,to.x,to.z,'caravan',20000)); return; }
  envoyJobs.push({G:astarGen(from.x,from.z,to.x,to.z,'caravan',20000,undefined,new Map()),go});
}
let envoyJobs=[];
function envoyTick(){ const J=envoyJobs[0]; if(!J) return; const t0=performance.now();
  for(;;){ const r=J.G.next(); if(r.done){ envoyJobs.shift(); J.go(r.value); return; } if(performance.now()-t0>2) return; } }""")
r("""growStep(6); rtMark('grow');""", """growStep(6); towerJobsTick(); envoyTick(); rtMark('grow');""")

# the grown city's mesh: the frame given back after each stall, parcel, lamp or tree, the walls, and while sorting
r("""for(const s of c.stalls){ tile=tileOf(s.x,s.z); s.fc=fc; s.kind=STALL_KINDS[c.stalls.indexOf(s)%8]; stallParts(s,at(s.x,s.y,s.z,s.ry),put); }""",
  """for(const s of c.stalls){ tile=tileOf(s.x,s.z); s.fc=fc; s.kind=STALL_KINDS[c.stalls.indexOf(s)%8]; stallParts(s,at(s.x,s.y,s.z,s.ry),put); if(pause()){ yield; t0=performance.now(); } }""")
r("""outskirtParts(o,at(o.x,groundAt(o.x,o.z),o.z,o.ry),put,fc); if(OUTSK_LOW.has(o.t)) for(let q=n1;q<P.length;q++) P[q].det=2; }""",
  """outskirtParts(o,at(o.x,groundAt(o.x,o.z),o.z,o.ry),put,fc); if(OUTSK_LOW.has(o.t)) for(let q=n1;q<P.length;q++) P[q].det=2; if(pause()){ yield; t0=performance.now(); } }""")
r("""put(B,CGEO.cone,0,4.1*s,0,0.8,0.65*s,1.2*s,0.65*s,leaf); } }
  const n0=P.length; tile=-1; wallParts(c,put,fc,at);""", """put(B,CGEO.cone,0,4.1*s,0,0.8,0.65*s,1.2*s,0.65*s,leaf); } if(pause()){ yield; t0=performance.now(); } }
  const n0=P.length; tile=-1; wallParts(c,put,fc,at); if(pause()){ yield; t0=performance.now(); }""")
r("""const groups=new Map(); for(const p of P){ let key;""", """const groups=new Map(); let gq=0; for(const p of P){ if((++gq&511)===0&&pause()){ yield; t0=performance.now(); } let key;""")

r("""window.realmstead={""", """window.realmstead={get growQ(){ return growQ; },get growJob(){ return growJob; },get towerJobs(){ return towerJobs; },""")
