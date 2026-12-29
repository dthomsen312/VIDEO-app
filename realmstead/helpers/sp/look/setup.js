const R=realmstead, P=R.player; window.__sky=d=>{ R.setTime(Math.floor(R.time)+d); const w=R.weather; w.kind='clear'; w.until=R.time+1; w.amt=0; };
window.__sw=()=>({work:100,trade:0,land:0,service:0,war:0,renown:0}); __sky(0.27);
const c=R.cities.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).find(c=>c.t&&c.t.fac&&c.kind!=='village'); window.__c=c;
window.__go=(x,z,y)=>{ P.x=x; P.z=z; P.y=y===undefined?R.groundAt(x,z)+0.02:y; P.vx=P.vz=P.vy=0; };
window.__cam=(dist,pitch,yaw)=>{ R.cam.dist=dist; R.cam.pitch=pitch; R.cam.yaw=yaw; };
window.__settle=async(n=40)=>{ for(let i=0;i<n;i++){ P.hp=100; P.food=90; __pump(1,16.7); if(i%25===0) await new Promise(r=>setTimeout(r,0)); } };
__go(c.x+6,c.z+6); await __settle(260); document.getElementById('hud').classList.remove('wait');
const L=__E('shopList')(c); window.__L=L; return {c:c.name,kind:c.kind,n:c.houses.length,shops:L.map(s=>s.kind+(s.stall?'*':'')).join(' '),houses:c.houses.slice(0,40).map(h=>[h.style,h.shop||'',h.fl])};
