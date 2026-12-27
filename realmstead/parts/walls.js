// ================= a town's walls (edits158) =================
// Every stretch, tower and gatehouse was a stack of plain blocks that ran into its neighbours: stretches 15 cm into the next one, each
// with its own shade of stone; towers with flat slabs standing out past their round foot; tops and floors in one plane. Now each
// stretch is one shape cut to meet the next at the corner between them (its measures are its colliders': 1.8 m through, a breastwork
// from 0.42 to 0.9 m out, a rail inside), and each kind of tower is one round shape with doorways where the walk goes through.
//
// ---- shapes of flat and turned faces, each point with the light it should have (nothing is bent: clayGeo leaves them alone) ----
const wallShape=()=>{ const P=[], N=[], I=[];
  const face=(L,n)=>{ const k=P.length/3; L.forEach((p,i)=>{ P.push(p[0],p[1],p[2]); const q=n[0].length?n[i]:n; N.push(q[0],q[1],q[2]); }); for(let i=2;i<L.length;i++) I.push(k,k+i-1,k+i); };
  const S={face,
    // a profile of points (z, y) run along x from e0+m0*z to e1+m1*z (m: how the end is cut); up on the far side, over the top, down on the near
    run(L,a,b){ for(let i=1;i<L.length;i++){ const [z0,y0]=L[i-1], [z1,y1]=L[i], d=Math.hypot(z1-z0,y1-y0); if(d<1e-4) continue; face([[a[0]+a[1]*z0,y0,z0],[b[0]+b[1]*z0,y0,z0],[b[0]+b[1]*z1,y1,z1],[a[0]+a[1]*z1,y1,z1]],[0,-(z1-z0)/d,(y1-y0)/d]); } },
    // its end, at x = e+m*z, facing the way of s
    end(z0,z1,y0,y1,e,s){ const l=Math.hypot(1,e[1]), n=[s/l,0,-s*e[1]/l], x=z=>e[0]+e[1]*z; const L=[[x(z1),y0,z1],[x(z0),y0,z0],[x(z0),y1,z0],[x(z1),y1,z1]]; face(s>0?L:L.reverse(),n); },
    // a profile of points (r, y) turned about the upright from angle a0 to a1 (from +x toward +z), in n steps
    turn(L,a0,a1,n){ for(let i=1;i<L.length;i++){ const [r0,y0]=L[i-1], [r1,y1]=L[i], d=Math.hypot(r1-r0,y1-y0); if(d<1e-4) continue; const nr=(y1-y0)/d, ny=-(r1-r0)/d;
      const k0=P.length/3, one=r1<1e-4; for(let k=0;k<=n;k++){ const u=a0+(a1-a0)*k/n, c=Math.cos(u), q=Math.sin(u); P.push(c*r0,y0,q*r0); N.push(c*nr,ny,q*nr); if(!one){ P.push(c*r1,y1,q*r1); N.push(c*nr,ny,q*nr); } }
      if(one){ P.push(0,y1,0); N.push(0,ny,0); for(let k=0;k<n;k++) I.push(k0+k+1,k0+k,k0+n+1); } else for(let k=0;k<n;k++){ const g=k0+k*2; I.push(g+2,g,g+1,g+2,g+1,g+3); } } },
    // the end of such a piece at angle a, between two radii and two heights, facing on (s 1) or back
    side(r0,r1,y0,y1,a,s){ const c=Math.cos(a), q=Math.sin(a), L=[[c*r0,y0,q*r0],[c*r1,y0,q*r1],[c*r1,y1,q*r1],[c*r0,y1,q*r0]]; face(s>0?L:L.reverse(),[-q*s,0,c*s]); },
    box(x0,x1,y0,y1,z0,z1,o){ o=o||''; if(!/r/.test(o)) face([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0]); if(!/l/.test(o)) face([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0]);
      if(!/f/.test(o)) face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1]); if(!/k/.test(o)) face([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1]);
      if(!/t/.test(o)) face([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0]); if(!/b/.test(o)) face([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0]); },
    geo(key){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setIndex(I); g.userData.clayI=g; g.userData.hk=strHash(key)%1e6+1e6; return g; } };
  return S; };
const WTONE={stone:'#a7a196',tower:'#9d978c',band:'#8f8a80',rail:'#b3ada1',dark:'#25221f'};

// where each stretch ends and how it is cut there: s.ends=[[x, slope], [x, slope]] in its own frame, s.by=[the neighbour at either end],
// s.cn the side (-1, 1) on which it turns the corner of a square town. Two that meet share the line halfway between their faces.
function wallJoins(c){
  if(c._wj===c.segs) return; c._wj=c.segs; const M=new Map(), key=(x,z)=>Math.round(x/0.8)*100003+Math.round(z/0.8), at=[];
  for(const s of c.segs){ const l=(s.len-0.15)/2, X=[Math.cos(s.ry),-Math.sin(s.ry)], Z=[Math.sin(s.ry),Math.cos(s.ry)]; s.ends=[[-s.len/2,0],[s.len/2,0]]; s.by=[null,null]; s.cn=0;
    at.push({s,k:-1,x:s.x,z:s.z,X,Z}); for(const e of [0,1]) at.push({s,k:e,x:s.x+X[0]*(e?l:-l),z:s.z+X[1]*(e?l:-l),X,Z}); }
  for(const p of at){ const K=key(p.x,p.z); let L=M.get(K); if(!L) M.set(K,L=[]); L.push(p); }
  for(const p of at){ let q=null, bd=0.3; const i=Math.round(p.x/0.8), j=Math.round(p.z/0.8); for(let a=-1;a<2;a++) for(let b=-1;b<2;b++) for(const o of M.get((i+a)*100003+j+b)||[]){ if(o.s===p.s||(o.k<0)!==(p.k<0)) continue; const d=Math.hypot(o.x-p.x,o.z-p.z); if(d<bd){ bd=d; q=o; } } if(!q) continue;
    const A=p.s, mx=p.Z[0]+q.Z[0], mz=p.Z[1]+q.Z[1], u=mx*p.X[0]+mz*p.X[1], w=mx*p.Z[0]+mz*p.Z[1]; if(w<0.3) continue; const m=u/w, dx=(p.x+q.x)/2-A.x, dz=(p.z+q.z)/2-A.z, e=[dx*p.X[0]+dz*p.X[1]-m*(dx*p.Z[0]+dz*p.Z[1]),m];
    if(p.k<0){ const sd=Math.sign(p.X[0]*q.Z[0]+p.X[1]*q.Z[1]); if(!sd) continue; A.cn=sd; A.ends[sd>0?1:0]=e; A.by[sd>0?1:0]=q.s; }   // (two walls of a square town cross at its corner: each is kept on its own side of it)
    else { A.ends[p.k]=e; A.by[p.k]=q.s; } }
  // one that would run in over a gateway ends where the gatehouse does
  for(const g of c.arches) for(const s of c.segs) if(Math.hypot(s.x-g.x,s.z-g.z)<8) for(const e of [0,1]){ if(s.by[e]) continue; const tx=Math.cos(g.ry), tz=-Math.sin(g.ry), X=[Math.cos(s.ry),-Math.sin(s.ry)], Z=[Math.sin(s.ry),Math.cos(s.ry)], u=(s.x-g.x)*tx+(s.z-g.z)*tz, xu=X[0]*tx+X[1]*tz, zu=Z[0]*tx+Z[1]*tz, sd=Math.sign(u), v=Math.min(...[-1.25,1.05].map(z=>sd*(u+(s.ends[e][0]+s.ends[e][1]*z)*xu+z*zu)));
    if(sd&&v<GATE_X&&Math.abs(xu)>0.5) s.ends[e]=[(sd*GATE_X-u)/xu,-zu/xu]; }
}
const GATE_X=3.15;   // half the length of a gatehouse, from the middle of one tower's side to the other's
// a stretch: the wall with its breastwork and merlons, the course under the walk, the rail
function wallStretch(s,T){
  const [a,b]=s.ends, free=e=>!s.by[e]||s.by[e].broken, cut=[free(0),free(1)], rl=e=>free(e)||!s.by[e].par, k=[T,a[0],a[1],b[0],b[1]].map(v=>Math.round(v*1000)).join()+cut;
  const W=wallShape(), l=(b[0]-a[0])/2, mid=(a[0]+b[0])/2;
  W.run([[0.9,-3],[0.9,T-0.32],[1.0,T-0.32],[1.0,T-0.13],[0.9,T-0.05],[0.9,T+1.0],[0.94,T+1.0],[0.94,T+1.07],[0.9,T+1.1],[0.42,T+1.1],[0.38,T+1.07],[0.38,T+1.0],[0.42,T+1.0],[0.42,T],[-0.9,T],[-0.9,-3]],a,b);
  for(const e of [0,1]) if(cut[e]){ const E=e?b:a, q=e?1:-1; W.end(-0.9,0.9,-3,T,E,q); W.end(0.42,0.9,T,T+1.1,E,q); W.end(0.9,1.0,T-0.32,T-0.1,E,q); }
  // the merlons, each with a ridge along its top that throws the rain off (one near either end; at a corner only on the side that is kept)
  for(const q of [-1,1]){ if(s.cn===q||l<1) continue; const x=(s.cn?mid:q*Math.max(0.6,l-0.72)+mid), x0=x-0.45, x1=x+0.45, y0=T+1.1, y1=T+1.72, y2=T+1.9;
    W.box(x0,x1,y0,y1,0.44,0.88,'tb'); W.face([[x0,y1,0.88],[x1,y1,0.88],[x1,y2,0.66],[x0,y2,0.66]],[0,0.774,0.633]); W.face([[x1,y1,0.44],[x0,y1,0.44],[x0,y2,0.66],[x1,y2,0.66]],[0,0.774,-0.633]); W.face([[x1,y1,0.88],[x1,y1,0.44],[x1,y2,0.66]],[1,0,0]); W.face([[x0,y1,0.44],[x0,y1,0.88],[x0,y2,0.66]],[-1,0,0]); }
  const B=wallShape(); B.run([[-0.9,T-0.42],[-1.25,T-0.45],[-1.25,T-0.68],[-0.9,T-0.74]],a,b); for(const e of [0,1]) if(cut[e]) B.end(-1.25,-0.9,T-0.7,T-0.44,e?b:a,e?1:-1);
  let R=null; if(s.par){ R=wallShape(); R.run([[-0.72,T],[-0.72,T+0.92],[-0.75,T+0.95],[-0.92,T+0.95],[-0.95,T+0.92],[-0.95,T-0.08],[-0.9,T-0.08]],a,b); for(const e of [0,1]) if(rl(e)){ R.end(-0.95,-0.72,T,T+0.94,e?b:a,e?1:-1); R.end(-0.95,-0.9,T-0.08,T,e?b:a,e?1:-1); } }
  return [W.geo('w'+k+s.cn),B.geo('b'+k),R&&R.geo('r'+k+rl(0)+rl(1))];
}
// ---- towers, one shape for each size ----
// room: 2 walled on both sides of the walk (doorways where it goes through), 1 on the outer side with posts to the town, 0 none
const WTOWERS=new Map();
function wallTower(r,room){
  const key=r+'/'+room; let G=WTOWERS.get(key); if(G) return G; const W=wallShape(), PI=Math.PI, y1=room?2.55:-0.4;
  if(room){ const a=Math.asin(0.45/r), b=Math.asin(0.76/r), ri=r-0.42, L=[[r,-0.03],[r,2.1]], K=[[ri,2.1],[ri,-0.03]];
    const wall=(u,v,n)=>{ W.turn(L,u,v,n); W.turn(K,u,v,n); W.side(ri,r,-0.03,2.1,u,-1); W.side(ri,r,-0.03,2.1,v,1); };
    wall(a,PI-a,18); if(room===2) wall(PI+b,2*PI-b,17); else for(const p of [-1,1]) wall(1.5*PI+p*0.62-0.09,1.5*PI+p*0.62+0.09,2);
    W.turn([[ri,2.1],[r,2.1],[r,2.6]],0,2*PI,24); W.turn([[ri,2.62],[ri,2.1]],0,2*PI,24); W.turn([[ri,2.61],[0,2.61]],0,2*PI,24); }   // the ring over the doorways; the ceiling
  // the head: carried out on corbels, a breastwork round it and eight merlons (T+2.95: where the archers stand)
  { const R=r+0.24, f=room?2.95:0, q=f-0.35, z=R-0.34; W.turn([[r,q-0.02],[R,q-0.02],[R,f+0.62],[R+0.04,f+0.62],[R+0.04,f+0.69],[R,f+0.72],[z,f+0.72],[z,f]],0,2*PI,24); W.turn([[z,f],[0,f]],0,2*PI,24);
    for(let i=0;i<16;i++){ const a=(i+0.5)/16*2*PI, w=0.06; W.turn([[r,q-0.4],[r+0.1,q-0.36],[R-0.04,q-0.14],[R-0.04,q]],a-w,a+w,1); W.side(r,R-0.04,q-0.2,q,a-w,-1); W.side(r,R-0.04,q-0.2,q,a+w,1); }
    for(let i=0;i<8;i++){ const a=i/8*2*PI, w=0.24, t=f+1.3; W.turn([[R-0.02,f+0.72],[R-0.02,t-0.16],[R-0.17,t],[z+0.02,t-0.16],[z+0.02,f+0.72]],a-w,a+w,3); for(const s of [-1,1]) W.side(z+0.02,R-0.02,f+0.72,t-0.16,a+s*w,s); } }
  G={head:W.geo('t'+key),y1}; WTOWERS.set(key,G); return G;
}
function* wallPartsGen(c,put,fc,at,pause){
  const wh=c.K.wallH; if(!wh) return; const PS=PSURF, stop=pause||(()=>false); wallJoins(c);
  for(const s of c.segs){
    if(s.broken){ const B=at(s.x,s.y,s.z,s.ry); for(let i=0;i<9;i++){ const h=k=>hash2(Math.round(s.x*7)+i,Math.round(s.z*7)+k,611); put(B,CGEO.box,(i-4)*s.len/8,0.16+h(1)*0.55,(h(2)-0.5)*1.9,h(3)*6,0.7+h(4)*0.8,0.5+h(5)*0.6,0.6+h(6)*0.5,WTONE.band,undefined,(h(7)-0.5)*0.9); } continue; }
    const B=at(s.x,s.y,s.z,s.ry), T=s.top!==undefined?s.top-s.y:wh, [w,b,r]=wallStretch(s,T);
    PSURF=1; put(B,w,0,0,0,0,1,1,1,WTONE.stone); put(B,b,0,0,0,0,1,1,1,WTONE.band); if(r) put(B,r,0,0,0,0,1,1,1,WTONE.rail);
    // where the walls of a square town meet, each runs on past the other a little: a buttress with a sloping head
    if(s.cn){ const x=s.cn*(0.9+(s.len/2-0.9)/2), l=s.len/2-0.9, ry=s.cn>0?0:Math.PI; if(l>0.2){ put(B,CGEO.fbox,x,(T-1.9-3)/2,0,0,l,T-1.9+3,1.66,WTONE.stone); put(B,CGEO.wedge,x,T-1.9,0,ry,l,1.0,1.66,WTONE.band); } }
    PSURF=PS; if(stop()) yield; }
  for(const t of c.wtowers){
    const astride=t.top!==undefined, B=at(t.x,t.y,t.z,astride?t.ry:0), T=astride?t.top-t.y:t.h, room=!astride?0:t.r>2.2?1:2, G=wallTower(t.r,room), f=T+(astride?2.95:0), R=t.r+0.24;
    PSURF=1; put(B,CGEO.cyl,0,(T-3.015)/2,0,0,t.r,T+2.985,t.r,WTONE.tower); put(B,G.head,0,T,0,0,1,1,1,WTONE.tower);
    if(astride) put(B,CGEO.cyl,0,T-0.21,0,0,t.r+0.1,0.19,t.r+0.1,WTONE.tower);
    PSURF=0; if(astride) for(const a of [Math.PI/2-0.62,Math.PI/2,Math.PI/2+0.62]) put(B,CGEO.fbox,Math.cos(a)*(t.r-0.012),T+1.3,Math.sin(a)*(t.r-0.012),Math.PI/2-a,0.1,0.85,0.06,WTONE.dark);
    PSURF=PS;
    // a roof, where there is one, rides on posts above the archers' heads, so the defenders show and their arrows leave through the gaps
    if(t.cone){ for(let i=0;i<8;i+=2){ const a=i/8*6.2832; put(B,CGEO.box,Math.cos(a)*(R-0.17),f+1.7,Math.sin(a)*(R-0.17),-a,0.17,1.0,0.17,'#6b4f37'); } put(B,CGEO.cone,0,f+3.9,0,0,t.r*1.15,3.6,t.r*1.15,fc); }
    if(stop()) yield; }
  // stone stairs up the inside of the wall to the walk, with a railing on the open side
  for(const r of c.ramps||[]){
    if(r.flat) continue;
    const B=at(r.x,0,r.z,r.rot), n=Math.max(6,Math.round(Math.abs(r.y1-r.y0)/0.3)), base=Math.min(r.y0,r.y1)-1.5, st=2*r.hx/n;
    for(let k=0;k<n;k++){ const lx=-r.hx+(k+0.5)*st, top=r.y0+(r.y1-r.y0)*(r.y1>r.y0?(k+1)/n:k/n), l=(top===r.y0||top===r.y1)?0.006:0; put(B,CGEO.fbox,lx,(top-l+base)/2,0,0,st,top-l-base,r.hz*2,k%2?'#b5afa4':'#aaa499');
      if(r.railSide){ const sd=r.railSide*0.7; if(k%3===0) put(B,CGEO.fbox,lx,top+0.46,sd,0,0.09,0.98,0.09,'#6b4f37'); } }
    // (its rail is one rail, lying along the stair)
    if(r.railSide){ const A=Math.atan2(r.y1-r.y0,2*r.hx), L=Math.hypot(r.y1-r.y0,2*r.hx); put(at(r.x,0,r.z,r.rot-Math.PI/2),CGEO.fbox,r.railSide*0.7,(r.y0+r.y1)/2+st*Math.abs(Math.tan(A))*0.5+0.97,0,0,0.12,0.1,L+0.1,'#7a5a3e',undefined,A); }
    if(stop()) yield; }
  c.arches.forEach((a,ai)=>{
    const gt=c.gates[ai]||{}, B=at(a.x,a.y,a.z,a.ry), tw=c.wtowers.find(t=>t.top!==undefined&&t.r>2.2&&Math.hypot(t.x-a.x,t.z-a.z)<7), T=tw?tw.top-a.y:wh, G=wallGate(T), AC=G.h;
    PSURF=1; put(B,G.wall,0,0,0,0,1,1,1,WTONE.tower); put(B,G.ring,0,0,0,0,1,1,1,WTONE.rail); put(B,G.rail,0,0,0,0,1,1,1,WTONE.rail); PSURF=PS;
    // the realm's cloth hangs from the breastwork over the way in
    put(B,CGEO.fbox,0,T+0.93,1.17,0,1.62,0.06,0.06,'#4a3a2c'); for(const sx of [-1,1]) put(B,CGEO.fbox,sx*0.76,T+0.93,1.09,0,0.05,0.045,0.2,'#4a3a2c'); PSURF=0; put(B,wallCloth(Math.min(3.4,T+0.9-AC-0.62)),0,T+0.9,1.17,0,1,1,1,fc); PSURF=PS;
    if(T>9) for(const sx of [-1,1]){ PSURF=0; put(B,CGEO.fbox,sx*1.75,AC+2.4,1.05,0,0.14,1.2,0.03,WTONE.dark); PSURF=PS; }
    // the gate of iron and oak hangs raised in its arch; a broken one lies in splinters
    if(gt.broken){ for(let i=0;i<7;i++){ const h=k=>hash2(Math.round(a.x*7)+i,Math.round(a.z*7)+k,617); put(B,CGEO.box,(i-3)*0.75,0.1+h(1)*0.12,(h(2)-0.5)*2.4,h(3)*6,0.9+h(4)*0.9,0.12+h(5)*0.1,0.16+h(6)*0.12,'#5a4434',undefined,(h(7)-0.5)*0.4); } }
    else { PSURF=0.3; put(B,portGeo(2),0,AC-0.62,-0.3,0,1,1,1,'#3a3a40'); PSURF=PS; }
  });
}
// ---- a gateway: a round arch between its two towers, the walk running on over it behind the same breastwork ----
const gateArch=T=>clamp(T-1.75,3.7,5.3);   // how high the arch stands (and the gate that falls in it)
// a round arch, half as wide as hw, springing at sp and rising ri, in a wall 2*D through up to Yt: into W the wall's two faces over it and its
// underside, into V its stones, standing 6 cm out from the wall, every other one a longer one
function wallArch(W,V,hw,sp,ri,D,Yt,n){
  const at=(i,k)=>{ const a=Math.PI*i/n; return [-(hw+k)*Math.cos(a),sp+(ri+k)*Math.sin(a)]; }, inw=(i,k)=>{ const a=Math.PI*i/n, x=Math.cos(a)/hw, y=-Math.sin(a)/ri, l=Math.hypot(x,y); return [x/l,y/l]; };
  for(let i=0;i<n;i++){ const p=at(i,0), q=at(i+1,0), a=inw(i), b=inw(i+1);
    W.face([[p[0],p[1],D],[q[0],q[1],D],[q[0],Yt,D],[p[0],Yt,D]],[0,0,1]); W.face([[q[0],q[1],-D],[p[0],p[1],-D],[p[0],Yt,-D],[q[0],Yt,-D]],[0,0,-1]);
    W.face([[p[0],p[1],D],[p[0],p[1],-D],[q[0],q[1],-D],[q[0],q[1],D]],[[a[0],a[1],0],[a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],0]]);
    const k=i%2?0.36:0.46, P1=at(i,k), Q1=at(i+1,k), e=D+0.06, o=Math.hypot(Q1[0]-P1[0],Q1[1]-P1[1])||1, on=[-(Q1[1]-P1[1])/o,(Q1[0]-P1[0])/o];
    for(const s of [1,-1]){ const F=[[p[0],p[1],s*e],[q[0],q[1],s*e],[Q1[0],Q1[1],s*e],[P1[0],P1[1],s*e]]; V.face(s>0?F:F.reverse(),[0,0,s]); const O=[[P1[0],P1[1],s*e],[Q1[0],Q1[1],s*e],[Q1[0],Q1[1],s*D],[P1[0],P1[1],s*D]]; V.face(s>0?O:O.reverse(),[on[0],on[1],0]);
      const U=[[p[0],p[1],s*e],[p[0],p[1],s*D],[q[0],q[1],s*D],[q[0],q[1],s*e]]; V.face(s>0?U:U.reverse(),[[a[0],a[1],0],[a[0],a[1],0],[b[0],b[1],0],[b[0],b[1],0]].slice()); } }
}
const WGATES=new Map();
function wallGate(T){
  const key=Math.round(T*100); let G=WGATES.get(key); if(G) return G; const h=gateArch(T), hw=2.62, ri=Math.min(2.0,h-2.0), sp=h-ri, D=1.05, X=GATE_X, Yt=T-0.32, n=16, W=wallShape(), V=wallShape();
  wallArch(W,V,hw,sp,ri,D,Yt,n);
  for(const s of [-1,1]){ const x0=s>0?hw:-X, x1=s>0?X:-hw; W.face([[x0,-3,D],[x1,-3,D],[x1,Yt,D],[x0,Yt,D]],[0,0,1]); W.face([[x1,-3,-D],[x0,-3,-D],[x0,Yt,-D],[x1,Yt,-D]],[0,0,-1]); const J=[[s*hw,-3,-D],[s*hw,-3,D],[s*hw,sp,D],[s*hw,sp,-D]]; W.face(s>0?J:J.reverse(),[-s,0,0]); }
  const a=[-X,0], b=[X,0]; W.run([[D,Yt],[D+0.1,Yt],[D+0.1,T-0.13],[D,T-0.05],[D,T+1.0],[D+0.04,T+1.0],[D+0.04,T+1.07],[D,T+1.1],[0.42,T+1.1],[0.38,T+1.07],[0.38,T+1.0],[0.42,T+1.0],[0.42,T],[-D,T],[-D,Yt]],a,b);
  for(const s of [-1,1]){ W.end(-D,0.42,T-0.12,T,s>0?b:a,s); W.end(0.42,D,T-0.12,T+1.1,s>0?b:a,s); }
  for(const x of [-1.75,0,1.75]) W.box(x-0.45,x+0.45,T+1.1,T+1.8,0.44,D-0.02,'b');
  const R=wallShape(); R.run([[-0.84,T],[-0.84,T+0.92],[-0.87,T+0.95],[-1.07,T+0.95],[-1.1,T+0.92],[-1.1,T-0.08],[-1.05,T-0.08]],a,b); for(const s of [-1,1]){ R.end(-1.1,-0.84,T,T+0.94,s>0?b:a,s); R.end(-1.1,-D,T-0.08,T,s>0?b:a,s); }
  G={h,wall:W.geo('g'+key),ring:V.geo('v'+key),rail:R.geo('q'+key)}; WGATES.set(key,G); return G;
}
// the realm's cloth, cut to a point at its foot: l long, hung from its top
const WCLOTH=new Map();
function wallCloth(l){ const k=Math.round(l*20); let g=WCLOTH.get(k); if(!g){ l=k/20; const W=wallShape(), L=[[-0.7,-l+0.45,0.02],[0,-l,0.02],[0.7,-l+0.45,0.02],[0.7,0,0.02],[-0.7,0,0.02]]; W.face(L,[0,0,1]); W.face(L.map(p=>[p[0],p[1],-0.02]).reverse(),[0,0,-1]); WCLOTH.set(k,g=W.geo('c'+k)); } return g; }
// a gate that falls: upright bars with points at their feet and flat ones laid over them, a row every 0.62 m; 0 is the points of its feet.
// Only what can be seen is there: the rows up to just over the crown of the arch (portRows), the rest would stand up through the walk
const PORTGEO=[], portRows=(AC,y)=>clamp(Math.ceil((AC+0.1-y)/0.62),2,14);
function portGeo(m){ let g=PORTGEO[m]; if(g) return g; const h=m*0.62+0.16, W=wallShape(), w=2.72, n=13, r=0.04;
  for(let i=0;i<n;i++){ const x=-w+0.12+(2*w-0.24)*i/(n-1); W.box(x-r,x+r,0.16,h,-r,r,'tb'); for(const [ax,az,bx,bz,q] of [[-r,r,r,r,[0,-0.24,0.97]],[r,r,r,-r,[0.97,-0.24,0]],[r,-r,-r,-r,[0,-0.24,-0.97]],[-r,-r,-r,r,[-0.97,-0.24,0]]]) W.face([[x,0,0],[x+bx,0.16,bz],[x+ax,0.16,az]],q); }
  for(let i=0;i<m;i++){ const y=0.4+0.62*i; W.box(-w,w,y-0.045,y+0.045,-0.065,0.065,''); }
  PORTGEO[m]=g=W.geo('p'+m); g.userData.clay=g; return g; }
function wallParts(c,put,fc,at){ for(const _ of wallPartsGen(c,put,fc,at)){} }
// over a gateway: what keeps you on the walk (fx: a fitting, worked out from code, no part of a town's plan; over: high above the street,
// it takes no room there, so ways, stalls and posts pass beneath it)
function gateEdge(c,col,x,z,ry,TOP){ const sx=Math.sin(ry), sz=Math.cos(ry); col({x:x+sx*0.74,z:z+sz*0.74,rot:ry,hx:2.9,hz:0.32,lo:TOP-0.1,hi:TOP+1.1,city:c,br:3,fx:1,over:1}); col({x:x-sx*0.96,z:z-sz*0.96,rot:ry,hx:2.9,hz:0.12,lo:TOP-0.1,hi:TOP+0.95,city:c,br:3,fx:1,over:1}); }

// ================= the great wall round a realm =================
// Every stretch is drawn as one of many of a single shape. Each ends where the next begins, at the corner between them: its two ends are
// cut by two slopes that its colour carries (green and blue; red is its shade), so nothing overlaps and nothing gapes. Its outside is -z.
const tallMat=(()=>{ const m=toonMat({vertexColors:true}), f=m.onBeforeCompile; m.userData.cut=true;
  m.onBeforeCompile=sh=>{ f(sh); sh.vertexShader=sh.vertexShader.replace('#include <color_vertex>','vColor=color*instanceColor.x;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=transformed.z*(position.x>0.0?instanceColor.z:instanceColor.y);'); };
  m.customProgramCacheKey=()=>'tallWall'; return m; })();
let TALLG=null, PILLG=null;
const flatGeo=g=>{ const q=g.toNonIndexed(); q.userData.clay=q; return q; };
// the wall with its walk and the breastwork on its outer edge, a course standing out under them, one merlon with a ridge to throw the rain off
function tallGeo(){ if(TALLG) return TALLG; const W=wallShape(), B=wallShape(), T=TALL_WALL, a=[-1.25,0], b=[1.25,0], t=T+0.85, y1=t+0.52, y2=t+0.68, x=0.58;
  W.run([[0.75,-5.5],[0.75,T],[-0.36,T],[-0.36,t],[-0.75,t],[-0.75,-5.5]],a,b); for(const e of [0,1]){ W.end(-0.75,0.75,-5.5,T,e?b:a,e?1:-1); W.end(-0.75,-0.36,T,t,e?b:a,e?1:-1); }
  W.box(-x,x,t,y1,-0.73,-0.38,'tb'); W.face([[-x,y1,-0.38],[x,y1,-0.38],[x,y2,-0.555],[-x,y2,-0.555]],[0,0.738,0.675]); W.face([[x,y1,-0.73],[-x,y1,-0.73],[-x,y2,-0.555],[x,y2,-0.555]],[0,0.738,-0.675]); W.face([[x,y1,-0.38],[x,y1,-0.73],[x,y2,-0.555]],[1,0,0]); W.face([[-x,y1,-0.73],[-x,y1,-0.38],[-x,y2,-0.555]],[-1,0,0]);
  B.run([[-0.75,T-0.2],[-0.84,T-0.28],[-0.84,T-0.5],[-0.75,T-0.5]],a,b); for(const e of [0,1]) B.end(-0.84,-0.75,T-0.5,T-0.24,e?b:a,e?1:-1);
  return TALLG=merge([{g:flatGeo(W.geo('tw')),c:WTONE.stone,surf:1},{g:flatGeo(B.geo('tb')),c:WTONE.band,surf:1}]); }
// the pillar at either side of a gateway and at every end of the wall, its cap over the merlons
// the arch between the two pillars of a gateway, from the ground at its middle: 3.5 m high, a course and three merlons over it
let ARCHG=null;
function tallArch(){ if(ARCHG) return ARCHG; const W=wallShape(), V=wallShape(), D=0.62, Y=4.7, X=PILLAR+0.96; wallArch(W,V,X,2.0,1.5,D,Y,14);
  V.box(-X,X,Y,Y+0.24,-D-0.08,D+0.08,'rl'); for(const x of [-1.2,0,1.2]) W.box(x-0.32,x+0.32,Y+0.24,Y+0.8,-D,-D+0.36,'b');
  return ARCHG=merge([{g:flatGeo(W.geo('aw')),c:WTONE.tower,surf:1},{g:flatGeo(V.geo('av')),c:WTONE.rail,surf:1}]); }
const PILLAR=0.92;
function pillarGeo(){ if(PILLG) return PILLG; const W=wallShape(), C=wallShape(), T=TALL_WALL, p=PILLAR, q=p+0.14, y=T+1.75, o=p-0.02, top=y+1.35;
  W.box(-p,p,-5.5,y,-p,p,'tb'); for(const [r0,y0,r1,y1] of [[p,T-0.68,p+0.1,T-0.56],[p+0.1,T-0.56,p+0.1,T-0.28],[p+0.1,T-0.28,p,T-0.16]]) for(const [ox,oz] of [[0,1],[1,0],[0,-1],[-1,0]]){ const a=(r,y,e)=>[ox*r+oz*e*r,y,oz*r-ox*e*r], l=Math.hypot(y1-y0,r1-r0); W.face([a(r0,y0,-1),a(r0,y0,1),a(r1,y1,1),a(r1,y1,-1)],[ox*(y1-y0)/l,(r0-r1)/l,oz*(y1-y0)/l]); } C.box(-q,q,y,y+0.3,-q,q,'');
  for(const [ax,az,bx,bz,n] of [[-o,o,o,o,[0,0.68,0.73]],[o,o,o,-o,[0.73,0.68,0]],[o,-o,-o,-o,[0,0.68,-0.73]],[-o,-o,-o,o,[-0.73,0.68,0]]]) C.face([[ax,y+0.3,az],[bx,y+0.3,bz],[0,top,0]],n);
  return PILLG=merge([{g:flatGeo(W.geo('pw')),c:WTONE.tower,surf:1},{g:flatGeo(C.geo('pc')),c:WTONE.rail,surf:1}]); }
// where stretch w meets its neighbour q, in w's own frame: [which end (1, -1), how far along, the slope of the cut]
function tallMeet(w,q){ const c=Math.cos(w.rot), s=Math.sin(w.rot), c2=Math.cos(q.rot), s2=Math.sin(q.rot), dx=q.x-w.x, dz=q.z-w.z, sd=dx*c-dz*s>0?1:-1, k=s+s2, l=c+c2, b=k*s+l*c; if(b<0.3) return null;
  const m=(k*c-l*s)/b, D=s*c2-c*s2; let u=Math.abs(D)>0.02?-(dx*s2+dz*c2)/D:1e9, v=0;   // (where their two lines cross; for two in one line the middle between their ends)
  if(Math.abs(u-sd*w.hx)>0.8){ const jx=(dx+c*sd*w.hx-c2*sd*q.hx)/2, jz=(dz-s*sd*w.hx+s2*sd*q.hx)/2; u=jx*c-jz*s; v=jx*s+jz*c; }
  return [sd,u-m*v,m]; }
// the first one beside a gateway ends in the middle of its pillar, what is drawn and what stops you, and the pillar p stands on that wall's own
// line (where the wall bends round a road, a little off the ring): cutAt, the end that is there
function tallTrim(w,g,p){ const c=Math.cos(w.rot), s=Math.sin(w.rot), u=(p.x-w.x)*c-(p.z-w.z)*s, sd=(g.x-w.x)*c-(g.z-w.z)*s>u?1:-1, far=-sd*w.hx, L=sd*(u-far); if(L<0.05) return;
  p.x=w.x+c*u; p.z=w.z-s*u; const m=(u+far)/2; w.x+=c*m; w.z-=s*m; w.hx=L/2; w.cutAt=sd; }
// a gateway's two pillars a and b, the arch between them and a flag on each, all on the line from one to the other
let tallSide=null; const GATE_L=5.52;
function tallGate(a,b,ga,fac,pillars,arcs,flags,add){ const dx=b.x-a.x, dz=b.z-a.z, L=Math.hypot(dx,dz), rot=Math.atan2(-dz,dx), x=(a.x+b.x)/2, z=(a.z+b.z)/2, k=dz*Math.cos(ga)-dx*Math.sin(ga)<0?-1:1, ox=k*dz/L, oz=-k*dx/L;
  for(const p of [a,b]){ p.rot=rot; pillars.push(p); add(p); flags.push({x:p.x+ox*(PILLAR+0.06),z:p.z+oz*(PILLAR+0.06),y:p.top+1.25,rot:Math.atan2(-ox,-oz),fac}); }
  arcs.push({x,z,rot,y:groundAt(x,z),sx:L/GATE_L}); }
function* tallFinish(ring,n,t,posts,add){
  for(const [i,w] of ring){ if((i&31)===31) yield; let e0=-w.hx, e1=w.hx, m0=0, m1=0; const free=[true,true];
    for(const j of [(i+n-1)%n,(i+1)%n]){ const q=ring.get(j); if(!q||q===w) continue; const M=tallMeet(w,q); if(!M||w.cutAt===M[0]||q.cutAt===-M[0]) continue; if(M[0]>0){ e1=M[1]; m1=M[2]; free[1]=false; } else { e0=M[1]; m0=M[2]; free[0]=false; } }
    const L=Math.max(0.02,(e1-e0)/2.5), c=Math.cos(w.rot), s=Math.sin(w.rot); w.dl=L; w.dx=(e0+e1)/2; w.k0=m0/L; w.k1=m1/L;
    // where the wall ends at a road or a shore, it ends in a pillar; the breastwork stops you where it stands
    for(const e of [0,1]) if(free[e]&&w.cutAt!==(e?1:-1)){ const u=e?e1-0.45:e0+0.45, p={x:w.x+c*u,z:w.z-s*u,rot:w.rot,hx:PILLAR,hz:PILLAR,br:3.2,fac:t.fac,top:w.hi}; posts.push(p); add(p); }
    add({x:w.x-s*0.555,z:w.z-c*0.555,rot:w.rot,hx:w.hx,hz:0.2,lo:w.hi-0.3,hi:w.hi+0.85,br:w.hx+1}); } }
// does something of width r standing at (x,z) stand in a great wall, or in the way through one?
const tallHits=(w,x,z,r)=>{ const c=Math.cos(w.rot), s=Math.sin(w.rot), dx=x-w.x, dz=z-w.z, u=Math.max(0,Math.abs(dx*c-dz*s)-w.hx), v=Math.max(0,Math.abs(dx*s+dz*c)-0.85); return u*u+v*v<r*r; };
function inTall(x,z,r){ const i=Math.floor(x/WG)+5000, j=Math.floor(z/WG)+5000; for(let a=-1;a<2;a++) for(let b=-1;b<2;b++){ const L=wallGrid.get((i+a)*10007+j+b); if(L) for(const w of L) if(w.tall&&tallHits(w,x,z,r)) return true; } return false; }
const objWide=o=>Math.max(0.3,(OBJ[o.t].col||0)*o.s*1.1)+(isWoody(o.t)?0.35:0.05);
const objOff=o=>{ if(o.faded) unfade(o); o.alive=false; o.cleared=true; writeObj(o); };
// the trees and rocks that stand where a wall is to go, on land already made (land made later leaves them out: genObjs)
function* tallClears(L){ const out=[]; let q=0; for(const w of L){ if((++q&15)===0) yield; const r=w.hx+3, cx0=Math.floor((w.x-r)/CHUNK), cx1=Math.floor((w.x+r)/CHUNK), cz0=Math.floor((w.z-r)/CHUNK), cz1=Math.floor((w.z+r)/CHUNK);
  for(let cz=cz0;cz<=cz1;cz++) for(let cx=cx0;cx<=cx1;cx++){ const c=chunks.get(ck(cx,cz)); if(c&&c.objs) for(const o of c.objs) if(!o.cleared&&Math.abs(o.x-w.x)<r+2&&Math.abs(o.z-w.z)<r+2&&tallHits(w,o.x,o.z,objWide(o))) out.push(o); } } return out; }
