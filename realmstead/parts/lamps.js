// ================= LAMPS, AND THE LIGHT THEY THROW (edits176) =================
// The owner: "There's no light coming from light bulbs. They don't look real ... Lights should emit a colored light." A lamp was a pale box in
// four sticks, and nothing round it was lighter for it.
// 1. A lamp is an iron lantern: a roof with its chimney, corner posts, a tray, four panes, a candle or an oil burner with its wick, on a wrought
//    arm (lampFrame, lampArm). Its glass is clean and its wick dark by day; from dusk a flame stands on it, shines on its panes and has a small
//    halo (LSPR: every flame and halo near you is one drawing). Each lamp is lit at its own moment by how high the sun stands (lampOn: its
//    number is in its glass's colour), so all who play see the same.
// 2. The light: no light of the engine's (each costs every dot of the picture), but one small map seen from above (LMP, parts/lamps.glsl): for
//    each square what light falls there, from how high and from which way. Every surface that has a grain reads it (clayShader) and works out its
//    own fall-off and slope. Made on the page square by square, 8 m at a time, when a lamp goes on or off or the camera has moved on; houses and
//    town walls stand in its way (lampSee). By day nothing is read.
// 3. The lit windows of the ground floors are lamps that shine one way, out: a soft patch before each.
// 4. In the home you are in, the candles and lanterns nearest you light the room (lampRoom).
const LMP={N:256,cell:[0.5,2],T:16,U:{map:{value:null},k:{value:new THREE.Vector4(0,0,0,0)},e:{value:1},own:{value:Array.from({length:6},()=>new THREE.Vector4())},n:{value:new THREE.Vector2()},b:{value:new THREE.Vector4(0,0,1,0)},h:{value:new THREE.Vector2()},eye:{value:new THREE.Vector3()}},
  // the light of each kind: a tallow candle, an oil lamp, a room behind its window; its colour, its strength
  C:[[1,0.47,0.155],[1,0.55,0.21],[1,0.52,0.185]],I:[2,6,1.6],R:8,list:[],had:new Set(),key:[new Float64Array(256).fill(NaN),new Float64Array(256).fill(NaN)],dirty:[new Uint8Array(256),new Uint8Array(256)],void:[new Uint8Array(256),new Uint8Array(256)],
  t:0,ci:[1e9,1e9],cj:[1e9,1e9],todo:false,buf:new Uint16Array(16*16*8),p:new THREE.Vector3(1e9,0,0),sent:0,made:0,spr:true};
{ const t=LMP.tex=new THREE.DataTexture2DArray(new Uint16Array(256*256*4*4),256,256,4); t.format=THREE.RGBAFormat; t.type=THREE.HalfFloatType; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.minFilter=t.magFilter=THREE.LinearFilter; t.generateMipmaps=false; t.unpackAlignment=4; t.needsUpdate=true; LMP.U.map.value=t; }
const LAMP_ON='float lampOn(float sd,float e){ return 1.0-smoothstep(-0.008,0.008,e-0.07-0.16*sd); }\n';
function lampOn(sd,e){ return 1-smooth(-0.008,0.008,e-0.07-0.16*sd); }
const lampSeed=(x,z)=>Math.floor(hash2(Math.round(x*8),Math.round(z*8),1761)*255)/255;
const lampFall=r2=>{ const w=1-r2*r2*0.000244; return w<=0?0:w*w/(r2+1.4); };
// ---- its shape ----
const LMPG={};
function lampShape(key,make){ if(LMPG[key]) return LMPG[key]; const P=[], N=[], I=[], v=(p,n)=>{ const l=Math.hypot(n[0],n[1],n[2])||1; P.push(p[0],p[1],p[2]); N.push(n[0]/l,n[1]/l,n[2]/l); return P.length/3-1; };
  const S={v,I,
    quad(a,b,c,d){ const u=[0,1,2].map(i=>b[i]-a[i]+c[i]-d[i]), w=[0,1,2].map(i=>d[i]-a[i]+c[i]-b[i]), n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]], i=v(a,n); v(b,n); v(c,n); v(d,n); I.push(i,i+1,i+2,i,i+2,i+3); },
    bar(x,y,z,w,h,d){ const a=x-w/2,b=x+w/2,e=y-h/2,f=y+h/2,g=z-d/2,k=z+d/2; S.quad([a,e,k],[b,e,k],[b,f,k],[a,f,k]); S.quad([b,e,g],[a,e,g],[a,f,g],[b,f,g]); S.quad([b,e,k],[b,e,g],[b,f,g],[b,f,k]); S.quad([a,e,g],[a,e,k],[a,f,k],[a,f,g]); S.quad([a,f,k],[b,f,k],[b,f,g],[a,f,g]); S.quad([a,e,g],[b,e,g],[b,e,k],[a,e,k]); },
    // a line of [half its width, height], turned about the upright through (x,z): four sides, or n round ones
    turn(L,x,y,z,n){ for(let j=0;j+1<L.length;j++){ const [r0,h0]=L[j], [r1,h1]=L[j+1]; if(Math.abs(r0-r1)+Math.abs(h0-h1)<1e-5) continue;
        if(!n){ for(const [a,b,c,d] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]){ const A=[x+a*r0,y+h0,z+b*r0], B=[x+c*r0,y+h0,z+d*r0], C=[x+c*r1,y+h1,z+d*r1], D=[x+a*r1,y+h1,z+b*r1]; S.quad(A,B,C,D); } }
        else { const s=[]; for(let i=0;i<=n;i++){ const t=i/n*Math.PI*2, X=Math.sin(t), Z=Math.cos(t), m=[X*(h1-h0),r0-r1,Z*(h1-h0)]; s.push(v([x+X*r0,y+h0,z+Z*r0],m)); v([x+X*r1,y+h1,z+Z*r1],m); } for(let i=0;i<n;i++) I.push(s[i],s[i+1],s[i+1]+1,s[i],s[i+1]+1,s[i]+1); } } },
    // a rod bent along points, n sides, thinner at its ends if asked
    rod(L,r,n,taper){ const m=L.length, R=[]; let h=null; for(let j=0;j<m;j++){ const a=L[Math.max(0,j-1)], b=L[Math.min(m-1,j+1)], d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], l=Math.hypot(...d)||1; d.forEach((q,i)=>d[i]=q/l); if(!h) h=Math.abs(d[0])<0.9?[1,0,0]:[0,1,0]; const e=h[0]*d[0]+h[1]*d[1]+h[2]*d[2]; h=[h[0]-d[0]*e,h[1]-d[1]*e,h[2]-d[2]*e]; const k=Math.hypot(...h)||1; h=h.map(q=>q/k); const u=[d[1]*h[2]-d[2]*h[1],d[2]*h[0]-d[0]*h[2],d[0]*h[1]-d[1]*h[0]], rr=taper&&(j===0&&taper&1||j===m-1&&taper&2)?r*0.35:r, s=[];
        for(let i=0;i<=n;i++){ const t=i/n*Math.PI*2, c=Math.cos(t), q=Math.sin(t), o=[h[0]*c+u[0]*q,h[1]*c+u[1]*q,h[2]*c+u[2]*q]; s.push(v([L[j][0]+o[0]*rr,L[j][1]+o[1]*rr,L[j][2]+o[2]*rr],o)); } R.push(s); }
      for(let j=0;j+1<m;j++) for(let i=0;i<n;i++) I.push(R[j][i],R[j][i+1],R[j+1][i+1],R[j][i],R[j+1][i+1],R[j+1][i]); } };
  make(S); const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setIndex(I); g.userData.clayI=g; g.userData.clay=g.toNonIndexed(); g.userData.hk=strHash('lamp'+key)%1e6+2e6; g.userData.near=!/^post/.test(key); g.computeBoundingBox(); return LMPG[key]=g; }
// the lantern about the middle of its glass: w and h half the glass's width and height
const LAMPD={door:{w:0.092,h:0.145},street:{w:0.11,h:0.155}};
const lampFrame=k=>S=>{ const {w,h}=LAMPD[k], s=w/0.11, o=w+0.004*s, t=0.024*s;
  // roof: a lip, two slopes, a chimney with its cap; below the tray, stepped, with a drop
  S.turn([[0,h+0.006],[o+0.034*s,h],[o+0.036*s,h+0.016*s],[o+0.012*s,h+0.034*s],[0.052*s,h+0.112*s],[0.04*s,h+0.122*s],[0.036*s,h+0.158*s],[0.056*s,h+0.162*s],[0.05*s,h+0.176*s],[0.012*s,h+0.2*s],[0.01*s,h+0.226*s],[0,h+0.226*s]],0,0,0);
  S.turn([[0,-h-0.098*s],[0.016*s,-h-0.086*s],[0.022*s,-h-0.068*s],[0.05*s,-h-0.052*s],[0.056*s,-h-0.034*s],[o+0.014*s,-h-0.024*s],[o+0.02*s,-h-0.004*s],[0,-h-0.002*s]],0,0,0);
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) S.bar(a*o,0,b*o,t,h*2+0.01,t);
  // the wire that guards the panes, a third of the way up and near the top
  for(const y of [-h*0.42,h*0.72]) for(const e of [-1,1]){ S.bar(0,y,e*(o+0.002),o*2,0.007*s,0.007*s); S.bar(e*(o+0.002),y,0,0.007*s,0.007*s,o*2); }
  // the ring it hangs by
  { const L=[]; for(let i=0;i<=8;i++){ const a=i/8*Math.PI*2; L.push([Math.sin(a)*0.021*s,h+0.246*s-Math.cos(a)*0.021*s,0]); } S.rod(L,0.0042*s,4); } };
// what burns: a dip of tallow run down at one side; a brass font with its burner
const lampDip=S=>S.turn([[0.0,0],[0.034,0.001],[0.036,0.008],[0.024,0.014],[0.0205,0.05],[0.019,0.086],[0.012,0.092],[0,0.090]],0,0,0,8);
const lampFont=S=>S.turn([[0,0],[0.052,0.002],[0.056,0.014],[0.05,0.036],[0.026,0.05],[0.017,0.056],[0.02,0.074],[0.012,0.082],[0,0.082]],0,0,0,8);
const lampWick=S=>S.rod([[0,0,0],[0.001,0.012,0],[0.004,0.022,0.001]],0.0028,4,2);
// the four panes. Where on a pane a corner lies is told by how far its light's direction is tipped up or down (see LAMP_GLASS)
const lampPanes=k=>S=>{ const {w,h}=LAMPD[k]; for(const [x,z] of [[0,1],[1,0],[0,-1],[-1,0]]){ const c=[]; for(const [s,e] of [[-1,-1],[1,-1],[1,1],[-1,1]]) c.push(S.v([x*w+z*s*w,e*h,z*w-x*s*w],[x,e*(s<0?0.3145:0.75),z])); S.I.push(c[0],c[1],c[2],c[0],c[2],c[3]); } };
// a wall lamp's arm: a plate on the wall with its nails, a bar out from it that curls up over the lantern, a scroll under it. z: how far off the wall the lantern hangs
const lampArm=S=>{ const q=0.305, y=0.31; S.bar(0,y-0.07,-q+0.007,0.062,0.3,0.014); for(const e of [-0.19,0.06]) S.turn([[0.011,0],[0.007,0.007],[0,0.009]],0,0,0,5);
  const L=[[0,y,-q+0.01],[0,y+0.004,-q+0.1],[0,y+0.01,-0.09],[0,y+0.022,0.0],[0,y+0.052,0.045],[0,y+0.092,0.04],[0,y+0.106,0.006],[0,y+0.088,-0.02],[0,y+0.068,-0.006]]; S.rod(L,0.0085,6,2);
  const M=[[0,y-0.19,-q+0.012]]; for(let i=0;i<=9;i++){ const t=i/9, a=-1.5+t*3.0, r=0.155; M.push([0,y-0.155+0.155*t+0.03*Math.sin(t*3.14),-q+0.012+0.185*t+0.045*Math.sin(t*3.14)*(1-t)]); } S.rod(M,0.0065,5,2);
  const C=[]; for(let i=0;i<=10;i++){ const t=i/10, a=t*5.2, r=0.048*(1-0.72*t); C.push([0,y-0.052-Math.cos(a)*r+0.0,-q+0.075+Math.sin(a)*r]); } S.rod(C,0.005,4,2); S.bar(0,y+0.016,0,0.012,0.012,0.012); };
// a street lamp's post: a flared foot, rings, a tapering shaft, a ball on its top; then the bracket the lantern hangs from
const lampPost=S=>S.turn([[0.105,0.2],[0.1,0.34],[0.075,0.4],[0.07,0.5],[0.082,0.52],[0.082,0.56],[0.058,0.6],[0.05,1.2],[0.064,1.22],[0.064,1.27],[0.049,1.3],[0.041,2.96],[0.058,2.98],[0.058,3.03],[0.042,3.06],[0.036,3.27],[0.05,3.29],[0.052,3.31],[0.03,3.335],[0.05,3.375],[0.045,3.42],[0,3.445]],0,0,0,8);
const lampBracket=S=>{ const X=0.56, y=3.17; S.rod([[0,y,0],[0.2,y+0.004,0],[0.42,y+0.01,0],[X,y+0.004,0],[X+0.07,y+0.03,0],[X+0.085,y+0.08,0],[X+0.045,y+0.108,0],[X+0.005,y+0.082,0],[X+0.02,y+0.05,0]],0.016,6,2);
  const M=[]; for(let i=0;i<=12;i++){ const t=i/12; M.push([0.045+0.40*t+0.05*Math.sin(t*3.14),y-0.46+0.445*t-0.10*Math.sin(t*3.14),0]); } S.rod(M,0.0125,5); const C=[]; for(let i=0;i<=14;i++){ const t=i/14, a=0.6+t*7.6, r=0.105*(1-0.78*t); C.push([0.155+Math.cos(a)*r,y-0.125+Math.sin(a)*r,0]); } S.rod(C,0.009,4,2);
  S.rod([[X,y,0],[X,y-0.03,0],[X,y-0.085,0]],0.007,5); };
// lay one down: its iron, its candle or burner, its wick, its panes. k: 'door' or 'street'; at (x,y,z) the middle of its glass
const LAMPIR='#3b3732';
function lampPut(B,put,k,x,y,z,glow,sx,sz){ const {h}=LAMPD[k], p0=PSURF, oil=k!=='door'; PSURF=0.3; put(B,lampShape(k,lampFrame(k)),x,y,z,0,1,1,1,LAMPIR);
  if(oil){ put(B,lampShape('font',lampFont),x,y-h,z,0,1,1,1,'#8a6a34'); } else { PSURF=0; put(B,lampShape('dip',lampDip),x,y-h,z,0,1,1,1,'#d8c8a0'); }
  PSURF=0; put(B,lampShape('wick',lampWick),x,y-h+(oil?0.08:0.089),z,0.7,1,1,1,'#1a1511'); PSURF=p0;
  const m=TRS(x,y,z,0,1,1,1); if(B) m.premultiply(B); const e=m.elements, sd=lampSeed(sx===undefined?e[12]:sx,sz===undefined?e[14]:sz); if(glow) glow.push(lampGlass(k,m,sd)); return sd; }
const lampGlass=(k,m,sd)=>{ const q=Math.round(sd*255); return {g:lampShape('glass'+k,lampPanes(k)),m,c:'#'+(k==='door'?'20':'60')+(q<16?'0':'')+q.toString(16)+'ff',surf:k==='door'?20:21,lamp:k==='door'?0:1,sd}; };
// a lamp on the wall by a door (z0: the wall's face), in the frame of its house
function doorLamp(B,put,x,z0){ const p0=PSURF; PSURF=0.3; put(B,lampShape('arm',lampArm),x,2.401,z0+0.305,0,1,1,1,LAMPIR); PSURF=p0; lampPut(B,put,'door',x,2.355,z0+0.305,HGLOW); }
// a street lamp: the post at its foot (0,0), the lantern 0.56 m out along x
function lampParts(B,put,glow){ const box=CGEO.box, S='#7a756c', p0=PSURF; put(B,box,0,0.11,0,0,0.34,0.22,0.34,S); put(B,box,0,0.25,0,0,0.26,0.08,0.26,'#6f6a62');
  PSURF=0.3; put(B,lampShape('post',lampPost),0,0,0,0,1,1,1,LAMPIR); put(B,lampShape('bracket',lampBracket),0,0,0,0,1,1,1,LAMPIR); PSURF=p0; lampPut(B,put,'street',0.56,2.70,0,glow); }

// ---- its glass ----
// seen through clean by day, holding a little of the sky; after dark it takes the flame's light, most where the eye looks past the flame
const LAMP_PANE={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor};
const LAMP_BLEND={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcColorFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor};
const streetLampMat=new THREE.MeshBasicMaterial(Object.assign({color:0xffffff,vertexColors:true,fog:false},LAMP_PANE)); 
streetLampMat.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,{uE:LMP.U.e,uT:FLAME.U.uT,uSkyT:skyU.top,uSkyL:skyU.sunLin,uSunD:TEXU.uSunD,uNight:PAINTU.night,uEye:LMP.U.eye});
  sh.vertexShader=LAMP_ON+`attribute float surf; uniform float uE; varying vec3 vP,vC,vN; varying vec2 vS; varying vec3 vK;
void main(){ vec3 n=normalize(normal); float s=abs(n.y)>0.45?1.0:-1.0, h=sign(n.y); vec3 N=normalize(vec3(n.x,0.0,n.z)), T=vec3(N.z,0.0,-N.x); vec2 z=surf<20.5?vec2(0.092,0.145):vec2(0.11,0.155);
  vS=vec2(s,h); vec3 c=position-N*z.x-T*s*z.x-vec3(0.0,h*z.y,0.0)+vec3(0.0,surf<20.5?-0.012:-0.035,0.0); vP=(modelMatrix*vec4(position,1.0)).xyz; vC=(modelMatrix*vec4(c,1.0)).xyz; vN=mat3(modelMatrix)*N; vK=vec3(lampOn(color.g,uE),surf<20.5?0.0:1.0,color.g);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
  sh.fragmentShader=`uniform float uT,uNight; uniform vec3 uSkyT,uSkyL,uSunD,uEye; varying vec3 vP,vC,vN; varying vec2 vS; varying vec3 vK;
void main(){ vec3 v=vP-uEye; float D=length(v); v/=D; vec3 n=normalize(vN); float nv=abs(dot(n,v)), fr=0.05+0.95*pow(1.0-nv,5.0); vec3 r=reflect(v,n);
  // the sky and the sun in it; a film of soot toward its edges
  float e=max(abs(vS.x),abs(vS.y)), soot=smoothstep(0.45,1.0,e); vec3 c=(mix(uSkyT*uSkyT*1.4,uSkyT*0.5,smoothstep(0.0,0.6,r.y))*smoothstep(-0.25,0.35,r.y))*fr*0.6+uSkyL*0.35*pow(max(dot(r,uSunD),0.0),90.0); c=c/(0.5+sqrt(c)); float al=0.05+0.10*soot+0.4*fr;
  // lit: amber, brightest where the eye looks past the flame, fading to the corners
  if(vK.x>0.0){ vec3 w=vC-vP; float d=length(w-v*dot(w,v)), q=d/mix(1.0,1.15,vK.y), fl=1.0+0.05*sin(uT*7.1+vK.z*40.0)+0.04*sin(uT*12.7+vK.z*90.0);
    vec3 g=mix(mix(vec3(0.50,0.24,0.06),vec3(0.56,0.31,0.10),vK.y),vec3(1.0,0.70,0.32),exp(-q*q*190.0)); g=mix(g,vec3(1.12,0.88,0.50),exp(-q*q*900.0)); c+=g*vK.x*fl*(1.0-0.42*soot); al+=0.62*vK.x; }
  gl_FragColor=vec4(c,min(al,0.9)); }`; };
streetLampMat.customProgramCacheKey=()=>'lampGlass';

// ---- flames and halos: one drawing for all of them ----
// iA: where, how big; iB: what (0 a halo, 1 a flame), its number, tallow to oil, how strong
const LSPR=(()=>{ const N=512, g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3)); g.setIndex([0,1,2,2,1,3]); const a=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4), b=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4); a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA',a); g.setAttribute('iB',b); g.instanceCount=0;
  const m=new THREE.ShaderMaterial(Object.assign({uniforms:{uE:LMP.U.e,uT:FLAME.U.uT},
    vertexShader:LAMP_ON+`attribute vec4 iA,iB; uniform float uE,uT; varying vec2 vQ; varying vec4 vB;
void main(){ float on=iB.w>=0.0?lampOn(iB.y,uE):1.0; vec4 mv=viewMatrix*vec4(iA.xyz,1.0); float d=-mv.z; vQ=position.xy; vB=vec4(iB.x,iB.y*17.0+iA.x,iB.z,abs(iB.w)*on);
  if(on<0.01||d<0.06){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }
  if(iB.x<0.5){ float s=max(iA.w,d*0.0042); vB.w*=mix(1.0,min(1.0,iA.w/s*1.4),step(iA.w,s)); mv.xyz*=max(0.35,1.0-0.34/d); mv.xy+=position.xy*s; }
  else { float s=max(iA.w,d*0.0016); vec3 u=normalize(mix((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz,vec3(0.0,1.0,0.0),smoothstep(0.5,0.95,abs(mv.y)/length(mv.xyz)))); mv.xyz+=vec3(position.x*s*0.5,0.0,0.0)+u*(position.y*0.5+0.42)*s; }
  gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`uniform float uT; varying vec2 vQ; varying vec4 vB;
void main(){ vec3 h=mix(vec3(1.0,0.60,0.24),vec3(1.0,0.72,0.36),vB.z); float t=uT, k=vB.y;
  if(vB.x<0.5){ float r=length(vQ); if(r>=1.0) discard; float a=1.0-r; gl_FragColor=vec4(h*vB.w*(1.0+0.05*sin(t*6.3+k))*(0.26*a*a*a+0.30*pow(a,12.0)),1.0); return; }
  // a flame: narrow at the wick, widest a third up, drawn out to a point; it sways, more the higher, and leaps a little
  float y=vQ.y*0.5+0.5, l=0.90+0.06*sin(t*5.3+k)+0.04*sin(t*13.7+k*1.7), Y=y/l, x=vQ.x-(0.16*sin(t*2.9+k)+0.09*sin(t*7.9+k*2.3))*Y*Y; if(Y>=1.0) discard;
  float w=0.60*pow(Y,0.55)*pow(1.0-Y,0.8)*1.55+0.02, f=1.0-abs(x)/w; if(f<=0.0) discard; float s=smoothstep(0.0,0.5,f);
  vec3 c=mix(vec3(1.05,0.42,0.08),vec3(1.55,1.18,0.62),smoothstep(0.08,0.62,f*(1.1-0.55*Y))); c=mix(vec3(0.12,0.16,0.42),c,smoothstep(0.0,0.13,Y)); c*=mix(0.45,1.0,smoothstep(0.02,0.22,Y));
  gl_FragColor=vec4(c*h/vec3(1.0,0.66,0.30)*s*min(vB.w,1.0),1.0); }`},LAMP_BLEND)); 
  const M=new THREE.Mesh(g,m); M.frustumCulled=false; M.renderOrder=4; M.visible=false; scene.add(M); return {N,g,a,b,m,M,n:0,sent:0}; })();

// ---- where they are ----
// from the lit glass of a town, an inn or a building (G: its frame), with the lit windows of its homes
function lampList(glow,G,houses){ const L=[], v=new THREE.Vector3(); for(const p of glow||[]){ if(p.lamp===undefined) continue; v.setFromMatrixPosition(p.m); if(G) v.applyMatrix4(G); L.push(lampAt(v.x,v.y,v.z,p.lamp,p.sd)); }
  for(const h of houses||[]) if(h.kind==='house'&&winLit(h,0)){ const c=Math.cos(h.ry||0), n=Math.sin(h.ry||0); for(const o of winAll(h)){ if(o.L!==0) continue; const nx=o.f===2?-1:o.f===3?1:0, nz=o.f===0?1:o.f===1?-1:0, x=o.x-nx*0.3, z=o.z-nz*0.3, l=lampAt(h.x+x*c+z*n,h.y+o.y,h.z-x*n+z*c,2,0); l.nx=nx*c+nz*n; l.nz=nz*c-nx*n; l.own=h; l.I*=clamp(o.w*o.h,0.35,1.6); L.push(l); } }
  return L; }
function lampAt(x,y,z,k,sd){ return {x,y,z,k,sd,I:LMP.I[k],g:clamp(y-groundAt(x,z),0.6,3.4),s:0,oc:null}; }
// how far its light goes each way before a house or a town's wall stops it (their faces themselves are lit: the map is read a foot before them)
const LSEE=72;
function lampSee(l){ const a=l.oc=new Float32Array(LSEE+3).fill(99), B=[], R=LMP.R+1, box=(x,z,r,hx,hz)=>{ if(Math.hypot(x-l.x,z-l.z)<R+Math.hypot(hx,hz)) B.push([x-l.x,z-l.z,Math.cos(r||0),Math.sin(r||0),Math.max(hx,0.1),Math.max(hz,0.1)]); };
  const homes=h=>{ if(h===l.own||h.kind==='markethall'||Math.abs(h.x-l.x)>30||Math.abs(h.z-l.z)>30) return; box(h.x,h.z,h.ry,h.w/2,h.d/2); if(h.wing){ const W=wingOf(h), q=rotL(h.x,h.z,h.ry,(W.x0+W.x1)/2,(W.z0+W.z1)/2); box(q[0],q[1],h.ry,(W.x1-W.x0)/2,(W.z1-W.z0)/2); } };
  const c=CITIES.length?cityOf(l.x,l.z,12):null; if(c) c.houses.forEach(homes); builtHomes(l.x,l.z,12).forEach(homes);
  { const S=new Set(); for(let i=Math.floor((l.x-R)/CG);i<=Math.floor((l.x+R)/CG);i++) for(let j=Math.floor((l.z-R)/CG);j<=Math.floor((l.z+R)/CG);j++) for(const w of cityGrid.get(cgKey(i,j))||[]) if(w.wall) S.add(w); for(const w of S) w.post?box(w.x,w.z,0,w.pr*0.8,w.pr*0.8):box(w.x,w.z,w.rot,w.hx,w.hz); }
  if(!B.length) return a; for(let i=0;i<LSEE;i++){ const t=i/LSEE*Math.PI*2, dx=Math.cos(t), dz=Math.sin(t); let m=99;
    for(const b of B){ const ox=-b[0]*b[2]+b[1]*b[3], oz=-b[0]*b[3]-b[1]*b[2], ux=dx*b[2]-dz*b[3], uz=dx*b[3]+dz*b[2]; let t0=-1e9, t1=1e9; if(Math.abs(ux)<1e-6){ if(Math.abs(ox)>b[4]) continue; } else { const p=(-b[4]-ox)/ux, q=(b[4]-ox)/ux; t0=Math.max(t0,Math.min(p,q)); t1=Math.min(t1,Math.max(p,q)); } if(Math.abs(uz)<1e-6){ if(Math.abs(oz)>b[5]) continue; } else { const p=(-b[5]-oz)/uz, q=(b[5]-oz)/uz; t0=Math.max(t0,Math.min(p,q)); t1=Math.min(t1,Math.max(p,q)); }
      if(t1>=t0&&t1>0&&t0>0.02&&t0<m) m=t0; } a[i+1]=m; } a[0]=a[LSEE]; a[LSEE+1]=a[1]; a[LSEE+2]=a[2]; return a; }   // (one more each end, so that its edges can be softened)
// those near the camera; the squares round one that is new, gone, lit or put out are to be made again
function lampScan(){ const P=camera.position, L=[], S=LMP.had, near=a=>{ if(a) for(const l of a) if(Math.abs(l.x-P.x)<280&&Math.abs(l.z-P.z)<280) L.push(l); };
  for(const c of CITIES) if(c.mesh&&c._glow&&Math.hypot(c.x-P.x,c.z-P.z)<c.R+330){ if(c._lmpG!==c._glow){ c._lmpG=c._glow; c._lmp=lampList(c._glow,null,c.houses); } near(c._lmp); }
  for(const n of INNS) if(n.mesh&&n._glow){ if(n._lmpG!==n._glow){ n._lmpG=n._glow; n._lmp=lampList(n._glow,n.mesh.matrixWorld,n.houses); } near(n._lmp); }
  for(const s of structs) if(s._glow&&s._glowG&&s._glowG.parent){ if(s._lmpG!==s._glow){ s._lmpG=s._glow; s._glowG.updateMatrixWorld(true); s._lmp=lampList(s._glow,s._glowG.matrixWorld,s.mini&&s.mini.houses); } near(s._lmp); }
  for(const t of towers) if(t.lamps&&t.lamps.length&&t.group){ if(t._lmpG!==t.lamps){ t._lmpG=t.lamps; t._lmp=t.lamps.map(q=>lampAt(q.x,q.ly+2.39,q.z,1,q.sd||0)); } near(t._lmp); }
  for(const m of SHOPM.values()) if(m.g) near(m._lmp);
  const W=new Set(L); for(const l of S) if(!W.has(l)) lampMark(l); for(const l of L) if(!S.has(l)){ l.s=lampNow(l); if(l.s>0) lampMark(l); } LMP.had=W; LMP.list=L; LMP.sprT=0; }
const lampNow=l=>l.k===2?Math.round(5*smooth(0.3,0.72,PAINTU.night.value))/5:Math.round(3*lampOn(l.sd,LMP.U.e.value))/3;
function lampMark(l){ for(let c=0;c<2;c++){ const s=LMP.cell[c]*16, R=LMP.R, K=LMP.key[c], D=LMP.dirty[c]; for(let i=Math.floor((l.x-R)/s);i<=Math.floor((l.x+R)/s);i++) for(let j=Math.floor((l.z-R)/s);j<=Math.floor((l.z+R)/s);j++){ const q=(i&15)+(j&15)*16; if(K[q]===i*65536+j) D[q]=1; } } LMP.todo=true; }

// ---- the map ----
const _lhF=new Float32Array(1), _lhU=new Uint32Array(_lhF.buffer);
const lampHalf=v=>{ _lhF[0]=v; const b=_lhU[0]+0x1000, s=(b>>>16)&0x8000, e=((b>>>23)&255)-112; return e<=0?s:e>30?s|0x7bff:s|e<<10|((b>>>13)&0x3ff); };
const lampPast=m=>m>=0?1:m<=-0.5?0:1+m*2;
// one piece of it, 16 squares each way; whether anything lies there
function lampPiece(c,i,j){ const s=LMP.cell[c], S=16*s, x0=i*S, z0=j*S, R=LMP.R, L=[], b=LMP.buf; for(const l of LMP.list) if(l.s>0&&l.x>x0-R&&l.x<x0+S+R&&l.z>z0-R&&l.z<z0+S+R){ if(!l.oc) lampSee(l); L.push(l); } b.fill(0); if(!L.length) return false;
  const n=L.length, K=LSEE/(Math.PI*2);
  for(let q=0,o=0;q<16;q++) for(let p=0;p<16;p++,o+=4){ const x=x0+(p+0.5)*s, z=z0+(q+0.5)*s; let r=0,g=0,u=0,W=0,X=0,Z=0,Y=0,D=0,H=0;
    for(let a=0;a<n;a++){ const l=L[a], dx=l.x-x, dz=l.z-z, d2=dx*dx+dz*dz; if(d2>110) continue; const d=Math.sqrt(d2), f=lampFall(d2+l.g*l.g);
      let t=Math.atan2(-dz,-dx)*K; if(t<0) t+=LSEE; const k=t|0, e=t-k, O=l.oc; let v=(lampPast(O[k]-d)*(1-e)+lampPast(O[k+1]-d)+lampPast(O[k+2]-d)+(k+3<O.length?lampPast(O[k+3]-d):lampPast(O[3]-d))*e)/3;
      if(l.nx!==undefined){ const c1=-(dx*l.nx+dz*l.nz), h=c1/(d+0.4); v*=h<=0?0:h*smooth(0.35,1.3,c1); }
      const w=f*l.I*l.s*v, y=w+4e-6/(1+d2), C=LMP.C[l.k]; r+=w*C[0]; g+=w*C[1]; u+=w*C[2]; W+=y; X+=y*dx; Z+=y*dz; Y+=y*l.y; D+=y*d2; H+=y*l.g; }
    if(!W) continue; X/=W; Z/=W; Y/=W; H/=W; const V=Math.max(D/W-X*X-Z*Z,0), F=Math.max(lampFall(X*X+Z*Z+V+H*H),2e-5); b[o]=lampHalf(r/F); b[o+1]=lampHalf(g/F); b[o+2]=lampHalf(u/F); b[o+3]=lampHalf(Y); b[1024+o]=lampHalf(X); b[1025+o]=lampHalf(Z); b[1026+o]=lampHalf(V); b[1027+o]=0; }
  return true; }
function lampSend(c,i,j){ const T=LMP.tex, A=T.image.data, x=(i&15)*16, y=(j&15)*16, b=LMP.buf; for(let l=0;l<2;l++) for(let q=0;q<16;q++) A.set(b.subarray(l*1024+q*64,l*1024+q*64+64),((c*2+l)*65536+(y+q)*256+x)*4); LMP.sent+=4096;
  const p=renderer.properties.get(T), gl=renderer.getContext(); if(!p.__webglTexture||p.__version!==T.version){ T.needsUpdate=true; return; }
  renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY,p.__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
  gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,x,y,c*2,16,16,2,gl.RGBA,gl.HALF_FLOAT,b); }
// what is out of date of it, the nearest first, for no longer than ms
function lampFill(ms){ const P=camera.position; for(let c=0;c<2;c++){ const S=16*LMP.cell[c], ci=Math.floor(P.x/S+0.5), cj=Math.floor(P.z/S+0.5); if(ci!==LMP.ci[c]||cj!==LMP.cj[c]){ LMP.ci[c]=ci; LMP.cj[c]=cj; const K=LMP.key[c], D=LMP.dirty[c]; for(let i=ci-8;i<ci+8;i++) for(let j=cj-8;j<cj+8;j++){ const q=(i&15)+(j&15)*16, k=i*65536+j; if(K[q]!==k){ K[q]=k; D[q]=1; LMP.todo=true; } } } }
  if(!LMP.todo) return; const t0=performance.now(); let left=false;
  for(let c=0;c<2;c++){ const D=LMP.dirty[c], ci=LMP.ci[c], cj=LMP.cj[c]; for(const [a,b] of LMPO){ const i=ci+a, j=cj+b, q=(i&15)+(j&15)*16; if(!D[q]) continue; if(performance.now()-t0>ms){ left=true; break; } D[q]=0; const has=lampPiece(c,i,j); if(!has&&LMP.void[c][q]) continue; LMP.void[c][q]=has?0:1; LMP.made++; lampSend(c,i,j); } if(left) break; }
  LMP.todo=left; }
const LMPO=[]; for(let i=-8;i<8;i++) for(let j=-8;j<8;j++) LMPO.push([i,j]); LMPO.sort((a,b)=>Math.hypot(a[0]+0.5,a[1]+0.5)-Math.hypot(b[0]+0.5,b[1]+0.5)); LMP.void.forEach(v=>v.fill(1));

// ---- each frame ----
function lampTick(){ const U=LMP.U, P=camera.position, now=performance.now(), n=PAINTU.night.value; U.e.value=sunElev(); U.eye.value.copy(P); const dark=running?1-smooth(0.02,0.24,U.e.value):0;
  if(!running||!renderer.capabilities.isWebGL2){ U.k.value.x=0; U.n.value.x=0; LSPR.M.visible=false; return; }
  const jump=LMP.p.distanceToSquared(P)>3600; LMP.p.copy(P); if(jump||now>LMP.t){ LMP.t=now+500; lampScan(); }
  if(now>(LMP.t2||0)){ LMP.t2=now+90; let ch=false; for(const l of LMP.list){ const s=lampNow(l); if(s!==l.s){ l.s=s; lampMark(l); ch=true; } } if(ch) LMP.sprT=0; }
  U.k.value.set(dark>0?0.35+0.65*dark:0,P.x,P.z,now*0.001%900); if(dark>0||LMP.todo) lampFill(jump||APPEAR.all?60:0.45);
  lampRoom(now); lampSprites(now,dark); }
// the candles and lanterns of the storey you are on, the six nearest you; the last of them faint, so that none comes or goes at a step
function lampRoom(now){ const U=LMP.U, h=player&&player.inHouse&&player.inHouse.kind==='house'?player.inHouse:null, l=h?Math.max(0,Math.round((player.y-h.y)/2.8)):0; if(!h||U.e.value>0.23){ U.n.value.x=0; return; }
  const L=[]; for(const p of homeFurn(h)){ if(p.L!==l||p.k!=='candle'&&p.k!=='lantern') continue; const m=furnM(h,p), sd=lampSeed(m[12],m[14]), on=lampOn(sd,U.e.value); if(on<=0) continue; const c=p.k==='candle', y=m[13]+p.s[1]*(c?1:0.42)+0.04; L.push([Math.hypot(m[12]-player.x,m[14]-player.z),m[12],y,m[14],(c?0.8:1.15)*on]); }
  if(!l&&h._lfw) for(const q of h._lfw){ const c=Math.cos(h.ry), n=Math.sin(h.ry), x=h.x+q[0]*c+q[2]*n, z=h.z-q[0]*n+q[2]*c, on=lampOn(lampSeed(x,z),U.e.value); if(on>0) L.push([Math.hypot(x-player.x,z-player.z)*0.6,x,h.y+q[1],z,2.6*on]); }   // (a wheel of candles is one light)
  L.sort((a,b)=>a[0]-b[0]); const far=L.length>6?L[6][0]:1e9; for(let i=0;i<6;i++){ const a=L[i], v=U.own.value[i]; if(a) v.set(a[1],a[2],a[3],a[4]*(1-smooth(far-1.6,far,a[0]))); else v.set(0,0,0,0); }
  U.n.value.set(L.length?1:0,h.y+[0,3,5.8,8.6][Math.min(l,3)]); U.b.value.set(h.x,h.z,Math.cos(h.ry),Math.sin(h.ry)); U.h.value.set(h.w/2-0.02,h.d/2-0.02); }
// the flames and halos of the lamps near you, the flames of the candles that are drawn (furnTick's lists)
function lampSprites(now,dark){ const S=LSPR; S.M.visible=S.n>0&&dark>0; if(now<(LMP.sprT||0)) return; LMP.sprT=now+400; let n=0, ch=false; const A=S.a.array, B=S.b.array, P=camera.position, W=(T,i,v)=>{ v=Math.fround(v); if(T[i]!==v){ T[i]=v; ch=true; } }, put=(x,y,z,s,k,sd,hue,w)=>{ if(n>=S.N) return; const o=n++*4; W(A,o,x); W(A,o+1,y); W(A,o+2,z); W(A,o+3,s); W(B,o,k); W(B,o+1,sd); W(B,o+2,hue); W(B,o+3,w); };
  if(dark>0){ const L=[]; for(const l of LMP.list) if(l.k<2) L.push([(l.x-P.x)**2+(l.z-P.z)**2,l]); L.sort((a,b)=>a[0]-b[0]);
    for(const [d,l] of L){ if(n>S.N-90) break; const o=l.k, y=l.y+(o?-0.075:-0.031); if(d<3600) put(l.x,y,l.z,o?0.15:0.115,1,l.sd,o,1); put(l.x,y+0.05,l.z,o?0.85:0.55,0,l.sd,o,1); }
    const own=player&&player.inHouse, F=FURN.q; if(F) for(const k of ['candle','lantern']) for(const p of F[k]||[]){ const m=p._m; if(!m) continue; const c=k==='candle', x=m[12], z=m[14], y=m[13]+p.s[1]*(c?1:0.42)-(c?0.006:0), sd=lampSeed(x,z); if((x-P.x)**2+(z-P.z)**2>900) continue; put(x,y,z,c?0.062:0.07,1,sd,0,1); put(x,y+0.03,z,0.34,0,sd,0,0.8); }
    for(const h of new Set([own].concat(FURN.fl.map(q=>q[1])))) if(h&&h._lfl){ const c=Math.cos(h.ry), e=Math.sin(h.ry); for(const q of h._lfl){ const x=h.x+q[0]*c+q[2]*e, z=h.z-q[0]*e+q[2]*c, w=q[3], sd=lampSeed(h.x+w[0]*c+w[2]*e,h.z-w[0]*e+w[2]*c); put(x,h.y+q[1],z,0.058,1,sd,0,1); put(x,h.y+q[1]+0.03,z,0.24,0,sd,0,0.7); } } }
  S.n=n; S.g.instanceCount=n; S.M.visible=n>0&&dark>0; if(ch){ imSend(S.a,n); imSend(S.b,n); S.sent+=n*32; } }
