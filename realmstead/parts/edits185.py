# The owner, 29 December: "I want you to study tycoon type games. And make this game very much so like a tycoon. Players can invest in resource gathering. They can
# invest in workers. Those workers can gather resources quicker and faster, so long as they're happy and their needs are met, and so long as the player is doing
# everything in a balanced way. And if they don't, they will suffer the repercussions of those things." "If you increase the hours that you make them work, the higher
# the % chance that they become a little bit restless. But that can also be counteracted with something like a feast or communal activities."
# The study, the numbers and the balance: docs/tycoon.md. One economy: every site gives what it always gave, times what was put into it, its hours and its people's
# spirits (tyK, 1 when nothing was changed). The rules and the world: parts/tycoon.js; the cards: parts/tycoon2.js.

r("const BSIZE={roost:[15,12],", "const BSIZE={feast:[3.4,3.4],roost:[15,12],")   # (its fire; the tables' ground is K.bare)
# 1. the rules, the feast, the cards
r("function pushOut(", rd('tycoon.js')+"\n"+rd('tycoon2.js')+"\nfunction pushOut(")
r("campfire:{name:'Campfire',hp:60,top:0.5},", "campfire:{name:'Campfire',hp:60,top:0.5},feast:{name:'Feast',hp:9999},")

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
#site .sheet{max-height:calc(100vh - 48px);display:flex;flex-direction:column}#site-body{overflow:auto;min-height:0;scrollbar-width:thin}#site-title{display:flex;align-items:center;gap:12px}
.tyi{display:inline-grid;place-items:center;width:40px;height:40px;flex:none}.tyi svg,.tyk svg{width:100%;height:100%;display:block}.tyk{display:inline-block;width:19px;height:19px;vertical-align:-5px;margin-right:5px}
.tyh{display:flex;flex-wrap:wrap;align-items:center;gap:10px 24px;padding:13px 18px;border:1.5px solid rgba(255,205,95,.34);border-radius:16px;background:linear-gradient(180deg,rgba(255,205,95,.1),rgba(255,205,95,.02));font-weight:700}
.tyd{display:flex;flex-wrap:wrap;align-items:center;gap:4px 15px;font:800 25px/1.1 var(--display);color:var(--gold);font-variant-numeric:tabular-nums}.tyd small{font:700 13px var(--body);color:var(--muted);align-self:flex-end;margin-bottom:3px}.tyd .ri{width:27px;height:27px;vertical-align:-6px}
.tyq{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}.tyq.neg{color:#b8b0a0;font-weight:700}.tyq.good{color:#9cc47a}.tyq em{font-style:normal;color:var(--muted);font-weight:700}
.tyw{font-size:16px;color:#cfc7b7;white-space:nowrap}.tyw b{font:800 21px var(--display);color:#fff}.tyw .tyk{width:24px;height:24px;vertical-align:-6px}.tyw .ri{width:24px;height:24px;margin-right:6px;vertical-align:-6px}.tyw.bad b{color:#ff8a70}
.tyx{flex:1 1 230px;min-width:210px;display:grid;gap:6px}.tyx b{font:800 21px/1 var(--display)}.tyx small{color:var(--muted);font-weight:700;margin-left:8px}.tyb{display:block;height:9px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden}.tyb i{display:block;height:100%;border-radius:9px;min-width:3px}
.typ{display:flex;flex-wrap:wrap;gap:2px 11px;font-size:12.5px;color:#eab09b}.typ .good{color:#9cc47a}
.tyg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:12px}.tyg.three{grid-template-columns:repeat(3,minmax(0,1fr))}@media(max-width:760px){.tyg,.tyg.three{grid-template-columns:repeat(2,minmax(0,1fr))}}
.tyc{display:flex;flex-direction:column;gap:7px;padding:12px 13px;border:1.5px solid rgba(255,226,170,.15);border-radius:16px;background:rgba(255,255,255,.035);color:#fff;text-align:left;font:700 14px/1.25 var(--body);min-width:0}
.tyc.can{border-color:rgba(255,205,95,.55)}.tyc.done,.tyc.lock{opacity:.62}.tyc.hot{border-color:rgba(224,99,79,.7);background:rgba(224,99,79,.08)}
.tyt{display:flex;align-items:center;gap:10px;min-width:0;width:100%}button.tyt{background:none;border:0;padding:0;color:inherit;font:inherit;text-align:left;cursor:pointer}button.tyt:hover b{color:var(--gold)}.tyn{display:grid;gap:5px;min-width:0;flex:1}.tyn b{font:800 17px/1.05 var(--display);overflow-wrap:anywhere}.tyn small{color:var(--muted);font-weight:700;font-size:13px}
.tyl{display:flex;gap:4px}.tyl i{flex:0 1 14px;min-width:5px;height:6px;border-radius:2px;background:rgba(255,255,255,.16)}.tyl i.on{background:var(--gold)}
.tyv{display:flex;flex-wrap:wrap;gap:3px 11px;font:800 17px/1.2 var(--display);min-height:21px;font-variant-numeric:tabular-nums}.tyv b{color:var(--gold)}.tym{display:flex;flex-wrap:wrap;gap:3px 12px;color:#cfc7b7;font-size:13px;min-height:20px;font-variant-numeric:tabular-nums}
.tyn em{font-style:normal;margin-left:6px}.tyoff{font:800 15px/1 var(--display);color:#1a1509;background:var(--gold);border-radius:99px;padding:5px 11px}
.tycure{flex-direction:row;align-items:center;gap:10px;padding:9px 11px}.tycure .tyn b{font-size:16px}.tycure .tyn small{font-size:13px}.tyc.tycure .btn{width:auto;margin:0;min-height:36px;padding:6px 12px;flex:none}
.tyc .btn{margin-top:auto;width:100%;min-height:40px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:3px 8px;padding:7px 8px;font-size:14px}.tyc .btn .cc{margin-left:0}.tyc .btn.primary .cc.short{color:inherit}.tyz{margin-left:auto;font:800 17px var(--display);white-space:nowrap}
.tyo{cursor:pointer;position:relative;transition:border-color .12s,background .12s}.tyo:hover{border-color:rgba(255,205,95,.6);background:rgba(255,205,95,.07)}.tyo.on{border-color:var(--gold);box-shadow:0 0 20px rgba(255,205,80,.25);background:rgba(255,205,95,.1)}.tyo .tyz{position:absolute;right:13px;bottom:12px;margin:0}
@media(max-width:560px){.tyc{padding:10px;gap:6px}.tyt{gap:7px}.tyn b,.tycure .tyn b{font-size:15px;overflow-wrap:normal}.tyi svg{width:28px;height:28px}.tycure .btn{padding:5px 9px}#colony [data-ptab]{padding-left:9px;padding-right:9px}}""")
r("""<section id="shop" class="overlay" hidden>""", """<section id="site" class="overlay" hidden><div class="sheet" style="max-width:900px"><div class="sheet-head"><h2 id="site-title"></h2><button class="btn" data-close="site">Close <kbd>Esc</kbd></button></div><div id="site-body"></div></div></section>
<section id="shop" class="overlay" hidden>""")
r("""<button class="tab" data-ptab="colony">Realm</button>""", """<button class="tab" data-ptab="colony">Realm</button><button class="tab" data-ptab="work">Work</button>""")
r("'place','shop'", "'place','shop','site'", 5)
r("if(id==='shop') renderShop();", "if(id==='shop') renderShop(); if(id==='site') renderSite();")
r("shopLook(); if(!$('shop').hidden) renderShop(); }", "shopLook(); if(!$('shop').hidden) renderShop(); tyEach(); }   // (edits185)")
r("  const C=colony, works=myWorks(), vill=myVillagers();\n  if(ptab==='colony'){", "  if(ptab==='work'){ tyWork(body); return; }   // (edits185)\n  const C=colony, works=myWorks(), vill=myVillagers();\n  if(ptab==='colony'){")
r("    if(k) acts.push({key:k,label:'⚔ Attack',ok:true,run:()=>wrDo({act:'go',to:sa.target})}); }\n  return acts;", "    if(k) acts.push({key:k,label:'⚔ Attack',ok:true,run:()=>wrDo({act:'go',to:sa.target})}); }\n  tyActs(acts);   // (edits185)\n  return acts;")
