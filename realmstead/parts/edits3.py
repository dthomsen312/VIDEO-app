# ================= round three: towns, roads, distance, caves, theft, animals (world version 23) =================
r("const cityK=kind=>(GEN>=14?CITY_KINDS14:","@TOWN23@\nconst cityK=kind=>(GEN>=23?CITY_KINDS23:GEN>=14?CITY_KINDS14:")
r("function makeCity(x,z,kind,h,site,cwi){","function makeCity(x,z,kind,h,site,cwi,o23){")
r("  // an island town in a lake, or a town in a high valley ringed by mountains: two ways in, along two of its streets\n","  if(GEN>=23){ c.v23=true; c.grid=!!(o23&&o23.grid); c.angles=gates23(c,o23).map(a=>Math.round(a*1e4)/1e4); size23(c); wallLine23(c); }\n  // an island town in a lake, or a town in a high valley ringed by mountains: two ways in, along two of its streets\n")
r("  c.square=c.castle?{x,z:z+c.ring+1,r:7.5}:null;\n  c.anchor=c.castle?{x,z:z+c.ring+1}:{x,z:z+c.ring-1.5};\n  c.court=c.castle?{x,z:z+c.castle-4.5}:null;","  if(!c.v23){ c.square=c.castle?{x,z:z+c.ring+1,r:7.5}:null;\n  c.anchor=c.castle?{x,z:z+c.ring+1}:{x,z:z+c.ring-1.5};\n  c.court=c.castle?{x,z:z+c.castle-4.5}:null; }")
r("function paveOne(c,x,z){","function paveOne(c,x,z){ if(c.v23) return pave23(c,x,z);")
r("const castleOf=(c,t)=>{ if(","const castleOf=(c,t)=>{ if(c.v23&&c.K.castle) return {H:c.castle,style:c.cstyle||(t.fac==='dom'?'concentric':t.fac==='vael'?'water':'fairy')}; if(")
r("function cityHouseCap(c){ ","function cityHouseCap(c){ if(c.v23) return cap23(c); ")
# the layout: sizes, market, walls, plots, yards and paths of a planned town
r("function* cityLayoutGen(c){\n","function* cityLayoutGen(c){\n  if(c.v23){ const st0=c.cstyle; size23(c); wallLine23(c); if(st0!==c.cstyle) c._p23=null; plots23(c); } else {\n")
r("c.square={x:c.x,z:c.z,r:8}; c.anchor={x:c.x,z:c.z+9}; } } else c.grid=false;","c.square={x:c.x,z:c.z,r:8}; c.anchor={x:c.x,z:c.z+9}; } } else c.grid=false;\n  }")
r("const K=c.K, R=c.R, rnd=mulberry(c.seed), pick=","const K=c.K, R=c.R; let rnd=mulberry(c.seed); const pick=")
r("const r=S.r-1.7; stall(S.x+Math.cos(th)*r,S.z+Math.sin(th)*r,S.x,S.z); } c.well={x:S.x,z:S.z}; }","const r=c.v23?S.r-6:S.r-1.7; stall(S.x+Math.cos(th)*r,S.z+Math.sin(th)*r,S.x,S.z); } c.well={x:S.x,z:S.z}; }\n  else if(c.v23){ const B=plan23(c).st.filter(s=>Math.hypot(s.p[0][0],s.p[0][1])<c.ring+1).map(s=>[Math.atan2(s.p[0][1],s.p[0][0]),(s.w/2+1.9)/(c.ring-2.3)]), P=[]; for(let k=0;k<40;k++){ const a=k*2.4; if(B.every(b=>angd23(a,b[0])>b[1])&&P.every(q=>angd23(a,q)>0.5)) P.push(a); }    P.forEach((th,i)=>{ const r=c.ring-2.3; if(i===0) c.well={x:c.x+Math.cos(th)*r,z:c.z+Math.sin(th)*r}; else if(i<=(c.kind==='village'?2:4)) stall(c.x+Math.cos(th)*r,c.z+Math.sin(th)*r,c.x,c.z); }); }")
r("  let GA=c.angles.filter(gateOK); if(!GA.length) GA=[c.angles[0]];","  let GA=c.v23?c.angles:c.angles.filter(gateOK); if(!GA.length) GA=[c.angles[0]];")
r("      let gate=true; for(const d of [4,8,12]){","      let gate=!c.v23||c.angles.some(a=>angd23(a,g)<0.1); if(!c.v23) for(const d of [4,8,12]){")
r("      c.Rf=a=>R*(1-amp*","      if(!c.v23) c.Rf=a=>R*(1-amp*")
r("    if(K.inner&&c.mid&&c.outer){","    if(c.v23){ if(c.innerR) curtain(c.innerR,c.angles.concat(c.ia23),null,'inner'); } else if(K.inner&&c.mid&&c.outer){")
r("  if(c.grid){\n    // a planned town: plots down both sides of every street","  if(c.v23){ for(const q of plots23(c).plots) cands.push(q); }\n  else if(c.grid){\n    // a planned town: plots down both sides of every street")
r("  cands.sort((p,q)=>p.o-q.o);\n  const place=(cd,w,d)=>{","  if(!c.v23) cands.sort((p,q)=>p.o-q.o);\n  const place=(cd,w,d)=>{\n    if(c.v23){ const x=c.x+cd.x, z=c.z+cd.z, hr=Math.hypot(cd.w,cd.d)/2; if(groundAt(x,z)<0.8||LTW.some(s=>s!==c.t&&Math.hypot(s.x-x,s.z-z)<hr+TIERS[s.tier].col)||structsNear(x,z,hr+2).some(s=>s.type!=='tower'&&s!==c.t&&Math.hypot(s.x-x,s.z-z)<hr+2)) return null; return {x,z,ry:cd.ry,w:cd.w,d:cd.d}; }")
r("    if(c.castle){ const dx=hs.x+Math.sin(hs.ry)*(hs.d/2+1.3)","    if(c.castle&&!c.v23){ const dx=hs.x+Math.sin(hs.ry)*(hs.d/2+1.3)")
r("for(let i=0;i<cands.length;i++){ if(used.has(i)) continue; const pl=place(cands[i],sp.w,sp.d);","for(let i=0;i<cands.length;i++){ if(used.has(i)||(c.v23&&cands[i].sp!==sp.kind)) continue; const pl=place(cands[i],sp.w,sp.d);")
r("    if(used.has(i)) continue;\n","    if(used.has(i)||cands[i].sp) continue;\n    if(c.v23) rnd=mulberry(cands[i].sd);   // (each plot has dice of its own, so a home stays the same as the town fills up round it)\n")
r("    const cdist=cands[i].t==='rad'?cands[i].al:cands[i].rr, zone=GEN>=7&&K.wallH?","    const cdist=cands[i].t==='rad'?cands[i].al:cands[i].rr, zone=c.v23?(K.wallH?cands[i].zone:'outer'):GEN>=7&&K.wallH?")
r("  if(GEN>=12&&c.grid){ c.decor=[];","  if(c.v23) yield* yards23(c,col);\n  else if(GEN>=12&&c.grid){ c.decor=[];")
r("  c.outsk=[];\n  if(GEN>=20&&c.kind==='empire'","  if(!c.v23) c.outsk=[];\n  if(GEN>=20&&c.kind==='empire'")
r("  if(c.grid){ const S=c.gS, B=c.gB; for(let k=-Math.floor(S/B);","  if(c.v23) walk23(c,nadd); else {\n  if(c.grid){ const S=c.gS, B=c.gB; for(let k=-Math.floor(S/B);")
r("nadd(c.x+Math.cos(th)*rr,c.z+Math.sin(th)*rr); } }\n  // (each point is tried only","nadd(c.x+Math.cos(th)*rr,c.z+Math.sin(th)*rr); } }\n  }\n  // (each point is tried only")
# the plan's own helpers
r("// every ring road of a town, from the innermost out","""// a town's gates (world version 23): where its roads come in (given when it is founded, and kept with the world), or a
// few of its own when nothing says otherwise; a castle's first street always runs south from its gate
function gates23(c,o){
  if(o&&o.an&&o.an.length) return o.an.slice(); const r=mulberry((c.seed^0x6a7e)>>>0), n=c.kind==='empire'?6:c.kind==='grand'?5:c.K.castle?4:c.kind==='town'?3:2, a0=c.K.castle?Math.PI/2:r()*6.2832, A=[];
  for(let i=0;i<n;i++) A.push(a0+i*6.2832/n+(i&&!c.grid?(r()-0.5)*0.4:0)); return c.grid?[Math.PI/2,-Math.PI/2,0].slice(0,n):A; }
// every ring road of a town, from the innermost out""")
s=s.replace('@TOWN23@',rd('town23.js'))
# a new world is of version 23; older ones load as they were
r("OLD_BIAS=false; GEN=22; fieldGen();","OLD_BIAS=false; GEN=23; fieldGen();")
r("v:OLD_BIAS?2:","v:GEN>=23?23:OLD_BIAS?2:")
r("GEN=(d.v||2)>=22?22:","GEN=(d.v||2)>=23?23:(d.v||2)>=22?22:")
r("site:c.site||undefined,cwi:","an:c.v23?c.angles.map(a=>Math.round(a*1e4)/1e4):undefined,gd:c.v23&&c.grid?1:undefined,site:c.site||undefined,cwi:")
r("const c=makeCity(cd.x,cd.z,cd.kind,cd.h,cd.site,cd.cwi);","const c=makeCity(cd.x,cd.z,cd.kind,cd.h,cd.site,cd.cwi,{an:cd.an,grid:!!cd.gd});")
# ---------- distance and roads ----------
r("// ================= trails and caravans =================",rd('roads23.js')+"\n// ================= trails and caravans =================")
r("      if(CITIES.some(c=>Math.hypot(c.x-px,c.z-pz)<c.R+K.R+70)||","      if(TAKEN23&&TAKEN23.some(c=>Math.hypot(c.x-px,c.z-pz)<c.R+K.R+170)) continue;\n      if(CITIES.some(c=>Math.hypot(c.x-px,c.z-pz)<c.R+K.R+70)||")
r("  const sites=[];\n  // kingdoms\n","  const sites=[], W23=GEN>=23?world23(base):null;\n  // kingdoms\n")
r("const cs=kind&&findCitySite(wx,wz,kind,spawnPt), site=","const cs=W23?W23.caps[i]:kind&&findCitySite(wx,wz,kind,spawnPt), site=")
r("    const city=cs?makeCity(site.x,site.z,kind,cs.h):null; barCity(city); if(city&&GEN>=15)","    const city=cs?makeCity(site.x,site.z,kind,cs.h,undefined,undefined,W23?{an:cs.an,grid:cs.grid}:undefined):null; if(W23&&city) cs.city=city; barCity(city); if(city&&GEN>=15)")
r("dd=capR+rand(14,30);","dd=W23&&city?city.R+60+rand(0,170):capR+rand(14,30);")
r("  if(GEN>=7) FACTION_DEFS.forEach((d,i)=>{\n    const cap=towers.find","  if(W23) towns23(W23);\n  else if(GEN>=7) FACTION_DEFS.forEach((d,i)=>{\n    const cap=towers.find")
r("  for(let i=0;i<2;i++){\n    const ang=base+(4+i)*1.05+0.3, dist=i===0?190:340;","  for(let i=0;i<(W23?6:2);i++){\n    const ang=W23?base+i*1.5+0.75+(i>3?1.5:0)+(hash2(i,3,71)-0.5)*0.5:base+(4+i)*1.05+0.3, dist=W23?[250,560,820,1080,1350,420][i]:i===0?190:340;")
r("ruinName:i===0?'Ruins of Carrow':'Fallen Hold of Esk'","ruinName:i>1?['Old Harrow Keep','The Broken Crown','Widow\\u2019s Watch','Sallow Tower'][i-2]:i===0?'Ruins of Carrow':'Fallen Hold of Esk'")
r("  for(let i=0;i<14;i++){\n    const a=hash2(i,40,1)*6.283, d=i===0?rand(70,110):rand(120,700);","  for(let i=0;i<(W23?24:14);i++){\n    const a=hash2(i,40,1)*6.283, d=i===0?rand(70,110):rand(120,W23?1500:700);")
r("  for(const t of caps) linkTown(t);\n","  if(W23){ for(const t of towers) t.linked=true; for(const l of W23.links.sort((a,b)=>a.d-b.d)){ const A=W23.sites[l.i].city, B=W23.sites[l.j].city; if(A&&B) roadQueue.push({a:CITIES.indexOf(A),b:CITIES.indexOf(B),ga:l.gi,gb:l.gj,x:A.x,z:A.z}); } for(const t of towers) if(t.ruinName) roadQueue.push({x:t.x,z:t.z}); }\n  else {\n  for(const t of caps) linkTown(t);\n")
r("    inTree.push(best[1]); rest.splice(rest.indexOf(best[1]),1);\n  }\n","    inTree.push(best[1]); rest.splice(rest.indexOf(best[1]),1);\n  }\n  }\n")
r("for(const [r0,r1,cnt] of [[1600,4000,6],[4000,12000,10],[12000,30000,14]])","for(const [r0,r1,cnt] of GEN>=23?[[3100,5400,6],[5400,13000,10],[13000,30000,14]]:[[1600,4000,6],[4000,12000,10],[12000,30000,14]])")
r("findPeaks(spawnPt.x,spawnPt.z,GEN>=7?1400:1100); queueMountainPaths();","findPeaks(spawnPt.x,spawnPt.z,GEN>=23?1750:GEN>=7?1400:1100); queueMountainPaths();")
# the road gangs
r("    // a fixed highway between two towns\n    if(job.tx!==undefined){","    if(GEN>=23){ if(search(job,()=>road23Gen(job))===PENDING){ roadQueue.unshift(job); break; } continue; }\n    // a fixed highway between two towns\n    if(job.tx!==undefined){")
r("if(!roadQueue.length&&GEN>=18&&!roadSpurs&&CITIES.length){ roadSpurs=true;","if(GEN>=23&&!roadQueue.length&&!roadSpurs&&CITIES.length){ roadSpurs=true; for(const c of CITIES) for(const e of exits23(c)){ const x=e.x+e.ux*16, z=e.z+e.uz*16; if(!roads.some(r=>!r.mtn&&r.pts.some(p=>Math.abs(p[0]-x)<8&&Math.abs(p[1]-z)<8))) roadQueue.push({x:c.x,z:c.z,a:CITIES.indexOf(c),ga:e.a,spur:1}); } }\n  if(!roadQueue.length&&GEN>=18&&!roadSpurs&&CITIES.length){ roadSpurs=true;")
r("function townExits(c){\n","function townExits(c){ if(c.v23) return exits23(c);\n")
r("function* astarGen(x0,z0,x1,z1,mode,maxIter,hwIn,memo){\n","function* astarGen(x0,z0,x1,z1,mode,maxIter,hwIn,memo){\n  if(GEN>=23){ if(mode==='near') mode='caravan'; else if(Math.hypot(x1-x0,z1-z0)>250){ const p=byRoad23(x0,z0,x1,z1); if(p) return p; } }\n")
# rules that measured the old, closer world
r("&&minDist(a.id,b.id)<240)","&&minDist(a.id,b.id)<(GEN>=23?800:240))")
r("&&minDist(a.id,b.id)<400)","&&minDist(a.id,b.id)<(GEN>=23?1500:400))")
r("dd=GEN>=14?(cap.city?cap.city.R:60)+K.R+160+Math.random()*260:","dd=GEN>=23?(cap.city?cap.city.R:60)+K.R+320+Math.random()*420:GEN>=14?(cap.city?cap.city.R:60)+K.R+160+Math.random()*260:")
r("    if(GEN>=14&&CITIES.some(c=>Math.hypot(c.x-s.x,c.z-s.z)<c.R+K.R+140)) continue;","    if(GEN>=14&&CITIES.some(c=>Math.hypot(c.x-s.x,c.z-s.z)<c.R+K.R+(GEN>=23?290:140))) continue;")
r("    const city=makeCity(s.x,s.z,kind,s.h); barCity(city); hcache.clear(); clearCityGround(city);\n    const t=addStruct","    const city=makeCity(s.x,s.z,kind,s.h,undefined,undefined,GEN>=23?found23(s.x,s.z,kind,f.id):undefined); barCity(city); hcache.clear(); clearCityGround(city);\n    const t=addStruct")
r("city=cs?makeCity(site.x,site.z,kind,cs.h):null; if(city){ barCity(city);","city=cs?makeCity(site.x,site.z,kind,cs.h,undefined,undefined,GEN>=23?found23(site.x,site.z,kind,fr.id):undefined):null; if(city){ barCity(city);")
r("const city=makeCity(t.x,t.z,kind,g0); barCity(city);","const city=makeCity(t.x,t.z,kind,g0,undefined,undefined,GEN>=23?found23(t.x,t.z,kind,t.fac):undefined); barCity(city);")
r("c._p23=null; plots23(c); } else {","c._p23=null; c._ex23=null; plots23(c); } else {")
# a planned town keeps its ground as it rises: nothing round it needs laying again
r("function growRest(c,lap){ c.sk=null;","function growRest(c,lap){ if(c.v23){ c.capNow=false; absorbStructs(c); hcache.clear(); clearCityGround(c); c.stations=null; rampGrid=new Map(); if(running) cityMeshLater(c); else buildCityMesh(c); if(c.t) buildTowerMesh(c.t); wallsFor=-1; if(c.folk&&c.folk.length) spawnFolk(c,c.folkFac); return; }\n  c.sk=null;")
r("const A=c.angles.map(a=>((a%6.2832)+6.2832)%6.2832).sort((a,b)=>a-b), n=A.length, hs=","const A=(c.v23?c.angles.concat(c.ia23||[]):c.angles).map(a=>((a%6.2832)+6.2832)%6.2832).sort((a,b)=>a-b), n=A.length, hs=")
# ---------- the deep places ----------
r("// ================= world setup =================",rd('caves23.js')+"\n// ================= world setup =================")
r("    const f=planCave('c'+rx+','+rz+','+t,px,pz,gx/L,gz/L,rawH,rnd,true);\n    if(f){ if(!featBarred(f)) addFeature(f); if(++nc>=(GEN>=7?2:1)) break; }","    const f=GEN>=23?boltCave23('c'+rx+','+rz+','+t,px,pz,gx/L,gz/L,rawH,rnd):planCave('c'+rx+','+rz+','+t,px,pz,gx/L,gz/L,rawH,rnd,true);\n    if(f){ if(!featBarred(f)) addFeature(f); if(++nc>=(GEN>=23?1:GEN>=7?2:1)) break; }")
r("  return planCave('s'+Math.round(s.x)+','+Math.round(s.z),s.x-ux*1.5","  if(GEN>=23){ const b=boltCave23('s'+Math.round(s.x)+','+Math.round(s.z),s.x-ux*1.5,s.z-uz*1.5,ux,uz,heightAt,rnd); if(b) return b; }\n  return planCave('s'+Math.round(s.x)+','+Math.round(s.z),s.x-ux*1.5")
r("  for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const k=gk(i,j); let L=featCols.get(k); if(!L){ L=[]; featCols.set(k,L); } L.push(f); }","  for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ if(f.has&&!f.has(i*CELL,j*CELL)) continue; const k=gk(i,j); let L=featCols.get(k); if(!L){ L=[]; featCols.set(k,L); } L.push(f); }")
# only the layers a cave touches are marched, not all the rock between it and the grass
r("    let lo=Math.min(h00,h10,h01,h11), hi=Math.max(h00,h10,h01,h11);\n    for(const [a,b]","    let lo=Math.min(h00,h10,h01,h11), hi=Math.max(h00,h10,h01,h11); const sl=lo, sh=hi; let dl=1e9, dh=-1e9;\n    for(const [a,b]")
r("      if(F) for(const f of F){ lo=Math.min(lo,f.y0); hi=Math.max(hi,f.y1); }\n      if(ec){ lo=Math.min(lo,ec[0]*VC); hi=Math.max(hi,ec[1]*VC); }\n    }","      if(F) for(const f of F){ if(f.span){ const q=f.span((gi+a)*CELL,(gj+b)*CELL); if(q){ lo=Math.min(lo,q[0]); dl=Math.min(dl,q[0]); dh=Math.max(dh,q[1]); } continue; } lo=Math.min(lo,f.y0); hi=Math.max(hi,f.y1); dl=Math.min(dl,f.y0); dh=Math.max(dh,f.y1); }\n      if(ec){ lo=Math.min(lo,ec[0]*VC); hi=Math.max(hi,ec[1]*VC); dl=Math.min(dl,ec[0]*VC); dh=Math.max(dh,ec[1]*VC); }\n    }\n    const gap0=Math.ceil(dh/VC)+2, gap1=Math.floor(sl/VC)-2;")
r("    for(let k=k0;k<k1;k++){\n      const cv=[pointS(gi,k,gj)","    for(let k=k0;k<k1;k++){ if(k>gap0&&k<gap1){ k=gap1-1; continue; }\n      const cv=[pointS(gi,k,gj)")
r("(solidAt(player.x,player.y+5,player.z)||solidAt(player.x,player.y+9,player.z));","(solidAt(player.x,player.y+5,player.z)||solidAt(player.x,player.y+9,player.z)||player.y<groundAt(player.x,player.z)-6);")
r("  if(player) player.under=!!under;\n","  if(player) player.under=!!under; caves23Tick(dt);\n")
r("  clearCities();\n  colony=newColony();","  clearCities(); caves23Clear();\n  colony=newColony();")
r("    for(let x=spawnPt.x-900;x<=spawnPt.x+900;x+=FREG) for(let z=spawnPt.z-900;z<=spawnPt.z+900;z+=FREG) ensureReg(x,z);","    const CR=W23?1450:900; for(let x=spawnPt.x-CR;x<=spawnPt.x+CR;x+=FREG) for(let z=spawnPt.z-CR;z<=spawnPt.z+CR;z+=FREG) ensureReg(x,z);")
r("filter(o=>o.d>40&&o.d<950)","filter(o=>o.d>40&&o.d<(W23?1500:950))")
r("if(caves>=16) break; const m=f.mouth;","if(caves>=(W23?34:16)) break; const m=f.mouth;")
# ---------- other people's things ----------
r("// ================= the deep places (world version 23) =================",rd('theft.js')+"\n// ================= the deep places (world version 23) =================")
r('<div id="fx"></div>','<div id="fx"></div><div id="eye23" hidden></div>')
r("#mark{position:fixed;","#eye23{position:absolute;left:50%;bottom:calc(150px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:rgba(10,8,5,.78);border:1.5px solid rgba(255,205,95,.4)}#eye23[hidden]{display:none}#eye23 svg{width:28px;height:28px}#eye23.hot{border-color:transparent;background:radial-gradient(closest-side,rgba(10,8,5,.92) 84%,transparent 86%),conic-gradient(#ff5a3c calc(var(--c,1)*360deg),rgba(255,255,255,.14) 0)}\n.say23{position:absolute;left:0;top:0;padding:4px 11px;border-radius:12px;background:rgba(12,9,6,.86);color:#fff;font:800 14px var(--display);white-space:nowrap;border:1px solid rgba(255,120,90,.55)}\n#prompt .steal{border-color:rgba(255,110,80,.6)!important}#prompt .ri{display:inline-block;position:static;width:20px;height:20px;vertical-align:-5px;margin:0 5px 0 10px}#prompt .ri svg{position:static;display:block;width:20px;height:20px}\n#banner.bad .bt{color:#ff7a5c}\n#mark{position:fixed;")
r("'<div class=\"card'+(a.ok?'':' dim')+'\">'+(a.key?'<kbd>'+a.key+'</kbd> ':'')+esc(a.label)+'</div>'","'<div class=\"card'+(a.ok?'':' dim')+(a.bad?' steal':'')+'\">'+(a.key?'<kbd>'+a.key+'</kbd> ':'')+(a.html?a.label:esc(a.label))+'</div>'")
r("    case 'chest': sFilt('sawtooth'","    case 'alarm23': [0,0.16,0.32].forEach(d=>{ sTone('square',660,660,0.1,0.05*v,d); sTone('square',880,880,0.1,0.04*v,d+0.07); }); break;\n    case 'chest': sFilt('sawtooth'") if s.count("    case 'chest': sFilt('sawtooth'")==1 else None
r("function hurtPlayer(dmg,cause,ctx){\n  if(!player.alive) return;","function hurtPlayer(dmg,cause,ctx){\n  if(!player.alive||guardBlow23(dmg,cause)) return;")
r("  if(h===player&&m&&duel&&duel.king===m) return true;\n  if(h.fac===fid) return false;","  if(h===player&&m&&duel&&duel.king===m) return true;\n  if(h===player&&HEAT.on&&HEAT.fac===fid) return true;\n  if(h.fac===fid) return false;")
r("    if(!mine) acts.push({key:'',label:stn.kind==='chest'?","    if(!mine&&stn.h&&stn.city) theftActions(acts,stn);\n    else if(!mine) acts.push({key:'',label:stn.kind==='chest'?")
r("at(h,'cupboard',h.w/2-1.3,cz); L[L.length-1].city=c;","at(h,'cupboard',h.w/2-1.3,cz); L[L.length-1].city=c; L[L.length-1].h=h;")
r("        if(!two){ at(h,'chest',h.w/2-1.5,-h.d/2+2.72); L[L.length-1].city=c; } }","        if(!two){ at(h,'chest',h.w/2-1.5,-h.d/2+2.72); L[L.length-1].city=c; L[L.length-1].h=h; } }\n      if(h.fl>=2&&!(h.shop==='library'||h.shop==='school'||h.hall)){ at(h,'chest',h.fl>=3?-1.3:0.3,h.d/2-1.75); const q=L[L.length-1]; q.y+=HOUSE_G; q.city=c; q.h=h; }")
r("  chestActions(acts);\n","  chestActions(acts); giveBackAction(acts);\n")
r("pathTick(dt); chestTick(dt); feedTick(); }","pathTick(dt); chestTick(dt); theftTick(dt); feedTick(); }")
r("  const fac=h?h.fac:null, F=fac?facById[fac]:null, mine=!!(F&&F.ruler===uid);\n","  if(d.op==='thief'){ const f=facById[d.f2]; if(f&&uid!==MY_ID) setGrudge(f,uid,d.on?time+0.6:-1); return; }\n  const fac=h?h.fac:null, F=fac?facById[fac]:null, mine=!!(F&&F.ruler===uid);\n")
r("  for(const f of featuresIn(x0,x0+CHUNK,z0,z0+CHUNK)) for(const p of f.ores){","  // (nothing grows or lies across the way into a deep cave)\n  if(GEN>=23) for(const f of features) if(f.deep&&Math.abs(f.mouth.x-x0-CHUNK/2)<60&&Math.abs(f.mouth.z-z0-CHUNK/2)<60){ const M=f.mouth, sx=Math.sin(M.face), cx=Math.cos(M.face); for(let q=objs.length-1;q>=0;q--){ const o=objs[q], dx=o.x-M.x, dz=o.z-M.z, al=dx*sx+dz*cx, pe=Math.abs(dx*cx-dz*sx); if(al>-9&&al<17&&pe<5.5+(isWoody(o.t)?1.5:0)) objs.splice(q,1); } }\n  for(const f of featuresIn(x0,x0+CHUNK,z0,z0+CHUNK)) for(const p of f.ores){")
# ---------- the beasts, and how people move ----------
r("// ================= other people's things (16 Dec) =================",rd('beast.js')+"\n// ================= other people's things (16 Dec) =================")
r("    else { animAnimal(R,m,dt); rigFlash(R,m.hurt>0); if(R.wheels)","    else { if(!beastStep(R,m,dt)){ animAnimal(R,m,dt); rigFlash(R,m.hurt>0); } if(R.wheels)")
r("  rtMark('characters'); mpRender(dt);","  beastsTick(dt); rtMark('characters'); mpRender(dt);")
r("  m.dead=true; m.killed=true; scene.remove(m.rig.g);\n","  beastDie(m); m.dead=true; m.killed=true; scene.remove(m.rig.g);\n")
r("initStore(); artLoad();","initStore(); artLoad(); beastFetch();")
r("  boar:{hp:70,r:0.55,","  fox:{hp:16,r:0.35,meat:1,walk:2.2,run:8.2,shy:9},\n  dog:{hp:40,r:0.35,meat:1,walk:1.7,run:6,shy:0,farm:true},\n  boar:{hp:70,r:0.55,")
r("  snake:[{n:'Grass snake'","  fox:[{n:'Fox',c:'#b8622c'},{n:'Arctic fox',c:'#e8e6e0'}], dog:[{n:'Dog',c:'#5a5a5e'},{n:'Dog',c:'#8a5a34'}],\n  snake:[{n:'Grass snake'")
r("      const k=wildKind(x,z,h,night);\n","      let k=wildKind(x,z,h,night); if((k==='rabbit'||k==='deer')&&Math.random()<0.17) k='fox';\n")
r("herd(k,x,z,{v:wildVariant(k,x,z,h)});","herd(k,x,z,{v:k==='fox'?(tempAt(x,z)<0.3?1:0):wildVariant(k,x,z,h)});")
r("  // livestock graze the pastures beside farms and on the edge of towns\n","  // a dog or two in every town\n  if(Math.random()<0.25){ const c=cityOf(P.x,P.z,10); if(c&&c.nodes.length&&mobs.filter(m=>m.kind==='dog'&&!m.dead).length<(c.kind==='village'?1:3)){ const n=c.nodes[(Math.random()*c.nodes.length)|0], d=Math.hypot(n.x-P.x,n.z-P.z); if(d>18&&d<70) spawnAnimal('dog',n.x,n.z,{farmed:true,lair:{x:n.x,z:n.z}}); } }\n  // livestock graze the pastures beside farms and on the edge of towns\n")
# jumping: a spring off the ground, a tuck through the air, knees that give on landing (the clips were there, never played)
r("function animModel(R,walk,moving,swing,climb,dt,swim,run){\n","""function animModel(R,walk,moving,swing,climb,dt,swim,run){
  const AM=R.model; if(R.air){ R.airT=(R.airT||0)+dt; AM.up=R.airT>(R.jumped?0.0:0.16); AM.fall=Math.max(AM.fall||0,-(R.vy||0)); }
  else { if(AM.up){ const hard=AM.fall||0; AM.up=false; if(R.airT>0.18&&!swim&&!R.riding){ AM.land=0.001; AM.landK=clamp(0.35+hard/16,0.35,1)*(moving?0.6:1); if(R.onLand) R.onLand(hard); } } R.airT=0; AM.fall=0; }
""")
r("  else if(R.work&&!(moving&&M.spd>0.35)) want=R.work;","  else if(M.up){ want=R.jumped&&R.airT<0.3&&(R.vy||0)>-1?'Jump_Start':'Jump_Loop'; ts=want==='Jump_Start'?2.9:1; }\n  else if(R.work&&!(moving&&M.spd>0.35)) want=R.work;")
r("const a=act(want); a.reset(); a.play(); M.baseA=a; M.base=want; }\n","const a=act(want); a.reset(); if(want==='Jump_Start'){ a.setLoop(THREE.LoopOnce,1); a.clampWhenFinished=true; a.time=0.22; } a.play(); M.baseA=a; M.base=want; }\n")
r("  M.prevW=Math.max(0,M.prevW-dt*5);","  M.prevW=Math.max(0,M.prevW-dt*(want==='Jump_Start'?16:M.land?9:5));")
r("  M.mixer.update(dt);\n}\n// (v148)","""  // landing: a quick give at the knees, laid over whatever the legs do next
  if(M.land){ M.land+=dt; const u=M.land/0.42, a=act('Jump_Land'); if(u>=1||M.up){ M.land=0; a.stop(); } else { if(!a.isRunning()){ a.reset(); a.setLoop(THREE.LoopOnce,1); a.clampWhenFinished=true; a.timeScale=1.9; a.play(); a.time=0.06; } const w=M.landK*Math.sin(Math.PI*Math.min(1,0.25+u*0.75))*(1-u*0.4); a.setEffectiveWeight(w); M.baseA.setEffectiveWeight(M.baseA.getEffectiveWeight()*(1-w)); } }
  M.mixer.update(dt);
  // the body leans into its speed and its turns, stretches as it springs and settles as it lands
  if(R.lean){ const yaw=R.g.rotation.y, tr=dt>0?Math.atan2(Math.sin(yaw-(M.yw===undefined?yaw:M.yw)),Math.cos(yaw-(M.yw===undefined?yaw:M.yw)))/dt:0; M.yw=yaw; const k=Math.min(1,dt*9), sp=moving&&!swim&&!R.riding?Math.min(1,M.spd/11):0; M.bank=lerp(M.bank||0,clamp(-tr*0.045*sp,-0.2,0.2),k); M.tip=lerp(M.tip||0,M.up?clamp((R.vy||0)*-0.012,-0.05,0.16)+0.06*Math.min(1,M.spd/7):sp*0.085,k); mesh23(R,M); }
}
function mesh23(R,M){ const m=R.mesh, s=R.sc0, st=M.up?clamp((R.vy||0)*0.006,-0.02,0.05):0, la=M.land?-0.055*M.landK*Math.sin(Math.PI*Math.min(1,M.land/0.3)):0; M.st=lerp(M.st||0,st+la,0.5); m.rotation.set(M.tip,0,M.bank); m.scale.set(s*(1-M.st*0.5),s*(1+M.st),s*(1-M.st*0.5)); }
// (v148)""")
r("    animRig(R,player.walk,player.moving&&(player.grounded||player.swimming),","    R.lean=true; R.air=!player.grounded&&!player.swimming&&!player.gliding&&!player.riding&&!player.sit&&!player.climbing; R.jumped=!!player.jumped; R.vy=player.vy; if(!R.onLand) R.onLand=h=>{ if(h>4) sfx('thud',clamp(h/14,0.35,1)); if(h>6) burst(player.x,player.y+0.08,player.z,'#b7a98a',h>13?12:5); if(h>13) nudge(Math.min(0.12,h*0.006)); };\n    animRig(R,player.walk,player.moving&&(player.grounded||player.swimming||!!R.air),")
r("let nc=0; for(let t=0;t<(GEN>=7?6:4);t++){\n    if(hash2(rx,rz,500+t)>(GEN>=7?0.7:0.42)) continue;","let nc=0; for(let t=0;t<(GEN>=23?22:GEN>=7?6:4);t++){\n    if(hash2(rx,rz,GEN>=23&&t>5?1500+t:500+t)>(GEN>=23?0.85:GEN>=7?0.7:0.42)) continue;")
r("const px=rx*FREG+18+hash2(rx,rz,510+t)*(FREG-36), pz=rz*FREG+18+hash2(rx,rz,520+t)*(FREG-36), h=rawH(px,pz);","const t2=GEN>=23&&t>5?t+1000:t, px=rx*FREG+18+hash2(rx,rz,510+t2)*(FREG-36), pz=rz*FREG+18+hash2(rx,rz,520+t2+(t2>t?300:0))*(FREG-36), h=rawH(px,pz);")
r("found23(s.x,s.z,kind,f.id):undefined); barCity(city); hcache.clear(); clearCityGround(city);","found23(s.x,s.z,kind,f.id):undefined); barCity(city); hcache.clear(); cutRoads23(city); clearCityGround(city);")
r("found23(site.x,site.z,kind,fr.id):undefined):null; if(city){ barCity(city);","found23(site.x,site.z,kind,fr.id):undefined):null; if(city){ cutRoads23(city); barCity(city);")
r("found23(t.x,t.z,kind,t.fac):undefined); barCity(city); hcache.clear();","found23(t.x,t.z,kind,t.fac):undefined); barCity(city); hcache.clear(); cutRoads23(city);")

# ---- walls that protect their defenders ----
# The breastwork faces the enemy: a chest-high parapet along the OUTER edge of the walk with merlons rising from it,
# so defenders stand behind stone; the low rail on the town side only keeps you on the walk. It is solid too.
r("    for(const lx of [-s.len/4,s.len/4]) put(B,CGEO.box,lx,wt+0.42,0.62,0,0.85,0.85,0.55,col);\n",
  "    // the breastwork faces the enemy: a chest-high parapet along the outer edge, merlons rising from it, so the\n"
  "    // defenders on the walk stand behind stone; the low rail on the town side only keeps you on the walk\n"
  "    put(B,CGEO.box,0,wt+0.55,0.66,0,s.len+0.05,1.1,0.48,col);\n"
  "    for(const lx of [-s.len/4,s.len/4]) put(B,CGEO.box,lx,wt+1.5,0.66,0,0.9,0.8,0.48,col);\n")
r("if(par){ const ix=-Math.sin(ry), iz=-Math.cos(ry); col({x:x+ix*0.82,z:z+iz*0.82,rot:ry,hx:sl/2+0.05,hz:0.1,hi:TOP+0.95,city:c,br:3}); }",
  "if(par){ const ix=-Math.sin(ry), iz=-Math.cos(ry); col({x:x+ix*0.82,z:z+iz*0.82,rot:ry,hx:sl/2+0.05,hz:0.1,hi:TOP+0.95,city:c,br:3}); }\n"
  "      col({x:x+Math.sin(ry)*0.66,z:z+Math.cos(ry)*0.66,rot:ry,hx:sl/2+0.05,hz:0.24,hi:TOP+1.1,city:c,br:3});   // the outer breastwork")
r("if(par) col({x:x-ox*0.82,z:z-oz*0.82,rot:ry,hx:len/2+0.05,hz:0.1,hi:TOP+0.95,city:c,br:3});",
  "if(par) col({x:x-ox*0.82,z:z-oz*0.82,rot:ry,hx:len/2+0.05,hz:0.1,hi:TOP+0.95,city:c,br:3});\n"
  "        col({x:x+ox*0.66,z:z+oz*0.66,rot:ry,hx:len/2+0.05,hz:0.24,hi:TOP+1.1,city:c,br:3});   // the outer breastwork")
# Tower crowns: tall merlons with the archers behind them; a roof rides on posts above their heads, so the defenders
# show and their arrows leave through the gaps (they stood inside the cone before)
r("      for(let i=0;i<8;i++){ const a=i/8*6.2832; put(B,CGEO.box,Math.cos(a)*r*0.9,wt+3.35,Math.sin(a)*r*0.9,-a,0.6,0.8,0.6,'#9d978c'); }\n"
  "      if(t.cone) put(B,CGEO.cone,0,wt+5.0,0,0,r*1.15,3.6,r*1.15,fc);\n",
  "      // the crown: tall merlons with the archers standing behind them; a roof, where there is one, rides on posts\n"
  "      // above their heads, so the defenders show and their arrows leave through the gaps\n"
  "      for(let i=0;i<8;i++){ const a=i/8*6.2832; put(B,CGEO.box,Math.cos(a)*r*0.9,wt+3.6,Math.sin(a)*r*0.9,-a,0.6,1.3,0.6,'#9d978c'); if(t.cone&&i%2===0) put(B,CGEO.box,Math.cos(a)*r*0.9,wt+4.65,Math.sin(a)*r*0.9,-a,0.2,0.8,0.2,'#6b4f37'); }\n"
  "      if(t.cone) put(B,CGEO.cone,0,wt+6.85,0,0,r*1.15,3.6,r*1.15,fc);\n")
r("    for(let i=0;i<8;i++){ const a=i/8*6.2832; put(B,CGEO.box,Math.cos(a)*t.r*0.9,t.h+0.4,Math.sin(a)*t.r*0.9,-a,0.6,0.8,0.6,'#9d978c'); }\n"
  "    if(t.cone) put(B,CGEO.cone,0,t.h+2,0,0,t.r*1.15,3.6,t.r*1.15,fc);\n",
  "    for(let i=0;i<8;i++){ const a=i/8*6.2832; put(B,CGEO.box,Math.cos(a)*t.r*0.9,t.h+0.65,Math.sin(a)*t.r*0.9,-a,0.6,1.3,0.6,'#9d978c'); if(t.cone&&i%2===0) put(B,CGEO.box,Math.cos(a)*t.r*0.9,t.h+1.7,Math.sin(a)*t.r*0.9,-a,0.2,0.8,0.2,'#6b4f37'); }\n"
  "    if(t.cone) put(B,CGEO.cone,0,t.h+3.9,0,0,t.r*1.15,3.6,t.r*1.15,fc);\n")
# the archers stand toward the outside of the tower top, facing out, close behind the merlons
r("for(const w of c.wtowers) posts.push({x:w.x,z:w.z,perch:w.top!==undefined?w.top+2.95:w.y+w.h+0.15,archer:true});",
  "for(const w of c.wtowers){ const L=Math.hypot(w.x-c.x,w.z-c.z)||1, k=Math.min(0.9,w.r*0.45); posts.push({x:w.x+(w.x-c.x)/L*k,z:w.z+(w.z-c.z)/L*k,perch:w.top!==undefined?w.top+2.95:w.y+w.h+0.15,archer:true,face:Math.atan2(w.x-c.x,w.z-c.z)}); }")
