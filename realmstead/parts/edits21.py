# edits21.py — far things drawn softer (the owner, 19 December: "a distance-based blur when objects are far away, like
# NPCs or houses ... They shouldn't be super blurry, just what is natural to the human eye"). Looks only.
# The final pass mixes the sharp frame toward the half- and quarter-size copies the bloom already makes (`POST.dn[0]`,
# `POST.dn[1]`, both in linear colour as the frame is at that point), by how far a point lies past what the camera
# looks at (`DOF.f`: your head in play, the field under the battle map, the title's view): nothing within 60 m of it,
# 85% of the half-size copy by 250 m, by 800 m a mix of it with the quarter-size one (70% of that). The sky is left sharp (it writes no
# depth: the stars). A point is blurred no more than its sharpest neighbour 2 pixels away (at 360 rows), so a near
# tree or roof gets no halo of itself over the far land behind it (wider, open land seen low counts as next to
# something near: from 3 m up, the ground 5 pixels under a point 500 m off lies 143 m off). The copies are taken a size smaller on a
# bigger screen (`dl0`: from 720 rows the quarter- and eighth-size ones, from 1440 the next), so the blur is the same
# share of the picture on any screen. `LOOK.dof` (1) sets its strength.
r("const PU={value:new THREE.Vector4()};","const PU={value:new THREE.Vector4()}; const DOF={f:8};")
r("const postFinal=qmat({tColor:{value:null},","const postFinal=qmat({tD:{value:null},P:PU,tDn0:{value:null},tDn1:{value:null},dof:{value:1},dofF:{value:8},dofR:{value:2},tColor:{value:null},")
r("`uniform sampler2D tColor,tBloom,tRay; uniform vec2 res,sunPos;","LZ+`uniform sampler2D tColor,tBloom,tRay,tDn0,tDn1; uniform float dof,dofF,dofR; uniform vec2 res,sunPos;")
r("""c=clamp(c+(c*4.0-n-s-e-w)*0.2,lo,hi); c*=c;
 c=mix(c,texture2D(tBloom,vUv).rgb,bloom);""","""c=clamp(c+(c*4.0-n-s-e-w)*0.2,lo,hi); c*=c;
 if(dof>0.0){ float z=lz(vUv); if(z<0.97*P.w&&z>dofF+60.0){ vec2 q=px*dofR; float zn=min(min(lz(vUv+vec2(q.x,0.0)),lz(vUv-vec2(q.x,0.0))),min(lz(vUv+vec2(0.0,q.y)),lz(vUv-vec2(0.0,q.y))));
  float f0=min(smoothstep(dofF+60.0,dofF+250.0,z),smoothstep(dofF+60.0,dofF+250.0,zn)), f1=smoothstep(dofF+250.0,dofF+800.0,z);
  c=mix(c,mix(texture2D(tDn0,vUv).rgb,texture2D(tDn1,vUv).rgb,f1*0.7),min(dof*f0*0.85,1.0)); } }
 c=mix(c,texture2D(tBloom,vUv).rgb,bloom);""")
r("U.tRay.value=POST.dn[2].texture; U.res.value.set(POST.W,POST.H);","U.tRay.value=POST.dn[2].texture; U.tD.value=POST.rt.depthTexture; const dl0=Math.max(0,Math.min(3,Math.floor(Math.log2(POST.H/360)+0.25))); U.tDn0.value=POST.dn[dl0].texture; U.tDn1.value=POST.dn[dl0+1].texture; U.dofR.value=2*(1<<dl0); U.dof.value=L.dof===undefined?1:L.dof; U.dofF.value=DOF.f; U.res.value.set(POST.W,POST.H);")
r("const LOOK={sun:1.04,","const LOOK={dof:1,sun:1.04,")
r("""  camera.position.set(cx,cy,cz); camera.lookAt(target);
  // the battle map looks straight down on the field
  if(BM.open){ const gy=groundAt(BM.cx,BM.cz); camera.position.set(BM.cx,gy+BM.h,BM.cz+BM.h*0.42); camera.lookAt(BM.cx,gy,BM.cz); }""","""  camera.position.set(cx,cy,cz); camera.lookAt(target); DOF.f=camera.position.distanceTo(target);
  // the battle map looks straight down on the field
  if(BM.open){ const gy=groundAt(BM.cx,BM.cz); camera.position.set(BM.cx,gy+BM.h,BM.cz+BM.h*0.42); camera.lookAt(BM.cx,gy,BM.cz); DOF.f=BM.h*1.085; }""")
