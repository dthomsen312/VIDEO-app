// ---- your own hands, seen through your own eyes ----
// The arms of the figure others see you as, worked out each frame to hold what you hold: where the fist is and how it is turned comes from a few
// poses (`HAND_POSE`, metres from the eye: x to the left, y up, z ahead; what is held lies along its own z, its edge at -y), and elbow and
// shoulder follow. The picture's depth has them 0.1 to 0.24 m off, however far they reach (`near`: a plane through depth, so faces still cut each other
// rightly): nearer than any wall you can stand against, and cut off by the lens only 0.1 m from it, where nothing of them is on the screen. Their
// shade is taken 0.7 m toward the sun, clear of your own body, which casts your shadow though it is not drawn (SHP.me).
const HANDS={on:true,g:null,body:null,of:null,arms:[],tools:{},tool:null,name:'',k:0,t:-1,sw:0,kind:'',keys:null,n:0,ph:0,sp:0,run:0,amp:0,yaw:0,pit:0,sx:0,sy:0,dip:0,fall:0,px:0,pz:0,air:false,still:false,warm:false,lens:{value:1},near:{value:new THREE.Vector2(0.173,0.1173)},SC:0.92,uv:[0,0]};
// at rest, running, and in a blow: [seconds, fist x,y,z, along what is held x,y,z, from the fist toward the wrist x,y,z]
const HAND_REST={
  hatchet:[-0.24,-0.25,0.44, 0.16,0.92,0.36, -0.1,0.33,-0.94],
  pickaxe:[-0.24,-0.26,0.44, 0.16,0.90,0.40, -0.1,0.36,-0.93],
  sword:[-0.27,-0.26,0.45, 0.09,0.82,0.57, -0.2,0.5,-0.84],
  shovel:[-0.20,-0.26,0.32, 0.55,0.16,0.80, 0.4,-0.85,0.2],
  hand:[-0.24,-0.62,0.26, 0.3,0.95,0, 0,0,-1] };
const HAND_RUN={
  hatchet:[-0.25,-0.31,0.40, 0.45,0.72,0.52, -0.3,0.55,-0.78],
  pickaxe:[-0.25,-0.32,0.40, 0.45,0.70,0.55, -0.3,0.55,-0.78],
  sword:[-0.27,-0.32,0.38, 0.62,0.62,0.48, -0.4,0.6,-0.7],
  shovel:[-0.21,-0.31,0.30, 0.66,0.28,0.70, 0.4,-0.85,0.35] };
const HAND_BLOW={
  hatchet:[[0.05,-0.21,-0.07,0.33, 0.04,0.80,-0.60, -0.1,-0.6,-0.79],[0.11,-0.11,-0.22,0.54, 0.20,0.60,0.77, -0.15,0.78,-0.6],[0.17,-0.11,-0.25,0.53, 0.20,0.55,0.81, -0.15,0.81,-0.56],[0.41]],
  pickaxe:[[0.06,-0.19,-0.03,0.32, 0.03,0.72,-0.69, -0.1,-0.69,-0.71],[0.12,-0.11,-0.22,0.54, 0.19,0.60,0.78, -0.15,0.78,-0.6],[0.18,-0.11,-0.25,0.53, 0.19,0.55,0.81, -0.15,0.81,-0.56],[0.41]],
  sword:[[0.05,-0.30,-0.09,0.36, -0.35,0.85,-0.38, -0.5,-0.4,-0.76],[0.10,-0.06,-0.20,0.50, 0.05,0.55,0.83, -0.8,0.4,-0.3],[0.16,0.10,-0.28,0.46, 0.70,0.35,0.62, -0.5,0.7,-0.5],[0.41]],
  back:[[0.06,0.10,-0.17,0.42, 0.86,0.46,-0.20, 0.35,-0.75,-0.55],[0.11,0.02,-0.20,0.50, 0.20,0.60,0.77, 0.5,0.4,-0.7],[0.17,-0.27,-0.24,0.45, -0.60,0.40,0.70, 0.4,0.7,-0.4],[0.41]],
  shovel:[[0.09,-0.13,-0.28,0.40, 0.15,0.12,0.98, 0.3,-0.8,-0.3],[0.18,-0.16,-0.21,0.36, 0.44,0.24,0.87, 0.35,-0.85,0.1],[0.33]],
  fist:[[0.08,-0.08,-0.14,0.56, 0.35,0.93,-0.1, 0.05,0.05,-1],[0.12,-0.08,-0.15,0.55, 0.35,0.93,-0.1, 0.05,0.05,-1],[0.36]],
  grab:[[0.10,-0.10,-0.18,0.56, 0.80,0.58,0.1, 0.1,0.25,-0.96],[0.20,-0.11,-0.20,0.52, 0.80,0.58,0.1, 0.1,0.25,-0.96],[0.41]] };
// how far out along the haft the other hand holds it, and how that hand is turned
const HAND_TWO={shovel:[0.30, 0.75,-0.1,-0.65]}, HAND_POLE=[-0.75,-0.65,-0.1];
// the right hand closed round a handle (the left is its mirror): where the middle of the handle lies from the wrist and how it is turned there, slantwise
// over the palm, and the joints of every finger, worked out from the hand's own shape round a haft of 26 by 31 mm: each finger against it, the thumb over
// them. (Before edits171 what you held ran through the palm, behind the thumb, and the fingers were curled round nothing beside it.)
const HAND_GRIP={o:[-0.0294,0.0835,0],q:[-0.0107,0.1611,0.9869,-0.0017],f:{index:[[0.4912,-0.5963,0.3801,0.5087],[0.5974,0,0,0.8019],[0.3321,0,0,0.9433]],middle:[[0.5245,-0.5088,0.491,0.4742],[0.5918,0,0,0.8061],[0.3432,0,0,0.9392]],ring:[[0.529,-0.4309,0.5607,0.4692],[0.5324,0,0,0.8465],[0.3493,0,0,0.937]],pinky:[[0.4198,-0.4842,0.5153,0.569],[0.581,0,0,0.8139],[0.333,0,0,0.9429]],thumb:[[0.4375,-0.8917,-0.1155,0.0023],[0.2716,-0.0235,0.0066,0.9621],[0.6992,0.0003,0.0005,0.715]]}}, HAND_ELBOW=0.75;
const _haV=Array.from({length:11},()=>new THREE.Vector3()), _haQ=Array.from({length:7},()=>new THREE.Quaternion()), _haM=new THREE.Matrix4(), HAND_TURN=new THREE.Quaternion(0,1,0,0);
function handTurn(z,y,out){ const Z=_haV[0].set(z[0],z[1],z[2]).normalize(), Y=_haV[1].set(y[0],y[1],y[2]); Y.addScaledVector(Z,-Y.dot(Z)).normalize(); const X=_haV[2].crossVectors(Y,Z); return out.setFromRotationMatrix(_haM.makeBasis(X,Y,Z)); }
function handAt(a,i){ return {p:new THREE.Vector3(a[i],a[i+1],a[i+2]),q:handTurn(a.slice(i+3,i+6),a.slice(i+6,i+9),new THREE.Quaternion())}; }
function handPoses(){ const H=HANDS; H.rest={}; H.fast={}; H.blow={}; for(const k in HAND_REST) H.rest[k]=handAt(HAND_REST[k],0); for(const k in HAND_RUN) H.fast[k]=handAt(HAND_RUN[k],0);
  for(const k in HAND_BLOW) H.blow[k]=HAND_BLOW[k].map(a=>a.length>1?Object.assign(handAt(a,1),{t:a[0]}):{t:a[0]}); }
// the same shading as on others' clothes and gear, lit by the place you stand in, drawn close (see above); opacity 0.36 tells the picture's gathering that it
// is fixed to the lens (fxTAA)
function handShader(sh){ sh.uniforms.uNear=HANDS.near; sh.uniforms.uSunD=TEXU.uSunD; sh.vertexShader='uniform vec2 uNear;\nuniform vec3 uSunD;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#ifdef USE_SHADOWMAP\nworldPosition.xyz+=uSunD*0.7;\n#endif\ngl_Position.z=uNear.x*gl_Position.w-uNear.y;'); }
function handMats(){ const H=HANDS; if(!H.toolMat){ const M=H.toolMat=toonMat({vertexColors:true,opacity:0.36}); M.onBeforeCompile=sh=>{ clayShader(sh); roomShader(sh); metalShader(sh); handShader(sh); }; M.customProgramCacheKey=()=>'handTool'; } return H.toolMat; }
function handsMake(){ const H=HANDS; if(H.g) return true; if(!H.on||!pplInit()) return false; const B=PEOPLE.bodies.ranger_m, C=PEOPLE.clips.Idle_Loop; if(!B||!C) return false;
  // which arm each corner belongs to, by the bones that bear it, and the body's faces cut down to the arms
  const G=B.geo, J=G.attributes.skinIndex.array, W=G.attributes.skinWeight.array, I=G.index.array, nv=G.attributes.position.count, of=new Uint8Array(nv), side=B.names.map(n=>/^(upperarm|lowerarm|hand|index|middle|ring|pinky|thumb)/.test(n)?(n.endsWith('_r')?1:2):0);
  for(let v=0;v<nv;v++){ let r=0, l=0; for(let k=0;k<4;k++){ const s=side[J[v*4+k]]; if(s===1) r+=W[v*4+k]; else if(s===2) l+=W[v*4+k]; } of[v]=r>140?1:l>140?2:0; }
  // (a corner by the shoulder hangs partly by the collarbone, which stays with the body, far over your head: an arm here hangs by its own bones alone)
  const w2=new W.constructor(W.length); for(let v=0;v<nv;v++){ const s=of[v]; if(!s) continue; let t=0, big=-1; for(let k=0;k<4;k++) if(side[J[v*4+k]]===s){ t+=W[v*4+k]; if(big<0||W[v*4+k]>W[v*4+big]) big=k; } let u=255; for(let k=0;k<4;k++) if(side[J[v*4+k]]===s){ const q=Math.round(W[v*4+k]*255/t); w2[v*4+k]=q; u-=q; } w2[v*4+big]+=u; }
  const bones=B.names.map((n,i)=>{ const b=new THREE.Bone(), r=B.rest[i]; b.name=n; b.position.set(r[0],r[1],r[2]); b.quaternion.set(r[3],r[4],r[5],r[6]); b.scale.set(r[7],r[8],r[9]); return b; });
  const g=new THREE.Group(), body=new THREE.Group(), top=new THREE.Group(); g.add(body); body.add(top); body.scale.setScalar(H.SC); B.arm.decompose(top.position,top.quaternion,top.scale); bones.forEach((b,i)=>{ if(B.par[i]>=0) bones[B.par[i]].add(b); else top.add(b); });
  H.mats=B.groups.map((q,i)=>{ const m=toonMat({skinning:true,map:B.texs[i],opacity:0.36}); m.onBeforeCompile=sh=>{ clayShader(sh); roomShader(sh); handShader(sh); sh.fragmentShader=pplPlain(sh.fragmentShader); }; m.customProgramCacheKey=()=>'handArm'; return m; });
  const WA=new THREE.BufferAttribute(w2,4,G.attributes.skinWeight.normalized), sk=new THREE.Skeleton(bones,B.ibm), meshes=[1,2].map(s=>{ const ix=[], geo=new THREE.BufferGeometry(); for(const a in G.attributes) geo.setAttribute(a,G.attributes[a]); geo.setAttribute('skinWeight',WA);
    B.groups.forEach((q,i)=>{ const a=ix.length; for(let t=q.s;t<q.s+q.c;t+=3) if(of[I[t]]===s&&of[I[t+1]]===s&&of[I[t+2]]===s) ix.push(I[t],I[t+1],I[t+2]); if(ix.length>a) geo.addGroup(a,ix.length-a,i); });
    geo.setIndex(ix); geo.boundingSphere=G.boundingSphere; const m=new THREE.SkinnedMesh(geo,H.mats); m.frustumCulled=false; m.receiveShadow=true; m.renderOrder=-9; body.add(m); m.bind(sk,new THREE.Matrix4()); return m; });
  // the body at ease: where each joint is and how it is turned (the first moment of the standing motion), and the fingers closed and open
  const mx=new THREE.AnimationMixer(body), A=mx.clipAction(C); A.play(); mx.setTime(0); const ease=bones.map(b=>[b.position.clone(),b.quaternion.clone().normalize()]); A.stop(); mx.uncacheRoot(body);
  bones.forEach((b,i)=>{ b.position.copy(ease[i][0]); b.quaternion.copy(ease[i][1]); });   // (an action stopped puts its bones back as they were made)
  const Q=[], P=[], id=n=>B.idx[n]; bones.forEach((b,i)=>{ const u=B.par[i]; Q[i]=u>=0?Q[u].clone().multiply(b.quaternion):b.quaternion.clone(); P[i]=u>=0?b.position.clone().applyQuaternion(Q[u]).add(P[u]):b.position.clone(); });
  H.arms=['r','l'].map((s,j)=>{ const u=bones[id('upperarm_'+s)], l=bones[id('lowerarm_'+s)], h=bones[id('hand_'+s)], c=id('clavicle_'+s), hr=new THREE.Object3D(), m=j?-1:1, GR=HAND_GRIP, held=a=>new THREE.Quaternion(a[0],a[1]*m,a[2]*m,a[3]).normalize(); hr.quaternion.copy(held(GR.q)); hr.position.set(GR.o[0]*m,GR.o[1],GR.o[2]); hr.scale.setScalar(1/H.SC); h.add(hr);
    return {s:j,on:false,u,l,h,hr,q0:hr.quaternion.clone().invert(),o:hr.position.clone(),nat:new THREE.Vector3(-0.2*m,1,0.14).normalize(),grip:true,mesh:meshes[j],cq:Q[c].clone().invert(),cp:P[c].clone(),a:l.position.length(),b:h.position.length(),S:new THREE.Vector3(j?0.21:-0.21,-0.46,-0.06),p:new THREE.Vector3(),q:new THREE.Quaternion(),pole:new THREE.Vector3((j?-1:1)*HAND_POLE[0],HAND_POLE[1],HAND_POLE[2]),open:0,was:-1,
      fing:B.names.map((n,i)=>i).filter(i=>/^(index|middle|ring|pinky|thumb)/.test(B.names[i])&&B.names[i].endsWith('_'+s)).map(i=>{ const w=B.names[i].split('_'), g=GR.f[w[0]][+w[1]-1]; return {b:bones[i],q0:g?held(g):bones[i].quaternion.clone(),qe:bones[i].quaternion.clone(),q1:new THREE.Quaternion(B.rest[i][3],B.rest[i][4],B.rest[i][5],B.rest[i][6]).normalize()}; })}; });
  H.g=g; H.body=body; H.meshes=meshes; g.visible=false; scene.add(g); handPoses(); handMats(); return true; }
// (edits174) your own sword, seen from your own eyes: its blade a fifth shorter and an eighth slimmer than the one others see you bear (its hilt the same, for the
// fist that is closed round it), so that all of it is in the picture, to its point
function handSword(){ const g=armGeo('sword').clone(), p=g.attributes.position, z0=0.066; for(let i=0;i<p.count;i++){ const z=p.getZ(i); if(z<=0.038) continue; const k=1-0.12*smooth(0.038,z0,z); p.setXYZ(i,p.getX(i),p.getY(i)*k,z<=z0?z:z0+(z-z0)*0.8); } g.boundingBox=null; g.computeBoundingSphere(); return g; }
// what you hold, made when first held
function handTool(k){ const H=HANDS; let m=H.tools[k]; if(!m){ m=H.tools[k]=new THREE.Mesh(k==='sword'?handSword():armGeo(k),handMats()); m.receiveShadow=true; m.frustumCulled=false; m.renderOrder=-10; m.visible=false; H.arms[0].hr.add(m); } return m; }
// an arm put to a place: the fist's middle at A.p, turned as A.q; the shoulder comes along when the reach is longer than the arm (it is never seen)
function handReach(A){ const hq=_haQ[0].copy(A.q).multiply(A.q0), S=_haV[0].copy(A.S), w=_haV[1].copy(A.o).applyQuaternion(hq).negate().add(A.p), d=_haV[2].copy(w).sub(S), a=A.a, b=A.b, far=(a+b)*0.985; let D=d.length(); d.divideScalar(D); if(D>far){ S.addScaledVector(d,D-far); D=far; }
  const x=(a*a-b*b+D*D)/(2*D), k=Math.sqrt(Math.max(0,a*a-x*x)), pl=_haV[3].copy(A.pole).addScaledVector(d,-A.pole.dot(d)).normalize(), E=_haV[4].copy(S).addScaledVector(d,x).addScaledVector(pl,k), up=_haV[5].copy(E).sub(S), fo=_haV[6].copy(w).sub(E), n=_haV[7].crossVectors(up,fo).normalize();
  // the forearm swings to where the hand points, so that the wrist bends as little as may be, but its elbow never up into view; the shoulder comes along
  const Y=_haV[8].copy(A.nat).applyQuaternion(hq), g=fo.angleTo(Y); if(g>0.1){ const ax=_haV[9].crossVectors(fo,Y).normalize(), F=_haV[10].copy(fo); let m=Math.min(HAND_ELBOW,g-0.1); for(let i=0;i<8;i++,m*=0.8){ fo.copy(F).applyAxisAngle(ax,m); E.copy(w).sub(fo); if(E.y<-0.02-0.56*Math.max(E.z,0.1)||E.z<0.08) break; }
    up.copy(E).sub(S).setLength(a); S.copy(E).sub(up); n.crossVectors(up,fo).normalize(); }
  const uq=handBend(n,up,_haQ[1]), l0=handBend(n,fo,_haQ[2]), rel=_haQ[3].copy(l0).invert().multiply(hq); let t=2*Math.atan2(rel.y,rel.w); if(t>Math.PI) t-=2*Math.PI; if(t<-Math.PI) t+=2*Math.PI; const lq=_haQ[4].setFromAxisAngle(_haV[8].set(0,1,0),t*0.5).premultiply(l0);
  A.u.position.copy(S).sub(A.cp).applyQuaternion(A.cq); A.u.quaternion.copy(A.cq).multiply(uq); A.l.quaternion.copy(uq).invert().multiply(lq); A.h.quaternion.copy(lq).invert().multiply(hq);
  const was=A.open+(A.grip?2:0); if(A.was!==was){ A.was=was; for(const f of A.fing) f.b.quaternion.copy(A.grip?f.q0:f.qe).slerp(f.q1,A.open); } }
function handBend(x,y,out){ const Y=_haV[8].copy(y).normalize(), a=x.x, b=x.y, c=x.z, k=a*Y.x+b*Y.y+c*Y.z; let X0=a-Y.x*k, X1=b-Y.y*k, X2=c-Y.z*k; const L=Math.hypot(X0,X1,X2)||1; X0/=L; X1/=L; X2/=L; const e=_haM.elements; e[0]=X0; e[1]=X1; e[2]=X2; e[3]=0; e[4]=Y.x; e[5]=Y.y; e[6]=Y.z; e[7]=0; e[8]=X1*Y.z-X2*Y.y; e[9]=X2*Y.x-X0*Y.z; e[10]=X0*Y.y-X1*Y.x; e[11]=0; e[12]=e[13]=e[14]=0; e[15]=1; return out.setFromRotationMatrix(_haM); }
// where a blow has got to: from rest through its moments and home again
function handKey(K,t,rest,p,q){ let i=0; while(i<K.length-1&&t>=K[i].t) i++; const b=K[i], a=i?K[i-1]:null, t0=a?a.t:0, u=clamp((t-t0)/(b.t-t0),0,1), e=u*u*(3-2*u), A=a||rest, Z=b.p?b:rest; p.lerpVectors(A.p,Z.p,e); q.copy(A.q).slerp(Z.q,e); }
const HAND_OPEN=[[0.13,0.09,-0.20,0.55, -0.9,0.35,0.2, -0.1,0.35,-0.93],[0.26,0.09,-0.12,0.50, -0.9,0.35,0.2, -0.1,0.2,-0.97],[0.46]];
function handsTick(dt){ const H=HANDS, P=player; dt=Math.min(dt||0.016,0.05);
  const eyes=H.warm||(H.on&&running&&P&&P.alive!==false&&FPK>0.55&&!BM.open&&!INTRO.on); if(!eyes){ if(H.g) H.g.visible=false; H.k=0; H.t=-1; H.sw=P?P.swing:0; H.yaw=cam.yaw; H.pit=cam.pitch; return; }
  if(!H.g&&!handsMake()) return; const R=P.rig; if(H.of!==R&&R&&Array.isArray(R.mat)){ H.of=R; H.mats.forEach((m,i)=>{ if(R.mat[i]) m.color.copy(R.mat[i].color); }); }
  // what is held: put away before the next is taken up, and while your hands are needed elsewhere
  const busy=!!(P.build||P.swimming||P.climbing||P.gliding||P.riding||P.sit||P.boat), it=busy?'':curTool(), want=it==='hand'?'':it==='pickaxe'&&(inv.pickaxe||0)>=2?'ipick':it;
  if(want!==H.name){ H.k-=dt*7; if(H.k<=0){ H.k=0; H.name=want; if(H.tool) H.tool.visible=false; H.tool=want?handTool(want):null; if(H.tool) H.tool.visible=true; } } else if(H.k<1) H.k=Math.min(1,H.k+dt*4.5);
  if(H.warm){ H.k=1; }
  const name=H.name==='ipick'?'pickaxe':H.name||'hand', rest=H.rest[name];
  // a blow begins
  if(P.swing>H.sw+0.05&&!busy){ const shot=R&&R.shotClip; H.t=0; H.kind=shot?'open':name==='sword'?(H.n++%2?'back':'sword'):name==='hand'?(P.hitK==='obj'?'grab':'fist'):name; if(H.kind==='fist'||H.kind==='grab') H.n++; H.left=H.kind==='open'||(H.kind==='fist'&&H.n%2===0); } H.sw=P.swing; if(H.t>=0) H.t+=dt;
  const K=H.kind==='open'?H.reach||(H.reach=HAND_OPEN.map(a=>a.length>1?Object.assign(handAt(a,1),{t:a[0]}):{t:a[0]})):H.blow[H.kind], on=H.t>=0&&K&&H.t<K[K.length-1].t; if(H.t>=0&&!on) H.t=-1;
  // how you go: a step to a side and back, lower and quicker the faster; the lag of a hand behind a turning head; the give on landing
  const mv=Math.hypot(P.x-H.px,P.z-H.pz), v=mv<3?mv/dt:0; H.px=P.x; H.pz=P.z; H.sp+=(Math.min(v,12)-H.sp)*Math.min(1,dt*9); const go=P.grounded!==false&&H.sp>0.4, quick=go&&(keys.ShiftLeft||keys.ShiftRight)&&P.moving; if(go&&mv<3) H.ph+=mv*Math.PI/(quick?1.45:1.05);
  H.amp+=((go?Math.min(1.25,0.35+H.sp/6):0)-H.amp)*Math.min(1,dt*8); H.run+=((quick&&!on?1:0)-H.run)*Math.min(1,dt*(on?18:7));
  let dy=cam.yaw-H.yaw, dp=cam.pitch-H.pit; H.yaw=cam.yaw; H.pit=cam.pitch; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); if(Math.abs(dy)>0.6) dy=0; const e=1-Math.exp(-dt*11); H.sx+=(clamp(dy/dt*0.016,-0.05,0.05)-H.sx)*e; H.sy+=(clamp(dp/dt*0.013,-0.035,0.035)-H.sy)*e;
  if(P.grounded===false){ H.air=true; H.fall=Math.max(H.fall,-(P.vy||0)); } else if(H.air){ H.air=false; H.dip=Math.min(0.07,H.fall*0.007); H.fall=0; } H.dip*=Math.exp(-dt*8); const lift=P.grounded===false?clamp((P.vy||0)*-0.004,-0.03,0.03):0;
  const tm=performance.now()/1000, br=H.still?0:1, s=Math.sin(H.ph), c=Math.cos(H.ph*2), hid=1-H.k*H.k*(3-2*H.k), B=H.body;
  if(H.still){ H.sx=H.sy=H.dip=0; }
  B.position.set(-s*0.013*H.amp+H.sx,(c-1)*0.0065*H.amp+H.sy-H.dip+lift+br*Math.sin(tm*1.5)*0.0022,0); B.rotation.set((c-1)*0.006*H.amp-H.sy*0.8,H.sx*0.9,-s*0.012*H.amp+H.sx*0.6);
  // the fists
  const A=H.arms[0], L=H.arms[1], f=1-Math.exp(-dt*(on?60:16)), p=_haV[5], q=_haQ[5], r0=H.sway||(H.sway={p:new THREE.Vector3(),q:new THREE.Quaternion()}); r0.p.copy(rest.p); r0.q.copy(rest.q); const fa=H.fast[name]; if(fa&&H.run>0.01){ r0.p.lerp(fa.p,H.run); r0.q.slerp(fa.q,H.run); }
  const mine=on&&!H.left; if(mine) handKey(K,H.t,r0,p,q); else { p.copy(r0.p); q.copy(r0.q); } if(!A.on||H.k<0.05){ A.p.copy(p); A.q.copy(q); } else { A.p.lerp(p,f); A.q.slerp(q,f); }
  A.on=!!H.name||(mine||A.p.y>-0.55); const y0=A.p.y; if(hid>0&&H.name) A.p.y-=hid*0.45; A.open=H.kind==='grab'&&on?0.75*(1-smooth(0.08,0.2,H.t)):0; A.grip=!!H.name; if(A.on) handReach(A); A.mesh.visible=A.on; A.p.y=y0;
  const two=HAND_TWO[name], z=_haV[6];
  if(two){ z.set(0,0,1).applyQuaternion(A.q); L.p.copy(A.p).addScaledVector(z,two[0]/H.SC); L.p.y-=hid*0.45; handTurn([z.x,z.y,z.z],[two[1],two[2],two[3]],L.q); L.on=true; L.open=0; L.grip=true; }
  else if(on&&H.left){ L.grip=false; if(H.kind==='open'){ const o=H.lo||(H.lo={p:new THREE.Vector3(0.24,-0.62,0.26),q:handTurn([-0.9,0.35,0.2],[0,0.2,-1],new THREE.Quaternion())}); handKey(K,H.t,o,L.p,L.q); L.open=0.7*(1-smooth(0.1,0.24,H.t)); } else { handKey(K,H.t,r0,L.p,L.q); L.p.x*=-1; L.q.set(L.q.x,-L.q.y,-L.q.z,L.q.w); L.open=0; } L.on=true; }
  else L.on=false; if(L.on) handReach(L); L.mesh.visible=L.on;
  H.g.position.copy(camera.position); H.g.quaternion.copy(camera.quaternion).multiply(HAND_TURN); H.g.visible=A.on||L.on; if(H.warm){ H.g.visible=true; for(const m of H.meshes) m.visible=true; }
  // how far they went on the screen since the last picture, for its gathering; in a blow each picture stands for itself
  z.copy(A.on?A.p:L.p).multiplyScalar(H.SC).applyEuler(B.rotation).add(B.position); const kx=0.5/(Math.tan(camera.fov*Math.PI/360)*Math.max(0.15,z.z)), ux=-z.x*kx/camera.aspect, uy=z.y*kx, T=fxTAA.uniforms, mvd=Math.hypot(ux-H.uv[0],uy-H.uv[1]); T.lensV.value.set(clamp(H.uv[0]-ux,-0.05,0.05),clamp(H.uv[1]-uy,-0.05,0.05)); T.lens.value=1-smooth(0.004,0.02,mvd); H.uv[0]=ux; H.uv[1]=uy; }
// (made and drawn once behind the loading card)
function handsWarm(on){ const H=HANDS; if(!handsMake()) return; H.warm=on; if(on) for(const k of ['hatchet','pickaxe','ipick','sword','shovel']) handTool(k).visible=true; else { for(const k in H.tools) H.tools[k].visible=false; if(H.tool) H.tool.visible=true; H.g.visible=false; } for(const m of H.meshes) m.visible=true; }
