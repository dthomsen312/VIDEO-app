# edits145: what things are made of, close to (the owner, 26 December: "I don't see the quality of the game going through the roof
# with every prompt update"; 19 December: "I just want to see the game look more realistic and feel more real"). Looked at from two
# metres, five things broke it most: limewashed walls smudged brown, roof tiles with bright green dashes painted on them, shop
# fronts whose posts ended in the air, fires that were heaps of glowing eggs, and the flat squares a blow threw up.
# ---------- walls, tiles, brick: parts/surface.glsl ----------
cut("void claySurface(inout vec3 col){","`;\nconst HAZE_GLSL=",rd('surface.glsl'))
# ---------- fire: parts/fire.js ----------
cut("// (edits33) fire drawn as fire (see above); `FLAME.U.uT` is the clock","const LAMPPOOL=(()=>{",rd('fire.js'))
r("FLAME.U.uT.value=performance.now()*0.001;","FLAME.U.uT.value=(performance.now()*0.001)%900;")
r("""  flame:(()=>{ const P=[]; for(let j=0;j<=10;j++){""","""  flame:(()=>{ const g=new THREE.PlaneGeometry(1.36,1.42); g.translate(0,0.26,0); return g; })(),   // (edits145) the sheet a fire burns on, from its foot at -0.45 to 0.97
  vent:(()=>{ const P=[]; for(let j=0;j<=10;j++){""")
r("""const f=new THREE.Mesh(G.flame,ventMat);""","""const f=new THREE.Mesh(G.vent,ventMat);""")
# a flame keeps the size it was made at: an oven's, a kiln's and a forge's were all drawn as big as a campfire's
r("""s.flames[0].scale.set(k*(s.type==='vent'?0.5:1),k*(s.type==='vent'?0.7:1.1),k*(s.type==='vent'?0.5:1));""","""{ const f=s.flames[0], b=f.userData.b||(f.userData.b=f.scale.clone()); f.scale.set(b.x*k,b.y*k*1.1,b.z*k); }""")
r("""for(const ch of s.flames[0].children){ const q=ch.userData.tongue; if(q!==undefined){ ch.visible=!gas; ch.rotation.z=Math.sin(t*3.1+q*1.7+s.x)*0.2; ch.rotation.x=Math.cos(t*2.7+q*2.3+s.z)*0.18; ch.scale.y=(q<4?0.85:1.15)*(0.8+0.32*Math.abs(Math.sin(t*(8+q*1.3)+q))); } else if(ch.userData.halo) ch.visible=!gas; }""","""for(const ch of s.flames[0].children) if(ch.userData.halo) ch.visible=!gas;""")
r("""  fires.sort((a,b)=>Math.hypot(a.x-focusX,a.z-focusZ)-Math.hypot(b.x-focusX,b.z-focusZ));
""","""  fires.sort((a,b)=>Math.hypot(a.x-focusX,a.z-focusZ)-Math.hypot(b.x-focusX,b.z-focusZ));
  embersTick(fires);
""")
# ---------- smoke over a wood fire (the chimneys' own, edits24: here thinner, quicker and lower, lit from under after dark) ----------
r("aP=new Float32Array(MAXS*K*2), attS=new THREE.InstancedBufferAttribute(aS,4), attP=new THREE.InstancedBufferAttribute(aP,2);","aP=new Float32Array(MAXS*K*4), attS=new THREE.InstancedBufferAttribute(aS,4), attP=new THREE.InstancedBufferAttribute(aP,4);   // (edits145) aP: the puff's place in its plume, how thick, the plume's size, the fire under it")
r("tP:{value:tex},uHaze:TEXU.uHaze","tP:{value:tex},uNight:PAINTU.night,uHaze:TEXU.uHaze")
r("vertexShader:`attribute vec4 aS; attribute vec2 aP; uniform float uT,uLife; uniform vec3 uW;\nvarying vec2 vUv; varying float vA,vU,vY,vCell; varying vec3 vWp;","vertexShader:`attribute vec4 aS; attribute vec4 aP; uniform float uT,uLife; uniform vec3 uW;\nvarying vec2 vUv; varying float vA,vU,vY,vCell,vG; varying vec3 vWp;")
r("float sd=aS.w, u=fract(uT/uLife+aP.x+sd*7.13);","float K=aP.z, sd=aS.w, u=fract(uT/(uLife*sqrt(K))+aP.x+sd*7.13); vG=aP.w;")
r("float y=19.0*(1.0-0.45*uW.z)","float y=19.0*K*(1.0-0.45*uW.z)")
r("dr=(1.2*u+8.0*u*u)*(0.6+1.6*uW.z)","dr=(1.2*u+8.0*u*u)*K*(0.6+1.6*uW.z)")
r("vec3(uW.x*dr+sin(uT*0.31+ph)*1.4*u,y,uW.y*dr+cos(uT*0.27+ph*1.3)*1.4*u);","vec3(uW.x*dr+sin(uT*0.31+ph)*1.4*K*u,y,uW.y*dr+cos(uT*0.27+ph*1.3)*1.4*K*u);")
r("float sz=(1.0+6.0*pow(u,0.75))*(1.0+0.7*smoothstep(120.0,520.0,dc))","float sz=(1.0+6.0*pow(u,0.75))*K*(1.0+0.7*smoothstep(120.0,520.0,dc))")
r("fragmentShader:`uniform sampler2D tP; uniform vec3 uLit,uSunD,uSunC,fogColor; uniform vec4 uHaze;\nvarying vec2 vUv; varying float vA,vU,vY,vCell; varying vec3 vWp;","fragmentShader:`uniform sampler2D tP; uniform float uNight; uniform vec3 uLit,uSunD,uSunC,fogColor; uniform vec4 uHaze;\nvarying vec2 vUv; varying float vA,vU,vY,vCell,vG; varying vec3 vWp;")
r("vec3 col=uLit*(0.8+0.25*vY)*(0.86+0.2*vU)+uSunC*pow(sd,6.0)*0.5;","vec3 col=uLit*(0.8+0.25*vY)*(0.86+0.2*vU)+uSunC*pow(sd,6.0)*0.5+vec3(0.36,0.13,0.03)*vG*uNight*exp(-vU*9.0)*(1.25-vY);")
r("""  for(const st of structs){ const p=st.plume; if(!p||!plumeLit(st)) continue;""","""  for(const st of structs){ const p=st.plume||firePlume(st); if(!p||!plumeLit(st)) continue;""")
r("""const plumeLit=s=>s.status===undefined||/^(Baking|Grinding)/.test(s.status);""","""const plumeLit=s=>s.type==='tower'?!!s.fac&&s.fuel>0&&!s.powered:s.status===undefined||/^(Baking|Grinding)/.test(s.status);""")
r("""function smokePick(cx,cz,inH){""","""// (edits145) the smoke of a campfire, or of a realm's own fire, from the top of its flames as it was last built
const _plP=new THREE.Vector3();
function firePlume(s){ if(!(s.type==='campfire'||s.type==='tower'&&!s.powered)||!s.flames||!s.group||!s.group.parent) return null; const o=s.firePl; if(o&&o.of===s.flames) return o;
  s.flames[0].updateWorldMatrix(true,false); s.flames[0].getWorldPosition(_plP); const k=s.type==='tower'?s.flameScale||1:1; return s.firePl={x:_plP.x,y:_plP.y+0.55*k,z:_plP.z,s:((s.id||1)*0.618)%1,h:null,k:Math.min(1.05,0.34+0.11*k),g:1,of:s.flames}; }
function smokePick(cx,cz,inH){""")
r("S.aP[o*2]=k/K; S.aP[o*2+1]=st; } }","S.aP[o*4]=k/K; S.aP[o*4+1]=s.g?st*0.72:st; S.aP[o*4+2]=s.k||1; S.aP[o*4+3]=s.g||0; } }")
# ---------- chips, sparks and dust: parts/bits.js ----------
cut("const partGeo=new THREE.BufferGeometry(), PMAX=300;","const WN=1800, wGeo=new THREE.BufferGeometry()",rd('bits.js'))
# ---------- a shop's front stands on its beam and its stones, as any house's (its posts began 0.65 m up, over nothing) ----------
r("""      if(D&&!h.shop){ const a=-w/2-po,""","""      if(D){ const a=-w/2-po,""")
r("""const fs=!two, sF=h.shop?[]:D?[[""","""const fs=!two, sF=D?[[""")
# ---------- grass along a wall: trodden, splashed and in its shade ----------
r("""        item.s*=1.25; lists.grass.push(item);""","""        item.s*=1.25; item.wl=1; lists.grass.push(item);""")
r("""hue:0,v:item.v*(0.97+0.02*k),rg:bio,mo:m}); } }""","""hue:0,v:item.v*(0.97+0.02*k),rg:bio,mo:m,wl:1}); } }""")
r("""biomeFlat(it.rg,it.mo,0.5,tmpC).multiplyScalar(0.95+(it.v-1)*0.5);""","""{ biomeFlat(it.rg,it.mo,0.5,tmpC).multiplyScalar(0.95+(it.v-1)*0.5); if(it.wl) tmpC.lerp(tmpC2.set('#665f40'),0.5).multiplyScalar(0.68); }""")
# ---------- a flag with the sun behind it glows with it; it moves by itself, so the gathered picture must know (edits142) ----------
r("""mat=new THREE.MeshPhongMaterial({color:0xffffff,side:THREE.DoubleSide,shininess:3,specular:0x161616});
  mat.onBeforeCompile=sh=>{ sh.uniforms.uT=U.uT;""","""mat=new THREE.MeshPhongMaterial({color:0xffffff,side:THREE.DoubleSide,shininess:3,specular:0x161616,opacity:0});
  mat.onBeforeCompile=sh=>{ sh.uniforms.uT=U.uT;
    sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*saturate(-dot(geometry.normal,directionalLights[0].direction))*0.55;
#endif`);""")
# ---------- a farmer's straw hat: a drooping brim, a rounded crown with a band ----------
r("""    else if(o.hat==='straw'){ B.add('head',uCyl(14),HS(0,0,0,MX(0,0.2,0,0.53,0.04,0.53)),'#d9b85a'); B.add('head',uCyl(10),HS(0,0,0,MX(0,0.32,0,0.22,0.24,0.22)),'#c9a84a'); }""","""    else if(o.hat==='straw'){ B.add('head',uCone(16),HS(0,0,0,MX(0,0.185,0,0.50,0.11,0.50)),'#b79a5c'); B.add('head',uCyl(12),HS(0,0,0,MX(0,0.29,0,0.235,0.17,0.235)),'#bfa266'); B.add('head',uSph(12,8),HS(0,0,0,MX(0,0.37,0,0.233,0.075,0.233)),'#bfa266'); B.add('head',uCyl(12),HS(0,0,0,MX(0,0.245,0,0.245,0.05,0.245)),'#5e4630'); }""")
# ---------- a shop's doorway has its posts and lintel too (it was a bare hole in the wall; the little roof stays with the homes: the awning is there) ----------
r("""    if(D&&!h.shop){ const z=d/2+0.06; for(const s of [-1,1]){ put(B,box,D.dx+s*(D.dw/2+0.1),D.dh/2,z,0,0.2,D.dh+0.1,t+0.2,bc,0); put(B,box,D.dx+s*(D.dw/2+0.34),""","""    if(D){ const z=d/2+0.06; for(const s of [-1,1]){ put(B,box,D.dx+s*(D.dw/2+0.1),D.dh/2,z,0,0.2,D.dh+0.1,t+0.2,bc,0); if(!h.shop) put(B,box,D.dx+s*(D.dw/2+0.34),""")
r("""put(B,box,D.dx,D.dh+0.16,z,0,D.dw+0.5,0.22,t+0.24,bc,HR); PSURF=isThatchC(rc0)?5:undefined; put(B,CGEO.prismO,D.dx,""","""put(B,box,D.dx,D.dh+0.16,z,0,D.dw+0.5,0.22,t+0.24,bc,HR); PSURF=isThatchC(rc0)?5:undefined; if(!h.shop) put(B,CGEO.prismO,D.dx,""")
# ---------- a player with no realm yet who built a campfire stopped the page's work half way: there was no realm to take a colour from ----------
r("""  const col=facById[player.fac].color;
  if(WORK_IDS.has(id)""","""  const col=(facById[player.fac]||{color:'#ffc95e'}).color;
  if(WORK_IDS.has(id)""")
# ---------- the trees of a town's streets, gardens and orchards were three cones on a post, or ten balls: they are the forest's own now, a kind that grows in that land, laid out with it (its leaves, its wind, its seasons, its levels of detail) ----------
r("""function forestSync(){
""","""const TOWNT=new WeakMap();
function townTrees(c){
  const a=c.decor||[], b=c.outsk||[], n=a.length+b.length*10000; let T=TOWNT.get(c); if(T&&T.a===c.decor&&T.b===c.outsk&&T.m===n&&T.key===SB.key) return T;
  const L=[], h=groundAt(c.x,c.z), rg=GEN>=5?biomeAt(c.x,c.z,h,moistAt(c.x,c.z),0):0, kd=rg===B_DESERT?PALM:rg===B_TAIGA||rg===B_TUNDRA||rg===B_ICE||h>=38?PINE:TREE;
  // (each as broad as there is room for, its crown clear of the walls: w is half its breadth)
  const add=(x,z,w,ys,fr)=>{ const i=Math.round(x*5), j=Math.round(z*5), q=hash2(i,j,77), t=fr?TREE:kd, hue=(hash2(i,j,97)*4)|0, vr=(hash2(i,j,79)*2.99)|0, o={t,x,z,y:groundAt(x,z),s:1,ys,rot:hash2(i,j,78)*6.283,hue,v:0.9+q*0.16,var:fr?1:hue===1&&vr===2?0:vr,pink:!fr&&rg===B_BLOSSOM,hj:hash2(i,j,87)-0.5,sj:hash2(i,j,88)-0.5,lj:hash2(i,j,89)-0.5}, g=GEO[meshKey(o)]; if(!g.boundingBox) g.computeBoundingBox();
    const b=g.boundingBox; o.s=w*(0.94+q*0.12)*(t===PALM?1.2:1)/(Math.max(b.max.x,-b.min.x,b.max.z,-b.min.z)*Math.sqrt(ys)); L.push(o); };
  for(const d of a) if(d.k==='tree') add(d.x,d.z,1.5,1.42,false);
  for(const o of b) if(o.t==='tree') add(o.x,o.z,1.15*(o.s||1),1.05,true);
  // the kitchen gardens' beds: rows of greens, of leeks, of corn, and the leaves the pumpkins lie among
  for(const o of b) if(o.t==='bed'){ const k=o.k||0, y=groundAt(o.x,o.z)+0.24, cs=Math.cos(o.ry||0), sn=Math.sin(o.ry||0), q=mulberry((Math.round(o.x*11)^Math.round(o.z*23)^0x51b)>>>0), row=(key,m,z,s,dy,col)=>{ for(let i=0;i<m;i++){ if(q()<0.07) continue; const lx=-2.75+5.5*(i+0.5)/m+(q()-0.5)*0.14, lz=z+(q()-0.5)*0.08, e=s*(0.8+q()*0.4); L.push({key,x:o.x+lx*cs+lz*sn,y:y+dy,z:o.z-lx*sn+lz*cs,rot:q()*6.283,s:e,col,v:0.86+q()*0.24}); } };
    if(k===3) for(const z of [-0.42,0,0.42]) row('wheat',11,z,0.72,0,'#d3b25e');
    else if(k===2) for(const z of [-0.4,0,0.4]) row('fiber',10,z,0.52,-0.02,'#8aa35a');
    else if(k===1) for(const z of [-0.36,0.36]) row('fern',6,z,0.62,-0.06,'#7f9a52');
    else for(const z of [-0.34,0.34]) row('shrub',9,z,0.30,0.02,(Math.round(o.x)&1)?'#7f9c58':'#93a866'); }
  const M=new Float32Array(L.length*16), C=new Float32Array(L.length*3), K=[]; L.forEach((o,i)=>{ if(o.key){ dummy.position.set(o.x,o.y,o.z); dummy.rotation.set(0,o.rot,0); dummy.scale.setScalar(o.s); dummy.updateMatrix(); M.set(dummy.matrix.elements,i*16); tmpC.set(o.col).multiplyScalar(o.v); C[i*3]=tmpC.r; C[i*3+1]=tmpC.g; C[i*3+2]=tmpC.b; K.push([o.key,null]); return; } M.set(objMatrix(o,'main').elements,i*16); if(o.t===TREE||o.t===PINE) canopyColor(o,tmpC); else tmpC.copy(CROWN_C[o.t]); C[i*3]=tmpC.r; C[i*3+1]=tmpC.g; C[i*3+2]=tmpC.b; K.push([meshKey(o),trunkKey(o)]); });
  T={a:c.decor,b:c.outsk,m:n,key:SB.key,n:L.length,M,C,K,lv:new Int8Array(L.length),nl:K.map(k=>(FLORA[k[0]]||GLOD[k[0]]||[0]).length)}; TOWNT.set(c,T); FOREST.dirty=true; return T; }
function forestSync(){
""")
r("""  // count first, then fill
  for(const c of chunks.values()){ if(!c.fl) continue; if(c.fl===2)""","""  // count first, then fill
  const TT=F.tt||(F.tt=[]); TT.length=0; for(const c of CITIES) if(Math.hypot(c.x-cp.x,c.z-cp.z)<c.R+700){ const T=townTrees(c); if(T.n) TT.push(T); }
  for(const T of TT) for(let i=0;i<T.n;i++){ const M=T.M, o=i*16, dx=M[o+12]-cp.x, dy=M[o+13]-cp.y, dz=M[o+14]-cp.z, s=Math.max(0.6,M[o+5]), e=dx*dx+dz*dz+dy*dy, d=e/(s*s), [a,b]=T.K[i], l=b?(d<D0?0:d<D1?1:d<D2?2:3):e>12100||M[o+5]===0?-1:Math.min(T.nl[i]-1,e<100?0:e<900?1:2); T.lv[i]=l; if(l<0) continue; if(a&&!(bare&&BARE.has(a))){ const ka=flk(a)[l]; cnt[ka]=(cnt[ka]||0)+1; } if(b){ const kb=flk(b)[l]; cnt[kb]=(cnt[kb]||0)+1; } }
  for(const c of chunks.values()){ if(!c.fl) continue; if(c.fl===2)""")
r("""  for(const kk in cnt){ const m=F.m[kk]; if(m&&cnt[kk]){ m.instanceMatrix.needsUpdate=true;""","""  for(const T of TT) for(let i=0;i<T.n;i++){ const [a,b]=T.K[i], l=T.lv[i]; if(l<0) continue; if(a&&!(bare&&BARE.has(a))) put(flk(a)[l],T.M,i*16,T.C,i*3); if(b) put(flk(b)[l],T.M,i*16,GREY3,0); }
  for(const kk in cnt){ const m=F.m[kk]; if(m&&cnt[kk]){ m.instanceMatrix.needsUpdate=true;""")
r("""    else { const s=0.85+h*0.4, leaf=['#5a8a3a','#4f7f34','#6a9a48','#7a9a3a'][Math.floor(h*4)];
      put(B,CGEO.cyl,0,1.1*s,0,0,0.16*s,2.2*s,0.16*s,'#6b4f37'); put(B,CGEO.box,0,0.05,0,0,1.1,0.1,1.1,'#7a6a52');
      put(B,CGEO.cone,0,2.6*s,0,0,1.25*s,1.6*s,1.25*s,leaf); put(B,CGEO.cone,0,3.4*s,0,0.4,1.0*s,1.5*s,1.0*s,leaf); put(B,CGEO.cone,0,4.1*s,0,0.8,0.65*s,1.2*s,0.65*s,leaf); }""","""    else { put(B,CGEO.cyl,0,0.0,0,0,0.60,0.12,0.60,'#4f3f2d'); for(let i=0;i<9;i++) put(B,CGEO.box,Math.sin(i*0.698)*0.63,0.04,Math.cos(i*0.698)*0.63,i*0.698,0.33+0.05*((i*7)%3),0.17+0.03*(i%2),0.16,i%2?'#8b867c':'#98928a'); }""")
cut("""      const tall=k%3===1?1.18:1, wide=k%3===1?0.86:k%3===2?1.1:1, cy=2.35*s*tall, tt=1.9*s*tall;""","""    case 'fence': { const L=o.L;""","""      const e=0.483*s*(0.94+hash2(Math.round(o.x*5),Math.round(o.z*5),77)*0.12);
      for(let i=0;i<11;i++){ const a=i*2.4+q()*0.6, y=(2.9+q()*2.2)*e, w=(1.75+q()*0.35)*e*Math.sqrt(Math.max(0.2,1-((y/e-4.0)/2.7)**2)); put(B,ball,Math.sin(a)*w,y,Math.cos(a)*w,0,0.045,0.05,0.045,fr); }
      break; }
""")
r("""    case 'tree': { const s=o.s||1, lc=OS.leaf[k%3], fr=['#b8392b','#e0b13a','#7a3a6a'][o.f||0], q=mulberry((Math.round(o.x*13)^Math.round(o.z*7)^(k*977))>>>0), bk='#5e4632';""","""    case 'tree': { const s=o.s||1, fr=['#b8392b','#e0b13a','#7a3a6a'][o.f||0], q=mulberry((Math.round(o.x*13)^Math.round(o.z*7)^(k*977))>>>0);   // (edits145) the tree itself is the forest's (townTrees): here only its fruit""")
cut("""    case 'bed': { put(B,box,0,0.12,0,0,6.12,0.24,1.52,'#6b4f37'); put(B,box,0,0.15,0,0,5.9,0.26,1.32,OS.soil);""","""    case 'shed': put(B,box,0,0.1,0,0,3.2,0.2,2.6,""","""    // (edits145) earth heaped in rows between boards; what grows in it is the forest's (townTrees)
    case 'bed': { for(const z of [-0.73,0.73]) put(B,box,0,0.12,z,0,6.12,0.24,0.07,'#6b4f37'); for(const x of [-3.03,3.03]) put(B,box,x,0.12,0,0,0.07,0.24,1.40,'#6b4f37');
      PSURF=0; const e=mulberry((Math.round(o.x*7)^Math.round(o.z*5))>>>0); put(B,box,0,0.09,0,0,6.0,0.18,1.42,'#3b2c20'); for(const z of k>1?[-0.42,0,0.42]:[-0.35,0.35]) for(let i=0;i<9;i++) put(B,ball,-2.72+i*0.68+(e()-0.5)*0.1,0.16,z+(e()-0.5)*0.05,e()*6,0.47,0.09+e()*0.03,k>1?0.19:0.27,shade('#4a3828',0.86+e()*0.3));
      if(k===1) for(let q=0;q<6;q++){ const x=-2.5+q+(e()-0.5)*0.3, z=(q%2)*0.4-0.2, s=0.15+e()*0.07; put(B,GOURD,x,0.2+s*0.62,z,e()*6,s,s,s,shade('#c06a22',0.85+e()*0.3)); put(B,CGEO.cyl8,x,0.2+s*1.36,z,0,0.014,0.07,0.014,'#66683a',0.3); }
      PSURF=undefined; break; }
""")
r("let PSURF;","const GOURD=(()=>{ const g=new THREE.SphereGeometry(1,20,8), P=g.attributes.position; for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), h=Math.hypot(x,z), a=Math.atan2(z,x), k=1-0.13*Math.pow(Math.abs(Math.sin(a*5)),6)*Math.min(1,h*1.4); P.setXYZ(i,x*k,y*0.74-0.16*Math.exp(-h*h*14)*Math.sign(y),z*k); } g.computeVertexNormals(); return g; })();   // (edits145) a pumpkin, ribbed and dented at the stalk\nlet PSURF;")
# ---------- the greens of leaves: the strongest are drawn toward olive in the last step, as film does; nothing else changes ----------
r(" c*=expo; float l=dot(c,vec3(0.28,0.62,0.10)); c=max(mix(vec3(l),c,sat),0.0);"," c*=expo; float l=dot(c,vec3(0.28,0.62,0.10)); c=max(mix(vec3(l),c,sat),0.0); { float gd=(c.g-max(c.r,c.b))/max(c.g,0.003); c=mix(c,vec3(1.20,0.97,0.46)*l,smoothstep(0.10,0.70,gd)*0.52)*(1.0-0.34*smoothstep(0.25,1.0,l)*smoothstep(0.05,0.35,gd)); }")
# ---------- water in a well or a trough lies dark in its own shade (under the noon sun it was a sheet of bright blue paint) ----------
r("""put(B,CGEO.cyl,0,0.97,0,0,0.8,0.07,0.8,'#2f5c6a');""","""put(B,CGEO.cyl,0,0.97,0,0,0.8,0.07,0.8,'#11262a');""")
r("""put(B,box,0,0.55,0,0,1.8,0.04,0.42,'#4a7a8a'); break;""","""put(B,box,0,0.55,0,0,1.8,0.04,0.42,'#17302f'); break;""")
