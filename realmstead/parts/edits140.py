# edits140: a realm's tall wall where a road runs along its ring. A town's roads keep clear of every town by its size and
# 14 m, and a town seat's tall wall stands at its size and 14.9 m (the claim is its size and 16, the ring 1.1 m in): a road
# that goes round a town runs right along the wall's line, and every stretch it touched was left open as a 'road gate'
# (seed 4242: your tier-3 town lost 106 of its 260 stretches, 37 road gates from -86 to +83 degrees; across five worlds
# 29 of 35 tall walls had such gaps, 17% of all tall wall, one 47%). Now, when the wall is laid, a stretch that should be
# wall but lies on a road is moved in off it, by the least whole metre that clears the road (wallSpot: off the road, dry,
# the realm's own land, clear of a town's works, a building, a stair or ramp, and any wall already standing), at most 10 m
# (a town seat's never within 2.5 m of the town's works: a square-built town's by the side of its square it faces there;
# a small fire's at most 30% of its ring); its neighbours bend in to
# meet it, no more than 0.8 m a stretch, round the ring, each piece of the bend one straight run from the point between
# it and the stretch before to the point between it and the next. Where no move in clears the road (it runs just inside
# the line, and the town's works are near), the stretch is moved out instead, by the least half metre, up to 2.5 m (onto
# the realm's own land or land no realm holds); a bend in never runs on through a stretch moved out, nor out through one
# moved in. A stretch on a road that no move clears is where the road crosses the ring: its gate, as before (and its bar
# against animals along the ring, and now a bar from the ring to the end of a moved stretch beside it, across the band the
# move left); and where the road passes between two neighbouring stretches (one moved in past it, the next out), the one
# whose place on the ring is on the road (else the one moved in) is left open as such a crossing (a realm's gate is passed
# straight across the ring: armies and walkers take it by its angle). A planned gate in a bend
# stands in the bent line; no stair is put where the wall bends. A ring with no road along it is laid exactly as before.
# Walls are not saved (worked out again on load from the roads and claims), so every world gets this, old ones too.

r("""function wallEdge(t,a){ return ownerAt(t.x+Math.cos(a)*(t.r-1.6),t.z+Math.sin(a)*(t.r-1.6))===t.fac&&ownerAt(t.x+Math.cos(a)*(t.r+1.6),t.z+Math.sin(a)*(t.r+1.6))!==t.fac; }""",
"""function wallEdge(t,a){ return ownerAt(t.x+Math.cos(a)*(t.r-1.6),t.z+Math.sin(a)*(t.r-1.6))===t.fac&&ownerAt(t.x+Math.cos(a)*(t.r+1.6),t.z+Math.sin(a)*(t.r+1.6))!==t.fac; }
// (edits140) a realm's tall wall where a road runs along its ring: the stretches on the road moved in off it, their
// neighbours bent in to meet them (WALL_BEND m a stretch at most); a stretch no move clears is the road's crossing, its gate
// may a stretch of tall wall stand here? off the road, dry, clear of a town's works, of the buildings near (footprint and
// 1.6 m), of a stair or ramp, and of any wall already standing; on the realm's own land (or, a stretch moved out, on land
// no realm holds)
const WALL_BEND=0.8, WALL_OUT=2.5;
function wallSpot(t,x,z,near,out){
  if(onRoad(x,z,2.5)||groundAt(x,z)<0.3||colsHit(x,z,1.6)) return false;
  const o=ownerAt(x,z); if(o!==t.fac&&!(out&&o===null)) return false;
  for(const s of near) if(Math.hypot(s.x-x,s.z-z)<footR(s.type)+1.6) return false;
  const i0=Math.floor(x/WG), j0=Math.floor(z/WG), R=rampGrid.get((i0+5000)*10007+(j0+5000));
  if(R) for(const q of R){ const dx=x-q.x, dz=z-q.z, c=Math.cos(q.rot), s=Math.sin(q.rot); if(Math.abs(dx*c-dz*s)<q.hx+1.5&&Math.abs(dx*s+dz*c)<q.hz+1.5) return false; }
  for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const W=wallGrid.get((i0+a+5000)*10007+(j0+b+5000)); if(W) for(const w of W) if(!w.animal&&colHit(w,x,z,1.2)) return false; }
  return true;
}
// how far in a tall ring's wall may move at angle a: 10 m at most; on a town seat's ring never within 2.5 m of the town's
// works (a square-built town's, its square by the side it faces there, and its corner towers); on a small fire's, 30% of it
function wallRoom(t,r,a){ const c=t.t&&t.t.city; if(!c) return Math.min(10,r*0.3);
  let reach=townReach(c); if(c.grid) reach=Math.min(reach,(c.K.wallH?c.gS+3.4:c.gS)/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)))+2.6);
  return Math.min(10,r-(reach+2.5)); }
// each stretch of a tall ring: kind 0 not to be wall (off the realm's edge, a short run, water), 1 wall, 2 on a road no move
// clears (a crossing: the road's gate); off: how far in (out, below 0) the wall line runs there. A stretch on a road is moved
// in by the least whole metre that clears it, or, failing that, out by the least half metre (WALL_OUT at most); its
// neighbours bend to meet it. null: no stretch is moved (none on a road, or every one a crossing): laid as before
function* wallOffGen(t,r,n,live,runLen){
  const kind=new Uint8Array(n), need=new Float32Array(n); let on=0, work=0;
  for(let i=0;i<n;i++){ if((work+=2)>=32){ work=0; yield; } if(!live[i]||runLen[i]<7) continue;
    const a=i/n*6.283, x=t.x+Math.cos(a)*r, z=t.z+Math.sin(a)*r; if(groundAt(x,z)<0.3) continue;
    if(onRoad(x,z,2.5)){ kind[i]=2; on++; } else kind[i]=1; }
  if(!on) return null;
  const near=[]; for(const s of structs) if(s.type!=="vent"&&Math.abs(s.x-t.x)<r+20&&Math.abs(s.z-t.z)<r+20) near.push(s);
  let moved=0;
  for(let i=0;i<n;i++){ if(kind[i]!==2) continue; const a=i/n*6.283, ca=Math.cos(a), sa=Math.sin(a), dMax=wallRoom(t,r,a); let d=0;
    for(let k=1;k<=dMax&&!d;k++){ if((work+=4)>=32){ work=0; yield; } if(wallSpot(t,t.x+ca*(r-k),t.z+sa*(r-k),near,false)) d=k; }
    for(let k=0.5;k<=WALL_OUT&&!d;k+=0.5){ if((work+=4)>=32){ work=0; yield; } if(wallSpot(t,t.x+ca*(r+k),t.z+sa*(r+k),near,true)) d=-k; }
    if(d){ need[i]=d; kind[i]=1; moved++; } }
  if(!moved) return null;
  // the bend: each stretch in (or out) by its own move, or by a neighbour's less WALL_BEND for each stretch between,
  // whichever is more; it runs only through the wall's own stretches (a crossing, or the edge's end, stops it), both ways
  // round twice so the ring closes; in and out are bent apart, a bend in never runs on through a stretch moved out (nor
  // out through one moved in: the road lies between them), and a stretch that needs no move goes the way bent most
  const bi=new Float32Array(n), bo=new Float32Array(n);
  for(let i=0;i<n;i++){ if(need[i]>0) bi[i]=need[i]; else if(need[i]<0) bo[i]=-need[i]; }
  for(let p=0;p<2;p++){ yield;
    for(let i=1;i<=n;i++){ const a=i%n, b=i-1; if(kind[a]===1&&kind[b]===1){ if(need[a]>=0&&bi[b]-WALL_BEND>bi[a]) bi[a]=bi[b]-WALL_BEND; if(need[a]<=0&&bo[b]-WALL_BEND>bo[a]) bo[a]=bo[b]-WALL_BEND; } }
    for(let i=n-1;i>=0;i--){ const a=i, b=(i+1)%n; if(kind[a]===1&&kind[b]===1){ if(need[a]>=0&&bi[b]-WALL_BEND>bi[a]) bi[a]=bi[b]-WALL_BEND; if(need[a]<=0&&bo[b]-WALL_BEND>bo[a]) bo[a]=bo[b]-WALL_BEND; } } }
  const off=new Float32Array(n);
  for(let i=0;i<n;i++) if(kind[i]===1) off[i]=need[i]>0?bi[i]:need[i]<0?-bo[i]:bi[i]>=bo[i]?bi[i]:-bo[i];
  // a stretch the bend takes further than its own move is tried there; where that spot is taken, half a metre less at a
  // time, down to its own move (a spot known free) or its own place on the ring (off the road)
  for(let i=0;i<n;i++){ if(kind[i]!==1||Math.abs(off[i])<=Math.abs(need[i])) continue;
    const a=i/n*6.283, ca=Math.cos(a), sa=Math.sin(a), sg=off[i]>0?1:-1, lo=Math.abs(need[i]);
    let d=Math.abs(off[i]), ok=false; for(;d>lo+1e-6;d-=0.5){ if((work+=4)>=32){ work=0; yield; } if(wallSpot(t,t.x+ca*(r-sg*d),t.z+sa*(r-sg*d),near,sg<0)){ ok=true; break; } }
    off[i]=sg*(ok?d:lo); }
  // where the road passes between two neighbouring stretches (the one moved in past it, the next moved out), the wall line
  // would step across the road: of the two, the one whose place on the ring is on the road (else the one moved in) is left
  // open, a crossing, the road's gate (a gate is passed straight across the ring, by its angle)
  for(let i=0;i<n;i++){ const j=(i+1)%n; if(kind[i]!==1||kind[j]!==1||Math.abs(off[i]-off[j])<0.25) continue;
    const av=(i+0.5)/n*6.283, ca=Math.cos(av), sa=Math.sin(av), lo=Math.min(off[i],off[j]), hi=Math.max(off[i],off[j]); let rd=false;
    for(let d=lo;d<=hi+1e-6&&!rd;d+=0.5){ if(++work>=32){ work=0; yield; } if(onRoad(t.x+ca*(r-d),t.z+sa*(r-d),0)) rd=true; }
    if(!rd) continue;
    const onR=k=>{ const a=k/n*6.283; return onRoad(t.x+Math.cos(a)*r,t.z+Math.sin(a)*r,0); }, c=onR(i)?i:onR(j)?j:need[j]>0&&!(need[i]>0)?j:i;
    kind[c]=2; off[c]=0; }
  return {kind,off,need};
}
// do stretches i and j (neighbours) make one line? both wall
function wallJoin(O,i,j){ return O.kind[j]===1; }
// a crossing beside a stretch moved in (or out): a bar against animals from the ring to that stretch's end, across the
// band the move left between them (the crossing's own bar lies along the ring)
function wallBars(t,r,n,i,O){ for(const s of [-1,1]){ const k=(i+s+n)%n, o=O.off[k]; if(O.kind[k]!==1||Math.abs(o)<0.3) continue;
  const aj=(i+s*0.5)/n*6.283, hx=Math.abs(o)/2+0.3; wallAdd({x:t.x+Math.cos(aj)*(r-o/2),z:t.z+Math.sin(aj)*(r-o/2),rot:-aj,hx,hz:0.5,animal:true,br:hx+1.2}); } }
// the point between stretch i and its neighbour j on the wall line: the ring less the two stretches' moves (or i's own,
// where they don't make one line)
function wallVert(t,r,n,O,i,j){ const av=i/n*6.283+(j===(i+1)%n?0.5:-0.5)*6.283/n, rho=r-(wallJoin(O,i,j)?(O.off[i]+O.off[j])/2:O.off[i]);
  return [t.x+Math.cos(av)*rho,t.z+Math.sin(av)*rho]; }
// a stretch of tall wall where the line bends: one straight piece from the point before it to the point after it, reaching
// past each by 0.15 m and, where the wall turns at that point, by as much more as closes the turn's outer corner
function wallBent(t,r,n,i,O){
  const ip=(i+n-1)%n, inx=(i+1)%n, hz=0.75;
  const A=wallVert(t,r,n,O,i,ip), B=wallVert(t,r,n,O,i,inx);
  let ux=B[0]-A[0], uz=B[1]-A[1]; const L=Math.hypot(ux,uz)||1; ux/=L; uz/=L;
  const reach=(j,P,Q,sg)=>{ if(!wallJoin(O,i,j)) return 0.15; const vx=sg*(Q[0]-P[0]), vz=sg*(Q[1]-P[1]), l=Math.hypot(vx,vz)||1, c=clamp((vx*ux+vz*uz)/l,-1,1); return 0.15+hz*Math.tan(Math.min(Math.acos(c),1.2)/2); };
  const eA=reach(ip,A,wallVert(t,r,n,O,ip,(ip+n-1)%n),-1), eB=reach(inx,B,wallVert(t,r,n,O,inx,(inx+1)%n),1);
  const cx=(A[0]+B[0])/2+ux*(eB-eA)/2, cz=(A[1]+B[1])/2+uz*(eB-eA)/2, hx=(L+eA+eB)/2, y=groundAt(cx,cz);
  return {x:cx,z:cz,y,rot:Math.atan2(-uz,ux),fac:t.fac,v:0.88+hash2(Math.round(cx*3),Math.round(cz*3),62)*0.2,hx,sx:2*hx/2.5,hz,hi:y+TALL_WALL,walk:true,wall:true};
}
// no stair where the wall bends: the stretch, the one before and the eight after (a stair runs up to 15 m along the inside)
function wallFlat(off,n,i){ for(let k=-1;k<=8;k++) if(off[(i+k+n)%n]) return false; return true; }""")

# the moves, worked out once the ring's edge is known
r("""    else if(liveN){ let s=0; while(live[s]) s++; for(let k=0;k<n;){ if(!live[(s+k)%n]){ k++; continue; } let L=0; while(L<n&&live[(s+k+L)%n]) L++; for(let q=0;q<L;q++) runLen[(s+k+q)%n]=L; k+=L; } }
    for(let i=0;i<n;i++){""",
"""    else if(liveN){ let s=0; while(live[s]) s++; for(let k=0;k<n;){ if(!live[(s+k)%n]){ k++; continue; } let L=0; while(L<n&&live[(s+k+L)%n]) L++; for(let q=0;q<L;q++) runLen[(s+k+q)%n]=L; k+=L; } }
    // (edits140) a road along a tall ring: the stretches on it moved in off it, with the bend; a crossing is the road's gate
    let OF=null; if(big) OF=yield* wallOffGen(t,r,n,live,runLen); const off=OF&&OF.off;
    for(let i=0;i<n;i++){""")

# a road gate only where a road crosses; a stretch moved in, or bent to meet one, as a bent piece
r("""      if(onRoad(x,z,2.5)){ if(!gates.some(g=>Math.hypot(g.x-x,g.z-z)<6)) gates.push({x,z,a,fac:t.fac,tower:t.t,road:true}); add({x,z,rot:-a-Math.PI/2,hx:segLen/2,hz:0.5,animal:true,br:4}); run=0; continue; }
      const w={x,z,y:h,""",
"""      if(OF?OF.kind[i]===2:onRoad(x,z,2.5)){ if(!gates.some(g=>Math.hypot(g.x-x,g.z-z)<6)) gates.push({x,z,a,fac:t.fac,tower:t.t,road:true}); add({x,z,rot:-a-Math.PI/2,hx:segLen/2,hz:0.5,animal:true,br:4}); if(OF) wallBars(t,r,n,i,OF); run=0; continue; }
      const w=OF&&(off[i]||off[(i+n-1)%n]||off[(i+1)%n])?wallBent(t,r,n,i,OF):{x,z,y:h,""")

r("""      (big?tall:segs).push(w); add(w); if(big) ring.set(i,w);
      // stairs up on the inside of a tall wall, every so often
      if(big&&++run%9===4){""", """      (big?tall:segs).push(w); add(w); if(big) ring.set(i,w);
      // stairs up on the inside of a tall wall, every so often
      if(big&&++run%9===4&&(!OF||wallFlat(off,n,i))){""")


# a planned gate in a bend stands in the bent line
r("""      const x=t.x+Math.cos(ga)*r, z=t.z+Math.sin(ga)*r; if(groundAt(x,z)<0.3) continue;
      if(onRoad(x,z,2.5)) continue;
      gates.push({x,z,a:ga,fac:t.fac,tower:t.t});
      if(big) add({x,z,rot:-ga-Math.PI/2,hx:gapHalf*r,hz:0.5,animal:true,br:4});
      for(const s of [-1,1]){
        const pa=ga+s*gapHalf*1.05, px=t.x+Math.cos(pa)*r, pz=t.z+Math.sin(pa)*r;""",
"""      const gi=((Math.round(ga/6.283*n)%n)+n)%n, rg=OF?r-off[gi]:r;   // (edits140) in the wall line, where it bends in
      if(OF&&OF.kind[gi]===2) continue;
      const x=t.x+Math.cos(ga)*rg, z=t.z+Math.sin(ga)*rg; if(groundAt(x,z)<0.3) continue;
      if(onRoad(x,z,2.5)) continue;
      gates.push({x,z,a:ga,fac:t.fac,tower:t.t});
      if(big) add({x,z,rot:-ga-Math.PI/2,hx:gapHalf*rg,hz:0.5,animal:true,br:4});
      for(const s of [-1,1]){
        const pa=ga+s*gapHalf*1.05, px=t.x+Math.cos(pa)*rg, pz=t.z+Math.sin(pa)*rg;""")
