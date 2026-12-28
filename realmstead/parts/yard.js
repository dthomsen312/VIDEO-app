// ================= what stands round a town (edits161) =================
// Hay, carts, troughs, fences, the targets and tents of the lists, headstones, the windmill: they were bare cylinders, balls and boxes. Each is
// now one whole shape of straw, cloth, riven timber or field stone, made once (yg) and set wherever such a thing stands (yardParts); its place and
// its bump are as they were. Timber is built with roofShell (roofs.js), stone and cloth with wallShape (walls.js) and armLoft (arms.js).
const YG=new Map(), yg=(key,make)=>{ let g=YG.get(key); if(!g) YG.set(key,g=make()); return g; };
const YC={hay:'#b5a067',hay2:'#a3965f',straw:'#d2bd84',oak:'#7c6a55',old:'#8b7c69',dark:'#574536',elm:'#86694a',iron:'#3d3935',stone:'#a7a195',cap:'#989186',linen:'#ddd2bc',rope:'#8d7a5a',gold:'#c9a24a',water:'#1d3a3c'};
// a cloth's surface, a wall of field stone, and one stone without a joint (surface.glsl)
const CLOTH_S=3.7, RUBBLE_S=1.4, STONE_S=1.47;
// points that say the same thing made one, so a lofted shape costs what an indexed one does; and its marks for a town's mesh
function yWeld(g,key,near){ const P=g.attributes.position.array, N=g.attributes.normal.array, m=new Map(), I=[], p=[], n=[]; for(let i=0;i<P.length;i+=3){ const k=Math.round(P[i]*2e4)+'_'+Math.round(P[i+1]*2e4)+'_'+Math.round(P[i+2]*2e4)+'_'+Math.round(N[i]*60)+'_'+Math.round(N[i+1]*60)+'_'+Math.round(N[i+2]*60); let j=m.get(k); if(j===undefined){ m.set(k,j=p.length/3); p.push(P[i],P[i+1],P[i+2]); n.push(N[i],N[i+1],N[i+2]); } I.push(j); }
  const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); q.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); q.setIndex(I); const U=q.userData; U.clayI=q; U.hk=strHash('y'+key)%1e6+1e6; if(near) U.near=true; return q; }
const yLoft=(key,rings,o,near)=>yg(key,()=>yWeld(armLoft(rings(),o),key,near));
const yWall=(key,make)=>yg(key,()=>{ const W=wallShape(); make(W); return W.geo('y'+key); });
const yWood=(key,make,near)=>yg(key,()=>{ const S=roofShell(); make(S); return S.geo('y'+key,near); });
// a ring of n points, half as wide as a along x and b along z, at height y; e(i, angle) pulls each in or out
const yRing=(n,a,b,y,e,dx,dz)=>{ const o=[]; for(let i=0;i<n;i++){ const t=i/n*6.283185, k=e?e(i,t):1; o.push([Math.cos(t)*a*k+(dx||0),y,Math.sin(t)*b*k+(dz||0)]); } return o; };
// a rounded piece of wood through the points L, r its half thickness at each (k: how much thicker level and upright), n sides. bark: with its
// bark on; no: which of its two ends ('a', 'z') are left open
function yRod(S,L,r,n,sd,o){ o=o||{}; const m=L.length, A=L[0], Z=L[m-1], d=[Z[0]-A[0],Z[1]-A[1],Z[2]-A[2]], len=Math.hypot(d[0],d[1],d[2]); d.forEach((v,i)=>d[i]=v/len); const h=Math.abs(d[1])>0.95?[1,0,0]:[0,1,0], x=[d[1]*h[2]-d[2]*h[1],d[2]*h[0]-d[0]*h[2],d[0]*h[1]-d[1]*h[0]], xl=Math.hypot(x[0],x[1],x[2]), s=x.map(v=>v/xl), u=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]], ka=o.k?o.k[0]:1, kb=o.k?o.k[1]:1;
  const R=Array.isArray(r)?r:L.map(()=>r), g=grain(o.bark?2:1,len,Math.PI*Math.max(...R)*(ka+kb)/2,sd), run=[0]; for(let j=1;j<m;j++) run.push(run[j-1]+Math.hypot(L[j][0]-L[j-1][0],L[j][1]-L[j-1][1],L[j][2]-L[j-1][2])); const by=v=>1+Math.round(clamp(v,0,254)), id=[];
  for(let j=0;j<m;j++){ id.push([]); for(let i=0;i<=n;i++){ const t=i/n*6.283185, c=Math.cos(t), w=Math.sin(t), N=[0,1,2].map(q=>s[q]*c/ka+u[q]*w/kb), l=Math.hypot(N[0],N[1],N[2]), f=i/n, v=f<0.5?f*2:2-f*2; id[j].push(S.add([0,1,2].map(q=>L[j][q]+s[q]*c*R[j]*ka+u[q]*w*R[j]*kb),N.map(q=>q/l),[g[0],by(run[j]/run[m-1]*g[1]),by(v*g[2])])); } }
  // (s, u and the way back along it are a right-handed frame: so its faces look outward this way round)
  for(let j=0;j+1<m;j++) for(let i=0;i<n;i++) S.I.push(id[j+1][i],id[j+1][i+1],id[j][i+1],id[j+1][i],id[j][i+1],id[j][i]);
  const no=o.no||'', cut=2+(3*4096+2*512+(o.bark?2:3)*64+(sd&63))/32768; for(const e of [0,1]){ if(no.includes(e?'z':'a')) continue; const j=e?m-1:0, N=d.map(v=>e?v:-v), k=S.add(L[j],N,[cut,128,128]), q=[]; for(let i=0;i<=n;i++){ const t=i/n*6.283185, c=Math.cos(t), w=Math.sin(t); q.push(S.add([0,1,2].map(a=>L[j][a]+s[a]*c*R[j]*ka+u[a]*w*R[j]*kb),N,[cut,by(127+c*122),by(127+w*122)])); } for(let i=0;i<n;i++) e?S.I.push(k,q[i+1],q[i]):S.I.push(k,q[i],q[i+1]); } }
// a band turned about the x axis, from (x0, r0) to (x1, r1), its light along (nx, nr), its grain round it in `cuts` pieces
function yBand(S,x0,r0,x1,r1,n,nx,nr,cuts,sd){ const l=Math.hypot(nx,nr), w=Math.hypot(x1-x0,r1-r0), m=n/cuts; for(let c=0;c<cuts;c++){ const g=cuts?grain(1,6.283*Math.max(r0,r1)/cuts,w,sd+c*7):null, A=[], B=[]; for(let i=0;i<=m;i++){ const t=(c*m+i)/n*6.283185, y=Math.cos(t), z=Math.sin(t), N=[nx/l,y*nr/l,z*nr/l], u=1+Math.round(clamp(i/m*g[1],0,254)); A.push(S.add([x0,y*r0,z*r0],N,[g[0],u,1])); B.push(S.add([x1,y*r1,z*r1],N,[g[0],u,1+Math.round(clamp(g[2],0,254))])); }
    // (which way round: the turn of its first face against its light)
    const f=nx*(r1-r0)-nr*(x1-x0)>0; for(let i=0;i<m;i++) f?S.I.push(A[i],B[i],A[i+1],A[i+1],B[i],B[i+1]):S.I.push(A[i],A[i+1],B[i],A[i+1],B[i+1],B[i]); } }

const YD={
  // ---- hay: a cock of it round a pole, its loose straws, the fork left in it ----
  hay:k=>yLoft('hay'+k,()=>[[0.72,-0.3],[0.8,0.0],[0.84,0.14],[0.81,0.36],[0.74,0.6],[0.62,0.84],[0.47,1.06],[0.31,1.25],[0.17,1.38],[0.06,1.44]].map(([r,y],j)=>yRing(20,r,r,y,(i,t)=>1+0.05*Math.sin(2*t+k*2.1+y)+0.045*Math.sin(5*t+k*1.7+y*3.1)+0.1*(hash2(i+7,j+3,k+331)-0.5))),{cap:2}),
  straws:k=>yg('straws'+k,()=>{ const W=wallShape(), h=(i,j)=>hash2(i+1,j+1,k+411); for(let i=0;i<34;i++){ const t=h(i,1)*6.283, y=0.06+1.2*Math.pow(h(i,2),1.3), r=y<0.4?0.8:0.8-(y-0.4)*0.72, l=0.1+h(i,3)*0.2, a=t+(h(i,4)-0.5)*1.7, up=(h(i,5)-0.62)*0.9, p=[Math.cos(t)*r*0.93,y,Math.sin(t)*r*0.93], d=[Math.cos(a)*Math.cos(up),Math.sin(up),Math.sin(a)*Math.cos(up)], q=p.map((v,c)=>v+d[c]*l), w=[-Math.sin(a)*0.006,0.003,Math.cos(a)*0.006], n=[Math.cos(t)*0.75,0.66,Math.sin(t)*0.75], A=[p.map((v,c)=>v-w[c]),p.map((v,c)=>v+w[c]),q]; W.face(A,n); W.face(A.slice().reverse(),n); } const g=W.geo('straws'+k); g.userData.near=true; return g; }),
  fork:()=>yWood('fork',S=>{ yRod(S,[[0,0,0],[0.004,0.5,0.006],[0,1.18,0]],[0.017,0.0175,0.0155],7,11,{no:'z'}); for(const s of [-1,1]) yRod(S,[[0,1.15,0],[s*0.055,1.3,0.01],[s*0.075,1.46,0.035],[s*0.066,1.62,0.085]],[0.0135,0.0115,0.0095,0.003],6,12+s,{no:'a'}); },true),
  // ---- a farm cart's body: its axle at the middle, its shafts forward (z); its wheels; what it carries ----
  cart:()=>yWood('cart',S=>{ S.stick([-0.66,0,0],[0.66,0,0],0.1,0.112,3); for(const s of [-1,1]){ S.stick([s*0.4,0.1,-1.15],[s*0.4,0.1,1.05],0.08,0.1,5+s); yRod(S,[[s*0.4,0.1,0.97],[s*0.36,0.105,1.6],[s*0.28,0.06,2.45]],[0.036,0.034,0.026],8,9+s,{k:[0.85,1.1],no:'a'}); }
    [-1.09,-0.4,0.34,0.99].forEach((z,i)=>S.stick([-0.53,0.172,z],[0.53,0.172,z],0.07,0.055,13+i)); for(let i=0;i<5;i++) S.stick([-0.4+i*0.2,0.2085,-1.17+0.03*(i%2)],[-0.4+i*0.2,0.2085,1.06-0.02*(i%3)],0.194,0.026,20+i*3);
    for(const s of [-1,1]){ [-1.02,-0.36,0.3,0.94].forEach((z,i)=>S.stick([s*0.515,0.13,z],[s*0.592,0.63,z],0.045,0.05,31+i+s*4,'a')); S.stick([s*0.594,0.644,-1.16],[s*0.594,0.644,1.08],0.055,0.05,41+s); S.stick([s*0.506,0.33,-1.12],[s*0.506,0.33,1.04],0.024,0.16,45+s); S.stick([s*0.535,0.51,-1.12],[s*0.535,0.51,1.04],0.022,0.09,48+s); }
    for(const [y,h] of [[0.315,0.17],[0.51,0.1]]) S.stick([-0.485-(y-0.3)*0.16,y,-1.13],[0.485+(y-0.3)*0.16,y,-1.13],0.024,h,Math.round(52+y*9)); S.stick([-0.49,0.3,1.05],[0.49,0.3,1.05],0.024,0.14,57); }),
  wheel:()=>yWood('wheel',S=>{ yBand(S,0.036,0.445,0.036,0.532,30,1,0,6,2); yBand(S,-0.036,0.445,-0.036,0.532,30,-1,0,6,2); yBand(S,-0.036,0.445,0.036,0.445,30,0,-1,6,2); for(let i=0;i<12;i++){ const t=i/12*6.2832+0.13, c=Math.cos(t), s=Math.sin(t); S.stick([0,c*0.07,s*0.07],[0,c*0.455,s*0.455],0.034,0.05,i*5,'az'); }
    for(const [x0,r0,x1,r1] of [[-0.15,0.07,-0.06,0.098],[-0.06,0.098,0.06,0.098],[0.06,0.098,0.17,0.064]]) yBand(S,x0,r0,x1,r1,12,-(r1-r0),x1-x0,3,40); yBand(S,-0.15,0.001,-0.15,0.07,12,-1,0,3,43); yBand(S,0.17,0.001,0.17,0.064,12,1,0,3,46); }),
  tyre:()=>yWood('tyre',S=>{ yBand(S,-0.041,0.55,0.041,0.55,30,0,1,3,1); yBand(S,0.041,0.522,0.041,0.55,30,1,0,3,1); yBand(S,-0.041,0.522,-0.041,0.55,30,-1,0,3,1); for(const [a,b,r] of [[-0.135,-0.1,0.09],[0.1,0.135,0.088]]){ yBand(S,a,r,b,r,12,0,1,3,1); yBand(S,a,r-0.03,a,r,12,-1,0,3,1); yBand(S,b,r-0.03,b,r,12,1,0,3,1); } }),
  hayload:()=>yLoft('hayload',()=>[[0.24,0.46,1.0],[0.42,0.49,1.04],[0.6,0.6,1.13],[0.76,0.7,1.2],[0.92,0.68,1.16],[1.06,0.53,0.94],[1.16,0.3,0.58],[1.2,0.08,0.2]].map(([y,a,b],j)=>{ const o=[]; for(let i=0;i<26;i++){ const t=i/26*6.283185, c=Math.cos(t), s=Math.sin(t), p=v=>Math.sign(v)*Math.pow(Math.abs(v),0.62), e=1+0.09*(hash2(i+2,j+5,77)-0.5)+0.03*Math.sin(3*t+y*4); o.push([p(c)*a*e,y+(j&&j<7?0.05*(hash2(i,j,78)-0.5):0),p(s)*b*e]); } return o; }),{cap:2}),
  // ---- a trough of elm planks on two sleepers; what is in it lies 9 cm under its rim ----
  trough:()=>yWood('trough',S=>{ for(const s of [-1,1]){ S.stick([-1,0.385,s*0.268],[1,0.385,s*0.268],0.052,0.43,4+s*3); S.stick([s*0.87,0.39,-0.246],[s*0.87,0.39,0.246],0.05,0.4,10+s); S.stick([s*0.62,0.09,-0.35],[s*0.62,0.09,0.35],0.15,0.2,15+s); for(const z of [-1,1]) S.stick([s*0.62,0.2,z*0.312],[s*0.62,0.575,z*0.312],0.09,0.035,18+s+z); } S.stick([-0.85,0.23,0],[0.85,0.23,0],0.49,0.045,8); }),
  pool:()=>yWall('pool',W=>W.face([[-0.848,0,0.245],[0.848,0,0.245],[0.848,0,-0.245],[-0.848,0,-0.245]],[0,1,0])),
  // ---- a fence of riven rails let into round posts ----
  post:()=>yWood('post',S=>yRod(S,[[0,-0.4,0],[0.006,0.5,0.004],[0,1.05,0]],[0.072,0.066,0.06],8,6,{k:[1,0.88]})),
  rail:k=>yWood('rail'+k,S=>yRod(S,k?[[0,0.012,0],[0.012,-0.016,0.34],[-0.008,0.01,0.7],[0,-0.004,1]]:[[0,-0.006,0],[-0.01,0.018,0.3],[0.01,-0.008,0.66],[0,0.006,1]],[0.043,0.049,0.047,0.04],6,k*9+3,{k:[0.62,1],no:'az'})),
  // ---- a wall of field stone, 3.2 m of it, under round coping stones; the pillar at its corners and where it ends ----
  gwall:()=>yWall('gwall',W=>{ W.run([[0.225,-0.45],[0.19,0.845],[-0.19,0.845],[-0.225,-0.45]],[-1.6,0],[1.6,0]); }),
  coping:()=>yWall('coping',W=>{ const n=8; let x=-1.6; for(let i=0;i<n;i++){ const w=3.2/n*(i===n-1?1:1+0.16*(hash2(i,3,91)-0.5)), a=x+0.004, b=i===n-1?1.596:x+w-0.004, y=0.84+0.012*(hash2(i,5,91)-0.5), k=1+0.06*(hash2(i,7,91)-0.5), P=[[0.17,y],[0.25*k,y+0.002],[0.262*k,y+0.055],[0.205*k,y+0.14],[0.08,y+0.185],[-0.08,y+0.185],[-0.205*k,y+0.14],[-0.262*k,y+0.055],[-0.25*k,y+0.002],[-0.17,y]]; W.run(P,[a,0],[b,0]); const E=P.map(p=>[b,p[1],p[0]]); W.face(E.slice(),[1,0,0]); W.face(E.map(p=>[a,p[1],p[2]]).reverse(),[-1,0,0]); x+=w; } }),
  pillar:()=>yWall('pillar',W=>W.box(-0.29,0.29,-0.45,1.1,-0.29,0.29,'tb')),
  pcap:()=>yWall('pcap',W=>{ W.box(-0.345,0.345,1.09,1.2,-0.345,0.345,'t'); for(const [a,b] of [[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]]){ const m=[(a[0]+b[0])/2,(a[1]+b[1])/2]; W.face([[a[0]*0.345,1.2,a[1]*0.345],[b[0]*0.345,1.2,b[1]*0.345],[0,1.4,0]],[m[0]*0.5,0.866,m[1]*0.5]); } }),
  // ---- headstones: an outline cut from a slab, its edges eased, a field sunk in its face ----
  stone:k=>yg('stone'+k,()=>{ const O=k===0?[[-0.3,-0.35],[0.3,-0.35],[0.3,0.52],...[0,1,2,3,4,5,6,7,8].map(i=>{ const t=i/8*Math.PI; return [Math.cos(t)*0.3,0.56+Math.sin(t)*0.27]; }),[-0.3,0.52]]:k===1?[[-0.27,-0.35],[0.27,-0.35],[0.27,0.5],[0.205,0.56],[0.2,0.64],[0.12,0.76],[0,0.86],[-0.12,0.76],[-0.2,0.64],[-0.205,0.56],[-0.27,0.5]]:[[-0.33,-0.35],[0.33,-0.35],[0.33,0.44],[0.25,0.45],...[1,2,3,4,5].map(i=>{ const t=i/6*Math.PI; return [Math.cos(t)*0.235,0.47+Math.sin(t)*0.2]; }),[-0.25,0.45],[-0.33,0.44]];
      const t=k===2?0.075:0.06, mx=0, my=0.25, at=(d,z)=>O.map(([x,y])=>{ const l=Math.max(0.05,Math.hypot(x-mx,y-my)); return [x-(x-mx)/l*d,y-(y-my)/l*d,z]; }); return yWeld(armLoft([at(0.018,-t),at(0,-t+0.018),at(0,t-0.018),at(0.018,t),at(0.062,t),at(0.075,t-0.012)],{hard:true}),'stone'+k); }),
  cross:()=>yg('cross',()=>{ const W=wallShape(), b=(x0,x1,y0,y1,z,e)=>{ const c=0.014; W.face([[x0+c,y0+c*e,z],[x1-c,y0+c*e,z],[x1-c,y1-c,z],[x0+c,y1-c,z]],[0,0,1]); W.face([[x1-c,y0+c*e,-z],[x0+c,y0+c*e,-z],[x0+c,y1-c,-z],[x1-c,y1-c,-z]],[0,0,-1]); W.box(x0,x1,y0,y1,-z+c,z-c,'fk'); for(const s of [1,-1]){ const F=(L,n)=>W.face(s>0?L:L.reverse(),n), q=0.7071; F([[x1,y0,s*(z-c)],[x1,y1,s*(z-c)],[x1-c,y1-c,s*z],[x1-c,y0+c*e,s*z]],[q,0,s*q]); F([[x0,y1,s*(z-c)],[x0,y0,s*(z-c)],[x0+c,y0+c*e,s*z],[x0+c,y1-c,s*z]],[-q,0,s*q]); F([[x1,y1,s*(z-c)],[x0,y1,s*(z-c)],[x0+c,y1-c,s*z],[x1-c,y1-c,s*z]],[0,q,s*q]); if(e) F([[x0,y0,s*(z-c)],[x1,y0,s*(z-c)],[x1-c,y0+c,s*z],[x0+c,y0+c,s*z]],[0,-q,s*q]); } };
      b(-0.075,0.075,-0.35,1.08,0.066,0); b(-0.31,0.31,0.68,0.82,0.056,1); return W.geo('ycross'); }),
  // ---- a chest tomb: its foot, its chest between eight small pillars, the moulded slab over it ----
  tomb:()=>yWall('tomb',W=>{ W.box(-1.17,1.17,-0.3,0.1,-0.6,0.6,'b'); W.box(-1.08,1.08,0.1,0.16,-0.51,0.51,'b'); W.box(-0.94,0.94,0.15,0.8,-0.37,0.37,'tb'); for(const x of [-0.95,-0.32,0.32,0.95]) for(const z of [-1,1]) W.box(x-0.07,x+0.07,0.155,0.79,Math.min(z*0.3,z*0.42),Math.max(z*0.3,z*0.42),'tb'); }),
  tomblid:()=>yLoft('tomblid',()=>[[0.96,0.39,0.78],[1.0,0.43,0.8],[1.07,0.5,0.86],[1.1,0.53,0.88],[1.1,0.53,0.95],[1.07,0.5,0.975]].map(([a,b,y])=>[[a,y,b],[-a,y,b],[-a,y,-b],[a,y,-b]]),{hard:true,cap:2}),
  // ---- a bench: a thick plank on four splayed legs ----
  bench:()=>yWood('bench',S=>{ S.stick([-0.9,0.43,0],[0.9,0.43,0],0.36,0.06,7); for(const x of [-1,1]){ for(const z of [-1,1]) yRod(S,[[x*0.68,0.41,z*0.1],[x*0.78,-0.12,z*0.165]],[0.024,0.029],7,20+x*2+z,{no:'a'}); S.stick([x*0.728,0.2,-0.12],[x*0.728,0.2,0.12],0.03,0.035,30+x); } })
};
// ---- which of a run's pieces (fence, churchyard wall, the barrier of the lists) sets the post where two of them meet: the first of the two;
// and whether the run turns there or ends ----
const YJOIN=new WeakMap();
function yJoins(o){ const c=cityOf(o.x,o.z,30), none={a:1,b:1,ta:1,tb:1}; if(!c||!c.outsk) return none; let T=YJOIN.get(c.outsk);
  if(!T){ T=new Map(); YJOIN.set(c.outsk,T); const by={}; for(const p of c.outsk) if(p.L) (by[p.t]=by[p.t]||[]).push(p); const end=(p,e)=>[p.x+e*(p.L-0.04)/2*Math.cos(p.ry),p.z-e*(p.L-0.04)/2*Math.sin(p.ry)];
    for(const t in by){ const L=by[t], E=L.map(p=>[end(p,-1),end(p,1)]); L.forEach((p,i)=>{ const r={}; [0,1].forEach(e=>{ let first=1, turn=1; for(let j=0;j<L.length;j++) if(j!==i) for(const f of [0,1]) if(Math.hypot(E[j][f][0]-E[i][e][0],E[j][f][1]-E[i][e][1])<0.6){ if(j<i) first=0; turn=Math.abs(Math.sin(L[j].ry-p.ry))>0.3?1:0; } r[e?'b':'a']=first; r[e?'tb':'ta']=turn; }); T.set(p,r); }); } }
  return T.get(o)||none; }

// ---- one thing, set out: B its frame, x along its front, z away from the town ----
function yardParts(o,B,put,fc){
  const k=o.k||0, q=mulberry((Math.round(o.x*31)^Math.round(o.z*17)^0x7a1)>>>0), P=(sf,g,c,x,y,z,ry,rx,sx,sy,sz)=>{ const p0=PSURF; PSURF=sf; put(B,g,x||0,y||0,z||0,ry||0,sx===undefined?1:sx,sy===undefined?(sx===undefined?1:sx):sy,sz===undefined?(sx===undefined?1:sx):sz,c,0,rx||0); PSURF=p0; };
  const ca=Math.cos(o.ry||0), sa=Math.sin(o.ry||0), y0=groundAt(o.x,o.z), gy=(x,z)=>groundAt(o.x+x*ca+z*sa,o.z-x*sa+z*ca)-y0;   // the ground under a place in its frame
  // a shape one metre long, laid from one point to another
  const lay=(sf,g,a,b,c)=>{ const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], l=Math.hypot(d[0],d[1],d[2]); P(sf,g,c,a[0],a[1],a[2],Math.atan2(d[0],d[2]),-Math.asin(d[1]/l),1,1,l); };
  switch(o.t){
    case 'hay': { const v=Math.floor(q()*3), s=0.94+q()*0.14, h=0.92+q()*0.2; P(5,YD.hay(v),q()<0.5?YC.hay:YC.hay2,0,0,0,0,0,s,h,s); P(0,YD.straws(v),YC.straw,0,0,0,0,0,s,h,s); P(2,yWood('haypole',S=>yRod(S,[[0,1.2,0],[0.01,1.86,0.008]],[0.026,0.021],7,4,{no:'a'})),YC.oak,0,(h-1)*1.3,0);
      if(q()<0.45){ const a=q()*6.28; P(2,YD.fork(),YC.elm,Math.sin(a)*0.78*s,2.02*h,Math.cos(a)*0.78*s,a,Math.PI-0.36); } return true; }
    case 'cart': { // (it stands tipped forward on its shafts, as a cart does without its horse)
      const tip=0.12+2.38, f=Math.asin(clamp((0.55+0.035-gy(tip,0))/2.45,-0.05,0.42)), C=M4().multiplyMatrices(B,TRS(0.12,0.55,0,Math.PI/2,1,1,1,f)), put0=put, W=(sf,g,c,x,y,z,ry,rx,s)=>{ const p0=PSURF; PSURF=sf; put0(C,g,x||0,y||0,z||0,ry||0,s||1,s||1,s||1,c,0,rx||0); PSURF=p0; };
      W(2,YD.cart(),YC.old); for(const s of [-1,1]){ W(2,YD.wheel(),YC.oak,s*0.7,0,0,0,q()*6); W(0.3,YD.tyre(),YC.iron,s*0.7,0,0); }
      const u=q(); if(u<0.5){ W(5,YD.hayload(),YC.hay); } else if(u<0.75){ let i=0; for(const [n,y] of [[4,0.325],[3,0.505],[2,0.685]]) for(let j=0;j<n;j++){ const r=0.098+0.012*(q()-0.5); const p0=PSURF; PSURF=2.25; put(C,CGEO.log,(j-(n-1)/2)*0.215,y,-0.05+(q()-0.5)*0.12,0,r,1.9+q()*0.2,r,['#7b6a55','#6c5c49','#857460'][i++%3],0,Math.PI/2); PSURF=p0; } }
      return true; }
    case 'trough': P(2,YD.trough(),YC.elm); P(0.3,YD.pool(),YC.water,0,0.505,0); return true;
    case 'fence': { const L=(o.L-0.04)/2, J=yJoins(o), a=gy(-L,0), b=gy(L,0); if(J.a) P(2,YD.post(),YC.old,-L,a,0,q()*6); if(J.b) P(2,YD.post(),YC.old,L,b,0,q()*6);
      for(const y of [0.4,0.82]){ const u=q(), f=q()<0.5, e=0.03*(q()-0.5); lay(2,YD.rail(u<0.5?0:1),[f?L:-L,(f?b:a)+y+e,0],[f?-L:L,(f?a:b)+y-e,0],q()<0.5?YC.old:YC.oak); } return true; }
    case 'gwall': { const L=o.L-0.04, J=yJoins(o); P(RUBBLE_S,YD.gwall(),YC.stone,0,0,0,0,0,L/3.2,1,1); P(STONE_S,YD.coping(),YC.cap,0,0,0,0,0,L/3.2,1,1); for(const [on,turn,x] of [[J.a,J.ta,-L/2],[J.b,J.tb,L/2]]) if(on&&turn){ P(RUBBLE_S,YD.pillar(),YC.stone,x,0,0); P(STONE_S,YD.pcap(),YC.cap,x,0,0); } return true; }
    case 'stone': { const t=k%4, lean=((k%5)-2)*0.045, c=shade(['#a49e92','#97938a','#aaa08d'][k%3],0.94+q()*0.12), y=gy(0,0); P(STONE_S,t===3?YD.cross():YD.stone(t),c,0,y,0,Math.PI+(q()-0.5)*0.12,lean,1,0.92+q()*0.16,1); return true; }
    case 'tomb': P(STONE_S,YD.tomb(),YC.stone); P(STONE_S,YD.tomblid(),YC.cap); return true;
    case 'bench': P(2,YD.bench(),YC.elm); return true;
  }
  return false; }
