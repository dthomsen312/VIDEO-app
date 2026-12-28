# ================= edits160: nothing cuts through =================
# (the owner, 27 December: "I want to make sure that these things don't clip anymore, period. I see a lot of textures that clip between
# each other", "I want you to make sure that all the textures in the game interact with each other, period, and nothing really clips")
# Every kind of house and every pair of near things in a world's towns was gone through by a finder (tests/play/cutfind.mjs): 649 places
# where one thing ran into another. Here:
# 1 roofs with a thickness, closed all round, cut short at neighbours (roofs.js), and the old unit roofs closed at their eaves; 2 a house's
# corners, door hood, shutters, banner; 3 the workshop wing; 4 the cathedral's apse; 5 things by walls, sheds, beds; 6 flowers that grow in
# the window boxes; 7 the bare white squares that floated on rivers and before a swimmer's eyes are gone.

# ---- 1: roofs ----
# the unit roofs (castles, halls, what you build): the lip between their two sheets is closed, as the verges were
r("  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.roof=true; return g; };\nconst PRISM=",
"""  { const W=2*NS+1, U=W*(NZ+1); for(const i of [0,2*NS]) for(let j=0;j<NZ;j++){ const b0=pos.length/3, T0=(j*W+i)*3, T1=T0+W*3, B0=T0+U*3, B1=T1+U*3; for(const q of [T0,B0,T1,B1]) pos.push(pos[q],pos[q+1],pos[q+2]); if(i) idx.push(b0,b0+2,b0+1,b0+2,b0+3,b0+1); else idx.push(b0,b0+1,b0+2,b0+2,b0+1,b0+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.roof=true; return g; };
const PRISM=""")
r("function homeParts(h,B,put,fc){\n",rd('roofs.js')+"\nfunction homeParts(h,B,put,fc){\n")
# timber that knows where it was cut (roofs.js, grain)
r("function woodPart(p0,g,m,sf){\n  const W=TIMB, n=g.attributes.position.count,","""function woodPart(p0,g,m,sf){
  if(p0.userData.wd){ const D=p0.userData.wd, W=TIMB, n=D.s.length; if(W.s.length<n){ W.s=new Float32Array(n*2); W.u=new Uint8Array(n*2); W.v=new Uint8Array(n*2); } W.s.set(D.s); W.u.set(D.u); W.v.set(D.v); return true; }
  const W=TIMB, n=g.attributes.position.count,""")
r("wd=isWood(sf)&&woodPart(p.g,g,p.m,sf)","wd=(p.g.userData.wd||isWood(sf))&&woodPart(p.g,g,p.m,sf)",3)
# and tiles and straw that know where they lie on their roof (roofLay)
r("gr=vec4(dot(dx.xz,T.xz),dx.y/by,dot(dy.xz,T.xz),dy.y/by); }\n","gr=vec4(dot(dx.xz,T.xz),dx.y/by,dot(dy.xz,T.xz),dy.y/by);\n    if(vCut.x>0.0&&vSurf>3.5){ float k=floor((vSurf-(vSurf>4.5?5.0:4.0))*32768.0+0.5), ev=mod(k,8.0), eu=mod(floor(k/8.0+0.001),8.0), sd=floor(k/64.0+0.001); uv=vec2(vCut.x*255.0-1.0,vCut.y*127.0+127.0)/256.0*vec2(exp2(eu-2.0),exp2(ev-2.0)); gr=vec4(dFdx(uv),dFdy(uv)); uv+=floor(vec2(h21(vec2(sd,3.0)),h21(vec2(sd,8.0)))*9.0)/(vSurf>4.5?0.5:0.45); } }\n")
# a home's roof
cut("  PSURF=isThatchC(rc0)?5:undefined; put(B,CGEO.prismN,0,wh,0,Math.PI/2,od+0.8,rh,ow+0.7,rc,HR); PSURF=undefined;","  // ---- (the art pass, 13 Nov: buildings) a storybook house:","""  // (edits160) made to the house's measures (roofs.js); each end is the wall carried up, in its plane and colour, into the roof, with a tie beam along its foot, and over the front and the back the wall fills the space up to the boards
  const RF=roofOf(h), straw=isThatchC(rc0), oak='#'+_rcA.set(bc).lerp(_rcB.set('#7a5c3e'),0.45).getHexString();
  putRoof(B,put,roofPieces(RF,straw),0,wh,0,0,straw,rc,oak,HR);
  { const zg=ow/2/(ow+0.7), sg=1-0.055*(1-Math.min(1,(zg/0.5)*(zg/0.5))), G=gableGeo(od/2,od+0.8,rh,0.055,sg), pc=h.style==='stone'?'#b3aa9a':bc, he=RF.Y(0,od/2)-(straw?0.2:0.08);
    for(const s of [-1,1]){ put(B,G,s*(ow/2-t/2),wh,0,Math.PI/2,1,1,t,wc,HR); put(B,box,s*(ow/2-t/2+0.03),wh+0.07,0,0,t+0.12,0.2,od+0.12,pc,HR); put(B,box,0,wh+he/2,s*(od/2-t/2),0,ow-2*t,he,t,wc,HR); } }
""")
r("      const ev=top<=p.ty+0.25;\n","      const ev=top<=p.ty+0.55;   // (the wall goes on up to the roof's boards: 0.55)\n")
r("  roomsPut(c);\n  let t0=0; const pause=()=>slice&&performance.now()-MJOB.t0>MJOB.ms;\n","  roomsPut(c);\n  let t0=0; const pause=()=>slice&&performance.now()-MJOB.t0>MJOB.ms;\n  yield* roofTrims(c,pause); if(pause()){ yield; t0=performance.now(); }\n")
r("else if(!p.pn&&(p.det||dims(p)<0.75||thin(p))) key='s'+p.t;","else if(!p.pn&&(p.det||p.g.userData.near||dims(p)<0.75||thin(p))) key='s'+p.t;")
# a dormer's roof
r("PSURF=isThatchC(rc0)?5:undefined; put(B,CGEO.prismN,x,y+1.0,zf,0,1.45,0.7,1.5,rc,HR); PSURF=undefined; for(const e of [-1,1]) put(B,gableGeo(0.6,1.45,0.7,0.012,0.98),","putRoof(B,put,roofPieces(ridgeRoof(1.2,1.2,0.7,{f:0.2,b:0.2,l:0.04,r:0.16,S:0.834,L:1.5}),straw,0.5),x,y+1.0,zf,-Math.PI/2,straw,rc,oak,HR); for(const e of [-1,1]) put(B,gableGeo(0.6,1.45,0.7,0.012,0.98),")
# and its window: glass and a frame like the rest of the house has, where a flat blue board stood
r("if(GEN>=9&&two&&!h.hall&&hv>0.45){ const nD=ow>6.5?2:1; for(let k=0;k<nD;k++){ const x=nD===1?(hv>0.7?-ow*0.18:ow*0.18):(k?ow*0.24:-ow*0.24), zf=od/4+0.25, y=wh+rh*0.32; put(B,box,x,y+0.45,zf,0,1.2,1.1,1.2,wc,HR); put(B,fb,x,y+0.5,zf+0.62,0,0.6,0.62,0.04,'#2c3a52',HR); put(B,fb,x,y+0.5,zf+0.63,0,0.7,0.06,0.05,bc,HR);","{ for(const {x,y,z:zf} of dormersOf(h)){ put(B,box,x,y+0.45,zf,0,1.2,1.1,1.2,wc,HR); loftWin(B,put,x,y+0.5,zf+0.6,bc,winLit(h,Math.min(3,h.fl)),HR);")
r("for(let s=1;s<4;s++) if(W.up[s]) a(W.up[s],h.w/2+j,h.d/2+j,s); return L; }\n// is a pane of your own","for(let s=1;s<4;s++) if(W.up[s]) a(W.up[s],h.w/2+j,h.d/2+j,s); for(const o of dormersOf(h)) L.push({f:0,L:h.fl-1,loft:1,x:o.x,z:o.z+0.65,y:o.y+0.5,w:0.52,h:0.54}); return L; }\n// is a pane of your own")
r("const T=o.L?h.hid+[0,0,0.12,0.2][o.L]:0, U=hidU.value;","const T=o.loft?h.hid+0.25:o.L?h.hid+[0,0,0.12,0.2][o.L]:0, U=hidU.value;")
r("let lit=0; for(let L=0;L<h.fl;L++) if(winLit(h,L)) lit+=1<<L;","let lit=0; for(let L=0;L<Math.min(4,h.fl+1);L++) if(winLit(h,L)) lit+=1<<L;")   # (the loft too)
r("if(vSurf>5.5&&vSurf<7.5){ float wk=","if(vSurf>5.5&&vSurf<7.5&&vRl.x<vRl.y){ float wk=")   # (over the eaves there is no room to be seen: the loft stays dark behind the leaded glass)
# the underside of an eave over the street (signs hang clear of it): boards and rafters' feet
r("const eaveUnder=(h,t)=>{ const u=Math.min(1,(h.d/2+t)/(0.575*(h.d+0.66))); return HOUSE_G-0.13+Math.min(h.d*0.55+0.4,4.6)*(Math.pow(1-u,1.32)-0.075*Math.pow(u,6)-0.04); };",
  "const eaveUnder=(h,t)=>HOUSE_G+Math.min(h.d*0.55+0.4,4.6)*roofProf((h.d/2+t)/((h.d+0.8)*0.575))*0.945-(isThatchC(roofColor(h,'#aa3333'))?ROOF_T.straw:ROOF_T.foot);")

# ---- 2: corners, hood, shutters, banner ----
# one post a corner, square with the walls and a little proud of them (there were two, one of them set cornerwise)
cut("    for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]){ put(B,box,sx*w/2,(g-0.012)/2,sz*d/2,0,0.24,g-0.012,0.24,bc);","    put(B,box,0,g-0.12,d/2+0.02,0,w,0.2,0.09,bc);","")
r("const stone=h.style==='stone', pc=stone?'#b3aa9a':bc, ps=stone?0.36:0.3;","const stone=h.style==='stone', pc=stone?'#b3aa9a':bc, ps=stone?0.36:0.28, pp=(stone?0.05:0.08)-ps/2; PSURF=stone?1.3:undefined;   // (dressed blocks at the corners of a rubble wall)")
r("put(B,box,sx*(w/2-0.03),g/2,sz*(d/2-0.03),Math.PI/4,ps,g,ps,pc,H);","put(B,box,sx*(w/2+pp),g/2-0.015,sz*(d/2+pp),0,ps,g-0.03,ps,pc,H);")
r("put(B,box,sx*(ow/2-0.03),(a+b)/2,sz*(od/2-0.03),Math.PI/4,ps*0.9,b-a-0.03,ps*0.9,pc,tag); }","put(B,box,sx*(ow/2+pp),(a+b)/2,sz*(od/2+pp),0,ps,b-a-0.03,ps,pc,tag); } PSURF=undefined;")
r("{ let u=-w/2+0.05; for(const o of arr.filter(o=>o.door||o.shop).sort((p,q)=>p.c-q.c).concat({c:w/2+0.85,w:1.6,end:1})){ const e=o.end?w/2-0.05:","{ let u=-w/2+0.2; for(const o of arr.filter(o=>o.door||o.shop).sort((p,q)=>p.c-q.c).concat({c:w/2+0.85,w:1.6,end:1})){ const e=o.end?w/2-0.2:")
# the course of stone at the walls' foot stood 23 cm out from them, and what leans on a wall stood in it: it is 9 cm proud now, as it was meant to be
r("put(B,box,0,py,-d/2-po/2,0,w+2*po,ph,t+po,c1,0);","const pt=t+po-0.03, pm=po-pt/2; put(B,box,0,py,-d/2-pm,0,w+2*po,ph,pt,c1,0);")
r("put(B,box,sx*(w/2+po/2),py,0,0,t+po,ph,d+2*po,c1,0);","put(B,box,sx*(w/2+pm),py,0,0,pt,ph,d-2*(pt-po),c1,0);")
r("put(B,box,(a+b)/2,py,d/2+po/2,0,b-a,ph,t+po,c1,0); if(e-c2>0.3) put(B,box,(c2+e)/2,py,d/2+po/2,0,e-c2,ph,t+po,c1,0); } PK=0; }","put(B,box,(a+b)/2,py,d/2+pm,0,b-a,ph,pt,c1,0); if(e-c2>0.3) put(B,box,(c2+e)/2,py,d/2+pm,0,e-c2,ph,pt,c1,0); } PK=0; }")
r("put(B,box,0,GEN>=8?-1.45:-1.2,0,0,w+0.35,2.9,d+0.35,'#8a857b');","put(B,box,0,GEN>=8?-1.45:-1.2,0,0,w+0.2,2.9,d+0.2,'#8a857b');")   # (its footing too, which shows on a slope)
# a barracks is a house too: posts, plinth, frame and door posts (it has its own chimney further on)
r("  if(!h.hall){\n    const stone=h.style==='stone'","  {\n    const stone=h.style==='stone'")
r("    if((h.style==='plain'||h.style==='timber')&&!h.hall){\n","    if(h.style==='plain'||h.style==='timber'){\n")
r("    { const cx=hearthX(h), cz=-od/2+0.75, c1=stone?","    if(!h.hall){ const cx=hearthX(h), cz=-od/2+0.75, c1=stone?")
# the hood: on taller houses only (a low one's eaves cover its door), a lean-to on two braces under the floor above
r("  const hv=hash2(Math.round(h.x*3),Math.round(h.z*3),901), fb=CGEO.fbox, hoodOn=!h.shop&&!(GEN>=9&&two&&hv<0.32&&h.style!=='jetty'&&D&&Math.abs(D.dx)<1.2+(D.dw+1.1)/2);","  const fb=CGEO.fbox;")
r("  const wc=homeWall(h), bc=h.beamC, sc=h.shutC||'#5a7a4a',","  const hv=hash2(Math.round(h.x*3),Math.round(h.z*3),901), LN=leansOn(h), hoodOn=two&&!!D&&!h.shop&&!h.hall&&!(GEN>=9&&hv<0.32&&h.style!=='jetty'&&Math.abs(D.dx)<1.2+(D.dw+1.1)/2);\n  const wc=homeWall(h), bc=h.beamC, sc=h.shutC||'#5a7a4a',")
r(" if(hoodOn) put(B,box,D.dx+s*(D.dw/2+0.34),D.dh+0.02,d/2+0.3,0,0.12,0.46,0.46,bc,HR); }"," }")
r(" PSURF=isThatchC(rc0)?5:undefined; if(hoodOn) put(B,CGEO.prismO,D.dx,D.dh+(two?0.27:0.34),d/2+0.36,Math.PI/2,1.2,0.52,D.dw+1.1,rc,HR); PSURF=undefined; }",""" if(hoodOn){ const hw=D.dw+0.9; putRoof(B,put,pentPieces(hw,0.98,0.46,0,0,{k:0.8}),D.dx,2.965,d/2,0,false,straw?'#69534a':rc,oak,HR); put(B,doorBrace(),D.dx,0,d/2,0,1,1,1,bc,HR); put(B,doorBrace(),D.dx,0,d/2,0,-1,1,1,bc,HR); } }""")
r("put(B,doorBrace(),D.dx,0,d/2,0,1,1,1,bc,HR); put(B,doorBrace(),D.dx,0,d/2,0,-1,1,1,bc,HR);","PSURF=2; put(B,hoodArms(D.dw),D.dx,0,d/2,0,1,1,1,bc,HR); PSURF=undefined;")
# what is fixed to the wall beside a window stops short of the doorposts and of the house's corner posts: narrower shutters, or none, and shorter boards
r("  const win=(alongX,at,out,o,hid)=>{\n","""  const win=(alongX,at,out,o,hid)=>{
    const wl=alongX?(hid?ow:w)/2:(hid?od:d)/2, dp=alongX&&out>0&&!hid&&D&&!o.shop?D:null, room=[-1,1].map(s=>Math.min(wl-0.23-s*o.c,dp&&s*(D.dx-o.c)>0?s*(D.dx-o.c)-D.dw/2-0.215:9)-o.w/2);   // how much wall there is to its left and right
    const rail=(y,n,over,sy,sn,c)=>{ const a=o.c-o.w/2-Math.min(over,room[0]), b=o.c+o.w/2+Math.min(over,room[1]); Q((a+b)/2,y,n,b-a,sy,sn,c); };
""")
r("Q(o.c,o.t+0.17,out*(t/2+0.08),o.w+0.44,0.09,0.2,bc);","rail(o.t+0.17,out*(t/2+0.08),0.22,0.09,0.2,bc);")
r("Q(o.c,o.b-0.12,out*(t/2+0.1),o.w+0.4,0.1,0.26,bc);","{ const by=!hid&&!alongX&&LN.some(q=>q.t==='wbutt'&&q.x*out>0&&Math.abs(q.z-o.c)<o.w/2+0.56); rail(o.b-0.12,out*(t/2+(by?0.02:0.1)),0.2,0.1,by?0.12:0.26,bc); }   // (a shallow sill where a water butt stands under it)")
r("for(const s of [-1,1]) Q(o.c+s*(o.w/2+0.27),mid,out*(t/2+0.05),0.38,hh+0.08,0.07,sc); PSURF=undefined;","for(const s of [-1,1]){ const sw=Math.min(0.38,room[s<0?0:1]-0.09); if(sw>0.15) Q(o.c+s*(o.w/2+0.08+sw/2),mid,out*(t/2+0.05),sw,hh+0.08,0.07,sc); } PSURF=undefined;")
# a window by the door stands clear of its post
r("if(!D||Math.abs(x-D.dx)>1.25) front.push(G(x)); } }","if(!D||Math.abs(x-D.dx)>1.25){ const e=x<(D?D.dx:0)?-1:1, y=D?e*Math.max(e*x,e*D.dx+1.5):x; if(y===x||Math.abs(y)<w/2-0.86) front.push(G(y)); } } }")
# a low house's banner hangs on a shorter iron, under the eaves
cut("      put(B,box,bx,2.75,z0+0.47,0,0.035,0.035,0.94,ir,hb);","      for(const s of [-1,1]) put(B,box,bx+s*0.03,2.36,z0+0.53,","""      const by=two?2.75:Math.min(2.7,eaveUnder(h,0.66)-0.04), bl=two?0.94:0.68, bn=two?4:3, bz=two?0.275:0.185; h._ban.y=by; h._ban.out=bl;
      put(B,box,bx,by,z0+bl/2,0,0.035,0.035,bl,ir,hb); put(B,box,bx,two?2.54:by-0.17,z0+(two?0.25:0.19),0,0.022,0.03,two?0.64:0.48,ir,hb,-0.7); put(B,box,bx,by,z0+0.02,0,0.08,0.16,0.04,ir,hb);
      // the cloth in strips folding to and fro, the outer two longer (a notched hem), gold at the hem, a gold lozenge
      for(let i=0;i<bn;i++){ const zc=z0+bz+i*0.17, bot=i%(bn-1)?2.02:1.94, ox=i%2?0.012:-0.012, tp=by-0.03; put(B,box,bx+ox,(tp+bot)/2,zc,0,0.03,tp-bot,0.172,shade(fc,[0.84,0.98,0.88,1.02][i]),hb); put(B,box,bx+ox,bot+0.018-(i%2)*0.006,zc,0,0.044,0.052,0.188,'#c9a23a',hb); }
""")
r("put(B,box,bx+s*0.03,2.36,z0+0.53,0,0.02,0.17,0.17,'#d4af37',hb,Math.PI/4);","put(B,box,bx+s*0.03,two?2.36:2.3,z0+(two?0.53:0.355),0,0.02,0.17,0.17,'#d4af37',hb,Math.PI/4);")
# the open door: planks on two ledges, with strap hinges and a ring to pull it by
r("put(B,box,D.dx-D.dw/2+0.08-D.dw*0.42*Math.sin(0.35),D.dh/2,d/2-t-D.dw*0.42*Math.cos(0.35),0.35,0.08,D.dh-0.1,D.dw*0.84,'#4a3524');","openDoor(B,put,D,d/2-t);",3)

# ---- 3: the workshop wing ----
r("wl=2.4, hi=2.95;\n","tr=RF.t;\n")
r("    const under=x=>wl+(hi-wl)*(Wg.x1+0.5-x)/(ww+0.5), yb=under(Wg.x1)+0.04, yt=under(Wg.x0)+0.04;   // the roof's underside; the walls' tops lie 4 cm up inside it","    const under=x=>wingY(Wg,x)-ROOF_T.board, yb=under(Wg.x1)+0.03, yt=under(Wg.x0)+0.03;   // the roof's underside; the walls' tops lie 3 cm up inside it")
cut("    const sl=Math.hypot(ww+0.5,hi-wl); put(B,box,(Wg.x0+Wg.x1+0.5)/2,","    // inside: the workbench, a woodpile, a barrel and a sawhorse","    putRoof(B,put,pentPieces(wd,ww+tr.wo,(WING_TOP-WING_LOW)/(ww+0.5),tr.wf,tr.wb,{feet:ww-0.05}),Wg.x0,WING_TOP,cz,Math.PI/2,false,straw?'#69534a':rc,oak,HW);\n")

# ---- 4: the cathedral's round end: on the wall's outer side only (it was a drum through the wall, standing out into the nave over the altar), with tall windows, cut short where a house stands close ----
cut("  put(B,CGEO.cyl,0,g*0.45,-d/2-0.6,0,3.2,g*0.9,1.8,stone2,H);","  // the west front: the great door,","""  { const ap=trimOf(h,()=>({ap:2.4})).ap, aw=3.2, ah=g*0.9; if(ap>0.35){ const G=apseGeo(aw,ap,ah,3.1); put(B,G.wall,0,0,-d/2,0,aw,1,ap,stone2,H); put(B,G.band,0,0,-d/2,0,aw,1,ap,stone,H); PSURF=4; put(B,G.roof,0,0,-d/2,0,aw,1,ap,'#4f545c',H); PSURF=undefined;
    for(const a of [-0.95,0,0.95]){ const nx=Math.sin(a)/aw, nz=-Math.cos(a)/ap, l=Math.hypot(nx,nz), ry=Math.atan2(nx/l,nz/l), at=(o,y,sx,sy,sz,c)=>put(B,fb,Math.sin(a)*aw+nx/l*o,y,-d/2-Math.cos(a)*ap+nz/l*o,ry,sx,sy,sz,c,H);
      at(0,5.6,1.16,6.1,0.12,stone); PANE=true; at(0.02,5.6,0.8,5.7,0.12,glass[a?3:0]); PANE=false; at(0.035,5.6,0.07,5.7,0.13,stone); for(const y of [4.0,5.8,7.4]) at(0.028,y,0.84,0.06,0.13,stone); at(0.06,2.5,1.3,0.12,0.22,stone); } } }
""")

# ---- 5: things by walls stand out from the stone at the walls' foot; sheds of boards under a roof like the houses'; a bed that ran through a shed is not planted ----
r("    case 'woodpile': { const L=o.hx*2,","    case 'woodpile': { B=M4().multiplyMatrices(B,TRS(0,0,0.1,0,1,1,1)); const L=o.hx*2,")
r("put(B,CGEO.barrel,0,0.14,0,0.3,0.66,0.82,0.66,'#8a6440');","put(B,CGEO.barrel,0,0.14,0,0.3,0.66,0.785,0.66,'#8a6440');")   # (its rim clear of a window's sill)
r("    case 'wbutt': { const e=o.e||2.6;\n","    case 'wbutt': { const e=o.e||2.6; B=M4().multiplyMatrices(B,TRS(0,0,0.08,0,1,1,1));\n")
cut("      put(B,box,0,(1.06+e)/2,-0.31,0,0.08,e-1.06,0.08,'#4d4842');","    case 'barrels': {","""      // its pipe: up the wall to a head under the wall's plate, which takes the rain from the eaves; round the edge of an upper floor that stands out
      const h=houseBy(o), pc='#4d4842', st='#35322f', top=e-0.2, yj=h&&homeJet(h)?h.y+HOUSE_G-groundAt(o.x,o.z):0, out=yj?0.25:0, up=(a,b,z)=>{ put(B,box,0,(a+b)/2,z,0,0.08,b-a,0.08,pc); for(const y of b-a>1.6?[a+0.45,b-0.4]:[(a+b)/2]) put(B,box,0,y,z,0,0.11,0.035,0.088,st); };
      put(B,box,0,1.0,-0.2,0,0.07,0.07,0.26,pc,0,0.5); if(yj){ up(1.06,yj-0.46,-0.31); up(yj-0.12,top,-0.31+out); rod(0,yj-0.48,-0.31,0,yj-0.1,-0.31+out,0.078,pc); } else up(1.06,top,-0.31);
      put(B,box,0,top-0.02,-0.3+out,0,0.24,0.17,0.18,pc); put(B,box,0,top+0.075,-0.3+out,0,0.28,0.03,0.22,'#3f3b36'); break; }
""")
r("    case 'barrels': { const q=mulberry(","    case 'barrels': { B=M4().multiplyMatrices(B,TRS(0,0,0.06,0,1,1,1)); const q=mulberry(")
r("    case 'dbench': { const L=o.hx*2;","    case 'dbench': { B=M4().multiplyMatrices(B,TRS(0,0,0.07,0,1,1,1)); const L=o.hx*2;")
r("    case 'bed': { for(const z of [-0.73,0.73])","    case 'bed': { if(bedOff(o)) break; for(const z of [-0.73,0.73])")
r("for(const o of b) if(o.t==='bed'){ const k=o.k||0,","for(const o of b) if(o.t==='bed'&&!bedOff(o)){ const k=o.k||0,")
cut("    case 'shed': put(B,box,0,0.1,0,0,3.2,0.2,2.6,'#857c6e');","    case 'scarecrow':","""    case 'shed': { const R=ridgeRoof(SHED.w,SHED.d,SHED.rh,trimOf(o,shedFull)), W=SHED.w/2, D=SHED.d/2, y=SHED.y, G=gableGeo(D,SHED.d+0.8,SHED.rh,0.055,1); put(B,box,0,0.1,0,0,3.2,0.2,2.6,'#857c6e');
      PSURF=2.1; put(B,box,0,(0.19+y+0.17)/2,0,0,SHED.w-0.07,y-0.02,SHED.d-0.07,'#8a6a4a'); for(const s of [-1,1]) put(B,G,s*(W-0.09),y,0,Math.PI/2,1,1,0.1,'#80623f'); PSURF=2; for(const sx of [-1,1]) for(const sz of [-1,1]) put(B,box,sx*(W-0.05),(0.19+y+0.1)/2,sz*(D-0.05),0,0.15,y-0.09,0.15,OS.dark); for(const s of [-1,1]) put(B,box,s*(W-0.05),y+0.05,0,0,0.13,0.14,SHED.d-0.2,OS.dark);
      PSURF=2.1; put(B,box,0,1.12,D-0.01,0,0.9,1.82,0.05,'#5f4630'); PSURF=2; for(const s of [-1,1]) put(B,box,s*0.51,1.16,D,0,0.12,1.94,0.09,OS.dark); put(B,box,0,2.1,D,0,1.2,0.12,0.11,OS.dark); for(const v of [0.55,1.65]) put(B,box,0,v,D+0.022,0,0.84,0.11,0.03,'#523c29'); PSURF=0.3; put(B,box,0.32,1.12,D+0.025,0,0.05,0.13,0.03,'#35322f'); PSURF=undefined;
      putRoof(B,put,roofPieces(R,false),0,y,0,0,false,'#6f5844',OS.dark); break; }
""")

r("put(B,CGEO.prismO,0,2.32,0,Math.PI/2,1.7,0.95,3.3,'#6f6c69');","putRoof(B,put,roofPieces(ridgeRoof(2.62,0.5,0.8,{f:0.45,b:0.45,l:0.18,r:0.18}),false,0.7),0,2.34,0,0,false,'#6f6c69',OS.dark);")   # (a churchyard gate's little roof)
# a town's trees are as broad as there is room for: their crowns stay out of the eaves of a low house and off the walls
r("  const add=(x,z,w,ys,fr)=>{ const i=Math.round(x*5)","  const roomy=(x,z,w)=>{ let m=w; for(const h of c.houses||[]){ if(h.kind!=='house'||Math.abs(h.x-x)+Math.abs(h.z-z)>22) continue; const F=h.fl===1?roofFull(h):null, j=homeJet(h), cs=Math.cos(h.ry), sn=Math.sin(h.ry), dx=x-h.x, dz=z-h.z, lx=dx*cs-dz*sn, lz=dx*sn+dz*cs, W=h.w/2+j, D=h.d/2+j, ex=Math.max(lx-W-(F?F.r:0),-W-(F?F.l:0)-lx,0), ez=Math.max(lz-D-(F?F.f:0),-D-(F?F.b:0)-lz,0); m=Math.min(m,Math.max(w*0.6,Math.hypot(ex,ez)*0.95)); } return m; };\n  const add=(x,z,w,ys,fr)=>{ const i=Math.round(x*5)")
r("o.s=w*(0.94+q*0.12)*(t===PALM?1.2:1)/(Math.max(","o.s=roomy(x,z,w*(0.94+q*0.12)*(t===PALM?1.2:1))/(Math.max(")
# ---- 6: what grows in the window boxes (it was a bar of colour) ----
r("put(B,box,o.c,o.b+0.01,d/2+0.2,0,o.w,0.12,0.16,h.flowerC); }\n  // a balcony","put(B,box,o.c,o.b-0.04,d/2+0.2,0,o.w+0.03,0.024,0.17,'#3b2c20'); const F=boxFlowers(o.w,Math.floor(hash2(Math.round(h.x*3),Math.round((h.z+o.c)*3),51)*4)); PSURF=0; put(B,F.leaf,o.c,o.b-0.035,d/2+0.2,0,1,1,1,'#5d7f3c'); put(B,F.a,o.c,o.b-0.035,d/2+0.2,0,1,1,1,h.flowerC); put(B,F.b,o.c,o.b-0.035,d/2+0.2,0,1,1,1,'#'+_rcA.set(h.flowerC).lerp(_rcB.set('#fff1dc'),0.45).getHexString()); PSURF=undefined; }\n  // a balcony")

# ---- 7: the foam: 260 bare squares on the rivers' top, which a swimmer met at eye height. The water's own ripples show its current now (flow.js) ----
cut("// foam drifting on river currents shows which way the water runs\n","function updateWeather(dt){\n","")
r("  updateFoam(dt);\n","")
r(" updateFoam=W('updateFoam',updateFoam);","")
r(" flowCache.clear(); foam.length=0;"," flowCache.clear();")
