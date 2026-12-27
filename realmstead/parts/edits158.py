# edits158 (the owner, 27 December: "I want you to make sure that all the textures in the game interact with each other, and nothing
# really clips. There shouldn't be any textures that sit on the same level. They should either sit above or below each other", "I see a
# lot of textures that clip between each other"). Two faces in one plane flicker against each other as you move. A finder goes over every
# part of every kind of building (tests/play/levelfind.mjs) and lists each place where that could be seen; here each is mended where it
# is made. Two rules: walls that meet no longer share their corner (one ends where the other begins), and a piece fixed to another
# stands at least 5 mm proud of it or sunk in it, as a joiner would have it. Nothing one walks on or into is moved.

# 1. a home's walls: the side walls stand between the front and the back wall
r("wall(false,x,-d/2,d/2,0,g,L,0);","wall(false,x,-d/2+t,d/2-t,0,g,L,0);")
r("wall(false,x,-od/2,od/2,g,g2,hs,H);","wall(false,x,-od/2+t,od/2-t,g,g2,hs,H);")
r("wall(false,x,-od/2,od/2,g2,g3,ts,H3);","wall(false,x,-od/2+t,od/2-t,g2,g3,ts,H3);")
r("wall(false,x,-od/2,od/2,g3,wh,qs,H4);","wall(false,x,-od/2+t,od/2-t,g3,wh,qs,H4);")
# a window's upright posts stand 12 mm back from its head and foot, its cross bar behind its upright one, and its frame ends short of
# a neighbouring opening's edge
r("Q(o.c,o.b-0.06,0,o.w+0.26,0.13,t+0.14,bc); Q(o.c,o.t+0.06,0,o.w+0.26,0.13,t+0.14,bc);","Q(o.c,o.b-0.06,0,o.w+0.244,0.13,t+0.14,bc); Q(o.c,o.t+0.06,0,o.w+0.244,0.13,t+0.14,bc);")
r("Q(o.c+s*(o.w/2+0.05),mid,0,0.13,hh+0.2,t+0.14,bc);","Q(o.c+s*(o.w/2+0.045),mid,0,0.13,hh+0.2,t+0.116,bc);")
r("Q(o.c,mid,0,o.w,0.07,0.07,bc);","Q(o.c,mid,0,o.w,0.06,0.054,bc);")
r("Q(o.c,o.b-0.15,-out*(t/2+0.06),o.w+0.34,0.05,0.13,bc); PK=pk0; }","Q(o.c,o.b-0.1465,-out*(t/2+0.06),o.w+0.34,0.057,0.13,bc); PK=pk0; }")
# the door's posts stand 12 mm into the doorway, before the wall's cut end; the lintels of the doors indoors hang 14 mm below it, and the
# sills beside them end 12 mm past it
r("put(B,box,D.dx+s*(D.dw/2+0.1),D.dh/2,z,0,0.2,D.dh+0.1,t+0.2,bc,0);","put(B,box,D.dx+s*(D.dw/2+0.094),D.dh/2,z,0,0.212,D.dh+0.1,t+0.2,bc,0);")
r("put(B,box,RW.dx,2.27,RW.z,0,1.34,0.14,t+0.08,bc);","put(B,box,RW.dx,2.256,RW.z,0,1.34,0.14,t+0.08,bc);")
r("put(B,box,RW.dx,g+2.22,RW.z,0,1.3,0.14,t+0.08,bc,H);","put(B,box,RW.dx,g+2.206,RW.z,0,1.3,0.14,t+0.08,bc,H);")
r("for(const [a,b] of [[-w/2+t,RW.dx-0.55],[RW.dx+0.55,w/2-t]])","for(const [a,b] of [[-w/2+t,RW.dx-0.538],[RW.dx+0.538,w/2-t]])")
r("for(const [a,b] of [[RW.x0,RW.dx-0.525],[RW.dx+0.525,ow/2-t]])","for(const [a,b] of [[RW.x0-0.012,RW.dx-0.513],[RW.dx+0.513,ow/2-t]])")

# 2. stairs: every flight as the first one: solid steps, each a little narrower than the one before it, and on each a paler tread
# board with a lip; the last step's body stops under its board, not level with the floor it leads to
r("put(B,CGEO.fbox,(S.x0+S.x1)/2,top/2,(z0+z1)/2,0,S.x1-S.x0,top,z1-z0+0.01,'#5e4534');","put(B,CGEO.fbox,(S.x0+S.x1)/2,(top-0.014)/2,(z0+z1)/2,0,S.x1-S.x0-(k%2)*0.012,top-0.014,z1-z0+0.01,'#5e4534');")
r("put(B,CGEO.fbox,(S2.x0+S2.x1)/2,(top+g)/2,(z0+z1)/2,0,S2.x1-S2.x0,top-g,z1-z0+0.01,k%2?'#7a5a3e':'#6b4f37',H); }","put(B,CGEO.fbox,(S2.x0+S2.x1)/2,(top-0.014+g)/2,(z0+z1)/2,0,S2.x1-S2.x0-(k%2)*0.012,top-0.014-g,z1-z0+0.01,'#5e4534',H); put(B,CGEO.fbox,(S2.x0+S2.x1)/2,top-0.01,(z0-0.035+z1)/2,0,S2.x1-S2.x0+0.02,0.04,z1-z0+0.035,['#a07c54','#967350','#a8835a'][k%3],H); }")
r("put(B,CGEO.fbox,(S.x0+S.x1)/2,(top+g2)/2,(z0+z1)/2,0,S.x1-S.x0,top-g2,z1-z0+0.01,k%2?'#7a5a3e':'#6b4f37',H3); }","put(B,CGEO.fbox,(S.x0+S.x1)/2,(top-0.014+g2)/2,(z0+z1)/2,0,S.x1-S.x0-(k%2)*0.012,top-0.014-g2,z1-z0+0.01,'#5e4534',H3); put(B,CGEO.fbox,(S.x0+S.x1)/2,top-0.01,(z0+z1+0.035)/2,0,S.x1-S.x0+0.02,0.04,z1-z0+0.035,['#a07c54','#967350','#a8835a'][k%3],H3); }")
# the stair up the outside wall: its landing a finger wider than its steps, its rail and posts on their outer edge
r("put(B,CGEO.fbox,sx,top/2,(z0+z1)/2,0,sw,top,z1-z0+0.01,k%2?sc1:sc2); }","put(B,CGEO.fbox,sx,(top-(k===n-1?0.01:0))/2,(z0+z1)/2,0,sw-(k%2)*0.014,top-(k===n-1?0.01:0),z1-z0+0.01,k%2?sc1:sc2); }")
r("put(B,CGEO.fbox,sx,g/2,(O.zl+O.zt)/2,0,sw,g,O.zt-O.zl,sc2);","put(B,CGEO.fbox,sx,g/2,(O.zl+O.zt)/2,0,sw+0.03,g,O.zt-O.zl,sc2);")
r("put(B,box,O.x0+0.03,g*0.5+0.95,O.zt+L*0.5,0,0.06,0.06,Math.hypot(g,L),'#5a4434',0,Math.atan2(g,L));","put(B,box,O.x0+0.02,g*0.5+0.95,O.zt+L*0.5,0,0.06,0.06,Math.hypot(g,L),'#5a4434',0,Math.atan2(g,L));")
r("put(B,box,O.x0+0.03,g*(k/4)+0.5,z,0,0.06,1.0,0.06,'#5a4434'); }","put(B,box,O.x0+0.02,g*(k/4)+0.5,z,0,0.074,1.0,0.074,'#5a4434'); }")
r("put(B,box,O.x0+0.03,g+0.95,(O.zl+O.zt)/2,0,0.06,0.06,O.zt-O.zl,'#5a4434'); put(B,box,sx,g+0.95,O.zl+0.03,0,sw,0.06,0.06,'#5a4434');","put(B,box,O.x0+0.02,g+0.95,(O.zl+O.zt)/2,0,0.06,0.06,O.zt-O.zl,'#5a4434'); put(B,box,sx+0.03,g+0.95,O.zl+0.02,0,sw-0.06,0.05,0.05,'#5a4434');")
r("for(const [px,pz] of [[O.x0+0.03,O.zl+0.03],[O.x0+0.03,O.zt]]) put(B,box,px,g+0.5,pz,0,0.07,1.0,0.07,'#5a4434');","for(const [px,pz] of [[O.x0+0.02,O.zl+0.02],[O.x0+0.02,O.zt]]) put(B,box,px,g+0.5,pz,0,0.09,1.0,0.09,'#5a4434');")

# 3. the boards of an upper floor end inside the walls, not level with their outer face
r("put(B,box,(S.x1+0.05+w/2)/2,g-0.06,0,0,w/2-S.x1-0.05,0.12,d-0.1,FLC,H);","put(B,box,(S.x1+w/2)/2,g-0.06,0,0,w/2-S.x1-0.1,0.12,d-0.1,FLC,H);")
r("put(B,box,(-w/2+S.x1+0.05)/2,g-0.06,(-d/2+S.zt)/2,0,S.x1+0.05+w/2,0.12,S.zt+d/2,FLC,H); put(B,box,(-w/2+S.x1+0.05)/2,g-0.06,(S.zb+0.05+d/2)/2,0,S.x1+0.05+w/2,0.12,d/2-S.zb-0.05,FLC,H);","put(B,box,(-w/2+S.x1+0.1)/2,g-0.06,(-d/2+0.05+S.zt)/2,0,S.x1+w/2,0.12,S.zt+d/2-0.05,FLC,H); put(B,box,(-w/2+S.x1+0.1)/2,g-0.06,(S.zb+d/2)/2,0,S.x1+w/2,0.12,d/2-S.zb-0.1,FLC,H);")
r("put(B,box,(-w/2+S2.x0-0.05)/2,g2-0.06,0,0,S2.x0-0.05+w/2,0.12,d-0.1,FLC,H3);","put(B,box,(-w/2+S2.x0)/2,g2-0.06,0,0,S2.x0-0.1+w/2,0.12,d-0.1,FLC,H3);")
r("put(B,box,(S2.x0-0.05+w/2)/2,g2-0.06,(-d/2+S2.zt)/2,0,w/2-S2.x0+0.05,0.12,S2.zt+d/2,FLC,H3);","put(B,box,(S2.x0-0.1+w/2)/2,g2-0.06,(-d/2+0.05+S2.zt)/2,0,w/2-S2.x0,0.12,S2.zt+d/2-0.05,FLC,H3);")
r("put(B,box,(S.x1+0.05+w/2)/2,g3-0.06,0,0,w/2-S.x1-0.05,0.12,d-0.1,FLC,H4);","put(B,box,(S.x1+w/2)/2,g3-0.06,0,0,w/2-S.x1-0.1,0.12,d-0.1,FLC,H4);")
r("put(B,box,(-w/2+S.x1+0.05)/2,g3-0.06,(-d/2+S.zt)/2,0,S.x1+0.05+w/2,0.12,S.zt+d/2,FLC,H4); put(B,box,(-w/2+S.x1+0.05)/2,g3-0.06,(S.zb+0.05+d/2)/2,0,S.x1+0.05+w/2,0.12,d/2-S.zb-0.05,FLC,H4);","put(B,box,(-w/2+S.x1+0.1)/2,g3-0.06,(-d/2+0.05+S.zt)/2,0,S.x1+w/2,0.12,S.zt+d/2-0.05,FLC,H4); put(B,box,(-w/2+S.x1+0.1)/2,g3-0.06,(S.zb+d/2)/2,0,S.x1+w/2,0.12,d/2-S.zb-0.1,FLC,H4);")

# 4. a home's timber frame, laid as a carpenter would peg it: braces deepest, then the studs, then the beams and the rail. The rail ran
# across the open doorway at the height of your waist: it stops at the door and at a shop's window
r("put(B,fb,0,1.05,z,0,w-0.1,0.12,0.05,bc);","{ let u=-w/2+0.05; for(const o of arr.filter(o=>o.door||o.shop).sort((p,q)=>p.c-q.c).concat({c:w/2+0.85,w:1.6,end:1})){ const e=o.end?w/2-0.05:o.c-o.w/2-0.19; if(e-u>0.1) put(B,fb,(u+e)/2,1.05,z,0,e-u,0.12,0.09,bc); u=o.c+o.w/2+0.19; } }")
r("alongX?put(B,box,(u0+u1)/2,y,f,0,u1-u0,hh,0.07,fcol,hid):put(B,box,f,y,(u0+u1)/2,0,0.07,hh,u1-u0,fcol,hid); };","alongX?put(B,box,(u0+u1)/2,y,f,0,u1-u0,hh,0.094,fcol,hid):put(B,box,f,y,(u0+u1)/2,0,0.094,hh,u1-u0,fcol,hid); };")
r("alongX?put(B,box,um,ym,f,Math.PI/2,0.07,L,0.12,fcol,0,th):put(B,box,f,ym,um,0,0.07,L,0.12,fcol,0,th); };","alongX?put(B,box,um,ym,f,Math.PI/2,0.046,L,0.12,fcol,0,th):put(B,box,f,ym,um,0,0.046,L,0.12,fcol,0,th); };")
# the square corner posts of a timber house end a finger below the stouter ones set cornerwise round them
r("put(B,box,sx*w/2,g/2,sz*d/2,0,0.24,g,0.24,bc);","put(B,box,sx*w/2,(g-0.012)/2,sz*d/2,0,0.24,g-0.012,0.24,bc);")

# 5. outside a home. The corner posts of each storey end short of the next one's; the roll along the ridge is laid in lengths of two
# widths, one lapping the other; the banner's gold hem hangs a finger below its cloth, its brackets each their own thickness
r("put(B,box,sx*(ow/2-0.03),(a+b)/2,sz*(od/2-0.03),Math.PI/4,ps*0.9,b-a,ps*0.9,pc,tag); }","put(B,box,sx*(ow/2-0.03),(a+b)/2,sz*(od/2-0.03),Math.PI/4,ps*0.9,b-a-0.03,ps*0.9,pc,tag); }")
r("put(B,box,u*L,wh+rh*sg+0.02,0,0,L/n+0.03,0.13,0.32,shade(rc,0.8),HR); } }","put(B,box,u*L,wh+rh*sg+0.02,0,0,L/n+0.03,0.13,i%2?0.34:0.32,shade(rc,0.8),HR); } }")
r("put(B,box,bx+ox,bot+0.025,zc,0,0.038,0.05,0.174,'#c9a23a',hb); }","put(B,box,bx+ox,bot+0.018,zc,0,0.044,0.052,0.188,'#c9a23a',hb); }")
r("put(B,box,bx,2.54,z0+0.25,0,0.03,0.03,0.64,ir,hb,-0.7);","put(B,box,bx,2.54,z0+0.25,0,0.022,0.03,0.64,ir,hb,-0.7);")
# the chimney: one stack in two lengths that meet, the upper one darkened by soot in three courses (a dark box stood a few
# millimetres round the top of a red one, and the two fought from afar)
upto("PSURF=stone?1:4; put(B,box,cx,y0+H1/2,cz,0,0.74,H1,0.64,c1,HR,lean);","'#3d302a',HR,lean); PSURF=undefined;","""PSURF=stone?1:4; { const hs=Math.min(1,H1*0.26), cl=Math.cos(lean), sl=Math.sin(lean), piece=(a,b,c)=>{ const m=(a+b)/2-H1/2; put(B,box,cx,y0+H1/2+m*cl,cz+m*sl,0,0.74,b-a,0.64,c,HR,lean); };
        piece(0,H1-hs,c1); for(let k=0;k<3;k++) piece(H1-hs+hs*k/3,H1-hs+hs*(k+1)/3,'#'+_rcA.set(c1).lerp(_rcB.set('#3d302a'),[0.4,0.72,0.92][k]).getHexString()); }
      put(B,box,cx,top-0.24,cz+dz*0.9,0,0.84,0.12,0.74,shade(c1,0.6),HR); PSURF=undefined;""")
# the hood over the door is left out where a balcony hangs over it: it stood up through the balcony's floor
r("const hv=hash2(Math.round(h.x*3),Math.round(h.z*3),901), fb=CGEO.fbox;","const hv=hash2(Math.round(h.x*3),Math.round(h.z*3),901), fb=CGEO.fbox, hoodOn=!h.shop&&!(GEN>=9&&two&&hv<0.32&&h.style!=='jetty'&&D&&Math.abs(D.dx)<1.2+(D.dw+1.1)/2);")
r("if(!h.shop) put(B,box,D.dx+s*(D.dw/2+0.34),D.dh+0.02,d/2+0.3,0,0.12,0.46,0.46,bc,HR); }","if(hoodOn) put(B,box,D.dx+s*(D.dw/2+0.34),D.dh+0.02,d/2+0.3,0,0.12,0.46,0.46,bc,HR); }")
r("if(!h.shop) put(B,CGEO.prismO,D.dx,D.dh+0.27,d/2+0.36,Math.PI/2,1.2,0.52,D.dw+1.1,rc,HR);","if(hoodOn) put(B,CGEO.prismO,D.dx,D.dh+(two?0.27:0.34),d/2+0.36,Math.PI/2,1.2,0.52,D.dw+1.1,rc,HR);")   # (over a cottage's door it lies on the eaves, a raised brow: 7 cm higher it is clear of them all along)

# 6. a shop's front and room
r("put(B,box,cx,2.27,fz+0.84,0,1.9,0.16,0.05,shade(fc,0.75));","put(B,box,cx,2.27,fz+0.84,0,1.924,0.16,0.05,shade(fc,0.75));")
r("put(B,box,sx,3.0,fz+0.5,0,0.06,0.06,1.0,'#2e2e32');","put(B,box,sx,2.985,fz+0.5,0,0.06,0.06,1.0,'#2e2e32');")
r("const em=(c,dy,dz,sy,sz)=>{ put(B,box,sx,2.55+dy,fz+0.75+dz,0,0.1,sy,sz,c); };","let emN=0; const em=(c,dy,dz,sy,sz)=>{ put(B,box,sx,2.55+dy,fz+0.75+dz,0,0.1+0.012*emN++,sy,sz,c); };   // (each piece of the sign's picture laid on the one before)")
r("put(B,box,cx+0.75,0.75,fz-1.02,0,0.2,0.3,0.1,'#4a4c54');","put(B,box,cx+0.765,0.75,fz-1.02,0,0.2,0.3,0.1,'#4a4c54');")
r("put(B,box,cx,1.78,fz-1.5,0,1.3,0.1,0.1,wood); put(B,box,cx,0.98,fz-1.0,0,1.3,0.1,0.1,wood);","put(B,box,cx,1.735,fz-1.5,0,1.33,0.08,0.08,wood); put(B,box,cx,0.935,fz-1.0,0,1.33,0.08,0.08,wood);")
r("put(B,box,cx,1.76,fz-1.3,0,1.5,0.08,0.08,wood);","put(B,box,cx,1.74,fz-1.3,0,1.52,0.066,0.066,wood);")
r("put(B,box,cx,1.4,fz-1.4,0,1.9,0.1,0.1,wood);","put(B,box,cx,1.385,fz-1.4,0,1.93,0.1,0.12,wood);")
r("put(B,box,cx-0.6+i*0.4,1.12,fz+0.24,0,0.12,0.16,0.12,i%2?'#5a3a24':'#7a5a3a'); }","put(B,box,cx-0.6+i*0.4,1.12,fz+0.244,0,0.106,0.16,0.114,i%2?'#5a3a24':'#7a5a3a'); }")
r("put(B,box,cx+0.3,1.0,fz-1.48,0,0.6,1.0,0.08,wood); for(const s of [-0.3,0.3]) put(B,box,cx+0.3+s,0.72,fz-1.2,0,0.07,0.36,0.6,wood);","put(B,box,cx+0.3,1.0,fz-1.488,0,0.576,1.0,0.08,wood); for(const s of [-0.3,0.3]) put(B,box,cx+0.3+s,0.72,fz-1.2,0,0.07,0.36,0.62,wood);")
r("for(const f of [0.25,0.75]) put(B,CGEO.cyl,x,hh*f,z,0,0.375,0.05,0.375,'#3a3a40'); }","for(const f of [0.2,0.78]) put(B,CGEO.cyl,x,hh*f+x*0.004,z,0,0.375,0.05,0.375,'#3a3a40'); }")
# a school's board stands clear of the wall behind it, its tray before it
r("put(B,box,0,1.6,-d/2+0.32,0,w*0.55,1.1,0.06,'#2e3a34'); put(B,box,0,2.2,-d/2+0.32,0,w*0.6,0.1,0.1,wood);","put(B,box,0,1.6,-d/2+0.345,0,w*0.55,1.1,0.06,'#2e3a34'); put(B,box,0,2.2,-d/2+0.35,0,w*0.6,0.1,0.1,wood);")
# a loom's beams pass through its uprights and show their ends
r("put(B,box,x,y+1.62,z,0,0.12,0.1,1.1,wood,tag); put(B,box,x,y+0.32,z,0,0.16,0.16,1.1,wood,tag);","put(B,box,x,y+1.62,z,0,0.12,0.1,1.14,wood,tag); put(B,box,x,y+0.32,z,0,0.16,0.16,1.14,wood,tag);")
# the lamp by a door: its corner bars stand inside its plates
r("for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) put(B,box,x+a*0.07,y+0.22,lz+b*0.07,0,0.018,0.24,0.018,ir);","for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) put(B,box,x+a*0.066,y+0.22,lz+b*0.066,0,0.018,0.24,0.018,ir);")

# 7. a home's workshop wing. Its lean-to roof lay 9 to 32 cm above its walls, with a square block standing up through it near the house:
# the walls now run up to the roof's underside. A window with two bars and no glass in place of a blue board; the logs of its pile lie
# side by side (they were spaced along their own length, one inside another), with bark and cut ends
r("CGEO.torus=new THREE.TorusGeometry(1,0.38,6,12);","CGEO.wedge=(()=>{ const a=[-0.5,0], b=[0.5,0], c=[-0.5,1], p=[], v=(q,z)=>p.push(q[0],q[1],z), side=(q,s)=>{ v(q,0.5); v(q,-0.5); v(s,0.5); v(s,0.5); v(q,-0.5); v(s,-0.5); }; v(a,0.5); v(b,0.5); v(c,0.5); v(a,-0.5); v(c,-0.5); v(b,-0.5); side(b,c); side(c,a); side(a,b); const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.computeVertexNormals(); g.userData.clay=g; return g; })();   // (edits158) a wall's top under a sloping roof: one wide, one high at its left end and nothing at its right, one thick\nCGEO.torus=new THREE.TorusGeometry(1,0.38,6,12);")
upto("put(B,box,cx,wl/2,Wg.z0+t/2,0,ww,wl,t,wc); put(B,box,Wg.x0+0.65,wl+0.25,Wg.z0+t/2,0,1.3,0.5,t,wc);","put(B,box,Wg.x1+0.04,1.55,cz+s*0.45,0,0.04,0.55,0.3,sc);","""const under=x=>wl+(hi-wl)*(Wg.x1+0.5-x)/(ww+0.5), yb=under(Wg.x1)+0.04, yt=under(Wg.x0)+0.04;   // the roof's underside; the walls' tops lie 4 cm up inside it
    for(const zz of [Wg.z0+t/2,Wg.z1-t/2]) put(B,CGEO.wedge,cx,yb,zz,0,ww,yt-yb,t,wc);
    put(B,box,cx,yb/2,Wg.z0+t/2,0,ww,yb,t,wc);
    { const ox=Wg.x1-t/2, wz=0.31, b0=1.25, b1=1.85, a=Wg.z0+t, b=Wg.z1-t; put(B,box,ox,yb/2,(a+cz-wz)/2,0,t,yb,cz-wz-a,wc); put(B,box,ox,yb/2,(cz+wz+b)/2,0,t,yb,b-cz-wz,wc); put(B,box,ox,b0/2,cz,0,t,b0,wz*2,wc); put(B,box,ox,(b1+yb)/2,cz,0,t,yb-b1,wz*2,wc);
      for(const y of [b0-0.04,b1+0.04]) put(B,box,ox,y,cz,0,t+0.12,0.1,wz*2+0.24,bc); for(const s of [-1,1]) put(B,box,ox,(b0+b1)/2,cz+s*(wz+0.035),0,t+0.096,b1-b0+0.1,0.1,bc); for(const s of [-1,1]) put(B,box,ox,(b0+b1)/2,cz+s*0.1,0,0.045,b1-b0,0.045,bc);
      PSURF=2.1; for(const s of [-1,1]) put(B,box,Wg.x1+0.045,(b0+b1)/2,cz+s*(wz+0.25),0,0.05,b1-b0+0.06,0.3,sc); PSURF=undefined; }
    for(const [a,b] of [[Wg.x0,Wg.dx0],[Wg.dx1,Wg.x1]]) put(B,box,(a+b)/2,yb/2,Wg.z1-t/2,0,b-a,yb,t,wc);
    put(B,box,(Wg.dx0+Wg.dx1)/2,(2.1+yb)/2,Wg.z1-t/2,0,Wg.dx1-Wg.dx0,yb-2.1,t,wc);
    put(B,box,(Wg.dx0+Wg.dx1)/2,2.14,Wg.z1+0.02,0,Wg.dx1-Wg.dx0+0.24,0.16,t+0.06,bc);
    for(const z of [Wg.z0,Wg.z1]) put(B,box,Wg.x1,(yb-0.05)/2,z,0,0.2,yb-0.05,0.2,bc);""")
r("put(B,CGEO.cyl,Wg.x1-0.5,0.14+i*0.24,Wg.z1-1.4+j*0.26+i*0.13,0,0.12,1.0,0.12,i%2?'#a0784a':'#8a6440',0,Math.PI/2);","put(B,CGEO.log,Wg.x1-t-0.175-j*0.245-i*0.1225,0.176+i*0.21,wingPile(Wg)+((i*3+j)%3-1)*0.03,0,0.12,1.0,0.12,'#6b5038',0,Math.PI/2);")
r("put(B,box,Wg.x1-t/2,0.16,cz,0,t+0.1,0.3,wd+0.1,c1);","put(B,box,Wg.x1-t/2,0.16,cz,0,t+0.1,0.3,wd-0.1-2*t,c1);")
r("// the wing's back, outer and front walls (a doorway in the front), and its workbench: [x, z, half-w, half-d, lo, hi]\n","const wingPile=Wg=>(Wg.z0+1.0+Wg.z1-HT-0.05)/2;   // (edits158) where its woodpile lies along the outer wall: the middle of the logs\n// the wing's back, outer and front walls (a doorway in the front), and its workbench: [x, z, half-w, half-d, lo, hi]\n")
r("[cx,Wg.z0+0.6,0.75,0.36,undefined,1.1]];\n}","[cx,Wg.z0+0.6,0.75,0.36,undefined,1.1],[Wg.x1-t-0.42,wingPile(Wg),0.36,0.52,undefined,0.62,1],[Wg.x0+0.45,Wg.z1-0.9,0.24,0.24,undefined,0.8,1]];   // (edits158: and its woodpile and barrel)\n}")
r("for(const w of wingWalls(hs)){ const r=rotL(hs.x,hs.z,hs.ry,w[0],w[1]); col({x:r[0],z:r[1],rot:hs.ry,hx:w[2],hz:w[3],house:true,own:hs,","for(const w of wingWalls(hs)){ const r=rotL(hs.x,hs.z,hs.ry,w[0],w[1]); col({x:r[0],z:r[1],rot:hs.ry,hx:w[2],hz:w[3],house:true,own:hs,fx:w[6]?1:undefined,")

# 8. the cathedral. Its two towers stand 14 cm proud of the front and the side walls (their faces were level with them over 140 m2);
# the piers between its windows 8 cm proud inside and out; its walls meet at the corners; its tall windows are one pane to their top
r("put(B,box,x,1.5,0,0,t,3,d,stone); ","put(B,box,x,1.5,0,0,t,3,d-2*t,stone); ")
r("put(B,box,x,g-1.2,0,0,t,2.4,d,stone); ","put(B,box,x,g-1.2,0,0,t,2.4,d-2*t,stone); ")
r("put(B,fb,x,g/2,z-1.7,0,t,g,0.9,stone2);","put(B,fb,x,g/2,z-1.7,0,t+0.16,g,0.9,stone2);")
r("put(B,fb,x,6.3,z,0,t*0.4,6.4,2.4,glass[(i+(sx>0?2:0))%5]); put(B,fb,x,6.3,z,0,t*0.5,6.4,0.1,'#2a2622'); put(B,fb,x,9.6,z,0,t*0.4,0.9,1.4,glass[(i+3)%5]); }","put(B,fb,x,6.3,z,0,t*0.4,6.7,2.5,glass[(i+(sx>0?2:0))%5]); put(B,fb,x,6.3,z,0,t*0.56,6.72,0.1,'#2a2622'); put(B,fb,x,8.5,z,0,t*0.5,0.09,2.5,'#2a2622'); }")
r("put(B,CGEO.arch,D.dx,ys,d/2-t/2,0,aw,ah,t,stone2);","put(B,CGEO.arch,D.dx,ys,d/2-t/2,0,aw,ah,t+0.05,stone2);")
r("put(B,CGEO.cyl8,x,ys/2,z,0,0.13,ys,0.13,stone2); put(B,box,x,ys-0.1,z,0,0.38,0.2,0.38,stone); put(B,box,x,0.12,z,0,0.38,0.24,0.38,stone); } }","put(B,CGEO.cyl8,x,(ys-0.05)/2,z,0,0.13,ys-0.05,0.13,stone2); put(B,box,x,ys-0.1-k*0.012,z,0,0.38,0.2,0.38,stone); put(B,box,x,0.12-k*0.012,z,0,0.38,0.24,0.38,stone); } }")
r("put(B,box,x,(g+11)/2,z,0,3.2,g+11,3.2,stone2,H); put(B,box,x,g+11.2,z,0,3.6,0.4,3.6,stone,H);","put(B,box,x,(g+11)/2,z,0,3.48,g+11,3.48,stone2,H); put(B,box,x,g+11.2,z,0,3.88,0.4,3.88,stone,H);")
r("put(B,box,x+a*1.5,g+11.9,z+b*1.5,0,0.5,1,0.5,stone,H);","put(B,box,x+a*1.64,g+11.9,z+b*1.64,0,0.5,1,0.5,stone,H);")
r("put(B,fb,x+a*1.62,g+8.6,z+b*1.62,0,b?0.9:0.06,2.6,b?0.06:0.9,'#2a2622',H);","put(B,fb,x+a*1.76,g+8.6,z+b*1.76,0,b?0.9:0.06,2.6,b?0.06:0.9,'#2a2622',H);")
r("put(B,CGEO.cone4,x,g+15.6,z,Math.PI/4,2.2,8.4,2.2,'#4f545c',H); put(B,fb,x,g+20.2,z,0,0.12,1.2,0.12,'#e2b33a',H); put(B,fb,x,g+20.4,z,0,0.6,0.12,0.12,'#e2b33a',H);","put(B,CGEO.cone4,x,g+15.6,z,Math.PI/4,2.4,8.4,2.4,'#4f545c',H); put(B,fb,x,g+20.2,z,0,0.12,1.2,0.12,'#e2b33a',H); put(B,fb,x,g+20.4,z,0,0.6,0.12,0.1,'#e2b33a',H);")
r("{ const zf=z+1.6, gl='#232a36';","{ const zf=z+1.74, gl='#232a36';")
r("put(B,CGEO.cyl,x,8.3,zf+0.03,0,0.65,0.06,0.65,stone,undefined,Math.PI/2);","put(B,CGEO.cyl,x,8.3,zf+0.022,0,0.65,0.06,0.65,stone,undefined,Math.PI/2);")
r("put(B,CGEO.cyl,x,8.3,zf+0.065,0,0.4,0.03,0.4,gl,undefined,Math.PI/2);","put(B,CGEO.cyl,x,8.3,zf+0.058,0,0.4,0.03,0.4,gl,undefined,Math.PI/2);")
r("put(B,fb,0,2.2,-d/2+1.6,0,0.12,1.4,0.12,'#e2b33a'); put(B,fb,0,2.55,-d/2+1.6,0,0.7,0.12,0.12,'#e2b33a');","put(B,fb,0,2.2,-d/2+1.6,0,0.12,1.4,0.12,'#e2b33a'); put(B,fb,0,2.55,-d/2+1.6,0,0.7,0.12,0.1,'#e2b33a');")

# 9. the market hall, the guild hall, the chapel and the smithy: walls that meet at the corners, frames of two depths, windows' round
# heads a few millimetres behind the panes under them, pew ends a finger above the backs between them
r("put(B,fb,x,0.15,z,0,0.6,0.3,0.6,'#8f8a80'); put(B,fb,x,g-0.35,z,0,0.9,0.18,0.18,beam); }","put(B,fb,x,0.15,z,0,0.56,0.3,0.56,'#8f8a80'); put(B,fb,x,g-0.35,z,0,0.9,0.18,0.18,beam); }")
r("put(B,box,x,g/2,0,0,t,g,d,wc); for(let z=-d/2+1.6;","put(B,box,x,g/2,0,0,t,g,d-2*t,wc); for(let z=-d/2+1.6;")
r("put(B,fb,0,g-0.1,d/2+0.03,0,w,0.22,0.08,bc); put(B,fb,0,2.0*1.8,d/2+0.03,0,w,0.18,0.08,bc);","put(B,fb,0,g-0.1,d/2+0.04,0,w+0.03,0.22,0.1,bc); put(B,fb,0,2.0*1.8,d/2+0.04,0,w+0.03,0.18,0.1,bc);")
r("y=g+0.6+k*1.1; put(B,box,0,y,z,0,ww,1.2,t,wc,H);","y=g+0.6+k*1.1; put(B,box,0,k?y+0.05:y,z,0,ww,k?1.1:1.2,t,wc,H);")
r("for(const sx of [-1,1]) put(B,box,sx*(w/2-t/2),g/2,0,0,t,g,d,wc);\n  if(D){","for(const sx of [-1,1]) put(B,box,sx*(w/2-t/2),g/2,D?0:t/2,0,t,g,D?d-2*t:d-t,wc);\n  if(D){")
r("put(B,box,sx*1.5+e*0.87,0.5,-0.52+r*1.15,0,0.07,1.0,0.5,'#5a4434'); }","put(B,box,sx*1.5+e*0.87,0.515,-0.52+r*1.15,0,0.07,1.03,0.5,'#5a4434'); }")
r("put(B,CGEO.cyl,x,3.45,z+zs*0.03,0,0.415,0.06,0.415,st,0,Math.PI/2);","put(B,CGEO.cyl,x,3.45,z+zs*0.022,0,0.415,0.06,0.415,st,0,Math.PI/2);")
r("put(B,CGEO.cyl,x,3.45,z+zs*0.065,0,0.275,0.03,0.275,'#2c3a52',0,Math.PI/2); PANE=false;","put(B,CGEO.cyl,x,3.45,z+zs*0.057,0,0.275,0.03,0.275,'#2c3a52',0,Math.PI/2); PANE=false;")
r("put(B,box,x,1.9,z+zs*0.09,0,0.99,0.1,0.18,st); }","put(B,box,x,1.89,z+zs*0.09,0,0.99,0.1,0.18,st); }")
r("put(B,box,sx*(w/2-0.225),(g-0.2)/2,zs*(d/2+0.05),0,0.65,g-0.2,0.1,st); }","put(B,box,sx*(w/2-0.275),(g-0.2)/2,zs*(d/2+0.05),0,0.55,g-0.2,0.1,st); }")
r("PANE=true; put(B,CGEO.cyl,tx+ox*1.31,g+3.2,oz*1.31,ry,0.3,0.06,0.3,'#2a2a2e',H,Math.PI/2); PANE=false;","PANE=true; put(B,CGEO.cyl,tx+ox*1.303,g+3.2,oz*1.303,ry,0.3,0.06,0.3,'#2a2a2e',H,Math.PI/2); PANE=false;")
r("put(B,box,0,g-0.2,d/2-0.2,0,w,0.3,0.25,'#5a4434');","put(B,box,0,g-0.2,d/2-0.2,0,w+0.05,0.3,0.26,'#5a4434');")
r("put(B,box,0,g-0.12,d/2+0.02,0,w,0.2,0.06,bc);","put(B,box,0,g-0.12,d/2+0.02,0,w,0.2,0.09,bc);")
r("em('#5a3a24',-0.06,-0.06,0.36,0.16); em('#5a3a24',-0.19,0.08,0.1,0.34);","em('#5a3a24',-0.06,-0.06,0.36,0.16); em('#5a3a24',-0.183,0.08,0.1,0.34);")
r("put(B,box,bx+ox,bot+0.018,zc,","put(B,box,bx+ox,bot+0.018-(i%2)*0.006,zc,")
# the cooper's barrels stand beside each other (they stood 2 cm in one another)
r("for(const [x,z,hh] of [[cx-0.6,fz-2.1,0.9],[cx+0.1,fz-2.15,0.9],[cx+0.8,fz-2.0,0.7]]){","for(const [x,z,hh] of [[cx-0.66,fz-2.1,0.9],[cx+0.1,fz-2.12,0.9],[cx+0.86,fz-2.05,0.7]]){")

# 10. a market stall: its counter's top a finger proud of the cloth before it, each stripe of its awning lapping the next
r("put(B,box,0,0.885,0.25,0,2.14,0.05,0.66,'#9a7650');","put(B,box,0,0.885,0.255,0,2.14,0.05,0.68,'#9a7650');")
r("put(B,box,x,yc,zc,0,sw+0.002,0.02,L,col,0,a);","put(B,box,x,yc+(i%2)*0.006,zc,0,sw+0.012,0.02,L+(i%2)*0.012,col,0,a);")
r("put(B,box,x,yf-0.075,zf+0.005,0,sw+0.002,0.13,0.014,col);","put(B,box,x,yf-0.075+(i%2)*0.006,zf+0.005+(i%2)*0.006,0,sw+0.012,0.13,0.014,col);")
r("put(B,CGEO.cyl,x,yf-0.14,zf+0.002,0,sw*0.48,0.012,0.05,col,0,Math.PI/2); } }","put(B,CGEO.cyl,x,yf-0.14,zf+0.006+(i%2)*0.006,0,sw*0.48,0.005,0.05,col,0,Math.PI/2); } }")
r("put(B,box,0,0.36,0.57,0,1.96,0.09,0.03,ac);","put(B,box,0,0.36,0.57,0,1.98,0.09,0.034,ac);")
r("put(B,box,-0.62+i*0.62,1.24,0.5,0,0.48,0.05,0.035,shade(cl[(i*2+1)%4],0.8)); }","put(B,box,-0.62+i*0.62,1.24,0.5,0,0.494,0.05,0.044,shade(cl[(i*2+1)%4],0.8)); }")

# 11. what stands outside the houses. A river gate's and a bridge's arches end where the deck begins (they ran 5 cm up into its face) and
# meet each other edge to edge, so do the steps down to the water; a grille's cross bars are laid over its uprights
r("ah=top-0.55-ab, T=0.7;","ah=top-0.6-ab, T=0.7;")
r("aw=2*W/n, ab=-0.3, ah=top-0.55-ab;","aw=2*W/n, ab=-0.3, ah=top-0.6-ab;")
r("put(B,arch,x,Y(ab),z-sz*T/2,0,aw+0.01,ah,T,S1);","put(B,arch,x,Y(ab),z-sz*T/2,0,aw,ah,T,S1);")
r("put(B,arch,-W+aw*(i+0.5),Y(ab),0,0,aw+0.01,ah,2*F,S1);","put(B,arch,-W+aw*(i+0.5),Y(ab),0,0,aw,ah,2*F,S1);")
r("put(B,box,x,Y(ab+ah*f),z-sz*0.3,0,aw*0.84,0.07,0.07,IRON); }","put(B,box,x,Y(ab+ah*f),z-sz*0.3,0,aw*0.84,0.06,0.094,IRON); }")
r("put(B,box,xk,Y((bed+yk)/2),zw+ps*0.85,0,run+0.01,yk-bed,1.7,S2); } }","put(B,box,xk,Y((bed+yk)/2),zw+ps*0.85,0,run,yk-bed,1.7,S2); } }")
# a stable's posts go up into its roof; the dark behind a woodpile's logs stays under their tops; a banner's hem hangs below its cloth
r("for(const x of [-L/2,L/2]) for(const z of [-Dp/2,Dp/2]) put(B,box,x,1.5,z,0,0.24,2.8,0.24,OS.dark); break; }","for(const x of [-L/2,L/2]) for(const z of [-Dp/2,Dp/2]) put(B,box,x,1.525,z,0,0.24,2.85,0.24,OS.dark); break; }")
r("put(B,box,0,0.45,0,0,L-0.06,0.74,0.44,'#4a3826');","put(B,box,0,0.44,0,0,L-0.06,0.72,0.44,'#4a3826');")
r("put(B,box,xm,bot+0.03,zm,ry,0.026,0.06,L+0.006,OS.gold);","put(B,box,xm,bot-0.03,zm,ry,0.026,0.06,L+0.006,OS.gold);")
# the weed line at a quay stands a little proud of the stone it grows on and stops short of the corner
r("put(B,box,0,Y(0.2),zw+ps*(stw-0.015),0,L,0.7,0.04,WL);","put(B,box,0,Y(0.2),zw+ps*(stw-0.015),0,L-0.02,0.7,0.04,WL);")
# a gravestone's cross leans as one piece; a garden bed's boards meet at the corners; a cart's sides run past its floor; a stone dragon's
# wings cross one before the other
r("put(B,box,0,0.78,0,0,0.6,0.12,0.12,sc,0,lr); }","put(B,box,0,0.78,0.23*Math.sin(lr),0,0.6,0.12,0.1,sc,0,lr); }")
r("for(const x of [-3.03,3.03]) put(B,box,x,0.12,0,0,0.07,0.24,1.40,'#6b4f37');","for(const x of [-3.03,3.03]) put(B,box,x,0.12,0,0,0.07,0.24,1.39,'#6b4f37');")
r("for(const z of [-0.6,0.6]) put(B,box,0,0.95,z,0,2.2,0.35,0.06,OS.wood); put(B,box,-1.1,0.95,0,0,0.06,0.35,1.2,OS.wood);","for(const z of [-0.6,0.6]) put(B,box,0,0.95,z,0,2.23,0.35,0.06,OS.wood); put(B,box,-1.1,0.94,0,0,0.06,0.33,1.2,OS.wood);")
r("vane(s*0.3,T+0.95,s*1.5,T+2.1,0.1,1.0);","vane(s*0.3,T+0.95,s*1.5,T+2.1,0.1+s*0.005,1.0);")

# 12. a town's walls: parts/walls.js in place of the blocks (2500 m2 of tower floors lay level with the walk, 1300 m2 of wall ends stood one in
# another, each in its own shade). A shape made for one place is known by its measures (hk), so a town made again keeps the squares that are
# as they were; the walls of a great capital are worked out a few milliseconds a frame like the rest of it (they were one step)
cut("function wallParts(c,put,fc,at){","const meshJobs=new Set();",rd('walls.js')+"\n")
r("num(p.g.id); for(let i=0;i<15;i++)","num(p.g.userData.hk||p.g.id); for(let i=0;i<15;i++)")
r("tile=-1; wallParts(c,put,fc,at); if(pause()){ yield; t0=performance.now(); }","tile=-1; yield* wallPartsGen(c,put,fc,at,pause); if(pause()){ yield; t0=performance.now(); }")
# the gate that falls before an enemy is the same grating as the one that hangs in the arch, one shape (it was nine sparse bars), as high as
# the arch, and 12 mm off the hanging one so the two never lie level; the walk over a gateway has its breastwork and rail to keep you on it (you
# were held at an edge with nothing drawn there)
upto("if(!P){ if(!PORTC.mat) PORTC.mat=toonMat({color:0x3a3a40});","scene.add(grp); P={grp,g:null}; PORTC.pool.push(P); }","if(!P){ if(!PORTC.mat) PORTC.mat=toonMat({color:0x3a3a40}); const m=new THREE.Mesh(CGEO.box,PORTC.mat); m.castShadow=true; scene.add(m); P={grp:m,g:null}; PORTC.pool.push(P); }")
upto("P.g=g; const wh=c.K.wallH, lo=Math.max(wh-2.2,4.2),","m.position.set(0,y0+0.35+m.userData.h*(lo-0.6)/2,-0.3); } }","P.g=g; const AC=gateArch(c.K.wallH), y=(1-g.drop)*(AC-0.62); P.grp.visible=true; P.grp.geometry=portGeo(portRows(AC,y)); P.grp.rotation.y=a.ry; P.grp.position.set(a.x-Math.sin(a.ry)*0.312+Math.cos(a.ry)*0.012,a.y+y,a.z-Math.cos(a.ry)*0.312-Math.sin(a.ry)*0.012); }")
# (what stands high over a gateway takes no room in the street beneath it: whether a spot in a town is free is asked without a height)
r("if(L) for(const w of L) if(colHit(w,x,z,r)) return true; } return false; }","if(L) for(const w of L) if(colHit(w,x,z,r)&&!w.over) return true; } return false; }")
r("if(L) for(const w of L) if(w.own!==own&&colHit(w,x,z,r)) return true; }","if(L) for(const w of L) if(w.own!==own&&colHit(w,x,z,r)&&!w.over) return true; }")
r("const L=cityGrid.get(cgKey(i+a,j+b)); if(L) for(const w of L) out.push(w); } return out; }","const L=cityGrid.get(cgKey(i+a,j+b)); if(L) for(const w of L) if(!w.over) out.push(w); } return out; }")
r("const L=cityColsAt(x,z); if(L) for(const w of L) if(colHit(w,x,z,0.3)) return true;","const L=cityColsAt(x,z); if(L) for(const w of L) if(colHit(w,x,z,0.3)&&!w.over) return true;")
r("const L=cityColsAt(x,z); if(L) for(const w of L) if(colHit(w,x,z,0.01)) return w.house?","const L=cityColsAt(x,z); if(L) for(const w of L) if(colHit(w,x,z,0.01)&&!w.over) return w.house?")
r("c.arches.push({x:gx,z:gz,y:groundAt(gx,gz),ry:face,w:7.2});","c.arches.push({x:gx,z:gz,y:groundAt(gx,gz),ry:face,w:7.2}); gateEdge(c,col,gx,gz,face,TOP);")
r("c.arches.push({x:cx,z:cz,y:groundAt(cx,cz),ry,w:7.2});","c.arches.push({x:cx,z:cz,y:groundAt(cx,cz),ry,w:7.2}); gateEdge(c,col,cx,cz,ry,TOP);")

# 13. the great wall round a realm (parts/walls.js, last part): its stretches stood 30 cm in one another, each in its own shade, its battlement
# on the town's side ("the bricks are on the wrong side"), trees and rocks grew through it, and stretches ran on into its gateways. Now each ends
# where the next begins, all of one stone, the battlement is outside and keeps you on the walk, a gateway stands between two pillars and is as
# wide as it looks, the wall ends in a pillar wherever it ends, and what grew in its way is cleared
r("(big?tall:segs).push(w); add(w); if(big) ring.set(i,w);","(big?tall:segs).push(w); add(w); if(big){ w.tall=true; ring.set(i,w); }")
r("add({x,z,rot:-a-Math.PI/2,hx:segLen/2,hz:0.5,animal:true,br:4}); if(OF)","add({x,z,rot:-a-Math.PI/2,hx:segLen/2,hz:0.5,animal:true,br:4,tall:big}); if(OF)")
r("if(big) add({x,z,rot:-ga-Math.PI/2,hx:gapHalf*rg,hz:0.5,animal:true,br:4});","if(big) add({x,z,rot:-ga-Math.PI/2,hx:gapHalf*rg,hz:0.5,animal:true,br:4,tall:true});")
r("const pa=ga+s*gapHalf*1.05, px=","const pa=ga+s*gapHalf*(big?1.2:1.05), px=")
r("const p={x:px,z:pz,y:groundAt(px,pz),post:true,rot:-pa,fac:t.fac,big,pr:big?0.85:0.55}; posts.push(p); add(p);","""if(big){ const p={x:px,z:pz,rot:0,hx:PILLAR,hz:PILLAR,br:3.2,fac:t.fac,top:groundAt(px,pz)+TALL_WALL}; for(let k=0;k<5;k++){ const w=ring.get((gi+s*k+n)%n); if(!w||(w.x-x)*(px-x)+(w.z-z)*(pz-z)<0) continue; if(Math.hypot(w.x-px,w.z-pz)<w.hx+2.4){ tallTrim(w,{x,z},p); p.top=Math.max(p.top,w.hi); } break; }
          if(s<0) tallSide=p; else tallGate(tallSide,p,ga,t.fac,pillars,arcs,flags,add); continue; }
        const p={x:px,z:pz,y:groundAt(px,pz),post:true,rot:-pa,fac:t.fac,big,pr:0.55}; posts.push(p); add(p);""")
r("if(s===1) flags.push({x:px+Math.cos(ga)*0.5,z:pz+Math.sin(ga)*0.5,y:p.y+(big?4.2:2.7),rot:-ga-Math.PI/2,fac:t.fac});\n      }\n    }\n","if(s===1) flags.push({x:px+Math.cos(ga)*0.5,z:pz+Math.sin(ga)*0.5,y:p.y+2.7,rot:-ga-Math.PI/2,fac:t.fac});\n      }\n    }\n    if(big) yield* tallFinish(ring,n,t,pillars,add);\n")
r("const segs=[], tall=[], posts=[], flags=[], steps=[], rails=[], stones=[];","const segs=[], tall=[], posts=[], pillars=[], arcs=[], flags=[], steps=[], rails=[], stones=[];")
r("yield* shadeW(yield* mk(tallWallGeo,wallMat,tall,w=>{ dummy.position.set(w.x,w.y,w.z); dummy.rotation.set(0,w.rot,0); dummy.scale.set(w.sx,Math.max(0.6,(w.hi-w.y)/TALL_WALL),1); }),tall);",
"""yield* tint(yield* mk(tallGeo(),tallMat,tall,w=>{ dummy.position.set(w.x+Math.cos(w.rot)*w.dx,w.hi-TALL_WALL,w.z-Math.sin(w.rot)*w.dx); dummy.rotation.set(0,w.rot,0); dummy.scale.set(w.dl,1,1); }),tall,w=>tmpC.setRGB(0.95+(w.v-0.88)*0.4,w.k0,w.k1));
  yield* mk(pillarGeo(),postMat,pillars,p=>{ dummy.position.set(p.x,p.top-TALL_WALL,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(1,1,1); });
  yield* mk(tallArch(),postMat,arcs,p=>{ dummy.position.set(p.x,p.y,p.z); dummy.rotation.set(0,p.rot,0); dummy.scale.set(p.sx,1,1); });""")
r("const k=p.big?1.5:1; dummy.scale.set(k,k*(p.big?1.25:1),k); });","dummy.scale.set(1,1,1); });")
cut("const tallWallGeo=merge([","// a plain lit box with its own (white) colour","")
r("top=s.y0+(s.y1-s.y0)*(k+1)/n; stepList.push({x:s.x+lx*c,z:s.z-lx*sn,rot:s.rot,w:2*s.hx/n+0.02,top,","top=s.y0+(s.y1-s.y0)*(k+1)/n-0.01; stepList.push({x:s.x+lx*c,z:s.z-lx*sn,rot:s.rot,w:2*s.hx/n,top,")
r("wallDebug={tall,steps,","const clears=[]; { const L=[]; for(const W of wallGrid.values()) for(const w of W) if(w.tall) L.push(w); yield; clears.push(...yield* tallClears(L)); }\n  wallDebug={tall,clears,steps,")
r("  for(const m of wallMeshes) scene.add(m);   // (edits91) the new walls go in as the old come out","  for(const o of wallDebug&&wallDebug.clears||[]) if(!o.cleared) objOff(o);\n  for(const m of wallMeshes) scene.add(m);   // (edits91) the new walls go in as the old come out")
r("  c.objs=objs;\n","  for(const o of objs) if(!o.cleared&&inTall(o.x,o.z,objWide(o))){ o.alive=false; o.cleared=true; }\n  c.objs=objs;\n")
# the rail of its stairs is one rail lying along the stair (it was a row of short level ones, each on its own post)
r("railList.push({x:q.x,z:q.z,rot:q.rot,y:q.y+0.95,sx:q.len,sy:0.1,sz:0.1}); }","if(q.st&&q.st!==rst){ const s=rst=q.st, c=Math.cos(s.rot), n=Math.sin(s.rot), d=s.y1-s.y0; railList.push({x:s.x+0.82*n,z:s.z+0.82*c,rot:s.rot,tilt:Math.atan2(d,2*s.hx),y:(s.y0+s.y1)/2+0.95,sx:Math.hypot(d,2*s.hx)+0.1,sy:0.1,sz:0.09}); } }")
r("const railList=[]; for(const q of rails){","let rst=null; const railList=[]; for(const q of rails){")
r("dummy.position.set(q.x,q.y,q.z); dummy.rotation.set(0,q.rot,0); dummy.scale.set(q.sx,q.sy,q.sz); });\n  yield* tint(rm,","dummy.position.set(q.x,q.y,q.z); dummy.rotation.set(0,q.rot,q.tilt||0); dummy.scale.set(q.sx,q.sy,q.sz); });\n  yield* tint(rm,")
r("tint(rm,railList,(q,i)=>tmpC.set(i%2?'#7a5a3e':'#6b4f37'));","tint(rm,railList,q=>tmpC.set(q.tilt!==undefined?'#7a5a3e':'#6b4f37'));")
