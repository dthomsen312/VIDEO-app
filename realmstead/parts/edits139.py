# edits139: the War Room. The owner (20 Dec): "I want somebody to be able to build a war room. The war room will be
# something that contains a map. And it's where you're going to plan out how your troops will fight and attack a certain
# land or area. Somebody should be able to map out how they're going to infiltrate somebody, or how the war might start.
# And then you ship your troops. You walk with them. Or not. And when they arrive, the war begins. Or the person can meet
# them halfway. And fight them with their army instead. To defend their land against your attack. The fight should be as
# balanced as the stats make them out to be."
#
# A War Room (a Work building with no workers, after the barracks: stone 60, planks 30, iron 10; it needs a barracks and a
# Town Square of the realm, one a realm) is a stone hall round one large map table. E inside it opens the world map as the
# war table (#mapview.wr, its panel #wrp in the legend's place; the world runs on): click an enemy fire for the target,
# the land for up to 6 marks on the way in, set the foot and the archers, choose whether the war starts on arrival or on
# your word, and march. The army forms at the War Room (the troops who walk with you join it: none vanish, none appear),
# walks its marks one leg at a time, and at peace declares the war when it reaches the town's edge (armyReach+60) and lays
# siege; on your word it stands in ranks at its last mark until you say go (E by it, or the table). The defender sees it
# coming from the start (the march note and the war bar, a gold border while at peace) and may meet it halfway: a human
# from their own war table, an AI realm when its field odds are good and better than its walls'. Arms count for every realm
# (armsOf: your Strength and Tactics, a friend's sent in presence, an AI realm's by its capital's tier), in sight and out of
# sight, and the odds shown are 200 seeded replays of the same out-of-sight reckoning. Online the host decides (op
# 'warplan': send, go, back); guests see what the host sends (two more fields of each army). The table's top shows the
# war table as you left it.

BLOCK = r"""// ================= (edits139) the War Room =================
// a plan (the draft, kept in colony.wplan): its target fire or the army it meets, up to WR_MARKS marks on the way in, the
// foot and the archers (-1: all), and when the war starts (w 0 on arrival, 1 on your word)
const WR={s:null,v:0,p:-1,pt:0}, WR_MARKS=6, WR_LEN=6000, WR_OUT=3, ODDS_RUNS=200;
function wrNeed(fac){ if(!structs.some(s=>s.type==='barracks'&&s.fac===fac)) return 'Needs a barracks'; if(!towers.some(t=>t.fac===fac&&t.tier>=3)) return 'Needs a Town Square'; if(structs.some(s=>s.type==='warroom'&&s.fac===fac)) return 'Only one'; return ''; }
function wrDraft(){ const c=colony||{}; if(!c.wplan||!Array.isArray(c.wplan.way)) c.wplan={to:0,meet:0,way:[],f:-1,a:-1,w:0}; return c.wplan; }
function wrOut(fac){ let k=0; for(const a of armies) if(a.fac===fac&&!a.gone&&a.state!=='home') k++; return k; }
function wrLen(s,way,T){ let L=0,x=s.x,z=s.z; for(const w of way){ L+=Math.hypot(w[0]-x,w[1]-z); x=w[0]; z=w[1]; } if(T) L+=Math.hypot(T.x-x,T.z-z); return L; }
// you stand inside your War Room's walls, near its table
function wrAt(s){ return Math.hypot(s.x-player.x,s.z-player.z)<4.5&&(!s.inner||insideBox(player.x,player.z,s.x,s.z,s.ry||0,s.inner.hx,s.inner.hz,s.inner.ox,s.inner.oz)); }
function wrOpen(s){ WR.s=s; const d=wrDraft(); if(d.to&&!structById.get(d.to)) d.to=0; if(d.meet&&!armies.some(a=>a.id===d.meet&&!a.gone)) d.meet=0; d.f=d.a=-1;
  showOverlay('mapview'); $('mapview').classList.add('wr'); BIGMAP.follow=false; BIGMAP.vx=s.x; BIGMAP.vz=s.z; BIGMAP.zi=3; WR.pt=0; wrChanged(); }
function wrClose(){ const s=WR.s; WR.s=null; $('mapview').classList.remove('wr'); WR.v++; if(s) wrTable(s); }
function wrFrame(dt){ if($('mapview').hidden){ wrClose(); return; } if((WR.pt+=dt)>0.5){ WR.pt=0; wrList(); } }
function wrChanged(){ WR.v++; WR.p=-1; wrPanel(); }
function wrClick(x,z){ const d=wrDraft(), me=player.fac, S=MAP_SCALES[BIGMAP.zi], near=(px,pz,r)=>Math.hypot(px-x,pz-z)<r*S;
  const X=armies.find(a=>!a.gone&&a.state!=='home'&&a.fac!==me&&discAt(a.x,a.z)&&(structById.get(a.target)||{}).fac===me&&(atWar(a.fac,me)||a.decl===me)&&near(a.x,a.z,10));
  if(X){ d.meet=d.meet===X.id?0:X.id; d.to=0; d.way=[]; wrChanged(); return; }
  const T=towers.find(t=>t.fac&&t.fac!==me&&!allied(me,t.fac)&&discAt(t.x,t.z)&&near(t.x,t.z,12));
  if(T){ d.to=d.to===T.id?0:T.id; d.meet=0; d.way=[]; wrChanged(); return; }
  const t=d.to&&structById.get(d.to); if(!t) return;
  const i=d.way.findIndex(w=>near(w[0],w[1],10)); if(i>=0){ d.way.splice(i,1); wrChanged(); return; }
  if(d.way.length>=WR_MARKS||groundAt(x,z)<0.6||!discAt(x,z)||Math.hypot(t.x-x,t.z-z)<armyReach(t)+60) return;
  const way=d.way.concat([[Math.round(x),Math.round(z)]]); if(wrLen(WR.s,way,t)>WR_LEN) return; d.way=way; wrChanged(); }
function wrEta(d,T,X,n){ const s=WR.s, E=T?armyEngines(n,T):{ram:0,treb:0}; let L;
  if(X){ const p=wrMeetPt(s,X,armySpeed({n})); L=p?Math.hypot(p[0]-s.x,p[1]-s.z)*1.25:0; } else L=wrLen(s,d.way,T)*1.25-armyReach(T);
  return Math.max(0,L)/armySpeed({n,ram:E.ram,treb:E.treb}); }
function wrPanel(){ if(!WR.s) return; const d=wrDraft(), P=troopsOf(player.fac), tot=Math.floor(P.army||0), ma=Math.min(Math.floor(P.archers||0),tot), mf=tot-ma;
  if(d.f<0||d.f>mf) d.f=mf; if(d.a<0||d.a>ma) d.a=ma;
  const T=d.to&&structById.get(d.to), X=d.meet&&armies.find(a=>a.id===d.meet&&!a.gone), F=T?facById[T.fac]:X?facById[X.fac]:null, n=d.f+d.a, ok=!!(T||X)&&n>=6;
  $('wr-to').innerHTML=F?'<i style="background:'+F.color+'"></i>'+esc(F.name)+' · '+(T?TIERS[T.tier].name:'⚔ '+Math.round(X.n)):'';
  const fs=$('wr-fs'), as=$('wr-as'); fs.max=mf; fs.value=d.f; $('wr-f').textContent=d.f; as.max=ma; as.value=d.a; $('wr-a').textContent=d.a;
  for(const b of document.querySelectorAll('#wr-w [data-w]')) b.classList.toggle('on',+b.dataset.w===d.w); $('wr-w').style.display=X?'none':'';
  if(ok&&WR.p<0){ const me={n,arch:d.a,fac:player.fac}; WR.p=X?fieldOdds(me,{n:X.n,arch:X.arch||0,fac:X.fac}):siegeOdds(me,T); }
  const o=$('wr-odds'); o.style.width=ok?Math.round(WR.p*100)+'%':'0'; o.parentNode.title=ok?Math.round(WR.p*100)+'%':'';
  $('wr-eta').textContent=ok?'~'+armyTime(wrEta(d,T,X,n)):'';
  const go=$('wr-go'); go.textContent=X?'⚔ Meet':'⚔ March'; go.disabled=!ok||armyWill(player.fac)===0||wrOut(player.fac)>=WR_OUT; wrList(); }
// your armies in the field: their men, archers and where they are; the word for those that wait, and home
function wrList(){ const el=$('wr-out'); if(!el||!player) return; const me=player.fac;
  const h=armies.filter(a=>a.fac===me&&!a.gone&&a.state!=='home'&&a.n>=3).map(a=>{ const fight=a.state==='battle'||a.state==='siege';
    return '<div class="wr-a"><span>⚔ '+Math.round(a.n)+'</span>'+(a.arch>=1?'<span>🏹 '+Math.floor(a.arch)+'</span>':'')+'<b>'+(fight?'⚔':a.staged?'⚑':'~'+armyTime(armyEta(a)))+'</b>'+(a.staged?'<button class="btn" data-go="'+a.target+'">⚔ Attack</button>':'')+(a.state!=='battle'?'<button class="btn" data-back="'+a.id+'" title="Home">↩</button>':'')+'</div>'; }).join('');
  if(el._k!==h){ el.innerHTML=h; el._k=h; } }
function wrDo(d){ if(net.active) net.req(Object.assign({op:'warplan'},d)); else warPlanDo(MY_ID,player.fac,d); }
function wrSend(){ const d=wrDraft(); if(!WR.s) return; wrDo({act:'send',room:WR.s.id,to:d.to||0,meet:d.meet||0,way:d.way.slice(),f:d.f,a:d.a,w:d.w}); d.to=0; d.meet=0; d.way=[]; sfx('wardrum'); hideOverlay('mapview'); requestLock(); }
(function(){ const p=$('wrp'); if(!p) return;
  p.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||!WR.s) return;
    if(b.dataset.w!==undefined){ wrDraft().w=+b.dataset.w; wrChanged(); } else if(b.id==='wr-go') wrSend(); else if(b.dataset.go) wrDo({act:'go',to:+b.dataset.go}); else if(b.dataset.back) wrDo({act:'back',id:+b.dataset.back}); });
  for(const [id,k] of [['wr-fs','f'],['wr-as','a']]) $(id).addEventListener('input',e=>{ wrDraft()[k]=+e.target.value|0; WR.p=-1; wrPanel(); }); })();
// on the war table: the armies coming at your fires, the one you meet ringed; your waiting armies ringed in gold; the
// plan's way from the War Room through its marks to the target
function drawWar(g,toPx){ const d=wrDraft(), me=player.fac, s=WR.s; g.save(); g.lineCap='round'; g.lineJoin='round';
  for(const a of armies){ if(a.gone||a.state==='home'||a.fac===me||!discAt(a.x,a.z)) continue; const T=structById.get(a.target); if(!T||T.fac!==me||!(atWar(a.fac,me)||a.decl===me)) continue;
    const p=toPx(a.x,a.z), q=toPx(T.x,T.z); g.strokeStyle='rgba(208,97,79,.85)'; g.lineWidth=1.5; g.setLineDash([4,4]); g.beginPath(); g.moveTo(p[0],p[1]); g.lineTo(q[0],q[1]); g.stroke();
    if(d.meet===a.id){ g.setLineDash([]); g.lineWidth=2.5; g.beginPath(); g.arc(p[0],p[1],10,0,6.283); g.stroke(); } }
  g.setLineDash([]); g.strokeStyle='#ffd24d'; g.lineWidth=2;
  for(const a of armies) if(a.fac===me&&a.staged&&!a.gone){ const p=toPx(a.x,a.z); g.beginPath(); g.arc(p[0],p[1],9,0,6.283); g.stroke(); }
  const T=d.to&&structById.get(d.to), X=d.meet&&armies.find(a=>a.id===d.meet), pts=[[s.x,s.z]].concat(d.way); if(T) pts.push([T.x,T.z]); else if(X) pts.push([X.x,X.z]);
  if(pts.length>1){ g.setLineDash([7,5]); g.beginPath(); pts.forEach((w,i)=>{ const p=toPx(w[0],w[1]); if(i) g.lineTo(p[0],p[1]); else g.moveTo(p[0],p[1]); }); g.stroke(); g.setLineDash([]); }
  g.fillStyle='#ffd24d'; g.strokeStyle='#120f0a'; g.lineWidth=1.5; for(const w of d.way){ const p=toPx(w[0],w[1]); g.beginPath(); g.arc(p[0],p[1],4.5,0,6.283); g.fill(); g.stroke(); }
  { const p=toPx(s.x,s.z); g.fillRect(p[0]-4,p[1]-4,8,8); g.strokeRect(p[0]-4,p[1]-4,8,8); }
  if(T){ const p=toPx(T.x,T.z); g.strokeStyle='#d0614f'; g.lineWidth=2.5; g.beginPath(); g.arc(p[0],p[1],11,0,6.283); g.stroke(); } g.restore(); }
// the table's top: a canvas of its own (256 by 170, as the 3.6 by 2.4 m table), parchment until the war table is first
// left, then the land as it was left; its picture is part of the material from the start (and warmed with the others),
// so a later drawing is an upload and never a new shader
function wrTopMat(s){ const c=s._tc=document.createElement('canvas'); c.width=256; c.height=170; const g=c.getContext('2d'); g.fillStyle='#d8c79c'; g.fillRect(0,0,256,170);
  const t=s._tt=new THREE.CanvasTexture(c); t.minFilter=THREE.LinearFilter; t.generateMipmaps=false; return toonMat({map:t}); }
function wrTable(s){ if(!s._tc||!s._tt) return; s._tc.getContext('2d').drawImage($('bigmap'),0,107,640,426,0,0,256,170); s._tt.needsUpdate=true; }
// arms: how tough a realm's soldiers are (hp) and how hard they strike (dm). Yours from Strength and Tactics; a friend's
// from their presence; an AI realm's by its capital's tier (tier 6 and up a level, 9 and up two: at most +30% / +20%)
function armsOf(fid){ const F=fid&&facById[fid]; if(!F) return {hp:1,dm:1};
  if(rulesFac(fid)&&colony){ const s=colony.stats.str||0; return {hp:1+0.15*s,dm:(colony.tech.tactics?1.25:1)*(1+0.1*s)}; }
  if(humanRealm(F)) return F.ar?{hp:F.ar[0],dm:F.ar[1]}:{hp:1,dm:1};
  const c=capitalOf(fid), s=c?clamp(Math.floor((c.tier-3)/3),0,2):0; return {hp:1+0.15*s,dm:1+0.1*s}; }
// the field reckoning out of sight (one army's losses in a step of dt), shared by armyTick and the odds
function fieldK(ff,mf){ return armyWill(ff)*armsOf(ff).dm/armsOf(mf).hp; }
function fieldLoss(fn,fa,k,dt,r){ return fn*(1+(fa||0)/Math.max(1,fn)*0.3)*(0.7+r*0.6)*0.05*dt*k; }
function oddsSeed(){ let h=2166136261; for(const v of arguments){ h^=Math.round(v*100)|0; h=Math.imul(h,16777619); } return h|0; }
// the chance A wins: 200 replays of the out-of-sight reckoning with a fixed seed (the same plan always shows the same)
function fieldOdds(A,B){ const R=mulberry(oddsSeed(A.n,A.arch||0,B.n,B.arch||0,1)), kA=fieldK(B.fac,A.fac), kB=fieldK(A.fac,B.fac); let w=0;
  for(let k=0;k<ODDS_RUNS;k++){ let an=A.n, aa=A.arch||0, bn=B.n, ba=B.arch||0;
    for(let s=0;s<600;s++){ const la=fieldLoss(bn,ba,kA,0.5,R()), lb=fieldLoss(an,aa,kB,0.5,R()), a0=an, b0=bn; an=Math.max(0,an-la); bn=Math.max(0,bn-lb); aa=a0>0?Math.min(aa,aa*an/a0):0; ba=b0>0?Math.min(ba,ba*bn/b0):0;
      const ab=an<A.n*0.4||an<3, bb=bn<B.n*0.4||bn<3; if(ab||bb){ w+=ab&&bb?0.5:bb?1:0; break; } } }
  return w/ODDS_RUNS; }
function siegeOdds(A,T){ const D=T&&facById[T.fac]; if(!D) return 1;
  const E=armyEngines(A.n,T), walls=T.isCapital&&T.city?siegeWalls(wallFactor(T.city),E):1, def0=T.isCapital&&!isFounded(D)?(D.garrison||0):(T.guard||0);
  const mil=militiaAt(T), wd=armyWill(T.fac), wa=armyWill(A.fac), kd=armsOf(T.fac), ka=armsOf(A.fac), R=mulberry(oddsSeed(A.n,def0,mil,walls,2)); let w=0;
  for(let k=0;k<ODDS_RUNS;k++){ let n=A.n, def=def0;
    for(let s=0;s<400&&n>=3;s++){ const rnd=0.6+R()*0.8, dw=def*wd+mil; if(dw>0) n-=Math.ceil(Math.max(1,dw)*0.05*walls*rnd*kd.dm/ka.hp);
      def=Math.max(0,def-Math.ceil(n*wa*0.06/walls*rnd*ka.dm/kd.hp)); if(def<=0){ w++; break; } } }
  return w/ODDS_RUNS; }
// where an army sent from `from` at pace sp first stands across X's way (checked every 40 m along its route, then its
// target): the first point it reaches before X does
function wrMeetPt(from,X,sp){ const T=structById.get(X.target), R=X.route&&!X._rj?X.route.slice(X.idx):[]; if(T) R.push([T.x,T.z]);
  const v=armySpeed(X); let x=X.x, z=X.z, t=0;
  for(const p of R){ const L=Math.hypot(p[0]-x,p[1]-z); for(let s=0;s<L;s+=40){ const px=x+(p[0]-x)*s/L, pz=z+(p[1]-z)*s/L; if(Math.hypot(px-from.x,pz-from.z)*1.25/sp<=(t+s)/v) return [Math.round(px),Math.round(pz)]; } t+=L; x=p[0]; z=p[1]; }
  return T?[T.x,T.z]:null; }
// an army standing (its way walked, none being searched) keeps its ranks about the end of its way, facing its target: the
// front rank there, the rest behind; kept as a.H until the army is given a new way (armyRoute clears it)
function armyStand(a){ if(a.H) return a.H; if(a.idx<a.route.length||a._rj) return null; const q=a.route[a.route.length-1]||[a.x,a.z], T=structById.get(a.target);
  return a.H={x:q[0],z:q[1],f:T?Math.atan2(T.x-q[0],T.z-q[1]):0}; }
// where an army sent from a War Room forms: 12 m out in front of its door, clear of the hall and its table whichever way its
// column faces (else beside or behind it), on dry ground with no other building within 7 m
function wrMuster(s){ const ry=s.ry||0; for(const [lx,lz] of [[0,12],[12,0],[-12,0],[0,-12]]){ const p=rotL(s.x,s.z,ry,lx,lz); if(groundAt(p[0],p[1])>0.6&&!structs.some(o=>o!==s&&Math.hypot(o.x-p[0],o.z-p[1])<7)) return {x:p[0],z:p[1]}; }
  const p=rotL(s.x,s.z,ry,0,12); return {x:p[0],z:p[1]}; }
// an army by the War Room it set out from goes round the hall, not into it: those inside walk out by its door, no one steps
// in, and no place in its ranks lies within a metre and a half of its walls (till it is 60 m away)
function wrHall(a){ if(!a.wrFrom) return null; const R0=structById.get(a.wrFrom); if(!R0||!R0.inner||Math.hypot(a.x-R0.x,a.z-R0.z)>60){ a.wrFrom=0; return null; } return R0; }
// (s.inner is the box of the hall's outer walls: its room is 0.42 m in, g -0.42; a soldier against them stands his reach, 0.42, out)
function inHall(R0,x,z,g){ return insideBox(x,z,R0.x,R0.z,R0.ry||0,R0.inner.hx+g,R0.inner.hz+g,R0.inner.ox,R0.inner.oz); }
function offHall(R0,p,g){ if(g===undefined) g=1.5; if(!inHall(R0,p[0],p[1],g)) return p; const ry=R0.ry||0, c=Math.cos(ry), s=Math.sin(ry), dx=p[0]-R0.x, dz=p[1]-R0.z, ox=R0.inner.ox||0, oz=R0.inner.oz||0, HX=R0.inner.hx+g, HZ=R0.inner.hz+g;
  let lx=dx*c-dz*s-ox, lz=dx*s+dz*c-oz; if(HX-Math.abs(lx)<HZ-Math.abs(lz)) lx=(lx<0?-1:1)*HX; else lz=(lz<0?-1:1)*HZ; return rotL(R0.x,R0.z,ry,lx+ox,lz+oz); }
// (edits139) an army's way is found across country, through the walls of realms: out of sight it is reckoned through
// them, but in sight its men walked into the wall, and no gate was on the way. A wall in the way of an army in sight, of
// a realm whose gates let it through (its own, or one not at war with it), is gone round by that realm's best gate
// (wallOn: the first such wall on a line; mg, how near it counts: crossing it, or passing too near it to march by)
function wallOn(x0,z0,x1,z1,fac,mg){ mg=mg||0.05; const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,z1-z0)/0.75));
  for(let i=0;i<=n;i++){ const x=x0+(x1-x0)*i/n, z=z0+(z1-z0)*i/n, kx=Math.floor(x/WG), kz=Math.floor(z/WG);
    for(let ix=kx-1;ix<=kx+1;ix++) for(let iz=kz-1;iz<=kz+1;iz++){ const C=wallGrid.get((ix+5000)*10007+(iz+5000)); if(!C) continue;
      for(const w of C){ if(!w.wall||!w.fac||w.off||atWar(w.fac,fac)) continue; const dx=x-w.x, dz=z-w.z, c=Math.cos(w.rot), s=Math.sin(w.rot);
        if(Math.abs(dx*c-dz*s)<w.hx+mg&&Math.abs(dx*s+dz*c)<(w.hz||0.42)+mg) return w; } } }
  return null; }
function armyGateWay(a){
  if(a.route.gw) return;   // (on the way to a gate already)
  let x=a.x, z=a.z, run=0;
  for(let k=a.idx;k<a.route.length&&run<45;k++){
    const B=a.route[k], w=wallOn(x,z,B[0],B[1],a.fac);
    if(!w){ run+=Math.hypot(B[0]-x,B[1]-z); x=B[0]; z=B[1]; continue; }
    let g=null, bs=1e12; for(const G of gates){ if(G.fac!==w.fac) continue; const d=Math.hypot(G.x-a.x,G.z-a.z)+Math.hypot(G.x-B[0],G.z-B[1]); if(d<bs){ bs=d; g=G; } }
    if(!g) return;
    const ux=Math.cos(g.a), uz=Math.sin(g.a), sd=(a.x-g.x)*ux+(a.z-g.z)*uz<0?1:-1;   // (sd 1: from inside the ring out)
    const way=[[g.x-ux*6*sd,g.z-uz*6*sd],[g.x,g.z],[g.x+ux*6*sd,g.z+uz*6*sd]];
    // rejoin the way where it saves the most walking, of the points ahead seen from outside the gate clear of the wall
    let j=-1, bc=1e12, L=0; for(let q=k;q<a.route.length&&q<k+40;q++){ if(q>k) L+=Math.hypot(a.route[q][0]-a.route[q-1][0],a.route[q][1]-a.route[q-1][1]);
      const c=Math.hypot(a.route[q][0]-way[2][0],a.route[q][1]-way[2][1])-L; if(c<bc&&!wallOn(way[2][0],way[2][1],a.route[q][0],a.route[q][1],a.fac,2)){ bc=c; j=q; } }
    if(j<0) j=k;
    // the rest of the way seen from the gate still through the wall: round the ring, outside it (or inside, going in)
    const C=g.tower; if(C&&wallOn(way[2][0],way[2][1],a.route[j][0],a.route[j][1],a.fac,2)){ const R=Math.hypot(g.x-C.x,g.z-C.z)+6*sd, a1=Math.atan2(a.route[j][1]-C.z,a.route[j][0]-C.x), da=((a1-g.a)%6.2832+9.4248)%6.2832-3.1416;
      for(let t=1;t<=16;t++){ const an=g.a+da*t/16, q=[C.x+Math.cos(an)*R,C.z+Math.sin(an)*R]; way.push(q); if(!wallOn(q[0],q[1],a.route[j][0],a.route[j][1],a.fac,2)) break; } }
    // the way to the gate is found as any way is (by the streets and trails), and the rest of the way out is kept on it,
    // to follow once through the gate (armyTick); any other way given the army leaves it behind with it
    const rest=a.route.slice(j), A0=[a.x,a.z];
    a._rj=(function*(){ const P=yield* astarGen(A0[0],A0[1],way[0][0],way[0][1],'near',30000,undefined,new Map()), R=(P&&P.length>1?P:[A0]).concat(way); R.gw=rest; R.gt={x:g.x,z:g.z,ux,uz,sd,c:C?{x:C.x,z:C.z,r:Math.hypot(g.x-C.x,g.z-C.z)}:null}; return R; })();
    a._rjFrom=A0; a._rjTo=way[0]; ARMYJ.add(a); return;
  }
}
// the troops walking with their ruler near the War Room join the army sent from it, foot and archers as asked
function wrHand(a,fac,room){ const F=facById[fac], uid=net.active?F&&F.ruler:MY_ID; if(!uid) return;
  const want=Math.min(ARMY_VIS,Math.ceil(a.n)); let nf=Math.floor(a.n)-Math.floor(a.arch||0), na=Math.floor(a.arch||0);
  // (with their ruler in the hall, at the table, those in the hall with them stay with them: the ruler stands in their way
  // to the door)
  const ru=uid===MY_ID?player:net.avatars.find(h=>h.uid===uid), stay=room&&room.inner&&ru&&inHall(room,ru.x,ru.z,0);
  for(const m of mobs){ if(a.vis.length>=want) break; if(!m.troop||m.lord!==uid||m.dead||Math.hypot(m.x-a.x,m.z-a.z)>80||stay&&inHall(room,m.x,m.z,-0.2)) continue;
    if(m.archer){ if(na<=0) continue; na--; } else { if(nf<=0) continue; nf--; }
    m.troop=false; m.myTroop=false; m.lord=undefined; m.role='army'; m.army=a; m.slot=a.vis.length; m.order=null; m.holdAt=null; m.enemy=null; a.vis.push(m); } }
// the next leg: on to the next mark; at the last, wait for the word, or on to the target
function wrLeg(a,T){ if(a.wpI<a.way.length-1){ a.wpI++; const w=a.way[a.wpI]; armyRoute(a,w[0],w[1]); return; } if(a.hold){ a.staged=1; return; } a.way=null; if(T) armyRoute(a,T.x,T.z); }
function wrWay(w,room,T){ if(w==null) w=[]; if(!Array.isArray(w)||w.length>WR_MARKS) return null; const out=[];
  for(const p of w){ if(!Array.isArray(p)) return null; const x=+p[0], z=+p[1]; if(!isFinite(x)||!isFinite(z)) return null; out.push([Math.round(x),Math.round(z)]); }
  return wrLen(room,out,T)>WR_LEN?null:out; }
// a plan carried out (alone; and on the host, for itself and for its guests through op 'warplan')
function warPlanDo(uid,fac,d){ const F=facById[fac]; if(!F||!d||!(uid===MY_ID?rulesFac(fac):F.ruler===uid)) return;
  if(d.act==='send'){ const room=structById.get(+d.room); if(!room||room.type!=='warroom'||room.fac!==fac) return;
    if(uid!==MY_ID){ const now=performance.now(); if((F._wrT||0)>now) return; F._wrT=now+4000; }
    if(wrOut(fac)>=WR_OUT||armyWill(fac)===0) return;
    const P=troopsOf(fac), f=clamp(+d.f|0,0,999), ar=clamp(+d.a|0,0,999), n=f+ar; if(n<6||n>Math.floor(P.army||0)||ar>Math.floor(P.archers||0)) return;
    let T=null, X=null;
    if(d.meet){ X=armies.find(a=>a.id===+d.meet&&!a.gone&&a.state!=='home'&&a.fac!==fac); T=X&&structById.get(X.target); if(!T||T.fac!==fac) return; }
    else { T=structById.get(+d.to); if(!T||T.type!=='tower'||!T.fac||T.fac===fac||allied(fac,T.fac)) return; }
    const way=X?[]:wrWay(d.way,room,T); if(!way) return;
    const at=wrMuster(room), hold=!X&&+d.w===1, A=marchFor(fac,at,T,n,ar,{room,quiet:!!X,to:X?wrMeetPt(at,X,armySpeed({n})):way[0],stay:hold&&!way.length}); if(!A) return;
    A.wrFrom=room.id;
    if(X){ A.meet=X.id; if(!atWar(fac,X.fac)) A.decl=X.fac; noteFac(X.fac,'⚔ '+F.name+' marches out to meet your army.',F.color,true); }
    else { A.way=way.length||hold?way:null; A.wpI=0; A.hold=hold; if(hold&&!way.length) A.staged=1; if(!atWar(fac,T.fac)) A.decl=T.fac; }
    return; }
  if(d.act==='go'){ const T=structById.get(+d.to); if(!T||!T.fac||T.fac===fac||allied(fac,T.fac)) return; let k=0;
    for(const a of armies) if(a.fac===fac&&a.hold&&a.target===T.id&&!a.gone&&a.state==='march'){ a.hold=false; a.staged=0; a.way=null; a.decl=null; armyRoute(a,T.x,T.z); k++; }
    if(k&&!atWar(fac,T.fac)) setWar(fac,T.fac,true); return; }
  if(d.act==='back'){ const a=armies.find(a=>a.id===+d.id&&a.fac===fac&&!a.gone); if(!a||a.state==='home'||a.state==='battle') return; a.hold=false; a.staged=0; a.way=null; a.decl=null; a.meet=0; armyHome(a); } }
// an AI realm meets an army coming at it when it can beat it in the field (odds 0.6 and better than its walls') and can
// stand across its way before it reaches the town; each army is judged once
function aiMeet(f,capT){ if(!capT||armyWill(f.id)===0) return;
  for(const X of armies){ if(X.gone||X.aiSeen||X.state!=='march'||X.fac===f.id||X.meet||X.n<6) continue;
    const T=structById.get(X.target); if(!T||T.fac!==f.id||!(atWar(X.fac,f.id)||X.decl===f.id)) continue; X.aiSeen=1;
    const m=Math.min(60,Math.floor((f.garrison||0)*0.6)); if(m<8) continue;
    const me={n:m,arch:Math.floor(m*0.25),fac:f.id}, foe={n:X.n,arch:X.arch||0,fac:X.fac}, p=fieldOdds(me,foe); if(p<0.6||p<=1-siegeOdds(foe,T)) continue;
    const pt=wrMeetPt(capT,X,armySpeed({n:m})); if(!pt||Math.hypot(pt[0]-T.x,pt[1]-T.z)<armyReach(T)+40) continue;
    const A=raiseArmy(f.id,capT,T,m,me.arch,{ram:0,treb:0},{quiet:1,to:pt}); if(!A) continue;
    f.garrison-=m; A.meet=X.id; if(!atWar(f.id,X.fac)) A.decl=X.fac; noteFac(X.fac,'⚔ '+f.name+' marches out to meet your army.',f.color,true); } }
// an army of one of the two out against the other: marching on, besieging or meeting it (no AI peace then)
function warBusy(x,y){ for(const a of armies){ if(a.gone||a.state==='home'||a.fac!==x&&a.fac!==y) continue; const o=a.fac===x?y:x, T=structById.get(a.target), M=a.meet&&armies.find(b=>b.id===a.meet); if(T&&T.fac===o||M&&M.fac===o) return true; } return false; }

"""

# ---- the building: its name, ground, district, entry in the list of works, war spending and place in the build menu ----
r("  barracks:{name:'Barracks',hp:420},", "  barracks:{name:'Barracks',hp:420},warroom:{name:'War Room',hp:420},")
r("const BSIZE={roost:[15,12],barracks:[9.5,6.5],", "const BSIZE={roost:[15,12],barracks:[9.5,6.5],warroom:[9.5,7.2],")
r("new Set(['roost','barracks','hut',", "new Set(['roost','barracks','warroom','hut',")
r("  {id:'barracks',name:'Barracks',cost:{wood:60,stone:40,iron:10},slots:0,",
  "  {id:'warroom',name:'War Room',cost:{stone:60,planks:30,iron:10},slots:0,desc:'Plan a war on its map and send your troops.'},\n"
  "  {id:'barracks',name:'Barracks',cost:{wood:60,stone:40,iron:10},slots:0,")
r("WAR_BUILDS=new Set(['barracks',", "WAR_BUILDS=new Set(['barracks','warroom',")
r("['People',['market','school','healer','yard','barracks']]", "['People',['market','school','healer','yard','barracks','warroom']]")
# it needs a barracks and a Town Square of the realm, and a realm has one: in the build menu, where it is placed, and on the host
r("  if(!player.fac||!playerRules()) return 'Found or rule a realm first';",
  "  if(!player.fac||!playerRules()) return 'Found or rule a realm first';\n  if(it.id==='warroom'){ const w=wrNeed(player.fac); if(w) return w; }")
r("    else if(id==='lumber'&&woodsNear(x,z,80,6)<6){ok=false;why='Needs trees nearby';}",
  "    else if(id==='warroom'&&wrNeed(player.fac)){ok=false;why=wrNeed(player.fac);}\n    else if(id==='lumber'&&woodsNear(x,z,80,6)<6){ok=false;why='Needs trees nearby';}")
r("    case 'build': if(mine&&ALLB.find(b=>b.id===d.type)) buildFor(uid,fac,d); return;",
  "    case 'build': if(mine&&ALLB.find(b=>b.id===d.type)&&!(d.type==='warroom'&&wrNeed(fac))) buildFor(uid,fac,d); return;")

# ---- balance: arms for every realm, in sight (toughness, blows) and out of sight (the field and the siege) ----
r("  if(kind==='soldier'&&player&&colony&&fid===player.fac&&rulesFac(fid)){ m.maxHp=Math.round(hp*(1+0.15*colony.stats.str)); m.hp=m.maxHp; }",
  "  if(kind==='soldier'){ const k=armsOf(fid).hp; if(k!==1){ m.maxHp=Math.round(hp*k); m.hp=m.maxHp; } }   // (edits139) every realm's soldiers as tough as its arms")
r("hurtMob(e,dmg*(m.myTroop||(colony&&m.fac===player.fac&&playerRules())?(colony.tech.tactics?1.25:1)*(1+0.1*colony.stats.str):1),false);",
  "hurtMob(e,dmg*armsOf(m.fac).dm,false);")
r("a._loss=0; if(!a.vis.length&&!foe.vis.length){ const pw=foe.n*(1+(foe.arch||0)/Math.max(1,foe.n)*0.3)*(0.7+Math.random()*0.6); a._loss=pw*0.05*dt*armyWill(foe.fac); }",
  "a._loss=0; if(!a.vis.length&&!foe.vis.length) a._loss=fieldLoss(foe.n,foe.arch,fieldK(foe.fac,a.fac),dt,Math.random());   // (edits139) arms count")
r("      { const dw=def*armyWill(T.fac)+militiaAt(T); if(dw>0) armyLose(a,Math.ceil(Math.max(1,dw)*0.05*walls*rnd)); }",
  "      { const nb=armies.filter(b=>b.target===a.target&&b.state==='siege'&&!b.gone&&!b.vis.length).length||1, dw=(def*armyWill(T.fac)+militiaAt(T))/nb; if(dw>0) armyLose(a,Math.ceil(Math.max(1,dw)*0.05*walls*rnd*armsOf(T.fac).dm/armsOf(a.fac).hp)); }   // (edits139) the defenders' blows shared among the armies at the walls; arms count")
r("      def=Math.max(0,def-Math.ceil(a.n*armyWill(a.fac)*0.06/walls*rnd));",
  "      def=Math.max(0,def-Math.ceil(a.n*armyWill(a.fac)*0.06/walls*rnd*armsOf(a.fac).dm/armsOf(T.fac).hp));")
# an army's ranks: archers at the back; still about one point when it stands, facing its target
r("if(!a._ap||a._ap.want!==want){ const q=a.route[Math.min(a.idx+1,a.route.length-1)]; a._ap={x:a.x,z:a.z,face:Math.atan2(q[0]-a.x,q[1]-a.z),want}; }",
  "const R0=wrHall(a); if(!a._ap||a._ap.want!==want){ const H=armyStand(a), q=a.route[Math.min(a.idx+1,a.route.length-1)], M=R0&&a.home&&Math.hypot(a.x-R0.x,a.z-R0.z)<20?a.home:null;\n"
  "    a._ap=H?{x:H.x,z:H.z,face:H.f,want,st:1}:M?{x:M.x,z:M.z,face:Math.atan2(q[0]-M.x,q[1]-M.z),want}:{x:a.x,z:a.z,face:Math.atan2(q[0]-a.x,q[1]-a.z),want}; }   // (edits139) an army standing is made in its places in its ranks; one by its War Room, at its muster")
r("p=rotL(A.x,A.z,A.face,col*1.5,(Math.ceil(want/5)-1)*0.8-row*1.6);", "p0=rotL(A.x,A.z,A.face,col*1.5,(A.st?0:(Math.ceil(want/5)-1)*0.8)-row*1.6), p=R0?offHall(R0,p0):p0;")
r("  const A=a._ap;", "  const A=a._ap, na=Math.max(0,Math.min(a.arch|0,want-1)-a.vis.filter(v=>v.archer).length);   // (edits139) archers to the rear ranks")
r("archer:i>0&&i<=Math.min(a.arch,want-1)});", "archer:i>0&&i>=want-na});")
r("    const q=a.route[Math.min(a.idx+1,a.route.length-1)]||[a.x,a.z], face=Math.atan2(q[0]-a.x,q[1]-a.z), row=Math.floor(m.slot/5), col=m.slot%5-2;",
  "    const R0=wrHall(a); if(R0&&inHall(R0,m.x,m.z,-0.42)){ const p=rotL(R0.x,R0.z,R0.ry||0,R0.inner.ox||0,(R0.inner.oz||0)+R0.inner.hz+2.5); if(!m.nav&&!(m.wrNav>simT)){ m.wrNav=simT+2; const n=navPath(m.x,m.z,m.y!==undefined?m.y:groundAt(m.x,m.z),p[0],p[1],{max:900,cell:0.5,fac:m.fac,reach:0.8}); if(n.pts.length>1) m.nav={pts:n.pts,i:1,gx:p[0],gz:p[1],t:simT+15}; } moveMob(m,p[0],p[1],3.2,dt); return; }   // (edits139) out of the War Room by its door first\n"
  "    if(R0&&inHall(R0,m.x,m.z,m.r||0.42)){ const q=offHall(R0,[m.x,m.z],(m.r||0.42)+0.05); m.x=q[0]; m.z=q[1]; }   // (edits139) shoved into its walls (people are pushed apart blind to walls): out again\n"
  "    const H=armyStand(a);   // (edits139) at a stand: ranks about one still point, facing its target\n"
  "    const q=a.route[Math.min(a.idx+1,a.route.length-1)]||[a.x,a.z], face=H?H.f:Math.atan2(q[0]-a.x,q[1]-a.z), row=Math.floor(m.slot/5), col=m.slot%5-2;")
r("    const lead=rotL(a.x,a.z,face,0,4+(a.fr||0)), p=rotL(lead[0],lead[1],face,col*1.5,-row*1.6)",
  "    const lead=H?[H.x,H.z]:rotL(a.x,a.z,face,0,4+(a.fr||0)), p0=rotL(lead[0],lead[1],face,col*1.5,-row*1.6), p=R0?offHall(R0,p0):p0")
# a man of an army is caught fast when he gets no nearer his place, not when he merely moves: pushed into a tree or a
# rock by his fellows (people are pushed apart blind to what is solid) and out of it again each frame, he moved, went
# nowhere, and so never looked for a way round
r("  if(Math.hypot(m.x-ox,m.z-oz)<st*0.3) m.stuck+=dt; else { m.stuck=Math.max(0,m.stuck-dt); if(m.stuck===0) m.jam=0; }",
  "  if((m.role==='army'?d-Math.hypot(goalX-m.x,goalZ-m.z):Math.hypot(m.x-ox,m.z-oz))<st*0.3) m.stuck+=dt; else { m.stuck=Math.max(0,m.stuck-dt); if(m.stuck===0) m.jam=0; }   // (edits139) a man of an army: by how much nearer he got")
# sent to a gate, reached it, and stopped by the same wall again within 4 s: caught fast, not sent back to that gate (the
# gate taken was not the way through to where they are going, and to and fro between it and the wall they got nearer
# something every step, so never counted as caught; they look for a way round instead, or, unseen, simply get there)
r("  if(m.via&&!ladT){ if(simT>m.via.t||Math.hypot(m.via.x-m.x,m.via.z-m.z)<1.2) m.via=null; else { gx=m.via.x; gz=m.via.z; via=true; } }",
  "  if(m.via&&!ladT){ if(simT>m.via.t||Math.hypot(m.via.x-m.x,m.via.z-m.z)<1.2){ if(simT<=m.via.t) m.viaAt={x:m.via.x,z:m.via.z,t:simT+4}; m.via=null; } else { gx=m.via.x; gz=m.via.z; via=true; } }")
r("  if(m.blockedWall&&!m.via&&!m.ladR){ const bw=m.blockedWall, g=bw.city?cityGate(bw.city,m,goalX,goalZ):nearestGate(m,bw.fac,goalX,goalZ); if(g) m.via={x:g.x,z:g.z,t:simT+36}; }",
  "  if(m.blockedWall&&!m.via&&!m.ladR){ const bw=m.blockedWall, g=bw.city?cityGate(bw.city,m,goalX,goalZ):nearestGate(m,bw.fac,goalX,goalZ), V=m.viaAt;\n    if(g&&V&&simT<V.t&&Math.hypot(V.x-g.x,V.z-g.z)<1){ m.stuck=Math.max(m.stuck,1.3); V.t=simT+4; } else if(g) m.via={x:g.x,z:g.z,t:simT+36}; }   // (edits139) back at the wall from that gate: caught fast")
# a man of an army whose way round was found keeps to it while his place moves on with the army (a way out of a house
# was thrown away once his place had moved 3 m, a second's march, and he stayed in the house); and one whose search for
# a way has failed three times running counts as caught fast, as a villager does
r("    const N=m.nav; if(Math.abs(N.gx-gx)+Math.abs(N.gz-gz)>3||simT>N.t) m.nav=null;",
  "    const N=m.nav; if(Math.abs(N.gx-gx)+Math.abs(N.gz-gz)>(m.role==='army'?Math.max(3,0.6*Math.hypot(N.gx-m.x,N.gz-m.z)):3)||simT>N.t) m.nav=null;   // (edits139) a man of an army keeps his way round")
r("  if((m.stuck>8||(m.jam>=3&&m.kind==='villager'))&&",
  "  if((m.stuck>8||(m.jam>=3&&(m.kind==='villager'||m.role==='army')))&&")
# an army on the march in sight stands where the men keeping their ranks stand: a few men caught on a rock held its
# centre back, and every man's place is set from that centre, so the whole army came to a stand ahead of them
r("      if(a.vis.length){ let sx=0,sz=0,sr=0; for(const m of a.vis){ sx+=m.x; sz+=m.z; sr+=Math.floor((m.slot||0)/5)*1.6; } a.x=sx/a.vis.length; a.z=sz/a.vis.length; a.fr=sr/a.vis.length; }",
  "      if(a.vis.length){ let sx=0,sz=0,sr=0,n=0; const mv=a.state==='march'||a.state==='home';   // (edits139) each man counted by how near his place he keeps\n        for(const m of a.vis){ sr+=Math.floor((m.slot||0)/5)*1.6; const e=mv&&m.slD>6?(m.slD-6)/4:0, w=1/(1+e*e); sx+=m.x*w; sz+=m.z*w; n+=w; } a.x=sx/n; a.z=sz/n; a.fr=sr/a.vis.length; }")
r("    if(near) armyMaterialize(a); else if(a.vis.length) armyHide(a);",
  "    if(a.route.gw&&!a._rj&&a.idx>=a.route.length-1){ const G=a.route.gt; if((G.c?Math.hypot(a.x-G.c.x,a.z-G.c.z)-G.c.r:(a.x-G.x)*G.ux+(a.z-G.z)*G.uz)*G.sd>2){ a.route=a.route.concat(a.route.gw); a.H=null; } }   // (edits139) through the gate (beyond its ring by 2 m, the ring being round, or past the gate's line): the rest of the way\n    if(near) armyMaterialize(a); else if(a.vis.length) armyHide(a);")
r("      const p=a.route[a.idx]; if(p&&!a._rj&&Math.hypot(p[0]-a.x,p[1]-a.z)<6) a.idx++;",
  "      const p=a.route[a.idx]; if(p&&!a._rj&&Math.hypot(p[0]-a.x,p[1]-a.z)<6) a.idx++;\n      if(!a._rj&&(a.state==='march'||a.state==='home')&&!(a._gwT>simT)){ a._gwT=simT+1; armyGateWay(a); }   // (edits139) round a wall by its gate")
r("    { const k=armySpeed(a)/3; if(dd>0.8) moveMob(m,p[0],p[1],dd>6?4.6*k:3.2*k,dt); else m.moving=false; }",
  "    { const k=armySpeed(a)/3, ox=m.x, oz=m.z; m.slD=dd; if(dd>0.8){ moveMob(m,p[0],p[1],dd>6?4.6*k:3.2*k,dt); if(R0&&inHall(R0,m.x,m.z,-0.42)){ m.x=ox; m.z=oz; m.stuck+=dt; } } else m.moving=false; }   // (edits139) no one steps into the War Room")

# ---- armies: a leg at a time, a stand, a war carried to the town's edge, an army sent to meet another ----
r("function armyRoute(a,x1,z1){ a.route=[[a.x,a.z]]; a.idx=0;", "function armyRoute(a,x1,z1){ a.H=null; a.route=[[a.x,a.z]]; a.idx=0;")
r("  return Math.max(0,d-armyReach(T))/sp;",
  "  if(a.way&&!a.hold){ let px=x,pz=z; for(let k=(a.wpI|0)+1;k<a.way.length;k++){ const w=a.way[k]; d+=Math.hypot(w[0]-px,w[1]-pz)*1.25; px=w[0]; pz=w[1]; } if(T) d+=Math.hypot(T.x-px,T.z-pz)*1.25; }   // (edits139) marks still to walk\n"
  "  return Math.max(0,d-armyReach(T))/sp;")
r("a.ram|0,a.treb|0]; }", "a.ram|0,a.treb|0,(a.hold?1:0)|(a.decl?2:0)|(a.staged?4:0)|(a.meet?8:0),a.meet|0]; }")
r("function raiseArmy(fac,from,target,n,arch,eng){", "function raiseArmy(fac,from,target,n,arch,eng,o){")
r("  armies.push(a); armyRoute(a,target.x,target.z);", "  armies.push(a); if(!(o&&o.stay)) armyRoute(a,o&&o.to?o.to[0]:target.x,o&&o.to?o.to[1]:target.z);")
r("  const T=facById[target.fac], A=facById[fac];", "  if(o&&o.quiet) return a;\n  const T=facById[target.fac], A=facById[fac];")
r("function marchFor(fac,from,to,n){", "function marchFor(fac,from,to,n,ar,o){")
r("  const arch=Math.min(n,P.archers||0), a=raiseArmy(fac,from,to,n,arch);",
  "  const arch=Math.min(n,P.archers||0,ar==null?n:Math.max(0,ar|0)), a=raiseArmy(fac,from,to,n,arch,o&&o.quiet?{ram:0,treb:0}:null,o);")
r("  if(a){ P.army-=n; P.archers=Math.max(0,(P.archers||0)-arch); }",
  "  if(a){ P.army-=n; P.archers=Math.max(0,(P.archers||0)-arch); if(o) wrHand(a,fac,o.room); }")
r("    if(a.state!=='home'&&!a.defend&&(!T||!T.fac||T.fac===a.fac||!atWar(a.fac,T.fac))){",
  "    if(a.state!=='home'&&!a.defend&&!a.meet&&(!T||!T.fac||T.fac===a.fac||!atWar(a.fac,T.fac)&&a.decl!==T.fac||a.decl&&allied(a.fac,T.fac))){")
r("    const near=nearestHuman(a.x,a.z).d<170;",
  "    if(a.meet&&a.state!=='home'){ const X=armies.find(b=>b.id===a.meet);   // (edits139) an army sent to meet another\n"
  "      if(!X||X.gone||X.state==='home') armyHome(a);\n"
  "      else { const dd=Math.hypot(X.x-a.x,X.z-a.z);\n"
  "        if(a.decl&&dd<90){ if(!atWar(X.fac,a.fac)) setWar(X.fac,a.fac,true); a.decl=null; }\n"
  "        if(a.state==='march'&&!a._rj&&(dd<150||a.idx>=a.route.length)){ a.route=[[a.x,a.z],[X.x,X.z]]; a.idx=1; a.H=null; } } }\n"
  "    const near=nearestHuman(a.x,a.z).d<170||a.state==='battle'&&armies.some(b=>b!==a&&!b.gone&&b.state==='battle'&&Math.hypot(b.x-a.x,b.z-a.z)<60&&nearestHuman(b.x,b.z).d<170);   // (edits139) both sides of a battle in sight drawn")
r("    if(a.state==='march'&&!a.defend&&T&&Math.hypot(T.x-a.x,T.z-a.z)<(T.isCapital&&T.city?T.city.R+18:28)) a.state='siege';",
  "    if(a.decl&&!a.way&&!a.meet&&T&&a.state==='march'&&Math.hypot(T.x-a.x,T.z-a.z)<armyReach(T)+60){ if(!atWar(a.fac,T.fac)) setWar(a.fac,T.fac,true); a.decl=null; }   // (edits139) the war begins at the town's edge\n"
  "    if(a.way&&a.state==='march'&&!a._rj&&a.idx>=a.route.length) wrLeg(a,T);\n"
  "    if(a.state==='march'&&!a.defend&&!a.meet&&!a.way&&T&&Math.hypot(T.x-a.x,T.z-a.z)<(T.isCapital&&T.city?T.city.R+18:28)) a.state='siege';")

# ---- the war bar: an army coming at peace (a gold border), one waiting for its word (⚑) ----
r("&&(structById.get(a.target)||{}).fac===me&&atWar(a.fac,me)).map(a=>({a,e:armyEta(a)}))",
  "&&(structById.get(a.target)||{}).fac===me&&(atWar(a.fac,me)||a.decl===me)).map(a=>({a,e:armyEta(a)}))")
r("""return '<div class="wb'+(at||e<60?' close':'')+'" data-army="'+a.id+'">""",
  """return '<div class="wb'+(at||e<60?' close':'')+(a.decl?' dl':'')+'" data-army="'+a.id+'">""")
r("""+'<span class="wb-t">'+(at?'⚔':(a._rj||""", """+'<span class="wb-t">'+(at?'⚔':a.staged?'⚑':(a._rj||""")

# ---- the AI: attacks only what it may take, meets what it can beat, makes no peace while an army is out ----
r("      if(best&&from&&capT){ const n=Math.floor(f.garrison*0.5); f.garrison-=n; raiseArmy(f.id,from,best,n); }",
  "      if(best&&from&&capT){ const n=Math.floor(f.garrison*0.5); if(siegeOdds({n,arch:Math.floor(n*0.25),fac:f.id},best)>=0.4){ f.garrison-=n; raiseArmy(f.id,from,best,n); } }   // (edits139) only with siege odds of 0.4 or better")
r("    const units=facUnits(f.id).length, cap=", "    if(ai) aiMeet(f,capT);   // (edits139)\n    const units=facUnits(f.id).length, cap=")
r("else if(!aslFoughtBy(ai.id,pSide.id)&&Math.random()", "else if(!aslFoughtBy(ai.id,pSide.id)&&!warBusy(ai.id,pSide.id)&&Math.random()")

# ---- E at your War Room's table; the word by your waiting army ----
r("  const store=structs.find(s=>s.type==='woodstore'&&s.fac===player.fac&&Math.hypot(s.x-player.x,s.z-player.z)<3.2);",
  "  if(player.fac&&playerRules()){   // (edits139) your War Room's table, and the word by your army waiting for it\n"
  "    const wr=structs.find(s=>s.type==='warroom'&&s.fac===player.fac&&wrAt(s));\n"
  "    if(wr) acts.push({key:'E',label:'🗺 War Room',ok:true,run:()=>wrOpen(wr)});\n"
  "    const sa=armies.find(a=>a.fac===player.fac&&a.staged&&!a.gone&&Math.hypot(a.x-player.x,a.z-player.z)<30);\n"
  "    if(sa) acts.push({key:'E',label:'⚔ Attack',ok:true,run:()=>wrDo({act:'go',to:sa.target})}); }\n"
  "  const store=structs.find(s=>s.type==='woodstore'&&s.fac===player.fac&&Math.hypot(s.x-player.x,s.z-player.z)<3.2);")

# ---- the world map as the war table ----
r("+'|'+roads.length+'|'+claimVersion;", "+'|'+roads.length+'|'+claimVersion+'|'+WR.v;")
r("  drawPlans(g,toPx);", "  drawPlans(g,toPx); if(WR.s) drawWar(g,toPx);")
r("  if(BIGMAP.goods) drawGoods(g,toPx,S,lblFree);", "  if(BIGMAP.goods&&!WR.s) drawGoods(g,toPx,S,lblFree);")
r("<5) setMark(BIGMAP.vx+(p[0]-cv.width/2)*S,BIGMAP.vz+(p[1]-cv.height/2)*S);",
  "<5) (WR.s?wrClick:setMark)(BIGMAP.vx+(p[0]-cv.width/2)*S,BIGMAP.vz+(p[1]-cv.height/2)*S);")
r("// ================= particles & weather =================", BLOCK + "// ================= particles & weather =================")
r("if(!$('mapview').hidden) bigMapFrame($('bigmap'));", "if(WR.s) wrFrame(dt); if(!$('mapview').hidden) bigMapFrame($('bigmap'));")
r('    <div class="legend" id="legend"></div>',
  '    <div class="legend" id="legend"></div>\n'
  '    <div id="wrp"><div id="wr-to"></div><label class="wr-r"><span>⚔</span><input type="range" id="wr-fs" min="0" max="0" step="1"><b id="wr-f">0</b></label><label class="wr-r"><span>🏹</span><input type="range" id="wr-as" min="0" max="0" step="1"><b id="wr-a">0</b></label><div id="wr-w"><button class="tab" data-w="0">On arrival</button><button class="tab" data-w="1">On my word</button></div><div class="wr-o"><i id="wr-odds"></i></div><div id="wr-eta"></div><button class="btn primary" id="wr-go">⚔ March</button><div id="wr-out"></div></div>')
r("#warbar .wb-t{font:800 16px var(--display);color:#ff7a5c;",
  "#wrp{grid-area:legend;display:flex;flex-direction:column;gap:10px;min-width:0}\n"
  "#mapview:not(.wr) #wrp,#mapview.wr #legend,#mapview.wr #map-goods{display:none}\n"
  "#wr-to{display:flex;align-items:center;gap:7px;min-height:20px;font:800 15px var(--body);color:#fff}#wr-to i{width:11px;height:11px;border-radius:3px;flex:none}\n"
  ".wr-r{display:grid;grid-template-columns:22px 1fr 32px;align-items:center;gap:8px;font:800 15px var(--body)}.wr-r input{width:100%;accent-color:var(--gold)}.wr-r b{text-align:right;font-variant-numeric:tabular-nums}\n"
  "#wr-w{display:flex;gap:6px}#wr-w .tab{flex:1;padding:5px 6px;font-size:13px}\n"
  ".wr-o{height:7px;border-radius:9px;background:rgba(208,97,79,.5);overflow:hidden}.wr-o i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f2ab27,#ffe07a);transition:width .25s}\n"
  "#wr-eta{min-height:18px;font:800 15px var(--display);color:var(--gold);font-variant-numeric:tabular-nums}\n"
  "#wr-out{display:flex;flex-direction:column;gap:6px}.wr-a{display:flex;align-items:center;gap:8px;font:700 13px var(--body)}.wr-a b{margin-left:auto;color:var(--gold)}.wr-a .btn{padding:3px 8px;min-width:0}\n"
  "#warbar .wb.dl{border-color:rgba(255,210,77,.75)}\n"
  "#warbar .wb-t{font:800 16px var(--display);color:#ff7a5c;")

# ---- online: the host carries out a guest's plan; guests see an army's stand, war, meeting; a new host keeps a stand ----
r("      marchFor(fac,A,T,clamp(+d.n|0,0,999)); return; }",
  "      marchFor(fac,A,T,clamp(+d.n|0,0,999)); return; }\n    case 'warplan': if(mine) warPlanDo(uid,fac,d); return;   // (edits139)")
r("ram:e[10]|0,treb:e[11]|0});", "ram:e[10]|0,treb:e[11]|0,hold:!!(e[12]&1),staged:!!(e[12]&4),meet:e[13]|0,decl:(e[12]&2)&&!(e[12]&8)?((structById.get(e[6])||{}).fac||null):null});")
r("if(a.state==='home'||!T) armyHome(a); else armyRoute(a,T.x,T.z); a.route=a.route||[[a.x,a.z]];",
  "if(a.state==='home'||!T) armyHome(a); else if(a.meet){ const X=armies.find(b=>b.id===a.meet); if(X) armyRoute(a,X.x,X.z); else armyHome(a); } else if(a.hold){ a.route=[[a.x,a.z]]; a.idx=1; a.staged=1; a.way=[]; a.wpI=0; } else armyRoute(a,T.x,T.z); a.route=a.route||[[a.x,a.z]];")
r("m.myTroop=m.lord===MY_ID; m.role='guard'; m.traffic=true; }",
  "m.myTroop=m.lord===MY_ID; m.role='guard'; m.traffic=true; }\n    else if(kind==='soldier'&&m.troop&&!(Array.isArray(ex)&&ex[0])){ m.troop=false; m.myTroop=false; m.lord=undefined; m.role='army'; }   // (edits139) a troop sent with an army")
r("  pr.up=net.active&&p&&playerRules()&&colony&&colony.unpaid?1:null;",
  "  pr.up=net.active&&p&&playerRules()&&colony&&colony.unpaid?1:null;\n  pr.ar=net.active&&p&&playerRules()&&colony?(k=>[r2(k.hp),r2(k.dm)])(armsOf(p.fac)):null;   // (edits139) your soldiers' arms")
r("F.up=a.up?1:0; } }", "F.up=a.up?1:0; if(Array.isArray(pr.ar)) F.ar=[clamp(+pr.ar[0]||1,1,2.5),clamp(+pr.ar[1]||1,1,2.5)]; } }")

# ---- the map table's material warmed with the game's other shaders (no new shader when the first War Room is seen) ----
r("  mesh(ghostPool[0].mt); inst(capM23); inst(crysMat23[0]); mesh(pool23);",
  "  mesh(ghostPool[0].mt); inst(capM23); inst(crysMat23[0]); mesh(pool23); mesh(toonMat({map:tex}));   // (edits139) a War Room's map table")

# ---- the War Room's model and its picture in the list of works (art139) ----
# edits139 art: the war room's model (buildWorkMesh) and its picture in the list of works (ICONS).
# A hall of grey stone, its walls 0.42 thick, under a storybook roof of dark slate with boarded gables (roofOn, as
# edits138's: sized to stay inside the building's ground, BSIZE 9 by 7, eaves included); a stepped doorway under a pointed
# arch, narrow square-headed windows on a sill course, quoins, a chimney breast and stack on the west end; the realm's
# banners either side of the door and its shield over it. Inside, a hearth, a chandelier, shields on crossed spears and
# banners on the walls, and in the middle the map table: its top is a mesh of its own
# (s.mapTop, the game's own toon material with the table's canvas as its picture), its UVs once across it (u along the
# table's long side from the hearth end, v up away from the door: a canvas drawn upright reads upright from the door).

# the roof, its gables and the boarded ceiling under it (w by d walls h high; rh the rise, SR its span, LR its length)
ROOF = r"""const roofOn=(w,d,h,rh,SR,LR,rc,wc)=>{ const pf=u=>Math.pow(1-u,1.32)-0.075*Math.pow(u,6), dl=0.02*rh-rh*pf((d/2)/(0.575*SR))+0.005, zg=(w/2)/LR, sg=1-0.055*(1-Math.min(1,(zg/0.5)*(zg/0.5))), G=gableGeo(d/2,SR,rh,0.02*rh-dl,sg);
      b.roof(CGEO.prismN,0,h+dl,0,SR,rh,LR,Math.PI/2,rc); for(const sx of [-1,1]) b.roof(G,sx*(w/2-0.13),h,0,1,1,0.26,Math.PI/2,wc); b.roof(B,0,h-0.06,0,w-0.3,0.12,d-0.3,0,'#5a4434'); };"""

r("  else if(t==='school'){", r"""  else if(t==='warroom'){   // (edits139) a war room: a hall of grey stone under a dark slate roof with boarded gables, a stepped doorway under a pointed arch, narrow square-headed windows, the realm's banners and shield at the door, a chimney at the west end; inside a hearth, a chandelier, shields and banners, and the map table whose top is a mesh of its own (s.mapTop)
    const w=8.2, d=6.2, h=4.4, WT=0.42, zf=d/2, zi=d/2-WT, xi=w/2-WT, wc='#8d867a', st='#a69e90', pl='#76706a', rc='#41454d', tb='#4a3a2c', gb='#5a4636', iron='#2e2d30', gold='#c9a24a', FB=CGEO.fbox,
      F=s.fac&&facById[s.fac], fc=F&&F.color?F.color:'#7a2e2a', last=()=>b.P[b.P.length-1], S0=()=>{ last().surf=0; },
      rz=a=>{ last().m.multiply(M4().makeRotationZ(a)); },   // (a part square across its face only: turned before it is sized)
      ZA=new THREE.Vector3(0,0,1), tilt=a=>{ const m=last().m, e=m.elements, x=e[12], y=e[13], z=e[14]; m.premultiply(T(-x,-y,-z)).premultiply(M4().makeRotationAxis(ZA,a)).premultiply(T(x,y,z)); };   // (a long part in the back wall's plane: turned about its own middle once sized)
    """ + ROOF + r"""
    // the plinth, a flagstone floor; walls 0.42 thick: the back, the two ends, the front either side of the door and over its arch
    // (colliders leave the doorway 1.4 m clear)
    const dw=1.4, aw=dw/0.86, ys=2.0, ah=1.35;
    b.put(B,0,-0.75,0,w+0.3,1.6,d+0.3,0,pl); b.put(B,0,0.08,0,w-2*WT+0.04,0.12,d-2*WT+0.04,0,'#7d766c');
    b.put(B,0,h/2,-(zf-WT/2),w,h,WT,0,wc); b.col(0,-(zf-WT/2),w/2,WT/2);
    for(const sx of [-1,1]){ b.put(B,sx*(w/2-WT/2),h/2,0,WT,h,d-2*WT,0,wc); b.col(sx*(w/2-WT/2),0,WT/2,zf);
      const L=w/2-aw/2; b.put(B,sx*(aw/2+L/2),h/2,zf-WT/2,L,h,WT,0,wc); b.col(sx*(dw/2+w/2)/2,zf-WT/2,(w/2-dw/2)/2,WT/2);
      b.put(B,sx*(dw+aw)/4,ys/2,zf-WT/2,(aw-dw)/2,ys,WT,0,wc); }
    b.put(CGEO.arch,0,ys,zf-WT/2,aw,ah,WT,0,wc); b.put(B,0,(ys+ah+h)/2,zf-WT/2,aw,h-ys-ah,WT,0,wc);
    roofOn(w,d,h,3.5,5.95,8.2,rc,gb); for(const x of [-2.7,0,2.7]) b.roof(B,x,h-0.26,0,0.24,0.3,d-2*WT+0.04,0,tb);
    for(const sz of [-1,1]) b.roof(B,0,h-0.22,sz*(zi-0.11),w-2*WT+0.04,0.22,0.22,0,tb);
    // a darker base course and a sill course of dressed stone round the walls (each stops at the door's jambs)
    b.put(B,0,0.2,-(zf+0.04),w+0.16,0.5,0.08,0,pl); for(const sx of [-1,1]){ b.put(B,sx*(w/2+0.04),0.2,0,0.08,0.5,d,0,pl); const x0=1.1, L=w/2+0.08-x0; b.put(B,sx*(x0+L/2),0.2,zf+0.04,L,0.5,0.08,0,pl); }
    b.put(B,0,1.85,-(zf+0.03),w+0.12,0.12,0.06,0,st); S0(); for(const sx of [-1,1]){ b.put(B,sx*(w/2+0.03),1.85,0,0.06,0.12,d,0,st); S0(); const x0=1.1, L=w/2+0.06-x0; b.put(B,sx*(x0+L/2),1.85,zf+0.03,L,0.12,0.06,0,st); S0(); }
    // quoins: long and short dressed stones in turn up each corner from the base course, stopping under the eaves
    for(const sx of [-1,1]) for(const sz of [-1,1]) for(let k=0;k<5;k++){ const lx=k%2?0.36:0.62, lz=k%2?0.62:0.36; b.put(B,sx*(w/2-lx/2+0.03),0.82+k*0.75,sz*(zf-lz/2+0.03),lx,0.71,lz,0,st); S0(); }
    // the doorway: a hood of dressed stone standing out round the arch (whose reveal is laid stone like the wall), its jambs, a threshold; the door's
    // two leaves stand open against the wall inside, strapped with iron
    b.put(CGEO.arch,0,ys-0.15,zf+0.06,aw+0.56,ah+0.35,0.12,0,st); S0();
    for(const sx of [-1,1]){ const x0=dw/2, x1=(aw+0.56)/2; b.put(B,sx*(x0+x1)/2,(ys-0.15)/2,zf+0.06,x1-x0,ys-0.15,0.12,0,st); S0(); }
    b.put(B,0,0.07,(zi+0.02+zf+0.45)/2,dw+0.3,0.14,WT-0.02+0.45,0,st); S0();
    for(const sx of [-1,1]){ const x=sx*(dw/2+0.37); b.put(B,x,1.1,zi-0.04,0.7,1.9,0.07,0,'#3e2c1f');
      for(const y of [0.5,1.65]) b.put(B,x,y,zi-0.085,0.62,0.06,0.015,0,iron); }
    // windows: narrow and square-headed, dark glass between dressed jambs under a lintel, on the sill course; inside, the
    // day's light behind iron bars
    const win=(cx,cz,ry,y0,ww,wh)=>{ const nx=Math.sin(ry), nz=Math.cos(ry), c=Math.cos(ry), sn=Math.sin(ry), at=(x,o)=>[cx+nx*o+x*c,cz+nz*o-x*sn], o1=WT/2;
      let [px,pz]=at(0,o1+0.006); b.put(FB,px,y0+wh/2,pz,ww,wh,0.012,ry,'#24282e'); S0();
      for(const e of [-1,1]){ [px,pz]=at(e*(ww/2+0.06),o1+0.025); b.put(B,px,y0+wh/2,pz,0.12,wh,0.05,ry,st); S0(); }
      [px,pz]=at(0,o1+0.035); b.put(B,px,y0+wh+0.1,pz,ww+0.4,0.2,0.07,ry,st); S0();
      [px,pz]=at(0,-o1-0.006); b.put(FB,px,y0+wh/2,pz,ww+0.12,wh+0.12,0.012,ry,'#2e2a26'); S0();
      [px,pz]=at(0,-o1-0.016); b.put(FB,px,y0+wh/2,pz,ww,wh,0.012,ry,'#9aa39a'); last().surf=9;
      [px,pz]=at(0,-o1-0.03); b.put(B,px,y0+wh/2,pz,0.03,wh,0.015,ry,iron); b.put(B,px,y0+wh*0.55,pz,ww,0.03,0.015,ry,iron); };
    for(const sx of [-1,1]) win(sx*2.85,zf-WT/2,0,1.91,0.44,1.3);
    for(const x of [-2.6,0,2.6]) win(x,-(zf-WT/2),Math.PI,1.91,0.44,1.3);
    win(w/2-WT/2,0,Math.PI/2,1.91,0.5,1.4);
    // the chimney: a breast up the west end, a stack through the roof by the ridge, its cap
    b.put(B,-(w/2+0.13),2.8,0,0.3,5.7,1.4,0,wc); b.put(B,-(w/2+0.14),5.68,0,0.34,0.1,1.5,0,st); S0();
    b.put(B,-(w/2-0.08),7.3,0,0.76,3.4,0.84,0,wc); b.put(B,-(w/2-0.08),9.04,0,0.9,0.1,0.98,0,st); S0(); b.put(B,-(w/2-0.08),9.1,0,0.5,0.04,0.56,0,'#1c1a18');
    // the realm's banners either side of the door, hung from timber battens: a gold band, a gold lozenge, a point below
    const banner=(x,z,ry,y1,L,W)=>{ const nx=Math.sin(ry), nz=Math.cos(ry), c=Math.cos(ry), sn=Math.sin(ry), at=(u,o)=>[x+nx*o+u*c,z+nz*o-u*sn];
      let [px,pz]=at(0,0.075); b.put(B,px,y1+0.03,pz,W+0.12,0.06,0.15,ry,tb);
      [px,pz]=at(0,0.12); b.put(FB,px,y1-L/2,pz,W,L,0.025,ry,fc); S0();
      [px,pz]=at(0,0.114); b.put(FB,px,y1-L,pz,W/Math.SQRT2,W/Math.SQRT2,0.025,ry,fc); S0(); rz(Math.PI/4);
      [px,pz]=at(0,0.145); b.put(FB,px,y1-0.2,pz,W,0.07,0.01,ry,gold); S0(); b.put(FB,px,y1-L*0.5,pz,0.2,0.2,0.01,ry,gold); S0(); rz(Math.PI/4); };
    for(const sx of [-1,1]) banner(sx*1.65,zf,0,3.85,1.8,0.66);
    // the realm's shield over the door: a dark rim, its field, a gold pale
    { const y=3.92, sh=(o,e,col)=>{ b.put(FB,0,y+0.17,zf+o,0.6+2*e,0.34+e,0.02,0,col); S0(); const dd=(0.6+2*e)/Math.SQRT2; b.put(FB,0,y,zf+o,dd,dd,0.02,0,col); S0(); rz(Math.PI/4); };
      sh(0.02,0.04,iron); sh(0.035,0,fc); b.put(FB,0,y+0.04,zf+0.05,0.1,0.58,0.01,0,gold); S0(); }
    // inside: the hearth on the west wall, its fire, a breast up to the ceiling
    b.put(B,-xi+0.3,0.17,0,0.62,0.06,1.9,0,st); S0();
    for(const e of [-1,1]) b.put(B,-xi+0.28,0.62,e*0.72,0.56,0.96,0.32,0,wc);
    b.put(B,-xi+0.02,0.62,0,0.04,0.9,1.14,0,'#1c1816'); b.put(B,-xi+0.31,1.2,0,0.64,0.22,1.84,0,tb); b.put(B,-xi+0.2,(1.31+h)/2,0,0.4,h-1.31,1.5,0,wc);
    for(const a of [-0.25,0.25]){ b.put(CGEO.log,-xi+0.3,0.26,0,0.07,0.07,0.75,a,'#3a2a1e'); last().m.multiply(M4().makeRotationX(Math.PI/2)); }
    b.col(-xi+0.3,0,0.32,0.9);
    { const f=new THREE.Mesh(G.flame,FLAME.outer); f.position.set(-xi+0.3,0.62,0); g.add(f); s.flames=[f]; }
    // shields hung between the back windows, two spears crossed behind each
    for(const sx of [-1,1]){ const x=sx*1.3, z=-zi+0.04, y=2.7;
      for(const e of [-1,1]){ const zz=z+0.02+e*0.005; b.put(B,x,y,zz,0.04,2.0,0.04,0,tb); tilt(e*0.7); b.put(CGEO.cone4,x-e*0.715,y+0.849,zz,0.06,0.22,0.03,0,'#8d939a'); tilt(e*0.7); }
      b.put(CGEO.cyl8,x,y,z+0.06,0.36,0.36,0.04,0,iron); last().m.multiply(M4().makeRotationX(Math.PI/2)); b.put(CGEO.cyl8,x,y,z+0.075,0.32,0.32,0.04,0,fc); S0(); last().m.multiply(M4().makeRotationX(Math.PI/2)); }
    // the realm's banners either side of the east window, a rack of spears in the south-west corner, a chest under the north
    // banner, logs by the hearth (each clear of the way round the table)
    for(const sz of [-1,1]) banner(xi,sz*1.45,-Math.PI/2,3.7,1.7,0.6);
    { const x=-xi+0.2, z=zi-0.75; for(const e of [-0.45,0.45]) b.put(B,x,0.7,z+e,0.08,1.12,0.08,0,tb); for(const y of [0.5,1.12]) b.put(B,x,y,z,0.1,0.08,1.0,0,tb);
      for(let k=0;k<3;k++){ const zk=z-0.28+k*0.28; b.put(B,x-0.02,1.1,zk,0.035,1.9,0.035,0,'#6b4f37'); b.put(CGEO.cone4,x-0.02,2.16,zk,0.05,0.22,0.05,0,'#8d939a'); }
      b.col(x,z,0.15,0.55); }
    { const x=xi-0.3, z=-1.95; b.put(B,x,0.42,z,0.56,0.56,1.0,0,'#5a4030'); b.put(B,x,0.73,z,0.6,0.08,1.04,0,tb); for(const e of [-0.32,0.32]) b.put(B,x,0.45,z+e,0.6,0.62,0.06,0,iron); b.col(x,z,0.3,0.52); }
    for(const [x,y] of [[0.12,0.23],[0.32,0.23],[0.22,0.39]]){ b.put(CGEO.log,-xi+x,y,-zi+0.42,0.09,0.09,0.7,0,'#5a4434'); last().m.multiply(M4().makeRotationX(Math.PI/2)); }
    b.col(-xi+0.22,-zi+0.42,0.24,0.38);
    // the chandelier: an iron ring of six candles on a rod from the middle beam
    { const y=3.15, R=0.62; b.put(B,0,(y+0.55+h-0.41)/2,0,0.04,h-0.41-y-0.55,0.04,0,iron);
      for(let k=0;k<6;k++){ const a=k*Math.PI/3, a2=a+Math.PI/6, cx=Math.cos(a2)*R*0.866, cz=Math.sin(a2)*R*0.866; b.put(B,cx,y,cz,R,0.04,0.05,-a2+Math.PI/2,iron);
        const px=Math.cos(a)*R, pz=Math.sin(a)*R; b.put(B,px,y+0.1,pz,0.05,0.18,0.05,0,'#efe6d0'); b.put(CGEO.cone4,px,y+0.25,pz,0.035,0.1,0.035,0,'#ffb24a'); last().surf=8; }
      for(let k=0;k<3;k++){ const a=k*2*Math.PI/3+Math.PI/3, cx=Math.cos(a)*R*0.5, cz=Math.sin(a)*R*0.5, L=Math.hypot(R,0.6); b.put(B,cx,y+0.3,cz,0.02,L,0.02,0,iron); last().m.premultiply(T(-cx,-(y+0.3),-cz)).premultiply(M4().makeRotationAxis(new THREE.Vector3(-Math.sin(a),0,Math.cos(a)),Math.atan2(R,0.6))).premultiply(T(cx,y+0.3,cz)); } }
    // the map table: a heavy oak top in a raised rim, an apron, six square legs and low stretchers; a solid block to walk round
    const tw=3.6, td=2.4, ty=0.93;
    b.put(B,0,ty-0.04,0,tw+0.2,0.08,td+0.2,0,'#6b4f37');
    for(const sz of [-1,1]) b.put(B,0,ty+0.015,sz*(td/2+0.05),tw+0.2,0.04,0.1,0,'#5a4434'); for(const sx of [-1,1]) b.put(B,sx*(tw/2+0.05),ty+0.015,0,0.1,0.04,td,0,'#5a4434');
    for(const sz of [-1,1]) b.put(B,0,ty-0.15,sz*(td/2-0.05),tw-0.1,0.14,0.06,0,tb); for(const sx of [-1,1]) b.put(B,sx*(tw/2-0.05),ty-0.15,0,0.06,0.14,td-0.16,0,tb);
    for(const x of [-(tw/2-0.12),0,tw/2-0.12]) for(const sz of [-1,1]) b.put(B,x,(0.14+ty-0.08)/2,sz*(td/2-0.12),0.18,ty-0.22,0.18,0,tb);
    for(const sz of [-1,1]) b.put(B,0,0.32,sz*(td/2-0.12),tw-0.3,0.08,0.08,0,tb); for(const sx of [-1,1]) b.put(B,sx*(tw/2-0.12),0.32,0,0.08,0.08,td-0.3,0,tb);
    b.col(0,0,tw/2+0.15,td/2+0.15);
    // the map itself: a mesh of its own, kept on the building (s.mapTop), its picture the table's own canvas (wrTopMat:
    // parchment until the war table is first left, then the land as it was left)
    { const geo=new THREE.PlaneGeometry(tw,td); geo.rotateX(-Math.PI/2);
      const mt=new THREE.Mesh(geo,wrTopMat(s)); mt.position.set(0,ty+0.008,0); mt.receiveShadow=true; g.add(mt); s.mapTop=mt; }
    // carved markers on it: a keep, the realm's men and a flag, the enemy's men, dividers and a candle at the far corners
    { const y=ty+0.008, wood='#8a6a48';
      b.put(B,-1.15,y+0.07,-0.55,0.09,0.14,0.09,0,wood); b.put(CGEO.cone4,-1.15,y+0.18,-0.55,0.08,0.08,0.08,Math.PI/4,wood);
      for(const [x,z,col] of [[0.25,0.25,fc],[0.4,0.38,fc],[1.05,-0.45,'#2a2622'],[1.2,-0.3,'#2a2622']]){ b.put(CGEO.post8,x,y+0.045,z,0.035,0.09,0.035,0,col); S0(); b.put(Ico(1,0),x,y+0.11,z,0.03,0.03,0.03,0,col); }
      b.put(B,-0.4,y+0.12,0.55,0.012,0.24,0.012,0,'#3a3632'); b.put(FB,-0.35,y+0.2,0.55,0.1,0.07,0.008,0,fc); S0();
      { const hx=1.3, hz=0.6, L=0.24; for(const e of [-1,1]){ const a=e*0.22; b.put(B,hx+Math.sin(a)*L/2,y+0.006,hz+Math.cos(a)*L/2,0.012,0.012,L,a,'#8d939a'); } b.put(B,hx,y+0.012,hz,0.03,0.024,0.03,0,'#6b6e72'); }
      for(const sx of [-1,1]){ const x=sx*(tw/2-0.12), z=-(td/2-0.12); b.put(B,x,y+0.015,z,0.09,0.03,0.09,0,'#a08040'); b.put(B,x,y+0.13,z,0.04,0.2,0.04,0,'#efe6d0'); b.put(CGEO.cone4,x,y+0.275,z,0.03,0.09,0.03,0,'#ffb24a'); last().surf=8; } }
    s.inner={hx:w/2,hz:d/2};
  }
  else if(t==='school'){""")

# its picture in the list of works: the hilts of two crossed swords over a map with a road marched across it to a flag
r('''  healer:'<svg viewBox="0 0 32 32"><path d="M16 4c7 4 10 10 6 18''', '''  warroom:'<svg viewBox="0 0 32 32"><path d="M6.6 6.6L24 24M25.4 6.6L8 24" stroke="#b9bfc6" stroke-width="2.3"/><path d="M4.2 9l4.8-4.8M27.8 9L23 4.2" stroke="#c9a24a" stroke-width="1.9" stroke-linecap="round"/><path d="M6 6L3.6 3.6M26 6l2.4-2.4" stroke="#5a4434" stroke-width="2.1"/><circle cx="3" cy="3" r="1.5" fill="#d8ae57"/><circle cx="29" cy="3" r="1.5" fill="#d8ae57"/><rect x="5" y="13" width="22" height="14" fill="#e2d4ad"/><rect x="3" y="12.4" width="3.4" height="15.2" rx="1.7" fill="#c2ab7c"/><rect x="25.6" y="12.4" width="3.4" height="15.2" rx="1.7" fill="#c2ab7c"/><path d="M10 13c1.2 3.5-1.6 6.5.6 9.6.9 1.3.4 3 .4 4.4" stroke="#6f8ea6" stroke-width="1.3" fill="none"/><path d="M12 24c3-.6 5.6-2.8 8.6-5.6" stroke="#a8403a" stroke-width="1.5" stroke-dasharray="1.8 1.3" fill="none"/><path d="M22.4 16.4l-3.8 1.2 2.6 2.6z" fill="#a8403a"/><path d="M21.6 21.6V15" stroke="#3a3632" stroke-width=".9"/><path d="M21.6 15h3.6l-1 1.3 1 1.3h-3.6z" fill="#a8403a"/></svg>',
  healer:'<svg viewBox="0 0 32 32"><path d="M16 4c7 4 10 10 6 18''')

# ---- an army in sight held fast: its men find their own way on ----
# (an army's way is laid on a 4 m grid that knows nothing of houses or a town's wall, and a town's way out starts at
# its market square: in sight, each man walks to his place in the ranks, set from where the army stands, and the army
# stands where its men stand. Ranks that met houses or a wall with no gate stood against them, their places just
# short of them, and so the army stood still for good: sent from a War Room behind houses, it never left the town.)
# Held 5 s no nearer the next point of its way, its men break ranks: each makes for the next point of the way by himself, round what is in
# the way (by a gate, through a wall), for 12 s; held again while they do, that point is passed over.
r("      if(!a._rj&&(a.state==='march'||a.state==='home')&&!(a._gwT>simT)){ a._gwT=simT+1; armyGateWay(a); }   // (edits139) round a wall by its gate",
  "      if(!a._rj&&(a.state==='march'||a.state==='home')&&!(a._gwT>simT)){ a._gwT=simT+1; armyGateWay(a); }   // (edits139) round a wall by its gate\n"
  "      if(!a._rj&&(a.state==='march'||a.state==='home')&&!a.H&&a.route[a.idx]){ const q=a.route[a.idx], dq=Math.hypot(q[0]-a.x,q[1]-a.z);   // (edits139) held fast: each man finds his own way on\n"
  "        const S=a._st&&a._st.i===a.idx&&a._st.r===a.route?a._st:(a._st={i:a.idx,r:a.route,d:dq,t:simT});\n"
  "        if(dq<S.d-1){ S.d=dq; S.t=simT; } else if(simT-S.t>5){ if(a.loose>simT) a.idx++; a.loose=simT+12; S.t=simT; } }\n"
  "      else a._st=null;")
r("    const lead=H?[H.x,H.z]:rotL(a.x,a.z,face,0,4+(a.fr||0)), p0=rotL(lead[0],lead[1],face,col*1.5,-row*1.6),",
  "    const lead=H?[H.x,H.z]:rotL(a.x,a.z,face,0,4+(a.fr||0)), L=!H&&a.loose>simT&&a.route[a.idx], p0=L?[L[0]+col*0.8,L[1]+(row%3-1)*0.8]:rotL(lead[0],lead[1],face,col*1.5,-row*1.6),")

# ---- the war table's keys, clicks and times; a meeting army inside its own walls (found by the review) ----
# At the table E is the table's: a barracks' recruits by it, or a fire's fuel, gave E first and the table never opened.
r("    if(wr) acts.push({key:'E',label:'🗺 War Room',ok:true,run:()=>wrOpen(wr)});\n"
  "    const sa=armies.find(a=>a.fac===player.fac&&a.staged&&!a.gone&&Math.hypot(a.x-player.x,a.z-player.z)<30);\n"
  "    if(sa) acts.push({key:'E',label:'⚔ Attack',ok:true,run:()=>wrDo({act:'go',to:sa.target})}); }",
  "    if(wr){ for(let i=acts.length-1;i>=0;i--) if(acts[i].key==='E') acts.splice(i,1); acts.push({key:'E',label:'🗺 War Room',ok:true,run:()=>wrOpen(wr)}); } }   // (edits139) at the table E is the table's")
# The word by an army waiting for it takes the first key no other action has, last of all: within 30 m of an army waiting
# at its muster before the War Room's door it took E from the fuel store (and from a seat, a saw bench, a beast to lead),
# and E there declared the war.
r("  cartActions(acts); duelActions(acts); herdActions(acts);   // (edits135)\n  return acts;\n}",
  "  cartActions(acts); duelActions(acts); herdActions(acts);   // (edits135)\n"
  "  if(player.fac&&playerRules()){ const sa=armies.find(a=>a.fac===player.fac&&a.staged&&!a.gone&&Math.hypot(a.x-player.x,a.z-player.z)<30), k=sa&&['E','G','X','U','Y'].find(k=>!acts.some(o=>o.key===k));   // (edits139) the word by your army waiting for it, on the first key no other action has\n"
  "    if(k) acts.push({key:k,label:'⚔ Attack',ok:true,run:()=>wrDo({act:'go',to:sa.target})}); }\n"
  "  return acts;\n}")
# An army waiting for its word: its time is the way to the town as if the word were given (it was 0, the war bar marked
# it close and the battle music played for as long as it waited, however far off).
r("  if(a.way&&!a.hold){ let px=x,pz=z;", "  if(a.way){ let px=x,pz=z;")
# A click on the map at the opening zoom (12 m a pixel: a fire is 144 m across the click, and a mark may lie 88 m from a
# fire) took a mark by the target for the target, and cleared the plan. The nearest fire under the click counts, and only
# within the longest way (one beyond it was planned and sent and no army left); a click by the target beyond its reach
# and 60 m is a mark; another fire clicked is the target with the marks that still serve it.
r("  const T=towers.find(t=>t.fac&&t.fac!==me&&!allied(me,t.fac)&&discAt(t.x,t.z)&&near(t.x,t.z,12));\n"
  "  if(T){ d.to=d.to===T.id?0:T.id; d.meet=0; d.way=[]; wrChanged(); return; }",
  "  let T=null, tb=1e9; for(const t of towers){ if(!t.fac||t.fac===me||allied(me,t.fac)||!discAt(t.x,t.z)||!near(t.x,t.z,12)||wrLen(WR.s,[],t)>WR_LEN) continue; const e=Math.hypot(t.x-x,t.z-z); if(e<tb){ tb=e; T=t; } }\n"
  "  if(T&&!(T.id===d.to&&tb>=armyReach(T)+60)){ if(T.id===d.to){ d.to=0; d.way=[]; } else { d.to=T.id; d.way=d.way.filter(w=>Math.hypot(T.x-w[0],T.z-w[1])>=armyReach(T)+60); while(d.way.length&&wrLen(WR.s,d.way,T)>WR_LEN) d.way.pop(); } d.meet=0; wrChanged(); return; }")
# A slider let go gives the keys back (focused, it took ESC and M, and the table could not be closed by a key).
r("  for(const [id,k] of [['wr-fs','f'],['wr-as','a']]) $(id).addEventListener('input',e=>{ wrDraft()[k]=+e.target.value|0; WR.p=-1; wrPanel(); }); })();",
  "  for(const [id,k] of [['wr-fs','f'],['wr-as','a']]){ $(id).addEventListener('input',e=>{ wrDraft()[k]=+e.target.value|0; WR.p=-1; wrPanel(); }); $(id).addEventListener('change',e=>e.target.blur()); } })();")
# An army sent to meet another from inside its own walls: its way out by the gate is kept while it chases (a straight
# line at the other army every half second threw it away, and it never got out), and in sight it does not fight across
# its own realm's wall (60 m from the other army across the wall the battle began and neither could reach the other).
r("        if(a.state==='march'&&!a._rj&&(dd<150||a.idx>=a.route.length)){",
  "        if(a.state==='march'&&!a._rj&&!a.route.gw&&(dd<150||a.idx>=a.route.length)){")
r("if(Math.hypot(a.x-b.x,a.z-b.z)<60){ foe=b; break; } }",
  "if(Math.hypot(a.x-b.x,a.z-b.z)<60&&!meetWalled(a,b)){ foe=b; break; } }")
r("// (edits127) an army loses k men: its archers fall with it, in proportion",
  "// (edits139) an army sent to meet another, in sight, across its own realm's wall from it: not yet a battle (it goes out by the gate first)\n"
  "function meetWalled(a,b){ const M=a.meet===b.id?a:b.meet===a.id?b:null, O=M===a?b:a; return !!(M&&M.vis.length&&wallOn(M.x,M.z,O.x,O.z,M.fac)); }\n"
  "// (edits127) an army loses k men: its archers fall with it, in proportion")
# An army that reaches the end of its way to a gate (6 m beyond it) takes up the rest of its way there and then. It was
# taken up only once the army stood 2 m beyond the gate's ring, so in sight the end of the way to the gate counted as the
# end of the leg: a War Room's mark was passed over (the next leg begun at the gate), an army going home was home at the
# gate, and thirty men in ranks facing a target straight out from the gate, their places about 2 m beyond the ring, stood
# there for good.
r("      const p=a.route[a.idx]; if(p&&!a._rj&&Math.hypot(p[0]-a.x,p[1]-a.z)<6) a.idx++;",
  "      const p=a.route[a.idx]; if(p&&!a._rj&&Math.hypot(p[0]-a.x,p[1]-a.z)<6){ a.idx++; if(a.idx>=a.route.length&&a.route.gw){ a.route=a.route.concat(a.route.gw); a.H=null; } }   // (edits139) the end of the way to a gate: the rest of the way")
r("if(d<=st){ a.x=p[0]; a.z=p[1]; a.idx++; }",
  "if(d<=st){ a.x=p[0]; a.z=p[1]; a.idx++; if(a.idx>=a.route.length&&a.route.gw){ a.route=a.route.concat(a.route.gw); a.H=null; } }")
