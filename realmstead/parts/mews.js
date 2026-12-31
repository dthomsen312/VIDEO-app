// ---- a body as long as it is (edits214) ----
// (the owner, 31 December: a horse's rump came out of the boards at the back of a stable, another's muzzle out of the same boards) A creature was held off walls by a ring
// round its middle, 0.75 m for a horse, and a horse is 2.6 m long. Its two ends are held too: how far it reaches before and behind its middle and half its width, as measured
// on the shapes that are drawn, standing, eating and walking. Only near you, only one with a wall in reach (asked again after a metre), only when it moved or turned
const BODY={horse:[1.5,1.13,0.3],cow:[1.84,1.29,0.4],mule:[1.22,1.06,0.3],deer:[1.02,0.8,0.25],goat:[0.7,0.56,0.19],sheep:[0.89,0.62,0.28],pig:[0.89,0.79,0.28],wolf:[0.87,0.92,0.19],bear:[1.26,0.9,0.4],tiger:[1.01,1.1,0.26],lion:[1.04,1.13,0.26],boar:[0.86,0.58,0.26]};
const BPROBE={x:0,z:0,r:0,y0:0,kind:'',fac:undefined,tamed:false,ridden:false,standTop:0,blockedBy:null,blockedWall:null,blockedGate:null,onLad:null,lad0:null};
const bodyPush=p=>pushOut(p,false);
// what pushes an end of it turns it and shifts it. An end that is pushed on, away from its middle, is through the wall already: the body goes back instead. 0: it stood free,
// 1: it does now, 2: there is no room for it so
function bodyFit(e,b,k,push,r){ const w=b[2]*k, F=b[0]*k-w, K=b[1]*k-w, L=F+K, p=BPROBE; let x=e.x, z=e.z, a=e.faceS, on=false, left=0;
  for(let n=0;n<6;n++){ p.r=w; const s=Math.sin(a), c=Math.cos(a), nx=x+s*F, nz=z+c*F, kx=x-s*K, kz=z-c*K; p.x=nx; p.z=nz; push(p); const ux=p.x-nx, uz=p.z-nz; p.x=kx; p.z=kz; push(p); const vx=p.x-kx, vz=p.z-kz;
    left=Math.abs(ux)+Math.abs(uz)+Math.abs(vx)+Math.abs(vz);
    if(left>1e-4){ on=true;    let l1=ux*s+uz*c, l2=vx*s+vz*c, c1=ux*c-uz*s, c2=vx*c-vz*s; if(l1>Math.abs(c1)){ l1=-0.2; c1=0; } if(-l2>Math.abs(c2)){ l2=0.2; c2=0; }
    const al=l1*l2<0?l1+l2:Math.abs(l1)>Math.abs(l2)?l1:l2, mid=(c1*K+c2*F)/L; x+=s*al+c*mid; z+=c*al-s*mid; a+=clamp((c1-c2)/L,-0.5,0.5); }
    // (its middle, by its own ring: a post at its flank)
    p.r=r||w; p.x=x; p.z=z; push(p); const m=Math.abs(p.x-x)+Math.abs(p.z-z); if(m>1e-4){ on=true; left+=m; x=p.x; z=p.z; } if(left<1e-4) break; }
  if(on){ e.x=x; e.z=z; e.faceS=a; } return on?left>0.05?2:1:0; }
function bodyNear(x,z,r){ const hit=L=>{ if(L) for(const w of L){ const b=(w.br||3)+r, dx=x-w.x, dz=z-w.z; if(dx*dx+dz*dz<b*b&&(w.hx===undefined||colHit(w,x,z,r))) return true; } return false; };
  const kx=Math.floor(x/WG), kz=Math.floor(z/WG); for(let i=kx-1;i<=kx+1;i++) for(let j=kz-1;j<=kz+1;j++){ const k=(i+5000)*10007+(j+5000); if(hit(wallGrid.get(k))||(innGrid.size&&hit(innGrid.get(k)))) return true; }
  if(CITIES.length&&hit(colsNear(x,z))) return true; if(FIN.C.length&&hit(FIN.C)) return true;
  const Q=structPos(); for(let i=0;i<Q.n;i++){ const dx=x-Q.x[i], dz=z-Q.z[i], q=Math.sqrt(Q.r[i])+r; if(dx*dx+dz*dz<q*q) return true; }
  if(blocks.size){ const y=Math.floor(groundAt(x,z)); for(let i=Math.floor(x-r);i<=Math.floor(x+r);i++) for(let j=Math.floor(z-r);j<=Math.floor(z+r);j++) for(let k=y;k<y+3;k++) if(blocks.get(bkey(i,k,j))) return true; }
  return false; }
function bodyWalls(m,b){ const q=m.bq||(m.bq={x:1e9,z:0,n:-1,near:false}), n=structs.length*7+blocks.size+COLV27*3; if(q.n===n&&Math.abs(m.x-q.x)+Math.abs(m.z-q.z)<1) return q.near; q.x=m.x; q.z=m.z; q.n=n; return q.near=bodyNear(m.x,m.z,b[0]+1.1); }
// each drawn frame, once its turn is known. True: it was moved. One in its own box goes by plan (`horseMind`); the one you ride takes you with it
function bodyHold(m){ const b=BODY[m.kind], mine=m.ridden&&player&&player.riding===m; if(!b||!player||(m.ridden&&!mine)||m.lift!==undefined||Math.abs(m.x-player.x)+Math.abs(m.z-player.z)>80) return false;
  const q=m.bh||(m.bh={x:1e9,z:0,f:m.faceS}), dT=simT-q.t, fresh=!(dT<0.6), px=q.x, pz=q.z; q.t=simT; if(q.x===m.x&&q.z===m.z&&q.f===m.faceS&&!q.to) return false; const v=m.lv&&m.lv.k; let f0=fresh?m.faceS:q.f; if(fresh) q.ok=false; q.x=m.x; q.z=m.z; q.f=m.faceS; if(v==='in'||v==='turn'||v==='out'||!bodyWalls(m,b)) return false;
  const p=BPROBE, x0=m.x, z0=m.z, k=m.rig.g.scale.x||1, mr=m.r||0.7; p.y0=m.y; p.kind=m.kind; p.fac=m.fac; p.tamed=!!m.tamed; p.ridden=!!m.ridden;
  if(q.to){ const T=q.to, d=Math.atan2(Math.sin(T[2]-m.faceS),Math.cos(T[2]-m.faceS)), t=clamp(0.09/Math.max(Math.abs(d),0.01),0.09,1); if(m.moving||mine) q.to=null; else { m.faceS+=d*t; m.x+=(T[0]-m.x)*t; m.z+=(T[1]-m.z)*t; if(Math.abs(d)+Math.abs(T[0]-m.x)+Math.abs(T[1]-m.z)<0.03){ q.to=null; q.ok=true; } m.face=m.faceS; q.x=q.gx=m.x; q.z=q.gz=m.z; q.f=q.gf=m.faceS; return true; } }
  // (a quick turn in small steps, or a nose would be past a thin wall before it touched it)
  let df=Math.atan2(Math.sin(m.faceS-f0),Math.cos(m.faceS-f0)); const f1=m.faceS, n=Math.min(12,Math.max(1,Math.ceil(Math.abs(df)/0.14))); m.faceS-=df; df/=n; let on=0; for(let i=0;i<n;i++){ m.faceS+=df; const r=bodyFit(m,b,k,bodyPush,mr); on=r===2?2:Math.max(r,on&1); }
  // no room for that step and that turn at once: the step alone, the turn alone, or neither. One that walks is let go after two seconds of it, rather than kept there
  if(on===2&&q.ok&&Math.abs(q.gx-x0)+Math.abs(q.gz-z0)<1.2&&((q.n=(q.n||0)+1)<120||!m.moving)){ const fit=(x,z,f)=>{ m.x=x; m.z=z; m.faceS=f; return bodyFit(m,b,k,bodyPush,mr)<2; }; if(!fit(x0,z0,q.gf)&&!fit(q.gx,q.gz,f1)){ m.x=q.gx; m.z=q.gz; m.faceS=q.gf; } }
  else { if(on<2) q.n=0; q.ok=on<2;
    // it stood in a wall before you came, or was set down in one: it turns to the nearest side where there is room for it, at once while nobody is near
    if(on===2&&!m.moving&&!mine&&!(q.nx>simT)){ const X=m.x, Z=m.z, A=m.faceS; let w=null; for(let i=1;i<17&&!w;i++){ m.x=x0; m.z=z0; m.faceS=f1+(i&1?1:-1)*((i+1)>>1)*Math.PI/8; if(bodyFit(m,b,k,bodyPush,mr)<2) w=[m.x,m.z,m.faceS]; }
      if(!w) q.nx=simT+1; if(w&&(fresh||Math.abs(m.x-player.x)+Math.abs(m.z-player.z)>35)) q.ok=true; else { m.x=X; m.z=Z; m.faceS=A; q.to=w; } }
    q.gx=m.x; q.gz=m.z; q.gf=m.faceS; }
  if(!on) return false; if(!m.moving&&!mine) m.face=m.faceS;
  // its nose stops it long before its middle meets the wall, and `moveMob` knows only of that: what it did not get on counts as caught fast, so it looks for a way round
  if(m.moving&&!mine&&!fresh&&Math.hypot(m.x-px,m.z-pz)<0.3*(m.speedNow||1)*dT) m.stuck=(m.stuck||0)+2*dT;
  if(mine){ const dx=m.x-x0, dz=m.z-z0, l=Math.hypot(dx,dz); player.x=m.x; player.z=m.z; if(l>1e-4){ const s=(player.vx*dx+player.vz*dz)/(l*l); if(s<0){ player.vx-=dx*s; player.vz-=dz*s; } } }
  q.x=m.x; q.z=m.z; q.f=m.faceS; return true; }

// ================= a town's stables (edits214) =================
// Five boxes in a row, now as deep as a horse is long: 3.7 m from the half door to the boards at the back (they were 1.7, and the horses stood behind them). Over each half
// door its upper leaf stands open against the wall, as wide as the doorway; the lower leaves are a drawing of their own (one for the row) and swing when a horse goes through
const MEW={z0:-1.3,z1:2.4,w:1.37,fl:0.288,stand:0.84,inn:1.0,mid:1.025,front:4.6,hx:-0.632,hz:2.552,L:1.246,open:3.05,on:new Map(),t:0,B:new WeakMap(),M:new THREE.Matrix4(),R:new THREE.Matrix4()};
// a leaf in its own frame: x from its hinges, y up, its outer face at z 0. Boards edge to edge, two ledges and a brace on the inner side. Iron: a strap along each ledge with two
// studs (`e` 1 on the outer side, -1 on the inner one, bent round the edge), and the eyes it hangs by
const MEWX=[-1.372,-1.1,-0.55,0,0.55,1.1,1.372], MEWZ=[-1.302,-1.0,-0.4,0.25,0.9,1.55,2.1,2.25];
const mewBedH=(x,z)=>z>2.2?0.236:0.268+0.15*smooth(0.85,1.37,Math.abs(x))*(1-0.8*smooth(1.2,2.2,z))+0.16*smooth(-0.5,-1.3,z)+0.035*(hash2(Math.round(x*9),Math.round(z*9),563)-0.5);
const mewBedY=(x,z)=>{ let i=0, j=0; while(i<5&&x>MEWX[i+1]) i++; while(j<6&&z>MEWZ[j+1]) j++; const a=(x-MEWX[i])/(MEWX[i+1]-MEWX[i]), b=(z-MEWZ[j])/(MEWZ[j+1]-MEWZ[j]), h=(m,n)=>mewBedH(MEWX[i+m],MEWZ[j+n]); return Math.max(lerp(lerp(h(0,0),h(1,0),a),lerp(h(0,1),h(1,1),a),b),a+b<1?h(0,0)+(h(1,0)-h(0,0))*a+(h(0,1)-h(0,0))*b:h(1,1)+(h(0,1)-h(1,1))*(1-a)+(h(1,0)-h(1,1))*(1-b)); };   // (its height as it is drawn)
const mewLeaf=(S,H,sd,o)=>{ const L=MEW.L, n=5, a=0.012, w=(L-a)/n; for(let i=0;i<n;i++) S.stick([a+w*(i+0.5),0,-0.021],[a+w*(i+0.5),H,-0.021],w-0.003,0.032,(sd+i*7)&63,(i?'m':'')+(i<n-1?'p':'')+o); for(const y of [0.17,H-0.17]) S.stick([0.03,y,-0.0495],[L-0.03,y,-0.0495],0.027,0.11,(sd+Math.round(y*40))&63); S.stick([0.08,0.225,-0.048],[L-0.08,H-0.225,-0.048],0.024,0.09,(sd+41)&63,'az'); };
const mewPlate=(S,x0,x1,y,h0,h1,z,d)=>{ const Z=z+d, a=Math.min(z,Z), b=Math.max(z,Z), q=(x,h,k)=>[x,y+h/2,k]; if(d>0) S.quad(q(x0,h0,Z),q(x1,h1,Z),q(x0,-h0,Z),q(x1,-h1,Z)); else S.quad(q(x1,h1,Z),q(x0,h0,Z),q(x1,-h1,Z),q(x0,-h0,Z)); S.quad(q(x0,h0,a),q(x1,h1,a),q(x0,h0,b),q(x1,h1,b)); S.quad(q(x0,-h0,b),q(x1,-h1,b),q(x0,-h0,a),q(x1,-h1,a)); S.quad(q(x1,h1,b),q(x1,h1,a),q(x1,-h1,b),q(x1,-h1,a)); };
const mewStud=(S,x,y,z,e)=>{ const r=0.0075, P=[[x-r,y-r,z],[x+r,y-r,z],[x+r,y+r,z],[x-r,y+r,z]], t=[x,y,z+e*0.0035]; for(let i=0;i<4;i++){ const a=P[i], b=P[(i+1)%4], [c,d]=e>0?[a,b]:[b,a], n=S.nq(t,d,c); if(n){ const k=[t,c,d].map(p=>S.add(p,n)); S.I.push(k[0],k[1],k[2]); } } };
const mewStraps=(S,H,e)=>{ for(const y of [0.17,H-0.17]){ const z=e>0?-0.005:-0.063, k=e>0?1:0.62; mewPlate(S,-0.004,0.7*k,y,0.05,0.026,z,e*0.0065); for(const x of [0.12,0.5*k]) mewStud(S,x,y,z+e*0.0065,e); if(e<0) S.quad([-0.004,y+0.025,-0.0695],[-0.004,y+0.025,0.004],[-0.004,y-0.025,-0.0695],[-0.004,y-0.025,0.004]); yRod(S,[[-0.006,y-0.036,0],[-0.006,y+0.036,0]],0.0125,5,1,{no:'a'}); } };
Object.assign(YD,{
  stablewall:()=>yWood('stablewall3',S=>{ const bd=(x0,x1,y0,y1,z,sd)=>{ const n=Math.max(1,Math.round((x1-x0)/0.24)), w=(x1-x0)/n, f=z>0; for(let i=0;i<n;i++) S.stick([x0+w*(i+0.5),f?y0:y1,z],[x0+w*(i+0.5),f?y1:y0,z],w-0.006,0.05,sd+i*3,'azt'); }, bz=(x,z0,z1,y0,y1,sd)=>{ const n=Math.round((z1-z0)/0.24), w=(z1-z0)/n; for(let i=0;i<n;i++) S.stick([x,y0,z0+w*(i+0.5)],[x,y1,z0+w*(i+0.5)],0.05,w-0.006,sd+i*3,x>0?'azm':'azp'); };
    bd(-6.9,6.9,0.24,2.9,-2.45,1); for(const s of [-1,1]) bz(s*7.03,-2.4,2.4,0.24,2.9,20+s); for(let q=0;q<5;q++){ const x=-5.6+q*2.8; bd(x-1.4,x-0.7,0.24,2.9,2.45,q*7); bd(x+0.7,x+1.4,0.24,2.9,2.45,q*9+3); bd(x-0.7,x+0.7,2.42,2.9,2.45,q*5+1); }
    for(const x of [-7,-4.2,-1.4,1.4,4.2,7]) for(const z of [-2.47,2.47]) S.stick([x,0.24,z],[x,2.9,z],0.2,0.2,Math.round(x*3+z)+30,'az'); for(let q=0;q<5;q++){ const x=-5.6+q*2.8; for(const s of [-1,1]) S.stick([x+s*0.68,0.24,2.48],[x+s*0.68,2.42,2.48],0.1,0.12,q*2+s+5,'az'); S.stick([x-0.8,2.42,2.5],[x+0.8,2.42,2.5],0.13,0.14,q+50); } for(const z of [-2.47,2.47]) S.stick([-7.12,2.97,z],[7.12,2.97,z],0.2,0.14,60); for(const x of [-7,7]) S.stick([x,2.97,-2.37],[x,2.97,2.37],0.18,0.13,61,'az'); }),
  // what stands behind the outer boards, so that no light of the yard comes through between them
  stableback:()=>yWood('stableback',S=>{ const y=2.95, b=0.24, g=grain(0,13.8,11,5), h=grain(0,4.8,11,8); S.quad([6.92,y,-2.41],[-6.92,y,-2.41],[6.92,b,-2.41],[-6.92,b,-2.41],g); for(const s of [-1,1]) S.quad([s*6.99,y,s*2.4],[s*6.99,y,-s*2.4],[s*6.99,b,s*2.4],[s*6.99,b,-s*2.4],h); }),
  stall:()=>yWood('stall3',S=>{ const {z0,z1,w}=MEW, f=0.24, g=grain(0,z1-z0,9,4), h=grain(0,w*2,11,9), t=2.88, j=grain(0,0.76,11,14); S.quad([-w,t,z0],[w,t,z0],[-w,f,z0],[w,f,z0],h); S.quad([-w,t,z1],[-w,t,z0],[-w,f,z1],[-w,f,z0],g); S.quad([w,t,z0],[w,t,z1],[w,f,z0],[w,f,z1],g); S.quad([-w,t,z1],[w,t,z1],[-w,t,z0],[w,t,z0],h);
    for(const s of [-1,1]) S.quad([s<0?-1.4:0.66,2.95,z1],[s<0?-0.66:1.4,2.95,z1],[s<0?-1.4:0.66,f,z1],[s<0?-0.66:1.4,f,z1],j); S.quad([-0.66,2.95,z1],[0.66,2.95,z1],[-0.66,2.42,z1],[0.66,2.42,z1],j); }),
  // loose straw: one uneven bed from wall to wall, banked up at its sides and its back and trodden down in the middle, kept back from the door. It lies another way at every place
  // (`sw`: how far round); stalks on it every way
  stallbed:()=>yg('stallbed3',()=>{ const S=roofShell(), X=MEWX, Z=MEWZ, n0=strawNo(1,3.9,3.9,11), no=(x,z)=>{ const b=z-0.45, a=0.55*Math.sin(x*1.15+0.4)+0.5*Math.cos(b*1.05+x*0.3), c=Math.cos(a), s=Math.sin(a); return n0(x*c-b*s+1.95,x*s+b*c+1.95); };
    const G=Z.map(z=>X.map(x=>[x,mewBedH(x,z),z])), N=G.map((R,j)=>R.map((p,i)=>{ const a=R[Math.max(0,i-1)], b=R[Math.min(X.length-1,i+1)], c=G[Math.max(0,j-1)][i], d=G[Math.min(Z.length-1,j+1)][i], q=(b[1]-a[1])/(b[0]-a[0]), k=(d[1]-c[1])/(d[2]-c[2]), l=Math.hypot(q,1,k); return [-q/l,1/l,-k/l]; }));
    for(let j=0;j+1<Z.length;j++) S.strip(G[j],G[j+1],i=>[no(X[i],Z[j]),no(X[i],Z[j+1])],N[j],N[j+1]); return S.geo('ystallbed3'); }),
  stallstray:()=>yg('stallstray',()=>{ const S=roofShell(), n0=strawNo(1,1,1,23), up=[0,1,0]; for(let i=0;i<22;i++){ const h=j=>hash2(i,j,571), l=0.16+h(5)*0.24, a=h(3)*6.283185, c=Math.cos(a), s=Math.sin(a), x=(h(1)*2-1)*1.0, z=-0.7+h(2)*2.6, w=0.0028+h(6)*0.0018, at=(t,e)=>{ const X=x+c*l*(t-0.5)+s*e*w, Z=z+s*l*(t-0.5)-c*e*w; return [X,mewBedY(X,Z)+0.005+0.05*h(4)*t*(1-t)+0.02*h(7)*t,Z]; }, q=[at(0,1),at(0,-1),at(0.55,1),at(0.55,-1),at(1,0)].map((p,j)=>S.add(p,up,n0(0.2+j*0.004,0.2+(j<2?0:j<4?0.1:0.2)))); S.I.push(q[0],q[1],q[2],q[2],q[1],q[3],q[2],q[3],q[4]); } return S.geo('ystallstray',true); }),
  stableleaf:()=>yWood('stableleaf',S=>mewLeaf(S,1.0,13,'az')), stablestrap:()=>yIron('stablestrap',S=>mewStraps(S,1.0,-1)),
  // the hooks in the door posts that the leaves hang on
  stablehook:()=>yIron('stablehook',S=>{ for(let q=0;q<5;q++) for(const y of [0.45,1.19,1.57,2.23]){ const x=-5.6+q*2.8-0.728; mewPlate(S,x,x+0.088,y,0.07,0.07,2.539,0.0065); } })});
function mewPut(P){ P(2,YD.stableback(),'#2b2119'); P(0.3,YD.stablehook(),'#474139'); for(let i=0;i<5;i++){ const x=-5.6+i*2.8; P(2,YD.stall(),'#4a3a2c',x,0,0); P(5,YD.stallbed(),i%2?'#5f5033':'#665632',x,0,0); P(5,YD.stallstray(),'#85724a',x,0,0,0); P(2,YD.stableleaf(),YC.old,x+MEW.hx,1.4,MEW.hz,-MEW.open+0.02*(i%3)); P(0.3,YD.stablestrap(),'#474139',x+MEW.hx,1.4,MEW.hz,-MEW.open+0.02*(i%3)); } }
let mewG=null;
function mewLow(){ if(mewG) return mewG; mewG=merge([{g:yPlain(yWood('stablelow',S=>mewLeaf(S,1.08,31,'a'))),c:'#ffffff',surf:2},{g:yPlain(yIron('stablelows',S=>mewStraps(S,1.08,1))),c:'#474139',surf:0.3}]); mewG.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,2.6),7.4); return mewG; }
// how far each lower leaf of a stable stands open (0 to 1), and where it is going
const mewDoor=o=>{ let d=MEW.B.get(o); if(!d) MEW.B.set(o,d={a:[0,0,0,0,0],to:[0,0,0,0,0],v:-1}); return d; };
function mewLay(q,o){ const d=mewDoor(o), M=MEW.M, C=_rcA.set(YC.old); for(let i=0;i<5;i++){ const a=d.a[i], k=a*a*(3-2*a); M.makeRotationY(-MEW.open*k); M.setPosition(-5.6+i*2.8+MEW.hx,0.28,MEW.hz); q.instanceMatrix.array.set(M.elements,i*16); q.instanceColor.array.set([C.r,C.g,C.b],i*3); } q.instanceMatrix.needsUpdate=true; q.instanceColor.needsUpdate=true; }
const mewsOf=c=>{ const L=c.outsk||[]; if(c._mw&&c._mw.of===L&&c._mw.n===L.length) return c._mw.L; const v=L.filter(o=>o.t==='stable'); Object.defineProperty(c,'_mw',{value:{of:L,n:L.length,L:v},enumerable:false,configurable:true,writable:true}); return v; };
// (a leaf waits for one who stands in its way)
function mewMet(o,i,a,out){ const P=player, X=MEW; if(!P.alive) return false; const c=Math.cos(o.ry||0), s=Math.sin(o.ry||0), dx=P.x-o.x, dz=P.z-o.z, u=dx*c-dz*s+5.6-2.8*i-X.hx, v=dx*s+dz*c-X.hz, r=Math.hypot(u,v); if(r>X.L+0.4||r<0.3) return false; const f=(Math.atan2(v,u)-a)*(out?1:-1); return f>-0.12&&f<Math.asin(Math.min(1,0.45/Math.max(r,0.45)))+0.05; }
function mewTick(dt){ const X=MEW, P=player; if(!P) return; X.t-=dt; if(X.t<=0){ X.t=0.5; const on=new Set(); for(const c of CITIES) if(c.mesh&&!c.bare&&Math.abs(c.x-P.x)+Math.abs(c.z-P.z)<c.R*1.5+320) for(const o of mewsOf(c)) if(Math.hypot(o.x-P.x,o.z-P.z)<230){ on.add(o); if(X.on.has(o)) continue;
      const q=new THREE.InstancedMesh(mewLow(),doorsMat(),5); q.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(15),3); q.position.set(o.x,groundAt(o.x,o.z),o.z); q.rotation.y=o.ry||0; q.updateMatrixWorld(); q.matrixAutoUpdate=false; q.castShadow=q.receiveShadow=true; mewLay(q,o); X.on.set(o,q); scene.add(q); }
    for(const [o,q] of X.on) if(!on.has(o)){ scene.remove(q); q.dispose(); X.on.delete(o); } }
  for(const c of CITIES) if(c.steeds) for(const o of mewsOf(c)){ const d=X.B.get(o); if(!d) continue; let mv=false; for(let i=0;i<5;i++) if(d.a[i]!==d.to[i]){ if(mewMet(o,i,d.a[i]*X.open,d.to[i]>d.a[i])) continue; d.a[i]=d.to[i]>d.a[i]?Math.min(1,d.a[i]+dt/0.95):Math.max(0,d.a[i]-dt/1.25); mv=true; } if(mv){ const q=X.on.get(o); if(q) mewLay(q,o); } } }

// ---- the town's own horses, by day in the paddock ----
// a stable's frame: its piece, how a place in it lies in the world and back, the height of its boxes' floor
const MEWF=new WeakMap();
function mewOf(c){ const S=c.l27.stable; let W=MEWF.get(S); if(W) return W; const cs=Math.cos(S.ry), sn=Math.sin(S.ry), b=S.bay[0], x=b.x+5.6*cs+0.1*sn, z=b.z-5.6*sn+0.1*cs; let o=null, bd=3; for(const q of mewsOf(c)){ const d=Math.hypot(q.x-x,q.z-z); if(d<bd){ bd=d; o=q; } } W={o:o||S,x,z,y:groundAt(x,z)+MEW.fl,at:(u,v)=>({x:x+u*cs+v*sn,z:z-u*sn+v*cs}),of:(X,Z)=>[(X-x)*cs-(Z-z)*sn,(X-x)*sn+(Z-z)*cs]}; W.fl=(X,Z)=>{ const q=W.of(X,Z); return Math.abs(q[0])<7.12&&Math.abs(q[1])<2.62?W.y:undefined; }; MEWF.set(S,W); return W; }
function steedNew27(c,i){ const l=c.l27, W=mewOf(c), h=hash2(Math.round(c.x*3)+i*13,Math.round(c.z*3)+i*7,2731), coat=COATS[Math.floor(h*COATS.length)], v=Math.floor(h*97)%((VARIANTS.horse||[0]).length), R=makeAnimal('horse',coat,v), S=l.stable, b=W.at(-5.6+i*2.8,MEW.stand), p=i===0||!day27()?b:spot27(c,null)||b, inn=p===b, m={kind:'horse',x:p.x,z:p.z,y:inn?W.y:groundAt(p.x,p.z),coat,v,rig:R,roll:h,hn:Math.floor(h*65535),swing:0,hurt:0,walk:0,moving:false,i,at:inn?'stall':'pad',way:null,tn:null,wait:rand(1,14),town:c,flo:W.fl};
  m.face=m.faceS=inn?S.ry:Math.random()*6.283; R.g.position.set(m.x,m.y,m.z); R.g.rotation.y=m.face; return m; }
// a place in the paddock a horse may walk straight to: its whole length clear of the fence, clear of the trough, the hay and the others and where they are going
function spot27(c,m){ const l=c.l27, D=l.pad, cs=Math.cos(D.ry), sn=Math.sin(D.ry), at=(u,v)=>({x:D.x+u*cs+v*sn,z:D.z-u*sn+v*cs}), O=c.outsk.filter(o=>(o.t==='trough'||o.t==='hay')&&Math.hypot(o.x-D.x,o.z-D.z)<D.hx+D.hz), H=(c.steeds||[]).filter(o=>o!==m&&o.at!=='stall'), ex=Math.max(1,D.hx-1.8), ez=Math.max(1,D.hz-1.8);
  for(let k=0;k<14;k++){ const p=at((Math.random()*2-1)*ex,(Math.random()*2-1)*ez), a=m||p, dx=p.x-a.x, dz=p.z-a.z, L=Math.hypot(dx,dz)||1e-6; if(m&&L<2.2) continue;
    const off=(q,r)=>{ const t=clamp(((q.x-a.x)*dx+(q.z-a.z)*dz)/(L*L),0,1); return Math.hypot(a.x+dx*t-q.x,a.z+dz*t-q.z)>r||m&&t===0&&Math.hypot(a.x-q.x,a.z-q.z)>0.9; };
    const nx=p.x+dx/L*1.2, nz=p.z+dz/L*1.2; if(O.every(o=>off(o,1.7)&&Math.hypot(p.x-o.x,p.z-o.z)>2.2&&Math.hypot(nx-o.x,nz-o.z)>1.7)&&H.every(o=>off(o,1.75)&&(!o.way||off(o.way[o.way.length-1],1.75)))) return p; } return null; }
// out of doors its two ends are held off fences, posts and houses, as any beast's are (its own stable's doorway it goes through by the middle)
function steedHold(m,W){ const q=m.hl||(m.hl={x:1e9,z:0,L:[]}); if(Math.abs(m.x-q.x)+Math.abs(m.z-q.z)>1.2){ q.x=m.x; q.z=m.z; q.L=[...new Set(colsNear(m.x,m.z))].filter(w=>!w.gate&&!w.under&&!w.animal&&!w.off&&(w.lo===undefined||w.lo<m.y+1.5)&&Math.abs(w.x-W.x)+Math.abs(w.z-W.z)>0.6&&colHit(w,m.x,m.z,2.9)); } if(!q.L.length) return; const p=BPROBE; p.kind='horse'; p.tamed=true; p.ridden=false; p.fac=undefined; p.y0=m.y; bodyFit(m,BODY.horse,1,e=>{ for(const w of q.L) collideW(e,w); }); }
function steedStep27(c,m,dt){ const l=c.l27, S=l.stable, D=l.pad, W=mewOf(c), d=mewDoor(W.o), i=m.i, bx=-5.6+i*2.8, day=day27(), P=k=>({x:k[0],z:k[1]}), F=W.at(bx,MEW.front), wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)); m.moving=false; m.wait-=dt; let step=0;
  const busy=()=>c.steeds.some(o=>o!==m&&o.at==='way');
  if(!m.way&&!m.tn){ if(m.at==='pad'&&!day&&m.wait<6&&!busy()){ m.at='way'; m.to='stall'; m.way=[P(D.gi),P(D.go),...S.way,F,W.at(bx,MEW.inn)]; } else if(m.at==='stall'&&day&&i>0&&m.wait<=0&&!busy()){ const p=spot27(c,Object.assign({},m,P(D.gi))); if(p){ m.at='way'; m.to='pad'; m.way=[F,...S.way,P(D.go),P(D.gi),p]; } else m.wait=5; } else if(m.at==='pad'&&day&&m.wait<=0){ const p=spot27(c,m); if(p) m.way=[p]; m.wait=rand(9,26); } }
  let q=W.of(m.x,m.z); const row=Math.abs(q[0]-bx)<1.7, last=m.way&&m.way.length===1&&m.at==='way'&&m.to==='stall';
  // its half door swings before it comes there, and to again behind it
  d.to[i]=m.at==='way'&&(m.to==='stall'?(last||m.way&&m.way.length===2&&Math.hypot(F.x-m.x,F.z-m.z)<3):row&&q[1]<5.3)?1:0;
  if(m.tn){ // round on the spot about its own middle, its head to the door again
    const T=m.tn, u=T.t=Math.min(1,T.t+dt/3.4), k=u*u*(3-2*u), f=T.f+T.d*k, z=lerp(T.z,MEW.mid,k), s=(BODY.horse[0]-BODY.horse[1])/2, C=W.at(bx+T.x*(1-k),z); m.x=C.x-Math.sin(f)*s; m.z=C.z-Math.cos(f)*s; m.face=m.faceS=f; m.moving=u<1; step=0.62; m.walk+=dt*0.5; if(u>=1){ m.tn=null; m.at='stall'; m.face=m.faceS=S.ry; m.wait=rand(2,9); } }
  else if(m.way){ const p=m.way[0], dx=p.x-m.x, dz=p.z-m.z, L=Math.hypot(dx,dz), end=m.way.length===1, shut=m.at==='way'&&d.a[i]<0.93&&(m.to==='stall'?last:row&&q[1]<1.6);
    if(L<(end?0.12:p===F||m.way.length===2&&m.to==='stall'?0.18:0.4)){ m.way.shift(); if(!m.way.length){ m.way=null; m.wait=rand(8,26); if(m.at==='way'){ if(m.to==='stall'){ const s=(BODY.horse[0]-BODY.horse[1])/2, e=W.of(m.x+Math.sin(m.faceS)*s,m.z+Math.cos(m.faceS)*s); m.at='turn'; m.tn={t:0,f:m.faceS,d:(i&1?1:-1)*Math.PI-wrap(m.faceS-S.ry-Math.PI),x:e[0]-bx,z:e[1]}; } else m.at=m.to; } } }
    else if(!shut){ const f=Math.atan2(dx,dz), ahead=(o,r)=>{ const ex=o.x-m.x, ez=o.z-m.z, e=Math.hypot(ex,ez); return e<r&&ex*dx+ez*dz>0.5*e*L; }, you=player.alive&&ahead(player,1.85), near=you||c.steeds.some(o=>o!==m&&o.at!=='stall'&&ahead(o,1.6));
      // (one in its way: it stands and lets that one pass, or looks for another place)
      if(near&&m.at==='pad'){ m.way=null; m.wait=rand(2,6); } else if(!near||!you&&m.stay>3){ m.face=f; const t=Math.abs(((f-m.faceS+9.4248)%6.2832)-3.1416), v=(m.at==='way'?1.45:1.15)*clamp(1.25-t,0.1,1)*(last&&t>0.12&&q[1]>4.2?0.05:1)*Math.min(1,L/0.5+0.25), s=Math.min(L,v*dt); m.x+=dx/L*s; m.z+=dz/L*s; m.walk+=s*2; m.moving=true; if(t>0.5) step=0.5; if(!near) m.stay=0;
        // (held off by a rail or a trough: in the paddock it stands there and looks for another place; on its way to or from the stable it is let through)
        if(m.wp!==p||L<m.wl-0.05){ m.wp=p; m.wl=L; m.ws=0; } else if((m.ws+=dt)>(m.at==='pad'?2.4:4)){ m.ws=0; if(m.at==='pad'){ m.way=null; m.wait=rand(2,6); } else m.free=2; } } else m.stay=(m.stay||0)+dt; m.sh=0; }
    // (someone stands where its door would swing: it stays in for now, and another goes)
    else if(m.to==='pad'&&(m.sh=(m.sh||0)+dt)>6){ m.sh=0; m.way=null; m.at='stall'; m.wait=rand(15,30); } }
  if(!m.tn&&m.at!=='stall'){ m.faceS=angLerp(m.faceS,m.face,dt*2.6); q=W.of(m.x,m.z); if(m.free>0) m.free-=dt; else if(!(Math.abs(q[0]-bx)<1.2&&q[1]<4.3)) steedHold(m,W); }
  // up over the sill with its forefeet, then with its hind feet; within, it stands on the boxes' floor, not on the slope of the ground
  q=W.of(m.x,m.z); const k=Math.abs(q[0])<7.3?clamp((3.25-q[1])/1.35,0,1):0, g=groundAt(m.x,m.z), R=m.rig, B=R.beast; m.y=lerp(g,W.y,k*k*(3-2*k));
  if(step&&B){ B.lx-=step*dt*Math.sin(m.faceS); B.lz-=step*dt*Math.cos(m.faceS); }   // (turning, it lifts its feet)
  R.g.position.set(m.x,m.y,m.z); R.g.rotation.y=m.faceS; R.mov=m.moving; if(!beastStep(R,m,dt)) animAnimal(R,m,dt);
  { const Q=player, ex=Q.x-m.x, ez=Q.z-m.z; if(Q.alive&&!Q.riding&&Math.abs(ex)+Math.abs(ez)<2.6&&Math.abs(Q.y-m.y)<1.4){ const s=Math.sin(m.faceS), c0=Math.cos(m.faceS), t=clamp(ex*s+ez*c0,-0.8,0.95), ax=ex-s*t, az=ez-c0*t, e=Math.hypot(ax,az); if(e<0.68&&e>1e-4){ Q.x+=ax/e*(0.68-e); Q.z+=az/e*(0.68-e); } } } }

// ================= the drying green (edits214) =================
// (the owner's pictures 6 and 7: the big sheet hung half a hand under its rope, its hem cut into stairs, its folds as hard as paper's) The rope runs from post to post, whatever
// the ground does, laid over the cross beams and tied; the wash is folded over it and pegged, and each piece follows the rope along its whole width
const WASH={L:2.6,y:1.936,sag:0.16,r:0.0075,S:[[1.3,1.1,0.84],[0.62,0.64,0.07],[0.95,0.86,0.6],[1.5,0.76,0.62]],M:new THREE.Matrix4()};
const washY=x=>WASH.y-WASH.sag*(1-(x/WASH.L)**2);
Object.assign(YD27,{
  line:()=>yg('dryl27b',()=>yWeld(armAlong(yFill(-WASH.L,WASH.L,16,x=>[x,washY(x),0]),()=>armOval(4,WASH.r,undefined,0.5),[0,1,0]),'dryl27b',true)),
  // (its end taken twice round the post)
  tie:()=>yg('dryt27',()=>yWeld(armAlong(yFill(0,11,8,t=>[0.057*Math.cos(t+0.4),WASH.y+0.0022*t,0.057*Math.sin(t+0.4)]),()=>armOval(3,0.0085),[0,1,0]),'dryt27',true)),
  // a piece of the wash, w wide, hanging `a` down before the rope and `b` behind it: rows of points up its front, over the rope and down its back. Every point knows how far it
  // hangs down, and by that the wind takes it
  cloth:k=>yg('dryc27b'+k,()=>{ const [w,a,b]=WASH.S[k], S=roofShell(), n=Math.max(8,Math.round(w/0.072)), small=b<0.2, U=yFill(-w/2,w/2,n,x=>x), c2=WASH.sag/(WASH.L*WASH.L), r=0.0125;
    const T=[1,0.7,0.42,0.18,0.05].map(s=>[1,s*a]).concat([[1,0],[0,-1],[-1,0]],(small?[1]:[0.06,0.24,0.6,1]).map(s=>[-1,s*b]));
    const fold=(u,s)=>0.031*Math.pow(Math.min(1,s/0.55),0.8)*(0.62*Math.sin(u*14.8+k*2.1)+0.38*Math.sin(u*23.3+k*4.7+1)), pt=(u,[e,s])=>s<0?[u,r+c2*u*u,0]:[u*(1-0.012*s),c2*u*u-s+0.0035*Math.sin(u*9+k+e)*Math.min(1,s*2),e*(r+0.011*Math.min(1,s/0.35))+fold(u,s)];
    const G=T.map(t=>U.map(u=>pt(u,t))), m=T.length, N=G.map((R,j)=>R.map((p,i)=>{ const A=R[Math.max(0,i-1)], B=R[Math.min(n,i+1)], C=G[Math.max(0,j-1)][i], D=G[Math.min(m-1,j+1)][i], u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]], v=[D[0]-C[0],D[1]-C[1],D[2]-C[2]], q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], l=Math.hypot(q[0],q[1],q[2])||1; return q.map(x=>x/l); })), no=T.map(([e,s])=>[CLOTH_S,1+Math.round(clamp(s/1.2,0,1)*250),1]);
    // (both sides of the cloth: one may put one's head in between)
    const neg=L=>L.map(v=>v.map(x=>-x)); for(let j=0;j+1<m;j++){ S.strip(G[j+1],G[j],()=>[no[j+1],no[j]],N[j+1],N[j]); S.strip(G[j],G[j+1],()=>[no[j],no[j+1]],neg(N[j]),neg(N[j+1])); }
    return S.geo('ydryc27b'+k,true); }),
  // split pegs over the rope, holding it
  pegs:k=>yWood('dryp27'+k,S=>{ const w=WASH.S[k][0], n=w>0.8?3:2, c2=WASH.sag/(WASH.L*WASH.L); for(let i=0;i<n;i++){ const x=-w/2+0.05+(w-0.1)*i/(n-1), y=c2*x*x, z=0.0148+0.001*(i%2); for(const e of [-1,1]) S.stick([x,y-0.062,e*z],[x,y+0.03,e*(z-0.004)],0.013,0.0195,(k*5+i*3+e)&63,'z'); S.stick([x,y+0.024,-z-0.0095],[x,y+0.024,z+0.0095],0.0145,0.017,(k*7+i)&63); } },true)});
// what hangs on a line: each piece's middle along it, its size, which way round and what colour; the ground at its two posts. One rule for the drawing and for what one sees past it
const WASHL=new WeakMap();
function washLay(o){ let D=WASHL.get(o); if(D) return D; const q=mulberry((Math.round(o.x*31)^Math.round(o.z*17)^0x7a1)>>>0), ca=Math.cos(o.ry||0), sa=Math.sin(o.ry||0), y0=groundAt(o.x,o.z), gy=x=>groundAt(o.x+x*ca,o.z-x*sa)-y0, DYE=['#e6dccb','#ded3bd','#e9e2d4','#c9b48f','#8c4b3c','#4f6a80','#a88c4a'];
  D={y0,ca,sa,a:gy(-WASH.L),b:gy(WASH.L),t:[q()*0.2,q()*0.2],P:[]}; let x=-2.25; const s=Math.floor(q()*4); for(let i=0;i<5;i++){ const k=(s+i*3+Math.floor(q()*2))%4, w=WASH.S[k][0]; if(x+w>2.3) break; const X=x+w/2; D.P.push({k,X,w,c:DYE[Math.floor(q()*q()*7.99)%7],f:q()<0.5}); x+=w+0.12+q()*0.35; } D.m=(D.a+D.b)/2; D.g=(D.b-D.a)/(WASH.L*2); WASHL.set(o,D); return D; }
function dry27(o,P,B,put){ const D=washLay(o), L=WASH.L, p0=PSURF, lean=(X,y,g)=>M4().multiplyMatrices(B,WASH.M.set(1,0,0,X, g,1,0,y, 0,0,1,0, 0,0,0,1)); P(2,YD27.post(),YC.old,-L,D.a,0,D.t[0]); P(2,YD27.post(),YC.old,L,D.b,0,Math.PI+D.t[1]); P(0,YD27.tie(),YC.rope,-L,D.a,0,0.4); P(0,YD27.tie(),YC.rope,L,D.b,0,2.9);
  PSURF=0; put(lean(0,D.m,D.g),YD27.line(),0,0,0,0,1,1,1,YC.rope,0,0);
  for(const c of D.P){ const M=lean(c.X,D.m+D.g*c.X+washY(c.X),D.g+2*WASH.sag*c.X/(L*L)), r=c.f?0:Math.PI; PSURF=CLOTH_S; put(M,YD27.cloth(c.k),0,0,0,r,1,1,1,c.c,0,0); PSURF=2; put(M,YD27.pegs(c.k),0,0,0,r,1,1,1,'#a08a68',0,0); } PSURF=p0; }
// does the wash hang between two points?
const washOf=c=>{ const L=c.outsk||[]; if(c._dl&&c._dl.of===L&&c._dl.n===L.length) return c._dl.L; const v=L.filter(o=>o.t==='dryline'); Object.defineProperty(c,'_dl',{value:{of:L,n:L.length,L:v},enumerable:false,configurable:true,writable:true}); return v; };
function clothBar(x0,y0,z0,x1,y1,z1){ const xm=(x0+x1)/2, zm=(z0+z1)/2, R=Math.hypot(x1-x0,z1-z0)/2+2.7; for(const c of CITIES){ if(Math.abs(xm-c.x)>c.R*1.5+R+60||Math.abs(zm-c.z)>c.R*1.5+R+60) continue; for(const o of washOf(c)){ const X=xm-o.x, Z=zm-o.z; if(X*X+Z*Z>R*R) continue; const D=washLay(o), a0=(x0-o.x)*D.ca-(z0-o.z)*D.sa, b0=(x0-o.x)*D.sa+(z0-o.z)*D.ca, a1=(x1-o.x)*D.ca-(z1-o.z)*D.sa, b1=(x1-o.x)*D.sa+(z1-o.z)*D.ca; if(b0*b1>=0) continue;
      const t=b0/(b0-b1), x=a0+(a1-a0)*t, y=y0+(y1-y0)*t-D.y0; for(const p of D.P){ if(Math.abs(x-p.X)>p.w/2) continue; const top=D.m+D.g*x+washY(x), s=WASH.S[p.k]; if(y<top&&y>top-Math.max(s[1],s[2])) return true; } } } return false; }

// ---- a thatch's edge (edits214) ----
// Its picture was laid round the edge by the numbers of the whole roof, whose steps are 12 cm along it and 3 cm up it; the edge's own faces are 8 cm wide, so along a gable the
// straw stood in squares of brown and white like a film's, and at the eaves' ends it ran askew. Straw runs on over the edge as far as it is rounded; under that it has been cut,
// and one sees its ends (`CUT_S`, surface.glsl)
const CUT_S=5.4375, CUTN=[CUT_S,1,1];
function strawRim(lay,X,Z){ const x0=X[0], x1=X[X.length-1], z0=Z[0], z1=Z[Z.length-1], XR=X.slice().reverse();
  return (q,k,D,run)=>k>1?()=>[CUTN,CUTN]:q&1?m=>[k,k+1].map(j=>{ const p=D[j][m], t=lay(q===1?x1:x0,p[2],0,0), n=Math.round((t[0]-5)*32768); return [5+((n&~56)|8)/32768,1+Math.round(clamp(run[j]/0.5*256,0,254)),t[2]]; }):m=>[k,k+1].map(j=>lay((q===0?X:XR)[m],q===0?z1:z0,0,run[j])); }
