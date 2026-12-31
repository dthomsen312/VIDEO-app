// ---- the stairs up a realm's wall (edits216) ----
// (the owner, 30 December, riding along a realm's wall at dusk: a wooden handrail hung in the air along it.) Its steps were boxes of the wall's own
// grey, 42 cm high each, a hand's breadth short of the wall, and the rail's posts stood outside them. Now each flight is a solid stair built
// against the wall: steps 20 cm high, their treads worn pale and standing out over the stone below, its side closed down into the ground; the rail's
// posts stand on the treads. What is walked and what holds you is as it was.
let STAIRG=null;
const STAIR_IN=0.93;   // how far its open side is from its middle: the rail stands on it
// one step, a metre along the flight (it rises toward +x) and a metre deep, its tread's top at 0; the stone under it goes down 7.5 m, into the ground, and neither has a back, which is in the wall; and a length of timber, 1.3 m along x
function stairGeos(){ if(STAIRG) return STAIRG; const B=wallShape(), T=wallShape(), x0=-0.575, x1=0.5, z0=-0.5, z1=0.522, y=-0.085, c=0.03, e=x0+0.08;
  B.box(-0.5,0.5,-7.5,-0.04,-0.5,0.5,'tbk'); T.face([[e,0,z1],[x1,0,z1],[x1,0,z0],[e,0,z0]],[0,1,0]); T.face([[x0,-c,z1],[e,0,z1],[e,0,z0],[x0,-c,z0]],[-0.68,0.73,0]); T.face([[x0,y,z0],[x0,y,z1],[x0,-c,z1],[x0,-c,z0]],[-1,0,0]);
  T.face([[x0,y,z1],[x1,y,z1],[x1,0,z1],[e,0,z1],[x0,-c,z1]],[0,0,1]); T.face([[x1,y,z1],[x1,y,z0],[x1,0,z0],[x1,0,z1]],[1,0,0]); T.face([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[0,-1,0]);
  return STAIRG=[merge([{g:flatGeo(B.geo('stairb')),c:'#b3a994',surf:1},{g:flatGeo(T.geo('stairt')),c:'#ddd5c4',surf:STONE_S}]),merge([{g:new THREE.BoxGeometry(1.3,0.12,0.12),c:'#66513c',surf:2}])]; }
// the pillars and the stretches of all walls by squares of eight metres, and those near a flight (gone through one by one for each flight, eight flights took 0.7 ms)
function* stairBins(A){ const G=new Map(); for(let i=0;i<A.length;i++){ const p=A[i], k=(Math.floor(p.x/8)+5000)*10007+Math.floor(p.z/8)+5000, L=G.get(k); if(L) L.push(p); else G.set(k,[p]); if((i&255)===255) yield; } return G; }
function stairBy(G,s,d){ const out=[], r=s.hx+d, i1=Math.floor((s.x+r)/8), j1=Math.floor((s.z+r)/8); for(let i=Math.floor((s.x-r)/8);i<=i1;i++) for(let j=Math.floor((s.z-r)/8);j<=j1;j++){ const L=G.get((i+5000)*10007+j+5000); if(L) for(const p of L) if(Math.hypot(p.x-s.x,p.z-s.z)<r) out.push(p); } return out; }
// the steps and the timbers of all flights: s.tr the radius of the wall's middle about (s.tx, s.tz), so that each step reaches just into the wall's face
function* stairGen(flights,pillars,tall){ const steps=[], timbers=[]; let q=0; const GP=yield* stairBins(pillars), GW=yield* stairBins(tall);
  for(const s of flights){ if((++q&3)===0) yield; const c=Math.cos(s.rot), n=Math.sin(s.rot), L=2*s.hx, H=s.y1-s.y0, m=Math.max(4,Math.round(H/0.205)), w=L/m;
    // no face of it lies in the plane of a pillar's side or of a stretch's end (where it reaches into the wall), no tread level with a stretch's walk (the two would
    // flicker): the flight stands a few centimetres along where that is clear of them, the tread 2 cm lower
    const F=[], W=stairBy(GW,s,2.5), top=k=>{ const y=s.y0+H*(k+0.6)/m; return W.some(t=>Math.abs(y-t.hi)<0.01||Math.abs(y-0.04-t.hi)<0.01)?y-0.02:y; };
    const face=(p,v)=>{ if(Math.abs(Math.sin(2*(p.rot-s.rot)))<0.035) F.push((p.x-s.x)*c-(p.z-s.z)*n+v+s.hx); };
    for(const p of stairBy(GP,s,3)) for(const v of [0.92,1.02,1.06]) for(const e of [-1,1]) face(p,e*v*p.hx/PILLAR); for(const t of W){ face(t,(t.dx||0)-1.25*(t.dl||1)+0.72*(t.k0||0)); face(t,(t.dx||0)+1.25*(t.dl||1)+0.72*(t.k1||0)); }
    const free=d=>{ let g=1; for(const f of F) if(f>-0.2&&f<L+0.2) for(const o of [0,0.075]){ const v=(f-d)/w+o; g=Math.min(g,Math.abs(v-Math.round(v))*w); } return g; };
    let sh=0, g0=free(0); for(const d of [0.02,-0.02,0.04,-0.04,0.06,-0.06,0.08,-0.08]){ if(g0>0.011) break; const g=free(d); if(g>g0){ g0=g; sh=d; } }
    for(let k=0;k<m;k++){ const lx=-s.hx+(k+0.5)*w+sh, x=s.x+lx*c, z=s.z-lx*n; let a=0.7; if(s.tr) a+=clamp(s.tr-0.75-Math.hypot(x-0.7*n-s.tx,z-0.7*c-s.tz)+0.07,0.02,0.9); const o=(STAIR_IN-a)/2, h=hash2(Math.round(s.x*7)+k,Math.round(s.z*7),71); steps.push({x:x+o*n,z:z+o*c,y:top(k),rot:s.rot,w,d:STAIR_IN+a,v:0.93+0.13*h}); }
    if(!s.rail) continue;
    // a post every 1.25 m or so on the outer end of a tread, a stout one at the foot; a handrail from head to head and a rail between
    const p=Math.max(3,Math.round(L/1.25)), P=[], O=0.835, tilt=Math.atan2(H,L), at=(lx,y,o)=>({x:s.x+lx*c+o*n,z:s.z-lx*n+o*c,y,rot:s.rot}); for(let i=0;i<=p;i++){ const k=Math.min(m-1,Math.round(i*(m-1)/p)); P.push(k); }
    P.forEach((k,i)=>{ const lx=-s.hx+(k+0.5)*w+sh, y0=top(k)-0.05, y1=s.y0+H*(lx+s.hx)/L+(i?0.95:1.06); timbers.push(Object.assign(at(lx,(y0+y1)/2,O),{tilt:Math.PI/2,sx:(y1-y0)/1.3,sy:i?1.05:1.5,sz:i?1.05:1.5})); });
    for(let i=0;i<p;i++){ const a=-s.hx+(P[i]+0.5)*w+sh, b=-s.hx+(P[i+1]+0.5)*w+sh, lx=(a+b)/2, y=s.y0+H*(lx+s.hx)/L, l=(b-a)/Math.cos(tilt); timbers.push(Object.assign(at(lx,y+0.985,O),{tilt,sx:(l-(i?0:0.09))/1.3,sy:0.72,sz:1.12})); timbers.push(Object.assign(at(lx,y+0.53,O),{tilt,sx:(l-0.12)/1.3,sy:0.75,sz:0.5})); } }
  return {steps,timbers}; }
