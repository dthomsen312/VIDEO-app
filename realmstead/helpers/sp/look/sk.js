// sacks beside houses and mills: __sk = [{c,o}]; await __sack(i,{d,a,t})
const E=__E,R=realmstead; window.__sk=[]; for(const c of R.cities) for(const o of c.outsk||[]) if(o.t==='sacks') __sk.push({c,o});
window.__sack=async(i,o={})=>{ const s=__sk[i].o, a=(s.ry||0)+(o.a||0), d=o.d||2.6, x=s.x+Math.sin(a)*d, z=s.z+Math.cos(a)*d; return __eye(x,E('groundAt')(x,z),z,s.x,E('groundAt')(s.x,s.z)+0.35,s.z,o); };
// homes' crafts: __cr[kind] = [{c,h,k}]; await __craft(kind,i,{…})
window.__cr={}; for(const c of R.cities) for(const h of c.houses) if(h.kind==='house'&&!h.shop&&!h.hall){ const k=E('homeCraft')(h); if(k&&!k.y) (__cr[k.k]=__cr[k.k]||[]).push({c,h,k}); }
window.__craft=async(kind,i,o={})=>{ const {h,k}=__cr[kind][i], cs=Math.cos(h.ry), sn=Math.sin(h.ry), W=(lx,lz)=>[h.x+lx*cs+lz*sn,h.z-lx*sn+lz*cs], [x,z]=W(k.x*0.1,k.z-Math.sign(k.z)*2.3), [tx,tz]=W(k.x,k.z); return __eye(x,h.y+0.13,z,tx,h.y+0.7,tz,o); };
return JSON.stringify([__sk.length,Object.fromEntries(Object.entries(__cr).map(([k,L])=>[k,L.length]))]);
