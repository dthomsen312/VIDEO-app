// ================= one can rob a bank, if one is very good (edits243) =================
// (the owner, 31 December: "I also want you to make a way so that somebody can break in and either get caught or not get caught while doing it. … once a day, the bank
// teller will leave for … 2 minutes. And the player has to figure out a puzzle or something like that in order to crack the code on the door." "if they're good enough, in 2
// minutes, they should be able to unlock the first code for basic money loot, and then the second code for very rare loot in the vault. … Don't make it simple for them to rob
// the bank." "And if you're caught, you're banished for life from that kingdom.")
// - once a day, at an hour the town and the day decide (hstWhen: the same on every page, nothing is sent), the banker locks up, goes out by the door and up the street, does
//   something there and is at his place again HST.W seconds later (hstWay: where he is at each of them, hstPos; hstAI takes him along). Outside his hours the door is barred;
// - the gate of the counter's fence and the strongroom's each have a letter lock: rings of signs, a word thrown by the host for each bank and day (hstWords). It says how many
//   signs stand right, with better tools a little more (hstSay). How hard that is was worked out: tests/play/heist.test.mjs plays it some ten thousand times and prints the table;
// - the lock on the screen (HST.P, hstDraw) lies over the world, which goes on: one looks about with the mouse meanwhile;
// - HST.m: what stands open, was taken and was found out at each bank, [the fence, the strongroom] (saved; sent like the shelves' list). h.bga and h.bgt, which the bank's own code
//   draws and holds you by, follow it. A friend's page asks for all of it with one op, hst; the word never leaves the host;
// - whoever is seen in there is banished from that realm for life (the third state of F.law, x: lawTick lets it stand). Unseen, nobody ever knows who it was.
const HST={W:120,R:[3,4],K:[10,12],PULL:1.2,LOUD:[3,10],REST:3,COIN:{empire:340,grand:240,city:160,town:90,village:60},m:{},w:{},kn:{},last:{},cry:{},N:[],bad:[],P:null,t:0,q:0,see:0,put:0,at:-9,leap:0,sent:'{}',
  // what lies in the great chest, the first of these nobody has found yet; something new that only a bank keeps goes to the front of this list
  FINDS:['lion','steed','bull','bust','mill','street','vase','estoc','king','whale','horse','cat']};
const hstPlan=h=>bankPlan(h), hstLock=(h,i)=>bankLock(h,i), hstK=c=>Math.round(c.x)+','+Math.round(c.z);
// the town of a bank; null for one somebody built himself: that is his own affair
function hstC(h){ if(h._hc!==undefined&&(!h._hc||h._hc.bank===h)) return h._hc; return h._hc=CITIES.find(c=>c.bank===h)||null; }
const hstKey=h=>{ const c=hstC(h); return c?hstK(c):''; }, hstBy=k=>CITIES.find(c=>c.bank&&hstK(c)===k), hstRec=k=>HST.m[k]||(HST.m[k]={o:[0,0],t:[0,0],d:0});
const hstF=c=>{ const F=c&&c.t&&c.t.fac&&facById[c.t.fac]; return F&&!F.fallen&&!F.outlaw?F:null; };
const hstDice=(c,n)=>mulberry((Math.imul(Math.round(c.x),73856093)^Math.imul(Math.round(c.z),19349663)^Math.imul(n+11,83492791)^SEED)>>>0);
// its banker's counter (ctrSpots): its name, and the moment of its own at which it opens and shuts
function hstKp(h){ if(h._hu) return h._hu; const K=ctrSpots(hstC(h)).find(q=>q.h===h); if(!K) return {k:'',u:0.5}; ctrOpen(K,0,0); return h._hu={k:K.k,u:K.u}; }
const hstNight=h=>{ const f=time-Math.floor(time); return f>=0.5||!ctrOpen(hstKp(h),f,dayMorn()); };
// is somebody keeping it? (struck down, he is not replaced for some days: the house is shut as long, there is nothing to be had by it)
const hstKept=h=>!hstNight(h)&&!(KPR.gone.get(hstKp(h).k)>time);
// ---- his errand ----
// when it begins on a day: after half past nine and before noon, and so that he is back before he shuts for the day; none for three days after the bank was found robbed
function hstWhen(h,D){ const c=hstC(h); if(!c) return null; const r=HST.m[hstK(c)], d=r&&r.d||0, q=h._hs; if(!q||q[0]!==D) h._hs=[D,D+0.146+hstDice(c,D)()*(Math.min(0.246,DAYP.eve+0.05*hstKp(h).u-0.21)-0.146)]; const s=h._hs[1]; return d&&s>d&&s<d+HST.REST?null:s; }
// how many seconds ago he set out, -1 while he is at his place. (Alone in one's world, a clock that leapt into the midst of it, a world just loaded, a way slept through,
// finds him back already, unless his gate was open)
function hstU(h){ const c=hstC(h); if(!c) return -1; const s=hstWhen(h,Math.floor(time)), u=s===null?-1:(time-s)*DAY_SEC; if(!(u>=0&&u<HST.W)) return -1; if(HST.leap>s&&!net.active){ const r=HST.m[hstK(c)]; if(HST.leap<s+HST.W/DAY_SEC&&!(r&&r.o[0])) return -1; } return hstF(c)&&hstKept(h)?u:-1; }
// a way as feet take it, along the corners L of the streets and round whatever stands there: [x, z] every two feet or so
function hstFeet(A,L){ const out=[[A.x,A.z]], r=0.36; let x=A.x, z=A.z, sd=1, n=0; const O=(x,z,T)=>colsHit(x,z,r)||T.some(o=>{ const D=OBJ[o.t]; return D&&D.col&&!D.top&&Math.hypot(x-o.x,z-o.z)<D.col*o.s*1.2+r; });
  L.forEach((g,i)=>{ const end=i===L.length-1, most=n+12+Math.hypot(g.x-x,g.z-z)*5; for(;n<most;n++){ const dx=g.x-x, dz=g.z-z, l=Math.hypot(dx,dz); if(l<(end?0.05:0.7)) return; const a=Math.atan2(dx,dz), s=Math.min(0.5,l), T=objsNear(x,z,3); let b=null; for(const t of [0,0.3,0.6,0.9,1.25,1.6,2,2.5]){ for(const e of t?[sd,-sd]:[1]){ const p=x+Math.sin(a+t*e)*s, q=z+Math.cos(a+t*e)*s; if(!O(p,q,T)&&!O((x+p)/2,(z+q)/2,T)){ b=[p,q]; if(t) sd=e; break; } } if(b) break; } if(!b){ if(end) return; b=[x+dx/l*s,z+dz/l*s]; } x=b[0]; z=b[1]; out.push(b); } });
  for(let k=0;k<2;k++) for(let i=1;i+1<out.length;i++){ const p=(out[i-1][0]+2*out[i][0]+out[i+1][0])/4, q=(out[i-1][1]+2*out[i][1]+out[i+1][1])/4; if(!colsHit(p,q,r)) out[i]=[p,q]; } return out; }
// through its hall from a to b, round the tables and stools; by the house's own plan, so that it is the same on every page
function hstHall(h,a,b){ const P=hstPlan(h), F=FLOOR_TOP(), r=0.3, B=bankWalls(h).filter(w=>!w[8]&&!(w[4]>1.8)&&!(w[5]<F+0.3)).map(w=>[w[0]-w[2],w[0]+w[2],w[1]-w[3],w[1]+w[3]]); for(const p of bankSet(h)) if(p.k==='stool'&&!p.L) B.push([p.x-0.2,p.x+0.2,p.z-0.2,p.z+0.2]);
  const hit=(x,z,e)=>B.some(c=>x>c[0]-e&&x<c[1]+e&&z>c[2]-e&&z<c[3]+e), cut=(p,q)=>{ const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/0.12); for(let i=1;i<n;i++) if(hit(lerp(p[0],q[0],i/n),lerp(p[1],q[1],i/n),r-0.02)) return true; return false; };
  const N=[a,b], D=[0,1e9], W=[], done=[]; for(const c of B) for(const x of [c[0]-r,c[1]+r]) for(const z of [c[2]-r,c[3]+r]) if(Math.abs(x)<P.U-0.28&&z<P.V-0.28&&z>P.cage.z+0.5&&!hit(x,z,r-0.01)){ N.push([x,z]); D.push(1e9); }
  for(;;){ let i=-1; for(let j=0;j<N.length;j++) if(!done[j]&&(i<0||D[j]<D[i])) i=j; if(i<0||D[i]>1e8) return [b]; if(i===1) break; done[i]=1; N.forEach((q,j)=>{ const d=D[i]+Math.hypot(q[0]-N[i][0],q[1]-N[i][1]); if(!done[j]&&d<D[j]-1e-6&&!cut(N[i],q)){ D[j]=d; W[j]=i; } }); }
  const L=[]; for(let i=1;i;i=W[i]) L.unshift(N[i]); return L; }
// his way in the house: K his places [second, x, z, the way he faces while he stands (null: he walks there from the one before), 1 in the house, what he does], the same way home B, told from its
// beginning at t1; a and b when he is out of the door and when he steps in again, g when the gate is open for him
function hstSpan(h){ const P=hstPlan(h); if(h._hi&&h._hi.P===P) return h._hi; const G=P.cage, g=G.x+G.w/2, K=[], B=[], out=(L,t,x,z)=>{ const at=(x1,z1)=>{ t+=Math.hypot(x1-x,z1-z)/1.45; x=x1; z=z1; L.push([t,...bankAt(h,x,z),null,1,0]); return t; }; return {at,stay:(s,f,a)=>{ t+=s; L.push([t,...bankAt(h,x,z),h.ry+f,1,a]); return t; }}; };
  // the wicket, the gate, the door
  K.push([0,...bankAt(h,P.kx,P.kz),h.ry,1,0]); const o=out(K,0,P.kx,P.kz); o.stay(2.6,0,'PickUp_Table'); o.at(g,P.kz); const g0=o.at(g,G.z-0.5); o.stay(0.5,0,'Interact'); const g1=o.at(g,G.z+0.75); o.stay(1.5,Math.PI,'Interact'); const H=hstHall(h,[g,G.z+0.75],[P.dx,P.V-0.4]); for(const q of H) o.at(q[0],q[1]); const a=o.at(P.dx,P.v+0.35), t0=o.at(P.dx,P.v+1.3);
  const i=out(B,0,P.dx,P.v+1.3), b=i.at(P.dx,P.v); for(const q of H.slice().reverse()) i.at(q[0],q[1]); i.at(g,G.z+0.75); const g2=i.stay(1.2,Math.PI,'Interact'), g3=i.at(g,G.z-0.5); i.stay(0.7,0,'Interact'); i.at(g,P.kz); const t1=HST.W-i.at(P.kx,P.kz);
  return h._hi={P,K,B,a,b:t1+b,t0,t1,g:[g0-0.2,g1+0.4,t1+g2-0.6,t1+g3+0.4]}; }
// the day's whole errand: these and the streets between; k and l what he is about and how far away
function hstWay(h){ const D=Math.floor(time), c=hstC(h); let W=h._hw; if(W&&W.D===D&&W.H===c.houses) return W; const P=hstPlan(h), S=hstSpan(h), {t0,t1}=S, R=hstDice(c,D+5000), A=bankAt(h,P.dx,P.v+1.3), K=S.K.slice(), far=(t1-t0-9)/2*1.62;
  // the tavern, the well or a stall, whichever the day has for him that is not too far to be back from
  const M=dayMeet(c).L, T=tavernOf(c), of=k=>M.filter(q=>q.k===k), kinds=[['tavern',T?[{x:T.door.x,z:T.door.z,face:T.ry+Math.PI}]:[]],['well',of('well')],['stall',of('stall')]], q0=Math.floor(R()*3); let go=null;
  for(let j=0;j<4&&!go;j++){ const [k,L]=j<3?kinds[(q0+j)%3]:['way',of('bench').concat(of('door'),of('stall'),of('well'))]; for(let n=0;n<4&&!go&&L.length;n++){ const p=L[Math.floor(R()*L.length)]; if(Math.hypot(p.x-A[0],p.z-A[1])>far) continue; const Q=hstFeet({x:A[0],z:A[1]},cityRoute(c,A[0],A[1],p.x,p.z)), e=Q[Q.length-1]; let l=0; for(let v=1;v<Q.length;v++) l+=Math.hypot(Q[v][0]-Q[v-1][0],Q[v][1]-Q[v-1][1]); if(l>far||l<9||Math.hypot(e[0]-p.x,e[1]-p.z)>1) continue; go={k,p,Q,l}; } }
  if(!go) go={k:'way',p:{face:h.ry},Q:[A,bankAt(h,P.dx,P.v+6)],l:4.7};
  const v=Math.max(1.42,go.l/Math.max(8,(t1-t0)/2-7)); let t=t0; const walk=Q=>{ for(let n=1;n<Q.length;n++){ t+=Math.hypot(Q[n][0]-Q[n-1][0],Q[n][1]-Q[n-1][1])/v; K.push([t,Q[n][0],Q[n][1],null,0,0]); } }; walk(go.Q); const e=go.Q[go.Q.length-1]; t=t1-go.l/v; K.push([t,e[0],e[1],go.p.face,0,go.k==='tavern'?'hid':go.k==='stall'?'Interact':go.k==='well'?'Consume':0]); walk(go.Q.slice().reverse()); for(const q of S.B) K.push([q[0]+t1,...q.slice(1)]);
  return h._hw={D,H:c.houses,K,a:S.a,b:S.b,k:go.k,l:go.l,T,i:0}; }
// where he is, and what he does there, u seconds after he set out
function hstPos(h,u){ const W=hstWay(h), K=W.K; let i=W.i; if(!(K[i]&&K[i][0]<=u)) i=0; while(i<K.length-2&&K[i+1][0]<=u) i++; W.i=i; const p=K[i], q=K[i+1], s=clamp((u-p[0])/Math.max(1e-6,q[0]-p[0]),0,1), walks=q[3]===null;
  return {x:lerp(p[1],q[1],s),z:lerp(p[2],q[2],s),f:walks?Math.atan2(q[1]-p[1],q[2]-p[2]):q[3],inn:!!q[4],go:walks,sp:walks?Math.hypot(q[1]-p[1],q[2]-p[2])/Math.max(0.01,q[0]-p[0]):0,a:q[5]||0,hid:q[5]==='hid',i,t:q[0]-u}; }
// where a keeper is to be looked for: at his counter, or along his errand
function hstSpot(K){ if(K.kind!=='bank'||!K.h||!hstC(K.h)) return K; const u=hstU(K.h); if(u<0) return K; const q=hstPos(K.h,u); return {x:q.x,z:q.z,h:q.inn?K.h:null}; }
function hstFloor(m,h){ const P=bankPlan(h), [x,z]=bankLoc(h,m.x,m.z); if(Math.abs(x)<P.u&&z>-P.v&&z<P.v+0.21) m.perch=h.y+bankRise(P,x,z); else delete m.perch; }
function hstSet(m){ const K=m.kp, o=hstSpot(K); if(o===K) return; m.x=o.x; m.z=o.z; m.hst=1; hstFloor(m,K.h); }
// is this one a town's banker?
const hstIs=m=>!m.dead&&!!m.kp&&m.kp.kind==='bank';
// the banker, a frame: true while he is out
function hstAI(m,dt){ let h=m.kp.h; if(!hstC(h)){ const c=m.city, K=c&&c.bank&&ctrSpots(c).find(q=>q.h===c.bank); if(!K) return false; m.kp=K; h=K.h; }   // (his town has grown: its bank is another house)
  const u=hstU(h), T=tavernOf(m.city), show=()=>{ if(m.hst===2){ m.hidden=false; m.rig.g.visible=true; doorHome(T); } m.hst=1; }; if(u<0){ if(m.hst){ show(); m.hst=0; m.hsi=-1; } return false; }
  const q=hstPos(h,u); let sd=0; if(q.go&&!q.hid&&Math.abs(player.y-m.y)<1.6){ const s=Math.sin(q.f), c=Math.cos(q.f), px=player.x-q.x, pz=player.z-q.z, al=px*s+pz*c, la=px*c-pz*s, w=0.64*(1-(al/1.25)**2); if(w>0&&(m.hsd||Math.abs(la)<w)){ sd=m.hsd||(la>0?-1:1); const e=sd<0?Math.min(0,la-w):Math.max(0,la+w); q.x+=c*e; q.z-=s*e; } } m.hsd=sd;   // (round you on one side, if you stand in his way)
  const dx=q.x-m.x, dz=q.z-m.z, off=Math.hypot(dx,dz); m.ks.b=false; m.ks.t=6; m.path=null; m.stuck=0; m.tact=0;
  if(q.hid){ if(m.hst!==2){ m.hst=2; doorHome(T); m.hidden=true; m.rig.g.visible=false; } m.x=q.x; m.z=q.z; m.moving=false; return true; } show();
  // (he stood still for a word, or ran from something: after it with long steps, or there already where nobody looks)
  if(off>2.5&&ctrSeen(m.x,m.z,30)){ moveMob(m,q.x,q.z,2.8,dt); hstFloor(m,h); return true; }
  const s=off>0.01&&off<=2.5?Math.min(1,(q.sp+1.3)*dt/off):1; m.x+=dx*s; m.z+=dz*s; m.moving=q.go||s<1; m.speedNow=m.moving?Math.max(1.3,q.sp):0; m.face=s<1?Math.atan2(dx,dz):q.f; hstFloor(m,h);
  if(!m.moving&&q.a&&m.hsi!==q.i){ m.hsi=q.i; m.kact={c:q.a,t:simT+Math.min(q.t,2.4)}; } return true; }

// ---- its door: shut while he is out, barred outside his hours ----
function hstRest(d){ const h=d.h; if(h.kind!=='bank'||d.k!=='front'||!hstC(h)) return false; if(!hstKept(h)) return true; const u=hstU(h); if(u<0) return false; const W=hstSpan(h); return u>W.a+0.6&&u<W.b-1.2; }
// (who stands in the depth of its doorway counts as in the house, and is not past the door)
const hstWithin=h=>player.inHouse===h&&bankLoc(h,player.x,player.z)[1]<hstPlan(h).V+0.15;
const hstBar=d=>d.h.kind==='bank'&&d.k==='front'&&!!hstC(d.h)&&!hstWithin(d.h)&&!hstKept(d.h);
// (who lives over the bank goes in and out by this door too: not while he is out and you are in there, for nobody could know that they come)
const hstHush=h=>h.kind==='bank'&&player.inHouse===h&&hstU(h)>=0;
// somebody left it open: he pulls it to behind him when he goes out, and bars it for the night
function hstDoor(h){ const d=doorsOf(h)[0]; if(!d||!d.man||d.to<0.5) return; const u=hstU(h), a=hstSpan(h).a; if(hstBar(d)||u>0&&u>a+0.5&&u<a+1.7){ d.man=0; d.to=0; } }
// his gate stands open for him, not for you
function hstHold(h){ const C=hstPlan(h).cage, [x,z]=bankLoc(h,player.x,player.z); if(x<C.x-0.3||x>C.x+C.w+0.3||z>C.z+0.38||z<C.z-0.3) return; const p=bankAt(h,x,C.z+0.38); player.x=p[0]; player.z=p[1]; }
// whoever is still in there when it shuts for the night is shown out
function hstPut(h){ HST.put=1; hstShut(); fadeTo(()=>{ HST.put=0; if(!hstWithin(h)) return; const P=bankPlan(h), a=bankAt(h,P.dx,P.v+1.3), y=Math.max(mobFloor(a[0],undefined,a[1],0.35),h.y)+0.1; Object.assign(player,{x:a[0],z:a[1],y,vx:0,vy:0,vz:0,peakY:y,lpx:undefined}); }); }

// ---- the locks ----
// the words of today, two signs for each lock that are in neither place of it (what the master's picks find out)
function hstWords(h){ const k=hstKey(h), D=Math.floor(time), q=HST.w[k]; if(q&&q.D===D) return q; const w=HST.R.map((n,i)=>Array.from({length:n},()=>Math.floor(Math.random()*HST.K[i]))), x=w.map((a,i)=>{ const L=[]; while(L.length<2){ const v=Math.floor(Math.random()*HST.K[i]); if(!a.includes(v)&&!L.includes(v)) L.push(v); } return L; }); return HST.w[k]={D,w,x,id:1+Math.floor(Math.random()*1e9)}; }
// what the lock tells of a pull g at the word w. r: how many signs stand right; with bent picks (t 1) p: one of the rings that do; with the listening horn (2) w: how many more belong elsewhere
function hstSay(w,g,t){ const L=[], C={}; let n=0; w.forEach((v,i)=>{ if(v===g[i]) L.push(i); else C[v]=(C[v]||0)+1; }); g.forEach((v,i)=>{ if(v!==w[i]&&C[v]>0){ C[v]--; n++; } }); return {r:L.length,w:t>1?n:-1,p:t>0&&L.length&&L.length<w.length?L[Math.floor(Math.random()*L.length)]:-1}; }
// why one may not even try: 1 he is there (or just about the door), or it is one's own realm
const hstNo=(h,i)=>{ const c=hstC(h), F=hstF(c); if(!F||rulesFac(F.id)) return 1; const u=hstU(h); if(u<0) return 1; const W=hstSpan(h), r=HST.m[hstK(c)]; return u<W.a||u>=W.b||r&&r.d||i&&!(r&&r.o[0])?1:0; };
// what E is offered at: [the two locks], [the two lids]
function hstOb(h){ const P=hstPlan(h), A=h.bga||[0,0], at=i=>{ const L=hstLock(h,i); return {x:L.x,y:L.y,z:L.z,aim:aimB(L.x,L.z,L.y-0.15,L.y+0.15,0.2,0.1,L.ry)}; }; if(h._ho&&h._ho.P===P){ for(const i of [0,1]) if(h._ho.a[i]!==A[i]){ h._ho.a[i]=A[i]; Object.assign(h._ho.lock[i],at(i)); } return h._ho; } const F=h.y+FLOOR_TOP(), lid=(q,i)=>{ const p=bankAt(h,q.x,q.z); return {kind:'hstlid',i,x:p[0],y:F+q.y,z:p[1],aim:aimB(p[0],p[1],F+Math.max(0.05,q.y-0.45),F+q.y+0.14,0.4,0.3,h.ry+(q.ry||0))}; };
  return h._ho={P,a:[A[0],A[1]],lock:[0,1].map(i=>Object.assign({kind:'hstlock',i},at(i))),lid:[lid(P.till,0),lid(P.trove,1)]}; }
function hstActs(acts){ const h=player.inHouse; if(!h||h.kind!=='bank'||!hstC(h)) return; const P=hstPlan(h), O=hstOb(h), r=HST.m[hstKey(h)], A=h.bga||[0,0], z=bankLoc(h,player.x,player.z)[1], near=(o,l)=>Math.hypot(o.x-player.x,o.z-player.z)<l;
  for(const i of [0,1]){ const G=i?P.gate:P.cage, L=O.lock[i], D=O.lid[i];
    if(!(r&&r.o[i])&&!(A[i]>0.9)&&z>G.z+0.1&&(!i||z<P.cage.z)&&near(L,AIM.near?1.25:1.9)){ if(hstNo(h,i)) acts.push({of:L,key:'',label:'Locked',ok:false}); else acts.push({of:L,key:'E',label:'Crack the lock',say:'Crack the lock',ok:true,bad:1,run:()=>hstOpen(h,i)}); }
    if(r&&r.o[i]&&z<G.z-0.15&&near(D,1.75)){ if(r.t[i]) acts.push({of:D,key:'',label:'Empty',ok:false}); else acts.push({of:D,key:'E',label:'Steal',say:'Steal',ok:true,bad:1,run:()=>hstTake(h,i)}); } } }
// has somebody opened it? (then nobody behind its gates is set down before the door)
const hstFree=h=>{ const r=HST.m[hstKey(h)]; return !!(r&&(r.o[0]||r.o[1])); };
// banished from this realm for life?
const hstEx=fid=>{ const r=lawOf(facById[fid],MY_ID); return !!(r&&r.x); };
// where the small chip tells of it: in that realm's land, and for a minute after
const hstLand=F=>simT<(LAW.xt||0)||ownerAt(player.x,player.z)===F.id||!!barTown(player.x,player.z,F.id);
// nobody at the counter
const hstAway=s=>{ const h=s&&s.in; if(!h||h.kind!=='bank'||!hstC(h)) return false; const u=hstU(h); return u>0.5&&u<HST.W-0.4; };

// ---- asked and answered: the host alone knows the words and says what is taken ----
const hstTo=(uid,d)=>{ if(uid===MY_ID) hstTold(d); else net.toPeer(uid,Object.assign({t:'hst'},d)); };
function hstTell(c,d){ d.op='hst'; d.k=hstK(c); d.n=kit('pick'); if(net.guest()) net.req(d); else hstDo(d,MY_ID); }
function hstDo(d,uid){ const me=uid===MY_ID, e=me?player:avByUid(uid), c=hstBy(String(d.k||'')), h=c&&c.bank; if(!e||!h) return; const F=hstF(c), i=d.i?1:0, k=hstK(c), r=HST.m[k], by=(p,l)=>Math.hypot(e.x-p.x,e.z-p.z)<l;
  if(d.a==='seen'){ if(!me&&F&&F.ruler!==uid&&by(h,16)){ hstBan(F,uid); MP.facSent.delete(F.id); net.toPeer(uid,{t:'law',f2:F.id,k:3}); } return; }
  if(d.a==='back'){ const g=KEEP.got[d.f]; if(casFind(d.f)&&g&&g[2]===uid) delete KEEP.got[d.f]; return; }
  const u=hstU(h), W=u>=0&&hstSpan(h), O=hstOb(h), no=()=>hstTo(uid,{a:'no',k,i}); if(!F||F.ruler===uid) return no();
  if(d.a==='take'){ if(!r||!r.o[i]||r.t[i]||!by(O.lid[i],3.5)) return no(); r.t[i]=1; const L=hstLoot(c,i), f=i&&HST.FINDS.find(q=>casFind(q)&&!KEEP.got[q]); if(i&&!f) for(const q in L) L[q]*=3; hstTo(uid,{a:'loot',k,i,c:L,f:f||0}); if(f) findGive(f,uid); return; }
  if(!W||u<W.a-1||u>=W.b+1||r&&(r.d||r.o[i])||i&&!(r&&r.o[0])||!by(O.lock[i],3)) return no();
  const w=hstWords(h), n=HST.R[i], t=clamp(d.n|0,0,3), g=d.g; if(d.a==='at') return hstTo(uid,{a:'at',k,i,id:w.id,x:t>2?w.x[i]:[]});
  if(d.a!=='pull'||!Array.isArray(g)||g.length!==n||!g.every(v=>Number.isInteger(v)&&v>=0&&v<HST.K[i])) return; if(!me){ const now=performance.now(); if(now-(HST.last[uid]||0)<900) return no(); HST.last[uid]=now; }
  const s=hstSay(w.w[i],g,t); if(s.r===n) hstRec(k).o[i]=1; hstTo(uid,{a:'said',k,i,id:w.id,g,r:s.r,w:s.w,p:s.p}); }
// coins for the town's size and a little silver; gold, where nothing rare is left three times as much of both
function hstLoot(c,i){ const R=hstDice(c,Math.floor(time)+900), s=Math.max(0,['town','city','grand','empire'].indexOf(c.kind)); return i?{gold:10+4*s,silver:4+2*s}:{coins:Math.round(HST.COIN[c.kind]*(0.94+0.12*R())),silver:2+s}; }
const hstTake=(h,i)=>{ sfx('chest'); { const R=player.rig; if(R&&R.model){ R.shotClip='PickUp_Table'; player.swing=1; setTimeout(()=>{ R.shotClip=null; },420); } } hstTell(hstC(h),{a:'take',i}); };
function hstTold(d){ const P=HST.P, on=P&&P.k===d.k&&P.i===d.i; if(d.a==='no'){ if(on) P.w=0; return; }
  if(d.a==='loot'){ const L={}; for(const q of ['coins','silver','gold']){ const n=Math.min(2000,Math.floor(+(d.c||{})[q]||0)); if(n>0) L[q]=n; } let j=0; for(const q in L){ setTimeout(()=>give(q,L[q]),220+(j++)*150); HEAT.hot[q]=(HEAT.hot[q]||0)+L[q]; } HEAT.worth+=goodsWorth(L); if(casFind(d.f)) HEAT.hot['~'+d.f]=1; tally('steal'); const r=hstRec(d.k); r.o[d.i?1:0]=r.t[d.i?1:0]=1; return; }
  const q=HST.kn[d.k+':'+d.i]; if(!q) return; if(q.id!==d.id){ q.id=d.id; q.L.length=0; } if(d.a==='at'){ q.x=Array.isArray(d.x)?d.x.slice(0,2):[]; if(on){ P.x=q.x; P.g.forEach((v,j)=>{ if(P.x.includes(v)){ P.g[j]=hstNext(P,v,1); P.a[j]=P.b[j]=P.g[j]; } }); P.v++; } return; }
  if(d.a!=='said') return; q.L.push({g:d.g,r:d.r,w:d.w,p:d.p}); const won=d.r===HST.R[d.i]; if(won) hstRec(d.k).o[d.i]=1; if(!on) return; P.w=0; P.v++; if(won){ hstSnd('open'); hstShut(); return; } hstSnd('no');
  // (three that were wrong within ten seconds: it rattles, and they come to look)
  const B=HST.bad; B.push(simT); while(B.length&&simT-B[0]>=HST.LOUD[1]-0.05) B.shift(); if(B.length>=HST.LOUD[0]){ B.length=0; hstNoise(P.h); } }

// ---- seen, heard, found out ----
function hstBan(F,uid){ if(!F.law||typeof F.law!=='object') F.law={}; F.law[uid]={w:0,b:LAW_S,x:1}; }
// is this one behind the fence?
const hstIn=(h,e)=>{ const P=hstPlan(h), [x,z]=bankLoc(h,e.x,e.z); return Math.abs(x)<P.U&&z>-P.v&&z<P.cage.z-0.25&&!(x<P.sx+0.1&&z>P.st-0.1)&&Math.abs((e.y||0)-h.y)<3; };
function hstCaught(h,W){ const c=hstC(h), F=hstF(c); HST.see=0; HST.q=2; hstShut(); if(!F||rulesFac(F.id)) return; for(const m of W) knGive(m,-2); HEAT.fac=F.id; HEAT.c=c; const l=m=>Math.hypot(m.x-player.x,m.z-player.z); W=W.slice().sort((a,b)=>l(a)-l(b));
  if(net.guest()){ LAW.wit=W.slice(0,6); hstTell(c,{a:'seen'}); return; } hstBan(F,MY_ID); lawDone(3,F,c,W); }
// banished (lawDone): cast out, if one belonged to that realm; the large word, once; the watch is after you
function hstOut(F){ if(player.fac===F.id){ player.fac=null; F.standing=0; setRigColors(player.rig,null); } LAW.life=1; LAW.xt=simT+60; banner('Banished',F.name,'bad'); hunt23(); LAW.life=0; }
// a stolen find goes back with the rest (takeBack)
function hstBack(){ for(const k in HEAT.hot) if(k[0]==='~'){ const f=k.slice(1); if(colony&&colony.finds) colony.finds=colony.finds.filter(q=>q!==f); if(net.guest()) net.req({op:'hst',a:'back',k:HEAT.c?hstK(HEAT.c):'',f}); else if(KEEP.got[f]) delete KEEP.got[f]; } }
function hstNoise(h){ const c=hstC(h), P=bankPlan(h), a=bankAt(h,P.dx,P.v+1.2); hstSnd('rattle'); lawLook(); let b=null, bd=30; for(const m of c.folk){ if(m.dead||m.hidden||m.pose||m.kp||m.tk||m.threat||m.nw||m.hsv||m.st27||['guard','keeper','child'].includes(m.job)) continue; const d=Math.hypot(m.x-a[0],m.z-a[1]); if(d<bd){ bd=d; b=m; } } if(b) b.hsv={h,k:0,t:0,L:cityRoute(c,b.x,b.z,a[0],a[1]),i:0}; }
// somebody heard it: to the door, a look inside, and on with their day
function hstCome(m,dt){ const V=m.hsv, h=V.h, P=bankPlan(h), step=(x,z)=>{ const a=bankAt(h,x,z), dx=a[0]-m.x, dz=a[1]-m.z, l=Math.hypot(dx,dz), s=Math.min(l,1.5*dt); if(l>0.02){ m.x+=dx/l*s; m.z+=dz/l*s; m.face=Math.atan2(dx,dz); } m.moving=l>0.05; m.speedNow=1.5; hstFloor(m,h); return l; }; V.t+=dt; m.tact=0;
  if(V.k===0){ const a=V.L[V.i], e=V.i===V.L.length-1; if(!a||V.t>30){ m.hsv=null; return false; } if(Math.hypot(a.x-m.x,a.z-m.z)<(e?0.5:1.1)||m.stuck>1.5){ m.stuck=0; if(e){ V.k=1; V.t=0; } else V.i++; return true; } moveMob(m,a.x,a.z,2.3,dt); return true; }
  if(V.k===1){ const d=doorsOf(h)[0]; if(d) doorPass(d,0.9); if(step(P.dx,P.v-0.28)<0.06||V.t>4){ V.k=2; V.t=0; } return true; }
  if(V.k===2){ m.moving=false; m.face=h.ry+Math.PI+0.5*Math.sin(V.t*1.5); hstFloor(m,h); const d=doorsOf(h)[0]; if(d) doorPass(d,0.6); if(V.t>4.2){ V.k=3; V.t=0; } return true; }
  if(step(P.dx,P.v+1.5)<0.06||V.t>5){ m.hsv=null; m.path=null; m.goal=null; m.waitT=0.5; delete m.perch; } return true; }
// whoever keeps the town's money finds it out: a cry, the bell, and it is talked of. On every page for itself
function hstCry(c,r){ const h=c.bank, m=c.folk.find(hstIs); if(m){ say23(m,r.t[0]||r.t[1]?'Robbed!':'Thieves!',4); sfxAt('shout',m.x,m.z,1); } bellRing(c); chron('','The bank of '+cityName(c)+(r.t[0]||r.t[1]?' was robbed':' was broken into'),(hstF(c)||{}).color); }
// for three days somebody stands guard before its strongroom
function hstGuard(c){ const h=c.bank, r=HST.m[hstK(c)], G=c.folk.find(m=>m.hsg&&!m.dead), n=Math.round(100*(h.w+h.d)); if(!(r&&r.d)||G&&G.hsg!==n){ if(G&&!ctrSeen(G.x,G.z,13)){ G.dead=true; scene.remove(G.rig.g); } return; } if(G||!c.spawned||!c.folkFac||!folkOk()) return; const g=hstPlan(h).gate, L=[g.x-0.5,g.x+g.w+0.5,g.x+g.w/2].map(x=>bankAt(h,x,g.z+0.72)), p=L.find(q=>!colsHit(q[0],q[1],0.3))||L[2]; if(ctrSeen(p[0],p[1],13)&&simT>KPR.free) return;
  const t=performance.now(), m=folkAs(folkSeed(c,900),()=>makeCitizen(c,'guard',c.folkFac,p[0],p[1],null)); m.hsg=n; m.post={x:p[0],z:p[1],face:h.ry}; m.face=m.faceS=h.ry; m.perch=h.y+FLOOR_TOP(); m.y=mobY(m); c.folk.push(m); appearMade(t); }

// ---- its clockwork: once a second which banks are near and what has come due; every frame only those ----
function hstTick(dt){ if(!player) return; if(Math.abs(time-HST.at)>0.05) HST.leap=time; HST.at=time; HST.t-=dt; if(HST.t<=0){ HST.t=1; const N=HST.N; N.length=0; for(const c of CITIES){ const h=c.bank; if(h&&Math.abs(h.x-player.x)<60&&Math.abs(h.z-player.z)<60) N.push(c); } for(const k in HST.m) hstDue(k); for(const c of N){ hstGuard(c); hstDoor(c.bank); }
    const h=player.inHouse; if(h&&h.kind==='bank'&&!HST.put&&player.alive&&hstC(h)&&hstNight(h)&&hstWithin(h)) hstPut(h); } for(const c of HST.N) hstNow(c,dt); if(HST.P) hstDraw(dt); }
function hstDue(k){ const r=HST.m[k], c=hstBy(k), h=c&&c.bank; if(!h) return; if(!net.guest()){
    // (the gates stay as they were left till he is back and nobody is behind them any more)
    if(!r.d){ const u=hstU(h); if(u<0||u>=hstSpan(h).b+1.2) r.d=time; } else if(r.o[0]||r.o[1]){ if(!hstIn(h,player)&&!net.avatars.some(a=>a.alive!==false&&hstIn(h,a))) r.o=[0,0]; } if(r.d>time+1||r.d&&time>=r.d+HST.REST){ delete HST.m[k]; return; } }
  if(r.d&&HST.cry[k]!==r.d){ HST.cry[k]=r.d; if(time-r.d<0.03) hstCry(c,r); } }
function hstNow(c,dt){ const h=c.bank, r=HST.m[hstK(c)], u=hstU(h), W=u>=0?hstSpan(h):null, up=W&&(u>W.g[0]&&u<W.g[1]||u>W.g[2]&&u<W.g[3])?1:0, G=h._hg||[0,0,0,0], s=h._hg?1.9*dt:1;
  // (G: how we have set each gate and lid. What stands as we left it is let alone, for the bank's own code moves them too; h.bgw: it is letting somebody through)
  for(let i=0;i<2;i++){ const op=r&&r.o[i], to=op?1:i?0:up, T=r&&r.t[i]?1:0; if(G[i+2]!==T){ G[i+2]=T; (h.bgt||(h.bgt=[0,0]))[i]=T; } if(G[i]===to||!i&&!op&&h.bgw!==undefined) continue; const A=h.bga||(h.bga=[0,0]); if(h._hg&&(to>A[i]?A[i]===0:A[i]===1)){ const L=hstLock(h,i); sfxAt('creak',L.x,L.z,0.45); } G[i]=A[i]=Math.abs(to-A[i])<=s?to:A[i]+(to>A[i]?s:-s); } h._hg=G;
  if(G[0]>0.45&&!(r&&r.o[0])&&player.inHouse===h) hstHold(h); const P=HST.P; if(player.inHouse!==h||!player.alive){ if(P&&P.h===h) hstShut(); return; } if(!P&&!(r&&r.o[0]&&hstIn(h,player))){ HST.see=0; return; } const L=lawOf(hstF(c),MY_ID); if(HEAT.on&&L&&L.x||(HST.q-=dt)>0) return; HST.q=0.12;
  // (he himself, back at his door; anybody else who has you before their eyes a quarter of a second)
  const m=c.folk.filter(hstIs); if(!W||u>=W.b+0.5){ hstCaught(h,m); return; } const E=watchers().filter(q=>!m.includes(q)); if(!E.length) HST.see=0; else if(++HST.see>1) hstCaught(h,E); }

// ---- shared and saved, as the shelves are (stkClean) ----
function hstClean(d){ const o={}, two=a=>[0,1].map(i=>Array.isArray(a)&&a[i]?1:0); if(d&&typeof d==='object') for(const k of Object.keys(d).slice(0,200)) if(/^-?\d{1,7},-?\d{1,7}$/.test(k)&&d[k]&&typeof d[k]==='object') o[k]={o:two(d[k].o),t:two(d[k].t),d:Math.max(0,+d[k].d||0)}; return o; }
function hstReset(d){ HST.m=hstClean(d); HST.w={}; HST.kn={}; HST.last={}; HST.cry={}; HST.bad.length=HST.N.length=0; HST.t=HST.q=HST.see=0; HST.at=-9; HST.sent='{}'; for(const k in HST.m) HST.cry[k]=HST.m[k].d; hstShut(); }
function hstSend(full){ const j=JSON.stringify(HST.m); if(j!==HST.sent||full&&j!=='{}'){ HST.sent=j; mpSend('h',{t:'hst',m:HST.m}); } }

// ---- the three tools, sold over a tavern's bar after dark: only the next of them, and what it is good for ----
const hstDusk=()=>{ const f=time-Math.floor(time); return f>0.54&&f<0.96; };
function hstCards(){ const K=KIT.pick, n=kit('pick'), me=myStep(), o={id:'kit-pick'+n,ic:cic(K.ic),n:K.n[Math.min(n,2)],v:K.fx(Math.min(n+1,3)),pip:[n,3]}; if(n>2) return [Object.assign(o,{st:'own'})]; const S=STEPS[KIT_STEP[n]]; if(me.i<KIT_STEP[n]) return [{id:o.id,ic:o.ic,st:'lock',why:['Rank',S.n],bar:me.pts/S.at}]; return [Object.assign(o,{c:K.c[n],b:'Buy',st:hasCost(K.c[n])?'can':'dear',up:'pick'})]; }

// ---- the lock on the screen ----
// A drum of brass rings between two collars, a bolt that is pulled out at its side, as in the book of Giovanni Fontana (about 1420), on a plate of dark bronze with lines of gold as
// the caskets of Isfahan have (1200): the signs of the word stand in its middle row. Beside it a tablet of wax with the pulls one has made; a candle for the time that is left.
const HSTG=(()=>{ const q=(r,a)=>(12+r*Math.cos(a)).toFixed(2)+' '+(12+r*Math.sin(a)).toFixed(2), rays=(n,r0,r1,w)=>{ let p=''; for(let i=0;i<n;i++){ const a=i/n*6.28319-1.5708; p+='M'+q(r0,a-w)+'L'+q(r1,a)+'L'+q(r0,a+w)+'z'; } return p; }, star=(()=>{ let p='M'; for(let i=0;i<10;i++) p+=(i?'L':'')+q(i&1?4.5:11.6,i*0.628319-1.5708); return p+'z'; })(), d=p=>'<path d="'+p+'"/>', o=(x,y,r,c)=>'<circle'+(c?' class="ho"':'')+' cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  return [o(12,12,4.9)+d(rays(8,6.6,11.6,0.3)), d('M15.6 1.900A10.400 10.400 0 1 0 21.600 16.600 8.600 8.600 0 0 1 15.600 1.900z'), d(star), d('M3.400 18.200h17.200v3.200H3.400zM3.400 16.600 1.800 6.800l5.600 4.400L12 3.400l4.600 7.800 5.600-4.400-1.600 9.800z')+o(1.9,5.6,1.3)+o(22.1,5.6,1.3)+o(12,2.6,1.5),
    o(12,6.3,5.1)+o(12,6.3,2.2,1)+d('M10.700 10.800h2.600V22.800h-2.600zM13 15.200h4.400v2.500H13zM13 19.400h5.400v2.600H13z'), [0,1,2,3,4].map(i=>{ const a=i*1.256637-1.5708; return o((12+6.2*Math.cos(a)).toFixed(2),(12.400+6.2*Math.sin(a)).toFixed(2),4.5); }).join('')+o(12,12.4,2.3,1), d('M1.400 12C5.400 5.600 12.400 5 17 10l5.600-4.600v13.200L17 14c-4.600 5-11.600 4.400-15.600-2z')+o(6.6,10.6,1.3,1),
    d('M6.200 22.400V10.200H4V2.200h3.700v3.200h2.500V2.200h3.600v3.200h2.500V2.200H20v8h-2.200v12.200h-3.700v-4.800a2.100 2.100 0 0 0-4.200 0v4.800z'), d('M12 1.400a2 2 0 0 1 1.900 2.600c3.300 1 5 3.900 5 7.700 0 3.100.7 4.800 2.700 6.300H2.400c2-1.500 2.700-3.200 2.700-6.300 0-3.800 1.700-6.700 5-7.700A2 2 0 0 1 12 1.400zM9.200 19.400h5.600a2.800 2.800 0 0 1-5.600 0z'), d('M4.400 2h15.200c0 6.800-2.200 10.300-5.700 11.500v4.300c2.700.3 4.300 1.600 4.600 4.200h-13c.3-2.600 1.900-3.900 4.600-4.200v-4.300C6.600 12.300 4.400 8.800 4.400 2z'),
    d('M12 .400l2.100 3.400v10.600h4.700V17h-4.700v3.100a2.100 2.100 0 1 1-4.200 0V17H5.200v-2.600h4.700V3.800z'), d('M12 .800l5.300 6.600h-2.500l4.400 5.400h-2.700l4.700 5.600h-7.500v4.600h-3.400v-4.600H2.800l4.700-5.600H4.800l4.400-5.400H6.700z')]; })();
function hstSnd(k){ if(!SND||!SND.ctx||!sndOn()) return; const r=0.94+Math.random()*0.12;
  if(k==='turn'){ sNoise('bandpass',3400*r,0.022,0.07,3); sTone('square',1500*r,1250,0.014,0.012); } else if(k==='pull'){ sNoise('bandpass',1150*r,0.3,0.07,1.4); sTone('triangle',520*r,410,0.07,0.07,0.05); sTone('sine',2350*r,2300,0.22,0.022,0.06); } else if(k==='no'){ sTone('triangle',230*r,150,0.07,0.16); sNoise('bandpass',1700,0.05,0.08,2); }
  else if(k==='open'){ sTone('triangle',190,90,0.13,0.26); sNoise('lowpass',700,0.16,0.2); sTone('sine',1320,1310,0.5,0.05,0.09); sTone('sine',1980,1970,0.6,0.035,0.16); } else for(let i=0;i<6;i++){ sTone('triangle',(420+90*Math.random()),300,0.06,0.17,i*0.055); sNoise('bandpass',1500+900*Math.random(),0.05,0.16,2,i*0.055+0.01); } }
// the next sign of a ring that way: past the two the master's picks have struck out
const hstNext=(P,v,d)=>{ do v=(v+d+P.K)%P.K; while(P.x.includes(v)); return v; };
function hstTurn(j,d){ const P=HST.P; if(!P||P.t>0||P.w>0) return; const v=P.g[j], n=hstNext(P,v,d); P.b[j]+=d>0?(n-v+P.K)%P.K:-((v-n+P.K)%P.K); P.g[j]=n; if(P.s!==j){ P.s=P.sel=j; } P.v++; hstSnd('turn'); }
function hstPull(){ const P=HST.P; if(!P||P.t>0||P.w>0) return; P.t=HST.PULL; P.v++; hstSnd('pull'); }
function hstShut(){ const P=HST.P; if(!P) return; HST.P=null; $('hst').hidden=true; document.body.classList.remove('hsto'); }
function hstOpen(h,i){ const c=hstC(h), k=hstK(c), id=k+':'+i, n=HST.R[i], K=HST.K[i], D=Math.floor(time); if(HST.P&&HST.P.k===k&&HST.P.i===i) return; hstShut(); let q=HST.kn[id]; if(!q||q.D!==D) q=HST.kn[id]={D,L:[],x:[],id:0,g:Array.from({length:n},()=>Math.floor(Math.random()*K))};
  const P=HST.P={h,c,k,i,n,K,q,g:q.g,L:q.L,x:q.x,sel:0,s:-1,a:q.g.slice(),b:q.g.slice(),t:0,w:0,v:1,dv:0,e:0,et:0,at:hstLock(h,i)}; for(const s in keys) keys[s]=false; mouseDown=false; player.vx=player.vz=0; player.build=null; hstDom(P); $('hst').hidden=false; document.body.classList.add('hsto'); aimShut(); hstSnd('turn'); hstTell(c,{a:'at',i}); if(HST.P) hstDraw(0); }
// its keys: a, d, the arrows choose a ring; w, s, up, down and the wheel turn it; e, enter or a click pulls; escape, space or the other button leaves. What opens a page still does
function hstKeyed(c,e){ const P=HST.P; if(!P||e.ctrlKey||e.metaKey||e.altKey||/^(Key[MRKBCHJLIN]|F\d+)$/.test(c)) return false; e.preventDefault(); const go=d=>{ P.sel=P.s=(P.sel+d+P.n)%P.n; P.v++; };
  if(c==='Escape'||c==='Space') hstShut(); else if(c==='KeyA'||c==='ArrowLeft') go(-1); else if(c==='KeyD'||c==='ArrowRight') go(1); else if(c==='KeyW'||c==='ArrowUp') hstTurn(P.sel,1); else if(c==='KeyS'||c==='ArrowDown') hstTurn(P.sel,-1); else if((c==='KeyE'||c==='Enter'||c==='NumpadEnter')&&!e.repeat) hstPull(); return true; }
function hstDom(P){ const n=P.n, X0=150, X1=626, w=(X1-X0)/n, Y=165, st=(id,L,x)=>'<linearGradient id="'+id+'" '+(x||'x1="0" y1="0" x2="0" y2="1"')+'>'+L.map(([o,c])=>'<stop offset="'+o+'" stop-color="'+c+'"/>').join('')+'</linearGradient>', rc=(x,y,w,h,f,r,a)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(r||0)+'" fill="'+f+'" '+(a||'')+'/>', line='fill="none" stroke="#b98f3c"';
  const corner=(x,y,sx,sy)=>'<g transform="translate('+x+' '+y+') scale('+sx+' '+sy+')"><path d="M0 0h58c-3 9-10 11-17 10-2 10-9 13-15 12 2 8-2 15-9 17 1 7-1 14-8 17-2 1-5 2-9 2z" fill="url(#hsg)"/><circle cx="12" cy="12" r="4.200" fill="#16130c"/><circle cx="31" cy="9" r="2.600" fill="#16130c"/><circle cx="9" cy="31" r="2.600" fill="#16130c"/></g>';
  const defs='<defs>'+st('hsr',[[0,'#1d1306'],[0.1,'#4c3210'],[0.28,'#a87a2c'],[0.44,'#e7c36a'],[0.52,'#f4dc98'],[0.6,'#dcb257'],[0.78,'#8d6220'],[0.93,'#3a260b'],[1,'#170e04']])+st('hsq',[[0,'#1a1208'],[0.12,'#3c2a10'],[0.34,'#80602a'],[0.5,'#b2904c'],[0.66,'#7c5c26'],[0.9,'#2e1f0a'],[1,'#120b04']])+st('hsk',[[0,'#0d0c0b'],[0.3,'#3b3a38'],[0.48,'#85827c'],[0.6,'#4c4a47'],[1,'#100f0e']])+st('hsp',[[0,'#39362a'],[0.5,'#242219'],[1,'#15140e']],'x1="0" y1="0" x2="0.35" y2="1"')+st('hsg',[[0,'#e9c873'],[0.5,'#a8802f'],[1,'#5d4215']],'x1="0" y1="0" x2="1" y2="1"')+st('hsw',[[0,'#5b3c20'],[0.5,'#3d2713'],[1,'#26170a']])+st('hsc',[[0,'#b99d66'],[0.45,'#f3e3b6'],[1,'#a98c58']],'x1="0" y1="0" x2="1" y2="0"')+'<clipPath id="hsv">'+rc(X0,62,X1-X0,206,'#000')+'</clipPath></defs>';
  let s='<svg class="hv" viewBox="0 0 1000 330" aria-hidden="true">'+defs;
  // the plate, its lines of gold, its corners; the drum's bed
  s+=rc(92,14,620,302,'#000',16,'opacity=".45"')+rc(96,10,612,302,'url(#hsp)',14)+rc(105,19,594,284,'none',9,'stroke="#b98f3c" stroke-width="2.200"')+rc(111,25,582,272,'none',7,'stroke="#b98f3c" stroke-width=".800" opacity=".7"')+corner(96,10,1,1)+corner(708,10,-1,1)+corner(96,312,1,-1)+corner(708,312,-1,-1);
  for(const y of [38,292]) s+='<path d="M180 '+y+'h416" '+line+' stroke-width="1" opacity=".8"/>'+[0,1,2,3,4,5,6,7,8].map(i=>'<path d="M'+(196+i*48)+' '+(y-6)+'l6 6-6 6-6-6z" fill="#b98f3c"/>').join('');
  s+=rc(X0-26,52,X1-X0+52,226,'#090806',10);
  // the bolt; the rings with their signs; the collars that hold them
  s+='<g class="hb">'+rc(600,Y-15,136,30,'url(#hsk)',4)+rc(722,Y-24,14,48,'url(#hsk)',4)+'</g><g clip-path="url(#hsv)"><g class="hrs">'; for(let j=0;j<n;j++){ const x=X0+j*w; s+='<g class="hr">'+rc((x+1.5).toFixed(1),62,(w-3).toFixed(1),206,'url(#hsq)',3)+'<rect class="hl" x="'+(x+1.5).toFixed(1)+'" y="62" width="'+(w-3).toFixed(1)+'" height="206" rx="3" fill="url(#hsr)"/>'+rc((x+5).toFixed(1),62,2,206,'#2a1b08',0,'opacity=".5"')+rc((x+w-7).toFixed(1),62,2,206,'#2a1b08',0,'opacity=".5"'); for(let k=0;k<P.K;k++) s+='<g class="hs">'+HSTG[k]+'</g>'; s+='</g>'; } s+='</g></g>';
  for(const x of [X0-26,X1+2]){ s+=rc(x,50,24,230,'url(#hsq)',5); for(let i=1;i<5;i++) s+=rc(x+i*4.6,54,1.3,222,'#1a1005',0,'opacity=".55"'); }
  s+='<path d="M'+(X0-22)+' '+(Y-9)+'l16 9-16 9zM'+(X1+22)+' '+(Y-9)+'l-16 9 16 9z" fill="#ffdf8e"/><path d="M'+X0+' '+(Y-39)+'H'+X1+'M'+X0+' '+(Y+39)+'H'+X1+'" stroke="#1a1005" stroke-width="2" opacity=".55"/><g class="hc"><path d="M-13 58 0 46l13 12zM-13 272 0 284l13-12z" fill="#ffdf8e"/></g>';
  // the tablet of wax; the candle on its pan
  s+=rc(742,14,246,300,'#000',10,'opacity=".45"')+rc(740,10,246,300,'url(#hsw)',9)+rc(752,22,222,276,'#15110b',4)+rc(752,22,222,276,'none',4,'stroke="#000" stroke-width="2"')+'<path d="M863 32v256" stroke="#3a3020" stroke-width="1.500"/><g class="ht"></g>';
  s+='<path d="M12 300h64l-8 12H20z" fill="url(#hsk)"/>'+rc(40,262,8,40,'url(#hsk)')+'<g class="hcb"><rect class="hcw" x="28" y="90" width="32" height="176" rx="3" fill="url(#hsc)"/></g><g class="hf"><path d="M44 -2c-1-4 1-6 0-9" stroke="#2a1a0c" stroke-width="2.400" fill="none"/><path class="hfl" d="M44 -44c9 15 12 21 12 28a12 12 0 0 1-24 0c0-7 3-13 12-28z" fill="#ffb43a"/><path class="hfl" d="M44 -27c5 8 6 11 6 15a6 6 0 0 1-12 0c0-4 1-7 6-15z" fill="#fff3c4"/></g></svg><div class="he"></div>';
  const el=$('hst'); el.innerHTML=s; const g=q=>[...el.querySelectorAll(q)]; P.d={R:g('.hr').map(r=>({r,s:[...r.querySelectorAll('.hs')]})),c:el.querySelector('.hc'),b:el.querySelector('.hb'),t:el.querySelector('.ht'),cw:el.querySelector('.hcw'),f:el.querySelector('.hf'),e:el.querySelector('.he'),X0,w,Y,at:P.a.map(()=>NaN),n:-1,sel:-1,bx:-1,cf:-1,ev:-1}; }
// the pulls made, newest last, in two rows of eight: the signs, a gold pin for each that stood right, an open one for each that belongs elsewhere; the ring the picks felt is framed
function hstRows(P){ const L=P.L.slice(-16), z=P.n>3?19.5:23; return L.map((q,i)=>{ const x=758+(i>7?111:0), y=45+(i%8)*32, px=x+P.n*z+5; let s=''; q.g.forEach((v,j)=>{ const X=x+j*z+z/2; s+=(q.p===j?'<rect x="'+(X-z/2+0.6).toFixed(1)+'" y="'+(y-11)+'" width="'+(z-1.2).toFixed(1)+'" height="22" rx="3" fill="#ffd35e" opacity=".95"/>':'')+'<g class="'+(q.p===j?'hw hg':'hw')+'" transform="translate('+(X-8).toFixed(1)+' '+(y-8)+') scale(.667)">'+HSTG[v]+'</g>'; });
    const N=q.r+Math.max(0,q.w); for(let k=0;k<P.n;k++){ const cx=(px+4+(k>>1)*9.5).toFixed(1), cy=y-4.8+(k&1)*9.6; s+=k<q.r?'<circle class="hp" cx="'+cx+'" cy="'+cy+'" r="3.700"/>':k<N?'<circle class="hq" cx="'+cx+'" cy="'+cy+'" r="3"/>':'<circle class="hn" cx="'+cx+'" cy="'+cy+'" r="1.200"/>'; } return s; }).join(''); }
// might somebody see you in a moment? someone near with nothing between, whichever way they look; or on their way to the door
function hstNigh(h){ for(const m of hstC(h).folk){ if(m.hidden||m.pose==='sleep'||m.dead||hstIs(m)) continue; if(m.hsv) return true; const d=Math.hypot(m.x-player.x,m.z-player.z); if(d<13&&Math.abs(m.y-player.y)<2.6&&sightClear(m.x,m.y+1.5,m.z,player.x,player.y+1.2,player.z)) return true; } return false; }
function hstDraw(dt){ const P=HST.P, D=P.d, h=P.h=P.c.bank||P.h, u=hstU(h); if(anyOverlay()||BM.open||!player.alive||player.inHouse!==h||Math.hypot(player.x-P.at.x,player.z-P.at.z)>1.9||u<0||h.bga&&h.bga[P.i]>0.5){ hstShut(); return; }
  if(P.lk&&!locked){ hstShut(); return; } P.lk=locked;   // (the mouse was let go: Esc)
  if(P.t>0){ P.t-=dt; if(P.t<=0){ P.t=0; P.w=3; P.v++; hstTell(P.c,{a:'pull',i:P.i,g:P.g.slice()}); if(HST.P!==P) return; } } else if(P.w>0) P.w=Math.max(0,P.w-dt);
  const k=1-Math.exp(-dt*20); for(let j=0;j<P.n;j++){ const d=P.b[j]-P.a[j]; P.a[j]=Math.abs(d)<0.004?P.b[j]:P.a[j]+d*k; if(D.at[j]===P.a[j]) continue; D.at[j]=P.a[j]; const S=D.R[j].s, cx=D.X0+D.w*(j+0.5), z=Math.min(2.7,D.w/46); for(let i=0;i<P.K;i++){ let a=(i-P.a[j])/P.K; a=(a-Math.round(a))*6.28319; const c=Math.cos(a), e=S[i]; if(c<0.12){ e.style.display='none'; continue; } e.style.display=''; e.setAttribute('transform','translate('+(cx-12*z).toFixed(2)+' '+(D.Y+103*Math.sin(a)-12*z*c).toFixed(2)+') scale('+z.toFixed(3)+' '+(z*c).toFixed(3)+')'); e.style.opacity=P.x.includes(i)?0.13:(0.35+0.65*c*c).toFixed(2); } }
  if(P.dv!==P.v){ P.dv=P.v; if(D.sel!==P.sel){ D.sel=P.sel; D.R.forEach((r,j)=>r.r.classList.toggle('on',j===P.sel)); D.c.setAttribute('transform','translate('+(D.X0+D.w*(P.sel+0.5)).toFixed(1)+' 0)'); } if(D.n!==P.L.length||P.L.length>16){ D.n=P.L.length; D.t.innerHTML=hstRows(P); } for(let j=0;j<P.n;j++) D.at[j]=P.x.length&&!D.xs?NaN:D.at[j]; D.xs=P.x.length; D.c.style.opacity=P.t>0||P.w>0?0.25:1; }
  const s=P.t>0?HST.PULL-P.t:P.w>0?HST.PULL:-1, bx=s<0?0:Math.round(26*Math.min(1,s/0.28)*10+(s>0.3?3*Math.sin(s*34):0))/10; if(bx!==D.bx){ D.bx=bx; D.b.setAttribute('transform','translate('+bx+' 0)'); }
  const W=hstSpan(h), cf=Math.round(clamp((W.b-u)/(W.b-W.a),0,1)*176); if(cf!==D.cf){ D.cf=cf; D.cw.setAttribute('y',266-cf); D.cw.setAttribute('height',cf); D.f.setAttribute('transform','translate(0 '+(266-cf)+')'); }
  P.et-=dt; if(P.et<=0){ P.et=0.2; P.e=HST.see>0?2:hstNigh(h)?1:0; if(P.e!==D.ev){ D.ev=P.e; D.e.className='he e'+P.e; D.e.innerHTML=P.e?EYE23.open:EYE23.shut; } } }
