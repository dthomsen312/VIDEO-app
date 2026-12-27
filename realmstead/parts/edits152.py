# edits152: what stands in a home (owner, 27 December, with six pictures of a room: "find a good packet for internal furniture", "make
# sure that these things don't clip anymore": the bed, the closet, the dresser, the rug, the chimney that clips through the ceiling, the
# chest that doesn't open right). furn.js has the pieces, where each one stands, and how they are drawn; here the old boxes go out of the
# houses, and all that has to do with a room asks the list where things are.
def upto(a,b,new):   # replace from a up to and including b
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); i=s.index(a); j=s.index(b,i)+len(b); s=s[:i]+new+s[j:]
r("// the furniture of a household craft, built in the home's local frame\n",rd('furn.js')+"// the furniture of a household craft, built in the home's local frame\n")

# 1. what stands in your way: the pieces' own sizes (furnMain the same number a home as before, so towns made long ago count the same)
r("const B=houseWalls(h).filter(b=>!(b[2]<0.17","const B=houseWalls(h,1).filter(b=>!(b[2]<0.17")
r("function houseWalls(h){\n","// main: only the pieces every home has (what a craft or an extra piece is fitted round)\nfunction houseWalls(h,main){\n")
r("""    if(h.shop!=='library'&&h.shop!=='school'&&!h.hall) out.push([w/2-0.78,-d/2+1.3,0.5,1.0,undefined,0.75]);
    if(h.hall){ for(const s of [-1,1]) out.push([s*(w/2-0.75),0,0.45,d/2-1.0,undefined,0.7]); out.push([0,-0.3,0.45,d*0.18,undefined,1.0]); }
""","""    out.push(...furnBumps(h,main?furnMain(h):homeFurn(h)));
    for(let L=1;L<h.fl;L++) out.push([hearthX(h),-d/2+0.5,0.4,0.25,furnY(L)-0.1,[0,5.7,8.5,11.3][L],1]);   // the chimney breast upstairs
""")
r(" out.push([0.2,d/2-1.4,0.5,1.0,8.3,9.35]); out.push([w/2-0.9,-d/2+0.6,0.45,0.25,8.3,9.2]);","")
r(" for(const y of [g,5.8]) out.push([0.2,d/2-1.4,0.5,1.0,y-0.3,y+0.75]); out.push([-1.3,d/2-0.8,0.45,0.25,g-0.3,g+0.6]);","")
r("\n      else out.push([w/2-0.78,-d/2+1.3,0.5,1.0,g-0.3,g+0.75]);","")
cut("      out.push([w/2-0.56,two?-0.65:RW.z+1.25,0.32,0.66,undefined,1.9]);\n","  }\n  if(h.ostair){","    }\n")
# a narrow home's workbench stood behind the high end of its stair, where one could hardly stand at it: it is between the stair and the hearth now
r("pl.benchX=pl.fl===2&&pl.w<8.06?-pl.w/2+1.03:0.22;","pl.benchX=pl.fl===2&&pl.w<8.06?-pl.w/2+2.03:0.22;")
r("if(h.benchX<0) return 0.22;","if(h.benchX<0) return Math.max(0.22,-h.w/2+3.78);")
r("const tableZ=h=>h.rooms&&h.fl<2?-h.d/2+5.25:(h.bench?0.6:0.3);","const tableZ=h=>h.rooms&&h.fl<2?Math.min(-h.d/2+5.25,h.d/2-1.98):(h.bench?0.6:0.3);")

# 2. the rooms: the windows from one list (homeWins), the old boxes out, the chimney breast on every floor up to the ceiling
cut("  const W=(c,b,tp,ww)=>({c,w:ww||0.72,b,t:tp});\n  // ground floor\n","  wall(true,d/2-t/2,-w/2,w/2,0,g,front,0);","""  // ground floor
  const RW=h.rooms?roomWall(h):null, WN=homeWins(h), front=WN.front, back=WN.back, sideL=WN.left, sideR=WN.right;
""")
r("PK=4; put(B,box,hearthX(h),1.9,-d/2+0.5,0,0.8,1.8,0.5,'#7d786f'); PK=0;","PK=4; put(B,box,hearthX(h),1.95,-d/2+0.5,0,0.8,1.9,0.5,'#7d786f'); PK=0;")
cut("  // (v126: rugs came to light when the floor was put right","  const FLC=","")
cut("  const rugC='#'+","  // (world version 14) rooms. A one-storey home:","")
r("      put(B,box,w/2-0.78,0.28,-d/2+2.72,0,0.85,0.5,0.5,'#5a4434'); put(B,box,w/2-0.78,0.55,-d/2+2.72,0,0.9,0.06,0.55,'#4a3a2c'); }\n","    }\n")
cut("    const cz=two?-0.65:RW.z+1.25, sz=two?settle2Z(h):RW.z+1.7;\n    // a tall cupboard","  if(!(RW&&!two)){ PK=1; put(B,box,w/2-0.32,1.75","  }\n")
r("    const uf=[W(-ow*0.3,g+0.9,g+1.6,0.62),W(0,g+0.9,g+1.6,0.62),W(ow*0.3,g+0.9,g+1.6,0.62)], ub=[W(0.4,g+0.9,g+1.6,0.62)], us=[W(0,g+0.9,g+1.6,0.62)];","    const [uf,ub,ul,ur]=WN.up[1];")
r("for(const sx of [-1,1]){ const x=sx*(ow/2-t/2), hs=sx<0&&h.ostair?","for(const sx of [-1,1]){ const us=sx<0?ul:ur, x=sx*(ow/2-t/2), hs=sx<0&&h.ostair?")
r("    const tf=[W(-ow*0.3,g2+0.9,g2+1.6,0.62),W(0,g2+0.9,g2+1.6,0.62),W(ow*0.3,g2+0.9,g2+1.6,0.62)], tb=[W(-0.4,g2+0.9,g2+1.6,0.62)], ts=[W(0,g2+0.9,g2+1.6,0.62)];","    const [tf,tb,tl,tr]=WN.up[2];")
r("for(const sx of [-1,1]){ const x=sx*(ow/2-t/2); wall(false,x,-od/2,od/2,g2,g3,ts,H3);","for(const sx of [-1,1]){ const ts=sx<0?tl:tr, x=sx*(ow/2-t/2); wall(false,x,-od/2,od/2,g2,g3,ts,H3);")
r("    const qf=[W(-ow*0.3,g3+0.9,g3+1.6,0.62),W(0,g3+0.9,g3+1.6,0.62),W(ow*0.3,g3+0.9,g3+1.6,0.62)], qb=[W(0.4,g3+0.9,g3+1.6,0.62)], qs=[W(0,g3+0.9,g3+1.6,0.62)];","    const [qf,qb,ql,qr]=WN.up[3];")
r("for(const sx of [-1,1]){ const x=sx*(ow/2-t/2); wall(false,x,-od/2,od/2,g3,wh,qs,H4);","for(const sx of [-1,1]){ const qs=sx<0?ql:qr, x=sx*(ow/2-t/2); wall(false,x,-od/2,od/2,g3,wh,qs,H4);")
upto("      put(B,box,w/2-0.78,g+0.25,d/2-1.5,0,1.0,0.36,2.0,'#6b4f37',H);","put(B,box,x,g+0.92,f+0.012,0,0.03,1.46,0.02,'#2e2016',H); } }\n","    }\n")
cut("    // a bedroom: a bed, a chest, a rug (in a tall house","    put(B,box,0,wh-0.06,0,0,ow-0.1,0.12,od-0.1,'#6b4f37',HR);","""    // the chimney breast goes up through every room over the hearth, from floor to ceiling, and folds away with its floor
    PK=4; for(let L=1;L<h.fl;L++){ const y0=furnY(L)-0.02, y1=[0,5.7,8.5,11.3][L], z0=-od/2+0.26, z1=-d/2+0.75; put(B,box,hearthX(h),(y0+y1)/2,(z0+z1)/2,0,0.8,y1-y0,z1-z0,'#7d786f',[0,H,H3,H4][L]); } PK=0;
""")
cut("    // a garret under the roof: a table, a chest, a rug\n","  }\n  // ---- (world version 9) a fourth storey","")
r("    put(B,box,w/2-0.9,g3+0.3,-d/2+0.6,0,0.9,0.5,0.5,'#5a4434',H4); rug(0.3,g3,-0.6,1.6,1.2,H4);\n","")
r("put(B,box,-w/2+0.42,1.75,-0.4,0,0.26,0.05,1.2,'#6b4f37'); for(let i=0;i<4;i++) put(B,CGEO.pot,-w/2+0.42,1.78,-0.85+i*0.3,","const pz=potShelfZ(h); put(B,box,-w/2+0.41,1.75,pz,0,0.26,0.05,1.2,'#6b4f37'); for(let i=0;i<4;i++) put(B,CGEO.pot,-w/2+0.42,1.775,pz-0.45+i*0.3,")
# one stack a house, on the roof, from the roof's own foot up (a second, grey one hung from the ceiling of the room under it); half of them are taller
r("y0=wh+0.02, top=wh+rh*0.8,","y0=wh+0.02, top=wh+rh*(h.chim?1.06:0.8),")
r("  if(h.chim) put(B,box,hearthX(h),wh+rh*0.5,-d/2+0.5,0,0.7,rh+1.4,0.6,'#7d786f',HR);\n","  if(h.chim&&h.hall) put(B,box,hearthX(h),wh+0.36+rh*0.5,-d/2+0.5,0,0.7,rh+0.68,0.6,'#7d786f',HR);\n")
# a barracks keeps its rack of spears; a tavern's casks, long table and benches are pieces
r("for(let z=-d/2+1.0;z<d/2-1.4;z+=1.3) for(const s of [-1,1]){ put(B,box,s*(w/2-0.75),0.3,z,0,0.9,0.4,1.1,'#6b4f37'); put(B,box,s*(w/2-0.75),0.55,z,0,0.82,0.1,1.0,fc); } put(B,box,0,1.2,-d/2+0.35,","put(B,box,0,1.2,-d/2+0.35,")
r(" put(B,box,0,0.8,-0.3,0,0.9,0.08,d*0.36,'#8a6744'); for(const e of [-1,1]) put(B,box,0,0.38,-0.3+e*(d*0.18-0.22),0,0.7,0.76,0.08,'#6b4f37'); }   // (v126: the long table stands on two trestles; it was a plank in the air)"," }")
r("    for(let i=0;i<3;i++) put(B,CGEO.cyl,cx-0.7+i*0.7,0.5,fz-2.1,Math.PI/2,0.4,0.8,0.4,'#8a6040');\n    // (v136, the critic: \"the tavern's","    // (v136, the critic: \"the tavern's")
cut("    // (v136, the critic: \"the tavern's long table runs","  }\n  // ---- (owner, 25 Nov: \"more variety","")
# a craft's stool and casks are pieces; its shelf is against the wall (it hung 15 cm off it), and there is none where no wall is
r("s=C.s, wood='#7a5a3e', dk='#5a4434';","s=C.s, wood='#7a5a3e', dk='#5a4434', wx=s*((y&&h.style==='jetty'?h.w+0.5:h.w)/2-HT), by=Math.abs(x)>h.w/2-1.2;")
r("    put(B,box,x-s*0.55,y+0.25,z,0,0.4,0.5,0.4,dk,tag);\n","")
r("    put(B,box,x-s*0.62,y+0.22,z,0,0.36,0.44,0.36,dk,tag);\n","")
r("    for(const dz of [-0.35,0.35]) put(B,cyl,x+s*0.05,y+0.4,z+dz,0,0.27,0.8,0.27,'#8a6040',tag);\n","")
r("    PK=s>0?1:2; put(B,box,x+s*0.25,y+1.3,z+0.1,0,0.24,0.05,1.0,wood,tag); for(let i=0;i<3;i++) put(B,SHOP_BALL,x+s*0.25,y+1.45,","    PK=s>0?1:2; if(by) put(B,box,wx-s*0.12,y+1.3,z+0.1,0,0.24,0.05,1.0,wood,tag); if(by) for(let i=0;i<3;i++) put(B,SHOP_BALL,wx-s*0.12,y+1.45,")
r("    PK=s>0?1:2; put(B,box,x+s*0.25,y+1.4,z,0,0.26,0.05,1.0,wood,tag); for(let i=0;i<4;i++) put(B,cyl,x+s*0.25,y+1.52,","    PK=s>0?1:2; if(by) put(B,box,wx-s*0.13,y+1.4,z,0,0.26,0.05,1.0,wood,tag); if(by) for(let i=0;i<4;i++) put(B,cyl,wx-s*0.13,y+1.52,")
r("    put(B,box,x+s*0.36,y+1.98,z+0.62,0,0.3,0.04,0.04,dk,tag); put(B,box,x+s*0.26,y+1.9,z+0.62,0,0.02,0.16,0.02,dk,tag); put(B,SHOP_BALL,x+s*0.26,y+1.68,z+0.62,0,0.13,0.2,0.13,'#c97a5a',tag); PK=0;","    if(by){ put(B,box,wx-s*0.16,y+1.98,z+0.62,0,0.3,0.04,0.04,dk,tag); put(B,box,wx-s*0.26,y+1.9,z+0.62,0,0.02,0.16,0.02,dk,tag); put(B,SHOP_BALL,wx-s*0.26,y+1.68,z+0.62,0,0.13,0.2,0.13,'#c97a5a',tag); } PK=0;")

# 3. where one sits, sleeps and opens a chest: the pieces' own places and heights
r("{ at(h,'seat',0.2,tableZ(h)+0.84); L[L.length-1].face=h.ry+Math.PI; }","seat(h,homeSt(h).seat);")
r("const L=[], at=(h,kind,lx,lz)=>{ const p=rotL(h.x,h.z,h.ry,lx,lz); L.push({kind,x:p[0],z:p[1],y:h.y}); };\n  for(const h of c.houses){\n    if(h.kind==='smithy')","const L=[], at=(h,kind,lx,lz)=>{ const p=rotL(h.x,h.z,h.ry,lx,lz); L.push({kind,x:p[0],z:p[1],y:h.y}); }, seat=(h,s)=>{ at(h,'seat',s.x,s.z); const q=L[L.length-1]; q.face=h.ry+s.f; q.top=s.top; };   // (top: how high the seat is over the house's foot)\n  for(const h of c.houses){\n    if(h.kind==='smithy')")
r("const two=h.fl>=2, rz=-h.d/2+3.3, cz=two?-0.65:rz+1.25, sz=two?settle2Z(h):rz+1.7;\n        at(h,'cupboard',h.w/2-1.3,cz); L[L.length-1].city=c; L[L.length-1].h=h; at(h,'seat',-h.w/2+(two?1.6:0.67),sz); L[L.length-1].face=h.ry+Math.PI/2;","const two=h.fl>=2;\n        at(h,'cupboard',h.w/2-1.3,cupZ(h)); L[L.length-1].city=c; L[L.length-1].h=h; seat(h,homeSt(h).settle);")
r("at(h,'seat',h.w/2-1.4+side*0.65,TAV_Z+((i%3)-1)*0.7); L[L.length-1].face=h.ry-side*Math.PI/2; }","seat(h,{x:tavX(h)+side*TAV_S,z:TAV_Z+((i%3)-1)*0.7,f:-side*Math.PI/2,top:TAV_TOP()}); }")
r("const TAV_Z=0.25;","const TAV_TOP=()=>FLOOR_TOP()+0.45, TAV_Z=0.25;")
r("{ at(h,'bed',h.w/2-1.55,-h.d/2+1.3); if(h.fl===2){ at(h,'bed',h.w/2-1.55,-h.d/2+1.3); L[L.length-1].y+=HOUSE_G; } if(h.fl>=3) for(const y of h.fl===4?[HOUSE_G,5.8,8.6]:[HOUSE_G,5.8]){ at(h,'bed',0.2,h.d/2-2.75); L[L.length-1].y+=y; } }",
  "{ const b=homeSt(h).bed; at(h,'bed',b.side,-h.d/2+1.3); if(h.fl===2){ at(h,'bed',b.side,-h.d/2+1.3); L[L.length-1].y+=HOUSE_G; } if(h.fl>=3) for(const y of h.fl===4?[HOUSE_G,5.8,8.6]:[HOUSE_G,5.8]){ at(h,'bed',0.15*h.w,h.d/2-2.78); L[L.length-1].y+=y; } }")
r("  if(kind==='sleep') return Object.assign(W(h.w/2-0.78,-h.d/2+0.5+1.85*sc),{y:h.y+0.52+0.16*sc,face:h.ry});\n  return Object.assign(W(0.2,tableZ(h)+0.84),{y:h.y+0.52-0.92*sc,face:h.ry+Math.PI});",
  "  const st=homeSt(h), b=st.bed, s=st.seat;\n  if(kind==='sleep') return Object.assign(W(b.x,-h.d/2+0.4+1.8*sc),{y:h.y+b.top-0.03+0.16*sc,face:h.ry});\n  return Object.assign(W(s.x,s.z),{y:h.y+s.top+0.06-0.92*sc,face:h.ry+s.f});")
r("sn=Math.sin(h.ry), tx=h.w/2-1.4;\n","sn=Math.sin(h.ry), tx=tavX(h);\n")
r("lz=TAV_Z+((i%3)-1)*0.7, lx=tx+side*0.65;","lz=TAV_Z+((i%3)-1)*0.7, lx=tx+side*TAV_S;")
r("m.lift=h.y-0.4; m.face=m.faceS=h.ry-side*Math.PI/2;","m.lift=h.y+TAV_TOP()-0.86; m.face=m.faceS=h.ry-side*Math.PI/2;")
r("y:seat.y-0.4,face:seat.face!==undefined?","y:seat.y+(seat.top||0.46)-0.86,face:seat.face!==undefined?")
r("M.setMatrixAt(n++,_blobM); } }\n  M.count=n; imSend(M.instanceMatrix,n);\n}\n// (edits99)","""M.setMatrixAt(n++,_blobM); }
    for(const p of homeFurn(h)){ if(p.sm||p.flat||p.k==='lid'||p.shelf!==undefined||n>=BLOB_MAX) continue; const fy=furnY(p.L); if(rel<fy-0.4||rel>fy+1.4) continue;
      _blobM.makeRotationY(h.ry+p.ry).scale(_blobV.set(p.s[0]+0.9,1,p.s[2]+0.9)).setPosition(h.x+p.x*cs+p.z*sn,h.y+fy+0.035,h.z-p.x*sn+p.z*cs); M.setMatrixAt(n++,_blobM); } }
  M.count=n; imSend(M.instanceMatrix,n);
}
// (edits99)""")

# 4. the chest: a hollow box and a lid on its hinge, at home (homeBoxTick, furn.js) and out in the wild
cut("// ---- the chest itself: a real one, with a lid that lifts","function theftActions(acts,stn)","")
cut("const chBody=matOf('#7a4a26')","const beamGeo=","")
cut("const lidGeo=(()=>{ const g=new THREE.CylinderGeometry(0.36","function chestAt(i,j)","")
cut("function chestMesh(c){","function chestDrop(c)","""function chestMesh(c){ furnMats(); const g=new THREE.Group(), K=1.12, H=furnShape('lid').hinge, add=(k,to,y,z)=>{ const o=new THREE.Mesh(furnGeo(k),FURN.wild[c.tier]); o.scale.setScalar(K); o.position.set(0,y,z); o.castShadow=o.receiveShadow=true; to.add(o); };
  add('chest',g,0,0); const lid=new THREE.Group(); lid.position.set(0,H[0]*K,H[1]*K); add('lid',lid,-H[0]*K,-H[1]*K); g.add(lid);
  g.position.set(c.x,c.y-0.03,c.z); g.rotation.y=c.ry; scene.add(g); c.g=g; c.lid=lid; }
""")

# 5. the pictures and shapes come with the rest of the art, are ready before the first step, and the lists are drawn from each frame
r("const ART={n:0,need:10,","const ART={n:0,need:12,")
r("pic('cloudn.webp').then(cloudInit)\n  ]).catch(e=>{ ART.err=e; console.error(e); }).then(()=>{ ART.ready=true; artBar(); });","pic('cloudn.webp').then(cloudInit), furnLoad(pic,small)\n  ]).catch(e=>{ ART.err=e; console.error(e); }).then(()=>{ try{ furnInit(); }catch(e){ ART.err=e; console.error(e); } ART.ready=true; artBar(); });")
r("mesh(toonMat({map:tex})); mesh(toonMat({side:THREE.DoubleSide}));   // (edits139) a War Room's map table\n","mesh(toonMat({map:tex})); mesh(toonMat({side:THREE.DoubleSide}));   // (edits139) a War Room's map table\n  if(FURN.mat){ inst(FURN.mat).instanceColor=new THREE.InstancedBufferAttribute(new Float32Array([1,1,1]),3); mesh(FURN.wild[0]); }   // a home's furniture, a chest in the wild\n")
r("if(t.version>0) renderer.initTexture(t);\n    if(pplArrBuild())","if(t.version>0) renderer.initTexture(t);\n    renderer.initTexture(FURN.col.value); renderer.initTexture(FURN.nrm.value); furnWarm(true);\n    if(pplArrBuild())")
r("    render(0.001); render(0.001); }\n  catch(e){ console.error(e); }\n  for(const o of kinds) scene.remove(o);","    render(0.001); render(0.001); }\n  catch(e){ console.error(e); }\n  furnWarm(false); for(const o of kinds) scene.remove(o);")
r("  rtMark('camera');   // (v123) a clean cut","  furnTick(dt);\n  rtMark('camera');   // (v123) a clean cut")

# ---- 6. pots, herbs and a string of onions are pieces too; the shade under things has no violet in it; a ceiling takes its light from the
# floor's stone, not from grass outside
r("    put(B,CGEO.pot,hx-0.52,1.22,fz+1.0,0.4,0.18,0.22,0.18,'#a8784a'); }","    if(!furnished(h)||h.hall) put(B,CGEO.pot,hx-0.52,1.22,fz+1.0,0.4,0.18,0.22,0.18,'#a8784a'); }")
r("put(B,CGEO.pot,w/2-0.32,1.78,d*0.12+0.8,0.6,0.2,0.24,0.2,'#c08a4a'); put(B,CGEO.pot,w/2-0.32,1.78,d*0.12+1.2,2.1,0.24,0.27,0.24,'#6f8a4a'); PK=0; }","if(study){ put(B,CGEO.pot,w/2-0.32,1.78,d*0.12+0.8,0.6,0.2,0.24,0.2,'#c08a4a'); put(B,CGEO.pot,w/2-0.32,1.78,d*0.12+1.2,2.1,0.24,0.27,0.24,'#6f8a4a'); } PK=0; }")
r(" for(let i=0;i<4;i++) put(B,CGEO.pot,-w/2+0.42,1.775,pz-0.45+i*0.3,i*1.7,[0.15,0.13,0.17,0.12][i],[0.2,0.17,0.23,0.16][i],[0.15,0.13,0.17,0.12][i],['#a8603e','#6a4a32','#6f7a52','#c9b48a'][i]); PK=0; }"," PK=0; }")
cut("    for(let i=0;i<3;i++){ const x=-0.2+i*0.4; put(B,box,x,g-0.3,tz,0,0.02,0.36,0.02,'#8a6744',H);","    if(!two){ PK=2; const pz=potShelfZ(h);","    if(!h.shop||h.shop==='tavern') put(B,box,0.2,g-0.445,tz,0.4,0.008,0.65,0.008,'#6f5f42',H);   // the cord of a string of onions: it hangs from the ceiling, so it folds away with it\n")
r("d[o]=20; d[o+1]=16; d[o+2]=36;","d[o]=17; d[o+1]=15; d[o+2]=17;")
r("'irradiance*=mix(1.0,vClayN.y>0.75?0.8:0.62,cutIn.x);\\n#include <lights_fragment_end>'","'irradiance*=mix(1.0,vClayN.y>0.75?0.8:0.62,cutIn.x);\\nif(vClayN.y<-0.7&&cutIn.x>0.5){ irradiance=vec3(dot(irradiance,vec3(0.3,0.55,0.15)))*vec3(0.80,0.78,0.80); diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(0.3,0.55,0.15))),diffuseColor.rgb,0.7)*0.66; material.diffuseColor=diffuseColor.rgb; }\\n#include <lights_fragment_end>'")

# ---- 7. a hearth with a fire in it (it was a black board with four orange cones before it)
r("    put(B,box,hx,0.55,fz+0.52,0,1.44,1.1,0.56,'#7d786f');\n    put(B,box,hx,0.44,fz+0.82,0,1.18,0.86,0.03,'#231d19');\n","    hearthParts(B,put,hx,fz,GEN>=9&&furnished(h)&&!h.hall);\n")
upto("    // (v163, the critic of the first-person rooms: \"the hearth is cold\")","    put(B,box,hx,0.98,fz+1.045,0,0.62,0.2,0.012,'#4f4842');\n","")
r("    put(B,CGEO.cyl,hearthX(h),0.2,-d/2+0.9,0,0.2,0.26,0.2,'#2e2e32'); put(B,box,hearthX(h),0.36,-d/2+0.9,0,0.36,0.03,0.03,'#2e2e32');\n","")

# 8. someone asleep lies under the quilt with the head on the pillow (they lay on top of it in hat and boots, holding a crate, the feet
# over the bed's end); see coverShape and bedRig in parts/furn.js. A child is not given the grown people's bed
r("if(kind==='sleep') return Object.assign(W(b.x,-h.d/2+0.4+1.8*sc),{y:h.y+b.top-0.03+0.16*sc,face:h.ry});","if(kind==='sleep') return Object.assign(W(b.lie||b.x,-h.d/2+0.42+1.835*sc),{y:h.y+b.top-0.03,face:h.ry});")
r("  const sp=homeSpot(m.home,kind,m.job==='child'?0.64:1); if(!sp) return false;","  if(kind==='sleep'&&m.job==='child') return false; const sp=homeSpot(m.home,kind,kind==='sleep'&&m.rig?m.rig.g.scale.y:m.job==='child'?0.64:1); if(!sp) return false;")
r("  m.pose=kind; m.poseH=m.home; m.x=sp.x;","  if(kind==='sleep'){ m.home.abed=m; FURN.dirty=true; if(m.ppl) pplTake(m.ppl); } m.pose=kind; m.poseH=m.home; m.x=sp.x;")
r("function unpose(m){ m.pose=null;","function unpose(m){ if(m.pose==='sleep') FURN.dirty=true; m.pose=null;")
r("if(m.pose==='sleep'){ R.g.rotation.order='YXZ'; R.g.rotation.x=-Math.PI/2; } else if(R.g.rotation.x!==0) R.g.rotation.x=0;","if(m.pose==='sleep'){ R.g.rotation.order='YXZ'; R.g.rotation.x=BED_TILT-Math.PI/2; bedRig(R,true); } else if(R.g.rotation.x!==0){ R.g.rotation.x=0; bedRig(R,false); }")
# a hat, an apron or a load hangs on a bone of its own, so that it can come off
r("  B.bone('head','spine',0,1.6,0);\n","  B.bone('head','spine',0,1.6,0); const hatB=(o.hat&&!o.helm)||(o.parts&&o.parts.some(p=>p.bone==='head'))?(B.bone('hat','head',0,1.75,0),'hat'):'head', loadB=o.parts&&o.parts.some(p=>p.bone==='spine')?(B.bone('load','spine',0,1.2,0),'load'):'spine';\n")
for k in ["if(o.hat==='hood'){ ","else if(o.hat==='beret') ","else if(o.hat==='brim'){ ","else if(o.hat==='cap'){ ","else if(o.hat==='straw'){ "]:
    i=s.index("    "+k+"B.add('head',"); j=s.index("\n",i); s=s[:i]+s[i:j].replace("B.add('head',","B.add(hatB,")+s[j:]
r("    B.add(p.bone,g,M,c,p.slot); }\n  const {mesh,slots}=B.buildP()","    B.add(p.bone==='head'?hatB:p.bone==='spine'?loadB:p.bone,g,M,c,p.slot); }\n  const {mesh,slots}=B.buildP()")
r("head:b.head,cape:b.cape||null,pole,","head:b.head,hat:b.hat||null,load:b.load||null,cape:b.cape||null,pole,")
# (someone near the lens leaves the picture so as not to fill it: not someone lying in bed)
r("  if(Math.abs(dx)<2.5&&Math.abs(dz)<2.5){ const d=Math.hypot(dx,(m.y||0)+1.1-camera.position.y,dz);","  if(m.pose!=='sleep'&&Math.abs(dx)<2.5&&Math.abs(dz)<2.5){ const d=Math.hypot(dx,(m.y||0)+1.1-camera.position.y,dz);")

# 9 ---- the shade where walls meet: a real corner's (a dark smudge a hand wide before), and no stripes along a wall seen at a slant. Each depth
# is read at the middle of its own dot (`full`: the depth picture's size): read at the corner of four, a slanted wall shaded itself in stripes
r("const fxAO=qmat({tD:{value:null},P:PU,res:{value:new THREE.Vector2()},fr:{value:0}},LZ+BAY+`uniform vec2 res; uniform float fr; varying vec2 vUv;\n","const fxAO=qmat({tD:{value:null},P:PU,res:{value:new THREE.Vector2()},full:{value:new THREE.Vector2()},fr:{value:0}},LZ+BAY+`uniform vec2 res,full; uniform float fr; varying vec2 vUv;\nvec2 sn(vec2 u){ return (floor(u*full)+0.5)/full; }\n")
r("void main(){ vec3 p=vp(vUv); float z=-p.z; if(z>150.0){ gl_FragColor=vec4(1.0); return; } vec2 px=1.0/res;\n vec3 a=vp(vUv+vec2(px.x,0.0))-p, b=p-vp(vUv-vec2(px.x,0.0)), c=vp(vUv+vec2(0.0,px.y))-p, d=p-vp(vUv-vec2(0.0,px.y));",
  "void main(){ vec2 px=1.0/res, o0=sn(vUv-0.25*px); vec3 p=vp(o0); float z=-p.z; if(z>150.0){ gl_FragColor=vec4(1.0); return; }\n vec3 a=vp(sn(o0+vec2(px.x,0.0)))-p, b=p-vp(sn(o0-vec2(px.x,0.0))), c=vp(sn(o0+vec2(0.0,px.y)))-p, d=p-vp(sn(o0-vec2(0.0,px.y)));")
r("vec2 u=vUv+vec2(cos(an)*P.x/P.y,sin(an))*rad*(0.08+0.92*f*f); vec3 q=vp(u)-p;","vec2 u=sn(o0+vec2(cos(an)*P.x/P.y,sin(an))*rad*(0.08+0.92*f*f)); vec3 q=vp(u)-p;")
r(" gl_FragColor=vec4(mix(clamp(1.0-o/12.0*2.6,0.0,1.0),1.0,smoothstep(80.0,150.0,z))); }`);"," o*=2.6/12.0; gl_FragColor=vec4(mix(1.0-o/(1.0+0.9*o),1.0,smoothstep(80.0,150.0,z))); }`);")
# (the four by four dots evened out are told apart by how far they stand off the surface here, a plane in 1/z, not off its depth)
cut("const fxAOB=qmat({","// (edits142) t: this frame, drawn at","""const fxAOB=qmat({t:{value:null},tD:{value:null},P:PU,res:{value:new THREE.Vector2()}},LZ+`uniform sampler2D t; uniform vec2 res; varying vec2 vUv; void main(){ vec2 px=1.0/res, o0=vUv-0.25*px; float z=lz(o0), w0=1.0/z, l=1.0/lz(o0-vec2(px.x,0.0)), r=1.0/lz(o0+vec2(px.x,0.0)), d=1.0/lz(o0-vec2(0.0,px.y)), u=1.0/lz(o0+vec2(0.0,px.y)), a=0.0, w=0.0;
 vec2 g=vec2(abs(r-w0)<abs(w0-l)?r-w0:w0-l,abs(u-w0)<abs(w0-d)?u-w0:w0-d);
 for(int i=0;i<4;i++) for(int j=0;j<4;j++){ vec2 o=vec2(float(i),float(j))-2.0; float k=min(1.0/(0.02+abs(lz(o0+o*px)-1.0/max(w0+dot(g,o),1e-5))/(0.03*z+0.05)),20.0); a+=texture2D(t,vUv+o*px).x*k; w+=k; } gl_FragColor=vec4(a/w); }`);
""")
r("fxAO.uniforms.res.value.set(POST.ao.width,POST.ao.height);","fxAO.uniforms.res.value.set(POST.ao.width,POST.ao.height); fxAO.uniforms.full.value.set(POST.rt.width,POST.rt.height);")
# (the shade painted where walls meet, along a wall's foot and on the floor beside it lay on top of the one the picture works out: together a
# corner kept a fifth of its light. A corner of a room keeps two thirds: painted where the picture works out none (uShade 1), a third of it where it does)
r("const SEE={","const SEE={shade:{value:1},")
r("sh.uniforms.uBaseY=SEE.baseY; sh.uniforms.uFill=SEE.fill;","sh.uniforms.uBaseY=SEE.baseY; sh.uniforms.uFill=SEE.fill; sh.uniforms.uShade=SEE.shade;")
r("uniform vec3 uFill;\\nvec3 cutIn=vec3(0.0);","uniform vec3 uFill;\\nuniform float uShade;\\nvec3 cutIn=vec3(0.0);")
r("diffuseColor.rgb*=mix(vec3(1.0),vec3(0.64,0.66,0.77),(1.0-smoothstep(0.0,0.75,fy))*step(-0.05,fy)); diffuseColor.rgb*=1.0-0.12*smoothstep(2.35,2.85,fy)*(1.0-step(3.2,fy)); if(min(cutIn.y,cutIn.z)<0.03) diffuseColor.rgb*=1.0-0.38*(1.0-smoothstep(0.0,0.62,max(cutIn.y,cutIn.z))); }",
  "diffuseColor.rgb*=mix(vec3(1.0),vec3(0.78,0.79,0.84),uShade*(1.0-smoothstep(0.0,0.8,fy))*step(-0.05,fy)); diffuseColor.rgb*=1.0-0.1*uShade*smoothstep(2.3,2.85,fy)*(1.0-step(3.2,fy)); if(min(cutIn.y,cutIn.z)<0.03){ float cr=1.0-min(max(cutIn.y,cutIn.z)/0.85,1.0); diffuseColor.rgb*=1.0-0.18*uShade*cr*cr; } }")
r("diffuseColor.rgb*=1.0-0.3*(1.0-smoothstep(0.0,0.45,min(cutIn.y,cutIn.z))); }","diffuseColor.rgb*=1.0-0.18*uShade*(1.0-smoothstep(0.0,0.5,min(cutIn.y,cutIn.z))); }")
r("const ao=taa&&QUAL.lvl<3; if(ao){","const ao=taa&&QUAL.lvl<3; SEE.shade.value=ao?0.33:1; if(ao){")
