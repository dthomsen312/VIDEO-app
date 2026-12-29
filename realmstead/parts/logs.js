// ---- a fire's wood (edits175) ----
// What is left to burn, as logs one can count from afar: five heaps by the wood left (0 burnt out, 1 two or three logs on their coals, 2, 3, 4 a mountain).
// Where each log lies was found beforehand by letting it fall on the others and come to rest, so every one lies on others or on the ground and none runs
// through another. A row: its number (kept from one heap to the next, so it can be seen to settle), its kind (0 round, 1 split, 2 a branch), how thick (half)
// and how long, where its middle is, how it is turned. Metres at a campfire whose stones stand 0.8 from its middle.
const PILE_AT=[
  [[20,0,0.059,0.309,-0.388,0.08,-0.012,0.2573,-0.4856,-0.6844,-0.4792],
    [40,0,0.059,0.303,0.352,0.069,-0.395,-0.4737,-0.6216,0.5569,-0.2814],
    [22,0,0.051,0.314,-0.223,0.064,0.45,0.5381,0.6884,0.4793,0.0822],
    [42,0,0.051,0.4,-0.676,0.054,0.009,-0.7028,0.3968,-0.0761,0.5856],
    [23,0,0.052,0.397,-0.079,0.074,0.39,0.4142,0.6822,0.6004,0.0501],
    [43,0,0.052,0.337,-0.571,0.128,-0.041,-0.5739,-0.5419,0.5364,0.2987],
    [60,2,0.029,0.243,-0.502,0.036,-0.268,0.7139,-0.5119,0.0432,0.4759],
    [61,2,0.025,0.23,0.154,0.058,0.155,0.3379,-0.4674,-0.6414,0.5059],
    [62,2,0.033,0.246,0.027,0.071,0.139,-0.2788,-0.4212,0.6283,0.5918],
    [63,2,0.029,0.181,-0.089,0.074,-0.069,0.6583,0.7307,0.1753,-0.0448]],
  [[0,0,0.064,1.131,-0.028,0.098,-0.215,-0.5793,-0.3788,-0.3778,0.6149],
    [2,0,0.055,1.006,-0.444,0.14,0.2,-0.3477,0.7532,-0.5456,-0.119],
    [3,0,0.057,0.967,-0.228,0.156,0.165,-0.3625,-0.3222,0.5195,0.7035]],
  [[0,0,0.089,1.131,-0.027,0.125,-0.214,0.2066,-0.0989,0.66,-0.7155],
    [1,0,0.081,0.976,0.108,0.111,0.196,0.0293,-0.2601,0.7211,-0.6415],
    [2,0,0.076,1.006,-0.333,0.277,0.1,0.6233,-0.6606,0.3454,-0.2362],
    [3,0,0.079,0.967,0.115,0.284,-0.028,-0.3789,-0.3323,0.5688,0.65],
    [5,0,0.075,0.869,0.141,0.078,0.616,0.5743,0.4553,0.4124,-0.5411],
    [10,1,0.053,1.207,-0.248,0.26,-0.142,0.169,-0.6882,-0.5429,0.4507],
    [12,1,0.058,1.103,0.436,0.289,0.077,-0.3818,0.7955,0.3683,-0.2929]],
  [[0,0,0.098,1.131,0.005,0.139,-0.144,-0.6852,-0.6858,0.0775,0.2327],
    [1,0,0.09,0.976,0.14,0.116,0.277,-0.0479,0.2621,-0.6932,0.6697],
    [2,0,0.085,1.006,-0.256,0.293,0.262,0.6848,-0.4442,0.0823,-0.5718],
    [3,0,0.088,0.967,0.172,0.308,0.142,0.3486,0.3876,-0.586,-0.6204],
    [4,1,0.083,0.984,-0.17,0.47,0.203,-0.3461,-0.1179,-0.5953,0.7155],
    [5,0,0.083,0.869,0.046,0.447,0.553,-0.2195,-0.0063,-0.6614,0.7172],
    [10,1,0.059,1.207,-0.255,0.415,-0.081,0.118,-0.812,-0.4207,0.3869],
    [12,1,0.065,1.103,0.354,0.379,0.165,-0.4678,0.5425,0.0359,-0.6968],
    [13,2,0.035,1.176,0.351,0.047,0.381,-0.4772,0.0156,-0.5213,-0.7073],
    [15,2,0.034,1.111,-0.368,0.386,-0.125,0.0223,-0.8763,-0.4173,0.2395],
    [17,2,0.038,1.186,0.451,0.402,0.208,-0.1276,-0.5552,-0.4312,-0.6997]],
  [[0,0,0.106,1.131,0.018,0.144,-0.117,-0.6455,-0.7204,0.2456,0.0637],
    [1,0,0.097,0.976,0.144,0.124,0.291,-0.6706,-0.5666,-0.1781,0.4445],
    [2,0,0.091,1.006,-0.218,0.308,0.336,0.558,-0.635,0.4013,-0.3527],
    [3,0,0.094,0.967,0.194,0.329,0.163,0.4383,-0.7032,0.5267,-0.1897],
    [4,1,0.089,0.984,-0.139,0.502,0.21,-0.674,-0.6995,0.1326,0.1973],
    [5,0,0.089,0.869,0.028,0.485,0.509,-0.3727,-0.6056,0.5761,-0.4029],
    [6,0,0.067,0.771,-0.25,0.642,0.435,0.5762,-0.4494,0.3601,-0.58],
    [7,1,0.077,0.839,0.024,0.666,0.363,-0.4691,-0.4711,0.4953,0.5592],
    [8,0,0.071,0.622,-0.25,0.788,0.35,-0.2439,-0.5616,0.6089,-0.5043],
    [9,1,0.063,1.107,-0.479,0.508,0.101,0.094,-0.4741,-0.2569,0.8369],
    [10,1,0.061,1.207,-0.216,0.486,-0.186,0.0844,-0.8472,-0.3494,0.3913],
    [11,1,0.053,1.219,0.151,0.523,-0.132,-0.2895,0.6412,0.1744,-0.689],
    [12,1,0.067,1.103,0.361,0.422,0.122,0.3058,-0.8948,-0.253,0.2045],
    [13,2,0.037,1.176,0.389,0.567,0.49,0.1582,-0.6202,0.1063,0.7609],
    [14,2,0.042,1.336,-0.518,0.608,0.242,0.1404,-0.1983,-0.2095,0.9471],
    [15,2,0.036,1.111,-0.38,0.459,-0.192,0.1738,-0.5211,-0.2767,0.7885],
    [16,2,0.038,1.161,0.095,0.461,-0.319,0.3498,-0.2124,-0.0444,0.9114],
    [17,2,0.04,1.186,0.461,0.474,0.185,-0.218,-0.0403,-0.2753,-0.9354]]];
const pileTurn=(q,v)=>{ const [x,y,z,w]=q, a=2*(y*v[2]-z*v[1]), b=2*(z*v[0]-x*v[2]), c=2*(x*v[1]-y*v[0]); return [v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]; };
// By level: h how high the fire's heart lies, c how far from it the wood is charred, t whether it burns, hr how far out the coals glow, a how much ash,
// top how high the wood stands, n how many loose coals lie on the bed; l the light it gives, s its smoke
const PILE={geo:new Map(),fl:new Map(),near:23,far:28,mat:null,ms:0,
  L:[{h:0.05,c:0.70,t:0,hr:0.3,a:1,top:0.16,n:30,l:0,s:0},{h:0.06,c:1.15,t:0.95,hr:0.60,a:0.75,top:0.31,n:74,l:0.5,s:0.55,w:0.34,g:0.56},{h:0.15,c:0.80,t:1,hr:0.60,a:0.55,top:0.58,n:56,l:0.78,s:0.75,w:0.16,g:0.36},{h:0.24,c:0.64,t:1,hr:0.58,a:0.42,top:0.84,n:44,l:0.95,s:0.9},{h:0.34,c:0.58,t:1,hr:0.56,a:0.32,top:1.21,n:34,l:1.12,s:1.05}],
  bark:[[0.44,0.37,0.30],[0.38,0.32,0.26],[0.49,0.43,0.36],[0.42,0.40,0.31]],wood:[[0.74,0.58,0.40],[0.68,0.52,0.36],[0.79,0.65,0.47]]};
const pileBed=(x,z)=>0.05*Math.max(0,1-Math.hypot(x,z)/0.62);
// the wood as one shape. rows: the logs; Q: how it burns; k: how many times a campfire's size; nr: seen from near. Each point carries `burn`: how charred,
// how hot, how much ash, how much of the fire's own light falls on it (worked out here once, from where it lies about the fire's heart)
function woodFire(rows,Q,k,nr,o){ o=o||{}; const P=[], N=[], C=[], S=[], U=[], V=[], B=[], I=[], at=[], ex=o.ex||1, bx=o.bx||1, BR=o.R||1, bed=o.bed||pileBed; let n=0, sd=o.sd||7; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  const by=v=>1+Math.round(clamp(v,0,254)), b8=v=>Math.round(clamp(v,0,1)*255);
  const W=rows.map(r=>({r,q:r.slice(7),a:pileTurn(r.slice(7),[0,1,0]),h:r[3]/2,c:[r[4],r[5],r[6]]}));
  const put=(p,w,c,ao,s,u,v,b)=>{ const m=Math.sqrt(ao); P.push(p[0]*k,p[1]*k,p[2]*k); N.push(w[0],w[1],w[2]); C.push(c[0]*m,c[1]*m,c[2]*m); S.push(s); U.push(u/255); V.push((v-128)/127); B.push(b8(b[0]),b8(b[1]),b8(b[2]),b8(b[3])); return n++; };
  // how much of the open sky a point sees: little where another log lies close, or the bed
  const open=(p,w,me)=>{ const x=p[0]+w[0]*0.02, y=p[1]+w[1]*0.02, z=p[2]+w[2]*0.02; let ao=1; for(const L of W){ if(L===me) continue; const dx=x-L.c[0], dy=y-L.c[1], dz=z-L.c[2], t=clamp(dx*L.a[0]+dy*L.a[1]+dz*L.a[2],-L.h,L.h), g=Math.hypot(dx-L.a[0]*t,dy-L.a[1]*t,dz-L.a[2]*t)-L.r[2]; if(g<0.07) ao*=0.42+0.58*Math.max(0,g)/0.07; }
    const g=y-bed(x,z); if(g<0.08) ao*=0.5+0.5*Math.max(0,g)/0.08; return Math.max(0.16,ao); };
  const burn=(p,w,j)=>{ const x=p[0]/ex, rr=Math.hypot(x,p[2]), dx=-x, dy=Q.h-p[1], dz=-p[2], d=Math.hypot(dx,dy,dz)||1e-6, f=Math.max(0,(dx*w[0]+dy*w[1]+dz*w[2])/d), un=0.5-0.5*w[1], up=Math.max(0,p[1]-Q.top*0.5)*0.55, face=Math.max(un,f);
    const ch=(1-smooth(Q.c*0.55,Q.c*1.2,Math.hypot(rr,up)))*(0.62+0.46*face)+j*0.24, ht=Q.t*(1-smooth(0.10,Q.hr,Math.hypot(rr,(p[1]-Q.h*0.5)*0.85)))*((Q.g||0.22)+(1-(Q.g||0.22))*face);
    return [ch,ht,Q.a*(Q.t?0.6:1)*(0.55+0.45*(1-smooth(0.1,0.6,rr))),Q.t*f/(1+d*d*9)]; };
  for(const L of W){ const [id,kind,r,len]=L.r, X=pileTurn(L.q,[1,0,0]), Z=pileTurn(L.q,[0,0,1]), a=L.a, h1=((id*0.618+0.17)%1), h2=((id*0.377+0.41)%1), j=h1-0.5, sdg=(id*23+11)&63, bark=PILE.bark[id&3], wood=PILE.wood[id%3], v0=n, long=len>0.5;
    const T=nr?(long?[0,0.035,0.2,0.36,0.5,0.64,0.8,0.965,1]:[0,0.08,0.36,0.68,0.94,1]):long?[0,0.26,0.5,0.74,1]:[0,0.5,1], m=T.length, bend=kind===2?0.030:kind?0.004:0.010, bx=Math.cos(h2*6.283)*bend, bz=Math.sin(h2*6.283)*bend, tp=(h2-0.5)*(kind===2?0.5:0.16);
    const R=T.map(t=>r*(1+tp*(t-0.5)*-1+(kind===1?0:0.035*Math.sin(t*17+id)))*(nr&&(t===0||t===1)?0.95:1)*(Q.w?1-Q.w*(1-smooth(0.12,0.50,Math.hypot(...[0,2].map(i=>L.c[i]+a[i]*(t-0.5)*len)))):1)), mid=T.map(t=>{ const s=(t-0.5)*len, b=(t-0.5)*(t-0.5)*4-0.5; return [0,1,2].map(i=>L.c[i]+a[i]*s+X[i]*bx*b+Z[i]*bz*b); });
    const spot=(i,x,z)=>[0,1,2].map(q=>mid[i][q]+(X[q]*x+Z[q]*z)*R[i]), dir=(x,z)=>[0,1,2].map(q=>X[q]*x+Z[q]*z);
    // a strip of faces along it: pts across, their light, grain
    const strip=(pts,nor,g,col,mir)=>{ const c=pts.length, ids=[]; for(let i=0;i<m;i++){ ids.push([]); for(let e=0;e<c;e++){ const p=spot(i,pts[e][0],pts[e][1]), w=nor[e], f=e/(c-1), v=mir?(f<0.5?f*2:2-f*2):f; ids[i].push(put(p,w,col,open(p,w,L),g[0],by(T[i]*g[1]),by(v*g[2]),burn(p,w,j))); } }
      for(let i=0;i+1<m;i++) for(let e=0;e+1<c;e++) I.push(ids[i][e],ids[i+1][e],ids[i][e+1],ids[i][e+1],ids[i+1][e],ids[i+1][e+1]); };
    let ring; if(kind===1){ const c=nr?6:2, arc=[]; for(let i=0;i<=c;i++){ const t=(-66+132*i/c)*Math.PI/180; arc.push([Math.cos(t),Math.sin(t)]); } const ap=[-0.96,0], A=arc[0], Y=arc[c], gb=grain(2,len*k,2.3*r*k,sdg), gs=grain(1,len*k,1.65*r*k,sdg^21), fl=(p,q)=>{ const x=q[1]-p[1], z=-(q[0]-p[0]), l=Math.hypot(x,z); return dir(x/l,z/l); };
      strip(arc,arc.map(p=>dir(p[0],p[1])),gb,bark); let w=fl(Y,ap); strip([Y,ap],[w,w],gs,wood); w=fl(ap,A); strip([ap,A],[w,w],gs,wood); ring=[...arc,ap]; }
    else { const c=nr?(kind===2?7:11):(kind===2?4:5), pts=[]; for(let i=0;i<=c;i++){ const t=i/c*6.283185, e=i%c, q=kind===2?1:1+0.045*Math.sin(e*2.4+id*1.7); pts.push([Math.cos(t)*q,Math.sin(t)*q]); } strip(pts,pts.map(p=>{ const l=Math.hypot(p[0],p[1]); return dir(p[0]/l,p[1]/l); }),grain(2,len*k,3.1416*r*k,sdg),bark,true); ring=pts.slice(0,c); }
    // its two sawn ends, their rings round its heart
    const cut=2+(3*4096+2*512+2*64+(sdg&63))/32768, cx=kind===1?-0.96:0, ks=kind===1?60:120; for(const i of [0,m-1]){ const w=i?a:a.map(v=>-v), c=put(mid[i],w,wood,open(mid[i],w,L),cut,by(127-cx*ks),128,burn(mid[i],w,j)), q=ring.map(p=>{ const s=spot(i,p[0],p[1]); return put(s,w,wood,open(s,w,L),cut,by(127+(p[0]-cx)*ks),by(127+p[1]*ks),burn(s,w,j)); }); for(let e=0;e<q.length;e++){ const f=q[(e+1)%q.length]; i?I.push(c,f,q[e]):I.push(c,q[e],f); } }
    at.push([v0,n-v0,L.r]); }
  // the bed: coals in a low mound, going out to ash by the stones, its edge under the ground
  { const RR=nr?[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.92]:[0,0.3,0.55,0.75,0.92], s=nr?26:11, ids=[], g=[0.33,0.28,0.235]; RR.forEach((q,i)=>{ ids.push([]); for(let e=0;e<=s;e++){ const t=(e%s)/s*6.283185, wb=q*(1+0.05*Math.sin(t*3+1.3)+0.035*Math.sin(t*7)), x=Math.cos(t)*wb*BR, z=Math.sin(t)*wb*BR, y=q>0.9?-0.06*BR:bed(x,z)+0.012*BR+(nr?0.006*BR*Math.sin(x*31+z*17)*Math.sin(z*37-x*11):0), w=[Math.cos(t)*0.10,0.99,Math.sin(t)*0.10], p=[x*bx,y,z];
        ids[i].push(put(p,w,g,i?open([p[0],y+0.03,z],w,null):0.5,0,0,128,[1.2-smooth(0.42,0.82,q)*1.15,Q.t*(1-smooth(0.12,Q.hr/BR,q)),Q.a*0.55+0.75*smooth(0.24,0.66,q),0])); } });
    for(let i=0;i+1<RR.length;i++) for(let e=0;e<s;e++) I.push(ids[i][e],ids[i][e+1],ids[i+1][e],ids[i][e+1],ids[i+1][e+1],ids[i+1][e]); }
  // loose coals on it
  if(nr) for(let i=0;i<Q.n;i++){ const t=rnd()*6.283185, d=(0.05+0.58*Math.sqrt(rnd()))*BR, x=Math.cos(t)*d, z=Math.sin(t)*d, s=(0.018+0.019*rnd()*rnd())*Math.sqrt(BR), ry=rnd()*3.14, cy=Math.cos(ry), sy=Math.sin(ry), e=[1+0.7*rnd(),0.8+0.4*rnd(),0.8+0.3*rnd()], y=bed(x,z)+s*0.55, hot=0.55+0.55*rnd(), K=[]; for(let q=0;q<8;q++){ const a=(q&1?1:-1)*e[0]*(0.72+0.5*rnd()), b=(q&2?1:-1)*e[1]*(0.72+0.5*rnd()), c=(q&4?1:-1)*e[2]*(0.72+0.5*rnd()); K.push([x*bx+(a*cy+c*sy)*s,y+b*s,z+(c*cy-a*sy)*s]); }
    for(const f of [[1,3,5,7],[4,6,0,2],[2,6,3,7],[4,0,5,1],[5,7,4,6],[0,2,1,3]]){ const [A,E,F,H]=f.map(q=>K[q]), u=[E[0]-A[0],E[1]-A[1],E[2]-A[2]], v=[F[0]-A[0],F[1]-A[1],F[2]-A[2]]; let w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]; const l=Math.hypot(w[0],w[1],w[2])||1; w=w.map(q=>q/l); const b=[1.2,Q.t*hot*(1-smooth(0.16,Q.hr*1.04,d))*(1.05-0.3*Math.max(0,w[1])),Q.a*(0.4+0.6*rnd())+0.4*smooth(0.3,0.62,d/BR),0], id=[A,E,F,H].map(p=>put(p,w,[0.4,0.38,0.36],clamp(0.55+0.45*w[1]+0.2,0.3,1),0,0,128,b)); I.push(id[0],id[1],id[2],id[2],id[1],id[3]); } }
  const g=new THREE.BufferGeometry(), F=(a,c)=>new THREE.Float32BufferAttribute(a,c); g.setAttribute('position',F(P,3)); g.setAttribute('normal',F(N,3)); g.setAttribute('color',F(C,3)); g.setAttribute('surf',F(S,1)); g.setAttribute('cutU',F(U,1)); g.setAttribute('cutV',F(V,1)); g.setAttribute('burn',new THREE.BufferAttribute(new Uint8Array(B),4,true)); g.setIndex(I); g.computeBoundingSphere(); g.userData.clay=g; g.userData.at=at; return g; }
function pileGeo(k,lv,nr){ const key=k+'_'+lv+(nr?'n':'f'); let G=PILE.geo.get(key); if(!G){ const t0=performance.now(); G=woodFire(k<0.5?torchRows(lv):PILE_AT[lv],k<0.5?TORCH_Q[lv]:PILE.L[lv],k<0.5?1:k,nr,k<0.5?{bed:(x,z)=>0.02*Math.max(0,1-Math.hypot(x,z)/0.10),R:0.125}:null); PILE.geo.set(key,G); PILE.ms=Math.max(PILE.ms,performance.now()-t0); } return G; }

// ---- wood on fire: char that has split into small blocks across the grain, fire in the splits, whole coals where it is hottest, ash on what looks up ----
const BURN_GLSL=`
varying vec4 vBurn; uniform float uFt; vec3 burnGlow=vec3(0.0);
void burnSurface(inout vec3 col){
  bool wood=vSurf>1.9&&vSurf<2.5; vec3 N=normalize(vClayN), aN=abs(N), p0=dFdx(vClayP), p1=dFdy(vClayP); vec2 q=aN.y>0.6?vClayP.xz:aN.x>aN.z?vClayP.zy:vClayP.xy; float end=0.0;
  if(wood){ float k=floor((vSurf-2.0)*32768.0+0.5), sd=mod(k,64.0); k=floor(k/64.0+0.001); float ev=mod(k,8.0); k=floor(k/8.0+0.001); float eu=mod(k,8.0), kind=floor(k/8.0+0.001); end=step(2.5,kind); q=vec2(vCut.x*255.0-1.0,vCut.y*127.0+127.0)/256.0*vec2(exp2(eu-2.0),exp2(kind<0.5?ev:ev-2.0))*(1.0-0.8*end)+vec2(sd*1.37,sd*2.11); }
  float px=max(length(p0),length(p1))*uFine, n1=vnz(q*vec2(7.0,11.0)+3.0), n2=vnz(q*vec2(23.0,31.0)+9.0), rag=(n1-0.5)*0.62+(n2-0.5)*0.34;
  float on=step(0.004,vBurn.x), ch=on*smoothstep(0.34,0.48,vBurn.x+rag*0.6), sc=on*smoothstep(0.10,0.44,vBurn.x+rag*0.55); vec3 c=col*col*mix(vec3(1.0),vec3(0.30,0.20,0.14),sc);
  float f=wood?38.0:27.0, nr=1.0-smoothstep(0.18,0.60,px*f), e=1.0; vec2 A=vec2(0.0), E2=vec2(0.0), w=q*vec2(f*0.72,f*1.12)+(vec2(n2,vnz(q*29.0+40.0))-0.5)*0.55; if(ch>0.01&&nr>0.01) e=plates(w,A,E2);
  float bl=mix(0.5,vnz((w+A)*3.7+1.7),nr), hb=vBurn.y*(0.58+0.84*vnz(q*4.3+vec2(uFt*0.11,-uFt*0.07)))*(0.88+0.12*sin(uFt*1.9+n1*9.0)), wd=0.07+0.15*hb, cr=mix(wd*1.7,1.0-smoothstep(wd*0.45,wd,e),nr);
  float up=smoothstep(-0.10,0.80,N.y+(n2-0.5)*0.9+(n1-0.5)*0.5), ob=mix(bl,0.30+0.55*n2,smoothstep(0.55,0.95,vBurn.z)), as=clamp(vBurn.z*1.45*up*(0.30+0.95*ob),0.0,1.0)*(1.0-0.8*cr*(1.0-0.6*smoothstep(0.6,1.0,vBurn.z))); as=as*as*(3.0-2.0*as);
  c=mix(c,mix(vec3(0.021,0.020,0.021)*(0.55+0.95*bl)*(1.0-0.6*cr),vec3(0.175,0.158,0.140)*(0.34+1.12*n2)*(0.60+0.72*n1),as),ch);
  float em=smoothstep(0.40,0.98,hb+(bl-0.5)*0.80), g=ch*(cr*smoothstep(0.05,0.42,hb)*1.05+em*(1.0-0.75*as)*0.80);
  vec3 gl=mix(vec3(0.62,0.032,0.003),vec3(2.0,0.36,0.040),smoothstep(0.04,0.62,g)); gl=mix(gl,vec3(2.9,1.20,0.30),smoothstep(0.66,1.25,g));
  burnGlow=gl*g+c*vec3(3.0,1.10,0.28)*vBurn.w*(0.75+0.5*vnz(vec2(uFt*3.3,q.x*1.7+uFt*0.9)));
  vec2 s0=dFdx(q), s1=dFdy(q); vec3 a1=cross(p1,N), a0=cross(N,p0), S=a1*s0.x+a0*s1.x, T=a1*s0.y+a0*s1.y; S*=inversesqrt(max(dot(S,S),1e-20)); T*=inversesqrt(max(dot(T,T),1e-20));
  vec3 bn=sOn>0.5?sWN:N; sWN=normalize(mix(bn,N,ch*0.7)-(S*A.x+T*A.y)*1.15*ch*nr*(1.0-0.75*as)); sOn=1.0; sAO*=1.0-0.4*ch*cr*nr; sRough=mix(sRough,mix(0.58,0.96,as),ch); col=sqrt(max(c,0.0));
}
`;
function burnShader(sh){ clayShader(sh); sh.uniforms.uFt=FLAME.U.uT;
  sh.vertexShader='attribute vec4 burn;\nvarying vec4 vBurn;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvBurn=burn;');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',BURN_GLSL+'void main() {').replace('clayWeather(diffuseColor.rgb);','clayWeather(diffuseColor.rgb);\nburnSurface(diffuseColor.rgb);').replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','outgoingLight+=burnGlow;\n gl_FragColor = vec4( outgoingLight, diffuseColor.a );'); }
const burnMat=(()=>{ const m=toonMat({vertexColors:true}); m.onBeforeCompile=burnShader; m.customProgramCacheKey=()=>'burn'; return m; })();

// ---- its flames: tongues that come up between the logs, each from its own place (`root`), as many and as tall as the wood ----
// by level, outer then inner: x, y, z of its foot, how wide, how tall (metres at a campfire)
const PILE_FL=[[[],[]],
  [[[0.07,0.05,0.04,0.40,0.46],[-0.20,0.05,-0.08,0.30,0.32],[0.15,0.04,0.21,0.24,0.24]],[[0.07,0.05,0.04,0.24,0.28]]],
  [[[0.02,0.17,0.0,0.80,1.02],[-0.19,0.13,0.12,0.52,0.68],[0.20,0.12,-0.10,0.52,0.64],[0.02,0.06,0.28,0.36,0.40]],[[0.02,0.15,0.0,0.46,0.60],[-0.17,0.12,0.11,0.30,0.38]]],
  [[[0.0,0.32,0.0,1.0,1.42],[0.21,0.26,0.12,0.66,1.0],[-0.21,0.24,0.10,0.66,0.95],[0.02,0.20,-0.25,0.64,0.88],[-0.31,0.10,-0.22,0.42,0.52]],[[0.0,0.28,0.0,0.58,0.84],[0.17,0.22,0.10,0.38,0.55],[-0.17,0.20,0.07,0.38,0.52]]],
  [[[0.0,0.52,0.0,1.22,1.85],[0.23,0.42,0.10,0.80,1.32],[-0.21,0.40,0.16,0.78,1.22],[0.04,0.36,-0.25,0.80,1.25],[0.38,0.16,-0.18,0.52,0.74],[-0.38,0.14,-0.10,0.52,0.72],[0.05,0.12,0.40,0.50,0.68]],[[0.0,0.46,0.0,0.72,1.10],[0.19,0.36,0.09,0.46,0.74],[-0.18,0.32,0.12,0.46,0.70],[0.05,0.22,0.30,0.34,0.46]]],
  [[[0.0,0.11,0.0,0.46,0.58],[-0.20,0.09,-0.02,0.32,0.40],[0.21,0.09,0.03,0.32,0.38],[0.05,0.05,0.13,0.22,0.22]],[[0.0,0.10,0.0,0.28,0.36],[-0.17,0.08,0.0,0.20,0.24]]]];   // (the last: a hearth's)
const PILE_FY=0.35;
function pileFlame(k,hk,lv,i){ const key=[k,hk,lv,i].join('_'); let g=PILE.fl.get(key); if(g) return g; const P=[], R=[], U=[], I=[]; let top=0.3;
  (PILE_FL[lv][i].length?PILE_FL[lv][i]:[[0,0,0,0.001,0.001]]).forEach(([x,y,z,w,h],j)=>{ const b=j*4; w*=k*hk; h*=k*hk; for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]]){ P.push((u-0.5)*w,(v-0.10)*h,((j*0.37+i*0.21)%1)*0.5); R.push(x*k,(y-PILE_FY)*k,z*k); U.push(u,v); } I.push(b,b+1,b+2,b+2,b+1,b+3); top=Math.max(top,(y-PILE_FY)*k+h); });
  g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('root',new THREE.Float32BufferAttribute(R,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,top*0.5,0),Math.max(0.9*k,top*0.5+0.6*k)); g.userData.top=top; PILE.fl.set(key,g); return g; }
// a torch's basket: sticks that stand in it and lean on its hoop
const TORCH_Q=[{h:0.02,c:0.4,t:0,hr:0.1,a:0.8,top:0.14,n:8},{h:0.03,c:0.5,t:1,hr:0.16,a:0.6,top:0.17,n:16},{h:0.08,c:0.26,t:1,hr:0.22,a:0.4,top:0.26,n:12},{h:0.12,c:0.26,t:1,hr:0.24,a:0.3,top:0.36,n:8},{h:0.16,c:0.28,t:1,hr:0.26,a:0.25,top:0.45,n:6}];
const torchRows=lv=>{ const n=[4,3,5,6,8][lv], L=[0.15,0.17,0.21,0.27,0.33][lv], o=[], row=(i,kind,r,l,f,t,a)=>{ const h=Math.hypot(t,1), d=[Math.cos(a)*t/h,1/h,Math.sin(a)*t/h], w=1+d[1], c=[d[2],0,-d[0]], q=Math.hypot(c[0],c[2],w); o.push([i,kind,r,l,Math.cos(a)*f+d[0]*l/2,0.012+l/2*d[1],Math.sin(a)*f+d[2]*l/2,c[0]/q,0,c[2]/q,w/q]); };
  for(let i=0;i<n;i++){ const a=i/n*6.283185+0.5*((i*0.618)%1), r=0.017+0.006*((i*0.377)%1), f=0.05; row(i,i%3===1?1:i%3?2:0,r,L*(0.72+0.5*((i*0.77)%1)),f,(0.137-r-f)/0.17,a); } if(lv>2) row(9,0,0.024,L*1.18,0,0.03,1); return o; };
const torchBasket=()=>yIron('torchbasket',S=>{ const hoop=(y,r)=>{ const L=[]; for(let i=0;i<=14;i++){ const a=i/14*6.283185; L.push([Math.cos(a)*r,y,Math.sin(a)*r]); } for(let i=0;i<14;i++) yRod(S,[L[i],L[i+1]],0.009,5,1,{no:'az'}); }; hoop(0.18,0.147); hoop(0.06,0.116);
  for(let i=0;i<7;i++){ const a=i/7*6.283185, c=Math.cos(a), n=Math.sin(a); yRod(S,[[c*0.09,-0.005,n*0.09],[c*0.156,0.205,n*0.156]],0.0085,5,1); } yRod(S,[[0,-0.06,0],[0,0.004,0]],[0.055,0.103],12,1); });
// the lip of a great fire's bowl, that keeps its coals in
const pileRim=()=>yWall('pilerim',W=>W.turn([[1.0,-0.10],[1.045,-0.06],[1.055,0.045],[1.02,0.085],[0.955,0.08],[0.935,-0.10]],0,Math.PI*2,28));

// ---- a fire's heap in the world: which one it shows, from how near, and the change from one to the next ----
const PILE_K=[0.3,1,1.3,1.36,1.76,2.45], PILE_HK=[1,1,1.05,1.15,1.25,1.4], PILE_AIM=[0.25,1.2,1.35,1.5,2,2.8];   // (the last: half as wide as what you look at to lay wood on)
const pileLevel=s=>s.type!=='tower'?3:!s.fac||!(s.fuel>0)?0:clamp(1+Math.floor(Math.round(s.fuel)/TIERS[s.tier].cap*4),1,4);
function pileLook(s){ const p=s.pile, gas=s.powered==='gas', lv=gas?3:Math.max(1,p.lv), h=s.flames[0].children.find(o=>o.userData.halo), z=(p.k<0.5?0.75:1.7*p.k*p.hk)*[0,0.42,0.68,0.88,1.05][lv]; p.gas=gas; s.flames[0].geometry=pileFlame(p.k,p.hk,lv,0); s.flames[1].geometry=pileFlame(p.k,p.hk,lv,1); if(h) h.scale.set(4.4*z,4.0*z,1); s.firePl=null; if(typeof SMOKE!=='undefined') SMOKE.dirty=true;
  if(s.type==='tower') s.aim={x:s.x,z:s.z+p.z,y0:s.y,y1:s.y+p.y+p.k*Math.max(0.35,PILE.L[p.lv].top),hx:PILE_AIM[Math.min(5,s.tier)],hz:PILE_AIM[Math.min(5,s.tier)],ry:0}; }
// s: the fire, in its group g; the heap's foot at y (z aside from the middle), leaning as the ground does; was: the heap it had before it was built anew
function pileSet(s,g,k,hk,y,z,lean,was){ const lv=pileLevel(s), p=s.pile={k,hk,y,z,lv,nr:false,m:new THREE.Mesh(pileGeo(k,lv,false),burnMat),nx:0,f:s.fuel||0,g:1,mv:null,soot:false,gas:false};
  p.m.position.set(0,y,z); if(lean) p.m.quaternion.copy(lean); p.m.castShadow=p.m.receiveShadow=true; g.add(p.m); for(const f of s.flames.slice(0,2)){ f.position.set(0,y+PILE_FY*k,z); f.scale.setScalar(1); } pileLook(s); if(was&&was.k===k&&was.lv!==lv&&was.nr){ p.lv=was.lv; p.nr=true; p.m.geometry=pileGeo(k,was.lv,true); } }
// the ground's lean under it (gy: the height at a point, from the fire's foot)
const pileLean=(gy,r)=>new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-(gy(r,0)-gy(-r,0))/(2*r),1,-(gy(0,r)-gy(0,-r))/(2*r)).normalize());
// the stones round it are black on the side the fire licks
function pileSoot(s){ const p=s.pile, k=p.k; if(!s.group) return; for(const m of [s.group,...s.group.children]){ const A=m.isMesh&&m!==p.m&&!m.isInstancedMesh&&!s.flames.includes(m)&&m.geometry.attributes, c=A&&A.surf&&A.color, P=A&&A.position, N=A&&A.normal; if(!c) continue; let n=0;
    for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i)-p.y, z=P.getZ(i)-p.z, r=Math.hypot(x,z); if(r<0.4*k||r>1.36*k||y<-0.35*k||y>0.75*k) continue; const nx=N.getX(i), ny=N.getY(i), nz=N.getZ(i), inn=-(nx*x+nz*z)/r/(Math.hypot(nx,ny,nz)||1), f=1-0.80*smooth(-0.10,0.60,inn)*(1-0.72*smooth(0.05*k,0.22*k,y))*(1-smooth(1.0*k,1.36*k,r)); c.setXYZ(i,c.getX(i)*f,c.getY(i)*f*0.97,c.getZ(i)*f*0.92); n++; } if(n) c.needsUpdate=true; } }
// from heap a to heap b (the same one: wood laid on that does not make it a size bigger). Its logs go to where they lie next, burn down into the coals, or fall on
function pileGo(s,a,b){ const p=s.pile, up=b>=a, own=up?b:a, src=pileGeo(p.k,own,true), G=src.clone(), P=G.attributes.position.array, N=G.attributes.normal.array, R=new Map(PILE_AT[up?a:b].map(r=>[r[0],r])), L=[], k=p.k; G.userData=Object.assign({},src.userData,{clay:G}); let n=0;
  const topTwo=new Set(a===b?src.userData.at.map(e=>e[2]).sort((u,v)=>v[6]-u[6]).slice(0,2):[]);
  for(const [st,cn,r] of src.userData.at){ const o=R.get(r[0]), q0=r.slice(7), qi=[-q0[0],-q0[1],-q0[2],q0[3]], v=new Float32Array(cn*3), w=new Float32Array(cn*3); for(let i=0;i<cn;i++){ const j=(st+i)*3, e=pileTurn(qi,[P[j]/k-r[4],P[j+1]/k-r[5],P[j+2]/k-r[6]]), f=pileTurn(qi,[N[j],N[j+1],N[j+2]]); v.set(e,i*3); w.set(f,i*3); }
    const me={x:r.slice(4,7),q:q0,r:1,l:1}, it=o&&{x:o.slice(4,7),q:o.slice(7),r:o[2]/r[2],l:o[3]/r[3]}, M={st,cn,v,w,A:me,B:me,t0:0,d:0.4,fall:0,done:false};
    if(a===b){ if(!topTwo.has(r)) continue; M.fall=0.85; M.t0=0.05+0.22*n++; M.d=0.36; } else if(up){ if(it) M.A=it; else { M.fall=0.75+0.1*(n%3); M.t0=0.12+0.12*n++; M.d=0.36; } }
    else { M.d=0.75; M.t0=0.05*(n++%5); M.B=it||{x:[r[4]*0.6,Math.max(0.03,r[5]*0.22),r[6]*0.6],q:q0,r:0.3,l:0.7}; }
    L.push(M); }
  // (what falls stands above the heap until it is let go: folded away until then)
  if(G.boundingSphere){ G.boundingSphere=G.boundingSphere.clone(); G.boundingSphere.radius+=1*k; } if(p.mv) p.mv.G.dispose(); p.mv={G,L,t:0}; p.m.geometry=G; p.m.updateMatrixWorld(true); pileMove(s,0);
  if(!up&&b>0) pileSparks(s,0.12*k,14); }
const _plV=new THREE.Vector3();
function pileSparks(s,y,n){ if(s.powered||!running||!player) return; const p=s.pile; _plV.set((Math.random()-0.5)*0.3*p.k,y,(Math.random()-0.5)*0.3*p.k); p.m.localToWorld(_plV); burst(_plV.x,_plV.y,_plV.z,'#ff9a3a',n,1); const d=Math.hypot(s.x-player.x,s.z-player.z); if(d<16) sfx(n>8?'crackle':'wood',(n>8?2.2:1.5)*(1-d/18)); }
function pileMove(s,dt){ const p=s.pile, M=p.mv, G=M.G, P=G.attributes.position.array, N=G.attributes.normal.array, k=p.k; M.t+=Math.min(dt,0.05); let live=false;
  for(const L of M.L){ if(L.done) continue; const u=clamp((M.t-L.t0)/L.d,0,1), e=L.fall?1:u*u*(3-2*u), A=L.A, B=L.B, sg=A.q[0]*B.q[0]+A.q[1]*B.q[1]+A.q[2]*B.q[2]+A.q[3]*B.q[3]<0?-1:1; let q=A.q.map((v,i)=>v*sg*(1-e)+B.q[i]*e); if(L.fall){ const a=(1-u)*0.3, S=Math.sin(a/2), C=Math.cos(a/2), [x,y,z,w]=q; q=[S*w+C*x,C*y-S*z,C*z+S*y,C*w-S*x]; } const l=Math.hypot(q[0],q[1],q[2],q[3]); q=q.map(v=>v/l);
    const x=A.x[0]+(B.x[0]-A.x[0])*e, y=A.x[1]+(B.x[1]-A.x[1])*e+(L.fall?L.fall*(1-u*u):0), z=A.x[2]+(B.x[2]-A.x[2])*e, hid=L.fall&&u<=0?0.0001:1, r=(A.r+(B.r-A.r)*e)*hid, len=(A.l+(B.l-A.l)*e)*hid, v=L.v, w=L.w;
    for(let i=0;i<L.cn;i++){ const j=(L.st+i)*3, o=i*3, c=pileTurn(q,[v[o]*r,v[o+1]*len,v[o+2]*r]), m=pileTurn(q,[w[o],w[o+1],w[o+2]]); P[j]=(c[0]+x)*k; P[j+1]=(c[1]+y)*k; P[j+2]=(c[2]+z)*k; N[j]=m[0]; N[j+1]=m[1]; N[j+2]=m[2]; }
    if(u<1) live=true; else { L.done=true; if(L.fall) pileSparks(s,(B.x[1]-0.05)*k,7); } }
  G.attributes.position.needsUpdate=G.attributes.normal.needsUpdate=true; if(!live){ p.mv=null; p.m.geometry=pileGeo(k,p.lv,p.nr); G.dispose(); } }
// a few times a second: how much wood it shows, and how finely
function pileStep(s,dt){ const p=s.pile; if(p.g!==1){ p.g+=(1-p.g)*Math.min(1,dt*1.7); if(Math.abs(p.g-1)<0.01) p.g=1; } if(p.mv) pileMove(s,dt); if((p.nx-=dt)>0) return; p.nx=0.18+0.12*(((s.id||1)*0.618)%1);
  const c=camera.position, d=Math.hypot(s.x-c.x,s.y+p.y-c.y,s.z-c.z), z=clamp(p.k,0.6,2), nr=d<(p.nr?PILE.far:PILE.near)*z, on=!s.powered&&d<300*z, lv=pileLevel(s), was=p.lv, f=s.fuel||0; if(p.m.visible!==on) p.m.visible=on; if(p.gas!==(s.powered==='gas')) pileLook(s);
  if(lv!==was){ p.lv=lv; p.g=was&&lv?clamp(PILE.L[was].top/PILE.L[lv].top,0.45,1.7):0.12; pileLook(s); if(nr&&on&&p.k>=0.5){ p.nr=true; pileGo(s,was,lv); } else { p.nr=nr; if(p.mv){ p.mv.G.dispose(); p.mv=null; } p.m.geometry=pileGeo(p.k,lv,nr); } }
  else if(f>p.f+2.5&&nr&&on&&!p.mv&&p.k>=0.5&&lv) pileGo(s,lv,lv); else if(nr!==p.nr&&!p.mv){ p.nr=nr; p.m.geometry=pileGeo(p.k,lv,nr); }
  p.f=f; if(!p.soot&&nr){ p.soot=true; pileSoot(s); } }
// (made while the world is: a first fire seen from near then costs nothing)
function pilePrep(){ for(const k of [1,0.6]) for(const lv of k===1?[4,3,2,1,0]:[3]) for(const nr of [true,false]) pileGeo(k,lv,nr); for(let lv=0;lv<5;lv++){ pileGeo(0.3,lv,true); pileGeo(0.3,lv,false); } hearthWood(); }

// ---- a hearth's wood: on the ash in the recess a round log and a split one, a thin one between, one laid over them (x along the wall, z out into the room) ----
// a row for PILE_AT's kind of list from where a log's middle is and which way it runs (a split one bark down)
const pileRow=(id,kind,r,len,c,d)=>{ const l=Math.hypot(d[0],d[1],d[2]), Y=d.map(v=>v/l), X=[Y[0]*Y[1],Y[1]*Y[1]-1,Y[2]*Y[1]], m=Math.hypot(X[0],X[1],X[2]), x=X.map(v=>v/m), z=[x[1]*Y[2]-x[2]*Y[1],x[2]*Y[0]-x[0]*Y[2],x[0]*Y[1]-x[1]*Y[0]], q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x),new THREE.Vector3(...Y),new THREE.Vector3(...z))); return [id,kind,r,len,c[0],c[1],c[2],q.x,q.y,q.z,q.w]; };
const hearthWood=()=>{ const key='hearth'; let G=PILE.geo.get(key); if(G) return G; const w=(x,z)=>0.03*Math.max(0,1-Math.hypot(x/2.3,z)/0.2);
  G=woodFire([pileRow(1,0,0.066,0.80,[-0.03,0.079,-0.10],[0.998,0,-0.06]),pileRow(4,1,0.060,0.72,[0.04,0.073,0.098],[0.995,0,0.10]),pileRow(6,2,0.031,0.62,[0.0,0.050,0.002],[1,0,0.02]),pileRow(3,0,0.055,0.64,[0.02,0.1945,0.0],[0.913,-0.0245,0.4077]),pileRow(8,2,0.026,0.44,[-0.13,0.1665,-0.02],[0.70,0.012,-0.714])],{h:0.10,c:0.34,t:1,hr:0.25,a:0.5,top:0.26,n:46},1,true,{ex:1.55,bx:2.3,R:0.23,bed:w,sd:31}); PILE.geo.set(key,G); return G; };
// a fire that always burns the same: its two flames and its wood (geo: how it lies; k, lv: whose flames) in g, its foot at x,y,z
const woodFlames=(g,geo,k,lv,x,y,z,ry)=>[FLAME.outer,FLAME.inner,burnMat].map((mt,i)=>{ const m=new THREE.Mesh(i<2?pileFlame(k,1,lv,i):geo,mt); m.position.set(x,y+(i<2?PILE_FY*k:0),z); m.rotation.y=ry||0; if(i<2) m.renderOrder=i+1; else m.receiveShadow=true; g.add(m); return m; });
function hearthFires(dt){ const F=HFIRE; if(!F.m) F.m=[0,1,2,3].map(()=>{ const M=woodFlames(scene,hearthWood(),1,5,0,0,0); for(const m of M) m.visible=false; return M; });
  F.t+=dt||0; for(let i=0;i<4;i++){ const h=F.h[i], M=F.m[i]; if(!h){ if(M[0].visible) M[0].visible=M[1].visible=M[2].visible=false; continue; }
    const p=rotL(h.x,h.z,h.ry,hearthX(h),-h.d/2+0.6), y=h.y+FLOOR_TOP()+0.031, k=0.95+Math.sin(F.t*13+h.x)*0.06; for(let j=0;j<3;j++){ const m=M[j]; if(j<2) m.scale.set(k,k*1.03,k); m.position.set(p[0],y+(j<2?PILE_FY:0),p[1]); m.rotation.y=h.ry; m.visible=true; } } }

// ---- a camp of outlaws: its fire burns too (each a thing like a built campfire, kept while its tents stand) ----
const CAMPS=[];
function campFire(P,x,y,z){ const gy=(a,b)=>groundAt(x+a,z+b)-y; for(let i=0;i<12;i++){ const a=i/12*6.283+0.08*Math.sin(i*5), d=0.80+0.02*Math.sin(i*3.7), k=0.165+0.03*Math.sin(i*2.3), u=Math.cos(a)*d, v=Math.sin(a)*d; P.push({g:fieldStone(i%6),m:TRS(u,gy(u,v)+k*0.22,v,i*1.7,k*1.12,k*0.86,k),c:['#77716a','#6a6660','#7f7668','#65625e'][i%4],surf:STONE_S}); }
  return mesh=>{ const s={type:'campfire',id:Math.abs(Math.round(x*7+z*13))%977+1,x,y,z,group:mesh,flames:[FLAME.outer,FLAME.inner].map((mt,k)=>{ const m=new THREE.Mesh(G.flame,mt); m.renderOrder=k+1; mesh.add(m); return m; })}; pileSet(s,mesh,0.75,1,gy(0,0)+0.012,0,pileLean(gy,0.5),null); CAMPS.push(s); }; }
function campFires(t,dt,fires){ for(let i=CAMPS.length-1;i>=0;i--){ const s=CAMPS[i]; if(!s.group.parent){ CAMPS.splice(i,1); continue; } pileStep(s,dt); const k=0.92+Math.sin(t*13+s.x)*0.07; s.flames[0].scale.set(k,k*1.04,k); fires.push(s); } }
