// ================= the towers of a town's wall, their ladders, cloths and flags (edits164) =================
// A tower astride the walk is a room you walk through, with a floor, a ceiling and a wall all round it, and a ladder up through a hatch to its
// top. Everything here is in a tower's own frame: x along the wall, z out of the town, y from the walk (T). Its shape, what holds and stops a
// person in it (towerHold) and the way up (rungStep) are worked out from the same few numbers.
const TWR={D:2.95,C:2.61,zo:0.36,zi:-0.70,n:24}, TWH0=Math.PI/24;   // its deck, its ceiling, the two sides of its doorways
// the ladder: x at its foot, how much it leans in a metre up, its z, half its width; the hatch it goes through [x0, x1, z0, z1]
const towerLad=r=>{ const z=r>2.2?-1.35:-1.05; return {x:0.35,k:0.22,z,w:0.25,H:[-0.35,0.75,z-0.31,z+0.35]}; };
const twPoly=q=>{ const o=[]; for(let i=0;i<TWR.n;i++){ const a=TWH0+i/TWR.n*2*Math.PI; o.push([Math.cos(a)*q,Math.sin(a)*q]); } return o; };
const twOn=(p,q,e)=>Math.abs((q[0]-p[0])*(e[1]-p[1])-(q[1]-p[1])*(e[0]-p[0]))<1e-6&&(e[0]-p[0])*(e[0]-q[0])+(e[1]-p[1])*(e[1]-q[1])<-1e-9;
// a flat convex piece at height y, lying up (or down); the points E that lie on its edges are set into them, so what meets it there meets it exactly
function twPlate(W,L,y,up,E){ const O=[]; for(let i=0;i<L.length;i++){ const p=L[i], q=L[(i+1)%L.length]; O.push([p,0]); for(const e of (E||[]).filter(e=>twOn(p,q,e)).sort((a,b)=>Math.hypot(a[0]-p[0],a[1]-p[1])-Math.hypot(b[0]-p[0],b[1]-p[1]))) O.push([e,1]); }
  let k=0, far=-1; O.forEach((o,i)=>{ if(o[1]) return; const d=(E||[]).reduce((s,e)=>s+Math.hypot(e[0]-o[0][0],e[1]-o[0][1]),0); if(d>far){ far=d; k=i; } });   // (fanned from a corner away from them)
  const F=O.slice(k).concat(O.slice(0,k)).map(o=>[o[0][0],y,o[0][1]]); W.face(up?[F[0]].concat(F.slice(1).reverse()):F,[0,up?1:-1,0]); }
// the head of a tower: carried out on corbels, a breastwork round it and merlons; f its deck, rin how far in its underside begins
function towerHead(W,r,f,rin,o){ o=o||{}; const PI=Math.PI, n=o.n||24, R=r+0.24, q=f-0.35, z=R-0.34, a0=o.a0===undefined?TWH0:o.a0, a1=o.a1===undefined?TWH0+2*PI:o.a1, m=o.m||8, w=PI/m*0.611, free=(a,d)=>!o.gap||Math.abs(((a-1.5*PI)%(2*PI)+3*PI)%(2*PI)-PI)>o.gap+d;
  const prof=(L,a,s)=>{ const c=Math.cos(a), v=Math.sin(a), F=L.map(p=>[c*p[0],p[1],v*p[0]]); W.face(s>0?F:F.reverse(),[-v*s,0,c*s]); };
  W.turn([[rin,q-0.02],[R,q-0.02],[R,f+0.62],[R+0.04,f+0.62],[R+0.04,f+0.69],[R,f+0.72],[z,f+0.72],[z,f]],a0,a1,n);
  if(o.gap) for(const [a,s] of [[a0,-1],[a1,1]]) prof([[z,f-0.02],[R,f-0.02],[R,f+0.72],[z,f+0.72]],a,s);
  const nc=o.nc===undefined?16:o.nc; for(let i=0;i<nc;i++){ const a=(i+0.5)/nc*2*PI, w=0.06; const L=[[rin,q-0.4],[r+0.1,q-0.36],[R-0.04,q-0.14],[R-0.04,q]]; W.turn(L,a-w,a+w,1); for(const s of [-1,1]) prof(L.concat([[rin,q]]),a+s*w,s); }
  for(let i=0;i<m;i++){ const a=i/m*2*PI, t=f+1.3; if(!free(a,w+0.03)) continue; W.turn([[R-0.02,f+0.72],[R-0.02,t-0.16],[R-0.17,t],[z+0.02,t-0.16],[z+0.02,f+0.72]],a-w,a+w,3); for(const s of [-1,1]) prof([[z+0.02,f+0.72],[R-0.02,f+0.72],[R-0.02,t-0.16],[R-0.17,t],[z+0.02,t-0.16]],a+s*w,s); }
  return z; }
// a tower astride the walk, from the walk up: walled round, a doorway where the walk comes in and one where it goes on, three arrow loops, a floor,
// a ceiling with its hatch, and its head
function towerShape(r){ return yg('tower'+r,()=>{
  const W=wallShape(), ri=r-0.42, D=TWR.D, C=TWR.C, H=towerLad(r).H, PI=Math.PI, nn=(p,s)=>{ const l=(Math.hypot(p[0],p[1])||1)*s; return [p[0]/l,0,p[1]/l]; };
  const put=(L,s)=>{ const F=s>0?L:L.slice().reverse(); W.face(F,F.map(p=>nn([p[0],p[2]],s))); };
  // an upright face from p round to q, seen from without (s 1) or within; low: points set into its foot
  const facet=(p,q,y0,y1,s,low)=>put([[q[0],y1,q[1]],[q[0],y0,q[1]],...(low||[]).map(e=>[e[0],y0,e[1]]),[p[0],y0,p[1]],[p[0],y1,p[1]]],s);
  // the part of the round at q beyond the line z = zc
  const arc=(q,zc,s)=>{ const L=clipTo2(twPoly(q),0,s,s*zc), m=L.length; for(let i=0;i<m;i++) if(Math.abs(L[i][1]-zc)<1e-6&&Math.abs(L[(i+1)%m][1]-zc)<1e-6) return L.slice(i+1).concat(L.slice(0,i+1)); return L; };
  const loops=[60,90,120].map(a=>a*PI/180), Y0=-0.03, Y1=2.1, lo=[0.92,0.74], hi=1.72, hw=[0.055,0.17], EO=[], EI=[];
  for(const [zc,sg] of [[TWR.zo,1],[TWR.zi,-1]]){ const A=arc(r,zc,sg), B=arc(ri,zc,sg);
    for(const [L,s,k] of [[A,1,0],[B,-1,1]]) for(let i=0;i+1<L.length;i++){ const p=L[i], q=L[i+1], mx=(p[0]+q[0])/2, mz=(p[1]+q[1])/2, a=sg>0?loops.find(a=>Math.abs(Math.atan2(mz,mx)-a)<0.02):undefined; if(a===undefined){ facet(p,q,Y0,Y1,s); continue; }
      const t=[-Math.sin(a),Math.cos(a)], at=u=>[mx+t[0]*u,mz+t[1]*u], h=hw[k], u=at(-h), v=at(h), y0=lo[k];   // (p, u, v, q in order round)
      put([[p[0],Y1,p[1]],[u[0],Y1,u[1]],[u[0],hi,u[1]],[u[0],y0,u[1]],[u[0],Y0,u[1]],[p[0],Y0,p[1]]],s);
      put([[q[0],Y0,q[1]],[v[0],Y0,v[1]],[v[0],y0,v[1]],[v[0],hi,v[1]],[v[0],Y1,v[1]],[q[0],Y1,q[1]]],s);
      facet(u,v,Y0,y0,s); facet(u,v,hi,Y1,s); }
    const x0=Math.abs(B[0][0]), x1=Math.abs(A[0][0]); for(const e of [1,-1]){ const a=e>0?x0:-x1, b=e>0?x1:-x0; W.face(sg>0?[[b,Y0,zc],[a,Y0,zc],[a,Y1,zc],[b,Y1,zc]]:[[a,Y0,zc],[b,Y0,zc],[b,Y1,zc],[a,Y1,zc]],[0,0,-sg]); }
    EO.push(A[0],A[A.length-1]); EI.push(B[0],B[B.length-1]); }
  // the sides, sill and top of each loop
  const ao=r*Math.cos(TWH0), ai=ri*Math.cos(TWH0); for(const a of loops){ const d=[Math.cos(a),Math.sin(a)], t=[-d[1],d[0]], P=(k,u,y)=>{ const q=k?ai:ao; return [d[0]*q+t[0]*u,y,d[1]*q+t[1]*u]; }, [o,i]=hw, sk=(i-o)/Math.hypot(i-o,ao-ai), ck=(ao-ai)/Math.hypot(i-o,ao-ai);
    for(const s of [-1,1]){ const F=[P(0,s*o,lo[0]),P(1,s*i,lo[1]),P(1,s*i,hi),P(0,s*o,hi)]; W.face(s>0?F:F.reverse(),[-s*t[0]*ck-d[0]*sk,0,-s*t[1]*ck-d[1]*sk]); }
    const g=Math.hypot(lo[0]-lo[1],ao-ai); W.face([P(0,-o,lo[0]),P(1,-i,lo[1]),P(1,i,lo[1]),P(0,o,lo[0])],[-d[0]*(lo[0]-lo[1])/g,(ao-ai)/g,-d[1]*(lo[0]-lo[1])/g]); W.face([P(0,o,hi),P(1,i,hi),P(1,-i,hi),P(0,-o,hi)],[0,-1,0]); }
  // the ring over the doorways
  { const P=twPoly(r), Q=twPoly(ri), n=P.length; for(let i=0;i<n;i++){ const j=(i+1)%n; facet(P[i],P[j],Y1,D-0.35,1,EO.filter(e=>twOn(P[i],P[j],e))); facet(Q[i],Q[j],Y1,C+0.01,-1,EI.filter(e=>twOn(Q[i],Q[j],e)));
    const zs=[P[i][1],P[j][1],Q[i][1],Q[j][1]]; if(Math.min(...zs)<TWR.zo&&Math.max(...zs)>TWR.zi) W.face([[P[i][0],Y1,P[i][1]],[P[j][0],Y1,P[j][1]],[Q[j][0],Y1,Q[j][1]],[Q[i][0],Y1,Q[i][1]]],[0,-1,0]); } }
  // the floor, a hand's breadth into the doorways; the ceiling and the deck round the hatch, and the hatch's sides
  twPlate(W,twPoly(ri+0.2),0.012,true); W.turn([[ri+0.2,-0.03],[ri+0.2,0.012]],TWH0,TWH0+2*PI,24);
  const z=r-0.10, [x0,x1,z0,z1]=H, E=[[x0,z0],[x0,z1],[x1,z0],[x1,z1]];
  for(const [q,y,up] of [[ri+0.05,C,false],[z+0.05,D,true]]){ const L=twPoly(q), M=clipTo2(clipTo2(L,1,0,x0),-1,0,-x1); twPlate(W,clipTo2(L,-1,0,-x0),y,up,E); twPlate(W,clipTo2(L,1,0,x1),y,up,E); twPlate(W,clipTo2(M,0,1,z1),y,up); twPlate(W,clipTo2(M,0,-1,-z0),y,up); }
  W.face([[x0,C,z1],[x0,C,z0],[x0,D,z0],[x0,D,z1]],[1,0,0]); W.face([[x1,C,z0],[x1,C,z1],[x1,D,z1],[x1,D,z0]],[-1,0,0]); W.face([[x0,C,z0],[x1,C,z0],[x1,D,z0],[x0,D,z0]],[0,0,1]); W.face([[x1,C,z1],[x0,C,z1],[x0,D,z1],[x1,D,z1]],[0,0,-1]);
  // the moulding under the walk, and the head
  W.turn([[r-0.02,-0.34],[r+0.1,-0.30],[r+0.1,-0.14],[r-0.02,-0.08]],TWH0,TWH0+2*PI,24); towerHead(W,r,D,r-0.04);
  return W.geo('tower'+r); }); }
const towerDrum=()=>yg('towerdrum',()=>{ const W=wallShape(); W.turn([[1,-0.5],[1,0.5]],TWH0,TWH0+2*Math.PI,24); return W.geo('towerdrum'); });
// the battlemented top of a solid tower (a castle's): set on a drum of radius r, its deck a finger over the drum's top
const towerCap=r=>{ const q=Math.max(0.6,Math.round(r*20)/20), small=q<1.45; return yg('towercap'+q,()=>{ const W=wallShape(), n=small?12:24, z=towerHead(W,q,0.03,q*0.965-0.02,{n,a0:Math.PI/n,a1:Math.PI/n+2*Math.PI,nc:small?0:16,m:small?6:Math.max(8,Math.round(q*3.1))}); const L=[]; for(let i=0;i<n;i++){ const a=Math.PI/n+i/n*2*Math.PI; L.push([Math.cos(a)*(z+0.05),Math.sin(a)*(z+0.05)]); } twPlate(W,L,0.03,true); return W.geo('towercap'+q); }); };

// ---- a bastion out beyond the corner of a square town, joined to the walk there by an arm of wall ----
const BAST={gap:0.3,w:0.72,o:1.1,u:4.808};   // half the opening in its breastwork, half the way between the arm's own, half its width, from the corner to its middle
const bastionShape=()=>yg('bastion',()=>{ const W=wallShape(), r=2.6, PI=Math.PI; const z=towerHead(W,r,0.012,r-0.04,{gap:BAST.gap,a0:1.5*PI+BAST.gap,a1:3.5*PI-BAST.gap,n:22}); twPlate(W,twPoly(z+0.05),0.012,true); W.turn([[z+0.05,-0.03],[z+0.05,0.012]],1.5*PI-0.45,1.5*PI+0.45,4); return W.geo('bastion'); });
// the arm, along x from the town's corner (x -0.15) out to the bastion; its foot h below the walk
const bastionArm=h=>{ const k=Math.round(h*4)/4; return yg('bastarm'+k,()=>{ const W=wallShape(), {w,o}=BAST, S=[[o,1.0],[o+0.04,1.0],[o+0.04,1.07],[o,1.1],[w,1.1],[w-0.04,1.07],[w-0.04,1.0],[w,1.0],[w,0]], b=[2.308,0];
  // (its floor begins where the two walls' own ends: their outer faces meet 1.273 m out from the corner)
  const c0=0.9*Math.SQRT2; for(const s of [1,-1]){ const F=[[c0,0,0],[c0-o,0,s*o],[2.45,0,s*o],[2.45,0,0]]; W.face(s>0?F:F.reverse(),[0,1,0]); const G=[[c0-o,-k,s*o],[2.45,-k,s*o],[2.45,0,s*o],[c0-o,0,s*o]]; W.face(s>0?G:G.reverse(),[0,0,s]); } W.run([[o,0],...S],[-0.15,0],b); W.run([[-w,0],...S.slice(0,8).reverse().map(p=>[-p[0],p[1]]),[-o,0]],[-0.15,0],b);
  for(const s of [1,-1]) for(const e of [-1,1]) W.end(s>0?w:-o,s>0?o:-w,0,1.1,e<0?[-0.15,0]:b,e); return W.geo('bastarm'+k); }); };

// ---- ladders: a tower's, from its room to its top, with the hatch's frame and its door laid back; a wall's, from the ground to the walk ----
const towerLadG=r=>yWood('twlad'+r,S=>{ const L=towerLad(r), D=TWR.D, at=y=>L.x-L.k*y, [x0,x1,z0,z1]=L.H, y=D+0.0125;
  for(const e of [-1,1]) yRod(S,[[at(0),0,L.z+e*L.w],[at(D+0.9),D+0.9,L.z+e*L.w]],[0.045,0.038],6,31+e);
  for(let i=0;i<10;i++){ const h=0.3+i*0.285; yRod(S,[[at(h),h,L.z-L.w],[at(h),h,L.z+L.w]],0.021,5,i*7+3,{no:'az'}); }
  for(const x of [x0-0.2,x1+0.2]){ const e=Math.sqrt((r-0.42)**2-(Math.abs(x)+0.09)**2)+0.05; S.stick([x,TWR.C-0.1,-e],[x,TWR.C-0.1,e],0.17,0.215,71+Math.round(x*9),'taz'); }   // (what carries the floor)
  S.stick([x0-0.1,y,z0-0.05],[x1+0.1,y,z0-0.05],0.1,0.035,3); S.stick([x0-0.1,y,z1+0.05],[x1+0.1,y,z1+0.05],0.1,0.035,8); S.stick([x0-0.05,y,z0],[x0-0.05,y,z1],0.1,0.035,14,'az'); S.stick([x1+0.05,y,z0],[x1+0.05,y,z1],0.1,0.035,21,'az');
  // its door, laid back against the breastwork: five boards and two battens
  const zb=z0-0.12, back=0.17+(r>2.2?0.13:0), h=0.62, l=Math.hypot(h,back), n=[0,back/l,h/l], n5=5, bw=(x1-x0+0.04)/n5; for(let i=0;i<n5;i++){ const x=x0-0.02+(i+0.5)*bw; S.stick([x,D+0.04,zb],[x,D+0.04+h,zb-back],bw-0.012,0.034,40+i*3); }
  for(const t of [0.2,0.8]) S.stick([x0+0.03,D+0.04+h*t+n[1]*0.034,zb-back*t+n[2]*0.034],[x1-0.03,D+0.04+h*t+n[1]*0.034,zb-back*t+n[2]*0.034],0.034,0.09,60+t*10); },true);
// (h: how far down the ground lies; its foot goes a little into it, however the ground tilts; the rungs are counted from the top)
const WLAD={z:-1.234,k:0.15,w:0.27,back:0.46,up:0.95,half:0.45};
const wallLadG=h=>{ const q=Math.ceil(h*10)/10; return yWood('wlad'+q,S=>{ const {z,k,w,up}=WLAD, at=y=>z+k*y; for(const e of [-1,1]){ yRod(S,[[e*w,-q-0.08,at(-q-0.08)],[e*w,up,at(up)]],[0.052,0.04],6,11+e); S.stick([e*(w+0.075),-0.1,-0.82],[e*(w+0.075),-0.1,at(-0.1)-0.07],0.075,0.075,23+e); }
  for(let y=-0.02, i=0;y>-q+0.12;y-=0.3, i++) yRod(S,[[-w,y,at(y)],[w,y,at(y)]],0.023,5,i*5+2,{no:'az'}); },true); };

// ---- the realm's cloths, hung on the outside of the walls: in folds, cut to a point, with the device its shields bear; and the staff of a flag ----
const bannerDev=col=>{ const c=new THREE.Color(col); return [(c.r+c.g+c.b)/3>0.62?'#6d4a24':'#d8cdb2',(strHash(col)>>>3)%5]; };
const wallBanner=(w,l,kind,dev)=>ySheet('wban'+[w,l,kind,dev],()=>{ const S=[-1,-0.8,-0.6,-0.3,0,0.3,0.6,0.8,1], U=kind===4?[0,0.16,0.6,1]:kind===0||kind===3?[0,0.42,0.75,1]:[0,0.29,0.55,1];
  return U.map(u=>S.map(s=>[s*w/2*(1-0.05*u),-u*(l-0.26*Math.abs(s)),(0.012+0.04*u)*Math.sin(s*7.6+0.9+u*0.7)+0.02*u])); },{sides:(i,j)=>{ const s=(i<4?[-0.9,-0.7,-0.45,-0.15]:[0.15,0.45,0.7,0.9])[i%4], u=(kind===4?[0.08,0.38,0.8]:kind===0||kind===3?[0.21,0.6,0.88]:[0.15,0.42,0.78])[j], pale=Math.abs(s)<0.3, fess=u>0.29&&u<0.55, on=kind===0?pale:kind===1?fess:kind===2?pale||fess:kind===3?(s<0)===(u<0.42):Math.abs(s)>0.6||u<0.16; return on===!!dev; }});
const bannerRod=w=>yWood('wrod'+w,S=>{ yRod(S,[[-w/2-0.1,0,0],[w/2+0.1,0,0]],0.028,6,5); for(const e of [-1,1]) S.stick([e*w*0.36,0.035,-0.34],[e*w*0.36,0.035,0.03],0.04,0.04,17+e); },true);
const flagStaff=()=>yWood('twstaff',S=>{ yRod(S,[[0,-0.03,0],[0,4.3,0]],[0.048,0.03],6,77); });
const staffKnob=()=>yLoft('twknob',()=>[[0.012,4.28],[0.05,4.32],[0.062,4.37],[0.045,4.42],[0.006,4.45]].map(p=>yRing(6,p[0],p[0],p[1])),{},true);
// where a tower's flag stands on its top: by the breastwork, clear of the archer
const staffAt=t=>{ const q=t.r-0.24, s=Math.sin(t.ry||0), c=Math.cos(t.ry||0), x=q*0.8, z=q*0.6; return [t.x+x*c+z*s,(t.top!==undefined?t.top+(t.corner?0:TWR.D):t.y+t.h),t.z-x*s+z*c]; };
// a tower as it stands in its town: `B` its foot, T the walk over it
function towerParts(c,t,put,fc,B,T){ const PS=PSURF, shut=!t.corner&&t.top===undefined, D=t.corner||shut?0:TWR.D,   // (shut: a corner's bastion that no walk leads to, solid to its top)
    [dc,dk]=bannerDev(fc), q=t.r-0.24, ft=t.ft===undefined?-3:t.ft;   // (ft: over the river it stands on the bridge that carries the wall)
  PSURF=1; put(B,towerDrum(),0,(T-0.03+ft)/2,0,0,t.r,T-0.03-ft,t.r,WTONE.tower); put(B,t.corner?bastionShape():shut?towerCap(t.r):towerShape(t.r),0,T,0,0,1,1,1,WTONE.tower);
  PSURF=PS; if(!t.corner&&!shut) put(B,towerLadG(t.r),0,T+0.012,0,0,1,1,1,'#7a6146');
  put(B,flagStaff(),q*0.8,T+D,q*0.6,0,1,1,1,'#6d5a45'); PSURF=0.3; put(B,staffKnob(),q*0.8,T+D,q*0.6,0,1,1,1,YC.gold);
  PSURF=PS; put(B,bannerRod(1.2),0,T-0.45,t.r+0.2,0,1,1,1,'#4f4031'); PSURF=CLOTH_S; const l=Math.min(3.4,T-1.6); for(const d of [0,1]) put(B,wallBanner(1.2,Math.round(l*5)/5,dk,d),0,T-0.45,t.r+0.2,0,1,1,1,d?dc:fc); PSURF=PS; }

// ---- fitting them to the town, once its plan stands (its plan itself is asked as it always was) ----
// c.lads: each ladder's line a → b, on to e where you step off, the way f its climber faces. s.gb, s.gr: where a stretch has no breastwork, no
// rail (pieces of its own line). Its colliders are cut the same way; new ones are fittings (fx), no part of the town's plan
function* towersFit(c,col){
  const L=c.lads=[]; if(!c.wtowers.length) return; const TOP=c.wallY+c.K.wallH, G=new Map(), gk=(x,z)=>Math.round(x/6)*100003+Math.round(z/6);
  for(const s of c.segs){ const k=gk(s.x,s.z); let q=G.get(k); if(!q) G.set(k,q=[]); q.push(s); }
  const segsBy=(x,z)=>{ const i=Math.round(x/6), j=Math.round(z/6), o=[]; for(let a=-1;a<2;a++) for(let b=-1;b<2;b++) o.push(...(G.get((i+a)*100003+j+b)||[])); return o; };
  const loc=(o,x,z)=>{ const q=Math.cos(o.ry), n=Math.sin(o.ry), dx=x-o.x, dz=z-o.z; return [dx*q-dz*n,dx*n+dz*q]; }, wor=(o,x,z)=>{ const q=Math.cos(o.ry), n=Math.sin(o.ry); return [o.x+x*q+z*n,o.z-x*n+z*q]; };
  const cut=(s,k,x0,x1)=>{ (s[k]||(s[k]=[])).push([x0,x1]); };
  for(const t of c.wtowers){
    const near=segsBy(t.x,t.z), W=colsNear(t.x,t.z), drum=W.find(w=>w.post&&w.wall&&w.x===t.x&&w.z===t.z);
    if(t.top===undefined){   // a corner's bastion: its top level with the walk, an arm of wall to it, the breastwork open there
      const sx=Math.sign(t.x-c.x), sz=Math.sign(t.z-c.z), kx=t.x-sx*3.4, kz=t.z-sz*3.4, S=near.filter(s=>Math.hypot(s.x-kx,s.z-kz)<0.6); t.ry=Math.atan2(sx,sz); if(S.length!==2||!drum) continue;
      t.top=TOP; t.corner=1; drum.hi=TOP; drum.walk=true; drum.tw=t; for(const s of S){ const e=Math.sign(loc(s,t.x,t.z)[0]); cut(s,'gb',e>0?-0.9:-2.2,e>0?2.2:0.9); s.nb=1; }
      const u=Math.SQRT1_2, at=d=>[kx+sx*u*d,kz+sz*u*d], a=at(1.5), ry=t.ry-Math.PI/2; t.arm=[...at(0),ry]; col({x:a[0],z:a[1],rot:ry,hx:0.95,hz:BAST.o,wall:true,city:c,hi:TOP,walk:true,fx:1});
      for(const e of [-1,1]){ const p=at(1.15), o=(BAST.o+BAST.w)/2*e; col({x:p[0]+Math.sin(ry)*o,z:p[1]+Math.cos(ry)*o,rot:ry,hx:1.3,hz:(BAST.o-BAST.w)/2,hi:TOP+1.1,city:c,fx:1,over:1}); }
      continue; }
    if(drum) drum.tw=t; for(const w of W) if(w.lo===TOP&&w.hi===TOP+2.6&&Math.hypot(w.x-t.x,w.z-t.z)<2.4) w.off=true;   // (its walls are its own to hold: towerHold)
    const q=t.r-0.28; for(const s of near){ const [tx,tz]=loc(s,t.x,t.z); for(const [k,z] of [['gb',0.66],['gr',-0.83]]){ const h=q*q-(z-tz)*(z-tz), w=h>0?Math.sqrt(h):0; if(w&&tx+w>-s.len/2-0.2&&tx-w<s.len/2+0.2) cut(s,k,tx-w,tx+w); } }
    const l=towerLad(t.r), f=[-Math.cos(t.ry),Math.sin(t.ry)], a=wor(t,0.75,l.z), b=wor(t,0.75-l.k*TWR.D,l.z), e=wor(t,-0.75,l.z); L.push({k:'tower',t,ln:Math.atan(l.k),a:[a[0],TOP,a[1]],b:[b[0],TOP+TWR.D,b[1]],e:[e[0],TOP+TWR.D,e[1]],f});
  }
  yield;
  // from the ground to the walk, on the stretch beside each tower that has no stair near: where the foot of a ladder is free
  const stairs=c.ramps.filter(r=>!r.flat), inBox=(o,rot,hx,hz,x,z)=>{ const q=Math.cos(rot), n=Math.sin(rot), dx=x-o.x, dz=z-o.z; return Math.abs(dx*q-dz*n)<hx&&Math.abs(dx*n+dz*q)<hz; };
  const onWay=(x,z)=>{ for(const p of c.nodes){ if(Math.abs(p.x-x)+Math.abs(p.z-z)>9) continue; for(const [j] of p.adj){ const o=c.nodes[j], dx=o.x-p.x, dz=o.z-p.z, k=clamp(((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz||1),0,1); if(Math.hypot(p.x+dx*k-x,p.z+dz*k-z)<1.1) return true; } } return false; };
  // (a quay, or the bridge that carries the wall over a river, is as good to stand a ladder on as the ground it lies level with: how high it is, or 0)
  const onStone=(x,z,y)=>{ let h=0; for(const w of colsNear(x,z)) if(colHit(w,x,z,0.5)){ if(!w.walk||!w.house||w.hi===undefined||Math.abs(w.hi-y)>0.2) return 0; h=Math.max(h,w.hi); } return h; };
  for(const t of c.wtowers){ if(t.corner||t.r>2.2||t.top===undefined) continue;
    const S=segsBy(t.x,t.z).filter(s=>s.par&&!s.ld&&!s.gb).map(s=>[Math.hypot(s.x-t.x,s.z-t.z),s]).concat(segsBy(t.x,t.z).filter(s=>s.par&&!s.ld&&s.gb&&Math.hypot(s.x-t.x,s.z-t.z)>2.3).map(s=>[Math.hypot(s.x-t.x,s.z-t.z),s])).filter(p=>p[0]<7).sort((p,q)=>p[0]-q[0]);
    for(const [,s] of S){ let h=TOP-s.y, p=null, y=0; for(let i=0;i<3;i++){ p=wor(s,0,WLAD.z-WLAD.k*h-WLAD.back); y=groundAt(p[0],p[1]); if(colsHit(p[0],p[1],0.5)) y=onStone(p[0],p[1],y)||y; h=TOP-y; }
      if(y<0.3||h<2.2||h>c.K.wallH+2.5) continue; const zf=WLAD.z-WLAD.k*h, at=d=>wor(s,0,zf-WLAD.back-d); let ok=true;
      for(const d of [0,0.85,1.7]){ const q=at(d); if((colsHit(q[0],q[1],0.5)&&!onStone(q[0],q[1],y))||Math.abs(groundAt(q[0],q[1])-y)>0.45||stairs.some(r=>inBox(r,r.rot,r.hx+0.7,r.hz+0.9,q[0],q[1]))||c.houses.some(h=>inBox(h,h.ry,h.w/2+0.5,h.d/2+0.5,q[0],q[1]))){ ok=false; break; } }
      if(!ok||onWay(...at(0))||onWay(...at(-0.46))) continue;
      const a=at(0), b=wor(s,0,WLAD.z-WLAD.back+0.06), e=wor(s,0,-0.15), pf=wor(s,0,zf+0.02), gp=wor(s,0,-0.83); s.ld=1; L.push({k:'wall',t,s,h,ln:Math.atan(WLAD.k),a:[a[0],y,a[1]],b:[b[0],TOP,b[1]],e:[e[0],TOP,e[1]],f:[Math.sin(s.ry),Math.cos(s.ry)]});
      cut(s,'gr',-WLAD.half,WLAD.half); col({x:pf[0],z:pf[1],rot:s.ry,hx:0.32,hz:0.05,hi:y+2.2,city:c,of:s,lad:1,fx:1}); col({x:gp[0],z:gp[1],rot:s.ry,hx:WLAD.half,hz:0.1,lo:TOP-0.5,hi:TOP+0.95,city:c,of:s,lad:1,mob:1,over:1,fx:1}); break; }
    yield; }
  // the rails' and breastworks' colliders, each cut as its stone is
  for(const w of c.cols.slice()){ const s=w.of; if(!s||w.lad) continue; const K=(w.rl?s.gr:s.gb); if(!K) continue; const P=wallKeep([-w.hx,0],[w.hx,0],K,0).map(p=>[p[0][0],p[1][0]]).filter(p=>p[1]-p[0]>0.12); if(!P.length){ w.off=true; continue; }
    const q=Math.cos(s.ry), n=Math.sin(s.ry), x=w.x, z=w.z, set=(o,p)=>{ const m=(p[0]+p[1])/2; o.x=x+q*m; o.z=z-n*m; o.hx=(p[1]-p[0])/2; return o; }; P.slice(1).forEach(p=>col(set(Object.assign({},w,{fx:1}),p))); set(w,P[0]); }
  // the stretch halfway from one tower to the next bears the realm's cloth
  let last=-9; c.segs.forEach((s,i)=>{ if(s.nb||i-last<5||c.wtowers.some(t=>Math.abs(t.x-s.x)<7.4&&Math.hypot(t.x-s.x,t.z-s.z)<7.4)||c.gates.some(g=>Math.hypot(g.x-s.x,g.z-s.z)<9)) return; s.cl=1; last=i; });
}
// what is left of a line from a to b (each [x, slope]) when the pieces G are taken out of it, seen at depth z: [from, to, cut there, cut there]
function wallKeep(a,b,G,z){ const at=e=>e[0]+e[1]*z, o=[]; let A=a, cut=false; for(const [x0,x1] of G.slice().sort((p,q)=>p[0]-q[0])){ if(x0>=at(b)-0.04) break; if(x0>at(A)+0.04) o.push([A,[x0,0],cut,true]); if(x1>at(A)){ A=[x1,0]; cut=true; } } if(at(A)<at(b)-0.04) o.push([A,b,cut,false]); return o; }

// ---- what holds you up and keeps you in, in a tower and on its top. Called for the collider of its round foot (collideW), w.tw the tower ----
// Below the walk it is that foot, a round post. In its room the floor holds you, you go in and out by its doorways and nowhere else; on its top
// the deck holds you (but for you, over the hatch, there is the ladder) and the breastwork keeps you there. True: that was all of it
function towerHold(e,w,dx,dz,ey){
  const t=w.tw, T=t.top; if(ey===undefined||ey<T-0.35) return false; const r=t.r, er=e.r||0.4, c=Math.cos(t.ry), s=Math.sin(t.ry), lx=dx*c-dz*s, lz=dx*s+dz*c, d=Math.hypot(lx,lz), D=t.corner?T:T+TWR.D, up=y=>{ if(e.standTop!==undefined&&y>e.standTop) e.standTop=y; }, to=(x,z)=>{ e.x=w.x+x*c+z*s; e.z=w.z-x*s+z*c; };
  if(ey<D-0.7){
    if(d<r+0.1) up(T); if(e.lad0&&e.lad0.L.c===w.city) return true; if(e===player&&d<r-0.2) e.twr=t;
    const ra=Math.max(0.5,r-0.42-er), mz=(TWR.zo+TWR.zi)/2, zi=Math.min(mz,TWR.zi+er), zo=Math.max(mz,TWR.zo-er);
    if(d>=r+er) return true;
    if(d<=ra||(lz>=zi-1e-6&&lz<=zo+1e-6)){   // (inside, or in a doorway: only the ladder's own foot is in the way)
      const L=towerLad(r), z1=L.z+L.w+0.3; if(lz<z1&&lx>-0.35&&lx<0.6&&d<r-0.2&&!e.rung){ const a=z1-lz, b=0.6-lx, g=lx+0.35; if(a<=b&&a<=g) to(lx,z1); else if(b<=g) to(0.6,lz); else to(-0.35,lz); }
      return true; }
    const bz=clamp(lz,zi,zo), kb=Math.abs(lz-bz), ka=d<r-0.1?d-ra:9, ko=d>r-0.21?r+er-d:9;
    if(kb<=ka&&kb<=ko&&kb<0.6) to(lx,bz); else if(ka<=ko) to(lx/d*ra,lz/d*ra); else to(lx/d*(r+er),lz/d*(r+er));
    return true; }
  const q=r-0.10, R=r+0.24, H=t.corner||e!==player||e.rung?null:towerLad(r).H;
  if(H&&lx>H[0]&&lx<H[1]&&lz<H[3]&&d<q){ if(e.grounded===false) return true; const a=lx-H[0], b=H[1]-lx, g=H[3]-lz; if(g<=a&&g<=b) to(lx,H[3]); else to(a<b?H[0]:H[1],lz); up(D); return true; }   // (round it; whoever jumps in catches the ladder)
  if(d<q+0.02) up(D);
  if(ey>=D+0.4){ if(d>q-0.15&&d<R+0.1&&!(t.corner&&lz<0&&Math.abs(lx)<BAST.w)) up(D+0.72); return true; }
  if(t.corner&&lz<0&&Math.abs(lx)<BAST.w+0.1&&d>q-er-0.3){ const m=BAST.w-er; if(Math.abs(lx)>m) to(Math.sign(lx)*m,lz); return true; }   // (its way in, along the arm)
  if(d<q+0.17){ if(d>q-er) to(lx/d*(q-er),lz/d*(q-er)); } else if(d<R+er) to(lx/d*(R+er),lz/d*(R+er));
  return true; }
// your head under a tower's floor (not in its hatch)
function towerCeil(e){ const t=e.twr; if(!t||e.y+1.85<t.top+2.55) return false; const dx=e.x-t.x, dz=e.z-t.z, c=Math.cos(t.ry), s=Math.sin(t.ry), x=dx*c-dz*s, z=dx*s+dz*c, H=towerLad(t.r).H; return !(x>H[0]&&x<H[1]&&z>H[2]&&z<H[3]); }

// ---- climbing them, with the keys you walk with ----
// From the foot, go at the ladder and you climb it; from above, step into the hatch or out through the gap in the rail and you go down. On it, the
// way it faces is up and back is down (looking aside, W is up and S down); Space lets go. player.rung: the ladder, how far along its line you are
const RUNG={v:2.2,q:3.2};
const rungLen=L=>{ if(!L.l1){ L.l1=Math.hypot(L.b[0]-L.a[0],L.b[1]-L.a[1],L.b[2]-L.a[2]); L.l2=Math.hypot(L.e[0]-L.b[0],L.e[2]-L.b[2]); } return L; };
const rungAt=(L,s)=>{ const [p,q,k]=s<L.l1?[L.a,L.b,s/L.l1]:[L.b,L.e,(s-L.l1)/L.l2]; return [p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k]; };
function rungFind(ux,uz,l){
  const P=player, c=cityOf(P.x,P.z,7); if(!c||!c.lads||!c.lads.length) return null;
  for(const L of c.lads){ const ax=P.x-L.a[0], az=P.z-L.a[2]; if(ax>3.4||ax<-3.4||az>3.4||az<-3.4||P.y<L.a[1]-0.7||P.y>L.b[1]+0.7||(L.s&&L.s.broken)) continue; rungLen(L);
    const f=L.f, go=ux*f[0]+uz*f[1], sx=f[1], sz=-f[0], k=clamp((P.y-L.a[1])/(L.b[1]-L.a[1]),0,1), p=rungAt(L,k*L.l1-1e-6), dx=P.x-p[0], dz=P.z-p[2], d=Math.hypot(dx,dz);
    // from its foot, or caught hold of in the air
    if(l&&P.y<L.b[1]-0.4&&(P.grounded?k*(L.b[1]-L.a[1])<0.7:true)){
      if(d<0.55&&go>0.35) return {L,s:k*L.l1};
      if(L.k==='tower'&&P.grounded&&d>0.02&&d<0.75&&-(ux*dx+uz*dz)/d>0.6) return {L,s:k*L.l1}; }
    // from above
    const bx=P.x-L.b[0], bz=P.z-L.b[2], along=bx*f[0]+bz*f[1], side=bx*sx+bz*sz;
    if(L.k==='tower'){ const H=towerLad(L.t.r).H, x=0.75-towerLad(L.t.r).k*TWR.D-along; if(P.y>L.b[1]-0.9&&P.y<L.b[1]+0.5&&P.vy<=0.01&&Math.abs(side)<0.42&&(P.grounded?x>H[0]-0.44&&x<=H[0]+0.02&&-go>0.5:x>H[0]&&x<H[1])) return {L,s:L.l1+clamp(along,0,L.l2-0.02),dn:l?[ux,uz]:null}; }
    else if(l&&P.grounded&&Math.abs(P.y-L.b[1])<0.4&&Math.abs(side)<0.42&&along>0.1&&along<L.l2-0.08&&-go>0.6) return {L,s:L.l1+along,dn:[ux,uz]}; }
  return null; }
// each step, before you are moved: are you on a ladder (then its way is yours, and the ground's is not)?
function rungStep(dt,mx,mz){
  const P=player, l=Math.hypot(mx,mz), ux=l?mx/l:0, uz=l?mz/l:0; let G=P.rung; P.twr=null; P.rungT=Math.max(0,(P.rungT||0)-dt);
  if(!l||(P.rungH&&ux*P.rungH[0]+uz*P.rungH[1]<0.5)) P.rungH=null;   // (one press takes you along one ladder: it does not turn you round at its end)
  if(G&&(P.riding||P.gliding||P.sit||P.alive===false||P.boat||(G.L.s&&G.L.s.broken)||(G.p&&Math.hypot(P.x-G.p[0],P.y-G.p[1],P.z-G.p[2])>0.8))) P.rung=G=null;
  if(!G){ if(P.riding||P.gliding||P.sit||P.swimming||P.alive===false||P.boat||P.rungT>0||P.rungH) return false; G=rungFind(ux,uz,l); if(!G) return false;
    const p=rungAt(G.L,G.s); G.o=[P.x-p[0],P.y-p[1],P.z-p[2]]; G.n=0; G.v=0; P.rung=G; }
  const L=G.L, f=L.f;
  if(keys.Space&&!P.spaceHeld){ P.rung=null; P.rungT=0.6; P.grounded=false; P.jumped=true; P.vy=1.2; P.vx=-f[0]*2.4; P.vz=-f[1]*2.4; return false; }
  let v=0; if(l){ if(G.dn&&ux*G.dn[0]+uz*G.dn[1]>0.5) v=-1; else { G.dn=null; const k=ux*f[0]+uz*f[1]; v=Math.abs(k)>=0.25?Math.sign(k):(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0); } } else G.dn=null;
  v*=(G.s>L.l1+1e-3?RUNG.q:RUNG.v)*(keys.ShiftLeft||keys.ShiftRight?1.5:1); G.v+=(v-G.v)*Math.min(1,dt*14); if(!v&&Math.abs(G.v)<0.05) G.v=0; G.s+=G.v*dt; if(G.s<L.l1){ G.n+=Math.abs(G.v)*dt; if(G.n>0.56){ G.n=0; sfx('wood',0.4); } }
  const top=G.s>=L.l1+L.l2; if(top||G.s<=0){ const p=top?L.e:L.a; P.rung=null; P.rungT=0.3; P.rungH=l?[ux,uz]:null; P.x=p[0]+G.o[0]; P.z=p[2]+G.o[2]; P.y=Math.max(p[1],groundAt(P.x,P.z)); P.vx=ux*2; P.vz=uz*2; P.vy=0; P.grounded=true; P.jumped=false; P.peakY=P.y; P.lpx=undefined; return false; }
  P.vx=P.vz=0; return true; }
// and once the walls and floors have had their say: where the ladder has you
function rungPin(dt){ const P=player, G=P.rung, p=rungAt(G.L,G.s), k=Math.exp(-12*dt); for(let i=0;i<3;i++) G.o[i]*=k; P.x=p[0]+G.o[0]; P.y=p[1]+G.o[1]; P.z=p[2]+G.o[2]; G.p=[P.x,P.y,P.z]; P.vx=P.vy=P.vz=0; P.standTop=P.y; P.grounded=true; P.jumped=false; P.peakY=P.y; P.lpx=P.x; P.lpz=P.z;
  if(G.s<G.L.l1+0.2) P.climbing=true; else P.moving=Math.abs(G.v)>0.3; P.face=Math.atan2(G.L.f[0],G.L.f[1]); }

// ---- the realm's flag on every tower of its towns: one drawing of them all, each cloth of a quarter of the points a fire's has ----
const TFLAG={im:null,n:0,t:-9,max:640,of:null};
function towerFlags(t){
  const X=TFLAG; if(!X.im){ const g=new THREE.PlaneGeometry(1.6,1.0,10,2); g.translate(0.8,0,0); const m=X.im=new THREE.InstancedMesh(g,FLAGCLOTH.mat,X.max); m.castShadow=false; m.frustumCulled=false; m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(X.max*3),3); m.count=0; const A=m.instanceMatrix.array; for(let i=0;i<X.max;i++){ A[i*16+5]=1.05; A[i*16+15]=1; } scene.add(m); }
  const M=X.im, A=M.instanceMatrix.array; if(M.parent!==scene) scene.add(M);
  if(t-X.t>1||t<X.t||X.of!==CITIES){ X.t=t; X.of=CITIES; const cx=camera.position.x, cz=camera.position.z; let n=0;
    for(const c of CITIES){ if(!c.wtowers||!c.wtowers.length||!c.t||!c.t.fac||Math.hypot(c.x-cx,c.z-cz)>c.R+430) continue; const F=facById[c.t.fac]; if(!F) continue; flagCol.set(F.color);
      for(const w of c.wtowers){ if(n>=X.max) break; const dx=w.x-cx, dz=w.z-cz; if(dx*dx+dz*dz>176400) continue; const p=staffAt(w), k=n*16; A[k+12]=p[0]; A[k+13]=p[1]+3.76; A[k+14]=p[2]; M.setColorAt(n,flagCol); n++; } }
    X.n=n; M.count=n; if(n) imSend(M.instanceColor,n); }
  for(let i=0;i<X.n;i++){ const k=i*16, a=FLAGCLOTH.yaw+Math.sin(t*1.3+A[k+12])*0.12, q=Math.cos(a), s=Math.sin(a); A[k]=q*1.05; A[k+2]=-s*1.05; A[k+8]=s; A[k+10]=q; }
  imSend(M.instanceMatrix,X.n); }
