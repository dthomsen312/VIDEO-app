// ================= bridges where the roads cross water (world version 26) =================
// (the owner, 19 December: "add little wooden and cobblestone bridges over waterways where there's a path that
// intersects through the water") A road crossed a river or a pond on a bank of earth raised across it, a dam the water
// stopped at. From world version 26 each crossing of 1.5 to 40 m of water, away from the towns (whose own bridges stand
// in their streets), is a bridge: of timber on trestles or of stone on arches, its deck high enough to swim under. The
// road is not laid across the water (flattenRoad leaves the bed as it is, and the water beside the bridge), its paint
// stops at the banks, and the bridge rises from the road on each bank by a ramp to its deck. Bridges are made as roads
// are laid (markTrail), from the land as made, so a world's bridges come back with its roads when it is loaded, and a
// guest makes the same ones. A bridge is drawn once it is within 520 m (bridgesTick).
let BRIDGES=[], brT=0;
const BR_WET=-0.15, BR_MIN=1.5, BR_MAX=40;
// a point on a road's line at a distance along it
function bridgeAt(pts,cum,len,sd){ let k=0; const N=pts.length; while(k<N-2&&cum[k+1]<sd) k++; const t=len[k]?clamp((sd-cum[k])/len[k],0,1):0; return [pts[k][0]+(pts[k+1][0]-pts[k][0])*t,pts[k][1]+(pts[k+1][1]-pts[k][1])*t]; }
// two bridges' footprints come within m of each other (oriented rectangles: {x, z, ux, uz, L, W})
function bridgeHit(a,b,m){ const N=[[a.ux,a.uz],[-a.uz,a.ux],[b.ux,b.uz],[-b.uz,b.ux]], dx=b.x-a.x, dz=b.z-a.z;
  for(const [nx,nz] of N){ const pa=Math.abs(a.ux*nx+a.uz*nz)*a.L/2+Math.abs(a.ux*nz-a.uz*nx)*a.W/2, pb=Math.abs(b.ux*nx+b.uz*nz)*b.L/2+Math.abs(b.ux*nz-b.uz*nx)*b.W/2;
    if(Math.abs(dx*nx+dz*nz)>pa+pb+m) return false; }
  return true; }
const bridgeOn=(b,x,z,m)=>{ const dx=x-b.x, dz=z-b.z, c=Math.cos(b.rot), s=Math.sin(b.rot); return Math.abs(dx*c-dz*s)<=b.L/2+m&&Math.abs(dx*s+dz*c)<=b.W/2+m; };
// along a road's line, the stretches over water a bridge takes (measured a metre at a time on the land as made):
// {cum, len, sp:[{e0,e1 (from bank to bank, along the line), open, A, B, mx, mz, ux, uz, hl, hw}], wet (the line's
// points over them)}, or null. A stretch cut off by the end of the line (a piece of a road laid again) is a bridge's
// only if a bridge already stands there.
function bridgeSpans(pts,mtn){
  if(GEN<26||mtn||!pts||pts.length<2) return null;
  const N=pts.length, cum=new Float64Array(N), len=new Float64Array(N); let s=0;
  for(let k=0;k<N-1;k++){ cum[k]=s; len[k]=Math.hypot(pts[k+1][0]-pts[k][0],pts[k+1][1]-pts[k][1]); s+=len[k]; } cum[N-1]=s;
  const runs=[]; let cur=null;
  for(let k=0;k<N-1;k++){ const ax=pts[k][0], az=pts[k][1], bx=pts[k+1][0], bz=pts[k+1][1], n=Math.max(1,Math.ceil(len[k]));
    for(let q=0;q<n;q++){ const t=q/n, sd=cum[k]+len[k]*t;
      if(heightAt(ax+(bx-ax)*t,az+(bz-az)*t)<BR_WET){ if(!cur) cur={s0:sd,s1:sd,open:k===0&&q===0}; cur.s1=sd; }
      else if(cur){ runs.push(cur); cur=null; } } }
  if(cur){ if(heightAt(pts[N-1][0],pts[N-1][1])<BR_WET){ cur.open=true; cur.s1=s; } runs.push(cur); }
  if(!runs.length) return null;
  const sp=[], all=[];
  for(const r of runs){ const e0=r.s0-0.6, e1=r.s1+0.6, A=bridgeAt(pts,cum,len,Math.max(0,e0)), B=bridgeAt(pts,cum,len,Math.min(s,e1)), mx=(A[0]+B[0])/2, mz=(A[1]+B[1])/2;
    const ok=r.open?BRIDGES.some(b=>bridgeOn(b,mx,mz,0.5)):e1-e0>=BR_MIN&&e1-e0<=BR_MAX&&!CITIES.some(c=>Math.hypot(c.x-mx,c.z-mz)<c.R+12);
    const dx=B[0]-A[0], dz=B[1]-A[1], dl=Math.hypot(dx,dz)||1, o={e0,e1,open:r.open,atStart:r.open&&r.s0<0.01,A,B,mx,mz,ux:dx/dl,uz:dz/dl,hl:dl/2+3,hw:ROAD_SH+0.5,ok};
    all.push(o); if(ok) sp.push(o); }
  if(!sp.length) return {cum,len,sp,all,wet:null,none:true};
  const wet=new Uint8Array(N); for(let k=0;k<N;k++) for(const p of sp) if(cum[k]>=p.e0&&cum[k]<=p.e1) wet[k]=1;
  return {cum,len,sp,all,wet};
}
const bsIn=(BS,sd)=>{ if(BS.none) return false; for(const p of BS.sp) if(sd>=p.e0&&sd<=p.e1) return true; return false; };
// a road's cell (from segment k at t) left as the land has it: under a bridge, or water beside one
function bsSkip(BS,k,t,x,z){ if(BS.none) return false; const sd=BS.cum[k]+BS.len[k]*t;
  for(const p of BS.sp){ if(sd>=p.e0&&sd<=p.e1) return true;
    const dx=x-p.mx, dz=z-p.mz; if(Math.abs(dx*p.ux+dz*p.uz)<=p.hl&&Math.abs(dz*p.ux-dx*p.uz)<=p.hw&&heightAt(x,z)<BR_WET) return true; }
  return false; }
// the road's level along its line where it crosses by a bridge: eased over the dry points only (the water's bed pulled
// it down to the dam's 0.3 m), and over the water the level of the nearer bank
function bridgeHs(pts,raw,BS,W){ const N=raw.length, hs=new Array(N).fill(NaN);
  for(let k=0;k<N;k++){ if(BS.wet[k]) continue; if(CITIES.length&&cityOf(pts[k][0],pts[k][1],36)){ hs[k]=Math.max(0.3,raw[k]); continue; }
    let s=0,n=0; for(let q=-W;q<=W;q++){ const j=clamp(k+q,0,N-1); if(BS.wet[j]) continue; s+=raw[j]; n++; } hs[k]=Math.max(0.3,n?s/n:raw[k]); }
  const o=hs.slice();
  for(let k=0;k<N;k++) if(isNaN(o[k])){ let a=k-1, b=k+1; while(a>=0&&isNaN(o[a])) a--; while(b<N&&isNaN(o[b])) b++; hs[k]=a>=0&&(b>=N||k-a<=b-k)?o[a]:b<N?o[b]:Math.max(0.3,raw[k]); }
  return hs; }
// roads that meet a river close together cross it by one bridge: a road whose crossing would stand within 4 m of a
// bridge already made (its footprint and 6 m of ramp each side), at an angle under 70 degrees, is taken over that bridge:
// its line runs from where it was before the water to 2 m short of the bridge's foot, over the bridge, and on from 2 m
// past its far foot to where it was past the water. A road that ended past the water or in it, joining the road the
// bridge carries there, ends instead at the bridge's near foot, on a point of that road. So no two bridges stand side by
// side or through each other, and no road is laid across the water by a bridge. The line is changed where it is kept
// (it is the road's own), so a saved world or a guest has it as laid.
// a bridge within 24 m of a road's crossing, over the same water and near its line (two roads that meet by a river):
// the road goes over that bridge rather than a second one beside it
function bridgeNear(p){ if(p.open) return null;
  for(const b of BRIDGES){ if(Math.abs(p.ux*b.ux+p.uz*b.uz)<0.8) continue; const dx=b.x-p.mx, dz=b.z-p.mz;
    if(Math.abs(dx*p.uz-dz*p.ux)>24||Math.abs(dx*p.ux+dz*p.uz)>(p.e1-p.e0)/2+b.L/2+4) continue;
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz))); let wet=0; for(let i=0;i<=n;i++) if(heightAt(p.mx+dx*i/n,p.mz+dz*i/n)<BR_WET) wet++;
    if(wet>=0.8*(n+1)) return b; }
  return null; }
// the stretch of a new line from point i0 to i1 crosses no water but on bridge b
function bridgeDry(np,i0,i1,b){ for(let k=Math.max(0,i0);k<Math.min(i1,np.length-1);k++){ const [ax,az]=np[k], [bx,bz]=np[k+1], n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)));
    for(let i=0;i<=n;i++){ const x=ax+(bx-ax)*i/n, z=az+(bz-az)*i/n; if(heightAt(x,z)<BR_WET&&!bridgeOn(b,x,z,0.5)) return false; } } return true; }
function bridgeJoin(pts){
  if(GEN<26||!BRIDGES.length||pts.length<2) return;
  for(let guard=0;guard<4;guard++){ const BS=bridgeSpans(pts,false); if(!BS) return; let moved=false;
    for(const p of BS.all){
      const cand={x:p.mx,z:p.mz,ux:p.ux,uz:p.uz,L:p.e1-p.e0+12,W:4}; let b=BRIDGES.find(b=>bridgeHit(b,cand,4)&&Math.abs(p.ux*b.ux+p.uz*b.uz)>0.3), par=false;
      if(!b){ b=bridgeNear(p); par=!!b; }
      if(!b||(!p.open&&bridgeOn(b,p.mx,p.mz,0.3)&&Math.abs(p.ux*b.ux+p.uz*b.uz)>0.98)) continue;
      const dir=p.ux*b.ux+p.uz*b.uz>0?1:-1, ex=b.ux*dir, ez=b.uz*dir, h=b.L/2, P2=(x,z)=>[r2(x),r2(z)];
      const F0=P2(b.x-ex*h,b.z-ez*h), F1=P2(b.x+ex*h,b.z+ez*h), F0a=P2(F0[0]-ex*2,F0[1]-ez*2), F1a=P2(F1[0]+ex*2,F1[1]+ez*2);
      const snap=F=>{ let best=F, bd=1e9; if(b.pts) for(const q of b.pts){ const d=Math.hypot(q[0]-F[0],q[1]-F[1]); if(d<bd&&d<4){ bd=d; best=[q[0],q[1]]; } } return best; };
      const before=[], after=[], N=pts.length, last=pts[N-1], first=pts[0];
      for(let k=0;k<N;k++){ const q=pts[k], sd=BS.cum[k];
        if(sd<p.e0&&(q[0]-F0a[0])*ex+(q[1]-F0a[1])*ez<-0.5) before.push(q);
        else if(sd>p.e1&&(q[0]-F1a[0])*ex+(q[1]-F1a[1])*ez>0.5) after.push(q); }
      const endsBy=(q,F)=>Math.hypot(q[0]-F[0],q[1]-F[1])<14||bridgeOn(b,q[0],q[1],2);
      let np=null, i0=0, i1=0;
      if(!p.open&&before.length&&after.length){ np=[...before,F0a,F0,F1,F1a,...after]; i0=before.length-1; i1=i0+5; }
      else if(before.length&&!after.length&&(p.open&&!p.atStart||endsBy(last,F1))){ np=[...before,F0a,snap(F0)]; i0=before.length-1; i1=np.length-1; }
      else if(after.length&&!before.length&&(p.atStart||endsBy(first,F0))){ np=[snap(F1),F1a,...after]; i0=0; i1=2; }
      if(!np||np.length<2||(par&&!bridgeDry(np,i0,i1,b))) continue;
      pts.splice(0,pts.length,...np); moved=true; break; }
    if(!moved) return; }
}
// where a bridge's deck stands and how far its ramps reach, from the land as made (so the same when a world is loaded):
// the deck 1.35 m over the water at the least and 0.3 m over the higher bank, a ramp rising 16 cm a metre from each bank
function bridgePlan(p){ const gA=Math.max(0.3,heightAt(p.A[0]-p.ux*1.5,p.A[1]-p.uz*1.5)), gB=Math.max(0.3,heightAt(p.B[0]+p.ux*1.5,p.B[1]+p.uz*1.5)), yD=r2(Math.max(1.35,gA+0.3,gB+0.3));
  const LA=clamp((yD-gA)/0.16,1.2,8), LB=clamp((yD-gB)/0.16,1.2,8); return {yD,LA,LB,FA:[p.A[0]-p.ux*LA,p.A[1]-p.uz*LA],FB:[p.B[0]+p.ux*LB,p.B[1]+p.uz*LB]}; }
// a road's line over a bridge's water, its ramps and 1.5 m more each side is made straight where it strays from the
// bridge's line by 0.3 m or more (it may bend over the water: the line from a junction on the bank, say), so the bridge
// carries the road from foot to foot. Once straight it is left as it is (a saved line is straight already).
function bridgeStraighten(pts){
  if(GEN<26||pts.length<2) return;
  for(let guard=0;guard<6;guard++){ const BS=bridgeSpans(pts,false); if(!BS||BS.none) return; let moved=false;
    for(const p of BS.sp){ if(p.open) continue; const pl=bridgePlan(p), ux=p.ux, uz=p.uz, P2=(x,z)=>[r2(x),r2(z)];
      const FA=[pl.FA[0]-ux*1.5,pl.FA[1]-uz*1.5], FB=[pl.FB[0]+ux*1.5,pl.FB[1]+uz*1.5], s0=p.e0-pl.LA-1.5, s1=p.e1+pl.LB+1.5; let dev=0;
      for(let k=0;k<pts.length;k++){ const sd=BS.cum[k]; if(sd<s0||sd>s1) continue; dev=Math.max(dev,Math.abs((pts[k][1]-p.A[1])*ux-(pts[k][0]-p.A[0])*uz)); }
      if(dev<0.3) continue;
      const before=[], after=[];
      for(let k=0;k<pts.length;k++){ const q=pts[k], sd=BS.cum[k];
        if(sd<p.e0&&(q[0]-FA[0])*ux+(q[1]-FA[1])*uz<-0.3) before.push(q);
        else if(sd>p.e1&&(q[0]-FB[0])*ux+(q[1]-FB[1])*uz>0.3) after.push(q); }
      if(!before.length||!after.length) continue;
      pts.splice(0,pts.length,...before,P2(FA[0],FA[1]),P2(p.A[0],p.A[1]),P2(p.B[0],p.B[1]),P2(FB[0],FB[1]),...after); moved=true; break; }
    if(!moved) return; }
}
// the bridges standing near a road (its points' box and 8 m more), whose water no road's ground is laid on
function bridgesBy(pts){ if(GEN<26||!BRIDGES.length) return null; let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(const q of pts){ if(q[0]<x0) x0=q[0]; if(q[0]>x1) x1=q[0]; if(q[1]<z0) z0=q[1]; if(q[1]>z1) z1=q[1]; }
  const L=BRIDGES.filter(b=>b.x+b.L/2+ROAD_SH+8>x0&&b.x-b.L/2-ROAD_SH-8<x1&&b.z+b.L/2+ROAD_SH+8>z0&&b.z-b.L/2-ROAD_SH-8<z1); return L.length?L:null; }
const bridgeWater=(NB,x,z)=>{ for(const b of NB){ const dx=x-b.x, dz=z-b.z; if(Math.abs(dx*b.ux+dz*b.uz)<=b.L/2&&Math.abs(dz*b.ux-dx*b.uz)<=b.W/2+ROAD_SH&&heightAt(x,z)<BR_WET) return true; } return false; };
// the bridges of a road just laid (its ground already laid): what is walked (a ramp up from the road on each bank, the
// deck level over the water, marked as a bridge's deck), its rails (4 m at a time, a swimmer passing under them) and
// what it is made of (bridgePlan: where its deck stands and its ramps reach).
function bridgesMake(pts,BS){
  for(const p of BS.sp){ if(p.open) continue; const key=Math.round(p.mx)+','+Math.round(p.mz); if(BRIDGES.some(b=>b.key===key||bridgeOn(b,p.mx,p.mz,1.5))) continue;
    const ux=p.ux, uz=p.uz, A=p.A, B=p.B, Lw=Math.hypot(B[0]-A[0],B[1]-A[1]), pl=bridgePlan(p), yD=pl.yD, LA=pl.LA, LB=pl.LB, FA=pl.FA, FB=pl.FB;
    const yFA=r2(groundAt(FA[0],FA[1])), yFB=r2(groundAt(FB[0],FB[1])), L=LA+Lw+LB, cx=(FA[0]+FB[0])/2, cz=(FA[1]+FB[1])/2, rot=Math.atan2(-uz,ux);
    const kind=hash2(Math.round(p.mx),Math.round(p.mz),91)<(Lw<=24?0.5:0.3)?'stone':'wood', W=kind==='stone'?3.8:3.2;
    const b={key,x:cx,z:cz,rot,ry:Math.atan2(ux,uz),ux,uz,L,W,LA,LB,Lw,yD,yFA,yFB,kind,mesh:null,ramps:[],cols:[],pts};
    const seg=(z0,z1,y0,y1,flat)=>{ const m=(z0+z1)/2, r={x:cx+ux*m,z:cz+uz*m,rot,hx:(z1-z0)/2,hz:W/2,y0,y1,deck:1,br:(z1-z0)/2+1}; if(flat) r.flat=true; b.ramps.push(r); };
    seg(-L/2,-L/2+LA,yFA,yD); seg(-L/2+LA,L/2-LB,yD,yD,true); seg(L/2-LB,L/2,yD,yFB);
    const yAt=z=>z<-L/2+LA?yFA+(yD-yFA)*(z+L/2)/LA:z>L/2-LB?yD+(yFB-yD)*(z-(L/2-LB))/LB:yD;
    for(const sg of [-1,1]){ const n=Math.max(1,Math.ceil(L/4)), q=L/n, off=sg*(W/2-0.12);
      for(let i=0;i<n;i++){ const z0=-L/2+q*i, m=z0+q/2, ya=yAt(z0), yb=yAt(z0+q);
        b.cols.push({x:cx+ux*m+uz*off,z:cz+uz*m-ux*off,rot,hx:q/2,hz:0.12,hi:Math.max(ya,yb)+1.0,lo:Math.min(ya,yb)-0.35,house:true,br:q/2+1}); } }
    if(BRIDGES.some(o=>bridgeHit(o,b,1))) continue;   // (a crossing that could not be taken over the bridge beside it)
    BRIDGES.push(b); }
}
function bridgesClear(){ for(const b of BRIDGES) if(b.mesh){ scene.remove(b.mesh); b.mesh.geometry.dispose(); } BRIDGES=[]; }
// a town raised where a road crossed water by a bridge: the bridge goes with the road through it
function bridgesCut(c){ const keep=[]; for(const b of BRIDGES){ if(Math.hypot(b.x-c.x,b.z-c.z)<c.R+12+b.L/2){ if(b.mesh){ scene.remove(b.mesh); b.mesh.geometry.dispose(); } } else keep.push(b); }
  if(keep.length!==BRIDGES.length){ BRIDGES=keep; wallsFor=-1; } }
function bridgesTick(dt){ if(!BRIDGES.length||(brT-=dt)>0) return; brT=0.4; const cx=camera.position.x, cz=camera.position.z; let built=false;
  for(const b of BRIDGES){ const d=Math.hypot(b.x-cx,b.z-cz); if(!b.mesh){ if(d<520&&!built){ bridgeMesh(b); built=true; } continue; } b.mesh.visible=d<1100; } }
// a round arch: a block of wall with a round-headed opening cut up into it from below (one unit wide, high and thick)
const BR_ARCH=(()=>{ const s=new THREE.Shape(), p=0.44, c=0.3; s.moveTo(-0.5,0); s.lineTo(-0.5,1); s.lineTo(0.5,1); s.lineTo(0.5,0); s.lineTo(p,0); s.lineTo(p,c);
  s.absarc(0,c,p,0,Math.PI,false); s.lineTo(-p,0); s.lineTo(-0.5,0);
  const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:10}); g.translate(0,0,-0.5); return g; })();
// how a bridge is drawn: in its own frame, z along it from one ramp's foot to the other's, x across
function bridgeMesh(b){
  const P=[], F=TRS(b.x,0,b.z,b.ry,1,1,1), box=CGEO.box, cyl=CGEO.cyl, L=b.L, W=b.W, yD=b.yD, zA=-L/2+b.LA, zB=L/2-b.LB;
  const put=(g,x,y,z,ry,sx,sy,sz,c,rx,surf)=>P.push({g,m:M4().multiplyMatrices(F,TRS(x,y,z,ry||0,sx,sy,sz,rx||0)),c,surf});
  const yAt=z=>z<zA?b.yFA+(yD-b.yFA)*(z+L/2)/b.LA:z>zB?yD+(b.yFB-yD)*(z-zB)/b.LB:yD;
  const pieces=[[-L/2,zA,b.yFA,yD],[zA,zB,yD,yD],[zB,L/2,yD,b.yFB]], pieceAt=z=>pieces[z<zA?0:z>zB?2:1], tilt=pc=>-Math.atan2(pc[3]-pc[2],pc[1]-pc[0]);
  // a run along a piece of the deck (dy over it), sloped as the piece is
  const run=(pc,x,dy,sx,sy,c,surf,ext)=>{ const [z0,z1,y0,y1]=pc; if(z1-z0<0.05) return; put(box,x,(y0+y1)/2+dy,(z0+z1)/2,0,sx,sy,Math.hypot(z1-z0,y1-y0)+(ext||0),c,tilt(pc),surf); };
  const cs=Math.cos(b.ry), sn=Math.sin(b.ry), gnd=(x,z)=>heightAt(b.x+x*cs+z*sn,b.z-x*sn+z*cs);
  const h1=(i,s)=>hash2(Math.round(b.x*10)+i,Math.round(b.z*10),s);
  if(b.kind==='wood'){
    const PL=['#6e5236','#5f4630','#77593b','#664b33','#6a4e35','#5a422d'], BM='#4b3826', PO='#463322', ST='#8a847a';
    // the deck: planks across it a hand apart, each its own shade and a little longer or shorter
    let i=0; for(let z=-L/2+0.16;z<L/2-0.1;z+=0.3,i++) put(box,(h1(i,3)-0.5)*0.1,yAt(z)-0.04,z,0,W-0.12+(h1(i,4)-0.5)*0.18,0.07,0.27,PL[Math.floor(h1(i,5)*PL.length)],tilt(pieceAt(z)));
    // under the planks the stringers, and a beam along each edge
    for(const pc of pieces){ for(const x of [-(W/2-0.45),0,W/2-0.45]) run(pc,x,-0.2,0.18,0.26,BM); for(const x of [-(W/2-0.06),W/2-0.06]) run(pc,x,-0.17,0.1,0.22,BM); }
    // trestles in the water: a post each side under a cap beam, braced across where they stand tall
    const nb=Math.max(2,Math.round((zB-zA)/3.2)+1), capY=yD-0.52;
    for(let k=0;k<nb;k++){ const z=zA+(zB-zA)*k/(nb-1); put(box,0,capY,z,0,W+0.3,0.24,0.28,BM); let lo=1e9;
      for(const x of [-(W/2-0.45),W/2-0.45]){ const g=Math.min(gnd(x,z),0.2)-0.5; lo=Math.min(lo,g); put(cyl,x,(g+capY-0.12)/2,z,0,0.14,capY-0.12-g,0.14,PO); }
      if(capY-0.12-lo>1.4){ const x0=-(W/2-0.45), ya=Math.max(lo+0.4,-1.3), yb=capY-0.25, dl=Math.hypot(-2*x0,yb-ya), a=Math.atan2(yb-ya,-2*x0);
        put(box,0,(ya+yb)/2,z+0.1,Math.PI/2,0.07,0.12,dl,BM,-a); put(box,0,(ya+yb)/2,z-0.1,Math.PI/2,0.07,0.12,dl,BM,a); } }
    // stone footings where the deck meets the banks
    for(const z of [zA,zB]){ const g=Math.min(gnd(0,z),0)-0.6, top=yD-0.5; if(top-g>0.3) put(box,0,(g+top)/2,z,0,W+0.2,top-g,0.8,ST,0,1); }
    // rails: a post every 1.9 m each side (stouter at the ends), a top rail and a middle one
    for(const sx of [-1,1]){ const x=sx*(W/2-0.1), n=Math.max(2,Math.round(L/1.9));
      for(let k=0;k<=n;k++){ const z=-L/2+0.2+(L-0.4)*k/n, end=k===0||k===n; put(box,x,yAt(z)+(end?0.55:0.5),z,0,end?0.17:0.12,end?1.1:1.0,end?0.17:0.12,PO); }
      for(const pc of pieces){ run(pc,x,0.97,0.1,0.1,BM,undefined,0.04); run(pc,x,0.53,0.06,0.09,BM,undefined,0.04); } }
  } else {
    const S1='#9d978c', S2='#aaa499', S3='#8f8a80', CB='#8a8379';
    // round arches over the water, piers between them with cutwaters up and down stream, the abutments at the ends
    const n=clamp(Math.round((zB-zA)/7),1,4), z0=zA-0.3, z1=zB+0.3, aw=(z1-z0)/n, ab=-0.4, top=yD-0.45;
    for(let i=0;i<n;i++) put(BR_ARCH,0,ab,z0+aw*(i+0.5),Math.PI/2,aw+0.02,top-ab,W-0.1,S1,0,1);
    for(let i=0;i<=n;i++){ const z=z0+aw*i, g=Math.min(gnd(0,z),ab)-0.7, end=i===0||i===n;
      put(box,0,(g+ab)/2,z,0,W-0.1,ab-g,end?0.9:0.18*aw+0.45,S3,0,1);
      if(!end) for(const sx of [-1,1]) put(box,sx*(W/2-0.05),(g+0.9)/2,z,Math.PI/4,0.9,0.9-g,0.9,S3,0,1); }
    // the deck's body, cobbled on top; up each bank a ramp walled down into the ground
    for(let k=0;k<3;k++){ const pc=pieces[k], thick=k===1?0.5:Math.max(0.5,Math.max(pc[2],pc[3])-Math.min(gnd(0,pc[0]),gnd(0,pc[1]))+0.9);
      run(pc,0,-thick/2,W,thick,S1,1,k===1?0:0.02); run(pc,0,0.015,W-0.76,0.04,CB,1); }
    // parapets with their coping, a block where the slope changes and at each end
    for(const sx of [-1,1]){ const x=sx*(W/2-0.2);
      for(const pc of pieces){ run(pc,x,0.37,0.4,0.74,S1,1,0.02); run(pc,x,0.79,0.5,0.1,S2,1,0.06); }
      for(const z of [zA,zB]) put(box,x,yD+0.43,z,0,0.48,0.86,0.48,S3,0,1);
      for(const z of [-L/2+0.25,L/2-0.25]){ put(box,x,yAt(z)+0.5,z,0,0.56,1.0,0.56,S3,0,1); put(box,x,yAt(z)+1.05,z,0,0.64,0.1,0.64,S2,0,1); } }
  }
  const m=new THREE.Mesh(mergeIdx(P),cityMat); m.customDepthMaterial=cityDepthMat; m.castShadow=true; m.receiveShadow=true; scene.add(m); b.mesh=m;
}
