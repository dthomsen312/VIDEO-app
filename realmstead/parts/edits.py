# ---------- page ----------
r('<title>Realmstead</title>\n','<title>Realmstead</title>\n<meta name="claude:search" content="Realmstead is a 3D open-world kingdom game played in the browser with keyboard and mouse. You gather, build, fight, level up, open treasure chests, follow a path of goals from a first torch to the crown, visit towns, ride horses and dragons, and rule a realm, alone or with friends in a shared world. Black and gold menus over a bright, low-poly, hand-painted landscape. Similar to a survival sandbox, a medieval life sim or a kingdom builder.">\n')
r("/* (v174) the starter row and the notes share one column under the clock, so they never lie on each other */flex-direction:column;align-items:flex-start;gap:5px;width:min(360px,38vw)}","/* (v174) the starter row and the notes share one column under the clock, so they never lie on each other */")
r(".overlay{background:rgba(40,24,10,.45)}\n</style>",".overlay{background:rgba(40,24,10,.45)}\n"+rd('gold.css')+"</style>")
cut('<div id="hud" hidden>\n','<section id="wheel" class="overlay" hidden>',rd('hud.html'))
r('<p class="muted" style="margin:0 0 16px;line-height:1.5">Your world saves itself every two minutes and whenever you pause. Save to a slot to keep a copy you can return to.</p>\n','')
r('<button class="btn" id="guide-open">Guidebook (H)</button>','<button class="btn" id="mdw-toggle">Grass: on</button><button class="btn" id="guide-open">Guide</button>')
r('<button class="btn" id="save1">Save to Slot 1</button><button class="btn" id="save2">Save to Slot 2</button>','<button class="btn" id="save1">Save 1</button><button class="btn" id="save2">Save 2</button>')
r('<div class="tabs"><button class="tab" data-ptab="colony">Colony</button>','<div class="tabs"><button class="tab" data-ptab="path">Path</button><button class="tab" data-ptab="colony">Realm</button>')
r('<h2>Kingdoms of the land</h2>','<h2>Kingdoms</h2>')
r('<h2>Guidebook</h2>','<h2>Guide</h2>')
r('<h2 style="font-size:40px">You have fallen</h2>','<h2 style="font-size:46px">You have fallen</h2>')

# ---------- feel: gathering, blows, harm ----------
r("  if(RES.indexOf(item)>=0) floatText('+'+n+' '+RES_NAME[item]);\n  renderRes();","  if(n>0){ if(RES_NAME[item]) feed(item,n); tally('got_'+item,n); RESUP[item]=performance.now(); }\n  renderRes();")
r("shovel:8}[curTool()]*(1+0.06*(lvlOf(skills.combat)-1)); }","shovel:8}[curTool()]*(1+0.06*(lvlOf(skills.combat)-1))*(1+0.15*gift('arm')); }")
r("  o.hp--; give(item,n);","  if(Math.random()<0.2*gift('bounty')) n*=2;\n  o.hp--; give(item,n);")
cut("function attackMob(m){","function aggression(fid,m)","""function attackMob(m){
  addXp('combat',1);
  const S=strike(), d=toolDamage()*S.k;
  burst(m.x,m.y+1.2,m.z,'#b33a2e',5);
  // the host's people and animals: ask the host to land the blow
  if(m.pup){ m.hurt=0.2; strikeFeel(m,S,d); net.req({op:'hit',id:m.id,dmg:d}); return; }
  if(m.fac){ if(net.guest()) net.req({op:'aggr',fid:m.fac}); else aggression(m.fac,m); }
  const h0=m.hp; hurtMob(m,d*hitMult(player,m),true); strikeFeel(m,S,h0-m.hp);
}
""")
r("It earns you nothing.','#b0a090'); return; }\n  {","It earns you nothing.','#b0a090'); return; }\n  onKill(kind,fac);\n  {")
r("function hurtPlayer(dmg,cause,ctx){\n  if(!player.alive) return;","function hurtPlayer(dmg,cause,ctx){\n  if(!player.alive) return;\n  if(dodging()&&!(ctx&&ctx.kind==='fall')&&dmg>=0.25){ popNum(player.x,player.y+2.2,player.z,'Dodged','heal'); return; }\n  if(dmg>=0.25) dmg*=1-0.1*gift('hide');")
r("(sprint?11.5:6.2)*(1+0.025*(lvlOf(skills.athletics)-1));","(sprint?11.5:6.2)*(1+0.025*(lvlOf(skills.athletics)-1))*(1+0.07*gift('feet'));")
r("player.vz=lerp(player.vz||0,wantZ,Math.min(1,dt*acc));\n  const sp=","player.vz=lerp(player.vz||0,wantZ,Math.min(1,dt*acc)); dashStep(dt);\n  const sp=")
r("player.food-=dt*(sprint&&len>0?0.22:0.14);","player.food-=dt*(sprint&&len>0?0.22:0.14)*(1-0.2*gift('belly'));")
r("player.warm-=(0.35-temp)*2.2*dt;","player.warm-=(0.35-temp)*2.2*dt*(1-0.25*gift('blood'));")
r("player.hp+dt*0.6*(colony.tech.medicine?2:1));","player.hp+dt*0.6*(colony.tech.medicine?2:1)*(1+0.6*gift('mend')));")
r("function effCost(cost){ const k=1-0.04*(lvlOf(skills.building)-1);","function effCost(cost){ const k=(1-0.04*(lvlOf(skills.building)-1))*(1-0.08*gift('build'));")
r("  const before=lvlOf(skills[id]); skills[id]+=n; const after=lvlOf(skills[id]);\n  if(after>before) note(SKILLS.find(s=>s.id===id).name+' rose to level '+after+'. '+SKILLS.find(s=>s.id===id).fx(after)+'.','#d8ae57',true);","  const before=lvlOf(skills[id]); skills[id]+=n; const after=lvlOf(skills[id]);\n  if(after>before){ const S=SKILLS.find(s=>s.id===id); note(S.name+' '+after+' · '+S.fx(after),'#ffd24d',true); }\n  renown(n);")

# ---------- things that count toward the path ----------
r("  pay(p.cost); addXp('building',3);\n","  pay(p.cost); addXp('building',3); tally('build_'+id); sfx('build'); nudge(0.05); burst(p.x,p.y+0.5,p.z,'#d8c49a',12);\n")
r("note('🔥 Torch lit · E feed it wood · U raise it (campfire → beacon) · build at your land\\'s edge to grow it',col,true); }","banner(facById[player.fac].name,'Your land','chapter'); flash('#ffb14a',0.2); }")
r("  pay(r.cost);\n  if(r.id==='cook') inv.cooked++;","  pay(r.cost); tally('craft_'+r.id); sfx('build'); if(r.tool) feed(null,0,r.name,ICONS[r.id]);\n  if(r.id==='cook'){ inv.cooked++; feed('cooked',1); }")
r("  floatText(parts.join(', ')); renderRes();\n}","  floatText(parts.join(', ')); tally('craft_cook'); renderRes();\n}")
r("c.jobs=c.jobs.filter(o=>o!==j); S.jobs.push(j); floatText(","c.jobs=c.jobs.filter(o=>o!==j); S.jobs.push(j); tally('jobtake'); floatText(")
r("const S=jobsState(); S.jobs=S.jobs.filter(o=>o!==j); give('coins',j.reward);","const S=jobsState(); S.jobs=S.jobs.filter(o=>o!==j); tally('jobdone'); renown(25); give('coins',j.reward);")
r("  player.riding=m; m.ridden=true; m.home=null;","  tally('ride'); player.riding=m; m.ridden=true; m.home=null;")
r("  player.riding=m; m.ridden=true; m.flying=false;","  tally('fly'); player.riding=m; m.ridden=true; m.flying=false;")
r("  colony.eggs=(colony.eggs||[]).concat([s.egg]);","  tally('egg'); colony.eggs=(colony.eggs||[]).concat([s.egg]);")
r("  if(!hasCost(cost)) return;\n  pay(cost);\n  if(net.guest()){ for(let i=0;i<n;i++)","  if(!hasCost(cost)) return;\n  pay(cost); tally('recruit',n);\n  if(net.guest()){ for(let i=0;i<n;i++)")
r("note('⬆ '+N.name+' · claim '+N.radius+' steps'+(N.unlock?' · '+N.unlock:''),facById[t.fac].color,true);","banner(N.name,N.unlock||'','chapter'); flash('#ffb14a',0.26); sfx('quest'); for(const q of ['#ffab3d','#ffe08a']) burst(t.x,(t.y||0)+2.4,t.z,q,20); renown(20+N.hp/20);")
# towns: the same banner as everything else, and renown the first time
cut("  let el=document.getElementById('townBanner');","}\n// ---- signposts where roads meet","  banner(townName(here),townTitle(here),'place'); { const p=pth(), k='t'+cityIdx(here); p.tw=p.tw||{}; if(!p.tw[k]){ p.tw[k]=1; tally('town'); renown(40); } }\n")

# ---------- keys, the right button, the map ----------
r("return ['title','guide','wheel','realm','colony','mapview','pause','death','town','court'].some(","return ['title','guide','wheel','realm','colony','mapview','pause','death','town','court','gift'].some(")
r("for(const id of ['guide','wheel','realm','colony','mapview','town','court']) if(!$(id).hidden){","for(const id of ['gift','guide','wheel','realm','colony','mapview','town','court']) if(!$(id).hidden){")
r("if(player.build){ player.build=null; buildHotbar(); } else dragging=true; }","if(player.build){ player.build=null; buildHotbar(); } else if(locked) dash(); else dragging=true; }")
r("  if(c==='KeyB'){ toggleWheel(","  if(giftOpen()){ const i=c.startsWith('Digit')?+c.slice(5)-1:-1, L=giftList(); if(i>=0&&L[i]) takeGift(L[i]); else if(c==='KeyN'){ hideOverlay('gift'); requestLock(); } return; }\n  if(c==='KeyN'&&!anyOverlay()){ openGift(); return; }\n  if(c==='KeyB'){ toggleWheel(")
r("    else if(k==='P') pledge();","    else if(k==='P') pledge();\n    else if(k==='X') dash();")
r("window.addEventListener('mouseup',()=>{ if(BIGMAP.drag){ BIGMAP.drag=null;","window.addEventListener('mouseup',e=>{ const D=BIGMAP.drag; if(D){ const p=px(e), S=MAP_SCALES[BIGMAP.zi]; if(Math.hypot(p[0]-D.p[0],p[1]-D.p[1])<5) setMark(BIGMAP.vx+(p[0]-cv.width/2)*S,BIGMAP.vz+(p[1]-cv.height/2)*S); BIGMAP.drag=null;")
r("  jobMarks(g,toPx,round);\n","  jobMarks(g,toPx,round); pathMarks(g,toPx,round);\n")
r("  // you\n  const [ppx,ppy]=toPx(player.x,player.z);","  pathMarks(g,toPx,false);\n  // you\n  const [ppx,ppy]=toPx(player.x,player.z);")
cut("$('map-hint').textContent=(BIGMAP.realms?","};\n  gb.addEventListener","$('map-hint').textContent=''; ")
r("g.fillStyle='#0e1218'; g.fillRect(0,0,Sz,Sz);\n  if(M.ready)","g.fillStyle='#16130e'; g.fillRect(0,0,Sz,Sz);\n  if(M.ready)")
r("v=(((x>>2)+(y>>2))&1)?3:-3; d[i]=205+v; d[i+1]=193+v; d[i+2]=164+v; d[i+3]=255; }","v=((x*7+y*13)%5)-2; d[i]=25+v; d[i+1]=22+v; d[i+2]=17+v; d[i+3]=255; }")
r("v=((x*7+y*13)%5)-2+((((x>>2)+(y>>2))&1)?2:-2); d[i]=216+v; d[i+1]=204+v; d[i+2]=174+v;","v=((x*7+y*13)%5)-2; d[i]=24+v; d[i+1]=21+v; d[i+2]=16+v;")
r("g.globalAlpha=1; g.fillStyle='#cfe3ea'; g.fillRect(0,0,Sz,Sz);","g.globalAlpha=1; g.fillStyle='#15120d'; g.fillRect(0,0,Sz,Sz);")
r("<span><i style=\"background:#d8ccae;border:1px solid #a89a78\"></i>Not yet found</span>","<span><i style=\"background:#ffd24d;transform:rotate(45deg);border-radius:2px\"></i>Goal</span><span><i style=\"background:#63c7ff;transform:rotate(45deg);border-radius:2px\"></i>Your mark</span>")
r("  if(travelActions(acts)) return acts;\n","  if(travelActions(acts)) return acts;\n  chestActions(acts);\n")

# ---------- the glass ----------
cut("function buildHotbar(){","function renderRes(){","""const RESUP={};
const MENUS=[['B','Build','<path d="M3 5l5-3 7 6-3 3 9 9-2 2-9-9-2 2z" fill="currentColor"/>',()=>toggleWheel('land')],['C','Craft','<path d="M4 9h13c3 0 4-2 4-4-3 1-4 0-6 0H4zM7 9l-1 5h10l-1-5M8 14l-2 6h10l-2-6z" fill="currentColor"/>',()=>toggleWheel('craft')],['K','Realm','<path d="M3 21V10l4 2V7l5-4 5 4v5l4-2v11h-7v-5h-4v5z" fill="currentColor"/>',()=>toggleOverlay('colony')],['R','Kingdoms','<path d="M5 22V3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M7 4h13l-4 4 4 5H7z" fill="currentColor"/>',()=>toggleOverlay('realm')],['M','Map','<path d="M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3z" fill="currentColor"/><path d="M8 3v15M16 6v15" stroke="#0c0a07" stroke-width="1.6"/>',()=>toggleOverlay('mapview')],['H','Guide','<path d="M4 3h7c1 0 1 1 1 1s0-1 1-1h7v16h-7l-1 1-1-1H4z" fill="currentColor"/><path d="M12 5v14" stroke="#0c0a07" stroke-width="1.6"/>',()=>toggleOverlay('guide')]];
$('menubar').innerHTML=MENUS.map((m,i)=>'<button data-m="'+i+'" title="'+m[1]+'" aria-label="'+m[1]+'"><svg viewBox="0 0 24 24">'+m[2]+'</svg><span>'+m[0]+'</span></button>').join('');
$('menubar').querySelectorAll('[data-m]').forEach(b=>b.addEventListener('mousedown',e=>{ e.stopPropagation(); e.preventDefault(); if(running&&!anyOverlay()) MENUS[+b.dataset.m][3](); }));
$('giftbtn').addEventListener('mousedown',e=>{ e.stopPropagation(); e.preventDefault(); openGift(); });
function buildHotbar(){
  const hb=$('hotbar'); if(!player) return;
  let html=TOOLS.map((it,i)=>{ const have=it==='hand'||inv[it]>0; return '<button class="slot'+(i===player.sel&&!player.build?' sel':'')+(have?'':' off')+'" data-i="'+i+'" title="'+TOOL_NAME[it]+'"><span class="k">'+(i+1)+'</span>'+ICONS[it]+'</button>'; }).join('');
  if(inv.gear) html+='<span class="slot" title="Climbing Gear">'+ICONS.gear+'</span>';
  if(inv.glider) html+='<span class="slot" title="Paraglider">'+ICONS.glider+'</span>';
  if(player.build) html+='<button class="slot wide sel" id="hb-build">'+(ICONS[player.build]||'')+'<span>'+ALLB.find(b=>b.id===player.build).name+'</span></button>';
  hb.innerHTML=html;
  hb.querySelectorAll('.slot[data-i]').forEach(b=>b.addEventListener('mousedown',e=>{ e.stopPropagation(); player.sel=+b.dataset.i; player.build=null; buildHotbar(); }));
  if(player.build) $('hb-build').addEventListener('mousedown',e=>{ e.stopPropagation(); toggleWheel(WORK_IDS.has(player.build)?'work':'land'); });
}
""")
r("$('res').innerHTML=RES.filter(r=>r==='wood'||r==='stone'||r==='iron'||(inv[r]||0)>0).map(r=>'<span title=\"'+RES_NAME[r]+'\"><i style=\"background:'+RES_COL[r]+'\"></i>'+(inv[r]||0)+'</span>').join('');","const now=performance.now(); $('res').innerHTML=RES.concat('fish').filter(r=>r==='wood'||r==='stone'||r==='coins'||(inv[r]||0)>0).map(r=>'<span class=\"r'+(now-(RESUP[r]||-1e9)<160?' up':'')+'\" title=\"'+RES_NAME[r]+'\">'+resIc(r)+(inv[r]||0)+'</span>').join('');")
cut("  if(notesList.length>5) notesList.length=5;\n  drawNotes();","const floats=[];","""  if(notesList.length>4) notesList.length=4;
  drawNotes();
}
let NOTE_K='';
function drawNotes(){
  const now=performance.now(), life=n=>n.big?8500:6500;
  notesList=notesList.filter(n=>now-n.t<life(n));
  const k=notesList.map(n=>n.t).join('|'); if(k!==NOTE_K){ const had=new Set(NOTE_K.split('|')); NOTE_K=k; $('notes').innerHTML=notesList.map(n=>'<div class="'+(had.has(String(n.t))?'':'new')+'" style="--c:'+n.color+'">'+esc(n.text)+'</div>').join(''); }
  const els=$('notes').children; notesList.forEach((n,i)=>{ if(els[i]) els[i].style.opacity=Math.min(1,(life(n)-(now-n.t))/900).toFixed(2); });
}
""")
cut("  $('c-season').textContent=SEASONS[SB.s];","  const set=(id,v)=>","""  $('c-season').textContent=SEASONS[SB.s]; $('c-sub').textContent='Day '+(Math.floor(time)+1);
  const h=hourNow(), hh=Math.floor(h), mm=Math.floor((h-hh)*60);
  $('c-ic').textContent=weather.kind==='rain'?'🌧':weather.kind==='snow'?'🌨':nightAmount()>0.5?'🌙':'☀️';
  $('c-time').innerHTML=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+(timeSpeed>1?' <span class="speed">'+timeSpeed+'×</span>':'');
""")
r("const set=(id,v)=>{ $('b-'+id).style.width=clamp(v,0,100)+'%';","const set=(id,v)=>{ const w=clamp(v,0,100)+'%', b=$('b-'+id); b.style.width=w; $('g-'+id).style.width=w; b.parentNode.parentNode.classList.toggle('low',v<25);")
r("'<br><span class=\"muted\">Unclaimed · '+Math.round(player.y)+' m above the sea</span>'; }","'<br><span class=\"muted\">Unclaimed</span>'; }")
r("    } else tg.innerHTML='';\n  }","    } else tg.innerHTML='';\n    $('cross').classList.toggle('on',!!t);\n  }")
r("hint='Hold left click on a tree';   // (v174: the goal itself is in the starter row under the clock)","hint='';")
r("hint='You are freezing. Stand by a fire.';","hint='🔥 Find a fire';")
r("else if(player.food<25) hint='You are starving. Press F to eat.';","else if(player.food<25) lines.push('<div class=\"card\"><kbd>F</kbd> Eat</div>');")
r("hint='Too steep to walk up. Find a path winding up the mountain, or craft Climbing Gear (C) to clamber up slowly.';","hint='Too steep';")
r("  starterTick();\n  drawNotes();\n}","  drawNotes();\n}")
r("['guide','realm','colony','mapview','town','court'].some(id=>!$(id).hidden), hud=$('hud');","['guide','realm','colony','mapview','town','court','wheel','gift'].some(id=>!$(id).hidden), hud=$('hud');")

# ---------- building ----------
cut("function renderWheel(){","function stanceOf(f){","""const WSEC={land:[['Fire',['torch','campfire','woodstore','gaswell','windmill']],['Home',['hut','roost']],['Walls',['wall','stonewall','block_wood','block_stone']],['Siege',['ladder','ram','trebuchet']]],
  work:[['Gather',['lumber','mine','cavemine','claypit','farm','icecut']],['Make',['sawmill','kiln','watermill','forge','mint']],['People',['market','school','healer','yard','barracks']]],
  craft:[['Tools',['hatchet','pickaxe','shovel','sword','gear','glider']],['Food',['cook','bread','stew']],['People',['levy']]]};
const WNAME={land:'Land',work:'Work',craft:'Craft'};
function renderWheel(){
  if($('wheel').hidden) return;
  for(const t of ['land','work','craft']) $('tab-'+t).classList.toggle('on',wheelTab===t);
  const all=wheelTab==='land'?BUILD:wheelTab==='work'?WORK:CRAFT, box=$('w-items'), top=box.scrollTop; box.innerHTML=''; $('w-info').innerHTML='';
  const col=player.fac?facById[player.fac].color:'#ffd24d', ruler=!!player.fac&&playerRules();
  if(wheelTab==='work'&&!ruler) $('w-info').innerHTML='<b>'+resIc('wood')+'</b>Needs a realm';
  for(const [name,ids] of WSEC[wheelTab]){ const hd=document.createElement('div'); hd.className='sec'; hd.textContent=name; box.appendChild(hd);
    for(const id of ids){ const it=all.find(q=>q.id===id); if(!it) continue;
      let lock=lockReason(it); if(lock==='Found or rule a realm first') lock='-'; if(!lock&&it.tech&&!colony.tech[it.tech]) lock=TECHS.find(t=>t.id===it.tech).name;
      const owned=it.tool&&inv[it.id]>0, cost=wheelTab==='craft'?it.cost:effCost(it.cost), can=!owned&&!lock&&hasCost(cost), b=document.createElement('button'); b.className='witem'+(owned?' owned':''); b.id='w-'+it.id; b.style.color=col; b.disabled=!can;
      b.innerHTML=(ICONS[it.id]||'')+'<span style="color:#fff">'+esc(it.name)+'</span>'+(owned?'<span class="ok">✓</span>':'')+(owned?'':lock&&lock!=='-'?'<span class="lock">🔒 '+esc(lock.replace('Research ',''))+'</span>':'<span class="cost">'+costChips(cost)+'</span>');
      const info=()=>{ $('w-info').innerHTML='<b>'+esc(it.name)+'</b>'+esc(it.desc.split('. ')[0].replace(/\\.$/,''))+(it.needs?' · '+({fire:'🔥 at a fire',anvil:'⚒ at an anvil',bench:'🪚 at a workbench',land:'on your land'})[it.needs]:''); };
      b.addEventListener('mouseenter',info); b.addEventListener('focus',info);
      b.addEventListener('click',()=>{ if(wheelTab!=='craft'){ player.build=it.id; hideOverlay('wheel'); buildHotbar(); requestLock(); } else craft(it); });
      box.appendChild(b); } }
  box.scrollTop=top;
}
""")

# ---------- the Realm panel ----------
r("let ptab='colony';","let ptab='path';")
r("  const rules=player.fac&&playerRules();\n  if(ptab==='skills'){\n    h+='<p class=\"small\" style=\"margin:0\">Your own skills grow as you use them.</p><div class=\"cards\">';","  const rules=player.fac&&playerRules();\n  if(ptab==='path'){ body.innerHTML=pathPage(); return; }\n  if(ptab==='skills'){\n    h+='<div class=\"cards\">';")
r("body.innerHTML='<p class=\"muted\" style=\"margin:0;line-height:1.5\">Colonies belong to rulers. Light a torch to found your own realm, or win the crown of a kingdom, and your people, workplaces, research and trade will be managed here.</p>'; return; }","body.innerHTML='<p class=\"muted\" style=\"margin:0\">Nothing</p>'; return; }")
r("'</div><div class=\"meta\">Houses bring villagers (needs a Town Square). Workers take open jobs on their own. They eat bread, meat, grain or berries from your stores.</div></div>';","'</div></div>';")
r("h+='<h3>Colony strength</h3><div class=\"cards\">';","h+='<h3>Strength</h3><div class=\"cards\">';")
r("h+='<p class=\"small\" style=\"margin:0\">None yet. Open the Work tab of the build wheel (B).</p>';","h+='<p class=\"small\" style=\"margin:0\">Nothing</p>';")
r("Build a Market (Work tab of the build wheel) to trade and hire workers.","Needs a Market")
r("Raise Trade to level 1 in the Colony tab to open your market.","Needs Trade 1")
r("No kingdom at peace with you will trade right now.","Nothing")
r("const costHtml=cost=>Object.keys(cost).map(k=>'<span class=\"'+((inv[k]||0)<cost[k]?'short':'')+'\">'+cost[k]+' '+RES_NAME[k].toLowerCase()+'</span>').join(', ');","const costHtml=cost=>costChips(cost);")
r("'<div class=\"meta\">Next level: '+costHtml(next)+(hb?'':'<br>Needs a '+WORK.find(w=>w.id===st.building).name)+'</div>","'<div class=\"meta\">'+costHtml(next)+(hb?'':'<br>Needs a '+WORK.find(w=>w.id===st.building).name)+'</div>")

# ---------- kingdoms ----------
r("p.textContent=!player.fac?'You belong to no kingdom. Stand on a kingdom’s land and press P to swear yourself as a Citizen, light a torch to found your own realm, or relight an abandoned tower.':playerRules()?'You rule '+facById[player.fac].name+'. Its wars are yours to declare and end.':'You are sworn to '+facById[player.fac].name+'. Rise from Citizen to Soldier, Knight, Lord and Heir by bringing resources to their capital, feeding their fires and fighting their enemies. To leave them, use the button below or press P twice: you lose half your standing with them.';\n    body.appendChild(p);","p.textContent=!player.fac?'':playerRules()?'You rule '+facById[player.fac].name:'Sworn to '+facById[player.fac].name;\n    if(p.textContent) body.appendChild(p);")
cut("      p.innerHTML='👑 <b style=","body.appendChild(p); } }\n  const list=","      p.innerHTML='👑 <b style=\"color:'+PR[0].f.color+'\">'+esc(PR[0].f.name)+'</b>'+(mi>0?' · you stand '+(mi+1)+(mi===1?'nd':mi===2?'rd':'th')+' of '+PR.length:mi===0?' · the crown is yours':''); ")
r("  const list=document.createElement('div'); list.className='factions';\n","  const list=document.createElement('div'); list.className='factions'; const topP=Math.max(1,...factions.map(f=>powerOf(f)||0));\n")
cut("    row.innerHTML='<div class=\"swatch\" style=\"background:'+f.color+'\"></div><div><h3>'+esc(f.name)+'</h3>'+pr+","    if(playerRules()&&f.id!==player.fac&&!f.fallen){","""    const garr=Math.round(f.garrison||0);
    row.innerHTML='<div class="swatch" style="background:'+f.color+'"></div><div><h3>'+esc(f.name)+'<span class="stance '+st[0]+'">'+st[1]+'</span></h3>'+pr+(f.fallen?'':'<div class="fstat"><span title="Power">⚡ '+powerOf(f)+'</span><span title="Fires">🔥 '+own.length+'</span><span title="Soldiers">⚔ '+(nu+garr)+'</span>'+(capT?'<span title="Seat">🏰 <small>'+TIERS[capT.tier].name+'</small></span>':'')+'</div><div class="pwr"><i style="width:'+Math.max(2,powerOf(f)/topP*100).toFixed(1)+'%;background:'+f.color+'"></i></div>')+rank+'<div class="fac-actions main"></div></div>';
    const more=document.createElement('details'), sum=document.createElement('summary'); sum.textContent='More'; more.appendChild(sum); more.addEventListener('toggle',()=>{ if(more.open) RLM.open.add(f.id); else RLM.open.delete(f.id); }); more.open=RLM.open.has(f.id);
    if(f.stock&&!f.fallen&&!rulesFac(f.id)){ const e=document.createElement('div'); e.className='meta'; e.style.marginTop='6px'; e.textContent=econLine(f); more.appendChild(e); }
""")
r("function renderRealm(){\n","const RLM={open:new Set()};\nfunction renderRealm(){\n")
r("b2.className=\"btn\"; b2.textContent=\"Propose alliance\"; b2.disabled=f.lastOffer===Math.floor(time); b2.onclick=()=>proposeAlliance(f); act.prepend(b2); }","b2.className=\"btn\"; b2.textContent=\"🤝 Ally · \"+Math.round(allyChance(f)*100)+\"%\"; b2.disabled=f.lastOffer===Math.floor(time); b2.onclick=()=>proposeAlliance(f); const b3=document.createElement(\"button\"); b3.className=\"btn\"; b3.innerHTML=\"🎁 Gift \"+costChips({coins:GIFT_COST}); b3.disabled=(inv.coins||0)<GIFT_COST||good(f)>=100; b3.onclick=()=>sendGift(f); act.prepend(b3); act.prepend(b2); }\n      else if(allied(player.fac,f.id)){ const e=document.createElement('span'); e.className='stance sworn'; e.textContent='🤝 Ally'; act.prepend(e); }")
r("ok=Math.random()<(common?0.65:0.2)-f.aggression*0.3+(facTowers(me).length>=facTowers(f.id).length?0.1:0);","ok=Math.random()<allyChance(f);")
r("pacts[relKey(me,f.id)]=1; delete embargo[relKey(me,f.id)];","pacts[relKey(me,f.id)]=1; delete embargo[relKey(me,f.id)]; banner(f.name,'Your ally','chapter'); sfx('quest');")
r("      act.prepend(btn);\n","      act.append(btn);\n")
r("const act=row.querySelector('.fac-actions'),","const act=row.querySelector('.fac-actions.main'),")
r("      row.children[1].appendChild(info);\n      // its dealings","      more.appendChild(info);\n      // its dealings")
r("filter(Boolean).join(' · '); row.children[1].appendChild(dl); }","filter(Boolean).join(' · '); more.appendChild(dl); }")
r("        b.disabled=!ok; b.onclick=()=>runScheme(S,f); box.appendChild(b);\n      }\n      row.children[1].appendChild(box);","        b.disabled=!ok; b.onclick=()=>runScheme(S,f); box.appendChild(b);\n      }\n      more.appendChild(box);")
r("    list.appendChild(row);\n  }\n  body.appendChild(list);","    if(more.children.length>1) row.children[1].appendChild(more);\n    list.appendChild(row);\n  }\n  body.appendChild(list);")
r("<strong style=\"color:var(--bone)\">Wars now raging:</strong> '+(wars.length?esc(wars.join('; ')):'none. The land is at peace, for now.');","<strong style=\"color:var(--bone)\">Wars</strong> '+(wars.length?esc(wars.join(' · ')):'Nothing');")

# ---------- the opening page, starting, saving ----------
cut("  const box=$('saves'); box.innerHTML='';\n  const have=","// ================= main update","""  const box=$('saves'); box.innerHTML='';
  const have=SLOTS.filter(s=>saveCache[s.id]).sort((a,b)=>(saveCache[b.id].savedAt||0)-(saveCache[a.id].savedAt||0));
  $('start').classList.toggle('primary',!have.length);
  have.forEach((s,i)=>{
    const d=saveCache[s.id], lv=d.skills&&d.skills.path&&d.skills.path.l, b=document.createElement('button'); b.className='btn'+(i?'':' primary'); b.id='load-'+s.id;
    b.innerHTML='<span>'+(i?esc(s.name):'Continue')+'</span><small>'+(d.realm?esc(d.realm):'')+(lv?(d.realm?' · ':'')+'Level '+lv:'')+(d.realm||lv?'<br>':'')+ago(d.savedAt)+'</small>';
    b.addEventListener('click',()=>startGame(()=>loadGame(saveCache[s.id]),''));
    box.appendChild(b);
  });
}

""")
r("    note(msg,'#d8ae57',true);\n    cvs.focus(); done(); },40));","    if(msg) note(msg,'#d8ae57',true);\n    cvs.focus(); beginPlay(!msg&&time<0.11); done(); },60));")
r("cam.dist=8; cam.pitch=0.32; },'🌱 Spring · gather wood, then B: light a torch to claim land · H guidebook');","cam.dist=8; cam.pitch=0.32; },'');")
r("$('reroll').addEventListener(","$('title-guide').addEventListener('click',()=>showOverlay('guide'));\n$('reroll').addEventListener(")
r("function requestLock(){ try{","function requestLock(){ if(!$('title').hidden&&$('loading').hidden) return; try{")
r("{ $('save-status').textContent='Saving to Slot 1…'; }","{ $('save-status').textContent='Saving…'; }") if False else None
r("$('save-status').textContent='Saved to '+(SLOTS.find(s=>s.id===id)||{name:'the shared world'}).name+'.';","$('save-status').textContent='Saved';")
r("' You lose your pocket coin and most of what you carried; some of your troops scatter. Coin in the bank is safe.'","''")

# ---------- frames ----------
r("function render(dt){ rtMark();\n","function render(dt){ rtMark(); introTick(dt);\n")
r("drawMap(minimap,$('mini'),true); if(!$('mapview').hidden) bigMapFrame($('bigmap')); updateHUD(dt); } rtMark('hud');","drawMap(minimap,$('mini'),true); if(!$('mapview').hidden) bigMapFrame($('bigmap')); updateHUD(dt); pathFrame(dt); } rtMark('hud');")
r("  updateParts(dt); hitTick(dt); snowTick();","  updateParts(dt); hitTick(dt); snowTick(); meadowTick(dt); moteTick(dt);")
r("  if(running&&(!paused||net.active)) update(dt);\n  if(net.active) mpTick(dt);\n  render(dt);","  if(running&&(!paused||net.active)&&!(giftOpen()&&!net.active)) update(dt);\n  if(net.active) mpTick(dt);\n  render(dt);")
r("    rigFlash(R,player.hurt>0.23);","    if(player.dash>0||player.leanK>0.01){ const on=player.dash>0?1:0; player.leanK=(player.leanK||0)+(on-(player.leanK||0))*Math.min(1,dt*18); R.g.rotation.order='YXZ'; R.g.rotation.x=(player.dashBack?-0.34:0.5)*player.leanK; R.g.position.y-=0.12*player.leanK; } else if(R.g.rotation.x!==0){ R.g.rotation.x=0; player.leanK=0; }\n    rigFlash(R,player.hurt>0.23);")
r("const fov=62+10*FPK*FPK*(3-2*FPK);","FOVK+=(((running&&player&&player.dash>0)?6:(running&&player&&player.moving&&(keys.ShiftLeft||keys.ShiftRight)&&!player.indoors)?4.5:0)-FOVK)*Math.min(1,(dt||0.016)*6); const fov=62+10*FPK*FPK*(3-2*FPK)+FOVK;")
r("let last=performance.now(), mapFrameN=0;","let last=performance.now(), mapFrameN=0;")
r("const clockStart=performance.now();\n","const clockStart=performance.now();\nlet FOVK=0;\n")

# ---------- sounds ----------
r("    case 'crackle': sNoise('highpass'","""    case 'quest': [659,784,988].forEach((f,i)=>{ sTone('triangle',f,f,0.34,0.085*v,i*0.085); sTone('sine',f*2,f*2,0.3,0.03*v,i*0.085); }); break;
    case 'level': [523,659,784,1047].forEach((f,i)=>{ sTone('triangle',f,f,0.5,0.1*v,i*0.1); sTone('sine',f*1.5,f*1.5,0.5,0.035*v,i*0.1); }); sNoise('highpass',5200,0.7,0.04*v,0.7,0.3); break;
    case 'crit': sTone('triangle',420*r,90,0.16,0.3*v); sNoise('bandpass',1900*r,0.1,0.22*v,1.2); sTone('sine',1568,2093,0.2,0.05*v,0.02); break;
    case 'dash': sNoise('bandpass',900*r,0.17,0.13*v,0.8); sNoise('highpass',2600,0.1,0.05*v,0.8,0.03); break;
    case 'chest': sFilt('sawtooth',105,190,0.34,0.05*v,'bandpass',700,5,0,[21,14]); sTone('triangle',160,90,0.12,0.18*v,0.3); [1047,1319,1568,2093].forEach((f,i)=>sTone('sine',f,f,0.4,0.055*v,0.34+i*0.07)); break;
    case 'build': sTone('triangle',210*r,120,0.1,0.26*v); sNoise('bandpass',1000*r,0.07,0.16*v,1.2); sTone('triangle',260*r,150,0.09,0.2*v,0.11); break;
    case 'crackle': sNoise('highpass'""")

# ---------- pictures: richer light and colour ----------
r("const LOOK={sun:0.95,","const LOOK={sun:1.04,")
r("hiT:[1.03,1,0.94],shT:[0.93,0.95,1.06],sat:1.0,bloom:0.26,","hiT:[1.04,1.005,0.93],shT:[0.9,0.95,1.08],sat:1.14,bloom:0.28,")

# ---------- guide ----------
r("  <p class=\"tip\">Tip: if you die you keep half of what you carried and wake by your nearest fire.</p>`},","  <p class=\"tip\">If you die you keep some of what you carried and wake by your nearest fire.</p>\n  <h3>The path, levels and gifts</h3>\n  <p>Your goal is at the top left, marked in gold on the compass and the map. Goals, chests, fights and new places all earn renown. Each level brings a gift to choose (<b>N</b>).</p>\n  <h3>Fighting</h3>\n  <p>Every third blow in a row lands heavy. Right click (or <b>X</b>) to dash: nothing can touch you while it lasts.</p>`},\n {id:'friends',name:'Friends',html:()=>`\n  <h3>The shared world</h3>\n  <p>Share this page from claude.ai. Each of you opens it signed in and presses Play with friends. Everyone meets in one world. Light a torch to found your realm, then make peace or war on the Kingdoms page (R). The strongest realm wears the crown.</p>`},")

# ---------- new code ----------
r("// ================= title & boot =================",rd('path.js')+rd('meadow.js')+"$('mdw-toggle').addEventListener('click',()=>{ MDW.on=!MDW.on; try{ localStorage.setItem('realmstead.meadow',MDW.on?'on':'off'); }catch(e){} mdwLabel(); });\nfunction mdwLabel(){ $('mdw-toggle').textContent='Grass: '+(MDW.on?'on':'off'); } mdwLabel();\n\n// ================= title & boot =================")
r("window.realmstead={sfx,","window.realmstead={pth,PT,CHAPTERS,GIFTS,curGoal,openChest,nearChest,chestsNear,renown,levelUp,tally,gift,takeGift,banner,feed,popNum,strike,dash,MDW,INTRO,QUALITY:()=>QUAL,setMark,goalOk,allyChance,sendGift,wheelTo:t=>toggleWheel(t),craftNow:id=>craft(CRAFT.find(c=>c.id===id)),eat,get weather(){return weather;},sfx,") if False else r("window.realmstead={sfx,","window.realmstead={pth,PT,CHAPTERS,GIFTS,curGoal,openChest,nearChest,chestsNear,renown,levelUp,tally,gift,takeGift,banner,feed,popNum,strike,dash,MDW,INTRO,setMark,goalOk,allyChance,sendGift,craftNow:id=>craft(CRAFT.find(c=>c.id===id)),sfx,")

r("' far realms on the horizon · R for the Kingdoms page'","' far realms on the horizon'")
# one fault in one frame no longer stops the world for good
r("  qualityTick(now-last); const dt=Math.min(0.05,(now-last)/1000); last=now;\n","  qualityTick(now-last); const dt=Math.min(0.05,(now-last)/1000); last=now;\n  try{\n")
r("  render(dt);\n  requestAnimationFrame(frame);\n}","  render(dt);\n  }catch(e){ if(FAULTS++<5) console.error(e); }\n  requestAnimationFrame(frame);\n}\nlet FAULTS=0;")
# ---------- the title's view, and a horizon with no seam ----------
r("  else { cam.yaw+=dt*0.03; cam.pitch=0.3; cam.dist=110; target=new THREE.Vector3(spawnPt.x,groundAt(spawnPt.x,spawnPt.z)+14,spawnPt.z); }","  else target=titleView(dt);")
r("  const focusX=running?player.x:spawnPt.x, focusZ=running?player.z:spawnPt.z;\n  streamChunks(","  const focusX=running?player.x:TV.fx, focusZ=running?player.z:TV.fz;\n  streamChunks(")
r("function hourNow(){ return ((time%1)*24+6)%24; }","function hourNow(){ return (((running?time:0.385)%1)*24+6)%24; }")
r("vec3 c=mix(hor,top,pow(h,0.5)); if(vP.y<0.0) c=hor*0.92;',","vec3 c=mix(hor,top,(sqrt(h+0.004)-0.0632)/0.9388); c*=mix(0.92,1.0,smoothstep(-0.3,0.02,vP.y));',")
# ---------- winter: calmer colour, soft flakes ----------
r("U.sat.value=lerp(0.94,LOOK.sat,dl);","U.sat.value=lerp(0.94,SB.s===3?0.9:LOOK.sat,dl);")
r("const wMat=new THREE.PointsMaterial({size:0.12,color:0xc9d6e0,transparent:true,opacity:0.7,depthWrite:false});","const flakeTex=(()=>{ const c=document.createElement('canvas'); c.width=c.height=32; const g=c.getContext('2d'), q=g.createRadialGradient(16,16,1,16,16,15); q.addColorStop(0,'rgba(255,255,255,1)'); q.addColorStop(0.45,'rgba(255,255,255,.85)'); q.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=q; g.fillRect(0,0,32,32); return new THREE.CanvasTexture(c); })();\nconst wMat=new THREE.PointsMaterial({size:0.12,color:0xc9d6e0,map:flakeTex,transparent:true,opacity:0.7,depthWrite:false});")
r("'Swear yourself as a Citizen of '+facById[o].name","'Join '+facById[o].name")
r("'Swear back to '+facById[o].name+' · your standing: '+Math.floor(facById[o].standing||0)","'Return to '+facById[o].name")
# ---------- town screens ----------
r("'<span class=\"mut\">visit other towns</span>'","'<span class=\"mut\">–</span>'")
r("animalName({kind:kd,v:0})+(j.n>1?'s':'')","(j.n>1?(animalName({kind:kd,v:0})+'s').replace(/wolfs$/,'wolves').replace(/deers$/,'deer'):animalName({kind:kd,v:0}))")
