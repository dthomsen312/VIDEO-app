# edits207: names you can read, whole and as sharp as the screen (parts/plates.js); edges without teeth; calmer lamplight
# 1. the names
r("const PLATES={pool:[],on:[],t:0,px:1e9,pz:1e9,tex:new Map(),fw:new THREE.Vector3()};","const PLATES={pool:[],on:[],t:0,px:1e9,pz:1e9,tex:new Map(),fw:new THREE.Vector3()};\n"+rd('plates.js'))
r("sp=PLATES.pool[i]=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,toneMapped:false})); sp.renderOrder=6; }\n    if(sp.parent!==scene) scene.add(sp);","sp=PLATES.pool[i]=plateSprite(); }\n    { const S=POST.on?PLSC:scene; if(sp.parent!==S) S.add(sp); }")
r("  if(!taa){ fxPass(postFinal,null); if(CLK.f) clkTo(null); return; }","  if(!taa){ fxPass(postFinal,null); platesDraw(); if(CLK.f) clkTo(null); return; }")
r("fxShow.uniforms.fr.value=N%32; fxPass(fxShow,null); if(CLK.f) clkTo(null);","fxShow.uniforms.fr.value=N%32; fxPass(fxShow,null); platesDraw(); if(CLK.f) clkTo(null);")
# 2. How the picture moved since the last frame is measured from the eye, not from the world's middle: in single numbers a place a mile out is half a dot of the canvas
#    wrong, and so the picture crept and frayed even for one who stood still
r("const _sunP=new THREE.Vector3(), _vp=new THREE.Matrix4(),","const _eyeM=new THREE.Matrix4(), _sunP=new THREE.Vector3(), _vp=new THREE.Matrix4(),")
r("U.iVP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).invert(); U.pVP.value.copy(_prevVP); U.k.value=POST.reset?1:0.2;","const eye=camera.matrixWorld.elements, ex=eye[12], ey=eye[13], ez=eye[14]; _eyeM.copy(camera.matrixWorldInverse).setPosition(0,0,0); U.iVP.value.multiplyMatrices(camera.projectionMatrix,_eyeM).invert(); U.pVP.value.multiplyMatrices(_prevVP,_eyeM.makeTranslation(ex,ey,ez)); U.k.value=POST.reset?1:0.2;")
r("if(p) U.shP.value.set(p.x,p.y,p.z,p.riding?1.3:0.45);","if(p) U.shP.value.set(p.x-ex,p.y-ey,p.z-ez,p.riding?1.3:0.45);")
# the places within a dot never come round again (thirty-two before): what is gathered for long comes ever nearer to the true edge
cut("HALT=(()=>{ const f=(i,b)=>","function fxPass(m,to)","dotAt=i=>[(0.5+i*0.7548776662466927)%1,(0.5+i*0.5698402909980532)%1];   // (edits207) places within a dot, spread evenly whichever run of them is taken, and never the same again\n")
r("const j=HALT[N%32]; fxTAA","const j=dotAt(N); fxTAA")
# 3. How this frame is laid on what was gathered (fxGather). Every dot counts how much it holds (its fourth number: under 1 it moves by itself, over 1 the count), so what is
#    new comes in at once and what stands still settles. Where the nine dots round it say an edge runs, this frame's are taken far along it and little across it:
#    a line, not steps, for walls and for all that moves by itself
r("vec3 H; float was, in1=1.0;","vec3 H; float ha, in1=1.0;")
r("vec4 r=texelFetch(h,ivec2(gl_FragCoord.xy),0); H=r.rgb; was=1.0-r.a; }\n else { vec2 p=","vec4 r=texelFetch(h,ivec2(gl_FragCoord.xy),0); H=r.rgb; ha=r.a; }\n else { vec2 p=")
r("vec4 r=texture(h,p12); was=1.0-r.a; vec4 u=vec4(r.rgb,1.0)*w12.x*w12.y+vec4(texture(h,vec2(p12.x,p0.y)).rgb,1.0)*w12.x*w0.y+vec4(texture(h,vec2(p0.x,p12.y)).rgb,1.0)*w0.x*w12.y","vec4 r=texture(h,p12); ha=r.a; vec4 u=vec4(r.rgb,1.0)*w12.x*w12.y+vec4(texture(h,vec2(p12.x,p0.y)).rgb,1.0)*w12.x*w0.y+vec4(texture(h,vec2(p0.x,p12.y)).rgb,1.0)*w0.x*w12.y")
r(" vec3 e=v*mix(1.25,1.75,still)+0.004, q=H-m, aq=abs(q/e); float mq=max(aq.x,max(aq.y,aq.z)); if(mq>1.0) H=mix(H,m+q/mq,mix(1.0,0.5,still));"," vec3 e=v*mix(1.25,1.75,still)+0.004, q=H-m, aq=abs(q/e); float mq=max(aq.x,max(aq.y,aq.z)), was=max(0.0,1.0-ha), W=max(0.0,ha-1.0)*64.0*in1; if(mq>1.0){ H=mix(H,m+q/mq,mix(1.0,0.8,still)); W/=mq*mq; }")
cut(" // where a thing moves by itself this frame counts for most, its nine dots laid out evenly"," float b=k>0.9?1.0:",""" // where an edge runs, or a thing moves by itself, all nine of this frame's dots: along the edge if there is one, else laid out evenly
 float eg=smoothstep(0.07,0.14,max(v.x,max(v.y,v.z)));
 if(eg>0.0||mo>0.02){ vec3 n[9]; vec2 g=vec2(0.0); float s1=0.0, s2=0.0; for(int i=0;i<9;i++){ ivec2 a=ivec2(i%3,i/3)-1; vec2 f=vec2(a); n[i]=texelFetch(t,clamp(ic+a,ivec2(0),ivec2(res)-1),0).rgb; float y=dot(n[i],vec3(0.3,0.59,0.11)); g+=y*f*(2.0-abs(f.yx)); s1+=y; s2+=y*y; }
  float l=length(g), s=eg*smoothstep(0.6,0.95,l/(8.0*sqrt(max(s2/9.0-s1*s1/81.0,0.0))+0.0001)), w0=0.0; vec2 K=mix(vec2(2.29),vec2(8.0,0.9),s), x=g/(l+0.00001); vec3 cs=vec3(0.0);
  for(int i=0;i<9;i++){ vec2 a=d0+vec2(float(i%3),float(i/3))-1.0; float p=dot(a,x), u=dot(a,vec2(-x.y,x.x)), w=exp(-K.x*p*p-K.y*u*u); cs+=n[i]*w; w0+=w; } c=mix(c,cs/w0,max(s,mo)); }
""")
r(" float b=k>0.9?1.0:mix(1.0,mix(mix(clamp(k+ml*0.004,k,0.35)*mix(0.12,1.0,near),0.6,kind==1u?1.0:0.0),kind==3u?0.55:0.75,mo),in1); if(k>0.9) was=0.0; o=vec4(mix(H,c,b),1.0-max(now,was-0.34)); }"," if(k>0.9||kind==1u) W=0.0; float wt=mix(0.12,1.0,near), cap=mix(0.64/clamp(0.2+ml*0.004,0.2,0.35),6.0,still); W=min(W,cap); float b=k>0.9?1.0:mix(1.0,mix(kind==1u?0.6:wt/(W+wt),kind==3u?0.55:0.75,mo),in1), go=k>0.9?now:max(now,was-0.34);\n o=vec4(mix(H,c,b),go>0.001?1.0-go:1.0+min(W+wt,cap)/64.0); }")
# 4. Lamplight in pools (parts/lamps.js, lamps.glsl): a street lamp six metres off lit a whole house front, and at midnight the wall by a tavern's door was brighter than at noon.
#    A great fire's light too falls off as light does: as much as before near it, half of it fifteen metres off (a camp fire's at eight)
r("l.distance=11; l.intensity=(1+Math.sin(t*11+i*1.7)*0.12)*LOOK.fire*0.95; }","l.distance=11; l.decay=-0.194; l.intensity=(1+Math.sin(t*11+i*1.7)*0.12)*LOOK.fire*1.03; }")
r("l.color.set(0xff9a3c); l.distance=6.5;","l.color.set(0xff9a3c); l.distance=6.5; l.decay=2;")
r("l.distance=tw?tall+LOOK.fireR+f.tier*3:LOOK.fireR; l.intensity=","l.distance=tw?tall+LOOK.fireR+f.tier*3:LOOK.fireR; l.decay=-23.5/(l.distance*l.distance); l.intensity=1.08*")
r("    render(0.001); render(0.001); }\n","    render(0.001); render(0.001); platesWarm(); }\n")
