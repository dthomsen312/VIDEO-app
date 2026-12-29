// towns' walls: __wt(i) the towers of town i; __we(o,...) stands you somewhere and looks somewhere, everything near built
window.__R=realmstead; const E=window.__E||(s=>eval(s));
window.__tw=(ci)=>{ const c=realmstead.cities[ci]; return {name:c.name,kind:c.kind,grid:!!c.grid,x:c.x,z:c.z,h:c.h,R:c.R,rv:!!c.rv24,wt:c.wtowers.map((t,i)=>[i,+t.x.toFixed(1),+t.z.toFixed(1),t.r,t.top!==undefined?+t.top.toFixed(2):null,!!t.cone]),segs:c.segs.length,ramps:c.ramps.length}; };
return realmstead.cities.map((c,i)=>i+':'+c.kind+(c.grid?'#':'')+(c.rv24?'~':'')+' '+c.wtowers.length+'t '+c.segs.length+'s '+Math.round(c.x)+','+Math.round(c.z)).join(' | ');
