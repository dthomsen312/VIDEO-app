precision highp sampler2DArray; uniform sampler2DArray tL;
// a leaf card's picture. Broad leaves: the picture twice over each way, so a leaf is a hand's width, not a plate's; from where such
// leaves are too small to tell apart, the picture once (larger marks), a quarter of the card at a time, so a crown keeps its ragged
// edge from afar. (No leaf in the picture touches its rim, so the pixels along the joins, whose size of picture the card cannot tell,
// are left clear: a plain look-up, which costs half what one told its size does)
vec4 leafTex(){ float L=vFl.x, k=L>14.5?L-5.0:L, m=1.0; vec2 u=vec2(vFu.x,1.0-vFu.y), a=dFdx(u), b=dFdy(u), f=u; float lod=max(0.0,9.0+0.5*log2(max(dot(a,a),dot(b,b))+1e-9)); bool rim=false;
  if(L<1.5&&lod<2.3+1.4*dot(floor(u*2.0),vec2(0.35,0.65))){ m=2.0; f=fract(u*2.0); rim=any(lessThan(min(f,1.0-f),2.0*(abs(a)+abs(b)))); }
  vec4 t=texture(tL,vec3(f,k)); t.a*=rim?0.0:1.0+(lod+m-1.0)*0.28; return t; }
bool isLeaf(){ return vFl.x<9.5||(vFl.x>14.5&&vFl.x<16.5); }
// a crown's green as leaves have it, less of a paint's (pinks and golds keep their own)
vec3 leafy(vec3 c){ return mix(c,dot(c,vec3(0.2126,0.7152,0.0722))*vec3(0.95,1.05,0.68),0.38*smoothstep(1.0,1.5,c.g/max(max(c.r,c.b),0.001))); }
