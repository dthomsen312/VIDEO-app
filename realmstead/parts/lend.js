// ================= could you lend a hand (edits211) =================
// (docs/community.md, slice 7; the owner, 27 December: "A vibrant and almost real sense of community") Nobody in a town ever wanted anything of
// you but what hangs on the notice board. Now, now and then, one of them does. Help, and they press two coins or a loaf on you and know you from then
// on (known.js); walk on, and somebody sees to it without you, and you have lost nothing.
// - 'apples': a basket tips before you and five apples roll over the lane: E on each (or on whoever lost them);
// - 'sack': too heavy for one: E to take it up in both your arms (player.load), they walk ahead of you to a door, E to set it down beside it;
// - 'child': one who has lost their mother or father runs up to you: E, and they come along; the compass shows where whoever they miss stands and calls.
// One at a time, in the town you are in, by day, while you are on foot, at peace with it and nobody is after you (lendFree). The first soon after you
// first come into a town, the next 90 to 150 seconds after the last is over; six a day at most, no kind twice (pth().lnd=[day, how many, which kinds]).
// Two in three come from somebody who does not know you, the rest from a friend. Nothing appears before your eyes: whoever it will be takes up their
// basket or sack out of your sight and comes your way with it (`come`). Townspeople are each page's own, so all of it is too.
// They ask without a word: a hand raised to you, a glance at what it is about, a hand again (lendAsk). Whoever asks, waits or is missed stands in nobody's way (lendRoom).
// LND.a is the one there is now: {k: kind, m: who asks, w: who thanks you, s: 'come', 'tip', 'ask', 'with', 'meet', 'thank' or 'others', t: since when,
// L: its things {s: 'in', 'fall', 'lie', 'up' (apples), 'arms', 'yours', 'set', 'lie' (a sack), m, g, mesh: what is drawn (the light on what you look at takes g: hiGather)}}
const LND={a:null,t:4,q:0,old:[],left:[],K:['apples','sack','child'],all:['apples','sack','child'],mat:null,mov:null}, LN_THANK=['Bless you!','You are very kind.','Thank you, friend.'];
KN_ADD.help=[2,128];
const _lnV=new THREE.Vector3(), _lnQ=new THREE.Quaternion(), _lnA=new THREE.Vector3(), lnFar=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

function lendFree(c){ const P=player, h=time-Math.floor(time); return !!(c&&c.spawned&&c.folkFac&&!c.inn&&P.alive&&!INTRO.on&&!P.riding&&!P.inHouse&&!P.inKeep&&!P.swimming&&!P.climbing&&!P.gliding&&!P.sit&&!P.build&&h>dayMorn()+0.01&&h<0.42&&!hostileToPlayer(c.folkFac)&&!barred(MY_ID,c.folkFac)&&!mobs.some(m=>!m.dead&&(m.enemy===P||m.chasing>0)&&Math.abs(m.x-P.x)+Math.abs(m.z-P.z)<70)); }
function lendDay(){ const p=pth(), d=Math.floor(time); if(!Array.isArray(p.lnd)||p.lnd[0]!==d) p.lnd=[d,0,0]; return p.lnd; }
const lendCan=(m,kid)=>!m.dead&&!m.hidden&&!m.pose&&!m.kp&&(m.job==='child')===!!kid&&m.job!=='keeper'&&!!knKey(m)&&!m.tk&&!m.greet&&!m.wb&&!m.lnd&&!m.enemy&&!m.threat&&!(m.hurt>0)&&!m.lan&&!(m.waitT>200), lendHolds=(m,b)=>((m.rig.look&&m.rig.look.parts)||[]).some(p=>p.bone===b);
// off with whatever they were at
function lendLoose(m){ dayUp(m); if(m.at&&m.at.by===m) m.at.by=null; Object.assign(m,{at:null,path:null,pi:0,waitT:0,atWork:false,tact:0,gm:null,kact:null,stuck:0,poseB:null,sitF:null,back:false,moving:false}); }
// what they carry has changed: a figure lent to them is handed back first
function lendGear(m){ if(m.ppl) pplTake(m.ppl); for(const q of m.pplGear||[]) if(q.mesh.parent) q.mesh.parent.remove(q.mesh); m.pplGear=null; m.ck=null; }
// a scanned thing standing loose in the open (opacity 0: it moves, edits142)
function lendMats(){ if(!LND.mat) for(const o of [1,0]){ const w=toonMat({map:FURN.col.value,opacity:o}); w.onBeforeCompile=FURN_WILD; w.customProgramCacheKey=()=>'furnWild'; w.userData={uTint:{value:new THREE.Vector3(1,1,1)}}; LND[o?'mat':'mov']=w; } }
function lendCount(a){ const D=lendDay(); D[1]++; D[2]|=1<<LND.all.indexOf(a.k); }

// who asks next: somebody you do not see now, sixteen metres off and more, the nearest first, whom you know once in three times; one kind after another
// till one can begin. Gives the seconds till the next try
function lendBegin(c){ const D=lendDay(), P=player; if(D[1]>=6) return 60; const K=LND.K.filter(k=>!(D[2]>>LND.all.indexOf(k)&1)); if(!K.length) return 60; const pal=Math.random()<1/3;
  while(K.length){ const k=K.splice((Math.random()*K.length)|0,1)[0], kid=k==='child', far=k==='sack'?55:85; let b=null, bs=1e5;
    for(const m of c.folk){ if(!lendCan(m,kid)||!kid&&lendHolds(m,'handL')||k==='sack'&&(lendHolds(m,'handR')||m.toolMesh)) continue; const d=lnFar(m,P), w=knWarm(m); if(w<0||d<16||d>far||d<34&&lendView(m.x,m.z,35)) continue; const s=d+(w>=4===pal?0:40)+(lendHolds(m,'handR')?25:0); if(s<bs){ bs=s; b=m; } }
    if(!b) continue; const a={k,m:b,w:b,c,t:0,s:'come',n:0,L:[],re:0,goal:null,idle:0,nb:null,bt:0}; lendMats(); if(!LNK[k].begin(a)) continue; LND.a=a; b.lnd=a; lendLoose(b); return 0; }
  return 3; }

// ---- where there is room ----
// Not before a door or a counter, on the wagons' way, in the gap where a trader goes, on the ground before a hitching rail, by a bench or a bed of herbs
// (tthKeep knows them: [x, z, how far] by threes, 0.42 being where people walk: w asks for a place clear of that too), in no wall, and nothing there that
// holds you. Worked out once round (x0,z0), then asked of a place: (x, z, how wide, w)
function lendRoom(c,x0,z0,R){ const K=tthKeep(c,x0,z0,R), T=tthNear(x0,z0,R+5), f=(x,z,r,w)=>{ for(let i=0;i<K.length;i+=3){ const q=K[i+2]+r, a=K[i]-x, b=K[i+1]-z; if(a*a+b*b<q*q&&(w||K[i+2]!==0.42)) return false; }
    for(const p of T){ const a=x-p.x, b=z-p.z, n=Math.sin(p.ry), e=Math.cos(p.ry), v=a*n+b*e; if(v>-0.15-r&&v<TTH.D+1.2+r&&Math.abs(a*e-b*n)<tthWide(p)+r) return false; } return lendBare(x,z,r)&&!footHit(c,x,z,r); }; f.x=x0; f.z=z0; return f; }
// nothing that holds you: what stands in a town, and the rails, troughs and tied horses, which are in a list of their own
function lendBare(x,z,r){ if(colsHit(x,z,r)) return false; const L=TTH.g.get(tthCell(x,z)); if(L) for(const w of L) if(colHit(w,x,z,r)) return false; return true; }
// where they are now, on their way or at its end: what is known round it, if there is room
function lendHere(a,m){ if(!a.ok||Math.hypot(a.ok.x-m.x,a.ok.z-m.z)>8.5) a.ok=lendRoom(a.c,m.x,m.z,15); return a.ok(m.x,m.z,0.28,m.path&&m.pi<m.path.length)?a.ok:null; }
// the nearest place to this one where somebody can stand
function lendAside(c,x,z){ const ok=lendRoom(c,x,z,7), y=mobFloor(x,undefined,z,0.4); for(const w of [1,0]) for(const r of [0,0.7,1.4,2.1,2.8,3.6]) for(let i=0;i<(r?10:1);i++){ const p=x+Math.sin(i*0.6283)*r, q=z+Math.cos(i*0.6283)*r; if(ok(p,q,0.35,w)&&Math.abs(mobFloor(p,undefined,q,0.4)-y)<0.3&&!wallBetween(x,y+0.6,z,p,y+0.6,q)) return {x:p,z:q}; } return null; }

// a place before you where all of it can be seen: five to fifteen metres off, as near nine as may be, the way you look (or walk); beside the way sooner than on it
function lendSpot(a){ const P=player, c=a.c, f=KNW.sp>0.7?[KNW.fx,KNW.fz]:[Math.sin(cam.yaw),Math.cos(cam.yaw)], l=Math.hypot(f[0],f[1])||1, L=[]; let b=null, bs=1e9;
  for(const n of c.nodes){ if(n.lot||Math.abs(n.x-P.x)+Math.abs(n.z-P.z)>24) continue; for(let i=0;i<17;i++){ const q=i?i<9?1.5:2.4:0, x=n.x+Math.sin(i*0.7854)*q, z=n.z+Math.cos(i*0.7854)*q, dx=x-P.x, dz=z-P.z, d=Math.hypot(dx,dz); if(d<5||d>15) continue; const k=(dx*f[0]+dz*f[1])/(d*l); if(k>0.55) L.push([Math.abs(d-9)+6*(1-k),x,z]); } }
  if(!L.length) return null; L.sort((p,q)=>p[0]-q[0]); const ok=a.ok=lendRoom(c,P.x+f[0]/l*8,P.z+f[1]/l*8,15);
  for(let i=0;i<L.length&&i<90;i++){ const [s,x,z]=L[i]; if(s>=bs) break; const w=ok(x,z,0.4,1); if(!w&&(b&&s+5>=bs||!ok(x,z,0.45))) continue; const g=mobFloor(x,undefined,z,0.4); if(Math.abs(g-P.y)>1.3||wallBetween(P.x,P.y+1.5,P.z,x,g+0.7,z)) continue; b={x,z}; if(w) break; bs=s+5; }
  return b; }
// before your eyes, and how far from *you* (`ctrSeen` measures from the camera: with the view behind your back whoever stood 9 m before you was too far off, and never asked)
const lendView=(x,z,d)=>Math.hypot(x-player.x,z-player.z)<d&&ctrSeen(x,z,999);
const lendSees=(m,d)=>lendView(m.x,m.z,d)&&!wallBetween(player.x,player.y+1.5,player.z,m.x,m.y+0.8,m.z);
function lendGo(a,m,x,z){ m.path=cityRoute(a.c,m.x,m.z,x,z); m.pi=0; m.stuck=0; }
function lendWalk(m,dt,v){ const p=m.path&&m.path[m.pi]; if(!p){ m.moving=false; return false; } const P=player, l=Math.hypot(p.x-m.x,p.z-m.z), end=m.pi>=m.path.length-1; if(l<(end?0.35:0.8)||m.stuck>2||l<1.9&&Math.hypot(p.x-P.x,p.z-P.z)<1){ m.pi++; m.stuck=0; return true; } lendStep(m,p.x,p.z,v,dt); return true; }
// straight there, and round you should you stand in the way: they would walk against you without end
function lendStep(m,x,z,v,dt){ const P=player, dx=x-m.x, dz=z-m.z, l=Math.hypot(dx,dz)||1, ux=dx/l, uz=dz/l, px=P.x-m.x, pz=P.z-m.z, f=px*ux+pz*uz, s=px*uz-pz*ux; if(f>0&&f<2&&f<l+0.5&&Math.abs(s)<0.8){ let e=s>0?-1.15:1.15; if(colsHit(P.x+uz*e,P.z-ux*e,0.35)) e=-e; x=P.x+uz*e; z=P.z-ux*e; } moveMob(m,x,z,v,dt); }
function lendFace(m,o){ m.moving=false; m.speedNow=0; m.face=Math.atan2(o.x-m.x,o.z-m.z); }

// ---- how they ask ----
// a hand raised to you, called out every other time; a glance at what it is about (LNK look), and to you again. m.lh: when the hand went up
function lendAsk(a,m){ const k=knHand(m); m.lh=simT; a.hn=(a.hn||0)+1; if(!k){ knDo(m,'nod'); return; } m.greet={k:'hail',t:0,T:GRK.hail.T,a:k}; GREET.L.push(m); if(a.hn&1) knCall(m); }

// ---- apples ----
// the basket, as it hangs from their hand now; and an apple's place in it
function lendBask(a){ const q=pplGear(a.m).find(q=>q.mesh.geometry===armGeo('basketE')); return q?q.mesh:null; }
const LN_IN=[[0,-0.222,0.076],[0.054,-0.222,0],[0,-0.222,-0.076],[-0.054,-0.222,0],[0,-0.166,0.008]];
function lendIn(a,q){ const B=lendBask(a), p=LN_IN[q.i]; q.s='in'; q.m.material=LND.mov; if(B&&q.m.parent!==B) B.add(q.m); q.m.position.set(...p); q.m.quaternion.setFromAxisAngle(_knV[0].set(1,0,0.3*q.i).normalize(),q.i*0.4); }
function lendHand(a){ const B=lendBask(a), m=a.m; if(B&&m.ppl){ B.getWorldPosition(_lnV); _lnV.y-=0.17; if(Math.hypot(_lnV.x-m.x,_lnV.z-m.z)<1.2) return _lnV; } const f=m.faceS===undefined?m.face:m.faceS; return _lnV.set(m.x+0.28*Math.cos(f),m.y+0.6,m.z-0.28*Math.sin(f)); }
// where the five come to lie: on free ground round them, each apart from the others, off the ways people walk if there is room beside them
function lendFloor(m,ok){ const L=[]; for(let i=0;i<70&&L.length<5;i++){ const w=Math.random()*6.283, r=0.95+2.3*Math.random(), x=m.x+Math.sin(w)*r, z=m.z+Math.cos(w)*r; if(!ok(x,z,0.14,i<45)||Math.hypot(x-player.x,z-player.z)<1||L.some(q=>Math.hypot(q[0]-x,q[2]-z)<0.6)) continue; const y=mobFloor(x,undefined,z,0.3); if(Math.abs(y-m.y)>0.3||wallBetween(m.x,m.y+0.5,m.z,x,y+0.25,z)) continue; L.push([x,y,z]); } return L.length<5?null:L; }
// out of the basket to the ground, twice up from it, rolled out and still; and back again in a bow
function lendFly(a,q){ const t=Math.max(0,q.t), at=(x,y,z)=>q.m.position.set(x,y,z).sub(_lnA.set(0,0.0418,0).applyQuaternion(q.m.quaternion));
  if(q.s==='fall'){ const u=Math.min(1,t/q.T), s=1-(1-u)*(1-u), dx=q.x-q.x0, dz=q.z-q.z0, l=Math.hypot(dx,dz)||1, h=q.r0?0:t<0.36?(q.y0-q.y)*(1-t*t/0.1296):t<0.62?0.1*(1-Math.pow((t-0.49)/0.13,2)):t<0.78?0.035*(1-Math.pow((t-0.7)/0.08,2)):0;
    if(q.t<0) return; _lnQ.setFromAxisAngle(_lnA.set(dz/l,0,-dx/l),s*l/0.043); if(q.r0) _lnQ.multiply(q.r0); q.m.quaternion.copy(_lnQ); at(q.x0+dx*s,q.y+Math.max(0,h),q.z0+dz*s);
    if(u>=1){ const g=q.y-0.043; q.s='lie'; q.m.material=LND.mat; q.aim=aimB(q.x,q.z,g-0.04,g+0.26,0.2,0.2,0); } }
  else { const H=lendHand(a), u=Math.min(1,t/0.55), e=u*u*(3-2*u); at(lerp(q.x,H.x,e),lerp(q.y,H.y+0.05,e)+0.55*4*u*(1-u),lerp(q.z,H.z,e)); if(u>=1){ sfxAt('wood',a.m.x,a.m.z,0.25); lendIn(a,q); } } }
// whoever walks into one (you, or those of a.nr, who are about) sends it rolling a step further: nobody goes through it
function lendKick(a){ for(const w of a.nr||[]) if(w.moving&&!w.dead) for(const q of a.L){ if(q.s!=='lie') continue; const dx=q.x-w.x, dz=q.z-w.z; if(dx*dx+dz*dz>0.07||Math.abs(q.y-w.y)>0.4) continue; const f=Math.atan2(dx,dz), l=rand(0.5,0.9); for(const e of [0,0.6,-0.6,1.3,-1.3]){ const x=q.x+Math.sin(f+e)*l, z=q.z+Math.cos(f+e)*l, y=mobFloor(x,undefined,z,0.3)+0.043; if(!lendBare(x,z,0.12)||Math.abs(y-q.y)>0.1||wallBetween(q.x,q.y+0.1,q.z,x,y+0.1,z)) continue;
    Object.assign(q,{s:'fall',t:0,T:0.55+l*0.6,x0:q.x,y0:q.y,z0:q.z,x,y,z,aim:null,r0:q.m.quaternion.clone()}); q.m.material=LND.mov; break; } } }
function lendUp(q){ q.s='up'; q.t=0; q.m.material=LND.mov; q.aim=null; q.by=null; }
function lendPick(a,q){ if(q.s!=='lie') return; const R=player.rig; lendUp(q); a.idle=0; a.n++; sfx('rustle',0.7); if(R&&R.model){ R.shotClip='PickUp_Table'; player.swing=1; setTimeout(()=>{ R.shotClip=null; },420); } }
// a neighbour and the one whose it is, each with the nearest that nobody has gone to yet: there, down on a knee, and into the basket with it
function lendHelp(a,m,dt){ const W=m===a.m?a.w0||(a.w0={}):a.w1||(a.w1={}); let q=W.q; if(q&&q.s!=='lie') q=W.q=null; if(!q){ let bd=1e9; for(const o of a.L){ if(o.s!=='lie'||o.by&&o.by!==m) continue; const d=lnFar(o,m); if(d<bd){ bd=d; q=o; } } W.q=q; W.t=0; if(q) q.by=m; }
  if(!q){ lendFace(m,m===a.m?a.nb||player:a.m); return; } if(m===a.m&&a.nb&&a.t<4){ lendFace(m,a.nb); return; }
  if(lnFar(q,m)>0.62&&!(m.stuck>1.5)){ moveMob(m,q.x,q.z,1.8,dt); return; } lendFace(m,q); if(!W.t) m.kact={c:'Farm_Harvest',t:simT+1.15}; W.t+=dt; if(W.t>1.1){ lendUp(q); W.q=null; W.t=0; m.stuck=0; } }

// ---- a sack ----
// lying across somebody's arms or standing on the ground: its middle is the group's own
function lendSack(){ const M=new THREE.Mesh(furnGeo('sack'),LND.mov), G=new THREE.Group(); M.position.y=-0.3087; M.castShadow=M.receiveShadow=true; G.add(M); G.M=M; G.rotation.order='YXZ'; scene.add(G); return G; }
// beside a home's door, against its wall, where it is out of the way; w: where whoever leads you waits, beyond it, so that the door and the way to it stay free
function lendSill(c,h){ const D=houseDoor(h); if(!D) return null; const W=(x,z)=>{ const p=rotL(h.x,h.z,h.ry,x,z); return {x:p[0],z:p[1]}; }, o=W(D.dx,h.d/2+1), ok=lendRoom(c,o.x,o.z,5.5); for(const s of [1,-1]) for(const e of [0.62,0.85,1.1]){ const q=W(D.dx+s*(D.dw/2+e),h.d/2+0.42), y=mobFloor(q.x,undefined,q.z,0.3); if(!ok(q.x,q.z,0.2)) continue;
    for(const [u,v] of [[0.95,0.7],[0.8,1.2],[0.3,1.7]]){ const w=W(D.dx+s*(D.dw/2+e+u),h.d/2+v); if(ok(w.x,w.z,0.3)&&Math.abs(y-mobFloor(w.x,undefined,w.z,0.3))<0.3) return {x:q.x,z:q.z,wx:w.x,wz:w.z,ry:h.ry}; } } return null; }
// to which door: their own, if it is no further from where they are going than you would carry a sack, else one some twenty-six metres off; one house looked at each time
function lendDoor(a){ const g=a.goal, own=a.m.nm&&a.m.nm.home; if(a.dg!==g){ a.dg=g; a.to=null; const L=a.dq=[]; for(const h of a.c.houses){ if(h.kind!=='house'||!h.door) continue; const d=Math.hypot(h.door.x-g.x,h.door.z-g.z); if(d>16&&d<44) L.push([Math.abs(d-26)-(own&&h.x===own.x&&h.z===own.z?60:0),h]); } L.sort((p,q)=>p[0]-q[0]); } if(!a.to&&a.dq.length) a.to=lendSill(a.c,a.dq.shift()[1]); }
// how it goes with somebody's arms: between their hands, across the chest
function lendHug(G,M,g,ry){ const I=M.B.idx, a=M.bones[I.hand_l].getWorldPosition(_lnV), b=M.bones[I.hand_r].getWorldPosition(_lnA), s=g.scale.x||1, dy=a.y-b.y, sn=Math.sin(ry), cs=Math.cos(ry); G.position.set((a.x+b.x)/2-sn*0.03,(a.y+b.y)/2+0.12*s,(a.z+b.z)/2-cs*0.03); G.rotation.set(0,ry,Math.PI/2+clamp(dy*1.6,-0.25,0.25)); G.scale.setScalar(s); }
// (once everybody has been posed)
function lendDraw(){ const a=LND.a, q=a&&a.k==='sack'?a.L[0]:null; if(!q) return; const G=q.m, m=a.m, P=player; let ly=0;
  if(q.s==='arms'){ const f=m.faceS===undefined?m.face:m.faceS; if(m.ppl&&!m.ppl.vo&&m.ppl.model.B.idx.hand_l!==undefined) lendHug(G,m.ppl.model,m.ppl.g,f); else { const s=(m.rig.pl||pplAdopt(m)).sc||1; G.position.set(m.x+Math.sin(f)*0.24*s,m.y+1.22*s,m.z+Math.cos(f)*0.24*s); G.rotation.set(0,f,Math.PI/2); G.scale.setScalar(s); } }
  else if(q.s==='yours'&&P.rig&&P.rig.model){ lendHug(G,P.rig.model,P.rig.g,P.rig.g.rotation.y); ly=FPK>0.55?SHADOW_ONLY:0; }
  if(G.M.ly!==ly){ G.M.ly=ly; G.M.layers.set(ly); } }
// set down: it comes to stand there within half a second
function lendStand(q,x,z,ry){ const y=mobFloor(x,undefined,z,0.3); Object.assign(q,{s:'set',t:0,x,y,z,ry,from:[q.m.position.clone(),q.m.rotation.y,q.m.rotation.z]}); if(q.m.M.ly){ q.m.M.ly=0; q.m.M.layers.set(0); } }
function lendSet(q){ const u=Math.min(1,q.t/0.5), e=u*u*(3-2*u), F=q.from, G=q.m, da=Math.atan2(Math.sin(q.ry-F[1]),Math.cos(q.ry-F[1])); G.position.set(lerp(F[0].x,q.x,e),lerp(F[0].y,q.y+0.3,u*u),lerp(F[0].z,q.z,e)); G.rotation.set(0,F[1]+da*e,F[2]*(1-e)); G.scale.setScalar(lerp(G.scale.x,1,e)); if(u>=1){ q.s='lie'; G.M.material=LND.mat; q.aim=aimB(q.x,q.z,q.y-0.02,q.y+0.66,0.24,0.22,q.ry); sfxAt('rustle',q.x,q.z,0.9); sfxAt('grass',q.x,q.z,0.6); } }
function lendLift(a){ const q=a.L[0], P=player; if(q.s!=='lie') return; q.s='yours'; q.aim=null; q.m.M.material=LND.mov; P.load=a; P.dash=0; a.s='with'; a.t=a.idle=a.re=0; a.m.path=null; sfx('rustle',0.9); lendAsk(a,a.m); }
// before somebody's feet, or beside or behind them where there is room: [x, z, turned how]
function lendFeet(o){ const f=o.face||0; for(const e of [0,0.6,-0.6,1.2,-1.2,2.1,-2.1,3.1]){ const x=o.x+Math.sin(f+e)*0.6, z=o.z+Math.cos(f+e)*0.6; if(lendBare(x,z,0.24)&&Math.abs(mobFloor(x,undefined,z,0.3)-o.y)<0.5) return [x,z,f]; } return [o.x,o.z,f]; }
// your arms free again: close by the door it goes to its place, elsewhere before your feet. A few steps from the door is brought all the same: they take it from there
function lendDown(){ const P=player, a=P.load; P.load=null; if(!a) return; const q=a.L[0], T=a.to; if(q.s!=='yours') return; const near=Math.hypot(T.x-P.x,T.z-P.z)<=2, [x,z,ry]=near?[T.x,T.z,T.ry]:lendFeet(P);
  if(FPK>0.55) q.m.position.set(P.x+Math.sin(P.face||0)*0.35,P.y+1.1,P.z+Math.cos(P.face||0)*0.35); lendStand(q,x,z,ry); if(LND.a!==a) return; const there=Math.hypot(T.x-x,T.z-z)<4.5&&!wallBetween(x,q.y+0.6,z,T.x,q.y+0.6,T.z); a.s=there?'thank':'ask'; a.t=a.idle=0; a.bt=4; a.m.path=null; a.m.stuck=0; a.by=there?null:lendAside(a.c,x,z); }
// they go ahead of you to the door, and wait when you fall behind
function lendLead(a,m,dt){ const P=player, T=a.to, d=lnFar(P,m), mT=Math.hypot(T.wx-m.x,T.wz-m.z), pT=Math.hypot(T.wx-P.x,T.wz-P.z); if(d>7&&mT<pT){ lendFace(m,P); a.bt-=dt; if(a.bt<0&&!m.greet){ a.bt=6; lendAsk(a,m); } return; }
  if(mT>0.9){ if(!m.path||m.pi>=m.path.length){ a.re-=dt; if(a.re<=0){ a.re=2; lendGo(a,m,T.wx,T.wz); } } if(lendWalk(m,dt,d<3.5||pT<mT?3.4:2.5)) return; } lendFace(m,P); }
// in your own two hands, seen through your own eyes (hands.js): one to each side of it, drawn close like all you hold
const LN_HANDS=[-0.262,-0.335,0.40, 0.12,0.97,0.2, -0.34,-0.12,-0.93];
function lendArmsMake(){ const H=HANDS; if(H.ldM) return H.ldM; if(!FURN.col.value) return null; const w=toonMat({map:FURN.col.value,opacity:0.36}); w.onBeforeCompile=function(sh){ furnShader(sh,false); sh.uniforms.uTint=this.userData.uTint; handShader(sh); }; w.customProgramCacheKey=()=>'handLoad'; w.userData={uTint:{value:new THREE.Vector3(1,1,1)}};
  const M=new THREE.Mesh(furnGeo('sack'),w), G=new THREE.Group(); M.position.y=-0.3087; M.frustumCulled=false; M.receiveShadow=true; M.renderOrder=-10; G.add(M); G.rotation.set(0.12,0,Math.PI/2); G.visible=false; H.body.add(G); H.ldQ=handAt(LN_HANDS,0); return H.ldM=G; }
function lendArms(dt){ const H=HANDS; if(H.warm) return; const on=!!player.load, k=H.lk=clamp((H.lk||0)+(on?dt*4:-dt*7),0,1); if(!k){ if(H.ldM) H.ldM.visible=false; return; } const G=lendArmsMake(); if(!G) return; const e=1-k*k*(3-2*k), Q=H.ldQ;
  for(const A of H.arms){ const s=A.s?-1:1; A.p.set(Q.p.x*s,Q.p.y-0.5*e,Q.p.z); if(s>0) A.q.copy(Q.q); else A.q.set(Q.q.x,-Q.q.y,-Q.q.z,Q.q.w); A.on=true; A.grip=false; A.open=0.35; handReach(A); A.mesh.visible=true; } G.visible=true; G.position.set(0,-0.40-0.5*e,0.42); }
// the gait of whoever has their arms full
const lendGait=c=>{ const n=(c==='Sprint_Loop'?'Jog_Fwd_Loop':c)+'~load'; return PEOPLE.clips[n]?n:c; };

// ---- a child ----
// whom they miss: one of their own home, else a neighbour who minds them; somebody you do not see from where you are. Gives [who, where they stand and wait]
function lendKin(a){ const c=a.c, P=player, h=a.m.nm.home, L=[]; for(const o of c.folk){ if(!lendCan(o)) continue; const d=lnFar(o,P); if(d<26||d>78||d<62&&lendSees(o,62)) continue; const H=o.nm&&o.nm.home; L.push([Math.abs(d-40)-(h&&H&&h.x===H.x&&h.z===H.z?100:0),o]); } L.sort((p,q)=>p[0]-q[0]); for(const [,o] of L.slice(0,5)){ const S=lendAside(c,o.x,o.z); if(S&&cityRoute(c,P.x,P.z,S.x,S.z).length) return [o,S]; } return null; }
// where a child stops as it looks up at you: a step or two before you, on its own side, in nobody's way
function lendBy(a,m){ const P=player, ok=lendRoom(a.c,P.x,P.z,5), y=cam.yaw, d=Math.atan2(m.x-P.x,m.z-P.z)-y, f=y+clamp(Math.atan2(Math.sin(d),Math.cos(d)),-0.7,0.7); for(let i=0;i<13;i++) for(const r of [1.45,2]){ const w=f+(i&1?1:-1)*((i+1)>>1)*0.5, x=P.x+Math.sin(w)*r, z=P.z+Math.cos(w)*r; if(ok(x,z,0.25)&&Math.abs(mobFloor(x,undefined,z,0.3)-P.y)<0.6&&!wallBetween(P.x,P.y+0.7,P.z,x,P.y+0.7,z)) return {x,z,px:P.x,pz:P.z}; } return {x:m.x,z:m.z,px:P.x,pz:P.z}; }
// they run where you went, by your own steps
function lendTrail(a,m,dt){ const P=player, T=a.tr, l=T[T.length-1], d=lnFar(P,m); if(!l||Math.hypot(l[0]-P.x,l[1]-P.z)>0.7) T.push([P.x,P.z,P.y]); if(T.length>120) T.shift();
  // (they do not run back to where you began, nor round a corner you came back from: from the last of your steps they can go straight to)
  a.tc=(a.tc||0)-dt; if(a.tc<=0){ a.tc=0.2; for(let i=T.length-1;i>0;i--) if(Math.hypot(T[i][0]-m.x,T[i][1]-m.z)<3.2&&!wallBetween(m.x,m.y+0.5,m.z,T[i][0],T[i][2]+0.5,T[i][1])){ T.splice(0,i); break; } } while(T.length>1&&Math.hypot(T[0][0]-m.x,T[0][1]-m.z)<0.75) T.shift();
  const left=Math.hypot(T[0][0]-m.x,T[0][1]-m.z)+0.72*(T.length-1); if(d<1.6||left<1.5){ lendFace(m,P); return; } moveMob(m,T[0][0],T[0][1],clamp(left*1.15,1.7,6.6),dt); if(m.stuck>1.2&&T.length>1){ T.shift(); m.stuck=0; } }
function lendTake(a){ a.s='with'; a.t=a.idle=0; a.tr=[]; a.m.path=null; sfx('rustle',0.4); a.m.greet=null; knDo(a.m,'nod'); a.bt=2; }
// whoever is missed stands where they are, looks about and calls
function lendCall(a,p,dt){ const m=a.m; if(a.s==='meet'||a.s==='thank'){ const P=player; if(a.s==='thank'&&a.t>1.3&&!a.hd&&lnFar(P,p)>1.5&&!(p.stuck>1.5)){ moveMob(p,P.x,P.z,2,dt); return; } lendFace(p,a.s==='thank'&&(a.hd||a.t>1.3)?P:m); return; } const S=a.at; if(S&&Math.hypot(S.x-p.x,S.z-p.z)>0.35&&!(p.stuck>2)){ moveMob(p,S.x,S.z,1.6,dt); return; } p.moving=false; p.speedNow=0; a.ct=(a.ct===undefined?1:a.ct)-dt; if(a.ct<=0){ a.ct=rand(4.5,6.5); p.face=(p.face||0)+rand(0.9,2.4)*(Math.random()<0.5?-1:1); if(!p.greet) knDo(p,knHand(p)?'hail':'nod'); } }

// ---- the three kinds: how each begins, starts before you, goes on and ends ----
const LNK={
  apples:{
    begin(a){ const b=a.m; b.rig.look.parts.push(armPart('handL','basketE')); lendGear(b); for(let i=0;i<5;i++){ const M=new THREE.Mesh(furnGeo('apple'),LND.mov); M.castShadow=M.receiveShadow=true; a.L.push({s:'in',i,m:M,g:M,mesh:M,t:0,x:0,y:0,z:0}); lendIn(a,a.L[i]); } return true; },
    start(a,d){ const m=a.m, ok=d<15&&d>4&&lendSees(m,16)&&lendHere(a,m), F=ok&&lendFloor(m,ok); if(!F) return; const H=lendHand(a).clone(); lendCount(a); a.s='tip'; a.t=0; m.path=null; m.moving=false; m.kact={c:'Hit_Chest',t:simT+0.7}; sfxAt('rustle',m.x,m.z,0.8);
      F.forEach((p,i)=>{ const q=a.L[i]; if(q.m.parent) q.m.parent.remove(q.m); scene.add(q.m); Object.assign(q,{s:'fall',r0:null,t:-0.07*i,T:1.35+0.12*i,x0:H.x,y0:H.y,z0:H.z,x:p[0],y:p[1]+0.043,z:p[2]}); }); },
    look(a,m){ const f=Math.atan2(player.x-m.x,player.z-m.z); let b=null, bd=1e9; for(const q of a.L){ if(q.s!=='lie') continue; const v=Math.atan2(q.x-m.x,q.z-m.z)-f, e=Math.abs(Math.atan2(Math.sin(v),Math.cos(v))), d=lnFar(q,m)+(e<0.7?9:e>2.4?4:0); if(d<bd){ bd=d; b=q; } } lendFace(m,b||player); },   // (one to the side of the line to you: a glance at one that lies before you is not seen)
    tip:2.1, done:a=>a.L.every(q=>q.s==='in'),
    alone(a){ const m=a.m, N=a.c.folk.filter(o=>o!==m&&lendCan(o)&&lnFar(o,m)<32).sort((p,q)=>lnFar(p,m)-lnFar(q,m)); a.nb=N[0]||null; if(a.nb){ a.nb.lnd=a; lendLoose(a.nb); } },
    over(a,d){ if(d>62||a.t>40) return true; if(!a.L.every(q=>q.s==='in')||a.t<2) return false; if(a.nb&&d<40&&!a.nod){ a.nod=1; a.t=37; a.m.kact={c:'Yes',t:simT+1.6}; return false; } return !a.nod||a.t>39; },
    ai(a,m,dt){ if(a.s==='others') lendHelp(a,m,dt); else if(a.s==='tip'){ m.moving=false; m.speedNow=0; if(a.t>0.7){ let x=0, z=0; for(const q of a.L){ x+=q.x; z+=q.z; } m.face=Math.atan2(x/5-m.x,z/5-m.z); } } else return false; return true; } },
  sack:{
    begin(a){ const G=lendSack(); a.m.load=1; a.L.push({s:'arms',m:G,g:G,mesh:G.M,t:0,x:0,y:0,z:0}); return true; },
    start(a,d){ const m=a.m, P=player, ok=d<14&&d>4&&lendSees(m,15)&&lendHere(a,m); if(!ok||!a.to) return; const D=Math.hypot(a.to.x-m.x,a.to.z-m.z); if(D<13||D>47) return; const f=Math.atan2(P.x-m.x,P.z-m.z); let q=null; for(const w of [0,0.5,-0.5,1,-1]){ const x=m.x+Math.sin(f+w)*0.62, z=m.z+Math.cos(f+w)*0.62; if(ok(x,z,0.2)&&Math.abs(mobFloor(x,undefined,z,0.3)-m.y)<0.25){ q=[x,z,f+w]; break; } } if(!q) return;
      lendCount(a); a.s='tip'; a.t=0; m.path=null; m.moving=false; m.load=0; m.face=q[2]; m.kact={c:'Farm_Harvest',t:simT+1.1}; lendStand(a.L[0],q[0],q[1],q[2]); },
    look(a,m){ const q=a.L[0]; lendFace(m,q); if(a.lk!==m.lh){ a.lk=m.lh; m.kact={c:'Farm_Harvest',t:simT+1}; } },   // (stoops to it, and has to leave it)
    tip:1.6, done:()=>false,
    alone(a){ a.m.path=null; a.gt=0; },
    over(a,d){ const q=a.L[0], T=a.to; if(a.t>70||d>70) return true; return q.s==='arms'&&(Math.hypot(T.wx-a.m.x,T.wz-a.m.z)<1.4||d>26&&!lendView(a.m.x,a.m.z,70)); },
    ai(a,m,dt){ const q=a.L[0]; if(a.s==='tip'){ m.moving=false; m.speedNow=0; return true; } if(a.s==='with'){ lendLead(a,m,dt); return true; }
      if(a.s==='ask'&&a.by){ const S=a.by, e=Math.hypot(S.x-m.x,S.z-m.z); if(e>0.4&&!(m.stuck>2)){ if(e>6&&(!m.path||m.pi>=m.path.length)) lendGo(a,m,S.x,S.z); if(!(e>2.5&&m.path&&lendWalk(m,dt,2.2))) moveMob(m,S.x,S.z,1.8,dt); return true; } return false; }
      if((a.s==='ask'||a.s==='others'&&q.s!=='arms')&&lnFar(m,q)>1.1&&!(m.stuck>2)){ if(lnFar(m,q)>6&&(!m.path||m.pi>=m.path.length)) lendGo(a,m,q.x,q.z); if(!(m.path&&lnFar(m,q)>2.5&&lendWalk(m,dt,2.2))) moveMob(m,q.x,q.z,1.8,dt); return true; }
      if(a.s!=='others') return false; if(q.s==='lie'){ lendFace(m,q); if(!a.gt) m.kact={c:'Farm_Harvest',t:simT+1}; a.gt+=dt; if(a.gt>0.8){ q.s='arms'; q.aim=null; q.m.M.material=LND.mov; m.load=1; lendGo(a,m,a.to.wx,a.to.wz); } return true; }
      if(!lendWalk(m,dt,1.5)) lendFace(m,a.to); return true; } },
  child:{
    begin(a){ const K=lendKin(a); if(!K) return false; const p=a.p=a.w=K[0]; a.at=K[1]; p.lnd=a; lendLoose(p); return true; },
    start(a,d){ const m=a.m, P=player; if(d>3.2||d>2.2&&!lendSees(m,9)||wallBetween(P.x,P.y+1.2,P.z,m.x,m.y+0.8,m.z)) return; lendCount(a); a.s='tip'; a.t=0; m.path=null; m.moving=false; },
    look(a,m){ if(a.lk!==m.lh){ a.lk=m.lh; a.ls=-(a.ls||1); } m.moving=false; m.speedNow=0; m.face=Math.atan2(player.x-m.x,player.z-m.z)+1.5*a.ls; },   // (this way and that: nowhere to be seen)
    tip:0.9, done:()=>false,   // (one who comes up behind you begins too, and goes round before you: lendBy)
    alone(a){ lendGo(a,a.m,a.p.x,a.p.z); },
    over:a=>a.t>60||lnFar(a.m,a.p)<1.9||lnFar(a.m,player)>45&&!lendView(a.m.x,a.m.z,80),
    ai(a,m,dt){ const P=player, p=a.p; if(m===p){ lendCall(a,p,dt); return true; } if(a.s==='with'){ lendTrail(a,m,dt); return true; } if(a.s==='others'){ if(!lendWalk(m,dt,3)) moveMob(m,p.x,p.z,2.4,dt); return true; }
      if(a.s==='meet'||a.s==='thank'){ if(lnFar(m,p)>0.95&&!(m.stuck>2)) moveMob(m,p.x,p.z,3.6,dt); else lendFace(m,p); return true; } if(a.s==='ask'){ let S=a.by; if(!S||Math.hypot(S.px-P.x,S.pz-P.z)>1.2){ S=a.by=lendBy(a,m); m.stuck=0; } const e=Math.hypot(S.x-m.x,S.z-m.z); if(e>(m.moving?0.25:0.6)&&!(m.stuck>1)){ moveMob(m,S.x,S.z,e>4?3.6:2.2,dt); return true; } } return false; } } };

// ---- what they do meanwhile (from update, in place of their day) ----
function lendAI(m,dt){ const a=m.lnd, P=player; if(LND.a!==a){ m.lnd=null; m.load=0; return false; } if(m.pose||m.hidden) dayUp(m); if(a.s==='come'&&m===a.m){ const d=lnFar(P,m); if(!lendWalk(m,dt,(a.k==='child'?3.2:a.k==='sack'?1.5:2)*(d>50||d>18&&!lendView(m.x,m.z,90)?a.k==='child'?1.6:2:1))&&d<26) lendFace(m,P); return true; } if(LNK[a.k].ai(a,m,dt)) return true;   // (they come quicker while you do not see it)
  const d=lnFar(P,m), u=simT-(m.lh||-9); if(a.s==='thank'&&m===a.w&&d>1.5&&a.t<4&&!a.hd&&!(m.stuck>1.5)){ moveMob(m,P.x,P.z,2,dt); return true; }
  if(a.s==='ask'&&m===a.m&&u>2&&u<3.4){ LNK[a.k].look(a,m); return true; } lendFace(m,P); return true; }

// ---- its course (each frame; most of it twice a second) ----
function lendTick(dt){ const L=LND, a=L.a, P=player; if(a){ a.t+=dt; for(const q of a.L) if(q.s==='fall'||q.s==='up'||q.s==='set'){ q.t+=dt; if(q.s==='set') lendSet(q); else lendFly(a,q); } if(a.k==='apples'&&a.s!=='come') lendKick(a); } for(const q of L.left) if(q.s==='set'){ q.t+=dt; lendSet(q); } if(P&&P.load&&(!P.alive||P.riding||P.swimming||P.climbing||P.gliding||P.sit||P.build||P.boat||P.hurt>0.2||P.load!==a)) lendDown();
  L.q-=dt; if(L.q>0||!P||!skills) return; const e=0.5-L.q; L.q=0.5; if(L.old.length||L.left.length) lendTidy();
  const c=cityOf(P.x,P.z,0); if(!a){ if(!c||!c.spawned) return; if(!pth().lnd) L.t=Math.min(L.t,3); if(!(L.t<=0)){ L.t-=e; if(L.t>0) return; } if(lendFree(c)) L.t=lendBegin(c); return; }
  const m=a.m, K=LNK[a.k], d=lnFar(P,m), bad=o=>o&&(o.dead||o.lnd!==a||!mobs.includes(o)||o.enemy||o.threat||o.hurt>0); if(bad(m)||bad(a.p)||mobs.some(o=>!o.dead&&Math.abs(o.x-m.x)<10&&Math.abs(o.z-m.z)<10&&workerFoe(o,m))){ lendEnd(a,rand(60,90)); return; }
  const ok=lendFree(a.c); if(a.k==='apples'){ a.nr=mobs.filter(o=>!o.dead&&!o.hidden&&Math.abs(o.x-m.x)+Math.abs(o.z-m.z)<8); a.nr.push(P); }
  if(a.s==='come'){ if(!ok||a.t>70||d>100){ lendEnd(a,rand(10,20)); return; } if(a.k==='sack'&&a.goal) lendDoor(a); K.start(a,d); if(a.s!=='come') return;
    a.re-=0.5; const far=a.goal?Math.hypot(a.goal.x-P.x,a.goal.z-P.z):1e9; if(a.re<=0&&(far>(a.k==='child'?5:15)||!m.path||m.pi>=m.path.length)){ const g=a.k==='child'?{x:P.x,z:P.z}:lendSpot(a); a.re=a.k==='child'?2:4; if(g){ a.goal=g; lendGo(a,m,g.x,g.z); } else if(d>16){ a.goal=null; lendGo(a,m,P.x,P.z); } } else if(!a.goal&&d<14&&(d<6||lendHere(a,m))) m.path=null; return; }   // (nowhere before you yet: they come near meanwhile, and wait in nobody's way)
  if(a.s==='tip'){ if(a.t>K.tip){ a.s='ask'; a.t=0; a.bt=0.4; } return; }
  if(a.s==='ask'){ a.idle+=0.5; if(K.done(a)){ a.s='thank'; a.t=0; return; } if(!ok||d>40||a.idle>50){ a.s='others'; a.t=0; K.alone(a); return; }
    a.bt-=0.5; if(a.bt<=0&&d<26&&!m.greet&&!m.moving&&sees23(m)){ a.bt=(a.hn||0)<4?rand(4.5,5.5):rand(7,9); lendAsk(a,m); } return; }
  if(a.s==='with'){ if(a.k==='child'){ const p=a.p, D=lnFar(m,p); if(D<11&&!wallBetween(m.x,m.y+0.9,m.z,p.x,p.y+0.9,p.z)){ a.s='meet'; a.t=0; p.greet=null; knDo(p,knHand(p)?'hail':'nod'); } else if(d>45||a.t>240){ a.s='others'; a.t=0; K.alone(a); } } else if(a.t>240) lendDown(); return; }
  if(a.s==='meet'){ if(lnFar(m,a.p)<1.3||a.t>8){ a.s='thank'; a.t=0; a.p.kact={c:'Farm_Harvest',t:simT+1.2}; } return; }
  // (they come up to you, hold out a hand, and what was in it is yours; then a bow of the head)
  if(a.s==='thank'){ const w=a.w, D=lnFar(P,w); if(!a.hd){ if(!(a.t>4||D<1.9&&a.t>(a.k==='child'?1.8:0.5))) return; if(D>30){ lendEnd(a,rand(90,150)); return; } a.hd=1; a.t=0; w.greet=null; w.kact={c:'Interact',t:simT+1.5}; return; }
    if(!a.paid){ if(a.t<0.9) return; a.paid=1; a.t=0; say23(w,LN_THANK[(Math.random()*LN_THANK.length)|0]); if(P.food<75&&!(inv.bread>0)) give('bread',1); else give('coins',2); knAdd(w,'help'); return; }
    if(a.t>0.6&&!a.nd){ a.nd=1; w.kact=null; knDo(w,'dip'); } if(a.t<2.6) return; const q=a.L[0]; if(a.k==='sack'&&q.s==='lie'&&Math.hypot(q.x-a.to.x,q.z-a.to.z)>0.3){ a.s='others'; a.t=0; K.alone(a); return; } lendEnd(a,rand(90,150)); return; }
  if(a.s==='others'&&K.over(a,d)) lendEnd(a,rand(90,150)); }
function lendEnd(a,next){ const P=player; LND.a=null; LND.t=next; if(P.load===a) lendDown(); for(const m of [a.m,a.nb,a.p]) if(m&&m.lnd===a){ m.lnd=null; m.path=null; m.waitT=0; m.dk=undefined; m.tact=0; m.stuck=0; m.load=0; }
  if(a.k==='sack'){ const q=a.L[0]; if(q.s==='arms'){ const T=a.to, n=T&&Math.hypot(T.x-a.m.x,T.z-a.m.z)<2.6; if(n) lendStand(q,T.x,T.z,T.ry); else lendStand(q,...lendFeet(a.m)); } LND.left.push(q); } else { for(const q of a.L) if(q.s!=='in'&&q.m.parent){ if(q.s==='lie'&&lendView(q.x,q.z,40)) LND.left.push(q); else q.m.parent.remove(q.m); } if(a.k==='apples'&&!a.m.dead) LND.old.push(a.m); } }
// the basket is put away, the sack taken in (and an apple left lying, should an enemy have broken it off), where you do not see it
function lendTidy(){ const L=LND; for(let i=L.old.length-1;i>=0;i--){ const m=L.old[i], K=m.rig.look.parts; if(!m.dead&&!m.hidden&&lendView(m.x,m.z,48)) continue; L.old.splice(i,1); const j=K.findIndex(p=>p.arm==='basketE'); if(j>=0&&!m.dead){ K.splice(j,1); lendGear(m); } }
  for(let i=L.left.length-1;i>=0;i--){ const q=L.left[i]; if(q.s==='set'||lendView(q.x,q.z,60)) continue; L.left.splice(i,1); scene.remove(q.m); } }
// where to, once you have them with you or it in your arms (the compass)
function lendDot(){ const a=LND.a; return a&&a.s==='with'?a.p||a.to:null; }
// what E offers: the apple, the sack, the child you look at, or whoever asks. With your arms full, nothing but to set it down (getActions)
function lendActs(acts){ const a=LND.a, P=player; if(!a||a.s!=='ask'||!P.alive||P.riding) return; const kid=a.k==='child', m=a.m, d=q=>lnFar(q,P), at=(q,l)=>d(q)<l&&Math.abs(q.y-P.y)<1.5, L=kid?[]:a.L.filter(q=>q.s==='lie'&&at(q,2.6)), M=at(m,3.4)&&(kid||a.L.some(q=>q.s==='lie'&&at(q,3.4))); if(M&&(kid||!AIM.near)) L.push(m); if(!L.length) return;
  const q=AIM.near?L.sort((p,q)=>d(p)-d(q))[0]:aimOne(L,3.4); if(!q) return; const g=acts.findIndex(w=>w.say==='Greet'); if(g>=0) acts.splice(g,1);   // (whoever walks between you and it is not greeted instead)
  const t=q===m&&!kid?a.L.filter(q=>q.s==='lie').sort((p,q)=>d(p)-d(q))[0]:q, w=kid?['Take along',()=>lendTake(a)]:a.k==='sack'?['Carry',()=>lendLift(a)]:[q===m?'Help':'Pick up',()=>lendPick(a,t)]; acts.push({of:q,key:'E',label:w[0],say:w[0],ok:true,run:w[1]}); }
// another world is made or loaded: nothing of this one's stays in the air
function lendClear(){ for(const q of [...(LND.a&&LND.a.L||[]),...LND.left]) if(q.m&&q.m.parent) q.m.parent.remove(q.m); LND.a=null; LND.old=[]; LND.left=[]; LND.t=4; }
