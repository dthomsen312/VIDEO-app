// ================= everyone a real figure, near and far (edits154) =================
// (the owner, 27 December: "a lot of these things look very fake and plastic" ... "A vibrant and almost real sense of
// community") The twelve people nearest you wear the artist's figures (`pplLend`); everyone else was a jointed mannequin, and
// past 34 m a doll. Now they are the artist's people too, a body drawn in one go however many wear it (`CROWD`):
// - three shapes a body: up close the slimmed body with its own pictures (PEOPLE_LOD), then 1400 and 520 triangles
//   with a small picture of their own (art/crowd.json, crowd.webp; art-tools/crowd/), each where its error is under a pixel;
// - the artist's motions worked out once, a row of numbers for each 24th of a second of every clip (`crowdMoves`), read by the
//   graphics card for each corner, so nobody is posed bone by bone; a change of motion blends two rows for a fifth of a second;
// - for each person their place, turn, row, colours and a few marks, written afresh each frame (`crowdAdd`, `crowdSend`);
// - what they carry goes with the gear of the nearest (`crowdThings`, GEAR), their shadows in one draw a body.
// Without it (an old graphics card, the art not come) everyone is drawn as before.
const CROWD={on:true,ok:false,warm:false,f:0,n:0,img:null,shapes:null,tex:null,wait:0,sk:{},set:{},shadow:[],list:[],px:[50,18],N:24,near:18,vp:0,fr:new THREE.Frustum(),m4:new THREE.Matrix4(),sp:new THREE.Sphere(new THREE.Vector3(),1.3)};
const CROWD_SK={peasant_m:'peasant_m',soldier_m:'peasant_m',peasant_f:'peasant_f'};   // (the men's bodies share one skeleton)
function crowdLoad(pic){ return Promise.all([pic('crowd.webp').then(b=>{ CROWD.img=b; }),artGet('crowd.json',r=>r.json()).then(j=>{ CROWD.shapes=j; })]); }

// ---- the motions ----
// matrices here are the upper three rows of four, a row after a row: just what the graphics card reads, a bone in three dots
function m34(o,oi,a,ai,b,bi){ for(let r=0;r<12;r+=4){ const x=a[ai+r], y=a[ai+r+1], z=a[ai+r+2]; for(let c=0;c<4;c++) o[oi+r+c]=x*b[bi+c]+y*b[bi+4+c]+z*b[bi+8+c]; o[oi+r+3]+=a[ai+r+3]; } }
function m34Of(M,o,oi){ const e=M.elements; for(let r=0;r<3;r++) for(let c=0;c<4;c++) o[oi+r*4+c]=e[c*4+r]; }
function m34To(M,a,ai){ return M.set(a[ai],a[ai+1],a[ai+2],a[ai+3],a[ai+4],a[ai+5],a[ai+6],a[ai+7],a[ai+8],a[ai+9],a[ai+10],a[ai+11],0,0,0,1); }
// every clip a row a 24th of a second (two to four times as many where a leg or an arm swings fast: two rows are blended
// straight, and between two frames of a blow the sword arm comes half round): each bone's place and turn from the body as made (its world times its bind undone)
// (a gait held another way, `Walk_Loop~spear` (parts/arms.js), as its own; standing at the ready half as many, it hardly moves)
const CROWD_FAST={Sword_Regular_A:4,TreeChopping_Loop:3,ClimbUp_1m:3,Sprint_Loop:3,Jog_Fwd_Loop:2,Spear_Hit:3,Bow_Shot:2}, cwFast=n=>{ const b=armGait(n); return CROWD_FAST[b]||(b!==n&&b==='Idle_Loop'?0.5:1); };
function crowdMoves(key){
  const B=PEOPLE.bodies[key], nb=B.names.length, clip={}, held=n=>n.indexOf('~')>0, all=Object.keys(PEOPLE.clips), len=L=>L.reduce((a,n)=>a+Math.ceil(PEOPLE.clips[n].duration*24)*cwFast(n)+2,0); let rows=0;
  // (arms are borne by men; a graphics card that takes no picture so tall does without the ways of holding them)
  const names=key==='peasant_m'&&len(all)<=renderer.capabilities.maxTextureSize?all:all.filter(n=>!held(n));
  for(const n of names){ const c=PEOPLE.clips[n], x=cwFast(n); let nf=1; for(const t of c.tracks) nf=Math.max(nf,t.times.length); clip[n]={s:rows,n:(nf-1)*x+1,x,r:24*x,d:c.duration}; rows+=clip[n].n; }
  const D=new Float32Array(rows*nb*12), W=new Float64Array(nb*12), L=new Float64Array(12), I=new Float64Array(nb*12), P=new Float64Array(12), Q=new Float64Array(4), T=new Float64Array(3), rest=B.rest;
  B.ibm.forEach((m,i)=>m34Of(m,I,i*12));
  for(const n in clip){ const C=clip[n], turn=[], move=[]; for(const t of PEOPLE.clips[n].tracks){ const k=t.name.lastIndexOf('.'), b=B.idx[t.name.slice(0,k)]; if(b!==undefined) (t.name.slice(k+1)==='position'?move:turn)[b]=t.values; }
    for(let f=0;f<C.n;f++){ const at=(C.s+f)*nb*12, f0=Math.floor(f/C.x), fk=f/C.x-f0;
      for(let b=0;b<nb;b++){ const r=rest[b]; let q=turn[b], p=move[b], qi=q?Math.min(f0,q.length/4-1)*4:0, pi=p?Math.min(f0,p.length/3-1)*3:0;
        if(fk>0){ if(q&&qi+4<q.length){ THREE.Quaternion.slerpFlat(Q,0,q,qi,q,qi+4,fk); q=Q; qi=0; } if(p&&pi+3<p.length){ for(let c=0;c<3;c++) T[c]=p[pi+c]*(1-fk)+p[pi+3+c]*fk; p=T; pi=0; } }
        const x=q?q[qi]:r[3], y=q?q[qi+1]:r[4], z=q?q[qi+2]:r[5], w=q?q[qi+3]:r[6], sx=r[7], sy=r[8], sz=r[9], xx=2*x*x, yy=2*y*y, zz=2*z*z, xy=2*x*y, xz=2*x*z, yz=2*y*z, wx=2*w*x, wy=2*w*y, wz=2*w*z;
        L[0]=(1-yy-zz)*sx; L[1]=(xy-wz)*sy; L[2]=(xz+wy)*sz; L[3]=p?p[pi]:r[0]; L[4]=(xy+wz)*sx; L[5]=(1-xx-zz)*sy; L[6]=(yz-wx)*sz; L[7]=p?p[pi+1]:r[1]; L[8]=(xz-wy)*sx; L[9]=(yz+wx)*sy; L[10]=(1-xx-yy)*sz; L[11]=p?p[pi+2]:r[2];
        if(B.par[b]>=0) m34(W,b*12,W,B.par[b]*12,L,0); else W.set(L,b*12);
        m34(P,0,W,b*12,I,b*12); D.set(P,at+b*12); } } }
  const tex=new THREE.DataTexture(D,nb*3,rows,THREE.RGBAFormat,THREE.FloatType); tex.minFilter=tex.magFilter=THREE.NearestFilter; tex.generateMipmaps=false; tex.needsUpdate=true;
  const bind=B.ibm.map(m=>m.clone().invert()), S={key,B,nb,clip,data:D,tex,bind,hold:{}};
  // where the things they carry hang: the hands' own frame (pplHands) seen from the body as made, so a row's matrix brings it along
  const q=new THREE.Quaternion(), v=new THREE.Vector3(), s=new THREE.Vector3(), one=new THREE.Vector3(1,1,1);
  for(const [k,n] of [['handR','hand_r'],['handL','hand_l'],['spine','spine_01'],['head','Head']]){ const b=B.idx[n]; crowdJoint(S,'Idle_Loop',0,b,CROWD.m4); CROWD.m4.decompose(v,q,s);
    const M=new THREE.Matrix4().compose(v.set(0,k[0]==='h'&&k!=='head'?0.085:0,k[0]==='h'&&k!=='head'?0.02:0),q.invert(),one); S.hold[k]={b,M:M.premultiply(bind[b])}; }
  return S; }
// a bone's matrix between two rows
const _cwA=new Float64Array(12);
function crowdBone(S,a,b,k,bone,M){ const D=S.data, i=(a*S.nb+bone)*12, j=(b*S.nb+bone)*12; for(let q=0;q<12;q++) _cwA[q]=D[i+q]*(1-k)+D[j+q]*k; return m34To(M,_cwA,0); }
// (a joint of someone standing at the origin, `t` seconds into a clip)
function crowdJoint(S,clip,t,bone,M){ if(typeof S==='string') S=CROWD.sk[S]; const C=S.clip[clip], f=Math.min(C.n-1,Math.max(0,t*C.r)), a=Math.floor(f); return crowdBone(S,C.s+a,C.s+Math.min(C.n-1,a+1),f-a,bone,M).multiply(S.bind[bone]); }

// ---- the shapes and how they are drawn ----
const CROWD_VS=`attribute vec4 iPos;
attribute vec4 iTurn;
attribute vec4 iRow;
attribute vec4 iCoat;
attribute vec4 iSkin;
attribute vec4 iHair;
attribute float ppart;
attribute vec4 skinIndex;
attribute vec4 skinWeight;
uniform highp sampler2D uRows;
uniform vec4 uPart[8];
uniform vec3 uBase[8];
uniform vec2 uAlt;
varying vec2 vCwUv;
flat varying vec3 vCwTint;
flat varying vec3 vCwMark;
vec3 cwTurn(vec4 q,vec3 v){ return v+2.0*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void cwPose(inout vec3 p,inout vec3 n){ vec4 q=vec4(p,1.0); vec3 P=vec3(0.0),N=vec3(0.0); int ra=int(iRow.x+0.5),rb=int(iRow.y+0.5);
  for(int i=0;i<4;i++){ float w=skinWeight[i]; if(w<=0.0) continue; int b=int(skinIndex[i]+0.5)*3;
    vec4 x=texelFetch(uRows,ivec2(b,ra),0),y=texelFetch(uRows,ivec2(b+1,ra),0),z=texelFetch(uRows,ivec2(b+2,ra),0);
    if(iRow.z>0.0){ x=mix(x,texelFetch(uRows,ivec2(b,rb),0),iRow.z); y=mix(y,texelFetch(uRows,ivec2(b+1,rb),0),iRow.z); z=mix(z,texelFetch(uRows,ivec2(b+2,rb),0),iRow.z); }
    P+=w*vec3(dot(x,q),dot(y,q),dot(z,q)); N+=w*vec3(dot(x.xyz,n),dot(y.xyz,n),dot(z.xyz,n)); }
  int k=int(ppart+0.5); if(uPart[k].z>2.5&&iHair.w>0.5) P=vec3(0.0,1.6,0.0);   // (the hair tucked away under a helm: its corners all in one place)
  p=iPos.xyz+cwTurn(iTurn,P*iPos.w); n=cwTurn(iTurn,normalize(N)); }
`, CROWD_LOOK=`{ int k=int(ppart+0.5); vec4 c=uPart[k]; float al=iRow.w; vCwUv=uv+uAlt*al; vCwTint=c.z<0.5?uBase[k]:c.z<1.5?iCoat.rgb:c.z<2.5?iSkin.rgb:iHair.rgb; vCwMark=vec3(al>0.5?c.y:c.x,iCoat.w,iSkin.w); }`;
function crowdMat(S,sh){ const m=toonMat({side:THREE.DoubleSide,shadowSide:THREE.BackSide}); m.customProgramCacheKey=()=>'crowd';
  m.onBeforeCompile=s=>{ clayShader(s); roomShader(s); Object.assign(s.uniforms,{uRows:{value:S.tex},uArr:{value:sh.tex},uPart:{value:sh.part},uBase:{value:sh.base},uAlt:{value:sh.alt}});
    s.vertexShader=CROWD_VS+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 cwP=position,objectNormal=normal; cwPose(cwP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=cwP;\n'+CROWD_LOOK);
    s.fragmentShader='precision highp sampler2DArray;\nuniform sampler2DArray uArr;\nvarying vec2 vCwUv;\nflat varying vec3 vCwTint;\nflat varying vec3 vCwMark;\n'+pplPlain(s.fragmentShader)
      .replace('#include <map_fragment>','{ vec4 tc=texture(uArr,vec3(vCwUv,max(vCwMark.x,0.0))); if(vCwMark.x<0.0) tc=vec4(1.0); diffuseColor.rgb*=vCwTint*tc.rgb; diffuseColor.a=vCwMark.z; }')
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','outgoingLight=mix(outgoingLight,vec3(1.0),vCwMark.y); gl_FragColor = vec4( outgoingLight, diffuseColor.a );'); };
  return m; }
function crowdDepth(S,sh){ const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}); m.customProgramCacheKey=()=>'crowdDepth';
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,{uRows:{value:S.tex},uPart:{value:sh.part},uBase:{value:sh.base},uAlt:{value:sh.alt}});
    s.vertexShader=CROWD_VS+s.vertexShader.replace('#include <begin_vertex>','vec3 cwP=position,cwN=normal; cwPose(cwP,cwN); vec3 transformed=cwP;'); };
  return m; }
// under the roof of the home you are in, people and what they carry stand in the room's light, as its walls and its furniture
// do (cutShader, furnShader): no cloud's shadow, three fifths of the open sky, and the room's own warmth
function roomShader(sh){ sh.uniforms.uCut=SEE.cut; sh.uniforms.uHouse=SEE.house; sh.uniforms.uHouseH=SEE.houseH; sh.uniforms.uWing=SEE.wing; sh.uniforms.uFill=SEE.fill;
  sh.fragmentShader='uniform float uCut;\nuniform vec4 uHouse;\nuniform vec2 uHouseH;\nuniform vec4 uWing;\nuniform vec3 uFill;\nfloat rmIn=0.0;\n'+sh.fragmentShader
    .replace('void main() {','void main() {\nif(uCut>0.5){ vec2 dl=vClayP.xz-uHouse.xy, hl=vec2(dl.x*uHouse.z-dl.y*uHouse.w,dl.x*uHouse.w+dl.y*uHouse.z), he=abs(hl)-uHouseH, we=abs(hl-uWing.xy)-uWing.zw; if(max(he.x,he.y)<-0.1||(uWing.z>0.0&&max(we.x,we.y)<-0.1)){ rmIn=1.0; clayIndoor=1.0; } }')
    .replace('#include <lights_fragment_end>','irradiance*=mix(1.0,vClayN.y>0.75?0.8:0.62,rmIn);\n#include <lights_fragment_end>')
    .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','outgoingLight+=diffuseColor.rgb*uFill*rmIn;\n gl_FragColor = vec4( outgoingLight, diffuseColor.a );'); }
// (the clay's mottling is laid out in the world: on someone walking it crawled over their clothes and face)
function pplPlain(f){ return f.replace('if(vSurf<0.5){ float pv=','if(false){ float pv='); }
// a shape's corners for the graphics card, with room for `cap` people
function crowdSet(S,body,geo,sh,cap,shadow){
  const g=new THREE.InstancedBufferGeometry(); for(const k of ['position','normal','uv','skinIndex','skinWeight','ppart']) g.setAttribute(k,geo.attributes[k]); g.setIndex(geo.index);
  const a=new Float32Array(cap*CROWD.N), ib=new THREE.InstancedInterleavedBuffer(a,CROWD.N); ib.setUsage(THREE.DynamicDrawUsage);
  ['iPos','iTurn','iRow','iCoat','iSkin','iHair'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(ib,4,i*4)));
  g.instanceCount=0; g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
  const mesh=new THREE.Mesh(g,crowdMat(S,sh)); mesh.frustumCulled=false; mesh.matrixAutoUpdate=false; mesh.receiveShadow=true; mesh.castShadow=!!shadow; mesh.visible=false; mesh.userData.crowd=true;
  if(shadow) mesh.customDepthMaterial=crowdDepth(S,sh);
  scene.add(mesh); return {body,S,mesh,g,ib,a,cap,n:0}; }
function crowdFar(B,q){ const b64=(s,T)=>pplB64(s,T), v=b64(q.v,Uint16Array), u=b64(q.u,Uint16Array), n=q.n, G=B.geo.attributes, g=new THREE.BufferGeometry();
  const take=(k,T,w,norm)=>{ const s=G[k].array, o=new T(n*w); for(let i=0;i<n;i++) for(let c=0;c<w;c++) o[i*w+c]=s[v[i]*w+c]; g.setAttribute(k,new THREE.BufferAttribute(o,w,norm)); };
  take('position',Float32Array,3); if(q.m) g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(b64(q.m,Int8Array),x=>x/127),3)); else take('normal',Float32Array,3);   // (a plain shape's corners look the way all of the body near them does)
  take('skinIndex',Uint8Array,4); take('skinWeight',Uint8Array,4,true);
  const uv=new Float32Array(n*2); for(let i=0;i<n*2;i++) uv[i]=u[i]/65535; g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); g.setAttribute('ppart',new THREE.BufferAttribute(b64(q.p,Uint8Array),1)); g.setIndex(new THREE.BufferAttribute(b64(q.x,Uint16Array),1)); return g; }
// all of it made ready, behind the loading card, once the people's pictures are layers of one (pplArrBuild)
function crowdInit(){ const C=CROWD; if(C.ok||!C.on||!C.img||!C.shapes||!pplArrBuild()) return C.ok;
  { const S=512, d=new Uint8Array(S*S*8), cv=document.createElement('canvas'); cv.width=cv.height=S; const g=cv.getContext('2d',{willReadFrequently:true});
    for(let i=0;i<2;i++){ g.clearRect(0,0,S,S); g.drawImage(C.img,S*i,0,S,S,0,0,S,S); d.set(g.getImageData(0,0,S,S).data,i*S*S*4); }
    const A=C.tex=new THREE.DataTexture2DArray(d,S,S,2); A.format=THREE.RGBAFormat; A.type=THREE.UnsignedByteType; A.minFilter=THREE.LinearMipmapLinearFilter; A.magFilter=THREE.LinearFilter; A.generateMipmaps=true; A.wrapS=A.wrapT=THREE.ClampToEdgeWrapping; A.anisotropy=anisoK; A.needsUpdate=true; A.onUpdate=()=>{ A.image.data=null; }; }
  for(const k of new Set(Object.values(CROWD_SK))) C.sk[k]=crowdMoves(k);
  for(const body in CROWD_SK){ const B=PEOPLE.bodies[body], S=C.sk[CROWD_SK[body]], Q=C.shapes[body]; if(!B||!Q||B.noArr||!B.lod||B.lod.length<2) return false;
    const coat=body==='soldier_m'?/Ranger/:/Ranger|Peasant/, kind=k=>coat.test(k)?1:/Hair/.test(k)?3:/Regular_|Superhero_/.test(k)?2:0;
    const base=[], part=(lay)=>{ const o=[]; for(let i=0;i<8;i++){ const g=B.groups[i]; const [a,b]=g?lay(i):[0,0]; o.push(new THREE.Vector4(a,b,g?kind(g.k):0,0)); } return o; };
    for(let i=0;i<8;i++) base.push(new THREE.Color(B.groups[i]&&B.groups[i].tint||'#ffffff'));
    const L=t=>{ const l=t?PPLA.layer.get(t):undefined; return l===undefined?-1:l; }, e={body,L:[]};
    e.L.push(crowdSet(S,body,B.lod[1],{tex:PPLA.tex,part:part(i=>[L(B.texs[i]),L(B.alt[i]||B.texs[i])]),base,alt:new THREE.Vector2(0,0)},128));
    Q.forEach((q,i)=>{ const at=q.a||[0,0,q.l]; e.L.push(crowdSet(S,body,crowdFar(B,q),{tex:C.tex,part:part(()=>[q.l,at[2]]),base,alt:new THREE.Vector2(at[0],at[1])},i?1200:512)); });
    e.sh=crowdSet(S,body,e.L[1].g,{tex:C.tex,part:part(()=>[0,0]),base,alt:new THREE.Vector2(0,0)},700,true); C.shadow.push(e.sh); C.set[body]=e; }
  C.img=C.shapes=null; return C.ok=true; }

// ---- who, where, doing what ----
// what someone is doing, as animModel tells it for the nearest: the clip and how fast it runs, by how fast they really go
const CW_G={c:'Idle_Loop',ts:1,work:null};
function crowdWant(m,spd){ const R=m.rig, o=CW_G; o.c='Idle_Loop'; o.ts=1; const j=m.working&&m.job&&m.job.type, work=o.work=j==='farm'?'Farm_Harvest':j==='lumber'||j==='mine'?'TreeChopping_Loop':null;
  if(R.sitting) o.c='Sitting_Idle_Loop';
  else if(m.onLad&&m.onLad.k){ o.c='ClimbUp_1m'; o.ts=m.moving?1.333:0; }
  else if(work&&!(m.moving&&spd>0.35)) o.c=work;
  else if(m.moving&&spd>0.35){ let g=PPL_GAIT[0]; if(spd>2.6) g=PPL_GAIT[1]; if(spd>4.2||(m.speedNow||0)>4) g=PPL_GAIT[2]; o.c=g[0]; o.ts=clamp(spd/g[1],0.6,1.9); }
  return o; }
const crowdOne=m=>m.cw||(m.cw={clip:null,t:0,prev:null,pt:0,w:0,spd:0,lx:undefined,lz:0,sw:0,st:-1,sk:0,hit:'Sword_Regular_A',tip:0,L:1,f:-9,sf:-9,S:null,a:0,b:0,k:0,e:null,i:0});
function crowdStep(m,dt){ const R=m.rig, C=CROWD, W=crowdOne(m);
  const x=R.g.position.x, z=R.g.position.z; if(W.lx!==undefined&&C.f-W.sf<3&&dt>0){ const v=Math.hypot(x-W.lx,z-W.lz)/dt; W.spd=lerp(W.spd,Math.min(v,12),Math.min(1,dt*4)); } W.lx=x; W.lz=z; W.sf=C.f;
  const want=crowdWant(m,W.spd), S=C.sk[CROWD_SK[(R.pl||pplAdopt(m)).key]], held=armWant(want.c,m,dt); W.S=S; if(S.clip[held]) want.c=held;
  if(want.c!==W.clip){ const on=armGait(W.clip)===armGait(want.c); if(W.clip){ W.prev=W.clip; W.pt=W.t; W.w=1; } W.clip=want.c; W.t=on?W.pt:W.prev?0:(m.id||0)*0.37%S.clip[want.c].d; }   // (nobody in step with their neighbour)
  const c=S.clip[W.clip]; W.t+=dt*want.ts; if(W.t>=c.d) W.t%=c.d; if(W.w>0){ W.w-=dt*5; W.pt=(W.pt+dt)%S.clip[W.prev].d; if(W.w<=0){ W.w=0; W.prev=null; } }
  if(m.swing>0&&!(W.sw>0)&&!(want.work&&W.clip===want.work)){ W.st=0; const h=armHit(m); W.hit=S.clip[h]?h:'Sword_Regular_A'; } W.sw=m.swing; const hit=S.clip[W.hit];
  if(W.st>=0){ W.st+=dt*hit.d/(ARM_SPAN[W.hit]||0.4); if(W.st<hit.d) W.sk=Math.min(1,W.sk+dt*14); else { W.sk-=dt*7; if(W.sk<=0){ W.sk=0; W.st=-1; } } }
  const tip=m.onLad&&m.onLad.k&&m.onLad.ln||0; W.tip=lerp(W.tip,tip,Math.min(1,dt*9)); if(!tip&&Math.abs(W.tip)<0.003) W.tip=0;
  // the two rows and how much of the second
  const row=(c,t)=>c.s+Math.min(c.n-1,Math.round(t*c.r)); let a=0, b=0, k=0;
  if(W.st>=0&&W.sk>0){ a=row(c,W.t); b=row(hit,Math.min(W.st,hit.d)); k=W.sk; } else if(W.w>0){ a=row(S.clip[W.prev],W.pt); b=row(c,W.t); k=1-W.w; }
  else { const f=Math.min(c.n-1,W.t*c.r), i=Math.floor(f); a=c.s+i; b=c.s+Math.min(c.n-1,i+1); k=f-i; }
  W.a=a; W.b=b; W.k=k; return W; }
// lent a figure of their own, or giving it back, they go on from where they were in their stride
function crowdGive(M,m){ const W=m.cw, C=CROWD; if(!C.ok||!W||!W.clip||C.f-W.sf>3) return; M.mixer.stopAllAction(); M.prev=M.shot=null; M.prevW=M.shotW=M.land=0;
  const run=(n,t)=>{ const a=M.acts[n]||(M.acts[n]=M.mixer.clipAction(PEOPLE.clips[n])); a.reset(); a.play(); a.time=t; return a; };
  M.baseA=run(W.clip,W.t); M.base=W.clip; M.spd=W.spd; if(W.prev&&W.w>0){ M.prev=run(W.prev,W.pt); M.prevW=W.w; }
  if(W.st>=0){ const n=W.hit, d=PEOPLE.clips[n].duration, a=run(n,Math.min(W.st,d)); a.setLoop(THREE.LoopOnce,1); a.clampWhenFinished=true; a.timeScale=d/(ARM_SPAN[n]||0.4); M.shot=a; M.shotW=W.sk; M.sw=m.swing; } }
function crowdBack(M,m){ if(!CROWD.ok||!M.base||!M.baseA||!m.rig) return; const W=crowdOne(m), p=m.rig.g.position; W.clip=M.base; W.t=M.baseA.time; W.spd=M.spd; W.lx=p.x; W.lz=p.z; W.sf=CROWD.f; W.sw=m.swing; W.L=0;
  W.prev=M.prev&&M.prevW>0?M.prev.getClip().name:null; W.pt=W.prev?M.prev.time:0; W.w=W.prev?M.prevW:0;
  const s=M.shot&&M.shotW>0?M.shot.getClip().name:null, on=s&&/^(Sword|Spear|Bow)/.test(s); W.st=on?M.shot.time:-1; W.sk=on?M.shotW:0; if(on) W.hit=s; }
// (someone who starts before the art has come, or before the people's pictures are read, gets the crowd as soon as it is there)
function crowdBegin(){ const C=CROWD; if(!C.ok&&C.on&&C.img&&C.shapes&&--C.wait<=0){ C.wait=20; try{ crowdInit(); }catch(e){ C.on=false; console.error(e); } }
  if(!C.ok||!C.on) return false; C.f++; C.n=0; C.list.length=0; for(const k in C.set){ const e=C.set[k]; for(const q of e.L) q.n=0; e.sh.n=0; }
  C.vp=(POST.on&&POST.H?POST.H:renderer.domElement.height)*camera.zoom/(2*Math.tan(camera.fov*Math.PI/360));
  return true; }
function crowdPut(e,m,W,L){ if(e.n>=e.cap) return false; const a=e.a, i=e.n*CROWD.N, p=m.rig.g.position, f=m.rig.g.rotation.y/2, t=W.tip/2, cy=Math.cos(f), sy=Math.sin(f), cx=Math.cos(t), sx=Math.sin(t);
  a[i]=p.x; a[i+1]=p.y; a[i+2]=p.z; a[i+3]=L.sc; a[i+4]=cy*sx; a[i+5]=sy*cx; a[i+6]=-sy*sx; a[i+7]=cy*cx; a[i+8]=W.a; a[i+9]=W.b; a[i+10]=W.k; a[i+11]=L.alt?1:0;
  a[i+12]=L.coat.r; a[i+13]=L.coat.g; a[i+14]=L.coat.b; a[i+15]=m.hurt>0?1:0; a[i+16]=L.skinT.r; a[i+17]=L.skinT.g; a[i+18]=L.skinT.b; a[i+19]=m.moving||m.swing>0||W.w>0||W.st>=0?0:1; a[i+20]=L.hairT.r; a[i+21]=L.hairT.g; a[i+22]=L.hairT.b; a[i+23]=L.helm||L.hood?1:0;
  e.n++; return true; }
// one person, where their own figure was put this frame: into the picture if they are in view, at the simplest shape whose
// error is under a pixel there (a twentieth of leeway, so one at the edge does not flicker), and into the shadow picture if they cast one
function crowdAdd(m,dt){ const C=CROWD, R=m.rig, L=R.pl||pplAdopt(m), E=C.set[L.key]; if(!E) return false; const W=crowdStep(m,dt), p=R.g.position, cp=camera.position;
  const dx=p.x-cp.x, dy=p.y+1.1-cp.y, dz=p.z-cp.z, d=Math.sqrt(dx*dx+dy*dy+dz*dz); W.f=-9; C.sp.center.set(p.x,p.y+1,p.z);
  if(d>1.35&&frustum.intersectsSphere(C.sp)){ const px=C.vp/d, a=px<C.px[0]?px<C.px[1]?2:1:0; let l=W.L; if(a>l) l=px<C.px[a-1]*0.95?a:Math.max(l,a-1); else if(a<l) l=px>C.px[a]*1.05?a:Math.min(l,a+1); W.L=l;
    for(let q=l;q<3;q++) if(crowdPut(E.L[q],m,W,L)){ W.f=C.f; W.e=E.L[q]; W.i=E.L[q].n-1; C.n++; break; } }
  if(R.sh!==false) crowdPut(E.sh,m,W,L); else if(W.f!==C.f) return true;
  C.list.push(m); return true; }
function crowdSend(){ const C=CROWD, one=e=>{ if(C.warm&&!e.n){ e.a.fill(0,0,C.N); e.a[7]=1; e.n=1; }   // (behind the loading card every shape is drawn once, of someone no size at all: its shaders and pictures are ready)
     e.g.instanceCount=e.n; if(e.n){ e.ib.updateRange.offset=0; e.ib.updateRange.count=e.n*C.N; e.ib.needsUpdate=true; } }; for(const k in C.set){ const e=C.set[k]; for(const q of e.L){ one(q); q.mesh.visible=q.n>0; } one(e.sh); } }
// (their shadows are drawn in the shadow picture alone, a body in one draw)
{ const SM=renderer.shadowMap, R4=SM.render; SM.render=function(l,s,c){ const S=CROWD.shadow; for(const e of S) if(e.n&&e.mesh.castShadow) e.mesh.visible=true; try{ return R4.call(this,l,s,c); } finally{ for(const e of S) e.mesh.visible=false; } }; }

// ---- what they carry ----
// (each thing with the shape it is drawn as, its place in the hand, and far off a plainer one)
const _cwP=new THREE.Matrix4(), _cwB=new THREE.Matrix4(), _cwH=new THREE.Matrix4(), _cwX=new THREE.Matrix4(), _cwQ=new THREE.Quaternion(), _cwS=new THREE.Vector3(), _cwT=new THREE.Matrix4(), CROWD_BOW=[];
function crowdLow(x){ const f=x.geometry.userData.low; if(!f) return x; const lo=new THREE.Mesh(f(),x.material); lo.castShadow=x.castShadow; lo.receiveShadow=x.receiveShadow; return lo; }
function crowdKit(m){ const G=pplGear(m), K=m.ck; if(K&&K.G===G&&K.tool===m.toolMesh) return K; const o={G,tool:m.toolMesh,L:[]};
  const add=(bone,x,q,up)=>{ const a=x.rotation.x; if(q.hang&&!up) x.quaternion.identity(); if(q.rest!==undefined&&!up) x.rotation.x=0; x.updateMatrix(); if(x.rotation.x!==a) x.rotation.x=a; const M=up?up.clone().multiply(x.matrix):x.matrix.clone(), k=gearKind(x); if(k) o.L.push({bone,x,k,M,lo:crowdLow(x),rest:q.rest,bow:q.bow,hang:q.hang}); else for(const c of x.children) add(bone,c,q,M); };
  for(const q of G) add(q.bone==='handL'||q.bone==='spine'||q.bone==='head'?q.bone:'handR',q.mesh,q); if(m.toolMesh) add('handR',m.toolMesh,m.toolMesh.userData); return m.ck=o; }
function crowdThings(){ const C=CROWD;
  for(const m of C.list){ const K=crowdKit(m); if(!K.L.length) continue; const W=m.cw, L=m.rig.pl, p=m.rig.g.position, f=m.rig.g.rotation.y/2, t=W.tip/2, cy=Math.cos(f), sy=Math.sin(f), cx=Math.cos(t), sx=Math.sin(t);
    _cwP.compose(p,_cwQ.set(cy*sx,sy*cx,-sy*sx,cy*cx),_cwS.set(L.sc,L.sc,L.sc)); let was=null;
    for(const q of K.L){ if(q.bone!==was){ was=q.bone; const H=W.S.hold[was]; crowdBone(W.S,W.a,W.b,W.k,H.b,_cwB).premultiply(_cwP).multiply(H.M).scale(_cwS.set(1/0.92,1/0.92,1/0.92)); }   // (what they carry is their size, as makeModelRig's hands have it)
      let B=_cwB; if(q.hang){ const h=_cwH.copy(_cwP).scale(_cwS).elements, b=_cwB.elements; h[12]=b[12]; h[13]=b[13]; h[14]=b[14]; B=_cwH; }   // (by its handle, straight down)
      _cwT.multiplyMatrices(B,q.M); if(q.rest!==undefined) _cwT.multiply(_cwX.makeRotationX(armMix(q.rest,W.clip,W.prev,W.w,W.st>=0?W.sk:0)));
      let x=q.x, lo=q.lo; if(q.bow){ const d=armDraw(W.clip,W.st>=0?W.hit:null,W.st), e=CROWD_BOW[d]||(CROWD_BOW[d]=(x=>[x,crowdLow(x)])(armMesh('bow'+d))); x=e[0]; lo=e[1]; }
      gearAdd(W.L>0?lo:x,q.k,_cwT); } } }
