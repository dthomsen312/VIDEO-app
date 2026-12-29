// the arm put to a place, its elbow swung (at most `most`) to where the wrist is least bent
const E=__E,H=E('HANDS'),A=H.arms[0]; window.__most=0.6; window.__ease=[0.10,0,-0.07,0.99];   // the wrist of a closed fist: a little back, a little to the little finger's side
let s=E('handReach').toString();
if(!window.__rs) window.__rs=s; s=window.__rs;
const a="const uq=handBend(n,up,_haQ[1])"; if(s.split(a).length!==2) return 'no '+s.length;
s=s.replace(a,"{ const Y=new THREE.Vector3(0,1,0).applyQuaternion((A.nat||(A.nat=new THREE.Quaternion())).clone().invert()).applyQuaternion(hq), F=fo.clone().normalize(), g=F.angleTo(Y), m=Math.min(window.__most,Math.max(0,g-0.1)); if(m>1e-3){ const ax=new THREE.Vector3().crossVectors(F,Y).normalize(); F.applyAxisAngle(ax,m); fo.copy(F).multiplyScalar(b); E.copy(w).sub(fo); up.copy(E).sub(S).normalize().multiplyScalar(a); S.copy(E).sub(up); n.crossVectors(up,fo).normalize(); } A.E=(A.E||new THREE.Vector3()).copy(E); A.F=(A.F||new THREE.Vector3()).copy(fo).normalize(); } "+a);
E('handReach='+s);
// natural wrists: tilt back 12 degrees (+x), to the little finger 8
H.arms.forEach((A,j)=>{ const m=j?-1:1; A.nat=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(m*Math.sin(0.2),1,-Math.sin(0.14)).normalize()); });
return 'ok';
