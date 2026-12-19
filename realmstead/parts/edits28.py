# edits28: a market stall that is a stall (the owner, 19 December: "A lot of the builds that you make feel very blockish and
# kind of ridiculous. I want it to feel more real"). Looks only, every world: a stall's place, footprint and walking points
# are as they were.
#
# Its awning was three slabs 10 cm thick, flat, which the clay look rounded into cushions, on posts 20 cm square; its fruit
# and onions were balls of 21 and 22 cm (the critic wanted them counted from across the square) and its fish pale blue
# blobs. Now: posts of 12 cm on stone pads, the back pair taller, a beam along each side; an awning of canvas 2 cm thick
# sloping from the back posts' tops to past the front, in six stripes of the realm's colour and cream, a scalloped valance
# along its front edge; a plank top proud of the counter; produce at its true size, the crates full; fish silver with
# darker backs and tails, laid head to tail on a board and hung by the tail.

r("""  for(const [x,z,hh] of [[-1,0.5,2.2],[1,0.5,2.2],[-1,-0.5,2.4],[1,-0.5,2.4]]){ put(B,box,x,hh/2,z,0,0.2,hh,0.2,'#6b4f37'); put(B,box,x,0.16,z,0,0.24,0.32,0.24,'#54402e'); }
  put(B,box,0,0.45,0.25,0,2.1,0.9,0.6,'#8a6744');
  for(let i=0;i<3;i++){ const col=i%2?'#f1ebe0':ac; put(B,box,-0.8+i*0.8,i===1?2.3:2.36,0,0,0.82,0.1,1.56,col); put(B,box,-0.8+i*0.8,(i===1?2.3:2.36)-0.14,0.78,0,0.8,0.2,0.03,col); put(B,CGEO.ball,-0.8+i*0.8,(i===1?2.3:2.36)-0.24,0.78,0,0.4,0.09,0.03,col); }
  put(B,box,0,0.6,0.565,0,1.96,0.56,0.03,'#efe6d4'); put(B,box,0,0.36,0.57,0,1.96,0.09,0.03,ac);   // the cloth, with a band of the realm's colour
  put(B,box,0,2.08,0.5,0,2.0,0.07,0.07,'#5a4434');                                                   // the rail goods hang from""",
"""  // (edits28) the frame: posts 12 cm square on stone pads, the back pair taller; the counter's body under a plank top
  // a little proud of it all round
  for(const [x,z,hh] of [[-1,0.5,2.14],[1,0.5,2.14],[-1,-0.5,2.4],[1,-0.5,2.4]]){ put(B,box,x,hh/2,z,0,0.12,hh,0.12,'#6b4f37'); put(B,box,x,0.04,z,0,0.2,0.08,0.2,'#8f8a80'); }
  put(B,box,0,0.43,0.25,0,2.0,0.86,0.56,'#7d5c3c'); put(B,box,0,0.885,0.25,0,2.14,0.05,0.66,'#9a7650');
  // the awning: canvas 2 cm thick on a beam along each side, sloping from the back posts' tops to past the front, in six
  // stripes of the realm's colour and cream, a scalloped valance hanging from its front edge
  { const zb=-0.6, zf=0.72, yb=2.43, yf=2.13, a=Math.atan2(yb-yf,zf-zb), L=Math.hypot(zf-zb,yb-yf), zc=(zb+zf)/2, yc=(yb+yf)/2, n=6, sw=2.2/n;
    for(const sx of [-1,1]) put(B,box,sx*1.0,yc-0.06,zc,0,0.07,0.07,L-0.1,'#5a4434',0,a);
    for(let i=0;i<n;i++){ const x=-1.1+sw*(i+0.5), col=i%2?'#efe6d4':ac;
      put(B,box,x,yc,zc,0,sw+0.002,0.02,L,col,0,a);
      put(B,box,x,yf-0.075,zf+0.005,0,sw+0.002,0.13,0.014,col);
      put(B,CGEO.cyl,x,yf-0.14,zf+0.002,0,sw*0.48,0.012,0.05,col,0,Math.PI/2); } }   // CGEO.cyl's radius is 1: a scallop 5 cm deep, just behind the strip's face
  put(B,box,0,0.6,0.565,0,1.96,0.56,0.03,'#efe6d4'); put(B,box,0,0.36,0.57,0,1.96,0.09,0.03,ac);   // the cloth, with a band of the realm's colour
  put(B,box,0,2.05,0.5,0,2.0,0.05,0.05,'#5a4434');                                                   // the rail goods hang from""")

# the grocer: crates full of produce at its true size (apples of 8 cm, cabbages of 15, onions of 7.5); strings of onions
# and garlic hung small
r("""    const fr=['#b5533c','#7d9a4a','#cfa64a'];
    for(let i=0;i<3;i++){ const x=-0.66+i*0.66; put(B,box,x,T+0.07,0.25,0,0.54,0.14,0.46,'#a07a4a'); put(B,box,x,T+0.1,0.25,0,0.46,0.1,0.38,'#5a4028');
      for(let k=0;k<3;k++) put(B,ball,x-0.15+k*0.15,T+0.21+(k===1?0.06:0),0.19+(k%2)*0.12,k,0.105,0.1,0.105,shade(fr[i],0.9+k*0.1)); }
    for(const x of [-0.55,0.55]){ hang(x,0.2); for(let k=0;k<3;k++) put(B,ball,x,1.8-k*0.2,0.5,k,0.11,0.12,0.11,k%2?'#e6dcc6':'#b98ad0'); }   // strings of garlic and onions""",
"""    const q=mulberry((Math.round(s.x*31)^Math.round(s.z*17)^0x2b1)>>>0);
    const fill=(x,c,r,nx,nz)=>{ for(let i=0;i<nx;i++) for(let k=0;k<nz;k++) put(B,ball,x-0.25+(i+0.5)*(0.5/nx)+(q()-0.5)*0.012,T+0.15+r*0.55+q()*0.012,0.04+(k+0.5)*(0.36/nz)+(q()-0.5)*0.012,q()*6,r,r*0.92,r,shade(c,0.86+q()*0.24)); };
    for(let i=0;i<3;i++){ const x=-0.64+i*0.64; put(B,box,x,T+0.07,0.22,0,0.56,0.14,0.42,'#a07a4a'); put(B,box,x,T+0.1,0.22,0,0.5,0.1,0.36,'#4a3626'); }
    fill(-0.64,'#a8452f',0.042,6,4); fill(0,'#6f8f45',0.078,3,2); fill(0.64,'#b98a4a',0.038,6,4);
    for(const x of [-0.55,0.55]){ hang(x,0.12); for(let k=0;k<5;k++) put(B,ball,x+(k%2?0.025:-0.025),1.89-k*0.07,0.5,k,0.038,0.043,0.038,x<0?'#e6dcc6':'#a8683a'); }   // strings of garlic and onions""")

# the fishmonger: silver fish with darker backs and tails, head to tail on a wet board, three hung by the tail
r("""    put(B,box,0,T+0.03,0.25,0,1.8,0.06,0.52,'#9aa4a8');
    for(let i=0;i<4;i++){ const x=-0.66+i*0.44, c=i%2?'#7aa0b8':'#9ab8c8'; put(B,ball,x,T+0.12,0.25+(i%2?0.08:-0.08),0.45,0.27,0.07,0.1,c); put(B,ball,x+0.24,T+0.12,0.36+(i%2?0.08:-0.08),0.45,0.07,0.05,0.1,shade(c,0.85)); }
    for(const x of [-0.6,0,0.6]){ hang(x,0.12); put(B,ball,x,1.73,0.5,0,0.08,0.26,0.1,x?'#9ab8c8':'#7aa0b8'); put(B,ball,x,1.46,0.5,0,0.09,0.05,0.03,'#6a90a8'); }""",
"""    put(B,box,0,T+0.03,0.25,0,1.8,0.06,0.52,'#5e5246');
    const q=mulberry((Math.round(s.x*29)^Math.round(s.z*13)^0x3f7)>>>0);
    for(let i=0;i<7;i++){ const x=-0.75+i*0.25, L=0.3+q()*0.07, ry=(i%2?1:-1)*(Math.PI/2)+(q()-0.5)*0.25, c=shade('#aab2b4',0.92+q()*0.14), cs=Math.cos(ry), sn=Math.sin(ry), y=T+0.086;
      put(B,ball,x,y,0.25,ry,L/2,0.026,0.065,c);
      put(B,ball,x+0.038*sn,y+0.003,0.25+0.038*cs,ry,L*0.42,0.028,0.026,'#6a7476');
      put(B,ball,x-(L/2+0.03)*cs,y,0.25+(L/2+0.03)*sn,ry,0.036,0.009,0.05,shade(c,0.8)); }
    for(const x of [-0.6,0,0.6]){ const L=0.3+q()*0.06, c=shade('#aab2b4',0.92+q()*0.12); hang(x,0.08); put(B,ball,x,1.93,0.5,0,0.05,0.035,0.009,shade(c,0.8)); put(B,ball,x,1.91-L/2,0.5,0,0.06,L/2,0.026,c); put(B,ball,x+0.036,1.91-L/2,0.5,0,0.026,L*0.42,0.028,'#6a7476'); }""")

# the butcher: hams of a ham's size, the bone showing; strings of sausage links, not red eggs 18 cm across; a ham hung by
# its bone
CGEO_T = "CGEO.log=new THREE.CylinderGeometry(1,1,1,6);"
r(CGEO_T, CGEO_T+"\nCGEO.torus=new THREE.TorusGeometry(1,0.38,6,12);   // (edits28) a ring: ring loaves on a baker's rail")
r("""    for(const [x,c] of [[-0.55,'#b5533c'],[0.12,'#a8483e']]){ put(B,ball,x,T+0.2,0.25,0.3,0.3,0.17,0.19,c); put(B,ball,x+0.27,T+0.18,0.2,0.3,0.075,0.075,0.075,'#efe6d6'); }
    put(B,cyl,0.74,T+0.15,0.25,0,0.2,0.24,0.2,'#8a6744'); put(B,box,0.74,T+0.4,0.25,0.5,0.035,0.24,0.2,'#9aa0a8');
    for(const x of [-0.6,0]){ hang(x,0.14); for(let k=0;k<2;k++) put(B,ball,x,1.8-k*0.25,0.5,0,0.09,0.13,0.09,k?'#a8483e':'#b5533c'); }
    hang(0.6,0.12); put(B,ball,0.6,1.7,0.5,0,0.16,0.24,0.14,'#b5533c'); put(B,ball,0.6,1.95,0.5,0,0.05,0.07,0.05,'#efe6d6');""",
"""    for(const [x,c] of [[-0.55,'#a85440'],[-0.05,'#9c4a3a']]){ put(B,ball,x,T+0.12,0.25,0.3,0.17,0.08,0.11,c); put(B,ball,x+0.16,T+0.11,0.2,0.3,0.04,0.04,0.04,'#efe6d6'); }
    put(B,cyl,0.6,T+0.12,0.25,0,0.17,0.18,0.17,'#8a6744'); put(B,box,0.6,T+0.3,0.25,0.5,0.025,0.16,0.14,'#9aa0a8');
    for(const x of [-0.6,-0.1]){ hang(x,0.06); for(let k=0;k<6;k++) put(B,ball,x+(k%2?0.012:-0.012),1.945-k*0.085,0.5,0,0.024,0.045,0.024,k%2?'#8a4433':'#7d3d2e'); }   // strings of sausages
    hang(0.55,0.08); put(B,ball,0.55,1.79,0.5,0,0.085,0.17,0.075,'#9a5340'); put(B,ball,0.55,1.97,0.5,0,0.025,0.04,0.025,'#efe6d6');   // a ham hung by its bone""")

# the baker: round loaves and long ones of a loaf's size, rolls in a basket, ring loaves on the rail (a disc with a white
# middle, faceted, read as a sign of play)
r("""    for(let i=0;i<3;i++) put(B,ball,-0.68+i*0.42,T+0.14,0.34,i,0.2,0.12,0.2,shade('#c08a4a',0.9+i*0.1));
    for(let i=0;i<2;i++) put(B,ball,-0.45+i*0.5,T+0.1,0.08,0.25,0.36,0.085,0.11,i?'#d9a465':'#cf9856');
    put(B,cyl,0.7,T+0.1,0.3,0,0.24,0.2,0.24,'#b98a52'); for(let k=0;k<3;k++) put(B,ball,0.6+k*0.1,T+0.27+(k===1?0.06:0),0.25+(k%2)*0.1,k,0.11,0.09,0.11,shade('#d9a465',0.92+k*0.08));
    for(const x of [-0.5,0.5]){ hang(x,0.16); put(B,ball,x,1.74,0.5,0,0.17,0.17,0.06,'#c08a4a'); put(B,ball,x,1.74,0.5,0,0.08,0.08,0.065,'#f1ebe0'); }   // twists of bread""",
"""    for(let i=0;i<5;i++) put(B,ball,-0.74+i*0.26,T+0.09,0.36+(i%2)*0.04,i,0.11,0.07,0.11,shade('#c08a4a',0.9+(i%3)*0.07));   // round loaves
    for(let i=0;i<3;i++) put(B,ball,-0.6+i*0.4,T+0.07,0.1,0.2,0.2,0.05,0.065,i%2?'#d9a465':'#cf9856');                          // long loaves
    put(B,cyl,0.7,T+0.08,0.26,0,0.2,0.16,0.2,'#b98a52'); put(B,cyl,0.7,T+0.165,0.26,0,0.18,0.012,0.18,'#7a5a36');
    for(let k=0;k<4;k++) put(B,ball,0.62+(k%2)*0.14,T+0.2+(k>1?0.04:0),0.2+(k>>1)*0.12,k,0.07,0.05,0.07,shade('#d9a465',0.92+k*0.05));   // rolls in a basket
    for(const x of [-0.5,0.5]){ hang(x,0.1); put(B,CGEO.torus,x,1.85,0.5,0,0.085,0.085,0.085,'#c08a4a'); }                     // ring loaves""")
