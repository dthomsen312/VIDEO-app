// faces of two DIFFERENT things of a town that lie in one plane and overlap
const E=__E,T=THREE,R=realmstead,LV=__LV,W=__CW,r2=v=>+v.toFixed(2);const t0=performance.now();
const box=(p)=>{const g=p.g;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(p.m);return [b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z];};
const put0=W.put;W.put=o=>{const L=[],f=LV.put(L);return (...a)=>{const p=f(...a);p.bx=box(p);o.parts.push(p);for(let i=0;i<3;i++){o.bx[i]=Math.min(o.bx[i],p.bx[i]);o.bx[i+3]=Math.max(o.bx[i+3],p.bx[i+3]);}return p;};};
const M=new Map();let np=0;
try{R.cities.forEach((c,ci)=>{const L=W.city(c),G=new Map(),cs=12;L.forEach((o,i)=>{for(let a=Math.floor(o.bx[0]/cs);a<=Math.floor(o.bx[3]/cs);a++)for(let b=Math.floor(o.bx[2]/cs);b<=Math.floor(o.bx[5]/cs);b++){const k=a*100003+b;let l=G.get(k);if(!l)G.set(k,l=[]);l.push(i);}});
 const seen=new Set();for(const l of G.values())for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=Math.min(l[i],l[j]),b=Math.max(l[i],l[j]),k=a*1e6+b;if(seen.has(k))continue;seen.add(k);const A=L[a],B=L[b];if(A.k==='wall'&&B.k==='wall')continue;const e=0.01,lo=[0,1,2].map(q=>Math.max(A.bx[q],B.bx[q])-e),hi=[0,1,2].map(q=>Math.min(A.bx[q+3],B.bx[q+3])+e);if(lo.some((v,q)=>v>hi[q]))continue;
  const pick=o=>o.parts.filter(p=>[0,1,2].every(q=>p.bx[q]<=hi[q]&&p.bx[q+3]>=lo[q]));const PA=pick(A),PB=pick(B);if(!PA.length||!PB.length)continue;np++;
  // moved near the origin for the numbers' sake
  const cx=c.x,cz=c.z,mv=p=>({...p,m:new T.Matrix4().makeTranslation(-cx,0,-cz).multiply(p.m)});const P=PA.map(mv).concat(PB.map(mv)),na=PA.length;
  for(const r of LV.find(P,{eps:0.004})){if((r.a<na)===(r.b<na))continue;const p=P[r.a],q=P[r.b],nm=o=>o.k+(o.k==='house'||o.k==='wall'?'':' '+o.n),K=[nm(A),nm(B)].sort().join(' x ')+' | '+[p.c+' '+p.at,q.c+' '+q.at].sort().join(' | ')+(Math.abs(r.n[1])>0.9?(r.n[1]>0?' UP':' DOWN'):' SIDE');let m=M.get(K);if(!m)M.set(K,m={n:0,A:0,mx:0,ex:''});m.n++;m.A+=r.A;if(r.A>m.mx){m.mx=r.A;m.ex='('+r2(r.C[0]+cx)+','+r2(r.C[1])+','+r2(r.C[2]+cz)+') gap '+(r.gap*1000).toFixed(1)+' town '+ci;}}}});}finally{W.put=put0;}
return [np,Math.round(performance.now()-t0)].concat([...M].sort((a,b)=>b[1].A-a[1].A).map(([k,e])=>r2(e.A)+' m2 '+e.n+'x '+k+' ~ '+r2(e.mx)+' '+e.ex));
