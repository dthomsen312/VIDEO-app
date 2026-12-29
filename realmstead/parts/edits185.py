# The owner, 29 December: "I want you to study tycoon type games. And make this game very much so like a tycoon. Players can invest in resource gathering. They can
# invest in workers. Those workers can gather resources quicker and faster, so long as they're happy and their needs are met, and so long as the player is doing
# everything in a balanced way. And if they don't, they will suffer the repercussions of those things." "If you increase the hours that you make them work, the higher
# the % chance that they become a little bit restless. But that can also be counteracted with something like a feast or communal activities."
# The study, the numbers and the balance: docs/tycoon.md. One economy: every site gives what it always gave, times what was put into it, its hours and its people's
# spirits (tyK, 1 when nothing was changed). The rules and the world: parts/tycoon.js; the cards: parts/tycoon2.js.

r("const BSIZE={roost:[15,12],", "const BSIZE={feast:[3.4,3.4],roost:[15,12],")   # (its fire; the tables' ground is K.bare)
# 1. the rules, the feast, the cards
r("function pushOut(", rd('tycoon.js')+"\n"+rd('tycoon2.js')+"\nfunction pushOut(")
r("campfire:{name:'Cooking fire',hp:60,top:0.5},", "campfire:{name:'Cooking fire',hp:60,top:0.5},feast:{name:'Feast',hp:9999},")

# 2. what a site gives: times tyK; a workshop does so many more batches of the same size; those off shift, in the square or on their way back were counted in their hours
r("  const n=(s.workers||[]).filter(m=>m.working||timeSpeed>1&&m.job===s&&!m.threat&&!m.dead).length*fm;   // (edits129) on its way, at fast time",
  "  const TK=tyK(s), TB=TY.BATCH.has(s.type), n=(s.workers||[]).filter(m=>m.working||(timeSpeed>1&&m.job===s||m.sh)&&!m.threat&&!m.dead).length*fm;   // (edits129) on its way, at fast time; (edits185) its hours are in tyK")
r("  if(!n) return 0;\n  const acc=s.acc||(s.acc={});\n  const iq=1+0.06*((S&&S.int)||0),",
  "  if(!n) return 0; if(!TK){ s.status=tyFeasting(s.fac)?'At the feast':tyResting(s.fac)?'Day of rest':'Tools down'; return 0; }\n  const acc=s.acc||(s.acc={});\n  const iq=(1+0.06*((S&&S.int)||0))*(TB?1:TK),")
r("if(!done) s.status='Waiting for '+costStr(inputs); };\n  const reps=Math.max(1,Math.round(n));",
  "if(!done&&times) s.status='Waiting for '+costStr(inputs); };\n  let reps=Math.max(1,Math.round(n)); if(TB&&(TK!==1||acc.tk)){ acc.tk=(acc.tk||0)+reps*TK; reps=Math.floor(acc.tk+1e-9); acc.tk-=reps; }")
r("    case 'school': s.status='Studying'; return n*(1+0.25*S.edu);", "    case 'market': s.status='Staffed'; tySell(s,st,n*TK); break;   // (edits185)\n    case 'school': s.status='Studying'; return n*(1+0.25*S.edu);")
r("slots=s=>WORK.find(w=>w.id===s.type).slots;", "slots=tySlots;   // (edits185) two crews at a site with a second shift\n ")
r("((s.workers||[]).length)+'/'+def.slots+' workers", "((s.workers||[]).length)+'/'+tySlots(s)+' workers")

# 3. the hours of the day: the dice for how restless they are, the foremen's wages, what they think of it
r("if(!guest){ econTick(); pastureTick(); }", "if(!guest){ econTick(); pastureTick(); tyTick(); }")
r("C.hungry=C.foodDebt>3; if(C.foodDebt>6) C.foodDebt=6; payTick(C);", "C.hungry=C.foodDebt>3; if(C.foodDebt>6) C.foodDebt=6; payTick(C); tyPay(C);")
r("  if(!C.hungry&&time-NEWC.t>=0.15){", "  if(!C.hungry&&time-NEWC.t>=0.15&&moodOf(player.fac)>=30){   // (edits185) nobody comes to a realm so unhappy\n   ")
r("spend:0,pay:0,hungry:false", "spend:0,pay:0,work:0,feast:0,hungry:false")
r("  if(unpaid(fid)) P.pay=-6;", "  if(unpaid(fid)) P.pay=-6; { const q=tyMind(fid); P.work=q[0]; P.feast=q[1]; }   // (edits185)")
r("+p.acts+p.spend+p.pay;", "+p.acts+p.spend+p.pay+p.work+p.feast;")
r("+(p.pay?row('Pay',p.pay):'')+", "+(p.pay?row('Pay',p.pay):'')+(p.work?row('Hours',p.work):'')+(p.feast?row('Feast',p.feast):'')+")

# 4. in the world: their hours, rest, trouble and feasts come before their work; how they stand; what stands at a site
r("  if(m.threat&&militiaStep(m,dt)) return;   // (edits138)", "  if(m.threat&&m.fsat) tyUp(m);\n  if(m.threat&&militiaStep(m,dt)) return;   // (edits138)")
r("  // go to work and swing a tool there\n  if(m.job){", "  if(tyGo(m,dt)) return;   // (edits185)\n  // go to work and swing a tool there\n  if(m.job){")
r("  if(R.sitting) o.c='Sitting_Idle_Loop';\n", "  if(m.tact&&!m.moving&&!work) o.c=TY.CLIP[m.tact];   // (edits185)\n  if(R.sitting) o.c='Sitting_Idle_Loop';\n")
r("function pplFollow(m,dt){ const F=m.ppl, R=m.rig;", "function pplFollow(m,dt){ const F=m.ppl, R=m.rig; F.tact=m.tact;")
r("  if(R.m) want=armWant(want,R.m,dt); const same=", "  if(R.tact&&want==='Idle_Loop') want=TY.CLIP[R.tact];   // (edits185)\n  if(R.m) want=armWant(want,R.m,dt); const same=")
r("  if(kit){ BUILT[s.type](s,kit,g); kit.done(); }", "  if(kit){ BUILT[s.type](s,kit,g); tyDress(s,kit); kit.done(); }")
r("function removeStruct(s){\n", "function removeStruct(s){ if(s.type==='feast') tyOver(s);   // (edits185)\n")
r("if(s.type==='campfire') fires.push(s);", "if(s.type==='campfire'||s.type==='feast') fires.push(s);")
r("  musInit(); if(!MUS.g||!MUS.on||!sndOn()) return;\n", "  musInit(); if(!MUS.g||!MUS.on||!sndOn()) return; if(musMode()!=='battle'&&tyTune()) return;   // (edits185)\n")

# (a yard makes room for what is put up by it)
r("  doorsTick(dt); moraleTick(dt); workTick(dt);", "  doorsTick(dt); tyYard(dt); moraleTick(dt); workTick(dt);")
# (every worker has a place of their own: the fourth to sixth stand between the first three, not in them)
r("  const a0=idx*2.1+0.8, r0=s.type==='farm'?2.2:3.4,", "  const a0=idx*2.1+0.8+(idx>2?1.05:0), r0=s.type==='farm'?2.2:3.4,")
# (a lantern on a post may point another way)
r("    lamp(x,z,y){ HGLOW=glow; doorLamp(TRS(0,(y||0),0,0,1,1,1),put,x,z); HGLOW=null; },", "    lamp(x,z,y,r){ HGLOW=glow; if(r) doorLamp(TRS(x,(y||0),z,r,1,1,1),put,0,0); else doorLamp(TRS(0,(y||0),0,0,1,1,1),put,x,z); HGLOW=null; },")
# (what a site's cart carries is what the site makes)
r("      const u=q(); if(u<0.5){ W(5,YD.hayload(),YC.hay); }", "      const u=typeof o.load==='string'?(tyLoad(o.load,put,C,q),1):o.load===undefined?q():o.load; if(u<0.5){ W(5,YD.hayload(),YC.hay); }")
# 5. the court's feast and the one in the square are one
cut("  else if(op==='feast'){ if(C.feastDay===Math.floor(time)){", "  else if(op==='tax'){", "  else if(op==='feast'){ const c=tyPrice('feast'); if(tyDone('feast')){ floatText('🍗 One feast a day'); return; } if(!hasCost(c)){ floatText('A feast costs '+c.coins+' 🪙'); return; } tyCure('feast'); }   // (edits185)\n")
r("""data-feast="1">🍗 Feast · 40 🪙</button>""", """data-feast="1">🍗 Feast · '+tyPrice('feast').coins+' 🪙</button>""")

# 6. saved (not the tables of a feast: they are cleared away) and told to friends
r("md:f.md,wl:f.wl})),", "md:f.md,wl:f.wl,cu:f.cu})),")
r("    structs:structs.map(s=>({id:s.id,", "    structs:structs.filter(s=>s.type!=='feast').map(s=>({iv:s.iv,hr:s.hr,ur:s.ur,us:s.us,td:s.td&&r2(s.td),id:s.id,")
r("cleanHerd(s.herd):undefined};\n    if(WORK_IDS.has(s.type)) o.workers=[];", "cleanHerd(s.herd):undefined,...(TY.SITES.has(s.type)?tyClean(s):{})};\n    if(WORK_IDS.has(s.type)) o.workers=[];")
r("+'|'+(s.lvl||'')+'|'+(s.herd?JSON.stringify(s.herd):''); }", "+'|'+(s.lvl||'')+'|'+(s.herd?JSON.stringify(s.herd):'')+(s.iv||s.hr!==undefined||s.ur||s.td?JSON.stringify([s.iv,s.hr,s.ur,Math.round((s.td||0)*2)]):''); }")
r("reserve:s.reserve||undefined,lvl:s.lvl||undefined,herd:s.herd||undefined}; }", "reserve:s.reserve||undefined,lvl:s.lvl||undefined,herd:s.herd||undefined,iv:s.iv,hr:s.hr,ur:s.ur,us:s.us,td:s.td&&r2(s.td)}; }")
r("cleanHerd(d.herd):undefined};\n  if(WORK_IDS.has(d.type)) o.workers=[];", "cleanHerd(d.herd):undefined,...(TY.SITES.has(d.type)?tyClean(d):{})};\n  if(d.type==='feast') o.noClear=true;\n  if(WORK_IDS.has(d.type)) o.workers=[];")
r("  if(s.type==='pasture'){ if(d.herd&&typeof d.herd==='object')", "  if(TY.SITES.has(s.type)) tyTake(s,d);   // (edits185)\n  if(s.type==='pasture'){ if(d.herd&&typeof d.herd==='object')")
r("wl:f.wl?[r2(f.wl[0]),r2(f.wl[1])]:undefined}; }\nfunction hostSendState(", "wl:f.wl?[r2(f.wl[0]),r2(f.wl[1])]:undefined,cu:f.cu}; }\nfunction hostSendState(")
r("  pr.up=net.active&&p&&playerRules()&&colony&&colony.unpaid?1:null;", "  pr.up=net.active&&p&&playerRules()&&colony&&colony.unpaid?1:null; pr.hg=net.active&&p&&playerRules()&&colony?(colony.hungry?1:0)+(colony.fu?2:0)||null:null;   // (edits185) hungry, foremen unpaid\n ")
r("F.up=a.up?1:0; if(Array.isArray(pr.ar))", "F.up=a.up?1:0; F.hg=tyInt(pr.hg,3); if(Array.isArray(pr.ar))")
r("    case 'penup': {", "    case 'site': case 'hours': case 'cure': if(mine) tyAct(fac,d); return;   // (edits185)\n    case 'penup': {")
r("|(m.armed?512:0);\n", "|(m.armed?512:0)|(m.fsat&&m.pose==='sit'?1024:0)|((m.tact|0)&3)<<11|(m.sh?8192:0);   // (edits185) at a feast's table, talking or arms folded, off shift\n")
r("  if(m.kind==='villager') e.push([m.job?m.job.id:0,m.hiredFrom||0]);", "  if(m.kind==='villager') e.push(m.fsat&&m.pose==='sit'?[m.job?m.job.id:0,m.hiredFrom||0,r2(m.lift)]:[m.job?m.job.id:0,m.hiredFrom||0]);")
r("    if(kind==='villager'&&ex) m.jobId=ex[0]||0;\n", "    if(kind==='villager'&&ex){ m.jobId=ex[0]||0; tyPup(m,bits,ex); }\n")

# 7. the cards: of one site (at the site), of all of them (K, Work)
r("#place-body,#shop-body{overflow:auto;min-height:0;scrollbar-width:thin}", """#place-body,#shop-body{overflow:auto;min-height:0;scrollbar-width:thin}
#site .sheet{max-height:calc(100vh - 48px);display:flex;flex-direction:column}#site-title{display:flex;align-items:center;gap:12px}#site-title .pic,#site-title svg{width:42px;height:42px;flex:none}
#site-body,#colony .pane.tyw{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;grid-auto-rows:max-content;align-content:start;overflow:auto;min-height:0;padding:4px 6px 6px 4px;scrollbar-width:thin}
#site-body .tc,.tyw .tc{min-height:0;padding:13px 11px 11px;gap:6px}#site-body .pic,.tyw .pic{width:52px;height:52px}#site-body .n,.tyw .n{font-size:18px}#site-body .v,.tyw .v{font-size:19px;color:#fff}#site-body .cost,.tyw .cost{margin-top:0}#site-body .go,.tyw .go{margin-top:auto}#site-body .s,.tyw .s{font-size:14.5px}
.tyk{display:inline-block;width:23px;height:23px;vertical-align:-6px;margin-right:6px}.tyk svg{width:100%;height:100%;display:block}
.tyh{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:10px 26px;padding:13px 20px;border-radius:18px;border:2px solid rgba(255,205,95,.4);background:linear-gradient(90deg,#332814,#15120c);font:800 17px/1.2 var(--body);color:#cfc7b7}.tyh b{font:800 23px/1 var(--display);color:#fff}
.tyd{display:flex;flex-wrap:wrap;align-items:center;gap:5px 16px;font:800 27px/1.1 var(--display);color:var(--gold);font-variant-numeric:tabular-nums}.tyd small,.tyx small{font:800 15px var(--body);color:var(--muted)}.tyd .ri{width:28px;height:28px;vertical-align:-6px}
.tyq{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;margin:0 5px}.tyd .tyq{margin:0}.tyq.neg{color:#b8b0a0}.tyq em{font-style:normal;color:var(--muted)}.tyq b{color:var(--gold)}.tyh .bad b{color:#ff8a70}
.tyx{flex:1 1 240px;min-width:210px;display:grid;gap:7px}.tyx small{margin-left:8px}.tyx .tcb i{background:var(--c)}.typ{display:flex;flex-wrap:wrap;gap:2px 12px;font:800 14px/1.3 var(--body);color:#eab09b}.typ .good{color:#9cc47a}
.tyoff{font:800 17px/1 var(--display);color:#1a1509;background:var(--gold);border-radius:99px;padding:6px 13px}.tc .tyr{font:800 19px/1 var(--display)}.tc .tyr small{font:800 14px var(--body);color:var(--muted)}
.tc.tyo{cursor:pointer}.tc.tyo:hover{border-color:rgba(255,205,95,.7)}.tc.tyo.on{border-color:var(--gold);background:linear-gradient(180deg,#3d3017,#1d170d);box-shadow:0 0 22px rgba(255,205,80,.28)}
.tc.tyz{display:grid;grid-template-columns:54px minmax(0,1fr) auto;grid-template-rows:auto auto;align-items:center;gap:3px 11px;text-align:left;padding:10px 12px}.tyz .pic{grid-row:1/3}.tyz .n,.tyz .s,.tyz .v{grid-column:2}.tyz .n{align-self:end}.tyz .s,.tyz .v{align-self:start;font-size:17px;color:#9cc47a}.tyz .s{color:var(--muted)}.tyz .cost{display:none}.tyz .go,.tyz .ok{grid-column:3;grid-row:1/3;width:auto;min-width:64px;padding:3px 13px 1px;margin:0}.tyw .tc.tys,.tyw .tc.tyz{grid-column:span 4}
.tc.tys{align-items:stretch;text-align:left}.tys .tyt{display:grid;grid-template-columns:52px minmax(0,1fr) auto;align-items:center;gap:2px 11px;background:none;border:0;padding:0;margin:0;color:inherit;font:inherit;text-align:left;cursor:pointer}.tys .tyt .pic{grid-row:1/3}.tys .tyt .n{align-self:end}.tys .tyt:hover .n{color:var(--gold)}.tys .tyt .s{grid-column:2;align-self:start}.tys .tyr{grid-column:3;grid-row:1/3}.tys .v .tyq{margin:0 12px 0 0}.tys .go{margin-top:2px}.tys .go .tcc{background:none;border:0;padding:0;font-size:17px;color:inherit;gap:4px}.tys .go .tcc.no{color:#ff9a86}.tys .go .tyk{margin-right:3px}.tc.tys.hot{border-color:#e0654c;background:linear-gradient(180deg,#33190f,#170f0b)}
.tyw{grid-template-columns:repeat(12,minmax(0,1fr))!important}.tyw .tc.tyo{grid-column:span 3;display:grid;grid-template-columns:44px minmax(0,1fr) auto;grid-template-rows:auto auto;gap:2px 11px;text-align:left;padding:9px 14px 9px 11px}.tyw .tyo .pic{grid-row:1/3;width:44px;height:44px}.tyw .tyo .n{align-self:end}.tyw .tyo .s{grid-column:2;align-self:start}.tyw .tyo .tyr{grid-column:3;grid-row:1/3;align-self:center}#site .sheet-head{align-items:center}
@media(max-width:820px){#site-body{grid-template-columns:repeat(2,minmax(0,1fr))}#site-body .tc.tyz{grid-column:1/-1}.tyw .tc.tyo,.tyw .tc.tys{grid-column:span 6}.tyw .tc.tyz{grid-column:1/-1}}
@media(max-width:460px){.tyw .tc.tys{grid-column:1/-1}.tyw .tc.tyo{grid-template-columns:minmax(0,1fr) auto;padding:9px 12px}.tyw .tyo .pic{display:none}.tyw .tyo .n,.tyw .tyo .s{grid-column:1}.tyw .tyo .tyr{grid-column:2}#site-body,#colony .pane.tyw{gap:9px}}@media(max-width:560px){#colony .tabs{flex-wrap:wrap}}""")
r("""<section id="shop" class="overlay" hidden>""", """<section id="site" class="overlay" hidden><div class="sheet" style="max-width:980px"><div class="sheet-head"><h2 id="site-title"></h2><button class="btn" data-close="site">Close <kbd>Esc</kbd></button></div><div id="site-body"></div></div></section>
<section id="shop" class="overlay" hidden>""")
r("""<button class="tab" data-ptab="colony">Realm</button>""", """<button class="tab" data-ptab="colony">Realm</button><button class="tab" data-ptab="work">Work</button>""")
# (four of the panels' lists; the wheel's is left as it is, and the mouse's: edits187 changes those too, and the two must go together in either order)
r("'gift','place','shop'].some(id=>!$(id).hidden); }", "'gift','place','shop','site'].some(id=>!$(id).hidden); }")
r("'town','court','place','shop']) if(!$(id).hidden){ hideOverlay(id); requestLock(); return; }", "'town','court','place','shop','site']) if(!$(id).hidden){ hideOverlay(id); requestLock(); return; }")
r("'place','shop','town','court']) if(o!==id) $(o).hidden=true;", "'place','shop','site','town','court']) if(o!==id) $(o).hidden=true;")
r("'gift','place','shop'].some(id=>!$(id).hidden), hud=", "'gift','place','shop','site'].some(id=>!$(id).hidden), hud=")
r("  if($('wheel').hidden) TCV.fresh.clear(); wheelTab=tab;", "  $('site').hidden=true; if($('wheel').hidden) TCV.fresh.clear(); wheelTab=tab;")
r("const body=$('colony-body'); let h='';", "const body=$('colony-body'); let h=''; if(ptab!=='work') tyWorkOff(body);   // (edits185)\n ")
r("const tcPan=()=>['town','shop','wheel']", "const tcPan=()=>['town','shop','site','wheel']")
r("for(const id of ['town','shop','wheel']) tcBox(id)", "for(const id of ['town','shop','site','wheel']) tcBox(id)")
r("if(id==='shop') renderShop();", "if(id==='shop') renderShop(); if(id==='site') renderSite();")
r("shopLook(); if(!$('shop').hidden) renderShop(); }", "shopLook(); if(!$('shop').hidden) renderShop(); tyEach(); }   // (edits185)")
r("  const C=colony, works=myWorks(), vill=myVillagers();\n  if(ptab==='colony'){", "  if(ptab==='work'){ tyWork(body); return; }   // (edits185)\n  const C=colony, works=myWorks(), vill=myVillagers();\n  if(ptab==='colony'){")
r("    if(k) acts.push({key:k,label:'⚔ Attack',ok:true,run:()=>wrDo({act:'go',to:sa.target})}); }\n", "    if(k) acts.push({key:k,label:'⚔ Attack',ok:true,run:()=>wrDo({act:'go',to:sa.target})}); }\n  tyActs(acts);   // (edits185)\n")
