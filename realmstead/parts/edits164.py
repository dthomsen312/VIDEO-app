# Towers and walls you can climb (task 146; parts/towers.js, parts/walls.js). The owner on 28 December: "I can see through the towers that
# surround the walls from the bottom of them ... add a ladder from the very bottom on the ground. That connects to the walkway, and then from the
# walkway another ladder that brings you to the top of the tower ... there should not be an invisible layer between where the player is and where
# the guard is", "I don't really love the triangle peaks ... get rid of them. Instead, I want flags on the outside of the walls with whatever
# color the kingdom is that they're representing."

# ---- 1: the towers' shapes, ladders, cloths and flags, what holds you in them, and the climbing ----
r('function* cityMeshGen(',rd('towers.js')+'\nfunction* cityMeshGen(')

# ---- 2: fitted to a town once its plan stands. A stretch's breastwork and rail know their stretch: they fall with it (a wall broken in a siege
# was drawn as rubble, but these two still barred the way through it) ----
r("ramps:[],stations:null});\n  const col=w=>addCol(c,w);","ramps:[],stations:null,lads:[]});\n  const col=w=>addCol(c,w);")
r("hx:sl/2+0.05,hz:0.1,hi:TOP+0.95,city:c,br:3}); }","hx:sl/2+0.05,hz:0.1,hi:TOP+0.95,city:c,br:3,of:sg,rl:1}); }")
r("hx:sl/2+0.05,hz:0.24,hi:TOP+1.1,city:c,br:3});   // the outer breastwork","hx:sl/2+0.05,hz:0.24,hi:TOP+1.1,city:c,br:3,of:sg});   // the outer breastwork")
r("hx:len/2+0.05,hz:0.1,hi:TOP+0.95,city:c,br:3});","hx:len/2+0.05,hz:0.1,hi:TOP+0.95,city:c,br:3,of:sg,rl:1});")
r("hx:len/2+0.05,hz:0.24,hi:TOP+1.1,city:c,br:3});   // the outer breastwork","hx:len/2+0.05,hz:0.24,hi:TOP+1.1,city:c,br:3,of:sg});   // the outer breastwork")
r("N.push({x:c.court.x,z:c.court.z,adj:[[c.southIn,4.5]]}); N[c.southIn].adj.push([k,4.5]); }\n}","N.push({x:c.court.x,z:c.court.z,adj:[[c.southIn,4.5]]}); N[c.southIn].adj.push([k,4.5]); }\n  yield* towersFit(c,col);   // (edits164)\n}")
r("  if(w.off||(w.seg&&w.seg.broken)) return;\n","  if(w.off||(w.seg&&w.seg.broken)||(w.of&&w.of.broken)||(w.mob&&e===player)) return;\n")
r("    const ey=e.y!==undefined?e.y:e.y0;\n    if(ey!==undefined){","    const ey=e.y!==undefined?e.y:e.y0;\n    if(w.tw&&towerHold(e,w,dx,dz,ey)) return;   // (edits164) a tower's room and its top hold you by their shape\n    if(ey!==undefined){")
# (a siege ladder goes up beside the realm's own)
r("  let ok=!c.gates.some(q=>Math.hypot(q.x-sg.x,q.z-sg.z)<9)&&","  let ok=!sg.ld&&!c.gates.some(q=>Math.hypot(q.x-sg.x,q.z-sg.z)<9)&&")
# (the archers of a square town's corners stand on its wall's own level now)
r("perch:w.top!==undefined?w.top+2.95:w.y+w.h+0.15,archer:true","perch:w.top!==undefined?w.top+(w.corner?0.01:2.95):w.y+w.h+0.15,archer:true")

# ---- 3: climbing with the keys you walk with ----
r("  const len=Math.hypot(mx,mz), sprint=keys.ShiftLeft||keys.ShiftRight;\n  // deeper","  if(rungStep(dt,mx,mz)) mx=mz=0;   // (edits164) on a ladder your keys climb it\n  const len=Math.hypot(mx,mz), sprint=keys.ShiftLeft||keys.ShiftRight;\n  // deeper")
r("  if(player.onLad&&player.onLad.k){ player.climbing=true; player.face=player.onLad.fc; }   // (edits124) on the rungs or the rope\n","  if(player.onLad&&player.onLad.k){ player.climbing=true; player.face=player.onLad.fc; }   // (edits124) on the rungs or the rope\n  if(player.rung) rungPin(dt);   // (edits164)\n")
r("  else if(spaceNow&&player.grounded&&!swimming&&!steepHere&&!player.sliding){","  else if(spaceNow&&player.grounded&&!player.rung&&!swimming&&!steepHere&&!player.sliding){")
r("(headBlocked(player.x,player.y,player.z,1.85)||blockHead(player.x,player.y,player.z,0.42))){ player.y-=player.vy*dt; player.vy=0; }","(headBlocked(player.x,player.y,player.z,1.85)||blockHead(player.x,player.y,player.z,0.42)||towerCeil(player))){ player.y-=player.vy*dt; player.vy=0; }")
# (your figure climbs at your own pace, down as well as up)
r("ts=clamp(R.climbV/1.5,0,1.6);","ts=clamp(R.climbV/1.5,-1.6,1.6);")
r("R.climbLean=S?S.ln:undefined; }   // (edits124)","R.climbLean=S?S.ln:undefined; if(player.rung&&player.climbing){ R.climbV=player.rung.v; R.climbLean=player.rung.L.ln; } }   // (edits124, edits164)")
# (in a tower's room you see with your own eyes, as in any room; but not on your way along the wall, through it and out)
r("  if(player.indoors) FPHOLD=performance.now()+300;","  { const t=player.rung?player.rung.L.k==='tower':!!player.twr, n=performance.now(); player.inTwr=false; if(!t) player.twS=0; else { if(!player.twS) player.twS=n; if(player.rung||n-player.twS>700) player.indoors=player.inTwr=true; } }   // (edits164)\n  if(player.indoors) FPHOLD=performance.now()+300;")
r("    if(player.indoors!==SND.wasIn){ if(SND.wasIn!==undefined&&!player.inKeep) sfx('creak',0.7); SND.wasIn=player.indoors; }","    { const din=player.indoors&&!player.inTwr; if(din!==SND.wasIn){ if(SND.wasIn!==undefined&&!player.inKeep) sfx('creak',0.7); SND.wasIn=din; } }   // (a tower's doorway has no door)")

# ---- 4: the realm's flag on every tower ----
r("  if(SHOPM.size) n=shopFlags(n,t); shopCoins(t);\n","  if(SHOPM.size) n=shopFlags(n,t); shopCoins(t); towerFlags(t);\n")

# ---- 5: no peaks: a castle's towers end in battlements with a flag on a staff, its chapel's turret under slates, the market hall's lantern under lead ----
r("FT=style==='fairy', TH=FT?1.6:1, CF=FT?2.3:1, roofC=FT?'#4a74c9':fc;","FT=style==='fairy', TH=FT?1.6:1;")
r("  const C=(x,y,z,r,h,c,g)=>P.push({g:g||CGEO.cyl,m:TRS(x,y,z,0,r,h,r),c,surf:castSurf(c)});\n","  const C=(x,y,z,r,h,c,g)=>P.push({g:g||CGEO.cyl,m:TRS(x,y,z,0,r,h,r),c,surf:castSurf(c)}), cap=(x,y,z,r,c)=>{ const k=clamp(r/2.3,1,3); P.push({g:towerCap(r/k),m:TRS(x,y,z,0,k,k,k),c,surf:castSurf(c)}); if(k>1.2) C(x,y-1.5*k,z,r+0.1*k,0.26*k,c); }, hang=(x,y,z,ry,k)=>{ const [dc,dk]=bannerDev(fc), m=TRS(x,y,z,ry,k,k,k); P.push({g:bannerRod(1.2),m,c:'#4f4031'}); for(const d of [0,1]) P.push({g:wallBanner(1.2,3.4,dk,d),m,c:d?dc:fc,surf:CLOTH_S}); };   // (edits164: a tower's battlemented head; the realm's cloth, hung from a point on a wall)\n")
r("    for(let i=0;i<8;i++){ const a=i/8*6.2832; B(x+Math.cos(a)*r*0.92,h+0.4,z+Math.sin(a)*r*0.92,0.7,0.8,0.7,st2,-a); }\n    for(let y=wh+2;y<h-1;y+=3.2)","    cap(x,h,z,r,st2);\n    for(let y=wh+2;y<h-1;y+=3.2)")
r("    C(x,h+0.8+2.8*s*CF,z,r*1.12,5.6*s*CF,roofC,CGEO.cone); bx(x,z,r,r,undefined,wh,true); flags.push([x,h+0.8+5.6*s*CF,z,2.6,1]);","    bx(x,z,r,r,undefined,wh,true); flags.push([x,h,z,3.6+s,1.2]); { const a=Math.atan2(x,z), k=clamp(r*0.42,1,3.4); hang(x+Math.sin(a)*(r+0.2*k),h-2.2*k,z+Math.cos(a)*(r+0.2*k),a,k); }")
r("C(tx,h-2.2*s,tz,tr,3.4*s,st,undefined); C(tx,h-0.5*s+1.6*s,tz,tr*1.2,3.2*s,roofC,CGEO.cone); }","C(tx,h+0.9-1.7*s,tz,tr,3.4*s,st,undefined); cap(tx,h+0.9,tz,tr,st); }")
r("C(x,(h-3)/2,z,r,h+3,st); C(x,h+1.8*s*CF,z,r*1.15,3.6*s*CF,roofC,CGEO.cone); bx(x,z,r,r,undefined,wh,true); }","C(x,(h-3)/2,z,r,h+3,st); cap(x,h,z,r,st); bx(x,z,r,r,undefined,wh,true); }")
r("C(x,(h-3)/2,H,r,h+3,st2); C(x,h+1.8*s*CF,H,r*1.15,3.6*s*CF,roofC,CGEO.cone); bx(x,H,r,r); }","C(x,(h-3)/2,H,r,h+3,st2); cap(x,h,H,r,st2); flags.push([x,h,H,3.4+s*0.6,1]); { const k=clamp(r*0.42,1,3.4); hang(x,h-2.2*k,H+r+0.2*k,0,k); } bx(x,H,r,r); }")
r("C(sd*(half+r*0.6),(h-3)/2,mz+r*0.4,r,h+3,st); C(sd*(half+r*0.6),h+1.5*s*CF,mz+r*0.4,r*1.15,3*s*CF,roofC,CGEO.cone);","C(sd*(half+r*0.6),(h-3)/2,mz+r*0.4,r,h+3,st); cap(sd*(half+r*0.6),h,mz+r*0.4,r,st);")
r("kC(x,(y0+y1)/2,z,r,y1-y0,kc); kC(x,y1+1.8*s*CF,z,r*1.2,3.6*s*CF,roofC,CGEO.cone); }","kC(x,(y0+y1)/2,z,r,y1-y0,kc); cap(x,y1+Y0,z,r,kc); }")
r("  if(FT){ kC(0,KH+1.5,0,K*0.18,3,kc); kC(0,KH+3+5*s,0,K*0.2,10*s,roofC,CGEO.cone); }","  if(FT){ const y1=KH+3+5*s; kC(0,KH+y1/2-KH/2,0,K*0.18,y1-KH,kc); cap(0,y1+Y0,0,K*0.18,kc); }")
r("    for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]) B(tx+x*(a-0.15),top+2.6,tz2+z*(a-0.15),0.3,2.8,0.3,wood);\n    C(tx,top+4.0+2.2*s,tz2,A*1.25,4.4*s,fc,CGEO.cone); flags.push([tx,top+4.2+4.4*s,tz2,3,1.2]);","    flags.push([tx+a-0.3,top,tz2+a-0.3,5.4,1.5]);")
r("C(sx*tw,(wallH+3-3)/2,ZW,1.6,wallH+3+3,st2); C(sx*tw,wallH+3+1.7*CF,ZW,1.95,3.4*CF,roofC,CGEO.cone);","C(sx*tw,(wallH+3-3)/2,ZW,1.6,wallH+3+3,st2); cap(sx*tw,wallH+3,ZW,1.6,st2);")
r("flags.push([sx*tw,wallH+3+3.4*CF,ZW,2.2,0.9]); }","flags.push([sx*tw,wallH+3,ZW,3.6,0.9]); }")
r("2*px+1.6,2.2,pz-K/2+0.9),c:roofC});","2*px+1.6,2.2,pz-K/2+0.9),c:'#5b5f68'});")   # (the porch: slates, as the chapel's roof)
r("C(cx,hh+2.4+2.8+1.6,z1-0.9,1.25,3.2,roofC,CGEO.cone);","P.push({g:CGEO.cone4,m:TRS(cx,hh+2.4+2.8+0.45,z1-0.9,Math.PI/4,1.24,0.9,1.24),c:'#5b5f68'});")
r("put(B,CGEO.cone4,0,y0+1.6,0,Math.PI/4,0.9,0.96,0.9,fc,H);","put(B,CGEO.cone4,0,y0+1.45,0,Math.PI/4,0.9,0.66,0.9,'#5d6268',H);")
r("put(B,CGEO.ball,0,y0+2.14,0,0,0.08,0.08,0.08,'#c9a43a',H); put(B,fb,0,y0+2.4,0,0,0.025,0.44,0.025,'#33302b',H); }","put(B,CGEO.ball,0,y0+1.84,0,0,0.08,0.08,0.08,'#c9a43a',H); put(B,fb,0,y0+2.1,0,0,0.025,0.44,0.025,'#33302b',H); }")   # (its finial stands on it)
