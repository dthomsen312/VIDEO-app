# edits25.py — a smithy that is a forge (the owner: "A lot of the builds that you make feel very blockish"). Looks, and
# the anvil and the quench tub are solid now.
# Its chimney stood at the far end of the roof from the hearth; the hearth was a box with an orange slab on it and
# nothing over it; the anvil two dark blocks one walked through; a crate in the corner. Now: a stone hearth with a raised
# rim round its bed of coals, embers in it, bellows beside it; a stone hood over it drawing into a flue that rises
# through the roof into a chimney stack with a cap and pots (its smoke rises with the homes'); the anvil on a stump, its
# face at a smith's working height and its horn reaching out; a quench tub with water in it; tools hung on the back wall.
r("""    put(B,box,w/2-0.8,g+1,-d/2+0.9,0,1,2.4,1,'#6f6a62',H);
    for(const sx of [-1,1]) put(B,box,sx*(w/2-0.2),g/2,d/2-0.2,0,0.24,g,0.24,'#4a3a2c');
    put(B,box,0,g-0.2,d/2-0.2,0,w,0.3,0.25,'#5a4434');
    put(B,box,-w/2+1.1,0.6,-d/2+0.9,0,1.6,1.2,1.1,'#7d786f'); put(B,box,-w/2+1.1,1.25,-d/2+0.9,0,1.0,0.1,0.6,'#d0612f');
    put(B,box,0.6,0.35,0.2,0,0.8,0.5,0.4,'#2e3036'); put(B,box,0.6,0.65,0.2,0,0.95,0.12,0.32,'#3a3c42');
    put(B,box,w/2-0.9,0.45,0.9,0,0.9,0.9,0.7,'#7a5a3e');""",
  """    for(const sx of [-1,1]) put(B,box,sx*(w/2-0.2),g/2,d/2-0.2,0,0.24,g,0.24,'#4a3a2c');
    put(B,box,0,g-0.2,d/2-0.2,0,w,0.3,0.25,'#5a4434');
    smithyForge(h,B,put,w,d,g,H);""")
r("function houseParts(h,B,put,fc){", """// (edits25) a smithy's forge, anvil, tub and tools (g its walls' height, H its roof's fold-away number)
function smithyForge(h,B,put,w,d,g,H){ const box=CGEO.box, fx=-w/2+1.1, fz=-d/2+0.9, st='#7d786f', fe='#3a3c42', wd='#6b4f37';
  // the hearth, its rim, the coals and the embers glowing in them
  put(B,box,fx,0.42,fz,0,1.6,0.84,1.1,st);
  for(const e of [-1,1]){ put(B,box,fx,0.91,fz+e*0.49,0,1.6,0.14,0.12,st); put(B,box,fx+e*0.74,0.91,fz,0,0.12,0.14,0.86,st); }
  put(B,box,fx,0.86,fz,0,1.36,0.06,0.86,'#2a2624');
  for(const [ex,ez,s] of [[-0.28,-0.1,0.24],[0.12,0.14,0.2],[0.02,-0.2,0.17],[0.32,-0.04,0.15]]) put(B,CGEO.ball,fx+ex,0.9,fz+ez,ex*3,s,0.045,s*0.8,'#e0642a');
  // the hood over it, the flue up through the ceiling, the stack through the roof, its cap and pots
  put(B,CGEO.cone4,fx,2.05,fz,Math.PI/4,1.05,0.9,0.85,st); put(B,box,fx,(2.3+g)/2,fz,0,0.55,g-2.3,0.55,st);
  const top=g+2.2; put(B,box,fx,(g-0.1+top)/2,fz,0,0.7,top-g+0.1,0.7,'#6f6a62',H);
  put(B,box,fx,top+0.06,fz,0,0.86,0.12,0.86,'#5a534b',H); for(const s of [-1,1]) put(B,box,fx+s*0.2,top+0.27,fz,Math.PI/4,0.16,0.3,0.16,'#8e5c48',H);
  h._chim=[fx,top+0.45,fz];
  // the bellows beside the hearth on a stand, their nozzle to the fire
  put(B,box,fx+1.08,0.32,fz,0,0.36,0.64,0.32,wd); put(B,box,fx+1.08,0.74,fz,0,0.5,0.16,0.36,'#6b4a30');
  for(const e of [-1,1]) put(B,box,fx+1.08,0.74+e*0.095,fz,0,0.56,0.03,0.38,'#5a4434'); put(B,box,fx+0.8,0.74,fz,0,0.18,0.05,0.05,fe);
  // the anvil on its stump: a foot, a waist, the face at working height and the horn reaching out
  put(B,CGEO.cyl,0.6,0.25,0.2,0,0.22,0.5,0.22,wd); put(B,box,0.6,0.55,0.2,0,0.36,0.1,0.24,fe); put(B,box,0.6,0.67,0.2,0,0.2,0.14,0.14,fe);
  put(B,box,0.6,0.79,0.2,0,0.46,0.1,0.17,fe); put(B,CGEO.cone,0.95,0.79,0.2,Math.PI/2,0.075,0.24,0.075,fe,0,Math.PI/2);
  put(B,box,0.48,0.855,0.24,0.5,0.3,0.03,0.03,'#8a6744'); put(B,box,0.36,0.86,0.29,0.5,0.08,0.05,0.05,fe);
  // the quench tub, hooped, with water in it
  put(B,CGEO.cyl,w/2-0.9,0.28,0.9,0,0.32,0.56,0.32,wd); for(const y of [0.12,0.46]) put(B,CGEO.cyl,w/2-0.9,y,0.9,0,0.325,0.04,0.325,'#3a3028'); put(B,CGEO.cyl,w/2-0.9,0.53,0.9,0,0.29,0.02,0.29,'#2c3e4a');
  // tools on the back wall: a board, tongs and hammers hung from pegs
  const bz=-d/2+HT+0.03; put(B,box,0.7,1.65,bz,0,1.3,0.7,0.04,'#5a4434');
  for(let k=0;k<4;k++){ const x=0.25+k*0.3; put(B,box,x,1.62,bz+0.04,0,0.03,0.48,0.03,k%2?fe:'#8a6744'); put(B,box,x,k%2?1.36:1.85,bz+0.05,0,k%2?0.06:0.13,0.07,0.05,fe); } }
function houseParts(h,B,put,fc){""")
# the anvil and the tub are solid
r("if(h.kind==='smithy') out.push([-w/2+1.1,-d/2+0.9,0.8,0.55]);", "if(h.kind==='smithy') out.push([-w/2+1.1,-d/2+0.9,0.8,0.55],[0.6,0.2,0.25,0.2,undefined,0.9],[w/2-0.9,0.9,0.33,0.33,undefined,0.6]);")
