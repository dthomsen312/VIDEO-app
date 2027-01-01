// ================= each tool its own work; the land shaped by hand (edits245) =================
// (the owner, 1 January: a tool "should only do what a tool does, period"; all of them fight, "with all of them doing varying amounts of damage"; "players should be
// able to alter the terrain. If they dig dirt, it should be added to their inventory. And over time, grass grows onto the dirt"; "a left click to dig and a right
// click to place dirt"; "seamlessly add itself to the environment, like a dirt mound or a dirt hill"; stumps come out with the shovel and leave "no hole in the ground")
// - TWK: what each tool does and how hard it hits. Axe: trees, logs, timber. Pickaxe: rock, ore, stone. Shovel: earth, clay, stumps. Bare hand: plants, and a little of the rest.
// - MOU: a spadeful of earth is 1.8 cubic metres and one dirt, both ways. It moves the ground's own points (`terra`, two metres apart) and then slides until it lies:
//   nowhere steeper than one can walk, so nobody is ever caught in a pit, and a heap's flanks bear grass again. What something stands on never moves (mouHeld).
// - Fresh earth is a worn place of wearpath.js: bare at once, grown over in three days. Below seven metres, in caves and under overhangs the shovel digs as before (digAim).
// - Rock lies open where the land as made is as steep as what is painted as rock, or in the banded country: that is the pickaxe's.
const TWK={dmg:{hand:6,hammer:8,rammer:8,shovel:9,pickaxe:12,hatchet:16,sword:24},say:{hatchet:'Needs a hatchet',pickaxe:'Needs a pickaxe',shovel:'Needs a shovel'}};
// what a thing of the land asks for: [the tool, whether the bare hand may do it too]
function twkOf(o){ const t=o.t; return isWoody(t)||t===LOG?['hatchet',1]:t===ROCK||t===ICE?['pickaxe',1]:t===BOULDER||t===IRON||t===COAL||t===SILVERV||t===GOLDV?['pickaxe',0]:t===CLAY?['shovel',1]:['hand',1]; }
// a word in the middle of the screen, not again while it still stands there
function twkSay(w){ if(!floats.some(f=>f.t===w)) floatText(w); }
// is this the work of what you hold? If not: a dull blow, and the word for the tool it needs
function twkMay(o){ const q=twkOf(o), t=curTool(); if(t===q[0]||q[0]==='hand'||t==='hand'&&q[1]) return true; twkSay(TWK.say[q[0]]); sfx('thud',0.3); return false; }
// a click at a thing of the land: plants are picked by the bare hand and by nothing else (flowers.js, where it is there, picks them)
function twkDo(o){ if(twkOf(o)[0]==='hand'){ if(curTool()!=='hand') return; if(typeof flwPick==='function'){ flwPick(o); return; } } gather(o); }
// whom a stroke of the shovel is meant for: somebody right under the dot, or a foe an arm's length off; never a beast of your own
function twkFoe(t){ if(!t||t.kind!=='mob'&&t.kind!=='avatar') return false; const o=t.obj; if(t.kind==='mob'&&(o.owner===MY_ID||o.pen||o.led)) return false; aimEye(); if((aimBody(o,t.kind)||[]).some(b=>aimOff(b)===0)) return true;
  return t.d<2.6&&(t.kind==='avatar'||beast(o)||!!o.fac&&!civilian(o)&&hostileToPlayer(o.fac,o)); }

// ---- the earth ----
const MOU={R:2.6,V:1.8,UP:0.58,CUT:0.69,TOP:0.4,r:false,at:null,no:'',key:'',H:new Map()}, MOU8=[[1,0,2],[-1,0,2],[0,1,2],[0,-1,2],[1,1,2.8284],[-1,-1,2.8284],[1,-1,2.8284],[-1,1,2.8284]];
// the land as it was made, without what was dug or heaped: its height, how steep it is there; how steep the very triangle one sees is
function mouG(x,z){ if(!terra.size) return groundAt(x,z); natOnly=true; const h=groundAt(x,z); natOnly=false; return h; }
function mouSl(x,z){ if(!terra.size) return slopeAt(x,z); natOnly=true; const s=slopeAt(x,z); natOnly=false; return s; }
function mouTri(x,z){ const gx=x/CELL, gz=z/CELL, i=Math.floor(gx), j=Math.floor(gz), b=madeH(i+1,j), c=madeH(i,j+1); if(gx-i+gz-j<=1){ const a=madeH(i,j); return Math.hypot(b-a,c-a)/CELL; } const d=madeH(i+1,j+1); return Math.hypot(d-c,d-b)/CELL; }
// does rock lie open there (as terrainColor paints it)
const mouHeap=(x,z)=>(terra.get(gk(Math.round(x/CELL),Math.round(z/CELL)))||0)>0.05;   // (earth laid there stands over the land as it was made)
function mouRock(x,z){ const s=mouTri(x,z), h=mouG(x,z); if(h<1.5) return false; if(CITIES.length&&cityOf(x,z,0)) return s>0.855; const b=biomeAt(x,z,h,moistAt(x,z),s); return b===B_DESERT?s>1.33:b===B_MESA?s>0.593||h>10:s>0.855; }
// a point of the ground that must stay as it is: it bears something (rammer.js), a wall's foot is near, it is dug into the open below
function mouHeld(i,j,k,by){ const key=structVer+'|'+claimVersion+'|'+wallsFor+'|'+player.fac+'|'+blocks.size+'|'+editCols.size; if(MOU.key!==key||MOU.H.size>6000){ MOU.key=key; MOU.H.clear(); } let h=MOU.H.get(k); if(h===undefined) MOU.H.set(k,h=editCols.has(k)||lvgHeld(i,j,k,player.fac,by())||wallNear(i*CELL,j*CELL,3)); return h; }
// so many spadefuls laid at a place (or taken, n below nought): heaped as they fall, then sliding, a point and its neighbours at a time, until no step is steeper than loose
// earth lies or the land was made, and no heap's top stands up like a spike over the four points round it. Gives the points that moved, [i, j, the ground's own change there]; null where too little would
function mouWork(x,z,n){ const M=new Map(), Q=[], L=[], R=MOU.R, vol=MOU.V*Math.abs(n); let B=null, W=0, W0=0, V=0, c=0; const by=()=>B||(B=lvgBy(null,x,z,16)), push=p=>{ if(!p.q){ p.q=true; Q.push(p); } };
  const pt=(i,j)=>{ const k=gk(i,j); let p=M.get(k); if(!p){ const t=terra.get(k)||0, h=gridH(i,j); M.set(k,p={i,j,t,h,n:h-t,held:mouHeld(i,j,k,by),q:false}); } return p; };
  for(let i=Math.floor((x-R)/CELL);i<=(x+R)/CELL;i++) for(let j=Math.floor((z-R)/CELL);j<=(z+R)/CELL;j++){ const d=((i*CELL-x)**2+(j*CELL-z)**2)/(R*R); if(d>=1) continue; const w=(1-d)**2, p=pt(i,j); W0+=w; if(!p.held){ W+=w; L.push([p,w]); } }
  if(W<0.3*W0||!L.length) return null; const a=Math.min(vol/(4*W),0.42*Math.abs(n))*Math.sign(n); for(const [p,w] of L){ p.h=clamp(p.h+a*w,p.n-7,p.n+7); push(p); }
  for(let s=0;s<Q.length&&c<9000;s++){ const p=Q[s]; p.q=false; for(const [di,dj,D] of MOU8){ c++; const q=pt(p.i+di,p.j+dj), u=p.h>q.h?p:q, v=u===p?q:p, e=u.h-v.h-Math.max((u.h>u.n+0.02?MOU.UP:MOU.CUT)*D,u.n-v.n); if(e<0.012||u.held&&v.held) continue;
      if(u.held) v.h+=e; else if(v.held) u.h-=e; else { u.h-=e/2; v.h+=e/2; } push(q); push(p); }
    if(p.held||p.h<p.n+0.3) continue; const N=[0,1,2,3].map(k=>pt(p.i+MOU8[k][0],p.j+MOU8[k][1])); if(N.some(q=>q.held)) continue; const e=p.h-(N[0].h+N[1].h+N[2].h+N[3].h)/4-Math.max(MOU.TOP,p.n-(N[0].n+N[1].n+N[2].n+N[3].n)/4);
    if(e>0.012){ p.h-=e*0.8; push(p); for(const q of N){ q.h+=e*0.2; push(q); } } }
  const out=[]; for(const p of M.values()){ if(p.held) continue; const t=clamp(r2(p.h-p.n),-7,7); if(Math.abs(t-p.t)<0.005) continue; out.push([p.i,p.j,t]); V+=(t-p.t)*4; } return V*Math.sign(n)<0.25*vol?null:out; }
// how far the ground moved at a place, from how far its points did (M: a point's key to its move)
function mouBy(M,x,z){ const gx=x/CELL, gz=z/CELL, i=Math.floor(gx), j=Math.floor(gz), u=gx-i, v=gz-j, f=(a,b)=>M.get(gk(a,b))||0; return u+v<=1?f(i,j)*(1-u-v)+f(i+1,j)*u+f(i,j+1)*v:f(i+1,j+1)*(u+v-1)+f(i,j+1)*(1-u)+f(i+1,j)*(1-v); }
// what lies there when earth has moved (D: [i, j, by how much]; every page does it for itself): bare earth where it moved, and the small plants that stood in it are gone for good
function mouMoved(D,own){ if(!D.length||D.length>400) return; const M=new Map(); let xa=1e9, xb=-1e9, za=1e9, zb=-1e9; for(const [i,j,d] of D){ M.set(gk(i,j),d); if(Math.abs(d)<0.015) continue; xa=Math.min(xa,i*CELL); xb=Math.max(xb,i*CELL); za=Math.min(za,j*CELL); zb=Math.max(zb,j*CELL); } if(!(xb-xa<80&&zb-za<80)) return;
  const V=[0,0,0,0]; for(let a=xa-CELL;a<xb+CELL;a++) for(let b=za-CELL;b<zb+CELL;b++){ let m=0; for(let e=0;e<4;e++) m=Math.max(m,V[e]=Math.min(30,Math.abs(mouBy(M,a+0.25+(e&1)/2,b+0.25+(e>>1)/2))*150)); if(m<2.5||!trodFree(a+0.5,b+0.5)) continue; for(let e=0;e<4;e++) if(V[e]>=2.5) trodPut(a+0.25+(e&1)/2,b+0.25+(e>>1)/2,V[e]); }
  const x=(xa+xb)/2, z=(za+zb)/2, R=Math.hypot(xb-xa,zb-za)/2+CELL, T=TROD; mdwRedo(x,z,R); for(let i=Math.floor((x-R)/16);i<=(x+R)/16;i++) for(let j=Math.floor((z-R)/16);j<=(z+R)/16;j++){ const n=(j&15)<<4|(i&15); if(T.slot[n]===trodKey(i,j)){ T.st[n]=-1e9; T.roll=(n+255)&255; } }
  for(let cx=Math.floor((x-R)/CHUNK);cx<=(x+R)/CHUNK;cx++) for(let cz=Math.floor((z-R)/CHUNK);cz<=(z+R)/CHUNK;cz++){ const c=chunks.get(ck(cx,cz)); if(c&&c.objs) for(const o of c.objs) if(!o.cleared&&!o.ore&&o.t!==CLAY&&!(OBJ[o.t].col>0)&&Math.abs(o.x-x)<R&&Math.abs(o.z-z)<R&&Math.abs(mouBy(M,o.x,o.z))>0.12){ mouRoot(o); if(own&&net.active) net.ev({t:'obj',cx:c.cx,cz:c.cz,i:c.objs.indexOf(o),at:-1}); } } }
// a plant or a stump out of the ground, roots and all: nothing grows there again (saved as harvested, its time -1)
function mouRoot(o){ if(o.faded) unfade(o); o.alive=false; o.cleared=o.rooted=true; o.pry=0; writeObj(o); STUMP.t=0; STUMP.k=null; }

// ---- the shovel in your hands ----
// where a stroke goes: what you look at, as far as it reaches; looking out over the land a long step ahead; looking up, nowhere
function mouSpot(){ const a=aimRay(5.5); if(a||_rd.y>0.02) return a; const p=digSpot(), y=groundAt(p.x,p.z); return Math.abs(y-player.y)>3?null:{x:p.x,y,z:p.z,px:p.x,py:y+0.1,pz:p.z,block:null}; }
const mouBusy=P=>!!(P.riding||P.boat||P.swimming||P.climbing||P.gliding||P.sit);
// what it would be at besides the ground: somebody, a stump, a clay bank
function mouAt(){ const t=pickTarget(); if(twkFoe(t)) return {k:'foe',t}; const s=mouStump(); return s?{k:'stump',s}:t&&t.kind==='obj'&&t.obj.t===CLAY?{k:'clay',t}:null; }
// left: a stroke at somebody, a stump, a clay bank, else a spadeful of earth out of the ground and into your bag. Right: one out of your bag and onto the ground
function mouBlow(fill){ const P=player, big=colony.tech.engineering?2:1; P.toss=!!fill; if(mouBusy(P)){ P.cd=0.3; return; } P.cd=0.34;
  if(fill){ if(!((inv.earth||0)>=1)){ twkSay('No dirt'); return; } }
  else { const q=mouAt(); if(q&&q.k==='foe'){ P.cd=0.42; P.swing=1; P.hitK=q.t.kind; if(q.t.kind==='mob') attackMob(q.t.obj); else strikePlayer(q.t.obj); return; } if(q&&q.k==='stump'){ P.cd=0.5; P.swing=1; mouPry(q.s); return; } if(q){ P.swing=1; gather(q.t.obj); return; } if(P.dig==='path'){ P.swing=1; useShovel(); return; } }
  P.swing=1; const a=mouSpot(); if(!a) return; if(a.block){ if(!fill) twkSay(TWK.say[a.block.t==='stone'?'pickaxe':'hatchet']); return; }
  const i=Math.round(a.x/CELL), j=Math.round(a.z/CELL), t=terra.get(gk(i,j))||0, deep=()=>{ digAim(!!fill); }; if(featAt(a.x,a.z)||Math.abs(groundAt(a.x,a.z)-a.y)>0.6||!fill&&t<-6.9){ deep(); return; }
  const why=digAllowed(a.x,a.y,a.z); if(why){ twkSay(why); return; } if(!fill&&t<=0.05&&mouRock(a.x,a.z)){ twkSay(TWK.say.pickaxe); sfx('thud',0.3); return; } if(fill&&t>6.9){ twkSay('High enough'); return; }
  const n=fill?Math.min(big,Math.floor(inv.earth)):big, L=mouWork(a.x,a.z,fill?n:-n); if(!L){ if(editCols.size) for(let e=0;e<9;e++) if(editCols.has(gk(i+e%3-1,j+Math.floor(e/3)-1))){ deep(); return; } twkSay(madeH(i,j)<0.5?'Too close to the water':onRoad(a.x,a.z,5)?'Too close to the road':'Too close to a building'); return; }
  const D=L.map(q=>[q[0],q[1],q[2]-(terra.get(gk(q[0],q[1]))||0)]); lvgEarth(L,1); mouMoved(D,1); const y=groundAt(a.x,a.z);
  if(fill){ inv.earth-=n; renderRes(); addXp('building',1); setTimeout(()=>{ sfx('soil'); burst(a.x,y+0.25,a.z,'#7a5e44',9); },130); return; }
  give('earth',n); if(regionAt(a.x,a.z,mouG(a.x,a.z),moistAt(a.x,a.z),0)===REG_CLAY) give('clay',n); addXp('mining',1); sfx('spade'); burst(a.x,a.y+0.05,a.z,'#7a5e44',7); flyBits(a.x,a.y+0.25,a.z,'#7a5e44',3); }
// the right button held down with the shovel in hand
function mouHold(){ const P=player; if(!P.alive||P.build||curTool()!=='shovel'||anyOverlay()){ MOU.r=false; return; } P.lastSwing=time*DAY_SEC; if(P.rsb) rseStop(); mouBlow(true); }

// ---- stumps ----
const _mouM=new THREE.Matrix4(), _mouN=new THREE.Matrix4(), _mouA=new THREE.Vector3(), mouBox=q=>aimB(q.x,q.z,q.y-0.1,q.y+q.h+0.12,q.r+0.12,q.r+0.12,0), mouOf=o=>STUMP.L?STUMP.L.find(q=>q.o===o):null;
// the stump you look at
function mouStump(){ if(!STUMP.L) return null; const P=player; let b=null, bd=null; aimEye(); for(const q of STUMP.L){ if(q.o.cleared||HITS.some(h=>h.o===q.o)||Math.hypot(q.x-P.x,q.z-P.z)>3.4+q.r) continue; const m=aimMeet({aim:[mouBox(q)]}); if(m&&m[2]===0&&(!bd||aimFirst(m,bd)<0)){ b=q; bd=m; } } return b; }
// a stroke at it: twice it lifts and leans, at the third it is out, two pieces of wood to you, and the ground is as it was
function mouPry(q){ const o=q.o, own=ownerAt(q.x,q.z); if(own&&own!==player.fac){ twkSay('This land belongs to '+facById[own].name); return; } if(CITIES.length&&cityOf(q.x,q.z,4)){ twkSay('The city’s streets and walls are not yours to dig'); return; }
  o.pry=(o.pry||0)+1; burst(q.x,q.y+0.12,q.z,'#7a5e44',7); STUMP.t=0; STUMP.k=null; if(o.pry<3){ sfx('spade'); stumpTick(0); return; }
  const at=[q.x,q.y+0.3,q.z]; mouRoot(o); stumpTick(0); sfx('fell',0.45); burst(...at,'#8a6440',9); give('wood',2); flyBits(...at,'#a87a4a',3); addXp('wood',1); mdwRedo(q.x,q.z,1); if(net.active) net.ev({t:'obj',cx:o.c.cx,cz:o.c.cz,i:o.c.objs.indexOf(o),at:-1}); }
// how it stands after so many strokes
function mouTilt(o,M){ const n=o.pry||0; if(!n) return M; const a=(o.rot||0)*1.7, N=_mouN.copy(M), e=N.elements, x=e[12], y=e[13], z=e[14]; e[12]=e[13]=e[14]=0; N.premultiply(_mouM.makeRotationAxis(_mouA.set(Math.cos(a),0,Math.sin(a)),0.12*n)); e[12]=x; e[13]=y+0.07*n; e[14]=z; return N; }
// the light on it: its own shape
function hiStump(o){ const q=mouOf(o), F=q&&STUMP.M[q.k]; if(!F||!F.visible) return 0; const fl=F.material===floraMat, A=F.instanceMatrix.array, m=hiMesh(fl?'flora':'plain'); m.geometry=F.geometry; if(fl){ m.instanceMatrix.array.set(A.subarray(q.i*16,q.i*16+16),0); m.instanceMatrix.needsUpdate=true; } else m.matrixWorld.fromArray(A,q.i*16); return 1; }

// ---- on the screen ----
// under the dot: the dirt you have, or the stump you look at; somebody, or a clay bank, has its own line (false)
function mouHud(tg){ const P=player, q=MOU.at=mouBusy(P)?null:mouAt(); MOU.no=''; if(q&&q.k!=='stump') return false; if(q){ AIM.hitO=q.s.o; AIM.hitK='stump'; tg.textContent='Stump'; return true; }
  const a=mouBusy(P)?null:mouSpot(); MOU.no=!a||a.block?'-':digAllowed(a.x,a.y,a.z)||(!featAt(a.x,a.z)&&!mouHeap(a.x,a.z)&&mouRock(a.x,a.z)?TWK.say.pickaxe:''); tg.textContent=P.dig==='path'?'Stone path':'Dirt '+Math.floor(inv.earth||0); return true; }
// the ring where the next spadeful goes, lying on the ground: gold where it can, grey where it cannot
function mouRing(){ if(MOU.at||mouBusy(player)) return; const p=player.dig==='path'?digSpot():null, a=p?{x:p.x,y:groundAt(p.x,p.z),z:p.z}:mouSpot(); if(!a||a.block) return; const e=0.5, x=a.x, z=a.z, flat=featAt(x,z), nx=flat?0:groundAt(x-e,z)-groundAt(x+e,z), nz=flat?0:groundAt(x,z-e)-groundAt(x,z+e);
  const i=Math.round(x/CELL), j=Math.round(z/CELL), cut=flat||editCols.size>0&&MOU8.some(q=>editCols.has(gk(i+q[0],j+q[1]))); LVG.ring=1; digRing.material.color.set(MOU.no?'#8d877b':'#f1d48a'); if(!cut){ mouLay(x,z,p?1.17:0.94,p?1.44:1.15,-99); return; }
  digRing.visible=true; digRing.position.set(x,Math.max(a.y,flat?a.y:groundAt(x,z))+0.06,z); digRing.quaternion.setFromUnitVectors(_mouA.set(0,0,1),new THREE.Vector3(nx,2*e,nz).normalize()); digRing.scale.setScalar(p?0.9:0.72); }
// that ring, point by point on the ground (a plain disc sinks into a pit's sides and stands off a hill's top): r0, r1 its inner and outer reach, low: the least height it takes. It wears digRing's paint
function mouLay(x,z,r0,r1,low){ const N=48; let m=MOU.rm; if(!m){ const g=new THREE.BufferGeometry(), I=[]; g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((N+1)*6),3)); for(let i=0;i<N;i++){ const a=i*2; I.push(a,a+1,a+2,a+2,a+1,a+3); } g.setIndex(I); m=MOU.rm=new THREE.Mesh(g,digRing.material); m.frustumCulled=false; m.renderOrder=digRing.renderOrder; scene.add(m); }
  const at=m.geometry.attributes.position, A=at.array, y=Math.max(groundAt(x,z),low); let k=0; for(let i=0;i<=N;i++){ const c=Math.cos(i/N*Math.PI*2), s=Math.sin(i/N*Math.PI*2); for(const r of [r0,r1]){ A[k++]=c*r; A[k++]=Math.max(groundAt(x+c*r,z+s*r),low)-y+0.06; A[k++]=s*r; } } at.needsUpdate=true; m.position.set(x,y,z); m.visible=true; }
// the look of ground that was worked: how high it counts and the country it lies in are the land's as it was made, and a heap or a pit of earth is earth and grass,
// however steep, never rock. null where nothing was
function mouLook(i,j,a,b,c,d,m){ const T=(p,q)=>terra.get(gk(p,q))||0, ta=T(i,j), tb=T(i+1,j), tc=T(i,j+1), td=T(i+1,j+1); if(!ta&&!tb&&!tc&&!td) return null;
  const A=a-ta, B=b-tb, C=c-tc, D=d-td, ny=(u,v)=>1/Math.sqrt(1+(u*u+v*v)/(CELL*CELL)), n1=ny(B-A,C-A), n2=ny(D-C,D-B), w1=ny(b-a,c-a), w2=ny(d-c,d-b), h=(q,w)=>q>=1.5?q:w;
  return [h((A+B+C)/3,(a+b+c)/3),n1>=0.76?Math.max(w1,0.87):w1,h((B+C+D)/3,(b+c+d)/3),n2>=0.76?Math.max(w2,0.87):w2,biomeAt(i*CELL+1,j*CELL+1,h((A+D)/2,(a+d)/2),m,Math.max(Math.abs(B-A),Math.abs(C-A))/CELL)]; }
