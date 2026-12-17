// ================= other people's things (16 Dec) =================
// (the owner, 16 Dec: "I want them more in people's homes ... you can either choose to steal from the chests in their
// homes or not take it. If you steal ... if somebody sees you, you're going to get into a lot of trouble") Every home
// keeps a chest. It is the family's: you may look, and you may take, and nothing happens if nobody is looking. Anyone
// who sees it cries out. A townsman runs for the guard, a guard comes himself. The watch hunts you until you lose
// them, hand the goods back, or are caught: then the goods go home, you pay for them, and you wake outside the gate
const HEAT={on:false,fac:null,c:null,hot:{},worth:0,cool:0,tell:null,eye:0,seen:null,t:0}, SAY23=[];
const homeKey=s=>Math.round(s.x*2)+','+Math.round(s.z*2), theftDay=()=>Math.floor(time);
const WORTH23={coins:1,bread:2,berries:1,cooked:3,wood:1,stone:1,fiber:1,grain:1,planks:2,bricks:2,coal:2,iron:3,steel:6,silver:9,gold:16,flour:2};
// what a home keeps: a little in a cottage, a good deal by the castle; filled again a few days after it was emptied
function homeGoods(stn){
  const p=pth(), hm=p.hm||(p.hm={}), k=homeKey(stn), d=theftDay(); if(hm[k]!==undefined&&d-hm[k]<4) return null;
  const r=mulberry((Math.round(stn.x*13)*73856093^Math.round(stn.z*17)*19349663^Math.floor(d/4)*83492791^SEED)>>>0), R=(a,b)=>Math.round(a+r()*(b-a)), pick=a=>a[(r()*a.length)|0], h=stn.h, c=stn.city, rich=c&&c.kind==='village'?0:h&&h.zone==='inner'?2:h&&(h.zone==='middle'||h.shop)?1:0, L={};
  if(stn.kind==='cupboard'){ L.bread=R(1,2+rich); if(r()<0.6) L[pick(['berries','cooked','grain','flour'])]=R(1,3); return L; }
  L.coins=rich===2?R(26,64):rich===1?R(12,30):R(4,13); L[pick(rich===2?['silver','steel','gold','silver']:rich===1?['iron','planks','coal','bricks']:['fiber','grain','wood','bread'])]=rich===2?R(1,3):R(2,6); if(r()<0.35+rich*0.2) L[pick(['bread','cooked','iron','silver'].slice(0,2+rich))]=R(1,2+rich); return L; }
const goodsText=L=>Object.keys(L).map(k=>resIc(k)+L[k]).join(' '), goodsWorth=L=>Object.keys(L).reduce((s,k)=>s+L[k]*(WORTH23[k]||2),0);
// can they see you? near enough, looking your way, and no wall between
function wallBetween(x0,y0,z0,x1,y1,z1){ const d=Math.hypot(x1-x0,z1-z0), n=Math.ceil(d/0.3); for(let i=1;i<n;i++){ const t=i/n, x=x0+(x1-x0)*t, z=z0+(z1-z0)*t, y=y0+(y1-y0)*t, L=cityColsAt(x,z); if(L) for(const w of L) if((w.lo===undefined||y>w.lo)&&(w.hi===undefined||y<w.hi)&&!(w.gate&&w.open)&&colHit(w,x,z,0.02)) return true; } return false; }
function sees23(m){
  if(m.dead||!m.fac||m.fac==='outlaws'||m.myTroop||m.captive||m.jailed||m.yielded||m.pose==='sleep'||(m.hidden&&!m.pose)||!(m.kind==='citizen'||m.kind==='villager'||m.kind==='soldier'||m.kind==='king')) return false;
  const guard=m.kind==='soldier'||m.kind==='king', my=(m.pose?m.lift+0.9:m.y)+1.5, dx=player.x-m.x, dz=player.z-m.z, d=Math.hypot(dx,dz), far=(guard?19:13)*(nightAmount()>0.5&&!player.inHouse?0.6:1);
  if(d>far||Math.abs(my-1.5-player.y)>2.6) return false;
  if(d>2&&Math.abs(angW23(Math.atan2(dx,dz)-(m.faceS!==undefined?m.faceS:m.face||0)))>1.2) return false;
  return !wallBetween(m.x,my,m.z,player.x,player.y+1.2,player.z); }
function watchers(){ const out=[]; for(const m of mobs) if(Math.abs(m.x-player.x)<20&&Math.abs(m.z-player.z)<20&&sees23(m)) out.push(m); return out; }
function say23(m,txt){ if(SAY23.some(s=>s.m===m)) return; const e=document.createElement('div'); e.className='say23'; e.textContent=txt; $('fx').appendChild(e); SAY23.push({m,e,t:0}); }
function stealFrom(stn){
  const L=homeGoods(stn); if(!L) return; const c=stn.city, F=c&&c.t&&facById[c.t.fac]; pth().hm[homeKey(stn)]=theftDay(); HOMEB.open=stn; HOMEB.ot=0.001; sfx('chest'); { const R=player.rig; if(R&&R.model){ R.shotClip='PickUp_Table'; player.swing=1; setTimeout(()=>{ R.shotClip=null; },420); } }
  let i=0; for(const k in L){ setTimeout(()=>give(k,L[k]),220+(i++)*150); HEAT.hot[k]=(HEAT.hot[k]||0)+L[k]; } HEAT.worth+=goodsWorth(L); tally('steal');
  // a careless hand wakes a light sleeper
  for(const m of mobs) if(m.pose==='sleep'&&!m.dead&&Math.hypot(m.x-player.x,m.z-player.z)<6&&Math.random()<((keys.ShiftLeft||keys.ShiftRight)?0.6:0.16)){ unpose(m); m.hidden=false; m.rig.g.visible=true; m.waitT=rand(4,8); m.woke=true; say23(m,'Who’s there?'); if(F) crime23(F,c,[m]); return; }
  const W=watchers(); if(W.length&&F) crime23(F,c,W); else { renown(3); feed(null,0,'Unseen',EYE23.shut); } }
// somebody saw
function crime23(F,c,W){
  if(F.outlaw||F.fallen) return; HEAT.fac=F.id; HEAT.c=c; const near=(a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z); W.sort(near); W.slice(0,3).forEach(m=>say23(m,'Thief!')); sfx('alarm23');
  if(net.active&&!net.isHost){ hunt23(); return; }
  const g=W.find(m=>m.kind==='soldier'||m.kind==='king'); if(g){ hunt23(g); return; }
  // a townsman runs for the nearest guard: you have until he gets there
  const G=mobs.filter(m=>m.kind==='soldier'&&!m.dead&&m.fac===F.id&&!m.myTroop).sort((a,b)=>Math.hypot(a.x-W[0].x,a.z-W[0].z)-Math.hypot(b.x-W[0].x,b.z-W[0].z))[0], d=G?Math.hypot(G.x-W[0].x,G.z-W[0].z):40;
  HEAT.tell={t:clamp(d/5.2,1.6,11),m:W[0]}; for(const m of W){ m.threat=player; m.think=2.5; if(m.pose) unpose(m); } }
function hunt23(g){
  const F=facById[HEAT.fac]; HEAT.tell=null; if(!F) return; if(!HEAT.on){ banner('Wanted',F.name,'bad'); sfx('alarm23'); } HEAT.on=true; HEAT.cool=0;
  if(net.active&&!net.isHost) net.req({op:'thief',f2:F.id,on:1}); setGrudge(F,MY_ID,time+0.6);
  if(net.active&&!net.isHost) return; const c=HEAT.c, A=mobs.filter(m=>m.kind==='soldier'&&!m.dead&&m.fac===F.id&&!m.myTroop&&m.perch===undefined&&Math.hypot(m.x-player.x,m.z-player.z)<75);
  for(const m of A.slice(0,6)){ m.enemy=player; m.think=3; m.hunt23=1; }
  // a town always has a watch to turn out: from the gate nearest to you
  if(A.length<2&&c){ const gp=(c.guardPosts&&c.guardPosts.length?c.guardPosts:c.nodes).slice().sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z)).find(p=>Math.hypot(p.x-player.x,p.z-player.z)>16); if(gp) for(let i=0;i<2-A.length;i++){ const m=spawnUnit('soldier',F.id,gp.x+i*1.2,gp.z,'patrol'); if(m){ m.enemy=player; m.think=3; m.hunt23=1; } } } }
function heatOff(msg){ const F=facById[HEAT.fac]; if(HEAT.on&&F){ setGrudge(F,MY_ID,-1); if(net.active&&!net.isHost) net.req({op:'thief',f2:F.id,on:0}); for(const m of mobs) if(m.hunt23){ m.hunt23=0; if(m.enemy===player) m.enemy=null; } } HEAT.on=false; HEAT.tell=null; HEAT.hot={}; HEAT.worth=0; HEAT.cool=0; if(msg) feed(null,0,msg,EYE23.shut); }
const fine23=()=>Math.min(Math.floor(inv.coins||0),10+Math.round(HEAT.worth*0.5));
function takeBack(){ for(const k in HEAT.hot){ const n=Math.min(Math.floor(inv[k]||0),HEAT.hot[k]); if(n>0) inv[k]-=n; } const f=fine23(); inv.coins=(inv.coins||0)-f; renderRes(); return f; }
// caught: no one dies for a loaf. The goods go home, the fine is paid, and you wake by the road outside the gate
function caught23(){
  const F=facById[HEAT.fac], c=HEAT.c; if(HEAT.busy) return; HEAT.busy=true; player.alive&&(player.hurt=0); const f=takeBack(); if(F&&F.standing) F.standing=Math.max(0,Math.floor(F.standing*0.75)-4); heatOff(); tally('caught');
  fadeTo(()=>{ HEAT.busy=false; if(player.riding) dismount(); player.hp=Math.max(player.hp,45); player.vx=player.vz=player.vy=0; if(c){ const e=exitTo23Any(c); player.x=e[0]; player.z=e[1]; player.y=groundAt(e[0],e[1])+0.05; player.face=e[2]; cam.yaw=e[2]; } if(!net.active) time+=0.12; banner('Caught','−'+f+' coins','bad'); }); }
function exitTo23Any(c){ const L=(c.gates||[]).filter(g=>g.ring!=='inner'), g=L.sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0], a=g?g.a:c.angles[0], R=(g?Math.hypot(g.x-c.x,g.z-c.z):c.R)+9; return [c.x+Math.cos(a)*R,c.z+Math.sin(a)*R,Math.atan2(Math.cos(a),Math.sin(a))]; }
function guardBlow23(dmg,cause){ if(!HEAT.on||HEAT.busy) return HEAT.busy; const F=facById[HEAT.fac]; if(!F||String(cause).indexOf(F.name)<0) return false; if(player.hp-dmg>34) return false; caught23(); return true; }
// ---- the eye: shut while nobody can see you, wide open when somebody can ----
const EYE23={get open(){ return IC('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="#1a0c08" stroke="#ff6a4a" stroke-width="2"/><circle cx="12" cy="12" r="3.600" fill="#ff6a4a"/>'); },get shut(){ return IC('<path d="M2 11c3 4 6 5.500 10 5.500S19 15 22 11" fill="none" stroke="#d8ae57" stroke-width="2.200" stroke-linecap="round"/><path d="M6 15.500l-1.500 2.500M12 17v3M18 15.500l1.500 2.500" stroke="#d8ae57" stroke-width="2" stroke-linecap="round"/>'); }};
function theftTick(dt){
  if(!player) return; HEAT.t-=dt; const el=$('eye23'), home=player.inHouse&&player.inHouse.kind==='house'&&!homeMine();
  if(HEAT.t<=0){ HEAT.t=0.18; HEAT.seen=home||HEAT.on?watchers():[]; }
  const show=player.alive&&(home||HEAT.on||HEAT.tell), open=HEAT.seen&&HEAT.seen.length>0, k=show?(open?2:1)+(HEAT.on||HEAT.tell?2:0):0; if(el._k!==k){ el._k=k; el.hidden=!show; el.innerHTML=open?EYE23.open:EYE23.shut; el.classList.toggle('hot',!!(HEAT.on||HEAT.tell)); }
  if(HEAT.tell){ HEAT.tell.t-=dt; if(HEAT.tell.m.dead) HEAT.tell=null; else if(HEAT.tell.t<=0) hunt23(); }
  if(HEAT.on){ const F=facById[HEAT.fac], g=F?grudgeOf(F,MY_ID):-1; if(!F||g<time||F.fallen||(player.fac&&atWar(player.fac,F.id))){ HEAT.on=true; heatOff(); }
    else { // out of their sight long enough, and they lose you
      const eyes=HEAT.seen.some(m=>m.kind==='soldier'); HEAT.cool=eyes?Math.max(0,HEAT.cool-dt*2):HEAT.cool+dt*(HEAT.c&&Math.hypot(player.x-HEAT.c.x,player.z-HEAT.c.z)>HEAT.c.R+40?1.8:1); el.style.setProperty('--c',(1-Math.min(1,HEAT.cool/32)).toFixed(3)); if(HEAT.cool>32) heatOff('You lost them'); } }
  else if(!HEAT.tell&&HEAT.worth&&HEAT.c===null&&!home&&!(CITIES.length&&cityOf(player.x,player.z,20))){ HEAT.hot={}; HEAT.worth=0; }
  for(let i=SAY23.length-1;i>=0;i--){ const s=SAY23[i]; s.t+=dt; if(s.t>2.4||s.m.dead){ s.e.remove(); SAY23.splice(i,1); continue; } const p=onGlass(s.m.x,(s.m.pose?s.m.lift+1.4:s.m.y+2.15),s.m.z); s.e.style.cssText=p?'opacity:'+Math.min(1,(2.4-s.t)*3).toFixed(2)+';transform:translate('+p[0].toFixed(1)+'px,'+p[1].toFixed(1)+'px) translate(-50%,-100%)':'opacity:0'; }
  homeBoxTick(dt); }
const homeMine=()=>{ const h=player.inHouse, c=h&&cityOf(h.x,h.z,2); return !!(c&&c.t&&rulesFac(c.t.fac)); };
// ---- the chest itself: a real one, with a lid that lifts, standing where the family keeps it ----
const HOMEB={h:null,g:null,lid:null,open:null,ot:0};
function homeChest(h){ if(!h||h.kind!=='house'||h.shop==='library'||h.shop==='school'||h.hall) return null; const two=h.fl>=2; if(!two&&!h.rooms) return null; const lx=two?(h.fl>=3?-1.3:0.3):h.w/2-0.78, lz=two?h.d/2-0.8:-h.d/2+2.72, p=rotL(h.x,h.z,h.ry,lx,lz); return {x:p[0],z:p[1],y:h.y+(two?HOUSE_G:0),ry:h.ry+(two?Math.PI:0)}; }
function homeBoxTick(dt){
  const h=player.inHouse&&player.inHouse.kind==='house'?player.inHouse:null; if(h!==HOMEB.h){ if(HOMEB.g) scene.remove(HOMEB.g); HOMEB.h=h; HOMEB.g=null; HOMEB.open=null; HOMEB.ot=0; const at=homeChest(h); if(at){ const c={tier:0,x:at.x,z:at.z,y:at.y+0.02,ry:at.ry,plain:1}; chestMesh(c); HOMEB.g=c.g; HOMEB.lid=c.lid; c.g.scale.setScalar(0.92); } }
  if(HOMEB.g&&HOMEB.ot>0&&HOMEB.open&&HOMEB.open.kind==='chest'){ HOMEB.ot+=dt; HOMEB.lid.rotation.x=-1.75*(1-Math.pow(1-Math.min(1,HOMEB.ot/0.4),3)); } }
function theftActions(acts,stn){ const L=homeGoods(stn); if(!L){ acts.push({key:'',label:'Empty',ok:false}); return; } acts.push({key:'E',label:'Steal '+goodsText(L),ok:true,html:1,bad:1,run:()=>stealFrom(stn)}); }
function giveBackAction(acts){ if(!HEAT.on) return; const g=mobs.find(m=>m.kind==='soldier'&&!m.dead&&m.fac===HEAT.fac&&Math.hypot(m.x-player.x,m.z-player.z)<4.5); if(g) acts.push({key:'G',label:'Give it back · −'+fine23()+' 🪙',ok:true,run:()=>{ takeBack(); heatOff('Let go'); }}); }
