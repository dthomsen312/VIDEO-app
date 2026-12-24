# edits117: rivers flow (the owner, 20 December, the rendering list: "Flow map distortion ... Some of them are for water,
# some of them are for the way that water interacts once it meets still water. I also want you to add reflective layers
# on water so it looks more realistic"). A map of the rivers' current round the camera (parts/flow.js) and the water's
# ripples run with it: two layers carried downstream in turn and crossed over (so the ripples never stretch where a river
# bends); fast water draws long streaks of foam along its current; where a river runs out into still water its current
# runs on into it and dies away, in a choppy seam. Still water keeps its own slow drift.
r("WATR.mesh=new THREE.Mesh(new THREE.PlaneGeometry(7000,7000,8,8),WATR.mat); WATR.mesh.rotation.x=-Math.PI/2; WATR.mesh.frustumCulled=false; WATR.scene.add(WATR.mesh);",
  "WATR.mesh=new THREE.Mesh(new THREE.PlaneGeometry(7000,7000,8,8),WATR.mat); WATR.mesh.rotation.x=-Math.PI/2; WATR.mesh.frustumCulled=false; WATR.scene.add(WATR.mesh);\n"+rd('flow.js'))
r("uniform sampler2D tS,tW; uniform vec2 res; uniform mat4 VP; uniform float uT,uIce,ssr,rough,fr;",
  "uniform sampler2D tS,tW,tF; uniform vec2 res,uFC; uniform mat4 VP; uniform float uT,uIce,ssr,rough,fr;")
r(" vec3 a=texture2D(tW,q*0.052+uT*vec2(0.010,0.007)).xyz, b=texture2D(tW,q.yx*0.17-uT*vec2(0.023,0.016)).xyz, c=texture2D(tW,q*0.0125+uT*vec2(0.0032,-0.0024)).xyz; vec2 s=(a.xy-0.5)*0.9+(b.xy-0.5)*0.55*(1.0-smoothstep(20.0,90.0,dist))+(c.xy-0.5)*0.9; s*=(0.26+0.2*rough)",
  """ vec4 fm=texture2D(tF,q*0.0026041667); float fw=1.0-smoothstep(150.0,178.0,max(abs(q.x-uFC.x),abs(q.y-uFC.y))); vec2 fv=(fm.xy-0.50196)*8.0315*fw; float spd=length(fv), kf=smoothstep(0.04,0.3,spd)*(1.0-uIce), mk=fm.z*fw;
  float sea=mk*(1.0-mk)*4.0*smoothstep(0.85,1.0,fm.w)*(1.0-uIce), sk=0.0;
  vec3 c=texture2D(tW,q*0.0125+uT*vec2(0.0032,-0.0024)*(1.0-kf)).xyz, a=vec3(0.5), b=vec3(0.5); float ph=uT*0.6+c.z*1.7, p0=fract(ph), p1=fract(ph+0.5), w1=abs(1.0-2.0*p0);
  if(kf<1.0){ a=texture2D(tW,q*0.052+uT*vec2(0.010,0.007)).xyz; b=texture2D(tW,q.yx*0.17-uT*vec2(0.023,0.016)).xyz; }
  if(kf>0.0){ float nw=inversesqrt(w1*w1+(1.0-w1)*(1.0-w1)); vec2 d0=fv*(p0*1.6667), d1=fv*(p1*1.6667);
   vec3 a1=mix(texture2D(tW,(q-d0)*0.052).xyz,texture2D(tW,(q-d1)*0.052+0.5).xyz,w1), bA=texture2D(tW,(q.yx-d0.yx)*0.17).xyz, bB=texture2D(tW,(q.yx-d1.yx)*0.17+0.5).xyz, b1=mix(bA,bB,w1);
   a1.xy=(a1.xy-0.5)*nw+0.5; b1.xy=(b1.xy-0.5)*nw+0.5; a=mix(a,a1,kf); b=mix(b,b1,kf);
   sk=mix(smoothstep(0.6,0.85,bA.z),smoothstep(0.6,0.85,bB.z),w1)*kf; }
  vec2 s=(a.xy-0.5)*0.9+(b.xy-0.5)*0.55*(1.0-smoothstep(20.0,90.0,dist))+(c.xy-0.5)*0.9*(1.0-0.5*kf);
  s*=1.0+sea*0.7+kf*smoothstep(1.5,3.5,spd)*0.5; s*=(0.26+0.2*rough)""")
r("*smoothstep(0.3,0.62,b.z*0.6+a.z*0.4)*(1.0-uIce); col=mix(col,",
  "*smoothstep(0.3,0.62,b.z*0.6+a.z*0.4)*(1.0-uIce); fo=max(fo,(smoothstep(2.3,3.8,spd)*0.6+smoothstep(0.8,1.0,sea)*0.3)*sk*(1.0-uIce)); col=mix(col,")
# the map rolls with the camera, a slice a frame
r("  { const U=WATR.U; WATR.mesh.position.set(Math.round(focusX/50)*50,0,Math.round(focusZ/50)*50); U.uT.value=t;",
  "  flowTick(); { const U=WATR.U; WATR.mesh.position.set(Math.round(focusX/50)*50,0,Math.round(focusZ/50)*50); U.uT.value=t;")
r("window.realmstead={", "window.realmstead={FLOWM,")
