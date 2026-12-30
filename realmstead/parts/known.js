// ---- people who know you by face (edits209) ----
// (the owner, 27 December: "A vibrant and almost real sense of community"; docs/community.md, slice 6) Whoever you bought from, worked before,
// struck or robbed took you for a stranger a minute later, and everybody within six metres stared at you without end. Now each of a town's people
// keeps how they think of you, whatever your step in the world: a warmth, nothing (0) at first. What you do with them adds to it, each thing once a
// day (KN_ADD: how much, its bit), 2.5 a day at most; what they saw you do takes from it; the rest of their home gets half. Every day you play it
// moves a tenth of the way to three fifths of its best, so a friend never becomes a stranger again and a grudge heals. By it they turn a shoulder
// (below 0) or keep out of your way (below -2), glance at you and look away (under 1), hold your eyes (1), nod across the street (2.5), raise a hand
// and call (4), stop and come two steps toward you (6), and once a day walk a little way beside you (8). Your step sets the bow, as before: a rich
// stranger is bowed to and not waved at, a poor friend waved at and not bowed to. Kept with you, pth().fk[key] = [warmth, its best, the day it last
// grew, what for on that day, how much on that day]; townspeople are each page's own, so nothing of it is sent.
const KNW={q:[],ans:null,v:200,sp:0,px:NaN,pz:0,fx:0,fz:1,
  F:'Maud Alys Edith Joan Agnes Cecily Isolde Hilda Marion Beatrix Emma Avice Rohese Sybil Mabel Elspeth Linnet Wynn Tilda Greta Ada Merewen Oda Lettice Juliana Katrin Margery Rosamund Eleanor Hawise Thea Nell Bridget Aldith Golda Ingrid Freya Ysolt Petronel Idony Clarice Amice Dove Sunniva Ellyn Bertha Gisela Winifred'.split(' '),
  M:'Hob Wat Giles Osric Edmund Ralf Hugh Walter Piers Alden Cedric Godwin Harold Tobin Bram Leofric Ivo Martin Odo Perrin Roderick Simon Tam Ulric Wilkin Aldous Colin Drogo Everard Fulk Gareth Hamond Jory Kenric Lambert Miles Nicol Oswin Radulf Stephen Thurstan Wymond Barnaby Conrad Dunstan Eadric Gilbert Warin'.split(' ')};
const KN_ADD={trade:[0.5,1],work:[1,2],hi:[0.2,16]}, KN_MET=32, KN_WALKED=64, KN_HI=1.15;
Object.assign(GRK,{hail:{T:1.9,s:0,n:0.12,arm:1},meet:{T:2.8,s:0,n:0.12,arm:1,stop:1},shun:{T:5,s:0,n:0,stop:1}});
const knR=v=>Math.round(v*1000)/1000;
// who they are, the same on every visit: a trader by the counter, a tavern's keeper by the town, a townsperson by their own dice (the watch, those at drill and travellers: nobody you come to know)
function knKey(m){ if(m.kk!==undefined) return m.kk; if(m.kind!=='citizen'||m.job==='guard'||m.st27||m.nw) return null; if(m.kp) return m.kk='k'+m.kp.k;
  if(m.job==='keeper') return m.kk='t'+Math.round(m.city.x)+','+Math.round(m.city.z); const q=m.nm; return q&&q.i<600?m.kk=knFolk(q):null; }
const knFolk=q=>'n'+(q.s>>>0).toString(36), knOf=k=>{ const F=k&&pth().fk, f=F&&F[k]; return Array.isArray(f)?f:null; }, knWarm=m=>{ const f=knOf(knKey(m)); return f?f[0]:0; };
// the others of their home, as the town is now (it grows, and some move)
function knKin(m){ const c=m.city, me=knKey(m); if(!me||!c||c.inn) return []; const N=dayNames(c).L, q=m.nm&&N.find(o=>o.s===m.nm.s)||m.nm, h=m.kp?m.kp.h:q&&q.home; if(!h) return []; const at=o=>o&&(o===h||o.x===h.x&&o.z===h.z), L=N.filter(o=>at(o.home)).map(knFolk); for(const K of ctrSpots(c)) if(at(K.h)) L.push('k'+K.k); return L.filter(k=>k!==me); }
// a new day you play. There is room for three hundred: the faintest and oldest are forgotten first, never one who was once a friend
function knDay(){ const F=pth().fk; if(!F) return; for(const k in F){ const f=F[k]; f[0]=knR(f[0]+(0.6*f[1]-f[0])*0.1); if(Math.abs(f[0])<0.02&&f[1]<0.3) delete F[k]; } knRoom(F,300); }
function knRoom(F,n){ const K=Object.keys(F); if(K.length>n) K.filter(k=>F[k][1]<5).sort((a,b)=>Math.abs(F[a][0])-Math.abs(F[b][0])||F[a][2]-F[b][2]).slice(0,K.length-n).forEach(k=>{ delete F[k]; }); }
function knToday(){ const p=pth(), d=Math.floor(time); if(p.fkd!==d){ if(p.fkd!==undefined) knDay(); p.fkd=d; } return d; }
function knRec(k){ const p=pth(), d=knToday(), F=p.fk||(p.fk={}); let f=F[k]; if(!Array.isArray(f)){ knRoom(F,299); f=F[k]=[0,0,0,0,0]; } if(f[2]!==d){ f[2]=d; f[3]=f[4]=0; } return f; }
function knPut(k,a,bit){ if(!skills) return 0; const f=knRec(k); if(bit){ if(f[3]&bit) return 0; f[3]|=bit; } if(a>0){ a=Math.min(a,2.5-f[4],10-f[0]); if(a<=0) return 0; f[4]=knR(f[4]+a); } f[0]=knR(Math.max(-6,f[0]+a)); f[1]=Math.max(f[1],f[0]); return a; }
function knGive(m,a,bit){ const k=knKey(m), g=k?knPut(k,a,bit):0; if(g) for(const q of knKin(m)) knPut(q,g/2); }
// what you did with them: 'trade' at their counter, 'work' for pay they saw you finish, 'hi' a hand raised to them (up to a warmth of one)
function knAdd(m,what){ const [a,bit]=KN_ADD[what], k=knKey(m); if(!k) return; if(what==='hi') knPut(k,Math.max(0,Math.min(a,1-knWarm(m))),bit); else knGive(m,a,bit); }
function knTrade(m){ m=m||mobs.find(o=>o.job==='keeper'&&!o.dead&&Math.hypot(o.x-player.x,o.z-player.z)<5); if(m) knAdd(m,'trade'); }
function knSaw(){ const d=m=>Math.hypot(m.x-player.x,m.z-player.z); watchers().filter(knKey).sort((a,b)=>d(a)-d(b)).slice(0,3).forEach(m=>knAdd(m,'work')); }
function knDead(m){ if(knKey(m)&&skills) for(const k of knKin(m)){ const f=knRec(k); f[0]=Math.min(f[0],-3); } }
// what they are called, from the key's own dice; you read it once they have known you (and go on knowing it)
function knName(m){ const k=knKey(m); if(!k) return ''; let h=7; for(const q of k) h=Math.imul(h,31)+q.charCodeAt(0)|0; const L=(m.rig.pl||pplAdopt(m)).key==='peasant_f'?KNW.F:KNW.M; return L[Math.floor(mulberry(h^0x4E41)()*L.length)]; }
const knLabel=m=>{ const f=knOf(knKey(m)); return f&&f[1]>=1?knName(m)+' · '+JOB_NAME[m.job]:''; };

// ---- eyes ----
// Do they look at you now? Once as you come near, for as long as they care to; who knows you, a guard, a ruler and your own people again after a while.
// Whoever serves you, greets you or keeps a tavern's bar before you keeps their eyes on you.
function knEye(m,d){ if(m.greet) return m.greet.k!=='shun'; if(m.kp?ctrNear(m):m.job==='keeper'&&d<4) return true; const w=knWarm(m); if(w<0) return false;
  const watch=m.kind==='soldier'||m.kind==='king'||m.job==='guard', own=m.kind==='villager'&&m.fac===player.fac&&ownsRealm(), knows=w>=1||own; let e=m.eye;
  if(!e||simT-e.l>4) e=m.eye={s:simT+0.05+0.35*m.roll%0.35,l:simT}; e.l=simT; const t=simT-e.s; if(t<0) return false;
  return watch?t%8<2.4:knows?t%(9+4*m.roll)<Math.min(2.4,1.2+0.25*Math.max(0,w-1)):t%40<0.4; }

// (which of those about you wear a full figure: they stand as much nearer than they are)
const knPull=(m,d)=>{ if(m.greet||m.wb) return 9; if(d>15) return 0; const w=knWarm(m); return w>=4||w<0?5:0; };

// ---- what they do ----
const knDo=(m,k)=>{ m.greet={k,t:0,T:GRK[k].T}; GREET.L.push(m); if(GRK[k].arm){ m.greet.a=knHand(m); knCall(m); } };
// the hand that is free: the right one, else the left, else none
function knHand(m){ const L=(m.rig.look&&m.rig.look.parts)||[], has=b=>L.some(p=>p.bone===b); return !m.toolMesh&&!has('handR')?'r':!has('handL')?'l':''; }
// a call of two notes, each in their own voice
function knCall(m){ let h=3; for(const q of knKey(m)||'') h=Math.imul(h,33)+q.charCodeAt(0)|0; const r=mulberry(h)(), f=(m.rig.pl||pplAdopt(m)).key==='peasant_f'; KNW.v=(m.job==='child'?290:f?205:122)*(0.92+0.3*r); sfxAt('hail',m.x,m.z,0.9); }
// each frame before the greetings: how fast you walk and which way, the answer to a hand you raised
function knTick(dt){ const P=player, K=KNW; if(dt>0){ const dx=P.x-K.px, dz=P.z-K.pz, d=Math.hypot(dx,dz), v=d/dt; if(v<30){ K.sp+=(v-K.sp)*Math.min(1,dt*5); if(d>0.004){ const e=Math.min(1,dt*4); K.fx+=(dx/d-K.fx)*e; K.fz+=(dz/d-K.fz)*e; } } K.px=P.x; K.pz=P.z; }
  if(P.hi>0) P.hi-=dt; if(K.ans&&simT>=K.ans[1]){ const m=K.ans[0]; K.ans=null; if(!m.dead&&!m.greet&&!m.enemy&&!m.threat&&!m.hidden){ const w=knWarm(m); knDo(m,w<0?'shun':w>=4&&knHand(m)?'hail':'nod'); const k=knKey(m); if(k&&skills) knRec(k)[3]|=KN_MET; } } }
// (a few times a second) the warmest of those who see you greets you, one after another and five in a minute at most; who holds something against you turns away
function knNext(day){ const F=pth().fk, P=player; if(!F) return false; let b=null, bw=0; KNW.q=KNW.q.filter(t=>simT-t<60);
  for(const m of mobs){ if(!m.ppl||m.greet||m.wb||m.dead) continue; const f=knOf(knKey(m)); if(!f) continue; const w=f[0]; if(w>=0&&w<2.5) continue; const d=Math.hypot(m.x-P.x,m.z-P.z), did=f[2]===day?f[3]:0;
    if(d>(w<0?8:w<4?7:12)||m.working||m.pose||m.enemy||m.threat||m.armed||m.swing>0||m.hurt>0||m.role==='army'||hostileToPlayer(m.fac,m)||!sees23(m)) continue;
    if(w<0){ if(!((m.shT||0)>simT)&&!(m.kp&&ctrNear(m))&&!(m.path&&w>=-2)){ m.shT=simT+40; knDo(m,'shun'); } continue; }
    if(w>=8&&did&KN_MET&&!(did&KN_WALKED)&&d<6.5&&KNW.sp>0.7&&!m.kp&&!m.tk&&m.job!=='child'&&!P.riding&&!P.inHouse&&cityOf(P.x,P.z,0)===m.city){ knRec(knKey(m))[3]|=KN_WALKED; m.path=null; m.wb={t:12,s:0}; continue; }
    if(did&KN_MET||KNW.q.length>=5||w<=bw) continue; bw=w; b=m; }
  if(!b) return false; knRec(knKey(b))[3]|=KN_MET; KNW.q.push(simT); GREET.t=1.1; knDo(b,bw>=6&&!b.kp&&!b.tk&&b.job!=='child'?'meet':bw>=4&&knHand(b)?'hail':'nod'); return true; }
// stopped, turned to you, two steps your way
function knMeet(m,dt){ const g=m.greet, P=player, d=Math.hypot(P.x-m.x,P.z-m.z); m.face=Math.atan2(P.x-m.x,P.z-m.z); m.moving=false; m.speedNow=0;
  if(g.t>0.35&&(g.go||0)<1.4&&d>2&&!(m.stuck>0.5)){ const x=m.x, z=m.z; moveMob(m,P.x,P.z,1.25,dt); g.go=(g.go||0)+Math.hypot(m.x-x,m.z-z); }
  if(g.t>1.5&&KNW.sp>0.7&&knWarm(m)>=8) g.T=Math.min(g.T,g.t+0.4); return true; }
// a shoulder turned to you for as long as you stand near (half a minute at most); who has it worse against you keeps their distance first
function knShun(m,dt){ const g=m.greet, P=player, dx=m.x-P.x, dz=m.z-P.z, d=Math.hypot(dx,dz), a=Math.atan2(dx,dz); if(d>10||m.kp&&ctrNear(m)){ m.greet=null; return false; } if(d<8.5&&g.t<30) g.T=Math.max(g.T,g.t+0.6);
  if(!g.s) g.s=Math.sin((m.face||0)-a)<0?-1:1; if(knWarm(m)<-2&&!m.kp&&d<8&&g.t<7&&!(m.stuck>0.8)){ moveMob(m,m.x+Math.sin(a)*4,m.z+Math.cos(a)*4,1.9,dt); return true; }
  m.moving=false; m.speedNow=0; m.face=a+0.85*g.s; return true; }
// beside you, on the side that has room, for a dozen seconds; then back to their day
function knWalk(m,dt){ const W=m.wb, P=player, K=KNW, d=Math.hypot(P.x-m.x,P.z-m.z); W.t-=dt;
  if(W.t<=0||!P.alive||d>11||m.enemy||m.threat||m.hurt>0||m.hidden||P.riding||P.inHouse||P.swimming||Math.abs(P.y-m.y)>2.5||hostileToPlayer(m.fac,m)||cityOf(P.x,P.z,0)!==m.city){ m.wb=null; m.path=null; m.waitT=0; m.dk=undefined; m.moving=false; return false; }
  const l=Math.hypot(K.fx,K.fz)||1, fx=K.fx/l, fz=K.fz/l, at=s=>[P.x-fz*1.15*s+fx*0.35,P.z+fx*1.15*s+fz*0.35]; if(!W.s) W.s=(m.x-P.x)*-fz+(m.z-P.z)*fx>=0?1:-1;
  let p=at(W.s); if(colsHit(p[0],p[1],0.35)){ const q=at(-W.s); if(!colsHit(q[0],q[1],0.35)){ p=q; W.s=-W.s; } else p=[P.x-fx*1.2,P.z-fz*1.2]; }
  const e=Math.hypot(p[0]-m.x,p[1]-m.z); if(e<0.5&&K.sp<0.6){ m.moving=false; m.speedNow=0; m.face=Math.atan2(P.x-m.x,P.z-m.z); return true; } moveMob(m,p[0],p[1],clamp(K.sp+(e-0.25)*1.5,0.8,5.6),dt); return true; }

// ---- a raised hand ----
// The upper arm out to the side and forward, the forearm upright on it (an arm held out straight reads as a salute), its hand open to whom it greets, once or
// twice to and fro. Turned from wherever the figure's own motion has the arm, so it goes up from a walk as from standing. x: to their left, z: ahead.
const _knV=[0,1,2].map(()=>new THREE.Vector3()), _knA=new THREE.Quaternion(), _knB=new THREE.Quaternion(), _knC=new THREE.Quaternion();
function knArm(M,turn,s,e,t){ if(!s||e<0.002) return; const b=n=>M.bones[M.B.idx[n+s]], sx=s==='r'?-1:1, c=Math.cos(turn), n=Math.sin(turn);
  const to=(P,C,x,y,z)=>{ const a=P.getWorldPosition(_knV[0]), d=C.getWorldPosition(_knV[1]).sub(a).normalize(), w=_knV[2].set(x*c+z*n,y,z*c-x*n).normalize(); _knA.setFromUnitVectors(d,w); _knB.identity().slerp(_knA,e); P.parent.getWorldQuaternion(_knC); P.quaternion.premultiply(_knA.copy(_knC).invert().multiply(_knB).multiply(_knC)); };
  to(b('upperarm_'),b('lowerarm_'),0.62*sx,-0.1,0.55); to(b('lowerarm_'),b('hand_'),sx*(0.08+0.17*Math.sin(t*8.5)),0.98,0.12);
  // the fingers out of their curl nearly to the figure's own straight ones (closed, it is a fist shaken at you)
  const F=knFing(M.B,s); if(!M.fq) M.fq=F.map(()=>new THREE.Quaternion()); M.fs=s; F.forEach((f,i)=>{ const q=M.bones[f[0]].quaternion; M.fq[i].copy(q); q.slerp(f[1],e*0.9); }); }
function knFing(B,s){ const K=B.fing||(B.fing={}); return K[s]||(K[s]=B.names.map((n,i)=>i).filter(i=>/^(index|middle|ring|pinky|thumb)/.test(B.names[i])&&B.names[i].endsWith('_'+s)).map(i=>[i,new THREE.Quaternion(...B.rest[i].slice(3,7)).normalize()])); }
// (out of your own eyes: the left hand up beside the view, open; as HAND_OPEN in hands.js)
const HAND_HI=[[0.26,0.21,-0.05,0.50, -1,0.08,0.12, 0.05,-0.98,-0.18],[0.48,0.185,-0.045,0.50, -1,-0.06,0.12, -0.09,-0.98,-0.18],[0.70,0.215,-0.05,0.50, -1,0.1,0.12, 0.08,-0.98,-0.18],[0.80,0.20,-0.05,0.50, -1,0.04,0.12, 0.02,-0.98,-0.18],[1.12]];
const knUp=(t,T)=>Math.min(smooth(0.05,0.36,t),1-smooth(T-0.45,T-0.02,t));
// the bones as the figure's motion left them, put back before its next step
function knKeep(M){ if(!M.bq) M.bq=GR_BONE.map(()=>new THREE.Quaternion()); GR_BONE.forEach((n,i)=>M.bq[i].copy(M.bones[M.B.idx[n]].quaternion)); M.bent=1; }
// your own figure, seen from behind you (out of your own eyes: HANDS)
function knMine(R){ const P=player, M=R&&R.model; if(!M||!(P.hi>0)||!M.B.idx) return; knKeep(M); const t=KN_HI-P.hi; knArm(M,R.g.rotation.y,'l',knUp(t,KN_HI),t); }

// ---- you greet first ----
// E on one of them within six metres, while you stand still and nothing nearer wants it: once a day with each
function knHi(m){ player.hi=KN_HI; player.face=Math.atan2(m.x-player.x,m.z-player.z); knAdd(m,'hi'); KNW.ans=[m,simT+0.4]; GREET.t=Math.max(GREET.t,1.2); }
function knActs(acts){ const P=player; if(AIM.near||P.riding||P.sit||P.swimming||P.climbing||P.build||KNW.sp>1.3||!(P.hi<=0||P.hi===undefined)) return;
  const m=aimOne(mobs.filter(m=>m.kind==='citizen'&&!m.dead&&!m.hidden&&!m.wb&&m.pose!=='sleep'&&Math.abs(m.x-P.x)<6&&Math.abs(m.z-P.z)<6&&Math.abs(m.y-P.y)<2.2&&knKey(m)),6); if(!m||hostileToPlayer(m.fac,m)||m.enemy||m.threat) return;
  const f=knOf(knKey(m)); if(f&&f[2]===Math.floor(time)&&f[3]&KN_ADD.hi[1]) return; acts.push({of:m,key:'E',label:'Greet',say:'Greet',ok:true,run:()=>knHi(m)}); }

