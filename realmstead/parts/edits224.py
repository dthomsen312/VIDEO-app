# (edits224) builders raise what you set down, piece by piece, and you may hammer along (parts/raise.js; docs/owntown.md)
RS=rd('raise.js')
r("// ================= title & boot =================\n",RS+"\n// ================= title & boot =================\n")
# ---- set down: a building site first; done: the building itself, with nothing cleared again ----
r("function buildFor(owner,fac,d){\n  const id=d.type,","function buildFor(owner,fac,d,now){\n  if(!now&&!rseNow()&&rseWay(d.type)) return rseBegin(owner,fac,d);\n  const id=d.type,")
r("const o={owner,fac,face:+d.face||0,workers:[],current:+d.current||undefined};","const o={owner,fac,face:+d.face||0,workers:[],current:+d.current||undefined,noClear:!!now||undefined};")
r("&&d.face!==undefined?+d.face:undefined,noClear:id==='gaswell'});","&&d.face!==undefined?+d.face:undefined,noClear:id==='gaswell'||!!now});")
r("  if(SETD[id]){ SDN.new={k:shopKey(p.x,p.z)}; SHOPR.t=0; }\n","  if(SETD[id]&&rseNow()){ SDN.news.add(shopKey(p.x,p.z)); SHOPR.t=0; }\n")
r("  if(WORK_IDS.has(id)&&(b.slots||0)>0) note(b.name+' built. Idle","  if(!rseNow()&&rseWay(id)){ if(!RSE.told){ RSE.told=1; note('Builders are on their way',col); } }\n  else if(WORK_IDS.has(id)&&(b.slots||0)>0) note(b.name+' built. Idle")
r("if(SDN.new&&SDN.new.k===k){ SDN.new=null; renown(20);","if(SDN.news.delete(k)){ renown(20);")
r("const SDN={id:null,","const SDN={news:new Set(),sent:[],id:null,")
r("function buildStructMesh(s){\n  const g=new THREE.Group();","function buildStructMesh(s){\n  if(s.rz!==undefined) return rseMesh(s);\n  const g=new THREE.Group();")
# ---- the work ----
r("  navTick();   // (edits208)\n","  navTick();   // (edits208)\n  rseTick(dt);\n")
r("  if(m.job){\n    const s=m.job, idx=Math.max(0,(s.workers||[]).indexOf(m)), sp=workSpot(s,idx,m)","  if(m.bld!==undefined&&rseAI(m,dt)) return;\n  if(m.job){\n    const s=m.job, idx=Math.max(0,(s.workers||[]).indexOf(m)), sp=workSpot(s,idx,m)")
# ---- you hammer along ----
r("  // dragons: an egg on a peak, your roost, your dragons\n","  { const b=rseNear(), w=b&&player.rsb===b.id?'Stop':'Build'; if(b) acts.push({of:b,key:'E',label:w,say:w,ok:true,run:()=>rseJoin(b)}); }   // (edits224)\n  // dragons: an egg on a peak, your roost, your dragons\n")
r("function primary(){ if(player) player.lastSwing=time*DAY_SEC;","function primary(){ if(player) player.lastSwing=time*DAY_SEC; if(player&&player.rsb){ const t=pickTarget(); if(!t||t.kind==='struct'){ player.cd=0.3; return; } rseStop(); }")
r("  else if(curTool()==='shovel'&&player.alive){ tg.innerHTML=","  else if(player.rsb&&structById.has(player.rsb)) tg.innerHTML=rseSay(structById.get(player.rsb));\n  else if(curTool()==='shovel'&&player.alive){ tg.innerHTML=")
r("(s.fac&&s.fac!==player.fac&&facById[s.fac]?' of '+facById[s.fac].name:'')+(WORK_IDS.has(s.type)?","(s.fac&&s.fac!==player.fac&&facById[s.fac]?' of '+facById[s.fac].name:'')+(s.rz!==undefined?' · '+rsePct(s):'')+(WORK_IDS.has(s.type)?")
r("it=busy?'':curTool(), want=","it=busy?'':P.rsb?'hammer':curTool(), want=")
r("for(const k of ['hatchet','pickaxe','ipick','sword','shovel']) handTool(k).visible=true;","for(const k of ['hatchet','pickaxe','ipick','sword','shovel','hammer']) handTool(k).visible=true;")
r("for(const t of ['hatchet','pickaxe','sword','shovel']){ const m=armMesh(t);","for(const t of ['hatchet','pickaxe','sword','shovel','hammer']){ const m=armMesh(t);",2)
r("    const tool=curTool(); for(const k in player.tools)","    const tool=player.rsb?'hammer':curTool(); for(const k in player.tools)")
r("tl:tool!=='hand'&&!p.build?tool:''","tl:p.rsb?'hammer':tool!=='hand'&&!p.build?tool:''")
r("  shovel:[-0.20,-0.26,0.32, 0.55,0.16,0.80, 0.4,-0.85,0.2],\n","  hammer:[-0.24,-0.25,0.44, 0.16,0.92,0.36, -0.1,0.33,-0.94],\n  shovel:[-0.20,-0.26,0.32, 0.55,0.16,0.80, 0.4,-0.85,0.2],\n")
r("  shovel:[-0.21,-0.31,0.30, 0.66,0.28,0.70, 0.4,-0.85,0.35] };","  hammer:[-0.25,-0.31,0.40, 0.45,0.72,0.52, -0.3,0.55,-0.78],\n  shovel:[-0.21,-0.31,0.30, 0.66,0.28,0.70, 0.4,-0.85,0.35] };")
r("  sword:[[0.05,-0.30,-0.09,0.36,","  hammer:[[0.08,-0.21,-0.08,0.37, 0.05,0.86,-0.50, -0.1,-0.5,-0.86],[0.14,-0.12,-0.17,0.56, 0.12,0.66,0.74, -0.12,0.74,-0.66],[0.18,-0.12,-0.165,0.555, 0.12,0.70,0.70, -0.12,0.70,-0.70],[0.44]],\n  sword:[[0.05,-0.30,-0.09,0.36,")
# ---- saved, and told to friends ----
r("lvl:s.lvl,herd:s.herd,mem:s.mem})),","lvl:s.lvl,herd:s.herd,mem:s.mem,rz:s.rz!==undefined?r2(s.rz):undefined,rn:s.rn,pk:s.pk,hutN:s.hutN})),")
r("...(TY.SITES.has(s.type)?tyClean(s):{}),mem:memClean(s.mem)};\n    if(WORK_IDS","...(TY.SITES.has(s.type)?tyClean(s):{}),mem:memClean(s.mem),...rseClean(s)};\n    if(WORK_IDS")
r("...(TY.SITES.has(d.type)?tyClean(d):{}),mem:memClean(d.mem)};\n  if(d.type==='feast')","...(TY.SITES.has(d.type)?tyClean(d):{}),mem:memClean(d.mem),...rseClean(d)};\n  if(d.type==='feast')")
r("+(s.mem?JSON.stringify(s.mem):''); }\nfunction structUpd","+(s.mem?JSON.stringify(s.mem):'')+(s.rz!==undefined?'|'+Math.ceil(s.rz/s.rn*12)+','+Math.round((s.rr||0)*2):''); }\nfunction structUpd")
r("td:s.td&&r2(s.td),mem:s.mem||undefined}; }","td:s.td&&r2(s.td),mem:s.mem||undefined,rz:s.rz!==undefined?r2(s.rz):undefined,rr:s.rr?r2(s.rr):undefined}; }")
r("adit:s.adit?1:undefined,aditZ:s.aditZ}); }","adit:s.adit?1:undefined,aditZ:s.aditZ,rn:s.rn,pk:s.pk,hutN:s.hutN}); }")
r("  if(d.egg!==undefined) s.egg=d.egg;\n  if(s.type==='stable')","  if(d.egg!==undefined) s.egg=d.egg; if(s.rz!==undefined&&typeof d.rz==='number') rseTold(s,d);\n  if(s.type==='stable')")
r("[m.job?m.job.id:0,m.hiredFrom||0","[m.job?m.job.id:m.bld||0,m.hiredFrom||0",2)
r("    case 'build': if((mine","    case 'raise': rseAsk(uid,d); return;\n    case 'build': if((mine")
# ---- where a building not yet finished counts as one ----
r("{ const b=ALLB.find(b=>b.id===s.type); if(b){ const back={}; for(const k in b.cost) back[k]=Math.floor(b.cost[k]/2);","{ const b=ALLB.find(b=>b.id===rseOf(s.type)); if(b){ const back=s.rz!==undefined?rseBack(s,b.cost):{}; if(s.rz===undefined) for(const k in b.cost) back[k]=Math.floor(b.cost[k]/2);")
r("if(structs.some(s=>s.type==='warroom'&&s.fac===fac)) return 'Only one';","if(structs.some(s=>rseOf(s.type)==='warroom'&&s.fac===fac)) return 'Only one';")
r("ok:()=>structs.some(s=>s.type==='hut'&&(s.owner===MY_ID","ok:()=>structs.some(s=>rseOf(s.type)==='hut'&&(s.owner===MY_ID")
r("structs.some(s=>s.type===t&&(s.owner===MY_ID||(!!player.fac&&s.fac===player.fac)))","structs.some(s=>rseOf(s.type)===t&&(s.owner===MY_ID||(!!player.fac&&s.fac===player.fac)))")
r("v:()=>structs.filter(s=>s.type==='hut'&&s.fac===player.fac).length","v:()=>structs.filter(s=>rseOf(s.type)==='hut'&&s.fac===player.fac).length")
r("if(!(WORK_IDS.has(s.type)||SETD[s.type])||s.fac!==old||","if(!(WORK_IDS.has(rseOf(s.type))||SETD[rseOf(s.type)]||s.rz!==undefined)||s.fac!==old||")
# ---- found by a reading of all this (31 Dec; tests/play/crew.test.mjs) ----
# hired builders take no jobs and are no mouths of yours; one of yours called to a job puts the hammer away first
r("  for(const m of facVillagers(fid)){\n    if(m.job&&","  for(const m of facVillagers(fid)){\n    if(m.bhire) continue;\n    if(m.job&&")
r("const give=(m,s)=>{ m.job=s;","const give=(m,s)=>{ if(m.bham) rseLeave(m); m.job=s;")
r("const myVillagers=()=>mobs.filter(m=>m.kind==='villager'&&!m.dead&&m.fac===player.fac);","const myVillagers=()=>mobs.filter(m=>m.kind==='villager'&&!m.dead&&!m.bhire&&m.fac===player.fac);")
# what was really paid goes with the site; a building teaches its builder when it stands
r("const k=(1-0.04*(lvlOf(skills.building)-1))*(1-0.08*boon('build')); const o={};","const k=costK(); const o={};")
r("function effCost(cost){","const costK=()=>(1-0.04*(lvlOf(skills.building)-1))*(1-0.08*boon('build'));\nfunction effCost(cost){")
r("  pay(p.cost); addXp('building',3); tally('build_'+id); sfx('build');","  pay(p.cost); if(rseNow()||!rseWay(id)) addXp('building',3); tally('build_'+id); sfx('build');")
r("hutN:colony.stats.health>=2?3:2};\n  if(p.mine)","hutN:colony.stats.health>=2?3:2,pk:Math.floor(costK()*1000)/1000};\n  if(p.mine)")
# a fire taken takes its shops' sites as it takes its shops
r("(SETD[s.type]?NEIGHBOURHOOD:TIERS[t.tier].radius)||SETD[s.type]&&facTowers(old)","(SETD[rseOf(s.type)]?NEIGHBOURHOOD:TIERS[t.tier].radius)||SETD[rseOf(s.type)]&&facTowers(old)")
# a set-down shop keeps its size on the building, for whoever holds it next
r("if(host){ if(!u) delete SHOPS[k]; else if(!o||o.o!==u||!o.s) SHOPS[k]={o:u,lv:o?o.lv:1,s:1};","if(host){ if(!u){ if(o) q.set.lvl=o.lv; delete SHOPS[k]; } else if(!o||o.o!==u||!o.s) SHOPS[k]={o:u,lv:o?o.lv:clamp(q.set.lvl|0||1,1,3),s:1};")
r("    if(o&&o.o!==MY_ID){ shopBack(k,","    if(o&&o.o!==MY_ID&&q.sd) continue;   // (taken with its land: setKeep closes it with its till once the building's news has come)\n    if(o&&o.o!==MY_ID){ shopBack(k,")
r("  if(d.egg!==undefined) s.egg=d.egg; if(s.rz!==undefined","  if(d.egg!==undefined) s.egg=d.egg; if(SETD[s.type]) s.lvl=d.lvl|0||undefined; if(s.rz!==undefined")
# a building in its own site's place: the claims, the walls and the plants round it stay as they are
r("function addStruct(type,x,z,o){\n","let siteGone=null;   // (edits224) the building site just taken away: {type, x, z, v: the claims' version before it went}\nfunction addStruct(type,x,z,o){\n  const own=siteGone&&siteGone.type==='~'+type&&Math.abs(siteGone.x-x)<0.006&&Math.abs(siteGone.z-z)<0.006?siteGone:null; siteGone=null;\n")
r("    if(DISTRICT_TYPES.has(type)) claimVersion++;\n    if(BSIZE[type]){","    if(DISTRICT_TYPES.has(type)){ if(own&&claimVersion===own.v+1) claimVersion=own.v; else claimVersion++; }\n    if(BSIZE[type]&&!own){")
r("  if(DISTRICT_TYPES.has(s.type)) claimVersion++;\n  if(s.type===\"ladder\"","  siteGone=s.rz!==undefined?{type:s.type,x:s.x,z:s.z,v:claimVersion}:null; if(DISTRICT_TYPES.has(s.type)) claimVersion++;\n  if(s.type===\"ladder\"")
# a home of two floors that you built yourself: its stair and its upper floor hold you
r("    if(s.cols&&s.cols.length>24){\n      const C=structGrid(s)","    if(ey!==undefined&&s.mini&&s.mini.houses.length&&s.mini.houses[0].fl>1) homeFloors(s.mini.houses,e,ey);\n    if(s.cols&&s.cols.length>24){\n      const C=structGrid(s)")
# your own tool taken in hand again
r("if(n>=1&&n<=5){ player.sel=n-1; player.build=null; buildHotbar(); }","if(n>=1&&n<=5){ if(player.rsb) rseStop(); player.sel=n-1; player.build=null; buildHotbar(); }")
r("e.stopPropagation(); player.sel=+b.dataset.i; player.build=null; buildHotbar(); }));","e.stopPropagation(); if(player.rsb) rseStop(); player.sel=+b.dataset.i; player.build=null; buildHotbar(); }));")
# a friend's page: what you asked the host for a moment ago takes its room already
r("  if(net.guest()) net.req(Object.assign({op:'build'},d)); else buildFor(MY_ID,player.fac,d);","  if(net.guest()){ net.req(Object.assign({op:'build'},d)); if(setWay(id)) SDN.sent.push({t:performance.now(),r:[p.x,p.z,p.face||0,BSIZE[id][0]/2,BSIZE[id][1]/2]}); } else buildFor(MY_ID,player.fac,d);")
r("  const R=[x,z,ry,hw,hd];\n","  const R=[x,z,ry,hw,hd]; if(SDN.sent.length){ const now=performance.now(); SDN.sent=SDN.sent.filter(q=>now-q.t<4000); if(SDN.sent.some(q=>rectsMeet(R,q.r,0.6))) return 'Something is in the way'; }\n")
# the host gone: hired builders with it, your own people free for the next beat
r("|(m.kind==='soldier'&&(m.garrOf||m.guardOf||m.army||m.kg)?256:0)|","|(m.bhire||m.kind==='soldier'&&(m.garrOf||m.guardOf||m.army||m.kg)?256:0)|")
r("if(m.kind==='villager'){ m.job=structById.get(m.jobId)||null;","if(m.kind==='villager'){ const q=structById.get(m.jobId); m.job=q&&q.rz===undefined?q:null; if(m.bham) rseLeave(m);")
