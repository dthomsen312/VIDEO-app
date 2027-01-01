# edits250: one draws a house of one's own over the land (docs/blueprint.md, part C). parts/plan.js the plan and its rules, parts/planhand.js the mouse and the keys on it,
# parts/planview.js the eye over the table, what stands on it, the bars. (The owner, 31 December: "construct buildings using a blueprint and work piece by piece")
# (the house maker asks for prices and beds as the page is read: the shelves stand before it)
if 'const PLMK=' in s and 'const PLT=' not in s: _l=rd('planmake.js').split('\n')[0]+'\n'; r(_l,rd('planuse.js')+"\n"+_l)
P=('' if 'const PLN=' in s else rd('plan.js')+"\n")+rd('planhand.js')+"\n"+('' if 'const PLT=' in s else rd('planuse.js')+"\n")+(rd('planroom.js')+"\n" if 'const PLMK=' in s and 'const PROP=' in s else '')+rd('planview.js'); r("// ================= title & boot =================\n",P+"\n// ================= title & boot =================\n")
# ---- the page's part: seven tools below, their kinds over them, what it costs and Build to the right, storeys to the left ----
r('''<div id="hud" hidden>''','''<div id="blp" hidden><div id="blp-rooms"></div><div id="blp-mid"><div id="blp-name" hidden></div><div id="blp-shelf"></div><div id="blp-kinds"></div><div id="blp-tools"></div></div><div id="blp-left"><button id="blp-up"><svg viewBox="0 0 24 24"><path d="M5 15l7-7 7 7"/></svg></button><b id="blp-at">1</b><button id="blp-dn"><svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg></button><button id="blp-cut"></button><button id="blp-in"><svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="3"/><path d="M12 9v7M8 12h8M9 21l3-5 3 5"/></svg></button><button id="blp-undo"><svg viewBox="0 0 24 24"><path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3"/></svg></button><button id="blp-redo"><svg viewBox="0 0 24 24"><path d="M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 12h3"/></svg></button></div><div id="blp-right"><div id="blp-sum"></div><button id="blp-go" hidden>Build</button></div><button id="blp-x"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div id="blp-say" hidden></div></div>
<div id="hud" hidden>''')
r('''#bmap{position:fixed;''','''#blp{position:fixed;inset:0;z-index:20;pointer-events:none;font:800 15px var(--body);color:#fff}#blp button{pointer-events:auto;cursor:pointer;box-sizing:border-box;position:relative;display:flex;align-items:center;justify-content:center;padding:0;border-radius:14px;border:2px solid rgba(255,226,170,.2);background:linear-gradient(180deg,#211c15,#14110c);color:#f4ead6;outline:none}
#blp button:hover{border-color:rgba(255,210,110,.6)}#blp button.on{border-color:#ffd24d;color:#ffd24d;background:linear-gradient(180deg,#3a2f19,#1f190f);box-shadow:0 0 0 1px #ffd24d}#blp button.off{opacity:.4}#blp button svg{width:30px;height:30px}#blp-left svg,#blp-x svg{width:24px!important;height:24px!important;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
#blp-mid{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:10px}#blp-tools,#blp-kinds{display:flex;gap:8px;pointer-events:auto}#blp-tools button{width:62px;height:62px}#blp-tools i{position:absolute;right:6px;bottom:3px;font:800 12px var(--body);color:#b8b0a0}#blp-kinds button{width:50px;height:50px;border-radius:12px}#blp-kinds button svg{width:28px;height:28px}#blp-kinds:empty,#blp-shelf:empty{display:none}#blp-shelf{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;pointer-events:auto;max-width:min(1180px,calc(100vw - 440px))}#blp-shelf button{width:66px;height:66px;background:linear-gradient(180deg,#4a4234,#2b251b)}#blp-shelf .pic{width:58px;height:58px;background:url(art/things.webp) 0 0/1600% auto no-repeat}
#blp-name{display:flex;align-items:center;gap:10px;background:rgba(12,10,8,.84);border-radius:11px;padding:5px 14px;font-size:17px}#blp-name b{font:800 18px var(--display);color:#ffe2a6}#blp-rooms{position:absolute;inset:0}#blp-rooms i{position:absolute;left:0;top:0;font:800 15px var(--display);color:#fff;text-shadow:0 1px 3px #000,0 0 6px #000;white-space:nowrap}
#blp-left{position:absolute;left:16px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;gap:7px}#blp-left button{width:48px;height:44px}#blp-left b{font:800 24px var(--display);color:#ffd24d;line-height:1}#blp-dn{margin-bottom:10px}
#blp-right{position:absolute;right:16px;bottom:16px;display:flex;flex-direction:column;align-items:flex-end;gap:10px}#blp-sum{display:flex;flex-direction:column;align-items:flex-end;gap:6px}#blp-sum div{display:flex;align-items:center;gap:6px}#blp-sum div>svg{width:22px;height:22px;color:#cbb98f}#blp-sum .cc{background:rgba(12,10,8,.82);border-radius:10px;padding:4px 10px;font-size:17px}#blp #blp-go{height:58px;min-width:150px;padding:0 26px;font:800 22px var(--display);color:#1a1203;background:linear-gradient(180deg,#ffe07a,#f2ab27);border:0}
#blp-x{position:absolute!important;right:16px;top:16px;width:46px;height:46px}#blp-say{position:absolute;left:0;top:0;background:rgba(12,10,8,.86);border-radius:9px;padding:4px 10px;font-size:16px;white-space:nowrap}#blp-say.no{color:#ff8c6e}#blp [hidden]{display:none!important}#blp[hidden]{display:none}
#bmap{position:fixed;''')
# ---- it is a page like the others: keys, mouse and the aim stop for it ----
r("{ const big=['bag','menu',","{ const big=['blp','bag','menu',")
r("function anyOverlay(){ return ['bag','keep',","function anyOverlay(){ return ['blp','bag','keep',")
r("cvs.addEventListener('mousedown',e=>{\n","cvs.addEventListener('mousedown',e=>{ if(BLP.on){ blpDown(e); return; }\n")
r("window.addEventListener('mouseup',e=>{ if(e.button===0){ mouseDown=false;","window.addEventListener('mouseup',e=>{ if(BLP.on){ blpUp(e); return; } if(e.button===0){ mouseDown=false;")
r("window.addEventListener('mousemove',e=>{\n","window.addEventListener('mousemove',e=>{ if(BLP.on){ blpMove(e); return; }\n")
r("cvs.addEventListener('wheel',e=>{ e.preventDefault(); ","cvs.addEventListener('wheel',e=>{ e.preventDefault(); if(BLP.on){ blpWheel(e); return; } ")
_k="  const c=e.code; if(hstKeyed(c,e)) return;   // (edits243)\n" if 'hstKeyed(c,e)) return;' in s else "  const c=e.code;\n"
r(_k+"  if(c==='Escape'){ if(botOn)","  const c=e.code; if(BLP.on){ if(!(e.metaKey||e.ctrlKey)||c==='KeyZ'){ e.preventDefault(); blpKey(c,e); } return; }\n"+_k.replace('  const c=e.code;',' ',1)+"  if(c==='Escape'){ if(botOn)")
r("window.addEventListener('keyup',e=>{ keys[e.code]=false; ","window.addEventListener('keyup',e=>{ keys[e.code]=false; if(BLP.on){ BLP.k[e.code]=false; BLP.ak=''; return; } ")
r("window.addEventListener('blur',()=>{ ","window.addEventListener('blur',()=>{ BLP.k={}; ")
r("if(running&&!lookPlay()) document.exitPointerLock(); }","if(BLP.in) BLP.lk=true; else if(running&&!lookPlay()) document.exitPointerLock(); }")
r("locked=document.pointerLockElement===cvs; if(!locked){ ","locked=document.pointerLockElement===cvs; if(!locked){ if(BLP.in&&BLP.lk) blpIn(); BLP.lk=false; ")
r("function updateFade(dt){ const G=WGLS, on=running&&player&&!BM.open&&","function updateFade(dt){ const G=WGLS, on=running&&player&&!BM.open&&!BLP.on&&")
# ---- the eye ----
r("&&!BM.open&&running;   // (edits121: by choice too","&&!BM.open&&!BLP.on&&running;   // (edits121: by choice too")
r("camera.lookAt(BM.cx,gy,BM.cz); DOF.f=BM.h*1.085; }\n","camera.lookAt(BM.cx,gy,BM.cz); DOF.f=BM.h*1.085; }\n  if(BLP.on) blpFrame(dt);\n")
# ---- its card ----
r("if(wheelTab==='town') swrCards(out);","if(wheelTab==='town'){ swrCards(out); blpCard(out); }")
r("    if(b.dataset.wall){ swrPress(+b.dataset.wall); renderWheel(); return; }","    if(b.dataset.blp!==undefined){ hideOverlay('wheel'); blpOpen(); return; } if(b.dataset.wall){ swrPress(+b.dataset.wall); renderWheel(); return; }")
r("// ================= title & boot =================\n","$('blp').addEventListener('click',blpClick); $('blp-shelf').addEventListener('mouseover',e=>{ const b=e.target.closest('button'); if(b) blpName(b.dataset.k); }); $('blp-shelf').addEventListener('mouseleave',()=>blpName()); window.addEventListener('resize',()=>{ if(BLP.on) blpRect(); });\n// ================= title & boot =================\n")
# ---- what one puts into it stands in the real house: with the house maker (edits249) and the real objects (edits235) ----
if 'const PLMK=' in s and 'const PROP=' in s:
    r("plmDress(h,L); return L; }","pltLay(h,L); plmDress(h,L); return L; }")
    r("        for(const v of o.open) if(v.y1>y+1.3&&v.y0<y+2.05){","        pltKeep(B,s,keep); for(const v of o.open) if(v.y1>y+1.3&&v.y0<y+2.05){")
    r("if(h.kind==='plan') return plmWalls(h);","if(h.kind==='plan') return plmWalls(h).concat(propBumps(h));")
    r("else if(h.kind==='house'&&!h.own) h.hall?propBarracks(h,L)","else if(h.kind==='plan') pltHome(h,L); else if(h.kind==='house'&&!h.own) h.hall?propBarracks(h,L)")
    r("for(const q of plmThings(h)){ const k=q.L+','+q.k;","for(const q of pltSeen(h)){ const k=q.L+','+q.k;")
    r("m=new THREE.InstancedMesh(plmBorrow(furnGeo(q.k)),FURN.mat,L.length);","m=new THREE.InstancedMesh(plmBorrow(PROPS[q.k]?pltGeo(q.k):furnGeo(q.k)),PROPS[q.k]?PROP.mat:FURN.mat,L.length);")
    r("cost:Object.assign({},W.cost.all)","cost:pltSum(W.cost.all,pltCost(p))")
    r("beds=n('bed'), area=","beds=pltBeds(p), area=")
r("    if(h&&FPON){ SEE.cutY.value=1e6; SEE.cutN.value.set(-1,-1,-1); cutDress(null); cutRings([]); } }\n","    if(h&&FPON){ SEE.cutY.value=1e6; SEE.cutN.value.set(-1,-1,-1); cutDress(null); cutRings([]); } }\n  if(BLP.on) blpCut();\n")
# Build in the view sets the house down where it was drawn, by the way everything goes that one buys
r("function setSpot(id){\n","function setSpot(id){ if(BLP.fix&&BLP.fix.id===id) return BLP.fix;\n")
