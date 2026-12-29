// the gates of realm walls: __rgates; __rgate(i,{out,along,to,...}) stands before one
window.__rgates=realmstead.wallsState().gates.filter(g=>g.tower); 
window.__rgate=async(i,o={})=>{ const R=realmstead,g=__rgates[i], a=g.a, ox=Math.cos(a), oz=Math.sin(a), v=o.out===undefined?14:o.out, al=o.along||0, x=g.x+ox*v-oz*al, z=g.z+oz*v+ox*al, t=o.to||[0,0], X=g.x+ox*t[1]-oz*t[0], Z=g.z+oz*t[1]+ox*t[0], y=Math.max(0.3,R.groundAt(x,z))+0.02+(o.up||0); return __stand(x,y,z,Math.atan2(X-x,Z-z)+(o.turn||0),o); };
return __rgates.map((g,i)=>[i,Math.round(g.x),Math.round(g.z),!!g.road,g.fac,g.tower.tier,realmstead.biomeAt?realmstead.biomeAt(g.x,g.z):'']).slice(0,60);
