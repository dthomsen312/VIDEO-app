# edits83: the far land made before play begins, and made again without a long frame (the owner, 20 December: "It's
# literally unplayable because it's so choppy and so laggy ... It needs to play smooth as possible").
#
# The land past the loaded squares, out to the horizon, is one backdrop of 20,161 points (`FARL`, `farLandStep`). A new world
# threw the title's away (`baseReset`) and it was made again in play, 6 ms a frame for the opening's first eight frames or so,
# the horizon bare meanwhile; the last of those frames knit its rings into a surface (an index list of 120,960 built afresh)
# and worked out its light (`computeVertexNormals`) in one go, 16.5 ms on seed 4242. Walking on, it is made again round you
# every 220 m, a slice of 1.5 ms a frame, each time with that one long last frame.
# Now it is made behind the loading card (`farLandNow`, in `startGame` after the world is set up), and in play the knitting is
# one index list made once for every far land (`FARL.IDX`: the same rings every time) and its light is worked out a slice at a
# time as its points are: each face's cross product added to its three corners in the faces' order, each sum kept in 32 bits,
# then each corner's made one long, exactly as three.js's computeVertexNormals does it (the same light to the bit).
# `tests/play/farland.test.mjs`.

# the rings knit the same way for every far land: made once
r("const farRingR=i=>FARL.R0*Math.pow(FARL.R1/FARL.R0,i/(FARL.RINGS-1));\n",
  """const farRingR=i=>FARL.R0*Math.pow(FARL.R1/FARL.R0,i/(FARL.RINGS-1));
// (edits83) the rings knit into one surface, the same for every far land, wound so each face looks up (v123): made once
FARL.IDX=(()=>{ const S=FARL.SEG, I=new Uint16Array((FARL.RINGS-1)*S*6); let o=0;
  for(let i=0;i<FARL.RINGS-1;i++) for(let j=0;j<S;j++){ const a=i*S+j, b=i*S+(j+1)%S, c=(i+1)*S+j, d=(i+1)*S+(j+1)%S;
    if(i%2){ I[o++]=a; I[o++]=d; I[o++]=c; I[o++]=a; I[o++]=b; I[o++]=d; } else { I[o++]=a; I[o++]=b; I[o++]=c; I[o++]=b; I[o++]=d; I[o++]=c; } }
  return I; })();
""")

# its light a slice at a time, then swapped in whole (its array made with the job's others)
r("FARL.job={cx,cz,k:0,n,pos:new Float32Array(n*3),col:new Float32Array(n*3),grow:new Float32Array(n)};",
  "FARL.job={cx,cz,k:0,n,pos:new Float32Array(n*3),col:new Float32Array(n*3),grow:new Float32Array(n),nrm:new Float32Array(n*3),f:0,nd:false};")
cut("  if(J.k<J.n) return;\n  // done: knit the rings into one surface and swap it in\n",
    "  FARL.mesh.position.set(J.cx,0,J.cz); FARL.cx=J.cx; FARL.cz=J.cz; FARL.job=null;\n}\n",
    """  if(J.k<J.n) return;
  // (edits83) done: its light worked out a slice at a time, as three.js's computeVertexNormals works it out (each face's cross
  // product added to its corners in the faces' order, each sum kept in 32 bits, then each corner's made one long), then swapped
  // in whole. In one go, with the rings knit afresh, it was the job's last frame: 5 to 16 ms
  const I=FARL.IDX, P=J.pos, N=J.nrm, nf=I.length/3;
  while(J.f<nf){ if(performance.now()-t0>=ms) return;
    for(let q=0;q<256&&J.f<nf;q++,J.f++){ const i=J.f*3, a=I[i]*3, b=I[i+1]*3, c=I[i+2]*3;
      const bx=P[b], by=P[b+1], bz=P[b+2], cbx=P[c]-bx, cby=P[c+1]-by, cbz=P[c+2]-bz, abx=P[a]-bx, aby=P[a+1]-by, abz=P[a+2]-bz;
      const x=cby*abz-cbz*aby, y=cbz*abx-cbx*abz, z=cbx*aby-cby*abx;
      const ax=N[a]+x, ay=N[a+1]+y, az=N[a+2]+z, bx2=N[b]+x, by2=N[b+1]+y, bz2=N[b+2]+z, cx=N[c]+x, cy=N[c+1]+y, cz=N[c+2]+z;
      N[a]=ax; N[a+1]=ay; N[a+2]=az; N[b]=bx2; N[b+1]=by2; N[b+2]=bz2; N[c]=cx; N[c+1]=cy; N[c+2]=cz; } }
  // each corner's made one long, then the swap, each a step of its own (made at once, behind the loading card, all in one)
  const once=ms>=1e6;
  if(!J.nd){ if(!once&&performance.now()-t0>0.25) return;
    for(let i=0;i<N.length;i+=3){ const x=N[i], y=N[i+1], z=N[i+2], k=1/(Math.sqrt(x*x+y*y+z*z)||1); N[i]=x*k; N[i+1]=y*k; N[i+2]=z*k; }
    J.nd=true; if(!once) return; }
  if(!once&&performance.now()-t0>0.25) return;
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(J.pos,3)); g.setAttribute('color',new THREE.BufferAttribute(J.col,3)); g.setAttribute('grow',new THREE.BufferAttribute(J.grow,1));
  g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setIndex(new THREE.BufferAttribute(I,1)); g.computeBoundingSphere();
  if(!FARL.mesh){ FARL.mesh=new THREE.Mesh(g,FARL.mat); FARL.mesh.frustumCulled=false; scene.add(FARL.mesh); } else { FARL.mesh.geometry.dispose(); FARL.mesh.geometry=g; }
""")

# made at once round the player, behind the loading card (and kept if the one already made is round them)
r("function farLandReset(){",
  """// (edits83) the far land made at once round the player: behind the loading card, so play begins with the horizon there
function farLandNow(){
  if(!player) return; const px=player.x, pz=player.z;
  if(FARL.mesh&&!FARL.job&&Math.hypot(px-FARL.cx,pz-FARL.cz)<=220) return;
  farLandStart(Math.round(px/24)*24,Math.round(pz/24)*24); farLandStep(1e9);
}
function farLandReset(){""")
r("setTimeout(()=>{ const _ts=performance.now(); try{ setup(); try{ rebuildWalls(); }catch(e){ console.error(e); } } finally {",
  "setTimeout(()=>{ const _ts=performance.now(); try{ setup(); try{ rebuildWalls(); }catch(e){ console.error(e); } try{ farLandNow(); }catch(e){ console.error(e); } } finally {")
