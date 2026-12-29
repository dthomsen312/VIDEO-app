// ================= TOOLS OUT IN THE WORLD (edits200) =================
// (the owner, 28 December: "I want you to find resource packs or assets that look like tools that I need in medieval kingdoms and stuff like
// that, so we can decorate the world and make it look a lot better.") What people work with stands where they left it: a broom and a pair of
// boots by the door, spade, fork, rake and scythe leant on a free stretch of wall, a spade stuck in the end of a garden bed, a barrow, a
// basket of what grows there, a bucket by the butt and the trough, a grindstone at the shops that cut. All are pieces drawn as furniture is
// (furn.js), worked out from the home or the bed alone, when you come near: the same on every visit and for every friend.
// A spot is a frame of its own: o = {x, y, z, ry}, x along what it stands at, z out from it (a wall at z 0).
const TLOUT={bed:1,wbutt:1,trough:1,shed:1}, TLWIDE={spade:0.2,fork:0.24,rake:0.68,scythe:0.86}, TLFR=2704;
const tlSpot=(x,z,ry,make)=>({t:'tools',x,z,y:groundAt(x,z),ry,make});
const tlWor=(o,x,z)=>{ const c=Math.cos(o.ry), n=Math.sin(o.ry); return [o.x+x*c+z*n,o.z-x*n+z*c]; }, tlLow=(o,x,z)=>{ const p=tlWor(o,x,z); return groundAt(p[0],p[1])-o.y; };
// is a round place free of everything that holds a body, but for the tools themselves (what stands where must not depend on where you came from first)
function tlFree(x,z,r){ const i=Math.floor(x/CG), j=Math.floor(z/CG); for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const L=cityGrid.get(cgKey(i+a,j+b)); if(L) for(const w of L) if(!w.tool&&!w.over&&colHit(w,x,z,r)) return false; } return true; }
// how a tipped tool really reaches (furnTip goes by its box, and a broom's stick is far thinner than its broom): its lowest point over the place it is put
// at (lo), how far out that is (lz), and its back (back)
function tlReach(p){ const T=furnTip(p), S=furnShape(p.k), q=S.p, F=FSZ[p.k], k=[p.s[0]/F[0],p.s[1]/F[1],p.s[2]/F[2]], out={lo:1e9,lz:0,back:1e9}; for(let i=0;i<q.length;i+=3){ const X=q[i]*k[0], Y=q[i+1]*k[1], Z=q[i+2]*k[2], y=X*T.X[1]+Y*T.Y[1]+Z*T.Z[1]+T.o[1], z=X*T.X[2]+Y*T.Y[2]+Z*T.Z[2]+T.o[2]; if(y<out.lo){ out.lo=y; out.lz=z; } if(z<out.back) out.back=z; } return out; }
// leant on the wall behind it, its foot on the ground and its head at the wall
function tlLean(S,o,k,x,deg,m){ const p=furnAdd(S.L,k,0,x,0,0,1,Object.assign({rx:-deg*Math.PI/180,out:1,fr:TLFR},m)), R=tlReach(p); p.z=0.012-R.back; p.y=tlLow(o,x,p.z+R.lz)-R.lo-0.012; return p; }
// stuck in the earth at x, z, a little out of true: a spade by its blade, a fork by its tines
function tlStick(S,o,k,x,z,ry,deg,deep,m){ const p=furnAdd(S.L,k,0,x,z,ry,1,Object.assign({rx:(k==='spade'?0:Math.PI)+deg*Math.PI/180,out:1,fr:TLFR},m)), T=furnTip(p), h=k==='spade'?0:p.s[1], fx=T.o[0]+T.Y[0]*h, fz=T.o[2]+T.Y[2]*h, c=Math.cos(ry), n=Math.sin(ry); p.x=x-fx*c-fz*n; p.z=z+fx*n-fz*c; p.y=tlLow(o,x,z)-tlReach(p).lo-deep; return p; }
const tlSet=(S,o,k,x,z,ry,s,m)=>{ const p=furnAdd(S.L,k,0,x,z,ry,s||1,Object.assign({out:1,fr:TLFR},m)); p.y=tlLow(o,x,z)-0.006; return p; };
const tlMake=(o,f)=>{ if(o._go) return o._go; const S={L:[]}; o._gf={x:o.x,y:o.y,z:o.z,ry:o.ry}; f(S); return o._go=S; };
// a basket with what grew in the bed
const TLCROP={cabbage:['cabbage',3,0.105],onion:['onion',7,0.1],carrot:['onion',5,0.1],tomato:['apple',7,0.1],pumpkin:['cabbage',2,0.09]};
function tlBasket(S,o,x,z,ry,crop,v){ const b=tlSet(S,o,'basket',x,z,ry,1.15,{fr:1600}), q=TLCROP[crop]; if(!q) return b; for(let i=0;i<q[1];i++){ const a=i*2.4+v*6, r=q[1]<4?0.075:i?0.045+0.05*((i*7+3)%5)/5:0; furnOn(S.L,b,q[0],0.028+(i>3?0.05:0),Math.cos(a)*r*1.25,Math.sin(a)*r,a,q[0]==='cabbage'?0.72:1,{out:1,fr:900}); } return b; }
// what holds you: a barrow, a grindstone
const tlHold=(c,o,x,z,ry,hx,hz,h)=>{ const p=tlWor(o,x,z); addCol(c,{x:p[0],z:p[1],rot:o.ry+ry,hx,hz,hi:groundAt(p[0],p[1])+h,fx:1,tool:1}); };

// ---- by a home ----
function tlHome(c,h){ if(h._tls&&h._tlc===c.cols) return h._tls; const L=h._tls=[]; h._tlc=c.cols; if(h.kind!=='house'||h.hall) return L;
  const V=i=>furnDice(h,2000+i), W=homeWins(h), D=houseDoor(h), w=h.w/2, d=h.d/2, C=Math.cos(h.ry), N=Math.sin(h.ry), at=(x,z,turn,make)=>tlSpot(h.x+x*C+z*N,h.z-x*N+z*C,h.ry+turn,make), wor=(x,z)=>[h.x+x*C+z*N,h.z-x*N+z*C];
  const windowAt=(Q,x,r)=>(Q||[]).some(q=>!q.door&&Math.abs(x-q.c)<q.w/2+(q.shop?0.16:0.54)+r), level=o=>Math.abs(o.y-h.y)<0.4;
  // by the door: a broom on one side, boots or a bucket on the other
  if(D){ const k0=V(1)<0.5?1:-1, free=(k,e,r)=>{ const x=D.dx+k*(D.dw/2+e), p=wor(x,d+0.3); return Math.abs(x)+r<w-0.12&&!windowAt(W.front,x,r)&&tlFree(p[0],p[1],r)?x:null; };
    if(V(2)<0.62) for(const k of [k0,-k0]){ const x=free(k,0.4,0.13); if(x===null) continue; const o=at(x,d+TLW,0,o=>tlMake(o,S=>tlLean(S,o,V(3)<0.8?'besom':'spade',0,9+V(4)*5))); if(level(o)){ L.push(o); break; } }
    if(V(6)<0.42) for(const k of [-k0,k0]){ const x=free(k,0.44,0.17); const q=x===null?null:wor(x,d+TLW); if(!q||L.length&&Math.hypot(L[0].x-q[0],L[0].z-q[1])<0.9) continue; const o=at(x,d+TLW,0,o=>tlMake(o,S=>V(7)<0.62?tlSet(S,o,'boots',0,0.19,(V(8)-0.5)*0.7,1,{fr:900}):tlSet(S,o,'bucket',0,0.24,V(8)*6,0.92))); if(level(o)){ L.push(o); break; } } }
  // on a free stretch of a side or the back: two or three long tools, a bucket or a basket at their feet; the shops that cut have their grindstone there
  const cut=h.shop==='carpenter'||h.shop==='cooper'||h.shop==='butcher', walls=[['left',-w-TLW,0,-QT,d],['right',w+TLW,0,QT,d],['back',0,-d-TLW,Math.PI,w]]; if(V(10)<0.5) walls.reverse();
  if(cut||V(11)<0.46){ const pick=['spade','fork','rake','scythe'].map((k,i)=>[k,V(20+i)]).sort((a,b)=>a[1]-b[1]).slice(0,V(12)<0.55?2:3).map(q=>q[0]), run=cut?1.3:pick.reduce((a,k)=>a+TLWIDE[k]+0.12,0.42); let done=false;
    for(const [side,wx,wz,turn,half] of walls){ if(done) break; const n=Math.floor((half*2-1.0-run)/0.3); if(n<0) continue; const f0=Math.floor(V(13)*(n+1));
      for(let i=0;i<=n&&!done;i++){ const m=-half+0.5+run/2+((f0+i)%(n+1))*0.3, x=side==='back'?m:wx, z=side==='back'?wz:m, o=at(x,z,turn,null); if(windowAt(W[side],m,run/2)&&!cut||!level(o)) continue;
        let ok=true; for(let u=-run/2;u<=run/2+0.01&&ok;u+=run/4) for(const v of [0.34,0.85]){ const p=tlWor(o,u,v); if(!tlFree(p[0],p[1],0.27)||v<0.5&&(paveOne(c,p[0],p[1])||Math.abs(groundAt(p[0],p[1])-o.y)>0.12)){ ok=false; break; } } if(!ok) continue; done=true;
        o.make=cut?o=>tlMake(o,S=>tlSet(S,o,'grind',0,0.36,0,1)):o=>tlMake(o,S=>{ let u=-run/2+0.02; pick.forEach((k,j)=>{ tlLean(S,o,k,u+TLWIDE[k]/2,10+V(30+j)*6); u+=TLWIDE[k]+0.12; }); if(V(14)<0.5) tlSet(S,o,'bucket',run/2-0.19,0.25,V(15)*6,0.95); else tlBasket(S,o,run/2-0.2,0.24,(V(15)-0.5)*0.5,['onion','cabbage','tomato','none'][Math.floor(V(16)*4)],V(17)); });
        if(cut) tlHold(c,o,0,0.36,0,0.54,0.29,0.95); L.push(o); } } }
  return L; }

// ---- by what stands in the yards and gardens ----
function tlOut(c,o){ if(o._tls&&o._tlc===c.cols) return o._tls; const L=o._tls=[]; o._tlc=c.cols; const V=i=>furnDice(o,2100+i), fr=make=>({t:'tools',x:o.x,z:o.z,y:groundAt(o.x,o.z),ry:o.ry||0,make}), free=(x,z,r)=>{ const p=tlWor({x:o.x,z:o.z,ry:o.ry||0},x,z); return tlFree(p[0],p[1],r)&&!paveOne(c,p[0],p[1])&&Math.abs(groundAt(p[0],p[1])-groundAt(o.x,o.z))<0.3; };
  // is this place in one of the other beds?
  const inBed=(x,z,r)=>{ const p=tlWor({x:o.x,z:o.z,ry:o.ry||0},x,z); for(const b of c.outsk) if(b!==o&&b.t==='bed'&&Math.abs(b.x-p[0])+Math.abs(b.z-p[1])<6){ const C=Math.cos(b.ry||0), N=Math.sin(b.ry||0), X=p[0]-b.x, Z=p[1]-b.z; if(Math.abs(X*C-Z*N)<3.14+r&&Math.abs(X*N+Z*C)<0.8+r) return true; } return false; };
  if(o.t==='wbutt'||o.t==='trough'){ if(V(1)<(o.t==='trough'?0.7:0.55)) for(const k of V(2)<0.5?[1,-1]:[-1,1]){ const x=k*(o.t==='trough'?1.3:0.66), z=o.t==='trough'?(V(3)-0.5)*0.3:0.06; if(!free(x,z,0.19)) continue; L.push(fr(q=>tlMake(q,S=>tlSet(S,q,'bucket',x,z,V(4)*6,0.95)))); break; } return L; }
  if(o.t==='shed'){ const f=SHED.d/2+0.05; L.push(tlSpot(...tlWor({x:o.x,z:o.z,ry:o.ry||0},0,f),o.ry||0,q=>tlMake(q,S=>{ tlLean(S,q,'scythe',-1.0,13); tlLean(S,q,'spade',0.86,13); tlLean(S,q,'rake',1.32,13); }))); return L; }
  const crop=bedCrop(o), v=V(1), k=V(2)<0.5?1:-1, field=!!o.fd, dz=(V(3)-0.5)*0.8;
  if(v<(field?0.05:0.26)){ const x=k*3.36; if(free(x,dz,0.14)&&!inBed(x,dz,0.05)) L.push(fr(q=>tlMake(q,S=>tlStick(S,q,V(4)<0.6?'spade':'fork',x,dz,V(5)*6.28,5+V(6)*8,0.15)))); }
  else if(v<(field?0.1:0.42)){ const z=k*1.05, x=(V(4)-0.5)*4; if(free(x,z,0.2)&&!inBed(x,z,0.12)) L.push(fr(q=>tlMake(q,S=>tlBasket(S,q,x,z,(V(5)-0.5)*0.8,crop,V(6))))); }
  else if(v<(field?0.13:0.56)){ const x=k*3.62; if([-0.6,0,0.6].every(u=>free(x,u,0.36)&&!inBed(x,u,0.3))){ const q0=fr(q=>tlMake(q,S=>{ const b=tlSet(S,q,'barrow',x,0,QT*(V(7)<0.5?1:-1),1); if(V(8)<0.5) furnOn(S.L,b,'spade',0.31,-0.28,0,QT,1,{rx:Math.PI/2-0.12,out:1,fr:1600}); })); L.push(q0); tlHold(c,q0,x,0,QT,0.8,0.3,0.6); } }
  return L; }
// every spot of a town (for the checks); near you they are asked for one by one (goodsTick)
const toolSpots=c=>c.houses.flatMap(h=>tlHome(c,h)).concat((c.outsk||[]).flatMap(o=>TLOUT[o.t]?tlOut(c,o):[]));
function tlNear(g,P,see){ const R=3600; let n=0;   // (a home is worked out in a tenth of a millisecond, a bed in a hundredth: a few at a time as you come up, the rest next time)
  const got=(o,f,w)=>{ if(o._tls&&o._tlc===g.cols) return o._tls; if(n>=4){ FURN.dirty=true; return o._tls||[]; } n+=w; return f(g,o); };
  for(const h of g.houses){ const x=h.x-P.x, z=h.z-P.z; if(x*x+z*z<R) for(const o of got(h,tlHome,1)) see(o,o.x,o.y+0.6,o.z,o.make); }
  if(g.outsk) for(const q of g.outsk){ if(!TLOUT[q.t]) continue; const x=q.x-P.x, z=q.z-P.z; if(x*x+z*z<R) for(const o of got(q,tlOut,0.1)) see(o,o.x,o.y+0.6,o.z,o.make); } }
const TLW=0.12;   // how far a home's boards, posts and plinth stand out from where its wall is drawn
