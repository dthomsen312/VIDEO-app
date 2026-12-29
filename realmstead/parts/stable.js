// ================= your own stable, and what your horses learn (edits183) =================
// (the owner, 29 Dec: "The player should be able to create their own stable. At their stable, they should be able to upgrade, depending on their level
// and resources, their horse's", "the ability to walk through water or swim", "how high the horse can jump and how fast the horse can go", "how much
// health the horse has and if it has armor or not", "If a player loses track of their horse ... that horse will automatically return home. It will start
// walking on the pathway to get home. If this happens, another player can steal it", "the maximum being 3 horses") A timber stable on a stone foot: one
// loose box at first, then two, then three, a bay for the tack between them. Its horses are ordinary creatures of the world (mobs); what each has learnt
// goes with it in m.hr, whoever rides it.

// ---- the stable: where its parts stand, in its own frame (its horses look out toward +z) ----
// x: the boxes' middles; b: the posts' places at each size; gate: half the way out of a box; up, need: what the next box costs, and asks of you
const STAB={x:[1.2,-4.7,4.7],b:[[-2.95,-0.55,2.95],[-6.45,-2.95,-0.55,2.95],[-6.45,-2.95,-0.55,2.95,6.45]],z0:-3.35,z1:0.15,tack:-1.75,gate:0.95,roof:['#b3965a','#6f5844','#6b4437'],
  up:[{wood:70,planks:20,stone:20,coins:15},{wood:110,planks:50,bricks:40,coins:60}],need:[{l:5,r:1},{l:12,r:3}]};
const stalls=s=>clamp(s&&s.lvl|0||1,1,3);
// a box in the world: its horse's middle and the way it looks, and the place before its bars; where one stands to read the board in the tack bay
function stallSpot(s,i){ const r=s.ry||0, x=STAB.x[i]===undefined?STAB.x[0]:STAB.x[i], p=rotL(s.x,s.z,r,x,STAB.z0+1.3), q=rotL(s.x,s.z,r,x,STAB.z1+1.6); return {x:p[0],z:p[1],face:r,fx:q[0],fz:q[1]}; }
const stableDesk=s=>{ const p=rotL(s.x,s.z,s.ry||0,STAB.tack,-1.25); return {x:p[0],z:p[1]}; };
// its ground: dry, near level over all it may grow to, off the road (what is wrong with it, or nothing)
function stableBad(x,z,face){ let lo=1e9, hi=-1e9; for(let i=0;i<=6;i++) for(const v of [-3.5,-1.6,0.3,2.6]){ const p=rotL(x,z,face||0,-6.6+i*2.2,v), g=groundAt(p[0],p[1]); lo=Math.min(lo,g); hi=Math.max(hi,g); if(onRoad(p[0],p[1],1.2)) return 'Keep the road clear'; }
  return lo<0.6?'Cannot build on water':hi-lo>1.5?'A stable needs level ground':''; }

// ---- its pieces ----
// a manger of planks on legs, a rack of slats over it and the hay in it: along z, the wall at x = 0, open toward +x
const stabManger=()=>yWood('stabmanger',S=>{ S.stick([0.05,0.80,-0.62],[0.05,0.80,0.62],0.04,0.32,3); S.stick([0.44,0.78,-0.62],[0.44,0.78,0.62],0.04,0.28,7); S.stick([0.245,0.66,-0.6],[0.245,0.66,0.6],0.36,0.035,12); for(const e of [-1,1]){ S.stick([0.07,0.785,e*0.575],[0.42,0.785,e*0.575],0.035,0.25,15+e); S.stick([0.39,-0.35,e*0.47],[0.39,0.645,e*0.47],0.075,0.075,20+e,'a'); } });
const stabRack=()=>yWood('stabrack',S=>{ S.stick([0.07,1.27,-0.64],[0.07,1.27,0.64],0.06,0.07,3); S.stick([0.42,1.88,-0.64],[0.42,1.88,0.64],0.05,0.06,9); for(let i=0;i<9;i++) S.stick([0.075,1.29,-0.54+i*0.135],[0.42,1.865,-0.54+i*0.135],0.026,0.026,i*5+11,'az'); for(const e of [-1,1]) S.stick([0.02,1.93,e*0.59],[0.45,1.93,e*0.59],0.05,0.045,60+e); });
const stabFeed=()=>yLoft('stabfeed',()=>[[1.33,0.02,0.09,0.5],[1.5,0.06,0.12,0.53],[1.7,0.125,0.17,0.55],[1.86,0.175,0.215,0.55],[1.98,0.16,0.21,0.49],[2.07,0.09,0.2,0.36],[2.1,0.012,0.2,0.1]].map(([y,a,dx,b],j)=>yRing(14,a,b,y,(i,t)=>1+(j<2?0:0.05*Math.sin(t*5+j)+0.05*Math.sin(t*4+j*2)),dx,0)),{cap:2});
// a low heap of it: what lies in the manger, and where the nose comes down
const stabHeap=()=>yLoft('stabheap',()=>[[1.04,-0.12],[0.93,0.42],[0.62,0.82],[0.24,1]].map(([u,y],j)=>yRing(12,u,u,y,(i,t)=>1+0.07*Math.sin(t*3+j)+0.06*Math.sin(t*5+j*2))),{cap:2});
// a saddle, as it sits on its rail (along z, its front toward +z): the seat between its two rises, a flap to each side, a folded cloth under it
const stabSeat=()=>ySheet('stabseat',()=>yFill(-1,1,7,t=>{ const w=t<0?0.105+0.075*t*t:0.105-0.02*t+0.012*t*t, top=0.062+(t<0?0.085:0.075)*Math.pow(Math.abs(t),2.2); return yFill(-1,1,8,u=>{ const a=u*1.42; return [Math.sin(a)/0.9887*w,top-(1-Math.cos(a))*0.095,t*0.232]; }); }),{},true);
const stabFlap=()=>ySheet('stabflap',()=>yFill(0,1,7,v=>{ const w=v<0.55?0.125+0.05*Math.sin(v*2.6):0.174*Math.sqrt(Math.max(0.02,1-((v-0.55)/0.45)**2.4)); return yFill(-1,1,5,u=>[0.092+0.085*Math.sin(v*1.75),0.022-v*0.40,u*w+0.03*v]); }),{},true);
const stabCloth=()=>ySheet('stabcloth',()=>yFill(-1,1,3,t=>yFill(-1,1,12,u=>{ const a=Math.abs(u), e=u<0?-1:1, k=Math.max(0,(a-0.3)/0.7); return a<0.3?[u/0.3*0.082,0.052-0.022*(a/0.3)**2,t*0.31]:[e*(0.082+0.075*Math.sin(k*1.6)),0.030-k*0.33,t*0.31+0.004*Math.sin(k*5+t*2)]; })),{},true);
// how high the ground stands under it at its present size, over its own middle
function stabHigh(K,n){ let v=-9; const B=STAB.b[n-1]; for(let x=B[0]-0.2;x<B[n+1]+0.25;x+=0.8) for(let z=STAB.z0-0.2;z<STAB.z1+0.4;z+=0.6) v=Math.max(v,K.gy(x,z)); return v; }

BUILT.stable=(s,K,g)=>{
  const q=K.q, G=K.gy, n=stalls(s), A=STAB, B=A.b[n-1], x0=B[0], x1=B[B.length-1], z0=A.z0, z1=A.z1, w=x1-x0, d=z1-z0, xm=(x0+x1)/2, zm=(z0+z1)/2, straw=n===1, rc=A.roof[n-1], hi=stabHigh(K,n), H=hi+2.86, F=hi+0.42, P=hi+1.2, c=BWOOD.oak, old=YC.old, own=i=>A.x[i], xs=B.map(b=>b-xm);
  s._hi=hi; { const a=x0-0.02, b=x1+0.02, f=z1-0.1, L=[], m=22, sx=xm*0.7, rx=w/2+0.9; for(let i=0;i<=m;i++){ const t=Math.PI*(1-i/m); L.push([sx+Math.cos(t)*rx*(1+0.05*Math.sin(t*5+n)),f+Math.sin(t)*(4.2+0.35*Math.sin(t*4+n*2))+0.12*Math.sin(t)*Math.sin(t*9)]); } trod(K,0,0,3,3,'#75603f',[[b,z0+0.1],[b,f],[a,f],[a,z0+0.1]]); trod(K,0,0,3,3,'#75603f',L.reverse()); } K.shed(xm,zm,w,d,H,{xs,rh:1.45,c,straw,rc});
  // its stone foot, and a sill along it
  { const S=wallShape(), lo=(u0,u1,v)=>{ let m=9; for(let i=0;i<=8;i++) m=Math.min(m,G(u0+(u1-u0)*i/8,v)); return m-0.35; }, lz=u=>{ let m=9; for(let i=0;i<=5;i++) m=Math.min(m,G(u,z0+d*i/5+0.1)); return m-0.35; };
    S.box(x0-0.19,x1+0.19,lo(x0,x1,z0),F,z0-0.2,z0+0.17,'b'); for(const e of [-1,1]){ const u=e<0?x0:x1; S.box(u-(e<0?0.19:0.17),u+(e<0?0.17:0.19),lz(u),F,z0+0.17,z1+0.19,'bk'); } K.P(RUBBLE_S,S.geo('stabfoot'+n),'#8b857b'); }
  K.beam([x0-0.12,F+0.05,z0+0.02],[x1+0.12,F+0.05,z0+0.02],0.17,0.1,c); for(const u of [x0,x1]) K.beam([u,F+0.05,z0+0.1],[u,F+0.05,z1-0.08],0.17,0.1,c,'az');
  // walls of upright boards behind and at the sides, rails behind them; a window over each box's back
  const up=(px,pz,y0,y1,wx,wz,k)=>K.timber(k%5===2?'#7d6f5e':k%7===3?'#96866f':old).stick([px,y0,pz],[px,y1,pz],wx,wz,k), run=(L,f)=>{ const m=Math.round(L/0.236), e=L/m; for(let i=0;i<m;i++) f(-L/2+(i+0.5)*e,e-0.012,i); }, W0=hi+1.52, W1=hi+2.12, wins=A.x.slice(0,n);
  run(w+0.26,(t,e,i)=>{ const x=xm+t, k=i*5&63, win=wins.some(u=>Math.abs(x-u)<0.42+e/2); if(!win) up(x,z0-0.114,F-0.02,H-0.05-(i*7%5)*0.006,e,0.034,k); else { up(x,z0-0.114,F-0.02,W0,e,0.034,k); up(x,z0-0.114,W1,H-0.05-(i*7%5)*0.006,e,0.034,k); } });
  for(const u of wins){ for(const y of [W0-0.01,W1+0.01]) K.beam([u-0.56,y,z0-0.10],[u+0.56,y,z0-0.10],0.115,0.075,c); for(const e of [-1,1]) K.beam([u+e*0.465,W0+0.03,z0-0.10],[u+e*0.465,W1-0.03,z0-0.10],0.075,0.10,c,'az'); K.beam([u,W0+0.03,z0-0.10],[u,W1-0.03,z0-0.10],0.045,0.05,c,'az'); }
  for(const e of [-1,1]){ const u=e<0?x0:x1; run(d+0.2,(t,b,i)=>up(u+e*0.114,zm+t,F-0.02,H-0.12-(i*3%4)*0.007,0.034,b,i*5+20+e&63)); }
  for(let i=0;i+1<B.length;i++) for(const y of [F+0.62,H-0.42]) K.beam([B[i]+0.08,y,z0-0.07],[B[i+1]-0.08,y,z0-0.07],0.05,0.11,old,'az');
  for(const e of [-1,1]){ const u=(e<0?x0:x1)+e*0.07; for(const y of [F+0.62,H-0.62]) K.beam([u,y,z0+0.08],[u,y,z1-0.08],0.05,0.11,old,'az'); }
  // the gables, boarded up to the roof, a beam along their foot
  { const R=ridgeRoof(w+0.1,d,1.45,{f:0.48,b:0.48,l:0.3,r:0.3,open:true}), r0=H+0.09-seatOf(R,straw,1), top=(x,z)=>r0+R.Y(x-xm,z-zm)-underOf(straw,1)*0.8, S=wallShape();
    for(const e of [-1,1]){ const u=(e<0?x0:x1)+e*0.116; run(d+0.5,(t,b,i)=>{ const a=zm+t-b/2, f=zm+t+b/2, o=(i&1)*0.013, u0=u-0.017+o*e, u1=u+0.017+o*e, y0=H-0.06, ya=top(u,a), yf=top(u,f); if(Math.min(ya,yf)<y0+0.05) return; S.face([[u1,y0,f],[u1,y0,a],[u1,ya,a],[u1,yf,f]],[1,0,0]); S.face([[u0,y0,a],[u0,y0,f],[u0,yf,f],[u0,ya,a]],[-1,0,0]); S.face([[u0,y0,f],[u1,y0,f],[u1,yf,f],[u0,yf,f]],[0,0,1]); S.face([[u1,y0,a],[u0,y0,a],[u0,ya,a],[u1,ya,a]],[0,0,-1]); });
      K.beam([u+e*0.05,H-0.08,z0-0.24],[u+e*0.05,H-0.08,z1+0.24],0.075,0.15,c); }
    K.P(2.1,S.geo('stabgable'+n),old); }
  // the walls between: boards as high as a horse's back and more, a cap on them
  B.forEach((b,i)=>{ if(!i||i===B.length-1) return; const T=hi+2.06; run(d-0.2,(t,e,j)=>up(b,zm+t,G(b,zm+t)-0.2,T,0.036,e,j*7+i*3+5&63)); K.beam([b,T+0.03,z0+0.08],[b,T+0.03,z1-0.08],0.11,0.075,c,'az'); K.post(b,-1.755,T+0.014,0.10,c,0.10); });
  K.col(xm,z0-0.02,w/2+0.16,0.17,0,undefined,H); for(const e of [-1,1]) K.col((e<0?x0:x1)+e*0.03,zm,0.17,d/2+0.1,0,undefined,H); for(let i=1;i<B.length-1;i++) K.col(B[i],zm,0.06,d/2,0,undefined,hi+2.06);
  // each box: a low boarded front with the way out between two posts, straw underfoot, a manger and hay by the horse's head, a bucket
  s._bars=[]; s._box=[];
  for(let i=0;i<n;i++){ const cx=own(i), k=B.findIndex((b,j)=>b<cx&&B[j+1]>cx), bl=B[k], br=B[k+1], sg=i===1?-1:1, edge=sg>0?br===x1:bl===x0, wall=(sg>0?br:bl)-sg*(edge?0.18:0.022); K.thing();
    for(const e of [-1,1]) K.post(cx+e*(A.gate+0.07),z1,P+0.14,0.13,c);
    for(const [a,b,ea,eb] of [[bl+0.094,cx-A.gate-0.135,0,0.02],[cx+A.gate+0.135,br-0.094,0.02,0]]){ const L=b-a, m=Math.max(2,Math.round(L/0.2)); for(let j=0;j<m;j++){ const x=a+(j+0.5)*L/m; up(x,z1,x-L/m/2<x0+0.18||x+L/m/2>x1-0.18?F+0.006:G(x,z1)-0.12,P,L/m-0.01,0.034,i*17+j*9+3&63); } K.beam([a-ea,P+0.03,z1],[b+eb,P+0.03,z1],0.125,0.065,c,'az'); for(const y of [P-0.14,P-0.70]) K.beam([a-ea,y,z1-0.042],[b+eb,y,z1-0.042],0.05,0.1,old,'az'); }
    { const N=9, M=10, V=[], Nn=[], I=[], u0=bl+(bl===x0?0.185:0.056), u1=br-(br===x1?0.185:0.056), v0=z0+0.185, v1=z1+0.5; for(let j=0;j<=M;j++) for(let m=0;m<=N;m++){ const out=j===M, in0=j>0&&j<M-1, px=out||j===M-1?cx+(m/N-0.5)*2*(out?1.15:0.98)*(A.gate+(j===M-1?0:0.1)):u0+(u1-u0)*(m+(m&&m<N&&in0?(q()-0.5)*0.85:0))/N, pz=j>=M-1?(out?v1+(q()-0.5)*0.4:z1):v0+(z1-0.12-v0)*(j+(in0&&j<M-2?(q()-0.5)*0.85:0))/(M-2), y=G(px,pz), e=0.3, nx=G(px-e,pz)-G(px+e,pz), nz=G(px,pz-e)-G(px,pz+e), l=Math.hypot(nx,2*e,nz), bank=j===0||(m===0||m===N)&&j<M-1?0.13+q()*0.07:0; V.push(px,y+(out?-0.03:0.03+q()*0.065)+bank,pz); Nn.push(nx/l,2*e/l,nz/l); }
      for(let j=0;j<M;j++) for(let m=0;m<N;m++){ const a=j*(N+1)+m; if(q()<0.5) I.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2); else I.push(a,a+N+1,a+N+2,a,a+N+2,a+1); } K.P(5,lumpGeo(V,Nn,I,'stabstraw'+i+Math.round(s.x)+'_'+Math.round(s.z)),'#b39a63'); }
    // (the horse eats from the ground too: a little hay where its nose comes down)
    { const y=K.low(cx,-0.62,0.3); K.P(5,stabHeap(),YC.hay,cx+0.05,y+0.03,-0.62,1.1,0,0.46,0.12,0.3); }
    { const z=-0.98, y=G(wall-sg*0.3,z), r=sg>0?Math.PI:0; K.P(2,stabManger(),YC.oak,wall,y,z,r); K.P(0,stabHeap(),'#b08d52',wall-sg*0.245,y+0.7,z,0,0,0.17,0.13,0.55); K.P(2,stabRack(),YC.oak,wall,y,z,r); K.P(5,stabFeed(),YC.hay,wall,y,z,r); }
    K.goods(cx-sg*1.36,-0.32,i*2,[['bucket',0,0,0.6,1]]);
    // the board with its horse's name, on the front beside the way out; a halter on a peg over it
    K.thing(); { const x=cx+A.gate+0.43, z=z1+0.031; K.beam([x-0.27,P-0.3,z],[x+0.27,P-0.3,z],0.024,0.17,BWOOD.dark); s._box.push([x,P-0.3,z+0.0195]); }
    K.col((bl+cx-A.gate)/2,z1,(cx-A.gate-bl)/2,0.08,0,undefined,P); K.col((br+cx+A.gate)/2,z1,(br-cx-A.gate)/2,0.08,0,undefined,P); K.col(cx,z1,A.gate,0.07,0,undefined,P-0.1); s._bars[i]=K.cols[K.cols.length-1]; K.col(wall-sg*0.24,-0.98,0.23,0.62,0,undefined,G(wall,-0.98)+0.95); }
  // the tack bay: saddles on their rails, bridles on pegs, oats in a chest and sacks, a fork and a broom, the board with the horses' names
  { const bl=B[B.indexOf(-0.55)-1], br=-0.55, ax=A.tack, hz=z0+0.02, y=hi, sad=n>1?bl+0.022:bl+0.10, T=hi+1.62;
    K.thing(); for(const [z,k] of [[-2.42,0],[-1.42,1]].slice(0,n>1?2:1)){ K.log([sad,y+1.22,z],[sad+0.74,y+1.25,z],0.062,BWOOD.pale,2.25); K.beam([sad+0.02,y+0.92,z],[sad+0.4,y+1.18,z],0.05,0.06,c,'az'); K.P(0,stabCloth(),k?'#6d6250':K.fc,sad+0.40,y+1.262,z,QT,0); K.P(0,stabSeat(),k?'#5b3b25':'#6e4629',sad+0.40,y+1.262,z,QT,0); for(const e of [0,1]) K.P(0,stabFlap(),k?'#4d3220':'#5f3c23',sad+0.40,y+1.262,z,QT+e*Math.PI,0);
      for(const e of [-1,1]){ K.P(0,CGEO.fbox,'#3a2618',sad+0.44,y+1.03,z+e*0.186,0,0,0.028,0.42,0.006); K.P(0.3,yCord('stirrup',9,0.062,0.078,0,0.0085),'#6d6a64',sad+0.44,y+0.742,z+e*0.19,0,QT); } }
    K.thing(); K.beam([br-0.036,y+1.77,-3.14],[br-0.036,y+1.77,-1.9],0.024,0.12,BWOOD.pale); for(let j=0;j<3;j++){ const z=-2.95+j*0.42, u=br-0.05, Y=y+1.785-(j&1)*0.03, lc=['#4d3323','#3a271b','#5d4029'][j]; K.log([u+0.01,Y,z],[u-0.13,Y+0.03,z],0.016,BWOOD.pale,2.25); K.P(0,yCord('bridle',12,0.115,0.25,0,0.011),lc,u-0.075,Y-0.235,z,QT,QT); K.P(0,yCord('bridleb',9,0.085,0.09,0,0.0095),lc,u-0.088,Y-0.40,z+0.004,QT,QT); K.P(0,yCord('reins',12,0.06,0.42,0,0.0075),lc,u-0.106,Y-0.405,z-0.012,QT,QT); for(const e of [-1,1]) K.P(0.3,yCord('bitring',7,0.027,0.027,0,0.005),'#8a867e',u-0.09,Y-0.475,z+e*0.088,0,QT); }
    // the board: slate in a frame, hung from the rail over it
    K.thing(); K.P(0,CGEO.fbox,'#2a2d2e',ax,T,hz+0.012,0,0,1.06,0.64,0.018); for(const e of [-1,1]){ K.beam([ax-0.58,T+e*0.345,hz+0.012],[ax+0.58,T+e*0.345,hz+0.012],0.044,0.06,BWOOD.dark); K.beam([ax+e*0.555,T-0.315,hz+0.012],[ax+e*0.555,T+0.315,hz+0.012],0.06,0.044,BWOOD.dark,'az'); K.iron([ax+e*0.4,T+0.37,hz],[ax+e*0.4,H-0.4,hz-0.03],0.012,0.012,'az'); }
    s._slate=[ax,T,hz+0.0275]; { const p=K.W(ax,hz); s.desk={x:p[0],z:p[1],y0:s.y+T-0.38,y1:s.y+T+0.38,hx:0.6,hz:0.05,ry:s.ry||0}; }
    K.goods(ax,z0+0.5,0,[['chest',0,0,0,0.9],['lid',0,0,0,0.9],['sack',-0.78,0.02,0.4,1],['sack',-0.66,0.42,1.3,0.92],['bucket',0.72,0.06,0.2,1]]); K.col(ax-0.1,z0+0.52,0.86,0.28,0,undefined,G(ax,z0+0.5)+0.6);
    K.thing(); K.P(2,YD.fork(),YC.elm,br-0.39,G(br-0.39,-0.72)-0.02,-0.78,QT,0.17); K.lamp(-0.55,z1+0.09,H-3.0); }
  // before it: a trough, a rail to tie a horse to, a stone to mount from; hay beside it while the third box is not built
  K.yard('trough',-3.0,3.75,0.04); K.col(-3.0,3.75,1.02,0.38,0,undefined,G(-3,3.75)+0.62);
  { const a=[2.45,4.05], b=[4.55,4.05], ya=G(a[0],a[1]), yb=G(b[0],b[1]); K.thing(); K.log([a[0],ya-0.4,a[1]],[a[0],ya+1.04,a[1]],0.072); K.log([b[0],yb-0.4,b[1]],[b[0],yb+1.04,b[1]],0.072); K.log([a[0]-0.2,ya+0.95,a[1]],[b[0]+0.2,yb+0.95,b[1]],0.048,BWOOD.pale); K.col(3.5,4.05,1.2,0.09,0,undefined,Math.max(ya,yb)+1.05); }
  { const x=3.45, z=3.52, y=K.low(x,z,0.26); K.thing(); K.log([x,y-0.06,z],[x+0.012,y+0.43,z],0.25,'#6b5b49'); K.col(x,z,0.22,0.22,0,undefined,y+0.43); }
  if(n<3){ const x=5.05, z=-1.7; K.yard('hay',x,z,0.3,{y:K.low(x,z,1),S:1.3}); K.col(x,z,1.05,1.05); }
  s._bk=null; s._bm=null; stableBars(s,g); stableSigns(s,g); };
// the poles across each way out: in their sockets while its horse is in, stood against the front while it is out (one small shape, made again when that changes)
function stableBars(s,to){ const g=to||s.group; if(!g||!s._bars) return; const n=stalls(s); let k=''; for(let i=0;i<n;i++){ const on=!!stallHorse(s,i); k+=on?1:0; if(s._bars[i]) s._bars[i].off=!on; } if(k===s._bk&&s._bm&&s._bm.parent===g) return; s._bk=k;
  if(s._bm){ if(s._bm.parent) s._bm.parent.remove(s._bm); s._bm.geometry.dispose(); }
  const S=[roofShell(),roofShell()], P=s._hi+1.2, z=STAB.z1, G=(x,v)=>{ const p=rotL(s.x,s.z,s.ry||0,x,v); return groundAt(p[0],p[1])-s.y; }, rod=(j,a,b,sd)=>yRod(S[j],[a,[0,1,2].map(e=>(a[e]+b[e])/2+(e===1?0.008:0.005)),b],[0.044,0.047,0.041],9,sd);
  for(let i=0;i<n;i++) for(let j=0;j<2;j++){ const cx=STAB.x[i], e=STAB.gate+0.06;
    if(k[i]==='1'){ const y=P-(j?0.64:0.13); rod(j,[cx-e,y+0.012*(j?1:-1),z],[cx+e,y-0.012*(j?1:-1),z],i*9+j*4+3); }
    else { const x=cx-STAB.gate-0.36-j*0.17, y0=G(x,z+0.5)-0.03, y1=P+0.085, dz=0.5-0.115, l=Math.hypot(dz,y1-y0), u=2.02/l; rod(j,[x,y0,z+0.5],[x+0.03*(j?1:-1),y0+(y1-y0)*u,z+0.5-dz*u],i*9+j*4+3); } }
  const L=S.map((o,j)=>({g:o.geo('stabpole'),m:M4(),c:j?BWOOD.pale:'#94836b',surf:2,k:7,hid:0}));
  const m=new THREE.Mesh(mergeIdx(L),cityMat); m.castShadow=m.receiveShadow=true; m.customDepthMaterial=cityDepthMat; g.add(m); s._bm=m; }
// the names on the boxes and the board in the tack bay, painted on one picture: each box's horse, and on the slate how much it has learnt, a stroke of chalk a level
const SLATE_W=1024, SLATE_H=512;
function stableSigns(s,to){ const g=to||s.group; if(!g||!s._box) return; const n=stalls(s), L=[]; for(let i=0;i<n;i++){ const m=stallOwner(s,i); L.push(m?[horseName(m),horseRec(m).l.reduce((a,b)=>a+b,0)]:null); } const k=JSON.stringify(L); if(k===s._sig&&s._sm&&s._sm.parent===g) return; s._sig=k;
  if(!s._sc){ const c=s._sc=document.createElement('canvas'); c.width=SLATE_W; c.height=SLATE_H; const t=s._st=new THREE.CanvasTexture(c); t.anisotropy=4; s._smat=new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false}); }
  const c=s._sc.getContext('2d'); c.clearRect(0,0,SLATE_W,SLATE_H); c.textBaseline='middle';
  L.forEach((e,i)=>{ if(!e) return; c.textAlign='center'; c.font='600 58px Georgia'; c.fillStyle='rgba(20,12,6,.75)'; c.fillText(e[0],802,86+i*170,400); c.fillStyle='#e3c98d'; c.fillText(e[0],800,83+i*170,400);
    c.textAlign='left'; c.font='italic 44px Georgia'; c.fillStyle='rgba(232,229,220,.88)'; c.fillText(e[0],34,62+i*100,300); c.strokeStyle='rgba(232,229,220,.8)'; c.lineWidth=3.2; c.lineCap='round';
    for(let j=0;j<e[1];j++){ const x=330+Math.floor(j/5)*52+(j%5)*9, y=62+i*100; c.beginPath(); if(j%5===4){ c.moveTo(x-40,y+12); c.lineTo(x+2,y-12); } else { c.moveTo(x+(j*7%3)-1,y-17); c.lineTo(x-(j*5%3)+1,y+17); } c.stroke(); } });
  s._st.needsUpdate=true; if(s._sm){ if(s._sm.parent) s._sm.parent.remove(s._sm); s._sm.geometry.dispose(); }
  const V=[], N=[], U=[], I=[], quad=(x,y,z,w,h,u0,v0,u1,v1)=>{ const b=V.length/3; for(const [a,e] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ V.push(x+a*w/2,y+e*h/2,z); N.push(0,0,1); U.push(a<0?u0:u1,e<0?v0:v1); } I.push(b,b+1,b+2,b,b+2,b+3); };
  s._box.forEach((p,i)=>quad(p[0],p[1],p[2],0.5,0.155,(800-205)/SLATE_W,1-(83+i*170+64)/SLATE_H,(800+205)/SLATE_W,1-(83+i*170-64)/SLATE_H)); quad(s._slate[0],s._slate[1],s._slate[2],1.0,0.6,0,1-330/SLATE_H,550/SLATE_W,1);
  const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(V,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); G.setIndex(I); const m=new THREE.Mesh(G,s._smat); m.receiveShadow=true; m.userData.paint=1; g.add(m); s._sm=m; }
// what goes with a stable that is taken down: its painted picture
function stableDrop(s){ if(s._st) s._st.dispose(); if(s._smat) s._smat.dispose(); if(s._sm) s._sm.geometry.dispose(); if(s._bm) s._bm.geometry.dispose(); s._st=s._smat=s._sc=s._sm=s._bm=null; }

// ---- what a horse knows ----
// six kinds of level, each behind your own level (l) or your step in the world (r) and paid for; v: what it is worth at each, in few words
const HUP=[
  {id:'swim',n:'Swim',max:3,v:['Knee deep','Chest deep','Swims','Swims fast'],c:[{grain:10,coins:8},{grain:25,fiber:8,coins:35},{grain:45,fiber:16,coins:110}],need:[{l:2},{l:6,r:2},{l:12,r:3}]},
  {id:'jump',n:'Leap',max:4,v:['1.5 m','1.8 m','2.1 m','2.4 m','2.8 m'],c:[{wood:20,grain:8},{wood:40,grain:16,coins:15},{planks:24,grain:28,coins:45},{planks:45,grain:45,coins:110}],need:[{l:2},{l:5,r:1},{l:9,r:2},{l:15,r:4}]},
  {id:'speed',n:'Speed',max:5,v:['61 km/h','64 km/h','67 km/h','70 km/h','73 km/h','76 km/h'],c:[{grain:12},{grain:20,iron:4},{grain:30,iron:8,coins:30},{grain:45,steel:4,coins:70},{grain:60,steel:8,coins:140}],need:[{l:1},{l:3},{l:7,r:2},{l:11,r:3},{l:16,r:5}]},
  {id:'health',n:'Health',max:5,v:['60','85','115','150','190','240'],c:[{grain:15},{grain:25,coins:12},{grain:40,coins:35},{grain:60,coins:75},{grain:85,coins:140}],need:[{l:1},{l:4},{l:8,r:2},{l:12,r:3},{l:16,r:4}]},
  {id:'armour',n:'Armour',max:3,v:['None','Leather','Mail','Plate'],c:[{fiber:12,coins:30},{iron:24,fiber:8,coins:60},{steel:16,fiber:10,coins:170}],need:[{l:5,r:2},{l:10,r:3},{l:16,r:5}]},
  {id:'bond',n:'Bond',max:3,v:['Strays','Walks home','Stays near','Comes'],s:{3:'Hold E'},c:[{grain:15,coins:5},{grain:30,coins:35},{grain:50,coins:100}],need:[{l:2},{l:6,r:2},{l:11,r:3}]}];
const HI={}; HUP.forEach((k,i)=>HI[k.id]=i);
const HHP=[60,85,115,150,190,240], HLEAP=[1.5,1.8,2.1,2.4,2.8], HGUARD=[0,0.25,0.45,0.65], HWADE=[0.75,1.28];
const HNAME='Bramble,Ash,Rowan,Sorrel,Thistle,Juniper,Flint,Hazel,Barley,Clover,Ember,Fern,Heath,Linden,Maple,Nettle,Pepper,Quill,Sable,Tansy,Umber,Vetch,Willow,Yarrow,Acorn,Birch,Cobble,Dapple,Elder,Finch,Gorse,Harrow,Jasper,Kestrel,Larch,Moss,Otter,Plum,Raven,Smoke,Teasel,Wren,Cricket,Marrow,Copper,Dusk,Pippin,Saffron'.split(',');
// its record, which goes with it wherever it goes: its name (n), its levels (l), what it wears (w: 0 the best it has, else that kind plus one), its stable (s) and box (i)
const horseRec=m=>m.hr||(m.hr={n:-1,l:[0,0,0,0,0,0],w:0,s:0,i:0});
const horseClean=o=>{ const L=o&&Array.isArray(o.l)?o.l:[]; return {n:clamp(o&&o.n===undefined?-1:o.n|0,-1,HNAME.length-1),l:HUP.map((k,i)=>clamp(L[i]|0,0,k.max)),w:clamp(o&&o.w|0,0,4),s:Math.max(0,o&&o.s|0),i:clamp(o&&o.i|0,0,2)}; };
const horseName=m=>{ const n=horseRec(m).n; return HNAME[n<0?((m.id|0)*7+3)%HNAME.length:n]; };
const horseLv=(m,k)=>m&&m.kind==='horse'&&m.hr?m.hr.l[HI[k]]|0:0;
const horseArm=m=>{ const h=m.hr; return !h?0:h.w?Math.min(h.w-1,h.l[4]):h.l[4]; };
const horseSpd=m=>1+0.05*horseLv(m,'speed');
const horsesOf=uid=>mobs.filter(m=>m.kind==='horse'&&m.tamed&&!m.dead&&m.owner===uid&&!m.rentedTill);
const stablesOf=uid=>structs.filter(s=>s.type==='stable'&&s.owner===uid);
const horseCap=uid=>clamp(stablesOf(uid).reduce((n,s)=>n+stalls(s),0),1,3);
// may you take on another? With no stable of yours the one you had goes its own way instead
const horseRoom=uid=>!stablesOf(uid).length||horsesOf(uid).length<horseCap(uid);
const ownerAtHand=m=>m.owner===MY_ID?(player&&player.alive?player:null):avByUid(m.owner);
// its health is what its level gives, and it wears what it has
function horseFit(m){ const h=horseRec(m), was=m.maxHp||60; m.maxHp=HHP[h.l[3]]; m.hp=clamp(m.hp+Math.max(0,m.maxHp-was),0,m.maxHp); m.bardK=undefined; }
// one that has just become somebody's: a name none of theirs has yet
function horseNew(m,uid){ const h=horseRec(m), had=new Set(horsesOf(uid).filter(o=>o!==m).map(o=>horseName(o))); if(h.n<0||had.has(HNAME[h.n])){ let n=((m.id|0)*7+3)%HNAME.length; for(let k=0;k<HNAME.length&&had.has(HNAME[n]);k++) n=(n+5)%HNAME.length; h.n=n; }
  if(!stablesOf(uid).length){ const L=horsesOf(uid).filter(o=>o!==m); if(L.length) horseLoose(L[0]); } horseFit(m); }
// let go: it is nobody's again
function horseLoose(m){ horseGone(m); m.tamed=false; m.owner=undefined; m.hr=null; m.lv=null; m.home=null; m.maxHp=60; m.hp=Math.min(60,m.hp); if(m.rig&&m.rig.saddle) m.rig.saddle.visible=false; }
// a horse leaves its box for good (dead, stolen, let go): the stable keeps what it had taught it, and the next one there starts a level lower in each
function horseGone(m){ const h=m.hr; if(!h) return; const s=h.s&&structById.get(h.s); if(s&&s.type==='stable'&&h.l.some(v=>v>0)){ s.mem=s.mem||[null,null,null]; s.mem[h.i]=h.l.slice(); } h.s=0; h.i=0; }
const memClean=o=>Array.isArray(o)&&o.length<=3&&o.some(v=>Array.isArray(v))?[0,1,2].map(i=>Array.isArray(o[i])?HUP.map((k,j)=>clamp(o[i][j]|0,0,k.max)):null):undefined;

// ---- whose box is whose ----
// a place on the line through a box, z along the stable's own depth
const stallAtZ=(a,z)=>rotL(a.s.x,a.s.z,a.s.ry||0,STAB.x[a.i],z);
const stallOf=m=>{ const h=m.hr, s=h&&h.s?structById.get(h.s):null; return s&&s.type==='stable'&&h.i<stalls(s)?{s,i:h.i}:null; };
function horseIn(m){ if(m.ridden||m.thf) return false; const a=stallOf(m); if(!a) return false; const p=stallSpot(a.s,a.i); return Math.abs(m.x-p.x)+Math.abs(m.z-p.z)<0.25&&Math.cos((m.face||0)-p.face)>0.985; }
const stallOwner=(s,i)=>mobs.find(m=>m.kind==='horse'&&!m.dead&&m.tamed&&m.hr&&m.hr.s===s.id&&m.hr.i===i)||null;
const stallHorse=(s,i)=>{ const m=stallOwner(s,i); return m&&horseIn(m)?m:null; };
const stallFree=s=>{ for(let i=0;i<stalls(s);i++) if(!stallOwner(s,i)) return i; return -1; };
function horseReg(m,s,i){ const h=horseRec(m), L=s.mem&&s.mem[i]; h.s=s.id; h.i=i; if(L){ h.l=h.l.map((v,j)=>Math.max(v,(L[j]|0)-1)); s.mem[i]=null; if(!s.mem.some(v=>v)) s.mem=undefined; } horseFit(m); noteTo(m.owner,horseName(m)+' has a stall.','#d8ae57'); }

// ---- prices ----
const needOk=n=>pth().l>=(n.l||0)&&myStep().i>=(n.r||0), needTxt=n=>'Level '+n.l+(n.r?' · '+STEPS[n.r].n:'');
function priced(c,need){ return {st:!needOk(need)?'lock':hasCost(c)?'can':'dear',c,need:needTxt(need)}; }
function horseNext(m,k){ const u=HUP[HI[k]], l=horseRec(m).l[HI[k]]; return l>=u.max?{st:'off',c:null,need:''}:priced(u.c[l],u.need[l]); }
const stallNext=s=>stalls(s)>=3?null:priced(STAB.up[stalls(s)-1],STAB.need[stalls(s)-1]);
function horseTeach(m,k){ const h=horseRec(m), i=HI[k]; if(h.l[i]>=HUP[i].max) return; h.l[i]++; if(k==='armour') h.w=0; horseFit(m); }
function horseUp(m,k){ if(m.owner!==MY_ID) return false; const e=horseNext(m,k); if(e.st!=='can') return false; pay(e.c); const l=horseRec(m).l[HI[k]]+1; if(net.guest()){ net.req({op:'hup',id:m.id,k,l}); m.hrT=performance.now()+1600; } horseTeach(m,k); addXp('building',2); tally('horseup'); sfx('quest'); burst(m.x,(m.y||0)+1.5,m.z,'#ffd98a',10); renderRes(); return true; }
function stableGrow(s){ if(stalls(s)>=3) return; s.lvl=stalls(s)+1; rebuildStruct(s); }
function stableUp(s){ const e=stallNext(s); if(!e||e.st!=='can') return false; pay(e.c); if(net.guest()) net.req({op:'stup',id:s.id,l:stalls(s)+1}); else stableGrow(s); addXp('building',5); sfx('build'); sfx('quest'); renderRes(); return true; }
function horseWear(m,w){ if(m.owner!==MY_ID) return; horseRec(m).w=w; m.bardK=undefined; if(net.guest()){ net.req({op:'hwear',id:m.id,w}); m.hrT=performance.now()+1600; } sfx('clash',0.3); }
function horseLet(m){ if(m.owner!==MY_ID||m.ridden) return; if(net.guest()) net.req({op:'hlet',id:m.id}); else horseLoose(m); }

// ---- in the saddle ----
// it won't go where the water is deeper than it has learnt (along the bank it will); a leap may carry it over
function horseWet(h,x,z){ const n=horseLv(h,'swim'); if(h.kind!=='horse'||n>1||frozen()||player.y>0.4||(player.standTop>-0.5&&player.y>player.standTop-0.1)) return false; const b=waterBed(x,player.y,z,groundAt(x,z)); return b<-HWADE[n]&&b<(player.bedW===undefined?0:player.bedW)-0.002; }
// a blow to you up there falls on the horse as well: a third of it, less what its armour turns; what is left for you
function horseBlow(h,dmg){ const d=dmg*0.35*(1-HGUARD[horseArm(h)]); if(net.guest()) net.req({op:'hhit',id:h.id,dmg:Math.round(d*10)/10}); else horseHurt(h,d); return dmg*0.65; }
function horseHurt(h,d){ if(h.dead) return; h.hp-=d; h.hurt=0.2; if(Math.random()<0.5) sfxAt('whinny',h.x,h.z,0.8); if(h.hp<=0) killMob(h,false); }
// off its back without wanting to: it fell under you, or stands where it cannot swim (it goes back to where it last stood dry)
function horseThrow(h){ const dead=h.dead; dismount(); if(dead){ player.vy=4.2; player.grounded=false; player.jumped=true; player.hurt=0.35; } else if(h.dryAt){ h.x=h.dryAt[0]; h.z=h.dryAt[1]; h.home={x:h.x,z:h.z}; if(net.guest()) net.req({op:'ride',id:h.id,on:0,x:r2(h.x),z:r2(h.z)}); } }
// how high a ridden horse's feet are: its rider's own height, leaping and swimming too
const rideY=m=>{ if(player.riding===m) return player.y; for(const a of net.avatars) if(a.ride===m.id) return a.y; return null; };
const horseSwims=m=>m.kind==='horse'&&!!m.hr&&m.hr.l[0]>1;
// (one that swims without a rider floats as high as with one)
const horseFloat=(m,y)=>y<-1.3&&horseSwims(m)&&!frozen()&&floatY(m.x,y,m.z)>-1e8?-1.3:y;
// its body: nose up as it takes off and down as it lands, head high in the water
function horsePose(R,m,dt){ const o=R.beast?R.beast.g:R.inner; if(!o) return; const y=m.y||0, v=m._py===undefined?0:clamp((y-m._py)/Math.max(dt,1e-3),-12,12); m._py=y; const air=m.ridden&&Math.abs(v)>1.6&&y>groundAt(m.x,m.z)+0.12, wet=y<-1.1&&groundAt(m.x,m.z)<y-0.2; m._pt=lerp(m._pt||0,air?clamp(-v*0.034,-0.34,0.30):wet?-0.13:0,Math.min(1,dt*(air?9:5)));
  if(Math.abs(m._pt)>0.002){ o.rotation.x=m._pt; o.position.y=1.4*(1-Math.cos(m._pt)); o.position.z=-1.4*Math.sin(m._pt); m._pp=1; } else if(m._pp){ m._pp=0; o.rotation.x=0; o.position.y=0; o.position.z=0; } }

// ---- left to itself ----
// (the owner: "without any upgrades, the horse will just walk away randomly", "the horse will return home in 30 minutes", "your horse returning to you, or
// roughly staying around you") While you are near it stands where you got off, and goes into its box by itself when that is close. You gone three quarters
// of a minute, it strays; or walks home by the roads; or keeps by you; or comes when it is called. m.lv: {k: what it does, t: how long, a: how long alone}
const HNEAR=60, HWAIT=45, HHOME=26*60, HSEEN=70; let HBUD=0;
const hseen=(x,z,r)=>humans().some(h=>Math.hypot(h.x-x,h.z-z)<r);
const hopen=(x,z)=>groundAt(x,z)>0.5&&slopeAt(x,z)<0.6&&!cityOf(x,z,6);
function horseMind(m,dt){
  if(m.rentedTill||!m.owner) return false;
  const h=horseRec(m), V=m.lv||(m.lv={k:horseIn(m)?'in':'by',t:0,a:0,T:0,q:0}), O=ownerAtHand(m), d=O?Math.hypot(O.x-m.x,O.z-m.z):1e9, b=h.l[5]; let a=stallOf(m); if(h.s&&(!a||a.s.owner!==m.owner)){ h.s=0; h.i=0; a=null; }
  const go=k=>{ V.k=k; V.t=0; V.p=V.j=V.g=null; m.stuck=0; m.nav=null; }, stay=()=>{ go('by'); V.a=0; m.home={x:m.x,z:m.z}; m.goal=null; };
  V.t+=dt; V.a=d>HNEAR?V.a+(O||b&&a?dt:0):0;   // (its owner not in the world at all: an untaught one stays where it was left)
  if(m.thf){ const t=mobs.find(q=>q.id===m.thf&&!q.dead); if(!t&&V.w!==m.thf||t&&t.hm!==m.id){ m.thf=0; stay(); return true; } if(!t){ horseLost(m); return true; } V.w=m.thf; if(Math.hypot(t.x-m.x,t.z-m.z)>2.1) moveMob(m,t.x,t.z,4.4,dt); else m.moving=false; return true; }
  const P=a&&stallSpot(a.s,a.i);
  if(V.k==='in'){ if(!a){ stay(); return true; } m.x=P.x; m.z=P.z; m.face=P.face; m.moving=false; m.goal=null; m.hp=Math.min(m.maxHp,m.hp+dt*1.2); return true; }
  if(V.k==='by'){
    if((V.q-=dt)<=0){ V.q=0.5; if(!h.s){ let best=null, bd=14; for(const s of stablesOf(m.owner)){ const e=Math.hypot(s.x-m.x,s.z-m.z), i=e<bd?stallFree(s):-1; if(i>=0){ bd=e; best=[s,i]; } } if(best) horseReg(m,best[0],best[1]); }
      else if(P&&Math.hypot(P.fx-m.x,P.fz-m.z)<15&&V.t>1.2&&d>2.2&&!V.c){ go('to'); return true; } }
    if(b>1&&O&&d>14&&d<90){ go('with'); return true; }
    if(V.a>(b>1?20:HWAIT)){ V.T=0; V.c=0; go(b&&a?'home':'roam'); noteTo(m.owner,horseName(m)+(b&&a?' is walking home.':' has strayed.'),'#d8ae57'); V.d=O?Math.atan2(m.x-O.x,m.z-O.z)+rand(-0.8,0.8):rand(0,6.28); return true; }
    if(V.c&&V.t>25) V.c=0;
    return false; }
  if(V.k==='with'){ if(!O||d>90){ if(V.a>20||!O){ V.T=0; go(a?'home':'roam'); } else moveMob(m,O?O.x:m.x,O?O.z:m.z,12,dt); return true; } if(d<9){ stay(); m.moving=false; return true; } moveMob(m,O.x,O.z,clamp((d-7)*0.85,1.6,12.5),dt); if(m.stuck>9&&!hseen(m.x,m.z,40)){ const p=horseSpot(O); if(p){ m.x=p[0]; m.z=p[1]; m.stuck=0; } } return true; }
  if(V.k==='roam'){ if(!O||d<12){ stay(); return true; } if(V.w>0){ V.w-=dt; m.moving=false; return true; }
    if(!V.g){ for(let k=0;k<9&&!V.g;k++){ const e=V.d+rand(-0.7,0.7)*(1+k*0.5), l=rand(12,35), x=m.x+Math.sin(e)*l, z=m.z+Math.cos(e)*l; if(hopen(x,z)){ V.g=[x,z]; V.d=e; } } if(!V.g){ V.d+=rand(1.5,4); V.w=2; return true; } }
    if(moveMob(m,V.g[0],V.g[1],2.0,dt)||m.stuck>3){ if(m.stuck>3) V.d+=rand(0.8,2.2); m.stuck=0; V.g=null; V.w=rand(4,18); } return true; }
  // called: out of its box, or from wherever it is; from very far it is there by and by, from where nobody looks
  if(V.k==='out'){ const l=P?Math.hypot(P.fx-m.x,P.fz-m.z):0; if(l<0.4||V.t>6){ go('come'); return true; } const st=Math.min(l,dt*2.2); m.x+=(P.fx-m.x)/l*st; m.z+=(P.fz-m.z)/l*st; m.face=P.face; m.moving=true; m.speedNow=2.2; m.walk+=st*0.55; return true; }
  if(V.k==='far'){ if(!O){ stay(); return true; } if((V.w-=dt)>0) return false; const p=horseSpot(O); if(p){ m.x=p[0]; m.z=p[1]; m.face=Math.atan2(O.x-m.x,O.z-m.z); } go('come'); return true; }
  if(V.k==='come'){ if(!O||V.t>75){ stay(); return true; } if(d<4.2){ stay(); V.c=1; sfxAt('whinny',m.x,m.z,0.8); return true; } moveMob(m,O.x,O.z,clamp((d-3)*1.3,1.6,14),dt); if((m.stuck>5||V.t>40)&&!hseen(m.x,m.z,30)){ const p=horseSpot(O); if(p){ m.x=p[0]; m.z=p[1]; m.stuck=0; } } return true; }
  if(!a){ stay(); return true; }
  if(V.k==='home'){ V.T+=dt; if(O&&d<9){ stay(); return true; }
    if(V.T>HHOME&&!hseen(m.x,m.z,HSEEN)&&!hseen(P.x,P.z,HSEEN)){ m.x=P.x; m.z=P.z; m.face=P.face; go('in'); return true; }
    if(!V.p){ if(!V.j) V.j=armyPathGen(m.x,m.z,P.fx,P.fz); m.moving=false; const t0=performance.now(); while(HBUD>0){ const r=V.j.next(); if(r.done){ V.p=(r.value&&r.value.length?r.value:[[m.x,m.z]]).concat([[P.fx,P.fz]]); V.j=null; V.i=0; let l=0, bd=1e9; for(let k=1;k<V.p.length;k++) l+=Math.hypot(V.p[k][0]-V.p[k-1][0],V.p[k][1]-V.p[k-1][1]); V.v=clamp(l/(HHOME-120),1.7,4.2); for(let k=0;k<Math.min(6,V.p.length);k++){ const e=Math.hypot(V.p[k][0]-m.x,V.p[k][1]-m.z); if(e<bd){ bd=e; V.i=k; } } break; } if(performance.now()-t0>HBUD) break; } HBUD-=performance.now()-t0; return true; }
    const q=V.p[V.i]; if(!q||Math.hypot(P.fx-m.x,P.fz-m.z)<1.2){ go('to'); return true; } moveMob(m,q[0],q[1],V.v,dt); if(m.stuck>12&&!hseen(m.x,m.z,HSEEN)&&!hseen(q[0],q[1],HSEEN)){ m.x=q[0]; m.z=q[1]; m.stuck=0; } if(Math.hypot(q[0]-m.x,q[1]-m.z)<1.4||m.stuck>16){ V.i++; m.stuck=0; } return true; }
  // the last steps: to the front of its box, round, straight in at the gap, and round again on the spot about its own middle, its head away from the manger
  if(V.k==='to'){ const q=stallAtZ(a,2.45), e=Math.hypot(q[0]-m.x,q[1]-m.z); if(e<0.5||moveMob(m,q[0],q[1],2.0,dt)||(V.t>9&&e<1.7)){ go('turn'); V.o=[m.x,m.z,m.face||0]; } else if(V.t>40){ if(!hseen(m.x,m.z,25)){ m.x=P.x; m.z=P.z; m.face=P.face; go('in'); } else stay(); } return true; }
  if(V.k==='turn'){ const [ox,oz,of]=V.o, i=stallAtZ(a,-1.475), back=Math.atan2(i[0]-ox,i[1]-oz), df=Math.atan2(Math.sin(back-of),Math.cos(back-of)), T0=0.25+Math.abs(df)/2.4, L=Math.hypot(i[0]-ox,i[1]-oz), T1=T0+L/1.25, T2=T1+2.9, u=V.t, r=P.face, sg=a.i===1?-1:1; m.moving=true; m.speedNow=1.3; m.goal=null;
    if(u<T0){ m.face=of+df*smooth(0,1,u/T0); m.walk+=dt*0.4; return true; }
    if(u<T1){ const k=(u-T0)/(T1-T0), nx=ox+(i[0]-ox)*k, nz=oz+(i[1]-oz)*k; if(humans().some(e=>Math.hypot(e.x-nx-Math.sin(back)*1.3,e.z-nz-Math.cos(back)*1.3)<0.9)){ V.t-=dt; m.moving=false; return true; } m.x=nx; m.z=nz; m.face=back; m.walk+=dt*0.7; return true; }
    if(u<T2){ const k=smooth(0,1,(u-T1)/(T2-T1)), w=Math.sin(k*Math.PI), f=-sg*Math.PI*(1-k), mx=-sg*0.15*w-0.225*Math.sin(f), mz=lerp(-1.7,-1.825,k)-0.06*w-0.225*Math.cos(f), p=rotL(a.s.x,a.s.z,r,STAB.x[a.i]+mx,mz); m.x=p[0]; m.z=p[1]; m.face=r+f; m.walk+=dt*0.5; return true; }
    go('in'); noteTo(m.owner,horseName(m)+' is in its stall.','#d8ae57'); return true; }
  return false;
}
// open ground 60 to 90 m from someone, out of everyone's sight, on dry land that leads to them
function horseSpot(O){ for(let k=0;k<30;k++){ const a=O===player?Math.atan2(-camFwd().x,-camFwd().z)+(Math.random()-0.5)*(0.8+k*0.12):Math.random()*6.283, d=62+Math.random()*28, x=O.x+Math.sin(a)*d, z=O.z+Math.cos(a)*d; if(hopen(x,z)&&!hseen(x,z,55)) return [x,z]; } return null; }
// ---- calling it ----
// it hears you within 140 m and runs; from farther off it is on its way, and there within the minute
function horseCome(m){ const O=ownerAtHand(m); if(!O||m.dead||m.ridden||m.thf||horseLv(m,'bond')<3) return false; const V=m.lv=m.lv||{T:0,q:0,a:0}, d=Math.hypot(O.x-m.x,O.z-m.z); V.t=0; V.g=V.p=V.j=null; V.w=clamp(d/28,3,35); V.k=d>140?'far':horseIn(m)?'out':'come'; m.stuck=0; return true; }
const HCALL={last:0,hold:0};
function horseCall(){ if(!player.alive||player.riding) return false; const L=horsesOf(MY_ID).filter(m=>!m.ridden&&!m.thf&&horseLv(m,'bond')>2); if(!L.length) return false; const D=m=>Math.hypot(m.x-player.x,m.z-player.z)-(m.id===HCALL.last?1e4:0); L.sort((a,b)=>D(a)-D(b));
  if(SND&&SND.ctx&&sndOn()){ sTone('sine',1650,2350,0.17,0.05); sTone('sine',2350,1750,0.3,0.05,0.19); } if(net.guest()) net.req({op:'hcall',id:L[0].id}); else horseCome(L[0]); return true; }
// E held with nothing before you to use it on
function horseKey(dt){ const H=HCALL; if(!keys.KeyE||player.riding||anyOverlay()){ H.hold=0; return; } if(H.hold<0) return; if(!H.hold&&getActions().some(a=>a.key==='E'&&a.ok)){ H.hold=-1; return; } H.hold+=dt; if(H.hold>0.45){ H.hold=-1; horseCall(); } }

// ---- horse thieves ----
// (the owner: "If this happens, another player can steal it") A horse left alone in the open, away from its owner and its stall, may be taken: by another player, or
// now and then (about once in a hundred minutes of its time alone, never in a town) by an outlaw who walks up, takes it by the bridle and leads it off. Come near him and he lets go
const HTHIEF={every:6000};
function horseOpen(m,uid){ if(!m||m.kind!=='horse'||m.dead||!m.tamed||!m.owner||m.owner===uid||m.ridden||m.thf||m.rentedTill||horseIn(m)) return false; const O=ownerAtHand(m); return !O||Math.hypot(O.x-m.x,O.z-m.z)>30; }
function horseTake(m,uid){ const was=m.owner, name=horseName(m); horseGone(m); m.owner=uid; m.thf=0; m.lv=null; noteTo(was,(nameOf(uid)||'Someone')+' took '+name+'.','#d0614f',true); horseNew(m,uid); }
function horseLost(m){ noteTo(m.owner,horseName(m)+' is gone.','#d0614f',true); horseGone(m); m.dead=true; if(m.rig.beast) beastDrop(m.rig); scene.remove(m.rig.g); }
function horseFell(m){ if(m.hm){ const h=mobs.find(q=>q.id===m.hm); if(h&&h.thf===m.id) h.thf=h.hth=0; m.hm=0; } if(m.kind!=='horse'||!m.tamed||!m.owner||m.rentedTill) return; noteTo(m.owner,horseName(m)+' has died.','#d0614f',true); horseGone(m); }
function thiefSend(m){ if(net.guest()||m.hth||m.ridden||m.dead||horseIn(m)) return null; let p=null; for(let k=0;k<50&&!p;k++){ const a=Math.random()*6.283, d=44+Math.random()*16, x=m.x+Math.sin(a)*d, z=m.z+Math.cos(a)*d; if(hopen(x,z)&&!hseen(x,z,k<30?60:38)) p=[x,z]; } if(!p) return null;
  outlawFac(); const t=spawnUnit('soldier',OUT,p[0],p[1],'camp',{traffic:true}); t.name='Horse thief'; t.hm=m.id; t.hT=0; t.hh=0; m.hth=t.id; return t; }
function thiefMind(t,dt){ const m=mobs.find(q=>q.id===t.hm&&!q.dead), h=nearestHuman(t.x,t.z), off=()=>{ if(m){ if(m.thf===t.id) m.thf=0; if(m.hth===t.id) m.hth=0; } t.hm=0; return false; };
  if(!m||m.ridden||m.thf&&m.thf!==t.id||horseIn(m)||t.yielded||t.hurt>0||h.d<10){ if(h.d<10) t.enemy=h.h; return off(); }
  t.hT+=dt; t.think=1;
  if(!m.thf){ const d=Math.hypot(m.x-t.x,m.z-t.z); if(d>2.0){ t.hh=0; moveMob(t,m.x,m.z,d>14?3.4:2.0,dt); if(t.stuck>9||t.hT>160) return off(); } else { t.moving=false; t.face=Math.atan2(m.x-t.x,m.z-t.z); if((t.hh+=dt)>2.5){ m.thf=t.id; m.stuck=0; t.hT=0; t.ho=[m.x,m.z]; t.hg=null; sfxAt('whinny',m.x,m.z,1); noteTo(m.owner,'A thief has '+horseName(m)+'.','#d0614f',true); } } return true; }
  if(!t.hg||t.stuck>4||Math.hypot(t.hg[0]-t.x,t.hg[1]-t.z)<4){ const a0=h.h?Math.atan2(t.x-h.h.x,t.z-h.h.z):rand(0,6.283); t.hg=null; t.stuck=0; for(let k=0;k<16&&!t.hg;k++){ const a=a0+(k&1?1:-1)*Math.ceil(k/2)*0.35, x=t.x+Math.sin(a)*60, z=t.z+Math.cos(a)*60; if(hopen(x,z)&&groundAt(t.x+Math.sin(a)*25,t.z+Math.cos(a)*25)>0.3) t.hg=[x,z]; } if(!t.hg) t.hg=[t.x+rand(-30,30),t.z+rand(-30,30)]; }
  moveMob(t,t.hg[0],t.hg[1],Math.hypot(m.x-t.x,m.z-t.z)>4.5?1.6:3.4,dt);
  if((t.hT>110||Math.hypot(t.x-t.ho[0],t.z-t.ho[1])>260)&&!hseen(m.x,m.z,HSEEN)){ horseLost(m); t.dead=true; scene.remove(t.rig.g); }
  return true; }

// ---- what you may do with a horse before you ----
// yours: ride it. A wild one: tame it for two grain. Another's, left alone: take it. In its box, from before the bars
function horseActions(acts){ let best=null, bd=1e9; for(const m of mobs){ if(m.kind!=='horse'||m.dead||m.ridden||m.thf) continue; const d=Math.hypot(m.x-player.x,m.z-player.z); if(d>5) continue; const mine=m.tamed&&m.owner===MY_ID, a=horseIn(m)&&stallOf(m); if(a){ const P=stallSpot(a.s,a.i); if(!mine||Math.hypot(P.fx-player.x,P.fz-player.z)>2.1) continue; } else if(d>3.2||m.tamed&&!mine&&!horseOpen(m,MY_ID)) continue; const k=d+(mine?0:2); if(k<bd){ bd=k; best=m; } }
  if(!best) return; const m=best; if(m.tamed&&m.owner===MY_ID){ acts.push({of:m,key:'E',label:m.rentedTill?'Ride':'Ride '+horseName(m),say:'Ride',ok:true,run:()=>mountHorse(m)}); return; }
  const room=horseRoom(MY_ID); if(m.tamed) acts.push({of:m,key:'E',label:room?'Take this horse':'Take it · no stall free',say:'Take',ok:room,run:()=>mountHorse(m)});
  else acts.push({of:m,key:'E',label:room?'Tame and ride this horse · 2 grain':'Tame it · no stall free',say:'Tame',cost:{grain:2},ok:room&&(inv.grain||0)>=2,run:()=>mountHorse(m)}); }
// up into the saddle (false: you may not): one in its box is led out to its front first
function horseMount(m){ if(!(m.tamed&&m.owner===MY_ID)){ if(!horseRoom(MY_ID)){ floatText('No stall free'); return false; }
    if(!m.tamed){ if((inv.grain||0)<2) return false; inv.grain-=2; renderRes(); m.tamed=true; m.owner=MY_ID; m.hr=null; if(!net.guest()) horseNew(m,MY_ID); note('The horse takes the grain and lets you climb on. It is yours now.','#d8ae57'); }
    else if(m.owner){ if(!horseOpen(m,MY_ID)) return false; if(net.guest()){ m.owner=MY_ID; horseRec(m).s=0; } else horseTake(m,MY_ID); } }
  m.onT=performance.now()+3000;
  const a=horseIn(m)&&stallOf(m); if(a){ const P=stallSpot(a.s,a.i); m.x=P.fx; m.z=P.fz; m.face=player.face=P.face; if(a.s._bars&&a.s._bars[a.i]) a.s._bars[a.i].off=true; } if(!m.rentedTill) HCALL.last=m.id; m.lv=null; return true; }
// at the board in the tack bay of a stable of yours: its page
function stableActions(acts){ const s=structs.find(s=>s.type==='stable'&&s.owner===MY_ID&&s.desk&&Math.abs(s.x-player.x)+Math.abs(s.z-player.z)<14&&Math.hypot(s.desk.x-player.x,s.desk.z-player.z)<2.7); if(!s) return; s.desk.aim=s.desk; for(let i=acts.length-1;i>=0;i--) if(acts[i].key==='E') acts.splice(i,1); acts.push({of:s.desk,key:'E',label:'🐴 Stable',say:'Stable',ok:true,run:()=>stableOpen(s)}); }

// ================= a horse's armour =================
// Cut from the horse's own shape, so that it fits whatever horse wears it and moves with it: a piece covers a part of the skin, clipped to a clean edge and lifted off
// it by a finger's breadth, its rim turned in to the hide. Leather: hides lapped over breast and rump. Mail: rings on neck, breast and rump, a steel face. Plate: lames of
// steel, each lapping the next, from the ears to the tail. In metres of the model at rest: forward +z, up +y
const BARD=new Map();
// the model's skin with its points welded, without its hair, hooves and eyes, each face cut in four and rounded (its bones and weights kept)
function bardSkin(k,size){ const key='skin'+k, had=BARD.get(key); if(had) return had; const b=beastBase(k), h=BEASTS.meta[k], A=b.attributes, P=A.position.array, N=A.normal.array, J=A.skinIndex.array, W=A.skinWeight.array, I=b.index.array, at=new Map(), V=[], id=new Int32Array(h.nv), ws=W instanceof Uint8Array?1/255:1;
  for(let i=0;i<h.nv;i++){ const q=Math.round(P[i*3]*1500)+','+Math.round(P[i*3+1]*1500)+','+Math.round(P[i*3+2]*1500); let v=at.get(q); if(v===undefined){ v=V.length; at.set(q,v); const w=new Map(); for(let j=0;j<4;j++) if(W[i*4+j]) w.set(J[i*4+j],(w.get(J[i*4+j])||0)+W[i*4+j]*ws); V.push({p:[P[i*3]*size,P[i*3+1]*size,P[i*3+2]*size],n:[0,0,0],w,id:v}); } for(let j=0;j<3;j++) V[v].n[j]+=N[i*3+j]; id[i]=v; }
  for(const v of V){ const l=Math.hypot(v.n[0],v.n[1],v.n[2])||1; v.n=v.n.map(e=>e/l); }
  const mid=new Map(), half=(a,b)=>{ const q=a.id<b.id?a.id+'_'+b.id:b.id+'_'+a.id; let v=mid.get(q); if(v) return v; v=bardMix(a,b,0.5); const m=v.p.slice(), pr=o=>{ const e=(m[0]-o.p[0])*o.n[0]+(m[1]-o.p[1])*o.n[1]+(m[2]-o.p[2])*o.n[2]; return [e*o.n[0],e*o.n[1],e*o.n[2]]; }, x=pr(a), y=pr(b); v.p=m.map((e,i)=>e-(x[i]+y[i])*0.5*0.7); v.id=V.length; V.push(v); mid.set(q,v); return v; };
  const T=[]; for(let t=0;t<h.ni;t+=3){ if(/Hair|Hoo|Eye|Muzzle/.test(h.mats[b.sl[I[t]]][0])) continue; const a=V[id[I[t]]], c=V[id[I[t+1]]], d=V[id[I[t+2]]]; if(a===c||c===d||a===d||Math.max(a.p[1],c.p[1],d.p[1])<0.7) continue; const ac=half(a,c), cd=half(c,d), da=half(d,a); T.push([a,ac,da],[ac,c,cd],[da,cd,d],[ac,cd,da]); }
  T.n=V.length; BARD.set(key,T); return T; }
function bardMix(a,b,t){ const u=1-t, w=new Map(), n=[0,1,2].map(i=>a.n[i]*u+b.n[i]*t), l=Math.hypot(n[0],n[1],n[2])||1; for(const [k,v] of a.w) w.set(k,v*u); for(const [k,v] of b.w) w.set(k,(w.get(k)||0)+v*t); return {p:[0,1,2].map(i=>a.p[i]*u+b.p[i]*t),n:n.map(e=>e/l),w,id:-1}; }
// one piece of it, added to S: o.f the edges it is cut to (each a measure in metres, inside where it is over 0), o.g and o.w its lames (what they are counted along, how
// wide), o.d how far off the hide a lame begins and ends, o.tr the width of its border, o.c, o.tc, o.s, o.ts the colours and surfaces of both
function bardPiece(S,T,o){
  let ids=T.n; const cuts=new Map(), val=new Map();
  const cut=(P,fn,tag)=>{ if(P.length<3) return P; const m=val.get(tag)||(val.set(tag,new Map()),val.get(tag)), F=v=>{ let e=m.get(v.id); if(e===undefined){ e=v.on&&v.on.has(tag)?0:fn(v.p,v.n); if(Math.abs(e)<2e-4) e=0; m.set(v.id,e); } return e; }, out=[];
    for(let i=0;i<P.length;i++){ const a=P[i], b=P[(i+1)%P.length], x=F(a), y=F(b); if(x>=0) out.push(a); if(x===0&&!(a.on&&a.on.has(tag))) (a.on=a.on||new Set()).add(tag);
      if((x>0&&y<0)||(x<0&&y>0)){ const q=(a.id<b.id?a.id+'_'+b.id:b.id+'_'+a.id)+'|'+tag; let v=cuts.get(q); if(!v){ v=bardMix(a,b,x/(x-y)); v.id=ids++; v.on=new Set([tag]); if(a.on&&b.on) for(const t of a.on) if(b.on.has(t)) v.on.add(t); cuts.set(q,v); } out.push(v); } }
    return out; };
  const neg=fn=>(p,n)=>-fn(p,n), lay=(P,u,up,c,s,part,rims)=>{ if(P.length<3) return; const off=v=>(o.d[0]+(o.d[1]-o.d[0])*u(v)+up)*(o.k?o.k(v.p):1), L=P.map(v=>{ const q=part+'#'+v.id; let i=S.at.get(q); if(i===undefined){ const d=off(v); i=S.put(v,d,c,s,o); S.at.set(q,i); } return i; });
    for(let i=1;i+1<L.length;i++) S.I.push(L[0],L[i],L[i+1]);
    for(let i=0;i<P.length;i++){ const a=P[i], b=P[(i+1)%P.length]; if(!a.on||!b.on) continue; for(const [tag,to] of rims) if(a.on.has(tag)&&b.on.has(tag)){ const k=S.n, e=[S.P[L[(i+1)%L.length]*3]-S.P[L[i]*3],S.P[L[(i+1)%L.length]*3+1]-S.P[L[i]*3+1],S.P[L[(i+1)%L.length]*3+2]-S.P[L[i]*3+2]], n=a.n, x=[e[1]*n[2]-e[2]*n[1],e[2]*n[0]-e[0]*n[2],e[0]*n[1]-e[1]*n[0]], l=Math.hypot(x[0],x[1],x[2]); if(l<1e-6) break; const N=x.map(v=>v/l), q=typeof to==='function'?to:()=>to; S.put(a,off(a),c,s,o,N); S.put(b,off(b),c,s,o,N); S.put(b,q(b),c,s,o,N); S.put(a,q(a),c,s,o,N); S.I.push(k,k+3,k+2,k,k+2,k+1); break; } } };
  for(const t of T){ let P=t; for(let i=0;i<o.f.length&&P.length>2;i++) P=cut(P,o.f[i],'f'+i); if(P.length<3) continue;
    let bands=[[P,-1]]; if(o.g){ bands=[]; let lo=1e9, hi=-1e9; for(const v of P){ const e=o.g(v.p,v.n); lo=Math.min(lo,e); hi=Math.max(hi,e); } for(let j=Math.floor(lo/o.w-1e-6);j<=Math.floor(hi/o.w+1e-6);j++){ let Q=cut(P,(p,n)=>o.g(p,n)-j*o.w,'g'+j); Q=cut(Q,(p,n)=>(j+1)*o.w-o.g(p,n),'g'+(j+1)); if(Q.length>2) bands.push([Q,j]); } }
    for(const [B,j] of bands){ const u=o.g?v=>clamp(o.g(v.p,v.n)/o.w-j,0,1):()=>0.5, out=o.f.map((f,i)=>['f'+i,-0.012]), step=o.g?[['g'+(j+1),v=>o.d[0]*(o.k?o.k(v.p):1)-0.003]]:[]; let R=B;
      if(o.tr) for(let i=0;i<o.f.length&&R.length>2;i++){ if(o.bare&&o.bare.includes(i)) continue; const f=(p,n)=>o.f[i](p,n)-o.tr; lay(cut(R,neg(f),'t'+i),u,o.up===undefined?0.005:o.up,o.tc,o.ts,j+'t',out.concat(o.f.map((q,m)=>['t'+m,v=>(o.d[0]+(o.d[1]-o.d[0])*u(v))*(o.k?o.k(v.p):1)-0.002]),step)); R=cut(R,f,'t'+i); }
      lay(R,u,0,o.c,o.s,j+'m',out.concat(step)); } } }
// the shapes of one kind of armour for a model, made once: 1 leather, 2 mail, 3 plate
function bardGeo(k,size,kind){ const key=k+'|'+kind, had=BARD.get(key); if(had) return had; const T=bardSkin(k,size), C=new THREE.Color(), S={P:[],N:[],C:[],F:[],U:[],V:[],J:[],W:[],I:[],n:0,at:new Map(),put(v,d,c,s,o,n){ const p=v.p, w=[...v.w].sort((a,b)=>b[1]-a[1]).slice(0,4), t=w.reduce((e,x)=>e+x[1],0)||1; S.P.push((p[0]+v.n[0]*d)/size,(p[1]+v.n[1]*d)/size,(p[2]+v.n[2]*d)/size); if(n) S.N.push(n[0],n[1],n[2]); else S.N.push(0,0,0); C.set(c); S.C.push(C.r,C.g,C.b); S.F.push(s); const a=Math.atan2(p[0],p[1]-1.35), r=Math.hypot(p[0],p[1]-1.35)*0.5+0.16; S.U.push((s>0.35&&s<0.45?p[2]/0.0125:p[2]*30)); S.V.push(s>0.35&&s<0.45?a*r/0.0125:a*r*30); for(let i=0;i<4;i++){ S.J.push(w[i]?w[i][0]:0); S.W.push(w[i]?w[i][1]/t:0); } S.fix=S.fix||[]; S.fix.push(n?1:0); return S.n++; }};
  const side=(p,n)=>n[0]*(p[0]<0?-1:1), line=(p,z,y,dz,dy)=>-((p[2]-z)*dz+(p[1]-y)*dy)/Math.hypot(dz,dy);
  // the edges of each piece: rump (behind the saddle, over the stifle, a slit for the tail), breast (before the saddle, under the neck), neck (its crest and throat bare), face
  const rump=o=>[p=>-0.36-0.10*smooth(1.7,1.2,p[1])-p[2],p=>p[1]-(o-0.05*smooth(-0.5,-0.72,p[2])+0.10*smooth(-0.78,-0.93,p[2])),p=>p[2]>-0.72?0.2:Math.abs(p[0])-0.075+Math.max(0,p[1]-1.70)*3,(p,n)=>(side(p,n)+0.15)*0.2];
  const chest=o=>[p=>p[2]-(0.40+0.12*smooth(1.25,1.7,p[1])),p=>p[1]-(o+0.07*smooth(0.72,0.45,p[2])),p=>line(p,0.60,1.80,0.40,0.40),(p,n)=>(n[1]+0.62)*0.2];
  const neck=(a,b)=>[p=>-line(p,0.60,1.80,0.40,0.40)-a,p=>b-((p[2]-0.75)*0.6+(p[1]-1.55)*0.8),(p,n)=>(0.60-(n[2]*0.8-n[1]*0.6))*0.16,p=>Math.abs(p[0])-0.036];
  const face=(a,b,w)=>[p=>((p[2]-1.28)*0.70-(p[1]-2.20)*0.715)-a,p=>b-((p[2]-1.28)*0.70-(p[1]-2.20)*0.715),p=>{ const t=clamp(((p[2]-1.28)*0.70-(p[1]-2.20)*0.715)/0.6,0,1); return w*(1-0.42*t)-Math.abs(p[0]); },(p,n)=>(n[2]*0.71+n[1]*0.70-0.05)*0.1,p=>p[2]+p[1]-3.28];
  const fk=p=>1+1.6*smooth(0.30,0.05,(p[2]-1.28)*0.70-(p[1]-2.20)*0.715), ring=p=>Math.hypot(p[1]-1.62,(p[2]+0.86)*0.9)-0.02;
  if(kind===1){ const L={c:'#5b3a22',tc:'#33200f',s:0,ts:0,tr:0.024}; bardPiece(S,T,Object.assign({f:rump(1.13),g:p=>-(p[2]+0.36)+(1.7-p[1])*0.18+2,w:0.19,d:[0.014,0.026]},L)); bardPiece(S,T,Object.assign({f:chest(1.12),g:p=>1.8-p[1]+(p[2]-0.4)*0.22,w:0.17,d:[0.014,0.026]},L)); bardPiece(S,T,Object.assign({f:face(0.05,0.36,0.078),d:[0.012,0.012],k:fk},L)); }
  else if(kind===2){ const M={c:'#8b9096',tc:'#4a2f1d',s:0.4,ts:0,tr:0.026,d:[0.016,0.016]}; bardPiece(S,T,Object.assign({f:rump(1.04)},M)); bardPiece(S,T,Object.assign({f:chest(1.06)},M)); bardPiece(S,T,Object.assign({f:neck(-0.02,0.66)},M,{d:[0.021,0.021]})); bardPiece(S,T,{f:face(0.04,0.42,0.082),d:[0.012,0.012],k:fk,c:'#a4a9af',tc:'#8d9298',s:0.3,ts:0.3,tr:0.012,up:0.004}); }
  else { const I={c:'#a9aeb5',tc:'#a98545',s:0.3,ts:0.3,tr:0.017,up:0.006}; bardPiece(S,T,Object.assign({f:rump(1.02),g:p=>1.2-ring(p),w:0.135,d:[0.03,0.016]},I)); bardPiece(S,T,Object.assign({f:chest(1.04),g:p=>2-p[1]+(p[2]-0.4)*0.30,w:0.13,d:[0.016,0.030]},I)); bardPiece(S,T,Object.assign({f:neck(-0.03,0.68),g:p=>1-((p[2]-0.75)*0.6+(p[1]-1.55)*0.8),w:0.085,d:[0.016,0.029]},I)); bardPiece(S,T,Object.assign({f:face(0.03,0.46,0.092),d:[0.013,0.013],k:fk},I,{tr:0.011})); }
  // smooth across each piece and lame, sharp at their rims
  const P=S.P, N=S.N, I=S.I; for(let t=0;t<I.length;t+=3){ const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3, ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2], vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2], x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx; for(const q of [a,b,c]) if(!S.fix[q/3]){ N[q]+=x; N[q+1]+=y; N[q+2]+=z; } }
  for(let i=0;i<N.length;i+=3){ const l=Math.hypot(N[i],N[i+1],N[i+2])||1; N[i]/=l; N[i+1]/=l; N[i+2]/=l; }
  const g=new THREE.BufferGeometry(), F=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),s)); F('position',P,3); F('normal',N,3); F('color',S.C,3); F('surf',S.F,1); F('cutU',S.U,1); F('cutV',S.V,1); F('skinWeight',S.W,4); g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(S.J),4)); g.setIndex(new THREE.BufferAttribute(S.n>65535?new Uint32Array(I):new Uint16Array(I),1)); g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,2,0),9); BARD.set(key,g); return g; }
let bardMt=null;
function bardMat(){ if(bardMt) return bardMt; bardMt=toonMat({skinning:true,vertexColors:true}); bardMt.extensions={derivatives:true}; bardMt.onBeforeCompile=sh=>{ clayShader(sh); metalShader(sh); }; bardMt.customProgramCacheKey=()=>'bardMetal'; return bardMt; }
// on the model near you: a second skin on the same bones
function bardOn(B,w){ const g=bardGeo(B.k,B.size,w), m=new THREE.SkinnedMesh(g,bardMat()); m.bind(B.mesh.skeleton,B.mesh.bindMatrix); m.castShadow=m.receiveShadow=true; m.frustumCulled=B.mesh.frustumCulled; B.mesh.add(m); return m; }
// on the plain figure a horse has farther off, and on a friend's page: three rounded shells and a face plate
function bardPlain(R,w){ const key='plain'+w; let g=BARD.get(key); if(!g){ const c=['','#5b3a22','#8b9096','#a9aeb5'][w], s=w===1?0:w===2?0.4:0.3, L=[], cap=(a,b,d,y,z,t0,t1,f)=>{ const V=[],N=[],I=[],n=10,m=5; for(let j=0;j<=m;j++) for(let i=0;i<=n;i++){ const t=lerp(t0,t1,j/m), e=(i/n-0.5)*4.3, q=[Math.sin(t)*Math.sin(e),Math.sin(t)*Math.cos(e),Math.cos(t)*f]; V.push(q[0]*a,y+q[1]*b,z+q[2]*d); const l=Math.hypot(q[0]/a,q[1]/b,q[2]/d); N.push(q[0]/a/l,q[1]/b/l,q[2]/d/l); } for(let j=0;j<m;j++) for(let i=0;i<n;i++){ const k=j*(n+1)+i; if(f>0) I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2); else I.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1); } const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(V,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); G.setIndex(I); return G; };
    L.push({g:cap(0.39,0.41,0.87,1.28,0,0.35,1.12,-1),m:new THREE.Matrix4(),c},{g:cap(0.385,0.41,0.86,1.29,0,0.25,1.02,1),m:new THREE.Matrix4(),c}); g=merge(L.map(e=>({g:e.g,m:e.m,c:e.c}))); const n=g.attributes.position.count; if(!g.attributes.surf||s) g.setAttribute('surf',new THREE.BufferAttribute(new Float32Array(n).fill(s),1)); BARD.set(key,g); }
  const m=new THREE.Mesh(g,vcMat), G2=new THREE.Group(); m.castShadow=true; G2.add(m); (R.saddle?R.saddle.parent:R.inner).add(G2); return G2; }
// each frame, for what is drawn of a horse: the armour it wears, on whichever figure it has
function horseDress(R,m){ const w=m.tamed?horseArm(m):0, B=R.beast||null; if(w!==m.bardK||B!==m.bardB){ if(R.bard&&R.bard.parent) R.bard.parent.remove(R.bard); R.bard=null; m.bardK=w; m.bardB=B; if(w) R.bard=B?bardOn(B,w):bardPlain(R,w); } }

// ================= the stable's page =================
// each box's horse in its own coat, the next box, and for the horse chosen six cards: what it can, what it could, and what that asks
const STP={id:0,m:0,sure:0,html:'',t:0}, HPIC=new Map(), stSvg=(b,w)=>'<svg viewBox="0 0 32 32" fill="none" stroke-linecap="round" stroke-linejoin="round"'+(w?' stroke-width="'+w+'"':'')+'>'+b+'</svg>';
const STI={
  swim:stSvg('<path d="M9.500 15.500c-.700-4.500.600-8 3.900-9.900l-.200-2.600 2.600 1.700c3.700.800 5.700 3.300 6.500 6.400l-1.900 1.700-3.200-1.300c-.800 1.400-.500 2.600.200 4z" fill="#b98350"/><path d="M3 18.500c2.700-2.400 4.700-2.400 7.300 0s4.700 2.400 7.300 0 4.700-2.400 7.300 0c1.300 1.200 2.500 1.800 4.100 1.800M3 25c2.700-2.400 4.700-2.400 7.300 0s4.700 2.400 7.300 0 4.700-2.400 7.300 0c1.300 1.200 2.500 1.800 4.100 1.800" stroke="#7fb6cf"/>',2.4),
  jump:stSvg('<path d="M9 28V17M23 28V17" stroke="#8a6744"/><path d="M7 20h18M7 25h18" stroke="#b98350"/><path d="M4 14C8 4.500 21 3 27 11.500" stroke="#ffcd5f"/><path d="M27.800 6.300l-.500 5.700-5.500-.900" stroke="#ffcd5f"/>',2.4),
  speed:stSvg('<path d="M12.500 25.500C9 22 8.500 16 10.500 11.500S17 5 20 5s7.500 2 9.500 6.500" stroke="none"/><path d="M14.200 26C10 21.500 9.300 15 12 10.500 14 7 17 5.500 19.500 5.500S25 7 27 10.500c2.700 4.500 2 11-2.200 15.500" stroke="#c9ced4" stroke-width="4.200"/><path d="M13 13.500v.1M13.300 18.500v.1M26 13.500v.1M25.700 18.500v.1M19.500 5.600v.1" stroke="#5a5f66" stroke-width="1.900"/><path d="M2.500 11H7M2 16.500h4M3.500 22h4" stroke="#ffcd5f"/>',2.2),
  health:stSvg('<path d="M16 27C8 21.500 4 17 4 11.800 4 8 6.800 5.500 10 5.500c2.500 0 4.700 1.400 6 3.800 1.300-2.400 3.500-3.800 6-3.800 3.200 0 6 2.500 6 6.300C28 17 24 21.500 16 27z" fill="#c4503e"/><path d="M9.300 9.300c-1.400.5-2.100 1.700-2 3.200" stroke="#f0a596" stroke-width="2"/>'),
  armour:stSvg('<path d="M10 4l3 2.500h6L22 4l1 6c0 6-1.500 13-4.500 18.500h-5C10.500 23 9 16 9 10z" fill="#a9b0b8"/><path d="M16 6.500V28" stroke="#7b828b" stroke-width="1.600"/><path d="M9.300 12.500l4 1.500M22.700 12.500l-4 1.500" stroke="#3c4148" stroke-width="2.600"/><path d="M12 22h8" stroke="#b98d45" stroke-width="2"/>'),
  bond:stSvg('<path d="M5 28V16.500L16 7l11 9.500V28" stroke="#8a6744" stroke-width="2.600"/><path d="M12.300 27.500c-.6-4 .3-7 2.900-8.500l-.200-2 2.100 1.300c2.900.700 4.500 2.700 5 5.200l-1.500 1.300-2.500-1c-.6 1.100-.4 2.200 0 3.700z" fill="#b98350"/>'),
  lock:stSvg('<rect x="7" y="14" width="18" height="13" rx="2.500" fill="#8d8674"/><path d="M11 14v-3.500a5 5 0 0 1 10 0V14" stroke="#8d8674" stroke-width="3"/>'),
  stall:stSvg('<path d="M3 15L16 5l13 10" stroke="#b3965a" stroke-width="2.600"/><path d="M6 14v14M26 14v14M16 14v14" stroke="#8a6744" stroke-width="2.200"/><path d="M6 20h20M6 25h20" stroke="#6b5138" stroke-width="2"/>')};
// the horse as it is, its own model in its own coat with what it wears: drawn once, on a small picture
function horsePic(m){ if(!BEASTS.ready) return ''; const p=beastPick('horse',m.v|0,m.coat), arm=horseArm(m), key=p.key+'|'+arm; let u=HPIC.get(key); if(u!==undefined) return u;
  const w=360, h=236, cv=document.createElement('canvas'), c=cv.getContext('2d'), L=[], ca=Math.cos(0.62), sa=Math.sin(0.62), lx=-0.42, ly=0.80, lz=0.43; cv.width=w; cv.height=h;
  const add=(g,k,up)=>{ const P=g.attributes.position.array, C=g.attributes.color.array, F=g.attributes.surf, I=g.index.array; for(let t=0;t<I.length;t+=3){ const v=[I[t],I[t+1],I[t+2]].map(i=>{ const x=P[i*3]*k,y=P[i*3+1]*k,z=P[i*3+2]*k; return [z*ca-x*sa,y,z*sa+x*ca]; }), ax=v[1][0]-v[0][0], ay=v[1][1]-v[0][1], az=v[1][2]-v[0][2], bx=v[2][0]-v[0][0], by=v[2][1]-v[0][1], bz=v[2][2]-v[0][2]; let nx=ay*bz-az*by, ny=az*bx-ax*bz, nz=ax*by-ay*bx; const l=Math.hypot(nx,ny,nz); if(l<1e-9||nz<=0) continue; nx/=l; ny/=l; nz/=l; const met=F&&F.array[I[t]]>0.2, d=Math.max(0,nx*lx+ny*ly+nz*lz), e=met?0.42+0.5*d+0.75*Math.pow(Math.max(0,nx*-0.25+ny*0.72+nz*0.65),14):0.40+0.72*d, q=I[t]*3; L.push([v[0][2]+v[1][2]+v[2][2]+up,v,'rgb('+[0,1,2].map(i=>Math.round(clamp(C[q+i]*e*255,0,255))).join()+')']); } };
  add(beastGeo(p.b.k,p.key,p.c,p.b.f),p.b.s,0); if(arm) add(bardGeo(p.b.k,p.b.s,arm),p.b.s,0.02);
  L.sort((a,b)=>a[0]-b[0]); const S=88, ox=w*0.44, oy=h-10; c.lineWidth=0.8; c.lineJoin='round'; { const g=c.createRadialGradient(ox,oy-6,4,ox,oy-6,130); g.addColorStop(0,'rgba(0,0,0,.42)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.save(); c.translate(0,(oy-6)*0.86); c.scale(1,0.14); c.fillStyle=g; c.fillRect(0,-400,w,h+2400); c.restore(); }
  for(const [,v,col] of L){ c.beginPath(); v.forEach((q,i)=>{ const X=ox+q[0]*S, Y=oy-4-q[1]*S; if(i) c.lineTo(X,Y); else c.moveTo(X,Y); }); c.closePath(); c.fillStyle=c.strokeStyle=col; c.fill(); c.stroke(); }
  u=cv.toDataURL(); HPIC.set(key,u); return u; }
// a card (the shape the market's cards have, parts/cards.js; this one stands in for them where they are not)
const stCard=e=>'<div class="stc '+e.st+'"><span class="stq">'+e.ic+'</span><b>'+e.n+'</b><span class="stl">'+e.p+'</span><i>'+e.v+'</i>'+(e.st==='off'?'':e.st==='lock'?'<em>'+STI.lock+e.s+'</em>':'<button class="btn"'+(e.st==='can'?'':' disabled')+'>'+e.b+costChips(e.c)+'</button>')+'</div>';
function stableOpen(s){ STP.id=s.id; STP.sure=0; STP.html=''; showOverlay('stable'); stableDraw(); }
function stableDraw(){ const el=$('stable-body'); if(!el||$('stable').hidden) return; const s=structById.get(STP.id); if(!s||s.type!=='stable'||s.owner!==MY_ID||!player.alive){ hideOverlay('stable'); return; }
  const n=stalls(s), H=[0,1,2].map(i=>i<n?stallOwner(s,i):null), m=H.find(o=>o&&o.id===STP.m)||H.find(o=>o)||null; STP.m=m?m.id:0; let h='<div class="shs">';
  for(let i=0;i<Math.min(3,n+1);i++){ const o=H[i], e=i===n&&stallNext(s);
    if(o) h+='<button class="shc sth'+(o===m?' on':' nx')+'" data-horse="'+o.id+'"><img alt="" src="'+horsePic(o)+'"><b>'+esc(horseName(o))+'</b><i>'+(o.thf?'Stolen':horseIn(o)?'Here':'Out')+'</i></button>';
    else if(i<n) h+='<div class="shc sth"><span class="ste">'+STI.stall+'</span><b>&nbsp;</b><i>Empty</i></div>';
    else h+='<div class="shc sth nx"><span class="ste">'+STI.stall+'</span><b>+1</b>'+(e.st==='lock'?'<i>'+STI.lock+e.need+'</i>':'<button class="btn" data-grow="1"'+(e.st==='can'?'':' disabled')+'>'+costChips(e.c)+'</button>')+'</div>'; }
  h+='</div>'; if(m){ const R=horseRec(m); h+='<div class="stk">'+HUP.map((k,i)=>{ const l=R.l[i], e=horseNext(m,k.id), E={id:'hup-'+k.id,ic:STI[k.id],n:k.n,v:e.st==='off'?k.v[l]:k.v[l]+' → '+k.v[l+1],s:e.st==='lock'?e.need:'',c:e.c,b:'',st:e.st,p:'<span class="pips">'+k.c.map((c,j)=>'<i'+(j<l?' class="on"':'')+'></i>').join('')+'</span>'}; return '<div data-hup="'+k.id+'">'+(typeof tcard==='function'?tcard(E):stCard(E))+'</div>'; }).join('')+'</div>';
    const a=R.l[4]; h+='<div class="shf">'+(a?HUP[4].v.slice(0,a+1).map((v,j)=>'<button class="btn'+(horseArm(m)===j?' on':'')+'" data-wear="'+j+'">'+v+'</button>').join(''):'')+'<button class="btn stg" data-let="1">'+(STP.sure===m.id?'Sure?':'Let go')+'</button></div>'; }
  if(h===STP.html) return; STP.html=h; el.innerHTML=h; const on=(q,f)=>el.querySelectorAll(q).forEach(b=>b.onclick=ev=>{ f(b,ev); STP.html=''; stableDraw(); });
  on('[data-horse]',b=>{ STP.m=+b.dataset.horse; STP.sure=0; sfx('click'); }); on('[data-hup]',b=>{ if(m) horseUp(m,b.dataset.hup); }); on('[data-grow]',()=>stableUp(s)); on('[data-wear]',b=>{ const j=+b.dataset.wear; horseWear(m,j===horseRec(m).l[4]?0:j+1); }); on('[data-let]',()=>{ if(STP.sure===m.id){ STP.sure=0; horseLet(m); } else STP.sure=m.id; }); }

// a horse hired or bought by a friend is the host's to make: it is asked for where it stands, and you sit up on it as soon as it is there
function horseSent(st,buy){ const n=st.inn, o=n&&n.horses[0], p=n?rotL(n.x,n.z,n.face,o?STB.x+o.s*0.5:9.6,3.0):[st.x+1.5,st.z+1.5]; if(o) innHorseOff(n,o); net.req({op:'hbuy',x:r2(p[0]),z:r2(p[1]),f:n?r2(n.face):0,c:Math.max(0,COATS.indexOf(o?o.coat:COATS[(Math.random()*COATS.length)|0])),buy:buy?1:0}); HTK.want={t:performance.now()+6000,x:p[0],z:p[1]}; }

// ---- each frame ----
const HTK={t:0,want:null};
function stableTick(dt){ HBUD=1.2; horseKey(dt); if((HTK.t-=dt)>0) return; HTK.t=0.5;
  for(const s of structs) if(s.type==='stable'&&s.group&&Math.abs(s.x-player.x)+Math.abs(s.z-player.z)<130){ stableBars(s); stableSigns(s); }
  if(!$('stable').hidden) stableDraw();
  if(HTK.want){ const w=HTK.want, m=mobs.find(m=>m.kind==='horse'&&!m.dead&&!m.ridden&&m.tamed&&m.owner===MY_ID&&Math.hypot(m.x-w.x,m.z-w.z)<5); if(m&&!player.riding&&Math.hypot(player.x-w.x,player.z-w.z)<12){ HTK.want=null; mountHorse(m); } else if(performance.now()>w.t) HTK.want=null; }
  if(net.guest()) return;
  for(const m of mobs) if(m.kind==='horse'&&m.ridden&&player.riding!==m&&!(m.onT>performance.now())&&!net.avatars.some(a=>a.ride===m.id)){ m.ridden=false; m.lv=null; m.home={x:m.x,z:m.z}; m.moving=false; }
  for(const m of mobs) if(m.kind==='horse'&&m.tamed&&!m.hth&&m.lv&&m.lv.a>20&&Math.random()<0.5/HTHIEF.every&&ownerAtHand(m)&&horseOpen(m,'')&&!cityOf(m.x,m.z,20)) thiefSend(m); }
// what is sent of a horse's record, and read
const hrOut=m=>{ const h=m.hr||{n:-1,l:[0,0,0,0,0,0],w:0,s:0,i:0}; return [h.n,h.l.join(''),h.w,h.s,h.i,(m.thf?1:0)|(m.rentedTill?2:0)]; };
function hrRead(m,e){ if(!Array.isArray(e)||m.hrT>performance.now()) return; const L=String(e[1]||''), h=horseClean({n:e[0],l:[...L].map(Number),w:e[2],s:e[3],i:e[4]}), o=m.hr; m.thf=e[5]&1; m.rentedTill=e[5]&2?1e9:undefined; if(o&&o.n===h.n&&o.w===h.w&&o.s===h.s&&o.i===h.i&&o.l.every((v,i)=>v===h.l[i])) return; m.hr=h; m.maxHp=HHP[h.l[3]]; }
// the horses of a saved world get their records back, in the order they were saved (one saved before there were any has none: an untaught horse)
function horsesLoad(d){ const S=(d.mobs||[]).filter(m=>m.kind==='horse'&&!m.dg), L=mobs.filter(m=>m.kind==='horse'&&!m.dead); S.forEach((o,i)=>{ const m=L[i]; if(!m) return; if(o.rt) m.rentedTill=+o.rt; if(o.hr&&m.tamed){ m.hr=horseClean(o.hr); horseFit(m); if(+o.hp>0) m.hp=Math.min(m.maxHp,+o.hp); } }); }
// what friends ask of the host for their horses and stables
function horseReq(d,uid){ const m=mobs.find(m=>m.id===d.id&&!m.dead&&m.kind==='horse'), mine=m&&m.tamed&&m.owner===uid;
  if(d.op==='hup'){ if(mine&&HI[d.k]!==undefined&&(d.l===undefined||horseRec(m).l[HI[d.k]]===d.l-1)) horseTeach(m,d.k); }
  else if(d.op==='hwear'){ if(mine){ horseRec(m).w=clamp(d.w|0,0,4); m.bardK=undefined; } }
  else if(d.op==='hlet'){ if(mine&&!m.ridden) horseLoose(m); }
  else if(d.op==='hcall'){ if(mine) horseCome(m); }
  else if(d.op==='hbuy'){ const A=avByUid(uid); if(!A||Math.hypot(A.x-d.x,A.z-d.z)>40||(d.buy&&!horseRoom(uid))) return; const b=spawnAnimal('horse',+d.x,+d.z,{coat:COATS[d.c|0],face:+d.f||0}); b.tamed=true; b.owner=uid; b.home={x:b.x,z:b.z}; if(b.rig.saddle) b.rig.saddle.visible=true; if(d.buy) horseNew(b,uid); else b.rentedTill=time+1; }
  else if(d.op==='hhit'){ if(m&&m.ridden===uid) horseHurt(m,clamp(+d.dmg||0,0,80)); }
  else if(d.op==='stup'){ const s=structById.get(+d.id); if(s&&s.type==='stable'&&s.owner===uid&&d.l===stalls(s)+1) stableGrow(s); } }
