// ---- what you build yourself (edits162) ----
// The owner: "a lot of these things look very fake and plastic", "the side of a log should look like a tree that got chopped down", "nothing
// really clips". So what you build is made of what the towns are made of. Each kind is laid out here in its own frame (its door toward +z)
// with a kit: homes of the towns' kind (glass, roof, furniture, a hearth that warms), timber cut to length and standing in its own ground,
// logs with their bark on, stalls with goods, the yard's fences, hay and carts. A building keeps its homes, stalls and sacks in s.mini, so
// the furniture, the windows and the thieves' eyes find them as they find a town's; none of it is saved, it is all worked out again.
const BUILT={}, FITS={}, MINI={ver:-1,L:[]};
const minis=()=>{ if(MINI.ver!==structVer){ MINI.ver=structVer; MINI.L=structs.filter(s=>s.mini); } return MINI.L; };
const builtHomes=(x,z,r)=>{ const L=[]; for(const s of minis()) if(Math.abs(s.x-x)<r+22&&Math.abs(s.z-z)<r+22) for(const h of s.mini.houses) L.push(h); return L; };
// the bumps of a built home that stand at a place (a town's are asked of cityColsAt)
function builtColsAt(x,z){ const h=homeUnder(x,z,0.3); return h&&h.own?h.own.cols.filter(w=>w.own===h):null; }
const BWOOD={oak:'#6f5a45',dark:'#5a4636',pale:'#8c7355',old:'#83725f',bark:['#6b5b49','#5e5040','#756553','#665644']};

// a stone from the field: a ball of rock with faces struck flat here and there, their edges worn
// Stones. The faces of one: a dozen, spread all round it, some nearer its middle than others.
const stoneSides=k=>{ const q=mulberry(911+k*37), F=[], n=13; for(let i=0;i<n;i++){ const y=1-2*(i+0.5)/n+(q()-0.5)*0.22, a=i*2.39996+(q()-0.5)*0.9, c=Math.sqrt(Math.max(0,1-y*y)), l=Math.hypot(c,y); F.push([Math.cos(a)*c/l,y/l,Math.sin(a)*c/l,0.60+q()*0.34]); } return F; };
// one picked from a field: its faces flat, its edges worn round
const fieldStone=k=>yg('field'+k,()=>{ const F=stoneSides(k), S=new THREE.IcosahedronGeometry(1,2), A=S.attributes.position, P=[], N=[], I=[], at=new Map(); for(let v=0;v<A.count;v++){ const x=A.getX(v), y=A.getY(v), z=A.getZ(v), key=[x,y,z].map(w=>Math.round(w*500)).join(); let e=at.get(key); if(e===undefined){ e=P.length/3; at.set(key,e);
      let s=1e-6, nx=0, ny=0, nz=0; for(const f of F){ const c=x*f[0]+y*f[1]+z*f[2]; if(c<0.05) continue; const w=Math.pow(c/f[3],22); s+=w; const m=w/c; nx+=f[0]*m; ny+=f[1]*m; nz+=f[2]*m; } const r=Math.min(1,Math.pow(s,-1/22)), l=Math.hypot(nx,ny,nz)||1; P.push(x*r,y*r,z*r); N.push(nx/l,ny/l,nz/l); } I.push(e); }
  return lumpGeo(P,N,I,'field'+k); });
// one broken from the rock: the same faces cut sharp, each lit as flat as it is
const brokenStone=k=>yg('broken'+k,()=>{ const F=stoneSides(k+20), n=F.length, on=F.map(()=>[]), P=[], N=[], I=[]; for(let a=0;a<n;a++) for(let b=a+1;b<n;b++) for(let c=b+1;c<n;c++){ const [u,v,w]=[F[a],F[b],F[c]], x=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]], y=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]], z=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], d=u[0]*x[0]+u[1]*x[1]+u[2]*x[2]; if(Math.abs(d)<1e-4) continue;
      const p=[0,1,2].map(i=>(u[3]*x[i]+v[3]*y[i]+w[3]*z[i])/d); if(F.every(f=>f[0]*p[0]+f[1]*p[1]+f[2]*p[2]<f[3]+1e-5)) for(const i of [a,b,c]) on[i].push(p); }
  F.forEach((f,i)=>{ const L=on[i]; if(L.length<3) return; const t=Math.abs(f[1])<0.9?[f[2],0,-f[0]]:[0,-f[2],f[1]], l=Math.hypot(...t), u=t.map(e=>e/l), v=[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], m=[0,1,2].map(e=>L.reduce((o,p)=>o+p[e],0)/L.length), an=p=>{ const d=p.map((e,k)=>e-m[k]); return Math.atan2(dot(d,v),dot(d,u)); }, b=P.length/3; L.sort((a,b)=>an(a)-an(b)); for(const p of L){ P.push(...p); N.push(f[0],f[1],f[2]); } for(let e=1;e<L.length-1;e++) I.push(b,b+e,b+e+1); });
  return lumpGeo(P,N,I,'broken'+k); });
const lumpGeo=(P,N,I,key)=>{ const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); G.setIndex(I); G.userData.clayI=G; G.userData.hk=strHash(key); return G; };

// (how far along their length the long things of a yard rest on the ground)
const YLIE={bench:0.75,rack:0.9,trough:0.85};
function builtKit(s,g,ry){
  const P=[], cols=[], st=[], ramps=[], mini={houses:[],stalls:[],outsk:[]}, glow=[], soil={P:[],C:[],I:[]}, F=facById[s.fac], fc=F?F.color:'#7a3b30', q=mulberry((Math.round(s.x*31)^Math.round(s.z*17)^0x51d)>>>0);
  const W=(x,z)=>rotL(s.x,s.z,ry,x,z), gy=(x,z)=>{ const p=W(x,z); return groundAt(p[0],p[1])-s.y; };
  s.ry=ry; s.bare=null; s.sash=s.helve=s.beat=null; let H=null, HM=null, HY=0, th=0, sd=Math.floor(q()*64), shells=new Map();
  // a part, as a town takes it (cityMeshGen): which home it is of and which wall of it, what is small or inside
  const put=(B,G,x,y,z,r,sx,sy,sz,c,hid,rx)=>{
    const m=TRS(x,y,z,r,sx,sy,sz,rx); if(B) m.premultiply(B); if(!G.boundingBox) G.computeBoundingBox(); const b=G.boundingBox, e=m.elements, X=b.max.x-b.min.x, Y=b.max.y-b.min.y, Z=b.max.z-b.min.z;
    const p={g:G,m,c,surf:PSURF,pn:PANE,th,hid:hid||(H&&H.hid?-H.hid:0),k:H?PK:PK===8?8:7}; P.push(p); if(H){ p.by=HY; p.ty=HY+HOUSE_G; }
    if(H&&B===HM&&!rx){ let ex=X/2*Math.abs(sx), ez=Z/2*Math.abs(sz); const t=Math.abs(Math.sin(r||0)); if(t>0.9){ const u=ex; ex=ez; ez=u; } else if(t>0.1) ex=ez=Math.hypot(ex,ez);
      if(y+b.max.y*Math.abs(sy)<=HOUSE_G+0.25){ if(Math.abs(x)+ex<H.w/2-0.3&&Math.abs(z)+ez<H.d/2-0.3) p.det=1; else if(Math.abs(x)+ex<H.w/2-0.02&&Math.abs(z)+ez<H.d/2-0.02) p.det=2; if(Math.abs(x)-ex>H.w/2-HT-0.03||Math.abs(z)-ez>H.d/2-HT-0.03) p.inw=1; if(PANE) p.det=0; } }
    p.sm=!PANE&&(p.det===1||!!G.userData.near||Math.max(X*Math.hypot(e[0],e[1],e[2]),Y*Math.hypot(e[4],e[5],e[6]),Z*Math.hypot(e[8],e[9],e[10]))<0.62); return p; };
  const as=(sf,f)=>{ const p0=PSURF; PSURF=sf; f(); PSURF=p0; };
  const flush=()=>{ for(const [k,S] of shells) if(S.I.length){ const G=S.geo('built'), fe=k[0]==='!'; if(fe) G.userData.wd=undefined; as(fe?0.3:2,()=>put(null,G,0,0,0,0,1,1,1,fe?k.slice(1):k)); } shells.clear(); };
  const K={put,gy,W,q,fc,mini,ramps,soil,
    // what follows belongs to one thing (a shed, a pile, a cart): its parts are jointed into each other, and touch no other thing's
    thing(){ flush(); return ++th; },
    // the lowest ground within r of a place, the highest
    low(x,z,r){ let v=gy(x,z); for(let i=0;i<8;i++) v=Math.min(v,gy(x+Math.cos(i*0.7854)*r,z+Math.sin(i*0.7854)*r)); return v; },
    high(x,z,r){ let v=gy(x,z); for(let i=0;i<8;i++) v=Math.max(v,gy(x+Math.cos(i*0.7854)*r,z+Math.sin(i*0.7854)*r)); return v; },
    // sawn timber of a colour, gathered into one shape: stick(from, to, wide, high, seed, ends left out)
    timber(c){ let S=shells.get(c); if(!S) shells.set(c,S=roofShell()); return S; },
    iron(a,b,w,h,o,c){ K.timber('!'+(c||'#4b4640')).stick(a,b,w,h,1,o); },
    beam(a,b,w,h,c,o){ K.timber(c||BWOOD.oak).stick(a,b,w,h,(sd=sd+11&63),o); },
    // an upright: it goes down into its own ground
    post(x,z,top,w,c,d){ K.beam([x,gy(x,z)-0.4,z],[x,top,z],w,d||w,c,'a'); },
    // a log with its bark on from one place to another, r thick
    log(a,b,r,c,sf){ const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2], l=Math.hypot(x,y,z); as(sf===undefined?2.25:sf,()=>put(null,CGEO.log,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(x,z),r,l,r,c||BWOOD.bark[Math.floor(q()*4)],0,Math.acos(clamp(y/l,-1,1)))); },
    P(sf,G,c,x,y,z,r,rx,sx,sy,sz){ as(sf,()=>put(null,G,x||0,y||0,z||0,r||0,sx===undefined?1:sx,sy===undefined?(sx===undefined?1:sx):sy,sz===undefined?(sx===undefined?1:sx):sz,c,0,rx||0)); },
    stone(x,y,z,a,b,c,col,k,broken){ K.P(STONE_S,(broken?brokenStone:fieldStone)(k===undefined?Math.floor(q()*6):k%6),col||shade(['#77716a','#6a6660','#7f7668','#65625e'][Math.floor(q()*4)],0.88+q()*0.2),x,y,z,q()*6.28,0,a,b,c); },
    // a thing of the towns' yards: a fence's hay, a cart, a trough
    yard(t,x,z,r,o){ const p=W(x,z), S=o&&o.S||1, l=(YLIE[t]||0)*S, c=Math.cos(r||0), n=Math.sin(r||0); let y=o&&o.y!==undefined?o.y:t==='dummy'?K.low(x,z,0.4)+0.02:gy(x,z), a=0; if(l&&!(o&&o.y!==undefined)){ const u=gy(x-c*l,z+n*l), v=gy(x+c*l,z-n*l); y=(u+v)/2-Math.max(0,gy(x,z)-Math.min(gy(x+n*0.36,z+c*0.36),gy(x-n*0.36,z-c*0.36)))*0.8-0.015; a=clamp(Math.atan2(v-u,2*l),-0.35,0.35); } K.thing(); yardParts(Object.assign({t,x:p[0],z:p[1],ry:ry+(r||0),k:0},o),TRS(x,y,z,r||0,1,1,1).multiply(new THREE.Matrix4().makeRotationZ(a)).scale(new THREE.Vector3(S,S,S)),put,fc); },
    // a tool as people carry it, lying along z before it is turned
    arm(key,make,x,y,z,r,rx,k){ const M=TRS(x,y,z,r,k||1,k||1,k||1,rx); for(const [G,c,sf] of yArms(key,make)) as(sf,()=>put(M,G,0,0,0,0,1,1,1,c)); },
    // split rails between posts, along a line of places; on[i] false leaves the i-th stretch open
    fence(L,on){ K.thing(); L.forEach(([x,z],i)=>{ const a=L[i-1], b=L[i+1]; if(!((a&&(!on||on[i-1]!==false))||(b&&(!on||on[i]!==false)))) return; K.P(2,YD.post(),YC.old,x,gy(x,z),z,q()*6); });
      for(let i=0;i+1<L.length;i++){ if(on&&on[i]===false) continue; const a=L[i], b=L[i+1], ya=gy(a[0],a[1]), yb=gy(b[0],b[1]); for(const y of [0.4,0.82]){ const f=q()<0.5, u=f?b:a, v=f?a:b, e=0.03*(q()-0.5), p=[u[0],(f?yb:ya)+y+e,u[1]], d=[v[0]-u[0],(f?ya:yb)-(f?yb:ya)-2*e,v[1]-u[1]], l=Math.hypot(d[0],d[1],d[2]); K.P(2,YD.rail(q()<0.5?0:1),q()<0.5?YC.old:YC.oak,p[0],p[1],p[2],Math.atan2(d[0],d[2]),-Math.asin(d[1]/l),1,1,l); } } },
    // a bump, its foot and top over the building's own ground; a place to work or rest
    col(x,z,hx,hz,r,lo,hi,own){ const p=W(x,z); cols.push({x:p[0],z:p[1],rot:ry+(r||0),hx,hz,br:Math.hypot(hx,hz)+1.2,house:true,own,lo:lo===undefined?undefined:s.y+lo,hi:hi===undefined?undefined:s.y+hi}); },
    station(kind,x,z,y,o){ const p=W(x,z); st.push(Object.assign({kind,x:p[0],z:p[1],y:s.y+(y||0),s},o)); },
    // no grass grows here
    bare(x,z,hx,hz){ const p=W(x,z); (s.bare||(s.bare=[])).push([p[0],p[1],hx,hz,ry]); },
    stall(x,z,kind){ const p=W(x,z), y=K.high(x,z,0.9), o={x:p[0],y:s.y+y,z:p[1],ry,kind,fc,foot:y-K.low(x,z,1.15)+0.3}; mini.stalls.push(o); K.thing(); stallParts(o,TRS(x,y,z,0,1,1,1),put); K.col(x,z+0.25,1.1,0.4); },
    // things of the homes' kind standing out in the open (crates, barrels, sacks), each on its own ground: [kind, across, along, turn, size, more]
    goods(x,z,r,list){ const p=W(x,z), a=ry+(r||0), c=Math.cos(a), n=Math.sin(a), L=[], o={t:'sacks',x:p[0],z:p[1],ry:a}, y0=groundAt(p[0],p[1]); o._gf={x:p[0],y:y0,z:p[1],ry:a}; o._go={L}; for(const [k,lx,lz,t,S,m] of list){ const e=furnAdd(L,k,0,lx,lz,t||0,S||1,Object.assign({out:1,c:k==='sack'?HEMP:undefined},m)); e.y=groundAt(p[0]+lx*c+lz*n,p[1]-lx*n+lz*c)-y0-0.015+(m&&m.up||0); e.fr=2704; } mini.outsk.push(o); },
    // a lantern on an iron arm, on the face of a post or a wall
    lamp(x,z,y){ HGLOW=glow; doorLamp(TRS(0,(y||0),0,0,1,1,1),put,x,z); HGLOW=null; },
    // the floor under a place, a tunnel's too
    fl(x,z){ const p=W(x,z); return floorAt(p[0],s.y+0.9,p[1])-s.y; },
    // rails on sleepers from z0 to z1, up and down with the ground
    rails(z0,z1){ K.thing(); const n=Math.round((z1-z0)/0.74), Y=[]; let e=null; for(let i=0;i<=n;i++){ const z=z0+(z1-z0)*i/n, y=Math.max(K.fl(-0.42,z),K.fl(0.42,z),K.fl(0,z)); K.beam([-0.6-q()*0.05,y+0.015,z],[0.6+q()*0.05,y+0.015,z],0.17,0.1,BWOOD.dark); if(e) for(const t of [-1,1]) K.iron([t*0.42,e[0]+0.092,e[1]],[t*0.42,y+0.092,z],0.045,0.056,'az'); e=[y,z]; Y.push(y+0.12); } return z=>{ const u=clamp((z-z0)/(z1-z0)*n,0,n-0.001), i=Math.floor(u); return Y[i]+(Y[i+1]-Y[i])*(u-i); }; },
    // a plank tub on iron wheels, heaped with what the mine gives
    tub(x,z,r,c,rail){ K.thing(); const f=rail?rail(z+0.42):K.fl(...rotL(x,z,r||0,0,0.42)), a=rail?rail(z-0.42):K.fl(...rotL(x,z,r||0,0,-0.42)), M=TRS(x,(f+a)/2+0.004,z,r||0,1,1,1,-Math.atan2(f-a,0.84)), V=new THREE.Vector3(); as(2,()=>put(M,mineTub(),0,0,0,0,1,1,1,BWOOD.old)); as(0.3,()=>put(M,mineTubIron(),0,0,0,0,1,1,1,'#4b4640')); for(let i=0;i<9;i++){ const w=i*2.4, t=i?0.17+0.07*(i&1):0; V.set(Math.cos(w)*t,(i?0.8:0.9)+q()*0.05,Math.sin(w)*t*1.9).applyMatrix4(M); K.stone(V.x,V.y,V.z,0.12+q()*0.04,0.10+q()*0.03,0.12+q()*0.03,shade(c,0.85+q()*0.3),i,1); } K.col(x,z,0.5,0.7,r); },
    // broken rock tipped in a heap, loose stones on it and round it
    spoil(x,z,S,c){ K.thing(); const b=gy(x,z), n=26, U=[1.06,1,0.84,0.66,0.46,0.25,0], t0=q()*6.28, k=soil.P.length/3, C=new THREE.Color(), up=(u,a)=>u>=1?0:rockUp(u)*S*(0.9+0.16*Math.sin(a*2+t0)+0.09*Math.sin(a*5+t0*2)), wide=a=>1+0.1*Math.sin(a*3+t0)+0.06*Math.sin(a*7+t0);
      U.forEach((u,j)=>{ for(let i=0;i<n;i++){ const a=i/n*6.283185, X=x+Math.cos(a)*u*1.75*S*wide(a), Z=z+Math.sin(a)*u*1.45*S*wide(a); soil.P.push(X,j?Math.max(b+up(u,a),gy(X,Z)+(j===1?0.02:0.1*(1-u)))+(j>1&&j<6?(q()-0.5)*0.1:0):gy(X,Z)-0.2,Z); C.set(c||'#6d665c').multiplyScalar(0.92+q()*0.16); soil.C.push(C.r,C.g,C.b); if(j) for(let e=0;e<1;e++){ const p=k+(j-1)*n+i, r=k+(j-1)*n+(i+1)%n; soil.I.push(p,p+n,r,r,p+n,r+n); } } });
      for(let i=0;i<34;i++){ const a=i*2.39996+t0, u=i<26?0.12+0.86*Math.sqrt((i+0.5)/26):1.04+q()*0.3, X=x+Math.cos(a)*u*1.75*S*wide(a), Z=z+Math.sin(a)*u*1.45*S*wide(a), m=0.08+q()*q()*0.2, y=Math.max(u<1?b+up(u,a):-9,gy(X,Z)); K.stone(X,y+m*0.2,Z,m*1.5,m*1.05,m*1.15,shade(c||'#625c53',0.8+q()*0.35),i,1); } K.col(x,z,1.45*S,1.2*S); },
    // logs lying in a heap between stakes, their ends sawn: from x-l/2 to x+l/2, n in the lowest row
    pile(x,z,l,n,r,rows,turn){ K.thing(); const c=Math.cos(turn||0), t=Math.sin(turn||0), at=(a,b)=>[x+a*c+b*t,z-a*t+b*c], h=a=>{ let v=-9; for(let i=0;i<n;i++) v=Math.max(v,gy(...at(a,(i-(n-1)/2)*2*r))); return v; }, ya=h(-l*0.36)+0.12, yb=h(l*0.36)+0.12;
      for(const [a,y] of [[-l*0.36,ya],[l*0.36,yb]]){ const p=at(a,-n*r), e=at(a,n*r); K.log([p[0],y-0.06,p[1]],[e[0],y-0.06,e[1]],0.06); } const Y=a=>ya+(yb-ya)*(a+l*0.36)/(l*0.72);
      for(let j=0;j<rows;j++) for(let i=0;i<n-j;i++){ const b=(i-(n-1-j)/2)*2*r*1.02, e=(q()-0.5)*0.14, u=at(-l/2+e,b), v=at(l/2+e,b), k=r*(0.9+q()*0.09), up=r+j*r*1.74; K.log([u[0],Y(-l/2)+up,u[1]],[v[0],Y(l/2)+up,v[1]],k); }
      for(const a of [-l*0.3,l*0.3]) for(const e of [-1,1]){ const p=at(a,e*(n*r+0.055)); K.post(p[0],p[1],Y(a)+r*2.6,0.07,BWOOD.old); } },
    // an open roof on posts: its posts' places, how high its plates stand, how it is covered
    shed(x,z,w,d,h,o){ o=o||{}; const c=o.c||BWOOD.oak, k=o.t||0.18, xs=o.xs||[-w/2,w/2]; K.thing(); for(const a of xs) for(const e of [-1,1]) K.post(x+a,z+e*d/2,h-k/2,k,c);
      for(const e of [-1,1]){ K.beam([x-w/2-0.22,h,z+e*d/2],[x+w/2+0.22,h,z+e*d/2],k*0.9,k,c); for(const a of xs) for(const f of [-1,1]) if(Math.abs(a+f*0.5)<w/2) K.beam([x+a+f*k*0.45,h-0.62,z+e*d/2],[x+a+f*0.6,h-0.05,z+e*d/2],0.07,0.1,c,'az'); }
      for(const a of xs) K.beam([x+a,h+0.02,z-d/2+k*0.4],[x+a,h+0.02,z+d/2-k*0.4],k*0.75,k*0.8,c,'az');
      const rh=o.rh||d*0.32, R=ridgeRoof(w+0.1,d,rh,{f:0.48,b:0.48,l:0.3,r:0.3,open:true}), ry0=h+k/2-seatOf(R,!!o.straw,1); as(undefined,()=>putRoof(null,put,roofPieces(R,!!o.straw),x,ry0,z,0,!!o.straw,o.rc||(o.straw?'#b3965a':YC.shingle),c));
      for(const a of [xs[0],xs[xs.length-1]]) { K.beam([x+a,h+0.05,z],[x+a,ry0+R.Y(a,0)-ridgeOf(!!o.straw,1)+0.01,z],0.11,0.11,c,'az'); } },
    // a home like the towns' homes at (x,z), turned r: its floor over the highest ground under it, steps up to its door where that stands high
    house(x,z,r,o){ flush(); const p=W(x,z), hr=ry+(r||0), c=Math.cos(hr), n=Math.sin(hr), i=mini.houses.length, ids=s._hid||(s._hid=[]), D2=k=>hash2(Math.round(p[0]*3),Math.round(p[1]*3),k), at=(a,b)=>groundAt(p[0]+a*c+b*n,p[1]-a*n+b*c);
      const h=Object.assign({x:p[0],z:p[1],ry:hr,kind:'house',style:'plain',fl:1,doorX:0,chim:1,banner:false,flowers:false,bench:false,wallC:['#a8916a','#a08a62','#b49c74'][Math.floor(D2(21)*3)],roofC:['#c4a45a','#bfa060','#b8955a'][Math.floor(D2(22)*3)],beamC:['#4a3a2c','#5a4434'][Math.floor(D2(23)*2)],shutC:['#3a5a7a','#8a6a3a','#6b4f37','#7a3a2a','#5a7a4a'][Math.floor(D2(24)*5)],hid:ids[i]||(ids[i]=++houseSeq),own:s,_craft:null},o), w=h.w, d=h.d;
      let hi=-1e9; for(let a=-w/2+0.2;a<=w/2-0.19;a+=0.4) for(let b=-d/2+0.2;b<=d/2-0.19;b+=0.4) hi=Math.max(hi,at(a,b)); const D=houseDoor(h)||{dx:0,dw:h.w-1,dh:2.6}, FT=FLOOR_TOP(), hs=Math.min(2.2,Math.max(0.92,D.dw/2+0.22));
      h.y=Math.min(Math.max(at(0,0),hi-FT+0.03),at(D.dx,d/2+0.4)+2.4); mini.houses.push(h); if(h.fit) FITS[h.fit](h);
      const dy=h.y-s.y; K.thing(); H=h; HY=dy; HM=TRS(x,dy,z,r||0,1,1,1); h._chim=null; HGLOW=glow; houseParts(h,HM,put,fc); HGLOW=null; H=null;
      for(const b of houseWalls(h)){ const u=rotL(h.x,h.z,hr,b[0],b[1]); cols.push({x:u[0],z:u[1],rot:hr,hx:b[2],hz:b[3],br:Math.hypot(b[2],b[3])+1.2,house:true,own:h,lo:b[4]===undefined?undefined:h.y+b[4],hi:b[5]===undefined?undefined:h.y+b[5]}); }
      ramps.push({x:h.x,z:h.z,rot:hr,hx:w/2-HT+0.05,hz:d/2+0.05,y0:h.y+FT,y1:h.y+FT});
      if(h._chim){ const u=h._chim, v=rotL(h.x,h.z,hr,u[0],u[2]); s.plume={x:v[0],y:h.y+u[1],z:v[1],s:((s.id||1)*0.618)%1,h}; }
      // the steps: a landing at the door, then down by a hand's breadth at a time until the ground is met
      if(Math.min(at(D.dx-hs+0.12,d/2+0.3),at(D.dx+hs-0.12,d/2+0.3),at(D.dx,d/2+0.35)-0.1)<h.y-0.04){ const S=wallShape(), T2=wallShape(), top=dy+FT-0.012, x0=D.dx-hs, x1=D.dx+hs; let a=d/2+0.115, j=0; const step=(y,b)=>{ const f=Math.min(at(x0,a),at(x1,a),at(x0,b),at(x1,b))-s.y-0.3; S.box(x0,x1,Math.min(f,y-0.4),y-0.06,a,b,'k'); T2.box(x0-0.03,x1+0.03,y-0.06,y,a,b+0.03,'k'); const m=rotL(x,z,r||0,D.dx,(a+b)/2); if(y-(at(D.dx,b)-s.y)>0.62) K.col(m[0],m[1],hs-0.02,(b-a)/2,r||0,undefined,y-0.5); a=b; };
        step(top,a+0.55); const a0=a; while(j<13){ j++; const y=top-j*0.19; if(y<at(D.dx,a+0.15)-s.y+0.05) break; step(y,a+0.29); }
        const M=TRS(x,0,z,r||0,1,1,1); as(RUBBLE_S,()=>put(M,S.geo('steps'),0,0,0,0,1,1,1,'#8a857b')); as(STONE_S,()=>put(M,T2.geo('treads'),0,0,0,0,1,1,1,'#97917f'));
        const flat=(b0,b1,y0,y1)=>{ const u=rotL(h.x,h.z,hr,D.dx,(b0+b1)/2); ramps.push({x:u[0],z:u[1],rot:hr-Math.PI/2,hx:(b1-b0)/2,hz:hs,y0:s.y+y0,y1:s.y+y1}); }; flat(d/2-0.05,a0,top,top); if(a>a0) flat(a0,a,top,top-(j-1)*0.19); }
      return h; },
    // where a thing in a home stands, in the building's own frame; the places by its hearth, bed, bench and chest
    inHouse(h,kind,x,z,o){ const p=rotL(h.x,h.z,h.ry,x,z); st.push(Object.assign({kind,x:p[0],z:p[1],y:h.y,in:h,s},o)); },
    done(){ flush(); const big=P.filter(p=>!p.sm), sm=P.filter(p=>p.sm), near=Math.hypot(s.x-camera.position.x,s.z-camera.position.z)<58; s.small=null;
      if(big.length){ const m=new THREE.Mesh(mergeIdx(big),cityMat); m.castShadow=m.receiveShadow=true; m.customDepthMaterial=cityDepthMat; g.add(m); }
      if(sm.length){ const m=new THREE.Mesh(mergeIdx(sm),cityMat); m.receiveShadow=true; m.userData={detail:true,dr:58,f:near?1:0,ft:near?1:0}; m.visible=near; g.add(m); s.small=m; }
      if(soil.I.length){ const G=new THREE.BufferGeometry(), n=soil.P.length/3; G.setAttribute('position',new THREE.Float32BufferAttribute(soil.P,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(soil.C,3)); G.setAttribute('pave',new THREE.Float32BufferAttribute(new Float32Array(n),1)); G.setAttribute('grow',new THREE.Float32BufferAttribute(new Float32Array(n).fill(-1),1)); G.setIndex(soil.I); G.computeVertexNormals(); const m=new THREE.Mesh(G,terrainMat); m.receiveShadow=true; g.add(m); }
      if(glow.length) g.add(new THREE.Mesh(merge(glow),streetLampMat));
      let far=10.95, up=0; for(const c of cols) far=Math.max(far,Math.hypot(c.x-s.x,c.z-s.z)+(c.br||3)+0.5); for(const h of mini.houses) up=Math.max(up,Math.abs(h.y-s.y)); s.big=cols.length?far*far:undefined; s.tall=5+up; s.cols=cols.length?cols:null; s.stations=st.length?st:null; if(ramps.length){ s.floors=[]; s.ramps=ramps; } s.mini=mini.houses.length||mini.stalls.length||mini.outsk.length?mini:null; if(mini.houses.length) roomsPut(mini); } };
  return K; }
// the small pieces of what stands within 58 m of the camera come in, those farther off go (as a town's: cityDetailTick)
function builtNear(cx,cz){ for(const s of structs){ const m=s.small; if(!m) continue; const U=m.userData, d=Math.hypot(s.x-cx,s.z-cz), t=d<U.dr?1:d>U.dr+4?0:U.ft; if(t!==U.ft){ U.ft=t; if(!U.fm) U.fm=detailMat(U.f); m.material=U.fm; DFADE.add(m); } } }

// ---- the rooms of what you build ----
// windows by hand, then pieces with a workshop's kit whose middle is the room's: S.at stands a thing on the floor (it is in your way), S.pure
// lays one without, S.over sets one on another, S.bit builds a shape
function fitOut(h,win,make){ const S=roomKit(h,0,0), D=houseDoor(h), G=(c,w)=>({c,w:w||0.88,b:1.12,t:2.0}); h._st={}; h._win={front:[{c:D.dx,w:D.dw,b:-0.1,t:D.dh,door:true}],back:[],left:[],right:[],up:[null,null,null,null]}; for(const k in win) h._win[k].push(...win[k].map(c=>G(c))); make(S); h._ws=S; h._fm=h._fu=S.L; return S; }
const fitBed=(S,h,x,z,n)=>{ S.pure('bed',x,z,0,[1.111,1.0043,1.95],{top:0.75,fx:1,c:dyeC(h,n||970)}); };
const fitChest=(S,x,z,ry)=>{ const c=S.pure('chest',x,z,ry,0.84,{top:0.65,fx:1}); c.lid=S.pure('lid',x,z,ry,0.84); return c; };
// the hut: the bed in the left corner, its chest at the foot, a table under the back window, the hearth with its firewood, the workbench by a window
FITS.hut=h=>fitOut(h,{front:[-1.8,1.8],back:[-0.35],left:[0.55],right:[0.9]},S=>{ const F=S.F;
  fitBed(S,h,-2.155,-1.225); h._st.bed={x:-2.155,side:-1.18,top:0.645}; fitChest(S,-2.2,0.55,QT);
  const t=S.pure('table',-0.35,-1.86,0,[1.2,0.77,0.62],{top:0.9,fx:1}); S.over(t,'candle',0.77,-0.42,0.02,0,1); S.over(t,'jug',0.77,0.44,-0.05,0.8,0.8); S.over(t,'bowl',0.77,0.12,0.06,0,1.5); S.over(t,'loaf',0.77,-0.16,0.1,0.3,1); S.pure('stool',-0.35,-1.22,0.3,1); h._st.seat={x:-0.35,z:-1.22,f:Math.PI,top:0.558};
  const b=S.pure('table',2.27,0.95,-QT,[1.5,0.86,0.62],{top:1.0,fx:1}); S.over(b,'saw',0.86,-0.35,0.06,QT+0.1,1,FLAT); S.over(b,'hammer',0.86,0.18,0.08,0.4,1,LIE); S.over(b,'board',0.86,0.5,-0.05,0.1,1);
  S.at('barrel',-2.28,1.76,0.4,0.82); S.pure('rug',0.05,0.42,QT,[1.05,0.024,1.55],{c:dyeC(h,974)}); S.hung('herbs',0.45,-1.95,HOUSE_G-0.12,1); S.hung('onions',0.12,-2.0,HOUSE_G-0.12);
  for(const [y,L] of [[0,[0,1,2]],[1,[0.5,1.5]]]) for(const i of L) S.bit(CGEO.log,2.44,F+0.062+y*0.106,-1.16+i*0.124,QT,0.06,0.5,0.06,BWOOD.bark[(i*2+y)%4],2.25,Math.PI/2); });

BUILT.hut=(s,K)=>{ const h=K.house(0,0,0,{w:6,d:5,fit:'hut',hx:1.55,flowers:false}); K.inHouse(h,'hearth',1.55,-1.25); K.inHouse(h,'bench',1.62,0.95); K.inHouse(h,'bed',h._st.bed.side,-1.2); K.inHouse(h,'chest',-1.5,0.55); K.inHouse(h,'seat',h._st.seat.x,h._st.seat.z,{face:h.ry+Math.PI,top:h.y+h._st.seat.top}); };

// a ring of field stones each on its own ground, a bed of ash and embers, and five logs leaning on each other, their inner ends burnt black
BUILT.campfire=(s,K,g)=>{ const q=K.q, gy=K.gy; K.thing(); for(let i=0;i<11;i++){ const a=i*0.5712+(q()-0.5)*0.1, r=0.65+(q()-0.5)*0.04, x=Math.cos(a)*r, z=Math.sin(a)*r, k=0.145+q()*0.045; K.stone(x,K.low(x,z,0.12)+k*0.42,z,k*1.12,k*0.88,k,undefined,i); }
  { const e=0.3, gx=(gy(e,0)-gy(-e,0))/(2*e), gz=(gy(0,e)-gy(0,-e))/(2*e), r=Math.atan2(-gx,-gz), t=Math.atan(Math.hypot(gx,gz)); K.P(0,ashBed(0),'#4a4541',0,gy(0,0)-0.01,0,r,t); K.P(0,ashBed(1),'#211d1b',0,gy(0,0)+0.012,0,r,t); K.P(8,ashBed(2),'#d9581e',0,gy(0,0)+0.026,0,r,t); }
  K.thing(); for(let i=0;i<5;i++){ const a=0.5+i*1.2566+(q()-0.5)*0.3, r=0.052+q()*0.016, c=Math.cos(a), n=Math.sin(a), f=[c*0.42,gy(c*0.42,n*0.42)+r+0.028,n*0.42], e=[c*0.055,gy(0,0)+0.33+0.02*i,n*0.055], m=f.map((v,j)=>v+(e[j]-v)*0.56); K.log(f,m,r); K.log(m,e,r*0.93,'#1d1917',0); }
  const f1=new THREE.Mesh(G.flame,FLAME.outer); f1.position.y=0.55; f1.renderOrder=1; g.add(f1); const f2=new THREE.Mesh(G.flame,FLAME.inner); f2.renderOrder=2; f2.position.y=0.45; f2.scale.set(0.55,0.6,0.55); g.add(f2); s.flames=[f1,f2]; };
// (ash: a low heap with an uneven edge; the char on it, the embers in that)
const ashBed=k=>yLoft('ash'+k,()=>{ const R=[0.5,0.36,0.22][k], h=[0.05,0.042,0.034][k]; return [[1,-0.05],[1,0.004],[0.8,0.6],[0.45,0.92],[0.02,1]].map(([r,y],j)=>yRing(18,R*r,R*r,y*h,(i,t)=>1+0.09*Math.sin(t*5+k*2)+0.07*Math.sin(t*9+k))); },{cap:2},true);

// the fuel store: a lean-to on four posts, high at the front, over split and round wood stacked end on
BUILT.woodstore=(s,K)=>{ const q=K.q, c=BWOOD.oak, X=1.44, zf=0.86, zb=-1.06, hf=2.16, hb=1.74; K.thing(); for(const e of [-1,1]){ K.post(e*X,zf,hf,0.15,c); K.post(e*X,zb,hb,0.15,c); }
  K.beam([-X-0.2,hf+0.07,zf],[X+0.2,hf+0.07,zf],0.13,0.14,c); K.beam([-X-0.2,hb+0.07,zb],[X+0.2,hb+0.07,zb],0.13,0.14,c);
  const k=(hf-hb)/(zf-zb), R=pentPieces(2*X+0.16,2.46,k,0.22,0.22,{feet:0.1}), top=hf+0.14+0.29+k*0.3; K.P(4,R.skin,YC.shingle,0,top,zf+0.3,Math.PI); K.P(2,R.wood,c,0,top,zf+0.3,Math.PI); K.P(2,R.feet,c,0,top,zf+0.3,Math.PI); K.beam([-X-0.3,top-0.055,zf+0.375],[X+0.3,top-0.055,zf+0.375],0.03,0.2,BWOOD.dark);
  // the bearers go from post to post; the wood lies on them, a row of twelve, a row of eleven in the gaps between
  const y0=Math.max(K.high(0,0,0.9),K.high(-X,0,0.9),K.high(X,0,0.9))+0.05; for(const z of [zf-0.24,zb+0.24]) K.beam([-X,y0+0.05,z],[X,y0+0.05,z],0.1,0.1,c); for(const e of [-1,1]) K.beam([e*X,y0+0.02,zb],[e*X,y0+0.02,zf],0.07,0.1,c,'az');
  K.thing(); const r=0.104, rows=clamp(Math.floor((hb-0.12-y0-2*r)/(r*1.75))+1,2,7); for(let j=0;j<rows;j++){ const n=12-(j&1); for(let i=0;i<n;i++){ const x=(i-(n-1)/2)*2*r*1.03, y=y0+0.1+r+j*r*1.76, a=r*(0.9+q()*0.09), e=(q()-0.5)*0.09; K.log([x,y,zb+0.12+e],[x,y,zf-0.14+e],a); } }
  K.col(0,-0.1,1.5,1.1); };

// ---- the farm ----
// a tub for a mine's rails and its iron: wheels, straps, a rim
const mineTub=()=>yWood('minetub',S=>{ S.stick([0,0.35,-0.61],[0,0.35,0.61],0.8,0.05,3); for(const e of [-1,1]){ S.stick([e*0.43,0.62,-0.66],[e*0.43,0.62,0.66],0.05,0.56,5+e); S.stick([-0.405,0.62,e*0.635],[0.405,0.62,e*0.635],0.05,0.56,9+e,'az'); S.stick([e*0.27,0.28,-0.62],[e*0.27,0.28,0.62],0.09,0.09,13+e); } });
const mineTubIron=()=>yIron('minetubiron',S=>{ for(const e of [-1,1]){ for(const z of [-0.42,0.42]){ S.stick([e*0.462,0.34,z],[e*0.462,0.9,z],0.012,0.055,1); yRod(S,[[e*0.395,0.16,z],[e*0.445,0.16,z]],[0.16,0.16],14,1); } S.stick([e*0.44,0.91,-0.67],[e*0.44,0.91,0.67],0.075,0.02,1); S.stick([-0.4,0.91,e*0.645],[0.4,0.91,e*0.645],0.055,0.02,1,'az'); } for(const z of [-0.42,0.42]) yRod(S,[[-0.4,0.16,z],[0.4,0.16,z]],[0.024,0.024],8,1); });
// how high a heap of broken rock stands at a share of its reach (a metre in the middle)
const rockUp=u=>1.02*Math.pow(Math.max(0,1-u*u*0.98),0.8);
// hay thrown down in a heap: 1 across and 1 high
const hayHeap=k=>yLoft('hayheap'+k,()=>[1.04,1,0.9,0.72,0.46,0.2,0.02].map((u,j)=>yRing(20,u,u,j?Math.pow(1-u*u*0.97,0.62):-0.12,(i,t)=>1+(j===6?0:0.06*Math.sin(t*3+k+j)+0.05*Math.sin(t*8+k*2+j*2)+0.03*Math.sin(t*13+j)))),{cap:2});

// Ploughed land in the soil's own picture (the land's shader): a ridge every half metre, its foot in the furrow a hand above the grass's ground,
// crumbs on it, its edges let into the turf. L: strips [from x, to x]
function ploughland(K,L,z0,z1){ const {P,C,I}=K.soil, q=K.q, c=new THREE.Color(), A=new THREE.Color('#5b4636'), D=new THREE.Color('#7a6049'), UP=[0.03,0.08,0.13,0.08];
  for(const [x0,x1] of L){ const nr=Math.round((x1-x0)/0.48), nx=nr*4, nz=Math.ceil((z1-z0)/0.75), b=P.length/3, w=nx+3; for(let j=-1;j<=nz+1;j++) for(let i=-1;i<=nx+1;i++){ const u=clamp(i,0,nx), v=clamp(j,0,nz), out=u!==i||v!==j, z=z0+(z1-z0)*v/nz, x=x0+(x1-x0)*u/nx+(u>0&&u<nx?0.025*Math.sin(z*1.3+u*0.4):0), up=out?-0.12:(v===0||v===nz?0.03:UP[u%4]+(q()-0.5)*0.028);
      P.push(x,K.gy(x,z)+up,z); c.copy(A).lerp(D,out?0:clamp((up-0.02)/0.12,0,1)).multiplyScalar(0.92+q()*0.16); C.push(c.r,c.g,c.b); }
    for(let j=0;j<nz+2;j++) for(let i=0;i<nx+2;i++){ const k=b+j*w+i; I.push(k,k+w,k+1,k+1,k+w,k+w+1); } } }
// which of a farm's ground is ploughed (its own frame): grass and flowers keep off that, and grow on the balks and the fallow strip between
const FARM_S=[[-5.7,-3.3],[0.3,2.7],[3.3,5.7]], FARM_Z=[-1.8,7.3];
const farmBare=(x,z)=>z<-3.1?Math.abs(x)<6.2:z>FARM_Z[0]-0.15&&z<FARM_Z[1]+0.15&&FARM_S.some(q=>x>q[0]-0.12&&x<q[1]+0.12);

FITS.barn=h=>fitOut(h,{},S=>{ const F=S.F; S.bit(hayHeap(0),-1.72,F,-0.98,0.3,0.92,1.15,0.86,YC.hay,5); S.solid(-1.72,-0.98,0.8,0.74,F+1.1); S.bit(hayHeap(1),-0.72,F,-1.3,1.2,0.56,0.55,0.52,YC.hay2,5); S.bit(YD.fork(),0.42,F,-1.62,0.3,1,1,1,YC.elm,2,-0.17);
  S.at('sack',2.3,-1.55,0.2,1,{c:HEMP}); S.at('sack',1.78,-1.62,-0.3,0.95,{c:HEMP}); S.at('sack',2.34,-1.05,1.4,0.98,{c:HEMP}); S.at('barrel',2.22,0.0,0.5,0.95); S.at('bucket',1.72,-0.95,0.9,1); S.at('basket',-2.2,0.55,0.4,1.2); });
BUILT.farm=(s,K,g)=>{ const y=(a,b,n)=>yFill(0,1,n,t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]), join=(...L)=>L.reduce((o,l)=>o.concat(o.length?l.slice(1):l),[]);
  ploughland(K,FARM_S,...FARM_Z);
  // the farmyard's rails: from the barn's corner round the field to the other corner, a gateway in the front
  const e=join(y([-3.4,-3.2],[-6.3,-3.2],2),y([-6.3,-3.2],[-6.3,7.8],5),y([-6.3,7.8],[-1.15,7.8],3)), f=join(y([1.15,7.8],[6.3,7.8],3),y([6.3,7.8],[6.3,-3.2],5),y([6.3,-3.2],[3.4,-3.2],2)); K.fence(e); K.fence(f);
  K.house(0,-5.6,0,{w:6,d:4.4,fit:'barn',cold:1,clad:1,wallC:'#8d7a60',beamC:'#5a4636',roofC:'#b8955a'});
  K.yard('scarecrow',0,2.4,0.2); K.yard('cart',4.95,-5.2,Math.PI/2); K.col(4.95,-5.3,0.85,1.25); K.yard('hay',-4.9,-5.9,0.5,{y:K.low(-4.9,-5.9,0.6),S:1.1}); K.col(-4.9,-5.9,0.8,0.8);
  // the corn stands on the ridges
  const spots=[]; for(const k of s.field?[0,1,2]:[0,1]) for(let i=0;i<5;i++) for(let z=FARM_Z[0]+0.45;z<FARM_Z[1]-0.3;z+=0.62) spots.push([FARM_S[k][0]+0.24+i*0.48,z+0.25*(i&1)]);
  const im=new THREE.InstancedMesh(GEO.wheat,floraMat,spots.length), M=new THREE.Matrix4(), c=new THREE.Color(); im.customDepthMaterial=floraDepth; im.castShadow=im.receiveShadow=true; spots.forEach(([x,z],k)=>{ const t=hash2(k,4,7)*6.28, S=0.95+0.3*hash2(k,5,7); im.setMatrixAt(k,M.compose(new THREE.Vector3(x,K.gy(x,z)+0.09,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),t),new THREE.Vector3(S,S,S))); im.setColorAt(k,c.set('#e0be62').multiplyScalar(0.85+0.25*hash2(k,6,7))); }); g.add(im); s.crops=[im]; };

// ---- the lumber camp ----
// an open saw shed over a log on two trestles with a frame saw in it, the seasoning pile, a chopping block, the stumps of the last felling
BUILT.lumber=(s,K)=>{ const q=K.q; K.shed(0,-1.4,5.2,2.4,2.8,{rh:0.95}); for(const a of [-2.6,2.6]) for(const z of [-2.6,-0.2]) K.col(a,z,0.15,0.15);
  K.thing(); { const y=K.high(0,-1.4,0.9), Y=y+0.93; for(const a of [-0.85,0.85]) for(const e of [-1,1]) K.beam([a+e*0.045,K.gy(a,-1.4-e*0.33)-0.05,-1.4-e*0.33],[a+e*0.045,Y+0.16,-1.4+e*0.24],0.075,0.085,BWOOD.dark); K.beam([-0.8,y+0.42,-1.42],[0.8,y+0.42,-1.42],0.06,0.09,BWOOD.dark); K.log([-1.42,Y+0.09,-1.4],[1.48,Y+0.09,-1.4],0.165);
    const x=1.18; for(const e of [-1,1]) K.beam([x,Y-0.06,-1.4+e*0.5],[x,Y+0.58,-1.4+e*0.5],0.035,0.055,BWOOD.pale); K.beam([x,Y+0.36,-1.875],[x,Y+0.36,-0.925],0.032,0.045,BWOOD.pale,'az'); K.P(0,CGEO.fbox,YC.rope,x,Y+0.555,-1.4,0,0,0.014,0.014,0.96); K.P(0.3,CGEO.fbox,'#8b867e',x,Y+0.02,-1.4,0,0,0.005,0.075,0.96);
    K.P(0,hayHeap(1),'#c7a878',x,y-0.02,-1.4,0.4,0,0.36,0.09,0.42); }
  K.station('saw',0,-0.6); K.col(0,-1.4,1.3,0.3);
  K.pile(-1.5,2.2,2.5,4,0.165,3); K.col(-1.5,2.2,1.4,0.8);
  K.thing(); { const x=2.4, z=2.2, y=K.high(x,z,0.25)+0.44, r=0.7, a=0.36; K.log([x,K.low(x,z,0.25)-0.15,z],[x,y,z],0.27); K.arm('hatchet',()=>ARM_MAKE.hatchet(false),x-Math.sin(r)*0.42,y+0.278,z-Math.cos(r)*0.42,r,a); K.col(x,z,0.25,0.25,0,undefined,y);
    for(let i=0;i<7;i++){ const t=i*0.9+0.4, d=0.55+q()*0.4, X=x+Math.cos(t)*d, Z=z+Math.sin(t)*d, w=q()*3.14, l=0.2, p=[X-Math.cos(w)*l,Z-Math.sin(w)*l], e=[X+Math.cos(w)*l,Z+Math.sin(w)*l]; K.log([p[0],K.gy(...p)+0.05,p[1]],[e[0],K.gy(...e)+0.05,e[1]],0.055+q()*0.015); } }
  for(const [x,z,r] of [[3.6,-3,0.26],[-3.7,3.2,0.22],[3.4,0.8,0.24]]){ K.thing(); K.log([x,K.low(x,z,r)-0.2,z],[x,K.high(x,z,r)+0.24,z],r); } };

// ---- the mines ----
// a set of round timber: two props and a cap on them, at z; x how far out they stand, h how high, r how thick
const propSet=(K,z,x,h,r)=>{ for(const e of [-1,1]) K.log([e*(x+0.04),K.fl(e*x,z)-0.3,z],[e*x,h,z],r); K.log([-x-r*2.6,h+r*1.05,z],[x+r*2.6,h+r*1.05,z],r*1.12); };
const pickRack=(K,x,z)=>{ K.thing(); const y=Math.max(K.gy(x-0.6,z),K.gy(x+0.6,z)); for(const e of [-0.62,0.62]) K.post(x+e,z,y+0.84,0.08,BWOOD.old); K.beam([x-0.72,y+0.78,z+0.065],[x+0.72,y+0.78,z+0.065],0.045,0.08,BWOOD.old); for(const e of [-0.3,0.26]) K.arm('pickaxe',()=>ARM_MAKE.pickaxe(false),x+e,K.gy(x+e,z+0.24)+0.17,z+0.245,Math.PI,-1.36); };
const oreC=s=>s.ores&&s.ores.iron?'#8a5a3e':'#4a4644';
FITS.shed=h=>fitOut(h,{},S=>{ const F=S.F; const b=S.pure('table',-0.55,-0.93,0,[1.3,0.84,0.52],{top:0.95,fx:1}); S.over(b,'hammer',0.84,-0.3,0.02,0.5,1.1,LIE); S.over(b,'lantern',0.84,0.32,-0.02,0.4,0.9); S.at('crate',1.14,-0.6,0,0.92); S.at('bucket',1.2,0.32,0.6,1); });
BUILT.mine=(s,K)=>{ const q=K.q;
  if(s.adit){   // an adit: a timbered way into the hillside, rails running out of it to the heap
    const zp=s.aditZ||-2; K.thing(); propSet(K,zp,1.45,2.98,0.17); for(const e of [-1,1]) K.col(e*1.45,zp,0.2,0.2); for(let i=0;i<3;i++) K.beam([-1.95+i*0.05,3.46+i*0.205,zp-0.1],[1.95-i*0.05,3.46+i*0.205,zp-0.1],0.06,0.2,BWOOD.old); for(const e of [-1,1]) K.beam([e*1.36,2.42,zp],[e*0.86,2.95,zp],0.1,0.12,BWOOD.dark,'az');
    K.lamp(1.43,zp+0.15,K.fl(1.45,zp)); for(let i=1;i<=3;i++) propSet(K,zp-i*2.2,1.36,2.62,0.14); K.tub(0,2.2,0,oreC(s),K.rails(zp-7,4.6));
    K.spoil(3.6,3.6,1.1); K.spoil(-3.2,4.4,0.7,'#665d50'); pickRack(K,-2.35,zp+1.2); K.goods(2.4,zp+1.6,0,[['crate',0,-0.35,0.2,1],['barrel',0.35,0.75,0.4,0.95],['sack',-0.45,0.55,0.8,0.95]]); }
  else {   // a shaft: a stone collar with a headframe over it, a windlass, the heap, a cart, a shed for the tools
    const top=K.high(0,0,1.7)+0.6, low=K.low(0,0,1.7)-0.3; K.thing(); { const S=wallShape(), C=wallShape(); for(const [x0,x1,z0,z1] of [[-1.4,1.4,1,1.4],[-1.4,1.4,-1.4,-1],[-1.4,-1,-1,1],[1,1.4,-1,1]]){ S.box(x0,x1,low,top-0.09,z0,z1,'tb'); C.box(x0-(x0<-1.3?0.04:0),x1+(x1>1.3?0.04:0),top-0.09,top,z0-(z0<-1.3?0.04:0),z1+(z1>1.3?0.04:0),''); } K.P(RUBBLE_S,S.geo('collar'),'#8a857b'); K.P(STONE_S,C.geo('collartop'),'#97917f'); K.P(0,CGEO.fbox,'#0b0a09',0,K.high(0,0,1.2)+0.05,0,0,0,2,0.02,2); }
    K.col(0,0,1.45,1.45); const c=BWOOD.oak, Y=top+3.75;
    for(const z of [-1.16,1.16]){ for(const e of [-1,1]) K.beam([e*1.62,K.gy(e*1.62,z)-0.4,z],[e*0.14,Y,z],0.17,0.17,c,'a'); K.beam([-0.95,top+1.55,z],[0.95,top+1.55,z],0.1,0.14,c); } K.beam([0,Y+0.06,-1.45],[0,Y+0.06,1.45],0.2,0.22,c);
    // the sheave under the beam, the rope over it: down the shaft to a bucket, and out to the drum
    K.beam([0,Y-0.05,-0.13],[0,Y-0.36,-0.13],0.16,0.03,BWOOD.dark); K.P(2,YD.wheel(),BWOOD.dark,0,Y-0.36,0.06,0,0,0.5); const dz=1.72, dy=K.high(0,dz,0.8)+0.86, R=0.24, rope=(a,b)=>{ const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2], l=Math.hypot(x,y,z); K.P(0,CGEO.cyl8,YC.rope,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(x,z),Math.acos(clamp(y/l,-1,1)),0.014,l,0.014); }; rope([0,Y-0.36,0.06-R],[0,top+0.42,0.06-R]); rope([0,Y-0.36,0.06+R],[0,dy+0.13,dz-0.05]);
    for(const e of [-1,1]){ K.post(e*0.78,dz,dy+0.13,0.12,c); K.iron([e*0.84,dy,dz],[e*0.98,dy,dz],0.03,0.03); K.iron([e*0.97,dy,dz],[e*0.97,dy-e*0.24,dz],0.03,0.03); K.iron([e*0.97,dy-e*0.24,dz],[e*1.16,dy-e*0.24,dz],0.03,0.03); } K.log([-0.72,dy,dz],[0.72,dy,dz],0.1,BWOOD.old); for(let i=0;i<7;i++) K.P(0,yCord('windcord',14,0.115,0.115,0,0.014),YC.rope,0,dy,dz,0,0); K.col(0,dz,0.9,0.15);
    K.goods(0,0.06-R,0,[['bucket',0,0,0.4,1,{up:top-K.gy(0,0.06-R)-0.1}]]);
    K.spoil(3.7,1.7,1.1); K.house(-4.3,-0.5,0,{w:3.6,d:3,fit:'shed',cold:1,clad:1,wallC:'#8a7458',beamC:'#5a4636',roofC:'#6f5844'}); K.tub(1.9,-2.75,0.4,oreC(s)); K.goods(-1.9,2.2,0.3,[['crate',0,0,0.1,1],['sack',0.6,0.1,1.3,0.95]]); } };
BUILT.cavemine=(s,K)=>{ const z0=-2.4; K.thing(); propSet(K,z0,2.1,3.3,0.19); for(const e of [-1,1]){ K.col(e*2.1,z0,0.2,0.2); K.beam([e*1.98,2.66,z0],[e*1.42,3.25,z0],0.11,0.14,BWOOD.dark,'az'); } K.lamp(2.08,z0+0.17,K.fl(2.1,z0)+0.2); K.tub(0,1.4,0,'#8d929b',K.rails(-9,3.5)); K.spoil(3.4,2.4,0.9);
  K.goods(-2.65,1.0,0,[['crate',0,-0.45,0.15,1],['sack',-0.05,0.5,0.6,1],['bucket',0.55,0.25,0.4,1]]); K.goods(2.5,-0.4,0,[['barrel',0,0,0.3,1]]); };

// ---- the pasture ----
// a gate of five bars, a rack of slats for hay
const penGate=()=>yWood('pengate',S=>{ for(const z of [0.05,1.95]) S.stick([0,-0.08,z],[0,1.12,z],0.06,0.075,z*9|0); for(let i=0;i<4;i++) S.stick([0,0.24+i*0.25,0.0875],[0,0.24+i*0.25,1.9125],0.03,0.085,i*7+2,'az'); S.stick([0.029,0.28,0.12],[0.029,0.98,1.86],0.024,0.08,40); });
const hayRack=()=>yWood('hayrack',S=>{ for(const e of [-1,1]){ for(const t of [-1,1]) S.stick([e*0.86+t*0.03,-0.25,t*0.3],[e*0.86+t*0.03,1.18,-t*0.36],0.06,0.075,e*3+t+9); for(const t of [-1,1]) S.stick([-0.98,1.12,t*0.34],[0.98,1.12,t*0.34],0.05,0.07,e+t*4+20); for(let i=0;i<9;i++) S.stick([-0.72+i*0.18,0.56,e*0.055],[-0.72+i*0.18,1.12,e*0.33],0.028,0.028,i*5+3); } S.stick([-0.84,0.54,0],[0.84,0.54,0],0.13,0.05,31); });
FITS.farmhouse=h=>fitOut(h,{front:[-1.68,1.68],back:[-0.42],left:[0.62],right:[0.62]},S=>{ const F=S.F; fitBed(S,h,-1.755,-0.925,975); h._st.bed={x:-1.755,side:-0.78,top:0.645}; fitChest(S,-1.80,0.66,QT);
  const t=S.pure('table',1.98,0.62,-QT,[1.2,0.77,0.6],{top:0.9,fx:1}); S.over(t,'candle',0.77,-0.4,0,0,1); S.over(t,'jug',0.77,0.42,0.05,0.6,0.85); S.over(t,'cheese',0.77,0.1,0.02,0.7,0.9); S.over(t,'loaf',0.77,-0.18,0.08,0.3,1); S.pure('stool',1.35,0.62,0.4,1); h._st.seat={x:1.35,z:0.62,f:Math.PI/2,top:0.558}; S.pure('rug',-0.2,0.05,0,[1.0,0.024,1.4],{c:dyeC(h,977)}); S.hung('herbs',0.12,-1.65,HOUSE_G-0.12,1); });
BUILT.pasture=(s,K)=>{ const q=K.q, R=pastureR(s), lv=s.lvl||1, n=2*Math.max(6,Math.round(6.283*R/4.4)), L=yFill(0,n-1,n-1,k=>{ const a=(k+0.5)/n*6.283185; return [Math.sin(a)*R,Math.cos(a)*R]; }); K.fence(L,L.map((_,k)=>k+1!==n/2));
  for(const k of [n-1,n/2-1]){ const a=L[k], b=L[(k+1)%n], r=Math.atan2(b[0]-a[0],b[1]-a[1])+1.75, x=a[0]+Math.sin(r)*0.09, z=a[1]+Math.cos(r)*0.09, y=K.gy(x,z); K.thing(); K.P(2,penGate(),YC.old,x,y,z,r,-Math.atan((K.gy(x+Math.sin(r)*1.95,z+Math.cos(r)*1.95)-y)/1.95)); }
  K.yard('trough',R*0.5,-R*0.3,0.4); K.thing(); { const x=-R*0.5, z=-R*0.2, y=K.low(x,z,0.8); K.P(2,hayRack(),YC.oak,x,y,z); K.P(5,hayHeap(0),YC.hay,x,y+0.86,z,0.3,0,0.8,0.62,0.3); }
  K.house(0,PEN_HZ,0,{w:5.2,d:4.4,fit:'farmhouse',hx:1.2}); const h=s._pen=K.mini.houses[0]; K.inHouse(h,'hearth',1.2,-0.95); K.inHouse(h,'bed',h._st.bed.side,-0.9); K.inHouse(h,'chest',-1.1,0.66); K.inHouse(h,'seat',h._st.seat.x,h._st.seat.z,{face:h.ry+Math.PI/2,top:h.y+h._st.seat.top});
  K.goods(2.0,PEN_HZ+2.75,0,[['barrel',-0.2,0,0.3,0.95],['bucket',0.42,0.1,1.2,1]]);
  if(lv>=2){ const x=-6.6, z=PEN_HZ+0.4; K.shed(x,z,3.2,2.8,2.4,{straw:true,rh:1.0}); K.P(2.1,CGEO.fbox,YC.old,x,(2.3+K.low(x,z-1.4,1.7)-0.3)/2,z-1.36,0,0,3.06,2.3-K.low(x,z-1.4,1.7)+0.3,0.045); K.col(x,z-1.45,1.7,0.1); K.thing(); K.P(5,hayHeap(1),YC.hay2,x-0.25,K.low(x-0.25,z-0.55,0.6),z-0.55,0.8,0,0.8,0.62,0.55); }
  if(lv>=3){ K.yard('hay',6.4,PEN_HZ+0.6,0.3,{y:K.low(6.4,PEN_HZ+0.6,1),S:1.5}); K.col(6.4,PEN_HZ+0.6,1.25,1.25); K.yard('hay',8.7,PEN_HZ+2.5,1.9,{y:K.low(8.7,PEN_HZ+2.5,0.7),S:1.05}); K.col(8.7,PEN_HZ+2.5,0.8,0.8); }
  mdwRedo(s.x,s.z,R+3.5); { const p=penHouseAt(s); mdwRedo(p.x,p.z,4); } };   // the grass in the paddock grazed short, none under the house

// ---- the market and the bakery ----
const MARKET=[['grocer','baker','potter'],['butcher','grocer','weaver'],['fishmonger','baker','chandler'],['grocer','pieshop','weaver']];
BUILT.market=(s,K)=>{ const T=MARKET[Math.floor(K.q()*4)]; [-3.1,0,3.1].forEach((x,i)=>K.stall(x,0.2,T[i])); K.goods(-4.75,-0.7,0.2,[['crate',0,0,0.1,1],['basket',0.1,0.85,0.4,1.1],['sack',-0.05,-0.85,0.5,1]]); K.goods(4.75,-0.55,-0.1,[['barrel',0,0,0.2,1],['crate',0.1,-0.95,1.5,0.95]]); };
const peel=()=>yWood('peel',S=>{ yRod(S,[[0,0,0],[0,1.42,0]],[0.016,0.017],7,9); S.stick([0,1.38,0],[0,1.78,0],0.24,0.018,30); },true);
FITS.bakery=h=>fitOut(h,{front:[-1.82,1.82],back:[1.28],left:[0.9]},S=>{ const F=S.F; S.oven(-1.25,-1.3); S.bit(peel(),-0.18,F,-1.72,0.15,1,1,1,YC.elm,2,-0.16);
  const t=S.pure('table',1.28,-1.66,0,[1.7,0.78,0.62],{top:0.95,fx:1}), b=S.over(t,'board',0.78,-0.5,0.02,0.04,1.15), c=S.over(t,'board',0.78,0.22,0.05,-0.05,1.15); S.over(b,'long',b.s[1],0,0,0.1,0.95); S.over(c,'loaf',c.s[1],-0.05,0,0.3,1); S.over(t,'bowl',0.78,0.66,0.02,0,2.2);
  const a=S.pure('shelves',2.27,-0.12,-QT,[1.30,1.95,0.42],{top:2.0,fx:1}); for(const [i,k] of [[0.391,'loaf'],[0.671,'long'],[0.96,'loaf'],[1.276,'loaf']]) for(let j=0;j<(k==='long'?2:3);j++) S.over(a,k,i*0.9466,k==='long'?-0.29+j*0.58:-0.4+j*0.4,0.0,(S.V(1800+j+i*9)-0.5)*0.3+(k==='loaf'?QT:0),k==='loaf'?0.95:0.92);
  S.at('sack',2.2,0.92,0.2,1,{c:HEMP}); S.at('sack',2.26,1.42,1.5,0.95,{c:HEMP}); S.at('barrel',-2.2,0.12,0.3,0.8); });
BUILT.bakery=(s,K,g)=>{ const h=K.house(0,0,0,{w:5.6,d:4.6,fit:'bakery',cold:1,flue:1,hx:-1.25,style:'timber',wallC:'#cbbd9f',beamC:'#5a4434',roofC:'#8a4a32'}), dy=h.y-s.y; K.inHouse(h,'oven',-1.25,-0.1); K.pile(3.55,-0.6,1.3,4,0.085,3,Math.PI/2);
  const f=new THREE.Mesh(G.flame,FLAME.outer); f.position.set(-1.25,dy+FLOOR_TOP()+0.95,-0.70); f.scale.set(0.16,0.2,0.1); g.add(f); s.flames=[f]; };
