// ================= names you can read (edits207) =================
// (the owner's pictures of 28 December: "Bakery", "Notice board", "Potter's wheel" too blurred to read, one of them cut in two by a door's leaf.) The plates over
// shops, stands and workstations used to be drawn into the small picture and were gathered and enlarged with it: soft at just the sizes a laptop draws at, smeared
// as one walked. Now they are laid on the finished picture, on the canvas's own dots, in a scene of their own (PLSC). Each asks the drawn picture's depth at
// fifteen places of itself how much stands before it: it shows whole, or it fades; no post, leaf or passer-by cuts it.
const PLSC=new THREE.Scene(), PLU={tPl:{value:null},uPl:{value:new THREE.Vector4()},uPj:{value:new THREE.Vector3()}};
function plateSprite(){ const m=new THREE.SpriteMaterial({transparent:true,depthWrite:false,toneMapped:false});
  m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,PLU);
    sh.vertexShader='uniform highp sampler2D tPl; uniform vec4 uPl; uniform vec3 uPj; varying float vSee;\n'+sh.vertexShader.replace('mvPosition.xy += rotatedPosition;',`vSee=1.0;
	if(uPj.z>0.0){ float n=0.0; for(int i=0;i<5;i++) for(int j=0;j<3;j++){ vec4 c=projectionMatrix*vec4(mvPosition.xy+(vec2(float(i),float(j))-vec2(2.0,1.0))*vec2(0.21,0.3)*scale,mvPosition.z,1.0); vec2 u=c.xy/c.w*0.5+0.5; if(u.x<0.0||u.y<0.0||u.x>1.0||u.y>1.0){ n+=1.0; continue; } float z=texture2D(tPl,u+uPj.xy).x*2.0-1.0; n+=step(-mvPosition.z,2.0*uPl.x*uPl.y/(uPl.y+uPl.x-z*(uPl.y-uPl.x))); } vSee=smoothstep(0.42,0.66,n/15.0); }
	mvPosition.xy += rotatedPosition;`);
    sh.fragmentShader='varying float vSee;\n'+sh.fragmentShader.replace('#include <map_fragment>','if(vSee<0.01) discard; vec4 texelColor=texture2D(map,vUv,-0.7); diffuseColor*=texelColor; diffuseColor.a*=vSee;'); };
  m.customProgramCacheKey=()=>'plate207'; const sp=new THREE.Sprite(m); sp.renderOrder=6; return sp; }
// after the picture is on the canvas. (Without the picture's later steps, POST.on=false, the plates stand in the world as they did)
function platesDraw(){ let any=false; for(const sp of PLATES.pool) if(sp.visible&&sp.parent===PLSC) any=true; if(!any) return; const j=POST.gather?fxTAA.uniforms.jit.value:null, ac=renderer.autoClear;
  PLU.tPl.value=POST.rt.depthTexture; PLU.uPl.value.set(camera.near,camera.far,0,0); PLU.uPj.value.set(j?-j.x/POST.W:0,j?-j.y/POST.H:0,1); renderer.autoClear=false; renderer.setRenderTarget(null); try{ renderer.render(PLSC,camera); } finally{ renderer.autoClear=ac; PLU.uPj.value.z=0; } }
// one of them drawn behind the loading card, on nothing: the first name in sight is met without a wait
function platesWarm(){ const t=new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1), sp=plateSprite(), ac=renderer.autoClear; t.needsUpdate=true; sp.material.map=t; sp.position.copy(camera.position).add(new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion)); sp.scale.set(0.01,0.01,1); PLSC.add(sp); renderer.autoClear=false; renderer.setRenderTarget(null); try{ renderer.render(PLSC,camera); } finally{ renderer.autoClear=ac; PLSC.remove(sp); } }
