# edits242: your bag (parts/bag.js): a page with one card for each thing you carry and how many of it; I opens it. The goals are put away with Y now.
X=rd('bag.js'); r("// ================= title & boot =================\n",X+"\n// ================= title & boot =================\n")
r('<section id="place" class="overlay" hidden>','<section id="bag" class="overlay" hidden><div class="sheet" style="max-width:1240px"><div class="sheet-head"><h2 id="bag-title">Your bag</h2><button class="btn" data-close="bag">Close <kbd>I</kbd></button></div><div id="bag-body"></div></div></section>\n<section id="place" class="overlay" hidden>')
# a page like the others: it counts as open, one shuts it in the same ways, its cards take the same keys
r("function anyOverlay(){ return ['keep','menu',","function anyOverlay(){ return ['bag','keep','menu',")
r("    for(const id of ['menu','site','gift','guide','wheel',","    for(const id of ['bag','menu','site','gift','guide','wheel',")
r("for(const o of ['menu','site','wheel','realm',","for(const o of ['bag','menu','site','wheel','realm',")
r("for(const id of ['menu','realm','colony','mapview','wheel','town',","for(const id of ['bag','menu','realm','colony','mapview','wheel','town',")
r("  if(anyOverlay()){ for(const id of ['keep','site','guide',","  if(anyOverlay()){ for(const id of ['bag','keep','site','guide',")
r("  { const big=['menu','site','guide',","  { const big=['bag','menu','site','guide',")
r("const tcPan=()=>['keep','site','town',","const tcPan=()=>['bag','keep','site','town',")
r("for(const id of ['site','town','shop','wheel','stable','keep']) tcBox(id)","for(const id of ['site','town','shop','wheel','stable','keep','bag']) tcBox(id)")
r("function showOverlay(id){ $(id).hidden=false; if(id==='keep') renderKeep();","function showOverlay(id){ $(id).hidden=false; if(id==='bag'){ TCV.on=null; renderBag(); } if(id==='keep') renderKeep();")
# its key, its card under Tab; the goals on Y, where nothing else asks for it
r("  if(c==='KeyI'&&!anyOverlay()){ goalsSet(!GOALS.off); return; }   // (edits174)","  if(c==='KeyI'){ if(!e.repeat) toggleOverlay('bag'); return; }   // (edits242)")
r("if(c==='KeyP') pledge(); else if(c==='KeyX') dash(); } }","if(c==='KeyP') pledge(); else if(c==='KeyX') dash(); else if(c==='KeyY') goalsSet(!GOALS.off); } }")
r("    else if(k==='P') pledge();\n    else if(k==='X') dash();","    else if(k==='P') pledge();\n    else if(k==='X') dash();\n    else if(k==='Y') goalsSet(!GOALS.off);")
r("aria-label=\"Put the goals away\"><kbd>I</kbd>","aria-label=\"Put the goals away\"><kbd>Y</kbd>")
r("floatText('Goals put away · I')","floatText('Goals put away · Y')")
r("const MENU2=()=>[...MENUS,","const MENU2=()=>[['I','Bag',BAG.pic,()=>toggleOverlay('bag')],...MENUS,")
r("  <tr><td><kbd>I</kbd></td><td>Put the goals at the top away, or bring them back</td></tr>","  <tr><td><kbd>I</kbd></td><td>Your bag: all you carry</td></tr>\n  <tr><td><kbd>Y</kbd></td><td>Put the goals at the top away, or bring them back</td></tr>")
# the goods on the screen: only what you have, and the bag's letter; both follow what changes
r("$('res').innerHTML=RES.concat('fish').filter(r=>r==='wood'||r==='stone'||r==='coins'||(inv[r]||0)>0).map(","$('res').innerHTML=RES.concat('fish').filter(r=>(inv[r]||0)>=1).map(")
r("+resIc(r)+(inv[r]||0)+'</span>').join('');\n  renderWheel();","+resIc(r)+Math.floor(inv[r]||0)+'</span>').join('')+'<span class=\"bagk\">'+IC(BAG.pic)+'<kbd>I</kbd></span>';\n  if(!$('bag').hidden) renderBag(); renderWheel();")
r("/* your rank, at the guild */","""/* the bag */
#bag .sheet{max-height:calc(100vh - 48px);display:flex;flex-direction:column}#bag .sheet-head{flex-wrap:nowrap;align-items:center}#bag-title{flex:1;display:flex;align-items:center;gap:14px;font:800 32px/1 var(--display);min-width:0}#bag-title span{display:flex;align-items:center;gap:14px}#bag-title span svg{width:44px;height:44px;flex:none}#bag-title em{margin-left:auto;margin-right:6px;display:flex;align-items:center;gap:8px;font:800 26px/1 var(--body);color:#ffb13d;font-variant-numeric:tabular-nums}#bag-title em svg{width:28px;height:28px}
#bag-body{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:9px;grid-auto-rows:max-content;align-content:start;overflow:auto;min-height:0;padding:4px 6px 6px 4px;scrollbar-width:thin}#bag-body .tc{min-height:0;padding:8px 6px 8px;gap:2px;border-radius:14px}#bag-body .tc .pic{width:44px;height:44px}#bag-body .tc .pic svg,#bag-body .tc .pic .ri{width:44px;height:44px}#bag-body .tc .n{font-size:16px;max-width:100%;overflow-wrap:anywhere}#bag-body .tc .v{font-size:23px;color:#fff}#bag-body .tc .s{font-size:13.5px}#bag-body .tc .go{min-height:30px;font-size:16px;border-radius:9px}#bag-body .tc .cost{display:none}#bag-body .tc.can .go:not(:disabled){box-shadow:0 3px 0 #8f5d0c}#bag-body .tc[data-n]::before{left:6px;top:6px;min-width:20px;height:20px;font-size:12.5px}#bag-body.none{display:grid;place-items:center;min-height:180px;font:800 24px var(--display);color:var(--muted)}
#res .bagk{margin-left:auto;opacity:.9}#res .bagk svg{width:21px;height:21px}#res .bagk kbd{font-size:11px;padding:1px 6px;margin:0}
/* your rank, at the guild */""")
