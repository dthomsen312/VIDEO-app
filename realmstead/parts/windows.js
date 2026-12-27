// ================= windows you can see through (27 December) =================
// The owner: "make sure that the windows are see-through so that you have a higher chance of people seeing you when you're stealing
// things in the houses." Every pane was a flat grey-blue board, and from inside a painted sky and land. Now a pane near you is leaded
// glass (WINS.mesh, one draw for every window near the camera): small panes in lead, each a little out of true, that hold some of the sky,
// more of it aslant. Farther off (WINS.near, metres) the board fades in again, shaded as that same glass over a dim room, or a lit one.
// - The rooms behind them are lit as rooms: half as bright as your own home looks from within, since your eye is used to the street, and
//   after dark by the hearth and a lamp on each floor where someone is up (winLit). A town's walls find their home by its number in a small
//   picture (ROOMT: where it stands, how big it is, its hearth, which floors are lit); furniture, people and what they carry, in a short
//   list of the homes nearest the camera (WINS.rooms).
// - What a room holds is drawn while the line to it from the camera passes a window or the open door (winEyes, winSeen; furnTick).
// - A line of sight passes them too (sightClear): whoever stands outside sees you in there, and you see them.
const WINS={dim:{value:1},lamp:{value:new THREE.Vector3()},pt:{value:[0,0,0,0,0]},near:{value:new THREE.Vector2(15,19)},cap:256,mesh:null,n:0,t:0,p:new THREE.Vector3(1e9,0,0),rooms:12,
  A:{value:Array.from({length:12},()=>new THREE.Vector4())},B:{value:Array.from({length:12},()=>new THREE.Vector4())},C:{value:Array.from({length:12},()=>new THREE.Vector4())}};
const ROOMT={w:512,h:64,tex:null}; ROOMT.tex=new THREE.DataTexture(new Float32Array(ROOMT.w*ROOMT.h*4),ROOMT.w,ROOMT.h,THREE.RGBAFormat,THREE.FloatType); ROOMT.tex.needsUpdate=true;
// is somebody up on this floor of a home after dark?
function winLit(h,L){ return hash2(Math.round(h.x*7),Math.round(h.z*7)+(L||0)*977,761)<(L?0.45:0.62); }
const homeEaves=h=>h.fl>=4?11.4:h.fl===3?8.6:h.fl===2?5.8:3.0, homeJet=h=>h.fl>=2&&h.style==='jetty'?0.25:0;
// what the shaders are told of a home: middle and turn; half sizes, foot, eaves; its hearth, the floors lit, how far the upper ones stand out
function roomRow(h,a,i){ let lit=0; for(let L=0;L<h.fl;L++) if(winLit(h,L)) lit+=1<<L; a[i]=h.x; a[i+1]=h.z; a[i+2]=Math.cos(h.ry); a[i+3]=Math.sin(h.ry); a[i+4]=h.w/2; a[i+5]=h.d/2; a[i+6]=h.y; a[i+7]=homeEaves(h); a[i+8]=hearthX(h); a[i+9]=lit; a[i+10]=homeJet(h); a[i+11]=0; }
function roomsPut(c){ const a=ROOMT.tex.image.data; for(const h of c.houses) if(h.kind==='house'&&h.hid) roomRow(h,a,(h.hid%8192)*16); ROOMT.tex.needsUpdate=true; }
// the light of a room's lamp on a point of it: from the hearth on the ground floor, from a lamp hung in the middle on the floors above.
// R: the point over the home's foot and its floor's height; the way to the lamp in the world, and which floor (for its light)
const ROOM_GLSL=`
float roomFloor(float r){ return r<2.98?0.0:r<5.78?3.0:r<8.58?5.8:8.6; }
vec3 roomLamp(vec4 A,vec4 B,vec4 C,float f,vec3 p){ vec3 L=f<1.0?vec3(C.x,1.0,1.25-B.y):vec3(0.0,f+1.9,0.0); return vec3(A.x+L.x*A.z+L.z*A.w,B.z+L.y,A.y-L.x*A.w+L.z*A.z)-p; }
float roomLit(vec4 C,float f){ float i=f<1.0?1.0:f<4.0?2.0:f<7.0?4.0:8.0; return mod(floor(C.y/i+0.001),2.0); }
float roomFall(vec3 l,vec3 n){ float d=dot(l,l); return (0.34+0.66*max(dot(n,l)/sqrt(max(d,0.01)),0.0))/(1.0+0.22*d); }
`;
// for whatever is not part of a town's walls: is this point in one of the homes near the camera, and how much of its lamp reaches it
const ROOMS_GLSL='uniform vec4 uRoomA[12];\nuniform vec4 uRoomB[12];\nuniform vec4 uRoomC[12];\nuniform float uRoomOn;\nuniform vec3 uLampC;\n'+ROOM_GLSL+`
vec2 roomsAt(vec3 p,vec3 n){ if(uRoomOn<0.5) return vec2(0.0); for(int i=0;i<12;i++){ vec4 A=uRoomA[i], B=uRoomB[i]; if(B.x<=0.0) break; vec2 dl=p.xz-A.xy, l=vec2(dl.x*A.z-dl.y*A.w,dl.x*A.w+dl.y*A.z); float r=p.y-B.z;
 if(abs(l.x)<B.x-0.1&&abs(l.y)<B.y-0.1&&r>-0.1&&r<B.w){ float f=roomFloor(r); return vec2(1.0,roomLit(uRoomC[i],f)*roomFall(roomLamp(A,B,uRoomC[i],f,p),n)); } } return vec2(0.0); }
`;
function roomsBind(sh){ Object.assign(sh.uniforms,{uRoomA:WINS.A,uRoomB:WINS.B,uRoomC:WINS.C,uRoomOn:WINS.dim,uLampC:WINS.lamp}); }
// fires and lamps are lights without shadows, and shone through walls: what is in the room you are in has the light of the ones in there with you (WINS.pt: which of
// them those are), what is out of doors the light of the others, and the rooms of others none (they have their own, above)
function roomLights(sh,mine,other){ sh.uniforms.uPtIn=WINS.pt; sh.fragmentShader='#if NUM_POINT_LIGHTS > 0\nuniform float uPtIn[NUM_POINT_LIGHTS];\n#endif\n'+sh.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('getPointDirectLightIrradiance( pointLight, geometry, directLight );','getPointDirectLightIrradiance( pointLight, geometry, directLight ); directLight.color*='+other+'>0.5?0.0:'+mine+'>0.5?uPtIn[ i ]:1.0-uPtIn[ i ];')); }
// the sky a pane holds: its top and rim, the glow round the sun; low down the houses over the street
const WIN_SKY=`vec3 winSky(vec3 r,vec3 rim){ vec3 hc=mix(rim,uSkyT,(sqrt(max(r.y,0.0)+0.004)-0.0632)/0.9388); hc*=hc*1.12; float hs=max(dot(r,uSunD),0.0); hc+=uSkyL*(pow(hs,6.0)*0.10+pow(hs,40.0)*0.28); return hc*mix(0.2,1.0,smoothstep(0.05,0.42,r.y)); }
`;
// ---- a town's walls: whose room this is, seen from outside it (the vertex shader finds the home by its number, `hid`) ----
function winShader(sh){
  Object.assign(sh.uniforms,{tRoom:{value:ROOMT.tex},uRoomOn:WINS.dim,uLampC:WINS.lamp,uWinNear:WINS.near});
  sh.vertexShader='uniform highp sampler2D tRoom;\nvarying vec4 vRm;\nvarying vec3 vRl;\nvarying vec3 vRn;\n'+ROOM_GLSL+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
{ float id=hid<-0.5?-hid:floor(hid+0.001); vRm=vec4(0.0); vRl=vec3(0.0); vRn=vec3(0.0,1.0,0.0);
 if(id>0.5){ float q=mod(id,8192.0), row=floor(q/128.0); vec2 uv=vec2(((q-row*128.0)*4.0+0.5)/512.0,(row+0.5)/64.0); vec4 A=texture2D(tRoom,uv), B=texture2D(tRoom,uv+vec2(1.0/512.0,0.0)), C=texture2D(tRoom,uv+vec2(2.0/512.0,0.0));
  if(B.x>0.0){ vec3 wp=(modelMatrix*vec4(transformed,1.0)).xyz; vec2 dl=wp.xz-A.xy; float up=step(0.5,hid), r=wp.y-B.z, f=roomFloor(r+(up>0.5?0.03:-0.03)); vRm=vec4(dl.x*A.z-dl.y*A.w,dl.x*A.w+dl.y*A.z,B.xy+up*C.z); vRl=vec3(r,B.w,roomLit(C,f)); vRn=roomLamp(A,B,C,f,wp); } } }`);
  sh.fragmentShader='varying vec4 vRm;\nvarying vec3 vRl;\nvarying vec3 vRn;\nuniform float uRoomOn;\nuniform vec3 uLampC;\nuniform vec2 uWinNear;\nfloat rmO=0.0, rmF=0.0;\n'+ROOM_GLSL+sh.fragmentShader.replace('void main() {',WIN_SKY+'void main() {'); roomLights(sh,'cutMine*cutIn.x','rmO'); }
// ---- the glass ----
const WIN_MAT=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  uniforms:{uSkyT:skyU.top,uSkyL:skyU.sunLin,uSunD:TEXU.uSunD,uNight:PAINTU.night,uRim:{value:new THREE.Color()},uWinNear:WINS.near},
  vertexShader:`attribute vec4 win;
varying vec2 vP;
varying float vSeed;
varying vec3 vW;
varying vec3 vN;
void main(){ vec4 w=instanceMatrix*vec4(position,1.0); vP=position.xy*win.xy; vSeed=win.z; vW=w.xyz; vN=normalize(instanceMatrix[2].xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader:`precision highp float;
uniform vec3 uSkyT,uSkyL,uSunD,uRim;
uniform float uNight;
uniform vec2 uWinNear;
varying vec2 vP;
varying float vSeed;
varying vec3 vW;
varying vec3 vN;
${WIN_SKY}
// how much of a dot e wide, d off a line's middle, a line of half width w covers
float lead(float d,float w,float e){ return clamp((min(d+e*0.5,w)-max(d-e*0.5,-w))/e,0.0,1.0); }
void main(){
 vec3 V=cameraPosition-vW; float far=length(V), k=1.0-smoothstep(uWinNear.x,uWinNear.y,far); if(k<0.004) discard; V/=far;
 vec3 N=normalize(vN); float in_=step(dot(N,V),0.0); if(in_>0.5) N=-N;
 // lozenges, 16 cm by 23
 vec2 q=vP/vec2(0.16,0.23); float a=q.x+q.y, b=q.x-q.y; const float g=0.13133;
 float L=1.0-(1.0-lead(abs(a-floor(a+0.5))*g,0.0045,max(fwidth(a)*g,1e-5)))*(1.0-lead(abs(b-floor(b+0.5))*g,0.0045,max(fwidth(b)*g,1e-5)));
 vec2 id=floor(vec2(a,b))+vSeed; vec3 h=fract(sin(vec3(dot(id,vec2(12.9898,78.233)),dot(id,vec2(39.346,11.135)),dot(id,vec2(73.156,52.235))))*43758.5453)-0.5;
 vec3 n=normalize(N+vec3(N.z,0.0,-N.x)*h.x*0.10+vec3(0.0,1.0,0.0)*h.y*0.08); float F=0.07+0.88*pow(1.0-max(dot(n,V),0.0),5.0), day=1.0-0.93*uNight;
 vec3 sky=in_>0.5?vec3(0.10,0.075,0.05):winSky(reflect(-V,n),uRim), body=vec3(0.20,0.26,0.20)*day*(1.0+0.5*h.z);
 float s=0.055+0.03*h.z, al=F+(1.0-F)*s; vec3 c=sqrt(sky)*F+sqrt(body)*(1.0-F)*s, ld=sqrt(vec3(0.050,0.050,0.054)*mix(day,0.5*day,in_)+0.0008);
 gl_FragColor=vec4(mix(c,ld,L),mix(al,1.0,L))*k; }`});
function winsInit(){ if(WINS.mesh) return; const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); g.setIndex([0,1,2,0,2,3]);
  const w=new THREE.InstancedBufferAttribute(new Float32Array(WINS.cap*4),4); w.setUsage(THREE.DynamicDrawUsage); g.setAttribute('win',w);
  const m=WINS.mesh=new THREE.InstancedMesh(g,WIN_MAT,WINS.cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count=0; m.frustumCulled=false; m.castShadow=m.receiveShadow=false; m.renderOrder=3; scene.add(m); }
// every window of a home (its door and a shop's open front left out): how it stands in the home's own frame. f: which way out (0 front, 1 back, 2 left, 3 right)
function winAll(h){ if(h._wa) return h._wa; const W=homeWins(h), L=h._wa=[], add=(l,f,at,s)=>{ if(l) for(const o of l) if(!o.door&&!o.shop) L.push({f,L:s,x:f<2?o.c:at,z:f<2?at:o.c,y:(o.b+o.t)/2,w:o.w,h:o.t-o.b}); }, a=(q,W2,D2,s)=>{ add(q[0],0,D2-HT/2,s); add(q[1],1,-D2+HT/2,s); add(q[2],2,-W2+HT/2,s); add(q[3],3,W2-HT/2,s); };
  a([W.front,W.back,W.left,W.right],h.w/2,h.d/2,0); const j=homeJet(h); for(let s=1;s<4;s++) if(W.up[s]) a(W.up[s],h.w/2+j,h.d/2+j,s); return L; }
// is a pane of your own home away with its wall, or its floor (lowered or folded so the camera sees you), or one of a home lowered whole before it?
function winGone(h,o,own){ const C=SEE.cutN.value; if(h!==own) return h.hid===C.x||h.hid===C.y||h.hid===C.z; const T=o.L?h.hid+[0,0,0.12,0.2][o.L]:0, U=hidU.value; if(T>0.5&&((T>U-0.01&&T<U+0.4)||Math.abs(T-roofU.value)<0.02)) return true;
  if(!(SEE.cutY.value<1e5)||SEE.cut.value!==h.hid) return false; const A=SEE.a.value, B=SEE.b.value, x=A.x-B.x, z=A.z-B.z, l=Math.hypot(x,z)||1, cs=Math.cos(h.ry), sn=Math.sin(h.ry), dx=(x*cs-z*sn)/l, dz=(x*sn+z*cs)/l; return (o.f===0?dz:o.f===1?-dz:o.f===2?-dx:dx)>0.2; }
// the homes near the camera, nearest first (the light of their rooms on what is in them), and every pane near enough to be glass, the farthest drawn first
const WINL={N:[],P:[],pool:[],v:[]}, winFar=(a,b)=>b.d-a.d, winNear=(a,b)=>a[0]-b[0];
function winsTick(dt){ const W=WINS, P=camera.position; W.t-=dt||0; SEE.fill.value.set(0.22,0.17,0.11).multiplyScalar(0.3+0.7*DAYK); { const k=smooth(0.25,0.75,PAINTU.night.value); W.lamp.value.set(1.0,0.60,0.27).multiplyScalar(0.10+2.5*k); if(scene.fog) WIN_MAT.uniforms.uRim.value.copy(scene.fog.color); }
  const own=running&&player&&!BM.open?player.inHouse:null, key=own?own.hid*8+(SEE.cutY.value<1e5?Math.round(Math.atan2(P.x-player.x,P.z-player.z)*8):0)+hidU.value*0.1+roofU.value*0.01+SEE.cutN.value.x*0.001:0;
  if(W.mesh&&W.t>0&&key===W.key&&P.distanceToSquared(W.p)<0.3) return; if(!W.mesh) winsInit(); W.t=0.5; W.key=key; W.p.copy(P);
  const N=WINL.N, L=WINL.P, c=running&&player&&!BM.open&&CITIES.length?cityOf(P.x,P.z,24):null, y2=W.near.value.y+0.6; N.length=L.length=0;
  if(c&&c.mesh&&!c.bare) for(const h of c.houses){ if(h.kind!=='house'||!h.hid) continue; const d=Math.hypot(h.x-P.x,h.z-P.z)-Math.hypot(h.w,h.d)*0.5; if(d<y2) N.push([d,h]); }
  N.sort(winNear); let k=0; const v=WINL.v; for(const [,h] of N){ if(h===own||k>=W.rooms) continue; roomRow(h,v,0); W.A.value[k].set(v[0],v[1],v[2],v[3]); W.B.value[k].set(v[4],v[5],v[6],v[7]); W.C.value[k].set(v[8],v[9],v[10],0); k++; } for(;k<W.rooms;k++) W.B.value[k].set(0,0,0,0);
  for(const [,h] of N){ const cs=Math.cos(h.ry), sn=Math.sin(h.ry), all=winAll(h); for(let i=0;i<all.length&&L.length<W.cap;i++){ const o=all[i], x=h.x+o.x*cs+o.z*sn, y=h.y+o.y, z=h.z-o.x*sn+o.z*cs, dx=x-P.x, dy=y-P.y, dz=z-P.z, d=dx*dx+dy*dy+dz*dz; if(d>y2*y2||winGone(h,o,own)) continue;
      const q=WINL.pool[L.length]||(WINL.pool[L.length]={}); q.h=h; q.o=o; q.i=i; q.x=x; q.y=y; q.z=z; q.d=d; L.push(q); } }
  L.sort(winFar); const M=W.mesh.instanceMatrix.array, Q=W.mesh.geometry.attributes.win.array, n=L.length;
  for(let i=0;i<n;i++){ const q=L[i], o=q.o, a=q.h.ry+(o.f===0?0:o.f===1?Math.PI:o.f===2?-Math.PI/2:Math.PI/2), ca=Math.cos(a), sa=Math.sin(a), hw=o.w/2+0.06, hh=o.h/2+0.06, j=i*16; M[j]=ca*hw; M[j+1]=0; M[j+2]=-sa*hw; M[j+3]=0; M[j+4]=0; M[j+5]=hh; M[j+6]=0; M[j+7]=0; M[j+8]=sa; M[j+9]=0; M[j+10]=ca; M[j+11]=0; M[j+12]=q.x; M[j+13]=q.y; M[j+14]=q.z; M[j+15]=1;
    Q[i*4]=hw; Q[i*4+1]=hh; Q[i*4+2]=(q.h.hid*7+q.i*3)%97; Q[i*4+3]=0; }
  W.n=W.mesh.count=n; W.mesh.visible=n>0; if(n){ imSend(W.mesh.instanceMatrix,n); imSend(W.mesh.geometry.attributes.win,n); } }
// ---- looking in ----
// a home's openings (windows, the door, a shop's front) turned toward a point, the point in the home's own frame
function winEyes(h,P){ const cs=Math.cos(h.ry), sn=Math.sin(h.ry), dx=P.x-h.x, dz=P.z-h.z, E={h,x:dx*cs-dz*sn,y:P.y-h.y,z:dx*sn+dz*cs,L:[]}, W=homeWins(h);
  const add=(l,ax,at,out,s)=>{ if(l&&((ax?E.z:E.x)-at)*out>0.02) for(const o of l) E.L.push({ax,at,c:o.c,w:o.w/2,b:o.b,t:o.t,s,o}); }, a=(q,W2,D2,s)=>{ add(q[0],true,D2-HT/2,1,s); add(q[1],true,-D2+HT/2,-1,s); add(q[2],false,-W2+HT/2,-1,s); add(q[3],false,W2-HT/2,1,s); };
  a([W.front,W.back,W.left,W.right],h.w/2,h.d/2,0); const j=homeJet(h); for(let s=1;s<4;s++) if(W.up[s]) a(W.up[s],h.w/2+j,h.d/2+j,s); return E; }
// does something r wide and 2·hy tall about (x,y,z) of the home's frame, on floor s, show through one of them?
function winSeen(E,x,y,z,r,hy,s){ for(const q of E.L){ if(q.s!==s) continue; const n=q.ax?E.z:E.x, t=(q.at-n)/(((q.ax?z:x)-n)||1e-6); if(!(t>0&&t<1)) continue; const u=(q.ax?E.x:E.z)+((q.ax?x:z)-(q.ax?E.x:E.z))*t, v=E.y+(y-E.y)*t; if(Math.abs(u-q.c)<q.w+r*t+0.08&&v>q.b-hy*t-0.08&&v<q.t+hy*t+0.08) return true; } return false; }
// ---- being seen ----
// a home's outer wall, where the line from (x0,y0,z0) to (x1,y1,z1) meets it at (px,pz): is there an opening just there?
function winThrough(h,x0,y0,z0,x1,y1,z1,px,pz){ const cs=Math.cos(h.ry), sn=Math.sin(h.ry), X=(x,z)=>(x-h.x)*cs-(z-h.z)*sn, Z=(x,z)=>(x-h.x)*sn+(z-h.z)*cs, j=homeJet(h), W=homeWins(h), lx=X(px,pz), lz=Z(px,pz), a=X(x0,z0), b=Z(x0,z0), c=X(x1,z1), d=Z(x1,z1);
  for(let s=0;s<4;s++){ const q=s?W.up[s]:[W.front,W.back,W.left,W.right]; if(!q) continue; const W2=h.w/2+(s?j:0), D2=h.d/2+(s?j:0);
    for(let f=0;f<4;f++){ const ax=f<2, at=(f===0?D2:f===1?-D2:f===2?-W2:W2)*1, m=at-Math.sign(at)*HT/2; if(Math.abs((ax?lz:lx)-m)>HT/2+0.2) continue; const n0=ax?b:a, n1=ax?d:c, t=(m-n0)/((n1-n0)||1e-6); if(!(t>=0&&t<=1)) continue; const u=ax?a+(c-a)*t:b+(d-b)*t, y=y0+(y1-y0)*t-h.y;
      for(const o of q[f]||[]) if(Math.abs(u-o.c)<o.w/2-0.03&&y>o.b+0.02&&y<o.t-0.02) return true; } }
  return false; }
const homeUnder=(x,z,g)=>{ const c=CITIES.length?cityOf(x,z,2):null; if(c) for(const h of c.houses) if(h.kind==='house'&&Math.abs(h.x-x)+Math.abs(h.z-z)<(h.w+h.d)*0.75+1&&insideBox(x,z,h.x,h.z,h.ry,h.w/2+g,h.d/2+g)) return h; return null; };
// is this spot in this home, its workshop wing counted
const inHome=(h,x,z)=>{ if(insideBox(x,z,h.x,h.z,h.ry,h.w/2-0.1,h.d/2-0.1)) return true; if(!h.wing) return false; const W=wingOf(h), q=rotL(h.x,h.z,h.ry,(W.x0+W.x1)/2,(W.z0+W.z1)/2); return insideBox(x,z,q[0],q[1],h.ry,(W.x1-W.x0)/2-0.1,(W.z1-W.z0)/2-0.1); };
// no wall between two points: as wallBetween, but a home's walls let a line by at its windows and its open door
function sightClear(x0,y0,z0,x1,y1,z1){ const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/0.3); for(let i=1;i<n;i++){ const t=i/n, x=x0+(x1-x0)*t, z=z0+(z1-z0)*t, y=y0+(y1-y0)*t, L=cityColsAt(x,z); if(!L) continue; let h;
    for(const w of L) if((w.lo===undefined||y>w.lo)&&(w.hi===undefined||y<w.hi)&&!(w.gate&&w.open)&&colHit(w,x,z,0.02)){ if(h===undefined) h=homeUnder(x,z,0.3); if(!h||!winThrough(h,x0,y0,z0,x1,y1,z1,x,z)) return false; } } return true; }
