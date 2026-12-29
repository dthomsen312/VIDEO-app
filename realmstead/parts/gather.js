// ================= the picture gathered at less cost (edits173) =================
// `fxTAA` worked out for every dot of the canvas what holds for every dot of the drawn picture alike: the mean of the nine round it and how far they lie apart,
// the nearest thing among them, how that moved, whether it moves by itself. A laptop's canvas has three to five dots to each drawn one, and there this was a
// third of a whole frame. Now `fxSum` writes it down once a drawn dot, in 64 bits, and `fxGather`, for each dot of the canvas, reads that, this frame's
// dots nearest it (the weight of their nearness is one along by one across, so four are one read between them), and what was gathered before: one read where nothing
// moved, five where the view did. The nine are read again only where something moves by itself. Where the canvas has hardly more dots than the picture (under 1.35 a
// side) more than four count, and `fxTAA` gathers as before.
// a: how it moved, in dots of the canvas (two halves of 13 bits); bits 26, 27 what it is: 0 a still thing, 1 your own shadow on it, 2 one that moves by itself, 3 you.
// How far the nine lie apart (6 bits a colour, each step an eighth more), and where their mean lies from the middle one, measured by that (6 bits a colour)
const GATHER_V=`const float V0=0.0004, VK=0.1635;`;
const fxSum=new THREE.ShaderMaterial({uniforms:{t:{value:null},tD:fxTAA.uniforms.tD,res:fxTAA.uniforms.res,outR:fxTAA.uniforms.outR,jit:fxTAA.uniforms.jit,iVP:fxTAA.uniforms.iVP,pVP:fxTAA.uniforms.pVP,lens:fxTAA.uniforms.lens,lensV:fxTAA.uniforms.lensV,shP:fxTAA.uniforms.shP,shD:fxTAA.uniforms.shD},
  vertexShader:PV,depthTest:false,depthWrite:false,glslVersion:THREE.GLSL3,fragmentShader:GATHER_V+`uniform highp sampler2D t,tD; uniform vec4 shP; uniform vec3 shD; uniform vec2 res,outR,jit,lensV; uniform mat4 iVP,pVP; uniform float lens; out highp uvec2 o;
void main(){ ivec2 c=ivec2(gl_FragCoord.xy), top=ivec2(res)-1, cb=c; vec3 m=vec3(0.0), v=vec3(0.0), q0=vec3(0.0); float zb=2.0, am=1.0, ab=1.0;
 for(int j=-1;j<2;j++) for(int i=-1;i<2;i++){ ivec2 a=c+ivec2(i,j), p=clamp(a,ivec2(0),top); vec4 q=texelFetch(t,p,0); if(i==0&&j==0) q0=q.rgb; m+=q.rgb; v+=q.rgb*q.rgb; am=min(am,q.a); float z=texelFetch(tD,p,0).x; if(z<zb){ zb=z; cb=a; ab=q.a; } }
 m/=9.0; v=sqrt(max(v/9.0-m*m,0.0)); vec2 px=1.0/res, at=vec2(cb)+0.5;
 vec4 wp=iVP*vec4(at*px*2.0-1.0,zb*2.0-1.0,1.0); wp/=wp.w; vec4 pc=pVP*wp; float own=step(0.12,ab)*step(ab,0.5); vec2 mv=((pc.xy/pc.w*0.5+0.5-(at+jit)*px)*(1.0-own)+lensV*step(0.3,ab)*step(ab,0.45))*outR;
 vec2 zx=shP.xz-wp.xz; float zt=dot(zx,shD.xz)/(dot(shD.xz,shD.xz)+1e-4), sh=step(0.0,zt)*smoothstep(shP.w*1.6,shP.w,length(zx-shD.xz*zt))*step(wp.y+shD.y*zt,shP.y+shP.w+1.95)*smoothstep(0.1,0.6,length(mv));
 float now=(1.0-smoothstep(0.5,0.9,am))*(1.0-lens*step(0.3,am)*step(am,0.45)); uint k=now>0.5?(own>0.5?3u:2u):sh>0.5?1u:0u;
 vec3 lv=clamp(floor(log2(max(v,vec3(1e-7))/V0)/VK+0.5),0.0,63.0), dv=V0*exp2(lv*VK)*vec3(greaterThan(lv,vec3(0.5))); uvec3 V=uvec3(lv), D=uvec3(clamp(floor((m-q0)/max(dv,vec3(1e-5))*(31.0/3.0)+31.5),0.0,62.0));
 uint h=packHalf2x16(clamp(mv,-4000.0,4000.0)), x=((h&0xffffu)+4u)>>3, y=((h>>16)+4u)>>3; o=uvec2(x|(y<<13)|(k<<26)|((D.z>>2)<<28),V.x|(V.y<<6)|(V.z<<12)|(D.x<<18)|(D.y<<24)|((D.z&3u)<<30)); }`});
const fxGather=new THREE.ShaderMaterial({uniforms:{t:{value:null},s:{value:null},h:fxTAA.uniforms.h,res:fxTAA.uniforms.res,outR:fxTAA.uniforms.outR,jit:fxTAA.uniforms.jit,k:fxTAA.uniforms.k,still:fxTAA.uniforms.still},
  vertexShader:PV,depthTest:false,depthWrite:false,glslVersion:THREE.GLSL3,fragmentShader:GATHER_V+`uniform sampler2D t; uniform highp usampler2D s; uniform highp sampler2D h; uniform vec2 res,outR,jit; uniform float k,still; in vec2 vUv; out vec4 o;
void main(){ vec2 ip=vUv*res-jit, c0=floor(ip)+0.5, d0=c0-ip, rt=outR/res; ivec2 ic=clamp(ivec2(floor(ip)),ivec2(0),ivec2(res)-1); uvec2 S=texelFetch(s,ic,0).xy;
 vec2 mv=unpackHalf2x16(((S.x&0x1fffu)<<3)|((S.x&0x3ffe000u)<<6)); uint kind=(S.x>>26)&3u; float ml=length(mv);
 vec3 lv=vec3(float(S.y&63u),float((S.y>>6)&63u),float((S.y>>12)&63u)), v=V0*exp2(lv*VK)*vec3(greaterThan(lv,vec3(0.5))), m=texelFetch(t,ic,0).rgb+(vec3(float((S.y>>18)&63u),float((S.y>>24)&63u),float((S.y>>30)|((S.x>>28)<<2)))-31.0)*(3.0/31.0)*v;
 // this frame's dots about it, the nearer the more: two weights along by two across, taken in one read
 vec2 q0=d0*rt, q1=(1.0-abs(d0))*rt, a0=exp(-2.29*q0*q0), a1=exp(-2.29*q1*q1); vec3 c=texture(t,(c0-sign(d0)*a1/(a0+a1))/res).rgb; float near=a0.x*a0.y;
 // what was gathered: as it lies where nothing moved, else a smooth curve through the sixteen dots round where it was
 vec3 H; float was, in1=1.0;
 if(ml<0.01){ vec4 r=texelFetch(h,ivec2(gl_FragCoord.xy),0); H=r.rgb; was=1.0-r.a; }
 else { vec2 p=vUv*outR+mv, g=floor(p-0.5)+0.5, f=p-g, w0=f*(-0.5+f*(1.0-0.5*f)), w1=1.0+f*f*(-2.5+1.5*f), w2=f*(0.5+f*(2.0-1.5*f)), w3=f*f*(-0.5+0.5*f), w12=w1+w2, i=1.0/outR, p0=(g-1.0)*i, p3=(g+2.0)*i, p12=(g+w2/w12)*i; in1=step(0.0,p.x)*step(0.0,p.y)*step(p.x,outR.x)*step(p.y,outR.y);
  vec4 r=texture(h,p12); was=1.0-r.a; vec4 u=vec4(r.rgb,1.0)*w12.x*w12.y+vec4(texture(h,vec2(p12.x,p0.y)).rgb,1.0)*w12.x*w0.y+vec4(texture(h,vec2(p0.x,p12.y)).rgb,1.0)*w0.x*w12.y+vec4(texture(h,vec2(p3.x,p12.y)).rgb,1.0)*w3.x*w12.y+vec4(texture(h,vec2(p12.x,p3.y)).rgb,1.0)*w12.x*w3.y; H=clamp(u.rgb/u.a,0.0,1.0); }
 vec3 e=v*mix(1.25,1.75,still)+0.004, q=H-m, aq=abs(q/e); float mq=max(aq.x,max(aq.y,aq.z)); if(mq>1.0) H=mix(H,m+q/mq,mix(1.0,0.5,still));
 float now=kind>1u?1.0:0.0, mo=max(now,was)*in1;
 // where a thing moves by itself this frame counts for most, its nine dots laid out evenly
 if(mo>0.02){ vec3 cs=vec3(0.0); float W=0.0; for(int j=-1;j<2;j++) for(int i=-1;i<2;i++){ vec2 a=d0+vec2(i,j); float w=exp(-2.29*dot(a,a)); cs+=texelFetch(t,clamp(ic+ivec2(i,j),ivec2(0),ivec2(res)-1),0).rgb*w; W+=w; } c=mix(c,cs/W,mo); }
 float b=k>0.9?1.0:mix(1.0,mix(mix(clamp(k+ml*0.004,k,0.35)*mix(0.12,1.0,near),0.6,kind==1u?1.0:0.0),kind==3u?0.55:0.75,mo),in1); if(k>0.9) was=0.0; o=vec4(mix(H,c,b),1.0-max(now,was-0.34)); }`});
// both, or the one: POST.s holds what fxSum writes (made with the other pictures, postTargets)
function gatherPass(){ const T=fxTAA.uniforms; T.h.value=POST.h0.texture; T.tD.value=POST.rt.depthTexture; T.res.value.set(POST.W,POST.H); T.outR.value.set(POST.gW,POST.gH); POST.reset=false;
  if(!POST.s){ T.t.value=POST.ldr.texture; fxPass(fxTAA,POST.h1); return; }
  const gl=renderer.getContext(), ac=renderer.autoClear; fxSum.uniforms.t.value=fxGather.uniforms.t.value=POST.ldr.texture; fxGather.uniforms.s.value=POST.s.texture;
  renderer.setRenderTarget(POST.s); gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.COLOR_ATTACHMENT0]); renderer.autoClear=false; fxPass(fxSum,POST.s); renderer.autoClear=ac;   // (a picture of whole numbers is not cleared as others are)
  fxPass(fxGather,POST.h1); }
// what fxSum writes into, where the canvas has enough dots more than the picture; none on a card of the old kind
function gatherTarget(W,H){ if(!POST.gather||!renderer.capabilities.isWebGL2||renderer.domElement.width<W*1.35) return null;
  const t=new THREE.WebGLRenderTarget(W,H,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGIntegerFormat,type:THREE.UnsignedIntType,depthBuffer:false,stencilBuffer:false}); t.texture.internalFormat='RG32UI'; t.texture.generateMipmaps=false; POST.all.push(t); return t; }
