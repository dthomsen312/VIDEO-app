// ================= the light lies on the thing itself; the woods make way; a felled tree fits its stump (edits215) =================
// (the owner, 31 December, five pictures and one word, "fix": the light on an oak lay on a square of forest floor beside it, a trunk near
// the camera was drawn as a screen of dots, and a felled tree stood on its stump as a thin dark pole)

// ---- what of the woods stands between the camera and you ----
// Leaves that hang in the line of sight are not drawn, and a trunk that stands in it is drawn as glass: the woods leave it out (makeFlora:
// seeTrunk) and it is laid over the finished picture by itself. All of it follows from where the camera and you are: nothing fades by the
// clock, there is no pattern of dots, the woods are not laid out anew for it, and a tree keeps its shadow.
const WGLS={mat:makeFlora(true),m:{},cap:12};
function glassMesh(g){ const m=new THREE.InstancedMesh(g,WGLS.mat,WGLS.cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(WGLS.cap*3).fill(1),3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.frustumCulled=false; m.receiveShadow=true; m.renderOrder=2; m.count=0; m.visible=false; scene.add(m); return m; }
function glassPut(k,l,M,o,C,p){ const G=FLORA[k], g=G&&G[l]; if(!g) return; const m=WGLS.m[k+l]||(WGLS.m[k+l]=glassMesh(g)), i=m.count; if(i>=WGLS.cap) return; const A=m.instanceMatrix.array, B=m.instanceColor.array; for(let j=0;j<16;j++) A[i*16+j]=M[o+j]; for(let j=0;j<3;j++) B[i*3+j]=C?C[p+j]:0.85; m.count=i+1; }
function updateFade(dt){ const G=WGLS, on=running&&player&&!BM.open&&!player.indoors; for(const k in G.m){ G.m[k].count=0; G.m[k].visible=false; }
  SEEW.value=on?1-smooth(0.55,0.98,FPK):0; if(!(SEEW.value>0.02)){ SEEW.value=0; return; }
  const A=SEE.a.value, B=SEE.b.value, C=SEEC.value, W=SEEW.value, e=camera.matrixWorld.elements, dx=B.x-A.x, dy=B.y-A.y, dz=B.z-A.z, z=Math.max(0,-(dx*e[8]+dy*e[9]+dz*e[10])), l=Math.max(Math.hypot(dx,dz),0.01), far=l+5; C.set(A.x-e[8]*z,A.y-e[9]*z,A.z-e[10]*z); { const q=C.distanceTo(B); if(q>3) C.sub(B).multiplyScalar(3/q).add(B); } const sx=C.x-B.x, sz=C.z-B.z;
  // does a trunk stand in the way: seeTrunk's own sum (makeFlora), a hair wider
  const by=(x,y,z,a,b)=>{ const wx=x-A.x, wz=z-A.z, t=clamp((wx*dx+wz*dz)/(l*l),0,Math.max(1-0.5/l,0)), X=wx-dx*t, Z=wz-dz*t, SX=sx*t, SZ=sz*t, k=clamp((X*SX+Z*SZ)/Math.max(SX*SX+SZ*SZ,1e-5),0,1); return Math.hypot(X-SX*k,Z-SZ*k)<(0.25*a+0.8*W)*1.02&&A.y+(B.y-A.y)*t-y<4.6*b; };
  for(const o of objsNear(player.x,player.z,far)){ const c=o.c; if(!o.alive||!hasTrunk(o)||!c||!c.objM) continue; const k=trunkKey(o), M=c.objM[k], lv=c.lod&&c.lod[k], l=lv?lv[o.ti]:-1, i=o.ti*16; if(!M||!(l>=0)||!FLORA[k]) continue; if(by(M[i+12],M[i+13],M[i+14],Math.hypot(M[i],M[i+1],M[i+2]),Math.hypot(M[i+4],M[i+5],M[i+6]))) glassPut(k,l,M,i,c.objC[k],o.ti*3); }
  for(const T of FOREST.tt||[]) for(let i=0;i<T.n;i++){ const M=T.M, j=i*16, x=M[j+12]-player.x, z=M[j+14]-player.z; if(x>far||x<-far||z>far||z<-far) continue; const k=T.K[i][1], l=T.lv[i]; if(!k||l<0||!FLORA[k]) continue; if(by(M[j+12],M[j+13],M[j+14],Math.hypot(M[j],M[j+1],M[j+2]),Math.hypot(M[j+4],M[j+5],M[j+6]))) glassPut(k,l,M,j,null,0); }
  for(const k in G.m){ const m=G.m[k]; if(m.count){ m.visible=true; m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true; } } }

// ---- a tree cut through: its own trunk in two pieces, the stump and what falls ----
// Each kind of trunk is cut once, at CUT of its own measure: the triangles the cut goes through are split along it, and both ends get a sawn
// face with its rings (surface 23, as a log's). `ring`: the cut's edge, `x,z,r`: its middle and mean half width.
const CUT=0.4, CUTS={};
function trunkCut(k){ if(CUTS[k]) return CUTS[k]; const g=FLORA[k][0], at=['position','normal','uv','fl'].map(n=>g.attributes[n]), I=g.index.array, S=[0,1].map(()=>({v:at.map(()=>[]),i:[],m:new Map()})), E=[];
  const get=(i)=>at.map(a=>Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize))), mid=(p,q)=>{ const u=(CUT-p[0][1])/(q[0][1]-p[0][1]), r=p.map((a,n)=>a.map((v,c)=>v+(q[n][c]-v)*u)); r[0][1]=CUT; r[3][3]=0; return r; };
  const add=(s,p,key)=>{ if(key!==undefined&&s.m.has(key)) return s.m.get(key); const i=s.v[0].length/3; p.forEach((a,n)=>s.v[n].push(...a)); if(key!==undefined) s.m.set(key,i); return i; };
  for(let t=0;t<I.length;t+=3){ const v=[I[t],I[t+1],I[t+2]], P=v.map(get), up=P.map(p=>p[0][1]>=CUT), n=up.filter(Boolean).length; if(n===3||n===0){ const s=S[n?1:0]; s.i.push(...v.map((i,j)=>add(s,P[j],i))); continue; }
    for(const w of [0,1]){ const s=S[w], poly=[]; for(let e=0;e<3;e++){ const f=(e+1)%3; if(up[e]===!!w) poly.push(add(s,P[e],v[e])); if(up[e]!==up[f]){ const lo=Math.min(v[e],v[f]), hi=Math.max(v[e],v[f]), a=v[e]===lo?P[e]:P[f], b=v[e]===lo?P[f]:P[e], m=mid(a,b); poly.push(add(s,m,'c'+lo+'_'+hi)); if(w) E.push(m[0]); } } for(let q=2;q<poly.length;q++) s.i.push(poly[0],poly[q-1],poly[q]); } }
  // the edge in order about its middle (a trunk's section is one ring), and the two faces
  let x=0, z=0, W=0; for(let i=0;i<E.length;i+=2){ const a=E[i], b=E[i+1], l=Math.hypot(a[0]-b[0],a[2]-b[2]); x+=(a[0]+b[0])/2*l; z+=(a[2]+b[2])/2*l; W+=l; } x/=W; z/=W;
  const ring=[]; for(const p of E.map(p=>[p[0],p[2],Math.atan2(p[2]-z,p[0]-x)]).sort((a,b)=>a[2]-b[2])) if(!ring.length||Math.hypot(p[0]-ring[ring.length-1][0],p[1]-ring[ring.length-1][1])>1e-4) ring.push(p);
  const r=ring.reduce((a,p)=>a+Math.hypot(p[0]-x,p[1]-z),0)/ring.length, R=Math.max(...ring.map(p=>Math.hypot(p[0]-x,p[1]-z)))*1.04, n=ring.length;
  for(const w of [0,1]){ const s=S[w], ny=w?-1:1, face=(px,pz,q)=>add(s,[[px,CUT,pz],[0.03,ny,0.02],[0.5+0.5*(px-x)/R,-0.5-0.5*(pz-z)/R],[23,q,1,0]]), c=face(x,z,0.95), f=ring.map(p=>face(p[0],p[1],0.8)); for(let i=0;i<n;i++){ const a=f[i], b=f[(i+1)%n]; if(w) s.i.push(c,a,b); else s.i.push(c,b,a); } }
  { const F=S[0].v[3]; for(let i=3;i<F.length;i+=4) F[i]=0; }   // (a stump does not sway)
  const mk=s=>{ const q=new THREE.BufferGeometry(); ['position','normal','uv','fl'].forEach((a,i)=>q.setAttribute(a,new THREE.Float32BufferAttribute(s.v[i],[3,3,2,4][i]))); q.setIndex(s.i); q.computeBoundingSphere(); q.computeBoundingBox(); return q; };
  return CUTS[k]={x,z,r,ring,lo:mk(S[0]),up:mk(S[1])}; }
function woodInst(g,n){ const m=new THREE.InstancedMesh(g,floraMat,n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.customDepthMaterial=floraDepth; m.frustumCulled=false; m.castShadow=m.receiveShadow=true; m.count=0; m.visible=false; m.zo=2; scene.add(m); return m; }
const woodCol=(o,k,i,A,p)=>{ const C=o.c&&o.c.objC&&o.c.objC[k]; for(let j=0;j<3;j++) A[p+j]=C?C[i*3+j]:0.85; };

// where trees stood, near you: what is to grow again (respawnList), which friends share. A stump is the foot of that very trunk
const STUMP={t:0,k:'',M:{},m:null,L:null};
// is something built over it since
const stumpUnder=o=>structs.some(s=>{ const z=aimSize(s), r=s.type==='tower'?TIERS[s.tier].col+0.5:Math.max(z[0],z[1])/2+0.4; return Math.abs(s.x-o.x)<r&&Math.abs(s.z-o.z)<r; });
function stumpTick(dt){
  STUMP.t-=dt; if(STUMP.t>0||!running||!player) return; STUMP.t=0.4; const L=[]; for(const o of respawnList) if(!o.alive&&!o.cleared&&!o.giant&&isWoody(o.t)&&hasTrunk(o)&&o.c&&chunks.get(ck(o.c.cx,o.c.cz))===o.c){ const d=Math.hypot(o.x-player.x,o.z-player.z); if(d<95&&Math.abs(groundAt(o.x,o.z)-o.y)<0.6&&!stumpUnder(o)) L.push([d,o]); }
  if(L.length>60){ L.sort((a,b)=>a[0]-b[0]); L.length=60; } const k=L.map(q=>q[1].x.toFixed(1)+','+q[1].z.toFixed(1)).sort().join(' '); if(k===STUMP.k) return; STUMP.k=k;
  for(const q in STUMP.M) STUMP.M[q].count=0;
  STUMP.L=L.map(([d,o])=>{ const k=trunkKey(o), G=trunkCut(k), m=STUMP.M[k]||(STUMP.M[k]=Object.assign(woodInst(G.lo,60),{userData:{land:1}})), M=objMatrix(o,'trunk'), i=m.count++, e=M.elements; m.instanceMatrix.array.set(e,i*16); woodCol(o,k,o.ti,m.instanceColor.array,i*3);
    return {o,x:e[0]*G.x+e[8]*G.z+e[12],z:e[2]*G.x+e[10]*G.z+e[14],y:o.y,r:G.r*Math.hypot(e[0],e[2]),h:e[5]*CUT+e[13]-o.y}; });
  STUMP.m=null; for(const q in STUMP.M){ const m=STUMP.M[q]; m.visible=m.count>0; m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true; if(m.count) STUMP.m=m; } }
// one steps up on a stump, not through it
function stumpHold(e){ if(STUMP.L) for(const q of STUMP.L){ const dx=e.x-q.x, dz=e.z-q.z; if(dx*dx+dz*dz<(q.r+0.12)**2&&e.y>q.y-0.4) e.standTop=Math.max(e.standTop,q.y+q.h); } }

// what falls: the rest of that trunk with its crown, two draws of their own (the woods are not laid out anew for each frame of it), turning on
// the cut's edge on the side it goes over to
const FELL=[], _flM=new THREE.Matrix4(), _flN=new THREE.Matrix4();
function fellStart(h){ const o=h.o, c=o.c; h.q=null; if(o.giant||!c||!c.objM||!hasTrunk(o)) return; STUMP.t=0; stumpTick(0); const k=trunkKey(o), G=trunkCut(k); let q=FELL.find(q=>!q.h); if(!q){ if(FELL.length>=4) return; q={T:woodInst(G.up,1),C:woodInst(G.up,1),M:new THREE.Matrix4()}; FELL.push(q); }
  q.h=h; h.q=q; q.M.copy(objMatrix(o,'trunk')); const e=q.M.elements; let b=-1e9; for(const p of G.ring){ const x=e[0]*p[0]+e[8]*p[1]+e[12], z=e[2]*p[0]+e[10]*p[1]+e[14], d=x*h.dx+z*h.dz; if(d>b) b=d; }
  const mx=e[0]*G.x+e[8]*G.z+e[12], mz=e[2]*G.x+e[10]*G.z+e[14], s=b-(mx*h.dx+mz*h.dz); q.x=mx+h.dx*s; q.z=mz+h.dz*s; q.y=e[5]*CUT+e[13]; q.r=s;
  q.T.geometry=G.up; woodCol(o,k,o.ti,q.T.instanceColor.array,0); const mk=meshKey(o), F=mk&&FLORA[mk]; q.crown=!!F&&!(SB.w>=0.5&&BARE.has(mk)); if(q.crown){ q.C.geometry=F[0]; woodCol(o,mk,o.mi,q.C.instanceColor.array,0); } q.T.instanceColor.needsUpdate=q.C.instanceColor.needsUpdate=true; fellDraw(h,0,1); }
function fellDraw(h,ang,sc){ const q=h.q; if(!q) return false; _flM.makeTranslation(q.x,q.y,q.z).multiply(_flN.makeRotationAxis(_hA.set(h.dz,0,-h.dx),ang)).multiply(_flN.makeScale(sc,sc,sc)).multiply(_flN.makeTranslation(-q.x,-q.y,-q.z)).multiply(q.M);
  for(const m of [q.T,q.C]){ m.count=1; m.visible=m===q.T||q.crown; m.instanceMatrix.array.set(_flM.elements,0); m.instanceMatrix.needsUpdate=true; } return true; }
function fellEnd(h){ const q=h.q; h.q=null; if(!q||q.h!==h) return; q.h=null; q.T.visible=q.C.visible=false; }

// ---- the light on what you look at ----
// (the owner, 29 December: "the things that players hover over or highlighted very slightly. Just that players can know what they're
// interacting with") The thing is drawn once more by itself, into a picture of its own (POST.hi) that holds nothing but where it is seen:
// each of its dots counts only where the finished picture's depth is its own (hiFrag), so neither the ground, a fern, a wall nor anyone in
// front of it is ever lit. postFinal lays the light on by that picture, and a thin rim where the thing ends against something farther off.
// What it is drawn from (hiGather): a tree, a rock, a bush: the very instance the woods draw, at its level and as it shakes; a person, a
// beast: the meshes of their figure in the pose they are in; a door: its leaves as they hang. What stands and is part of a bigger mesh (a stall,
// a chest, a bed, a well, a board): the triangles that lie within its box, looked for once (hiFind, a slice a frame) and kept.
const HIL={s:new THREE.Scene(),u:null,mat:null,L:{},n:{},a:0,b:0,C:new Map(),job:null,col:new THREE.Color(),drawn:0,up:new THREE.Vector2(0,-1),no:null};
HIL.s.autoUpdate=false; HIL.u={tD:{value:null},P:PU,res:{value:new THREE.Vector2(1,1)},uUp:{value:HIL.up},near:{value:new THREE.Vector2(0.005,0.005)}};
const hiFrag=`uniform sampler2D tD; uniform vec4 P; uniform vec2 res; uniform vec2 near; varying float vHi; float hiZ(float z){ z=z*2.0-1.0; return 2.0*P.z*P.w/(P.w+P.z-z*(P.w-P.z)); }
// (near: how much nearer or farther than its own the picture's depth may be: clothes are drawn a little before or behind the skin, wearPull)
void main(){ float z=hiZ(gl_FragCoord.z), d=hiZ(texture2D(tD,gl_FragCoord.xy/res).x)-z; if(vHi<0.004||d<-near.x-0.0015*z||d>near.y+0.0015*z) discard; gl_FragColor=vec4(vHi,0.0,0.0,1.0); }`;
{ const up='varying float vHi; uniform vec2 uUp; float hiUp(float y){ return uUp.y>uUp.x?1.0-smoothstep(uUp.x,uUp.y,y):1.0; }\n', mk=(v,u,o)=>new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign({},HIL.u,u),vertexShader:up+v,fragmentShader:hiFrag,depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.NoBlending},o));
  HIL.mat={ plain:mk('void main(){ vec4 p=modelMatrix*vec4(position,1.0); vHi=hiUp(p.y); gl_Position=projectionMatrix*(viewMatrix*p); }'),
    flora:mk(WIND_PARS+'void main(){\n'+WIND_GLSL+'\n vec4 p=modelMatrix*(instanceMatrix*vec4(transformed,1.0)); vHi=hiUp(p.y); gl_Position=projectionMatrix*(viewMatrix*p); }',{uTime:windU.time,uWind:windU.strength,uWdir:windU.dir}),
    skin:mk('#include <skinning_pars_vertex>\nvoid main(){\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n#include <project_vertex>\n vHi=1.0; }',{},{skinning:true}) }; }
const hiNone=(()=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(9),3)); return g; })();
// one more drawing of kind k, taken from those made before
function hiMesh(k){ const L=HIL.L[k]||(HIL.L[k]=[]), i=HIL.n[k]=(HIL.n[k]||0)+1; let m=L[i-1]; if(!m){ m=k==='flora'?new THREE.InstancedMesh(hiNone,HIL.mat.flora,1):k==='skin'?new THREE.SkinnedMesh(hiNone,HIL.mat.skin):new THREE.Mesh(hiNone,HIL.mat.plain); m.matrixAutoUpdate=false; m.frustumCulled=false; L.push(m); HIL.s.add(m); } m.visible=true; return m; }
// a figure's meshes as they are drawn: its body, its clothes, what it holds
function hiFigure(g){ let n=0; const go=(x,v)=>{ if(!x.visible) return; if(x.isMesh&&x.geometry&&!x.isInstancedMesh){ const mt=Array.isArray(x.material)?x.material[0]:x.material; if(mt&&!(mt.isMeshBasicMaterial&&mt.transparent)){ const m=hiMesh(x.isSkinnedMesh?'skin':'plain'); m.geometry=x.geometry; if(x.isSkinnedMesh){ m.skeleton=x.skeleton; m.bindMode=x.bindMode; m.bindMatrix.copy(x.bindMatrix); m.bindMatrixInverse.copy(x.bindMatrixInverse); } m.matrixWorld.copy(x.matrixWorld); n++; } } for(const c of x.children) go(c); }; if(g) go(g); return n; }
// something of the woods, as the woods draw it: its own row of theirs is looked for once and asked again each frame whether it still is it
function hiWoods(o){ const c=o.c, tree=hasTrunk(o), k=tree?trunkKey(o):meshKey(o), i=tree?o.ti:o.mi, lv=c&&c.lod&&c.lod[k]; if(!lv||!(lv[i]>=0)) return 0; const kk=k+lv[i], F=FOREST.m[kk]||FOREST.m['bushb'+lv[i]]; if(!F||!F.visible) return 0;
  const A=F.instanceMatrix.array, M=c.objM[k], x=M[i*16+12], z=M[i*16+14], hit=j=>j<F.count&&Math.abs(A[j*16+12]-x)<0.002&&Math.abs(A[j*16+14]-z)<0.002; let j=o._hi===undefined?-1:o._hi; if(j<0||!hit(j)){ for(j=0;j<F.count;j++) if(hit(j)) break; if(j>=F.count) return 0; o._hi=j; }
  if(tree) HIL.up.set(o.y+1.7,o.y+3.1); const fl=F.material===floraMat, m=hiMesh(fl?'flora':'plain'); m.geometry=F.geometry; if(fl){ m.instanceMatrix.array.set(A.subarray(j*16,j*16+16),0); m.instanceMatrix.needsUpdate=true; } else m.matrixWorld.fromArray(A,j*16); return 1; }
function hiDoor(d){ for(let i=0;i<d.leaf.length;i++){ const m=hiMesh('plain'); m.geometry=doorG(doorKey(d,i)); doorM(d,i,d.a,m.matrixWorld); } return d.leaf.length; }

// ---- the triangles of what stands: those within its boxes, of the meshes about it that are neither land nor plant ----
const hiSkip=m=>{ const t=m.material, g=m.geometry; return !t||Array.isArray(t)||m.isSkinnedMesh||t===floraMat||t===WGLS.mat||t===terrainMat||t===ghostMat||t.isMeshBasicMaterial||t.isShaderMaterial||m.userData.land||m.userData.crowd||g.isInstancedBufferGeometry&&!m.isInstancedMesh||g.type==='PlaneGeometry'||FOOT_MAT.includes(t)||t===FARL.mat||t===wingMat||t===birdMat; };
// (a corner counts where it lies in the box, a hand's breadth wider, deeper into the ground and a little higher; of a triangle all three must, and one above the ground; of a piece drawn as many that stands in it, all: a long bench is a few long triangles)
function* hiFind(o,B,e){ const P=[], box=B.map(b=>({x:b.x,z:b.z,c:Math.cos(b.ry||0),s:Math.sin(b.ry||0),hx:b.hx+0.09,hz:b.hz+0.09,y0:b.y0-1.1,y1:b.y1+0.3,g:b.y0+0.07,r:Math.hypot(b.hx,b.hz)+0.13})), inB=(q,x,y,z)=>{ if(y<q.y0||y>q.y1) return false; const X=x-q.x, Z=z-q.z; return Math.abs(X*q.c-Z*q.s)<q.hx&&Math.abs(X*q.s+Z*q.c)<q.hz; };
  const mx=e.x, my=e.y, mz=e.z, S=[], st=[scene], sp=new THREE.Sphere(), M=new THREE.Matrix4(), I4=new THREE.Matrix4(), R=Math.max(...box.map(q=>Math.hypot(q.x-mx,q.z-mz)+q.r)), y0=Math.min(...box.map(q=>q.y0)), y1=Math.max(...box.map(q=>q.y1));
  while(st.length){ const m=st.pop(); if(!m.visible) continue; for(const c of m.children) st.push(c); if(!m.isMesh||!m.geometry||!m.geometry.attributes.position||hiSkip(m)) continue; if(m.isInstancedMesh){ S.push(m); continue; } const g=m.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); sp.copy(g.boundingSphere).applyMatrix4(m.matrixWorld); if(Math.hypot(sp.center.x-mx,sp.center.z-mz)<sp.radius+R) S.push(m); }
  yield; let n=0;
  const take=function*(m,T,all){ const g=m.geometry, A=g.attributes.position, a=A.array, I=g.index&&g.index.array, N=I?I.length:A.count, E=T.elements; if(A.isInterleavedBufferAttribute||!(a instanceof Float32Array)) return;
    const w=[0,0,0,0,0,0,0,0,0], pt=(i,k)=>{ const x=a[i*3], y=a[i*3+1], z=a[i*3+2]; w[k]=E[0]*x+E[4]*y+E[8]*z+E[12]; w[k+1]=E[1]*x+E[5]*y+E[9]*z+E[13]; w[k+2]=E[2]*x+E[6]*y+E[10]*z+E[14]; };
    for(let t=0;t<N;t+=3){ if((++n&4095)===0) yield; const i=I?I[t]:t; pt(i,0); if(w[1]<y0||w[1]>y1||!all&&(Math.abs(w[0]-mx)>R||Math.abs(w[2]-mz)>R)) continue; pt(I?I[t+1]:t+1,3); pt(I?I[t+2]:t+2,6); for(const q of box) if((w[1]>q.g||w[4]>q.g||w[7]>q.g)&&(all||inB(q,w[0],w[1],w[2])&&inB(q,w[3],w[4],w[5])&&inB(q,w[6],w[7],w[8]))){ for(let j=0;j<9;j+=3) P.push(w[j]-mx,w[j+1]-my,w[j+2]-mz); break; } } };
  for(const m of S){ if(!m.isInstancedMesh){ yield* take(m,m.matrixWorld,false); e.src.push(m); continue; } const A=m.instanceMatrix.array, c=Math.min(m.userData.n===undefined?m.count:m.userData.n,A.length/16);
    for(let i=0;i<c;i++){ const j=i*16, x=A[j+12], z=A[j+14], y=A[j+13]; if(Math.abs(x-mx)>R||Math.abs(z-mz)>R||y<y0||y>y1) continue; if(!box.some(q=>inB(q,x,Math.max(y,q.y0+0.01),z))) continue; I4.fromArray(A,j); yield* take(m,I4,true); } }
  // nothing has its middle in the box (one seat of a long bench): the piece whose own shape holds the middle of the box
  if(!P.length) for(const m of S){ if(!m.isInstancedMesh) continue; const A=m.instanceMatrix.array, c=Math.min(m.userData.n===undefined?m.count:m.userData.n,A.length/16), g=m.geometry; if(!g.boundingBox) g.computeBoundingBox(); const b=g.boundingBox; if(b.max.x-b.min.x>5||b.max.z-b.min.z>5) continue;
    for(let i=0;i<c;i++){ const j=i*16, dx=mx-A[j+12], dz=mz-A[j+14], y=A[j+13]; if(Math.abs(dx)>3||Math.abs(dz)>3||y<y0||y>y1) continue; const u=(dx*A[j]+dz*A[j+2])/(A[j]*A[j]+A[j+2]*A[j+2]||1), v=(dx*A[j+8]+dz*A[j+10])/(A[j+8]*A[j+8]+A[j+10]*A[j+10]||1); if(u<b.min.x||u>b.max.x||v<b.min.z||v>b.max.z) continue; I4.fromArray(A,j); yield* take(m,I4,true); } }
  if(e.g) e.g.dispose(); e.g=new THREE.BufferGeometry(); e.g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); e.n=P.length/9; }
// what is kept of a thing: its geometry about its middle; looked for again now and then while it is looked at, for things change
function hiStill(o,B){ const C=HIL.C, b=B[0], key=b.x.toFixed(2)+','+b.z.toFixed(2)+','+b.y0.toFixed(1); let e=C.get(o); const now=performance.now();
  if(!e||e.key!==key){ if(e&&e.g) e.g.dispose(); C.delete(o); C.set(o,e={key,x:b.x,y:(b.y0+b.y1)/2,z:b.z,src:[],g:null,n:0,t:-1e9}); if(C.size>24){ const [k,q]=C.entries().next().value; if(q.g) q.g.dispose(); C.delete(k); if(HIL.job&&HIL.job.e===q) HIL.job=null; } }
  if(now-e.t>(e.n?2500:350)&&(!HIL.job||HIL.job.e!==e)){ e.t=now; e.src=[]; HIL.job={e,G:hiFind(o,B,e)}; }
  if(HIL.job&&HIL.job.e===e){ const t0=performance.now(), all=window.__noDraw!==undefined; try{ while(all||performance.now()-t0<0.7) if(HIL.job.G.next().done){ HIL.job=null; e.t=performance.now(); break; } }catch(x){ HIL.job=null; console.error(x); } }
  if(!e.g||!e.n) return 0; const m=hiMesh('plain'); m.geometry=e.g; m.matrixWorld.makeTranslation(e.x,e.y,e.z); return 1; }
function hiGather(o,B){ for(const k in HIL.n){ for(let i=0;i<HIL.n[k];i++) HIL.L[k][i].visible=false; HIL.n[k]=0; } HIL.up.set(0,-1); HIL.u.near.value.set(0.005,0.005);
  if(o.leaf) return hiDoor(o); if(o.t!==undefined&&o.c&&o.c.objM&&OBJ[o.t]) return hiWoods(o); const f=o.ppl||o; if(f.rig||f.g&&f.mesh){ if(o.ppl) HIL.u.near.value.set(0.035,0.068); const n=hiFigure((o.ppl?f:f.rig||f).g); if(n) return n; HIL.u.near.value.set(0.005,0.005); } return hiStill(o,B); }
// drawn with the eye exactly where the finished picture had it (a part of a dot beside, see renderFrame)
function hiDraw(){ const r=renderer, PM=camera.projectionMatrix.elements, a=PM[8], b=PM[9], ac=r.autoClear, al=r.getClearAlpha(), rt=r.getRenderTarget(); r.getClearColor(HIL.col); if(HIL.a||HIL.b){ PM[8]=HIL.a; PM[9]=HIL.b; } HIL.u.tD.value=POST.rt.depthTexture; HIL.u.res.value.set(POST.W,POST.H); r.autoClear=true; r.setClearColor(0x000000,0);
  try{ r.setRenderTarget(POST.hi); r.render(HIL.s,camera); } finally{ r.autoClear=ac; r.setClearColor(HIL.col,al); r.setRenderTarget(rt); PM[8]=a; PM[9]=b; } }
function aimGlow(U){ const G=AIM.glow; if(!G.b||!G.on||G.k<=0.004||!AIM.lit||!POST.hi){ U.hiK.value=0; return; } HIL.drawn=hiGather(G.on,G.b); if(!HIL.drawn){ U.hiK.value=0; return; } hiDraw(); U.tHi.value=POST.hi.texture; U.hiK.value=G.k*AIM.lit; U.hiO.value.set(1.5/POST.W,1.5/POST.H); }
// its shaders made behind the loading card
function hiWarm(){ for(const k of ['trunk','trunkB','trunkC','trunkM','trunkP','trunkW','trunkD','palmT','jungT','willT','acacT']) if(FLORA[k]) trunkCut(k); if(!POST.hi) return; for(const k of ['plain','flora','skin']){ const m=hiMesh(k); if(k==='skin'&&!m.skeleton){ const b=new THREE.Bone(), g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(9),3)); g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Uint16Array(12),4)); g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(new Float32Array(12),4)); m.geometry=g; m.bind(new THREE.Skeleton([b]),new THREE.Matrix4()); } } renderer.compile(HIL.s,camera); hiDraw(); for(const k in HIL.n){ for(const m of HIL.L[k]) m.visible=false; HIL.n[k]=0; } }

// ---- which thing is meant ----
// Named, lit and acted on by E is one thing, and it is the one under the dot in the middle of the picture, or the nearest to it: from behind you
// too, where the camera looks past your shoulder and what your chest faces lies a step to the side of the dot (the owner's pictures: the dot on
// the big trunk at the right, "Oak" and the light on one four metres to the left).
// how far the dot lies beside a box, as the picture shows it (a share of how far off it is; 0: on it), and in _aimW how far to the side of it, in metres
const _aimW=[0,0], _aimE=[0,0,0,0,0,0];
function aimOff(b){ const C=camera.position, e=camera.matrixWorld.elements, dx=-e[8], dy=-e[9], dz=-e[10], c=Math.cos(b.ry||0), s=Math.sin(b.ry||0), h=(b.y1-b.y0)/2, px=C.x-b.x, py=C.y-b.y0-h, pz=C.z-b.z, E=_aimE; E[0]=px*c-pz*s; E[1]=py; E[2]=px*s+pz*c; E[3]=dx*c-dz*s; E[4]=dy; E[5]=dx*s+dz*c;
  let t0=0, t1=1e9; for(let i=0;i<3;i++){ const o=E[i], d=E[i+3], H=i===0?b.hx:i===1?h:b.hz; if(Math.abs(d)<1e-7){ if(Math.abs(o)>H) t1=-1; continue; } const p=(-H-o)/d, q=(H-o)/d; t0=Math.max(t0,Math.min(p,q)); t1=Math.min(t1,Math.max(p,q)); } _aimW[0]=0; _aimW[1]=t0; if(t1>=t0) return 0;
  let u0=1e9, u1=-1e9, v0=1e9, v1=-1e9, zz=0; for(let i=0;i<8;i++){ const X=i&1?b.hx:-b.hx, Y=i&2?h:-h, Z=i&4?b.hz:-b.hz, x=X*c+Z*s-px, y=Y-py, z=-X*s+Z*c-pz, w=x*dx+y*dy+z*dz, k=1/Math.max(w,0.05), u=(x*e[0]+y*e[1]+z*e[2])*k, v=(x*e[4]+y*e[5]+z*e[6])*k; zz+=w/8; if(u<u0) u0=u; if(u>u1) u1=u; if(v<v0) v0=v; if(v>v1) v1=v; }
  const U=Math.max(u0,-u1,0), V=Math.max(v0,-v1,0); _aimW[0]=zz>0.2?U*zz:99; _aimW[1]=zz; return Math.hypot(U,V*0.5)+0.002; }
// the box your strike is measured against: of a tree its own trunk and no more
function aimBody(o,k){ if(k==='mob') return [aimMob(o)]; if(k==='struct') return aimBoxes(o); if(k==='obj'&&hasTrunk(o)){ const G=trunkCut(trunkKey(o)), a=o.s*Math.sqrt(o.ys||1), c=Math.cos(o.rot||0), s=Math.sin(o.rot||0), r=G.r*a*1.1+0.04; return [aimB(o.x+(G.x*c+G.z*s)*a,o.z+(-G.x*s+G.z*c)*a,o.y-0.1,o.y+5,r,r,0)]; } return aimHand(o,k); }
// from the first to the second, the one meant: what is truly looked at before what the look passes over and before whole buildings; then the nearer to the dot; then the nearer
const aimFirst=(a,b)=>a[2]-b[2]||(Math.abs(a[3]-b[3])>0.004?a[3]-b[3]:a[0]-b[0]);
// the best of a thing's boxes: [how far off, the box, 0 met, 1 a low thing at your feet that the look passes over as it goes down, 2 a whole building, how far beside the dot]
function aimMeet(o){ let m=null; const O=AIM.o, D=AIM.d, L=aimBoxes(o)||[];
  for(const q of L){ let h=aimHit(q), off=aimOff(q); if(AIM.flat){ if(h<0&&!q.big&&_aimW[0]<0.35&&q.y0<=O[1]+1.2&&q.y1>=O[1]-1.8){ const p=aimNear(q); if((p[0]-O[0])*D[0]+(p[2]-O[2])*D[2]>-0.1) h=Math.hypot(p[0]-O[0],p[2]-O[2]); } } else if(q.lead&&h>=0) off=0;
    if(h<0) continue; const e=[h-(q.lead||0),q,q.big?2:0,off]; if(!m||aimFirst(e,m)<0) m=e; }
  if((!m||m[2]===2)&&!AIM.flat&&D[1]<-0.45) for(const q of L){ if(q.big||q.y1>O[1]-0.7||q.y0<O[1]-2.6) continue; const h=aimHit(q,1); if(h>=0&&h<1.25&&(!m||m[2]===2||h<m[0])) m=[h,q,1,aimOff(q)]; }
  return m; }
function aimOne(L,max){ if(AIM.near||!player) return undefined; aimEye(); let r, b=null; for(const o of L){ const m=aimMeet(o); if(m&&m[0]<(max||8)&&(!b||aimFirst(m,b)<0)){ r=o; b=m; } } return r; }
// the place in a box nearest to where the look begins
const _aimN=[0,0,0];
function aimNear(b){ const O=AIM.o, c=Math.cos(b.ry||0), s=Math.sin(b.ry||0), px=O[0]-b.x, pz=O[2]-b.z, X=clamp(px*c-pz*s,-b.hx,b.hx), Z=clamp(px*s+pz*c,-b.hz,b.hz); _aimN[0]=b.x+X*c+Z*s; _aimN[1]=clamp(O[1],Math.min(b.y0+0.2,b.y1),b.y1); _aimN[2]=b.z-X*s+Z*c; return _aimN; }
// is something between you and it: a wall, a shut door that is not the thing itself, a trunk, a great stone. Out of your eyes along the look, from behind you between your chest and the nearest of it
function aimWall(o,t,b){ if(t<0.5) return false; const O=AIM.o, D=AIM.d; let r=t-0.35, ux=D[0], uy=D[1], uz=D[2]; if(AIM.flat&&b){ const p=aimNear(b); ux=p[0]-O[0]; uy=p[1]-O[1]; uz=p[2]-O[2]; const l=Math.hypot(ux,uy,uz)||1; ux/=l; uy/=l; uz/=l; r=l-0.35; } if(r<0.15) return false;
  const x1=O[0]+ux*r, y1=O[1]+uy*r, z1=O[2]+uz*r, n=Math.ceil(r/0.25);
  for(let i=1;i<=n;i++){ const k=i/n, x=O[0]+(x1-O[0])*k, y=O[1]+(y1-O[1])*k, z=O[2]+(z1-O[2])*k, L=cityColsAt(x,z)||builtColsAt(x,z); if(L) for(const w of L) if((w.lo===undefined||y>w.lo)&&(w.hi===undefined||y<w.hi)&&!(w.gate&&w.open)&&!w.animal&&colHit(w,x,z,0.02)) return true; }
  const lh=Math.hypot(ux,uz); if(lh>0.2&&r>0.6&&!player.indoors) for(const q of objsNear((O[0]+x1)/2,(O[2]+z1)/2,r/2+1.5)){ if(q===o||!q.alive) continue; const Q=OBJ[q.t]; if(!(Q.col>0)) continue; const T=hasTrunk(q), B=T?aimBody(q,'obj')[0]:q, R=T?B.hx:Q.col*q.s*0.75, d=((B.x-O[0])*ux+(B.z-O[2])*uz)/lh, w=Math.abs((B.x-O[0])*uz-(B.z-O[2])*ux)/lh; if(w>R) continue; const k=(d-Math.sqrt(R*R-w*w))/lh; if(k<0.15||k>r+0.2) continue; if(O[1]+uy*k<q.y+(T?4:(Q.top||0.5)*q.s*0.8)) return true; }
  return !o.leaf&&doorBar(O[0],O[1],O[2],x1,y1,z1); }
// what lies right under the dot and is there for the hand or the tool you hold: a beast, a foe, a tree for the axe, ore for the pick
function aimMeant(on){ const o=AIM.hitO, k=AIM.hitK, t=curTool(); if(!o||o===on||k==='struct'||(k==='mob'?civilian(o)||o.job||o.kind==='king':k==='obj'?!(isWoody(o.t)?t==='hatchet':isRock(o.t)&&t==='pickaxe'):false)) return false; const B=aimBody(o,k); return !!B&&B.some(b=>aimOff(b)===0); }
function aimPick(){ let on=null, b=null, t=1e9, acts=null; aimEye(); const L=[]; for(const e of AIM.T){ if(typeof e.o==='string') continue; const m=aimMeet(e.o); if(m){ m.push(e); L.push(m); } } L.sort(aimFirst);
  for(const m of L) if(m[2]===1||!aimWall(m[4].o,m[0],m[1])){ on=m[4].o; acts=m[4].acts; t=m[0]; b=m[1]; if((m[2]===2||m[3]>0.05)&&aimMeant(on)) on=null; break; }
  if(!on){ b=null; const by=k=>AIM.T.find(e=>e.o===k), w=by('water'), e=by('out')||by('duel')||by('army')||(w&&aimWater()?w:null)||by('self'); if(e){ on=e.o; acts=e.acts; } }
  AIM.on=on; AIM.box=b; AIM.hit=t; AIM.acts=on?acts:[]; }
// what your hand or tool would strike: of all in its reach the one under the dot, else the nearest to it; a bystander only when no foe or beast stands in the swing; nothing through a wall
function aimStrike(){ const f=camFwd(), P=player, C=camera.position, L=[], far=Math.hypot(C.x-P.x,C.z-P.z)>40; let foe=false; aimEye();
  const add=(x,z,rad,o,kind,pen)=>{ const dx=x-P.x, dz=z-P.z, d=Math.hypot(dx,dz); if(d>3.7+rad||dx*f.x+dz*f.z<-0.3) return; const B=aimBody(o,kind), hit=!far&&B?B.filter(b=>aimOff(b)===0):[], on=hit.length>0, w=Math.abs(dx*f.z-dz*f.x); if(!on&&w>rad+0.7) return; const c=far?w:Math.abs((x-C.x)*f.z-(z-C.z)*f.x); if(kind==='mob'&&!pen||kind==='avatar') foe=true; L.push({kind,obj:o,d,b:B&&B[0],c:pen||0,s:(on?hit.every(b=>b.big)?0.9:0:1+c/(rad+0.7))+d*0.12}); };   // (a whole building behind what stands before it: your horse in its box has its name)
  for(const m of mobs){ if(m.dead||m.ridden||m.hidden||Math.abs(m.x-P.x)>24||Math.abs(m.z-P.z)>24) continue; if(m.fac&&m.fac===P.fac&&!(duel&&duel.king===m)) continue; const w=m.kind==='caravan'&&Math.abs(m.x-P.x)+Math.abs(m.z-P.z)<16?wagNear(m,P.x,P.z):null; add(w?w[0]:m.x,w?w[1]:m.z,m.kind==='horse'?0.9:Math.max(0.6,m.r||0.6),m,'mob',m.role==='driver'?1.2:civilian(m)?0.8:0); }
  for(const a of net.avatars) if(a.alive&&canStrike(a)) add(a.x,a.z,0.6,a,'avatar');
  for(const s of structs){ if(s.type==='vent'||s.type==='ruin'||s.type==='tower'&&!s.fac||Math.abs(s.x-P.x)>16||Math.abs(s.z-P.z)>16) continue; add(s.x,s.z,s.type==='tower'?TIERS[s.tier].col:s.type==='cave'?2.2:s.type==='farm'?3:WORK_IDS.has(s.type)?1.8:1.0,s,'struct'); }
  const thing=o=>{ const D=OBJ[o.t]; add(o.x,o.z,D.top?o.s*1.1:o.t===BUSH||o.t===CLAY||o.t===WHEAT?0.8:o.t===LOG?1.2:0.55,o,'obj'); }; for(const o of objsNear(P.x,P.z,7)) thing(o); holdNear(P.x,P.z,o=>{ if(Math.hypot(o.x-P.x,o.z-P.z)>=7) thing(o); });
  for(const q of L) q.s+=foe&&q.c?q.c+2:q.c*0.4; L.sort((a,b)=>a.s-b.s); for(const q of L) if(q.kind==='struct'||!q.b||!aimWall(q.obj,q.d,q.b)) return {kind:q.kind,obj:q.obj,d:q.d}; return null; }
// its name stands under the dot only while it is what is meant and there is something to do with it: a tree's with the axe in hand, or once it has been struck
const aimNamed=t=>AIM.near||(!AIM.on||typeof AIM.on==='string'||AIM.on===t.obj)&&(t.kind!=='obj'||!isWoody(t.obj.t)||curTool()==='hatchet'||t.obj.hp<OBJ[t.obj.t].hp);

// ---- a tree house is built like everything else: from the wheel, at the giant you stand at ----
function treeSpot(){ const g=giantNear(), f=camFwd(); let why=''; if(!hasCost(TH_COST)) why='Needs '+costStr(TH_COST); else if(!g) why='Stand at a giant tree'; else if(net.guest&&net.guest()) why='Only the host of this world can raise a tree house'; else if(treeHouses().some(s=>Math.hypot(s.x-g.x,s.z-g.z)<1.5)) why='This tree has its house'; else if(CITIES.length&&cityOf(g.x,g.z,8)) why='Too close to the town';
  const x=g?g.x:player.x+f.x*4, z=g?g.z:player.z+f.z*4; return {x:r2(x),z:r2(z),y:g?g.y+clamp(TALL[g.t][0]*g.s*g.ys*0.4,5.5,9.5)-1.4:-300,rot:0,face:0,ok:!why,why,cost:TH_COST,tree:g}; }

// ---- the fern's leaf ----
// Its picture was a frond of forty small leaves with gaps in rows between them: near the eye a grid of dots. Painted anew as the pictures
// come in: whole leaflets, long and pointed, that all but touch, each with its rib, in the old one's own colour
function fernLeaf(o,S,layer){ const at=layer*S*S*4, end=at+S*S*4; let R=0, G=0, B=0, n=0; for(let i=at;i<end;i+=4) if(o[i+3]>160){ R+=o[i]; G+=o[i+1]; B+=o[i+2]; n++; } if(!n) return; R/=n; G/=n; B/=n;
  const cv=document.createElement('canvas'); cv.width=cv.height=S; const c=cv.getContext('2d'), col=q=>'rgb('+[R,G,B].map(v=>Math.round(clamp(v*q,0,255))).join(',')+')', N=15, X=S/2; c.lineCap='round'; c.lineJoin='round';
  for(let i=0;i<N;i++) for(const sd of [-1,1]){ const u=(i+(sd>0?0.28:0))/N, y=S*(0.90-0.86*u), len=S*0.475*Math.pow(Math.sin(Math.PI*clamp(0.17+0.83*u,0,1)),0.72)*(u>0.9?0.8:1), w=S*0.86/N*0.5*(1-0.22*u), up=len*0.16+S*0.012, k=0.9+0.16*hash2(i,sd+2,77), P=[], Q=[], m=26;
      const mid=t=>[X+sd*len*t,y-up*t*(1.25-0.25*t)]; for(let j=0;j<=m;j++){ const t=j/m, p=mid(t), h=w*(1+0.8*Math.max(0,1-t*8))*Math.pow(1-t,0.62)*(1+0.09*smooth(0.26,0.5,t)*Math.cos(t*Math.PI*22)); P.push([p[0]+sd*h*0.12,p[1]-h]); Q.push([p[0],p[1]+h]); }
      c.beginPath(); P.forEach((p,j)=>j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); for(let j=m;j>=0;j--) c.lineTo(Q[j][0],Q[j][1]); c.closePath(); const g=c.createLinearGradient(0,y-w-up,0,y+w); g.addColorStop(0,col(k*1.1)); g.addColorStop(0.55,col(k)); g.addColorStop(1,col(k*0.8)); c.fillStyle=g; c.fill();
      c.lineWidth=S*0.0022; c.strokeStyle=col(k*0.84); for(let j=2;j<m-3;j+=2){ const t=j/m, p=mid(t), a=P[Math.min(m,j+2)], b=Q[Math.min(m,j+2)]; c.beginPath(); c.moveTo(p[0]+(a[0]-p[0])*0.9,p[1]+(a[1]-p[1])*0.85); c.lineTo(p[0],p[1]); c.lineTo(p[0]+(b[0]-p[0])*0.9,p[1]+(b[1]-p[1])*0.85); c.stroke(); }
      c.lineWidth=S*0.005; c.strokeStyle=col(k*1.2); c.beginPath(); for(let j=0;j<=m-2;j++){ const p=mid(j/m); j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]); } c.stroke(); }
  c.strokeStyle=col(0.92); for(let j=0;j<20;j++){ c.lineWidth=S*(0.020-0.014*j/20); c.beginPath(); c.moveTo(X,S*(1-0.95*j/20)); c.lineTo(X,S*(1-0.95*(j+1)/20)); c.stroke(); }
  const d=c.getImageData(0,0,S,S).data; for(let i=0;i<d.length;i+=4){ const a=d[i+3], q=at+i; o[q]=a>8?d[i]:R; o[q+1]=a>8?d[i+1]:G; o[q+2]=a>8?d[i+2]:B; o[q+3]=a; } }
