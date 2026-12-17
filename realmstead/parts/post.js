// ================= the picture: light gathered, then developed like film (v201) =================
// the world is drawn with its full range of light; corners and creases are shaded, the edges are settled over a few
// frames, water is laid in with what it mirrors and what lies beneath it, bright things glow, and the whole is
// developed with a film's curve
const FXV=PV, qmat=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:FXV,fragmentShader:f,depthTest:false,depthWrite:false});
const LZ='uniform sampler2D tD; uniform vec4 P; float lz(vec2 uv){ float z=texture2D(tD,uv).x*2.0-1.0; return 2.0*P.z*P.w/(P.w+P.z-z*(P.w-P.z)); }\n';
const PU={value:new THREE.Vector4()};
const fxCopy=qmat({t:{value:null}},'uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor=texture2D(t,vUv); }');
const fxAO=qmat({tD:{value:null},P:PU,res:{value:new THREE.Vector2()},fr:{value:0}},LZ+`uniform vec2 res; uniform float fr; varying vec2 vUv;
vec3 vp(vec2 uv){ float z=lz(uv); return vec3((uv*2.0-1.0)/P.xy*z,-z); }
void main(){ vec3 p=vp(vUv); float z=-p.z; if(z>150.0){ gl_FragColor=vec4(1.0); return; } vec2 px=1.0/res;
 vec3 a=vp(vUv+vec2(px.x,0.0))-p, b=p-vp(vUv-vec2(px.x,0.0)), c=vp(vUv+vec2(0.0,px.y))-p, d=p-vp(vUv-vec2(0.0,px.y)); vec3 dx=abs(a.z)<abs(b.z)?a:b, dy=abs(c.z)<abs(d.z)?c:d, n=normalize(cross(dx,dy));
 vec2 t4=mod(floor(gl_FragCoord.xy),4.0); float nz=(mod(t4.x*5.0+t4.y*9.0+floor(t4.y*0.5)*3.0,16.0)+0.5)/16.0, R=1.5+z*0.018, rad=clamp(R*P.y*0.5/z,4.0*px.y,0.16), o=0.0;
 for(int i=0;i<12;i++){ float f=(float(i)+nz)/12.0, an=float(i)*2.399963+nz*6.2832; vec2 u=vUv+vec2(cos(an)*P.x/P.y,sin(an))*rad*(0.08+0.92*f*f); vec3 q=vp(u)-p; float l=length(q)+1e-4; o+=max(0.0,dot(n,q)/l-0.1-0.004*z)*(1.0-smoothstep(R*0.4,R*1.6,l)); }
 gl_FragColor=vec4(mix(clamp(1.0-o/12.0*2.6,0.0,1.0),1.0,smoothstep(80.0,150.0,z))); }`);
const fxAOB=qmat({t:{value:null},tD:{value:null},P:PU,res:{value:new THREE.Vector2()}},LZ+`uniform sampler2D t; uniform vec2 res; varying vec2 vUv; void main(){ float z=lz(vUv), a=0.0, w=0.0; for(int i=0;i<4;i++) for(int j=0;j<4;j++){ vec2 u=vUv+(vec2(float(i),float(j))-1.5)/res; float k=1.0/(0.02+abs(lz(u)-z)/(0.03*z+0.05)); k=min(k,20.0); a+=texture2D(t,u).x*k; w+=k; } gl_FragColor=vec4(a/w); }`);
const fxTAA=qmat({t:{value:null},h:{value:null},ao:{value:null},tD:{value:null},P:PU,res:{value:new THREE.Vector2()},iVP:{value:new THREE.Matrix4()},pVP:{value:new THREE.Matrix4()},jit:{value:new THREE.Vector2()},k:{value:0.1},aoK:{value:1}},LZ+`uniform sampler2D t,h,ao; uniform vec2 res,jit; uniform mat4 iVP,pVP; uniform float k,aoK; varying vec2 vUv;
vec3 enc(vec3 c){ return c/(1.0+max(c.r,max(c.g,c.b))*0.6); } vec3 dec(vec3 c){ return c/max(0.02,1.0-max(c.r,max(c.g,c.b))*0.6); }
vec3 hist(vec2 uv){ vec2 s=uv*res, c=floor(s-0.5)+0.5, f=s-c, w0=f*(-0.5+f*(1.0-0.5*f)), w1=1.0+f*f*(-2.5+1.5*f), w2=f*(0.5+f*(2.0-1.5*f)), w3=f*f*(-0.5+0.5*f), w12=w1+w2; vec2 p0=(c-1.0)/res, p3=(c+2.0)/res, p12=(c+w2/w12)/res;
 vec4 r=vec4(texture2D(h,vec2(p12.x,p0.y)).rgb,1.0)*w12.x*w0.y+vec4(texture2D(h,vec2(p0.x,p12.y)).rgb,1.0)*w0.x*w12.y+vec4(texture2D(h,p12).rgb,1.0)*w12.x*w12.y+vec4(texture2D(h,vec2(p3.x,p12.y)).rgb,1.0)*w3.x*w12.y+vec4(texture2D(h,vec2(p12.x,p3.y)).rgb,1.0)*w12.x*w3.y; return max(r.rgb/r.a,0.0); }
void main(){ vec2 px=1.0/res; vec3 m=vec3(0.0), v=vec3(0.0), c=vec3(0.0); float zb=1.0; vec2 ob=vec2(0.0);
 for(int i=0;i<9;i++){ vec2 o=vec2(float(i)-floor(float(i)/3.0)*3.0-1.0,floor(float(i)/3.0)-1.0); vec3 q=enc(texture2D(t,vUv+o*px).rgb); m+=q; v+=q*q; if(i==4) c=q; float d=texture2D(tD,vUv+o*px).x; if(d<zb){ zb=d; ob=o; } }
 m/=9.0; v=sqrt(max(v/9.0-m*m,0.0)); float z=lz(vUv), w=0.0,A=0.0; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.0:1.0,(i==0||i==2)?-1.0:1.0); A+=texture2D(ao,vUv+o*px).x; } A=mix(1.0,A*0.25,aoK); A=sqrt(A*0.92+0.08);
 vec4 wp=iVP*vec4((vUv+ob*px)*2.0-1.0,zb*2.0-1.0,1.0); wp/=wp.w; vec4 pc=pVP*wp; vec2 pu=pc.xy/pc.w*0.5+0.5-ob*px; float out1=step(0.0,pu.x)*step(0.0,pu.y)*step(pu.x,1.0)*step(pu.y,1.0);
 vec3 H=enc(hist(pu)); vec3 lo=(m-v*1.25)*A, hi=(m+v*1.25)*A, mid=(lo+hi)*0.5, e=(hi-lo)*0.5+1e-4, q=H-mid; vec3 aq=abs(q/e); float mq=max(aq.x,max(aq.y,aq.z)); if(mq>1.0) H=mid+q/mq;
 float mv=length((pu-vUv)*res), b=mix(1.0,clamp(k+mv*0.004,k,0.3),out1); gl_FragColor=vec4(dec(mix(H,c*A,b)),1.0); }`);
const fxDown=qmat({t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}},`uniform sampler2D t; uniform vec2 px; uniform float th; varying vec2 vUv; vec3 s(vec2 o){ vec3 c=texture2D(t,vUv+o*px).rgb; if(th>0.0){ c*=c; float l=max(c.r,max(c.g,c.b)); c*=max(0.0,l-th)/max(l,0.001); c=min(c,vec3(14.0)); } return c; }
void main(){ gl_FragColor=vec4((s(vec2(-1.0))+s(vec2(1.0,-1.0))+s(vec2(-1.0,1.0))+s(vec2(1.0)))*0.25,1.0); }`);
const fxUp=qmat({t:{value:null},u:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t,u; uniform vec2 px; varying vec2 vUv; void main(){ vec3 c=texture2D(u,vUv).rgb*4.0; c+=(texture2D(u,vUv+vec2(px.x,0.0)).rgb+texture2D(u,vUv-vec2(px.x,0.0)).rgb+texture2D(u,vUv+vec2(0.0,px.y)).rgb+texture2D(u,vUv-vec2(0.0,px.y)).rgb)*2.0; c+=texture2D(u,vUv+px).rgb+texture2D(u,vUv-px).rgb+texture2D(u,vUv+vec2(px.x,-px.y)).rgb+texture2D(u,vUv+vec2(-px.x,px.y)).rgb; gl_FragColor=vec4(texture2D(t,vUv).rgb+c/16.0*0.85,1.0); }`);
const postFinal=qmat({tColor:{value:null},tBloom:{value:null},tRay:{value:null},res:{value:new THREE.Vector2(1,1)},liftC:{value:new THREE.Color(0.8,0.87,1)},lift:{value:0.0},shadowTint:{value:new THREE.Color(1,1,1)},highTint:{value:new THREE.Color(1,1,1)},sat:{value:1.1},vig:{value:0.2},bloom:{value:0.1},rays:{value:0.4},sunPos:{value:new THREE.Vector2(0.5,0.5)},sunVis:{value:0},expo:{value:1},fr:{value:0}},
`uniform sampler2D tColor,tBloom,tRay; uniform vec2 res,sunPos; uniform vec3 liftC,shadowTint,highTint; uniform float lift,sat,vig,bloom,rays,sunVis,expo,fr; varying vec2 vUv;
vec3 aces(vec3 c){ c=vec3(dot(c,vec3(0.59719,0.35458,0.04823)),dot(c,vec3(0.07600,0.90834,0.01566)),dot(c,vec3(0.02840,0.13383,0.83777))); c=(c*(c+0.0245786)-0.000090537)/(c*(0.983729*c+0.4329510)+0.238081); return clamp(vec3(dot(c,vec3(1.60475,-0.53108,-0.07367)),dot(c,vec3(-0.10208,1.10813,-0.00605)),dot(c,vec3(-0.00327,-0.07276,1.07602))),0.0,1.0); }
void main(){ vec2 px=1.0/res; vec3 c=texture2D(tColor,vUv).rgb, n=texture2D(tColor,vUv+vec2(0.0,px.y)).rgb, s=texture2D(tColor,vUv-vec2(0.0,px.y)).rgb, e=texture2D(tColor,vUv+vec2(px.x,0.0)).rgb, w=texture2D(tColor,vUv-vec2(px.x,0.0)).rgb;
 vec3 lo=min(c,min(min(n,s),min(e,w))), hi=max(c,max(max(n,s),max(e,w))); c=clamp(c+(c*4.0-n-s-e-w)*0.2,lo,hi); c*=c;
 c=mix(c,texture2D(tBloom,vUv).rgb,bloom);
 if(sunVis>0.001){ vec2 dv=(sunPos-vUv)/18.0, uv=vUv+dv*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(0.0671,0.00584)))); vec3 a=vec3(0.0); for(int i=0;i<18;i++){ a+=max(texture2D(tRay,uv).rgb-0.9,0.0)*(1.0-float(i)/20.0); uv+=dv; } c+=min(a/18.0,vec3(3.0))*highTint*rays*sunVis; }
 c*=expo; float l=dot(c,vec3(0.28,0.62,0.10)); c=max(mix(vec3(l),c,sat),0.0); c*=mix(shadowTint,highTint,smoothstep(0.02,0.6,l)); c+=liftC*lift*(1.0-smoothstep(0.0,0.25,l));
 c=pow(aces(c),vec3(1.0/2.2)); c*=1.0-vig*smoothstep(0.42,0.95,distance(vUv,vec2(0.5))); c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+fr*3.1,vec2(0.06711056,0.00583715))))-0.5)/190.0;
 gl_FragColor=vec4(c,1.0); }`);
const postQuad=new THREE.Mesh(fxQuadGeo,postFinal); postQuad.frustumCulled=false;
const postScene=new THREE.Scene(); postScene.add(postQuad);
function postTargets(){
  const sz=renderer.getDrawingBufferSize(new THREE.Vector2()), W=Math.max(2,sz.x|0), H=Math.max(2,sz.y|0);
  if(POST.rt&&POST.W===W&&POST.H===H) return;
  for(const t of POST.all||[]) t.dispose(); POST.all=[];
  if(POST.hf===undefined) POST.hf=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float')?THREE.HalfFloatType:THREE.UnsignedByteType;
  const mk=(w,h,type,near)=>{ const t=new THREE.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{minFilter:near?THREE.NearestFilter:THREE.LinearFilter,magFilter:near?THREE.NearestFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:type||POST.hf,depthBuffer:false,stencilBuffer:false}); POST.all.push(t); return t; };
  POST.rt=new THREE.WebGLRenderTarget(W,H,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:POST.hf}); POST.rt.depthTexture=new THREE.DepthTexture(W,H); POST.rt.depthTexture.type=THREE.UnsignedIntType; POST.all.push(POST.rt); POST.depthOK=true;
  POST.w=mk(W,H); POST.h0=mk(W,H); POST.h1=mk(W,H); POST.ao0=mk(W/2,H/2,THREE.UnsignedByteType,true); POST.ao=mk(W/2,H/2,THREE.UnsignedByteType); POST.dn=[]; POST.up=[]; for(let i=0;i<6;i++){ const d=2<<i; POST.dn.push(mk(W/d,H/d)); POST.up.push(mk(W/d,H/d)); }
  POST.W=W; POST.H=H; POST.reset=true;
}
const _sunP=new THREE.Vector3(), _vp=new THREE.Matrix4(), _prevVP=new THREE.Matrix4(), _prevCam=new THREE.Vector3(1e9,0,0), HALT=[[0.5,0.333],[0.25,0.667],[0.75,0.111],[0.125,0.444],[0.625,0.778],[0.375,0.222],[0.875,0.556],[0.0625,0.889]];
function fxPass(m,to){ postQuad.material=m; renderer.setRenderTarget(to); renderer.render(postScene,postCam); }
function renderFrame(dl,dusk){
  water.visible=!POST.on; if(!POST.on){ renderer.setRenderTarget(null); renderer.render(scene,camera); return; }
  postTargets(); const N=POST.n=(POST.n||0)+1, taa=QUAL.lvl<3, PM=camera.projectionMatrix.elements, e8=PM[8], e9=PM[9]; TEXU.uFrame.value=N%64;
  camera.updateMatrixWorld(); _vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); if(_prevCam.distanceTo(camera.position)>12) POST.reset=true; _prevCam.copy(camera.position);
  if(taa){ const j=HALT[N%8]; PM[8]+=(j[0]-0.5)*2/POST.W; PM[9]+=(j[1]-0.5)*2/POST.H; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); }
  PU.value.set(PM[0],PM[5],camera.near,camera.far);
  renderer.setRenderTarget(POST.rt); renderer.render(scene,camera);
  let src=POST.rt;
  if(WATR.on){ fxCopy.uniforms.t.value=POST.rt.texture; fxPass(fxCopy,POST.w); const ac=renderer.autoClear; renderer.autoClear=false; const U=WATR.U; U.tS.value=POST.rt.texture; U.tD.value=POST.rt.depthTexture; U.res.value.set(POST.W,POST.H); U.VP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); U.ssr.value=QUAL.lvl>=2?0:1; renderer.setRenderTarget(POST.w); renderer.render(WATR.scene,camera); renderer.autoClear=ac; src=POST.w; }
  const ao=QUAL.lvl<2; if(ao){ fxAO.uniforms.tD.value=POST.rt.depthTexture; fxAO.uniforms.res.value.set(POST.ao.width,POST.ao.height); fxAO.uniforms.fr.value=N%64; fxPass(fxAO,POST.ao0); fxAOB.uniforms.t.value=POST.ao0.texture; fxAOB.uniforms.tD.value=POST.rt.depthTexture; fxAOB.uniforms.res.value.set(POST.ao.width,POST.ao.height); fxPass(fxAOB,POST.ao); }
  { const U=fxTAA.uniforms; U.t.value=src.texture; U.h.value=POST.h0.texture; U.ao.value=POST.ao.texture; U.aoK.value=ao?LOOK.ao:0; U.tD.value=POST.rt.depthTexture; U.res.value.set(POST.W,POST.H); U.iVP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).invert(); U.pVP.value.copy(_prevVP); U.k.value=POST.reset||!taa?1:0.085; POST.reset=false; fxPass(fxTAA,POST.h1); const q=POST.h0; POST.h0=POST.h1; POST.h1=q; }
  PM[8]=e8; PM[9]=e9; if(taa) camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); _prevVP.copy(_vp);
  let t=POST.h0; for(let i=0;i<6;i++){ fxDown.uniforms.t.value=t.texture; fxDown.uniforms.px.value.set(0.5/t.width,0.5/t.height).multiplyScalar(i?1:1); fxDown.uniforms.th.value=i?0:0.0001; fxPass(fxDown,POST.dn[i]); t=POST.dn[i]; }
  for(let i=4;i>=0;i--){ fxUp.uniforms.t.value=POST.dn[i].texture; fxUp.uniforms.u.value=t.texture; fxUp.uniforms.px.value.set(1/t.width,1/t.height); fxPass(fxUp,POST.up[i]); t=POST.up[i]; }
  const U=postFinal.uniforms, L=LOOK; U.tColor.value=POST.h0.texture; U.tBloom.value=POST.up[0].texture; U.tRay.value=POST.dn[2].texture; U.res.value.set(POST.W,POST.H); U.fr.value=N%32;
  U.highTint.value.setRGB(lerp(0.9,L.hiT[0],dl)+dusk*0.08,lerp(0.96,L.hiT[1],dl),lerp(1.12,L.hiT[2],dl)-dusk*0.1); U.shadowTint.value.setRGB(lerp(0.82,L.shT[0],dl),lerp(0.92,L.shT[1],dl),lerp(1.2,L.shT[2],dl));
  U.sat.value=lerp(0.92,SB.s===3?L.sat*0.95:L.sat,dl); U.bloom.value=L.bloom*lerp(1.5,1,dl)*(1+dusk*0.4); U.rays.value=L.rays*(1+dusk*0.5); U.lift.value=L.lift; U.liftC.value.setRGB(0.5,0.65,1); U.expo.value=L.expo*lerp(L.nExpo,1,dl)*(1+0.28*(INDOOR_K||0)*dl);
  _sunP.copy(sunDirV).multiplyScalar(400).add(camera.position).project(camera); const onS=_sunP.z<1&&Math.abs(_sunP.x)<1.4&&Math.abs(_sunP.y)<1.4; U.sunPos.value.set(_sunP.x*0.5+0.5,_sunP.y*0.5+0.5); U.sunVis.value=onS?smooth(-0.05,0.2,sunElev())*(1-weather.amt)*(1-smooth(1,1.4,Math.max(Math.abs(_sunP.x),Math.abs(_sunP.y)))):0;
  fxPass(postFinal,null);
}
