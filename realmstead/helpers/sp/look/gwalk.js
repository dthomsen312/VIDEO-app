const R=realmstead,E=__E,P=R.player, c=R.cities.filter(c=>c.K&&c.K.wallH).sort((a,b)=>a.R-b.R)[0], a=c.arches[0], T=c.wallY+c.K.wallH, at=(u,v)=>[a.x+Math.cos(a.ry)*u+Math.sin(a.ry)*v,a.z-Math.sin(a.ry)*u+Math.cos(a.ry)*v], out={};
window.__noDraw=true; E('CAMV').always=false; E('CAMV').fp=false;
for(const [k,v] of [['out',6],['in',-6]]){ const p=at(0,-0.15), q=at(0,v); Object.assign(P,{x:p[0],y:T+0.02,z:p[1],vx:0,vy:0,vz:0,peakY:T,lpx:undefined,hp:100,food:100}); R.step(3,1/60); R.keys.KeyW=true; const L=[]; for(let i=0;i<120;i++){ R.cam.yaw=Math.atan2(q[0]-P.x,q[1]-P.z); R.step(1,1/60); if(i%12===0) L.push([((P.x-a.x)*Math.sin(a.ry)+(P.z-a.z)*Math.cos(a.ry)).toFixed(2),(P.y-T).toFixed(2)].join('/')); } R.keys.KeyW=false; out[k]=L.join(' '); }
return out;
