# edits12: the owner's notes from playing, 19 Dec ("I want it to feel a lot more intense when you're in a war ... It
# should prompt you on your screen"; a countdown to an army's arrival from its distance, its numbers and its engines)

# ---- war you feel: a card when a war begins for your realm, however it began ----
r("""#banner.bad .bt{color:#ff7a5c}""","""#banner.bad .bt{color:#ff7a5c}
#banner.war .bt{color:#ff5a46;font-size:clamp(52px,8vw,96px);letter-spacing:.06em;text-shadow:0 3px 0 rgba(0,0,0,.7),0 0 28px rgba(150,16,8,.85),0 8px 40px rgba(0,0,0,.8)}#banner.war .bs{font-size:22px;letter-spacing:.04em}
#banner.war.in{animation:wbin .5s cubic-bezier(.2,1.5,.35,1) forwards}@keyframes wbin{from{opacity:0;transform:scale(1.7)}60%{opacity:1}to{opacity:1;transform:none}}
#warfx{position:fixed;inset:0;opacity:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(120,8,4,0) 40%,rgba(120,8,4,.5) 78%,rgba(40,2,0,.85) 100%)}
#warfx.on{animation:warp 3.4s ease-out forwards}@keyframes warp{0%{opacity:0}7%{opacity:1}26%{opacity:.4}38%{opacity:.85}100%{opacity:0}}
#warfx.near{animation:warp 2.2s ease-out forwards}
#warbar{position:absolute;left:50%;top:calc(62px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:5px;pointer-events:none;z-index:3}
#warbar .wb{display:flex;align-items:center;gap:9px;padding:4px 14px;border-radius:999px;background:rgba(36,14,10,.92);border:2px solid rgba(214,92,70,.6);font:800 14px var(--body);color:#ede5d3;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.4)}
#warbar .wb-f{max-width:180px;overflow:hidden;text-overflow:ellipsis}#warbar .wb-n,#warbar .wb-a{color:#e8dcc4}#warbar .wb-ram,#warbar .wb-treb{display:inline-flex;align-items:center;gap:2px}#warbar svg{width:20px;height:20px}
#warbar .wb-t{font:800 16px var(--display);color:#ff7a5c;min-width:44px;text-align:right;font-variant-numeric:tabular-nums}#warbar .wb.close .wb-t{animation:wbt 1s ease-in-out infinite}@keyframes wbt{50%{opacity:.45}}
@media (prefers-reduced-motion:reduce){#warfx.on,#warfx.near,#warbar .wb.close .wb-t,#banner.war.in{animation:none}#banner.war.in{opacity:1}}""")
r("""<div id="flashfx"></div><div id="banner"></div>""","""<div id="flashfx"></div><div id="warfx"></div><div id="banner"></div>""")
r("""  <canvas id="compass"></canvas>""","""  <canvas id="compass"></canvas>
  <div id="warbar" hidden></div>""")
# the war card is held longer than the others
# (and cuts in before any card showing or waiting)
r("""el.classList.add('in'); setTimeout(()=>{ el.classList.remove('in'); el.classList.add('out'); setTimeout(bannerNext,360); },b.kind==='place'?2600:2300); }""",
  """el.classList.add('in'); BN.tm=setTimeout(()=>{ el.classList.remove('in'); el.classList.add('out'); BN.tm=setTimeout(bannerNext,360); },b.kind==='war'?3800:b.kind==='place'?2600:2300); }
function bannerNow(title,sub,kind){ clearTimeout(BN.tm); BN.q=BN.q.filter(b=>b.kind!==kind||b.title!==title||b.sub!==sub); BN.q.unshift({title,sub:sub||'',kind:kind||''}); bannerNext(); }""")
# a war horn (two low brass voices swelling through a filter that opens), and the war drums under it
r("""    case 'alarm23':""","""    case 'warhorn': sFilt('sawtooth',98,104,2.1,0.11*v,'lowpass',520,1.6,0,[4.5,1.2]); sFilt('sawtooth',147,152,2.0,0.07*v,'lowpass',760,1.4,0.06,[4.8,1.4]); sFilt('sawtooth',196,190,1.2,0.035*v,'lowpass',900,1.2,0.75,[5,2]); sNoise('lowpass',300,0.5,0.05*v,0.7,0.02); break;
    case 'wardrum': [0.15,0.6,1.05,1.3].forEach((d,i)=>{ sTone('sine',i===3?62:72,34,0.42,0.3*v,d); sNoise('lowpass',420,0.12,0.2*v,1,d); }); break;
    case 'alarm23':""")
# a war that begins for your realm, however it began (a realm declaring it, a blow you struck, a war your liege takes
# up), is shown once: the wars already on when a world is loaded, or when you light your first fire or swear to a realm,
# are known and shown no card
r("""function setWar(a,b,war,quiet){""","""var WAR={shown:[],known:null,fac:null,declT:-1e9,near:false,list:[]};
function warWatch(){
  const me=player?player.fac:null; if(!me){ WAR.known=null; WAR.fac=null; return; }
  const now=new Set(); for(const f of factions) if(f.id!==me&&!f.fallen&&atWar(me,f.id)) now.add(f.id);
  if(WAR.fac!==me||!WAR.known){ WAR.fac=me; WAR.known=now; return; }
  for(const id of now) if(!WAR.known.has(id)) warCard(id);
  WAR.known=now;
}
function warCard(fid){
  const F=facById[fid]; if(!F) return;
  WAR.shown.push({fac:fid,t:time}); WAR.declT=performance.now();
  bannerNow('War',F.name,'war'); sfx('warhorn'); sfx('wardrum'); flash('#3a0804',0.34); nudge(0.13);
  const fx=$('warfx'); if(fx){ fx.className=''; void fx.offsetWidth; fx.className='on'; }
}
// the war mood (the battle music): for a while after a war begins, and while an army that marches on your realm is
// within two minutes of it or at its walls
function warMood(){ return performance.now()-WAR.declT<25000||WAR.near; }
function setWar(a,b,war,quiet){""")
r("""function musMode(){ const now=SND.ctx.currentTime; if(SND.fightT&&now-SND.fightT<7) return 'battle';""",
  """function musMode(){ const now=SND.ctx.currentTime; if(SND.fightT&&now-SND.fightT<7||warMood()) return 'battle';""")
r("""  hudTimer-=dt; if(hudTimer>0) return; hudTimer=0.1;""","""  hudTimer-=dt; if(hudTimer>0) return; hudTimer=0.1;
  warWatch(); warBar();""")
r("""function baseReset(seed){""","""function baseReset(seed){ WAR.known=null; WAR.near=false;""")

# ---- an army's pace, and the time it needs to reach its target ----
# A small army marches at 3 m/s as before; a great host slower (its column strung out), to 2.16 m/s at 120; rams
# hold it to 2.2 m/s and a trebuchet to 1.5. An army raised against a walled city brings its engines: a ram for every
# 25 soldiers (one to three), and a host of 40 or more a trebuchet as well (one for every 45, at most two). Reckoned
# far from anyone, the engines take the walls' strength away: rams a third of it, a trebuchet nearly half again.
r("""function raiseArmy(fac,from,target,n,arch){
  if(n<4) return null;
  const a={id:++armySeq,fac,n,arch:arch||Math.floor(n*0.25),x:from.x,z:from.z,route:[[from.x,from.z]],idx:0,target:target.id,state:'march',vis:[],home:{x:from.x,z:from.z},t:0};""",
"""function armySpeed(a){ let v=3*clamp(1.08-0.004*(a.n||0),0.72,1); if(a.ram) v=Math.min(v,2.2); if(a.treb) v=Math.min(v,1.5); return v; }
function armyEngines(n,T){ const c=T&&T.city; if(!c||!c.K||!c.K.wallH) return {ram:0,treb:0}; return {ram:clamp(Math.round(n/25),1,3),treb:n>=40?clamp(Math.floor(n/45),1,2):0}; }
function siegeWalls(w,a){ if(!(w>1)) return w; return 1+(w-1)*(a.ram?0.7:1)*(a.treb?0.55:1); }
// the seconds until it reaches its target: the way left, at its pace, to where it lays siege (until its way is found,
// as the crow flies and a quarter more); a guest has the host's figure, counted down since it came
function armyReach(T){ return T?(T.isCapital&&T.city?T.city.R+18:28):0; }
function armyEta(a){
  if(a.wire&&a.eta!==undefined) return Math.max(0,a.eta-(performance.now()-(a.etaAt||0))/1000);
  const T=structById.get(a.target), sp=armySpeed(a);
  if(a._rj||!a.route){ const d=T?Math.hypot(T.x-a.x,T.z-a.z):0; return Math.max(0,d*1.25-armyReach(T))/sp; }
  let d=0, x=a.x, z=a.z; for(let k=a.idx;k<a.route.length;k++){ const p=a.route[k]; d+=Math.hypot(p[0]-x,p[1]-z); x=p[0]; z=p[1]; }
  return Math.max(0,d-armyReach(T))/sp;
}
// what the host sends of an army: id, realm, numbers, archers, place, target, state, defending, time, rams, trebuchets
function armyWire(a){ return [a.id,a.fac,r2(a.n),a.arch|0,Math.round(a.x),Math.round(a.z),a.target||0,a.state,a.defend?1:0,Math.round(armyEta(a)),a.ram|0,a.treb|0]; }
const ENG_WORD=(a)=>{ const w=[]; if(a.ram) w.push(a.ram===1?'a ram':a.ram+' rams'); if(a.treb) w.push(a.treb===1?'a trebuchet':a.treb+' trebuchets'); return w.length?', with '+w.join(' and ')+',':''; };
function raiseArmy(fac,from,target,n,arch,eng){
  if(n<4) return null;
  const a={id:++armySeq,fac,n,arch:arch||Math.floor(n*0.25),x:from.x,z:from.z,route:[[from.x,from.z]],idx:0,target:target.id,state:'march',vis:[],home:{x:from.x,z:from.z},t:0};
  { const E=eng||armyEngines(n,target); a.ram=E.ram|0; a.treb=E.treb|0; }""")
r("""  if(T&&humanRealm(T)) noteFac(T.id,'An army of '+n+' from '+A.name+' marches on your '+TIERS[target.tier].name+'. Station troops there (E at the fire) or meet them in the field.','#d0614f',true);""",
  """  if(T&&humanRealm(T)) noteFac(T.id,'An army of '+n+' from '+A.name+ENG_WORD(a)+' marches on your '+TIERS[target.tier].name+'. Station troops there (E at the fire) or meet them in the field.','#d0614f',true);""")
r("""if(p&&a.state!=="battle"&&!a._rj){ const dx=p[0]-a.x, dz=p[1]-a.z, d=Math.hypot(dx,dz), st=3*dt;""",
  """if(p&&a.state!=="battle"&&!a._rj){ const dx=p[0]-a.x, dz=p[1]-a.z, d=Math.hypot(dx,dz), st=armySpeed(a)*dt;""")
r("""    if(dd>0.8) moveMob(m,p[0],p[1],dd>6?4.6:3.2,dt); else m.moving=false;""",
  """    { const k=armySpeed(a)/3; if(dd>0.8) moveMob(m,p[0],p[1],dd>6?4.6*k:3.2*k,dt); else m.moving=false; }""")
r("""const D=facById[T.fac], walls=T.isCapital&&T.city?wallFactor(T.city):1;""","""const D=facById[T.fac], walls=T.isCapital&&T.city?siegeWalls(wallFactor(T.city),a):1;""")
r("""ar:armies.filter(a=>!a.gone).map(a=>[a.id,a.fac,r2(a.n),a.arch|0,Math.round(a.x),Math.round(a.z),a.target||0,a.state,a.defend?1:0])""",
  """ar:armies.filter(a=>!a.gone).map(armyWire)""")
r("""    Object.assign(a,{fac:e[1],n:+e[2]||0,arch:e[3]|0,x:+e[4]||0,z:+e[5]||0,target:e[6]||0,state:String(e[7]||'march'),defend:!!e[8],gone:false});""",
  """    Object.assign(a,{fac:e[1],n:+e[2]||0,arch:e[3]|0,x:+e[4]||0,z:+e[5]||0,target:e[6]||0,state:String(e[7]||'march'),defend:!!e[8],gone:false,wire:true,eta:e[9]===undefined?undefined:+e[9],etaAt:performance.now(),ram:e[10]|0,treb:e[11]|0});""")
r("""  for(const a of armies){ a.vis=[]; a.t=0; a.home=a.home||{x:a.x,z:a.z};""","""  for(const a of armies){ a.vis=[]; a.t=0; a.wire=false; a.home=a.home||{x:a.x,z:a.z};""")

# ---- the countdown: every army marching on your realm, nearest first (three at most), with its realm, numbers,
# archers, engines and the time until it is at your walls; at your walls or fighting on the way, crossed swords ----
r("""function warWatch(){""","""function armyTime(s){ s=Math.ceil(s); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
function warBar(){
  const el=$('warbar'); if(!el) return; const me=player&&player.fac;
  const L=me?armies.filter(a=>!a.gone&&!a.defend&&a.state!=='home'&&a.n>=3&&(structById.get(a.target)||{}).fac===me&&atWar(a.fac,me)).map(a=>({a,e:armyEta(a)})).sort((p,q)=>p.e-q.e).slice(0,3):[];
  WAR.list=L; WAR.near=L.some(o=>o.a.state!=='march'||o.e<120);
  if(!L.length){ if(!el.hidden){ el.hidden=true; el.innerHTML=''; el._k=''; } return; }
  const h=L.map(({a,e})=>{ const F=facById[a.fac]||{name:'',color:'#ccc'}, at=a.state==='siege'||a.state==='battle', arch=Math.min(a.arch|0,Math.round(a.n));
    return '<div class="wb'+(at||e<60?' close':'')+'" data-army="'+a.id+'"><span class="wb-f" style="color:'+F.color+'">'+esc(F.name)+'</span><span class="wb-n">⚔ '+Math.round(a.n)+'</span>'+(arch?'<span class="wb-a">🏹 '+arch+'</span>':'')
      +(a.ram?'<span class="wb-ram" data-n="'+a.ram+'">'+ICONS.ram+'<b>'+a.ram+'</b></span>':'')+(a.treb?'<span class="wb-treb" data-n="'+a.treb+'">'+ICONS.trebuchet+'<b>'+a.treb+'</b></span>':'')
      +'<span class="wb-t">'+(at?'⚔':(a._rj||!a.route&&!a.wire?'~':'')+armyTime(e))+'</span></div>'; }).join('');
  if(el._k!==h){ el.innerHTML=h; el._k=h; } if(el.hidden) el.hidden=false;
}
function warWatch(){""")

# for the tests and the console
r("""window.realmstead={walkMob:""","""window.realmstead={aggressionBy,WAR,warMood,armySpeed,armyEta,armyEngines,siegeWalls,armyWire,mirrorArmies,warBar,nudge,BM,get chunkN(){ return chunks.size; },walkMob:""")

# ---- the soldiers walking up to your realm, as you see and hear them ----
# An army marching on your realm that comes within sight of you (170 m, where its soldiers stand out) blows its horn,
# and the edges of the screen darken a moment: once, while it stays in sight
r("""var WAR={shown:[],known:null,fac:null,declT:-1e9,near:false,list:[]};""","""var WAR={shown:[],known:null,fac:null,declT:-1e9,near:false,list:[],sighted:[]};""")
r("""  WAR.list=L; WAR.near=L.some(o=>o.a.state!=='march'||o.e<120);""","""  WAR.list=L; WAR.near=L.some(o=>o.a.state!=='march'||o.e<120);
  for(const {a} of L){ const d=Math.hypot(a.x-player.x,a.z-player.z); if(d<170&&!a.sighted){ a.sighted=true; WAR.sighted.push(a.id); sfx('warhorn',0.6); const fx=$('warfx'); if(fx&&performance.now()-WAR.declT>3400){ fx.className=''; void fx.offsetWidth; fx.className='near'; } } else if(d>230) a.sighted=false; }""")
# Its engines roll at the back of its column, as many as it brings (three rams and two trebuchets at most to be seen),
# while it is in sight of you; out of sight they go with it. At a walled city the trebuchet stops within throwing range
# of the walls (42 m out, on the army's side) and the ram rolls up to the nearest gate; each is then set there as a
# siege engine of its realm, as yours are, and three of the army man the ram
r("""function armyHide(a){ for(const m of a.vis) if(!m.dead){ m.dead=true; scene.remove(m.rig.g); } a.vis=[]; }""",
  """function armyHide(a){ for(const m of a.vis) if(!m.dead){ m.dead=true; scene.remove(m.rig.g); } a.vis=[]; armyEngHide(a); }
function armyEngHide(a){ if(a.engM) for(const e of a.engM) if(e.g.parent) scene.remove(e.g); }
// where an engine rolls: behind the column, one behind the other, or (at a walled city's siege) to its post
function engSlot(a,e){
  let face=a.engFace;
  if(a.route&&a.route.length&&!a.wire){ const q=a.route[Math.min(a.idx+1,a.route.length-1)]; if(Math.hypot(q[0]-a.x,q[1]-a.z)>1) face=Math.atan2(q[0]-a.x,q[1]-a.z); }
  else if(a._px!==undefined&&Math.hypot(a.x-a._px,a.z-a._pz)>0.6){ face=Math.atan2(a.x-a._px,a.z-a._pz); a._px=a.x; a._pz=a.z; }
  if(a._px===undefined){ a._px=a.x; a._pz=a.z; }
  if(face===undefined) face=0; a.engFace=face;
  if(e.post) return [[e.post.x,e.post.z],e.post.face,true];
  const rows=Math.ceil(Math.min(ARMY_VIS,Math.ceil(a.n))/5), back=(rows-1)*0.8+3.5+e.i*7.5, side=e.i%2?1.7:-1.7;
  return [rotL(a.x,a.z,face,side,-back),face,false];
}
function armyEngFrame(dt){
  for(const a of armies){
    if(!(a.ram||a.treb)) continue;
    const seen=!a.gone&&a.state!=='home'&&(a.vis.length>0||a.wire&&Math.hypot(a.x-player.x,a.z-player.z)<170);
    if(!seen){ armyEngHide(a); continue; }
    if(!a.engM){ a.engM=[]; const kinds=[]; for(let i=0;i<Math.min(a.ram,3);i++) kinds.push('ram'); for(let i=0;i<Math.min(a.treb,2);i++) kinds.push('trebuchet');
      kinds.forEach((kind,i)=>{ const s={type:kind,x:a.x,z:a.z,y:groundAt(a.x,a.z),face:0,fac:a.fac}; buildStructMesh(s); s.group.rotation.order='YXZ'; scene.remove(s.group); a.engM.push({kind,s,g:s.group,i,x:a.x,z:a.z,face:0,dep:null,post:null}); }); }
    engPosts(a);
    for(const e of a.engM){
      if(e.dep) continue;
      const [p,face,post]=engSlot(a,e);
      if(!e.g.parent){ scene.add(e.g); e.x=p[0]; e.z=p[1]; e.face=face; }
      const dx=p[0]-e.x, dz=p[1]-e.z, d=Math.hypot(dx,dz), st=Math.min(d,Math.max(armySpeed(a)*1.3,d>10?5:0)*dt);
      if(d>0.02){ e.x+=dx/d*st; e.z+=dz/d*st; }
      let tf=d>0.4?Math.atan2(dx,dz):face; if(post&&d<1.5) tf=face; let df=tf-e.face; df=Math.atan2(Math.sin(df),Math.cos(df)); e.face+=df*Math.min(1,dt*2.5);
      const L=e.kind==='ram'?2.2:2.8, f=[Math.sin(e.face),Math.cos(e.face)], h=x=>Math.max(groundAt(x[0],x[1]),deckAt(x[0],x[1]));
      const hf=h([e.x+f[0]*L,e.z+f[1]*L]), hb=h([e.x-f[0]*L,e.z-f[1]*L]);
      e.g.position.set(e.x,(hf+hb)/2,e.z); e.g.rotation.y=e.face; e.g.rotation.x=-Math.atan2(hf-hb,2*L);
      if(e.s.swing) e.s.swing.rotation.x=Math.sin(performance.now()/260+e.i)*0.04;
      // at its post, the host sets it there for good
      if(post&&d<0.6&&!net.guest()){
        const s=addStruct(e.kind,e.x,e.z,{fac:a.fac,face:e.post.face,noClear:true});
        e.dep=s; scene.remove(e.g); if(e.kind==='ram'&&!a.ramS) a.ramS=s.id;
      }
    }
  }
}
// the posts at a walled city's siege, chosen once: the gate nearest the army for the rams (3.4 m out before it, one
// beside the other), and for the trebuchets a spot 42 m out from the walls on the army's side (dry ground, 9 m apart)
function engPosts(a){
  if(a.state!=='siege'||a.wire||a.posted||!a.vis.length) return;
  const T=structById.get(a.target), c=T&&T.city; if(!c||!c.K||!c.K.wallH) return;
  a.posted=true;
  let gi=-1, bd=1e9; c.gates.forEach((g,i)=>{ if(g.broken) return; const d=Math.hypot(g.x-a.x,g.z-a.z); if(d<bd){ bd=d; gi=i; } });
  let nr=0, nt=0; const ox=a.x-c.x, oz=a.z-c.z, an=Math.atan2(ox,oz);
  for(const e of a.engM){
    if(e.kind==='ram'){ if(gi<0) continue; const g=c.gates[gi], L=Math.hypot(g.x-c.x,g.z-c.z)||1, ux=(g.x-c.x)/L, uz=(g.z-c.z)/L, k=nr++;
      const x=g.x+ux*3.4-uz*(k?(k%2?2.9:-2.9):0), z=g.z+uz*3.4+ux*(k?(k%2?2.9:-2.9):0); e.post={x,z,face:Math.atan2(g.x-x,g.z-z)}; }
    else { const k=nt++; for(let t=0;t<9;t++){ const aa=an+(k?(k%2?0.22:-0.22):0)+(t%2?1:-1)*Math.ceil(t/2)*0.12, x=c.x+Math.sin(aa)*(c.R+42), z=c.z+Math.cos(aa)*(c.R+42);
        if(groundAt(x,z)>0.2&&!colsHit(x,z,2.4)&&!structsNear(x,z,6).some(o=>Math.hypot(o.x-x,o.z-z)<4.5)){ e.post={x,z,face:Math.atan2(c.x-x,c.z-z)}; break; } } }
  }
}""")
r("""  if(!guest){ armyT+=dt; if(armyT>=0.5){ armyTick(armyT); armyT=0; } if(ARMYJ.size) armyJobs(2); }""",
  """  if(!guest){ armyT+=dt; if(armyT>=0.5){ armyTick(armyT); armyT=0; } if(ARMYJ.size) armyJobs(2); }
  armyEngFrame(dt);""")
# three of the army man its ram: one at each side and one behind, until the gate is down or the ram is gone
r("""    if(a.state==='siege'&&T&&T.fac&&atWar(m.fac,T.fac)){""","""    if(a.state==='siege'&&T&&T.fac&&atWar(m.fac,T.fac)){
      const rs=a.ramS&&structById.get(a.ramS);
      if(rs&&m.slot>=1&&m.slot<=3&&T.city&&T.city.gates.some(g=>!g.broken&&Math.hypot(g.x-rs.x,g.z-rs.z)<9)){
        const p=rotL(rs.x,rs.z,rs.face||0,[0,-1.75,1.75,0][m.slot],[0,0.5,0.5,-2.9][m.slot]), dd=Math.hypot(p[0]-m.x,p[1]-m.z);
        if(dd>0.6) moveMob(m,p[0],p[1],3.8,dt); else { m.moving=false; m.face=rs.face||0; }
        return;
      }""")

# ---- a great host seen on the march walks on ----
# Each soldier makes for his place in the column, laid out from a point 4 m ahead of the army's middle (where its men
# stand on average). A column of 30 (six rows, 8 m deep) has its middle 4 m behind its front, so every place was where
# its man already stood: a great host in sight stood still (seed 4242: 0 m in 5 s), and a band of 25 crept. The places are
# now laid out from 4 m ahead of the column's own middle (`a.fr`, how far behind the front its men's rows stand on
# average, worked out with the middle), and the men are set down round the army's point, not all behind it
r("""      if(a.vis.length){ let sx=0,sz=0; for(const m of a.vis){ sx+=m.x; sz+=m.z; } a.x=sx/a.vis.length; a.z=sz/a.vis.length; }""",
  """      if(a.vis.length){ let sx=0,sz=0,sr=0; for(const m of a.vis){ sx+=m.x; sz+=m.z; sr+=Math.floor((m.slot||0)/5)*1.6; } a.x=sx/a.vis.length; a.z=sz/a.vis.length; a.fr=sr/a.vis.length; }""")
r("""    const lead=rotL(a.x,a.z,face,0,4), p=rotL(lead[0],lead[1],face,col*1.5,-row*1.6)""",
  """    const lead=rotL(a.x,a.z,face,0,4+(a.fr||0)), p=rotL(lead[0],lead[1],face,col*1.5,-row*1.6)""")
r("""    const row=Math.floor(i/5), col=i%5-2, p=rotL(a.x,a.z,face,col*1.5,-row*1.6);""",
  """    const row=Math.floor(i/5), col=i%5-2, p=rotL(a.x,a.z,face,col*1.5,(Math.ceil(want/5)-1)*0.8-row*1.6);""")

# ---- the camera and the land it asks for ----
# A frame whose clock steps back (a browser's frame time can trail its clock by a few ms; the test pump's first frame by
# most of a second) is a frame of no time: run backwards, the camera's jolt (a·e^(−16t)) and the opening's descent threw
# the camera hundreds or thousands of metres
r("""  qualityTick(now-last); const dt=Math.min(0.05,(now-last)/1000); last=now;""",
  """  qualityTick(Math.max(0,now-last)); const dt=Math.min(0.05,Math.max(0,(now-last)/1000)); last=now;""")
# The trees that might hide you from the camera are looked for between the two, and every piece of land in that square is
# made to look: not with the battle map open (its camera looks down from wherever the map is moved to, as far as you
# like), and never over more than the opening's 64 m from you
r("""function updateFade(dt){
  if(!running||!player) return;""","""function updateFade(dt){
  if(!running||!player||BM.open) return;""")
r("""  const reach=Math.hypot(cp.x-hx,cp.z-hz)+4;""","""  const reach=Math.min(72,Math.hypot(cp.x-hx,cp.z-hz)+4);""")
