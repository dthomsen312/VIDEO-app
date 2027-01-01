// ================= the bank's men (edits241) =================
// (the owner, 31 December: "if people take a loan from the bank and they don't pay it back in 3 days, then they have people that constantly try to chase them around
// the map and try to kill them. You can kill them, but they'll come back every 20 minutes with more and more people until you pay what you owe or you die. And they
// take all your money.") A loan L (jobsState().loan: owe, due) that is overdue is hunted for: L.g the gang that is out (1, 2, ...), L.n how many of it are left,
// L.lead whether their leader lives, L.at when the next one comes, two days (twenty minutes) after the last. All of that is in the save; the men are not. Who
// hunts whom is kept by the page that moves the people (the host's), in DBT.H by the debtor's name: a man has m.debt. They know where you are however far you go:
// whoever falls 130 m behind, or is caught fast somewhere, leaves the world and follows by the clock (D.far, metres behind you, at their own pace) until he steps out
// again near you, where nobody looks. They want you and nobody else, no realm is at war with them but yours, if you rule one, and nobody minds your killing them.
const DBK='bankmen', DBT={H:new Map(),N:[3,5,7,9,12,15,18,20],EVERY:2,RUN:6.9,NEAR:130,q:[],k:'',said:0,sent:0};
FAC_STYLE[DBK]={a:'#2a2a33',b:'#202028',t:'#c9a24a',legs:'#1b1a1f',hat:'hood',helm:'leather',dress:'coat'};
const dbtLook=lead=>({tunic:lead?'#2d2a26':'#23242c',sleeve:'#23242c',legs:'#1c1b20',tabard:lead?'#6e5420':'#2f2f39',trim:'#c9a24a',belt:'#8a6a2c',hood:true,hoodC:lead?'#4a3a1c':'#1f2027'});
function dbtFac(){ return facById[DBK]||(facById[DBK]={id:DBK,name:'the bank’s men',color:'#2a2a33',res:{},stock:{},tech:{},garrison:0,standing:0,grudges:{},outlaw:true,col3:new THREE.Color('#2a2a33')}); }
// the first three are men one can beat with a sword in the hand; each gang is tougher than the last, up to a realm's own soldiers
const dbtStr=g=>Math.min(1,0.55+0.1*g);
const dbtSize=g=>DBT.N[Math.min(g,DBT.N.length)-1]||0, dbtLate=()=>{ const L=colony&&colony.loan; return L&&L.g>0?L:null; };
const dbtWho=uid=>uid===MY_ID?player:net.avatars.find(a=>a.uid===uid&&!a.gone)||null;
const dbtMen=uid=>mobs.filter(m=>m.debt===uid&&!m.dead&&!m.pup&&m.off===undefined);
function dbtReset(){ DBT.H.clear(); DBT.q.length=0; DBT.said=0; DBTF=null; }

// ---- your own loan, once a second (each player's own page) ----
function bankTick(){
  const S=jobsState(), L=S.loan; if(!L){ if(DBT.H.has(MY_ID)) dbtOff(MY_ID); dbtChip(null); return; }
  if(!L.g&&time<=L.due){ if(!L.w&&time>L.due-1&&player.alive){ L.w=1; note(L.owe+' coins due at the bank tomorrow','#d8ae57',true); } dbtChip(null); return; }
  if(!player.alive){ return; }
  if(!L.g){ L.at=time; L.top=Math.ceil(L.owe*2.5); }
  if(time>=L.at){
    // it takes your savings first
    const b=Math.min(S.bank,L.owe); S.bank-=b; L.owe-=b; if(L.owe<=0){ S.loan=null; note('🏦 The bank took what you owed from your savings.','#d0614f'); dbtOff(MY_ID); dbtChip(null); renderTown(); return; }
    L.g=(L.g||0)+1; L.owe=Math.max(L.owe,Math.min(L.top||L.owe*2,Math.ceil(L.owe*1.1))); L.n=dbtSize(L.g); L.lead=1; L.at=time-L.at<0.5?L.at+DBT.EVERY:time+DBT.EVERY; S.badCredit=Math.max(S.badCredit||0,L.at+3);
    DBT.sent=0; DBT.said=0; if(!net.guest()) dbtHunt(MY_ID,L.n,L.g,1,0);
    banner('The bank’s men','You owe '+L.owe,'bad'); sfx('wardrum'); note('⚠ You owe '+L.owe+'. '+L.n+' of the bank’s men are after you.','#d0614f',true); if(!$('town').hidden) renderTown(); }
  if(net.guest()){ if(simT-DBT.sent>12||!DBT.sent){ DBT.sent=simT||0.01; net.req({op:'dbt',n:L.n,g:L.g,l:L.lead?1:0}); } }
  else if(!DBT.H.has(MY_ID)) dbtHunt(MY_ID,L.n,L.g,L.lead,60);
  dbtChip(L); }
// the sum on the screen, while they are out for it
function dbtChip(L){ const k=L?L.owe+'|'+L.n:''; if(k===DBT.k) return; DBT.k=k; let e=$('owechip'); if(!e){ e=document.createElement('div'); e.id='owechip'; $('barchip').after(e); } e.hidden=!L; if(L) e.innerHTML=IC(CIC.bag)+'<span>You owe</span><b>'+L.owe+'</b>'; }
// paid, forgiven or taken: they turn round and go
function dbtOff(uid){ if(uid===MY_ID){ DBT.said=0; if(net.guest()){ net.req({op:'dbt',n:0}); DBT.sent=0; return; } } DBT.H.delete(uid); DBT.q=DBT.q.filter(q=>q.uid!==uid); for(const m of mobs) if(m.debt===uid&&!m.dead&&!m.pup){ m.debt=undefined; m.off=simT; m.enemy=null; m.go=undefined; } }
function dbtPay(m){ const S=jobsState(), L=S.loan; if(!L||!((inv.coins||0)>=L.owe)) return; inv.coins-=L.owe; S.loan=null; sfx('coin'); if(m&&!m.dead) say23(m,'Paid in full.',2.6); dbtOff(MY_ID); dbtChip(null); note('🏦 Paid. They turn back.','#d8ae57'); renderRes(); }
function dbtActs(acts){ const L=dbtLate(); if(!L||player.riding&&player.riding.kind==='dragon') return; for(const m of mobs) if(m.debt===MY_ID&&!m.dead&&m.off===undefined&&Math.abs(m.x-player.x)<5&&Math.abs(m.z-player.z)<5&&Math.abs((m.y||0)-player.y)<2.4) acts.push({of:m,key:'E',label:'Pay '+L.owe,say:'Pay',cost:{coins:L.owe},ok:(inv.coins||0)>=L.owe,run:()=>dbtPay(m)}); }
// you fell with them round you, or by their hand: they take every coin you have, and are quits with you. Returns what the death page says of it
function dbtDie(by){ const L=dbtLate(); if(!L||player.lastPvp&&performance.now()-player.lastPvp.t<4000) return ''; const hit=by&&by.k==='bank'; if(!hit&&!mobs.some(m=>m.debt===MY_ID&&!m.dead&&m.off===undefined&&Math.hypot(m.x-player.x,m.z-player.z)<45)) return '';
  const S=jobsState(), n=Math.floor((inv.coins||0)+(S.bank||0)); inv.coins=0; S.bank=0; S.loan=null; S.badCredit=time+5; dbtOff(MY_ID); dbtChip(null); return 'The bank’s men '+(hit?'cut you down':'found you dead')+(n>0?' and took your '+n+' coins':'')+'. Your debt is settled.'; }

// ---- who is hunted, and by how many (the page that moves the people) ----
function dbtHunt(uid,n,g,lead,far){ const D=DBT.H.get(uid)||{}; D.n=n; D.g=g; D.lead=lead?1:0; D.far=far||0; DBT.H.set(uid,D); dbtFac(); dbtFoes(); return D; }
// a friend's page asks for them (n: how many are left of gang g; 0: it is over)
function dbtAsk(uid,d){ if(uid===MY_ID) return; const n=clamp(d.n|0,0,20), g=clamp(d.g|0,0,99), D=DBT.H.get(uid); if(!n&&!g){ dbtOff(uid); return; } if(!D) dbtHunt(uid,n,g,d.l,g===1?0:40); else if(D.g!==g) dbtHunt(uid,n,g,d.l,0); }
function dbtTold(d){ const L=dbtLate(); if(!L) return; L.n=clamp(d.n|0,0,20); L.lead=d.l?1:0; if(!L.n) dbtBeaten(); }
function dbtBeaten(){ note('They are beaten off. More will come.','#d8ae57'); }
function dbtFell(m){ const uid=m.debt, D=DBT.H.get(uid); if(!D) return; D.n=Math.max(0,D.n-1); if(m.elite) D.lead=0; if(uid===MY_ID){ const L=dbtLate(); if(L){ L.n=D.n; L.lead=D.lead; if(!L.n) dbtBeaten(); } } else net.toPeer(uid,{t:'dbt',n:D.n,l:D.lead}); }
// the realms their debtors rule: those realms' own soldiers fight them (atWar)
function dbtFoes(){ const F=new Set(); for(const uid of DBT.H.keys()) for(const f of factions) if(!f.fallen&&(uid===MY_ID?rulesFac(f.id):f.ruler===uid)) F.add(f.id); DBTF=F.size?F:null; }
// would anybody see a man step out here?
function dbtSeen(x,z){ if(ctrSeen(x,z,170)) return true; for(const a of net.avatars){ if(a.gone||!a.alive) continue; const dx=x-a.x, dz=z-a.z, d=Math.hypot(dx,dz), f=a.face||0; if(d<35||d<170&&(dx*Math.sin(f)+dz*Math.cos(f))/d>0.5) return true; } return Math.hypot(x-player.x,z-player.z)<35&&player.alive; }
// where they come from: 60 to 95 m off behind you, on ground one can walk; in a town out of its streets, though not in one you rule yourself, whose walls stand for you
function dbtFrom(h){ if(h.swimming||h.boat||h.gliding||h.riding&&h.riding.kind==='dragon'||groundAt(h.x,h.z)<-0.8) return null; const c=cityOf(h.x,h.z,2), own=c&&c.t&&c.t.fac&&DBTF&&DBTF.has(c.t.fac);
  if(c&&!own&&!c.inn&&c.nodes&&c.nodes.length){ const L=c.nodes.filter(n=>{ const d=Math.hypot(n.x-h.x,n.z-h.z); return d>38&&d<100&&!dbtSeen(n.x,n.z); }); if(L.length){ const n=L[(Math.random()*L.length)|0]; return {x:n.x,z:n.z}; } }
  const back=(h===player?cam.yaw:h.face||0)+Math.PI, r0=own?Math.max(60,c.R+16):60;
  for(let k=0;k<40;k++){ const a=back+(k%2?1:-1)*k*0.075, r=r0+((k*7)%5)*8, x=(own?c.x:h.x)+Math.sin(a)*r, z=(own?c.z:h.z)+Math.cos(a)*r, y=groundAt(x,z); if(y<0.5||slopeAt(x,z)>0.55||cityOf(x,z,4)||featAt(x,z)||colsHit(x,z,1.4)||structFootAt(x,z,2)||dbtSeen(x,z)) continue; return {x,z}; }
  return null; }
function dbtMake(q){ const D=DBT.H.get(q.uid); if(!D) return; dbtFac(); const m=spawnUnit('soldier',DBK,q.x,q.z,'hunt',{traffic:true,collector:true,blade:!q.bow,archer:q.bow||undefined,elite:q.lead||undefined}); m.debt=q.uid; m.str=dbtStr(D.g); m.hp=m.maxHp=Math.round(m.maxHp*m.str); m.name=q.lead?'The bank’s captain':'The bank’s man'; m.face=Math.atan2(q.hx-q.x,q.hz-q.z); }
// once a second: who has fallen behind, who may step out again
function dbtHunts(dt){ if(!DBT.H.size){ if(DBTF) DBTF=null; return; } dbtFoes();
  for(const [uid,D] of DBT.H){ const h=dbtWho(uid); if(!h){ if(uid!==MY_ID) dbtOff(uid); continue; }
    const mv=D.x===undefined?0:Math.hypot(h.x-D.x,h.z-D.z); D.x=h.x; D.z=h.z; if(!h.alive) continue;
    const own=(c=>c&&c.t&&DBTF&&DBTF.has(c.t.fac))(cityOf(h.x,h.z,2)), M=dbtMen(uid); let n=0;
    for(const m of M){ const d=Math.hypot(m.x-h.x,m.z-h.z); m.lost=m.stuck>1.5&&d>10?(m.lost||0)+dt:Math.max(0,(m.lost||0)-dt); if(d>DBT.NEAR||m.lost>7&&d>20&&!own&&!dbtSeen(m.x,m.z)){ m.dead=true; scene.remove(m.rig.g); D.far=Math.max(D.far,Math.min(d,400)-60); } else n++; }
    for(const q of DBT.q) if(q.uid===uid) n++; const want=D.n-n; if(want<=0){ D.far=0; continue; }
    D.far=clamp(D.far+(D.far>0?mv:0)-DBT.RUN*dt,0,1200); if(D.far>0) continue; const p=dbtFrom(h); if(!p) continue;
    let lead=!!D.lead&&!M.some(m=>m.elite&&!m.dead); const face=Math.atan2(h.x-p.x,h.z-p.z), cx=Math.cos(face), cz=-Math.sin(face), bows=D.g>=3?Math.max(0,Math.floor(D.n/5)-M.filter(m=>m.archer&&!m.dead).length):0;
    for(let i=0;i<want;i++){ const u=((i%5)-2)*1.35, v=-Math.floor(i/5)*1.5; DBT.q.push({uid,x:p.x+cx*u+Math.sin(face)*v,z:p.z+cz*u+Math.cos(face)*v,hx:h.x,hz:h.z,lead:lead&&i===Math.min(2,want-1),bow:i>=want-bows&&!(lead&&i===Math.min(2,want-1))}); } } }
// each frame: they step out one after another as the frame has time for them; near you their leader says what they came for
function dbtStep(){ while(DBT.q.length&&appearOk()){ const t=performance.now(); dbtMake(DBT.q.shift()); appearMade(t); }
  if(!DBT.said&&dbtLate()&&player.alive&&(lodFrame&15)===0){ let b=null, bd=24; for(const m of mobs) if(m.debt===MY_ID&&!m.dead&&m.off===undefined){ const d=Math.hypot(m.x-player.x,m.z-player.z)-(m.elite?8:0); if(d<bd){ bd=d; b=m; } } if(b){ DBT.said=1; say23(b,'You owe '+dbtLate().owe+'. Pay up!',3.2); sfxAt('shout',b.x,b.z,0.9); } } }

// ---- a man's own mind, before a soldier's (soldierAI): true if that is all there is to do ----
function dbtMind(m,dt){ if(m.off!==undefined||!m.debt||!DBT.H.has(m.debt)) return dbtLeave(m,dt); const h=dbtWho(m.debt); if(!h) return dbtLeave(m,dt); if(!h.alive){ m.enemy=null; m.moving=false; return true; } if(m.stuck>0.3&&m.gx!==undefined) dbtLeap(m,h); return false; }
function dbtLeave(m,dt){ if(m.off===undefined){ m.off=simT; m.debt=undefined; } m.enemy=null; const d=Math.hypot(m.x-player.x,m.z-player.z), N=nearestHuman(m.x,m.z), h=N.h||player; if(d>110&&N.d>110||d>45&&N.d>45&&!dbtSeen(m.x,m.z)||simT-m.off>75){ m.dead=true; scene.remove(m.rig.g); return true; }
  if(m.go===undefined||m.stuck>2){ m.go=Math.atan2(m.x-h.x,m.z-h.z)+(Math.random()-0.5)*(m.stuck>2?2.6:0.6); m.stuck=0; } moveMob(m,m.x+Math.sin(m.go)*9,m.z+Math.cos(m.go)*9,4.3,dt); return true; }
// a table, a counter or a bench between him and you does not save you: he leaps up on it, and over (mobY asks dbtY how high he is)
function dbtLeap(m,h){ if(m.jmp!==undefined||simT<(m.jT||0)) return; m.jT=simT+0.25; const dx=m.gx-m.x, dz=m.gz-m.z, d=Math.hypot(dx,dz)||1, x=m.x+dx/d*0.55, z=m.z+dz/d*0.55, y=m.y||0; let top=0; const L=colsNear(x,z);
  for(const w of L) if(w.walk&&w.hi!==undefined&&w.hi>y+0.34&&w.hi<y+1.3&&!(w.lo>y+1)&&colHit(w,x,z,0.3)) top=Math.max(top,w.hi); if(!top) return;
  for(const w of L) if(!w.off&&!w.gate&&(w.hi===undefined||w.hi>top+0.15)&&!(w.lo>top+1.7)&&colHit(w,x,z,0.25)) return;   // (a wall stands over it: a sill is no way in)
  m.jmp=simT; m.jy=y; m.jT=simT+1.1; m.nav=null; }
function dbtY(m,y){ const dt=Math.min(0.1,simT-(m.yt===undefined?simT:m.yt)), o=m.y; m.yt=simT; let t=y; if(m.jmp!==undefined){ const u=(simT-m.jmp)/0.62; if(u>=1) m.jmp=undefined; else t=Math.max(y,m.jy+4.8*u*(1-u)); } if(o!==undefined&&o>t+0.3&&o<t+4) t=Math.max(t,o-7*dt); return t; }
// the way to somebody who is in a house, or upstairs: to its door, in, up the stair; and out again after them. H.in: the house one is in; stairs by stairOf
const dbtIn=(h,x,z,y)=>insideBox(x,z,h.x,h.z,h.ry,h.w/2-0.1,h.d/2-0.1)&&y-h.y>-1&&y-h.y<(h.fl||1)*2.8+2.4;
function dbtHouse(x,z,y){ const c=cityOf(x,z,2); if(c) for(const h of c.houses) if(Math.abs(h.x-x)+Math.abs(h.z-z)<(h.w+h.d)*0.72+4&&houseDoor(h)&&dbtIn(h,x,z,y)) return h; const n=innAt(x,z); if(n) for(const h of n.houses||[]) if(houseDoor(h)&&dbtIn(h,x,z,y)) return h; for(const h of builtHomes(x,z,2)) if(houseDoor(h)&&dbtIn(h,x,z,y)) return h; return null; }
// the stair from floor i to the next: [its middle; where one stands before its foot, its head and, if one leaves it sideways, the step off it], in the house's own frame (homeFloors)
const dbtStair=(h,i)=>{ if(i===1){ const S=stairOf2(h), x=(S.x0+S.x1)/2; return {x,z0:S.zt,z1:S.zb,P:[[x,S.zt-0.45],[x,S.zb-0.16],[S.x0-0.55,S.zb-0.3]]}; } const S=stairOf(h), x=(S.x0+S.x1)/2; return {x,z0:S.zb,z1:S.zt,P:[[x,S.zb+0.5],[x,S.zt-0.42]]}; };
const DBT_FL=[0.13,3,5.8,8.6], dbtFloor=(h,y)=>{ const u=y-h.y; return Math.min((h.fl||1)-1,u<1.6?0:u<4.5?1:u<7.3?2:3); };
// up or down to the floor of height ey: the place to walk to now, or null if he is on that floor. On a stair they go one behind the other (m.stw: which stair, which way, how far along)
function dbtStairs(m,h,ey){ if((h.fl||1)<2) return null; const y=m.y||0, at=q=>rotL(h.x,h.z,h.ry,q[0],q[1]), W=m.stw;
  if(W){ const S=dbtStair(h,W.i), dx=m.x-h.x, dz=m.z-h.z, c=Math.cos(h.ry), s=Math.sin(h.ry), lx=dx*c-dz*s, lz=dx*s+dz*c, u=clamp((lz-S.z0)/(S.z1-S.z0),0,1), g=at(S.P[W.k]);
    if(W.h!==h||Math.abs(lx-S.x)>1.5||y<h.y+lerp(DBT_FL[W.i],DBT_FL[W.i+1],u)-1.1) m.stw=null;   // (he fell off it)
    else if(Math.hypot(m.x-g[0],m.z-g[1])<0.34){ W.k+=W.up?1:-1; if(W.k<0||W.k>=S.P.length) m.stw=null; else return at(S.P[W.k]); } else return g; }
  const a=dbtFloor(h,y), b=dbtFloor(h,ey); if(a===b) return null; const up=b>a, i=up?a:a-1, S=dbtStair(h,i), k=up?0:S.P.length-1, g=at(S.P[k]); if(Math.hypot(m.x-g[0],m.z-g[1])>0.45) return g;
  for(const o of mobs) if(o!==m&&o.stw&&o.stw.h===h&&!o.dead&&Math.hypot(o.x-m.x,o.z-m.z)<1.05) return [m.x,m.z];
  m.stw={h,i,up,k:k+(up?1:-1)}; return at(S.P[m.stw.k]); }
function dbtWay(m,e){ const y=m.y||0, ey=e.y||0; if(simT>(e.dhT||-1)){ e.dhT=simT+0.3; e.dh=dbtHouse(e.x,e.z,ey); } const T=e.dh||null; if(m.inH&&!dbtIn(m.inH,m.x,m.z,y)) m.inH=null; if(!m.inH&&T&&dbtIn(T,m.x,m.z,y)) m.inH=T; const A=m.inH||null;
  if(A!==T){ if(A){ const g=dbtStairs(m,A,A.y+0.13); if(g) return g; } const h=A||T, D=houseDoor(h), at=q=>rotL(h.x,h.z,h.ry,D.dx,h.d/2+q), o=at(1.15), i=at(-1.1); if(A) return Math.hypot(m.x-i[0],m.z-i[1])<0.75||m.thr===h&&Math.hypot(m.x-o[0],m.z-o[1])<2.6?(m.thr=h,at(1.9)):(m.thr=null,i); return Math.hypot(m.x-o[0],m.z-o[1])<0.75||m.thr===h&&Math.hypot(m.x-i[0],m.z-i[1])<2.6?(m.thr=h,i):(m.thr=null,o); }
  m.thr=null; if(T) return dbtStairs(m,T,ey); m.stw=null; return null; }
// through a town they run along its streets, as everybody does, and only the last of the way straight at you
function dbtGo(m,e,dt){ const w=dbtWay(m,e), v=m.stw?3.2:m.inH?Math.min(DBT.RUN,4.6):DBT.RUN; m.gx=w?w[0]:e.x; m.gz=w?w[1]:e.z;
  if(!m.inH&&Math.hypot(m.gx-m.x,m.gz-m.z)>16){ const c=cityOf(m.x,m.z,0); if(c&&!c.inn&&c.nodes&&c.nodes.length>3&&cityOf(m.gx,m.gz,0)===c&&dbtStreet(m,c,v,dt)) return; } else m.dpt=null;
  moveMob(m,m.gx,m.gz,v,dt); }
function dbtStreet(m,c,v,dt){ let P=m.dpt; if(!P||Math.hypot(P.gx-m.gx,P.gz-m.gz)>9&&simT>m.dpT){ m.dpT=simT+1.2; const L=cityRoute(c,m.x,m.z,m.gx,m.gz); P=m.dpt={L,i:0,gx:m.gx,gz:m.gz}; while(P.i<L.length-2&&Math.hypot(L[P.i+1].x-m.x,L[P.i+1].z-m.z)<Math.hypot(L[P.i+1].x-L[P.i].x,L[P.i+1].z-L[P.i].z)) P.i++; }   // (not back to a corner that lies behind him)
  while(P.i<P.L.length-1&&Math.hypot(P.L[P.i].x-m.x,P.L[P.i].z-m.z)<1.3) P.i++; if(P.i>=P.L.length-1) return false; const p=P.L[P.i]; moveMob(m,p.x,p.z,v,dt); return true; }
// whom he goes for: his debtor, or whoever is at him himself and nearer
function dbtFoe(m){ const h=dbtWho(m.debt); if(!h||!h.alive) return null; let b=h, bd=Math.min((h.x-m.x)*(h.x-m.x)+(h.z-m.z)*(h.z-m.z),30); for(const o of mobs){ if(o.enemy!==m||o.dead||o.rout||o.kind==='citizen') continue; const d=(o.x-m.x)*(o.x-m.x)+(o.z-m.z)*(o.z-m.z); if(d<bd){ bd=d; b=o; } } return b; }
