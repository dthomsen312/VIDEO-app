const R=realmstead,E=__E,H=E('HANDS'); await __hand('sword',{t:0.25,yaw:2.2}); H.still=true; __pump(3,16.7); H.g.updateMatrixWorld(true);
const m=H.meshes[0], g=m.geometry, sk=m.skeleton, B=E('PEOPLE').bodies.ranger_m, P=g.attributes.position, J=g.attributes.skinIndex, W=g.attributes.skinWeight, ix=g.index.array, hr=H.arms[0].hr; sk.update();
const inv=new THREE.Matrix4().copy(hr.matrixWorld).invert(), v=new THREE.Vector3(), used=new Map(), V=[], I=[];
const nm=B.names, fin=i=>/^(hand|index|middle|ring|pinky|thumb)/.test(nm[i])&&nm[i].endsWith('_r');
const M4s=sk.boneMatrices, q0=new THREE.Vector3(), mm=new THREE.Matrix4(), wn=W.normalized?255:1, gw=(i,k)=>W.array[i*4+k]/wn; const skin=(i,o)=>{ const x=P.getX(i),y=P.getY(i),z=P.getZ(i); o.set(0,0,0); for(let k=0;k<4;k++){ const w=gw(i,k); if(!w) continue; mm.fromArray(M4s,J.array[i*4+k]*16); q0.set(x,y,z).applyMatrix4(mm); o.addScaledVector(q0,w); } return o; };
const bone=i=>{ let b=0,w=-1; for(let k=0;k<4;k++){ const q=[W.getX(i),W.getY(i),W.getZ(i),W.getW(i)][k], j=[J.getX(i),J.getY(i),J.getZ(i),J.getW(i)][k]; if(q>w){ w=q; b=j; } } return b; };
for(let t=0;t<ix.length;t+=3){ const T=[ix[t],ix[t+1],ix[t+2]]; if(!T.some(i=>fin(bone(i)))) continue; const q=T.map(i=>{ let k=used.get(i); if(k===undefined){ skin(i,v); v.applyMatrix4(inv); k=V.length; used.set(i,k); V.push([+v.x.toFixed(4),+v.y.toFixed(4),+v.z.toFixed(4),nm[bone(i)]]); } return k; }); I.push(q); }
const tool=H.tool.geometry, tp=tool.attributes.position, TV=[]; for(let i=0;i<tp.count;i++) if(tp.getZ(i)<0.2) TV.push([+tp.getX(i).toFixed(4),+tp.getY(i).toFixed(4),+tp.getZ(i).toFixed(4)]);
const joints={}; nm.forEach((n,i)=>{ if(fin(i)){ const b=sk.bones[i]; const p=new THREE.Vector3().setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv); joints[n]=p.toArray().map(q=>+q.toFixed(4)); } });
return {V,I,TV,joints,grp:g.groups};
