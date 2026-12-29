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
const stabFeed=()=>yLoft('stabfeed',()=>[[1.33,0.02,0.09,0.5],[1.5,0.06,0.12,0.53],[1.7,0.125,0.17,0.55],[1.86,0.175,0.215,0.55],[1.98,0.16,0.21,0.49],[2.07,0.09,0.2,0.36],[2.1,0.012,0.2,0.1]].map(([y,a,dx,b],j)=>yRing(20,a,b,y,(i,t)=>1+(j<2?0:0.05*Math.sin(t*5+j)+0.05*Math.sin(t*9+j*2)),dx,0)),{cap:2});
// a saddle, as it sits on its rail (along z, its front toward +z): the seat between its two rises, a flap to each side, a folded cloth under it
const stabSeat=()=>ySheet('stabseat',()=>yFill(-1,1,8,t=>{ const w=t<0?0.105+0.075*t*t:0.105-0.02*t+0.012*t*t, top=0.062+(t<0?0.085:0.075)*Math.pow(Math.abs(t),2.2); return yFill(-1,1,10,u=>{ const a=u*1.42; return [Math.sin(a)/0.9887*w,top-(1-Math.cos(a))*0.095,t*0.232]; }); }),{},true);
const stabFlap=()=>ySheet('stabflap',()=>yFill(0,1,8,v=>{ const w=v<0.55?0.125+0.05*Math.sin(v*2.6):0.174*Math.sqrt(Math.max(0.02,1-((v-0.55)/0.45)**2.4)); return yFill(-1,1,8,u=>[0.092+0.085*Math.sin(v*1.75),0.022-v*0.40,u*w+0.03*v]); }),{},true);
const stabCloth=()=>ySheet('stabcloth',()=>yFill(-1,1,4,t=>yFill(-1,1,14,u=>{ const a=Math.abs(u), e=u<0?-1:1, k=Math.max(0,(a-0.3)/0.7); return a<0.3?[u/0.3*0.082,0.052-0.022*(a/0.3)**2,t*0.31]:[e*(0.082+0.075*Math.sin(k*1.6)),0.030-k*0.33,t*0.31+0.004*Math.sin(k*5+t*2)]; })),{},true);
// how high the ground stands under it at its present size, over its own middle
function stabHigh(K,n){ let v=-9; const B=STAB.b[n-1]; for(let x=B[0]-0.2;x<B[n+1]+0.25;x+=0.8) for(let z=STAB.z0-0.2;z<STAB.z1+0.4;z+=0.6) v=Math.max(v,K.gy(x,z)); return v; }

BUILT.stable=(s,K,g)=>{
  const q=K.q, G=K.gy, n=stalls(s), A=STAB, B=A.b[n-1], x0=B[0], x1=B[B.length-1], z0=A.z0, z1=A.z1, w=x1-x0, d=z1-z0, xm=(x0+x1)/2, zm=(z0+z1)/2, straw=n===1, rc=A.roof[n-1], hi=stabHigh(K,n), H=hi+2.86, F=hi+0.42, P=hi+1.2, c=BWOOD.oak, old=YC.old, own=i=>A.x[i], xs=B.map(b=>b-xm);
  s._hi=hi; { const a=x0-0.02, b=x1+0.02, L=[[a,z0+0.1],[a,z1-0.2]], m=22, sx=xm*0.7, rx=w/2+0.9; for(let i=0;i<=m;i++){ const t=Math.PI*(1-i/m); L.push([sx+Math.cos(t)*rx*(1+0.05*Math.sin(t*5+n)),z1+0.25+Math.sin(t)*(3.9+0.35*Math.sin(t*4+n*2))+0.12*Math.sin(t*9)]); } L.push([b,z1-0.2],[b,z0+0.1]); trod(K,0,0,3,3,'#75603f',L.reverse()); } K.shed(xm,zm,w,d,H,{xs,rh:1.45,c,straw,rc});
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
  B.forEach((b,i)=>{ if(!i||i===B.length-1) return; const T=hi+2.06; run(d-0.2,(t,e,j)=>up(b,zm+t,G(b,zm+t)-0.2,T,0.036,e,j*7+i*3+5&63)); K.beam([b,T+0.03,z0+0.08],[b,T+0.03,z1-0.08],0.11,0.075,c,'az'); K.post(b,zm+0.02,T,0.10,c,0.10); });
  // each box: a low boarded front with the way out between two posts, straw underfoot, a manger and hay by the horse's head, a bucket
  s._bars=[]; s._box=[];
  for(let i=0;i<n;i++){ const cx=own(i), k=B.findIndex((b,j)=>b<cx&&B[j+1]>cx), bl=B[k], br=B[k+1], sg=i===1?-1:1, wall=(sg>0?br:bl)-sg*0.02; K.thing();
    for(const e of [-1,1]) K.post(cx+e*(A.gate+0.07),z1,P+0.14,0.13,c);
    for(const [a,b] of [[bl+0.09,cx-A.gate-0.135],[cx+A.gate+0.135,br-0.09]]){ const L=b-a, m=Math.max(2,Math.round(L/0.2)); for(let j=0;j<m;j++){ const x=a+(j+0.5)*L/m; up(x,z1,G(x,z1)-0.12,P,L/m-0.01,0.034,i*17+j*9+3&63); } K.beam([a-0.02,P+0.03,z1],[b+0.02,P+0.03,z1],0.125,0.065,c,'az'); for(const y of [P-0.14,P-0.78]) K.beam([a-0.02,y,z1-0.042],[b+0.02,y,z1-0.042],0.05,0.1,old,'az'); }
    { const N=9, M=10, V=[], Nn=[], I=[], u0=bl+0.03, u1=br-0.03, v0=z0+0.15, v1=z1+0.5; for(let j=0;j<=M;j++) for(let m=0;m<=N;m++){ const out=j===M, in0=j>0&&j<M-1, px=out||j===M-1?cx+(m/N-0.5)*2*(out?1.15:0.98)*(A.gate+(j===M-1?0:0.1)):u0+(u1-u0)*(m+(m&&m<N&&in0?(q()-0.5)*0.85:0))/N, pz=j>=M-1?(out?v1+(q()-0.5)*0.4:z1):v0+(z1-0.12-v0)*(j+(in0&&j<M-2?(q()-0.5)*0.85:0))/(M-2), y=G(px,pz), e=0.3, nx=G(px-e,pz)-G(px+e,pz), nz=G(px,pz-e)-G(px,pz+e), l=Math.hypot(nx,2*e,nz), bank=j===0||(m===0||m===N)&&j<M-1?0.13+q()*0.07:0; V.push(px,y+(out?-0.03:0.03+q()*0.065)+bank,pz); Nn.push(nx/l,2*e/l,nz/l); }
      for(let j=0;j<M;j++) for(let m=0;m<N;m++){ const a=j*(N+1)+m; if(q()<0.5) I.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2); else I.push(a,a+N+1,a+N+2,a,a+N+2,a+1); } K.P(5,lumpGeo(V,Nn,I,'stabstraw'+i+Math.round(s.x)+'_'+Math.round(s.z)),'#b39a63'); }
    // (the horse eats from the ground too: a little hay where its nose comes down)
    { const y=K.low(cx,-0.62,0.3); K.P(5,hayHeap(2),YC.hay,cx+0.05,y+0.03,-0.62,1.1,0,0.46,0.11,0.3); }
    K.thing(); { const z=-0.98, y=G(wall-sg*0.3,z), r=sg>0?Math.PI:0; K.P(2,stabManger(),YC.oak,wall,y,z,r); K.P(0,hayHeap(1),'#b08d52',wall-sg*0.245,y+0.7,z,0,0,0.17,0.12,0.55); K.P(2,stabRack(),YC.oak,wall,y,z,r); K.P(5,stabFeed(),YC.hay,wall,y,z,r); }
    K.goods(cx-sg*1.36,-0.32,i*2,[['bucket',0,0,0.6,1]]);
    // the board with its horse's name, on the front beside the way out; a halter on a peg over it
    K.thing(); { const x=cx+A.gate+0.4, z=z1+0.031; K.beam([x-0.27,P-0.3,z],[x+0.27,P-0.3,z],0.024,0.17,BWOOD.dark); s._box.push([x,P-0.3,z+0.0195]); }
    K.col((bl+cx-A.gate)/2,z1,(cx-A.gate-bl)/2,0.08,0,undefined,P); K.col((br+cx+A.gate)/2,z1,(br-cx-A.gate)/2,0.08,0,undefined,P); K.col(cx,z1,A.gate,0.07,0,undefined,P-0.1); s._bars[i]=K.cols[K.cols.length-1]; K.col(wall-sg*0.24,-0.98,0.23,0.62,0,undefined,G(wall,-0.98)+0.95); }
  // the tack bay: saddles on their rails, bridles on pegs, oats in a chest and sacks, a fork and a broom, the board with the horses' names
  { const bl=B[B.indexOf(-0.55)-1], br=-0.55, ax=A.tack, hz=z0+0.02, y=hi, sad=n>1?bl+0.018:bl-0.05, T=hi+1.62;
    K.thing(); for(const [z,k] of [[-2.42,0],[-1.42,1]].slice(0,n>1?2:1)){ K.log([sad,y+1.22,z],[sad+0.74,y+1.25,z],0.062,BWOOD.pale,2.25); K.beam([sad+0.02,y+0.92,z],[sad+0.4,y+1.18,z],0.05,0.06,c,'az'); K.P(0,stabCloth(),k?'#6d6250':K.fc,sad+0.40,y+1.262,z,QT,0); K.P(0,stabSeat(),k?'#5b3b25':'#6e4629',sad+0.40,y+1.262,z,QT,0); for(const e of [0,1]) K.P(0,stabFlap(),k?'#4d3220':'#5f3c23',sad+0.40,y+1.262,z,QT+e*Math.PI,0);
      for(const e of [-1,1]){ K.P(0,CGEO.fbox,'#3a2618',sad+0.44,y+1.03,z+e*0.186,0,0,0.028,0.42,0.006); K.P(0.3,yCord('stirrup',12,0.062,0.078,0,0.0085),'#6d6a64',sad+0.44,y+0.742,z+e*0.19,0,QT); } }
    K.thing(); for(let j=0;j<3;j++){ const z=-2.95+j*0.42, u=br-0.02, Y=y+1.78-(j&1)*0.05, lc=['#4d3323','#3a271b','#5d4029'][j]; K.log([u+0.01,Y,z],[u-0.13,Y+0.03,z],0.016,BWOOD.pale,2.25); K.P(0,yCord('bridle',18,0.115,0.25,0,0.011),lc,u-0.075,Y-0.235,z,QT,QT); K.P(0,yCord('bridleb',14,0.085,0.09,0,0.0095),lc,u-0.088,Y-0.40,z+0.004,QT,QT); K.P(0,yCord('reins',18,0.06,0.42,0,0.0075),lc,u-0.106,Y-0.405,z-0.012,QT,QT); for(const e of [-1,1]) K.P(0.3,yCord('bitring',9,0.027,0.027,0,0.005),'#8a867e',u-0.09,Y-0.475,z+e*0.088,0,QT); }
    // the board: slate in a frame, hung from the rail over it
    K.thing(); K.P(0,CGEO.fbox,'#2a2d2e',ax,T,hz+0.012,0,0,1.06,0.64,0.018); for(const e of [-1,1]){ K.beam([ax-0.58,T+e*0.345,hz+0.012],[ax+0.58,T+e*0.345,hz+0.012],0.044,0.06,BWOOD.dark); K.beam([ax+e*0.555,T-0.315,hz+0.012],[ax+e*0.555,T+0.315,hz+0.012],0.06,0.044,BWOOD.dark,'az'); K.iron([ax+e*0.4,T+0.37,hz],[ax+e*0.4,H-0.4,hz-0.03],0.012,0.012,'az'); }
    s._slate=[ax,T,hz+0.0275]; { const p=K.W(ax,hz); s.desk={x:p[0],z:p[1],y0:s.y+T-0.38,y1:s.y+T+0.38,hx:0.6,hz:0.05,ry:s.ry||0}; }
    K.goods(ax,z0+0.5,0,[['chest',0,0,0,0.9],['lid',0,0,0,0.9],['sack',-0.78,0.02,0.4,1],['sack',-0.66,0.42,1.3,0.92],['bucket',0.72,0.06,0.2,1]]); K.col(ax-0.1,z0+0.52,0.86,0.28,0,undefined,G(ax,z0+0.5)+0.6);
    K.thing(); K.P(2,YD.fork(),YC.elm,br-0.33,G(br-0.33,-0.72)-0.02,-0.78,QT,0.17); K.lamp(-0.55,z1+0.09,H-3.0); }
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
const stallOf=m=>{ const h=m.hr, s=h&&h.s?structById.get(h.s):null; return s&&s.type==='stable'&&h.i<stalls(s)?{s,i:h.i}:null; };
function horseIn(m){ if(m.ridden||m.thf) return false; const a=stallOf(m); if(!a) return false; const p=stallSpot(a.s,a.i); return Math.abs(m.x-p.x)+Math.abs(m.z-p.z)<0.7; }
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
  V.t+=dt; V.a=d>HNEAR?V.a+dt:0;
  if(m.thf){ const t=mobs.find(q=>q.id===m.thf&&!q.dead); if(!t||t.hm!==m.id){ m.thf=0; stay(); return true; } if(Math.hypot(t.x-m.x,t.z-m.z)>2.1) moveMob(m,t.x,t.z,4.4,dt); else m.moving=false; return true; }
  const P=a&&stallSpot(a.s,a.i);
  if(V.k==='in'){ if(!a){ stay(); return true; } m.x=P.x; m.z=P.z; m.face=P.face; m.moving=false; m.goal=null; m.hp=Math.min(m.maxHp,m.hp+dt*1.2); return true; }
  if(V.k==='by'){
    if((V.q-=dt)<=0){ V.q=0.5; if(!h.s){ let best=null, bd=14; for(const s of stablesOf(m.owner)){ const e=Math.hypot(s.x-m.x,s.z-m.z), i=e<bd?stallFree(s):-1; if(i>=0){ bd=e; best=[s,i]; } } if(best) horseReg(m,best[0],best[1]); }
      else if(P&&Math.hypot(P.fx-m.x,P.fz-m.z)<15&&V.t>1.2&&d>2.2&&!V.c){ go('to'); return true; } }
    if(b>1&&O&&d>14&&d<90){ go('with'); return true; }
    if(V.a>(b>1?20:HWAIT)){ V.T=0; V.c=0; go(b&&a?'home':'roam'); V.d=O?Math.atan2(m.x-O.x,m.z-O.z)+rand(-0.8,0.8):rand(0,6.28); return true; }
    if(V.c&&V.t>25) V.c=0;
    return false; }
  if(V.k==='with'){ if(!O||d>90){ if(V.a>20||!O){ V.T=0; go(a?'home':'roam'); } else moveMob(m,O?O.x:m.x,O?O.z:m.z,12,dt); return true; } if(d<9){ stay(); m.moving=false; return true; } moveMob(m,O.x,O.z,clamp((d-7)*0.85,1.6,12.5),dt); if(m.stuck>9&&!hseen(m.x,m.z,40)) horseNear(m,O); return true; }
  if(V.k==='roam'){ if(d<12){ stay(); return true; } if(V.w>0){ V.w-=dt; m.moving=false; return true; }
    if(!V.g){ for(let k=0;k<9&&!V.g;k++){ const e=V.d+rand(-0.7,0.7)*(1+k*0.5), l=rand(12,35), x=m.x+Math.sin(e)*l, z=m.z+Math.cos(e)*l; if(hopen(x,z)){ V.g=[x,z]; V.d=e; } } if(!V.g){ V.d+=rand(1.5,4); V.w=2; return true; } }
    if(moveMob(m,V.g[0],V.g[1],2.0,dt)||m.stuck>3){ if(m.stuck>3) V.d+=rand(0.8,2.2); m.stuck=0; V.g=null; V.w=rand(4,18); } return true; }
  if(!a){ stay(); return true; }
  if(V.k==='home'){ V.T+=dt; if(O&&d<9){ stay(); return true; }
    if(V.T>HHOME&&!hseen(m.x,m.z,HSEEN)&&!hseen(P.x,P.z,HSEEN)){ m.x=P.x; m.z=P.z; m.face=P.face; go('in'); return true; }
    if(!V.p){ if(!V.j) V.j=armyPathGen(m.x,m.z,P.fx,P.fz); m.moving=false; const t0=performance.now(); while(HBUD>0){ const r=V.j.next(); if(r.done){ V.p=(r.value&&r.value.length?r.value:[[m.x,m.z]]).concat([[P.fx,P.fz]]); V.j=null; V.i=0; let l=0, bd=1e9; for(let k=1;k<V.p.length;k++) l+=Math.hypot(V.p[k][0]-V.p[k-1][0],V.p[k][1]-V.p[k-1][1]); V.v=clamp(l/(HHOME-120),1.7,4.2); for(let k=0;k<Math.min(6,V.p.length);k++){ const e=Math.hypot(V.p[k][0]-m.x,V.p[k][1]-m.z); if(e<bd){ bd=e; V.i=k; } } break; } if(performance.now()-t0>HBUD) break; } HBUD-=performance.now()-t0; return true; }
    const q=V.p[V.i]; if(!q||Math.hypot(P.fx-m.x,P.fz-m.z)<1.2){ go('to'); return true; } moveMob(m,q[0],q[1],V.v,dt); if(m.stuck>12&&!hseen(m.x,m.z,HSEEN)&&!hseen(q[0],q[1],HSEEN)){ m.x=q[0]; m.z=q[1]; m.stuck=0; } if(Math.hypot(q[0]-m.x,q[1]-m.z)<1.4||m.stuck>16){ V.i++; m.stuck=0; } return true; }
  // the last steps: to the front of its box, in at the gap, and round
  if(V.k==='to'){ if(moveMob(m,P.fx,P.fz,2.0,dt)||Math.hypot(P.fx-m.x,P.fz-m.z)<0.45||(V.t>9&&Math.hypot(P.fx-m.x,P.fz-m.z)<1.7)){ go('turn'); V.o=[m.x,m.z,m.face||0]; } else if(V.t>40){ if(!hseen(m.x,m.z,25)){ m.x=P.x; m.z=P.z; m.face=P.face; go('in'); } else stay(); } return true; }
  if(V.k==='turn'){ const [ox,oz,of]=V.o, L=Math.max(0.1,Math.hypot(P.x-ox,P.z-oz)), T1=L/1.25, T2=2.7, back=Math.atan2(P.x-ox,P.z-oz), u=V.t; m.moving=true; m.speedNow=1.3;
    if(u<T1){ const nx=ox+(P.x-ox)*u/T1, nz=oz+(P.z-oz)*u/T1; if(humans().some(e=>Math.hypot(e.x-nx-Math.sin(back)*1.4,e.z-nz-Math.cos(back)*1.4)<1.0)){ V.t-=dt; m.moving=false; return true; } m.x=nx; m.z=nz; m.face=angLerp(of,back,Math.min(1,u*1.6)); m.walk+=dt*0.7; return true; }
    if(u<T1+T2){ const k=smooth(0,1,(u-T1)/T2), e=0.30*Math.sin(k*Math.PI), sg=a.i===1?-1:1, r=P.face; m.x=P.x-Math.sin(r)*e*0.5-Math.cos(r)*e*sg; m.z=P.z-Math.cos(r)*e*0.5+Math.sin(r)*e*sg; const f=Math.PI-(Math.atan2(Math.sin(back-r-Math.PI),Math.cos(back-r-Math.PI))*-1); m.face=r+f*(1-k)*sg*1; m.walk+=dt*0.5; return true; }
    go('in'); return true; }
  // called: out of its box, or from wherever it is; from very far it is there by and by, from where nobody looks
  if(V.k==='out'){ const l=Math.hypot(P.fx-m.x,P.fz-m.z); if(l<0.4||V.t>6){ go('come'); return true; } const st=Math.min(l,dt*2.2); m.x+=(P.fx-m.x)/l*st; m.z+=(P.fz-m.z)/l*st; m.face=P.face; m.moving=true; m.speedNow=2.2; m.walk+=st*0.55; return true; }
  return false;
}
