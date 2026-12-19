# edits15: world version 26, the land worn smooth (the owner, 19 December), see parts/land26.js
# the world version: new worlds are 26; saves say so, and a save of 26 loads as 26 (older saves keep their land)
r("OLD_BIAS=false; GEN=25; fieldGen();","OLD_BIAS=false; GEN=26; fieldGen();")
r("v:GEN>=25?25:","v:GEN>=26?26:GEN>=25?25:")
r("GEN=(d.v||2)>=25?25:","GEN=(d.v||2)>=26?26:(d.v||2)>=25?25:")
r("function rawH6(x,z){\n  const d=Math.hypot(x,z);","function rawH6(x,z){\n  if(GEN>=26) return rawH26(x,z);\n  const d=Math.hypot(x,z);")
r("function rawCont(x,z){",rd('land26.js')+"function rawCont(x,z){")
