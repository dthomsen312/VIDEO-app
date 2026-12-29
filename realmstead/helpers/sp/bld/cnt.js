const R=realmstead, n={}, near={}; for(const s of R.structs){ if(Object.values(window.__b||{}).includes(s)) continue; n[s.type]=(n[s.type]||0)+1; }
return {total:R.structs.length,n,towers:R.towers.length};
