# edits204: dressed for what they do: real clothes over the artist's townspeople (parts/wear.js; art/clothes.json, clothes.webp, clothesm.png, made by art-tools/clothes/).
r("// (edits79) each person drawn in one draw a run of their shown parts:",rd('wear.js')+"// (edits79) each person drawn in one draw a run of their shown parts:")
r("furnLoad(pic,small), roxLoad(pic,small), crowdLoad(pic)\n","furnLoad(pic,small), roxLoad(pic,small), crowdLoad(pic), wearLoad(pic)\n")
r("const ART={n:0,need:15,","const ART={n:0,need:17,")
# ---- one array for every picture people show: the artist's, the clothes', the crowd's small ones ----
cut("function pplArrBuild(){\n","// a person's one material: the clay look as each part's",r"""function pplArrBuild(){
  if(PPLA.ok||!renderer.capabilities.isWebGL2||!pplInit()||wearWait()) return PPLA.ok;
  const T=[...new Set(Object.values(PEOPLE.bodies).flatMap(B=>B.texs.filter(Boolean)))]; if(!T.length||T.some(t=>!(t.image&&t.image.complete&&t.image.naturalWidth>0))) return false;
  try{ wearInit(); }catch(e){ WEAR.ok=false; WEAR.fail=true; for(const k in PEOPLE.bodies) PEOPLE.bodies[k].w=null; console.error(e); }
  // (a corner two parts share would have one part's picture: such a body is drawn as before)
  for(const k in PEOPLE.bodies){ const B=PEOPLE.bodies[k], G=B.geo, I=G.index.array, P=new Uint8Array(G.attributes.position.count).fill(255); let bad=G.groups.length>8; if(B.w) continue;
    G.groups.forEach((g,i)=>{ for(let q=g.start;q<g.start+g.count;q++){ const v=I[q]; if(P[v]!==255&&P[v]!==i) bad=true; P[v]=i; } });
    if(bad){ B.noArr=true; continue; }
    const A=new THREE.BufferAttribute(P,1); for(const g of (B.lod||[G])) g.setAttribute('ppart',A); }
  // every picture at 512 square (the smaller ones drawn up), one layer each
  const S=512, W=WEAR.ok?WEAR.j.n:0, F=CROWD.img?2:0, N=T.length+W+F, data=new Uint8Array(S*S*4*N), cv=document.createElement('canvas'); cv.width=cv.height=S;
  const cx=cv.getContext('2d',{willReadFrequently:true}), get=(...a)=>{ cx.clearRect(0,0,S,S); cx.drawImage(...a); return cx.getImageData(0,0,S,S).data; }; cx.imageSmoothingQuality='high';
  T.forEach((t,i)=>{ data.set(get(t.image,0,0,S,S),i*S*S*4); PPLA.layer.set(t,i); });
  WEAR.at=T.length; for(let i=0;i<W;i++) wearTile(get,i,data,(T.length+i)*S*S*4);
  WEAR.far=T.length+W; for(let i=0;i<F;i++) data.set(get(CROWD.img,S*i,0,S,S,0,0,S,S),(WEAR.far+i)*S*S*4);
  const A=new THREE.DataTexture2DArray(data,S,S,N); A.format=THREE.RGBAFormat; A.type=THREE.UnsignedByteType; A.minFilter=THREE.LinearMipmapLinearFilter; A.magFilter=THREE.LinearFilter;
  A.generateMipmaps=true; A.wrapS=A.wrapT=THREE.ClampToEdgeWrapping; A.anisotropy=T[0].anisotropy; A.flipY=false; A.needsUpdate=true; A.onUpdate=()=>{ A.image.data=null; };
  WEAR.img=WEAR.mark=null; PPLA.tex=A; PPLA.U.value=A; PPLA.ok=true; return true; }
""")
# the nearest: one material a person, up to 24 parts, each a painted picture times its colour or a picture of cloth dyed (WEAR_GLSL)
r("tint=[], layer=new Float32Array(8); for(let i=0;i<8;i++) tint.push(new THREE.Color(1,1,1));","tint=[], layer=new Float32Array(24), trim=new THREE.Color(1,1,1), hide=new THREE.Color(1,1,1); for(let i=0;i<24;i++) tint.push(new THREE.Color(1,1,1));")
r("m.userData.tint=tint; m.userData.layer=layer;","m.userData.tint=tint; m.userData.layer=layer; m.userData.trim=trim; m.userData.hide=hide; const pull=m.userData.pull=new Float32Array(24);")
r("sh.uniforms.uTint={value:tint}; sh.uniforms.uLayer={value:layer};","sh.uniforms.uTint={value:tint}; sh.uniforms.uLayer={value:layer}; sh.uniforms.uTrim={value:trim}; sh.uniforms.uHide={value:hide}; sh.uniforms.uPull={value:pull};")
r("sh.vertexShader='attribute float ppart;\\nflat varying float vPart;\\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\\nvPart=ppart;');","sh.vertexShader='attribute float ppart;\\nuniform float uPull[24];\\nflat varying float vPart;\\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\\nvPart=ppart;').replace('#include <project_vertex>',wearPull('uPull[int(ppart+0.5)]'));")
r("uniform vec3 uTint[8];\\nuniform float uLayer[8];\\nflat varying float vPart;\\n'+","uniform vec3 uTint[24];\\nuniform float uLayer[24];\\nuniform vec3 uTrim,uHide;\\nflat varying float vPart;\\n'+WEAR_GLSL+")
r("'{ int p=int(vPart+0.5); float L=uLayer[p]; vec4 tc=texture(uArr,vec3(vUv,max(L,0.0)),log2(uFine)); if(L<0.0) tc=vec4(1.0); diffuseColor*=vec4(uTint[p],1.0)*tc; }'","'{ int p=int(vPart+0.5); diffuseColor.rgb*=wearCol(vUv,uLayer[p],uTint[p],uTrim,uHide,log2(uFine)); }'")
r("    const G=M.geometry; if(!G.attributes.ppart) continue;\n    const m=pplArrMat(F),","    const G=M.geometry; if(!G.attributes.ppart) continue;\n    if(F.show!==undefined){ const x=mats[0], m=F.arrM; m.transparent=x.transparent; m.opacity=x.transparent?x.opacity:F.mov?0:1; m.depthWrite=x.depthWrite; W.push(M,G,mats); M.material=F.arrA; PPLA.n++; continue; }   // (edits204) dressed: one run of all they show, coloured as they were dressed (wearOn)\n    const m=pplArrMat(F),")
r("if(PPLA.on&&PPLA.ok&&scn===scene&&cam===camera) pplPicSwap(false);","if(PPLA.ok&&scn===scene&&cam===camera) pplPicSwap(false);")
r("  for(const F of SHP.rigs){ const M=F.mesh, mats=F.mat; if(!F.model||!Array.isArray(mats)||M.material!==mats||F.model.B.noArr) continue;","  for(const F of SHP.rigs){ const M=F.mesh, mats=F.mat; if(!F.model||!Array.isArray(mats)||M.material!==mats||F.model.B.noArr||!PPLA.on&&F.show===undefined) continue;")
r("    F.lodL=L; if(M.geometry!==B.lod[L]) M.geometry=B.lod[L]; } }","    F.lodL=L; const G=F.show===undefined?B.lod[L]:wearGeo(B,F.show,L); if(M.geometry!==G) M.geometry=G; } }")
r("if(B.lodE[l]*s<=PLOD.shK*tx) return B.lod[l];\n  return M.geometry; }","if(B.lodE[l]*s<=PLOD.shK*tx) return F.show===undefined?B.lod[l]:wearGeo(B,F.show,l);\n  return M.geometry; }")
r("SHP.swp.push(M,M.geometry); M.geometry=shpGeo(M,G);","SHP.swp.push(M,M.geometry); M.geometry=G.userData.one?G:shpGeo(M,G);")
# ---- a person's look ----
r("alt:key!=='soldier_m'&&r()<1/3,","alt:key!=='soldier_m'&&r()<1/3&&false,")   # (the outfit's second colourway: dyes have taken its place; the dice fall as before)
r("  L.coat=pplCoat(L,fid,r);\n","  L.coat=pplCoat(L,fid,r); wearPick(L,fid);\n")
r("  F.mesh.scale.setScalar(L.sc); F.sc0=L.sc; }\nfunction pplLend","  F.mesh.scale.setScalar(L.sc); F.sc0=L.sc; wearOn(F,m,L); }\nfunction pplLend")
r("function pplFollow(m,dt){ const F=m.ppl, R=m.rig;","function pplFollow(m,dt){ const F=m.ppl, R=m.rig; if(F.show!==undefined){ const v=R.pl.vj; F.show=wearNow(m,R.pl); if(R.pl.vj!==v) wearOn(F,m,R.pl); }")
r("const o=(L.coat=pplCoat(L,fid),pplClay({},L));","const o=(L.coat=pplCoat(L,fid),wearPick(L,fid),pplClay({},L));")
# the flat aprons and the priest's cloth hood of before are gone with them
r("citG={apron:armApron(),hood:armHood()}; citG.apron.userData.low=()=>citG.apronLow||(citG.apronLow=armApron(true)); ","citG={hood:armHood()}; ")
r("const G=citizenGeo(); G.apron.userData.low(); G.hood.userData.low();","const G=citizenGeo(); G.hood.userData.low();")
r("  if(job==='baker'){ put('spine',cg.apron,'#a79e8b',MX(0,0,0,1)); hold('handL','basket'); }\n  if(job==='keeper') put('spine',cg.apron,'#8f8571',MX(0,0,0,1));\n  if(job[1]==='_'&&KEEPS[job.slice(2)][1]) put('spine',cg.apron,KEEPS[job.slice(2)][1],MX(0,0,0,1));\n  if(job==='smith'){ put('spine',cg.apron,'#5b3f2b',MX(0,0,0,1)); hold('handR','hammer'); }\n","  if(job==='baker') hold('handL','basket');\n  if(job==='smith') hold('handR','hammer');\n")
r("  if(job==='priest') o.hood=true, parts.push({bone:'head',g:cg.hood,c:shade(S.b,1.15),m:new THREE.Matrix4().makeRotationFromQuaternion(SKULL_Q)});\n","")
# ---- the crowd ----
cut("uniform vec4 uPart[8];\n","vec3 cwTurn(vec4 q,vec3 v)",r"""uniform vec4 uPart[24];
uniform vec3 uBase[24];
varying vec2 vCwUv;
flat varying vec4 vCwA;
flat varying vec4 vCwB;
flat varying vec4 vCwC;
vec3 cwNum(float v,float s){ int i=int(v); return vec3(float(i>>16),float((i>>8)&255),float(i&255))*(s/255.0); }
""")
r("void cwPose(inout vec3 p,inout vec3 n){ vec4 q=vec4(p,1.0);","void cwPose(inout vec3 p,inout vec3 n){ if(((int(iSkin.z)>>int(ppart+0.5))&1)==0){ p=iPos.xyz+vec3(0.0,1.2,0.0); n=vec3(0.0,1.0,0.0); return; }   // (a part they do not show: its corners all in one place)\n  vec4 q=vec4(p,1.0);")
r("  int k=int(ppart+0.5); if(uPart[k].z>2.5&&iHair.w>0.5) P=vec3(0.0,1.6,0.0);   // (the hair tucked away under a helm: its corners all in one place)\n","")
cut("`, CROWD_LOOK=`{ int k=","function crowdMat(S,sh){",r"""`, CROWD_LOOK=`{ int k=int(ppart+0.5), c=int(uPart[k].y+0.5); vCwUv=uv;
  vCwA=vec4(uBase[k]*(c==0?vec3(1.0):c==1?cwNum(iCoat.x,1.25):c==2?cwNum(iSkin.x,2.5):c==3?cwNum(iSkin.y,2.5):c==4?cwNum(iCoat.y,1.25):c==5?cwNum(iCoat.z,1.25):c==6?cwNum(iRow.w,1.25):c==7?cwNum(iHair.x,1.25):cwNum(iHair.y,1.25)),uPart[k].x);
  vCwB=vec4(cwNum(iHair.z,1.25),iCoat.w); vCwC=vec4(cwNum(iHair.w,1.25),iSkin.w); }`;
""")
r("uArr:{value:sh.tex},uPart:{value:sh.part},uBase:{value:sh.base},uAlt:{value:sh.alt}});\n    s.vertexShader=CROWD_VS","uArr:PPLA.U,uPart:{value:sh.part},uBase:{value:sh.base}});\n    s.vertexShader=CROWD_VS")
r("uniform sampler2DArray uArr;\\nvarying vec2 vCwUv;\\nflat varying vec3 vCwTint;\\nflat varying vec3 vCwMark;\\n'+pplPlain(","uniform sampler2DArray uArr;\\nvarying vec2 vCwUv;\\nflat varying vec4 vCwA;\\nflat varying vec4 vCwB;\\nflat varying vec4 vCwC;\\n'+WEAR_GLSL+pplPlain(")
r("'{ vec4 tc=texture(uArr,vec3(vCwUv,max(vCwMark.x,0.0)),log2(uFine)); if(vCwMark.x<0.0) tc=vec4(1.0); diffuseColor.rgb*=vCwTint*tc.rgb; diffuseColor.a=vCwMark.z; }'","'{ diffuseColor.rgb*=wearCol(vCwUv,vCwA.w,vCwA.rgb,vCwB.rgb,vCwC.rgb,log2(uFine)); diffuseColor.a=vCwC.w; }'")
r(".replace('#include <begin_vertex>','vec3 transformed=cwP;\\n'+CROWD_LOOK);",".replace('#include <begin_vertex>','vec3 transformed=cwP;\\n'+CROWD_LOOK).replace('#include <project_vertex>',wearPull('uPart[int(ppart+0.5)].z'));")
r("outgoingLight=mix(outgoingLight,vec3(1.0),vCwMark.y);","outgoingLight=mix(outgoingLight,vec3(1.0),vCwB.w);")
r("Object.assign(s.uniforms,{uRows:{value:S.tex},uPart:{value:sh.part},uBase:{value:sh.base},uAlt:{value:sh.alt}});","Object.assign(s.uniforms,{uRows:{value:S.tex},uPart:{value:sh.part},uBase:{value:sh.base}});")
cut("  { const S=512, d=new Uint8Array(S*S*8), cv=document.createElement('canvas');","  for(const k of new Set(Object.values(CROWD_SK))) C.sk[k]=crowdMoves(k);","")
cut("    const coat=body==='soldier_m'?/Ranger/:/Ranger|Peasant/, kind=k=>","  C.img=C.shapes=null; return C.ok=true; }",r"""    const w=WEAR.ok&&B.w, coat=body==='soldier_m'?/Ranger/:/Ranger|Peasant/, kind=k=>coat.test(k)?1:/Hair/.test(k)?3:/Regular_|Superhero_/.test(k)?2:0, L=t=>{ const l=t?PPLA.layer.get(t):undefined; return l===undefined?-1:l; }, e={body,L:[]};
    // (a part: where its picture is, whose colour it takes, its own colour)
    const base=[], part=lay=>{ const o=[]; for(let i=0;i<24;i++) o.push(new THREE.Vector4(-1,0,0,0)); (w?w.parts:B.groups).forEach((g,i)=>o[i].set(lay(g,i),w?g.c:kind(g.k),w?wearZ(g):0,0)); return o; };
    for(let i=0;i<24;i++) base.push(new THREE.Color(1,1,1)); if(w) w.parts.forEach((p,i)=>base[i].copy(p.base)); else B.groups.forEach((g,i)=>{ if(g.tint&&!kind(g.k)) base[i].set(g.tint); });
    e.L.push(crowdSet(S,body,w?wearAll(B,1,1):B.lod[1],{part:part(w?p=>wearLayer(B,p):(g,i)=>L(B.texs[i])),base},128));
    Q.forEach((q,i)=>{ const at=WEAR.far+q.l; e.L.push(crowdSet(S,body,w?wearFar(B,q,i,i+1):crowdFar(B,q),{part:part(w?p=>p.of?wearLayer(B,p):p.d?50+WEAR.at+w.far[i].l:at:()=>at),base},i?1200:512)); });
    e.sh=crowdSet(S,body,w?wearFar(B,Q[0],0,2):e.L[1].g,{part:part(()=>-1),base},700,true); C.shadow.push(e.sh); C.set[body]=e; }
""")
cut("function crowdPut(e,m,W,L){","// one person, where their own figure was put this frame:",r"""function crowdPut(e,m,W,L){ if(e.n>=e.cap) return false; const a=e.a, i=e.n*CROWD.N, p=m.rig.g.position, f=m.rig.g.rotation.y/2, t=W.tip/2, cy=Math.cos(f), sy=Math.sin(f), cx=Math.cos(t), sx=Math.sin(t), k=wearLook(L).pk;
  a[i]=p.x; a[i+1]=p.y; a[i+2]=p.z; a[i+3]=L.sc; a[i+4]=cy*sx; a[i+5]=sy*cx; a[i+6]=-sy*sx; a[i+7]=cy*cx; a[i+8]=W.a; a[i+9]=W.b; a[i+10]=W.k; a[i+11]=k[5];
  // (each colour one number: wearPack) coat, shirt, legs; skin, hair, the parts they show; cape, apron, second cloth, leather
  a[i+12]=k[2]; a[i+13]=k[3]; a[i+14]=k[4]; a[i+15]=m.hurt>0?1:0; a[i+16]=k[0]; a[i+17]=k[1]; a[i+18]=wearNow(m,L); a[i+19]=m.moving||m.swing>0||W.w>0||W.st>=0?0:1; a[i+20]=k[6]; a[i+21]=k[7]; a[i+22]=k[8]; a[i+23]=k[9];
  e.n++; return true; }
""")
# ---- statues, cut from the same figures: the king, the maiden and the scholar in the same real gowns, cut in stone ----
r("g0=C.set[body].L[1].g, pp=g0.attributes.ppart, hair=o.helm?i=>/Hair/.test((B.groups[pp.getX(i)]||{}).k||''):null,","W=B.w, g0=W&&o.wear?wearAll(B,1,0):C.set[body].L[1].g, pp=g0.attributes.ppart, hair=W?i=>{ const n=pp.getX(i), q=W.parts[n]; return q.of?q.of!==o.wear:!!o.helm&&q.c===3||!!o.wear&&W.hide[o.wear].includes(n); }:o.helm?i=>/Hair/.test((B.groups[pp.getX(i)]||{}).k||''):null,")
r("return {L,J,hand,M,S}; }","return {L,J,hand,M,S,worn:!!(W&&o.wear)}; }\n// the stone between the folds of a real gown (one would look into it there)\nfunction yCore(F){ const a=F.J(58), b=F.J(63), p=F.J(1), fx=(a.x+b.x)/2, fz=(a.z+b.z)/2; return armLoft(yFill(0,1,3,v=>yRing(14,0.1+0.08*v,0.07+0.05*v,p.y*0.82*(1-v)+0.06*v,()=>1,p.x+(fx-p.x)*v,p.z+(fz-p.z)*v)),{cap:0}); }")
r("yMan('peasant_m','Idle_Loop~king',0.3,{crown:1,arm:'kingsword'}); F.L.push([yGown(F)],[yCloak(F)]); return F.L;","yMan('peasant_m','Idle_Loop~king',0.3,{crown:1,arm:'kingsword',wear:'robe'}); F.L.push([F.worn?yCore(F):yGown(F)],[yCloak(F)]); return F.L;")
r("yMan('peasant_f','Walk_Carry_Loop',0.55), a=","yMan('peasant_f','Walk_Carry_Loop',0.55,{wear:'kirtle'}), a=")
r("F.L.push([yGown(F,{w:0.13})],[J,","F.L.push([F.worn?yCore(F):yGown(F,{w:0.13})],[J,")
r("yMan('peasant_m','Idle_Talking_Loop',0.5), a=","yMan('peasant_m','Idle_Talking_Loop',0.5,{wear:'robe'}), a=")
r("F.L.push([yGown(F)],[yCloak(F,0.12)]); return F.L;","F.L.push([F.worn?yCore(F):yGown(F)],[yCloak(F,0.12)]); return F.L;")
r("if(out&&out(a)&&out(b)&&out(c)) continue; I.push(a,b,c); } g.setIndex(I); return g; }","if(out&&out(a)&&out(b)&&out(c)) continue; I.push(a,b,c); }\n  if(out){ const at=new Map(), p=[], q=[]; for(let i=0;i<I.length;i++){ const v=I[i]; let k=at.get(v); if(k===undefined){ at.set(v,k=at.size); for(let c=0;c<3;c++){ p.push(P[v*3+c]); q.push(N[v*3+c]); } } I[i]=k; } g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(p),3)); g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(q),3)); }   // (edits204: only the corners it shows)\n  g.setIndex(I); return g; }")
r("  scene.add(mesh); return {body,S,mesh,g,ib,a,cap,n:0}; }","  scene.add(mesh); return {body,S,mesh,g,ib,a,cap,n:0,look:sh}; }")
# ---- cloth seen from its inner side keeps the way it faces: a fold turned in is lit like the cloth round it, the inside of a skirt or a hood lies dark (it had been lit as if it faced you: dark patches down a gown's front) ----
r("function pplPlain(f){ return f.replace('if(vSurf<0.5){ float pv=','if(false){ float pv='); }","function pplPlain(f){ return f.replace('if(vSurf<0.5){ float pv=','if(false){ float pv=').replace('#include <normal_fragment_begin>','float faceDirection=1.0; vec3 normal=normalize(vNormal), geometryNormal=normal;'); }")
