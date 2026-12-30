// what the lamps throw on a point p facing n (edits176). uLmp: how much (0 by day, and nothing is read), the middle of the finer map, the clock.
// The map is a picture from above that rolls with the camera, 256 squares each way: layers 0 and 1 half a metre a square, 2 and 3 two metres.
// First layer: the light's colour and strength, the height it hangs at; second: the way to it from here (x, z), and how far the lamps that
// share this square lie from one another
uniform highp sampler2DArray tLmp; uniform vec4 uLmp; uniform vec4 uLmpO[6]; uniform vec2 uLmpN; uniform vec4 uLmpB; uniform vec2 uLmpH;
float lampFall(float r2){ float w=max(1.0-r2*r2*0.000244,0.0); return w*w/(r2+1.4); }
vec3 lampLight(vec3 p,vec3 n,float inside){
  // the lanterns of the wagons that go by, the six nearest (edits194)
  vec3 own=vec3(0.0);
  if(uLmpN.x<-0.5&&inside<0.5) for(int i=0;i<6;i++){ vec4 a=uLmpO[i]; if(a.w<=0.0) break; vec3 d=a.xyz-p; float r2=dot(d,d); if(r2<64.0) own+=vec3(1.0,0.52,0.185)*(a.w*(1.0+0.05*sin(uLmp.w*7.3+float(i)*3.0)+0.04*sin(uLmp.w*11.9+float(i)*5.0))*lampFall(r2)*(0.07+max(dot(n,d)*inversesqrt(r2+0.0001),0.0))); }
  // the candles of the room you are in, on what is in it with you
  if(uLmpN.x>0.5&&p.y>uLmpN.y-0.06&&p.y<uLmpN.y+2.95){ vec2 dl=p.xz-uLmpB.xy, l=abs(vec2(dl.x*uLmpB.z-dl.y*uLmpB.w,dl.x*uLmpB.w+dl.y*uLmpB.z));
    if(l.x<uLmpH.x&&l.y<uLmpH.y){ vec3 o=vec3(0.0); for(int i=0;i<6;i++){ vec4 a=uLmpO[i]; if(a.w<=0.0) break; vec3 d=a.xyz-p; float r2=dot(d,d), w=max(1.0-r2*r2*0.0012,0.0); o+=a.w*(1.0+0.05*sin(uLmp.w*7.3+a.x*3.0)+0.04*sin(uLmp.w*11.9+a.z*5.0))*w*w/(r2+0.45)*(0.16+0.84*max(dot(n,d)*inversesqrt(r2+0.0001),0.0)); } return o*vec3(1.0,0.50,0.17); } }
  if(uLmp.x<=0.0||inside>0.5) return own;
  vec2 c=abs(p.xz-uLmp.yz); float m=max(c.x,c.y), k=uLmp.x*(1.0-smoothstep(200.0,240.0,m)); if(k<=0.0) return own;
  vec2 q=p.xz+n.xz*0.3; float f=step(60.0,m); vec3 u=vec3(q*(f>0.5?0.001953125:0.0078125),f*2.0); vec4 A=textureLod(tLmp,u,0.0); if(max(A.r,A.g)<0.004) return own;
  vec4 B=textureLod(tLmp,vec3(u.xy,u.z+1.0),0.0); vec3 l=vec3(B.x+q.x-p.x,A.a-p.y,B.y+q.y-p.z); float V=max(B.z,0.0), r2=dot(l,l)+V, r=sqrt(r2+0.0001);
  float g=max(dot(n,l)/r,0.0)+0.3*sqrt(V)/r*length(n.xz)+0.06, e=1.0+0.035*sin(uLmp.w*6.1+(p.x+l.x)*1.3)+0.03*sin(uLmp.w*9.7+(p.z+l.z)*1.7);
  return own+A.rgb*(k*e*g*lampFall(r2)); }
