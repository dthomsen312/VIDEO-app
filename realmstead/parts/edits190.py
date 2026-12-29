# The owner, 29 December: "I also want you to make it so that shelves look stocked with the items that they have and if you steal from them. They will be empty
# afterwards, so the player can actually see the changes that they're making on the world. I want this to happen in other ways as well".
# parts/stock.js: what is taken, bought or stolen is gone from where it lay (one list for the world, shared and saved, made good again in the morning or, in a home,
# after four days). Every small thing in a home or on a counter can be taken by looking at it. A felled tree leaves its stump, a broken boulder its bits.
r("function getActions(){",rd('stock.js')+"function getActions(){")

# three things to sell that had no shape: eggs, berries, mushrooms
r("cabbage:[0.179,0.1406,0.179],","cabbage:[0.179,0.1406,0.179],egg:[0.043,0.0557,0.043],berry:[0.1961,0.0541,0.1949],mush:[0.0536,0.0484,0.0497],")
r("const TINT={stool:'#8d6a49'};","const TINT={stool:'#8d6a49',egg:'#c9a27c',berry:'#8e2036',mush:'#7d5233'};")
r("'ham','sack']);","'ham','sack','egg','berry','mush']);")
r("'mallet','chisel','curls']);   // (too low","'mallet','chisel','curls','egg','berry','mush']);   // (too low")
r("if(COVER[k]) return FURN.shape[k]=coverShape(k);","if(COVER[k]) return FURN.shape[k]=coverShape(k); if(k==='egg'||k==='berry'||k==='mush') return FURN.shape[k]=stkShape(k);")
# the grocer lays out what he sells: apples, cabbages and onions, eggs, berries, mushrooms
r("S.fruit(B[0],'apple',0.8,3,3); S.fruit(B[1],'onion',0.95,4,3); S.fruit(B[2],'pears',0.86,2,2);","S.fruit(B[0],'apple',0.8,3,3); S.fruit(B[1],'mush',1.25,4,3); S.fruit(B[2],'egg',1,5,4); for(const x of [-1,1]){ const b=S.on('bowl',-0.21+x*0.089,0.205,0,[0.17,0.075,0.17]); S.over(b,'berry',0.036,0,0,x*1.2,0.66); }")
# (the cabbages a little farther back, the two bowls of berries before them; and vegetables are sold at the trading post only where the town has no grocer)
r("S.on('cabbage',-0.21+(i%2?0.088:-0.088),i<2?-0.09:0.09,S.V(1240+i)*6.28,0.92); S.on('cabbage',-0.21,0,2.2,0.9,","S.on('cabbage',-0.21+(i%2?0.088:-0.088),i<2?-0.165:0.015,S.V(1240+i)*6.28,0.92); S.on('cabbage',-0.21,-0.075,2.2,0.9,")
r("MAKER={bread:'baker',fish:'fishmonger',flour:'miller'};","MAKER={bread:'baker',fish:'fishmonger',flour:'miller',veg:'grocer'};")
r("give:{coins:8},get:{eggs:4}}],","give:{coins:8},get:{eggs:4}},{id:'veg',ic:'veg',n:'3 vegetables',v:'+8 <small>food each</small>',label:'Buy 3 vegetables for 4 coins',give:{coins:4},get:{veg:3}}],")

# a piece knows what it lies on
r("function furnOn(out,p,k,up,lx,lz,ry,s,o){ const c=Math.cos(p.ry), n=Math.sin(p.ry); return furnAdd(out,k,p.L,p.x+lx*c+lz*n,p.z-lx*n+lz*c,p.ry+ry,s,Object.assign({y:p.y+up,sm:1},o)); }",
  "function furnOn(out,p,k,up,lx,lz,ry,s,o){ const c=Math.cos(p.ry), n=Math.sin(p.ry), q=furnAdd(out,k,p.L,p.x+lx*c+lz*n,p.z-lx*n+lz*c,p.ry+ry,s,Object.assign({y:p.y+up,sm:1},o)); Object.defineProperty(q,'on',{value:p}); p.laid=1; return q; }")
r("if(cup) for(let i=1;i<6;i++) furnShelf(h,out,cup,CUP_Y[i],(V(952)+i*0.27)%1);","if(cup) stkShelf(h,out,cup,i=>furnShelf(h,out,cup,CUP_Y[i],(V(952)+i*0.27)%1));")
# what is gone is not drawn
r("for(const p of homeAll(h)){ if(Math.abs(p.L-l)>1||","for(const p of stkSee(h,'h',homeAll(h))){ if(p.off||Math.abs(p.L-l)>1||")
r("for(const p of homeAll(o)){ if(p.sm&&far>7) continue;","for(const p of stkSee(o,'h',homeAll(o))){ if(p.off||p.sm&&far>7) continue;")
r("const L=make(o).L, fr=o._gf||o;\n    for(const p of L){ const m=furnM(fr,p),","const L=stkSet(o,make), fr=o._gf||o;\n    for(const p of L){ if(p.off) continue; const m=furnM(fr,p),")

# a home keeps the same things to take each time; what is on its shelf is what its cupboard gives
r("if(hm[k]!==undefined&&d-hm[k]<4) return null;","if(hm[k]!==undefined&&d-hm[k]<4||stkBare(stn)) return null;")
r("  const r=mulberry((Math.round(stn.x*13)*73856093^Math.round(stn.z*17)*19349663^Math.floor(d/4)*83492791^SEED)>>>0)",
  "  return homeStock(stn,stn.kind==='cupboard'?0:Math.floor(d/4)); }\nfunction homeStock(stn,e){\n  const let_=stn.room!==undefined, r=mulberry((Math.round(stn.x*13)*73856093^Math.round(stn.z*17)*19349663^(e|0)*83492791^SEED)>>>0)")
r("L[pick(['berries','cooked','grain','flour'])]=R(1,3); return L; }","L[pick(['veg','cooked','grain','flour'])]=R(1,3); return L; }")
r("pth().hm[homeKey(stn)]=theftDay(); HOMEB.open=stn;","pth().hm[homeKey(stn)]=theftDay(); stkHome(stn); HOMEB.open=stn;")
r("HOMEB.lid.open=0; FURN.dirty=true;","HOMEB.lid.open=HOMEB.lid.loot?LID_OPEN:0; FURN.dirty=true;",2)

# at the counter: a card sells what lies there, and holding E lifts what you look at
r("W.forEach((t,i)=>add('t'+i,wareCard(t),t.label,()=>shopTrade(t),!!t.talk));","W.forEach((t,i)=>add('t'+i,stkCard(stn,t,wareCard(t)),t.label,()=>stkBuy(stn,t),!!t.talk));")
r("else if(stn&&stn.kind==='shop') counterActs(stn,acts);","else if(stn&&stn.kind==='shop'){ counterActs(stn,acts); stkLift(stn,acts); }")
r("pouchActions(acts); chestActions(acts); giveBackAction(acts);","pouchActions(acts); chestActions(acts); giveBackAction(acts); stkLoose(acts);")
# a small thing wins over what it stands on or in
r("const h=aimHit(q); if(h>=0&&(!b||(!!b.big&&!q.big)||(!!b.big===!!q.big&&h<t))){ t=h; b=q; } }","const h0=aimHit(q), h=h0<0?-1:h0-(q.lead||0); if(h0>=0&&(!b||(!!b.big&&!q.big)||(!!b.big===!!q.big&&h<t))){ t=h; b=q; } }")
r("cupboard:st=>aimPiece(st,['press','drawers','shelves'],2.4)||","cupboard:st=>aimPiece(st,['shelves'],2.4)||aimPiece(st,['press','drawers'],2.4)||")

# shared, saved
r("beds:BEDT.m,","beds:BEDT.m, stk:STK.m,")
r("bedsReset(d.beds);","bedsReset(d.beds); stkReset(d.stk);")
r("bedsReset(null);","bedsReset(null); stkReset(null);")
r("bedSend(full);","bedSend(full); stkSend(full);")
r("if(d.op==='bed'){ if(uid!==MY_ID) bedAsk(d,uid); return; }","if(d.op==='bed'){ if(uid!==MY_ID) bedAsk(d,uid); return; }\n  if(d.op==='stk'){ if(uid!==MY_ID) stkAsk(d,uid); return; }")
r("case 'beds': bedsTold(d.m); return;","case 'beds': bedsTold(d.m); return; case 'stk': stkTold(d.m); return;")

# where a tree or a boulder was
r("doorsDraw(dt); bedsTick(dt);","doorsDraw(dt); bedsTick(dt); stkTick(dt); stumpTick(dt);")
r("    holdAll(e,ey);   // (edits174)","    holdAll(e,ey);   // (edits174)\n    if(e===player) stumpHold(e);")
r("if(OREK[o.t]){ o.ri=cnt.rubble||0; cnt.rubble=o.ri+1; }","if(OREK[o.t]||o.t===BOULDER){ o.ri=cnt.rubble||0; cnt.rubble=o.ri+1; } if(o.t===BUSH){ o.bi=cnt.bushb||0; cnt.bushb=o.bi+1; }")
# a bush picked bare: the same bush without its berries, until they are ripe again
r("const FL_KEYS=Object.keys(FLORA);","FLORA.bushb=FLORA.bush.map(g=>{ const q=new THREE.BufferGeometry(), I=g.index.array, L=g.attributes.fl.array; for(const a in g.attributes) q.setAttribute(a,g.attributes[a]); q.setIndex(new THREE.BufferAttribute(I.filter((v,i)=>L[I[i-i%3]*4]<10),1)); q.boundingSphere=g.boundingSphere; q.boundingBox=g.boundingBox; return q; });\nconst FL_KEYS=Object.keys(FLORA);")
r("  if(o.ri!==undefined&&M.rubble) M.rubble.setMatrixAt(o.ri,o.alive||o.cleared?ZERO:oreSpent(o));","  if(o.ri!==undefined&&M.rubble) M.rubble.setMatrixAt(o.ri,o.alive||o.cleared?ZERO:oreSpent(o));\n  if(o.bi!==undefined&&M.bushb) M.bushb.setMatrixAt(o.bi,o.alive||o.cleared||o.faded?ZERO:objMatrix(o,'main'));")
r("M.bush.setColorAt(o.mi,tmpC.copy(BUSH_C[o.bio]||BUSH_C0).multiply(SB.pal.bush).multiplyScalar(o.v)); }","M.bush.setColorAt(o.mi,tmpC.copy(BUSH_C[o.bio]||BUSH_C0).multiply(SB.pal.bush).multiplyScalar(o.v)); if(M.bushb) M.bushb.setColorAt(o.bi,tmpC); }")
r("    else if(OREK[o.t]){ M[meshKey(o)].setColorAt(o.mi,oreColor(o,tmpC));","    else if(o.t===BOULDER){ tmpC.setRGB(o.v,o.v,o.v); if(o.hj!==undefined) tmpC.offsetHSL(o.hj*0.03,0,o.lj*0.06); M[meshKey(o)].setColorAt(o.mi,tmpC); if(o.ri!==undefined&&M.rubble) M.rubble.setColorAt(o.ri,oreColor(o,tmpC,true)); }\n    else if(OREK[o.t]){ M[meshKey(o)].setColorAt(o.mi,oreColor(o,tmpC));")
# (what is built over takes the stump, the bare bush and the broken stones with it)
r("    for(const o of c.objs) if(o.alive&&Math.hypot(o.x-x,o.z-z)<(w?r+crownR(o.t,o.s):r)){","    for(const o of c.objs) if((o.alive||!o.cleared)&&Math.hypot(o.x-x,o.z-z)<(w?r+crownR(o.t,o.s):r)){")
# (in winter no bush bears any)
r("LK=flk(k);","LK=flk(bare&&k==='bush'?'bushb':k);",2)
# (it is the bare one that shakes from the last hand put in it)
r("    const mk=meshKey(o); if(mk){ _hM.copy(objMatrix(o,'main')).premultiply(_hT); M[mk].setMatrixAt(o.mi,_hM); M[mk].instanceMatrix.needsUpdate=true; } }",
  "    const bb=!o.alive&&o.bi!==undefined&&M.bushb, mk=bb?'bushb':meshKey(o); if(mk){ _hM.copy(objMatrix(o,'main')).premultiply(_hT); M[mk].setMatrixAt(bb?o.bi:o.mi,_hM); M[mk].instanceMatrix.needsUpdate=true; } }")
