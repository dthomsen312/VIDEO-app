# edits50: signposts made again without a stall (the owner, 20 December: "It's literally unplayable because it's so choppy
# and so laggy"). Whenever the roads changed (every 20 s in a new world's first minutes, and when a realm lays a road later)
# every signpost was taken down and made again in one frame: 28 ms on seed 4242. Now signpostTick makes them a slice at a
# time (signJob: the roads gridded 40 at a time, then the posts and boards of a junction a slice, 2 ms a frame) into a new
# group, put in place of the old one once whole (signSwap). buildSignposts still makes them all at once, as before.
a=s.index("function buildSignposts(){"); b=s.index("const signPostGeo=")
F=s[a:b]; n0=len(F)
def fr(x,y):
    global F
    assert F.count(x)==1, x[:80]
    F=F.replace(x,y)
fr("""function buildSignposts(){
  if(signGroup){ scene.remove(signGroup); signGroup.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material&&o.material!==signPostMat) o.material.dispose(); }); signGroup=null; }
  signFor=roads.length; if(!CITIES.length) return;
""", """function buildSignposts(){ signJob=null; const g=signGen(); while(!g.next().done); }
function signSwap(grp,boards,posts){
  if(signGroup){ scene.remove(signGroup); signGroup.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material&&o.material!==signPostMat) o.material.dispose(); }); signGroup=null; }
  if(grp){ signGroup=grp; scene.add(grp); grp.userData.n=boards; grp.userData.posts=posts; }
}
function* signGen(){
  signFor=roads.length; if(!CITIES.length){ signSwap(null,0,0); return; }
""")
fr("""  RD.forEach((r,ri)=>r.pts.forEach((p,k)=>{ const kk=key(p[0],p[1]); let L=G.get(kk); if(!L){ L=[]; G.set(kk,L); } L.push([ri,k]); }));""",
   """  for(let ri=0;ri<RD.length;ri++){ RD[ri].pts.forEach((p,k)=>{ const kk=key(p[0],p[1]); let L=G.get(kk); if(!L){ L=[]; G.set(kk,L); } L.push([ri,k]); }); if(ri%40===39) yield; }""")
fr("""    spots.push({x:E[0],z:E[1],N}); } });
""", """    spots.push({x:E[0],z:E[1],N}); } });
  yield;
""")
fr("""  signGroup=new THREE.Group(); let boards=0;""", """  const grp=new THREE.Group(); let boards=0;""")
fr("""signGroup.add(post);""", """grp.add(post);""")
fr("""signGroup.add(m);""", """grp.add(m);""")
fr("""      boards++; });
  }
  scene.add(signGroup); signGroup.userData.n=boards; signGroup.userData.posts=spots.length;
}""", """      boards++; });
    yield;
  }
  signSwap(grp,boards,spots.length);
}""")
assert 'signGroup.add' not in F
s=s[:a]+F+s[b:]
r("""let signWait=0;
function signpostTick(dt){ signTimer-=dt; signWait+=dt; if(signTimer>0) return; signTimer=3; if(roads.length!==signFor&&(!roadQueue.length||signWait>20)){ signWait=0; buildSignposts(); } }""",
  """let signWait=0, signJob=null;
function signpostTick(dt){ if(signJob){ const t0=performance.now(); for(;;){ if(signJob.next().done){ signJob=null; break; } if(performance.now()-t0>2) break; } return; } signTimer-=dt; signWait+=dt; if(signTimer>0) return; signTimer=3; if(roads.length!==signFor&&(!roadQueue.length||signWait>20)){ signWait=0; signJob=signGen(); } }""")
r("""window.realmstead={""", """window.realmstead={get signJob(){ return signJob; },signGen,""")
# a world put away drops a half-made set of signposts with the rest
r("if(signGroup){ scene.remove(signGroup); signGroup=null; } signFor=-1;", "if(signGroup){ scene.remove(signGroup); signGroup=null; } signFor=-1; signJob=null;")
