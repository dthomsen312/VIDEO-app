// ================= horses (edits179) =================
// (the owner, 29 Dec: "I want the horses to have different colors and patterns as well. I want them to be way more intentional in the detail. So maybe find different
// assets and give them better rigs and skeleton models") A cob modelled and painted from photographs (Lyndon Daniels, CC0; made ready by art-tools/horse.py): its hide in
// three finenesses, bare or with its tack on; the motions are the old horse's carried over (gaitLend) and its own gaits (gaitMake). Its coat is worked out in the shader
// from its number (`hn`) and its place in COATS, the same on every page and near or far: one shader, a horse's own colours in its uniforms
const STEED={h:null,geo:null,far:null,tex:{value:null},G:null,mats:new Map(),pick:{k:'steed',s:1}};
const HWHITE='#dcd7cb';
// what horses of each of the six COATS are: how many in a hundred, coat, under side, legs and muzzle, mane; h: how high the dark goes up the legs, z: how dark the muzzle,
// d: dapples, t: how much is white in patches, s: spots (1 all over, .5 a white rump with them), r: white hairs through the coat (below 0: dark flecks)
const HLOOK=[
  [{w:52,a:'#513627',b:'#6b4b37',p:'#1b1512',m:'#161210',h:0.56,z:0.85},{w:20,a:'#968063',b:'#ad9a7b',p:'#2a211b',m:'#1e1915',h:0.54,z:0.8},{w:16,a:'#513627',b:'#634634',p:'#1b1512',m:'#161210',h:0.5,z:0.7,t:0.52},{w:12,a:'#5d4437',b:'#6d5547',p:'#1f1815',m:'#1b1613',h:0.6,z:0.8,r:0.55}],
  [{w:44,a:'#583a2b',b:'#6d4d3b',p:'#492f23',m:'#614334',h:0,z:0.35},{w:24,a:'#a08863',b:'#bba888',p:'#8a7253',m:'#dccfb4',h:0,z:0.45},{w:16,a:'#583a2b',b:'#694a39',p:'#492f23',m:'#664736',h:0,z:0.3,t:0.5},{w:16,a:'#3f2a20',b:'#50382c',p:'#38221a',m:'#533c2f',h:0,z:0.4}],
  [{w:60,a:'#211d1c',b:'#2c2624',p:'#161312',m:'#131111',h:0.5,z:0.4},{w:24,a:'#211d1c',b:'#2a2422',p:'#161312',m:'#131111',h:0.4,z:0.3,t:0.54},{w:16,a:'#3b3a3d',b:'#4a494c',p:'#171516',m:'#151314',h:0.62,z:0.7,r:0.6}],
  [{w:52,a:'#d6d1c6',b:'#c6bfb2',p:'#a39a8d',m:'#d3cdc0',h:0.2,z:0.75},{w:26,a:'#d2ccc0',b:'#c9c2b5',p:'#33291f',m:'#8d8478',h:0,z:0.5,s:1},{w:22,a:'#cfbf9f',b:'#dccfb4',p:'#b59f7e',m:'#e2d8c2',h:0,z:0.4}],
  [{w:58,a:'#9c9b98',b:'#a9a7a2',p:'#4b4949',m:'#6f6d6b',h:0.66,z:0.8,d:1},{w:22,a:'#67686b',b:'#77777a',p:'#2b2a2c',m:'#2e2c2d',h:0.66,z:0.8,d:0.6},{w:20,a:'#c4c0b7',b:'#bdb8ae',p:'#7d7770',m:'#b5b0a6',h:0.2,z:0.8,r:-0.8}],
  [{w:56,a:'#38281f',b:'#523c2e',p:'#15110f',m:'#120f0e',h:0.62,z:0.85},{w:22,a:'#412e23',b:'#523c2e',p:'#1b1512',m:'#1a1512',h:0.5,z:0.7,s:0.5},{w:22,a:'#271d18',b:'#443227',p:'#14110f',m:'#121010',h:0.5,z:0}]];
const HWOOL=[['#5a2e29','#b9a077'],['#2f3b49','#a9a391'],['#47482f','#a8874f'],['#6b5c49','#2c2723'],['#3f3029','#9a7d52'],['#4d3a40','#b3a68f']], HLEATH=['#6b4c39','#573b2d','#745a45','#44342c'];
// a horse's own number: rolled once with it, kept in saves and told to friends (a caravan's from its own number, which every page knows)
const horseNum=m=>m.hn!==undefined&&m.hn!==null?m.hn:(m.hn=Math.floor(gFr(m.kind==='caravan'||!m.roll?(m.id||0)*0.618034:m.roll)*65535));
function horseLook(coat,hn){ const ci=Math.max(0,COATS.indexOf(coat)); let s=(hn*2654435761+ci*40503+12345)>>>0; const rn=()=>{ s=(s+0x6D2B79F5)>>>0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  const L=HLOOK[ci]; let w=rn()*100, o=L[0]; for(const x of L){ if(w<x.w){ o=x; break; } w-=x.w; } const pale=ci===3, f=rn(), mark=pale?0:f<0.26?0:f<0.52?1:f<0.72?2:3, socks=[0,1,2,3].map(()=>{ const r=rn(), q=rn(); return pale?0:(r<(o.t?0.9:0.34)?(o.t?0.3:0.13)+q*q*0.26:0); }), g=0.93+rn()*0.14;
  return {o,ci,g,mark:o.t&&mark<2?3:mark,socks,sx:rn()*9+1,sy:rn()*9+1,wool:HWOOL[Math.floor(rn()*HWOOL.length)],lea:HLEATH[Math.floor(rn()*HLEATH.length)]}; }
const STEED_PARS=`
varying vec3 vR; varying vec2 vHu; varying float vHp;
uniform sampler2D tHide; uniform vec3 hA,hB,hP,hM,hL,hC1,hC2; uniform vec4 hS,hK,hZ; uniform vec2 hF;
vec3 hCell(vec2 p){ vec2 i=floor(p), f=p-i; float d=9.0, e=9.0, id=0.0; for(int a=-1;a<2;a++) for(int b=-1;b<2;b++){ vec2 g=vec2(float(a),float(b)), o=vec2(h21(i+g),h21(i+g+17.3)), r=g+o*0.8+0.1-f; float q=dot(r,r); if(q<d){ e=d; d=q; id=h21(i+g+5.1); } else if(q<e) e=q; } return vec3(sqrt(d),sqrt(e),id); }
void steedSurface(inout vec3 c){
  vec3 p=vR, nn=normalize(vClayN); if(!gl_FrontFacing) nn=-nn; sOn=1.0; sAO=1.0; sWN=nn; const vec3 WH=vec3(0.862,0.843,0.796);
  float px=max(length(dFdx(p)),length(dFdy(p))), fine=1.0-smoothstep(0.0016,0.006,px), n1=vnz(p.zy*5.0+p.x*2.0+hZ.xy*3.1), n2=vnz(p.zy*21.0+p.x*11.0+hZ.yx*2.3);
  float sk=p.z>0.0?(p.x>0.0?hS.z:hS.w):(p.x>0.0?hS.x:hS.y), sock=sk>0.01?1.0-smoothstep(sk-0.012,sk+0.014,p.y+(vnz(p.xz*24.0+hZ.xy)-0.5)*0.09):0.0;
  if(vHp<2.5&&(vHp<0.5||vHp>1.5)){
    float pic=texture2D(tHide,vHu).r*2.0, ang=atan(p.x,p.y-1.12); vec2 w=vec2(p.z,ang*0.36); vec3 C;
    float pat=0.0; if(hK.y>0.0) pat=vnz(vec2(w.x*1.9+hZ.x*7.0,w.y*2.1+hZ.y*5.0))*0.7+vnz(vec2(w.x*5.0+hZ.y*3.0,w.y*5.2+hZ.x*9.0))*0.3+(n2-0.5)*0.035;
    if(vHp<0.5){
      vec3 q0=p-vec3(0.0,1.735,1.13); float al=dot(q0,vec3(0.0,-0.859,0.512)), fr=dot(q0,vec3(0.0,0.512,0.859)), head=smoothstep(0.9,1.06,p.z)*smoothstep(1.16,1.3,p.y);
      float hy=p.z>0.0?hZ.w:hZ.w*1.2, lg=hZ.w>0.0?1.0-smoothstep(hy-0.17,hy+0.1,p.y+(n1-0.5)*0.13):0.0, body=(1.0-head)*(1.0-lg);
      C=mix(hA,hB,smoothstep(1.14,0.84,p.y)*(1.0-head*0.6)*0.85); C*=1.0-0.13*smoothstep(1.22,1.52,p.y)*(1.0-head); C*=0.95+0.1*n1;
      if(hK.x>0.0){ vec3 q=hCell(w*vec2(14.5,15.5)+n2*0.45); float on=hK.x*smoothstep(0.62,0.92,p.y)*(1.0-0.8*head)*mix(0.45,1.0,smoothstep(0.45,-0.25,p.z))*(0.7+0.6*n1); C=mix(C,C*mix(0.83,1.11,smoothstep(0.66,0.12,q.x)),clamp(on,0.0,1.0)); }
      if(hK.w>0.0) C=mix(C,WH*0.92,hK.w*(0.42+0.55*(mix(0.5,vnz(w*vec2(230.0,150.0)),fine)-0.5)+0.25*(n2-0.5))*body);
      C=mix(C,hP,lg); C=mix(C,hP*1.04,hF.x*max(smoothstep(0.35,0.47,al+(n2-0.5)*0.03)*head,smoothstep(1.83,1.9,p.y)*0.7)); C*=1.0-0.25*head*smoothstep(0.05,0.0,abs(length(q0.yz-vec2(-0.09,0.04))-0.02))*step(0.05,abs(p.x));
      if(hK.w<0.0){ vec3 q=hCell(w*vec2(58.0,60.0)); C=mix(C,vec3(0.36,0.25,0.19),smoothstep(0.24,0.15,q.x)*step(0.45,q.z)*0.8*mix(0.5,1.0,fine)); }
      if(hK.y>0.0){ float v=pat-0.3*head+0.34*smoothstep(0.86,0.5,p.y); C=mix(C,WH,smoothstep(-0.008,0.008,v-hK.y)); }
      if(hK.z>0.0){ float bl=hK.z>0.75?1.0:smoothstep(0.04,-0.16,p.z+(n1-0.5)*0.3+(n2-0.5)*0.08)*smoothstep(0.86,1.06,p.y+(n2-0.5)*0.1); vec3 q=hCell(w*vec2(10.5,11.5)+n2*0.3), k=hK.z>0.75?hP:hA; float sp=smoothstep(0.022,-0.022,q.x-(0.17+0.2*fract(q.z*7.3)))*step(0.24,q.z)*(1.0-0.7*head*step(hK.z,0.75)); if(hK.z<0.75) C=mix(C,WH,bl); C=mix(C,k,sp*bl); }
      C=mix(C,WH,sock);
      if(hF.y>0.5){ float ax=abs(p.x+(n2-0.5)*0.012), m; if(hF.y<1.5) m=1.0-smoothstep(0.024,0.032,length(vec2(p.x,(al-0.115)*0.75))+(n2-0.5)*0.02); else { float w1=hF.y<2.5?0.010+0.006*n2:mix(0.024,0.046,smoothstep(0.08,0.42,al)); m=(1.0-smoothstep(w1-0.004,w1+0.005,ax))*smoothstep(hF.y<2.5?0.07:0.045,hF.y<2.5?0.10:0.075,al)*(1.0-smoothstep(hF.y<2.5?0.30:0.47,hF.y<2.5?0.345:0.52,al)); } C=mix(C,WH,m*smoothstep(-0.03,0.0,fr)*head); }
      C*=mix(1.0,0.9+0.2*vnz(vec2(p.z*300.0+p.y*70.0,p.y*110.0-p.z*50.0)),fine); sRough=0.6; sSpec=0.042;
    } else { C=hM; float tip=p.z<-0.3?smoothstep(1.45,0.7,p.y):smoothstep(1.75,1.35,p.y); C*=0.88+0.26*tip; if(hK.y>0.0) C=mix(C,WH,smoothstep(0.42,0.5,p.z<-0.3?h21(hZ.xy)*0.9:vnz(vec2(p.z*3.4+hZ.x*7.0,2.7)))); C*=0.9+0.2*vnz(vec2(p.z*90.0+p.x*70.0,p.y*7.0)); sRough=0.5; sSpec=0.05; }
    c=C*mix(1.0,pic,0.85);
  } else if(vHp<1.5){ c=mix(vec3(0.19,0.165,0.15),vec3(0.52,0.45,0.37),max(sock,hS.x+hS.y+hS.z+hS.w<0.01?0.0:0.0))*(0.86+0.28*vnz(vec2(p.y*170.0,1.3))); sRough=0.5; sSpec=0.045; }
  else if(vHp<3.5){ c=vec3(0.13,0.085,0.06); sRough=0.13; sSpec=0.07; }
  else if(vHp<4.5){ c*=hL*1.5; c*=0.84+0.32*mix(0.5,vnz(p.zy*46.0+p.x*31.0),0.4+0.6*fine); c*=0.93+0.14*n2; sRough=0.46; sSpec=0.05; }
  else if(vHp<5.5){ sRough=0.3; sSpec=0.55; c*=0.92+0.16*n2; }
  else if(vHp<6.5){ float e=p.y-(0.985); c=hC1; c=mix(c,hC2,(1.0-smoothstep(0.007,0.011,abs(e-0.035)))+(1.0-smoothstep(0.016,0.020,abs(e-0.075)))+(1.0-smoothstep(0.007,0.011,abs(e-0.115)))); c*=0.9+0.2*n2; c*=mix(1.0,0.84+0.32*vnz(vec2(p.z*420.0,p.y*420.0+p.x*300.0)),fine); sRough=0.96; sSpec=0.02; }
  else { c=vec3(0.075,0.062,0.056); sRough=0.7; sSpec=0.03; }
}
`;
const steedShader=U=>sh=>{ clayShader(sh); Object.assign(sh.uniforms,U);
  sh.vertexShader='attribute float hp;\nvarying vec3 vR; varying vec2 vHu; varying float vHp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvR=position; vHu=uv; vHp=hp;');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',STEED_PARS+'\nvoid main() {').replace(CLAY_SURF,'steedSurface(diffuseColor.rgb); clayWeather(diffuseColor.rgb);'); };
function steedMat(coat,hn){ const key=coat+'|'+hn; let m=STEED.mats.get(key); if(m) return m; const L=horseLook(coat,hn), o=L.o, C=(c,g)=>{ const q=new THREE.Color(c); return new THREE.Vector3(q.r,q.g,q.b).multiplyScalar(g||1); }, V4=(a,b,c,d)=>new THREE.Vector4(a,b,c,d), u=v=>({value:v});
  m=toonMat({skinning:true,vertexColors:true}); m.onBeforeCompile=steedShader({tHide:STEED.tex,hA:u(C(o.a,L.g)),hB:u(C(o.b,L.g)),hP:u(C(o.p)),hM:u(C(o.m)),hL:u(C(L.lea)),hC1:u(C(L.wool[0])),hC2:u(C(L.wool[1])),
    hS:u(V4(L.socks[0],L.socks[1],L.socks[2],L.socks[3])),hK:u(V4(o.d||0,o.t||0,o.s||0,o.r||0)),hZ:u(V4(L.sx,L.sy,0,o.h)),hF:u(new THREE.Vector2(o.z,L.mark))}); m.customProgramCacheKey=()=>'steed'; m.look=L; STEED.mats.set(key,m); return m; }
// the file: joints, and the hide at three finenesses bare (0-2) and saddled (3-5); the far ones hung on the plain figure's own thirteen bones
const SFAR={root:0,head:1,FL:2,FL2:3,FR:4,FR2:5,BL:6,BL2:7,BR:8,BR2:9,tail0:10};
const sfarOf=n=>/^(Neck|Head|Ear)/.test(n)?1:/^Tail/.test(n)?10:/^(FrontUpperLeg)/.test(n)?n.endsWith('_L')?2:4:/^(FrontLowerLeg|FF_)/.test(n)?n.endsWith('_L')?3:5:/^(BackLeg|BackUpperLeg)/.test(n)?n.endsWith('_L')?6:8:/^(BackLowerLeg|FFB_)/.test(n)?n.endsWith('_L')?7:9:0;
function steedLoad(buf,img){ const n=new DataView(buf).getUint32(0,true), h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))), at=(T,o,c)=>new T(buf.slice(4+n+o,4+n+o+c*T.BYTES_PER_ELEMENT));
  h.rest=h.at.map(p=>[p[0],p[1],p[2],0,0,0,1,1,1,1]); h.arm=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]; h.mats=[]; h.clips=[]; const W=gFK(h.par,h.rest.map(r=>r.slice(3,7)),h.at); h.ib=new Float32Array(h.names.length*16); W.p.forEach((p,i)=>{ const e=i*16; h.ib[e]=h.ib[e+5]=h.ib[e+10]=h.ib[e+15]=1; h.ib[e+12]=-p[0]; h.ib[e+13]=-p[1]; h.ib[e+14]=-p[2]; });
  const map=h.names.map(sfarOf), A=(a,k,nm)=>new THREE.BufferAttribute(a,k,nm), ball=new THREE.Sphere(new THREE.Vector3(0,1,0.1),2.7);
  const geo=k=>{ const g=h[k], c=g.nv, P=at(Uint16Array,g.pos,c*3), N=at(Int8Array,g.nrm,c*3), U=at(Uint16Array,g.uv,c*2), K=at(Uint8Array,g.col,c*3), M=at(Uint8Array,g.m,c), pos=new Float32Array(c*3), nrm=new Float32Array(c*3), uv=new Float32Array(c*2), col=new Float32Array(c*3), hp=new Float32Array(c);
    for(let i=0;i<c*3;i++){ pos[i]=g.lo[i%3]+P[i]*g.sc[i%3]; nrm[i]=N[i]/127; col[i]=K[i]/255; } for(let i=0;i<c*2;i++) uv[i]=g.ul[i%2]+U[i]*g.us[i%2]; for(let i=0;i<c;i++) hp[i]=M[i];
    const o=new THREE.BufferGeometry(); o.setAttribute('position',A(pos,3)); o.setAttribute('normal',A(nrm,3)); o.setAttribute('uv',A(uv,2)); o.setAttribute('color',A(col,3)); o.setAttribute('hp',A(hp,1)); o.setAttribute('skinIndex',A(at(Uint8Array,g.sj,c*4),4)); o.setAttribute('skinWeight',A(at(Uint8Array,g.sw,c*4),4,true)); o.setIndex(A(at(Uint16Array,g.idx,g.ni),1)); o.boundingSphere=ball; return o; };
  STEED.geo=['g0','g1','g2','t0','t1','t2'].map(geo); STEED.far=[2,5].map(i=>{ const s=STEED.geo[i], o=new THREE.BufferGeometry(); for(const a of ['position','normal','uv','color','hp','skinWeight']) o.setAttribute(a,s.attributes[a]); o.setIndex(s.index); const j=s.attributes.skinIndex.array; o.setAttribute('skinIndex',A(Uint8Array.from(j,b=>map[b]),4)); o.boundingSphere=ball; return o; });
  const c=document.createElement('canvas'); c.width=img.width; c.height=img.height; c.getContext('2d').drawImage(img,0,0); const t=STEED.tex.value=new THREE.CanvasTexture(c); t.format=THREE.LuminanceFormat; t.anisotropy=4;
  STEED.h=h; BEASTS.meta.steed=h; const g=STEED.geo[1].attributes; STEED.G=gaitRig(h,gaitFeet(h,g.position.array,g.skinIndex.array,g.skinWeight.array,h.ib)); }
const steedFetch=()=>Promise.all([artGet('horse.bin',r=>r.arrayBuffer()),artGet('horse.webp',r=>r.blob()).then(b=>createImageBitmap(b))]);
const steedOn=()=>!!STEED.h&&BEASTS.ready;
// the lowest point of the horse as its joints stand (for a fall, a blow: whatever touches the ground touches it)
function steedLow(W){ const h=STEED.h, g=STEED.geo[2].attributes, P=g.position.array, J=g.skinIndex.array, K=g.skinWeight.array, at=h.lowAt||(h.lowAt=gFK(h.par,h.rest.map(r=>r.slice(3,7)),h.at).p); let lo=1e9; for(let i=0;i<P.length/3;i++){ let y=0; for(let c=0;c<4;c++){ const w=K[i*4+c]/255; if(w<0.01) continue; const b=J[i*4+c], a=at[b]; y+=w*(W.p[b][1]+gRot(W.q[b],[P[i*3]-a[0],P[i*3+1]-a[1],P[i*3+2]-a[2]])[1]); } if(y<lo) lo=y; } return lo; }
// ---- the gaits of every kind ----
// how fast it goes over to the next (Froude's number, speed against the length of its leg: a mouse and a horse change at the same) and each one's stride in metres
const GAITS={cat:new Set(['wolf','fox','dog','tiger','lion','lioness']),kind:{stag:7.5,doe:7.5,horse:9,donkey:6,cow:4.5,bull:4.5,wolf:7.6,fox:8.2,dog:6,bear:8.4,tiger:9.6,lion:9.2,lioness:9.2,goat:7,sheep:5,pig:5,boar:8.2},size:{}};
const gaitClip=(h,nm,d,N,tr)=>{ const T=tr.map(([b,k,v])=>{ const dim=k?3:4, n=v.length/dim, t=new Float32Array(n); for(let i=0;i<n;i++) t[i]=i/N*d; return k?new THREE.VectorKeyframeTrack(h.names[b]+'.position',t,v):new THREE.QuaternionKeyframeTrack(h.names[b]+'.quaternion',t,v); }); return new THREE.AnimationClip(nm,d,T); };
function gaitRaw(k,nm){ const h=BEASTS.meta[k], c=h.clips.find(x=>x.n===nm); if(!c) return null; return gaitRead(h,c,bAt(Int16Array,c.q,c.tr.reduce((s,t)=>s+t[2]*(t[1]?3:4),0))); }
function gaitRigOf(k){ const h=BEASTS.meta[k]; if(h.G) return h.G; if(k==='steed') return h.G=STEED.G; const g=beastBase(k).attributes; return h.G=gaitRig(h,gaitFeet(h,g.position.array,g.skinIndex.array,g.skinWeight.array,bAt(Float32Array,h.ibm,h.names.length*16))); }
// what is to be made for a kind, a step at a time
function gaitSteps(k){ const L=beastClips(k), h=BEASTS.meta[k], st=k==='steed', q=[]; if(L.G) return q; L.G=[]; const done=()=>{ L.ok=true; };
  // (each a moment of the stride at a time, so that art that comes in play is made ready in what a frame has left)
  const slow=(mk,then)=>q.push(()=>{ const it=mk(), run=()=>{ const t0=performance.now(); let r; do r=it.next(); while(!r.done&&performance.now()-t0<1.1); if(r.done) then(r.value); else BWARM.q.unshift(run); }; run(); });
  const kept=(nm,lam,hi)=>g=>{ const c=gaitClip(h,nm,1,g.N,g.tr); c.lam=lam(); c.o=g.o; L[nm]=c; L.G.push({n:nm,lam:c.lam,hi:hi(),o:g.o,feet:g.feet}); };
  const put=(nm,gt,lam,hi,A)=>slow(()=>gaitGen(gaitRigOf(k),A(),gt,lam),kept(nm,()=>lam,()=>hi));
  if(st){ const old=nm=>()=>{ const c=STEED['_'+nm]; if(c) return c; const G0=gaitRigOf('horse'), a=gaitRaw('horse',nm), l=gaitLend(G0,a,STEED.G,24); l.mid=gaitWhen(G0,a); return STEED['_'+nm]=l; };
    put('Gwalk','walk',1.75,2.7,old('Walk')); put('Gtrot','trot',2.65,5.2,old('Walk')); put('Gcanter','canter',3.7,8.8,old('Run')); put('Ggallop','gallop',5.3,14,old('Run')); put('Grace','gallop',6.7,99,old('Run'));
    for(const nm of ['Idle','Idle2','Eat','Hit','Ouch','Die']) q.push(()=>{ const c=BEASTS.meta.horse.clips.find(x=>x.n===nm); if(!c) return; const G0=gaitRigOf('horse'), A=gaitRaw('horse',nm), N=Math.min(40,Math.ceil(c.d*12)), still=nm==='Idle'||nm==='Idle2'||nm==='Eat'; let g=null;
      if(nm==='Eat'){ let a=0.7, b=1.7; const nose=x=>{ const l=gaitLend(G0,A,STEED.G,12,{Neck1:x,Neck2:x,Neck3:x}); const W=gFK(STEED.G.par,l.F[6],STEED.G.t0.map((t,i)=>i===STEED.G.id('Body')?l.T[6]:t)), i=STEED.G.id('Head'), w=STEED.G.W0.p[i]; return W.p[i][1]+gRot(W.q[i],[0,1.29-w[1],1.44-w[2]])[1]; }; for(let i=0;i<7;i++){ const x=(a+b)/2; if(nose(x)>0.05) a=x; else b=x; } g={Neck1:a,Neck2:a,Neck3:a}; }
      L[nm]=gaitClip(h,nm,c.d,N,gaitStand(STEED.G,gaitLend(G0,A,STEED.G,N,g),N,still?null:{free:true,low:steedLow})); }); q.push(done); return q; }
  q.push(()=>furBase(k)); if(!L.Walk){ q.push(done); return q; } const s=GAITS.size[k]||(GAITS.size[k]=(()=>{ for(const K in BCOAT) for(const b of BCOAT[K]) if(b.k===k) return b.s; return 0.3; })()), run=GAITS.kind[k]||6; let Aw=null; const walk=()=>Aw||(Aw=gaitRaw(k,'Walk')), farm=h.names.includes('FrontFoot_L'), rA=()=>{ if(!L.Run) return walk(); return h._run||(h._run=gaitRaw(k,'Run')); };
  q.push(()=>{ const G=gaitRigOf(k); if(farm){ const A=walk(), at=A.at; if(!A.half){ A.half=1; A.at=(b,kd,u,r)=>at(b,kd,(r?gFr(u):Math.min(1,Math.max(0,u)))*0.5,false); } } h.leg=G.H; });
  const fr=(f,l)=>Math.sqrt(f*9.81*l), lam=(f,l,c)=>c*2.3*l*Math.pow(f,0.3)/s;
  // (its leg's length is known only once its shape is: the strides are worked out in the steps)
  const step=(nm,gt,f,c,hi,A)=>{ const la=()=>{ const l=h.leg*s; return lam(f||run*run/(9.81*l),l,c); }; slow(()=>gaitGen(gaitRigOf(k),A(),gt,la()),kept(nm,la,()=>hi?fr(hi,h.leg*s):99)); };
  step('Gwalk','walk',0.2,0.85,0.62,walk); step('Gtrot','trot',0.9,0.88,2.3,walk); step('Ggallop',GAITS.cat.has(k)?'bound':'gallop',0,0.88,0,rA); q.push(done); return q; }
// which of its gaits goes with this speed (it keeps the one it has a little below where it took it up)
function gaitOf(B,v){ const L=B.C.G; let i=Math.min(B.gi||0,L.length-1); while(i<L.length-1&&v>L[i].hi) i++; while(i>0&&v<L[i-1].hi*0.8) i--; B.gi=i; return L[i]; }
// ---- the feet on the land itself, for the beasts nearest you: each foot raised or let down to the ground where it is, the body let down where a leg is too short ----
const BLAND={n:0,max:8,far:26};
function beastGround(m,x,z){ const g=groundAt(x,z), h=Math.max(g,deckAt(x,z),g<0?floatY(x,g,z):-1e9); return m.y!==undefined&&Math.abs(h-m.y)>0.9?null:h; }
function beastLand(R,B,m,dt,d){ const h=BEASTS.meta[B.k], G=h.G; if(!G||d>BLAND.far||BLAND.n>=BLAND.max||B.sw>0.02||m.y===undefined||featAt(m.x,m.z)){ B.fy=null; if(B.sink){ B.sink=0; B.mesh.position.y=0; } return; }
  BLAND.n++; const ya=R.g.rotation.y, s=Math.sin(ya), c=Math.cos(ya), sp=Math.sin(B.pitch), cp=Math.cos(B.pitch), sz=B.size, fy=B.fy||(B.fy=[0,0,0,0]), T=B.tm||(B.tm={q:[],t:[],W:{q:[],p:[]}}), L=G.lk||(G.lk=(()=>{ const S=new Set(); for(const l of G.L) for(let i of [...l.c,...l.ft]) while(i>=0&&!S.has(i)){ S.add(i); i=G.par[i]; } return [...S].sort((a,b)=>a-b); })());
  for(const i of L){ const b=B.bones[i], u=b.quaternion, p=b.position, j=G.par[i], q=T.q[i]=[u.x,u.y,u.z,u.w], t=T.t[i]=[p.x,p.y,p.z]; if(j<0){ T.W.q[i]=q; T.W.p[i]=t; } else { T.W.q[i]=gMul(T.W.q[j],q); T.W.p[i]=gAdd(T.W.p[j],gRot(T.W.q[j],t)); } }
  let most=0, need=0; const sink=B.sink||0; for(let k=0;k<4;k++){ const l=G.L[k], e=T.W.p[l.ft[0]], x=e[0]*sz, z=e[2]*sz, zz=z*cp, w=beastGround(m,m.x+x*c+zz*s,m.z-x*s+zz*c), dy=w===null?0:clamp((w-m.y+z*sp)/cp,-0.4,0.4)/sz; fy[k]=lerp(fy[k],dy,Math.min(1,dt*16)); most=Math.max(most,Math.abs(fy[k])); }
  if(most*sz>0.006||sink>0.004){ B.kept=B.kept||[]; const save=i=>{ const b=B.bones[i]; B.kept.push(b,b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w,b.position.x,b.position.y,b.position.z); };
    for(let k=0;k<4;k++){ const l=G.L[k]; for(const i of l.c) save(i); save(l.ft[0]); need=Math.max(need,gaitNudge(G,l,T.q,T.t,T.W,fy[k]+sink)); for(const i of [...l.c,l.ft[0]]){ const b=B.bones[i], q=T.q[i], t=T.t[i]; b.quaternion.set(q[0],q[1],q[2],q[3]); if(i===l.ft[0]) b.position.set(t[0],t[1],t[2]); } } }
  B.sink=lerp(sink,Math.min(0.3/sz,sink+(need>0.002?need*1.1:-0.02/sz)),Math.min(1,dt*10)); if(B.sink<0) B.sink=0; B.mesh.position.y=-B.sink*sz; }
function beastUnland(B){ const K=B.kept; if(!K||!K.length) return; for(let i=0;i<K.length;i+=8){ K[i].quaternion.set(K[i+1],K[i+2],K[i+3],K[i+4]); K[i].position.set(K[i+5],K[i+6],K[i+7]); } K.length=0; }
// ---- the plain figure farther off: the horse's own least shape on the plain figure's bones, in its own coat ----
function steedFar(R,m){ if(R.steed||!steedOn()) return; const mat=R.mat=steedMat(m.coat||R.coatC||COATS[0],horseNum(m)), h=STEED.h, W=STEED.G.W0.p, id=n=>h.names.indexOf(n), B=new SkinB(), at=n=>W[id(n)]; R.steed=true;
  B.bone('root',null,0,0,0); B.bone('head','root',...at('Neck1')); for(const [a,n,u,l] of [['FL','_L','FrontUpperLeg','FrontLowerLeg'],['FR','_R','FrontUpperLeg','FrontLowerLeg'],['BL','_L','BackLeg','BackLowerLeg'],['BR','_R','BackLeg','BackLowerLeg']]){ B.bone(a,'root',...at(u+n)); B.bone(a+'2',a,...at(l+n)); } B.bone('tail0','root',...at('Tail1'));
  const old=R.mesh, tk=steedTack(R,m)?1:0, mesh=new THREE.SkinnedMesh(STEED.far[tk],R.beast?bHide:mat); mesh.castShadow=true; mesh.receiveShadow=true; mesh.add(B.list[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(B.list)); R.tk=tk;
  const b=B.bones; for(const o of R.inner.children.slice()) if(!o.isBone) b.root.add(o); R.g.remove(old); if(old.skeleton) old.skeleton.dispose(); R.g.add(mesh); R.mesh=mesh; R.inner=b.root; R.head=b.head; R.legs=[b.FL,b.FR,b.BL,b.BR]; R.lows=[b.FL2,b.FR2,b.BL2,b.BR2]; R.tails=[b.tail0]; R.tail=b.tail0; }
// saddled: ridden, tamed or hired, or standing so in an inn's stable; a wild one and one before a cart are bare
const steedTack=(R,m)=>!!(m.tack||m.ridden||m.tamed||(R.saddle&&R.saddle.visible))&&!R.cart;
function steedDress(R,m,B){ const tk=steedTack(R,m)?1:0; if(R.tk!==tk){ R.tk=tk; if(R.mesh) R.mesh.geometry=STEED.far[tk]; } if(!B) return; const c=camera.position, d=Math.hypot(m.x-c.x,(m.y||0)+1-c.y,m.z-c.z)*(QUAL.lvl>=2?1.35:1), l=B.lvl, k=d<(l===0?11.5:9.5)?0:d<(l===2?26:30)?1:2, g=STEED.geo[k+tk*3]; B.lvl=k; if(B.mesh.geometry!==g) B.mesh.geometry=g; const rd=m.ridden&&m.ridden!==false?1:0; if(B.rd!==rd){ B.rd=rd; const i=STEED.G.id('Rein'), p=STEED.h.at[i], q=rd?RIDE.rein:[0,0,0]; B.bones[i].position.set(p[0]+q[0],p[1]+q[1],p[2]+q[2]); } }
// ---- lent to a beast near you, moved, taken back ----
function beastTake(R,m){ const {b,c,key}=beastPick(R.kind,R.v,m.coat||R.coatC), st=b.k==='steed';
  const B=makeBeast(b.k,key,c,b.f,b.s,st?R.mat||steedMat(m.coat||R.coatC,horseNum(m)):null); B.gr=BGRAZE.has(R.kind); B.hy=b.s; B.lx=m.x; B.lz=m.z; B.roll=0; B.run=0; B.lvl=1; B.mat=st?B.mesh.material:null; if(st) steedDress(R,m,B);
  R.beast=B; R.g.add(B.g); R.mesh.material=bHide; R.matOld=R.mat; BEASTS.list.add(R); return B; }
function beastDrop(R){ const B=R.beast; if(!B) return; B.mixer.stopAllAction(); B.g.parent&&B.g.parent.remove(B.g); B.mesh.skeleton.dispose(); R.beast=null; R.mesh.material=R.mat||rigMat; BEASTS.list.delete(R); }
function beastStep(R,m,dt){
  if(!BEASTS.ready||!BCOAT[R.kind]) return false; const st=R.kind==='horse'&&steedOn(), fx=player?player.x:m.x, fz=player?player.z:m.z, d=Math.hypot(m.x-fx,m.z-fz); let B=R.beast; if(st) steedFar(R,m);
  if(!B){ if(d>BNEAR||BEASTS.list.size>=BMAX||!R.mesh||BEASTS.took||!beastWant(R,m)){ if(st){ steedDress(R,m,null); R.mat.opacity=m.moving?0:1; } return false; } BEASTS.took=1; B=beastTake(R,m); } else if(d>BFAR){ beastDrop(R); return false; }
  if(st) steedDress(R,m,B);
  const mv=Math.hypot(m.x-B.lx,m.z-B.lz), v=dt>0?mv/dt:0; B.lx=m.x; B.lz=m.z; B.spd=lerp(B.spd,Math.min(v,22),Math.min(1,dt*7)); B.t-=dt; if(v<40) B.run+=mv;
  let want='Idle', ts=1, g=null; const L=B.C.G&&B.C.ok&&B.C.G.length?B.C.G:null;
  if(B.spd>0.22){ m.grazeT=-1; if(L){ g=gaitOf(B,B.spd); want=g.n; } else { const W=B.C.Walk, gw=(W&&W.g||5)*B.size, gr=(B.C.Run&&B.C.Run.g||gw*4/B.size)*B.size, run=B.C.Run&&B.spd>Math.max(gw*1.9,(gw+gr)*0.36); want=run?'Run':'Walk'; ts=clamp(B.spd/(run?gr:gw),run?0.55:0.6,run?1.7:2.4); } }
  else if(B.t<0){ const r=Math.random(); B.idle=B.gr&&!m.ridden&&!m.tack&&r<0.62?'Eat':r<0.8?'Idle2':'Idle'; B.t=B.idle==='Eat'?rand(5,12):rand(3,7); } if(want==='Idle'&&B.idle) want=m.ridden||m.enemy?'Idle':B.idle;
  if(m.swing>0&&!(B.ls>0)) beastShot(B,'Hit',0.62); B.ls=m.swing; if(m.hurt>0.1&&!(B.lh>0.1)) beastShot(B,'Ouch',0.4); B.lh=m.hurt; const mo=B.spd>0.15||B.ls>0, fm=m.hurt>0.23?rigFlashMat:B.mat||(mo?beastMov:beastMat); if(B.mat) B.mat.opacity=mo?0:1; if(B.mesh.material!==fm) B.mesh.material=fm;
  // it stands square to the slope of what it stands on, along and across: the ground, a bridge's deck (not the river's bed below it), the water's floor; a drop at
  // its nose or side (a quay's edge) is not a slope
  if((B.pt=(B.pt||0)-dt)<0&&!featAt(m.x,m.z)){ B.pt=0.12; const a=R.g.rotation.y, l=0.7, k=0.34, sx=Math.sin(a), cx=Math.cos(a), sf=(x,z)=>{ const h=beastGround(m,x,z); return h===null?m.y:h; }; B.pw2=clamp(Math.atan2(sf(m.x-sx*l,m.z-cx*l)-sf(m.x+sx*l,m.z+cx*l),l*2),-0.6,0.6); B.rw=clamp(Math.atan2(sf(m.x+cx*k,m.z-sx*k)-sf(m.x-cx*k,m.z+sx*k),k*2),-0.45,0.45)*0.55; }
  const pk=Math.min(1,dt*7); B.pitch=lerp(B.pitch,B.pw2||0,pk); B.roll=lerp(B.roll,B.rw||0,pk); B.g.rotation.x=B.pitch; B.g.rotation.z=B.roll;
  // (farther off it moves at half the rate: nobody can tell)
  B.acc=(B.acc||0)+dt; if(d>30&&(B.skip=!B.skip)) return true; if(g&&B.acc>0) ts=Math.min(9,B.run/(g.lam*B.size)/B.acc); B.run=0; beastUnland(B); beastPlay(B,want,ts,B.acc); B.acc=0; beastLand(R,B,m,dt,d);
  if(g){ const ph=B.cur.time; if(B.gn===g.n) trackBeast(R,B,m,g,B.ph,ph); B.gn=g.n; B.ph=ph; } else B.gn=null; return true; }
