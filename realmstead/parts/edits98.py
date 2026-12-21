# edits98: carved land made without a long step (the owner, 20 December: "It's literally unplayable because it's so choppy and
# so laggy ... It needs to play smooth as possible"). A square of land whose ground caves or arches cut into is some 30,000
# triangles (seed 2024, version 25: 30,919 at 13,8), and once its cells were laid (a row or a carved cell a step) one step of
# the ground job turned its points into the drawing's array (`new Float32Array(pos)`), made its other arrays and worked out its
# light in one go (three.js's `computeVertexNormals`): 2.6 to 7 ms in a single step that cannot be split, so the ground job,
# given 1.5 to 5 ms of a frame, ran past it (hitches test 2: 6.7 to 9 ms against its 6). Now the points are copied 32,768 a
# step (`f32Gen`), the arrays made in a step of their own, and the light worked out a slice at a time (`vnormGen`: each corner
# its face's cross product, kept in 32 bits, 12,288 corners a step; then each made one long, 49,152 numbers a step), as
# three.js works it out for loose triangles, to the bit.

r("function* smoothNormalsGen(geo,ghost){",
  """// (edits98) an array of numbers copied into 32-bit floats a slice at a time (as new Float32Array(a) copies it)
function* f32Gen(a){ const F=new Float32Array(a.length), n=a.length; for(let i=0;i<n;i+=32768){ const e=Math.min(n,i+32768); for(let q=i;q<e;q++) F[q]=a[q]; if(e<n) yield; } return F; }
// (edits98) a piece's light as three.js's computeVertexNormals works it out for loose triangles (each corner its face's cross
// product, (C-B)x(A-B), kept in 32 bits; then each made one long), a slice at a time
function* vnormGen(geo){
  const P=geo.attributes.position.array, n3=P.length, N=new Float32Array(n3);
  for(let i=0;i<n3;i+=9){ if(i&&i%36864===0) yield;
    const bx=P[i+3], by=P[i+4], bz=P[i+5], cbx=P[i+6]-bx, cby=P[i+7]-by, cbz=P[i+8]-bz, abx=P[i]-bx, aby=P[i+1]-by, abz=P[i+2]-bz;
    const x=cby*abz-cbz*aby, y=cbz*abx-cbx*abz, z=cbx*aby-cby*abx;
    N[i]=N[i+3]=N[i+6]=x; N[i+1]=N[i+4]=N[i+7]=y; N[i+2]=N[i+5]=N[i+8]=z; }
  yield;
  for(let i=0;i<n3;i+=3){ if(i&&i%49152===0) yield; const x=N[i], y=N[i+1], z=N[i+2], k=1/(Math.sqrt(x*x+y*y+z*z)||1); N[i]=x*k; N[i+1]=y*k; N[i+2]=z*k; }
  geo.setAttribute('normal',new THREE.BufferAttribute(N,3));
}
function* smoothNormalsGen(geo,ghost){""")

# terrainGen: the points copied a slice at a time, the arrays made in a step of their own, the light a slice at a time
r("""  const nf=fcell.length;
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));""",
  """  const nf=fcell.length;
  yield; const PA=yield* f32Gen(pos); yield;   // (edits98) the points copied a slice at a time, the arrays made in a step of their own
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(PA,3));""")
r("  geo.computeVertexNormals(); yield; yield* smoothNormalsGen(geo,ghost); geo.computeBoundingSphere();",
  "  yield; yield* vnormGen(geo); yield* smoothNormalsGen(geo,ghost); geo.computeBoundingSphere();   // (edits98) its light a slice at a time")

r("window.realmstead={qualBench,", "window.realmstead={vnormGen,qualBench,")
