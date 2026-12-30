// ================= someone behind every counter, the same people every day, and people who talk (edits198) =================
// (the owner, 27 December: "A vibrant and almost real sense of community"; docs/community.md, slices 1 to 3) Stalls, shops, the trading post, the
// bank and the guild's counter stood unattended, a town came back with strangers in it, and nobody ever spoke.
// - who someone is comes from their town and their place in its list (`folkSeed`), a trader from their counter: the same face on every visit, on
//   every friend's page, in every realm's colours (`folkAs`: the dice are theirs while they are made);
// - by day the counters nearest you have their trader (`ctrSpots`, `ctrTick`; not more than KPR.max), made and let go where you do not look;
// - they turn to who comes, reach out with what is bought (`ctrServe`), and now and then turn to the sacks at their back: only then does nobody see
//   a hand on the board (`sees23`);
// - two who meet, or a customer and a trader, stop and talk by turns (`talkTick`, `talkAI`). Everyone's page has its own; nothing is sent.
const KEEPS={baker:['Baker','#b3a98f'],butcher:['Butcher','#a89c88'],grocer:['Greengrocer','#6f7a55'],fishmonger:['Fishmonger','#6c7c84'],potter:['Potter','#8c6b52'],weaver:['Weaver'],chandler:['Chandler','#8a7f66'],pieshop:['Cook','#b3a98f'],tailor:['Tailor'],cobbler:['Cobbler','#5b3f2b'],
  carpenter:['Carpenter','#6b5138'],cooper:['Cooper','#6b5138'],apothecary:['Apothecary'],barber:['Barber','#a79e8b'],jeweller:['Jeweller'],miller:['Miller','#b3a98f'],smith:['Smith','#5b3f2b'],stable:['Groom'],coach:['Groom'],tavern:['Innkeeper','#8f8571'],market:['Trader'],bank:['Banker'],guild:['Guild master']};
for(const k in KEEPS) JOB_NAME['k_'+k]=KEEPS[k][0];
const KEEP_FINE=new Set(['k_market','k_bank','k_guild','k_jeweller']), KPR={on:true,max:12,r:42,t:0,q:0,i:0,G:[],gone:new Map(),free:0};
const folkSeed=(c,i)=>(Math.imul(Math.round(c.x),73856093)^Math.imul(Math.round(c.z),19349663)^Math.imul(i+1,83492791))|0;
let WHO=null; const dice=()=>WHO?WHO():Math.random();   // (dice of their own: every shape three.js makes draws from Math.random for its name)
function folkAs(seed,make){ const q=WHO; WHO=mulberry(seed); try{ return make(); } finally{ WHO=q; } }
// each counter of a town: its key and trade, where its trader stands and faces, on what floor, where the customer stands
function ctrSpots(c){ const st=cityStations(c); if(c._kst===st) return c._ksp; const L=[], had=new Set();
  const add=(k,kind,o,ry,lx,lz,turn,y,cx,cz,h)=>{ if(had.has(k)) return; had.add(k); const p=rotL(o.x,o.z,ry,lx,lz); L.push({k,kind,x:p[0],z:p[1],face:ry+turn,y,cx,cz,h:h||null}); };
  for(const h of c.houses){
    if(h.kind==='house'&&h.shop&&KEEPS[h.shop]&&!tavOf(h)){ const p=rotL(h.x,h.z,h.ry,shopX(h),h.d/2+1.1); add(shopKey(h.x,h.z),h.shop,h,h.ry,shopX(h),h.d/2-0.72,0,h.y+FLOOR_TOP(),p[0],p[1],h); }
    else if(h.kind==='guild'){ const p=rotL(h.x,h.z,h.ry,0,-h.d/2+2.0); add('g'+shopKey(h.x,h.z),'guild',h,h.ry,0,-h.d/2+0.58,0,h.y+FLOOR_TOP(),p[0],p[1],h); } }
  c.stalls.forEach((s,i)=>{ if(s.work&&KEEPS[stallKind(s,i)]) add(shopKey(s.x,s.z),stallKind(s,i),s,s.ry,0,-0.36,0,s.hall?s.y:undefined,s.work.x,s.work.z); });
  // at the square's stands there is no room within: they stand at its side, the clearer of the two; the guild's clerk behind the table
  for(const s of townSpots(c)){ if(!KEEPS[s.kind]) continue; const at=rotL(s.x,s.z,s.face,0,SQFRONT[s.kind]||1.3), k=s.kind[0]+'q'+shopKey(s.x,s.z); if(s.kind==='guild'){ add(k,'guild',s,s.face,0,-0.68,0,undefined,at[0],at[1]); continue; }
    const X=s.kind==='bank'?1.72:1.6, z=s.kind==='bank'?0.5:0.2, sd=[1,-1].find(e=>{ const p=rotL(s.x,s.z,s.face,e*X,z); return !colsHit(p[0],p[1],0.3); })||1; add(k,s.kind,s,s.face,sd*X,z,-sd*0.85,undefined,at[0],at[1]); }
  c._kst=st; return c._ksp=L; }
// would you see them come or go?
function ctrSeen(x,z,r){ const e=camera.matrixWorld.elements, dx=x-e[12], dz=z-e[14], d=Math.hypot(dx,dz); return d<r&&(d<0.6||-(dx*e[8]+dz*e[10])/(d*(Math.hypot(e[8],e[10])||1))>0.5); }
function ctrMake(c,K){ let h=0; for(const q of K.k) h=Math.imul(h,31)+q.charCodeAt(0)|0; const m=folkAs(h,()=>makeCitizen(c,'k_'+K.kind,c.folkFac,K.x,K.z,K.h)); m.kp=K; m.ks={b:false,s:1,t:4+12*Math.random(),w:0}; m.face=m.faceS=K.face; if(K.y!==undefined) m.perch=K.y; m.y=mobY(m); c.folk.push(m); return m; }
// twice a second: who is wanted, who may go
function ctrTick(dt){
  KPR.t-=dt; if(KPR.t>0||!KPR.on||!player) return; KPR.t=0.4;
  const px=player.x, pz=player.z; if(KPR.px===undefined||Math.hypot(px-KPR.px,pz-KPR.pz)>25) KPR.free=simT+6; KPR.px=px; KPR.pz=pz;   // (set down somewhere else: everything there is new to you)
  const open=time-Math.floor(time)<0.5, free=simT<KPR.free; let n=0;
  for(const c of CITIES){ if(!c.spawned||c.inn||Math.hypot(px-c.x,pz-c.z)>c.R+70) continue;
    const W=open&&c.folkFac?ctrSpots(c).map(K=>[Math.hypot(K.x-px,K.z-pz)-(K.h?0:16),K]).filter(q=>q[0]<KPR.r).sort((a,b)=>a[0]-b[0]).slice(0,KPR.max+4).map(q=>q[1]):[], have=new Set();
    for(const m of c.folk){ if(!m.kp||m.dead) continue; if(W.some(K=>K.k===m.kp.k)||!free&&ctrSeen(m.x,m.z,28)) have.add(m.kp.k); else { m.dead=true; scene.remove(m.rig.g); } }
    for(const K of W.slice(0,KPR.max)){ if(n>1) break; if(have.has(K.k)||KPR.gone.get(K.k)>time||!free&&ctrSeen(K.x,K.z,K.h?13:25)) continue; if(!folkOk()) return; const t=performance.now(); ctrMake(c,K); appearMade(t); n++; } } }
const ctrClip=m=>m.kact&&simT<m.kact.t&&PEOPLE.clips[m.kact.c]?m.kact.c:null;
const ctrNear=m=>player.alive&&Math.hypot(player.x-m.kp.cx,player.z-m.kp.cz)<2.4&&Math.abs(player.y-m.y)<2.4;   // you stand at their counter
function ctrAI(m,dt){ const K=m.kp, S=m.ks, dx=K.x-m.x, dz=K.z-m.z, off=Math.hypot(dx,dz);
  if(off>0.12){ // (they ran from something: back to the counter)
    if(off>2.4&&m.stuck<4&&ctrSeen(m.x,m.z,30)){ moveMob(m,K.cx,K.cz,1.7,dt); return; }
    const s=ctrSeen(m.x,m.z,30)?Math.min(1,1.5*dt/off):1; m.x+=dx*s; m.z+=dz*s; m.face=Math.atan2(dx,dz); m.moving=true; m.stuck=0; return; }
  m.x=K.x; m.z=K.z; m.moving=false; m.path=null; if(K.y!==undefined) m.perch=K.y;
  const near=ctrNear(m), clip=ctrClip(m); S.w=near?S.w+dt:0; S.t-=dt;
  if(S.t<=0){ if(!S.b&&(near&&S.w<3||clip)) S.t=2; else { S.b=!S.b; S.t=S.b?2.4+2.4*Math.random():8+14*Math.random(); if(S.b){ S.s=Math.random()<0.5?1:-1; m.kact={c:'PickUp_Table',t:simT+S.t-0.4}; } } }
  m.face=S.b?K.face+2.7*S.s:near?K.face+clamp(angW23(Math.atan2(player.x-m.x,player.z-m.z)-K.face),-1,1):K.face+0.35*Math.sin(simT*0.23+m.roll*9);
  m.tact=S.b||clip?0:near?S.w<2.4?1:0:[0,0,2,0,1][Math.floor(simT/9+m.roll*7)%5]; }
// what you buy is reached over to you
function ctrServe(){ let b=null, bd=4; for(const c of CITIES) if(c.spawned) for(const m of c.folk) if(m.kp&&!m.dead){ const d=Math.hypot(m.x-player.x,m.z-player.z); if(d<bd){ bd=d; b=m; } }
  if(b){ const C=PEOPLE.clips.Interact; b.kact={c:'Interact',t:simT+(C?C.duration:1.2)}; b.ks.b=false; b.ks.t=Math.max(b.ks.t,7); } }
// ---- two who meet ----
// (whoever still has a bow to make to you today makes that first)
const greetDue=m=>{ if(m.greetD===Math.floor(time)||Math.hypot(m.x-player.x,m.z-player.z)>7) return false; const k=GRK[greetKind(m)]; return !!(k&&k.stop); };
const talkOk=m=>m.kind==='citizen'&&!m.dead&&!m.hidden&&!m.pose&&!m.tk&&!m.threat&&!m.greet&&m.job!=='guard'&&m.job!=='keeper'&&!(m.st27&&m.atWork)&&!(m.talkT>simT)&&!(m.kp&&(m.ks.b||ctrNear(m)))&&!greetDue(m);
function talkTick(dt){ KPR.q-=dt; if(KPR.q>0||!KPR.on||!player) return; KPR.q=0.2; if(KPR.G.length) KPR.G=KPR.G.filter(k=>(k.a.tk===k||k.b.tk===k)&&!k.a.dead&&!k.b.dead&&mobs.includes(k.a)&&mobs.includes(k.b)); const n=mobs.length; if(KPR.G.length>=5||!n||nightAmount()>0.45) return;
  let m=null; for(let i=0;i<60&&i<n;i++){ const q=mobs[KPR.i=(KPR.i+1)%n]; if(!q.kp&&Math.abs(q.x-player.x)<45&&Math.abs(q.z-player.z)<45&&talkOk(q)){ m=q; break; } } if(!m) return;
  let o=null, bd=3.2; for(const q of mobs){ if(q===m||Math.abs(q.x-m.x)>bd||Math.abs(q.z-m.z)>bd||q.city!==m.city||!talkOk(q)) continue; const d=Math.hypot(q.x-m.x,q.z-m.z); if(d<bd){ bd=d; o=q; } } if(!o) return;
  if(Math.random()>(o.kp?0.6:o.home&&o.home===m.home?0.75:0.4)){ m.talkT=simT+9; return; }
  if(!o.kp&&m.city.houses.some(h=>h.door&&(Math.hypot(h.door.x-m.x,h.door.z-m.z)<2.4||Math.hypot(h.door.x-o.x,h.door.z-o.z)<2.4))) return;
  const k={a:m,b:o,t0:simT,t1:simT+7+10*Math.random(),n:1+Math.floor(Math.random()*999)}; m.tk=o.tk=k; KPR.G.push(k); }
function talkAI(m,dt){ const k=m.tk, o=k.a===m?k.b:k.a, end=()=>{ m.tk=null; m.tact=0; m.stuck=0; m.talkT=simT+45+70*Math.random(); return false; };
  if(simT>k.t1||o.dead||o.hidden||o.tk!==k||m.threat||o.threat||m.pose||o.pose||m.greet&&!m.kp||m.kp&&ctrNear(m)) return end();   // (a customer goes before a chat)
  const dx=o.x-m.x, dz=o.z-m.z, d=Math.hypot(dx,dz);
  if(m.kp){ const K=m.kp; m.x=K.x; m.z=K.z; m.moving=false; m.face=K.face+clamp(angW23(Math.atan2(dx,dz)-K.face),-1,1); }
  else { const far=o.kp?Math.hypot(o.kp.cx-m.x,o.kp.cz-m.z)>0.5:d>1.3; if(far&&simT-k.t0<3){ if(o.kp) moveMob(m,o.kp.cx,o.kp.cz,1.3,dt); else moveMob(m,o.x,o.z,1.2,dt); m.tact=0; return true; } if(d>3.4) return end(); m.moving=false; m.face=Math.atan2(dx,dz); }
  // by turns of two seconds or so; the one listening stands easy or with folded arms
  const j=Math.floor((simT-k.t0)/2.2), a=((j*7+k.n)%5<1?j+1:j)%2===k.n%2; m.tact=a===(k.a===m)?1:(k.n>>1)&1?2:0; return true; }
