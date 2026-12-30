# edits206: what stands hidden is not drawn (parts/hidden.js): behind houses and towns' walls, and plants beside the picture.
r("const landBeside=c=>!!player&&",rd('hidden.js')+"const landBeside=c=>!!player&&")
# ---- a block's lists laid by squares of 10 m, by the thread that looks at it (seen.js); small things' blocks are only laid so ----
r("  const S=new Uint8Array(n); for(const d of o.eyes) look(I,n,S,o.res,d[0],d[1],d[2]);","""  // a stretch of a list laid by the square each triangle's middle stands in, neighbours one after another: where a square's own begin, how many, the box round them
  const lay=(J,s,e)=>{ const m=(e-s)/3, K=new Uint8Array(m), N=new Int32Array(256), at=new Int32Array(256), T=[], B=[], old=J.slice(s,e); for(let t=0;t<m;t++){ const q=old[t*3]*3, r=old[t*3+1]*3, w=old[t*3+2]*3, x=Math.min(15,((P[q]+P[r]+P[w])/3-a[0])/o.sq|0), z=Math.min(15,((P[q+2]+P[r+2]+P[w+2])/3-a[2])/o.sq|0); let k=0; for(let i=0;i<4;i++) k|=(x>>i&1)<<i*2|(z>>i&1)<<i*2+1; K[t]=k; N[k]++; }
    let p=s; const no=new Int32Array(256); for(let k=0;k<256;k++) if(N[k]){ no[k]=T.length/2; T.push(p,N[k]*3); at[k]=p; p+=N[k]*3; B.push(1e9,1e9,1e9,-1e9,-1e9,-1e9); }
    for(let t=0;t<m;t++){ const k=K[t], b=no[k]*6; for(let i=0;i<3;i++){ const v=old[t*3+i], j=v*3; J[at[k]++]=v; for(let c=0;c<3;c++){ const u=P[j+c]; if(u<B[b+c]) B[b+c]=u; if(u>B[b+3+c]) B[b+3+c]=u; } } }
    return {at:Int32Array.from(T),box:Float64Array.from(B)}; };
  if(o.only){ const J=I.slice(), all=lay(J,0,n*3); return {idx:J,all:[0,n*3],far:null,cell:0,cells:{all,rest:null,far:null,n:all.at.length/2}}; }
  const S=new Uint8Array(n); for(const d of o.eyes) look(I,n,S,o.res,d[0],d[1],d[2]);""")
r("  return {idx:J,all:[0,m*3],far,cell}; }","  const all=lay(J,0,m*3), rest=lay(J,m*3,n*3), fr=far&&lay(J,far[0],far[0]+far[1]); return {idx:J,all:[0,m*3],far,cell,cells:{all,rest,far:fr,n:Math.max((all.at.length+rest.at.length)/2,fr?fr.at.length/2:0)}}; }")
r("  A:{res:0.2,cells:[0.3,0.5,0.8],","  A:{sq:10,res:0.2,cells:[0.3,0.5,0.8],")
r("// asks what of mesh m can be seen (its list of triangles gets room for the plainer one). wait: it is sent to the card once the answer is there\nfunction seenAsk(m,wait){","// asks what of mesh m can be seen (its list of triangles gets room for the plainer one). wait: it is sent to the card once the answer is there; only: its list is but laid by squares\nfunction seenAsk(m,wait,only){")
r("room=Math.ceil(n*0.42/3)*3, I=new I0.constructor(n+room);","room=only?0:Math.ceil(n*0.42/3)*3, I=new I0.constructor(n+room);")
r("const d={id:++S.n,P:a.position.array.slice(),I:I0,X:{n:a.normal.data.array.slice(),c:a.color.data.array.slice(),s:a.surf.array.slice()},A:Object.assign({room},S.A)};","const X=only?null:{n:a.normal.data.array.slice(),c:a.color.data.array.slice(),s:a.surf.array.slice()}, d={id:++S.n,P:a.position.array.slice(),I:I0,X,A:Object.assign({room,only:!!only},S.A)};")
r("S.w.postMessage(d,[d.P.buffer,I0.buffer,d.X.n.buffer,d.X.c.buffer,d.X.s.buffer]); return true; }","S.w.postMessage(d,X?[d.P.buffer,I0.buffer,X.n.buffer,X.c.buffer,X.s.buffer]:[d.P.buffer,I0.buffer]); return true; }")
r("U.all=d.r.all; U.far=d.r.far; U.cell=d.r.cell;","U.all=d.r.all; U.far=d.r.far; U.cell=d.r.cell; U.cells=d.r.cells; U.only=d.r.idx.length===U.n&&!d.r.far;")
r("function seenOne(m,px){ const g=m.geometry, U=g.userData.seen; if(!U||!U.all) return;","function seenOne(m,px){ const g=m.geometry, U=g.userData.seen; if(!U||!U.all||U.only||!m.visible) return;")
r("asked=(key[0]==='b'||key[0]==='y')&&seenAsk(m,hold); if(slice","asked=(key[0]==='b'||key[0]==='y')&&seenAsk(m,hold); if(!asked&&key!=='glow') seenAsk(m,false,true); if(key!=='glow') hidOf(m); if(slice")
# (the houses and walls that are drawn, which a town that grows has no longer as soon as it is laid out anew)
r("else for(const m of wait) grp.add(m);\n  c.bare=false;\n","else for(const m of wait) grp.add(m);\n  c.bare=false; c.drawn={houses:c.houses,segs:c.segs,L:null};\n")
# ---- the picture ----
r("  pplLodTick(); seenLook(); farLook(); wallCull(); clkBegin();","  pplLodTick(); hidSee(); seenLook(); farLook(); wallCull(); hidLook(); clkBegin();")
r("renderer.setRenderTarget(null); renderer.render(scene,camera); if(CLK.f) clkTo(null); return; }","renderer.setRenderTarget(null); HID.in=true; try{ renderer.render(scene,camera); } finally{ HID.in=false; hidEnd(); } if(CLK.f) clkTo(null); return; }")
r("SHC.in=true; try{ renderer.render(scene,camera); } finally{ SHC.in=false; }","SHC.in=HID.in=true; try{ renderer.render(scene,camera); } finally{ SHC.in=HID.in=false; hidEnd(); }")
# ---- shadows: of what is hidden too ----
r("const shcMap=w=>new THREE.WebGLRenderTarget(","SHC.cam.layers.enable(SHADOW_ONLY);\nconst shcMap=w=>new THREE.WebGLRenderTarget(")
r("{ const SM=renderer.shadowMap, R5=SM.render; SM.render=function(l,s,c){\n","{ const SM=renderer.shadowMap, R5=SM.render; SM.render=function(l,s,c){ const ly=c.layers.mask; c.layers.enable(SHADOW_ONLY); try{ return R6.call(this,l,s,c); } finally{ c.layers.mask=ly; } }; function R6(l,s,c){\n")
# ---- plants: whose square each stands in, told as they are laid out ----
r("  const at=F.at||(F.at={}); for(const kk in cnt){ at[kk]=0; const n=cnt[kk];","  const own=F.own||(F.own={}); let cu=0; const at=F.at||(F.at={}); for(const kk in cnt){ at[kk]=0; const n=cnt[kk]; if(n&&!(own[kk]&&own[kk].length>=n)) own[kk]=new Int16Array(Math.ceil(n*1.35));")
r("  const put=(kk,M,o,C,p)=>{ const m=F.m[kk], i=at[kk]++,","  const put=(kk,M,o,C,p)=>{ const m=F.m[kk], i=at[kk]++; own[kk][i]=cu; const")
r("  for(const c of chunks.values()){ if(!c.fl) continue; if(c.fl===2){ const f=c.farM; for(let i=0;i<f.n;i++){ const [a,b]=f.K[i]; if(a&&!(bare&&BARE.has(a))) put(","  for(const c of chunks.values()){ if(!c.fl) continue; cu++; if(c.fl===2){ const f=c.farM; for(let i=0;i<f.n;i++){ const [a,b]=f.K[i]; if(a&&!(bare&&BARE.has(a))) put(")
r("  for(const T of TT) for(let i=0;i<T.n;i++){ const [a,b]=T.K[i], l=T.lv[i]; if(l<0) continue; if(a&&!(bare&&BARE.has(a))) put(flk(a)[l],T.M,i*16,T.C,i*3); if(b) put(flk(b)[l],T.M,i*16,GREY3,0); }\n","  for(const T of TT){ cu++; for(let i=0;i<T.n;i++){ const [a,b]=T.K[i], l=T.lv[i]; if(l<0) continue; if(a&&!(bare&&BARE.has(a))) put(flk(a)[l],T.M,i*16,T.C,i*3); if(b) put(flk(b)[l],T.M,i*16,GREY3,0); } }\n")
r("m.instanceMatrix.updateRange.count=cnt[kk]*16; m.instanceColor.updateRange.count=cnt[kk]*3; } } }\nconst GREY3","m.instanceMatrix.updateRange.count=cnt[kk]*16; m.instanceColor.updateRange.count=cnt[kk]*3; } }\n  hidLay(HPL,F.m,cnt,own,cu+1); }\nconst GREY3")
# ---- a realm's walls, people ----
r("const s=T[i].s, v=WALLC.F.intersectsSphere(s)||(SF","const s=T[i].s, v=WALLC.F.intersectsSphere(s)&&!(HID.n&&hidTile(T[i]))||(SF")
r("  if(!C.ok||!C.on) return false; C.f++; C.n=0; C.list.length=0;","  if(!C.ok||!C.on) return false; hidSee(); C.f++; C.n=0; C.list.length=0;")
r("  if(d>1.35&&frustum.intersectsSphere(C.sp)){ const px=C.vp/d,","  if(d>1.35&&frustum.intersectsSphere(C.sp)&&!(HID.n&&d>6&&hidBox(p.x-1,p.y-0.3,p.z-1,p.x+1,p.y+3,p.z+1)===1)){ const px=C.vp/d,")

# ---- the garden beds' plants (whose bed each is of) and the leaves of doors ----
r("D.S.clear(); for(const k in D.im) D.im[k].n=0;","D.S.clear(); D.cu=0; for(const k in D.im) D.im[k].n=0;")
r("for(const b of L){ const dx=cx-b.x, dz=cz-b.z, lx=Math.max(0,","for(const b of L){ D.cu++; const dx=cx-b.x, dz=cz-b.z, lx=Math.max(0,")
r("scene.add(m); B.m=m; B.cap=cap; }\n  const M=B.m.instanceMatrix.array,","scene.add(m); B.m=m; B.cap=cap; const w0=B.own; B.own=new Int16Array(cap); if(w0) B.own.set(w0); }\n  B.own[B.n]=BEDD.cu; const M=B.m.instanceMatrix.array,")
r("imSend(B.m.instanceMatrix,B.n); imSend(B.m.instanceColor,B.n); } }\n  }","imSend(B.m.instanceMatrix,B.n); imSend(B.m.instanceColor,B.n); } }\n  { const ms={}, n={}, own={}; for(const k in D.im){ const B=D.im[k]; if(B.m&&B.n){ ms[k]=B.m; n[k]=B.n; own[k]=B.own; } } hidLay(HBED,ms,n,own,D.cu+1); }\n  }")
r("X.drawn=n; X.move=false; }","X.drawn=n; X.move=false; cnt.far=X.far||0; hidLay(HDOOR,X.im,cnt,null,0); }")
