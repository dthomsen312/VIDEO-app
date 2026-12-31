// ================= rain and snow (edits217) =================
// (the owner's pictures and recording of 31 December: rain stood in the air as white balls, inside rooms too) It was 1,800 round dots ten centimetres across, moved by hand
// every frame. Now each drop is a thin streak, as long as it falls while a shutter is open and slanted as the wind and your own ride have it; snow is small flakes. They
// are worked out by the graphics card from the clock alone and laid on the finished picture, on the canvas's own dots, before or behind what the drawn picture's depth
// tells. A small map of what lies over the places round you (RAINM) keeps rooms dry and tells where a drop bursts: on paving and earth, in rings on water.
// RAIN.wet: how wet the land is; it darkens in the rain and dries after it (TEXU.uWet).
const RAIN={N:4400,S:620,on:true,wet:-1,t:0,off:new THREE.Vector4(),vel:new THREE.Vector3(),was:new THREE.Vector3(1e9,0,0),sc:new THREE.Scene(),drops:null,burst:null,shown:false};
const RAINM={n:64,c:0.75,cx:1e9,cz:1e9,a:[new Float32Array(16384),new Float32Array(16384)],k:0,tex:null,job:null,t:0};
const RAIN_U={tPl:{value:null},tTop:{value:null},uC:{value:new THREE.Vector3()},uV:{value:new THREE.Vector3()},uOff:{value:RAIN.off},uK:{value:new THREE.Vector4(1,0,0,0.026)},uTop:{value:new THREE.Vector4(0,0,1,0)},uRes:{value:new THREE.Vector2(1,1)},uJit:{value:new THREE.Vector2()},uPl:{value:new THREE.Vector4(0.1,1000,0,0)},uCol:{value:new THREE.Color(1,1,1)},uIn:{value:0}};
const RAIN_VS=`attribute vec4 aS; uniform vec3 uC,uV; uniform vec4 uOff,uK,uTop; uniform vec2 uRes; uniform float uIn; uniform highp sampler2D tTop; varying vec3 vQ; varying float vA,vZ;
vec4 over(vec2 w){ vec2 u=(w-uTop.xy)*uTop.z+0.5; return uTop.w>0.5&&u.x>0.0&&u.y>0.0&&u.x<1.0&&u.y<1.0?texture2D(tTop,u):vec4(-1e4,-1e4,0.0,0.0); }
`;
const RAIN_FS=`uniform highp sampler2D tPl; uniform vec4 uPl; uniform vec2 uRes,uJit; uniform vec3 uCol; varying vec3 vQ; varying float vA,vZ;
void main(){ if(uPl.z>0.5){ float z=texture2D(tPl,gl_FragCoord.xy/uRes+uJit).x*2.0-1.0, e=2.0*uPl.x*uPl.y/(uPl.y+uPl.x-z*(uPl.y-uPl.x)); if(vZ>e+SLACK) discard; }
	float a; SHAPE a*=vA; if(a<0.004) discard; gl_FragColor=vec4(uCol,a); }`;
{ const seeds=(n,g)=>{ const a=new Float32Array(n*4), rn=mulberry(217); for(let i=0;i<n*4;i++) a[i]=rn(); g.setAttribute('aS',new THREE.InstancedBufferAttribute(a,4)); g.instanceCount=n; return g; };
  const mesh=(g,vs,shape,slack,order)=>{ const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:RAIN_U,vertexShader:RAIN_VS+vs,fragmentShader:RAIN_FS.replace('SHAPE',shape).replace('SLACK',slack),transparent:true,depthWrite:false,side:THREE.DoubleSide})); m.frustumCulled=false; m.renderOrder=order; m.visible=false; RAIN.sc.add(m); return m; };
  const q=new THREE.InstancedBufferGeometry(); q.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)); q.setIndex([0,1,2,0,2,3]);
  // three boxes of drops round the lens, each twice as wide as the last; a drop goes on in the world while you move and comes in again on the far side
  RAIN.drops=mesh(seeds(RAIN.N,q),`void main(){ float r=fract(aS.w*57.31), sc=aS.w<0.5?1.0:aS.w<0.8?2.0:4.0; vec3 B=vec3(11.0,9.0,11.0)*sc, p=aS.xyz*B+vec3(uOff.x,-(r<0.5?uOff.y:uOff.w),uOff.z); gl_Position=vec4(2.0,2.0,2.0,1.0); vQ=vec3(0.0); vA=0.0; vZ=0.0;
	if(uK.y>0.5){ float a=uK.z*(0.7+r)+aS.x*40.0; p.xz+=vec2(sin(a),cos(a*0.83+1.7))*(0.12+0.25*aS.z); }
	p=mod(p-uC,B)-0.5*B; float d=length(p), fade=1.0-smoothstep(0.34,0.5,length(p.xz)/B.x), f=projectionMatrix[1][1]*uRes.y*0.5; if(fade<0.01||uC.y+p.y<over(uC.xz+p.xz).r||(uIn>0.5&&d<9.0)) return;
	vec3 a=mat3(viewMatrix)*p; if(-a.z<0.3) return;
	if(uK.y>0.5){ float s=0.0085*sqrt(sc)*(0.7+0.7*r)*f/-a.z, w=max(s,1.0); vQ=vec3(position.x,position.y*2.0-1.0,1.0); vZ=-a.z; vA=0.95*fade*smoothstep(0.3,1.2,-a.z)*min(1.0,s*s/(w*w)*1.6); gl_Position=projectionMatrix*vec4(a,1.0); gl_Position.xy+=vQ.xy*w*2.0/uRes*gl_Position.w; return; }
	vec3 b=mat3(viewMatrix)*(p-vec3(uV.x,uV.y-(r<0.5?8.6:10.2),uV.z)*uK.w*(0.85+0.15*sc)); if(-b.z<0.3) return; vec4 A=projectionMatrix*vec4(a,1.0), C=projectionMatrix*vec4(b,1.0); vec2 l=(C.xy/C.w-A.xy/A.w)*uRes; l/=max(length(l),1e-3);
	float t=position.y, z=-mix(a.z,b.z,t), w=0.0030*pow(sc,0.7)*f/z, h=max(w,1.25)*0.5+0.4; vQ=vec3(position.x,t,0.0); vZ=z; vA=0.42*fade*smoothstep(0.3,1.6,-a.z)*pow(min(1.0,w/1.25),0.7); gl_Position=mix(A,C,t); gl_Position.xy+=vec2(-l.y,l.x)*position.x*h*2.0/uRes*gl_Position.w; }`,
    'if(vQ.z>0.5) a=1.0-smoothstep(0.35,1.0,length(vQ.xy)); else a=(1.0-smoothstep(0.35,1.0,abs(vQ.x)))*smoothstep(0.0,0.15,vQ.y)*(1.0-smoothstep(0.4,1.0,vQ.y));','0.02',8);
  // where drops burst: a ring lying on the place and three beads thrown up from it
  const s=new THREE.InstancedBufferGeometry(); s.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0,-1,-1,1,1,-1,1,1,1,1,-1,1,1]),3)); s.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
  RAIN.burst=mesh(seeds(RAIN.S,s),`void main(){ gl_Position=vec4(2.0,2.0,2.0,1.0); vQ=vec3(0.0); vA=0.0; vZ=0.0; float k=uK.z/(0.45+0.2*aS.w)+aS.z*9.0, n=mod(floor(k),977.0), f=fract(k), e=min(1.0,f*2.3); vec2 h=fract(sin(vec2(dot(vec2(n,aS.x*91.7),vec2(12.9898,78.233)),dot(vec2(n,aS.y*63.1),vec2(39.346,11.135))))*4375.5453);
	vec2 q=mod(h*15.0-uC.xz,15.0)-7.5, w=uC.xz+q; vec4 o=over(w); if(o.g<-900.0||o.b<=0.0) return; vec2 g=w/0.75-0.5, i=floor(g), j=g-i; float a0=over((i+0.5)*0.75).g, a1=over((i+vec2(1.5,0.5))*0.75).g, a2=over((i+vec2(0.5,1.5))*0.75).g, a3=over((i+1.5)*0.75).g, y=o.g; if(min(min(a0,a1),min(a2,a3))>-900.0) y=mix(mix(a0,a1,j.x),mix(a2,a3,j.x),j.y);
	bool wt=o.b>0.95; vec3 p=vec3(q.x,y-uC.y,q.y); float R=wt?mix(0.01,0.17,sqrt(f)):mix(0.008,0.045,sqrt(e));
	if(position.z<0.5){ p+=vec3(position.x*R,0.012,position.y*R); vA=(wt?0.55*(1.0-f):0.4*(1.0-e))*o.b; } else { p+=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*position.x*0.034; p.y+=(position.y*0.5+0.5)*0.055; vA=(1.0-e)*0.9*o.b; }
	vec3 v=mat3(viewMatrix)*p; if(-v.z<0.4||vA<0.01) { vA=0.0; return; } vA*=1.0-smoothstep(5.5,7.4,length(q)); vQ=vec3(position.xy,position.z<0.5?0.0:0.1+e); vZ=-v.z; gl_Position=projectionMatrix*vec4(v,1.0); }`,
    `if(vQ.z<0.05){ float d=length(vQ.xy); a=smoothstep(0.55,0.78,d)*(1.0-smoothstep(0.86,1.0,d)); } else { float e=vQ.z-0.1; a=(1.0-e)*(1.0-smoothstep(0.08,0.4,abs(vQ.x)))*(1.0-smoothstep(-1.0,-0.5,vQ.y)); for(int i=0;i<3;i++){ float s=float(i)-1.0; vec2 c=vec2(s*0.8*e,-0.9+(1.7-0.6*abs(s))*4.0*e*(1.0-e)); a=max(a,1.0-smoothstep(0.09,0.2,length(vQ.xy-c))); } }`,'0.05+0.004*vZ*vZ',9);
  RAINM.tex=new THREE.DataTexture(RAINM.a[0],RAINM.n,RAINM.n,THREE.RGBAFormat,THREE.FloatType); RAIN_U.tTop.value=RAINM.tex; }

// ---- what is over the places round you: how high the dry reaches (r), where a drop bursts (g) and how much one sees of it (b: 1 water) ----
function* rainMapGen(cx,cz,A){ const M=RAINM, n=M.n, c=M.c, x0=cx-n*c/2, z0=cz-n*c/2, H=n*c/2+14, L=[], near=(x,z,r)=>Math.abs(x-cx)<H+r&&Math.abs(z-cz)<H+r;
  // homes, shops, halls and inns: as high as the roof is over each place
  const home=h=>{ if(!near(h.x,h.z,h.w)) return; const j=homeJet(h), G=h.kind==='guild', own=G||h.kind==='house', hx=h.w/2+j+0.42, hz=h.d/2+j+0.42, e=h.y+(own?homeEaves(h)+0.1:RAIN_TOP[h.kind]||9), rh=own?hidRoof(h).rh:0, co=Math.cos(h.ry), si=Math.sin(h.ry); L.push([h.x,h.z,Math.hypot(hx,hz),(dx,dz)=>{ const u=dx*co-dz*si, v=dx*si+dz*co; return Math.abs(u)<hx&&Math.abs(v)<hz?e+rh*(1-(G?Math.abs(u)/hx:Math.abs(v)/hz)):-1e4; }]);
    const W=h.kind==='house'&&h.wing&&wingOf(h); if(W){ const mx=(W.x0+W.x1)/2, mz=(W.z0+W.z1)/2, wx=(W.x1-W.x0)/2+0.3, wz=(W.z1-W.z0)/2+0.4; L.push([h.x,h.z,Math.hypot(mx,mz)+Math.hypot(wx,wz),(dx,dz)=>{ const u=dx*co-dz*si, v=dx*si+dz*co; return Math.abs(u-mx)<wx&&Math.abs(v-mz)<wz?h.y+4.2:-1e4; }]); } };
  for(const C of CITIES) if(near(C.x,C.z,C.R+10)) for(const h of C.houses) home(h); for(const h of builtHomes(cx,cz,H)) home(h); yield;
  // castles room by room; what stands of your own and others' with a roof to see through
  for(const t of towers) if(t.plan&&near(t.x,t.z,90)) for(const r of Object.values(t.plan.rooms)){ if(r.out) continue; const y=t.y+r.y1+0.5; if(r.round){ const q=(r.ri+0.5)**2; L.push([t.x+r.x,t.z+r.z,r.ri+0.5,(dx,dz)=>dx*dx+dz*dz<q?y:-1e4]); } else { const hx=(r.x1-r.x0)/2+0.3, hz=(r.z1-r.z0)/2+0.3; L.push([t.x+(r.x0+r.x1)/2,t.z+(r.z0+r.z1)/2,Math.hypot(hx,hz),(dx,dz)=>Math.abs(dx)<hx&&Math.abs(dz)<hz?y:-1e4]); } }
  for(const s of structs) if(s.inner&&near(s.x,s.z,12)){ const I=s.inner, co=Math.cos(s.ry||0), si=Math.sin(s.ry||0), y=(s.y===undefined?groundAt(s.x,s.z):s.y)+4.5; L.push([s.x,s.z,Math.hypot(I.hx+Math.abs(I.ox||0),I.hz+Math.abs(I.oz||0))+0.6,(dx,dz)=>Math.abs(dx*co-dz*si-(I.ox||0))<I.hx+0.35&&Math.abs(dx*si+dz*co-(I.oz||0))<I.hz+0.35?y:-1e4]); } yield;
  for(let i=0;i<n*n;i++){ A[i*4]=A[i*4+1]=-1e4; A[i*4+2]=A[i*4+3]=0; }
  for(const [x,z,r,f] of L){ const i0=Math.max(0,Math.floor((x-r-x0)/c)), i1=Math.min(n-1,Math.ceil((x+r-x0)/c)), j0=Math.max(0,Math.floor((z-r-z0)/c)), j1=Math.min(n-1,Math.ceil((z+r-z0)/c)); if(i0>i1||j0>j1) continue; for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const y=f(x0+(i+0.5)*c-x,z0+(j+0.5)*c-z), o=(j*n+i)*4; if(y>A[o]) A[o]=y; } yield; }
  const ice=frozen(); for(let j=n/4;j<n*3/4;j++){ for(let i=n/4;i<n*3/4;i++){ const o=(j*n+i)*4; if(A[o]>-9e3) continue; const x=x0+(i+0.5)*c, z=z0+(j+0.5)*c, g=groundAt(x,z), d=deckAt(x,z); if(d>g){ A[o+1]=d; A[o+2]=0.7; continue; } if(g<-0.04&&waterHere(x,-0.02,z)){ A[o+1]=0; A[o+2]=ice?0:1; continue; } const C=cityOf(x,z,2); A[o+1]=g; A[o+2]=C&&paveOne(C,x,z)||onRoad(x,z,-0.4)?0.75:0.22; } yield; } }
// begun anew when you have gone some way, or a while has passed; a little of it a frame
function rainMap(ms){ const M=RAINM, now=performance.now(), X=camera.position.x, Z=camera.position.z; if(!M.job){ if(Math.abs(X-M.cx)+Math.abs(Z-M.cz)<4.5&&now-M.t<5000) return; const v=RAIN.vel, c=M.c, to=q=>Math.round(q/c)*c; M.nx=to(X+clamp(v.x*0.5,-7,7)); M.nz=to(Z+clamp(v.z*0.5,-7,7)); M.job=rainMapGen(M.nx,M.nz,M.a[1-M.k]); }
  let r; do r=M.job.next(); while(!r.done&&performance.now()-now<ms); if(!r.done) return; M.job=null; M.k=1-M.k; M.cx=M.nx; M.cz=M.nz; M.t=now; M.tex.image.data=M.a[M.k]; M.tex.needsUpdate=true; RAIN_U.uTop.value.set(M.cx,M.cz,1/(M.n*M.c),1); }
const RAIN_TOP={cathedral:24,markethall:9,chapel:10,smithy:6,castle:0};
const rainOver=(x,z)=>{ const M=RAINM, i=Math.floor((x-M.cx)/M.c+M.n/2), j=Math.floor((z-M.cz)/M.c+M.n/2); return i<0||j<0||i>=M.n||j>=M.n?-1e4:M.a[M.k][(j*M.n+i)*4]; };

function rainTick(dt){ const R=RAIN, U=RAIN_U, wa=weather.amt, snow=weather.kind==='snow'||weather.kind==='clear'&&SB.w>0.3, C=camera.position, show=R.on&&wa>0.02&&!(player&&player.under);
  if(R.wet<0) R.wet=weather.kind==='rain'?wa:0; R.wet=clamp(R.wet+(weather.kind==='rain'?dt*wa/22:-dt/75),0,1); TEXU.uWet.value=R.wet*(1-SB.w);
  // (how fast the lens itself goes; a jump of it, a door or a new place, is none)
  { const v=R.vel, k=dt>0?1/dt:0, x=(C.x-R.was.x)*k, y=(C.y-R.was.y)*k, z=(C.z-R.was.z)*k, far=Math.hypot(x,y,z)>45, e=Math.min(1,dt*9); if(dt>0){ v.x=lerp(v.x,far?0:x,e); v.y=lerp(v.y,far?0:y,e); v.z=lerp(v.z,far?0:z,e); R.was.copy(C); } }
  R.drops.visible=show; R.burst.visible=show&&!snow; R.shown=show; if(!show) return;
  const par=POST.on?R.sc:scene; for(const m of [R.drops,R.burst]) if(m.parent!==par){ par.add(m); m.material.depthTest=!POST.on; m.material.needsUpdate=true; }
  R.t=(R.t+dt)%3600; const w=snow?0.9:2.6, wx=Math.cos(windDir)*w, wz=Math.sin(windDir)*w, o=R.off, wrap=(v,m)=>((v%m)+m)%m; o.x=wrap(o.x+wx*dt,44); o.z=wrap(o.z+wz*dt,44); o.y=wrap(o.y+(snow?1.15:8.6)*dt,36); o.w=wrap(o.w+(snow?1.6:10.2)*dt,36);
  U.uPl.value.z=POST.on?1:0; U.uC.value.copy(C); U.uV.value.set(wx-R.vel.x,-R.vel.y,wz-R.vel.z); U.uK.value.set(wa,snow?1:0,R.t,0.026); U.uIn.value=player&&player.indoors&&rainOver(C.x,C.z)<C.y?1:0;
  const nt=nightAmount(), c=U.uCol.value; if(snow) c.setRGB(lerp(0.95,0.52,nt),lerp(0.96,0.57,nt),lerp(0.99,0.66,nt)); else c.setRGB(lerp(0.80,0.40,nt),lerp(0.84,0.45,nt),lerp(0.88,0.53,nt));
  R.drops.geometry.instanceCount=Math.max(1,Math.floor(R.N*wa)); R.burst.geometry.instanceCount=Math.max(1,Math.floor(R.S*wa)); rainMap(jobMs(0.45,0.12)); }
// on the finished picture, as the names over the shops are
function rainLay(){ const U=RAIN_U, D=renderer.domElement, j=POST.gather?fxTAA.uniforms.jit.value:null, ac=renderer.autoClear; U.tPl.value=POST.rt.depthTexture; U.uPl.value.set(camera.near,camera.far,1,0); U.uRes.value.set(D.width,D.height); U.uJit.value.set(j?-j.x/POST.W:0,j?-j.y/POST.H:0); renderer.autoClear=false; renderer.setRenderTarget(null); try{ renderer.render(RAIN.sc,camera); } finally{ renderer.autoClear=ac; } }
function rainDraw(){ if(RAIN.shown&&RAIN.drops.parent===RAIN.sc) rainLay(); }
// drawn once behind the loading card, out of sight, so that the first shower comes without a wait
function rainWarm(){ const R=RAIN, L=[R.drops,R.burst], t=RAIN_U.uIn.value; for(const m of L){ R.sc.add(m); m.material.depthTest=false; m.visible=true; m.geometry.instanceCount=1; } RAIN_U.uIn.value=1; try{ rainLay(); } finally{ RAIN_U.uIn.value=t; for(const m of L) m.visible=false; } }
