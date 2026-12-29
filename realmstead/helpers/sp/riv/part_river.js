}
// (cityLayoutGen, after the walls) the river's stonework: the quays, with stairs down to the water, the bridge and the
// water gates. Their tops are level with the town and can be walked on; their faces keep swimmers out of the stone
function river24Build(c,col){
  const v=c.rv24, top=r2(c.h+0.06), R=c.R, walled=!!c.K.wallH&&!!c.Rf, Wq=v.W, S=v.S, F=v.F, wq=S-Wq, bed=v.bed;
  const at=(p,t)=>[c.x+v.nx*(v.p0+p)+v.ux*t,c.z+v.nz*(v.p0+p)+v.uz*t];
  const ryQ=Math.atan2(v.uz,-v.ux), ryB=Math.atan2(-v.nz,v.nx);   // (a quay's own x runs along the river, the bridge's across it)
  const put=(o,x,z)=>{ c.outsk.push(Object.assign(o,{x:r2(x),z:r2(z),cx:r2(x),cz:r2(z),top,bed})); };
  // where the wall crosses the river: a water gate, and the quays stop at its inner face
  const wg=[]; if(walled) for(const sd of [-1,1]){ let t=sd*Math.sqrt(Math.max(1,R*R-v.p0*v.p0));
    for(let k=0;k<5;k++){ const [x,z]=at(0,t), r=c.Rf(Math.atan2(z-c.z,x-c.x)); t=sd*Math.sqrt(Math.max(1,r*r-v.p0*v.p0)); }
    const [x,z]=at(0,t), a=Math.atan2(z-c.z,x-c.x), sn=Math.max(0.3,Math.abs(-Math.sin(a)*v.nx+Math.cos(a)*v.nz)); wg.push({t,a,x,z,sn}); }
  const inside=(p,t)=>{ const [x,z]=at(p,t), d=Math.hypot(x-c.x,z-c.z); return walled?d<c.Rf(Math.atan2(z-c.z,x-c.x))-(v.Dd+2.7):d<R-2; };
  // the quays, in lengths of about four metres from the bridge outward, along both banks
  const stairs=c.kind==='village'?[[-1,-1],[1,1]]:[[-1,-1],[-1,1],[1,1],[1,-1]], Ls=(top-ST24)/0.6;
  for(const ps of [-1,1]) for(const ts of [-1,1]){
    let tm=F; while(tm<R+30&&inside(ps*Wq,ts*(tm+0.25))&&inside(ps*S,ts*(tm+0.25))) tm+=0.25; if(tm-F<2) continue;
    const st=stairs.some(q=>q[0]===ps&&q[1]===ts)&&tm-F>4.2+Ls+2, cuts=[];
    if(st){ cuts.push([F,F+4.2,0],[F+4.2,F+4.2+Ls,1]); const r0=F+4.2+Ls, n=Math.max(1,Math.round((tm-r0)/4.2)); for(let i=0;i<n;i++) cuts.push([r0+(tm-r0)*i/n,r0+(tm-r0)*(i+1)/n,0]); }
    else { const n=Math.max(1,Math.round((tm-F)/4.2)); for(let i=0;i<n;i++) cuts.push([F+(tm-F)*i/n,F+(tm-F)*(i+1)/n,0]); }
    cuts.forEach(([t0,t1,s],i)=>{ const L=t1-t0, tc=ts*(t0+t1)/2, pc=ps*(Wq+S)/2, [x,z]=at(pc,tc);
      put({t:'quay',ry:r2(ryQ),L:r2(L),w:r2(wq),ps,st:s,sd:s?ts:0,k:i},x,z);
      if(!s){ col({x,z,rot:ryQ,hx:L/2+0.02,hz:wq/2,hi:top,walk:true,house:true}); return; }
      // a stair down to the water, let into the quay's face: it climbs toward the bridge
      const [bx,bz]=at(ps*(Wq+1.7+S)/2,tc), [rx,rz]=at(ps*(Wq+0.85),tc);
      col({x:bx,z:bz,rot:ryQ,hx:L/2+0.02,hz:(wq-1.7)/2,hi:top,walk:true,house:true});
      // (ws: the side of it the water is on. Below its steps it is solid stone: whoever cannot step onto it is kept out)
      c.ramps.push({x:rx,z:rz,rot:ryQ,hx:L/2,hz:0.85,y0:ts>0?ST24:top,y1:ts>0?top:ST24,flat:true,qs:1,ws:-ps}); });
  }
  // the bridge: its deck, level with the quays from bank to bank; parapets along its sides over the water
  { const [x,z]=at(0,0); put({t:'bridge',ry:r2(ryB),W:Wq,S,F,n:v.n},x,z);
    c.ramps.push({x,z,rot:ryB,hx:S,hz:F,y0:top,y1:top,flat:true,deck:1});
    // under it, the stone a swimmer meets: the piers between the arches and the ends on the quays. A swimmer goes
    // through the middle of each arch, where the vault is high enough over the water (under: not in the way of the
    // walkers' network, which runs over the deck)
    const aw=2*Wq/v.n, fw=0.3*aw, xs=[-S]; for(let i=0;i<v.n;i++){ const xc=-Wq+aw*(i+0.5); xs.push(xc-fw,xc+fw); } xs.push(S);
    for(let i=0;i<xs.length;i+=2){ const x0=xs[i], x1=xs[i+1], [px,pz]=at((x0+x1)/2,0); col({x:px,z:pz,rot:ryB,hx:(x1-x0)/2,hz:F+0.35,hi:top,walk:true,house:true,under:1}); }
    for(const sz of [-1,1]){ const [qx,qz]=at(0,sz*(F-0.25));
      col({x:qx,z:qz,rot:ryB,hx:Wq+0.4,hz:0.25,hi:top+1.05,lo:top-0.6,house:true}); } }   // (the parapets stand on the deck: a swimmer passes under them)
  // the water gates: the wall carried over the river on arches, with iron grilles to the outside
  for(const g of wg){ const ry=Math.atan2(-Math.cos(g.a),-Math.sin(g.a)), hx=S/g.sn+0.6, hz=v.Dd+2.6;
    put({t:'wgate',ry:r2(ry),hx:r2(hx),hz,Wx:r2(Wq/g.sn),n:v.n},g.x,g.z); col({x:g.x,z:g.z,rot:ry,hx,hz,hi:top,walk:true,house:true});
    // a battlement along its outer edge, a balustrade along the inner over the water (local z runs inward)
    const sn=Math.sin(ry), cs=Math.cos(ry), W=Math.min(Wq/g.sn,hx-0.8);
    col({x:g.x-sn*(hz-0.3),z:g.z-cs*(hz-0.3),rot:ry,hx,hz:0.3,hi:top+1.4,house:true});
    col({x:g.x+sn*(hz-0.25),z:g.z+cs*(hz-0.25),rot:ry,hx:W+0.4,hz:0.25,hi:top+1.05,house:true}); }
}
// how the river's stonework is drawn (from outskirtParts): heights are the river's own (o.top, o.bed), not the ground's
function riverParts24(o,B,put){
  const box=CGEO.box, arch=CGEO.arch, y0=B.elements[13], Y=y=>y-y0, top=o.top, bed=o.bed-0.7, S1='#9d978c', S2='#aaa499', S3='#8f8a80', DK='#24211e', WL='#5f6650', IRON='#2e2e33';
  const P0=PSURF; PSURF=1;
  // a face of arches across a span (x from -W to W), its front at z, facing the way of sz: openings springing just
  // under the water and a solid band from their crown to the top. With dark: the dark that fills every opening, from
  // this face through to the one opposite (in front of the ground the bridge or the dam stands on)
  const arches=(W,n,z,sz,dark,grille)=>{ const aw=2*W/n, ab=-0.3, ah=top-0.55-ab, T=0.7;
    put(B,box,0,Y((bed+ab)/2),z-sz*T/2,0,2*W,ab-bed,T,S3);
    for(let i=0;i<n;i++){ const x=-W+aw*(i+0.5); put(B,arch,x,Y(ab),z-sz*T/2,0,aw+0.01,ah,T,S1);
      PSURF=0; if(dark) put(B,box,x,Y(ab+0.39*ah),0,0,aw*0.88,0.8*ah,2*(Math.abs(z)-T-0.02),DK);
      if(grille){ const nb=Math.max(3,Math.round(aw*0.86/0.42)); for(let q=0;q<nb;q++){ const bx=x-aw*0.43+aw*0.86*(q+0.5)/nb, hh=ah*0.78*Math.sqrt(Math.max(0.05,1-Math.pow((bx-x)/(aw*0.43),2)))*0.94; put(B,box,bx,Y(ab+hh/2),z-sz*0.3,0,0.07,hh,0.07,IRON); }
        for(const f of [0.3,0.55]) put(B,box,x,Y(ab+ah*f),z-sz*0.3,0,aw*0.84,0.07,0.07,IRON); }
      PSURF=1; }
    for(let i=1;i<n;i++){ const x=-W+aw*i; put(B,box,x,Y((bed+1.1)/2),z+sz*0.05,Math.PI/4,1.05,1.1-bed,1.05,S3); }   // cutwaters between the arches
  };
  if(o.t==='quay'){ const L=o.L, w=o.w, ps=o.ps, zw=-ps*w/2, stw=o.st?1.7:0;
    put(B,box,0,Y((bed+top)/2),(zw+ps*stw+ps*w/2)/2,0,L+0.02,top-bed,w-stw,S1);
    put(B,box,0,Y(top+0.04),zw+ps*(stw+0.23),0,L+0.03,0.14,0.62,S2);   // the coping along the edge
    PSURF=0; put(B,box,0,Y(0.2),zw+ps*(stw-0.015),0,L,0.7,0.04,WL); PSURF=1;   // the weed line at the water
    if(o.st){ const n=Math.max(4,Math.round((top-ST24)/0.3)), run=L/n;
      for(let q=0;q<n;q++){ const yk=ST24+(top-ST24)*(q+1)/n, xk=o.sd*(-L/2+run*(q+0.5)); put(B,box,xk,Y((bed+yk)/2),zw+ps*0.85,0,run+0.01,yk-bed,1.7,S2); } }
    else if(o.k%2===0) put(B,CGEO.cyl,0,Y(top+0.38),zw+ps*0.55,0,0.17,0.62,0.17,'#3a3630');   // a mooring post
  }
  else if(o.t==='bridge'){ const W=o.W, S=o.S, F=o.F, n=o.n, aw=2*W/n, ab=-0.3, ah=top-0.55-ab;
    put(B,box,0,Y(top-0.3),0,0,2*S,0.6,2*F,S2);   // the deck
    // (18 Dec) the river runs on under it: a vault for each arch, right through from one face to the other, on piers
    // standing in the river with a cutwater up and down stream; its ends rest on the quays
    for(let i=0;i<n;i++) put(B,arch,-W+aw*(i+0.5),Y(ab),0,0,aw+0.01,ah,2*F,S1);
    for(let i=1;i<n;i++){ const x=-W+aw*i; put(B,box,x,Y((bed+ab)/2),0,0,0.14*aw+0.3,ab-bed,2*F,S3);
      for(const sz of [-1,1]) put(B,box,x,Y((bed+1.1)/2),sz*(F+0.05),Math.PI/4,1.05,1.1-bed,1.05,S3); }
    for(const ex of [-1,1]) put(B,box,ex*(W+S)/2,Y((bed+top-0.6)/2),0,0,S-W,top-0.6-bed,2*F,S1);
    for(const sz of [-1,1]){
      put(B,box,0,Y(top+0.5),sz*(F-0.25),0,2*W+0.8,1.0,0.5,S1); put(B,box,0,Y(top+1.06),sz*(F-0.25),0,2*W+0.95,0.12,0.64,S2);   // the parapet and its coping
      for(const ex of [-1,1]){ put(B,box,ex*(W+0.75),Y(top+0.66),sz*(F-0.25),0,0.72,1.32,0.72,S3); put(B,CGEO.ball,ex*(W+0.75),Y(top+1.46),sz*(F-0.25),0,0.26,0.26,0.26,S2); } } }
  else if(o.t==='wgate'){ const hx=o.hx, hz=o.hz, W=Math.min(o.Wx,hx-0.8);
    put(B,box,0,Y(top-0.3),0,0,2*hx,0.6,2*hz,S2);   // the platform the wall stands on
    for(const sz of [-1,1]){ arches(W,o.n,sz*hz,sz,sz>0,sz<0);
      for(const ex of [-1,1]) put(B,box,ex*(W+hx)/2,Y((bed+top-0.6)/2),sz*(hz-0.35),0,hx-W,top-0.6-bed,0.7,S1); }
    for(const ex of [-1,1]) put(B,box,ex*(hx-0.6),Y((bed+top-0.6)/2),0,0,1.2,top-0.6-bed,2*hz-1.4,S1);
    // the battlement to the outside (merlons every 1.6 metres), the balustrade to the inside
    put(B,box,0,Y(top+0.5),-(hz-0.3),0,2*hx,1.0,0.6,S1); put(B,box,0,Y(top+1.04),-(hz-0.3),0,2*hx+0.06,0.1,0.7,S2);
    const nm=Math.max(2,Math.round(2*hx/1.6)); for(let q=0;q<nm;q++) put(B,box,-hx+2*hx*(q+0.5)/nm,Y(top+1.42),-(hz-0.3),0,0.82,0.66,0.6,S1);
    put(B,box,0,Y(top+0.5),hz-0.25,0,2*W+0.8,1.0,0.5,S1); put(B,box,0,Y(top+1.06),hz-0.25,0,2*W+0.95,0.12,0.64,S2); }
  PSURF=P0;
}
