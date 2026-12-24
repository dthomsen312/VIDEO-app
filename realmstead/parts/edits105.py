# edits105: a sawmill and a forge away from a river, at half speed (the owner, 23 December: "they should never feel stumped,
# like they need an item they can't receive or find anywhere in the world"; "somebody can make planks without using a
# windmill"). Both needed flowing river water beside them, and most first fires have none: no worker of such a realm ever made
# planks or steel. Now they stand anywhere on your land (`dry` in WORK): away from a river they have no wheel (a trestle with a
# log and a two-man saw beside the sawmill, a bellows by the forge's hearth) and work at half speed (a sawmill 1 plank for 2
# wood a worker, a forge half a steel for an iron and a coal); beside one the wheel turns them at the river's speed as before
# (1.2 to 3.6 planks for 2 wood). The water mill still needs its river. A building's current is known as it is built now
# (`buildFor` hands it to `addStruct`, whose mesh is made at once; it was set just after), and it was already saved and sent.
# The realms' own mills stand by rivers as before (`aiSite`).

r("""{id:'sawmill',name:'Sawmill',cost:{wood:40,stone:20,iron:5},slots:1,tech:'carpentry',water:true,desc:'A river turns the saw: wood becomes planks. Place it beside flowing water.'},""",
  """{id:'sawmill',name:'Sawmill',cost:{wood:40,stone:20,iron:5},slots:1,tech:'carpentry',water:true,dry:true,desc:'Saws wood into planks. Beside a river, a wheel saws faster.'},""")
r("""{id:'forge',name:'Trip-hammer Forge',cost:{stone:50,bricks:20,iron:15},slots:1,tech:'smelting',water:true,desc:'A water-driven hammer turns iron and coal into steel.'},""",
  """{id:'forge',name:'Trip-hammer Forge',cost:{stone:50,bricks:20,iron:15},slots:1,tech:'smelting',water:true,dry:true,desc:'Hammers iron and coal into steel. Beside a river, a wheel hammers faster.'},""")
r("""    else if(b.water&&!wn){ok=false;why='Needs flowing river water beside it';}""",
  """    else if(b.water&&!wn&&!b.dry){ok=false;why='Needs flowing river water beside it';}""")
r("""    const o={owner,fac,face:+d.face||0,workers:[]};
    if(id==='mine'){""",
  """    const o={owner,fac,face:+d.face||0,workers:[],current:+d.current||undefined};
    if(id==='mine'){""")
r("""  const cf=s.current?clamp(s.current/2,0.6,1.8):1;""",
  """  const cf=s.current?clamp(s.current/2,0.6,1.8):(s.type==='sawmill'||s.type==='forge')?0.5:1;""")
# the meshes: the wheel only beside a river; away from one a trestle and saw, a bellows
r("""    s.wheel=waterWheel(g,2.9,1.6); s.inner={hx:3,hz:2.2};""",
  """    if(s.current) s.wheel=waterWheel(g,2.9,1.6);
    else { for(const tz of [-0.9,0.9]){ b.put(B,3.75,0.8,tz,0.72,0.1,0.12,0,'#6b4f37'); for(const tx of [-0.28,0.28]) b.put(B,3.75+tx,0.38,tz,0.08,0.76,0.08,0,'#5a4434'); }
      b.put(CGEO.cyl,3.75,1.07,0,0.22,0.22,2.6,0,'#8a6440'); b.P[b.P.length-1].m.multiply(M4().makeRotationX(Math.PI/2));
      b.put(B,3.75,1.5,0.35,0.02,0.82,0.2,0,'#c9cdd3'); b.put(B,3.75,1.94,0.35,0.06,0.05,0.42,0,'#6b4f37'); b.col(3.75,0,0.4,1.4); }
    s.inner={hx:3,hz:2.2};""")
r("""    s.wheel=waterWheel(g,2.8,1.8); s.inner={hx:2.8,hz:2.3};""",
  """    if(s.current) s.wheel=waterWheel(g,2.8,1.8);
    else { b.put(B,-0.45,0.3,-1.6,0.36,0.6,0.5,0,'#5a4434'); b.put(B,-0.45,0.63,-1.6,0.5,0.05,0.9,0,'#6b4f37'); b.put(B,-0.45,0.76,-1.6,0.44,0.2,0.8,0,'#5a4030');
      b.put(B,-0.45,0.89,-1.6,0.5,0.05,0.9,0,'#6b4f37'); b.put(B,-0.45,0.92,-1.0,0.08,0.05,0.4,0,'#5a4434'); b.put(B,-0.76,0.74,-1.6,0.22,0.08,0.08,0,'#3a3a40'); b.col(-0.45,-1.6,0.28,0.48); }
    s.inner={hx:2.8,hz:2.3};""")
