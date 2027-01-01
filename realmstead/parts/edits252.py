# One part of a frame that fails does not stop the rest. Until now the whole frame stood in one try: a garden bed whose town had just grown threw in each frame, and nothing that comes after
# it was done any more, the picture itself included, until one loaded the page anew. Each part runs on its own now (fauRun), what fails is counted by its name, and the half-minute report
# tells it (er: which part, where in it, what, how often; code's own words, nothing of the player's).
import re
r("let FAULTS=0;\n","""let FAULTS=0;
const FAU={m:new Map(),n:0};
function fault(e,n){ FAULTS++; const w=(/\\n\\s*at (?:async )?([\\w$.]+)/.exec(e&&e.stack||'')||[])[1]||'', k=n+(w&&w!==n?'>'+w:''), q=FAU.m.get(k); if(q) q[0]++; else if(FAU.m.size<12) FAU.m.set(k,[1,String(e&&e.message||e).slice(0,80)]); if(FAU.n++<8) console.error(e); }
function fauRun(f,a,b,c){ try{ f(a,b,c); }catch(e){ fault(e,f.name); } }
// what failed in the last half minute, the most frequent first; then counted anew
function fauSay(){ if(!FAU.m.size) return 0; const L=[...FAU.m].sort((a,b)=>b[1][0]-a[1][0]).slice(0,3).map(([k,q])=>k+' '+q[1]+' x'+q[0]); FAU.m.clear(); return L.join('; ').slice(0,300); }
""")
r("  }catch(e){ if(FAULTS++<5) console.error(e); }","  }catch(e){ fault(e,'frame'); }")
r("gpu:perfGpu(),","gpu:perfGpu(),er:fauSay(),")
def _guard(fn,names):
    global s
    i=s.index('\nfunction '+fn+'(')+1; m=re.compile(r'\n(?:async )?(?:function|const|let|var|class|//|/\*)[ *]').search(s,i+5); b=s[i:m.start()]; left=[]
    for n in names.split():
        b,k=re.subn(r'(?<![=(,!&|?:] )(?<!return )(?<!function )(?<!yield )(?<!new )(?<![\w.$=(,!&|?:])'+n+r'\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\);',lambda q:'fauRun('+n+(','+q.group(1) if q.group(1).strip() else '')+');',b)
        if not k: left.append(n)
    assert not left,('not a step of '+fn,left); s=s[:i]+b+s[m.start():]
_guard('render','''introTick furnTick winsTick wellTick doorsDraw bedsTick stkTick stumpTick brewTick farForest streamChunks objWantStep growStep towerJobsTick envoyTick guestRoadTick meshJobsTick townBannerTick
 signpostTick platesTick cityDetailTick fishingTick processRoads processCaravans discTick mapPrewarm cullChunks farFolk rigShadows blobTick gateTick farLandTick updateFade updateClouds flowTick flagsTick lanternTick
 lampTick pileStep embersTick caves23Tick bridgesTick handsTick pplPick vculFrame lendDraw crowdSend wagsTick beastsTick rideTick tracksTick setDraw blockGhostTick hitTick snowTick meadowTick moteTick
 smokeTick cloudTick seenTick sendTick renderFrame bmDraw wrFrame bigMapFrame aimTick pathFrame''')
def _may(fn,names):   # the steps of pieces that came later: each only if it is called there
    i=s.index('\nfunction '+fn+'(')+1; b=s[i:re.compile(r'\n(?:async )?(?:function|const|let|var|class|//|/\*)[ *]').search(s,i+5).start()]
    _guard(fn,' '.join(n for n in names.split() if re.search(r'(?<![\w.$])'+n+r'\(',b)))
_may('render','bankBars hstTick flwTick blpFrame blpCut'); _may('update','mndTick plmTick fkpTick')
_guard('update','''dryTick turnTick fuelTick aidTick soldierAI villagerAI citizenAI caravanAI dragonAI animalAI trodStep navTick trodTick swrStep rseTick dbtStep sepPass armyTick armyJobs appearStep folkStep dayTick
 streetTick ctrTick talkTick armyEngFrame doorsTick moraleTick workTick travelTick farTick sndTick pouchTick stableTick tthTick respawnTick powerTick guestJobs bankTick jobsTick dbtHunts''')
# a square of raked earth whose town has just been laid out anew has no bed left in it: look again what is there, rather than read the first of none
r("D.sj={k:n[0],c:n[1],L,g:bedSoilGen(q),x:q[0].x,z:q[0].z}; }","if(!q.length){ D.S.clear(); D.dirty=true; D.t=0; return; } D.sj={k:n[0],c:n[1],L,g:bedSoilGen(q),x:q[0].x,z:q[0].z}; }")
print('steady: each part of a frame on its own')
