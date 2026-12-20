// (edits34) a dragon built as one living body (the owner, 19 December: "find some better assets for the dragons ...
// Right now they feel very limited"). It was a ball for a body, cones for a neck and tail, a box for a head (its snout,
// jaw, eyes, legs and feet made with no size, so never drawn) and wings of three flat triangles. Now one skin from its
// snout to the tip of its tail, bent by the bones of its neck, head, jaw, tail and legs and shared between them where
// they meet (`SkinB`, weights per point); a head with a brow over a slit-pupilled eye, horns sweeping back, a jaw that
// opens to breathe fire, teeth along its lips; four legs of thigh and shin, toes with claws; a ridge of blades down its
// back; a spade at its tail's end; and wings of skin stretched between the bones of an arm and four fingers, scalloped
// between them, the skin by the flank held to the body as the wing beats and folds.
function makeDragonRig(ci){
  const C=DRAGON_COLS[ci]||DRAGON_COLS[0], T=THREE, v3=(x,y,z)=>new T.Vector3(x,y,z), col=h=>new T.Color(h);
  const cA=col(C.a), cB=col(C.b), cW=col(C.w), cU=col(C.belly), cDk=cA.clone().multiplyScalar(0.62), cHn=col('#2b231d'), cTo=col('#efe7d2'), cMo=col('#5a1c1e'), cIv=cB.clone().lerp(col('#efe4c6'),0.55);
  const B=new SkinB(), hsh=(a,b)=>Math.abs(Math.sin(a*12.9898+b*78.233)*43758.5453)%1, X=v3(1,0,0);
  const tab=(Tb,u)=>{ if(u<=Tb[0][0]) return Tb[0][1]; for(let k=1;k<Tb.length;k++) if(u<=Tb[k][0]){ const a=Tb[k-1], b=Tb[k], t=(u-a[0])/(b[0]-a[0]); return a[1]+(b[1]-a[1])*t*t*(3-2*t); } return Tb[Tb.length-1][1]; };
  const sm=(a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
  // a triangle pushed facing d
  const ORI=(pos,ix,a,b,c,d)=>{ const ax=pos[a*3],ay=pos[a*3+1],az=pos[a*3+2], ux=pos[b*3]-ax,uy=pos[b*3+1]-ay,uz=pos[b*3+2]-az, wx=pos[c*3]-ax,wy=pos[c*3+1]-ay,wz=pos[c*3+2]-az;
    if((uy*wz-uz*wy)*d.x+(uz*wx-ux*wz)*d.y+(ux*wy-uy*wx)*d.z>=0) ix.push(a,b,c); else ix.push(a,c,b); };
  const GEO=(pos,cl,ix,wt)=>{ const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('color',new T.Float32BufferAttribute(cl,3)); g.setIndex(ix); g.computeVertexNormals(); g.userData.clayI=g; B.add('root',g,new T.Matrix4(),null,null,i=>wt[i]); };
  // a skin from rings of points (each ring the same count), closed at either end by a point; colour and weight per point
  const LOFT=(R,E0,E1,CL,WT)=>{
    const NA=R[0].length, pos=[], cl=[], ix=[], wt=[], cen=R.map(r=>r.reduce((s,p)=>s.add(p),v3(0,0,0)).multiplyScalar(1/NA));
    const P=(p,c,w)=>{ pos.push(p.x,p.y,p.z); cl.push(c.r,c.g,c.b); wt.push(w); return pos.length/3-1; };
    R.forEach((r,i)=>r.forEach((p,j)=>P(p,CL[i][j],WT[i][j])));
    for(let i=0;i<R.length-1;i++) for(let j=0;j<NA;j++){ const j2=(j+1)%NA, a=i*NA+j, b=i*NA+j2, a2=a+NA, b2=b+NA, d=R[i][j].clone().add(R[i+1][j2]).multiplyScalar(0.5).sub(cen[i].clone().add(cen[i+1]).multiplyScalar(0.5)); ORI(pos,ix,a,b,a2,d); ORI(pos,ix,b,b2,a2,d); }
    if(E0){ const k=P(E0[0],E0[1],E0[2]), d=cen[0].clone().sub(cen[1]); for(let j=0;j<NA;j++) ORI(pos,ix,k,j,(j+1)%NA,d); }
    if(E1){ const n=R.length-1, o=n*NA, k=P(E1[0],E1[1],E1[2]), d=cen[n].clone().sub(cen[n-1]); for(let j=0;j<NA;j++) ORI(pos,ix,k,o+j,o+(j+1)%NA,d); }
    GEO(pos,cl,ix,wt);
  };
  // a tube along a smooth curve through pts, its radius from rad (spread along it), n rings of na points, a cap at each end
  const TUBE=(pts,rad,n,na,colF,wF)=>{
    const cv=new T.CatmullRomCurve3(pts), RT=rad.map((v,k)=>[k/(rad.length-1),v]), R=[], CL=[], WT=[]; let N=null;
    for(let i=0;i<=n;i++){ const u=i/n, p=cv.getPoint(u), tg=cv.getTangent(u).normalize();
      N=N?N.sub(tg.clone().multiplyScalar(N.dot(tg))).normalize():(Math.abs(tg.y)>0.9?v3(1,0,0):v3(0,1,0)).cross(tg).normalize();
      const Bn=tg.clone().cross(N), r=tab(RT,u), ring=[], cr=[], wr=[];
      for(let j=0;j<na;j++){ const a=j/na*Math.PI*2; ring.push(p.clone().addScaledVector(N,Math.cos(a)*r).addScaledVector(Bn,Math.sin(a)*r)); cr.push(colF(u,a)); wr.push(wF(u)); }
      R.push(ring); CL.push(cr); WT.push(wr); }
    LOFT(R,[cv.getPoint(0),colF(0,0),wF(0)],[cv.getPoint(1).addScaledVector(cv.getTangent(1).normalize(),tab(RT,1)*0.7),colF(1,0),wF(1)],CL,WT);
  };
  // a thin plate: from its middle out to its outline in steps, both faces and its rim; points given flat (lp) and placed by M
  const SLAB=(cL,oL,M,n,th,steps,colF,wF)=>{
    const NO=oL.length, pos=[], cl=[], ix=[], wt=[], o=n.clone().normalize().multiplyScalar(th/2), id={};
    const P=(lp,k,sd)=>{ const p=lp.clone().applyMatrix4(M).addScaledVector(o,sd), c=colF(lp,k); pos.push(p.x,p.y,p.z); cl.push(c.r,c.g,c.b); wt.push(wF(lp)); return pos.length/3-1; };
    for(const sd of [1,-1]){ const b0=P(cL,0,sd), I=(k,j)=>k===0?b0:b0+1+(k-1)*NO+((j%NO)+NO)%NO, d=o.clone().multiplyScalar(sd);
      for(let k=1;k<=steps;k++) for(let j=0;j<NO;j++) P(cL.clone().lerp(oL[j],k/steps),k/steps,sd);
      for(let j=0;j<NO;j++) ORI(pos,ix,I(0,0),I(1,j),I(1,j+1),d);
      for(let k=1;k<steps;k++) for(let j=0;j<NO;j++){ ORI(pos,ix,I(k,j),I(k+1,j),I(k,j+1),d); ORI(pos,ix,I(k,j+1),I(k+1,j),I(k+1,j+1),d); }
      id[sd]=j=>I(steps,j); }
    const cw=cL.clone().applyMatrix4(M);
    for(let j=0;j<NO;j++){ const a=id[1](j), b=id[1](j+1), a2=id[-1](j), b2=id[-1](j+1), d=v3(pos[a*3],pos[a*3+1],pos[a*3+2]).sub(cw); ORI(pos,ix,a,a2,b,d); ORI(pos,ix,b,a2,b2,d); }
    GEO(pos,cl,ix,wt);
  };
  // a small horn, tooth or claw: a cone of `geo` from base along dir
  const coneG=(n,c0,c1)=>{ const g=new T.ConeGeometry(1,1,n,1), P=g.attributes.position, cl=[]; for(let i=0;i<P.count;i++){ const t=P.getY(i)+0.5, c=c0.clone().lerp(c1,t); cl.push(c.r,c.g,c.b); } g.setAttribute('color',new T.Float32BufferAttribute(cl,3)); g.userData.clayI=g; return g; };
  const Q=new T.Quaternion(), UP=v3(0,1,0), MC=(base,dir,len,rx,rz)=>{ const d=dir.clone().normalize(); Q.setFromUnitVectors(UP,d); return new T.Matrix4().compose(base.clone().addScaledVector(d,len/2),Q,v3(rx,len,rz===undefined?rx:rz)); };
  const one=nm=>()=>[nm,nm,0];

  // ---- the bones: the root on the ground under its middle; the neck from its base, the head at its top, the jaw ----
  B.bone('root',null,0,0,0); B.bone('neck','root',0,3.15,2.22); B.bone('head','neck',0,5.02,3.5); B.bone('jaw','head',0,4.92,3.46);
  // the spine's stations from the neck's top to the tail's tip: z, y, half width, height over the line and depth under it
  const K=[[3.5,5.0,0.27,0.28,0.3],[3.3,4.55,0.31,0.31,0.34],[3.02,4.08,0.36,0.34,0.38],[2.68,3.62,0.43,0.38,0.44],[2.25,3.18,0.55,0.44,0.56],
    [1.65,2.78,0.76,0.54,0.82],[0.95,2.56,0.93,0.6,0.98],[0.1,2.46,0.97,0.66,0.94],[-0.8,2.42,0.9,0.64,0.84],[-1.6,2.44,0.78,0.6,0.7],
    [-2.4,2.34,0.56,0.5,0.5],[-3.4,2.05,0.43,0.4,0.38],[-4.45,1.68,0.33,0.3,0.28],[-5.5,1.3,0.24,0.22,0.2],[-6.55,0.98,0.16,0.15,0.13],[-7.5,0.76,0.09,0.09,0.08],[-8.25,0.64,0.025,0.025,0.025]];
  for(let i=0;i<6;i++) B.bone('tail'+i,i?'tail'+(i-1):'root',0,K[10+i][1],K[10+i][0]);
  const KI=(c,f)=>{ const i=Math.min(K.length-2,Math.max(0,Math.floor(c))), t=c-i, p0=K[Math.max(0,i-1)][f], p1=K[i][f], p2=K[i+1][f], p3=K[Math.min(K.length-1,i+2)][f];
    return 0.5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t); };
  const FR=c=>{ const a=Math.max(0,c-0.02), b=Math.min(16,c+0.02), ty=KI(b,1)-KI(a,1), tz=KI(b,0)-KI(a,0), l=Math.hypot(ty,tz)||1; return {p:v3(0,KI(c,1),KI(c,0)),w:KI(c,2),ht:KI(c,3),hb:KI(c,4),t:v3(0,ty/l,tz/l),D:v3(0,-tz/l,ty/l)}; };
  // which bones a point of the body follows, by its station: shared between neighbours where they meet
  const KEYS=[[0.4,'head'],[2.5,'neck'],[5.5,'root'],[9.5,'root'],[10.5,'tail0'],[11.5,'tail1'],[12.5,'tail2'],[13.5,'tail3'],[14.5,'tail4'],[15.5,'tail5']];
  const wAt=c=>{ if(c<=KEYS[0][0]) return [KEYS[0][1],KEYS[0][1],0]; for(let k=1;k<KEYS.length;k++) if(c<=KEYS[k][0]){ const a=KEYS[k-1], b=KEYS[k]; return a[1]===b[1]?[a[1],a[1],0]:[a[1],b[1],sm(a[0],b[0],c)]; } const L=KEYS[KEYS.length-1][1]; return [L,L,0]; };
  // the body: neck, chest, belly, hips and tail, the belly in plates
  { const R=[], CL=[], WT=[], NA=20;
    for(let i=0;i<=64;i++){ const c=i/4, f=FR(c), w=wAt(c), ring=[], cr=[], wr=[];
      for(let j=0;j<NA;j++){ const a=j/NA*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a), ex=2/2.4, cx=Math.sign(ca)*Math.pow(Math.abs(ca),ex), sy=Math.sign(sa)*Math.pow(Math.abs(sa),ex);
        ring.push(f.p.clone().addScaledVector(X,f.w*cx).addScaledVector(f.D,(sy>0?f.ht:f.hb)*sy));
        const k=cU.clone().lerp(cA,sm(-0.6,-0.15,sa)).lerp(cDk,0.45*sm(0.55,1,sa));
        if(sa<-0.5&&c>1&&c<15) k.multiplyScalar(i%2?0.88:1);
        k.multiplyScalar(0.93+0.07*hsh(i,j)); cr.push(k); wr.push(w); }
      R.push(ring); CL.push(cr); WT.push(wr); }
    const e=FR(16); LOFT(R,[FR(0).p,cA,wAt(0)],[e.p.clone().addScaledVector(e.t,0.05),cA,wAt(16)],CL,WT); }
  // a ridge of blades down the neck, back and tail, leaning back, tallest over the shoulders
  { const g=coneG(4,cDk,cB), SPH=[[0.6,0.13],[3,0.2],[5,0.36],[6.5,0.42],[8.5,0.34],[10,0.3],[12,0.22],[14,0.13],[15.6,0.06]];
    for(let c=0.7;c<15.5;c+=0.42){ const f=FR(c), h=tab(SPH,c), dir=f.D.clone().multiplyScalar(Math.cos(0.6)).addScaledVector(f.t,Math.sin(0.6)), base=f.p.clone().addScaledVector(f.D,f.ht-0.04), w=wAt(c);
      B.add('root',g,MC(base,dir,h,0.035+0.05*h,0.08+0.3*h),null,null,()=>w); } }
  // the spade at the tail's end
  SLAB(v3(0,0.64,-8.15),[v3(0,0.64,-7.72),v3(0.4,0.64,-8.08),v3(0.27,0.64,-8.34),v3(0,0.62,-8.8),v3(-0.27,0.64,-8.34),v3(-0.4,0.64,-8.08)],new T.Matrix4(),v3(0,1,0),0.05,2,(p,k)=>cA.clone().lerp(cB,0.3+0.5*k),one('tail5'));

  // ---- the head: a skull drawn to a snout, a brow over each eye, horns sweeping back; a jaw hinged under it ----
  const Ha=v3(0,5.12,3.26), dH=v3(0,-0.16,1).normalize(), Uh=v3(0,dH.z,-dH.y), LH=1.55, hp=u=>Ha.clone().addScaledVector(dH,u*LH);
  const HW=[[0,0.27],[0.12,0.33],[0.25,0.36],[0.42,0.31],[0.62,0.24],[0.82,0.19],[0.94,0.16],[1,0.06]];
  const HT=[[0,0.22],[0.12,0.3],[0.27,0.33],[0.42,0.24],[0.62,0.2],[0.84,0.17],[0.95,0.13],[1,0.06]];
  const HB=[[0,0.26],[0.12,0.18],[0.25,0.12],[0.6,0.1],[0.9,0.09],[1,0.05]], JH=[[0.12,0.15],[0.3,0.15],[0.6,0.11],[0.88,0.08],[1,0.05]];
  const ring2=(cen,w,ht,hb,na,ex)=>{ const r=[]; for(let j=0;j<na;j++){ const a=j/na*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a), cx=Math.sign(ca)*Math.pow(Math.abs(ca),ex), sy=Math.sign(sa)*Math.pow(Math.abs(sa),ex); r.push([cen.clone().addScaledVector(X,w*cx).addScaledVector(Uh,(sy>0?ht:hb)*sy),cx,sy]); } return r; };
  { const R=[], CL=[], WT=[];
    for(let i=0;i<=26;i++){ const u=i/26, rr=ring2(hp(u),tab(HW,u),tab(HT,u),tab(HB,u),20,2/2.7);
      R.push(rr.map(q=>q[0])); WT.push(rr.map(()=>['head','head',0]));
      CL.push(rr.map(([,cx,sy],j)=>{ const k=cA.clone(); if(sy<-0.55) k.copy(u>0.2?cMo:cU); else if(sy<-0.2) k.lerp(cU,0.55); if(sy>0.6) k.lerp(cDk,0.3);
        if(u>0.9&&sy>0.15&&sy<0.75&&Math.abs(cx)>0.35) k.multiplyScalar(0.3);   // the nostrils
        return k.multiplyScalar(0.94+0.06*hsh(i+300,j)); })); }
    LOFT(R,[hp(0).addScaledVector(dH,-0.06),cA,['head','head',0]],[hp(1).addScaledVector(dH,0.04),cA,['head','head',0]],CL,WT); }
  { const R=[], CL=[], WT=[];
    for(let i=0;i<=20;i++){ const u=0.12+0.86*i/20, hb=tab(HB,u), jh=tab(JH,u), rr=ring2(hp(u).addScaledVector(Uh,-(hb+jh-0.012)),tab(HW,u)*0.9,jh,jh,16,2/2.6);
      R.push(rr.map(q=>q[0])); WT.push(rr.map(()=>['jaw','jaw',0]));
      CL.push(rr.map(([,cx,sy],j)=>(sy>0.55?cMo.clone():sy<-0.3?cU.clone().lerp(cA,0.25):cA.clone()).multiplyScalar(0.94+0.06*hsh(i+500,j)))); }
    const u0=0.12, u1=0.98; LOFT(R,[hp(u0).addScaledVector(Uh,-(tab(HB,u0)+tab(JH,u0)*0.9)).addScaledVector(dH,-0.04),cA,['jaw','jaw',0]],[hp(u1).addScaledVector(Uh,-(tab(HB,u1)+0.04)).addScaledVector(dH,0.03),cA,['jaw','jaw',0]],CL,WT); }
  // teeth along the lips, fangs; the lower teeth hidden inside the closed mouth
  { const g=coneG(5,cTo.clone().multiplyScalar(0.85),cTo);
    for(const s of [-1,1]){ for(const u of [0.42,0.52,0.62,0.72,0.8,0.88]){ const fang=u===0.88, w=tab(HW,u); B.add('root',g,MC(hp(u).addScaledVector(X,s*0.95*w).addScaledVector(Uh,-tab(HB,u)+0.02),Uh.clone().negate(),fang?0.14:0.075,fang?0.032:0.022),null,null,one('head')); }
      for(const u of [0.5,0.64,0.78,0.9]){ const w=tab(HW,u)*0.9; B.add('root',g,MC(hp(u).addScaledVector(X,s*0.78*w).addScaledVector(Uh,-tab(HB,u)-0.02),Uh,0.065,0.02),null,null,one('jaw')); } } }
  // the eyes: amber, a slit for a pupil, sunk under a brow
  for(const s of [-1,1]){ const u=0.3, w=tab(HW,u), E=hp(u).addScaledVector(X,s*w*0.84).addScaledVector(Uh,0.12), n=v3(s*0.9,0.3,0.25).normalize(), rx=Math.atan2(-dH.y,dH.z);
    B.add('head',uSph(12,9),MX(E.x-n.x*0.01,E.y,E.z,0.05,0.065,0.085,rx,0,0),'#e3a52a');
    B.add('head',uSph(8,6),MX(E.x+n.x*0.035,E.y+n.y*0.035,E.z+n.z*0.035,0.016,0.052,0.013,rx,0,0),'#140c08');
    B.add('head',uSph(6,5),MX(E.x+n.x*0.045,E.y+0.028,E.z+0.03,0.008),'#fbf4e4');
    const Bw=E.clone().addScaledVector(Uh,0.085).addScaledVector(X,s*0.02).addScaledVector(dH,0.01);
    B.add('head',uSph(10,8),MX(Bw.x,Bw.y-0.015,Bw.z,0.07,0.045,0.2,rx-0.12,0,s*0.12),'#'+cA.clone().multiplyScalar(0.86).getHexString()); }
  // horns: a great pair sweeping back from the crown, a lesser pair under them, spikes at the cheeks
  for(const s of [-1,1]){ const hc=(u)=>cIv.clone().multiplyScalar(0.7+0.3*u);
    const h0=hp(0.14).addScaledVector(Uh,0.25).addScaledVector(X,s*0.17), h1=h0.clone().add(v3(s*0.13,0.27,-0.4)), h2=h1.clone().add(v3(s*0.1,0.1,-0.45)), h3=h2.clone().add(v3(s*0.04,-0.1,-0.36));
    TUBE([h0,h1,h2,h3],[0.11,0.085,0.055,0.012],12,9,hc,one('head'));
    const g0=hp(0.06).addScaledVector(Uh,0.06).addScaledVector(X,s*0.27), g1=g0.clone().add(v3(s*0.16,0.02,-0.3)), g2=g1.clone().add(v3(s*0.07,-0.06,-0.22));
    TUBE([g0,g1,g2],[0.07,0.04,0.008],8,7,hc,one('head'));
    for(const [u,dy] of [[0.2,-0.08],[0.3,-0.12]]){ const c0=hp(u).addScaledVector(Uh,dy).addScaledVector(X,s*tab(HW,u)*0.92); TUBE([c0,c0.clone().add(v3(s*0.12,-0.03,-0.2))],[0.045,0.006],4,6,hc,one('head')); } }

  // ---- the legs: thigh, shin and foot, three toes with claws; each follows its bone, its top shared with the body ----
  { const g=coneG(5,cHn,cHn.clone().multiplyScalar(0.7));
    for(const [nm,fr,s] of [['legFL',1,1],['legFR',1,-1],['legBL',0,1],['legBR',0,-1]]){
      const P=fr?[[0.55,2.3,1.22,0.37],[0.84,1.5,1.02,0.25],[0.82,0.85,1.16,0.17],[0.8,0.36,1.32,0.14],[0.8,0.15,1.46,0.13]]
                :[[0.55,2.42,-1.32,0.5],[0.82,1.56,-0.92,0.33],[0.86,0.95,-1.28,0.2],[0.84,0.42,-1.52,0.15],[0.84,0.15,-1.3,0.13]];
      B.bone(nm,'root',s*P[0][0],P[0][1],P[0][2]);
      TUBE(P.map(q=>v3(s*q[0],q[1],q[2])),P.map(q=>q[3]),18,12,(u,a)=>cA.clone().lerp(cU,0.35*sm(0.3,1,-Math.sin(a))*(1-u)).lerp(cDk,0.5*sm(0.55,1,u)),u=>{ const t=sm(0.08,0.32,u); return t>=1?[nm,nm,0]:['root',nm,t]; });
      const f=v3(s*P[4][0],0.15,P[4][2]);
      for(const k of [-1,0,1]){ const a=k*0.42+s*0.08, d=v3(Math.sin(a),0,Math.cos(a)), t0=f.clone().addScaledVector(d,0.04), t1=f.clone().addScaledVector(d,0.2).add(v3(0,-0.05,0)), t2=f.clone().addScaledVector(d,0.32).add(v3(0,-0.08,0));
        TUBE([t0,t1,t2],[0.08,0.06,0.045],6,8,()=>cDk.clone(),one(nm));
        B.add('root',g,MC(t2.clone().addScaledVector(d,0.02),d.clone().add(v3(0,-0.55,0)),0.17,0.038),null,null,one(nm)); } } }

  // ---- the wings: an arm (shoulder, elbow, wrist) and four fingers, skin stretched between them, scalloped between ----
  const wings=[], fingers=[];
  for(const s of [-1,1]){
    const nm=s>0?'wingL':'wingR', Pw=v3(s*0.72,3.0,0.95), tilt=-0.13, WS=1.12;
    const M=new T.Matrix4().makeTranslation(Pw.x,Pw.y,Pw.z).multiply(new T.Matrix4().makeRotationX(tilt)).multiply(new T.Matrix4().makeScale(s*WS,WS,WS)), L=(x,y,z)=>v3(x,y,z).applyMatrix4(M);
    const Wl=v3(3.05,0.06,0.28), Wr=Wl.clone().applyMatrix4(M), fn=[0,1,2,3].map(k=>(s>0?'fingL':'fingR')+k);
    B.bone(nm,'root',Pw.x,Pw.y,Pw.z); for(const f of fn) B.bone(f,nm,Wr.x,Wr.y,Wr.z);
    const Fl=[v3(6.5,-0.12,-0.62),v3(5.95,-0.18,-2.35),v3(4.75,-0.14,-3.45),v3(3.15,-0.08,-3.85)], Bl=v3(0.05,-0.02,-2.75), Cl=v3(2.55,-0.02,-1.65), loc=[];
    // the skin's weights: by the flank the body and the arm; out from the wrist shared between the two fingers it lies
    // between (by its bearing from the wrist), between the last finger and the flank the finger, arm and body
    const hd=(p)=>{ let h=Math.atan2(-(p.z-Wl.z),p.x-Wl.x); if(h<-Math.PI/2) h+=2*Math.PI; return h; }, FH=Fl.map(hd), HB0=hd(Bl);
    const ww=lp=>{ const tx=sm(0.2,1.4,lp.x), h=hd(lp);
      if(h<=FH[0]) return [[fn[0],1]];
      for(let k=0;k<3;k++) if(h<=FH[k+1]){ const f=(h-FH[k])/(FH[k+1]-FH[k]); return [[fn[k],1-f],[fn[k+1],f]]; }
      const g=sm(FH[3],HB0,h); return [[fn[3],1-g],['root',g*(1-tx)],[nm,g*tx]]; };
    const scal=(A,Bp,k,q)=>{ for(let i=1;i<k;i++){ const t=i/k; loc.push(A.clone().lerp(Bp,t).lerp(Cl,(q||0.2)*Math.sin(Math.PI*t))); } };
    for(const q of [[0,0,0.05],[0.8,0.04,0.2],[1.6,0.06,0.26],[2.4,0.06,0.3],[3.05,0.06,0.28],[4.2,0,-0.02],[5.4,-0.07,-0.33]]) loc.push(v3(...q));
    loc.push(Fl[0].clone()); scal(Fl[0],Fl[1],6); loc.push(Fl[1].clone()); scal(Fl[1],Fl[2],6); loc.push(Fl[2].clone()); scal(Fl[2],Fl[3],6); loc.push(Fl[3].clone()); scal(Fl[3],Bl,8,0.32); loc.push(Bl.clone());   // the deepest curve where the skin meets the flank
    loc.push(v3(0.03,-0.01,-1.85),v3(0.02,0,-0.95));
    SLAB(Cl,loc,M,v3(0,Math.cos(tilt),Math.sin(tilt)),0.035,4,(lp,k)=>cW.clone().multiplyScalar(0.78+0.27*k-0.1*sm(0,0.3,lp.z)),ww);
    // the bones over the skin: the arm, the fingers, a claw at the wrist
    const bc=u=>cA.clone().lerp(cDk,0.35);
    TUBE([L(0,0.05,0),L(1.45,0.14,-0.5),L(3.05,0.09,0.28)],[0.16,0.12,0.095],14,9,bc,u=>u<0.15?['root',nm,sm(0,0.15,u)]:[nm,nm,0]);
    Fl.forEach((F,k)=>{ const mid=Wl.clone().lerp(F,0.5).add(v3(0,0.05,0)); TUBE([L(Wl.x,Wl.y+0.03,Wl.z),L(mid.x,mid.y+0.02,mid.z),L(F.x,F.y+0.01,F.z)],k?[0.07,0.042,0.014]:[0.085,0.05,0.016],12,7,bc,one(fn[k])); });
    const cg=coneG(5,cHn,cHn), dl=v3(-0.3,0.15,1).applyMatrix4(new T.Matrix4().makeRotationX(tilt).multiply(new T.Matrix4().makeScale(s,1,1)));
    B.add('root',cg,MC(Wr.clone().add(v3(0,0.06,0)),dl,0.3,0.05),null,null,one(nm));
    fingers.push(fn);
  }
  const {mesh}=B.build(rigMat), bn=B.bones, g=new T.Group(); g.add(mesh); scene.add(g);
  for(const nm of ['wingR','wingL']) wings.push(bn[nm]);
  return {g,inner:bn.root,body:mesh,mesh,neck:bn.neck,head:bn.head,jaw:bn.jaw,tail:[0,1,2,3,4,5].map(i=>bn['tail'+i]),wings,fingers:[fingers[0].map(n=>bn[n]),fingers[1].map(n=>bn[n])],legs:['legFL','legFR','legBL','legBR'].map(n=>bn[n]),flap:0,dragon:true};
}
// the wings folded on the ground: the arm raised a little and swept back, the fingers closed together behind it like a
// fan, a little lowered
const DRAGON_FOLD={wz:0.45,wy:1.15,fy:[0.17,-0.28,-0.66,-1.05],fz:-0.35};
function animDragon(R,m,dt){
  const sc=dragonScale(m); R.g.scale.setScalar(sc);
  const fly=m.flying, t=performance.now()/1000, FD=DRAGON_FOLD;
  R.flap+=dt*(fly?(m.diving?2:5.2):1.2);
  const fl=Math.sin(R.flap);
  R.fold=R.fold===undefined?(fly?0:1):R.fold+((fly?0:1)-R.fold)*Math.min(1,dt*3);
  const F=R.fold, G=1-F;
  // in flight a beat, the hand lagging behind the arm; diving, the wings drawn half back; on the ground folded
  for(let i=0;i<2;i++){ const s=i?1:-1, w=R.wings[i], fs=R.fingers[i], lag=G*(m.diving?0:-Math.sin(R.flap-0.9)*0.3);
    w.rotation.set(0,s*(G*(m.diving?0.55:0)+F*FD.wy),s*(G*(m.diving?-0.25:fl*0.72)+F*FD.wz));
    for(let k=0;k<4;k++) fs[k].rotation.set(0,s*(G*(m.diving?0.12*k:Math.max(0,Math.sin(R.flap+0.6))*0.06*k)+F*FD.fy[k]),s*(lag+F*FD.fz)); }
  R.inner.rotation.x=fly?(m.pitch||0)*0.6:0; R.inner.rotation.z=fly?(m.bank||0):0;
  R.inner.position.y=fly?-fl*0.22:Math.sin(t*1.4)*0.03;
  // the tail streams out behind in flight, sways as it walks; the neck reaches forward in flight, the head level
  for(let i=0;i<R.tail.length;i++){ R.tail[i].rotation.y=Math.sin(t*1.6-i*0.6)*(fly?0.06:0.1); R.tail[i].rotation.x=fly?0.07:0; }
  R.neck.rotation.x=fly?0.5:Math.sin(t*0.7)*0.05;
  R.head.rotation.x=m.breathing?0.3:(fly?-0.42:0);
  R.jaw.rotation.x=m.breathing?0.6:0;
  // a walk on the ground, the legs tucked back in flight
  const ph=(m.walk||0)*1.3, mv=(!fly&&m.moving)?1:0, sw=Math.sin(ph);
  for(let i=0;i<4;i++) R.legs[i].rotation.x=fly?(i<2?0.55:0.85):(i===0||i===3?sw:-sw)*0.38*mv;
  rigFlash(R,m.hurt>0);
}
