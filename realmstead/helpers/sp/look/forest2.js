const R=realmstead, B=__E('biomeAt'), M=__E('moistAt'), D=[]; 
for(let x=-1500;x<=1500;x+=50) for(let z=-1500;z<=1500;z+=50){ const h=R.groundAt(x,z); if(h<3) continue; const m=M(x,z), b=B(x,z,h,m,0); if(b!==0&&b!==7&&b!==4) continue; let c=9e9; for(const q of R.cities) c=Math.min(c,Math.hypot(q.x-x,q.z-z)); if(c<160) continue; D.push([+m.toFixed(2),b,x,z,+h.toFixed(0)]); }
D.sort((a,b)=>b[0]-a[0]); return {t:D.filter(d=>d[1]===0).slice(0,6),j:D.filter(d=>d[1]===4).slice(0,6),s:D.filter(d=>d[1]===7).slice(0,6)};
