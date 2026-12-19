# edits16: houses read as one built whole (the owner, 19 December: "sometimes the walls of parts of buildings dont fit
# together seamlessly or as a larger totality. they feel like shapes put into the form of a house"). Looks only: no
# wall, door or collider moves, and no world changes.

# a roof can be made without the triangles that closed its ends: its verges are closed by a strip from its top to its
# underside, and the gable beneath is a wall of the house
r("const prismGeo=open=>{", "const prismGeo=(open,ends=true)=>{")
r("  // the gable ends, flush with the walls beneath\n  for(const zs of [1,-1]) for(const inn of open?[false,true]:[false]){",
  "  // the gable ends, flush with the walls beneath\n  if(ends) for(const zs of [1,-1]) for(const inn of open?[false,true]:[false]){")
r("  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.roof=true; return g; };\nconst PRISM=prismGeo(false), PRISMO=prismGeo(true);",
  "  // (edits16) without its ends, each verge is closed by a strip from the roof's top to its underside, lit apart\n"
  "  if(!ends){ const W=2*NS+1, U=W*(NZ+1); for(const j of [0,NZ]) for(let i=0;i<2*NS;i++){ const b0=pos.length/3, T0=(j*W+i)*3, T1=T0+3, B0=(U+j*W+i)*3, B1=B0+3;\n"
  "    pos.push(pos[T0],pos[T0+1],pos[T0+2],pos[B0],pos[B0+1],pos[B0+2],pos[T1],pos[T1+1],pos[T1+2],pos[B1],pos[B1+1],pos[B1+2]);\n"
  "    if(j) idx.push(b0,b0+1,b0+2,b0+2,b0+1,b0+3); else idx.push(b0,b0+2,b0+1,b0+2,b0+3,b0+1); } }\n"
  "  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.roof=true; return g; };\nconst PRISM=prismGeo(false), PRISMO=prismGeo(true), PRISMN=prismGeo(false,false);")
r("prism:PRISM,prismO:PRISMO,", "prism:PRISM,prismO:PRISMO,prismN:PRISMN,")
r("const _cp=new THREE.Vector3(), _cq=new THREE.Quaternion(), _ce=new THREE.Euler(), _cs=new THREE.Vector3();",
  "// (edits16) a gable: the triangle of wall under the end of a roof, in the wall's own plane, colour and surface. L is its\n"
  "// half width (the wall's), S the across size of the roof layer it closes up under, rh the roof's height, off how far\n"
  "// below that layer's top its top edge runs (hidden inside the layer), sg the ridge's sag where it stands. Its faces are\n"
  "// lit flat, as a wall's: one unit thick, set to the wall's thickness where it is put.\n"
  "const GABLES=new Map();\n"
  "function gableGeo(L,S,rh,off,sg){\n"
  "  const key=[L,S,rh,off,sg].map(v=>Math.round(v*100)).join(); let g=GABLES.get(key); if(g) return g;\n"
  "  const NS=7, EX=0.575, prof=u=>Math.pow(1-u,1.32)-0.075*Math.pow(u,6), top=a=>Math.max(0.03,rh*Math.max(0,prof(Math.min(1,Math.abs(a)/(S*EX))))*sg-off);\n"
  "  const A=[L]; for(let i=NS;i>=-NS;i--){ const a=EX*i/NS*S; if(Math.abs(a)<L-0.02) A.push(a); } A.push(-L);\n"
  "  const Q=[[L,0]].concat(A.map(a=>[a,top(a)]),[[-L,0]]), p=[];   // round from its foot on the right, over the top, to its foot on the left\n"
  "  const v=(a,z)=>p.push(a[0],a[1],z);\n"
  "  for(let k=0;k+1<Q.length;k++){ v([0,0],0.5); v(Q[k],0.5); v(Q[k+1],0.5); v([0,0],-0.5); v(Q[k+1],-0.5); v(Q[k],-0.5);\n"
  "    v(Q[k],0.5); v(Q[k],-0.5); v(Q[k+1],0.5); v(Q[k+1],0.5); v(Q[k],-0.5); v(Q[k+1],-0.5); }\n"
  "  g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.computeVertexNormals(); g.userData.clay=g; GABLES.set(key,g); return g; }\n"
  "const _cp=new THREE.Vector3(), _cq=new THREE.Quaternion(), _ce=new THREE.Euler(), _cs=new THREE.Vector3();")

# a home's roof without its roof-coloured ends, and a gable of wall under each end, a tie beam along its foot
r("put(B,CGEO.prism,0,wh,0,Math.PI/2,od+0.8,rh,ow+0.7,rc,HR)", "put(B,CGEO.prismN,0,wh,0,Math.PI/2,od+0.8,rh,ow+0.7,rc,HR)")
r("  put(B,CGEO.prism,0,wh-0.13,0,Math.PI/2,od+0.66,rh,ow+0.6,shade(rc,0.68),HR);\n",
  "  put(B,CGEO.prismN,0,wh-0.13,0,Math.PI/2,od+0.66,rh,ow+0.6,shade(rc,0.68),HR);\n"
  "  // (edits16, the owner: \"they feel like shapes put into the form of a house\") each end of the roof was closed by a\n"
  "  // triangle of the roof itself, roof-coloured and standing 0.35 m out from the wall beneath: a roof set on a box. The\n"
  "  // gable is the wall carried up, in its plane and colour, to the roof's underside, with a tie beam along its foot\n"
  "  { const zg=(ow/2)/(ow+0.6), sg=1-0.055*(1-Math.min(1,(zg/0.5)*(zg/0.5))), G=gableGeo(od/2,od+0.66,rh,0.15,sg), pc=h.style==='stone'?'#b3aa9a':bc;\n"
  "    for(const s of [-1,1]){ put(B,G,s*(ow/2-t/2),wh,0,Math.PI/2,1,1,t,wc,HR); put(B,box,s*(ow/2-t/2+0.03),wh+0.07,0,0,t+0.12,0.2,od+0.1,pc,HR); } }\n")
# a dormer's front is a little gable of wall over its window, not a triangle of roof
r("put(B,CGEO.prism,x,y+1.0,zf,0,1.45,0.7,1.5,rc,HR); } }",
  "put(B,CGEO.prismN,x,y+1.0,zf,0,1.45,0.7,1.5,rc,HR); for(const e of [-1,1]) put(B,gableGeo(0.6,1.45,0.7,0.012,0.98),x,y+1.0,zf+e*0.54,0,1,1,0.12,wc,HR); } }")

# the gables of a town building with walls round its room (a chapel, a smithy): wall carried up under each end of its
# roof, a string course along the foot of each
r("const GABLES=new Map();",
  "const GABLES=new Map();\n"
  "function townGables(B,put,w,d,g,t,rh,S,Lz,wc,hid){ const zg=(w/2)/Lz, sg=1-0.055*(1-Math.min(1,(zg/0.5)*(zg/0.5))), G=gableGeo(d/2,S,rh,0.02*rh,sg);\n"
  "  for(const s of [-1,1]){ put(B,G,s*(w/2-t/2),g,0,Math.PI/2,1,1,t,wc,hid); put(B,CGEO.box,s*(w/2-t/2+0.03),g+0.06,0,0,t+0.12,0.16,d+0.1,shade(wc,0.82),hid); } }")
r("    put(B,CGEO.prism,0,g,0,Math.PI/2,d+0.6,3.1,w+0.5,'#5b5f68',H);",
  "    put(B,CGEO.prismN,0,g,0,Math.PI/2,d+0.6,3.1,w+0.5,'#5b5f68',H); townGables(B,put,w,d,g,t,3.1,d+0.6,w+0.5,wc,H);")
r("    put(B,CGEO.prism,0,g,0,Math.PI/2,d+0.6,1.9,w+0.6,roofColor(h,fc),H);",
  "    put(B,CGEO.prismN,0,g,0,Math.PI/2,d+0.6,1.9,w+0.6,roofColor(h,fc),H); townGables(B,put,w,d,g,t,1.9,d+0.6,w+0.6,wc,H);")
# the rooms players and realms build: their gables are their walls too (they lift away with the roof)
r("  if(o.roof){ const rh=o.flat?0.5:d*0.48+0.4; b.roof(CGEO.prism,0,h,0,d+0.9,rh,w+0.7,Math.PI/2,o.roof);",
  "  if(o.roof){ const rh=o.flat?0.5:d*0.48+0.4, zg=(w/2)/(w+0.7), sg=1-0.055*(1-Math.min(1,(zg/0.5)*(zg/0.5))), G=gableGeo(d/2,d+0.9,rh,0.02*rh,sg); b.roof(CGEO.prismN,0,h,0,d+0.9,rh,w+0.7,Math.PI/2,o.roof); for(const sx of [-1,1]) b.roof(G,sx*(w/2-t/2),h,0,1,1,t,Math.PI/2,wc);")

# the cathedral: its roof ran across the nave, 5.5 m high over 27 m, a lid no one saw from the street, so the cathedral
# stood as a white box; its walls were plaster-white. Now a steep roof runs the length of the nave, its ends closed by
# gables of stone, the walls are dressed stone, the west towers rise above the roof with their spires seated on them
# (a spire floated 0.6 m over its tower), and a conical roof caps the apse
r("const box=CGEO.box, fb=CGEO.fbox, w=h.w, d=h.d, t=0.6, H=h.hid, D=houseDoor(h), g=12, stone='#e2dac8', stone2='#d2c9b5', dark='#3a3530';\n  const glass=['#3f6fb5','#b5463f','#d9a73a','#4f9a5a','#7a4fa8'];",
  "const box=CGEO.box, fb=CGEO.fbox, w=h.w, d=h.d, t=0.6, H=h.hid, D=houseDoor(h), g=12, stone='#c7c1b3', stone2='#b6afa0', dark='#3a3530';\n  const glass=['#34425e','#5c3636','#5f5434','#31493b','#46385e'];   // (edits16) stained glass is dark from outside by day: it was paint-bright stripes\n"
  "  { const put0=put; put=(B,G,x,y,z,ry,sx,sy,sz,c,hid,rx)=>{ const p0=PSURF; if(c===stone||c===stone2) PSURF=1.3; else if(glass.includes(c)) PSURF=7; const q=put0(B,G,x,y,z,ry,sx,sy,sz,c,hid,rx); PSURF=p0; return q; }; }   // (edits16) dressed stone, laid in courses")
r("    put(B,box,x,g/2+2.5,z,0,3.2,g+5,3.2,stone2,H); put(B,box,x,g+5.2,z,0,3.6,0.4,3.6,stone,H);\n"
  "    for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]) put(B,box,x+a*1.5,g+5.9,z+b*1.5,0,0.5,1,0.5,stone,H);\n"
  "    put(B,CGEO.cone4,x,g+10.2,z,Math.PI/4,2.2,8.4,2.2,'#5b5f68',H); put(B,fb,x,g+14.8,z,0,0.12,1.2,0.12,'#e2b33a',H); put(B,fb,x,g+15.0,z,0,0.6,0.12,0.12,'#e2b33a',H);",
  "    put(B,box,x,(g+11)/2,z,0,3.2,g+11,3.2,stone2,H); put(B,box,x,g+11.2,z,0,3.6,0.4,3.6,stone,H);\n"
  "    for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]) put(B,box,x+a*1.5,g+11.9,z+b*1.5,0,0.5,1,0.5,stone,H);\n"
  "    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) put(B,fb,x+a*1.62,g+8.6,z+b*1.62,0,b?0.9:0.06,2.6,b?0.06:0.9,'#2a2622',H);   // the belfry's openings\n"
  "    put(B,CGEO.cone4,x,g+15.6,z,Math.PI/4,2.2,8.4,2.2,'#4f545c',H); put(B,fb,x,g+20.2,z,0,0.12,1.2,0.12,'#e2b33a',H); put(B,fb,x,g+20.4,z,0,0.6,0.12,0.12,'#e2b33a',H);")
r("  put(B,CGEO.cyl,0,g*0.45,-d/2-0.6,0,3.2,g*0.9,1.8,stone2,H);",
  "  put(B,CGEO.cyl,0,g*0.45,-d/2-0.6,0,3.2,g*0.9,1.8,stone2,H); put(B,CGEO.cone,0,g*0.9+1.6,-d/2-0.6,0,3.0,3.2,1.7,'#4f545c',H);")
r("  put(B,CGEO.prism,0,g,0,Math.PI/2,d+0.4,5.5,w+0.8,'#5b5f68',H);\n}",
  "  put(B,CGEO.prismN,0,g,0,0,w+1.2,9,d+0.4,'#4f545c',H);\n"
  "  { const zg=(d/2)/(d+0.4), sg=1-0.055*(1-Math.min(1,(zg/0.5)*(zg/0.5))), G=gableGeo(w/2,w+1.2,9,0.18,sg); for(const sz of [-1,1]) put(B,G,0,g,sz*(d/2-t/2),0,1,1,t,stone,H); }\n}")

# laid stone on town buildings: the rubble's stones drawn at a house's scale (they were half as big again as a real
# wall's, a toy's), and dressed stone (surface 1.3) in coursed blocks
r("else if(clayWall.x+clayWall.y>0.004){ L=9.0; sc=0.42; keep=0.35; }",
  "else if(clayWall.x+clayWall.y>0.004){ if(vSurf>1.2){ L=8.0; sc=0.3; keep=0.5; } else { L=9.0; sc=0.62; keep=0.35; } }")

# a fairy-tale palace's white stone is laid stone: so pale, it was taken for plaster, and its walls stood as great
# blank white faces over the city
r("  const B=(x,y,z,sx,sy,sz,c,ry)=>P.push({g:CGEO.box,m:TRS(x,y,z,ry||0,sx,sy,sz),c});\n  const C=(x,y,z,r,h,c,g)=>P.push({g:g||CGEO.cyl,m:TRS(x,y,z,0,r,h,r),c});",
  "  const castSurf=c=>FT&&(c===st||c===st2)?1:undefined;\n"
  "  const B=(x,y,z,sx,sy,sz,c,ry)=>P.push({g:CGEO.box,m:TRS(x,y,z,ry||0,sx,sy,sz),c,surf:castSurf(c)});\n  const C=(x,y,z,r,h,c,g)=>P.push({g:g||CGEO.cyl,m:TRS(x,y,z,0,r,h,r),c,surf:castSurf(c)});")
# the cathedral's rose window stands upright in its west front, in a ring of stone (its disc lay flat: from the street,
# a black bar across the panes)
r("  put(B,CGEO.cyl,0,D.dh+3.4,d/2+0.05,0,1.7,0.22,1.7,'#2a2622');",
  "  put(B,CGEO.cyl,0,D.dh+3.4,d/2+0.02,0,2.05,0.12,2.05,stone2,undefined,Math.PI/2); put(B,CGEO.cyl,0,D.dh+3.4,d/2+0.05,0,1.7,0.22,1.7,'#232a36',undefined,Math.PI/2);")
