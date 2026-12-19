# edits26: buildings that read as built, part five (looks only).
# A guild hall's tall windows down its sides lay inside its walls: glass 17 cm thick in a wall of 28, 3 cm in from either
# face, so its long walls stood blank outside and in. Its front windows' bars, sills and heads were thin trim, drawn only
# within 58 m, so from across a square they were bare blue slabs on the plaster. Each window is glass in a timber
# surround now, two panes across under a transom (the bars are the surround showing between the panes), a stone sill and
# a timber head; all of it drawn as far as the wall (PANE), the long walls' windows on their inner faces as well.
r("""function guildParts(h,B,put,fc){""","""// (edits26) a guild hall's tall window in a long wall (sx its side, z along it), on both faces of the wall
function guildSideWin(B,put,sx,z,w,bc){ const fb=CGEO.fbox, gl='#3a4a62'; PANE=true;
  for(const io of [1,-1]){ const f=sx*(w/2-(io>0?0:HT)), o=sx*io;   // the face, and out from it
    put(B,fb,f+o*0.015,3.2,z,0,0.03,2.36,1.08,bc);
    for(const e of [-0.23,0.23]){ put(B,fb,f+o*0.035,2.84,z+e,0,0.02,1.36,0.38,gl); put(B,fb,f+o*0.035,3.93,z+e,0,0.02,0.66,0.38,gl); }
    if(io>0){ put(B,fb,f+o*0.07,1.97,z,0,0.14,0.1,1.24,'#b9ad92'); put(B,fb,f+o*0.04,4.43,z,0,0.08,0.1,1.2,bc); } }
  PANE=false; }
function guildParts(h,B,put,fc){""")
r("""for(let z=-d/2+1.6;z<d/2-1;z+=2.2){ put(B,fb,x+sx*0.03,3.2,z,0,t*0.6,2.2,0.9,'#3a4a62'); put(B,fb,x+sx*0.06,3.2,z,0,0.05,2.3,0.08,bc); } }""",
  """for(let z=-d/2+1.6;z<d/2-1;z+=2.2) guildSideWin(B,put,sx,z,w,bc); }""")
r("""  for(const sx of [-1,1]){ const x0=sx*(w/2-0.15), x1=sx*w/4, xc=(x0+x1)/2;
    put(B,fb,xc,2.25,d/2+0.02,0,0.95,2.1,0.05,'#3a4a62'); put(B,fb,xc,2.25,d/2+0.05,0,0.07,2.1,0.05,bc); put(B,fb,xc,2.9,d/2+0.05,0,0.95,0.07,0.05,bc);
    put(B,fb,xc,1.15,d/2+0.08,0,1.15,0.1,0.14,'#b9ad92'); put(B,fb,xc,3.35,d/2+0.05,0,1.1,0.12,0.06,bc);
    for(const xu of [xc,sx*(w/8+0.35)]){ put(B,fb,xu,4.6,d/2+0.02,0,0.8,1.0,0.05,'#3a4a62'); put(B,fb,xu,4.6,d/2+0.05,0,0.06,1.0,0.05,bc); put(B,fb,xu,4.05,d/2+0.07,0,0.95,0.08,0.1,'#b9ad92'); } }""",
  """  for(const sx of [-1,1]){ const x0=sx*(w/2-0.15), x1=sx*w/4, xc=(x0+x1)/2, gl='#3a4a62'; PANE=true;
    put(B,fb,xc,2.25,d/2+0.015,0,1.17,2.32,0.03,bc);
    for(const e of [-0.24,0.24]){ put(B,fb,xc+e,2.03,d/2+0.035,0,0.4,1.66,0.02,gl); put(B,fb,xc+e,3.1,d/2+0.035,0,0.4,0.32,0.02,gl); }
    put(B,fb,xc,1.15,d/2+0.08,0,1.3,0.1,0.16,'#b9ad92'); put(B,fb,xc,3.43,d/2+0.05,0,1.25,0.12,0.08,bc);
    for(const xu of [xc,sx*(w/8+0.35)]){ put(B,fb,xu,4.6,d/2+0.015,0,1.0,1.2,0.03,bc); for(const e of [-0.21,0.21]) put(B,fb,xu+e,4.6,d/2+0.035,0,0.34,0.98,0.02,gl); put(B,fb,xu,3.97,d/2+0.07,0,1.1,0.08,0.12,'#b9ad92'); }
    PANE=false; }""")
# A market hall's lantern on its ridge was a white box under a pyramid: it is a lantern now, a boarded base astride the
# ridge, louvres (light slats before the dark within) between white corner posts, a cornice, a pyramid roof in the realm's
# colour and a gilt finial; the slats and posts drawn as far as the walls (PANE), so it reads the same from afar. The lamp
# in the hall was a yellow box on a rod that stopped short of the beams: a lantern hangs by its chain from the cross beam
# nearest the middle, its glass lit at dusk as the street lamps' is (HGLOW: the town's lit glass, set while a house is put).
r("""function lampParts(B,put,glow){""","""let HGLOW=null;
function lampParts(B,put,glow){""")
r("""  let HB=null, HBM=null, HTOP=0;""","""  let HB=null, HBM=null, HTOP=0; const glow=[];""")
r("""  const glow=[];
  for(const d of c.decor||[])""","""  for(const d of c.decor||[])""")
r("""houseParts(h,HBM,cutKind(h)?putH:put,fc);""","""HGLOW=glow; houseParts(h,HBM,cutKind(h)?putH:put,fc); HGLOW=null;""")
r("""  put(B,box,0,g+3.5,0,0,0.9,0.9,0.9,'#e8e2d6',H); put(B,CGEO.cone4,0,g+4.4,0,Math.PI/4,0.8,1.2,0.8,fc,H);""",
  """  { const L='#e8e2d6', y0=g+3.4;   // (edits26) the lantern on the ridge
    put(B,box,0,y0-0.2,0,0,1.15,0.8,1.15,beam,H); put(B,box,0,y0+0.6,0,0,0.78,0.8,0.78,'#2a2622',H);
    PANE=true;
    for(const sx of [-1,1]) for(const sz of [-1,1]) put(B,fb,sx*0.45,y0+0.62,sz*0.45,0,0.12,0.84,0.12,L,H);
    for(let k=0;k<4;k++){ const a=k*Math.PI/2; for(let j=0;j<3;j++) put(B,fb,Math.sin(a)*0.42,y0+0.36+j*0.22,Math.cos(a)*0.42,a,0.8,0.05,0.12,L,H,0.6); }
    PANE=false;
    put(B,box,0,y0+1.06,0,0,1.2,0.12,1.2,L,H); put(B,CGEO.cone4,0,y0+1.6,0,Math.PI/4,0.9,0.96,0.9,fc,H);
    put(B,CGEO.ball,0,y0+2.14,0,0,0.08,0.08,0.08,'#c9a43a',H); put(B,fb,0,y0+2.4,0,0,0.025,0.44,0.025,'#33302b',H); }""")
r("""  put(B,fb,0,g-0.8,0,0,0.04,1.2,0.04,'#2e2e32'); put(B,fb,0,g-1.5,0,0,0.35,0.45,0.35,'#ffcf5a');""",
  """  { const I='#33302b', xb=-w/2+1.4+2.2*Math.round((w/2-1.4)/2.2), yl=g-1.55;   // (edits26) the lantern hung in the hall
    put(B,fb,xb,(g-0.06+yl+0.33)/2,0,0,0.03,g-0.06-yl-0.33,0.03,I);
    put(B,CGEO.cone4,xb,yl+0.3,0,Math.PI/4,0.26,0.18,0.26,I); put(B,box,xb,yl+0.2,0,0,0.3,0.04,0.3,I);
    for(const sx of [-1,1]) for(const sz of [-1,1]) put(B,box,xb+sx*0.12,yl,sz*0.12,0,0.026,0.38,0.026,I);
    put(B,box,xb,yl-0.2,0,0,0.3,0.04,0.3,I); put(B,CGEO.cone4,xb,yl-0.27,0,Math.PI/4,0.12,0.1,0.12,I,0,Math.PI);
    if(HGLOW) HGLOW.push({g:CGEO.box,m:M4().multiplyMatrices(B,TRS(xb,yl,0,0,0.22,0.36,0.22)),c:'#fff6d8'}); else put(B,box,xb,yl,0,0,0.22,0.36,0.22,'#ffcf5a'); }""")
# A street lamp stands at a street's edge, 0.5 m from a wall at least, and its arm pointed whichever way its place's hash
# said: turned to the wall, it hung its lantern in the wall or the eaves (seed 909: nine towns' lamps, a slate roof through
# the glass). The arm points now where its lantern hangs clearest of the houses (`lampAng`), the hash's way kept where it
# is 2 m clear of every house.
r("""let HGLOW=null;
function lampParts(B,put,glow){""","""let HGLOW=null;
function lampAng(c,d,a0){ const H=(c.houses||[]).filter(h=>Math.abs(h.x-d.x)+Math.abs(h.z-d.z)<24); let best=a0, bc=-1e9;
  for(let k=0;k<16;k++){ const a=a0+k*Math.PI/8, lx=d.x+0.56*Math.cos(a), lz=d.z-0.56*Math.sin(a); let m=9;
    for(const h of H){ const cs=Math.cos(h.ry||0), sn=Math.sin(h.ry||0), dx=lx-h.x, dz=lz-h.z, u=Math.abs(dx*cs-dz*sn)-h.w/2, v=Math.abs(dx*sn+dz*cs)-h.d/2;
      const e=u>0&&v>0?Math.hypot(u,v):Math.max(u,v); if(e<m) m=e; }
    if(k===0&&m>=2) return a0; if(m>bc+0.02){ bc=m; best=a; } }
  return best; }
function lampParts(B,put,glow){""")
r("""    if(d.k==='lamp') lampParts(B,put,glow);""","""    if(d.k==='lamp') lampParts(at(d.x,y,d.z,lampAng(c,d,h*6.28)),put,glow);""")
# And a street lamp's post stood 15 cm off a street's edge, 0.5 m from a wall at least: under a cottage's eaves (0.7 m
# from its wall in seed 909's towns), where no turn of the arm cleared the roof and the post's top met the eave. In a new
# world (version 26) a post stands 1.15 m from every house at least: where that is not so it is looked for up to 3 m along
# the street either way (a gap between homes, a yard, a lane's mouth), else that lamp is left out. Older worlds as they were.
r("""    if(free(x,z,0.5)&&off(x,z,1)&&!c.decor.some(o=>o.k==='lamp'&&Math.hypot(o.x-x,o.z-z)<9)){ c.decor.push({k:'lamp',x,z}); col({x,z,post:true,pr:0.16,house:true}); } };""",
  """    if(free(x,z,0.5)&&off(x,z,1)&&!c.decor.some(o=>o.k==='lamp'&&Math.hypot(o.x-x,o.z-z)<9)){ c.decor.push({k:'lamp',x,z}); col({x,z,post:true,pr:0.16,house:true}); return true; } return false; };""")
r("""(c.square&&Math.hypot(x+c.x-c.square.x,z+c.z-c.square.z)<c.square.r+1)) continue; lamp(c.x+x,c.z+z); } }""",
  """(c.square&&Math.hypot(x+c.x-c.square.x,z+c.z-c.square.z)<c.square.r+1)) continue;
      if(GEN>=26){ const ux=(b[0]-a[0])/l, uz=(b[1]-a[1])/l;
        for(const t of [0,-1.5,1.5,-3,3]){ const X=x+ux*t, Z=z+uz*t;
          if(Math.hypot(X,Z)>c.R-(c.K.wallH?6:2)||sd23(p,X,Z)<-0.05||(c.grid&&Math.max(Math.abs(X),Math.abs(Z))>c.gS-5)||(c.square&&Math.hypot(X+c.x-c.square.x,Z+c.z-c.square.z)<c.square.r+1)) continue;
          if(!footHit(c,c.x+X,c.z+Z,1.15)&&lamp(c.x+X,c.z+Z)) break; } }
      else lamp(c.x+x,c.z+z); } }""")
# A cathedral's west front was a flat face: a square doorway under four flat bars stepping out, black slits for its
# towers' windows, a rose window of coloured squares on a dark disc (a clock face). Its doorway's head is arched now in
# the wall's thickness (CGEO.arch), a stone hood round it, two shafts at each jamb with capitals and bases (solid); each
# tower's window is round-headed glass in a stone surround with a sill; the rose window has twelve stone spokes round a
# stepped boss.
r("""  for(let k=0;k<4;k++) put(B,box,0,D.dh+0.15+k*0.18,d/2+0.08+k*0.08,0,D.dw+0.6+k*0.5,0.2,0.2,stone2);""",
  """  { const aw=D.dw/0.86, ah=2.05, ys=D.dh-ah;   // (edits26) the doorway arched, a hood round it, shafts at its jambs
    put(B,CGEO.arch,D.dx,ys,d/2-t/2,0,aw,ah,t,stone2); put(B,CGEO.arch,D.dx,ys-0.1,d/2+0.06,0,aw+0.9,ah+0.55,0.12,stone2);
    for(const sx of [-1,1]) for(let k=0;k<2;k++){ const x=D.dx+sx*(D.dw/2+0.16+k*0.3), z=d/2+0.14-k*0.04;
      put(B,CGEO.cyl8,x,ys/2,z,0,0.13,ys,0.13,stone2); put(B,box,x,ys-0.1,z,0,0.38,0.2,0.38,stone); put(B,box,x,0.12,z,0,0.38,0.24,0.38,stone); } }""")
r("""  for(let k=0;k<8;k++){ const a=k/8*6.2832; put(B,fb,Math.cos(a)*0.9,D.dh+3.4+Math.sin(a)*0.9,d/2+0.16,0,0.5,0.5,0.06,glass[k%5]); }
  put(B,fb,0,D.dh+3.4,d/2+0.17,0,0.6,0.6,0.06,'#f2d36a');""",
  """  { const yc=D.dh+3.4;   // (edits26) the rose window's tracery: twelve stone spokes round a stepped boss
    for(let k=0;k<12;k++){ const a=k*Math.PI/6, rm=1.075; put(B,fb,Math.sin(a)*rm,yc+Math.cos(a)*rm,d/2+0.18,Math.PI/2,0.1,1.25,0.11,stone2,undefined,a); }
    put(B,CGEO.cyl,0,yc,d/2+0.19,0,0.45,0.12,0.45,stone2,undefined,Math.PI/2); put(B,CGEO.cyl,0,yc,d/2+0.27,0,0.25,0.06,0.25,stone,undefined,Math.PI/2); }""")
r("""    put(B,fb,x,g*0.6,z+1.62,0,0.9,2.4,0.06,'#2a2622'); }""",
  """    { const zf=z+1.6, gl='#232a36';   // (edits26) the tower's window round-headed in a stone surround, with a sill
      put(B,box,x,7.025,zf+0.03,0,1.3,2.55,0.06,stone); put(B,CGEO.cyl,x,8.3,zf+0.03,0,0.65,0.06,0.65,stone,undefined,Math.PI/2);
      PANE=true; put(B,fb,x,7.1,zf+0.065,0,0.8,2.4,0.03,gl); put(B,CGEO.cyl,x,8.3,zf+0.065,0,0.4,0.03,0.4,gl,undefined,Math.PI/2); put(B,box,x,5.72,zf+0.1,0,1.5,0.12,0.2,stone); PANE=false; } }""")
r("""    for(const sx of [-1,1]) out.push([sx*(w/2-1.6),d/2-1.6,1.5,1.5]);
  }""","""    for(const sx of [-1,1]) out.push([sx*(w/2-1.6),d/2-1.6,1.5,1.5]);
    { const D=houseDoor(h); for(const sx of [-1,1]) for(let k=0;k<2;k++) out.push([D.dx+sx*(D.dw/2+0.16+k*0.3),d/2+0.14-k*0.04,0.13,0.13]); }   // (edits26) the door's shafts
  }""")
