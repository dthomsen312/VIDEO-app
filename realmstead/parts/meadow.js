// ================= the living meadow (v200) =================
// Thick grass round you, every tuft leaning on the same wind and parting as you walk through: dark at the root, light
// at the tip, the colour of the ground it grows from. One drawing for all of it. The field is a sheet of cells that
// rolls along with you: a cell is worked out once as it comes into reach (and looked at again every few seconds, so
// what you dig, build or lay a road over is bare), and the bending is done on the graphics chip.
const MDW=(()=>{ const N=150, S=0.5, n=N*N, R=N*S/2-1.2;
  const g=new THREE.InstancedBufferGeometry(), P=[], H=[], I=[], rnd=k=>{ const v=Math.sin(k*91.7+3.1)*43758.5; return v-Math.floor(v); };
  const UV=[]; for(let b=0;b<4;b++){ const a=b*0.785+rnd(b)*0.5, ox=(rnd(b+9)-0.5)*0.9, oz=(rnd(b+17)-0.5)*0.9, w=0.95+0.25*rnd(b+31), h=1.0+0.35*rnd(b+41), dx=Math.cos(a)*w, dz=Math.sin(a)*w, lx=-Math.sin(a)*0.22, lz=Math.cos(a)*0.22, o=P.length/3, fl=rnd(b+3)>0.5?1:0; P.push(ox-dx,0,oz-dz, ox+dx,0,oz+dz, ox-dx+lx,h,oz-dz+lz, ox+dx+lx,h,oz+dz+lz); H.push(0,0,1,1); UV.push(fl,0.0,1-fl,0.0,fl,1,1-fl,1); I.push(o,o+1,o+2, o+2,o+1,o+3); }
  g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3)); g.setAttribute('aH',new THREE.Float32BufferAttribute(H,1)); g.setIndex(I);
  const p4=new Float32Array(n*4), c4=new Float32Array(n*4), aP=new THREE.InstancedBufferAttribute(p4,4), aC=new THREE.InstancedBufferAttribute(c4,4); aP.setUsage(THREE.DynamicDrawUsage); aC.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP',aP); g.setAttribute('aC',aC); g.instanceCount=n;
  const U={uT:{value:0},uMe:{value:new THREE.Vector4(0,0,0,1)},uR:{value:R},uK:{value:1},uW:{value:1}};
  const m=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,U);
    s.vertexShader='attribute float aH; attribute vec4 aP,aC; uniform float uT,uR,uK,uW; uniform vec4 uMe; varying float vH; varying vec3 vG; varying vec2 vMu;\n'+s.vertexShader
      .replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\n#ifdef DOUBLE_SIDED\n vLightBack=vLightFront; vIndirectBack=vIndirectFront;\n#endif')
      .replace('#include <begin_vertex>',['vec3 transformed=position; vH=aH; vG=aC.rgb; vMu=uv;',
        'float fd=1.0-smoothstep(uR*0.62,uR,distance(aP.xz,uMe.xz)); float sz=aP.w*fd*step(fract(aC.w*7.31),uK); float cr=cos(aC.w),sr=sin(aC.w);',
        'transformed.xz=mat2(cr,-sr,sr,cr)*transformed.xz; transformed*=sz;',
        'float gst=sin(dot(aP.xz,vec2(0.19,0.13))-uT*1.5)*0.6+sin(dot(aP.xz,vec2(-0.41,0.53))-uT*2.6)*0.28+sin(dot(aP.xz,vec2(1.9,1.3))-uT*4.3)*0.12; float bend=aH*aH*sz*uW;',
        'transformed.x+=(0.16+gst*0.42)*bend; transformed.z+=(0.07+gst*0.2)*bend; transformed.y-=abs(gst)*0.1*bend;',
        'vec2 aw=aP.xz-uMe.xz; float al=length(aw)+0.001, pr=(1.0-smoothstep(0.25,1.05,al))*uMe.w*step(abs(aP.y-uMe.y),1.4); transformed.xz+=aw/al*pr*0.34*aH; transformed.y*=1.0-0.62*pr;',
        'transformed+=aP.xyz;'].join('\n'));
    s.uniforms.tL=TEXU.tL; s.fragmentShader='precision highp sampler2DArray; uniform sampler2DArray tL; varying float vH; varying vec3 vG; varying vec2 vMu;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=vG*mix(0.7,1.3,vH)+vec3(0.05,0.055,0.0)*vH*vH;'); };
  m.customProgramCacheKey=()=>'meadow';
  const mesh=new THREE.Mesh(g,m); mesh.frustumCulled=false; mesh.receiveShadow=true; mesh.castShadow=false; scene.add(mesh);
  const at=new Int32Array(n*2).fill(0x7fffffff), off=[]; for(let j=-N/2;j<N/2;j++) for(let i=-N/2;i<N/2;i++) off.push([i,j,i*i+j*j]); off.sort((a,b)=>a[2]-b[2]);
  let on=true; try{ on=localStorage.getItem('realmstead.meadow')!=='off'; }catch(e){}
  return {N,S,n,mesh,U,p4,c4,aP,aC,at,off,ptr:0,ci:1e9,cj:1e9,roll:0,key:'',on}; })();
const _mc=new THREE.Color();
function mdwCell(i,j){ const M=MDW, N=M.N, a=((i%N)+N)%N, b=((j%N)+N)%N, k=b*N+a, r1=hash2(i,j,611), x=(i+0.15+0.7*r1)*M.S, z=(j+0.15+0.7*hash2(i,j,612))*M.S; M.at[k*2]=i; M.at[k*2+1]=j;
  let s=0; const h=groundAt(x,z);
  if(h>0.85&&SB.w<0.6){ const town=CITIES.length?cityOf(x,z,0):null, hi=h>44&&!town;
    if(!hi&&!(CITIES.length&&cityDecorBlocked(x,z))&&!onRoad(x,z,0.35)&&!(paths.size&&paths.has(gk(Math.round(x/CELL),Math.round(z/CELL))))&&!structFootAt(x,z)&&!innFoot(x,z)&&slopeAt(x,z)<0.82&&!hiddenSurface(x,z,h)){
      const m=moistAt(x,z), bio=GEN>=5?biomeAt(x,z,h,m,0):-1, fl=GEN>=15&&CITIES.length?fieldAt(x,z):null;
      let d=bio===B_DESERT||bio===B_MESA||bio===B_ICE?0:bio===B_TUNDRA?0.25:bio===B_TAIGA?0.42:bio===B_SAVANNA?0.85:bio===B_SWAMP?0.75:bio===REG_CLAY?0.25:1; const corn=fl&&fl.B.kind===2; if(fl&&fl.B.kind===1) d=0; else if(corn) d=0.8; if(h<1.9) d*=0.5; if(h>SB.snow-3) d=0;
      const drift=smooth(0.28,0.74,vnoise(x/6.5,z/6.5,93)), big=vnoise(x/31,z/31,94);
      if(d>0&&hash2(i,j,613)<d*(0.9+0.6*drift)){ s=(town?0.24:0.34+0.2*drift*(0.4+big))*(0.75+0.5*hash2(i,j,614))*(bio===B_SAVANNA?1.3:corn?0.72:1);
        terrainColor(h,0.97,m,0.5,_mc,bio,0,x,z); const v=0.95+0.16*hash2(i,j,615); M.c4[k*4]=_mc.r*v; M.c4[k*4+1]=_mc.g*v; M.c4[k*4+2]=_mc.b*v*0.95; M.c4[k*4+3]=r1*6.283; } } }
  const o=k*4; if(M.p4[o+3]===s&&M.p4[o]===x&&s===0) return false; M.p4[o]=x; M.p4[o+1]=h-0.03; M.p4[o+2]=z; M.p4[o+3]=s; return true; }
function meadowTick(dt){ const M=MDW; M.mesh.visible=M.on&&running&&!!player&&SB.w<0.6&&!(player.under)&&!BM.open&&(player.y-groundAt(player.x,player.z)<45); if(!M.mesh.visible) return;
  const U=M.U; U.uT.value+=Math.min(dt||0,0.05)*(1+0.7*weather.amt); U.uW.value=1+0.6*weather.amt; U.uMe.value.set(player.x,player.y,player.z,player.alive&&player.grounded&&!player.riding?1:0); U.uK.value=QUAL.lvl>=2?0.45:QUAL.lvl===1?0.72:1;
  if(M.key!==SB.key+SEED){ M.key=SB.key+SEED; M.at.fill(0x7fffffff); M.ptr=0; }
  const ci=Math.round(player.x/M.S), cj=Math.round(player.z/M.S); if(ci!==M.ci||cj!==M.cj){ M.ci=ci; M.cj=cj; M.ptr=0; }
  const t0=performance.now(), N=M.N; let ch=false, q=0;
  while(M.ptr<M.off.length){ const o=M.off[M.ptr++], i=ci+o[0], j=cj+o[1], k=((((j%N)+N)%N)*N+((i%N)+N)%N)*2; if(M.at[k]===i&&M.at[k+1]===j) continue; if(mdwCell(i,j)) ch=true; if((++q&15)===0&&performance.now()-t0>(INTRO.on?5:2)) break; }
  if(M.ptr>=M.off.length) for(let r=0;r<40;r++){ M.roll=(M.roll+1)%M.n; const i=M.at[M.roll*2]; if(i!==0x7fffffff&&mdwCell(i,M.at[M.roll*2+1])) ch=true; }
  if(ch){ M.aP.needsUpdate=true; M.aC.needsUpdate=true; } }
// motes: pollen on the sun by day, fireflies over the grass by night
const MOTE=(()=>{ const n=90, p=new Float32Array(n*3), c=new Float32Array(n*3), g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('color',new THREE.BufferAttribute(c,3));
  const N=32, d=new Uint8Array(N*N*4); for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const r=Math.hypot(i-15.5,j-15.5)/15.5, a=Math.max(0,1-r), o=(j*N+i)*4; d[o]=d[o+1]=d[o+2]=255; d[o+3]=Math.round(255*a*a); } const tx=new THREE.DataTexture(d,N,N,THREE.RGBAFormat); tx.magFilter=tx.minFilter=THREE.LinearFilter; tx.needsUpdate=true;
  const m=new THREE.PointsMaterial({size:0.11,map:tx,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}), P=new THREE.Points(g,m); P.frustumCulled=false; scene.add(P);
  return {n,p,c,g,P,m,s:Array.from({length:n},()=>({x:rand(-17,17),y:rand(0.2,3.6),z:rand(-17,17),a:rand(0,6.28),f:rand(0.5,1.4)}))}; })();
function moteTick(dt){ const M=MOTE, on=MDW.on&&running&&player&&!player.indoors&&!player.under&&SB.w<0.5&&weather.amt<0.4&&!BM.open; M.P.visible=!!on; if(!on) return; const t=performance.now()/1000, nt=nightAmount(), fire=nt>0.55, k=fire?0.55+0.45*nt:0.3*(1-nt); M.m.size=fire?0.2:0.075;
  for(let i=0;i<M.n;i++){ const s=M.s[i]; s.x+=(Math.sin(t*0.5*s.f+s.a)*0.5+(fire?0:0.35))*dt; s.z+=Math.cos(t*0.43*s.f+s.a*2)*0.5*dt; let dx=s.x-(player.x%34), x=s.x, z=s.z; const w=(v,c)=>{ let q=(v-c+17)%34; if(q<0) q+=34; return c-17+q; }; x=w(s.x,player.x); z=w(s.z,player.z);
    const gy=Math.max(groundAt(x,z),0), y=gy+(fire?0.35+s.y*0.5:s.y)+Math.sin(t*0.9*s.f+s.a)*0.25, b=k*(fire?Math.pow(Math.max(0,Math.sin(t*1.5*s.f+s.a*3)),3):0.6+0.4*Math.sin(t*2+s.a)), o=i*3; M.p[o]=x; M.p[o+1]=y; M.p[o+2]=z; M.c[o]=b*(fire?0.85:1); M.c[o+1]=b*(fire?1:0.95); M.c[o+2]=b*(fire?0.3:0.75); }
  M.g.attributes.position.needsUpdate=true; M.g.attributes.color.needsUpdate=true; }

