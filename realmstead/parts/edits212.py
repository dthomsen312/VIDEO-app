# A frame's own work made lighter (the owner's laptop, 30 December: 14 to 24 ms of it in a frame of 16.7)

# ---- walls asked for by the point: each square's list has its places and reaches side by side (as pushing people out has), so a wall out of reach costs three numbers ----
r("""function cellPush27(e,L){ const n=L.length; let q=L.q; if(L.qv!==COLV27){ if(!q||q.length!==n*3) q=L.q=new Float64Array(n*3); for(let i=0;i<n;i++){ const w=L[i], b=w.br||3; q[i*3]=w.x; q[i*3+1]=w.z; q[i*3+2]=b*b; } L.qv=COLV27; }
""","""function colsQuick(L){ const n=L.length; let q=L.q; if(!q||q.length!==n*3) q=L.q=new Float64Array(n*3); for(let i=0;i<n;i++){ const w=L[i], b=w.br||3; q[i*3]=w.x; q[i*3+1]=w.z; q[i*3+2]=b*b; } L.qv=COLV27; return q; }
function cellPush27(e,L){ const n=L.length, q=L.qv===COLV27?L.q:colsQuick(L);
""")
r("""  const inBox=w=>{ if(w.rd){ const d=Math.hypot(x-w.x,z-w.z); return d<w.rd.r+0.15&&(w.rd.full||d>w.rd.ri-0.15); }""","""  if(CITIES.length){ const L=cityColsAt(x,z); if(L){ const q=L.qv===COLV27?L.q:colsQuick(L); for(let i=0,k=0,n=L.length;i<n;i++,k+=3){ const dx=x-q[k], dz=z-q[k+1]; if(dx*dx+dz*dz>q[k+2]) continue; const w=L[i]; if(!w.gate&&!w.animal&&!w.chain&&(!skip||w.own!==skip)&&camIn(w,x,z)&&camTall(w,x,y,z)) return true; } } }
  if(innGrid.size){ const L=innGrid.get((Math.floor(x/WG)+5000)*10007+(Math.floor(z/WG)+5000)); if(L) for(const w of L) if((!skip||w.own!==skip)&&camIn(w,x,z)&&camTall(w,x,y,z)) return true; }   // (edits172)
  const S=structPos(), X=S.x, Z=S.z, C=S.c; for(let i=0,n=S.n;i<n;i++){ if(Math.abs(X[i]-x)+Math.abs(Z[i]-z)>C[i]) continue; const s=structs[i];
    const L=s.cols.length>24?(structGrid(s).get((Math.floor(x/WG)+5000)*10007+(Math.floor(z/WG)+5000))||{c:[]}).c:s.cols;
    for(const w of L) if(camIn(w,x,z)&&camTall(w,x,y,z)) return true; }
  return false;
}
function camTall(w,x,y,z){ if(w.lo!==undefined&&y<w.lo) return false; return y<(w.hi!==undefined?w.hi:groundAt(x,z)+(w.wall?12:6.5)); }
function camIn(w,x,z){ if(w.rd){ const d=Math.hypot(x-w.x,z-w.z); return d<w.rd.r+0.15&&(w.rd.full||d>w.rd.ri-0.15); }""")
i=s.find("Math.abs(lz)<(w.hz||0.42)+0.15; };\n  const tall=w=>{ const g=groundAt(x,z);"); j=s.find("// how long each part of a frame takes (a running average, in ms)",i); assert 0<i<j<i+1700
s=s[:i]+"Math.abs(lz)<(w.hz||0.42)+0.15; }\n"+s[j:]
# (the buildings' places side by side: also how near one must be to stand in a wall of theirs, and the round of their ground)
r("""S.r=new Float64Array(c); }
  for(let i=0;i<n;i++){ const s=L[i]; S.x[i]=s.x; S.z[i]=s.z; S.r[i]=s.big||(s.cols?120:400); }""","""S.r=new Float64Array(c); S.c=new Float64Array(c); S.f=new Float64Array(c); }
  const all=S.list!==L||S.n!==n||S.v!==structVer||((S.k=(S.k+1)&15)===0);
  for(let i=0;i<n;i++){ const s=L[i], r=s.big||(s.cols?120:400); S.x[i]=s.x; S.z[i]=s.z; if(all||S.r[i]!==r){ const b=BSIZE[s.type]; S.r[i]=r; S.c[i]=s.cols?s.big?Math.sqrt(s.big)+10:16:-1; S.f[i]=b?Math.hypot(b[0],b[1])/2+(s.mini||s.bare?2:0):-1e9; } }""")
r("const SPOS={x:new Float64Array(256),z:new Float64Array(256),r:new Float64Array(256),","const SPOS={x:new Float64Array(256),z:new Float64Array(256),r:new Float64Array(256),c:new Float64Array(256),f:new Float64Array(256),k:0,")
r("""  for(const s of structs){ const b=BSIZE[s.type]; if(!b) continue; const dx=x-s.x, dz=z-s.z, R=Math.hypot(b[0],b[1])/2+pad+(s.mini||s.bare?2:0); if(dx*dx+dz*dz>R*R) continue; if(s.bare)""","""  const S=structPos(), X=S.x, Z=S.z, F=S.f; for(let i=0,n=S.n;i<n;i++){ const dx=x-X[i], dz=z-Z[i], R=F[i]+pad; if(R<0||dx*dx+dz*dz>R*R) continue; const s=structs[i], b=BSIZE[s.type]; if(s.bare)""")

# ---- who stands in the sun: four asked a frame, you before all, then first come, first served; up to twelve while some have never been asked (you come into a crowd) ----
r("""  const shade=o=>{ if(!(o._shT>now)){ o._shT=now+260+Math.random()*240; o._sh=sunHidden(o.x,o.y,o.z); } return o._sh?0:1; };""","""  const shade=o=>{ if(!(o._shT>now)&&!o._shQ){ o._shQ=1; if(o===player||o._shT===undefined) SUNQ.unshift(o); else SUNQ.push(o); } return o._sh?0:1; };""")
r("""  for(let k=0;k<2;k++){ BLOBS[k].count=n[k]; imSend(BLOBS[k].instanceMatrix,n[k]); }
  propBlobs();""","""  for(let k=0;SUNQ.length&&k<(SUNQ[0]._shT===undefined?12:4);){ const o=SUNQ.shift(); o._shQ=0; if(o.dead||Math.abs(o.x-player.x)+Math.abs(o.z-player.z)>60) continue; k++; o._shT=now+260+Math.random()*240; o._sh=sunHidden(o.x,o.y,o.z); }
  for(let k=0;k<2;k++){ BLOBS[k].count=n[k]; imSend(BLOBS[k].instanceMatrix,n[k]); }
  propBlobs();""")
r("function blobTick(){","const SUNQ=[];   // (edits212) who waits to be asked whether they stand in the sun\nfunction blobTick(){")

# ---- what is out of the picture is not posed: the lent figures, animals, wagons and their teams (people of the crowd: edits99) ----
r("""function vculOut(R){ const p=R.g.position, x=p.x, y=p.y+1, z=p.z, r=VCUL.R, P=frustum.planes, L=VCUL.L, T=R.sh!==false?Math.min(400,(1+r+VCUL.FLOOR)/VCUL.dn):0;
  for(""","""function vculOut(R){ const p=R.g.position; return vculBall(p.x,p.y+1,p.z,VCUL.R,R.sh!==false?1+VCUL.R+VCUL.FLOOR:0); }
// (edits212) the same for one near you, whose shadow is followed 2.5 m under its feet where the ground it falls on is no lower
function vculGone(R,r){ const p=R.g.position, L=VCUL.L, k=3.5/VCUL.dn; r=r||VCUL.R; return vculBall(p.x,p.y+1,p.z,r,R.sh===false?0:1+r+(groundAt(p.x+L.x*k,p.z+L.z*k)<p.y-2?VCUL.FLOOR:2.5)); }
function vculBall(x,y,z,r,fall){ const P=frustum.planes, L=VCUL.L, T=Math.min(400,fall/VCUL.dn);
  for(""")
r("""      if(m.ppl) pplFollow(m,dt);
""","""      if(m.ppl){ const F=m.ppl, o=VCUL.on&&!!player&&vculGone(R); if(o!==!!F.vo){ F.vo=o; F.g.visible=!o; } if(o){ F.model.lx=m.x; F.model.lz=m.z; VCUL.n++; } else pplFollow(m,dt); }
""")
r("function pplLend(F,m){ F.m=m; m.ppl=F; m.rig.mesh.visible=false; F.g.visible=true;","function pplLend(F,m){ F.m=m; m.ppl=F; m.rig.mesh.visible=false; F.g.visible=true; F.vo=false;")
r("""    else { R.mov=!!m.moving||m.swing>0; if(!beastStep(R,m,dt)){""","""    else if(vculBeast(R,m)) VCUL.n++;
    else { R.mov=!!m.moving||m.swing>0; if(!beastStep(R,m,dt)){""")
r("""const shSphere=new THREE.Sphere();
function rigShadows(){""","""// (an animal nobody sees: its lent shape rests where it is, so it does not think it leapt here when it is seen again; far off it is given back)
function vculBeast(R,m){ const o=VCUL.on&&!!player&&!m.ridden&&vculGone(R); if(o!==!!R.vo){ R.vo=o; R.g.visible=!o; } if(!o) return false; const B=R.beast; if(B){ B.lx=m.x; B.lz=m.z; if(Math.hypot(m.x-player.x,m.z-player.z)>BFAR) beastDrop(R); } return true; }
const shSphere=new THREE.Sphere();
function rigShadows(){""")
r("""  const on=w.on&&see; w.g.visible=on; if(w.fg) w.fg.visible=on;
  if(on){""","""  const far=Math.hypot(hx-Q[0],hz-Q[1])/2+2.8, out=VCUL.on&&!!player&&player.riding!==m&&vculBall((hx+Q[0])/2,m.y+1.2,(hz+Q[1])/2,far,d<130?4+far:0), on=w.on&&see&&!out; w.shown=w.on&&see; w.g.visible=on; if(w.fg) w.fg.visible=on; if(out) VCUL.n++;
  if(on){""")
r("q.walk=(m.walk||0)+i*0.31; r.g.visible=see; r.g.position.set(q.x,q.y,q.z); r.g.rotation.y=a; if(!see) continue;","q.walk=(m.walk||0)+i*0.31; r.g.visible=see&&!out; r.g.position.set(q.x,q.y,q.z); r.g.rotation.y=a; if(!see) continue; if(out){ const B=r.beast; if(B){ B.lx=q.x; B.lz=q.z; if(player&&Math.hypot(q.x-player.x,q.z-player.z)>BFAR) beastDrop(r); } continue; }")
r("w.left=true; w.t=0;","w.left=true; w.t=0; w.g.visible=true; if(w.fg) w.fg.visible=true;")
r("if(!w.on||w.left||!w.g.visible) continue;","if(!w.on||w.left||!w.shown) continue;")

# ---- who is behind you, 24 m off or more, thinks every second frame, with that frame's time too (as the townsfolk past 45 m do) ----
r("const lodM=near>110?3:near>45&&m.kind==='citizen'?1:0;","const lodM=near>110?3:near>45&&m.kind==='citizen'||near>24&&m.rig&&(m.rig.vc===1||m.rig.vo)?1:0;")

# ---- the frame reports: the picture's own work in four parts (ms: where everything stands, what of it is in view, shadows, the drawing calls), a running average ----
r("""  renderer.setRenderTarget(POST.rt); SHC.in=HID.in=true; try{ renderer.render(scene,camera); } finally{ SHC.in=HID.in=false; hidEnd(); }""","""  renderer.setRenderTarget(POST.rt); SHC.in=HID.in=true; DRW.i=1; DRW.t=performance.now(); try{ renderer.render(scene,camera); } finally{ SHC.in=HID.in=false; hidEnd(); drwAt(4); DRW.i=0; }""")
r("function renderFrame(dl,dusk){","""const DRW={i:0,t:0,a:[0,0,0,0]};
function drwAt(k){ const D=DRW; if(D.i!==k) return; const n=performance.now(); D.a[k-1]=D.a[k-1]*0.95+(n-D.t)*0.05; D.t=n; D.i=k+1; }
function renderFrame(dl,dusk){""")
r("scene.onBeforeRender=function(r,s,c){ ORD.n++;","scene.onBeforeRender=function(r,s,c){ drwAt(1); ORD.n++;")
r("ups:[QUAL.ups,QUAL.uf,Math.round(QUAL.wait)],","ups:[QUAL.ups,QUAL.uf,Math.round(QUAL.wait)],dw:DRW.a.map(v=>Math.round(v*10)/10),")
r("SM.render=function(l,s,c){ const ly=c.layers.mask; c.layers.enable(SHADOW_ONLY); try{ return R6.call(this,l,s,c); } finally{ c.layers.mask=ly; } };","SM.render=function(l,s,c){ drwAt(2); const ly=c.layers.mask; c.layers.enable(SHADOW_ONLY); try{ return R6.call(this,l,s,c); } finally{ c.layers.mask=ly; drwAt(3); } };")

# ---- the squares of land about you, nearest first: listed when you step into another square, not every frame ----
r("""  const want=[];
  for(let dz=-LOAD_R;dz<=LOAD_R;dz++) for(let dx=-LOAD_R;dx<=LOAD_R;dx++){ const d2=dx*dx+dz*dz; if(d2>LOAD_R*LOAD_R+2) continue; want.push([d2,pcx+dx,pcz+dz]); }
  want.sort((a,b)=>a[0]-b[0]);
  let built=0;""","""  let want=CHW.want; if(!want||CHW.wx!==pcx||CHW.wz!==pcz){ want=CHW.want=[]; CHW.wx=pcx; CHW.wz=pcz;
  for(let dz=-LOAD_R;dz<=LOAD_R;dz++) for(let dx=-LOAD_R;dx<=LOAD_R;dx++){ const d2=dx*dx+dz*dz; if(d2>LOAD_R*LOAD_R+2) continue; want.push([d2,pcx+dx,pcz+dz]); }
  want.sort((a,b)=>a[0]-b[0]); }
  let built=0;""")

# ---- a soldier looks for a foe among those within sight, not first at what everybody in the world is ----
r("""      if(o===m||o.dead) continue;
      const foe=!(o.vth&&vaultHid(o,m))""","""      if(o===m||o.dead) continue; const fx=o.x-m.x, fz=o.z-m.z; if(fx*fx+fz*fz>=bd) continue;
      const foe=!(o.vth&&vaultHid(o,m))""")

# ---- the background work gives way in a frame that is full already: 2 ms of it as ever where there is room for them, down to 0.7 where the frame would come late ----
r("if(!JOB.end) JOB.end=Math.max(JOB.t0+JOB.tgt-JOB.after,now+JOB.floor);","if(!JOB.end) JOB.end=Math.max(JOB.t0+JOB.tgt-JOB.after,now+clamp(14.5-JOB.after-(now-JOB.t0),0.7,JOB.floor));")
