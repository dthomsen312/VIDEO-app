// your own hands: await __hand(tool,{t,n,k,yaw,pitch,lv}) : k = seconds into a blow (none: at rest)
window.__hand=async(tool,o)=>{ const R=realmstead,P=R.player,E=__E; o=o||{}; R.INTRO.on=false; if(o.t!==undefined) R.setTime(Math.floor(R.time)+o.t); { const w=R.weather; w.kind='clear'; w.until=R.time+1; w.amt=0; }
  if(window.__hx===undefined){ window.__hx=P.x; window.__hz=P.z; } const x=o.x!==undefined?o.x:__hx, z=o.z!==undefined?o.z:__hz, y=o.y!==undefined?o.y:R.floorAt(x,1e3,z)+0.02, yaw=o.yaw||0, pitch=o.pitch!==undefined?o.pitch:0.38; E('CAMV').always=true;
  const inv=E('inv'); if(tool!=='hand') inv[tool]=o.lv||1; P.build=null; P.sel=E('TOOLS').indexOf(tool);
  const pin=()=>{ Object.assign(P,{x,z,y,vx:0,vy:0,vz:0,hp:100,food:85,peakY:y,lpx:undefined}); R.cam.dist=0.01; R.cam.yaw=yaw; R.cam.pitch=pitch; };
  window.__noDraw=true; for(let i=0;i<50;i++){ pin(); __pump(1,16.7); } window.__noDraw=false; for(let i=0;i<(o.n||6);i++){ pin(); __pump(1,16.7); await new Promise(r=>setTimeout(r,2)); }
  if(o.k!==undefined){ P.swing=1; const n=Math.round(o.k*60); for(let i=0;i<n;i++){ pin(); __pump(1,16.7); } } return E('curTool')(); };
return 1;
