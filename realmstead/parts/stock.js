// ================= what is taken is gone (edits190) =================
// (the owner, 29 December: "I also want you to make it so that shelves look stocked with the items that they have and if you steal from
// them. They will be empty afterwards, so the player can actually see the changes that they're making on the world. I want this to happen
// in other ways as well") A loaf bought or stolen is off the stall until the stall is laid out again next morning; a home's shelves hold
// what is there to be had, and stand bare for four days once it is taken; its chest stays open. Every small thing on a table, a mantel or
// a counter can be picked up by looking straight at it. What is gone is the world's, one list for all who play in it: the place (its set:
// h inside a house, b a shop's board, s a stall, then where it stands) -> {which piece: when it went}.
const STK={m:{},v:1,sent:'{}',own:[],t:0}, STK_KEY=/^[hbs]-?\d{1,6},-?\d{1,6}$/;
const stkKey=(q,o)=>q+(o._sk||(o._sk=Math.round(o.x*2)+','+Math.round(o.z*2)));
// a shop and a stall are laid out anew in the morning (a day begins at six), a home takes four days to get over it
const stkBack=(k,t)=>Math.floor(t+0.12)+(k[0]==='h'?4:1);
// what each piece is worth to whoever takes it: which good, how many
const STK_LOOT={loaf:['bread',1],long:['bread',1],pie:['bread',1],ham:['cooked',2],links:['cooked',1],cheese:['cooked',1],fish:['fish',1],apple:['veg',1],pears:['veg',1],onion:['veg',1],cabbage:['veg',1],egg:['eggs',1],berry:['berries',4],mush:['mushrooms',1],herbs:['mushrooms',1],
  sack:['grain',4],fold:['fiber',2],bolt:['fiber',2],pillow:['fiber',1],boots:['fiber',2],shoe:['iron',1],hammer:['iron',1],saw:['iron',1],pan:['iron',1],pot:['iron',1],lantern:['iron',1],goblet:['coins',3],plate:['coins',1],candle:['coins',1],tapers:['coins',1],books:['coins',4],
  jug:['clay',1],jar:['clay',1],crock:['clay',1],bowl:['wood',1],bucket:['wood',1],hatchet:['iron',1],trowel:['iron',1],maul:['iron',1],mace:['iron',2],dagger:['steel',1],plane:['iron',1],mallet:['wood',1],chisel:['iron',1]};
const stkLoot=(p,shop)=>p.sign||p.laid&&(p.k==='bowl'||p.k==='basket')?null:p.k==='sack'&&(shop==='miller'||shop==='baker'||shop==='pieshop')?['flour',2]:STK_LOOT[p.k]||null;
// what a card at a counter takes off the board: which pieces, how many
const STK_SALE={cooked:[['ham','links'],1],cooked5:[['ham','links'],5],bread:[['loaf','long'],1],bread5:[['loaf','long'],5],berries:[['berry'],1],mush:[['mush'],3],eggs:[['egg'],4],cloak:[['fold','bolt'],1],blanket:[['fold'],1],draught:[['jar','jug'],1],fish:[['fish'],2],fish6:[['fish'],6],pie:[['pie'],1],flour:[['sack'],1]};

// ---- what is there now ----
// whose a counter is: the shop bought by a player, by its place
const stkShop=o=>SHOPS[shopKey(o.x,o.z)]||null;
// your own counter shows what you have put in it: that share of its things, the first laid staying the longest
function stkFill(o,S){ const s=stkShop(o); if(!s||s.o!==MY_ID) return -1; const k=shopKey(o.x,o.z), b=shopBy(k), q=shopRecs()[k], G=b&&SHOP_GOODS[b.kind]; if(!q||!G||!G.length) return -1; const n=S.L.reduce((a,p)=>a+(stkLoot(p)?1:0),0); return Math.ceil(clamp(G.reduce((a,g)=>a+(q.st[g]||0),0)/SHOP_ROOM[s.lv||1],0,1)*n-1e-6); }
// marks on each piece of a set whether it is gone (only when something has changed)
function stkSee(o,q,L,f){
  const n=f===undefined?-1:f; if(o['_v'+q]===STK.v&&o['_f'+q]===n&&o['_n'+q]===L.length) return L; o['_v'+q]=STK.v; o['_f'+q]=n; o['_n'+q]=L.length;
  const T=STK.m[stkKey(q,o)]; let c=0; for(let i=0;i<L.length;i++){ const p=L[i]; p.off=!!T&&T[i]!==undefined; if(p.on&&p.on.shelf0&&T&&T[p.on.shelf0-1]!==undefined) p.off=true; if(n>=0&&stkLoot(p)&&c++>=n) p.off=true; }
  for(const p of L) if(p.lid){ const t=p.off; p.off=false; if(!!p.lid.loot!==t){ p.lid.loot=t; p.lid.open=t?LID_OPEN:0; } } else if(p.shelf0) p.off=false;
  return L; }
function stkSet(o,make){ const S=make(o), q=make===boardSet?'b':make===stallSet?'s':''; return q?stkSee(o,q,S.L,stkFill(o,S)):S.L; }

// ---- a home's shelves: two boards of what there is to eat, the others of the family's pots ----
const STK_FOOD={bread:['loaf',1],cooked:['ham',0.62,LIE],veg:['cabbage',0.86],grain:['sack',[0.23,0.27,0.2]],flour:['sack',[0.23,0.27,0.2]]};
function stkShelf(h,out,cup,plain){
  const c=h.own?null:cityOf(h.x,h.z,2), i0=out.indexOf(cup); let G=[]; if(c&&h.rooms){ const p=rotL(h.x,h.z,h.ry,h.w/2-1.3,cupZ(h)), L=homeStock({kind:'cupboard',x:p[0],z:p[1],h,city:c}); G=Object.keys(L).filter(k=>STK_FOOD[k]); cup.shelf0=i0+1; }
  for(let i=1;i<6;i++){ const g=i===4?G[0]:i===5?G[1]:null; if(!g){ plain(i); continue; }
    const p=rotL(h.x,h.z,h.ry,h.w/2-1.3,cupZ(h)), n=Math.min(4,homeStock({kind:'cupboard',x:p[0],z:p[1],h,city:c})[g]), [k,s,o]=STK_FOOD[g], v=j=>furnDice(h,1900+i*7+j);
    for(let j=0;j<4;j++){ const x=-0.42+j*0.28; if(j<n) furnOn(out,cup,k,CUP_Y[i],x,0.01,k==='loaf'?QT+(v(j)-0.5)*0.4:k==='ham'?QT:(v(j)-0.5)*0.9,s,Object.assign(k==='sack'?{c:HEMP}:{},o)); else furnOn(out,cup,v(j)<0.5?'bowl':'jar',CUP_Y[i],x,0.01,v(j)*6,v(j)<0.5?1.6:0.62,v(j)<0.5?null:{c:clayC(h,990+j)}); } } }

// ---- taking ----
function stkMark(k,I,t){ const m=STK.m[k]||(STK.m[k]={}), at=Math.round((t===undefined?time:t)*1e3)/1e3; for(const i of I) m[i]=at; STK.v++; FURN.dirty=true; }
// (yours at once; a guest's page tells the host, who tells the others)
function stkTell(k,I){ if(!I.length) return; stkMark(k,I); if(net.guest()){ STK.own.push([k,I,time,performance.now()]); net.req({op:'stk',k,i:I}); } }
// where a piece is in the world, as a box to look at (nearer than what it stands on or in)
function stkAt(o,p){ if(p._w) return p._w; const c=Math.cos(o.ry||0), n=Math.sin(o.ry||0), T=furnTip(p); return p._w=aimB(o.x+p.x*c+p.z*n,o.z-p.x*n+p.z*c,o.y+p.y,o.y+p.y+T.h,T.w/2,T.d/2,(o.ry||0)+p.ry,{lead:1.3}); }
// what lies on a piece goes first: nothing is left hanging in the air
const stkOver=(q,p)=>{ if(q===p||q.off) return false; if(q.on===p) return true; const a=furnTip(p), b=furnTip(q), up=q.y-p.y; return up>0.2*a.h&&up<a.h+0.02&&Math.hypot(q.x-p.x,q.z-p.z)<0.4*(Math.min(a.w,a.d)+Math.min(b.w,b.d)); };
function stkTop(L,p){ for(let n=0;n<16;n++){ const q=L.find(q=>stkOver(q,p)); if(!q) break; p=q; } return p; }
const stkTown=o=>{ const c=o.city&&o.city.houses?o.city:cityOf(o.x,o.z,6), F=c&&c.t&&facById[c.t.fac]; return {c,F,free:!F||!!F.fallen||rulesFac(F.id)}; };
function stkSteal(o,q,L,p){
  p=stkTop(L,p); const g=stkLoot(p,o.shop||o.kind), i=L.indexOf(p); if(!g||p.off||i<0) return; const b=stkAt(o,p), W0=stkTown(o);
  stkTell(stkKey(q,o),[i]); give(g[0],g[1]); sfx(g[0]==='coins'||g[0]==='iron'||g[0]==='steel'?'coin':'rustle',0.6); flyBits(b.x,(b.y0+b.y1)/2,b.z,{bread:'#c08a4a',cooked:'#8a4a34',veg:'#6f9a4a',fish:'#9aa6ae',iron:'#8a8f99',coins:'#e2b33a',clay:'#a86a4a',fiber:'#9ab06a',wood:'#a87a4a'}[g[0]]||'#c9b79a',2);
  { const R=player.rig; if(R&&R.model){ R.shotClip='PickUp_Table'; player.swing=1; setTimeout(()=>{ R.shotClip=null; },420); } }
  if(W0.free) return; HEAT.hot[g[0]]=(HEAT.hot[g[0]]||0)+g[1]; HEAT.worth+=goodsWorth({[g[0]]:g[1]}); addXp('intrigue',0.5); const W=watchers(); if(W.length) crime23(W0.F,W0.c,W); }
// inside someone's house, the thing you look at (what stands on the family's shelves goes all at once: theftActions)
function stkLoose(acts){
  const P=player, h=P.inHouse; if(AIM.near||!h||h.kind!=='house'||h.own||P.riding||P.sit||homeMine()) return; const L=stkSee(h,'h',homeAll(h)), c=Math.cos(h.ry), n=Math.sin(h.ry), dx=P.x-h.x, dz=P.z-h.z, lx=dx*c-dz*n, lz=dx*n+dz*c, ly=P.y-h.y, W=stkTown(h);
  for(const p of L){ if(p.off||p.out||p.on&&p.on.shelf0||Math.abs(p.x-lx)>2.1||Math.abs(p.z-lz)>2.1||p.y<ly-0.3||p.y>ly+2.3) continue; const g=stkLoot(p,h.shop); if(!g||(p.x-lx)**2+(p.z-lz)**2>4.41) continue;
    acts.push({of:p.of||(p.of={kind:'loose',aim:[stkAt(h,p)]}),key:'E',label:(W.free?'Take ':'Steal ')+goodsText({[g[0]]:g[1]}),ok:true,html:1,bad:!W.free,run:()=>stkSteal(h,'h',L,p)}); } }

// ---- at a counter ----
// a counter's set: [what it stands on, which set, its pieces]
function stkCounter(stn){ if(stn._st) return stn._st; if(!stn.sk) return null; const c=stn.city||cityOf(stn.x,stn.z,6); if(!c) return null;
  const s=stn.stall&&c.stalls.find(s=>shopKey(s.x,s.z)===stn.sk), h=!stn.stall&&c.houses.find(h=>h.shop&&shopKey(h.x,h.z)===stn.sk); return stn._st=s?[s,'s',stallSet]:h&&!tavOf(h)?[h,'b',boardSet]:null; }
const stkHas=(L,K)=>L.reduce((n,p)=>n+(!p.off&&!p.sign&&K.includes(p.k)?1:0),0);
// how many of what a card sells are left (undefined: it is not a thing on the board)
function stkLeft(stn,t){ const S=STK_SALE[t.id], A=S&&stkCounter(stn); if(!A||mineAt(stn)) return undefined; return Math.floor(stkHas(stkSet(A[0],A[2]),S[0])/S[1]); }
function stkSold(stn,t){ const S=STK_SALE[t.id], A=S&&stkCounter(stn); if(!A||mineAt(stn)) return; const L=stkSet(A[0],A[2]), I=[]; for(let n=0;n<S[1];n++){ let p=null; for(let i=L.length-1;i>=0&&!p;i--) if(!L[i].off&&!L[i].sign&&S[0].includes(L[i].k)) p=L[i]; if(!p) break; p=stkTop(L,p); p.off=true; I.push(L.indexOf(p)); } stkTell(stkKey(A[1],A[0]),I); }
const stkCard=(stn,t,c)=>{ const n=stkLeft(stn,t); if(n===0) return Object.assign(c,{st:'off',b:'Sold out',v:'Till morning',s:''}); return c; };
function stkBuy(stn,t){ if(stkLeft(stn,t)===0||!hasCost(t.give)) return shopTrade(t); shopTrade(t); stkSold(stn,t); }
// hold E at a stall or a shop's board: the thing under your eye, when it is not yours to take
function stkLift(stn,acts){
  if(AIM.near) return; const A=stkCounter(stn); if(!A||stkShop(A[0])) return; const W=stkTown(A[0]); if(W.free) return; const L=stkSet(A[0],A[2]); let b=null, bd=1e9; aimEye(); const O=AIM.o, D=AIM.d;
  for(const p of L){ if(p.off||!stkLoot(p)) continue; const q=stkAt(A[0],p), x=q.x-O[0], y=(q.y0+q.y1)/2-O[1], z=q.z-O[2], t=Math.max(0,x*D[0]+y*D[1]+z*D[2]), d=(x-D[0]*t)**2+(AIM.flat?0:(y-D[1]*t)**2)+(z-D[2]*t)**2; if(d<bd){ bd=d; b=p; } }
  if(!b) return; b=stkTop(L,b); const g=stkLoot(b,A[0].shop||A[0].kind); acts.push({of:stn,key:'G',label:'Steal '+goodsText({[g[0]]:g[1]}),ok:true,html:1,bad:1,run:()=>stkSteal(A[0],A[1],L,b)}); }

// ---- the home's chest and shelves: gone for everyone ----
function stkHomeAt(stn){ const h=stn.h; if(!h) return null; const L=homeAll(h); let b=-1, bd=2.6; for(let i=0;i<L.length;i++){ const p=L[i]; if(stn.kind==='chest'?!p.lid:!p.shelf0) continue; const q=rotL(h.x,h.z,h.ry,p.x,p.z), d=Math.hypot(q[0]-stn.x,q[1]-stn.z)+Math.abs(h.y+p.y-stn.y)*2; if(d<bd){ bd=d; b=i; } } return b<0?null:[stkKey('h',h),b]; }
const stkBare=stn=>{ const a=stkHomeAt(stn), T=a&&STK.m[a[0]]; return !!T&&T[a[1]]!==undefined; };
const stkHome=stn=>{ const a=stkHomeAt(stn); if(a) stkTell(a[0],[a[1]]); };

// ---- shared, saved, and made good again ----
function stkClean(d){ const o={}; let n=0; if(d&&typeof d==='object') for(const k of Object.keys(d).slice(0,3000)){ if(!STK_KEY.test(k)||!d[k]||typeof d[k]!=='object') continue; const q={}; let m=0; for(const i in d[k]){ const t=+d[k][i]; if(/^\d{1,3}$/.test(i)&&isFinite(t)&&n++<8000){ q[i]=Math.min(t,time); m++; } } if(m) o[k]=q; } return o; }
function stkReset(d){ STK.m=stkClean(d); STK.sent='{}'; STK.own=[]; STK.v++; FURN.dirty=true; }
function stkTold(d){ STK.m=stkClean(d); const now=performance.now(); STK.own=STK.own.filter(o=>now-o[3]<3000); for(const [k,I,t] of STK.own) stkMark(k,I,t); STK.v++; FURN.dirty=true; }
function stkOld(){ let n=0; for(const k in STK.m){ let m=0; for(const i in STK.m[k]){ if(time>=stkBack(k,STK.m[k][i])){ delete STK.m[k][i]; n++; } else m++; } if(!m) delete STK.m[k]; } if(n){ STK.v++; FURN.dirty=true; } }
function stkSend(full){ const j=JSON.stringify(STK.m); if(j!==STK.sent||full&&j!=='{}'){ STK.sent=j; mpSend('h',{t:'stk',m:STK.m}); } }
function stkAsk(d,uid){ const k=String(d.k||''), a=avByUid(uid); STK.sent=''; if(!STK_KEY.test(k)||!a||!Array.isArray(d.i)||d.i.length>12) return; const p=k.slice(1).split(','); if(Math.hypot(a.x-p[0]/2,a.z-p[1]/2)>26) return; stkMark(k,d.i.map(i=>i|0).filter(i=>i>=0&&i<1000)); }
function stkTick(dt){ STK.t+=dt; if(STK.t<1) return; STK.t=0; stkOld(); }

// ---- three things a grocer sells that no one had scanned: an egg, a handful of berries, a mushroom ----
function stkShape(k){
  const P=[], N=[], I=[], W=[]; let w=64; const ball=(x,y,z,r,sy,seg,ring,cap,rim)=>{ const b=P.length/3; for(let j=0;j<=ring;j++){ const v=j/ring*(cap||Math.PI), s=Math.sin(v), c=Math.cos(v); for(let i=0;i<=seg;i++){ const u=i/seg*6.283185, e=k==='egg'&&c>0?1.16:1; P.push(x+Math.cos(u)*s*r,y+c*r*sy*e,z+Math.sin(u)*s*r); W.push(w); const l=Math.hypot(s,c/sy)||1; N.push(Math.cos(u)*s/l,c/sy/l,Math.sin(u)*s/l); } } for(let j=0;j<ring;j++) for(let i=0;i<seg;i++){ const a=b+j*(seg+1)+i, d=a+seg+1; I.push(a,a+1,d+1,a,d+1,d); } };
  if(k==='egg') ball(0,0.026,0,0.0215,1.2,12,8);
  // (a heap: the berries one sees over a mound of the same)
  else if(k==='berry'){ ball(0,0.004,0,0.098,0.4,14,5,Math.PI/2); for(let n=0;n<46;n++){ const a=n*2.39996, r=0.0142*Math.sqrt(n), y=0.044-r*r*3.4+(n%3)*0.0025; ball(Math.cos(a)*r,y,Math.sin(a)*r,0.0098,1,7,5); } }
  // (a mushroom on its side, as they lie in a basket: a broad cap, its pale gills and stem)
  else { const sg=11, tube=(R,c)=>{ w=c; const b=P.length/3; for(const [r,y,ny] of R) for(let i=0;i<=sg;i++){ const u=i/sg*6.283185, l=Math.hypot(1,ny); P.push(Math.cos(u)*r,y,Math.sin(u)*r); W.push(w); N.push(Math.cos(u)/l,ny/l,Math.sin(u)/l); } for(let j=0;j<R.length-1;j++) for(let i=0;i<sg;i++){ const a=b+j*(sg+1)+i, d=a+sg+1; I.push(a,d+1,a+1,a,d,d+1); } };
    tube([[0.0105,0,-0.6],[0.0115,0.004,0],[0.0088,0.02,0],[0.0095,0.03,0]],0); tube([[0.0095,0.0292,-4],[0.0262,0.0262,-4]],0); w=64; ball(0,0.0262,0,0.0268,0.74,12,5,Math.PI/2);
    for(let i=0;i<P.length;i+=3){ const y=P[i+1]-0.024, z=P[i+2], ny=N[i+1], nz=N[i+2], c=Math.cos(1.05), n=Math.sin(1.05); P[i+1]=y*c-z*n; P[i+2]=y*n+z*c; N[i+1]=ny*c-nz*n; N[i+2]=ny*n+nz*c; } }
  const n=P.length/3, p=new Float32Array(P), nk=new Int8Array(n*4), uv=new Float32Array(n*2), S=furnShape('plate'), lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9]; for(let i=0;i<n*3;i++){ lo[i%3]=Math.min(lo[i%3],p[i]); hi[i%3]=Math.max(hi[i%3],p[i]); }
  for(let i=0;i<n;i++){ p[i*3]-=(lo[0]+hi[0])/2; p[i*3+1]-=lo[1]; p[i*3+2]-=(lo[2]+hi[2])/2; for(let a=0;a<3;a++) nk[i*4+a]=Math.round(N[i*3+a]*127); nk[i*4+3]=W[i]; uv[i*2]=S.uv[0]; uv[i*2+1]=S.uv[1]; } return {p,nk,uv,ix:new Uint16Array(I),sz:FSZ[k].slice()}; }

// ================= where a tree stood (edits190) =================
// A felled tree leaves its stump until a new one has grown up; a broken boulder leaves the bits not worth carrying. One mesh for all the
// stumps near you, one for the bits: both follow the list of what is to grow again (respawnList), which friends share.
const STUMP={t:0,k:'',m:null,L:null};
function stumpGeo(){ return yg('stump',()=>{ const B=roofShell(), P=roofShell(), n=16, h=0.36, r=0.3, f=i=>1+0.1*Math.sin(i/n*6.283185*3+0.7)-0.07*hash2(i%n,3,861), g=grain(2,h+0.3,Math.PI*r,23), by=v=>1+Math.round(clamp(v,0,254)), K=LOG_END(23), Q=[[1.62,-0.22],[1.3,-0.02],[1.09,0.13],[1,h]], A=Q.map(()=>[]), E=[];
  for(let i=0;i<=n;i++){ const t=-i/n*6.283185, c=Math.cos(t), s=Math.sin(t), v=i/n<0.5?i/n*2:2-i/n*2, e=f(i%n), root=1+0.22*Math.max(0,Math.sin(i/n*6.283185*5+1.3)); Q.forEach(([q,y],j)=>{ const k=r*e*(j<2?1+(q-1)*root:q), top=j===3?0.035*c+0.02*s:0; A[j].push(B.add([c*k,y+top,s*k],[c,j<2?0.55:0.08,s],[g[0],by(j/3*g[1]),by(v*g[2])])); if(j===3) E.push([c,s,k,y+top]); }); }
  for(let j=0;j<3;j++) for(let i=0;i<n;i++) B.I.push(A[j][i],A[j][i+1],A[j+1][i+1],A[j][i],A[j+1][i+1],A[j+1][i]);
  const m=P.add([0,h-0.008,0],[0,1,0],[K,128,128]), q=E.map(([c,s,k,y])=>P.add([c*k*0.985,y,s*k*0.985],[-0.035,1,-0.02],[K,by(127+c*122),by(127-s*122)])); for(let i=0;i<n;i++) P.I.push(m,q[i],q[i+1]);
  // the last of the trunk, torn as it went over: a few splinters along the hinge
  const D=roofShell(); for(let i=0;i<7;i++){ const x=-0.17+i*0.055, z=0.012*Math.sin(i*5), w=0.012+0.008*hash2(i,4,862), t=0.03+0.07*hash2(i,5,862), y=h-0.02; for(const e of [1,-1]) yQ(D,[x-w*e,y,z+0.006*e],[x+w*e,y,z+0.006*e],[x+w*0.4*e,y+t,z],[x-w*0.2*e,y+t*0.9,z],[0,0.1,e],[K,128,128]); }
  return [B.geo('stumpb',true),P.geo('stumpp',true),D.geo('stumpd',true)]; }); }
const STUMP_R={[TREE]:0.34,[PINE]:0.3,[BIRCH]:0.2,[DEAD]:0.22,[PALM]:0.2,[JUNGLE]:0.62,[WILLOW]:0.42,[ACACIA]:0.25}, STUMP_C={[BIRCH]:'#b9b2a2',[PINE]:'#6d5140',[PALM]:'#85735a'};
// is something built over it since
const stumpUnder=o=>structs.some(s=>{ const z=aimSize(s), r=s.type==='tower'?TIERS[s.tier].col+0.5:Math.max(z[0],z[1])/2+0.4; return Math.abs(s.x-o.x)<r&&Math.abs(s.z-o.z)<r; });
function stumpTick(dt){
  STUMP.t-=dt; if(STUMP.t>0||!running||!player) return; STUMP.t=0.4; const L=[]; for(const o of respawnList) if(!o.alive&&!o.cleared&&!o.giant&&isWoody(o.t)&&o.c&&chunks.get(ck(o.c.cx,o.c.cz))===o.c){ const d=Math.hypot(o.x-player.x,o.z-player.z); if(d<95&&Math.abs(groundAt(o.x,o.z)-o.y)<0.6&&!stumpUnder(o)) L.push([d,o]); }
  if(L.length>60){ L.sort((a,b)=>a[0]-b[0]); L.length=60; } const k=L.map(q=>q[1].x.toFixed(1)+','+q[1].z.toFixed(1)).sort().join(' '); if(k===STUMP.k) return; STUMP.k=k;
  if(STUMP.m){ scene.remove(STUMP.m); STUMP.m.geometry.gone=true; STUMP.m.geometry.dispose(); STUMP.m=null; } STUMP.L=L.map(q=>{ const o=q[1], r=STUMP_R[o.t]*(o.s||1); return {o,x:o.x,z:o.z,y:o.y,r,h:0.36*r/0.3}; }); if(!L.length) return;
  const P=[], x0=STUMP.L[0].x, y0=STUMP.L[0].y, z0=STUMP.L[0].z, G=stumpGeo(); for(const q of STUMP.L){ dummy.position.set(q.x-x0,q.y-y0,q.z-z0); dummy.rotation.set(0,hash2(Math.round(q.x*3),Math.round(q.z*3),864)*6.283,0); dummy.scale.setScalar(q.r/0.3); dummy.updateMatrix(); const m=dummy.matrix.clone(); P.push({g:G[0],m,c:STUMP_C[q.o.t]||LOG_C.bark[0],hid:0,surf:2},{g:G[1],m,c:LOG_C.pale,hid:0,surf:2},{g:G[2],m,c:LOG_C.pale,hid:0,surf:2}); }
  const m=STUMP.m=new THREE.Mesh(mergeIdx(P),cityMat); m.position.set(x0,y0,z0); m.castShadow=m.receiveShadow=true; scene.add(m); }
// one steps up on a stump, not through it
function stumpHold(e){ if(STUMP.L) for(const q of STUMP.L){ const dx=e.x-q.x, dz=e.z-q.z; if(dx*dx+dz*dz<(q.r+0.12)**2&&e.y>q.y-0.4) e.standTop=Math.max(e.standTop,q.y+q.h); } }

