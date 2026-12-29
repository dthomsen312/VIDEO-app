const W=__CW,r2=v=>+v.toFixed(2),M=new Map();
for(const o of W.out)for(const r of o.r){let A=o.A,B=o.B,p=r.p,q=r.q;if(A.k!=='house'&&B.k==='house'){[A,B]=[B,A];[p,q]=[q,p];}const k=A.k+' '+(A.k==='house'||A.k==='wall'?'':A.n)+' x '+B.k+' '+(B.k==='house'||B.k==='wall'?'':B.n)+' | '+p.c+' '+p.at+' | '+q.c+' '+q.at;let e=M.get(k);if(!e)M.set(k,e={n:0,len:0,ex:null});e.n++;if(r.len>e.len){e.len=r.len;e.ex=A.n+' ('+r.at.map(r2)+')'+' town '+o.ci;}}
return [...M].sort((a,b)=>b[1].n-a[1].n).slice(0,140).map(([k,e])=>e.n+' '+r2(e.len)+' '+k+' ~ '+e.ex);
