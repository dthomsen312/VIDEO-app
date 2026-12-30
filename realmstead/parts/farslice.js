// (edits205) the far land was one net of 75,000 triangles, drawn whole whichever way you looked, its middle too, which the land loaded round you
// covers. Its list of triangles goes round in slices now (twice round, so that any stretch of them is one piece): only the slices before the camera
// are drawn, and of the middle only those that stand out from under the loaded land
Object.assign(FARL,{RI:48,K:28,inn:null,vis:new Uint8Array(28),cov:new Uint8Array(28),hi:300,lo:-60,ck:[0,0,0,0,0],fr:new THREE.Frustum(),m4:new THREE.Matrix4()});
FARL.knit=(i0,i1)=>{ const S=FARL.SEG, K=FARL.K, w=S/K, per=(i1-i0)*w*6, I=new Uint16Array(per*K*2); let o=0;
  for(let k=0;k<K*2;k++) for(let q=0;q<w;q++){ const j=(k%K)*w+q; for(let i=i0;i<i1;i++){ const a=i*S+j, b=i*S+(j+1)%S, c=(i+1)*S+j, d=(i+1)*S+(j+1)%S; if(i%2){ I[o++]=a; I[o++]=d; I[o++]=c; I[o++]=a; I[o++]=b; I[o++]=d; } else { I[o++]=a; I[o++]=b; I[o++]=c; I[o++]=b; I[o++]=d; I[o++]=c; } } }
  const A=new THREE.BufferAttribute(I,1); A.per=per; return A; };
FARL.out=FARL.knit(FARL.RI,FARL.RINGS-1); FARL.mid=FARL.knit(0,FARL.RI);
// a new far land takes the place of the one before (the lists of triangles stay on the card: they are the same for every one)
function farSwap(g,h){ let lo=1e9, hi=-1e9; for(let i=0;i<h.length;i++){ if(h[i]<lo) lo=h[i]; if(h[i]>hi) hi=h[i]; } FARL.lo=Math.min(lo,0)-2; FARL.hi=hi+FARL.WH+2;
  const q=new THREE.BufferGeometry(); for(const k in g.attributes) q.setAttribute(k,g.attributes[k]); q.boundingSphere=g.boundingSphere; g.setIndex(FARL.out); q.setIndex(FARL.mid);
  if(!FARL.mesh){ FARL.mesh=new THREE.Mesh(g,FARL.mat); FARL.inn=new THREE.Mesh(q,FARL.mat); FARL.mesh.frustumCulled=FARL.inn.frustumCulled=false; FARL.mesh.add(FARL.inn); scene.add(FARL.mesh); }
  else { farFree(); FARL.mesh.geometry=g; FARL.inn.geometry=q; } FARL.ck[0]=0; }
function farFree(){ for(const m of [FARL.inn,FARL.mesh]){ const g=m.geometry; g.index=null; g.dispose(); } }
// which slices of its middle the loaded land covers whole (D: the cut-away's squares, 255 where land stands)
function farCover(D,pcx,pcz,key){ const C=FARL.ck; if(C[0]===key&&C[1]===pcx&&C[2]===pcz&&C[3]===FARL.cx&&C[4]===FARL.cz) return; C[0]=key; C[1]=pcx; C[2]=pcz; C[3]=FARL.cx; C[4]=FARL.cz;
  const M=FARL.MN, K=FARL.K, V=FARL.cov, r=farRingR(FARL.RI), h=CHUNK, w=6.283185307/K, x1=Math.floor((FARL.cx+r)/h), z1=Math.floor((FARL.cz+r)/h); V.fill(1);
  for(let z=Math.floor((FARL.cz-r)/h);z<=z1;z++) for(let x=Math.floor((FARL.cx-r)/h);x<=x1;x++){ const i=x-pcx, j=z-pcz; if(i>=0&&j>=0&&i<M&&j<M&&D[(j*M+i)*4]) continue;
    const ax=x*h-FARL.cx, az=z*h-FARL.cz, nx=Math.max(ax,0,-ax-h), nz=Math.max(az,0,-az-h); if(nx*nx+nz*nz>r*r) continue; if(!nx&&!nz){ V.fill(0); return; }
    const m=Math.atan2(az+h/2,ax+h/2); let lo=9, hi=-9; for(let q=0;q<4;q++){ let a=Math.atan2(az+(q>>1)*h,ax+(q&1)*h)-m; if(a>Math.PI) a-=6.283185307; else if(a<-Math.PI) a+=6.283185307; if(a<lo) lo=a; if(a>hi) hi=a; }
    for(let k=Math.floor((m+lo)/w-0.05);k<=Math.floor((m+hi)/w);k++) V[((k%K)+K)%K]=0; } }
// the stretch of slices to draw: round the longest gap
function farArc(g,V){ const K=FARL.K, per=g.index.per; let n=0; for(let k=0;k<K;k++) n+=V[k]; if(!n||n===K){ g.setDrawRange(0,n?per*K:0); return; } let gap=0, at=0; for(let k=0,run=0;k<K*2;k++){ if(V[k%K]) run=0; else if(++run>gap&&run<=K){ gap=run; at=k+1; } } g.setDrawRange((at%K)*per,(K-gap)*per); }
function farSees(P,r0,r1,V,not){ const K=FARL.K, w=6.283185307/K, S=6.283185307/FARL.SEG*0.5, cs=Math.cos((w+S)/2), X=FARL.mesh.position.x, Z=FARL.mesh.position.z; r0*=cs; r1/=cs;
  for(let k=0;k<K;k++){ let v=not&&not[k]?0:1; if(v){ const c0=Math.cos(k*w), s0=Math.sin(k*w), c1=Math.cos((k+1)*w+S), s1=Math.sin((k+1)*w+S); for(let p=0;p<6&&v;p++){ const n=P[p].normal, e=P[p].constant+n.x*X+n.z*Z, up=Math.max(n.y*FARL.lo,n.y*FARL.hi), a=n.x*c0+n.z*s0, b=n.x*c1+n.z*s1; if(e+up+Math.max(a*r0,a*r1,b*r0,b*r1)<0) v=0; } } V[k]=v; } }
function farLook(){ const m=FARL.mesh; if(!m) return; camera.updateMatrixWorld(); const P=FARL.fr.setFromProjectionMatrix(FARL.m4.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).planes, r=farRingR(FARL.RI);
  farSees(P,r,FARL.R1,FARL.vis); farArc(m.geometry,FARL.vis); farSees(P,FARL.R0,r,FARL.vis,FARL.cov); farArc(FARL.inn.geometry,FARL.vis); }
