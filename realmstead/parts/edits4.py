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
