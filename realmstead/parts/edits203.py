# edits203: full streets, seen from afar (docs/community.md, slice 5; parts/street.js).
r("function clearCities(){\n",rd('street.js')+"function clearCities(){\n")
r("folkStep(); dayTick(dt); ctrTick(dt); talkTick(dt);","folkStep(); dayTick(dt); streetTick(dt); ctrTick(dt); talkTick(dt);")
# names for a town's size; one to a home as far as homes go
r("for(let i=0;i<c.K.folk&&homes.length;i++){ const s=folkSeed(c,i), job=","for(let i=0;i<folkMany(c)&&homes.length;i++){ const s=folkSeed(c,i), job=")
# in a great town those near you are made (streetTick), in a small one everybody
r("c.folkQ={i:0,L:dayNames(c).L,g:0,d:0,D:drillers27(c)","c.folkQ={i:0,L:c.K.folk<26?dayNames(c).L:[],g:0,d:0,D:drillers27(c)")
r("c.folkQ={i:0,L:dayNames(c).L,have:","c.folkQ={i:0,L:c.K.folk<26?dayNames(c).L:[],have:")
r("if(Q.have&&Q.have.has(q.i)||!homes.includes(q.home)) continue;","if(Q.have&&Q.have.has(q.i)||!homes.includes(q.home)||folkGone(c,q)) continue;")
r("c.folk.push(m); dayPlace(m); appearMade(t);\n  }","c.folk.push(m); dayPlace(m); if(Q.near) streetCome(m); appearMade(t);\n  }")
r("{ const t=performance.now(); tavKeeper(c,fac); appearMade(t); }\n  c.folkQ=null;","if(!Q.near){ const t=performance.now(); tavKeeper(c,fac); appearMade(t); }\n  c.folkQ=null;")
# a town's people are made before one can see them, and let go when one no longer can
r("    c.folk=c.folk.filter(m=>!m.dead);\n","    folkDied(c); c.folk=c.folk.filter(m=>!m.dead);\n")
r("if(c.spawned&&(d>c.R+120||c.folkFac!==fac))","if(c.spawned&&(d>c.R+195||c.folkFac!==fac))")
r("if(!c.spawned&&fac&&d<c.R+95)","if(!c.spawned&&fac&&d<c.R+170)")
r("if(Math.hypot(player.x-c.x,player.z-c.z)>c.R+120) continue;\n    folkMore(c)","if(Math.hypot(player.x-c.x,player.z-c.z)>c.R+195) continue;\n    folkMore(c)")
# drawn to 150 m all round (80 m along the streets' two ways before)
r("(m.kind==='citizen'||m.kind==='villager'?Math.abs(ex)+Math.abs(ez)<80:ex*ex+ez*ez<28900)","ex*ex+ez*ez<(m.kind==='citizen'||m.kind==='villager'?22500:28900)")
# townsfolk 45 to 110 m off think every second frame
r("      if(near>110){ if(m.lodS===undefined) m.lodS=(Math.random()*4)|0; m.lodT=(m.lodT||0)+dt; if(m.lodS!==lodF) continue; mdt=Math.min(0.25,m.lodT); m.lodT=0; }",
  "      const lodM=near>110?3:near>45&&m.kind==='citizen'?1:0; if(lodM){ if(m.lodS===undefined) m.lodS=(Math.random()*4)|0; m.lodT=(m.lodT||0)+dt; if((m.lodS&lodM)!==(lodF&lodM)) continue; mdt=Math.min(0.25,m.lodT); m.lodT=0; }")
