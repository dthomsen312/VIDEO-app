// ================= homes open to their roofs (edits184) =================
// The owner, 29 December: "if it has a triangle roof, it doesn't need to be a square house. The player should be able to see the inside of the
// roof like a real house, not just a box with a triangle on top of it ... Maybe you can add a beam so it looks like there's support for that
// triangle roof to be held up. But make sure you also have a texture for the inside of the roof so it looks realistic."
// A home had a flat lid of boards over its top room and an empty roof on that. Now a one-storey home, and the top room of a taller one, goes up
// to its ridge. From below: the boards the tiles lie on (or straw on split rods), rafters in pairs, a purlin on each side and a ridge beam;
// beams across from wall to wall at the old ceiling's height, on each a post up to the ridge with two struts, and a stouter pair of rafters.
// What hung from the ceiling hangs at the height it had: from such a beam, or from a bar laid between two of them. The chimney goes up through
// the room in stone, stepping out to meet its stack; an oven's or a forge's flue goes on up. A window in the roof is a small bay one sees into.
// Only a tavern keeps the ceiling over its bedrooms, whose walls end at it.
// Heights here are from the top of the walls; x runs along the ridge, z from it down to the eaves.
const LOFTS=new Map(), LOFT={raft:0.1, tie:0.22, tieW:0.2, lo:-0.12};
// how a home's roof is made inside, worked out once: its measures, the beams across (ties: x), the bars things hang from ([z, x0, x1, wide]), its
// chimney, flues, and windows; null for whatever keeps its ceiling
function roofIn(h){ if(h._ri!==undefined) return h._ri; if(h.kind!=='house'||tavOf(h)) return h._ri=null;
  const j=homeJet(h)*2, fl=h.fl||1, w=h.w+j, d=h.d+j, rh=fl===1?Math.min(d*0.55+0.4,4.6):d*0.55+0.4, R=ridgeRoof(w,d,rh,{f:0,b:0,l:0,r:0}), W=w/2-HT, D=d/2-HT, hx=hearthX(h), straw=isThatchC(roofColor(h,'#aa3333'));
  const q={w,d,rh,W,D,Y:R.Y,straw,u:straw?ROOF_T.straw:ROOF_T.board,top:homeEaves(h),ties:[],bars:[],flues:[],dorm:[],shaft:null,wall:null}, no=[], hung=[];
  const stack=h.hall?!!h.chim:!h.cold||!!h.flue; if(!h.cold||stack){ q.shaft={x:hx,zb:-h.d/2+0.75,zf:-d/2+(stack?(h.hall?0.86:1.14):0.76),free:!!h.cold}; no.push([hx-0.41,hx+0.41]); }
  for(const o of dormersOf(h)){ q.dorm.push({x:o.x,y:o.y-q.top,z:o.z}); no.push([o.x-0.62,o.x+0.62]); }
  if(h.rooms&&fl<3){ const r=roomWall(h); q.wall=[r.z,fl===2?r.x0:-W,W]; }
  if(fl===1){ const S=h.shop||h._ws?workshop(h):null, up=HOUSE_G-0.1; if(S){ for(const p of S.L){ if(p.str&&p.str[2]>2.8) hung.push([p.str[0],p.str[1]]); else if(p.cord&&p.cord[1]&&p.cord[0]>2.75) hung.push([p.cord[2],p.cord[3]]); }
      for(const b of S.B) if(Math.abs(b[2]+b[6]/2-up)<0.03){ if(b[5]<0.03) hung.push([b[1],b[3]]); else if(b[5]>0.28&&b[5]<0.6){ q.flues.push([b[1],b[3],b[5],b[7],b[8]]); no.push([b[1]-b[5]/2-0.02,b[1]+b[5]/2+0.02]); } } }
    if(GEN>=9&&!h.fit&&(!h.shop||tav0(h))) for(let i=0;i<3;i++) hung.push([-0.2+i*0.4,tableZ(h)]); }
  // the beams across: evenly along the room, each as near its place as the chimney, a flue or a window in the roof lets it stand
  const n=W<1.75?1:W<3.3?2:3; for(let i=0;i<n;i++){ const t=-W+2*W*(i+1)/(n+1); let best; for(let k=0;k<=44&&best===undefined;k++) for(const x of [t+k*0.05,t-k*0.05]) if(best===undefined&&Math.abs(x)<W-0.5&&no.every(([a,b])=>x+0.12<a||x-0.12>b)&&q.ties.every(v=>Math.abs(v-x)>1.1)) best=x; if(best!==undefined) q.ties.push(Math.round(best*100)/100); }
  q.ties.sort((a,b)=>a-b);
  let c=null; const G=[]; for(const [x,z] of hung.sort((a,b)=>a[1]-b[1])){ if(!c||z-c.z0>0.16) G.push(c={z0:z,z1:z,x0:x,x1:x}); c.z1=z; c.x0=Math.min(c.x0,x); c.x1=Math.max(c.x1,x); }
  for(const c of G) if(!q.ties.some(x=>Math.abs(x-c.x0)<0.07&&Math.abs(x-c.x1)<0.07)) q.bars.push([(c.z0+c.z1)/2,Math.max(-W,...q.ties.filter(x=>x<c.x0-0.05)),Math.min(W,...q.ties.filter(x=>x>c.x1+0.05)),Math.max(0.11,c.z1-c.z0+0.07)]);
  // the timbers over the slope: how far from the ridge the purlins lie (clear of the chimney, and over a window in the roof)
  q.zp=Math.min(d*0.245,q.shaft?-q.shaft.zf-0.2:9); for(const [,z,,sz] of q.flues) if(Math.abs(q.zp-Math.abs(z))<sz/2+0.16) q.zp=Math.abs(z)-sz/2-0.16; for(const o of q.dorm){ let a=0, b=o.z; for(let i=0;i<20;i++){ const m=(a+b)/2; if(q.Y(o.x,m)-q.u>o.y+0.98) a=m; else b=m; } o.zi=a; o.zo=o.z+0.48; q.zp=Math.min(q.zp,a-0.2); }
  return h._ri=q; }
// the head room at a place (over the walls' top): under the purlins; near a beam across, or a bar, no more than under the old ceiling
function loftHead(q,x,z){ const a=q.Y(x,z)-q.u-0.5; let n=9; for(const t of q.ties) n=Math.min(n,Math.abs(x-t)-LOFT.tieW/2); for(const [b,x0,x1,w] of q.bars) if(x>x0-0.2&&x<x1+0.2) n=Math.min(n,Math.abs(z-b)-w/2); if(q.wall&&x>q.wall[1]-0.2) n=Math.min(n,Math.abs(z-q.wall[0])-HT/2);
  return n<0.2?LOFT.lo:Math.max(LOFT.lo,Math.min(a,LOFT.lo+(n-0.2)*9)); }
// the shapes: lin (boards or straw), lath, wood, stone (the chimney), flue (one each), bay (the windows in the roof, from inside)
const wallBand=()=>{ let g=LOFTS.get('band'); if(!g){ const S=roofShell(); for(const s of [1,-1]) S.quad([-s/2,0.5,s/2],[s/2,0.5,s/2],[-s/2,-0.5,s/2],[s/2,-0.5,s/2]); LOFTS.set('band',g=S.geo('wallband')); } return g; };   // a strip of wall whose top, foot and ends are never seen
function loftGeo(q){ const key=[q.w,q.d,q.rh,q.zp,...q.ties,77,...q.bars.flat(),77,...q.flues.flatMap(f=>f.slice(0,4)),77,...q.dorm.flatMap(o=>[o.x,o.y,o.z]),77,...(q.shaft?[q.shaft.x,q.shaft.zb,q.shaft.zf,q.shaft.free?1:0]:[]),77,...(q.wall||[])].map(v=>Math.round(v*100)).join()+(q.straw?'s':''); let g=LOFTS.get(key); if(g) return g; if(LOFTS.size>140) LOFTS.clear(); LOFTS.set(key,g={flue:[]});
  const {W,D,u}=q, RT=LOFT.raft, x0=-q.w/2+0.1, x1=-x0, ze=q.d/2-0.1, lat=q.straw?0.018:0, sd=Math.round(q.w*41+q.d*17)&63, by=v=>1+Math.round(clamp(v,0,254)), uniq=L=>L.sort((a,b)=>a-b).filter((v,i)=>!i||v-L[i-1]>1e-4);
  // (straight pieces over the bends of the roof, as many as leave them no more than 3 cm inside the covering: nX along it, nZ down the boards, nR down a rafter)
  const nX=q.dorm.length||q.w>9.2?4:q.w<6.7?2:3, nZ=q.d<5.6?3:q.d<9?4:6, nR=q.d<5.6?2:3, X4=Array.from({length:nX+1},(_,i)=>x0+(x1-x0)*i/nX), Y=nX>3?q.Y:(x,z)=>{ const f=clamp((x-x0)/(x1-x0),0,1)*nX, i=Math.min(nX-1,Math.floor(f)); return q.Y(X4[i],z)*(i+1-f)+q.Y(X4[i+1],z)*(f-i); };
  const slope=(x,z)=>{ const a=Math.max(0,z-0.1), b=z+0.1; return (Y(x,a)-Y(x,b))/(b-a); }, low=(x,z,k)=>Y(x,z)-u-lat-k*Math.hypot(1,slope(x,z));   // k under the covering, square to it
  const hole=(x,z)=>q.dorm.some(o=>Math.abs(x-o.x)<0.5&&z>o.zi&&z<o.zo);
  // ---- the covering from below: boards along the roof, or straw; left open where a window's bay goes out
  { const S=roofShell(), X=uniq(X4.concat(q.dorm.flatMap(o=>[o.x-0.5,o.x+0.5]))), lay=q.straw?roofLay((x,z)=>Y(x,z)-u,[x0,x1],[-ze,ze],5,sd):null;
    for(const s of [1,-1]){ const Z=uniq(Array.from({length:nZ+1},(_,i)=>ze*i/nZ).concat(s>0?q.dorm.flatMap(o=>[o.zi,o.zo]):[]));
      for(let r=0;r+1<Z.length;r++){ const za=Z[r], zb=Z[r+1], zm=(za+zb)/2, gr=q.straw?null:grain(0,x1-x0,Math.max(1,Math.round((zb-za)*Math.hypot(1,slope(0,zm))/0.19)),sd+r*3+(s>0?0:29)); let run=[X[0]];
        const flush=()=>{ if(run.length>1){ const L=s>0?run.slice().reverse():run, at=z=>L.map(x=>[x,Y(x,z)-u,s*z]); S.strip(at(za),at(zb),m=>q.straw?[lay(L[m],s*za,0,0,s<0),lay(L[m],s*zb,0,0,s<0)]:[[gr[0],by((L[m]-x0)/(x1-x0)*gr[1]),1],[gr[0],by((L[m]-x0)/(x1-x0)*gr[1]),by(gr[2])]]); } run=[]; };
        for(let i=0;i+1<X.length;i++){ if(s>0&&hole((X[i]+X[i+1])/2,zm)){ flush(); run=[X[i+1]]; } else run.push(X[i+1]); } flush(); } }
    g.lin=S.geo('loftlin'+key,true); }
  // ---- under straw: split rods along the roof, tied over the rafters (each a whole narrow board of the timber's picture: as a strip of it some rods fell into its cracks and were black)
  if(q.straw){ const S=roofShell(); for(const s of [1,-1]){ let z=0.16; while(z<ze-0.12){ let run=[X4[0]]; const X=uniq(X4.concat(s>0?q.dorm.flatMap(o=>[o.x-0.5,o.x+0.5]):[])), e=0.024, flush=()=>{ if(run.length>1){ const L=s>0?run.slice().reverse():run, k=grain(0,x1-x0,1,sd+Math.round(z*31)), row=(dz,dy)=>L.map(x=>[x,Y(x,z+dz)-u-dy,s*(z+dz)]), t=m=>{ const a=by((L[m]-x0)/(x1-x0)*k[1]); return [[k[0],a,1],[k[0],a,by(k[2])]]; }; S.strip(row(-e,lat),row(e,lat),t); } run=[]; };
        for(let i=0;i+1<X.length;i++){ if(s>0&&hole((X[i]+X[i+1])/2,z)){ flush(); run=[X[i+1]]; } else run.push(X[i+1]); } flush(); z+=0.37/Math.hypot(1,slope(0,z)); } } g.lath=S.geo('loftlath'+key,true); }
  // ---- the timber
  { const S=roofShell(); let c=0; const V=()=>{ const v=Math.sin((sd+1)*12.9898+(++c)*78.233)*43758.5453; return v-Math.floor(v); };
    // a rafter at x on side s from za to zb down the slope, wd wide, dp deep: straight lengths that follow the roof's bend
    const raft=(x,s,za,zb,wd,dp,o)=>{ if(zb-za<0.12) return; const m=Math.max(1,Math.round((zb-za)/(q.d*0.5)*nR)), P=[]; for(let i=0;i<=m;i++) P.push(za+(zb-za)*i/m); const n0=c; for(let i=0;i<m;i++){ const a=P[i], b=P[i+1], h=u+lat+dp/2*Math.hypot(1,(Y(x,a)-Y(x,b))/(b-a))-0.004; S.stick([x,Y(x,a)-h,s*a],[x,Y(x,b)-h,s*b],wd,dp,(sd+n0*5+i)&63,'taz'+(o||'')); } c++; };
    const st=[-(W-0.05),...q.ties,W-0.05], at=[]; for(let i=0;i+1<st.length;i++){ const l=st[i+1]-st[i], m=Math.max(1,Math.round(l/0.62)); for(let k=i?1:0;k<m;k++) at.push(st[i]+l*k/m); } at.push(W-0.05);   // (evenly from one stout pair to the next)
    for(let i=0;i<at.length;i++) for(const [a,,sx] of q.flues) if(Math.abs(at[i]-a)<sx/2+0.07) at[i]=a+(at[i]<a?-1:1)*(sx/2+0.07);
    for(const s of [1,-1]){ const L=at.filter((x,i)=>!q.ties.some(t=>Math.abs(t-x)<0.24)&&!(s>0&&q.dorm.some(o=>Math.abs(Math.abs(x-o.x)-0.55)<0.2))).concat(s>0?q.dorm.flatMap(o=>[o.x-0.55,o.x+0.55]):[]);
      for(const x of L){ const w=0.074+V()*0.016, o=s>0&&q.dorm.find(o=>Math.abs(x-o.x)<0.5), k=s<0&&q.shaft&&Math.abs(x-q.shaft.x)<0.47, e=Math.abs(x)>W-0.06?(x*s<0?'p':'m'):''; if(o){ raft(x,s,0.03,o.zi-0.05,w,RT); raft(x,s,o.zo+0.1,D+0.1,w,RT); } else raft(x,s,0.03,k?-q.shaft.zf-0.12:D+0.1,w,RT,e); }   // (e: its side against the gable)
      // a piece across where rafters are cut short: before the chimney, over and under a window's bay
      const head=(xa,xb,z)=>{ const y=low((xa+xb)/2,z,RT/2); S.stick([xa,y,s*z],[xb,y,s*z],0.09,RT+0.03,(sd+(++c)*7)&63,'taz'); }; if(s<0&&q.shaft){ const a=Math.max(-W,...L.filter(x=>x<q.shaft.x-0.47),...q.ties.filter(x=>x<q.shaft.x-0.47)), b=Math.min(W,...L.filter(x=>x>q.shaft.x+0.47),...q.ties.filter(x=>x>q.shaft.x+0.47)); if(-q.shaft.zf-0.08>0.3) head(a,b,-q.shaft.zf-0.08); } if(s>0) for(const o of q.dorm){ head(o.x-0.52,o.x+0.52,o.zi-0.03); head(o.x-0.52,o.x+0.52,o.zo+0.06); }
      // the purlin, the plate on the wall
      for(let i=0;i<nX;i++){ const p=x=>[x,low(x,q.zp,RT)-0.066,s*q.zp]; S.stick(p(X4[i]),p(X4[i+1]),0.13,0.16,(sd+i*3+(s>0?11:23))&63,'taz'); }
      { const z=D-0.02, y=low(0,z,RT)-0.085; S.stick([x0,y,s*z],[x1,y,s*z],0.17,0.19,(sd+(s>0?37:41))&63,s>0?'azp':'azm');
        // (and a board between the rafters over it: past the wall's face the boards count as outdoors, lit by the sun, and black at night)
        const zb=D-0.03, y0=low(0,zb,RT)-0.02, y1=Y(x0,zb)-u+0.01, g=grain(1,x1-x0,y1-y0,(sd+(s>0?5:19))&63), a=-s*x0, b=-s*x1; S.quad([a,y1,s*zb],[b,y1,s*zb],[a,y0,s*zb],[b,y0,s*zb],g); } }
    for(let i=0;i<nX;i++){ const p=x=>[x,Y(x,0)-u-lat-0.2,0]; S.stick(p(X4[i]),p(X4[i+1]),0.14,0.2,(sd+i*5+3)&63,'taz'); }
    // each beam across, its post, its struts and the pair of rafters over it
    q.ties.forEach((x,i)=>{ const a=(sd+i*13)&63; S.stick([x,LOFT.lo+LOFT.tie/2,-D-0.1],[x,LOFT.lo+LOFT.tie/2,D+0.1],LOFT.tieW,LOFT.tie,a,'az'); const top=Y(x,0)-u-lat-0.28; S.stick([x,LOFT.lo+LOFT.tie-0.02,0],[x,top,0],0.15,0.15,a+1,'az');
      for(const s of [1,-1]){ raft(x,s,0.03,D+0.08,0.15,0.23); const zs=Math.min(q.zp*1.05,D-0.5), y1=low(x,zs,0.23)+0.03, y0=Math.max(0.16,Math.min(0.42,y1-0.5)); if(y1>y0+0.25) S.stick([x,y0,s*0.05],[x,y1,s*zs],0.1,0.12,(a+7+s*2)&63,'az'); } });
    // the bars things hang from, and the head of a wall between two rooms
    q.bars.forEach(([z,a,b,w],i)=>S.stick([a-(a<=-W?0.1:0),-0.047,z],[b+(b>=W?0.1:0),-0.047,z],w,0.14,(sd+i*9+17)&63,'az'));
    if(q.wall) S.stick([q.wall[1]-0.02,0.032,q.wall[0]],[q.wall[2]+0.05,0.032,q.wall[0]],HT+0.06,0.11,(sd+51)&63,'z');
    g.wood=S.geo('loftwood'+key,true); }
  // ---- stone: a column with four sides from y0 up to the covering, its head cut to the slope (o: its underside shows)
  const col=(S,xa,xb,za,zb,y0,y1,o)=>{ const e=q.straw?0.1:0.03, T=(x,z)=>y1===undefined?Y(x,z)-u+e:y1, N=[0,0.5,1], side=(x,L)=>{ const P=L.map(z=>[x,T(x,z),z]); S.strip(P,P.map(p=>[p[0],y0,p[2]])); };
    side(xb,N.map(k=>zb+(za-zb)*k)); side(xa,N.map(k=>za+(zb-za)*k)); S.quad([xa,T(xa,zb),zb],[xb,T(xb,zb),zb],[xa,y0,zb],[xb,y0,zb]); if(/b/.test(o||'')) S.quad([xb,T(xb,za),za],[xa,T(xa,za),za],[xb,y0,za],[xa,y0,za]); if(/u/.test(o||'')) S.quad([xa,y0,zb],[xb,y0,zb],[xa,y0,za],[xb,y0,za]); };
  if(q.shaft){ const S=roofShell(), {x,zb,zf,free}=q.shaft, back=-q.d/2+0.2, y0=LOFT.lo+0.02; let y=y0; if(zf-zb>0.12){ for(let k=0;k<3;k++){ col(S,x-0.402-k*0.004,x+0.402+k*0.004,back,(free?-q.d/2+0.3:zb)+(zf-(free?-q.d/2+0.3:zb))*(k+1)/4,y,y+0.14,'u'); y+=0.14; } } col(S,x-0.416,x+0.416,back,zf,y,undefined,'u'); g.stone=S.geo('loftstone'+key,true); }
  q.flues.forEach(([x,z,sx,sz],i)=>{ const S=roofShell(); col(S,x-sx/2-0.006,x+sx/2+0.006,z-sz/2-0.006,z+sz/2+0.006,LOFT.lo-0.02,undefined,'b'); g.flue.push(S.geo('loftflue'+i+key,true)); });
  // ---- a window in the roof from inside: two cheeks, a ceiling, its front with the opening
  if(q.dorm.length){ const S=roofShell(); for(const o of q.dorm){ const yc=o.y+0.98, F=o.zo, xa=o.x-0.5, xb=o.x+0.5, N=[0,1,2,3,4], zs=N.map(i=>o.zi+(F-o.zi)*i/4), L=x=>zs.map(z=>[x,Math.min(yc,Y(x,z)-u-0.01),z]), U=x=>zs.map(z=>[x,yc,z]);
      S.strip(U(xa).reverse(),L(xa).reverse()); S.strip(U(xb),L(xb)); S.quad([xa,yc,F],[xb,yc,F],[xa,yc,o.zi-0.02],[xb,yc,o.zi-0.02]);
      const w=0.306, ya=o.y+0.184, yb=o.y+0.816, yl=Y(o.x,F)-u-0.03, f=(a,b,c,d)=>S.quad([b,d,F],[a,d,F],[b,c,F],[a,c,F]); f(xa,o.x-w,yl,yc); f(o.x+w,xb,yl,yc); f(o.x-w,o.x+w,yl,ya); f(o.x-w,o.x+w,yb,yc);
      // (the thickness of the front wall round the opening)
      const G=o.z+0.612, a=o.x-w, b=o.x+w; S.quad([a,yb,G],[a,yb,F],[a,ya,G],[a,ya,F]); S.quad([b,yb,F],[b,yb,G],[b,ya,F],[b,ya,G]); S.quad([b,ya,G],[a,ya,G],[b,ya,F],[a,ya,F]); S.quad([a,yb,G],[b,yb,G],[a,yb,F],[b,yb,F]); }
    g.bay=S.geo('loftbay'+key,true); }
  return g; }
// the windows in a roof from outside: walls that end just under the big roof's tiles, and a little roof that runs back into it along two valleys. (Both were whole, a closed
// box and a roof with a gable at each end, their back halves out of sight in the empty roof: now they would hang in the room.) R: the big roof, L: the windows
function dormGeo(R,L,straw){ const key='dorm'+[R.w,R.d,R.rh,...L.flatMap(o=>[o.x,o.y,o.z])].map(v=>Math.round(v*100)).join()+(straw?'s':''); let g=LOFTS.get(key); if(g) return g; if(LOFTS.size>140) LOFTS.clear(); LOFTS.set(key,g={});
  const back=(x,y)=>{ let a=0, b=R.d/2+0.4; for(let i=0;i<22;i++){ const m=(a+b)/2; if(R.Y(x,m)>y) a=m; else b=m; } return a; };   // how far from the ridge the big roof has come down to y
  { const S=roofShell(), w=0.31; for(const o of L){ const z1=o.z+0.6, y1=o.y+1.0, lo=(x,z)=>Math.min(y1,R.Y(x,z)-0.06), yb=lo(o.x,z1), f=(p,q,c,d)=>S.quad([o.x+p,d,z1],[o.x+q,d,z1],[o.x+p,c,z1],[o.x+q,c,z1]);
      for(const s of [1,-1]){ const x=o.x+s*0.6, zr=back(x,y1+0.06), Z=[0,1,2,3,4].map(i=>s>0?z1+(zr-z1)*i/4:zr+(z1-zr)*i/4); S.strip(Z.map(z=>[x,y1,z]),Z.map(z=>[x,lo(x,z),z])); }
      f(-0.6,-w,yb,y1); f(w,0.6,yb,y1); f(-w,w,yb,o.y+0.18); f(-w,w,o.y+0.82,y1); } g.walls=S.geo(key+'walls'); }
  const G=roofPieces(ridgeRoof(1.2,1.2,0.7,{f:0.2,b:0.2,l:0.04,r:0.16,S:0.834,L:1.5}),straw,0.5);
  for(const k of ['skin','cap','wood','feet']){ const q=G[k]; if(!q||!q.index.count) continue; const P=q.attributes.position, N=q.attributes.normal, n=P.count, m=L.length, D=q.userData.wd, pos=new Float32Array(n*m*3), nor=new Float32Array(n*m*3), I=[], W=D&&{s:new Float32Array(n*m),u:new Uint8Array(n*m),v:new Uint8Array(n*m)};
    L.forEach((o,j)=>{ for(let i=0;i<n;i++){ const a=j*n+i, lx=P.getX(i), x=o.x-P.getZ(i), y=o.y+1+P.getY(i); let z=o.z+lx, e=0; if(lx<0.3){ const b=back(x,y+0.04), c=lx<-0.4?b:Math.max(z,b); e=c-z; z=c; }
        pos[a*3]=x; pos[a*3+1]=y; pos[a*3+2]=z; nor[a*3]=-N.getZ(i); nor[a*3+1]=N.getY(i); nor[a*3+2]=N.getX(i);
        if(W){ W.s[a]=D.s[i]; W.v[a]=D.v[i]; W.u[a]=k==='skin'?clamp(Math.round(D.u[i]+e*256/(0.25*2**((Math.round((D.s[i]%1)*32768)&63)>>3))),1,255):D.u[i]; } }   // (tiles and straw keep their size where the roof is longer or shorter)
      for(let i=0;i<q.index.count;i++) I.push(q.index.getX(i)+j*n); });
    const c=g[k]=new THREE.BufferGeometry(); c.setAttribute('position',new THREE.BufferAttribute(pos,3)); c.setAttribute('normal',new THREE.BufferAttribute(nor,3)); c.setIndex(I); Object.assign(c.userData,{clayI:c,hk:strHash(key+k)%1e6+1e6,shell:true}); if(W) c.userData.wd=W; }
  return g; }
function dormPut(h,B,put,RF,wh,hid,straw,rc,wood,wc,bc,open){ const L=dormersOf(h); if(!L.length) return; const G=dormGeo(RF,L.map(o=>({x:o.x,y:o.y-wh,z:o.z})),straw); if(open) put(B,G.walls,0,wh,0,0,1,1,1,wc,hid); else for(const o of L) put(B,CGEO.box,o.x,o.y+0.45,o.z,0,1.2,1.1,1.2,wc,hid); putRoof(B,put,G,0,wh,0,0,straw,rc,wood,hid);
  for(const {x,y,z} of L){ LOFTPANE=open; loftWin(B,put,x,y+0.5,z+0.6,bc,winLit(h,Math.min(3,h.fl)),hid); LOFTPANE=false; put(B,gableGeo(0.6,1.45,0.7,0.012,0.98),x,y+1.0,z+0.54,0,1,1,0.12,wc,hid); } }
// set out the inside of a home's roof; bc: its beams' colour, wc: its walls'
function loftPut(h,B,put,q,wh,hid,bc,wc){ const G=loftGeo(q), p0=PSURF, k0=PK, P=(g,sf,c)=>{ if(g&&g.index.count){ PSURF=sf; put(B,g,0,wh,0,0,1,1,1,c,hid); } }, v=hash2(Math.round(h.x*3),Math.round(h.z*3),907), oak='#'+_rcA.set(bc).lerp(_rcB.set(v<0.5?'#8c6c4a':'#7d6148'),0.72).getHexString(); PK=9;
  P(G.lin,q.straw?5:2,q.straw?'#a98a50':v<0.5?'#a3845f':'#947757'); P(G.lath,2,'#8f7a58'); P(G.wood,2,oak); P(G.stone,undefined,'#7d786f'); G.flue.forEach((g,i)=>P(g,1,q.flues[i][4])); P(G.bay,undefined,wc); PSURF=p0; PK=k0; }
