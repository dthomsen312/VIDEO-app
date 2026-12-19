# edits20: buildings that read as built, part two (the owner, 19 December: "fix things that looks weird or off or low
# quality ... they feel like shapes put into the form of a house"). Looks only: no world changes.
r("window.realmstead={","window.realmstead={homeWall,surfOf,")
# A timber-framed home's walls are plaster between its timbers: a grey wall colour, which is drawn as rubble (surfOf:
# little colour, middling light), is limewashed, so no studs and braces stand over stone (seed 4242: a three-storey
# home all rubble, with half-timbering over the ground floor's stones; seed 909: 38 of 242 timber-framed homes).
r("""const homeWall=h=>{ const base=h.style==='plain'?limewash(h.wallC):h.wallC; if(!base||h.style==='stone') return base; const v=hash2(Math.round(h.x*3),Math.round(h.z*3),771); return '#'+_rcA.set(base).lerp(_rcB.set(HOME_TINT[Math.floor(v*5)%5]),0.4).getHexString(); };""",
"""const homeWall=h=>{ const base=h.style==='plain'?limewash(h.wallC):h.wallC; if(!base||h.style==='stone') return base; const v=hash2(Math.round(h.x*3),Math.round(h.z*3),771), c='#'+_rcA.set(base).lerp(_rcB.set(HOME_TINT[Math.floor(v*5)%5]),0.4).getHexString();
  if(h.style!=='timber'&&h.style!=='jetty') return c; _rcA.set(c).getHSL(_hsl); return _hsl.s<0.16&&_hsl.l>0.28&&_hsl.l<0.86?limewash(c):c; };""")
# A one-storey home's roof rises at most 4.6 m over its walls: a deep cottage's roof rose to 5.7 m over walls of 3 m, a
# great roof on a little box. (Its gables, ridge, chimneys and dormers are all drawn from rh.)
r("  const rh=od*0.55+0.4;","  const rh=h.fl===1?Math.min(od*0.55+0.4,4.6):od*0.55+0.4;")
# A guild hall's stepped gables cap the ends of its roof, each rising before the roof's end (its steps wide enough that
# no corner of the roof shows beside them): the roof's ridge runs from the front back to a second stepped gable (it ran across the front, so the steps stood as a row of slabs before a roof sloping up behind them, with the
# roof's own coloured ends at the sides), and its front has windows on both floors of the hall (it was a blank wall).
r("""  for(let k=0;k<5;k++){ const ww=w*(1-k/5.2), y=g+0.6+k*1.1; put(B,box,0,y,d/2-t/2,0,ww,1.2,t,wc,H); put(B,box,0,y+0.65,d/2-t/2,0,ww+0.2,0.12,t+0.15,'#b9ad92',H); }
  put(B,box,0,g+6.4,d/2-t/2,0,0.9,1.0,t,wc,H); put(B,CGEO.cyl,0,g+3.2,d/2+0.02,0,0.7,0.1,0.7,'#2c3a52',H);
  put(B,CGEO.prism,0,g,-0.2,Math.PI/2,d-0.2,6.4,w+0.4,'#5b5f68',H);""",
"""  // (each step as wide as the roof's outline where the step below it ends, and 15 cm more: CGEO.prismN's slope falls as
  // (1-u)^1.32 to an eave lip 0.575 of its span out; kneelers at the gable's foot cover the eaves' ends)
  const RX=0.575*(w+0.4), Rh=yy=>RX*(1-Math.pow(Math.max(0,yy)/6.4,1/1.32));
  for(const zs of [1,-1]){ const z=zs*(d/2-t/2);
    for(let k=0;k<5;k++){ const ww=k?2*(Rh(k*1.1+0.1)+0.15):w, y=g+0.6+k*1.1; put(B,box,0,y,z,0,ww,1.2,t,wc,H); put(B,box,0,y+0.65,z,0,k?ww+0.2:2*RX+0.5,0.12,t+0.15,'#b9ad92',H); }
    for(const sx of [-1,1]) put(B,box,sx*(w/2+(RX+0.15-w/2)/2),g+0.15,z,0,RX+0.15-w/2,2.1,t,wc,H);
    put(B,box,0,g+6.25,z,0,2*(Rh(5.6)+0.15),1.3,t,wc,H); put(B,box,0,g+6.95,z,0,2*(Rh(5.6)+0.15)+0.2,0.12,t+0.15,'#b9ad92',H); }
  put(B,CGEO.cyl,0,g+3.2,d/2+0.02,0,0.7,0.1,0.7,'#2c3a52',H);
  put(B,CGEO.prismN,0,g,0,0,w+0.4,6.4,(d-t)/1.076,'#5b5f68',H);   // (its ends, 0.538 of its length out, inside the gables' walls)
  // windows: tall ones in the hall either side of the door and a row under the eaves, framed, between the posts
  for(const sx of [-1,1]){ const x0=sx*(w/2-0.15), x1=sx*w/4, xc=(x0+x1)/2;
    put(B,fb,xc,2.25,d/2+0.02,0,0.95,2.1,0.05,'#3a4a62'); put(B,fb,xc,2.25,d/2+0.05,0,0.07,2.1,0.05,bc); put(B,fb,xc,2.9,d/2+0.05,0,0.95,0.07,0.05,bc);
    put(B,fb,xc,1.15,d/2+0.08,0,1.15,0.1,0.14,'#b9ad92'); put(B,fb,xc,3.35,d/2+0.05,0,1.1,0.12,0.06,bc);
    for(const xu of [xc,sx*(w/8+0.35)]){ put(B,fb,xu,4.6,d/2+0.02,0,0.8,1.0,0.05,'#3a4a62'); put(B,fb,xu,4.6,d/2+0.05,0,0.06,1.0,0.05,bc); put(B,fb,xu,4.05,d/2+0.07,0,0.95,0.08,0.1,'#b9ad92'); } }""")
