# edits6: river towns (world version 24), see parts/river24.js and docs/superpowers/specs/2026-12-17-river-towns-design.md
# the world version: new worlds are 24; saves say so, and a save of 24 loads as 24
r("OLD_BIAS=false; GEN=23; fieldGen();","OLD_BIAS=false; GEN=24; fieldGen();")
r("v:GEN>=23?23:","v:GEN>=24?24:GEN>=23?23:")
r("GEN=(d.v||2)>=23?23:","GEN=(d.v||2)>=24?24:(d.v||2)>=23?23:")
# a town saves whether it is a river town (where its river runs is worked out again)
r("gd:c.v23&&c.grid?1:undefined,","gd:c.v23&&c.grid?1:undefined,rv:c.rv24?1:undefined,")
r("{an:cd.an,grid:!!cd.gd}","{an:cd.an,grid:!!cd.gd,rv:!!cd.rv}")
r("c.v23=true; c.grid=!!(o23&&o23.grid);","c.v23=true; c.grid=!!(o23&&o23.grid); if(GEN>=24&&o23&&o23.rv) c.rv24=river24Geo(c.x,c.z,kind,false);")
# its ground: the channel carved through the levelled town, the river's own bed left as it lies beyond
r("    h+=(c.h-h)*w*k;\n","    if(c.rv24){ h=riverFlat24(c,dx,dz,d,h,w*k); continue; }\n    h+=(c.h-h)*w*k;\n")
# its quays, bridge and water gates, laid out after the walls (and drawn with the town)
r('  llap("walls"); yield;','  if(c.rv24) river24Build(c,col);\n  llap("walls"); yield;')
r("    case 'statue': statueParts(B,put,k); break;","    case 'quay': case 'bridge': case 'wgate': riverParts24(o,B,put); break;\n    case 'statue': statueParts(B,put,k); break;")
# (found 17 Dec) a town laid out again as it grows began with the pieces of the last layout still in its list, so each
# stage laid a whole second set of yard pieces over the first: the list starts empty every time
r("Object.assign(c,{_tav:false,decor:[],houses:[],","Object.assign(c,{_tav:false,decor:[],outsk:[],houses:[],")
r("// ================= trails and caravans =================",rd('river24.js')+"\n// ================= trails and caravans =================")
# (for the checks) the river's own workings, from the console
r("world23,plan23,plots23,","world23,plan23,plots23,river24Geo,findRiverSite24,onRiver24,rf24,RIV24,ring24,rawH,cityK,")

# ---- standing on something built over steep ground (a bridge's deck over its causeway, a floor, a wall top) is not
# standing on the slope: no sliding down it, and the ground ahead is a face only where it rises above one's feet
r("  const steepHere=steepAt(player.x,player.z)&&!inv.gear&&!player.riding&&!swimming&&!lowBank;",
  "  const onBuilt=player.standTop>-1e8&&player.standTop>=g0-0.05;\n  const steepHere=steepAt(player.x,player.z)&&!inv.gear&&!player.riding&&!swimming&&!lowBank&&!onBuilt;")
r("    else if(player.riding&&up&&sl>MAX_RIDE){","    else if(player.riding&&up&&sl>MAX_RIDE&&!(onBuilt&&g1<=player.y+0.4)){")
r("g1>player.y-0.3&&faceAhead(player.x,player.z,player.vx,player.vz)","g1>player.y+(onBuilt?0.4:-0.3)&&faceAhead(player.x,player.z,player.vx,player.vz)")
