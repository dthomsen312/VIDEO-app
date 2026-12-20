# edits71: far plants drawn with few triangles (the owner, 20 December: "It's literally unplayable because it's so choppy and so
# laggy ... It needs to play smooth as possible"). The woods draw every plant and stone in view by kind and by how far off it
# stands, at four levels of detail (forestSync: the first within 26 m, the second within 62, the third within 170, each scaled by
# the plant's size), each level a lighter model of the pack's plant (FLORA). A kind the pack has no picture of (the cactus, made
# in code) had one model, drawn whole at every distance: a cactus is 5216 triangles (its five ribbed columns lathed in 14 steps
# up and 32 to 44 round, its five flowers), and at the start of seed 4242 the cacti 127 to 232 m off were 302,528 triangles in
# the picture and as many again in the shadow picture, 39% of all the frame's triangles (the graphics card's work, which the
# drawing-size steps do not shorten). Now a cactus has four levels too (`GLOD.cactus`): the whole model within 26 m; then the
# same columns lathed in 7 steps up and 2 a rib round, the flowers small (988 triangles); then 4 steps up and 8 round, no
# ribs, no flowers (256); then 2 steps and 8 and 4 round (96). Each the same size and colours as the whole cactus, the columns'
# profile sampled where it turns (the swell to a third of the way up, the rounded top). As for the pack's plants, only the first
# two levels cast a shadow. `forestSync` takes a kind's levels from `FLORA` or `GLOD`; a kind in neither is drawn whole as before.

r("{ // the plants the pack has no picture of, in the same hand",
  "const GLOD={};   // (edits71) the levels of detail of the plants made in code (forestSync takes them as FLORA's)\n"
  "{ // the plants the pack has no picture of, in the same hand")

r("  const cap=(r,h)=>new THREE.LatheGeometry([[0.001,h],",
  "  // (edits71) a cactus's levels of detail: its columns lathed with fewer steps up (`ts`, where the profile turns) and round (`seg`:\n"
  "  // two a rib keeps the ribs; fewer is a plain column, as wide as the ribs reach), the flowers small, then none\n"
  "  const ribsL=(r,h,n,seg,ts)=>{ const pts=ts.map(t=>{ const e=Math.min(1,Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(t-0.86)/0.14),2)))); return new THREE.Vector2(Math.max(0.005,r*(0.86+0.14*Math.sin(Math.min(1,t*3)*1.57))*e),t*h); });\n"
  "    const g=new THREE.LatheGeometry(pts,seg), P=g.attributes.position; for(let i=0;i<P.count;i++){ const x=P.getX(i), z=P.getZ(i), a=Math.atan2(z,x), k=seg>=n*2?1+0.09*Math.cos(a*n):1.085; P.setX(i,x*k); P.setZ(i,z*k); } g.computeVertexNormals(); return g; };\n"
  "  const cactL=(sm,sa,tm,ta,fl)=>merge([{g:ribsL(0.34,2.9,11,sm,tm),m:T(0,0,0),c:'#4f7d45',surf:0},{g:ribsL(0.2,0.75,8,sa,ta),m:RT(0,0,-Math.PI/2,0.15,1.25,0),c:'#4b7841',surf:0},{g:ribsL(0.2,1.25,8,sa,ta),m:T(0.82,1.16,0),c:'#4f7d45',surf:0},{g:ribsL(0.17,0.65,8,sa,ta),m:RT(0,0,Math.PI/2,-0.12,0.95,0),c:'#4b7841',surf:0},{g:ribsL(0.17,1.0,8,sa,ta),m:T(-0.7,0.87,0),c:'#4f7d45',surf:0},\n"
  "    ...(fl?[0,1,2,3,4].map(i=>({g:fl,m:S(1,0.8,1,Math.cos(i*1.26)*0.13,2.88,Math.sin(i*1.26)*0.13),c:'#d64f8a',surf:0})):[])]);\n"
  "  GLOD.cactus=[GEO.cactus,cactL(22,16,[0,0.15,0.33,0.6,0.86,0.93,0.98,1],[0,0.33,0.7,0.9,0.97,1],new THREE.SphereGeometry(0.09,4,2)),cactL(8,8,[0,0.33,0.86,0.96,1],[0,0.6,0.92,1],null),cactL(8,4,[0,0.86,1],[0,0.9,1],null)];\n"
  "  const cap=(r,h)=>new THREE.LatheGeometry([[0.001,h],")

# forestSync: a kind's levels from FLORA, else GLOD (the pack's plants keep their own material and shadow shape)
r("const v=c.meshes[k], M=c.objM[k], n=c.objCnt[k], G=FLORA[k], nl=G?G.length:1;",
  "const v=c.meshes[k], M=c.objM[k], n=c.objCnt[k], G=FLORA[k]||GLOD[k], nl=G?G.length:1;")
r("const k=kk.slice(0,-1), l=+kk.slice(-1), G=FLORA[k], cap=Math.ceil(n*1.35/32)*32; m=F.m[kk]=new THREE.InstancedMesh(G?G[l]:GEO[k],G?floraMat:vcMat,cap);",
  "const k=kk.slice(0,-1), l=+kk.slice(-1), G=FLORA[k], H=G||GLOD[k], cap=Math.ceil(n*1.35/32)*32; m=F.m[kk]=new THREE.InstancedMesh(H?H[l]:GEO[k],G?floraMat:vcMat,cap);")

r("window.realmstead={get chunks(){ return chunks; },DECO,", "window.realmstead={get chunks(){ return chunks; },DECO,GLOD,")
