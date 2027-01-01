# edits245: each tool does its own work and no other, all of them fight, and the shovel shapes the land: left digs, right lays the dirt down again, it slides until it
# lies as loose earth does, the grass grows back over it; stumps come out of the ground with it (the owner, 1 January). The code is parts/spade.js; here are the places that take it in.
SP5=rd('spade.js')
r("// ================= title & boot =================\n",SP5+"\n// ================= title & boot =================\n")

# ---- each tool its own work, and how hard it hits ----
r("function toolDamage(){ return {hand:6,hatchet:11,pickaxe:10,sword:24,shovel:8,rammer:9}[curTool()]*","function toolDamage(){ return (TWK.dmg[curTool()]||6)*")
r("  if(tool==='shovel'){ player.cd=0.34; player.swing=1; const t=pickTarget(); if(t&&t.kind==='obj'&&t.obj.t===CLAY) gather(t.obj); else if(player.dig==='dig'||player.dig==='raise') digAim(player.dig==='raise'); else useShovel(); return; }","  if(tool==='shovel'){ mouBlow(false); return; }   // (edits245)")
r("    if(a.block.t==='stone'&&tool==='hatchet'){ floatText('Stone needs a pickaxe'); return; } takeBlock(a.block); return; } }","    const own=a.block.t==='stone'?'pickaxe':'hatchet'; if(tool!==own){ twkSay(TWK.say[own]); return; } takeBlock(a.block); return; } }")
r("  if(!t){ if(tool==='pickaxe'||tool==='hatchet') digAim(false); return; }","  if(!t){ if(tool==='pickaxe') digAim(false); return; }")
r("  else if(t.kind==='struct') hitStruct(t.obj);\n  else gather(t.obj);\n}","  else if(t.kind==='struct') hitStruct(t.obj);\n  else twkDo(t.obj);\n}")
r("  const tool=curTool();\n  let item=null, n=0, sk=null;","  const tool=curTool(); if(!twkMay(o)) return;   // (edits245)\n  let item=null, n=0, sk=null;")
r("{ if(tool!=='pickaxe'){ floatText('Boulders need a pickaxe'); return; } item='stone';","{ item='stone';")
r("{ if(tool!=='pickaxe'){ floatText('Iron needs a pickaxe'); return; } item='iron';","{ item='iron';")
r("{ if(tool!=='pickaxe'){ floatText('Coal needs a pickaxe'); return; } item='coal';","{ item='coal';")
r("const g=o.t===GOLDV?'gold':'silver'; if(tool!=='pickaxe'){ floatText((g==='gold'?'Gold':'Silver')+' needs a pickaxe'); return; } item=g;","const g=o.t===GOLDV?'gold':'silver'; item=g;")
# (what is yours comes down by the axe or the pickaxe only: a fist or a sword that grazes your own wall does it no harm)
r("  } else if(s.owner===MY_ID||s.fac===player.fac){ if(net.guest())","  } else if(s.owner===MY_ID||s.fac===player.fac){ if(!/^(hatchet|pickaxe)$/.test(curTool())) return; if(net.guest())")

# ---- what earth is and what rock: the shovel digs the one, the pickaxe the other ----
r("  if(d<DIRT_DEPTH&&!(featCols.has(gk(Math.round(x/CELL),Math.round(z/CELL)))&&d>1.5)) return 'dirt';","  if(d<DIRT_DEPTH&&!(featCols.has(gk(Math.round(x/CELL),Math.round(z/CELL)))&&d>1.5)&&(d<0&&mouHeap(x,z)||!mouRock(x,z))) return 'dirt';")
r("  if(tool==='shovel'&&rocky){ floatText('Stone: dig it with a pickaxe'); return; }","  if(tool==='shovel'&&rocky){ twkSay(TWK.say.pickaxe); return; } if(tool==='pickaxe'&&!rocky){ twkSay(TWK.say.shovel); return; }")
r("    const b=a.block; if(b.t==='stone'&&tool==='hatchet'){ floatText('Stone needs a pickaxe'); return; }\n","    const b=a.block;\n")
r("const DIG_MODES=['dig','raise','flatten','path'], DIG_NAME={dig:'Dig',raise:'Raise ground',flatten:'Flatten',path:'Lay a path'};","const DIG_MODES=['dig','path'], DIG_NAME={dig:'Dig',path:'Stone path'};   // (edits245: the right button lays earth down, the rammer makes it flat)")

# ---- the land as it was made can be asked for (natOnly): plants are chosen by it, so they keep their number in a save whatever one digs; then they stand on the ground as it is ----
r("function gridH(i,j){\n","let natOnly=false;   // (edits245)\nfunction gridH(i,j){\n")
r("  return terra.size?h+(terra.get(k)||0):h;","  return terra.size&&!natOnly?h+(terra.get(k)||0):h;")
r("    const h=groundAt(x,z);\n    const r=hash2(gx,gz,91), hh=hash2(gx,gz,94);","    const h=mouG(x,z);\n    const r=hash2(gx,gz,91), hh=hash2(gx,gz,94);")
r("    const sl=slopeAt(x,z), ny=1/Math.sqrt(1+sl*sl);\n    const m=moistAt(x,z), grove=vnoise(x/40,z/40,55);","    const sl=mouSl(x,z), ny=1/Math.sqrt(1+sl*sl);\n    const m=moistAt(x,z), grove=vnoise(x/40,z/40,55);")
r("o.ys*=1.45+hash2(gx,gz,92)*0.8; o.s*=1.12; }\n    objs.push(o);\n  }\n","o.ys*=1.45+hash2(gx,gz,92)*0.8; o.s*=1.12; }\n    if(terra.size) o.y+=groundAt(x,z)-h;   // (edits245)\n    objs.push(o);\n  }\n")
r("for(const [i,at] of ph.list){ const o=objs[i]; if(o&&!o.cleared){ o.alive=false; o.respawnAt=at; respawnList.push(o); } } }","for(const [i,at] of ph.list){ const o=objs[i]; if(o&&!o.cleared){ o.alive=false; if(at<0) o.cleared=o.rooted=true; else { o.respawnAt=at; respawnList.push(o); } } } }\n  if(editCols.size) for(const o of objs) if(!o.cleared&&digCell(o.x,o.z)) settleObj(o);   // (edits245: what was dug away under it before the world was saved)")
# what earth dug away took with it stays away
r("&&hiddenSurface(o.x,o.z,ny)){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; writeObj(o); return; }","&&hiddenSurface(o.x,o.z,ny)){ if(o.faded) unfade(o); o.alive=false; o.cleared=o.rooted=true; writeObj(o); return; }")
r("||o.alive&&ny<0.3){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; }\n  o.y=ny; writeObj(o);","||o.alive&&ny<0.3){ if(o.faded) unfade(o); o.alive=false; o.cleared=o.rooted=true; }\n  o.y=ny; writeObj(o);")
r("c.objs.forEach((o,i)=>{ if(!o.alive&&!o.cleared) list.push([i,r2(o.respawnAt||0)]); });","c.objs.forEach((o,i)=>{ if(!o.alive&&(!o.cleared||o.rooted)) list.push([i,o.rooted?-1:r2(o.respawnAt||0)]); });")
r("    if(c&&c.objs){ const o=c.objs[d.i]; if(o&&o.alive&&!o.cleared){","    if(c&&c.objs){ const o=c.objs[d.i]; if(o&&+d.at<0){ if(!o.cleared) mouRoot(o); } else if(o&&o.alive&&!o.cleared){")
r("    for(const c of d.c.slice(0,400)){ const [i,j,v]=c; if(d.path) paths.add(gk(i,j)); else terra.set(gk(i,j),clamp(+v||0,-7,7));","    const D=d.s&&!d.path?[]:null; for(const c of d.c.slice(0,400)){ const [i,j,v]=c; if(D) D.push([i,j,clamp(+v||0,-7,7)-(terra.get(gk(i,j))||0)]); if(d.path) paths.add(gk(i,j)); else terra.set(gk(i,j),clamp(+v||0,-7,7));")
r("    if(xa<1e9){ if(!d.path) wetCols(d.c.slice(0,400)); dirtyGround(xa,xb,za,zb,!!d.path); digSettle(xa,xb,za,zb); if(!d.path) regroundDug(xa,xb,za,zb); }","    if(xa<1e9){ if(!d.path) wetCols(d.c.slice(0,400)); dirtyGround(xa,xb,za,zb,!!d.path); digSettle(xa,xb,za,zb); if(!d.path) regroundDug(xa,xb,za,zb); } if(D) mouMoved(D);")
# the rammer's points: what lies low because it was dug may come up again; its earth is sent with the word that it was a shovel's (s)
r("if(featCols.has(k)||gridH(i,j)<0.5||onRoad(x,z,2.9)) return true;","if(featCols.has(k)||madeH(i,j)<0.5||onRoad(x,z,2.9)) return true;")
r("function lvgEarth(L){ if(!L.length) return;","function lvgEarth(L,dug){ if(!L.length) return;")
r("if(net.active) net.ev({t:'terra',path:0,c:L}); for(const s of rseSites())","if(net.active) net.ev(dug?{t:'terra',path:0,c:L,s:1}:{t:'terra',path:0,c:L}); for(const s of rseSites())")

# ---- how worked ground looks: earth and grass of the country it lies in, never rock nor beach ----
r("""      pos.push(X0,h00,Z0, X0,h01,Z1, X1,h10,Z0);
      info.push((h00+h01+h10)/3,1/Math.sqrt(1+((h10-h00)/CELL)**2+((h01-h00)/CELL)**2),m,hash2(gi,gj,41),reg,0); fcell.push(cellK);""","""      const wk=terra.size?mouLook(gi,gj,h00,h10,h01,h11,m):null;   // (edits245)
      pos.push(X0,h00,Z0, X0,h01,Z1, X1,h10,Z0);
      info.push(wk?wk[0]:(h00+h01+h10)/3,wk?wk[1]:1/Math.sqrt(1+((h10-h00)/CELL)**2+((h01-h00)/CELL)**2),m,hash2(gi,gj,41),wk?wk[4]:reg,0); fcell.push(cellK);""")
r("      info.push((h10+h01+h11)/3,1/Math.sqrt(1+((h11-h01)/CELL)**2+((h11-h10)/CELL)**2),m,hash2(gi,gj,42),reg,0); fcell.push(cellK);","      info.push(wk?wk[2]:(h10+h01+h11)/3,wk?wk[3]:1/Math.sqrt(1+((h11-h01)/CELL)**2+((h11-h10)/CELL)**2),m,hash2(gi,gj,42),wk?wk[4]:reg,0); fcell.push(cellK);")
# (the floor of a pit as low as the beach, in land that is higher: dry earth)
r("    for(let v=0;v<3;v++){ a[f*9+v*3]=tmpC.r; a[f*9+v*3+1]=tmpC.g; a[f*9+v*3+2]=tmpC.b; gw[f*3+v]=gv; }","    if(!kind&&terra.size&&info[o]>=1.5&&(pos[f*9+1]+pos[f*9+4]+pos[f*9+7])/3<1.25){ gv=-1; tmpC.copy(EARTH_C).multiplyScalar(0.9+info[o+3]*0.18); }   // (edits245)\n    for(let v=0;v<3;v++){ a[f*9+v*3]=tmpC.r; a[f*9+v*3+1]=tmpC.g; a[f*9+v*3+2]=tmpC.b; gw[f*3+v]=gv; }")
r("  float cave=step(0.5,-vGrow-1.0+(n3-0.5)*0.9);","  wR*=1.0-0.92*trd; float cave=step(0.5,-vGrow-1.0+(n3-0.5)*0.9);")
# the thick grass: of the country the land was made in, not of the height one dug it to
r("bio=GEN>=5?(town?townBio(town):biomeAt(x,z,h,m,0)):-1, fl=GEN>=15&&CITIES.length?fieldAt(x,z):null;\n      let d=","hw=terra.size?mouG(x,z):h, bio=GEN>=5?(town?townBio(town):biomeAt(x,z,hw>=1.5?hw:h,m,0)):-1, fl=GEN>=15&&CITIES.length?fieldAt(x,z):null;\n      let d=")

# ---- stumps: each knows its place among those drawn, leans when it is pried, is lit by its own shape ----
r("const k=L.map(q=>q[1].x.toFixed(1)+','+q[1].z.toFixed(1)).sort().join(' '); if(k===STUMP.k) return;","const k=L.map(q=>q[1].x.toFixed(1)+','+q[1].z.toFixed(1)+','+q[1].y.toFixed(2)+(q[1].pry||'')).sort().join(' '); if(k===STUMP.k) return;")
r("M=objMatrix(o,'trunk'), i=m.count++, e=M.elements; m.instanceMatrix.array.set(e,i*16); woodCol(o,k,o.ti,m.instanceColor.array,i*3);\n    return {o,x:","M=mouTilt(o,objMatrix(o,'trunk')), i=m.count++, e=M.elements; m.instanceMatrix.array.set(e,i*16); woodCol(o,k,o.ti,m.instanceColor.array,i*3);\n    return {o,k,i,x:")
r("function aimHand(o,k){ if(k==='mob') return [aimMob(o)];","function aimHand(o,k){ if(k==='mob') return [aimMob(o)]; if(k==='stump'){ const q=mouOf(o); return q?[mouBox(q)]:null; }")
r("  if(o.leaf) return hiDoor(o); if(o.t!==undefined&&o.c&&o.c.objM&&OBJ[o.t]) return hiWoods(o);","  if(o.leaf) return hiDoor(o); if(o.t!==undefined&&o.alive===false&&o.c&&hasTrunk(o)) return hiStump(o); if(o.t!==undefined&&o.c&&o.c.objM&&OBJ[o.t]) return hiWoods(o);")

# ---- the two buttons, the line under the dot, the ring on the ground, the hands, the sounds ----
r("  if(e.button===2){ if(player.build){ player.build=null; buildHotbar(); } else if(locked) dash(); else dragging=true; }\n","  if(e.button===2){ if(player.build){ player.build=null; buildHotbar(); } else if(player.alive&&curTool()==='shovel') MOU.r=true; else if(locked) dash(); else dragging=true; }   // (edits245)\n")
r("if(BD.on) drawEnd(); } if(e.button===2) dragging=false; });","if(BD.on) drawEnd(); } if(e.button===2) dragging=MOU.r=false; });")
r("if(!locked){ mouseDown=false; if(lookPlay()) LOOKM.out=true; }","if(!locked){ mouseDown=MOU.r=false; if(lookPlay()) LOOKM.out=true; }")
r("window.addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; mouseDown=false; aimShut(); });","window.addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; mouseDown=MOU.r=false; aimShut(); });")
r("  if(mouseDown&&player.cd<=0) primary();\n","  if(mouseDown&&player.cd<=0) primary(); if(MOU.r&&player.cd<=0) mouHold();\n")
r("  else if(curTool()==='shovel'&&player.alive){ tg.innerHTML='Shovel · '+DIG_NAME[player.dig]+'<br><span style=\"font-size:12px;opacity:.8\">Q to switch · earth '+(inv.earth||0)+'</span>'; }","  else if(player.alive&&curTool()==='shovel'&&mouHud(tg)){}")
r("if(tl==='shovel'&&(player.dig==='flatten'||player.dig==='path')){ digRing.visible=true; const dp=digSpot(); digRing.position.set(dp.x,Math.max(groundAt(dp.x,dp.z),0)+0.08,dp.z); digRing.rotation.set(-Math.PI/2,0,0); const big=colony.tech.engineering?1.6:1; digRing.scale.setScalar((player.dig==='flatten'?1.8:0.9)*big); }","if(tl==='shovel') mouRing();")
r("digRing.visible=false; if(tl!=='rammer'&&LVG.ring){","digRing.visible=false; if(MOU.rm) MOU.rm.visible=false; if(tl!=='rammer'&&LVG.ring){")
# the rammer's ring lies on the ground too
r("const e=0.4, nx=groundAt(x-e,z)-groundAt(x+e,z), nz=groundAt(x,z-e)-groundAt(x,z+e); digRing.visible=true; LVG.ring=1; digRing.material.color.set(to?'#f1d48a':'#8d877b'); digRing.position.set(x,Math.max(groundAt(x,z),0)+0.06,z); digRing.quaternion.setFromUnitVectors(_rd.set(0,0,1),new THREE.Vector3(nx,2*e,nz).normalize()); digRing.scale.setScalar(0.48); }","LVG.ring=1; digRing.material.color.set(to?'#f1d48a':'#8d877b'); mouLay(x,z,0.62,0.77,0); }")
r("  else if(tl==='shovel'||tl==='pickaxe'){ const a=aimRay(5.5); if(a&&!(tl==='pickaxe'&&pickTarget())){","  else if(tl==='pickaxe'){ const a=aimRay(5.5); if(a&&(a.block||earthAt(a.x+_rd.x*0.6,a.y+_rd.y*0.6,a.z+_rd.z*0.6)!=='dirt')&&!pickTarget()){")
r("(P.hitK==='obj'?'grab':'fist'):name; if(H.kind==='fist'","(P.hitK==='obj'?'grab':'fist'):name==='shovel'&&P.toss?'toss':name; if(H.kind==='fist'")
r("  shovel:[[0.09,-0.13,-0.28,0.40, 0.15,0.12,0.98, 0.3,-0.8,-0.3],","  toss:[[0.07,-0.16,-0.31,0.36, 0.30,-0.10,0.95, 0.4,-0.85,-0.1],[0.17,-0.09,-0.17,0.47, 0.02,0.34,0.94, 0.45,-0.75,0.3],[0.22,-0.08,-0.16,0.48, -0.10,0.30,0.95, 0.75,-0.55,0.2],[0.34]],\n  shovel:[[0.09,-0.13,-0.28,0.40, 0.15,0.12,0.98, 0.3,-0.8,-0.3],")
r("    case 'rustle': sNoise(","    case 'spade': sNoise('bandpass',1350*r,0.075,0.13*v,0.9); sNoise('lowpass',520*r,0.13,0.2*v,1,0.03); break;   // (edits245) into the earth; earth falling on earth\n    case 'soil': sNoise('lowpass',430*r,0.17,0.24*v); sNoise('bandpass',1050*r,0.12,0.06*v,0.7,0.05); break;\n    case 'rustle': sNoise(")

# ---- the words ----
r("desc:'Triples the wood you get from trees.',tool:1}","desc:'Cuts trees and timber. 16 damage.',tool:1}")
r("desc:'Triples stone and lets you mine iron and boulders.',tool:1}","desc:'Breaks rock and ore. 12 damage.',tool:1}")
r('desc:"A real weapon. Double damage against towers. Forge it at an anvil','desc:"A real weapon: 24 damage, double against towers. Forge it at an anvil')
r("desc:'Dig, raise ground, flatten and lay paths. Press Q to switch.',tool:1}","desc:'Left click digs, right click lays the dirt down again. Takes stumps out. 9 damage.',tool:1}")
r("s:NEED_AT[it.needs]||'',c:owned?null:cost,","s:NEED_AT[it.needs]||(wheelTab==='craft'&&id!=='sword'&&TWK.dmg[id]?TWK.dmg[id]+' damage':''),c:owned?null:cost,")
r("o={id:'b-'+k,ic:ICONS[q],n:TOOL_NAME[q]||(k==='gear'?'Climbing gear':'Paraglider'),v:1,st:'own2'};","o={id:'b-'+k,ic:ICONS[q],n:TOOL_NAME[q]||(k==='gear'?'Climbing gear':'Paraglider'),v:1,s:TWK.dmg[k]?TWK.dmg[k]+' damage':'',st:'own2'};")
r(" A pickaxe takes them back.</p>"," The <b>hatchet</b> takes timber back, the <b>pickaxe</b> stone.</p>")
r("  <p>The <b>pickaxe</b> digs where you aim, into any slope or cliff: you can tunnel right through a mountain. The <b>shovel</b> (Q switches its mode) digs, packs earth back in, flattens ground and lays paths.</p>","  <p>Each tool does its own work: the <b>hatchet</b> cuts trees, the <b>pickaxe</b> digs rock, and you can tunnel right through a mountain. The <b>shovel</b> digs earth with a left click and lays it down again with a right click, in holes, mounds and hills; grass grows back over it. It takes stumps out too. The <b>rammer</b> stamps ground flat.</p>")
r("Right click (or <b>X</b>) to dash:","Right click (or <b>X</b>; with the shovel in hand only X) to dash:")
r("left click gathers, fights, places and digs · right click cancels building","left click gathers, fights, places and digs · right click cancels building, dashes, and lays dirt down with the shovel")
r(" · <kbd>Q</kbd> shovel mode</td>"," · <kbd>Q</kbd> shovel: dig or lay a stone path</td>")

# ---- the bag, now that there are more kinds of goods: the cards grow smaller, in two steps, until all are seen at once ----
r('<section id="bag" class="overlay" hidden><div class="sheet" style="max-width:1240px">','<section id="bag" class="overlay" hidden><div class="sheet" style="max-width:1440px">')
r("  tcDraw(el,tcFlow(el,L)); tcMark('bag');","  const size=(z,M)=>{ el.classList.toggle('z1',z>0); el.classList.toggle('z2',z>1); tcDraw(el,tcFlow(el,M)); }, key=L.length+'|'+innerWidth+'|'+innerHeight; if(BAG.k===key) size(BAG.z,L); else { BAG.k=key; size(BAG.z=0,L); while(BAG.z<2&&el.scrollHeight>el.clientHeight+1) size(++BAG.z,bagList()); } tcMark('bag');")
r("#res .bagk{margin-left:auto;","#bag-body .tc .go{margin-top:auto}#bag-body.z1{grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:7px}#bag-body.z1 .tc{padding:6px 4px 6px;gap:1px}#bag-body.z1 .tc .pic,#bag-body.z1 .tc .pic svg,#bag-body.z1 .tc .pic .ri{width:36px;height:36px}#bag-body.z1 .tc .n{font-size:14px}#bag-body.z1 .tc .v{font-size:19px}#bag-body.z1 .tc .s{font-size:12.5px}#bag-body.z1 .tc .go{min-height:25px;font-size:14px}\n#bag-body.z2{grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:5px}#bag-body.z2 .tc{padding:4px 3px 4px;gap:0;border-radius:11px}#bag-body.z2 .tc .pic,#bag-body.z2 .tc .pic svg,#bag-body.z2 .tc .pic .ri{width:29px;height:29px}#bag-body.z2 .tc .n{font-size:12.5px}#bag-body.z2 .tc .v{font-size:16px}#bag-body.z2 .tc .s{font-size:11.5px}#bag-body.z2 .tc .go{min-height:21px;font-size:12.5px}#bag-body.z2 .tc[data-n]::before{min-width:16px;height:16px;font-size:10.5px;left:4px;top:4px}\n#res .bagk{margin-left:auto;")
