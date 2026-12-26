
// how dry the grass is by the map's colour for it (0 green, 1 yellow), and its colour as it stands in a field: the map's yellows are a
// chart's; dry grass is straw over olive, greyer and darker
float dryK(vec3 c){ return smoothstep(0.72,1.12,c.r/max(c.g,0.001)); }
vec3 grassy(vec3 c,float d){ float l=dot(c,vec3(0.28,0.62,0.10)); return mix(mix(c,vec3(l),0.18),l*vec3(0.80,0.62,0.30),d*0.9); }

varying float vPave;
uniform vec4 uGF; varying float vGrow; vec3 gA; vec2 gN; float gW, gR, gH, gG, gS;
// value noise and how steeply it rises along each axis
vec3 vnd(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f), du=6.0*f*(1.0-f); float a=h21(i), b=h21(i+vec2(1.0,0.0)), c=h21(i+vec2(0.0,1.0)), d=h21(i+vec2(1.0,1.0)), k=a-b-c+d; return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,du*vec2(b-a+k*u.y,c-a+k*u.x)); }
// a ripple combed across the wind: its height (0 to 1) and how that changes with its phase, the lee side the steeper
vec2 comb(float f){ float a=f*6.2832, q=a+0.6*sin(a); return vec2(0.5+0.5*sin(q),0.5*cos(q)*(1.0+0.6*cos(a))*6.2832); }

#ifdef FARLAND
vec3 leafy(vec3 c){ return mix(c,dot(c,LUM)*vec3(0.95,1.05,0.68),0.38*smoothstep(1.0,1.5,c.g/max(max(c.r,c.b),0.001))); }   // (as leaf.glsl's)
// (value noise in three ways, and how it changes along each) for the gullies of far slopes
float h31(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
vec4 vnd3(vec3 p){ vec3 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f), du=6.0*f*(1.0-f); vec2 o=vec2(0.0,1.0); float a=h31(i), b=h31(i+o.yxx), c=h31(i+o.xyx), d=h31(i+o.yyx), e=h31(i+o.xxy), k=h31(i+o.yxy), l=h31(i+o.xyy), m=h31(i+o.yyy);
  float k1=b-a, k2=c-a, k3=e-a, k4=a-b-c+d, k5=a-c-e+l, k6=a-b-e+k, k7=-a+b+c-d+e-k-l+m;
  return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y)); }
// (from afar a ground's picture is only seen by its largest marks)
void lay(float L,vec2 uv,vec4 g,float w,vec3 c2,float keep,float rough,float bump,float fk){
  vec3 a=mix(textureGrad(tA,vec3(uv*0.173+0.37,L),g.xy*0.173,g.zw*0.173).rgb,textureGrad(tA,vec3(uv.yx*0.041+0.71,L),g.yx*0.041,g.wz*0.041).rgb,0.45);
  float hw=w*(0.3+0.15*w); gA+=tinted(a,L,c2,keep)*hw; gH+=0.55*hw; gR+=rough*hw; gW+=hw; if(L<0.5||abs(L-2.0)<0.5) gG+=hw; if(abs(L-4.0)<0.5) gS+=hw; }
#else
void lay(float L,vec2 uv,vec4 g,float w,vec3 c2,float keep,float rough,float bump,float fk){
  vec3 a=textureGrad(tA,vec3(uv,L),g.xy,g.zw).rgb, n=textureGrad(tN,vec3(uv,L),g.xy,g.zw).rgb; if(fk>0.02) a=mix(a,textureGrad(tA,vec3(uv*0.173+0.37,L),g.xy*0.173,g.zw*0.173).rgb,fk);
  float hw=w*(0.08+n.b*n.b+0.15*w); gA+=tinted(a,L,c2,keep)*hw; gN+=(n.xy*2.0-1.0)*bump*hw; gH+=n.b*hw; gR+=rough*hw; gW+=hw; if(L<0.5||abs(L-2.0)<0.5) gG+=hw; if(abs(L-4.0)<0.5) gS+=hw; }
#endif
void landSurface(inout vec3 c){
  vec3 N=normalize(vClayN), p=vClayP, dx=dFdx(p), dy=dFdy(p); float dist=1.0/gl_FragCoord.w, fk=smoothstep(9.0,55.0,dist)*0.62;
  float n1=vnz(p.xz*0.045+3.0), n2=vnz(p.xz*0.19+9.0), n3=vnz(p.xz*0.9+1.0), mac=0.74+0.34*n1+0.18*n2; vec3 c2=c*c;
  float red=smoothstep(1.7,2.7,c2.r/max(c2.g,0.001)); c2=mix(c2,dot(c2,LUM)*vec3(1.75,0.86,0.55),red*0.45)*mix(1.0,0.86,red);   // (the map's red rock, as rust colours stone)
  float gull=0.5, over=-99.0;
#ifdef FARLAND
  // far slopes: gullies run down them, in three sizes, the light on their sides; what holds in them (snow, grass, scree) follows
  float fp=dist*0.0014, rk=smoothstep(0.03,0.22,1.0-N.y)*smoothstep(170.0,420.0,dist);
  if(rk>0.01){ vec3 D=vec3(0.0), sq=vec3(1.0,0.42,1.0), wp=vec3(n1,0.0,n2)*9.0; float G=0.0, W=0.0, f=0.0135, am=15.0;
    for(int k=0;k<3;k++){ float fd=1.0-smoothstep(0.16,0.42,fp*f); if(fd<0.01) break; vec4 v=vnd3((p+wp)*sq*f+float(k)*17.0); float s=2.0*v.x-1.0, sm=sqrt(s*s+0.012); D-=s/sm*2.0*v.yzw*sq*f*am*fd; G+=(1.0-sm)*am*fd; W+=am; f*=2.6; am*=0.40; }
    gull=G/W; D-=N*dot(D,N); N=normalize(N-D*rk*0.9); c2*=mix(1.0,0.66+0.62*gull,rk); gull=mix(0.5,gull,rk); }
  over=vOver*40.0+(gull-0.5)*16.0+(n2-0.5)*7.0;
#endif
  float mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b)), br=c.b/max(c.r,0.02), gq=c.g/max(c.r,0.02);
  float wS=smoothstep(0.74,0.86,mn), oS=smoothstep(-1.5,2.5,over)*(1.0-wS); c2=mix(c2,vec3(0.93,0.95,0.97),oS); wS+=oS; float wG=max(smoothstep(0.93,1.04,gq),smoothstep(0.46,0.36,br)*smoothstep(0.66,0.76,gq))*(1.0-wS), wB=max(0.0,1.0-wG-wS);
  float slope=N.y+(n2-0.5)*0.16+(n3-0.5)*0.07, wR=1.0-smoothstep(0.66,0.8,slope), road=clamp(-vPave,0.0,1.0), pave=clamp(vPave,0.0,1.0);
  road=smoothstep(0.3,0.62,road+(n3-0.5)*0.5*step(0.02,road)); pave=smoothstep(0.34,0.6,pave+(n3-0.5)*0.35*step(0.02,pave));
  float steep=1.0-smoothstep(0.72,0.86,N.y+(n2-0.5)*0.2+(n3-0.5)*0.08); if(wS>0.01){ wR=max(wR,wS*steep); c2=mix(c2,vec3(0.20,0.185,0.175),wS*wR); } wS*=1.0-wR;
  gA=vec3(0.0); gN=vec2(0.0); gW=0.0001; gR=0.0; gH=0.0; gG=0.0; gS=0.0; vec2 sl=vec2(0.0); float flatK=1.0-wR;
  vec2 u=p.xz*vec2(1.0,1.0); vec4 g=vec4(dx.xz,dy.xz);
  if(flatK>0.01){
    float fr=wG*smoothstep(0.35,0.75,n1*0.5+n2*0.45+smoothstep(0.52,0.42,c.g)*smoothstep(0.3,0.22,c.b)*0.55)*(1.0-road)*(1.0-pave), gr=wG-fr*0.75, bare=wB*(1.0-road)*(1.0-pave), sand=smoothstep(0.62,0.78,c.r)*smoothstep(0.36,0.5,br), scree=bare*(1.0-sand)*smoothstep(0.55,0.66,br);
    float dk=dryK(c2); vec3 gb=grassy(c2,dk), gc=mix(gb*vec3(1.08,0.96,0.66),gb*vec3(0.66,0.86,0.66),n2)*mac*0.86;
    // (as light as the blades that stand on it: they are looked down on, tips and all, close by, and edge on where they end)
    gc*=mix(vec3(1.0),mix(uGF.xyz,vec3(0.40,0.545,0.11),dk)*(1.0+uGF.w*0.5*smoothstep(0.17,0.42,dot(N,normalize(cameraPosition-p)))),vGrow);
    // past the reach of the thick grass its tufts still show, light and dark, until they are too small to see
    float tw=max(length(dx.xz),length(dy.xz)), tk=vGrow*smoothstep(16.0,40.0,dist); if(tk>0.01){ float t1=vnz(p.xz*0.52+5.0), t2=vnz(p.xz*1.7+2.0); gc*=1.0+tk*((t1-0.5)*0.75*(1.0-smoothstep(1.0,2.6,tw))+(t2-0.5)*0.85*(1.0-smoothstep(0.3,0.9,tw))+(n2-0.5)*0.35); }
    float op=(1.0-road)*(1.0-pave);
    if(gr*op>0.01) lay(0.0,u*0.46,g*0.46,gr*op,gc,0.16,0.88,0.8,fk);
    if(fr>0.01) lay(2.0,u*0.34,g*0.34,fr*1.1,gc*vec3(1.5,1.02,0.9),0.5,0.92,1.0,fk);
    if(bare*(1.0-sand)-scree>0.01) lay(1.0,u*0.36,g*0.36,bare*(1.0-sand)-scree,c2*mac,0.25,0.94,1.0,fk);
    // the lap of a rock face: broken stone over bare rock, grey here, browner there
    if(scree>0.01){ vec3 qc=dot(c2,LUM)*mix(vec3(1.10,1.0,0.86),vec3(0.96,1.0,1.04),n1)*mac*0.80; float peb=smoothstep(0.42,0.54,n2*0.55+n3*0.45); if(peb>0.03) lay(6.0,u*0.5,g*0.5,scree*peb,qc*1.05,0.3,0.9,1.1,fk); if(peb<0.97) lay(3.0,u*0.17,g*0.17,scree*(1.0-peb),qc,0.25,0.9,1.3,fk); }
    if(bare*sand>0.01){
      // sand: the wind has combed it into ripples a hand wide over swells a stride or two long; its crests pale, its troughs coarser and
      // darker; here redder, there bleached; and stones where it has blown away
      float px=max(length(dx.xz),length(dy.xz)); vec3 a1=vnd(p.xz*0.21+4.0); vec2 r1=vec2(0.5,0.0), r2=r1;
      float calm=smoothstep(0.30,0.52,n2*0.55+n1*0.45), k1=calm*(1.0-smoothstep(0.05,0.13,px))*smoothstep(0.9,1.6,p.y), k2=(1.0-smoothstep(0.7,1.8,px))*smoothstep(0.9,1.8,p.y);
      if(k1>0.01){ vec2 wd=vec2(0.83,0.56); vec3 a2=vnd(p.xz*1.05+9.0); r1=comb((dot(p.xz,wd)+a1.x*2.8+a2.x*0.24)/0.18); sl+=(wd+a1.yz*0.588+a2.yz*0.252)/0.18*r1.y*0.0105*k1; }
      if(k2>0.01){ vec2 ws=vec2(0.94,-0.34); r2=comb((dot(p.xz,ws)+a1.x*6.0)/2.7); sl+=(ws+a1.yz*1.26)/2.7*r2.y*0.075*k2; }
      float big=vnz(p.xz*0.0105+40.0); vec3 sc=c2*mix(mix(vec3(0.50,0.385,0.30),vec3(0.47,0.42,0.40),big),vec3(0.44,0.32,0.24),smoothstep(0.4,0.8,n1)*0.6);
      sc*=(0.90+0.22*n1+0.10*(n3-0.5))*mix(1.0,0.76+0.40*r1.x,k1)*mix(1.0,0.90+0.18*r2.x,k2);
      float st=smoothstep(0.60,0.74,vnz(p.xz*0.075+60.0)*0.62+n3*0.38)*bare*sand; lay(4.0,u*0.33,g*0.33,bare*sand*(1.0-st*0.8),sc,0.10,0.94,0.55,fk); if(st>0.02) lay(6.0,u*0.55,g*0.55,st,sc*0.80,0.42,0.9,1.0,fk*0.5); sl*=1.0-st; }
    if(wS*op>0.01) lay(5.0,u*0.3,g*0.3,wS*op,c2*vec3(0.60,0.64,0.71)*(0.8+0.24*n1+0.1*n3),0.0,0.6,1.5,fk);
    if(road>0.01){ vec3 rc=mix(c2*0.62,vec3(0.17,0.115,0.07),0.45)*(0.8+0.4*n1); lay(1.0,u*0.4,g*0.4,road,rc,0.2,0.92,1.2,fk*0.6); float peb=smoothstep(0.55,0.8,n3*0.5+n2*0.5)*road; if(peb>0.01) lay(6.0,u*0.5,g*0.5,peb*0.7,rc*1.5,0.5,0.85,1.0,0.0); }
    if(pave>0.01) lay(7.0,u*0.42,g*0.42,pave*1.6,c2*0.78,0.45,0.7,1.25,fk*0.5); }
  vec3 A=gA/gW; float W0=flatK; vec2 fn=gN/gW+vec2(-sl.x,sl.y)*gS/gW; vec3 nw=normalize(N*max(0.4,sqrt(max(0.05,1.0-min(0.9,dot(fn,fn)))))+vec3(fn.x,0.0,-fn.y)*0.9); float ro=gR/gW, hh=gH/gW;
  if(wR>0.01){
    vec3 b=pow(abs(N),vec3(5.0)); b/=b.x+b.y+b.z; vec3 rc=mix(c2,dot(c2,LUM)*mix(vec3(1.10,1.0,0.88),vec3(0.97,1.0,1.04),n1),mix(0.72,0.15,red))*mix(0.80,0.90,red); vec3 R=vec3(0.0), rn=vec3(0.0); float rh=0.0;
    const float S1=0.105; vec2 wz=vec2(vnz(p.zy*0.037+4.0),vnz(p.yz*0.031+8.0))*0.9, wx=vec2(vnz(p.xy*0.037+2.0),vnz(p.yx*0.031+6.0))*0.9, uz=vec2(p.z*0.94+p.y*0.34,-p.y*0.94+p.z*0.34)*S1+wz, ux=vec2(p.x*0.94-p.y*0.34,-p.y*0.94-p.x*0.34)*S1+wx; vec4 gz=vec4(dx.z,-dx.y,dy.z,-dy.y)*S1, gx=vec4(dx.x,-dx.y,dy.x,-dy.y)*S1;
    if(b.x>0.02){ vec3 a=mix(textureGrad(tA,vec3(uz,3.0),gz.xy,gz.zw).rgb,textureGrad(tA,vec3(uz.yx*0.21+0.4,3.0),gz.yx*0.21,gz.wz*0.21).rgb,0.45), n=textureGrad(tN,vec3(uz,3.0),gz.xy,gz.zw).rgb, m2=textureGrad(tN,vec3(uz.yx*0.21+0.4,3.0),gz.yx*0.21,gz.wz*0.21).rgb; R+=tinted(a,3.0,rc,0.25)*b.x; vec2 q=(n.xy*2.0-1.0)+(m2.xy*2.0-1.0)*1.3; rn+=vec3(0.0,q.y,q.x)*b.x; rh+=n.b*b.x; }
    if(b.z>0.02){ vec3 a=mix(textureGrad(tA,vec3(ux,3.0),gx.xy,gx.zw).rgb,textureGrad(tA,vec3(ux.yx*0.21+0.7,3.0),gx.yx*0.21,gx.wz*0.21).rgb,0.45), n=textureGrad(tN,vec3(ux,3.0),gx.xy,gx.zw).rgb, m2=textureGrad(tN,vec3(ux.yx*0.21+0.7,3.0),gx.yx*0.21,gx.wz*0.21).rgb; R+=tinted(a,3.0,rc,0.25)*b.z; vec2 q=(n.xy*2.0-1.0)+(m2.xy*2.0-1.0)*1.3; rn+=vec3(q.x,q.y,0.0)*b.z; rh+=n.b*b.z; }
    if(b.y>0.02){ vec4 gy=g*S1; vec3 a=textureGrad(tA,vec3(p.xz*S1,3.0),gy.xy,gy.zw).rgb, n=textureGrad(tN,vec3(p.xz*S1,3.0),gy.xy,gy.zw).rgb; R+=tinted(a,3.0,rc,0.25)*b.y; vec2 q=n.xy*2.0-1.0; rn+=vec3(q.x,0.0,-q.y)*b.y; rh+=n.b*b.y; }
    float st=vnz(vec2(p.y*0.16+n1*2.2,3.0))*0.65+vnz(vec2(p.y*0.5+n2*1.6,7.0))*0.35; R*=0.66+0.62*st; R=mix(R,R*vec3(1.12,0.98,0.84),smoothstep(0.45,0.7,vnz(vec2(p.y*0.07+n1,11.0))));
    // red rock lies in beds, dark and pale, that run level round a hill
    if(red>0.01){ float yb=p.y+3.2*vnz(p.xz*0.026+5.0)+0.6*n3, bd=smoothstep(0.34,0.66,vnz(vec2(yb*0.40,13.0))*0.62+vnz(vec2(yb*1.25,17.0))*0.38); R=mix(R,R*mix(vec3(0.60,0.47,0.42),vec3(1.30,1.26,1.18),bd),red*0.85); }
    // moss and grass hold on wherever a ledge is flat enough
    float ledge=smoothstep(0.5,0.72,slope+rh*0.25)*wG; R=mix(R,A,ledge*0.8);
    float k=smoothstep(0.0,1.0,clamp(wR*1.5+(rh-0.5)*0.7*wR*(1.0-wR)*4.0-0.25,0.0,1.0)); A=mix(A,R,k); gG*=1.0-k; nw=normalize(mix(nw,normalize(N+rn*0.85),k)); ro=mix(ro,0.86,k); hh=mix(hh,rh,k); }
#ifdef FARLAND
  // the woods past the reach of the far trees: their crowns, lit and dark, over ground in their shade
  float wd=vWood.a*(1.0-wS)*(1.0-wR*0.85)*smoothstep(uWoodR*0.97,uWoodR*1.03,dist);
  if(wd>0.02){ float T=0.80-0.58*wd, blr=smoothstep(1.6,4.2,fp); vec3 w1=vnd(p.xz*0.15), w2=vnd(p.xz*0.37+7.0); float cr=w1.x*0.62+w2.x*0.38, on=mix(smoothstep(T-0.07,T+0.07,cr),wd,blr); vec2 cs=(w1.yz*0.093+w2.yz*0.141)*5.0*(1.0-blr);
    vec3 wc=leafy(vWood.rgb*vWood.rgb); A=mix(A*(1.0-0.45*wd),wc*vec3(0.24,0.26,0.18)*mix(0.34+1.5*smoothstep(T-0.02,T+0.44,cr),1.0,blr),on); nw=normalize(mix(nw,vec3(N.x-cs.x,N.y,N.z-cs.y),on)); ro=mix(ro,0.92,on); gG*=1.0-on; }
#endif
  // wet ground by the water's edge
  float wet=1.0-smoothstep(0.12,0.75+0.4*n2,p.y); A*=mix(1.0,0.52,wet); ro=mix(ro,0.4,wet); sSpec=mix(0.03,0.05,wet);
  sAO=mix(0.6,1.0,smoothstep(0.0,0.5,hh)); sRough=ro; sWN=nw; sOn=1.0; sTrans=gG/gW*uGF.w*vGrow; c=sqrt(max(A,0.0)); }
