# edits10: what playing it over and over turned up

# (online) a ruler whose line drops for a moment is not away: the troops go to stand guard at the fire only after ten
# seconds without them, so patchy wifi no longer sends them out and back with a "While you were away…" each time
r("""function absentTick(){
  if(!net.active||!net.isHost) return;
  for(const F of factions){ if(F.fallen||!isFounded(F)||!F.ruler||F.ruler==='ai') continue; if(rulerHere(F)) recallReserves(F); else postReserves(F); }
}""","""const AWAY_GRACE=10000, awaySince=new Map();
function absentTick(){
  if(!net.active||!net.isHost) return;
  const now=performance.now();
  for(const F of factions){ if(F.fallen||!isFounded(F)||!F.ruler||F.ruler==='ai') continue;
    if(rulerHere(F)){ awaySince.delete(F.id); recallReserves(F); }
    else { if(!awaySince.has(F.id)) awaySince.set(F.id,now); if(now-awaySince.get(F.id)>=AWAY_GRACE) postReserves(F); } }
}""")

# (found on the live site) a picture or the animals that fail to come are asked for again, four times over about fifteen
# seconds: once, the moment after a deploy, one picture came back 404 and that whole session played on flat ground
r("""  const pic=u=>fetch('art/'+u).then(r=>{ if(!r.ok) throw new Error(u+' '+r.status); return r.blob(); }).then(b=>createImageBitmap(b)).then(b=>{ ART.n++; artBar(); return b; });""",
  """  const pic=u=>artGet(u,r=>r.blob()).then(b=>createImageBitmap(b)).then(b=>{ ART.n++; artBar(); return b; });""")
r("""function artLoad(){""","""// a file of the art, asked for again after 1.5, 3, 4.5 and 6 s if it does not come (a new query each time, so nothing
// on the way hands back the failure again)
function artGet(u,take,k=0){
  return fetch('art/'+u+(k?'?again='+k:'')).then(r=>{ if(!r.ok) throw new Error(u+' '+r.status); return take(r); })
    .catch(e=>{ if(k>=4) throw e; return new Promise(ok=>setTimeout(ok,1500*(k+1))).then(()=>artGet(u,take,k+1)); });
}
function artLoad(){""")
r("""const beastFetch=()=>fetch('art/beasts.json').then(r=>r.json()).then(j=>{""","""const beastFetch=()=>artGet('beasts.json',r=>r.json()).then(j=>{""")
