# The well one can look down, barrels of staves, stacked logs, haystacks and thatch from below (parts/yard2.js)
# (the owner, 29 December: "There's no way to actually look down the well. It doesn't look realistic", "It just looks like a random circle",
# "I really don't love all these simple assets that you make")
r("function pushOut(", rd('yard2.js')+"\nfunction pushOut(")

# ---- the well ----
r("""function wellParts(B,put){
  put(B,CGEO.cyl,0,0.5,0,0,1.1,1,1.1,'#9a958b'); put(B,CGEO.cyl,0,0.97,0,0,0.8,0.07,0.8,'#11262a');   // (v117) dark water inside a stone rim, not a bright blue lid
  for(const sx of [-1,1]) put(B,CGEO.box,sx*0.95,1.2,0,0,0.16,2.4,0.16,'#6b4f37');
  put(B,CGEO.prismO,0,2.35,0,Math.PI/2,1.5,0.8,2.5,'#7a5236'); put(B,CGEO.box,0,1.9,0,0,1.8,0.08,0.08,'#4a3a2c');
}
""", "")
r("inst(WIN_MAT); mesh(FARL.mat);", "inst(WIN_MAT); inst(WELL_MAT); mesh(FARL.mat);")
r("furnTick(dt); winsTick(dt); doorsDraw(dt);", "furnTick(dt); winsTick(dt); wellTick(dt); doorsDraw(dt);")
r("for(const o of g.outsk) if(o.t==='sacks') see(o,o.x,P.y-1.5,o.z,sackSet); };", "for(const o of g.outsk) if(o.t==='sacks') see(o,o.x,P.y-1.5,o.z,sackSet); if(g.well&&g.well.y!==undefined) see(g.well,g.well.x,g.well.y+0.9,g.well.z,wellSet); };")
# (leaning over it: your eyes go out over the coping, and may look further down than elsewhere)
r("lp=clamp(cam.pitch-0.35,-0.95,0.9), fx=", "lean=wellLean(dt), lp=clamp(cam.pitch-0.35,-0.95,0.9)+lean*0.5*smooth(0.8,1.25,cam.pitch), fx=")
r("ex=player.x+fx*0.08-(q?Math.sin(q.face)*0.12:0), ez=player.z+fz*0.08-(q?Math.cos(q.face)*0.12:0);", "ex=player.x+fx*0.08*(1-lean)+WELLV.dx-(q?Math.sin(q.face)*0.12:0), ez=player.z+fz*0.08*(1-lean)+WELLV.dz-(q?Math.cos(q.face)*0.12:0);")
r("const y0=player.y+1.82+(player.riding&&player.riding.kind!=='dragon'?1.05:0)", "const y0=player.y+1.82-0.2*lean+(player.riding&&player.riding.kind!=='dragon'?1.05:0)")
r("FPON=(fpIn||((CAMV.fp||CAMV.always)", "FPON=(fpIn||wellLook()||((CAMV.fp||CAMV.always)")
r("  if(sawSt) sawActs(acts,sawSt);\n", "  if(sawSt) sawActs(acts,sawSt); else if(stn&&stn.kind==='well') wellActs(acts);\n")

# ---- bark runs along a log, whichever way the log lies (its picture's ridges run across the picture) ----
r("else if(kind>1.5){ L=15.0; keep=0.6; bump=1.5; sRough=0.95; u=q*0.95+hs*7.0; g0=s0*0.95; g1=s1*0.95; }", "else if(kind>1.5){ L=15.0; keep=0.6; bump=1.5; sRough=0.95; float bk=1.15; u=q.xy*bk+hs*7.0; g0=s0*bk; g1=s1*bk; }")

# ---- straw: hay's stalks lie across each other, and a roof seen from below has its own (5.0 a roof, 5.125 hay, 5.25 from below) ----
r("float k=floor((vSurf-(vSurf>4.5?5.0:4.0))*32768.0+0.5), ev=mod(k,8.0)", "float k=mod(floor((vSurf-(vSurf>4.5?5.0:4.0))*32768.0+0.5),4096.0), ev=mod(k,8.0)")
r("else { L=13.0; sc=0.5; keep=0.2; bump=1.6; sRough=0.95; }", "else { L=13.0; sc=0.5; keep=0.2; bump=1.6; sRough=0.95; if(vSurf>5.12){ sc=vSurf<5.25?1.0:1.35; keep=0.3; bump=vSurf<5.25?1.5:1.1; } }")
r("  vec3 a=textureGrad(tA,vec3(u,L),g2.xy,g2.zw).rgb, n=textureGrad(tN,vec3(u,L),g2.xy,g2.zw).rgb, c;\n", """  vec3 a=textureGrad(tA,vec3(u,L),g2.xy,g2.zw).rgb, n=textureGrad(tN,vec3(u,L),g2.xy,g2.zw).rgb, c;
  float lay=0.0; if(vSurf>5.12){ vec3 m=sqrt(tMean[13]);
    if(vSurf<5.25){ mat2 R2=mat2(0.80,0.60,-0.60,0.80); vec2 w=R2*u*1.07+0.37; vec4 gw=vec4(R2*g2.xy,R2*g2.zw)*1.07; lay=smoothstep(0.44,0.60,vnz(uv*vec2(6.5,3.1)+7.0)*0.7+vnz(uv*17.0)*0.3); a=mix(a,textureGrad(tA,vec3(w,L),gw.xy,gw.zw).rgb,lay); vec3 n2=textureGrad(tN,vec3(w,L),gw.xy,gw.zw).rgb; n2.xy=(n2.xy-0.5)*R2+0.5; n=mix(n,n2,lay); a=mix(m,a,0.72); }
    else a=mix(m,a,0.55); }
""")
r("  else c=tinted(a,L,col*col,keep)*(0.8+0.4*mac);\n", """  else if(vSurf>5.12){ c=tinted(a,L,col*col,keep)*(0.92+0.16*mac);
    if(vSurf<5.25) c*=0.80+0.40*vnz(uv*vec2(3.1,1.3)+19.0);
    else { // bundles of it side by side, each a hand wide, their stalks running down the roof; the light comes in from the edge
      float b=uv.x/0.19+0.35*(vnz(uv*vec2(1.7,0.9)+3.0)-0.5), id=floor(b), f=b-id-0.5, e=smoothstep(0.30,0.5,abs(f)); c*=(0.86+0.28*h21(vec2(id,7.0)))*(1.0-0.42*e); n.x=clamp(n.x+f*0.55,0.0,1.0); } }
  else c=tinted(a,L,col*col,keep)*(0.8+0.4*mac);
""")

# ---- thatch from below: straw down the slope at its own scale, on battens and rafters. (It was the edge's own picture, which stood still there and was drawn out into streaks) ----
r("lay=(q,k)=>m=>[k,k+1].map(j=>{ const p=SD[q][j][m], r=run[q&1][j];", "lay=(q,k)=>o.low&&k===n-2?m=>[k,k+1].map(j=>o.low(SD[q][j][m][0],SD[q][j][m][2],0,0,q===2)):m=>[k,k+1].map(j=>{ const p=SD[q][j][m], r=run[q&1][j];")
r("const a=roofShell(), lay=roofLay(R.Y,X,Z,5,sd); roofCover(a,{Y:R.Y,X,Z,E,V:E,in:IN,ridge:true,soft:true,lay}); if(R.open) roofUnder(a,R,s,0.23*k,X,Z,(A,B,q)=>m=>[lay(A[m][0],A[m][2],0,0,q<0),lay(B[m][0],B[m][2],0,0,q<0)]); g.skin=a.geo('straw'+key);",
  "const a=roofShell(), lay=roofLay(R.Y,X,Z,5,sd), low=roofLay(R.Y,X,Z,5.25,sd); roofCover(a,{Y:R.Y,X,Z,E,V:E,in:IN,ridge:true,soft:true,lay,low}); if(R.open) roofUnder(a,R,s,0.23*k,X,Z,(A,B,q)=>m=>[low(A[m][0],A[m][2],0,0,q<0),low(B[m][0],B[m][2],0,0,q<0)]); g.skin=a.geo('straw'+key);\n    if(k>0.6){ const b=roofShell(), c=roofShell(); strawBattens(b,c,R,s,k,X,Z,sd); g.feet=b.geo('batten'+key,true); g.tie=yNear(c.geo('tie'+key)); g.tie.userData.wd=undefined; }")
r("if(G.feet&&G.feet.index.count) put(B,G.feet,x,y,z,ry,1,1,1,wood,hid); PSURF=p0; }", "if(G.feet&&G.feet.index.count) put(B,G.feet,x,y,z,ry,1,1,1,straw?shade(wood,1.25):wood,hid); if(G.tie&&G.tie.index.count){ PSURF=0; put(B,G.tie,x,y,z,ry,1,1,1,'#5a4a33',hid); } PSURF=p0; }")

# ---- barrels, woodpiles, hay: in the yards ----
cut("    case 'woodpile': { B=M4()", "    case 'wbutt':", "    case 'woodpile': { B=M4().multiplyMatrices(B,TRS(0,0,0.1,0,1,1,1)); putPile(o,B,put); break; }\n")
r("put(B,CGEO.barrel,0,0.14,0,0.3,0.66,0.785,0.66,'#8a6440');\n      for(const y of [0.3,0.72]) put(B,CGEO.cyl8,0,0.14+y,0,0,0.322,0.035,0.322,'#3a3530');", "{ const p0=PSURF; PSURF=2; put(B,tunG(true),0,0.14,0,0.3,0.66,0.785,0.66,'#80603f'); PSURF=0.3; put(B,tunHoops(),0,0.14,0,0.1,0.66,0.785,0.66,YC.iron); PSURF=0.2; put(B,CGEO.cyl,0,0.72,0,0,0.27,0.02,0.27,'#1b2524'); PSURF=p0; }")
r("""const q=mulberry(((o.x*53)^(o.z*67)^0x51)>>>0);
      for(const [x,z,s] of [[0.12,0.04,1],[-0.48,-0.02,0.9],[0.63,-0.07,0.72]]){ put(B,CGEO.barrel,x,0,z,q()*6,0.6*s,0.82*s,0.6*s,['#8a6440','#7d5a3a','#946c46'][Math.floor(q()*3)]); for(const y of [0.22,0.6]) put(B,CGEO.cyl8,x,y*0.82*s,z,0,0.292*s,0.034,0.292*s,'#3a3530'); }""",
  """const p0=PSURF; for(const [x,z,s,y,a,k,g] of tunsOf(o)){ PSURF=2; put(B,tunG(),x,y+0.01,z-0.06,a,0.575*s,0.77*s,0.575*s,TUN_C[k]); if(y-g>0.02){ PSURF=1; put(B,box,x,(y+g)/2-0.05,z-0.06,a,0.5*s,y-g+0.1,0.5*s,'#8f8a80'); } } PSURF=p0;""")
r("if(g.well&&g.well.y!==undefined) see(g.well,g.well.x,g.well.y+0.9,g.well.z,wellSet); };", "if(g.well&&g.well.y!==undefined) see(g.well,g.well.x,g.well.y+0.9,g.well.z,wellSet); if(g.bwell) see(g.bwell,g.bwell.x,g.bwell.y+0.9,g.bwell.z,wellSet);\n    if(g.outsk) for(const o of g.outsk) if(o.t==='barrels') see(o,o.x,P.y-1.5,o.z,tunSet); for(const h of g.houses) if(h.wing){ const o=wingTun(h); see(o,o.x,o.y+0.4,o.z,tunSet); } };")
r("""    case 'hay': { const v=Math.floor(q()*3), s=0.94+q()*0.14, h=0.92+q()*0.2; P(5,YD.hay(v),q()<0.5?YC.hay:YC.hay2,0,0,0,0,0,s,h,s); P(0,YD.straws(v),YC.straw,0,0,0,0,0,s,h,s); P(2,yWood('haypole',S=>yRod(S,[[0,1.2,0],[0.01,1.86,0.008]],[0.026,0.021],7,4,{no:'a'})),YC.oak,0,(h-1)*1.3,0);
      if(q()<0.45){ const a=q()*6.28; P(2,YD.fork(),YC.elm,Math.sin(a)*0.8*s,2.42*h,Math.cos(a)*0.8*s,a,Math.PI+0.36); } return true; }""", "    case 'hay': putHay(P,q,o); return true;")
s=s.replace("K.P(5,hayHeap(","K.P(5,hayPile(").replace("S.bit(hayHeap(0),-1.72,F,-0.98,0.3,0.92,1.15,0.86,YC.hay,5)","S.bit(hayPile(0),-1.72,F,-0.98,0.3,0.92,1.15,0.86,HAY_C[0],5)").replace("S.bit(hayHeap(1),-0.72,F,-1.3,1.2,0.56,0.55,0.52,YC.hay2,5)","S.bit(hayPile(1),-0.72,F,-1.3,1.2,0.56,0.55,0.52,HAY_C[1],5)")

# ---- a home's workshop wing: its firewood in a crib against the wall, its barrel ----
r("""    for(let i=0;i<3;i++) for(let j=0;j<3-i;j++) put(B,CGEO.log,Wg.x1-t-0.175-j*0.245-i*0.1225,0.176+i*0.21,wingPile(Wg)+((i*3+j)%3-1)*0.03,0,0.12,1.0,0.12,'#6b5038',0,Math.PI/2);
    put(B,CGEO.cyl,Wg.x0+0.45,0.4,Wg.z1-0.9,0,0.27,0.8,0.27,'#8a6040');""", """    putStack(put,B,woodStack('wing'+(Math.abs(Math.round(h.x*3+h.z*5))%3),0.62,0.60,0.96,0.055,0.098,{whole:0.5,n:12,stakes:[-1],foot:0,back:true}),Wg.x1-t-0.355,WFLR,wingPile(Wg));
    { const p0=PSURF; PSURF=2; put(B,tunG(),Wg.x0+0.45,WFLR+0.01,Wg.z1-0.9,1,0.565,0.76,0.565,TUN_C[0]); PSURF=p0; }""")
r("CGEO.log=new THREE.CylinderGeometry(1,1,1,9); CGEO.log.userData.log=true;", "CGEO.log=(()=>{ const n=12, g=new THREE.CylinderGeometry(1,1,1,n), p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); if(x*x+z*z<0.01) continue; const a=Math.round(Math.atan2(z,x)/6.283185*n+n)%n, k=(1-0.055*(0.5+0.5*Math.sin(a*1.0472+1))-0.05*((a*7+3)%5)/4)*(p.getY(i)>0?0.965:1); p.setX(i,x*k); p.setZ(i,z*k); } return g; })(); CGEO.log.userData.log=true;")

# ---- logs elsewhere: a camp's timber laid so that each log lies on two (its own numbers, so nothing else of the camp moves), a tavern's firewood ----
r("""for(let j=0;j<rows;j++) for(let i=0;i<n-j;i++){ const b=(i-(n-1-j)/2)*2*r*1.02, e=(q()-0.5)*0.14, u=at(-l/2+e,b), v=at(l/2+e,b), k=r*(0.9+q()*0.09), up=r+j*r*1.74; K.log([u[0],Y(-l/2)+up,u[1]],[v[0],Y(l/2)+up,v[1]],k); }""",
  """const T=logRows(-n*r,n*r,0,r*(2.05+1.74*(rows-1)),r*0.80,r*1.02,mulberry((Math.round(x*17)^Math.round(z*31)^n*77)>>>0),true); let m=0; const one=(p,e,c)=>{ const u=at(-l/2+e,p[0]), v=at(l/2+e,p[0]); K.log([u[0],Y(-l/2)+p[1],u[1]],[v[0],Y(l/2)+p[1],v[1]],p[2],c); };
      for(let j=0;j<rows;j++) for(let i=0;i<n-j;i++){ const e=(q()-0.5)*0.14; q(); if(T[m]) one(T[m++],e); else q(); } for(;m<T.length;m++) one(T[m],0.05*Math.sin(m*5),BWOOD.bark[m&3]);""")
r("n=Math.floor((x1-x0)/0.125); for(let j=0;j<4;j++) for(let i=0;i<n-(j%2);i++){ const v=hash2(i*7,j*13,Math.round(h.x*3)), r=0.052+v*0.009; put(B,CGEO.log,x0+0.0625+(i+(j%2)*0.5)*0.125,FLOOR_TOP()+0.062+j*0.108,-D+0.53+(v-0.5)*0.03,0,r,0.42,r,v<0.5?'#6b5038':'#5f4834',0,Q); } }",
  "w=Math.floor((x1-x0)/0.125)*0.125; if(w>0.3) putStack(put,B,woodStack('tav'+Math.round(w*100),w,0.47,0.42,0.045,0.067,{whole:0.5,n:10,bear:0}),(x0+x1)/2,FLOOR_TOP()+0.002,-D+0.53); }")
r("K.log([x,K.low(x,z,0.25)-0.15,z],[x,y,z],0.27);", "K.log([x,K.low(x,z,0.25)-0.15,z],[x,y,z],0.27); K.P(0,blockG()[2],'#4a3826',x,y-0.43,z,0.4,0,1.45,1,1.45);")

# ---- the great capital's bailey has such a well too ----
r("    { const wx=-H*0.22, wz=(ZW+H-th)/2+0.6; C(wx,0.5,wz,1.1,1.0,st2); C(wx,0.98,wz,0.85,0.06,'#4a6f8a'); for(const q of [-1,1]) B(wx+q*1.0,1.5,wz,0.16,2.0,0.16,wood); B(wx,2.5,wz,2.4,0.16,0.3,wood); P.push({g:CGEO.prismO,m:TRS(wx,2.6,wz,0,2.8,0.9,1.6),c:'#7a5236'}); bx(wx,wz,1.1,1.1,undefined,1.1); }",
  "    { const wx=-H*0.22, wz=(ZW+H-th)/2+0.6; bwell={x:wx,z:wz}; wellParts(TRS(wx,0,wz,0,1,1,1),(b,g,x,y,z,ry,sx,sy,sz,c,hid,rx)=>P.push({g,m:M4().multiplyMatrices(b,TRS(x,y,z,ry,sx,sy,sz,rx)),c,surf:PSURF})); bx(wx,wz,1.1,1.1,undefined,1.1); }")
r("  if(NP){\n    const wallH=Math.max(6.5,wh*0.72)", "  let bwell=null; if(NP){\n    const wallH=Math.max(6.5,wh*0.72)")
r("floors,ramps,rooms,stations,throne:{x:0,z:tz+2.2+KZ}", "floors,ramps,rooms,stations,bwell,throne:{x:0,z:tz+2.2+KZ}")
r("    t.city.throne={x:t.x+kp.throne.x,", "    t.city.bwell=kp.bwell?{x:t.x+kp.bwell.x,y:t.y,z:t.z+kp.bwell.z}:null; t.city.throne={x:t.x+kp.throne.x,")

# (straw's picture reached its end on the way round the eaves' edge, and its last hand's breadth was drawn out into streaks)
r("Lu=X[X.length-1]-X[0]+0.9, Lv=Math.max(...arc)+0.45,", "eo=base>=5?0.8:0.45, Lu=X[X.length-1]-X[0]+2*eo, ed=base>=5?0.75:0.4, Lv=Math.max(...arc)+ed+0.05,")
r("by((x-X[0]+0.45+(du||0))/su),by((arc[q]-l+0.4-(dv||0))/sv)]; }; }", "by((x-X[0]+eo+(du||0))/su),by((arc[q]-l+ed-(dv||0))/sv)]; }; }")

# ---- barrels and logs in what is built of plain shapes, and in the castle's cellars ----
r("const bbBarrel=(b,x,z,c)=>{ b.put(CGEO.cyl,x,0.45,z,0.36,0.9,0.36,0,c||'#7a5a3a'); b.put(CGEO.cyl,x,0.62,z,0.38,0.06,0.38,0,'#4a4a50'); };", "const bbBarrel=(b,x,z,c)=>{ b.put(tunG(),x,0,z,0.72,0.9,0.72,x*3+z,c||'#7a5a3a'); b.put(tunHoops(),x,0,z,0.72,0.9,0.72,0,'#4a4a50'); };")
r("b.put(CGEO.cyl,p[0],0.25+row*0.44,p[1],0.23,0.23,2.6,ry||0,'#6b4f37');", "b.put(CGEO.log,p[0],0.245+row*0.432,p[1],0.249,0.249,2.6,ry||0,'#6b4f37');")
r("P.push({g:CGEO.cyl,m:TRS(x,0.5,z,0,0.38,1.0,0.38),c:'#7a5a3a'});", "P.push({g:tunG(),m:TRS(x,0,z,x*3+z,0.74,1.0,0.74),c:'#7a5a3a',surf:2},{g:tunHoops(),m:TRS(x,0,z,0,0.74,1.0,0.74),c:'#4d4842',surf:0.3});")
