# edits122: things sit on the ground (the owner, 20 Dec: "I don't like the way that the campfire doesn't sit on the ground
# sometimes, period. I need you to work with the physics in this game and make sure that things actually touch the
# ground, make contact with the ground, don't look like they're floating, don't look like they're sinking, but actually
# look like they exist in a world that has real gravity.")
# A realm's fire was built round its middle, every part laid as if the ground were level there: on a hillside its stones,
# logs, benches, lamps and flags hung in the air on the low side and were buried on the high side. Each part now rests on
# the ground under it: a stone on the ground at its own place, a log from end to end along the ground, a bench with its
# seat level and each leg reaching the ground under it, a lamp post or flag pole standing on the ground at its foot. A
# hearth's stone pit, and a town square's brazier, are built up enough to stand clear of the highest ground round them,
# and reach down to the lowest; a town square's paving and the grand beacon's plaza are laid on the ground itself,
# following its slope, their edge going down into it; a city centre's dais reaches down to the lowest ground under it.
# The campfire you build: its stones and logs the same. A building on a slope: each still part at its foot reaches the
# ground under it (posts, walls, a base become footings, their tops kept); a loose thing by it (a bench, a crate, a pile
# of logs: a few parts touching one another and nothing else, low and small) lies on the ground under it, following its
# slope; a fence follows the ground post by post and rail by rail. Siege engines (which move), caves and tree houses are
# left as they were. On level ground everything is where it was, but a fire's crossed logs, which floated a hand's
# breadth above the ground, now lie on it (and its flames sit lower with them).

# ---- the shared helpers ----
r("function buildTowerMesh(t){ towerJobs.delete(t); t.builtTier=t.tier;",
  "// (edits122) a log laid on the ground, in a group's own frame: from (x0,z0) to (x1,z1), each end resting on the lowest\n"
  "// ground round it (gL), rad its radius, sx the pole's girth\n"
  "const _gLy=new THREE.Vector3(0,1,0), _gLd=new THREE.Vector3();\n"
  "function groundLog(g,mat,gL,x0,z0,x1,z1,rad,sx){\n"
  "  const y0=gL(x0,z0,rad)+rad*0.85, y1=gL(x1,z1,rad)+rad*0.85, L=Math.hypot(x1-x0,y1-y0,z1-z0);\n"
  "  const m=addMesh(g,G.pole,mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,sx,L,sx); m.quaternion.setFromUnitVectors(_gLy,_gLd.set(x1-x0,y1-y0,z1-z0).normalize()); return m;\n"
  "}\n"
  "// (edits122) paving laid on the ground itself: an octagon (or an eight-sided ring from R0 to R1) dy above the ground\n"
  "// (gy: its height in the group's frame), its edge going down into the ground. Its normals are its own (not the clay's\n"
  "// soft rounding, which would shade a sloping square as a dome)\n"
  "function drapeOct(gy,R0,R1,dy,mat){\n"
  "  const pos=[], m=32, nr=Math.max(2,Math.ceil((R1-R0)/1.1)), P=(r,k)=>{ const s=Math.floor(k/4), f=(k%4)/4, a0=s*0.7854, a1=a0+0.7854, x=r*((1-f)*Math.sin(a0)+f*Math.sin(a1)), z=r*((1-f)*Math.cos(a0)+f*Math.cos(a1)); return [x,gy(x,z)+dy,z]; };\n"
  "  for(let j=0;j<nr;j++){ const ra=R0+(R1-R0)*j/nr, rb=R0+(R1-R0)*(j+1)/nr;\n"
  "    for(let k=0;k<m;k++){ const a=P(ra,k), b=P(ra,k+1), c=P(rb,k), d=P(rb,k+1); if(ra>0) pos.push(...a,...c,...b, ...b,...c,...d); else pos.push(...a,...c,...d); } }\n"
  "  for(let k=0;k<m;k++){ const a=P(R1,k), b=P(R1,k+1), h=dy+0.35; pos.push(...a, a[0],a[1]-h,a[2], ...b,  ...b, a[0],a[1]-h,a[2], b[0],b[1]-h,b[2]); }\n"
  "  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.computeVertexNormals(); geo.userData.clay=geo;\n"
  "  const me=new THREE.Mesh(geo,mat); me.castShadow=true; me.receiveShadow=true; return me;\n"
  "}\n"
  "const RING8=[[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];\n"
  "function buildTowerMesh(t){ towerJobs.delete(t); t.builtTier=t.tier;")

# ---- a realm's fire ----
# a flag pole on the ground stands on the lowest ground round its foot (gnd)
r("  t.flagDefs=[]; const flag=(x,y,z,h,s)=>{ addMesh(g,G.pole,woodMat,x,y+h/2,z,1,h,1);",
  "  t.flagDefs=[]; const flag=(x,y,z,h,s,gnd)=>{ if(gnd) y=gLo(x,z,0.1); addMesh(g,G.pole,woodMat,x,y+h/2,z,1,h,1);")
# the ground under a part, from the fire's own foot (t.y): at a point, and the lowest and highest round it
r("  const pave=matOf('#a39a8a'), pave2=matOf('#8f877a'), log=woodMat;",
  "  const pave=matOf('#a39a8a'), pave2=matOf('#8f877a'), log=woodMat;\n"
  "  // (edits122) the ground under a part, from the fire's foot: at a point, and the lowest and highest within r of it\n"
  "  const gy=(x,z)=>groundAt(t.x+x,t.z+z)-t.y, gRing=(x,z,r,f)=>{ let v=gy(x,z); for(let k=0;k<8;k++){ const a=k*0.7854; v=f(v,gy(x+Math.cos(a)*r,z+Math.sin(a)*r)); } return v; };\n"
  "  const gLo=(x,z,r)=>gRing(x,z,r,Math.min), gHi=(x,z,r)=>gRing(x,z,r,Math.max);")
# a bench: its seat level, each leg reaching the ground under it
r("  const bench=(x,z,a)=>{ const b=addMesh(g,G.box,plankMat,x,0.42,z,1.9,0.12,0.45,a); for(const s of [-0.75,0.75]) addMesh(g,G.box,log,x+Math.cos(a)*s,0.2,z-Math.sin(a)*s,0.14,0.4,0.4,a); return b; };",
  "  const bench=(x,z,a)=>{ const L=[-0.75,0.75].map(s=>[x+Math.cos(a)*s,z-Math.sin(a)*s]), gl=L.map(p=>gLo(p[0],p[1],0.22)), y=Math.max((gl[0]+gl[1])/2,Math.max(gl[0],gl[1])-0.12)+0.42;   // (edits122) the seat level, each leg to the ground under it\n"
  "    const b=addMesh(g,G.box,plankMat,x,y,z,1.9,0.12,0.45,a); L.forEach((p,i)=>{ const lo=gl[i]-0.03, hi=y-0.02; addMesh(g,G.box,log,p[0],(lo+hi)/2,p[1],0.14,hi-lo,0.4,a); }); return b; };")
# a lamp post stands on the lowest ground round its foot; its light moves with it
r("  const lampPost=(x,z)=>{ const I=matOf('#33302b'), bx=CGEO.box; addMesh(g,G.pole,log,x,1.4,z,1.3,2.8,1.3);",
  "  const lampPost=(x,z)=>{ const I=matOf('#33302b'), bx=CGEO.box, n0=g.children.length, y0=gLo(x,z,0.15); addMesh(g,G.pole,log,x,1.4,z,1.3,2.8,1.3);")
r("    t.lamps.push({k:'lamp',x:t.x+x,z:t.z+z,ly:t.y+0.6}); };",
  "    for(let i=n0;i<g.children.length;i++) g.children[i].position.y+=y0;   // (edits122) on the ground at its foot\n"
  "    t.lamps.push({k:'lamp',x:t.x+x,z:t.z+z,ly:t.y+y0+0.6}); };")
# a campfire: each stone on the ground at its place, the three logs lying along the ground, crossing in the middle
r("    for(let i=0;i<10;i++){ const a=i/10*6.283; addMesh(g,G.orb,matOf(i%2?'#7c7a76':'#8d8a84'),Math.cos(a)*1.0,0.12,Math.sin(a)*1.0,0.8,0.6,0.8); }\n"
  "    for(const a of [0,1.05,2.1]){ const l=addMesh(g,G.pole,log,0,0.28,0,1.6,1.5,1.6); l.rotation.z=Math.PI/2; l.rotation.y=a; }",
  "    for(let i=0;i<10;i++){ const a=i/10*6.283, x=Math.cos(a)*1.0, z=Math.sin(a)*1.0; addMesh(g,G.orb,matOf(i%2?'#7c7a76':'#8d8a84'),x,Math.min(gy(x,z)+0.12,gLo(x,z,0.28)-0.09+0.21),z,0.8,0.6,0.8); }   // (edits122) each on the ground at its place\n"
  "    for(const a of [0,1.05,2.1]){ const x=Math.cos(a)*0.75, z=-Math.sin(a)*0.75; groundLog(g,log,gLo,-x,-z,x,z,0.13,1.6); }   // (edits122) lying along the ground, not a hand's breadth above it")
r("    top=0.45; flag(1.9,0,-1.6,3.2,0.8);", "    top=0.28; flag(1.9,0,-1.6,3.2,0.8,1);")
# a hearth: its stone pit built up clear of the highest ground round it, and down to the lowest
r("    addMesh(g,G.cyl8,st,0,-0.4,0,1.5,2.2,1.5); addMesh(g,G.cyl8,matOf('#3a3632'),0,0.66,0,1.1,0.1,1.1);\n"
  "    for(let i=0;i<12;i++){ const a=i/12*6.283; addMesh(g,G.box,matOf(i%2?'#8d8a84':'#7c7a76'),Math.cos(a)*1.45,0.78,Math.sin(a)*1.45,0.5,0.3,0.45,-a); }",
  "    const up=Math.max(0,gHi(0,0,1.75)+0.1-0.63), lo=Math.min(-1.5,gLo(0,0,1.75)-0.1);   // (edits122) the pit clear of the high side, its base down to the low side\n"
  "    addMesh(g,G.cyl8,st,0,(lo+0.7+up)/2,0,1.5,0.7+up-lo,1.5); addMesh(g,G.cyl8,matOf('#3a3632'),0,0.66+up,0,1.1,0.1,1.1);\n"
  "    for(let i=0;i<12;i++){ const a=i/12*6.283; addMesh(g,G.box,matOf(i%2?'#8d8a84':'#7c7a76'),Math.cos(a)*1.45,0.78+up,Math.sin(a)*1.45,0.5,0.3,0.45,-a); }")
r("    top=0.75; flag(4.4,0,0,4,1); flag(-4.4,0,0,4,1);", "    top=0.75+up; flag(4.4,0,0,4,1,1); flag(-4.4,0,0,4,1,1);")
# a town square: paving laid on the ground; the brazier built up clear of it; the well on the ground at its place
r("    addMesh(g,G.cyl8,pave,0,-1.0,0,7.6,2.2,7.6); addMesh(g,G.cyl8,pave2,0,-0.95,0,8.1,2.0,8.1);\n"
  "    addMesh(g,G.cyl8,st,0,0.55,0,1.2,1.0,1.2); addMesh(g,G.bowl,st,0,1.3,0,2,1.2,2);",
  "    g.add(drapeOct(gy,0,7.6,0.1,pave)); g.add(drapeOct(gy,7.6,8.1,0.05,pave2));   // (edits122) the paving follows the ground\n"
  "    const up=Math.max(0,gHi(0,0,1.4)+0.4-1.05), lo=Math.min(0.05,gLo(0,0,1.4)-0.1);\n"
  "    addMesh(g,G.cyl8,st,0,(lo+1.05+up)/2,0,1.2,1.05+up-lo,1.2); addMesh(g,G.bowl,st,0,1.3+up,0,2,1.2,2);")
r("    { const wx=4.6, wz=-1.6; addMesh(g,G.cyl8,matOf('#9a958b'),wx,0.5,wz,0.9,1,0.9); addMesh(g,G.cyl8,matOf('#3b84a6'),wx,0.98,wz,0.72,0.06,0.72); for(const s of [-1,1]) addMesh(g,G.box,log,wx+s*0.8,1.2,wz,0.14,2.4,0.14); addMesh(g,G.cone4,matOf('#7a5236'),wx,2.6,wz,1.3,0.7,1.1,Math.PI/4); }\n"
  "    top=1.55;",
  "    { const wx=4.6, wz=-1.6, w0=gy(wx,wz), wl=gLo(wx,wz,1.04)-0.1; addMesh(g,G.cyl8,matOf('#9a958b'),wx,(wl+w0+1)/2,wz,0.9,w0+1-wl,0.9); addMesh(g,G.cyl8,matOf('#3b84a6'),wx,w0+0.98,wz,0.72,0.06,0.72);\n"
  "      for(const s of [-1,1]){ const pl=gLo(wx+s*0.8,wz,0.1)-0.03; addMesh(g,G.box,log,wx+s*0.8,(pl+w0+2.4)/2,wz,0.14,w0+2.4-pl,0.14); } addMesh(g,G.cone4,matOf('#7a5236'),wx,w0+2.6,wz,1.3,0.7,1.1,Math.PI/4); }\n"
  "    top=1.55+up;")
r("flag(Math.cos(a)*7.2,0,Math.sin(a)*7.2,4.6,1.1);", "flag(Math.cos(a)*7.2,0,Math.sin(a)*7.2,4.6,1.1,1);")
# a city centre: its dais reaches down to the lowest ground under it
r("    addMesh(g,G.cyl8,pave2,0,-0.9,0,7.4,2.5,7.4);",
  "    { const lo=Math.min(-2.15,gLo(0,0,8.51)-0.1); addMesh(g,G.cyl8,pave2,0,(lo+0.35)/2,0,7.4,0.35-lo,7.4); }   // (edits122) down to the low side")
r("flag(Math.cos(a)*8,0,Math.sin(a)*8,5.6,1.3);", "flag(Math.cos(a)*8,0,Math.sin(a)*8,5.6,1.3,1);")
# the grand beacon: its plaza laid on the ground; the tower, its columns and its stair reaching down to it
r("    addMesh(g,G.cyl8,pave,0,-1.0,0,11,2.2,11);",
  "    g.add(drapeOct(gy,0,11,0.1,pave));   // (edits122) the plaza follows the ground")
r("    addMesh(g,G.box,st,0,1.6,0,9.2,3.6,9.2);",
  "    { const lo=Math.min(-0.2,gLo(0,0,6.5)-0.1); addMesh(g,G.box,st,0,(lo+3.4)/2,0,9.2,3.4-lo,9.2); }")
r("    for(const [x,z] of [[1,1],[1,-1],[-1,1],[-1,-1]]){ addMesh(g,G.box,matOf('#b5ad9c'),x*2.4,11.4,z*2.4,0.7,0.8,0.7); addMesh(g,G.box,matOf('#c9c1b0'),x*6.4,2.5,z*6.4,0.8,5,0.8); addMesh(g,G.cone4,fm,x*6.4,5.6,z*6.4,0.7,1.2,0.7,Math.PI/4); }\n"
  "    for(let i=0;i<6;i++) addMesh(g,G.box,matOf('#8f8a80'),0,0.2+i*0.6,5.2+i*0.0+(5-i)*0.42,3,0.6,0.5);",
  "    for(const [x,z] of [[1,1],[1,-1],[-1,1],[-1,-1]]){ const cx=x*6.4, cz=z*6.4, c0=gy(cx,cz), cl=gLo(cx,cz,0.57)-0.03; addMesh(g,G.box,matOf('#b5ad9c'),x*2.4,11.4,z*2.4,0.7,0.8,0.7); addMesh(g,G.box,matOf('#c9c1b0'),cx,(cl+c0+5)/2,cz,0.8,c0+5-cl,0.8); addMesh(g,G.cone4,fm,cx,c0+5.6,cz,0.7,1.2,0.7,Math.PI/4); }\n"
  "    for(let i=0;i<6;i++){ const sz=5.2+(5-i)*0.42, sl=Math.min(0.6*i-0.1,gLo(0,sz,1.55)-0.03); addMesh(g,G.box,matOf('#8f8a80'),0,(sl+0.6*i+0.5)/2,sz,3,0.6*i+0.5-sl,0.5); }   // (edits122) a solid stair, down to the ground")
r("flag(Math.cos(a)*10,0,Math.sin(a)*10,6,1.5);", "flag(Math.cos(a)*10,0,Math.sin(a)*10,6,1.5,1);")

# ---- the campfire you build ----
r("    for(let i=0;i<7;i++) addMesh(g,G.orb,matOf('#7c7a76'),Math.cos(i*0.9)*0.55,0.1,Math.sin(i*0.9)*0.55,0.5,0.45,0.5);\n"
  "    const l1=addMesh(g,G.pole,woodMat,0,0.2,0,1.2,1.1,1.2); l1.rotation.z=Math.PI/2; const l2=addMesh(g,G.pole,woodMat,0,0.25,0,1.2,1.1,1.2); l2.rotation.x=Math.PI/2;",
  "    // (edits122) each stone on the ground at its place, the two logs lying along the ground\n"
  "    const gS=(x,z)=>{ const p=rotL(s.x,s.z,ry,x,z); return groundAt(p[0],p[1])-s.y; }, gL=(x,z,r)=>{ let v=gS(x,z); for(const [u,w] of RING8){ const d=Math.hypot(u,w); v=Math.min(v,gS(x+u/d*r,z+w/d*r)); } return v; };\n"
  "    for(let i=0;i<7;i++){ const x=Math.cos(i*0.9)*0.55, z=Math.sin(i*0.9)*0.55; addMesh(g,G.orb,matOf('#7c7a76'),x,Math.min(gS(x,z)+0.1,gL(x,z,0.18)-0.05+0.1575),z,0.5,0.45,0.5); }\n"
  "    groundLog(g,woodMat,gL,-0.55,0,0.55,0,0.1,1.2); groundLog(g,woodMat,gL,0,-0.55,0,0.55,0.1,1.2);")

# ---- a building on a slope ----
r("function bbFence(b,pts,gap){",
  "// (edits122) a building on a slope stands on the ground: each still part at its foot reaches the ground under it. A\n"
  "// loose thing (parts touching one another and nothing else, low and small) is laid on the plane of the ground under\n"
  "// it; a fence, post by post and rail by rail; anything else at its foot that stands upright (posts, walls, a base) is\n"
  "// stretched down, its top kept, to the lowest ground under it\n"
  "const GROUND_SKIP=new Set(['ram','ladder','trebuchet','cave','vent','nest','treehouse','campfire']);\n"
  "function groundBB(b,s,ry){\n"
  "  const P=b.P, n=P.length; if(!n) return;\n"
  "  const c=Math.cos(ry), sn=Math.sin(ry), G=(x,z)=>groundAt(s.x+x*c+z*sn,s.z-x*sn+z*c)-s.y, U=new THREE.Box3(), E=0.03;\n"
  "  for(const p of P) if(!p.m) p.m=new THREE.Matrix4();\n"
  "  const B=P.map(p=>{ if(!p.g.boundingBox) p.g.computeBoundingBox(); return new THREE.Box3().copy(p.g.boundingBox).applyMatrix4(p.m); });\n"
  "  const up=P.map(p=>{ const t=p.g.type, e=p.m.elements, l=Math.hypot(e[4],e[5],e[6]); return (t==='BoxGeometry'||t==='CylinderGeometry')&&l>1e-6&&Math.abs(e[5])/l>=0.9; });   // posts, walls, slabs, crates\n"
  "  const wid=i=>Math.min(B[i].max.x-B[i].min.x,B[i].max.z-B[i].min.z), len=i=>Math.max(B[i].max.x-B[i].min.x,B[i].max.z-B[i].min.z);\n"
  "  const foot=i=>B[i].min.y<=0.08&&B[i].max.y>=-0.05&&B[i].min.y>=-3, over=(a,q,m)=>a.min.x+m<q.max.x&&q.min.x+m<a.max.x&&a.min.z+m<q.max.z&&q.min.z+m<a.max.z;\n"
  "  const on=(i,j)=>i!==j&&over(B[i],B[j],0.02)&&B[j].min.y<B[i].min.y-0.01&&Math.abs(B[j].max.y-B[i].min.y)<=0.06;   // i rests on j\n"
  "  const sh=new Array(n).fill(null), done=new Uint8Array(n), line=new Uint8Array(n);\n"
  "  // the shear that lays things on the plane of the ground under (cx,cz), dy below it\n"
  "  const plane=(cx,cz,ex,ez,dy)=>{ ex=Math.max(0.1,ex); ez=Math.max(0.1,ez); const g0=G(cx,cz)+dy, gx=(G(cx+ex,cz)-G(cx-ex,cz))/(2*ex), gz=(G(cx,cz+ez)-G(cx,cz-ez))/(2*ez);\n"
  "    return new THREE.Matrix4().set(1,0,0,0, gx,1,gz,g0-gx*cx-gz*cz, 0,0,1,0, 0,0,0,1); };\n"
  "  const give=(i,M)=>{ P[i].m.premultiply(M); sh[i]=M; done[i]=1; };\n"
  "  // (where the ground bows down below that plane under it, it goes lower, so that no edge of it stands above the ground)\n"
  "  const layBox=(idx,dy)=>{ U.makeEmpty(); for(const i of idx) U.union(B[i]); const cx=(U.min.x+U.max.x)/2, cz=(U.min.z+U.max.z)/2, ex=(U.max.x-U.min.x)/2, ez=(U.max.z-U.min.z)/2, M=plane(cx,cz,ex,ez,dy), me=M.elements;\n"
  "    let r=0; for(const [u,v] of RING8){ const x=cx+u*ex*0.9, z=cz+v*ez*0.9; r=Math.min(r,G(x,z)+dy-(me[1]*x+me[9]*z+me[13])); } me[13]+=r; for(const i of idx) give(i,M); };\n"
  "  // gather what touches what (union-find)\n"
  "  const gather=(ok)=>{ const r=P.map((p,i)=>i), root=i=>{ while(r[i]!==i) i=r[i]=r[r[i]]; return i; };\n"
  "    for(let i=0;i<n;i++){ if(!ok(i)) continue; const a=B[i];\n"
  "      for(let j=i+1;j<n;j++){ if(!ok(j)) continue; const q=B[j];\n"
  "        if(a.min.x-E>q.max.x||q.min.x-E>a.max.x||a.min.y-E>q.max.y||q.min.y-E>a.max.y||a.min.z-E>q.max.z||q.min.z-E>a.max.z) continue;\n"
  "        const ri=root(i), rj=root(j); if(ri!==rj) r[ri]=rj; } }\n"
  "    const m=new Map(); for(let i=0;i<n;i++){ if(!ok(i)) continue; const k=root(i); let L=m.get(k); if(!L) m.set(k,L=[]); L.push(i); } return [...m.values()]; };\n"
  "  const lowSmall=L=>{ U.makeEmpty(); for(const i of L) U.union(B[i]); return U.max.y<=1.6&&U.min.y>=-0.4&&U.min.y<=0.08&&Math.max(U.max.x-U.min.x,U.max.z-U.min.z)<=3.4; };\n"
  "  // a fence follows the ground, post by post and rail by rail\n"
  "  for(let i=0;i<n;i++) if(P[i].fence) layBox([i],-0.04);\n"
  "  // a loose thing (low and small, touching nothing else): laid whole\n"
  "  for(const L of gather(i=>!done[i])) if(lowSmall(L)) layBox(L,-0.02);\n"
  "  // a mound of earth half in the ground (a spoil heap): laid on the slope with it\n"
  "  for(const L of gather(i=>!done[i]&&!up[i]&&B[i].min.y<0&&B[i].max.y>0.05&&B[i].min.y>=-3&&B[i].max.y<=3)) layBox(L,-0.02);\n"
  "  // a pile of logs or a heap of stones at the building's foot: laid whole\n"
  "  for(const L of gather(i=>!done[i]&&!up[i]&&B[i].max.y<=1.6&&B[i].min.y>=-0.4)) if(L.some(foot)&&lowSmall(L)) layBox(L,-0.02);\n"
  "  // a long low line at its foot (a rail, a curb, a sill): laid along the ground, piece by piece (below)\n"
  "  for(let i=0;i<n;i++) if(!done[i]&&len(i)>=3&&wid(i)<=1&&B[i].max.y-B[i].min.y<=0.3&&B[i].min.y<=0.4&&B[i].min.y>=-0.4){ line[i]=1; done[i]=1; }\n"
  "  // the rest at its foot, standing on nothing of it: a tall post or wall, or one that holds up something tall, or a broad\n"
  "  // slab or base, is stretched down to the lowest ground under it, its top kept; anything else (a crate, a trough, a sleeper) is laid\n"
  "  for(let i=0;i<n;i++){ if(done[i]||!up[i]||!foot(i)) continue; let rests=false; for(let j=0;j<n;j++) if(on(i,j)){ rests=true; break; } if(rests) continue;\n"
  "    const a=B[i], lo=a.min.y, hi=a.max.y, h=hi-lo; if(h<0.02) continue;\n"
  "    let tall=h>1.6; for(let j=0;j<n&&!tall;j++) if(on(j,i)&&B[j].max.y>1.6) tall=true;\n"
  "    if(!tall&&wid(i)<=1.2&&len(i)<=6){ layBox([i],-0.02); continue; }\n"
  "    const cx=(a.min.x+a.max.x)/2, cz=(a.min.z+a.max.z)/2, hx=(a.max.x-a.min.x)*0.48, hz=(a.max.z-a.min.z)*0.48;\n"
  "    let gm=G(cx,cz); for(const [u,v] of RING8) gm=Math.min(gm,G(cx+u*hx,cz+v*hz));\n"
  "    done[i]=1; const want=gm-0.06; if(want>=lo) continue;\n"
  "    const k=(hi-want)/h; P[i].m.premultiply(new THREE.Matrix4().set(1,0,0,0, 0,k,0,hi-k*hi, 0,0,1,0, 0,0,0,1));\n"
  "  }\n"
  "  // a line, cut in pieces of at most 1.6 m, each resting at the ground's height at its two ends\n"
  "  const segs=new Map(), V=new THREE.Vector3();\n"
  "  for(let i=0;i<n;i++){ if(!line[i]) continue; const p=P[i], bb=p.g.boundingBox, C0=bb.getCenter(new THREE.Vector3()), S=bb.getSize(new THREE.Vector3()).multiplyScalar(0.5), e=p.m.elements;\n"
  "    const Sa=[S.x,S.y,S.z], k=[0,2,1].sort((a,q)=>Math.hypot(e[4*q],e[4*q+2])*Sa[q]-Math.hypot(e[4*a],e[4*a+2])*Sa[a])[0];\n"
  "    const end=f=>{ const q=[C0.x,C0.y,C0.z]; q[k]+=f*Sa[k]; return V.set(q[0],q[1],q[2]).applyMatrix4(p.m).clone(); }, A0=end(-1), A1=end(1);\n"
  "    const L=Math.hypot(A1.x-A0.x,A1.z-A0.z), m=Math.max(1,Math.ceil(L/1.6)), m0=p.m.clone(), list=[];\n"
  "    for(let q=0;q<m;q++){ const x1=A0.x+(A1.x-A0.x)*q/m, z1=A0.z+(A1.z-A0.z)*q/m, x2=A0.x+(A1.x-A0.x)*(q+1)/m, z2=A0.z+(A1.z-A0.z)*(q+1)/m, l=Math.max(1e-3,L/m);\n"
  "      const d1=G(x1,z1)-0.02, d2=G(x2,z2)-0.02, ux=(x2-x1)/l, uz=(z2-z1)/l, Ax=(d2-d1)*ux/l, Az=(d2-d1)*uz/l;\n"
  "      const M=new THREE.Matrix4().set(1,0,0,0, Ax,1,Az,d1-Ax*x1-Az*z1, 0,0,1,0, 0,0,0,1), T=new THREE.Matrix4(), te=T.elements;\n"
  "      te[5*k]=1/m; te[12+k]=(C0.getComponent(k)-Sa[k])*(1-1/m)+2*Sa[k]*q/m;\n"
  "      const mq=M.clone().multiply(m0).multiply(T); if(q===0) p.m.copy(mq); else P.push(Object.assign({},p,{m:mq}));\n"
  "      list.push({x1,z1,ux,uz,l,M}); }\n"
  "    sh[i]=list[0].M; segs.set(i,list); }\n"
  "  // what rests on something laid moves with it (a cart on its rails, a barrel on a crate, logs on a sledge)\n"
  "  for(let pass=0;pass<6;pass++){ let moved=0;\n"
  "    for(let j=0;j<n;j++){ if(done[j]||B[j].max.y>2.5) continue;\n"
  "      for(let i=0;i<n;i++){ if(!sh[i]||!on(j,i)) continue; let M=sh[i]; const L=segs.get(i);\n"
  "        if(L){ const cx=(B[j].min.x+B[j].max.x)/2, cz=(B[j].min.z+B[j].max.z)/2; for(const q of L){ const t=(cx-q.x1)*q.ux+(cz-q.z1)*q.uz; if(t>=-0.01){ M=q.M; } if(t<=q.l) break; } }\n"
  "        give(j,M); moved=1; break; } }\n"
  "    if(!moved) break; }\n"
  "}\n"
  "// (edits122) the same for a thing built of separate pieces (a windmill's tower, a gas well's legs, a wall): each upright\n"
  "// piece at its foot stretched down to the lowest ground under it\n"
  "function groundKids(g,s,ry){\n"
  "  const c=Math.cos(ry), sn=Math.sin(ry), G=(x,z)=>groundAt(s.x+x*c+z*sn,s.z-x*sn+z*c)-s.y, a=new THREE.Box3();\n"
  "  for(const m of g.children){ if(!m.isMesh) continue; const t=m.geometry.type; if(t!=='BoxGeometry'&&t!=='CylinderGeometry') continue;\n"
  "    m.updateMatrix(); const e=m.matrix.elements, ly=Math.hypot(e[4],e[5],e[6]); if(ly<1e-6||Math.abs(e[5])/ly<0.9) continue;\n"
  "    if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); a.copy(m.geometry.boundingBox).applyMatrix4(m.matrix);\n"
  "    const lo=a.min.y, hi=a.max.y; if(lo>0.08||lo<-0.4||hi-lo<0.05) continue;\n"
  "    const cx=(a.min.x+a.max.x)/2, cz=(a.min.z+a.max.z)/2, hx=(a.max.x-a.min.x)*0.48, hz=(a.max.z-a.min.z)*0.48;\n"
  "    let gm=G(cx,cz); for(const [u,v] of RING8) gm=Math.min(gm,G(cx+u*hx,cz+v*hz));\n"
  "    const want=gm-0.06; if(want>=lo) continue;\n"
  "    m.scale.y*=(hi-want)/(hi-lo); m.position.y+=(want-lo)/2;\n"
  "  }\n"
  "}\n"
  "function bbFence(b,pts,gap){")
r("      b.put(B,px,0.55,pz,0.14,1.1,0.14,0,'#6b4f37');\n"
  "      for(const y of [0.45,0.85]) b.put(B,mx,y,mz,0.07,0.09,L/n,ry,'#8a6744');",
  "      b.put(B,px,0.55,pz,0.14,1.1,0.14,0,'#6b4f37'); b.P[b.P.length-1].fence=1;   // (edits122) a fence follows the ground\n"
  "      for(const y of [0.45,0.85]){ b.put(B,mx,y,mz,0.07,0.09,L/n,ry,'#8a6744'); b.P[b.P.length-1].fence=1; }")
r("  if(b){\n    if(b.P.length){",
  "  if(b&&!GROUND_SKIP.has(s.type)) groundBB(b,s,ry);   // (edits122) on a slope, what stands on the ground reaches it\n"
  "  if(b){\n    if(b.P.length){")
r("  if(s.type==='treehouse') treeHouseSolid(s);",
  "  if(!GROUND_SKIP.has(s.type)) groundKids(g,s,ry);\n"
  "  if(s.type==='treehouse') treeHouseSolid(s);")

# a mine's adit and a clay pit are dug before the building is made, so its footings reach the ground as dug; on a
# friend's page (which does not dig: the host sends the dug ground) the building is made again when the dug ground comes
r("    buildStructMesh(s);\n    if(!net.guest()) digWorks(s);",
  "    if(!net.guest()&&DIG_FIRST.has(type)){ s.ry=s.face!==undefined?s.face:s.rot?Math.PI/2:0; digWorks(s); }   // (edits122) dug first\n"
  "    buildStructMesh(s);\n    if(!net.guest()&&!DIG_FIRST.has(type)) digWorks(s);")
r("function digWorks(s){",
  "const DIG_FIRST=new Set(['mine','claypit']);\n"
  "// (edits122) on a friend's page: a mine or clay pit in ground the host has just dug is made again on it\n"
  "function regroundDug(xa,xb,za,zb){ for(const s of structs) if(DIG_FIRST.has(s.type)&&s.group&&s.x>xa-9&&s.x<xb+9&&s.z>za-9&&s.z<zb+9){ const old=s.group; scene.remove(old); old.traverse(o=>{ if(o.geometry&&o.geometry.attributes.color) o.geometry.dispose(); }); buildStructMesh(s); } }\n"
  "function digWorks(s){")
r("    if(xa<1e9){ dirtyGround(xa,xb,za,zb,!!d.path); digSettle(xa,xb,za,zb); }",
  "    if(xa<1e9){ dirtyGround(xa,xb,za,zb,!!d.path); digSettle(xa,xb,za,zb); if(!d.path) regroundDug(xa,xb,za,zb); }")

# the mine's headframe legs lean in as they were meant to (the lean was put on before their size, which sheared them and cut
# their feet on a slant; now each leans about its own middle, its foot flat)
r("b.put(B,x*0.8,2.3,z,0.24,4.4,0.24,0,'#5a4434'); b.P[b.P.length-1].m.multiply(M4().makeRotationZ(-x*0.09)); }",
  "b.put(B,x*0.8,2.3,z,0.24,4.4,0.24,0,'#5a4434'); b.P[b.P.length-1].m.premultiply(T(-x*0.8,-2.3,-z)).premultiply(M4().makeRotationZ(-x*0.09)).premultiply(T(x*0.8,2.3,z)); }")

# no thick grass grows on a fire's paving or in its pit: on a slope the paving now lies on the ground a hand above it, where
# the grass grew up through it (the old flat slab stood above the grass on the low side and hid it there). The grass's cells
# over a fire are worked out again when its mesh is made (150 a frame, those in the grass's square round you)
r("function buildTowerMesh(t){ towerJobs.delete(t); t.builtTier=t.tier;",
  "const FIRE_PAVE=[0,0.7,1.75,8.2,8.6,11.1];   // (edits122) how far a fire's pit or paving reaches, by tier\n"
  "function firePaveAt(x,z){ for(const t of towers){ const r=FIRE_PAVE[Math.min(t.tier|0,5)]; if(!r) continue; const dx=x-t.x, dz=z-t.z; if(dx>r||dx<-r||dz>r||dz<-r) continue; if(dx*dx+dz*dz<r*r) return true; } return false; }\n"
  "function mdwRedo(x,z,r){ try{ const M=MDW, q=M.redo||(M.redo=[]); for(let i=Math.floor((x-r)/M.S);i<=Math.ceil((x+r)/M.S);i++) for(let j=Math.floor((z-r)/M.S);j<=Math.ceil((z+r)/M.S);j++) q.push(i,j); }catch(e){} }\n"
  "function buildTowerMesh(t){ towerJobs.delete(t); t.builtTier=t.tier; mdwRedo(t.x,t.z,FIRE_PAVE[Math.min(t.tier|0,5)]+0.6);")
r("&&!structFootAt(x,z)&&!innFoot(x,z)&&slopeAt(x,z)<0.82",
  "&&!structFootAt(x,z)&&!innFoot(x,z)&&!firePaveAt(x,z)&&slopeAt(x,z)<0.82")
r("  if(M.ptr>=M.off.length) for(let r=0;r<40;r++){ M.roll=(M.roll+1)%M.n;",
  "  if(M.redo&&M.redo.length){ let c=0; while(M.redo.length&&c<150){ const j=M.redo.pop(), i=M.redo.pop(), k=mdwK(((i%N)+N)%N,((j%N)+N)%N)*2; if(M.at[k]!==i||M.at[k+1]!==j) continue; c++; if(mdwCell(i,j)) ch=true; } }   // (edits122)\n"
  "  if(M.ptr>=M.off.length) for(let r=0;r<40;r++){ M.roll=(M.roll+1)%M.n;")
