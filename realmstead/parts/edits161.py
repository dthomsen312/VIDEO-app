# What stands round a town made real, and the great wall whole where two walled fires meet.
# The owner on 27 December: "a lot of these things look very fake and plastic", "nothing really clips".

# ---- 1: the great wall where two walled circles meet, and where its gateways may stand ----
# A ring's wall used to end wherever a stretch, or either end of it, still lay on the realm's edge: up to 3.5 m past the point where the other
# fire's wall came to it, or short of it, each with a pillar of its own; and a gate's place was taken from its angle alone, so it could open just
# there. Both walls now end at the one point their lines share (wallMeets), under one pillar, and a gateway keeps four whole stretches of wall at
# either side of it (wallGates), none of them on its way round a road: one that has not moves along the ring to the nearest place that has, or is not made.
r("function* wallsGen(){ const _t0=performance.now();","""// the points where the line of ring t (radius r) meets those of other walled fires: {x,z, a its angle, inn: which way round leads into the other}.
// Where a third claim covers the land outside, the walls end elsewhere: left out
function wallMeets(t,r){ const L=[], C=claimCircles(); for(const o of C){ if(o===t||!o.t||o.t.tier<3) continue; const R=o.r-1.1, dx=o.x-t.x, dz=o.z-t.z, d=Math.hypot(dx,dz); if(d<0.5||d>=r+R-0.05||d<=Math.abs(r-R)+0.05) continue;
    const a=(r*r-R*R+d*d)/(2*d), h=Math.sqrt(r*r-a*a); for(const s of [-1,1]){ const x=t.x+(dx*a-s*dz*h)/d, z=t.z+(dz*a+s*dx*h)/d, ox=(x-t.x)/r+(x-o.x)/R, oz=(z-t.z)/r+(z-o.z)/R, l=Math.hypot(ox,oz)||1, qx=x+ox/l*2.6, qz=z+oz/l*2.6;
      if(C.some(c=>c!==t&&c!==o&&Math.hypot(c.x-qx,c.z-qz)<c.r)) continue; const an=Math.atan2(z-t.z,x-t.x); L.push({x,z,a:an,o,R,road:onRoad(x,z,2.5),inn:Math.hypot(t.x+Math.cos(an+0.02)*r-o.x,t.z+Math.sin(an+0.02)*r-o.z)<R?1:-1}); } }
  return L; }
// round such a point the ring is wall up to it and no farther: a stretch whose middle lies more than half a metre past it is not built, one before it is
function wallUpTo(t,r,n,live,X){ const C=claimCircles(), k0=X.a/6.283*n, m=Math.min(5,Math.floor(n/5)); for(let k=Math.floor(k0)-m;k<=k0+m;k++){ const i=((k%n)+n)%n, a=k/n*6.283, u=(X.a-a)*r*X.inn; if(u<=-0.55){ live[i]=0; continue; } if(live[i]) continue;
    const x=t.x+Math.cos(a)*r, z=t.z+Math.sin(a)*r, ex=t.x+Math.cos(a)*(t.r+1.6), ez=t.z+Math.sin(a)*(t.r+1.6); if(groundAt(x,z)>=0.3&&!C.some(c=>c!==t&&c!==X.o&&(Math.hypot(c.x-x,c.z-z)<c.r||Math.hypot(c.x-ex,c.z-ez)<c.r))) live[i]=1; } }
// the angles of a ring's gates as they may stand: four whole stretches of its wall at either side, off the roads (a road's crossing is a gate itself)
const WALL_GATE=4;
function wallGates(t,r,n,live,runLen,OF,A){ const road=new Int8Array(n).fill(-1), onR=i=>{ if(OF) return OF.kind[i]===2; if(road[i]<0){ const a=i/n*6.283; road[i]=onRoad(t.x+Math.cos(a)*r,t.z+Math.sin(a)*r,2.5)?1:0; } return road[i]===1; }, at=k=>((k%n)+n)%n;
  const ok=g=>{ for(let e=-WALL_GATE-1;e<=WALL_GATE+1;e++){ const i=at(g+e); if(!live[i]||runLen[i]<7||onR(i)||OF&&Math.abs(OF.off[i]-OF.off[g])>0.1) return false; } return true; }, K=[], far=Math.floor(n/A.length/2);
  for(const ga of A){ const g=at(Math.round(ga/6.283*n)); if(onR(g)) continue; let to=ok(g)?g:-1, a=ga; for(let k=1;k<=far&&to<0;k++) for(const s of [1,-1]){ const i=at(g+s*k); if(to<0&&ok(i)){ to=i; a=i/n*6.283; } }
    if(to>=0&&!K.some(q=>Math.min(at(q.i-to),at(to-q.i))<2*WALL_GATE+1)) K.push({i:to,a}); }
  return K.map(q=>q.a); }
function* wallsGen(){ const _t0=performance.now();""")
r("    const live=new Uint8Array(n), runLen=new Uint16Array(n); let liveN=0;","    const live=new Uint8Array(n), runLen=new Uint16Array(n), meets=big?wallMeets(t,r):null; let liveN=0;")
r("""live[i]=(edge(t,a)||edge(t,a-da*0.5)||edge(t,a+da*0.5))&&groundAt(t.x+Math.cos(a)*r,t.z+Math.sin(a)*r)>=0.3?1:0; liveN+=live[i]; }""","""live[i]=(edge(t,a)||edge(t,a-da*0.5)||edge(t,a+da*0.5))&&groundAt(t.x+Math.cos(a)*r,t.z+Math.sin(a)*r)>=0.3?1:0; }
    if(big) for(const X of meets) wallUpTo(t,r,n,live,X); for(let i=0;i<n;i++) liveN+=live[i];""")
r("let OF=null; if(big) OF=yield* wallOffGen(t,r,n,live,runLen); const off=OF&&OF.off;","let OF=null; if(big) OF=yield* wallOffGen(t,r,n,live,runLen); const off=OF&&OF.off;\n    if(big){ yield; const K=wallGates(t,r,n,live,runLen,OF,gateA); gateA.length=0; gateA.push(...K); }")
r("if(!edge(t,ga)||runLen[((Math.round(ga/6.283*n)%n)+n)%n]<(big?7:3)) continue;","if(!big&&!edge(t,ga)||runLen[((Math.round(ga/6.283*n)%n)+n)%n]<(big?7:3)) continue;")
r("if(big) yield* tallFinish(ring,n,t,pillars,add);","if(big) yield* tallFinish(ring,n,t,pillars,add,meets);")
# (a free end near a meeting point is drawn, and stops you, up to that point; the first of the two walls sets the pillar, the second only raises it.
# So too where two walls end side by side, at a third holding or a road: one pillar, as broad as both need. One stretch alone between two openings
# is a pier: a pillar in its middle)
cut("function* tallFinish(ring,n,t,posts,add){","// does something of width r standing at (x,z)","""function* tallFinish(ring,n,t,posts,add,meets){
  for(const [i,w] of ring){ if((i&31)===31) yield; let e0=-w.hx, e1=w.hx, m0=0, m1=0; const free=[w.cutAt!==-1,w.cutAt!==1], c=Math.cos(w.rot), s=Math.sin(w.rot);
    for(const j of [(i+n-1)%n,(i+1)%n]){ const q=ring.get(j); if(!q||q===w) continue; const M=tallMeet(w,q); if(!M||w.cutAt===M[0]||q.cutAt===-M[0]) continue; if(M[0]>0){ e1=M[1]; m1=M[2]; free[1]=false; } else { e0=M[1]; m0=M[2]; free[0]=false; } }
    const post=(x,z)=>{ const p={x,z,rot:w.rot,hx:PILLAR,hz:PILLAR,br:3.2,fac:t.fac,top:w.hi}; posts.push(p); add(p); };
    // end e taken to X, where pillar q stands or one is set
    const to=(e,X,q)=>{ const u=(X.x-w.x)*c-(X.z-w.z)*s, v=(X.x-w.x)*s+(X.z-w.z)*c, far=e?w.hx:-w.hx, g=(u-far)/2; if(Math.abs(v)>1.7||(e?u<far-2.2:u>far+2.2)||Math.abs(u-far)>2.7) return; free[e]=false;
      if(q&&Math.abs(v)>0.3){ q.x-=s*v/2; q.z-=c*v/2; q.hx=q.hz=Math.max(q.hx,0.78+Math.abs(v)/2); } w.x+=c*g; w.z-=s*g; w.hx=Math.max(0.05,w.hx+(e?g:-g)); if(e){ e1=u-g; e0-=g; } else { e0=u-g; e1-=g; } if(q) q.top=Math.max(q.top,w.hi); else post(X.x,X.z); };
    const at=e=>{ const u=e?w.hx-0.45:0.45-w.hx; return [w.x+c*u,w.z-s*u]; };
    for(const e of [0,1]) if(free[e]){ const [x,z]=at(e), X=meets.find(X=>!X.road&&(X.inn>0?1:0)===e&&Math.hypot(X.x-x,X.z-z)<3.1); if(X) to(e,X,posts.find(p=>Math.hypot(p.x-X.x,p.z-X.z)<0.4)); }
    if(free[0]&&free[1]&&e1-e0<3){ const u=(e0+e1)/2; w.x+=c*u; w.z-=s*u; w.hx=PILLAR; e0=-0.03; e1=0.03; free[0]=free[1]=false; post(w.x,w.z); }
    for(const e of [0,1]) if(free[e]){ const [x,z]=at(e), q=posts.find(p=>Math.hypot(p.x-x,p.z-z)<2.1); if(q) to(e,q,q); if(free[e]) post(x,z); }
    const L=Math.max(0.02,(e1-e0)/2.5); w.dl=L; w.dx=(e0+e1)/2; w.k0=m0/L; w.k1=m1/L;
    // the breastwork stops you where it stands
    add({x:w.x-s*0.555,z:w.z-c*0.555,rot:w.rot,hx:w.hx,hz:0.2,lo:w.hi-0.3,hi:w.hi+0.85,br:w.hx+1}); } }
""")
r("yield* mk(pillarGeo(),postMat,pillars,p=>{ dummy.position.set(p.x,p.top-TALL_WALL,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(1,1,1);","yield* mk(pillarGeo(),postMat,pillars,p=>{ dummy.position.set(p.x,p.top-TALL_WALL,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(p.hx/PILLAR,1,p.hz/PILLAR);")
