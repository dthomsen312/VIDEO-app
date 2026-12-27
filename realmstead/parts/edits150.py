# Real surfaces (the owner, 27 December, with pictures: "a lot of these things look very fake and plastic ... I also just want you to
# add realism, like the side of a log should look like a tree that got chopped down, not just a random texture plastered on the side of
# it ... the black outlines on all the textures when you're standing in the nature biomes ... a little bit less grainy and noisy while
# still keeping the amount of detail"). The stone, rubble, lime, tiles, timber and every bark were drawings; they are photographs now
# (Poly Haven and ambientCG, CC0; art-tools/photos.py), and three are new: log ends, bark for logs, woven cloth.
# ---- the pictures
cut("const TMEAN=[[","const TEXU={",'const TMEAN=[[0.1258, 0.1614, 0.0298], [0.2507, 0.1511, 0.0833], [0.2955, 0.2516, 0.1175], [0.0812, 0.0756, 0.062], [0.2299, 0.1752, 0.1081], [0.7409, 0.8641, 0.9882], [0.1997, 0.1751, 0.1368], [0.3055, 0.2792, 0.233], [0.1865, 0.1468, 0.0992], [0.3689, 0.2933, 0.2012], [0.4072, 0.3651, 0.3504], [0.2765, 0.095, 0.0405], [0.4334, 0.172, 0.0507], [0.0928, 0.0832, 0.0692], [0.4482, 0.2994, 0.1464], [0.2184, 0.1826, 0.122], [0.5549, 0.5493, 0.5371]];'+"\n")
r("TEXU.tA.value=one(14,","TEXU.tA.value=one(17,"); r("TEXU.tN.value=one(14,","TEXU.tN.value=one(17,"); r("const ART={n:0,need:9,","const ART={n:0,need:10,"); r("uniform vec3 tMean[14];","uniform vec3 tMean[17];")
r("Promise.all([pic('ground0.webp'),pic('ground1.webp')]).then(([a,b])=>{ const o=new Uint8Array(G*G*4*14); cut(a,G,7,o,0); cut(b,G,7,o,7); TEXU.tA.value=texArr(o,G,G,14); }),",
"Promise.all([pic('ground0.webp'),pic('ground1.webp'),pic('ground2.webp')]).then(([a,b,c])=>{ const o=new Uint8Array(G*G*4*17); cut(a,G,7,o,0); cut(b,G,7,o,7); cut(c,G,3,o,14); TEXU.tA.value=texArr(o,G,G,17); }),")
r("strip('groundn.jpg',512,14)","strip('groundn.jpg',512,17)")
# ---- timber by the piece: its grain along it, boards that fit, rings where it was cut (wood.js, wood.glsl)
cut("function grainOf(g,m,sf){","function merge(parts){","")
r("const pos=[], nor=[], col=[], hid=[], srf=[]; let anyHid=false;","const pos=[], nor=[], col=[], hid=[], srf=[], cu=[], cv=[]; let anyHid=false;",2)
r("sf=grainOf(p.g,p.m,p.surf!==undefined?p.surf:surfOf(p.g,c));","sf=p.surf!==undefined?p.surf:p.g.userData.log?2.25:surfOf(p.g,c), wd=isWood(sf)&&woodPart(p.g,g,p.m,sf);",2)
r("col.push(c.r,c.g,c.b); hid.push(p.hid||0); srf.push(sf);","col.push(c.r,c.g,c.b); hid.push(p.hid||0); if(wd){ srf.push(TIMB.s[i]); cu.push(TIMB.u[i]/255); cv.push((TIMB.v[i]-128)/127); } else { srf.push(sf); cu.push(0); cv.push(0); }",2)
r("  g.setAttribute('surf',new THREE.Float32BufferAttribute(srf,1));\n  return g;","  g.setAttribute('surf',new THREE.Float32BufferAttribute(srf,1)); if(srf.some(isWood)){ g.setAttribute('cutU',new THREE.Float32BufferAttribute(cu,1)); g.setAttribute('cutV',new THREE.Float32BufferAttribute(cv,1)); }\n  return g;",2)
# (a town's shape: the two bytes ride in the spare fourth byte of the colour and of the normal)
r("sf=grainOf(p.g,p.m,p.surf!==undefined?p.surf:surfOf(p.g,C)), r=Math.round(C.r*255)","sf=p.surf!==undefined?p.surf:p.g.userData.log?2.25:surfOf(p.g,C), wd=isWood(sf)&&woodPart(p.g,g,p.m,sf), WS=TIMB.s, WU=TIMB.u, WV=TIMB.v, r=Math.round(C.r*255)")
r("col[q+2]=b; srf[v+i]=sf; if(hid) hid[v+i]=hd; }","col[q+2]=b; if(wd){ srf[v+i]=WS[i]; col[q+3]=WU[i]; nor[q+3]=WV[i]-128; } else srf[v+i]=sf; if(hid) hid[v+i]=hd; }")
r("const g=new THREE.BufferGeometry(), four=a=>new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a,4),3,0,true);","const g=new THREE.BufferGeometry(), nb=new THREE.InterleavedBuffer(nor,4), cb=new THREE.InterleavedBuffer(col,4), of4=(b,n,o)=>new THREE.InterleavedBufferAttribute(b,n,o,true);")
r("g.setAttribute('normal',four(nor)); g.setAttribute('color',four(col));","g.setAttribute('normal',of4(nb,3,0)); g.setAttribute('color',of4(cb,3,0)); g.setAttribute('cutU',of4(cb,1,3)); g.setAttribute('cutV',of4(nb,1,3));")
r("function geoBytes(g){ let b=g.index?g.index.array.byteLength:0; for(const k in g.attributes) b+=attrData(g.attributes[k]).array.byteLength; return b; }","function geoBytes(g){ let b=g.index?g.index.array.byteLength:0; for(const k in g.attributes) if(k!=='cutU'&&k!=='cutV') b+=attrData(g.attributes[k]).array.byteLength; return b; }   // (those two ride in the colour's and the normal's own bytes)")
r("sh.vertexShader='attribute float surf;\\nvarying float vSurf;\\nvarying vec3 vClayP;\\nvarying vec3 vClayN;\\n'+","sh.vertexShader='attribute float surf;\\nattribute float cutU;\\nattribute float cutV;\\nvarying vec2 vCut;\\nvarying float vSurf;\\nvarying vec3 vClayP;\\nvarying vec3 vClayN;\\n'+")
r("vClayN=mat3(modelMatrix)*cn; vSurf=surf; }');","vClayN=mat3(modelMatrix)*cn; vSurf=surf; vCut=vec2(cutU,cutV); }');")
r("sh.fragmentShader='varying float vSurf;\\nvarying vec3 vClayP;","sh.fragmentShader='varying vec2 vCut;\\nvarying float vSurf;\\nvarying vec3 vClayP;")
r("precision highp')+LIGHT_CHUNK.replace(","precision highp')+WOOD_GLSL+LIGHT_CHUNK.replace(")
r("\\nclaySurface(diffuseColor.rgb); clayWeather(diffuseColor.rgb);')","\\nif(vCut.x>0.0&&vSurf>1.9&&vSurf<2.5) woodSurface(diffuseColor.rgb); else claySurface(diffuseColor.rgb);\\nclayWeather(diffuseColor.rgb);')")
r("const HAZE_GLSL=`{",rd('wood.js')+"const WOOD_GLSL=`"+rd('wood.glsl')+"`;\nconst HAZE_GLSL=`{")
r("  if(vSurf>1.5&&vSurf<2.5){ float pw=abs(g.y)>0.8?uv.y/0.24:uv.y/0.27, e=min(fract(pw),1.0-fract(pw)), nk=clamp(1.4-1.0/gl_FragCoord.w/26.0,0.0,1.0); float gp=(1.0-smoothstep(0.02,0.075,e))*nk; c*=(0.84+0.32*h21(vec2(floor(pw),L)))*(1.0-0.62*gp); sAO*=1.0-0.4*gp; }\n","")
# (more browns are wood: the honey of a plank and the straw of split firewood had no surface at all, and stood as flat paint)
r("  if(_hsl.h>0.03&&_hsl.h<0.14&&_hsl.s>0.15&&_hsl.l<0.47) return 2;","  if(_hsl.h>0.03&&_hsl.h<0.14&&_hsl.s>0.15&&_hsl.l<0.47||_hsl.h>0.055&&_hsl.h<0.112&&_hsl.s>0.2&&_hsl.s<0.5&&_hsl.l<0.62) return 2;")
r("CGEO.log=new THREE.CylinderGeometry(1,1,1,6);","CGEO.log=new THREE.CylinderGeometry(1,1,1,9); CGEO.log.userData.log=true;   // (edits150) a log has its bark on and its rings show")
# ---- stone, rubble, lime and tiles at the size they are
r("if(clayIndoor>0.5){ L=8.0; sc=0.46; keep=0.35; } else if(clayWall.x+clayWall.y>0.004){ if(vSurf>1.2){ L=8.0; sc=0.3; keep=0.5; } else { L=9.0; sc=0.62; keep=0.35; } } else { L=8.0; sc=abs(g.y)>0.8?0.4:0.31; keep=0.62; } sRough=0.82; bump=1.15; }",
"if(clayIndoor>0.5){ L=8.0; sc=0.62; keep=0.35; } else if(clayWall.x+clayWall.y>0.004){ if(vSurf>1.2){ L=8.0; sc=0.44; keep=0.45; } else { L=9.0; sc=0.55; keep=0.35; } } else { L=8.0; sc=0.5; keep=0.45; } sRough=0.86; bump=1.0; }")
r("c=col*col*(0.965+0.07*mac)*mix(1.0,clamp(ph,0.55,1.35),0.1)*(0.97+0.06*vnz(uv*vec2(3.4,9.0)+2.0));","c=col*col*(0.965+0.07*mac)*mix(1.0,clamp(ph,0.55,1.35),0.45)*(0.98+0.04*vnz(uv*vec2(3.4,9.0)+2.0));")
r("vec2 ur=vec2(uv.x,-uv.y)*1.15; vec4 gg=gr*vec4(1.0,-1.0,1.0,-1.0)*1.15;","vec2 ur=vec2(uv.x,-uv.y)*0.8; vec4 gg=gr*vec4(1.0,-1.0,1.0,-1.0)*0.8;")
r("L=11.0; sc=0.52; keep=0.12; bump=1.25; sRough=0.72; tile=true; }","L=11.0; sc=0.45; keep=0.12; bump=1.2; sRough=0.8; tile=true; }")
cut("    // (edits145) the picture had bright green dashes of moss painted on its tiles","    float mo=vnz(uv*0.33+23.0)*0.52","    // (edits150) photographed tiles, each already fired apart from the next; moss is dark, in clumps, thickest in the laps where the wet lies\n    vec3 aa=a*a, M=tMean[11], c2=col*col; c=min(aa/M,vec3(3.2))*mix(c2,M*(dot(c2,LUM)/dot(M,LUM)),keep)*(0.84+0.3*mac);\n")
# ---- the wild: photographed barks as they are, leaves whose shade is counted once, and that let a part of the sun through onto the next
r("*(L<10.5?vec3(0.82,0.96,1.06):vec3(1.0)); sRough=0.9;","; sRough=0.92;")
r("al=t.rgb*mix(vec3(1.0),tc*1.2,tk)*mix(0.5,1.08,vFl.y);","al=t.rgb*mix(vec3(1.0),tc*1.2,tk)*mix(0.76,1.04,vFl.y); if(L<1.5||L>4.5){ vec2 lu=dFdx(vFu)*512.0, lw=dFdy(vFu)*512.0; al*=mix(0.76,0.52,smoothstep(1.0,5.0,0.5*log2(max(dot(lu,lu),dot(lw,lw))+1e-6))); } sAO=mix(0.42,1.0,vFl.y);")
# (every leaf's colours were set by eye when the black round it took half its light away from a distance: that much is taken off evenly now)
r("t2=mix(t2,vec3(dot(t2,vec3(0.2126,0.7152,0.0722))),max(vCrop,dk));","t2*=mix(0.92,0.17,smoothstep(0.5,6.0,0.5*log2(max(dot(q1,q1),dot(q2,q2))+1e-6))); t2=mix(t2,vec3(dot(t2,vec3(0.2126,0.7152,0.0722))),max(vCrop,dk));")
r(" else if(L<20.5){ al=vec3(0.5,0.02,0.035);"," else if(L>22.5&&L<23.5){ vec2 e=vec2(vFu.x,-vFu.y); vec3 lv=vec3((fract(e)+vec2(step(0.0,N.x),0.0))*0.5,14.0), t=textureGrad(tA,lv,dFdx(e)*0.5,dFdy(e)*0.5).rgb; al=t*t*mix(0.6,1.0,vFl.y); sRough=0.88; sWN=N; }   // where a log was cut through: its rings\n else if(L<20.5){ al=vec3(0.5,0.02,0.035);")
r("      .replace('void main() {','void main() {\\n'+(ghost?","      .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('getShadow( directionalShadowMap[ i ]','leafSun(getShadow( directionalShadowMap[ i ]').replace('vDirectionalShadowCoord[ i ] ) : 1.0;','vDirectionalShadowCoord[ i ] )) : 1.0;'))\n      .replace('void main() {','float leafSun(float s){ return sTrans>0.3?mix(0.42,1.0,s):s; }\\nvoid main() {\\n'+(ghost?")
r("  GEO.log=join([bark(0.3,0.36,2.9,14,RT(0,0,Math.PI/2,0,0.3,0),10),","  // (edits150: its two ends are cut through, and show their rings)\n  const sawn=(g,s)=>{ const f=g.attributes.fl, U=g.attributes.uv, k=new THREE.CylinderGeometry(1,1,1,s,3).attributes.uv; for(let i=4*(s+1);i<f.count;i++){ f.setX(i,23); U.setXY(i,0.5+(k.getX(i)-0.5)*0.96,0.5+(k.getY(i)-0.5)*0.96); } return g; };\n  GEO.log=join([sawn(bark(0.3,0.36,2.9,14,RT(0,0,Math.PI/2,0,0.3,0),10),14),")
r("Pictures: Quaternius","Pictures (surfaces, barks and log ends are photographs): Quaternius")
# (what still read as noise: near-black blots of moss on the tiles, near-black cracks, dark stone behind every chip in the lime)
r("c=mix(c,vec3(0.062,0.064,0.024)*(0.65+0.8*vnz(uv*17.0)),mk*0.82);","c=mix(c,vec3(0.088,0.085,0.042)*(0.8+0.4*vnz(uv*17.0)),mk*0.6);")
r("k=(1.0-smoothstep(w*0.6,w+px*0.9,e))*min(1.0,w/(px*0.55+0.0004)); c*=1.0-0.5*k;","k=(1.0-smoothstep(w*0.6,w+px*0.9,e))*min(1.0,w/(px*0.55+0.0004)); c*=1.0-0.34*k;")
r("vec3 rb=tinted(ar,9.0,vec3(0.27,0.215,0.155),0.35)*(0.72+0.3*mac);","vec3 rb=tinted(ar,9.0,vec3(0.34,0.29,0.225),0.3)*(0.82+0.24*mac);")
r("rb*=1.0-0.62*(1.0-smoothstep(0.0,0.012+0.03*max(dn,0.0),ed));","rb*=1.0-0.45*(1.0-smoothstep(0.0,0.012+0.03*max(dn,0.0),ed));")
r("+0.30*(vnz(vClayP.xz*0.045+31.0)-0.62)-0.735; }","+0.30*(vnz(vClayP.xz*0.045+31.0)-0.62)-0.752; }")
# ---- a calm picture at every drawing size (the owner: "a little bit less grainy and noisy"). Their laptop's card settles at the fourth to
# sixth size, 0.6 to 0.8 of a dot to each of the screen's points; from the fifth down nothing was gathered over frames, so every edge was
# jagged and every leaf and stone flickered as the view moved. All sizes are gathered now. The canvas they are gathered on is smaller the
# slower the card is (it had all of a sharp screen's dots at the fourth size already: 4.7 million, for 1 million drawn)
r("let pixK=1, vpW=0, vpH=0, vpD=0;","let pixK=1, outK=2, vpW=0, vpH=0, vpD=0;")
r("POST.gather=POST.on&&pixK>0.5;   // (edits142) the four largest drawing sizes are gathered at the screen's own pixels","POST.gather=POST.on;   // (edits142, edits150) gathered over frames at up to `outK` dots a point, never more than the screen has")
r("Math.min(d,2,Math.sqrt(5.2e6/(w*h)))","Math.min(d,outK,Math.sqrt(5.2e6/(w*h)))")
r("  pixK=k; resize();\n","  pixK=k; outK=[2,2,2,1.4,1.25,1.1,1][QUAL.lvl]||1; texSharp(QUAL.lvl<2?6:QUAL.lvl<3?4:2); resize();\n")
# (a picture lying aslant is read up to six times a dot: twice is enough where it is drawn small and gathered)
r("t.anisotropy=w>1?6:1; t.needsUpdate=true;","t.anisotropy=w>1?anisoK:1; t.needsUpdate=true;")
r("function applyQuality(){","""let anisoK=6;
function texSharp(n){ anisoK=n; const e=renderer.extensions.get('EXT_texture_filter_anisotropic'), gl=renderer.getContext(); if(!e) return;
  for(const k of ['tA','tN']){ const t=TEXU[k].value; if(!t||!t.image||t.image.width<2||t.anisotropy===n) continue; t.anisotropy=n; const h=renderer.properties.get(t).__webglTexture; if(h){ renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY,h); gl.texParameterf(gl.TEXTURE_2D_ARRAY,e.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(n,renderer.capabilities.getMaxAnisotropy())); } } }
function applyQuality(){""")
