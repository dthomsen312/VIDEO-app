// the taverns: __tv(i) = the i-th by size, large to small
window.__tav=realmstead.cities.flatMap(c=>c.houses.filter(h=>h.shop==='tavern').map(h=>({c,h}))).sort((a,b)=>b.h.w*b.h.d-a.h.w*a.h.d);
window.__tvs=(i)=>__tav[i].h;
return __tav.map(o=>o.h.w.toFixed(2)+'x'+o.h.d.toFixed(2)+' '+o.h.style+' '+Math.round(o.h.x)+','+Math.round(o.h.z)+' '+o.c.kind);
