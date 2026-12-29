const E=__E,R=realmstead,m={}; for(const c of R.cities){ if(!c.houses) continue; const T=E('townTrees')(c); for(const k of T.K){ const q=k[0]+' / '+k[1]; m[q]=(m[q]||0)+1; } } return m;
