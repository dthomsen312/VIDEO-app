// ================= the other beasts: hide and hair, and the plain figures' legs (edits179) =================
// (the owner: "it all just looks like Roblox stuff") The artist's beasts are cut in flat facets of one colour each: their light is smoothed over every edge that is not a
// real one, and their coats have hair (streaks along the body, down the legs), a darker back and a paler belly, worked out in the shader where they stand at rest
const FUR_PARS=`
varying vec3 vR; varying vec3 vRn;
void furSurface(inout vec3 c){ vec3 p=vR, n=normalize(vRn); float px=max(length(dFdx(p)),length(dFdy(p))), fine=1.0-smoothstep(0.008,0.05,px), leg=1.0-smoothstep(1.5,2.1,p.y), pk=floor(c.r*0.5);
  // (a coat with a pattern is marked in its colour, 2 more for each: 1 a cow's patches, 2 a pig's spots, 3 a tiger's stripes)
  if(pk>0.5){ c-=vec3(2.0*pk); float v; if(pk<1.5) v=smoothstep(0.55,0.59,vnz(vec2(p.z*0.62+1.7,p.y*0.5+p.x*0.9))+0.12*vnz(vec2(p.z*3.7,p.y*3.1+p.x*2.0))); else if(pk<2.5) v=0.92*smoothstep(0.66,0.72,vnz(vec2(p.z*1.1+4.0,p.y*1.2+p.x*1.5))+0.1*vnz(p.zy*4.3)); else v=0.94*smoothstep(0.32,0.62,sin(p.z*6.4+2.6*vnz(vec2(p.z*1.1,p.y*1.5+p.x))+p.y*0.5)+0.9*vnz(vec2(p.z*1.9+7.0,p.y*2.4+p.x*2.0))-0.45); c=mix(c,vec3(0.125,0.108,0.098),v); }
  float dk=max(c.r,max(c.g,c.b));
  vec3 nn=normalize(vClayN); if(!gl_FrontFacing) nn=-nn; sOn=1.0; sAO=1.0;
  float a=vnz(vec2(p.z*5.0+p.y*2.0,p.y*30.0+p.x*24.0)), b=vnz(vec2(p.x*26.0+p.z*24.0,p.y*5.0)), h=mix(a,b,leg), n1=vnz(p.zy*0.8+p.x*0.6+3.0), n2=vnz(p.zy*2.7+p.x*2.1+7.0);
  if(dk<0.115){ sRough=0.2; sSpec=0.06; sWN=nn; } else { c*=mix(1.0,0.8+0.4*h,0.35+0.65*fine); c*=0.9+0.12*n1+0.08*n2; c*=1.02-0.13*n.y; sWN=normalize(nn+(h-0.5)*0.34*fine*vec3(0.0,1.0,0.0)); sRough=0.8; sSpec=0.03; } }
`;
const furShader=sh=>{ clayShader(sh); sh.vertexShader='varying vec3 vR; varying vec3 vRn;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvR=position; vRn=normal;'); sh.fragmentShader=sh.fragmentShader.replace('void main() {',FUR_PARS+'\nvoid main() {').replace(CLAY_SURF,'furSurface(diffuseColor.rgb); clayWeather(diffuseColor.rgb);'); };
const furMat=o=>{ const m=toonMat(o); m.onBeforeCompile=furShader; m.customProgramCacheKey=()=>'fur'; return m; };
// each corner's light the mean of the faces that meet there, but for those across a real edge (over about 70 degrees)
function furNormals(pos,nrm){ const n=pos.length/3, at=new Map(), out=new Float32Array(nrm.length), nx=new Int32Array(n).fill(-1); for(let i=0;i<n;i++){ const k=(Math.round(pos[i*3]*500)*73856093)^(Math.round(pos[i*3+1]*500)*19349663)^(Math.round(pos[i*3+2]*500)*83492791), h=at.get(k); if(h!==undefined) nx[i]=h; at.set(k,i); }
  for(const h of at.values()) for(let i=h;i>=0;i=nx[i]){ let x=0, y=0, z=0; const a=nrm[i*3], b=nrm[i*3+1], c=nrm[i*3+2]; for(let j=h;j>=0;j=nx[j]){ const u=nrm[j*3], v=nrm[j*3+1], w=nrm[j*3+2]; if(a*u+b*v+c*w>0.33){ x+=u; y+=v; z+=w; } } const l=Math.hypot(x,y,z)||1; out[i*3]=x/l; out[i*3+1]=y/l; out[i*3+2]=z/l; } return out; }
function furBase(k){ const a=beastBase(k).attributes; a.normal.array.set(furNormals(a.position.array,a.normal.array)); a.normal.needsUpdate=true; }
// ---- the four legs of a plain figure, farther off than the models go: moved by the ground it covers, the lowest foot always on it ----
function walkLegs(R,m,dt){ const p=R.g.position, mv=R.lx===undefined?0:Math.hypot(p.x-R.lx,p.z-R.lz), s=R.g.scale.x||1; R.lx=p.x; R.lz=p.z; const v=dt>0?Math.min(mv/dt,20):0; R.sv=lerp(R.sv||0,v,Math.min(1,dt*6));
  const a=R.amt, H=R.legs[2].userData.w[1]*s, Fr=Math.max(0.03,R.sv*R.sv/(9.81*H)), run=R.gt=Fr>(R.gt===2?1.8:2.3)?2:Fr>(R.gt>=1?0.5:0.62)?1:0, lam=2.05*H*Math.pow(Fr,0.3), K=GAIT[run===2?GAITS.cat.has(R.kind)?'bound':'gallop':run?'trot':'walk']; if(mv<3) R.ph=gFr((R.ph===undefined?m.roll||0:R.ph)+mv/lam);
  let low=1e9; for(let i=0;i<4;i++){ const j=(i+2)%4, L=R.legs[i], l=R.lows[i], hip=L.userData.w[1], kn=l?l.userData.w[1]:hip/2, d=Math.min(K.d[i<2?1:0],0.92*hip*s/lam), S=Math.min(lam*d/s,1.3*hip), u=gFr(R.ph-K.o[j]); let z, f=0; if(u<d) z=S/2-S*u/d; else { const w=(u-d)/(1-d); z=-S/2+S*w*w*(3-2*w); f=Math.sin(Math.PI*Math.pow(w,0.85))*(run===2?1.25:run?0.95:0.7); }
    const th=-Math.asin(clamp(z/hip,-0.8,0.8))*a-(i<2?f*0.35:-f*0.05)*a; L.rotation.x=th; if(l) l.rotation.x=f*a+0.02; if(u<d||a<0.5){ const y=hip-(hip-kn)*Math.cos(th)-kn*Math.cos(th+(l?l.rotation.x:0)); if(y<low) low=y; } }
  R.lowY=lerp(R.lowY||0,low<1e8?-low:0,Math.min(1,dt*32)); R.inner.position.y=R.lowY;
  if((R.pt=(R.pt===undefined?m.roll||0:R.pt)-dt)<0&&m.y!==undefined&&!featAt(m.x,m.z)){ R.pt=0.35; const y=R.g.rotation.y, sx=Math.sin(y)*0.7, cx=Math.cos(y)*0.7, h=(x,z)=>{ const g=beastGround(m,x,z); return g===null?m.y:g; }; R.pw=clamp(Math.atan2(h(m.x-sx,m.z-cx)-h(m.x+sx,m.z+cx),1.4),-0.6,0.6); } R.pit=lerp(R.pit||0,R.pw||0,Math.min(1,dt*5)); R.inner.rotation.x=R.pit+(run===2?Math.sin(6.2832*(R.ph-0.3))*0.05*a:0); }
