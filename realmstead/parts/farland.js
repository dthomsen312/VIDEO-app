// ---- the far land: past the loaded chunks, the land out to the horizon is one light backdrop, its shape and colours the land's own.
// Wherever a real chunk is loaded the backdrop is cut away, so walking toward the distance turns it into real land, chunk by chunk.
// (edits148) A finer net of rings, some of its points drawn onto the shore so the water's edge runs true; each point carries its colour
// and how thick the grass is, its light and how far it stands over the snow line, and the woods that stand there (their crowns' colour
// and how much of the ground they cover), for past the reach of the far trees. Kept in bytes: twice the points for no more to send
const FARL={mesh:null,cx:1e9,cz:1e9,job:null,R0:24,R1:3300,RINGS:112,SEG:336,MN:32,WH:6.5};
FARL.maskData=new Uint8Array(FARL.MN*FARL.MN*4);
FARL.maskTex=new THREE.DataTexture(FARL.maskData,FARL.MN,FARL.MN,THREE.RGBAFormat); FARL.maskTex.magFilter=FARL.maskTex.minFilter=THREE.NearestFilter;
FARL.U={mask:{value:FARL.maskTex},maskO:{value:new THREE.Vector2()},maskS:{value:FARL.MN*CHUNK},uWoodR:{value:13*CHUNK}};
FARL.mat=toonMat({vertexColors:true});
FARL.mat.onBeforeCompile=sh=>{ landShader(sh); Object.assign(sh.uniforms,FARL.U);
  sh.vertexShader='attribute vec4 wood;\nattribute float over;\nuniform float uWoodR;\nvarying vec4 vWood;\nvarying float vOver;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWood=wood; vOver=over; transformed.y+='+FARL.WH.toFixed(1)+'*min(1.0,wood.a*1.6)*smoothstep(uWoodR*0.99,uWoodR*1.05,distance((modelMatrix*vec4(position,1.0)).xz,cameraPosition.xz));');
  sh.fragmentShader='#define FARLAND\nuniform float uWoodR;\nvarying vec4 vWood;\nvarying float vOver;\nuniform sampler2D mask; uniform vec2 maskO; uniform float maskS;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{ vec2 mu=(vClayP.xz-maskO)/maskS; if(mu.x>0.0&&mu.y>0.0&&mu.x<1.0&&mu.y<1.0&&texture2D(mask,mu).r>0.5) discard; }'); };
FARL.mat.customProgramCacheKey=()=>'farland';
const farRingR=i=>FARL.R0*Math.pow(FARL.R1/FARL.R0,i/(FARL.RINGS-1));
// (edits83) the rings knit into one surface, the same for every far land, wound so each face looks up (v123): made once
FARL.IDX=(()=>{ const S=FARL.SEG, I=new Uint16Array((FARL.RINGS-1)*S*6); let o=0;
  for(let i=0;i<FARL.RINGS-1;i++) for(let j=0;j<S;j++){ const a=i*S+j, b=i*S+(j+1)%S, c=(i+1)*S+j, d=(i+1)*S+(j+1)%S;
    if(i%2){ I[o++]=a; I[o++]=d; I[o++]=c; I[o++]=a; I[o++]=b; I[o++]=d; } else { I[o++]=a; I[o++]=b; I[o++]=c; I[o++]=b; I[o++]=d; I[o++]=c; } }
  return I; })();
// how much of the ground the woods' crowns cover in a country (as genObjs sows them), and the crowns' colour
function woodCover(b,h,m,x,z){
  if(h<2.6||h>60) return 0; const g=vnoise(x/40,z/40,55); let p;
  if(h>38) p=0.04+0.2*g; else switch(b){
    case B_DESERT: case B_MESA: case B_TUNDRA: case B_ICE: return 0;
    case B_JUNGLE: p=0.33; break; case B_SAVANNA: p=0.035; break; case B_SWAMP: p=0.14; break; case B_PLAINS: p=0.016; break;
    case B_TAIGA: p=0.12+0.22*g; break; case B_BLOSSOM: p=0.3; break; case REG_CLAY: p=0.03; break; case REG_FIELD: p=0.007; break;
    default: p=Math.min(0.6,0.03+0.55*smooth(0.5,0.68,m)*(0.4+g)); }
  return Math.min(1,p*2.7); }
const WOODC={key:'',m:{}}, _wo={t:TREE,x:0,z:0,hue:0,v:1,pink:false};
function woodColor(b,h){
  if(WOODC.key!==SB.key){ WOODC.key=SB.key; WOODC.m={}; } const k=h>=38?-2:b; let c=WOODC.m[k]; if(c) return c; c=WOODC.m[k]=new THREE.Color();
  if(b===B_JUNGLE&&h<38) return c.copy(CROWN_C[JUNGLE]); if(b===B_SAVANNA&&h<38) return c.copy(CROWN_C[ACACIA]); if(b===B_SWAMP&&h<38) return c.copy(CROWN_C[WILLOW]);
  const q=new THREE.Color(); let r=0, g=0, l=0; _wo.t=h>=38||b===B_TAIGA?PINE:TREE; _wo.pink=b===B_BLOSSOM;
  for(let i=0;i<4;i++){ _wo.hue=i; _wo.x=i*7; canopyColor(_wo,q); r+=q.r; g+=q.g; l+=q.b; } return c.setRGB(r/4,g/4,l/4); }
function farLandStart(cx,cz){
  const n=FARL.RINGS*FARL.SEG; FARL.job={cx,cz,st:0,k:0,n,pos:new Float32Array(n*3),h:new Float32Array(n),mv:[],nf:new Float32Array(n*3),col:new Uint8Array(n*4),nrm:new Int8Array(n*4),wood:new Uint8Array(n*4)};
}
// its work a slice at a time, ms a frame: where each point stands; the shore; the light, as three.js's computeVertexNormals works it
// out (each face's cross product added to its corners, in the faces' order, then each made one long); the colours; then all of it
// swapped in at once
function farLandStep(ms){
  const J=FARL.job; if(!J) return; const t0=performance.now(), S=FARL.SEG, R=FARL.RINGS, P=J.pos, H=J.h, N=J.nf, n=J.n, I=FARL.IDX, nf=I.length/3, byte=v=>v<=0?0:v>=1?255:Math.round(v*255);
  while(J.st===0){ if(performance.now()-t0>=ms) return;
    for(let q=0;q<24&&J.k<n;q++,J.k++){ const k=J.k, i=(k/S)|0, r=farRingR(i), a=(k%S+(i%2)*0.5)/S*6.283185307, lx=Math.cos(a)*r, lz=Math.sin(a)*r; P[k*3]=lx; P[k*3+2]=lz; H[k]=heightAt(J.cx+lx,J.cz+lz); }
    if(J.k>=n){ J.k=0; J.st=1; } }
  // a point by the water stands on the shore itself when the shore crosses one of its sides nearer to it than to the next
  while(J.st===1){ if(performance.now()-t0>=ms) return;
    for(let q=0;q<96&&J.k<n;q++,J.k++){ const k=J.k, i=(k/S)|0, j=k%S, h0=H[k], up=h0>0; let bt=0.5, bi=-1;
      for(let d=0;d<4;d++){ const m=d===0?(i>0?k-S:-1):d===1?(i<R-1?k+S:-1):d===2?i*S+(j+1)%S:i*S+(j+S-1)%S; if(m<0||(H[m]>0)===up) continue; const t=h0/(h0-H[m]); if(t<bt){ bt=t; bi=m; } }
      if(bi<0) continue; const x0=P[k*3], z0=P[k*3+2], dx=P[bi*3]-x0, dz=P[bi*3+2]-z0; let a=0, ha=h0, b=1, hb=H[bi], t=bt;
      for(let u=0;u<2;u++){ const h=heightAt(J.cx+x0+dx*t,J.cz+z0+dz*t); if((h>0)===up){ a=t; ha=h; } else { b=t; hb=h; } t=a+(b-a)*ha/(ha-hb); }
      if(t<0.6) J.mv.push(k,x0+dx*t,z0+dz*t); }
    if(J.k>=n){ for(let q=0;q<J.mv.length;q+=3){ const k=J.mv[q]; P[k*3]=J.mv[q+1]; P[k*3+2]=J.mv[q+2]; H[k]=0; } J.k=0; J.st=2; } }
  // sunk a little below the real land, so the seams never stand proud; not at the shore
  while(J.st===2){ if(performance.now()-t0>=ms) return;
    for(let q=0;q<512&&J.k<n;q++,J.k++){ const k=J.k, h=H[k]; P[k*3+1]=h>0?h-Math.min(0.6+Math.min(farRingR((k/S)|0),300)*0.002,h*0.6):Math.max(h,-14); }
    if(J.k>=n){ J.k=0; J.st=3; } }
  while(J.st===3){ if(performance.now()-t0>=ms) return;
    for(let q=0;q<256&&J.k<nf;q++,J.k++){ const i=J.k*3, a=I[i]*3, b=I[i+1]*3, c=I[i+2]*3;
      const bx=P[b], by=P[b+1], bz=P[b+2], cbx=P[c]-bx, cby=P[c+1]-by, cbz=P[c+2]-bz, abx=P[a]-bx, aby=P[a+1]-by, abz=P[a+2]-bz;
      const x=cby*abz-cbz*aby, y=cbz*abx-cbx*abz, z=cbx*aby-cby*abx;
      const ax=N[a]+x, ay=N[a+1]+y, az=N[a+2]+z, bx2=N[b]+x, by2=N[b+1]+y, bz2=N[b+2]+z, cx=N[c]+x, cy=N[c+1]+y, cz=N[c+2]+z;
      N[a]=ax; N[a+1]=ay; N[a+2]=az; N[b]=bx2; N[b+1]=by2; N[b+2]=bz2; N[c]=cx; N[c+1]=cy; N[c+2]=cz; }
    if(J.k>=nf){ J.k=0; J.st=4; } }
  while(J.st===4){ if(performance.now()-t0>=ms) return;
    for(let q=0;q<24&&J.k<n;q++,J.k++){ const k=J.k, o=k*4, x=J.cx+P[k*3], z=J.cz+P[k*3+2], h=H[k], nx=N[k*3], nyy=N[k*3+1], nz=N[k*3+2], l=1/(Math.sqrt(nx*nx+nyy*nyy+nz*nz)||1);
      J.nrm[o]=Math.round(nx*l*127); J.nrm[o+1]=Math.round(nyy*l*127); J.nrm[o+2]=Math.round(nz*l*127);
      // (the net's faces, tens of metres wide, are gentler than the land's own slopes: steeper by that much)
      const sl=Math.sqrt(nx*nx+nz*nz)/Math.max(nyy,1e-6)*(1+Math.min(0.9,farRingR((k/S)|0)*0.0009)), ny=1/Math.sqrt(1+sl*sl), m=moistAt(x,z), bio=biomeAt(x,z,h,m,0), hot=bio===B_DESERT||bio===B_JUNGLE||bio===B_SAVANNA||bio===B_MESA, cc=CITIES.length?cityMapColor(x,z):null;
      let gv=0, wv=0; if(cc) tmpC.set(cc);
      else { terrainColor(Math.min(h,SB.snow-0.01),1,m,0.5,tmpC,bio,0,x,z); const st=h>1.5&&bio!==B_ICE?1-smooth(0.68,0.82,ny):0; if(st>0&&bio!==B_MESA) tmpC.lerp(tmpC2.copy(SB.pal.rock).lerp(SB.pal.cliff,1-smooth(0.5,0.7,ny)),st);
        gv=mdwDensity(bio,h)*(1-st); wv=woodCover(bio,h,m,x,z)*smooth(0.66,0.8,ny); }
      J.col[o]=byte(tmpC.r); J.col[o+1]=byte(tmpC.g); J.col[o+2]=byte(tmpC.b); J.col[o+3]=byte(gv);
      J.nrm[o+3]=hot||cc?-127:Math.round(clamp((h-snowLn(bio))/40,-1,1)*127);
      if(wv>0){ const w=woodColor(bio,h); J.wood[o]=byte(w.r); J.wood[o+1]=byte(w.g); J.wood[o+2]=byte(w.b); J.wood[o+3]=byte(wv); } }
    if(J.k>=n){ J.k=0; J.st=5; } }
  if(ms<1e6&&performance.now()-t0>0.25) return;
  const g=new THREE.BufferGeometry(), at=(a,arr,s,off)=>g.setAttribute(a,new THREE.InterleavedBufferAttribute(arr,s,off,true)), ci=new THREE.InterleavedBuffer(J.col,4), ni=new THREE.InterleavedBuffer(J.nrm,4), wi=new THREE.InterleavedBuffer(J.wood,4);
  g.setAttribute('position',new THREE.BufferAttribute(P,3)); at('color',ci,3,0); at('grow',ci,1,3); at('normal',ni,3,0); at('over',ni,1,3); at('wood',wi,4,0); g.setIndex(new THREE.BufferAttribute(I,1)); g.computeBoundingSphere();
  if(!FARL.mesh){ FARL.mesh=new THREE.Mesh(g,FARL.mat); FARL.mesh.frustumCulled=false; scene.add(FARL.mesh); } else { FARL.mesh.geometry.dispose(); FARL.mesh.geometry=g; }
  FARL.mesh.position.set(J.cx,0,J.cz); FARL.cx=J.cx; FARL.cz=J.cz; FARL.job=null;
}
