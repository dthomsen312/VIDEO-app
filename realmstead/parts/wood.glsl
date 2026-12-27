
// timber, as it was sawn (see woodPart): boards, one piece, bark or a cut end, each point known by where it lies on its own piece of wood
void woodSurface(inout vec3 col){
  float k=floor((vSurf-2.0)*32768.0+0.5), sd=mod(k,64.0); k=floor(k/64.0+0.001); float ev=mod(k,8.0); k=floor(k/8.0+0.001); float eu=mod(k,8.0), kind=floor(k/8.0+0.001), beam=0.0; if(kind>2.5&&ev>2.5){ beam=1.0; ev=2.0; }   // (a beam's end, not a log's)
  vec2 q=vec2(vCut.x*255.0-1.0,vCut.y*127.0+127.0)/256.0*vec2(exp2(eu-2.0),exp2(kind<0.5?ev:ev-2.0));
  vec3 N=normalize(vClayN), p0=dFdx(vClayP), p1=dFdy(vClayP); vec2 s0=dFdx(q), s1=dFdy(q), hs=vec2(h21(vec2(sd,3.0)),h21(vec2(sd,8.0)));
  float px=max(length(p0),length(p1)), L=12.0, keep=0.14, bump=0.7, gap=0.0, tone=0.9+0.2*hs.x; vec2 u=q*0.8+hs*7.0, g0=s0*0.8, g1=s1*0.8; sRough=0.74;
  if(kind>2.5){ float i=mod(sd,4.0); L=14.0; u=(clamp(q,0.012,0.988)+vec2(mod(i,2.0),floor(i*0.5)))*0.5; g0=s0*0.5; g1=s1*0.5; bump=0.8; sRough=0.86; }
  else if(kind>1.5){ L=15.0; keep=0.6; bump=1.5; sRough=0.95; u=q*0.95+hs*7.0; g0=s0*0.95; g1=s1*0.95; }
  else if(kind<0.5){
    // boards, side by side: q.y counts them. On a long floor they are butted end to end, no two joints in a line
    float id=floor(q.y), f=q.y-id, e=min(f,1.0-f)*0.24, hb=h21(vec2(id,sd+0.5)), j=0.0;
    if(eu>4.5){ float x=q.x/2.6+hb*7.0; j=floor(x); x-=j; e=min(e,min(x,1.0-x)*2.6); }
    gap=(1.0-smoothstep(0.0014,0.0028+px*0.8,e))*min(1.0,0.008/px); tone=mix(1.0,0.84+0.32*h21(vec2(id*3.0+j,sd+11.0)),1.0-smoothstep(0.08,0.26,px));
    vec2 m=vec2(0.8,0.24*0.8); u=vec2(q.x,f)*m+vec2(h21(vec2(id+j*7.0,sd+21.0)),h21(vec2(id,sd+5.0)))*7.0; g0=s0*m; g1=s1*m; }
  vec3 a=textureGrad(tA,vec3(u,L),g0,g1).rgb, n=textureGrad(tN,vec3(u,L),g0,g1).rgb, c2=col*col, c; float l=dot(c2,LUM); c2=mix(c2,vec3(0.105,0.080,0.056),0.5*(1.0-smoothstep(0.012,0.085,l))); l=dot(c2,LUM);   // (old oak is brown, not black)
  // (a log's cut end is fresh wood; a beam's has aged with the beam, a little paler than its sides)
  if(kind>2.5) c=a*a*mix(mix(1.0,clamp(l*3.6,0.12,1.4),0.62),0.06+clamp(l*3.4,0.05,1.4)*0.94,beam)*mix(vec3(1.0),c2/max(l,0.001),0.2+0.35*beam);
  else c=tinted(a,L,c2,keep)*tone*(0.92+0.16*vnz(q*vec2(0.6,1.7)+hs*9.0));
  c*=1.0-0.74*gap; sAO*=(1.0-0.45*gap)*mix(0.72,1.0,smoothstep(0.0,0.45,n.b)); clayGroove=gap;
  vec2 nn=(n.xy*2.0-1.0)*bump; vec3 a1=cross(p1,N), a0=cross(N,p0), S=a1*s0.x+a0*s1.x, T2=a1*s0.y+a0*s1.y; S*=inversesqrt(max(dot(S,S),1e-20)); T2*=inversesqrt(max(dot(T2,T2),1e-20));
  sWN=normalize(S*nn.x-T2*nn.y+N*max(0.35,sqrt(max(0.0,1.0-dot(nn,nn))))); sOn=1.0; col=sqrt(max(c,0.0));
}
