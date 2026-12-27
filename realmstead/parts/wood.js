// ---- timber, as it was sawn (edits150). Each point of a wooden part carries where it lies on the board, the beam or the log the part
// was cut from (two bytes, cutU and cutV), and the part's surface number tells which of these it is (2 to 2.5: the kind, how many
// metres the two bytes run over, and which piece of wood of sixty-four). So the grain runs along every piece whichever way it lies,
// boards fit the thing they cover edge to edge, and rings show where a beam was sawn through. A part's surface: 2 timber, its grain
// along its longest side; 2.1 its grain upright, 2.3 level (a wall of boards in several pieces); 2.25 a log with its bark on ----
const TIMB={s:new Float32Array(1024),u:new Uint8Array(1024),v:new Uint8Array(1024),z:[0,0,0],a:[0,0,0,0],b:[0,0,0,0],c:[0,0,0,0]};
// how the points of a shape lie about its own axis a: along it (0 to 1), across it (0 to 1 over the face; on a turned shape, over half its
// girth, the other half its mirror, so there is no seam), and on which face: 0 a cut end, 1 and 2 the faces square to the next two axes, 3 a turned side
function woodLay(g,a,turned){
  const P=g.attributes.position, N=g.attributes.normal, n=P.count, key='wood'+a+(turned?'t':'')+n; if(g.userData[key]) return g.userData[key];
  if(!g.boundingBox) g.computeBoundingBox(); const B=g.boundingBox, lo=B.min.toArray(), hi=B.max.toArray(), b=(a+1)%3, c=(a+2)%3, at=(A,i,k)=>k===0?A.getX(i):k===1?A.getY(i):A.getZ(i), t=(i,k)=>(at(P,i,k)-lo[k])/Math.max(1e-6,hi[k]-lo[k]);
  const f=new Uint8Array(n), u=new Float32Array(n), v=new Float32Array(n); let a0=null;
  for(let i=0;i<n;i++){ const na=Math.abs(at(N,i,a)), nb=Math.abs(at(N,i,b)), nc=Math.abs(at(N,i,c)); f[i]=na>0.8?0:turned?3:nb>=nc?1:2; }
  // (a shape whose faces share their points, a ball or a pot, has no edges to tell its faces apart: it is taken as turned all over)
  { const I=g.index, m=I?I.count:n, q=k=>f[I?I.getX(k):k]; let soft=false; for(let k=0;k<m&&!soft;k+=3) soft=q(k)!==q(k+1)||q(k)!==q(k+2); if(soft) f.fill(3); }
  for(let i=0;i<n;i++){ const ta=t(i,a), tb=t(i,b), tc=t(i,c);
    if(f[i]===0){ u[i]=tb; v[i]=tc; } else { u[i]=ta; if(f[i]===1) v[i]=tc; else if(f[i]===2) v[i]=tb;
      else { let w=Math.atan2(tc-0.5,tb-0.5); if(a0===null) a0=w; w=Math.abs(w-a0); if(w>Math.PI) w=Math.PI*2-w; v[i]=Math.max(0,Math.min(1,w/Math.PI)); } } }
  return g.userData[key]={f,u,v}; }
// one part's points: their numbers go to TIMB.s, .u and .v. (p0 is the shape as it was made, g the one its points are read from)
function woodPart(p0,g,m,sf){
  const W=TIMB, n=g.attributes.position.count, e=m?m.elements:null, z=W.z, log=sf===2.25; if(!p0.boundingBox) p0.computeBoundingBox(); const bb=p0.boundingBox;
  z[0]=(bb.max.x-bb.min.x)*(e?Math.hypot(e[0],e[1],e[2]):1); z[1]=(bb.max.y-bb.min.y)*(e?Math.hypot(e[4],e[5],e[6]):1); z[2]=(bb.max.z-bb.min.z)*(e?Math.hypot(e[8],e[9],e[10]):1);
  const cyl=p0.type==='CylinderGeometry'||p0.type==='ConeGeometry'||p0.type==='LatheGeometry'; let a=z[0]>=z[1]&&z[0]>=z[2]?0:z[1]>=z[2]?1:2;
  if(log&&cyl) a=1; else if(sf===2.1||sf===2.3){ let best=-1; for(let i=0;i<3;i++){ const up=e?Math.abs(e[i*4+1])/(Math.hypot(e[i*4],e[i*4+1],e[i*4+2])||1):i===1?1:0; if((sf===2.1)===(up>0.7)&&z[i]>best){ best=z[i]; a=i; } } }
  if(W.s.length<n){ W.s=new Float32Array(n*2); W.u=new Uint8Array(n*2); W.v=new Uint8Array(n*2); }
  const turned=cyl&&a===1, b=(a+1)%3, c=(a+2)%3, L=woodLay(g,a,turned), r=(z[b]+z[c])/4, half=Math.PI*r, tub=turned&&!log&&r>0.16;
  let h=Math.sin((e?e[12]*12.9898+e[13]*78.233+e[14]*37.719:0)+a*3.1+z[a]*5.7)*43758.5453; const sd=Math.floor((h-Math.floor(h))*64)%64;
  const fit=(v,s)=>{ let k=0; while(k<7&&s*0.992<v){ s*=2; k++; } return k; }, S=W.a, U=W.b, V=W.c;
  const set=(f,kind,len,wide,s)=>{ const eu=fit(Math.min(len,31.7),0.25), ev=fit(wide,kind?0.25:1); S[f]=2+(kind*4096+eu*512+ev*64+(s&63))/32768; U[f]=Math.min(len,31.7)/(0.25*2**eu)*256; V[f]=wide/((kind?0.25:1)*2**ev)*256; };
  // a side: boards where it is wide, one piece where it is not; a tub's is staves; a log's is bark
  const side=(f,w)=>{ if(log) set(f,2,z[a],w,sd^(f*21)); else if(f===3?tub:w>0.34) set(f,0,z[a],f===3?Math.max(3,Math.round(w/0.11)):Math.max(2,Math.round(w/0.24)),sd^(f*21)); else set(f,1,z[a],w,sd^(f*21)); };
  side(1,z[c]); side(2,z[b]); side(3,half);
  // an end: rings, but a tub's lid is boards and the end of something wide shows as a side, its grain the longer way
  const wm=Math.max(z[b],z[c]), rings=log||(wm<=0.45&&!tub), swap=!rings&&!turned&&z[c]>z[b], k=turned||log?0.97:0.62, ou=turned||log?0:((sd%5)-2)*0.04, ov=turned||log?0:((sd%7)-3)*0.03;
  if(rings) S[0]=2+(3*4096+2*512+(log?2:3)*64+sd)/32768; else if(turned) set(0,0,z[b],Math.max(2,Math.round(z[c]/0.2)),sd); else set(0,1,Math.max(z[b],z[c]),Math.min(z[b],z[c]),sd);
  const F=L.f, A=L.u, C=L.v, WS=W.s, WU=W.u, WV=W.v;
  for(let i=0;i<n;i++){ const f=F[i]; let u, v; WS[i]=S[f];
    if(f===0){ if(rings){ u=(0.5+ou+(A[i]-0.5)*z[b]/wm*k)*256; v=(0.5+ov+(C[i]-0.5)*z[c]/wm*k)*256; } else if(swap){ u=C[i]*U[0]; v=A[i]*V[0]; } else { u=A[i]*U[0]; v=C[i]*V[0]; } }
    else { u=A[i]*U[f]; v=C[i]*V[f]; }
    WU[i]=1+Math.round(u<0?0:u>254?254:u); WV[i]=1+Math.round(v<0?0:v>254?254:v); }
  return true; }
const isWood=s=>s>=2&&s<2.5;
