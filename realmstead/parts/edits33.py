# edits33: a realm's fire that burns and flags that fly (looks only; the owner, 19 December: "fix things that looks weird
# or off or low quality"). The fire at the heart of every realm was cones of one flat colour each, six-sided, paper
# triangles over its bowl (seed 31337, the fire at -191,1022: 73% of its drawn points in three colours); the flags round
# it flat boards swinging stiffly on their poles, one light all over.

# a tongue of flame: a teardrop turned on a lathe (round at its foot, widest a quarter of the way up, drawn to a point),
# twelve-sided, of the cone's height and breadth; its v runs from its foot (0) to its tip (1)
r("""  flame:new THREE.ConeGeometry(0.32,0.9,6),""",
"""  flame:(()=>{ const P=[]; for(let j=0;j<=10;j++){ const v=j/10; P.push(new THREE.Vector2(Math.max(0.001,0.96*Math.sqrt(v)*Math.pow(1-v,1.4)),-0.45+0.9*v)); } return new THREE.LatheGeometry(P,12); })(),   // (edits33) a tongue of flame, not a cone""")

# fire drawn as fire: each tongue hot gold at its foot, orange, deep red at its tip, brighter at its heart, soft at its
# outline and gone at its tip (its colour by height, its opacity by how square it faces the eye), licking as it burns (its
# upper part swaying); the inner flame and the core tongue are drawn after the outer ones, a brighter heart showing through
r("""// the tongues and halo hang off the main flame, so they share its flicker, its size and whether it is lit""",
"""// (edits33) fire drawn as fire (see above); `FLAME.U.uT` is the clock its licking runs on (set in lanternTick)
const FLAME=(()=>{ const U={uT:{value:0}};
  const V=`uniform float uT; varying float vH; varying float vF;
#include <fog_pars_vertex>
void main(){ vH=uv.y; vec3 p=position; float ph=modelMatrix[3].x*1.7+modelMatrix[3].z*1.3, s=vH*vH;
  p.x+=s*0.06*sin(uT*8.0+ph+vH*5.0); p.z+=s*0.06*cos(uT*6.3+ph*1.31+vH*4.0);
  vec4 mvPosition=modelViewMatrix*vec4(p,1.0); vF=abs(dot(normalize(normalMatrix*normal),normalize(-mvPosition.xyz)));
  gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
  const Fr=`uniform vec3 uFoot; uniform vec3 uMid; uniform vec3 uTip; varying float vH; varying float vF;
#include <fog_pars_fragment>
void main(){ vec3 c=mix(uFoot,uMid,smoothstep(0.05,0.5,vH)); c=mix(c,uTip,smoothstep(0.45,0.95,vH)); c*=0.8+0.32*vF;
  gl_FragColor=vec4(c,smoothstep(0.02,0.55,vF)*(1.0-smoothstep(0.6,1.0,vH))*smoothstep(0.0,0.12,vH));
#include <tonemapping_fragment>
#include <encodings_fragment>
#include <fog_fragment>
}`;
  const mk=(f,m,t)=>new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uFoot:{value:new THREE.Color(f)},uMid:{value:new THREE.Color(m)},uTip:{value:new THREE.Color(t)}}]),{uT:U.uT}),vertexShader:V,fragmentShader:Fr,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true});
  return {U,outer:mk(0xffc860,0xff7a22,0xb8320e),inner:mk(0xffe9b0,0xffc458,0xff8a2a),gasO:mk(0xd6ecff,0x5aa8ff,0x2a5cc8),gasI:mk(0xf0f8ff,0xa8d4ff,0x5aa8ff)}; })();
// the tongues and halo hang off the main flame, so they share its flicker, its size and whether it is lit""")
r("""function lanternTick(){ const n=nightAmount(); PAINTU.night.value=n;""",
"""function lanternTick(){ const n=nightAmount(); PAINTU.night.value=n; FLAME.U.uT.value=performance.now()*0.001;""")
r("""const a=q*1.2566+0.3, m=new THREE.Mesh(G.flame,q===4?FIREFX.core:FIREFX.tongue);""",
"""const a=q*1.2566+0.3, m=new THREE.Mesh(G.flame,q===4?FLAME.inner:FLAME.outer); m.renderOrder=q===4?2:1;""")
r("""  const f1=new THREE.Mesh(G.flame,flameMat), f2=new THREE.Mesh(G.flame,flameMat2), lamp=new THREE.Mesh(G.orb,lampMat);""",
"""  const f1=new THREE.Mesh(G.flame,FLAME.outer), f2=new THREE.Mesh(G.flame,FLAME.inner), lamp=new THREE.Mesh(G.orb,lampMat); f1.renderOrder=1; f2.renderOrder=2;""")
r("""s.flames[0].material=gas?gasMat:flameMat; s.flames[1].material=gas?gasMat2:flameMat2;""",
"""s.flames[0].material=gas?FLAME.gasO:FLAME.outer; s.flames[1].material=gas?FLAME.gasI:FLAME.inner;""")
# a camp's fire, and the fires of kilns, smelters and forges; a gas well's flame
r("""const f1=new THREE.Mesh(G.flame,flameMat); f1.position.y=0.55; g.add(f1); const f2=new THREE.Mesh(G.flame,flameMat2); f2.position.y=0.45;""",
"""const f1=new THREE.Mesh(G.flame,FLAME.outer); f1.position.y=0.55; f1.renderOrder=1; g.add(f1); const f2=new THREE.Mesh(G.flame,FLAME.inner); f2.renderOrder=2; f2.position.y=0.45;""")
r("""new THREE.Mesh(G.flame,flameMat)""", """new THREE.Mesh(G.flame,FLAME.outer)""", 3)
r("""new THREE.Mesh(G.flame,gasMat)""", """new THREE.Mesh(G.flame,FLAME.gasO)""")

# a realm's flag is cloth: it streams from its pole the way the wind blows (all of them one way, as the clouds drift),
# folds running along it from the pole to its free end and growing toward it, the end drooping a little; its light set
# by its folds (the slope of the cloth along its length tilts its face)
r("""let flagIM=null; const FLAG_MAX=3000, flagCol=new THREE.Color();""",
"""let flagIM=null; const FLAG_MAX=3000, flagCol=new THREE.Color();
const FLAGCLOTH=(()=>{ const geo=new THREE.PlaneGeometry(1.6,1.0,20,4); geo.translate(0.8,0,0);
  const U={uT:{value:0}}, mat=new THREE.MeshPhongMaterial({color:0xffffff,side:THREE.DoubleSide,shininess:3,specular:0x161616});
  mat.onBeforeCompile=sh=>{ sh.uniforms.uT=U.uT;
    sh.vertexShader='uniform float uT;\\n'+sh.vertexShader
      .replace('#include <beginnormal_vertex>',`float cX=clamp(position.x/1.6,0.0,1.0), cA=0.12*cX*(2.0-cX), cDA=0.12*(2.0-2.0*cX)/1.6;
#ifdef USE_INSTANCING
float cPh=instanceMatrix[3].x*0.37+instanceMatrix[3].z*0.29;
#else
float cPh=0.0;
#endif
float cW=uT*5.5-position.x*4.4+cPh, cW2=cW*1.9+position.y*2.2;
float cS=sin(cW)+0.35*sin(cW2), cD=cDA*cS+cA*(-4.4*cos(cW)-0.35*1.9*4.4*cos(cW2));
vec3 objectNormal=normalize(vec3(-cD,0.0,1.0));
#ifdef USE_TANGENT
vec3 objectTangent=vec3(tangent.xyz);
#endif`)
      .replace('#include <begin_vertex>','vec3 transformed=vec3(position); transformed.z+=cA*cS; transformed.y-=0.07*cX*cX;'); };
  return {geo,mat,U,yaw:0}; })();""")
r("""flagIM=new THREE.InstancedMesh(G.flag,new THREE.MeshPhongMaterial({color:0xffffff,side:THREE.DoubleSide,shininess:8}),FLAG_MAX);""",
"""flagIM=new THREE.InstancedMesh(FLAGCLOTH.geo,FLAGCLOTH.mat,FLAG_MAX);""")
r("""  const cx=camera.position.x, cz=camera.position.z; let n=0;
  for(const s of towers){ if(!s.flagDefs""",
"""  const cx=camera.position.x, cz=camera.position.z; let n=0; FLAGCLOTH.U.uT.value=t; FLAGCLOTH.yaw=Math.atan2(-Math.sin(windDir),Math.cos(windDir));   // (edits33) downwind
  for(const s of towers){ if(!s.flagDefs""")
r("""flagCol.set(F.color); const ry=Math.sin(t*2.2+s.x)*0.3;""",
"""flagCol.set(F.color); const ry=FLAGCLOTH.yaw+Math.sin(t*1.3+s.x)*0.12;""")
