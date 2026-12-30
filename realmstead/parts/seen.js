// ================= only what can be seen is drawn (edits205) =================
// (the owner: "It needs to play smooth as possible".) On a laptop the graphics card's time goes by the number of triangles, and three in ten of a
// town's walls and roofs were sides of boards and stones that touch, the inner faces of walls, the tops of beams under a floor: from across the
// street nobody sees them, and each had to be put in its place all the same.
// A thread of its own looks at each block of houses from all round, from the street, from a hill and from below, as a camera far off would,
// marks the triangles that show, and puts them first in the block's list. The shape is the same shape; from 26 m on only the first stretch of the
// list is drawn. Behind the list stands a plainer one for the far distance, made of the points that are there: where several lie closer together
// than a dot of the picture, one of them stands for all. Without a thread everything is drawn as before.
// ---- the thread's work (sent to it as text: it knows nothing of the page) ----
// P the points, I the triangles, X each point's own marks {n: which way it looks, c: its colour, by fours; s: its surface}
function seenOf(P,I,X,o){
  const nv=P.length/3|0, n=I.length/3|0, U=new Float32Array(nv), V=new Float32Array(nv), Z=new Float32Array(nv); let zb=new Float32Array(0), ib=new Int32Array(0);
  const a=[1e9,1e9,1e9], b=[-1e9,-1e9,-1e9]; for(let i=0;i<nv;i++) for(let k=0;k<3;k++){ const v=P[i*3+k]; if(v<a[k]) a[k]=v; if(v>b[k]) b[k]=v; } const cx=(a[0]+b[0])/2, cy=(a[1]+b[1])/2, cz=(a[2]+b[2])/2, lim=o.res*3;
  // the list J looked at from direction f, a dot every `res` metres: what shows is marked in `seen`
  const look=(J,m,seen,res,fx,fy,fz)=>{ let l=Math.hypot(fx,fy,fz); fx/=l; fy/=l; fz/=l; let rx=fz, rz=-fx; l=Math.hypot(rx,rz); if(l<0.01){ rx=1; rz=0; l=1; } rx/=l; rz/=l; const ux=fy*rz, uy=fz*rx-fx*rz, uz=-fy*rx;
    let u0=1e9, u1=-1e9, v0=1e9, v1=-1e9; for(let i=0,j=0;i<nv;i++,j+=3){ const x=P[j]-cx, y=P[j+1]-cy, z=P[j+2]-cz, u=(x*rx+z*rz)/res, v=(x*ux+y*uy+z*uz)/res; U[i]=u; V[i]=v; Z[i]=x*fx+y*fy+z*fz; if(u<u0) u0=u; if(u>u1) u1=u; if(v<v0) v0=v; if(v>v1) v1=v; }
    u0-=1; v0-=1; const W=Math.ceil(u1-u0)+2, H=Math.ceil(v1-v0)+2, N=W*H; if(zb.length<N){ zb=new Float32Array(N); ib=new Int32Array(N); } zb.fill(-1e9,0,N); ib.fill(-1,0,N);
    for(let t=0;t<m;t++){ const q=J[t*3], r=J[t*3+1], s=J[t*3+2], x0=U[q]-u0, y0=V[q]-v0, x1=U[r]-u0, y1=V[r]-v0, x2=U[s]-u0, y2=V[s]-v0, A=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0); if(A<1e-4) continue;
      const z0=Z[q], z1=Z[r], z2=Z[s], zx=((z1-z0)*(y2-y0)-(z2-z0)*(y1-y0))/A, zy=((z2-z0)*(x1-x0)-(z1-z0)*(x2-x0))/A, lo=Math.min(y0,y1,y2), hi=Math.max(y0,y1,y2);
      for(let y=Math.max(0,Math.ceil(lo-0.5));y+0.5<=hi&&y<H;y++){ const Y=y+0.5; let L=1e9, R=-1e9;
        if((y0<=Y)!==(y1<=Y)){ const k=x0+(x1-x0)*(Y-y0)/(y1-y0); if(k<L) L=k; if(k>R) R=k; } if((y1<=Y)!==(y2<=Y)){ const k=x1+(x2-x1)*(Y-y1)/(y2-y1); if(k<L) L=k; if(k>R) R=k; } if((y2<=Y)!==(y0<=Y)){ const k=x2+(x0-x2)*(Y-y2)/(y0-y2); if(k<L) L=k; if(k>R) R=k; }
        let x=Math.max(0,Math.ceil(L-0.5)); const e=Math.min(W-1,Math.floor(R-0.5)); let k=y*W+x, z=z0+zx*(x+0.5-x0)+zy*(Y-y0); for(;x<=e;x++,k++,z+=zx) if(z>zb[k]){ zb[k]=z; ib[k]=t; } } }
    for(let k=0;k<N;k++) if(ib[k]>=0) seen[ib[k]]=1;
    // (those too small or too thin to meet a dot: seen where they do not lie behind what the four dots round them met, its faces drawn on)
    for(let t=0;t<m;t++){ if(seen[t]) continue; const q=J[t*3], r=J[t*3+1], s=J[t*3+2], x0=U[q]-u0, y0=V[q]-v0, x1=U[r]-u0, y1=V[r]-v0, x2=U[s]-u0, y2=V[s]-v0; if((x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)<=1e-7) continue; const mx=(x0+x1+x2)/3, my=(y0+y1+y2)/3, mz=(Z[q]+Z[r]+Z[s])/3, bx=Math.floor(mx-0.5), by=Math.floor(my-0.5); let ok=0;
      for(let j=0;j<4;j++){ const x=bx+(j&1), y=by+(j>>1), k=y*W+x, h=ib[k]; if(h<0){ ok++; continue; } const e=J[h*3], f=J[h*3+1], g=J[h*3+2], a0=U[e], b0=V[e], a1=U[f]-a0, b1=V[f]-b0, a2=U[g]-a0, b2=V[g]-b0, d=a1*b2-a2*b1, c1=Z[f]-Z[e], c2=Z[g]-Z[e], sx=Math.max(-lim,Math.min(lim,(c1*b2-c2*b1)/d)), sy=Math.max(-lim,Math.min(lim,(c2*a1-c1*a2)/d)); if(mz>zb[k]+sx*(mx-x-0.5)+sy*(my-y-0.5)-0.008) ok++; }
      if(ok>2) seen[t]=1; } };
  const S=new Uint8Array(n); for(const d of o.eyes) look(I,n,S,o.res,d[0],d[1],d[2]);
  let m=0; for(let t=0;t<n;t++) m+=S[t]; const J=new I.constructor(n*3+o.room); { let p=0, q=m*3; for(let t=0;t<n;t++){ if(S[t]){ J[p]=I[t*3]; J[p+1]=I[t*3+1]; J[p+2]=I[t*3+2]; p+=3; } else { J[q]=I[t*3]; J[q+1]=I[t*3+1]; J[q+2]=I[t*3+2]; q+=3; } } }
  // the plainer list: points of one colour and surface that look the same way and lie in one cell are one; coarser cells where that does not make it plain enough
  const w=v=>v>64?2:v<-64?0:1; let far=null, cell=0;
  for(const c of o.cells){ const at=new Map(), id=new Int32Array(nv).fill(-1), one=i=>{ if(id[i]>=0) return id[i]; const j=i*4, k=((((Math.floor((P[i*3]-a[0])/c)*512+Math.floor((P[i*3+1]-a[1])/c))*512+Math.floor((P[i*3+2]-a[2])/c))*27+w(X.n[j])*9+w(X.n[j+1])*3+w(X.n[j+2]))*512+(X.c[j]>>5)*64+(X.c[j+1]>>5)*8+(X.c[j+2]>>5))*16+Math.min(15,X.s[i]|0); let q=at.get(k); if(q===undefined) at.set(k,q=i); return id[i]=q; };
    const F=[], had=new Set(); for(let t=0;t<m*3;t+=3){ const q=one(J[t]), r=one(J[t+1]), s=one(J[t+2]); if(q===r||r===s||q===s) continue; const lo=Math.min(q,r,s), hi=Math.max(q,r,s), k=(lo*4194304+(q+r+s-lo-hi))*4194304%9007199254740881+hi; if(had.has(k)) continue; had.add(k); F.push(q,r,s); }
    const f=F.length/3, T=new Uint8Array(f); for(const d of o.eyes) look(F,f,T,c*0.7,d[0],d[1],d[2]); let g=0; for(let t=0;t<f;t++) g+=T[t];
    if(g*3>o.room||c!==o.cells[o.cells.length-1]&&g>n*0.33) continue; let p=n*3; for(let t=0;t<f;t++) if(T[t]){ J[p]=F[t*3]; J[p+1]=F[t*3+1]; J[p+2]=F[t*3+2]; p+=3; } far=[n*3,g*3]; cell=c; break; }
  return {idx:J,all:[0,m*3],far,cell}; }
// ---- the page's side: a block asked about as it is made, its answer put in as it comes ----
const SEEN={on:true,bad:false,w:null,n:0,ask:new Map(),got:[],mb:0,near:26,dots:1.5,V:new THREE.Vector3(),
  A:{res:0.2,cells:[0.3,0.5,0.8],eyes:(()=>{ const L=[[0.3,1.6,0.2]]; for(const [n,e,o] of [[12,-0.15,0.1],[12,0.1,0.6],[8,0.5,0.3],[6,-0.45,0.4]]) for(let k=0;k<n;k++){ const a=(k+o)/n*6.283185; L.push([Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)]); } return L; })()}};
function seenThread(){ const S=SEEN; if(S.w||S.bad) return S.w;
  try{ const u=URL.createObjectURL(new Blob([seenOf.toString()+'\nonmessage=e=>{ const d=e.data, r=seenOf(d.P,d.I,d.X,d.A); postMessage({id:d.id,r},[r.idx.buffer]); };'],{type:'text/javascript'})); S.w=new Worker(u);
    S.w.onmessage=e=>S.got.push(e.data); S.w.onerror=()=>{ S.bad=true; S.w=null; }; }catch(e){ S.bad=true; } return S.w; }
// asks what of mesh m can be seen (its list of triangles gets room for the plainer one). wait: it is sent to the card once the answer is there
function seenAsk(m,wait){ const S=SEEN, g=m.geometry, a=g.attributes; if(!S.on||!g.index||g.index.count<1200||!a.surf||!a.normal.data||!a.color.data||g.userData.seen||!seenThread()) return false;
  const I0=g.index.array, n=I0.length, room=Math.ceil(n*0.42/3)*3, I=new I0.constructor(n+room); I.set(I0); g.setIndex(new THREE.BufferAttribute(I,1)); g.setDrawRange(0,n); if(!g.boundingBox) g.computeBoundingBox();
  g.userData.seen={n,k:0,all:null,far:null,b:g.boundingBox,inv:null}; const d={id:++S.n,P:a.position.array.slice(),I:I0,X:{n:a.normal.data.array.slice(),c:a.color.data.array.slice(),s:a.surf.array.slice()},A:Object.assign({room},S.A)};
  S.ask.set(d.id,{m,wait:!!wait,t:performance.now()}); S.w.postMessage(d,[d.P.buffer,I0.buffer,d.X.n.buffer,d.X.c.buffer,d.X.s.buffer]); return true; }
// the answers, one a frame for a block that is on the card already (`mb`: what of the frame's share of bytes that takes)
function seenTick(){ const S=SEEN; S.mb=0; let k=4;
  while(S.got.length&&k-->0){ const d=S.got.shift(), q=S.ask.get(d.id); S.ask.delete(d.id); const g=q&&q.m.geometry, U=g&&g.userData.seen; if(!U||g.gone||g.index.count!==d.r.idx.length) continue;
    g.index.array.set(d.r.idx); U.all=d.r.all; U.far=d.r.far; U.cell=d.r.cell; if(q.wait) sendMesh(q.m); else if(onCard(g)){ g.index.needsUpdate=true; S.mb=g.index.array.byteLength; k=0; } }
  if(S.ask.size){ const now=performance.now(); for(const q of S.ask.values()) if(q.wait&&(S.bad||now-q.t>4000)){ q.wait=false; sendMesh(q.m); } if(S.bad) S.ask.clear(); } }
// what of a shape is drawn, by how far the camera is from the box round it: all of it, what shows, or the plainer list
function seenPut(g,U,k){ if(U.k===k) return; U.k=k; const r=k===1?U.all:k===2?U.far:null; g.setDrawRange(r?r[0]:0,r?r[1]:U.n); }
function seenOne(m,px){ const g=m.geometry, U=g.userData.seen; if(!U||!U.all) return; const p=SEEN.V.copy(camera.position), b=U.b;
  if(!U.at){ U.at=true; m.updateWorldMatrix(true,false); const e=m.matrixWorld.elements; if(e[0]!==1||e[12]||e[13]||e[14]) U.inv=new THREE.Matrix4().copy(m.matrixWorld).invert(); } if(U.inv) p.applyMatrix4(U.inv);
  const x=Math.max(b.min.x-p.x,0,p.x-b.max.x), y=Math.max(b.min.y-p.y,0,p.y-b.max.y), z=Math.max(b.min.z-p.z,0,p.z-b.max.z), d=Math.sqrt(x*x+y*y+z*z);
  seenPut(g,U,!SEEN.on||d<SEEN.near+(U.k?0:3)?0:!U.far||d<U.cell*px*(U.k===2?0.95:1)?1:2); }
function seenAll(f){ for(const c of CITIES) if(c.mesh&&c.mesh.visible) for(const m of c.mesh.children) f(m); for(const t of towers) if(t.casM&&t.group&&t.group.visible) for(const m of t.casM) f(m); }
function seenLook(){ const H=POST.on&&POST.H?POST.H:renderer.domElement.height, px=H*camera.zoom/(2*Math.tan(camera.fov*Math.PI/360))/SEEN.dots; seenAll(m=>seenOne(m,px)); }
