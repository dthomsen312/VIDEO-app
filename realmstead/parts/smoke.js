// ================= chimney smoke =================
// In every town some homes have their fire lit: smoke leaves the chimney pots, swells and thins as it climbs, and
// leans over with the wind the trees and clouds feel. Seen from far off it marks where people live (the critic's tenth
// point: "the first village as a landmark from spawn; raise its smoke above the horizon"). One drawing for all of it:
// a plume is a column of puffs the graphics chip moves; here we only choose the plumes within sight (every 0.6 s, or
// when a town is built again) and set the light and the wind. A town's plumes are found as its homes are drawn
// (cityMeshGen notes each chimney's top: homeParts, h._chim), so they always stand on the pots.
const SMOKE=(()=>{
  const K=24, MAXS=160, RANGE=720, LIFE=13, T=128, d=new Uint8Array(T*T*4), rr=k=>{ const v=Math.sin(k*127.1+311.7)*43758.5453; return v-Math.floor(v); };
  // four soft, lumpy puffs on one 2x2 sheet; each fades to nothing before the edge of its square, so a puff turned any
  // way never picks up its neighbour
  for(let c=0;c<4;c++){ const ox=(c&1)*64, oy=(c>>1)*64, L=[];
    for(let b=0;b<7;b++){ const a=rr(c*31+b)*6.283, r=rr(c*17+b+5)*0.34; L.push([Math.cos(a)*r,Math.sin(a)*r,0.34+rr(c*13+b+9)*0.2]); }
    for(let j=0;j<64;j++) for(let i=0;i<64;i++){ const x=(i+0.5)/32-1, y=(j+0.5)/32-1; let m=0; for(const [bx,by,br] of L) m+=Math.exp(-((x-bx)*(x-bx)+(y-by)*(y-by))/(br*br)*1.1);
      const r=Math.hypot(x,y), edge=1-smooth(0.6,0.98,r), n=0.78+0.22*Math.sin(x*9.1+c)*Math.sin(y*8.3-c*2.0), a=Math.max(0,Math.min(1,Math.min(1,m*1.15)*edge*n)), o=((oy+j)*T+ox+i)*4;
      d[o]=d[o+1]=d[o+2]=255; d[o+3]=Math.round(255*a); } }
  const tex=new THREE.DataTexture(d,T,T,THREE.RGBAFormat); tex.magFilter=THREE.LinearFilter; tex.minFilter=THREE.LinearMipmapLinearFilter; tex.generateMipmaps=true; tex.needsUpdate=true;
  const geo=new THREE.InstancedBufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([-0.5,-0.5,0, 0.5,-0.5,0, 0.5,0.5,0, -0.5,0.5,0],3)); geo.setIndex([0,1,2,0,2,3]);
  const aS=new Float32Array(MAXS*K*4), aP=new Float32Array(MAXS*K*2), attS=new THREE.InstancedBufferAttribute(aS,4), attP=new THREE.InstancedBufferAttribute(aP,2);
  attS.setUsage(THREE.DynamicDrawUsage); attP.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aS',attS); geo.setAttribute('aP',attP); geo.instanceCount=0;
  const U=THREE.UniformsUtils.merge([THREE.UniformsLib.fog]);
  Object.assign(U,{uT:{value:0},uLife:{value:LIFE},uW:{value:new THREE.Vector3(1,0,0)},uLit:{value:new THREE.Color(0.6,0.6,0.6)},tP:{value:tex},uHaze:TEXU.uHaze,uSunD:TEXU.uSunD,uSunC:TEXU.uSunC});
  const mat=new THREE.ShaderMaterial({uniforms:U,fog:true,transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 aS; attribute vec2 aP; uniform float uT,uLife; uniform vec3 uW;
varying vec2 vUv; varying float vA,vU,vY,vCell; varying vec3 vWp;
void main(){
  float sd=aS.w, u=fract(uT/uLife+aP.x+sd*7.13);
  // it leaves the pots briskly and slows as it cools; a gale keeps it low and lays it over
  float y=19.0*(1.0-0.45*uW.z)*(0.7*u+0.3*(1.0-(1.0-u)*(1.0-u))), dr=(1.2*u+8.0*u*u)*(0.6+1.6*uW.z), ph=sd*40.0+aP.x*17.0, dc=length(aS.xz-cameraPosition.xz);
  vec3 c=aS.xyz+vec3(uW.x*dr+sin(uT*0.31+ph)*1.4*u,y,uW.y*dr+cos(uT*0.27+ph*1.3)*1.4*u);
  // (seen from far off a plume reads as one soft column: its puffs are drawn wider there)
  float sz=(1.0+6.0*pow(u,0.75))*(1.0+0.7*smoothstep(120.0,520.0,dc)), an=sd*6.283+u*(fract(sd*13.7)>0.5?1.4:-1.4), ca=cos(an), sa=sin(an);
  vec2 q=position.xy; vUv=vec2(ca*q.x-sa*q.y,sa*q.x+ca*q.y)+0.5; vY=q.y+0.5; vU=u; vCell=floor(fract(sd*91.7+aP.x*3.0)*4.0);
  vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  vec3 wp=c+(rt*q.x+up*q.y)*sz; vWp=wp;
  vec4 mv=viewMatrix*vec4(wp,1.0); gl_Position=projectionMatrix*mv;
  // fading in at the pots and out as it spreads; gone in the last stretch of sight, and thinned right at the eye
  vA=aP.y*smoothstep(0.0,0.012,u)*pow(1.0-u,1.2)*(1.0-0.3*uW.z)*(1.0-smoothstep(560.0,700.0,dc))*smoothstep(1.5,5.0,-mv.z);
}`,
    fragmentShader:`uniform sampler2D tP; uniform vec3 uLit,uSunD,uSunC,fogColor; uniform vec4 uHaze;
varying vec2 vUv; varying float vA,vU,vY,vCell; varying vec3 vWp;
void main(){
  vec2 e=vUv-0.5; if(dot(e,e)>0.25) discard;
  float a=texture2D(tP,vec2(mod(vCell,2.0),floor(vCell*0.5))*0.5+vUv*0.5).a*vA; if(a<0.004) discard;
  vec3 rd=vWp-cameraPosition; float rl=length(rd); rd/=max(rl,0.001); float sd=max(dot(rd,uSunD),0.0);
  // lit by the sky from above, a little darker where it is thick by the pots, the sun shining through it
  vec3 col=uLit*(0.8+0.25*vY)*(0.86+0.2*vU)+uSunC*pow(sd,6.0)*0.5;
  // the haze the land has (HAZE_GLSL), so far plumes sit in the same air
  float hz=(1.0-exp(-max(0.0,rl-uHaze.x)*uHaze.y))*uHaze.w*mix(1.0,exp(-max(0.0,vWp.y-14.0)*uHaze.z),0.75);
  vec3 hc=fogColor*fogColor*vec3(0.62,0.80,1.02)+uSunC*(pow(sd,6.0)*0.16+pow(sd,48.0)*0.2); col=mix(col,hc,clamp(hz,0.0,1.0));
  gl_FragColor=vec4(sqrt(max(col,0.0)),a);
}`});
  const mesh=new THREE.Mesh(geo,mat); mesh.frustumCulled=false; mesh.renderOrder=3; mesh.visible=false; scene.add(mesh);
  return {K,MAXS,RANGE,geo,aS,aP,attS,attP,U,mat,mesh,list:[],n:0,t:0,cx:1e9,cz:1e9,inH:null,dirty:true,off:false}; })();
// the homes of a town whose fire is lit: about two in five, always at least two where there are three or more
function smokeLit(L){ if(L.length<=2) return L.slice(0,1); L=L.slice().sort((a,b)=>a.s-b.s); return L.slice(0,Math.max(2,Math.round(L.length*0.42))); }
function smokePick(cx,cz,inH){ const S=SMOKE, L=[];
  for(const c of CITIES){ if(!c.smoke||!c.smoke.length||Math.hypot(c.x-cx,c.z-cz)-(c.R||60)>S.RANGE) continue;
    for(const s of c.smoke){ if(s.h===inH) continue; const d=Math.hypot(s.x-cx,s.z-cz); if(d<S.RANGE) L.push([d,s]); } }
  if(L.length>S.MAXS){ L.sort((a,b)=>a[0]-b[0]); L.length=S.MAXS; }
  let same=L.length===S.list.length; if(same) for(let i=0;i<L.length;i++) if(L[i][1]!==S.list[i]){ same=false; break; }
  if(same) return;
  S.list=L.map(e=>e[1]); const K=S.K;
  for(let i=0;i<S.list.length;i++){ const s=S.list[i], st=0.34+0.12*((s.s*7.7)%1); for(let k=0;k<K;k++){ const o=i*K+k; S.aS[o*4]=s.x; S.aS[o*4+1]=s.y; S.aS[o*4+2]=s.z; S.aS[o*4+3]=s.s; S.aP[o*2]=k/K; S.aP[o*2+1]=st; } }
  S.n=S.list.length; S.geo.instanceCount=S.n*K; S.attS.needsUpdate=true; S.attP.needsUpdate=true; }
const _smc=new THREE.Color();
function smokeTick(dt){ const S=SMOKE, U=S.U;
  U.uT.value+=running&&paused?0:Math.max(0,Math.min(dt||0,0.1));
  U.uW.value.set(Math.cos(windDir),Math.sin(windDir),weather.amt);
  U.uLit.value.copy(hemi.color).multiplyScalar(hemi.intensity*0.95).add(_smc.copy(sun.color).multiplyScalar(sun.intensity*0.5)).multiplyScalar(0.23);
  const cx=camera.position.x, cz=camera.position.z, inH=running&&player&&player.inHouse||null;
  S.t-=dt||0; if(S.dirty||S.t<=0||inH!==S.inH||Math.hypot(cx-S.cx,cz-S.cz)>40){ S.t=0.6; S.dirty=false; S.inH=inH; S.cx=cx; S.cz=cz; smokePick(cx,cz,inH); }
  S.mesh.visible=S.n>0&&!S.off&&!(running&&player&&player.under); }
