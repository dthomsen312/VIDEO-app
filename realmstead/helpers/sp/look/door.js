// pictures of doors: __door(pick, {n,u,h,a,t,pitch,look}) stands n metres out of a door (behind it: less than 0), u aside, looking at the point look=[u,v] of the doorway, the door open by a
window.__dl=()=>realmstead.cities.flatMap(c=>c.houses.filter(h=>h.kind!=='smithy'&&h.kind!=='markethall').flatMap(h=>__E('doorsOf')(h).map(d=>Object.assign(d,{_c:c}))));
window.__pick=(f,i=0)=>__dl().filter(f)[i];
window.__door=async(d,o={})=>{ const E=__E,R=realmstead,P=R.player,n=o.n===undefined?3:o.n,u=o.u||0,x=d.wx+u*d.cs+n*d.sn,z=d.wz-u*d.sn+n*d.cs; R.INTRO.on=false; E('CAMV').always=true; R.cam.dist=0.01; if(o.t!==undefined) R.setTime(Math.floor(R.time)+o.t); const w=R.weather; w.kind='clear'; w.until=R.time+9; w.amt=0;
 const y=(n<0||d.L>0)?d.wy+0.13:Math.max(R.groundAt(x,z),d.wy-1), L=o.look||[0,1.4], tx=d.wx+L[0]*d.cs, tz=d.wz-L[0]*d.sn, ty=d.wy+L[1];
 const put=()=>{ Object.assign(P,{x,z,y,vx:0,vy:0,vz:0,peakY:y,lpx:undefined,grounded:true,hp:100,food:100,warm:100,sit:null}); if(o.a!==undefined) for(const q of [d].concat(o.also||[])){ q.a=q.to=o.a; q.man=E('simT'); q.auto=0; } R.cam.yaw=Math.atan2(tx-x,tz-z); R.cam.pitch=0.35+Math.atan2(P.y+1.82-ty,Math.hypot(tx-x,tz-z)); };
 put(); window.__noDraw=true; for(let i=0;i<(o.pre||60);i++){ put(); __pump(1,16.7); if(i%10===0) await new Promise(r=>setTimeout(r,1)); } window.__noDraw=false; put(); window.__dput=put; return d.k+' '+d.h.kind+' '+(d.h.shop||'')+' '+d.h.style+' fl'+d.h.fl+' g'+d.g+' s'+d.s+' max '+d.max.toFixed(2)+' at '+Math.round(d.wx)+','+Math.round(d.wz); };
return 1;
