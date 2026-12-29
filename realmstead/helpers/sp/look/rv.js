// eyes by the river's own measures: town index ci, from (p across, t along, y eye) looking at (p, t, y)
window.__rvp=(ci,p,t)=>{ const c=realmstead.cities[ci], v=c.rv24; return [c.x+v.nx*(v.p0+p)+v.ux*t,c.z+v.nz*(v.p0+p)+v.uz*t]; };
window.__rv=(ci,p,t,y,p1,t1,y1,o)=>{ const [x,z]=__rvp(ci,p,t), [X,Z]=__rvp(ci,p1,t1); return __eye(x,y,z,X,y1,Z,o||{}); };
return 1;
