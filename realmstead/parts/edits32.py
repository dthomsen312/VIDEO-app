# edits32: snow and the grass, and a town's ground one country's (a walk through the towns, 19 December: "fix things
# that looks weird or off"). Looks only.

# In cold country (taiga, tundra) the ground turns white from 0.45 of the season's snow line (`terrainColor`), but the
# thick grass's tufts were cut only at the season's own line: tufts grew on the snow, coloured as the ground under them,
# white. And a town's ground was coloured point by point by the country under it: a great town straddling green plains and
# the taiga had a corner of snow (with the town's dust, a pale pink) beside green lawns under bare roofs, and out of the
# snow the taiga's pale thaw of spring, whose tufts the grass's shader (it squares the colour) draws nearly white (seed
# 31337, the capital at 35 m in spring: a pale field of white weeds before its west gate). Now a town's open ground and its
# tufts are its own country's, the commonest under it (`townBio`); its ground is snowy when its roofs are (its middle over
# that country's line, `townSnow`, as `snowTick` now has it too), else none of it; and no tuft grows where the ground is snow.
r("""function terrainColor(h,ny,m,r,out,reg,path,px,pz){""",
"""// (edits32) the height over which a point's ground is snow: lower in cold country (as terrainColor and snowTick have it)
function snowLn(b){ return b===B_TAIGA||b===B_TUNDRA||b===B_ICE?SB.snow*0.45:SB.snow; }
// a town's own country: the commonest under it (its ground and its grass are that country's, so it reads as one place)
const TBIO=new WeakMap(), TSNOW=new WeakMap();
function townBio(c){ let b=TBIO.get(c); if(b!==undefined) return b; const R=c.R||40, st=Math.max(10,R/6), n={};
  for(let dx=-R;dx<=R;dx+=st) for(let dz=-R;dz<=R;dz+=st){ if(dx*dx+dz*dz>R*R) continue; const x=c.x+dx, z=c.z+dz, h=groundAt(x,z); if(h<1.5) continue; const k=biomeAt(x,z,h,moistAt(x,z),0); n[k]=(n[k]||0)+1; }
  let bn=-1; for(const k in n) if(n[k]>bn){ bn=n[k]; b=+k; }
  if(b===undefined){ const h=groundAt(c.x,c.z); b=biomeAt(c.x,c.z,h,moistAt(c.x,c.z),0); } TBIO.set(c,b); return b; }
// is a town under snow, its roofs white (its middle over its country's line)? Its ground is snowy only then
function townSnow(c){ let e=TSNOW.get(c); if(!e||e.k!==SB.key){ e={k:SB.key,v:groundAt(c.x,c.z)>snowLn(townBio(c))-2}; TSNOW.set(c,e); } return e.v; }
function terrainColor(h,ny,m,r,out,reg,path,px,pz){""")

# the roofs: snowy as the town's ground is (its own country's line)
r("""const h=groundAt(best.x,best.z), b=biomeAt(best.x,best.z,h,moistAt(best.x,best.z),0), cold=b===B_TAIGA||b===B_TUNDRA||b===B_ICE, line=cold?SB.snow*0.45:SB.snow""",
"""const h=groundAt(best.x,best.z), line=snowLn(townBio(best))""")

# the land's colours: inside a town, its own country, kept under the snow line while its roofs are bare
r("""let th=info[o]; if(th>34&&cityNear.length) for(const cc of cityNear) if((fpx-cc.x)*(fpx-cc.x)+(fpz-cc.z)*(fpz-cc.z)<cc.R*cc.R){ th=34; break; }""",
"""let th=info[o], clr=false, rg=info[o+4]; if(cityNear.length) for(const cc of cityNear) if((fpx-cc.x)*(fpx-cc.x)+(fpz-cc.z)*(fpz-cc.z)<cc.R*cc.R){ if(GEN>=5) rg=townBio(cc); th=Math.min(th,34); if(!townSnow(cc)){ th=Math.min(th,snowLn(rg)-0.01); clr=true; } break; }   // (edits32) a town's ground its own country's, no snow on it while its roofs are bare""")
r("""terrainColor(th,info[o+1],info[o+2],info[o+3],tmpC,info[o+4],isPath,fpx,fpz);""",
"""terrainColor(th,info[o+1],info[o+2],info[o+3],tmpC,rg,isPath,fpx,fpz);""")
r("""gv=isPath?0:mdwDensity(info[o+4],info[o])*smooth(0.72,0.86,info[o+1]);""",
"""gv=isPath||(!clr&&info[o]>snowLn(rg)-3)?0:mdwDensity(rg,clr?th:info[o])*smooth(0.72,0.86,info[o+1]);   // (edits32) none on snow""")

# the tufts: in a town, its own country's, coloured as its ground is (at the height its ground is coloured by); none
# where the ground is snow
r("""const m=moistAt(x,z), bio=GEN>=5?biomeAt(x,z,h,m,0):-1, fl=GEN>=15&&CITIES.length?fieldAt(x,z):null;""",
"""const m=moistAt(x,z), bio=GEN>=5?(town?townBio(town):biomeAt(x,z,h,m,0)):-1, fl=GEN>=15&&CITIES.length?fieldAt(x,z):null;""")
r("""if(h<1.9) d*=0.5; if(h>SB.snow-3) d=0;""",
"""if(h<1.9) d*=0.5; const clr=!!town&&!townSnow(town), hc=town?Math.min(h,34,clr?snowLn(bio)-0.01:1e9):h; if(clr?hc>SB.snow-3:h>snowLn(bio)-3) d=0;""")
r("""terrainColor(h,0.97,m,0.5,_mc,bio,0,x,z);""", """terrainColor(hc,0.97,m,0.5,_mc,bio,0,x,z);""")

# the taiga's ground in spring was a pale grey-green (#d1ded3), nearly the snow's colour; the thick grass squares a
# colour and lets light through it, so the taiga's tufts drew nearly white over the whole forest floor, the first season
# of a world that begins in cold country looking frosted. Spring is a thawed sage-olive now, lighter and duller than
# summer's green; autumn a little more olive than its pale sage.
r("""  taiga:['#d1ded3','#8fb874','#bccab0','#f5f8fa'],""", """  taiga:['#a7b68c','#8fb874','#adb789','#f5f8fa'],   // (edits32) spring and autumn were near the snow's white""")

# a part's surface picture is chosen by its colour where none is given (`surfOf`): grey is laid stone, so the rounded
# lumps of the realms' works (a mine's spoil heaps, the ore in a cart, a heap of clay or coal, sacks of grain) were drawn
# as coursed masonry or plaster, a heap of bricks on the hillside. A lump (an icosahedron) is drawn plain, as the wild
# boulders are.
r("""  put(geo,x,y,z,sx,sy,sz,ry,c){ this.P.push({g:geo,m:TRS(x,y,z,ry||0,sx,sy,sz),c}); },""",
"""  put(geo,x,y,z,sx,sy,sz,ry,c){ const p={g:geo,m:TRS(x,y,z,ry||0,sx,sy,sz),c}; if(geo.type==='IcosahedronGeometry') p.surf=0; this.P.push(p); },   // (edits32) a lump is no laid stone""")
