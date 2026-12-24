// ---- (edits117) the rivers' flow round the camera: a 64 by 64 map of riverFlow's own 6 m cells (384 m across), each texel
// holding the cell of the window round the camera that falls on it (the map rolls with the camera, a texel at a time), so
// the water's ripples can run with each river's current. R,G: the current (m/s, to 4 each way); B: river (255), the still
// water at a river's mouth (128: it carries half its neighbours' current on), none (0); A: water (255) or land (0).
const FLOWM={N:64,S:6,ptr:0,at:new Int32Array(64*64*2).fill(-2147483647),data:new Uint8Array(64*64*4),tex:null,dirty:false,
  // (a test hook) a cell's flow as the map holds it, if the cell is in the map now
  read(i,j){ const N=this.N, t=(((j%N)+N)%N)*N+(((i%N)+N)%N); if(this.at[t*2]!==i||this.at[t*2+1]!==j) return null; const D=this.data, o=t*4;
    return {vx:(D[o]-128)/127*4,vz:(D[o+1]-128)/127*4,river:D[o+2]/255,water:D[o+3]/255}; }};
for(let t=0;t<64*64;t++){ FLOWM.data[t*4]=FLOWM.data[t*4+1]=128; }
FLOWM.tex=new THREE.DataTexture(FLOWM.data,64,64,THREE.RGBAFormat);
FLOWM.tex.wrapS=FLOWM.tex.wrapT=THREE.RepeatWrapping; FLOWM.tex.magFilter=FLOWM.tex.minFilter=THREE.LinearFilter; FLOWM.tex.generateMipmaps=false; FLOWM.tex.needsUpdate=true;
WATR.U.tF={value:FLOWM.tex}; WATR.U.uFC={value:new THREE.Vector2(1e6,1e6)};
// one cell: a river's own current; still water by a river's mouth carries half its river neighbours' current on
function flowCell(i,j,o){ const D=FLOWM.data, X=i*6+3, Z=j*6+3, f=riverFlow(X,Z), wt=heightAt(X,Z)<-0.4;
  let vx=0, vz=0, mk=0;
  if(f){ vx=f.dx*f.speed; vz=f.dz*f.speed; mk=255; }
  else if(wt){ let n=0; for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ if(!a&&!b) continue; const g=riverFlow(X+a*6,Z+b*6); if(g){ vx+=g.dx*g.speed; vz+=g.dz*g.speed; n++; } }
    if(n){ vx*=0.5/n; vz*=0.5/n; mk=128; } }
  D[o]=Math.round(clamp(vx/4,-1,1)*127+128); D[o+1]=Math.round(clamp(vz/4,-1,1)*127+128); D[o+2]=mk; D[o+3]=wt?255:0; }
// a slice of the map a frame (a whole new window, after a jump, fills over a few frames: at most half a millisecond each)
function flowTick(){
  const F=FLOWM, N=F.N, S=F.S, cx=Math.floor(camera.position.x/S), cz=Math.floor(camera.position.z/S), x0=cx-N/2, z0=cz-N/2, t0=performance.now();
  for(let n=0;n<1024;n++){ const t=F.ptr; F.ptr=t+1===N*N?0:t+1; const ti=t%N, tj=(t/N)|0, i=x0+(((ti-x0)%N)+N)%N, j=z0+(((tj-z0)%N)+N)%N;
    if(F.at[t*2]===i&&F.at[t*2+1]===j) continue;
    F.at[t*2]=i; F.at[t*2+1]=j; flowCell(i,j,t*4); F.dirty=true;
    if(performance.now()-t0>0.5) break; }
  if(F.dirty){ F.tex.needsUpdate=true; F.dirty=false; }
  WATR.U.uFC.value.set((cx+0.5)*S,(cz+0.5)*S);
}
