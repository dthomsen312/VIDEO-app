// ================= one E, for what you look straight at (edits187) =================
// (the owner, 29 December: "I think there's way too many options for buttons that show up on the screen ... there should be an E
// for interact button and you should have to look directly at the thing you want to interact with"; "the things that players
// hover over are highlighted very slightly") getActions() goes on giving all there is to do near you; what the screen offers,
// and what E does, is only what belongs to the thing you look straight at. Every action is stamped with its thing (a.of: what
// the action itself names, else AIM.th, set where that thing's lines begin). A thing has a box or two (aimBoxes), a ray from
// your eye finds the nearest one, and nothing is reached through a wall. The thing's first action is a tap on E; where it has
// more, holding E opens them as a short list. The old letters go on working for whoever knows them, on that same thing.
// AIM.near (the older checks set window.__near): the plain list of all that is near, and the keys as they were.
const AIM={near:!!window.__near,th:'self',T:[],on:null,acts:[],box:null,hit:0,L:null,held:0,open:false,i:0,mv:0,moved:false,due:0,
  o:[0,0,0],d:[0,0,1],flat:true,html:'',say:'',sayT:-1e9,glow:{k:0,on:null,b:null},hitO:null,hitK:'',lit:1,hb:-1e9,hbk:'',hbm:false};
const aimOf=a=>a.of===undefined?'self':a.of;
function aimPush(...A){ for(const a of A){ const t=a.of===undefined?AIM.th:a.of; delete a.of; Object.defineProperty(a,'of',{value:t,enumerable:false,writable:true,configurable:true}); Array.prototype.push.call(this,a); } return this.length; }
// (a list whose questions, "is E taken?", are about the thing whose lines are being written, not about its neighbours)
function aimList(){ AIM.th='self'; const L=[]; if(AIM.near) return L; L.push=aimPush; L.some=f=>Array.prototype.some.call(L,a=>a.of===AIM.th&&f(a)); return L; }

// ---- where each thing is: boxes {x,z: its middle, y0,y1: foot and top, hx,hz: half its width and depth, ry: its turn, big: a whole building} ----
const aimB=(x,z,y0,y1,hx,hz,ry,o)=>Object.assign({x,z,y0,y1,hx,hz,ry:ry||0},o);
const aimIn=(h,lx,lz,y0,y1,hx,hz,ry,o)=>{ const p=rotL(h.x,h.z,h.ry||0,lx,lz); return aimB(p[0],p[1],h.y+y0,h.y+y1,hx,hz,(h.ry||0)+(ry||0),o); };
// a home's piece of furniture a station stands for: the nearest of the fitting kinds on its floor
function aimPiece(st,kinds,r){ const h=st.h||st.in; if(!h||h.kind!=='house') return null; const c=Math.cos(h.ry), s=Math.sin(h.ry), X=st.x-h.x, Z=st.z-h.z, lx=X*c-Z*s, lz=X*s+Z*c, ly=st.y-h.y; let b=null, bd=r||2.3;
  for(const p of homeAll(h)) if(kinds.includes(p.k)&&!p.out&&Math.abs(p.y-ly)<1.2){ const d=Math.hypot(p.x-lx,p.z-lz); if(d<bd){ bd=d; b=p; } }
  return b&&aimIn(h,b.x,b.z,b.y+0.03,b.y+b.s[1]+(b.k==='chest'?0.21:0.02),b.s[0]/2+0.02,b.s[2]/2+0.02,b.ry); }
const aimAt3=(st,dx,dz,y0,y1,hx,hz,ry)=>{ const p=rotL(st.x,st.z,ry||0,dx,dz); return aimB(p[0],p[1],st.y+y0,st.y+y1,hx,hz,ry||0); };
const AIM_ST={
  bench:st=>aimPiece(st,['bench'],1.6)||aimAt3(st,0,0,0.05,1.15,0.8,0.42,st.s?st.s.ry||0:st.ry||0),
  anvil:st=>aimPiece(st,['anvil'],1)||aimAt3(st,0,0,0.05,1.05,0.42,0.32,st.in?st.in.ry:0),
  furnace:st=>{ const h=st.in, S=st.s; if(h&&h.kind==='smithy'&&!S) return aimAt3(st,0,0,0.05,2.1,0.85,0.65,h.ry); if(h&&S) return aimAt3(st,0,-0.98,0.05,2.1,0.85,0.65,h.ry);
    if(S) return aimB(S.x,S.z,S.y+0.05,S.y+2.4,1.45,1.45,S.ry||0); return aimAt3(st,0,0,0.05,1.55,0.7,0.65,0); },
  hearth:st=>{ const h=st.in; if(h&&h.kind==='house') return aimAt3(st,0,-0.72,0.05,1.7,0.8,0.55,h.ry); return st.t?aimAt3(st,0,-1.4,0.05,0.85,1.02,0.67,0):aimAt3(st,0,-0.8,0.05,1.5,0.8,0.6,h?h.ry:0); },
  oven:st=>aimAt3(st,0,-1.35,0.05,2,0.95,0.85,st.in?st.in.ry:0),
  bed:st=>aimPiece(st,['gbed','bed'],2.6)||aimAt3(st,0,0,0.05,0.9,0.7,1.05,st.in?st.in.ry:0),
  chest:st=>aimPiece(st,['chest'],2.2)||aimAt3(st,0,0,0.05,0.7,0.5,0.35,st.in?st.in.ry:0),
  cupboard:st=>aimPiece(st,['press','drawers','shelves'],2.4)||aimAt3(st,0.8,0,0.05,2,0.3,0.6,st.in?st.in.ry:0),
  craft:st=>{ const h=st.in, C=homeCraft(h); return C?aimIn(h,C.x,C.z,C.y+0.16,C.y+(st.craft==='loom'?1.75:st.craft==='larder'?1.6:1.05),st.craft==='loom'?0.2:0.55,0.62,0):null; },
  shop:st=>{ const h=st.in||(st.city||cityOf(st.x,st.z,6)||{houses:[]}).houses.find(h=>h.shop&&Math.hypot(...((p)=>[p[0]-st.x,p[1]-st.z])(rotL(h.x,h.z,h.ry,shopX(h),h.d/2+1.1)))<0.2);
    if(st.stall){ const c=cityOf(st.x,st.z,6), s=c&&c.stalls.find(s=>s.work&&s.work.x===st.x&&s.work.z===st.z); return s?aimB(s.x,s.z,s.y+0.1,s.y+1.75,1.08,0.62,s.ry):null; }
    if(!h) return null; if(tavOf(h)){ const b=tavPlan(h).bar; return aimIn(h,b.c,(b.z0+b.z1)/2,0.15,1.62,(b.x1-b.x0)/2,(b.z1-b.z0)/2+0.02,0); } return aimIn(h,shopX(h),h.d/2+0.22,0.35,2.15,1.14,0.42,0); },
  altar:st=>{ const h=st.in; return h&&h.kind==='cathedral'?aimIn(h,0,-h.d/2+1.6,0.3,2.7,1.36,0.6,0):h?aimIn(h,0,-h.d/2+0.9,0.15,1.75,0.72,0.42,0):aimAt3(st,0,st.y-(st.t?st.t.y:0)>12?-1.3:-1.6,0.05,1.65,1.16,0.52,0); },
  board:st=>aimSpot(st,s=>aimB(s.x,s.z,s.y+0.1,s.y+2.5,1.36,0.22,s.face)), market:st=>aimSpot(st,s=>aimB(s.x,s.z,s.y+0.1,s.y+1.62,1.27,0.63,s.face)),
  coach:st=>aimSpot(st,s=>aimB(s.x,s.z,s.y+0.1,s.y+2.4,1.2,0.6,s.face)), bank:st=>aimSpot(st,s=>aimB(s.x,s.z,s.y+0.1,s.y+3.0,1.42,0.72,s.face)),
  guild:st=>st.aim||(()=>{ const h=st.city&&st.city.houses.find(h=>h.kind==='guild'); return h?aimIn(h,0,-h.d/2+1.25,0.15,1.3,1.72,0.38,0):null; })(),
  well:st=>aimB(st.x,st.z,st.y+0.04,st.y+2.6,0.98,0.98,0), saw:st=>aimIn(st.s,0,-1.4,0.05,1.25,1.32,0.4,0),
  jail:st=>aimAt3(st,0,-0.9,0.05,1.2,0.86,0.5,0), cell:st=>aimAt3(st,0,-0.75,0,2.6,1.5,0.14,0), warmap:st=>aimAt3(st,0,-1.55,0.1,1.5,1.7,1.3,0),
  seat:st=>aimPiece(st,['settle','chair','throne','rocker','stool','round'].slice(0,5),0.7)||aimB(st.x,st.z,(st.fy===undefined?st.y:st.fy)+0.04,(st.fy===undefined?st.y:st.fy)+(st.top||0.46)+0.12,st.two?0.75:0.42,0.4,st.face||0),
  stable:st=>st.inn?aimIn({x:st.inn.x,z:st.inn.z,y:st.y,ry:st.inn.face},STB.x,STB.z,0.05,2.5,STB.w/2,STB.d/2,0):null,
  dock:st=>{ const d=DOCKS.find(d=>d.stations.includes(st)), h=d&&{x:d.x,z:d.z,y:d.y,ry:d.face}; return h?[aimIn(h,0.6,7.4,-0.35-d.y,0.55-d.y,0.55,1.3,0),aimIn(h,0,3.4,0.16-d.y,0.36-d.y,1.1,3,0)]:null; } };
// a stand on the square: the spot it stands on, with the way it faces
const aimSpot=(st,f)=>{ const s=st.city&&townSpots(st.city).find(s=>s.kind===st.kind); return s?f(s):null; };
const aimSize=s=>BSIZE[s.type]||[3,3];
// what moves has its boxes worked out each time; what stands keeps them
function aimBoxes(o){
  if(!o||typeof o==='string') return null;
  if(o.aim) return Array.isArray(o.aim)?o.aim:o.type==='tower'?[o.aim,aimTower(o)]:[o.aim];
  if(o.leaf) return aimDoor(o);
  if(o.hy!==undefined) return o._ab||(o._ab=[aimB(o.x,o.z,o.y-o.hy,o.y+o.hy,o.hx,o.hz,o.ry)]);   // (a garden bed: its middle and half its height)
  if(o.rig||FAUNA[o.kind]||o.kind==='dragon') return [aimMob(o)];
  if(o.uid!==undefined&&o.alive!==undefined&&o.type===undefined) return [aimB(o.x,o.z,o.y+0.03,o.y+1.95,0.34,0.32,o.face||0)];
  if(o.crates){ const y=Math.max(groundAt(o.x,o.z),-0.3), a=o.yaw||0, p=rotL(o.x,o.z,a,0,2.1); return [aimB(o.x,o.z,y+0.06,y+1.25+(o.crates.length?0.6:0),1.0,1.24,a),aimB(p[0],p[1],y+0.6,y+0.84,0.5,1.12,a)]; }
  if(o.type) return o._ab||(o._ab=aimStruct(o));
  if(o._ab) return o._ab; let b=null;
  if(AIM_ST[o.kind]) b=AIM_ST[o.kind](o); else if(o.tier!==undefined&&o.ry!==undefined) b=aimB(o.x,o.z,o.y+0.02,o.y+0.75,0.56,0.32,o.ry);   // (a treasure chest)
  else if(o.goods) b=aimB(o.x,o.z,(o.y||0)-0.05,(o.y||0)+0.55,0.3,0.3,0);   // (a pouch)
  else if(o.t!==undefined&&o.s!==undefined&&OBJ[o.t]) b=aimB(o.x,o.z,o.y-0.3,o.y+5,OBJ[o.t].col*o.s+0.1,OBJ[o.t].col*o.s+0.1,0);
  else if(o.x!==undefined) b=aimB(o.x,o.z,(o.y===undefined?groundAt(o.x,o.z):o.y)-0.05,(o.y===undefined?groundAt(o.x,o.z):o.y)+0.6,0.4,0.4,0);
  b=b?Array.isArray(b)?b:[b]:[]; if(o.goods) return b; return o._ab=b; }
const aimTower=t=>{ const c=TIERS[t.tier].col+0.15; return aimB(t.x,t.z,t.y-0.5,t.y+(t.tier>2?8:2.6),c,c,0,{big:1}); };
function aimMob(m){ const f=m.face||0; if(m.kind==='dragon'){ const k=dragonScale(m); return aimB(m.x,m.z,m.y+0.05,m.y+3*k,1.7*k,4*k,f); }
  const A=FAUNA[m.kind]; if(m.kind==='horse'||m.kind==='mule') return aimB(m.x,m.z,m.y+0.05,m.y+1.95,0.42,1.3,f,{soft:0.55}); if(A) return aimB(m.x,m.z,m.y+0.02,m.y+Math.max(0.35,A.r*2.5),Math.max(0.18,A.r*0.62),Math.max(0.25,A.r*1.7),f,{soft:Math.max(0.05,A.r*0.6)});
  return aimB(m.x,m.z,m.y+0.03,m.y+1.98,0.36,0.32,f,{soft:0.4}); }
// a door: its leaves as they hang now, and while it stands open its doorway too (that last only where nothing nearer is looked at)
function aimDoor(d){ const G=doorLine(d), L=[], y0=d.wy+d.W.v0+0.02, y1=d.wy+d.W.v1; for(let i=0;i<d.leaf.length;i++){ const j=i*4, ax=G[j], az=G[j+1], bx=G[j+2], bz=G[j+3]; L.push(aimB((ax+bx)/2,(az+bz)/2,y0,y1,Math.hypot(bx-ax,bz-az)/2,DTH/2+0.03,Math.atan2(-(bz-az),bx-ax))); }
  if(d.a>0.3) L.push(aimB(d.wx,d.wz,y0,y1,d.W.c,0.12,Math.atan2(d.sn,d.cs),{big:1})); return L; }
function aimStruct(s){ const y=s.y===undefined?groundAt(s.x,s.z):s.y, z=aimSize(s), ry=s.ry||0;
  if(s.type==='woodstore') return [aimB(s.x,s.z,y+0.04,y+2.1,z[0]/2-0.15,z[1]/2-0.2,ry)];
  if(s.type==='warroom') return [aimIn({x:s.x,z:s.z,y,ry},0,0,0.1,1.3,1.35,0.9,0)];
  if(s.type==='nest') return [aimB(s.x,s.z,y-0.2,y+1.6,1.6,1.6,0)];
  if(s.type==='roost') return [aimB(s.x,s.z,y-0.2,y+5,z[0]*0.4,z[1]*0.4,ry,{big:1})];
  return [aimB(s.x,s.z,y-0.5,y+3.6,z[0]*0.42,z[1]*0.42,ry,{big:1})]; }

// ---- the look: out of your eyes it is exact; from behind you it is the way you face, level, and only what is on your floor ----
function aimEye(){ const P=player; if(FPK>0.6){ const e=camera.matrixWorld.elements, p=camera.position; AIM.o[0]=p.x; AIM.o[1]=p.y; AIM.o[2]=p.z; AIM.d[0]=-e[8]; AIM.d[1]=-e[9]; AIM.d[2]=-e[10]; AIM.flat=false; }
  else { AIM.o[0]=P.x; AIM.o[1]=P.y+1.2; AIM.o[2]=P.z; AIM.d[0]=Math.sin(cam.yaw); AIM.d[1]=0; AIM.d[2]=Math.cos(cam.yaw); AIM.flat=true; } }
// how far along the look a box begins (0: you stand in it), or -1. The box is a little larger the farther off it is
function aimHit(b,low){ const O=AIM.o, D=AIM.d, l=low?Math.hypot(D[0],D[2])||1:1, c=Math.cos(b.ry||0), s=Math.sin(b.ry||0), px=O[0]-b.x, pz=O[2]-b.z, far=Math.hypot(px,pz), g=b.big?0:(AIM.flat?0.2:0.07)+0.02*far; let t0=0, t1=1e9;
  if(AIM.flat&&(b.y0>O[1]+1.2||b.y1<O[1]-1.8)) return -1;
  const lx=px*c-pz*s, lz=px*s+pz*c, dx=(D[0]*c-D[2]*s)/l, dz=(D[0]*s+D[2]*c)/l, h=(b.y1-b.y0)/2, n=AIM.flat||low?2:3;
  for(let i=0;i<n;i++){ const o=i===0?lx:i===1?lz:O[1]-b.y0-h, d=i===0?dx:i===1?dz:D[1], H=(i===0?b.hx:i===1?b.hz:h)+g; if(Math.abs(d)<1e-6){ if(Math.abs(o)>H) return -1; continue; } const a=(-H-o)/d, e=(H-o)/d; t0=Math.max(t0,Math.min(a,e)); t1=Math.min(t1,Math.max(a,e)); }
  return t1>=t0?t0:-1; }
// the nearest of a thing's boxes the look meets: [how far, the box, 0 met, 1 a low thing at your feet that the look passes over as it goes down, 2 a whole building]
function aimMeet(o){ let t=-1, b=null, low=0; const L=aimBoxes(o)||[]; for(const q of L){ const h=aimHit(q); if(h>=0&&(!b||(!!b.big&&!q.big)||(!!b.big===!!q.big&&h<t))){ t=h; b=q; } }
  if((!b||b.big)&&!AIM.flat&&AIM.d[1]<-0.45) for(const q of L){ if(q.big||q.y1>AIM.o[1]-0.7||q.y0<AIM.o[1]-2.6) continue; const h=aimHit(q,1); if(h>=0&&h<1.25&&(!low||h<t)){ t=h; b=q; low=1; } }
  return b?[t,b,b.big?2:low]:null; }
// of several things in reach, the one looked at (undefined: none of them, or the plain way)
function aimOne(L,max){ if(AIM.near||!player) return undefined; aimEye(); let r, t=1e9, k=9; for(const o of L){ const m=aimMeet(o); if(!m||m[0]>=(max||8)) continue; if(m[2]<k||(m[2]===k&&m[0]<t)){ r=o; t=m[0]; k=m[2]; } } return r; }
// is a wall, or a shut door that is not the thing itself, between your eye and it
function aimWall(o,t){ if(t<0.5) return false; const O=AIM.o, D=AIM.d, r=t-0.35, x1=O[0]+D[0]*r, y1=O[1]+D[1]*r, z1=O[2]+D[2]*r, n=Math.ceil(r/0.25);
  for(let i=1;i<=n;i++){ const k=i/n, x=O[0]+(x1-O[0])*k, y=O[1]+(y1-O[1])*k, z=O[2]+(z1-O[2])*k, L=cityColsAt(x,z)||builtColsAt(x,z); if(L) for(const w of L) if((w.lo===undefined||y>w.lo)&&(w.hi===undefined||y<w.hi)&&!(w.gate&&w.open)&&!w.animal&&colHit(w,x,z,0.02)) return true; }
  return !o.leaf&&doorBar(O[0],O[1],O[2],x1,y1,z1); }
// a soldier or the ruler of a land, looked at, or its fire: whom you join, and whom you tell that you leave
function aimLord(f){ if(AIM.near) return 'self'; const m=aimOne(mobs.filter(m=>(m.kind==='soldier'||m.kind==='king')&&!m.dead&&!m.hidden&&m.fac===f&&Math.hypot(m.x-player.x,m.z-player.z)<3.6),3.6); if(m) return m;
  return towers.find(t=>t.fac===f&&Math.hypot(t.x-player.x,t.z-player.z)-TIERS[t.tier].col<TIERS[t.tier].reach+2)||'none'; }
// does the look meet the water (its line is there only where deep water lies before you: fishSpot)
function aimWater(){ const O=AIM.o, D=AIM.d; if(AIM.flat) return true; if(D[1]>-0.04) return false; const t=O[1]/-D[1]; return t>0&&t<18&&groundAt(O[0]+D[0]*t,O[2]+D[2]*t)<-0.3; }
// the farmhouse one enlarges: its own front door, so that both words are the door's
function aimPen(s){ const d=farmhouseDoor(s); let b=null, bd=1.8; for(const q of DOORS.by){ const l=Math.hypot(q.wx-d.x,q.wz-d.z); if(l<bd){ bd=l; b=q; } } if(b) return b; const y=groundAt(d.x,d.z); return s._pd||(s._pd={aim:aimB(d.x,d.z,y+0.05,y+2.3,0.8,0.8,0)}); }

// ---- what is looked at, and what there is to do with it ----
function aimScan(){ const T=[]; aimEye(); for(const a of getActions()){ if(a.more) continue; const o=aimOf(a); let e=T.find(q=>q.o===o); if(!e) T.push(e={o,acts:[]}); e.acts.push(a); } const w=a=>a.first?0:a.key==='E'?1:2; for(const e of T) if(e.acts.length>1) e.acts.sort((a,b)=>w(a)-w(b)); AIM.T=T; }
function aimPick(){ let on=null, t=1e9, b=null, k=9, acts=null; aimEye();
  for(const e of AIM.T){ if(typeof e.o==='string') continue; const m=aimMeet(e.o); if(!m) continue; if(m[2]<k||(m[2]===k&&m[0]<t)){ on=e.o; t=m[0]; b=m[1]; k=m[2]; acts=e.acts; } }
  if(on&&k!==1&&aimWall(on,t)) on=null;
  if(!on){ b=null; const by=k=>AIM.T.find(e=>e.o===k), w=by('water'), e=by('out')||by('duel')||by('army')||(w&&aimWater()?w:null)||by('self'); if(e){ on=e.o; acts=e.acts; } }
  AIM.on=on; AIM.box=b; AIM.hit=t; AIM.acts=on?acts:[]; }

// ---- a word or two for each, and its price ----
// (an action may bring its own: say, cost; else the table finds them in its line. 1: the price stands in the line)
const AIM_SAY=[[/^Dismount/,'Dismount'],[/^Land and/,'Land'],[/^Climb down/,'Climb down'],[/Pull in the line/,'Pull in!'],[/Waiting for a bite/,'Reel in'],[/Step ashore/,'Step ashore'],[/^Give it back/,'Give back',1],[/Climb out/,'Climb out'],
  [/^. Pick up /u,'Pick up'],[/Take captive/,'Bind'],[/Light a candle/,'Pray'],[/have prayed/,'Prayed'],[/^. Hand \d+ captive/u,'Hand over'],[/jailer/i,'Jailer'],[/Open the cell/,'Set free'],[/A prisoner of/,'Prisoner'],[/Study the war/,'Study'],
  [/family’s/,'Not yours'],[/Put your goods/,'Store all'],[/Take everything out/,'Take all'],[/Take a loaf/,'Bread'],[/is bare till/,'Empty'],[/Drink from|drunk your fill/,'Drink'],[/Paid for at the bar/,'Paid at the bar'],[/Sleep till/,'Sleep'],[/Lie down/,'Rest'],[/^Cook at/,'Cook'],
  [/^Take the .* egg/,'Take the egg'],[/^Set a .* egg/,'Lay the egg'],[/^Eggs in the nest/,'Eggs'],[/^Feed /,'Feed'],[/^Fly on/,'Fly'],[/rideable at/,'Too young'],[/^Ride your horse/,'Ride'],[/^Tame and ride/,'Tame',1],
  [/^Relight this/,'Light it',1],[/^Pledge your goods/,'Give goods'],[/^Claim the crown/,'Take the crown'],[/^Heir of/,'Heir'],[/^Move against/,'Seize the throne'],[/^Challenge the ruler/,'Duel the ruler'],[/^Rank /,'Rank'],[/^Station 5 troops/,'Post 5 guards'],[/^Upgrade to /,'Raise',1],[/^Douse/,'Douse'],[/^Take this/,'Take it'],
  [/^Recruit 5 soldiers/,'5 soldiers',1],[/^Recruit 3 archers/,'3 archers',1],[/War Room/,'War room'],[/^Stock the fuel/,'Store wood'],[/^Sway this/,'Win over',1],[/torch · locked/,'Locked'],[/^Return to /,'Return'],[/^Join /,'Join'],[/^Press P again/,'Leave for good'],[/^Leave /,'Leave the realm'],
  [/🚪 Close/u,'Close'],[/🚪 Open/u,'Open'],[/Saw a plank/,'Saw 1',1],[/Saw \d+ planks/,'Saw all',1],[/saw bench$/,'Not yours'],[/Work a shift/,'Work'],[/No more shifts/,'Done today'],[/Cast a line/,'Fish'],[/Build a tree house/,'Tree house',1],[/Stand up/,'Stand up'],[/Sit down/,'Sit'],
  [/Unhitch/,'Unhitch'],[/Hitch/,'Hitch'],[/Accept the duel/,'Accept the duel'],[/^. Challenge /u,'Duel'],[/^Let the .* stay/,'Stay'],[/^Lead the/,'Lead'],[/^Enlarge the farmhouse/,'Enlarge',1],[/Attack$/,'Attack']];
const aimName={}; for(const k in RES_NAME) aimName[RES_NAME[k].toLowerCase()]=k; aimName['🪙']='coins';
function aimCost(l){ const c={}; for(const m of l.matchAll(/(\d+) (🪙|[a-z]+(?: meat)?)/gu)) if(aimName[m[2]]&&!c[aimName[m[2]]]) c[aimName[m[2]]]=+m[1]; return Object.keys(c).length?c:null; }
function aimSay(a){ const l=a.label||''; if(player.riding&&player.riding.kind==='dragon') return [/^Land/.test(l)?'Land':'Climb down',null,esc(l.split(' · ').slice(1).join(' · '))]; if(a.say) return [a.say,a.cost||null,'']; if(a.html) return [l.split(' ')[0],null,l.slice(l.indexOf(' ')+1)];
  for(const [r,w,c] of AIM_SAY) if(r.test(l)) return [w,c?aimCost(l):a.cost||null,''];
  return [l.split(' · ')[0].replace(/^[^\p{L}\d]+/u,'')||l,a.cost||null,'']; }

// ---- the one line under the dot in the middle, and the list a held E opens ----
const aimRow=(a,k,on,more)=>{ const [w,c,x]=aimSay(a); return '<div class="a'+(a.ok?'':' dim')+(a.bad?' bad':'')+(on?' on':'')+'">'+(k?'<kbd>E</kbd>':'')+'<b>'+esc(w)+'</b>'+(c?costChips(c,true):'')+(x?'<span class="x">'+x+'</span>':'')+(more?'<u><i></i><i></i><i></i></u>':'')+'</div>'; };
function aimShow(){ const el=$('aim'), L=AIM.open?AIM.L:AIM.acts; let h='';
  if(AIM.open) h=L.map((a,i)=>aimRow(a,false,i===AIM.i)).join('');
  else if(L.length){ const s=L[0].label.replace(/\d+/g,'')+(L[0].ok?1:0), now=performance.now(); if(AIM.on==='self'){ if(s!==AIM.say){ AIM.say=s; AIM.sayT=now; } } else AIM.say='';
    if(AIM.on!=='self'||(now-AIM.sayT<4000&&L[0].ok)||player.fishing||player.riding&&player.riding.kind==='dragon') h=aimRow(L[0],true,false,L.length>1); }
  if(h!==AIM.html){ AIM.html=h; el.innerHTML=h; el.hidden=!h; el.className=AIM.open?'list':''; } }
function aimHide(){ AIM.on=null; AIM.acts=[]; AIM.box=null; AIM.held=0; AIM.open=false; AIM.say=''; if(AIM.html){ AIM.html=''; const el=$('aim'); el.innerHTML=''; el.hidden=true; } }
function aimDo(a){ if(!a) return; if(a.ok&&a.run){ a.run(); AIM.due=0; return; } const el=$('aim'); el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); sfx('click',0.5); }
const aimOpen=()=>{ AIM.open=true; AIM.i=0; AIM.mv=0; AIM.moved=false; for(const k in keys) keys[k]=false; mouseDown=false; }, aimShut=()=>{ if(AIM.open) AIM.html='?'; AIM.open=false; AIM.held=0; AIM.L=null; };
// E goes down: one thing to do, it is done at once; more, a tap does the first when it is let go, and holding it opens the list
function aimDown(){ if(player.build) return; if(AIM.open){ const a=AIM.L[AIM.i]; aimShut(); aimDo(a); return; } aimScan(); aimPick(); const L=AIM.acts; if(!L.length) return; if(L.length<2){ aimDo(L[0]); return; } AIM.L=L.slice(); AIM.held=performance.now(); }
function aimUp(){ if(!AIM.held) return; const a=AIM.L&&AIM.L[AIM.open?AIM.i:0]; AIM.held=0; if(!AIM.open){ AIM.L=null; aimDo(a); } else if(AIM.moved){ aimShut(); aimDo(a); } }
function aimMove(n){ if(!AIM.open||!n) return; const k=AIM.L.length; AIM.i=clamp(AIM.i+n,0,k-1); AIM.moved=true; }
function aimMouse(dy){ AIM.mv+=dy; while(Math.abs(AIM.mv)>=26){ const s=Math.sign(AIM.mv); aimMove(s); AIM.mv-=s*26; } }
// while the list is open: up and down, a number, or Enter; true: the key was the list's
function aimPress(c){ if(c==='KeyW'||c==='ArrowUp') aimMove(-1); else if(c==='KeyS'||c==='ArrowDown') aimMove(1); else if(c==='Enter'||c==='Space') aimDown(); else if(/^Digit[1-9]$/.test(c)){ const a=AIM.L[+c.slice(5)-1]; if(a){ aimShut(); aimDo(a); } } else if(c!=='KeyA'&&c!=='KeyD') return false; return true; }
// the letters of old, on the thing looked at
function aimKey(k){ aimScan(); aimPick(); const a=AIM.acts.find(a=>a.key===k); if(a){ aimDo(a); return true; } return false; }
// every frame: what is looked at, its line, the list, the glow
function aimTick(dt){ const off=!running||paused||!player||!player.alive||AIM.near||INTRO.on||BM.open||OW.open||anyOverlay()||!!player.build; const G=AIM.glow;
  if(off){ if(AIM.on||AIM.html) aimHide(); G.k=0; G.on=null; aimLess(); return; }
  if((AIM.due-=dt)<=0){ AIM.due=0.1; aimScan(); }
  if(AIM.open){ aimEye(); const o=AIM.on, q=typeof o==='string'?1:AIM.T.some(e=>e.o===o); if(!q) aimShut(); } else aimPick();
  if(AIM.held&&!AIM.open&&performance.now()-AIM.held>250) aimOpen();
  aimShow(); aimLess();
  // the glow: on what E is for, else on what your hand would strike; it comes in a tenth of a second and breathes a little
  let b=AIM.on&&typeof AIM.on!=='string'?aimBoxes(AIM.on).filter(b=>!b.big):null, on=AIM.on; if(!b||!b.length){ on=AIM.hitO||null; b=on?aimHand(on,AIM.hitK):null; if(!b) on=null; }
  if(on!==G.on){ if(G.k>0.02&&G.on){ G.k=Math.max(0,G.k-dt*14); if(G.k>0.02) return; } G.on=on; G.k=0; }
  G.b=b&&b.length?b:null; G.k=G.b?Math.min(1,G.k+dt*8):Math.max(0,G.k-dt*8); }
// what your hand or tool would strike, as pickTarget has found it: a tree, a stone, an animal, a wall
function aimHand(o,k){ if(k==='mob') return [aimMob(o)]; if(k==='avatar') return [aimB(o.x,o.z,o.y+0.03,o.y+1.95,0.36,0.34,o.face||0)]; const D=OBJ[o.t], s=o.s||1; if(k==='struct'||!D) return null;
  if(D.top){ const r=(D.col||0.8)*s*1.25+0.2; return [aimB(o.x,o.z,o.y+0.02,o.y+(D.top||1)*s+0.4,r,r,0)]; } if(TALL[o.t]) return [aimB(o.x,o.z,o.y+0.05,o.y+2.6,(D.col||0.3)*s+0.22,(D.col||0.3)*s+0.22,0,{soft:-0.7})]; const r=0.65*Math.max(1,s*0.8); return [aimB(o.x,o.z,o.y+0.03,o.y+1.1*Math.max(0.6,s),r,r,0)]; }

// ---- the tools: the one in your hand stays on the screen, the others only while you change them ----
function aimLess(){ if(AIM.near) return; const now=performance.now(), k=player?player.sel+'|'+(player.build||'')+'|'+TOOLS.map(t=>t==='hand'||inv[t]>0?1:0).join(''):''; if(k!==AIM.hbk){ AIM.hbk=k; AIM.hb=now; } const m=!!player&&!player.build&&now-AIM.hb>3500; if(m!==AIM.hbm){ AIM.hbm=m; $('hotbar').classList.toggle('less',m); } }

// ---- the glow in the picture (postFinal): where a dot of the picture lies inside the box, in the box's own frame ----
const _aimM=new THREE.Matrix4(), _aimQ=new THREE.Matrix4(), _aimV=new THREE.Vector3(1,1,1);
function aimGlow(U){ const G=AIM.glow; if(!G.b||G.k<=0.004||!AIM.lit){ U.hiK.value=0; return; } U.hiK.value=G.k*AIM.lit; U.hiO.value.set(1.5/POST.W,1.5/POST.H);
  for(let i=0;i<2;i++){ const b=G.b[i], S=U.hiS.value[i]; if(!b){ S.set(-1,-1,-1,0); continue; } S.set(b.hx,(b.y1-b.y0)/2,b.hz,b.soft||0.05);  _aimQ.makeRotationY(b.ry); _aimQ.setPosition(b.x,(b.y0+b.y1)/2,b.z); U.hiM.value[i].copy(_aimQ).invert().multiply(camera.matrixWorld); } }

// ---- one menu for all the rest, on Tab: each with its letter, which opens it without the menu too ----
const MENU2=()=>[...MENUS,...(player.fac?[['J','Court','<path d="M4 18h16l1.500-10-5 3.500L12 5l-4.500 6.500L2.500 8z" fill="currentColor"/><path d="M4 21h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',()=>toggleOverlay('court')]]:[]),
  ['L','Your place','<path d="M3 21v-4h5v-5h5V7h5V3h3v18z" fill="currentColor"/>',()=>toggleOverlay('place')],
  ...($('giftbtn').hidden?[]:[['N','Gift','<path d="M3 9h18v4H3zM5 14h6v7H5zM13 14h6v7h-6z" fill="currentColor"/><path d="M12 9C7 9 6 3 9 3c2 0 3 3 3 6 0-3 1-6 3-6 3 0 2 6-3 6z" fill="none" stroke="currentColor" stroke-width="2"/>',()=>{ hideOverlay('menu'); openGift(); },1]]),
  ...(menuArmy()?[['Tab','Battle','<path d="M4 3l9 9-2 2L2 5zM20 3l-9 9 2 2 9-9zM6 15l3 3-4 4-2-2zM18 15l-3 3 4 4 2-2z" fill="currentColor"/>',()=>{ hideOverlay('menu'); bmToggle(); }]]:[])];
const menuArmy=()=>!!player.fac&&playerRules()&&mobs.some(m=>m.myTroop&&!m.dead);
function menuTab(){ if(AIM.near||BM.open){ bmToggle(); return; } if(!$('menu').hidden){ hideOverlay('menu'); if(menuArmy()) bmToggle(); else requestLock(); return; }
  if(anyOverlay()){ for(const id of ['guide','wheel','realm','colony','mapview','town','court','place','shop']) if(!$(id).hidden){ hideOverlay(id); requestLock(); } return; }
  const L=MENU2(), B=$('menu-body'); B.style.setProperty('--n',L.length>8?5:4); B.innerHTML=L.map((m,i)=>'<button data-i="'+i+'"'+(m[4]?' class="hot"':'')+'><svg viewBox="0 0 24 24">'+m[2]+'</svg>'+m[1]+'<kbd>'+m[0]+'</kbd></button>').join('');
  B.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>L[+b.dataset.i][3]())); showOverlay('menu'); }
