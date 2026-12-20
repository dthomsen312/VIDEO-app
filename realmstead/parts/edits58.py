# edits58: the thick grass goes to the graphics card only when it changes (the owner, 20 December: "It's literally unplayable
# because it's so choppy and so laggy"). Each frame 40 of the grass's 22,500 cells are looked at again (mdwCell), and a cell
# counted as changed unless it was empty with the very same place, compared as a 32-bit store against the 64-bit place, so
# nearly every cell counted: both its buffers (aP, aC: 720 KB) went to the graphics card nearly every frame, standing still
# (tests/play/grass.test.mjs). Now a cell counts as changed only if what it holds changed (compared at 32 bits), and only the
# span of cells that changed since the last sending is sent (updateRange, widened if the last span has not gone yet).
r("""  let s=0; const h=groundAt(x,z);
  if(h>0.85&&SB.w<0.6){ const town=CITIES.length?cityOf(x,z,0):null, hi=h>44&&!town;""",
  """  let s=0, cch=false; const h=groundAt(x,z);
  if(h>0.85&&SB.w<0.6){ const town=CITIES.length?cityOf(x,z,0):null, hi=h>44&&!town;""")
r("""const v=0.95+0.16*hash2(i,j,615); M.c4[k*4]=_mc.r*v; M.c4[k*4+1]=_mc.g*v; M.c4[k*4+2]=_mc.b*v*0.95; M.c4[k*4+3]=r1*6.283+crop; } } }""",
  """const v=0.95+0.16*hash2(i,j,615), q=k*4, c0=Math.fround(_mc.r*v), c1=Math.fround(_mc.g*v), c2=Math.fround(_mc.b*v*0.95), c3=Math.fround(r1*6.283+crop);
          if(M.c4[q]!==c0||M.c4[q+1]!==c1||M.c4[q+2]!==c2||M.c4[q+3]!==c3){ M.c4[q]=c0; M.c4[q+1]=c1; M.c4[q+2]=c2; M.c4[q+3]=c3; cch=true; } } } }""")
r("""  const o=k*4; if(M.p4[o+3]===s&&M.p4[o]===x&&s===0) return false; M.p4[o]=x; M.p4[o+1]=h-0.03; M.p4[o+2]=z; M.p4[o+3]=s; return true; }""",
  """  const o=k*4, fx=Math.fround(x), fy=Math.fround(h-0.03), fz=Math.fround(z), fs=Math.fround(s);
  if(!cch&&M.p4[o+3]===fs&&M.p4[o]===fx&&(s===0||(M.p4[o+1]===fy&&M.p4[o+2]===fz))) return false;
  M.p4[o]=fx; M.p4[o+1]=fy; M.p4[o+2]=fz; M.p4[o+3]=fs; if(k<M.lo) M.lo=k; if(k>M.hi) M.hi=k; return true; }""")
r("""  if(ch){ M.aP.needsUpdate=true; M.aC.needsUpdate=true; } }""",
  """  if(ch&&M.hi>=M.lo){ const a=M.lo*4, b=(M.hi+1)*4;
    for(const A of [M.aP,M.aC]){ const R=A.updateRange; if(R.count!==-1){ const e=Math.max(R.offset+R.count,b); R.offset=Math.min(R.offset,a); R.count=e-R.offset; } else { R.offset=a; R.count=b-a; } A.needsUpdate=true; } }
  M.lo=1e9; M.hi=-1; }""")
r("""  return {N,S,n,mesh,U,p4,c4,aP,aC,at,off,ptr:0,ci:1e9,cj:1e9,roll:0,key:'',on,tint:[0.30,0.48,0.05,0.6]}; })();""",
  """  return {N,S,n,mesh,U,p4,c4,aP,aC,at,off,ptr:0,ci:1e9,cj:1e9,roll:0,key:'',on,tint:[0.30,0.48,0.05,0.6],lo:1e9,hi:-1}; })();""")
