// ================= the inns along the roads (edits172) =================
// (the owner, 28 Dec: "The taverns still look outdated, the windows don't work, the layout doesn't make sense. I want there to be 2 floors. And
// you're able to rent a room for the night on the 2nd floor", "the player should be able to close and open all doors in the game") An inn by a road
// was one room of boxes under a lid. It is a tavern now as a town has them (tavern.js), built with the kit of what you build (build.js), its
// stable beside it, a yard of trodden earth between the two and the road.
// An inn n is two things at once to the rest of the game: the building the kit makes a home for (h.own: its stations, ramps, plume, small pieces),
// and a town of one house (its folk's city: nodes, houses, folk, and a realm, that of the nearest town).
// It is laid out where the scan finds its place (innLay): the house and its walls, steps, stable and stations, without a shape. The shape is made as
// you come near, a slice a frame, and let go when you are far. None of it is saved: it is worked out again from the roads.
const INNL={near:260,now:80,gone:560,folk:95,away:150}, STB={x:9.4,z:-1.7,w:4.8,d:3.8};
const innV=(n,k)=>hash2(Math.round(n.x*3),Math.round(n.z*3),k);
// the nearest town that a realm holds: whose land's people keep the inn, and whose watch comes for a thief
function innTown(n){ let b=null, bd=1e12; for(const c of CITIES){ const t=c.t, F=t&&t.fac&&facById[t.fac]; if(!F||F.fallen) continue; const d=(c.x-n.x)**2+(c.z-n.z)**2; if(d<bd){ bd=d; b=t; } } return b; }
// which inn's ground a place may lie on (they stand 228 m apart at least)
const INNAT={L:null,n:-1,m:new Map()};
function innAt(x,z){ const A=INNAT; if(A.L!==INNS||A.n!==INNS.length){ A.L=INNS; A.n=INNS.length; A.m=new Map(); for(const n of INNS) for(let i=Math.floor((n.x-28)/32);i<=Math.floor((n.x+28)/32);i++) for(let j=Math.floor((n.z-28)/32);j<=Math.floor((n.z+28)/32);j++) A.m.set(i*65536+j,n); }
  return A.m.size?A.m.get(Math.floor(x/32)*65536+Math.floor(z/32))||null:null; }
const innLoc=(n,x,z)=>{ const dx=x-n.x, dz=z-n.z, c=Math.cos(n.face), s=Math.sin(n.face); return [dx*c-dz*s,dx*s+dz*c]; };
// its ground in its own frame, each as [from x, to x, from z, to z]: the house, the stable, the yard before both, what stands to the left
const innRects=n=>n._rc||(n._rc=(h=>[[-h.w/2,h.w/2,-h.d/2,h.d/2],[6.7,12.1,-4,0.6],[-3.6,12.1,h.d/2,8.2],[h.w/2,12.1,0.6,h.d/2],[-h.w/2-3.7,-h.w/2,-3.1,4.4],[-7,-3.6,4.4,6.7]])(n.houses[0]));
const innClose=(n,x,z,r)=>{ const [a,b]=innLoc(n,x,z); return innRects(n).some(q=>a>q[0]-r&&a<q[1]+r&&b>q[2]-r&&b<q[3]+r); };
// the earth of its yard: trodden bare, from its walls out to the road, its edge uneven
function innYard(n,a,b){ const h=n.houses[0], e=1.5*(vnoise((n.x+a)/2.6,(n.z+b)/2.6,171)-0.5); return b<10.6&&(b>h.d/2-0.4?a>-3.4+e&&a<11.9+e:a>h.w/2-0.2&&a<12.3+e&&b>-3.9); }
// no grass grows in its house, its stable or its yard
function innFoot(x,z){ const n=innAt(x,z); if(!n) return false; const [a,b]=innLoc(n,x,z); if(Math.abs(a)>14||Math.abs(b)>12) return false; const h=n.houses[0]; return Math.abs(a)<h.w/2+0.4&&Math.abs(b)<h.d/2+0.4||a>6.6&&a<12.2&&b>-4&&b<0.6||innYard(n,a,b); }
// would a plant so broad stand in its way
function innWays(x,z,w){ const n=innAt(x,z); return !!n&&innClose(n,x,z,w+0.9); }

// ---- the steps to its door ----
// Down to the yard as they come where four will do. Where the ground lies lower they would reach the road: there a landing is built before the door,
// and a flight down along the front to the left, with a rail. (n.foot: where one stands before the lowest step)
function innSteps(K,h,dy){
  const n=h.own, D=houseDoor(h), hs=0.92, G=K.gy, top=dy+FLOOR_TOP()-0.012, a0=h.d/2+0.115, z1=h.d/2+1.45;
  let j=0, a=a0+0.55; while(j<6&&top-(j+1)*0.19>=G(D.dx,a+0.15)+0.05){ j++; a+=0.29; }
  if(j<=4){ n.foot=[D.dx,a+0.55]; return false; }
  const S=wallShape(), T2=wallShape(), zm=(a0+z1)/2, x1=D.dx+hs, xr=D.dx-hs, low=(p,q)=>Math.min(G(p,a0),G(q,a0),G(p,z1),G(q,z1),G((p+q)/2,zm))-0.3;
  const step=(y,p,q,o)=>{ S.box(p,q,Math.min(low(p,q),y-0.4),y-0.06,a0,z1,'k'+o); T2.box(p-0.03,q+(o?0:0.03),y-0.06,y,a0,z1+0.03,'k'+o); if(y-G((p+q)/2,z1)>0.62) K.col((p+q)/2,zm,(q-p)/2,(z1-a0)/2,0,undefined,y-0.5); };
  step(top,xr,x1,''); let m=0, x=xr; while(m<14){ const y=top-(m+1)*0.19; if(y<G(x-0.15,zm)+0.05) break; step(y,x-0.29,x,'r'); x-=0.29; m++; }
  K.P(RUBBLE_S,S.geo('innsteps'),'#8a857b'); K.P(STONE_S,T2.geo('inntreads'),'#97917f');
  const flat=(p,q,z0,y0,y1)=>{ const u=K.W((p+q)/2,(z0+z1)/2); K.ramps.push({x:u[0],z:u[1],rot:h.ry,hx:(q-p)/2,hz:(z1-z0)/2,y0:n.y+y0,y1:n.y+y1}); };
  flat(xr,x1,h.d/2-0.05,top,top); if(m) flat(x,xr,a0,top-m*0.19,top);
  // the rail: along the landing's edge and down the flight, let into the treads
  const zr=z1-0.07, yE=top-m*0.19, c=BWOOD.oak, post=(px,pz,y,t)=>K.beam([px,y-0.05,pz],[px,t||y+0.98,pz],0.085,0.085,c,'a'), rail=(p,q)=>{ for(const [u,w,t] of [[0.95,0.1,0.06],[0.52,0.05,0.07]]) K.beam([p[0],p[1]+u,p[2]],[q[0],q[1]+u,q[2]],w,t,c); };
  post(x1-0.07,zr,top); post(xr+0.04,zr,top); post(x1-0.07,a0+0.1,top); rail([x1-0.02,top,zr],[xr-0.02,top,zr]); rail([x1-0.07,top,a0+0.05],[x1-0.07,top,zr-0.05]);
  if(m){ const e=x+0.2, f=x+m*0.145+0.05, ln=u=>yE+(u-e)*0.19/0.29; post(e,zr,yE,ln(e+0.03)+0.98); if(m>6) post(f,zr,top-Math.ceil(m/2)*0.19,ln(f)+0.96); rail([e-0.09,ln(e-0.09),zr],[xr,ln(xr),zr]); K.col((x+xr)/2,zr,(xr-x)/2,0.05,0,yE-0.2,top+0.9); }
  K.col(D.dx,zr,hs,0.05,0,top-0.3,top+1); K.col(x1-0.07,zm,0.05,(z1-a0)/2,0,top-0.3,top+1);
  n.foot=[x-0.45,zm,1]; return true; }

// ---- the stable ----
// Two stalls under one roof: posts, walls of upright boards behind and at the sides, a boarded partition, poles across the front, straw underfoot
const innTop=(n,K)=>{ let v=-9; for(let x=-2.4;x<2.5;x+=0.8) for(let z=-1.9;z<2;z+=0.95) v=Math.max(v,K.gy(STB.x+x,STB.z+z)); return v+2.5; };
function innStable(n,K,draw){
  const {x,z,w,d}=STB, G=K.gy, X=w/2, Z=d/2, H=n.stH===undefined?n.stH=innTop(n,K):n.stH, q=mulberry(Math.floor(innV(n,31)*1e6));
  K.col(x,z-Z-0.11,X+0.13,0.1,0,undefined,H); for(const s of [-1,1]) K.col(x+s*(X+0.11),z,0.1,Z+0.09,0,undefined,H); K.col(x,z,0.07,Z,0,undefined,H); K.col(x,z+Z,X,0.08,0,undefined,H);
  if(!draw) return;
  K.shed(x,z,w,d,H,{xs:[-X,0,X],rh:1.2,c:BWOOD.oak,rc:n.stC});
  const B=K.timber(YC.old), up=(px,pz,top,wx,wz,s)=>B.stick([px,G(px,pz)-0.25,pz],[px,top,pz],wx,wz,s,'a'), run=(L,f)=>{ const m=Math.round(L/0.245), s=L/m; for(let i=0;i<m;i++) f(-L/2+(i+0.5)*s,s-0.012,i); };
  run(w+0.26,(t,s,i)=>up(x+t,z-Z-0.112,H-0.04-(i*7%5)*0.006,s,0.034,i*5)); for(const e of [-1,1]) run(d+0.2,(t,s,i)=>up(x+e*(X+0.11),z+t,H-0.1-(i*3%4)*0.007,0.034,s,i*5+20+e));
  // (rails behind the boards: what they are nailed to)
  const rl=(a,b,u,o)=>B.stick([a[0],G(a[0],a[1])+u,a[1]],[b[0],G(b[0],b[1])+u,b[1]],0.05,0.11,Math.floor(q()*60),o);
  for(const u of [0.55,1.6]){ for(const [a,b] of [[-X+0.09,-0.09],[0.09,X-0.09]]) rl([x+a,z-Z-0.07],[x+b,z-Z-0.07],u,'az'); for(const e of [-1,1]) rl([x+e*(X+0.068),z-Z+0.09],[x+e*(X+0.068),z+Z-0.09],u,'az'); }
  { const L=d-0.2, m=Math.round(L/0.245), s=L/m; for(let i=0;i<m;i++){ const pz=z-L/2+(i+0.5)*s; up(x,pz,G(x,pz)+1.3,0.034,s-0.012,i*7+3); } B.stick([x,G(x,z-L/2)+1.33,z-L/2],[x,G(x,z+L/2)+1.33,z+L/2],0.09,0.06,51,'az'); }
  // two poles across each stall, let into the posts
  for(const [a,b] of [[-X,0],[0,X]]) for(const u of [0.6,1.06]) K.log([x+a+0.05,G(x+a,z+Z)+u,z+Z],[x+b-0.05,G(x+b,z+Z)+u+(q()-0.5)*0.04,z+Z],0.042,BWOOD.pale,2.25);
  // straw trodden into the ground, spilling out before the poles
  { const N=11, M=11, P=[], Nn=[], I=[], x0=x-X-0.05, x9=x+X+0.05, z0=z-Z-0.08, z9=z+Z+0.55; for(let j=0;j<=M;j++) for(let i=0;i<=N;i++){ const e=j===M, px=x0+(x9-x0)*i/N, pz=z0+(z9-z0)*j/M+(e?(q()-0.5)*0.5:j===M-1?(q()-0.5)*0.15:0), g=G(px,pz), s=0.3, nx=G(px-s,pz)-G(px+s,pz), nz=G(px,pz-s)-G(px,pz+s), l=Math.hypot(nx,2*s,nz); P.push(px,g+(e?-0.03:0.03+q()*0.03),pz); Nn.push(nx/l,2*s/l,nz/l); }
    for(let j=0;j<M;j++) for(let i=0;i<N;i++){ const k=j*(N+1)+i; I.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2); } K.P(5,lumpGeo(P,Nn,I,'innstraw'+Math.round(n.x)+'_'+Math.round(n.z)),'#b39a63'); }
  // hay for the night, thrown down at the back of the stall that is let the less
  { const hx=x+X*0.5+0.55, hz=z-Z+0.62; K.P(5,hayHeap(2),YC.hay,hx,K.low(hx,hz,0.5),hz,q()*6,0,0.5,0.7,0.5); }
  K.lamp(x,z+Z+0.09,H-3.02); }

// ---- its yard: a trough by the stable, a rail to tie a horse to, firewood by the wall, a cart where the ground is level ----
function innYardParts(n,K,h,draw){
  const G=K.gy, W2=h.w/2, flat=(x,z,r)=>K.high(x,z,r)-K.low(x,z,r);
  K.col(6.3,1.95,0.38,1.02); if(draw) K.yard('trough',6.3,1.95,Math.PI/2);
  { const a=[-6.7,6.35], b=[-4.5,6.35], ya=G(a[0],a[1]), yb=G(b[0],b[1]); K.col((a[0]+b[0])/2,a[1],1.25,0.09,0,undefined,Math.max(ya,yb)+1.1);
    if(draw){ K.thing(); K.log([a[0],ya-0.4,a[1]],[a[0],ya+1.02,a[1]],0.075); K.log([b[0],yb-0.4,b[1]],[b[0],yb+1.02,b[1]],0.075); K.log([a[0]-0.22,ya+0.93,a[1]],[b[0]+0.22,yb+0.93,b[1]],0.05,BWOOD.pale); } }
  { const x=-W2-0.78, z=-2.3; K.col(x,z,0.56,0.68); if(draw) K.pile(x,z,0.95,7,0.078,5); }
  if(n.cart===undefined) n.cart=innV(n,33)<0.62&&flat(-W2-2.7,1.2,1.7)<0.42&&!onRoad(...K.W(-W2-2.7,3.6),0.6);
  if(n.cart){ K.col(-W2-2.7,1.0,0.8,1.3); K.col(-W2-2.7,3.0,0.5,0.8); if(draw) K.yard('cart',-W2-2.7,1.0,-Math.PI/2); }
  K.goods(W2+0.5,h.d/2-1.5,Math.PI/2,[['barrel',0,0,0.4,0.98],['barrel',0.66,0.05,2.1,0.86],['bucket',-0.62,0.02,1,1]]); K.col(W2+0.5,h.d/2-1.72,0.33,0.72); }

// ---- an inn laid out, a step at a time: k is the point of its road it stands beside ----
const INN_LOOK={walls:['#d8cdb8','#e3d6ba','#cfc4ae','#e8dfc8'],stone:['#a39e94','#9a958b','#b0aa9e','#8f8a80'],beams:['#4a3a2c','#3e3226','#5a4434'],shut:['#5a7a4a','#7a3a2a','#3a5a7a','#6b4f37','#8a6a3a'],flower:['#d0614f','#e9b9c9','#e0a52e','#9b7be0'],roof:['#8a5a46','#7c5748','#94694f','#7e7b77','#85705f']};
function* innLay(n,r,k){
  const of=(L,i)=>L[Math.floor(innV(n,i)*L.length)], Q=INN_LOOK, w=8.35+0.4*innV(n,1), d=9.15+0.4*innV(n,2), style=of(['timber','timber','stone','plain'],3);
  const far=(e)=>{ let l=0; for(let i=k;r.pts[i+e];i+=e){ l+=Math.hypot(r.pts[i+e][0]-r.pts[i][0],r.pts[i+e][1]-r.pts[i][1]); if(l>24) return {x:r.pts[i+e][0],z:r.pts[i+e][1]}; } return null; };
  Object.assign(n,{inn:true,kind:'inn',id:INNS.length+1,R:2,angles:[Math.PI/2-n.face],gates:[],stalls:[],outsk:[],guardPosts:[far(1),far(-1)].filter(Boolean),folk:[],folkQ:null,horses:[],awake:false,mesh:null,small:null,plume:null,stC:of(['#6f5844','#66543f','#75614c'],8)});
  Object.defineProperty(n,'t',{get:()=>innTown(n)}); Object.defineProperty(n,'fac',{get:()=>{ const t=innTown(n); return t?t.fac:null; }});
  yield;
  const K=builtKit(n,null,n.face), h=K.house(0,0,0,{dry:1,steps:innSteps,shop:'tavern',fl:2,w,d,doorX:w/2-1.1,style,wallC:of(style==='stone'?Q.stone:Q.walls,4),roofC:of(Q.roof,5),beamC:of(Q.beams,6),shutC:of(Q.shut,7),flowerC:of(Q.flower,9),flowers:true});
  if(!n.foot) n.foot=[houseDoor(h).dx,h.d/2+1.2]; n.houses=[h]; yield; innStable(n,K,0); innYardParts(n,K,h,0); n.cols=K.cols; n.ramps=K.ramps; n.mini=K.mini;
  // the ways its people walk: the road, the yard, the steps' foot, the stable, the trough, the bench; each with the ways out of it
  const F=n.foot, at=(x,z)=>{ const p=K.W(x,z); return {x:p[0],z:p[1],adj:[]}; }, N=n.nodes=[[1,10.8],[2.6,8.3],F[2]?[F[0]-0.2,7.4]:[F[0],Math.max(F[1],7)],F,[6.8,6.9],[9.6,2.7],[7.4,2.5],[-3.2,6.0]].map(p=>at(p[0],p[1]));
  for(const [a,b] of [[0,1],[1,2],[2,3],[1,4],[4,5],[4,6],[5,6],[2,7]]){ const l=Math.hypot(N[a].x-N[b].x,N[a].z-N[b].z); N[a].adj.push([b,l]); N[b].adj.push([a,l]); }
  h.door={x:N[3].x,z:N[3].z};
  yield;
  const L=[], put=(q,kind,lx,lz)=>{ const p=rotL(q.x,q.z,q.ry,lx,lz); L.push({kind,x:p[0],z:p[1],y:q.y,in:Math.abs(lz)<q.d/2?q:null}); }, seat=(q,s)=>{ put(q,'seat',s.x,s.z); const e=L[L.length-1]; e.face=q.ry+s.f; e.top=s.top; e.fy=q.y+FLOOR_TOP(); };
  tavStations(h,n,L,put,seat); for(const s of L) if(s.kind==='sign'){ s.name=n.name; s.what='a meal · a room · news'; }
  const P=(lx,lz,o)=>{ const p=K.W(lx,lz); return Object.assign({x:p[0],z:p[1]},o); }, p=K.W(STB.x,1.0);
  n.stations=[P(tavPlan(h).bar.c,-d/2+2.6,{kind:'inn',y:n.y,inn:n}),P(9.6,1.6,{kind:'stable',y:n.y,inn:n}),{kind:'sign',name:'Stable',what:'hire · buy a horse',x:p[0],z:p[1],y:n.y,pl:[p[0],p[1],n.y+n.stH+0.12]},...L]; }
// the land it stands on, where that is there already: its earth coloured again, grass and flowers taken up, the trees and stones in its way cleared
function innGround(n){
  const T=[]; for(const c of chunks.values()){ if(Math.abs((c.cx+0.5)*CHUNK-n.x)>CHUNK/2+15||Math.abs((c.cz+0.5)*CHUNK-n.z)>CHUNK/2+15) continue; c.colorKey=''; if(c.decor||dJob&&dJob.c===c) disposeDecor(c);
    let cut=false; if(c.objs) for(const q of c.objs) if(!q.cleared&&innClose(n,q.x,q.z,Math.max(crownR(q.t,q.s),objWide(q))+0.9)){ objOff(q); cut=true; } if(cut&&c.farM) T.push(c); }
  // (a wood too far off to walk in yet is kept as its trees' places: those squares are worked out again)
  for(const c of T){ c.farM=null; FARM.at=''; FOREST.dirty=true; } mdwRedo(n.x,n.z,16); }

// ---- its shape ----
// what it is made of, a slice at a time: {big: what is seen from afar, sm: what only near, soil, glow}
function* innShape(n){ const h=n.houses[0], K=builtKit(n,null,n.face); yield; K.house(0,0,0,{rec:h}); yield; innStable(n,K,1); yield; innYardParts(n,K,h,1); yield; return K.bits(); }
function* innMake(n){
  const G=innShape(n), made=n._mnew=[]; let r; while(!(r=G.next()).done) yield; const b=r.value, near=Math.hypot(n.x-camera.position.x,n.z-camera.position.z)<58, g=new THREE.Group(); g.position.set(n.x,n.y,n.z); g.rotation.y=n.face; g.updateMatrix(); g.matrixAutoUpdate=false;
  const add=(geo,mat)=>{ const m=new THREE.Mesh(geo,mat); m.receiveShadow=true; m.updateMatrix(); m.matrixAutoUpdate=false; g.add(m); made.push(m); return m; };
  { const m=add(yield* castleGeo(b.big),cityMat); m.castShadow=true; m.customDepthMaterial=cityDepthMat; } yield;
  let sm=null; if(b.sm.length){ sm=add(yield* castleGeo(b.sm),cityMat); sm.userData={detail:true,dr:58,f:near?1:0,ft:near?1:0}; sm.visible=near; } yield;
  if(b.glow.length) add(merge(b.glow),streetLampMat);
  // its points go to the card before it is seen
  if(running&&!window.__noDraw&&!n._now) for(const m of made){ m.userData.ahead=true; sendMesh(m); for(let k=0;k<40&&!onCard(m.geometry);k++) yield; }
  scene.add(g); g.updateMatrixWorld(true); n.mesh=g; n.small=sm; n._mnew=null; roomsPut(n.mini); SMOKE.dirty=true; }
// all at once, for whoever is set down beside one
function innNow(n){ if(n.mesh) return; innStop(n); n._now=true; const G=innMake(n); while(!G.next().done); n._now=false; }
const INNJ={n:null,g:null};
const innFree=m=>{ m.geometry.gone=true; m.geometry.dispose(); DFADE.delete(m); };
function innStop(n){ if(INNJ.n===n) INNJ.n=INNJ.g=null; if(n._mnew){ n._mnew.forEach(innFree); n._mnew=null; } }
function innDrop(n){ innStop(n); if(n.mesh){ scene.remove(n.mesh); n.mesh.children.forEach(innFree); } n.mesh=n.small=n.plume=null; SMOKE.dirty=true; }
const innDist=n=>Math.min(Math.hypot(n.x-player.x,n.z-player.z),Math.hypot(n.x-camera.position.x,n.z-camera.position.z));
// every frame: one you are set down beside is there at once, one far behind is let go
function innLook(hop){ if(!running||!player) return; for(const n of INNS){ const d=innDist(n); if(!n.mesh){ if(d<(hop?150:INNL.now)) innNow(n); else if(INNJ.n===n&&d>INNL.near+40) innStop(n); } else if(d>INNL.gone) innDrop(n); } }
// the nearest that has none yet, a slice in what the frame has left when no town is being made
function innWork(){ const J=INNJ; if(!running||!player) return; if(!J.n){ let bd=INNL.near; for(const n of INNS){ if(n.mesh) continue; const d=innDist(n); if(d<bd){ bd=d; J.n=n; } } if(!J.n) return; J.g=innMake(J.n); }
  const t=performance.now(), ms=jobMs(3,0.6); do{ if(J.g.next().done){ J.n=J.g=null; return; } } while(performance.now()-t<ms*0.5); }

// ---- who is there ----
// A keeper, by day two or three travellers, in the evening up to five, of lands that are at peace with you; and one or two horses in the stable. They
// are made as you come near, a few a frame, and each page has its own (as a town's townsfolk are)
const INN_JOBS=['merchant','townsfolk','farmer','merchant','woodcutter','townsfolk','noble','farmer'];
const innHour=()=>((time-Math.floor(time))*24+6)%24, innLate=()=>{ const t=innHour(); return t>0.7&&t<5.6; };
function innWake(n){
  const own=n.fac; n.awake=true; const Q=n.folkQ=[], h=n.houses[0]; if(own&&facById[own]) Q.push(()=>tavKeeper(n,own));
  const F=factions.filter(f=>!f.fallen&&!f.outlaw&&f.id!=='outlaws'&&!hostileToPlayer(f.id)), t=innHour(), m=F.length?t>16.5||t<1?3+Math.floor(Math.random()*3):2+Math.floor(Math.random()*2):0, j0=Math.floor(Math.random()*8);
  for(let i=0;i<m;i++) Q.push(()=>{ const f=own&&i%2===0&&F.some(f=>f.id===own)?own:F[Math.floor(Math.random()*F.length)].id, m=makeCitizen(n,INN_JOBS[(j0+i*3)%8],f,h.door.x,h.door.z,h); n.folk.push(m); if(innLate()||!tavSit(m,h)) innAbed(m); else m.waitT=rand(30,90); });
  const two=innV(n,41)<0.55, side=innV(n,43)<0.5?-1:1; for(const s of two?[-side,side]:[-1]) Q.push(()=>innHorse(n,s)); }
function innSleep(n){ for(const m of n.folk){ m.dead=true; scene.remove(m.rig.g); } n.folk=[]; n.folkQ=null; n.awake=false; for(const m of n.horses.slice()) innHorseOff(n,m); }
function innFolkStep(){ for(const n of INNS){ const Q=n.folkQ; if(!Q) continue; while(Q.length){ if(!folkOk()) return; const t=performance.now(); Q.shift()(); appearMade(t); } n.folkQ=null; } }
function innTick(){ for(const n of INNS){ const d=Math.hypot(n.x-player.x,n.z-player.z); if(n.awake){ if(d>INNL.away) innSleep(n); else if(n.folk.some(m=>m.dead)) n.folk=n.folk.filter(m=>!m.dead); } else if(d<INNL.folk) innWake(n); } }
// gone up to bed: nobody sees them till the morning
function innAbed(m){ const h=m.city.houses[0]; m.pose=null; delete m.lift; m.poseH=null; m.seat=undefined; m.hidden=true; m.moving=false; m.path=null; m.rig.g.visible=false; m.x=h.door.x; m.z=h.door.z; }
// a traveller's hours: at a table most of the time; by day one at a time looks to the horses, or stands in the yard a while; late at night all sleep.
// While you are in the house nobody comes, goes, or changes place before your eyes
function innAI(m,dt){
  const n=m.city, h=n.houses[0], within=player.inHouse===h, late=innLate();
  if(m.hidden){ if(late||within||(m.waitT-=dt)>0) return; if(tavSit(m,h)){ m.hidden=false; m.rig.g.visible=true; m.waitT=rand(30,90); } else m.waitT=5; return; }
  if(m.pose==='sit'){ if((m.waitT-=dt)>0||within) return; if(late){ innAbed(m); m.waitT=rand(0,4); return; }
    const t=innHour(); if(t>7.5&&t<19&&Math.random()<0.6&&!n.folk.some(o=>o!==m&&!o.dead&&!o.hidden&&!o.pose&&o.job!=='keeper')){ unpose(m); innWalk(m,n.nodes[[5,6,7,0,5][Math.floor(Math.random()*5)]],true); } else m.waitT=rand(30,90); return; }
  if(m.path){ const p=m.path[m.pi]; if(Math.hypot(p.x-m.x,p.z-m.z)<0.6||m.stuck>2.5){ m.pi++; m.stuck=0; if(m.pi>=m.path.length){ m.path=null; m.moving=false; if(m.out){ m.waitT=rand(9,26); const s=n.nodes[5]; if(Math.hypot(s.x-m.x,s.z-m.z)<1.5) m.face=n.face+Math.PI; } } return; } moveMob(m,p.x,p.z,1.7,dt); return; }
  m.moving=false; m.waitT-=dt; if(m.waitT>0&&!late) return;
  if(Math.hypot(h.door.x-m.x,h.door.z-m.z)<1.4){ if(!within&&tavSit(m,h)) m.waitT=rand(30,90); else m.waitT=3; } else innWalk(m,h.door,false); }
function innWalk(m,to,out){ m.out=out; m.path=cityRoute(m.city,m.x,m.z,to.x+(out?rand(-0.4,0.4):0),to.z+(out?rand(-0.4,0.4):0)); m.pi=0; m.stuck=0; }

// ---- its horses ----
// They are the stable's, no beasts of the wild: nobody else's page knows them until one is hired, when it steps out of its stall as the horse you ride
function innHorse(n,s){ const h=innV(n,45+s), p=rotL(n.x,n.z,n.face,STB.x+s*STB.w/4,STB.z-0.1), coat=COATS[Math.floor(h*COATS.length)], v=Math.floor(h*97)%((VARIANTS.horse||[0]).length), R=makeAnimal('horse',coat,v), y=groundAt(p[0],p[1]);
  R.g.position.set(p[0],y,p[1]); R.g.rotation.y=n.face; n.horses.push({kind:'horse',x:p[0],z:p[1],y,face:n.face,faceS:n.face,coat,v,rig:R,roll:h,swing:0,hurt:0,walk:0,moving:false,s}); }
function innHorseOff(n,m){ const i=n.horses.indexOf(m); if(i>=0) n.horses.splice(i,1); if(m.rig.beast) beastDrop(m.rig); scene.remove(m.rig.g); }
function innBeasts(dt){ for(const n of INNS) for(const m of n.horses){ m.rig.mov=false; if(!beastStep(m.rig,m,dt)) animAnimal(m.rig,m,dt); } }
// the horse that stands nearest its gate; nothing where the stable is empty (one not awake yet is never empty)
const innHas=n=>!n||!n.awake||!!n.folkQ||n.horses.length>0;
function innHire(n){ const m=n.horses[0]; if(m) innHorseOff(n,m); const p=rotL(n.x,n.z,n.face,m?STB.x+m.s*0.5:9.6,3.0); return spawnAnimal('horse',p[0],p[1],Object.assign({face:n.face},m?{coat:m.coat,v:m.v}:null)); }

// a new world: every inn of the old one goes
function innsClear(){ for(const n of INNS){ if(n.houses) innSleep(n); innDrop(n); } INNJ.n=INNJ.g=null; INNAT.L=null; }

