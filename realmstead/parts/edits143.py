# edits143: your place in the world, and how people treat you by it (the owner, 26 December: "Players should be playing a
# tycoon that genuinely feels like there is a lot of social mobility and upward mobility for the player to navigate ... even
# if you're starting at the bottom with nothing. You'll be able to figure it out"; the design:
# docs/superpowers/specs/2026-12-26-climb-design.md). The code: parts/climb.js. Here: where it joins the game.
r("// ================= title & boot =================",rd('climb.js')+"\n// ================= title & boot =================")
r("  if(run){ pathTick(dt);","  if(run){ standTick(dt); greetTick(dt); pathTick(dt);")
# ---- people stand still to bow, and their backs bend to it ----
r("""    if(m.kind==='soldier'||m.kind==='king') soldierAI(m,mdt); else if(m.kind==='villager') villagerAI(m,mdt);""",
  """    if(m.greet&&greetHold(m)) ; else if(m.kind==='soldier'||m.kind==='king') soldierAI(m,mdt); else if(m.kind==='villager') villagerAI(m,mdt);""")
r("""function pplFollow(m,dt){ const F=m.ppl, R=m.rig;""","""function pplFollow(m,dt){ const F=m.ppl, R=m.rig; F.bow=!!m.greet; if(F.model.bent) greetRise(F.model);""")
r("""_pplQ2.setFromAxisAngle(_pplUp,M.look); H.quaternion.premultiply(_pplQ1.clone().invert().multiply(_pplQ2).multiply(_pplQ1)); } }""",
  """_pplQ2.setFromAxisAngle(_pplUp,M.look); H.quaternion.premultiply(_pplQ1.clone().invert().multiply(_pplQ2).multiply(_pplQ1)); }
  if(m.greet) greetBend(m,F); }""")
r("""R.air||R.riding||R.work); R.mov=mv;""","""R.air||R.riding||R.work||R.bow); R.mov=mv;""")
# ---- what a step is worth: fairer prices, a bigger loan ----
r("""const buyPrice=(c,k)=>Math.max(1,Math.ceil(priceOf(c,k)*1.12)), sellPrice=(c,k)=>Math.max(1,Math.floor(priceOf(c,k)*0.88));""",
  """const stMg=()=>STEPS[myStep().i].mg, buyPrice=(c,k)=>Math.max(1,Math.ceil(priceOf(c,k)*(1+stMg()))), sellPrice=(c,k)=>Math.max(1,Math.floor(priceOf(c,k)*(1-stMg())));   // (edits143) nearer the true price the higher you stand""")
r("""return 50+25*(F?rankOf(F):0)+(playerRules()?100:0); };""","""return 50+25*(F?rankOf(F):0)+(playerRules()?100:0)+25*myStep().i; };""")
# ---- a fire won from a realm: yours if you rule the realm that took it, or stood by when it fell ----
r("""  const old=t.fac; const nf=facById[fid]; battleWon(fid,old);""","""  const old=t.fac; const nf=facById[fid]; battleWon(fid,old); wonFire(old,fid,t);""")
r("""    if(fac!==(s.fac||null)){ s.fac=fac; rebuild=true; }""","""    if(fac!==(s.fac||null)){ wonFire(s.fac,fac,s); s.fac=fac; rebuild=true; }""")
# ---- the chip beside your level, the page (L), its styles ----
r("""<div id="chips"><div id="clock" class="card">""","""<div id="chips"><div id="stchip" data-k="L" hidden></div><div id="clock" class="card">""")
r("""<section id="realm" class="overlay" hidden>""","""<section id="place" class="overlay" hidden><div class="sheet" style="max-width:860px"><div class="sheet-head"><h2>Your place</h2><button class="btn" data-close="place">Close <kbd>L</kbd></button></div><div id="place-body"></div></div></section>
<section id="realm" class="overlay" hidden>""")
r("""function anyOverlay(){ return ['title','guide','wheel','realm','colony','mapview','pause','death','town','court','gift']""","""function anyOverlay(){ return ['title','guide','wheel','realm','colony','mapview','pause','death','town','court','gift','place']""")
r("""    for(const id of ['gift','guide','wheel','realm','colony','mapview','town','court']) if""","""    for(const id of ['gift','guide','wheel','realm','colony','mapview','town','court','place']) if""")
r("""  if(c==='KeyJ'){ toggleOverlay('court'); return; }""","""  if(c==='KeyJ'){ toggleOverlay('court'); return; }
  if(c==='KeyL'){ toggleOverlay('place'); return; }   // (edits143)""")
r("""for(const o of ['wheel','realm','colony','mapview']) $(o).hidden=true;""","""for(const o of ['wheel','realm','colony','mapview','place']) $(o).hidden=true;""")
r("""if(id==='court') setTimeout(renderCourt,0);""","""if(id==='court') setTimeout(renderCourt,0); if(id==='place') renderPlace();""")
r("""for(const id of ['realm','colony','mapview','wheel','town','court']) $(id)""","""for(const id of ['realm','colony','mapview','wheel','town','court','place']) $(id)""")
r("""const big=['guide','realm','colony','mapview','town','court','wheel','gift'].some""","""const big=['guide','realm','colony','mapview','town','court','wheel','gift','place'].some""")
r("""  <tr><td><kbd>Tab</kbd></td><td>Battle map:""","""  <tr><td><kbd>L</kbd></td><td>Your place in the world</td></tr>
  <tr><td><kbd>Tab</kbd></td><td>Battle map:""")
r("""/* the path, in the Realm panel */""","""/* your place in the world (edits143) */
#stchip{--p:0%;position:relative;background:linear-gradient(90deg,rgba(255,205,80,.34) var(--p),transparent 0),var(--glass);border:1.5px solid rgba(255,205,95,.5);border-radius:999px;color:#fff;font:800 13.5px var(--body);padding:4px 12px 4px 9px;display:flex;align-items:center;gap:6px;white-space:nowrap}#stchip[hidden]{display:none}#stchip svg{width:16px;height:16px;color:var(--gold)}
#stchip::after{content:attr(data-k);font:700 11px var(--body);opacity:.7;border:1px solid rgba(255,255,255,.35);border-radius:5px;padding:0 5px}#stchip.up{animation:stup 1.6s cubic-bezier(.2,1.6,.4,1)}@keyframes stup{0%{transform:scale(1)}18%{transform:scale(1.35);box-shadow:0 0 30px rgba(255,205,80,.9)}100%{transform:scale(1)}}
.pstair{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end}.pst{display:flex;flex-direction:column;align-items:center;gap:3px;color:#8d8474;min-width:0}.pst svg{width:26px;height:26px}.pst b{font:800 13px/1.1 var(--body)}
.psb{position:relative;width:100%;height:calc(22px + var(--h)*17px);border-radius:9px 9px 0 0;background:rgba(255,255,255,.07);overflow:hidden}.psb i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,#a8791f,#6d4a12)}.psb em{position:absolute;left:0;right:0;bottom:3px;text-align:center;font:800 11.5px var(--body);color:rgba(255,255,255,.72)}
.pst.was{color:#d9b661}.pst.on{color:var(--gold)}.pst.on svg{width:38px;height:38px;filter:drop-shadow(0 0 10px rgba(255,205,80,.6))}.pst.on b{font-size:15px;color:#fff}.pst.on .psb i{background:linear-gradient(180deg,#ffe07a,#f2ab27)}.pst.on .psb em{color:#2a1c04}
.pnow{display:flex;align-items:baseline;gap:8px;margin:16px 0 8px;flex-wrap:wrap}.pnow b{font:800 34px/1 var(--display);color:var(--gold)}.pnow span{color:var(--muted);font-weight:700}.pnow em{margin-left:auto;font:700 15px var(--body);color:#fff}
.pw{display:grid;grid-template-columns:76px minmax(0,1.15fr) minmax(60px,1fr) 34px minmax(0,1.2fr);gap:12px;align-items:center;padding:7px 0;border-top:1px solid rgba(255,226,170,.12);font-size:14.5px;font-weight:700}.pw b{font:800 16px var(--display);color:#fff}.pw span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pwn{color:#d9d2c4}.pwb{height:8px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden}.pwb i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#f2ab27,#ffe07a)}.pwv{text-align:right;color:var(--gold);font-variant-numeric:tabular-nums}.pwx{color:var(--muted);text-align:right}.pwx u{text-decoration:none;color:#8df07a;font-variant-numeric:tabular-nums}

/* the path, in the Realm panel */""")
