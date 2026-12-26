// (edits145) FIRE. A fire was a cluster of seven turned shapes, each an egg of one soft colour: close to, a heap of glowing eggs.
// It is now a sheet that always faces you, on which three ragged tongues leap each in its own time, torn at their edges by the
// air that rises through them: pale gold at the wood, orange above, deep red where they break off. Two sheets to a fire (the
// second its heart), and the halo. Blended so that the picture knows it moves by itself (docs/edits.md, edits142).
// `FLAME.U.uT` is the clock it runs on (set in lanternTick)
const MOVBLEND={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor};
const FLAME=(()=>{ const U={uT:{value:0}};
  const V=`varying vec2 vQ; varying float vPh;
#include <fog_pars_vertex>
void main(){
  vec3 o=modelMatrix[3].xyz, d=normalize(cameraPosition-o), sd=normalize(vec3(viewMatrix[0][0],0.0001,viewMatrix[2][0])), cu=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  // it stands upright, and leans back from an eye high over it, so it is never seen edge on
  vec3 up=normalize(mix(vec3(0.0,1.0,0.0),cu,smoothstep(0.45,0.95,abs(d.y))));
  vQ=uv; vPh=fract(o.x*0.173+o.z*0.131+position.z)*19.0;
  vec4 mvPosition=viewMatrix*vec4(o+sd*position.x*length(modelMatrix[0].xyz)+up*position.y*length(modelMatrix[1].xyz),1.0);
  gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
  const Fr=`uniform vec3 uFoot,uMid,uTip; uniform float uT,uIn; varying vec2 vQ; varying float vPh;
#include <fog_pars_fragment>
float hq(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float nq(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hq(i),hq(i+vec2(1.0,0.0)),f.x),mix(hq(i+vec2(0.0,1.0)),hq(i+vec2(1.0,1.0)),f.x),f.y); }
void main(){
  float y=vQ.y, t=uT*(1.0+0.12*uIn), ph=vPh+uIn*5.3;
  // the whole of it leans and curls as the air takes it, more the higher
  float x=(vQ.x-0.5)*2.0-(nq(vec2(t*0.9+ph*3.1,ph))-0.5)*0.55*y-(nq(vec2(ph,y*2.6-t*2.3))-0.5)*0.62*y;
  float f=-1.0;
  for(int i=0;i<3;i++){ float fi=float(i), q=ph*3.0+fi*4.7, mid=1.0-abs(fi-1.0), hg=0.40+0.42*nq(vec2(t*(1.35+0.31*fi)+q,q))+0.2*mid, yy=y/hg,
      cx=(fi-1.0)*(0.40-0.26*min(yy,1.0))+(nq(vec2(t*0.8+q,3.0))-0.5)*0.16, w=(0.27+0.17*mid)*pow(max(1.0-yy,0.0),0.8)*(0.62+0.38*smoothstep(0.0,0.2,y));
    if(w>0.012) f=max(f,1.0-abs(x-cx)/w); }
  // the air tears its edges, in threads that climb
  float n=nq(vec2(x*3.6+ph,y*3.0-t*3.1))*0.62+nq(vec2(x*8.5-ph,y*6.0-t*5.2))*0.38;
  f+=(n-0.60)*(0.55+1.75*y);
  float a=smoothstep(0.0,0.13,f)*smoothstep(0.0,0.07,y)*(1.0-smoothstep(0.86,1.0,y))*(1.0-smoothstep(0.86,1.0,abs(vQ.x-0.5)*2.0)); if(a<0.004) discard;
  // hottest low down in the middle of a tongue, reddest at its edges and tips
  float h=clamp(f*1.05+0.16-y*0.72+uIn*0.22,0.0,1.0); vec3 c=mix(uTip,uMid,smoothstep(0.0,0.34,h)); c=mix(c,uFoot,smoothstep(0.34,0.92,h)); c*=0.9+0.3*n;
  // by the wood it is thin and half clear
  a*=0.55+0.45*smoothstep(0.02,0.24,y);
#ifdef USE_FOG
  float ff=smoothstep(fogNear,fogFar,fogDepth); c=mix(c,fogColor,ff);
#endif
  gl_FragColor=vec4(c*a,a*0.86);
}`;
  const mk=(f,m,t,i)=>new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uFoot:{value:new THREE.Color(f)},uMid:{value:new THREE.Color(m)},uTip:{value:new THREE.Color(t)},uIn:{value:i}}]),{uT:U.uT}),vertexShader:V,fragmentShader:Fr,side:THREE.DoubleSide,fog:true},MOVBLEND));
  const F={U,outer:mk(0xffc868,0xff8222,0xbe360a,0),inner:mk(0xffe298,0xffbc4a,0xff7e1c,1),gasO:mk(0xd6ecff,0x5aa8ff,0x2a5cc8,0),gasI:mk(0xf0f8ff,0xa8d4ff,0x5aa8ff,1)};
  for(const k of ['outer','inner']) F[k].uniforms.uFoot.value.multiplyScalar(1.12);   // (its heart is brighter than any lit thing: the glow takes it up)
  return F; })();
// the halo hangs off the main flame, so it shares its flicker, its size and whether it is lit
function fireTongues(f1){ const h=new THREE.Sprite(FIREFX.halo); h.scale.set(4.6,4.2,1); h.position.y=0.05; h.userData.halo=1; f1.add(h); }
// sparks that go up from the wood fires nearest you: where each is comes from the clock and its own number, worked out by the
// graphics chip, so the page only says where the fires are. One drawing for all of them
const EMBERS=(()=>{ const F=8, K=16, p=new Float32Array(F*K*3); for(let i=0;i<F*K;i++){ p[i*3]=(i/K)|0; p[i*3+1]=((i*0.61803)%1)*0.98+0.01; p[i*3+2]=i%K; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setDrawRange(0,0);
  const uF=Array.from({length:F},()=>new THREE.Vector4()), m=new THREE.ShaderMaterial(Object.assign({uniforms:{uT:FLAME.U.uT,uF:{value:uF},uW:{value:new THREE.Vector2()},uH:{value:720}},
    vertexShader:`uniform float uT,uH; uniform vec4 uF[8]; uniform vec2 uW; varying float vB; varying vec3 vC;
float h1(float n){ return fract(sin(n)*43758.5453); }
void main(){
  vec4 f=uF[int(position.x+0.5)]; float s=position.y, life=1.3+1.7*h1(s*91.7), c=uT/life+s*17.0, n=mod(floor(c),97.0), u=fract(c), r1=h1(s*53.1+n*1.7), r2=h1(s*71.3+n*2.3), r3=h1(s*37.9+n*3.1), a=r1*6.283, k=f.w;
  // it leaps off the wood, slows, and is carried about by the turning air
  float y=0.12+(1.1+1.9*r2)*(1.0-pow(1.0-u,1.7)), w=0.10+0.42*u;
  vec3 q=f.xyz+k*vec3(cos(a)*0.24*(1.0-0.5*u)+sin(uT*2.1+s*40.0)*w*0.6+sin(uT*5.3+s*90.0)*w*0.2+uW.x*u*u*0.8,y,sin(a)*0.24*(1.0-0.5*u)+cos(uT*1.8+s*60.0)*w*0.6+uW.y*u*u*0.8);
  vec4 mv=viewMatrix*vec4(q,1.0); float px=0.030*(1.0-0.5*u)*sqrt(k)*projectionMatrix[1][1]*uH*0.5/max(-mv.z,0.1);
  vB=step(0.3,r3)*smoothstep(0.0,0.05,u)*pow(1.0-u,0.7)*(0.68+0.32*sin(uT*21.0+s*99.0))*min(1.0,px/1.7)*(1.0-smoothstep(46.0,70.0,-mv.z))*smoothstep(0.4,1.2,-mv.z);
  gl_Position=vB<0.01?vec4(2.0,2.0,2.0,1.0):projectionMatrix*mv; gl_PointSize=clamp(px,1.7,uH*0.016);
  vC=mix(vec3(1.35,0.95,0.42),vec3(1.1,0.34,0.08),smoothstep(0.08,0.75,u));
}`,
    fragmentShader:`varying float vB; varying vec3 vC; void main(){ vec2 e=gl_PointCoord-0.5; float a=(1.0-smoothstep(0.3,1.0,dot(e,e)*4.0))*vB; if(a<0.01) discard; gl_FragColor=vec4(vC*a,a); }`},MOVBLEND));
  const P=new THREE.Points(g,m); P.frustumCulled=false; P.visible=false; P.renderOrder=3; P.onBeforeRender=r=>{ const t=r.getRenderTarget(); m.uniforms.uH.value=t?t.height:r.domElement.height; }; scene.add(P);
  return {F,K,g,m,P,uF,n:0}; })();
const _embP=new THREE.Vector3();
// `fires` nearest first (the lamps, torches and hearths among them throw none)
function embersTick(fires){ const E=EMBERS; let n=0; for(const s of fires){ if(n>=E.F) break; const f=s.flames&&s.flames[0]; if(!f||!f.visible||s.powered||!(s.type==='tower'||s.type==='campfire')) continue; if(Math.abs(s.x-camera.position.x)+Math.abs(s.z-camera.position.z)>90) break;
    f.getWorldPosition(_embP); E.uF[n++].set(_embP.x,_embP.y,_embP.z,s.type==='tower'?Math.sqrt(s.flameScale||1)*1.15:0.85); }
  E.n=n; E.P.visible=n>0; E.g.setDrawRange(0,n*E.K); const w=0.35+1.3*weather.amt; E.m.uniforms.uW.value.set(Math.cos(windDir)*w,Math.sin(windDir)*w); }
