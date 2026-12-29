// ================= real rock (edits180) =================
// (the owner, 29 December: "you don't need beams in the caves ... find better resources for like the clay and the gold ... these
// like crystal ores don't look good. These stalagmites and stalactites ... don't look good ... find way better assets for all of
// them. Ones that actually make sense") What the ground holds is drawn as scanned stone (Poly Haven, CC0) with the ore running
// through it: gold in milky quartz, tarnished silver, banded ironstone, black coal in beds. A clay bank is a bank of wet clay
// cut back with the spade. The caves have dripstone, grown together in groups, and fallen stone, in place of cones and crystals.
// art-tools/rocks.py makes it: art/rocks.bin holds the shapes, three sizes of each (16 bytes a corner: place, slope, spot on the
// picture), rocks.json where each one starts, rocks.webp their colours, rocksn.jpg their small slopes and how they shine.
// Until these come, or if they never do, each is a plain lump of stone in its ore's colour
const ROXK=['iron0','iron1','coal0','coal1','silv0','silv1','gold0','gold1','clay','rubble','stag','stal','stub','colm','curt'];
const OREK={[IRON]:['iron0','iron1'],[COAL]:['coal0','coal1'],[SILVERV]:['silv0','silv1'],[GOLDV]:['gold0','gold1']};
const ROX={G:{},col:{value:null},nrm:{value:null},mat:null,on:false};
{ const one=(r,g,b)=>{ const t=new THREE.DataTexture(new Uint8Array([r,g,b,255]),1,1,THREE.RGBAFormat); t.needsUpdate=true; return t; }; ROX.col.value=one(120,112,102); ROX.nrm.value=one(128,128,20);
  const A=GEO.rock.attributes, U=new THREE.BufferAttribute(new Float32Array(A.position.count*2),2);
  for(const k of ROXK){ const L=ROX.G[k]=[0,1,2].map(()=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',A.position); g.setAttribute('normal',A.normal); g.setAttribute('uv',U); if(GEO.rock.index) g.setIndex(GEO.rock.index); return g; }); GEO[k]=L[0]; GLOD[k]=[L[0],L[1],L[2],L[2]]; } }
function roxRead(buf,j){
  for(const k of ROXK) (j.items[k]||[]).forEach(([o,n,i,c,x,y,z,sx,sy,sz],l)=>{ const g=ROX.G[k][l], u=new Uint16Array(buf,o,n*8), b=new Int8Array(buf,o,n*16), p=new Float32Array(n*3), nk=new Int8Array(n*4), uv=new Float32Array(n*2);
    for(let q=0;q<n;q++){ p[q*3]=u[q*8]/65535*sx+x; p[q*3+1]=u[q*8+1]/65535*sy+y; p[q*3+2]=u[q*8+2]/65535*sz+z; for(let a=0;a<3;a++) nk[q*4+a]=b[q*16+8+a]; uv[q*2]=u[q*8+6]/65535; uv[q*2+1]=u[q*8+7]/65535; }
    g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('normal',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nk,4),3,0,true)); g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(i,i+c*2)),1)); g.computeBoundingBox(); g.computeBoundingSphere(); delete GEO_EXT[k]; });
}
function roxLoad(pic,small){
  const flat=(u,to)=>pic(u).then(b=>{ const c=document.createElement('canvas'), k=small?0.5:1; c.width=b.width*k; c.height=b.height*k; c.getContext('2d').drawImage(b,0,0,c.width,c.height); const t=new THREE.CanvasTexture(c); t.flipY=false; t.anisotropy=anisoK; t.onUpdate=()=>{ c.width=c.height=1; }; return t; });
  return Promise.all([flat('rocks.webp'),flat('rocksn.jpg'),artGet('rocks.bin',r=>r.arrayBuffer()),artGet('rocks.json',r=>r.json())]).then(([c,n,b,j])=>{ roxRead(b,j); ROX.col.value=c; ROX.nrm.value=n; ROX.mat.map=c; ROX.on=true; HOLD.S.clear(); for(const q of chunks.values()) if(q.meshes&&q.objs) q.objKey=null; FOREST.dirty=true; });
}
// ---- the stone's surface ----
// Its own picture, with the grain of rock laid over it close to, and snow on what lies open to the sky in winter (2 more in the
// colour of a copy: it lies in the open). The second picture says how it slopes and how it shines: dull, wet, or metal
function roxShader(sh){
  clayShader(sh); sh.uniforms.map=ROX.col; sh.uniforms.uRoxN=ROX.nrm;
  sh.vertexShader=sh.vertexShader.replace('cn=mat3(instanceMatrix)*cn;','mat3 im=mat3(instanceMatrix); cn/=vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])); cn=im*cn;');
  sh.fragmentShader='uniform sampler2D uRoxN;\n'+sh.fragmentShader.replace(/#include <color_fragment>[\s\S]*?clayWeather\(diffuseColor\.rgb\);/,`{ vec3 q=texture2D(uRoxN,vUv,log2(uFine)).xyz, N=normalize(vClayN), tc=vec3(1.0); float outd=0.0;
#ifdef USE_COLOR
 tc=vColor; outd=step(1.5,tc.r); tc.r-=2.0*outd;
#endif
 vec2 nt=q.xy*2.0-1.0, s0=dFdx(vUv), s1=dFdy(vUv); vec3 p0=dFdx(vClayP), p1=dFdy(vClayP), a1=cross(p1,N), a0=cross(N,p0), S=a1*s0.x+a0*s1.x, V=a1*s0.y+a0*s1.y; float dt=max(dot(S,S),dot(V,V)), sc=dt==0.0?0.0:inversesqrt(dt);
 vec3 W=normalize((S*nt.x-V*nt.y)*sc+N*sqrt(max(0.05,1.0-dot(nt,nt)))), col=diffuseColor.rgb*diffuseColor.rgb*tc;
 float me=smoothstep(0.50,0.85,q.z), we=smoothstep(0.10,0.42,q.z)*(1.0-me), nr=1.0-smoothstep(8.0,20.0,length(cameraPosition-vClayP));
 if(nr>0.01){ const float K=0.55; vec3 b=pow(abs(N),vec3(4.0)), g=vec3(0.0), m=vec3(0.0); b/=b.x+b.y+b.z;
  if(b.x>0.05){ vec3 u=vec3(vClayP.zy*K,3.0), t=textureGrad(tA,u,p0.zy*K,p1.zy*K).rgb, n=textureGrad(tN,u,p0.zy*K,p1.zy*K).rgb*2.0-1.0; g+=t*t*b.x; m+=vec3(0.0,n.y,n.x)*b.x; }
  if(b.y>0.05){ vec3 u=vec3(vClayP.xz*K,3.0), t=textureGrad(tA,u,p0.xz*K,p1.xz*K).rgb, n=textureGrad(tN,u,p0.xz*K,p1.xz*K).rgb*2.0-1.0; g+=t*t*b.y; m+=vec3(n.x,0.0,-n.y)*b.y; }
  if(b.z>0.05){ vec3 u=vec3(vClayP.xy*K,3.0), t=textureGrad(tA,u,p0.xy*K,p1.xy*K).rgb, n=textureGrad(tN,u,p0.xy*K,p1.xy*K).rgb*2.0-1.0; g+=t*t*b.z; m+=vec3(n.x,n.y,0.0)*b.z; }
  col*=mix(1.0,clamp(dot(g,LUM)/dot(tMean[3],LUM),0.35,1.9),0.5*nr*(1.0-me)*(1.0-0.75*we)); W=normalize(W+m*0.55*nr*(1.0-0.7*me)*(1.0-0.75*we)); }
 float sn=uWin*outd*smoothstep(0.42,0.70,W.y+(vnz(vClayP.xz*2.3)-0.5)*0.3); col=mix(col,vec3(0.78,0.82,0.88),sn); me*=1.0-sn; we*=1.0-sn;
 sWN=W; sOn=1.0; sRough=mix(mix(0.93,0.42,we),0.34,me); sSpec=mix(mix(0.03,0.05,we),0.5,me); sAO=mix(0.7,1.0,W.y*0.5+0.5);
 diffuseColor.rgb=sqrt(max(col,0.0)); }`);
}
ROX.mat=toonMat({map:ROX.col.value}); ROX.mat.onBeforeCompile=roxShader; ROX.mat.customProgramCacheKey=()=>'rox'; ROX.mat.zo=2;
// ---- where a vein stands and which way it looks ----
// In a cave it is part of the wall: its back in the rock, its face to the open (felt for in the rock round it, once). Outside it
// comes out of the slope and looks down it; a clay bank lies with the ground, its cut face to the lowest ground near
function veinAt(o){ const q=o.oq; if(q&&q.y===o.y) return q;
  let a=o.rot, x=0, z=0, nx=0, nz=0;
  if(o.ore){ let vx=0, vz=0, m=9; for(let i=0;i<16;i++){ const c=Math.cos(i*0.3927), s=Math.sin(i*0.3927); let r=0.4; while(r<4&&!(sField(o.x+c*r,o.y+0.9,o.z+s*r)>0)) r+=0.4; if(r<m) m=r; vx+=c/(r*r*r); vz+=s/(r*r*r); }
    const l=Math.hypot(vx,vz); if(l>1e-6){ a=Math.atan2(-vx,-vz)+(hash2(Math.round(o.x*5),Math.round(o.z*5),181)-0.5)*0.5; const w=clamp(m-0.45*o.s,0,0.6)/l; x=vx*w; z=vz*w; } }
  else { nx=(groundAt(o.x-1,o.z)-groundAt(o.x+1,o.z))/2; nz=(groundAt(o.x,o.z-1)-groundAt(o.x,o.z+1))/2; const l=Math.hypot(nx,nz);
    if(o.t===CLAY){ let b=1e9; for(let i=0;i<8;i++){ const c=Math.cos(i*0.7854), s=Math.sin(i*0.7854), h=groundAt(o.x+s*4.5,o.z+c*4.5); if(h<b-0.02){ b=h; a=i*0.7854+(o.rot-3.14)*0.08; } } nx*=0.85; nz*=0.85; }
    else if(l>0.15){ a=Math.atan2(nx,nz)+(o.rot-3.14)*0.16; nx*=0.4; nz*=0.4; } const e=Math.hypot(nx,nz); if(e>0.7){ nx*=0.7/e; nz*=0.7/e; } }
  return o.oq={y:o.y,a,x,z,nx,nz}; }
const _oM=new THREE.Matrix4();
function oreMatrix(o,kx,ky,sink){ const q=veinAt(o), s=o.s, l=1/Math.hypot(q.nx,1,q.nz), ux=q.nx*l, uy=l, uz=q.nz*l; let fx=Math.sin(q.a), fy=0, fz=Math.cos(q.a); const d=fx*ux+fz*uz; fx-=ux*d; fy=-uy*d; fz-=uz*d; const e=1/Math.hypot(fx,fy,fz); fx*=e; fy*=e; fz*=e;
  const rx=uy*fz-uz*fy, ry=uz*fx-ux*fz, rz=ux*fy-uy*fx, a=s*kx, b=s*ky, E=_oM.elements;
  E[0]=rx*a; E[1]=ry*a; E[2]=rz*a; E[3]=0; E[4]=ux*b; E[5]=uy*b; E[6]=uz*b; E[7]=0; E[8]=fx*a; E[9]=fy*a; E[10]=fz*a; E[11]=0; E[12]=o.x+q.x-ux*sink*s; E[13]=o.y-uy*sink*s; E[14]=o.z+q.z-uz*sink*s; E[15]=1; return _oM; }
// each blow takes some of it; the last leaves its broken stone lying there until it can be worked again
const oreLeft=o=>clamp(o.hp/OBJ[o.t].hp,0,1);
function oreStands(o){ const k=0.70+0.30*oreLeft(o); return o.t===CLAY?oreMatrix(o,0.86+0.14*oreLeft(o),0.55+0.45*oreLeft(o),0.05):oreMatrix(o,0.96*k,k,0.15); }
function oreSpent(o){ return o.t===CLAY?oreMatrix(o,0.8,0.26,0.03):oreMatrix(o,1.02,1.05,0.05); }
const ORE_LUMP={[IRON]:[1.3,0.7,0.5],[COAL]:[0.28,0.28,0.3],[SILVERV]:[1.15,1.2,1.3],[GOLDV]:[1.7,1.2,0.4],[CLAY]:[1.35,0.8,0.55]}, ORE_WASTE={[IRON]:[1.02,0.76,0.62],[COAL]:[0.70,0.67,0.64],[SILVERV]:[0.74,0.75,0.80],[GOLDV]:[1.0,0.94,0.86]};
function oreColor(o,out,waste){ const c=waste?ORE_WASTE[o.t]:ROX.on?null:ORE_LUMP[o.t], v=0.5+0.5*o.v; return out.setRGB(v*(c?c[0]:1)+(o.ore?0:2),v*(c?c[1]:1),v*(c?c[2]:1)); }
// ---- what stands and hangs in a deep cave ----
// Most have been dripped in for an age: groups of stones standing under groups that hang, the two grown into a column where the
// roof is low, curtains where the water ran down a leaning wall; some were always dry and have only what fell from their roofs (never one with a pool).
// It keeps to the sides, clear of the veins and the chest; what is as high as your knee holds you by its shape (parts/hold.js)
// (worked out over some frames as you come near: feeling for the roof over a few hundred stones takes a tenth of a second)
function caveDress23(f){ const g=new THREE.Group(); g.userData={I:[],hold:[],m:{},x:1e9,z:1e9,job:null}; g.userData.job=caveDressGen(f,g); scene.add(g); return g; }
function dressRun(g,ms){ const D=g.userData, t=performance.now(); while(D.job){ if(D.job.next().done){ D.job=null; D.x=1e9; if(player) dressLay(g,player.x,player.z); } else if(performance.now()-t>ms) return; } }
function* caveDressGen(f,g){
  const sd=(Math.round(f.mouth.x)*73856093^Math.round(f.mouth.z)*19349663)>>>0, r=mulberry(sd), wet=r()<0.6||f.halls.some(h=>h.great), T=[[1,1,1],[1.02,0.86,0.68],[0.80,0.80,0.79],[0.93,0.86,0.76]][(r()*4)|0], {I,hold}=g.userData, M=new THREE.Matrix4(), Q=new THREE.Quaternion(), E=new THREE.Euler(0,0,0,'YXZ'), V=new THREE.Vector3(), Sc=new THREE.Vector3();
  const floor=(x,y,z)=>{ let yy=y+1.2; if(sField(x,yy,z)>0) return null; for(let q=0;q<14;q++){ if(sField(x,yy-0.4,z)>0){ const a=sField(x,yy,z), b=sField(x,yy-0.4,z); return yy-0.4*clamp(a/((a-b)||1),0,1); } yy-=0.4; } return null; };
  const roof=(x,y,z)=>{ let p=sField(x,y+1,z); if(p>0) return null; for(let q=1;q<60;q++){ const v=sField(x,y+1+q*0.4,z); if(v>0) return y+1+(q-1+clamp(p/((p-v)||1),0,1))*0.4; p=v; } return null; };
  // the lowest and highest of the roof over a piece that hangs: q wide, e of that deep, turned by a. It goes in as far as the highest
  const over=(x,y,z,q,e,a)=>{ const c=Math.cos(a), n=Math.sin(a), h0=roof(x,y,z); if(h0===null) return null; let lo=h0, hi=h0; for(const [u,v] of [[1,0],[-1,0],[0,e],[0,-e],[0.6,e*0.6],[-0.6,-e*0.6]]){ const h=roof(x+(u*c+v*n)*q,y,z+(v*c-u*n)*q); if(h!==null){ lo=Math.min(lo,h); hi=Math.max(hi,h); } } return [lo,hi]; };
  const hang=(k,x,z,y,a,sx,h,v)=>{ const o=over(x,y,z,k==='curt'?sx*1.05:sx*0.85,k==='curt'?0.25:0.8,a); if(o&&o[1]-o[0]<0.35+h*0.75) add(k,x,o[1]+0.05*h,z,a,sx,h+(o[1]-o[0])*0.4,drip(v)); };
  const ch=f.ch?[[f.ch.x,f.ch.z]]:[], keep=[...f.ores.map(o=>[o.x,o.z]),...ch,...f.halls.map(h=>[h.x,h.z])], clear=(x,z,q)=>keep.every(k=>(k[0]-x)*(k[0]-x)+(k[1]-z)*(k[1]-z)>q*q);
  const add=(k,x,y,z,ry,sx,sy,c,rx)=>{ const m=new Float32Array(16); M.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx||0,ry,0)),Sc.set(sx,sy,sx)).toArray(m); I.push({k,x,y,z,s:Math.max(sx,sy),m,c}); const h=k==='colm'?9:k==='stag'?1.4*sy:k==='stub'?0.4*sy:k==='rubble'?0.3*sy:0; if(h>0.5) hold.push({t:ROCK,dk:k,dM:M.clone(),x,y,z,s:k==='colm'?0.9*sx:1.15*sx,alive:true,ore:true}); };
  const drip=v=>[T[0]*v*0.86,T[1]*v*0.86,T[2]*v*0.86], stone=v=>[0.98*v,0.92*v,0.84*v];
  // one drip's place: what stands (n>0: so high), what hangs over it, or both in one
  const grow=(x,z,y,R,big)=>{ const fy=floor(x,y,z), ry=roof(x,y,z), v=0.86+r()*0.2, a=r()*6.283; if(ry===null) return;
    const gap=fy===null?9:ry-fy; if(fy!==null&&gap>2&&gap<7.6*Math.min(1.2,big+0.3)&&r()<0.34&&clear(x,z,1.5)){ const w=clamp(0.62+gap*0.09,0.7,1.35)*(0.85+r()*0.3), o=over(x,y,z,w*0.5,1,a); if(o[1]-o[0]<1.3){ add('colm',x,fy-0.14,z,a,w,(o[1]-fy+0.4)/4,drip(v)); return; } }
    if(fy!==null&&clear(x,z,1.6)){ const s=Math.min((0.62+r()*0.55)*big,gap*0.42); if(r()<0.62) add('stag',x,fy-0.05*s,z,a,s*(0.9+r()*0.3),s*(0.8+r()*0.55),drip(v)); else add('stub',x,fy-0.03,z,a,s*1.25,s*(0.9+r()*0.7),drip(v)); }
    const h=Math.min((0.55+r()*0.75)*big,(gap-2.4)/1.3); if(h>0.25) hang('stal',x,z,y,a+1,Math.max(0.5,h*(0.75+r()*0.3)),h,v); };
  const lie=(x,z,y,s)=>{ const fy=floor(x,y,z); if(fy!==null&&clear(x,z,1.1+s*0.6)) add('rubble',x,fy-0.05*s,z,r()*6.283,s*(0.85+r()*0.3),s*(0.8+r()*0.5),stone(0.72+r()*0.3)); };
  for(let i=2;i<f.S.length;i++){ const s=f.S[i], dx=s.b[0]-s.a[0], dz=s.b[1]-s.a[1], L=Math.hypot(dx,dz)||1, nx=-dz/L, nz=dx/L, n=1+Math.floor(L/4.5), at=(t,o)=>[s.a[0]+dx*t+nx*o,s.a[1]+dz*t+nz*o,s.a[2]+(s.b[2]-s.a[2])*t];
    for(let q=0;q<n;q++){ yield; const t=(q+0.15+r()*0.7)/n, sd2=r()<0.5?-1:1, o=s.R*(0.72+r()*0.13)*sd2, v=r(), [x,z,y]=at(t,o);
      if(wet&&v<0.46) grow(x,z,y,s.R,Math.min(1,s.R/3.6)); else if(v<0.86) lie(x,z,y,(wet?0.45:0.6)+r()*r()*1.1);
      if(wet&&r()<0.4){ const [x2,z2,y2]=at(r(),(r()-0.5)*s.R*0.9), ry=roof(x2,y2,z2); if(ry!==null&&ry-y2>3.5){ const h=Math.min(0.4+r()*0.6,(ry-y2-2.6)/1.3); hang('stal',x2,z2,y2,r()*6.283,h*1.1+0.15,h,0.9); } }
      if(wet&&r()<0.24){ const e=-sd2*s.R*(0.5+r()*0.2), [x2,z2,y2]=at(t,e), ry=roof(x2,y2,z2); if(ry!==null&&ry-y2>2.7){ const h=clamp((ry-y2)*0.36,0.7,1.7); hang('curt',x2,z2,y2,Math.atan2(-dz,dx),h*0.95,h,0.95); } } } }
  for(const c of f.halls){ const G=c.great, m=G?9:3, big=G?1.55:0.95; for(let q=0;q<m;q++){ yield; const a=(q+r()*0.8)/m*6.283, d=0.62+r()*0.2, x=c.x+Math.cos(a)*c.rx*d, z=c.z+Math.sin(a)*c.rz*d;
      if(!wet||r()<0.2){ for(let e=0;e<3;e++) lie(x+(r()-0.5)*3,z+(r()-0.5)*3,c.f,0.6+r()*r()*(G?1.9:1.1)); continue; }
      // (a family of them: the greatest in the middle, lesser ones round it)
      for(let e=0,n=G?2+(r()*3|0):1+(r()*2|0);e<n;e++){ yield; const b=r()*6.283, w=e?1.1+r()*1.3:0; grow(x+Math.cos(b)*w,z+Math.sin(b)*w,c.f,c.rx,big*(e?0.45+r()*0.4:0.8+r()*0.45)); } lie(x+(r()-0.5)*4,z+(r()-0.5)*4,c.f,0.4+r()*0.6); }
    if(wet) for(let q=0;q<(G?9:3);q++){ yield; const a=r()*6.283, d=r()*0.62, x=c.x+Math.cos(a)*c.rx*d, z=c.z+Math.sin(a)*c.rz*d, ry=roof(x,c.f,z); if(ry===null||ry-c.f<3.6) continue; const h=Math.min((0.6+r()*0.9)*big,(ry-c.f-2.8)/1.3); if(r()<0.7) hang('stal',x,z,c.f,r()*6.283,Math.max(0.6,h*0.95),h,0.9); else hang('curt',x,z,c.f,a+1.57,h*0.9,h,0.95); }
    if(G){ const p=new THREE.Mesh(yield* poolGeo(sd,c,floor),pool23); p.position.set(c.x,c.f+0.045,c.z); p.renderOrder=1; g.add(p); for(let q=0;q<11;q++){ const a=(q+r()*0.7)/11*6.283, fy=floor(c.x+Math.cos(a)*c.rx*0.42,c.f,c.z+Math.sin(a)*c.rz*0.42), s=0.45+r()*0.5; if(fy!==null) add(wet&&r()<0.5?'stub':'rubble',c.x+Math.cos(a)*c.rx*0.42,fy-0.06*s,c.z+Math.sin(a)*c.rz*0.42,r()*6.283,s,s*(0.5+r()*0.4),wet?drip(0.8):stone(0.62)); } } }
  for(const d of f.deco) for(let q=0,n=2+(r()*2|0);q<n;q++){ yield; (wet?grow:lie)(d.x+(r()-0.5)*2.6,d.z+(r()-0.5)*2.6,d.y,wet?3:0.8+r()*0.6,0.8); }
}
// a dark pool with an uneven shore. It is laid over the floor it stands on: where that rises the water thins out, and the stone round it is wet (red of a corner's colour: 1 water, 0 wet stone)
const POOLG=new Map();
function* poolGeo(sd,c,floor){ let g=POOLG.get(sd); if(g) return g; const P=[0,0,0], C=[1,1,1,0.94], X=[], N=[0,1,0], n=40, K=[0.35,0.6,0.78,0.9,0.97,1.03,1.1,1.2];
  for(const k of K){ yield; for(let i=0;i<n;i++){ const t=i/n*6.2832, w=k*(1+0.07*Math.sin(t*3+sd%7)+0.05*Math.sin(t*5+sd%11)+0.03*Math.sin(t*9+sd%5)), x=Math.cos(t)*w*c.rx*0.4, z=Math.sin(t)*w*c.rz*0.4, y=floor(c.x+x,c.f,c.z+z), h=(y===null?c.f+0.5:y)-c.f-0.045, a=smooth(0.03,-0.04,h)*smooth(1.04,0.93,k), e=(1-a)*smooth(0.35,0.02,h)*smooth(1.2,1.03,k); P.push(x,Math.max(0,h+0.05),z); C.push(a,a,a,a*0.94+e*0.5); N.push(0,1,0); } }
  for(let i=0;i<n;i++){ const j=(i+1)%n; X.push(0,1+j,1+i); for(let k=0;k<K.length-1;k++){ const a=1+k*n; X.push(a+i,a+j,a+n+i,a+j,a+n+j,a+n+i); } }
  g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,4)); g.setIndex(X); g.computeBoundingSphere(); if(POOLG.size>8){ for(const q of POOLG.values()) q.dispose(); POOLG.clear(); } POOLG.set(sd,g); return g; }
const pool23=new THREE.MeshPhongMaterial({color:'#0b1413',shininess:90,specular:'#e6d8bd',transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
// still black water: it gives back the rock of the roof above it, the more the lower you look across it, and a drip now and then sets a ring going
pool23.onBeforeCompile=sh=>{ sh.uniforms.uT=windU.time; sh.vertexShader='varying vec3 vPw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPw=(modelMatrix*vec4(transformed,1.0)).xyz;'); sh.fragmentShader='uniform float uT; varying vec3 vPw;\nfloat ph3(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\nfloat pn3(vec2 p){ vec2 i=floor(p), f=p-i; f=f*f*(3.0-2.0*f); return mix(mix(ph3(i),ph3(i+vec2(1,0)),f.x),mix(ph3(i+vec2(0,1)),ph3(i+vec2(1,1)),f.x),f.y); }\n'+sh.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 vec3 pV=normalize(cameraPosition-vPw); float pk=floor(uT*0.35), pf=fract(uT*0.35); vec2 pd=vPw.xz-(floor(vPw.xz/7.0)+0.5)*7.0-(vec2(fract(sin(pk*12.9)*43.7),fract(sin(pk*7.7)*91.3))-0.5)*4.0; float pr=length(pd)+0.01, pw=(pr-pf*2.6)*7.0, ring=exp(-pw*pw*0.35)*(1.0-pf)*sin(pw*3.0); vec3 pn=normalize(vec3(pd.x/pr*ring*0.10,1.0,pd.y/pr*ring*0.10)); normal=normalize((viewMatrix*vec4(pn,0.0)).xyz);`).replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`vec3 pR=reflect(-pV,pn); vec2 pq=vPw.xz+pR.xz/max(0.10,pR.y)*5.0; float pg=pn3(pq*0.24)*0.65+pn3(pq*0.75+7.0)*0.35, fr=0.05+0.95*pow(1.0-clamp(dot(pV,pn),0.0,1.0),3.0);
 float wt=vColor.r, edge=wt*(1.0-wt)*4.0, pI=dot((reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(vec3(0.0005),diffuseColor.rgb),vec3(0.3333)); outgoingLight=wt*(reflectedLight.directSpecular+pI*(vec3(0.010,0.0195,0.0190)*(1.0-fr)+mix(vec3(0.052,0.047,0.043),vec3(0.150,0.114,0.079),smoothstep(0.05,0.95,pg))*fr))+pI*vec3(0.030,0.026,0.020)*edge*smoothstep(0.3,0.9,pn3(vPw.xz*2.7+uT*0.12)); gl_FragColor = vec4( outgoingLight, min(1.0,diffuseColor.a+fr*0.35*wt) );`); };
pool23.customProgramCacheKey=()=>'pool23';
// one mesh of copies for a kind and a size of it, laid out again as you go: the near ones whole, the others slimmer
function dressLay(g,x,z){ const D=g.userData; if(D.job||Math.abs(D.x-x)+Math.abs(D.z-z)<2.5) return; D.x=x; D.z=z; const n={};
  for(const o of D.I){ const d=Math.hypot(o.x-x,o.z-z)/Math.max(0.8,o.s); o.l=o.k+(d<11?0:d<27?1:2); n[o.l]=(n[o.l]||0)+1; }
  for(const k in D.m) if(!n[k]) D.m[k].visible=false;
  for(const k in n){ let m=D.m[k]; if(!m||m.instanceMatrix.count<n[k]){ if(m){ g.remove(m); m.dispose(); } const c=Math.ceil(n[k]*1.4/8)*8; m=D.m[k]=new THREE.InstancedMesh(ROX.G[k.slice(0,-1)][+k.slice(-1)],ROX.mat,c); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(c*3),3); m.frustumCulled=false; m.receiveShadow=true; m.zo=2; g.add(m); } m.count=0; m.visible=true; }
  for(const o of D.I){ const m=D.m[o.l], i=m.count++; m.instanceMatrix.array.set(o.m,i*16); m.instanceColor.array.set(o.c,i*3); }
  for(const k in n){ const m=D.m[k]; m.instanceMatrix.needsUpdate=true; m.instanceColor.needsUpdate=true; } }
