# edits214: the stable and the drying green (31 Dec). The owner sent pictures of a stable and of a line of washing with one word, "fix": horses stood through the stable's back
# wall, a thatch's edge was a strip of brown and white squares, the straw in the boxes a bright patchwork that shone through the doors, sawn ends glowed orange, the upper half
# doors were odd boards on the wall, and the wash hung beside its rope with its hem cut into stairs. New: parts/mews.js

# ---------- the town's steeds and their stable (parts/mews.js) ----------
cut("function steedNew27(c,i){","function land27Tick(dt){","")
r("function land27Tick(dt){ for(const c of CITIES){","function land27Tick(dt){ mewTick(dt); for(const c of CITIES){")
cut("  stablewall:()=>yWood('stablewall',S=>{","  // ---- a statue's foot: steps, a die, a cornice","")
r("for(let i=0;i<5;i++){ P(2,YD.stall(),'#4a3a2c',-5.6+i*2.8,0,0); P(5,YD.stallbed(),YC.hay,-5.6+i*2.8,0,0); } const G=gableGeo(2.5,5.84,2.0,0.055,1);","mewPut(P); const G=gableGeo(2.5,5.84,2.0,0.055,1);")
r("function yardParts(o,B,put,fc){",rd('mews.js')+"function yardParts(o,B,put,fc){")

# what stands on boards (`m.flo`: a place's floor, or nothing where there is none) has its feet, its muzzle and its slope from them, not from the ground under them
r("function beastGround(m,x,z){ const g=groundAt(x,z),","function beastGround(m,x,z){ const fl=m.flo&&m.flo(x,z); if(fl!==undefined&&fl!==false) return fl; const g=groundAt(x,z),")

# ---------- a long body is held at its two ends, each frame, once its turn is known ----------
r("m.faceS=angLerp(m.faceS===undefined?m.face:m.faceS,m.face,dt*(m.kind==='rabbit'?14:7)); R.g.rotation.y=m.faceS;","m.faceS=angLerp(m.faceS===undefined?m.face:m.faceS,m.face,dt*(m.kind==='rabbit'?14:7)); if(bodyHold(m)) R.g.position.set(m.x,m.y,m.z); R.g.rotation.y=m.faceS;")

# ---------- the drying green ----------
cut("  line:()=>yg('dryl27',","function dry27(o,q,P,gy){","};\n")
cut("function dry27(o,q,P,gy){","// ---- ways in for people: from the street through the gap","")
r("case 'dryline': dry27(o,q,P,gy); return true;","case 'dryline': dry27(o,P,B,put); return true;")
r("function doorBar(x0,y0,z0,x1,y1,z1){ for(const d of DOORS.near){","function doorBar(x0,y0,z0,x1,y1,z1){ if(clothBar(x0,y0,z0,x1,y1,z1)) return true; for(const d of DOORS.near){")
# the wash stirs: each point as far as it hangs down below its rope (its first byte, metres by 1.2/250)
r("function hideShader(sh){ sh.uniforms.uHide=hidU;","const WASHU={value:new THREE.Vector4(1,0,0,1)};\nfunction hideShader(sh){ sh.uniforms.uWash=WASHU; sh.uniforms.uHide=hidU;")
r("sh.vertexShader='attribute float hid;\\nuniform float uHide;\\nuniform float uRoof;\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\n","sh.vertexShader='attribute float hid;\\nuniform float uHide;\\nuniform float uRoof;\\nuniform vec4 uWash;\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nif(surf>3.55&&surf<3.95&&cutU>0.006){ float hs=(cutU*255.0-1.0)*0.0048, ph=dot(transformed.xz,vec2(1.7,1.3)), tw=uWash.z; transformed.xz+=uWash.xy*hs*(0.009+0.011*sin(tw*1.25+ph*0.45)+0.0045*sin(tw*3.1+ph*2.3-hs*4.0)); }\\n")
r("windU.dir.value.set(Math.cos(windDir),Math.sin(windDir));","windU.dir.value.set(Math.cos(windDir),Math.sin(windDir)); { const k=0.75+weather.amt*0.8; WASHU.value.set(Math.cos(windDir)*k,Math.sin(windDir)*k,t%6283,0); }")

# ---------- a thatch's edge: straw as far as it is rounded, cut ends under that ----------
r("return q&1?o.lay(q===1?X[X.length-1]:X[0],p[2],q===1?r:-r,0):o.lay(p[0],q===0?z1:z0,0,r); });","return q&1?o.lay(q===1?X[X.length-1]:X[0],p[2],q===1?r:-r,0):o.lay(p[0],q===0?z1:z0,0,r); }), rim=(q,k)=>o.rim&&!(o.low&&k===n-2)?o.rim(q,k,SD[q],run[q&1]):lay(q,k);")
r("o.wood?o.wood(q,k,SD[q][k],SD[q][k+1]):o.lay?lay(q,k):null,","o.wood?o.wood(q,k,SD[q][k],SD[q][k+1]):o.lay?rim(q,k):null,")
r("roofCover(a,{Y:R.Y,X,Z,E,V:E,in:IN,ridge:true,soft:true,lay,low});","roofCover(a,{Y:R.Y,X,Z,E,V:E,in:IN,ridge:true,soft:true,lay,low,rim:strawRim(lay,X,Z)});")
# (its edge was as round as a bolster: 13 cm of it. It is cut: the shoulder rounded by the weather, a face under it that leans in a little, the lower arris broken)
r("E=[[0.13*k,0],[0.05*k,0.03*k],[0.008,0.09*k],[0,0.155*k],[0.035*k,0.235*k],[0.11*k,0.29*k],[0.23*k,s],[0.23*k,s]];","E=[[0.075*k,0],[0.026*k,0.014*k],[0.003*k,0.05*k],[0,0.13*k],[0.028*k,0.25*k],[0.085*k,0.3*k],[0.23*k,s],[0.23*k,s]];")
# the cap over the ridge: its cut edge and its two ends show straw ends too (a shell has numbers on every point or on none)
r("c.strip(r0,r1); c.strip(r1,r2); c.strip(r2,r3);","const w0=()=>[[5,0,0],[5,0,0]]; c.strip(r0,r1,w0); c.strip(r1,r2,w0); c.strip(r2,r3,()=>[CUTN,CUTN]);")
r("o?c.quad(q[i+1],q[i],b[i+1],b[i]):c.quad(q[i],q[i+1],b[i],b[i+1]); }; e(xs[0],0); e(xs[n],n); }","o?c.quad(q[i+1],q[i],b[i+1],b[i],[CUT_S,0,0]):c.quad(q[i],q[i+1],b[i],b[i+1],[CUT_S,0,0]); }; e(xs[0],0); e(xs[n],n); }")
r("    if(vCut.x>0.0&&vSurf>3.5){ float k=mod(","    if(vCut.x>0.0&&vSurf>3.95&&vSurf<5.37){ float k=mod(")
r("float px=max(length(gr.xy),length(gr.zw)); bool lime=false, tile=false;   // (px: the metres a pixel covers here)\n","""float px=max(length(gr.xy),length(gr.zw)); bool lime=false, tile=false;   // (px: the metres a pixel covers here)
  if(vSurf>5.37){
    // (edits214) where a thatch has been cut one sees its straws' ends: the straw's picture small and laid across itself, light only where both are, so its lines break up into
    // short ends; close to, the ends themselves, a straw 7 mm thick. Even and matte, darker than the straw that lies on the roof
    vec2 q=abs(g.y)>0.72?vClayP.xz:vec2(dot(vClayP.xz,T.xz),vClayP.y); vec4 gq=vec4(dFdx(q),dFdy(q))*uFine; vec2 s=q*139.0, id=floor(s), f=s-id;
    float fine=1.0-smoothstep(0.0012,0.0045,px), h=0.5, w=0.06+px*75.0, dn=9.0;   // (each straw's end lies where it fell: the nearest of the nine about)
    if(fine>0.01) for(int i=-1;i<2;i++) for(int j=-1;j<2;j++){ vec2 o=vec2(float(i),float(j)), n=mod(id+o,487.0), e=o+vec2(h21(n),h21(n+17.0))-f; float d=dot(e,e); if(d<dn){ dn=d; h=h21(n+5.0); } }
    float r=0.36+0.2*h, st=1.0-smoothstep(r-w,r+w,sqrt(dn));
    mat2 A1=mat2(0.95,0.31,-0.31,0.95)*0.92, A2=mat2(0.22,-0.975,0.975,0.22)*1.13; vec3 p1=textureGrad(tA,vec3(A1*q,13.0),A1*gq.xy,A1*gq.zw).rgb, p2=textureGrad(tA,vec3(A2*q+0.37,13.0),A2*gq.xy,A2*gq.zw).rgb; float m0=1.0/dot(tMean[13],LUM), k1=dot(p1*p1,LUM)*m0, k2=dot(p2*p2,LUM)*m0, k=min(k1,k2)*0.7+0.3*sqrt(k1*k2);
    vec3 c=col*col; float l=dot(c,LUM); c=mix(c,l*vec3(1.12,0.98,0.77),0.35)*mix(0.46,0.84,smoothstep(-0.9,0.3,N.y))*(0.9+0.2*vnz(q*vec2(5.7,2.3)+5.0))*mix(1.0,mix(0.2,1.0,clamp(k*1.02+0.14,0.0,1.7)),1.0-0.55*fine)*mix(1.0,mix(0.5,0.76+0.5*h,st),fine);
    sRough=0.97; sWN=normalize(N+T*((h-0.5)*0.5*fine+clamp(k1-k2,-0.8,0.8)*0.22)); sOn=1.0; sAO*=mix(1.0,0.75+0.25*st,fine)*clamp(0.55+0.5*k,0.6,1.0); clayGroove=0.35*(1.0-st)*fine; col=sqrt(max(c,0.0)); return; }
""")

# ---------- the sawn end of a board or a beam: its own colour, a little paler and greyer; of the picture only the rings' light and dark (a log's end stays fresh wood) ----------
r("  if(kind>2.5) c=a*a*mix(mix(1.0,clamp(l*3.6,0.12,1.4),0.62),0.06+clamp(l*3.4,0.05,1.4)*0.94,beam)*mix(vec3(1.0),c2/max(l,0.001),0.2+0.35*beam);\n",
  "  if(kind>2.5){ float ph=dot(a*a,LUM)/dot(tMean[14],LUM); c=beam>0.5?mix(c2,l*vec3(1.05,1.0,0.92),0.34)*1.58*mix(1.0,clamp(ph,0.4,1.55),0.62):a*a*mix(1.0,clamp(l*3.6,0.12,1.4),0.62)*mix(vec3(1.0),c2/max(l,0.001),0.2); }\n")
