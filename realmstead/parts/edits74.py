# edits74: less garbage (the owner, 20 December: "It's literally unplayable because it's so choppy and so laggy ... It needs
# to play smooth as possible"). In a new world's first minutes the game threw away about 3.9 MB a frame standing still (seed
# 4242, the heap's growth over frames with no collection), so memory was cleared every eight frames or so, 1 to 4 ms each
# here, and a full collection of 12 to 25 ms every few seconds. Over half of it was the land's noise: a call that returns a
# number not kept as a whole number boxes it, and hash2 was called four times a corner square from vnoise, vnoise once an
# octave from fbm and ridged26, each boxing its answer and the numbers handed to it (hash2 alone 0.97 MB a frame, fbm 0.29,
# rawH26's own calls 0.67).
# Now vnoise works out its four corners' hashes itself, and fbm and ridged26 work out each octave's noise themselves: the
# same operations in the same order (the same land to the last bit), no call inside them to box anything.

def _hash(X, Y, out):
    # hash2's body for the corner (X,Y), the seed's part S already worked out, its answer in `out`
    return (f"h={X}^{Y}^S; h=Math.imul(h^(h>>>13),1274126177); h=Math.imul(h^(h>>>16),2246822519); h^=h>>>15; const {out}=(h>>>0)/4294967296;")

def _corners(xe, ye, se, sd):
    # the noise at (xe,ye) for seed se, as vnoise works it out: leaves `nv`
    return (f"const X_=({xe}), Y_=({ye}), xi=Math.floor(X_), yi=Math.floor(Y_), xf=X_-xi, yf=Y_-yi, u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);\n"
            f"    const S=Math.imul(((({se})|0)+{sd})|0,1442695041), X0=Math.imul(xi|0,374761393), X1=Math.imul((xi+1)|0,374761393), Y0=Math.imul(yi|0,668265263), Y1=Math.imul((yi+1)|0,668265263); let h;\n"
            f"    {_hash('X0','Y0','c00')}\n    {_hash('X1','Y0','c10')}\n    {_hash('X0','Y1','c01')}\n    {_hash('X1','Y1','c11')}\n"
            f"    const nv=c00+(c10-c00)*u+(c01-c00)*v+(c00-c10-c01+c11)*u*v;")

r("""function vnoise(x,y,s){
  const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi;
  const u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
  const a=hash2(xi,yi,s), b=hash2(xi+1,yi,s), c=hash2(xi,yi+1,s), d=hash2(xi+1,yi+1,s);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}""",
"""function vnoise(x,y,s){   // (edits74) the corners' hashes worked out here as hash2 works them: no call to box its answer
  """ + _corners('x', 'y', 's', 'Math.imul(SEED,31)') + """
  return nv;
}""")

r("function fbm(x,y,s,o){ let t=0,a=1,f=1,n=0; for(let i=0;i<o;i++){ t+=vnoise(x*f,y*f,s+i*17)*a; n+=a; a*=0.5; f*=2.03; } return t/n; }",
"""function fbm(x,y,s,o){ let t=0,a=1,f=1,n=0; const SD=Math.imul(SEED,31);   // (edits74) each octave's noise worked out here, as vnoise does
  for(let i=0;i<o;i++){ """ + _corners('x*f', 'y*f', 's+i*17', 'SD') + """
    t+=nv*a; n+=a; a*=0.5; f*=2.03; }
  return t/n; }""")

r("""function ridged26(x,y,s,o){ let t=0,a=0.5,f=1,w=1,n=0;
  for(let i=0;i<o;i++){ let v=1-softAbs26(vnoise(x*f,y*f,s+i*13)*2-1,RIDGE26_K)/RIDGE26_M; v*=v; v*=w; w=clamp(v*1.6,0,1); t+=v*a; n+=a; a*=0.5; f*=2.1;""",
"""function ridged26(x,y,s,o){ let t=0,a=0.5,f=1,w=1,n=0; const SD=Math.imul(SEED,31);   // (edits74) each octave's noise worked out here, as vnoise does
  for(let i=0;i<o;i++){ let r6; { """ + _corners('x*f', 'y*f', 's+i*13', 'SD') + """
    const q=nv*2-1; r6=Math.sqrt(q*q+RIDGE26_K*RIDGE26_K)-RIDGE26_K; }
    let v=1-r6/RIDGE26_M; v*=v; v*=w; { const c=v*1.6; w=c<0?0:c>1?1:c; } t+=v*a; n+=a; a*=0.5; f*=2.1;""")

# The mountain paths' trail search kept its open list as [cost, key] pairs, swapped by making a pair of them, and turned each
# key back into [i, j]: three small arrays a step. Now the costs and keys are kept side by side (`hF`, `hK`), swapped by
# hand, in the same order (the same comparisons, so the same path), and a key is turned back where it is used.
r("  const heap=[], push=(f,k)=>{ heap.push([f,k]); let n=heap.length-1; while(n){ const p=(n-1)>>1; if(heap[p][0]<=heap[n][0]) break; [heap[p],heap[n]]=[heap[n],heap[p]]; n=p; } };\n"
  "  const pop=()=>{ const t=heap[0], l=heap.pop(); if(heap.length){ heap[0]=l; let n=0; for(;;){ const a=2*n+1, b=a+1; let m=n; if(a<heap.length&&heap[a][0]<heap[m][0]) m=a; if(b<heap.length&&heap[b][0]<heap[m][0]) m=b; if(m===n) break; [heap[m],heap[n]]=[heap[n],heap[m]]; n=m; } } return t; };",
  "  // (edits74) the costs and keys side by side, swapped by hand: no array made a step\n"
  "  const hF=[], hK=[], push=(f,k)=>{ hF.push(f); hK.push(k); let n=hF.length-1; while(n){ const p=(n-1)>>1; if(hF[p]<=hF[n]) break; const tf=hF[p], tk=hK[p]; hF[p]=hF[n]; hK[p]=hK[n]; hF[n]=tf; hK[n]=tk; n=p; } };\n"
  "  const pop=()=>{ const k0=hK[0], lf=hF.pop(), lk=hK.pop(); if(hF.length){ hF[0]=lf; hK[0]=lk; let n=0; for(;;){ const a=2*n+1, b=a+1; let m=n; if(a<hF.length&&hF[a]<hF[m]) m=a; if(b<hF.length&&hF[b]<hF[m]) m=b; if(m===n) break; const tf=hF[m], tk=hK[m]; hF[m]=hF[n]; hK[m]=hK[n]; hF[n]=tf; hK[n]=tk; n=m; } } return k0; };")
r("  while(heap.length){\n    const [,k]=pop(); if(closed.has(k)) continue; closed.add(k);\n    const [i,j]=unkey(k), h=H(i,j), dp=Math.hypot(i-pi,j-pj)*C;",
  "  while(hF.length){\n    const k=pop(); if(closed.has(k)) continue; closed.add(k);\n    const i=Math.floor(k/65536)-32768, j=k%65536-32768, h=H(i,j), dp=Math.hypot(i-pi,j-pj)*C;   // (edits74) as unkey, no array")

# The woods' layout made a string for every plant it put, each time (its kind and level: k+l): the same strings kept per kind now.
r("const GREY3=new Float32Array([0.85,0.85,0.85]);",
  "const GREY3=new Float32Array([0.85,0.85,0.85]);\n"
  "const FLK={};   // (edits74) a kind's key at each level, made once: [k+0, k+1, k+2, k+3]\n"
  "function flk(k){ return FLK[k]||(FLK[k]=[k+0,k+1,k+2,k+3]); }")
r("    for(let i=0;i<n;i++){ const o=i*16; if(M[o+5]===0&&M[o]===0&&M[o+2]===0){ lv[i]=-1; continue; } const dx=M[o+12]-cp.x, dz=M[o+14]-cp.z, dy=M[o+13]-cp.y, s=Math.max(0.6,M[o+5]), d=(dx*dx+dz*dz+dy*dy)/(s*s); const l=Math.min(nl-1,d<D0?0:d<D1?1:d<D2?2:3); lv[i]=l; const kk=k+l; cnt[kk]=(cnt[kk]||0)+1; } } }",
  "    const LK=flk(k); for(let i=0;i<n;i++){ const o=i*16; if(M[o+5]===0&&M[o]===0&&M[o+2]===0){ lv[i]=-1; continue; } const dx=M[o+12]-cp.x, dz=M[o+14]-cp.z, dy=M[o+13]-cp.y, s=Math.max(0.6,M[o+5]), d=(dx*dx+dz*dz+dy*dy)/(s*s); const l=Math.min(nl-1,d<D0?0:d<D1?1:d<D2?2:3); lv[i]=l; const kk=LK[l]; cnt[kk]=(cnt[kk]||0)+1; } } }")
r("for(let i=0;i<f.n;i++){ const [a,b]=f.K[i]; if(a&&!(bare&&BARE.has(a))) cnt[a+3]=(cnt[a+3]||0)+1; if(b) cnt[b+3]=(cnt[b+3]||0)+1; } continue; }",
  "for(let i=0;i<f.n;i++){ const [a,b]=f.K[i]; if(a&&!(bare&&BARE.has(a))){ const ka=flk(a)[3]; cnt[ka]=(cnt[ka]||0)+1; } if(b){ const kb=flk(b)[3]; cnt[kb]=(cnt[kb]||0)+1; } } continue; }")
r("for(let i=0;i<f.n;i++){ const [a,b]=f.K[i]; if(a&&!(bare&&BARE.has(a))) put(a+3,f.M,i*16,f.C,i*3); if(b) put(b+3,f.M,i*16,GREY3,0); } continue; }",
  "for(let i=0;i<f.n;i++){ const [a,b]=f.K[i]; if(a&&!(bare&&BARE.has(a))) put(flk(a)[3],f.M,i*16,f.C,i*3); if(b) put(flk(b)[3],f.M,i*16,GREY3,0); } continue; }")
r("const lv=c.lod[k]; for(let i=0;i<n;i++) if(lv[i]>=0) put(k+lv[i],M,i*16,C,i*3); } }",
  "const lv=c.lod[k], LK=flk(k); for(let i=0;i<n;i++) if(lv[i]>=0) put(LK[lv[i]],M,i*16,C,i*3); } }")
