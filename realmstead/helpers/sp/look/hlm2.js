const E=window.__E, R=realmstead;
// before a manned tower of town ci: the k-th one with an archer, d metres out from it, a off its front
window.__man=async(ci,k,d,a,o={})=>{ const c=R.cities[ci], F=E('facById')[c.t.fac], P=R.player; F.garrison=o.g||90; if(!c.garr||!c.garr.length){ E('dropGarrison')(c); E('APPEAR').all=true; P.x=c.x; P.z=c.z+c.R+40; for(let i=0;i<4;i++) E('garrisonTick')(); E('APPEAR').all=false; }
  const up=c.garr.filter(m=>m.perch!==undefined&&!m.dead), m=up[k%up.length], w=c.wtowers.slice().sort((p,q)=>Math.hypot(p.x-m.x,p.z-m.z)-Math.hypot(q.x-m.x,q.z-m.z))[0], out=(w.ry||0)+a, x=w.x+Math.sin(out)*d, z=w.z+Math.cos(out)*d; P.x=x; P.z=z; P.y=E('floorAt')(x,500,z); await __settle(4);
  return [up.length,w.r,await __eye(x,P.y,z,m.x,m.perch+(o.up||0.6),m.z,{t:o.t||0.25,n:o.n||200,pitch:0.3})]; };
window.__on=async(ci,k,o={})=>{ const c=R.cities[ci], up=c.garr.filter(m=>m.perch!==undefined&&!m.dead), m=up[k%up.length], w=c.wtowers.slice().sort((p,q)=>Math.hypot(p.x-m.x,p.z-m.z)-Math.hypot(q.x-m.x,q.z-m.z))[0], ry=w.ry||0, lx=o.x===undefined?-0.9:o.x, lz=o.z===undefined?-1.2:o.z, x=w.x+Math.cos(ry)*lx+Math.sin(ry)*lz, z=w.z-Math.sin(ry)*lx+Math.cos(ry)*lz; return __eye(x,m.perch,z,m.x,m.perch+1.1,m.z,{t:o.t||0.25,n:60,pitch:0.3}); };
return 1;
