# (28 Dec) The owner: "I'm also not a huge fan of the people sitting through the floor or sitting through the bench at the bars ... The taverns still look
# outdated, the windows don't work, the layout doesn't make sense. I want there to be 2 floors. And you're able to rent a room for the night on the 2nd floor. If
# you pay for it", "I don't like how the bed is in the bar. I want it to be on the second floor"

# 1. The tavern itself (parts/tavern.js): its plan, what stands in it, its stair, bar and rooms, how people sit, its keeper, a room for the night
r("// talk at a town tavern's bar: work going, news of the realm,",rd('tavern.js')+"\n// talk at a town tavern's bar: work going, news of the realm,")

# 2. A town's tavern has two floors (its plot has room for a stair since world version 14; set after the dice are thrown, so nothing else of a town moves)
r("    if(GEN>=14&&!pl.shop&&!pl.hall&&pl.fl<=2) pl.rooms=true;\n    addHouse(pl);","    if(GEN>=14&&!pl.shop&&!pl.hall&&pl.fl<=2) pl.rooms=true;\n    if(GEN>=14&&pl.shop==='tavern'&&pl.w>=6&&pl.d>=6.9) pl.fl=2;\n    addHouse(pl);")
r("const stairOf=h=>{ const zt=-h.d/2+1.3;","const stairOf=h=>{ const zt=-h.d/2+1.3; if(tavOf(h)) return {x0:-h.w/2+HT,x1:-h.w/2+HT+0.9,zb:zt+4.2,zt};")
r("const hearthX=h=>{ if(h.hx!==undefined) return h.hx;","const hearthX=h=>{ if(h.hx!==undefined) return h.hx; if(tavOf(h)) return tavPlan(h).hx;")
r("function homeWins(h){\n  if(h._win) return h._win;","function homeWins(h){\n  if(h._win) return h._win; if(tavOf(h)) return h._win=tavPlan(h).win;")
r("function furnMain(h){\n  if(h._fm) return h._fm;","function furnMain(h){\n  if(h._fm) return h._fm; if(tavOf(h)) return tavFurn(h);")
r("function homeFurn(h){\n  if(h._fu) return h._fu;","function homeFurn(h){\n  if(h._fu) return h._fu; if(tavOf(h)) return tavFurn(h);")
r("  if(h.kind==='house'){\n    // [x, z, half-width, half-depth, bottom, top]: furniture only gets in the way on its own floor","  if(tavOf(h)) out.push(...tavWalls(h));\n  else if(h.kind==='house'){\n    // [x, z, half-width, half-depth, bottom, top]: furniture only gets in the way on its own floor")
r("function winLit(h,L){ return !h.cold&&hash2(Math.round(h.x*7),Math.round(h.z*7)+(L||0)*977,761)<(L?0.45:0.62); }","function winLit(h,L){ return !h.cold&&(!L&&h.shop==='tavern'||hash2(Math.round(h.x*7),Math.round(h.z*7)+(L||0)*977,761)<(L?0.45:0.62)); }")
r("const boardSet=h=>h._go||(h._go=signOn(setOut(h,h.shop,[shopX(h),0.97,h.d/2+0.33],[2.245,0.19]),h));","const boardSet=h=>h._go||(h._go=signOn(tavOf(h)?tavFront(h):setOut(h,h.shop,[shopX(h),0.97,h.d/2+0.33],[2.245,0.19]),h));")

# 3. Its building: a hood over the door and a lamp by it, its own stair, no stall-board; flowers under every window but the one over the bench
r("hoodOn=two&&!!D&&!h.shop&&!h.hall&&","hoodOn=tavOf(h)||two&&!!D&&!h.shop&&!h.hall&&")
r("if(hoodOn){ const hw=D.dw+0.9;","if(hoodOn){ const hw=D.dw+(tavOf(h)?0.3:0.9);")
r("  if(D&&!h.shop&&hash2(Math.round(h.x*3),Math.round(h.z*3),779)<0.38){","  if(tavOf(h)){ h._lampX=D.dx-1.02; doorLamp(B,put,h._lampX,d/2); }\n  else if(D&&!h.shop&&hash2(Math.round(h.x*3),Math.round(h.z*3),779)<0.38){")
r("  if(!h.fit&&!(RW&&!two)&&h.shop!=='library'){ PK=1;","  if(!h.fit&&!(RW&&!two)&&h.shop!=='library'&&!tavOf(h)){ PK=1;")
r("    const S=stairOf(h), n=12, L=S.zb-S.zt;\n    // the stair: solid treads","    const S=stairOf(h), n=tavOf(h)?0:12, L=S.zb-S.zt;\n    // the stair: solid treads")
r("    { const f=(g-0.95)/g, hy=Math.hypot(g,L), rx=Math.atan2(g,L), x=S.x1+0.03; PK=7;","    if(n){ const f=(g-0.95)/g, hy=Math.hypot(g,L), rx=Math.atan2(g,L), x=S.x1+0.03; PK=7;")
r("    if(!h.shop||h.shop==='tavern') put(B,box,0.2,g-0.445,tz,0.4,0.008,0.65,0.008,'#6f5f42',H);","    if(!h.shop||h.shop==='tavern'&&!tavOf(h)) put(B,box,0.2,g-0.445,tz,0.4,0.008,0.65,0.008,'#6f5f42',H);")
r("  if(GEN>=9&&h.flowers&&!h.shop) for(const o of front) if(!o.door&&!o.shop){","  if(GEN>=9&&(h.flowers&&!h.shop||tavOf(h))) for(const o of front) if(!o.door&&!o.shop&&!(h.shop&&o.c<-w/2+1.3)){")
r("  if(GEN>=9&&two&&hv<0.32&&h.style!=='jetty'){ const bz=od/2+0.5;","  if(GEN>=9&&two&&hv<0.32&&h.style!=='jetty'&&!tavOf(h)){ const bz=od/2+0.5;")
r("  if(h.shop) shopParts(h,B,put,fc); else if(h.fit) goodsBits(h._ws,B,put);","  if(tavOf(h)) tavParts(h,B,put,fc); else if(h.shop) shopParts(h,B,put,fc); else if(h.fit) goodsBits(h._ws,B,put);")

# 4. The doors of its rooms, each hung by the wall it opens against, kept shut
r("  if(h.rooms){ const R=roomWall(h), two=h.fl>=2, hh=two?2.266:2.186; L.push(","  if(tavOf(h)){ const P=tavPlan(h); for(const q of P.rooms) L.push({k:'room',L:1,x:P.px,z:q.dz,r:Math.PI/2,y:G,w:1.05,c:0.507,hh:2.266,t:0.12,f:0.13,v0:0.158,v1:2.258,S:[1],cap:1.7,pk:5,g:q.s,room:q.i}); }\n  if(h.rooms){ const R=roomWall(h), two=h.fl>=2, hh=two?2.266:2.186; L.push(")
r("lean=W.k==='side'?-1:Math.sign(W.x)||","lean=W.g||(W.k==='side'?-1:Math.sign(W.x))||")
r("if(d.k==='room') return v<0.4?[0,24]:","if(d.k==='room') return tavOf(h)?null:v<0.4?[0,24]:")

# 5. Seen from outside your head: upstairs its inner walls go down with the others
r("  if(house&&h.rooms&&(two?lvl===g:lvl===0)){ const RW=roomWall(h), a=","  if(tavOf(h)&&lvl) tavCut(h,out,y0,y1);\n  if(house&&h.rooms&&(two?lvl===g:lvl===0)){ const RW=roomWall(h), a=")
r("function cutStub(B,o,out,c){\n  const t=HT,","function cutStub(B,o,out,c){\n  const t=o.th||HT,")
r("    for(const o of W){ const P=[o.ax?cutPart(B,o.x,o.y1-0.05,","    for(const o of W){ const t=o.th||HT, P=[o.ax?cutPart(B,o.x,o.y1-0.05,")
r("const inn=W.find(o=>o.inner), shw=","const inn=W.find(o=>o.inner&&!o.th), shw=")
r("      let inn=0; if(h.rooms){ const RW=roomWall(h), lz=","      let inn=tavOf(h)&&lvl?1:0; if(h.rooms){ const RW=roomWall(h), lz=")

# 6. Whoever sits, sits on the seat (sitAt): townsfolk at home and in the tavern, you, your friends. Seats are 0.47 m high, as the figures' shins are long
r("  if(kind==='sleep') return Object.assign(W(b.lie||b.x,-h.d/2+0.42+1.835*sc),{y:h.y+b.top-0.03,face:h.ry});\n  return Object.assign(W(s.x,s.z),{y:h.y+s.top+0.06-0.92*sc,face:h.ry+s.f});","  if(kind==='sleep') return Object.assign(W(b.lie||b.x,-h.d/2+0.42+1.835*sc),{y:h.y+b.top-0.03,face:h.ry});\n  const p=W(s.x,s.z); return sitAt(p.x,p.z,h.y+s.top,h.y+FLOOR_TOP(),h.ry+s.f,sc);")
r("  if(!h||h.kind!=='house'||h.shop==='library'||h.shop==='school'||h.hall) return null;\n  const cs=Math.cos(h.ry), sn=Math.sin(h.ry), W=(lx,lz)=>","  if(!h||h.kind!=='house'||h.shop==='library'||h.shop==='school'||h.hall||tavOf(h)) return null;\n  const cs=Math.cos(h.ry), sn=Math.sin(h.ry), W=(lx,lz)=>")
r("  if(kind==='sleep'&&m.job==='child') return false; const sp=homeSpot(","  if(kind==='sleep'&&m.job==='child') return false; if(kind==='sit'&&m.home&&tavOf(m.home)) return tavSit(m,m.home); const sp=homeSpot(")
r("  const h=tavernOf(m.city); if(!h) return false;\n  const taken=new Set(","  const h=tavernOf(m.city); if(!h) return false; if(tavOf(h)) return tavSit(m,h);\n  const taken=new Set(")
r("m.seat=i; m.x=h.x+lx*cs+lz*sn; m.z=h.z-lx*sn+lz*cs; m.lift=h.y+TAV_TOP()-0.86; m.face=m.faceS=h.ry-side*Math.PI/2; m.moving=false; m.path=null; return true; }","m.seat=i; const q=sitAt(h.x+lx*cs+lz*sn,h.z-lx*sn+lz*cs,h.y+TAV_TOP(),h.y+FLOOR_TOP(),h.ry-side*Math.PI/2,1); m.x=q.x; m.z=q.z; m.lift=q.y; m.face=m.faceS=q.face; m.moving=false; m.path=null; return true; }")
r("const TAV_TOP=()=>FLOOR_TOP()+0.45,","const TAV_TOP=()=>FLOOR_TOP()+0.47,")
r("for(const s of [-1,1]) add('table',0,x+s*TAV_S,TAV_Z,Q,[tl-0.1,0.45,0.28]); }","for(const s of [-1,1]) add('table',0,x+s*TAV_S,TAV_Z,Q,[tl-0.1,0.47,0.28]); }")
r("st.seat={x:tavX(h)-TAV_S,z:TAV_Z,f:Q,top:0.58};","st.seat={x:tavX(h)-TAV_S,z:TAV_Z,f:Q,top:0.60};")
r("add('table',0,tx,tz+s*o,0,[L-0.2,0.45,0.3],{y}); sit(tx,tz+s*o,s>0?PI:0,0.45); } }","add('table',0,tx,tz+s*o,0,[L-0.2,0.47,0.3],{y}); sit(tx,tz+s*o,s>0?PI:0,0.47); } }")
# (at a round table one has each of its feet between one's own; at a long one the knees stay clear of the board under its top)
r("far=kind===0?0.88:1.04,","far=kind===0?0.95:kind===1?1.16:1.11,")
r("dz=h.shop?0.7:0.8, o=dz/2+0.32;","dz=h.shop?0.7:0.8, o=dz/2+0.39;")
r("add('round',0,tx,tz,(v-0.72)*1.6,[1.1,0.78,1.1],","add('round',0,tx,tz,PI/4+(v-0.72)*0.4,[1.1,0.78,1.1],")
r("add('stool',0,tx,tz+s*0.79,v*5*s,1,{y}); sit(tx,tz+s*0.79,s>0?PI:0,0.428); }","add('stool',0,tx,tz+s*0.86,((v*40)%1-0.5)*0.6*s,1.098,{y}); sit(tx,tz+s*0.86,s>0?PI:0,0.47); }")
r("add('stool',0,tx+(furnDice(h,943)<0.5?-0.8:0.8),tz+0.05,v*7,1,{y});","add('stool',0,tx+(furnDice(h,943)<0.5?-0.86:0.86),tz+0.02,((v*70)%1-0.5)*0.6,1.098,{y});")
r("add('chair',0,tx+a,tz+s*0.72,s>0?PI:0,1,{y}); sit(tx+a,tz+s*0.72,s>0?PI:0,0.459); }","add('chair',0,tx+a,tz+s*0.79,s>0?PI:0,1.024,{y}); sit(tx+a,tz+s*0.79,s>0?PI:0,0.47); }")
# (in what you build: the seats' height was counted from the sea and from the house at once, and you sat metres up in the air)
r("K.inHouse(h,'seat',0,1.14,{face:h.ry+Math.PI,top:h.y+0.58});","K.inHouse(h,'seat',h._st.seat.x,h._st.seat.z,{face:h.ry+Math.PI,top:h.y+h._st.seat.top});")
for at in ["1.5,1.22","-0.36,-0.52","-1.05,0.52"]: r("K.inHouse(h,'seat',"+at+",{","K.inHouse(h,'seat',h._st.seat.x,h._st.seat.z,{")
r("top:h.y+h._st.seat.top","top:h._st.seat.top",6)
r("inHouse(h,kind,x,z,o){ const p=rotL(h.x,h.z,h.ry,x,z); st.push(Object.assign({kind,x:p[0],z:p[1],y:h.y,in:h,s},o)); },","inHouse(h,kind,x,z,o){ const p=rotL(h.x,h.z,h.ry,x,z); st.push(Object.assign({kind,x:p[0],z:p[1],y:h.y,in:h,s},kind==='seat'?{fy:h.y+FLOOR_TOP()}:null,o)); },")
r("S.pure('stool',-0.35,-1.22,0.3,1); h._st.seat={x:-0.35,z:-1.22,f:Math.PI,top:0.558};","S.pure('stool',-0.35,-1.16,0.3,1.098); h._st.seat={x:-0.35,z:-1.16,f:Math.PI,top:0.60};")
r("S.pure('stool',1.35,0.62,0.4,1); h._st.seat={x:1.35,z:0.62,f:Math.PI/2,top:0.558};","S.pure('stool',1.29,0.62,0.4,1.098); h._st.seat={x:1.29,z:0.62,f:Math.PI/2,top:0.60};")
r("S.pure('stool',1.5,1.22,0.4,1); h._st.seat={x:1.5,z:1.22,f:Math.PI/2,top:0.558};","S.pure('stool',1.49,1.24,0.4,1.098); h._st.seat={x:1.49,z:1.24,f:Math.PI/2,top:0.60};")
r("S.at('chair',-0.36,-0.52,0,0.96); S.at('chair',0.36,0.96,Math.PI,0.96); h._st.seat={x:-0.36,z:-0.52,f:0,top:0.57};","S.at('chair',-0.36,-0.60,0,1.024); S.at('chair',0.36,1.04,Math.PI,1.024); h._st.seat={x:-0.36,z:-0.60,f:0,top:0.60};")
r("S.pure('rug',0,-1.17,QT,[0.66,0.024,1.5],{c:dyeC(h,979)});","S.pure('rug',0,-1.215,QT,[0.57,0.024,1.5],{c:dyeC(h,979)});")
r("S.pure('table',0,0.44+e*0.7,0,[1.5,0.45,0.29],{top:0.58,fx:1});","S.pure('table',0,0.44+e*0.78,0,[1.5,0.47,0.29],{top:0.60,fx:1});")
r("h._st.seat={x:0,z:1.14,f:Math.PI,top:0.58};","h._st.seat={x:0,z:1.22,f:Math.PI,top:0.60};")
r("S.pure('stool',-1.05,0.52,0.3,1); h._st.seat={x:-1.05,z:0.52,f:-Math.PI/2,top:0.558};","S.pure('stool',-1.04,0.52,0.3,1.098); h._st.seat={x:-1.04,z:0.52,f:-Math.PI/2,top:0.60};")
# you: on the seat, your eyes as high as someone's who sits; and your friends see you sit
r("filter(s=>s.kind==='seat'&&Math.abs(s.y-player.y)<2.2).sort(","filter(s=>s.kind==='seat'&&Math.abs(s.y-player.y)<2.2&&!seatTaken(s.x,s.z,s.fy===undefined?s.y:s.fy,player)).sort(")
r("player.sit={x:seat.x,z:seat.z,y:seat.y+(seat.top||0.46)-0.86,face:seat.face!==undefined?(seat.two&&Math.sin(seat.face)*(player.x-seat.x)+Math.cos(seat.face)*(player.z-seat.z)<0?seat.face+Math.PI:seat.face):player.face,ox:player.x,oz:player.z};","player.sit=Object.assign(sitAt(seat.x,seat.z,seat.y+(seat.top||0.46),seat.fy!==undefined?seat.fy:floorAt(seat.x,player.y+0.6,seat.z),seat.face!==undefined?(seat.two&&Math.sin(seat.face)*(player.x-seat.x)+Math.cos(seat.face)*(player.z-seat.z)<0?seat.face+Math.PI:seat.face):player.face,1),{ox:player.x,oz:player.z});")
r("lp=clamp(cam.pitch-0.35,-0.95,0.9), fx=Math.sin(cam.yaw), fz=Math.cos(cam.yaw), ex=player.x+fx*0.08, ey=player.y+1.82+(player.riding&&player.riding.kind!=='dragon'?1.05:0), ez=player.z+fz*0.08;","lp=clamp(cam.pitch-0.35,-0.95,0.9), fx=Math.sin(cam.yaw), fz=Math.cos(cam.yaw), q=player.sit, ex=player.x+fx*0.08-(q?Math.sin(q.face)*0.12:0), ez=player.z+fz*0.08-(q?Math.cos(q.face)*0.12:0); SITK+=((q?1:0)-SITK)*(1-Math.exp(-9*Math.min(dt||0.016,0.1))); const y0=player.y+1.82+(player.riding&&player.riding.kind!=='dragon'?1.05:0), ey=y0+((q?q.y:player.y)+1.24-y0)*SITK;")
r("function sitAt(x,z,top,floor,f,k){","let SITK=0;   // (your eyes, on their way down to a seat: 0 to 1)\nfunction sitAt(x,z,top,floor,f,k){")
r("py:r1(p.y),z:r1(p.z),f:r2(p.faceS||0),a:(p.moving?1:0)|","py:p.sit?r2(p.sit.y):r1(p.y),z:r1(p.z),f:r2(p.faceS||0),a:(p.sit?128:0)|(p.moving?1:0)|")
r("a.sprint=!!(b&64);","a.sprint=!!(b&64); a.sit=!!(b&128);")
r("    R.riding=a.riding; R.g.position.set(a.x,a.y+(a.riding?1.05:0),a.z);","    R.riding=a.riding; R.sitting=!!a.sit; R.g.position.set(a.x,a.y+(a.riding?1.05:0),a.z);")
# whoever sits sees from where their head is
r("my=(m.pose?m.lift+0.9:m.y)+1.5,","my=m.pose?m.lift+1.2:m.y+1.5,")
r("if(d>far||Math.abs(my-1.5-player.y)>2.6) return false;","if(d>far||Math.abs((m.pose?m.lift:m.y)-player.y)>2.6) return false;")

# 7. Where things are done in it, its name in the street, and nobody asleep in its rooms but those who pay
r("q.face=h.ry+s.f; q.top=s.top; };","q.face=h.ry+s.f; q.top=s.top; q.fy=h.y+FLOOR_TOP(); };")
r("    else if(h.kind==='house'){ at(h,'hearth',hearthX(h),-h.d/2+1.25);","    else if(tavOf(h)) tavStations(h,c,L,at,seat);\n    else if(h.kind==='house'){ at(h,'hearth',hearthX(h),-h.d/2+1.25);")
r("  if(s.kind==='shop'){ const a=SHOP_NAME[s.shop]; if(!a) return null;","  if(s.kind==='shop'||s.kind==='sign'){ const a=SHOP_NAME[s.shop]; if(!a||(s.of&&player&&player.inHouse===s.of)) return null;")
r("filter(s=>s.kind!=='seat'&&Math.abs(s.y-player.y)<2.2).sort(","filter(s=>s.kind!=='seat'&&s.kind!=='sign'&&Math.abs(s.y-player.y)<2.2).sort(")
r("const c=h&&homeFurn(h).find(p=>p.lid); HOMEB.lid=c?c.lid:null; }","const c=h&&homeFurn(h).find(p=>p.lid); HOMEB.lid=c?c.lid:null; }\n  if(h&&HOMEB.open&&HOMEB.open.room!==undefined&&(!HOMEB.lid||HOMEB.lid.room!==HOMEB.open.room)){ if(HOMEB.lid&&HOMEB.lid.open){ HOMEB.lid.open=0; FURN.dirty=true; } const c=homeFurn(h).find(p=>p.lid&&p.room===HOMEB.open.room); HOMEB.lid=c?c.lid:null; }")

# 8. Its keeper, made with the town's people
r("  else if(job==='baker'){ o.tunic=shade(S.a,1.1);","  else if(job==='baker'||job==='keeper'){ o.tunic=shade(S.a,1.1);")
r("  if(job==='smith'){ put('spine',cg.apron,","  if(job==='keeper') put('spine',cg.apron,'#8f8571',MX(0,0,0,1));\n  if(job==='smith'){ put('spine',cg.apron,")
r("  c.folkQ=null; APPEAR.folk.delete(c);\n}\n// (edits96) each frame,","  if(!folkOk()){ APPEAR.folk.add(c); return; } { const t=performance.now(); tavKeeper(c,fac); appearMade(t); }\n  c.folkQ=null; APPEAR.folk.delete(c);\n}\n// (edits96) each frame,")
r("function citizenAI(m,dt){\n  const c=m.city;\n","function citizenAI(m,dt){\n  const c=m.city; if(m.job==='keeper'){ keeperAI(m); return; }\n")

# 9. A room for the night: at the bar, its bed, its chest, and the others told
r("run:()=>playDice(stn,st)}); } }\n","run:()=>playDice(stn,st)}); rentAct(stn,acts); } }\n")
r("(stn.city&&stn.city.t&&rulesFac(stn.city.t.fac))), day=Math.floor(time);","(stn.city&&stn.city.t&&rulesFac(stn.city.t.fac)))||rentOk(stn), day=Math.floor(time);")
r("  else if(stn&&stn.kind==='bed') acts.push({key:'E',","  else if(stn&&stn.kind==='bed'&&stn.room!==undefined&&!rentOk(stn)) acts.push({key:'',label:'🛏 Paid for at the bar',ok:false});\n  else if(stn&&stn.kind==='bed') acts.push({key:'E',")
r("'🛏 Lie down and rest · health '+Math.round(player.hp),ok:true,run:useBed});","'🛏 Lie down and rest · health '+Math.round(player.hp),ok:true,run:stn.room===undefined?useBed:rentSleep});")
r("  else if(d.t==='door') doorWord(d);\n","  else if(d.t==='door') doorWord(d);\n  else if(d.t==='room') rentWord(d);\n")
r("a tie gives it back. Six games a day at each tavern.</p>","a tie gives it back. Six games a day at each tavern. Upstairs are rooms: pay for one at the bar (5 coins) and its bed and chest are yours till the next noon.</p>")

# 10. In a tavern somebody holds: customers come in by the door, and its dress leaves the door and the windows free
r("{ const p=rotL(h.x,h.z,h.ry,shopX(h),h.d/2+1.1); L.push({k:shopKey(h.x,h.z),kind:h.shop,x:h.x,z:h.z,y:h.y,face:h.ry,cx:p[0],cz:p[1],w:h.w,d:h.d,c,stall:false}); }","{ const T=tavOf(h), p=rotL(h.x,h.z,h.ry,T?h.doorX-1.1:shopX(h),h.d/2+1.1); L.push({k:shopKey(h.x,h.z),kind:h.shop,x:h.x,z:h.z,y:h.y,face:h.ry,cx:p[0],cz:p[1],w:h.w,d:h.d,c,stall:false,fl:h.fl,bar:T?rotL(h.x,h.z,h.ry,tavPlan(h).bar.c,-h.d/2+1.8):null}); }")
r("burst(s.cx-Math.sin(s.face)*0.7,s.y+1.2,s.cz-Math.cos(s.face)*0.7,'#ffd24d',Math.min(34,8+n/3));","burst(s.bar?s.bar[0]:s.cx-Math.sin(s.face)*0.7,s.y+1.2,s.bar?s.bar[1]:s.cz-Math.cos(s.face)*0.7,'#ffd24d',Math.min(34,8+n/3));")
r("burst(s.cx,s.y+1.6,s.cz,q,18);","burst(s.bar?s.bar[0]:s.cx,s.y+1.6,s.bar?s.bar[1]:s.cz,q,18);")
r("fz=s.d/2; cloth(cx,0.66,fz+0.675,1.8,0.44); staff(sx,3.03,fz+0.98,1.55);","fz=s.d/2; if(s.bar) cloth(cx,2.5,fz+0.14,1.8,0.34); else cloth(cx,0.66,fz+0.675,1.8,0.44); staff(sx,3.03,fz+0.98,1.55);\n  if(s.fl>=2){ put(box,sx,3.0,fz+0.5,0.06,0.06,1.02,wood); put(box,sx,2.72,fz+0.36,0.05,0.05,0.86,wood,-0.72); }   // (no eave there to stand on: an arm from the wall)")

# 11. The soft shade under furniture: every piece, a stool too, laid a nearly black patch 45 cm wider than itself all round, and they added up to black. A
# closed piece now darkens the floor along its foot, one on legs only faintly under it
r("return [0.58,0.16,0.3,0.7].map(op=>{","return [0.58,0.16,0.3,0.46,0.24].map(op=>{")
r("function homeBlobs(){\n  const M=BLOBS[3], h=","const LEGGED=new Set(['table','round','stool','chair','throne','rocker','desk','wheel']);\nfunction homeBlobs(){\n  const M=BLOBS[3], M2=BLOBS[4], h=")
r("HB2.h=h; HB2.lvl=lvl; let n=0;","HB2.h=h; HB2.lvl=lvl; let n=0, n2=0;")
r("scale(_blobV.set(f.sx+0.9,1,f.sz+0.9))","scale(_blobV.set(f.sx+0.44,1,f.sz+0.44))")
r("if(p.sm||p.flat||p.k==='lid'||p.shelf!==undefined||n>=BLOB_MAX) continue; const fy=furnY(p.L);","const leg=LEGGED.has(p.k); if(p.sm||p.flat||p.k==='lid'||p.shelf!==undefined||(leg?n2:n)>=BLOB_MAX) continue; const fy=furnY(p.L);")
r("scale(_blobV.set(p.s[0]+0.9,1,p.s[2]+0.9)).setPosition(h.x+p.x*cs+p.z*sn,h.y+fy+0.035,h.z-p.x*sn+p.z*cs); M.setMatrixAt(n++,_blobM); } }\n  M.count=n; imSend(M.instanceMatrix,n);","scale(_blobV.set(p.s[0]+(leg?0.3:0.44),1,p.s[2]+(leg?0.3:0.44))).setPosition(h.x+p.x*cs+p.z*sn,h.y+fy+0.035,h.z-p.x*sn+p.z*cs); if(leg) M2.setMatrixAt(n2++,_blobM); else M.setMatrixAt(n++,_blobM); } }\n  M.count=n; imSend(M.instanceMatrix,n); M2.count=n2; imSend(M2.instanceMatrix,n2);")

# 12. The stools' paint had flaked to a whitish pink: bare brown wood now. A tavern's upper floor of worn boards, darker than a home's
r("function furnTint(h,p){ let c=p.c;","const TINT={stool:'#8d6a49'};   // (these take their colour all over, in place of their paint)\nfunction furnTint(h,p){ let c=p.c||TINT[p.k];")
r("const e=p.out?2:0; p._c=","const e=(p.out?2:0)+(!p.c&&TINT[p.k]?4:0); p._c=")
r("fOut=step(1.5,vColor.r); if(ck>0.25&&ck<0.75) diffuseColor.rgb*=(vColor-2.0*fOut)*1.42;","float fAll=step(3.5,vColor.r); vec3 fC=vColor-4.0*fAll; fOut=step(1.5,fC.r); fC-=2.0*fOut; if(fAll>0.5) diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(0.3,0.6,0.1))),diffuseColor.rgb,0.3)*fC*1.7; else if(ck>0.25&&ck<0.75) diffuseColor.rgb*=fC*1.42;")
r("const FLC='#a8865a';","const FLC=tavOf(h)?'#876849':'#a8865a';")

# 13. Seen from your own eyes, whoever came within 1.9 m of you turned see-through, a rule meant for the camera behind you: people across a table, a merchant you
# talked to, a soldier you fought were ghosts. In your eyes they stay solid, down to a step before the lens
r("const d=Math.hypot(dx,(m.y||0)+1.1-camera.position.y,dz); k=clamp((d-0.8)/1.1,0,1); }","const d=Math.hypot(dx,(m.y||0)+1.1-camera.position.y,dz); k=clamp((d-0.8+0.25*FPK)/(1.1-0.8*FPK),0,1); }")
r("child:'Child',townsfolk:'Townsperson',guard:'City watch'}","child:'Child',townsfolk:'Townsperson',guard:'City watch',keeper:'Innkeeper'}")   # (the keeper's trade, where you read who somebody is)
