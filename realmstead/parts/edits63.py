# edits63: the thick grass drawn only where it can be seen (the owner, 20 December: "It's literally unplayable because it's so
# choppy and so laggy"). Its 22,500 tufts (`MDW`: a 75 m square of half-metre cells rolling along with the player, 8 triangles
# each) were one drawing, sent whole every frame: the tufts behind and beside the camera as well as before it, and the cells
# that grow nothing (paving, roads, water, the square's corners past the 36 m the tufts reach): 180,000 triangles in every
# view, the biggest single thing drawn (seed 4242: about 6,300 tufts in view). Now the square is kept in 36 blocks of 25 by 25
# cells (12.5 m; `MDW_BS`, `MDW_NB`), each its own drawing over its own part of the same arrays (`MDW.blocks`), and before
# each frame is drawn (`mdwCull`, from `cullChunks`) a block shows only while it has tufts and its box is in view within the
# reach the tufts fade out at: its cells' place in the rolling square (`mdwSpan`: cut in two where the square's edge runs
# through it), its tufts' lowest and highest ground (worked out again when one of its cells changes) and their reach (3.5 m
# about, 1.6 m up). Only the changed span of a block's cells is sent, block by block (`blo`, `bhi`).

r("""const MDW=(()=>{ const N=150, S=0.5, n=N*N, R=N*S/2-1.2;""", """const MDW_BS=25, MDW_NB=6;
// where cell (a,b) of the rolling square is kept: block by block, 25 by 25 cells each
function mdwK(a,b){ return (((b/MDW_BS|0)*MDW_NB+(a/MDW_BS|0))*MDW_BS+b%MDW_BS)*MDW_BS+a%MDW_BS; }
const MDW=(()=>{ const N=150, S=0.5, n=N*N, R=N*S/2-1.2;""")
r("""  const p4=new Float32Array(n*4), c4=new Float32Array(n*4), aP=new THREE.InstancedBufferAttribute(p4,4), aC=new THREE.InstancedBufferAttribute(c4,4); aP.setUsage(THREE.DynamicDrawUsage); aC.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP',aP); g.setAttribute('aC',aC); g.instanceCount=n;""",
  """  const p4=new Float32Array(n*4), c4=new Float32Array(n*4);""")
r("""  const mesh=new THREE.Mesh(g,m); mesh.frustumCulled=false; mesh.receiveShadow=true; mesh.castShadow=false; scene.add(mesh);""",
  """  const mesh=new THREE.Group(), blocks=[], BN=MDW_BS*MDW_BS;
  for(let B=0;B<MDW_NB*MDW_NB;B++){ const bg=new THREE.InstancedBufferGeometry(); bg.setIndex(g.index); for(const a of ['uv','position','normal','aH']) bg.setAttribute(a,g.attributes[a]);
    const bp=new THREE.InstancedBufferAttribute(p4.subarray(B*BN*4,(B+1)*BN*4),4), bc=new THREE.InstancedBufferAttribute(c4.subarray(B*BN*4,(B+1)*BN*4),4); bp.setUsage(THREE.DynamicDrawUsage); bc.setUsage(THREE.DynamicDrawUsage); bg.setAttribute('aP',bp); bg.setAttribute('aC',bc); bg.instanceCount=BN;
    const bm=new THREE.Mesh(bg,m); bm.frustumCulled=false; bm.receiveShadow=true; bm.castShadow=false; mesh.add(bm);
    blocks.push({mesh:bm,aP:bp,aC:bc,k0:B*BN,n:BN,bx:B%MDW_NB,bz:(B/MDW_NB)|0,ylo:1e9,yhi:-1e9}); }
  scene.add(mesh);""")
r("""  return {N,S,n,mesh,U,p4,c4,aP,aC,at,off,ptr:0,ci:1e9,cj:1e9,roll:0,key:'',on,tint:[0.30,0.48,0.05,0.6],lo:1e9,hi:-1}; })();""",
  """  return {N,S,n,mesh,blocks,U,p4,c4,at,off,ptr:0,ci:1e9,cj:1e9,roll:0,key:'',on,tint:[0.30,0.48,0.05,0.6],blo:new Int32Array(blocks.length).fill(1e9),bhi:new Int32Array(blocks.length).fill(-1),bd:new Uint8Array(blocks.length).fill(1)}; })();""")
r("""a=((i%N)+N)%N, b=((j%N)+N)%N, k=b*N+a,""", """a=((i%N)+N)%N, b=((j%N)+N)%N, k=mdwK(a,b),""")
r("""M.p4[o]=fx; M.p4[o+1]=fy; M.p4[o+2]=fz; M.p4[o+3]=fs; if(k<M.lo) M.lo=k; if(k>M.hi) M.hi=k; return true; }""",
  """M.p4[o]=fx; M.p4[o+1]=fy; M.p4[o+2]=fz; M.p4[o+3]=fs; const B=(k/(MDW_BS*MDW_BS))|0, l=k-B*MDW_BS*MDW_BS; if(l<M.blo[B]) M.blo[B]=l; if(l>M.bhi[B]) M.bhi[B]=l; M.bd[B]=1; return true; }""")
r("""k=((((j%N)+N)%N)*N+((i%N)+N)%N)*2;""", """k=mdwK(((i%N)+N)%N,((j%N)+N)%N)*2;""")
r("""  if(ch&&M.hi>=M.lo){ const a=M.lo*4, b=(M.hi+1)*4;
    for(const A of [M.aP,M.aC]){ const R=A.updateRange; if(R.count!==-1){ const e=Math.max(R.offset+R.count,b); R.offset=Math.min(R.offset,a); R.count=e-R.offset; } else { R.offset=a; R.count=b-a; } A.needsUpdate=true; } }
  M.lo=1e9; M.hi=-1; }""",
  """  if(ch) for(let B=0;B<M.blocks.length;B++){ if(M.bhi[B]<M.blo[B]) continue; const bl=M.blocks[B], a=M.blo[B]*4, b=(M.bhi[B]+1)*4;
    for(const A of [bl.aP,bl.aC]){ const R=A.updateRange; if(R.count!==-1){ const e=Math.max(R.offset+R.count,b); R.offset=Math.min(R.offset,a); R.count=e-R.offset; } else { R.offset=a; R.count=b-a; } A.needsUpdate=true; }
    M.blo[B]=1e9; M.bhi[B]=-1; } }
// a block of the thick grass shows while it has tufts and its box is in view within the reach the tufts fade out at; a block
// across the view's edge, while one of its 25 small squares of 5 by 5 cells (each with its own heights and biggest tuft) is.
// A tuft's blades reach 2.06 times its size from its root, the wind bends them up to 1.02 times more (`uW` 1.6 in a storm) and
// walking through parts those within a metre of the player 0.34 m; they stand up to 1.35 times its size, which shrinks to
// nothing from 62% of the reach they fade out at to all of it
const _mb=new THREE.Box3(), _mxs=[0,0,0,0], _mzs=[0,0,0,0];
function mdwBox(bl,c0,r0,len,lo,hi,sm,F,me,uR){ const M=MDW, N=M.N, S=M.S, nx=mdwSpan(c0,M.ci-N/2,N,len,_mxs), nz=mdwSpan(r0,M.cj-N/2,N,len,_mzs);
  for(let p=0;p<nx;p+=2) for(let q=0;q<nz;q+=2){ const x0=_mxs[p]*S, x1=(_mxs[p+1]+1)*S, z0=_mzs[q]*S, z1=(_mzs[q+1]+1)*S;
    // (the tufts fade out from 62% of the reach to all of it: the nearest root sets how big they can be here)
    const dx=Math.max(x0-me.x,0,me.x-x1), dz=Math.max(z0-me.z,0,me.z-z1), d=Math.sqrt(dx*dx+dz*dz); if(d>=uR) continue;
    const sz=sm*(1-smooth(uR*0.62,uR,d)), mg=3.1*sz+(d<1.1?0.35:0.05);
    _mb.min.set(x0-mg,lo-0.1,z0-mg); _mb.max.set(x1+mg,hi+1.4*sz+0.1,z1+mg); if(F.intersectsBox(_mb)) return boxWithin(F,_mb)?2:1; }
  return 0; }
function mdwCull(F){ const M=MDW; if(!M.mesh.visible) return; const BS=MDW_BS, me=M.U.uMe.value, uR=M.U.uR.value;
  for(let B=0;B<M.blocks.length;B++){ const bl=M.blocks[B];
    if(M.bd[B]){ M.bd[B]=0; const T=bl.sub||(bl.sub=new Float32Array(75)); for(let t=0;t<25;t++){ T[t*3]=1e9; T[t*3+1]=-1e9; T[t*3+2]=0; }
      let lo=1e9, hi=-1e9, sm=0;
      for(let l=0;l<bl.n;l++){ const k=(bl.k0+l)*4, s=M.p4[k+3]; if(!(s>0)) continue; const y=M.p4[k+1], t=(((l/BS|0)/5|0)*5+((l%BS)/5|0))*3;
        if(y<T[t]) T[t]=y; if(y>T[t+1]) T[t+1]=y; if(s>T[t+2]) T[t+2]=s; if(y<lo) lo=y; if(y>hi) hi=y; if(s>sm) sm=s; }
      bl.ylo=lo; bl.yhi=hi; bl.sm=sm; }
    let v=false;
    if(bl.yhi>=bl.ylo){ const w=mdwBox(bl,bl.bx*BS,bl.bz*BS,BS,bl.ylo,bl.yhi,bl.sm,F,me,uR);
      if(w===2) v=true;
      else if(w===1){ const T=bl.sub; for(let t=0;t<25&&!v;t++) if(T[t*3+1]>=T[t*3]) v=mdwBox(bl,bl.bx*BS+(t%5)*5,bl.bz*BS+(t/5|0)*5,5,T[t*3],T[t*3+1],T[t*3+2],F,me,uR)>0; } }
    bl.mesh.visible=v; } }
// the world cells a run of columns c0..c0+BS-1 holds in the square that starts at w0: one span, or two where the
// square's edge runs through it (from, to, from, to into out; the count back)
function mdwSpan(c0,w0,N,BS,out){ const s=(((c0-w0)%N)+N)%N; out[0]=w0+s; if(s+BS<=N){ out[1]=w0+s+BS-1; return 2; } out[1]=w0+N-1; out[2]=w0; out[3]=w0+s+BS-N-1; return 4; }""")
r("""  syncDecor(); forestSync();""", """  syncDecor(); forestSync(); mdwCull(frustum);""")
