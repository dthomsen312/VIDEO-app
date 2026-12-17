# edits7: hillside villages (world version 25), see parts/hill25.js
# the world version: new worlds are 25; saves say so, and a save of 25 loads as 25
r("OLD_BIAS=false; GEN=24; fieldGen();","OLD_BIAS=false; GEN=25; fieldGen();")
r("v:GEN>=24?24:","v:GEN>=25?25:GEN>=24?24:")
r("GEN=(d.v||2)>=24?24:","GEN=(d.v||2)>=25?25:(d.v||2)>=24?24:")
# a hillside village saves its slope (the rest is worked out again from it)
r("rv:c.rv24?1:undefined,","rv:c.rv24?1:undefined,hl:c.hl25?[c.hl25.gx,c.hl25.gz]:undefined,")
r("{an:cd.an,grid:!!cd.gd,rv:!!cd.rv}","{an:cd.an,grid:!!cd.gd,rv:!!cd.rv,hl:cd.hl}")
r("if(GEN>=24&&o23&&o23.rv) c.rv24=river24Geo(c.x,c.z,kind,false);","if(GEN>=24&&o23&&o23.rv) c.rv24=river24Geo(c.x,c.z,kind,false); if(GEN>=25&&o23&&o23.hl) hill25(c,o23.hl);")
# its ground: the slope with its terrace, cut back for its homes, eased into the land round it over a skirt measured
# from the slope (not from the height of its middle)
r("    if(c.rv24){ h=riverFlat24(c,dx,dz,d,h,w*k); continue; }\n","    if(c.rv24){ h=riverFlat24(c,dx,dz,d,h,w*k); continue; }\n    if(c.hl25){ h=hillFlat25(c,dx,dz,d,h,w*k); continue; }\n")
r("-c.h)*(rr===20?1.6:1)","-(c.hl25?hillAt25(c,ux*(Rs+rr),uz*(Rs+rr)):c.h))*(rr===20?1.6:1)")
# a home on the hill: level with its street at the door, above the ground inside it
r("y=clamp(gd,y,Math.min(yMax,y+2.4)); }","y=c.hl25?hillFloor25(hs,gd,y):clamp(gd,y,Math.min(yMax,y+2.4)); }")
# a workshop wing or an outside stair on a hillside only where the ground under it lies at the floor or a little below
r("if(paveOne(c,x,z)||Math.abs(groundAt(x,z)-hs.y)>0.6) return false;","const gw=groundAt(x,z)-hs.y; if(paveOne(c,x,z)||Math.abs(gw)>0.6||(c.hl25&&(gw>0.05||gw<-0.3))) return false;",2)
r("// ================= trails and caravans =================",rd('hill25.js')+"\n// ================= trails and caravans =================")
# (for the checks) from the console
r("world23,plan23,plots23,river24Geo,","world23,plan23,plots23,findHillSite25,hillFit25,hillAt25,maxGround25,river24Geo,")
