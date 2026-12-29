// ================= the well one can look down, barrels, logs, haystacks, thatch from below (edits177) =================
// (the owner, 29 December: "There's no way to actually look down the well. It doesn't look realistic", "It just looks like a random circle", "I don't
// like the way the haystack looks", "I think they need to be much more detailed, much more realistic") Built as yards are (yard.js): each shape made
// once, its fine parts in the tiles drawn near by (`near`), under them the plain body that keeps its outline from afar.

// ---- shapes ----
// a flat piece with four corners (a b along its grain, c d the other edge) that looks away from o
const yQ=(S,a,b,c,d,g,o)=>{ const n=S.nq(a,b,c)||S.nq(b,d,c); if(!n) return; let k=0; for(let i=0;i<3;i++) k+=n[i]*((a[i]+b[i]+c[i]+d[i])/4-o[i]); if(k<0) S.quad(b,a,d,c,g); else S.quad(a,b,c,d,g); };
// a flat face through the points L that looks away from o
const yF=(W,L,o)=>{ const n=[0,0,0], m=[0,0,0]; L.forEach((p,i)=>{ const q=L[(i+1)%L.length]; for(let k=0;k<3;k++){ const a=(k+1)%3, b=(k+2)%3; n[k]+=(p[a]-q[a])*(p[b]+q[b]); m[k]+=p[k]/L.length-o[k]/L.length; } }); const l=Math.hypot(n[0],n[1],n[2]); if(l<1e-9) return; const s=n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0?-1:1; W.face(s<0?L.slice().reverse():L,n.map(v=>v/l*s)); };
// squared timber from p to q with its edges taken off: w wide, h high, c off each edge; no: which of its ends ('a', 'z') are hidden
function yBeam(S,p,q,w,h,c,sd,no){ no=no||''; const L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]), d=[0,1,2].map(i=>(q[i]-p[i])/L), hl=Math.hypot(d[0],d[2]), s=hl<1e-3?[1,0,0]:[-d[2]/hl,0,d[0]/hl], u=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]], o=[0,1,2].map(i=>(p[i]+q[i])/2);
  const O=[[w/2-c,h/2],[w/2,h/2-c],[w/2,-h/2+c],[w/2-c,-h/2],[-w/2+c,-h/2],[-w/2,-h/2+c],[-w/2,h/2-c],[-w/2+c,h/2]], at=(e,k)=>[0,1,2].map(i=>(e?q:p)[i]+s[i]*k[0]+u[i]*k[1]);
  for(let i=0;i<8;i++){ const a=O[i], b=O[(i+1)%8]; yQ(S,at(0,a),at(1,a),at(0,b),at(1,b),grain(1,L,Math.max(0.02,Math.hypot(b[0]-a[0],b[1]-a[1])),(sd+i*3)&63),o); }
  for(const e of [0,1]) if(!no.includes(e?'z':'a')){ const g=grain(3,h,w,sd&63)[0], K=O.map(k=>S.add(at(e,k),d.map(v=>e?v:-v),[g,1+Math.round((k[0]/w+0.5)*149),1+Math.round((k[1]/h+0.5)*149)])); for(let i=1;i<7;i++) e?S.I.push(K[0],K[i+1],K[i]):S.I.push(K[0],K[i],K[i+1]); } }
// several shapes made one ([shape, where it stands])
const yMany=(key,L,near)=>{ const P=[], N=[], v=new THREE.Vector3(), nm=new THREE.Matrix3(); for(const [g0,m] of L){ const g=g0.index?g0.toNonIndexed():g0, p=g.attributes.position, n=g.attributes.normal; if(m) nm.getNormalMatrix(m); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); if(m) v.applyMatrix4(m); P.push(v.x,v.y,v.z); v.fromBufferAttribute(n,i); if(m) v.applyMatrix3(nm).normalize(); N.push(v.x,v.y,v.z); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); return yWeld(g,key,near); };
const yNear=g=>{ g.userData.near=true; return g; };

// ---- the well ----
// The ground is not open there: in its ring stands a cup, a wall and a floor half a metre up, whose shader follows the look on down a round shaft of
// stone courses to dark water 5.3 m under the ground (as the windows show rooms). R: how wide, top: the coping, cup: that floor, deep: the water
const WELLV={R:0.79,top:0.865,cup:0.5,deep:5.3,far:95,cap:4,im:null,n:0,t:0,k:0,dx:0,dz:0,look:null,at:null};
const WELL_MAT=new THREE.ShaderMaterial({uniforms:{tA:TEXU.tA,tN:TEXU.tN,tZ:TEXU.tZ,tMean:TEXU.tMean,uSkyT:skyU.top,uSkyL:skyU.sunLin,uSunD:TEXU.uSunD,uRim:{value:new THREE.Color()},uSun:{value:new THREE.Color()},uAmb:{value:new THREE.Color()},uT:{value:0},uStill:{value:1},uHead:{value:new THREE.Vector4()}},
  vertexShader:`varying vec3 vW; varying vec3 vC;
void main(){ vec4 w=instanceMatrix*vec4(position,1.0); vW=w.xyz; vC=instanceMatrix[3].xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader:`precision highp float; precision highp sampler2DArray;
uniform sampler2DArray tA,tN; uniform highp sampler2D tZ; uniform vec3 tMean[17]; uniform vec3 uSkyT,uSkyL,uSunD,uRim,uSun,uAmb; uniform float uT,uStill; uniform vec4 uHead;
varying vec3 vW; varying vec3 vC;
const float R=${WELLV.R}, TOP=${WELLV.top}, DEEP=${WELLV.deep};
float vnz(vec2 p){ vec2 i=floor(p), f=p-i; f=f*f*(3.0-2.0*f); return textureLod(tZ,fract(i*0.00390625)+(f+0.5)*0.00390625,0.0).r; }
float h11(float n){ return fract(sin(n*127.1)*43758.5453); }
// how much of the day comes down to a place d under the mouth: what it sees of the sky, and what the stones over it hand on
float down(float d){ return 1.0/(1.0+0.15*d+0.055*d*d); }
// is the sun on it: through the mouth, and in under the eaves
float sunIn(vec3 q){ if(uSunD.y<0.03) return 0.0; vec2 m=q.xz+uSunD.xz*((TOP-q.y)/uSunD.y); vec2 a=abs(uSunD.xz)+1e-4, s=(vec2(1.27,0.90)-q.xz*sign(uSunD.xz))/a; float y=q.y+uSunD.y*min(s.x,s.y); return (1.0-smoothstep(0.70,0.775,length(m)))*(1.0-smoothstep(2.08,2.3,y)); }
void main(){
 vec3 V=normalize(vW-cameraPosition), p=vW-vC; float a=max(dot(V.xz,V.xz),1e-6), b=dot(p.xz,V.xz), c=dot(p.xz,p.xz)-R*R;
 float t=(sqrt(max(b*b-a*c,0.0))-b)/a, tw=V.y<-0.001?(p.y+DEEP)/-V.y:1e5; bool wet=tw<t; vec3 q=p+V*t, w=p+V*min(tw,60.0), col;
 // the stones: their picture runs four times round and up from the water, its steepness taken from the place itself (its two ends meet)
 vec2 o=normalize(q.xz), T=vec2(-o.y,o.x); float d=TOP-q.y, th=atan(o.y,o.x)*0.63662; vec3 dx=dFdx(q), dy=dFdy(q);
 vec2 uv=vec2(th,q.y*0.80), gx=vec2(dot(dx.xz,T)*0.8058,dx.y*0.80), gy=vec2(dot(dy.xz,T)*0.8058,dy.y*0.80); float gl=max(length(gx),length(gy)); if(gl>0.25){ gx*=0.25/gl; gy*=0.25/gl; }
 vec3 A=textureGrad(tA,vec3(uv,8.0),gx,gy).rgb, n=textureGrad(tN,vec3(uv,8.0),gx,gy).rgb; vec2 nn=(n.xy*2.0-1.0)*2.3;
 vec3 N=normalize(vec3(T.x,0.0,T.y)*nn.x-vec3(0.0,nn.y,0.0)-vec3(o.x,0.0,o.y)*0.8);
 if(!wet){
  vec2 k=o*1.7+vec2(q.y*0.9,-q.y*0.6); float big=vnz(k), mid=vnz(o*5.3+vec2(q.y*3.1,q.y*2.3)), fine=vnz(vec2(th*23.0,q.y*31.0)), run=vnz(vec2(th*17.0,q.y*0.7));
  vec3 s=A*A*vec3(1.34,1.30,1.24); s=mix(s,tMean[8]*(0.72+0.5*mid),0.25);
  float damp=smoothstep(0.5,-1.9,q.y+(big-0.5)*1.8+(run-0.5)*1.1); s*=mix(1.0,0.40+0.16*run,damp);
  // moss on what looks up and in the joints, where there is light enough for it
  float ms=smoothstep(0.54,0.80,big*0.52+mid*0.34+0.22*N.y+0.16*(1.0-n.b)+0.05)*smoothstep(0.72,0.05,q.y)*smoothstep(-5.6,-1.6,q.y); s=mix(s,vec3(0.050,0.070,0.022)*(0.45+1.1*fine),ms*0.85);
  vec3 L=normalize(vec3(-q.x,d+0.42,-q.z)); float ao=mix(0.30,1.0,smoothstep(0.35,0.95,n.b)), e=down(d);
  vec3 lit=uAmb*e*(0.80+1.75*max(dot(N,L),0.0)); lit+=uSun*max(dot(N,uSunD),0.0)*sunIn(q)+uSun*max(uSunD.y,0.0)*0.05*e;
  col=s*lit*ao;
  // wet stone shines where it looks up at the mouth
  vec3 H=normalize(L-V); col+=uSkyT*uSkyT*damp*e*pow(max(dot(N,H),0.0),12.0)*0.30;
  col*=1.0-0.55*smoothstep(-DEEP+0.10,-DEEP,q.y);
 } else {
  // the water: long slow ripples, and now and then the ring of a drop
  vec2 g=0.008*vec2(sin(w.x*8.1+uT*1.1)+sin((w.x+w.z)*5.3-uT*0.8),cos(w.z*7.3-uT*0.9)+sin((w.z-w.x)*6.1+uT*0.6));
  for(int i=0;i<2;i++){ float u=uT/5.3+float(i)*0.5, id=floor(u), ag=(u-id)*5.3; vec2 at=0.55*vec2(h11(id+float(i)*7.0)-0.5,h11(id+3.7+float(i)*5.0)-0.5), r=w.xz-at; float l=length(r)+1e-4, f=(l-ag*0.33)*17.0; g+=r/l*sin(f*2.2)*exp(-f*f)*exp(-ag*0.8)*0.075; }
  vec3 M=normalize(vec3(g.x,1.0,g.y)), r=reflect(V,M); r.y=max(r.y,0.02); float ra=max(dot(r.xz,r.xz),1e-6), rb=dot(w.xz,r.xz), t2=(sqrt(max(rb*rb-ra*(dot(w.xz,w.xz)-R*R),0.0))-rb)/ra; vec3 h=w+r*t2;
  float F=0.05+0.95*pow(1.0-max(dot(M,-V),0.0),5.0);
  vec3 wall=tMean[8]*0.42*uAmb*down(TOP-h.y)*(0.62+0.7*vnz(vec2(atan(h.z,h.x)*4.4,h.y*3.7)));
  // the mouth in it: the sky on both sides of the roof, the windlass, the bucket, and whoever looks down
  vec2 m0=w.xz+r.xz*((TOP-w.y)/r.y), m1=w.xz+r.xz*((1.5-w.y)/r.y), m2=w.xz+r.xz*((2.5-w.y)/r.y), mh=w.xz+r.xz*((uHead.y-w.y)/r.y)-uHead.xz;
  float open=1.0-smoothstep(0.725,0.765,length(m0)), roof=1.0-smoothstep(0.30,0.37,abs(m2.y)), beam=1.0-smoothstep(0.075,0.095,abs(m1.y)), pail=1.0-smoothstep(0.15,0.175,length(m0-vec2(0.0,0.095)));
  float me=uHead.w*max(1.0-smoothstep(0.115,0.135,length(mh)),1.0-smoothstep(0.20,0.24,length((mh-uHead.xz*0.42)*vec2(0.8,1.0)))), hid=max(max(roof*0.94,beam),max(pail,me));
  vec3 sky=uSkyT*uSkyT*1.12+uSkyL*0.06*max(uSunD.y,0.0); sky=mix(sky,uRim*uRim,0.35);
  col=mix(wall,sky*(1.0-0.97*hid),open*step(TOP,h.y+0.02))*F*4.4+vec3(0.0030,0.0062,0.0055)*uAmb*(0.6+0.6*sunIn(w));
  col+=wall*0.10*(1.0-smoothstep(0.0,0.05,R-length(w.xz)));
 }
 gl_FragColor=vec4(sqrt(max(col,0.0)),uStill); }`});
const WELL_C={mortar:'#7b756a',stone:['#8d8679','#746d62'],cope:['#958d80','#837b6f'],wood:'#77614a',roof:'#5f4f40',shing:['#7d6a56','#6a5947','#74705a'],gable:'#7c6750',rope:'#94805e',iron:'#5b554d'};
// one stone of a round wall between two angles and two heights: its face stands ro out and is taken in to rb round its edges
const yArc=(W,a0,a1,y0,y1,ro,rb,sd)=>{ const g=0.006, b=0.027, q=i=>hash2(sd,i,887)-0.5, at=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r], m=(a0+a1)/2, e=g/ro, f=(g+b)/ro, o=at(m,rb-0.25,(y0+y1)/2);
  const A=[a0+f+q(1)*0.02,m+q(2)*0.05,a1-f+q(3)*0.02], C=[q(4),q(5)+0.45,q(6)].map(v=>ro+v*0.026), T=[0,1,2].map(i=>at(A[i],C[i],y1-b-g+q(7+i)*0.018)), D=[0,1,2].map(i=>at(A[i],C[i]-0.004,y0+b+g+q(10+i)*0.018)), T2=[a0+e,m,a1-e].map(a=>at(a,rb,y1-g)), D2=[a0+e,m,a1-e].map(a=>at(a,rb,y0+g)), F=L=>yF(W,L,o);
  for(let i=0;i<2;i++){ F([D[i],D[i+1],T[i+1],T[i]]); F([T[i],T[i+1],T2[i+1],T2[i]]); F([D2[i],D2[i+1],D[i+1],D[i]]); } F([D2[0],D[0],T[0],T2[0]]); F([D[2],D2[2],T2[2],T[2]]); };
// its roof: the ridge RY high, the eaves RZ out and rh lower; a place u down the slope of side s, h over its boards
const WROOF={y:3.02,rh:0.82,z:0.90,x:1.26}; WROOF.l=Math.hypot(WROOF.rh,WROOF.z);
const wellSlope=(x,u,h,s)=>[x,WROOF.y-u*WROOF.rh/WROOF.l+h*WROOF.z/WROOF.l,s*(u*WROOF.z/WROOF.l+h*WROOF.rh/WROOF.l)];
const WELLG={
  // what stands from afar: a ring of rubble with its coping, the frame, the roof's boards and the gables
  ring:()=>yWall('wellring',W=>{ W.turn([[1.04,-0.4],[1.04,0.765]],0,6.283185,22); W.turn([[0.835,0.80],[0.835,0.36]],0,6.283185,22); }),
  lip:()=>yWall('welllip',W=>W.turn([[1.10,0.755],[1.10,0.835],[0.815,0.835],[0.815,0.76]],0,6.283185,22)),
  dark:()=>yWall('welldark',W=>W.turn([[0.84,0.43],[0,0.43]],0,6.283185,14)),
  frame:()=>yWood('wellframe',S=>{ for(const s of [-1,1]){ const x=s*0.95; yBeam(S,[x,0.85,0],[x,2.185,0],0.115,0.115,0.014,11+s*3,'az'); yBeam(S,[x,2.235,-0.84],[x,2.235,0.84],0.10,0.11,0.012,23+s); yBeam(S,[x,2.28,0],[x,2.92,0],0.09,0.09,0.01,31+s,'az');
      for(const e of [-1,1]){ yBeam(S,[x,1.74,e*0.03],[x,2.20,e*0.49],0.06,0.075,0.008,37+s*2+e,'az'); yBeam(S,[s*1.245,WROOF.y-0.065,e*0.012],wellSlope(s*1.245,WROOF.l+0.02,-0.065,e),0.028,0.115,0.004,41+s*2+e); yBeam(S,wellSlope(x,0.06,-0.06,e),wellSlope(x,WROOF.l-0.03,-0.06,e),0.07,0.065,0.006,47+s*2+e,'a'); } }
    yBeam(S,[-1.225,2.925,0],[1.225,2.925,0],0.08,0.10,0.01,53); for(const e of [-1,1]) yBeam(S,[-1.225,2.29,e*0.74],[1.225,2.29,e*0.74],0.07,0.055,0.006,57+e);
    yRod(S,[[-1.06,1.5,0],[-0.6,1.5,0]],0.042,8,5); yRod(S,[[-0.6,1.5,0],[0.6,1.5,0]],0.074,12,6); yRod(S,[[0.6,1.5,0],[1.085,1.5,0]],0.042,8,7); }),
  boards:()=>yWood('wellboards',S=>{ const l=WROOF.l, X=WROOF.x-0.03, o=[0,WROOF.y-WROOF.rh,0]; for(const s of [-1,1]){ const g=grain(0,2*X,6,s*3+9); yQ(S,wellSlope(-X,0,0,s),wellSlope(X,0,0,s),wellSlope(-X,l,0,s),wellSlope(X,l,0,s),g,o); const m=wellSlope(0,l/2,0.5,s); yQ(S,wellSlope(-X,0.01,-0.026,s),wellSlope(X,0.01,-0.026,s),wellSlope(-X,l,-0.026,s),wellSlope(X,l,-0.026,s),g,m); yQ(S,wellSlope(-X,l,0,s),wellSlope(X,l,0,s),wellSlope(-X,l,-0.026,s),wellSlope(X,l,-0.026,s),grain(1,2*X,0.026,s+5),o); } }),
  gable:()=>yWood('wellgable',S=>{ const top=z=>WROOF.y-Math.abs(z)*WROOF.rh/WROOF.z-0.034; for(const s of [-1,1]) for(let i=0;i<12;i++){ const z0=(i-6)*0.137+0.002, z1=z0+0.133, x=s*(1.006+(i%2)*0.006), y=2.172+hash2(i,s,3)*0.012, a=top(z0), b=top(z1); if(Math.min(a,b)<y+0.004) continue; for(const f of [0,1]){ const X=x+(f?0:s*0.02), o=[x+(f?s:-s),2.5,0]; yQ(S,[X,a,z0],[X,y,z0],[X,b,z1],[X,y,z1],grain(1,a-y,0.133,(i*5+s*7+20)&63),o); } yQ(S,[x,y,z0],[x,y,z1],[x+s*0.02,y,z0],[x+s*0.02,y,z1],grain(1,0.13,0.02,i),[x,3,0]); } }),
  // near by: the ring's stones and its coping, worn by ropes; the shingles; the rope and the crank
  stones:k=>yg('wellstones'+k,()=>{ const W=wallShape(); [[-0.16,0.16,13],[0.16,0.462,14],[0.462,0.758,13]].forEach(([y0,y1,n],c)=>{ const V=i=>(i%n+(i>=n?n:0)+(hash2(i%n,c,881)-0.5)*0.36+c*0.5)/n*6.283185; for(let i=0;i<n;i++) if((hash2(i,c,883)<0.55?0:1)===k) yArc(W,V(i),V(i+1),y0,y1,1.078,1.045,c*40+i); }); return yNear(W.geo('ywellstones'+k)); }),
  cope:k=>yg('wellcope'+k,()=>{ const L=[], n=11, G=[1.40,1.78,4.86,4.62]; for(let i=0;i<n;i++){ if(i%2!==k) continue; const V=j=>(j+(hash2(j%n,2,891)-0.5)*0.3)/n*6.283185, a0=V(i)+0.004, a1=V(i+1)+(i===n-1?0:0)-0.004, gs=G.filter(g=>g>a0+0.05&&g<a1-0.05), A=[a0,a0+0.018,a0*0.68+a1*0.32,a0*0.32+a1*0.68,a1-0.018,a1]; for(const g of gs) A.push(g-0.05,g-0.024,g,g+0.024,g+0.05); A.sort((p,q)=>p-q);
      const up=(hash2(i,3,893)-0.5)*0.014, out=(hash2(i,4,895)-0.5)*0.024; L.push([armLoft(A.map((a,j)=>{ let w=0; for(const g of gs) w=Math.max(w,Math.exp(-(((a-g)/0.027)**2))); const e=j===0||j===A.length-1?0.9:1; return [[1.098+out,0.757],[1.124+out,0.80],[1.104+out,0.866+up],[0.95,0.876+up],[0.808,0.868+up-0.020*w],[0.768+0.014*w,0.842+up*0.5-0.030*w],[0.757+0.006*w,0.79],[0.764,0.757]].map(([r,y])=>{ const R=0.94+(r-0.94)*(e<1?0.975:1), Y=0.815+(y-0.815)*e; return [Math.cos(a)*R,Y,Math.sin(a)*R]; }); }),{cap:3})]); } return yMany('wellcope'+k,L,true); }),
  shing:k=>yWood('wellshing'+k,S=>{ const l=WROOF.l, X0=WROOF.x+0.016; let id=0; for(const s of [-1,1]) for(let c=0;c<6;c++){ const X=X0-0.005*(c%3); let x=-X-0.05*hash2(c,s,5); for(let i=0;x<X-0.03;i++){ const w=0.115+hash2(i,c*3+s,7)*0.095, x0=Math.max(-X,x), x1=Math.min(X,x+w-0.005); x+=w; id++; if(x1-x0<0.03) continue; const q=hash2(i,c*5+s,9); if((q<0.46?0:q<0.86?1:2)!==k) continue;
        const u=l+0.035-c*0.196+(hash2(i,c+s,13)-0.5)*0.022, v=Math.max(0.012,u-0.30), h=0.021+hash2(i,c+s*2,15)*0.010, sd=(id*7)&63, o=wellSlope((x0+x1)/2,(u+v)/2,-0.4,s), P=(x,d,e)=>wellSlope(x,d,e,s), tw=(hash2(i,c,17)-0.5)*0.012;
        yQ(S,P(x0,v,0.004),P(x0,u,h+tw),P(x1,v,0.004),P(x1,u,h-tw),grain(1,u-v,x1-x0,sd),o); yQ(S,P(x0,u,h+tw),P(x1,u,h-tw),P(x0,u-0.002,h+tw-0.017),P(x1,u-0.002,h-tw-0.017),grain(3,0.02,0.1,sd),P((x0+x1)/2,u-0.2,0)); if(x0<=-X+1e-6||x1>=X-1e-6){ const xe=x0<=-X+1e-6?x0:x1; yQ(S,P(xe,v,0.004),P(xe,u,h),P(xe,v,-0.012),P(xe,u,h-0.017),grain(1,u-v,0.02,sd),P(0,u,0)); } } }
    if(k===0) for(const s of [-1,1]) for(let j=0;j<2;j++){ const x0=j?-0.02:-X0-0.01, x1=j?X0+0.01:0.02, h=0.036+j*0.004, u0=-0.012, u1=0.118; yQ(S,wellSlope(x0,u0,h,s),wellSlope(x1,u0,h,s),wellSlope(x0,u1,h,s),wellSlope(x1,u1,h,s),grain(1,x1-x0,0.13,7+j*3+s),[0,2,0]); yQ(S,wellSlope(x0,u1,h,s),wellSlope(x1,u1,h,s),wellSlope(x0,u1,h-0.022,s),wellSlope(x1,u1,h-0.022,s),grain(1,x1-x0,0.02,9+j+s),wellSlope(0,-0.5,h,s)); for(const xe of [x0,x1]) yQ(S,wellSlope(xe,u0,h,s),wellSlope(xe,u1,h,s),wellSlope(xe,u0-0.01,h-0.022,s),wellSlope(xe,u1,h-0.022,s),grain(3,0.02,0.13,3),[(x0+x1)/2,2.9,0]); } },true),
  coil:()=>yLoft('wellcoil',()=>{ const R=[]; for(let j=0;j<=16;j++){ const r=j%2?0.0965:0.0815, x=-0.13+j*0.0118; R.push(yFill(0,9,9,i=>{ const t=i/10*6.283185; return [x+(i/10-0.5)*0.006,1.5+r*Math.cos(t),r*Math.sin(t)]; })); } return R; },{cap:3},true),
  rope:()=>{ const g=yIron('wellrope',S=>{ yRod(S,[[-0.012,1.5,0.092],[0,1.4,0.095],[0,1.335,0.095]],0.0105,6,3,{no:'az'}); yRod(S,[[0.05,1.44,0.088],[0.085,1.36,0.106],[0.075,1.31,0.104]],[0.0105,0.010,0.008],5,3); }); return yNear(g); },
  iron:()=>{ const g=yIron('welliron',S=>{ const A=0.62, y=1.5-Math.cos(A)*0.29, z=Math.sin(A)*0.29; yBeam(S,[1.10,1.5+0.03*Math.cos(A),-0.03*Math.sin(A)],[1.10,y,z],0.026,0.03,0.006,1); yRod(S,[[1.10,y,z],[1.135,y,z]],0.011,6,1);
      for(const s of [-1,1]){ yBeam(S,[s*0.95,0.862,0],[s*0.95,0.935,0],0.126,0.126,0.012,1); for(const e of [-1,1]) yRod(S,[[s*0.95+s*0.05,0.905,e*0.03],[s*0.95+s*0.069,0.905,e*0.03]],0.011,6,1); yRod(S,[[s*0.884,1.5,0],[s*0.872,1.5,0]],0.056,10,1); }
      for(const x of [-0.5,0.5]) yRod(S,[[x-0.014,1.5,0],[x+0.014,1.5,0]],0.078,12,1);
      // the hook on the rope's end
      const H=[[0,1.345,0.095],[0.0,1.315,0.095],[0.022,1.297,0.095],[0.026,1.272,0.095],[0.004,1.252,0.095],[-0.019,1.266,0.095],[-0.021,1.286,0.095]]; for(let i=0;i+1<H.length;i++) yRod(S,[H[i],H[i+1]],0.0062,5,1); yRod(S,[[0,1.35,0.095],[0,1.325,0.095]],0.017,6,1); }); return yNear(g); },
  // what slopped over: two little pools between the ring and the pail
  pud:()=>yNear(yIron('wellpud',S=>{ for(const [cx,cz,rx,rz,sd,n] of [[0.24,1.33,0.36,0.17,3,18],[0.66,1.42,0.17,0.10,8,12]]){ const m=S.add([cx,0.013,cz],[0,1,0]), L=[]; for(let i=0;i<n;i++){ const t=i/n*6.283185, w=0.72+0.5*hash2(i,sd,907)+0.12*Math.sin(t*3+sd); L.push(S.add([cx+Math.cos(t)*rx*w,0.011,cz+Math.sin(t)*rz*w],[0,1,0])); } for(let i=0;i<n;i++) S.I.push(m,L[(i+1)%n],L[i]); } })),
  grip:()=>{ const A=0.62, y=1.5-Math.cos(A)*0.29, z=Math.sin(A)*0.29; return yWood('wellgrip',S=>yRod(S,[[1.125,y,z],[1.15,y,z],[1.20,y,z],[1.245,y,z]],[0.014,0.0185,0.017,0.0145],8,3),true); },
};
function wellParts(B,put){
  const p0=PSURF, P=(sf,g,c)=>{ PSURF=sf; put(B,g,0,0,0,0,1,1,1,c); }, C=WELL_C;
  P(RUBBLE_S,WELLG.ring(),C.mortar); P(1,WELLG.lip(),C.mortar); P(0,WELLG.dark(),'#0d1112'); P(2,WELLG.frame(),C.wood); P(2,WELLG.boards(),C.roof); P(2,WELLG.gable(),C.gable);
  for(const k of [0,1]){ P(STONE_S,WELLG.stones(k),C.stone[k]); P(STONE_S,WELLG.cope(k),C.cope[k]); } for(const k of [0,1,2]) P(2,WELLG.shing(k),C.shing[k]);
  P(CLOTH_S,WELLG.coil(),C.rope); P(CLOTH_S,WELLG.rope(),C.rope); P(0.3,WELLG.iron(),C.iron); P(2,WELLG.grip(),'#8a6d4d'); P(0.2,WELLG.pud(),'#1c2324'); PSURF=p0;
}
// its two pails (a piece of the furniture sheet): one on the hook, its foot in the mouth, one on the ground beside it
function wellSet(w){ if(w._go) return w._go; const S={L:[]}; w._gf={x:w.x,y:w.y,z:w.z,ry:0}; furnAdd(S.L,'bucket',0,0,0.095,0.4,1,{y:0.715,fr:3364,out:1}); const x=0.62, z=1.13; furnAdd(S.L,'bucket',0,x,z,2.1,1,{y:groundAt(w.x+x,w.z+z)-w.y-0.005,fr:3364,out:1}); return w._go=S; }
function wellInit(){ const W=WELLV, n=28, r=W.R/Math.cos(Math.PI/n)+0.001, P=[], I=[]; for(let i=0;i<=n;i++){ const t=i/n*6.283185; P.push(Math.cos(t)*r,W.top-0.02,Math.sin(t)*r,Math.cos(t)*r,W.cup,Math.sin(t)*r); } P.push(0,W.cup,0); for(let i=0;i<n;i++){ const k=i*2; I.push(k,k+1,k+2,k+2,k+1,k+3,k+3,k+1,2*n+2); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); const m=W.im=new THREE.InstancedMesh(g,WELL_MAT,W.cap); m.count=0; m.frustumCulled=false; m.castShadow=m.receiveShadow=false; m.visible=false; m.matrixAutoUpdate=false; scene.add(m); }
// each frame: which wells are near, the light over them, and whose face the water gives back
function wellTick(dt){ const W=WELLV, P=camera.position, U=WELL_MAT.uniforms; if(!W.im) wellInit(); W.t-=dt||0;
  if(W.t<=0||W.of!==CITIES){ W.t=0.3; W.of=CITIES; W.at=null; let n=0; const A=W.im.instanceMatrix.array; if(running&&!BM.open) for(const c of CITIES) if(c.mesh&&!c.bare) for(const w of [c.well,c.bwell]){ if(!w||n>=W.cap||Math.hypot(w.x-P.x,w.z-P.z)>W.far) continue; A.fill(0,n*16,n*16+16); A[n*16]=A[n*16+5]=A[n*16+10]=A[n*16+15]=1; A[n*16+12]=w.x; A[n*16+13]=w.y; A[n*16+14]=w.z; if(!W.at||Math.hypot(w.x-P.x,w.z-P.z)<Math.hypot(W.at.x-P.x,W.at.z-P.z)) W.at=w; n++; } W.n=W.im.count=n; W.im.visible=n>0; if(n) W.im.instanceMatrix.needsUpdate=true; }
  if(!W.n) return; U.uT.value=(performance.now()*0.001)%3600; U.uAmb.value.copy(hemi.color).multiplyScalar(hemi.intensity); U.uSun.value.copy(sun.color).multiplyScalar(sun.intensity); if(scene.fog) U.uRim.value.copy(scene.fog.color);
  const L=W.last||(W.last=new THREE.Vector3()); U.uStill.value=L.distanceToSquared(P)>4e-6?0:1; L.copy(P);
  const w=W.at, me=w&&player&&!BM.open&&Math.hypot(player.x-w.x,player.z-w.z)<3; if(me){ const f=FPK>0.5; U.uHead.value.set((f?P.x:player.x)-w.x,(f?P.y:player.y+1.62)-w.y,(f?P.z:player.z)-w.z,1); } else U.uHead.value.w=0; }
// ---- leaning over it ----
// In your own eyes by a well, look down and you lean out over its coping: k how far (0 to 1), dx dz how far your eyes go with it. Clear of its two
// posts: there you stand as you are. The key at the well does the same from the view behind you, until you step away
const wellBy=()=>{ const P=player; if(!P||P.riding||P.boat||P.alive===false||!CITIES.length) return null; const c=cityOf(P.x,P.z,4), by=w=>w&&Math.hypot(P.x-w.x,P.z-w.z)<2.25&&Math.abs(P.y-w.y)<1.3; return c?by(c.well)?c.well:by(c.bwell)?c.bwell:null:null; };
function wellLook(){ const W=WELLV, L=W.look; if(!L) return false; const P=player; if(Math.hypot(P.x-L.x,P.z-L.z)>0.3||wellBy()!==L.w||BM.open){ W.look=null; cam.pitch=L.p; return false; } return true; }
function wellLean(dt){ const W=WELLV, P=player, w=FPON?wellBy():null; dt=Math.min(dt||0.016,0.1); let to=0;
  if(w){ const x=P.x-w.x, z=P.z-w.z, r=Math.hypot(x,z)||1, L=W.look; if(L&&L.t<1){ L.t+=dt; const a=Math.atan2(-x,-z), e=1-Math.exp(-7*dt); cam.yaw+=Math.atan2(Math.sin(a-cam.yaw),Math.cos(a-cam.yaw))*e; cam.pitch+=(1.2-cam.pitch)*e; }
    to=smooth(0.72,1.02,cam.pitch)*smooth(0.15,0.55,-(Math.sin(cam.yaw)*x+Math.cos(cam.yaw)*z)/r)*smooth(0.35,0.75,Math.abs(z)); let tx=x/r*0.58, tz=z/r*0.58; tz=Math.sign(z||1)*Math.max(0.36,Math.abs(tz)); tx=clamp(tx,-0.52,0.52); W.tx=w.x+tx; W.tz=w.z+tz; }
  W.k+=(to-W.k)*(1-Math.exp(-6.5*dt)); if(W.k<0.002) W.k=0; W.dx=W.k?(W.tx-P.x)*W.k:0; W.dz=W.k?(W.tz-P.z)*W.k:0; return W.k; }
function wellActs(acts){ const w=wellBy(); if(!w||CAMV.fp||CAMV.always&&!WELLV.look) return; const k=['G','X','U','Y'].find(k=>!acts.some(a=>a.key===k)); if(!k) return; const on=!!WELLV.look;
  acts.push({key:k,label:on?'🪣 Step back from the well':'🪣 Look down the well',ok:true,run:()=>{ if(WELLV.look){ cam.pitch=WELLV.look.p; WELLV.look=null; } else WELLV.look={w,x:player.x,z:player.z,p:cam.pitch,t:0}; }}); }

// ---- barrels ----
// A barrel is a piece of the furniture sheet wherever one stands near enough (tunSet, drawn by goodsTick); under it, a little smaller, and wherever no
// piece can be drawn, one of fourteen staves with its head let in. One high, one across at the belly
const TUN_R=[[0.408,0],[0.424,0.03],[0.474,0.23],[0.5,0.5],[0.474,0.77],[0.424,0.97],[0.408,1]], tunAt=y=>{ for(let i=1;i<TUN_R.length;i++) if(y<=TUN_R[i][1]){ const [a,b]=TUN_R[i-1], [c,d]=TUN_R[i]; return a+(c-a)*(y-b)/(d-b); } return TUN_R[6][0]; };
const tunG=open=>yWood('tun'+(open?1:0),S=>{ const n=14, at=(i,r,y)=>{ const t=i/n*6.283185; return [Math.cos(t)*r,y,Math.sin(t)*r]; }, e=0.012;
  for(let i=0;i<n;i++){ const sd=(i*11+3)&63, a=i+e, b=i+1-e, L=TUN_R; let v0=0; for(let j=0;j+1<L.length;j++) yQ(S,at(a,L[j][0],L[j][1]),at(a,L[j+1][0],L[j+1][1]),at(b,L[j][0],L[j][1]),at(b,L[j+1][0],L[j+1][1]),grain(1,L[j+1][1]-L[j][1],0.2,(sd+j)&63),[0,L[j][1],0]);
    const lo=open?0.55:0.955, m=[0,2,0]; yQ(S,at(a,0.408,1),at(b,0.408,1),at(a,0.378,1),at(b,0.378,1),grain(3,0.03,0.18,sd),[0,0,0]); yQ(S,at(a,0.378,1),at(a,0.378+(open?0.05:0),lo),at(b,0.378,1),at(b,0.378+(open?0.05:0),lo),grain(1,1-lo,0.18,sd),at(i+0.5,2,0.8)); }
  if(!open){ // its head: four boards let in under the rim
    const C=[-0.38,-0.19,0,0.19,0.38], x=z=>Math.sqrt(Math.max(0,0.378*0.378-z*z)); for(let i=0;i<4;i++){ const z0=C[i]+0.003, z1=C[i+1]-0.003, zm=(z0+z1)/2; for(const [p,q] of [[z0,zm],[zm,z1]]) yQ(S,[-x(p),0.956,p],[x(p),0.956,p],[-x(q),0.956,q],[x(q),0.956,q],grain(1,0.7,0.095,(i*13+5)&63),[0,0,0]); } } });
const tunHoops=()=>yNear(yIron('tunhoops',S=>{ const n=20, at=(i,r,y)=>{ const t=i/n*6.283185; return [Math.cos(t)*r,y,Math.sin(t)*r]; }; for(const [y0,y1] of [[0.045,0.105],[0.245,0.29],[0.71,0.755],[0.895,0.955]]) for(let i=0;i<n;i++){ const o=[0,(y0+y1)/2,0], a=tunAt(y0)+0.009, b=tunAt(y1)+0.009; yQ(S,at(i,a,y0),at(i+1,a,y0),at(i,b,y1),at(i+1,b,y1),null,o); yQ(S,at(i,b,y1),at(i+1,b,y1),at(i,b-0.016,y1),at(i+1,b-0.016,y1),null,[0,0,0]); yQ(S,at(i,a,y0),at(i+1,a,y0),at(i,a-0.016,y0),at(i+1,a-0.016,y0),null,[0,2,0]); } }));
const TUNS=[[0.12,0.04,1],[-0.48,-0.02,0.9],[0.63,-0.07,0.72]], TUN_C=['#80603f','#735540','#8b6a48'];
// where a yard's three stand, each on its own ground: [x, z, size, height, turn, shade, the ground]. Over a steep bank a stone is laid under it
const tunsOf=o=>{ const q=mulberry(((o.x*53)^(o.z*67)^0x51)>>>0), c=Math.cos(o.ry||0), n=Math.sin(o.ry||0), y0=groundAt(o.x,o.z); return TUNS.map(([x,z,s])=>{ const Z=z+0.06, a=q()*6, k=Math.floor(q()*3), g=groundAt(o.x+x*c+Z*n,o.z-x*n+Z*c)-y0-0.012; return [x,Z,s,Math.max(g,-0.2),a,k,g]; }); };
function tunSet(o){ if(o._go) return o._go; const S={L:[]}; if(o.wing) furnAdd(S.L,'barrel',0,0,0,o.a,[0.60,0.83,0.60],{y:0,fr:3364,out:1}); else { o._gf={x:o.x,y:groundAt(o.x,o.z),z:o.z,ry:o.ry||0}; for(const [x,z,s,y,a] of tunsOf(o)) furnAdd(S.L,'barrel',0,x,z,a,[0.61*s,0.84*s,0.61*s],{y,fr:3364,out:1}); } return o._go=S; }
Object.defineProperty(CGEO,'barrel',{get:()=>tunG(),configurable:true});   // (what is built of plain shapes has it too)
// the one in a home's workshop wing
const wingTun=h=>h._wb||(h._wb=(()=>{ const W=wingOf(h), x=W.x0+0.45, z=W.z1-0.9, c=Math.cos(h.ry), n=Math.sin(h.ry), o={wing:1,x:h.x+x*c+z*n,y:h.y+WFLR,z:h.z-x*n+z*c,ry:h.ry,a:hash2(Math.round(h.x),Math.round(h.z),41)*6}; o._gf=o; return o; })());
const WFLR=0.056;

// ---- wood stacked ----
const LOG_C={bark:['#6a5c4c','#564839'],pale:'#c9a67c',core:'#33291f',far:'#6d573f',stake:'#7a6650'};
// logs laid up between x0 and x1, from y0 up to `top`: [across, up, how thick] of each. The lowest row fills the width; every one after it goes where it comes to
// lie lowest: on two others, or on one and against the stake at the end (o.free: there are no stakes, and it becomes a heap)
function logRows(x0,x1,y0,top,ra,rb,q,free){ const pick=()=>ra+(rb-ra)*q(), R=[pick()], L=[]; let w=R[0]*2; for(;;){ const r=pick(), a=R[R.length-1], d=2*Math.sqrt(a*r)+r-a; if(w+d>x1-x0+ra*0.8) break; w+=d; R.push(r); }
  const k=(x1-x0)/w; let x=x0; R.forEach((r,i)=>{ r*=k; x+=i?2*Math.sqrt(R[i-1]*k*r):r; L.push([x,y0+r,r]); });
  const wall=(xw,s,b,r)=>{ const X=xw+s*r, d=Math.abs(b[0]-X), l=b[2]+r; return d<0.35*l||d>=l?null:[X,b[1]+Math.sqrt(l*l-d*d),r]; };
  const on=(a,b,r)=>{ const dx=b[0]-a[0], dy=b[1]-a[1], d=Math.sqrt(dx*dx+dy*dy), p=a[2]+r, s=b[2]+r; if(d>=p+s) return null; const u=(p*p-s*s+d*d)/(2*d), h2=p*p-u*u; if(h2<=0) return null; const h=Math.sqrt(h2), X=a[0]+dx/d*u-dy/d*h, Y=a[1]+dy/d*u+dx/d*h; return X<=a[0]||X>=b[0]||Y<=a[1]||Y<=b[1]?null:[X,Y,r]; };
  const free4=p=>{ if(p[1]+p[2]>top||p[0]-p[2]<x0-1e-4||p[0]+p[2]>x1+1e-4) return false; for(const o of L){ const dx=o[0]-p[0], dy=o[1]-p[1], l=o[2]+p[2]-1e-4; if(dx*dx+dy*dy<l*l) return false; } return true; };
  for(let miss=0;miss<2&&L.length<220;){ let r=pick()*k, best=null; for(let t=0;t<9&&!best;t++,r*=0.94){ if(r<ra*k*0.72) break; for(const a of L){ if(!free) for(const p of [wall(x0,1,a,r),wall(x1,-1,a,r)]) if(p&&(!best||p[1]<best[1])&&free4(p)) best=p; for(const b of L){ if(b[0]<=a[0]||b[0]-a[0]>a[2]+b[2]+2*r) continue; const p=on(a,b,r); if(p&&(!best||p[1]<best[1])&&free4(p)) best=p; } } } if(best) L.push(best); else miss++; }
  return L; }
const LOG_END=(sd)=>2+(3*4096+2*512+2*64+(sd&63))/32768;
// a round log along z: its bark into B, its sawn ends into P. n sides (an even number: its girth is folded in two), rot its turn, back: is its far end seen
function logInto(B,P,x,y,z0,z1,r,n,sd,rot,back){ const g=grain(2,z1-z0,Math.PI*r,sd&63), f=i=>1-0.05*(1+Math.sin(i/n*12.566+sd))*0.5-0.05*hash2(i%n,sd,823), by=v=>1+Math.round(clamp(v,0,254)), A=[], Z=[], E=[], K=LOG_END(sd);
  for(let i=0;i<=n;i++){ const t=rot+i/n*6.283185, c=Math.cos(t), s=Math.sin(t), k=r*f(i), v=i/n<0.5?i/n*2:2-i/n*2; A.push(B.add([x+c*k,y+s*k,z0],[c,s,0],[g[0],1,by(v*g[2])])); Z.push(B.add([x+c*k*0.965,y+s*k*0.965,z1],[c,s,0],[g[0],by(g[1]),by(v*g[2])])); E.push([c,s,k]); }
  for(let i=0;i<n;i++) B.I.push(A[i],A[i+1],Z[i+1],A[i],Z[i+1],Z[i]);
  for(const e of back?[0,1]:[1]){ const z=e?z1:z0, m=P.add([x,y,z],[0,0,e?1:-1],[K,128,128]), q=E.map(([c,s,k])=>P.add([x+c*k*(e?0.965:1),y+s*k*(e?0.965:1),z],[0,0,e?1:-1],[K,by(127+c*122),by(127+s*122)])); for(let i=0;i<n;i++) e?P.I.push(m,q[i],q[i+1]):P.I.push(m,q[i+1],q[i]); } }
// a piece riven from such a log, between two angles: bark on its round side, pale heartwood on its two flat ones
function splitInto(B,P,x,y,z0,z1,r,a0,a1,sd,back){ const m=(a0+a1)/2, g=a1-a0>2.6?0.004:0.007, cx=x+Math.cos(m)*g, cy=y+Math.sin(m)*g, R=r-g*1.4, n=Math.max(2,Math.round((a1-a0)/0.6)), G=grain(2,z1-z0,(a1-a0)*r,sd&63), by=v=>1+Math.round(clamp(v,0,254)), A=[], Z=[], T=[], K=LOG_END(sd);
  for(let i=0;i<=n;i++){ const t=a0+0.02+(a1-a0-0.04)*i/n, c=Math.cos(t), s=Math.sin(t), k=R*(0.95+0.05*hash2(i,sd,827)); T.push([cx+c*k,cy+s*k,c,s]); A.push(B.add([cx+c*k,cy+s*k,z0],[c,s,0],[G[0],1,by(i/n*G[2])])); Z.push(B.add([cx+c*k,cy+s*k,z1],[c,s,0],[G[0],by(G[1]),by(i/n*G[2])])); }
  for(let i=0;i<n;i++) B.I.push(A[i],A[i+1],Z[i+1],A[i],Z[i+1],Z[i]);
  const o=[cx+Math.cos(m)*R*0.5,cy+Math.sin(m)*R*0.5,(z0+z1)/2]; for(const q of [T[0],T[n]]) yQ(P,[cx,cy,z0],[cx,cy,z1],[q[0],q[1],z0],[q[0],q[1],z1],grain(1,z1-z0,R,(sd*3+(q===T[0]?1:5))&63),o);
  for(const e of back?[0,1]:[1]){ const z=e?z1:z0, N=[0,0,e?1:-1], c=P.add([cx,cy,z],N,[K,128,128]), q=T.map(p=>P.add([p[0],p[1],z],N,[K,by(127+p[2]*122),by(127+p[3]*122)])); for(let i=0;i<n;i++) e?P.I.push(c,q[i],q[i+1]):P.I.push(c,q[i+1],q[i]); } }
// a stack w wide and `top` high of wood `len` long, x across it, its sawn ends toward +z, on two bearers: {bark (two shades), pale, wood}. o.whole: how many of
// them are not split; o.stakes: at which of its ends (-1, 1) stakes hold it; o.block: a chopping block beside it, this far along
function woodStack(key,w,top,len,ra,rb,o){ return yg('stack'+key,()=>{ const q=mulberry(strHash('stack'+key)>>>0), S=[roofShell(),roofShell()], P=roofShell(), W=roofShell(), b=o.bear===undefined?0.036:o.bear, L=logRows(-w/2,w/2,b*2,top,ra,rb,q), hi=L.map(p=>!L.some(t=>t!==p&&t[1]>p[1]&&Math.hypot(t[0]-p[0],t[1]-p[1])<t[2]+p[2]+0.004));
  L.forEach(([x,y,r],j)=>{ const sd=Math.floor(q()*64), d=(q()-0.5)*0.05, z0=-len/2+d+(q()-0.5)*0.03, z1=len/2+d+(q()-0.5)*0.03, u=q(), a=q()*6.283185, B=S[q()<0.5?0:1];
    if(u<o.whole) logInto(B,P,x,y,z0,z1,r,o.n||10,sd,a,o.back); else if(hi[j]&&u<o.whole+(1-o.whole)*0.55) splitInto(B,P,x,y+r*0.02,z0,z1,r,Math.PI+(a-3.14)*0.05,6.283185+(a-3.14)*0.05,sd,o.back);   // (the topmost lie split side up)
    else { const m=u<o.whole+(1-o.whole)*0.45?2:r>0.07?4:3; for(let i=0;i<m;i++) splitInto(B,P,x,y,z0+(q()-0.5)*0.02,z1+(q()-0.5)*0.02,r,a+i/m*6.283185,a+(i+1)/m*6.283185,sd+i,o.back); } });
  if(b) for(const z of [-len*0.32,len*0.32]) yRod(W,[[-w/2-0.05,b,z],[w/2+0.05,b,z]],b,8,3);
  for(const s of o.stakes||[]) for(const z of [-len*0.27,len*0.27]) yRod(W,[[s*(w/2+0.030),-(o.foot||0),z],[s*(w/2+0.031),top*0.55,z+0.004],[s*(w/2+0.027),top+0.09,z]],[0.028,0.027,0.022],8,9+s);
  const out={bark:S.map((s,i)=>s.geo('ystackb'+i+key,true)),pale:P.geo('ystackp'+key,true),wood:W.geo('ystackw'+key,true),n:L.length,L}; return out; }); }
const putStack=(put,B,G,x,y,z,ry)=>{ const p0=PSURF; PSURF=2; G.bark.forEach((g,i)=>{ if(g.index.count) put(B,g,x,y,z,ry||0,1,1,1,LOG_C.bark[i]); }); put(B,G.pale,x,y,z,ry||0,1,1,1,LOG_C.pale); if(G.wood.index.count) put(B,G.wood,x,y,z,ry||0,1,1,1,LOG_C.stake); PSURF=p0; };
// a chopping block: a butt of a trunk, its top scored by the axe, which stands in it
const blockG=()=>yg('chopblock',()=>{ const B=roofShell(), P=roofShell(), n=14, h=0.43, r=0.165, f=i=>1-0.09*hash2(i%n,3,831), by=v=>1+Math.round(clamp(v,0,254)), g=grain(2,h+0.15,Math.PI*r,17), A=[], Z=[], E=[], K=LOG_END(18); for(let i=0;i<=n;i++){ const t=-i/n*6.283185, c=Math.cos(t), s=Math.sin(t), k=r*f(i), v=i/n<0.5?i/n*2:2-i/n*2; A.push(B.add([c*k*1.09,-0.15,s*k*1.09],[c,0,s],[g[0],1,by(v*g[2])])); Z.push(B.add([c*k,h,s*k],[c,0.05,s],[g[0],by(g[1]),by(v*g[2])])); E.push([c,s,k]); }
  for(let i=0;i<n;i++) B.I.push(A[i],A[i+1],Z[i+1],A[i],Z[i+1],Z[i]); const m=P.add([0,h-0.012,0],[0,1,0],[K,128,128]), q=E.map(([c,s,k])=>P.add([c*k,h,s*k],[0,1,0],[K,by(127+c*122),by(127-s*122)])); for(let i=0;i<n;i++) P.I.push(m,q[i],q[i+1]);
  // the cuts: dark slits in its top
  const D=roofShell(); for(let i=0;i<9;i++){ const t=i*2.4, d=0.02+0.095*hash2(i,1,833), a=0.5+hash2(i,2,833)*0.9, l=0.05+0.05*hash2(i,3,833), x=Math.cos(t)*d, z=Math.sin(t)*d, c=Math.cos(a), s=Math.sin(a), y=h+0.0015; yQ(D,[x-c*l/2,y,z-s*l/2],[x+s*0.0035,y,z-c*0.0035],[x-s*0.0035,y,z+c*0.0035],[x+c*l/2,y,z+s*l/2],null,[0,0,0]); }
  return [B.geo('yblockb',true),P.geo('yblockp',true),D.geo('yblockd',true)]; });
// a yard's woodpile: L long, 0.86 high; where it is long enough the block stands at its end, in the same footprint
function putPile(o,B,put){ const L=Math.floor(o.hx*10+0.01)/5, k=Math.abs(Math.round(o.x*3+o.z*5))%2, blk=L>=1.7, w=L-0.13-(blk?0.46:0), x=blk?-0.23:0, G=woodStack('yard'+Math.round(w*100)+'_'+k,w,0.79,0.47,0.052,0.095,{whole:0.42,n:10,stakes:[-1,1],foot:0.2,back:false}), p0=PSURF, P=(sf,g,c,X,y,z,ry,rx,sx,sy,sz)=>{ PSURF=sf; put(B,g,X,y,z,ry||0,sx||1,sy||1,sz||1,c,0,rx||0); PSURF=p0; };
  P(2,CGEO.box,LOG_C.far,x,0.36,-0.03,0,0,w-0.03,0.62,0.36); putStack(put,B,G,x,0,0.01);
  if(blk){ const X=L/2-0.21, g=blockG(); P(2,g[0],LOG_C.bark[0],X,0,0,k*2); P(2,g[1],LOG_C.pale,X,0,0,k*2); P(0,g[2],'#4a3826',X,0,0,k*2); const a=-2.29; for(const [G2,c,sf] of yArms('hatchet',()=>ARM_MAKE.hatchet(false))) P(sf,G2,c,X-Math.sin(a)*0.30,0.84,-Math.cos(a)*0.30,a,0.70); } }

// ---- straw laid over a shape ----
// the numbers of its picture (see roofLay). cls: 0 a roof's thatch, 1 hay, whose stalks lie across each other, 2 thatch seen from below; lu, lv: the metres it covers
const strawNo=(cls,lu,lv,sd)=>{ const fit=v=>{ let k=0, s=0.25; while(k<7&&s*0.992<v){ s*=2; k++; } return k; }, eu=fit(lu), ev=fit(lv), su=0.25*2**eu, sv=0.25*2**ev, sf=5+cls*0.125+((sd&63)*64+eu*8+ev)/32768, by=v=>1+Math.round(clamp(v*256,0,254)); return (u,v)=>[sf,by(u/su),by(v/sv)]; };
// rows of points round a body, from its foot up, each running to the right as it is seen from outside; the straw lies down its side
function strawBody(S,G,cls,sd){ const n=G[0].length, m=G.length, D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]), run=[0]; let wide=0, jw=0; G.forEach((R,j)=>{ let l=0; for(let i=1;i<n;i++) l+=D(R[i],R[i-1]); if(l>wide){ wide=l; jw=j; } if(j){ let s=0; for(let i=0;i<n;i++) s+=D(R[i],G[j-1][i]); run.push(run[j-1]+s/n); } });
  const U=[0]; for(let i=1;i<n;i++) U.push(U[i-1]+D(G[jw][i],G[jw][i-1])); const no=strawNo(cls,U[n-1]+0.05,run[m-1]+0.05,sd), loop=D(G[0][0],G[0][n-1])<1e-6;
  const nor=(j,i)=>{ const a=G[j][loop?(i+n-2)%(n-1):Math.max(0,i-1)], b=G[j][loop?(i+1)%(n-1):Math.min(n-1,i+1)], c=G[Math.max(0,j-1)][i], d=G[Math.min(m-1,j+1)][i], u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]], N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], l=Math.hypot(N[0],N[1],N[2]); return l<1e-9?[0,1,0]:N.map(x=>x/l); }, N=G.map((R,j)=>R.map((p,i)=>nor(j,i)));
  for(let j=0;j+1<m;j++) S.strip(G[j+1],G[j],i=>[no(U[i],run[j+1]),no(U[i],run[j])],N[j+1],N[j]); return no; }
// loose stalks: from p along d, l long, w wide at its root, bending down
const strawWisp=(S,p,d,l,w,n,no,k)=>{ const s=[-d[2],0,d[0]], sl=Math.hypot(s[0],s[2])||1, a=no(k*0.3,0.2), b=no(k*0.3+0.02,0.2+l), at=(t,e)=>[p[0]+d[0]*l*t+s[0]/sl*e,p[1]+d[1]*l*t-0.28*l*t*t+(e>0?0.001:0),p[2]+d[2]*l*t+s[2]/sl*e], A=at(0,-w), B=at(0,w), C=at(0.55,-w*0.8), D=at(0.55,w*0.8), E=at(1,0); for(const f of [1,-1]){ const i=[A,B,C,D,E].map((q,j)=>S.add(q,n,j<2?a:b)); f>0?S.I.push(i[0],i[1],i[2],i[2],i[1],i[3],i[2],i[3],i[4]):S.I.push(i[1],i[0],i[2],i[1],i[2],i[3],i[3],i[2],i[4]); } };
// ---- a haystack ----
// built round its pole: laid on in courses, each hanging a little over the last and combed down, slumped to one side. k 0, 2: cut into on one side with the
// hay knife; 1, 3: held down by cords with stones on their ends. low: the plain body under it, seen from afar
const HAY_P=[[0.76,-0.42,0],[0.80,0.0,0],[0.82,0.15,0],[0.78,0.37,0],[0.865,0.305,1],[0.79,0.63,0],[0.855,0.55,1],[0.70,0.88,0],[0.765,0.80,1],[0.50,1.14,0],[0.56,1.06,1],[0.27,1.38,0],[0.32,1.315,1],[0.13,1.50,0],[0.035,1.58,0]];
function hayPoint(k,t,r,y,lip,j,i,cut,low){ const t0=k*1.9+0.6, u=clamp(y/1.6,0,1); let R=r*(1+0.045*Math.sin(2*t+k*2.1+y)+0.03*Math.sin(3*t-k+y*2.2)+0.06*Math.cos(t-t0)*(1-u)); if(i!==undefined) R*=1+(lip?0.085:0.04)*(hash2(i+7,j+3,k+331)-0.5); if(R>0.87) R=0.87+(R-0.87)*0.4; if(lip&&i!==undefined) y+=0.085*(hash2(i,j,k+337)-0.6);
  if(cut&&y<0.86){ const a=Math.atan2(Math.sin(t-cut),Math.cos(t-cut)); if(Math.abs(a)<(low?0.78:0.72)) R=Math.min(R,(y<0.44?0.50:0.37)/Math.cos(a)+(i!==undefined?0.055*(hash2(i,j,k+341)-0.5):0)-(low?0.055:0)); }
  return [Math.cos(t)*R+Math.cos(t0)*0.10*u*u,y,Math.sin(t)*R+Math.sin(t0)*0.10*u*u]; }
const hayCut=k=>k%2?0:2.1+k*1.3;
const hayCols=(k,n,w)=>{ const c=hayCut(k), A=[]; if(!c) for(let i=0;i<n;i++) A.push(i/n*6.283185); else { const m=Math.max(4,Math.round(n*0.2)); for(let i=0;i<=m;i++) A.push(c-0.70-w+(1.40+2*w)*i/m); const f=n-m-1; for(let i=0;i<=f;i++) A.push(c+0.735+w+(6.283185-1.47-2*w)*i/f); } A.sort((p,q)=>q-p); A.push(A[0]-6.283185); return A; };
const hayG=(k,low)=>yg('haystack'+k+(low?'l':''),()=>{ const S=roofShell(), c=hayCut(k), A=hayCols(k,low?13:27,low?0.06:0), P=low?[HAY_P[0],HAY_P[2],HAY_P[5],HAY_P[7],HAY_P[9],HAY_P[11],HAY_P[14]]:HAY_P, n=A.length, no=strawBody(S,P.map(([r,y,l],j)=>A.map((t,i)=>hayPoint(k,t,low?r*0.955:r,low?y*0.97:y,l,j,low?undefined:i%(n-1),c,low))),1,k*7+3);
  // the wisp tied round the pole that keeps the rain out of its top
  const f=1.9*k+0.6, cx=Math.cos(f)*0.10, cz=Math.sin(f)*0.10; strawBody(S,[[0.215,1.37],[0.15,1.53],[0.062,1.655],[0.075,1.70],[0.125,1.84],[0.02,1.86]].map(([r,y],j)=>{ const m=low?7:12, R=[]; for(let i=0;i<=m;i++){ const t=-i/m*6.283185, e=i%m, w=r*(1+(j===0||j===4?0.34:0.08)*(hash2(e,j,k+343)-0.5)); R.push([cx+Math.cos(t)*w,y+(j===0||j===4?0.07*(hash2(e,j,k+347)-0.5):0),cz+Math.sin(t)*w]); } return R; }),1,k*7+5);
  // and straw hanging out of it in tufts, most from under the courses' edges
  if(!low) for(let i=0;i<62;i++){ const h=j=>hash2(i,j,k+353), l=[3,3,5,5,5,7,7,7,9,9,11,4,6,8][Math.floor(h(1)*14)], [r,y]=HAY_P[l], t=h(2)*6.283185, up=(h(4)-0.72)*1.5, sd=(h(5)-0.5)*1.3; for(let m=0;m<5;m++){ const g=j=>hash2(i*5+m,j,k+359), a=t+(g(1)-0.5)*0.09, p=hayPoint(k,a,r*0.985,y+(h(3)-0.5)*0.10+(g(2)-0.5)*0.03,0,0,undefined,c), o=[Math.cos(a),0,Math.sin(a)], s=sd+(g(3)-0.5)*0.9, l=0.08+g(5)*g(5)*0.22, v=up+(g(4)-0.5)*0.8; let d, dl; for(let f=1;f>0.05;f*=0.6){ d=[o[0]*f-o[2]*s,v,o[2]*f+o[0]*s]; dl=Math.hypot(d[0],d[1],d[2]); if(Math.hypot(p[0]+d[0]/dl*l,p[2]+d[2]/dl*l)<0.945) break; } const ex=p[0]+d[0]/dl*l, ez=p[2]+d[2]/dl*l, er=Math.min(1,0.945/Math.hypot(ex,ez)); d=[(ex*er-p[0])/l,d[1]/dl,(ez*er-p[2])/l]; dl=1; strawWisp(S,p,d.map(v=>v/dl),l,0.0032+g(6)*0.0022,o,no,m); } }   // (none farther out than what holds you there)
  return S.geo('yhay'+k+(low?'l':''),!low); });
// the straw lying round its foot
const hayFoot=k=>yg('hayfoot'+k,()=>{ const S=roofShell(), no=strawNo(1,2,1,k+5); for(let i=0;i<70;i++){ const h=j=>hash2(i,j,k+367), t=h(1)*6.283185, r=0.78+h(2)*h(2)*0.42, a=h(3)*6.283185, l=0.09+h(4)*0.16, x=Math.cos(t)*r, z=Math.sin(t)*r, y=0.012+h(5)*0.012+Math.max(0,0.86-r)*0.3, dx=Math.cos(a)*l/2, dz=Math.sin(a)*l/2, w=0.0025+h(6)*0.0015, e=[-dz/l*2*w,0,dx/l*2*w], I=[[x-dx-e[0],y,z-dz-e[2]],[x-dx+e[0],y,z-dz+e[2]],[x+dx-e[0],y+0.004,z+dz-e[2]],[x+dx+e[0],y+0.004,z+dz+e[2]]].map((p,j)=>S.add(p,[0,1,0],no(i%5*0.2,j<2?0.1:0.1+l))); S.I.push(I[0],I[1],I[2],I[2],I[1],I[3]); } return S.geo('yhayfoot'+k,true); });
// the cords over it (k odd): out along its side from under one stone, over the top and down to the other
const hayCords=k=>yg('haycords'+k,()=>{ const S=roofShell(), W=wallShape(); for(const t of [0.5+k,2.07+k,1.28+k]){ const L=[]; for(const s of [0,1]){ const a=t+s*Math.PI, side=[]; for(let j=0;j<9;j++){ const y=0.30+j*0.1475; let r=0; for(let i=1;i+1<HAY_P.length;i++){ const [a0,b0]=HAY_P[i], [a1,b1]=HAY_P[i+1], u=(y-b0)/(b1-b0); if(u>=0&&u<=1) r=Math.max(r,a0+(a1-a0)*u); } side.push(hayPoint(k,a,r+0.018,y,0,0)); } L.push(...(s?side.reverse():side)); if(!s) L.push([L[8][0]*0.4,1.585,L[8][2]*0.4]); }
    yRod(S,L,0.0085,5,3,{no:'az'}); for(const p of [L[0],L[L.length-1]]){ const l=Math.hypot(p[0],p[2]), o=[p[0]/l*0.05,0,p[2]/l*0.05], c=[p[0]+o[0]*0.5,p[1]-0.10,p[2]+o[2]*0.5], sd=Math.round(p[0]*100+p[2]*37)&255; yRod(S,[p,[c[0],c[1]+0.05,c[2]]],0.0085,5,4,{no:'az'}); const n=8, R=[[0.02,0.075],[0.058,0.05],[0.07,0.0],[0.056,-0.045],[0.02,-0.07]].map(([r,y],j)=>yFill(0,n-1,n-1,i=>{ const u=i/n*6.283185, e=0.85+0.3*hash2(i,j,sd); return [c[0]+Math.cos(u)*r*e,c[1]+y,c[2]+Math.sin(u)*r*e*0.8]; })); for(let j=0;j<4;j++) for(let i=0;i<n;i++) yF(W,[R[j][i],R[j][(i+1)%n],R[j+1][(i+1)%n],R[j+1][i]],c); yF(W,R[0],c); yF(W,R[4],c); } }
  const g=S.geo('yhaycords'+k,true); g.userData.wd=undefined; return [g,yNear(W.geo('yhaystones'+k))]; });
const hayPole=()=>yWood('haypole2',S=>{ yRod(S,[[0,1.2,0],[0.012,2.06,0.008]],[0.03,0.021],8,4,{no:'a'}); });
const HAY_C=['#c0a156','#b09450'], HAY_S='#cdb470';
function putHay(P,q,o){ const k=Math.floor(q()*3)+(o.x*o.z*7%1>0.5?1:0), s=0.92+q()*0.1, h=0.92+q()*0.2, v=k&3, t0=v*1.9+0.6, c=q()<0.5?HAY_C[0]:HAY_C[1]; P(5,hayG(v,true),c,0,0,0,0,0,s,h,s); P(5,hayG(v),c,0,0,0,0,0,s,h,s); P(5,hayFoot(v),HAY_S,0,0,0,0,0,s,1,s); P(2,hayPole(),YC.oak,Math.cos(t0)*0.10*s,(h-1)*1.5,Math.sin(t0)*0.10*s); if(v&1){ const g=hayCords(v); P(CLOTH_S,g[0],YC.rope,0,0,0,0,0,s,h,s); P(STONE_S,g[1],YC.stone,0,0,0,0,0,s,h,s); }
  if(q()<0.45){ const a=v&1?q()*6.28:Math.PI/2-hayCut(v)+0.95; P(2,YD.fork(),YC.elm,Math.sin(a)*0.8*s,2.42*h,Math.cos(a)*0.8*s,a,Math.PI+0.36); } }
// a heap of hay one wide each way from its middle and one high, for a barn's floor and a rack (hayHeap is a plain heap, of sawdust too)
const hayPile=k=>yg('haypile'+k,()=>{ const S=roofShell(), n=22, no=strawBody(S,[[1.03,-0.12],[1,0.02],[0.97,0.2],[0.99,0.17],[0.86,0.46],[0.885,0.42],[0.66,0.72],[0.68,0.685],[0.36,0.92],[0.12,1.0],[0.01,1.01]].map(([r,y],j)=>{ const R=[]; for(let i=0;i<=n;i++){ const t=-i/n*6.283185, e=i%n, w=(1+0.06*Math.sin(t*3+k+j*0.3)+0.05*Math.sin(t*5+k*2)+0.07*(hash2(e,j,k+371)-0.5))*r; R.push([Math.cos(t)*w,y+(j>1&&j<10?0.05*(hash2(e,j,k+373)-0.5):0),Math.sin(t)*w]); } return R; }),1,k*5+1);
  for(let i=0;i<70;i++){ const h=j=>hash2(i,j,k+379), y=0.05+h(1)*0.9, r=Math.pow(Math.max(0,1-y),0.55), t=h(2)*6.283185, o=[Math.cos(t),0,Math.sin(t)], sd=(h(5)-0.5)*1.6, d=[o[0]-o[2]*sd,(h(4)-0.5)*1.2,o[2]+o[0]*sd], l=Math.hypot(d[0],d[1],d[2]); strawWisp(S,[o[0]*r*0.96,y,o[2]*r*0.96],d.map(v=>v/l),0.09+h(6)*0.17,0.003+h(7)*0.002,o,no,i%7); } return S.geo('yhaypile'+k); });

// ---- thatch from below ----
// What carries it: battens along the roof every 28 cm with the straw tied down to them, and rafters under those. Where the roof is closed they show under the
// eaves and out at the verges only; an open one shows them all. s: how deep under the top the straw's underside lies
const BATTEN={step:0.28,h:0.026,w:0.042};
function strawBattens(a,c,R,s,k,X,Z,sd){ const x0=X[0], x1=X[X.length-1], e=0.23*k, bh=BATTEN.h*k, bw=BATTEN.w*k, W=R.w/2, D=R.d/2, sag=[0,0.25,0.5,0.75,1];
  const low=(x,z)=>R.Y(x,z)-s, st=(p,q,w,h,i,o)=>a.stick(p,q,w,h,(sd+i)&63,o);
  for(const m of [1,-1]){ const ze=(m>0?Z[Z.length-1]:-Z[0])-e-0.03; let z=ze, i=0; while(z>0.09){ const y=(x,b)=>low(x,m*z)-b, out=z>D-0.02;
      if(R.open||out){ const A=x0+e+(R.open?0.05:0.02), B=x1-e-(R.open?0.05:0.02), n=B-A>4.5?4:2; for(let j=0;j<n;j++){ const p=A+(B-A)*j/n, q=A+(B-A)*(j+1)/n; st([p,y(p,bh/2-0.004),m*z],[q,y(q,bh/2-0.004),m*z],bw,bh,i*7+j,'t'+(j?'a':'')+(j<n-1?'z':'')); }
        // the cord that holds the straw to it
        if(c&&i<3) for(let x=A+0.14+0.1*(i%2);x<B;x+=0.36){ const b=bh+0.006, h=bw/2+0.006, r=0.007, X0=x-r, X1=x+r+0.004, yy=low(x,m*z), P=[[h,0.006],[h,-b],[-h,-b],[-h,0.006]].map(([u,v])=>[m*z+u,yy+v]); for(let j=0;j<3;j++) yQ(c,[X0,P[j][1],P[j][0]],[X1,P[j][1],P[j][0]],[X0,P[j+1][1],P[j+1][0]],[X1,P[j+1][1],P[j+1][0]],null,[x,yy-b/2,m*z]); } }
      else for(const [p,q] of [[x0+e+0.02,-W+0.02],[W-0.02,x1-e-0.02]]) if(q-p>0.05) st([p,y(p,bh/2-0.004),m*z],[q,y(q,bh/2-0.004),m*z],bw,bh,i*7+3,p<0?'tz':'ta');
      const d=(R.Y(0,m*(z-0.05))-R.Y(0,m*z))/0.05; z-=BATTEN.step*k/Math.hypot(1,d); i++; }
    if(R.open) continue; const rf=0.085*k, y=(x,z)=>low(x,m*z)-bh-rf*0.62;
    // the rafters' feet under the eaves, and a pair out at each verge
    if(ze-D>0.12){ const n=Math.max(3,Math.round((2*W-0.3)/0.66)); for(let j=0;j<=n;j++){ const x=-W+0.15+(2*W-0.3)*j/n; st([x,y(x,D-0.08),m*(D-0.08)],[x,y(x,ze-0.05),m*(ze-0.05)],0.07*k,rf,j*5+11,'ta'); } }
    for(const x of [x0+e+0.085,x1-e-0.085]) if(Math.abs(x)>W+0.10){ const L=[0.0,D*0.35,D*0.7,ze-0.04]; for(let j=0;j<3;j++) st([x,y(x,L[j]),m*L[j]],[x,y(x,L[j+1]),m*L[j+1]],0.06*k,rf,j*3+21,'t'+(j?'a':'')+(j<2?'z':'')); } } }
