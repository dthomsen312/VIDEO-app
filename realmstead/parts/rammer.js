// ================= level ground before you build (edits232) =================
// (the owner, 31 December: "I want a player to have to make the ground flat, maybe with a tool or something, similar to a shovel, but that compacts the ground
// down to a certain extent before they're able to build on that land.") What you set down is a plot first: stakes and a cord round it. You stamp its ground with a
// rammer, a block of oak shod with iron on a pole; blow by blow the earth comes level and firm, and only then do the builders come (raise.js).
// - s.lv on a building site: {y: the level it gets, nu, nv: its patches across and along, about a metre each, c: how firm each is (0, 1, 2), n: the work there was}.
// - Only the ground's own points move (`terra`, two metres apart), a foot a blow at most. Those that bear a road, a town, a wall, another building, a fire or
//   another realm's land never do (lvgHeld). Round the plot the land falls away as a bank one can walk down.
// - One page counts: yours when you play alone, the host's in a shared world. A guest's blow is asked for (op 'lvg') and comes back as the ground does.
// - From the Town Square on two people of yours with nothing to do stamp along; before that it is yours to do.
const LVG={on:true,told:0,at:null,ring:0,STEP:0.3,R1:1.05,R2:1.7,OUT:4.2,BEAT:0.55};
const lvgOn=id=>LVG.on&&!rseNow()&&rseWay(id), lvgAsks=(owner,fac,id)=>lvgOn(id)&&!!owner&&!!fac&&!!facById[fac]&&humanRealm(facById[fac]);
const lvgRy=s=>s.ry!==undefined?s.ry:s.face!==undefined?s.face:s.rot?Math.PI/2:0, lvgSize=t=>BSIZE[t].map(v=>Math.max(2,Math.round(v)));
// the ground's points a building stands on: the corners of every cell its plan, with the step before its door, touches
function lvgUnder(id,x,z,ry){ const B=BSIZE[id], w=B[0]/2, d=B[1]/2, f=SET_DOOR.has(id)?1.2:0, R=Math.hypot(w,d+f)+1, plan=[x+Math.sin(ry)*f/2,z+Math.cos(ry)*f/2,ry,w-0.05,d+f/2-0.05], K=new Map(); for(let i=Math.floor((x-R)/CELL);i<=(x+R)/CELL;i++) for(let j=Math.floor((z-R)/CELL);j<=(z+R)/CELL;j++) if(rectsMeet([i*CELL+1,j*CELL+1,0,1,1],plan,0)) for(let e=0;e<4;e++){ const a=i+(e&1), b=j+(e>>1); K.set(gk(a,b),[a,b]); } return K; }
// the level a building would get there: the middle of its ground. Where some of it bears what stands beside it (a road, a house, the fire's paving) it comes
// level with that, six tenths of a metre up or down at most; else with a building close by when it is nearly the same, so that a street comes out even
function lvgLevel(id,x,z,ry,fac){ const [w,d]=BSIZE[id], c=Math.cos(ry), n=Math.sin(ry); let m=0; for(let i=-4;i<=4;i++) for(let j=-4;j<=4;j++){ const a=i/8*w, b=j/8*d; m+=groundAt(x+a*c+b*n,z-a*n+b*c)/81; }
  { const by=lvgBy(null,x,z,Math.hypot(w,d)/2+3); let h=0, q=0; for(const [k,p] of lvgUnder(id,x,z,ry)) if(lvgHeld(p[0],p[1],k,fac,by)){ h+=gridH(p[0],p[1]); q++; } if(q) return r2(Math.max(0.7,clamp(h/q,m-0.6,m+0.6))); }
  let bd=0.4, to=m; for(const s of structs){ if(!BSIZE[s.type]||s.type==='farm'||s.type==='pasture'||Math.abs(s.x-x)>34||Math.abs(s.z-z)>34||s.x===x&&s.z===z) continue; const y=s.lv?s.lv.y:s.y, e=Math.abs(y-m); if(e<bd&&rectsMeet([x,z,ry,w/2,d/2],setRect(s),4)){ bd=e; to=y; } } return r2(Math.max(0.7,to)); }
function lvgNew(id,x,z,ry,fac){ const [nu,nv]=lvgSize(id); return {y:lvgLevel(id,x,z,ry,fac),nu,nv,c:new Uint8Array(nu*nv),n:0}; }
// saved, and told to friends: {y, c: a digit a patch, n}; whatever else comes in is no plot
const lvgPack=s=>({y:s.lv.y,c:Array.from(s.lv.c).join(''),n:r2(s.lv.n)});
function lvgClean(t,v){ if(!v||typeof v!=='object'||typeof v.y!=='number'||!(Math.abs(v.y)<400)||!BSIZE[t]) return undefined; const [nu,nv]=lvgSize(t), c=new Uint8Array(nu*nv); if(typeof v.c==='string'&&v.c.length===c.length) for(let i=0;i<c.length;i++) c[i]=clamp(v.c.charCodeAt(i)-48,0,2)|0; return c.every(q=>q===2)?undefined:{y:v.y,nu,nv,c,n:clamp(+v.n||0,0,4000)}; }

// ---- its points ----
// what stands near, as squares on the ground, a fire as a round place (another plot's ground is still to be made: it holds nothing)
function lvgBy(s,x,z,R){ const L=[]; for(const o of structs){ if(o===s||o.type==='vent'||o.lv||Math.abs(o.x-x)>R+30||Math.abs(o.z-z)>R+30) continue; if(o.type==='tower') L.push([o.x,o.z,Math.max(owlPave(o)||0,TOWER_CLEAR[Math.min(o.tier,TOWER_CLEAR.length-1)])+0.3]); else L.push(setRect(o)||[o.x,o.z,0,1.2,1.2]); } return L; }
// a point of the ground that must stay: it bears something (a point's height is felt in the four cells round it)
function lvgHeld(i,j,k,fac,by){ const x=i*CELL, z=j*CELL, q=[x,z,0,CELL,CELL]; if(featCols.has(k)||gridH(i,j)<0.5||onRoad(x,z,2.9)) return true; const o=ownerAt(x,z); if(o&&o!==fac||CITIES.length&&cityOf(x,z,2)||innFoot(x,z)||findFoot(x,z,2.2)||wallNear(x,z,1.6)) return true;
  if(blocks.size) for(const b of blocks.values()) if(Math.abs(b.i+0.5-x)<2.8&&Math.abs(b.j+0.5-z)<2.8) return true; for(const r of by) if(r.length===3?Math.hypot(Math.max(0,Math.abs(r[0]-x)-CELL),Math.max(0,Math.abs(r[1]-z)-CELL))<r[2]:rectsMeet(q,r,0)) return true; return false; }
// a plot's points and where each has to go: under the building (and before its door) to its level, round it into a bank; `at`: those of each patch
function lvgPlan(s){ const V=s.lv; let P=s.lvp; if(P&&P.v===structVer&&P.V===V) return P;
  const B=BSIZE[s.type], ry=lvgRy(s), w=B[0]/2, d=B[1]/2, f=SET_DOOR.has(s.type)?1.2:0, R=Math.hypot(w,d+f)+LVG.OUT+3, by=lvgBy(s,s.x,s.z,R), M=new Map(), i0=Math.floor((s.x-R)/CELL), i1=Math.ceil((s.x+R)/CELL), j0=Math.floor((s.z-R)/CELL), j1=Math.ceil((s.z+R)/CELL);
  const pt=(i,j)=>{ const k=gk(i,j); let p=M.get(k); if(!p){ p={i,j,k,x:i*CELL,z:j*CELL,to:V.y,held:lvgHeld(i,j,k,s.fac,by)}; if(!p.held&&Math.abs((terra.get(k)||0)+V.y-gridH(i,j))>7) p.held=true; M.set(k,p); } return p; };
  for(const p of lvgUnder(s.type,s.x,s.z,ry).values()) pt(p[0],p[1]);
  const IN=[...M.values()], cx=[], cz=[], at=[];
  for(let k=0;k<V.c.length;k++){ const [x,z]=rotL(s.x,s.z,ry,((k%V.nu+0.5)/V.nu-0.5)*B[0],((Math.floor(k/V.nu)+0.5)/V.nv-0.5)*B[1]), q=[x,z,ry,w/V.nu-0.02,d/V.nv-0.02], L=new Set(), a=Math.floor(x/CELL), b=Math.floor(z/CELL); cx.push(x); cz.push(z);
    for(let i=a-1;i<=a+1;i++) for(let j=b-1;j<=b+1;j++) if(rectsMeet([i*CELL+1,j*CELL+1,0,1,1],q,0)) for(let e=0;e<4;e++) L.add(pt(i+(e&1),j+(e>>1))); at.push([...L]); for(const p of L) p.of=1; }
  const by1=p=>{ let b=0, bd=1e9; for(let k=0;k<cx.length;k++){ const e=(cx[k]-p.x)**2+(cz[k]-p.z)**2; if(e<bd){ bd=e; b=k; } } at[b].push(p); }; for(const p of IN) if(!p.of) by1(p);
  // (as steep as it must be for the bank to meet the land where it ends)
  const ring=[]; let k=0.55; for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ if(M.has(gk(i,j))) continue; let e=1e9; for(const p of IN) e=Math.min(e,Math.hypot(p.i-i,p.j-j)*CELL); if(e>LVG.OUT) continue; const h=gridH(i,j); ring.push([i,j,e,h]); if(e>LVG.OUT-2) k=Math.max(k,Math.abs(h-V.y)/(e+1.6)); }
  // (its earth is the work of the patch next to it: the plot is done when its bank is)
  for(const [i,j,e,h] of ring){ const p=pt(i,j); p.to=clamp(h,V.y-k*e,V.y+k*e); if(!p.held&&Math.abs(h-p.to)>0.02) by1(p); }
  return s.lvp={v:structVer,V,at,cx,cz,pts:[...M.values()]}; }
const lvgOffBy=L=>{ let m=0; for(const p of L) if(!p.held) m=Math.max(m,Math.abs(gridH(p.i,p.j)-p.to)); return m; };
// the work still in it, in patches; how far it is (0 to 1, never back)
function lvgLeft(s){ const P=lvgPlan(s), C=s.lv.c; let a=0; for(let k=0;k<C.length;k++) a+=(2-C[k])/2+Math.max(0,lvgOffBy(P.at[k])-0.03)/LVG.STEP; return a; }
function lvgPct(s){ const V=s.lv; if(!V) return 1; if(!(V.n>0)) V.n=Math.max(1,lvgLeft(s)); return V.p=Math.max(V.p||0,clamp(1-lvgLeft(s)/V.n,0,1)); }
const lvgWord=s=>'Ground '+Math.floor(Math.min(0.99,lvgPct(s))*100)+' %', lvgSay=s=>esc(STRUCT[s.type].name)+' · '+lvgWord(s)+'<span class="hp"><i style="width:'+(lvgPct(s)*100).toFixed(0)+'%;background:#d8ae57"></i></span>';

// ---- a blow ----
// points moved, for everyone: [i, j, the ground's own change there]
function lvgEarth(L){ if(!L.length) return; let xa=1e9, xb=-1e9, za=1e9, zb=-1e9; for(const [i,j,v] of L){ terra.set(gk(i,j),v); xa=Math.min(xa,i*CELL); xb=Math.max(xb,i*CELL); za=Math.min(za,j*CELL); zb=Math.max(zb,j*CELL); }
  wetCols(L); dirtyGround(xa-CELL,xb+CELL,za-CELL,zb+CELL,false); digSettle(xa-CELL,xb+CELL,za-CELL,zb+CELL); if(net.active) net.ev({t:'terra',path:0,c:L}); for(const s of rseSites()) if(s.lv&&s.x>xa-30&&s.x<xb+30&&s.z>za-30&&s.z<zb+30) lvgMarks(s); }
const lvgTo=(p,d)=>{ const cur=terra.get(p.k)||0, v=clamp(r2(cur+clamp(d,-LVG.STEP,LVG.STEP)),-7,7); return v===cur?null:[p.i,p.j,v]; };
// the grass gone, the earth bare and hard, on the half metres that lie in a square
function lvgBare(x,z,ry,hx,hz,a){ const R=Math.hypot(hx,hz); for(let i=Math.floor((x-R)*2);i<=(x+R)*2;i++) for(let j=Math.floor((z-R)*2);j<=(z+R)*2;j++){ const X=(i+0.5)/2, Z=(j+0.5)/2; if(insideBox(X,Z,x,z,ry,hx,hz)) trodPut(X,Z,a); } mdwRedo(x,z,R+0.4);
  const T=TROD; for(let i=Math.floor((x-R)/16);i<=(x+R)/16;i++) for(let j=Math.floor((z-R)/16);j<=(z+R)/16;j++){ const n=(j&15)<<4|(i&15); if(T.slot[n]===trodKey(i,j)){ T.st[n]=-1e9; T.roll=(n+255)&255; } } }
// a blow at x,z of a plot: the earth there comes nearer its level, and where it is level it is stamped firm
function lvgStrike(s,x,z){ const V=s.lv, P=lvgPlan(s), C=V.c, N=[], S=new Set(); if(!(V.n>0)) V.n=Math.max(1,lvgLeft(s));
  for(let k=0;k<C.length;k++){ const d=Math.hypot(P.cx[k]-x,P.cz[k]-z); if(d<LVG.R2){ N.push([k,d]); for(const p of P.at[k]) S.add(p); } } if(!N.length) return false;
  for(const p of P.pts) if(Math.hypot(p.x-x,p.z-z)<4) S.add(p); const L=[]; for(const p of S){ if(p.held) continue; const d=p.to-gridH(p.i,p.j), q=Math.abs(d)<0.006?null:lvgTo(p,d); if(q) L.push(q); } lvgEarth(L);
  const B=BSIZE[s.type], ry=lvgRy(s); for(const [k,d] of N) if(C[k]<2&&lvgOffBy(P.at[k])<0.02){ C[k]=Math.min(2,C[k]+(d<LVG.R1?2:1)); lvgBare(P.cx[k],P.cz[k],ry,B[0]/V.nu/2+0.12,B[1]/V.nv/2+0.12,C[k]===2?24:9); }
  if(C.every(v=>v===2)) lvgDone(s); return true; }
// its ground is made: the stakes come out, the builders may come
function lvgDone(s){ const g=s.group; if(g){ scene.remove(g); g.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); s.group=null; } s.lv=s.lvp=s.lvm=undefined; s.y=groundAt(s.x,s.z); rseMesh(s); structVer++; { const R=footR(rseOf(s.type))+6; if(towers.some(t=>t.fac===s.fac&&Math.abs(Math.hypot(t.x-s.x,t.z-s.z)-t.r)<R)) claimVersion++; } for(const m of s.rc||[]) if(!m.dead) lvgHand(m,'hammer');
  if(s.owner===MY_ID&&player&&s.fac===player.fac){ if(Math.hypot(s.x-player.x,s.z-player.z)<60) sfx('quest',0.45); if(!RSE.told){ RSE.told=1; note('Builders are on their way',(facById[s.fac]||{color:'#ffc95e'}).color); } } }
function lvgThud(x,z,v){ const d=player?Math.hypot(x-player.x,z-player.z):99; if(d>46) return; sfxAt('thud',x,z,v||0.4); if(d<30) burst(x,groundAt(x,z)+0.05,z,'#8d7655',5); }

// ---- the marks: stakes of split oak at its corners, a strip of your colour on each, a cord from one to the next ----
const lvgStake=i=>yWood('lvgst'+i,S=>yRod(S,[[0.004,-0.4,0],[0,-0.12,0.004],[[-0.008,0.007,0.002][i],0.3,[0.004,-0.006,0.008][i]],[0,0.64+i*0.02,0],[0,0.665+i*0.02,0.001]],[0.006,0.029,0.033,0.036,0.026],6,7+i*5)), lvgRag=()=>yIron('lvgrag',S=>{ S.stick([-0.043,0.565,0],[0.043,0.565,0],0.086,0.04,1); S.stick([0.014,0.57,0.043],[0.034,0.40,0.068],0.05,0.006,1); S.stick([-0.012,0.57,0.043],[-0.032,0.45,0.058],0.045,0.006,1); }), lvgKnot=()=>yg('lvgknot',()=>yWeld(armAlong(yRing(7,0.04,0.04,0.42),()=>armOval(4,0.013),[0,1,0],{loop:true}),'lvgknot'));
function lvgMesh(s){ const B=BSIZE[s.type], ry=lvgRy(s), g=new THREE.Group(), w=B[0]/2+0.35, d=B[1]/2+0.35, F=facById[s.fac], fc=F?F.color:'#7a3b30', q=mulberry((Math.round(s.x*31)^Math.round(s.z*17)^0x3a7)>>>0), T=[], parts=[];
  s.roofs=s.inner=s.mini=s.small=s.stations=null; s.ramps=s.floors=undefined; s.rj=null; s.cols=[]; s.big=(Math.hypot(w,d)+1.5)**2; s.tall=6; s.ry=ry; s.rg={mesh:null,U:null,h:null,w:B[0]-0.4,d:B[1]-0.4,E:3,low:[],all:[],last:[],k:-1,yard:null,wood:null,ring:null};
  if(player&&Math.hypot(s.x-player.x,s.z-player.z)<160) mdwRedo(s.x,s.z,footR(rseOf(s.type))+1);
  const K=[[-w,-d],[w,-d],[w,d],[-w,d]]; K.forEach((a,i)=>{ const b=K[(i+1)%4], n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/8.5)); for(let j=0;j<n;j++) T.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,j===0]); });
  T.forEach(([x,z,corner],i)=>{ const M=TRS(x,0,z,q()*6.28,1,1,1,(q()-0.5)*0.14), k=Math.floor(q()*3); parts.push({g:lvgStake(k),m:M,c:['#8a7656','#7d6a4d','#94805f'][k],surf:2,a:i}); parts.push({g:lvgKnot(),m:M,c:'#a9946a',surf:CLOTH_S,a:i}); if(corner) parts.push({g:lvgRag(),m:TRS(x,0,z,q()*6.28,1,1,1),c:fc,surf:CLOTH_S,a:i}); });
  // (the cord, drawn from its own middle: where it hangs is worked out in lvgMarks)
  T.forEach((a,i)=>{ const b=T[(i+1)%T.length], n=Math.max(4,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/0.9)), L=[]; for(let j=0;j<=n;j++) L.push([a[0]+(b[0]-a[0])*j/n,0,a[1]+(b[1]-a[1])*j/n]); parts.push({g:yWeld(armAlong(L,()=>armOval(5,0.0085),[0,1,0]),'lvgcord'),m:new THREE.Matrix4(),c:'#b9a478',surf:CLOTH_S,b:[i,(i+1)%T.length]}); });
  const G=mergeIdx(parts), m=new THREE.Mesh(G,cityMat); m.castShadow=m.receiveShadow=true; m.customDepthMaterial=cityDepthMat; g.add(m); g.position.set(s.x,s.y,s.z); g.rotation.y=ry; scene.add(g); s.group=g;
  const R=[]; let o=0; for(const p of parts){ const c=(p.g.index?clayGeoIdx(p.g):clayGeo(p.g)).attributes.position.count; R.push([o,o+c,p]); o+=c; } s.lvm={m,T,R,y:G.attributes.position.array.slice(),key:''}; lvgMarks(s); }
// they stand on the ground as it is now; the cord runs straight from stake to stake, a little slack, and lies on the ground where that is higher
function lvgMarks(s){ const M=s.lvm; if(!M) return; const at=(x,z)=>{ const p=rotL(s.x,s.z,s.ry||0,x,z); return groundAt(p[0],p[1])-s.y; }, H=M.T.map(t=>at(t[0],t[1])), key=H.map(v=>v.toFixed(2)).join()+at(0,0).toFixed(2); if(key===M.key) return; M.key=key;
  const A=M.m.geometry.attributes.position, P=A.array; for(const [b,e,p] of M.R){ if(p.a!==undefined){ for(let i=b;i<e;i++) P[i*3+1]=M.y[i*3+1]+H[p.a]; continue; } const [u,v]=p.b, a=M.T[u], c=M.T[v], dx=c[0]-a[0], dz=c[1]-a[1], l=dx*dx+dz*dz, C=new Map();
      for(let i=b;i<e;i++){ const t=clamp(((P[i*3]-a[0])*dx+(P[i*3+2]-a[1])*dz)/l,0,1), k=Math.round(t*400); let h=C.get(k); if(h===undefined) C.set(k,h=Math.max(H[u]+(H[v]-H[u])*t+0.42-0.24*t*(1-t),at(a[0]+dx*t,a[1]+dz*t)+0.09)); P[i*3+1]=M.y[i*3+1]+h; } }
  A.needsUpdate=true; M.m.geometry.computeBoundingSphere(); M.m._still=null; }

// ---- you, with the rammer ----
// where its block comes down: where you look, no farther than you reach; from behind you, a step ahead
function lvgSpot(){ const P=player, f=camFwd(); let d=1.3; if(FPK>0.5){ const t=Math.tan(clamp(cam.pitch-0.35,-0.95,1.22)); d=2.4; for(let r=0.6;r<2.4;r+=0.1) if(groundAt(P.x+f.x*r,P.z+f.z*r)>=P.y+1.82-r*t){ d=r; break; } } return [P.x+f.x*d,P.z+f.z*d]; }
const lvgMine=s=>!!s.lv&&!!s.rg&&!(player.fac&&s.fac&&s.fac!==player.fac&&atWar(player.fac,s.fac));
// the plot at a place; the one you stand at
function lvgPlotAt(x,z){ let b=null, bd=1.25; for(const s of rseSites()) if(lvgMine(s)){ const d=rseOff(s,x,z); if(d<bd){ bd=d; b=s; } } return b; }
function lvgNear(){ const P=player; let b=null, bd=4.6; if(!P||P.riding||P.boat||P.swimming) return null; for(const s of rseSites()){ if(!lvgMine(s)||Math.abs(s.y-P.y)>6) continue; const d=rseOff(s,P.x,P.z); if(d<bd){ bd=d; b=s; } } return b; }
// its line under the dot while you look its way
function lvgAim(){ const s=lvgNear(); if(!s) return null; const P=player, f=camFwd(), dx=s.x-P.x, dz=s.z-P.z; return rseOff(s,P.x,P.z)<=0||dx*f.x+dz*f.z>0.5*Math.hypot(dx,dz)?s:null; }
function lvgActs(acts){ if(curTool()==='rammer') return; const s=lvgNear(); if(!s) return; const T=CRAFT.find(c=>c.id==='rammer'), h=inv.rammer>0; acts.push(h?{of:s,key:'E',label:'Take the rammer',say:'Rammer',ok:true,run:lvgTake}:{of:s,key:'E',label:'Make a rammer',say:'Make a rammer',cost:T.cost,ok:hasCost(T.cost),run:lvgTake}); }
function lvgTake(){ if(!(inv.rammer>0)) craft(CRAFT.find(c=>c.id==='rammer')); if(!(inv.rammer>0)) return; player.sel=TOOLS.indexOf('rammer'); player.build=null; buildHotbar(); sfx('click',0.4); }
function lvgSwing(){ const R=player.rig; player.swing=1; player.hitK=''; if(R&&R.model&&PEOPLE.clips.Ram_Drop){ R.shotClip='Ram_Drop'; setTimeout(()=>{ if(R.shotClip==='Ram_Drop') R.shotClip=null; },520); } }
function lvgBlow(){ const P=player; if(P.riding||P.boat||P.swimming||P.climbing||P.gliding||P.sit){ P.cd=0.3; return; } P.cd=LVG.BEAT; const t=pickTarget(); lvgSwing();
  // (someone who means you harm gets it on the foot)
  if(t&&(t.kind==='avatar'||t.kind==='mob'&&(beast(t.obj)||!!t.obj.fac&&!civilian(t.obj)&&hostileToPlayer(t.obj.fac,t.obj)))){ if(t.kind==='mob') attackMob(t.obj); else strikePlayer(t.obj); return; }
  const [x,z]=lvgSpot(), s=lvgPlotAt(x,z); setTimeout(()=>lvgThud(x,z),250); if(s){ addXp('building',0.05); if(net.guest()) net.req({op:'lvg',id:s.id,x:r2(x),z:r2(z)}); else lvgStrike(s,x,z); return; }
  lvgFree(x,z); }
// anywhere else you may change the land: toward the height you stand at
function lvgFree(x,z){ const y=player.y, why=digAllowed(x,groundAt(x,z),z); if(why){ floatText(why); return; } const by=lvgBy(null,x,z,4), L=[]; for(let i=Math.floor((x-3)/CELL);i<=(x+3)/CELL;i++) for(let j=Math.floor((z-3)/CELL);j<=(z+3)/CELL;j++){ const d=Math.hypot(i*CELL-x,j*CELL-z), k=gk(i,j); if(d>3||lvgHeld(i,j,k,player.fac,by)) continue; const e=(y-gridH(i,j))*0.6*(1-d/3*0.6), q=Math.abs(e)<0.008?null:lvgTo({i,j,k},e); if(q) L.push(q); } lvgEarth(L);
  if(trodFree(x,z)){ if(net.guest()) net.req({op:'lvg',x:r2(x),z:r2(z)}); else lvgBare(x,z,0,0.7,0.7,14); } }
// (the host: a guest's blow, no farther off than an arm and a pole reach, no faster than arms go)
function lvgAsk(uid,d){ const a=avByUid(uid), x=+d.x, z=+d.z; if(!a||!a.alive||!Number.isFinite(x)||!Number.isFinite(z)||Math.hypot(a.x-x,a.z-z)>6||simT<(a.lvgT||0)) return; a.lvgT=simT+0.35; if(d.id===undefined){ if(!digAllowedBy(a,x,z)&&trodFree(x,z)) lvgBare(x,z,0,0.7,0.7,14); return; }
  const s=structById.get(+d.id); if(!s||!s.lv||!s.rg||a.fac&&s.fac&&a.fac!==s.fac&&atWar(a.fac,s.fac)||rseOff(s,x,z)>1.4) return; lvgStrike(s,x,z); }
const digAllowedBy=(a,x,z)=>{ const o=ownerAt(x,z); return !!o&&o!==a.fac; };
// (a friend's page: what the host says of a plot)
function lvgTold(s,v){ if(!v){ if(s.lv) lvgDone(s); return; } const q=lvgClean(s.type,v); if(!q) return; if(!s.lv||s.lv.y!==q.y) s.lvp=undefined; const p=s.lv&&s.lv.p; s.lv=q; q.p=p; }
// the ring where it will come down: gold while there is something to stamp, grey where it is firm
function lvgRing(){ const [x,z]=lvgSpot(), s=lvgPlotAt(x,z); let to=true; if(s){ const P=lvgPlan(s); to=false; for(let k=0;k<P.cx.length&&!to;k++) to=s.lv.c[k]<2&&Math.hypot(P.cx[k]-x,P.cz[k]-z)<LVG.R2; } const e=0.4, nx=groundAt(x-e,z)-groundAt(x+e,z), nz=groundAt(x,z-e)-groundAt(x,z+e); digRing.visible=true; LVG.ring=1; digRing.material.color.set(to?'#f1d48a':'#8d877b'); digRing.position.set(x,Math.max(groundAt(x,z),0)+0.06,z); digRing.quaternion.setFromUnitVectors(_rd.set(0,0,1),new THREE.Vector3(nx,2*e,nz).normalize()); digRing.scale.setScalar(0.48); }

// ---- those who stamp along ----
const lvgIdle=(m,fac)=>m.kind==='villager'&&!m.dead&&m.fac===fac&&!(m.job||m.bld||m.hiredUntil||m.hiredFrom||m.traffic||m.envoy||m.threat||m.hidden||m.captive||m.jailed||m.role==='traveler'||m.role==='driver');
// a tool put into somebody's hand (raise.js: hammers; here: the rammer, both hands on its pole)
function lvgHand(m,k){ if(m.toolMesh&&m.toolMesh.parent) m.toolMesh.parent.remove(m.toolMesh); m.toolMesh=armMesh(k); (m.ppl?m.ppl.handR:m.rig.handR).add(m.toolMesh); m.bham=true; m.arms=k==='rammer'?'ram':undefined; m.lvt=-1; m.lvb=0; }
const lvgHelp=s=>towers.some(t=>t.fac===s.fac&&t.tier>=3&&Math.hypot(t.x-s.x,t.z-s.z)<NEIGHBOURHOOD);
// every half second (raise.js, rseCrew): who comes, who goes; far from everyone they do it by the clock
function lvgCrew(s){ const C=s.rc||(s.rc=[]), F=facById[s.fac]; for(let i=C.length-1;i>=0;i--){ const m=C[i]; if(m.dead||m.bld!==s.id||m.fac!==s.fac){ if(!m.dead&&m.bld===s.id) rseLeave(m); C.splice(i,1); } } if(!F||F.fallen||RSE.none||RSE.still) return;
  if(!humanRealm(F)){ lvgDone(s); return; }   // (a realm the game rules has taken it: it stamps no ground)
  if(!lvgHelp(s)) return; const near=nearestHuman(s.x,s.z).d;
  if(near>(C.length?130:112)){ for(const m of C) rseLeave(m,s); C.length=0; let n=0; for(const m of mobs) if(n<2&&lvgIdle(m,s.fac)&&Math.hypot(m.x-s.x,m.z-s.z)<80) n++; for(s.lvt=(s.lvt||0)+n*0.35;s.lvt>=1&&s.lv;s.lvt--){ const P=lvgPlan(s), k=lvgNext(s,s.lvx===undefined?s.x:s.lvx,s.lvz===undefined?s.z:s.lvz,null); if(k<0) break; s.lvx=P.cx[k]; s.lvz=P.cz[k]; lvgStrike(s,s.lvx,s.lvz); } return; }
  if(C.length<2){ let b=null, bd=80; for(const m of mobs) if(lvgIdle(m,s.fac)){ const d=Math.hypot(m.x-s.x,m.z-s.z); if(d<bd){ bd=d; b=m; } } if(b) rseTake(b,s); } }
// the nearest place still to be stamped, not where another is at it
function lvgNext(s,x,z,m){ const P=lvgPlan(s), C=s.lv.c, O=(s.rc||[]).filter(o=>o!==m&&!o.dead&&o.lvt>=0); let b=-1, bd=1e9; for(let k=0;k<C.length;k++){ if(C[k]>1) continue; let d=Math.hypot(P.cx[k]-x,P.cz[k]-z); for(const o of O) if(Math.hypot(P.cx[o.lvt]-P.cx[k],P.cz[o.lvt]-P.cz[k])<2.4) d+=8; if(d<bd){ bd=d; b=k; } } return b; }
// one of them: to a place, a step before it, and down with the block until it is firm
function lvgAI(m,s,dt){ const P=lvgPlan(s), C=s.lv.c; m.atw=0; if(!(m.lvt>=0)||m.lvt>=C.length||C[m.lvt]>1||simT>m.lve){ const k=m.lvt=lvgNext(s,m.x,m.z,m); if(k<0){ m.moving=false; return true; } m.lve=simT+16; m.stuck=0; m.lvn=0; const a=Math.atan2(m.x-P.cx[k],m.z-P.cz[k]); m.lvx=P.cx[k]+Math.sin(a)*0.8; m.lvz=P.cz[k]+Math.cos(a)*0.8; }
  const k=m.lvt, d=Math.hypot(m.lvx-m.x,m.lvz-m.z); if(d>(m.lvn?0.6:0.34)&&!(m.lvn>1)){ m.lvn=0; if(d>25&&commute(m,m.lvx,m.lvz,2.6,dt)) return true; moveMob(m,m.lvx,m.lvz,d>9?3.3:d>2?2:1.3,dt); if(m.stuck>2.5){ m.stuck=0; if(d<2.6) m.lvn=2; else { m.lvx=P.cx[k]+(s.x-P.cx[k])*0.3; m.lvz=P.cz[k]+(s.z-P.cz[k])*0.3; } } return true; }
  if(!m.lvn) m.lvn=1; m.cpath=null; m.moving=false; m.face=Math.atan2(P.cx[k]-m.x,P.cz[k]-m.z); if(m.lvb&&simT>=m.lvb){ m.lvb=0; lvgThud(P.cx[k],P.cz[k],0.3); lvgStrike(s,P.cx[k],P.cz[k]); if(!s.lv) return true; } m.workT=(m.workT||0)-dt; if(m.workT<=0){ m.workT=rand(1.1,1.45); m.swing=1; m.lvb=simT+0.3; } return true; }
