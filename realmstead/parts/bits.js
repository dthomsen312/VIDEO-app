// (edits145) CHIPS, SPARKS AND DUST. What a blow throws up was three hundred flat squares 22 cm across, all sent to the graphics card
// every frame, thrown or not. Now each is what it is: splinters of wood, chips of stone, crumbs of earth, leaves, drops, sparks that
// streak, and dust that swells and thins. They tumble, land and lie a moment, are lit by the hour (and by a fire near by), and
// nothing is sent while nothing flies. One drawing for all of them
const PMAX=300, BIT={chip:0,spark:1,gold:2,drop:3,leaf:4,dust:5,wood:6,earth:7};
const BITK={'#ff9a3a':1,'#ffd75e':1,'#ffffff':1,'#ffd24d':2,'#e2b33a':2,'#d8ecf4':3,'#b33a2e':3,'#8a2a2a':3,'#5f8a44':4,'#4f7d3d':4,'#c9b79a':5,'#cbbf9f':5,'#a89a86':5,'#a89a80':5,'#b7a98a':5,'#d8c49a':5,'#d9c49a':5,'#a8916c':5,'#8a6440':6,'#c9a070':6,'#c9a06a':6,'#9a7048':6,'#8a6744':6,'#7a5e44':7};
const partGeo=new THREE.InstancedBufferGeometry();
partGeo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0],3)); partGeo.setIndex([0,1,2,0,2,3]);
const bitAt=(k,n)=>{ const a=new THREE.InstancedBufferAttribute(new Float32Array(PMAX*n),n); a.setUsage(THREE.DynamicDrawUsage); partGeo.setAttribute(k,a); return a; };
const bitP=bitAt('bP',4), bitC=bitAt('bC',4), bitV=bitAt('bV',4); partGeo.instanceCount=0;   // place and size; colour, kind (whole part) and how much is left of it (the rest); how it flies and how far it has turned
const parts=new THREE.Mesh(partGeo,new THREE.ShaderMaterial(Object.assign({side:THREE.DoubleSide,
  vertexShader:`attribute vec4 bP,bC,bV; varying vec2 vQ; varying vec3 vCol; varying float vK,vL,vT;
void main(){
  float k=floor(bC.w+0.001), l=clamp((bC.w-k)*1.0204,0.0,1.0), z; vec4 mv=viewMatrix*vec4(bP.xyz,1.0); z=max(-mv.z,0.05);
  float cap=(k>4.5&&k<5.5?0.15:0.030)*z*2.0/projectionMatrix[1][1], s=min(bP.w,cap)*smoothstep(0.12,0.7,z)*0.5; vec2 h=vec2(s), ax=vec2(1.0,0.0); vec3 v=mat3(viewMatrix)*bV.xyz;
  if(k>0.5&&k<1.5||k>2.5&&k<3.5){ float sp=length(v.xy); ax=sp>0.01?v.xy/sp:vec2(0.0,1.0); h.x=min(s+sp*(k<1.5?0.024:0.012),cap*1.6); h.y=s*(k<1.5?0.55:0.8); }
  else { ax=vec2(cos(bV.w),sin(bV.w)); float tb=0.34+0.66*abs(cos(bV.w*0.73+bP.w*90.0)); if(k>5.5&&k<6.5) h*=vec2(1.45,0.17+0.13*tb); else if(k<4.5||k>6.5) h.y*=tb; }
  vec2 q=position.xy*h; mv.xy+=vec2(ax.x*q.x-ax.y*q.y,ax.y*q.x+ax.x*q.y); mv.z+=0.02;
  vQ=position.xy; vCol=bC.rgb; vK=k; vL=l; vT=bV.w; gl_Position=projectionMatrix*mv;
}`,
  fragmentShader:`varying vec2 vQ; varying vec3 vCol; varying float vK,vL,vT;
void main(){
  vec2 q=vQ; float a=1.0, aw=fwidth(q.x)+fwidth(q.y), w=clamp(aw*0.75,0.02,0.6); vec3 c=vCol;
  if(vK<0.5||vK>1.5&&vK<2.5||vK>6.5){ float s=fract(vT*0.317)*0.5, d=max(max(abs(q.x*0.92+q.y*0.30)-0.70+s*0.3,abs(q.y*0.86-q.x*(0.15+s))-0.62),dot(q,vec2(0.62,-0.78))-0.66+s*0.3); a=1.0-smoothstep(-w,0.0,d);
    c*=q.x*0.8+q.y*0.6>0.08-s*0.5?1.14:0.80; if(vK>1.5&&vK<2.5) c*=1.0+0.55*pow(abs(sin(vT*1.3)),6.0); }
  else if(vK<1.5){ float r=1.0-abs(q.y); a=r*r*smoothstep(-1.0,0.6,q.x)*(1.0-smoothstep(0.75,1.0,q.x)); c*=1.0+0.5*r; }
  else if(vK<3.5){ float r=dot(q,q); a=1.0-smoothstep(1.0-w,1.0,r); c*=1.0+0.7*smoothstep(0.5,0.0,length(q-vec2(0.3,0.35)))-0.2*r; }
  else if(vK<4.5){ a=1.0-smoothstep(-w,0.0,abs(q.y)-0.62*(1.0-q.x*q.x)); c*=abs(q.y)<0.07?1.25:q.y>0.0?1.06:0.86; }
  else if(vK<5.5){ float r=dot(q,q), l=exp(-3.0*dot(q-vec2(0.22,0.18),q-vec2(0.22,0.18)))+0.8*exp(-4.5*dot(q+vec2(0.32,0.2*sin(vT*9.0)),q+vec2(0.32,0.2*sin(vT*9.0)))); a=min(1.0,l)*(1.0-smoothstep(0.45,1.0,r))*0.42*vL; c*=0.92+0.12*q.y; }
  else { float s=fract(vT*0.317); a=1.0-smoothstep(-w,0.0,max(abs(q.x+q.y*(0.10+0.1*s))-0.86,abs(q.y)-0.92+(0.25+0.5*s)*smoothstep(0.1,1.0,q.x*(s>0.5?1.0:-1.0)))); c*=(q.y>0.15?1.16:0.84)*(0.9+0.2*step(0.0,sin(q.y*9.0+s*20.0))); }
  a*=smoothstep(0.0,0.05,vL); if(a<0.01) discard; gl_FragColor=vec4(c*a,a);
}`},MOVBLEND))); parts.frustumCulled=false; parts.visible=false; parts.renderOrder=3; scene.add(parts);
const plist=[], _bitL=new THREE.Color();
// the light on a thing in the air by here, the noon sun's as 1: the hour's own, and that of the fires near by
function bitLight(x,y,z){ const L=_bitL.setRGB(0.07,0.075,0.10); L.r+=hemi.color.r*hemi.intensity*BITLIT[0]+sun.color.r*sun.intensity*BITLIT[1]; L.g+=hemi.color.g*hemi.intensity*BITLIT[0]+sun.color.g*sun.intensity*BITLIT[1]; L.b+=hemi.color.b*hemi.intensity*BITLIT[0]+sun.color.b*sun.intensity*BITLIT[1];
  for(const l of fireLights){ if(l.intensity<=0) continue; const d=Math.hypot(l.position.x-x,l.position.y-y,l.position.z-z); if(d<l.distance){ const k=l.intensity*0.5*(1-d/l.distance)**2; L.r+=l.color.r*k; L.g+=l.color.g*k; L.b+=l.color.b*k; } }
  if(lantern.intensity>0&&player){ const d=Math.hypot(player.x-x,player.y+1.5-y,player.z-z); if(d<8){ const k=lantern.intensity*0.15*(1-d/8); L.r+=k; L.g+=k*0.85; L.b+=k*0.6; } }
  L.r=Math.sqrt(Math.min(1.2,L.r)); L.g=Math.sqrt(Math.min(1.2,L.g)); L.b=Math.sqrt(Math.min(1.2,L.b)); return L; }
const BITLIT=[0.3,0.2], BITSZ=[0.08,0.022,0.05,0.035,0.07,0.34,0.10,0.065];
function bitAdd(p){ if(plist.length>=PMAX) plist.shift(); plist.push(p); }
function burst(x,y,z,color,n,kind){ const c=new THREE.Color(color), K=kind!==undefined?kind:BITK[color]||0, L=bitLight(x,y,z), lit=k=>k===1?c.clone().multiplyScalar(1.25):k===2?new THREE.Color(c.r*Math.max(0.6,L.r),c.g*Math.max(0.6,L.g),c.b*Math.max(0.6,L.b)):new THREE.Color(c.r*L.r,c.g*L.g,c.b*L.b);
  let gy=floorAt(x,y+0.3,z); if(!(gy<=y+0.3)) gy=-1e9;
  for(let i=0;i<n;i++){ const k=K===5&&i%3===1?(i%2?0:7):K, dust=k===5, sp=k===1, lf=k===4, s=BITSZ[k]*rand(0.6,1.35), life=sp?rand(0.22,0.5):dust?rand(0.6,1.2):lf?rand(1.1,2.0):rand(0.7,1.25), a=rand(0,6.283), v=dust?rand(0.3,1.3):sp?rand(2.5,6.5):lf?rand(0.8,2.6):rand(0.7,2.9);
    bitAdd({x:x+rand(-0.08,0.08),y:y+rand(-0.08,0.08),z:z+rand(-0.08,0.08),vx:Math.cos(a)*v,vy:dust?rand(0.2,1.1):sp?rand(0.5,4.5):rand(1,4.2),vz:Math.sin(a)*v,life,l0:life,c:lit(k),k,s,a:rand(0,6.283),w:rand(-11,11),gy}); }
  // a chop or a blow of any weight leaves a breath of dust; iron on stone strikes sparks
  if(n>=4&&(K===0||K===6||K===7)){ const L2=bitLight(x,y,z); for(let i=0;i<2;i++) bitAdd({x,y,z,vx:rand(-0.7,0.7),vy:rand(0.2,0.8),vz:rand(-0.7,0.7),life:0.9,l0:0.9,c:new THREE.Color((c.r*0.5+0.36)*L2.r,(c.g*0.5+0.33)*L2.g,(c.b*0.5+0.28)*L2.b),k:5,s:rand(0.2,0.36),a:rand(0,6.283),w:0.4,gy}); }
  if(color==='#9a9994'&&n>=4) for(let i=0;i<3;i++){ const a=rand(0,6.283), v=rand(2,5); bitAdd({x,y,z,vx:Math.cos(a)*v,vy:rand(0.5,3.5),vz:Math.sin(a)*v,life:0.32,l0:0.32,c:new THREE.Color(1.25,0.85,0.4),k:1,s:0.02,a:0,w:0,gy}); } }
// (v169) what a blow wins flies to you: a few bits in the colour of the take hop off the tree or rock and then home
// on your hands, gone as they reach you
function flyBits(x,y,z,color,n){ const c=new THREE.Color(color), k0=BITK[color]||0, k=k0===5?0:k0, L=bitLight(x,y,z), q=k===2||k===1?0.75:0; for(let i=0;i<n;i++) bitAdd({x:x+rand(-0.3,0.3),y:y+rand(-0.2,0.3),z:z+rand(-0.3,0.3),vx:rand(-1.6,1.6),vy:rand(2.6,4.2),vz:rand(-1.6,1.6),life:1.0,l0:1.0,c:new THREE.Color(c.r*Math.max(q,L.r),c.g*Math.max(q,L.g),c.b*Math.max(q,L.b)),k,s:BITSZ[k]*rand(1.0,1.5),a:rand(0,6.283),w:rand(-9,9),home:-i*0.05,gy:-1e9}); }
function updateParts(dt){
  if(!plist.length){ if(parts.visible){ parts.visible=false; partGeo.instanceCount=0; } return; }
  for(let i=plist.length-1;i>=0;i--){ const p=plist[i]; p.life-=dt; p.a+=p.w*dt; if(p.life<=0){ plist.splice(i,1); continue; }
    if(p.home!==undefined&&player){ p.home+=dt; if(p.home>0.2){ const tx=player.x-p.x, ty=player.y+1.05-p.y, tz=player.z-p.z, d=Math.hypot(tx,ty,tz); if(d<0.4){ plist.splice(i,1); continue; } const sp=Math.min(18,5+p.home*26); p.vx+=(tx/d*sp-p.vx)*Math.min(1,dt*10); p.vy+=(ty/d*sp-p.vy)*Math.min(1,dt*10); p.vz+=(tz/d*sp-p.vz)*Math.min(1,dt*10); } else p.vy-=12*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; continue; }
    // dust hangs and swells, a leaf flutters down, the rest falls, hops where it lands and lies
    if(p.k===5){ const q=Math.exp(-3.2*dt); p.vx*=q; p.vy=p.vy*q+0.10*dt; p.vz*=q; p.s+=0.42*dt; }
    else if(p.k===4){ p.vy=Math.max(-1.3,p.vy-7*dt); const q=Math.exp(-1.8*dt); p.vx=p.vx*q+Math.sin(p.a*1.3)*2.2*dt; p.vz=p.vz*q+Math.cos(p.a*1.1)*2.2*dt; }
    else p.vy-=(p.k===1?7:12)*dt;
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt;
    if(p.y<p.gy+0.02&&p.vy<0){ p.y=p.gy+0.02; if(p.vy<-1.4&&p.k!==4&&p.k!==3){ p.vy*=-0.32; p.vx*=0.55; p.vz*=0.55; p.w*=0.6; } else { p.vx=p.vy=p.vz=p.w=0; } } }
  const n=plist.length, A=bitP.array, C=bitC.array, V=bitV.array;
  for(let i=0;i<n;i++){ const p=plist[i], o=i*4, l=p.l0?Math.max(0,p.life/p.l0):1, s=p.k===5||p.k===1||p.home!==undefined?p.s:p.s*Math.min(1,l*4); A[o]=p.x; A[o+1]=p.y; A[o+2]=p.z; A[o+3]=s; C[o]=p.c.r; C[o+1]=p.c.g; C[o+2]=p.c.b; C[o+3]=(p.k||0)+l*0.98; V[o]=p.vx; V[o+1]=p.vy; V[o+2]=p.vz; V[o+3]=p.a||0; }
  parts.visible=n>0; partGeo.instanceCount=n; imSend(bitP,n); imSend(bitC,n); imSend(bitV,n);
}
