// ================= what shops sell and work with (edits159) =================
// Loaves, hams, fish, fruit, cloth, sacks and tools were balls, boxes and tubes in the town's own mesh. Now they are pieces drawn as a home's
// furniture is (furn.js). A trade sets the same things out on its shop's board and on its market stall (WARES), and works with what stands in
// the room behind (ROOMS). Things only a builder makes (an oven, a kiln, a forge, a loom) stay in the town's mesh, each one whole shape.
const CLOTHS=['#3f5f86','#8e3f3a','#a98a3c','#4f6f4a','#b0a58e','#6b4a6a'], HEMP='#b4b0a6';   // woad, madder, weld, green, undyed, orchil; an undyed sack
// a piece as it lies when it is turned over (rz about its own long way, then rx): its size then, and how far its foot is from the middle of what it lies on
function furnTip(p){ if(p._t) return p._t; const a=p.rx||0, b=p.rz||0, ca=Math.cos(a), sa=Math.sin(a), cb=Math.cos(b), sb=Math.sin(b), X=[cb,sb*ca,sb*sa], Y=[-sb,cb*ca,cb*sa], Z=[0,-sa,ca], lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9];
  for(let i=0;i<8;i++) for(let k=0;k<3;k++){ const v=X[k]*((i&1)-0.5)*p.s[0]+Y[k]*((i>>1)&1)*p.s[1]+Z[k]*((i>>2)-0.5)*p.s[2]; lo[k]=Math.min(lo[k],v); hi[k]=Math.max(hi[k],v); }
  return p._t={X,Y,Z,w:hi[0]-lo[0],h:hi[1]-lo[1],d:hi[2]-lo[2],o:[-(lo[0]+hi[0])/2,-lo[1],-(lo[2]+hi[2])/2]}; }
function furnTipped(m,p,c,n,ca,sa,k){ const T=furnTip(p), put=(i,V,f)=>{ m[i]=(V[0]*ca+V[2]*sa)*f; m[i+1]=V[1]*f; m[i+2]=(-V[0]*sa+V[2]*ca)*f; }; put(0,T.X,k[0]); put(4,T.Y,k[1]); put(8,T.Z,k[2]); m[12]+=T.o[0]*ca+T.o[2]*sa; m[13]+=T.o[1]; m[14]+=-T.o[0]*sa+T.o[2]*ca; }

// ---- shapes ----
const GOODG={}, goodG=k=>GOODG[k]||(GOODG[k]=GOOD_MAKE[k](wallShape()));
const GOOD_MAKE={
  // a dome of clay, 1.2 m across and 0.7 high
  dome(W){ W.turn([[0.6,0],[0.607,0.12],[0.585,0.28],[0.5,0.48],[0.34,0.62],[0.16,0.69],[0,0.705]],0,Math.PI*2,20); return W.geo('dome'); },
  // the front of an oven: a wall 0.84 wide and 0.44 high with a round mouth in it, 0.24 deep, its back at z 0
  mouth(W){ const hw=0.23, sp=0.12, ri=0.2, X=0.42, Yt=0.44, D=0.24, n=10, at=i=>{ const a=Math.PI*i/n; return [-hw*Math.cos(a),sp+ri*Math.sin(a)]; }, nm=i=>{ const a=Math.PI*i/n, x=Math.cos(a)/hw, y=-Math.sin(a)/ri, l=Math.hypot(x,y); return [x/l,y/l,0]; };
    for(let i=0;i<n;i++){ const p=at(i), q=at(i+1); W.face([[p[0],p[1],D],[q[0],q[1],D],[q[0],Yt,D],[p[0],Yt,D]],[0,0,1]); W.face([[p[0],p[1],D],[p[0],p[1],0],[q[0],q[1],0],[q[0],q[1],D]],[nm(i),nm(i),nm(i+1),nm(i+1)]); }
    for(const s of [-1,1]){ const a=s>0?hw:-X, b=s>0?X:-hw; W.face([[a,0,D],[b,0,D],[b,Yt,D],[a,Yt,D]],[0,0,1]); const J=[[s*hw,0,0],[s*hw,0,D],[s*hw,sp,D],[s*hw,sp,0]]; W.face(s>0?J:J.reverse(),[-s,0,0]); const O=[[s*X,0,D],[s*X,0,0],[s*X,Yt,0],[s*X,Yt,D]]; W.face(s>0?O:O.reverse(),[s,0,0]); }
    W.face([[-X,Yt,D],[X,Yt,D],[X,Yt,0],[-X,Yt,0]],[0,1,0]); return W.geo('mouth'); },
  // the bricks round that mouth, 2 cm proud of it
  ring(W){ const hw=0.23, sp=0.12, ri=0.2, n=9, D=0.24, e=0.262, at=(i,k)=>{ const a=Math.PI*i/n; return [-(hw+k)*Math.cos(a),sp+(ri+k)*Math.sin(a)]; };
    const brick=(p,q,Q,P)=>{ W.face([[p[0],p[1],e],[q[0],q[1],e],[Q[0],Q[1],e],[P[0],P[1],e]],[0,0,1]); const side=(a,b)=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; W.face([[a[0],a[1],D],[b[0],b[1],D],[b[0],b[1],e],[a[0],a[1],e]],[(b[1]-a[1])/l,-(b[0]-a[0])/l,0]); }; side(p,q); side(q,Q); side(Q,P); side(P,p); };
    for(let i=0;i<n;i++){ const g=0.07, a=i+g, b=i+1-g; brick(at(a,0.002),at(b,0.002),at(b,0.1),at(a,0.1)); }
    for(const s of [-1,1]) for(const y of [0.004,0.063]){ const x0=s>0?hw+0.002:-hw-0.1, x1=s>0?hw+0.1:-hw-0.002; brick([x0,y],[x1,y],[x1,y+0.053],[x0,y+0.053]); } return W.geo('ring'); },
  // a forge's hood: 1.34 by 0.9 at its foot, 0.5 by 0.4 where the flue takes over, 0.62 high
  hood(W){ const A=0.67, B=0.45, a=0.25, b=0.2, h=0.1, H=0.62; W.box(-A,A,0,h,-B,B,'t'); const s=(p,q,P,Q)=>{ const u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]], v=[P[0]-p[0],P[1]-p[1],P[2]-p[2]], n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], l=Math.hypot(...n); W.face([p,q,Q,P],n.map(x=>x/l)); };
    s([-A,h,B],[A,h,B],[-a,H,b],[a,H,b]); s([A,h,-B],[-A,h,-B],[a,H,-b],[-a,H,-b]); s([A,h,B],[A,h,-B],[a,H,b],[a,H,-b]); s([-A,h,-B],[-A,h,B],[-a,H,-b],[-a,H,b]); return W.geo('hood'); },
  // a gown on a stand, from its hem to its neck
  gown(W){ W.turn([[0.35,0],[0.345,0.03],[0.26,0.34],[0.18,0.64],[0.155,0.74],[0.185,0.92],[0.2,1.02],[0.17,1.13],[0.085,1.19],[0.065,1.2]],0,Math.PI*2,18); return W.geo('gown'); },
  // staves set up in a ring, not yet a tub: 0.7 high, open above
  staves(W){ W.turn([[0.29,0],[0.335,0.35],[0.32,0.7],[0.295,0.7],[0.31,0.35],[0.27,0.04],[0,0.04]],0,Math.PI*2,14); return W.geo('staves'); },
  hoop(W){ W.turn([[1,-0.5],[1,0.5]],0,Math.PI*2,14); return W.geo('hoop'); },
  // two millstones, the lower and the runner that turns on it
  under(W){ W.turn([[0.41,0],[0.43,0.02],[0.43,0.28],[0.41,0.3],[0,0.31]],0,Math.PI*2,22); return W.geo('under'); },
  runner(W){ W.turn([[0,0],[0.35,0],[0.37,0.02],[0.37,0.12],[0.34,0.15],[0.12,0.13],[0.07,0.06],[0,0.06]],0,Math.PI*2,22); return W.geo('runner'); },
  // a length of cloth hung over a rail, 1 m long, 0.44 wide, in soft folds
  length(W){ const n=12, w=0.44, z=x=>0.016*Math.sin(x*31)+0.007*Math.sin(x*67+1), d=x=>(z(x+1e-3)-z(x-1e-3))/2e-3; for(let i=0;i<n;i++){ const a=-w/2+w*i/n, b=a+w/n, N=x=>{ const l=Math.hypot(1,d(x)); return [-d(x)/l,0,1/l]; }, M=v=>v.map(q=>-q), y=x=>-1+0.006*Math.sin(x*31);
      W.face([[a,y(a),z(a)+0.006],[b,y(b),z(b)+0.006],[b,0,z(b)*0.4+0.006],[a,0,z(a)*0.4+0.006]],[N(a),N(b),N(b),N(a)]); W.face([[b,y(b),z(b)-0.006],[a,y(a),z(a)-0.006],[a,0,z(a)*0.4-0.006],[b,0,z(b)*0.4-0.006]],[M(N(b)),M(N(a)),M(N(a)),M(N(b))]); W.face([[a,y(a),z(a)-0.006],[b,y(b),z(b)-0.006],[b,y(b),z(b)+0.006],[a,y(a),z(a)+0.006]],[0,-1,0]); } return W.geo('length'); },
  // a hide as it is hung up by its hind legs, 1 m high
  hide(){ const P=[[-0.33,1],[-0.24,0.86],[-0.27,0.7],[-0.34,0.52],[-0.33,0.34],[-0.42,0.2],[-0.36,0.13],[-0.24,0.2],[-0.12,0.13],[-0.07,0],[0.05,0.02],[0.12,0.14],[0.25,0.19],[0.37,0.11],[0.43,0.19],[0.33,0.35],[0.35,0.53],[0.27,0.71],[0.25,0.87],[0.34,0.99],[0.22,1],[0.08,0.9],[-0.07,0.91],[-0.21,1.0]], g=new THREE.ExtrudeGeometry(new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1]))),{depth:0.012,bevelEnabled:false}); g.translate(0,-1,-0.006); if(!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); g.deleteAttribute('uv'); g.userData.clayI=g; g.userData.hk=strHash('hide')%1e6+1e6; return g; },
  // a heap: of hay, of grain, of coals
  heap(){ const g=new THREE.SphereGeometry(1,13,6,0,Math.PI*2,0,Math.PI/2), p=g.attributes.position, n=13+1; for(let i=0;i<p.count;i++){ const u=i%n%13, v=Math.floor(i/n), k=v===0?1:1+0.16*(hash2(u,v,77)-0.5)-(v===6?0:0.05*(u%3-1)); p.setXYZ(i,p.getX(i)*k,p.getY(i)*(v===0?1:k),p.getZ(i)*k); } g.computeVertexNormals(); g.deleteAttribute('uv'); g.userData.clayI=g; g.userData.hk=strHash('heap')%1e6+1e6; return g; }
};

// ---- the hand that sets things out ----
const LIE={rx:Math.PI/2}, FLAT={rz:Math.PI/2}, QT=Math.PI/2, HUNG={links:{rx:Math.PI}};   // on its back, on its side; a string of sausages hangs by its middle
// at: the middle of what they stand on ([x, y, z]); on() lays a thing there, over() on another thing, hang() from a rail (rail: [height of
// its underside, how far before the middle]); bit() is a part of the town's mesh. out: they stand in the open (furnTick, furnShader)
function goodsKit(o,at,rail,out){
  const L=[], B=[], W=[], big=s=>Math.max(...s)>=0.24, mine=(k,x,z,ry,s,m)=>{ const p=furnAdd(L,k,0,at[0]+x,at[2]+z,ry||0,s===undefined?1:s,Object.assign({y:at[1]},m)); if(out) p.out=1; if(!big(p.s)) p.sm=1; return p; };
  const S={L,B,W,V:n=>furnDice(o,n), cloth:n=>CLOTHS[Math.floor(furnDice(o,1200)*6+n)%6], clay:n=>CLAYS[Math.floor(furnDice(o,1201)*5+n)%5],
    on:mine,
    over(q,k,up,x,z,ry,s,m){ const p=furnOn(L,q,k,up,x||0,z||0,ry||0,s===undefined?1:s,m); if(out) p.out=1; if(big(p.s)) p.sm=undefined; p.shelf=p.y; return p; },
    hang(k,x,s,m){ return S.under(mine,k,x,rail[1],rail[0],s,m); },
    // a thing hung under y0 by a cord 5 cm long (cord: [the height of its foot, how long, where it is]); onions nine to a string (str: [where, from what height])
    under(add,k,x,z,y0,s,m){ const e=y0-0.05; if(k==='onions'){ for(let j=0;j<9;j++){ const a=j*2.0944+Math.floor(j/3)*1.05, p=add('onion',x+0.043*Math.cos(a),z+0.043*Math.sin(a),a,1); p.y=e-0.12-Math.floor(j/3)*0.088-p.s[1]; Object.assign(p,{cord:[p.y+p.s[1],0,p.x,p.z],shelf:p.y,sm:1}); if(!j) p.str=[p.x-0.043*Math.cos(a),p.z-0.043*Math.sin(a),e+0.053]; } return; }
      const p=add(k,x,z,0,s,Object.assign({},HUNG[k],m)); p.y=e-furnTip(p).h; p.cord=[e,0.055,p.x,p.z]; p.shelf=p.y; return p; },
    bit(g,x,y,z,ry,sx,sy,sz,c,sf,rx){ B.push([typeof g==='string'?goodG(g):g,at[0]+x,at[1]+y,at[2]+z,ry||0,sx,sy,sz,c,sf,rx]); },
    // a basket of fruit on a bed of straw, heaped up
    fruit(q,k,s,nx,nz){ const S0=FSZ[k], a=S0[0]*s*0.985, c=S0[2]*s*0.985, h=S0[1]*s, y=0.072; S.bit(CGEO.fbox,q.x-at[0],q.y-at[1]+0.047,q.z-at[2],q.ry,q.s[0]*0.7,0.05,q.s[2]*0.7,'#b89a5c',5);
      for(const e of [0,1]) for(let i=0;i<nx-e;i++) for(let j=0;j<nz-e;j++) S.over(q,k,y+e*h*(k==='pears'?0.6:0.66),(i-(nx-1-e)/2)*a,(j-(nz-1-e)/2)*c,furnDice(o,1210+i*7+j*3+e)*6.283,s,{pile:1,sm:1}); },
    // things lying in rows, each row in the hollows of the one below
    rows(k,x,n,w,h,m,s,z){ for(let r=0;r<n;r++) for(let i=0;i<n-r;i++) mine(k,x+(i-(n-1-r)/2)*w,z||0,(furnDice(o,1230+r*5+i)-0.5)*0.05,s===undefined?1:s,Object.assign({y:at[1]+r*h,pile:1},m)); } };
  return S; }

// ---- what each trade sets out ----

const WARES={
  butcher(S){ const a=S.on('board',-0.55,0,0.05,1.25), b=S.on('board',0.06,0.02,-0.06,1.1); S.over(a,'ham',a.s[1],0,0,QT,1,LIE); S.over(b,'ham',b.s[1],0,0,-QT,0.88,LIE); S.on('links',0.45,0,0.3,0.95,LIE); S.on('links',0.7,0.02,-0.2,0.95,LIE);
    S.hang('ham',-0.62,0.95); S.hang('links',-0.32); S.hang('links',-0.08,0.9); S.hang('ham',0.2,0.85); S.hang('links',0.48); S.hang('ham',0.7,0.9); },
  baker(S){ const q=S.on('basket',-0.62,0,0.04,1.2), b=S.on('board',0.58,0,-0.04,1.2); for(const z of [-0.076,0.076]) S.over(q,'loaf',0.025,0,z,z*2,0.9,{pile:1}); S.over(q,'loaf',0.096,0.01,0,0.7,0.9,{pile:1});
    S.rows('long',-0.06,3,0.162,0.086,{},1); for(const y of S.L) if(y.k==='long') y.ry+=QT;
    S.over(b,'loaf',b.s[1],-0.13,0,QT+0.1,1); S.over(b,'loaf',b.s[1],0.06,0.02,QT-0.15,0.95); S.over(b,'loaf',b.s[1],0.2,-0.02,QT+0.2,0.8,{pile:1}); },
  grocer(S){ const q=[1.05,1.2,1.3]; const B=[-0.64,0.24,0.66].map((x,i)=>S.on('basket',x,0,0.02*(i-1),FSZ.basket.map((v,k)=>v*q[k]*(i===2?0.98:1)))); S.fruit(B[0],'apple',0.8,3,3); S.fruit(B[1],'onion',0.95,4,3); S.fruit(B[2],'pears',0.86,2,2);
    for(let i=0;i<4;i++) S.on('cabbage',-0.21+(i%2?0.088:-0.088),i<2?-0.09:0.09,S.V(1240+i)*6.28,0.92); S.on('cabbage',-0.21,0,2.2,0.9,{y:S.L[0].y+0.082,pile:1});
    for(const x of [-0.6,0.62]) S.hang('herbs',x,0.62,{c:HERBS[x<0?0:1]}); for(const x of [-0.2,0.2]) S.hang('onions',x); },
  tailor(S){ for(let i=0;i<3;i++) S.on('bolt',i<2?-0.7+i*0.165:-0.6175,0,0,[0.158,0.6,0.154],Object.assign({c:S.cloth(i),pile:1},i===2?{y:S.L[0].y+0.128}:{},LIE)); for(const [x,n] of [[-0.2,2],[0.22,2],[0.64,1]]) for(let i=0;i<n;i++) S.on('fold',x,0,(i-0.5)*0.06,1,{c:S.cloth(3+i+Math.round(x*5)),y:S.L[0].y+i*0.1225,pile:1});
    for(const x of [-0.55,0.05,0.6]) S.bit('length',x,S.rail,S.rz,0,1,0.62,1,S.cloth(Math.round(x*4)+5),0); },
  library(S){ S.on('books',-0.7,0.02,0.08); S.on('books',-0.44,-0.02,-0.05); S.on('books',-0.1,0.02,0.3,1,FLAT); S.on('books',0.22,0,-0.2,1,FLAT); S.on('candle',0.48,0.05,0,0.9); S.on('books',0.72,0,-0.06); },
  school(S){ S.on('books',-0.66,0,0.05); S.on('books',-0.3,0.02,0.25,1,FLAT); S.on('books',0.02,0,-0.3,0.95,FLAT); S.on('candle',0.3,0,0,0.9); S.on('bowl',0.5,0.04,0,1.4); S.on('books',0.72,0,-0.05); },
  tavern(S){ const b=S.on('board',0.34,0,0.03,1.3); S.on('jug',-0.7,0,0.4,1,{c:S.clay(0)}); S.on('jug',-0.46,-0.02,2.1,0.9,{c:S.clay(1)}); for(const [x,z] of [[-0.24,-0.06],[-0.08,0.08],[0.72,0.05]]) S.on('goblet',x,z,x*9,0.92); S.over(b,'cheese',b.s[1],0.1,0,0.2,0.85); S.over(b,'loaf',b.s[1],-0.17,0,QT,0.95); },
  smith(S){ for(let i=0;i<6;i++) S.on('shoe',-0.73+(i%3)*0.17,i<3?-0.12:0.1,(S.V(1250+i)-0.5)*0.9,1.05); S.on('hammer',-0.18,0,0.12,1.05,LIE); S.on('hammer',0,0.01,-0.1,0.9,LIE); S.on('pan',0.32,0,0.1); S.on('pot',0.7,0,0.3,0.95); for(let i=0;i<4;i++) S.hang('shoe',-0.5+i*0.3,1.1,LIE); },
  carpenter(S){ for(let i=0;i<3;i++) S.bit(CGEO.fbox,-0.6+(i-1)*0.17,0.017,0,(i-1)*0.02,0.15,0.03,0.6,i%2?'#c79a62':'#b98a52',2); S.bit(CGEO.fbox,-0.6,0.049,0.02,0.35,0.16,0.03,0.56,'#c39458',2); S.on('saw',-0.18,0,0.03,1,FLAT); S.on('hammer',0.06,0.02,-0.15,1,LIE); const b=S.on('bowl',0.24,-0.1,0,1.5); S.on('bowl',0.27,0.13,1,1.2); S.on('stool',0.62,0,0.12,0.95); },
  potter(S){ S.on('jar',-0.72,-0.06,0,1,{c:S.clay(0)}); S.on('jug',-0.48,-0.08,0.5,1,{c:S.clay(1)}); S.on('crock',-0.15,-0.05,0.05,0.5); S.on('fpot',0.19,-0.06,0,1); S.on('jar',0.47,-0.08,1.5,0.95,{c:S.clay(2)}); S.on('jug',0.7,-0.06,2.3,1.05,{c:S.clay(4)}); for(const x of [-0.6,-0.4,0.34,0.56]) S.on('bowl',x,0.2,x*7,1.25); },
  weaver(S){ for(const [x,n] of [[-0.66,2],[-0.24,1],[0.2,2],[0.64,1]]) for(let i=0;i<n;i++) S.on('fold',x,0,(i-0.5)*0.05,1,{c:S.cloth(i*2+Math.round(x*4)+4),y:S.top+i*0.1225,pile:1});
    for(const x of [-0.56,0,0.56]) S.bit('length',x,S.rail,S.rz,0,1.05,0.66,1,S.cloth(Math.round(x*3)+3),0); },
  apothecary(S){ for(let i=0;i<5;i++) S.on(i===2?'jug':'jar',-0.75+i*0.175,-0.1,i*1.4,0.62,{c:['#3f6b52','#6b4a6a','#a98a3c','#3f5f86','#8c5d42'][i]}); S.on('bowl',-0.6,0.14,0,1.5); S.on('goblet',-0.3,0.14,1,0.8); S.on('pot',0.28,0,0.2,0.85); S.on('crock',0.62,0,0.1,0.42); for(let i=0;i<5;i++) S.hang('herbs',-0.68+i*0.34,0.6,{c:HERBS[i%3],ry:i*1.3}); },
  chandler(S){ for(let i=0;i<5;i++) S.on('tapers',-0.76+(i%3)*0.1+(i>2?0.05:0),i>2?0.08:-0.06,i*1.1); S.rows('tapers',-0.24,3,0.07,0.052,LIE,1); S.on('candle',0.12,-0.04,0); S.on('candle',0.32,0.05,1,0.85); S.on('lantern',0.64,0,0.2,0.85); for(let i=0;i<7;i++) S.hang('tapers',-0.69+i*0.23,1.05); },
  cooper(S){ S.on('bucket',-0.66,0,0.2); S.on('bucket',-0.25,-0.02,-0.3,0.92); S.on('barrel',0.15,0,0.4,0.46); S.on('barrel',0.47,0.02,1.2,0.34); S.on('bucket',0.74,0,0.1,0.72); S.on('bowl',0.46,0.02,0,1.3,{y:S.top+0.286}); },
  cobbler(S){ for(let i=0;i<5;i++) S.on('boots',-0.69+i*0.345,i%2?0.02:-0.02,(S.V(1260+i)-0.5)*0.5,[1,0.92,1.04,0.88,0.97][i]); },
  fishmonger(S){ S.bit(CGEO.fbox,0,0.022,0,0,1.7,0.04,0.58,'#6f787c',0); const q=S.top+0.042; for(let i=0;i<6;i++) S.on('fish',-0.74+i*0.128,(S.V(1270+i)-0.5)*0.03,QT*(i%2?1:-1)+(S.V(1280+i)-0.5)*0.14,0.92+S.V(1290+i)*0.16,{y:q}); for(let i=0;i<3;i++) S.on('fish',0.23,-0.17+i*0.145,(S.V(1300+i)-0.5)*0.12+(i%2?3.14:0),1,{y:q}); S.on('bucket',0.64,0,0.4,0.72,{y:q}); for(let i=0;i<5;i++) S.hang('fish',-0.6+i*0.3,0.95,{rz:QT,ry:QT}); },
  pieshop(S){ const b=S.on('board',0.3,0,0.04,1.2); for(let i=0;i<3;i++) S.on('pie',-0.71+i*0.285,i%2?0.03:-0.02,S.V(1310+i)*6.28); S.over(b,'pie',b.s[1],0,0,1.1); S.on('loaf',0.735,-0.1,0.2); S.on('loaf',0.735,0.1,-0.15,0.95); S.on('pie',-0.57,0,0.6,1,{y:S.top+0.079,pile:1}); },
  barber(S){ S.on('pan',-0.58,0,0.05); for(let i=0;i<3;i++) S.on('jar',-0.22+i*0.17,-0.06,i*2,0.64,{c:['#a59a82','#3f6b52','#8e3f3a'][i]}); S.on('goblet',0.34,0,1,0.9); for(let i=0;i<3;i++){ const x=0.52+i*0.11; S.bit(CGEO.fbox,x,0.007,-0.06,0,0.03,0.008,0.15,'#aeb4bc',0.3); S.bit(CGEO.fbox,x,0.012,0.085,0,0.024,0.018,0.13,'#4a3426',2); } S.on('bowl',-0.1,0.16,0,1.1); },
  jeweller(S){ S.bit(CGEO.fbox,0,0.008,0,0,1.6,0.012,0.54,'#33406a',0); const y=S.top+0.0145; S.on('goblet',-0.68,0.02,0,1,{y}); S.on('goblet',-0.48,-0.08,2,0.85,{y}); const p=S.on('plate',0.42,0,0,1,{y}); S.on('candle',0.7,-0.02,0,0.85,{y}); S.over(p,'goblet',p.s[1]*0.5,0,0,1,0.7);
    for(let i=0;i<10;i++) S.bit(CGEO.torus,-0.24+(i%5)*0.09,0.0215,i<5?-0.07:0.05,0,0.019,0.019,0.019,i%3===1?'#c9ced6':'#d9a93a',0.3,QT); },
  miller(S){ for(let i=0;i<3;i++) S.on('sack',-0.68+i*0.27,i%2?0.03:-0.03,(S.V(1320+i)-0.5)*0.8,0.52+i*0.02,{c:HEMP}); for(const [x,c] of [[0.2,'#e6d9ba'],[0.5,'#c9a45c']]){ S.on('bowl',x,0,0,[0.27,0.1,0.27]); S.bit('heap',x,0.07,0,x*4,0.108,0.05,0.108,c,0); } S.on('bowl',0.74,0.06,0,1.3); },
  stable(S){ for(let i=0;i<4;i++) S.on('shoe',-0.73+(i%2)*0.17,i<2?-0.12:0.1,(S.V(1330+i)-0.5)*0.8,1.1); S.on('bucket',-0.25,0,0.3,0.9); const q=S.on('basket',0.18,0,0.05,FSZ.basket.map((v,k)=>v*[1.05,1.2,1.3][k])); S.fruit(q,'apple',0.8,3,3); for(let i=0;i<2;i++) S.on('fold',0.62,0,i*0.08,1,{c:['#63523f','#74473d'][i],y:S.top+i*0.1225,pile:1}); for(let i=0;i<3;i++) S.hang('shoe',-0.4+i*0.4,1.1,LIE); }
};
function setOut(o,K,at,rail){ const S=goodsKit(o,at,rail,true); S.top=at[1]; S.rail=rail[0]-0.004-at[1]; S.rz=rail[1]; (WARES[K]||WARES.grocer)(S); for(const p of S.L) p.fr=clamp(Math.max(...p.s)*130,24,58)**2; return S; }   // (fr: how far off it is still drawn, squared)
const boardSet=h=>h._go||(h._go=signOn(setOut(h,h.shop,[shopX(h),0.97,h.d/2+0.33],[2.245,0.19]),h));
const stallSet=s=>s._go&&s._gk===s.kind?s._go:(s._gk=s.kind,s._go=setOut(s,s.kind||'grocer',[0,0.91,0.255],[2.025,0.245]));
const wares=h=>boardSet(h).L, stallWares=s=>stallSet(s).L;
// its parts in the town's mesh: cords, straw, the slab, lengths of cloth
function goodsBits(S,B,put){ const PS=PSURF; const tie=(x,z,y0,y1)=>{ PSURF=0; put(B,CGEO.fbox,x,(y0+y1)/2,z,0,0.012,y1-y0,0.012,'#4a3c2c'); }; for(const p of S.L){ if(p.str) tie(p.str[0],p.str[1],p.str[2]-0.38,p.str[2]); if(p.cord&&p.cord[1]) tie(p.cord[2],p.cord[3],p.cord[0]-0.022,p.cord[0]+0.053); } for(const [g,x,y,z,ry,sx,sy,sz,c,sf,rx] of S.B){ PSURF=sf; put(B,g,x,y,z,ry,sx,sy,sz,c,undefined,rx); } PSURF=PS; }

// Over its front, for those who can't read, hangs the trade's own thing, carved larger than life, from an iron arm between the awning and the
// door: [which piece, how large, how it is turned, its hooks (how far across, how far along, how deep under its top), two of it back to back]
const SIGNS=(()=>{ const side={rx:QT,ry:QT}, two=(z,a,b)=>[[0,-z,a],[0,z,b===undefined?a:b]]; return {
  butcher:['ham',0.96,{ry:QT},[[0,0.025,0.012]]],baker:['loaf',1.8,side,two(0.12,0.02,0.036),1],grocer:['apple',3.9,{},[[0,0.01,0.022]]],tailor:['gown',0.37],library:['books',1.75,{},two(0.08,0.004)],school:['books',1.75,{},two(0.08,0.004)],
  tavern:['barrel',0.5,{},two(0.1,0.018)],smith:['anvil',0.85,{ry:QT},two(0.17,0.004)],carpenter:['saw',0.95,{},two(0.16,0.013,0.028)],potter:['jug',1.28,{},two(0.036,0.004)],weaver:['bolt',0.9,LIE,two(0.22,0.004)],apothecary:['jar',1.4,{},two(0.108,0.004)],
  chandler:['tapers',1.7,{},[[0,0,0.021]]],cooper:['bucket',0.8,{},[[0,0,0.009]]],cobbler:['boots',1.5,{},[[-0.109,-0.171,0.004],[0.109,-0.171,0.004]]],fishmonger:['fish',1.65,side,two(0.12,0.085,0.045)],pieshop:['pie',1.55,side,two(0.09,0.05),1],
  barber:['pole',1],jeweller:['goblet',1.6,{},two(0.114,0.004)],miller:['sack',0.68,{},[[0,0,0.068]]],stable:['shoe',2.7,{rx:-QT,ry:QT},two(0.12,0.026)]}; })();
// how high the underside of a one-storey house's eave is, t metres out from its front wall (its roof: homeParts, prismGeo)
const eaveUnder=(h,t)=>{ const u=Math.min(1,(h.d/2+t)/(0.575*(h.d+0.66))); return HOUSE_G-0.13+Math.min(h.d*0.55+0.4,4.6)*(Math.pow(1-u,1.32)-0.075*Math.pow(u,6)-0.04); };
function signOn(S,h){
  const [k,s0,m,K,twin]=SIGNS[h.shop]||SIGNS.tavern, x=(shopX(h)+h.doorX+0.08)/2, fz=h.d/2, z=fz+0.47, out=h.style==='timber'?0.066:0.022, y=Math.min(2.46,eaveUnder(h,0.84)-0.075), iron='#2e2e32', made=!FSZ[k], top=y-0.0175-0.055;
  const H0=k==='gown'?1.2*s0:made?0.445:furnTip(Object.assign({},m,{s:FSZ[k].map(v=>v*s0)})).h, f=Math.min(1,(top-1.86)/H0), s=s0*f, H=H0*f;   // (no lower than one can walk under)
  const bit=(g,X,Y,Z,ry,sx,sy,sz,c,sf,rx)=>{ const b=[g,X,Y,Z,ry,sx,sy,sz,c,sf,rx]; b.sign=1; S.B.push(b); return b; };
  // a rod from a to b (an fbox stood on end, leant over and turned)
  const rod=(a,b,t)=>{ const d=[0,1,2].map(i=>b[i]-a[i]), l=Math.hypot(...d); return bit(CGEO.fbox,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(d[0],d[2]),t,l,t,iron,0.3,Math.acos(clamp(d[1]/l,-1,1))); };
  bit(CGEO.fbox,x,y-0.075,fz+out/2-0.002,0,0.07,0.25,out,iron,0.3); bit(CGEO.fbox,x,y,fz+0.38+out/2,0,0.035,0.035,0.78-out,iron,0.3); rod([x,y-0.155,fz+out-0.006],[x,y-0.008,fz+0.165],0.022); bit(CGEO.torus,x,y+0.004,fz+0.795,QT,0.03,0.03,0.03,iron,0.3);
  if(k==='gown') bit(goodG('gown'),x,top-H,z,0,s,s,s,S.cloth(2),0);
  else if(made){ for(let i=0;i<5;i++) bit(CGEO.cyl,x,top-(0.0725+i*0.075)*f,z,0,0.055,0.075*f,0.055,i%2?'#f2ece0':'#c0403a',0); for(const e of [0.018,0.427]) bit(CGEO.cyl,x,top-e*f,z,0,0.036,0.036*f,0.036,'#d9a93a',0.3); }
  else { const c={jug:S.clay(1),jar:'#3f6b52',bolt:S.cloth(2),sack:HEMP}[k], q=n=>furnAdd(S.L,k,0,x,z,0,s,Object.assign({c,out:1,sign:1,fr:3364},m,n)), t=FSZ[k][1]*s/2-0.002, L=twin?[q({x:x+t}),q({x:x-t,ry:-QT})]:[q()]; for(const p of L) p.shelf=p.y=top-H; }
  // its hooks: straight down where they are far apart, together at the arm where they are near
  for(const [dx,dz,e] of K||[[0,0,0]]){ const b=[x+dx*f,top-e*f-0.004,z+dz*f]; rod([x,y-0.012,z+(Math.abs(dz)>0.115||!K||K.length<2?dz*f:0)],b,0.011).hook=b; }
  return S; }
// sacks beside a house or a mill: three stand and one lies before them, each on its own ground
function sackSet(o){ if(o._go) return o._go; const S={L:[]}, ry=o.ry||0, c=Math.cos(ry), n=Math.sin(ry), y0=groundAt(o.x,o.z), V=i=>furnDice(o,1700+i)-0.5; o._gf={x:o.x,y:y0,z:o.z,ry};
  const add=(x,z,a,s,m)=>{ const p=furnAdd(S.L,'sack',0,x,z,a,s,Object.assign({c:HEMP,out:1},m)); p.y=groundAt(o.x+x*c+z*n,o.z-x*n+z*c)-y0-0.015; p.fr=2704; return p; };
  add(-0.55,-0.14,V(0)*0.6,1); add(-0.06,-0.18,Math.PI+V(1)*0.6,0.94); add(0.44,-0.13,V(2)*0.6,1.03); add(V(3)*0.5,0.31,QT+V(4)*0.3,0.96,LIE); return o._go=S; }

// ---- the room behind: from its window back 2.75 m, from the wall 2.65 m along; the keeper stands within a metre of the board ----
const ROOMS={
  butcher(S){ S.block(0.66,-1.62,0.27,0.72); S.bit(CGEO.fbox,0.7,S.F+0.79,-1.6,0.5,0.012,0.16,0.11,'#aeb4bc',0.3); S.bit(CGEO.fbox,0.7,S.F+0.8,-1.6,0.5,0.024,0.026,0.36,'#5a3f2a',2);
    const t=S.at('table',0.02,-2.42,0,[1.45,0.8,0.58]), b=S.over(t,'board',0.8,-0.35,0,0.05,1.3); S.over(b,'ham',b.s[1],0,0,QT,1,LIE); S.over(t,'pan',0.8,0.3,0,0.2); S.at('barrel',1.08,-2.36,0.3,0.84); S.rail2(-0.8,1.1,-1.95,2.66); for(const [k,x] of [['ham',-0.6],['links',-0.25],['ham',0.1],['links',0.42],['links',0.62],['ham',0.92]]) S.hung(k,x,-1.95,2.64); },
  baker(S){ S.oven(0.52,-2.02); S.at('sack',-0.7,-2.54,0.2,0.98,{c:HEMP}); S.at('sack',-0.72,-2.12,-0.15,0.92,{c:HEMP}); const t=S.at('table',-0.665,-1.45,QT,[0.92,0.78,0.56]), b=S.over(t,'board',0.78,-0.16,0,0.04,1.1); S.over(b,'long',b.s[1],0,0,0.1,0.95); S.over(t,'bowl',0.78,0.27,0.05,0,2); },
  grocer(S){ const a=S.at('crate',-0.68,-2.28,0,[0.527,0.46,0.86]), b=S.at('crate',0.12,-2.44,QT,[0.527,0.46,0.95]), c=S.at('barrel',1.02,-2.36,0.7,0.88), q=S.over(b,'basket',0.462,0,0,0.05,FSZ.basket.map((v,k)=>v*[1.05,1.2,1.3][k])); for(const z of [-0.22,0,0.22]) S.over(a,'cabbage',0.462,(z>0?1:-1)*0.05,z*1.05,z*9); S.fruit(q,'apple',0.8,3,3); S.over(c,'basket',0.84*0.88,0,0,0.3,1.0); S.at('sack',0.62,-1.75,0.3,0.95,{c:HEMP}); for(const x of [-0.5,0.1,0.7]) S.hung('onions',x,-1.55,2.88); },
  tailor(S){ const c=S.at('shelves',-0.75,-1.76,QT,[1.30,1.95,0.42]); for(let i=0;i<5;i++) for(let j=0;j<3;j++) S.over(c,'fold',CUP_Y[i+1],-0.375+j*0.375,0,(S.V(1400+i*3+j)-0.5)*0.05,[0.35,0.128,0.26],{c:S.cloth(i*2+j)});
    const t=S.at('table',0.42,-2.43,0,[1.3,0.78,0.56]); S.over(t,'bolt',0.78,-0.28,0,0,1,Object.assign({c:S.cloth(2)},FLAT)); S.over(t,'fold',0.78,0.35,0,0.1,1,{c:S.cloth(1)}); S.gown(0.8,-1.62,S.cloth(0)); },
  library(S){ for(const s of [-1,1]){ const [za,z1]=libCase(S.h,s), z0=Math.abs(hearthX(S.h)-s*(S.h.w/2-0.5))<1.12?-S.h.d/2+1.25:za, n=Math.max(1,Math.floor((z1-z0)/1.27)), w=Math.min(1.37,(z1-z0)/n-0.01); for(let i=0;i<n;i++){ const c=S.pure('shelves',s*(S.h.w/2-0.5),z0+(i+0.5)*(z1-z0)/n,-s*QT,[w,2.3,0.42]), k=2.3/1.95, u=w*0.442-0.11;
        for(let b=0;b<6;b++) for(let j=0;j<5;j++){ const v=S.V(1420+i*31+b*7+j+(s>0?500:0)); if(v<0.16) continue; const f=v>0.86, x=-u+j*u/2; if(f) S.over(c,'books',CUP_Y[b]*k,x,0.02,0.1*(v-0.9),[0.2,0.176,0.15],FLAT); else S.over(c,'books',CUP_Y[b]*k,x,0.02,(v-0.5)*0.12,[0.18,0.232,0.16]); } } }
    const d=S.pure('desk',0.2,-0.4,0,[1.2,0.78,0.68]); d.top=d.y+0.78; d.fx=1; S.over(d,'books',0.78,-0.36,-0.1,0.15); S.over(d,'books',0.78,0.02,0.05,0.3,1,FLAT); S.over(d,'candle',0.78,0.38,-0.05,0); S.pure('chair',0.2,0.32,Math.PI,0.96); },
  school(S){ for(let r=0;r<2;r++) for(const s of [-1,1]){ const t=S.pure('table',s*0.9,-0.75+r*1.1,0,[1.2,0.62,0.4]); t.top=t.y+0.62; t.fx=1; S.pure('table',s*0.9,-0.36+r*1.1,0,[1.16,0.4,0.27]); S.over(t,'books',0.62,-0.34*s,0,0.1*s,0.8,FLAT); if(r) S.over(t,'candle',0.62,0.3*s,0,0,0.8); } },
  tavern(S){ const Y=S.F; const Zb=-1.27; S.bit(CGEO.fbox,0.07,Y+0.46,Zb,0,1.98,0.92,0.44,'#6e5238',2); S.bit(CGEO.fbox,0.07,Y+0.06,Zb+0.215,0,2.0,0.12,0.03,'#4f3826',2); for(const x of [-0.6,0.07,0.74]) S.bit(CGEO.fbox,x,Y+0.5,Zb+0.227,0,0.09,0.76,0.02,'#5a4230',2); S.bit(CGEO.fbox,0.07,Y+0.955,Zb,0,2.04,0.07,0.58,'#8a6744',2); S.solid(0.07,Zb,1.02,0.29,Y+0.99); const y=Y+0.99, on=(k,x,z,ry,s,m)=>S.pure(k,S.cx+x,S.fz+Zb+z,ry,s,Object.assign({y,shelf:y},m));
    on('jug',-0.72,0,0.5,1,{c:S.clay(0)}); on('goblet',-0.44,-0.08,1,0.9); on('goblet',-0.28,0.08,2,0.9); const b=on('board',0.12,0,0.04,1.15); S.over(b,'cheese',b.s[1],0,0,0.4,0.85); on('candle',0.52,-0.08,0,0.9); on('jug',0.8,0.02,2,0.92,{c:S.clay(1)}); },
  smith(S){ S.forge(-0.28,-2.2); S.block(0.76,-1.62,0.25,0.42); const a=S.on('anvil',0.76,-1.62,0.25,1,{y:S.F+0.42}); a.shelf=a.y; S.over(a,'hammer',0.256,-0.02,0,QT+0.3,0.9,LIE); S.at('barrel',0.98,-2.38,0.5,0.84); S.at('bucket',0.24,-1.42,0.4,0.9); },
  carpenter(S){ const t=S.at('table',0.4,-1.62,0,[1.6,0.82,0.6]); S.over(t,'saw',0.82,-0.35,0,QT+0.1,1,FLAT); S.over(t,'hammer',0.82,0.2,0.02,0.4,1,LIE); S.over(t,'bowl',0.82,0.58,-0.05,0,1.4); for(let i=0;i<8;i++) S.bit(CGEO.fbox,0.62+(i%2?0.012:0),S.F+0.03+Math.floor(i/2)*0.064,-2.48+(i%2?0.13:-0.13),(S.V(1500+i)-0.5)*0.02,1.42+S.V(1510+i)*0.09,0.05,0.24,i%3?'#b98a52':'#c79a62',2); S.solid(0.62,-2.48,0.76,0.26,S.F+0.27); S.at('chair',-0.56,-2.34,0.5,0.95); S.at('stool',-0.7,-1.5,0.1,1); },
  potter(S){ const c=S.at('shelves',-0.75,-1.76,QT,[1.30,1.95,0.42]); for(let i=0;i<5;i++) for(let j=0;j<4;j++){ const v=S.V(1520+i*4+j), x=-0.42+j*0.28, k=i===4?1:0.92; if(v<0.4) S.over(c,'jar',CUP_Y[i+1],x,0,v*9,0.66*k,{c:S.clay(j+i)}); else if(v<0.72) S.over(c,'jug',CUP_Y[i+1],x,0,v*20,0.62*k,{c:S.clay(j+i*2)}); else S.over(c,'fpot',CUP_Y[i+1],x,0,v*9,0.82); }
    S.bit(CGEO.cyl,0.06,S.F+0.05,-1.5,0,0.36,0.1,0.36,'#6e5238',2); S.bit(CGEO.cyl8,0.06,S.F+0.34,-1.5,0,0.045,0.6,0.045,'#5a4230',2); S.bit(CGEO.cyl,0.06,S.F+0.655,-1.5,0,0.19,0.05,0.19,'#7d6248',2); const j=S.on('jug',0.06,-1.5,0,0.85,{y:S.F+0.68,c:'#8c5d42'}); j.shelf=j.y; S.solid(0.06,-1.5,0.34,0.34,S.F+0.7); S.at('stool',0.0,-2.3,0.2,1); S.kiln(0.92,-2.2); },
  weaver(S){ const X=0.42, Z=-2.2, Y=S.F, wd='#6e5238', wc=S.cloth(1); for(const s of [-0.6,0.6]){ S.bit(CGEO.fbox,X+s,Y+0.9,Z-0.25,0,0.09,1.8,0.09,wd,2); S.bit(CGEO.fbox,X+s,Y+0.45,Z+0.25,0,0.09,0.9,0.09,wd,2); S.bit(CGEO.fbox,X+s,Y+0.62,Z,0,0.06,0.09,0.5,wd,2); S.bit(CGEO.fbox,X+s,Y+0.2,Z,0,0.06,0.08,0.5,wd,2); }
    S.bit(CGEO.fbox,X,Y+1.76,Z-0.25,0,1.3,0.07,0.075,wd,2); S.bit(CGEO.cyl8,X,Y+0.84,Z+0.25,QT,0.05,1.13,0.05,'#8a6744',2,QT); S.bit(CGEO.cyl8,X,Y+1.32,Z-0.25,QT,0.045,1.13,0.045,'#8a6744',2,QT);
    S.bit(CGEO.fbox,X,Y+1.12,Z,0,0.96,0.008,0.66,'#d8cdb4',0,0.757); S.bit(CGEO.fbox,X,Y+0.9573,Z+0.1722,0,0.98,0.021,0.24,wc,0,0.757); S.solid(X,Z,0.66,0.32,Y+1.7); S.at('wheel',-0.62,-1.58,0.25,1); const q=S.at('basket',-0.62,-2.4,0.1,1.15); S.over(q,'fold',0.024,0,0,0.05,[0.27,0.1,0.18],{c:S.cloth(3)}); S.at('stool',0.42,-1.5,0.1,1); },
  apothecary(S){ const c=S.at('shelves',0.2,-2.5,0,[1.5,1.95,0.42]); for(let i=0;i<6;i++) for(let j=0;j<5;j++){ const v=S.V(1540+i*5+j); S.over(c,v<0.65?'jar':'jug',CUP_Y[i],-0.5+j*0.25,0,v*15,[0.68,0.66,0.7,0.72,0.8,0.8][i]*(v<0.65?1:0.9)*(0.85+v*0.15),{c:v<0.3?S.clay(j):['#3f6b52','#6b4a6a','#a98a3c','#3f5f86','#8c5d42'][(i+j)%5]}); }
    const t=S.at('desk',-0.665,-1.52,QT,[1.0,0.78,0.56]); S.over(t,'bowl',0.78,-0.3,0.02,0,1.8); S.over(t,'books',0.78,0.02,0,0.2,1,FLAT); S.over(t,'candle',0.78,0.34,-0.05,0,0.9); S.at('jar',1.1,-1.85,0.4,2.1,{c:'#a59a82'}); for(let i=0;i<4;i++) S.hung('herbs',-0.1+i*0.36,-1.55,2.88,0.85,{c:HERBS[i%3],ry:i*1.2}); },
  chandler(S){ const wd='#6e5238', Z=-1.75, Y=S.F; for(const x of [-0.42,0.9]){ S.bit(CGEO.fbox,x,Y+0.85,Z,0,0.08,1.7,0.08,wd,2); S.bit(CGEO.fbox,x,Y+0.03,Z,0,0.1,0.06,0.5,wd,2); } S.bit(CGEO.fbox,0.24,Y+1.64,Z,0,1.48,0.06,0.06,wd,2); S.solid(0.24,Z,0.71,0.25,Y+1.7); for(let i=0;i<8;i++) S.hung('tapers',-0.25+i*0.14,Z,Y+1.61,1.15);
    S.bit(CGEO.cyl,0.72,Y+0.13,-2.42,0,0.36,0.26,0.36,'#7d786f',1); S.bit('heap',0.72,Y+0.25,-2.42,0,0.27,0.05,0.27,'#d8622a',8); const p=S.on('pot',0.72,-2.42,0.4,1.9,{y:Y+0.315}); p.shelf=p.y; S.solid(0.72,-2.42,0.36,0.33,Y+0.8); S.at('barrel',-0.58,-2.38,0.2,0.86); S.at('crate',0.02,-2.5,QT,[0.46,0.4,0.5]); },
  cooper(S){ S.at('barrel',-0.6,-2.38,0.4,0.95); S.at('barrel',0.2,-2.4,1.3,0.95); S.at('barrel',0.96,-2.4,2.2,0.8); S.bit('staves',0.86,S.F,-1.62,0,1,1,1,'#b08a58',2.1); for(const y of [0.2,0.52]) S.bit('hoop',0.86,S.F+y,-1.62,0,0.333+(y>0.3?0.008:0),0.04,0.333+(y>0.3?0.008:0),'#45464c',0.3); S.solid(0.86,-1.62,0.34,0.34,S.F+0.7); for(let i=0;i<10;i++) S.bit(CGEO.fbox,-0.74+(i%2?0.066:-0.066),S.F+0.02+Math.floor(i/2)*0.034,-1.52+(S.V(1560+i)-0.5)*0.06,(S.V(1570+i)-0.5)*0.05,0.115,0.026,0.82,i%3?'#b98a52':'#c79a62',2); S.solid(-0.74,-1.52,0.14,0.45,S.F+0.17); },
  cobbler(S){ const c=S.at('shelves',-0.75,-1.76,QT,[1.30,1.95,0.42]); for(let i=0;i<5;i++) for(let j=0;j<4;j++) if(S.V(1580+i*4+j)>0.2) S.over(c,'boots',CUP_Y[i+1],-0.42+j*0.28,0,(S.V(1600+i*4+j)-0.5)*0.4,i===4?0.95:0.8); const t=S.at('table',0.45,-1.62,0,[1.0,0.52,0.46]); S.over(t,'boots',0.52,-0.2,0,0.4,0.95); S.over(t,'hammer',0.52,0.18,0,0.7,0.95,LIE); S.at('stool',0.45,-2.16,0.2,1); S.rail2(-0.32,1.28,-2.6,2.25); S.solid(0.47,-2.6,0.8,0.05,2.2); for(const [x,c2] of [[0.09,'#7a5636'],[0.86,'#5c3d26']]){ S.bit('hide',x,2.21,-2.6,0,0.86,1.25,1,c2,0); for(const s of [-0.24,0.24]) S.bit(CGEO.fbox,x+s,2.225,-2.6,0,0.012,0.05,0.02,'#3a3a40',0.3); } },
  fishmonger(S){ S.at('barrel',-0.6,-2.38,0.3,0.9); S.at('barrel',0.16,-2.4,1.2,0.9); const c=S.at('crate',0.98,-2.22,0,[0.527,0.42,0.92]); for(let i=0;i<4;i++) S.over(c,'fish',0.4215,0,-0.24+i*0.155,(i%2?3.14:0)+(S.V(1620+i)-0.5)*0.2,1); S.rail2(-0.8,1.15,-1.72,2.6); for(let i=0;i<8;i++) S.hung('fish',-0.66+i*0.24,-1.72,2.58,1,{rz:QT,ry:QT}); S.at('bucket',0.42,-1.6,0.6,1); },
  pieshop(S){ S.oven(-0.17,-2.02); const t=S.at('table',1.06,-1.76,-QT,[1.2,0.78,0.56]); S.over(t,'pie',0.78,-0.38,0,1); S.over(t,'pie',0.78,-0.08,0.02,2); S.over(t,'bowl',0.78,0.28,0,0,2); S.at('bucket',0.86,-2.54,0.3,0.8); },
  barber(S){ S.at('chair',0.4,-1.72,0,1.02); const t=S.at('desk',-0.665,-1.6,QT,[1.0,0.78,0.56]); S.over(t,'pan',0.78,-0.24,0,0.1); S.over(t,'jar',0.78,0.1,-0.04,0,0.7,{c:'#3f6b52'}); S.over(t,'jar',0.78,0.3,-0.02,1,0.64,{c:'#8e3f3a'}); S.over(t,'goblet',0.78,0.16,0.16,1,0.85); S.at('settle',0.42,-2.5,0,[1.4,0.82,0.46]); },
  jeweller(S){ const c=S.at('chest',-0.36,-2.42,0,0.92); S.over(c,'lid',0,0,0,0,0.92); const t=S.at('desk',0.62,-1.66,0,[1.05,0.78,0.6]); S.over(t,'candle',0.78,-0.38,-0.1,0); S.over(t,'goblet',0.78,0.05,0,1); S.over(t,'hammer',0.78,0.3,0.03,0.3,0.7,LIE); S.over(t,'bowl',0.78,-0.12,0.14,0,1.2); S.at('chair',0.62,-2.26,0,0.95); },
  miller(S){ for(const [x,z,a] of [[-0.73,-2.54,0.1],[-0.21,-2.54,-0.15],[-0.72,-2.08,0.15]]) S.at('sack',x,z,a,1,{c:HEMP}); const Y=S.F; S.bit(CGEO.fbox,0.72,Y+0.21,-1.72,0,0.9,0.42,0.9,'#6e5238',2); S.bit('under',0.72,Y+0.425,-1.72,0,1,1,1,'#8f8a80',0); S.bit('runner',0.72,Y+0.738,-1.72,0,1,1,1,'#a39c90',0); S.bit(CGEO.cyl8,0.98,Y+0.97,-1.72,0,0.02,0.24,0.02,'#5a4230',2); S.solid(0.72,-1.72,0.45,0.45,Y+0.9); S.at('barrel',0.94,-2.52,0.4,0.62);
    S.bit(CGEO.fbox,-0.36,Y+0.88,-1.62,0,0.06,1.76,0.06,'#6e5238',2); S.bit(CGEO.fbox,-0.36,Y+0.02,-1.62,0,0.36,0.04,0.36,'#6e5238',2); S.bit(CGEO.fbox,-0.36,Y+1.72,-1.585,0,0.92,0.045,0.035,'#5a4230',2); S.solid(-0.36,-1.6,0.56,0.18,Y+1.7); for(const s of [-0.42,0.42]){ for(const e of [-0.1,0.1]) S.bit(CGEO.fbox,-0.36+s+e/2,Y+1.4,-1.585,0,0.008,0.62,0.008,'#4a3c2c',0); const p=S.on('plate',-0.36+s,-1.585,0,0.95,{y:Y+1.075}); p.shelf=p.y; } },
  stable(S){ const Y=S.F, wd='#6e5238'; for(const x of [-0.02,0.98]){ for(let i=0;i<4;i++) S.bit(CGEO.fbox,x,Y+0.18+i*0.31,-2.1,0,0.05,0.24,1.1,'#7d5c3c',2); for(const z of [-2.62,-1.55]) S.bit(CGEO.fbox,x,Y+0.68,z,0,0.11,1.36,0.11,wd,2); S.solid(x,-2.1,0.055,0.58,Y+1.3); }
    for(const x of [-0.5,0.48]){ S.bit('heap',x,Y,-1.98,0,0.3,0.24,0.26,'#b89a4e',5); const c=S.at('crate',x,-2.53,QT,[0.34,0.5,0.72]); S.bit('heap',x,Y+0.5,-2.53,0,0.3,0.12,0.12,'#b89a4e',5); } S.at('barrel',-0.66,-1.42,0.4,0.6); S.at('bucket',0.5,-1.42,0.7,0.95); }
};
// a workshop as its trade furnishes it, worked out once: L its pieces, B its built parts, W what they put in your way
function workshop(h){
  if(h._ws) return h._ws; const cx=shopX(h), fz=h.d/2, F=FLOOR_TOP(), S=goodsKit(h,[cx,0,fz],[0,0],false), add=(k,x,z,ry,s,m)=>{ const p=furnAdd(S.L,k,0,x,z,ry||0,s===undefined?1:s,m); if(Math.max(...p.s)<0.24) p.sm=1; return p; };
  Object.assign(S,{h,cx,fz,F,pure:add,
    at(k,x,z,ry,s,m){ const p=add(k,cx+x,fz+z,ry,s,m); p.top=p.y+p.s[1]; p.fx=1; return p; },
    solid(x,z,hx,hz,top){ S.W.push([cx+x,fz+z,hx,hz,undefined,top,1]); },
    hung(k,x,z,y,s,m){ const p=S.under(add,k,cx+x,fz+z,y,s,m); if(p) p.sm=undefined; return p; },
    rail2(x0,x1,z,y){ S.bit(CGEO.fbox,(x0+x1)/2,y,z,0,x1-x0,0.035,0.035,'#3a3a40',0.3); for(const x of [x0+0.1,x1-0.1]) S.bit(CGEO.fbox,x,(y+HOUSE_G-0.1)/2,z,0,0.022,HOUSE_G-0.1-y,0.022,'#3a3a40',0.3); },
    block(x,z,r,t){ S.bit(CGEO.log,x,F+t/2,z,S.V(1650)*6,r,t,r,'#7a5c40',2.25); S.solid(x,z,r,r,F+t); },
    gown(x,z,c){ S.bit('gown',x,F+0.3,z,0,1,1,0.72,c,0); S.bit(CGEO.cyl8,x,F+0.16,z,0,0.022,0.3,0.022,'#5a4230',2); S.bit(CGEO.cyl,x,F+0.015,z,0,0.2,0.03,0.2,'#5a4230',2); S.bit(CGEO.cyl8,x,F+1.52,z,0,0.05,0.1,0.05,'#8a6744',2); for(const s of [-1,1]) S.bit(CGEO.post8,x+s*0.245,F+1.13,z,0,0.06,0.5,0.06,shade(c,0.93),0); S.solid(x,z,0.3,0.24,F+1.5); },
    // an oven: a block of stone with a slab, a clay dome, its mouth in brick with the embers showing, its flue up through the ceiling
    oven(x,z){ S.bit(CGEO.fbox,x,F+0.38,z,0,1.5,0.76,1.24,'#8a8378',1); S.bit(CGEO.fbox,x,F+0.8,z+0.06,0,1.56,0.09,1.42,'#9a9488',1); const y=F+0.843; S.bit('dome',x,y,z-0.05,0,1.12,1,1,'#b79c80',3); S.bit('mouth',x,y,z+0.42,0,1,1,1,'#a98c70',3); S.bit('ring',x,y,z+0.42,0,1,1,1,'#96543e',0); S.bit(CGEO.fbox,x,y+0.15,z+0.555,0,0.45,0.31,0.012,'#17110e',0); S.bit('heap',x,y,z+0.6,0,0.17,0.05,0.045,'#e0642a',8);
      S.bit(CGEO.fbox,x,(F+1.45+HOUSE_G-0.1)/2,z-0.28,0,0.34,HOUSE_G-0.1-F-1.45,0.34,'#96705a',1); S.solid(x,z,0.76,0.7,F+1.5); },
    kiln(x,z){ S.bit(CGEO.cyl,x,F+0.06,z,0,0.5,0.12,0.5,'#8a8378',1); S.bit('dome',x,F+0.12,z,0,0.76,1.62,0.76,'#a5745a',1); S.bit('mouth',x,F+0.12,z+0.28,0,0.62,0.8,0.8,'#9a6a50',1); S.bit('ring',x,F+0.12,z+0.28,0,0.62,0.8,0.8,'#7e4634',0); S.bit(CGEO.fbox,x,F+0.23,z+0.385,0,0.28,0.24,0.012,'#17110e',0); S.bit('heap',x,F+0.12,z+0.42,0,0.1,0.04,0.035,'#e0642a',8); S.bit(CGEO.cyl8,x,F+1.27,z,0,0.11,0.16,0.11,'#8a5a46',1); S.solid(x,z+0.04,0.48,0.52,F+1.3); },
    // a forge: the hearth with its rim and coals, a wall behind it, the hood and the flue
    forge(x,z){ S.bit(CGEO.fbox,x,F+0.36,z,0,1.28,0.72,0.86,'#7d786f',1); for(const s of [-1,1]){ S.bit(CGEO.fbox,x+s*0.58,F+0.785,z,0,0.11,0.13,0.84,'#8a857b',1); S.bit(CGEO.fbox,x,F+0.78,z+s*0.365,0,1.05,0.12,0.1,'#8a857b',1); } S.bit(CGEO.fbox,x,F+0.73,z,0,1.05,0.04,0.64,'#2a2624',0); for(const [a,b,r] of [[-0.2,-0.05,0.24],[0.16,0.08,0.2],[0.05,-0.14,0.17]]) S.bit('heap',x+a,F+0.75,z+b,a*9,r,0.075,r*0.85,a>0.1?'#e8742e':'#d8562a',8); S.bit('heap',x+0.34,F+0.75,z-0.05,2,0.18,0.09,0.2,'#2e2a28',0);
      S.bit(CGEO.fbox,x,F+1.14,z-0.37,0,1.26,0.62,0.12,'#6f6a62',1); S.bit('hood',x,F+1.45,z,0,0.96,1,0.94,'#5f5a53',1); S.bit(CGEO.fbox,x,(F+2.05+HOUSE_G-0.1)/2,z,0,0.46,HOUSE_G-0.1-F-2.05,0.36,'#6f6a62',1); S.solid(x,z,0.65,0.44,F+0.84); } });
  if(ROOMS[h.shop]) ROOMS[h.shop](S); return h._ws=S; }
