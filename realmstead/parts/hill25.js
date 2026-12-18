// ================= hillside villages (world version 25) =================
// (the owner, 17 Dec: towns that adapt to their land, "houses staggered up mountainsides") Some villages are set on the
// side of a hill instead of on levelled ground. The village keeps the hill's slope (eased to no more than about one in
// four), but for its square, which is levelled, the slope rising from its edge on the uphill side and falling away on
// the downhill. Each home stands at its own street's height, so the homes step up the hill one above another; the hill is
// cut back under and behind each home's plot (never into a street or the square), so nothing of it comes up through a
// floor, and the low side of a home stands on its stone footing. Only the slope is saved (two numbers, as found); the
// rest is worked out again from it.
// s: the slope looked for (the land's own, as a plane fits it), keep: the steepest a village is laid out at, sd: how
// far the land may stray from that plane (it is planed to it inside the village), bank: the steepest a cut bank
// stands, m: the level margin cut round a plot
const HL25={s0:0.15,s1:0.38,keep:0.26,sd:4.5,bank:0.85,m:1.0};
// a plane fitted to the land round (px, pz), out to a little beyond a village's edge: {h, gx, gz, s, sd}, or null where
// the land is wet, too flat, too steep, too high or too uneven for one. The rings are evenly spaced, so the fit is
// the mean and two weighted sums
function hillFit25(px,pz,R){
  const h0=rawH(px,pz); if(h0<3.5||h0>56) return null;
  // (a quick look first: the fall across the village along two lines)
  const ex=rawH(px+R,pz)-rawH(px-R,pz), ez=rawH(px,pz+R)-rawH(px,pz-R), s0=Math.hypot(ex,ez)/(2*R); if(s0<HL25.s0*0.6||s0>HL25.s1*1.5) return null;
  let n=0, sh=0, sxh=0, szh=0, sxx=0, szz=0; const H=[];
  for(const rr of [0,R*0.35,R*0.7,R,R+14]){ const m=rr?16:1; for(let i=0;i<m;i++){ const b=i/m*6.2832, dx=Math.cos(b)*rr, dz=Math.sin(b)*rr, h=rawH(px+dx,pz+dz); if(h<1.5) return null;
    H.push(dx,dz,h); n++; sh+=h; sxh+=dx*h; szh+=dz*h; sxx+=dx*dx; szz+=dz*dz; } }
  const h=sh/n, gx=sxh/sxx, gz=szh/szz, s=Math.hypot(gx,gz); if(s<HL25.s0||s>HL25.s1||h>56) return null;
  let e=0; for(let i=0;i<H.length;i+=3){ const d=H[i+2]-h-gx*H[i]-gz*H[i+1]; e+=d*d; } const sd=Math.sqrt(e/n); if(sd>HL25.sd) return null;
  return {h,gx,gz,s,sd};
}
// (world23) a place for a hillside village near (x, z): searched like findCitySite, in rings round the place asked for;
// the evenest hillside of a good slope wins, the nearer the better
function findHillSite25(x,z,kind,avoid){
  const K=cityK(kind), R=K.R; let best=null;
  for(let r=0;r<=180;r+=15){ const n=r?Math.round(r/10):1;
    for(let k=0;k<n;k++){ const a=k/n*6.2832+r*0.13, px=r2(x+Math.cos(a)*r), pz=r2(z+Math.sin(a)*r);
      if(TAKEN23&&TAKEN23.some(c=>Math.hypot(c.x-px,c.z-pz)<c.R+R+270)) continue;   // (as far from the other towns as world23 asks)
      if(CITIES.some(c=>Math.hypot(c.x-px,c.z-pz)<c.R+R+70)||(avoid&&Math.hypot(avoid.x-px,avoid.z-pz)<R+startGap23())) continue;
      const f=hillFit25(px,pz,R); if(!f) continue;
      const score=f.sd+Math.abs(f.s-0.22)*8+r*0.01;
      if(!best||score<best.score){ const k2=Math.min(1,HL25.keep/f.s); best={x:px,z:pz,h:r2(f.h),score,hl:[Math.round(f.gx*k2*1e4)/1e4,Math.round(f.gz*k2*1e4)/1e4]}; } } }
  return best;
}
// a hillside village's slope, from what was saved: uphill (ux, uz), how steep (s), and the edge of its level square (a)
function hill25(c,hl){ const gx=hl[0], gz=hl[1], s=Math.hypot(gx,gz)||1e-6; c.hl25={gx,gz,s,ux:gx/s,uz:gz/s,a:c.ring+1}; }
// the height of the village's own ground, before the cuts for its homes: level over the square, then rising (or
// falling) with the slope from the square's edge in every direction as much as that direction climbs the hill, rounded
// over 8 m at the edge. Nowhere steeper than the slope itself
function hillAt25(c,dx,dz){ const g=c.hl25, d=Math.hypot(dx,dz), q=d-g.a; if(q<=-4||d<1e-6) return c.h; const e=q>=4?q:(q+4)*(q+4)/16; return c.h+(dx*g.ux+dz*g.uz)/d*e*g.s; }
// the cuts: one for every plot that may ever be built on (as many as the village will ever hold), level with the
// lowest point of the street before its front where a door may stand, with a level margin round it, then banks up to
// the hill. Kept in 8 m squares of the village's own frame
function hillPads25(c){
  const p=plots23(c), G=new Map(), L=[], g=c.hl25; let homes=0;
  for(const q of p.plots){ if(!q.sp&&++homes>(c.K.houses*1.5|0)) continue;
    const cs=Math.cos(q.ry), sn=Math.sin(q.ry), hx=q.w/2, hz=q.d/2, at=(lx,lz)=>hillAt25(c,q.x+lx*cs+lz*sn,q.z-lx*sn+lz*cs);
    // (a door stands anywhere from a fifth of the way left of the middle to a metre short of the right-hand corner)
    const y=Math.min(at(-0.2*q.w,hz+0.6),at(Math.max(0.2*q.w,hx-1.1),hz+0.6),at(0,hz+0.6));
    const top=Math.max(at(-hx,-hz),at(hx,-hz),at(-hx,hz),at(hx,hz)), r=HL25.m+(top-y+0.6)/(HL25.bank-g.s);
    const o={x:q.x,z:q.z,cs,sn,hx,hz,y,r}; L.push(o);
    const ext=Math.hypot(hx,hz)+r; for(let i=Math.floor((q.x-ext)/8);i<=Math.floor((q.x+ext)/8);i++) for(let j=Math.floor((q.z-ext)/8);j<=Math.floor((q.z+ext)/8);j++){ const k=i*4099+j; let B=G.get(k); if(!B){ B=[]; G.set(k,B); } B.push(o); } }
  return c.hp25={L,G,plan:p};
}
// (cityFlatten) the ground of a hillside village: the village's slope, eased into the land round it as a levelled
// town's is, and cut back for its homes
function hillFlat25(c,dx,dz,d,h,w){
  h+=(hillAt25(c,dx,dz)-h)*w;
  if(d>c.R+12) return h;
  const P=c.hp25||hillPads25(c), L=P.G.get(Math.floor(dx/8)*4099+Math.floor(dz/8)); if(!L) return h;
  let cut=h;
  for(const o of L){ const a=dx-o.x, b=dz-o.z, lx=a*o.cs-b*o.sn, lz=a*o.sn+b*o.cs, ex=Math.max(0,Math.abs(lx)-o.hx), ez=Math.max(0,Math.abs(lz)-o.hz), e=Math.hypot(ex,ez); if(e>o.r) continue;
    const t=o.y+HL25.bank*Math.max(0,e-HL25.m); if(t<cut) cut=t; }
  if(cut>=h||d<c.ring+0.5||sd23(P.plan,dx,dz)<0.4) return h;   // (never into a street or the square)
  return cut;
}
// the highest the ground stands anywhere within a rectangle (centre, turn, half sizes): the ground is flat on each
// triangle of its 2 m grid, so the highest point is a corner of the rectangle, a grid point inside it, or where its
// edges cross the grid's lines (x = 2i, z = 2j, x + z = 2k)
function maxGround25(cx,cz,ry,hx,hz){
  const cs=Math.cos(ry), sn=Math.sin(ry), C=[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]].map(([lx,lz])=>[cx+lx*cs+lz*sn,cz-lx*sn+lz*cs]); let m=-1e9;
  for(let k=0;k<4;k++){ const [ax,az]=C[k], [bx,bz]=C[(k+1)%4]; m=Math.max(m,groundAt(ax,az));
    const cross=(f0,f1)=>{ if(Math.abs(f1-f0)<1e-9) return; const lo=Math.ceil(Math.min(f0,f1)/CELL), hi=Math.floor(Math.max(f0,f1)/CELL); for(let i=lo;i<=hi;i++){ const t=(i*CELL-f0)/(f1-f0); if(t>0&&t<1) m=Math.max(m,groundAt(ax+(bx-ax)*t,az+(bz-az)*t)); } };
    cross(ax,bx); cross(az,bz); cross(ax+az,bx+bz); }
  const xs=C.map(p=>p[0]), zs=C.map(p=>p[1]);
  for(let i=Math.ceil(Math.min(...xs)/CELL);i<=Math.floor(Math.max(...xs)/CELL);i++) for(let j=Math.ceil(Math.min(...zs)/CELL);j<=Math.floor(Math.max(...zs)/CELL);j++){
    const a=i*CELL-cx, b=j*CELL-cz, lx=a*cs-b*sn, lz=a*sn+b*cs; if(Math.abs(lx)<=hx&&Math.abs(lz)<=hz) m=Math.max(m,groundAt(i*CELL,j*CELL)); }
  return m;
}
// (addHouse) a home on a hillside: its floor level with the street at its door, but never below the ground inside its
// walls (where the cut behind it has left a little of the hill), and never so high its footing stops short of the ground
function hillFloor25(hs,gd,low){ return Math.min(Math.max(gd,maxGround25(hs.x,hs.z,hs.ry,hs.w/2-0.25,hs.d/2-0.25)-0.06),low+2.75); }
// (yards23) a piece that stands flat (a bed, a shed, a cart ...) is set on a hillside only where the ground under it is
// near level: a shelf cut for a home, or a gentle spot
const FLAT25=new Set(['bed','shed','trough','sacks','cart','bench']);
function flat25(x,z,ry,hx,hz){ const cs=Math.cos(ry), sn=Math.sin(ry); let a=1e9, b=-1e9;
  for(const sx of [-1,0,1]) for(const sz of [-1,0,1]){ const v=groundAt(x+sx*hx*cs+sz*hz*sn,z-sx*hx*sn+sz*hz*cs); a=Math.min(a,v); b=Math.max(b,v); }
  return b-a<=0.26; }
