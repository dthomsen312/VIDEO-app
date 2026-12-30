// ================= one town, one day (edits202) =================
// (the owner, 27 December: "A vibrant and almost real sense of community"; docs/community.md, slice 4) A town's people went from errand to
// errand by dice at every hour, were gone the moment it grew dark, and nobody ever sat down out of doors. Now the day has a shape a whole town
// shares, and it goes by the clock, not by the light:
// - three strokes of the bell: to the fields, the forge, the stalls, with pails to the well and bread to the doors;
// - one stroke at noon: they come together at the nearest bench, stall or well, sit, eat and talk;
// - in the afternoon work again, and the children run after each other round the well;
// - two strokes: work ends, the stalls close one after another, a turn through the street, then home, each at an hour of their own; those who
//   live near the tavern go there, each to the seat that is theirs;
// - after dark one in four who are still out carries a lantern; by ten everyone sleeps but the watch, who walks the streets with a light.
// Who someone is and what their day brings comes from their town and their place in its list (`dayNames`, `dayGoal`): friends see the same.
const DAYP={noon:0.25,aft:0.335,eve:0.44,bed:0.68}, DAYT={at:-1,s:0,t:0,L:[],was:undefined,free:0,ways:[],O:[]}, DAYW={farmer:0.66,woodcutter:0.62,smith:0.85,priest:0.6,noble:0.5};
const dayMorn=()=>Math.max(0.02,(RISE[SB.s]-6)/24), dayDark=()=>nightAmount()>0.6, dayPart=k=>k-10*Math.floor(k/10);
// someone of a town: their trade and home, how long after the bell they set out (always the same), when they go home of an evening, how fast
// they walk, whether they take a lantern, their seat at the tavern
function dayName(c,i,job,home){ const s=folkSeed(c,i), D=mulberry(s^0x5DA1), ch=job==='child', a=D(), b=D(), e=D(), v=D(), l=D();
  return {i,s,job,home,ch,roll:a,late:(ch?0.005:0.02)*b,own:0.47+0.09*e,sp:ch?3.05:1.55+0.35*v,lan:l<0.36,reg:-1}; }
// (when they must leave the tavern to be in by ten)
// (the way itself is looked for later, one a frame: `dayWays`; till then as the crow flies and half as much again)
const dayWay=(q,W)=>{ q.own=clamp(0.668-1.08*W/(q.sp*DAY_SEC),0.5,0.66); };
function dayOwn(c,h,q){ dayWay(q,1.5*Math.hypot(h.door.x-q.home.door.x,h.door.z-q.home.door.z)); DAYT.ways.push([c,h,q]); }
function dayWays(){ if(!DAYT.ways.length||DAYT.at===simT) return; const [c,h,q]=DAYT.ways.shift(); if(!q.home) return; let W=0, a=h.door; const H=q.home.door; DAYT.at=simT; DAYT.s++; for(const p of cityRoute(c,a.x,a.z,H.x,H.z)){ W+=Math.hypot(p.x-a.x,p.z-a.z); a=p; } dayWay(q,W); }
function dayNames(c){ const H=c.houses, was=c._dn; if(was&&was.H===H&&was.n===H.length) return was;
  const homes=H.filter(h=>h.kind==='house'), J=folkJobs(c), L=[], w=c.well, X=homes.map(h=>Math.round(h.x*8)|0), Z=homes.map(h=>Math.imul(Math.round(h.z*8),0x85EBCA6B)), W=homes.map(h=>w?Math.hypot(h.door.x-w.x,h.door.z-w.z)/30:0), n0=new Uint8Array(homes.length);
  // (each lives where their own dice like it best, one to a home as far as homes go: when the town grows nearly everyone stays where they were;
  // children by the well where they play, and never more of them than can)
  for(let i=0;i<c.K.folk&&homes.length;i++){ const s=folkSeed(c,i), job=J[i%J.length]==='child'&&i>=c.K.folk?'townsfolk':J[i%J.length], kid=w&&job==='child'; let b=0, bs=-9e9;
    for(let j=0;j<X.length;j++){ let v=Math.imul(s^X[j],0x9E3779B1)^Z[j]; v=Math.imul(v^v>>>15,0x2C1B3C6D); v=((v^v>>>13)>>>0)/4294967296-20*n0[j]; if(kid) v-=W[j]; if(v>bs){ bs=v; b=j; } }
    n0[b]++; L.push(dayName(c,i,job,homes[b])); }
  // a third of the grown-ups spend the evening at the tavern, those who live nearest; they leave it in time to be home by ten
  const h=tavernOf(c); if(h){ const far=o=>Math.hypot(o.home.door.x-h.door.x,o.home.door.z-h.door.z), D=mulberry(folkSeed(c,771)), n=tavOf(h)?tavPlan(h).seats.length:6, S=[]; for(let i=0;i<n;i++) S.splice(Math.floor(D()*(S.length+1)),0,i);
    const G=L.filter(o=>!o.ch).sort((a,b)=>far(a)+40*a.roll-far(b)-40*b.roll); const T=new Set(); G.slice(0,Math.min(n-2,Math.round(G.length*0.36))).sort((a,b)=>a.i-b.i).forEach(o=>{ let k=o.i%n; while(T.has(k)) k=(k+1)%n; T.add(k); o.reg=S[k]; dayOwn(c,h,o); }); }
  return c._dn={H,n:H.length,L}; }
// where in their day someone is at time t: ten for each day, and 0 asleep, 1 the morning, 2 noon, 3 the afternoon, 4 the evening out, 5 at home (a
// night belongs to the day it began on)
function dayKey(q,t){ const d=Math.floor(t), f=t-d, u=f-q.late; return f>=DAYP.bed?d*10:u<dayMorn()?d*10-10:u<DAYP.noon?d*10+1:u<(q.ch?0.3:DAYP.aft)?d*10+2:u<DAYP.eve?d*10+3:q.ch||f>=q.own?d*10+5:d*10+4; }
// (places are picked by dice; while it is somebody's day, by theirs)
const dayWith=(D,f)=>{ const R=Math.random; Math.random=D; try{ return f(); } finally{ Math.random=R; } };
// somebody who stops in a street stands at its side, out of the way, and looks at it
function dayAside(c,p,D){ const a0=D()*6.283; for(let i=0;i<8;i++){ const a=a0+i*0.7854, s=Math.sin(a), k=Math.cos(a), x=p.x+s*1.9, z=p.z+k*1.9; if(colsHit(x,z,0.42)||colsHit(p.x+s,p.z+k,0.35)||c.houses.some(h=>h.door&&Math.abs(h.door.x-x)<1.3&&Math.abs(h.door.z-z)<1.3)) continue; return {x,z,face:a+3.1416+(D()-0.5)}; } return p; }
// ---- where people come together: benches, before the stalls, round the well, beside the tavern's door ----
function dayMeet(c){ const st=cityStations(c); if(c._dmk===st) return c._dm; squareHold(c); const L=[], S=[], w=c.well, ok=(x,z)=>!colsHit(x,z,0.34), add=(x,z,face,k,o)=>{ const q=Object.assign({x,z,face,k,by:null,w:!!w&&Math.hypot(x-w.x,z-w.z)<8},o); L.push(q); return q; };
  for(const o of c.outsk||[]) if(o.t==='bench'||o.t==='dbench') for(const e of o.t==='bench'?[-0.44,0.44]:[0]) for(const f of o.t==='bench'?[o.ry+Math.PI,o.ry]:[o.ry]){ const b=rotL(o.x,o.z,o.ry,e,0), x=b[0]+Math.sin(f)*0.64, z=b[1]+Math.cos(f)*0.64; if(!ok(x,z)) continue;
    // (feet on the ground before it, which may lie higher than the bench's middle; a bench dug in too deep is left alone)
    const g=groundAt(o.x,o.z), g1=Math.max(...[0.2,0.5,0.64].map(v=>groundAt(b[0]+Math.sin(f)*v,b[1]+Math.cos(f)*v))); if(g1-g>0.14) continue; add(x,z,f,'bench',{sit:true,bx:b[0],bz:b[1],gy:Math.max(g,g1),top:g+(o.t==='bench'?0.46:0.475)}); break; }
  for(const s of c.stalls) if(s.work) for(const e of [-0.62,0.62]){ const p=rotL(s.work.x,s.work.z,s.ry,e,0.12); if(ok(p[0],p[1])) S.push(s.hall?{x:p[0],z:p[1],face:s.work.face,k:'stall',by:null}:add(p[0],p[1],s.work.face,'stall')); }
  if(w) for(let i=0;i<8;i++) for(const r of [2.1,2.5]){ const a=i*0.7854+0.3, x=w.x+Math.sin(a)*r, z=w.z+Math.cos(a)*r; if(ok(x,z)){ add(x,z,a+3.1416,'well'); break; } }
  const h=tavernOf(c); if(h){ const D=houseDoor(h); for(const e of [-1,1]) for(const [u,v] of [[1.75,0.8],[2.75,1.25]]){ const p=rotL(h.x,h.z,h.ry,D.dx+e*u,h.d/2+v); if(ok(p[0],p[1])) add(p[0],p[1],h.ry-e*(u<2?1.2:-0.9),'door'); } }
  c._dmk=st; return c._dm={L,S}; }
const dayFree=(q,m)=>!q.by||q.by===m||q.by.dead||q.by.at!==q;
// the free place there that suits someone: at noon one near where they are, else one in their own quarter; beside somebody rather than
// alone, four in ten rather on a bench; never more than fourteen round the well
function dayRest(m,p,g){ const q=m.nm, L=dayMeet(m.city).L, H=p===2||!q.home?m:q.home.door, R=g==='well'?1e9:p===2?60:p===4?55:80, dark=dayDark(), old=q.roll<0.4, T=L.filter(o=>!dayFree(o,m)), n=T.filter(o=>o.w).length; let b=null, bd=1e9;
  for(let i=0;i<L.length;i++){ const o=L[i]; if(g==='well'&&o.k!=='well'||!dayFree(o,m)||o.w&&n>=14&&g!=='well'||o.sit&&(dark||q.ch)) continue; const d=Math.hypot(o.x-H.x,o.z-H.z); if(d>R) continue; const by=T.some(a=>!a.sit===!o.sit&&Math.abs(a.x-o.x)<2.1&&Math.abs(a.z-o.z)<2.1), s=d-(by?old&&!o.sit?8:p===2?34:16:0)-(o.sit?old?26:4:0)+(p===2?8:30)*gFr(q.roll*61+i*0.7321+(m.dn||0)*0.31); if(s<bd){ bd=s; b=o; } } return b; }
// ---- what someone's day brings, the n-th thing in this part of it: g what they are about, p where ----
function dayGoal(c,q,k,n){ const p=dayPart(k), D=mulberry(q.s^Math.imul(k+77,0x9E3779B1)^Math.imul((n||0)+1,0x85EBCA6B)), H=q.home?q.home.door:c.anchor, home={g:'home',p:{x:H.x,z:H.z}}; if(!p||p===5) return home;
  return dayWith(D,()=>{ const r=D(), wet=weather.amt>0.5&&weather.kind!=='clear'&&D()<0.7;
    // (of a few places the first within reach of home, or the nearest: nobody crosses a whole capital for a look)
    const near=(R,f)=>{ let b=null, bd=1e9; for(let i=0;i<6&&bd>R;i++){ const a=f(); if(!a) break; if(a.sk) return a; const d=Math.hypot(a.x-H.x,a.z-H.z); if(d<bd){ bd=d; b=a; } } return b; };
    const stroll=()=>{ const a=near(p===4?55:80,()=>strollPoint(c)); return a?{g:'stroll',p:a.face===undefined&&!a.sk?dayAside(c,a,D):a}:home; };
    const market=()=>{ const own=shopStroll(c); if(own) return {g:'market',p:own}; const S=dayMeet(c), T=S.S.length&&D()<0.5?S.S:S.L.filter(o=>o.k==='stall'), a=T.length?near(110,()=>T[Math.floor(D()*T.length)]):null; return a?{g:'market',p:a}:stroll(); };
    const work=()=>{ const a=workPoint({city:c,job:q.job,roll:q.roll,fac:c.folkFac}); return a?{g:'work',p:a}:stroll(); }, bring=()=>{ const h=c.houses.filter(h=>h.kind==='house'), a=near(70,()=>h[Math.floor(D()*h.length)].door); return a?{g:'bring',p:{x:a.x,z:a.z}}:stroll(); };
    if(q.st) return p===4?r<0.5?{g:'rest'}:home:{g:'work',p:q.st};
    if(p===4) return q.reg>=0?{g:'tavern',p:tavernOf(c).door}:wet?home:r<0.5?{g:'rest'}:r<0.85?stroll():home;
    if(p===2){ if(q.ch) return r<0.6?home:{g:'rest'}; if(wet||r>0.86) return home; const own=r<0.6?shopStroll(c):null; return own?{g:'market',p:own}:r<0.58?{g:'rest'}:r<0.74?market():{g:'stay'}; }
    if(q.ch) return wet||r<0.35&&p===1?home:p===3&&c.well&&dayRing(c).n>3?{g:'play',p:c.well}:stroll();
    if(q.job==='water') return r<0.45&&c.well?{g:'well'}:r<0.85?bring():work();
    if(q.job==='baker'&&r<0.5) return bring();
    const W=DAYW[q.job]||0; if(r<W) return work(); const u=(r-W)/(1-W); if(wet) return home; return u<0.36?market():u<0.64?stroll():u<0.86?{g:'rest'}:home; }); }
// ---- up, off, and there ----
function dayUp(m){ if(m.pose) unpose(m); else if(m.hidden&&m.home){ doorHome(m.home); m.x=m.home.door.x; m.z=m.home.door.z; } m.hidden=false; m.rig.g.visible=true; }
// off to what comes next. One way is looked for a frame: whoever comes after waits for the next (false: not yet)
function dayGo(m,k){ const c=m.city, q=m.nm, p=dayPart(k); if(DAYT.at===simT&&m.askS!==DAYT.s){ m.askS=DAYT.s; return false; }
  m.dn=m.dk===k?(m.dn||0)+1:0; m.dk=k; let o, pl=null; for(let t=0;t<4;t++){ o=dayGoal(c,q,k,m.dn+t*13); if(o.g==='rest'||o.g==='well') pl=dayRest(m,p,o.g); else if(o.g==='market') pl=dayFree(o.p,m)?o.p:null; else break; if(pl) break; o=null; }
  if(!o||o.g==='stay'||pl&&pl===m.at&&!m.path||o.g==='tavern'&&m.goal==='tavern'&&m.pose||o.g==='play'&&m.goal==='play'&&!m.path){ if(!m.path&&!(m.waitT>0)) m.waitT=rand(15,30); return true; }
  if(o.g==='home'&&m.goal==='home'&&(m.hidden||m.pose&&m.poseH===m.home)){ dayHome(m,!p); return true; }
  dayUp(m); if(m.at&&m.at.by===m) m.at.by=null; m.at=pl; if(pl) pl.by=m; m.goal=o.g; const T=m.tgt=pl||o.p; m.atWork=false; m.tact=0; m.gm=null; lanSet(m,q.lan&&!q.ch&&dayDark());
  if(Math.hypot(T.x-m.x,T.z-m.z)<0.9){ dayThere(m); return true; }
  DAYT.at=simT; DAYT.s++; m.path=cityRoute(c,m.x,m.z,T.x,T.z); m.pi=0; m.stuck=0; m.waitT=0; return true; }
// at home: by night in bed, else one at the table; the others are somewhere in the house
function dayHome(m,bed){ const p=bed?'sleep':'sit'; m.waitT=rand(30,70); m.moving=false; m.path=null; lanSet(m,false); if(m.pose===p&&m.poseH===m.home) return;
  if(m.pose){ if(m.pose==='sleep') FURN.dirty=true; m.pose=null; delete m.lift; m.poseH=null; m.seat=undefined; } else if(!m.hidden&&m.home) doorHome(m.home);
  m.hidden=false; const in1=poseAt(m,p); m.hidden=bed||!in1; if(!in1) m.rig.g.visible=false; }
// down on a bench: from where they stand to its edge in a third of a second
function daySit(m,o){ const s=sitAt(o.bx,o.bz,o.top,o.gy,o.face,1); if(seatTaken(o.bx,o.bz,s.y,m)){ m.at=null; o.by=null; m.waitT=0.5; return; } m.sitF=[m.x,m.z,s.x,s.z,0]; m.pose='sit'; m.poseB=o; m.poseH=null; m.lift=s.y; m.face=s.face; }
function dayThere(m){ const g=m.goal, T=m.tgt, q=m.nm; m.path=null; m.moving=false; m.stuck=0; if(T.face!==undefined) m.face=T.face; m.f0=m.f1=m.face;
  if(g==='home') dayHome(m,!dayPart(dayKey(q,time)));
  else if(g==='tavern'){ const a=tavernSeat(m); if(a) lanSet(m,false); m.waitT=a?60:rand(4,8); }
  else if(g==='work'){ m.atWork=true; m.waitT=rand(40,80); }
  else if(g==='rest'){ m.waitT=rand(25,55); if(T.sit) daySit(m,T); }
  else m.waitT=T.sk?rand(8,20):g==='market'?rand(10,22):g==='bring'?rand(4,8):g==='well'?rand(8,16):q.ch?rand(2,6):rand(6,14); }
// someone who is made now is where their day has them by now
function dayPlace(m){ const c=m.city, q=m.nm, k=dayKey(q,time), p=dayPart(k), H=q.home?q.home.door:c.anchor; m.dk=k; m.dn=Math.floor(q.roll*3); m.x=H.x; m.z=H.z; let o=null, pl=null;
  for(let t=0;t<5;t++){ o=dayGoal(c,q,k,m.dn+t*13); if(o.g==='rest'||o.g==='well') pl=dayRest(m,p===2?1:p,o.g); else if(o.g==='market') pl=dayFree(o.p,m)?o.p:null; else if(o.g!=='stay') break; if(pl) break; o=null; }
  if(!o) o={g:'home',p:{x:H.x,z:H.z}}; m.at=pl; if(pl) pl.by=m; m.goal=o.g; const T=m.tgt=pl||o.p; m.x=T.x; m.z=T.z;
  if(o.g==='play'){ const R=dayRing(c).L.filter(a=>a.p&&a.on), a=R[(q.i*5)%R.length].p; m.x=a.x; m.z=a.z; } m.y=groundAt(m.x,m.z); dayThere(m); if(m.waitT>1&&m.waitT<200) m.waitT*=0.15+0.85*Math.random(); m.faceS=m.face; if(!m.hidden&&!m.pose) lanSet(m,q.lan&&!q.ch&&dayDark()); }
// ---- someone's day, a frame of it ----
function dayAI(m,dt){ const q=m.nm||(m.nm=dayName(m.city,2600+Math.floor(m.roll*997),m.job,m.home)); if(q.home!==m.home) q.home=m.home;
  if(m.waitT>200&&!m.path){ m.waitT-=dt; m.moving=false; return; }   // (told to stay where they are)
  if(m.poseB&&!m.pose){ m.poseB=null; m.sitF=null; }
  if(m.sitF){ const F=m.sitF, e=F[4]=Math.min(1,F[4]+dt/0.35), s=e*e*(3-2*e); m.x=F[0]+(F[2]-F[0])*s; m.z=F[1]+(F[3]-F[1])*s; if(e>=1) m.sitF=null; }
  const k=dayKey(q,time), p=dayPart(k); if(m.dk!==k&&dayGo(m,k)) return;
  if(m.path){ const a=m.path[m.pi];
    const d=a?Math.hypot(a.x-m.x,a.z-m.z):0, end=m.pi>=m.path.length-1; if(d<(end?0.4:0.7)||m.stuck>(end&&d<1.3?0.4:2.5)){ m.pi++; m.stuck=0; if(m.pi>=m.path.length) dayThere(m); return; }
    moveMob(m,a.x,a.z,q.ch?q.sp:q.sp*(!p||p===5&&dayDark()?1.18:1),dt); return; }
  if(m.goal==='play'&&p===3){ dayPlay(m,dt); return; }
  if(m.waitT>0){ m.waitT-=dt; m.moving=false; if(m.hidden||m.pose) return;
    if(m.atWork&&(m.job==='smith'||m.job==='farmer'||m.job==='woodcutter'||m.st27)){ m.workT=(m.workT||0)-dt; if(m.workT<=0){ m.workT=m.st27?drillGap27(m):rand(0.9,1.7); m.swing=1; if(m.job==='smith') sfxAt('anvil',m.x,m.z,0.5); } return; }
    // after a chat, or pushed aside: back to where one stood
    if(m.goal==='rest'||m.goal==='market'||m.goal==='well'){ const T=m.tgt, d=Math.hypot(T.x-m.x,T.z-m.z); if(d>0.35&&d<5&&!(m.backT>simT)){ m.back=true; m.tact=0; moveMob(m,T.x,T.z,1.1,dt); if(m.stuck>0.7){ m.backT=simT+9; m.stuck=0; m.moving=false; } return; } if(m.back){ m.back=false; m.moving=false; if(T.face!==undefined) m.face=T.face; } }
    // standing about: a look round, folded arms; at noon a bite now and then
    if(p===2&&m.goal!=='stroll'&&!(m.eatT>simT)){ const C=PEOPLE.clips.Consume; m.kact={c:'Consume',t:simT+(C?C.duration:1.5)}; m.eatT=simT+rand(4,13); }
    m.tact=Math.floor(simT/11+q.roll*7)%4?0:2; if(m.face!==m.f1) m.f0=m.face; m.f1=m.face=m.f0+0.3*Math.sin(simT*0.21+q.roll*9); return; }
  if(m.hidden&&!p){ m.waitT=30; return; }
  if(m.dk===k) dayGo(m,k); }   // (else they have asked already in this frame)
// ---- the children's game: one is "it" and runs after the others round the well; whoever is caught is it ----
// (the way round: sixteen points, each where nothing stands, and which of them one can run between)
function dayRing(c){ if(c._dr&&c._drk===c.cols) return c._dr; squareHold(c); const w=c.well, L=[], N=16, g0=groundAt(w.x,w.z); let n=0;
  for(let i=0;i<N;i++){ const a=i/N*6.2832; let p=null; for(const r of [4.3,3.6,5.0,5.7,3.0]){ const x=w.x+Math.sin(a)*r, z=w.z+Math.cos(a)*r; if(!colsHit(x,z,0.42)&&Math.abs(groundAt(x,z)-g0)<1.2){ p={x,z}; break; } } L.push({p,on:false}); }
  for(let i=0;i<N;i++){ const a=L[i], b=L[(i+1)%N]; if(!a.p||!b.p) continue; let ok=true; for(let k=1;k<6&&ok;k++) if(colsHit(a.p.x+(b.p.x-a.p.x)*k/6,a.p.z+(b.p.z-a.p.z)*k/6,0.34)) ok=false; a.on=ok; if(ok) n++; }
  c._drk=c.cols; return c._dr={L,n,N}; }
// (how many steps along the ring from place i to place j, less than nothing the other way round, 99 where it is broken both ways)
function daySteps(R,i,j){ const N=R.N, L=R.L; let a=99, b=99; for(let n=0,k=i;n<=N;n++){ if(k===j){ a=n; break; } if(!L[k].on) break; k=(k+1)%N; } for(let n=0,k=i;n<=N;n++){ if(k===j){ b=n; break; } k=(k+N-1)%N; if(!L[k].on) break; } return a<=b?a:-b; }
// (round whoever stands in the way, you too; null where there is no way past them)
function dayRound(m,a){ const dx=a.x-m.x, dz=a.z-m.z, l=Math.hypot(dx,dz)||1, ux=dx/l, uz=dz/l, O=DAYT.O; O.length=0; const by=o=>{ if(Math.abs(o.x-m.x)<3&&Math.abs(o.z-m.z)<3) O.push(o); }; by(player); for(const o of m.city.folk) if(o!==m&&!o.dead&&!o.hidden&&!(o.goal==='play'&&o.moving)) by(o);
  let b=null, bf=1.8, bs=0; for(const o of O){ const rx=o.x-m.x, rz=o.z-m.z, f=rx*ux+rz*uz, s=rx*uz-rz*ux; if(f>-0.2&&f<bf&&Math.abs(s)<0.95){ bf=f; b=o; bs=s; } } if(!b) return a;
  for(let k=0;k<2;k++){ const e=(bs>0)===(k===0)?-1.15:1.15, x=b.x+uz*e, z=b.z-ux*e; if(!colsHit(x,z,0.36)&&!O.some(o=>o!==b&&Math.hypot(o.x-x,o.z-z)<0.9)) return {x,z}; } return null; }
function dayPlay(m,dt){ const R=dayRing(m.city), N=R.N, L=R.L, can=(i,d)=>L[d>0?i:(i+N-1)%N].on;
  let G=m.gm; if(!G){ let b=-1, bd=1e9; for(let i=0;i<N;i++) if(L[i].p&&(can(i,1)||can(i,-1))){ const d=Math.hypot(L[i].p.x-m.x,L[i].p.z-m.z); if(d<bd){ bd=d; b=i; } } if(b<0){ m.moving=false; return; } G=m.gm={i:b,d:Math.random()<0.5?1:-1,rest:Math.random(),run:4+6*Math.random(),it:false}; }
  const K=m.city.folk.filter(o=>o!==m&&!o.dead&&o.goal==='play'&&o.gm&&!o.threat); if(K.length&&!G.it&&!K.some(o=>o.gm.it)) G.it=true; if(!K.length) G.it=false;
  let near=null, bs=99; for(const o of K){ if(!G.it&&!o.gm.it) continue; const s=daySteps(R,G.i,o.gm.i); if(Math.abs(s)<Math.abs(bs)){ bs=s; near=o; } }
  if(G.it&&near&&G.rest<=0){ if(Math.hypot(near.x-m.x,near.z-m.z)<1.15){ G.it=false; near.gm.it=true; near.gm.rest=1.5; G.run=6; G.d=-G.d; near=null; } else if(bs&&!(G.turn>simT)) G.d=Math.sign(bs); }
  else if(near&&!G.it&&bs&&Math.abs(bs)<4){ G.d=-Math.sign(bs); G.rest=0; }
  G.run-=dt; if(G.run<=0){ G.run=5+6*Math.random(); if(!G.it&&!(near&&Math.abs(bs)<5)) G.rest=0.9+1.2*Math.random(); if(Math.random()<0.4) G.d=-G.d; }
  if(G.rest>0){ G.rest-=dt; m.moving=false; if(near) m.face=Math.atan2(near.x-m.x,near.z-m.z); return; }
  if(!can(G.i,G.d)) G.d=-G.d; if(!can(G.i,G.d)){ m.gm=null; m.moving=false; return; }
  if(m.stuck>1.2){ m.stuck=0; G.d=-G.d; G.turn=simT+3; } const j=(G.i+G.d+N)%N, a=L[j].p, t=dayRound(m,a); if(!t){ G.d=-G.d; G.turn=simT+3; m.moving=false; return; } if(Math.hypot(a.x-m.x,a.z-m.z)<(t===a?0.7:1.8)){ G.i=j; return; }
  moveMob(m,t.x,t.z,G.it?3.5:3.15,dt); }
// ---- the night watch: one in a village or a town, two in a city; wherever you are in it, one is not far ----
function nwMake(c,i){ const N=c.nodes, new0=simT<Math.max(KPR.free,DAYT.free); let b=null, bs=1e9; for(let t=0;t<14;t++){ const n=N[Math.floor(Math.random()*N.length)]; if(n.lot) continue; const p=n.at||n, d=Math.hypot(p.x-player.x,p.z-player.z); if(!new0&&ctrSeen(p.x,p.z,75)||colsHit(p.x,p.z,0.4)) continue; const s=Math.abs(d-(i?60:32)); if(s<bs){ bs=s; b=p; } } if(!b) return;
  const m=folkAs(folkSeed(c,600+i),()=>makeCitizen(c,'guard',c.folkFac,b.x,b.z,null)); m.nw=true; m.y=mobY(m); c.folk.push(m); lanSet(m,true); }
function nwAI(m,dt){ const c=m.city, d=Math.hypot(player.x-m.x,player.z-m.z), day=Math.floor(time+0.3);
  if(m.threat){ m.face=Math.atan2(m.threat.x-m.x,m.threat.z-m.z); m.moving=false; m.path=null; return; }
  if(d<7&&player.alive&&m.saidD!==day&&!hostileToPlayer(m.fac)&&ctrSeen(m.x,m.z,9)){ m.saidD=day; m.hail=3; say23(m,'All is well.'); }
  if(m.hail>0){ m.hail-=dt; m.moving=false; m.face=Math.atan2(player.x-m.x,player.z-m.z); return; }
  if(m.path){ const a=m.path[m.pi]; if(!a||Math.hypot(a.x-m.x,a.z-m.z)<0.6||m.stuck>2.5){ m.pi++; m.stuck=0; if(m.pi>=m.path.length){ m.path=null; m.moving=false; m.waitT=rand(1.5,4); m.f0=m.face; } return; } moveMob(m,a.x,a.z,1.3,dt); return; }
  if(m.waitT>0){ m.waitT-=dt; m.moving=false; if(m.f0!==undefined) m.face=m.f0+0.8*Math.sin(simT*0.9+m.roll*9); return; }
  if(DAYT.at===simT&&m.askS!==DAYT.s){ m.askS=DAYT.s; return; }
  const N=c.nodes, was=m.nw0||m; let b=null, bs=1e9; for(let t=0;t<10;t++){ const n=N[Math.floor(Math.random()*N.length)]; if(n.lot) continue; const l=Math.hypot(n.x-m.x,n.z-m.z), s=Math.abs(l-32)-0.4*Math.min(60,Math.hypot(n.x-was.x,n.z-was.z)); if(l>8&&s<bs){ bs=s; b=n; } }
  if(!b){ m.waitT=1; return; } m.nw0={x:m.x,z:m.z}; const p=b.at||b; DAYT.at=simT; DAYT.s++; m.path=cityRoute(c,m.x,m.z,p.x,p.z); m.pi=0; }
// ---- a lantern in the left hand, if it is free; its light goes with the wagons' (wagLamps) ----
function lanSet(m,on){ const L=m.rig&&m.rig.look&&m.rig.look.parts; on=!!on; if(!L||!!m.lan===on||on&&L.some(p=>p.bone==='handL')) return; m.lan=on; if(m.ppl) pplTake(m.ppl); if(on) L.push(armPart('handL','lantern')); else L.splice(L.findIndex(p=>p.arm==='lantern'),1); m.pplGear=null; m.ck=null; m.lanP=null; }
function handLamps(S,L,P,e,n){ for(const m of DAYT.L){ if(m.dead||!m.lan||m.hidden||m.pose) continue; let a=m.lanP; const G=m.ppl&&m.pplGear&&m.pplGear.find(q=>q.lan); if(G){ const E=G.mesh.matrixWorld.elements; a=[E[12],E[13]-0.23,E[14]]; } if(!a||Math.abs(a[0]-m.x)+Math.abs(a[2]-m.z)>1.4){ const f=m.faceS===undefined?m.face:m.faceS; a=[m.x+0.28*Math.cos(f),m.y+0.52,m.z-0.28*Math.sin(f)]; }
    const d=Math.hypot(a[0]-P.x,a[1]-P.y,a[2]-P.z), sd=gFr(m.roll*7.13), on=d<150?lampOn(sd,e):0; if(on<=0) continue; if(n<S.N-1){ if(d<60){ S.a.setXYZW(n,a[0],a[1],a[2],0.05); S.b.setXYZW(n++,1,sd,1,1); } S.a.setXYZW(n,a[0],a[1]+0.02,a[2],0.8); S.b.setXYZW(n++,0,sd,1,1); } if(d<90) L.push([d,a[0],a[1],a[2],3.2*on*(1-smooth(60,90,d))]); } return n; }
// when a counter opens in the morning and closes after the evening bell: each at a moment of its own
const ctrOpen=(K,f,M)=>{ if(K.u===undefined){ let h=0; for(const q of K.k) h=Math.imul(h,31)+q.charCodeAt(0)|0; K.u=(h>>>8)%1000/1000; } return f>=M-0.006+0.014*K.u&&f<DAYP.eve+0.002+0.05*K.u; };
// ---- the town's bell: in the chapel's tower, a cathedral's, else a small one hung out from the notice board ----
const BELL={log:[],was:undefined,key:-1,Q:[],f:400,d:5};
function bellOf(c){ const H=c.houses; if(c._bell&&c._bell.H===H&&c._bell.n===H.length) return c._bell; const at=(o,ry,x,y,z,k)=>{ const p=rotL(o.x,o.z,ry,x,z); return {x:p[0],y:o.y+y,z:p[1],k}; }, d=H.find(h=>h.kind==='cathedral'), l=H.find(h=>h.kind==='chapel'); let b;
  if(d) b=at(d,d.ry,d.w/2-1.6,18,d.d/2-1.6,'cathedral'); else if(l) b=at(l,l.ry,-l.w/2+1.4,9.1,0,'chapel'); else { const s=townSpots(c).find(s=>s.kind==='board'); if(s){ s.bell=[1,-1].find(e=>{ const p=rotL(s.x,s.z,s.face,e*1.8,0); return !colsHit(p[0],p[1],0.45); })||1; b=at(s,s.face,s.bell*1.8,2.2,0,'board'); } else { const w=c.well||c.anchor; b={x:w.x,y:groundAt(w.x,w.z)+2.4,z:w.z,k:'board'}; } }
  b.H=H; b.n=H.length; return c._bell=b; }
// a stroke, as loud as it is near; heard to 260 m, 170 m, 110 m
function bellRing(c){ const b=bellOf(c), R=b.k==='cathedral'?260:b.k==='chapel'?170:110, d=Math.hypot(b.x-player.x,b.z-player.z); if(d>=R) return; BELL.f=b.k==='cathedral'?196:(b.k==='chapel'?330:587)*(1+0.09*(folkSeed(c,9)%5)/5); BELL.d=b.k==='cathedral'?7:b.k==='chapel'?5:2.8; BELL.log.push([Math.round(c.x),time,b.k]); if(BELL.log.length>400) BELL.log.splice(0,200); sfx('bell',Math.pow(1-d/R,1.5)); }
function bellTick(){ const t=time, a=BELL.was; BELL.was=t; if(!running||!player) return;
  if(a!==undefined&&t>a&&t-a<0.01){ const d=Math.floor(t); [[dayMorn(),3],[DAYP.noon,1],[DAYP.eve,2]].forEach(([h,n],i)=>{ const s=d+h; if(!(a<s&&t>=s)||BELL.key===d*3+i) return; BELL.key=d*3+i; for(const c of CITIES){ if(c.inn||!c.folkFac||Math.hypot(c.x-player.x,c.z-player.z)>c.R+260) continue; const gap=c.houses.some(h=>h.kind==='cathedral'||h.kind==='chapel')?2.6:1.7; for(let j=0;j<n;j++) BELL.Q.push([simT+j*gap,c]); } }); }
  for(let i=BELL.Q.length-1;i>=0;i--) if(simT>=BELL.Q[i][0]){ const c=BELL.Q[i][1]; BELL.Q.splice(i,1); if(CITIES.includes(c)) bellRing(c); } }
// ---- each frame: the bells; twice a second the watch, and who carries a light ----
function dayTick(dt){ bellTick(); dayWays(); DAYT.t-=dt; if(DAYT.t>0||!player) return; DAYT.t=0.5; const f=time-Math.floor(time), night=f>=DAYP.bed+0.004||f<dayMorn()-0.01, jump=DAYT.was!==undefined&&Math.abs(time-DAYT.was)>0.02, dark=dayDark(); DAYT.was=time; const A=DAYT.L; A.length=0; if(jump) DAYT.free=simT+2;
  for(const c of CITIES){ if(!c.spawned||c.inn||!c.folkFac) continue; const W=c.folk.filter(m=>m.nw&&!m.dead), n=night?c.kind==='village'||c.kind==='town'?1:2:0;
    for(const m of W) if(jump||(!n||Math.hypot(m.x-player.x,m.z-player.z)>150)&&!ctrSeen(m.x,m.z,70)){ m.dead=true; scene.remove(m.rig.g); }
    const L=W.filter(m=>!m.dead); if(L.length<n&&!c.folkQ&&folkOk()&&Math.hypot(c.x-player.x,c.z-player.z)<c.R+70){ const t=performance.now(); nwMake(c,L.length); appearMade(t); }
    for(const m of c.folk){ if(m.dead||m.kp||!m.nm&&!m.nw) continue; if(m.nm&&!m.hidden&&!m.pose&&!!m.lan!==(dark&&m.nm.lan&&!m.nm.ch)&&(jump||!ctrSeen(m.x,m.z,60))) lanSet(m,!m.lan); if(m.lan&&Math.abs(m.x-player.x)+Math.abs(m.z-player.z)<220) A.push(m); } } }
// ---- how many chimneys smoke: few by night, a good many in the morning, nearly all at supper ----
function smokeShare(){ const f=time-Math.floor(time), S=[[0,0.2],[0.03,0.5],[0.11,0.46],[0.17,0.42],[0.38,0.42],[0.435,0.85],[0.58,0.85],[0.66,0.45],[0.72,0.22],[1,0.2]]; for(let i=1;i<S.length;i++) if(f<=S[i][0]) return S[i-1][1]+(S[i][1]-S[i-1][1])*(f-S[i-1][0])/(S[i][0]-S[i-1][0]); return 0.2; }
// a town that has grown keeps its people: who is about goes on with their day, only those it has more of now are made
function folkGrown(c){ c._dn=null; const at=h=>c.houses.includes(h)?h:c.houses.find(o=>o.kind===h.kind&&Math.abs(o.x-h.x)+Math.abs(o.z-h.z)<0.05), L=c.folk.filter(m=>!m.dead); if(c.folkQ||L.some(m=>m.home&&!at(m.home)||m.poseH&&!at(m.poseH))){ spawnFolk(c,c.folkFac); return; }
  for(const m of L){ if(m.home) m.home=at(m.home); if(m.nm) m.nm.home=m.home; if(m.poseH) m.poseH=at(m.poseH); }
  // (a new home may lie across their way: they leave the tavern the earlier)
  { const h=tavernOf(c); if(h) for(const m of L) if(m.nm&&m.nm.reg>=0&&m.home) dayOwn(c,h,m.nm); }
  const P=c.guardPosts.slice(0,4), G=L.filter(m=>m.job==='guard'&&!m.st27&&!m.nw), S=drillers27(c), T=L.filter(m=>m.st27), off=m=>{ m.dead=true; scene.remove(m.rig.g); }; G.forEach((m,i)=>{ if(P[i]) m.post=P[i]; else off(m); }); T.forEach((m,i)=>{ if(S[i]){ m.st27=S[i]; if(m.nm) m.nm.st=S[i]; if(m.goal==='work') m.tgt=S[i]; } else off(m); });
  c.folkQ={i:0,L:dayNames(c).L,have:new Set(L.filter(m=>m.nm&&!m.st27).map(m=>m.nm.i)),g:Math.min(G.length,P.length),G:P,d:Math.min(T.length,S.length),D:S,homes:c.houses.filter(h=>h.kind==='house'),fac:c.folkFac}; folkMore(c); }
