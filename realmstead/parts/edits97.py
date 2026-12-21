# edits97: people of one body and gear share one shape (the owner, 20 December: "It's literally unplayable because it's so
# choppy and so laggy ... It needs to play smooth as possible"). Each person drawn as the old jointed figure (`makeRig`: every
# townsperson, soldier and villager past the twelve nearest) built its whole shape afresh, every point of every part placed,
# turned and coloured (`SkinB.build`: 0.5 to 1 ms, now and then several, about half a megabyte of arrays a person), and kept it
# on the graphics card for good. A person's shape is set by their parts alone (each one's bone, shape, slot and place: `pplClay`
# sets the build, hair and beard by the body), their colours apart, so the points, normals, bones and triangles are kept by
# those parts (`PGEO`, `pgeoDesc`: the parts' bones, shapes, slots and places, compared to the bit) and taken again by the next
# figure of the same (`SkinB.buildP`); each figure's colours are its own (`rigColor` repaints them), filled as the build fills
# them. A part weighted along its length (a fish's, a dragon's) is built afresh as before. At most `PGEO.cap` shapes are kept,
# the least lately taken let go first (the figures wearing it keep it). `PGEO.off` builds afresh (for the tests).

r("// repaint one part of a body (a tunic, a tabard, a shield...) in a new colour\nfunction rigColor(R,slot,c){",
  """// (edits97) people of one body and gear share one shape: its points, normals, bones and triangles kept by its parts (each
// one's bone, shape, slot and place, to the bit) and taken again by the next figure of the same; its colours its own
const PGEO={map:new Map(),n:0,cap:96,tick:0,off:false,slot:new Map(),cc:new Map(),hits:0,made:0};
function pgeoDesc(B){ const P=B.parts, n=P.length, D=new Float64Array(2+n*19); let k=0; D[k++]=n; D[k++]=B.list.length;
  for(const p of P){ if(p.wz) return null; D[k++]=B.bones[p.bone].userData.i; D[k++]=p.g.id;
    let s=0; if(p.slot){ s=PGEO.slot.get(p.slot); if(s===undefined){ s=PGEO.slot.size+1; PGEO.slot.set(p.slot,s); } } D[k++]=s;
    const e=p.m.elements; for(let j=0;j<16;j++) D[k++]=e[j]; }
  return new Int32Array(D.buffer); }
function pgeoHash(I){ let h=-2128831035; for(let i=0;i<I.length;i++) h=Math.imul(h^I[i],16777619); return h>>>0; }
function pgeoSame(a,b){ if(a.length!==b.length) return false; for(let i=0;i<a.length;i++) if(a[i]!==b[i]) return false; return true; }
function pgeoTrim(){ let bh=0, bi=-1, bt=Infinity;
  for(const [h,L] of PGEO.map) for(let i=0;i<L.length;i++) if(L[i].t<bt){ bt=L[i].t; bh=h; bi=i; }
  const L=PGEO.map.get(bh); L.splice(bi,1); if(!L.length) PGEO.map.delete(bh); PGEO.n--; }
// a part's colour as the build sets it (THREE.Color.set), kept for the plain hex colours people are given
const PGEO_HEX=/^#[0-9a-fA-F]{6}$/;
SkinB.prototype.buildP=function(mat){
  const I=PGEO.off?null:pgeoDesc(this); if(!I) return this.build(mat);
  const h=pgeoHash(I); let L=PGEO.map.get(h), e=null;
  if(L) for(const q of L) if(pgeoSame(q.I,I)){ e=q; break; }
  if(!e){ const R=this.build(mat), G=R.mesh.geometry, A=G.attributes;
    if(!L) PGEO.map.set(h,L=[]); L.push({I,pos:A.position,nor:A.normal,si:A.skinIndex,sw:A.skinWeight,idx:G.index,bs:G.boundingSphere.clone(),slots:R.slots,t:++PGEO.tick}); PGEO.made++;
    if(++PGEO.n>PGEO.cap) pgeoTrim();
    return R; }
  e.t=++PGEO.tick; PGEO.hits++;
  // the colours, part by part, as the build colours them: the part's own, else its shape's, else white
  const nv=e.pos.count, col=new Float32Array(nv*3), C=new THREE.Color(), CC=PGEO.cc; let v=0;
  for(const p of this.parts){
    const g=p.g.index?clayGeoIdx(p.g):clayGeo(p.g), n=g.attributes.position.count, CA=g.attributes.color, o0=v*3, o1=(v+n)*3;
    if(p.c){ const hx=typeof p.c==='string'&&PGEO_HEX.test(p.c); let c=hx?CC.get(p.c):null;
      if(c) C.setRGB(c[0],c[1],c[2]); else { C.set(p.c); if(hx){ if(CC.size>4000) CC.clear(); CC.set(p.c,[C.r,C.g,C.b]); } }
      const cr=C.r, cg=C.g, cb=C.b; for(let o=o0;o<o1;o+=3){ col[o]=cr; col[o+1]=cg; col[o+2]=cb; } }
    else if(CA){ for(let i=0;i<n;i++){ const o=o0+i*3; col[o]=CA.getX(i); col[o+1]=CA.getY(i); col[o+2]=CA.getZ(i); } }
    else col.fill(1,o0,o1);
    v+=n; }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',e.pos); geo.setAttribute('normal',e.nor); geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  geo.setAttribute('skinIndex',e.si); geo.setAttribute('skinWeight',e.sw); geo.setIndex(e.idx);
  geo.boundingSphere=e.bs.clone();
  const mesh=new THREE.SkinnedMesh(geo,mat||rigMat); mesh.castShadow=true; mesh.receiveShadow=true;
  mesh.add(this.list[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(this.list));
  return {mesh,slots:e.slots};
};
// repaint one part of a body (a tunic, a tabard, a shield...) in a new colour
function rigColor(R,slot,c){""")
r("  const {mesh,slots}=B.build(), g=new THREE.Group(); g.add(mesh);",
  "  const {mesh,slots}=B.buildP(), g=new THREE.Group(); g.add(mesh);   // (edits97) the shape kept for its parts, if made")
