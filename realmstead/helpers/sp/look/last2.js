window.__H2=(x,z)=>{ for(const c of realmstead.cities) for(const h of c.houses) if(Math.hypot(h.x-x,h.z-z)<3) return {h,c}; };
// stand at a place in a home's own frame and look at another place in it
window.__peek=async(h,from,to,o={})=>{ const R=realmstead,P=R.player,E=__E,[x,z]=__at2(h,from[0],from[1]),[a,b]=__at2(h,to[0],to[2]); if(o.t!==undefined) R.setTime(Math.floor(R.time)+o.t); { const w=R.weather; w.kind='clear'; w.until=R.time+1; w.amt=0; }
  const y=o.y!==undefined?h.y+o.y:R.floorAt(x,h.y+1,z)+0.02, yaw=Math.atan2(a-x,b-z), pitch=Math.atan2(y+1.82-(h.y+to[1]),Math.hypot(a-x,b-z))+0.35; E('CAMV').always=!o.third; if(o.third) E('CAMV').fp=false; R.INTRO.on=false; window.__noDraw=true;
  const pin=()=>{ Object.assign(P,{x,z,y,vx:0,vy:0,vz:0,hp:100,food:85,peakY:y,lpx:undefined,face:yaw}); R.cam.dist=o.third||0.01; R.cam.yaw=yaw; R.cam.pitch=o.pitch||pitch; };
  for(let i=0;i<(o.w||80);i++){ pin(); __pump(1,16.7); if(i%10===9) await new Promise(r=>setTimeout(r,4)); } window.__noDraw=false; for(let i=0;i<(o.n||10);i++){ pin(); __pump(1,16.7); await new Promise(r=>setTimeout(r,2)); } return [x,y,z].map(v=>+v.toFixed(1)); };
return 1;
