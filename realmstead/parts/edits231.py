# edits231: the bank again, after pictures of real ones (parts/bank2.js): Palazzo Salimbeni in Siena without, Palazzo Davanzati in Florence within, the Pyx Chamber in Westminster for
# its strongroom. The surfaces it needs: a wall of small squared stones, one dressed stone, walls painted like hung cloth, the forged grille before
# the banker, whose rings are cut out of two flat faces; its gates and who may pass them, its boxes' lids.
r("void claySurface(inout vec3 col){\n",r'''// (edits231) the stone of Siena's towers and banks, squared by hand: courses of 10 to 26 cm, nowhere quite level, blocks of 12 to 50 cm, thin joints, edges worn round; a stone
// here and there is two. Each wears the face of one stone of the photograph (STF: where these lie in it: middle, half its size), another part of it, turned over or not.
// 1.32: laid in courses; 1.34: dressed, in long blocks with joints one hardly sees. A foot darkened by the wet, runs of rain under the courses that stand out (uTS: their
// heights over the foot)
const vec2 uTS=vec2(@S2@,@CT@);
const vec4 STF[10]=vec4[10](vec4(0.3037,0.1035,0.158,0.093),vec4(0.6230,0.1035,0.146,0.093),vec4(0.9561,0.1035,0.174,0.093),vec4(0.4717,0.3047,0.182,0.093),vec4(0.1963,0.5098,0.172,0.095),vec4(0.7949,0.5098,0.214,0.095),vec4(0.1299,0.7129,0.170,0.091),vec4(0.5303,0.7129,0.212,0.091),vec4(0.3525,0.9072,0.158,0.088),vec4(0.8242,0.9072,0.172,0.088));
float tsEdge(float i,float row,float k){ return i+k*(h21(vec2(i,row*1.7+3.0))-0.5); }
void towerStone(inout vec3 col,vec2 uv,vec3 T,vec3 B,vec3 N,vec4 gr,float px){
  bool laid=vSurf<1.33; float nk=1.0-smoothstep(0.018,0.07,px), fine=1.0-smoothstep(0.005,0.02,px), h=laid?0.178:0.43, L=1.0/(laid?0.31:0.66), y=(uv.y+(laid?0.009*sin(uv.x*1.1+2.0)+0.005*sin(uv.x*3.9+uv.y):0.0))/h, row=floor(y), i, l, r;
  l=tsEdge(row,-7.0,laid?0.5:0.2); if(y<l){ r=l; row-=1.0; l=tsEdge(row,-7.0,laid?0.5:0.2); } else { r=tsEdge(row+1.0,-7.0,laid?0.5:0.2); if(y>r){ row+=1.0; l=r; r=tsEdge(row+1.0,-7.0,laid?0.5:0.2); } }
  vec2 f, sz; f.y=(y-l)/(r-l); sz.y=(r-l)*h; float x=uv.x*L+h21(vec2(row,11.0))*37.0; i=floor(x); l=tsEdge(i,row,0.66); if(x<l){ r=l; i-=1.0; l=tsEdge(i,row,0.66); } else { r=tsEdge(i+1.0,row,0.66); if(x>r){ i+=1.0; l=r; r=tsEdge(i+1.0,row,0.66); } }
  f.x=(x-l)/(r-l); sz.x=(r-l)/L; vec2 id=vec2(i,row);
  if(laid&&sz.y>0.25&&h21(id+71.0)>0.66){ float m=step(0.5,f.y); f.y=f.y*2.0-m; sz.y*=0.5; id+=m*vec2(0.37,0.41); }
  float a1=h21(id*1.37+3.0), a2=h21(id*1.91+19.0), a3=h21(id*0.73+47.0), a4=h21(id*1.13+83.0);
  vec2 e=min(f,1.0-f)*sz+(vnz(uv*41.0)-0.5)*0.008*fine; float ro=laid?0.010+0.030*a3*a3:0.004, ed=ro-length(max(ro-e,0.0)), k=smoothstep(0.001-px*0.6,0.0065+px*0.6,ed); if(!laid) k=mix(1.0,k,0.45);
  vec2 ev=sign(f-0.5)*(1.0-smoothstep(vec2(0.0),vec2(0.020),e))*(laid?0.6:0.2)*nk;
  // its face out of the photograph
  vec4 w=STF[int(a4*9.99)]; vec2 s=vec2(min(0.44,1.96*w.z/sz.x),min(0.44,1.96*w.w/sz.y)); s=vec2(min(s.x,s.y*1.25),min(s.y,s.x*1.25)); vec2 fl=vec2(a1>0.5?1.0:-1.0,-1.0), room=max(w.zw-0.5*sz*s,0.0), u=w.xy+(vec2(a2,a3)*2.0-1.0)*room+(f-0.5)*sz*s*fl; vec4 g2=gr*vec4(s*fl,s*fl);
  vec3 a=textureGrad(tA,vec3(u,8.0),g2.xy,g2.zw).rgb, n=textureGrad(tN,vec3(u,8.0),g2.xy,g2.zw).rgb;
  float mac=vnz(uv*0.23+30.0)*0.6+vnz(uv*0.71+5.0)*0.4, d2=vnz(uv*0.37+61.0); vec3 b=col*col, ph=a*a/tMean[8]; ph=mix(vec3(dot(ph,vec3(0.333))),ph,0.7);
  b*=mix(vec3(1.0),clamp(ph,clayIndoor>0.5?0.5:0.25,2.2),clayIndoor>0.5?(laid?0.62:0.38):laid?0.9:0.62)*(0.84+0.32*mac);
  if(laid){ b*=mix(1.0,0.88+0.24*a1,nk); b*=mix(vec3(1.0),a2<0.08?vec3(0.80,0.84,0.90):a2>0.96?vec3(1.05,0.92,0.78):a2>0.80?vec3(1.13,1.11,1.07):a2>0.68?vec3(1.03,0.97,0.93):vec3(1.0),nk*0.85); b*=mix(vec3(1.0),vec3(1.08,1.03,0.97),smoothstep(0.45,0.75,d2)); }
  // the holes the weather ate in it, most in one stone, none in the next: black, a few rusty
  vec2 pq=(abs(N.y)>0.8?vClayP.xz:uv)*vec2(31.0,39.0)+id*3.17; pq+=vec2(vnz(pq*0.8+7.0),vnz(pq*0.8+37.0))*1.1; float pd=smoothstep(0.34,1.02,a3*0.75+0.45*vnz(uv*1.7+30.0))*(clayIndoor>0.5?0.25:laid?1.0:0.6), pn=vnz(pq)*0.5+vnz(pq*2.2+3.0)*0.32+vnz(pq*4.7+9.0)*0.18, pit=smoothstep(0.635,0.72,pn+0.12*(pd-0.5))*pd, pf=1.0-smoothstep(0.006,0.03,px);
  b*=mix(vec3(1.0),mix(vec3(0.27,0.235,0.20),vec3(0.62,0.42,0.24),step(0.80,vnz(pq*0.31+id))*0.7),mix(0.10*pd,pit,pf));
  float top=smoothstep(0.35,0.85,N.y); b=mix(b,b*vec3(0.60,0.61,0.56),top*(laid?0.0:1.0)*(0.55+0.45*vnz(vClayP.xz*5.0)));
  if(clayIndoor<0.5&&clayWall.x+clayWall.y>0.004){ float hg=(1.0-clayWall.x)*16.0, ft=1.0-smoothstep(0.3,2.3+0.9*(vnz(vec2(uv.x*0.8,3.0))-0.5),hg), sp=1.0-smoothstep(0.02,0.35+0.5*vnz(vec2(uv.x*2.3,8.0)),hg);
    b*=mix(vec3(1.0),vec3(0.70,0.685,0.67),ft*0.85); b*=mix(vec3(1.0),vec3(0.55,0.53,0.42),sp*0.8);
    for(int i=0;i<2;i++){ float y0=i==0?uTS.x:uTS.y, d=y0-hg; if(d>-0.02&&d<2.2) b*=1.0-0.46*smoothstep(0.42,0.80,vnz(vec2(uv.x*6.0,y0))*0.62+vnz(vec2(uv.x*21.0,y0+3.0))*0.38)*exp(-max(d,0.0)*(1.1+1.6*vnz(vec2(uv.x*9.0,y0+7.0)))); } }
  vec3 mo=mix(b,vec3(0.34,0.31,0.265)*dot(col,LUM)*1.5,0.5)*0.74, c=mix(b,mix(mo,b,k),nk);
  vec2 nn=(n.xy*2.0-1.0)*vec2(fl.x,1.0)*(laid?1.25:0.8)+ev+(laid?(vec2(a1,a3)-0.5)*0.15*nk:vec2(0.0)); sWN=normalize(T*nn.x+B*nn.y+N); sOn=1.0; sAO*=mix(1.0,0.66+0.34*k,nk)*(1.0-0.5*pit*pf); sRough=0.92; clayGroove=(1.0-k)*nk; col=sqrt(max(c,0.0)); }
void claySurface(inout vec3 col){
'''.replace('@S2@','4.55').replace('@CT@','7.25'))
r("float px=max(length(gr.xy),length(gr.zw)); bool lime=false, tile=false;","float px=max(length(gr.xy),length(gr.zw)); if(vSurf>1.31&&vSurf<1.35){ towerStone(col,uv,T,B,N,gr,px); return; } bool lime=false, tile=false;")

# walls painted like hung cloth, after the rooms of Palazzo Davanzati, and its floor of bricks in herringbone
r("void claySurface(inout vec3 col){\n",r"""// (edits231) what a painted face shows is in its number (bkNum): from 3.26 on, 0.04 apart, lozenges in a lattice, squares with eight-sided stars, a row of arches with a tree in
// each, the hem of the cloth, the flowers on a beam; after it, in hundred-thousandths, how many times across and up. Where on it one is, the face's own two bytes say. 3.47: bricks; 3.4715: small square tiles; 3.475: cloth in squares, the sums' table
void bankPaint(inout vec3 col,vec2 uv,vec3 T,vec3 B,vec3 N,vec4 gr,float px){
  vec2 u=vec2(uv.x,-uv.y)*0.55; vec4 g2=gr*vec4(1.0,-1.0,1.0,-1.0)*0.55; vec3 ph=textureGrad(tA,vec3(u,10.0),g2.xy,g2.zw).rgb, nr=textureGrad(tN,vec3(u,10.0),g2.xy,g2.zw).rgb, lime=col*col, c; float fine=1.0-smoothstep(0.004,0.02,px);
  if(vSurf>3.4725){ float cc=floor((vSurf-3.475)*100000.0+0.5), m=floor(cc/100.0+0.001), n=cc-m*100.0; vec2 p=(vec2(vCut.x*255.0-1.0,vCut.y*127.0+127.0)/254.0)*vec2(n,m), w=fwidth(p), i=floor(p), e=0.5-abs(fract(p)-0.5); float a=max(max(w.x,w.y),0.0001), th=vnz(uv*vec2(330.0,60.0))*0.5+vnz(uv*vec2(60.0,330.0))*0.5, g=vnz(uv*3.1+7.0)*0.6+vnz(uv*9.0)*0.4, st=vnz(uv*2.3+41.0)*0.7+vnz(uv*7.7+3.0)*0.3, ln=1.0-smoothstep(0.030,0.034+a*1.4,min(e.x,e.y));
    c=lime*(mod(i.x+i.y,2.0)<0.5?1.0:0.70)*mix(1.0,0.72+0.56*th,fine); c=mix(c,vec3(0.34,0.29,0.17)*(0.7+0.5*th),ln*0.62*(1.0-smoothstep(0.55,0.85,g)*0.7)); c=mix(c,c*1.5+vec3(0.018,0.016,0.010),smoothstep(0.50,0.80,g)*0.6); c*=mix(vec3(1.0),vec3(0.42,0.36,0.34),smoothstep(0.66,0.72,st)*0.75); sWN=N; sOn=1.0; sRough=0.96; col=sqrt(max(c,0.0)); return; }
  if(vSurf>3.465){ bool sq=vSurf>3.4708; float W=sq?0.128:0.142; vec2 q=sq?uv/W+vec2(0.0,0.31):vec2(uv.x-uv.y,uv.x+uv.y)*0.70711/W, i=floor(q), o=i, s=vec2(sq?1.0:2.0,1.0); float k=sq?0.0:mod(i.x-i.y,4.0); if(k>0.5&&k<1.5) o.x-=1.0; else if(k>1.5){ s=vec2(1.0,2.0); if(k<2.5) o.y-=1.0; }
    vec2 l=q-o, e=min(l,s-l)*W; float h=h21(o+0.5), h2=h21(o+31.7), nk=1.0-smoothstep(0.02,0.075,px), ed=min(e.x,e.y)+(vnz(uv*61.0)-0.5)*0.003*fine, j=smoothstep(0.0012-px*0.5,0.0052+px*0.5,ed), wn=vnz(uv*0.62+3.0)*0.65+vnz(uv*1.9+8.0)*0.35;
    c=lime*mix(1.0,0.70+0.52*h,nk)*mix(vec3(1.0),sq?(h2<0.46?vec3(0.34,0.37,0.44):h2>0.84?vec3(1.15,1.25,1.00):vec3(0.84,0.80,0.80)):h2<0.2?vec3(1.16,1.02,0.82):h2>0.86?vec3(0.72,0.66,0.68):vec3(1.0),nk*0.8)*(0.84+0.28*vnz(uv*vec2(23.0,19.0)+o))*mix(vec3(0.84,0.80,0.78),vec3(1.10,1.07,1.02),smoothstep(0.35,0.65,wn));
    c=mix(c,mix(c*0.42+vec3(0.012,0.010,0.008),c,j),nk); vec2 en=sign(l-0.5*s)*(1.0-smoothstep(vec2(0.0),vec2(0.012),e))*0.38*nk; if(!sq) en=vec2(en.x+en.y,en.y-en.x)*0.70711; vec2 t=vec2(h-0.5,h2-0.5)*0.035*nk;
    sWN=normalize(T*(en.x+t.x)+B*(en.y+t.y)+N); sOn=1.0; sAO*=mix(1.0,0.72+0.28*j,nk); sRough=mix(0.78,0.46,smoothstep(0.4,0.62,wn)*j); clayGroove=(1.0-j)*nk; col=sqrt(max(c,0.0)); return; }
  float K=floor((vSurf-3.26)*25.0+0.001), cc=floor((vSurf-3.26-K*0.04)*100000.0+0.5), m=floor(cc/100.0+0.001), n=cc-m*100.0; vec2 f=vec2(vCut.x*255.0-1.0,vCut.y*127.0+127.0)/254.0, p=f*vec2(n,m), w=fwidth(p); float a=max(max(w.x,w.y),0.0001)*0.8, far=smoothstep(0.25,0.8,a);
  const vec3 cream=vec3(0.56,0.44,0.27), red=vec3(0.235,0.052,0.030), green=vec3(0.092,0.118,0.078), dark=vec3(0.045,0.020,0.014), blue=vec3(0.050,0.082,0.108), gold=vec3(0.45,0.27,0.075);
  if(K<0.5){ vec2 q=vec2(p.x+p.y,p.x-p.y), i=floor(q), e=q-i, d2=min(e,1.0-e), z=e-0.5; float d=min(d2.x,d2.y), row=mod(i.x-i.y,2.0), th=atan(z.x-z.y,z.x+z.y), r=length(z)*1.41421; c=row<0.5?red:green;
    c=mix(c,mix(c,cream,0.34),(1.0-smoothstep(-a,a,r-0.19-0.10*cos(4.0*th)))*smoothstep(-a,a,r-0.075)); c=mix(c,cream,1.0-smoothstep(0.095-a,0.095+a,d)); c=mix(c,dark,(1.0-smoothstep(0.008,0.010+a*1.6,abs(d-0.10)))*0.6); c=mix(c,red*0.6,1.0-smoothstep(0.052-a,0.052+a,max(d2.x,d2.y))); c=mix(c,(red+green)*0.36+cream*0.28,far); }
  else if(K<1.5){ vec2 i=floor(p), e=p-i-0.5, x=abs(e); float oc=max(max(x.x,x.y),(x.x+x.y)*0.70711), ck=mod(i.x+i.y,2.0), th=atan(e.y,e.x), r=length(e), st=max(min(max(x.x,x.y),(x.x+x.y)*0.70711),0.0); c=oc<0.385?(ck<0.5?red:green):blue*0.8;
    c=mix(c,mix(c,gold,0.55),(1.0-smoothstep(-a,a,r-0.13-0.055*cos(4.0*th)))*smoothstep(-a,a,r-0.05)); c=mix(c,cream*0.92,1.0-smoothstep(0.012,0.012+a*1.4,abs(st-0.235))); c=mix(c,cream,1.0-smoothstep(0.030,0.030+a*1.2,abs(oc-0.40))); c=mix(c,cream,(1.0-smoothstep(0.026,0.026+a*1.2,min(x.x,x.y)))*smoothstep(0.41-a,0.41+a,max(x.x,x.y))); c=mix(c,dark,(1.0-smoothstep(0.006,0.007+a*1.5,abs(abs(oc-0.40)-0.036)))*0.55); c=mix(c,(red+green+blue)*0.22+cream*0.30,far); }
  else if(K<2.5){ float i=floor(p.x), X=(p.x-i-0.5)*0.74, Y=f.y, ck=mod(i,2.0), A=max(a*0.74,fwidth(Y)*0.8), cx=abs(X), R=length(vec2(cx+0.09,Y-0.56)); bool in_=Y<0.56?cx<0.335:R<0.425; c=ck<0.5?red*0.85:blue; c*=0.86+0.28*vnz(uv*13.0);
    float lf=vnz((vec2(X,Y)+i*3.1)*31.0)*0.6+vnz((vec2(X,Y)+i*1.7)*67.0)*0.4, cr=length(vec2(X,Y-0.57)/vec2(0.215,0.20))+(lf-0.5)*0.55; c=mix(c,vec3(0.16,0.10,0.055),(1.0-smoothstep(0.012,0.012+A,cx))*step(0.07,Y)*step(Y,0.56)); c=mix(c,mix(green*0.75,vec3(0.24,0.26,0.10),smoothstep(0.42,0.62,lf)),1.0-smoothstep(0.92-A*4.0,0.92+A*4.0,cr)); c=mix(c,gold*1.15,(1.0-smoothstep(0.86,0.9,cr))*smoothstep(0.80,0.84,vnz((vec2(X,Y)+i)*29.0+40.0)));
    float sy=(Y-0.27)/0.12, sh=max(cx/0.095-1.0,max(sy-1.0,cx/0.095+max(-sy,0.0)*max(-sy,0.0)-1.0)); vec3 sc=mod(i,3.0)<0.5?cream:mod(i,3.0)<1.5?gold:red*1.3, s2=mod(i,3.0)<0.5?red:mod(i,3.0)<1.5?blue:cream; sc=mix(sc,s2,step(abs(X*0.8+(Y-0.27)*(ck<0.5?1.0:-1.0)),0.028)); c=mix(c,dark,(1.0-smoothstep(0.10,0.10+A*9.0,sh))*0.8); c=mix(c,sc,1.0-smoothstep(-A*8.0,0.0,sh));
    if(!in_){ c=cream*(0.80+0.2*vnz(uv*17.0)); float rd=length(vec2(0.37-cx,Y-0.86)); if(Y>0.56) c=mix(c,ck<0.5?green:red,1.0-smoothstep(0.05,0.05+A,rd)); if(Y<0.56) c*=mix(1.0,0.72,smoothstep(0.337,0.37,cx)); }
    float ea=Y<0.56?abs(cx-0.335):abs(R-0.425); c=mix(c,dark,(1.0-smoothstep(0.006,0.007+A,ea))*0.8); if(Y>0.50&&Y<0.56&&cx>0.30) c=cream*1.05; if(Y<0.06) c=cream*0.9; if(Y>0.945){ float t=fract(p.x*6.0)-0.5; c=length(vec2(t,(Y-0.945)*9.0))<0.36?dark:cream; } c=mix(c,dark,(1.0-smoothstep(0.004,0.005+A,min(abs(Y-0.06),abs(Y-0.945))))*0.8); c=mix(c,(red+blue+green)*0.24+cream*0.36,far); }
  else if(K<3.5){ float Y=f.y, X=p.x-floor(p.x), A=fwidth(Y)*0.9, bl=0.36+0.30*(0.5+0.5*cos(6.28318*X))*(0.5+0.5*cos(6.28318*X)); c=vec3(0.150,0.070,0.040)*(0.8+0.4*vnz(uv*vec2(5.0,2.0))); if(Y>0.33) c=Y<bl+0.03?cream*1.15:blue*1.4; if(Y>0.33) c=mix(c,dark,(1.0-smoothstep(0.012,0.012+A,abs(Y-bl-0.03)))*0.6); if(Y>0.69) c=red; float t=abs(fract(p.x*2.0)-0.5); if(Y>0.69) c=mix(c,gold,1.0-smoothstep(0.075,0.075+A*2.0,t*0.55+abs(Y-0.83))); if(abs(Y-0.33)<0.022||abs(Y-0.70)<0.026||Y>0.955) c=cream; c=mix(c,dark,(1.0-smoothstep(0.004,0.006+A,min(min(abs(abs(Y-0.33)-0.022),abs(abs(Y-0.70)-0.026)),abs(Y-0.955))))*0.7); }
  else { float i=floor(p.x), X=p.x-i-0.5, Y=f.y-0.5, A=max(fwidth(Y),w.x)*0.9, ck=mod(i,2.0), d=abs(X)*1.1+abs(Y); c=green*0.75; c=mix(c,ck<0.5?red*1.1:blue*1.3,1.0-smoothstep(0.34-A,0.34+A,d)); c=mix(c,cream,1.0-smoothstep(0.020,0.020+A,abs(d-0.34))); c=mix(c,gold,1.0-smoothstep(0.10-A,0.10+A,length(vec2(X,Y)))); c=mix(c,gold*0.9,1.0-smoothstep(0.13-A,0.13+A,length(vec2(0.5-abs(X),0.5-abs(Y))))); if(abs(Y)>0.42) c=cream*0.9; c=mix(c,dark,(1.0-smoothstep(0.006,0.008+A,abs(abs(Y)-0.42)))*0.7); }
  // six hundred years on it: the brush's strokes, rubbed thin, off in places
  float g1=vnz(uv*2.7+4.0)*0.5+vnz(uv*8.3+11.0)*0.3+vnz(uv*23.0+2.0)*0.2, wr=smoothstep(0.56,0.74,g1), st2=vnz(uv*vec2(31.0,7.0)+3.0)*0.6+vnz(uv*vec2(9.0,41.0)+5.0)*0.4, pl=clamp(dot(ph*ph,LUM)/dot(tMean[10],LUM),0.6,1.35);
  c*=(0.80+0.36*st2)*mix(1.0,pl,0.6); c=mix(c,lime*(0.86+0.2*st2),wr*(K>3.5?0.18:0.42)+0.05); vec2 nn=(nr.xy*2.0-1.0)*0.5; sWN=normalize(T*nn.x+B*nn.y+N); sOn=1.0; sRough=0.9; col=sqrt(max(c,0.0)); }
// (edits231) forged iron. From 0.46 on the face shows a grille of rings, sprigs and collars (as many cells across and up as its number says, like the painted ones) and is cut away between
// them; the look goes on into it, so that its bars are as thick as they are, from the side too. 0.455: a plain bar. Only where a frame's number is known (the towns' stuff, the leaves)
#ifdef BKIRON
float irLeaf(vec2 p,vec2 d,float l,float w,float c){ float t=dot(p,d)/l, k=clamp(t,0.0,1.0), s=p.y*d.x-p.x*d.y-c*k*k*l; return max(abs(s)-w*2.598*sqrt(k)*(1.0-k),(abs(t-0.5)-0.5)*l); }
float irCell(vec2 P,out float o){ vec2 id=floor(P), p=P-id-0.5, a=abs(p); float sw=step(a.x,a.y), r=length(p); vec2 q=mix(a,a.yx,sw); float k=h21(id*1.7+vec2(step(0.0,p.x)*3.0+sw*5.0,step(0.0,p.y)*2.0)+0.5)-0.5;
  o=0.66; float d=abs(r-0.145)-0.019, e=max(abs(length(q-vec2(0.293,0.0))-0.197)-0.0215,0.145-r); d=min(d,e);
  vec2 f=vec2(q.x+q.y,q.x-q.y)*0.70711; e=max(f.y-0.016-0.013*smoothstep(0.035,0.0,abs(f.x-0.335)),max(0.15-f.x,f.x-0.37)); if(e<d){ d=e; o=0.9; }
  e=min(irLeaf(f-vec2(0.352,0.0),vec2(1.0,0.0),0.20+0.04*k,0.036,0.0),irLeaf(f-vec2(0.348,0.004),vec2(0.79,0.613),0.175-0.04*k,0.034,0.22+0.3*k)); if(e<d){ d=e; o=0.55; }
  e=max(q.y-0.030,0.441-q.x); if(e<d){ d=e; o=1.0; }
  vec2 g=vec2(0.452-q.x,q.y); e=min(irLeaf(g,vec2(1.0,0.0),0.168+0.04*k,0.031,0.0),irLeaf(g-vec2(0.0,0.008),vec2(0.77,0.638),0.138-0.03*k,0.030,0.25)); if(e<d){ d=e; o=0.6; }
  e=min(length(p-vec2(0.0,0.077)),length(vec2(a.x,p.y)-vec2(0.0667,-0.0385)))-0.050; if(e<d){ d=e; o=1.0; } return d; }
void bankIron(inout vec3 col){ vec3 N=normalize(vClayN), n=N, A=abs(N); float px=length(fwidth(vClayP)), fine=1.0-smoothstep(0.0015,0.009,px), ed=0.0; vec2 h=A.y>0.6?vClayP.xz:A.x>A.z?vClayP.zy:vClayP.xy;
  if(vSurf>0.4595){ float cc=floor((vSurf-0.46)*100000.0+0.5), cm=floor(cc/100.0+0.001); vec2 P=(vec2(vCut.x*255.0-1.0,vCut.y*127.0+127.0)/254.0)*vec2(cm,cc-cm*100.0); P+=(vec2(vnz(P*2.3+3.7),vnz(P*2.3+19.1))-0.5)*0.030;   // (bent by hand: no line of it is quite true)
    vec3 V=normalize(vClayP-cameraPosition), T=normalize(vec3(N.z,0.0,-N.x)); float w=px*2.13, vz=max(-dot(V,N),0.05); vec2 g=vec2(dot(V,T),V.y)/vz*2.13; float gl=max(length(g),0.01), z=0.012, d=1.0, o=0.6, md=1.0, hit=0.0; vec2 p=P;
    for(int i=0;i<14;i++){ if(w>0.35) break; d=irCell(p,o); md=min(md,d); o*=0.012; if(d<0.0&&z<=o+0.00002&&z>=-o){ hit=1.0; break; } float s=d<0.0?(z>o?z-o:0.002):max(d/gl,0.0008); z-=s; p+=g*s; if(z<-0.012) break; }
    float a=hit>0.5?1.0:clamp(0.9-md/max(w,0.0001),0.0,1.0); a=mix(a,0.46,smoothstep(0.06,0.3,w)); if(a-0.002<fract(52.9829189*fract(dot(gl_FragCoord.xy+uFrame*5.588238,vec2(0.06711056,0.00583715))))) discard;
    float e=0.004, q=0.0; vec2 G=vec2(irCell(p+vec2(e,0.0),q)-d,irCell(p+vec2(0.0,e),q)-d)/e; float k=1.0-clamp(-d/0.013,0.0,1.0); k*=k*(1.0-smoothstep(0.02,0.08,w)); n=normalize(N*(1.0-0.75*k)+(T*G.x+vec3(0.0,1.0,0.0)*G.y)*k*0.9); ed=k; h=p*0.47; }
  float b1=vnz(h*vec2(46.0,39.0)+3.0), b2=vnz(h*vec2(113.0,131.0)+9.0), b3=vnz(h*7.0+21.0), b4=vnz(h*2.1+5.0); n=normalize(n+(vec3(b1,b2,vnz(h.yx*vec2(52.0,44.0)+14.0))-0.5)*vec3(0.40,0.28,0.40)*fine);
  vec3 c=mix(vec3(0.025,0.025,0.028),vec3(0.060,0.057,0.058),mix(0.5,b1*0.6+b2*0.4,fine)); c=mix(c,vec3(0.085,0.040,0.019),smoothstep(0.54,0.76,b3*0.65+b2*0.35)*0.5); float sh=max(ed,0.25*smoothstep(0.55,0.8,b1))*(0.35+0.65*smoothstep(0.35,0.65,b4)); c=mix(c,vec3(0.18,0.172,0.16),sh*0.5);
  sWN=n; sOn=1.0; sRough=mix(0.50,0.34,sh); sSpec=mix(0.10,0.34,sh); col=sqrt(c); }
#endif
void claySurface(inout vec3 col){
""")
r("if(vSurf<0.5||vSurf>5.5) return;","\n#ifdef BKIRON\nif(vSurf>0.45&&vSurf<0.5){ bankIron(col); return; }\n#endif\nif(vSurf<0.5||vSurf>5.5) return;")
r(r"sh.fragmentShader='varying float vHid;\nuniform float uFrame;",r"sh.fragmentShader='#define BKIRON\nvarying float vHid;\nuniform float uFrame;")
r("doorMat.onBeforeCompile=sh=>{ clayShader(sh); seeShader(sh); roomShader(sh); metalShader(sh);",r"doorMat.onBeforeCompile=sh=>{ clayShader(sh); seeShader(sh); roomShader(sh); metalShader(sh); sh.uniforms.uFrame=TEXU.uFrame; sh.fragmentShader='#define BKIRON\nuniform float uFrame;\n'+sh.fragmentShader;")   # the gates' leaves are drawn with the doors' stuff
r("if(vGlass>5.5) discard;","if(vGlass>5.5||vGlass>0.4595&&vGlass<0.5) discard;")
r("{ towerStone(col,uv,T,B,N,gr,px); return; } bool lime=false, tile=false;","{ towerStone(col,uv,T,B,N,gr,px); return; } if(vSurf>3.25&&vSurf<3.49){ bankPaint(col,uv,T,B,N,gr,px); return; } bool lime=false, tile=false;")
# the bank itself: its plan, its stone, how all of it stands together; what its people do in it stays (parts/bank.js)
_b=rd('bank2.js'); _i=_b.index('//@@'); _j=_b.index('\n',_i)+1
cut("// After the houses that the merchants' banks of Florence and Bruges had.","// a house that people live in: the banker's family lives in the bank\n",_b[:_i])
cut("// its lamp: the town's glass and light in it (lampPut), its iron plainer and heavier\n","// ---- which home of a town it is ----\n",_b[_j:])
# one stands on its stair and on its upper floor (HOUSE_G is a home's own); a bank one built is asked too
r("if(h.kind!=='house'){ if(FLOOR_STAND()&&ey>=h.y-0.75&&Math.abs(lx)<h.w/2&&Math.abs(lz)<h.d/2+0.05) e.standTop=Math.max(e.standTop,h.y+FLOOR_STAND()); continue; }","if(h.kind!=='house'){ if(FLOOR_STAND()&&ey>=h.y-0.75&&Math.abs(lx)<h.w/2&&Math.abs(lz)<h.d/2+0.05) e.standTop=Math.max(e.standTop,h.y+FLOOR_STAND()); if(h.kind==='bank') bankStand(h,e,ey,lx,lz); continue; }")
r("s.mini.houses[0].fl>1) homeFloors(s.mini.houses,e,ey);","(s.mini.houses[0].fl>1||s.mini.houses[0].kind==='bank')) homeFloors(s.mini.houses,e,ey);")
# its windows' glass hangs a hand's breadth and a half deep in the wall, not in the middle of a home's
r("a=(q,W2,D2,s)=>{ add(q[0],0,D2-HT/2,s); add(q[1],1,-D2+HT/2,s); add(q[2],2,-W2+HT/2,s); add(q[3],3,W2-HT/2,s); }","a=(q,W2,D2,s)=>{ const T=h.kind==='bank'?BKD:HT/2; add(q[0],0,D2-T,s); add(q[1],1,-D2+T,s); add(q[2],2,-W2+T,s); add(q[3],3,W2-T,s); }")
r("a=(q,W2,D2,s)=>{ add(q[0],true,D2-HT/2,1,s); add(q[1],true,-D2+HT/2,-1,s); add(q[2],false,-W2+HT/2,-1,s); add(q[3],false,W2-HT/2,1,s); };","a=(q,W2,D2,s)=>{ const T=h.kind==='bank'?BKD:HT/2; add(q[0],true,D2-T,1,s); add(q[1],true,-D2+T,-1,s); add(q[2],false,-W2+T,-1,s); add(q[3],false,W2-T,1,s); };")
r("m=at-Math.sign(at)*HT/2; if(Math.abs((ax?lz:lx)-m)>HT/2+0.2) continue;","m=at-Math.sign(at)*(h.kind==='bank'?BKD:HT/2); if(Math.abs((ax?lz:lx)-m)>(h.kind==='bank'?BKT:HT/2+0.2)) continue;")
# its door: two leaves at the inner face of a wall as thick as that, in stone; a wicket in the one, the great lock on the other
r("if(k==='bank') L.push({k:'front',L:0,x:D.dx,z:d/2-BKI-t/2,r:0,y:0,w:D.dw,c:D.dw/2-0.008,hh:D.dh,t,","if(k==='bank') L.push({k:'front',L:0,x:D.dx,z:d/2-BKI-BKTF/2,r:0,y:0,w:D.dw,c:D.dw/2-0.008,hh:D.dh,t:BKTF,stone:1,")
r("if(W.k==='front'||W.beam) at(2.3,-w-0.01,w+0.01,W.hh-0.016,W.hh+0.015,b,-s*(W.t/2-0.009),bc);","if((W.k==='front'||W.beam)&&!W.stone) at(2.3,-w-0.01,w+0.01,W.hh-0.016,W.hh+0.015,b,-s*(W.t/2-0.009),bc);")
r("    if(!W.beam) at(2.3,-w-0.01,w+0.01,W.f-0.05,W.f+0.018,s*(W.t/2-0.006),-s*(W.t/2-0.012),sill);","    if(!W.beam&&!W.stone) at(2.3,-w-0.01,w+0.01,W.f-0.05,W.f+0.018,s*(W.t/2-0.006),-s*(W.t/2-0.012),sill);")
r("else if(k==='b0'||k==='b1') g=doorMake(k,0.889,2.134,5,{strip:k==='b1',studs:0.15});","else if(k==='b0'||k==='b1') g=doorMake(k,0.889,2.134,5,{strip:k==='b1',studs:0.15,extra:k==='b0'?bankDoorWicket:bankDoorLock});")
r("    if(o.studs){ const m=Math.round((L-0.12)/o.studs)","    if(o.extra) o.extra(S,flat,nail,th);\n    if(o.studs){ const m=Math.round((L-0.12)/o.studs)")
# the sign hangs between the hoods of two windows
r("return {x:P.dx+s*(Math.abs(P.xs[s>0?1:0]-P.dx)-0.15)/2,z:P.v||v,ry:0,y:5.14};","return {x:P.sgx?s*P.sgx:P.dx+s*(Math.abs(P.xs[s>0?1:0]-P.dx)-0.15)/2,z:P.v||v,ry:0,y:5.14};")
# what stands out over its walls, and where rain runs from it
r("z0:-homeV(h)-0.1,z1:homeV(h)+0.1,lo:()=>-3,hi:()=>BKG+1},{x0:-homeU(h),x1:homeU(h),z0:-homeV(h),z1:homeV(h),k:['l','r','b','f'],lo:()=>6.5,hi:()=>7.3}]);","z0:-homeV(h)-0.1,z1:homeV(h)+0.1,lo:()=>-3,hi:()=>BKM+1},{x0:-homeU(h),x1:homeU(h),z0:-homeV(h),z1:homeV(h),k:['l','r','b','f'],lo:()=>7.2,hi:()=>BKM+0.1}]);")
r("RAIN_TOP={bank:7.4,","RAIN_TOP={bank:8.1,")
# two storeys: one is in it on either, and seen from behind the floor over the hall goes, or only the roof
r("&&py-h.y<(h.fl===4?11.2:h.fl===3?8.4:5.2)&&insideBox(px,pz,h.x,h.z,h.ry,h.w/2-0.1,h.d/2-0.1)){ if(h.fl===4&&py-h.y>8)","&&py-h.y<(h.kind==='bank'?7:h.fl===4?11.2:h.fl===3?8.4:5.2)&&insideBox(px,pz,h.x,h.z,h.ry,h.w/2-0.1,h.d/2-0.1)){ if(h.kind==='bank'&&py-h.y>BKF-0.7) roof=h.hid+0.25; else if(h.fl===4&&py-h.y>8)")
r("if(py-h.y>-1&&py-h.y<5.2&&insideBox(px,pz,h.x,h.z,h.ry,h.w/2-0.1,h.d/2-0.1)){ if(h.fl===2&&py-h.y>HOUSE_G-0.6)","if(py-h.y>-1&&py-h.y<(h.kind==='bank'?7:5.2)&&insideBox(px,pz,h.x,h.z,h.ry,h.w/2-0.1,h.d/2-0.1)){ if(h.kind==='bank'?py-h.y>BKF-0.7:h.fl===2&&py-h.y>HOUSE_G-0.6)")
r("const lvl=h.fl>=2&&ry>HOUSE_G-0.6?","const lvl=h.kind==='bank'?(ry>BKF-0.7?BKF:0):h.fl>=2&&ry>HOUSE_G-0.6?")
# its candles light the floor one is on, a fire burns in the hearth of that floor
r("function lampRoom(now){ const U=LMP.U, h=player&&player.inHouse&&glassy(player.inHouse)?player.inHouse:null, l=h?Math.max(0,Math.round((player.y-h.y)/2.8)):0;","function lampRoom(now){ const U=LMP.U, h=player&&player.inHouse&&glassy(player.inHouse)?player.inHouse:null, bk=!!h&&h.kind==='bank', l=h?bk?(player.y>h.y+2.4?1:0):Math.max(0,Math.round((player.y-h.y)/2.8)):0;")
r("  if(!l&&h._lfw) for(const q of h._lfw){ const c=","  if((!l||bk)&&h._lfw) for(const q of h._lfw){ if((q[3]||0)!==l) continue; const c=")
r("  U.n.value.set(L.length?(h.kind==='guild'||h.kind==='bank'||l===(h.fl||1)-1&&roofIn(h)?12:2.95):0,h.y+[0,3,5.8,8.6][Math.min(l,3)]);","  U.n.value.set(L.length?(bk?(l?6:BKF-0.14):h.kind==='guild'||l===(h.fl||1)-1&&roofIn(h)?12:2.95):0,h.y+(bk&&l?BKF-0.1:[0,3,5.8,8.6][Math.min(l,3)]));")
r("h=on&&player.inHouse&&glassy(player.inHouse)?player.inHouse:null, l=h?Math.round((player.y-h.y)/2.8):0,","h=on&&player.inHouse&&glassy(player.inHouse)?player.inHouse:null, l=h?h.kind==='bank'?(player.y>h.y+2.4?1:0):Math.round((player.y-h.y)/2.8):0,")
r("if(h&&l<=1&&!h.cold) fires.push(h);","if(h&&l<=1&&(!h.cold||h.kind==='bank')) fires.push(h);")
r("    const p=rotL(h.x,h.z,h.ry,hearthX(h),-h.d/2+0.6), y=h.y+FLOOR_TOP()+0.031, k=0.95+","    const bk=h.kind==='bank'?bankHearth(h,FURN.l):null, p=rotL(h.x,h.z,h.ry,bk?bk[0]:hearthX(h),bk?bk[2]:-h.d/2+0.6), y=h.y+(bk?bk[1]:FLOOR_TOP()+0.031), k=0.95+")
r("fires.push({x:q[0],y:hh.y,z:q[1],hearth:true}); }\n","fires.push({x:q[0],y:hh.y,z:q[1],hearth:true}); }\n  if(running&&player&&player.inHouse&&player.inHouse.kind==='bank'){ const hh=player.inHouse, up=player.y>hh.y+2.4, b=bankHearth(hh,up), q=rotL(hh.x,hh.z,hh.ry,b[0],b[2]+0.55); fires.push({x:q[0],y:hh.y+(up?BKF:0),z:q[1],hearth:true}); }\n")
# whoever is over the strongroom is not behind its gate, nor is he who got in by an open one; the grille before it cages one just the same
r("if(Math.abs(x)>P.SW||z>P.zf||z<-P.v) return; const a=bankAt(h,P.dx,P.v+1.3)","const in0=bankGa(h,1)<=0.5&&Math.abs(x)<=P.SW&&z<=P.zf, in1=bankGa(h,0)<=0.5&&bankBehind(P,x,z); if(!(in0||in1)||z<-P.v||e.y>h.y+BKF-0.7) return; const a=bankAt(h,P.dx,P.v+1.3)")
# the bench before it stands only where nothing else does
r(", lim=h.w/2-BKI-1.75; if(!free(0)) h.bdx=clamp(h.doorX||0,-lim,lim); h.doorX=h.bdx;\n","; h.doorX=h.bdx=bankDoorX(h,free); delete h.bb; h.bb=bankBench(h).map(b=>{ if(!b) return false; for(let x=b[0]+0.2;x<b[1];x+=0.3){ const p=bankAt(h,x,bankPlan(h).v+0.22); if(colsHit(p[0],p[1],0.24)) return false; } return true; });\n")
# (on its building site too its thick walls hold one from the moment they stand)
r("w.lo===undefined&&w.hi===undefined&&Math.min(w.hx,w.hz)<0.2):own","w.lo===undefined&&w.hi===undefined&&Math.min(w.hx,w.hz)<(h.kind==='bank'?0.32:0.2)):own")
# seen from the street by night: its rooms are wide, painted dark, with timber overhead: lit by wheels of candles, not by one lamp
r("return mod(floor(C.y/i+0.001),2.0); }","return mod(floor(C.y/i+0.001),2.0)*(C.y>15.5?2.6:1.0); }")
r("if(winLit(h,L)) lit+=1<<L; a[i]=h.x;","if(winLit(h,L)) lit+=1<<L; if(h.kind==='bank') lit+=16; a[i]=h.x;")

# ---- the iron between the hall and the banker: it holds one, sight goes through it; its leaves, locks and lids; the banker's own way through its gate ----
r("fx:w[6]?1:undefined,walk:standsOn(w),vgate:w[8]?1:undefined}); } c.bank=h;","fx:w[6]?1:undefined,walk:standsOn(w),vgate:w[8]===1?1:undefined,bars:bankBarOf(h,w[8])}); } c.bank=h;")
r("hi:b[5]===undefined?undefined:h.y+b[5],walk:standsOn(b)}); }","hi:b[5]===undefined?undefined:h.y+b[5],walk:standsOn(b),bars:h.kind==='bank'?bankBarOf(h,b[8]):undefined}); }")
r("  if(w.gate){ const g=w.city.gates[w.gi]; if(!g||g.broken||!gateHostile(w.city,e)) return;","  if(w.bars&&bankThrough(w.bars)) return;\n  if(w.gate){ const g=w.city.gates[w.gi]; if(!g||g.broken||!gateHostile(w.city,e)) return;")
r("function colHit(w,x,z,r){\n  if(w.gate||w.under) return false;","function colHit(w,x,z,r){\n  if(w.gate||w.under||w.bars&&(r<0.03||bankThrough(w.bars))) return false;")
r("doorsDraw(dt); bedsTick(dt);","doorsDraw(dt); bankBars(dt); bedsTick(dt);")
r("l=Math.hypot(a,b), k=Math.min(l,1.8*dt); m.cpath=null; m.nav=null; m.stuck=0; m.working=false; if(l>0.03){","l=Math.hypot(a,b), k=bankWait(h,P,x,z,t)?0:Math.min(l,1.8*dt); m.cpath=null; m.nav=null; m.stuck=0; m.working=false; if(l>0.03&&k>0){")
r("const P=bankPlan(h), [x,z]=bankLoc(h,m.x,m.z); return Math.abs(x)<P.u&&Math.abs(z)<P.v?h.y+bankRise(P,x,z):-1e9; }","const P=bankPlan(h), [x,z]=bankLoc(h,m.x,m.z), i=Math.abs(x)<P.u&&Math.abs(z)<P.v; if(i) bankWait(h,P,x,z); return i?h.y+bankRise(P,x,z):-1e9; }")
