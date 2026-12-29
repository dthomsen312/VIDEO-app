// looking in at (or out of) a home's front window: await __win(h,{d,aside,t,in,to:[lx,ly,lz],n}); homes near you with a front window: __wins()
window.__at2=(h,lx,lz)=>{ const c=Math.cos(h.ry||0), s=Math.sin(h.ry||0); return [h.x+lx*c+lz*s,h.z-lx*s+lz*c]; };
window.__wins=(f)=>{ const R=realmstead,o=[]; for(const c of R.cities) if(!c.bare) for(const h of c.houses){ if(h.kind!=='house'||h.shop||h.hall) continue; const w=__E('homeWins')(h).front.find(q=>!q.door&&!q.shop); if(!w) continue; let ok=true; for(const d of [1.2,2.5,4]){ const [x,z]=__at2(h,w.c,h.d/2+d), L=__E('cityColsAt')(x,z); if(L&&L.some(k=>__E('colHit')(k,x,z,0.45))||Math.abs(R.floorAt(x,h.y+1,z)-h.y)>0.8) ok=false; } if(ok&&(!f||f(h,c,w))) o.push({h,c,w}); } return o; };
window.__win=async(q,o)=>{ const R=realmstead,P=R.player,E=__E,{h,w}=q; o=o||{}; const lx=w.c+(o.aside||0), lz=h.d/2+(o.in?-(o.d||1.5):(o.d||2)), T=o.to||[w.c,(w.b+w.t)/2,o.in?h.d/2+3:0], [x,z]=__at2(h,lx,lz),[a,b]=__at2(h,T[0],T[2]);
  if(o.t!==undefined) R.setTime(Math.floor(R.time)+o.t); { const w=R.weather; w.kind='clear'; w.until=R.time+1; w.amt=0; }
  const y=o.in?h.y+0.13:R.floorAt(x,h.y+1,z)+0.02, yaw=Math.atan2(a-x,b-z), pitch=Math.atan2(y+1.82-(h.y+T[1]),Math.hypot(a-x,b-z))+0.35; E('CAMV').always=true; R.INTRO.on=false; window.__noDraw=true;
  const pin=()=>{ Object.assign(P,{x,z,y,vx:0,vy:0,vz:0,hp:100,food:85,peakY:y,lpx:undefined,face:yaw}); R.cam.dist=0.01; R.cam.yaw=yaw; R.cam.pitch=pitch; };
  for(let i=0;i<(o.w||60);i++){ pin(); __pump(1,16.7); if(i%10===9) await new Promise(r=>setTimeout(r,4)); } window.__noDraw=false; for(let i=0;i<(o.n||10);i++){ pin(); __pump(1,16.7); await new Promise(r=>setTimeout(r,2)); } return 1; };
return 1;
