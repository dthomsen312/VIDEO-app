# edits10: what playing it over and over turned up

# (online) a ruler whose line drops for a moment is not away: the troops go to stand guard at the fire only after ten
# seconds without them, so patchy wifi no longer sends them out and back with a "While you were away…" each time
r("""function absentTick(){
  if(!net.active||!net.isHost) return;
  for(const F of factions){ if(F.fallen||!isFounded(F)||!F.ruler||F.ruler==='ai') continue; if(rulerHere(F)) recallReserves(F); else postReserves(F); }
}""","""const AWAY_GRACE=10000, awaySince=new Map();
function absentTick(){
  if(!net.active||!net.isHost) return;
  const now=performance.now();
  for(const F of factions){ if(F.fallen||!isFounded(F)||!F.ruler||F.ruler==='ai') continue;
    if(rulerHere(F)){ awaySince.delete(F.id); recallReserves(F); }
    else { if(!awaySince.has(F.id)) awaySince.set(F.id,now); if(now-awaySince.get(F.id)>=AWAY_GRACE) postReserves(F); } }
}""")

# (found on the live site) a picture or the animals that fail to come are asked for again, four times over about fifteen
# seconds: once, the moment after a deploy, one picture came back 404 and that whole session played on flat ground
r("""  const pic=u=>fetch('art/'+u).then(r=>{ if(!r.ok) throw new Error(u+' '+r.status); return r.blob(); }).then(b=>createImageBitmap(b)).then(b=>{ ART.n++; artBar(); return b; });""",
  """  const pic=u=>artGet(u,r=>r.blob()).then(b=>createImageBitmap(b)).then(b=>{ ART.n++; artBar(); return b; });""")
r("""function artLoad(){""","""// a file of the art, asked for again after 1.5, 3, 4.5 and 6 s if it does not come (a new query each time, so nothing
// on the way hands back the failure again)
function artGet(u,take,k=0){
  return fetch('art/'+u+(k?'?again='+k:'')).then(r=>{ if(!r.ok) throw new Error(u+' '+r.status); return take(r); })
    .catch(e=>{ if(k>=4) throw e; return new Promise(ok=>setTimeout(ok,1500*(k+1))).then(()=>artGet(u,take,k+1)); });
}
function artLoad(){""")
r("""const beastFetch=()=>fetch('art/beasts.json').then(r=>r.json()).then(j=>{""","""const beastFetch=()=>artGet('beasts.json',r=>r.json()).then(j=>{""")
# a bot that could not get through a door says what stood round it (walls of a realm, buildings, things built,
# trees, people), where it ended up in the house's own frame, and whether it was riding
r("""  // ---- the tests ----
  const T={};""","""  // what a walker could bump into within r of (x,z): for a bot's report when it could not get somewhere
  const inWay=(x,z,r)=>{ const out=[], far=w=>Math.hypot(w.x-x,w.z-z)-(w.post?(w.pr||0.55):Math.max(w.hx||0,w.hz||0)), kx=Math.floor(x/WG), kz=Math.floor(z/WG);
    for(let ix=kx-1;ix<=kx+1;ix++) for(let iz=kz-1;iz<=kz+1;iz++){ const L=wallGrid.get((ix+5000)*10007+(iz+5000)); if(L) for(const w of L) if(far(w)<r) out.push('realm wall'+(w.gate?' gate':'')); }
    const C=CITIES.length?cityColsAt(x,z):null; if(C) for(const w of C) if(far(w)<r) out.push((w.house?'house':w.gate?'gate':w.wall?'town wall':w.post?'post':'piece')+(w.door?' door':'')+' '+far(w).toFixed(1));
    if(innGrid.size){ const L=innGrid.get((Math.floor(x/WG)+5000)*10007+(Math.floor(z/WG)+5000)); if(L) for(const w of L) if(far(w)<r) out.push('inn'); }
    for(const s of structs) if(Math.hypot(s.x-x,s.z-z)<r+3) out.push('built '+s.type+(s.fac?' of '+s.fac:''));
    for(const o of objsNear(x,z,r+1)) if(OBJ[o.t]&&OBJ[o.t].col&&o.alive!==false) out.push(o.t);
    for(const m of mobs) if(!m.dead&&Math.hypot(m.x-x,m.z-z)<r) out.push('person '+(m.kind||'?'));
    if(player.riding) out.push('riding');
    return [...new Set(out)].slice(0,16); };
  // ---- the tests ----
  const T={};""")
r("""log('door',{at:nm,x:Math.round(h.x),z:Math.round(h.z),style:h.style,shop:h.shop||null}); continue; }""",
  """log('door',{at:nm,x:Math.round(h.x),z:Math.round(h.z),style:h.style,shop:h.shop||null,lx:+lx.toFixed(2),lz:+lz.toFixed(2),w:h.w,d:h.d,doorX:h.doorX||0,by:inWay(player.x,player.z,1.4)}); continue; }""")
r("""slope:+slopeAt(player.x,player.z).toFixed(2)});""","""slope:+slopeAt(player.x,player.z).toFixed(2),near:inWay(player.x,player.z,1.4)});""")
r("""log('stairs',{at:nm,x:Math.round(h.x),z:Math.round(h.z)}); }""","""log('stairs',{at:nm,x:Math.round(h.x),z:Math.round(h.z),y:+player.y.toFixed(2),hy:+h.y.toFixed(2),me:[+player.x.toFixed(2),+player.z.toFixed(2)],near:inWay(player.x,player.z,1.4)}); }""")
# a dropped line loses nothing: what a page asks of the host, changes in the world or sends one player while its line
# is down waits, and goes a moment after the line is back (a guest has already paid for a building or a soldier it
# asked for). A blow struck meanwhile is not kept. The host holds a request from someone it does not see yet (a
# guest whose line has just come back is seen again a moment later) instead of dropping it.
r("""presT:0,mobT:0,slowT:0,stT:0,saveT:60,gcT:1,hiddenFor:0,yield:false};""","""presT:0,mobT:0,slowT:0,stT:0,saveT:60,gcT:1,hiddenFor:0,yield:false,outbox:[],held:[],heldT:0};""")
r("""function mpSend(topic,data){ if(!MP.room||!MP.room.connected()) return; MP.room.emit(topic,data).catch(()=>{}); }""",
  """function mpSend(topic,data){
  if(!MP.room) return;
  if(!MP.room.connected()){ if(net.active&&(topic==='q'||topic==='w'||(topic==='p'&&data&&data.t!=='hurt'))&&MP.outbox.length<300) MP.outbox.push([topic,data]); return; }
  MP.room.emit(topic,data).catch(()=>{});
}
function mpFlush(){
  if(!net.active||!MP.room||!MP.room.connected()) return;
  const L=MP.outbox; MP.outbox=[];
  for(const [topic,d] of L){ if(topic==='q'&&net.isHost) hostReq(d,MY_ID); else mpSend(topic,d); }
}
function heldReqs(){
  MP.heldT=0; if(!net.active||!net.isHost){ MP.held=[]; return; }
  const now=performance.now(), L=MP.held; MP.held=[];
  for(const it of L){ if(avByUid(it[1])) hostReq(it[0],it[1]); else if(now-it[2]<15000) MP.held.push(it); }
  if(MP.held.length) MP.heldT=setTimeout(heldReqs,500);
}""")
r("""R.onConnection(up=>{ if(!net.active) return; if(!up){ if(net.isHost) cutOff(Infinity); } else if(MP.cut) MP.cutCheck=performance.now()+2500; },()=>{});""",
  """R.onConnection(up=>{ if(!net.active) return; if(!up){ if(net.isHost) cutOff(Infinity); } else { if(MP.cut) MP.cutCheck=performance.now()+2500; if(MP.outbox.length) setTimeout(mpFlush,1200); } },()=>{});""")
r("""    hostReq(msg.data||{},uid); },()=>{});""","""    const d=msg.data||{}; if(d.op!=='hello'&&!avByUid(uid)){ if(MP.held.length<200) MP.held.push([d,uid,performance.now()]); if(!MP.heldT) MP.heldT=setTimeout(heldReqs,300); return; }
    hostReq(d,uid); },()=>{});""")
r("""net.active=false; net.isHost=true; MP.inWorld=false; MY_ID='player'; MY_REALM='you';""","""net.active=false; net.isHost=true; MP.inWorld=false; MY_ID='player'; MY_REALM='you'; MP.outbox=[]; MP.held=[];""")
# (for tests) where a home's stair runs
r("""window.realmstead={tryPlace,""","""window.realmstead={stairOf,HOUSE_G,tryPlace,""")
# (from play: the tour bot could not get up the stairs of homes in its own town) in a two-storey home the settle
# stood against the low end of the stair, the only part low enough to step onto from the room, leaving a 30 cm gap by
# the front wall. It now stands against the stair's high half, so the whole low end is open to the room.
r("""const stairOf=h=>({x0:-h.w/2+HT,x1:-h.w/2+HT+0.9,zb:h.d/2-0.45,zt:-h.d/2+1.3});""",
  """const stairOf=h=>({x0:-h.w/2+HT,x1:-h.w/2+HT+0.9,zb:h.d/2-0.45,zt:-h.d/2+1.3});
const settle2Z=h=>{ const S=stairOf(h); return S.zt+(S.zb-S.zt)/2; };""")
r("""out.push([-w/2+(two?1.5:0.55),two?d/2-2.2:RW.z+1.7,0.3,0.8,undefined,1.0]);""","""out.push([-w/2+(two?1.5:0.55),two?settle2Z(h):RW.z+1.7,0.3,0.8,undefined,1.0]);""")
r("""obsL.push([two?d/2-2.2:RW.z+1.7,0.8]);""","""obsL.push([two?settle2Z(h):RW.z+1.7,0.8]);""")
r("""const cz=two?-0.65:RW.z+1.25, sz=two?d/2-2.2:RW.z+1.7;""","""const cz=two?-0.65:RW.z+1.25, sz=two?settle2Z(h):RW.z+1.7;""")
r("""cz=two?-0.65:rz+1.25, sz=two?h.d/2-2.2:rz+1.7;""","""cz=two?-0.65:rz+1.25, sz=two?settle2Z(h):rz+1.7;""")
# (from play: every wifi hiccup told the others "Bea has left the world." and then "Bea has entered the world.") a
# player who drops out is said to have left only once they have been gone the ten seconds after which they are away;
# one back before that is not said to have come back either
r("""presT:0,mobT:0,slowT:0,stT:0,saveT:60,gcT:1,hiddenFor:0,yield:false,outbox:[],held:[],heldT:0};""","""presT:0,mobT:0,slowT:0,stT:0,saveT:60,gcT:1,hiddenFor:0,yield:false,outbox:[],held:[],heldT:0,leftAt:new Map()};""")
r("""if(!a){ a=makeAvatar(p.peer,uid); MP.avatars.set(p.peer,a); if(net.active&&player){ nameOf(uid); setTimeout(()=>{ if(net.active&&MP.avatars.has(p.peer)) note(nameOf(uid)+' has entered the world.','#d8ae57'); },1500); } }""",
  """if(!a){ a=makeAvatar(p.peer,uid); MP.avatars.set(p.peer,a); const back=!!uid&&MP.leftAt.delete(uid); if(net.active&&player&&!back){ nameOf(uid); setTimeout(()=>{ if(net.active&&MP.avatars.has(p.peer)) note(nameOf(uid)+' has entered the world.','#d8ae57'); },1500); } }""")
r("""for(const [peer,a] of MP.avatars) if(!seen.has(peer)){ removeAvatar(a); MP.avatars.delete(peer); if(net.active) note(nameOf(a.uid)+' has left the world.','#a59d8c'); }""",
  """for(const [peer,a] of MP.avatars) if(!seen.has(peer)){ removeAvatar(a); MP.avatars.delete(peer); if(!net.active) continue;
    const u=a.uid; if(!u){ note(nameOf(u)+' has left the world.','#a59d8c'); continue; }
    const at=performance.now(); MP.leftAt.set(u,at);
    setTimeout(()=>{ if(MP.leftAt.get(u)!==at) return; MP.leftAt.delete(u); if(net.active&&!avByUid(u)) note(nameOf(u)+' has left the world.','#a59d8c'); },AWAY_GRACE); }""")
# (from two friends playing for eight minutes: "V orders: follow, hold, charge" came with every recruit, 75 times)
# the orders key is told with the first soldiers only, or not at all once orders have been given; the troops line by
# the map keeps its (V)
r("""  pay(cost); tally('recruit',n);
  if(net.active) net.req({op:'recruit',n,arch:!!arch});""","""  const first=!cnt('recruit')&&!cnt('order');
  pay(cost); tally('recruit',n);
  if(net.active) net.req({op:'recruit',n,arch:!!arch});""")
r("""  note("🛡 +"+(arch?n+" archers":n+" soldiers")+" · V orders: follow, hold, charge",facById[player.fac].color);""",
  """  note("🛡 +"+(arch?n+" archers":n+" soldiers")+(first?" · V orders: follow, hold, charge":""),facById[player.fac].color);""")
r("""  player.order=o; player.holdAt={x:player.x,z:player.z};
  if(net.guest()){""","""  player.order=o; player.holdAt={x:player.x,z:player.z}; tally('order');
  if(net.guest()){""")
# (from timing the boot: the title builds the world of the seed in its box to stand behind it, and Start built that
# same world again behind the loading card, about four seconds) Start plays the title's own world when its seed is the
# one in the box and nothing has been played on it; anything that makes or loads a world, and every start, clears that
r("""function baseReset(seed){
  farLandReset();""","""function baseReset(seed){
  titleFresh=false; farLandReset();""")
r("""function newSeed(){ return (Math.random()*999999)|0; }""","""function newSeed(){ return (Math.random()*999999)|0; }
var titleFresh=false;""")
r("""newWorld(+seedIn.value);
$('title-guide')""","""newWorld(+seedIn.value); titleFresh=true;
$('title-guide')""")
r("""$('reroll').addEventListener('click',()=>{ seedIn.value=newSeed(); newWorld(+seedIn.value); });
seedIn.addEventListener('change',()=>{ const v=parseInt(seedIn.value,10); if(!isNaN(v)) newWorld(v); });""",
  """$('reroll').addEventListener('click',()=>{ seedIn.value=newSeed(); newWorld(+seedIn.value); titleFresh=true; });
seedIn.addEventListener('change',()=>{ const v=parseInt(seedIn.value,10); if(!isNaN(v)){ newWorld(v); titleFresh=true; } });""")
r("""  setTimeout(()=>{ const _ts=performance.now(); try{ setup(); try{ rebuildWalls(); }catch(e){ console.error(e); } } finally { $('loading').hidden=true; PROF.total=performance.now()-_ts; }""",
  """  setTimeout(()=>{ const _ts=performance.now(); try{ setup(); try{ rebuildWalls(); }catch(e){ console.error(e); } } finally { titleFresh=false; $('loading').hidden=true; PROF.total=performance.now()-_ts; }""")
r("""  startGame(()=>{ newWorld(isNaN(v)?newSeed():v); cam.dist=8; cam.pitch=0.32; },'');""",
  """  startGame(()=>{ if(titleFresh&&v===SEED) streamChunks(player.x,player.z,14); else newWorld(isNaN(v)?newSeed():v); cam.dist=8; cam.pitch=0.32; },'');""")
# (for tests) dying and rising again
r("""window.realmstead={stairOf,HOUSE_G,tryPlace,""","""window.realmstead={die,respawn,stairOf,HOUSE_G,tryPlace,""")
# (from two friends at war for eight minutes: the fire nearest where you fell was the one the other's soldiers stood
# round, and one of them rose into those soldiers fifteen times in three minutes) you rise at the nearest of your fires
# with no enemy soldier within 60 m (as far as a soldier in battle looks); failing that on clear dry ground beyond
# them round the nearest fire; failing that where the world began, if no one waits there
r("""function respawn(){
  let pt=spawnPt;
  if(player.fac){ const own=facTowers(player.fac); if(own.length){ let b=own[0],bd=1e12; for(const o of own){ const d=Math.hypot(o.x-player.x,o.z-player.z); if(d<bd){bd=d;b=o;} } pt={x:b.x+TIERS[b.tier].col+2,z:b.z+TIERS[b.tier].col+2}; } }""",
  """function foesNear(x,z,r){ let n=0; for(const m of mobs){ if(m.dead||!m.fac||(m.kind!=='soldier'&&m.kind!=='king')||m.swayed||m.captive||m.jailed||m.yielded) continue; const dx=m.x-x, dz=m.z-z; if(dx*dx+dz*dz<r*r&&hostileToPlayer(m.fac,m)) n++; } return n; }
function riseAt(){
  const R=60, own=player.fac?facTowers(player.fac).slice():[], at=t=>({x:t.x+TIERS[t.tier].col+2,z:t.z+TIERS[t.tier].col+2});
  own.sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z));
  const pts=own.length?own.map(at):[spawnPt];
  for(const p of pts) if(!foesNear(p.x,p.z,R)) return p;
  const c=pts[0];
  for(let r=R+10;r<=R+190;r+=30) for(let k=0;k<16;k++){ const a=k/16*6.2832, x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r; if(groundAt(x,z)>1&&slopeAt(x,z)<0.5&&!cityOf(x,z,4)&&!foesNear(x,z,R)) return {x,z}; }
  return foesNear(spawnPt.x,spawnPt.z,R)?c:spawnPt;
}
function respawn(){
  let pt=riseAt();""")
# (the critic's tenth point, "the first village as a landmark from spawn: raise its smoke above the horizon"; and a
# town should look lived in) smoke from the chimneys of the homes whose fire is lit: parts/smoke.js
r("""function* cityMeshGen(c,slice){""",rd('smoke.js')+"""function* cityMeshGen(c,slice){""")
# a home notes where its chimney's pots end, as they are made
r("""put(B,box,cx,top+0.07,cz+dz,0,0.86,0.14,0.76,'#5a534b',HR); for(const s of [-1,1]) put(B,box,cx+s*0.17,top+0.3,cz+dz,Math.PI/4,0.17,0.34,0.17,'#8e5c48',HR); }""",
  """put(B,box,cx,top+0.07,cz+dz,0,0.86,0.14,0.76,'#5a534b',HR); for(const s of [-1,1]) put(B,box,cx+s*0.17,top+0.3,cz+dz,Math.PI/4,0.17,0.34,0.17,'#8e5c48',HR); h._chim=[cx,top+0.47,cz+dz]; }""")
r("""  const houses=c.houses.slice();""","""  const houses=c.houses.slice(), SMc=[];""")
r("""  for(const h of houses){ tile=tileOf(h.x,h.z); HB=h; HBM=at(h.x,h.y,h.z,h.ry); HTOP=h.fl>=4?11.4:h.fl===3?8.6:h.fl===2?5.8:3.0; houseParts(h,HBM,cutKind(h)?putH:put,fc); if(pause()){ yield; t0=performance.now(); } }""",
  """  for(const h of houses){ tile=tileOf(h.x,h.z); HB=h; HBM=at(h.x,h.y,h.z,h.ry); HTOP=h.fl>=4?11.4:h.fl===3?8.6:h.fl===2?5.8:3.0; h._chim=null; houseParts(h,HBM,cutKind(h)?putH:put,fc);
    if(h._chim){ const e=HBM.elements, q=h._chim; SMc.push({x:e[0]*q[0]+e[4]*q[1]+e[8]*q[2]+e[12],y:e[1]*q[0]+e[5]*q[1]+e[9]*q[2]+e[13],z:e[2]*q[0]+e[6]*q[1]+e[10]*q[2]+e[14],h,s:hash2(Math.round(h.x*7),Math.round(h.z*7),433)}); }
    if(pause()){ yield; t0=performance.now(); } }""")
r("""  if(!P.length){ swapOld(); return; }""","""  if(!P.length){ swapOld(); c.smoke=[]; SMOKE.dirty=true; return; }""")
r("""  swapOld(); scene.add(grp); c.mesh=grp;""","""  swapOld(); scene.add(grp); c.mesh=grp; c.smoke=smokeLit(SMc); SMOKE.dirty=true;""")
r("""meadowTick(dt); moteTick(dt);""","""meadowTick(dt); moteTick(dt); smokeTick(dt);""")
r("""window.realmstead={die,respawn,""","""window.realmstead={smoke:SMOKE,die,respawn,""")
# (for tests) raising your fire, stage by stage
r("""  forceRule:()=>{ if(!player.fac) foundRealm(); },""","""  forceRule:()=>{ if(!player.fac) foundRealm(); }, upgradeTower, TIERS,""")
