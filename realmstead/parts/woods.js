// ---- (edits213) the woods' shadows: a little of them in every frame ----
// What stands still throws its shadow into a picture of its own, a quarter of it a frame (shade.js). Of the woods all had to be in one quarter: as
// you walk a tree passes from one plainness to the next, from one list to another, and could have been left out between two quarters. So in thick
// woods one frame of four drew 690 thousand triangles and the three others 60, and it came late.
// Now the shadows have lists of their own, made anew when a picture is begun and left alone until it is done: every tree, stone and bush round you
// whichever way you look, each one step plainer than you see it (a dot of the shadows' picture is 14 cm: nobody can tell). They go into the
// quarters like everything else.
const WSH={on:true,k:{},far:48,R:96,N:[]};
const WSH_NO=new Set(['shroom','fiber','wheat','rubble']), WSH_TREE=new Set([...Object.values(TRK).flat(),'trunkM',...DEC_KEYS,'pine','palm','jungle','willow','acacia']);
// a kind and how plain: the places of those that are in the picture now
function wshOf(k,l){ const kk=k+l; let T=WSH.k[kk]; if(!T){ const F=FLORA[k], G=F||GLOD[k]; T=WSH.k[kk]={g:G?G[l]:GEO[k],mat:F?floraMat:ROX.G[k]?ROX.mat:vcMat,dep:!!F,A:new Float32Array(16*16),n:0,m:null}; } return T; }
function wshPut(T,M,o){ const i=T.n*16; if(i>=T.A.length){ const A=new Float32Array(T.A.length*2); A.set(T.A); T.A=A; } const A=T.A; for(let j=0;j<16;j++) A[i+j]=M[o+j]; T.n++; }
// q: the picture they are for (where the sun stands and what its box is). Gives lists of [triangles, mesh]
function wshLay(q){ const W=WSH, K=W.k, cp=camera.position, X=cp.x, Y=cp.y, Z=cp.z, bare=SB.w>=0.5, u=QUAL.lvl>=4?0.5:QUAL.lvl>=2?0.6:QUAL.lvl===1?0.8:1, D0=(26*u)**2, D1=(62*u)**2, D2=Math.max(D1,W.far**2), R2=W.R**2;
  for(const kk in K) K[kk].n=0;
  // (across the sun's way the box is as broad as it is; along it the ground lies aslant to the light, and it reaches further)
  const zx=q.p.x-q.t.x, zz=q.p.z-q.t.z, zl=Math.hypot(zx,zz)||1, ux=zz/zl, uz=-zx/zl, B=q.sb+6;
  // a tree is as near as it is big; how plain: 1 near, 2, 3 far. Nothing (-1) beyond where one would miss it
  const lv=(M,o,tree)=>{ const dx=M[o+12]-X, dy=M[o+13]-Y, dz=M[o+14]-Z, e=dx*dx+dy*dy+dz*dz; if(e>R2) return -1; if(Math.abs((M[o+12]-q.t.x)*ux+(M[o+14]-q.t.z)*uz)>B) return -1; const s=Math.max(0.6,M[o+5]), d=e/(s*s); return d<D0?1:d<D1?2:tree&&d<D2?3:-1; };
  const put=(k,M,o,l)=>{ const G=FLORA[k]||GLOD[k]; wshPut(wshOf(k,G?Math.min(G.length-1,l):0),M,o); };
  for(const c of chunks.values()){ if(!c.group||!c.objCnt||Math.abs((c.cx+0.5)*CHUNK-X)>W.R+CHUNK/2||Math.abs((c.cz+0.5)*CHUNK-Z)>W.R+CHUNK/2) continue;
    for(const k in c.objCnt){ if(WSH_NO.has(k)||bare&&BARE.has(k)) continue; const v=c.meshes[k], M=c.objM[k], n=c.objCnt[k]; if(!v||!v.visible) continue; const tree=WSH_TREE.has(k), k1=bare&&k==='bush'?'bushb':k;
      for(let i=0,o=0;i<n;i++,o+=16){ if(M[o+5]===0&&M[o]===0&&M[o+2]===0) continue; const l=lv(M,o,tree); if(l>0) put(k1,M,o,l); } } }
  for(const c of CITIES){ if(Math.hypot(c.x-X,c.z-Z)>c.R+W.R) continue; const T=townTrees(c), M=T.M; for(let i=0,o=0;i<T.n;i++,o+=16){ if(M[o+5]===0) continue; const l=lv(M,o,true); if(l<0) continue; const [a,b]=T.K[i]; if(!b&&l>2) continue; if(a&&!(bare&&BARE.has(a))) put(a,M,o,l); if(b) put(b,M,o,l); } }
  const out=W.N; out.length=0;
  for(const kk in K){ const T=K[kk], n=T.n; if(!n) continue; let m=T.m;
    if(!m||m.instanceMatrix.array!==T.A){ if(m) m.dispose(); const c=T.A.length/16; m=T.m=new THREE.InstancedMesh(T.g,T.mat,1); m.instanceMatrix=new THREE.InstancedBufferAttribute(T.A,16); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor=new THREE.InstancedBufferAttribute(new Uint8Array(c*3),3); m.frustumCulled=false; m.matrixAutoUpdate=false; m.castShadow=true; m.userData.ws=1; if(T.dep) m.customDepthMaterial=floraDepth; }
    m.count=n; imSend(m.instanceMatrix,n); out.push([(T.g.index?T.g.index.count:T.g.attributes.position.count)*n,m]); }
  return out; }
