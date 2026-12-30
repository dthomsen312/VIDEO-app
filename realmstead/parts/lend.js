// ================= could you lend a hand (edits211) =================
// (docs/community.md, slice 7; the owner, 27 December: "A vibrant and almost real sense of community") Nobody in a town ever wanted anything of
// you but what hangs on the notice board. Now, now and then, one of them does. Help, and they press two coins or a loaf on you and know you from then
// on (known.js); walk on, and somebody sees to it without you, and you have lost nothing.
// - 'apples': a basket tips before you and five apples roll over the lane: E on each;
// - 'sack': too heavy for one: E to take it up in both your arms (player.load), they walk ahead of you to a door, E to set it down beside it;
// - 'child': one who has lost their mother or father runs up to you: E, and they come along; the compass shows where whoever they miss stands and calls.
// One at a time, in the town you are in, by day, while you are on foot, at peace with it and nobody is after you (lendFree). The first soon after you
// first come into a town, the next 90 to 150 seconds after the last is over; six a day at most, no kind twice (pth().lnd=[day, how many, which kinds]).
// Two in three come from somebody who does not know you, the rest from a friend. Nothing appears before your eyes: whoever it will be takes up their
// basket or sack out of your sight and comes your way with it (`come`). Townspeople are each page's own, so all of it is too.
// LND.a is the one there is now: {k: kind, m: who asks, w: who thanks you, s: 'come', 'tip', 'ask', 'with', 'meet', 'thank' or 'others', t: since when, L: its things}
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

// who asks next: somebody you do not see now, sixteen metres off and more, the nearest first. Gives the seconds till the next try
function lendBegin(c){ const D=lendDay(), P=player; if(D[1]>=6) return 60; const K=LND.K.filter(k=>!(D[2]>>LND.all.indexOf(k)&1)); if(!K.length) return 60;
  const k=K[(Math.random()*K.length)|0], pal=Math.random()<1/3, kid=k==='child'; let b=null, bs=1e5;
  for(const m of c.folk){ if(!lendCan(m,kid)||!kid&&lendHolds(m,'handL')||k==='sack'&&(lendHolds(m,'handR')||m.toolMesh)) continue; const d=lnFar(m,P), w=knWarm(m); if(w<0||d<16||d>85||d<34&&ctrSeen(m.x,m.z,35)) continue; const s=d+(w>=4===pal?0:200)+(lendHolds(m,'handR')?60:0); if(s<bs){ bs=s; b=m; } }
  if(!b) return 3; const a={k,m:b,w:b,c,t:0,s:'come',n:0,L:[],re:0,goal:null,idle:0,nb:null,bt:0}; lendMats(); if(!LNK[k].begin(a)) return 3; LND.a=a; b.lnd=a; lendLoose(b); return 0; }

// a stretch of street before you where all of it can be seen: five to fifteen metres off, as near nine as may be, the way you look (or walk)
function lendSpot(a){ const P=player, c=a.c, f=KNW.sp>0.7?[KNW.fx,KNW.fz]:[Math.sin(cam.yaw),Math.cos(cam.yaw)], l=Math.hypot(f[0],f[1])||1; let b=null, bs=1e9;
  for(const n of c.nodes){ if(n.lot) continue; const dx=n.x-P.x, dz=n.z-P.z, d=Math.hypot(dx,dz); if(d<5||d>15) continue; const k=(dx*f[0]+dz*f[1])/(d*l); if(k<0.55) continue; const s=Math.abs(d-9)+6*(1-k); if(s>=bs) continue; const g=mobFloor(n.x,undefined,n.z,0.4); if(Math.abs(g-P.y)>1.3||colsHit(n.x,n.z,0.7)||wallBetween(P.x,P.y+1.5,P.z,n.x,g+0.7,n.z)) continue; bs=s; b=n; }
  return b; }
const lendSees=(m,d)=>ctrSeen(m.x,m.z,d)&&!wallBetween(player.x,player.y+1.5,player.z,m.x,m.y+0.8,m.z);
function lendGo(a,m,x,z){ m.path=cityRoute(a.c,m.x,m.z,x,z); m.pi=0; m.stuck=0; }
function lendWalk(m,dt,v){ const p=m.path&&m.path[m.pi]; if(!p){ m.moving=false; return false; } const end=m.pi>=m.path.length-1; if(Math.hypot(p.x-m.x,p.z-m.z)<(end?0.45:0.8)||m.stuck>2){ m.pi++; m.stuck=0; return true; } moveMob(m,p.x,p.z,v,dt); return true; }
function lendFace(m,o){ m.moving=false; m.speedNow=0; m.face=Math.atan2(o.x-m.x,o.z-m.z); }

// ---- apples ----
// the basket, as it hangs from their hand now; and an apple's place in it
function lendBask(a){ const q=pplGear(a.m).find(q=>q.mesh.geometry===armGeo('basketE')); return q?q.mesh:null; }
const LN_IN=[[0,-0.222,0.076],[0.054,-0.222,0],[0,-0.222,-0.076],[-0.054,-0.222,0],[0,-0.166,0.008]];
function lendIn(a,q){ const B=lendBask(a), p=LN_IN[q.i]; q.s='in'; q.m.material=LND.mov; if(B&&q.m.parent!==B) B.add(q.m); q.m.position.set(...p); q.m.quaternion.setFromAxisAngle(_knV[0].set(1,0,0.3*q.i).normalize(),q.i*0.4); }
function lendHand(a){ const B=lendBask(a), m=a.m; if(B&&m.ppl){ B.getWorldPosition(_lnV); _lnV.y-=0.17; if(Math.hypot(_lnV.x-m.x,_lnV.z-m.z)<1.2) return _lnV; } const f=m.faceS===undefined?m.face:m.faceS; return _lnV.set(m.x+0.28*Math.cos(f),m.y+0.6,m.z-0.28*Math.sin(f)); }
// where the five come to lie: on free ground round them, each apart from the others
function lendFloor(m){ const L=[]; for(let i=0;i<90&&L.length<5;i++){ const w=Math.random()*6.283, r=0.95+2.3*Math.random(), x=m.x+Math.sin(w)*r, z=m.z+Math.cos(w)*r, y=mobFloor(x,undefined,z,0.3); if(Math.abs(y-m.y)>0.3||colsHit(x,z,0.3)||Math.hypot(x-player.x,z-player.z)<1||L.some(q=>Math.hypot(q[0]-x,q[2]-z)<0.6)||wallBetween(m.x,m.y+0.5,m.z,x,y+0.25,z)) continue; L.push([x,y,z]); } return L.length<5?null:L; }
// out of the basket to the ground, twice up from it, rolled out and still; and back again in a bow
function lendFly(a,q){ const t=Math.max(0,q.t), at=(x,y,z)=>q.m.position.set(x,y,z).sub(_lnA.set(0,0.0418,0).applyQuaternion(q.m.quaternion));
  if(q.s==='fall'){ const u=Math.min(1,t/q.T), s=1-(1-u)*(1-u), dx=q.x-q.x0, dz=q.z-q.z0, l=Math.hypot(dx,dz)||1, h=t<0.36?(q.y0-q.y)*(1-t*t/0.1296):t<0.62?0.1*(1-Math.pow((t-0.49)/0.13,2)):t<0.78?0.035*(1-Math.pow((t-0.7)/0.08,2)):0;
    if(q.t<0) return; _lnQ.setFromAxisAngle(_lnA.set(dz/l,0,-dx/l),s*l/0.043); q.m.quaternion.copy(_lnQ); at(q.x0+dx*s,q.y+Math.max(0,h),q.z0+dz*s);
    if(u>=1){ const g=q.y-0.043; q.s='lie'; q.m.material=LND.mat; q.aim=aimB(q.x,q.z,g-0.04,g+0.26,0.2,0.2,0); } }
  else { const H=lendHand(a), u=Math.min(1,t/0.55), e=u*u*(3-2*u); at(lerp(q.x,H.x,e),lerp(q.y,H.y+0.05,e)+0.55*4*u*(1-u),lerp(q.z,H.z,e)); if(u>=1){ sfxAt('wood',a.m.x,a.m.z,0.25); lendIn(a,q); } } }
function lendUp(q){ q.s='up'; q.t=0; q.m.material=LND.mov; q.aim=null; q.by=null; }
function lendPick(a,q){ if(q.s!=='lie') return; const R=player.rig; lendUp(q); a.idle=0; a.n++; sfx('rustle',0.7); if(R&&R.model){ R.shotClip='PickUp_Table'; player.swing=1; setTimeout(()=>{ R.shotClip=null; },420); } }
// a neighbour and the one whose it is, each with the nearest that nobody has gone to yet: there, down on a knee, and into the basket with it
function lendHelp(a,m,dt){ const W=m===a.m?a.w0||(a.w0={}):a.w1||(a.w1={}); let q=W.q; if(q&&q.s!=='lie') q=W.q=null; if(!q){ let bd=1e9; for(const o of a.L){ if(o.s!=='lie'||o.by&&o.by!==m) continue; const d=lnFar(o,m); if(d<bd){ bd=d; q=o; } } W.q=q; W.t=0; if(q) q.by=m; }
  if(!q){ lendFace(m,m===a.m?a.nb||player:a.m); return; } if(m===a.m&&a.nb&&a.t<4){ lendFace(m,a.nb); return; }
  if(lnFar(q,m)>0.62&&!(m.stuck>1.5)){ moveMob(m,q.x,q.z,1.8,dt); return; } lendFace(m,q); if(!W.t) m.kact={c:'Farm_Harvest',t:simT+1.15}; W.t+=dt; if(W.t>1.1){ lendUp(q); W.q=null; W.t=0; m.stuck=0; } }

// ---- a sack ----
// lying across somebody's arms or standing on the ground: its middle is the group's own
function lendSack(){ const M=new THREE.Mesh(furnGeo('sack'),LND.mov), G=new THREE.Group(); M.position.y=-0.3087; M.castShadow=M.receiveShadow=true; G.add(M); G.M=M; G.rotation.order='YXZ'; scene.add(G); return G; }
// beside a home's door, against its wall, where it is out of the way; w: where whoever leads you waits
function lendSill(h){ const D=houseDoor(h); if(!D) return null; const W=(x,z)=>{ const p=rotL(h.x,h.z,h.ry,x,z); return {x:p[0],z:p[1]}; }; for(const s of [1,-1]) for(const e of [0.6,0.95]){ const q=W(D.dx+s*(D.dw/2+e),h.d/2+0.42), w=W(D.dx+s*(D.dw/2+e-1.1),h.d/2+1.5), y=mobFloor(q.x,undefined,q.z,0.3); if(colsHit(q.x,q.z,0.2)||colsHit(w.x,w.z,0.45)||Math.abs(y-mobFloor(w.x,undefined,w.z,0.3))>0.3) continue; return {x:q.x,z:q.z,wx:w.x,wz:w.z,ry:h.ry}; } return null; }
// to which door: their own, if it is no further than you would carry a sack, else one some twenty-six metres off
function lendDoor(a,x,z){ const own=a.m.nm&&a.m.nm.home, L=[]; for(const h of a.c.houses){ if(h.kind!=='house'||!h.door) continue; const d=Math.hypot(h.door.x-x,h.door.z-z); if(d>16&&d<46) L.push([Math.abs(d-26)-(own&&h.x===own.x&&h.z===own.z?60:0),h]); } L.sort((p,q)=>p[0]-q[0]); for(const [,h] of L.slice(0,8)){ const q=lendSill(h); if(q) return q; } return null; }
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
function lendLift(a){ const q=a.L[0], P=player; if(q.s!=='lie') return; q.s='yours'; q.aim=null; q.m.M.material=LND.mov; P.load=a; P.dash=0; a.s='with'; a.t=a.idle=a.re=0; a.m.path=null; sfx('rustle',0.9); say23(a.m,'This way!'); }
// your arms free again: by the door it goes where it belongs, elsewhere before your feet
function lendDown(){ const P=player, a=P.load; P.load=null; if(!a) return; const q=a.L[0], T=a.to, near=Math.hypot(T.x-P.x,T.z-P.z)<2.7; if(q.s!=='yours') return; let x=T.x, z=T.z, ry=T.ry; if(!near){ ry=P.face||0; x=P.x+Math.sin(ry)*0.6; z=P.z+Math.cos(ry)*0.6; if(colsHit(x,z,0.24)||Math.abs(mobFloor(x,undefined,z,0.3)-P.y)>0.5){ x=P.x; z=P.z; } }
  if(FPK>0.55) q.m.position.set(P.x+Math.sin(P.face||0)*0.35,P.y+1.1,P.z+Math.cos(P.face||0)*0.35); lendStand(q,x,z,ry); if(LND.a!==a) return; a.s=near?'thank':'ask'; a.t=a.idle=0; a.bt=4; a.m.path=null; }
// they go ahead of you to the door, and wait when you fall behind
function lendLead(a,m,dt){ const P=player, T=a.to, d=lnFar(P,m), mT=Math.hypot(T.wx-m.x,T.wz-m.z), pT=Math.hypot(T.wx-P.x,T.wz-P.z); if(d>7&&mT<pT){ lendFace(m,P); return; }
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
// whom they miss: one of their own home, else a neighbour who minds them; somebody you do not see from where you are
function lendKin(a){ const c=a.c, P=player, h=a.m.nm.home; let b=null, bs=1e9; for(const o of c.folk){ if(!lendCan(o)) continue; const d=lnFar(o,P); if(d<24||d>78||colsHit(o.x,o.z,0.3)||d<60&&lendSees(o,60)) continue; const H=o.nm&&o.nm.home, s=Math.abs(d-40)-(h&&H&&h.x===H.x&&h.z===H.z?100:0); if(s<bs){ bs=s; b=o; } } return b; }
const lendWord=p=>(p.rig.pl||pplAdopt(p)).key==='peasant_f'?'mother':'father';
// they run where you went, by your own steps
function lendTrail(a,m,dt){ const P=player, T=a.tr, l=T[T.length-1], d=lnFar(P,m); if(!l||Math.hypot(l[0]-P.x,l[1]-P.z)>0.7) T.push([P.x,P.z]); if(T.length>120) T.shift(); while(T.length>1&&Math.hypot(T[0][0]-m.x,T[0][1]-m.z)<0.75) T.shift();
  const left=Math.hypot(T[0][0]-m.x,T[0][1]-m.z)+0.72*(T.length-1); if(d<1.6||left<1.5){ lendFace(m,P); return; } moveMob(m,T[0][0],T[0][1],clamp(left*1.15,1.7,6.6),dt); if(m.stuck>1.2&&T.length>1){ T.shift(); m.stuck=0; } }
function lendTake(a){ a.s='with'; a.t=a.idle=0; a.tr=[]; a.m.path=null; sfx('rustle',0.4); say23(a.m,'Oh, thank you!'); a.bt=2; }
// whoever is missed stands where they are, looks about and calls
function lendCall(a,p,dt){ const m=a.m; if(a.s==='meet'||a.s==='thank'){ lendFace(p,a.s==='thank'&&a.t>0.8?player:m); return; } p.moving=false; p.speedNow=0; a.ct=(a.ct===undefined?1:a.ct)-dt; if(a.ct<=0){ a.ct=rand(4.5,6.5); p.face=(p.face||0)+rand(0.9,2.4)*(Math.random()<0.5?-1:1); if(!p.greet) knDo(p,knHand(p)?'hail':'nod'); } }

// ---- the three kinds: how each begins, starts before you, goes on and ends ----
const LNK={
  apples:{
    begin(a){ const b=a.m; b.rig.look.parts.push(armPart('handL','basketE')); lendGear(b); for(let i=0;i<5;i++){ const M=new THREE.Mesh(furnGeo('apple'),LND.mov); M.castShadow=M.receiveShadow=true; a.L.push({s:'in',i,m:M,t:0,x:0,y:0,z:0}); lendIn(a,a.L[i]); } return true; },
    start(a,d){ const m=a.m, F=d<15&&d>4&&lendSees(m,16)?lendFloor(m):null; if(!F) return; const H=lendHand(a).clone(); lendCount(a); a.s='tip'; a.t=0; m.path=null; m.moving=false; m.kact={c:'Hit_Chest',t:simT+0.7}; sfxAt('rustle',m.x,m.z,0.8);
      F.forEach((p,i)=>{ const q=a.L[i]; if(q.m.parent) q.m.parent.remove(q.m); scene.add(q.m); Object.assign(q,{s:'fall',t:-0.07*i,T:1.35+0.12*i,x0:H.x,y0:H.y,z0:H.z,x:p[0],y:p[1]+0.043,z:p[2]}); }); say23(m,'Oh no, my apples!'); },
    tip:2.1, done:a=>a.L.every(q=>q.s==='in'),
    alone(a){ const m=a.m, N=a.c.folk.filter(o=>o!==m&&lendCan(o)&&lnFar(o,m)<32).sort((p,q)=>lnFar(p,m)-lnFar(q,m)); a.nb=N[0]||null; if(a.nb){ a.nb.lnd=a; lendLoose(a.nb); } },
    over(a,d){ if(d>62||a.t>40) return true; if(!a.L.every(q=>q.s==='in')||a.t<2) return false; if(a.nb&&d<40&&!a.nod){ a.nod=1; a.t=37; a.m.kact={c:'Yes',t:simT+1.6}; return false; } return !a.nod||a.t>39; },
    ai(a,m,dt){ if(a.s==='others') lendHelp(a,m,dt); else if(a.s==='tip'){ m.moving=false; m.speedNow=0; if(a.t>0.7){ let x=0, z=0; for(const q of a.L){ x+=q.x; z+=q.z; } m.face=Math.atan2(x/5-m.x,z/5-m.z); } } else return false; return true; } },
  sack:{
    begin(a){ a.m.load=1; a.L.push({s:'arms',m:lendSack(),t:0,x:0,y:0,z:0}); return true; },
    start(a,d){ const m=a.m, P=player; if(!(d<14&&d>4&&lendSees(m,15))) return; const T=lendDoor(a,m.x,m.z); if(!T) return; const f=Math.atan2(P.x-m.x,P.z-m.z); let q=null; for(const w of [0,0.5,-0.5,1,-1]){ const x=m.x+Math.sin(f+w)*0.62, z=m.z+Math.cos(f+w)*0.62; if(!colsHit(x,z,0.26)&&Math.abs(mobFloor(x,undefined,z,0.3)-m.y)<0.25){ q=[x,z,f+w]; break; } } if(!q) return;
      lendCount(a); a.to=T; a.s='tip'; a.t=0; m.path=null; m.moving=false; m.load=0; m.face=q[2]; m.kact={c:'Farm_Harvest',t:simT+1.1}; lendStand(a.L[0],q[0],q[1],q[2]); say23(m,'Too heavy for me…'); },
    tip:1.6, done:()=>false,
    alone(a){ a.m.path=null; a.gt=0; },
    over(a,d){ const q=a.L[0], T=a.to; if(a.t>70||d>70) return true; return q.s==='arms'&&(Math.hypot(T.wx-a.m.x,T.wz-a.m.z)<1.4||d>26&&!ctrSeen(a.m.x,a.m.z,70)); },
    ai(a,m,dt){ const q=a.L[0]; if(a.s==='tip'){ m.moving=false; m.speedNow=0; return true; } if(a.s==='with'){ lendLead(a,m,dt); return true; }
      if((a.s==='ask'||a.s==='others'&&q.s!=='arms')&&lnFar(m,q)>1.1&&!(m.stuck>2)){ if(lnFar(m,q)>6&&(!m.path||m.pi>=m.path.length)) lendGo(a,m,q.x,q.z); if(!(m.path&&lnFar(m,q)>2.5&&lendWalk(m,dt,2.2))) moveMob(m,q.x,q.z,1.8,dt); return true; }
      if(a.s!=='others') return false; if(q.s==='lie'){ lendFace(m,q); if(!a.gt) m.kact={c:'Farm_Harvest',t:simT+1}; a.gt+=dt; if(a.gt>0.8){ q.s='arms'; q.aim=null; q.m.M.material=LND.mov; m.load=1; lendGo(a,m,a.to.wx,a.to.wz); } return true; }
      if(!lendWalk(m,dt,1.5)) lendFace(m,a.to); return true; } },
  child:{
    begin(a){ const p=lendKin(a); if(!p) return false; a.p=a.w=p; p.lnd=a; lendLoose(p); return true; },
    start(a,d){ const m=a.m; if(d>3.2||!lendSees(m,9)&&d>1.4) return; lendCount(a); a.s='tip'; a.t=0; m.path=null; m.moving=false; say23(m,'I can’t find my '+lendWord(a.p)+'!'); },
    tip:0.9, done:()=>false,
    alone(a){ lendGo(a,a.m,a.p.x,a.p.z); },
    over:a=>a.t>60||lnFar(a.m,a.p)<1.9||lnFar(a.m,player)>45&&!ctrSeen(a.m.x,a.m.z,80),
    ai(a,m,dt){ const P=player, p=a.p; if(m===p){ lendCall(a,p,dt); return true; } if(a.s==='with'){ lendTrail(a,m,dt); return true; } if(a.s==='others'){ if(!lendWalk(m,dt,3)) moveMob(m,p.x,p.z,2.4,dt); return true; }
      if(a.s==='meet'||a.s==='thank'){ if(lnFar(m,p)>0.95&&!(m.stuck>2)) moveMob(m,p.x,p.z,3.6,dt); else lendFace(m,p); return true; } if(a.s==='ask'){ const d=lnFar(m,P); a.gw=(a.gw||0)-dt; if(d<1.7) a.go=0; else if(d>2.7&&a.gw<0) a.go=1; if(a.go&&m.stuck>1){ a.go=0; a.gw=1.5; m.stuck=0; } if(a.go){ moveMob(m,P.x,P.z,d>5?3.4:2.4,dt); return true; } } return false; } } };

// ---- what they do meanwhile (from update, in place of their day) ----
function lendAI(m,dt){ const a=m.lnd, P=player; if(LND.a!==a){ m.lnd=null; m.load=0; return false; } if(m.pose||m.hidden) dayUp(m); if(a.s==='come'&&m===a.m){ if(!lendWalk(m,dt,a.k==='child'?3.2:a.k==='sack'?1.5:2)&&lnFar(P,m)<26) lendFace(m,P); return true; } if(LNK[a.k].ai(a,m,dt)) return true;
  const d=lnFar(P,m); if(a.s==='thank'&&m===a.w&&d>2.3&&a.t<4&&!a.paid){ moveMob(m,P.x,P.z,1.6,dt); return true; } lendFace(m,P); return true; }

// ---- its course (each frame; most of it twice a second) ----
function lendTick(dt){ const L=LND, a=L.a, P=player; if(a){ a.t+=dt; for(const q of a.L) if(q.s==='fall'||q.s==='up'||q.s==='set'){ q.t+=dt; if(q.s==='set') lendSet(q); else lendFly(a,q); } } if(P&&P.load&&(!P.alive||P.riding||P.swimming||P.climbing||P.gliding||P.sit||P.build||P.boat||P.hurt>0.2||P.load!==a)) lendDown();
  L.q-=dt; if(L.q>0||!P||!skills) return; const e=0.5-L.q; L.q=0.5; if(L.old.length||L.left.length) lendTidy();
  const c=cityOf(P.x,P.z,0); if(!a){ if(!c||!c.spawned) return; if(!pth().lnd) L.t=Math.min(L.t,3); if(!(L.t<=0)){ L.t-=e; if(L.t>0) return; } if(lendFree(c)) L.t=lendBegin(c); return; }
  const m=a.m, K=LNK[a.k], d=lnFar(P,m), bad=o=>o&&(o.dead||o.lnd!==a||!mobs.includes(o)||o.enemy||o.threat||o.hurt>0); if(bad(m)||bad(a.p)||mobs.some(o=>!o.dead&&Math.abs(o.x-m.x)<10&&Math.abs(o.z-m.z)<10&&workerFoe(o,m))){ lendEnd(a,rand(60,90)); return; }
  const ok=lendFree(a.c);
  if(a.s==='come'){ if(!ok||a.t>70||d>100){ lendEnd(a,rand(10,20)); return; } K.start(a,d); if(a.s!=='come') return;
    a.re-=0.5; const far=a.goal?Math.hypot(a.goal.x-P.x,a.goal.z-P.z):1e9; if(far>(a.k==='child'?5:15)&&a.re<=0||!m.path||m.pi>=m.path.length&&a.re<=0){ const g=a.k==='child'?{x:P.x,z:P.z}:lendSpot(a); a.re=a.k==='child'?2:4; if(g){ a.goal=g; lendGo(a,m,g.x,g.z); } } return; }
  if(a.s==='tip'){ if(a.t>K.tip){ a.s='ask'; a.t=0; a.bt=0.4; } return; }
  if(a.s==='ask'){ a.idle+=0.5; if(K.done(a)){ a.s='thank'; a.t=0; return; } if(!ok||d>40||a.idle>50){ a.s='others'; a.t=0; K.alone(a); return; }
    a.bt-=0.5; if(a.bt<=0&&d<26&&!m.greet&&!m.moving&&sees23(m)){ a.bt=rand(7,10); knDo(m,knHand(m)?'hail':'nod'); } return; }
  if(a.s==='with'){ if(a.k==='child'){ const p=a.p, D=lnFar(m,p); if(D<11&&!wallBetween(m.x,m.y+0.9,m.z,p.x,p.y+0.9,p.z)){ a.s='meet'; a.t=0; if(!p.greet) knDo(p,knHand(p)?'hail':'nod'); say23(p,'There you are!'); } else if(d>45||a.t>240){ a.s='others'; a.t=0; K.alone(a); } } else if(a.t>240) lendDown(); return; }
  if(a.s==='meet'){ if(lnFar(m,a.p)<1.3||a.t>8){ a.s='thank'; a.t=0; } return; }
  if(a.s==='thank'){ const w=a.w, D=lnFar(P,w); if(!a.paid&&(a.t>4||D<2.7&&a.t>(a.k==='child'?1.4:0.5))){ if(D>30){ lendEnd(a,rand(90,150)); return; } a.paid=1; a.t=0; w.kact={c:'Yes',t:simT+1.6}; say23(w,LN_THANK[(Math.random()*LN_THANK.length)|0]); if(P.food<75&&!(inv.bread>0)) give('bread',1); else give('coins',2); flyBits(w.x,w.y+1.2,w.z,'#f4c542',4); knAdd(w,'help'); } else if(a.paid&&a.t>2.6) lendEnd(a,rand(90,150)); return; }
  if(a.s==='others'&&K.over(a,d)) lendEnd(a,rand(90,150)); }
function lendEnd(a,next){ const P=player; LND.a=null; LND.t=next; if(P.load===a) lendDown(); for(const m of [a.m,a.nb,a.p]) if(m&&m.lnd===a){ m.lnd=null; m.path=null; m.waitT=0; m.dk=undefined; m.tact=0; m.stuck=0; m.load=0; }
  if(a.k==='sack'){ const q=a.L[0]; if(q.s==='arms') lendStand(q,a.m.x,a.m.z,a.m.face||0); LND.left.push(q); } else { for(const q of a.L) if(q.s!=='in'&&q.m.parent) q.m.parent.remove(q.m); if(a.k==='apples'&&!a.m.dead) LND.old.push(a.m); } }
// the basket is put away, the sack taken in, where you do not see it
function lendTidy(){ const L=LND; for(let i=L.old.length-1;i>=0;i--){ const m=L.old[i], K=m.rig.look.parts; if(!m.dead&&!m.hidden&&ctrSeen(m.x,m.z,48)) continue; L.old.splice(i,1); const j=K.findIndex(p=>p.arm==='basketE'); if(j>=0&&!m.dead){ K.splice(j,1); lendGear(m); } }
  for(let i=L.left.length-1;i>=0;i--){ const q=L.left[i]; if(q.s==='set'){ q.t+=0.5; lendSet(q); } if(ctrSeen(q.x,q.z,60)) continue; L.left.splice(i,1); scene.remove(q.m); } }
// where to, once you have them with you or it in your arms (the compass)
function lendDot(){ const a=LND.a; return a&&a.s==='with'?a.p||a.to:null; }
// what E offers: the apple, the sack, the child you look at. With your arms full, nothing but to set it down (getActions)
function lendActs(acts){ const a=LND.a, P=player; if(!a||a.s!=='ask'||!P.alive||P.riding) return; const kid=a.k==='child', d=q=>lnFar(q,P), L=(kid?[a.m]:a.L.filter(q=>q.s==='lie')).filter(q=>d(q)<(kid?3.4:2.6)&&Math.abs(q.y-P.y)<1.5); if(!L.length) return; const q=AIM.near?L.sort((p,q)=>d(p)-d(q))[0]:aimOne(L,3.4); if(!q) return;
  const g=acts.findIndex(w=>w.say==='Greet'); if(g>=0) acts.splice(g,1);   // (whoever walks between you and it is not greeted instead)
  const w=kid?['Take along',()=>lendTake(a)]:a.k==='sack'?['Carry',()=>lendLift(a)]:['Pick up',()=>lendPick(a,q)]; acts.push({of:q,key:'E',label:w[0],say:w[0],ok:true,run:w[1]}); }

