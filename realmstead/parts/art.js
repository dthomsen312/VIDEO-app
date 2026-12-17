// ================= the look: real surfaces under real light (v201) =================
// Every surface is drawn from pictures of the thing itself (grass, earth, layered rock, snow, cobbles, dressed stone,
// plaster, tiles, timber, thatch, bark, leaves), laid on by where the surface stands and which way it faces. The light
// is worked out in true proportion (linear), with the sky filling the shade, the sun shining through leaves, and the
// air between you and the hills taking on the colour of the sky and the glow of the sun.
// Pictures: Quaternius (Stylized Nature, Medieval Village), Poly Haven, ambientCG. All CC0.
const TMEAN=@MEAN@;
const TEXU={tA:{value:null},tN:{value:null},tL:{value:null},tB:{value:null},tBn:{value:null},tW:{value:null},tC:{value:null},tMean:{value:TMEAN.map(m=>new THREE.Vector3(m[0],m[1],m[2]))},
  uSunD:{value:new THREE.Vector3(0.4,0.7,0.3)},uSunC:{value:new THREE.Color(1,0.9,0.7)},uHaze:{value:new THREE.Vector4(40,0.0011,0.006,1)},uWin:{value:0},uFrame:{value:0}};
const ART={n:0,need:9,ready:false,err:null};
function texArr(d,w,h,n,o){ const t=new THREE.DataTexture2DArray(d,w,h,n); t.format=THREE.RGBAFormat; t.type=THREE.UnsignedByteType; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=w>1?THREE.LinearMipmapLinearFilter:THREE.LinearFilter; t.generateMipmaps=w>1; t.anisotropy=w>1?6:1; t.needsUpdate=true; if(w>1) t.onUpdate=()=>{ t.image.data=null; }; return t; }
{ const one=(n,f)=>{ const d=new Uint8Array(n*4); for(let i=0;i<n;i++) d.set(f(i),i*4); return texArr(d,1,1,n); };
  TEXU.tA.value=one(14,i=>TMEAN[i].map(v=>Math.round(Math.sqrt(v)*255)).concat(255)); TEXU.tN.value=one(14,()=>[128,128,128,255]); TEXU.tL.value=one(13,()=>[200,200,200,255]); TEXU.tB.value=one(5,()=>[110,85,65,255]); TEXU.tBn.value=one(5,()=>[128,128,255,255]);
  const flat2=(r,g,b)=>{ const t=new THREE.DataTexture(new Uint8Array([r,g,b,255]),1,1,THREE.RGBAFormat); t.needsUpdate=true; return t; }; TEXU.tW.value=flat2(128,128,128); TEXU.tC.value=flat2(200,0,0); }
function artLoad(){
  const small=(navigator.deviceMemory&&navigator.deviceMemory<4)||renderer.capabilities.maxTextureSize<4096, G=small?512:1024;
  const pic=u=>fetch('art/'+u).then(r=>{ if(!r.ok) throw new Error(u+' '+r.status); return r.blob(); }).then(b=>createImageBitmap(b)).then(b=>{ ART.n++; artBar(); return b; });
  const cut=(b,w,n,out,at,ch)=>{ const c=document.createElement('canvas'); c.width=c.height=w; const g=c.getContext('2d',{willReadFrequently:true}), sh=b.height/n; for(let i=0;i<n;i++){ g.drawImage(b,0,i*sh,b.width,sh,0,0,w,w); const d=g.getImageData(0,0,w,w).data, o=(at+i)*w*w*4; if(ch) for(let k=0;k<d.length;k+=4) out[o+k+3]=d[k]; else out.set(d,o); } };
  const strip=(u,w,n)=>pic(u).then(b=>{ const o=new Uint8Array(w*w*4*n); cut(b,w,n,o,0); return texArr(o,w,w,n); });
  const flat=(u,clampV)=>pic(u).then(b=>{ const c=document.createElement('canvas'); c.width=b.width; c.height=b.height; c.getContext('2d').drawImage(b,0,0); const t=new THREE.CanvasTexture(c); t.wrapS=THREE.RepeatWrapping; t.wrapT=clampV?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping; t.anisotropy=8; return t; });
  return Promise.all([
    Promise.all([pic('ground0.webp'),pic('ground1.webp')]).then(([a,b])=>{ const o=new Uint8Array(G*G*4*14); cut(a,G,7,o,0); cut(b,G,7,o,7); TEXU.tA.value=texArr(o,G,G,14); }),
    strip('groundn.jpg',512,14).then(t=>{ TEXU.tN.value=t; }),
    Promise.all([pic('leaf.jpg'),pic('leafa.jpg')]).then(([a,b])=>{ const o=new Uint8Array(512*512*4*13); cut(a,512,13,o,0); cut(b,512,13,o,0,true); const t=texArr(o,512,512,13); t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; t.anisotropy=4; TEXU.tL.value=t; }),
    strip('bark.jpg',512,5).then(t=>{ TEXU.tB.value=t; }), strip('barkn.jpg',512,5).then(t=>{ TEXU.tBn.value=t; }),
    flat('waves.jpg').then(t=>{ TEXU.tW.value=t; }), flat('clouds.jpg',true).then(t=>{ t.generateMipmaps=false; t.minFilter=THREE.LinearFilter; TEXU.tC.value=t; })
  ]).catch(e=>{ ART.err=e; console.error(e); }).then(()=>{ ART.ready=true; artBar(); });
}
function artBar(){ const e=document.getElementById('artbar'); if(!e) return; e.firstElementChild.style.width=Math.round(100*Math.min(1,ART.n/ART.need))+'%'; if(ART.ready) setTimeout(()=>{ const s=document.getElementById('artload'); if(s){ s.classList.add('done'); setTimeout(()=>s.remove(),900); } },250); }
const LIGHT_CHUNK=THREE.ShaderChunk.lights_phong_pars_fragment.replace(/float dotNL[\s\S]*?specularStrength;/,[
  'float nl=dot(geometry.normal,directLight.direction), dotNL=saturate(nl); if(sTrans>0.0) dotNL=saturate((nl+0.45*sTrans)/(1.0+0.45*sTrans));',
  'vec3 irradiance=dotNL*directLight.color;',
  'reflectedLight.directDiffuse+=irradiance*material.diffuseColor;',
  // the sun behind a leaf lights it up from within, yellower than the leaf itself
  'if(sTrans>0.0){ float bk=pow(saturate(dot(geometry.viewDir,-normalize(directLight.direction+geometry.normal*0.3))),4.0)*0.5+saturate(-nl)*0.22; reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*vec3(1.25,1.12,0.42)*bk*sTrans*sAO; }',
  'vec3 hv=normalize(directLight.direction+geometry.viewDir); float nh=saturate(dot(geometry.normal,hv)), lh=saturate(dot(directLight.direction,hv)), a1=sRough*sRough, a2=a1*a1, dn=nh*nh*(a2-1.0)+1.0;',
  'reflectedLight.directSpecular+=irradiance*(sSpec+(1.0-sSpec)*(1.0-sRough)*(1.0-sRough)*pow(1.0-lh,5.0))*a2/(dn*dn*max(0.3,lh*lh)*(a1*4.0+2.0));'].join('\n'));
const SURF_PARS=`
precision highp sampler2DArray;
uniform sampler2DArray tA; uniform sampler2DArray tN; uniform vec3 tMean[14]; uniform vec3 uSunD; uniform vec3 uSunC; uniform vec4 uHaze; uniform float uWin;
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vnz(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y); }
float clayGroove=0.0; vec4 clayFrame=vec4(0.0,0.0,1.0,0.0); float clayIndoor=0.0; vec2 clayWall=vec2(0.0);
float sOn=0.0, sAO=1.0, sRough=0.9, sSpec=0.035, sTrans=0.0; vec3 sWN=vec3(0.0,1.0,0.0);
const vec3 LUM=vec3(0.28,0.62,0.10);
// one picture, laid on with a tint: its own light and dark, its hue drawn toward the tint
vec3 tinted(vec3 a,float L,vec3 c2,float keep){ vec3 m=tMean[int(L+0.5)]; vec3 t=mix(c2,m*(dot(c2,LUM)/dot(m,LUM)),keep); return min(a*a/m,vec3(3.2))*t; }
void claySurface(inout vec3 col){
  if(vSurf<0.5||vSurf>5.5) return;
  vec3 N=normalize(vClayN), dx=dFdx(vClayP), dy=dFdy(vClayP), gv=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))), g=gv*mat3(viewMatrix); if(dot(g,N)<0.0) g=-g;
  float L,sc,keep=0.3,bump=1.0; vec3 T,B; vec2 uv; vec4 gr;
  if(abs(g.y)>0.8&&vSurf<3.5){ T=vec3(clayFrame.z,0.0,-clayFrame.w); B=vec3(-clayFrame.w,0.0,-clayFrame.z); vec3 q=vClayP-vec3(clayFrame.x,0.0,clayFrame.y); uv=vec2(dot(q,T),dot(q,B)); gr=vec4(dot(dx,T),dot(dx,B),dot(dy,T),dot(dy,B)); }
  else { float an=floor(atan(g.z,g.x)/0.0490874+0.5)*0.0490874; T=vec3(-sin(an),0.0,cos(an)); B=cross(g,T); if(B.y<0.0) B=-B; if(dot(cross(T,B),N)<0.0) T=-T; B=normalize(B); float by=max(B.y,0.2); uv=vec2(dot(vClayP.xz,T.xz),vClayP.y/by); gr=vec4(dot(dx.xz,T.xz),dx.y/by,dot(dy.xz,T.xz),dy.y/by); }
  sRough=0.9;
  if(vSurf<1.5){ if(clayIndoor>0.5){ L=8.0; sc=0.46; keep=0.35; } else if(clayWall.x+clayWall.y>0.004){ L=9.0; sc=0.42; keep=0.35; } else { L=8.0; sc=abs(g.y)>0.8?0.4:0.31; keep=0.62; } sRough=0.82; bump=1.15; }
  else if(vSurf<2.5){ L=12.0; sc=0.85; keep=0.35; bump=0.9; if(abs(g.y)<0.8&&vSurf<2.15){ uv=uv.yx*vec2(1.0,-1.0); gr=gr.yxwz*vec4(1.0,-1.0,1.0,-1.0); vec3 t=T; T=B; B=-t; } sRough=0.78; }
  else if(vSurf<3.5){ L=10.0; sc=0.3; keep=0.25; bump=1.1; }
  else if(vSurf<4.5){ L=11.0; sc=0.52; keep=0.12; bump=1.25; sRough=0.68; }
  else { L=13.0; sc=0.5; keep=0.2; bump=1.6; sRough=0.95; }
  vec2 u=vec2(uv.x,-uv.y)*sc; vec4 g2=gr*vec4(1.0,-1.0,1.0,-1.0)*sc;
  vec3 a=textureGrad(tA,vec3(u,L),g2.xy,g2.zw).rgb, n=textureGrad(tN,vec3(u,L),g2.xy,g2.zw).rgb;
  float mac=vnz(uv*0.21+L*3.1)*0.6+vnz(uv*0.67+5.0)*0.4;
  vec3 c=tinted(a,L,col*col,keep)*(0.8+0.4*mac);
  if(vSurf>1.5&&vSurf<2.5){ float pw=abs(g.y)>0.8?uv.y/0.24:uv.y/0.27, e=min(fract(pw),1.0-fract(pw)), nk=clamp(1.4-1.0/gl_FragCoord.w/26.0,0.0,1.0); float gp=(1.0-smoothstep(0.02,0.075,e))*nk; c*=(0.84+0.32*h21(vec2(floor(pw),L)))*(1.0-0.62*gp); sAO*=1.0-0.4*gp; }
  clayGroove=1.0-smoothstep(0.05,0.35,n.b); sAO*=mix(0.62,1.0,smoothstep(0.0,0.45,n.b));
  vec2 nn=(n.xy*2.0-1.0)*bump; sWN=normalize(T*nn.x+B*nn.y+N*max(0.35,sqrt(max(0.0,1.0-dot(nn,nn))))); sOn=1.0;
  if(uSnow.w>0.0&&vSurf>3.5){ vec2 sd=vClayP.xz-uSnow.xy; float up=smoothstep(0.3,0.62,N.y); if(up>0.0&&dot(sd,sd)<uSnow.z*uSnow.z){ float pat=smoothstep(0.25,0.55,vnz(vClayP.xz*1.1+vec2(vClayP.y*0.7))*0.7+up*0.45); c=mix(c,vec3(0.56,0.61,0.69)*(0.9+0.12*vnz(vClayP.xz*3.0)),uSnow.w*up*pat); } }
  col=sqrt(max(c,0.0));
}
// what weather does to a house wall: damp and dirt at its foot, shade under the eaves, rain streaks
void clayWeather(inout vec3 col){
  if(clayWall.x+clayWall.y<0.004||vSurf>3.5) return; vec3 a=abs(normalize(vClayN)); if(a.y>0.8) return;
  float hgt=(1.0-clayWall.x)*16.0, eave=(1.0-clayWall.y)*16.0, u=a.x>a.z?vClayP.z:vClayP.x, pl=step(2.5,vSurf), rag=vnz(vec2(u*1.3,7.0))*0.6+vnz(vec2(u*4.3,3.0))*0.4;
  col*=1.0-uWall.x*0.7*(1.0-smoothstep(0.0,2.8,hgt)); col=mix(col,col*vec3(0.66,0.66,0.52),uWall.y*(0.75+0.25*pl)*(1.0-smoothstep(0.08,0.35+0.75*rag,hgt))); sAO*=1.0-uWall.z*1.3*(1.0-smoothstep(0.0,0.7,eave));
  float run=smoothstep(0.62,0.9,vnz(vec2(u*5.5,11.0))*0.65+vnz(vec2(u*1.1,2.0))*0.35); col=mix(col,col*vec3(0.78,0.77,0.73),uWall.w*pl*run*(1.0-smoothstep(0.15,0.9+1.6*vnz(vec2(u*2.3,5.0)),eave)));
}
`;
const HAZE_GLSL=`{
#ifdef USE_FOG
 vec3 rd=vClayP-cameraPosition; float rl=length(rd); rd/=max(rl,0.001); float hz=(1.0-exp(-max(0.0,rl-uHaze.x)*uHaze.y))*uHaze.w*mix(1.0,exp(-max(0.0,vClayP.y-14.0)*uHaze.z),0.75);
 float sd=saturate(dot(rd,uSunD)); vec3 hc=fogColor*fogColor*vec3(0.62,0.80,1.02)+uSunC*(pow(sd,6.0)*0.16+pow(sd,48.0)*0.2); gl_FragColor.rgb=mix(gl_FragColor.rgb,hc,saturate(hz));
#endif
 gl_FragColor.rgb=sqrt(max(gl_FragColor.rgb,0.0)); }`;
const PAINTU={snow:{value:new THREE.Vector4(0,0,0,0)},cloud:{value:new THREE.Vector4(0,0,0,0)},wall:{value:new THREE.Vector4(0.18,0.8,0.28,0.9)},night:{value:0}};
function surfUniforms(sh){ Object.assign(sh.uniforms,{uCloud:PAINTU.cloud,uWall:PAINTU.wall,uNight:PAINTU.night,uSnow:PAINTU.snow,tA:TEXU.tA,tN:TEXU.tN,tMean:TEXU.tMean,uSunD:TEXU.uSunD,uSunC:TEXU.uSunC,uHaze:TEXU.uHaze,uWin:TEXU.uWin}); }
function clayShader(sh){
  sh.vertexShader='attribute float surf;\nvarying float vSurf;\nvarying vec3 vClayP;\nvarying vec3 vClayN;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{ vec4 cp=vec4(transformed,1.0); vec3 cn=objectNormal;\n#ifdef USE_INSTANCING\ncp=instanceMatrix*cp; cn=mat3(instanceMatrix)*cn;\n#endif\nvClayP=(modelMatrix*cp).xyz; vClayN=mat3(modelMatrix)*cn; vSurf=surf; }');
  surfUniforms(sh);
  sh.fragmentShader='varying float vSurf;\nvarying vec3 vClayP;\nvarying vec3 vClayN;\nuniform vec4 uCloud;\nuniform vec4 uWall;\nuniform float uNight;\nuniform vec4 uSnow;\n'+sh.fragmentShader
    .replace('#include <lights_phong_pars_fragment>',SURF_PARS.replace('precision highp','varying vec3 vViewPosition;\nprecision highp')+LIGHT_CHUNK.replace('varying vec3 vViewPosition;',''))
    .replace('#include <color_fragment>','#include <color_fragment>\nif(vSurf<0.5){ float pv=vnz(vClayP.xz*1.7+vClayP.y*2.1)*0.6+vnz(vClayP.zy*5.3+3.0)*0.4-0.5; diffuseColor.rgb*=1.0+0.1*pv; }\nclaySurface(diffuseColor.rgb); clayWeather(diffuseColor.rgb);')
    .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\ndiffuseColor.rgb*=diffuseColor.rgb;')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(sOn>0.5) normal=normalize((viewMatrix*vec4(sWN,0.0)).xyz);')
    .replace('#include <lights_fragment_end>','irradiance*=sAO;\n#include <lights_fragment_end>')
    .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','{ vec2 cq=vClayP.xz*0.011+uCloud.xy; float cs=smoothstep(0.44,0.7,vnz(cq)*0.62+vnz(cq*2.4+5.0)*0.38); outgoingLight-=reflectedLight.directDiffuse*min(1.0,uCloud.z*2.2)*cs*(1.0-clayIndoor); }\n if(vSurf>8.5){ vec2 gq=vClayP.xy+vClayP.zy; outgoingLight=mix(outgoingLight,diffuseColor.rgb*(1.5+0.9*vnz(gq*3.3)+0.3*vnz(gq*11.0+7.0)),1.0-0.85*uNight); } else if(vSurf>7.5) outgoingLight=diffuseColor.rgb*1.8;\n gl_FragColor = vec4( outgoingLight, diffuseColor.a );')
    .replace('#include <tonemapping_fragment>',HAZE_GLSL).replace('#include <encodings_fragment>','').replace('#include <fog_fragment>','');
}
// the land: grass, forest floor, earth, sand, snow and bare rock, each from its own picture, meeting where the taller
// grain of one stands through the other; cobbles in the towns and trodden earth on the roads
const LAND_GLSL=`
varying float vPave;
vec3 gA; vec2 gN; float gW, gR, gH;
void lay(float L,vec2 uv,vec4 g,float w,vec3 c2,float keep,float rough,float bump,float fk){
  vec3 a=textureGrad(tA,vec3(uv,L),g.xy,g.zw).rgb, n=textureGrad(tN,vec3(uv,L),g.xy,g.zw).rgb; if(fk>0.02) a=mix(a,textureGrad(tA,vec3(uv*0.173+0.37,L),g.xy*0.173,g.zw*0.173).rgb,fk);
  float hw=w*(0.08+n.b*n.b+0.15*w); gA+=tinted(a,L,c2,keep)*hw; gN+=(n.xy*2.0-1.0)*bump*hw; gH+=n.b*hw; gR+=rough*hw; gW+=hw; }
void landSurface(inout vec3 c){
  vec3 N=normalize(vClayN), p=vClayP, dx=dFdx(p), dy=dFdy(p); float dist=1.0/gl_FragCoord.w, fk=smoothstep(9.0,55.0,dist)*0.62;
  float n1=vnz(p.xz*0.045+3.0), n2=vnz(p.xz*0.19+9.0), n3=vnz(p.xz*0.9+1.0), mac=0.74+0.34*n1+0.18*n2; vec3 c2=c*c;
  float mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b)), br=c.b/max(c.r,0.02), gq=c.g/max(c.r,0.02);
  float wS=smoothstep(0.74,0.86,mn), wG=max(smoothstep(0.93,1.04,gq),smoothstep(0.46,0.36,br)*smoothstep(0.66,0.76,gq))*(1.0-wS), wB=max(0.0,1.0-wG-wS);
  float slope=N.y+(n2-0.5)*0.16+(n3-0.5)*0.07, wR=1.0-smoothstep(0.66,0.8,slope), road=clamp(-vPave,0.0,1.0), pave=clamp(vPave,0.0,1.0);
  road=smoothstep(0.3,0.62,road+(n3-0.5)*0.5*step(0.02,road)); pave=smoothstep(0.34,0.6,pave+(n3-0.5)*0.35*step(0.02,pave));
  float steep=1.0-smoothstep(0.72,0.86,N.y+(n2-0.5)*0.2+(n3-0.5)*0.08); if(wS>0.01){ wR=max(wR,wS*steep); c2=mix(c2,vec3(0.20,0.185,0.175),wS*wR); } wS*=1.0-wR;
  gA=vec3(0.0); gN=vec2(0.0); gW=0.0001; gR=0.0; gH=0.0; float flatK=1.0-wR;
  vec2 u=p.xz*vec2(1.0,1.0); vec4 g=vec4(dx.xz,dy.xz);
  if(flatK>0.01){
    float fr=wG*smoothstep(0.35,0.75,n1*0.5+n2*0.45+smoothstep(0.52,0.42,c.g)*smoothstep(0.3,0.22,c.b)*0.55)*(1.0-road)*(1.0-pave), gr=wG-fr*0.75, bare=wB*(1.0-road)*(1.0-pave), sand=smoothstep(0.62,0.78,c.r)*smoothstep(0.36,0.5,br);
    vec3 gc=mix(c2*vec3(1.08,0.96,0.66),c2*vec3(0.66,0.86,0.66),n2)*mac*0.86;
    float op=(1.0-road)*(1.0-pave);
    if(gr*op>0.01) lay(0.0,u*0.46,g*0.46,gr*op,gc,0.16,0.88,0.8,fk);
    if(fr>0.01) lay(2.0,u*0.34,g*0.34,fr*1.1,gc*vec3(1.5,1.02,0.9),0.5,0.92,1.0,fk);
    if(bare*(1.0-sand)>0.01) lay(1.0,u*0.36,g*0.36,bare*(1.0-sand),c2*mac,0.25,0.94,1.0,fk);
    if(bare*sand>0.01) lay(4.0,u*0.33,g*0.33,bare*sand,c2*(0.8+0.3*n1),0.12,0.9,1.0,fk);
    if(wS*op>0.01) lay(5.0,u*0.3,g*0.3,wS*op,c2*vec3(0.60,0.64,0.71)*(0.8+0.24*n1+0.1*n3),0.0,0.6,1.5,fk);
    if(road>0.01){ vec3 rc=mix(c2*0.62,vec3(0.17,0.115,0.07),0.45)*(0.8+0.4*n1); lay(1.0,u*0.4,g*0.4,road,rc,0.2,0.92,1.2,fk*0.6); float peb=smoothstep(0.55,0.8,n3*0.5+n2*0.5)*road; if(peb>0.01) lay(6.0,u*0.5,g*0.5,peb*0.7,rc*1.5,0.5,0.85,1.0,0.0); }
    if(pave>0.01) lay(7.0,u*0.42,g*0.42,pave*1.6,c2*0.78,0.45,0.7,1.25,fk*0.5); }
  vec3 A=gA/gW; float W0=flatK; vec2 fn=gN/gW; vec3 nw=normalize(N*max(0.4,sqrt(max(0.05,1.0-min(0.9,dot(fn,fn)))))+vec3(fn.x,0.0,-fn.y)*0.9); float ro=gR/gW, hh=gH/gW;
  if(wR>0.01){
    vec3 b=pow(abs(N),vec3(5.0)); b/=b.x+b.y+b.z; vec3 rc=mix(c2,vec3(dot(c2,LUM))*vec3(1.06,1.0,0.92),0.35)*1.18; vec3 R=vec3(0.0), rn=vec3(0.0); float rh=0.0;
    const float S1=0.105; vec2 wz=vec2(vnz(p.zy*0.037+4.0),vnz(p.yz*0.031+8.0))*0.9, wx=vec2(vnz(p.xy*0.037+2.0),vnz(p.yx*0.031+6.0))*0.9, uz=vec2(p.z*0.94+p.y*0.34,-p.y*0.94+p.z*0.34)*S1+wz, ux=vec2(p.x*0.94-p.y*0.34,-p.y*0.94-p.x*0.34)*S1+wx; vec4 gz=vec4(dx.z,-dx.y,dy.z,-dy.y)*S1, gx=vec4(dx.x,-dx.y,dy.x,-dy.y)*S1;
    if(b.x>0.02){ vec3 a=mix(textureGrad(tA,vec3(uz,3.0),gz.xy,gz.zw).rgb,textureGrad(tA,vec3(uz.yx*0.21+0.4,3.0),gz.yx*0.21,gz.wz*0.21).rgb,0.45), n=textureGrad(tN,vec3(uz,3.0),gz.xy,gz.zw).rgb, m2=textureGrad(tN,vec3(uz.yx*0.21+0.4,3.0),gz.yx*0.21,gz.wz*0.21).rgb; R+=tinted(a,3.0,rc,0.25)*b.x; vec2 q=(n.xy*2.0-1.0)+(m2.xy*2.0-1.0)*1.3; rn+=vec3(0.0,q.y,q.x)*b.x; rh+=n.b*b.x; }
    if(b.z>0.02){ vec3 a=mix(textureGrad(tA,vec3(ux,3.0),gx.xy,gx.zw).rgb,textureGrad(tA,vec3(ux.yx*0.21+0.7,3.0),gx.yx*0.21,gx.wz*0.21).rgb,0.45), n=textureGrad(tN,vec3(ux,3.0),gx.xy,gx.zw).rgb, m2=textureGrad(tN,vec3(ux.yx*0.21+0.7,3.0),gx.yx*0.21,gx.wz*0.21).rgb; R+=tinted(a,3.0,rc,0.25)*b.z; vec2 q=(n.xy*2.0-1.0)+(m2.xy*2.0-1.0)*1.3; rn+=vec3(q.x,q.y,0.0)*b.z; rh+=n.b*b.z; }
    if(b.y>0.02){ vec4 gy=g*S1; vec3 a=textureGrad(tA,vec3(p.xz*S1,3.0),gy.xy,gy.zw).rgb, n=textureGrad(tN,vec3(p.xz*S1,3.0),gy.xy,gy.zw).rgb; R+=tinted(a,3.0,rc,0.25)*b.y; vec2 q=n.xy*2.0-1.0; rn+=vec3(q.x,0.0,-q.y)*b.y; rh+=n.b*b.y; }
    float st=vnz(vec2(p.y*0.16+n1*2.2,3.0))*0.65+vnz(vec2(p.y*0.5+n2*1.6,7.0))*0.35; R*=0.66+0.62*st; R=mix(R,R*vec3(1.12,0.98,0.84),smoothstep(0.45,0.7,vnz(vec2(p.y*0.07+n1,11.0))));
    // moss and grass hold on wherever a ledge is flat enough
    float ledge=smoothstep(0.5,0.72,slope+rh*0.25)*wG; R=mix(R,A,ledge*0.8);
    float k=smoothstep(0.0,1.0,clamp(wR*1.5+(rh-0.5)*0.7*wR*(1.0-wR)*4.0-0.25,0.0,1.0)); A=mix(A,R,k); nw=normalize(mix(nw,normalize(N+rn*0.85),k)); ro=mix(ro,0.86,k); hh=mix(hh,rh,k); }
  // wet ground by the water's edge
  float wet=1.0-smoothstep(0.12,0.75+0.4*n2,p.y); A*=mix(1.0,0.52,wet); ro=mix(ro,0.4,wet); sSpec=mix(0.03,0.05,wet);
  sAO=mix(0.6,1.0,smoothstep(0.0,0.5,hh)); sRough=ro; sWN=nw; sOn=1.0; c=sqrt(max(A,0.0)); }
`;
const FACE_ROUND=0.12;
// ---- the plants and rocks: shapes unpacked once, each in four levels of detail ----
const FLORA_META=@META@;
const FLORA={};
{ const b=atob("@FLORA@"), n=b.length, u=new Uint8Array(n); for(let i=0;i<n;i++) u[i]=b.charCodeAt(i); const dv=new DataView(u.buffer);
  for(const k in FLORA_META) FLORA[k]=FLORA_META[k].map(M=>{ const [o,nv,oi,ni]=M, P=new Float32Array(nv*3), N=new Float32Array(nv*3), U=new Float32Array(nv*2), L=new Float32Array(nv*4), I=new Uint16Array(ni); let q=o;
    for(let i=0;i<nv*3;i++,q+=2) P[i]=M[4+i%3]+dv.getUint16(q,true)/65535*M[7+i%3];
    for(let i=0;i<nv*2;i++,q+=2) U[i]=M[10+i%2]+dv.getUint16(q,true)/65535*M[12+i%2];
    for(let i=0;i<nv*3;i++) N[i]=dv.getInt8(q++)/127;
    for(let i=0;i<nv;i++){ L[i*4]=u[q++]; L[i*4+1]=u[q++]/255*1.2; L[i*4+2]=u[q++]/255; L[i*4+3]=u[q++]/255*2; }
    for(let i=0;i<ni;i++) I[i]=dv.getUint16(oi+i*2,true);
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setAttribute('uv',new THREE.BufferAttribute(U,2)); g.setAttribute('fl',new THREE.BufferAttribute(L,4)); g.setIndex(new THREE.BufferAttribute(I,1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }); }
const WIND_PARS='attribute vec4 fl;\nvarying vec4 vFl;\nvarying vec2 vFu;\nuniform float uTime;\nuniform float uWind;\nuniform vec2 uWdir;\n';
// the wind: the whole tree leans and sways with the gusts, its boughs swing in their own time, every leaf trembles
const WIND_GLSL=`#include <begin_vertex>
vFl=fl; vFu=uv;
{
#ifdef USE_INSTANCING
 vec3 ip=instanceMatrix[3].xyz; vec2 wl=vec2(dot(instanceMatrix[0].xz,uWdir),dot(instanceMatrix[2].xz,uWdir)); wl/=max(length(wl),0.001);
#else
 vec3 ip=modelMatrix[3].xyz; vec2 wl=uWdir;
#endif
 float hy=max(position.y,0.0), gust=clamp(0.55+0.5*sin(dot(ip.xz,uWdir)*0.07-uTime*0.9)+0.3*sin(dot(ip.xz,vec2(-uWdir.y,uWdir.x))*0.045+dot(ip.xz,uWdir)*0.02-uTime*0.55),0.1,1.4), sw=sin(uTime*1.25+ip.x*0.21+ip.z*0.17), k=fl.w>0.001?1.0:0.0;
 float tall=smoothstep(1.2,3.5,hy); vec2 lean=wl*(0.030*gust+0.014*sw*(0.4+gust))*uWind*mix(fl.w*hy,hy*hy*0.16,tall)*k;
 transformed.xz+=lean;
 float ph=dot(position,vec3(1.7,2.3,1.9))+ip.x; transformed+=normal*sin(uTime*(1.9+0.5*sin(ph))+ph)*0.028*fl.w*uWind*(0.35+gust)+vec3(sin(uTime*5.3+ph*7.0),cos(uTime*4.7+ph*5.0),sin(uTime*6.1+ph*3.0))*0.008*fl.w*uWind*gust*step(0.5,fl.w);
}`;
const LEAF_CUT=`precision highp sampler2DArray; uniform sampler2DArray tL;
vec4 leafTex(){ float L=vFl.x, k=L>14.5?L-5.0:L; vec4 t=texture(tL,vec3(vFu.x,1.0-vFu.y,k)); vec2 ts=vFu*512.0, a=dFdx(ts), b=dFdy(ts); float lod=max(0.0,0.5*log2(max(dot(a,a),dot(b,b))+1e-6)); t.a*=1.0+lod*0.28; return t; }
bool isLeaf(){ return vFl.x<9.5||(vFl.x>14.5&&vFl.x<16.5); }
`;
function makeFlora(ghost){
  const m=new THREE.MeshPhongMaterial({side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{ clayShader(sh); Object.assign(sh.uniforms,{uTime:windU.time,uWind:windU.strength,uWdir:windU.dir,tL:TEXU.tL,tB:TEXU.tB,tBn:TEXU.tBn,uFrame:TEXU.uFrame});
    sh.vertexShader=WIND_PARS+sh.vertexShader.replace('#include <begin_vertex>',WIND_GLSL);
    sh.fragmentShader='varying vec4 vFl;\nvarying vec2 vFu;\nuniform sampler2DArray tB;\nuniform sampler2DArray tBn;\nuniform float uFrame;\n'.replace(/^/,'precision highp sampler2DArray;\n')+LEAF_CUT+sh.fragmentShader
      .replace('void main() {','void main() {\n'+(ghost?'{ float dq=fract(52.9829189*fract(dot(gl_FragCoord.xy+uFrame*5.588238,vec2(0.06711056,0.00583715)))); if(dq>opacity) discard; }\n':''))
      .replace('#include <color_fragment>',`vec3 tint=diffuseColor.rgb;
#ifdef USE_COLOR
 tint*=vColor;
#endif
 { float L=vFl.x; vec3 N=normalize(vClayN), al; sAO=vFl.y; float tk=vFl.z;
 if(isLeaf()){ vec4 t=leafTex(); if(t.a<0.48) discard; t.rgb*=t.rgb; float hv=vnz(vClayP.xz*2.3+vClayP.y*3.1), hb=vnz(vClayP.xz*0.35+vClayP.y*0.3); vec3 tc=tint*tint; tc*=mix(vec3(0.80,0.92,0.95),vec3(1.22,1.08,0.78),hv*0.65+hb*0.35); al=t.rgb*mix(vec3(1.0),tc*1.5,tk)*mix(0.5,1.08,vFl.y); sTrans=0.85; sRough=0.66; sSpec=0.035; sWN=N;
  if(uWin>0.01&&(L==2.0||L==0.0)){ float sn=smoothstep(0.25,0.6,N.y*0.75+vnz(vClayP.xz*1.7+vClayP.y)*0.5)*uWin; al=mix(al,vec3(0.54,0.59,0.68),sn*0.9); sTrans*=1.0-sn; } }
 else if(L<14.5){ vec3 uu=vec3(vFu.x,-vFu.y,L-10.0); vec3 t=texture(tB,uu).rgb, n=texture(tBn,uu).rgb*2.0-1.0; al=t*t*tint*tint*1.2*mix(0.55,1.0,vFl.y)*(L<10.5?vec3(0.82,0.96,1.06):vec3(1.0)); sRough=0.9;
  vec3 q0=dFdx(vClayP), q1=dFdy(vClayP); vec2 s0=dFdx(vFu), s1=dFdy(vFu); vec3 q1p=cross(q1,N), q0p=cross(N,q0), S=q1p*s0.x+q0p*s1.x, T2=q1p*s0.y+q0p*s1.y; float dt=max(dot(S,S),dot(T2,T2)), sc=dt==0.0?0.0:inversesqrt(dt); sWN=normalize(S*n.x*sc*1.1+T2*n.y*sc*1.1+N);
  }
 else if(L<20.5){ al=vec3(0.5,0.02,0.035); sRough=0.28; sSpec=0.05; sWN=N; sTrans=0.25; }
 else if(L<21.5){
  // stone, by where it lies in the world; ore shows as bright seams in it; moss on the shoulders of plain rock
  vec3 b=pow(abs(N),vec3(4.0)); b/=b.x+b.y+b.z; const float S1=0.42; vec3 p=vClayP*S1, dx=dFdx(vClayP)*S1, dy=dFdy(vClayP)*S1, a, n, rn=vec3(0.0), R=vec3(0.0); float rh=0.0;
  vec3 ti=tint*tint; float ore=smoothstep(0.1,0.16,distance(tint/max(0.2,dot(tint,LUM)),vec3(1.01,1.0,0.965))+max(0.0,0.34-dot(tint,LUM))*2.0+max(0.0,dot(tint,LUM)-0.68)*1.2*(1.0-uWin)); vec3 base=mix(ti,vec3(0.19,0.18,0.165),ore*0.85);
  a=textureGrad(tA,vec3(p.z,-p.y,3.0),vec2(dx.z,-dx.y),vec2(dy.z,-dy.y)).rgb; n=textureGrad(tN,vec3(p.z,-p.y,3.0),vec2(dx.z,-dx.y),vec2(dy.z,-dy.y)).rgb; R+=tinted(a,3.0,base,0.3)*b.x; rn+=vec3(0.0,n.y*2.0-1.0,n.x*2.0-1.0)*b.x; rh+=n.b*b.x;
  a=textureGrad(tA,vec3(p.x,-p.y,3.0),vec2(dx.x,-dx.y),vec2(dy.x,-dy.y)).rgb; n=textureGrad(tN,vec3(p.x,-p.y,3.0),vec2(dx.x,-dx.y),vec2(dy.x,-dy.y)).rgb; R+=tinted(a,3.0,base,0.3)*b.z; rn+=vec3(n.x*2.0-1.0,n.y*2.0-1.0,0.0)*b.z; rh+=n.b*b.z;
  a=textureGrad(tA,vec3(p.xz,3.0),dx.xz,dy.xz).rgb; n=textureGrad(tN,vec3(p.xz,3.0),dx.xz,dy.xz).rgb; R+=tinted(a,3.0,base,0.3)*b.y; rn+=vec3(n.x*2.0-1.0,0.0,1.0-n.y*2.0)*b.y; rh+=n.b*b.y;
  sWN=normalize(N+rn*0.8); sRough=0.84; sAO*=mix(0.6,1.0,smoothstep(0.0,0.5,rh)); al=R*mix(0.6,1.0,vFl.y);
  if(ore>0.01){ vec3 q=vClayP*1.5+vec3(vnz(vClayP.xy*2.1),vnz(vClayP.yz*2.1+4.0),vnz(vClayP.zx*2.1+9.0))*1.4; float v=min(abs(vnz(q.xy+q.z)-0.5),abs(vnz(q.zy*1.3-q.x+7.0)-0.5)), vk=(1.0-smoothstep(0.035,0.085,v))*ore; al=mix(al,ti*1.35,vk); sRough=mix(sRough,0.36,vk); sSpec=mix(sSpec,0.35,vk); }
  else { float mo=smoothstep(0.35,0.75,N.y*0.6+vnz(vClayP.xz*1.4+3.0)*0.55+(rh-0.5)*0.3)*(1.0-uWin)*0.75; al=mix(al,vec3(0.075,0.105,0.025)*(0.7+0.6*vnz(vClayP.xz*9.0)),mo); }
  float sn=smoothstep(0.3,0.62,sWN.y*0.8+vnz(vClayP.xz*1.2)*0.35)*uWin; al=mix(al,vec3(0.56,0.61,0.69),sn); }
 else { al=vec3(0.08,0.15,0.035); sWN=N; sTrans=0.5; }
 sOn=1.0; diffuseColor=vec4(sqrt(max(al,0.0)),1.0); }`)
    ; };
  m.customProgramCacheKey=()=>'flora'+(ghost?'G':''); return m; }
