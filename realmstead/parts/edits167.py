# (28 Dec) The owner: "I also want it to not be laggy, not buffer. I want it to be a smooth experience", "It needs to play smooth as possible". The reports of
# their play showed the game keeping up on their laptop only by drawing six dots of every ten a side (in towns five), so all that had been made better came to
# them blurred. Measured over six places: what a dot shows was worked out several times over (the sky behind everything, the land under grass, houses and
# trees that then covered it), with five lamps by day, and a grain made of sums where a look into a small picture says the same. This file cuts that work;
# nothing should look different for it but sharper, for the drawing size follows the time a picture takes.

# 1. What is near and hides much is drawn first, and what is mostly hidden last: people and things, a town's houses near to far, grass, trees by how near they
# stand, then the land, the far land, and the sky only where nothing else stands. (three.js drew the sky first and the rest as its materials came.) `zo`: a
# material's or a thing's turn (0 people and things, 1 towns, 2 grass and trees, 5 land, 6 far land, 9 sky). A dot already covered by something nearer costs
# next to nothing.
r("scene.onBeforeRender=function(r,s,c){ if(GEAR.on&&c===camera)","""const ORD={n:0,at:new THREE.Vector3(),v:new THREE.Vector3()};
// a thing's turn and how near its nearest point can be, worked out once a picture (a town's square and a square of land are made round the world's middle, so
// where they stand tells nothing: the ball about their shape does); `znOf`: told by whoever keeps the thing
function ordOf(o,it){ o.zf=ORD.n; o.zr=o.zo||it.material.zo||0; const b=o.isInstancedMesh?null:it.geometry.boundingSphere, e=o.matrixWorld.elements;
  if(o.znOf!==undefined) o.zn=o.znOf; else if(b) o.zn=ORD.v.copy(b.center).applyMatrix4(o.matrixWorld).distanceTo(ORD.at)-b.radius; else o.zn=Math.hypot(e[12]-ORD.at.x,e[13]-ORD.at.y,e[14]-ORD.at.z); }
function ordSort(a,b){ if(a.groupOrder!==b.groupOrder) return a.groupOrder-b.groupOrder; if(a.renderOrder!==b.renderOrder) return a.renderOrder-b.renderOrder;
  const p=a.object, q=b.object; if(p.zf!==ORD.n) ordOf(p,a); if(q.zf!==ORD.n) ordOf(q,b);
  return p.zr-q.zr||a.material.id-b.material.id||p.zn-q.zn||a.id-b.id; }
renderer.setOpaqueSort(ordSort);
scene.onBeforeRender=function(r,s,c){ ORD.n++; ORD.at.setFromMatrixPosition(c.matrixWorld); if(GEAR.on&&c===camera)""")
r("const cityMat=toonMat({vertexColors:true}); cityMat.onBeforeCompile=","const cityMat=toonMat({vertexColors:true}); cityMat.zo=1; cityMat.onBeforeCompile=")
r("const m=cityMat.clone(); m.onBeforeCompile=DETAIL_BUILD;","const m=cityMat.clone(); m.zo=1; m.onBeforeCompile=DETAIL_BUILD;")
r("const terrainMat=toonMat({vertexColors:true});","const terrainMat=toonMat({vertexColors:true}); terrainMat.zo=5;")
r("FARL.mat=toonMat({vertexColors:true});","FARL.mat=toonMat({vertexColors:true}); FARL.mat.zo=6;")
r("const floraMat=makeFlora(false),","const floraMat=Object.assign(makeFlora(false),{zo:2}),")
r("m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.frustumCulled=false; m.castShadow=l<2&&k!=='shroom'","m.zo=2+l*0.1; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.frustumCulled=false; m.castShadow=l<2&&k!=='shroom'")
# (the sky, and the stars with it, stand behind all there is: at the very back of the picture's depth. The stars stood 560 m off, before the far hills)
r("vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }'","vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z=gl_Position.w; }'")
r("sky.renderOrder=-10; sky.frustumCulled=false; sky.material.depthTest=false; scene.add(sky);","sky.material.zo=9; sky.frustumCulled=false; scene.add(sky);")
r("vHid=mix(texture2D(tC,uv).a,texture2D(tC2,uv).a,uCk); }');","vHid=mix(texture2D(tC,uv).a,texture2D(tC2,uv).a,uCk); }').replace('#include <project_vertex>','#include <project_vertex>\\ngl_Position.z=gl_Position.w;');")

# 2. Lamps and shadow, where they can matter: a lamp that is out, or farther off than it reaches, was worked out in full for every dot (five of them: the
# lantern and the four nearest fires), the sun's shadow (sixteen looks) and its shine also for faces turned from the sun. Leaves, blades and cloth let the light
# through, and still ask. And the sum over a light probe the game does not have is gone.
r("const SURF_PARS=`","""{ const C=THREE.ShaderChunk, R='RE_Direct( directLight, geometry, material, reflectedLight );', E=x=>x.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&');
  C.lights_fragment_begin='#ifdef CLAY\\n#define LIT(v) ((v)||sTrans>0.0)\\n#else\\n#define LIT(v) (v)\\n#endif\\n'+C.lights_fragment_begin
    .replace(new RegExp('getPointDirectLightIrradiance\\\\([\\\\s\\\\S]*?'+E(R)),t=>'if( pointLight.color.r+pointLight.color.g+pointLight.color.b>0.0&&(pointLight.distance<=0.0||dot(pointLight.position-geometry.position,pointLight.position-geometry.position)<pointLight.distance*pointLight.distance) ){\\n'+t+' }')
    .replace(new RegExp('(getDirectionalDirectLightIrradiance\\\\([^;]*;)([\\\\s\\\\S]*?'+E(R)+')'),(t,a,b)=>a+'\\nif( LIT(dot(geometry.normal,directLight.direction)>0.0) ){'+b+' }')
    .replace('irradiance += getLightProbeIrradiance( lightProbe, geometry );',''); }
const SURF_PARS=`""")
r("  sh.fragmentShader='varying vec2 vCut;\\nvarying float vSurf;\\nvarying vec3 vClayP;","  sh.fragmentShader='#define CLAY\\nvarying vec2 vCut;\\nvarying float vSurf;\\nvarying vec3 vClayP;")

# 3. The grain of every surface (`vnz`, seven to twenty-five times a dot) from a small picture of chance, 256 by 256, instead of four sums of sines each time.
r("const ART={n:0,need:13,ready:false,err:null};","""{ const n=256, d=new Uint8Array(n*n); let a=0x1d872b41; const rnd=()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  for(let i=0;i<n*n;i++) d[i]=i&255; for(let i=n*n-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)), t=d[i]; d[i]=d[j]; d[j]=t; }   // (every value as often as the next)
  const t=new THREE.DataTexture(d,n,n,THREE.RedFormat); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=t.minFilter=THREE.LinearFilter; t.needsUpdate=true; TEXU.tZ={value:t}; }
const ART={n:0,need:13,ready:false,err:null};""")
r("float vnz(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y); }\nfloat clayGroove","uniform highp sampler2D tZ;\nfloat vnz(vec2 p){ vec2 i=floor(p), f=p-i; f=f*f*(3.0-2.0*f); return textureLod(tZ,fract(i*0.00390625)+(f+0.5)*0.00390625,0.0).r; }\nfloat clayGroove")
r("uWall:PAINTU.wall,uNight:PAINTU.night,uSnow:PAINTU.snow,tA:TEXU.tA,","uWall:PAINTU.wall,uNight:PAINTU.night,uSnow:PAINTU.snow,tZ:TEXU.tZ,tA:TEXU.tA,")
# (and only where it shows: the clouds' shade when there are clouds, splashes at a wall's foot, runs of rain under its eaves)
r("'{ vec2 cq=vClayP.xz*0.011+uCloud.xy;","'if(uCloud.z>0.0&&clayIndoor<1.0){ vec2 cq=vClayP.xz*0.011+uCloud.xy;",3)
r("""u=a.x>a.z?vClayP.z:vClayP.x, pl=step(2.5,vSurf), rag=vnz(vec2(u*1.3,7.0))*0.55+vnz(vec2(u*4.3,3.0))*0.3+vnz(vec2(u*15.0,vClayP.y*9.0))*0.15, y1=vClayP.y, sp=vnz(vec2(u*0.8+y1*0.6,y1*0.8-u*0.6)*8.0)*0.6+vnz(vec2(u*0.6-y1*0.8,y1*0.6+u*0.8)*21.0)*0.4;
  col*=1.0-uWall.x*0.55*(1.0-smoothstep(0.0,2.4,hgt)); float dk=1.0-smoothstep(0.0,0.22+0.62*rag,hgt+(sp-0.5)*0.3); col=mix(col,col*vec3(0.62,0.58,0.47),uWall.y*(0.7+0.2*pl)*dk*(0.75+0.5*sp)); sAO*=1.0-uWall.z*1.3*(1.0-smoothstep(0.0,0.7,eave));
  float q=u""","""u=a.x>a.z?vClayP.z:vClayP.x, pl=step(2.5,vSurf), y1=vClayP.y; col*=1.0-uWall.x*0.55*(1.0-smoothstep(0.0,2.4,hgt)); sAO*=1.0-uWall.z*1.3*(1.0-smoothstep(0.0,0.7,eave));
  if(hgt<1.0){ float rag=vnz(vec2(u*1.3,7.0))*0.55+vnz(vec2(u*4.3,3.0))*0.3+vnz(vec2(u*15.0,vClayP.y*9.0))*0.15, sp=vnz(vec2(u*0.8+y1*0.6,y1*0.8-u*0.6)*8.0)*0.6+vnz(vec2(u*0.6-y1*0.8,y1*0.6+u*0.8)*21.0)*0.4,
    dk=1.0-smoothstep(0.0,0.22+0.62*rag,hgt+(sp-0.5)*0.3); col=mix(col,col*vec3(0.62,0.58,0.47),uWall.y*(0.7+0.2*pl)*dk*(0.75+0.5*sp)); }
  if(pl>0.5&&eave<1.86){ float q=u""")
r("uWall.w*0.55*pl*run*(1.0-smoothstep(0.05,0.35+1.5*vnz(vec2(q*17.0,5.0)),eave)));\n}","uWall.w*0.55*pl*run*(1.0-smoothstep(0.05,0.35+1.5*vnz(vec2(q*17.0,5.0)),eave))); }\n}")

# 4. The thick grass. Of its 22,500 tufts the coarser pictures show a quarter to under a half: only those are sent now, in an order in which any number of them
# stands evenly over its field. A blade's picture is looked at first and its clear dots let go before anything else; a tuft's own colour is worked out
# once a corner, not a dot; and the empty eighth over the blades' tips is cut off its cards.
r("""function mdwK(a,b){ return (((b/MDW_BS|0)*MDW_NB+(a/MDW_BS|0))*MDW_BS+b%MDW_BS)*MDW_BS+a%MDW_BS; }""","""function mdwK(a,b){ return ((b/MDW_BS|0)*MDW_NB+(a/MDW_BS|0))*MDW_BS*MDW_BS+MDW_O[(b%MDW_BS)*MDW_BS+a%MDW_BS]; }
// (a block's cells in the order they are drawn: MDW_O a cell's place in it, MDW_C the cell at a place. Each next one stands as far as can be from those before
// it, on this block and its neighbours, so however few are drawn they stand evenly)
const MDW_O=new Uint16Array(MDW_BS*MDW_BS), MDW_C=new Uint16Array(MDW_BS*MDW_BS);
{ const n=MDW_BS, m=n*n, D=new Float32Array(m).fill(1e9), J=new Float32Array(m), g=mulberry(167); for(let i=0;i<m;i++) J[i]=g()*0.9;
  for(let k=0,c=0;k<m;k++){ MDW_O[c]=k; MDW_C[k]=c; D[c]=-1; const cx=c%n, cy=c/n|0; let far=-1;
    for(let i=0;i<m;i++){ if(D[i]<0) continue; let x=Math.abs(i%n-cx), y=Math.abs((i/n|0)-cy); if(x>n/2) x=n-x; if(y>n/2) y=n-y; const e=x*x+y*y; if(e<D[i]) D[i]=e; if(D[i]+J[i]>far){ far=D[i]+J[i]; c=i; } } } }""")
r("P.push(ox-dx,0,oz-dz, ox+dx,0,oz+dz, ox-dx+lx,h,oz-dz+lz, ox+dx+lx,h,oz+dz+lz); H.push(0,0,1,1); UV.push(fl,0.0,1-fl,0.0,fl,1,1-fl,1);","P.push(ox-dx,0,oz-dz, ox+dx,0,oz+dz, ox-dx+lx*Q,h*Q,oz-dz+lz*Q, ox+dx+lx*Q,h*Q,oz+dz+lz*Q); H.push(0,0,Q,Q); UV.push(fl,0.0,1-fl,0.0,fl,Q,1-fl,Q);")
r("  const UV=[]; for(let b=0;b<4;b++){ const a=b*0.785+rnd(b)*0.5,","  const UV=[], Q=0.875; for(let b=0;b<4;b++){ const a=b*0.785+rnd(b)*0.5,")
r("attribute float aH; attribute vec4 aP,aC; uniform float uT,uR,uK,uW,uA; uniform vec4 uMe; varying float vH; varying vec3 vG; varying vec2 vMu; varying float vCrop;\\n'+s.vertexShader","attribute float aH; attribute vec4 aP,aC; uniform float uT,uR,uW,uA; uniform vec4 uMe,uCK; varying float vH; varying vec3 vG; varying vec2 vMu,vDk;\\n'+VNZ_GLSL+'\\n'+DRY_GLSL+'\\n'+s.vertexShader")
r("['vec3 transformed=position; vH=aH; vG=aC.rgb; vMu=uv; vCrop=step(50.0,aC.w);',","""['vec3 transformed=position; vH=aH; vMu=uv; { float crp=step(50.0,aC.w), n1=vnz(aP.xz*0.045+3.0), n2=vnz(aP.xz*0.19+9.0); vec3 g2=aC.rgb*aC.rgb; float dk=dryK(g2)*(1.0-crp); g2=grassy(g2,dk);',
        'vG=mix(mix(g2*vec3(1.08,0.96,0.66),g2*vec3(0.66,0.86,0.66),n2),g2*uCK.xyz,crp)*(0.74+0.34*n1+0.18*n2); vDk=vec2(max(crp,dk),mix(1.0,uCK.w,crp)); }',""")
r("float sz=aP.w*fd*uA*step(fract(aC.w*7.31),uK); float cr=","float sz=aP.w*fd*uA; float cr=")
r("float bend=aH*aH*sz*uW;","float bend=aH*sz*uW;")
r("        'transformed+=aP.xyz;'].join('\\n'));","        'transformed+=aP.xyz; vG*=mix(0.82,1.2,vnz(transformed.xz*1.1));'].join('\\n'));")
cut("    s.uniforms.tL=TEXU.tL; s.fragmentShader='precision highp sampler2DArray; uniform sampler2DArray tL; uniform vec4 uCK;","  m.customProgramCacheKey=()=>'meadow';","""    s.uniforms.tL=TEXU.tL; s.fragmentShader='precision highp sampler2DArray; uniform sampler2DArray tL; varying float vH; varying vec3 vG; varying vec2 vMu,vDk;\\n'+s.fragmentShader.replace(CLAY_SURF,'').replace('#include <color_fragment>',['#include <color_fragment>',
      'vec4 t=texture(tL,vec3(vMu.x,1.0-vMu.y,12.0)); vec2 ts=vMu*512.0, q1=dFdx(ts), q2=dFdy(ts); float lg=0.5*log2(max(dot(q1,q1),dot(q2,q2))+1e-6); t.a*=1.0+0.3*max(0.0,lg); if(t.a<0.42) discard;',
      'vec3 t2=t.rgb*t.rgb*mix(0.92,0.17,smoothstep(0.5,6.0,lg)); t2=mix(t2,vec3(dot(t2,vec3(0.2126,0.7152,0.0722))),vDk.x); diffuseColor.rgb=sqrt(vG*t2*mix(2.1,4.4,vH));',
      'sTrans=(0.30+0.35*vH)*vDk.y; sAO=mix(0.9,1.0,vH); sRough=0.85; sSpec=0.015; sWN=normalize(vec3(vClayN.x*0.35,1.0,vClayN.z*0.35)); sOn=1.0;'].join('\\n')); };
""")
r("  m.customProgramCacheKey=()=>'meadow';","  m.customProgramCacheKey=()=>'meadow'; m.zo=2;")
r(".replace('#include <color_fragment>','#include <color_fragment>\\nif(vSurf<0.5){ float pv=vnz(vClayP.xz*1.7+vClayP.y*2.1)*0.6+vnz(vClayP.zy*5.3+3.0)*0.4-0.5; diffuseColor.rgb*=1.0+0.1*pv; }\\nif(vCut.x>0.0&&vSurf>1.9&&vSurf<2.5) woodSurface(diffuseColor.rgb); else claySurface(diffuseColor.rgb);\\nclayWeather(diffuseColor.rgb);')",".replace('#include <color_fragment>','#include <color_fragment>\\n'+CLAY_SURF)")
r("function clayShader(sh){\n","const CLAY_SURF='if(vSurf<0.5){ float pv=vnz(vClayP.xz*1.7+vClayP.y*2.1)*0.6+vnz(vClayP.zy*5.3+3.0)*0.4-0.5; diffuseColor.rgb*=1.0+0.1*pv; }\\nif(vCut.x>0.0&&vSurf>1.9&&vSurf<2.5) woodSurface(diffuseColor.rgb); else claySurface(diffuseColor.rgb);\\nclayWeather(diffuseColor.rgb);';\nconst VNZ_GLSL=SURF_PARS.slice(SURF_PARS.indexOf('uniform highp sampler2D tZ;'),SURF_PARS.indexOf('float clayGroove'));\nfunction clayShader(sh){\n")
# (how many are sent; a finer picture sends the rest of what it needs at once)
r("  if(M.key!==SB.key+SEED){ M.key=SB.key+SEED; M.at.fill(0x7fffffff); M.ptr=0; }","""  const kn=Math.ceil(U.uK.value*MDW_BS*MDW_BS), more=kn>(M.kn||0); if(kn!==M.kn){ M.kn=kn; for(let B=0;B<M.blocks.length;B++){ M.blocks[B].mesh.geometry.instanceCount=kn; if(more){ M.blo[B]=0; M.bhi[B]=MDW_BS*MDW_BS-1; } } }
  if(M.key!==SB.key+SEED){ M.key=SB.key+SEED; M.at.fill(0x7fffffff); M.ptr=0; }""")
r("  const t0=performance.now(), N=M.N; let ch=false, q=0;\n  while(M.ptr<M.off.length){","  const t0=performance.now(), N=M.N; let ch=more, q=0;\n  while(M.ptr<M.off.length){")
r("const bl=M.blocks[B], a=M.blo[B]*4, b=(M.bhi[B]+1)*4;\n","const bl=M.blocks[B], a=M.blo[B]*4, b=(Math.min(M.bhi[B],M.kn-1)+1)*4; if(b<=a){ M.blo[B]=1e9; M.bhi[B]=-1; continue; }   // (none of them shown)\n")
r("const y=M.p4[k+1], t=(((l/BS|0)/5|0)*5+((l%BS)/5|0))*3;","const y=M.p4[k+1], c=MDW_C[l], t=(((c/BS|0)/5|0)*5+((c%BS)/5|0))*3;")
r("_mb.max.set(x1+mg,hi+1.4*sz+0.1,z1+mg); if(F.intersectsBox(_mb)) return boxWithin(F,_mb)?2:1; }","_mb.max.set(x1+mg,hi+1.4*sz+0.1,z1+mg); if(F.intersectsBox(_mb)){ bl.mesh.znOf=d; return boxWithin(F,_mb)?2:1; } }")

# 5. Toadstools and fallen trunks far off with a tenth of their corners (756 and 220 triangles each at any distance: 73,000 in one look through the jungle).
r("""c:'#8a5a30',surf:0},{g:stem(0.03,0.14),m:T(-0.12,0.07,0.16),c:'#e6dcc8',surf:0},{g:cap(0.09,0.08),m:T(-0.12,0.12,0.16),c:'#a8452c',surf:0}]); }""","""c:'#8a5a30',surf:0},{g:stem(0.03,0.14),m:T(-0.12,0.07,0.16),c:'#e6dcc8',surf:0},{g:cap(0.09,0.08),m:T(-0.12,0.12,0.16),c:'#a8452c',surf:0}]);
  const shroomL=(n,H)=>{ const c=(r,h)=>new THREE.LatheGeometry(H.map(p=>new THREE.Vector2(p[0]*r,p[1]*h)),n), t=(r,h)=>new THREE.CylinderGeometry(r*0.8,r,h,Math.max(3,n-3),1,true); return merge([{g:t(0.055,0.3),m:T(0,0.15,0),c:'#e6dcc8',surf:0},{g:c(0.2,0.16),m:RT(0.12,0,0.06,0,0.27,0),c:'#a83a24',surf:0},{g:t(0.04,0.2),m:T(0.22,0.1,0.1),c:'#e6dcc8',surf:0},{g:c(0.14,0.11),m:RT(-0.15,0,-0.1,0.22,0.18,0.1),c:'#8a5a30',surf:0},{g:t(0.03,0.14),m:T(-0.12,0.07,0.16),c:'#e6dcc8',surf:0},{g:c(0.09,0.08),m:T(-0.12,0.12,0.16),c:'#a8452c',surf:0}]); };
  { const a=shroomL(9,[[0.005,1],[0.5,0.88],[0.88,0.5],[1,0.12],[0.005,0.14]]), b=shroomL(6,[[0.005,1],[0.75,0.7],[1,0.1],[0.005,0.14]]); GLOD.shroom=[GEO.shroom,a,b,b]; }
  { const b=sawn(bark(0.3,0.36,2.9,7,RT(0,0,Math.PI/2,0,0.3,0),10),7); FLORA.log=[GEO.log,GEO.log,b,b]; } }""")

# 6. The drawing size follows the card itself. The chooser had only the frames' times to go by, and in a town, where the game's own work makes frames late, it
# took some of those for the card's and drew ever smaller for nothing. Where the browser lets a page ask how long the card was at work (Chrome and its
# kin do), one picture in twenty-one is now timed on the card itself, its shadows, its scene and what is laid over them apart, and the size follows that alone: larger
# while the card has room, smaller when it runs short of time, whatever the frames do. A new key: every machine starts afresh, its picture being cheaper now.
r("realmstead.qual2","realmstead.qual3",3)
r("let anisoK=6;\nfunction texSharp(n)","""// (edits167) CLK: the card's own clock. e: the browser's way to it; f: the picture being timed; live: timed and not read yet; m, s: the last
// readings at this size, ms (the scene and all after it; the shadows, which are not drawn with every picture: shK the share that are); ms: a picture's time
// by the middle one of the last five readings, avg: by all at this size, the newest counting most
const CLK={on:false,e:undefined,n:0,seen:0,f:null,live:null,m:[],s:[],shK:0.5,ms:0,avg:0,sh:0,ma:0,af:0,cur:null};
function clkOpen(){ const gl=renderer.getContext(); CLK.e=null; if(window.__noBench) return; try{ const e=gl.getExtension('EXT_disjoint_timer_query_webgl2'); if(e&&gl.getQuery(e.TIME_ELAPSED_EXT,e.QUERY_COUNTER_BITS_EXT)>0){ CLK.e=e; CLK.on=true; } }catch(e){} }
// from here on the card works at k ('sh' the shadows, 'ma' the scene, 'af' what is laid over it; null: the picture is done)
function clkTo(k){ const f=CLK.f, gl=renderer.getContext(), T=CLK.e.TIME_ELAPSED_EXT; if(CLK.cur){ gl.endQuery(T); CLK.cur=null; } if(!k){ CLK.f=null; CLK.live=f; return; } const q=gl.createQuery(); f.q.push([k,q]); gl.beginQuery(T,q); CLK.cur=k; }
// (an odd number: shadows come with every second picture)
function clkBegin(){ const C=CLK; if(C.e===undefined) clkOpen(); if(!C.on) return; C.shK+=((renderer.shadowMap.needsUpdate?1:0)-C.shK)*0.05; if(C.live) clkRead(); if(++C.n%21||C.live) return; C.f={q:[],lvl:QUAL.lvl,n:0}; clkTo('ma'); }
// a picture's times are there some frames later; a time taken while the card's clock was out of step says nothing. None after 300 pictures: this card tells none
function clkRead(){ const C=CLK, f=C.live, gl=renderer.getContext(); if(!gl.getQueryParameter(f.q[f.q.length-1][1],gl.QUERY_RESULT_AVAILABLE)){ if(++f.n>300){ C.on=false; C.live=null; C.ms=0; } return; }
  C.live=null; const bad=gl.getParameter(C.e.GPU_DISJOINT_EXT), o={sh:0,ma:0,af:0}; let sh=false; for(const [k,q] of f.q){ if(!bad) o[k]+=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6; if(k==='sh') sh=true; gl.deleteQuery(q); }
  if(!bad&&f.lvl===QUAL.lvl) clkTake(o.ma,o.af,sh?o.sh:undefined); }
const clkMid=L=>{ const a=L.slice().sort((x,y)=>x-y); return a[a.length>>1]; };
function clkTake(ma,af,sh){ const C=CLK; C.seen++; if(C.seen===6&&C.ma+C.af<0.02){ C.on=false; return; }   // (a clock that stands still)
  const k=C.seen===1?1:0.2; C.ma+=(ma-C.ma)*k; C.af+=(af-C.af)*k; C.m.push(ma+af); if(C.m.length>5) C.m.shift(); if(sh!==undefined){ C.sh+=(sh-C.sh)*(C.sh?0.2:1); C.s.push(sh); if(C.s.length>5) C.s.shift(); }
  if(C.m.length>=3){ C.ms=clkMid(C.m)+(C.s.length?clkMid(C.s):C.sh)*C.shK; C.avg=C.avg?C.avg+(ma+af+C.sh*C.shK-C.avg)*0.1:C.ms; } }
// what a picture would take at size l, by what it takes at this one: a tenth of it is the same at any size
const clkAt=l=>CLK.ms*(0.1+0.9*(QUAL.steps[l][0]/QUAL.steps[QUAL.lvl][0])**2);
function qualClock(dt){ const Q=QUAL, N=Q.steps.length-1, G=CLK.ms; if(!G) return;   // (this size not read yet)
  Q.slow=G>15?Q.slow+dt:G>13.5&&CLK.avg>13.5?Q.slow+dt/4:0; Q.easy=G<11.5?Q.easy+dt:0;   // (far over its time for a second, or a little over it on the whole for four)
  const to=l=>{ Q.lvl=l; Q.slow=Q.easy=Q.chk=0; applyQuality(); };
  if(Q.slow>=1&&Q.lvl<N){ if(Q.clock-Q.upAt<20) Q.wait=Math.min(300,Q.wait*2); let l=Q.lvl+1; while(l<N&&clkAt(l)>12) l++; Q.downAt=Q.clock; to(l); }   // (it had only just stepped up: that is tried less often)
  else if(Q.lvl>0&&Q.easy>=(clkAt(Q.lvl-1)<10.5?2:Q.wait)){ Q.upAt=Q.clock; to(Q.lvl-1); }
  else if(Q.wait>12&&Q.clock-Math.max(Q.upAt,Q.downAt)>120) Q.wait=12;
  if(Q.kept!==Q.lvl&&Q.clock-Math.max(Q.upAt,Q.downAt)>30) qualKeep(); }
let anisoK=6;
function texSharp(n)""")
r("function applyQuality(){\n","function applyQuality(){\n  CLK.m.length=CLK.s.length=0; CLK.ms=CLK.avg=0;   // (edits167) each size is timed for itself\n")
r("  // (v124) nor do a world's first twelve seconds:","""  // (edits167) the card's own clock, where there is one, tells all the size needs to know (from the sixth second: the land round you stands by then)
  if(CLK.on&&CLK.seen>5&&QUAL.clock>=6){ const V=1000/60, w=own-Math.max(0,pic-QUAL.picMax)+QUAL.over, miss=ms>22; QUAL.clock+=dt; QUAL.ema=lerp(QUAL.ema,m,0.05); QUAL.late+=((miss?1:0)-QUAL.late)/120; if(miss) w>V&&ms<=Math.ceil(w/V)*V+6?QUAL.nw++:QUAL.np++; qualClock(dt); return; }
  // (v124) nor do a world's first twelve seconds:""")
r("  pplLodTick(); wallCull();\n  water.visible=!POST.on; if(!POST.on){ renderer.setRenderTarget(null); renderer.render(scene,camera); return; }","  pplLodTick(); wallCull(); clkBegin();\n  water.visible=!POST.on; if(!POST.on){ renderer.setRenderTarget(null); renderer.render(scene,camera); if(CLK.f) clkTo(null); return; }")
r("renderer.setRenderTarget(POST.rt); renderer.render(scene,camera); POST.dc=","renderer.setRenderTarget(POST.rt); renderer.render(scene,camera); if(CLK.f) clkTo('af'); POST.dc=")
r("  if(!taa){ fxPass(postFinal,null); return; }","  if(!taa){ fxPass(postFinal,null); if(CLK.f) clkTo(null); return; }")
r("fxShow.uniforms.fr.value=N%32; fxPass(fxShow,null);\n}","fxShow.uniforms.fr.value=N%32; fxPass(fxShow,null); if(CLK.f) clkTo(null);\n}")
r("{ const SM=renderer.shadowMap, R3=SM.render;","{ const SM=renderer.shadowMap, RC=SM.render; SM.render=function(l,s,c){ if(!CLK.f||s!==scene||!SM.enabled||!SM.needsUpdate&&!SM.autoUpdate) return RC.call(this,l,s,c); clkTo('sh'); try{ return RC.call(this,l,s,c); } finally{ clkTo('ma'); } }; }\n{ const SM=renderer.shadowMap, R3=SM.render;")
r("dc:POST.dc||0,tri:Math.round((POST.tri||0)/1000),seg};","dc:POST.dc||0,tri:Math.round((POST.tri||0)/1000),gp:CLK.on?[CLK.sh,CLK.ma,CLK.af,CLK.ms].map(v=>Math.round(v*10)/10):0,seg};   // (edits167: gp, the card's own time over the shadows, the scene and what is laid over it, and a picture's in all)\n ")
r("window.realmstead={CROWD,","window.realmstead={CLK,clkTake,CROWD,")
# 7. A town's rooms (where each home stands, its hearth, which floors are lit) by the rows that changed: the whole table, 512 KB, went to the graphics card
#    each time a town came near (tests/play/pictures.test.mjs).
r("h.hid) roomRow(h,a,(h.hid%8192)*16); ROOMT.tex.needsUpdate=true; }","h.hid){ const i=h.hid%8192, y=i>>7; roomRow(h,a,i*16); if(y<y0) y0=y; if(y>y1) y1=y; } if(y1>=0) roomsSend(y0,y1); }\nfunction roomsSend(y0,y1){ const T=ROOMT.tex, p=renderer.properties.get(T), gl=renderer.getContext(), n=ROOMT.w*4; if(!p.__webglTexture||p.__version!==T.version){ T.needsUpdate=true; return; }   // (not there yet: all of it, behind the loading card)\n  renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D,p.__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);\n  gl.texSubImage2D(gl.TEXTURE_2D,0,0,y0,ROOMT.w,y1-y0+1,gl.RGBA,gl.FLOAT,T.image.data.subarray(y0*n,(y1+1)*n)); }")
r("function roomsPut(c){ const a=ROOMT.tex.image.data; for(","function roomsPut(c){ const a=ROOMT.tex.image.data; let y0=64, y1=-1; for(")
