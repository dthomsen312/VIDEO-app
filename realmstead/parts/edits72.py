# edits72: the caves and arches of new land made a region at a time while a road is searched for (the owner, 20 December: "It's
# literally unplayable because it's so choppy and so laggy ... It needs to play smooth as possible"). A road search steers round
# the mouths of caves and the feet of arches (road23Gen's avoid asks colFeat), so the first time it looks at land not looked at
# before, that land's caves and arches are made: the region's and the eight round it (ensureReg, 192 m regions), up to nine in
# one step of the search. And each cave was marked on the map cell by cell over its whole box (addFeature: up to 288 by 216 m,
# 16,000 two-metre cells, each tested five ways against the cave's 8 m squares), 6.5 ms for a big one. So in a new world's first
# minutes a step of a road search took 11 to 31 ms where it made regions (seed 4242, three regions in one step).
# Now, before the search asks about a place whose regions are not all made (`avoid.reg`: the place road23Gen's avoid would
# make regions for, or none), it makes them one a step, giving the frame back after each (`regLack`, `regOne`, in ensureReg's
# order): for each cell it is about to look at (way23Gen) and each point a straightened stretch is tried at (lineCost says which
# and the stretch is tried again once they are made). The very regions avoid would have made, in the same order; other searches
# (a town's first roads behind the loading card, armies, envoys) as before. And a cave made by boltCave23 is marked from its own
# 8 m squares (`f.GB`, the squares in the order they were made): a cell's point is in the cave when it lies in one of its
# squares or 2 m beside one along a row or a column, as the cave's own test (`f.has`) has it, so each square marks the 6 by 4
# and 4 by 6 cells round it. The same cells as before.

# the cave keeps the list of its own 8 m squares (not enumerable: nothing else sees it)
r("const B=8, G=new Map(), key=(i,j)=>i*100003+j; let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;",
  "const B=8, G=new Map(), GB=[], key=(i,j)=>i*100003+j; let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;")
r("let L=G.get(k); if(!L) G.set(k,L={s:[],h:[],lo:1e9,hi:-1e9});",
  "let L=G.get(k); if(!L){ G.set(k,L={s:[],h:[],lo:1e9,hi:-1e9}); GB.push(i,j); }")
r("  f.has=(x,z)=>!!f.cell(x,z)||!!f.cell(x+2,z)||!!f.cell(x-2,z)||!!f.cell(x,z+2)||!!f.cell(x,z-2);",
  "  f.has=(x,z)=>!!f.cell(x,z)||!!f.cell(x+2,z)||!!f.cell(x-2,z)||!!f.cell(x,z+2)||!!f.cell(x,z-2);\n"
  "  Object.defineProperty(f,'GB',{value:GB});   // (edits72) its 8 m squares, for addFeature")

# the map from a two-metre cell to the caves and arches in it, in tiles of plain arrays: a Map of half a million cells keyed by
# gk's big numbers took 5 ms to take a big cave's 16,000 cells, and some tens of ms each time it grew past a power of two
r("const edits=new Map(), editCols=new Map(), featCols=new Map(), regGen=new Set(), regReady=new Set(), psCache=new Map();",
  "// (edits72) a Map from gk(i,j) to a cell's caves and arches, kept in 64 by 64 cell tiles of plain arrays (get, has, set, delete,\n"
  "// clear, size, as a Map's): taking a cave's thousands of cells is a write each, and it never stalls growing as a big Map does\n"
  "class CellMap{\n"
  "  constructor(){ this.T=new Map(); this.size=0; this.lk=NaN; this.lt=undefined; }\n"
  "  _t(tk){ if(tk!==this.lk){ this.lk=tk; this.lt=this.T.get(tk); } return this.lt; }\n"
  "  get(k){ const a=Math.floor(k/100003), i=a-50000, j=k-a*100003-50000, t=this._t(((i>>6)+8192)*16384+((j>>6)+8192)); return t?t.c[((i&63)<<6)|(j&63)]:undefined; }\n"
  "  has(k){ return this.get(k)!==undefined; }\n"
  "  set(k,v){ const a=Math.floor(k/100003), i=a-50000, j=k-a*100003-50000, tk=((i>>6)+8192)*16384+((j>>6)+8192); let t=this._t(tk);\n"
  "    if(!t){ t={c:new Array(4096),n:0}; this.T.set(tk,t); this.lt=t; } const q=((i&63)<<6)|(j&63); if(t.c[q]===undefined){ t.n++; this.size++; } t.c[q]=v; return this; }\n"
  "  delete(k){ const a=Math.floor(k/100003), i=a-50000, j=k-a*100003-50000, tk=((i>>6)+8192)*16384+((j>>6)+8192), t=this._t(tk); if(!t) return false;\n"
  "    const q=((i&63)<<6)|(j&63); if(t.c[q]===undefined) return false; t.c[q]=undefined; this.size--; if(--t.n===0){ this.T.delete(tk); this.lt=undefined; } return true; }\n"
  "  clear(){ this.T.clear(); this.size=0; this.lk=NaN; this.lt=undefined; }\n"
  "}\n"
  "const edits=new Map(), editCols=new Map(), featCols=new CellMap(), regGen=new Set(), regReady=new Set(), psCache=new Map();")

# a cave marked from its squares: the cells f.has passes, without testing every cell of its box; a cell's list is shared by the
# cells that hold only this cave, and a list is never changed in place (a cell taking another feature gets a new one)
r("  for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ if(f.has&&!f.has(i*CELL,j*CELL)) continue; const k=gk(i,j); let L=featCols.get(k); if(!L){ L=[]; featCols.set(k,L); } L.push(f); }",
  "  if(f.has&&f.GB&&CELL===2){ // (edits72) a cell's point (2i,2j) is in the cave if it or the point 2 m beside it along a row or a column lies in one of its\n"
  "    // 8 m squares: a square (bi,bj) gives the cells 4bi-1..4bi+4 by 4bj..4bj+3 and 4bi..4bi+3 by 4bj-1..4bj+4\n"
  "    const W=j1-j0+1, M=new Uint8Array((i1-i0+1)*W), Q=f.GB, one=[f], mk=(a0,a1,b0,b1)=>{ for(let i=Math.max(a0,i0);i<=Math.min(a1,i1);i++) for(let j=Math.max(b0,j0);j<=Math.min(b1,j1);j++) M[(i-i0)*W+j-j0]=1; };\n"
  "    for(let q=0;q<Q.length;q+=2){ const a=4*Q[q], b=4*Q[q+1]; mk(a-1,a+4,b,b+3); mk(a,a+3,b-1,b+4); }\n"
  "    for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ if(!M[(i-i0)*W+j-j0]) continue; const k=gk(i,j), L=featCols.get(k); featCols.set(k,L?L.concat(one):one); } }\n"
  "  else for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ if(f.has&&!f.has(i*CELL,j*CELL)) continue; const k=gk(i,j), L=featCols.get(k); featCols.set(k,L?L.concat([f]):[f]); }")

# one region at a time: is any of the nine round (x,z) not made yet; make the first of them
r("  for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) genReg(rx+a,rz+b);\n}",
  "  for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) genReg(rx+a,rz+b);\n}\n"
  "// (edits72) the regions round a place made one at a time (in ensureReg's order), for a search that gives the frame back between them\n"
  "function regLack(x,z){ if(GEN<6) return false; const rx=Math.floor(x/FREG), rz=Math.floor(z/FREG), key=(rx+50000)*100003+(rz+50000); if(regReady.has(key)) return false;\n"
  "  for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) if(!regGen.has((rx+a+50000)*100003+(rz+b+50000))) return true; regReady.add(key); return false; }\n"
  "function regOne(x,z){ const rx=Math.floor(x/FREG), rz=Math.floor(z/FREG); for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) if(!regGen.has((rx+a+50000)*100003+(rz+b+50000))){ genReg(rx+a,rz+b); return; } }")

# the road job's avoid: where it would make regions (a place outside the towns: colFeat makes them round its two-metre cell)
r("  const avoid=(x,z)=>{ for(const c of CITIES){ const r=(c.grid?c.gS*1.2:c.R)+14, dx=x-c.x, dz=z-c.z; if(dx*dx+dz*dz<r*r&&!(c.grid&&Math.max(Math.abs(dx),Math.abs(dz))>c.gS+16)) return true; } const i=Math.round(x/CELL), j=Math.round(z/CELL); if(colFeat(i,j)&&featBlocks(i,j)) return true; return structs.length?near23(x,z):false; };",
  "  const avoid=(x,z)=>{ for(const c of CITIES){ const r=(c.grid?c.gS*1.2:c.R)+14, dx=x-c.x, dz=z-c.z; if(dx*dx+dz*dz<r*r&&!(c.grid&&Math.max(Math.abs(dx),Math.abs(dz))>c.gS+16)) return true; } const i=Math.round(x/CELL), j=Math.round(z/CELL); if(colFeat(i,j)&&featBlocks(i,j)) return true; return structs.length?near23(x,z):false; };\n"
  "  avoid.reg=(x,z)=>{ const i=Math.round(x/CELL), j=Math.round(z/CELL); if(!regLack(i*CELL,j*CELL)) return null; for(const c of CITIES){ const r=(c.grid?c.gS*1.2:c.R)+14, dx=x-c.x, dz=z-c.z; if(dx*dx+dz*dz<r*r&&!(c.grid&&Math.max(Math.abs(dx),Math.abs(dz))>c.gS+16)) return null; } return [i*CELL,j*CELL]; };   // (edits72) the place avoid would make regions round, or null")

# the search: before a cell is looked at for the first time (at() asks avoid, but not at the ends), its regions a step at a time
r("for(const [di,dj] of WAYD){ const ni=i+di, nj=j+dj, B=at(ni,nj); if(!B) continue;",
  "for(const [di,dj] of WAYD){ const ni=i+di, nj=j+dj;\n"
  "      if(avoid&&avoid.reg&&!cell.has(key(ni,nj))&&!((Math.abs(ni-si)<3&&Math.abs(nj-sj)<3)||(Math.abs(ni-tx)<3&&Math.abs(nj-tz)<3))){ const p=avoid.reg(ni*S,nj*S); if(p) while(regLack(p[0],p[1])){ regOne(p[0],p[1]); yield; } }   // (edits72) its land's caves and arches a region a step\n"
  "      const B=at(ni,nj); if(!B) continue;")

# a straightened stretch: a point whose regions are not made stops the try (NaN), they are made a step at a time, and it is tried again
r("const lineCost=(a,b)=>{ const L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.ceil(L/8));",
  "let lack=null; const lineCost=(a,b)=>{ const L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.ceil(L/8));")
r("if(s<n&&((avoid&&avoid(x,z))||(hard&&hard(x,z)))) return Infinity;",
  "if(s<n&&avoid&&avoid.reg){ const p=avoid.reg(x,z); if(p){ lack=p; return NaN; } } if(s<n&&((avoid&&avoid(x,z))||(hard&&hard(x,z)))) return Infinity;")
r("const Q=[P[0]], sc=[]; const SC=q=>sc[q]===undefined?(sc[q]=lineCost(P[q],P[q+1])):sc[q]; let i=0; while(i<P.length-1){ let best=i+1; for(let j=Math.min(P.length-1,i+7);j>i+1;j--){ let pc=0; for(let q=i;q<j;q++) pc+=SC(q); const lc=lineCost(P[i],P[j]); if(lc<Infinity&&lc<=pc*1.04){ best=j; break; } } Q.push(P[best]); i=best; yield; }",
  "const Q=[P[0]], sc=[]; const SC=q=>sc[q]===undefined||sc[q]!==sc[q]?(sc[q]=lineCost(P[q],P[q+1])):sc[q]; let i=0; while(i<P.length-1){ let best=i+1;\n"
  "    for(;;){ lack=null; best=i+1; for(let j=Math.min(P.length-1,i+7);j>i+1;j--){ let pc=0; for(let q=i;q<j&&!lack;q++) pc+=SC(q); if(lack) break; const lc=lineCost(P[i],P[j]); if(lack) break; if(lc<Infinity&&lc<=pc*1.04){ best=j; break; } }\n"
  "      if(!lack) break; while(regLack(lack[0],lack[1])){ regOne(lack[0],lack[1]); yield; } }   // (edits72) a stretch tried over land whose caves are not made: made a region a step, then tried again\n"
  "    Q.push(P[best]); i=best; yield; }")
