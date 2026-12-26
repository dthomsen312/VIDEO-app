// how much of the lime is off the wall at a place: more near the foot, where splash and frost work at it, and on the
// older streets; over 0 the stone is bare
float limeOff(vec2 uv,float hg){ return vnz(uv*vec2(1.05,1.25)+17.0)*0.56+vnz(uv*vec2(3.1,3.6)+4.0)*0.29+vnz(uv*11.0)*0.15+0.15*exp(-hg*1.3)+0.30*(vnz(vClayP.xz*0.045+31.0)-0.62)-0.735; }
// an uneven net of plates: the nearest plate's middle and the next one's, from here (a, b), and how far it is to the edge between them
float plates(vec2 q,out vec2 a,out vec2 b){ vec2 i0=floor(q), f=q-i0; float d1=9.0, d2=9.0; a=b=vec2(0.0);
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 o=vec2(float(i),float(j)), w=i0+o, r=o+vec2(h21(w),h21(w+57.0))*0.86+0.07-f; float d=dot(r,r); if(d<d1){ d2=d1; b=a; d1=d; a=r; } else if(d<d2){ d2=d; b=r; } }
  return dot(0.5*(a+b),normalize(b-a)); }
void claySurface(inout vec3 col){
  if(vSurf<0.5||vSurf>5.5) return;
  vec3 N=normalize(vClayN), dx=dFdx(vClayP), dy=dFdy(vClayP), gv=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))), g=gv*mat3(viewMatrix); if(dot(g,N)<0.0) g=-g;
  float L,sc,keep=0.3,bump=1.0; vec3 T,B; vec2 uv; vec4 gr;
  if(abs(g.y)>0.8&&vSurf<3.5){ T=vec3(clayFrame.z,0.0,-clayFrame.w); B=vec3(-clayFrame.w,0.0,-clayFrame.z); vec3 q=vClayP-vec3(clayFrame.x,0.0,clayFrame.y); uv=vec2(dot(q,T),dot(q,B)); gr=vec4(dot(dx,T),dot(dx,B),dot(dy,T),dot(dy,B)); }
  else { float an=floor(atan(g.z,g.x)/0.0490874+0.5)*0.0490874; T=vec3(-sin(an),0.0,cos(an)); B=cross(g,T); if(B.y<0.0) B=-B; if(dot(cross(T,B),N)<0.0) T=-T; B=normalize(B); float by=max(B.y,0.2); uv=vec2(dot(vClayP.xz,T.xz),vClayP.y/by); gr=vec4(dot(dx.xz,T.xz),dx.y/by,dot(dy.xz,T.xz),dy.y/by); }
  sRough=0.9; float px=max(length(gr.xy),length(gr.zw)); bool lime=false, tile=false;   // (px: the metres a pixel covers here)
  if(vSurf<1.5){ if(clayIndoor>0.5){ L=8.0; sc=0.46; keep=0.35; } else if(clayWall.x+clayWall.y>0.004){ if(vSurf>1.2){ L=8.0; sc=0.3; keep=0.5; } else { L=9.0; sc=0.62; keep=0.35; } } else { L=8.0; sc=abs(g.y)>0.8?0.4:0.31; keep=0.62; } sRough=0.82; bump=1.15; }
  else if(vSurf<2.5){ L=12.0; sc=0.85; keep=0.35; bump=0.9; if(abs(g.y)<0.8&&vSurf<2.15){ uv=uv.yx*vec2(1.0,-1.0); gr=gr.yxwz*vec4(1.0,-1.0,1.0,-1.0); vec3 t=T; T=B; B=-t; } sRough=0.78; }
  else if(vSurf<3.5){ L=10.0; sc=0.3; keep=0.25; bump=0.55; lime=true; }
  else if(vSurf<4.5){
    // (edits145) a stack of brick: whatever is roofed in tile and stands upright. Courses of 7.8 cm in a running bond, each brick
    // burnt its own way, the mortar paler and set back
    if(abs(g.y)<0.12){ vec2 q=uv/vec2(0.23,0.078); float row=floor(q.y); q.x+=0.5*mod(row,2.0)+0.06*(h21(vec2(row,3.0))-0.5); vec2 id=floor(q), f=(q-id-0.5)*vec2(0.23,0.078); float ed=min(0.115-abs(f.x),0.039-abs(f.y)), nk=1.0-smoothstep(0.012,0.04,px), k=smoothstep(0.004-px*0.5,0.0085+px*0.5,ed), h=h21(id+7.0), sm=vnz(uv*vec2(26.0,40.0));
      vec3 c=col*col; c*=mix(1.0,(0.62+0.72*h)*(0.84+0.3*sm),nk); c=mix(c,c*vec3(0.55,0.62,0.78),nk*step(0.86,h21(id+31.0))); c=mix(c,mix(vec3(0.30,0.265,0.22)*(0.55+0.5*dot(col,LUM)),c,k),nk); c*=0.86+0.24*vnz(uv*0.9+5.0);
      vec2 e=vec2(sign(f.x)*(1.0-smoothstep(0.0,0.012,0.115-abs(f.x))),sign(f.y)*(1.0-smoothstep(0.0,0.012,0.039-abs(f.y))))*0.55*nk+(vec2(vnz(uv*31.0),vnz(uv*31.0+9.0))-0.5)*0.5*nk; sWN=normalize(T*e.x+B*e.y+N); sOn=1.0; sAO*=mix(1.0,0.7+0.3*k,nk); sRough=0.92; clayGroove=(1.0-k)*nk; col=sqrt(max(c,0.0)); return; }
    L=11.0; sc=0.52; keep=0.12; bump=1.25; sRough=0.72; tile=true; }
  else { L=13.0; sc=0.5; keep=0.2; bump=1.6; sRough=0.95; }
  vec2 u=vec2(uv.x,-uv.y)*sc; vec4 g2=gr*vec4(1.0,-1.0,1.0,-1.0)*sc;
  vec3 a=textureGrad(tA,vec3(u,L),g2.xy,g2.zw).rgb, n=textureGrad(tN,vec3(u,L),g2.xy,g2.zw).rgb, c;
  float mac=vnz(uv*0.21+L*3.1)*0.6+vnz(uv*0.67+5.0)*0.4;
  if(lime){
    // (edits145) limewash: one even coat, brushed on by hand. The picture's brown blots were read as smudges: only a breath of
    // its light and dark is kept
    float ph=dot(a*a,LUM)/dot(tMean[10],LUM); c=col*col*(0.965+0.07*mac)*mix(1.0,clamp(ph,0.55,1.35),0.1)*(0.97+0.06*vnz(uv*vec2(3.4,9.0)+2.0));
    n=mix(vec3(0.5,0.5,0.7),n,0.7);
    if(clayWall.x+clayWall.y>0.004&&clayIndoor<0.5&&px<0.11){
      float hg=(1.0-clayWall.x)*16.0, near=1.0-smoothstep(0.05,0.11,px), m=limeOff(uv,hg);
      // hairline cracks, running between the uneven plates the coat breaks into, in some stretches and not in others
      float cz=smoothstep(0.545,0.70,vnz(uv*0.42+41.0)*0.62+vnz(uv*1.7+13.0)*0.38+0.09*exp(-hg*0.9)+smoothstep(-0.10,0.0,m)*0.16);
      vec2 A, Q;
      if(cz>0.01&&px<0.06){ vec2 q=uv*1.15+(vec2(vnz(uv*2.3),vnz(uv*2.3+8.0))-0.5)*0.75+(vec2(vnz(uv*9.0),vnz(uv*9.0+8.0))-0.5)*0.14;
        float e=plates(q,A,Q)/1.15, w=0.0036*cz*smoothstep(0.25,0.6,vnz(uv*2.6+70.0)), k=(1.0-smoothstep(w*0.6,w+px*0.9,e))*min(1.0,w/(px*0.55+0.0004)); c*=1.0-0.5*k; sAO*=1.0-0.25*k; }
      // where the coat has broken away, in shards, the rubble it was laid on shows, set back under the lime's edge
      if(m>-0.13){ vec2 wq=uv*8.0+(vec2(vnz(uv*13.0),vnz(uv*13.0+5.0))-0.5)*0.85+(vec2(vnz(uv*41.0),vnz(uv*41.0+5.0))-0.5)*0.22; float e=plates(wq,A,Q)/8.0; bool on1=limeOff(uv+A/8.0,hg-A.y/8.0)>0.0, on2=limeOff(uv+Q/8.0,hg-Q.y/8.0)>0.0;
        float on=on1==on2?(on1?1.0:0.0):(on1?0.5+0.5*smoothstep(0.0,px*0.8+0.001,e):0.5-0.5*smoothstep(0.0,px*0.8+0.001,e)), ed=on1==on2?1.0:e, dn=normalize(Q-A).y; on*=near;
        vec2 ur=vec2(uv.x,-uv.y)*1.15; vec4 gg=gr*vec4(1.0,-1.0,1.0,-1.0)*1.15; vec3 ar=textureGrad(tA,vec3(ur,9.0),gg.xy,gg.zw).rgb, nr=textureGrad(tN,vec3(ur,9.0),gg.xy,gg.zw).rgb;
        vec3 rb=tinted(ar,9.0,vec3(0.27,0.215,0.155),0.35)*(0.72+0.3*mac);
        // (the lip over it throws a shadow down, the one under it catches the light)
        rb*=1.0-0.62*(1.0-smoothstep(0.0,0.012+0.03*max(dn,0.0),ed)); c*=1.0+(1.0-on)*(1.0-smoothstep(0.0,0.012,ed))*(dn>0.0?0.10:-0.14);
        c=mix(c,rb,on); n=mix(n,vec3(mix(vec2(0.5),nr.xy,1.7),nr.z),on); } }
  }
  else if(tile){
    // (edits145) the picture had bright green dashes of moss painted on its tiles: those take the tile's own clay. Every tile was
    // fired apart from the next, paler, redder or burnt; moss is dark, in clumps, thickest in the laps where the wet lies
    vec3 aa=a*a, M=tMean[11]; float gm=smoothstep(-0.07,0.02,a.g-a.r*0.93), la=dot(aa,LUM); aa=mix(aa,M*min(la/dot(M,LUM),1.0)*0.9,gm); vec3 c2=col*col;
    c=min(aa/M,vec3(3.2))*mix(c2,M*(dot(c2,LUM)/dot(M,LUM)),keep)*(0.86+0.26*mac);
    float nt=1.0-smoothstep(0.10,0.30,px); vec2 id=vec2(floor(u.x*6.0),floor((u.y-0.13)*4.0)); float h=h21(id+3.0), h2=h21(id+61.0);
    c*=mix(vec3(1.0),mix(vec3(0.60,0.66,0.76),vec3(1.34,1.20,1.06),h)*(h2>0.94?1.28:h2<0.05?0.62:1.0),nt*0.86);
    float mo=vnz(uv*0.33+23.0)*0.52+vnz(uv*1.25+7.0)*0.33+vnz(uv*5.5)*0.15, mk=smoothstep(0.56,0.70,mo+0.16*(1.0-smoothstep(0.1,0.5,n.b))); c=mix(c,vec3(0.062,0.064,0.024)*(0.65+0.8*vnz(uv*17.0)),mk*0.82);
    float li=smoothstep(0.80,0.87,vnz(uv*8.5+90.0)*0.8+vnz(uv*23.0)*0.2)*smoothstep(0.38,0.6,vnz(uv*0.5+66.0)); c=mix(c,vec3(0.30,0.285,0.20),li*0.5*(1.0-mk)*(1.0-smoothstep(0.02,0.06,px))); }
  else c=tinted(a,L,col*col,keep)*(0.8+0.4*mac);
  if(vSurf>1.5&&vSurf<2.5){ float pw=abs(g.y)>0.8?uv.y/0.24:uv.y/0.27, e=min(fract(pw),1.0-fract(pw)), nk=clamp(1.4-1.0/gl_FragCoord.w/26.0,0.0,1.0); float gp=(1.0-smoothstep(0.02,0.075,e))*nk; c*=(0.84+0.32*h21(vec2(floor(pw),L)))*(1.0-0.62*gp); sAO*=1.0-0.4*gp; }
  clayGroove=1.0-smoothstep(0.05,0.35,n.b); sAO*=mix(0.62,1.0,smoothstep(0.0,0.45,n.b));
  vec2 nn=(n.xy*2.0-1.0)*bump; sWN=normalize(T*nn.x+B*nn.y+N*max(0.35,sqrt(max(0.0,1.0-dot(nn,nn))))); sOn=1.0;
  if(uSnow.w>0.0&&vSurf>3.5){ vec2 sd=vClayP.xz-uSnow.xy; float up=smoothstep(0.3,0.62,N.y); if(up>0.0&&dot(sd,sd)<uSnow.z*uSnow.z){ float pat=smoothstep(0.25,0.55,vnz(vClayP.xz*1.1+vec2(vClayP.y*0.7))*0.7+up*0.45); c=mix(c,vec3(0.56,0.61,0.69)*(0.9+0.12*vnz(vClayP.xz*3.0)),uSnow.w*up*pat); } }
  col=sqrt(max(c,0.0));
}
// what weather does to a house wall: damp and splashed dirt at its foot, shade under the eaves, a few thin runs of rain
void clayWeather(inout vec3 col){
  if(clayWall.x+clayWall.y<0.004||vSurf>3.5) return; vec3 a=abs(normalize(vClayN)); if(a.y>0.8) return;
  float hgt=(1.0-clayWall.x)*16.0, eave=(1.0-clayWall.y)*16.0, u=a.x>a.z?vClayP.z:vClayP.x, pl=step(2.5,vSurf), rag=vnz(vec2(u*1.3,7.0))*0.55+vnz(vec2(u*4.3,3.0))*0.3+vnz(vec2(u*15.0,vClayP.y*9.0))*0.15, y1=vClayP.y, sp=vnz(vec2(u*0.8+y1*0.6,y1*0.8-u*0.6)*8.0)*0.6+vnz(vec2(u*0.6-y1*0.8,y1*0.6+u*0.8)*21.0)*0.4;
  col*=1.0-uWall.x*0.55*(1.0-smoothstep(0.0,2.4,hgt)); float dk=1.0-smoothstep(0.0,0.22+0.62*rag,hgt+(sp-0.5)*0.3); col=mix(col,col*vec3(0.62,0.58,0.47),uWall.y*(0.7+0.2*pl)*dk*(0.75+0.5*sp)); sAO*=1.0-uWall.z*1.3*(1.0-smoothstep(0.0,0.7,eave));
  float q=u+0.03*sin(vClayP.y*3.1+u*7.0), run=smoothstep(0.70,0.92,vnz(vec2(q*17.0,11.0))*0.7+vnz(vec2(u*1.3,2.0))*0.3)*smoothstep(0.35,0.7,vnz(vec2(u*0.8,29.0))); col=mix(col,col*vec3(0.80,0.78,0.73),uWall.w*0.55*pl*run*(1.0-smoothstep(0.05,0.35+1.5*vnz(vec2(q*17.0,5.0)),eave)));
}
