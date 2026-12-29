// for every pose: how far the wrist is bent (away from its place at ease), in which way; how far the elbow
const E=__E,H=E('HANDS'),A=H.arms[0],out={}, turn=E('handTurn'), reach=E('handReach'), D=180/Math.PI;
const meas=(p,z,y)=>{ A.p.set(...p); turn(z,y,A.q); reach(A); const e=new THREE.Quaternion(0.116702,0.00293,0.04477,0.992153).normalize(), q=A.h.quaternion.clone(), d=e.clone().invert().multiply(q); if(d.w<0){ d.x*=-1; d.y*=-1; d.z*=-1; d.w*=-1; }
  // the hand's long axis against the forearm's: its tilt about x (bent toward palm or back) and z (to thumb or little finger)
  const v=new THREE.Vector3(0,1,0).applyQuaternion(q), v0=new THREE.Vector3(0,1,0).applyQuaternion(e); const tw=2*Math.atan2(d.y,d.w)*D; return {bend:+(v.angleTo(v0)*D).toFixed(0), x:+(Math.atan2(v.x,v.y)*D).toFixed(0), z:+(Math.atan2(v.z,v.y)*D).toFixed(0), twist:+tw.toFixed(0)}; };
const K={rest:E('HAND_REST'),run:E('HAND_RUN')}; for(const g in K) for(const k in K[g]){ const a=K[g][k]; out[g+' '+k]=meas(a.slice(0,3),a.slice(3,6),a.slice(6,9)); }
const W=E('HAND_BLOW'); for(const k in W) W[k].forEach((a,i)=>{ if(a.length>1) out['blow '+k+i]=meas(a.slice(1,4),a.slice(4,7),a.slice(7,10)); }); window.__meas=meas; A.was=-1; return out;
