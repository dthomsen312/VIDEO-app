// ================= hitching rails, a horse on the rope, a pack horse, other people's horses (edits223) =================
// (the owner: "lead to tie up horses at specified stables or posts around the map"; asked with examples he picked all four: a horse tied to a post
// stays there whatever its levels say; a second one follows on the rope with goods on its back; posts of your own; and as thieves take yours, you may
// take what others have tied) A post P is a rail for two or three, or a single one with a ring: {k its name, x,z,y, ry, n places, one, tr (a trough by
// it), t (what it stands at), c its town, inn, s (built by a player)}. In its own frame a rail runs along x and the horses stand on its +z side, facing
// it. Where they stand is worked out from the land and the towns as they are, with dice of their own: nothing is saved, nothing else is moved, no
// collider goes to a town's list (TTH.g holds them, pushOut asks it)
const TTH={T:new Map(),R:new Map(),P:new Map(),G:new Map(),g:new Map(),by:new Map(),q:[],job:null,t:0,rn:0,W:1.2,D:1.72,H:new Map(),HL:[],hq:[],tr:[],gone:{},day:-1};
const tthKey=(x,z)=>(Math.floor(x/32)+5000)*10007+Math.floor(z/32)+5000;
// how far the rail reaches to each side of its middle; how far the horses' ground does
const tthLen=p=>p.one?0.12:p.n*TTH.W/2+0.06, tthWide=p=>p.one?0.5:p.n*TTH.W/2+0.04;
const tthSpot=(p,i)=>{ const q=rotL(p.x,p.z,p.ry,(i-(p.n-1)/2)*TTH.W,TTH.D); return [q[0],q[1],p.ry+Math.PI]; };

// ---- where in a town ----
// what must stay free there: the ways people and wagons go, the doors, the counters, the stands on the square, things that hold nobody (benches, beds)
function tthKeep(c,x0,z0,R){
  const K=[], add=(x,z,r)=>{ const a=x-x0, b=z-z0; if(a*a+b*b<R*R) K.push(x,z,r); }, run=(a,b,r)=>{ const l=Math.hypot(b.x-a.x,b.z-a.z), n=Math.max(1,Math.ceil(l/0.45)); for(let i=0;i<=n;i++) add(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,r); }, N=c.nodes||[], A=n=>n.at||n;
  for(let i=0;i<N.length;i++){ const a=N[i]; if(Math.abs(a.x-x0)+Math.abs(a.z-z0)>R*1.5+8) continue; for(const e of a.adj) if(e[0]>i||Math.abs(N[e[0]].x-x0)+Math.abs(N[e[0]].z-z0)>R*1.5+8){ const L=[A(a),...(e[2]||[]),A(N[e[0]])]; for(let k=1;k<L.length;k++) run(L[k-1],L[k],0.42); } }
  for(const L of tthMain(c)) for(let k=1;k<L.length;k++) if(Math.abs(L[k].x-x0)+Math.abs(L[k].z-z0)<R*1.5+14) run(L[k-1],L[k],0.98);
  const at=(h,x,z,r)=>{ const p=rotL(h.x,h.z,h.ry,x,z); add(p[0],p[1],r); };
  for(const h of c.houses){ if(Math.abs(h.x-x0)+Math.abs(h.z-z0)>R*1.5+12) continue; const D=houseDoor(h), f=h.d/2; if(D) for(let t=0.1;t<2.5;t+=0.4) for(let u=-D.dw/2;u<D.dw/2+0.2;u+=0.4) at(h,D.dx+u,f+t,0.36); if(h.shop) for(let t=0.3;t<1.7;t+=0.45) for(const u of [-0.9,-0.45,0,0.45,0.9]) at(h,shopX(h)+u,f+t,0.2); }
  // (a trader stands at the back of a stall, or beside a stand of the square on one side or the other: whoever comes by must get between them and a rail)
  for(const s of townSpots(c)){ add(s.x,s.z,2.0); if(KEEPS[s.kind]&&!s.in&&s.kind!=='guild') for(const e of [-1,1]) at({x:s.x,z:s.z,ry:s.face},e*(s.kind==='bank'?1.72:1.6),0.2,1.55); }
  for(const s of c.stalls||[]) { const o={x:s.x,z:s.z,ry:s.ry||0}; for(const u of [-0.9,0,0.9]) at(o,u,1.0,0.8); at(o,0,-0.36,1.55); }
  for(const o of c.outsk||[]){ const r={bench:0.55,dbench:0.6,bed:0.95,sacks:0.9,barrels:0.7}[o.t]; if(r&&Math.abs(o.x-x0)+Math.abs(o.z-z0)<R*1.5) for(const u of [-0.7,0,0.7]) at({x:o.x,z:o.z,ry:o.ry||0},u,0,r); }
  return K; }
// the ways wagons take through it: from each gate to the square, and from gate to gate
function* tthMainGen(c){ if(c._tthM&&c._tthN===c.nodes) return c._tthM; const L=[], W=[], N=c.nodes, G=(c.gates||[]).filter(g=>g.ring!=='inner'); if(N&&N.length){ for(const g of G) W.push([g,c.anchor]); for(let i=0;i+1<G.length;i++) W.push([G[i],G[i+1]]); }
  for(const [a,b] of W){ const p=cityRoute(c,a.x,a.z,b.x,b.z); if(p.length>1) L.push([a].concat(p)); yield; } c._tthN=N; return c._tthM=L; }   // (a way a step: in the capital each takes a while)
function tthMain(c){ const G=tthMainGen(c); let r; do r=G.next(); while(!r.done); return r.value; }
// may a post stand here, and its horses before it? K: what must stay free (tthKeep); o.sq: on the square's edge, its rail may stand on the paving
function tthFits(c,x,z,ry,n,one,K,o){
  const hw=one?0.5:n*TTH.W/2+0.04, L=one?0.12:n*TTH.W/2+0.06, cs=Math.cos(ry), sn=Math.sin(ry), W=(a,b)=>[x+a*cs+b*sn,z-a*sn+b*cs], z1=TTH.D+1.2;
  for(let i=0;i<K.length;i+=3){ const a=K[i]-x, b=K[i+1]-z, r=K[i+2], u=a*cs-b*sn, v=a*sn+b*cs; if(v>-0.12-r&&v<z1+r&&Math.abs(u)<hw+r) return false; }
  const p=c&&c.v23?plan23(c):null, y0=groundAt(x,z); let lo=y0, hi=y0;
  for(let a=-L;a<=L+0.01;a+=L/Math.ceil(L/0.45)) { const q=W(a,0); if(c&&!(o&&o.sq)&&(p?sd23(p,q[0]-c.x,q[1]-c.z)<0.02:paveOne(c,q[0],q[1])>0)) return false; if(colsHit(q[0],q[1],0.2)) return false; }
  const nx=Math.max(1,Math.round(hw*2/0.5)); for(let i=0;i<=nx;i++) for(let b=0;b<=z1;b+=0.42){ const q=W(-hw+2*hw*i/nx,b), g=groundAt(q[0],q[1]); lo=Math.min(lo,g); hi=Math.max(hi,g); if(g<0.45||hi-lo>0.62||colsHit(q[0],q[1],b<0.4?0.06:0.2)) return false; if(c&&footHit(c,q[0],q[1],0.05)) return false; }
  if(c&&c.v23){ for(const q of plots23(c).plots){ const dx=x-c.x-q.x, dz=z-c.z-q.z, far=Math.hypot(q.w,q.d)/2+3.6; if(dx*dx+dz*dz>far*far) continue; const qc=Math.cos(q.ry), qs=Math.sin(q.ry); for(let i=0;i<=nx;i++) for(let b=0;b<=z1;b+=0.48){ const e=W(-hw+2*hw*i/nx,b), u=e[0]-c.x-q.x, v=e[1]-c.z-q.z; if(Math.abs(u*qc-v*qs)<q.w/2+0.08&&Math.abs(u*qs+v*qc)<q.d/2+0.08) return false; } } if(c.rv24) for(const b of [0,z1]){ const e=W(0,b); if(Math.abs((e[0]-c.x)*c.rv24.nx+(e[1]-c.z)*c.rv24.nz-c.rv24.p0)<c.rv24.S+0.8) return false; } }
  return !o||!o.more||o.more(W,hw,z1); }
// the best free place by a house: before its front between door and counter, along a side of it, across the gap beside it, else on open ground near its door
function* tthSeek(c,h,ns,o){
  const w=h.w/2, d=h.d/2, D=houseDoor(h)||{dx:0}, at=(x,z)=>rotL(h.x,h.z,h.ry,x,z), dr=at(D.dx,d+1), R=(o&&o.r||15)+5, K=tthKeep(c,dr[0],dr[1],R); let best=null, bs=-1e9, q=0; yield;
  const get=function*(x,z,r,n,s,sq){ const p=at(x,z), v=s-0.16*Math.hypot(p[0]-dr[0],p[1]-dr[1])+(n===3?0.9:n===2?0.3:0); if(v<=bs) return; if((++q&3)===0) yield; if(tthFits(c,p[0],p[1],h.ry+r,n,n===1,K,{sq})){ bs=v; best={x:p[0],z:p[1],ry:h.ry+r,n,one:n===1}; } };
  for(const n of ns) for(const b of [0.34,0.5,0.8,1.2,1.7,2.3,3]) for(let x=-w-2.4;x<=w+2.41;x+=0.3) yield* get(x,d+b,0,n,3-b*0.3,0);
  for(const n of ns) for(const e of [-1,1]) for(let z=-d+0.8;z<=d+0.61;z+=0.35) for(const b of [0.34,0.7,1.3]) yield* get(e*(w+b),z,e*Math.PI/2,n,2.1-b*0.3,0);
  for(const n of ns) for(const e of [-1,1]) for(let z=0;z<=d-1.5;z+=0.5) for(const b of [1.45,1.9,2.4,3]) yield* get(e*(w+b),z,0,n,1.8,0);
  if(bs<1.2) for(const n of ns) for(let r=3;r<=R-5;r+=1.3) for(let a=0;a<6.28;a+=0.32) for(const t of [0,1,2,3]) yield* get(D.dx+Math.sin(a)*r,d+1+Math.cos(a)*r,t*Math.PI/2,n,0.9,r>4);
  return best; }
const tthCid=c=>Math.round(c.x)+'_'+Math.round(c.z);
// a town's own: at the tavern, the saddler's, by the stable's stand on the square, at a few shops, outside each gate
function* tthTownGen(c){
  const L=[], id=tthCid(c), V=(h,k)=>hash2(Math.round(h.x*7),Math.round(h.z*7),k), old=c._tth?c._tth.L:null, far=(p,r)=>!L.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<r);
  if(!c.houses||!c.houses.length) return L; townSpots(c); squareHold(c); yield; yield* tthMainGen(c);
  const add=(p,k,t,h)=>{ if(!p) return null; p.k='t'+id+'.'+k; p.t=t; p.c=c; p.h=h||null; p.y=groundAt(p.x,p.z); L.push(p); return p; };
  // (one that stood before the town was laid out again stays where it is while its ground is free)
  const keep=function*(k,h,ns,o){ const w=old&&old.find(p=>p.k==='t'+id+'.'+k); if(w){ const K=tthKeep(c,w.x,w.z,9); yield; if(tthFits(c,w.x,w.z,w.ry,w.n,w.one,K,{sq:w.sq})) return {x:w.x,z:w.z,ry:w.ry,n:w.n,one:w.one}; } return yield* tthSeek(c,h,ns,o); };
  let i=0; for(const h of c.houses){ if(h.shop!=='tavern') continue; const j=i++; add((yield* keep('v'+j,h,[3,2]))||(yield* keep('v'+j,h,[1])),'v'+j,'tavern',h); }
  i=0; for(const h of c.houses){ if(h.shop!=='stable') continue; const j=i++, p=add((yield* keep('s'+j,h,[3,2],{r:11}))||(yield* keep('s'+j,h,[1],{r:8})),'s'+j,'stable',h); if(p&&!p.one) yield* tthWater(c,p); }
  const co=townSpots(c).find(s=>s.kind==='coach'); if(co){ const h={x:co.x,z:co.z,ry:co.face,w:2.4,d:1.2,kind:'stand',style:''}, p=yield* tthSeek(c,Object.assign(h,{kind:'markethall'}),[2],{r:12}); if(p&&far(p,16)){ p.sq=1; add(p,'q','stable',null); } }
  i=0; for(const h of c.houses){ if(!h.shop||h.shop==='tavern'||h.shop==='stable'||h.kind!=='house'||V(h,811)>0.4||i>=(c.kind==='village'?1:3)) continue; const p=yield* tthSeek(c,h,[1],{r:3}); if(p&&far(p,13)) add(p,'h'+(i++),'shop',h); }
  yield* tthGates(c,L,id,add,far);
  return L; }
// outside each gate a single post beside the road, the horse on the side away from it
function* tthGates(c,L,id,add,far){ let i=0; for(const g of (c.gates||[])){ const j=i++; if(g.ring==='inner') continue; const a=g.a===undefined?Math.atan2(g.z-c.z,g.x-c.x):g.a, u=Math.cos(a), v=Math.sin(a); let got=null;
    for(const t of [8,6.5,10,12,14,17]){ for(const e of [3.5,-3.5,4.3,-4.3,5.4,-5.4]){ const x=g.x+u*t-v*e, z=g.z+v*t+u*e, ry=Math.atan2(-v*Math.sign(e),u*Math.sign(e)); if(!tthWild(x,z,ry,1,true)||!far({x,z},12)) continue; got={x,z,ry,n:1,one:true}; break; } yield; if(got) break; } add(got,'g'+j,'gate',null); } }
// a trough in line with a rail, where the ground beside it is free
function* tthWater(c,p){ const K=tthKeep(c,p.x,p.z,8); yield; for(const e of [-1,1]){ const q=rotL(p.x,p.z,p.ry,e*(tthLen(p)+1.28),0.1); if(tthFree(c,q[0],q[1],p.ry,1.05,0.42,K)){ p.tr=e; return; } } }
function tthFree(c,x,z,ry,hx,hz,K){ const cs=Math.cos(ry), sn=Math.sin(ry), y=groundAt(x,z); for(let i=0;i<K.length;i+=3){ const a=K[i]-x, b=K[i+1]-z, r=K[i+2]; if(Math.abs(a*cs-b*sn)<hx+r&&Math.abs(a*sn+b*cs)<hz+r) return false; }
  for(let i=-2;i<=2;i++) for(let j=-1;j<=1;j++){ const px=x+i/2*hx*cs+j*hz*sn, pz=z-i/2*hx*sn+j*hz*cs; if(Math.abs(groundAt(px,pz)-y)>0.3||colsHit(px,pz,0.14)||footHit(c,px,pz,0.03)||(c.v23&&sd23(plan23(c),px-c.x,pz-c.z)<0)) return false; } return true; }

// ---- where out in the open ----
// level dry ground clear of the road's ruts, of trees and stones, of whatever has been built
function tthWild(x,z,ry,n,one){ const hw=one?0.55:n*TTH.W/2+0.1, cs=Math.cos(ry), sn=Math.sin(ry), z1=TTH.D+1.25; let lo=1e9, hi=-1e9;
  for(let i=0;i<=2;i++) for(let b=-0.3;b<=z1;b+=0.52){ const a=-hw+hw*i, px=x+a*cs+b*sn, pz=z-a*sn+b*cs, g=groundAt(px,pz); lo=Math.min(lo,g); hi=Math.max(hi,g); if(g<0.6||hi-lo>0.75||onRoad(px,pz,0.6)||colsHit(px,pz,0.25)||featAt(px,pz)||structFootAt(px,pz,0.6)||findFoot(px,pz)) return false; }
  const q=[x+sn*1.3,z+cs*1.3]; if(objsNear(q[0],q[1],hw+4).some(o=>{ const D=OBJ[o.t]; if(!D.col) return false; const a=o.x-x, b=o.z-z, r=D.col*o.s*1.15+0.25, u=a*cs-b*sn, v=a*sn+b*cs; return Math.abs(u)<hw+r&&v>-0.4-r&&v<z1+r; })) return false;
  const I=innAt(x,z); return !(I&&innClose(I,x,z,2.2))&&!BRIDGES.some(b=>Math.hypot(b.x-x,b.z-z)<(b.L||20)/2+7); }
// along the roads: a rail where two meet, across from the signpost; between them a post every 400 to 600 m. First only where along the road (every page
// the same, from the roads), then the very place once somebody is near and the land there is made
// (a little a frame when another road is laid, tthScan; at once for whoever asks for one of them, tthRoads)
function tthRoads(){ const J=TTH.job&&TTH.job.r; if(TTH.rl===roads&&TTH.rn===roads.length&&!J) return; TTH.rl=roads; TTH.rn=roads.length; if(J) TTH.job=null; const G=tthRoadsGen(); while(!G.next().done); }
function* tthRoadsGen(){ let y=0; const S=[], near=(x,z,r)=>S.some(s=>Math.hypot(s.x-x,s.z-z)<r)||INNS.some(n=>Math.hypot(n.x-x,n.z-z)<r*0.75), RD=roads.filter(r=>r.pts&&r.pts.length>8&&!r.mtn);
  const G=new Map(), gk2=(x,z)=>Math.floor(x/8)*100003+Math.floor(z/8); for(let ri=0;ri<RD.length;ri++){ const Q=RD[ri].pts; for(let k=0;k<Q.length;k++){ const kk=gk2(Q[k][0],Q[k][1]); let L=G.get(kk); if(!L) G.set(kk,L=[]); L.push([ri,k]); if((++y&127)===0) yield; } }
  for(const r of RD) for(const E of [r.pts[0],r.pts[r.pts.length-1]]){ if(cityOf(E[0],E[1],24)||near(E[0],E[1],90)) continue; const own=RD.indexOf(r); let hit=null; for(let a=-1;a<=1&&!hit;a++) for(let b=-1;b<=1&&!hit;b++) for(const [ri,k] of G.get((Math.floor(E[0]/8)+a)*100003+Math.floor(E[1]/8)+b)||[]) if(ri!==own&&Math.hypot(RD[ri].pts[k][0]-E[0],RD[ri].pts[k][1]-E[1])<6){ hit=[RD[ri],k]; break; } if(hit) S.push({x:E[0],z:E[1],r:hit[0],i:hit[1],two:1}); yield; }
  for(const r of RD){ const P=r.pts; let acc=0, want=180+260*hash2(Math.round(P[0][0]),Math.round(P[0][1]),821); for(let k=1;k<P.length;k++){ if((++y&127)===0) yield; acc+=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]); if(acc<want) continue; const [x,z]=P[k]; if(cityOf(x,z,70)||near(x,z,230)){ want+=40; continue; } S.push({x,z,r,i:k}); acc=0; want=400+200*hash2(Math.round(x),Math.round(z),822); } }
  const M=new Map(); for(const s of S){ const k='r'+Math.round(s.x)+'_'+Math.round(s.z); M.set(k,TTH.R.get(k)||Object.assign(s,{k})); } for(const [k,s] of TTH.R) if(!M.has(k)&&s.p){ if(TTH.L.some(m=>m.tth&&m.tth.k===k)) M.set(k,s); else tthOff(s.p); } TTH.R=M; TTH.near=null; }
function tthRoad(s){ const P=s.r.pts, V=k=>hash2(Math.round(s.x),Math.round(s.z),k); let sd=V(823)<0.5?1:-1;
  if(s.two){ const h=P[Math.max(0,s.i-8)]||P[0], a=P[s.i], l=Math.hypot(h[0]-a[0],h[1]-a[1])||1; sd=0; for(const e of [1,-1]) if(!sd) sd=signGroup&&signGroup.children.some(g=>{ const q=[a[0]+(h[1]-a[1])/l*4*e,a[1]-(h[0]-a[0])/l*4*e]; return Math.hypot(g.position.x-q[0],g.position.z-q[1])<4.5; })?-e:0; if(!sd) sd=1; }
  for(let t=0;t<26;t++){ const k=clamp(s.i+(s.two?6:0)*(t&1?1:-1)+(t&1?1:-1)*Math.ceil(t/2)*2,2,P.length-3), a=P[k-2], b=P[k+2], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1, u=(b[0]-a[0])/l, v=(b[1]-a[1])/l; for(const e of [sd,-sd]) for(const o of [3.5,4.3]){ const x=P[k][0]-v*o*e, z=P[k][1]+u*o*e, ry=Math.atan2(-v*e,u*e); if(tthWild(x,z,ry,s.two?2:1,!s.two)&&!cityOf(x,z,20)) return {k:s.k,x,z,ry,n:s.two?2:1,one:!s.two,t:'road',y:groundAt(x,z)}; } }
  return null; }

// ---- those at an inn and those players set up ----
// an inn's rail stands at the left of its front, along the road (inns.js drew one there); a stable's before its tack bay; one built by itself is its own place
const TTHI=[-6.05,6.3,2];
function tthInn(n){ if(n._tth) return n._tth; const p=rotL(n.x,n.z,n.face,TTHI[0],TTHI[1]); return n._tth={k:'i'+Math.round(n.x)+'_'+Math.round(n.z),x:p[0],z:p[1],y:groundAt(p[0],p[1]),ry:n.face,n:TTHI[2],t:'inn',inn:n,held:1}; }
// (a trough at its left end, where the ground there is level and nothing grows or lies on it)
function tthPool(p){ const q=rotL(p.x,p.z,p.ry,-(tthLen(p)+1.28),0.1), c=Math.cos(p.ry), s=Math.sin(p.ry); for(let i=-2;i<=2;i++) for(let j=-1;j<=1;j++){ const x=q[0]+i*0.52*c+j*0.42*s, z=q[1]-i*0.52*s+j*0.42*c, g=groundAt(x,z); if(Math.abs(g-p.y)>0.3||g<0.5||onRoad(x,z,0.7)||colsHit(x,z,0.15)||featAt(x,z)) return false; }
  return !objsNear(q[0],q[1],4).some(o=>{ const D=OBJ[o.t]; return D.col&&Math.hypot(o.x-q[0],o.z-q[1])<D.col*o.s*1.15+1.15; }); }
function tthOwn(s){ if(s._tth&&s._tthR===(s.ry||0)) return s._tth; s._tthR=s.ry||0; const y=s.ry||0, st=s.type==='stable', p=st?rotL(s.x,s.z,y,3.5,4.05):rotL(s.x,s.z,y,0,-TTHS); return s._tth={k:(st?'y':'s')+s.id,x:p[0],z:p[1],y:groundAt(p[0],p[1]),ry:y,n:2,t:st?'yard':'own',s,held:1}; }

// ---- all of them, by place ----
function tthOn(p){ if(!p||TTH.by.get(p.k)===p) return; const o=TTH.by.get(p.k); if(o) tthOff(o); TTH.by.set(p.k,p); const k=tthKey(p.x,p.z); let L=TTH.G.get(k); if(!L) TTH.G.set(k,L=[]); L.push(p); tthHoldPost(p); TTH.fd=1; }
function tthOff(p){ if(TTH.by.get(p.k)===p) TTH.by.delete(p.k); const k=tthKey(p.x,p.z), L=TTH.G.get(k); if(L){ const i=L.indexOf(p); if(i>=0) L.splice(i,1); if(!L.length) TTH.G.delete(k); } tthFreeCol(p); tthDrop(p); TTH.fd=1; }
function tthNear(x,z,r){ const out=[], R=r*r; for(let i=Math.floor((x-r)/32);i<=Math.floor((x+r)/32);i++) for(let j=Math.floor((z-r)/32);j<=Math.floor((z+r)/32);j++){ const L=TTH.G.get((i+5000)*10007+j+5000); if(L) for(const p of L) if((p.x-x)**2+(p.z-z)**2<R) out.push(p); } return out; }
// what holds people off: the rail, its trough, and every horse that is tied (o.m: not itself). In cells of 4 m
const tthCell=(x,z)=>(Math.floor(x/4)+20000)*40009+Math.floor(z/4)+20000;
function tthCol(own,w){ const r=(w.post?w.pr:Math.hypot(w.hx,w.hz))+0.75; w.br=r+0.5; w.own=own; w.house=true; const K=[]; for(let i=Math.floor((w.x-r)/4);i<=Math.floor((w.x+r)/4);i++) for(let j=Math.floor((w.z-r)/4);j<=Math.floor((w.z+r)/4);j++){ const k=(i+20000)*40009+j+20000; let L=TTH.g.get(k); if(!L) TTH.g.set(k,L=[]); L.push(w); K.push(k); } (own._tc||(own._tc=[])).push([w,K]); }
function tthFreeCol(own){ if(!own._tc) return; for(const [w,K] of own._tc) for(const k of K){ const L=TTH.g.get(k); if(!L) continue; const i=L.indexOf(w); if(i>=0) L.splice(i,1); if(!L.length) TTH.g.delete(k); } own._tc=null; }
function tthHoldPost(p){ if(p.held){} else if(p.one) tthCol(p,{x:p.x,z:p.z,post:true,pr:0.12,hi:p.y+1.3}); else tthCol(p,{x:p.x,z:p.z,rot:p.ry,hx:tthLen(p),hz:0.09,hi:p.y+1.12}); if(p.tr){ const q=rotL(p.x,p.z,p.ry,p.tr*(tthLen(p)+1.28),0.1); tthCol(p,{x:q[0],z:q[1],rot:p.ry,hx:1.02,hz:0.37,hi:p.y+0.62}); } }
// (nobody slips through between its head and the rail)
function tthHoldHorse(m,T,y){ tthCol(m,{x:T.x+Math.sin(T.f)*0.26,z:T.z+Math.cos(T.f)*0.26,rot:T.f,hx:0.36,hz:1.4,hi:y+1.7}); }
function tthHold(e){ const L=TTH.g.get(tthCell(e.x,e.z)); if(L) for(const w of L) if(w.own!==e&&!(e===player&&w.own===player.riding)) collideW(e,w); }

// ---- which there are now ----
// twice a second: the ways' places when there are new roads, the towns near anybody (worked out a little a frame), the inns, what players have built
function tthFolk(){ const L=[]; if(player) L.push(player); for(const a of net.avatars) if(!a.gone&&a.x!==undefined) L.push(a); return L; }
const tthBy=(x,z,L,r)=>L.some(h=>(h.x-x)**2+(h.z-z)**2<r*r);
// (another world, or one loaded again: nothing of the last one stays)
function tthWorld(){ if(TTH.cs===CITIES) return; const g=TTH.keep; TTH.cs=CITIES; tthClear(); if(g){ TTH.gone=g; TTH.keep=null; } }
function tthClear(){ for(const p of [...TTH.by.values()]) tthOff(p); for(const L of [CITIES,INNS,structs]) for(const o of L) o._tth=null; for(const k of [...TTH.H.keys()]) tthGone(k); TTH.G.clear(); TTH.g.clear(); TTH.R=new Map(); TTH.rl=null; TTH.rn=-1; TTH.q=[]; TTH.job=null; TTH.T.clear(); TTH.gone={}; TTH.day=-1; TTH.fd=1; }
function tthScan(){
  tthWorld(); const F=tthFolk(), J=TTH.job; if((TTH.rl!==roads||TTH.rn!==roads.length)&&(!J||J.r)){ TTH.rl=roads; TTH.rn=roads.length; TTH.job={r:1,G:tthRoadsGen()}; } const RL=TTH.rn===roads.length&&TTH.rl===roads&&!(TTH.job&&TTH.job.r);
  for(const c of CITIES) if(!(c._tth&&c._tth.cols===c.cols)&&c.houses&&c.houses.length&&tthBy(c.x,c.z,F,c.R+190)&&!TTH.q.includes(c)&&!(TTH.job&&TTH.job.c===c)) TTH.q.push(c);
  for(const n of INNS) if(n.houses){ if(!n._tth&&tthBy(n.x,n.z,F,220)) tthOn(tthInn(n)); const p=n._tth; if(p&&!p.wt&&tthBy(p.x,p.z,F,120)){ p.wt=1; if(tthPool(p)){ tthOff(p); p.tr=-1; tthOn(p); } } }
  for(const s of structs) if((s.type==='hitch'||s.type==='stable')&&s.y!==undefined){ const o=s._tth, p=tthOwn(s); if(o&&o!==p) tthOff(o); if(TTH.by.get(p.k)!==p) tthOn(p); }
  for(const p of TTH.by.values()) if(p.s&&structById.get(p.s.id)!==p.s||p.inn&&!INNS.includes(p.inn)) tthOff(p);
  // (a horse keeps the post it is tied to by the way, also where another road has changed the list since; one whose rail was torn down is loose)
  for(const m of TTH.L.slice()){ const T=m.tth, k=T&&T.k; if(!k||TTH.by.has(k)) continue; if(k[0]==='s'||k[0]==='y'){ if(!net.guest()&&!structById.has(+k.slice(1))) tthDo('free',m); } else if(k[0]==='r'&&RL&&tthBy(T.x,T.z,F,130)&&!tthFind(k)){ const y=T.f-Math.PI, e=T.i?-TTH.W/2:0, q=rotL(T.x,T.z,y,e,-TTH.D), p={k,x:q[0],z:q[1],ry:y,n:T.i?2:1,one:!T.i,t:'road',y:groundAt(q[0],q[1])}; TTH.R.set(k,{k,x:p.x,z:p.z,p}); tthOn(p); } }
  // (a road's post is looked for once somebody is near: the trees and stones about it are known by then)
  let m=0; for(const s of TTH.R.values()) if(!s.p&&!s.no&&tthBy(s.x,s.z,F,130)){ if(m++) break; const p=tthRoad(s); if(p) tthOn(s.p=p); else s.no=1; } }
function tthSet(c,L){ const o=c._tth; if(o) for(const p of o.L) tthOff(p); c._tth={cols:c.cols,L}; for(const p of L) tthOn(p); c._dmk=null; tthFix(c); }
// a town's posts at once (a friend's page asks for one before this page had time to look for it)
function tthTown(c){ tthWorld(); if(c._tth&&c._tth.cols===c.cols) return c._tth.L; const G=tthTownGen(c); let r; do r=G.next(); while(!r.done); if(TTH.job&&TTH.job.c===c) TTH.job=null; tthSet(c,r.value); return r.value; }
function tthWork(ms){ if(!TTH.job){ const c=TTH.q.shift(); if(!c) return; if(!CITIES.includes(c)||growJob&&growJob.c===c) return; TTH.job={c,cols:c.cols,G:tthTownGen(c)}; } const J=TTH.job, t0=performance.now(); let r; do r=J.G.next(); while(!r.done&&performance.now()-t0<ms); if(J.r){ if(r.done) TTH.job=null; return; } if(J.c.cols!==J.cols){ TTH.job=null; return; } if(r.done){ TTH.job=null; tthSet(J.c,r.value); } }

// ---- what one looks like ----
// two stout posts and a pole let through them, a ring at each place; or one post with its ring. The land under each post is its own
const tthPX=p=>tthLen(p)-0.16;
function tthRail(p,x){ const a=tthPX(p); if(!p._r){ const u=rotL(p.x,p.z,p.ry,-a,0), v=rotL(p.x,p.z,p.ry,a,0); p._r=[groundAt(u[0],u[1]),groundAt(v[0],v[1]),hash2(Math.round(p.x*4),Math.round(p.z*4),831)*6.28]; } return p._r[0]+(p._r[1]-p._r[0])*(x+a)/(2*a)+1.03+0.013*Math.sin(x*2.1+p._r[2])-0.012*Math.cos(x*0.9); }
const tthAt=(p,i)=>p.one?0:(i-(p.n-1)/2)*TTH.W;
function tthRing(p,i,o){ const x=tthAt(p,i), c=Math.cos(p.ry), s=Math.sin(p.ry), z=p.one?0.105:0.072; o[0]=p.x+x*c+z*s; o[1]=p.one?p.y+0.985:tthRail(p,x)-0.108; o[2]=p.z-x*s+z*c; return o; }
const tthPost=(k,h)=>yWood('tthpost'+k+h,S=>{ const V=(i,j)=>hash2(i+k*7,j,832)-0.5, Y=[-0.42,0.04,0.3,0.68,0.94,1.06,h-0.035,h], R=[0.092,0.09,0.0845,0.08,0.0745,0.0785,0.077,0.05]; yRod(S,Y.map((y,i)=>[i?V(i,1)*0.014:0,y,i?V(i,2)*0.014:0]),R.map((r,i)=>r*(1+V(i,3)*0.05)),7,k*13+5,{k:[1,0.93],no:'a'}); });
const tthPole=(p)=>{ const L=tthLen(p)+0.02, n=Math.round(L*2/0.3), a=tthRail(p,0); return yWood('tthpole'+p.n+'_'+Math.round(p._r[2]*40)+'_'+Math.round((p._r[1]-p._r[0])*100),S=>{ const P=[], R=[]; for(let i=0;i<=n;i++){ const x=-L+2*L*i/n, w=Math.min(1,...Array.from({length:p.n},(_,j)=>Math.abs(x-tthAt(p,j))/0.2)); P.push([x,tthRail(p,x)-a,0.006*Math.sin(x*2.7+p._r[2]*2)]); R.push((0.053-0.0035*x/L)*(0.93+0.07*w)*(1+0.03*Math.sin(i*2.3))); } yRod(S,P,R,7,p.n*17+3,{k:[1,1.03]}); }); };
const tthIron=()=>yIron('tthiron',S=>{ yRod(S,[[0,0.012,0.03],[0,0.012,0.064],[0,-0.016,0.082],[0,-0.03,0.068],[0,-0.022,0.04]],[0.0065,0.0065,0.0065,0.0065,0.0065],4,1,{no:'az'}); const n=8, R=0.043, P=[]; for(let i=0;i<=n;i++){ const t=i/n*6.283185; P.push([Math.sin(t)*R,-0.062+Math.cos(t)*R,0.068+0.006*Math.cos(t)]); } for(let i=0;i<n;i++) yRod(S,[P[i],P[i+1]],[0.0062,0.0062],4,1,{no:'az'}); });
const tthStraw=k=>yg('tthstraw'+k,()=>{ const P=[0,0.02,0], N=[0,1,0], I=[], n=12, V=(i,j)=>hash2(i+k*31,j,834), e=t=>0.62+0.3*Math.sin(t*2+k*2)+0.2*Math.sin(t*3+k*5)+0.14*Math.sin(t*5+k); [[0.5,0.018],[1,-0.012]].forEach(([r,y],j)=>{ for(let i=0;i<n;i++){ const t=(i+V(i,j)*0.6)/n*6.283185, q=r*e(t)*(0.85+0.3*V(i,j+5)); P.push(Math.cos(t)*q,y+(j?0:0.012*V(i,j+12)),Math.sin(t)*q); N.push(0,1,0); } }); for(let i=0;i<n;i++) I.push(0,1+(i+1)%n,1+i); for(let i=0;i<n;i++){ const a=1+i, b=1+(i+1)%n; I.push(a,b,a+n,b,b+n,a+n); } return lumpGeo(P,N,I,'tthstraw'+k); });
const tthBits=k=>yWall('tthbits'+k,W=>{ for(let i=0;i<26;i++){ const V=j=>hash2(i+k*41,j,835), a=V(1)*6.283, r=0.16+1.15*Math.pow(V(2),0.8), t=V(3)*6.283, u=0.07*(V(5)-0.2); yBlade(W,[Math.cos(a)*r,0.012+0.014*V(4),Math.sin(a)*r*0.7],[Math.cos(t)*0.99,u,Math.sin(t)*0.99],0.1+0.2*V(6),[0,1,0]); } });
// one of them laid out in a kit whose middle is the rail's; its colours are gone over afterwards (tthTone): dark and damp at the foot, bleached above, rubbed pale where ropes ran
function tthShape(K,p){
  const g=(x,z)=>K.gy(x,z), v=i=>hash2(Math.round(p.x*4)+i*7,Math.round(p.z*4),833), W='#665847', k=Math.floor(v(1)*3), foot=(x,z,j)=>{ for(let i=0;i<(j?2:1);i++){ const a=v(20+j*3+i)*6.283+i*2.6, r=0.145, s=0.055+0.03*v(30+j*3+i), X=x+Math.cos(a)*r, Z=z+Math.sin(a)*r; K.thing(); K.P(STONE_S,brokenStone((j*2+i+k)%6),shade('#726c62',0.86+0.24*v(40+j+i*5)),X,g(X,Z)+s*0.22,Z,v(50+j+i)*6,0,s*1.35,s*0.8,s); } };
  if(p.one){ K.thing(); K.P(2,tthPost(k,1.27),W,0,g(0,0),0,v(2)*6); foot(0,0,0); K.thing(); K.P(0.3,yIron('tthband',S=>{ const n=10; for(const y of [1.06,1.1]){ const P=[]; for(let i=0;i<=n;i++){ const t=i/n*6.283185; P.push([Math.cos(t)*0.082,y,Math.sin(t)*0.08]); } if(y<1.08) for(let i=0;i<n;i++){ const a=P[i], b=P[i+1], u=S.nq(b,a,[b[0],1.1,b[2]]); S.quad(b,a,[b[0],1.1,b[2]],[a[0],1.1,a[2]]); } } }),'#46413b',0,g(0,0),0); K.P(0.32,tthIron(),'#4d4740',0,g(0,0)+1.078,0.034); }
  else{ const a=tthPX(p), y0=p.y; [-1,1].forEach((e,j)=>{ K.thing(); K.P(2,tthPost((k+j)%3,1.2),W,e*a,g(e*a,0),0,v(3+j)*6); foot(e*a,0,j); K.thing(); const y=tthRail(p,e*(a+0.1))-y0; K.beam([e*(a+0.105),y+0.085,0.004],[e*(a+0.1),y-0.09,-0.004],0.022,0.026,BWOOD.oak); });
    K.thing(); K.P(2,tthPole(p),'#6b5f4d',0,tthRail(p,0)-y0,0); for(let i=0;i<p.n;i++){ K.thing(); const x=tthAt(p,i); K.P(0.32,tthIron(),'#4d4740',x,tthRail(p,x)-y0,0.012+0.006*Math.sin(x*2.7+p._r[2]*2)); } }
  if(p.tr) K.yard('trough',p.tr*(tthLen(p)+1.28),0.1,0);
  // a little straw where their heads are
  for(let i=0;i<p.n;i++) if(!p.one||v(8)<0.7){ const x=tthAt(p,i)+(v(9+i)-0.5)*0.4, z=0.42+0.42*v(12+i), s=0.3+0.3*v(14+i), r=v(16+i)*6; K.thing(); const y=g(x,z)+0.024, G=tthStraw((i+k)%3); K.P(5,G,shade('#8f7b4f',0.9+0.16*v(18+i)),x,y,z,r,0,s*1.2,1,s*0.8); K.P(5,tthBits((i+k)%3),'#a8915c',x,y-0.004,z,r*2,0,0.75+0.3*v(21+i),1,0.75); } }
function tthTone(G,p){ const A=G.attributes.position.array, S=G.attributes.surf.array, C=G.attributes.color.data.array, X=[]; if(!p.one) for(let i=0;i<p.n;i++) X.push(tthAt(p,i)); const f=p.one?p.y:0;
  for(let i=0;i<S.length;i++){ if(S[i]<2||S[i]>=3) continue; const x=A[i*3], y=A[i*3+1], z=A[i*3+2]; if(Math.abs(z)>0.2||Math.abs(x)>tthLen(p)+0.2) continue; const a=p.one?0:tthPX(p), gy=p.one?0:(x<0?p._r[0]:p._r[1])-p.y, h=y-gy, pole=!p.one&&h>0.93&&h<1.13&&Math.abs(Math.abs(x)-a)>0.13; let k=lerp(0.58,1,smooth(-0.02,0.42,h))*(1+0.12*smooth(0.75,1.2,h)), w=0;
    if(pole){ let d=1; for(const q of X) d=Math.min(d,Math.abs(x-q)); w=1-smooth(0.05,0.3,d); k*=0.95+0.1*hash2(Math.round(x*9),1,836); } else w=0.75*(1-smooth(0.03,0.11,Math.abs(h-0.94)));
    const j=i*4, t=[C[j]*k,C[j+1]*k,C[j+2]*k]; C[j]=Math.min(255,lerp(t[0],146,w*0.6)); C[j+1]=Math.min(255,lerp(t[1],127,w*0.6)); C[j+2]=Math.min(255,lerp(t[2],99,w*0.6)); } }

// ---- drawn: near by each with all of it, one made a frame; far off all in one draw, plain sticks ----
function tthMake(p){
  if(p.g) tthDrop(p); tthRail(p,0); const s={x:p.x,z:p.z,y:p.y}, K=builtKit(s,null,p.ry); if(!p.one) p._r&&tthRail(p,0); tthShape(K,p); const B=K.bits(), g=p.g=new THREE.Group(), m=new THREE.Mesh(mergeIdx(B.big.concat(B.sm)),cityMat); tthTone(m.geometry,p); m.castShadow=m.receiveShadow=true; m.customDepthMaterial=cityDepthMat; g.add(m);
  g.position.set(p.x,p.y,p.z); g.rotation.y=p.ry; g.updateMatrixWorld(true); for(const c of [g,...g.children]) c.matrixAutoUpdate=false; scene.add(g); TTH.fd=1; tthEarth(p); }
function tthDrop(p){ if(!p.g) return; scene.remove(p.g); for(const m of p.g.children) m.geometry.dispose(); p.g=null; if(p.so){ scene.remove(p.so); p.so.geometry.dispose(); p.so=null; } TTH.fd=1; }
// the earth their hooves have worn: the land's own triangles once more, two fingers' breadth over it, in the land's own colours, worn as a road is towards
// where they stand. So it has no edge: the land's shader frays it as it frays a road's. Laid again when the land there is coloured or dug again
const tthLand=p=>{ const c=chunks.get(ck(Math.floor((p.x+Math.sin(p.ry)*1.3)/CHUNK),Math.floor((p.z+Math.cos(p.ry)*1.3)/CHUNK))); return c&&c.terrain&&c.colorKey?c:null; };
function tthEarth(p){ const c0=tthLand(p); if(!c0||p.sq&&p.so===undefined){ p.so=null; p.et=null; return; } if(p.so){ scene.remove(p.so); p.so.geometry.dispose(); p.so=null; } p.et=c0.terrain; p.ec=c0.colorKey;
  const cs=Math.cos(p.ry), sn=Math.sin(p.ry), mx=p.x+sn*1.32, mz=p.z+cs*1.32, a=tthWide(p)+0.45, b=1.95, R=Math.hypot(a,b)+0.4, seen=new Set(), P=[], N=[], C=[], V=[], G=[], I=[], v=hash2(Math.round(p.x*4),Math.round(p.z*4),837)*6.283, H=SB.pal.path;
  const worn=(x,z)=>{ const dx=x-mx, dz=z-mz, u=Math.abs(dx*cs-dz*sn)/a, w=Math.abs(dx*sn+dz*cs)/b, t=Math.atan2(dz,dx), e=1+0.09*Math.sin(t*3+v)+0.07*Math.sin(t*5+v*2); return 1-smooth(0.5,1.04,Math.pow(Math.pow(u,2.6)+Math.pow(w,2.6),1/2.6)/e); };
  for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const c=chunks.get(ck(Math.floor((mx+i*R)/CHUNK),Math.floor((mz+j*R)/CHUNK))); if(!c||!c.terrain||!c.colorKey||seen.has(c)) continue; seen.add(c); const A=c.terrain.geometry.attributes, X=A.position.array, Y=A.normal&&A.normal.array, K=A.color.array, L=A.pave.array, W=A.grow.array;
    for(let f=0;f<X.length;f+=9){ const x0=Math.min(X[f],X[f+3],X[f+6]), x1=Math.max(X[f],X[f+3],X[f+6]), z0=Math.min(X[f+2],X[f+5],X[f+8]), z1=Math.max(X[f+2],X[f+5],X[f+8]); if(x1<mx-R||x0>mx+R||z1<mz-R||z0>mz+R||Math.abs(X[f+1]-p.y)>1.6||x1-x0<1e-3||z1-z0<1e-3) continue;
      const n=4, at=[], id=[]; let any=false; for(let q=0;q<=n;q++) for(let k=0;k<=n-q;k++){ const s=q/n, t=k/n, o=1-s-t, mix=(B,m,h)=>B[h]*o+B[h+m]*s+B[h+2*m]*t, x=mix(X,3,f), z=mix(X,3,f+2), pv=mix(L,1,f/3), w=worn(x,z)*(1-smooth(0.02,0.3,pv)); if(w>0.02) any=true; at.push([x,mix(X,3,f+1),z,w,pv,[0,1,2].map(h=>mix(K,3,f+h)),mix(W,1,f/3),Y?[0,1,2].map(h=>mix(Y,3,f+h)):[0,1,0]]); }
      if(!any) continue; const b0=P.length/3; for(const q of at){ const w=q[3], k=w*0.86; P.push(q[0],q[1]+(w>0.02?0.018:0.004),q[2]); N.push(...q[7]); C.push(lerp(q[5][0],H.r*0.8,k),lerp(q[5][1],H.g*0.78,k),lerp(q[5][2],H.b*0.76,k)); V.push(q[4]>0.02?q[4]:lerp(q[4],-1,w)); G.push(q[6]*(1-w)); }
      const J=(q,k)=>{ let m=0; for(let e=0;e<q;e++) m+=n-e+1; return b0+m+k; }; for(let q=0;q<n;q++) for(let k=0;k<n-q;k++){ I.push(J(q,k),J(q+1,k),J(q,k+1)); if(k<n-q-1) I.push(J(q+1,k),J(q+1,k+1),J(q,k+1)); } } }
  if(!I.length) return; const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setAttribute('pave',new THREE.Float32BufferAttribute(V,1)); g.setAttribute('grow',new THREE.Float32BufferAttribute(G,1)); g.setIndex(I); const m=p.so=new THREE.Mesh(g,terrainMat); m.receiveShadow=true; m.userData.land=1; m.matrixAutoUpdate=false; scene.add(m); }
const _tM=new THREE.Matrix4(), _tQ=new THREE.Quaternion(), _tV=new THREE.Vector3(), _tS=new THREE.Vector3(), _tY=new THREE.Vector3(0,1,0);
// (its list of colours is there from the first: whatever is drawn many times with this stuff has one, and three.js breaks off the frame at one that has none)
function tthFar(){ const x=camera.position.x, z=camera.position.z; let M=TTH.fm; if(!M){ M=TTH.fm=new THREE.InstancedMesh(merge([{g:new THREE.BoxGeometry(1,1,1),c:'#786a59',surf:0}]),vcMat,600); M.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(1800).fill(1),3); M.frustumCulled=false; M.receiveShadow=true; M.count=0; scene.add(M); } if(!M.parent) scene.add(M); TTH.fd=0; TTH.fx=x; TTH.fz=z; let n=0;
  const put=(p,a,y,b,sx,sy,sz)=>{ if(n>=600) return; const q=rotL(p.x,p.z,p.ry,a,b); _tM.compose(_tV.set(q[0],y,q[1]),_tQ.setFromAxisAngle(_tY,p.ry),_tS.set(sx,sy,sz)); M.setMatrixAt(n++,_tM); };
  for(const p of tthNear(x,z,340)){ if(p.g) continue; if(p.one) put(p,0,p.y+0.6,0,0.16,1.3,0.15); else { const a=tthPX(p); tthRail(p,0); put(p,-a,p._r[0]+0.56,0,0.16,1.26,0.15); put(p,a,p._r[1]+0.56,0,0.16,1.26,0.15); const l=2*tthLen(p); put(p,0,tthRail(p,0),0,l,0.095,0.095); } if(p.tr) put(p,p.tr*(tthLen(p)+1.28),p.y+0.36,0.1,2,0.5,0.58); }
  M.count=n; M.visible=n>0; M.instanceMatrix.needsUpdate=true; }
function tthShow(dt){ const x=camera.position.x, z=camera.position.z; if((TTH.sw=(TTH.sw||0)-1)<=0){ TTH.sw=12; const L=[]; for(const p of tthNear(x,z,64)) if(!p.g) L.push([Math.hypot(p.x-x,p.z-z),p]); TTH.mk=L.sort((a,b)=>a[0]-b[0]).map(q=>q[1]); let e=1; for(const p of TTH.by.values()) if(p.g){ if(Math.hypot(p.x-x,p.z-z)>74) tthDrop(p); else if(e){ const c=tthLand(p); if(c&&(c.terrain!==p.et||c.colorKey!==p.ec)){ e=0; tthEarth(p); } } } }
  const L=TTH.mk; if(L&&L.length&&appearOk()){ const p=L.shift(); if(!p.g&&TTH.by.get(p.k)===p){ const t=performance.now(); tthMake(p); mdwRedo(p.x+Math.sin(p.ry)*1.3,p.z+Math.cos(p.ry)*1.3,tthWide(p)+2.4); appearMade(t); } }
  if(TTH.fd||Math.abs(x-TTH.fx)+Math.abs(z-TTH.fz)>26) tthFar(); tthStand(dt); tthCords(dt); }
// no grass grows where they stand (asked through innFoot)
function tthBare(x,z){ for(let i=Math.floor((x-4)/32);i<=Math.floor((x+4)/32);i++) for(let j=Math.floor((z-4)/32);j<=Math.floor((z+4)/32);j++){ const L=TTH.G.get((i+5000)*10007+j+5000); if(L) for(const p of L){ const dx=x-p.x, dz=z-p.z; if(dx*dx+dz*dz>16) continue; const c=Math.cos(p.ry), s=Math.sin(p.ry), u=dx*c-dz*s, v=dx*s+dz*c; if(Math.abs(u)<tthWide(p)+0.2&&v>-0.3&&v<3||p.tr&&Math.abs(v-0.1)<0.5&&Math.abs(u-p.tr*(tthLen(p)+1.28))<1.15) return true; } } return false; }

// ================= a horse on the rope =================
// m.tth: tied {k the post's name, i which place at it, x,z,f where it stands there and how it is turned, go: still walking up to it} or led {l: whose hand holds the rope}.
// The host's word (sent in encMob's 11th field, saved with the horse); a tied or led horse asks nothing of horseMind. TTH.L: those with a rope on them now
TTH.L=[]; const tthList=()=>{ TTH.L=mobs.filter(m=>m.tth&&m.kind==='horse'&&!m.dead); };
const tthMine=()=>TTH.L.find(m=>m.tth&&m.tth.l===MY_ID&&!m.dead&&!m.ridden)||null, tthLdr=u=>u===MY_ID?(player&&player.alive?player:null):avByUid(u);
// which places at a post are free, the nearest to a point first
function tthFreeAt(p,x,z,not){ const L=[]; for(let i=0;i<p.n;i++) if(!TTH.L.some(m=>m!==not&&m.tth&&m.tth.k===p.k&&m.tth.i===i)&&!(TTH.H.get(p.k)||[]).some(o=>o.tth.i===i)) L.push(i); const D=i=>{ const q=tthSpot(p,i); return Math.hypot(q[0]-x,q[1]-z); }; return x===undefined?L:L.sort((a,b)=>D(a)-D(b)); }
// what is done with a horse, by whoever has the say (you alone, the host for all): d 'tie', 'lead', 'free'
function tthDo(d,m,uid,p,i){ const T=m.tth; tthFreeCol(m); m.nav=null; m.navR=null; m.stuck=0; m.goal=null; m.hop=null;
  if(d==='tie'){ const q=tthSpot(p,i); m.ridden=false; m.lv=null; m.moving=false; m.tth={k:p.k,i,x:q[0],z:q[1],f:q[2],go:1,t:0}; }
  else if(d==='lead'){ const a=horseIn(m)&&stallOf(m); if(a){ const P=stallSpot(a.s,a.i); m.x=P.fx; m.z=P.fz; m.face=P.face; if(a.s._bars&&a.s._bars[a.i]) a.s._bars[a.i].off=true; } m.lv=null; m.tth={l:uid,b:T&&T.k?[T.x-Math.sin(T.f)*1.5,T.z-Math.cos(T.f)*1.5]:null}; }
  else { m.tth=null; m.lv=null; m.home={x:m.x,z:m.z}; m.moving=false; }
  tthList(); }
// asked on your page: done here at once, and by the host for all (tthWait: a friend's page believes its own hand for two seconds, then takes the host's word anew, also where that is still
// what it was before: a host who said no would else never be heard)
const tthWait=m=>{ m.tthT=performance.now()+1800; m._te=null; };
function tthAsk(d,m,p,i){ if(net.guest()){ net.req({op:'tth',d,id:m.id,k:p&&p.k,x:p&&r2(p.x),z:p&&r2(p.z),i}); tthWait(m); } tthDo(d,m,MY_ID,p,i); if(d!=='free'||p!==0) sfx('rustle'); }
// tie what you ride and what you lead (or your own horse standing by): they walk to their places by themselves
function tthTie(p){ const r=player.riding&&player.riding.kind==='horse'?player.riding:null, led=tthMine(), L=[]; if(r){ dismount(); L.push(r); } if(led) L.push(led); if(!L.length){ const m=tthLone(p); if(m) L.push(m); }
  for(const m of L){ const F=tthFreeAt(p,m.x,m.z,m); if(!F.length) break; tthAsk('tie',m,p,F[0]); } }
const tthLone=p=>{ let b=null, bd=8; for(const m of mobs){ if(m.kind!=='horse'||m.dead||!m.tamed||m.owner!==MY_ID||m.ridden||m.thf||m.tth||m.rentedTill||horseIn(m)) continue; const d=Math.hypot(m.x-p.x,m.z-p.z); if(d<bd){ bd=d; b=m; } } return b; };
function tthFrom(p,x,z){ const c=Math.cos(p.ry), s=Math.sin(p.ry), dx=x-p.x, dz=z-p.z, u=dx*c-dz*s, v=dx*s+dz*c, L=tthLen(p); return Math.hypot(Math.max(0,Math.abs(u)-L),v); }
const tthAim=p=>p.aim||(p.aim=p.one?{x:p.x,z:p.z,y0:p.y,y1:p.y+1.3,hx:0.13,hz:0.13,ry:p.ry}:{x:p.x,z:p.z,y0:p.y,y1:p.y+1.24,hx:tthLen(p)+0.05,hz:0.14,ry:p.ry});

// ---- what there is to do with it: on foot, and in the saddle ----
// your horse before you: horseActions has put Ride there; what the rope asks for goes beside it, before it where that is what one comes for
function tthActs(acts){ if(player.swimming) return; const led=tthMine(), a=acts.find(q=>q.say==='Ride'&&q.of&&q.of.kind==='horse'&&q.of.owner===MY_ID), m=a&&a.of;
  if(m&&!m.rentedTill){ const T=m.tth, n=horseName(m), put=(say,run,o)=>acts.push(Object.assign({of:m,key:'G',label:say+' '+n,say,ok:true,run},o)), top={key:'E',first:1}, pk=tthPk(m), more=()=>{ if(pk) acts.splice(acts.indexOf(a),1); else a.key='G'; };
    if(T&&T.k){ more(); put('Untie',()=>tthAsk('free',m),top); if(pk) put('Pack',()=>tthOpen(m)); if(!led) put('Lead',()=>tthAsk('lead',m)); }
    else if(T){ if(pk){ more(); put('Pack',()=>tthOpen(m),top); } put('Let go',()=>tthAsk('free',m)); }
    else { if(pk){ more(); put('Pack',()=>tthOpen(m),top); } if(!led) put('Lead',()=>tthAsk('lead',m)); }
    if(pk&&!tthCount(m)) put('Take off',()=>tthOff2(m)); else if(!pk&&(inv.packsaddle||0)>0) put('Put on',()=>tthOn2(m)); }
  tthPosts(acts,3.1); tthOthers(acts); }
// a horse under a pack is taken by its rope, not ridden: your own, or one that a friend has left alone
function tthGrab(m){ if(tthMine()||m.owner!==MY_ID&&!horseOpen(m,MY_ID)) return; if(net.guest()){ net.req({op:'tth',d:'grab',id:m.id}); return; } if(m.owner!==MY_ID) horseTake(m,MY_ID); tthDo('lead',m,MY_ID); }
function tthPosts(acts,r){ const P=tthNear(player.x,player.z,r+2.2).filter(p=>Math.abs(p.y-player.y)<2.2&&tthFrom(p,player.x,player.z)<r); if(!P.length) return; const ride=player.riding&&player.riding.kind==='horse'?player.riding:null, led=tthMine(); if(AIM.near) P.sort((a,b)=>tthFrom(a,player.x,player.z)-tthFrom(b,player.x,player.z)).length=1;
  for(const p of P){ const m=ride||led||tthLone(p); if(!m||m.rentedTill) continue; const F=tthFreeAt(p); tthAim(p); acts.push({of:p,key:ride&&AIM.near?'G':'E',label:F.length?'Tie '+horseName(m):'No place free',say:F.length?'Tie':'Full',ok:F.length>0,run:()=>tthTie(p)}); } }
// in the saddle: a post before you, another horse of yours to take on the rope
function tthRiding(acts){ if(player.riding.kind!=='horse') return acts; tthPosts(acts,4.6); const led=tthMine(); for(const m of mobs){ if(m.kind!=='horse'||m.dead||m.ridden||m.thf||!m.tamed||m.owner!==MY_ID||m.rentedTill||horseIn(m)||Math.hypot(m.x-player.x,m.z-player.z)>5) continue; const n=horseName(m); if(m===led) acts.push({of:m,key:'G',label:'Let go '+n,say:'Let go',ok:true,run:()=>tthAsk('free',m)}); else if(!led) acts.push({of:m,key:'G',label:'Lead '+n,say:'Lead',ok:true,run:()=>tthAsk('lead',m)}); }
  if(!AIM.near) for(const a of acts) if(a.of) a.key='E'; return acts; }

// ---- what it does by itself ----
// every step of a beast, before horseMind: true, and that is all it does
function tthMind(m,dt){ const T=m.tth; if(!T) return m.stl?tthStolen(m,dt):false; if(m.ridden||m.thf||!m.tamed){ tthDo('free',m); return false; } if(m.lv) m.lv.a=0;
  if(T.l) return tthLed(m,T,dt); if(T.go){ tthGo(m,T,dt); return true; }
  tthStill(m,T,dt); return true; }
// on its place: it stands. Afraid (a beast of prey, a fight close by) it pulls back as far as the rope lets it, and calls; somebody comes up to it: it lifts its head
function tthStill(m,T,dt){ T.w=(T.w||0)-dt; if(T.w<=0){ T.w=0.9+Math.random()*0.4; T.fr=0; const n=nearestHuman(T.x,T.z).d; if(n<70) for(const q of mobs){ if(q===m||q.dead||Math.abs(q.x-T.x)>13||Math.abs(q.z-T.z)>13) continue; const F=FAUNA[q.kind]; if(F&&F.hunt&&!q.tamed||q.swing>0&&(q.kind==='soldier'||q.kind==='king')){ T.fr=1; if(!(T.ny>simT)){ T.ny=simT+4+Math.random()*4; sfxAt('whinny',m.x,m.z,0.9); m.hurt=0.12; } break; } }
    const B=m.rig&&m.rig.beast; if(B&&n<5.5&&!T.lk&&B.idle==='Eat'){ B.idle='Idle'; B.t=2.5+Math.random()*2; } T.lk=n<5.5; }
  if(m.hurt>0) m.hurt-=dt; const b0=T.b||0, b=clamp(b0+(T.fr?1:-1)*dt*1.5,0,1); T.b=b; if(!b&&!b0&&T.st){ m.moving=false; return; } const e=smooth(0,1,b)*0.46, s=Math.sin(T.f), c=Math.cos(T.f); m.x=T.x-s*e; m.z=T.z-c*e; m.face=T.f+(T.fr?Math.sin(simT*3+(m.id||0))*0.07*b:0); m.moving=b!==b0; m.speedNow=b!==b0?0.8:0; m.walk+=Math.abs(b-b0)*0.46; T.st=1; }
// up to its place: round the rail's end if it is on the wrong side, in behind its own, then straight forward till its nose is over the rail
function tthGo(m,T,dt){ const p=TTH.by.get(T.k), q=[T.x,T.z]; T.t+=dt; const set=()=>{ m.x=T.x; m.z=T.z; m.face=T.f; m.moving=false; m.stuck=0; m.nav=null; T.go=0; T.W=null; };
  if(!p||T.t>28||!hseen(T.x,T.z,75)){ set(); return; }
  if(!T.W){ const c=Math.cos(p.ry), s=Math.sin(p.ry), dx=m.x-p.x, dz=m.z-p.z, u=dx*c-dz*s, v=dx*s+dz*c, x=tthAt(p,T.i), W=T.W=[], e0=u<0?-1:1, end=e=>tthLen(p)+(p.tr===e?2.35:0)+1.15; let e=e0; if(end(e0)-Math.abs(u)>end(-e0)+Math.abs(u)+0.5) e=-e0; const add=(a,b)=>W.push(rotL(p.x,p.z,p.ry,a,b));
    if(v<0.5){ if(Math.abs(u)<end(e)-0.3) add(e*end(e),Math.min(v,-0.2)); add(e*end(e),TTH.D+1.6); add(x,TTH.D+2.5); } else if(Math.abs(u-x)>0.35||v<TTH.D+0.9){ if(v<TTH.D+1.5) add(u,TTH.D+2.3); add(x,TTH.D+2.5); } }
  if(T.W.length){ const w=T.W[0], d=Math.hypot(w[0]-m.x,w[1]-m.z); if(d<0.5||moveMob(m,w[0],w[1],1.9,dt)||m.stuck>1.4){ T.W.shift(); m.stuck=0; m.nav=null; } return; }
  const dx=q[0]-m.x, dz=q[1]-m.z, d=Math.hypot(dx,dz); if(d<0.03){ const df=Math.atan2(Math.sin(T.f-m.face),Math.cos(T.f-m.face)); if(Math.abs(df)<0.04){ set(); return; } m.face+=clamp(df,-dt*1.8,dt*1.8); m.moving=true; m.speedNow=0.6; return; }
  const st=Math.min(d,dt*1.25*clamp(1.25-Math.abs(Math.atan2(Math.sin((d>0.7?Math.atan2(dx,dz):T.f)-m.face),Math.cos((d>0.7?Math.atan2(dx,dz):T.f)-m.face))),0.06,1)); m.x+=dx/d*st; m.z+=dz/d*st; const to=d>0.7?Math.atan2(dx,dz):T.f, df=Math.atan2(Math.sin(to-m.face),Math.cos(to-m.face)); m.face+=clamp(df,-dt*2.4,dt*2.4); m.walk+=st; m.moving=true; m.speedNow=1.25; }

// ---- behind you ----
// It keeps to the very way you went (T.P: places with how far along they lie, whether you were in the air there), a rope's length back, as fast as you go; so it comes
// round corners and through gates as you did. What you leapt it leaps, if it has learnt to jump that high, else it looks for a way round. You indoors: it waits outside
const tthRope=O=>(O===player?O.riding:O.ride)?3.7:2.9;
function tthWay(T,O,m,dt){ if(!T.P){ T.P=[[m.x,m.z,0,0]]; let x=m.x, z=m.z, s=0; for(const q of [T.b,[O.x,O.z]]) if(q){ s+=Math.hypot(q[0]-x,q[1]-z); T.P.push([q[0],q[1],s,0]); x=q[0]; z=q[1]; } T.j=1; T.v=T.v||0; }
  const P=T.P, e=P[P.length-1], d=Math.hypot(O.x-e[0],O.z-e[1]), g=O.y!==undefined&&O.y-Math.max(groundAt(O.x,O.z),deckAt(O.x,O.z))>0.4&&(O===player?!O.grounded&&!O.swimming:groundAt(O.x,O.z)>-0.6); T.in=O===player&&!!(O.inHouse||O.indoors); if(T.in){ T.v=0; T.s=e[2]; return; }
  T.v=lerp(T.v,dt>0?Math.min(24,Math.hypot(O.x-(T.ox===undefined?O.x:T.ox),O.z-(T.oz===undefined?O.z:T.oz))/dt):0,Math.min(1,dt*6)); T.ox=O.x; T.oz=O.z;
  if(d>18){ T.P=null; return tthWay(T,O,m,dt); } if(d>0.45){ P.push([O.x,O.z,e[2]+d,g?1:0]); if(P.length>120){ P.shift(); T.j=Math.max(1,T.j-1); if(T.no>1) T.no--; } } T.s=e[2]+d; }
// (afloat above a rising bed, or scrambling up a low bank out of the water, as the horse you sit on does)
const tthFloat=(m,g)=>g<2.4&&groundAt(m.x,m.z)<0.3&&horseLv(m,'swim')>0;
// how high what stands between two places is (null: nothing in the way), and from where to where along the way it lies (TTHV)
const TTHV=[0,0];
function tthOver(ax,az,bx,bz){ const l=Math.hypot(bx-ax,bz-az), n=Math.ceil(l/0.35), S=structs.filter(s=>Math.hypot(s.x-(ax+bx)/2,s.z-(az+bz)/2)<l/2+(s.cols?s.big?Math.sqrt(s.big)+2:13:6)); let h=null, q=null, x=0, z=0, g=0;
  const see=L=>{ if(L) for(const w of L) if(!w.off&&!w.animal&&(w.lo===undefined||w.lo<g+1.6)&&(w.hi===undefined||w.hi>g+0.35)&&colHit(w,x,z,0.35)) q=Math.max(q||0,w.hi===undefined?9:w.hi-g); };
  for(let i=1;i<n;i++){ q=null; x=ax+(bx-ax)*i/n; z=az+(bz-az)*i/n; g=groundAt(x,z); const k=(Math.floor(x/WG)+5000)*10007+Math.floor(z/WG)+5000; see(cityColsAt(x,z)); see(builtColsAt(x,z)); see(TTH.g.get(tthCell(x,z))); see(wallGrid.get(k)); see(innGrid.get(k));
    for(const s of S){ if(s.cols){ if(Math.abs((s.y||0)-g)<(s.tall||5)){ if(s.cols.length>24){ const C=structGrid(s).get(k); if(C) see(C.c); } else see(s.cols); } continue; } const r=structCircle(s); if(r&&Math.hypot(x-s.x,z-s.z)<r+0.35) q=Math.max(q||0,STRUCT[s.type]&&STRUCT[s.type].top||9); for(const b of structBoxes(s)||[]) if(Math.abs(x-b.x)<b.hx+0.35&&Math.abs(z-b.z)<b.hz+0.35) q=9; }
    for(const o of objsNear(x,z,2.5)){ const D=OBJ[o.t]; if(D.col&&Math.hypot(o.x-x,o.z-z)<D.col*o.s+0.35) q=Math.max(q||0,D.top?D.top*o.s:9); }
    if(q!==null){ if(h===null) TTHV[0]=l*i/n; TTHV[1]=l*i/n; h=Math.max(h||0,q); } } return h; }
// (the ways it tries when you walk at it: straight back, then aside along what is behind it)
const TTHN=[0,0.9,-0.9,1.6,-1.6];
function tthLed(m,T,dt){ const O=tthLdr(T.l); if(!O){ tthDo('free',m); return false; }
  if(m.hop){ const h=m.hop; h.t+=dt/h.T; const k=Math.min(1,h.t), ox=m.x, oz=m.z; m.x=lerp(h.a[0],h.b[0],k); m.z=lerp(h.a[1],h.b[1],k); m.walk+=Math.hypot(m.x-ox,m.z-oz); m.face=h.f; m.moving=true; m.speedNow=h.v; tthWay(T,O,m,dt); if(k>=1) m.hop=null; return true; }
  tthWay(T,O,m,dt); const P=T.P, D=tthRope(O), d=Math.hypot(O.x-m.x,O.z-m.z); while(T.j<P.length-1&&Math.hypot(P[T.j][0]-m.x,P[T.j][1]-m.z)<1.05+T.v*0.05) T.j++; const q=P[T.j], at=q[2]-Math.hypot(q[0]-m.x,q[1]-m.z), rem=T.s-D-at;
  // the rope slips through your hand where it cannot follow
  if(d>14&&!T.in){ T.f0=(T.f0||0)+dt; if(T.f0>1.6||d>40){ if(net.guest()) tthAsk('free',m,0); else tthDo('free',m); noteTo(m.owner,horseName(m)+' has slipped the rope.','#d8ae57'); return true; } } else T.f0=0;
  // you came back at it, or stand in its way: it gives ground
  const near=(O===player?O.riding:O.ride)?2.8:2.15; if(d<near){ const a=d>0.05?Math.atan2(m.x-O.x,m.z-O.z):m.face+Math.PI, st=Math.min(near-d,dt*Math.max(1.7,T.v*1.25+0.8)), bk=Math.cos(a-m.face)<-0.3, x0=m.x, z0=m.z, y=m.y; let B=null; m.y=undefined; for(const e of TTHN){ m.x=x0+Math.sin(a+e)*st; m.z=z0+Math.cos(a+e)*st; pushOut(m,true); const r=Math.hypot(m.x-O.x,m.z-O.z); if(!B||r>B[2]+0.004) B=[m.x,m.z,r]; if(!e&&r>d+st*0.7) break; } m.x=B[0]; m.z=B[1]; m.y=y; if(!bk&&T.v>1){ const df=Math.atan2(Math.sin(a-m.face),Math.cos(a-m.face)); m.face+=clamp(df,-dt*4,dt*4); } m.walk+=st; m.moving=true; m.speedNow=1.5; T.P=null; return true; }
  if(rem<0.22&&T.v<0.5||rem<=0){ m.moving=false; m.stuck=0; if(T.v<0.3&&d>1.2){ const to=Math.atan2(O.x-m.x,O.z-m.z), df=Math.atan2(Math.sin(to-m.face),Math.cos(to-m.face)); if(Math.abs(df)>0.7||T.tn){ T.tn=Math.abs(df)>0.12; m.face+=clamp(df,-dt*1.3,dt*1.3); m.moving=true; m.speedNow=0.6; m.walk+=dt*0.3; } } return true; }
  // something you leapt lies ahead
  if(q[3]&&!T.no){ let k=T.j; while(k<P.length-1&&P[k][3]) k++; const b=P[k]; if(!b[3]){ const h=tthOver(m.x,m.z,b[0],b[1]); if(h===null){} else if(h<HLEAP[horseLv(m,'jump')]-0.25){
      // up to it at a canter, off the ground as far before it as it comes down behind it, highest just over it
      const l=Math.hypot(b[0]-m.x,b[1]-m.z), v=clamp(T.v,7,13), up=h+0.35, w=TTHV[1]-TTHV[0], u=(TTHV[0]+TTHV[1])/2, S=Math.max(v*2*Math.sqrt(2*up/19),w+2.6), ux=(b[0]-m.x)/l, uz=(b[1]-m.z)/l;
      if(u>S/2+v*dt){ moveMob(m,b[0],b[1],v,dt); return true; } const e=Math.min(l,Math.max(u+S/2,TTHV[1]+1.1)), x=m.x+ux*e, z=m.z+uz*e;
      m.nav=null; m.hop={a:[m.x,m.z],b:[x,z],t:0,T:e/v,u:clamp(u/e,0.2,0.8),v,f:Math.atan2(ux,uz),y0:m.y===undefined?Math.max(groundAt(m.x,m.z),deckAt(m.x,m.z)):m.y,y1:Math.max(groundAt(x,z),deckAt(x,z)),h:up}; T.j=k; return true; } else T.no=k; } }
  if(T.no!==undefined&&T.no!==null){ const b=P[Math.min(T.no,P.length-1)]; if(T.j>=T.no||Math.hypot(b[0]-m.x,b[1]-m.z)<1.4){ T.j=Math.max(T.j,T.no); T.no=null; } else { moveMob(m,b[0],b[1],clamp(T.v+3,4,14),dt); return true; } }
  const v=clamp(T.v+2.3*Math.max(0,rem),Math.min(1.1,0.5+rem),Math.max(5,Math.min(22,T.v*1.5+4))); let k=T.j, x=q[0], z=q[1]; const far=1.1+v*0.12; while(k<P.length-1&&Math.hypot(P[k][0]-m.x,P[k][1]-m.z)<far&&!P[k+1][3]){ k++; x=P[k][0]; z=P[k][1]; }
  if(k===P.length-1&&T.j===k){ x=O.x; z=O.z; } moveMob(m,x,z,v,dt); if(m.stuck>2.5&&T.v<0.5&&!hseen(m.x,m.z,20)){ m.x=q[0]; m.z=q[1]; m.stuck=0; } return true; }
const tthHopY=h=>{ const t=Math.min(1,h.t), k=t<h.u?t/h.u*0.5:0.5+(t-h.u)/(1-h.u)*0.5; return h.y0+(h.y1-h.y0)*t+4*h.h*k*(1-k); };

// ---- the rope itself ----
// One mesh holds them all: the sixteen nearest to the eye, each a tube from its knot under the chin to its knot at the ring, in a hand or at a saddle, hanging as deep as
// its length lets it, and a loose end. How its three strands lie is the shader's work, by how far along the rope a point lies: they keep to it however it moves
const TTHR={N:16,A:16,B:6,S:6,l:1.25,T:[0,0.012,0.03,0.05,0.09,0.17,0.27,0.38,0.5,0.62,0.73,0.83,0.91,0.955,0.982,1],K:[0.004,0.0185,0.0205,0.0125,0.0105,0.0105,0.0105,0.0105,0.0105,0.0105,0.0105,0.0105,0.0105,0.0125,0.0205,0.006],F:[0.004,0.0185,0.0205,0.0125,0.0105,0.0105,0.0105,0.0105,0.0105,0.0105,0.0105,0.0105,0.0105,0.0105,0.0105,0.0105],E:[0.012,0.0105,0.0105,0.0105,0.0112,0.004],
  a:[0,0,0],b:[0,0,0],C:new Float32Array(48),J:new Float32Array(18),L:new Array(16),D:new Float32Array(16),n:0,m:null,mt:null,hd:-1,bk:-1};
// by cutU: from 100 on a rope laid of three strands, from 200 willow woven round stakes (rods 12 mm high, a stake each 55 mm), from 300 the end of a rolled blanket. Each fades
// to its middle tone where its threads grow finer than the picture's points
const TTHG=`float gU=vCut.x, gM=gU>250.0?3.0:gU>150.0?2.0:gU>50.0?1.0:0.0, gW=fwidth(vCut.x), gV=fwidth(vCut.y), gH=0.0, gK=1.0; gU-=gM*100.0;
if(gM>2.5){ float r=length(vec2(gU,vCut.y)), s=fract(r/0.019+atan(vCut.y,gU)/6.2831853); gK=clamp(1.5-gW*70.0,0.0,1.0); diffuseColor.rgb*=mix(0.78,0.34+0.68*smoothstep(0.0,0.3,s)*(1.0-0.3*smoothstep(0.75,1.0,s)),gK); }
else if(gM>1.5){ float q=vCut.y/0.0125, r=floor(q), f=fract(q)*2.0-1.0, a=sqrt(max(0.0,1.0-f*f)), w=cos(3.14159265*(gU/0.055+r)), j=fract(sin(r*12.9898+4.1)*43758.5453), d=abs(fract(gU/0.055+0.5)-0.5)/0.085, st=step(w,-0.2)*step(d,1.0);
  gK=1.0-smoothstep(0.3,0.95,gV/0.0125); float c=(0.34+0.66*a)*(0.5+0.5*smoothstep(-0.75,0.35,w))*(0.84+0.3*j)*(1.0-0.28*step(10.5,mod(r,13.0))); c=mix(c,0.72*sqrt(max(0.0,1.0-d*d)),st); float e=0.72*mix(1.0,0.82+0.36*vnz(vec2(gU*21.0,vCut.y*62.0)),clamp(1.6-gV*70.0,0.0,1.0))*(1.0-0.24*(1.0-smoothstep(0.008,0.02,abs(mod(vCut.y,0.1625)-0.147)))*clamp(1.5-gV*50.0,0.0,1.0)); diffuseColor.rgb*=mix(e,c,gK); gH=(0.0035*a+0.004*smoothstep(-0.6,0.6,w))*gK; }
else if(gM>0.5){ float p=vCut.y*3.0+gU*9.0, s=sqrt(abs(sin(3.14159*p))), y=0.5+0.5*sin(gU*470.0-vCut.y*50.0); gK=clamp(1.35-gW*24.0,0.0,1.0); diffuseColor.rgb*=mix(0.8,0.4+0.62*s+0.12*y*s*clamp(1.4-gW*170.0,0.0,1.0),gK); gH=0.0036*s*gK; }`;
function tthCordMat(){ if(TTHR.mt) return TTHR.mt; const m=TTHR.mt=toonMat({vertexColors:true,opacity:0}); m.extensions={derivatives:true}; m.onBeforeCompile=sh=>{ clayShader(sh); sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+TTHG).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec2 dh=vec2(dFdx(gH),dFdy(gH)); normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2)); }'); }; m.customProgramCacheKey=()=>'tthCord'; return m; }
function tthRopes(){ if(TTHR.m){ if(!TTHR.m.parent) scene.add(TTHR.m); return TTHR.m; } const {N,A,B,S,T}=TTHR, V=(A+B)*(S+1), n=N*V, g=new THREE.BufferGeometry(), F=(k,s,d)=>{ const a=new THREE.BufferAttribute(new Float32Array(n*s),s); if(d) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k,a); return a.array; }, I=[]; TTHR.V=V; TTHR.P=F('position',3,1); TTHR.Q=F('normal',3,1); const C=F('color',3), W=F('cutV',1), U=TTHR.U=F('cutU',1), c=new THREE.Color('#b59a6b'); F('surf',1); TTHR.cs=[]; TTHR.sn=[]; for(let s=0;s<=S;s++){ TTHR.cs.push(Math.cos(s/S*6.283185)); TTHR.sn.push(Math.sin(s/S*6.283185)); }
  for(let r=0;r<N;r++){ for(let i=0;i<A+B;i++) for(let s=0;s<=S;s++){ const k=r*V+i*(S+1)+s, h=0.84+0.26*hash2(r*3+(i>>1),s>>1,871); C[k*3]=c.r*h; C[k*3+1]=c.g*h; C[k*3+2]=c.b*h*0.98; W[k]=s/S; U[k]=100+(i<A?T[i]*1.4:1.4+(i-A)*0.055); }
    for(const [o,m] of [[0,A],[A,B]]) for(let i=0;i<m-1;i++) for(let s=0;s<S;s++){ const a=r*V+(o+i)*(S+1)+s, b=a+1, d=a+S+1, e=d+1; I.push(a,b,d,b,e,d); } }
  g.setIndex(I); TTHR.I=I.length/N; const m=TTHR.m=new THREE.Mesh(g,tthCordMat()); m.frustumCulled=false; m.receiveShadow=true; m.castShadow=true; m.visible=false; scene.add(m); return m; }
// under its chin, where the head collar's ring is
function tthChin(m,o){ const R=m.rig, B=R.beast; if(B&&B.k==='steed'){ if(TTHR.hd<0) TTHR.hd=STEED.G.id('Head'); const b=B.bones[TTHR.hd]; b.updateWorldMatrix(true,false); const e=b.matrixWorld.elements; for(let i=0;i<3;i++) o[i]=e[4+i]*-0.185+e[8+i]*0.08+e[12+i]; } else { const f=R.g.rotation.y, q=R.g.position; o[0]=q.x+Math.sin(f)*1.19; o[1]=q.y+1.475; o[2]=q.z+Math.cos(f)*1.19; } return o; }
// the hand that holds it: a figure's left one; your own before your eyes beside your hip. From the saddle it runs over the horse's rump (true: TTHR.J, six places on it)
const TTHJ=[0.1,1.505,-0.8, 0.088,1.588,-0.7, 0.075,1.632,-0.58, 0.062,1.652,-0.46, 0.05,1.668,-0.36, 0.04,1.70,-0.29];
function tthGrip(O,o){ let H=null; if(O===player){ if(O.riding&&O.riding.kind==='horse') H=O.riding; } else if(O.ride) for(const q of mobs) if(q.id===O.ride) H=q;
  if(H&&H.rig){ const B=H.rig.beast, near=B&&B.k==='steed', J=TTHR.J; let e; if(near){ if(TTHR.bk<0) TTHR.bk=STEED.G.id('Back'); const b=B.bones[TTHR.bk]; b.updateWorldMatrix(true,false); e=b.matrixWorld.elements; } else { H.rig.g.updateWorldMatrix(true,false); e=H.rig.g.matrixWorld.elements; } const w=near?STEED.G.W0.p[TTHR.bk]:null; for(let j=0;j<18;j+=3){ const x=TTHJ[j]-(w?w[0]:0), y=TTHJ[j+1]-(w?w[1]:0), z=TTHJ[j+2]-(w?w[2]:0); for(let i=0;i<3;i++) J[j+i]=e[i]*x+e[4+i]*y+e[8+i]*z+e[12+i]; } o[0]=J[0]; o[1]=J[1]; o[2]=J[2]; return true; }
  if(O===player&&FPK>0.6){ const e=camera.matrixWorld.elements, l=Math.hypot(e[0],e[2])||1, x=e[0]/l, z=e[2]/l; o[0]=camera.position.x-x*0.26+z*0.16; o[1]=O.y+0.98; o[2]=camera.position.z-z*0.26-x*0.16; return false; }
  const h=O.rig&&O.rig.handL; if(h&&h.updateWorldMatrix){ h.updateWorldMatrix(true,false); const e=h.matrixWorld.elements; o[0]=e[12]; o[1]=e[13]; o[2]=e[14]; if(Math.abs(o[0]-O.x)+Math.abs(o[2]-O.z)<2.2) return false; } const f=O.face||0; o[0]=O.x+Math.cos(f)*0.3; o[1]=(O.y||0)+0.95; o[2]=O.z-Math.sin(f)*0.3; return false; }
// how deep a rope of length L hangs between two places h apart along the ground and v in height: its length as a parabola is known exactly, so the depth is halved in on
function tthSag(h,v,L){ if(h<0.03) h=0.03; if(Math.sqrt(h*h+v*v)>=L*0.999) return 0; const f=w=>{ const q=Math.sqrt(h*h+w*w); return 0.5*(w*q+h*h*Math.log((w+q)/h)); }; let a=0, b=L*0.6; for(let i=0;i<13;i++){ const s=(a+b)/2, l=(f(v+4*s)-f(v-4*s))/(8*s); if(l<L) a=s; else b=s; } return (a+b)/2; }
function tthTube(o,n,C,R,hx,hz){ const P=TTHR.P, N=TTHR.Q, S=TTHR.S, cs=TTHR.cs, sn=TTHR.sn; for(let i=0;i<n;i++){ const a=(i?i-1:0)*3, b=(i<n-1?i+1:i)*3; let tx=C[b]-C[a], ty=C[b+1]-C[a+1], tz=C[b+2]-C[a+2]; const l=Math.sqrt(tx*tx+ty*ty+tz*tz)||1; tx/=l; ty/=l; tz/=l; const d=tx*hx+tz*hz; let sx=hx-tx*d, sy=-ty*d, sz=hz-tz*d; const q=Math.sqrt(sx*sx+sy*sy+sz*sz)||1; sx/=q; sy/=q; sz/=q; const ux=ty*sz-tz*sy, uy=tz*sx-tx*sz, uz=tx*sy-ty*sx, r=R[i]; let k=(o+i*(S+1))*3;
    for(let s=0;s<=S;s++,k+=3){ const c=cs[s], v=sn[s], nx=sx*c+ux*v, ny=sy*c+uy*v, nz=sz*c+uz*v; P[k]=C[i*3]+nx*r; P[k+1]=C[i*3+1]+ny*r; P[k+2]=C[i*3+2]+nz*r; N[k]=nx; N[k+1]=ny; N[k+2]=nz; } } }
// one of them laid: a to b, L long, y0 and y1 the ground under its ends
function tthLay(r,a,b,L,y0,y1,rump,sw,f){ const {A,B,T,C,V}=TTHR; let dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2], h=Math.hypot(dx,dz), nx, nz; if(h>0.02){ nx=-dz/h; nz=dx/h; } else { nx=Math.cos(f); nz=-Math.sin(f); } const s=tthSag(h,dy,Math.max(L,Math.sqrt(h*h+dy*dy)*1.012));
  for(let i=0;i<A;i++){ const t=T[i], w=4*t*(1-t), x=a[0]+dx*t+nx*sw*w, z=a[2]+dz*t+nz*sw*w; let y=a[1]+dy*t-s*w; if(y<y0+(y1-y0)*t+0.3) y=Math.max(y,Math.max(groundAt(x,z),deckAt(x,z))+0.022); C[i*3]=x; C[i*3+1]=y; C[i*3+2]=z; }
  tthTube(r*V,A,C,rump?TTHR.F:TTHR.K,nx,nz);
  if(rump) tthTube(r*V+A*(TTHR.S+1),B,TTHR.J,TTHR.R,Math.cos(f),-Math.sin(f)); else { for(let i=0;i<B;i++){ const t=i/(B-1), e=0.05*Math.sin(t*2.6)+sw*t*0.8; C[i*3]=b[0]+nx*e+Math.cos(f)*0.02*t; C[i*3+1]=b[1]-0.3*t+0.012; C[i*3+2]=b[2]+nz*e-Math.sin(f)*0.02*t; } tthTube(r*V+A*(TTHR.S+1),B,C,TTHR.E,nx,nz); } }
TTHR.R=[0.0105,0.0105,0.0105,0.0105,0.0105,0.004];
// each frame: which horses have one, the nearest first, and where each lies now
function tthCords(dt){ const L=TTHR.L, D=TTHR.D, x=camera.position.x, z=camera.position.z; let n=0; for(let s=0;s<2;s++){ const H=s?TTH.HL:TTH.L; for(let i=0;i<H.length;i++){ const m=H[i], t=m.tth; if(!t||t.go||m.dead||m.ridden||!m.rig||!m.rig.g.parent||m.rig.g.visible===false) continue; const a=m.x-x, b=m.z-z, d=a*a+b*b; if(d>2400) continue; let j=n<TTHR.N?n:TTHR.N; if(j===TTHR.N&&d>=D[j-1]) continue; if(j===TTHR.N) j--; else n++; while(j>0&&D[j-1]>d){ D[j]=D[j-1]; L[j]=L[j-1]; j--; } D[j]=d; L[j]=m; } }
  if(!n&&!TTHR.m) return; const M=tthRopes(); let k=0;
  for(let i=0;i<n;i++){ const m=L[i], t=m.tth, a=tthChin(m,TTHR.a), b=TTHR.b, key=t.l||t.k; if(m._rk!==key){ m._ra=m._rk===undefined?1:0; m._rk=key; } if(m._ra<1) m._ra=Math.min(1,m._ra+dt*3.2); let rump=false, len=TTHR.l, y1, f=m.rig.g.rotation.y; const y0=m.rig.g.position.y; let sw=0.012*Math.sin(simT*1.3+(m.id||0)*2.1);
    if(t.k){ const p=TTH.by.get(t.k); if(!p){ if(TTHR.rg===undefined) TTHR.rg=[0,0]; b[0]=t.x+Math.sin(t.f)*(TTH.D-0.07); b[1]=y0+0.92; b[2]=t.z+Math.cos(t.f)*(TTH.D-0.07); y1=y0; } else { tthRing(p,t.i,b); y1=p.y; } }
    else { const O=tthLdr(t.l); if(!O) continue; rump=tthGrip(O,b); len=rump?1.8:1.45; y1=O.y===undefined?y0:O.y; if(m.moving) sw+=0.05*Math.sin((m.walk||0)*2.1); }
    if(m._ra<1){ const e=smooth(0,1,m._ra), q=TTHR.a; b[0]=lerp(q[0],b[0],e); b[1]=lerp(q[1]-0.5,b[1],e); b[2]=lerp(q[2],b[2],e); rump=rump&&e>0.99; }
    if(Math.abs(a[0]-b[0])+Math.abs(a[2]-b[2])>16) continue; tthLay(k++,a,b,len,y0,y1,rump,sw,f); }
  M.visible=k>0; if(!k) return; const g=M.geometry; g.setDrawRange(0,k*TTHR.I); for(const q of ['position','normal']){ const A=g.attributes[q]; A.updateRange.offset=0; A.updateRange.count=k*TTHR.V*3; A.needsUpdate=true; } }

// ================= other people's horses =================
// Whoever rides to town ties up there: two to six in a town, one at an inn, by its place and the day, from dice of their own; at every rail a place stays free. Each page
// shows them for itself (they do not think, nobody is told of them); one that is taken becomes a horse like yours, and the host remembers its place as empty for the day
function tthHerd(P,want,day){ const V=(p,k)=>hash2(Math.round(p.x*4)+day*131,Math.round(p.z*4)-day*57,k), W={tavern:0.3,stable:0.55,inn:0.3,shop:0.95,gate:1.5}, out=new Map(); let left=want;
  for(const p of P.map(p=>[V(p,841)*(W[p.t]||1),p]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])){ if(left<=0) break; if(p.t==='gate'&&V(p,842)<0.6) continue; const n=Math.min(left,1+Math.floor(V(p,843)*(p.one?1:p.n-1)*0.999)), I=[], i0=Math.floor(V(p,844)*p.n); for(let j=0;j<n;j++) I.push({i:(i0+j*(p.n>2?2:1))%p.n,c:(Math.floor(V(p,845)*COATS.length)+j*2+(V(p,846+j)<0.5?1:0))%COATS.length,h:Math.floor(V(p,855+j)*65535)}); out.set(p.k,I); left-=n; }
  return out; }
function tthDay(p,F){ const o=p.c||p.inn; if(!o||p.s) return null; const day=theftDay(), H=o._tthH; if(H&&(H.d===day||tthBy(o.x,o.z,F,p.c?o.R+70:80))) return H; const v=hash2(Math.round(o.x)+day*17,Math.round(o.z),846); if(p.c&&!o._tth) return null; return o._tthH={d:day,M:tthHerd(p.c?o._tth.L:[p],p.c?({village:2,town:3,city:4}[o.kind]||3)+Math.floor(v*2.99*(o.kind==='village'?0.5:1)):1,day)}; }
function tthStock(){ const F=tthFolk(), W=new Map(), x=camera.position.x, z=camera.position.z; for(const p of tthNear(x,z,105)){ const H=tthDay(p,F); if(H) for(const e of H.M.get(p.k)||[]) if(!(TTH.gone[p.k+'.'+e.i]>=H.d)&&!TTH.L.some(m=>m.tth.k===p.k&&m.tth.i===e.i)) W.set(p.k+'.'+e.i,[p,e]); }
  for(const h of TTH.HL.slice()) if(!W.has(h.key)||h.p!==TTH.by.get(h.p.k)) tthUnshow(h); else W.delete(h.key);
  for(const [key,[p,e]] of W){ const q=tthSpot(p,e.i), h={kind:'horse',key,p,x:q[0],z:q[1],y:Math.max(groundAt(q[0],q[1]),deckAt(q[0],q[1])),face:q[2],faceS:q[2],coat:COATS[e.c],v:0,hn:e.h,id:-1-Math.floor(hash2(Math.round(q[0]*9),Math.round(q[1]*9),847)*1e6),roll:hash2(Math.round(q[0]*9),Math.round(q[1]*9),848),swing:0,hurt:0,walk:0,moving:false,stuck:0,r:0.75,tack:1,strange:1,rig:null,tth:{k:p.k,i:e.i,x:q[0],z:q[1],f:q[2]}}; tthHoldHorse(h,h.tth,h.y); TTH.HL.push(h); if(!TTH.H.has(p.k)) TTH.H.set(p.k,[]); TTH.H.get(p.k).push(h); } }
function tthUnrig(h){ const R=h.rig; if(!R) return; if(R.beast) beastDrop(R); scene.remove(R.g); h.rig=null; }
function tthUnshow(h){ tthUnrig(h); tthFreeCol(h); const i=TTH.HL.indexOf(h); if(i>=0) TTH.HL.splice(i,1); const L=TTH.H.get(h.p.k); if(L){ const j=L.indexOf(h); if(j>=0) L.splice(j,1); if(!L.length) TTH.H.delete(h.p.k); } }
function tthGone(k){ for(const h of (TTH.H.get(k)||[]).slice()) tthUnshow(h); TTH.H.delete(k); }
// each frame: one more is made if there is one to make; those farther off are drawn at a quarter of the rate, in turn
function tthStand(dt){ const L=TTH.HL, x=camera.position.x, z=camera.position.z, fr=TTH.fr=(TTH.fr|0)+1; let mk=true; for(let i=0;i<L.length;i++){ const h=L[i], d=Math.hypot(h.x-x,h.z-z); if(!h.rig){ if(mk&&d<92&&appearOk()){ mk=false; const t=performance.now(); h.rig=makeAnimal('horse',h.coat,h.v); if(h.rig.saddle) h.rig.saddle.visible=true; h.rig.g.position.set(h.x,h.y,h.z); h.rig.g.rotation.y=h.face; appearMade(t); } continue; } if(d>104){ tthUnrig(h); continue; }
    h.acc=(h.acc||0)+dt; if(d>26&&((fr+i)&3)||d>12&&((fr+i)&1)) continue; const e=h.acc, R=h.rig; h.acc=0; tthStill(h,h.tth,e); R.g.position.set(h.x,h.y,h.z); R.g.rotation.y=h.face; R.mov=h.moving; if(!beastStep(R,h,e)) animAnimal(R,h,e); } }
// whose law a place is under: its town's, or its inn's realm
function tthRealm(p){ const c=p.c||null, f=c?c.t&&c.t.fac:ownerAt(p.x,p.z), F=f&&facById[f]; return F&&!F.fallen&&!F.outlaw&&!rulesFac(F.id)&&!allied(player.fac,F.id)?F:null; }
function tthOthers(acts){ let L=TTH.HL.filter(h=>h.rig&&Math.abs(h.y-player.y)<2&&Math.hypot(h.x-player.x,h.z-player.z)<3.4); if(!L.length) return; if(AIM.near) L=[L.reduce((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)<=Math.hypot(b.x-player.x,b.z-player.z)?a:b)];
  const own=stablesOf(MY_ID).length, room=own?horseRoom(MY_ID):horsesOf(MY_ID).filter(m=>m.tth).length<3, led=!!tthMine(); for(const h of L) acts.push({of:h,key:'E',label:room?'Take this horse · it is not yours':'No stall free',say:room?'Take':'No stall free',bad:true,ok:room&&!led,run:()=>tthSteal(h)}); }
// untied and led away by you: seen, it is a theft like any other; unseen it is yours, but its town knows it for a day
function tthSteal(h){ const p=h.p, F=tthRealm(p), T=h.tth, d={op:'tth',d:'steal',k:T.k,i:T.i,x:r2(h.x),z:r2(h.z),f:r2(h.face),c:COATS.indexOf(h.coat),h:h.hn,fc:F?F.id:0,tn:p.c?tthCid(p.c):0}; tthUnshow(h); TTH.gone[T.k+'.'+T.i]=p.c||p.inn?(p.c||p.inn)._tthH.d:theftDay(); if(net.guest()) net.req(d); else tthTaken(d,MY_ID);
  { const R=player.rig; if(R&&R.model){ R.shotClip='PickUp_Table'; player.swing=1; setTimeout(()=>{ R.shotClip=null; },420); } } sfx('rustle'); tally('steal'); if(!F) return; HEAT.worth+=30; HEAT.tth=1; addXp('intrigue',1); const W=watchers().filter(m=>m.fac===F.id); if(W.length) crime23(F,p.c||null,W); else { renown(3); feed(null,0,'Unseen',EYE23.shut); } }
// (the host's part: the horse is made, on your rope)
function tthTaken(d,uid){ const k=String(d.k||''), i=d.i|0; if(uid!==MY_ID&&TTH.gone[k+'.'+i]===theftDay()) return; TTH.gone[k+'.'+i]=theftDay(); for(const h of (TTH.H.get(k)||[]).slice()) if(h.tth.i===i) tthUnshow(h);
  const m=spawnAnimal('horse',+d.x,+d.z,{coat:COATS[d.c]||COATS[0],v:0,hn:d.h|0,tamed:true,owner:uid}); m.face=m.faceS=+d.f||0; m.hr=null; m.tht={f:facById[d.fc]?d.fc:0,c:d.tn||0,t:Math.round(time*1e3)/1e3}; if(TTH.L.some(q=>q.tth&&q.tth.l===uid)) m.home={x:m.x,z:m.z}; else tthDo('lead',m,uid); horseNew(m,uid); TTH.sent=''; tthList(); }
// in the saddle of a taken horse, or leading it, through the town it is from: whoever sees you there knows it (not in the first minute: nobody has missed it yet)
function tthLaw(){ if(!player||!player.alive) return; for(const m of [player.riding,tthMine()]){ const T=m&&m.tht; if(!T||!T.f||T.s) continue; const a=time-T.t, F=facById[T.f]; if(a>1){ if(!net.guest()) m.tht=null; continue; } if(a<0.04||!F||F.fallen||rulesFac(F.id)) continue; const c=cityOf(player.x,player.z,4); if(!c||tthCid(c)!==T.c) continue; const W=watchers().filter(q=>q.fac===F.id&&Math.hypot(q.x-player.x,q.z-player.z)<12); if(W.length){ T.s=1; HEAT.worth+=30; HEAT.tth=1; crime23(F,c,W); } } }
// caught, or given back of your own will: it goes back to where it stood
function tthBack(){ if(!HEAT.tth) return; HEAT.tth=0; for(const m of mobs) if(m.kind==='horse'&&!m.dead&&m.tht&&m.owner===MY_ID&&Math.hypot(m.x-player.x,m.z-player.z)<60){ if(player.riding===m) dismount(); if(net.guest()) net.req({op:'tth',d:'back',id:m.id}); else tthReturn(m); } }
function tthReturn(m){ horseGone(m); m.dead=true; tthFreeCol(m); if(m.rig.beast) beastDrop(m.rig); scene.remove(m.rig.g); tthList(); }

// ================= yours, taken by night =================
// Once a night, for each horse that is tied where anybody may come: one in twelve, at an inn's yard one in twenty-four, never in a stable's yard, nor on its owner's own land while a guard
// stands there. With its owner near, a thief comes for it (thiefSend). Else he has it already: they rest some way off, his way there is on the ground, and he leads it on as
// soon as somebody comes near (thiefMind). m.stl: {a where it was tied, b where they are, d the day, t he}
function tthNight(){ const n=Math.floor(time-0.8333); if(TTH.nt===undefined||TTH.nt>n) TTH.nt=n; if(TTH.nt===n) return; TTH.nt=n; if(HTHIEF.every>1e11) return; for(const m of TTH.L.slice()){ const T=m.tth, k=T.k; if(!k||T.go||!m.owner||m.rentedTill||k[0]==='y') continue; const o=ownerAt(T.x,T.z), f=o&&facById[o]; if(f&&f.ruler===m.owner&&mobs.some(q=>q.kind==='soldier'&&!q.dead&&q.fac===o&&Math.hypot(q.x-T.x,q.z-T.z)<45)) continue; if(Math.random()<(k[0]==='i'?1/24:1/12)) tthRob(m); } }
function tthRob(m){ const O=ownerAtHand(m), T=m.tth; if(!T) return false; if(O&&Math.hypot(O.x-m.x,O.z-m.z)<90) return !!thiefSend(m); if(hseen(m.x,m.z,45)) return false; let b=null; for(let k=0;k<60&&!b;k++){ const a=Math.random()*6.283, d=230+Math.random()*60, x=m.x+Math.sin(a)*d, z=m.z+Math.cos(a)*d; if(hopen(x,z)&&!cityOf(x,z,40)&&!hseen(x,z,120)) b=[Math.round(x),Math.round(z)]; } if(!b) return false;
  const a=[r2(T.x),r2(T.z)], c=cityOf(T.x,T.z,30), n=T.k[0]==='i'&&INNS.find(q=>tthInn(q).k===T.k); tthDo('free',m); m.x=b[0]; m.z=b[1]; m.home={x:b[0],z:b[1]}; m.stl={a,b,d:theftDay()}; noteTo(m.owner,horseName(m)+' was stolen'+(c?' in '+cityName(c):n&&n.name?' at '+n.name:'')+'.','#d0614f',true); return true; }
function tthStolen(m,dt){ const S=m.stl; if(S.t){ if(!m.thf&&!m.hth) m.stl=null; return false; } m.moving=false; const h=nearestHuman(m.x,m.z).d; if(theftDay()>S.d+1&&h>120){ horseLost(m); return true; } if(h<105){ outlawFac(); const t=spawnUnit('soldier',OUT,m.x+1.6,m.z,'camp',{traffic:true}); t.name='Horse thief'; t.hm=m.id; t.hT=0; t.hh=0; t.ho=[m.x,m.z]; m.hth=m.thf=t.id; S.t=t.id; } return true; }
// the prints of his horse from the post to where they went, laid as you follow them
function tthTrail(){ for(const m of mobs){ const S=m.kind==='horse'&&!m.dead&&m.owner===MY_ID&&m.stl; if(!S) continue; const dx=S.b[0]-S.a[0], dz=S.b[1]-S.a[1], l=Math.hypot(dx,dz), u=dx/l, v=dz/l, q=(player.x-S.a[0])*u+(player.z-S.a[1])*v, h=(m.id|0)*1.7, at=s=>{ const w=Math.min(1,s/14,(l-s)/14)*(5*Math.sin(s/31+h)+2.2*Math.sin(s/12+h*2)); return [S.a[0]+u*s-v*w,S.a[1]+v*s+u*w]; }; const now=performance.now(), N=S.n||(S.n=new Map()); let c=0;
    for(let j=Math.max(1,Math.floor((q-20)/0.85));j<Math.min(l/0.85,(q+20)/0.85)&&c<7;j++){ if(now-(N.get(j)||-1e9)<19000) continue; const p=at(j*0.85); if(Math.hypot(p[0]-camera.position.x,p[1]-camera.position.z)>22) continue; const n=at(j*0.85+0.5), y=Math.atan2(n[0]-p[0],n[1]-p[1]), e=j&1?1:-1, k=TRKIND.horse; N.set(j,now); c++; trackPut(k?k[0]:1,p[0]+Math.cos(y)*0.15*e,p[1]-Math.sin(y)*0.15*e,y,k?k[1]:0.14,e); } } }

// ================= the pack horse =================
// m.tpk {g: what is in its panniers}: sixty pieces. The saddle is bought where horses are kept and put on whichever of yours stands there; one with it on is led, not ridden.
// What it carries goes with it: to a thief, to its death, and back with it
const TTHP={room:60,cost:25};
const tthPk=m=>m.tpk||null, tthCount=m=>{ let n=0; if(m.tpk) for(const k in m.tpk.g) n+=m.tpk.g[k]; return n; }, tthFull=m=>{ const n=tthCount(m); return n<1?0:n<=20?1:n<=44?2:3; };
const tthClean=g=>{ const o={}; let n=0; if(g&&typeof g==='object') for(const k in g) if(RES_NAME[k]){ const v=Math.min(TTHP.room-n,Math.floor(+g[k]||0)); if(v>0){ o[k]=v; n+=v; } } return o; };
function tthOpen(m){ openCounter({kind:'pack',m}); }
function tthCards(stn){ const m=stn.m, out=[]; if(!m||m.dead||!m.tpk||m.owner!==MY_ID||!player.alive||Math.hypot(m.x-player.x,m.z-player.z)>7){ if(!stn.gone){ stn.gone=1; setTimeout(()=>{ if(SHOPR.stn===stn) hideOverlay('shop'); },0); } return out; } const n=tthCount(m), room=TTHP.room-n, add=(id,k,v,b,ok,run)=>out.push({k:id+k,label:b+' '+RES_NAME[k]+' · '+v,ok,run,c:{id:id+k,ic:resIc(k),n:RES_NAME[k],v,b,st:ok?'can':'off',a:{'data-shop':id+k}}});
  out.push({h:'In the pack · '+n+' / '+TTHP.room}); for(const k in m.tpk.g) add('out-',k,m.tpk.g[k],'Take',true,()=>tthMove(m,k,-1)); const L=stashable(); if(L.length) out.push({h:'You carry'}); for(const k of L) add('in-',k,Math.floor(inv[k]),'Put in',room>0,()=>tthMove(m,k,1)); return out; }
// a click moves all there is, or all there is room for (a friend's page asks the host, who sends back what found no room)
function tthMove(m,k,s){ const g=m.tpk.g; if(s>0){ const n=Math.min(Math.floor(inv[k]||0),TTHP.room-tthCount(m)); if(n<1) return; inv[k]-=n; g[k]=(g[k]||0)+n; if(net.guest()) net.req({op:'tth',d:'put',id:m.id,k,n}); } else { const n=g[k]||0; if(n<1) return; delete g[k]; if(net.guest()) net.req({op:'tth',d:'take',id:m.id,k,n}); else give(k,n); } if(net.guest()) tthWait(m); renderRes(); sfx('rustle'); }
// the saddle: bought, put on, taken off
const tthNoPack=r=>{ let b=null, bd=r; for(const m of mobs){ if(m.kind!=='horse'||m.dead||!m.tamed||m.owner!==MY_ID||m.tpk||m.ridden||m.thf||m.stl||m.rentedTill) continue; const d=Math.hypot(m.x-player.x,m.z-player.z); if(d<bd){ bd=d; b=m; } } return b; };
function tthBuy(m){ if((inv.coins||0)<TTHP.cost||(inv.packsaddle||0)>0) return; inv.coins-=TTHP.cost; renderRes(); sfx('coin'); inv.packsaddle=1; const q=m&&!m.tpk&&!m.ridden?m:tthNoPack(16); if(q) tthOn2(q); }
function tthOn2(m){ if(!(inv.packsaddle>0)||m.tpk) return; inv.packsaddle=0; m.tpk={g:{}}; if(net.guest()){ tthWait(m); net.req({op:'tth',d:'on',id:m.id}); } sfx('rustle'); }
function tthOff2(m){ if(!m.tpk||tthCount(m)) return; inv.packsaddle=1; m.tpk=null; if(net.guest()){ tthWait(m); net.req({op:'tth',d:'off',id:m.id}); } sfx('rustle'); }
const tthCard=st=>({id:'packsaddle',ic:TTHI2(),n:'Pack saddle',v:TTHP.room,s:'pieces',c:{coins:TTHP.cost},b:'Buy',st});
const tthState=()=>(inv.packsaddle||0)>0?'own':(inv.coins||0)>=TTHP.cost?'can':'dear';
const TTHI2=()=>IC('<path d="M3 11h6.500l-.8 8.500H4zM14.500 11H21l-1 8.500h-4.700z" fill="#9a713f"/><path d="M3.400 13.700h5.900M3.700 16.500h5.400M14.800 13.700h5.900M15 16.500h5.300M5 11v8.500M7.300 11v8.500M16.600 11v8.500M19 11v8.500" stroke="#5a3c1e" stroke-width=".8"/><path d="M8 11l6-7.500M16 11l-6-7.500" stroke="#c9a26a" stroke-width="1.700" stroke-linecap="round"/><path d="M4 11c1-3 4-4 8-4s7 1 8 4" fill="none" stroke="#e0c58d" stroke-width="1.100"/>');
function tthSale(add){ const st=tthState(); add('packsaddle',tthCard(st),'Pack saddle · '+TTHP.cost+' 🪙',()=>tthBuy()); }

// ---- its shapes: straps cut from its hide as its armour is (kind 5), a wooden frame with two woven panniers, and what looks out of them ----
function* tthStraps(S,hide,shell){ const A='#4b3020', B='#6d4a2e', side=(p,n)=>n[0]*(p[0]<0?-1:1), al=p=>-(p[1]-1.735)*0.859+(p[2]-1.13)*0.512, pp=p=>(p[1]-1.735)*0.512+(p[2]-1.13)*0.859, hd=p=>Math.min(p[2]-0.90,pp(p)+0.24), W=(f,o)=>Object.assign({f,s:0,ts:0,c:A,tc:B,d:[0.012,0.012]},o);
  yield* bardPiece(S,shell,W([p=>p[2]+0.455,p=>0.255-p[2],p=>p[1]-1.13],{d:[0.026,0.026],tr:0.03,up:0.004,c:'#7d6a52',tc:'#6b2c24'}));
  for(const z of [0.085,-0.235]) yield* bardPiece(S,shell,W([p=>p[2]-z+0.027,p=>z+0.027-p[2],p=>1.16-p[1]],{d:[0.012,0.012]}));
  yield* bardPiece(S,hide,W([p=>p[1]-1.165-(p[2]-0.3)*0.05,p=>1.215+(p[2]-0.3)*0.05-p[1],p=>p[2]-0.235,p=>0.95-p[2]],{d:[0.013,0.013],tr:0.007,up:0.001}));
  yield* bardPiece(S,hide,W([p=>p[1]-1.10,p=>1.155-p[1],p=>-0.435-p[2],(p,n)=>(side(p,n)+(p[2]<-0.68?0.9:0.1))*0.2],{d:[0.014,0.014],tr:0.007,up:0.001}));
  yield* bardPiece(S,hide,W([p=>p[2]+0.625,p=>-0.585-p[2],p=>p[1]-1.14],{d:[0.013,0.013]})); yield* bardPiece(S,hide,W([p=>0.019-Math.abs(p[0]),p=>p[1]-1.25,p=>-0.43-p[2],p=>p[2]+0.72],{d:[0.014,0.014]}));
  yield* bardPiece(S,hide,W([p=>al(p)-0.226,p=>0.258-al(p),hd],{d:[0.009,0.009]})); yield* bardPiece(S,hide,W([p=>al(p)-0.034,p=>0.060-al(p),hd],{d:[0.009,0.009]}));
  yield* bardPiece(S,hide,W([p=>pp(p)+0.084,p=>-0.056-pp(p),p=>al(p)-0.045,p=>0.250-al(p),(p,n)=>(side(p,n)-0.2)*0.2,p=>p[2]-0.9],{d:[0.009,0.009]})); }
// a basket of willow: its wall is smooth, how its rods cross is the shader's work (tthCordMat, by how far along the wall and how high up a point lies)
const TTHW={n:24,a:0.138,b:0.305,h:0.47,U:28*0.055};
const tthOvalAt=(()=>{ let L=null; return (t,a,b)=>{ if(!L){ const Q=[], at=q=>{ const c=Math.cos(q), s=Math.sin(q); return [Math.sign(c)*Math.pow(Math.abs(c),0.5)*TTHW.a,Math.sign(s)*Math.pow(Math.abs(s),0.5)*TTHW.b]; }; let l=0, o=at(0); Q.push([0,0]); for(let i=1;i<=720;i++){ const p=at(i/720*6.283185); l+=Math.hypot(p[0]-o[0],p[1]-o[1]); Q.push([l,i/720*6.283185]); o=p; } L=[]; let j=0; for(let i=0;i<=520;i++){ const w=l*i/520; while(j<719&&Q[j+1][0]<w) j++; const e=Q[j+1][0]-Q[j][0]||1; L.push(at(Q[j][1]+(Q[j+1][1]-Q[j][1])*clamp((w-Q[j][0])/e,0,1))); } } const p=L[Math.round((t-Math.floor(t))*520)%520]; return [p[0]*a,p[1]*b]; }; })();
// what the pack is made of beside its wood: ropes, willow, rolled cloth. cutU says which: from 100 on laid of strands, from 200 woven, from 300 the end of a roll
function tthGear(){ const P=[], N=[], C=[], U=[], V=[], I=[], K=new THREE.Color(), Y0=TTHB[1], Z0=TTHB[2];
  const col=(h,k)=>{ K.set(h); return [K.r*(k||1),K.g*(k||1),K.b*(k||1)]; }, put=(p,n,c,u,v)=>{ const l=Math.hypot(n[0],n[1],n[2])||1; P.push(p[0],p[1],p[2]); N.push(n[0]/l,n[1]/l,n[2]/l); C.push(c[0],c[1],c[2]); U.push(u); V.push(v); return P.length/3-1; };
  // a rope along points: its strands e times as steep
  const tube=(Q,r,s,c,e,loop)=>{ const m=Q.length, G=[], t=new THREE.Vector3(), x=new THREE.Vector3(), y=new THREE.Vector3(); let l=0; for(let i=0;i<(loop?m+1:m);i++){ const q=Q[i%m], a=Q[loop?(i+m-1)%m:Math.max(0,i-1)], b=Q[loop?(i+1)%m:Math.min(m-1,i+1)]; t.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(); if(!i) x.set(0,1,0).cross(t).negate(); if(x.lengthSq()<0.01) x.set(1,0,0); x.addScaledVector(t,-x.dot(t)).normalize(); y.crossVectors(x,t); if(i){ const p=Q[(i-1)%m]; l+=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]); } const L=[]; for(let j=0;j<=s;j++){ const f=j/s*6.283185, k=Math.cos(f), w=Math.sin(f), n=[x.x*k+y.x*w,x.y*k+y.y*w,x.z*k+y.z*w]; L.push(put([q[0]+n[0]*r,q[1]+n[1]*r,q[2]+n[2]*r],n,c,100+l*e,j/s)); } G.push(L); }
    for(let i=0;i<G.length-1;i++) for(let j=0;j<s;j++){ const a=G[i][j], b=G[i][j+1], c=G[i+1][j], d=G[i+1][j+1]; I.push(a,c,b,b,c,d); } };
  const wicker=(X,c0)=>{ const {n,a,b,h,U:W}=TTHW, k=y=>0.84+0.16*Math.pow(y/h,0.8), wall=(s,Y,f,out)=>{ const G=Y.map(y=>{ const L=[]; for(let i=0;i<=n;i++){ const p=tthOvalAt(i/n,k(y)*s,k(y)*(1-(1-s)*0.45)), q=out?1:-1; L.push(put([X+p[0],Y0+y,Z0+p[1]],[q*Math.pow(p[0]/a,3)/a,out?-0.6:0.5,q*Math.pow(p[1]/b,3)/b],col(c0,f(y)),200+i/n*W,y)); } return L; }); for(let j=0;j<Y.length-1;j++) for(let i=0;i<n;i++){ const p=G[j][i], q=G[j][i+1], u=G[j+1][i], v=G[j+1][i+1]; if(out) I.push(p,u,q,q,u,v); else I.push(p,q,u,q,v,u); } return G; };
    wall(1,[0,0.15,0.31,h],y=>0.7+0.3*smooth(0,0.2,y),true); const G=wall(0.9,[0.035,0.24,h],y=>0.28+0.42*smooth(0.1,h,y),false), m=put([X,Y0+0.035,Z0],[0,1,0],col(c0,0.24),0,0); for(let i=0;i<n;i++) I.push(m,G[0][i+1],G[0][i]);
    tube(Array.from({length:26},(_,i)=>{ const p=tthOvalAt(i/26,0.985,0.99); return [X+p[0],Y0+h+0.004,Z0+p[1]]; }),0.0165,5,col(c0,0.92),2,true); tube(Array.from({length:20},(_,i)=>{ const p=tthOvalAt(i/20,0.845,0.843); return [X+p[0],Y0+0.008,Z0+p[1]]; }),0.0125,4,col(c0,0.66),2,true); };
  // a blanket rolled up: the edge of its last turn runs along it, two stripes near each end, drawn in where it is lashed
  const roll=(y,z,r0,L)=>{ const n=16, f0=-0.5, A='#9b8d73', B='#7b3a2c', H=[[-1,A],[-0.85,A],[-0.85,B],[-0.79,B],[-0.79,A],[-0.75,A],[-0.75,B],[-0.72,B],[-0.72,A],[-0.57,A],[-0.5,A],[-0.43,A],[0,A]]; for(const q of H.slice(0,-1).reverse()) H.push([-q[0],q[1]]);
    const rad=(f,u)=>r0*(0.92+0.08*f/6.283185)*(1-0.11*Math.exp(-Math.pow((Math.abs(u)-0.5)*13,2)))*(1+0.025*Math.sin(f*3+u*7)*(1-Math.abs(u))), at=(i,u,o)=>{ const f=i/n*6.283185, a=f0+f, r=rad(f,u)+(o||0); return [Math.cos(a)*r*1.06,y+Math.sin(a)*r*0.95,z+u*L+0.012*Math.sin(f*2)*(Math.abs(u)>0.6?1:0),a]; };
    const G=H.map(([u,c],j)=>{ const R=[]; for(let i=0;i<=n;i++){ const p=at(i,u), pin=Math.abs(Math.abs(u)-0.57)<0.01?-0.35*Math.sign(u)*Math.sign(Math.abs(u)-0.5):Math.abs(Math.abs(u)-0.43)<0.01?0.35*Math.sign(u):0; R.push(put(p,[Math.cos(p[3]),Math.sin(p[3]),pin],col(c,(0.93+0.12*hash2(i,j,861))*(Math.abs(Math.abs(u)-0.5)<0.01?0.72:1)),0,0)); } return R; });
    for(let j=0;j<H.length-1;j++) if(H[j+1][0]-H[j][0]>1e-4) for(let i=0;i<n;i++){ const a=G[j][i], b=G[j][i+1], c=G[j+1][i], d=G[j+1][i+1]; I.push(a,b,c,b,d,c); }
    for(const e of [-1,1]){ const m=put([0,y,z+e*L],[0,0,e],col(A,0.95),300,0), R=[]; for(let i=0;i<=n;i++){ const p=at(i,e); R.push(put(p,[0,0,e],col(A,0.95),300+p[0]*e,p[1]-y)); } for(let i=0;i<n;i++) if(e>0) I.push(m,R[i],R[i+1]); else I.push(m,R[i+1],R[i]); }
    for(const u of [-0.5,0.5]) tube(Array.from({length:15},(_,i)=>at(i/15*n,u,0.007)),0.0085,4,col('#b59a6b'),1,true); };
  return {P,N,C,U,V,I,col,put,tube,wicker,roll}; }
const TTHB=[0.47,0.935,-0.1];
const tthPackG=l=>yg('tthpack'+l,()=>{ const X=tthGear(), rope=X.col('#b59a6b'), top=TTHB[1]+TTHW.h;
  // the frame: two crosses of ash let into two boards that lie along its back
  const W=mergeIdx([{g:yWood('tthpkframe',S=>{ let i=1; for(const e of [-1,1]) S.stick([e*0.158,1.560,-0.40],[e*0.158,1.552,0.20],0.022,0.105,i++); for(const z of [-0.29,0.09]) for(const e of [-1,1]) S.stick([e*0.205,1.475,z+e*0.013],[-e*0.085,1.815,z+e*0.013],0.05,0.026,i++); }),m:MX(0,0,0,1,1,1),c:'#8a6c49',surf:2}]);
  for(const e of [-1,1]) X.wicker(e*TTHB[0],'#8f7450');
  // what holds the panniers: a cord from each fork to the rim, and one that goes down outside and under
  for(const z of [-0.29,0.09]) for(const e of [-1,1]){ X.tube([[e*0.055,1.79,z],[e*0.10,1.77,z],[e*0.20,1.665,z],[e*0.33,1.515,z*1.02],[e*0.44,top+0.045,z*1.05],[e*0.50,top+0.022,z*1.05],[e*0.60,top+0.014,z*1.05],[e*0.622,top-0.035,z*1.05],[e*0.612,TTHB[1]+0.24,z*1.05],[e*0.594,TTHB[1]+0.02,z*1.05],[e*0.56,TTHB[1]-0.012,z*1.05],[e*0.36,TTHB[1]-0.012,z*1.05]],0.0095,5,rope,1); }
  if(l>1) X.roll(1.70+(l>2?0.125:0.1),-0.1,l>2?0.135:0.105,0.375);
  const nw=W.attributes.position.count, n=nw+X.P.length/3, f=(k,s,w)=>{ const a=new Float32Array(n*s); w(a); g.setAttribute(k,new THREE.BufferAttribute(a,s)); }, g=new THREE.BufferGeometry(), nb=W.attributes.normal.data.array, cb=W.attributes.color.data.array;
  f('position',3,a=>{ a.set(W.attributes.position.array); a.set(X.P,nw*3); }); f('normal',3,a=>{ for(let i=0;i<nw;i++) for(let k=0;k<3;k++) a[i*3+k]=nb[i*4+k]/127; a.set(X.N,nw*3); }); f('color',3,a=>{ for(let i=0;i<nw;i++) for(let k=0;k<3;k++) a[i*3+k]=cb[i*4+k]/255; a.set(X.C,nw*3); });
  f('surf',1,a=>a.set(W.attributes.surf.array)); f('cutU',1,a=>{ for(let i=0;i<nw;i++) a[i]=cb[i*4+3]/255; a.set(X.U,nw); }); f('cutV',1,a=>{ for(let i=0;i<nw;i++) a[i]=nb[i*4+3]/127; a.set(X.V,nw); });
  const I=Array.from(W.index.array); for(const i of X.I) I.push(i+nw); g.setIndex(I); g.computeBoundingSphere(); return g; });
// the sacks in them: the game's own, by how full it is
const tthSacks=l=>yg('tthsacks'+l,()=>{ const L=[], V=(i,j)=>hash2(i+l*11,j,863)-0.5; let k=0; for(const e of [-1,1]) for(const z of l<2?[e*0.04]:[-0.135,0.135]){ const s=l<2?[0.47,0.64,1.15]:[0.47,0.85+0.1*V(k,1),0.69]; L.push(['sack',e*TTHB[0],TTHB[1]+0.045,TTHB[2]+z+0.01*V(k,3),(V(k,4)>0?0:Math.PI)+0.08*V(k,5),s,0]); k++; } return wgFurn(L); });
function tthPackOff(R){ if(R.pk){ if(R.pk.parent) R.pk.parent.remove(R.pk); R.pk=null; } R.pkl=0; R.pkb=null; }
// asked of each horse that is drawn: its pack hangs on the bone its back is on, near and far
function tthDress(R,m){ const l=m.tpk&&R.steed?1+tthFull(m):0; if(!l){ if(R.pk) tthPackOff(R); return; } const B=R.beast&&R.beast.k==='steed'?R.beast:null; if(R.pk&&R.pkl===l&&R.pkb===B&&R.pk.parent) return; tthPackOff(R); R.pkl=l; R.pkb=B; const g=R.pk=new THREE.Group(), a=new THREE.Mesh(tthPackG(l-1),tthCordMat()); a.castShadow=a.receiveShadow=true; g.add(a); if(l>1){ const b=new THREE.Mesh(tthSacks(l-1),furnMov()); b.castShadow=b.receiveShadow=true; g.add(b); }
  if(B){ const i=STEED.G.id('Torso2'), w=STEED.G.W0.p[i]; g.position.set(-w[0],-w[1],-w[2]); B.bones[i].add(g); } else (R.inner||R.g).add(g); }

// ================= kept, sent, asked =================
// what is saved and sent of a horse: where it is tied or who leads it, what it carries, whose it was, where a thief has it
const tthOut=m=>{ const T=m.tth, S=m.stl; return [T?T.k?[T.k,T.i,r2(T.x),r2(T.z),r2(T.f),T.go?1:0]:[0,T.l]:0,m.tpk?m.tpk.g:0,m.tht?[m.tht.f,m.tht.c,m.tht.t]:0,S?[S.a,S.b,S.d]:0]; };
function tthIn(m,e){ if(m.tthT>performance.now()) return; const j=Array.isArray(e)?JSON.stringify(e):''; if(m._te===j) return; m._te=j; e=Array.isArray(e)?e:[0,0,0,0]; const T=e[0], num=v=>Number.isFinite(+v)?+v:0; let t=null; if(Array.isArray(T)) t=T[0]?{k:String(T[0]),i:T[1]|0,x:num(T[2]),z:num(T[3]),f:num(T[4]),go:T[5]?1:0,t:0}:{l:T[1]};
  const o=m.tth; if(!t||!o||t.k!==o.k||t.i!==o.i||t.l!==o.l||!!t.go!==!!o.go||Math.abs(t.x-o.x)+Math.abs(t.z-o.z)>0.02){ tthFreeCol(m); m.hop=null; m.tth=t; TTH.lt=0; } m.tpk=e[1]&&typeof e[1]==='object'?{g:tthClean(e[1])}:null; m.tht=Array.isArray(e[2])?Object.assign({f:e[2][0],c:e[2][1],t:num(e[2][2])},m.tht&&m.tht.s?{s:1}:null):null; m.stl=Array.isArray(e[3])&&Array.isArray(e[3][0])&&Array.isArray(e[3][1])?{a:e[3][0].map(num),b:e[3][1].map(num),d:num(e[3][2])}:null; }
function tthLoad(d){ TTH.cs=null; TTH.keep=tthTidy(d.tth); TTH.nt=undefined; const S=(d.mobs||[]).filter(m=>m.kind==='horse'&&!m.dg), L=mobs.filter(m=>m.kind==='horse'&&!m.dead); S.forEach((o,i)=>{ const m=L[i]; if(m&&o.tth&&m.tamed){ m.tthT=0; tthIn(m,o.tth); if(m.tth&&m.tth.k){ m.tth.go=0; m.x=m.tth.x; m.z=m.tth.z; m.face=m.faceS=m.tth.f; } } }); tthList(); }
const tthTidy=g=>{ const o={}; if(g&&typeof g==='object') for(const k in g) if(/^[a-z]-?\d+_-?\d+(\.\w+)?\.\d$/.test(k)&&Number.isFinite(+g[k])&&+g[k]>=theftDay()-2) o[k]=+g[k]; return o; };
// (which of the strangers' horses are gone is the host's to say)
function tthSend(full){ const j=JSON.stringify(TTH.gone); if(j!==TTH.sent||full&&j!=='{}'){ TTH.sent=j; mpSend('h',{t:'tth',m:TTH.gone}); } }
function tthTold(m){ TTH.gone=tthTidy(m); }
// a post by its name, made at once if this page had no reason to look for it yet
function tthFind(k){ tthWorld(); let p=TTH.by.get(k); if(p) return p; const c=k[0], id=k.slice(1); if(c==='t'){ const t=CITIES.find(q=>id.startsWith(tthCid(q)+'.')); if(t&&t.houses&&t.houses.length) tthTown(t); } else if(c==='r'){ tthRoads(); const s=TTH.R.get(k); if(s&&!s.p&&!s.no){ const q=tthRoad(s); if(q) tthOn(s.p=q); else s.no=1; } } else if(c==='i'){ const n=INNS.find(q=>tthInn(q).k===k); if(n) tthOn(tthInn(n)); } else { const s=structById.get(+id); if(s&&(s.type==='hitch'||s.type==='stable')) tthOn(tthOwn(s)); } return TTH.by.get(k)||null; }
function tthReq(d,uid){ const A=avByUid(uid), m=mobs.find(q=>q.id===d.id&&q.kind==='horse'&&!q.dead); if(!A) return; const near=(x,z,r)=>Math.hypot(A.x-x,A.z-z)<r;
  if(d.d==='steal'){ if(near(+d.x,+d.z,10)&&(horseRoom(uid)||!stablesOf(uid).length)&&tthFind(String(d.k||''))) tthTaken(d,uid); return; } if(d.d==='grab'){ if(m&&m.tpk&&near(m.x,m.z,10)&&(m.owner===uid||horseOpen(m,uid)&&horseRoom(uid))&&!TTH.L.some(q=>q!==m&&q.tth&&q.tth.l===uid)){ if(m.owner!==uid) horseTake(m,uid); tthDo('lead',m,uid); } return; } if(!m||!m.tamed||m.owner!==uid||m.rentedTill||m.dead) return;
  if(d.d==='tie'){ const p=tthFind(String(d.k||'')); if(!p||!near(p.x,p.z,16)||!near(m.x,m.z,40)||m.thf) return; const F=tthFreeAt(p,m.x,m.z,m); if(F.length) tthDo('tie',m,uid,p,F.includes(d.i|0)?d.i|0:F[0]); }
  else if(d.d==='lead'){ if(near(m.x,m.z,14)&&!m.ridden&&!m.thf&&!TTH.L.some(q=>q!==m&&q.tth&&q.tth.l===uid)) tthDo('lead',m,uid); } else if(d.d==='free'){ if(m.tth) tthDo('free',m); }
  else if(d.d==='on'){ if(near(m.x,m.z,20)&&!m.tpk) m.tpk={g:{}}; } else if(d.d==='off'){ if(m.tpk&&!tthCount(m)) m.tpk=null; }
  else if(d.d==='put'||d.d==='take'){ const k=String(d.k||''), n=Math.max(0,Math.min(999,d.n|0)); if(!RES_NAME[k]||!n) return; if(d.d==='put'){ const w=m.tpk&&near(m.x,m.z,14)?Math.min(n,TTHP.room-tthCount(m)):0; if(w>0) m.tpk.g[k]=(m.tpk.g[k]||0)+w; if(n>w) net.toPeer(uid,{t:'give',cargo:{[k]:n-w},why:'quiet'}); } else if(m.tpk&&near(m.x,m.z,14)){ const w=Math.min(n,m.tpk.g[k]||0); if(w<1) return; m.tpk.g[k]-=w; if(m.tpk.g[k]<1) delete m.tpk.g[k]; net.toPeer(uid,{t:'give',cargo:{[k]:w},why:'quiet'}); } }
  else if(d.d==='back'){ if(m.tht) tthReturn(m); } }
// a friend's page moves the horse on its own rope itself: it is where you see your own hand
function tthPup(m,dt){ const T=m.tth; if(!T||T.l!==MY_ID||m.ridden) return false; if(!T.pu){ T.pu=1; T.P=null; } tthLed(m,T,dt); m.tx=m.x; m.tz=m.z; return true; }
// a town grew or was laid out again: whoever stood at a post there goes to where it is now, or to the nearest that is free
function tthFix(c){ if(net.guest()) return; const id='t'+tthCid(c)+'.'; for(const m of mobs){ const T=m.tth; if(m.kind!=='horse'||m.dead||!T||!T.k||!T.k.startsWith(id)) continue; let p=TTH.by.get(T.k), i=T.i; if(p&&i<p.n){ const q=tthSpot(p,i); if(Math.hypot(q[0]-T.x,q[1]-T.z)<0.05&&Math.abs(Math.atan2(Math.sin(q[2]-T.f),Math.cos(q[2]-T.f)))<0.05) continue; } else { p=null; let bd=60; for(const q of tthNear(T.x,T.z,60)){ const F=tthFreeAt(q,T.x,T.z,m), d=Math.hypot(q.x-T.x,q.z-T.z); if(F.length&&d<bd){ bd=d; p=q; i=F[0]; } } } if(p) tthDo('tie',m,m.owner,p,i); else tthDo('free',m); } }
// what a page shows and warms before it is needed
function tthWarm(L,g){ L.push(new THREE.Mesh(tthRopes().geometry,tthCordMat())); }
function tthTick(dt){ if((TTH.t-=dt)<=0){ TTH.t=0.5; tthScan(); tthList(); tthStock(); tthLaw(); if(!net.guest()) tthNight(); for(const m of TTH.L){ const T=m.tth; if(T.k&&!T.go&&!m._tc) tthHoldHorse(m,T,m.y===undefined?groundAt(T.x,T.z):m.y); else if((!T.k||T.go)&&m._tc) tthFreeCol(m); } tthTrail(); } else if(TTH.lt===0){ TTH.lt=1; tthList(); } if(TTH.job||TTH.q.length) tthWork(jobMs(0.9,0.25)); }
// ---- a rail of your own: its things in the building tables (its shape is drawn as every post's is, tthMake; the building itself is only what holds you) ----
// Its ground is as deep as two horses are long: the rail lies along the back of it, TTHS behind the middle, so it may stand close before a wall
const TTHS=1.4;
BUILT.hitch=(s,K)=>{ const p=tthOwn(s), a=tthPX(p), z=-TTHS; K.bare(0,1.2+z,1.5,2); K.col(0,z,tthLen(p),0.09,0,undefined,Math.max(K.gy(-a,z),K.gy(a,z))+1.12); K.thing(); for(const e of [-1,1]) K.stone(e*a,K.low(e*a,z,0.14)-0.03,0.1+z,0.13,0.1,0.12,'#6f695f',e+2,true); };
// Set down where you look and turned, as every building is (parts/setdown.js), on your own land or on nobody's, and at once: no builders for six pieces of wood.
// What stays free before a building's door and before its counter (x, z, heading, half wide, half deep), by its kind: one that is still being raised keeps it too
function tthDoors(t,x,z,ry,L){ const id=t[0]==='~'?t.slice(1):t, D=SETD[id], H=D?[Object.assign({x,z,ry,kind:'house'},D.o)]:L||[], O=[], add=(h,u,hw,hd)=>{ const q=rotL(h.x,h.z,h.ry,u,h.d/2+hd); O.push([q[0],q[1],h.ry,hw,hd]); };
  for(const h of H){ const e=houseDoor(h); if(e) add(h,e.dx,e.dw/2+0.3,0.95); if(h.shop) add(h,h.shop==='tavern'?h.doorX-1.1:shopX(h),1.05,0.8); }
  if(!H.length&&BSIZE[id]&&(SET_DOOR.has(t)||id==='stable')) add({x,z,ry,d:BSIZE[id][1]},0,id==='stable'?BSIZE[id][0]/2:1.4,0.95); return O; }
// why a rail may not stand there, or a building whose door would open on one ('' if it may)
function tthSetBad(id,x,z,ry){ const R=[x,z,ry,BSIZE[id][0]/2,BSIZE[id][1]/2], N=structs.filter(s=>Math.abs(s.x-x)<18&&Math.abs(s.z-z)<18);
  if(id!=='hitch'){ const A=N.filter(s=>s.type==='hitch'); return A.length&&tthDoors(id,x,z,ry).some(q=>A.some(s=>rectsMeet(setRect(s),q,0)))?'Something is in the way':''; }
  const P=[]; let lo=1e9, hi=-1e9; for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++){ const q=rotL(x,z,ry,i*0.65,j*0.7), g=groundAt(q[0],q[1]); P.push(q); lo=Math.min(lo,g); hi=Math.max(hi,g); } if(hi-lo>0.9) return 'Too steep to build here';
  for(const s of N){ if(tthDoors(s.type,s.x,s.z,s.ry!==undefined?s.ry:s.face||0,s.mini&&s.mini.houses).some(q=>rectsMeet(R,q,0))) return 'Keep the door clear';
    for(const w of s.cols||[]) if(!w.off&&Math.abs(w.x-x)+Math.abs(w.z-z)<(w.br||3)+4&&(w.lo===undefined||w.lo<hi+2)&&P.some(q=>colHit(w,q[0],q[1],0.1))) return 'Something is in the way'; }
  return ''; }
// may a friend have one raised there (the host asks): anywhere but on the land of a realm not his own
const tthMay=(x,z,f)=>{ const o=ownerAt(x,z); return !o||o===f; };
// what stands before you while you choose its place: the rail itself with its irons and straw
function tthGhostG(){ const was=groundAt; try{ groundAt=()=>0; const p={k:'',x:0,z:0,y:0,ry:0,n:2,t:'own'}, K=builtKit({x:0,z:0,y:0},null,0); tthRail(p,0); tthShape(K,p); const B=K.bits(), G=mergeIdx(B.big.concat(B.sm)); tthTone(G,p); return G; } finally{ groundAt=was; } }
ICONS.hitch='<svg viewBox="0 0 32 32"><path d="M7 9v19M25 9v19" stroke="#8a6a45" stroke-width="3.400" stroke-linecap="round"/><path d="M3.500 12.500h25" stroke="#b08a5a" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="17" r="2.600" fill="none" stroke="#b9bcc0" stroke-width="1.500"/><path d="M16 19.600c-1 4 3 5 1.500 8.400" fill="none" stroke="#d9bd84" stroke-width="1.600" stroke-linecap="round"/></svg>';
function tthGhost(mt){ const B=(x,y,z,w,h,d)=>({g:new THREE.BoxGeometry(w,h,d),m:new THREE.Matrix4().makeTranslation(x,y-1.4,z),c:'#ffffff'}); const z=-TTHS; return new THREE.Mesh(merge([B(-1.1,0.6,z,0.15,1.2,0.15),B(1.1,0.6,z,0.15,1.2,0.15),B(0,1.03,z,2.55,0.1,0.1),B(0,0.02,1.4+z,2.3,0.04,2.4)]),mt); }
