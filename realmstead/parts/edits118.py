# edits118: what calm water reflects (the owner, 20 December: "I also want you to add reflective layers on water so it
# looks more realistic"; the rendering list's "Planar reflection"). Two layers the water lacked: the clouds overhead
# (its sky was a bare gradient), and what stands far across the water (its reflections searched 115 m along the ray, so
# a mountain or a far shore never showed in a lake; now the search runs on, in longer steps, to about 2 km, and every
# hit is narrowed down to where the ray meets the picture's depth, so near reflections sit true too).
# the water's sky: the sky's own clouds (its texture, drift, amount and light shared with it), the heavy weather a grey
r("vec3 skyc(vec3 d){ float h=max(d.y,0.0); vec3 c=mix(hor,top,(sqrt(h+0.004)-0.0632)/0.9388); c*=c; float s=max(dot(d,uSunD),0.0); return c*1.1+uSunC*(pow(s,8.0)*0.12+pow(s,64.0)*0.3); }",
  "uniform sampler2D tC; uniform float uCT,uCA; uniform vec3 uSL,uCC;\n"
  "vec3 skyc(vec3 d){ float h=max(d.y,0.0); vec3 c=mix(hor,top,(sqrt(h+0.004)-0.0632)/0.9388); c*=c; float s=max(dot(d,uSunD),0.0); vec3 col=c*1.1+uSunC*(pow(s,8.0)*0.12+pow(s,64.0)*0.3);\n"
  " if(d.y>0.002){ vec3 q=texture2D(tC,vec2(atan(d.z,d.x)*0.159155+uCT*0.00035,asin(min(d.y,1.0))*0.63662)).rgb; float th=mix(0.62,0.12,smoothstep(0.3,0.75,uCA)), cov=smoothstep(th*0.6,th*0.6+0.42,q.g)*smoothstep(0.004,0.07,d.y);\n"
  "  vec3 sh=mix(hor*hor,top*top,0.35)*0.95+vec3(0.02), li=uSL*1.35+mix(hor*hor,top*top,0.2)*0.75+uCC*uCC*0.04, cc=mix(sh,li,smoothstep(0.12,0.95,pow(q.r,1.7))); cc+=uSL*pow(s,10.0)*(1.0-cov)*1.4*q.g; cc=mix(cc,c*1.12,(1.0-smoothstep(0.0,0.22,d.y))*0.55);\n"
  "  float ov=smoothstep(0.55,0.92,uCA); cc=mix(cc,hor*hor*0.84,ov); cov=mix(cov,1.0,ov*smoothstep(0.0,0.12,d.y)*0.87); col=mix(col,cc,cov*0.97); }\n"
  " return col; }")
# the reflections' search: 26 steps growing by a fifth (to 115 m), then 6 growing by three fifths (to about 2 km); a hit
# narrowed by four halvings between the last step short of it and the step past it
r("for(int i=0;i<26;i++){ vec3 p=wp+R*t; vec4 k=VP*vec4(p,1.0); if(k.w<0.1) break; vec2 u=k.xy/k.w*0.5+0.5; if(u.x<0.0||u.x>1.0||u.y>1.0||u.y<0.0) break; float zz=lz(u), dz=k.w-zz; if(dz>0.05&&dz<t*0.3+0.8){ hu=u; hit=1.0; break; } t*=1.22; } if(hit>0.5){",
  "float t0=0.0; for(int i=0;i<32;i++){ vec3 p=wp+R*t; vec4 k=VP*vec4(p,1.0); if(k.w<0.1) break; vec2 u=k.xy/k.w*0.5+0.5; if(u.x<0.0||u.x>1.0||u.y>1.0||u.y<0.0) break; float zz=lz(u), dz=k.w-zz; if(dz>0.05&&dz<t*0.3+0.8){ hu=u; hit=1.0; break; } t0=t; t*=i<25?1.22:1.62; } if(hit>0.5){ float ta=t0, tb=t; for(int j=0;j<4;j++){ float tm=(ta+tb)*0.5; vec4 k=VP*vec4(wp+R*tm,1.0); vec2 u=k.xy/k.w*0.5+0.5; if(k.w-lz(u)>0.05){ tb=tm; hu=u; } else ta=tm; }")
r("WATR.U.tF={value:FLOWM.tex};", "WATR.U.tF={value:FLOWM.tex}; WATR.U.tC=TEXU.tC; WATR.U.uCT=skyU.uTime; WATR.U.uCA=skyU.cloudAmt; WATR.U.uSL=skyU.sunLin; WATR.U.uCC=skyU.cloudCol;")
