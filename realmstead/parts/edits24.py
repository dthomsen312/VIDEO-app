# edits24.py — lamps (the owner, 19 December: "find better assets for a lot of these things, like the lamps. A lot of
# the builds that you make feel very blockish"). Looks only.
# A town's street lamp was a square post with a bare box of light hung under two plates. It is a lamp now: a stepped
# stone foot, an iron post tapering up (eight-sided), collared at its foot and below its top, a knob on top; a bracket
# (an arm with a brace under it) and a hook; a lantern with a pyramid roof, a band, its glass framed at the corners, a
# tray and a drip under it. The light is the glass, as before (always drawn, glowing from dusk).
r("const CGEO={fbox:FBOX,box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,18),",
  "const CGEO={cyl8:new THREE.CylinderGeometry(1,1,1,8),post8:new THREE.CylinderGeometry(0.72,1,1,8),fbox:FBOX,box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,18),")
r("""    if(d.k==='lamp'){ put(B,CGEO.box,0,0.15,0,0,0.36,0.3,0.36,'#5a5650'); put(B,CGEO.box,0,1.6,0,0,0.14,3.2,0.14,'#3a3630'); put(B,CGEO.box,0.3,3.1,0,0,0.6,0.08,0.08,'#3a3630');
      put(B,CGEO.box,0.55,2.82,0,0,0.34,0.06,0.34,'#3a3630'); put(B,CGEO.box,0.55,3.0,0,0,0.42,0.08,0.42,'#3a3630'); glow.push({g:CGEO.box,m:M4().multiplyMatrices(B,TRS(0.55,2.62,0,0,0.24,0.36,0.24)),c:'#fff6d8'}); }""",
  """    if(d.k==='lamp') lampParts(B,put,glow);""")
r("function* cityMeshGen(c,slice){", """// (edits24) a street lamp: the post at its foot (local 0,0), the lantern hung 0.56 m out along x, its glass the light
// (pushed to glow, drawn with streetLampMat). The post is 3.2 m long so it stays with the walls drawn from afar (thin
// parts under 3.2 m are details, drawn near); the rest is detail.
function lampParts(B,put,glow){ const box=CGEO.box, I='#33302b', S='#7a756c', X=0.56;
  put(B,box,0,0.11,0,0,0.34,0.22,0.34,S); put(B,box,0,0.25,0,0,0.26,0.08,0.26,'#6f6a62');
  put(B,CGEO.post8,0,1.72,0,0,0.07,3.2,0.07,I); put(B,CGEO.cyl8,0,0.42,0,0,0.095,0.16,0.095,I); put(B,CGEO.cyl8,0,3.06,0,0,0.07,0.07,0.07,I); put(B,CGEO.ball,0,3.36,0,0,0.065,0.08,0.065,I);
  put(B,box,0.31,3.16,0,0,0.62,0.05,0.05,I); put(B,box,0.25,2.95,0,Math.PI/2,0.035,0.5,0.035,I,0,0.91); put(B,box,X,3.06,0,0,0.02,0.16,0.02,I);
  put(B,CGEO.cone4,X,2.885,0,Math.PI/4,0.25,0.17,0.25,I); put(B,box,X,2.79,0,0,0.29,0.035,0.29,I);
  for(const sx of [-1,1]) for(const sz of [-1,1]) put(B,box,X+sx*0.113,2.62,sz*0.113,0,0.026,0.33,0.026,I);
  put(B,box,X,2.445,0,0,0.27,0.035,0.27,I); put(B,CGEO.cone4,X,2.385,0,Math.PI/4,0.1,0.09,0.1,I,0,Math.PI);
  glow.push({g:CGEO.box,m:M4().multiplyMatrices(B,TRS(X,2.62,0,0,0.22,0.31,0.22)),c:'#fff6d8'}); }
function* cityMeshGen(c,slice){""")
# The lamp posts round a realm's fire (its square) carried a bare glowing ball. Each carries a lantern now, on an iron
# collar and tray at the top of its wooden post: its glass framed at the corners, a band, a pyramid roof and a knob, of
# plain shapes (the fire's own shapes are rounded off for the clay look, and a lantern's thin parts came out as lumps).
r("""  const lampPost=(x,z)=>{ addMesh(g,G.pole,log,x,1.6,z,1.3,3.2,1.3); const l=new THREE.Mesh(G.orb,streetLampMat); l.position.set(x,3.25,z); l.scale.setScalar(0.55); g.add(l); t.lamps.push({k:'lamp',x:t.x+x,z:t.z+z,ly:t.y+0.6}); };""",
  """  const lampPost=(x,z)=>{ const I=matOf('#33302b'), bx=CGEO.box; addMesh(g,G.pole,log,x,1.4,z,1.3,2.8,1.3);
    addMesh(g,CGEO.cyl8,I,x,2.78,z,0.1,0.05,0.1); addMesh(g,bx,I,x,2.815,z,0.27,0.035,0.27);
    const l=new THREE.Mesh(bx,streetLampMat); l.position.set(x,2.99,z); l.scale.set(0.22,0.31,0.22); g.add(l);
    for(const sx of [-1,1]) for(const sz of [-1,1]) addMesh(g,bx,I,x+sx*0.113,2.99,z+sz*0.113,0.026,0.33,0.026);
    addMesh(g,bx,I,x,3.16,z,0.29,0.035,0.29); addMesh(g,CGEO.cone4,I,x,3.255,z,0.25,0.17,0.25,Math.PI/4); addMesh(g,CGEO.ball,I,x,3.36,z,0.04,0.05,0.04);
    t.lamps.push({k:'lamp',x:t.x+x,z:t.z+z,ly:t.y+0.6}); };""")
