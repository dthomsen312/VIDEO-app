// the thickest woods within reach: how many trees stand within 22 m
const R=realmstead,P=R.player,S=R.spawn; const T=[]; for(const [k,c] of R.chunks||[]){ } const near=[]; const B=__E('biomeAt'); const out={}; 
for(let x=-900;x<=900;x+=60) for(let z=-900;z<=900;z+=60){ try{ const h=R.groundAt(x,z); if(h<2) continue; const b=B(x,z,h); const n=typeof b==='string'?b:(b&&b.n||b); (out[n]=out[n]||[]).push([x,z,+h.toFixed(0)]); }catch(e){ return String(e); } }
const r={}; for(const k in out) r[k]=[out[k].length,out[k].slice(0,3)]; return r;
