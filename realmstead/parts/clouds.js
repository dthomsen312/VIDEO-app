// ---------- the clouds (edits146): a map of the whole sky by direction (clouds.glsl), drawn afresh a narrow strip a frame ----------
// The sky and the water's picture of it look the map up. Three maps go round: one fades into the next (`k`) while the one
// after it is drawn, `w` columns a frame, so the clouds change shape and light with no frame that pays for it. Each map is
// drawn for where the sun will be while it is seen (`lead`: two passes on). When the hour jumps (a night's sleep) the strips are wide
// until the light has followed. A small map stands in until the first is drawn. A slow machine's maps are half as fine.
const CLD={ok:false,W:4096,H:1024,w:4,x:0,n:0,k:1,t:0,did:0,fast:0,p:null,q:null,r:null,mat:null,lead:0.05,tm:null,
  L:new THREE.Vector3(0,1,0),pL:new THREE.Vector3(0,1,0),qL:new THREE.Vector3(0,1,0),shown:new THREE.Vector3(0,1,0),want:new THREE.Vector3(0,1,0),
  U:{tN:{value:null},tR:{value:null},uL:{value:new THREE.Vector3(0,1,0)},uCov:{value:new THREE.Vector2(0.70,0.26)},uEv:{value:0},uHz:{value:46},uRes:{value:new THREE.Vector2(4096,1024)}}};
const cloudRT=(w,h)=>{ const t=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.ClampToEdgeWrapping,format:THREE.RGBAFormat,type:THREE.UnsignedByteType,depthBuffer:false,stencilBuffer:false}); t.scissorTest=true; return t; };
// the noise's picture (art-tools/clouds.py) as what it holds: two cubes of 64 a side, and sixteen layers of 256 by 256
function cloudInit(b){ const C=CLD; if(!renderer.capabilities.isWebGL2) return;
  const c=document.createElement('canvas'); c.width=512; c.height=3072; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(b,0,0,512,3072); const d=g.getImageData(0,0,512,3072).data, o=new Uint8Array(64*64*64*2), q=new Uint8Array(256*256*16), K=512*512*4;
  for(let z=0,k=0;z<64;z++) for(let y=0;y<64;y++){ let i=(((z>>3)*64+y)*512+(z&7)*64)*4; for(let x=0;x<64;x++,i+=4){ o[k++]=d[i]; o[k++]=d[i+K]; } }
  for(let z=0,k=0;z<16;z++) for(let y=0;y<256;y++){ let i=((1024+(z>>1)*256+y)*512+(z&1)*256)*4; for(let x=0;x<256;x++,i+=4) q[k++]=d[i]; }
  const cube=(a,w,n,f,i)=>{ const t=new THREE.DataTexture3D(a,w,w,n); t.format=f; t.internalFormat=i; t.type=THREE.UnsignedByteType; t.minFilter=t.magFilter=THREE.LinearFilter; t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping; t.unpackAlignment=1; t.needsUpdate=true; return t; };
  C.U.tN.value=cube(o,64,64,THREE.RGFormat,'RG8'); C.U.tR.value=cube(q,256,16,THREE.RedFormat,'R8');
  C.mat=new THREE.ShaderMaterial({uniforms:C.U,depthTest:false,depthWrite:false,vertexShader:'void main(){ gl_Position=vec4(position.xy,0.0,1.0); }',fragmentShader:CLOUD_GLSL});
  cloudPass(); const s=cloudRT(512,128); C.U.uRes.value.set(512,128); s.scissorTest=false; const rt=renderer.getRenderTarget(); fxPass(C.mat,s); renderer.setRenderTarget(rt);
  C.p=C.q=s; C.pL.copy(C.L); C.qL.copy(C.L); C.fast=2; C.ok=true; cloudPass(); cloudShow(); }
// where the light on the clouds comes from `ahead` days on, in the map's own turn (the whole sky goes slowly round): the
// sun until it is well under the land, for up there it shines on, then the moon
function cloudLight(ahead,out){ const h=(hourNow()+ahead*24)%24, el=sunElev(h), az=(h-6)/12*Math.PI; out.set(Math.cos(az),el*(1-0.3*el*el),0.35); if(el<-0.155) out.set(-out.x,-out.y,-0.3);
  const a=Math.atan2(out.z,out.x)+skyU.uTime.value*0.00035*2*Math.PI, c=Math.hypot(out.x,out.z); return out.set(Math.cos(a)*c,out.y,Math.sin(a)*c).normalize(); }
// a new map begun: all it is drawn with held still until it is whole
function cloudPass(){ const C=CLD, U=C.U, a=skyU.cloudAmt.value; if(C.tm!==null){ const d=time-C.tm; if(d>0&&d<0.05) C.lead=C.lead*0.5+d; } C.tm=time;
  cloudLight(C.lead,C.L); U.uL.value.copy(C.L); U.uEv.value=C.t*2.2e-4; U.uCov.value.set(lerp(0.70,0.15,smooth(0.45,0.9,a)),0.26); const f=QUAL.lvl<3?2:1; C.W=2048*f; C.H=512*f; C.w=f>1?4:3; U.uRes.value.set(C.W,C.H); C.x=0;
  if(!C.r||C.r.width!==C.W){ if(C.r) C.r.dispose(); C.r=cloudRT(C.W,C.H); } }
function cloudShow(){ const C=CLD; TEXU.tC.value=C.p.texture; TEXU.tC2.value=C.q.texture; skyU.uCk.value=C.k; C.shown.copy(C.pL).lerp(C.qL,C.k).normalize(); }
function cloudTick(dt){ const C=CLD; C.did=0;
  // its colour: gold and then red as the sun goes down, and for a while after it has gone; at night the moon's
  { const el=sunElev(), L=LOOK, lo=1-smooth(0.05,0.85,el), re=smooth(0.08,-0.12,el), wk=(1-weather.amt*0.85)*0.42, s=smooth(-0.15,0.10,el)*L.sun*wk, m=smooth(-0.16,-0.26,el)*L.moon*wk, V=skyU.uCL.value;
    if(el>-0.155) V.setRGB(lerp(L.sunC[0],L.lowC[0],lo)*s,lerp(L.sunC[1],L.lowC[1],lo)*(1-0.3*re)*s,lerp(L.sunC[2],L.lowC[2],lo)*(1-0.2*re)*s); else V.setRGB(L.moonC[0]*m,L.moonC[1]*m,L.moonC[2]*m); }
  if(!C.ok) return; C.t+=Math.min(dt||0,0.1); cloudLight(C.lead,C.want);
  if(C.x>=C.W&&C.k>=1){ const old=C.p; C.p=C.q; C.q=C.r; C.pL.copy(C.qL); C.qL.copy(C.L); C.r=old!==C.p?old:null; C.k=0; C.n++; if(C.fast) C.fast--; cloudPass(); }
  else if(C.L.dot(C.want)<0.94){ C.fast=2; cloudPass(); }
  const w=C.fast?C.w*8:C.w; if(C.x<C.W){ C.r.scissor.set(C.x,0,Math.min(w,C.W-C.x),C.H); fxPass(C.mat,C.r); C.did=Math.min(w,C.W-C.x)*C.H; C.x+=w; }
  C.k=Math.min(1,C.k+w/C.W); cloudShow(); }
