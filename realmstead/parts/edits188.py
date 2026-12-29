# The owner, 29 December: "I think some of the houses are just really small. ... I want you to make the inside of the houses a little bit larger. And if it has a triangle
# roof, it doesn't need to be a square house", and "I want you to make sure that things are spaced out well in the kingdoms and that there's extra land, if there is extra
# land, between the walls and the houses, that land gets used as farmland or training grounds for troops, or whatever else you can think of, maybe stables, so that
# there's not horses running around the kingdoms randomly."
# World version 27: a new world's towns have larger homes, some of them long houses, and the land inside their walls is put to use (fields.js). A world saved before that
# stands as it stood (tests/play/plots27.test.mjs loads one of version 26).
r("// ---- the plots ----\nconst SAT23=", rd('fields.js')+"\n// ---- the plots ----\nconst SAT23=")

# 1. the version: a new world's, a saved one's
r("GEN=window.__gen||26; fieldGen();","GEN=window.__gen||27; fieldGen();")
r("v:GEN>=26?26:GEN>=25?25:","v:GEN>=27?27:GEN>=26?26:GEN>=25?25:")
r("GEN=(d.v||2)>=26?26:(d.v||2)>=25?25:","GEN=(d.v||2)>=27?27:(d.v||2)>=26?26:(d.v||2)>=25?25:")

# 2. the plan: the training ground and the stable first, then plots for larger homes, one in four a long one
r("  // then homes, side by side along every front\n","  if(GEN>=27) hold27(c,p,G);   // (world version 27: the training ground and the stable's yard)\n  // then homes, side by side along every front\n")
r("      const w=r2(zone==='inner'?9+r()*2.2:vil?6+r()*1.8:6.4+r()*2.4), d=r2(zone==='inner'?9+r()*1.4:vil?7+r()*1.4:8+r()*1.8), gap=",
  "      const Q=GEN>=27?plot27(zone,vil,r):null, w=Q?Q[0]:r2(zone==='inner'?9+r()*2.2:vil?6+r()*1.8:6.4+r()*2.4), d=Q?Q[1]:r2(zone==='inner'?9+r()*1.4:vil?7+r()*1.4:8+r()*1.8), gap=")
r("      put(b,{zone,fr:f.k}); s+=w+gap; } }\n","      put(b,Q&&Q[2]?{zone,fr:f.k,long:1}:{zone,fr:f.k}); s+=w+gap; } }\n")
r("else if(!c._tav&&zone!=='inner'&&pl.w>=4.9&&!pl.hall){","else if(!c._tav&&zone!=='inner'&&pl.w>=4.9&&!pl.hall&&!cands[i].long){")

# 3. the land the homes leave: parcelled out once they stand
r("  for(const h of c.houses) keep23(G,box23(h.x-c.x,h.z-c.z,h.ry,h.w/2,h.d/2));\n","  for(const h of c.houses) keep23(G,box23(h.x-c.x,h.z-c.z,h.ry,h.w/2,h.d/2));\n  if(p.l27) for(const k in p.l27) if(p.l27[k]) keep23(G,p.l27[k]);\n")
r("  const E=c.grid?c.gS:c.R; for(let k=0,m=Math.round(E*(vil?1.1:1.7));k<m;k++){ const a=r()*6.2832,","  if(GEN>=27){ yield* fill27(c,G,piece,c.kind==='empire'?c.rs23[2]+19:0); if(c.kind==='empire') c._yd27={G,piece}; }\n  const E=c.grid?c.gS:c.R; for(let k=0,m=GEN>=27?0:Math.round(E*(vil?1.1:1.7));k<m;k++){ const a=r()*6.2832,")
r("  // the walking network: points along the streets, joined where the street runs between them\n","  if(c._yd27){ const Y=c._yd27; delete c._yd27; yield* land27(c,col,Y.G,0); yield* fill27(c,Y.G,Y.piece); }   // (world version 27: a great capital's outer belt, round what stands in it already)\n  // the walking network: points along the streets, joined where the street runs between them\n")

# 4. trodden earth in fields, the training ground and the stable's yard
r("if(innYard(n,q[0],q[1])){ isPath=2; break; } }   // (edits172)\n","if(innYard(n,q[0],q[1])){ isPath=2; break; } }   // (edits172)\n      let lt=0; if(!isPath) for(const cc of cityNear) if(cc.l27){ lt=lot27(cc,fpx,fpz); if(lt){ if(lt===1) isPath=2; break; } }   // (edits188) a field's turned earth; the good grass of an orchard, a green, a meadow, whatever the country\n")
r("      terrainColor(th,info[o+1],info[o+2],info[o+3],tmpC,rg,isPath,fpx,fpz);\n","      if(lt===2&&mdwDensity(rg,20)<0.5) rg=B_PLAINS;\n      terrainColor(th,info[o+1],info[o+2],info[o+3],tmpC,rg,isPath,fpx,fpz);\n")
r("if(cityNear.length&&!isPath&&info[o+1]>0.8) for(const cc of cityNear){ if(cc.kind==='village'||cc.site) continue;","if(cityNear.length&&!isPath&&lt!==2&&info[o+1]>0.8) for(const cc of cityNear){ if(cc.kind==='village'||cc.site) continue;")
r("if(!hi&&!(CITIES.length&&cityDecorBlocked(x,z))&&!onRoad(x,z,0.35)","if(!hi&&!(CITIES.length&&cityDecorBlocked(x,z,1))&&!onRoad(x,z,0.35)")
r("if(h<1.9) d*=0.5; const clr=!!town&&!townSnow(town),","if(h<1.9) d*=0.5; if(town&&town.l27&&lot27(town,x,z)===2) d=0.62; const clr=!!town&&!townSnow(town),")

# 5. the pieces: a line of washing; which of a run's lengths sets a post, looked up by place (a town has a thousand lengths of fence now)
r("'wbutt','dbench','barrels']);","'wbutt','dbench','barrels','dryline']);")
r("""for(const t in by){ const L=by[t], E=L.map(p=>[end(p,-1),end(p,1)]); L.forEach((p,i)=>{ const r={}; [0,1].forEach(e=>{ let first=1, turn=1; for(let j=0;j<L.length;j++) if(j!==i) for(const f of [0,1]) if(Math.hypot(E[j][f][0]-E[i][e][0],E[j][f][1]-E[i][e][1])<0.6){ if(j<i) first=0; turn=Math.abs(Math.sin(L[j].ry-p.ry))>0.3?1:0; } r[e?'b':'a']=first; r[e?'tb':'ta']=turn; }); T.set(p,r); }); }""",
  """for(const t in by){ const L=by[t], E=L.map(p=>[end(p,-1),end(p,1)]), D=new Map(), dk=(x,z)=>Math.floor(x)*200003+Math.floor(z); E.forEach((q,j)=>q.forEach((w,f)=>{ const k=dk(w[0],w[1]), l=D.get(k); if(l) l.push(j*2+f); else D.set(k,[j*2+f]); }));
      L.forEach((p,i)=>{ const r={}; [0,1].forEach(e=>{ let first=1, turn=1, x=E[i][e][0], z=E[i][e][1], J=[]; for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const l=D.get(dk(x+a,z+b)); if(l) J.push(...l); } J.sort((a,b)=>a-b); for(const q of J){ const j=q>>1, f=q&1; if(j!==i&&Math.hypot(E[j][f][0]-x,E[j][f][1]-z)<0.6){ if(j<i) first=0; turn=Math.abs(Math.sin(L[j].ry-p.ry))>0.3?1:0; } } r[e?'b':'a']=first; r[e?'tb':'ta']=turn; }); T.set(p,r); }); }""")
r("    case 'trough': P(2,YD.trough(),YC.elm);","    case 'dryline': dry27(o,q,P,gy); return true;\n    case 'trough': P(2,YD.trough(),YC.elm);")

# 6. a strip of a field: the garden beds' own plants, taken as they are, on earth that lies on the land
r("function bedCrop(o){ const q=hash2(","function bedCrop(o){ if(o.crop) return o.crop; const q=hash2(")
r("sn:Math.sin(o.ry||0)}; L.push(b);\n","sn:Math.sin(o.ry||0)}; L.push(b); if(o.fd) fd27(b);\n")
r("function bedTop(x,z){ const b=bedAt(x,z,0); if(!b) return -1e9; const p","function bedTop(x,z){ const b=bedAt(x,z,0); if(!b) return -1e9; if(b.fd) return groundAt(x,z)+0.07; const p")
r("y:b.y+bedRidge(K,lx,lz)-0.012,ry:b.ry+ry,s,","y:b.fd?groundAt(b.x+lx*b.cs+lz*b.sn,b.z-lx*b.sn+lz*b.cs)+earth27(K,lx,lz)-0.012:b.y+bedRidge(K,lx,lz)-0.012,ry:b.ry+ry,s,")
r("function bedParts(o,B,put){\n","function bedParts(o,B,put){\n  if(o.fd){ strip27(o,B,put); return; }\n")
r("  for(const b of L){ const K=CROPS[b.crop], o=P.length/3, h=(i,j)=>hash2(Math.round(b.x*7)+i*3,","  for(const b of L){ if(b.fd){ soil27(b,P,C,I); yield; continue; } const K=CROPS[b.crop], o=P.length/3, h=(i,j)=>hash2(Math.round(b.x*7)+i*3,")
r("  else { const W=plantShape(), o=one(2), q=mulberry(strHash(crop)>>>0),","  else { const T=l===3?THIN27[crop]:[1,1], W=plantShape(), o=one(2), q=mulberry(strHash(crop)>>>0),")
r("for(const r of K.rows) for(let i=0;i<K.per;i++){ const x=(-1+2*(i+0.5)/K.per)*K.hx, s=K.s[0]+q()*K.s[1]; Q.setFromAxisAngle(","for(const r of K.rows) for(let i=0;i<K.per;i++){ if((i+K.rows.indexOf(r))%T[0]) continue; const x=(-1+2*(i+0.5)/K.per)*K.hx, s=K.s[0]+q()*K.s[1]; Q.setFromAxisAngle(")
r("W.add(o,M.compose(new THREE.Vector3(x,bedRidge(K,x,r)-0.012,r),Q,new THREE.Vector3(s,s,s)));","W.add(o,M.compose(new THREE.Vector3(x,bedRidge(K,x,r)-0.012,r),Q,new THREE.Vector3(s*T[1],s,s*T[1])));")
r("for(const k in CROPS) for(const l of [0,1,2]) bedGeo(k,l,3);","for(const k in CROPS) for(const l of [0,1,2,3]) bedGeo(k,l,3);")
r("dummy.updateMatrix(); b.W=new Float32Array(dummy.matrix.elements); const c=","dummy.updateMatrix(); b.W=new Float32Array(dummy.matrix.elements); if(b.fd){ b.W[1]=b.ax; b.W[9]=b.az; b.W[13]-=0.1; } const c=")
r("cx<L.x0-115||cx>L.x1+115||cz<L.z0-115||cz>L.z1+115) continue;\n","cx<L.x0-FAR27||cx>L.x1+FAR27||cz<L.z0-FAR27||cz>L.z1+FAR27) continue;\n")
r("d=lx*lx+lz*lz+dy*dy; if(d>f2) continue;\n","d=lx*lx+lz*lz+dy*dy; if(b.fd){ if(!far27(b,d,W2,D)) continue; } else if(d>f2) continue;\n")
r("s2=(lo>=3?36:46)**2;\n  for(const c of CITIES){ const L=bedsOf(c);","s2=(lo>=3?36:46)**2, W2=(lo>=3?[3,8,24,92,15]:[3.4,10,32,FAR27,20]).map(v=>v*v);\n  for(const c of CITIES){ const L=bedsOf(c);")
r("const T=BEDT.m[b.k], K=CROPS[b.crop]; if(d<s2) D.S.add(b); if(d>m2&&!T){","const T=BEDT.m[b.k], K=CROPS[b.crop]; if(d<s2&&!b.fd) D.S.add(b); if(d>m2&&!T){")
r("l=d<n2&&ex*ex+ez*ez+dy*dy<n2?0:1; let f=3, s=1;","l=d<n2&&ex*ex+ez*ez+dy*dy<(b.fd?W2[0]:n2)?0:1; let f=3, s=1;")

# 7. people: ways in, work and drill there, a stroll now and then
r("N[c.southIn].adj.push([k,4.5]); }\n  riverFit(c,col); yield* towersFit(c,col);","N[c.southIn].adj.push([k,4.5]); }\n  if(c.l27) net27(c);\n  riverFit(c,col); yield* towersFit(c,col);")
r("function makeCitizen(c,job,fac,x,z,home){","function makeCitizen(c,job,fac,x,z,home,arm){")
r("  if(job==='guard') hold('handR','spear');\n","  if(arm==='bow'){ hold('handL','bow'); hold('spine','quiver'); } else if(arm){ hold('handR','sword'); parts.push({bone:'handL',g:uBox(),c:S.a,slot:'shield',m:MX(0,0,0,1)}); } else if(job==='guard') hold('handR','spear');\n")
r("c.folkQ={i:0,n:c.K.folk,g:0,G:c.guardPosts.slice(0,4),","c.folkQ={i:0,n:c.K.folk,g:0,d:0,D:drillers27(c),G:c.guardPosts.slice(0,4),")
r("m.post=gp; c.folk.push(m); appearMade(t);\n  }\n","m.post=gp; c.folk.push(m); appearMade(t);\n  }\n  while(Q.d<Q.D.length){ if(!folkOk()){ APPEAR.folk.add(c); return; } const t=performance.now(); c.folk.push(drillMade27(c,fac,Q.D[Q.d++],homes,night)); appearMade(t); }\n")
r("  if(m.job==='guard'){\n    const p=m.post;\n","  if(m.st27&&m.threat&&!m.hidden){ m.face=Math.atan2(m.threat.x-m.x,m.threat.z-m.z); m.moving=false; m.path=null; m.goal=null; return; }\n  if(m.job==='guard'&&!m.st27){\n    const p=m.post;\n")
r("if(m.atWork&&(m.job==='smith'||m.job==='farmer'||m.job==='woodcutter')){ m.workT=(m.workT||0)-dt; if(m.workT<=0){ m.workT=rand(0.9,1.7); m.swing=1; } }","if(m.atWork&&(m.job==='smith'||m.job==='farmer'||m.job==='woodcutter'||m.st27)){ m.workT=(m.workT||0)-dt; if(m.workT<=0){ m.workT=m.st27?drillGap27(m):rand(0.9,1.7); m.swing=1; } }")
r("  if(m.pose) unpose(m);\n  let tgt;\n","  if(m.pose) unpose(m);\n  if(m.st27&&m.atWork&&day27()){ m.waitT=rand(20,50); m.face=m.st27.face; return; }\n  let tgt;\n")
r("tav=eve&&m.job!=='child'&&tavernOf(c); if(tav&&r<0.45){","tav=eve&&m.job!=='child'&&tavernOf(c); if(m.st27&&day27()){ m.goal='work'; tgt=m.st27; } else if(tav&&r<0.45){")
r("  const c=m.city, j=m.job, near=(p,s)=>({x:p.x+rand(-s,s),z:p.z+rand(-s,s),face:p.face});\n","  const c=m.city, j=m.job, near=(p,s)=>({x:p.x+rand(-s,s),z:p.z+rand(-s,s),face:p.face}); { const w=work27(m); if(w) return w; }\n")
r("  const r=Math.random(), sp=shopStroll(c); if(sp) return sp;\n","  const r=Math.random(), sp=shopStroll(c)||stroll27(c); if(sp) return sp;\n")

# 8. horses: the town's own in its stable and paddock; wild ones neither come up in a town nor stay in one (in worlds of any age)
r("  innBeasts(dt); innFolkStep();\n","  innBeasts(dt); land27Tick(dt); innFolkStep();\n")
r("if(b===B_PLAINS||b===B_SAVANNA||b===REG_FIELD){ const coat=COATS","if((b===B_PLAINS||b===B_SAVANNA||b===REG_FIELD)&&!cityOf(x,z,30)){ const coat=COATS")
r("    if(dp<F.shy||m.flee>0){ away(F.run,P); return; }\n  } else if(F.chase){","    if(!m.pup&&stray27(m,dt)) return;\n    if(dp<F.shy||m.flee>0){ away(F.run,P); return; }\n  } else if(F.chase){")
r("  // behind each home, as far as its plot goes: a garden bed, a tree, a shed, hay, a bench by the wall\n","  if(GEN>=27) yield* land27(c,col,G,c.kind==='empire'?c.rs23[2]+19:0);\n  // behind each home, as far as its plot goes: a garden bed, a tree, a shed, hay, a bench by the wall\n")
r("  if(!c.v23) cands.sort((p,q)=>p.o-q.o);\n","  if(!c.v23) cands.sort((p,q)=>p.o-q.o); else if(GEN>=27) foot27(c);\n")
r("function cityDecorBlocked(x,z){","function cityDecorBlocked(x,z,turf){")
r("  if(c.foot&&footHit(c,x,z,0.3)) return true;\n  return false;\n","  if(c.foot&&footHit(c,x,z,0.3)) return true;\n  const l=lot27(c,x,z); return turf?l===1:l>0;\n")
r("  if(c.foot&&footHit(c,x,z,0.01,w=>!w.door)) return \"#a0563c\";","  if(c.foot&&footHit(c,x,z,0.01,w=>!w.door&&!w.land)) return \"#a0563c\"; if(tread27(c,x,z)) return \"#8d7650\";")
r("  for(const lx of [Wg.x0+0.45,Wg.x0+1.3,Wg.x1-0.1]) for(let lz=","  for(const lx of [Wg.x0+0.45,Wg.x0+1.3,Wg.x1-0.1].concat(GEN>=27?[Wg.x1+0.4]:[])) for(let lz=")
r("function fits23(c,p,G,b,m,st){","function fits23(c,p,G,b,m,st,yard){")
r("R=c.R, wall=c.K.wallH?WALL23:3, kp=","R=c.R, wall=c.K.wallH?(yard&&GEN>=27?WALL27+0.4:WALL23):3, kp=")
r("  const clear=(b,m,st)=>fits23(c,p,G,b,m,st);","  const clear=(b,m,st)=>fits23(c,p,G,b,m,st,1);")
r("function nearNode(c,x,z){ let b=-1,bd=1e12; const N=c.nodes; for(let i=0;i<N.length;i++){ const d=","function nearNode(c,x,z){ if(c.l27){ const k=node27(c,x,z); if(k>=0) return k; } let b=-1,bd=1e12; const N=c.nodes; for(let i=0;i<N.length;i++){ if(N[i].lot) continue; const d=")
r("const near=c.nodes.filter(n=>{ const d=Math.abs(n.x-m.x)+Math.abs(n.z-m.z); return d>2&&d<14; });","const near=c.nodes.filter(n=>{ const d=Math.abs(n.x-m.x)+Math.abs(n.z-m.z); return d>2&&d<14&&!n.lot; });")
# 9. doors one need not duck under (2.1 m and more), and upstairs rooms of 2.7 m from the boards to the ceiling: in every home, however old its world
r("hh=two?2.266:2.186; L.push({k:'room',","hh=two?2.266:2.28; L.push({k:'room',")
r("w:0.9,c:0.43,hh:2.23,t,f:0.24,v0:0.252,v1:2.222,","w:0.9,c:0.43,hh:2.37,t,f:0.24,v0:0.252,v1:2.362,")
r("hh:2.06,t,f:0.06,v0:0.086,v1:2.05,","hh:2.2,t,f:0.06,v0:0.086,v1:2.19,")
r("[{c:RW.dx,w:1.1,b:-0.1,t:2.2}],0); put(B,box,RW.dx,2.256,RW.z,","[{c:RW.dx,w:1.1,b:-0.1,t:2.294}],0); put(B,box,RW.dx,2.35,RW.z,")
r("us.concat([{c:ostairOf(h).dz,w:0.9,b:g,t:g+2.1}])","us.concat([{c:ostairOf(h).dz,w:0.9,b:g,t:g+2.24}])")
r("put(B,box,-ow/2-0.05,g+2.2,O.dz,","put(B,box,-ow/2-0.05,g+2.34,O.dz,")
r("(2.1+yb)/2,Wg.z1-t/2,0,Wg.dx1-Wg.dx0,yb-2.1,t,wc);","(2.24+yb)/2,Wg.z1-t/2,0,Wg.dx1-Wg.dx0,yb-2.24,t,wc);")
r("put(B,box,(Wg.dx0+Wg.dx1)/2,2.14,Wg.z1+0.02,","put(B,box,(Wg.dx0+Wg.dx1)/2,2.28,Wg.z1+0.02,")
r("S2.x0-0.1+w/2,0.12,d-0.1,FLC,H3)","S2.x0-0.1+w/2,0.1,d-0.1,FLC,H3)"); r("w/2-S2.x0,0.12,S2.zt+d/2-0.05,FLC,H3)","w/2-S2.x0,0.1,S2.zt+d/2-0.05,FLC,H3)")
r("g2-0.06,","g2-0.05,",2); r("g3-0.06,","g3-0.05,",3)
r("w/2-S.x1-0.1,0.12,d-0.1,FLC,H4)","w/2-S.x1-0.1,0.1,d-0.1,FLC,H4)"); r("S.x1+w/2,0.12,S.zt+d/2-0.05,FLC,H4)","S.x1+w/2,0.1,S.zt+d/2-0.05,FLC,H4)"); r("S.x1+w/2,0.12,d/2-S.zb-0.1,FLC,H4)","S.x1+w/2,0.1,d/2-S.zb-0.1,FLC,H4)")
r("ring(g2,0.2,H3);","ring(g2,0.214,H3);"); r("ring(g3,0.2,H4);","ring(g3,0.214,H4);")
r("if(!RI) put(B,box,0,wh-0.06,0,0,ow-0.1,0.12,od-0.1,'#6b4f37',HR);","if(!RI) put(B,box,0,wh-0.05,0,0,ow-0.1,0.1,od-0.1,'#6b4f37',HR);")
r("y1=[0,5.7,8.5,11.3][L], z0=","y1=[0,5.72,8.52,11.3][L], z0=")
r("const u=2.8*i+0.08; if(y>u-0.9) continue;","const u=2.8*i+(i>1?0.1:0.08); if(y>u-0.9) continue;")
r("w:(G.dx1-G.dx0)/2,b:0,t:2.1,s:9,o});","w:(G.dx1-G.dx0)/2,b:0,t:2.24,s:9,o});")

# 10. wide homes: windows all along their walls, and rooms furnished to their ends (long.js)
r("// ---- the plots ----\nconst SAT23=", rd('long.js')+"\n// ---- the plots ----\nconst SAT23=")
r("  return h._win={front,back,left:h.shop==='library'?[]:clear(side,oL)",
  "  if(GEN>=27&&w>=9.6&&h.kind==='house'&&!h.hall){ const q=w/2-HT, e=h.shop?(shopX(h)+1.4+w/2)/2:0; spread27(front,q,3.2,G,e?[[e-w/2,e]]:C&&!C.y?[[C.x,0.7]]:null); spread27(back,q,3.6,G,[[hx,0.95]].concat(h.bench?[[h.benchX,1.0]]:[],h.fl>=3?[[w/2-0.962,0.9]]:[])); }\n"
  "  return h._win={front,back,left:h.shop==='library'?[]:clear(side,oL)")
r("    return [[U(-ow*0.3,y),U(0,y),U(ow*0.3,y)],[U(hx+b,y)],", "    return [past27(h,C,y,(wide27(h)?[-0.36,-0.2,0,0.2,0.36]:[-0.3,0,0.3]).map(k=>U(k*ow,y))),[U(hx+b,y)],")
r("for(const x of ow>6.5?[-ow*0.24,ow*0.24]:", "for(const x of wide27(h)?[-ow*0.3,0,ow*0.3]:ow>6.5?[-ow*0.24,ow*0.24]:")
r("  if(h.shop) out.push(...workshop(h).L);\n  return out;\n}", "  if(h.shop) out.push(...workshop(h).L);\n  if(GEN>=27&&h.kind==='house'&&!h.own) stock27(h,{out,T,fits,put,lay,top,V});\n  return out;\n}")
r("add('gbed',L,0.15*h.w,D-1.305,PI,","add('gbed',L,bedX27(h),D-1.305,PI,"); r("spot(L,0.15*h.w,D-2.75);","spot(L,bedX27(h),D-2.75);"); r("put('crate',1,[[1,0.15*h.w,D-2.75,Q]],1);","put('crate',1,[[1,bedX27(h),D-2.75,Q]],1);"); r("at(h,'bed',0.15*h.w,h.d/2-2.78);","at(h,'bed',bedX27(h),h.d/2-2.78);")
# (a shallow home's side window upstairs makes way for the cross wall that meets the side there)
r("const l=[], q=[], S=two&&stairOf(h), S2=stairOf2(h), run=(A,B)=>[(A+B)/2,Math.abs(A-B)/2];","const l=[], q=[], S=two&&stairOf(h), S2=stairOf2(h), run=(A,B)=>[(A+B)/2,Math.abs(A-B)/2]; if(GEN>=27&&RW&&L===1){ l.push([RW.z,0.2]); q.push([RW.z,0.2]); }")
# (every fifth home in turn, for each citizen: in a town whose homes are a multiple of five that was the same fifth of them over and over)
r("home=homes[(i*5)%homes.length], n=c.nodes","home=homes[(i*(homes.length%5?5:homes.length%7?7:11))%homes.length], n=c.nodes")
# (a door has you step out of its way from where you stood a moment ago: come from afar in between, by a journey or waking at home, that was the place you had left, and it drew you back there)
r("X.last=null; X.t=0; } X.t-=dt; if(X.t<=0||","X.last=null; X.t=0; } if(!((P.x-X.px)**2+(P.z-X.pz)**2<9)){ X.px=P.x; X.pz=P.z; } X.t-=dt; if(X.t<=0||")
# (rafters.test on the larger homes: a tall stack's foot leaned out through the chimney breast in front of it; in a home less than 8 m deep the sill hid a roof window from below: it sits a little further down the slope)
r("lean=0.025*(hv<0.5?1:-1)","lean=Math.min(0.025,0.09/H1)*(hv<0.5?1:-1)")
r("y=homeEaves(h)+(od*0.55+0.4)*0.32, z=od/4+0.25;","k=GEN>=27&&od<8?0.25:0, y=homeEaves(h)+(od*0.55+0.4)*(0.32-2*k/od), z=od/4+0.25+k;")
# (for some looks the tallest sleepers came up to 1.5 cm through a carved bed's quilt, in every world: it lies 12 mm higher over them)
r("h._cv={k:b.k==='bed'?'cover':'gcover',L:0,x:b.x,y:b.y,z:b.z,","h._cv={k:b.k==='bed'?'cover':'gcover',L:0,x:b.x,y:b.y+(b.k==='bed'?0:0.012),z:b.z,")
# (the wider test files on a new world: a haystack on a steep bank had air under it; a strut of a balcony beside a wide door came to stand 3 mm inside the balcony's side; the lowest courses of the breast in the roof stood 2 mm before the breast below)
r("if(c.hl25&&FLAT25.has(t)&&!flat25(c.x+x,c.z+z,ry,hx,hz)) return false;","if(c.hl25&&FLAT25.has(t)&&!flat25(c.x+x,c.z+z,ry,hx,hz)) return false; if(GEN>=27&&c.hl25&&t==='hay'&&!flat25(c.x+x,c.z+z,ry,0.35,0.35)) return false;")
r("if(Math.abs(x)<1.16) put(B,bitOf('balstrut'","if(Math.abs(x)<1.16) x=clamp(x,-1.14,1.14); if(Math.abs(x)<1.16) put(B,bitOf('balstrut'")
r("col(S,x-0.402-k*0.004,x+0.402+k*0.004,back,","col(S,x-0.405-k*0.004,x+0.405+k*0.004,back,")
r("col(S,x-0.416,x+0.416,back,zf,y,undefined,'u');","col(S,x-0.418,x+0.418,back,zf,y,undefined,'u');")
# (standing before a stable you looked down into its lower half doors, whose boards had no top; in every world)
r("S.stick([x0+w*(i+0.5),y0,z],[x0+w*(i+0.5),y1,z],w-0.008,0.05,sd+i*3,'az'); }, bz=","S.stick([x0+w*(i+0.5),y0,z],[x0+w*(i+0.5),y1,z],w-0.008,0.05,sd+i*3,f?'a':'az'); }, bz=")
r("bd(x-0.64,x+0.64,0.28,1.36,2.45,0,q*11+2)","bd(x-0.64,x+0.64,0.28,1.36,2.45,1,q*11+2)")
# (cuts.test.mjs on a new world: what stands by a home or in its yard keeps clear of what a larger home, a hall or a cathedral reaches out with)
# a cart's shafts reach a metre past its bed: they need free ground too; two haystacks do not lean into each other
r("    if(c.hl25&&FLAT25.has(t)&&!flat25(","    if(GEN>=27&&t==='cart'&&!clear(box23(x+1.95*cs,z-1.95*sn,ry,0.7,0.6),0.25,0.2)) return false; if(GEN>=27&&t==='hay'&&c.outsk.some(o=>o.t==='hay'&&Math.abs(o.x-c.x-x)<2.6&&Math.abs(o.z-c.z-z)<2.6)) return false;\n    if(c.hl25&&FLAT25.has(t)&&!flat25(")
# a water butt stands where its pipe comes down beside no shutter and its barrel before no footing of the house: if not at the first corner, then at another
r("function* yards23(c,col){","const butt27=(h,s,lz,gy)=>{ if(h.y-gy>0.04) return false; if(h.shop==='tavern') return true; const W=homeWins(h), k=s<0?2:3; for(const L of [s<0?W.left:W.right,...W.up.map(u=>u&&u[k])]) for(const o of L||[]) if(Math.abs(o.c-lz)<o.w/2+0.55) return false; return true; };\nfunction* yards23(c,col){")
r("if(q()<0.42){ const s=q()<0.5?-1:1, fz=q()<0.6?1:-1, lz=fz*(d/2-0.5), cs=","if(q()<0.42){ const s0=q()<0.5?-1:1, f0=q()<0.6?1:-1; for(const [s,fz] of GEN>=27?[[s0,f0],[s0,-f0],[-s0,f0],[-s0,-f0]]:[[s0,f0]]){ const lz=fz*(d/2-0.5), cs=")
r("if(side(s)&&e>1.6) wallPiece(h,'wbutt',lx,lz,s*Math.PI/2,0.36,0.36,{e},1.0); }","if(side(s)&&e>1.6&&(GEN<27||butt27(h,s,lz,gy))&&wallPiece(h,'wbutt',lx,lz,s*Math.PI/2,0.36,0.36,{e},1.0)) break; } }")
# a home's eaves give way before the roof of a market hall or a guild's house as they do before another home's (in every world)
r("    else if(h.kind==='cathedral') add(h,h.x,h.z,h.ry,h.y,{ap:2.4},","    else if(h.kind==='markethall'){ const X=0.538*(h.w+1.4), Z=0.575*(h.d+1.4); add(h,h.x,h.z,h.ry,h.y,{},[{x0:-X,x1:X,z0:-Z,z1:Z,lo:()=>3.9,hi:(x,z)=>4.6+3.3*Math.max(0,1-Math.abs(z)/Z)}]); }\n    else if(h.kind==='guild') add(h,h.x,h.z,h.ry,h.y,{},[{x0:-h.w/2-1.4,x1:h.w/2+1.4,z0:-h.d/2-0.1,z1:h.d/2+0.35,lo:()=>4.6,hi:()=>8}]);\n    else if(h.kind==='cathedral') add(h,h.x,h.z,h.ry,h.y,{ap:2.4},")
# from the street one looked up between a roof window's side wall and the boards of its little roof, 6 cm of nothing, at the back of the tiles; and past the lower corner of a ridge tile
r("const x=o.x+s*0.6, zr=back(x,y1+0.06), Z=[0,1,2,3,4].map(i=>s>0?z1+(zr-z1)*i/4:zr+(z1-zr)*i/4); S.strip(Z.map(z=>[x,y1,z]),Z.map(z=>[x,lo(x,z),z])); }","const x=o.x+s*0.6, zr=back(x,y1+0.06), Z=[0,1,2,3,4].map(i=>s>0?z1+(zr-z1)*i/4:zr+(z1-zr)*i/4); S.strip(Z.map(z=>[x,y1,z]),Z.map(z=>[x,lo(x,z),z])); const yt=y1+0.07, U=[o.z+0.48,zr,back(x,yt+0.06)]; if(s<0) U.reverse(); S.strip(U.map(z=>[x,yt,z]),U.map(z=>[x,clamp(R.Y(x,z)-0.06,y1,yt),z])); }")
r("const D=U.map((p,j)=>[p[0],p[1]-(i===0||i===m-1?0.1:0.045),p[2]]);","const D=U.map((p,j)=>[p[0],p[1]-(i===0||i===m-1?0.1:0.045),p[2]*(j===0||j===4?0.97:1)]);")
# (a cathedral's buttresses and its rounded end reach past its plot: no fence, tree or yard piece there)
r("  for(const h of c.houses) keep23(G,box23(h.x-c.x,h.z-c.z,h.ry,h.w/2,h.d/2));","  for(const h of c.houses) if(GEN>=27&&h.kind==='cathedral'){ const q=rotL(h.x,h.z,h.ry,0,-1.1); keep23(G,box23(q[0]-c.x,q[1]-c.z,h.ry,9.3,15.1)); } else keep23(G,box23(h.x-c.x,h.z-c.z,h.ry,h.w/2,h.d/2));")
# (townwork.test.mjs: a person's push out of the buildings threw away 100 bytes for every box filed in their square of a town, each number of it read anew from the box; with fences and trees there are more of them. The squares keep where each box stands and how far it reaches as plain numbers, and only a box within reach is asked. COLV27: moves on whenever a box is filed, moved or let go)
r("function addCol(c,w){\n","let COLV27=0;\nfunction cellPush27(e,L){ const n=L.length; let q=L.q; if(L.qv!==COLV27){ if(!q||q.length!==n*3) q=L.q=new Float64Array(n*3); for(let i=0;i<n;i++){ const w=L[i], b=w.br||3; q[i*3]=w.x; q[i*3+1]=w.z; q[i*3+2]=b*b; } L.qv=COLV27; }\n  let x=e.x, z=e.z; for(let i=0;i<n;i++){ const dx=x-q[i*3], dz=z-q[i*3+1]; if(dx*dx+dz*dz>q[i*3+2]) continue; collideW(e,L[i]); x=e.x; z=e.z; } }\nfunction addCol(c,w){\n  COLV27++;\n")
r("  if(CITIES.length){ const L=cityColsAt(e.x,e.z); if(L) for(const w of L) collideW(e,w); }\n","  if(CITIES.length){ const L=cityColsAt(e.x,e.z); if(L) cellPush27(e,L); }\n")
r("if(c.cols.length){ const old=new Set(c.cols);","if(c.cols.length){ COLV27++; const old=new Set(c.cols);")
r("P.slice(1).forEach(p=>col(set(Object.assign({},w,{fx:1}),p))); set(w,P[0]); }","P.slice(1).forEach(p=>col(set(Object.assign({},w,{fx:1}),p))); set(w,P[0]); COLV27++; }")
