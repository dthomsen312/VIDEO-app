// ================= the deep places (world version 23) =================
// (the owner, 16 Dec: "change the way the caves generate ... make the caves go on a little further and deeper. Give them
// like a random lightning bolt kind of world generation ... it should feel ... like ... when you head down into the
// caves") A cave is struck into the hill like a bolt of lightning: one jagged main way that turns hard every few
// strides and always runs down, with forks that split off it, fork again, and die away or end in chambers of their own.
// Some stretches are tall rifts, some low crawls; the great ones end a long way under the hill in a hall with a pool.
// All of it can be walked, down and back up again
function boltCave23(id,px,pz,ux,uz,H,rnd,barred){
  // (the way in is at the foot of the slope, on the level with the ground outside, so you walk straight in)
  px-=ux*5.5; pz-=uz*5.5;
  const h=H(px,pz), big=rnd(), R0=3.5+rnd()*0.9, fl0=h-0.15, S=[], ores=[], halls=[], ends=[], deco=[], reach=176;
  const great=big>0.45, dep=great?34+rnd()*34:12+rnd()*14, main=great?210+rnd()*150:90+rnd()*70;
  const roof=(x,z,fl,R,v)=>H(x,z)-fl-R*1.35*v-1>=3.2;
  // would a stretch from A to B run into one already dug? (not the one it springs from; far above or below is fine)
  const clash=(ax,az,af,bx,bz,bf,R,from)=>{ for(let q=0;q<S.length;q++){ const s=S[q]; if(s.n1===from||s.n0===from){ const o=s.n0===from?Math.atan2(s.b[1]-s.a[1],s.b[0]-s.a[0]):Math.atan2(s.a[1]-s.b[1],s.a[0]-s.b[0]); if(Math.abs(angW23(o-Math.atan2(bz-az,bx-ax)))<0.72) return true; continue; }   // (ways that share a turn part at a clear angle)
      for(let t=0.35;t<=1.01;t+=0.325){ const x=ax+(bx-ax)*t, z=az+(bz-az)*t, f=af+(bf-af)*t, dx=s.b[0]-s.a[0], dz=s.b[1]-s.a[1], l2=dx*dx+dz*dz||1, u=clamp(((x-s.a[0])*dx+(z-s.a[1])*dz)/l2,0,1), d=Math.hypot(x-s.a[0]-dx*u,z-s.a[1]-dz*u), sf=s.a[2]+(s.b[2]-s.a[2])*u;
        if(d<R+s.R+3.4&&Math.abs(sf-f)<Math.max(R*1.45*1.5,s.R*1.45*s.v)+4.5) return true; } } return false; };
  let nodes=0; const seg=(a,b,R,v,n0)=>{ const n1=++nodes; S.push({a,b,R,v,n0,n1}); return n1; };
  // the way in: straight into the hill, easily down, from ground you can walk up to
  for(let d=1.5,q=h;d<=12;d+=1.5){ const g=H(px-ux*d,pz-uz*d); if(Math.abs(g-q)>1.35||g<0.6) return null; q=g; }
  let A=[px-ux*3,pz-uz*3,fl0], n=0, hd=Math.atan2(uz,ux);
  for(const [L,dr,k] of [[11,0.1,1.25],[9,1.6,1.05],[9,2.8,1]]){ const B=[A[0]+Math.cos(hd)*L,A[1]+Math.sin(hd)*L,A[2]-dr]; if(Math.hypot(B[0]-px,B[1]-pz)>12&&(!roof(B[0],B[1],B[2],R0*k,1)||(A[0]!==px-ux*3&&H((A[0]+B[0])/2,(A[1]+B[1])/2)<A[2]+R0*1.2))) return null; n=seg(A,B,R0*k,1,n); A=B; }
  const queue=[{p:A,n,hd,len:main,dep,R:R0,lv:0}];
  while(queue.length&&S.length<96){
    const w=queue.shift(); let {p,n,hd,len,R}=w, side=rnd()<0.5?-1:1, fell=0, since=0, steps=0;
    while(len>0&&S.length<96){
      // a hard turn, the other way from the last more often than not; a stretch; a fall
      const L=7+rnd()*9, want=w.dep/(w.len0||(w.len0=len)), flat=rnd(); let dr=L*clamp(want*(0.5+rnd()*1.15),0,0.66); if(flat<0.16) dr*=0.15; if(fell>w.dep+8) dr*=0.2;
      const rift=rnd()<0.2, r=clamp(w.R*(rift?0.8:0.78+rnd()*0.5),2.5,5), v=rift?2.3+rnd()*1.3:1; side=rnd()<0.78?-side:side; let ok=null;
      for(let q=0;q<9&&!ok;q++){ const turn=side*(0.35+rnd()*0.75)*(q<5?1:-1)+(q>2?(rnd()-0.5)*q*0.5:0), a=hd+turn, B=[p[0]+Math.cos(a)*L,p[1]+Math.sin(a)*L,p[2]-dr], vv=q>1?1:v; if(Math.abs(B[0]-px)>reach||Math.abs(B[1]-pz)>reach) continue;
        if(!roof(B[0],B[1],B[2],r,vv)||!roof((p[0]+B[0])/2,(p[1]+B[1])/2,(p[2]+B[2])/2,r,vv)||(barred&&barred(B[0],B[1]))) continue; if(clash(p[0],p[1],p[2],B[0],B[1],B[2],r,n)) continue; ok={B,vv,a}; }
      if(!ok) break; const n0=n; n=seg(p,ok.B,r,ok.vv,n0); fell+=dr; len-=L; since+=L; steps++; hd+=angW23(ok.a-hd)*0.42; p=ok.B;
      // a fork
      if(w.lv<3&&since>16&&rnd()<(w.lv?0.3:0.44)){ since=0; const s2=rnd()<0.5?-1:1; queue.push({p,n,hd:ok.a+s2*(0.95+rnd()*0.55),len:len*0.3+24+rnd()*50,dep:(w.dep-fell)*(0.35+rnd()*0.5)+3,R:w.R*0.88,lv:w.lv+1}); }
      // the rock shows what it holds: ore in the wall, more and richer the deeper
      if(rnd()<0.34) vein(p,r,ok.a);
      if(steps>2&&rnd()<0.1) hall(p,5+rnd()*3,4+rnd()*2.5);
    }
    // where it ends: the main way in a great hall, a fork in a small chamber, a dead end, or a nest of crystals
    if(steps){ const g=w.lv===0&&great; let made=null; if(g){ for(const k of [1,0.8,0.6]) if(!made) made=hall(p,(15+rnd()*6)*k,(11+rnd()*5)*k,true); } if(!made&&(w.lv===0||rnd()<0.62)) made=hall(p,6+rnd()*4,4.5+rnd()*3); ends.push({x:p[0],z:p[1],y:p[2],lv:w.lv,hall:made,great:!!(made&&made.great)}); if(!made) deco.push({k:'crys',x:p[0],z:p[1],y:p[2],n:3,s:0.8+rnd()*0.5}); }
  }
  function vein(p,r,a){ const s=rnd()<0.5?-1:1, deep=clamp((fl0-p[2])/45,0,1), q=rnd(), t=q<0.10+deep*0.22?GOLDV:q<0.26+deep*0.34?SILVERV:q<0.66?IRON:COAL; ores.push({t,x:r2(p[0]-Math.sin(a)*r*0.62*s),z:r2(p[1]+Math.cos(a)*r*0.62*s),y:r2(p[2])}); }
  function hall(p,rx,hh,gr){ if(!roof(p[0],p[1],p[2],hh*0.94,1)) return null; for(let i=0;i<8;i++){ const a=i*0.785; if(!roof(p[0]+Math.cos(a)*rx,p[1]+Math.sin(a)*rx,p[2],hh*0.55,1)||Math.abs(p[0]+Math.cos(a)*rx-px)>reach+8||Math.abs(p[1]+Math.sin(a)*rx-pz)>reach+8) return null; }
    if(halls.some(o=>Math.hypot(o.x-p[0],o.z-p[1])<o.rx+rx+3&&Math.abs(o.f-p[2])<12)) return null;
    // (a hall's floor is level: nothing dug beside it may open through its floor or roof)
    for(const s of S) for(const e of [s.a,s.b]) if(e!==p&&Math.hypot(e[0]-p[0],e[1]-p[1])<rx+s.R+1&&e[2]<p[2]-1.2&&e[2]>p[2]-13&&!(s.a===p||s.b===p)) return null;
    const c={x:r2(p[0]),z:r2(p[1]),f:r2(p[2]),rx:r2(rx),rz:r2(rx*(0.75+rnd()*0.35)),h:r2(hh),great:!!gr}; halls.push(c); const m=gr?9:3+Math.floor(rnd()*3); for(let i=0;i<m;i++){ const a=i/m*6.2832+rnd()*0.7; vein([c.x+Math.cos(a)*c.rx*0.66,c.z+Math.sin(a)*c.rz*0.66,c.f],0,0); }
    return c; }
  if(S.length<7) return null;
  // ---- the rock about it, as a field: each spot looks only at the stretches near it ----
  const B=8, G=new Map(), key=(i,j)=>i*100003+j; let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;
  const file=(o,ax,az,bx,bz,pad,lo,hi)=>{ const i0=Math.floor((Math.min(ax,bx)-pad)/B), i1=Math.floor((Math.max(ax,bx)+pad)/B), j0=Math.floor((Math.min(az,bz)-pad)/B), j1=Math.floor((Math.max(az,bz)+pad)/B); for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const k=key(i,j); let L=G.get(k); if(!L) G.set(k,L={s:[],h:[],lo:1e9,hi:-1e9}); L[o.n1?'s':'h'].push(o); L.lo=Math.min(L.lo,lo); L.hi=Math.max(L.hi,hi); } x0=Math.min(x0,i0*B); x1=Math.max(x1,i1*B+B); z0=Math.min(z0,j0*B); z1=Math.max(z1,j1*B+B); y0=Math.min(y0,lo); y1=Math.max(y1,hi); };
  for(const s of S) file(s,s.a[0],s.a[1],s.b[0],s.b[1],s.R+2.4,Math.min(s.a[2],s.b[2])-1.2,Math.max(s.a[2],s.b[2])+s.R*1.5*s.v+1.6); for(const c of halls) file(c,c.x,c.z,c.x,c.z,Math.max(c.rx,c.rz)+2.4,c.f-1.2,c.f+c.h*1.3+1.6);
  const M={x:r2(px),z:r2(pz),y:r2(fl0),face:Math.atan2(-ux,-uz)};
  const f={id,kind:'cave',deep:1,S,halls,ends,deco,ch:null,pts:[[M.x,M.z,fl0,R0*1.25]],mouth:M,ores,x0,x1,z0,z1,y0,y1,low:y0};
  f.cell=(x,z)=>G.get(key(Math.floor(x/B),Math.floor(z/B)));
  f.has=(x,z)=>!!f.cell(x,z)||!!f.cell(x+2,z)||!!f.cell(x-2,z)||!!f.cell(x,z+2)||!!f.cell(x,z-2);
  f.span=(x,z)=>{ let lo=1e9, hi=-1e9; for(const [a,b] of [[0,0],[2,0],[-2,0],[0,2],[0,-2]]){ const L=f.cell(x+a,z+b); if(L){ lo=Math.min(lo,L.lo); hi=Math.max(hi,L.hi); } } return lo>hi?null:[lo,hi]; };
  f.fn=(s,x,y,z)=>{ const L=f.cell(x,z); if(!L||y<L.lo-2||y>L.hi+2) return s; let c=1e9;
    // the walls are rough: worn in folds and hollows, never a pipe
    const nz=0.62*Math.sin(x*0.83+y*0.55+1.7)*Math.sin(z*0.91-y*0.47)+0.34*Math.sin(x*1.9+z*1.3)*Math.sin(y*1.45+z*0.8);
    // each stretch keeps its own floor: where two meet, or a way comes down into a hall, the higher one runs on as a ramp
    const n=L.s.length; for(let i=0;i<n;i++){ const q=L.s[i], dx=q.b[0]-q.a[0], dz=q.b[1]-q.a[1], t=clamp(((x-q.a[0])*dx+(z-q.a[1])*dz)/(dx*dx+dz*dz||1),0,1), d=Math.hypot(x-q.a[0]-dx*t,z-q.a[1]-dz*t), fl=q.a[2]+(q.b[2]-q.a[2])*t, dy=(y-(fl+q.R*0.35*q.v))/(1.1*q.v);
      F23a[i]=Math.max(Math.sqrt(d*d+dy*dy)-q.R+nz,fl-y); F23w[i]=Math.min(fl-y,q.R*0.5+(fl-y)*0.7-d); F23f[i]=fl-y; }
    for(let i=0;i<n;i++){ let v=F23a[i]; if(v>=c) continue; for(let k=0;k<n;k++) if(k!==i&&F23f[k]<3.6&&F23w[k]>v) v=F23w[k]; if(v<c) c=v; }
    for(const h of L.h){ const dx=(x-h.x)/h.rx, dz=(z-h.z)/h.rz, dy=(y-(h.f+h.h*0.25))/h.h; let v=Math.max((Math.sqrt(dx*dx+dy*dy+dz*dz)-1)*Math.min(h.rx,h.rz,h.h)+nz*1.3,h.f-y); if(v>=c) continue; for(let k=0;k<n;k++) if(F23w[k]>v) v=F23w[k]; if(v<c) c=v; }
    return Math.min(s,c); };
  f.blk=(x,z)=>Math.hypot(x-M.x,z-M.z)<R0*1.25+3;
  return f;
}
const F23a=new Float64Array(99), F23w=new Float64Array(99), F23f=new Float64Array(99);
const angW23=a=>((a+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;
// how far down a spot of a deep cave lies below its mouth, 0 to 1
// ---- what grows and stands in the dark: crystals that give light, pale glowing caps, fangs of stone, pools, old pit props ----
const CAVES23=new Map(); let cv23T=0;
const CRYS23=['#57d9ff','#8a7bff','#5dffc0','#ffb14d'];
const CV23=(()=>{ const sp=new THREE.ConeGeometry(0.5,1,7,3); { const p=sp.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i), k=1+0.22*Math.sin(y*9+p.getX(i)*7); p.setX(i,p.getX(i)*k); p.setZ(i,p.getZ(i)*k); } sp.translate(0,0.5,0); sp.computeVertexNormals(); }
  const cr=new THREE.CylinderGeometry(0.16,0.26,1,6,1); { const p=cr.attributes.position; const t=new THREE.ConeGeometry(0.16,0.34,6); t.translate(0,0.67,0); const g=merge([{g:cr,c:'#ffffff'},{g:t,c:'#ffffff'}]); g.translate(0,0.5,0); cr.g2=g; }
  const cap=new THREE.SphereGeometry(0.5,10,5,0,6.2832,0,1.6); cap.scale(1,0.62,1); cap.translate(0,0.8,0); const stem=new THREE.CylinderGeometry(0.09,0.14,0.85,6); stem.translate(0,0.42,0);
  return {spike:sp,crys:cr.g2,cap,stem}; })();
const rock23=matOf('#4d463e'), stem23=matOf('#8f8a78'), capM23=new THREE.MeshPhongMaterial({color:'#1d5a50',emissive:'#3fd8b4',emissiveIntensity:0.4,shininess:20}), pool23=new THREE.MeshPhongMaterial({color:'#06242c',emissive:'#04303a',emissiveIntensity:0.5,shininess:160,specular:'#8fd8ee',transparent:true,opacity:0.8}), prop23=matOf('#4a3524');
const crysMat23=CRYS23.map(c=>new THREE.MeshPhongMaterial({color:new THREE.Color(c).multiplyScalar(0.5),emissive:c,emissiveIntensity:0.2,shininess:60,specular:'#556066',flatShading:true}));
function caveDress23(f){
  const g=new THREE.Group(), sd=(Math.round(f.mouth.x)*73856093^Math.round(f.mouth.z)*19349663)>>>0, r=mulberry(sd), hue=Math.floor(r()*4), spikes=[], crys=[], caps=[], M4b=new THREE.Matrix4(), Q=new THREE.Quaternion(), E=new THREE.Euler(), V=new THREE.Vector3(), Sc=new THREE.Vector3();
  const mat=(x,y,z,rx,ry,rz,sx,sy,sz)=>{ Q.setFromEuler(E.set(rx,ry,rz)); return M4b.clone().compose(V.set(x,y,z),Q,Sc.set(sx,sy,sz)); };
  // (found by looking: the true floor and roof under and over a spot)
  const floor=(x,y,z)=>{ let yy=y+1.2; if(sField(x,yy,z)>0) return null; for(let q=0;q<14;q++){ if(sField(x,yy-0.4,z)>0) return yy-0.2; yy-=0.4; } return null; };
  const roof=(x,y,z)=>{ for(let q=0;q<44;q++){ if(sField(x,y+1+q*0.5,z)>0) return y+1+q*0.5; } return null; };
  const cluster=(x,y,z,n,s)=>{ for(let q=0;q<n;q++){ const a=r()*6.28, d=q?0.3+r()*0.7*s:0, px=x+Math.cos(a)*d, pz=z+Math.sin(a)*d, fy=floor(px,y,pz); if(fy===null) continue; const h=(0.7+r()*1.3)*s; crys.push(mat(px,fy-0.12,pz,Math.sin(a)*0.45*(q?1:0.2),r()*6,-Math.cos(a)*0.45*(q?1:0.2),s*(0.8+r()*0.6),h,s*(0.8+r()*0.6))); } };
  f.S.forEach((s,i)=>{ if(i<2) return; const dx=s.b[0]-s.a[0], dz=s.b[1]-s.a[1], L=Math.hypot(dx,dz)||1, nx=-dz/L, nz=dx/L; for(let q=0;q<3;q++){ const t=r(), sdv=r()<0.5?-1:1, o=s.R*(0.62+r()*0.22)*sdv, x=s.a[0]+dx*t+nx*o, z=s.a[1]+dz*t+nz*o, y=s.a[2]+(s.b[2]-s.a[2])*t, v=r(), fy=floor(x,y,z); if(fy===null) continue;
      if(v<0.5){ const h=0.6+r()*1.5; spikes.push(mat(x,fy-0.15,z,0,r()*6,0,0.55+r()*0.5,h,0.55+r()*0.5)); } else if(v<0.64) cluster(x,fy,z,3+Math.floor(r()*3),0.55+r()*0.5); else if(v<0.8) for(let k=0;k<4;k++){ const px=x+(r()-0.5)*1.2, pz=z+(r()-0.5)*1.2, fy2=floor(px,fy,pz); if(fy2!==null){ const c=0.28+r()*0.5; caps.push(mat(px,fy2-0.05,pz,0,r()*6,0,c,c*(0.9+r()*0.6),c)); } } }
    { const t=r(), o=(r()-0.5)*s.R*1.1, x=s.a[0]+dx*t+nx*o, z=s.a[1]+dz*t+nz*o, y=s.a[2]+(s.b[2]-s.a[2])*t, ry=roof(x,y,z); if(ry!==null&&ry-y>3.4){ const h=0.5+r()*Math.min(2.4,(ry-y)*0.3); spikes.push(mat(x,ry+0.25,z,Math.PI,r()*6,0,0.4+r()*0.5,h,0.4+r()*0.5)); } } });
  for(const c of f.halls){ const m=c.great?26:8; for(let q=0;q<m;q++){ const a=r()*6.28, d=0.5+r()*0.38, x=c.x+Math.cos(a)*c.rx*d, z=c.z+Math.sin(a)*c.rz*d, fy=floor(x,c.f,z), v=r(); if(fy===null) continue; if(v<0.45){ const h=1+r()*(c.great?4:2); spikes.push(mat(x,fy-0.2,z,0,r()*6,0,0.7+r()*0.9,h,0.7+r()*0.9)); } else if(v<0.75) cluster(x,fy,z,4+Math.floor(r()*4),(c.great?1.3:0.8)+r()*0.8); else { const s=0.5+r()*(c.great?1.4:0.6); caps.push(mat(x,fy-0.05,z,0,r()*6,0,s,s*1.2,s)); } }
    for(let q=0;q<m;q++){ const a=r()*6.28, d=r()*0.75, x=c.x+Math.cos(a)*c.rx*d, z=c.z+Math.sin(a)*c.rz*d, ry=roof(x,c.f,z); if(ry===null) continue; const h=0.8+r()*c.h*0.28; spikes.push(mat(x,ry+0.3,z,Math.PI,r()*6,0,0.5+r()*0.8,h,0.5+r()*0.8)); }
    if(c.great){ const p=new THREE.Mesh(new THREE.CircleGeometry(1,28),pool23); p.rotation.x=-Math.PI/2; p.scale.set(c.rx*0.36,c.rz*0.36,1); p.position.set(c.x,c.f+0.07,c.z); g.add(p); const rim=[]; for(let q=0;q<16;q++){ const a=q/16*6.283+r()*0.2; rim.push(mat(c.x+Math.cos(a)*c.rx*0.37,c.f-0.12,c.z+Math.sin(a)*c.rz*0.37,0,r()*6,0,0.9+r()*0.6,0.35+r()*0.3,0.9+r()*0.6)); } spikes.push(...rim); } }
  for(const d of f.deco) cluster(d.x,d.y,d.z,d.n+2,d.s);
  // props and a lintel at the first turns: someone worked here once
  const props=[]; for(const s of f.S.slice(1,4)){ const a=Math.atan2(s.b[0]-s.a[0],s.b[1]-s.a[1]), cx=s.b[0], cz=s.b[1], w=s.R*0.72, fy=s.b[2], H=3.1; for(const q of [-1,1]) props.push(mat(cx+Math.cos(a)*w*q,fy+H/2-0.2,cz-Math.sin(a)*w*q,0,a,0,0.26,H+0.4,0.26)); props.push(mat(cx,fy+H,cz,0,a,0,w*2+0.7,0.28,0.32)); }
  const put=(geo,m,L,col)=>{ if(!L.length) return; const I=new THREE.InstancedMesh(geo,m,L.length); L.forEach((x,i)=>I.setMatrixAt(i,x)); I.instanceMatrix.needsUpdate=true; I.frustumCulled=false; g.add(I); };
  put(CV23.spike,rock23,spikes); put(CV23.crys,crysMat23[hue],crys); put(CV23.cap,capM23,caps); put(CV23.stem,stem23,caps); put(CGEO.box,prop23,props);
  scene.add(g); return g;
}
function caves23Tick(dt){
  // (the sea's level runs on through the rock: deep in a cave it is not drawn)
  if(player) WATR.mesh.visible=!(player.under&&player.y<groundAt(player.x,player.z)-5);
  cv23T-=dt; if(cv23T>0) return; cv23T=0.5; if(GEN<23||!player) return; const x=player.x, z=player.z, on=new Set();
  for(const f of features) if(f.deep){ if(x>f.x0-30&&x<f.x1+30&&z>f.z0-30&&z<f.z1+30&&(player.under||Math.hypot(f.mouth.x-x,f.mouth.z-z)<70)){ on.add(f); if(!CAVES23.has(f)) CAVES23.set(f,caveDress23(f)); } }
  for(const [f,g] of CAVES23) if(!on.has(f)){ scene.remove(g); g.traverse(o=>{ if(o.isInstancedMesh) o.dispose&&o.dispose(); }); CAVES23.delete(f); }
}
function caves23Clear(){ for(const g of CAVES23.values()) scene.remove(g); CAVES23.clear(); }
