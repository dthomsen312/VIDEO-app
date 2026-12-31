// ---- doors that open and close (edits168) ----
// (the owner, 28 Dec: "The player should be able to close and open all doors in the game. Or any door in the game that they are next to.")
// A door's leaf is no part of the town's mesh: it is drawn by itself, at whatever angle it stands. The house has its frame: a stop the leaf shuts against, and a
// sill. A door's own frame: u along the doorway, n out of the wall it is in, 0,0 the middle of the opening on the wall's middle line. A leaf's shape: x from its
// hinges, y up, z from the face on the side it swings to. All of it is worked out again from the house; nothing is saved.
const DTH=0.055, DOORL=new WeakMap(), DOORG={};
const DOORS={near:[],by:[],im:{},drawn:0,of:null,t:0,x:0,z:0,px:0,pz:0,n:0,M:[],mn:0,mv:new WeakMap(),ft:0,fi:0,st:0,cx:1e9,cz:1e9,key:'',NL:[],move:false,R:0.36};
// the doorways of a building, in its own frame: where each stands (r: which way its n looks), its storey L and that storey's height y (0.13 under its boards), how
// wide and high it is, half of what a leaf may fill (c), the floor under the leaf (f), the leaf's foot and head (v0, v1), which ways it may swing (S) and how far (cap)
function doorWays(h){ const L=[], t=HT, d=h.d, D=houseDoor(h), k=h.kind, G=HOUSE_G-0.13; if(!D) return L;
  if(k==='guild') L.push({k:'front',L:0,x:D.dx,z:d/2-t/2,r:0,y:0,w:D.dw,c:D.dw/2-0.008,hh:D.dh,t,f:0.13,v0:0.158,v1:D.dh-0.008,pair:1,S:[-1],cap:1.62,pk:0});
  else if(k==='chapel') L.push({k:'front',L:0,x:D.dx,z:d/2-t/2,r:0,y:0,w:chapelDoor.a*2,c:chapelDoor.a+0.07,hh:chapelDoor.t,arch:chapelDoor.s,t,f:0.13,v0:0.172,v1:chapelDoor.t+0.06,n0:-t/2-0.004-DTH,pair:1,S:[-1],cap:1.62,pk:3});
  else if(k==='cathedral') L.push({k:'front',L:0,x:D.dx,z:d/2-0.3,r:0,y:0,w:D.dw,c:D.dw/2+0.07,hh:4.749,arch:3.15,t:0.6,f:0.13,v0:0.172,v1:4.8,n0:-0.329-DTH,pair:1,S:[-1],cap:1.62,pk:3});
  if(k!=='house') return L;
  L.push({k:'front',L:0,x:D.dx,z:d/2-t/2,r:0,y:0,w:D.dw,c:D.dw/2-0.008,hh:D.dh,t,f:0.13,v0:0.158,v1:D.dh-0.008,S:[-1],cap:1.75,pk:3});
  if(h.rooms){ const R=roomWall(h), two=h.fl>=2, hh=two?2.266:2.186; L.push({k:'room',L:two?1:0,x:R.dx,z:R.z,r:0,y:two?G:0,w:two?1.05:1.1,c:two?0.507:0.532,hh,t,f:0.13,v0:0.158,v1:hh-0.008,S:[-1,1],cap:1.7,pk:5}); }
  if(h.ostair) L.push({k:'side',L:1,x:-(h.w/2+homeJet(h)-t/2),z:ostairOf(h).dz,r:-Math.PI/2,y:G,w:0.9,c:0.43,hh:2.23,t,f:0.24,v0:0.252,v1:2.222,S:[-1],cap:1.75,pk:2,beam:1});
  if(h.wing){ const W=wingOf(h); L.push({k:'wing',L:0,x:(W.dx0+W.dx1)/2,z:W.z1-t/2,r:0,y:0,w:W.dx1-W.dx0,c:(W.dx1-W.dx0)/2-0.018,hh:2.06,t,f:0.06,v0:0.086,v1:2.05,S:[1],cap:1.62,pk:0}); }
  return L; }
// what stands where a leaf might swing, [x, z, half-width, half-depth, turn] in the house's frame: walls, furniture on that floor, stairs
function doorBlocks(h,W,HW){ const y0=W.y+W.v0, y1=W.y+W.v1, O=[], cr=Math.cos(W.r), sr=Math.sin(W.r), R=W.c*2.3+0.25, off=(x,z,a,b)=>{ const u=Math.abs(x-W.x)-R, v=Math.abs(z-W.z)-R; return u>a||v>b; };
  for(const b of HW||houseWalls(h)){ if(off(b[0],b[1],b[2],b[3])||(b[5]!==undefined&&b[5]<=y0+0.01)||(b[4]!==undefined&&b[4]>=y1)) continue; const n=(b[0]-W.x)*sr+(b[1]-W.z)*cr, hn=Math.abs(b[2]*sr)+Math.abs(b[3]*cr); if(Math.abs(n)<0.05&&hn<W.t/2+0.03) continue; O.push([b[0],b[1],b[2]+0.002,b[3]+0.002,0]); }
  if(h.kind==='house'){ for(const p of homeFurn(h)){ if(p.L!==W.L||off(p.x,p.z,1.2,1.2)||p.y>=y1||p.y+p.s[1]<=y0+0.004) continue; const m=p.rx||p.rz?Math.max(p.s[0],p.s[1],p.s[2])/2:0; O.push([p.x,p.z,(m||p.s[0]/2)+0.012,(m||p.s[2]/2)+0.012,p.ry||0]); }
    const st=(S,m)=>O.push([(S.x0+S.x1)/2,(S.zt+S.zb)/2,(S.x1-S.x0)/2+0.11,(S.zb-S.zt)/2+m,0]); if(h.fl>=2&&W.L===0&&W.k!=='wing') st(stairOf(h),0.03); if(h.fl>=2&&W.L===1){ const S=stairOf(h); O.push([S.x1+0.03,S.zt+0.04,0.07,0.07,0]); } if(h.fl>=3&&W.L===1) st(stairOf2(h),0.03); }
  return O; }
// does a leaf (its middle, the way it lies, half its length and thickness) touch one of them?
const doorHits=(x,z,ux,uz,a,b,o)=>{ const c=Math.cos(o[4]), s=Math.sin(o[4]), dx=x-o[0], dz=z-o[1], kx=Math.abs(ux*c-uz*s), kz=Math.abs(ux*s+uz*c); return Math.abs(dx*c-dz*s)<=o[2]+a*kx+b*kz&&Math.abs(dx*s+dz*c)<=o[3]+a*kz+b*kx&&Math.abs(dx*ux+dz*uz)<=a+o[2]*kx+o[3]*kz&&Math.abs(dz*ux-dx*uz)<=b+o[2]*kz+o[3]*kx; };
// how a doorway's leaf hangs: one leaf, its hinges on the side where it opens widest and lies by a wall; two half leaves where one cannot swing clear
function doorFit(h,W,HW,out){ const O=doorBlocks(h,W,HW), cr=Math.cos(W.r), sr=Math.sin(W.r), len=W.c*2, half=W.c-0.003, S=h.kind==='house'&&h.fl>=2?(W.L===0?stairOf(h):h.fl>=3&&W.L===1?{x0:stairOf2(h).x0,x1:stairOf2(h).x1,zb:stairOf2(h).zt-0.9,up:1}:null):null;
  const lies=(g,s,m,l,N)=>{ const u0=g*W.c, n0=N!==undefined?N:W.n0===undefined?s*W.t/2:W.n0, c=Math.cos(m), q=Math.sin(m), xu=-g*c, xn=s*q, tu=-g*q, tn=-s*c, X=xu*cr+xn*sr, Z=-xu*sr+xn*cr, at=(a,b)=>{ const u=u0+xu*a+tu*b, n=n0+xn*a+tn*b; return [W.x+u*cr+n*sr,W.z-u*sr+n*cr]; }, p=at(l/2,DTH/2), r=at((l+0.055)/2,(DTH+0.012)/2); return {X,Z,p,r,l}; };
  const clear=(g,s,m,l,N)=>{ for(let a=0.1;;a=Math.min(m,a+0.11)){ const q=lies(g,s,a,l,N); for(const o of O) if(doorHits(q.p[0],q.p[1],q.X,q.Z,q.l/2,DTH/2,o)||doorHits(q.r[0],q.r[1],q.X,q.Z,(q.l-0.055)/2,(DTH+0.08)/2,o)) return false; if(a>=m) break; }
    // (open, it stands across no stair's foot)
    if(S){ const q=lies(g,s,m,l,N), f=[(S.x0+S.x1)/2,S.zb+0.45,(S.x1-S.x0)/2-0.02,0.45,0]; if(doorHits(q.p[0],q.p[1],q.X,q.Z,q.l/2,DTH/2,f)) return false; } return true; };
  if(out){ const s=-out.s, N=(W.n0===undefined?out.s*W.t/2:W.n0)-out.s*DTH; return [1.45,1.4,1.32,1.2,1.05,0.95].find(m=>out.leaf.every(f=>clear(f.g,s,m,out.len,N)))||0; }   // (edits174) how far these leaves swing the other way
  const A=[1.75,1.7,1.62,1.57,1.52,1.48,1.44].filter(m=>m<=W.cap+1e-6), lean=W.k==='side'?-1:Math.sign(W.x)||(hash2(Math.round(h.x*3),Math.round(h.z*3),1207)<0.5?-1:1); let best=null;
  if(!W.pair) for(const s of W.S) for(const g of [lean,-lean]) for(const m of A) if(clear(g,s,m,len)){ const v=m+(g===lean?0.12:0)+(s===W.S[0]?0.1:0); if(!best||v>best.v) best={g,s,max:m,v,pair:false}; break; }
  if(best) return best;
  for(const s of W.S) for(const m of A) if(clear(-1,s,m,half)&&clear(1,s,m,half)) return {g:0,s,max:m,pair:true};
  return {g:0,s:W.S[0],max:W.pair?1.44:0,pair:true}; }
// (edits174, the owner, 29 December: "I want a door to open away from the player so that the door doesn't hit the player") A leaf that lies within its opening may
// swing out of the other side of it too, turned about its other corner: d.way 1. How far it can (0: not at all) is worked out when first asked: past walls, stairs and
// furniture, and out of doors clear of the ground. A pointed leaf lies against the wall's inner face, and the door at an outside stair's head opens onto no more than
// its landing, and a guild hall's banner hangs before its doors: those have the one way
function doorOut(d){ if(d.out!==undefined) return d.out; d.out=0; if(d.arch||d.k==='side'||d.no||d.h.kind==='guild') return 0; let m=doorFit(d.h,d.W,null,d);
  if(m&&(d.k==='front'?d.s<0:d.k==='wing'&&d.s<0)){ d.way=1; d.out=m; const y=d.wy+d.W.v0-0.004; for(const a of [0.25,0.5,0.75,1]){ d.sa=-1; const k=d.a; d.a=a; const G=doorLine(d); d.a=k; for(let i=0;i<d.leaf.length;i++) for(const q of [0.3,0.65,1]){ const j=i*4; if(groundAt(G[j]+(G[j+2]-G[j])*q,G[j+1]+(G[j+3]-G[j+1])*q)>y) m=0; } } d.way=0; d.sa=-1; }
  return d.out=m; }
// which way it swings for someone at (x,z): away from them, where it can
const doorAway=(d,x,z)=>((x-d.wx)*d.sn+(z-d.wz)*d.cs-d.nm)*d.s>0&&doorOut(d)>0?1:0;
// the hours a door stands open, by itself (the end past 24: into the night); null: it is kept shut
function doorHours(d){ const h=d.h, v=hash2(Math.round(d.wx*3),Math.round(d.wz*3),1201+d.L), j=(v-0.5)*0.8, s=h.shop; if(d.k==='side') return null; if(d.k==='room') return v<0.4?[0,24]:v<0.8?[6.5+j,21.5+j]:null; if(d.k==='wing') return v<0.33?[8+j,18+j]:null;
  if(h.kind!=='house') return [7+j,19.5+j]; if(h.own) return [6.5,20]; if(h.hall) return [6,20]; if(s==='tavern') return [7,25.5]; if(s) return [7+j,19.5+j]; return v<0.25?[8+j*4,18.5+j*4]:null; }
const doorLay=d=>{ d.a=d.to=doorRest(d); d.way=0; };   // as it stands of itself
function doorRest(d,t){ const H=d.hrs, o=t===undefined?hourNow():(t*24+6)%24; return H&&((o>=H[0]&&o<H[1])||o<H[1]-24)?1:0; }
// the doors of a building
function doorsOf(h){ let L=DOORL.get(h); const sig=(h.wing?1:0)+(h.ostair?2:0)+(h.rooms?4:0)+(h.fl||0)*8; if(L&&L.sig===sig) return L; L=[]; L.sig=sig; DOORL.set(h,L); const ch=Math.cos(h.ry), sh=Math.sin(h.ry);
  const HW=houseWalls(h); for(const W of doorWays(h)){ const F=doorFit(h,W,HW), r=h.ry+W.r, v=hash2(Math.round((h.x+W.x)*3),Math.round((h.z+W.z)*3),1203), n0=W.n0===undefined?F.s*W.t/2:W.n0;
    const d={k:W.k,h,L:W.L,W,w:W.w,hh:W.hh,t:W.t,th:DTH,arch:W.arch||0,s:F.s,g:F.g,max:F.max,way:0,out:undefined,no:!F.max,n0,nm:n0-F.s*DTH/2,wx:h.x+W.x*ch+W.z*sh,wy:h.y+W.y,wz:h.z-W.x*sh+W.z*ch,cs:Math.cos(r),sn:Math.sin(r),leaf:F.pair?[{g:-1},{g:1}]:[{g:F.g}],len:F.pair?W.c-0.003:W.c*2,a:0,to:0,man:0,lean:0,need:0,auto:0,back:0,near:0,seen:-1e9,ask:-9,as:null,sa:-1,sg:[0,0,0,0,0,0,0,0],rr:0,hrs:null,col:null,id:0,o:{f:W.k==='side'?2:0,L:W.L}};
    d.rr=(d.len+1.6)**2; d.hrs=doorHours(d); d.a=d.to=doorRest(d); d.id=Math.round(d.wx*8)*131+Math.round(d.wz*8)*17+d.L;
    // oak, each its own shade; some painted as the shutters are
    const oak=['#7a5a3f','#6b4d35','#846548','#725339','#5f4631'][Math.floor(v*4.99)], paint=h.shutC&&d.k!=='room'&&h.kind==='house'&&hash2(Math.round(h.x*3),Math.round(h.z*3),1205)<0.4; const c=_rcA.set(paint?h.shutC:oak); if(paint) c.lerp(_rcB.set('#4a4036'),0.18); else if(d.k==='room') c.lerp(_rcB.set('#a58560'),0.3); d.col=[c.r,c.g,c.b]; L.push(d); }
  return L; }
// how far leaf i has swung when its door is open by a share a: of two, the one the strip over their joint does not hold goes first
const doorAng=(d,i,a)=>{ const m=d.way?d.out:d.max; return d.leaf.length<2?a*m:(i?1:0)^d.way?m*Math.max(0,(a-0.06)/0.94):m*Math.min(1,a/0.94); };
// where a leaf stands when a door is open by a share a of its swing. A leaf hung on the other side is the same one turned half round in its own plane (a pointed one has a twin)
function doorM(d,i,a,M){ const g=d.leaf[i].g, s=d.s, W=d.W, q=doorShape(d,i).userData, m=doorAng(d,i,a), c=Math.cos(m), k=Math.sin(m), o=d.way, xu=-g*c, xn=o?-s*k:s*k, up=d.arch?1:s*g, zz=up*s*g, zu=(o?g:-g)*k*zz, zn=-s*c*zz, sx=d.len/q.L, sy=d.arch?1:(W.v1-W.v0)/q.H, C=d.cs, S=d.sn, u=g*W.c-(o?g*k*DTH:0), n=d.n0-(o?s*DTH*(1-c):0), y=d.wy+(up>0?W.v0:W.v1), e=(M||(M=new THREE.Matrix4())).elements;
  e[0]=(xu*C+xn*S)*sx; e[1]=0; e[2]=(-xu*S+xn*C)*sx; e[3]=0; e[4]=0; e[5]=up*sy; e[6]=0; e[7]=0; e[8]=zu*C+zn*S; e[9]=0; e[10]=-zu*S+zn*C; e[11]=0; e[12]=d.wx+u*C+n*S; e[13]=y; e[14]=d.wz-u*S+n*C; e[15]=1; return M; }
// each leaf as a line on the floor, along its middle, from its hinges to its edge: [x, z, x, z] a leaf
function doorLine(d){ const w=d.a+(d.way?2:0); if(d.sa===w) return d.sg; d.sa=w; const G=d.sg, s=d.s, o=d.way; for(let i=0;i<d.leaf.length;i++){ const m=doorAng(d,i,d.a), c=Math.cos(m), k=Math.sin(m), g=d.leaf[i].g, u=g*d.W.c-g*k*DTH/2, n=o?d.n0-s*DTH*(1-c/2):d.n0-s*c*DTH/2, u1=u-g*c*d.len, n1=n+(o?-s:s)*k*d.len, j=i*4; G[j]=d.wx+u*d.cs+n*d.sn; G[j+1]=d.wz-u*d.sn+n*d.cs; G[j+2]=d.wx+u1*d.cs+n1*d.sn; G[j+3]=d.wz-u1*d.sn+n1*d.cs; } return G; }
// how far a point is from a door's leaves as they would stand at a share a of the swing
function doorFar(d,x,z,a){ const s=d.s, X=x-d.wx, Z=z-d.wz, pu=X*d.cs-Z*d.sn, pn=X*d.sn+Z*d.cs; let r=1e9; for(let i=0;i<d.leaf.length;i++){ const m=doorAng(d,i,a), c=Math.cos(m), k=Math.sin(m), g=d.leaf[i].g, u=pu-(g*d.W.c-g*k*DTH/2), n=pn-(d.way?d.n0-s*DTH*(1-c/2):d.n0-s*c*DTH/2), xu=-g*c, xn=d.way?-s*k:s*k, t=clamp(u*xu+n*xn,0,d.len); r=Math.min(r,Math.hypot(u-xu*t,n-xn*t)); } return r; }

// ---- the leaves ----
// upright planks with bevelled joints, ledges and braces on the side they swing to, iron straps, nails and a handle. Alike from the top and from below but for the
// pointed ones. top: how high it is at x; from x0 on nothing stands proud of its outer face (the stop, or the wall, is there). The strip over the joint of two reaches
// to half a millimetre from the stops at both its ends (one of the two leaves hangs upside down): from farther off one looked through there
function doorMake(k,L,H,n,o){ const top=o.top||(()=>H), x0=o.x0||0.052, th=DTH, E=[0]; { const w=[]; let a=0; for(let i=0;i<n;i++){ const v=1+0.16*Math.sin(i*2.4+n); w.push(v); a+=v; } for(let i=0;i<n;i++) E.push(E[i]+w[i]/a*L); E[n]=L; }
  const Y=o.Y||[0.27,H/2,H-0.27], yh=o.yh||H/2, b=0.005, bd=0.0085, arch=!!o.top, xh=L-(L<0.8?0.1:0.13);
  const wood=yPlain(yWood('dlw'+k,S=>{ for(let i=0;i<n;i++){ const a=E[i], c=E[i+1], a1=i?a+b:a, c1=i<n-1?c-b:c, g=grain(1,Math.max(top(a),top(c)),c-a,i*11+3), e=grain(3,c-a,th,i*7+5); S.quad([a1,0,th],[a1,top(a1),th],[c1,0,th],[c1,top(c1),th],g); S.quad([c1,0,0],[c1,top(c1),0],[a1,0,0],[a1,top(a1),0],g);
      S.quad([a,top(a),0],[c,top(c),0],[a,top(a),th],[c,top(c),th],e); S.quad([a,0,th],[c,0,th],[a,0,0],[c,0,0],e); }
    S.quad([0,0,0],[0,top(0),0],[0,0,th],[0,top(0),th],grain(1,top(0),th,61)); S.quad([L,0,th],[L,top(L),th],[L,0,0],[L,top(L),0],grain(1,top(L),th,63));
    Y.forEach((y,i)=>S.stick([0.06,y,-0.015],[L-0.045,y,-0.015],0.03,0.14,31+i*5));
    if(o.strip){ const [y0,y1]=o.strip===true?[0.0175,H-0.0175]:o.strip; S.stick([L-0.002,y0,th+0.0095],[L-0.002,y1,th+0.0095],0.052,0.013,47); } }));
  const dark=yPlain(yWood('dld'+k,S=>{ for(let i=0;i+1<n;i++){ const c=E[i+1], g=grain(1,top(c),0.02,i*5+2), q=(x0,z0,x1,z1)=>S.quad([x0,0,z0],[x0,top(x0),z0],[x1,0,z1],[x1,top(x1),z1],g); q(c-b,th,c,th-bd); q(c,th-bd,c+b,th); q(c,bd,c-b,0); q(c+b,0,c,bd); }
    // (braces, a little less proud than the ledges they run between: up from the hinges; on a leaf that may hang either way up both run to the middle ledge)
    for(let j=0;j+1<Y.length;j++) if(Y[j+1]-Y[j]>0.6&&L>0.8){ const u=arch||!j, p=[0.14,u?Y[j]+0.075:Y[j+1]-0.075,-0.0125], q=[L-0.16,u?Y[j+1]-0.075:Y[j]+0.075,-0.0125]; S.stick(p,q,0.025,0.105,71+j*3,'az'); } }));
  const iron=yPlain(yIron('dli'+k,S=>{ // a flat piece of iron, its outline P (seen from outside, round to the left), from z0 out to z1
    const flat=(P,z0,z1)=>{ for(let i=1;i+1<P.length;i+=2){ const q=P[Math.min(i+2,P.length-1)]; S.quad([P[0][0],P[0][1],z1],[q[0],q[1],z1],[P[i][0],P[i][1],z1],[P[i+1][0],P[i+1][1],z1]); } for(let i=0;i<P.length;i++){ const p=P[i], q=P[(i+1)%P.length]; S.quad([p[0],p[1],z0],[p[0],p[1],z1],[q[0],q[1],z0],[q[0],q[1],z1]); } };
    const nail=(x,y,z,f)=>{ const r=0.0115, c=[x,y,z+f*0.008], P=[[x-r,y,z],[x,y-r,z],[x+r,y,z],[x,y+r,z]]; for(let i=0;i<4;i++){ const p=P[i], q=P[(i+1)%4], a=f>0?p:q, e=f>0?q:p, m=S.nq(c,c,c)||[0,0,0]; const u=[e[0]-a[0],e[1]-a[1],0], v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]], N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], l=Math.hypot(N[0],N[1],N[2])||1, w=N.map(t=>t/l), j=S.add(a,w); S.add(e,w); S.add(c,w); S.I.push(j,j+1,j+2); } };
    // the straps: narrowing bars that end in a spear between two leaves
    const xs=Math.min(L-0.2,L*0.74); (arch?Y:[Y[0],Y[Y.length-1]]).forEach((y,m)=>{ flat([[x0,y-0.03],[xs,y-0.018],[xs,y+0.018],[x0,y+0.03]],th,th+0.006); flat([[xs-0.02,y],[xs+0.045,y-0.03],[xs+0.12,y],[xs+0.045,y+0.03]],th,th+0.0075); for(const e of [-1,1]){ const P=[[xs-0.035,y+e*0.01],[xs+0.012,y+e*0.03],[xs+0.03,y+e*0.066],[xs-0.02,y+e*0.044]]; flat(e>0?P:P.reverse(),th,th+0.005); } for(let i=0;i<n;i++){ const x=(E[i]+E[i+1])/2; if(x>x0+0.02&&x<xs-0.03) nail(x,y,th+0.006,1); } });
    // nails through the boards into the ledge between
    if(!arch) for(let i=0;i<n;i++) for(const e of [-1,1]){ const x=(E[i]+E[i+1])/2+e*0.025; if(Math.abs(x-xh)>0.075&&x>x0+0.015) nail(x,H/2+e*0.035,th,1); }
    // a plate and a grip on either face
    for(const f of [1,-1]){ const z=f>0?th:arch?0:-0.03, P=[[xh-0.026,yh-0.12],[xh,yh-0.15],[xh+0.026,yh-0.12],[xh+0.026,yh+0.12],[xh,yh+0.15],[xh-0.026,yh+0.12]]; if(f>0) flat(P,z,z+0.004); if(f>0||!arch) yRod(S,[[xh,yh-0.088,z],[xh,yh-0.08,z+f*0.036],[xh,yh,z+f*0.044],[xh,yh+0.08,z+f*0.036],[xh,yh+0.088,z]],[0.0085,0.0085,0.0105,0.0085,0.0085],6,1,{no:'az'}); else yRod(S,[[xh,yh-0.088,z],[xh,yh-0.08,z-0.036],[xh,yh+0.08,z-0.036],[xh,yh+0.088,z]],0.009,6,1,{no:'az'}); } }));
  const g=merge([{g:wood,c:'#ffffff',surf:2},{g:dark,c:'#7d7871',surf:2},{g:iron,c:'#474139',surf:0.3}]); g.userData={L,H,k}; return g; }
// the same leaf for the other side of a pointed doorway: its faces change places
function doorTwin(g){ const q=g.clone(); q.userData=Object.assign({},g.userData); for(const n in q.attributes){ const A=q.attributes[n], s=A.itemSize, a=A.array; if(n==='position'||n==='normal') for(let i=2;i<a.length;i+=3) a[i]*=-1; for(let i=0;i<a.length;i+=s*3) for(let j=0;j<s;j++){ const v=a[i+s+j]; a[i+s+j]=a[i+s*2+j]; a[i+s*2+j]=v; } } return q; }
// a leaf seen from afar: its planks flat, its two straps
function doorPlain(){ const g0=doorG('f').userData, L=g0.L, H=g0.H, n=7, th=DTH, E=[0]; { const w=[]; let a=0; for(let i=0;i<n;i++){ const v=1+0.16*Math.sin(i*2.4+n); w.push(v); a+=v; } for(let i=0;i<n;i++) E.push(E[i]+w[i]/a*L); E[n]=L; }
  const wood=yPlain(yWood('dlfar',S=>{ for(let i=0;i<n;i++){ const a=E[i], c=E[i+1], g=grain(1,H,c-a,i*11+3); S.quad([a,0,th],[a,H,th],[c,0,th],[c,H,th],g); S.quad([c,0,0],[c,H,0],[a,0,0],[a,H,0],g); } S.quad([0,0,0],[0,H,0],[0,0,th],[0,H,th],grain(1,H,th,61)); S.quad([L,0,th],[L,H,th],[L,0,0],[L,H,0],grain(1,H,th,63)); S.quad([0,H,0],[L,H,0],[0,H,th],[L,H,th],grain(1,L,th,64)); })), iron=yPlain(yIron('dlfari',S=>{ for(const y of [0.27,H-0.27]) S.quad([0.055,y-0.032,th+0.012],[L*0.8,y-0.022,th+0.012],[0.055,y+0.032,th+0.012],[L*0.8,y+0.022,th+0.012]); })); { const I=iron.attributes.normal.array; if(I[2]<0){ for(let i=2;i<I.length;i+=3) I[i]*=-1; const p=iron.attributes.position.array; for(let i=0;i<p.length;i+=9) for(let j=0;j<3;j++){ const v=p[i+3+j]; p[i+3+j]=p[i+6+j]; p[i+6+j]=v; } } }
  const g=merge([{g:wood,c:'#f4f2ee',surf:2},{g:iron,c:'#474139',surf:0.3}]); g.userData={L,H,k:'far'}; return g; }
// how high a pointed leaf is at x from its hinges: the outline of the opening, a hand's breadth out
function doorTop(P,c,v0){ return x=>{ const u=x-c; for(let i=0;i+1<P.length;i++) if(u<=P[i+1][0]){ const a=P[i], b=P[i+1]; return a[1]+(b[1]-a[1])*clamp((u-a[0])/Math.max(1e-6,b[0]-a[0]),0,1)-v0; } return P[P.length-1][1]-v0; }; }
function doorG(k){ let g=DOORG[k]; if(g) return g;
  if(k==='f') g=doorMake('f',1.384,2.334,7,{}); else if(k==='r') g=doorMake('r',1.05,2.02,5,{}); else if(k==='q0'||k==='q1') g=doorMake(k,0.529,2.02,3,{strip:k==='q1'}); else if(k==='h0'||k==='h1') g=doorMake(k,1.089,3.234,6,{Y:[0.32,1.617,2.914],strip:k==='h1'}); else if(k==='far') g=doorPlain();
  else if(k[0]==='c'){ const o=chapelDoor, c=o.a+0.07, v=0.172, P=archPts({c:0,a:o.a,b:o.b,s:o.s,t:o.t},0.07,12).l; g=doorMake(k,c-0.003,P[P.length-1][1]-v,6,{top:doorTop(P,c,v),x0:0.09,Y:[0.36,1.5],yh:1.0,strip:k==='c1'&&[0.0185,o.t-v-0.06]}); }
  else { const p=1.6, v=0.172, P=[]; for(let i=0;i<=16;i++){ const t=i/16, X=-p*(1-t*t), Y=3.15+2.05*(1.2*t-0.42*t*t), a=2*p*t, b=2.05*(1.2-0.84*t), l=Math.hypot(a,b); P.push([X-b/l*0.07,Y+a/l*0.07]); } P.push([0,P[16][1]+0.004]); g=doorMake(k,p+0.067,P[17][1]-v,7,{top:doorTop(P,p+0.07,v),x0:0.09,Y:[0.42,1.62,2.76],yh:1.0,strip:k==='k1'&&[0.0185,4.749-v-0.06]}); }
  if(k==='c1'||k==='k1') g=doorTwin(g); return DOORG[k]=g; }
const doorKey=(d,i)=>d.arch?(d.h.kind==='chapel'?'c':'k')+i:d.h.kind==='guild'?'h'+i:d.leaf.length>1?'q'+i:d.k==='front'?'f':'r', doorShape=(d,i)=>doorG(doorKey(d,i));
// the frame in the wall: stops on both sides and overhead that the leaf shuts against, and an oak sill with a low stop of its own
function doorFrames(h,B,put){ const box=CGEO.box, bc=h.kind==='house'?h.beamC||'#5a4434':'#4a3a2c'; for(const d of doorsOf(h)){ const W=d.W, cr=Math.cos(W.r), sr=Math.sin(W.r), hid=W.L?h.hid:0, s=d.s, pk0=PK, ps0=PSURF; if(d.no) continue; PK=W.pk;
    const at=(sf,u0,u1,v0,v1,n0,n1,c)=>{ const u=(u0+u1)/2, n=(n0+n1)/2; PSURF=sf; put(B,box,W.x+u*cr+n*sr,W.y+(v0+v1)/2,W.z-u*sr+n*cr,W.r,Math.abs(u1-u0),v1-v0,Math.abs(n1-n0),c,hid); }, w=W.w/2, sill=shade(bc,1.18);
    if(d.arch){ at(2.3,-w-0.01,w+0.01,0.09,0.19,-W.t/2+0.012,-W.t/2+0.07,sill); PK=pk0; PSURF=ps0; continue; }
    const a=s*(W.t/2-DTH-0.004), b=a-s*0.052; for(const e of [-1,1]) at(2.1,e*(w-0.05),e*(w+0.02),W.beam?0.2:W.f-0.02,W.hh+0.02,a,b,bc); at(2.3,-w+0.0495,w-0.0495,W.v1-0.017,W.hh+0.018,a+s*-0.0015,b-s*0.0015,bc); if(W.k==='front'||W.beam) at(2.3,-w-0.01,w+0.01,W.hh-0.016,W.hh+0.015,b,-s*(W.t/2-0.009),bc);   // (its underside boarded)
    if(!W.beam) at(2.3,-w-0.01,w+0.01,W.f-0.05,W.f+0.018,s*(W.t/2-0.006),-s*(W.t/2-0.012),sill); at(2.3,-w+0.0495,w-0.0495,W.f-0.03,W.v0+0.017,a-s*0.0015,b-s*0.0015,sill); PK=pk0; PSURF=ps0; } }

// ---- drawn: near ones whole, far ones plain, a few draws for all ----
let doorMat=null;
function doorsMat(){ if(doorMat) return doorMat; doorMat=toonMat({vertexColors:true}); doorMat.onBeforeCompile=sh=>{ clayShader(sh); seeShader(sh); roomShader(sh); metalShader(sh);
    // each face of a leaf stands in the light of the side it looks to: asked a foot out of it, for a shut one is within the walls. And only its wood is painted, not its iron
    sh.vertexShader=sh.vertexShader.replace('vRoom=roomsAt(vClayP,','vRoom=roomsAt(vClayP+0.3*normalize(vClayN+vec3(0.0,1e-5,0.0)),').replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nif(surf<1.9) vColor.xyz=color.xyz;\n#endif');
    sh.fragmentShader=sh.fragmentShader.replace('vec2 dl=vClayP.xz-uHouse.xy, hl','vec2 dl=vClayP.xz+normalize(vClayN).xz*0.3-uHouse.xy, hl'); };
  doorMat.customProgramCacheKey=()=>'doorLeaf'; return doorMat; }
const DOORCAP={f:28,r:28,q0:24,q1:24,h0:4,h1:4,c0:4,c1:4,k0:4,k1:4,far:460};
function doorIm(k){ let m=DOORS.im[k]; if(m) return m; const n=DOORCAP[k]; m=DOORS.im[k]=new THREE.InstancedMesh(doorG(k),doorsMat(),n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.count=0; m.visible=false; m.frustumCulled=false; m.castShadow=k!=='far'&&k!=='r'; m.receiveShadow=true; scene.add(m); return m; }
// is a door away with its wall, or its floor, so that the camera sees you (see winGone)? A room's goes with the wall between the rooms
function doorGone(d,own){ const h=d.h; if(!h.hid) return false; if(h!==own||d.k==='front'||d.k==='side'||(d.k==='wing'&&player.inWing)) return winGone(h,d.o,own); if(d.L&&hidU.value>0&&h.hid>hidU.value-0.01&&h.hid<hidU.value+0.4) return true; return d.k==='room'&&SEE.inner.value>0.5&&SEE.cutY.value<1e5&&SEE.cut.value===h.hid&&(player.y>h.y+HOUSE_G-0.6)===(d.L>0); }
const _dm=new THREE.Matrix4();
function doorPut(k,d,i,n){ const m=doorIm(k); if(n>=DOORCAP[k]) return n; doorM(d,i,d.a,_dm); m.instanceMatrix.array.set(_dm.elements,n*16); m.instanceColor.array.set(d.col,n*3); return n+1; }
function doorsDraw(dt){ const X=DOORS, C=camera.position, own=running&&player&&!BM.open?player.inHouse:null; X.st-=dt||0;
  const key=own?own.hid*8+(SEE.cutY.value<1e5?Math.round(Math.atan2(C.x-player.x,C.z-player.z)*8):0)+hidU.value*0.1+roofU.value*0.01+SEE.inner.value*0.3+SEE.cutN.value.x*0.001:0, all=X.st<=0||key!==X.key||X.dof!==CITIES||(C.x-X.cx)**2+(C.z-X.cz)**2>4; if(!all&&!X.move) return;
  if(all){ X.st=0.5; X.key=key; X.dof=CITIES; X.cx=C.x; X.cz=C.z; const N=X.NL; N.length=0; let f=0, r2=18*18, R2=250*250; const H=h=>{ const L=DOORL.get(h); if(!L) return; for(const d of L){ const dx=d.wx-C.x, dz=d.wz-C.z, q=dx*dx+dz*dz; if(q>R2||d.no) continue; if(q<r2){ N.push(d); continue; } if(d.k==='room') continue; if(!d.near) doorLay(d); if(d.arch){ N.push(d); continue; } if(!doorGone(d,own)) for(let i=0;i<d.leaf.length;i++) f=doorPut('far',d,i,f); } };
    for(const c of CITIES) if(c.mesh&&(c.x-C.x)**2+(c.z-C.z)**2<(c.R+250)**2) for(const h of c.houses) H(h); for(const h of builtHomes(C.x,C.z,120)) H(h);
    const m=doorIm('far'); m.count=X.far=f; m.visible=f>0; imSend(m.instanceMatrix,f); imSend(m.instanceColor,f); }
  const cnt={}; for(const d of X.NL){ if(!d.near&&d.a===d.to) doorLay(d); if(doorGone(d,own)) continue; for(let i=0;i<d.leaf.length;i++){ const k=doorKey(d,i); cnt[k]=doorPut(k,d,i,cnt[k]||0); } }
  let n=X.far||0; for(const k in X.im) if(k!=='far'){ const m=X.im[k], c=cnt[k]||0; m.count=c; m.visible=c>0; n+=c; imSend(m.instanceMatrix,c); imSend(m.instanceColor,c); } X.drawn=n; X.move=false; }

// ---- near you: opening, closing, and whoever goes through ----
// the doors about you, looked for again a few times a second; one you have been away from stands as it does of itself
function doorsNear(){ const X=DOORS, P=player, N=X.near, k=++X.n, t0=performance.now(); X.t=0.25; X.x=P.x; X.z=P.z; N.length=0; const H=h=>{ if(Math.abs(h.x-P.x)+Math.abs(h.z-P.z)>62) return; if(!DOORL.has(h)&&performance.now()-t0>0.4&&Math.abs(h.x-P.x)+Math.abs(h.z-P.z)>17){ X.t=0; return; } for(const d of doorsOf(h)){ if(d.no||(d.wx-P.x)**2+(d.wz-P.z)**2>42*42) continue; if(d.near!==k-1){ if(simT-d.seen>8){ d.man=d.auto=d.lean=0; d.as=null; doorLay(d); } } d.near=k; d.seen=simT; if(!d.man&&!d.auto) d.to=doorRest(d); N.push(d); } };
  const c=CITIES.length?cityOf(P.x,P.z,44):null, O=X.last||[]; if(c) for(const h of c.houses) H(h); for(const h of builtHomes(P.x,P.z,30)) H(h); for(const d of O) if(d.near!==k) d.near=0; X.last=N.slice(); }
// set a door open (1) or shut (0) by hand: it stays so while you are about; friends hear of it, and which way it went (2: the other). Shut, it opens away from you
function doorSet(d,to,quiet,way){ if(d.to===to&&!d.auto) return; if(to&&d.a<0.02) d.way=way===undefined?doorAway(d,player.x,player.z):way&&doorOut(d)?1:0; d.to=to; d.auto=d.lean=0; d.man=simT||1; d.as=null; if(!quiet) d.ask=simT; sfxAt('creak',d.wx,d.wz,0.55); if(net.active&&!quiet) net.ev({t:'door',k:[Math.round(d.wx*4),Math.round(d.wz*4),d.L],o:to?1+d.way:0}); }
// a friend's word of a door
function doorWord(m){ const k=m&&m.k; if(!Array.isArray(k)||!k.every(Number.isFinite)) return; const x=k[0]/4, z=k[1]/4, L=k[2], hit=d=>d.L===L&&!d.no&&Math.abs(d.wx-x)<0.3&&Math.abs(d.wz-z)<0.3; let d=DOORS.near.find(hit); if(d){ doorSet(d,m.o?1:0,true,m.o===2?1:0); return; }
  const c=CITIES.length?cityOf(x,z,10):null, T=c?c.houses:[]; for(const h of T.concat(builtHomes(x,z,2))) if(Math.abs(h.x-x)+Math.abs(h.z-z)<24&&(d=(DOORL.get(h)||[]).find(hit))){ d.a=d.to=m.o?1:0; d.way=m.o===2&&doorOut(d)?1:0; d.man=d.seen=simT; return; } }
// someone goes in or out: it stands open for them, then falls to again
function doorPass(d,t,q){ if(d.to>0.5&&!d.auto){ return; } if(q&&d.a<0.02) d.way=doorAway(d,q.x,q.z); if(!d.auto){ d.back=d.to; d.auto=1; if(d.a<0.5) sfxAt('creak',d.wx,d.wz,0.3); } d.to=1; d.need=Math.max(d.need,simT+(t||0.6)); }
function doorHome(h){ const L=h&&DOORL.get(h); if(L&&L[0]&&L[0].near&&L[0].k==='front') doorPass(L[0],0.9); }
// who walks near, and which way, looked at every eighth frame; and an eighth of the doors a frame asked whether someone's way leads through them
const doorFolk=m=>m.kind==='citizen'||m.kind==='soldier'||m.kind==='villager'||m.kind==='king'||m.kind===undefined;
function doorsFolk(dt){ const X=DOORS, P=player, M=X.M; X.ft+=dt; X.fi=(X.fi+1)&7;
  if(!X.fi){ const T=Math.max(X.ft,1e-3); X.ft=0; let n=0; const add=m=>{ const dx=m.x-P.x, dz=m.z-P.z; if(dx*dx+dz*dz>46*46||m.dead||m.hidden||m.pose||!doorFolk(m)) return; let q=X.mv.get(m); if(!q) X.mv.set(m,q={x:m.x,z:m.z,y:0,vx:0,vz:0,k:-9}); const s=simT-q.k<T+0.3?1/T:0; q.vx=(m.x-q.x)*s; q.vz=(m.z-q.z)*s; if(q.vx*q.vx+q.vz*q.vz>225) q.vx=q.vz=0; q.x=m.x; q.z=m.z; q.y=m.y||0; q.k=simT; M[n++]=q; };
    for(const m of mobs) add(m); for(const a of net.avatars) if(a.alive!==false) add(a); X.mn=n; }
  for(let i=X.fi;i<X.near.length;i+=8){ const d=X.near[i]; for(let j=0;j<X.mn;j++){ const q=M[j], dx=q.x-d.wx, dz=q.z-d.wz; if(dx>3.6||dx<-3.6||dz>3.6||dz<-3.6||Math.abs(q.y-d.wy)>1.5) continue; const u=dx*d.cs-dz*d.sn, n=dx*d.sn+dz*d.cs, w=d.w/2+0.12, vn=q.vx*d.sn+q.vz*d.cs, vu=q.vx*d.cs-q.vz*d.sn;
      if((Math.abs(n)<0.6&&Math.abs(u)<w)||(n*vn<0&&Math.abs(vn)>0.3&&-n/vn<1.0&&Math.abs(u-vu*n/vn)<w)){ doorPass(d,0,q); break; } } } }
// a place nearby where a leaf on its way goes by you: straight back rather than aside, so that you may walk on; null where it goes by you as you stand
function doorAside(d){ const P=player, e={x:0,z:0,r:P.r||0.42,y:P.y,y0:P.y}, to=d.to, up=to>d.a, ok=(x,z)=>{ for(let a=d.a;;a=up?Math.min(to,a+0.07):Math.max(to,a-0.07)){ if(doorFar(d,x,z,a)<0.38) return false; if(a===to) return true; } }; if(ok(P.x,P.z)) return null; const s0=Math.sign((P.x-d.wx)*d.sn+(P.z-d.wz)*d.cs-d.nm)||1; let best=null, bc=1e9;
  for(let r=0.12;r<2.3&&r<bc;r+=0.12) for(let i=0;i<16;i++){ const t=i*0.3927, x=P.x+Math.cos(t)*r, z=P.z+Math.sin(t)*r, dx=x-d.wx, dz=z-d.wz, n=dx*d.sn+dz*d.cs-d.nm, c=r+1.6*Math.max(0,Math.abs(dx*d.cs-dz*d.sn)-0.2); if(c>=bc||n*s0<0.3||!ok(x,z)) continue; e.x=x; e.z=z; pushOut(e,true); if(Math.hypot(e.x-x,e.z-z)<0.04&&!wallBetween(P.x,P.y+0.6,P.z,x,P.y+0.6,z)){ best={x,z,t:0}; bc=c; } } return best||{no:true,t:0}; }
// one door's leaf goes on toward where it is to stand. It never comes nearer to you than an arm: opening toward you it has you step back out of its way first (your own
// steps wait), closing it waits for you; one that stands ajar gives way when you push against it
function doorSwing(d,dt,by){ const P=player, X=DOORS, up=d.to>d.a, v=(0.9+2.6*Math.sin(Math.PI*clamp(d.a,0.05,0.95)))*dt, a0=d.a; let b=up?Math.min(d.to,d.a+v):Math.max(d.to,d.a-v);
  if(by){ let r=doorFar(d,P.x,P.z,d.a);
    // (whoever opens it; shutting it, only you yourself, and not from between its posts)
    if(!d.as&&!P.sit&&(up?d.a<0.75:simT-d.ask<1.2&&Math.abs((P.x-d.wx)*d.sn+(P.z-d.wz)*d.cs)>0.55)){ const w=doorAside(d); if(w) d.as=w; }
    if(d.as&&!d.as.no){ const A=d.as; A.t+=dt; if((up&&d.a>=0.75)||A.t>1.3||(X.px-A.x)**2+(X.pz-A.z)**2<1e-4) d.as=null; else { let x=X.px, z=X.pz; const dx=A.x-x, dz=A.z-z, l=Math.hypot(dx,dz), k=Math.min(1,4.6*dt/Math.max(l,1e-6)); P.x=x+dx*k; P.z=z+dz*k; P.vx=P.vz=0; P.lpx=P.x; P.lpz=P.z; pushOut(P,true); r=doorFar(d,P.x,P.z,d.a); } } else if(d.as&&up&&d.a>=0.75) d.as=null;
    const q=doorFar(d,P.x,P.z,b); if(q<X.R&&q<r-1e-6){ b=d.a; // (it waits; and gives way as you push)
      if(r<X.R-0.012){ const e=Math.min(1,d.a+5*dt), f=Math.max(0,d.a-5*dt), re=doorFar(d,P.x,P.z,e), rf=doorFar(d,P.x,P.z,f); if(re>r&&re>=rf) b=e; else if(rf>r) b=f; } }
    else if(up&&r<X.R-0.012) b=Math.min(1,d.a+Math.max(v,5*dt)); }
  if(b!==a0){ d.a=b; X.move=true; if(b===d.to){ d.as=null; if(!b) sfxAt('thud',d.wx,d.wz,0.32); if(!b||!a0) FURN.dirty=true; } else if(!a0) FURN.dirty=true; } }
function doorsTick(dt){ const X=DOORS, P=player; if(!running||!P) return; if(X.of!==CITIES){ X.of=CITIES; for(const d of X.near) d.near=0; X.near.length=X.by.length=0; X.last=null; X.t=0; } X.t-=dt; if(X.t<=0||Math.abs(P.x-X.x)+Math.abs(P.z-X.z)>3) doorsNear();
  const N=X.near, B=X.by; B.length=0; if(N.length){ doorsFolk(dt); const on=P.alive&&!BM.open&&!P.boat;
    for(const d of N){ if(d.auto&&simT>d.need){ d.auto=0; d.to=d.back; } const dx=P.x-d.wx, dz=P.z-d.wz, by=on&&dx*dx+dz*dz<d.rr&&Math.abs(P.y-d.wy-0.13)<1.4; if(by){ B.push(d);
        // leaning on it opens it
        if(d.to<0.5&&!d.as&&d.a<0.6){ const u=dx*d.cs-dz*d.sn, n=dx*d.sn+dz*d.cs-d.nm, vn=(P.vx||0)*d.sn+(P.vz||0)*d.cs; if(Math.abs(u)<d.w/2-0.04&&Math.abs(n)<X.R+0.1&&-vn*Math.sign(n)>1.5) d.lean+=dt; else d.lean=Math.max(0,d.lean-2*dt); if(d.lean>0.2) doorSet(d,1); } }
      if(d.a!==d.to) doorSwing(d,dt,by); else if(d.as) d.as=null; } }
  X.px=P.x; X.pz=P.z; }
// a leaf holds you: shut or wide open like a wall; ajar it yields, but never lets you into it
function doorHold(e){ const X=DOORS; for(const d of X.by){ if(d.no||Math.abs(e.y-d.wy-0.13)>1.4) continue; const G=doorLine(d), R=d.a<0.03||d.a>0.97?X.R:X.R-0.1; for(let i=0;i<d.leaf.length;i++){ const j=i*4, ax=G[j], az=G[j+1], bx=G[j+2]-ax, bz=G[j+3]-az, t=clamp(((e.x-ax)*bx+(e.z-az)*bz)/(bx*bx+bz*bz),0,1), dx=e.x-ax-bx*t, dz=e.z-az-bz*t, l=Math.hypot(dx,dz); if(l>=R) continue; if(l>1e-4){ e.x+=dx/l*(R-l); e.z+=dz/l*(R-l); } else { e.x+=d.sn*R; e.z+=d.cs*R; } } } }
// does a leaf stand between two points?
function doorBar(x0,y0,z0,x1,y1,z1){ for(const d of DOORS.near){ const r=d.len+0.8, X=d.wx, Z=d.wz; if((x0<X-r&&x1<X-r)||(x0>X+r&&x1>X+r)||(z0<Z-r&&z1<Z-r)||(z0>Z+r&&z1>Z+r)) continue; const G=doorLine(d), dx=x1-x0, dz=z1-z0; for(let i=0;i<d.leaf.length;i++){ const j=i*4, ax=G[j], az=G[j+1], ex=G[j+2]-ax, ez=G[j+3]-az, D=dx*ez-dz*ex; if(Math.abs(D)<1e-9) continue; const t=((ax-x0)*ez-(az-z0)*ex)/D, q=((ax-x0)*dz-(az-z0)*dx)/D; if(t>0&&t<1&&q>=0&&q<=1){ const y=y0+(y1-y0)*t-d.wy; if(y>d.W.v0&&y<d.W.v1) return true; } } } return false; }
// a shut door stops the camera's boom as the wall round it does (your own home's walls make way for it, and its doors too)
function doorCam(x,y,z,own){ for(const d of DOORS.near){ const dx=x-d.wx, dz=z-d.wz; if(dx>1.9||dx<-1.9||dz>1.9||dz<-1.9||d.h===own||y>d.wy+d.W.v1||y<d.wy) continue; if(doorFar(d,x,z,d.a)<0.2) return true; } return false; }
const doorShut=h=>{ const L=DOORL.get(h); return !!L&&!!L[0]&&L[0].k==='front'&&L[0].a<0.02; };
// the door you may open or close now: on your floor, within reach, before you
function doorAt(){ const P=player, fx=Math.sin(cam.yaw), fz=Math.cos(cam.yaw); let best=null, bv=1e9; for(const d of DOORS.by){ if(Math.abs(P.y-d.wy-0.13)>1.2) continue; const dx=d.wx-P.x, dz=d.wz-P.z, l=Math.hypot(dx,dz), G=doorLine(d); let v=1e9; if(l<0.55) v=l*0.5; else if(l<1.95&&(dx*fx+dz*fz)/l>0.45) v=l; for(let i=0;i<d.leaf.length;i++){ const j=i*4, mx=(G[j]+G[j+2])/2-P.x, mz=(G[j+1]+G[j+3])/2-P.z, m=Math.hypot(mx,mz); if(m<1.5&&(mx*fx+mz*fz)/Math.max(m,0.01)>0.6) v=Math.min(v,m+0.3); } if(v<bv){ bv=v; best=d; } } return best; }
function doorActs(acts){ const d=doorAt(); if(!d) return; const open=d.to>0.5; acts.push({key:acts.some(a=>a.key==='E')?'O':'E',label:open?'🚪 Close':'🚪 Open',ok:true,door:d,run:()=>doorSet(d,open?0:1)}); }
