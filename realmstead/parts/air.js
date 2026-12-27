// ---------- the air (edits151) ----------
// What stands between you and a far thing: how much of its light still comes through (red goes last, blue first), and the light of the
// air itself, which is the sky's own beside it, so land, water and smoke all melt into the sky they stand before. The air is thinner
// the higher it is (uHaze.z), and at dawn and dusk a low mist lies over water and in the valleys (uMist: how thick, 1/its height,
// where it begins). `P`: the thing's place, `hor` and `top` the sky's colours as roots.
const airGLSL=(P,hor,top)=>`vec3 rd=${P}-cameraPosition; float rl=max(length(rd),0.001); rd/=rl;
 float ya=max(cameraPosition.y,0.0), yb=max(${P}.y,0.0), dy=yb-ya, ea=exp(-ya*uHaze.z), ed=abs(dy)<0.5?ea:(ea-exp(-yb*uHaze.z))/(dy*uHaze.z);
 vec3 ht=exp(-rl*smoothstep(uHaze.x*0.2,uHaze.x*3.0,rl)*uHaze.y*ed*mix(vec3(1.0),vec3(0.80,0.96,1.24),clamp(uHaze.x/60.0,0.0,1.0)));
 if(uMist.x>0.0){ float ma=exp(-ya*uMist.y), md=abs(dy)<0.5?ma:(ma-exp(-yb*uMist.y))/(dy*uMist.y); ht*=exp(-max(0.0,rl-uMist.z)*uMist.x*md); }
 vec3 hz=mix(1.0-ht,vec3(1.0),smoothstep(2500.0,3100.0,rl))*uHaze.w;
 float hs=max(dot(rd,uSunD),0.0); vec3 hc=mix(${hor},${top},(sqrt(max(rd.y,0.0)+0.004)-0.0632)/0.9388); hc*=hc*1.12*mix(0.8,1.0,smoothstep(-0.3,0.02,rd.y)); hc+=uSkyL*(pow(hs,6.0)*0.10+pow(hs,40.0)*0.28);
`;
