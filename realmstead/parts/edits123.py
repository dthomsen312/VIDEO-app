# edits123: timber and stone blocks built in rows and walls, grown out from any side, broken with the right tool.
# The owner, 20 December: "when somebody's building with the timber block or the stone block, I want them to be able to
# place multiple at one time or create a line of them in a row, or create a wall at any size. Then from that piece,
# however large it is, the player should have the option to expand on that block from any side and then continue placing
# walls out of the timber blocks or the stone blocks. ... I want someone to easily be able to break them with their axe or
# pickaxe, depending on if it's wood or stone, in order to delete them."
# With a block in hand, hold the button: on the ground a row follows your aim from where you pressed (along whichever of
# the two ground directions you draw further); lift your aim and the row rises into a wall; let go and it is all built at
# once (as many as you can pay for, from where you pressed). On a block you built, draw outward and that whole side grows
# out layer by layer: a wall's top raises it, its end lengthens it (each new column on its own ground). A press without a
# draw sets one block, as before. A block on the ground stands at the lowest ground under it to the nearest step, and one
# a little above that ground is drawn reaching down to it (a footing of up to 0.6 m): none in the air. A hatchet or pickaxe
# breaks the block you aim at before the tree or rock beside it; stone still needs a pickaxe.

# a block remembers the piece it was built in (the blocks drawn together, and those added on to them)
r("function setBlock(i,k,j,t,owner){ const key=bkey(i,k,j); if(t) blocks.set(key,{i,k,j,t,owner:owner||null}); else blocks.delete(key); blocksDirty=true; }",
  "function setBlock(i,k,j,t,owner,pc){ const key=bkey(i,k,j); if(t) blocks.set(key,{i,k,j,t,owner:owner||null,pc:pc||0}); else blocks.delete(key); blocksDirty=true; }\n"
  "// (edits123) a block on the ground: its foot at the lowest ground under it, to the nearest whole step; one set a little above\n"
  "// that ground is drawn reaching down to it (a footing of up to 0.6 m), so none stands in the air\n"
  "const BLOCK_SAMP=[[0.5,0.5],[0.05,0.05],[0.95,0.05],[0.05,0.95],[0.95,0.95]];\n"
  "function blockMinG(i,j){ let m=1e9; for(const u of BLOCK_SAMP) m=Math.min(m,groundAt(i+u[0],j+u[1])); return m; }\n"
  "function blockBase(i,j){ return Math.round(blockMinG(i,j)); }\n"
  "function blockFootY(i,k,j){ if(blocks.get(bkey(i,k-1,j))) return k; const m=blockMinG(i,j), f=k-m; return f>0.01&&f<=0.6?m:k; }")
r("blocks:[...blocks.values()].map(b=>[b.i,b.k,b.j,b.t===\"wood\"?1:0,b.owner||0]),",
  "blocks:[...blocks.values()].map(b=>[b.i,b.k,b.j,b.t===\"wood\"?1:0,b.owner||0,b.pc||0]),")
r("for(const b of d.blocks||[]) setBlock(b[0],b[2]!==undefined?b[1]:0,b[2],b[3]?\"wood\":\"stone\",b[4]||null);",
  "for(const b of d.blocks||[]) setBlock(b[0],b[2]!==undefined?b[1]:0,b[2],b[3]?\"wood\":\"stone\",b[4]||null,b[5]||0);")
# a friend's page: one block, or a whole row or wall in one message
r("else if(d.t==='blk'){ if(Array.isArray(d.a)){ const [i,k,j,t,o]=d.a; if([i,k,j].every(Number.isFinite)&&(t==='stone'||t==='wood')) setBlock(i,k,j,t,typeof o==='string'?o:null); }",
  "else if(d.t==='blk'){ const addB=q=>{ if(!Array.isArray(q)) return; const [i,k,j,t,o,pc]=q; if([i,k,j].every(Number.isFinite)&&(t==='stone'||t==='wood')) setBlock(i,k,j,t,typeof o==='string'?o:null,Number.isFinite(pc)?pc:0); };   // (edits123)\n"
  "    addB(d.a); if(Array.isArray(d.aa)) for(const q of d.aa.slice(0,256)) addB(q);")
# drawn with their footing
r("dummy.position.set(b.i+0.5,b.k+0.5,b.j+0.5); dummy.rotation.set(0,Math.floor(q*4)*Math.PI/2+(t==='stone'?(q-0.5)*0.08:0),0); const sc=t==='stone'?0.99+q*0.05:1; dummy.scale.set(sc,t==='stone'?0.98+hash2(b.k,b.i,813)*0.05:1,sc);",
  "const ft=b.k-blockFootY(b.i,b.k,b.j); dummy.position.set(b.i+0.5,b.k+0.5-ft/2,b.j+0.5); dummy.rotation.set(0,Math.floor(q*4)*Math.PI/2+(t==='stone'?(q-0.5)*0.08:0),0); const sc=t==='stone'?0.99+q*0.05:1; dummy.scale.set(sc,(t==='stone'?0.98+hash2(b.k,b.i,813)*0.05:1)*(1+ft),sc);")
# the ground dug or raised under blocks: their footings drawn again
r("function dirtyGround(xa,xb,za,zb,path){",
  "function dirtyGround(xa,xb,za,zb,path){ if(blocks.size&&!path) for(const b of blocks.values()) if(b.i>=xa-2&&b.i<=xb+1&&b.j>=za-2&&b.j<=zb+1){ blocksDirty=true; break; }   // (edits123) footings follow the ground")

# placing: the aim, the shape drawn, and building it
cut("function blockTarget(){", "function takeBlock(b){",
"""function blockTarget(){
  const a=aimRay(6); if(!a) return null;
  if(a.block){ const n=blockNormal(a), b=a.block; return {i:b.i+n[0],k:b.k+n[1],j:b.j+n[2],a}; }
  const i=Math.floor(a.px), j=Math.floor(a.pz), k=a.py-groundAt(a.px,a.pz)<0.6?blockBase(i,j):Math.floor(a.py);   // (edits123) on the ground: at its lowest
  return {i,k,j,a};
}
// (edits123) which side of a block the aim came in by: [di,dk,dj]
function blockNormal(a){ const b=a.block, o=[a.px-(b.i+0.5),a.py-(b.k+0.5),a.pz-(b.j+0.5)], n=[0,0,0]; let best=-1;
  for(let q=0;q<3;q++){ const v=Math.abs(o[q]); if(v>best){ best=v; n[0]=n[1]=n[2]=0; n[q]=o[q]<0?-1:1; } } return n; }
// why no block may stand anywhere in a column (another's land, a city), the height a road keeps clear, its lowest ground
function blockColumn(i,j){ const cx=i+0.5, cz=j+0.5, own=ownerAt(cx,cz);
  if(own&&own!==player.fac) return {why:'This land belongs to '+facById[own].name};
  if(CITIES.length&&cityOf(cx,cz,3)) return {why:'The city has no room for that'};
  return {why:null,road:onRoad(cx,cz,0.6)?groundAt(cx,cz)+1.5:-1e9,minG:blockMinG(i,j)}; }
// why a block may not go in a cell, or null (cols: a drawing's columns worked out once; people: those near it)
function blockRoom(i,k,j,cols,people){
  let c=cols&&cols.get(bkey(i,0,j)); if(!c){ c=blockColumn(i,j); if(cols) cols.set(bkey(i,0,j),c); }
  if(c.why) return c.why;
  if(k<c.road) return 'Keep the road clear';
  if(k+1<=c.minG) return 'In the ground';
  // not inside yourself or anyone else
  const cx=i+0.5, cz=j+0.5, hit=e=>e.x+(e.r||0.4)>i&&e.x-(e.r||0.4)<i+1&&e.z+(e.r||0.4)>j&&e.z-(e.r||0.4)<j+1&&e.y+1.9>k&&e.y<k+1;
  if(hit(player)||(people||mobs).some(m=>!m.dead&&Math.abs(m.x-cx)<3&&Math.abs(m.z-cz)<3&&hit(m))||net.avatars.some(a=>a.alive&&hit(a))) return 'Someone is standing there';
  return null;
}
// (edits123) drawing rows and walls: hold the button with a block in hand. On the ground a row follows your aim from where you
// pressed, along x or z (whichever you draw further, kept once the row is two long); lift your aim and the row rises into a
// wall: its height is where your aim meets the upright plane the row stands in. On a block, draw outward and that whole side
// of the piece grows out, layer by layer (the count where your aim passes nearest the line out from the side's middle).
const BD={on:false}, BD_MAX=160;
function newPiece(){ return (Math.random()*2147483646|0)+1; }
function blockAfford(cost){ let n=1e9; for(const k in cost) n=Math.min(n,Math.floor((inv[k]||0)/cost[k])); return n; }
// the side of a piece the aim is on: the blocks of that piece whose face that way is open, joined across it (a step up or
// down allowed along a top or a bottom, so a wall that steps with the ground grows as one)
function blockFace(b,n){
  const out=[], seen=new Set([bkey(b.i,b.k,b.j)]), q=[b], pc=b.pc||0, ny=n[1]!==0;
  const dirs=n[0]?[[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]:n[2]?[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]]:[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
  while(q.length&&out.length<BD_MAX){
    const c=q.shift(); if(blocks.get(bkey(c.i+n[0],c.k+n[1],c.j+n[2]))) continue; out.push(c);
    for(const d of dirs) for(const s of (ny?[0,1,-1]:[0])){ const key=bkey(c.i+d[0],c.k+d[1]+s,c.j+d[2]); if(seen.has(key)) continue; const nb=blocks.get(key);
      if(!nb||nb.t!==b.t||(nb.pc||0)!==pc) continue; seen.add(key); q.push(nb); }
  }
  return out;
}
// the foot of a block's column, when the column stands on its ground (a wall on the land, not a ledge or a bridge): else null
function colFoot(f){ let k=f.k; while(k>f.k-24&&blocks.get(bkey(f.i,k-1,f.j))) k--; return k<=blockMinG(f.i,f.j)+0.6?k:null; }
function drawStart(B){
  const a=aimRay(6); if(!a){ floatText('Aim at the ground or a block'); return false; }
  BD.B=B; BD.cells=[]; BD.raw=[]; BD.cols=new Map(); BD.pplT=-1;
  if(a.block){ const b=a.block, n=blockNormal(a); Object.assign(BD,{on:true,mode:'grow',b,n,pc:b.pc||0,face:blockFace(b,n),L:0,s0:undefined}); }
  else { const i=Math.floor(a.px), j=Math.floor(a.pz), onG=a.py-groundAt(a.px,a.pz)<0.6;
    Object.assign(BD,{on:true,mode:'draw',A:{i,j,k:onG?blockBase(i,j):Math.floor(a.py)},lvl:!onG,axis:null,along:null,h:1,pc:newPiece()}); }
  drawUpdate(); return true;
}
function drawUpdate(){
  if(!BD.on) return;
  const a=aimRay(14), o=_ro, d=_rd, cells=[];
  if(BD.mode==='draw'){
    const A=BD.A, a0x=A.i, a0z=A.j, hd=Math.hypot(d.x,d.z)||1e-6, tG=a?Math.hypot(a.x-o.x,a.y-o.y,a.z-o.z):1e9;
    // where the aim crosses the upright plane of the row's near side (the side you see), if it does before the ground;
    // up: the crossing stands clear of the ground there (you point at a wall's top, not at the ground)
    const cross=ax=>{ const z=ax==='x', dn=z?d.z:d.x, on=z?o.z:o.x, pc=(z?a0z:a0x)+(dn>0?0:1); if(Math.abs(dn)/hd<=0.3) return null;
      const tq=(pc-on)/dn; if(!(tq>0&&tq<16&&tq<=tG+0.05)) return null; const qx=o.x+d.x*tq, qy=o.y+d.y*tq, qz=o.z+d.z*tq; return {qx,qy,qz,up:qy-groundAt(qx,qz)>=0.6}; };
    let ax=BD.axis||(Math.abs(d.x)>Math.abs(d.z)?'z':'x'), c=cross(ax);
    // while the row is one long, the way you draw along the ground chooses its direction (x or z)
    if(a&&!(c&&c.up)&&(!BD.axis||BD.along===(BD.axis==='x'?a0x:a0z))){ const dx=a.px-(a0x+0.5), dz=a.pz-(a0z+0.5);
      if(Math.max(Math.abs(dx),Math.abs(dz))>0.7){ ax=Math.abs(dx)>=Math.abs(dz)?'x':'z'; BD.axis=ax; c=cross(ax); } }
    const a0=ax==='x'?a0x:a0z; let along, h;
    if(c&&c.up){ along=Math.floor(ax==='x'?c.qx:c.qz); h=clamp(Math.floor(c.qy-A.k)+1,1,16); }
    else if(a){ along=Math.floor(ax==='x'?a.px:a.pz); h=1; }
    else { along=BD.along!==null?BD.along:a0; h=BD.h; }   // the aim at nothing: as it was
    if(!BD.axis) along=a0;   // not drawn along yet: one column, a pillar as you lift
    along=clamp(along,a0-15,a0+15); BD.along=along; BD.h=h;
    const st=along>=a0?1:-1;
    for(let t=a0;;t+=st){ const i=ax==='x'?t:a0x, j=ax==='x'?a0z:t, k0=BD.lvl||t===a0?A.k:blockBase(i,j);
      for(let q=0;q<h;q++) cells.push([i,k0+q,j]); if(t===along||cells.length>=BD_MAX) break; }
  } else {
    const b=BD.b, n=BD.n, F=[b.i+0.5+n[0]*0.5,b.k+0.5+n[1]*0.5,b.j+0.5+n[2]*0.5], w=[F[0]-o.x,F[1]-o.y,F[2]-o.z];
    const bb=n[0]*d.x+n[1]*d.y+n[2]*d.z, dd=n[0]*w[0]+n[1]*w[1]+n[2]*w[2], ee=d.x*w[0]+d.y*w[1]+d.z*w[2], den=1-bb*bb;
    if(den>0.02){ const s=(bb*ee-dd)/den; if(BD.s0===undefined) BD.s0=s; BD.L=clamp(Math.round(s-BD.s0),0,Math.min(16,Math.max(1,Math.floor(BD_MAX/Math.max(1,BD.face.length))))); }
    if(BD.L<1) cells.push([b.i+n[0],b.k+n[1],b.j+n[2]]);
    else for(const f of BD.face){ const ft=n[1]?null:colFoot(f), fol=ft!==null, off=fol?f.k-ft:0;
      for(let l=1;l<=BD.L;l++){ const i=f.i+n[0]*l, j=f.j+n[2]*l; cells.push([i,fol?blockBase(i,j)+off:f.k+n[1]*l,j]); } }
  }
  BD.raw=cells;
  const c0=BD.mode==='draw'?[BD.A.i,BD.A.k,BD.A.j]:[BD.b.i,BD.b.k,BD.b.j], now=performance.now();
  if(now-BD.pplT>500){ BD.pplT=now; BD.ppl=mobs.filter(m=>!m.dead&&Math.abs(m.x-c0[0])<40&&Math.abs(m.z-c0[2])<40); }
  BD.cells=cells.filter(c=>!blocks.get(bkey(c[0],c[1],c[2]))&&blockRoom(c[0],c[1],c[2],BD.cols,BD.ppl)===null)
    .sort((p,q)=>Math.hypot(p[0]-c0[0],p[1]-c0[1],p[2]-c0[2])-Math.hypot(q[0]-c0[0],q[1]-c0[1],q[2]-c0[2]));
}
function drawCancel(){ BD.on=false; drawGhost(null); }
function drawEnd(){
  if(!BD.on) return; drawUpdate(); BD.on=false; drawGhost(null);   // the shape where you let go
  if(!running||!player||!player.alive) return;
  const B=BD.B, put=[];
  for(const c of BD.cells){ if(!hasCost(B.cost)) break; if(blocks.get(bkey(c[0],c[1],c[2]))||blockRoom(c[0],c[1],c[2])!==null) continue;
    pay(B.cost); setBlock(c[0],c[1],c[2],B.block,MY_ID,BD.pc); put.push([c[0],c[1],c[2],B.block,MY_ID,BD.pc]); }
  if(!put.length){ const c=BD.raw[0]; const why=c?(blocks.get(bkey(c[0],c[1],c[2]))?null:blockRoom(c[0],c[1],c[2])):null; if(why||!hasCost(B.cost)) floatText(why||('Needs '+costStr(B.cost))); return; }
  addXp('building',put.length);
  const m=put[put.length>>1]; burst(m[0]+0.5,m[1]+0.5,m[2]+0.5,B.block==='stone'?'#9a9994':'#9a7048',Math.min(4+put.length,14));
  if(net.active){ if(put.length===1) net.ev({t:'blk',a:put[0]}); else for(let s=0;s<put.length;s+=200) net.ev({t:'blk',aa:put.slice(s,s+200)}); }
}
// what the shape will be, shown while you hold: green for the blocks you can pay for, red for the rest
let ghostI=null; const _gd=new THREE.Object3D(), GH_OK=new THREE.Color(0x7fd46a), GH_NO=new THREE.Color(0xe0614f);
function drawGhost(cells,nOk){
  if(!cells||!cells.length){ if(ghostI) ghostI.visible=false; return; }
  if(!ghostI){ const m=ghostMat.clone(); m.color.set(0xffffff); ghostI=new THREE.InstancedMesh(new THREE.BoxGeometry(1.02,1.02,1.02),m,BD_MAX); ghostI.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(BD_MAX*3),3); ghostI.frustumCulled=false; scene.add(ghostI); }
  const n=Math.min(cells.length,BD_MAX);
  for(let q=0;q<n;q++){ const c=cells[q]; _gd.position.set(c[0]+0.5,c[1]+0.5,c[2]+0.5); _gd.updateMatrix(); ghostI.setMatrixAt(q,_gd.matrix); ghostI.setColorAt(q,q<nOk?GH_OK:GH_NO); }
  ghostI.count=n; ghostI.instanceMatrix.needsUpdate=true; ghostI.instanceColor.needsUpdate=true; ghostI.visible=true;
}
function blockGhostTick(B){
  if(BD.on&&BD.B!==B) drawCancel();   // another kind of block taken up: the drawing let go
  if(BD.on){ drawUpdate(); drawGhost(BD.cells,blockAfford(B.cost)); return; }
  drawGhost(null);
  const bt=blockTarget(); if(bt){ ghostBlock.visible=true; ghostBlock.position.set(bt.i+0.5,bt.k+0.5,bt.j+0.5); ghostMat.color.set(hasCost(B.cost)?0x7fd46a:0xe0614f); }
}
// one block, where you aim (a press without a draw; the bots' way)
function placeBlock(B){ if(drawStart(B)) drawEnd(); }
""")

# the press starts a drawing when a block is in hand; letting go builds it; the other button lets it go unbuilt
r("  if(e.button===0) mouseDown=true;\n",
  "  if(e.button===0){ const BB=player&&player.alive&&player.build&&BUILD.find(b=>b.id===player.build); if(BB&&BB.block) drawStart(BB); else mouseDown=true; }   // (edits123)\n")
r("  if(e.button===2){ if(player.build){ player.build=null; buildHotbar(); } else if(locked) dash(); else dragging=true; }",
  "  if(e.button===2&&BD.on){ drawCancel(); return; }\n"
  "  if(e.button===2){ if(player.build){ player.build=null; buildHotbar(); } else if(locked) dash(); else dragging=true; }")
r("window.addEventListener('mouseup',e=>{ if(e.button===0) mouseDown=false; if(e.button===2) dragging=false; });",
  "window.addEventListener('mouseup',e=>{ if(e.button===0){ mouseDown=false; if(BD.on) drawEnd(); } if(e.button===2) dragging=false; });")
# the ghost each frame
r("if(running&&player.alive&&BB0&&BB0.block){    const bt=blockTarget(); if(bt){ ghostBlock.visible=true; ghostBlock.position.set(bt.i+0.5,bt.k+0.5,bt.j+0.5); ghostMat.color.set(hasCost(BB0.cost)?0x7fd46a:0xe0614f); }  }",
  "if((!(running&&player.alive&&BB0&&BB0.block)||BD.on&&(paused||anyOverlay()))&&(BD.on||ghostI&&ghostI.visible)) drawCancel();   // (edits123) a menu, death or another tool lets a drawing go\n"
  "  if(running&&player.alive&&BB0&&BB0.block){ blockGhostTick(BB0); }")
# a hatchet or pickaxe breaks the block you aim at before the tree or rock beside it (not before someone you fight)
r("  const t=pickTarget();\n  if(!t){ if(tool==='pickaxe'||tool==='hatchet') digAim(false); return; }",
  "  const t=pickTarget();\n"
  "  if((tool==='pickaxe'||tool==='hatchet')&&blocks.size&&!(t&&(t.kind==='mob'||t.kind==='avatar'))){ const a=aimRay(5); if(a&&a.block&&(!t||Math.hypot(a.x-player.x,a.z-player.z)<=t.d+0.6)){   // (edits123)\n"
  "    if(a.block.t==='stone'&&tool==='hatchet'){ floatText('Stone needs a pickaxe'); return; } takeBlock(a.block); return; } }\n"
  "  if(!t){ if(tool==='pickaxe'||tool==='hatchet') digAim(false); return; }")
