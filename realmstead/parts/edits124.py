# edits124: the siege ladder, a real ladder that works. The owner, 20 December: "Also, the siege ladder looks fucking
# terrible and it doesn't even work. I need you to fix that."
# Before: a fixed 7.5 m box-built ladder (whatever the wall's height: 4.6 to 12 m), set 1.8 m out from the wall, and a
# rule that let its side through that stretch's wall body, which the breastwork and the inner rail still stopped: nobody
# ever got over. Now the ladder is worked out from the stretch of wall it is set against (s.seg) and nothing else, so
# every page and every load sets it the same: two poles standing on the ground, leaning on the sill of the embrasure in
# the middle of that stretch (one out for about three and a half up), rungs a foot apart, iron hooks over the sill, and
# on the inside a rope from a grapnel on the inner rail down to a stake. Its climber's way (LADS) is a run of slopes along
# the ladder's line, each 0.9 m wide: up the rungs, across the sill, down onto the walk, over the inner rail and down the
# rope. Standing on it lifts you as a stair does; on the rungs and the rope you go only up or down, at a climber's pace
# (2 m a second), facing the wall, in the climbing pose. Your soldiers stopped by that wall with you on its far side go
# round by the ladder (one on the rungs at a time near its foot) rather than at a gate that is shut on them. A friend's
# page is sent the stretch, so the ladder is the same there and their soldiers are drawn on it. The ghost you place it
# with is the ladder itself.

LADDER_JS = r'''// (edits124) the siege ladder. The owner, 20 December: "the siege ladder looks fucking terrible and it doesn't even
// work". Set against an enemy city's wall it stands on the ground and leans on the sill of the embrasure in the middle of
// that stretch, as long as that wall is high, and a rope from a grapnel on the inner rail comes down inside. It is worked
// out from the stretch of wall alone (s.seg), so every page and every load sets it the same. The climber's way over it is
// a run of slopes along the ladder's line (LADS), each 0.9 m wide; standing on one lifts you as a stair does
const LADS=[];
const LAD={lean:0.28,ut:0.95,ov:0.32,half:0.25,off:0.15,rope:0.25};
// u: out from the wall's middle line (its outer face at 0.9, the breastwork's sill 0.42 to 0.9 at the top + 1.1, the walk
// between, the inner rail at -0.82); v: along the wall from the middle of the stretch
function ladGeo(sg,gf){
  gf=gf||groundAt;
  const nx=Math.sin(sg.ry), nz=Math.cos(sg.ry), tx=Math.cos(sg.ry), tz=-Math.sin(sg.ry), W=[sg.x,sg.z], T=sg.top, HT=T+1.1;
  const at=(u,v)=>[W[0]+nx*u+tx*v,W[1]+nz*u+tz*v], g=(u,v)=>{ const p=at(u,v); return gf(p[0],p[1]); };
  // the poles' line, and the climber's (behind the rungs), at height h; the rope's line, and the climber's on it
  const uR=h=>LAD.ut+LAD.lean*(HT-h), uC=h=>uR(h)+LAD.off, uRo=h=>-0.95-LAD.rope*(T+0.93-h), uCi=h=>uRo(h)-LAD.off;
  // where a line comes down to the ground (each pole stands on the ground under it)
  const foot=(fu,v)=>{ let h=g(fu(HT-8),v); for(let i=0;i<4;i++) h=g(fu(h),v); return h; };
  const feet=[-LAD.half,LAD.half].map(v=>{ const h=foot(uR,v); return {v,h,u:uR(h)}; });
  const hL=foot(uC,0), hI=foot(uCi,0), hS=foot(h=>uRo(h+0.3),0)+0.3;
  const u0=uC(hL+0.15), ui=uCi(hI+0.15), uA=u0+0.5, uE=ui-0.5;
  // the climber's way, from outside in: onto the first rung, up to the sill, across it, down onto the walk, across, up onto
  // the inner rail, over it to the rope, down the rope, off it
  const P=[[uA,g(uA,0)],[u0,hL+0.15],[uC(HT),HT],[0.66,HT],[0.2,T],[-0.35,T],[-0.82,T+0.95],[uCi(T+0.6),T+0.6],[ui,hI+0.15],[uE,g(uE,0)]];
  const fIn=Math.atan2(-nx,-nz), fOut=Math.atan2(nx,nz);
  const L={W,n:[nx,nz],t:[tx,tz],T,HT,at,uR,feet,hS,uS:uRo(hS),segs:[],live:true,q:[],len:0,fac:null,c:null};
  for(let i=0;i<P.length-1;i++){ const [a,ha]=P[i], [b,hb]=P[i+1], run=Math.max(0.01,a-b), sl=Math.abs(hb-ha)/run, k=i===1||i===7;
    // (on the rungs and the rope 2 m a second up or down; elsewhere on it a careful step)
    L.segs.push({L,u0:a,h0:ha,u1:b,h1:hb,sl,k,fc:i===1?fIn:fOut,ln:k?Math.atan(i===1?LAD.lean:LAD.rope):0,hs:k?Math.min(1.6,2/sl):Math.min(1.4,2/Math.max(sl,0.01)),ax:-nx,az:-nz});
    L.len+=Math.hypot(run,hb-ha); }
  // where a soldier steps onto it from outside (A) and from inside (B); its foot (the struct's place)
  L.A=at(uA+0.6,0); L.B=at(uE-0.6,0); L.r2=(Math.max(uA,-uE)+1.5)**2; L.foot=at((feet[0].u+feet[1].u)/2,0);
  return L;
}
// a ladder leaning on nothing, in its own frame (the ghost while there is no wall to set it to; a ladder without its stretch)
let ladFreeL=null;
function ladFree(){ if(!ladFreeL){ ladFreeL=ladGeo({x:0,z:0,ry:Math.PI,top:6.4},()=>0); ladFreeL.free=true; } return ladFreeL; }
// its pieces, in the frame of a group at (o.x,o.y,o.z) turned by o.ry
function ladParts(g,L,o){
  const c=Math.cos(o.ry), s=Math.sin(o.ry), loc=(u,v,h)=>{ const p=L.at(u,v), dx=p[0]-o.x, dz=p[1]-o.z; return [dx*c-dz*s,h-o.y,dx*s+dz*c]; };
  const stick=(geo,mat,a,b,r)=>{ const n=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]), m=addMesh(g,geo,mat,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,n,r);
    m.quaternion.setFromUnitVectors(_gLy,_gLd.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()); return m; };
  const pole=matOf('#6e5136'), rung=matOf('#83633f'), iron=matOf('#3c3b3d'), hemp=matOf('#9a8459'), top=L.HT+LAD.ov;
  // two poles, a little into the ground at their feet, thicker there (G.pole is 0.07 to 0.09 thick)
  for(const f of L.feet) stick(G.pole,pole,loc(f.u+LAD.lean*0.06,f.v,f.h-0.06),loc(L.uR(top),f.v,top),0.62);
  // rungs a foot apart, through the poles
  for(let h=Math.max(L.feet[0].h,L.feet[1].h)+0.3;h<L.HT-0.04;h+=0.3) stick(CGEO.cyl8,rung,loc(L.uR(h),-0.29,h),loc(L.uR(h),0.29,h),0.024);
  // iron hooks from the poles' tops down onto the sill
  for(const f of L.feet) stick(CGEO.cyl8,iron,loc(L.uR(top),f.v,top),loc(0.72,f.v,L.HT+0.03),0.022);
  if(L.free) return;
  // inside: a grapnel over the inner rail, its rope down to a stake
  stick(CGEO.cyl8,iron,loc(-0.74,-0.14,L.T+0.98),loc(-0.74,0.14,L.T+0.98),0.02);
  stick(CGEO.cyl8,iron,loc(-0.74,0,L.T+0.98),loc(-0.96,0,L.T+0.92),0.02);
  stick(CGEO.cyl8,hemp,loc(-0.96,0,L.T+0.92),loc(L.uS,0,L.hS),0.017);
  stick(G.pole,pole,loc(L.uS+0.02,0,L.hS-0.42),loc(L.uS-0.05,0,L.hS+0.08),0.45);
}
// a ladder struct takes its stretch of wall (one ladder to a stretch) and lays its climber's way
function ladderOn(s){
  const c=Array.isArray(s.seg)&&CITIES[s.seg[0]], sg=c&&c.segs&&c.segs[s.seg[1]]; if(!sg) return;
  const L=ladGeo(sg); L.fac=s.fac||null; L.c=c; sg.ladder=s.fac||true;
  Object.defineProperty(s,'lad',{value:L,writable:true,configurable:true,enumerable:false});
  LADS.push(L);
}
// whoever stands on the climber's way stands on it, as on a stair, if at most a short step under it: e.onLad says on which
// part (its speed, whether it is climbed, which way a climber faces)
function ladderAt(e,ey){
  let best=-1e9, on=null;
  for(const L of LADS){
    const dx=e.x-L.W[0], dz=e.z-L.W[1]; if(dx*dx+dz*dz>L.r2) continue;
    const v=dx*L.t[0]+dz*L.t[1]; if(v>0.45||v<-0.45) continue;
    const u=dx*L.n[0]+dz*L.n[1];
    for(const S of L.segs){ if(u>S.u0||u<S.u1) continue;
      const h=S.h0+(S.h1-S.h0)*(S.u0-u)/(S.u0-S.u1);
      if(ey>=h-0.42&&h>best){ best=h; on=S; } }
  }
  if(e.rig) e.onLad=on;
  return best;
}
// you on it: on the rungs and the rope only up or down it (the way you face along it, at a climber's pace); elsewhere on it
// at a careful step
function ladSteer(e,mx,mz){
  const S=e.onLad;
  if(S.k){ const a=mx*S.ax+mz*S.az, k=a>0.25?1:a<-0.25?-1:0; e.vx=S.ax*k*S.hs; e.vz=S.az*k*S.hs; }
  else { const v=Math.hypot(e.vx,e.vz); if(v>S.hs){ e.vx*=S.hs/v; e.vz*=S.hs/v; } }
}
// which side of a ladder's wall a spot is on (1 outside)
const ladSide=(L,x,z)=>((x-L.W[0])*L.n[0]+(z-L.W[1])*L.n[1])>0?1:-1;
// a soldier stopped by a city's wall: a ladder of its own side on that wall takes it over to where it is going, unless a
// gate open to it is no further round
function ladChoose(m,c,gx,gz){
  let best=null, bs=1e9;
  for(const L of LADS){ if(L.c!==c||!L.live||!m.fac||L.fac!==m.fac) continue;
    const from=ladSide(L,m.x,m.z); if(ladSide(L,gx,gz)===from) continue;
    const E=from>0?L.A:L.B, X=from>0?L.B:L.A, dE=Math.hypot(E[0]-m.x,E[1]-m.z), sc=dE+Math.hypot(X[0]-gx,X[1]-gz)+L.len;
    if(dE<140&&sc<bs){ bs=sc; best={L,from}; } }
  if(!best) return;
  const g=cityGate(c,m,gx,gz); if(g&&(g.broken||!gateHostile(c,m))&&Math.hypot(g.x-m.x,g.z-m.z)+Math.hypot(g.x-gx,g.z-gz)<bs+10) return;
  m.ladR={L:best.L,from:best.from,st:0,t:time+120/DAY_SEC}; m.via=null; m.nav=null;
}
// where a soldier on its way over a ladder heads now: null once it is done with the ladder, false while it waits its turn
function ladStep(m,gx,gz){
  const R=m.ladR, L=R.L;
  if(!L.live||time>R.t){ m.ladR=null; return null; }
  if(R.st===0){
    if(ladSide(L,gx,gz)===R.from){ m.ladR=null; return null; }   // (where it is going is on this side after all)
    const E=R.from>0?L.A:L.B; if(Math.hypot(E[0]-m.x,E[1]-m.z)>0.7) return E;
    // one at a time onto it: wait while the one before is still near its foot
    for(const o of L.q) if(o!==m&&!o.dead&&o.ladR&&o.ladR.L===L&&o.ladR.st===1&&Math.hypot(o.x-m.x,o.z-m.z)+Math.abs((o.y||0)-(m.y||0))<1.7) return false;
    R.st=1; L.q=L.q.filter(o=>!o.dead&&o.ladR&&o.ladR.L===L); L.q.push(m);
  }
  const X=R.from>0?L.B:L.A; if(Math.hypot(X[0]-m.x,X[1]-m.z)<0.6){ m.ladR=null; return null; }
  return X;
}
// is there footing for a ladder at this stretch: away from gates and towers, not too high, dry open ground at its foot and
// where its rope comes down (looked at again after ten seconds)
function ladRoom(c,sg){
  if(sg._lr&&Math.abs(time-sg._lr.t)<10/DAY_SEC) return sg._lr.ok;
  let ok=!c.gates.some(q=>Math.hypot(q.x-sg.x,q.z-sg.z)<9)&&!c.wtowers.some(q=>Math.hypot(q.x-sg.x,q.z-sg.z)<(q.r||2)+1.6);
  if(ok){ const L=ladGeo(sg), S=L.segs;
    if(L.HT-Math.min(S[0].h1,S[8].h0)>22) ok=false;
    for(const u of [S[0].u0,S[0].u1,S[8].u0,S[8].u1]) for(const v of [-0.35,0,0.35]){ if(!ok) break; const p=L.at(u,v), h=groundAt(p[0],p[1]); if(h<-0.3||!navStep(p[0],p[1],h)) ok=false; }
  }
  sg._lr={t:time,ok}; return ok;
}
// the ghost you place it with is the ladder itself, as long as the wall it would stand against
const LGHOST={key:null};
function ladGhost(p,g){
  const c=p.city>=0?CITIES[p.city]:null, sg=c&&c.segs[p.seg], key=sg?p.city+'_'+p.seg:'free';
  if(LGHOST.key===key) return; LGHOST.key=key;
  const tmp=new THREE.Group(); if(sg) ladParts(tmp,ladGeo(sg),{x:p.x,y:p.y,z:p.z,ry:p.face}); else ladParts(tmp,ladFree(),{x:0,y:0,z:0,ry:0});
  const parts=[]; for(const m of tmp.children){ m.updateMatrix(); parts.push({g:m.geometry,m:m.matrix.clone(),c:m.material.color}); }
  if(LGHOST.geo) LGHOST.geo.dispose(); LGHOST.geo=merge(parts); g.geometry=LGHOST.geo;
}
'''
r("function buildStructMesh(s){\n", LADDER_JS + "function buildStructMesh(s){\n")

# the model, worked out from its stretch of wall
r("  else if(s.type==='ladder'){ const L=7.5; for(const x of [-0.45,0.45]){ const r=addMesh(g,G.box,woodMat,x,L/2*0.94,-0.9,0.12,L,0.12); r.rotation.x=-0.33; } for(let i=0;i<10;i++){ const r=addMesh(g,G.box,woodMat,0,0.4+i*0.68,-0.75+i*0.215,0.9,0.08,0.08); } }",
  "  else if(s.type==='ladder'){ if(s.lad) ladParts(g,s.lad,{x:s.x,y:s.y,z:s.z,ry}); else ladParts(g,ladFree(),{x:0,y:0,z:0,ry:0}); }   // (edits124)")
r("    if(!net.guest()&&DIG_FIRST.has(type)){ s.ry=s.face!==undefined?s.face:s.rot?Math.PI/2:0; digWorks(s); }   // (edits122) dug first\n    buildStructMesh(s);",
  "    if(!net.guest()&&DIG_FIRST.has(type)){ s.ry=s.face!==undefined?s.face:s.rot?Math.PI/2:0; digWorks(s); }   // (edits122) dug first\n    if(type==='ladder') ladderOn(s);   // (edits124)\n    buildStructMesh(s);")
r("  if(s.type===\"ladder\"&&Array.isArray(s.seg)){ const c=CITIES[s.seg[0]], sg=c&&c.segs[s.seg[1]]; if(sg) sg.ladder=null; }",
  "  if(s.type===\"ladder\"&&Array.isArray(s.seg)){ const c=CITIES[s.seg[0]], sg=c&&c.segs[s.seg[1]]; if(sg) sg.ladder=null; }\n"
  "  if(s.lad){ s.lad.live=false; const i=LADS.indexOf(s.lad); if(i>=0) LADS.splice(i,1); }   // (edits124)")

# the wall is a wall: no walking through it; a ladder's climbers step over the battlement and the inner rail
r("  // broken walls let anyone through; city gates shut only against enemies; ladders carry their own side over\n",
  "  // broken walls let anyone through; city gates shut only against enemies; a ladder's climbers step over the battlement\n  // and the inner rail of that city's wall (edits124: the wall itself is never walked through)\n")
r("  if(w.seg&&w.seg.ladder&&((e===player&&player.fac===w.seg.ladder)||e.fac===w.seg.ladder)) return;\n",
  "  if(e.lad0&&!w.seg&&w.city===e.lad0.L.c) return;\n")

# standing on the climber's way, as on a stair
r("function pushOut(e,withObjs){\n  e.standTop=-1e9; e.blockedBy=null;",
  "function pushOut(e,withObjs){\n  e.standTop=-1e9; e.blockedBy=null;\n  if(e.onLad||e.lad0){ e.lad0=e.onLad||null; e.onLad=null; }   // (edits124) on a ladder's way a moment ago: its climber")
r("  if(ey!==undefined){ if(rampGrid.size) rampAt(e,ey); if(CITIES.length) houseFloors(e,ey); }",
  "  if(ey!==undefined){ if(rampGrid.size) rampAt(e,ey); if(CITIES.length) houseFloors(e,ey); if(LADS.length){ const h=ladderAt(e,ey); if(h>e.standTop) e.standTop=h; } }")

# soldiers: over a wall by a ladder of their own side
r("  // walls in the way: head for the best gate first\n  let via=false;",
  "  // (edits124) over a wall by a ladder of their own side: to its foot, then up it, over and down the far side\n"
  "  const gx0=gx, gz0=gz; let ladT=null;\n"
  "  if(m.ladR){ ladT=ladStep(m,gx,gz); if(ladT===false){ m.moving=false; return false; } if(ladT){ gx=ladT[0]; gz=ladT[1]; m.nav=null; m.via=null; } }\n"
  "  // walls in the way: head for the best gate first\n  let via=false;")
r("  if(m.nav){\n    const N=m.nav; if(Math.abs(N.gx-gx)+Math.abs(N.gz-gz)>3||time>N.t) m.nav=null;",
  "  if(ladT){}\n  else if(m.nav){\n    const N=m.nav; if(Math.abs(N.gx-gx)+Math.abs(N.gz-gz)>3||time>N.t) m.nav=null;")
r("  if(m.via){ if(time>m.via.t||Math.hypot(m.via.x-m.x,m.via.z-m.z)<1.2) m.via=null;",
  "  if(m.via&&!ladT){ if(time>m.via.t||Math.hypot(m.via.x-m.x,m.via.z-m.z)<1.2) m.via=null;")
r("  const st=Math.min(d,spd*dt), nx=m.x+dx/d*st, nz=m.z+dz/d*st;\n  m.speedNow=spd;",
  "  if(m.onLad) spd=Math.min(spd,m.onLad.hs);   // (edits124) a climber's pace\n  const st=Math.min(d,spd*dt), nx=m.x+dx/d*st, nz=m.z+dz/d*st;\n  m.speedNow=spd;")
r("  { const gN=groundAt(nx,nz); if(gN<-1.2&&gN<standH-0.01&&!frozen()&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; } }",
  "  { const gN=groundAt(nx,nz); if(gN<-1.2&&gN<standH-0.01&&!frozen()&&deckAt(nx,nz)<-1e8&&!m.onLad){ m.stuck+=dt; m.moving=false; return false; } }")
r("  if(!featAt(nx,nz)&&m.kind!==\"bird\"&&deckAt(m.x,m.z)<-1e8&&deckAt(nx,nz)<-1e8){",
  "  if(!m.onLad&&!featAt(nx,nz)&&m.kind!==\"bird\"&&deckAt(m.x,m.z)<-1e8&&deckAt(nx,nz)<-1e8){")
r("  if(m.blockedWall&&!m.via){ const bw=m.blockedWall, g=bw.city?cityGate(bw.city,m,goalX,goalZ):nearestGate(m,bw.fac,goalX,goalZ); if(g) m.via={x:g.x,z:g.z,t:time+0.06}; }",
  "  if(m.blockedWall&&!m.ladR&&LADS.length&&m.blockedWall.city) ladChoose(m,m.blockedWall.city,gx0,gz0);\n"
  "  if(m.blockedWall&&!m.via&&!m.ladR){ const bw=m.blockedWall, g=bw.city?cityGate(bw.city,m,goalX,goalZ):nearestGate(m,bw.fac,goalX,goalZ); if(g) m.via={x:g.x,z:g.z,t:time+0.06}; }")
r("  const moved=Math.hypot(m.x-ox,m.z-oz); m.face=Math.atan2(dx,dz); m.walk+=moved; m.moving=moved>st*0.3;",
  "  const moved=Math.hypot(m.x-ox,m.z-oz); m.face=Math.atan2(dx,dz); m.walk+=moved; m.moving=moved>st*0.3;\n"
  "  if(m.onLad&&m.onLad.k){ m.face=m.onLad.fc; m.walk+=moved*(m.onLad.sl*7.9-1); }   // (edits124) on the rungs or the rope: facing the wall, hand over hand")
# (climbers are not shoved apart: that would push them off the rungs)
r("  for(const a of mobs){ if(a.dead||!a.fac||a.pose) continue;",
  "  for(const a of mobs){ if(a.dead||!a.fac||a.pose||a.onLad) continue;",2)
# drawn climbing
r("      if(R.g.visible||R.model) animRig(R,m.walk*0.55,m.moving,m.swing,false,dt,false,(m.speedNow||0)>4); else rigEase(R,m.moving,dt,(m.speedNow||0)>4);",
  "      const cl=!!(m.onLad&&m.onLad.k); R.climbV=cl?(m.moving?2:0):undefined; R.climbLean=cl?m.onLad.ln:undefined;   // (edits124)\n"
  "      if(R.g.visible||R.model) animRig(R,m.walk*0.55,m.moving,m.swing,cl,dt,false,(m.speedNow||0)>4); else rigEase(R,m.moving,dt,(m.speedNow||0)>4);")
r("  else if(climb) want='ClimbUp_1m';",
  "  else if(climb){ want='ClimbUp_1m'; if(R.climbV!==undefined) ts=clamp(R.climbV/1.5,0,1.6); }   // (edits124) a metre a stroke, still when they stop")
# on a ladder or a rope the body leans with it, parallel to it; figures that do not lean otherwise are set upright after
r("M.tip=lerp(M.tip||0,M.up?clamp((R.vy||0)*-0.012,-0.05,0.16)+0.06*Math.min(1,M.spd/7):sp*0.085,k); mesh23(R,M); }\n}",
  "M.tip=lerp(M.tip||0,climb&&R.climbLean!==undefined?R.climbLean:M.up?clamp((R.vy||0)*-0.012,-0.05,0.16)+0.06*Math.min(1,M.spd/7):sp*0.085,k); mesh23(R,M); }\n"
  "  // (edits124) on a ladder or a rope the body leans with it, parallel to it; upright again after\n"
  "  else if(climb&&R.climbLean!==undefined||M.tip){ const w=climb&&R.climbLean!==undefined?R.climbLean:0; M.tip=lerp(M.tip||0,w,Math.min(1,dt*9)); if(!w&&Math.abs(M.tip)<0.003) M.tip=0; M.bank=0; mesh23(R,M); }\n}")
# a friend's page: the host's soldiers on a ladder are drawn on it
r("  m.y=Math.max(mobFloor(m.x,m.y,m.z,m.r),frozen()?0:-0.9);\n}",
  "  m.y=Math.max(mobFloor(m.x,m.y,m.z,m.r),frozen()?0:-0.9,LADS.length?ladderAt(m,m.y):-1e9);\n}")

# you on it
r("  player.vx=lerp(player.vx||0,wantX,Math.min(1,dt*acc)); player.vz=lerp(player.vz||0,wantZ,Math.min(1,dt*acc)); dashStep(dt);",
  "  player.vx=lerp(player.vx||0,wantX,Math.min(1,dt*acc)); player.vz=lerp(player.vz||0,wantZ,Math.min(1,dt*acc)); dashStep(dt);\n"
  "  if(player.onLad&&!player.riding&&!player.gliding) ladSteer(player,mx,mz);   // (edits124)")
r("    if(!blocked){ sweepTo(player,nx,nz); player.walk+=sp*dt*0.55; }",
  "    if(!blocked){ sweepTo(player,nx,nz); player.walk+=sp*dt*(player.onLad&&player.onLad.k?player.onLad.sl*4.4:0.55); }")
r("  pushOut(player,true);\n  // easy going: keep walking into a ledge",
  "  pushOut(player,true);\n  if(player.onLad&&player.onLad.k){ player.climbing=true; player.face=player.onLad.fc; }   // (edits124) on the rungs or the rope\n  // easy going: keep walking into a ledge")
r("  if(len>0&&player.grounded&&!swimming&&!player.riding&&!player.sit&&!player.gliding&&Math.hypot(player.x-px0,player.z-pz0)<spd*dt*0.3) player.stallT=(player.stallT||0)+dt; else player.stallT=0;",
  "  if(len>0&&player.grounded&&!swimming&&!player.riding&&!player.sit&&!player.gliding&&!player.onLad&&Math.hypot(player.x-px0,player.z-pz0)<spd*dt*0.3) player.stallT=(player.stallT||0)+dt; else player.stallT=0;")
r("    animRig(R,player.walk,player.moving&&(player.grounded||player.swimming||!!R.air),player.swing,player.climbing,dt,player.swimming,(keys.ShiftLeft||keys.ShiftRight)&&player.moving);",
  "    { const S=player.onLad&&player.onLad.k?player.onLad:null; R.climbV=S?Math.hypot(player.vx,player.vz)*S.sl:undefined; R.climbLean=S?S.ln:undefined; }   // (edits124)\n"
  "    animRig(R,player.walk,player.moving&&(player.grounded||player.swimming||!!R.air),player.swing,player.climbing,dt,player.swimming,(keys.ShiftLeft||keys.ShiftRight)&&player.moving);")

# where it may be set: a stretch with footing, the ladder at its middle, its foot where it stands
r("""  if(ok&&id==='ladder'){
    let best=null,bd=7; for(const c of foes) c.segs.forEach((s,si)=>{ if(s.broken||s.ladder) return; const d=Math.hypot(s.x-player.x,s.z-player.z); if(d<bd){ bd=d; best={c,s,si}; } });
    if(!best){ ok=false; why='Stand against an enemy city wall'; }
    else { const ox=best.s.x-best.c.x, oz=best.s.z-best.c.z, L=Math.hypot(ox,oz); x=best.s.x+ox/L*1.8; z=best.s.z+oz/L*1.8; face=Math.atan2(-ox,-oz); city=CITIES.indexOf(best.c); seg=best.si; }
  }""",
"""  if(ok&&id==='ladder'){
    // (edits124) the nearest stretch within 7 m with footing for it; the ladder at its middle, square to it
    let best=null,bd=7,near=false; for(const c of foes) c.segs.forEach((s,si)=>{ if(s.broken||s.ladder) return; const d=Math.hypot(s.x-player.x,s.z-player.z); if(d<bd){ near=true; if(ladRoom(c,s)){ bd=d; best={c,s,si}; } } });
    if(!best){ ok=false; why=near?'No footing for a ladder here':'Stand against an enemy city wall'; }
    else { const L=ladGeo(best.s); x=L.foot[0]; z=L.foot[1]; face=Math.atan2(-L.n[0],-L.n[1]); city=CITIES.indexOf(best.c); seg=best.si; }
  }""")
r("    const s=addStruct(id,d.x,d.z,{owner,fac,face:+d.face||0,noClear:true});\n    if(id==='ladder'){ const c=CITIES[d.city], sg=c&&c.segs[d.seg]; if(sg){ sg.ladder=fac; s.seg=[d.city,d.seg]; } }",
  "    const sg=id==='ladder'&&Number.isInteger(d.city)&&Number.isInteger(d.seg)&&CITIES[d.city]&&CITIES[d.city].segs[d.seg];   // (edits124) its stretch of wall, before it is made\n"
  "    if(id==='ladder'&&(!sg||sg.ladder)) return null;\n"
  "    const s=addStruct(id,d.x,d.z,{owner,fac,face:+d.face||0,noClear:true,seg:sg?[d.city,d.seg]:undefined});")
# a friend's page is sent the stretch
r("function structFull(s){ return Object.assign(structUpd(s),{type:s.type,x:r2(s.x),",
  "function structFull(s){ return Object.assign(structUpd(s),{type:s.type,seg:s.type==='ladder'?s.seg:undefined,x:r2(s.x),")
r("  if(d.type==='vent'||d.type==='cave'||d.type==='treehouse') o.noClear=true;\n  addStruct(d.type,d.x,d.z,o);",
  "  if(d.type==='vent'||d.type==='cave'||d.type==='treehouse') o.noClear=true;\n"
  "  if(d.type==='ladder'){ o.noClear=true; if(Array.isArray(d.seg)&&d.seg.length===2&&d.seg.every(Number.isInteger)) o.seg=d.seg; }   // (edits124)\n"
  "  addStruct(d.type,d.x,d.z,o);")
# the ghost
r("const hgt={torch:1.3,campfire:0.2,wall:1.05,stonewall:1.15,hut:1.5,woodstore:0.6,gaswell:2.5,windmill:3.5,farm:0.15}[player.build]||1.4;    if(g){ g.visible=true;",
  "const hgt={torch:1.3,campfire:0.2,wall:1.05,stonewall:1.15,hut:1.5,woodstore:0.6,gaswell:2.5,windmill:3.5,farm:0.15,ladder:0.001}[player.build]||1.4;    if(g&&player.build==='ladder') ladGhost(p,g);    if(g){ g.visible=true;")

# a world loaded or begun again keeps no ladder's way from before it; a loaded ladder takes its stretch of wall once that
# city's walls are laid (they are laid after the saved things are put back)
r("  structs=[]; towers=[]; mobs=[]; vents=[];", "  LADS.length=0; LGHOST.key=null;   // (edits124)\n  structs=[]; towers=[]; mobs=[]; vents=[];")
r("  for(const s of structs) if(s.type==='ladder'&&Array.isArray(s.seg)){ const c=CITIES[s.seg[0]], sg=c&&c.segs[s.seg[1]]; if(sg) sg.ladder=s.fac; }",
  "  for(const s of structs) if(s.type==='ladder'&&Array.isArray(s.seg)){ const c=CITIES[s.seg[0]], sg=c&&c.segs[s.seg[1]]; if(sg){ sg.ladder=s.fac; if(!s.lad){ ladderOn(s); if(s.group) scene.remove(s.group); buildStructMesh(s); } } }   // (edits124)")

# (for the tests) the ladders' climbers' ways
r("window.realmstead={FLOWM,", "window.realmstead={get LADS(){ return LADS; },FLOWM,")
