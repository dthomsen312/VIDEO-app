# THE LOWR ABOVE YOU. The owner (23 December): "constant tycoon progression. Somebody can go from one thing to the next ... they should
# never feel stumped"; (26 December): "a lot of social mobility and upward mobility".
# Two climbs played from nothing stood still at the goal "Outgrow <the weakest realm>": it had 105 power when the world began, 187 when they came to it
# after half an hour with 130, and grew as fast as they did (seed 4242); in another world the Dominion takes it on the fourth day and
# the next weakest has 337. So: the weakest of the game's own realms waits while every ruler is still behind it (it raises, founds,
# builds and recruits nothing past 150 power, or 1.3 times the smallest ruler's), no realm of the game takes its capital meanwhile,
# the goal asks for 200 power at most, and shows in three small signs what makes a realm strong. And what a ruler invests in their
# work sites counts: two for each level of tools, carts, shift and foreman.
r("const powerOf=f=>!f?0:net.guest()", '''// the lowest rung: the weakest of the game's own realms (f, its power lo) and the smallest realm somebody rules (hu, 0 with none), looked at as the realms' affairs are gone through
const LOWR={f:null,lo:0,hu:0};
function lowrLook(){ let lo=1e9, hu=1e9; LOWR.f=null; for(const f of factions){ if(f.fallen||f.id==='outlaws') continue; const p=realmPower(f); if(!p) continue; if(humanRealm(f)) hu=Math.min(hu,p); else if(f.ruler==='ai'&&p<lo){ lo=p; LOWR.f=f; } } LOWR.lo=lo; LOWR.hu=hu<1e9?hu:0; }
const lowrWaits=f=>LOWR.f===f&&LOWR.lo>=Math.max(150,LOWR.hu*1.3), lowrKept=id=>!!LOWR.f&&LOWR.f.id===id&&LOWR.hu<LOWR.lo;
const powerOf=f=>!f?0:net.guest()''')
r("if(s.fac===f.id&&s.type!=='tower') p+=s.type==='barracks'?12:WORK_IDS.has(s.type)?5:2;",
  "if(s.fac===f.id&&s.type!=='tower'){ p+=s.type==='barracks'?12:WORK_IDS.has(s.type)?5:2; const v=s.iv; if(v) p+=2*((v.t|0)+(v.c|0)+(v.h|0)+(v.f|0)); }")
r('''function econTick(){
  for(const f of factions){''', '''function econTick(){ lowrLook();
  for(const f of factions){''')
r("for(const t of towers){ if(!t.fac||!atWar(f.id,t.fac)) continue;\n        let o=null,od=900;", "for(const t of towers){ if(!t.fac||!atWar(f.id,t.fac)||t.isCapital&&lowrKept(t.fac)) continue;\n        let o=null,od=900;")
r("    // soldiers need grain and iron; upgrades need real building materials\n", "    if(lowrWaits(f)) continue;   // (edits199)\n    // soldiers need grain and iron; upgrades need real building materials\n")
r("else if(vill.length>=cap-1&&huts<6&&Math.random()<0.12)", "else if(vill.length>=cap-1&&huts<6&&!lowrWaits(F)&&Math.random()<0.12)")
r("  if(vill.some(m=>!m.job)&&works.length<14&&Math.random()<0.3) aiBuildWork(F,works);", "  if(lowrWaits(F)) return;\n  if(vill.some(m=>!m.job)&&works.length<14&&Math.random()<0.3) aiBuildWork(F,works);")
r('''function realmsGrow(day){
  for(const f of factions){
    if(f.fallen||f.id===player.fac&&playerRules()) continue;''', '''function realmsGrow(day){ lowrLook();
  for(const f of factions){
    if(f.fallen||f.id===player.fac&&playerRules()||humanRealm(f)||lowrWaits(f)) continue;''')
# the goal: a rival within reach, or 200
r("{id:'outgrow',ic:'flag',t:()=>{ const r=nextRival(); return r?'Outgrow '+r.f.name:'Outgrow a rival'; },ok:()=>{ const L=powerRanks(), i=L.findIndex(r=>r.f.id===player.fac); return i>=0&&i<L.length-1; },n:()=>{ const r=nextRival(); return r?r.p:1; },",
  "{id:'outgrow',ic:'flag',t:()=>{ const r=nextRival(); return r&&r.p<=GOAL_TOP?'Outgrow '+r.f.name:'Grow your realm'; },ok:()=>{ const L=powerRanks(), i=L.findIndex(r=>r.f.id===player.fac); return i>=0&&(i<L.length-1||L[i].p>=GOAL_TOP); },n:()=>{ const r=nextRival(); return Math.min(GOAL_TOP,r?r.p:GOAL_TOP); },how:POWER_OF,")
r("n:()=>{ const L=powerRanks(); return L.length?L[0].p:1; },v:()=>powerOf(facById[player.fac]),rw:[300,800]}", "n:()=>{ const L=powerRanks(); return L.length?L[0].p:1; },how:POWER_OF,v:()=>powerOf(facById[player.fac]),rw:[300,800]}")
r("const CHAPTERS=[", "// what makes a realm strong, as realmPower counts it: a soldier, a work site, a fire raised a stage\nconst GOAL_TOP=200, POWER_OF=[['sword','Soldier',2],['hut','Work site',5],['torch','Fire raised',6]];\nconst CHAPTERS=[")
r("(need?'<div class=\"gn\">'+costChips(need,true)+'</div>':'')+'</div><div class=\"gr\">'", "(need?'<div class=\"gn\">'+costChips(need,true)+'</div>':g.how?'<div class=\"gn\">'+g.how.map(q=>'<span class=\"cc\" title=\"'+q[1]+'\"><span class=\"ri\">'+(PIC[q[0]]||GIC[q[0]])+'</span>+'+q[2]+'</span>').join('')+'</div>':'')+'</div><div class=\"gr\">'")
