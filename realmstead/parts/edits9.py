# edits9: teaching through play, the critic's last notes (docs/critique/2026-12-17-critic-playthrough.md, F2, F7, F8)

# (for the playtests) the build and craft menus, opened as the keys open them; the realm's standing stones by name
r("get claimWalls(){ return wallDebug; },","get claimWalls(){ return wallDebug; }, toggleWheel,")
r("""  { const sm=mk(markGeo,wallMat,stones,p=>{ dummy.position.set(p.x,p.y-0.12,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(p.k,p.k,p.k); });
    if(sm){""","""  { const sm=mk(markGeo,wallMat,stones,p=>{ dummy.position.set(p.x,p.y-0.12,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(p.k,p.k,p.k); });
    if(sm){ sm.name='claim-stones';""")

# (F7) the menus grow with you: a build or craft card shows once you have held everything it is made of (the torch
# and the first two tools from the start; every card for a player from before the path). A card's coming is the
# lesson: it is marked in gold the first time the menu shows it. What you have held is counted on your path (saved)
# (a player from before the path is marked once, when the path is first made for their save: PT.old lasts a moment)
r("if(worn<30||!player) return; PT.old=true;","if(worn<30||!player) return; PT.old=true; p.vet=1;")
r("""function renderWheel(){""","""const FIRST_CARDS=new Set(['torch','hatchet','pickaxe']), GOAL_CARD={house:'hut',lumber:'lumber',farm:'farm',school:'school',barracks:'barracks',sword:'sword',cook:'cook'};
function cardShown(it){
  if(pth().vet||FIRST_CARDS.has(it.id)||(it.tool&&inv[it.id]>0)) return true;
  { const G=skills&&curGoal(); if(G&&GOAL_CARD[G.g.id]===it.id) return true; }   // (the card the path is asking for)
  for(const k in it.cost) if(!((inv[k]||0)>0||cnt('got_'+k)>0)) return false;
  return true;
}
function renderWheel(){""")
r("""  for(const [name,ids] of WSEC[wheelTab]){ const hd=document.createElement('div'); hd.className='sec'; hd.textContent=name; box.appendChild(hd);
    for(const id of ids){ const it=all.find(q=>q.id===id); if(!it) continue;""","""  const seenC=skills?(pth().cards||(pth().cards={})):{};
  for(const [name,ids] of WSEC[wheelTab]){ const hd=document.createElement('div'); hd.className='sec'; hd.textContent=name; let shownN=0;
    for(const id of ids){ const it=all.find(q=>q.id===id); if(!it||!cardShown(it)) continue;
      if(!shownN++) box.appendChild(hd);
      const fresh=!pth().vet&&!FIRST_CARDS.has(it.id)&&!seenC[it.id]; seenC[it.id]=1;""")
r("""b.className='witem'+(owned?' owned':'');""","""b.className='witem'+(owned?' owned':'')+(fresh?' new':'');""")
# (F2) the torch says what it is without a hover, until your first is lit
r("""      box.appendChild(b); } }
  box.scrollTop=top;
}""","""      box.appendChild(b); } }
  if(wheelTab==='land'&&!player.fac&&!$('w-info').innerHTML){ const t=BUILD.find(q=>q.id==='torch'); if(t) $('w-info').innerHTML='<b>'+esc(t.name)+'</b>'+esc(t.desc.split('. ')[0].replace(/\\.$/,'')); }
  box.scrollTop=top;
}""")
r(".witem:disabled{opacity:.5;cursor:not-allowed}",".witem:disabled{opacity:.5;cursor:not-allowed}.witem.new{border-color:var(--gold)!important}")

# (F2) the stones round a small realm's edge "read as gravestones": each wears a band of its realm's colour
r("""const markGeo=merge(""","""const markBandGeo=merge([{g:new THREE.CylinderGeometry(0.236,0.25,0.15,5),m:new THREE.Matrix4().makeTranslation(0,0.56,0),c:'#ffffff'}]), BAND_NONE=new THREE.Color('#d8d2c4');
const markGeo=merge(""")
r("""  mk(postGeo,postMat,posts,p=>{""","""  { const bm=mk(markBandGeo,wallMat,stones,p=>{ dummy.position.set(p.x,p.y-0.12,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(p.k,p.k,p.k); });
    if(bm){ bm.name='claim-bands'; stones.forEach((p,i)=>bm.setColorAt(i,tmpC.copy(facById[p.fac]?facById[p.fac].col3:BAND_NONE))); bm.instanceColor.needsUpdate=true; } }
  mk(postGeo,postMat,posts,p=>{""")

# (F8) a hunt's card shows the beast it asks for ("Hunt 3 Wild boars" showed a wolf)
r("const JOB_ICON={","const HUNT_ICON={wolf:'🐺',bear:'🐻',tiger:'🐅',lion:'🦁',snake:'🐍',boar:'🐗'};\nconst JOB_ICON={")
r("    if(j.title) c.jobs.push(j);","    if(j.kind==='hunt'&&HUNT_ICON[j.what]) j.icon=HUNT_ICON[j.what];\n    if(j.title) c.jobs.push(j);")
# (F8) warmth was a blue drop, read as thirst: a thermometer
r("""<path d="M12 2c4 5 7 8 7 12a7 7 0 0 1-14 0c0-3 2-5 3-8 2 1 3 3 3 4 2-2 1-5 1-8z" fill="#5cc0ff"/>""","""<path d="M9.6 4.8a2.4 2.4 0 0 1 4.8 0v8.7a4.6 4.6 0 1 1-4.8 0z" fill="#dff3ff"/><path d="M11.1 7.6h1.8v7.3a2.6 2.6 0 1 1-1.8 0z" fill="#3ba4f0"/>""")
