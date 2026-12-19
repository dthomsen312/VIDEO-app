# edits31: things that looked off in a walk through the towns (the owner, 19 December: "fix things that looks weird or
# off or low quality"). Looks only.

# a town's tree was a ball on a stick: one ball for a crown with a second on top, in two greens, fruit 24 cm across. Now a
# trunk tapering as it rises, three limbs into the crown, and a crown of leafy clumps (a dark heart, a ring of clumps low,
# fewer higher, the top sunlit), its fruit of a fruit's size (10 cm) set into the outside of the low clumps. Some trees
# taller and narrower, some broader (by `k`).
r("""    case 'tree': { const s=o.s||1, lc=OS.leaf[k%3], fr=['#b8392b','#e0b13a','#7a3a6a'][o.f||0];
      put(B,cyl,0,0.8*s,0,0,0.13*s,1.6*s,0.13*s,'#6b4f37'); put(B,ball,0,2.15*s,0,0,1.3*s,1.0*s,1.3*s,lc); put(B,ball,0.3*s,2.65*s,0.2*s,0,0.85*s,0.7*s,0.85*s,shade(lc,1.12));
      for(let q=0;q<4;q++){ const a=q*1.6+k, r=1.12*s; put(B,ball,Math.cos(a)*r,(1.9+(q%3)*0.3)*s,Math.sin(a)*r,0,0.12,0.12,0.12,fr); } break; }""",
"""    case 'tree': { const s=o.s||1, lc=OS.leaf[k%3], fr=['#b8392b','#e0b13a','#7a3a6a'][o.f||0], q=mulberry((Math.round(o.x*13)^Math.round(o.z*7)^(k*977))>>>0), bk='#5e4632';
      const tall=k%3===1?1.18:1, wide=k%3===1?0.86:k%3===2?1.1:1, cy=2.35*s*tall, tt=1.9*s*tall;
      put(B,cyl,0,0.55*s,0,0,0.15*s,1.1*s,0.15*s,bk); put(B,cyl,0.03*s,(1.0*s+tt)/2,0.02*s,0,0.11*s,tt-1.0*s,0.11*s,bk);
      for(let i=0;i<3;i++){ const a=i*2.094+k*0.7+q()*0.5, rl=0.62*s*wide; rod(0.03*s,1.6*s*tall,0.02*s,Math.sin(a)*rl,cy+(q()-0.3)*0.3*s,Math.cos(a)*rl,0.07*s,bk); }
      put(B,ball,0,cy,0,q()*6,0.95*s*wide,0.75*s*tall,0.95*s*wide,shade(lc,0.74));
      const cl=[]; for(let i=0;i<10;i++){ const lv=i<5?0:i<8?1:2, a=(lv===0?i*1.2566:lv===1?(i-5)*2.094+0.6:(i-8)*3.1416+1.1)+q()*0.5, rl=(lv===0?0.78:lv===1?0.55:0.25)*s*wide,
          rr=(lv===2?0.55:0.5+q()*0.14)*s*wide, y=cy+(lv===0?-0.18:lv===1?0.38:0.78)*s*tall+(q()-0.5)*0.12*s;
        cl.push([Math.sin(a)*rl,y,Math.cos(a)*rl,rr]); put(B,ball,Math.sin(a)*rl,y,Math.cos(a)*rl,q()*6,rr,rr*0.82,rr,shade(lc,lv===0?0.84+q()*0.08:lv===1?0.98+q()*0.08:1.12+q()*0.06)); }
      for(let i=0;i<9;i++){ const c=cl[i%5], a=Math.atan2(c[0],c[2])+(q()-0.5)*0.9, e=(q()-0.65)*0.9;
        put(B,ball,c[0]+Math.sin(a)*Math.cos(e)*c[3]*0.93,c[1]+Math.sin(e)*c[3]*0.78,c[2]+Math.cos(a)*Math.cos(e)*c[3]*0.93,0,0.05,0.055,0.05,fr); }
      break; }""")

# a churchyard yew: dense, dark and bumpy, broad below and rounded at the top, of clumps round a dark heart (two balls)
r("""    case 'yew': put(B,cyl,0,0.7,0,0,0.22,1.4,0.22,'#5a4434'); put(B,ball,0,2.2,0,0,1.5,1.6,1.5,'#2f4a32'); put(B,ball,0.2,3.4,0.1,0,1.0,1.2,1.0,'#34503a'); break;""",
"""    case 'yew': { const q=mulberry((Math.round(o.x*11)^Math.round(o.z*19)^0x9e1)>>>0); put(B,cyl,0,0.7,0,0,0.22,1.4,0.22,'#5a4434'); put(B,ball,0,2.4,0,0,1.25,1.7,1.25,'#263d2a');
      for(let i=0;i<9;i++){ const t=i/8, a=i*2.4+q(), y=1.5+t*2.7, rl=(1.15-t*0.75)*(0.85+q()*0.25)*0.55, rr=(0.85-t*0.35)*(0.85+q()*0.3);
        put(B,ball,Math.sin(a)*rl,y,Math.cos(a)*rl,q()*6,rr,rr*0.9,rr,shade('#2f4a32',0.88+q()*0.24)); }
      break; }""")

# a realm's banner in a square was a board 4 cm thick on its pole: the cloth hangs in folds from its bar now (five strips
# meeting in a zigzag), longest in the middle, a gold hem along its foot and a gold lozenge on its middle fold
r("""    case 'banner': put(B,box,0,2.5,0,0,0.1,5,0.1,OS.dark); put(B,ball,0,5.05,0,0,0.1,0.1,0.1,OS.gold); put(B,box,0,4.1,0.45,0,0.04,1.6,0.8,fc); put(B,box,0,3.27,0.45,0,0.045,0.12,0.8,OS.gold); put(B,box,0,4.95,0.45,0,0.12,0.06,0.9,OS.dark); break;""",
"""    case 'banner': { put(B,box,0,2.5,0,0,0.1,5,0.1,OS.dark); put(B,ball,0,5.05,0,0,0.1,0.1,0.1,OS.gold); put(B,box,0,4.95,0.45,0,0.06,0.06,0.94,OS.dark);
      const P=[]; for(let i=0;i<=5;i++) P.push([i%2?0.035:-0.035,0.05+i*0.16]);
      for(let i=0;i<5;i++){ const [x0,z0]=P[i], [x1,z1]=P[i+1], L=Math.hypot(x1-x0,z1-z0), ry=Math.atan2(x1-x0,z1-z0), bot=3.2+Math.abs(i-2)*0.12, top=4.92, xm=(x0+x1)/2, zm=(z0+z1)/2;
        put(B,box,xm,(top+bot)/2,zm,ry,0.018,top-bot,L+0.004,shade(fc,1-Math.abs(i-2)*0.04)); put(B,box,xm,bot+0.03,zm,ry,0.026,0.06,L+0.006,OS.gold);
        if(i===2) for(const sd of [-1,1]) put(B,box,xm+sd*0.016*Math.cos(ry),4.2,zm-sd*0.016*Math.sin(ry),ry,0.01,0.12,0.12,OS.gold,0,Math.PI/4); }
      break; }""")

# a market stall's goods sat on a counter top taken at 0.9 m: its plank's top is at 0.91, so the hams stood 3 cm over it,
# a ham's bone 6, the chopping block 2, the loaves 1. Set down on it.
r("put(B,ball,x,T+0.12,0.25,0.3,0.17,0.08,0.11,c); put(B,ball,x+0.16,T+0.11,0.2,0.3,0.04,0.04,0.04,'#efe6d6');",
  "put(B,ball,x,T+0.09,0.25,0.3,0.17,0.08,0.11,c); put(B,ball,x+0.16,T+0.08,0.2,0.3,0.04,0.04,0.04,'#efe6d6');")
r("put(B,cyl,0.6,T+0.12,0.25,0,0.17,0.18,0.17,'#8a6744'); put(B,box,0.6,T+0.3,0.25,0.5,0.025,0.16,0.14,'#9aa0a8');",
  "put(B,cyl,0.6,T+0.1,0.25,0,0.17,0.18,0.17,'#8a6744'); put(B,box,0.6,T+0.28,0.25,0.5,0.025,0.16,0.14,'#9aa0a8');")
r("put(B,ball,-0.74+i*0.26,T+0.09,", "put(B,ball,-0.74+i*0.26,T+0.08,")
r("put(B,ball,-0.6+i*0.4,T+0.07,0.1,", "put(B,ball,-0.6+i*0.4,T+0.06,0.1,")

# a shop's goods on its stall-board (its top at 0.97 m), as the market stalls' are since edits28: a butcher's hams with
# the bone showing, a block and cleaver, a ham hung by its bone and strings of sausages (slabs 36 cm long and red pipes
# 13 cm thick); a baker's round and long loaves (boxes); a grocer's crates full of produce at its true size (three balls
# of 14 cm in each); a fishmonger's fish silver with darker backs and tails, and silver fish drying on the line (pale
# blue blobs)
r("""    for(let i=0;i<3;i++) put(B,box,cx-0.55+i*0.55,1.03,fz+0.33,0,0.36,0.12,0.24,i%2?'#c0504a':'#d9817a');
    put(B,CGEO.cyl,cx+0.2,0.42,fz-1.3,0,0.42,0.84,0.42,'#8a6744'); put(B,box,cx,2.35,fz-1.0,0,1.8,0.06,0.06,'#3a3a40');
    for(let i=0;i<4;i++){ put(B,box,cx-0.6+i*0.4,2.1,fz-1.0,0,0.03,0.4,0.03,'#3a3a40'); put(B,CGEO.cyl,cx-0.6+i*0.4,1.75,fz-1.0,0,0.13,0.5,0.13,i%2?'#b84a44':'#d07870'); }""",
"""    for(const [x,c] of [[cx-0.55,'#a85440'],[cx-0.05,'#9c4a3a']]){ put(B,CGEO.ball,x,1.05,fz+0.33,0.3,0.17,0.08,0.11,c); put(B,CGEO.ball,x+0.16,1.04,fz+0.28,0.3,0.04,0.04,0.04,'#efe6d6'); }
    put(B,CGEO.cyl,cx+0.55,1.06,fz+0.33,0,0.17,0.18,0.17,'#8a6744'); put(B,box,cx+0.55,1.24,fz+0.33,0.5,0.025,0.16,0.14,'#9aa0a8');
    put(B,CGEO.cyl,cx+0.2,0.42,fz-1.3,0,0.42,0.84,0.42,'#8a6744'); put(B,box,cx,2.35,fz-1.0,0,1.8,0.06,0.06,'#3a3a40');
    for(let i=0;i<4;i++){ const x=cx-0.6+i*0.4;
      if(i%2){ put(B,box,x,2.2,fz-1.0,0,0.012,0.24,0.012,'#3a3a40'); put(B,CGEO.ball,x,1.9,fz-1.0,0,0.085,0.17,0.075,'#9a5340'); put(B,CGEO.ball,x,2.08,fz-1.0,0,0.025,0.04,0.025,'#efe6d6'); }
      else for(let k=0;k<6;k++) put(B,CGEO.ball,x+(k%2?0.012:-0.012),2.29-k*0.085,fz-1.0,0,0.024,0.045,0.024,k%2?'#8a4433':'#7d3d2e'); }""")
r("""    for(let i=0;i<4;i++) put(B,box,cx-0.6+i*0.4,1.05,fz+0.33,0,0.32,0.16,0.2,i%2?'#c08a4a':'#d9a465');""",
"""    for(let i=0;i<5;i++) put(B,CGEO.ball,cx-0.74+i*0.26,1.04,fz+0.42+(i%2)*0.04,i,0.11,0.07,0.11,shade('#c08a4a',0.9+(i%3)*0.07));
    for(let i=0;i<3;i++) put(B,CGEO.ball,cx-0.6+i*0.4,1.02,fz+0.16,0.2,0.2,0.05,0.065,i%2?'#d9a465':'#cf9856');""")
r("""    for(let i=0;i<4;i++){ const x=cx-0.6+i*0.4; put(B,box,x,1.03,fz+0.33,0,0.34,0.12,0.4,'#a07a4a'); for(let k=0;k<3;k++) put(B,SHOP_BALL,x-0.08+k*0.08,1.13,fz+0.25+k%2*0.15,0,0.07,0.07,0.07,vc[(i+k)%5]); }""",
"""    { const qg=mulberry((Math.round(h.x*31)^Math.round(h.z*17)^0x2b1)>>>0), kinds=[['#a8452f',0.042,5,4],['#6f8f45',0.075,2,2],['#b98a4a',0.038,5,4],['#d98a2e',0.04,5,4]];
      for(let i=0;i<4;i++){ const x=cx-0.6+i*0.4, [c,rr,nx,nz]=kinds[i]; put(B,box,x,1.03,fz+0.33,0,0.34,0.12,0.4,'#a07a4a'); put(B,box,x,1.06,fz+0.33,0,0.3,0.08,0.36,'#4a3626');
        for(let a=0;a<nx;a++) for(let b=0;b<nz;b++) put(B,CGEO.ball,x-0.15+(a+0.5)*(0.3/nx)+(qg()-0.5)*0.01,1.1+rr*0.55+qg()*0.01,fz+0.15+(b+0.5)*(0.36/nz)+(qg()-0.5)*0.01,qg()*6,rr,rr*0.92,rr,shade(c,0.86+qg()*0.24)); } }""")
r("""    em('#7aa0b8',0,0,0.18,0.4); em('#7aa0b8',0,-0.27,0.24,0.1);
    put(B,box,cx,1.0,fz+0.33,0,1.7,0.05,0.56,'#9aa4a8'); for(let i=0;i<5;i++) put(B,CGEO.ball,cx-0.64+i*0.32,1.07,fz+0.33,0.5,0.07,0.05,0.2,i%2?'#7aa0b8':'#9ab8c8');""",
"""    em('#9aa6ac',0,0,0.18,0.4); em('#9aa6ac',0,-0.27,0.24,0.1);
    put(B,box,cx,1.0,fz+0.33,0,1.7,0.05,0.56,'#8a9294');
    PSURF=0; { const qf=mulberry((Math.round(h.x*29)^Math.round(h.z*13)^0x3f7)>>>0), z=fz+0.33, y=1.051;
      for(let i=0;i<7;i++){ const x=cx-0.75+i*0.25, L=0.3+qf()*0.07, ry=(i%2?1:-1)*(Math.PI/2)+(qf()-0.5)*0.25, c=shade('#aab2b4',0.92+qf()*0.14), cs=Math.cos(ry), sn=Math.sin(ry);
        put(B,CGEO.ball,x,y,z,ry,L/2,0.026,0.065,c); put(B,CGEO.ball,x+0.038*sn,y+0.003,z+0.038*cs,ry,L*0.42,0.028,0.026,'#6a7476'); put(B,CGEO.ball,x-(L/2+0.03)*cs,y,z+(L/2+0.03)*sn,ry,0.036,0.009,0.05,shade(c,0.8)); } } PSURF=undefined;""")
r("""for(let i=0;i<6;i++) put(B,CGEO.ball,cx-0.7+i*0.28,2.18,fz-1.3,0,0.05,0.2,0.09,'#9ab8c8');""",
  """PSURF=0; for(let i=0;i<6;i++) put(B,CGEO.ball,cx-0.7+i*0.28,2.24,fz-1.3,0,0.06,0.15,0.024,shade('#aab2b4',0.9+(i%3)*0.06)); PSURF=undefined;""")

# a market stall's fish too: silver and darker grey were drawn with the stone surface, stones on a fish
r("""    const q=mulberry((Math.round(s.x*29)^Math.round(s.z*13)^0x3f7)>>>0);""", """    PSURF=0; const q=mulberry((Math.round(s.x*29)^Math.round(s.z*13)^0x3f7)>>>0);""")
r("""put(B,ball,x+0.036,1.91-L/2,0.5,0,0.026,L*0.42,0.028,'#6a7476'); }
  } else if(K==='potter'){""", """put(B,ball,x+0.036,1.91-L/2,0.5,0,0.026,L*0.42,0.028,'#6a7476'); } PSURF=undefined;
  } else if(K==='potter'){""")

# a home's window box went on the first opening of its front that is not a door: in a shop, the shop window, so it stood
# on the counter among the goods (in every town, a third of the shops). Since world version 9 each window has its own
# box (`!o.shop` there): this older one, under the one a window has, is kept for the older worlds alone, never a shop's
r("""  if(h.flowers){ const fx=front.find(o=>!o.door); if(fx){""", """  if(h.flowers&&GEN<9){ const fx=front.find(o=>!o.door&&!o.shop); if(fx){""")

# a home's banner hung flat at one place on its front, 0.3 of the way from the middle to the left: across the left window
# (its shutters, its hood) of many homes and the shop window of most shops, and on a jettied home 27 cm out in the air
# before the ground floor's wall. A front has little bare wall between its door, windows and shutters, so the banner
# hangs as a street's do, from an iron bracket by a front corner, out across the street at right angles to the wall,
# clear of every window and seen from along the street (`h._ban`): by the left corner, by the right where the left has
# the shop's sign or the lantern by the door, or none
r("""    for(const s of [s0,-s0]){ const lx=D.dx+s*(D.dw/2+0.75); if(Math.abs(lx)>w/2-0.3||front.some(o=>o.shop||(!o.door&&Math.abs(o.c-lx)<0.12))) continue; doorLamp(B,put,lx,d/2); break; } }""",
"""    for(const s of [s0,-s0]){ const lx=D.dx+s*(D.dw/2+0.75); if(Math.abs(lx)>w/2-0.3||front.some(o=>o.shop||(!o.door&&Math.abs(o.c-lx)<0.12))) continue; doorLamp(B,put,lx,d/2); h._lampX=lx; break; } }""")
r("""  // (edits27) a lantern on the wall by the door of about a third of the homes""", """  h._lampX=null;
  // (edits27) a lantern on the wall by the door of about a third of the homes""")
r("""  if(h.banner) put(B,box,-ow*0.3,g-0.8,od/2+0.07,0,0.55,1.3,0.05,fc,two?H:0);""",
"""  h._ban=null;
  if(h.banner){ const bx=[-(w/2-0.12),w/2-0.12].find(x=>!(h.shop&&x<0)&&(h._lampX==null||Math.abs(x-h._lampX)>0.45)&&front.every(o=>Math.abs(x-o.c)>o.w/2+(o.door?0.25:0.52)));   // a window's shutters reach 0.46 m past it
    if(bx!==undefined){ const ir='#2e2e32', z0=d/2, hb=two?H:0; h._ban={x:bx};
      // (above head height: the eaves' lowest layer is 2.87 m up, 0.33 m out; one walks under the cloth)
      put(B,box,bx,2.75,z0+0.47,0,0.035,0.035,0.94,ir,hb); put(B,box,bx,2.54,z0+0.25,0,0.03,0.03,0.64,ir,hb,-0.7); put(B,box,bx,2.75,z0+0.02,0,0.08,0.16,0.04,ir,hb);
      // the cloth in four strips folding to and fro, the outer two longer (a notched hem), gold at the hem, a gold lozenge
      for(let i=0;i<4;i++){ const zc=z0+0.275+i*0.17, bot=i%3?2.02:1.94, ox=i%2?0.012:-0.012; put(B,box,bx+ox,(2.72+bot)/2,zc,0,0.03,2.72-bot,0.172,shade(fc,[0.84,0.98,0.88,1.02][i]),hb); put(B,box,bx+ox,bot+0.025,zc,0,0.038,0.05,0.174,'#c9a23a',hb); }
      for(const s of [-1,1]) put(B,box,bx+s*0.03,2.36,z0+0.53,0,0.02,0.17,0.17,'#d4af37',hb,Math.PI/4); } }""")
