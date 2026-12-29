// ================= the market hall and the guild hall (edits196) =================
// The market hall was a box for a floor, two plain prisms for a roof and coloured balls on blocks. It is a hall as carpenters build one: posts
// on stone, plates and beams braced both ways, a post on every beam up to the ridge, purlins under the rafters, tiles on boards, a louvred
// lantern on the ridge. Its stands are the market stalls of the four trades (in a city six) that no stall on the square has: shops like those.
// Heights are over the ground at its middle; x runs along the ridge.
const HLC={post:'#6e5b46',beam:'#63503d',board:'#84725c',slat:'#d6cab4',lead:'#6d7277',stone:'#a39a8b',flag:['#9c9385','#90887b','#a89f90'],bed:'#575046'};
const HLG=4.35, HLT=0.3, HLIN=0.3;   // the top of its plates, how deep plates and beams are, how far in from its edge its posts stand
// what a hall's trades are: those the stalls of a square do not come to, then two more
const HLK=['potter','weaver','chandler','pieshop','cobbler','tailor'];
const hallAxes=h=>{ const X=h.w/2-HLIN, Z=h.d/2-HLIN, nx=Math.max(2,Math.round(h.w/HALL_POST)), nz=Math.max(2,Math.round(h.d/HALL_POST)); return {X,Z,xs:Array.from({length:nx+1},(_,i)=>-X+2*X*i/nx),zs:Array.from({length:nz+1},(_,i)=>-Z+2*Z*i/nz)}; };
// its roof, let down so that its rafters rest on the plates: {R, y}
function hallRoof(h){ const {X,Z}=hallAxes(h), rh=0.41*(h.d-2*HLIN), R=ridgeRoof(2*X,2*Z,rh,{f:0.98,b:0.98,l:0.95,r:0.95,open:true}); return {R,y:HLG-seatOf(R,false,1)}; }
const hallRidge=h=>{ const {R,y}=hallRoof(h); return y+R.Y(0,0); };
const HALLG={
  // the stones the posts stand on, their upper edge taken off
  feet:h=>yWall('hlfeet'+h.w+'.'+h.d,W=>{ const a=0.25, b=0.19, y0=0.02, y1=0.4, y2=0.47; for(const [x,z] of hallPosts(h)){ W.box(x-a,x+a,y0,y1,z-a,z+a,'tb'); const c=[[-1,1],[1,1],[1,-1],[-1,-1]]; for(let i=0;i<4;i++){ const p=c[i], q=c[(i+1)%4], P=(e,r,y)=>[x+e[0]*r,y,z+e[1]*r]; W.face([P(p,a,y1),P(q,a,y1),P(q,b,y2),P(p,b,y2)],[(p[0]+q[0])*0.33,0.75,(p[1]+q[1])*0.33]); } W.face([[x-b,y2,z+b],[x+b,y2,z+b],[x+b,y2,z-b],[x-b,y2,z-b]],[0,1,0]); } }),
  bed:h=>yWall('hlbed'+h.w+'.'+h.d,W=>{ W.box(-h.w/2+0.03,h.w/2-0.03,-0.1,FLOOR_TOP()-0.024,-h.d/2+0.03,h.d/2-0.03,'b'); }),
  // flagstones in courses, no two joints in a line, a kerb of longer ones round them; k: which of the three shades
  flags:(h,k)=>yWall('hlflags'+h.w+'.'+h.d+'.'+k,W=>{ const T=FLOOR_TOP(), B=T-0.024, X=h.w/2, Z=h.d/2, g=0.007, e=0.013, K=0.34; let n=0;
    const slab=(x0,x1,z0,z1,o)=>{ if(Math.floor(hash2(n++,h.w,411)*2.999)!==k) return; x0+=g; x1-=g; z0+=g; z1-=g; const y=T-0.004*hash2(n,7,413), P=(x,h2,z)=>[x,h2,z]; W.face([P(x0+e,y,z1-e),P(x1-e,y,z1-e),P(x1-e,y,z0+e),P(x0+e,y,z0+e)],[0,1,0]);
      const s=(a,b,m,f)=>{ const d=o&&o.includes(f)?0:B-0.02; W.face([P(a[0],d,a[1]),P(b[0],d,b[1]),P(b[2],y,b[3]),P(a[2],y,a[3])],m); }; s([x0,z1,x0+e,z1-e],[x1,z1,x1-e,z1-e],[0,0.5,0.86],'f'); s([x1,z1,x1-e,z1-e],[x1,z0,x1-e,z0+e],[0.86,0.5,0],'r'); s([x1,z0,x1-e,z0+e],[x0,z0,x0+e,z0+e],[0,0.5,-0.86],'b'); s([x0,z0,x0+e,z0+e],[x0,z1,x0+e,z1-e],[-0.86,0.5,0],'l'); };
    // (a row cut into pieces about `s` long, a different first one each time)
    const cut=(a,b,s,q)=>{ const L=[a]; let x=a+s*(0.45+0.6*hash2(q,h.d,415)); while(x<b-s*0.45){ L.push(x); x+=s*(0.8+0.42*hash2(L.length,q,417)); } L.push(b); return L; };
    for(const s of [-1,1]){ const L=cut(-X,X,0.95,s+5); for(let i=0;i+1<L.length;i++) slab(L[i],L[i+1],s>0?Z-K:-Z,s>0?Z:-Z+K,(s>0?'f':'b')+(i===0?'l':'')+(i+2===L.length?'r':'')); const M=cut(-Z+K,Z-K,0.95,s+9); for(let i=0;i+1<M.length;i++) slab(s>0?X-K:-X,s>0?X:-X+K,M[i],M[i+1],s>0?'r':'l'); }
    const V=cut(-Z+K,Z-K,0.68,3); for(let j=0;j+1<V.length;j++){ const L=cut(-X+K,X-K,0.86,20+j); for(let i=0;i+1<L.length;i++) slab(L[i],L[i+1],V[j],V[j+1]); } }),
  // posts, plates all round, a beam across from each pair of posts, and their braces
  frame:h=>yWood('hlframe'+h.w+'.'+h.d,S=>{ const {X,Z,xs,zs}=hallAxes(h), y=HLG-HLT/2, n=xs.length-1, m=zs.length-1; let c=3; const sd=()=>(c=(c*7+5)%61);
    for(const [x,z] of hallPosts(h)) S.stick([x,0.46,z],[x,HLG-HLT+0.02,z],0.27,0.27,sd(),'az');
    for(const s of [-1,1]){ S.stick([-h.w/2-0.06,y,s*Z],[h.w/2+0.06,y,s*Z],0.27,HLT,sd()); S.stick([s*X,y,-Z+0.13],[s*X,y,Z-0.13],0.26,HLT,sd(),'az'); }
    for(let i=1;i<n;i++) S.stick([xs[i],y,-Z+0.13],[xs[i],y,Z-0.13],0.24,HLT,sd(),'az');
    const br=(x,z,dx,dz)=>S.stick([x+dx*0.12,3.22,z+dz*0.12],[x+dx*0.86,HLG-HLT+0.05,z+dz*0.86],0.1,0.12,sd(),'az');
    for(const s of [-1,1]){ xs.forEach((x,i)=>{ if(i<n) br(x,s*Z,1,0); if(i>0) br(x,s*Z,-1,0); br(x,s*Z,0,-s); }); for(let j=1;j<m;j++){ br(s*X,zs[j],0,1); br(s*X,zs[j],0,-1); } } }),
  // over the plates: on every beam a post to the ridge, two struts from it to the purlins, and the purlins, out to the verge at either end
  truss:h=>yWood('hltruss'+h.w+'.'+h.d,S=>{ const {X,Z,xs}=hallAxes(h), {R,y}=hallRoof(h), u=ROOF_T.board, zp=Z*0.52, m=(R.Y(0,zp-0.1)-R.Y(0,zp+0.1))/0.2, top=x=>y+R.Y(x,0)-u-0.15, pu=x=>y+R.Y(x,zp)-u-RAFT*Math.hypot(1,m)-0.045; let c=11; const sd=()=>(c=(c*7+5)%61);
    for(const x of xs){ S.stick([x,HLG-0.02,0],[x,top(x),0],0.17,0.17,sd(),'az'); for(const s of [-1,1]) S.stick([x,HLG+0.42,s*0.05],[x,pu(x),s*zp],0.11,0.13,sd(),'az'); }
    const L=[-X-0.8,...xs,X+0.8]; for(const s of [-1,1]) for(let i=0;i+1<L.length;i++) S.stick([L[i],pu(L[i]),s*zp],[L[i+1],pu(L[i+1]),s*zp],0.14,0.15,sd(),(i?'a':'')+(i+2<L.length?'z':'')); }),
  // each end closed by upright boards from the plate to the roof
  gable:h=>yWood('hlgable'+h.w+'.'+h.d,S=>{ const {X,Z}=hallAxes(h), {R,y}=hallRoof(h), lo=HLG-0.03, n=Math.round(2*Z/0.23), w=2*Z/n, T=(x,z)=>y+R.Y(x,z)-ROOF_T.board+0.012; for(const s of [-1,1]) for(let i=0;i<n;i++){ const z0=-Z+i*w, z1=z0+w, g=grain(1,2.6,w,(i*11+s*5+70)&63); if(Math.min(T(s*X,z0),T(s*X,z1))<lo+0.05) continue;
      for(const f of [1,-1]){ const x=s*X+f*0.02, a=f>0?z1:z0, b=f>0?z0:z1; S.quad([x,lo,a],[x,T(x,a),a],[x,lo,b],[x,T(x,b),b],g); } } }),
  // the lantern on the ridge: a skirt of boards, four posts, slats that let the air out and keep the rain off
  lantern:()=>yWood('hllantern',S=>{ for(const a of [-1,1]){ S.stick([-0.56,0,a*0.545],[0.56,0,a*0.545],0.03,0.74,5+a); S.stick([a*0.545,0,-0.53],[a*0.545,0,0.53],0.03,0.74,9+a,'az'); for(const b of [-1,1]) S.stick([a*0.46,0.28,b*0.46],[a*0.46,1.18,b*0.46],0.12,0.12,13+a+b*3,'az'); }
    for(const a of [-1,1]){ S.stick([-0.62,0.395,a*0.58],[0.62,0.395,a*0.58],0.13,0.05,21+a); S.stick([a*0.58,0.395,-0.515],[a*0.58,0.395,0.515],0.13,0.05,25+a,'az'); S.stick([-0.6,1.2,a*0.53],[0.6,1.2,a*0.53],0.17,0.1,29+a); S.stick([a*0.53,1.2,-0.445],[a*0.53,1.2,0.445],0.17,0.1,33+a,'az'); } }),
  slats:()=>yWood('hlslats',S=>{ const n=5, L=0.4, t=0.016; for(let k=0;k<4;k++){ const c=Math.cos(k*Math.PI/2), s=Math.sin(k*Math.PI/2), P=(u,y,o)=>[u*c+o*s,y,-u*s+o*c]; for(let i=0;i<n;i++){ const y=0.46+i*0.146, a=0.405, b=0.505, dy=-0.075, g=grain(1,0.8,0.12,i*5+k), q=(p,r,v,w)=>S.quad(p,r,v,w,g); q(P(-L,y+t,a),P(L,y+t,a),P(-L,y+dy+t,b),P(L,y+dy+t,b)); q(P(-L,y+dy+t,b),P(L,y+dy+t,b),P(-L,y+dy,b),P(L,y+dy,b)); q(P(L,y,a),P(-L,y,a),P(L,y+dy,b),P(-L,y+dy,b)); q(P(L,y+t,a),P(-L,y+t,a),P(L,y,a),P(-L,y,a)); } } }),
  dark:()=>yWall('hldark',W=>{ W.box(-0.385,0.385,0.2,1.22,-0.385,0.385,'tb'); W.face([[-0.42,1.152,-0.42],[0.42,1.152,-0.42],[0.42,1.152,0.42],[-0.42,1.152,0.42]],[0,-1,0]); }),
  // its cap of lead, bent out at the foot, and the vane on it
  cap:()=>yg('hlcap',()=>yWeld(armLoft([[0.7,1.215],[0.7,1.25],[0.56,1.33],[0.4,1.47],[0.25,1.66],[0.1,1.93],[0.05,2.02]].map(([r,y])=>[[-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r]]),{hard:true,cap:3}),'hlcap')),
  vane:()=>yIron('hlvane',S=>{ S.stick([0,2.0,0],[0,2.78,0],0.022,0.022,3,'a'); S.stick([-0.3,2.6,0],[0.24,2.6,0],0.012,0.016,5); for(const [a,b] of [[[0.24,2.655],[0.36,2.6]],[[0.24,2.545],[0.36,2.6]]]) S.stick([...a,0],[...b,0],0.012,0.02,7); for(const y of [2.655,2.545]) S.stick([-0.3,2.6,0],[-0.38,y,0],0.012,0.02,9); }),
  // the iron a lantern hangs by: a strap round the beam, a rod down from it
  hook:l=>yIron('hlhook'+Math.round(l*100),S=>{ for(const s of [-1,1]) S.stick([s*0.127,HLG-HLT-0.012,0],[s*0.127,HLG-0.12,0],0.012,0.05,3+s,'a'); S.stick([-0.133,HLG-HLT-0.008,0],[0.133,HLG-HLT-0.008,0],0.05,0.014,7); S.stick([0,HLG-HLT-0.012,0],[0,HLG-HLT-l,0],0.018,0.018,9,'a'); })
};
function marketHallParts(h,B,put,fc){
  const H=h.hid, {xs}=hallAxes(h), {R,y}=hallRoof(h), ry=hallRidge(h), on=(sf,g,c,x,yy,z,hid)=>{ PSURF=sf; put(B,g,x||0,yy||0,z||0,0,1,1,1,c,hid); PSURF=undefined; };
  on(0,HALLG.bed(h),HLC.bed); for(let k=0;k<3;k++) on(STONE_S,HALLG.flags(h,k),HLC.flag[k]);
  on(STONE_S,HALLG.feet(h),HLC.stone); on(2,HALLG.frame(h),HLC.post); on(2,HALLG.truss(h),HLC.beam,0,0,0,H); on(2,HALLG.gable(h),HLC.board,0,0,0,H);
  putRoof(B,put,roofPieces(R,false),0,y,0,0,false,roofColor(h,fc),HLC.board,H);
  on(2,HALLG.lantern(),HLC.beam,0,ry,0,H); on(2,HALLG.slats(),HLC.slat,0,ry,0,H); on(0,HALLG.dark(),'#1d1a16',0,ry,0,H); on(0.25,HALLG.cap(),HLC.lead,0,ry,0,H); on(0.3,HALLG.vane(),SQC.iron,0,ry,0,H); PSURF=0.3; put(B,CGEO.ball,0,ry+2.09,0,0,0.075,0.075,0.075,SQC.gold,H); PSURF=undefined;
  // a lantern under the first and the last beam across
  const l=0.66, yl=HLG-HLT-l-0.4; for(const x of [xs[1],xs[xs.length-2]]){ on(0.3,HALLG.hook(l),SQC.iron,x); lampPut(B,put,'street',x,yl,0,HGLOW); } }
// ---- its stands: the town's own stalls, each facing the way through the middle ----
function hallStands(c){ const h=c.markethall; if(!h||!c.houses.includes(h)) return; hallStalls(h).forEach(([x,z],i)=>{ const s=z<0?1:-1, p=rotL(h.x,h.z,h.ry,x,z-s*0.255), ry=h.ry+(s>0?0:Math.PI); c.stalls.push({x:p[0],z:p[1],ry,y:h.y+FLOOR_TOP(),col:'#8c7a62',hk:HLK[i%HLK.length],hall:h,work:{x:p[0]+Math.sin(ry)*1.5,z:p[1]+Math.cos(ry)*1.5,face:ry+Math.PI}}); }); }
const stallKind=(s,i)=>s.hk||STALL_KINDS[i%8];
// what a trader keeps behind the stand: sacks, a cask or a crate, a basket; in a deep hall a second row (o: the stand's own frame)
const backOf=(s,i)=>s._bk||(s._bk={x:s.x,y:s.y,z:s.z,ry:s.ry,i,deep:s.hall.d>8});
function hallBack(o){ if(o._go) return o._go; const S=goodsKit(o,[0,0,-0.765],[2,0],true), v=n=>furnDice(o,1400+n), i=o.i;
  S.on('sack',-0.7,0,v(1)*0.5-0.25,0.94,{c:HEMP}); if(i%2) S.on('barrel',-0.05,-0.06,v(2)*6,0.62); else S.on('crate',0,-0.02,QT+0.05*(v(2)-0.5),0.62); if(i%3===1) S.on('basket',0.6,0.04,v(3)*0.4-0.2,1.0); else S.on('sack',0.7,0,v(3)*0.4-0.2,0.86,{c:HEMP});
  if(o.deep){ S.on('sack',-0.44,-0.46,v(4)*0.7,0.9,{c:HEMP}); if(i%2) S.on('crate',0.3,-0.5,QT+0.12,0.6); else S.on('barrel',0.36,-0.56,v(5)*6,0.66); }
  for(const p of S.L) p.fr=clamp(Math.max(...p.s)*130,24,58)**2; return o._go=S; }
function hallWarm(){ const h={w:14,d:9,hid:0,x:0,y:0,z:0,ry:0}, q=PSURF; for(const s of [h,{...h,w:10,d:7}]) for(const k in HALLG) if(k==='flags') for(let i=0;i<3;i++) HALLG.flags(s,i); else HALLG[k](k==='hook'?0.66:s); PSURF=q; }
