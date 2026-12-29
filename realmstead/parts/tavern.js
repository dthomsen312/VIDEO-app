// ================= taverns of two floors (edits169) =================
// (the owner, 28 Dec: "The taverns still look outdated, the windows don't work, the layout doesn't make sense. I want there to be 2 floors. And
// you're able to rent a room for the night on the 2nd floor. If you pay for it", "I don't like how the bed is in the bar. I want it to be on the
// second floor") A town's tavern used to be one room: a bed in its corner, the long table across the way in. Now it has one plan, worked out
// from the size of its plot (tavPlan). Below: a counter with its keeper, casks and shelves behind it, a fire, long tables and benches, and more
// tables where the house is deep or broad. A stair up the left wall leads to a gallery with a rail round the well, and off the gallery two or
// three rooms, each with a door, a window, a bed and a chest. All of it in the house's own frame, its front toward +z.
// (worlds older than version 14 have plots too small for a stair, and keep the one room)
function tavOf(h){ return h.kind==='house'&&h.shop==='tavern'&&h.fl===2; }
const BENCH=0.75;   // a bench's middle from its table's: knees clear of the board under the top
function tavPlan(h){
  if(h._tv) return h._tv;
  const w=h.w, d=h.d, W=w/2, D=d/2, Q=Math.PI/2, e=clamp((w-7.2)*0.6,0,0.9), S=stairOf(h), px=S.x1+1.2+e, hx=px+0.46, X1=W-HT, yb=FLOOR_TOP()+0.47;
  const P=h._tv={W,D,e,S,px,hx,bar:{x0:hx+0.98,x1:X1,z0:-D+1.5,z1:-D+2.06},T:[],seats:[],rooms:[]}; P.bar.c=(P.bar.x0+P.bar.x1)/2;
  const seat=(x,z,f,top,k)=>P.seats.push({x,z,f,top:top||yb,L:0,k:k||''});
  // the long tables, end on to the door: one, or two side by side; between them and the stair, and along the right wall, the ways through
  const a0=-W+1.93, a1=W-2.05, A=a1-a0, zc=-D+4.3;
  for(const x of A>=4.3?[a0+0.98,a1-0.98]:[A<3.1?(a0+a1)/2:a0+0.98]){ P.T.push({k:'long',x,z:zc}); for(const [s,q] of [[-1,0],[1,0.78],[-1,-0.78],[1,-0.78],[-1,0.78],[1,0]]) seat(x+s*BENCH,zc+q,-s*Q); }
  if(A>=3.1&&A<4.3){ const x=a1-0.55; P.T.push({k:'cask',x,z:zc}); for(const s of [-1,1]) seat(x,zc+s*0.92,s>0?Math.PI:0); }
  // a bench under the front windows where the house is deep enough, and before it, where there is room, round tables
  if(d>=7.65){ const xa=-W+0.5, two=d>=8.6&&w>=8, l=Math.min(a1-xa,two?4.6:2.6), xm=two?(xa+a1)/2:xa+Math.max(l/2,Math.min((a1-xa)/2,l/2+0.5)), z=D-0.68; P.bench={x:xm,z,l,n:two?2:1};
    if(d<8.6) for(const q of [0,-0.8,0.8]) seat(xm+q,z,Math.PI);
    else for(const x of two?[xm-1.25,xm+1.25]:[xm]){ const t=D-1.6; P.T.push({k:'round',x,z:t}); seat(x,z,Math.PI); for(const s of [-1,1]) seat(x+s*0.86,t,-s*Q); if(d>=9.2) seat(x,t-0.86,0); } }
  // a chair drawn up to the fire
  P.chair={x:hx-1.0,z:-D+1.95,f:2.467}; seat(P.chair.x,P.chair.z,P.chair.f);
  // the rooms above, right of the gallery: two, or three in a deep house. p: the wall its door stands by, s: which way from it, z0 to z1 the room
  const m=d>=9.05?D-0.34-(d-0.8)/3:0, X0=px+0.06;
  const room=(z0,z1,p,s,bed,by,wash,wry)=>{ const i=P.rooms.length; P.rooms.push({i,z0,z1,p,s,dz:p+s*0.86,bed,by,wash,wry,box:{x:px+1.57,z:p+s*0.626,ry:s<0?Math.PI:0},bx:[px+1.57,p+s*1.29]}); };
  room(-D+HT,-m-0.06,-m,-1,[X1-0.6,-D+1.3,0,0.9358],[W-1.92,-D+1.55],[0,-D+0.58],0);
  if(m) room(-m+0.06,m-0.06,-m,1,[W-1.3,m-0.66,-Q,0.86],[W-1.5,m-1.67],[W-0.56,-m+0.86],-Q);
  room(m+0.06,D-HT,m,1,[X1-0.6,D-1.395,Math.PI,0.86],[W-1.92,D-1.65],[0,D-0.58],Math.PI);
  // its windows, all of glass one sees through: below, two or three on the street, one by each end of the hall; above, one or more a room
  const G=c=>({c,w:0.88,b:1.12,t:2.0}), g=HOUSE_G, U=c=>({c,w:0.62,b:g+0.9,t:g+1.6}), DR=houseDoor(h), rm=(X0+X1)/2, wide=X1-X0>4.2, uf=wide?[X0+(X1-X0)*0.27,Math.min(X0+(X1-X0)*0.7,W-1.9)]:[Math.min(rm,W-1.9)], bk=(hx+0.87+W-1.9)/2;
  P.win={front:[{c:DR.dx,w:DR.dw,b:-0.1,t:DR.dh,door:true},G(-W+1.2),G(W-2.9)].concat(w>=7.8?[G(-0.85)]:[]),back:[],left:d>=8.6?[G((S.zb+0.4+D-HT)/2)]:[],right:d>=7.6?[G(-D+5.15)]:[],
    up:[null,[[U(-W+1.3),...uf.map(U)],[U(bk)],[U(S.zt+2.1)],[U(-D+1.5),...(m?[U(-m+0.86)]:[]),U(D-1.5)]]]};
  P.rooms[0].wash[0]=bk; P.rooms[P.rooms.length-1].wash[0]=uf[uf.length-1];
  P.nook=d>=8.8?{x:-W+0.9,z:S.zb+1.2}:null; P.draw=e>=0.5?[px-0.30,D-0.86,-Q]:!P.nook||d>=9.1?[-W+HT+0.29,D-0.86,Q]:null;   // (where drawers leave the gallery free)
  return P;
}

// ---- what stands in it ----
function tavFurn(h){
  if(h._fu) return h._fu;
  const P=tavPlan(h), {W,D,S,px,hx,bar}=P, out=h._fm=h._fu=[], Q=Math.PI/2, g=HOUSE_G, F=FLOOR_TOP(), T=F+0.77, V=n=>furnDice(h,n), add=(k,L,x,z,ry,s,o)=>furnAdd(out,k,L,x,z,ry,s,o), on=(k,x,y,z,ry,s,o)=>furnAdd(out,k,0,x,z,ry,s,Object.assign({y,sm:1},o));
  h._st={seat:P.seats[0],seats:P.seats};
  // what is set before those who sit: a cup, and a plate or a bowl
  const lay=(x,z,f,n)=>{ const c=Math.sin(f), s=Math.cos(f), at=(a,b)=>[x+c*a+s*b,z+s*a-c*b]; const p=at(0,0.13), q=at(0.02,-0.08); on('goblet',p[0],T,p[1],n*2.1,0.66); if(V(1400+n)<0.62) V(1420+n)<0.5?on('plate',q[0],T,q[1],n,0.86):on('bowl',q[0],T,q[1],n*1.3,1.45); };
  let n=0; for(const t of P.T){
    if(t.k==='long'){ add('table',0,t.x,t.z,Q,[2.6,0.77,0.72],{top:T,fx:1,tab:1}); for(const s of [-1,1]) add('table',0,t.x+s*BENCH,t.z,Q,[2.5,0.47,0.30]);
      for(const s of [-1,1]) for(const q of [-0.78,0,0.78]) if(V(1440+n)<0.8) lay(t.x+s*0.2,t.z+q,s*Q,n++); else n++;
      on('candle',t.x,T,t.z+0.39,0,0.9); on('jug',t.x-0.03,T,t.z-0.36,V(1460)*6,0.88,{c:clayC(h,1461)}); const b=on('board',t.x,T,t.z+1.15,0.2,0.8); V(1462+n)<0.5?furnOn(out,b,'cheese',b.s[1],0,0,0,0.6):furnOn(out,b,'loaf',b.s[1],0,0,0.4,0.64); on('candle',t.x+0.02,T,t.z-1.13,1,0.8); }
    else if(t.k==='cask'){ add('barrel',0,t.x,t.z,V(1463)*6,0.88,{top:F+0.8,fx:1}); const y=F+0.88*0.8713+0.035; for(const s of [-1,1]){ add('stool',0,t.x,t.z+s*0.92,V(1464+s)*6,1.098); on('goblet',t.x+s*0.09,y,t.z+s*0.23,s,0.66); } on('jug',t.x-0.05,y,t.z,2,0.8,{c:clayC(h,1466)}); }
    else { add('round',0,t.x,t.z,Q/2,[0.95,0.78,0.95],{top:0.9,fx:1,tab:1,b:[0.36,0.36]}); for(const q of P.seats) if(Math.abs(Math.hypot(q.x-t.x,q.z-t.z)-0.86)<0.01) add('stool',0,q.x,q.z,V(1467+(n++))*6,1.098); const y=F+0.78; on('candle',t.x,y,t.z,0,0.9); on('goblet',t.x+0.24,y,t.z+0.12,1,0.66); on('goblet',t.x-0.2,y,t.z-0.2,2,0.66); on('bowl',t.x-0.18,y,t.z+0.2,1,1.4); } }
  if(P.bench){ const b=P.bench, l=b.l/b.n; for(let i=0;i<b.n;i++) add('table',0,b.x+(i-(b.n-1)/2)*l,b.z,0,[l-0.02,0.47,0.30]); }
  add('chair',0,P.chair.x,P.chair.z,P.chair.f,1.024);
  add('barrel',0,S.x0+0.44,-D+HT+0.42,V(1470)*6,0.98,{top:F+0.85,fx:1});   // under the stair's head: a cask that waits for its turn
  // behind the bar: casks on their stillage, jugs and cups on the shelves over them
  { const L=bar.x1-bar.x0, k=Math.max(3,Math.floor((L-0.34)/0.53)), a=bar.x0+0.32, b=bar.x1-0.32; for(let i=0;i<k;i++) add('barrel',0,a+(b-a)*i/(k-1),-D+0.58,0,0.62,{rx:Q,y:0.404,shelf:0.42});
    const zs=-D+HT+0.125; [1.35,1.72].forEach((y,j)=>{ const m=Math.max(5,Math.floor((L-0.4)/(j?0.23:0.26))); for(let i=0;i<m;i++){ const x=a+(b-a)*i/(m-1), v=V(1480+j*20+i), o={shelf:y}; if(j) on(v<0.62?'goblet':'jar',x,y,zs,i*2.1,v<0.62?0.68:0.6,v<0.62?o:Object.assign({c:clayC(h,1500+i)},o)); else on(v<0.5?'jug':v<0.8?'jar':'bowl',x,y,zs,i*1.7,v<0.5?0.82:v<0.8?0.76:1.5,v<0.8?Object.assign({c:clayC(h,1510+i)},o):o); } });
    // on the counter: cups that are being filled, a jug, bread under the knife
    const y=1.12, z=(bar.z0+bar.z1)/2; on('jug',bar.c+0.38,y,z-0.06,0.6,1,{c:clayC(h,1520)}); on('goblet',bar.c+0.56,y,z+0.06,1,0.66); on('goblet',bar.c+0.7,y,z-0.08,2,0.66); const q=on('board',bar.c-0.5,y,z,0.12,1.1); furnOn(out,q,'loaf',q.s[1],-0.03,0,0.3,0.95); on('cheese',bar.c-0.14,y,z-0.02,1,0.7); if(L>2.6){ on('candle',bar.x0+0.22,y,z,0,0.9); on('bowl',bar.x1-0.3,y,z,1,1.5); furnOn(out,out[out.length-1],'apple',0.03,0,0,0,0.9); }
    // hung from the beam before the hearth, out of the smoke's way: hams, herbs, onions on a string
    const zj=-D+1.25, top=2.715; const J=[]; for(let x=bar.x0+0.34, i=0;x<bar.x1-0.2;x+=0.46,i++) J.push([x,['ham','herbs','links','ham','herbs'][(i+Math.floor(V(1530)*5))%5]]); for(const [x,k] of J) add(k,0,x,zj,k==='ham'?0.4:V(1531)*6,k==='herbs'?0.86:0.9,Object.assign({y:top-FSZ[k][1]*(k==='herbs'?0.86:0.9),hang:1,sm:1},k==='herbs'?{c:HERBS[Math.floor(V(1532+x)*3)%3]}:{})); }
  furnAdd(out,'shield',0,hx,-D+0.80,0,0.72,{y:1.66,shelf:1.66,c:'realm'}); on('candle',hx+0.55,1.22,-D+1.04,0,0.72,{shelf:1.22}); on('crock',hx-0.5,1.22,-D+1.03,0.2,0.4,{shelf:1.22}); on('goblet',hx+0.2,1.22,-D+1.03,0,0.8,{shelf:1.22});
  // above
  for(const r of P.rooms){ const i=r.i, [bx,bz,ry,hh]=r.bed; add('bed',1,bx,bz,ry,[1.111,hh,1.95],{top:g+0.75,fx:1,c:dyeC(h,970+i),room:i});
    const c=add('chest',1,r.box.x,r.box.z,r.box.ry,0.84,{top:g+0.6,fx:1,room:i}); c.lid=add('lid',1,r.box.x,r.box.z,r.box.ry,0.84,{room:i});
    const t=add('table',1,r.wash[0],r.wash[1],r.wry,[0.75,0.70,0.42],{top:g+0.72,fx:1}); furnOn(out,t,'jug',0.70,-0.2,0,i*2,0.9,{c:clayC(h,1540+i)}); furnOn(out,t,'pan',0.70,0.08,0.03,0.3,0.86); furnOn(out,t,'candle',0.70,0.3,-0.05,0,0.75);
    const q=tavRug(P,r); if(q) add('rug',1,...q,{y:g+0.002,flat:1}); }
  if(P.draw){ const k=add('drawers',1,...P.draw,0.8,{top:g+0.97,fx:1}); furnOn(out,k,'candle',k.s[1],-0.3,0,0,0.9); furnOn(out,k,'jug',k.s[1],0.28,0,1,0.9,{c:clayC(h,1550)}); }
  if(P.nook){ const {x,z}=P.nook; add('round',1,x,z,Q/2,[0.95,0.78,0.95],{top:g+0.78,fx:1,tab:1,b:[0.36,0.36]}); for(const s of [-1,1]) add('chair',1,x,z+s*0.72,s>0?Math.PI:0,1.024); const y=g+0.78; furnAdd(out,'candle',1,x,z,0,0.9,{y,sm:1}); for(const s of [-1,1]) furnAdd(out,'goblet',1,x+s*0.1,z+s*0.26,s,0.66,{y,sm:1}); }
  return out;
}
// a rug on the free boards before a room's bed: x, z, turn, size
const tavRug=(P,r)=>r.bed[2]===-Math.PI/2?P.W-2.3<P.px+1.98?null:[P.px+1.5,r.p+1.62,0,[0.9,0.0227,1.1]]:[P.W-1.98,r.bed[1]+(r.s<0?0.3:-0.3),0,[0.8,0.0227,1.25]];

// what is in your way: [x, z, half-width, half-depth, from, to, a mark where older worlds had none]. The first three stand where a one-room
// tavern's stood; the rest are marked, so a town counts as many as it did
function tavWalls(h){
  const P=tavPlan(h), {W,D,S,px,hx,bar}=P, g=HOUSE_G, t=HT, DR=houseDoor(h), lo=g-0.1, hi=g+1.0, O=[[hx,-D+0.62,0.72,0.38,undefined,g-0.2],[bar.c,(bar.z0+bar.z1)/2,(bar.x1-bar.x0)/2,0.28,undefined,1.12],[shopX(h),D+0.33,0.9,0.33,undefined,1.0]];
  const box=(x0,x1,z0,z1,a,b)=>O.push([(x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,a,b,1]), R=z=>g*(S.zb-z)/(S.zb-S.zt);
  box(DR.dx-DR.dw/2,DR.dx+DR.dw/2,D-t,D,g-0.3); box(hx-0.4,hx+0.4,-D+0.25,-D+0.75,furnY(1)-0.1,5.7);
  // the stair: solid under its steps from the side, and a rail along them
  for(let z=S.zb-1.12;z>S.zt+0.01;z-=0.44) box(S.x0,S.x1,Math.max(S.zt,z-0.44),z,undefined,R(z)-0.2);
  for(let z=S.zb-0.2;z>S.zt+0.2;z-=0.8) box(S.x1,S.x1+0.04,Math.max(S.zt+0.1,z-0.8),z,undefined,R(z)+1.0);
  // the bar's end, and the casks
  box(bar.x0,bar.x0+0.05,-D+t,bar.z0,undefined,1.1); box(bar.x0+0.05,bar.x1,-D+t,-D+0.88,undefined,0.9);
  box(S.x1+0.12,hx-0.94,-D+t,-D+0.76,undefined,0.75);   // the firewood
  // the rail round the well, and the walls of the rooms on either side of their doors
  box(S.x1+0.055,S.x1+0.115,S.zt,S.zb+0.05,lo,hi); box(S.x0,S.x1+0.115,S.zb+0.05,S.zb+0.11,lo,hi);
  let z=-D+t; for(const r of P.rooms.slice().sort((a,b)=>a.dz-b.dz)){ box(px-0.06,px+0.06,z,r.dz-0.525,lo); z=r.dz+0.525; } box(px-0.06,px+0.06,z,D-t,lo);
  for(const p of new Set(P.rooms.map(r=>r.p))) box(px+0.06,W-t,p-0.06,p+0.06,lo);
  O.push(...furnBumps(h,tavFurn(h))); return O;
}

// ---- its timber, each piece made once ----
// the stair, in its own frame: x 0 to 0.9 across it, z from its head (0) to its foot (4.2), heights over the house's foot. Each step has its
// middle where the way up is as high as it is. 0 the steps, 1 its side and back, 2 its string, foot post and lower rail, 3 (folded away with
// the floor above) the rail's upper length and the balustrade round the well
function tavStairG(k){ return bitOf('tavst'+k,S=>{
  const g=HOUSE_G, L=4.2, r=(g-0.13)/15, sl=g/L, t=r/sl, y=i=>0.13+r*i, m=i=>L*(1-y(i)/g), N=z=>g+(t/2+0.03-z)*sl, v=0.27*Math.hypot(1,sl), T=z=>N(z)+0.07, R=z=>N(z)+0.9;
  if(k===0) for(let i=1;i<16;i++){ const f=m(i)+t/2+0.03, b=i<15?m(i)-t/2-0.02:0; S.stick([0.004,y(i)-0.02,(f+b)/2],[0.9,y(i)-0.02,(f+b)/2],f-b,0.04,(i*7)&63,'az'); const z=m(i)+t/2; S.quad([0.004,y(i)-0.04,z],[0.9,y(i)-0.04,z],[0.004,y(i-1),z],[0.9,y(i-1),z],grain(1,0.9,r,(i*11+3)&63)); }
  else if(k===1){ for(let i=0;i<19;i++){ const z=0.1+i*0.2, u=T(z)-v+0.15; if(u>0.22) S.stick([0.916,0.13,z],[0.916,Math.min(u,2.879),z],0.022,0.196,(i*5+1)&63,'az'); }
    for(let i=0;i<5;i++) S.stick([0.092+i*0.184,0.13,-0.034],[0.092+i*0.184,2.879,-0.034],0.182,0.024,(i*9+2)&63,'az');
    for(let i=0;i<3;i++) S.stick([0.929,0.17,0.6+i*0.2],[0.929,1.52,0.6+i*0.2],0.014,0.194,(i*13+4)&63); for(const u of [0.42,1.28]) S.stick([0.945,u,0.52],[0.945,u,1.08],0.018,0.1,Math.round(u*20)); }
  else if(k===2){ S.stick([0.9225,T(0.02)-v/2,0.02],[0.9225,T(3.92)-v/2,3.92],0.045,0.27,21); S.stick([0.93,0.13,3.97],[0.93,1.34,3.97],0.1,0.1,22,'a'); S.stick([0.93,1.34,3.97],[0.93,1.37,3.97],0.13,0.13,23); S.stick([0.918,R(1.7),1.7],[0.918,R(3.93),3.93],0.056,0.05,24,'z');
    for(let z=1.77;z<3.88;z+=0.14) S.stick([0.918,T(z)-0.03,z],[0.918,R(z)-0.02,z],0.03,0.03,Math.round(z*20)&63,'az'); }
  else { const a=g+0.95, X=0.985, Z=4.28; S.stick([0.918,R(0.09),0.09],[0.918,R(1.7),1.7],0.056,0.05,25,'a'); for(let z=0.23;z<1.68;z+=0.14) S.stick([0.918,T(z)-0.03,z],[0.918,R(z)-0.02,z],0.03,0.03,Math.round(z*20)&63,'az');
    const post=(x,z,y0,sd)=>{ S.stick([x,y0,z],[x,a+0.06,z],0.11,0.11,sd,'z'); S.stick([x,a+0.06,z],[x,a+0.09,z],0.14,0.14,sd+1); }; post(0.945,0.04,2.62,30); post(X,Z,g,32);
    S.stick([X,a-0.025,0.09],[X,a-0.025,Z-0.05],0.07,0.05,34,'az'); S.stick([X,g+0.097,0.09],[X,g+0.097,Z-0.05],0.05,0.05,35,'az'); for(let i=1;i<24;i++){ const z=0.09+i*(Z-0.14)/24; S.stick([X,g+0.11,z],[X,a-0.05,z],0.03,0.03,(i*3)&63,'az'); }
    S.stick([0,a-0.025,Z],[X-0.05,a-0.025,Z],0.07,0.05,36,'az'); S.stick([0,g+0.097,Z],[X-0.05,g+0.097,Z],0.05,0.05,37,'az'); for(let i=1;i<6;i++) S.stick([i*0.156,g+0.11,Z],[i*0.156,a-0.05,Z],0.03,0.03,(i*7)&63,'az'); } }); }
// a wall of upright boards between posts and rails, l long along x, 2.7 high, 12 cm at its thickest; gaps: the middles of its doorways (1.05
// wide, 2.136 high); posts: more posts. k: 0 the boards, 1 the frame
function tavWallG(l,gaps,posts,k){ const q=v=>Math.round(v*1000); return bitOf('tavwl'+k+[l,...gaps,'p',...posts].map(v=>v==='p'?v:q(v)).join(),S=>{
  const H=2.7, G=gaps.slice().sort((a,b)=>a-b), runs=[]; let a=0; for(const c of G){ runs.push([a,c-0.585]); a=c+0.585; } runs.push([a,l]);   // (each run ends in the middle of a door's post)
  if(k===0){ for(const [x0,x1] of runs){ const n=Math.max(1,Math.round((x1-x0)/0.19)), w=(x1-x0)/n; for(let i=0;i<n;i++) S.stick([x0+(i+0.5)*w,0.02,0],[x0+(i+0.5)*w,H,0],w-0.003,0.04+(i%2)*0.008,(q(x0)+i*7)&63,'az'); }
    for(const c of G) for(let i=0;i<6;i++) S.stick([c-0.4375+i*0.175,2.2,0],[c-0.4375+i*0.175,H,0],0.172,0.04+(i%2)*0.008,(i*11+q(c))&63,'az'); }
  else { for(const [x0,x1] of runs){ S.stick([x0>0?x0-0.06:0,0.05,0],[x1<l?x1+0.06:l,0.05,0],0.12,0.1,(q(x0)+3)&63); if(x1-x0>0.4) S.stick([x0,1.16,0],[x1,1.16,0],0.1,0.09,(q(x1)+5)&63,'az'); } S.stick([0,H-0.08,0],[l,H-0.08,0],0.118,0.16,17,'az');
    for(const c of G){ for(const s of [-1,1]) S.stick([c+s*0.585,0.1,0],[c+s*0.585,H-0.16,0],0.12,0.122,(q(c)+s*9)&63,'az'); S.stick([c-0.525,2.196,0],[c+0.525,2.196,0],0.124,0.12,(q(c)+7)&63,'az'); }
    for(const x of posts) S.stick([x,0.1,0],[x,H-0.16,0],0.12,0.121,(q(x)+1)&63,'az'); } }); }
// the counter, l long, its front toward +z (0.56 deep), its top 1.12 over the house's foot: 0 the top, 1 its front of boards between posts, 2 what is behind
function tavBarG(l,k){ return bitOf('tavbar'+k+Math.round(l*100),S=>{
  if(k===0) for(let i=0;i<3;i++) S.stick([-0.05,1.09,0.075+i*0.2145],[l,1.09,0.075+i*0.2145],0.2115,0.06,(i*17+5)&63,'z');
  else if(k===1){ const n=Math.max(2,Math.round(l/0.62)), m=Math.round((l-0.04)/0.15); for(let i=0;i<=n;i++){ const x=0.06+(l-0.11)*i/n; S.stick([x,0.29,0.5],[x,0.98,0.5],0.09,0.09,(i*7+1)&63,'az'); } for(let i=0;i<m;i++){ const x=0.02+(i+0.5)*(l-0.02)/m; S.stick([x,0.28,0.482],[x,0.99,0.482],(l-0.02)/m-0.004,0.02+(i%2)*0.006,(i*5)&63,'az'); }
    S.stick([0,1.02,0.5],[l,1.02,0.5],0.1,0.08,9,'z'); S.stick([0,0.21,0.515],[l,0.21,0.515],0.13,0.16,11,'z'); S.stick([0.012,0.21,0.04],[0.012,0.21,0.45],0.024,0.16,13); for(let i=0;i<3;i++) S.stick([0.012,0.29,0.1+i*0.14],[0.012,1.058,0.1+i*0.14],0.022,0.138,(i*19)&63,'az'); }
  else { S.stick([0.03,0.62,0.25],[l,0.62,0.25],0.4,0.03,31,'az'); for(const x of [0.05,l-0.05]) S.stick([x,0.13,0.06],[x,1.058,0.06],0.07,0.07,33+Math.round(x),'az'); } }); }
// at the bar's end, from its back edge to the back wall: boards, a rail, and the flap the keeper lifts to come out (along z, l long)
function tavGateG(l){ return bitOf('tavgate'+Math.round(l*100),S=>{ const n=Math.round((l-0.12)/0.15); for(let i=0;i<n;i++) S.stick([0.025,0.13,0.06+(i+0.5)*(l-0.12)/n],[0.025,1.0,0.06+(i+0.5)*(l-0.12)/n],0.022,(l-0.12)/n-0.004,(i*7+2)&63,'az'); for(const z of [0.03,l-0.045]) S.stick([0.025,0.13,z],[0.025,1.058,z],0.06,0.06,Math.round(z*9)+3,'a'); S.stick([0.025,1.02,0.06],[0.025,1.02,l-0.075],0.05,0.06,41,'az'); for(const y of [0.3,0.82]) S.stick([-0.003,y,0.08],[-0.003,y,l-0.09],0.03,0.08,43+Math.round(y*9)); }); }
// boards round the hall's walls to the height of the sills, under a rail, l long, their backs to the wall (z 0)
function tavPanelG(l){ return bitOf('tavpan'+Math.round(l*100),S=>{ const n=Math.max(1,Math.round(l/0.16)), w=l/n; for(let i=0;i<n;i++) S.stick([(i+0.5)*w,0.15,0.012],[(i+0.5)*w,0.83,0.012],w-0.004,0.018+(i%2)*0.005,(i*7+3)&63,'az'); S.stick([0,0.2,0.017],[l,0.2,0.017],0.034,0.14,5); S.stick([0,0.848,0.026],[l,0.848,0.026],0.052,0.042,9); }); }
// what casks lie on, l long (its beams' tops at 0.42), and the shelves over them against the wall (z 0), their tops at 1.35 and 1.72
function tavStillG(l){ return bitOf('tavstill'+Math.round(l*100),S=>{ for(const z of [-0.16,0.16]){ S.stick([0.06,0.37,z],[l-0.02,0.37,z],0.1,0.1,z>0?3:5); const n=Math.max(2,Math.round(l/0.9)); for(let i=0;i<=n;i++){ const x=0.14+(l-0.24)*i/n; S.stick([x,0.13,z],[x,0.32,z],0.11,0.1,(i*3+7)&63,'az'); } } }); }
function tavShelfG(l){ return bitOf('tavshelf'+Math.round(l*100),S=>{ const n=Math.max(2,Math.round(l/0.95)); for(const y of [1.35,1.72]){ S.stick([0,y-0.015,0.125],[l,y-0.015,0.125],0.24,0.03,Math.round(y*20)); for(let i=0;i<=n;i++){ const x=0.08+(l-0.16)*i/n; S.stick([x,y-0.16,0.018],[x,y-0.03,0.018],0.04,0.036,(i*3)&63,'z'); S.stick([x,y-0.14,0.03],[x,y-0.034,0.19],0.036,0.034,(i*3+1)&63,'az'); } } }); }
// a cart's wheel hung flat for a lamp, its rim at 0: six candles stand on it
function tavWheelG(){ return bitOf('tavwheel',S=>{ const n=12, r=0.42; for(let i=0;i<n;i++){ const P=(j,e,y)=>{ const a=j/n*6.283185, q=r+e*0.0275/0.9659; return [q*Math.cos(a),y,q*Math.sin(a)]; }, j=i+1, y=0.025, g=k=>grain(1,0.22,0.055,(i*5+k*7)&63); S.quad(P(i,1,-y),P(j,1,-y),P(i,1,y),P(j,1,y),g(0)); S.quad(P(i,-1,y),P(j,-1,y),P(i,-1,-y),P(j,-1,-y),g(1)); S.quad(P(i,1,y),P(j,1,y),P(i,-1,y),P(j,-1,y),g(2)); S.quad(P(i,-1,-y),P(j,-1,-y),P(i,1,-y),P(j,1,-y),g(3)); } for(let i=0;i<3;i++){ const a=i*Math.PI/3, c=Math.cos(a)*0.4, s=Math.sin(a)*0.4; S.stick([c,0.002*i,s],[-c,0.002*i,-s],0.034,0.03,i*9+2,'az'); } S.stick([0,-0.05,0],[0,0.07,0],0.1,0.1,50); }); }

// all that is built into it (homeParts has made the walls, the roof, the hearth and the floors)
function tavParts(h,B,put,fc){
  const P=tavPlan(h), {W,D,S,px,hx,bar}=P, H=h.hid, g=HOUSE_G, Q=Math.PI/2, bc=h.beamC, box=CGEO.box, fb=CGEO.fbox, X1=W-HT, l=bar.x1-bar.x0, oak='#6d543c', pale='#8d7254', iron='#34312e', PS=PSURF;
  PK=7; PSURF=2;
  put(B,tavStairG(0),S.x0,0,S.zt,0,1,1,1,'#97744f'); put(B,tavStairG(1),S.x0,0,S.zt,0,1,1,1,'#77593e'); put(B,tavStairG(2),S.x0,0,S.zt,0,1,1,1,'#553f2c'); put(B,tavStairG(3),S.x0,0,S.zt,0,1,1,1,'#553f2c',H);
  PSURF=0.3; put(B,CGEO.ball,S.x0+0.952,0.88,S.zt+1.0,0,0.018,0.03,0.018,iron); PSURF=2;
  // the bar
  put(B,tavBarG(l,0),bar.x0,0,bar.z0,0,1,1,1,'#8a6847'); put(B,tavBarG(l,1),bar.x0,0,bar.z0,0,1,1,1,oak); put(B,tavBarG(l,2),bar.x0,0,bar.z0,0,1,1,1,'#77593e');
  { const L=bar.z0+D-HT; put(B,tavGateG(L),bar.x0,0,-D+HT,0,1,1,1,oak); put(B,tavStillG(l-0.06),bar.x0+0.05,0,-D+0.58,0,1,1,1,'#5f4a36'); PK=4; put(B,tavShelfG(l-0.12),bar.x0+0.1,0,-D+HT,0,1,1,1,oak); PK=7; }
  { const k=Math.max(3,Math.floor((l-0.34)/0.53)), a=bar.x0+0.32, b=bar.x1-0.32; for(let i=0;i<k;i++){ const x=a+(b-a)*i/(k-1); put(B,CGEO.cyl8,x,0.5,-D+0.905,0,0.016,0.13,0.016,'#8d7254',0,Q); put(B,CGEO.cyl8,x,0.53,-D+0.945,0,0.011,0.07,0.011,'#5a4632',0); } }
  // the hall's panelling: under the windows on the street, along the left wall before the stair, on the right between the bar and the open door
  { const a=houseDoor(h), x1=a.dx-a.dw/2-0.2, z0=S.zb-0.24, z1=D-1.76, zb=bar.z1+0.14, c='#6f553d'; PK=3; put(B,tavPanelG(x1+X1),x1,0,D-HT,Math.PI,1,1,1,c); PK=2; put(B,tavPanelG(D-HT-0.056-z0),-X1,0,D-HT-0.056,Q,1,1,1,c); PK=1; put(B,tavPanelG(z1-zb),X1,0,zb,-Q,1,1,1,c); PK=7; }
  // firewood by the hearth, a round board on a cask
  { const x0=S.x1+0.16, x1=hx-0.98, n=Math.floor((x1-x0)/0.125); for(let j=0;j<4;j++) for(let i=0;i<n-(j%2);i++){ const v=hash2(i*7,j*13,Math.round(h.x*3)), r=0.052+v*0.009; put(B,CGEO.log,x0+0.0625+(i+(j%2)*0.5)*0.125,FLOOR_TOP()+0.062+j*0.108,-D+0.53+(v-0.5)*0.03,0,r,0.42,r,v<0.5?'#6b5038':'#5f4834',0,Q); } }
  for(const t of P.T) if(t.k==='cask') put(B,bitOf('tavround',S=>{ const n=5, r=0.44, w=2*r/n; for(let i=0;i<n;i++){ const z=-r+(i+0.5)*w, c=Math.sqrt(Math.max(0.01,r*r-Math.min(Math.abs(z)+w*0.1,r*0.93)**2)); S.stick([-c,0,z],[c,0,z],w-0.002,0.035,(i*11)&63); } }),t.x,FLOOR_TOP()+0.88*0.8713+0.0175,t.z,0.5,1,1,1,pale);
  // the joists over the hall, short of the stairwell; the lamps that hang from them
  PSURF=2.3; { const n=Math.round((2*D-1.95)/1.2), z0=-D+1.25, z1=D-0.7; for(let i=0;i<=n;i++){ const z=z0+(z1-z0)*i/n, a=z>S.zt-0.1&&z<S.zb+0.15?S.x1+0.13:-X1, x0=a-0.01, x1=X1+0.01; put(B,fb,(x0+x1)/2,2.802,z,0,x1-x0,0.164,0.14,bc,H); } }
  { const n=Math.round((2*D-1.95)/1.2), z0=-D+1.25, z1=D-0.7, J=Array.from({length:n+1},(_,i)=>z0+(z1-z0)*i/n); for(const t of P.T) if(t.k==='long'){ const z=J.reduce((a,b)=>Math.abs(b-t.z)<Math.abs(a-t.z)?b:a), y=2.06; PSURF=2; put(B,tavWheelG(),t.x,y,z,0.2,1,1,1,'#5f4a36',H); PSURF=0.3; put(B,CGEO.cyl8,t.x,(y+2.73)/2+0.02,z,0,0.009,2.7-y,0.009,iron,H);
      for(let i=0;i<6;i++){ const a=0.2+(i+0.5)*Math.PI/3, x=t.x+0.42*Math.cos(a), q=z-0.42*Math.sin(a); PSURF=0; put(B,CGEO.cyl8,x,y+0.07,q,0,0.019,0.1,0.019,'#d9cdb0',H); PSURF=8; put(B,CGEO.ball,x,y+0.145,q,0,0.011,0.026,0.011,'#ffc266',H); } } }
  // above: the gallery's wall of boards with the rooms' doors in it, and the walls between them
  PSURF=2; PK=5; { const z0=-D+HT, l=2*D-2*HT, ps=[...new Set(P.rooms.map(r=>r.p))], G=P.rooms.map(r=>r.dz-z0), E=ps.map(p=>p-z0); for(const k of [0,1]) put(B,tavWallG(l,G,E,k),px,g,z0,-Q,1,1,1,k?bc:'#8a7052',H); for(const p of ps) for(const k of [0,1]) put(B,tavWallG(X1-px-0.06,[],[],k),px+0.06,g,p,0,1,1,1,k?bc:'#8a7052',H); }
  if(h._fp) for(const [x,z,sx,sz] of [[bar.c,(bar.z0+bar.z1)/2,l,0.56],[bar.c,-D+0.58,l,0.6],[(S.x0+S.x1)/2,(S.zt+S.zb)/2,0.9,4.2]]) h._fp.push({x,z,sx,sz,ry:0,L:0});
  PK=0; PSURF=PS;
  goodsBits(boardSet(h),B,put);
}
// for the view from outside your head (cutWalls): the walls between rooms on the floor you are on
function tavCut(h,out,y0,y1){ const P=tavPlan(h), z0=-P.D+HT, x0=P.px+0.06, x1=P.W-HT; out.push({inner:1,th:0.12,x:P.px,z:0,len:-2*z0,ax:0,gaps:P.rooms.map(r=>[r.dz,1.05]),y0,y1}); for(const p of new Set(P.rooms.map(r=>r.p))) out.push({inner:1,th:0.12,x:(x0+x1)/2,z:p,len:x1-x0,ax:1,gaps:[],y0,y1}); }
// before its front: a bench by the wall and a cask with a jug on it, standing on the ground as it lies
function tavFront(h){
  const x=shopX(h)-0.27, z=h.d/2+0.36, gy=a=>{ const p=rotL(h.x,h.z,h.ry,a,z); return groundAt(p[0],p[1])-h.y; }, S=goodsKit(h,[0,0,z],[2.245,0.19],true); S.top=0; S.rail=2.24; S.rz=0.19;
  const y=(gy(x-0.5)+gy(x+0.5))/2; S.seat={x,z,f:0,top:y+0.47,fl:y}; S.on('table',x,0,0,[1.18,0.47,0.34],{y}); const b=S.on('barrel',x+0.9,0,0.4,0.72,{y:gy(x+0.9)}); furnOn(S.L,b,'jug',0.604,-0.08,0.03,1,0.85,{out:1,c:S.clay(0)}); furnOn(S.L,b,'goblet',0.604,0.13,-0.05,2,0.8,{out:1});
  for(const p of S.L) p.fr=clamp(Math.max(...p.s)*130,24,58)**2; return S;
}
// the places in it where something is done
function tavStations(h,c,L,at,seat){
  const P=tavPlan(h), sk=shopKey(h.x,h.z), last=()=>L[L.length-1], up=()=>{ last().y+=HOUSE_G; return last(); };
  at(h,'hearth',P.hx,-P.D+1.25); if(h.wing){ const G=wingOf(h); at(h,'bench',(G.x0+G.x1)/2,G.z0+1.1); }
  at(h,'shop',P.bar.c,-P.D+2.6); Object.assign(last(),{shop:'tavern',sk}); at(h,'sign',shopX(h),P.D+0.5); Object.assign(last(),{shop:'tavern',sk,of:h,pl:[last().x,last().z,h.y+2.75]});   // (its name, over the bench outside, read from outside)
  for(const s of P.seats) seat(h,s); { const s=boardSet(h).seat; seat(h,s); last().fy=h.y+s.fl; }
  if(P.nook) for(const s of [-1,1]){ seat(h,{x:P.nook.x,z:P.nook.z+s*0.72,f:s>0?Math.PI:0,top:0.47}); up().fy=h.y+HOUSE_G; }
  for(const r of P.rooms){ at(h,'bed',...r.by); Object.assign(up(),{room:r.i,h,city:c}); at(h,'chest',...r.bx); Object.assign(up(),{room:r.i,h,city:c}); }
}

// ---- sitting ----
// (the owner, 28 Dec: "I'm also not a huge fan of the people sitting through the floor or sitting through the bench at the bars") People had been
// set down for the old block figures. Where someone's feet go when they sit on a seat with its middle at x, z and its top at that height: a
// little before it, so their thighs lie on it and their calves hang clear of its front (a child sits at the edge), and their shins' length under it, but
// never under the floor. f: the way they look, k: their size
const SITF=0.28, SITH=0.475;
function sitAt(x,z,top,floor,f,k){ const r=SITF-0.055*(1-k); return {x:x+Math.sin(f)*r,z:z+Math.cos(f)*r,y:Math.max(floor,top-SITH*k),face:f}; }
// is somebody on that seat already: one of the townsfolk, you, a friend
function seatTaken(x,z,y,me){ const by=o=>Math.abs(o.x-x)<0.55&&Math.abs(o.z-z)<0.55&&Math.abs(o.y-y)<1.6; if(me!==player&&player&&player.sit&&by({x:player.x,z:player.z,y:player.sit.y})) return true; for(const a of net.avatars) if(a.alive&&a.sit&&by(a)) return true; for(const m of mobs) if(m!==me&&!m.dead&&m.pose==='sit'&&Math.abs(m.x-x)<0.55&&Math.abs(m.z-z)<0.55&&Math.abs(m.lift-y)<1.6) return true; return false; }
// an evening's guest takes the first free place
function tavSit(m,h){
  const P=tavPlan(h), k=m.job==='child'?0.64:1, cs=Math.cos(h.ry), sn=Math.sin(h.ry), taken=new Set(m.city.folk.filter(o=>o!==m&&!o.dead&&o.poseH===h).map(o=>o.seat));
  for(let i=0;i<P.seats.length;i++){ if(taken.has(i)) continue; const s=P.seats[i], q=sitAt(h.x+s.x*cs+s.z*sn,h.z-s.x*sn+s.z*cs,h.y+s.top,h.y+FLOOR_TOP(),h.ry+s.f,k); if(player&&player.sit&&Math.hypot(player.x-q.x,player.z-q.z)<0.5||net.avatars.some(a=>a.alive&&a.sit&&Math.hypot(a.x-q.x,a.z-q.z)<0.5)) continue;
    doorHome(h); m.pose='sit'; m.poseH=h; m.seat=i; m.x=q.x; m.z=q.z; m.lift=q.y; m.face=m.faceS=q.face; m.moving=false; m.path=null; return true; }
  return false; }

// ---- the keeper: behind the bar at every hour, turning to whoever comes to it ----
function tavKeeper(c,fac){ const h=tavernOf(c); if(!h||!tavOf(h)||c.folk.some(m=>m.job==='keeper'&&!m.dead)) return; const m=makeCitizen(c,'keeper',fac,h.x,h.z,null); c.folk.push(m); keeperAI(m); m.faceS=m.face; }
function keeperAI(m){
  const h=tavernOf(m.city); m.moving=false; if(!h||!tavOf(h)){ m.hidden=true; m.rig.g.visible=false; return; }
  const p=rotL(h.x,h.z,h.ry,tavPlan(h).bar.c,-h.d/2+1.16); m.x=p[0]; m.z=p[1]; m.perch=h.y+FLOOR_TOP(); const dx=player.x-m.x, dz=player.z-m.z; m.face=h.ry+(dx*dx+dz*dz<12&&Math.abs(player.y-m.perch)<1.5?clamp(angW23(Math.atan2(dx,dz)-h.ry),-0.55,0.55):0);
}

// ---- a room for the night ----
// Paid for at the bar. It is yours till the next noon: its bed, its chest, its door standing open. Kept in your own record (pth().inn): which
// tavern, which room, till when. The others are told, so nobody is given a room that is taken (TAVF: tavern and room -> till when)
const TAV_FEE=5, TAVF=new Map();
const rentFee=h=>h.own&&h.own.inn?3:TAV_FEE;   // (edits172) by a road a night costs what it always did
function rentMine(k){ const r=pth().inn; return r&&r.k===k&&time<r.t?r.i:-1; }
const rentOk=s=>s.room!==undefined&&!!s.h&&rentMine(shopKey(s.h.x,s.h.z))===s.room;
function rentAct(stn,acts){
  const h=stn.in; if(!h||!tavOf(h)||rentMine(stn.sk)>=0) return; const k=['E','G','X','U','Y'].find(k=>!acts.some(a=>a.key===k)); if(!k) return;
  const o=SHOPS[stn.sk], own=!!(o&&o.o===MY_ID), i=tavPlan(h).rooms.findIndex(r=>!(time<(TAVF.get(stn.sk+'/'+r.i)||0))), fee=own?0:rentFee(h);
  acts.push({key:k,label:i<0?'🛏 A room for the night · all taken':'🛏 A room for the night'+(fee?' · '+fee+' 🪙':''),ok:i>=0&&(inv.coins||0)>=fee,run:()=>{ if(i<0||(inv.coins||0)<fee) return; if(fee) inv.coins-=fee; const t=Math.floor(time)+1.25; pth().inn={k:stn.sk,i,t}; net.ev({t:'room',k:stn.sk,i,till:t}); sfx('coin'); const d=doorsOf(h).find(d=>d.W.room===i); if(d) doorSet(d,1); floatText('🛏 Yours till noon'); renderRes(); }});
}
function rentWord(d){ if(typeof d.k==='string'&&SHOP_KEY.test(d.k)&&d.i>=0&&d.i<3&&+d.till<time+2.5) TAVF.set(d.k+'/'+(d.i|0),+d.till); }
function rentSleep(){ const night=nightAmount()>0.5; useBed(); player.food=Math.min(100,player.food+(night?35:10)); }
