// ---------- the clouds: heaps of real depth over a curved land, their light worked out along the sun's own way through them ----------
// A map of the whole sky by direction: along it the way round, up it a power of the height (more of it near the horizon,
// where most of the sky you see is). r: how much of the sun's light comes through to you (root of half of it), g: how much
// of the sky's (root), b: how clear the air is before it, a: how much of the sky behind it hides.
precision highp sampler3D;
uniform sampler3D tN,tR; uniform vec3 uL; uniform vec2 uCov,uRes; uniform float uEv,uHz;
const float CR=1400.0, CLO=1.2, CHI=2.75;   // km: the land's bend, the clouds' feet and the highest tops
vec3 mapDir(vec2 uv){ float sy=pow(uv.y,1.0/CMV), c=sqrt(max(0.0,1.0-sy*sy)), az=uv.x*6.2831853; return vec3(cos(az)*c,sy,sin(az)*c); }
float shell(float sy,float h){ return sqrt(CR*CR*sy*sy+2.0*CR*h+h*h)-CR*sy; }
float hAt(vec3 p){ return length(vec3(p.x,p.y+CR,p.z))-CR; }
// the noise between its points, round and not in flat facets
vec2 tn(vec3 p){ p=p*64.0+0.5; vec3 i=floor(p), f=p-i; f=f*f*(3.0-2.0*f); return textureLod(tN,(i+f-0.5)/64.0,0.0).rg; }
// where air rises, over a land of 38 km that repeats: 1 and more in the heart of a heap, 0 and less between them
float rise(vec2 q){ q=q/38.0*256.0+0.5; vec2 i=floor(q), f=q-i; f=f*f*(3.0-2.0*f); return (textureLod(tR,vec3((i+f-0.5)/256.0,uEv),0.0).r-uCov.x)/uCov.y; }
// how far inside a cloud a place is (under 0: outside, about how far off). A heap: its foot flat, its body round, taller
// where more air rises; its sides billows as big as a hill, on them smaller ones, its edges ragged (a near one more so)
float dens(vec3 p,float hk,float fine){
  float w=rise(p.xz); if(w<-0.75) return (w+0.65)*3.0;
  float hi=0.24+0.76*smoothstep(-0.1,1.1,w), y=clamp(hk/hi,0.0,2.0), o=1.0-min(w,1.0), d=(1.0-sqrt(o*o+y*y))*0.80; if(d<-0.75) return d;
  d+=(tn(p/vec3(3.7,3.4,3.7)+vec3(0.0,uEv,0.0)).r-0.62)*0.90; if(d<-0.42) return d;
  d+=(tn(p/1.6+vec3(0.4,uEv*1.6,0.1)).r-0.60)*0.70; d=min(d,(hk+0.012)*14.0);
  if(d<-0.12||fine<0.5) return d;
  float e=tn(p/0.71+vec3(uEv*2.0,0.0,0.3)).g; if(fine>1.5) e=e*0.6+tn(p/0.29+vec3(0.3,uEv*3.0,0.0)).g*0.4;
  return d-(0.86-e)*0.42; }
float hg(float c,float g){ float g2=g*g; return (1.0-g2)/pow(max(1.0+g2-2.0*g*c,1e-4),1.5); }
#define DN(x) min((x)*3.6,1.0)
vec4 march(vec3 d,float j){
  float t0=shell(d.y,CLO), t1=min(shell(d.y,CHI),t0+70.0), Tr=1.0, S=0.0, A=0.0, D=0.0, c=dot(d,uL), E=0.0, up=0.0; const float K=13.0;
  float mn=0.012+t0*0.0020, t=t0+mn*j, xa=-1.0, pd=mn, near=0.0, lit=0.0, fine=t0<16.0?2.0:1.0;
  // light turned aside many times: each bounce weaker, more even, and less stopped
  float p0=mix(hg(c,0.70),hg(c,-0.18),0.40), p1=mix(hg(c,0.36),1.0,0.45);
  for(int i=0;i<420;i++){ if(t>t1||Tr<0.02) break;
    vec3 p=d*t; float h=(hAt(p)-CLO)/(CHI-CLO), x=dens(p,h,fine);
    // come upon in a long step: back to where it was not yet, and in by short ones
    if(x>0.0&&xa<=0.0&&pd>mn*1.5){ near=ceil(pd/mn)+1.0; t-=pd-mn; pd=mn; continue; }
    // the light here: how much cloud stands between it and the sun (worked out afresh every other step)
    if(x>0.0&&(xa<=0.0||lit<0.5)){ lit=1.0; float tau=0.0, s=0.04, lq=0.0; for(int k=0;k<6;k++){ vec3 q=p+uL*(lq+s*0.5); float hq=(hAt(q)-CLO)/(CHI-CLO); if(hq>1.0||hq<0.0) break; tau+=clamp(dens(q,hq,k<2?fine:0.0)*3.6-(k<2?0.0:0.4),0.0,1.0)*s; lq+=s; s*=1.9; }
      tau*=K; E=p0*exp(-tau)*0.62+p1*exp(-tau*0.30)*0.32+exp(-tau*0.08)*0.13; up=mix(0.38,1.0,smoothstep(0.0,0.7,h)); } else lit=0.0;
    // what lies between the place before and this one (its edge met part of the way)
    float m=0.0; if(x>0.0) m=xa>0.0?0.5*(DN(xa)+DN(x))*pd:0.5*DN(x)*pd*x/(x-xa); else if(xa>0.0) m=0.5*DN(xa)*pd*xa/(xa-x);
    if(m>0.0){ float a=1.0-exp(-m*K); S+=Tr*a*E; A+=Tr*a*up; D+=Tr*a*t; Tr*=1.0-a; }
    float ds=x>0.0?mn*(1.0+(1.0-Tr)*2.0):clamp(-x*SF,mn,0.5+t*0.012); if(near>0.0){ near-=1.0; ds=min(ds,mn); }
    xa=x; pd=ds; t+=ds; }
  float al=1.0-Tr; if(al<0.004) return vec4(0.7,1.0,1.0,0.0);
  S/=al; A/=al; D/=al; return vec4(sqrt(clamp(S*0.5,0.0,1.0)),sqrt(clamp(A,0.0,1.0)),exp(-D/uHz),min(1.0,al*1.022)); }
void main(){ vec2 g=gl_FragCoord.xy; float j=fract(52.9829189*fract(dot(g,vec2(0.06711056,0.00583715)))); gl_FragColor=march(mapDir(g/uRes),j); }
