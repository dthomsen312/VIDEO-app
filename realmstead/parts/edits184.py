# The owner, 29 December: "if it has a triangle roof, it doesn't need to be a square house. The player should be able to see the inside of the roof like a real house, not
# just a box with a triangle on top of it ... Maybe you can add a beam so it looks like there's support for that triangle roof to be held up. But make sure you also have a
# texture for the inside of the roof so it looks realistic."
# Homes open to their roofs (rooms.js): every one-storey home and the top room of the taller ones, in worlds of any age (nothing of it is saved, no collider is moved).
r("function homeParts(h,B,put,fc){\n", rd('rooms.js')+"\nfunction homeParts(h,B,put,fc){\n")

# a timber may leave out the side that lies against a wall (p, m: the one towards, away from, its own left)
r("Q(at(0,1,1),at(1,1,1),at(0,1,-1),at(1,1,-1),gh); Q(at(0,-1,1),at(1,-1,1),at(0,-1,-1),at(1,-1,-1),gh);","if(!/p/.test(o)) Q(at(0,1,1),at(1,1,1),at(0,1,-1),at(1,1,-1),gh); if(!/m/.test(o)) Q(at(0,-1,1),at(1,-1,1),at(0,-1,-1),at(1,-1,-1),gh);")

# 1. the two flat lids go, wherever there is a roof to look up into
r("  if(!two) put(B,box,0,g-0.06,0,0,w-0.1,0.12,d-0.1,'#6b4f37',H);\n","  const RI=roofIn(h); if(!two&&!RI) put(B,box,0,g-0.06,0,0,w-0.1,0.12,d-0.1,'#6b4f37',H);   // (edits184: only a tavern's bedrooms have a ceiling)\n")
r("    put(B,box,0,wh-0.06,0,0,ow-0.1,0.12,od-0.1,'#6b4f37',HR);\n","    if(!RI) put(B,box,0,wh-0.06,0,0,ow-0.1,0.12,od-0.1,'#6b4f37',HR);\n")
r("    for(const s of [-1,1]){ put(B,G,s*(ow/2-t/2),wh,0,Math.PI/2,1,1,t,wc,HR);","    if(RI) loftPut(h,B,put,RI,wh,HR,bc,wc); const pk0=PK; if(RI) PK=10;\n    for(const s of [-1,1]){ put(B,G,s*(ow/2-t/2),wh,0,Math.PI/2,1,1,t,wc,HR);")
r("put(B,box,0,wh+he/2,s*(od/2-t/2),0,ow-2*t,he,t,wc,HR); } }\n","put(B,RI?wallBand():box,0,wh+he/2,s*(od/2-t/2),0,ow-2*t,he,t,wc,HR); } PK=pk0; }\n",1)

# (the band of paler stone along the foot of a gable stays in the wall: it stood 3 cm into the room, a pale stripe under the roof. A timber one is a beam there)
r("put(B,box,s*(ow/2-t/2+0.03),wh+0.07,0,0,t+0.12,0.2,od+0.12,pc,HR);","{ const bi=RI&&h.style==='stone'?0.06:0; put(B,box,s*(ow/2-t/2+0.03+bi/2),wh+0.07,0,0,t+0.12-bi,0.2,od+0.12,pc,HR); }")

# 2. a window in the roof: its walls and its little roof end where they meet the big one (dormGeo), its pane is like any window's near you
r("""  { for(const {x,y,z:zf} of dormersOf(h)){ put(B,box,x,y+0.45,zf,0,1.2,1.1,1.2,wc,HR); loftWin(B,put,x,y+0.5,zf+0.6,bc,winLit(h,Math.min(3,h.fl)),HR); putRoof(B,put,roofPieces(ridgeRoof(1.2,1.2,0.7,{f:0.2,b:0.2,l:0.04,r:0.16,S:0.834,L:1.5}),straw,0.5),x,y+1.0,zf,-Math.PI/2,straw,rc,oak,HR); for(const e of [-1,1]) put(B,gableGeo(0.6,1.45,0.7,0.012,0.98),x,y+1.0,zf+e*0.54,0,1,1,0.12,wc,HR); } }
""","""  dormPut(h,B,put,RF,wh,HR,straw,rc,oak,wc,bc,!!RI);
""")
r("function loftWin(B,put,x,y,z,bc,lit,hid){","let LOFTPANE=false;\nfunction loftWin(B,put,x,y,z,bc,lit,hid){")
r("PSURF=lit?6:7; PANE=true; put(B,fb,x,y,z+0.02,0,0.62,0.64,0.03,lit?'#3c4452':'#2c3038',hid); PANE=false; PSURF=undefined;","PSURF=lit?6:7; PANE=true; const pk0=PK; if(LOFTPANE) PK=9; put(B,fb,x,y,z+0.02,0,0.62,0.64,0.03,lit?'#3c4452':'#2c3038',hid); PK=pk0; PANE=false; PSURF=undefined;")

# (the stack begins inside the chimney's own stone, over its steps: its foot showed as a red band across them)
r("        piece(0,H1-hs,c1);","        piece(RI?0.36:0,H1-hs,c1);")

# 3. the head room follows the roof: between the beams a jump goes up past the walls
r(" continue; } return h.y+u; } return 1e9; }"," continue; } const q=i===fl?roofIn(h):null; return h.y+(q?q.top+loftHead(q,lx,lz):u); } return 1e9; }")

# 4. what the shaders are told: PK 9 the inside of a roof (no weather on it), 10 a wall that goes on up into it; in the fourth byte of `wall` (14, 8), too small a number for the cut-away
r("if(p.by!==undefined&&!p.det&&p.k!==8){","if(p.by!==undefined&&!p.det&&p.k!==8&&p.k!==9){")
r("{ const kk=p.k||0; if(kk>=1&&kk<=6)","{ const kk=p.k||0; if(kk===9||kk===10) for(let i=0;i<n;i++) wal[(v+i)*4+3]=kk===9?14:8; if(kk>=1&&kk<=6)")
r("else if(kk!==7&&kk!==8&&p.by!==undefined","else if(kk!==7&&kk!==8&&kk!==9&&p.by!==undefined")
# others' rooms, seen from the street: the light of the top room goes on up into the roof over it (vRl.y: the eaves, and a hundred more for what is inside the roof)
r("r=wp.y-B.z, f=roomFloor(r+(up>0.5?0.03:-0.03)); vRm=","r=wp.y-B.z, f=roomFloor(min(r,B.w-0.1)+(up>0.5?0.03:-0.03)); vRm=")
r("vRl=vec3(r,B.w,roomLit(C,f));","vRl=vec3(r,B.w+(wall.w>0.02&&wall.w<0.06?100.0:0.0),roomLit(C,f));")
r("float fy=rmO>0.0?vRl.x-roomFloor(vRl.x):vClayP.y-uFloorY;","float fy=rmO>0.0?vRl.x-roomFloor(min(vRl.x,mod(vRl.y,100.0)-0.1)):vClayP.y-uFloorY;")
# a slope of boards bends past the angle at which a ceiling took its shade all at once: the shade comes on with the slope; and a wall's darker top fades out above, for the walls that go on up
r("if(vClayN.y<-0.7&&cutIn.x>0.5){ irradiance=vec3(dot(irradiance,vec3(0.3,0.55,0.15)))*vec3(0.80,0.78,0.80); diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(0.3,0.55,0.15))),diffuseColor.rgb,0.7)*0.66; material.diffuseColor=diffuseColor.rgb; }","float cdn=cutIn.x*smoothstep(0.25,0.95,-vClayN.y); if(cdn>0.0){ irradiance=mix(irradiance,vec3(dot(irradiance,vec3(0.3,0.55,0.15)))*vec3(0.80,0.78,0.80),cdn); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(dot(diffuseColor.rgb,vec3(0.3,0.55,0.15))),diffuseColor.rgb,0.7)*0.66,cdn); material.diffuseColor=diffuseColor.rgb; }")
r("smoothstep(2.3,2.85,fy)*(1.0-step(3.2,fy));","smoothstep(2.3,2.85,fy)*(1.0-smoothstep(2.9,3.7,fy));")
# the sun's shadow is tested with a tolerance of 0.0005 of its picture's depth, up to 38 cm: the sides of rafters 12 cm under the tiles were lit in stripes. What is inside a roof
# (and the side of its gables that looks into the room) asks for its shadow from that much further off; none of it casts one, so it cannot shade itself
r("{ float id=hid<-0.5?-hid:floor(hid+0.001); vRm=vec4(0.0);","float rmIn=wall.w>0.045&&wall.w<0.06?1.0:0.0;\n{ float id=hid<-0.5?-hid:floor(hid+0.001); vRm=vec4(0.0);")
r("vec2 dl=wp.xz-A.xy; float up=step(0.5,hid), r=wp.y-B.z,","vec2 dl=wp.xz-A.xy; if(wall.w>0.02&&wall.w<0.045&&dot((modelMatrix*vec4(objectNormal,0.0)).xz,dl)<0.0) rmIn=1.0; float up=step(0.5,hid), r=wp.y-B.z,")
r("vRn=roomLamp(A,B,C,f,wp); } } }`);","vRn=roomLamp(A,B,C,f,wp); } } }`).replace('#include <worldpos_vertex>','#include <worldpos_vertex>\\n#ifdef USE_SHADOWMAP\\nworldPosition.xyz-=uSunD*0.42*rmIn;\\n#endif');")
r("uLampC:WINS.lamp,uWinNear:WINS.near});\n  sh.vertexShader='uniform highp sampler2D tRoom;\\n","uLampC:WINS.lamp,uWinNear:WINS.near,uSunD:TEXU.uSunD});\n  sh.vertexShader='uniform highp sampler2D tRoom;\\nuniform vec3 uSunD;\\n")

# 9. the candles of a room (edits176) light its roof too: their light ended 2.95 m over the floor, and drew a line across the gables at night. uLmpN.x is now how high it goes, 0 without any
r("p.y<uLmpN.y+2.95","p.y<uLmpN.y+uLmpN.x")
r("U.n.value.set(L.length?1:0,","U.n.value.set(L.length?(l===(h.fl||1)-1&&roofIn(h)?12:2.95):0,")
