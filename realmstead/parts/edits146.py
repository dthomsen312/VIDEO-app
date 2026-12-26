# ================= edits146: the clouds are heaps of real depth (clouds.glsl, clouds.js) =================
# The owner, 26 December: "I don't see the quality of the game going through the roof with every prompt update". The sky fills
# half of most views, and its clouds were a photograph stretched three to six times its size, washed out to flat white and lit
# the same way morning and evening. Now they are worked out in depth: see parts/clouds.js.
import json as _json
_cg=rd('clouds.glsl').rstrip('\n'); assert '`' not in _cg and '${' not in _cg
# ---------- the noise they are made of comes with the art, in place of the photograph ----------
r("TEXU.tC.value=flat2(200,0,0); }","TEXU.tC.value=TEXU.tC2.value=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat); TEXU.tC.value.needsUpdate=true; }")
r("tC:{value:null},tMean:","tC:{value:null},tC2:{value:null},tMean:")
r("flat('clouds.jpg',true).then(t=>{ t.generateMipmaps=false; t.minFilter=THREE.LinearFilter; TEXU.tC.value=t; })","pic('cloudn.webp').then(cloudInit)")
# ---------- the sky ----------
_CM="""#define CMV 0.7
vec4 cloudMap(vec3 d,float turn){ vec2 uv=vec2(atan(d.z,d.x)*0.15915494+turn,pow(max(d.y,0.0),CMV)); return mix(texture2D(tC,uv),texture2D(tC2,uv),uCk); }"""
r("tC:TEXU.tC,cloudCol:","tC:TEXU.tC,tC2:TEXU.tC2,tN:{value:null},uCk:{value:1},uCL:{value:new THREE.Color(1,1,1)},cloudCol:")
r("const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,16)","const CLOUD_GLSL=`#define CMV 0.7\n#define SF 0.08\n"+_cg+"`;\n"+rd('clouds.js').rstrip('\n')+"\nskyU.tN=CLD.U.tN;\nconst sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,16)")
r("fragmentShader:`uniform vec3 top,hor,sunCol,sunDir,moonDir,cloudCol,sunLin; uniform float moonAmt,uTime,cloudAmt; uniform sampler2D tC; varying vec3 vP;","fragmentShader:(renderer.capabilities.isWebGL2?'#define DEEP\\nprecision highp sampler3D;\\nuniform sampler3D tN;\\n':'')+`uniform vec3 top,hor,sunCol,sunDir,moonDir,cloudCol,sunLin,uCL; uniform float moonAmt,uTime,cloudAmt,uCk; uniform sampler2D tC,tC2; varying vec3 vP;\n"+_CM)
cut(" float cov=0.0; if(d.y>0.002){ float az=atan(d.z,d.x)*0.159155+uTime*0.00035","  // a heavy sky when the weather closes in",""" float cov=0.0; vec3 cc=c; if(d.y>0.0){ vec4 q=cloudMap(d,uTime*0.00035); cov=q.a;
#ifdef DEEP
  // their edges torn finer than the map can hold
  if(cov>0.0&&cov<1.0){ vec2 u=vec2(atan(d.z,d.x)*0.15915494+uTime*0.00035,pow(d.y,CMV)); float n=texture(tN,vec3(u.x*46.0,u.y*13.0,0.2)).g*0.6+texture(tN,vec3(u.x*120.0,u.y*34.0,0.6)).g*0.4; cov=max(0.0,cov-(1.0-n)*0.55*(1.0-cov)); }
#endif
  cov*=smoothstep(0.0,0.035,d.y);
  // the sun's light that comes through them, the sky's on their shaded side, and the air before the far ones
  cc=uCL*(q.r*q.r*2.0)+mix(hor*hor,top*top,0.55)*(q.g*q.g*0.55); cc=mix(c,cc,0.18+0.82*q.b);
""")
# a heavy sky closes the gaps between them with grey, and they keep their depth before it
cut("cc=mix(cc,gr,ov); cov=mix(cov,1.0,ov*smoothstep(0.0,0.12,d.y)*(0.75+0.25*n)); }"," c+=(sunLin*disc+mo)*(1.0-cov*0.96);","""f=ov*smoothstep(0.0,0.12,d.y)*(0.75+0.25*n); c=mix(c,gr,f); cc=mix(cc,gr,ov*0.3); }
  c=mix(c,cc,cov); cov=1.0-(1.0-cov)*(1.0-f); }
""")
r("  float ov=smoothstep(0.55,0.92,cloudAmt); if(ov>0.0){","  float ov=smoothstep(0.55,0.92,cloudAmt), f=0.0; if(ov>0.0){")
# ---------- the water's picture of the sky has the same clouds ----------
r("uniform sampler2D tC; uniform float uCT,uCA; uniform vec3 uSL,uCC;","uniform sampler2D tC,tC2; uniform float uCT,uCA,uCk; uniform vec3 uSL,uCC,uCL;\n"+_CM)
cut(" if(d.y>0.002){ vec3 q=texture2D(tC,vec2(atan(d.z,d.x)*0.159155+uCT*0.00035","  float ov=smoothstep(0.55,0.92,uCA);",""" if(d.y>0.002){ vec4 q=cloudMap(d,uCT*0.00035); float cov=q.a*smoothstep(0.0,0.035,d.y); vec3 cc=uCL*(q.r*q.r*2.0)+mix(hor*hor,top*top,0.55)*(q.g*q.g*0.55); cc=mix(c*1.12,cc,0.18+0.82*q.b);
""")
r("cc=mix(cc,hor*hor*0.84,ov); cov=mix(cov,1.0,ov*smoothstep(0.0,0.12,d.y)*0.87); col=mix(col,cc,cov*0.97); }\n return col; }","vec3 gr=hor*hor*0.84; col=mix(col,gr,ov*smoothstep(0.0,0.12,d.y)*0.87); cc=mix(cc,gr,ov*0.3); col=mix(col,cc,cov); }\n return col; }")
# ---------- a star behind a cloud is not seen ----------
r("const stars=new THREE.Points(starGeo,starMat);","""starMat.onBeforeCompile=sh=>{ for(const k of ['tC','tC2','uCk','uTime']) sh.uniforms[k]=skyU[k];
  sh.vertexShader='uniform sampler2D tC,tC2; uniform float uCk,uTime; varying float vHid;\\n#define CMV 0.7\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\n{ vec3 d=normalize(position); vec2 uv=vec2(atan(d.z,d.x)*0.15915494+uTime*0.00035,pow(max(d.y,0.0),CMV)); vHid=mix(texture2D(tC,uv).a,texture2D(tC2,uv).a,uCk); }');
  sh.fragmentShader='varying float vHid;\\n'+sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','gl_FragColor = vec4( outgoingLight, diffuseColor.a*(1.0-smoothstep(0.0,0.9,vHid)) );'); };
const stars=new THREE.Points(starGeo,starMat);""")
r("WATR.U.tC=TEXU.tC;","WATR.U.tC=TEXU.tC; WATR.U.tC2=TEXU.tC2; WATR.U.uCk=skyU.uCk; WATR.U.uCL=skyU.uCL;")
# ---------- a strip of the map a frame ----------
r("const q0=performance.now(); renderFrame(dl,dusk);","const q0=performance.now(); if(!window.__noDraw) cloudTick(dt); renderFrame(dl,dusk);")
r("function sunElev(){\n  const h=hourNow(), s=SB.s,","function sunElev(h0){\n  const h=h0===undefined?hourNow():h0, s=SB.s,")
