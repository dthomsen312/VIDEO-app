# edits194: what the wagons still lacked (after the houses, edits188, and the castle's second step, edits189): one of the world's rare finds on a treasure train now and then, a lantern on
# every wagon by night, and people who jog beside them without sliding. The owner, 29 December: "there should be a good chance for cool items in. They're like rare collectibles and stuff
# on those car sometimes very rarely and if there is it surrounded by a lot of guards"; "Lights should emit a colored light"; "make sure that the skeletons underneath the horses and the
# animals and the players kind of make sense, and they contact the ground when they run". The code is in parts/caravan.js, parts/lamps.glsl and parts/rider.js
r("['Jog_Fwd_Loop',2.5]","['Jog_Fwd_Loop',2.4]")
# whoever robs the wagon it stands on has the find
r("  if(m.kind==='caravan'){\n    const by=byPlayer?null:","  if(m.kind==='caravan'){ if(byPlayer&&m.find) findGive(m.find,byPlayer===true?MY_ID:byPlayer);\n    const by=byPlayer?null:")
r("name='Caravan'+(F?' of '+F.name:'')+' · '+cargoText(m.cargo)","name='Caravan'+(F?' of '+F.name:'')+' · '+(m.find?FINDS[m.find].n+' · ':'')+cargoText(m.cargo)")
# a friend's page sees it too
r("m.size==='strong'?2:0,m.lv?m.lv[1]:0]);","m.size==='strong'?2:0,m.lv?m.lv[1]:0,m.find||0]);")
r("pl:Array.isArray(ex)?ex[2]|0:0});","pl:Array.isArray(ex)?ex[2]|0:0,find:Array.isArray(ex)&&casFind(ex[3])?ex[3]:undefined});")

# ---- the troops sent from a War Room gather where there is room: since world version 27 a realm's own buildings stand in the ring between
# the town's wall and the realm's, and 12 m to one side of the hall lay on the town's wall, half the ranks behind it ----
r("""// column faces (else beside or behind it), on dry ground with no other building within 7 m
function wrMuster(s){ const ry=s.ry||0; for(const [lx,lz] of [[0,12],[12,0],[-12,0],[0,-12]]){ const p=rotL(s.x,s.z,ry,lx,lz); if(groundAt(p[0],p[1])>0.6&&!structs.some(o=>o!==s&&Math.hypot(o.x-p[0],o.z-p[1])<7)) return {x:p[0],z:p[1]}; }
  const p=rotL(s.x,s.z,ry,0,12); return {x:p[0],z:p[1]}; }""",
"""// column faces (else beside or behind it), on dry ground with no other building within 7 m: of sixteen places the first with nothing of a
// town in its ranks (3 by 5 m about it) nor between it and the hall, else the one with the least
function wrMuster(s){ const ry=s.ry||0; let best=null, bs=1e9;
  for(const t of [0,4,12,8,2,14,6,10,1,15,3,13,5,11,7,9]){ const p=rotL(s.x,s.z,ry,Math.sin(t*0.3927)*12,Math.cos(t*0.3927)*12); let k=(groundAt(p[0],p[1])>0.6?0:60)+(structs.some(o=>o!==s&&Math.hypot(o.x-p[0],o.z-p[1])<7)?25:0);
    if(wallOn(s.x,s.z,p[0],p[1],s.fac)) k+=30; if(wallOn(p[0],p[1],p[0],p[1],s.fac,4.5)) k+=6;
    for(let i=0;i<=16;i++) if(colsHit(s.x+(p[0]-s.x)*i/16,s.z+(p[1]-s.z)*i/16,0.6)) k+=4;
    for(let i=0;i<8;i++) for(const q of [2.5,4.8]) if(colsHit(p[0]+Math.cos(i*0.7854)*q,p[1]+Math.sin(i*0.7854)*q,0.5)) k++;
    if(k<bs){ bs=k; best=p; } if(!k) break; }
  return {x:best[0],z:best[1]}; }""")
