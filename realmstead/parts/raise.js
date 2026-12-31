// ================= builders raise what you set down (edits224) =================
// What you click down is a building site first: '~butcher' is a structure of its own kind, so nothing that asks for a shop, a house or a barracks finds
// one in it. It keeps the seconds of one builder's work still left (s.rz) of all there were (s.rn). Two builders do two a second: people of yours with
// nothing to do, else hired hands who walk up and go again; you, hammering along, do three more. What stands of it is the finished building's own pieces
// (the same kit, the same place, so the same dice), in the order houses go up: footing, posts and beams, rafters, walls course by course, the roof from
// its eaves up, the chimney, last windows, shutters and door. All of it is one shape whose index is sorted so; as the work goes on more of it is drawn.
// When it is done the site goes and the building itself is set down in its place (rseDone -> buildFor(...,true)). The host counts; a friend's page shows it.
const RSE={on:true,all:false,still:false,none:false,L:[],v:-1,n:-1,t:0,end:0,mine:new Map()};   // (on: off, all stands at once; all: also in the older checks' way of playing; still, none: for checks)
const RSE_T={hut:180,florist:240,market:240,bakery:300,healer:300,library:300,mint:360,school:360,chapel:420,barracks:480,warroom:480};
const rseOf=t=>t&&t[0]==='~'?t.slice(1):t, rseTime=id=>RSE_T[id]||(SETD[id]?id==='s_tavern'?480:300:0), rseWay=id=>rseTime(id)>0, rseNow=()=>!RSE.on||AIM.near&&!RSE.all;
for(const id of [...Object.keys(RSE_T),...Object.keys(SETD)]){ const k='~'+id; STRUCT[k]={name:STRUCT[id].name,hp:Math.round(STRUCT[id].hp/2)}; BSIZE[k]=BSIZE[id]; if(SET_DOOR.has(id)) SET_DOOR.add(k); if(SET_ROW.has(id)) SET_ROW.add(k); if(DISTRICT_TYPES.has(id)) DISTRICT_TYPES.add(k); }
// how far it is, in words and as a small bar
const rsePct=s=>Math.floor(clamp(1-s.rz/s.rn,0,0.99)*100)+' %', rseSay=s=>esc(STRUCT[s.type].name)+' · '+rsePct(s)+'<span class="hp"><i style="width:'+(clamp(1-s.rz/s.rn,0,1)*100).toFixed(0)+'%;background:#d8ae57"></i></span>';
// out of a saved world or from the host: sound numbers only. A friend's page that is a little ahead of the host's count waits for it (s.ra: by how many seconds of work), it never goes back
const rseClean=d=>{ if(typeof d.type!=='string'||d.type[0]!=='~') return {}; const rn=clamp(+d.rn||rseTime(rseOf(d.type))||300,10,2000); return {rn,rz:clamp(typeof d.rz==='number'?d.rz:rn,0,rn),rr:clamp(+d.rr||0,0,12),hutN:d.hutN?clamp(d.hutN|0,2,3):undefined,pk:clamp(+d.pk||1,0.2,1)}; };
function rseTold(s,d){ s.rr=clamp(+d.rr||0,0,12); const z=clamp(d.rz,0.02,s.rn), a=z-s.rz; if(a<0||a>15){ s.rz=z; s.ra=0; } else s.ra=a; rseDraw(s); }
const rseSites=()=>{ if(RSE.v!==structVer||RSE.n!==structs.length){ RSE.v=structVer; RSE.n=structs.length; RSE.L=structs.filter(s=>s.rz!==undefined); } return RSE.L; };
function rseBegin(owner,fac,d){ const T=rseTime(d.type); return addStruct('~'+d.type,d.x,d.z,{owner,fac,face:d.face!==undefined?+d.face:undefined,rot:d.rot||0,rn:T,rz:T,rr:0,pk:clamp(+d.pk||1,0.2,1),hutN:d.type==='hut'?clamp(d.hutN||2,2,3):undefined}); }
// (struck down it gives back half of what was really paid for it, and as much of the other half as is not used up)
function rseBack(s,cost){ const q=0.5+0.5*clamp(s.rz/s.rn,0,1), o={}; for(const k in cost) o[k]=Math.floor(cost[k]*q*(cost.firm&&k==='coins'?1:s.pk||1)); return o; }
// how far a place is from a site's walls (0 or less: inside)
function rseOff(s,x,z){ const R=s.rg, c=Math.cos(s.ry||0), n=Math.sin(s.ry||0), dx=x-s.x, dz=z-s.z, u=Math.abs(dx*c-dz*n)-(R?R.w:4)/2, v=Math.abs(dx*n+dz*c)-(R?R.d:4)/2; return u>0||v>0?Math.hypot(Math.max(u,0),Math.max(v,0)):Math.max(u,v); }

// ---- its pieces, in order ----
const RSE_W=[0.10,0.20,0.12,0.24,0.20,0.04,0.10];   // footing, frame, rafters, walls, roof, chimney, windows and doors: each one's share of the work
// G: the finished building's pieces A joined in their order; y0: its floor's foot; E: its eaves over that (null: no house); LG: the shapes under its roof (loftGeo).
// Gives the same shape with its index sorted by pieces, and the pieces U: {b,e: from where to where in it, t: how far the work must be, st: which part of the work}
// (never in one go: it stops whenever the frame's share of time is over, rseOver)
const rseOver=()=>performance.now()>RSE.end;
function* rsePlan(G,A,y0,E,LG){
  const pos=G.attributes.position.array, sfa=G.attributes.surf.array, n0=pos.length/3, I0=G.index?G.index.array:null, X=[], px=[], P=(v,k)=>v<n0?pos[v*3+k]:px[(v-n0)*3+k];
  // a point between two others (everything a corner carries goes along)
  const mid=(a,b,t)=>{ for(let k=0;k<3;k++) px.push(P(a,k)+(P(b,k)-P(a,k))*t); X.push(a,b,t); return n0+X.length/3-1; };
  // triangles divided along planes across one axis
  const cut=function*(T,ax,ps){ for(const p of ps){ const N=[]; for(let i=0;i<T.length;i+=3){ if((i&1023)===0&&rseOver()) yield; const a=T[i], b=T[i+1], c=T[i+2], da=P(a,ax)-p, db=P(b,ax)-p, dc=P(c,ax)-p; if(Math.max(da,db,dc)<0.03||Math.min(da,db,dc)>-0.03){ N.push(a,b,c); continue; }
      const one=(u,v,w,du,dv,dw)=>{ const m=mid(u,v,du/(du-dv)), q=mid(u,w,du/(du-dw)); N.push(u,m,q,m,v,w,m,w,q); }, sa=da>0, sb=db>0, sc=dc>0; if(sa!==sb&&sa!==sc) one(a,b,c,da,db,dc); else if(sb!==sa&&sb!==sc) one(b,c,a,db,dc,da); else one(c,a,b,dc,da,db); } T=N; } return T; };
  const L=[], H=E!==null; let o=0, base=null;
  for(const p of A){ const g=I0&&p.g.index?clayGeoIdx(p.g):clayGeo(p.g), n=g.index?g.index.count:g.attributes.position.count, T=new Array(n); for(let i=0;i<n;i++) T[i]=I0?I0[o+i]:o+i; o+=n; if(!n) continue;
    const q=[1e9,-1e9,1e9,-1e9,1e9,-1e9]; for(const v of T) for(let k=0;k<3;k++){ const w=pos[v*3+k]; if(w<q[k*2]) q[k*2]=w; if(w>q[k*2+1]) q[k*2+1]=w; } q[2]-=y0; q[3]-=y0; L.push({p,T,q,sf:sfa[T[0]],n:n/3,dx:q[1]-q[0],dy:q[3]-q[2],dz:q[5]-q[4]}); if(rseOver()) yield; }
  const stone=a=>a.sf>=1&&a.sf<2, wood=a=>a.sf>=2&&a.sf<3, roof=a=>a.sf>=4&&a.sf<5.7;
  for(const a of L) if(stone(a)&&a.q[3]<0.67&&a.dx>2&&(!base||a.dx*a.dz>base.dx*base.dz)) base=a;
  const out=a=>base&&(a.q[0]<base.q[0]-0.16||a.q[1]>base.q[1]+0.16||a.q[4]<base.q[4]-0.16||a.q[5]>base.q[5]+0.16);
  for(const a of L){ const p=a.p, q=a.q, len=Math.max(a.dx,a.dy,a.dz);
    a.st=LG&&p.g===LG.lin?4:LG&&(p.g===LG.wood||p.g===LG.lath)?2:LG&&LG.flue.includes(p.g)?5
      :roof(a)?(Math.max(a.dx,a.dz)>2.6&&(!H||q[3]>E-0.2)?4:q[3]>(H?E+0.6:1e9)&&a.dx<1.5&&a.dz<1.5?5:6)
      :q[3]<0.67&&!(wood(a)&&q[2]>0.3)&&!p.sm&&a.sf<3?0
      :wood(a)&&H&&a.n>40&&q[3]>E+0.3&&q[2]>1.6?2
      :wood(a)&&len>=1.55&&!p.det&&!p.sm&&!out(a)&&!(p.k>=1&&p.k<=4)?1
      :!p.sm&&((a.sf>=3&&a.sf<4||stone(a))&&(p.inw||p.k===10||a.dy>1)&&!out(a)||p.k===10&&!out(a))?3
      :H&&q[2]>E+0.4&&a.dx<1.5&&a.dz<1.5?5:6; }
  // no timber frame up to its eaves (a chapel's stone walls): the walls first, then the rafters on them
  const fr=L.filter(a=>a.st===1&&H&&a.q[3]>E-0.6).length>3||!H, seq=fr?[0,1,2,3,4,5,6]:[0,1,3,2,4,5,6];
  const ang=(x,z)=>{ const t=Math.atan2(x,z); return (t<0?t+6.2832:t)/6.2832; }, U=[], add=(st,k,T)=>{ if(T.length) U.push({st,k,T}); };
  // the ridge runs the way its highest points lie
  let rx=true; { const C=L.filter(a=>a.st===4||a.st===2); let top=-1e9; for(const a of C) top=Math.max(top,a.q[3]); const s=[1e9,-1e9,1e9,-1e9]; for(const a of C) if(a.q[3]>top-0.4) for(const v of a.T) if(P(v,1)-y0>top-0.4){ s[0]=Math.min(s[0],P(v,0)); s[1]=Math.max(s[1],P(v,0)); s[2]=Math.min(s[2],P(v,2)); s[3]=Math.max(s[3],P(v,2)); } rx=s[1]-s[0]>=s[3]-s[2]; }
  const planes=(lo,hi,h)=>{ const n=Math.max(1,Math.round((hi-lo)/h)), o=[]; for(let i=1;i<n;i++) o.push(lo+(hi-lo)*i/n); return o; };
  // triangles dealt out by a key of their middles
  const deal=function*(st,T,f){ const M=new Map(); for(let i=0;i<T.length;i+=3){ if((i&1023)===0&&rseOver()) yield; const x=(P(T[i],0)+P(T[i+1],0)+P(T[i+2],0))/3, y=(P(T[i],1)+P(T[i+1],1)+P(T[i+2],1))/3-y0, z=(P(T[i],2)+P(T[i+1],2)+P(T[i+2],2))/3, k=f(x,y,z); let u=M.get(k); if(!u) M.set(k,u=[]); u.push(T[i],T[i+1],T[i+2]); } for(const [k,u] of M) add(st,k,u); };
  const span=(S,i)=>S.reduce((r,a)=>[Math.min(r[0],a.q[i]),Math.max(r[1],a.q[i+1])],[1e9,-1e9]), ax=rx?0:2, W=L.filter(a=>a.st===3), Q=L.filter(a=>a.st===4), F=L.filter(a=>a.st===2), wh=W.length?span(W,2):[0,1], qh=Q.length?span(Q,2):[0,1], ql=Q.length?span(Q,ax*2):[0,1], fl=F.length?span(F,ax*2):[0,1];
  const wp=planes(wh[0],wh[1],0.56), qp=planes(qh[0],qh[1],Math.max(0.46,(qh[1]-qh[0])/9)), qz=planes(ql[0],ql[1],2.8), fp=planes(fl[0],fl[1],0.95), at=(ps,v)=>{ let i=0; while(i<ps.length&&v>ps[i]) i++; return i; };
  for(const a of L){ if(rseOver()) yield; const q=a.q, x=(q[0]+q[1])/2, z=(q[4]+q[5])/2, v=a.dy>Math.max(a.dx,a.dz)*1.1;
    if(a.st===0) add(0,a===base?-1:(q[2]<-0.5?0:wood(a)||a.dx>3&&a.dz>3?2:1)+ang(x,z)*0.9,a.T);
    else if(a.st===1){ const f=q[2]<2.55?0:q[2]<5.35?1:2; add(1,f*10+(v?1:q[2]-[0,2.55,5.35][f]<0.52?0:3)+ang(x,z)*0.9,a.T); }
    else if(a.st===2) yield* deal(2,yield* cut(a.T,ax,fp),(x,y,z)=>at(fp,rx?x:z)+(LG&&a.p.g===LG.lath?100:0));
    else if(a.st===3) yield* deal(3,yield* cut(a.T,1,wp.map(y=>y+y0)),(x,y,z)=>at(wp,y)*100+Math.round(ang(x,z)*8));
    else if(a.st===4) yield* deal(4,yield* cut(yield* cut(a.T,1,qp.map(y=>y+y0)),ax,qz),(x,y,z)=>at(qp,y)*20+(( rx?z:x)>0?0:10)+at(qz,rx?x:z)+(LG&&a.p.g===LG.lin?-0.5:0));
    else if(a.st===5) add(5,q[2],a.T);
    else add(6,Math.floor((q[2]+2)/2.9)+ang(x,z)*0.98+(q[3]-q[2]>1.4?-0.01:0),a.T); }
  // (last things by twos and threes)
  const O=[]; for(const st of seq){ const S=U.filter(u=>u.st===st).sort((a,b)=>a.k-b.k); let l=null; for(const u of S){ if(l&&(l.k===u.k||st===6&&l.m<3)){ l.T=l.T.concat(u.T); l.m++; } else O.push(l={st,k:u.k,T:u.T,m:1}); } }
  // a piece that would hang in the air when its turn comes waits for the first that holds it
  for(const u of O){ const q=u.q=[1e9,-1e9,1e9,-1e9,1e9,-1e9]; for(const v of u.T) for(let k=0;k<3;k++){ const w=P(v,k); if(w<q[k*2]) q[k*2]=w; if(w>q[k*2+1]) q[k*2+1]=w; } if(rseOver()) yield; }
  const meet=(a,b)=>a[0]-0.07<b[1]&&b[0]-0.07<a[1]&&a[2]-0.07<b[3]&&b[2]-0.07<a[3]&&a[4]-0.07<b[5]&&b[4]-0.07<a[5], V=[], late=[], lay=u=>{ V.push(u); for(let i=0;i<late.length;i++) if(meet(late[i].q,u.q)){ const l=late.splice(i,1)[0]; l.st=u.st; lay(l); i=-1; } };
  for(const u of O){ if(rseOver()) yield; let on=u.q[2]<0.19; for(let i=V.length-1;!on&&i>=0;i--) on=meet(u.q,V[i].q); if(on) lay(u); else late.push(u); } for(const u of late) V.push(Object.assign(u,{st:6}));
  { const n={}; for(const u of V) n[u.st]=(n[u.st]||0)+1; let w=0, t=0, i=0; for(const st of seq) if(n[st]) w+=RSE_W[st]; for(const st of seq){ if(!n[st]) continue; const h=RSE_W[st]/w, m=n[st]; for(let j=0;j<m;j++,i++) V[i].t=i?t+(j+0.3)/m*h:0; t+=h; } }
  // the arrays, the new corners at their end
  const n1=X.length/3, src=new Map(), grow=(a,w)=>{ let b=src.get(a); if(b) return b; b=new a.constructor((n0+n1)*w); b.set(a); const whole=!(a instanceof Float32Array); for(let i=0;i<n1;i++){ const u=X[i*3]*w, v=X[i*3+1]*w, t=X[i*3+2], o=(n0+i)*w; for(let k=0;k<w;k++){ const q=b[u+k]+(b[v+k]-b[u+k])*t; b[o+k]=whole?Math.round(q):q; } } src.set(a,b); return b; }, B=new THREE.BufferGeometry(), IB=new Map();
  for(const k in G.attributes){ if(rseOver()) yield; const a=G.attributes[k]; if(a.isInterleavedBufferAttribute){ let b=IB.get(a.data); if(!b) IB.set(a.data,b=new THREE.InterleavedBuffer(grow(a.data.array,a.data.stride),a.data.stride)); B.setAttribute(k,new THREE.InterleavedBufferAttribute(b,a.itemSize,a.offset,a.normalized)); } else B.setAttribute(k,new THREE.BufferAttribute(grow(a.array,a.itemSize),a.itemSize,a.normalized)); }
  let m=0; for(const u of V) m+=u.T.length; const J=n0+n1>65535?new Uint32Array(m):new Uint16Array(m); m=0; const out2=V.map(u=>{ let x=0, y=0, z=0; for(const v of u.T){ J[m++]=v; x+=P(v,0); y+=P(v,1); z+=P(v,2); } const n=u.T.length; return {b:m-n,e:m,t:u.t,st:u.st,x:x/n,y:y/n,z:z/n}; });
  B.setIndex(new THREE.BufferAttribute(J,1)); B.computeBoundingSphere(); return {G:B,U:out2}; }

// ---- the site: what is drawn, what holds you ----
function rseMesh(s){
  const id=rseOf(s.type), ry=s.face!==undefined?s.face:s.rot?Math.PI/2:0, g=new THREE.Group(), fake=()=>({type:id,x:s.x,z:s.z,y:s.y,rot:s.rot,face:s.face,id:s.id,fac:s.fac,owner:s.owner,workers:[],lvl:1,hp:1,maxHp:1,_hid:[90001,90002,90003],_ghost:1}), q=fake(), sq=houseSeq, B=BSIZE[id];
  let K=null, W=null, h=null, C, E=null, y0=0; s.roofs=s.inner=s.mini=s.small=s.stations=null; s.ramps=undefined; s.floors=undefined;
  if(player&&Math.hypot(s.x-player.x,s.z-player.z)<160) mdwRedo(s.x,s.z,footR(id)+1);
  if(BUILT[id]){ K=builtKit(q,new THREE.Group(),ry); BUILT[id](q,K,new THREE.Group()); s.bare=q.bare||null; h=K.mini.houses[0]||null; C=K.cols; if(K.ramps.length){ s.floors=[]; s.ramps=K.ramps; } if(h){ y0=h.y-s.y; E=homeEaves(h); } }
  else { const b=W=buildWorkMesh(new THREE.Group(),q,ry), c=Math.cos(ry), n=Math.sin(ry); if(!GROUND_SKIP.has(id)) groundBB(b,q,ry); C=b.cols.map(w=>({x:s.x+w.x*c+w.z*n,z:s.z-w.x*n+w.z*c,rot:ry+w.rot,hx:w.hx,hz:w.hz,br:Math.hypot(w.hx,w.hz)+1.2,house:true})); }
  houseSeq=sq; const top=h?h.y+FLOOR_TOP():0;
  // from the first its footing holds you, as high as its floor; its walls from the moment the posts stand (the shell alone: the hearth, the beds and tables come with the building), what stands before its front (a counter) with the last of the work
  const own=h?C.filter(w=>w.own):C, low=h?own.filter(w=>w.lo===undefined||w.lo<top).map(w=>Object.assign({},w,{lo:undefined,hi:top,walk:true})):[];
  const shell=h?own.filter(w=>w.lo===undefined&&w.hi===undefined&&Math.min(w.hx,w.hz)<0.2):own, fore=h?own.filter(w=>{ const c=Math.cos(h.ry), n=Math.sin(h.ry), x=w.x-h.x, z=w.z-h.z; return Math.abs(x*c-z*n)>h.w/2+0.1||Math.abs(x*n+z*c)>h.d/2+0.1; }).filter(w=>!shell.includes(w)):[];
  let far=10.95; for(const c of C) far=Math.max(far,Math.hypot(c.x-s.x,c.z-s.z)+(c.br||3)+0.5); s.big=far*far; s.tall=5+Math.abs(y0);
  s.rg={mesh:null,U:null,h,w:h?h.w:B[0]-0.4,d:h?h.d:B[1]-0.4,E:E===null?3:E,low,all:shell,last:shell.concat(fore),k:-1,yard:null,wood:null,ring:null}; s.cols=low;
  g.position.set(s.x,s.y,s.z); g.rotation.y=ry; scene.add(g); s.group=g; s.ry=ry; s.rj=rseWork(s,g,K,W,fake,ry,y0,E,h); }
// its stacks and its pieces, made in the frames after the click, a little in each (rseMake; rseWhole: all of it now)
function* rseWork(s,g,K,W,fake,ry,y0,E,h){
  const R=s.rg; yield* rseYard(s,g,fake,ry,y0); yield; let A, G, LG=null; const mat=K?cityMat:vcMat;
  if(K){ const b=K.bits(); A=b.big.concat(b.sm); yield; G=yield* mergeIdxGen(A,rseOver); const r=h&&roofIn(h); LG=r&&loftGeo(r); } else { A=W.P.concat(W.R); G=merge(A); }
  yield; const V=yield* rsePlan(G,A,y0,E,LG), m=new THREE.Mesh(V.G,mat); m.castShadow=m.receiveShadow=true; if(K) m.customDepthMaterial=cityDepthMat; g.add(m); R.mesh=m; R.U=V.U; }
function rseMake(){ let J=null; for(const s of rseSites()) if(s.rj){ (J||(J=[])).push(s); } if(!J) return; RSE.end=performance.now()+jobMs(3,0.7); for(const s of J){ while(s.rj){ if(s.rj.next().done){ s.rj=null; rseDraw(s,true); } if(rseOver()) return; } } }
function rseWhole(s){ if(!s.rj) return; RSE.end=Infinity; while(!s.rj.next().done); s.rj=null; rseDraw(s,true); }
// beside it: sawn timber, stones, tiles or straw, each heap smaller as it is used up; before and behind it a scaffold while walls and roof are made
function* rseYard(s,g,fake,ry,y0){
  const R=s.rg, w=R.w, d=R.d, D=R.h&&houseDoor(R.h), side=D&&D.dx>0?-1:1, z0=d/2+1.95, V=[], Y=builtKit(fake(),new THREE.Group(),ry), it=(v,f)=>{ V[Y.thing()]=v; f(); }, straw=R.h&&!R.h.tiled&&/^#[bcd]/.test(String(R.h.roofC||''));
  const mesh=(K,W)=>{ const b=K.bits(), L=b.big.concat(b.sm); if(!L.length) return null; if(W) L.sort((a,b)=>W[a.th]-W[b.th]); const m=new THREE.Mesh(mergeIdx(L),cityMat); m.castShadow=m.receiveShadow=true; m.customDepthMaterial=cityDepthMat; m.userData={rs:1}; g.add(m); let o=0; const E=[]; if(W) for(const p of L){ const c=p.g.index?clayGeoIdx(p.g):clayGeo(p.g); o+=c.index?c.index.count:c.attributes.position.count; if(E.length&&E[E.length-1][0]===W[p.th]) E[E.length-1][1]=o; else E.push([W[p.th],o]); } return {m,E}; };
  const hs=D?Math.min(2.2,Math.max(0.92,D.dw/2+0.22)):0, xa=side*Math.max(1.5,w/2-1.45), xb=-side*Math.max(w/2-0.9,D?Math.abs(D.dx)+hs+0.95:1.6), ya=Math.max(Y.gy(xa-1.2,z0+0.5),Y.gy(xa+1.2,z0+0.5),Y.gy(xa,z0));
  it(0.62,()=>{ for(const e of [-0.85,0.85]) Y.beam([xa+e,ya+0.05,z0-0.1],[xa+e,ya+0.05,z0+1.15],0.12,0.12,BWOOD.old); });
  [0.42,0.33,0.24,0.15].forEach((v,j)=>it(v,()=>{ for(let i=0;i<5-(j>2?2:0);i++) Y.beam([xa-1.3+Y.q()*0.12,ya+0.19+j*0.165,z0+0.05+i*0.235+(j>2?0.2:0)],[xa+1.3-Y.q()*0.12,ya+0.19+j*0.165,z0+0.05+i*0.235+(j>2?0.2:0)],0.2,0.155,j%2?BWOOD.oak:BWOOD.old); }));
  [0.64,0.5,0.3,0.06].forEach((v,j)=>it(v,()=>{ const n=[7,5,4,3][j], r=[0.62,0.42,0.3,0.12][j]; for(let i=0;i<n;i++){ const a=i/n*6.283+j, x=xb+Math.cos(a)*r, z=z0+0.55+Math.sin(a)*r*0.8; Y.stone(x,Math.max(Y.gy(x,z),Y.gy(xb,z0+0.55))+0.1+j*0.17,z,0.26,0.19,0.22); } }));
  yield; { const m=mesh(Y,V); if(m) R.yard=m; } yield;
  // the scaffold: a row of poles, ledgers, short timbers into the wall and planks on them
  const Z=builtKit(fake(),new THREE.Group(),ry), dk=y0+1.98, two=R.E>4.6, tops=two?[dk,dk+2.75]:[dk], n=Math.max(2,Math.round(w/2.1)), S=structs.filter(o=>o!==s&&o.type!=='tower'&&Math.abs(o.x-s.x)<40&&Math.abs(o.z-s.z)<40).map(setRect).filter(Boolean); let any=false;
  for(const e of R.h?[1,-1]:[]){ const c=rotL(s.x,s.z,ry,0,e*(d/2+0.9)); if(S.some(r=>rectsMeet([c[0],c[1],ry,w/2+0.2,0.7],r,0.05))) continue; any=true; Z.thing(); const zp=e*(d/2+1.24), zw=e*(d/2+0.02), X=[]; for(let i=0;i<=n;i++){ let x=-w/2+0.12+(w-0.24)*i/n; if(e>0&&Math.abs(x-D.dx)<hs+0.14) x=D.dx+(x<D.dx?-1:1)*(hs+0.14); if(Math.abs(x)<w/2&&X.every(o=>Math.abs(o-x)>0.55)) X.push(x); } for(const x of X){ Z.post(x,zp,tops[tops.length-1]+1.05,0.1,BWOOD.old); for(const y of tops) Z.beam([x,y-0.12,zp+e*0.14],[x,y-0.12,zw],0.085,0.085,BWOOD.old); }
    for(const y of tops){ Z.beam([-w/2-0.2,y-0.2,zp-e*0.09],[w/2+0.2,y-0.2,zp-e*0.09],0.085,0.085,BWOOD.old); Z.beam([-w/2-0.1,y+0.92,zp-e*0.08],[w/2+0.1,y+0.92,zp-e*0.08],0.06,0.075,BWOOD.old); for(let i=0;i<3;i++) Z.beam([-w/2-0.25+i*0.09,y-0.055,zp-e*(0.22+i*0.31)],[w/2+0.28-i*0.11,y-0.055,zp-e*(0.22+i*0.31)],0.28,0.045,i%2?BWOOD.oak:BWOOD.old); }
    // its ladder
    const lx=(e>0?side:-side)*(w/2-0.75), f=zp+e*0.75, gy=Math.max(Z.gy(lx-0.2,f),Z.gy(lx+0.2,f)), ty=tops[tops.length-1]+0.95, tz=zp+e*0.1; for(const a of [-0.21,0.21]) Z.beam([lx+a,gy-0.04,f],[lx+a,ty,tz],0.055,0.075,BWOOD.old); for(let y=0.3;y<ty-gy-0.15;y+=0.31){ const k=y/(ty-gy); Z.beam([lx-0.22,gy+y,f+(tz-f)*k],[lx+0.22,gy+y,f+(tz-f)*k],0.035,0.035,BWOOD.old); } }
  if(any){ yield; const m=mesh(Z); if(m){ m.m.visible=false; R.wood=m; } } }
// as much of it as the work has come to
function rseDraw(s,quiet){
  const R=s.rg; if(!R||!R.U) return; const f=clamp(1-s.rz/s.rn,0,1), U=R.U; let k=Math.max(0,R.k); while(k<U.length&&U[k].t<=f) k++; while(k>1&&U[k-1].t>f) k--; if(k===R.k) return;
  const more=R.k>=0&&k>R.k, st=U[k-1].st; R.mesh.geometry.setDrawRange(0,U[k-1].e); R.mesh._still=null; R.k=k; const c=st===0?R.low:st<6?R.all:R.last; if(s.cols!==c) s.cols=c;
  if(R.yard){ let b=0, e=0; for(const [v,o] of R.yard.E){ if(v<=f) b=o; e=o; } const G=R.yard.m.geometry; if(G.drawRange.start!==b){ G.setDrawRange(b,e-b); R.yard.m._still=null; } R.yard.m.visible=b<e; }
  if(R.wood){ const v=st>=2&&st<6; if(R.wood.m.visible!==v) R.wood.m.visible=v; }
  if(more&&!quiet) rseLaid(s,U[k-1]); }
// a piece laid: a knock and a little dust where it went
function rseLaid(s,u){ const p=rotL(s.x,s.z,s.ry,u.x,u.z), d=player?Math.hypot(p[0]-player.x,p[1]-player.z):99; if(d>46) return; sfxAt(u.st===4?'rustle':u.st===0||u.st===3||u.st===5?'stone':'build',p[0],p[1],0.35); if(d<30) burst(p[0],s.y+u.y,p[1],u.st===4?'#b79a5c':u.st===3?'#d9cfbb':'#a98c66',3); }

// ---- the work ----
function rseTick(dt){
  rseMake(); const L=rseSites(); if(!L.length&&!RSE.mine.size){ if(player&&player.rsb) rseStop(); if(RSE.pup){ RSE.pup=false; rsePuppets(L); } return; } const host=!net.guest(); RSE.t-=dt; const beat=RSE.t<=0; if(beat) RSE.t=0.5;
  for(const s of L.slice()){ let r=s.rr||0; if(host){ r=rseCrew(s,beat); if(Math.abs(r-(s.rr||0))>0.05) s.rr=r; } if(RSE.still) continue; if(!host&&s.ra>0){ s.ra-=r*dt; continue; } s.rz=Math.max(host?0:0.02,s.rz-r*dt); rseDraw(s); }
  rseHelp(dt); if(beat){ rseMine(); if(!host) rsePuppets(L); }
  if(host&&!RSE.still) for(const s of L.slice()) if(s.rz<=0&&structs.includes(s)) rseDone(s); }
// it stands: the site goes, the building itself is set down (its people come with it, its shop opens)
function rseDone(s){ const d={type:rseOf(s.type),x:s.x,z:s.z,face:s.face,rot:s.rot||0,hutN:s.hutN,nc:true}, o=s.owner, f=s.fac; for(const m of s.rc||[]) rseLeave(m,s); s.rc=null; removeStruct(s); return buildFor(o,f,d,true); }
// your own: told when it is done (on every page by itself: the site is gone and the building is there)
function rseMine(){ const M=RSE.mine; for(const s of rseSites()) if(s.owner===MY_ID&&!M.has(s.id)) { M.set(s.id,{id:rseOf(s.type),x:s.x,z:s.z}); if(SETD[rseOf(s.type)]) SDN.news.add(shopKey(s.x,s.z)); }
  for(const [i,o] of M){ const q=structById.get(i); if(q&&q.rz!==undefined) continue; const s=structs.find(q=>q.type===o.id&&Math.hypot(q.x-o.x,q.z-o.z)<0.05); if(!s&&(o.n=(o.n||0)+1)<12) continue; M.delete(i); if(!s||s.owner!==MY_ID||s.fac!==player.fac){ SDN.news.delete(shopKey(o.x,o.z)); continue; } addXp('building',3); const b=ALLB.find(b=>b.id===o.id), c=(facById[s.fac]||{color:'#ffc95e'}).color; sfx('quest',0.6); burst(s.x,s.y+2,s.z,'#d8c49a',18);
      if(SETD[o.id]) SHOPR.t=0; else note(b.name+' built'+(b.slots>0?'. Idle villagers will take the jobs here.':''),c); } }
// what its people do in a second. Far from everyone two do it by the clock; near, whoever stands at its walls with a hammer
function rseCrew(s,beat){
  if(RSE.none) return 0; const near=nearestHuman(s.x,s.z).d, C=s.rc||(s.rc=[]), F=facById[s.fac]; for(let i=C.length-1;i>=0;i--) if(C[i].fac!==s.fac||!F||F.fallen){ if(!C[i].dead) rseLeave(C[i]); C.splice(i,1); } if(!F||F.fallen) return 0;   // (a realm that is no more builds nothing)
  if(near>(C.length?130:112)){ if(C.length){ for(const m of C) if(!m.dead){ if(m.bhire){ m.dead=true; scene.remove(m.rig.g); } else rseLeave(m,s); } C.length=0; } return 2; }
  if(beat){ for(let i=C.length-1;i>=0;i--) if(C[i].dead||C[i].bld!==s.id) C.splice(i,1);
    // up to four of your own with nothing to do; hired hands make it two
    let b=null; if(C.length<4){ let bd=80; for(const m of mobs){ if(m.kind!=='villager'||m.dead||m.fac!==s.fac||m.job||m.bld||m.hiredUntil||m.hiredFrom||m.traffic||m.envoy||m.threat||m.hidden||m.captive||m.jailed||m.role==='traveler'||m.role==='driver') continue; const d=Math.hypot(m.x-s.x,m.z-s.z); if(d<bd){ bd=d; b=m; } } if(b) rseTake(b,s); }
    if(!b&&C.length<2){ const p=rseFrom(s,near); if(p){ const m=spawnUnit('villager',s.fac,p[0],p[1],'builder',{traffic:true,bhire:true}); m.name='Builder'; m.bu=p[2]; rseTake(m,s); } } }
  let n=0; for(const m of C) if(!m.dead&&(m.atw||m.bst>2)) n++; return Math.max(n,0.35); }
function rseTake(m,s){ m.bld=s.id; m.atw=0; m.bst=0; m.bt=null; m.cpath=null; if(!m.toolMesh){ m.toolMesh=armMesh('hammer'); (m.ppl?m.ppl.handR:m.rig.handR).add(m.toolMesh); m.bham=true; } (s.rc||(s.rc=[])).push(m); }
// a hired one goes off and is gone at the end of the way; one of yours is free again
function rseLeave(m,s){ if(m.bham&&m.toolMesh){ if(m.toolMesh.parent) m.toolMesh.parent.remove(m.toolMesh); m.toolMesh=null; m.bham=false; } m.bld=undefined; m.atw=0; m.bu=undefined; m.working=false; if(!m.bhire||m.dead) return;
  const h=nearestHuman(m.x,m.z).h||m, a0=Math.atan2(m.x-h.x,m.z-h.z); let best=null, bs=-1e9; for(let i=0;i<9;i++){ const a=a0+(i%2?1:-1)*Math.ceil(i/2)*0.35, x=m.x+Math.sin(a)*46, z=m.z+Math.cos(a)*46, g=groundAt(x,z), v=-i-(g<0.8?50:0)-Math.abs(g-m.y)-(CITIES.length&&cityBlocks(x,z,1)?20:0); if(v>bs){ bs=v; best=[x,z]; } }
  Object.assign(m,{role:'traveler',lane:0,idx:0,route:[[m.x,m.z],best],stuck:0,cpath:null,nav:null,via:null}); }
// where hired hands come from: out of everyone's sight, thirty to forty metres off; or at its walls already, if nobody is near enough to see
function rseFrom(s,near){ const R=rseRing(s); if(near>62&&R.n){ const i=(R.a+Math.floor(Math.random()*R.n))%R.L.length; return [R.L[i][0],R.L[i][1],i]; }
  const e=camera.matrixWorld.elements, H=humans(); let best=null, bs=-1e9; for(let i=0;i<20;i++){ const a=i*0.314+Math.random()*0.2, r=rand(30,42), x=s.x+Math.sin(a)*r, z=s.z+Math.cos(a)*r, g=groundAt(x,z); if(g<0.9||slopeAt(x,z)>0.7||CITIES.length&&cityBlocks(x,z,0.8)) continue; let d=1e9; for(const h of H) d=Math.min(d,Math.hypot(h.x-x,h.z-z)); if(d<18) continue;
    const dx=x-camera.position.x, dz=z-camera.position.z, l=Math.hypot(dx,dz)||1, f=-(dx*e[8]+dz*e[10])/l, v=(f<0.45?20:0)+Math.min(d,40)*0.2-Math.abs(g-s.y)-(s.fac&&beyondWalls(s.fac,x,z)?6:0)+Math.random()*3; if(v>bs){ bs=v; best=[x,z,undefined]; } }
  return best||(R.n?[R.L[R.a][0],R.L[R.a][1],R.a]:null); }
// the way round its walls, a step apart: the longest stretch of it where someone can stand, to the last (what will stand before the front counts from the first)
function rseRing(s){
  const R=s.rg; if(R.ring&&R.ring.v===structVer) return R.ring; const was=s.cols; s.cols=R.last||was; const w=R.w/2+0.82, d=R.d/2+0.82, per=4*(w+d), N=Math.max(14,Math.round(per/1.05)), L=[], ok=[], e={x:0,z:0,r:0.4,fac:s.fac};
  for(let i=0;i<N;i++){ let u=(i+0.5)/N*per, x, z, f; if(u<2*w){ x=-w+u; z=d; f=Math.PI; } else if((u-=2*w)<2*d){ x=w; z=d-u; f=-Math.PI/2; } else if((u-=2*d)<2*w){ x=w-u; z=-d; f=0; } else { u-=2*w; x=-w; z=-d+u; f=Math.PI/2; } const p=rotL(s.x,s.z,s.ry,x,z), g=groundAt(p[0],p[1]); L.push([p[0],p[1],s.ry+f]); e.x=p[0]; e.z=p[1]; e.y0=g; e.y=undefined; pushOut(e,2); ok.push(g>0.4&&Math.abs(g-s.y)<2.2&&Math.hypot(e.x-p[0],e.z-p[1])<0.12); }
  let a=0, n=0; for(let i=0;i<N;i++){ if(!ok[i]||ok[(i+N-1)%N]&&ok.some(v=>!v)) continue; let k=0; while(k<N&&ok[(i+k)%N]) k++; if(k>n){ n=k; a=i; } if(k===N) break; } s.cols=was; return R.ring={L,a,n,v:structVer}; }
// one of its builders: walks up to its walls, along them to a place, hammers there a while, then goes to the next. Along the walls he goes by the line itself (each of its places is free, rseRing), with nobody
// on his way: people who squeezed past one another there pushed each other over the footing, and stood in the house when its walls went up
function rseAI(m,dt){
  const s=structById.get(m.bld); if(!s||!s.rg||m.job){ rseLeave(m,s); return m.role==='traveler'; } const R=rseRing(s), N=R.L.length; if(!R.n){ m.atw=1; m.moving=false; return true; }
  if(m.bu===undefined){ const O=rseOthers(s,R,m); let b=0, bd=1e9; for(let k=0;k<R.n;k++){ const i=(R.a+k)%N, q=R.L[i], d=Math.hypot(q[0]-m.x,q[1]-m.z)+(O.some(o=>rseApart(R,o,k)<3)?6:0); if(d<bd){ bd=d; b=i; } } const q=R.L[b]; bd=Math.hypot(q[0]-m.x,q[1]-m.z); m.atw=0; if(bd<0.8){ m.bu=b; m.bt=null; m.stuck=0; return true; } if(bd>25&&commute(m,q[0],q[1],2.6,dt)) return true; moveMob(m,q[0],q[1],bd>9?3.3:2,dt); if(m.stuck>5){ m.stuck=0; m.bst++; if(m.bst>2) m.bu=b; } return true; }
  const k0=(m.bu-R.a+N)%N, q=R.L[m.bu], off=Math.hypot(q[0]-m.x,q[1]-m.z); if(k0>=R.n||off>2.4&&!(m.bst>2)){ m.bu=undefined; return true; }
  m.cpath=null; m.atw=1; if(!m.bt||simT>m.bt.end) m.bt=rseNext(s,R,m,k0);
  if(!(m.bst>2)&&(k0!==m.bt.k||off>0.3)){ const go=k0!==m.bt.k, i=go?(m.bu+m.bt.v+N)%N:m.bu, p=R.L[i], dx=p[0]-m.x, dz=p[1]-m.z, d=Math.hypot(dx,dz), st=Math.min(d,1.7*dt); if(d>0.001){ m.x+=dx/d*st; m.z+=dz/d*st; m.face=Math.atan2(dx,dz); m.walk+=st; } m.moving=true; m.speedNow=1.7; if(d-st<0.05) m.bu=i;
    // (somebody stands there, you perhaps: he takes the place where he is, or goes the other way)
    if(d>=(m.bl||0)-st*0.3) m.stuck+=dt; else m.stuck=Math.max(0,m.stuck-dt); m.bl=d; if(m.stuck>1){ m.stuck=0; m.bl=0; m.bt=go?{k:k0,v:0,end:simT+rand(5,9)}:null; if(!go){ m.bt=rseNext(s,R,m,k0); if(!m.bt.v) m.bt={k:(k0+1)%R.n,v:1,end:simT+6}; } } return true; }
  m.moving=false; m.face=q[2]; m.workT=(m.workT||0)-dt; if(m.workT<=0){ m.workT=rand(0.7,1.25); m.swing=1; rseKnock(m.x+Math.sin(q[2])*0.7,m.y+1.25,m.z+Math.cos(q[2])*0.7); } return true; }
// the places the others hold or are bound for, counted from the ring's first; how many places lie between two
function rseOthers(s,R,m){ const N=R.L.length, O=[]; for(const o of s.rc||[]) if(o!==m&&!o.dead&&o.bu!==undefined){ O.push((o.bu-R.a+N)%N); if(o.bt) O.push(o.bt.k); } return O; }
const rseApart=(R,a,b)=>{ const N=R.L.length, d=Math.abs(a-b); return R.n===N?Math.min(d,N-d):d; };
// where he hammers next: two to ten places on, with none of the others between or within three of it; else where he is
function rseNext(s,R,m,k0){ const N=R.L.length, all=R.n===N, O=rseOthers(s,R,m), end=simT+rand(12,22);
  for(let i=0;i<12;i++){ const v=Math.random()<0.5?-1:1, n=2+Math.floor(Math.random()*9), k=all?(k0+v*n+N*2)%N:k0+v*n; if(k<0||k>=R.n) continue; if(O.some(o=>{ const d=all?((o-k0)*v+N*2)%N:(o-k0)*v; return d>0&&d<n+3; })) continue; return {k,v,end}; }
  return {k:k0,v:0,end}; }
function rseKnock(x,y,z){ const d=player?Math.hypot(x-player.x,z-player.z):99; if(d>40) return; sfxAt('chop',x,z,0.22); if(d<18) burst(x,y,z,'#b89a70',2); }
// (a friend's page: whoever the host says works at a site holds a hammer)
function rsePuppets(L){ const S=new Set(L.map(s=>s.id)); for(const m of mobs){ if(m.kind!=='villager'||m.dead) continue; const w=S.has(m.jobId); if(w&&!m.toolMesh&&m.rig){ m.toolMesh=armMesh('hammer'); (m.ppl?m.ppl.handR:m.rig.handR).add(m.toolMesh); m.bham=true; RSE.pup=true; } else if(!w&&m.bham&&m.toolMesh){ if(m.toolMesh.parent) m.toolMesh.parent.remove(m.toolMesh); m.toolMesh=null; m.bham=false; } } }

// ---- you lend a hand ----
const RSE_ME=3;
function rseNear(){ const P=player; let b=null, bd=3.1; if(P.riding||P.boat||P.swimming) return null; for(const s of rseSites()){ if(!s.rg||P.fac&&s.fac&&s.fac!==P.fac&&atWar(P.fac,s.fac)||Math.abs(s.y-P.y)>5) continue; const d=rseOff(s,P.x,P.z); if(d<bd){ bd=d; b=s; } } return b; }
function rseJoin(s){ const P=player; if(P.rsb===s.id){ rseStop(); return; } P.rsb=s.id; P.rsT=0.1; P.rsW=0; P.rsS=performance.now(); P.rsl=P.sel; P.build=null; buildHotbar(); }
function rseStop(){ const P=player; if(P.rsb&&P.rsW>0.05&&net.guest()) net.req({op:'raise',id:P.rsb,n:r2(P.rsW)}); P.rsb=null; P.rsW=0; }
function rseHelp(dt){ const P=player; if(!P||!P.rsb) return; const s=structById.get(P.rsb); if(!s||s.rz===undefined||!P.alive||P.build||P.riding||P.swimming||P.climbing||P.sit||P.boat||P.sel!==P.rsl||rseOff(s,P.x,P.z)>3.3){ rseStop(); return; } if(P.moving||anyOverlay()){ P.rsT=Math.max(P.rsT,0.15); return; }
  P.rsT-=dt; if(P.rsT<=0){ P.rsT=0.6; P.swing=1; addXp('building',0.05); P.hitK=''; const a=Math.atan2(s.x-P.x,s.z-P.z); rseKnock(P.x+Math.sin(a)*0.9,P.y+1.3,P.z+Math.cos(a)*0.9); }
  const w=RSE_ME*skillMul('building')*dt; s.rz=Math.max(net.guest()?0.02:0,s.rz-w); if(net.guest()){ P.rsW+=w; if(performance.now()-P.rsS>900){ P.rsS=performance.now(); net.req({op:'raise',id:s.id,n:r2(P.rsW)}); P.rsW=0; } } }
// (the host: work a friend has done, no more than two pairs of hands could)
function rseAsk(uid,d){ const s=structById.get(d.id), a=avByUid(uid); if(!s||s.rz===undefined||!s.rg||!a||rseOff(s,a.x,a.z)>7) return; const t=simT, most=(t-(a.rsAt===undefined?t-1.2:a.rsAt))*RSE_ME*2+1; a.rsAt=t; s.rz=Math.max(0,s.rz-clamp(+d.n||0,0,Math.min(most,12))); }
