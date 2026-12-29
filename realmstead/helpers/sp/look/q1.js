const E=__E, R=realmstead, c=R.cities[0], V=new THREE.Vector3(), CW=E('CROWD'), o=[];
for(const m of c.garr){ const d=Math.hypot(m.x-R.player.x,m.z-R.player.z); if(d<175) o.push({d:Math.round(d),up:m.perch!==undefined,y:+m.y.toFixed(1),vis:m.rig.g.visible,inC:CW.list.includes(m),L:m.cw&&m.cw.L,hid:m.hidden,ppl:!!m.ppl,k:m.kind,cull:m.unseen,post:m.post&&[+(m.post.x-m.x).toFixed(1),+(m.post.z-m.z).toFixed(1)]}); }
return {n:o.length,o,list:CW.list.length,pl:[R.player.x,R.player.z],cam:R.camera.position.toArray()};
