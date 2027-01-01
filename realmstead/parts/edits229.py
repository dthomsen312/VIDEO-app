# edits229: the first new goods (honey, grapes, hops, beer, wine, the honey cake) and where they come from (parts/brew.js).
# A new good is one line of newGood, a new place one line of newPlace, at the end of that file; what follows only asks their two tables.
r("// ================= title & boot =================",rd('brew.js')+"// ================= title & boot =================")

# ---- a place's work, its hours, its look ----
r("  switch(s.type){\n    case 'lumber': out('wood',1.3*n); break;","  if(NEWP[s.type]&&NEWP[s.type].work){ NEWP[s.type].work(s,{n,iq,reps,out,has,batch,st}); return 0; }   // (edits229)\n  switch(s.type){\n    case 'lumber': out('wood',1.3*n); break;")
r("function tyTick(){\n  if(net.guest()) return;","function tyTick(){\n  if(net.guest()) return; goodsHour();   // (edits229)")
r("for(const k of ['clay','wood','grain','iron','coal','silver','flour']) st[k]=1e6;","for(const k of ['clay','wood','grain','iron','coal','silver','flour',...Object.keys(NEWG)]) st[k]=1e6;")
r("bedsTick(dt); stkTick(dt); stumpTick(dt);","bedsTick(dt); stkTick(dt); stumpTick(dt); brewTick(dt);")
r("(s.type==='farm'&&!farmBare(lx,lz))","(s.type==='farm'&&!farmBare(lx,lz))||!newBare(s,lx,lz)")
r("F.work=m.working?(j==='farm'?'Farm_Harvest':","F.work=m.working?(j==='farm'||NEWP[j]&&NEWP[j].reap?'Farm_Harvest':")
r("work=o.work=j==='farm'?'Farm_Harvest':","work=o.work=j==='farm'||NEWP[j]&&NEWP[j].reap?'Farm_Harvest':")
r("r0=s.type==='farm'?2.2:3.4, e={","r0=s.type==='farm'||NEWP[s.type]&&NEWP[s.type].reap?2.2:3.4, e={")

# ---- the fire a place asks for ----
r("id==='bank'&&!bankFire(player.fac)&&'Needs a Town Square'||''; }","id==='bank'&&!bankFire(player.fac)&&'Needs a Town Square'||newNeed(id,player.fac); }")
r("  if(it.id==='bank'&&!bankFire(player.fac)) return 'Needs a Town Square';","  if(it.id==='bank'&&!bankFire(player.fac)) return 'Needs a Town Square'; if(newNeed(it.id,player.fac)) return newNeed(it.id,player.fac);")
r("if(it.id==='bank'&&!bankFire(player.fac)) return ['Fire','Town Square'];","if(it.id==='bank'&&!bankFire(player.fac)) return ['Fire','Town Square']; if(newNeed(it.id,player.fac)) return ['Fire',TIERS[NEWP[it.id].tier].name];")
r("    else if(id==='bank'&&!bankFire(player.fac)){ok=false;why='Needs a Town Square';}","    else if(id==='bank'&&!bankFire(player.fac)){ok=false;why='Needs a Town Square';}\n    else if(newNeed(id,player.fac)){ok=false;why=newNeed(id,player.fac);}")
r("&&!(d.type==='bank'&&!bankFire(fac))","&&!(d.type==='bank'&&!bankFire(fac))&&!newNeed(d.type,fac)")

# ---- a good among the others: eaten by the realm, bought and sold in towns ----
r("['mushrooms',0.5],['veg',0.5]];   // (edits135)","['mushrooms',0.5],['veg',0.5],...newFood()];   // (edits135)")
r("+(inv.eggs||0)+(inv.meat||0)*1.5, eat=vill*","+(inv.eggs||0)+(inv.meat||0)*1.5+newMeals(inv), eat=vill*")
r("+(inv.milk||0)+(inv.eggs||0)+(inv.meat||0)*1.5;","+(inv.milk||0)+(inv.eggs||0)+(inv.meat||0)*1.5+newMeals(inv);")
r("let p=VALUE[k]*(0.6+hash2(ci*7+postIdx(k),3,77)*1.0);","let p=VALUE[k]*(0.6+hash2(ci*7+postIdx(k),3,77)*1.0)*newDear(c,k);")
r("postSells=(c,k)=>(GOODS.includes(k)||k==='flour')&&","postSells=(c,k)=>(NEWG[k]?!!NEWG[k].buy&&NEWG[k].buy(c):GOODS.includes(k)||k==='flour')&&")
r("if(k==='egg'||k==='berry'||k==='mush') return FURN.shape[k]=stkShape(k);","if(k==='egg'||k==='berry'||k==='mush') return FURN.shape[k]=stkShape(k); if(WAREK.has(k)) return FURN.shape[k]=wareShape(k);")

# ---- the player: taking, eating, what it does ----
r("  AIM.th='bed'; bedActs(acts);   // (edits178)","  AIM.th='bed'; bedActs(acts);   // (edits178)\n  AIM.th='hives'; hiveActs(acts);   // (edits229)")
r("  if(inv.bread>0){ inv.bread--; player.food=Math.min(100,player.food+40);","  if(eatTreat()){}   // (edits229)\n  else if(inv.bread>0){ inv.bread--; player.food=Math.min(100,player.food+40);")
r("  else if(inv.meat>0){ inv.meat--; player.food=Math.min(100,player.food+12);","  else if(eatPlain()){}   // (edits229)\n  else if(inv.meat>0){ inv.meat--; player.food=Math.min(100,player.food+12);")
r("  else if(r.id==='bread') inv.bread=(inv.bread||0)+1;","  else if(r.id==='bread') inv.bread=(inv.bread||0)+1;\n  else if(NEWG[r.id]){ inv[r.id]=(inv[r.id]||0)+1; feed(r.id,1); }   // (edits229)")
r("player.food-=dt*(sprint&&len>0?0.22:0.14)*","player.food-=dt*(sprint&&len>0?0.22*aidRun():0.14)*")
r("  if(dmg>=0.25) dmg*=1-0.1*boon('hide');","  if(dmg>=0.25) dmg*=(1-0.1*boon('hide'))*aidFirm();")
r("  if(player.alive){ if(BM.open) bmPan(dt); else if(player.boat)","  aidTick(dt); if(player.alive){ if(BM.open) bmPan(dt); else if(player.boat)")
r("camera.position.set(cx,cy,cz); camera.lookAt(target); DOF.f=","camera.position.set(cx,cy,cz); camera.lookAt(target); if(BRW.roll&&running) camera.rotateZ(swayNow()); DOF.f=")
r('<div id="res"></div>\n  </div>','<div id="res"></div>\n    <div id="aid" hidden></div>\n  </div>')
r("#vitals{width:250px;padding:12px 14px;gap:8px;box-sizing:border-box}","#vitals{width:250px;padding:12px 14px;gap:8px;box-sizing:border-box}#aid{position:absolute;left:calc(100% + 7px);top:0;width:36px;height:36px;border-radius:50%;background:rgba(18,16,14,.78);display:grid;place-items:center}#aid[hidden]{display:none}#aid svg{grid-area:1/1;width:36px;height:36px;fill:none;transform:rotate(-90deg)}#aid circle{stroke:rgba(255,205,95,.16);stroke-width:3}#aid .r{stroke:#e8c45a;stroke-linecap:round;transition:stroke-dasharray .4s linear}#aid .ri{grid-area:1/1;display:grid;place-items:center}#aid .ri svg{width:20px;height:20px;transform:none}")

# ---- kept in the save, told to friends ----
r("sel:player.sel,yaw:r2(cam.yaw)}","sel:player.sel,yaw:r2(cam.yaw),aid:aidSave()}",2)
r("Object.assign(player,{y:P.y,hp:P.hp,food:P.food,warm:P.warm,fac:P.fac,sel:P.sel||0});","Object.assign(player,{y:P.y,hp:P.hp,food:P.food,warm:P.warm,fac:P.fac,sel:P.sel||0,aid:aidClean(P.aid)});")
r("structs:structs.filter(s=>s.type!=='feast').map(s=>({iv:s.iv,","structs:structs.filter(s=>s.type!=='feast').map(s=>({mk:s.mk,iv:s.iv,")
r("    if(s.type==='woodstore') o.store=s.store||0;","    if(s.type==='woodstore'||NEWP[s.type]) o.store=s.store||0;")
r("  if(d.type==='woodstore') o.store=d.store||0;","  if(d.type==='woodstore'||NEWP[d.type]) o.store=d.store||0;")
r("(s.store===undefined?'':Math.round(s.store))","(s.store===undefined?'':NEWP[s.type]?Math.floor(s.store+1e-6):Math.round(s.store))+(s.mk?'w':'')")
r("store:s.store!==undefined?Math.round(s.store):undefined,","store:s.store!==undefined?NEWP[s.type]?r2(s.store):Math.round(s.store):undefined,mk:s.mk||undefined,")
r("function tyClean(d){ const o={iv:undefined,hr:undefined,ur:undefined,us:undefined,td:undefined}","function tyClean(d){ const o={mk:d.mk?1:undefined,iv:undefined,hr:undefined,ur:undefined,us:undefined,td:undefined}")
r("const a=JSON.stringify(tyIv(s)); s.iv=o.iv; s.hr=o.hr;","const a=JSON.stringify(tyIv(s)); s.iv=o.iv; s.hr=o.hr; s.mk=o.mk;")
r("    case 'store': { const s=S(d.id);","    case 'honey': hiveGive(uid,fac,S(d.id)); return;   // (edits229)\n    case 'pick': { const s=S(d.id); if(mine&&s&&s.fac===fac&&GRW[s.type]) growPick(s,d.n,d.w); return; }\n    case 'casks': { const s=S(d.id); if(mine&&s&&s.fac===fac&&s.type==='brewery') s.store=tyInt(d.n,9); return; }\n    case 'make': { const s=S(d.id), o=s&&NEWP[s.type]; if(mine&&o&&o.opts&&s.fac===fac) s.mk=tyInt(d.n,o.opts.length-1)||undefined; return; }\n    case 'store': { const s=S(d.id);")

# ---- a brewery's page: what it makes; its smoke; the barrels in its rack ----
r("  if(u) L.push(...['feast','rest','tav'].map(k=>tcard(tyCureCard(k))));","  if(u) L.push(...['feast','rest','tav'].map(k=>tcard(tyCureCard(k)))); L.push(...placeCards(s));   // (edits229)")
r("if(!s) return false; if(TYIC[k]&&k.length>1) tyCure(k);","if(!s) return false; if(k.startsWith('make')) placePick(s,+k[4]); else if(TYIC[k]&&k.length>1) tyCure(k);")
r("/^(Baking|Grinding)/","/^(Baking|Grinding|Brewing|Pressing)/")
# and while it brews, steam goes out by the turret on its ridge
r("if(!p||!plumeLit(st)) continue;","if(!p||!plumeLit(st)) continue; if(st.steam&&/^Brew/.test(st.status)) L.push([Math.hypot(st.steam.x-cx,st.steam.z-cz),st.steam]);")
r("const now=performance.now(), c=W[idx]; if(c&&now-c.t<30000) return c;","const now=performance.now(), c=W[idx]; if(c&&now-c.t<30000) return c; if(!idx&&NEWP[s.type]&&NEWP[s.type].spot){ const p=rotL(s.x,s.z,s.ry||0,...NEWP[s.type].spot); return W[0]={x:p[0],z:p[1],t:now}; }")

# ---- beer and wine at a feast and in the tavern ----
r("pay(tyPrice(k));\n  if(k==='feast'){ C.feastDay=","pay(tyPrice(k)); const pq=pourOut(k);   // (edits229)\n  if(k==='feast'){ C.feastDay=")
r("C.mood=clamp(C.mood+5,0,100); } else C.mood=clamp(C.mood+2,0,100);\n  tySend({op:'cure',k});","C.mood=clamp(C.mood+5+4*pq,0,100); } else C.mood=clamp(C.mood+2+2*pq,0,100);\n  tySend({op:'cure',k,b:pq?r2(pq):undefined});")
r("(F.cu||(F.cu={}))[d.k]=time;","(F.cu||(F.cu={}))[d.k]=time; F.cu[d.k+'B']=clamp(+d.b||0,0,1)||undefined;")
r("feast:f<2?20*(1-f/2):0,","feast:f<2?20*(1+0.35*pourWas(fac,'feast'))*(1-f/2):0,")
r("tav:t<1?8:0}; }","tav:t<1?8*(1+0.5*pourWas(fac,'tav')):0}; }")
r("f<3?Math.round(8*(1-f/3)):0]; }","f<3?Math.round(8*(1+0.4*pourWas(fid,'feast'))*(1-f/3)):0]; }")
r("'−'+{feast:20,rest:12,tav:8}[k]+'%'","'−'+Math.round({feast:20,rest:12,tav:8}[k]*(1+{feast:0.35,rest:0,tav:0.5}[k]*pourOf(k)[2]))+'%'")
r("b:c.coins?resIc('coins')+c.coins:'Rest',","b:c.coins?resIc('coins')+c.coins+pourSay(k):'Rest',")

# good farmland bears more grapes and hops too, as a farm's does
r("if(type==='farm') extra.field=","if(type==='farm'||NEWP[type]&&NEWP[type].reap) extra.field=")
r("if(id==='farm') o.field=","if(id==='farm'||NEWP[id]&&NEWP[id].reap) o.field=")
# the page of a work site names goods only: what a brewer has done of the next barrel is kept beside them (a.bw)
r("if(k!=='sale'&&k!=='tk') r[k]=","if(k!=='sale'&&k!=='tk'&&k!=='bw') r[k]=")
