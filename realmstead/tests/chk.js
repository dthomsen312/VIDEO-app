// faults in a town: things that stand in each other, and doors nobody can walk to
window.CHK=(c,verbose)=>{ const R=realmstead, out={kind:c.kind,n:c.houses.length,houseWall:0,houseHouse:0,houseStreet:0,houseStair:0,houseDecor:0,wallStreet:0,castleHouse:0,doorShut:0,gateShut:0,ex:[]};
  const ax=o=>{ const t=o.rot!==undefined?o.rot:(o.ry||0); return [Math.cos(t),-Math.sin(t),Math.sin(t),Math.cos(t)]; };   // local x axis, local z axis in world
  const box=(x,z,rot,hx,hz)=>({x,z,rot,hx,hz});
  const sat=(A,B)=>{ const a=ax(A), b=ax(B), dx=B.x-A.x, dz=B.z-A.z; let m=1e9; for(const [ux,uz] of [[a[0],a[1]],[a[2],a[3]],[b[0],b[1]],[b[2],b[3]]]){ const ra=A.hx*Math.abs(a[0]*ux+a[1]*uz)+A.hz*Math.abs(a[2]*ux+a[3]*uz), rb=B.hx*Math.abs(b[0]*ux+b[1]*uz)+B.hz*Math.abs(b[2]*ux+b[3]*uz), d=ra+rb-Math.abs(dx*ux+dz*uz); if(d<=0) return 0; m=Math.min(m,d); } return m; };
  const circ=(A,x,z,r)=>{ const a=ax(A), dx=x-A.x, dz=z-A.z, lx=dx*a[0]+dz*a[1], lz=dx*a[2]+dz*a[3], qx=Math.max(Math.abs(lx)-A.hx,0), qz=Math.max(Math.abs(lz)-A.hz,0); return Math.max(0,r-Math.hypot(qx,qz)); };
  const H=c.houses.map(h=>({h,b:box(h.x,h.z,h.ry,h.w/2+.3,h.d/2+.35)}));
  const walls=c.cols.filter(w=>w.wall&&!w.post), posts=c.cols.filter(w=>w.wall&&w.post), dec=c.cols.filter(w=>w.house&&!w.own);
  const hit=(k,h,v)=>{ if(v>.12){ out[k]++; if(out.ex.length<6) out.ex.push([k,Math.round(h.x-c.x),Math.round(h.z-c.z),Math.round(v*100)/100]); return true; } return false; };
  for(let i=0;i<H.length;i++){ const {h,b}=H[i];
    for(const w of walls) if(Math.abs(w.x-h.x)+Math.abs(w.z-h.z)<30&&hit('houseWall',h,sat(b,w))) break;
    for(const w of posts) if(hit('houseWall',h,circ(b,w.x,w.z,w.pr))) break;
    for(let j=i+1;j<H.length;j++) if(Math.hypot(h.x-H[j].h.x,h.z-H[j].h.z)<24&&hit('houseHouse',h,sat(b,H[j].b))) {}
    for(const r of c.ramps||[]) if(r.rail&&hit('houseStair',h,sat(b,r))) break;
    for(const w of dec) if(Math.abs(w.x-h.x)+Math.abs(w.z-h.z)<24&&hit('houseDecor',h,w.post?circ(b,w.x,w.z,w.pr):sat(b,w))) break;
    if(c.castle&&hit('castleHouse',h,sat(b,box(c.x,c.z,0,c.castle+1.5,c.castle+1.5)))) {}
    const a=ax(b); let st=0; for(let u=-1;u<=1.001;u+=.25) for(let v=-1;v<=1.001;v+=.25){ const x=h.x+a[0]*u*h.w/2+a[2]*v*h.d/2, z=h.z+a[1]*u*h.w/2+a[3]*v*h.d/2; if(R.paveOne(c,x,z)===1) st++; } if(st>2) hit('houseStreet',h,1); }
  // can a person walk from outside the first gate to every door? (half-metre squares, nothing solid within 0.4 m)
  const ext=c.R+26, cs=.5, n=Math.ceil(2*ext/cs), g=new Uint8Array(n*n), at=(x,z)=>{ const i=Math.floor((x-c.x+ext)/cs), j=Math.floor((z-c.z+ext)/cs); return i<0||j<0||i>=n||j>=n?-1:j*n+i; };
  for(const w of c.cols){ if(w.gate) continue; const gy=R.groundAt(w.x,w.z); if(w.lo!==undefined&&w.lo>gy+1.7) continue; if(w.hi!==undefined&&w.hi<gy+.5) continue; const r=(w.post?w.pr:Math.hypot(w.hx,w.hz))+.5; for(let x=w.x-r;x<=w.x+r;x+=cs) for(let z=w.z-r;z<=w.z+r;z+=cs){ const k=at(x,z); if(k<0||g[k]) continue; if(w.post?Math.hypot(x-w.x,z-w.z)<w.pr+.35:circ(w,x,z,.35)>0) g[k]=1; } }
  for(const r of c.ramps||[]) if(r.rail){ const rr=Math.hypot(r.hx,r.hz); for(let x=r.x-rr;x<=r.x+rr;x+=cs) for(let z=r.z-rr;z<=r.z+rr;z+=cs){ const k=at(x,z); if(k>=0&&circ(r,x,z,.2)>0) g[k]=1; } }
  const st=[]; const G=c.gates[0]; const sx=G?G.x+Math.cos(G.a)*5:c.anchor.x, sz=G?G.z+Math.sin(G.a)*5:c.anchor.z; let k0=at(sx,sz); if(k0>=0){ g[k0]=2; st.push(k0); } while(st.length){ const k=st.pop(); for(const d of [1,-1,n,-n]){ const q=k+d; if(q>=0&&q<n*n&&!g[q]){ g[q]=2; st.push(q); } } }
  const reach=(x,z)=>{ for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const k=at(x+a*cs,z+b*cs); if(k>=0&&g[k]===2) return true; } return false; };
  for(const {h} of H) if(!h.door||!reach(h.door.x+(Math.cos(h.ry)*(h.doorX||0)),h.door.z-(Math.sin(h.ry)*(h.doorX||0)))) hit('doorShut',h,1);
  for(const q of c.gates) if(!reach(q.x-Math.cos(q.a)*4,q.z-Math.sin(q.a)*4)||!reach(q.x+Math.cos(q.a)*4,q.z+Math.sin(q.a)*4)) out.gateShut++;
  // how near the road outside comes to each gate
  out.gates=c.gates.filter(q=>q.ring!=='inner').length; out.gateNoRoad=0; for(const q of c.gates){ if(q.ring==='inner') continue; const x=q.x+Math.cos(q.a)*9, z=q.z+Math.sin(q.a)*9; let b=1e9; for(const r of R.roads) for(const p of r.pts||[]) b=Math.min(b,Math.hypot(p[0]-x,p[1]-z)); if(b>7) out.gateNoRoad++; }
  // how steep the ground is along the streets
  let mx=0; for(const N of c.nodes) mx=Math.max(mx,R.slopeAt(N.x,N.z)); out.steepStreet=Math.round(mx*100)/100; if(!verbose) delete out.ex; return out; };
