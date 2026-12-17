window.PLAN=(c,S,pad)=>{ const R=realmstead, ext=(c.R||60)+(pad||30), n=S||900, k=n/(2*ext), cv=document.createElement('canvas'); cv.width=cv.height=n; const g=cv.getContext('2d'); g.fillStyle='#7f9a62'; g.fillRect(0,0,n,n);
  const X=x=>(x-c.x+ext)*k, Z=z=>(z-c.z+ext)*k;
  const st=ext/220; for(let x=-ext;x<ext;x+=st*2) for(let z=-ext;z<ext;z+=st*2){ const p=R.paveOne(c,c.x+x,c.z+z), h=R.groundAt(c.x+x,c.z+z); if(p){ g.fillStyle=p===2?'#d9cba8':'#b8ad98'; g.fillRect(X(c.x+x),Z(c.z+z),st*2*k+1,st*2*k+1); } else if(h<0){ g.fillStyle='#4f86a8'; g.fillRect(X(c.x+x),Z(c.z+z),st*2*k+1,st*2*k+1); } else if(R.slopeAt(c.x+x,c.z+z)>1){ g.fillStyle='#6d6a5c'; g.fillRect(X(c.x+x),Z(c.z+z),st*2*k+1,st*2*k+1); } }
  g.strokeStyle='#5a3a1a'; g.lineWidth=2.4*k; g.globalAlpha=.55; for(const r of R.roads){ if(!r.pts) continue; g.beginPath(); r.pts.forEach((p,i)=>i?g.lineTo(X(p[0]),Z(p[1])):g.moveTo(X(p[0]),Z(p[1]))); g.stroke(); } g.globalAlpha=1;
  const rect=(o,f,s)=>{ g.save(); g.translate(X(o.x),Z(o.z)); g.rotate(-(o.rot||o.ry||0)); const hx=(o.hx||o.w/2)*k, hz=(o.hz||o.d/2)*k; if(f){ g.fillStyle=f; g.fillRect(-hx,-hz,hx*2,hz*2); } if(s){ g.strokeStyle=s; g.lineWidth=1; g.strokeRect(-hx,-hz,hx*2,hz*2); } g.restore(); };
  if(c.castle){ g.fillStyle='rgba(90,90,110,.5)'; g.fillRect(X(c.x-c.castle),Z(c.z-c.castle),2*c.castle*k,2*c.castle*k); }
  const C={house:'#c9885a',chapel:'#8a6fc0',cathedral:'#8a6fc0',markethall:'#4f9fb0',guild:'#4f9fb0',smithy:'#444'};
  for(const h of c.houses){ rect(h,h.hall?'#a04040':h.shop?'#e0b040':C[h.kind]||'#999','#3a2a1a'); g.fillStyle='#000'; if(h.door){ g.beginPath(); g.arc(X(h.door.x),Z(h.door.z),Math.max(1.5,.5*k),0,7); g.fill(); } }
  for(const w of c.cols){ if(w.own) continue; if(w.post){ g.fillStyle=w.wall?'#222':'rgba(0,60,160,.8)'; g.beginPath(); g.arc(X(w.x),Z(w.z),w.pr*k,0,7); g.fill(); } else rect(w,w.gate?'#f03030':w.wall?'#222':'rgba(0,60,160,.8)'); }
  for(const r of c.ramps||[]) if(r.rail) rect(r,'#e08ad0');
  for(const a of c.arches||[]) { g.fillStyle='#f03030'; g.beginPath(); g.arc(X(a.x),Z(a.z),1.2*k,0,7); g.fill(); }
  g.fillStyle='#fff'; g.font='20px sans-serif'; g.fillText((c.kind+' R'+Math.round(c.R)+' houses '+c.houses.length+(c.grid?' grid':'')+(c.site?' '+c.site:'')+' '+(c.cstyle||'')),10,24); return cv.toDataURL('image/jpeg',.85); };
window.MAPV=(ext,n)=>{ const R=realmstead, s=R.spawn||{x:0,z:0}, k=n/(2*ext), cv=document.createElement('canvas'); cv.width=cv.height=n; const g=cv.getContext('2d'), X=x=>(x-s.x+ext)*k, Z=z=>(z-s.z+ext)*k, st=3;
  for(let i=0;i<n;i+=st) for(let j=0;j<n;j+=st){ const h=R.heightAt(s.x-ext+i/k,s.z-ext+j/k); g.fillStyle=h<0?'#4f86a8':h<30?`rgb(${110+h*2},${150+h},90)`:`rgb(${Math.min(250,120+h)},${Math.min(250,118+h)},${Math.min(250,110+h)})`; g.fillRect(i,j,st,st); }
  g.lineWidth=2; for(const r of R.roads){ if(!r.pts) continue; g.strokeStyle=r.mtn?'#aa3':'#5a2a0a'; g.beginPath(); r.pts.forEach((p,i)=>i?g.lineTo(X(p[0]),Z(p[1])):g.moveTo(X(p[0]),Z(p[1]))); g.stroke(); }
  for(const c of R.cities){ g.fillStyle='rgba(200,40,40,.75)'; g.beginPath(); g.arc(X(c.x),Z(c.z),Math.max(4,c.R*k),0,7); g.fill(); g.fillStyle='#fff'; g.font='15px sans-serif'; g.fillText(c.kind,X(c.x)+6,Z(c.z)-6); }
  for(const f of R.features||[]) if(f.kind==='cave'){ g.fillStyle='#000'; g.fillRect(X(f.mouth.x)-3,Z(f.mouth.z)-3,6,6); }
  g.fillStyle='#ff0'; g.beginPath(); g.arc(X(s.x),Z(s.z),6,0,7); g.fill(); return cv.toDataURL('image/jpeg',.85); };
