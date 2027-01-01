# edits246: flowers and bushes are picked by hand, never punched; real wild flowers, each where and when it grows; each a card in the
# bag that can be turned into fiber or planted on one's own land (parts/flowers.js).
# The owner, 1 January: "Also with flowers, I don't want the player to have to punch them to take them out of the ground, period. They
# should have to pick them. You could punch things like stone and trees, but you shouldn't have to punch flowers and bushes to get them
# in your inventory. There should be different types of flowers too that the player can collect. And if they want to, they can turn any
# of them into fibers. But at a core, if they want to as well, they can go into their inventory, choose the flower of their liking, and
# go around their land and place the flowers down to decorate their lands." And before: "I do like the little flowers. I just don't like
# the ones that I think AI made. They look really stupid, like the tall ones."
# The click of the bare hand goes to flwPick from primary() in edits245; here E does, and everything else.

# ---- the one shape in five colours goes; its places stay, and get their kinds (flwPlan), what blooms now first (flwSeason) ----
cut("const FLOWERS=[","\n","")
cut("GEO.flower=merge([","// more ground cover: low shrubs","")
r("""  // order flowers so a season can show a prefix of them
  lists.flower.sort((a,b)=>a.v-b.v);
""","""  lists.flower=yield* flwPlan(c,lists.flower);   // (edits246)
""")
r("""    const L=c.decorList[k], C=c.decorC[k];
    L.forEach((it,i)=>{
      if(k==='flower') tmpC.copy(FLOWERS[it.hue]);
      else if(k==='shrub')""","""    const L=c.decorList[k], C=c.decorC[k]; if(k==='flower'){ c.decorN[k]=flwSeason(c,L); continue; }   // (edits246)
    L.forEach((it,i)=>{
      if(k==='shrub')""")
r("""    // flowers come and go with the season (a prefix of them shows); grass and ferns hide under snow
    c.decorN[k]=k==='flower'?Math.round(L.length*(s===0?1-SB.kq*0.4:s===1?0.6*(1-SB.kq):s===3?SB.kq*0.5:0)):(k===""","""    // grass and ferns hide under snow
    c.decorN[k]=(k===""")
r("const DBOX_R={}, DBOX_K=","const DBOX_R={flower:[0,0.28,0,0.45]}, DBOX_K=")
r("""  DECO.dirty=false; DECO.key=key;
  for(const k of ['flower','fern','reed','shrub']){""","""  DECO.dirty=false; DECO.key=key; DECO.vis=vis; FLW.dirty=true;   // (edits246: the flowers are drawn by flwSync)
  for(const k of ['fern','reed','shrub']){""")
r("  syncDecor(); forestSync();","  syncDecor(); flwSync(); forestSync();")
# the thick grass stands lower round them
r("        s*=1-trd; terrainColor(","        s=flwLow(i,j,s*(1-trd)); terrainColor(")
r("furnWarm(true); bedsWarm(); squareWarm();","furnWarm(true); bedsWarm(); flwWarm(); squareWarm();")

# ---- picked flax and wheat leave their stubble, as a bush its bare twigs ----
r("const FL_KEYS=Object.keys(FLORA);","FLORA.fiberb=FLORA.fiber.map(g=>flwStub(g,0.17)); FLORA.wheatb=FLORA.wheat.map(g=>flwStub(g,0.17));   // (edits246)\nconst FL_KEYS=Object.keys(FLORA);")
r("if(o.t===BUSH){ o.bi=cnt.bushb||0; cnt.bushb=o.bi+1; } }","if(o.t===BUSH){ o.bi=cnt.bushb||0; cnt.bushb=o.bi+1; } if(FLWB[o.t]){ o.si=cnt[FLWB[o.t]]||0; cnt[FLWB[o.t]]=o.si+1; } }")
r("  if(o.bi!==undefined&&M.bushb) M.bushb.setMatrixAt(o.bi,o.alive||o.cleared||o.faded?ZERO:objMatrix(o,'main'));\n","  if(o.bi!==undefined&&M.bushb) M.bushb.setMatrixAt(o.bi,o.alive||o.cleared||o.faded?ZERO:objMatrix(o,'main'));\n  if(o.si!==undefined&&M[FLWB[o.t]]) M[FLWB[o.t]].setMatrixAt(o.si,o.alive||o.cleared?ZERO:objMatrix(o,'main'));\n")
r("M.wheat.setColorAt(o.mi,tmpC.copy(SB.pal.wheat).multiplyScalar(o.v)); }","M.wheat.setColorAt(o.mi,tmpC.copy(SB.pal.wheat).multiplyScalar(o.v)); if(M.wheatb) M.wheatb.setColorAt(o.si,tmpC); }")
r("M.fiber.setColorAt(o.mi,tmpC.setRGB(1,1,1).lerp(SB.pal.reed,SB.w)); }","M.fiber.setColorAt(o.mi,tmpC.setRGB(1,1,1).lerp(SB.pal.reed,SB.w)); if(M.fiberb) M.fiberb.setColorAt(o.si,tmpC); }")
r("k!=='fiber'&&k!=='wheat'&&k!=='rubble'","k!=='fiber'&&k!=='wheat'&&k!=='fiberb'&&k!=='wheatb'&&k!=='rubble'")
r("new Set(['shroom','fiber','wheat','rubble'])","new Set(['shroom','fiber','wheat','fiberb','wheatb','rubble'])")

# ---- E picks what the dot is on ----
r("knActs(acts);","knActs(acts); flwActs(acts);")
r("function aimDown(){ if(player.build) return;","function aimDown(){ if(FLW.hold>=0){ flwDrop(); return; } if(player.build) return;")
r("||anyOverlay()||!!player.build; const G=AIM.glow;","||anyOverlay()||!!player.build||FLW.hold>=0; const G=AIM.glow;")
r("  if(o.leaf) return hiDoor(o); if(o.t!==undefined","  if(o.fl0) return flwLit(o); if(o.leaf) return hiDoor(o); if(o.t!==undefined")
# (edits252 lets each part of a frame run by itself, `fauRun`: where that is in already, so does this one)
if 'fauRun(aimTick,dt);' in globals().get('s',''): r("updateHUD(dt); fauRun(aimTick,dt);","updateHUD(dt); fauRun(flwTick,dt); fauRun(aimTick,dt);")
else: r("updateHUD(dt); aimTick(dt);","updateHUD(dt); flwTick(dt); aimTick(dt);")

# ---- one in hand to be planted: the click, what ends it, its place among the tools ----
r("  if(mouseDown&&player.cd<=0) primary();","  if(mouseDown&&player.cd<=0&&!flwClick()) primary();")
r("  if(e.button===2){ if(player.build){","  if(e.button===2){ if(FLW.hold>=0) flwDrop(); else if(player.build){")
r("    if(player.build){ player.build=null; buildHotbar(); return; }\n    if(!$('pause').hidden)","    if(FLW.hold>=0){ flwDrop(); return; }\n    if(player.build){ player.build=null; buildHotbar(); return; }\n    if(!$('pause').hidden)")
r("  const tg=$('target'); AIM.hitO=null;\n  if(player.build){","  const tg=$('target'); AIM.hitO=null;\n  if(FLW.hold>=0) tg.innerHTML=''; else if(player.build){")
r("  hb.innerHTML=html;\n","  if(FLW.hold>=0){ const k=FLWK[FLW.hold].k; html+='<button class=\"slot wide sel\" id=\"hb-flw\">'+resIc(k)+'<span>'+FLWK[FLW.hold].n+' '+Math.floor(inv[k]||0)+'</span></button>'; }   // (edits246)\n  hb.innerHTML=html;\n")

r("player.sel=n-1; player.build=null;","flwDrop(); player.sel=n-1; player.build=null;")
r("player.sel=+b.dataset.i; player.build=null;","flwDrop(); player.sel=+b.dataset.i; player.build=null;")

# ---- in the bag: a card for each kind with its two doings; not among the goods along the top of the screen ----
r("RES.concat('fish').filter(r=>(inv[r]||0)>=1).map(","RES.concat('fish').filter(r=>(inv[r]||0)>=1&&FLWI[r]===undefined).map(")
r("&&!BAG.rich.includes(k)&&bagN(k)>0),k=>good(k));\n","&&!BAG.rich.includes(k)&&FLWI[k]===undefined&&bagN(k)>0),k=>good(k));\n  some('flw','Flowers',FLWK.map(K=>K.k).filter(k=>bagN(k)>0),k=>good(k,{cl:'w2',st:'can',x:'<span class=\"two\">'+[['p','Plant'],['f','Fiber']].map(q=>'<button class=\"go\" data-n=\"#N\" data-flw=\"'+q[0]+k+'\">'+q[1]+'</button>').join('')+'</span>'}));   // (edits246)\n")
r("else if(b.dataset.hold) bagHold(b.dataset.hold); });","else if(b.dataset.hold) bagHold(b.dataset.hold); else if(b.dataset.flw){ const k=b.dataset.flw.slice(1); if(b.dataset.flw[0]==='p') flwHold(FLWI[k]); else flwFiber(k,e.shiftKey); } });")
r("  return Math.max(0.3,p);\n}\nconst stMg=","  return Math.max(0.3,p*flwDear(c,k));\n}\nconst stMg=")

# ---- the player's guide says how it is now ----
r("Hold left click on trees, rocks, bushes and flax to gather.","Hold left click on trees and rocks to gather; pick berries, flax, mushrooms and flowers with E.")

# ---- built over, dug under, saved, and the same for everyone in a world ----
r("if(TROD.sq.size&&!(o&&o.noClear)) trodUnder(s); return s;","if(TROD.sq.size&&!(o&&o.noClear)) trodUnder(s); flwUnder(s); return s;")
r("function digSettle(xa,xb,za,zb){","function digSettle(xa,xb,za,zb){ flwSettle(xa,xb,za,zb);")
r("    harvested, clear:clearZones.map(c=>[c.x,c.z,c.r]),","    harvested, flw:flwSave(), clear:clearZones.map(c=>[c.x,c.z,c.r]),")
r("keepReset(null); stkReset(null);","keepReset(null); stkReset(null); flwReset(null);")
r("  { const M=new Set(); for(const s of structs) if(BSIZE[s.type]&&s.type!=='cave'){ M.add(","  flwReset(d.flw);   // (edits246: after the buildings, or they would clear them)\n  { const M=new Set(); for(const s of structs) if(BSIZE[s.type]&&s.type!=='cave'){ M.add(")
r("keepSend(full); stkSend(full);","keepSend(full); stkSend(full); flwSend(full);")
r("    case 'trod': trodTake(d.q); return;","    case 'flw': flwTold(d); return;   // (edits246)\n    case 'trod': trodTake(d.q); return;")
r("  if(d.op==='stk'){ if(uid!==MY_ID) stkAsk(d,uid); return; }","  if(d.op==='stk'){ if(uid!==MY_ID) stkAsk(d,uid); return; }\n  if(d.op==='flw'){ if(uid!==MY_ID) flwAsk(d,uid); return; }")
r("  else if(d.t==='door') doorWord(d);","  else if(d.t==='door') doorWord(d); else if(d.t==='flw') flwGone(d);")
r("respawnList.push(o); writeObj(o); burst(o.x,o.y+(isWoody(o.t)?2:0.6),o.z,","respawnList.push(o); writeObj(o); if(!FLWY[o.t]) burst(o.x,o.y+(isWoody(o.t)?2:0.6),o.z,")

X=rd('flowers.js')
r("// ================= title & boot =================\n",X+"\n// ================= title & boot =================\n")
# the grass beside the wild flowers is laid anew where it was laid before they were known: behind the loading card all of it at once, not in the first frames of play
r("while(M.redo.length&&c<150)","while(M.redo.length&&c<(M.all?1e9:150))")
