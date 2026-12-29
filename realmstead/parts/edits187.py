# edits187: one E, for what you look straight at, and a very soft light on it; most buttons gone from the screen
# The owner, 29 December: "I want you to make a way so that ... the things that players hover over or highlighted very slightly. Just that players can know what
# they're interacting with. Also, sometimes I think there's way too many options for buttons that show up on the screen I want you to figure out a way to make this
# game run with as minimal amount of buttons as possible there should be an E for interact button and you should have to look directly at the thing you want to
# interact with". All of it is in parts/aim.js; here the lines of getActions() say whose they are (AIM.th), and the keys, the mouse and the screen are turned over to it.

# 1. the look itself, before the list of what there is to do
r("function getActions(){\n  const acts=[]; if(!player.alive) return acts; let sawSt=null;",rd('aim.js')+"function getActions(){\n  const acts=aimList(); if(!player.alive) return acts; let sawSt=null;")

# 2. whose each line is
r("  if(travelActions(acts)) return acts;\n  pouchActions(acts); chestActions(acts); giveBackAction(acts);","  if(travelActions(acts)&&AIM.near) return acts;\n  pouchActions(acts); chestActions(acts); giveBackAction(acts); AIM.th='out';")
r("  const st=travelStations(player.x,player.z,2.6).find(s=>Math.abs(s.y-player.y)<2.4||Math.abs(groundAt(s.x,s.z)-player.y)<2.4); if(!st) return false;",
  "  const sl=travelStations(player.x,player.z,AIM.near?2.6:3.6).filter(s=>Math.abs(s.y-player.y)<2.4||Math.abs(groundAt(s.x,s.z)-player.y)<2.4), st=aimOne(sl)||sl[0]; if(!st) return false; AIM.th=st;")
r("  if(best) acts.push({key:'E',label:'Take',ok:true,run:()=>takePouch(best)}); }","  if(best){ AIM.th=best; acts.push({key:'E',label:'Take',ok:true,run:()=>takePouch(best)}); } }")
r("Math.abs(c.y-player.y)<2.4) acts.push({key:'E',label:'Open',ok:true,run:()=>openChest(c)}); }","Math.abs(c.y-player.y)<2.4){ AIM.th=c; acts.push({key:'E',label:'Open',ok:true,run:()=>openChest(c)}); } }")
r("const g=mobs.find(m=>m.kind==='soldier'&&!m.dead&&m.fac===HEAT.fac&&Math.hypot(m.x-player.x,m.z-player.z)<4.5); if(g) acts.push({key:'G',label:'Give it back",
  "const gl=mobs.filter(m=>m.kind==='soldier'&&!m.dead&&m.fac===HEAT.fac&&Math.hypot(m.x-player.x,m.z-player.z)<4.5), g=aimOne(gl)||gl[0]; if(g) AIM.th=g; if(g) acts.push({key:'G',label:'Give it back")
r("if(L) acts.push({key:'E',label:'✨ Pick up '+L.item","if(L) AIM.th=L.spot; if(L) acts.push({key:'E',label:'✨ Pick up '+L.item")
r("  { const y=mobs.find(m=>m.yielded&&!m.dead&&Math.hypot(m.x-player.x,m.z-player.z)<3.4); if(y) acts.push(","  { const yl=mobs.filter(m=>m.yielded&&!m.dead&&Math.hypot(m.x-player.x,m.z-player.z)<3.4), y=aimOne(yl)||yl[0]; if(y) AIM.th=y; if(y) acts.push(")
r("  const stn=stationsNear(player.x,player.z,2.3).filter(s=>s.kind!=='seat'&&s.kind!=='sign'&&Math.abs(s.y-player.y)<2.2).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0];",
  "  const near23=(L,k)=>L.filter(s=>Math.hypot(s.x-player.x,s.z-player.z)<k).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0], sts=stationsNear(player.x,player.z,AIM.near?2.3:3.6).filter(s=>s.kind!=='seat'&&s.kind!=='sign'&&Math.abs(s.y-player.y)<2.2), stn=aimOne(sts,2.9)||near23(sts,2.3); AIM.th=stn||'self';")
r("  if(nest) acts.push(","  if(nest) AIM.th=nest; if(nest) acts.push(")
r("  if(roost&&(colony.eggs||[]).length) acts.push(","  if(roost) AIM.th=roost; if(roost&&(colony.eggs||[]).length) acts.push(")
r("  if(myD){\n    acts.push({key:'G',label:'Feed '","  if(myD){ AIM.th=myD;\n    acts.push({key:'G',label:'Feed '")
r("  const hz=mobs.find(m=>m.kind==='horse'&&!m.dead&&!m.ridden&&(!m.tamed||m.owner===MY_ID)&&Math.hypot(m.x-player.x,m.z-player.z)<3.2);\n  if(hz) acts.push(",
  "  const hl=mobs.filter(m=>m.kind==='horse'&&!m.dead&&!m.ridden&&(!m.tamed||m.owner===MY_ID)&&Math.hypot(m.x-player.x,m.z-player.z)<3.2), hz=aimOne(hl)||hl[0];\n  if(hz) AIM.th=hz; if(hz) acts.push(")
r("  const t=nearestTower();\n  if(t){\n","  const t=nearestTower();\n  if(t){ AIM.th=t;\n")
r("  if(bk&&playerRules()){\n","  if(bk&&playerRules()){ AIM.th=bk;\n")
r("    if(wr){ for(let i=acts.length-1;i>=0;i--) if(acts[i].key==='E') acts.splice(i,1); acts.push(","    if(wr){ AIM.th=wr; if(AIM.near) for(let i=acts.length-1;i>=0;i--) if(acts[i].key==='E') acts.splice(i,1); acts.push(")
r("  if(store) acts.push({key:'E',label:'Stock the fuel store","  if(store) AIM.th=store; if(store) acts.push({key:'E',label:'Stock the fuel store")
r("    const s=mobs.find(m=>m.kind==='soldier'&&!m.dead&&m.fac===player.fac&&!m.swayed&&Math.hypot(m.x-player.x,m.z-player.z)<3);\n    if(s) acts.push(",
  "    const wl=mobs.filter(m=>m.kind==='soldier'&&!m.dead&&m.fac===player.fac&&!m.swayed&&Math.hypot(m.x-player.x,m.z-player.z)<3), s=aimOne(wl)||wl[0];\n    if(s) AIM.th=s; if(s) acts.push(")
r("TIERS[t.tier].reach+2); if(lt&&!acts.some(a=>a.key==='E')){","TIERS[t.tier].reach+2); if(lt) AIM.th=lt; if(lt&&!acts.some(a=>a.key==='E')){")
r("  if(o&&!player.fac&&!net.active&&!isFounded(facById[o])&&!hostileToPlayer(o)) acts.push({key:'P',label:(facById[o].away?","  if(o&&!player.fac&&!net.active&&!isFounded(facById[o])&&!hostileToPlayer(o)) acts.push({key:'P',first:1,of:aimLord(o),label:(facById[o].away?")
r("  else if(player.fac&&!playerRules()&&!net.active&&facById[player.fac]) acts.push({key:'P',label:(LEAVE_ARM","  else if(player.fac&&!playerRules()&&!net.active&&facById[player.fac]) acts.push({key:'P',of:aimLord(player.fac),label:(LEAVE_ARM")
r("  if(sawSt) sawActs(acts,sawSt); else if(stn&&stn.kind==='well') wellActs(acts);","  AIM.th=stn||'self'; if(sawSt) sawActs(acts,sawSt); else if(stn&&stn.kind==='well') wellActs(acts);")
r("  if(!acts.some(a=>a.key==='E')){ const w=structs.find(s=>WORK_IDS.has(s.type)&&s.fac!==player.fac&&Math.hypot(s.x-player.x,s.z-player.z)<6); if(w) acts.push(shiftAt(w)); }",
  "  AIM.th='work'; if(!acts.some(a=>a.key==='E')){ const w=structs.find(s=>WORK_IDS.has(s.type)&&s.fac!==player.fac&&Math.hypot(s.x-player.x,s.z-player.z)<6); if(w) AIM.th=w; if(w) acts.push(shiftAt(w)); }")
r("  if(!acts.some(a=>a.key==='E')&&fishSpot()) acts.push(","  AIM.th='water'; if(!acts.some(a=>a.key==='E')&&fishSpot()) acts.push(")
r("  { const gt=giantNear(); if(gt&&","  { const gt=giantNear(); if(gt) AIM.th=gt; if(gt&&")
r("  { const seat=player.sit?null:stationsNear(player.x,player.z,1.7).filter(s=>s.kind==='seat'&&Math.abs(s.y-player.y)<2.2&&!seatTaken(s.x,s.z,s.fy===undefined?s.y:s.fy,player)).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0];",
  "  { const seats=player.sit?[]:stationsNear(player.x,player.z,AIM.near?1.7:2.6).filter(s=>s.kind==='seat'&&Math.abs(s.y-player.y)<2.2&&!seatTaken(s.x,s.z,s.fy===undefined?s.y:s.fy,player)), seat=player.sit?null:aimOne(seats,2.9)||near23(seats,1.7); AIM.th=seat||'self';")
r("  cartActions(acts); duelActions(acts); herdActions(acts);   // (edits135)\n","  cartActions(acts); duelActions(acts); herdActions(acts); AIM.th='army';   // (edits135)\n")
r("  bedActs(acts);   // (edits178)\n  return acts;","  AIM.th='bed'; bedActs(acts);   // (edits178)\n  return acts;")
r("  const C=cartState(); if(!C||acts.some(a=>a.key==='X')) return;\n","  const C=cartState(); AIM.th=C; if(!C||acts.some(a=>a.key==='X')) return;\n")
r("  if(!net.active||acts.some(a=>a.key==='X')) return;\n","  AIM.th='duel'; if(!net.active||acts.some(a=>a.key==='X')) return;\n")
r("  for(const a of net.avatars){ if(!a.alive||Math.hypot(a.x-player.x,a.z-player.z)>4) continue; acts.push({key:'X',label:'⚔ Challenge '","  const al=net.avatars.filter(a=>a.alive&&Math.hypot(a.x-player.x,a.z-player.z)<=4), a1=aimOne(al)||al[0]; for(const a of a1?[a1]:[]){ AIM.th=a; acts.push({key:'X',label:'⚔ Challenge '")
r("  let am=null, ad=1e9;\n","  let am=null, ad=1e9; const hl=[];\n")
r("if(m.led&&c<0.5) continue; const e=(1-c)*12+d*0.35; if(e<ad){ ad=e; am=m; } }\n","hl.push(m); if(m.led&&c<0.5) continue; const e=(1-c)*12+d*0.35; if(e<ad){ ad=e; am=m; } }\n  am=aimOne(hl)||am; AIM.th=am||'self';\n")
r("  if(ps){ const k=key(); if(k){ const c=pastureUpCost(ps);","  if(ps){ AIM.th=aimPen(ps); const k=key(); if(k){ const c=pastureUpCost(ps);")
r("function doorActs(acts){ const d=doorAt(); if(!d) return;","function doorActs(acts){ const d=(AIM.near?0:aimOne(DOORS.by.filter(d=>Math.abs(player.y-d.wy-0.13)<=1.2&&Math.hypot(d.wx-player.x,d.wz-player.z)<3.4),2.8))||doorAt(); if(!d) return; AIM.th=d;")
r("const lawNo=s=>({key:'',label:'Shut to you',ok:false,of:{","const lawNo=s=>({key:'',label:'Shut to you',ok:false,of:!AIM.near?s:{")
# a bench or an anvil is worked at from as far as it is looked at
r("return !!player&&stationsNear(player.x,player.z,2.4).some(","return !!player&&stationsNear(player.x,player.z,AIM.near?2.4:3.6).some(")

# 3. the keys and the mouse
r("  if(c==='Tab'){ e.preventDefault(); if(!e.repeat) bmToggle(); return; }\n  if(anyOverlay()) return;\n",
  "  if(c==='Tab'){ e.preventDefault(); if(!e.repeat) menuTab(); return; }\n  if(anyOverlay()) return;\n  if(AIM.open&&aimPress(c)){ e.preventDefault(); return; }\n")
r("  if(['KeyE','KeyU','KeyG','KeyX','KeyP','KeyY'].includes(c)&&!e.repeat){\n",
  "  if(!AIM.near){ if(c==='KeyE'){ if(!e.repeat) aimDown(); } else if(['KeyU','KeyG','KeyX','KeyP','KeyY'].includes(c)&&!e.repeat&&!aimKey(c.slice(3))){ if(c==='KeyP') pledge(); else if(c==='KeyX') dash(); } }\n  else if(['KeyE','KeyU','KeyG','KeyX','KeyP','KeyY'].includes(c)&&!e.repeat){\n")
r("window.addEventListener('keyup',e=>{ keys[e.code]=false; if(e.code==='KeyV') owClose(true); });","window.addEventListener('keyup',e=>{ keys[e.code]=false; if(e.code==='KeyV') owClose(true); if(e.code==='KeyE') aimUp(); });")
r("window.addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; mouseDown=false; });","window.addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; mouseDown=false; aimShut(); });")
r("  if(OW.open){ owMove(e.movementX,e.movementY); return; }\n","  if(OW.open){ owMove(e.movementX,e.movementY); return; }\n  if(AIM.open){ aimMouse(e.movementY); return; }\n")
r("cvs.addEventListener('wheel',e=>{ e.preventDefault(); const s=Math.sign(e.deltaY);\n","cvs.addEventListener('wheel',e=>{ e.preventDefault(); const s=Math.sign(e.deltaY); if(AIM.open){ aimMove(s); return; }\n")
r("  if(!running||anyOverlay()) return;\n  if(BM.open){ bmClick(e); return; }\n","  if(!running||anyOverlay()) return;\n  if(BM.open){ bmClick(e); return; }\n  if(AIM.open){ if(e.button===0) aimDown(); else aimShut(); return; }\n")
r("if(OW.open){ owClose(false); return; }\n    for(const id of ['gift',","if(OW.open){ owClose(false); return; } if(AIM.open){ aimShut(); return; }\n    for(const id of ['menu','gift',")

# (looking down at your own feet: a chest, a pouch, an egg before you)
r("cam.pitch=clamp(cam.pitch+e.movementY*0.0024,FPON?-0.6:-0.25,1.25); }","cam.pitch=clamp(cam.pitch+e.movementY*0.0024,FPON?-0.6:-0.25,FPON?1.58:1.25); }")
r("lp=clamp(cam.pitch-0.35,-0.95,0.9)+lean*0.5*smooth(0.8,1.25,cam.pitch)","lp=Math.min(1.45,clamp(cam.pitch-0.35,-0.95,1.22)+lean*0.5*smooth(0.8,1.25,cam.pitch))")
# (the soft shade under your own feet is fainter out of your own eyes: there is no body over it to cast it)
r("put(player.x,player.y,player.z,1.55,player.indoors?0:shade(player));","put(player.x,player.y,player.z,FPK>0.6?1.1:1.55,FPK>0.6?1:player.indoors?0:shade(player));")
# 4. the screen: one line under the dot, one menu for all the rest, the tool in your hand
r("function anyOverlay(){ return ['title',","function anyOverlay(){ return ['menu','title',")
r("function toggleOverlay(id){ if(!$(id).hidden){ hideOverlay(id); requestLock(); return; } for(const o of ['wheel',","function toggleOverlay(id){ if(!$(id).hidden){ hideOverlay(id); requestLock(); return; } for(const o of ['menu','wheel',")
r("  for(const o of ['realm','colony','mapview','place','shop','town','court']) $(o).hidden=true;\n","  for(const o of ['menu','realm','colony','mapview','place','shop','town','court']) $(o).hidden=true;\n")
r("for(const id of ['realm','colony','mapview','wheel','town','court','place','shop']) $(id).addEventListener('mousedown',","for(const id of ['menu','realm','colony','mapview','wheel','town','court','place','shop']) $(id).addEventListener('mousedown',")
r("  if(c==='KeyN'&&!anyOverlay()){ openGift(); return; }","  if(c==='KeyN'&&(!$('menu').hidden||!anyOverlay())){ $('menu').hidden=true; openGift(); return; }")
r("  { const big=['guide',","  { const big=['menu','guide',")
r("  const tg=$('target');\n","  const tg=$('target'); AIM.hitO=null;\n")
r("    const t=player.alive?pickTarget():null;\n    if(t){\n","    const t=player.alive?pickTarget():null; if(t){ AIM.hitO=t.obj; AIM.hitK=t.kind; }\n    if(t){\n")
r("    $('cross').classList.toggle('on',!!t);\n","    $('cross').classList.toggle('on',!!t||!!AIM.on&&typeof AIM.on!=='string');\n")
r("""  if(floats.length) tg.innerHTML+='<div style="color:#f1d48a;margin-top:6px">'+esc(floats[floats.length-1].t)+'</div>';\n""","""  { const F=$('flt'), t=floats.length?floats[floats.length-1].t:''; if(F.textContent!==t) F.textContent=t; }\n""")
r("  const acts=getActions().filter(a=>!a.more); const lines=","  const acts=AIM.near?getActions().filter(a=>!a.more):[]; const lines=")
r("updateHUD(dt); pathFrame(dt); } rtMark('hud');","updateHUD(dt); aimTick(dt); pathFrame(dt); } rtMark('hud');")
cut("$('menubar').innerHTML=MENUS.map(","$('giftbtn').addEventListener(",r"""$('menubar').innerHTML='<button title="Menu" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" fill="currentColor"/></svg><span>Tab</span></button>';
$('menubar').querySelector('button').addEventListener('mousedown',e=>{ e.stopPropagation(); e.preventDefault(); if(running&&!anyOverlay()) menuTab(); });
""")
r('''  <div id="target"></div>\n''','''  <div id="flt"></div>\n  <div id="target"></div>\n  <div id="aim" hidden></div>\n''')
r('''<section id="shop" class="overlay" hidden>''','''<section id="menu" class="overlay" hidden><div id="menu-body"></div></section>\n<section id="shop" class="overlay" hidden>''')
r("/* your place in the world (edits143) */","""/* one E for what you look at, one menu for the rest (edits187) */
#aim{position:absolute;left:50%;top:calc(50% + 50px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:5px;font:800 18px/1.15 var(--body);color:#fff;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 12px rgba(0,0,0,.6)}#aim[hidden]{display:none}
#aim .a{position:relative;display:flex;align-items:center;gap:9px}#aim .a b{font-weight:800}#aim kbd{min-width:15px;text-align:center;font:800 15px/1 var(--body);color:#1a1203;background:linear-gradient(180deg,#ffe07a,#f2ab27);border:0;border-radius:7px;padding:5px 7px;box-shadow:0 2px 0 #7a4f0c,0 4px 12px rgba(0,0,0,.45);text-shadow:none}
#aim .dim b,#aim .dim kbd{opacity:.5}#aim .bad b{color:#ff9a7c}#aim .x{display:flex;align-items:center;gap:6px;font-size:15px;font-weight:700}#aim .x .ri,#aim .cc .ri{width:20px;height:20px}#aim .cc{text-shadow:none}
#aim u{text-decoration:none;display:flex;gap:3px;opacity:.75}#aim u i{width:4px;height:4px;border-radius:50%;background:#fff;box-shadow:0 0 3px rgba(0,0,0,.9)}
#aim.list{gap:4px;top:calc(50% + 26px)}#aim.list .a{min-width:190px;box-sizing:border-box;justify-content:flex-start;padding:7px 16px;border-radius:12px;background:var(--glass);border:1.5px solid rgba(255,205,95,.16);text-shadow:none;font-size:16px}#aim.list .a.on{border-color:var(--gold);background:rgba(60,44,12,.94)}#aim.list .cc,#aim.list .x{margin-left:4px}
#aim.no{animation:aimno .3s}@keyframes aimno{20%,60%{transform:translateX(calc(-50% - 6px))}40%,80%{transform:translateX(calc(-50% + 6px))}}
#flt{position:absolute;left:50%;bottom:calc(50% + 26px);transform:translateX(-50%);font:800 16px var(--body);color:#f1d48a;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.95)}
#hotbar .slot{transition:width .22s,opacity .22s,margin .22s}#hotbar.less .slot:not(.sel){width:0;min-width:0;opacity:0;margin-left:-6px;border-width:0;overflow:hidden;pointer-events:none}
#menubar button{opacity:.82}#menubar button:hover{opacity:1}#stchip::after{display:none!important}#moodchip kbd{display:none}
#menu-body{display:grid;grid-template-columns:repeat(var(--n,4),132px);gap:12px;justify-content:center}#menu-body button{position:relative;height:124px;border-radius:20px;border:2px solid rgba(255,205,95,.28);background:linear-gradient(180deg,#1b1711,#0c0a08);color:#fff;font:800 16px var(--body);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:0;box-shadow:0 12px 30px rgba(0,0,0,.5);animation:rise .18s cubic-bezier(.2,1.2,.4,1)}#menu-body button:hover,#menu-body button:focus-visible{border-color:var(--gold);background:linear-gradient(180deg,#3a2b0d,#1c1507);outline:none}#menu-body svg{width:44px;height:44px;color:var(--gold)}#menu-body kbd{position:absolute;right:9px;top:8px;font:800 11.5px var(--body);color:var(--muted)}#menu-body .hot{border-color:var(--gold)}
@media (max-width:640px){#menu-body{grid-template-columns:repeat(3,minmax(0,104px))}#menu-body button{height:98px}}
/* your place in the world (edits143) */""")

# 5. the guidebook's page of keys, as few as they are now
cut("  <tr><td><kbd>B</kbd> / <kbd>C</kbd></td><td>Build wheel / craft</td></tr>\n","  <tr><td><kbd>V</kbd> (hold)</td>","""  <tr><td><kbd>E</kbd></td><td>Use what you look straight at. Three dots: hold it for more, move the mouse, let go</td></tr>
  <tr><td><kbd>Tab</kbd></td><td>Everything else: build, craft, your realm, the kingdoms, the map, the court, your place, this book. The letter on each opens it too</td></tr>
  <tr><td><kbd>O</kbd></td><td>Open or close the door before you, wherever you look</td></tr>
""")
cut("  <tr><td><kbd>J</kbd></td><td>The court:","  <tr><td><kbd>1</kbd> to <kbd>9</kbd>, or the arrows","")
cut("  <tr><td><kbd>Tab</kbd></td><td>Battle map:","  <tr><td><kbd>F</kbd></td><td>Eat</td></tr>\n","  <tr><td><kbd>Tab</kbd> twice</td><td>Battle map, once you have troops: time slows; click a squad, right-click ground to move or enemies to attack</td></tr>\n")
cut("  <tr><td><kbd>R</kbd> / <kbd>K</kbd> / <kbd>M</kbd></td>","  <tr><td><kbd>I</kbd></td>","")

# 6. the light on it, in the last pass over the picture: a dot is lit where it lies inside the thing's box
r("const postFinal=qmat({ao:{value:null},","const postFinal=qmat({hiK:{value:0},hiO:{value:new THREE.Vector2(0.001,0.001)},hiS:{value:[new THREE.Vector4(-1,-1,-1,0),new THREE.Vector4(-1,-1,-1,0)]},hiM:{value:[new THREE.Matrix4(),new THREE.Matrix4()]},ao:{value:null},")
r("LZ+`uniform sampler2D tColor,tBloom,tAir,tAirW,tDn0,tDn1,ao; uniform float dof,","LZ+`uniform float hiK; uniform vec2 hiO; uniform vec4 hiS[2]; uniform mat4 hiM[2]; uniform sampler2D tColor,tBloom,tAir,tAirW,tDn0,tDn1,ao; uniform float dof,")
r(" c=mix(c,texture2D(tBloom,vUv).rgb,bloom);\n",""" c=mix(c,texture2D(tBloom,vUv).rgb,bloom);
 if(hiK>0.0){ float hm=hiAt(vUv); if(hm>0.0){ float n=min(min(hiAt(vUv+vec2(hiO.x,0.0)),hiAt(vUv-vec2(hiO.x,0.0))),min(hiAt(vUv+vec2(0.0,hiO.y)),hiAt(vUv-vec2(0.0,hiO.y))));
  c+=((c*0.36+vec3(0.0022,0.0018,0.0011))*hm+vec3(0.21,0.164,0.081)*hm*(1.0-n))*hiK; } }
""")
r("vec3 aces(vec3 c){ c=vec3(dot(c,vec3(0.59719,","""// (edits187) how much of the thing you look at a dot of the picture is: 1 within its box, 0 past it, soft at its foot (w; under 0: at its head as well)
float hiAt(vec2 uv){ vec3 v=vec3((uv*2.0-1.0)/P.xy,-1.0)*lz(uv); float m=0.0; for(int i=0;i<2;i++){ vec4 S=hiS[i]; if(S.x<0.0) continue; vec3 q=(hiM[i]*vec4(v,1.0)).xyz, e=S.xyz-abs(q); float w=abs(S.w);
 m=max(m,smoothstep(0.0,1.0,min(min(e.x,e.z)*20.0,min((q.y+S.y)/w,S.w<0.0?e.y/w:e.y*20.0)))); } return m; }
vec3 aces(vec3 c){ c=vec3(dot(c,vec3(0.59719,""")
r("  U.ao.value=POST.ao.texture; U.aoK.value=ao?LOOK.ao:0; U.shp.value=taa?0:0.2;","  U.ao.value=POST.ao.texture; U.aoK.value=ao?LOOK.ao:0; U.shp.value=taa?0:0.2; aimGlow(U);")
