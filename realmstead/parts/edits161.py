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
// where a wall that ends at such a point has moved in off a road: a bar against animals from the point to the wall's end (the other ring's bars, or its wall, come to the point)
function wallToMeet(t,r,n,ring,X,add){ const k=X.a/6.283*n, e=0.55/r*n/6.283, i=((X.inn>0?Math.floor(k+e):Math.ceil(k-e))%n+n)%n, w=ring.get(i); if(!w) return; const c=Math.cos(w.rot), s=Math.sin(w.rot), E=[-1,1].map(q=>[w.x+c*q*w.hx,w.z-s*q*w.hx]).sort((a,b)=>Math.hypot(a[0]-X.x,a[1]-X.z)-Math.hypot(b[0]-X.x,b[1]-X.z))[0], dx=X.x-E[0], dz=X.z-E[1], d=Math.hypot(dx,dz); if(d<0.9) return;
  add({x:E[0]+dx/2,z:E[1]+dz/2,rot:Math.atan2(-dz,dx),hx:d/2+0.3,hz:0.5,animal:true,br:d/2+1.5}); }
// the fires' rings in the order they are laid: the walled ones first, so that a small fire's border stones and the two posts of its gate can keep out of
// their walls and gateways (byTall)
function wallOrder(){ const L=claimCircles().filter(c=>c.t); return L.filter(c=>c.t.tier>=3).concat(L.filter(c=>c.t.tier<3)); }
function byTall(x,z,r){ if(inTall(x,z,r)) return true; const i=Math.floor(x/WG)+5000, j=Math.floor(z/WG)+5000; for(let a=-1;a<2;a++) for(let b=-1;b<2;b++) for(const w of wallGrid.get((i+a)*10007+j+b)||[]) if(w.top!==undefined&&Math.hypot(w.x-x,w.z-z)<w.hx*1.25+r) return true; return false; }
function* wallsGen(){ const _t0=performance.now();""")
r("  for(const t of claimCircles()){\n    const big=","  for(const t of wallOrder()){\n    const big=")
r("else if(i%4===0&&slopeAt(x,z)<0.9) stones.push(","else if(i%4===0&&slopeAt(x,z)<0.9&&!byTall(x,z,0.45)) stones.push(")
r("      if(onRoad(x,z,2.5)) continue;\n      gates.push({x,z,a:ga,","      if(onRoad(x,z,2.5)) continue;\n      if(!big&&[-1,0,1].some(s=>byTall(t.x+Math.cos(ga+s*gapHalf*1.05)*rg,t.z+Math.sin(ga+s*gapHalf*1.05)*rg,s?0.65:1.9))) continue;\n      gates.push({x,z,a:ga,")
r("    const live=new Uint8Array(n), runLen=new Uint16Array(n); let liveN=0;","    const live=new Uint8Array(n), runLen=new Uint16Array(n), meets=big?wallMeets(t,r):null; let liveN=0;")
r("""live[i]=(edge(t,a)||edge(t,a-da*0.5)||edge(t,a+da*0.5))&&groundAt(t.x+Math.cos(a)*r,t.z+Math.sin(a)*r)>=0.3?1:0; liveN+=live[i]; }""","""live[i]=(edge(t,a)||edge(t,a-da*0.5)||edge(t,a+da*0.5))&&groundAt(t.x+Math.cos(a)*r,t.z+Math.sin(a)*r)>=0.3?1:0; }
    if(big) for(const X of meets) wallUpTo(t,r,n,live,X); for(let i=0;i<n;i++) liveN+=live[i];""")
r("let OF=null; if(big) OF=yield* wallOffGen(t,r,n,live,runLen); const off=OF&&OF.off;","let OF=null; if(big) OF=yield* wallOffGen(t,r,n,live,runLen); const off=OF&&OF.off;\n    if(big){ yield; const K=wallGates(t,r,n,live,runLen,OF,gateA); gateA.length=0; gateA.push(...K); }")
r("if(!edge(t,ga)||runLen[((Math.round(ga/6.283*n)%n)+n)%n]<(big?7:3)) continue;","if(!big&&!edge(t,ga)||runLen[((Math.round(ga/6.283*n)%n)+n)%n]<(big?7:3)) continue;")
r("if(big) yield* tallFinish(ring,n,t,pillars,add);","if(big){ yield* tallFinish(ring,n,t,pillars,add,meets); for(const X of meets) wallToMeet(t,r,n,ring,X,add); }")
# (a free end near a meeting point is drawn, and stops you, up to that point; the first of the two walls sets the pillar, the second only raises it.
# So too where two walls end side by side, at a third holding or a road: one pillar, as broad as both need. One stretch alone between two openings
# is a pier: a pillar in its middle)
cut("function* tallFinish(ring,n,t,posts,add){","// does something of width r standing at (x,z)","""function* tallFinish(ring,n,t,posts,add,meets){
  for(const [i,w] of ring){ if((i&31)===31) yield; let e0=-w.hx, e1=w.hx, m0=0, m1=0; const free=[w.cutAt!==-1,w.cutAt!==1], c=Math.cos(w.rot), s=Math.sin(w.rot);
    for(const j of [(i+n-1)%n,(i+1)%n]){ const q=ring.get(j); if(!q||q===w) continue; const M=tallMeet(w,q); if(!M||w.cutAt===M[0]||q.cutAt===-M[0]) continue; if(M[0]>0){ e1=M[1]; m1=M[2]; free[1]=false; } else { e0=M[1]; m0=M[2]; free[0]=false; } }
    // a pillar at a place; one that stands within two metres already (three walls all but at one point) grows into a pier over both places
    const beside=(x,z)=>posts.find(p=>Math.hypot(p.x-x,p.z-z)<2.1), pier=(q,x,z)=>{ const D=Math.hypot(x-q.x,z-q.z); q.x+=(x-q.x)/2; q.z+=(z-q.z)/2; q.hx=q.hz=Math.max(q.hx,PILLAR+D/2); q.top=Math.max(q.top,w.hi); };
    const post=(x,z)=>{ const q=beside(x,z); if(q){ pier(q,x,z); return; } const p={x,z,rot:w.rot,hx:PILLAR,hz:PILLAR,br:3.2,fac:t.fac,top:w.hi}; posts.push(p); add(p); };
    // end e taken to X, where pillar q stands or one is set
    const to=(e,X,q)=>{ const u=(X.x-w.x)*c-(X.z-w.z)*s, v=(X.x-w.x)*s+(X.z-w.z)*c, far=e?w.hx:-w.hx, g=(u-far)/2; if(Math.abs(v)>1.7||(e?u<far-2.2:u>far+2.2)||Math.abs(u-far)>2.7) return; free[e]=false;
      if(q&&Math.abs(v)>0.3){ q.x-=s*v/2; q.z-=c*v/2; q.hx=q.hz=Math.max(q.hx,0.78+Math.abs(v)/2); } w.x+=c*g; w.z-=s*g; w.hx=Math.max(0.05,w.hx+(e?g:-g)); if(e){ e1=u-g; e0-=g; } else { e0=u-g; e1-=g; } if(q) q.top=Math.max(q.top,w.hi); else post(X.x,X.z); };
    const at=e=>{ const u=e?w.hx-0.45:0.45-w.hx; return [w.x+c*u,w.z-s*u]; };
    for(const e of [0,1]) if(free[e]){ const [x,z]=at(e), X=meets.find(X=>!X.road&&(X.inn>0?1:0)===e&&Math.hypot(X.x-x,X.z-z)<3.1); if(X){ const q=beside(X.x,X.z); if(q&&Math.hypot(q.x-X.x,q.z-X.z)>1.2) pier(q,X.x,X.z); to(e,q||X,q); } }
    if(free[0]&&free[1]&&e1-e0<3){ const u=(e0+e1)/2; w.x+=c*u; w.z-=s*u; w.hx=PILLAR; e0=-0.03; e1=0.03; free[0]=free[1]=false; post(w.x,w.z); }
    for(const e of [0,1]) if(free[e]){ const [x,z]=at(e), q=beside(x,z); if(q) to(e,q,q); if(free[e]) post(x,z); }
    const L=Math.max(0.02,(e1-e0)/2.5); w.dl=L; w.dx=(e0+e1)/2; w.k0=m0/L; w.k1=m1/L;
    // the breastwork stops you where it stands
    add({x:w.x-s*0.555,z:w.z-c*0.555,rot:w.rot,hx:w.hx,hz:0.2,lo:w.hi-0.3,hi:w.hi+0.85,br:w.hx+1}); } }
""")
r("yield* mk(pillarGeo(),postMat,pillars,p=>{ dummy.position.set(p.x,p.top-TALL_WALL,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(1,1,1);","yield* mk(pillarGeo(),postMat,pillars,p=>{ dummy.position.set(p.x,p.top-TALL_WALL,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(p.hx/PILLAR,1,p.hz/PILLAR);")

# ---- 2: three surfaces: a wall of field stones wherever it stands (1.4), one stone without a joint, worn by weather (1.47), and woven cloth (3.7) ----
r("  if(vSurf<1.5){ if(clayIndoor>0.5){ L=8.0;","  if(vSurf>1.35&&vSurf<1.5){ if(vSurf<1.44){ L=9.0; sc=0.95; keep=0.35; bump=1.2; } else { L=10.0; sc=1.3; keep=0.12; bump=0.8; } sRough=0.9; }\n  else if(vSurf<1.5){ if(clayIndoor>0.5){ L=8.0;")
r("  else if(vSurf<4.5){\n    // (edits145) a stack of brick","  else if(vSurf<3.9){ L=16.0; sc=2.2; keep=0.0; bump=0.5; sRough=0.95; sTrans=0.3; }\n  else if(vSurf<4.5){\n    // (edits145) a stack of brick")
r("  else c=tinted(a,L,col*col,keep)*(0.8+0.4*mac);\n","""  else if(vSurf>3.5&&vSurf<3.9){ // (cloth: its threads, and where sun and rain have been at it)
    c=mix(col*col,tinted(a,16.0,col*col,0.0),0.55)*(0.9+0.2*mac)*(0.95+0.1*vnz(uv*vec2(5.0,0.8)+3.0)); }
  else if(vSurf>1.44&&vSurf<1.5){ // (one stone: darker where the wet runs, and lichen on it in rounds)
    // (by the place itself, not by the side a face looks to: a carved thing has no sides) and what rain never washes is dark
    vec3 wq=vClayP; c=mix(col*col,tinted(a,10.0,col*col,keep),0.45)*(0.86+0.14*mac+0.12*vnz(wq.xz*3.1+wq.y*1.7+2.0))*(1.0-0.1*smoothstep(0.45,0.9,vnz(vec2((wq.x+wq.z*0.7)*8.0,wq.y*0.6+5.0))))*mix(0.74,1.0,smoothstep(-0.8,0.2,g.y));
    float li=smoothstep(0.64,0.74,vnz(wq.xz*6.0+vec2(wq.y*3.7,-wq.y*2.9)+70.0)*0.7+vnz(wq.xz*17.0+wq.y*11.0)*0.3); c=mix(c,vec3(0.24,0.23,0.16),li*0.3*(1.0-smoothstep(0.02,0.08,px))); }
  else c=tinted(a,L,col*col,keep)*(0.8+0.4*mac);
""")

# ---- 3: the things themselves (yard.js) ----
r("function outskirtParts(o,B,put,fc){\n",rd('yard.js')+"function outskirtParts(o,B,put,fc){\n  if(yardParts(o,B,put,fc)) return;\n")

# ---- 4: the mill's sails turn; statues are cut again once the people's and animals' art is there; a yew is a tree of the forest's, dark and broad ----
r("function cityDetailTick(dt){\n","function cityDetailTick(dt){\n  millsTick(dt); statuesTick(dt);\n")
r("function townTrees(c){\n","const YEW_C=new THREE.Color(0.42,0.56,0.5);\nfunction townTrees(c){\n")
r("  const add=(x,z,w,ys,fr)=>{ const i=Math.round(x*5)","  const add=(x,z,w,ys,fr,yew)=>{ const i=Math.round(x*5)")
r("lj:hash2(i,j,89)-0.5}, g=GEO[meshKey(o)]; if(!g.boundingBox) g.computeBoundingBox();\n","lj:hash2(i,j,89)-0.5}, g=GEO[meshKey(o)]; if(yew) o.yew=1; if(!g.boundingBox) g.computeBoundingBox();\n")
r("  for(const o of b) if(o.t==='tree') add(o.x,o.z,1.15*(o.s||1),1.05,true);\n","  for(const o of b) if(o.t==='tree') add(o.x,o.z,1.15*(o.s||1),1.05,true); else if(o.t==='yew') add(o.x,o.z,2.0,0.92,true,true);\n")
r("else tmpC.copy(CROWN_C[o.t]); C[i*3]=tmpC.r; C[i*3+1]=tmpC.g; C[i*3+2]=tmpC.b; K.push([meshKey(o),trunkKey(o)]); });\n  T={a:c.decor","else tmpC.copy(CROWN_C[o.t]); if(o.yew) tmpC.multiply(YEW_C); C[i*3]=tmpC.r; C[i*3+1]=tmpC.g; C[i*3+2]=tmpC.b; K.push([meshKey(o),trunkKey(o)]); });\n  T={at:new Map(L.flatMap((o,i)=>o.key?[]:[[o.x+','+o.z,i]])),a:c.decor")

# ---- 5: fruit hangs from the leaves of its own tree, whatever size the walls keep it (it was set round a crown of one size and hung in the air) ----
cut("    case 'tree': { const s=o.s||1, fr=","    case 'fence': {","    case 'tree': fruitOn(o,put,['#b8392b','#e0b13a','#7a3a6a'][o.f||0]); break;\n")

# ---- 6: the low things have squares of their own (60 m, seen to 130 m), and those near you cast shadows: they stood on the grass as if pasted there ----
r("if(OUTSK_LOW.has(o.t)) for(let q=n1;q<P.length;q++) P[q].det=2;","if(OUTSK_LOW.has(o.t)) for(let q=n1;q<P.length;q++) P[q].det=3;")
r("const OUTSK_LOW=new Set(['fence',","const OUTSK_LOW=new Set(['woodpile','fence',")
r("    if(p.det===2) key='m'+p.t; else if(","    if(p.det===3&&!p.g.userData.near){ const ti=Math.floor(p.t/1000), tj=p.t-ti*1000; key='y'+((ti-((ti-50)&1))*1000+tj-((tj-50)&1)); } else if(p.det===2) key='m'+p.t; else if(")
r("    if(key[0]==='s'||key[0]==='m'){ m.castShadow=false; const t=+key.slice(1),","    if(key[0]==='s'||key[0]==='m'||key[0]==='y'){ const yd=key[0]==='y', hf=yd?1:0.5; m.userData.sh=yd; m.castShadow=false; const t=+key.slice(1),")
r("m.userData.dr=key[0]==='m'?115:58; m.userData.cx=c.x+(ti-50+0.5)*TS; m.userData.cz=c.z+(tj-50+0.5)*TS;","m.userData.dr=yd?130:key[0]==='m'?115:58; m.userData.cx=c.x+(ti-50+hf)*TS; m.userData.cz=c.z+(tj-50+hf)*TS;")
r("d=far?1e9:Math.hypot(m.userData.cx-cx,m.userData.cz-cz);\n","d=far?1e9:Math.hypot(m.userData.cx-cx,m.userData.cz-cz); if(m.userData.sh){ const on=d<95; if(m.castShadow!==on) m.castShadow=on; }\n")
