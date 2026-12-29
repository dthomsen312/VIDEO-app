// __bv(type,{d,a,up,ty,t,x,z}): stand d metres off a building, seen from angle a round it (0 = before its door), looking at its middle ty up
window.__bv=async (t,o)=>{ const s=window.__b[t], a=(s.ry||0)+(o.a||0), g=realmstead.groundAt, ax=s.x+(o.x||0), az=s.z+(o.z||0), ex=ax+Math.sin(a)*o.d, ez=az+Math.cos(a)*o.d; return __eye(ex,g(ex,ez)+(o.up||1.7),ez,ax,s.y+(o.ty===undefined?1.6:o.ty),az,{t:o.t===undefined?0.2:o.t,n:o.n||8}); };
// inside: stand at (lx,lz) of the building, look at (tx,ty,tz)
window.__bi=async (t,L,T,o)=>{ const s=window.__b[t], ry=s.ry||0, c=Math.cos(ry), n=Math.sin(ry), W=(x,z)=>[s.x+x*c+z*n,s.z-x*n+z*c], e=W(...L), q=W(T[0],T[2]); return __eye(e[0],s.y+1.75,e[1],q[0],s.y+T[1],q[1],Object.assign({t:0.2,n:8},o||{})); };
return Object.keys(window.__b).length;
