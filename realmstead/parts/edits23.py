# edits23.py — a chapel built, not boxed (the owner: "the walls of parts of buildings dont fit together seamlessly or as a
# larger totality. they feel like shapes put into the form of a house"). Looks only.
# A chapel's windows were dark slabs on its plaster: each is set in a stone surround a little proud of the wall now,
# with a round head and a sill; its corners stand on stone pilasters and its foot on a stone plinth (split at the
# door), its east gable has a round window, and its belfry round-headed openings, each with a sill (front and back only:
# on its east and west faces the roof's ridge, 3.1 m over the eaves, would bury all but an opening's head).
r("""    for(const sz of [-1,1]) put(B,box,tx,g+2.8,sz*1.31,0,0.7,1.2,0.06,'#2a2a2e',H);""",
  """    for(const k of [0,2]){ const ry=k*Math.PI/2, ox=Math.sin(ry), oz=Math.cos(ry);
      put(B,box,tx+ox*1.31,g+2.7,oz*1.31,ry,0.6,1.0,0.06,'#2a2a2e',H); PANE=true; put(B,CGEO.cyl,tx+ox*1.31,g+3.2,oz*1.31,ry,0.3,0.06,0.3,'#2a2a2e',H,Math.PI/2); PANE=false;
      put(B,box,tx+ox*1.36,g+2.16,oz*1.36,ry,0.82,0.08,0.16,'#b9b2a6',H); }""")
r("""    for(const x of [-w*0.3,w*0.3]){ put(B,box,x,2.8,d/2+0.04,0,0.55,1.7,0.08,'#2c3a52'); put(B,box,x,2.8,-d/2-0.04,0,0.55,1.7,0.08,'#2c3a52'); }
    return;
  }
  if(h.kind==='smithy'){""","""    // (edits23) windows set in the wall: a stone surround a little proud of the plaster, a round head, a sill
    const st='#a8a296';
    for(const zs of [1,-1]) for(const x of [-w*0.3,w*0.3]){ const z=zs*d/2;
      put(B,box,x,2.65,z+zs*0.03,0,0.83,1.6,0.06,st); put(B,CGEO.cyl,x,3.45,z+zs*0.03,0,0.415,0.06,0.415,st,0,Math.PI/2);
      put(B,box,x,2.7,z+zs*0.065,0,0.55,1.5,0.03,'#2c3a52'); PANE=true; put(B,CGEO.cyl,x,3.45,z+zs*0.065,0,0.275,0.03,0.275,'#2c3a52',0,Math.PI/2); PANE=false;
      put(B,box,x,1.9,z+zs*0.09,0,0.99,0.1,0.18,st); }
    // pilasters at the corners and a plinth round the foot, of the same stone: the walls stand as one whole
    for(const sx of [-1,1]) for(const zs of [1,-1]){ put(B,box,sx*(w/2+0.05),(g-0.2)/2,zs*(d/2-0.225),0,0.1,g-0.2,0.65,st); put(B,box,sx*(w/2-0.225),(g-0.2)/2,zs*(d/2+0.05),0,0.65,g-0.2,0.1,st); }
    for(const sx of [-1,1]) put(B,box,sx*(w/2+0.03),0.225,0,0,0.06,0.45,d+0.12,st);
    put(B,box,0,0.225,-(d/2+0.03),0,w+0.12,0.45,0.06,st);
    { const a=D?D.dx-D.dw/2-0.05:-1, b=D?D.dx+D.dw/2+0.05:1, L=a+w/2+0.06, R=w/2+0.06-b;
      if(L>0.05) put(B,box,-w/2-0.06+L/2,0.225,d/2+0.03,0,L,0.45,0.06,st); if(R>0.05) put(B,box,b+R/2,0.225,d/2+0.03,0,R,0.45,0.06,st); }
    // a round window high in the east gable
    put(B,CGEO.cyl,w/2+0.03,g+1.1,0,Math.PI/2,0.56,0.06,0.56,st,H,Math.PI/2); put(B,CGEO.cyl,w/2+0.065,g+1.1,0,Math.PI/2,0.42,0.03,0.42,'#2c3a52',H,Math.PI/2);
    return;
  }
  if(h.kind==='smithy'){""")
# A guild hall's round window lay flat: a dark disc 1.4 m across sticking out of its gable 8.8 m up, from the street a
# dark hole. It faces out now, glass in a stone ring, flush with the gable.
r("""put(B,CGEO.cyl,0,g+3.2,d/2+0.02,0,0.7,0.1,0.7,'#2c3a52',H);""",
  """put(B,CGEO.cyl,0,g+3.2,d/2+0.03,0,0.62,0.06,0.62,'#a8a296',H,Math.PI/2); put(B,CGEO.cyl,0,g+3.2,d/2+0.065,0,0.48,0.03,0.48,'#2c3a52',H,Math.PI/2);""")
# Glass is drawn as far as the wall it is set in: a part under 0.75 m went with the details drawn within 58 m, so the round
# glass at a window's head (0.55 m across) showed from farther off as the stone behind it. A part put as a pane (PANE)
# stays with the walls.
r("k:HB&&cutKind(HB)?PK:PK===8?8:7,surf:PSURF});","k:HB&&cutKind(HB)?PK:PK===8?8:7,surf:PSURF,pn:PANE});")
r("else if(p.det||dims(p)<0.75||thin(p)) key='s'+p.t;","else if(!p.pn&&(p.det||dims(p)<0.75||thin(p))) key='s'+p.t;")
