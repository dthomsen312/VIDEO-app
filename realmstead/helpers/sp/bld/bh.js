// __bh(type,[lx,lz],[tx,ty,tz],{i}): stand in the i-th home of a building at (lx,lz) of its room, look at (tx,ty,tz)
window.__bh=async (t,L,T,o)=>{ o=o||{}; const h=window.__b[t].mini.houses[o.i||0], c=Math.cos(h.ry), n=Math.sin(h.ry), W=(x,z)=>[h.x+x*c+z*n,h.z-x*n+z*c], e=W(...L), q=W(T[0],T[2]), P=realmstead.player; P.x=e[0]; P.z=e[1]; P.y=h.y+0.13; return __eye(e[0],h.y+0.13,e[1],q[0],h.y+T[1],q[1],Object.assign({t:0.2,n:10},o)); };
// stand by a building at (x,z) of its own frame, on the ground (up: feet over it), look at (tx,ty over the ground there,tz)
window.__bg=async (t,L,T,o)=>{ o=o||{}; const s=window.__b[t], ry=s.ry||0, c=Math.cos(ry), n=Math.sin(ry), W=(x,z)=>[s.x+x*c+z*n,s.z-x*n+z*c], e=W(...L), q=W(T[0],T[2]), g=realmstead.groundAt; return __eye(e[0],g(e[0],e[1])+(o.up||0),e[1],q[0],g(q[0],q[1])+T[1],q[1],Object.assign({t:0.2,n:8},o)); };
return 1;
