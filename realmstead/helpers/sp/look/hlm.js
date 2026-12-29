const E=window.__E, R=realmstead;
{ const by=E('facById'); by.you_t={id:'you_t',name:'Yours',color:'#3f86e0',res:{},grudges:{}}; by.pal_t={id:'pal_t',name:'A',color:'#5a9a3c',res:{},grudges:{}}; }
window.__hl=[];
// a row of soldiers of each land before you at (x,z), dist metres off, facing you
window.__row=async(x,z,yaw,o={})=>{ const P=R.player; for(const m of window.__hl){ m.dead=true; if(m.rig) R.scene.remove(m.rig.g); const i=R.mobs.indexOf(m); if(i>=0) R.mobs.splice(i,1); } window.__hl=[];
  const L=o.L||['dom','vael','sun','hollow','you_t','pal_t'], d=o.d||4, w=o.w||1.1; P.x=x; P.z=z; P.y=E('floorAt')(x,500,z); const fx=Math.sin(yaw), fz=Math.cos(yaw);
  L.forEach((f,i)=>{ const s=(i-(L.length-1)/2)*w, mx=x+fx*d+fz*s, mz=z+fz*d-fx*s; const m=o.folk&&i%2?E('makeCitizen')(R.cities[0],['merchant','smith','farmer','baker'][i%4],f,mx,mz,null):R.spawnUnit('soldier',f,mx,mz,'garrison',Object.assign({post:{x:mx,z:mz,face:yaw+Math.PI+(o.turn||0)}},o.x||{})); m.x=mx; m.z=mz; m.y=R.groundAt(mx,mz); m.face=m.faceS=yaw+Math.PI+(o.turn||0); window.__hl.push(m); });
  await __settle(4); return __eye(x,P.y,z,x+fx*d,R.groundAt(x+fx*d,z+fz*d)+(o.up||1.55),z+fz*d,{t:o.t||0.25,n:o.n||60}); };
// a town's garrison seen from d metres outside its wall, on the side a
window.__gar=async(ci,a,d,o={})=>{ const c=R.cities[ci], F=E('facById')[c.t.fac], P=R.player; F.garrison=o.g||90; E('dropGarrison')(c); E('APPEAR').all=true; const r=c.R+d, x=c.x+Math.sin(a)*r, z=c.z+Math.cos(a)*r; P.x=x; P.z=z; P.y=E('floorAt')(x,500,z); for(let k=0;k<4;k++) E('garrisonTick')(); await __settle(4); E('APPEAR').all=false; const q=await __eye(x,P.y,z,c.x,(o.y||c.h+6),c.z,{t:o.t||0.25,n:o.n||60}); return [c.garr&&c.garr.length,F.id,q]; };
return 1;
