# ---- edits4: Realmstead online, on its own site (see docs/superpowers/plans/2026-12-17-realmstead-online.md) ----
# the link to a shared world (parts/online.js) goes in right before the game's own script
r('@@PACK@@\n<script>\n', '@@PACK@@\n<script id="online">'+rd('online.js')+'</script>\n<script>\n')

# ---- Task 3: joining by link: a name, a world code in the address, an invite control ----
r('      <button id="mp-join" class="btn">Play with friends</button>\n',
  '      <div class="mp-row"><button id="mp-join" class="btn">Play with friends</button><button id="mp-new" class="btn" title="New world" aria-label="New world">+</button></div>\n'
  '      <input id="mp-name" maxlength="28" autocomplete="off" spellcheck="false" placeholder="Your name" aria-label="Your name" hidden>\n')
r('</head>', '<style>.mp-row{display:flex;gap:8px}.mp-row #mp-join{flex:1}.t-main #mp-new{flex:none;justify-content:center;width:52px;padding:0;font-size:24px}'
  '#mp-name{background:rgba(10,9,7,.78);border:1px solid var(--rule);border-radius:18px;padding:12px 20px;color:var(--bone);font:600 17px var(--body)}'
  '#mp-name:focus{outline:none;border-color:var(--gold)}'
  '#mp-list .h{display:flex;align-items:center;gap:6px}#mp-list .mp-link{pointer-events:auto;margin-left:auto;background:none;border:0;padding:0 2px;cursor:pointer;font-size:14px;line-height:1;opacity:.8}#mp-list .mp-link:hover{opacity:1}</style>\n</head>')

cut('async function joinShared(){', "    MY_ID=uid; MY_REALM='p_'+strHash(uid).toString(36);\n    MP.since=Date.now();", r'''async function joinShared(o){
  o=o||{};
  if(MP.joining||net.active) return;
  // the first time, a name to go by; Enter or a second press goes on
  const nm=$('mp-name');
  if(!ONLINE.me().name&&nm.hidden){ MP.wantFresh=!!o.fresh; nm.hidden=false; nm.focus(); return; }
  if(!nm.hidden){ ONLINE.setName(nm.value); nm.hidden=true; }
  const newOne=!!(o.fresh||MP.wantFresh); MP.wantFresh=false;
  MP.joining=true; const btn=$('mp-join'), say=t=>{ $('mp-status').textContent=t; };
  btn.disabled=true; $('mp-new').disabled=true;
  try{
    // the world: a fresh one, the one in the address (an invite link), the last one played, or a new one
    const okc=c=>typeof c==='string'&&/^[a-z0-9]{4,16}$/.test(c), q=new URLSearchParams(location.search).get('w');
    let last=null; try{ last=localStorage.getItem('realmstead.lastWorld'); }catch(e){}
    const code=newOne?ONLINE.newCode():okc(q)?q:okc(last)?last:ONLINE.newCode();
    try{ history.replaceState(null,'',location.pathname+'?w='+code); }catch(e){}
    say('Connecting…');
    const me=ONLINE.me(), uid=me.uid;
    if(!(MP.room&&MP.conn===code&&MP.room.connected())){
      if(MP.room&&MP.room._close) MP.room._close();
      MP.room=null; MP.conn=null; MP.wired=false;
      let c=null;
      try{ c=await ONLINE.connect({url:ONLINE.wsUrl(code),uid,name:me.name}); }catch(e){ say('Could not reach the shared world. Try again in a moment.'); return; }
      MP.room=c.room; MP.db=c.db; MP.user=c.user; MP.conn=code;
    }
    MP.world=code;
    const room=MP.room;
    if(!MP.wired) wireRoom();
''')
r("try{ data=await loadWorld(); }catch(e){",
  "try{ data=await loadWorld(); for(const t0=Date.now();!data&&others&&Date.now()-t0<30000;){ await sleep(2000); data=await loadWorld(); } }catch(e){")   # someone else is founding it right now
r("const mine=await readSlot('shared');", "const mine=await readSlot('shared:'+MP.world);")
r("writeSlot('shared',{seed:SEED", "writeSlot('shared:'+MP.world,{seed:SEED")
r("    MP.loading=false;\n    for(const [k,d] of MP.buffer.splice(0))",
  "    MP.loading=false;\n    try{ localStorage.setItem('realmstead.lastWorld',MP.world); }catch(e){}\n    for(const [k,d] of MP.buffer.splice(0))")
r("'You founded the shared world. Everyone who opens this page will join you here.'", "'You founded a shared world. Anyone with its link joins you here.'")
r(" Someone with edit access needs to host.", "")
r("PART=150000", "PART=500000")
r("  finally{ MP.joining=false; btn.disabled=false; }\n}\nfunction loadShared(", "  finally{ MP.joining=false; btn.disabled=false; $('mp-new').disabled=false; }\n}\nfunction loadShared(")
r("if(size+s+key.length+4>3600) flush();", "if(size+s+key.length+4>60000) flush();")   # this server takes far bigger messages than claude.ai did
r("'<div class=\"h\">Shared world · '+rows.length+' here'+(MP.room&&!MP.room.connected()?' · reconnecting':'')+'</div>'",
  "'<div class=\"h\"><span>Shared world · '+rows.length+' here'+(MP.room&&!MP.room.connected()?' · reconnecting':'')+'</span><button class=\"mp-link\" title=\"Copy invite link\" aria-label=\"Copy invite link\">🔗</button></div>'")
r("$('mp-join').addEventListener('click',joinShared);", r'''$('mp-join').addEventListener('click',()=>joinShared());
$('mp-new').addEventListener('click',()=>joinShared({fresh:true}));
$('mp-name').addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter') joinShared(); });
// the invite: this world's link, on the clipboard
async function copyText(t){
  try{ await navigator.clipboard.writeText(t); return true; }catch(e){}
  try{ const a=document.createElement('textarea'); a.value=t; a.style.cssText='position:fixed;opacity:0'; document.body.appendChild(a); a.select(); const ok=document.execCommand('copy'); a.remove(); return ok; }catch(e){ return false; }
}
$('mp-list').addEventListener('click',e=>{
  if(!e.target.closest('.mp-link')) return;
  copyText(location.origin+location.pathname+'?w='+MP.world).then(ok=>floatText(ok?'Link copied':'Copy failed'));
});''')
r("  <p>Share this page from claude.ai. Each of you opens it signed in and presses Play with friends. Everyone meets in one world.",
  "  <p>Press Play with friends, then send your friends the link (🔗 by the list of players). Whoever opens it and presses Play with friends meets you in that world.")
# a handle for the online tests
r("window.realmstead={BEASTS,", "window.realmstead={get mp(){ return {MP,net,get SEED(){return SEED;},get MY_ID(){return MY_ID;},get MY_REALM(){return MY_REALM;},get facById(){return facById;},joinShared,leaveShared,hostReq,saveWorld,loadWorld,electHost}; },BEASTS,")
# tests run several pages on one machine with software graphics: a page can be told not to draw (the game runs on)
r("function renderFrame(dl,dusk){\n", "function renderFrame(dl,dusk){\n  if(window.__noDraw) return;\n")

# ---- Task 4: every player commands troops ----
# A realm's troops: alone, yours are in colony as always; in a shared world each realm keeps its own pool (F.tp) on the
# host, whoever hosts, and its ruler leads them. Guests ask the host; the host's own actions take the same road.
cut("function followTick(){", "function giveOrder(o){", r'''function troopsOf(fid){
  if(!net.active) return colony||{army:0,archers:0};
  const F=fid&&facById[fid]; if(!F) return {army:0,archers:0};
  return F.tp||(F.tp={army:0,archers:0});
}
// who leads a troop: you, or the player whose troop it is (null while they are away)
function lordState(a){
  const L=MP.lords||(MP.lords=new Map()); let S=L.get(a.uid);
  if(!S){ S={uid:a.uid,ord:{},order:'follow',holdAt:null}; L.set(a.uid,S); }
  S.x=a.x; S.z=a.z; S.face=a.tface||0; S.alive=a.alive&&!a.gone; S.fac=a.fac; return S;
}
function lordOf(m){
  if(m.lord===undefined||m.lord===MY_ID) return player;
  const a=avByUid(m.lord); return a&&a.fac===m.fac?lordState(a):null;
}
// troops recruited at a realm's barracks march with its ruler: you, and on the host every player here who rules a realm
function followTickFor(L,uid){
  const P=troopsOf(L.fac), mine=mobs.filter(m=>m.troop&&m.lord===uid&&!m.dead);
  const want=Math.min(FOLLOW_MAX,Math.floor(P.army||0));
  for(let q=0;q<3&&mine.length<want&&L.alive;q++){
    // fresh troops come up from behind
    const back=rotL(L.x,L.z,L.face||0,rand(-3,3),-9), arch=mine.filter(m=>m.archer).length<Math.min(P.archers||0,8);
    const m=spawnUnit('soldier',L.fac,back[0],back[1],'guard',{myTroop:uid===MY_ID,troop:true,lord:uid,traffic:true,archer:arch,slot:mine.length});
    m.order=L.order||'follow'; m.holdAt=L.holdAt||null; mine.push(m);
  }
  for(let i=want;i<mine.length;i++){ mine[i].dead=true; scene.remove(mine[i].rig.g); }
  for(const m of mine) if(!m.dead&&L.ord&&L.ord[sqOf(m)]&&m.order!==L.ord[sqOf(m)].o&&!m.flankDone){ const O=L.ord[sqOf(m)]; m.order=O.o; m.holdAt=O.at; }
}
function followTick(){
  if(net.guest()) return;
  if(player&&player.fac&&playerRules()) followTickFor(player,MY_ID);
  if(net.active){
    const here=new Set();
    for(const a of MP.avatars.values()){ const F=a.uid&&a.fac&&facById[a.fac]; if(!F||F.ruler!==a.uid) continue; here.add(a.uid); followTickFor(lordState(a),a.uid); }
    // troops whose leader is away go back to the realm (still counted; they come again when their leader does)
    for(const m of mobs) if(m.troop&&!m.dead&&m.lord!==MY_ID&&!here.has(m.lord)){ m.dead=true; scene.remove(m.rig.g); }
  }
  if((sqTick=(sqTick+1)%15)===0){ squadIndex(); renderSquadChip(); }
}
// stand troops at one of your realm's fires, or march them on an enemy's (alone at once; in a shared world, by the host)
function stationTroops(id,n){
  if(net.active){ net.req({op:'guard',id,n}); return; }
  const t=structById.get(id), P=troopsOf(player.fac); n=Math.min(n,Math.floor(P.army||0)); if(!t||n<=0) return;
  P.army-=n; P.archers=Math.min(P.archers||0,P.army); t.guard=(t.guard||0)+n;
}
function marchOn(fromId,toId,n){
  if(net.active){ net.req({op:'march',from:fromId,to:toId,n}); return; }
  const A=structById.get(fromId), T=structById.get(toId); if(A&&T) marchFor(player.fac,A,T,n);
}
function marchFor(fac,from,to,n){
  const P=troopsOf(fac); n=Math.min(n|0,Math.floor(P.army||0)); if(n<6) return null;
  const arch=Math.min(n,P.archers||0), a=raiseArmy(fac,from,to,n,arch);
  if(a){ P.army-=n; P.archers=Math.max(0,(P.archers||0)-arch); }
  return a;
}
''')
r("function recruit(n,arch,cost){\n  if(!hasCost(cost)) return;\n  pay(cost); tally('recruit',n);\n  if(net.guest()){ for(let i=0;i<n;i++) net.req({op:\"levy\",x:r2(player.x),z:r2(player.z)}); }\n  else { colony.army=(colony.army||0)+n; if(arch) colony.archers=(colony.archers||0)+n; }",
  "function recruit(n,arch,cost){\n  if(!hasCost(cost)) return;\n  pay(cost); tally('recruit',n);\n  if(net.active) net.req({op:'recruit',n,arch:!!arch});\n  else { colony.army=(colony.army||0)+n; if(arch) colony.archers=(colony.archers||0)+n; }")
# the host keeps every realm's pool
r("    case 'levy': if(mine) spawnUnit('soldier',fac,+d.x||h.x,+d.z||h.z,'guard'); return;",
  r'''    case 'levy': if(mine) spawnUnit('soldier',fac,+d.x||h.x,+d.z||h.z,'guard'); return;
    case 'recruit': { if(!mine) return; const P=troopsOf(fac), cap=structs.filter(s=>s.type==='barracks'&&s.fac===fac).length*30, k=Math.min(clamp(+d.n|0,0,60),Math.max(0,cap-Math.floor(P.army||0)));
      if(k>0){ P.army=(P.army||0)+k; if(d.arch) P.archers=(P.archers||0)+k; } return; }
    case 'guard': { const t=S(d.id), P=troopsOf(fac), k=Math.min(clamp(+d.n|0,0,60),Math.floor(P.army||0)); if(!mine||!t||t.type!=='tower'||t.fac!==fac||k<=0) return;
      P.army-=k; P.archers=Math.min(P.archers||0,P.army); t.guard=(t.guard||0)+k; return; }
    case 'march': { const A=S(d.from), T=S(d.to); if(!mine||!A||!T||A.type!=='tower'||T.type!=='tower'||A.fac!==fac||!T.fac||!atWar(fac,T.fac)) return;
      marchFor(fac,A,T,clamp(+d.n|0,0,999)); return; }
    case 'order': { if(!mine||!h||h===player||!SQ_BY[d.o]) return; const L=lordState(h), pt=p=>p&&typeof p==='object'?{x:+p.x||0,z:+p.z||0}:null;
      for(const s of ['inf','arch']){ const O=d.ord&&d.ord[s]; if(!O||!SQ_BY[O.o]) continue;
        L.ord[s]={o:O.o,at:pt(O.at)||{x:h.x,z:h.z},face:+O.face||0,fp:pt(O.fp),t:time};
        for(const m of mobs) if(m.troop&&m.lord===uid&&!m.dead&&sqOf(m)===s){ m.order=O.o; m.holdAt=L.ord[s].at; m.flankDone=false; m.enemy=null; } }
      L.order=d.o; L.holdAt={x:h.x,z:h.z}; return; }
    case 'fell': { if(!mine) return; const P=troopsOf(fac); if(P.army){ P.army-=Math.ceil(P.army*0.3); P.archers=Math.min(P.archers||0,P.army); } return; }''')
# a guest's orders go to the host, which keeps them for its troops
r("  player.order=o; player.holdAt={x:player.x,z:player.z};",
  "  player.order=o; player.holdAt={x:player.x,z:player.z};\n  if(net.guest()){ const ord={}; for(const s in player.ord){ const O=player.ord[s]; ord[s]={o:O.o,at:O.at,face:O.face,fp:O.fp}; } net.req({op:'order',o,ord}); }")
# troops obey their own leader, wherever the leader's orders come from
r("const sg=m.myTroop?squadGoal(m):null;", "const sg=m.troop||m.myTroop?squadGoal(m):null;")
r("m.myTroop&&m.order==='hold'?14:0", "(m.troop||m.myTroop)&&m.order==='hold'?14:0")
r("m.myTroop&&(m.order==='charge'||m.flankDone)?40", "(m.troop||m.myTroop)&&(m.order==='charge'||m.flankDone)?40")
r("    if(player.alive&&(player.fac===m.fac||m.swayed)&&Math.hypot(player.x-m.x,player.z-m.z)<90) L=player;",
  "    if(m.troop){ const T=lordOf(m); if(T&&T.alive&&Math.hypot(T.x-m.x,T.z-m.z)<90) L=T; }\n    else if(player.alive&&(player.fac===m.fac||m.swayed)&&Math.hypot(player.x-m.x,player.z-m.z)<90) L=player;")
r("  if(m.myTroop){ const k=m.slot||0, row=Math.floor(k/4)+1", "  if(m.troop||m.myTroop){ const k=m.slot||0, row=Math.floor(k/4)+1")
r("  const O0=player.ord&&player.ord[sqOf(m)]; if(O0&&", "  const LD=lordOf(m); if(!LD) return null; const O0=LD.ord&&LD.ord[sqOf(m)]; if(O0&&")
r("const g=squadGoalRaw({sqi:i,sqN:N,archer:m.archer,x:m.x,z:m.z,flankDone:false});", "const g=squadGoalRaw({sqi:i,sqN:N,archer:m.archer,x:m.x,z:m.z,flankDone:false,lord:m.lord,fac:m.fac});")
r("  const O=player.ord&&player.ord[sqOf(m)]; if(!O||O.o==='follow'||O.o==='charge') return null;",
  "  const LD=lordOf(m); if(!LD) return null; const O=LD.ord&&LD.ord[sqOf(m)]; if(!O||O.o==='follow'||O.o==='charge') return null;")
r("a=Math.atan2(p.x-player.x,p.z-player.z)+(O.o==='flankL'?-1:1)*1.57;", "a=Math.atan2(p.x-LD.x,p.z-LD.z)+(O.o==='flankL'?-1:1)*1.57;")
r("  if(O.o==='fallback'){ const q=rotL(player.x,player.z,player.face||0,(i%6-2.5)*1.5,-12-Math.floor(i/6)*1.6); return {x:q[0],z:q[1],leash:2.2,run:true,face:player.face}; }",
  "  if(O.o==='fallback'){ const q=rotL(LD.x,LD.z,LD.face||0,(i%6-2.5)*1.5,-12-Math.floor(i/6)*1.6); return {x:q[0],z:q[1],leash:2.2,run:true,face:LD.face}; }")
# squads are counted per leader
r("  for(const m of mobs) if(m.myTroop&&!m.dead) by[sqOf(m)].push(m);",
  "  const all=new Map([[MY_ID,by]]);\n  for(const m of mobs) if((m.troop||m.myTroop)&&!m.dead){ const k=m.troop?m.lord:MY_ID; let b=all.get(k); if(!b) all.set(k,b={inf:[],arch:[]}); b[sqOf(m)].push(m); }\n  for(const b of all.values()) if(b!==by) for(const k in b){ const L=b[k]; L.sort((a,c)=>(a.slot||0)-(c.slot||0)); L.forEach((m,i)=>{ m.sqi=i; m.sqN=L.length; }); }")
# a fallen troop, an army home, a death, a levy, a civil war: the realm's own pool
r("  if(m.myTroop&&colony){ colony.army=Math.max(0,(colony.army||0)-1); if(m.archer) colony.archers=Math.max(0,(colony.archers||0)-1); }",
  "  if((m.troop||m.myTroop)&&!m.pup){ const P=troopsOf(m.fac); if(P){ P.army=Math.max(0,(P.army||0)-1); if(m.archer) P.archers=Math.max(0,(P.archers||0)-1); } }")
r("if(rulesFac(a.fac)&&colony){ colony.army=(colony.army||0)+Math.floor(a.n);", "if(rulesFac(a.fac)&&colony||net.active&&humanRealm(A)){ const P=troopsOf(a.fac); P.army=(P.army||0)+Math.floor(a.n);")
r("if(colony&&colony.army){ const lost=Math.ceil(colony.army*0.3); colony.army-=lost; colony.archers=Math.min(colony.archers||0,colony.army); }",
  "if(net.active){ if(playerRules()) net.req({op:'fell'}); } else if(colony&&colony.army){ const lost=Math.ceil(colony.army*0.3); colony.army-=lost; colony.archers=Math.min(colony.archers||0,colony.army); }")
r("colony.army=(colony.army||0)+h.power;", "{ const P=troopsOf(player.fac); P.army=(P.army||0)+h.power; }")
r("colony.army=(colony.army||0)+take; F.turned=0;", "troopsOf(MY_REALM).army=(troopsOf(MY_REALM).army||0)+take; F.turned=0;")
r("'+(colony.army||0)+' troops · the crown is coming'", "'+Math.floor(troopsOf(MY_REALM).army||0)+' troops · the crown is coming'")
# what you see of them
r("if(player.fac&&playerRules()&&(colony.army||0)>0) $('where').innerHTML+='<br><span class=\"muted\">'+Math.floor(colony.army)+' troops · '",
  "if(player.fac&&playerRules()&&(troopsOf(player.fac).army||0)>0) $('where').innerHTML+='<br><span class=\"muted\">'+Math.floor(troopsOf(player.fac).army)+' troops · '")
r("v:()=>Math.max(Math.floor((colony&&colony.army)||0),cnt('recruit'))", "v:()=>Math.max(Math.floor(troopsOf(player.fac).army||0),cnt('recruit'))")
r("const capN=structs.filter(s=>s.type==='barracks'&&s.fac===player.fac).length*30, n=Math.floor(colony.army||0);",
  "const capN=structs.filter(s=>s.type==='barracks'&&s.fac===player.fac).length*30, n=Math.floor(troopsOf(player.fac).army||0);")
r("if(rules&&!net.guest()) acts.push({key:'G',label:'Station 5 troops to guard this fire · '+Math.round(t.guard||0)+' on guard, '+Math.floor(colony.army||0)+' with you',ok:(colony.army||0)>=5,run:()=>{ colony.army-=5; t.guard=(t.guard||0)+5; floatText('5 troops stand guard'); }});",
  "if(rules){ const P=troopsOf(player.fac); acts.push({key:'G',label:'Station 5 troops to guard this fire · '+Math.round(t.guard||0)+' on guard, '+Math.floor(P.army||0)+' with you',ok:(P.army||0)>=5,run:()=>{ stationTroops(t.id,5); floatText('5 troops stand guard'); }}); }")
r("if(playerRules()&&atWar(player.fac,f.id)&&!f.fallen&&!net.active){", "if(playerRules()&&atWar(player.fac,f.id)&&!f.fallen){")
r("const n=Math.floor(colony.army||0); b.textContent='March '+n+' troops on its '", "const n=Math.floor(troopsOf(player.fac).army||0); b.textContent='March '+n+' troops on its '")
r("b.onclick=()=>{ raiseArmy(player.fac,from,t,n,Math.min(n,colony.archers||0)); colony.army=0; colony.archers=0; renderRealm(); };",
  "b.onclick=()=>{ marchOn(from.id,t.id,n); setTimeout(renderRealm,net.guest()?600:0); };")
# other realms' troops are no town's watchmen and no one's to take captive
r("||m.fac==='outlaws'||m.myTroop||m.captive||", "||m.fac==='outlaws'||m.myTroop||m.troop||m.captive||")
r("&&m.fac===F.id&&!m.myTroop", "&&m.fac===F.id&&!m.myTroop&&!m.troop", 2)
r("canYield(m){ return m.kind==='soldier'&&!m.dead&&!m.myTroop", "canYield(m){ return m.kind==='soldier'&&!m.dead&&!m.myTroop&&!m.troop")
r("  for(const m of mobs){ if(!m.traffic||m.dead||m.kg||m.role===\"garrison\"||m.role===\"army\"||m.myTroop) continue;",
  "  for(const m of mobs){ if(!m.traffic||m.dead||m.kg||m.role===\"garrison\"||m.role===\"army\"||m.myTroop||m.troop) continue;")
# guests see their troops as theirs; the pools, and the guards at each fire, go to everyone
r("  else if(m.kind==='dragon') e.push([m.col,Math.round(m.y*10),Math.round((m.age||0)*10),m.flying?1:0]);",
  "  else if(m.kind==='dragon') e.push([m.col,Math.round(m.y*10),Math.round((m.age||0)*10),m.flying?1:0]);\n  else if(m.kind==='soldier'&&m.troop) e.push([m.lord||'',m.archer?1:0,m.slot|0]);")
r("    if(kind==='dragon'&&ex){ m.ty=ex[1]/10; m.age=ex[2]/10; m.flying=!!ex[3]; }",
  "    if(kind==='dragon'&&ex){ m.ty=ex[1]/10; m.age=ex[2]/10; m.flying=!!ex[3]; }\n    if(kind==='soldier'&&Array.isArray(ex)&&ex[0]&&!m.troop){ m.troop=true; m.lord=String(ex[0]); m.archer=!!ex[1]; m.slot=ex[2]|0; m.myTroop=m.lord===MY_ID; m.role='guard'; m.traffic=true; }")
r(",lastOffer:f.lastOffer}; }", ",lastOffer:f.lastOffer,tp:f.tp?{army:Math.floor(f.tp.army||0),archers:Math.floor(f.tp.archers||0)}:undefined}; }")
r("garrison:f.garrison===undefined?undefined:r2(f.garrison+armies.filter(a=>a.fac===f.id&&!a.gone).reduce((s,a)=>s+a.n,0)),turned:f.turned",
  "garrison:f.garrison===undefined?undefined:r2(f.garrison+(f.tp?0:armies.filter(a=>a.fac===f.id&&!a.gone).reduce((s,a)=>s+a.n,0))),tp:f.tp?{army:r2((f.tp.army||0)+armies.filter(a=>a.fac===f.id&&!a.gone).reduce((s,a)=>s+a.n,0)),archers:f.tp.archers||0}:undefined,turned:f.turned")
r("+'|'+(s.owner||''); }", "+'|'+(s.owner||'')+'|'+(s.guard?Math.round(s.guard):''); }")
r("owner:s.owner||null}; }", "owner:s.owner||null,guard:s.guard?Math.round(s.guard):undefined}; }")
r("  if(d.egg!==undefined) s.egg=d.egg;", "  if(d.egg!==undefined) s.egg=d.egg;\n  if(s.type==='tower') s.guard=d.guard||0;")
r("if(d.type==='tower') Object.assign(o,{tier:d.tier,fuel:d.fuel,isCapital:!!d.isCapital,ruinName:d.ruinName});",
  "if(d.type==='tower') Object.assign(o,{tier:d.tier,fuel:d.fuel,isCapital:!!d.isCapital,ruinName:d.ruinName,guard:d.guard||0});")
# a guest's squad badge: its troops are the host's puppets, so the guest keeps its own badge up to date
r("  rigLOD();\n  if(net.guest()) return;\n  trafficT-=1.5;", "  rigLOD();\n  if(net.guest()){ squadIndex(); renderSquadChip(); return; }\n  trafficT-=1.5;")
# for the tests
r("joinShared,leaveShared,hostReq,saveWorld,loadWorld,electHost}; }", "joinShared,leaveShared,hostReq,saveWorld,loadWorld,electHost,troopsOf,recruit,stationTroops,marchOn,addStruct,atWar,serialize,foundRealm:()=>{ if(!player.fac) foundRealm(); },get lords(){ return MP.lords; }}; }")

# ======================= Task 5: realms defend themselves while their ruler is away =======================
# for the tests
r("get lords(){ return MP.lords; }}; }", "get lords(){ return MP.lords; },capitalOf,towerHeld}; }")
# An absent ruler's host stands guard at its first fire (as guards, counted in `reserve`) and goes back to the ruler
# when it returns. Host only; the fighting is the guards' as always: they appear when someone comes near, a siege
# far from everyone is reckoned against them, and a fire falls only when none are left.
r("// is this fire still defended? (its guards, or for a capital its garrison and its ruler)\nfunction towerHeld(t){",
  """// ---- a realm whose ruler is away defends itself: its host stands guard at its first fire until the ruler returns ----
// (back means in the world and wearing the realm, so a ruler still loading is not yet counted)
function rulerHere(F){ return !!F&&!!F.ruler&&(F.ruler===MY_ID||net.avatars.some(a=>a.uid===F.ruler&&!a.gone&&a.fac===F.id)); }
function postReserves(F){
  const P=troopsOf(F.id), n=Math.floor(P.army||0); if(n<=0) return;
  const t=capitalOf(F.id); if(!t) return;
  t.guard=(t.guard||0)+n; t.reserve=(t.reserve||0)+n; P.army-=n;
}
function recallReserves(F){
  const P=troopsOf(F.id); let back=0, lost=0, at=null;
  for(const t of facTowers(F.id)){ if(!t.reserve) continue; const b=Math.min(t.reserve,Math.floor(t.guard||0)); t.guard=(t.guard||0)-b; P.army=(P.army||0)+b; back+=b; lost+=t.reserve-b; at=at||t; t.reserve=0; }
  P.archers=Math.min(P.archers||0,Math.floor(P.army||0));
  if(at&&(back||lost)) noteFac(F.id,'While you were away your troops held '+fireLabel(at)+(lost?': '+back+' rejoin you, '+lost+' fell.':'. All '+back+' rejoin you.'),F.color,true);
}
function absentTick(){
  if(!net.active||!net.isHost) return;
  for(const F of factions){ if(F.fallen||!isFounded(F)||!F.ruler||F.ruler==='ai') continue; if(rulerHere(F)) recallReserves(F); else postReserves(F); }
}
// is this fire still defended? (its guards, or for a capital its garrison and its ruler)
function towerHeld(t){""")
r("  garrisonTick(); followTick(); siegeTick();", "  absentTick(); garrisonTick(); followTick(); siegeTick();")
# a fire that changes hands owes its old ruler nothing
r("  t.fac=fid; t.hp=t.maxHp*0.4;", "  t.fac=fid; t.reserve=0; t.hp=t.maxHp*0.4;")
# the reserves are saved, and every player knows them (so a new host can give them back)
r("guard:s.guard!==undefined?Math.round(s.guard):undefined", "guard:s.guard!==undefined?Math.round(s.guard):undefined,reserve:s.reserve||undefined")
r("aditZ:s.aditZ,guard:s.guard,seg:s.seg", "aditZ:s.aditZ,guard:s.guard,reserve:s.reserve,seg:s.seg")
r("+'|'+(s.guard?Math.round(s.guard):''); }", "+'|'+(s.guard?Math.round(s.guard):'')+'|'+(s.reserve||''); }")
r("owner:s.owner||null,guard:s.guard?Math.round(s.guard):undefined}; }", "owner:s.owner||null,guard:s.guard?Math.round(s.guard):undefined,reserve:s.reserve||undefined}; }")
r("  if(s.type==='tower') s.guard=d.guard||0;", "  if(s.type==='tower'){ s.guard=d.guard||0; s.reserve=d.reserve||0; }")
r("ruinName:d.ruinName,guard:d.guard||0});", "ruinName:d.ruinName,guard:d.guard||0,reserve:d.reserve||0});")
# A save cut short (the last player closes the tab while the world is being written) left parts of two versions,
# and the world could never be loaded again ("busy"). The world now keeps two sets of parts (p0… and p500…): a save
# writes the set the world is not read from, then points the world at it, so the last whole save always survives.
# Worlds saved before this read from p0… as before.
r("      for(let i=0;i<N;i++) await MP.db.doc('world/p'+i).set({ver,s:json.slice(i*PART,(i+1)*PART)});\n      await MP.db.doc('world/meta').set({seed:SEED,ver,parts:N,savedAt:Date.now(),v:5});",
  "      const cur=await MP.db.doc('world/meta').get(), slot=cur.exists&&(cur.data()||{}).slot===1?0:1;\n      for(let i=0;i<N;i++) await MP.db.doc('world/p'+(slot*500+i)).set({ver,s:json.slice(i*PART,(i+1)*PART)});\n      await MP.db.doc('world/meta').set({seed:SEED,ver,parts:N,savedAt:Date.now(),v:5,slot});")
r("for(let i=0;i<M.parts;i++){ const p=await get('world/p'+i),", "for(let i=0;i<M.parts;i++){ const p=await get('world/p'+((M.slot===1?500:0)+i)),")
# your realm is yours on any computer: a ruler whose own copy of the world is missing still wears its realm
r("  if(player.fac&&!(facById[player.fac]&&facById[player.fac].ruler===MY_ID)) player.fac=null;\n",
  "  if(player.fac&&!(facById[player.fac]&&facById[player.fac].ruler===MY_ID)) player.fac=null;\n  if(!player.fac){ const F=factions.find(f=>f.ruler===MY_ID&&!f.fallen&&isFounded(f)); if(F) player.fac=F.id; }\n")

# ======================= Task 6: war, duels and handover, end to end =======================
# for the tests
r("get lords(){ return MP.lords; },capitalOf,towerHeld}; }", "get lords(){ return MP.lords; },capitalOf,towerHeld,canStrike,strikePlayer,duelAsk,duelAccept,get pvpDuel(){ return pvpDuel; },avByUid}; }")
# a realm that a guest hears of only now: the players who wear it were seen before it was known (and a player standing
# still sends no new presence), so look at everyone again
r("    let F=facById[fd.id];\n    if(!F) makeFaction(fd);\n", "    let F=facById[fd.id];\n    if(!F){ makeFaction(fd); MP.newFac=true; }\n")
r("  if(d.rel){ rel={}; for(const k of d.rel) rel[k]=1; }\n  if(d.off) MP.offers=d.off;\n",
  "  if(d.rel){ rel={}; for(const k of d.rel) rel[k]=1; }\n  if(d.off) MP.offers=d.off;\n  if(MP.newFac){ MP.newFac=false; refreshPeers(); }\n")
# Armies are run by the host alone, so a host whose tab closed took every army in the field with it, troops and all.
# Every player now keeps a copy of the armies (sent with the realms each second), and a new host marches them on.
r("  sendChunks({t:'fs',always:1,time:r4(time),wx:[weather.kind,r4(weather.until)],rel:Object.keys(rel),off:MP.offers||[]},{f:fl});",
  "  sendChunks({t:'fs',always:1,time:r4(time),wx:[weather.kind,r4(weather.until)],rel:Object.keys(rel),off:MP.offers||[],ar:armies.filter(a=>!a.gone).map(a=>[a.id,a.fac,r2(a.n),a.arch|0,Math.round(a.x),Math.round(a.z),a.target||0,a.state,a.defend?1:0])},{f:fl});")
r("  if(MP.newFac){ MP.newFac=false; refreshPeers(); }\n", "  if(MP.newFac){ MP.newFac=false; refreshPeers(); }\n  if(Array.isArray(d.ar)) mirrorArmies(d.ar);\n")
r("function applyState(d){", """// a guest's copy of the armies in the field (only the host runs them)
function mirrorArmies(L){
  const by=new Map(armies.map(a=>[a.id,a])), next=[];
  for(const e of L){
    if(!Array.isArray(e)||!facById[e[1]]) continue;
    const a=by.get(e[0])||{id:e[0],vis:[],route:null,idx:0,t:0,home:null};
    Object.assign(a,{fac:e[1],n:+e[2]||0,arch:e[3]|0,x:+e[4]||0,z:+e[5]||0,target:e[6]||0,state:String(e[7]||'march'),defend:!!e[8],gone:false});
    next.push(a);
  }
  armies=next;
}
function applyState(d){""")
# soldiers the host raises and drops by itself (garrisons, fire guards, armies, a ruler's guard) are marked, so a new
# host clears the old host's ones instead of keeping them beside its own
r("|(m.swayed?128:0);\n  const e=[m.id,", "|(m.swayed?128:0)|(m.kind==='soldier'&&(m.garrOf||m.guardOf||m.army||m.kg)?256:0);\n  const e=[m.id,")
r("m.swayed=!!(bits&128);", "m.swayed=!!(bits&128); m.managed=!!(bits&256);")
r("  for(const m of mobs){\n    if(!m.pup) continue;\n    m.pup=false;",
  "  for(const m of mobs){\n    if(!m.pup) continue;\n    if(m.managed&&!m.dead){ m.dead=true; scene.remove(m.rig.g); continue; }\n    m.pup=false;")
r("  MP.pups.clear(); mobSeq=top+1000; structSeq+=100;",
  """  MP.pups.clear(); mobSeq=top+1000; structSeq+=100;
  // the armies in the field march on from where they were last seen
  for(const a of armies){ a.vis=[]; a.t=0; a.home=a.home||{x:a.x,z:a.z}; if(!a.route){ const T=structById.get(a.target); if(a.state==='home'||!T) armyHome(a); else { a.route=astar(a.x,a.z,T.x,T.z,'caravan',45000)||[[a.x,a.z],[T.x,T.z]]; a.idx=0; } a.route=a.route||[[a.x,a.z]]; } }
  for(const a of armies) armySeq=Math.max(armySeq,a.id);""")
