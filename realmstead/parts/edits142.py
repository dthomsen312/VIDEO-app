# edits142: the picture gathered over frames at the screen's own pixels (the owner, 26 December: "I don't see the quality of the
# game going through the roof with every prompt update"; before: "make the game look crisp and clear"). The world is drawn at most
# 1.5 pixels to one and at a share of that where the card needs it (QUAL), and the page's canvas was that size: a screen with more
# pixels (the owner's laptop, 1.8 to one) had it stretched over them by the browser, softly.
# Each frame already drew the world a fraction of a pixel off the last (so its edges settled over a few frames), so eight frames
# between them hold far more of it than any one. They are now gathered into a picture of the screen's own pixels (two to one and
# 5.2 million at most): each of its pixels takes from this frame the samples that lie near it, weighed by how near, and keeps
# the rest of what it had (`fxTAA`, rewritten; thirty-two places in turn instead of eight). The old gathering also read the picture before it
# a fraction of a pixel off, by that frame's own shift, every frame: a softness of half a pixel over everything, at every size. That is gone.
# The film's development (`postFinal`: glow, distance, tone, colour) now comes first, at the drawing size, and the gathering last, so one
# pass alone runs over the screen's own pixels and one lays the picture on the canvas, its edges crisped (`fxShow`).
# The four largest drawing sizes are gathered so (three before); corners are shaded at the first three (two before). The three smallest,
# for the weakest cards, are drawn as before.
# And the canvas is no longer drawn at four samples a pixel: only the finished picture, one flat sheet, goes to it, so the samples
# showed nothing and were stored and settled every frame. With the effects off (the menu), the world is drawn straight to it as before, and
# they are asked for again (from the next visit: a canvas has its samples for good).
r("""const renderer=new THREE.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance'});
""","""const FXOFF=(()=>{ try{ return localStorage.getItem('realmstead.fx')==='off'; }catch(e){ return false; } })();   // (edits142) four samples a pixel only where the world itself is drawn to the canvas
const renderer=new THREE.WebGLRenderer({canvas:cvs,antialias:FXOFF,powerPreference:'high-performance'});
""")
# ---------- the gathering ----------
cut("""const fxTAA=qmat({""","""const fxDown=qmat({""","""// (edits142) t: this frame, drawn at `res` pixels a whole share `jit` of a pixel off; h: the picture gathered so far, at the screen's own `outR`
// pixels. For a pixel of it, the nine samples round its place in this frame: each counts by its nearness (in the picture's own pixels), the
// nearest thing among them says how it moved, and what was gathered is held to their range, so nothing that moved on leaves a trail.
// Alpha: 1 still, 0 a thing that moves by itself, 0.25 the player's own figure (it stays where it is on the screen as the camera follows it); the
// gathered picture's alpha keeps where such a thing was, three frames long. There this frame counts for most, laid out evenly (cs), not by nearness
// k: this frame's share; 1, a fresh start (a jump of the view, a new size), takes the whole of it (the old gathering, and this one at first, kept two thirds
// of what was there before: its limits were crossed)
const fxTAA=qmat({t:{value:null},h:{value:null},tD:{value:null},P:PU,res:{value:new THREE.Vector2()},outR:{value:new THREE.Vector2()},iVP:{value:new THREE.Matrix4()},pVP:{value:new THREE.Matrix4()},jit:{value:new THREE.Vector2()},k:{value:0.1},still:{value:0}},LZ+`uniform sampler2D t,h; uniform vec2 res,outR,jit; uniform mat4 iVP,pVP; uniform float k,still; varying vec2 vUv;
vec3 hist(vec2 uv){ vec2 s=uv*outR, c=floor(s-0.5)+0.5, f=s-c, w0=f*(-0.5+f*(1.0-0.5*f)), w1=1.0+f*f*(-2.5+1.5*f), w2=f*(0.5+f*(2.0-1.5*f)), w3=f*f*(-0.5+0.5*f), w12=w1+w2; vec2 p0=(c-1.0)/outR, p3=(c+2.0)/outR, p12=(c+w2/w12)/outR;
 vec4 r=vec4(texture2D(h,vec2(p12.x,p0.y)).rgb,1.0)*w12.x*w0.y+vec4(texture2D(h,vec2(p0.x,p12.y)).rgb,1.0)*w0.x*w12.y+vec4(texture2D(h,p12).rgb,1.0)*w12.x*w12.y+vec4(texture2D(h,vec2(p3.x,p12.y)).rgb,1.0)*w3.x*w12.y+vec4(texture2D(h,vec2(p12.x,p3.y)).rgb,1.0)*w12.x*w3.y; return clamp(r.rgb/r.a,0.0,1.0); }
void main(){ vec2 px=1.0/res, ip=vUv*res-jit, c0=floor(ip)+0.5, d0=c0-ip, rt=outR/res; vec3 m=vec3(0.0), v=vec3(0.0), c=vec3(0.0), cs=vec3(0.0); float zb=2.0, W=0.0, Ws=0.0, near=0.0, am=1.0, ab=1.0; vec2 cb=c0;
 for(int i=0;i<9;i++){ vec2 o=vec2(float(i)-floor(float(i)/3.0)*3.0-1.0,floor(float(i)/3.0)-1.0), at=(c0+o)*px, d=(d0+o)*rt; vec4 q4=texture2D(t,at); vec3 q=q4.rgb; m+=q; v+=q*q; float w=exp(-2.29*dot(d,d)), ws=exp(-2.29*dot(d0+o,d0+o)); near=max(near,w); w+=1e-5*ws; c+=q*w; W+=w; cs+=q*ws; Ws+=ws; am=min(am,q4.a); float z=texture2D(tD,at).x; if(z<zb){ zb=z; cb=c0+o; ab=q4.a; } }
 c/=W; cs/=Ws; m/=9.0; v=sqrt(max(v/9.0-m*m,0.0));
 vec4 wp=iVP*vec4(cb*px*2.0-1.0,zb*2.0-1.0,1.0); wp/=wp.w; vec4 pc=pVP*wp; float own=step(0.12,ab)*step(ab,0.5); vec2 vel=(pc.xy/pc.w*0.5+0.5-(cb+jit)*px)*(1.0-own), pu=vUv+vel; float in1=step(0.0,pu.x)*step(0.0,pu.y)*step(pu.x,1.0)*step(pu.y,1.0), mv=length(vel*outR);
 vec3 H=hist(pu), e=v*mix(1.25,1.75,still)+0.004, q=H-m; vec3 aq=abs(q/e); float mq=max(aq.x,max(aq.y,aq.z)); if(mq>1.0) H=mix(H,m+q/mq,mix(1.0,0.5,still));
 float now=1.0-smoothstep(0.5,0.9,am), was=1.0-texture2D(h,pu).a, mo=max(now,was)*in1;
 float b=k>0.9?1.0:mix(1.0,mix(clamp(k+mv*0.004,k,0.35)*mix(0.12,1.0,near),mix(0.75,0.45,own),mo),in1); if(k>0.9) was=0.0; gl_FragColor=vec4(mix(H,mix(c,cs,mo),b),1.0-max(now,was-0.34)); }`);
// the gathered picture laid on the canvas, its edges crisped (never past what stands beside them), its tones broken up finer than the screen shows
const fxShow=qmat({t:{value:null},px:{value:new THREE.Vector2()},k:{value:0.3},fr:{value:0}},`uniform sampler2D t; uniform vec2 px; uniform float k,fr; varying vec2 vUv;
void main(){ vec3 c=texture2D(t,vUv).rgb, n=texture2D(t,vUv+vec2(0.0,px.y)).rgb, s=texture2D(t,vUv-vec2(0.0,px.y)).rgb, e=texture2D(t,vUv+vec2(px.x,0.0)).rgb, w=texture2D(t,vUv-vec2(px.x,0.0)).rgb;
 c=clamp(c+(c*4.0-n-s-e-w)*k,min(c,min(min(n,s),min(e,w))),max(c,max(max(n,s),max(e,w)))); c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+fr*3.1,vec2(0.06711056,0.00583715))))-0.5)/255.0; gl_FragColor=vec4(c,1.0); }`);
""")
# the film's development: the shading of corners is laid in here, and the crisping left to fxShow where the picture is gathered
r("""const postFinal=qmat({tD:{value:null},""","""const postFinal=qmat({ao:{value:null},aoK:{value:0},shp:{value:0.2},tD:{value:null},""")
r("""LZ+`uniform sampler2D tColor,tBloom,tRay,tDn0,tDn1; uniform float dof,dofF,dofR;""","""LZ+`uniform sampler2D tColor,tBloom,tRay,tDn0,tDn1,ao; uniform float dof,dofF,dofR,aoK,shp;""")
r("""-0.5)/190.0;
 gl_FragColor=vec4(c,1.0); }`);""","""-0.5)/190.0;
 gl_FragColor=vec4(c,texture2D(tColor,vUv).a); }`);""")
r("""c=clamp(c+(c*4.0-n-s-e-w)*0.2,lo,hi); c*=c;""","""c=clamp(c+(c*4.0-n-s-e-w)*shp,lo,hi); if(aoK>0.0){ float A=(texture2D(ao,vUv+px).x+texture2D(ao,vUv-px).x+texture2D(ao,vUv+vec2(px.x,-px.y)).x+texture2D(ao,vUv+vec2(-px.x,px.y)).x)*0.25; c*=sqrt(mix(1.0,A,aoK)*0.92+0.08); } c*=c;""")
# ---------- the drawing size (POST.pr) and the canvas's own, told apart ----------
r("""const POST={on:true,rt:null,""","""const POST={on:true,pr:1,gather:false,ldr:null,rt:null,""")
r("""  const sz=renderer.getDrawingBufferSize(new THREE.Vector2()), W=Math.max(2,sz.x|0), H=Math.max(2,sz.y|0);
  if(POST.rt&&POST.W===W&&POST.H===H) return;""","""  // (edits142) drawn at POST.pr pixels to one, gathered and shown at the canvas's own
  const el=renderer.domElement, W=Math.max(2,Math.round(vpW*POST.pr)), H=Math.max(2,Math.round(vpH*POST.pr));
  if(POST.rt&&POST.W===W&&POST.H===H&&POST.gW===(POST.gather?el.width:0)&&POST.gH===(POST.gather?el.height:0)) return;""")
r("""POST.h0=mk(W,H); POST.h1=mk(W,H);""","""{ const g=POST.gather; POST.gW=g?el.width:0; POST.gH=g?el.height:0; POST.h0=g?mk(el.width,el.height):null; POST.h1=g?mk(el.width,el.height):null; POST.ldr=g?mk(W,H,THREE.UnsignedByteType):null; }""")
r("""function setFx(on){ POST.on=on; try""","""function setFx(on){ POST.on=on; resize(); try""")
r("""renderer.setPixelRatio(Math.min(d,1.5)*pixK); renderer.setSize(w,h,false);""","""POST.pr=Math.min(d,1.5)*pixK; POST.gather=POST.on&&pixK>0.5;   // (edits142) the four largest drawing sizes are gathered at the screen's own pixels
  const pr=POST.gather?Math.max(POST.pr,Math.min(d,2,Math.sqrt(5.2e6/(w*h)))):POST.pr; if(POST.cv!==(POST.cv=w+','+h+','+pr)) renderer.setDrawingBufferSize((Math.round(w*pr)+0.01)/pr,(Math.round(h*pr)+0.01)/pr,pr);""")
r("""function pplLodTick(){ const H=renderer.domElement.height,""","""function pplLodTick(){ const H=POST.on&&POST.H?POST.H:renderer.domElement.height,""")
# ---------- a frame ----------
r("""HALT=[[0.5,0.333],[0.25,0.667],[0.75,0.111],[0.125,0.444],[0.625,0.778],[0.375,0.222],[0.875,0.556],[0.0625,0.889]];""","""HALT=(()=>{ const f=(i,b)=>{ let r=0, q=1/b; while(i>0){ r+=q*(i%b); i=Math.floor(i/b); q/=b; } return r; }, a=[]; for(let i=1;i<=32;i++) a.push([f(i,2),f(i,3)]); return a; })();   // (edits142) thirty-two places within a pixel, spread evenly whichever run of them is taken (eight before)""")
r("""taa=QUAL.lvl<3, PM=""","""taa=POST.gather, PM=""")
r("""const j=HALT[N%8]; PM[8]+=""","""const j=HALT[N%32]; fxTAA.uniforms.jit.value.set(j[0]-0.5,j[1]-0.5); PM[8]+=""")
r("""  const ao=QUAL.lvl<2; if(ao){""","""  const ao=taa&&QUAL.lvl<3; if(ao){""")
cut("""  const hist=taa||ao; if(!hist) POST.reset=true;""","""  const U=postFinal.uniforms, L=LOOK;""","""  if(taa){ const U=fxTAA.uniforms; U.iVP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).invert(); U.pVP.value.copy(_prevVP); U.k.value=POST.reset?1:0.2; let dv=0; const a=_prevVP.elements, b=_vp.elements; for(let i=0;i<16;i++) dv=Math.max(dv,Math.abs(a[i]-b[i])); POST.still=dv<1e-4?Math.min(1,(POST.still||0)+0.1):0; U.still.value=POST.still; } else POST.reset=true;
  PM[8]=e8; PM[9]=e9; if(taa) camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); _prevVP.copy(_vp);
  const col=src, bl=QUAL.lvl<5; let t=col; if(bl) for(let i=0;i<6;i++){ fxDown.uniforms.t.value=t.texture; fxDown.uniforms.px.value.set(0.5/t.width,0.5/t.height).multiplyScalar(i?1:1); fxDown.uniforms.th.value=i?0:0.0001; fxPass(fxDown,POST.dn[i]); t=POST.dn[i]; }
  if(bl) for(let i=4;i>=0;i--){ fxUp.uniforms.t.value=POST.dn[i].texture; fxUp.uniforms.u.value=t.texture; fxUp.uniforms.px.value.set(1/t.width,1/t.height); fxPass(fxUp,POST.up[i]); t=POST.up[i]; }
""")
r("""  if(QUAL.lvl>=4) U.sunVis.value=0;
  fxPass(postFinal,null);""","""  if(QUAL.lvl>=4) U.sunVis.value=0;
  U.ao.value=POST.ao.texture; U.aoK.value=ao?LOOK.ao:0; U.shp.value=taa?0:0.2;
  if(!taa){ fxPass(postFinal,null); return; }
  fxPass(postFinal,POST.ldr); { const T=fxTAA.uniforms; T.t.value=POST.ldr.texture; T.h.value=POST.h0.texture; T.tD.value=POST.rt.depthTexture; T.res.value.set(POST.W,POST.H); T.outR.value.set(POST.gW,POST.gH); POST.reset=false; fxPass(fxTAA,POST.h1); const q=POST.h0; POST.h0=POST.h1; POST.h1=q; }
  fxShow.uniforms.t.value=POST.h0.texture; fxShow.uniforms.px.value.set(1/POST.gW,1/POST.gH); fxShow.uniforms.fr.value=N%32; fxPass(fxShow,null);""")
r("""for(const m of [fxCopy,fxAO,fxAOB,fxTAA,fxDown,fxUp,postFinal])""","""for(const m of [fxCopy,fxAO,fxAOB,fxTAA,fxShow,fxDown,fxUp,postFinal])""")
r("""pr:Math.round(renderer.getPixelRatio()*100)/100,""","""pr:Math.round(POST.pr*100)/100,out:Math.round(renderer.getPixelRatio()*100)/100,""")
r("""VCUL,vnormGen,qualBench,""","""VCUL,vnormGen,renderFrame,rigMat,rigMov,vcMov,pplArrBuild,qualBench,""")
# ---------- things that move by themselves ----------
# Gathering a picture over frames keeps what is still and loses what walks: only the camera's own motion is known, so a villager
# crossing the grass was mixed with the grass that had been there and all but vanished (on the live game too, wherever it was drawn
# sharp enough to gather). What moves now says so: a solid material's opacity goes into the picture's fourth channel and nowhere else, so a
# figure on the move is drawn with a material whose opacity is 0 (the same shader), and 0.25 for the player's own while the camera goes with
# them. Where such a thing is, or was in the last three frames, the picture is mostly this frame's.
r("""const rigMat=toonMat({vertexColors:true,skinning:true});""","""const rigMat=toonMat({vertexColors:true,skinning:true}), rigMov=toonMat({vertexColors:true,skinning:true,opacity:0});   // (edits142) a figure on the move
const vcMov=toonMat({vertexColors:true,opacity:0}); vcMov.onBeforeCompile=vcMat.onBeforeCompile; vcMov.customProgramCacheKey=vcMat.customProgramCacheKey;""")
r("""const rigFlashMat=new THREE.MeshBasicMaterial({color:0xffffff,skinning:true});""","""const rigFlashMat=new THREE.MeshBasicMaterial({color:0xffffff,skinning:true,opacity:0});""")
r("""function rigFlash(R,on){ if(!R||!R.mesh) return; const m=on?rigFlashMat:(R.mat||rigMat);""","""function rigFlash(R,on){ if(!R||!R.mesh) return; const m=on?rigFlashMat:(R.mat||(R.mov?rigMov:rigMat));""")
r("""function animRig(R,walk,moving,swing,climb,dt,swim,run){
""","""function animRig(R,walk,moving,swing,climb,dt,swim,run){
  R.mov=!!(moving||swing>0||climb||swim||R.air||R.riding||R.gliding);
""")
r("""function animModel(R,walk,moving,swing,climb,dt,swim,run){
""","""function animModel(R,walk,moving,swing,climb,dt,swim,run){
  { const mv=!!(moving||swing>0||climb||swim||R.air||R.riding||R.work); R.mov=mv;   // (a lent model is posed here for its person, not by animRig; one drawn part by part has its parts' own materials say so)
    if(Array.isArray(R.mat)&&(!PPLA.ok||R.model.B.noArr)){ const o=mv?player&&R===player.rig?0.25:0:1; for(const x of R.mat) if(!x.transparent) x.opacity=o; } }
""")
r("""    else if(R.dragon) animDragon(R,m,dt);
    else { if(!beastStep(R,m,dt)){""","""    else if(R.dragon){ R.mov=true; animDragon(R,m,dt); }
    else { R.mov=!!m.moving||m.swing>0; if(!beastStep(R,m,dt)){""")
r("""m.transparent=first.transparent; m.opacity=first.opacity; m.depthWrite=first.depthWrite;""","""m.transparent=first.transparent; m.opacity=first.transparent?first.opacity:!F.mov?1:player&&F===player.rig?0.25:0; m.depthWrite=first.depthWrite;""")
r("""beastMat||(beastMat=toonMat({skinning:true,vertexColors:true}))""","""beastMat||(beastMov=toonMat({skinning:true,vertexColors:true,opacity:0}),beastMat=toonMat({skinning:true,vertexColors:true}))""")
r("""let beastMat=null;""","""let beastMat=null, beastMov=null;""")
r("""const fm=m.hurt>0.23?rigFlashMat:beastMat;""","""const fm=m.hurt>0.23?rigFlashMat:B.spd>0.15||B.ls>0?beastMov:beastMat;""")
r("""const birdMat=toonMat({vertexColors:true}), wingMat=matOf('#3a3a44');""","""const birdMat=toonMat({vertexColors:true,opacity:0}), wingMat=toonMat({color:'#3a3a44',opacity:0});""")
r("""new THREE.Mesh(kind==='stone'?stoneGeo:arrowGeo,matOf(kind==='stone'?'#7d786f':'#5a4434'))""","""new THREE.Mesh(kind==='stone'?stoneGeo:arrowGeo,SHOTM[kind==='stone'?1:0])""")
r("""const arrowGeo=new THREE.BoxGeometry(0.05,0.05,0.9),""","""const SHOTM=['#5a4434','#7d786f'].map(color=>toonMat({color,opacity:0})), arrowGeo=new THREE.BoxGeometry(0.05,0.05,0.9),""")
r("""new THREE.InstancedMesh(o.geometry,k==='vc'?vcMat:GEAR.colMat,cap);""","""new THREE.InstancedMesh(o.geometry,k==='vc'?vcMov:GEAR.colMov||(GEAR.colMov=toonMat({color:'#ffffff',opacity:0})),cap);""")
r("""const m=new THREE.InstancedMesh(merge(P),vcMat,FOLK_MAX);""","""const m=new THREE.InstancedMesh(merge(P),vcMov,FOLK_MAX);""")
r("""new THREE.PointsMaterial({size:0.22,vertexColors:true})""","""new THREE.PointsMaterial({size:0.22,vertexColors:true,opacity:0})""")
r("""boatMesh.position.set(player.x,-0.25+bob,player.z);""","""boatMesh.material=Math.abs(B.v)>0.1?vcMov:vcMat; boatMesh.position.set(player.x,-0.25+bob,player.z);""")
r("""  cartMesh.position.set(C.x,Math.max(groundAt(C.x,C.z),-0.3),C.z);""","""  cartMesh.material=Math.hypot(C.x-cartMesh.position.x,C.z-cartMesh.position.z)>0.004?vcMov:vcMat; if(crateMesh) crateMesh.material=cartMesh.material;
  cartMesh.position.set(C.x,Math.max(groundAt(C.x,C.z),-0.3),C.z);""")
