# edits79: each of the artist's people drawn in one draw (the owner, 20 December: "It's literally unplayable because it's
# so choppy and so laggy ... It needs to play smooth as possible").
#
# A body is four to six parts (coat, skin, eyes, face, hair, a soldier's tabard), each with its own picture and colour, so
# each part was a draw of its own: in the nearest town of seed 4242 the twelve nearest people were 48 of the picture's 263
# draws, each draw costing the same setting up of the graphics card whatever it covers. Now every picture the people wear is
# one layer of one picture (`PPLA`: a texture array, made behind the loading card, `pplArrBuild`), each corner of a body
# knows its part (`ppart`), and while the scene is drawn for the camera each person shown is drawn with one material of its
# own (`pplArrMat`: each part's picture and colour looked up by its part) over a geometry of the runs of its shown parts
# (`pplRunGeo`): one draw, two for a soldier whose hair is hidden under the helm. The swap is made for the picture alone
# (`pplPicSwap` round `renderer.render`, undone as the shadow picture begins and after: `pplPicUnswap`), so the game's own
# materials, the fading before the lens, the levels of detail and the shadow picture go on as before. On a graphics card
# without texture arrays (WebGL 1), or if the pictures are not all in when the loading card goes, they are drawn as before.

# (after the shadow picture's wrapper, before the models are made)
r("function makeModelRig(key,o){ o=o||{}; if(!pplInit()) return null;",
  """// (edits79) each person drawn in one draw a run of their shown parts: every picture the people wear one layer of a texture
// array, each corner of a body its part, and each person shown drawn for the camera's picture with one material of its own
const PPLA={on:true,ok:false,tex:null,layer:new Map(),U:{value:null},swp:[],n:0};
function pplArrBuild(){
  if(PPLA.ok||!renderer.capabilities.isWebGL2||!pplInit()) return PPLA.ok;
  const T=[...PPL_TEX.values()]; if(!T.length||T.some(t=>!(t.image&&t.image.complete&&t.image.naturalWidth>0))) return false;
  // (a corner two parts share would have one part's picture: such a body is drawn as before)
  for(const k in PEOPLE.bodies){ const B=PEOPLE.bodies[k], G=B.geo, I=G.index.array, P=new Uint8Array(G.attributes.position.count).fill(255); let bad=G.groups.length>8;
    G.groups.forEach((g,i)=>{ for(let q=g.start;q<g.start+g.count;q++){ const v=I[q]; if(P[v]!==255&&P[v]!==i) bad=true; P[v]=i; } });
    if(bad){ B.noArr=true; continue; }
    const A=new THREE.BufferAttribute(P,1); for(const g of (B.lod||[G])) g.setAttribute('ppart',A); }
  // every picture at 512 square (the smaller ones drawn up), one layer each
  const S=512, N=T.length, data=new Uint8Array(S*S*4*N), cv=document.createElement('canvas'); cv.width=cv.height=S;
  const cx=cv.getContext('2d',{willReadFrequently:true}); cx.imageSmoothingQuality='high';
  T.forEach((t,i)=>{ cx.clearRect(0,0,S,S); cx.drawImage(t.image,0,0,S,S); data.set(cx.getImageData(0,0,S,S).data,i*S*S*4); PPLA.layer.set(t,i); });
  const A=new THREE.DataTexture2DArray(data,S,S,N); A.format=THREE.RGBAFormat; A.type=THREE.UnsignedByteType; A.minFilter=THREE.LinearMipmapLinearFilter; A.magFilter=THREE.LinearFilter;
  A.generateMipmaps=true; A.wrapS=A.wrapT=THREE.ClampToEdgeWrapping; A.anisotropy=T[0].anisotropy; A.flipY=false; A.needsUpdate=true;
  PPLA.tex=A; PPLA.U.value=A; PPLA.ok=true; return true; }
// a person's one material: the clay look as each part's, its picture and colour looked up by the part
function pplArrMat(F){ if(F.arrM) return F.arrM;
  const m=toonMat({skinning:true}), tint=[], layer=new Float32Array(8); for(let i=0;i<8;i++) tint.push(new THREE.Color(1,1,1));
  m.defines={USE_UV:''}; m.customProgramCacheKey=()=>'pplArr'; m.userData.tint=tint; m.userData.layer=layer;
  m.onBeforeCompile=sh=>{ clayShader(sh); sh.uniforms.uArr=PPLA.U; sh.uniforms.uTint={value:tint}; sh.uniforms.uLayer={value:layer};
    sh.vertexShader='attribute float ppart;\\nflat varying float vPart;\\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\\nvPart=ppart;');
    sh.fragmentShader='precision highp sampler2DArray;\\nuniform sampler2DArray uArr;\\nuniform vec3 uTint[8];\\nuniform float uLayer[8];\\nflat varying float vPart;\\n'+
      sh.fragmentShader.replace('#include <map_fragment>','{ int p=int(vPart+0.5); float L=uLayer[p]; vec4 tc=texture(uArr,vec3(vUv,max(L,0.0))); if(L<0.0) tc=vec4(1.0); diffuseColor*=vec4(uTint[p],1.0)*tc; }'); };
  F.arrM=m; F.arrA=[m]; return m; }
// the body's buffers drawn as the runs of its shown parts, one material for all (per geometry and way of showing its parts)
function pplRunGeo(G,mats){ let key=0; for(let i=0;i<G.groups.length;i++){ const x=mats[G.groups[i].materialIndex]; if(x&&x.visible) key|=1<<i; }
  const S=G.userData.pic||(G.userData.pic={}); let g=S[key]; if(g) return g;
  g=new THREE.BufferGeometry(); for(const k in G.attributes) g.setAttribute(k,G.attributes[k]); g.setIndex(G.index); g.boundingSphere=G.boundingSphere; g.boundingBox=G.boundingBox;
  let run=null; G.groups.forEach((gr,i)=>{ if(!(key&(1<<i))){ run=null; return; } if(run&&run.start+run.count===gr.start) run.count+=gr.count; else g.groups.push(run={start:gr.start,count:gr.count,materialIndex:0}); });
  return S[key]=g; }
// for the camera's picture: each person shown (all, to make the shader behind the loading card) takes its one material, its
// parts' pictures, colours, fading and depth as its own materials have them
function pplPicSwap(all){ const W=PPLA.swp;
  for(const F of SHP.rigs){ const M=F.mesh, mats=F.mat; if(!F.model||!Array.isArray(mats)||M.material!==mats||F.model.B.noArr) continue;
    if(!all&&(!F.g.parent||!F.g.visible||!M.visible)) continue;
    const G=M.geometry; if(!G.attributes.ppart) continue;
    const m=pplArrMat(F), T=m.userData.tint, L=m.userData.layer; let ok=true, first=null;
    for(let i=0;i<mats.length;i++){ const x=mats[i]; T[i].copy(x.color); const t=x.map; if(t){ const l=PPLA.layer.get(t); if(l===undefined){ ok=false; break; } L[i]=l; } else L[i]=-1; if(!first&&x.visible) first=x; }
    if(!ok||!first) continue;
    m.transparent=first.transparent; m.opacity=first.opacity; m.depthWrite=first.depthWrite;
    W.push(M,G,mats); M.material=F.arrA; M.geometry=pplRunGeo(G,mats); PPLA.n++; } }
function pplPicUnswap(){ const W=PPLA.swp; for(let i=0;i<W.length;i+=3){ const M=W[i]; M.geometry=W[i+1]; M.material=W[i+2]; } W.length=0; }
// (three.js lists what the picture draws before it draws the shadow picture: the list keeps the swapped materials, and the
// shadow picture, as everything after, sees the game's own)
{ const RR=renderer.render; renderer.render=function(scn,cam){ if(PPLA.on&&PPLA.ok&&scn===scene&&cam===camera) pplPicSwap(false); try{ return RR.call(this,scn,cam); } finally{ pplPicUnswap(); } }; }
{ const SM=renderer.shadowMap, R2=SM.render; SM.render=function(l,s,c){ pplPicUnswap(); return R2.call(this,l,s,c); }; }
function makeModelRig(key,o){ o=o||{}; if(!pplInit()) return null;""")
# a model given up by the pool gives up its one material too
r("for(const x of F.mat) x.dispose(); if(F.mesh.skeleton) F.mesh.skeleton.dispose(); }",
  "for(const x of F.mat) x.dispose(); if(F.arrM) F.arrM.dispose(); if(F.mesh.skeleton) F.mesh.skeleton.dispose(); }")
# behind the loading card: the pictures made one, and the one material's shader made
r("    renderer.setRenderTarget(rt); if(pplInit()) for(const t of PPL_TEX.values()) if(t.version>0) renderer.initTexture(t);",
  "    renderer.setRenderTarget(rt); if(pplInit()) for(const t of PPL_TEX.values()) if(t.version>0) renderer.initTexture(t);\n"
  "    if(pplArrBuild()){ renderer.initTexture(PPLA.tex); pplPicSwap(true); try{ renderer.compile(scene,camera); } finally{ pplPicUnswap(); } }")
r("PPL_POOL,SHP,PLOD,", "PPL_POOL,SHP,PLOD,PPLA,")
