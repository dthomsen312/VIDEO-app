// ================= the stands of a town's square (edits195) =================
// The notice board, the trading post, the bank and the town's stable were bare boxes with coloured balls on them, and one walked straight
// through them. Each is now one built thing of riven oak, dressed stone, wrought iron and cloth, with real goods set out on it (goodsKit, drawn
// with the shops' own by goodsTick), and holds whoever walks into it (squareHold). Their places are as they were (townSpots). In its own
// frame each faces +z, the middle of the square; heights are over the ground at its middle, and every foot goes on 35 cm under it.
const SQC={oak:'#7a6650',board:'#8f7d65',roof:'#66543f',dark:'#54442f',light:'#e6dbc0',old:'#d0be95',ink:'#3a2d20',wax:'#8a2f24',stone:'#aaa294',slab:'#bfb7a7',iron:'#3d3935',gold:'#c9a24a',brass:'#a8853f',leather:'#5a3b28',tan:'#7d5a3c',dim:'#4b4438'};
// what hangs on the board: [middle x, y, width, height, turn, 1 an old sheet, what is drawn on it]
const SQN=[[0.02,1.51,0.40,0.60,0.012,0,'crown'],[-0.46,1.70,0.29,0.39,-0.03,0,'face'],[-0.81,1.68,0.21,0.30,0.04,1],[-0.73,1.21,0.27,0.35,-0.05,0],[-0.38,1.19,0.23,0.31,0.06,1],[0.45,1.74,0.27,0.34,0.025,1],[0.81,1.67,0.23,0.33,-0.045,0],[0.51,1.27,0.32,0.41,-0.02,0,'wolf'],[0.85,1.19,0.2,0.27,0.06,1]];
// a point of sheet n: u -1 to 1 across it, v 0 to 1 down it, k off its face; its foot curls away from the board
const sqAt=(i,u,v,k)=>{ const [x,y,w,h,t]=SQN[i], c=Math.cos(t), s=Math.sin(t), a=u*w/2, b=(0.5-v)*h, q=v<0.55?0:v<0.8?(v-0.55)*0.032:0.008+(v-0.8)*0.09; return [x+a*c-b*s,y+a*s+b*c,0.027+(i%2)*0.005+q*(0.55+0.45*u*((i%3)-1))+k]; };
const sqQuad=(W,i,u0,v0,u1,v1,k)=>W.face([sqAt(i,u0,v1,k),sqAt(i,u1,v1,k),sqAt(i,u1,v0,k),sqAt(i,u0,v0,k)],[0,0.06,1]);
// a flat shape on sheet i, about a point of it, in metres
const sqFlat=(W,i,u,v,L,k)=>{ const [,,w,h]=SQN[i]; W.face(L.map(([x,y])=>sqAt(i,u+x*2/w,v-y/h,k===undefined?0.004:k)),[0,0.06,1]); };
const sqOval=(rx,ry,x,y,n)=>{ const o=[]; for(let i=0;i<n;i++){ const t=i/n*6.283185; o.push([x+Math.cos(t)*rx,y+Math.sin(t)*ry]); } return o; };
// the trading post's cloth: its height z metres before or behind its ridge
const sqTop=z=>3.135-0.72*Math.abs(z);
const SQ={
  // ---- the notice board: boards between two posts under a small shingled roof ----
  board:()=>yWood('sqboard',S=>{
    for(const s of [-1,1]){ S.stick([s*1.13,-0.35,0],[s*1.13,2.42,0],0.15,0.15,3+s,'a'); for(const z of [-1,1]) S.stick([s*1.13,2.0,z*0.06],[s*1.13,2.33,z*0.35],0.055,0.065,21+s*3+z,'a'); S.stick([s*1.13,2.36,-0.4],[s*1.13,2.36,-0.075],0.07,0.07,29+s,'z'); S.stick([s*1.13,2.36,0.075],[s*1.13,2.36,0.4],0.07,0.07,27+s,'a'); }
    S.stick([-1.055,0.86,0],[1.055,0.86,0],0.075,0.1,11,'az'); S.stick([-1.055,2.1,0],[1.055,2.1,0],0.075,0.1,13,'az');
    for(let i=0;i<11;i++){ const x=-0.96+i*0.192, z=0.004*((i*7)%3-1); S.stick([x,0.91,z],[x,2.05,z],0.1925,0.028,30+i*3,'az'); }
    S.stick([-1.44,2.47,0],[1.44,2.47,0],0.09,0.1,17); for(const s of [-1,1]) S.stick([-1.4,2.345,s*0.4],[1.4,2.345,s*0.4],0.05,0.055,41+s); }),
  // two courses of shingles a side, the upper over the lower, and the board along the ridge
  shingles:()=>yWood('sqshingles',S=>{ for(const s of [-1,1]) for(let c=0;c<2;c++) for(let i=0;i<14+c;i++){ const x=-1.4+(i+(c?0:0.5))*0.2, w=0.192-0.006*((i*5+c)%3), k=0.012*hash2(i,c*3+s,77), a=c?[x,2.575,s*0.02]:[x,2.475,s*0.235], b=c?[x,2.44-k,s*0.31+s*k]:[x,2.36-k,s*0.5+s*k]; S.stick(a,b,w,0.02,50+i*3+c*7+s); }
    S.stick([-1.5,2.6,0],[1.5,2.6,0],0.13,0.028,19); }),
  sheet:old=>yWall('sqsheet'+old,W=>{ SQN.forEach((n,i)=>{ if(!!n[5]!==!!old) return; const V=[0,0.55,0.8,1]; for(let j=0;j<3;j++) for(const u of [-1,0]) sqQuad(W,i,u,V[j],u+1,V[j+1],0); }); }),
  // what is written: words of a few strokes, some with a tail or a stem; the last line short; a heading over it
  ink:()=>yWall('sqink',W=>{ SQN.forEach((n,i)=>{ const w=n[2], h=n[3], px=2/w, py=1/h, pic=n[6]; let y0=pic==='crown'?0.17:pic?0.235:0.055, y1=h-(pic==='crown'?0.13:0.04);
      if(pic!=='crown'){ const t=pic?0.03:0.045; for(let x=-w*0.3;x<w*0.28;x+=0.03) sqQuad(W,i,x*px,t*py,(x+0.021)*px,(t+0.02)*py,0.004); if(!pic) y0=0.092; }
      for(let y=y0,l=0;y<y1;y+=0.032,l++){ const end=(y+0.032>=y1?0.1:0.4-0.05*hash2(i,l,91))*w; for(let x=-w*0.4,k=0;x<end-0.012;k++){ const q=hash2(i*31+l,k,93), L=Math.min(end-x,0.018+0.04*q); sqQuad(W,i,x*px,y*py,(x+L)*px,(y+0.0055)*py,0.004);
          for(let e=0;e<2;e++){ const z=x+L*(0.15+0.6*hash2(i+l*7,k*3+e,95)), up=hash2(k+e,l+i,97)>0.4; sqQuad(W,i,z*px,(y-(up?0.009:0))*py,(z+0.0032)*px,(y+(up?0.004:0.013))*py,0.0045); } x+=L+0.011; } } });
    // a face under a hood; a wolf
    { const f=L=>sqFlat(W,1,0,0.36,L); f(sqOval(0.026,0.034,0,0.012,12)); f([[-0.048,-0.018],[-0.043,0.03],[-0.024,0.062],[0,0.072],[-0.012,0.047],[-0.03,0.02],[-0.034,-0.018]].reverse()); f([[0.048,-0.018],[0.043,0.03],[0.024,0.062],[0,0.072],[0.012,0.047],[0.03,0.02],[0.034,-0.018]]); f([[-0.07,-0.07],[0.07,-0.07],[0.052,-0.03],[0.02,-0.02],[-0.02,-0.02],[-0.052,-0.03]]); }
    { const f=L=>sqFlat(W,7,-0.05,0.36,L); f([[-0.07,-0.012],[0.045,-0.02],[0.066,0.012],[0.05,0.032],[-0.05,0.028],[-0.078,0.012]]); f([[0.045,0.0],[0.078,0.02],[0.09,0.052],[0.066,0.05],[0.04,0.032]]); f([[0.07,0.028],[0.112,0.026],[0.116,0.036],[0.094,0.052],[0.078,0.052]]); f([[0.074,0.05],[0.088,0.05],[0.079,0.07]]); f([[-0.074,0.014],[-0.066,0.028],[-0.108,0.002],[-0.128,-0.022],[-0.108,-0.014]].reverse());
      for(const [x,k] of [[-0.066,-0.008],[-0.046,0.006],[0.026,-0.006],[0.046,0.008]]) f([[x+k,-0.066],[x+k+0.009,-0.066],[x+0.012,-0.01],[x-0.002,-0.01]]); } }),
  // the realm's own word: its crown, its seal on two ribbons
  wax:()=>yWall('sqwax',W=>{ const f=(L,v,k)=>sqFlat(W,0,0,v,L,k); f([[-0.052,-0.022],[0.052,-0.022],[0.052,-0.008],[-0.052,-0.008]],0.13); for(const x of [-0.036,0,0.036]) f([[x-0.017,-0.008],[x+0.017,-0.008],[x*1.35,0.038]],0.13);
    for(const s of [-1,1]) f([[s*0.004,-0.005],[s*0.02+0.006,-0.062],[s*0.02-0.006,-0.066],[s*0.004-0.011,-0.005]],0.88,0.004); f(sqOval(0.026,0.026,0,0,12),0.88,0.009); f(sqOval(0.017,0.017,0,0,10),0.88,0.012); }),
  nails:()=>yWall('sqnails',W=>{ SQN.forEach((n,i)=>{ for(const u of n[2]>0.28?[-0.84,0.84]:[0]){ const p=sqAt(i,u,0.045,0); W.box(p[0]-0.006,p[0]+0.006,p[1]-0.006,p[1]+0.006,p[2]+0.001,p[2]+0.012,'k'); } }); }),

  // ---- the trading post: a merchant's booth under a ridged cloth, open in front, shelves at its back ----
  booth:()=>yWood('sqbooth',S=>{ for(const s of [-1,1]){ for(const z of [0.56,-0.62]) S.stick([s*1.2,-0.35,z],[s*1.2,2.36,z],0.115,0.115,5+s+Math.round(z*3),'az'); S.stick([s*1.2,2.42,-0.82],[s*1.2,2.42,0.82],0.1,0.12,11+s); S.stick([s*1.2,2.48,0],[s*1.2,3.04,0],0.08,0.08,15+s,'az');
      for(const z of [-1,1]){ S.stick([s*1.2,2.486,z*0.815],[s*1.2,3.05,z*0.035],0.06,0.07,17+s*2+z,'z'); S.stick([-1.42,2.436,z*0.86],[1.42,2.436,z*0.86],0.07,0.08,23+z); } for(const z of [0.56,-0.62]) S.stick([s*1.145,1.98,z],[s*0.86,2.39,z],0.05,0.06,27+s+Math.round(z*2),'a'); }
    S.stick([-1.46,3.08,0],[1.46,3.08,0],0.075,0.08,31); for(const z of [0.56,-0.62]) S.stick([-1.142,2.4,z],[1.142,2.4,z],0.06,0.08,33+Math.round(z*2),'az');
    // the back: boards to the waist, two shelves on brackets
    for(let i=0;i<11;i++) S.stick([-1.04+i*0.208,-0.2,-0.625],[-1.04+i*0.208,1.0,-0.625],0.2,0.026,40+i*2,'a'); S.stick([-1.142,1.03,-0.6],[1.142,1.03,-0.6],0.13,0.04,63);
    for(const y of [1.38,1.82]){ S.stick([-1.142,y,-0.475],[1.142,y,-0.475],0.3,0.03,65+Math.round(y*9)); for(const s of [-1,1]) S.stick([s*1.115,y-0.02,-0.345],[s*1.115,y-0.2,-0.555],0.035,0.04,70+s); S.stick([-1.142,y+0.05,-0.332],[1.142,y+0.05,-0.332],0.016,0.03,72); } }),
  counter:()=>yWood('sqcounter',S=>{ for(let i=0;i<3;i++) S.stick([-1.13+0.006*(i%2),0.955,0.235+i*0.195],[1.13-0.008*((i+1)%2),0.955,0.235+i*0.195],0.19,0.05,3+i*5); for(let i=0;i<12;i++) S.stick([-1.045+i*0.19,-0.2,0.586],[-1.045+i*0.19,0.93,0.586],0.184,0.028,20+i*3,'az');
    S.stick([-1.13,0.12,0.61],[1.13,0.12,0.61],0.022,0.12,59,'az'); for(const s of [-1,1]){ S.stick([s*1.06,-0.2,0.19],[s*1.06,0.93,0.19],0.08,0.08,61+s,'az'); S.stick([s*1.06,0.42,0.23],[s*1.06,0.42,0.57],0.04,0.07,64+s,'az'); } S.stick([-1.02,0.44,0.36],[1.02,0.44,0.36],0.4,0.03,68); }),
  cloth:odd=>ySheet('sqcloth'+odd,()=>yFill(-1,1,14,v=>yFill(0,1,36,u=>{ const q=Math.abs(v); return [-1.44+2.88*u,sqTop(0.9*v)-0.05*Math.sin(Math.PI*q)*Math.max(0,Math.cos((u-0.5)*3)),0.9*v]; })),{sides:i=>(Math.floor(i/3)%2===1)===!!odd}),
  valance:(odd,s)=>ySheet('sqval'+odd+s,()=>[0.002,0.1,0.2].map((d,j)=>yFill(0,1,72,(u,i)=>[-1.44+2.88*u,sqTop(0.9)-d+(j===2?0.065*(1-Math.sqrt(Math.max(0,1-Math.pow(((i%6)-3)/3,2)))):0),s*(0.904+0.008*j*Math.sin(u*46+s))])),{sides:i=>(Math.floor(i/6)%2===1)===!!odd}),
  hem:s=>ySheet('sqhem'+s,()=>[0,0.02].map(d=>yFill(0,1,72,(u,i)=>[-1.44+2.88*u,sqTop(0.9)-0.2-d+0.065*(1-Math.sqrt(Math.max(0,1-Math.pow(((i%6)-3)/3,2)))),s*(0.904+0.016*Math.sin(u*46+s))]))),
  // the cloth down its counter, its hem, and a pair of scales worked on it
  front:()=>ySheet('sqfront',()=>[[0.17,0.985],[0.45,0.986],[0.712,0.986],[0.727,0.972],[0.731,0.86],[0.734,0.68],[0.737,0.5],[0.74,0.34]].map(([z,y],j)=>yFill(-1,1,18,u=>[0.72*u,y-(j===7?0.05*(1-Math.abs(u)):0),z+(j>3?0.007*(j-3)*(0.4+0.6*Math.abs(u))*Math.sin(u*11):0)]))),
  frontHem:()=>ySheet('sqfronthem',()=>[0,1].map(v=>yFill(-1,1,18,u=>[0.72*u,0.337-0.05*(1-Math.abs(u))-0.035*v,0.74+0.028*(0.4+0.6*Math.abs(u))*Math.sin(u*11)]))),
  mark:()=>yWall('sqmark',W=>{ const z=0.7665, f=L=>W.face(L.map(([x,y])=>[x,y+0.62,z]),[0,0,1]); f([[-0.009,-0.13],[0.009,-0.13],[0.009,0.12],[-0.009,0.12]]); f([[-0.06,-0.145],[0.06,-0.145],[0.045,-0.128],[-0.045,-0.128]]); f([[-0.145,0.082],[0.145,0.082],[0.145,0.098],[-0.145,0.098]]); f(sqOval(0.018,0.018,0,0.135,10));
    for(const s of [-1,1]){ const x=s*0.13; for(const e of [-1,1]) f(e*s>0?[[x+e*0.05*1,-0.012],[x+e*0.05+0.006,-0.012],[x+0.003,0.084],[x-0.003,0.084]]:[[x+e*0.05,-0.012],[x+e*0.05+0.006,-0.012],[x+0.003,0.084],[x-0.003,0.084]]); f([[x-0.062,-0.012],[x-0.045,-0.036],[x-0.02,-0.046],[x+0.02,-0.046],[x+0.045,-0.036],[x+0.062,-0.012]]); } }),
  // the merchant's scales: an iron stand, a beam, two brass pans on their chains; and coins told in piles
  scales:()=>yIron('sqscales',S=>{ S.stick([-0.09,0.009,0],[0.09,0.009,0],0.032,0.018,1); S.stick([0,0.009,-0.08],[0,0.009,-0.0165],0.032,0.017,2); S.stick([0,0.009,0.0165],[0,0.009,0.08],0.032,0.017,3); S.stick([0,0.018,0],[0,0.44,0],0.016,0.016,4,'a'); S.stick([-0.25,0.412,0.0145],[0.25,0.412,0.0145],0.011,0.02,5); S.stick([0,0.422,0.0145],[0,0.475,0.0145],0.006,0.006,6,'a');
    for(const s of [-1,1]) for(let i=0;i<3;i++){ const t=i*2.0944+0.5; S.stick([s*0.243,0.402,0.0145],[s*0.243+Math.cos(t)*0.072,0.152,0.0145+Math.sin(t)*0.072],0.0035,0.0035,7+i); } }),
  pans:()=>yWall('sqpans',W=>{ const P=[[0,0.112],[0.034,0.115],[0.062,0.129],[0.078,0.15]]; for(const s of [-1,1]){ const X=wallShape(); X.turn(P,0,6.283185,14); X.turn([[0.078,0.15],[0.0605,0.1315],[0.033,0.118],[0,0.115]],0,6.283185,14); const g=X.geo('p'), A=g.attributes.position.array, N=g.attributes.normal.array, I=g.index.array; for(let i=0;i<I.length;i+=3) W.face([0,1,2].map(k=>[A[I[i+k]*3]+s*0.243,A[I[i+k]*3+1],A[I[i+k]*3+2]+0.0145]),[0,1,2].map(k=>[N[I[i+k]*3],N[I[i+k]*3+1],N[I[i+k]*3+2]])); } }),
  coins:n=>yWall('sqcoins'+n,W=>{ const D=(x,y,z,h)=>{ const m=9; for(let i=0;i<m;i++){ const a=i/m*6.283185, b=(i+1)/m*6.283185, r=0.0165, A=[Math.cos(a)*r,Math.sin(a)*r], B=[Math.cos(b)*r,Math.sin(b)*r], q=[Math.cos((a+b)/2),0,Math.sin((a+b)/2)]; W.face([[x+B[0],y,z+B[1]],[x+A[0],y,z+A[1]],[x+A[0],y+h,z+A[1]],[x+B[0],y+h,z+B[1]]],q); W.face([[x,y+h,z],[x+B[0],y+h,z+B[1]],[x+A[0],y+h,z+A[1]]],[0,1,0]); } };
    for(let p=0;p<(n?9:6);p++){ const x=(p%3)*0.042-0.042+0.006*hash2(p,1,61), z=Math.floor(p/3)*0.041-0.03, k=1+Math.floor(hash2(p,n,63)*(n?9:6)); for(let j=0;j<k;j++) D(x+0.0025*(hash2(p,j,65)-0.5),j*0.0046,z+0.0025*(hash2(j,p,67)-0.5),0.0038); } for(let i=0;i<4;i++) D(0.085+0.03*hash2(i,n,69)+0.012*i,0,-0.05+0.032*i,0.0038); }),

  // ---- the bank: a strong little house of dressed stone, a counter behind bars, an iron-bound door at its back ----
  strong:()=>yWall('sqstrong',W=>{ W.box(-1.38,1.38,-0.4,0.16,-0.7,0.7,'b'); W.box(-1.29,1.29,0.16,2.3,-0.62,-0.4,'bt'); for(const s of [-1,1]){ const a=s*1.29, b=s*1.07; W.box(Math.min(a,b),Math.max(a,b),0.16,2.3,-0.4,0.4,'btfk'); W.box(Math.min(s*1.31,s*1.03),Math.max(s*1.31,s*1.03),0.16,2.3,0.4,0.62,'bt'); } W.box(-1.03,1.03,0.16,0.98,0.42,0.58,'btlr'); }),
  slab:()=>yWall('sqslab',W=>{ const P=[[0.70,0.98],[0.725,1.0],[0.725,1.045],[0.71,1.06],[0.3,1.06],[0.285,1.045],[0.285,0.98],[0.70,0.98]]; W.run(P,[-1.03,0],[1.03,0]); for(const s of [-1,1]) W.box(Math.min(s*1.03,s*1.08),Math.max(s*1.03,s*1.08),0.98,1.06,0.622,0.725,'');
    // the string over the columns, then the cornice, each a little further out
    W.box(-1.33,1.33,2.3,2.44,-0.64,0.64,'t'); W.box(-1.4,1.4,2.44,2.5,-0.7,0.7,''); W.box(-1.46,1.46,2.5,2.55,-0.76,0.76,''); }),
  gable:()=>yWall('sqgable',W=>{ const a=1.4, y=2.55, h=0.52, z=0.66; for(const s of [-1,1]){ const L=[[-a,y,s*z],[a,y,s*z],[0,y+h,s*z]]; W.face(s>0?L:L.reverse(),[0,0,s]); } }),
  // slabs of stone up either side of the roof, each over the one below, and a raking course along each gable
  roof:()=>yWall('sqroof',W=>{ const n=4, x0=1.5, y0=2.555, H=0.62, l=Math.hypot(x0,H), nx=H/l, ny=x0/l; for(const s of [-1,1]) for(let i=0;i<n;i++) for(let j=0;j<3;j++){ const a=i/n, b=(i+1)/n+(i<n-1?0.03:0), t=0.05, lift=0.018, z0=-0.78+j*0.52+0.003, z1=z0+0.514, P=(u,k)=>[s*x0*(1-u)+s*nx*k,y0+H*u+ny*k]; const A=P(a,lift*2+t), B=P(b,lift+t), C=P(a,lift), D=P(b,lift*0.2), N=[s*nx,ny,0];
        const q=(L,m)=>W.face(s>0?L:L.slice().reverse(),m); q([[A[0],A[1],z1],[A[0],A[1],z0],[B[0],B[1],z0],[B[0],B[1],z1]],N); q([[C[0],C[1],z1],[C[0],C[1],z0],[A[0],A[1],z0],[A[0],A[1],z1]],[s*ny,-nx,0]); if(j===2) q([[C[0],C[1],z1],[A[0],A[1],z1],[B[0],B[1],z1],[D[0],D[1],z1]],[0,0,1]); if(j===0) q([[A[0],A[1],z0],[C[0],C[1],z0],[D[0],D[1],z0],[B[0],B[1],z0]],[0,0,-1]); if(i===0||j!==1) q([[C[0],C[1],z0],[C[0],C[1],z1],[D[0],D[1],z1],[D[0],D[1],z0]],[-s*nx,-ny,0]); }
    for(const s of [-1,1]){ const L=[[s*x0,y0,0.66],[s*x0,y0,-0.66],[0,y0+H,-0.66],[0,y0+H,0.66]]; W.face(s>0?L:L.reverse(),[s*nx,ny,0]); }
    W.box(-0.1,0.1,3.17,3.27,-0.8,0.8,''); }),
  column:()=>yWall('sqcolumn',W=>{ for(const x of [-0.36,0.36]){ const X=wallShape(), z=0.5; X.turn([[0.115,1.06],[0.115,1.1],[0.098,1.125],[0.105,1.145],[0.084,1.17],[0.078,1.6],[0.074,2.1],[0.09,2.125],[0.08,2.145],[0.112,2.2],[0.112,2.225]],0,6.283185,16); const g=X.geo('c'), A=g.attributes.position.array, N=g.attributes.normal.array, I=g.index.array; for(let i=0;i<I.length;i+=3) W.face([0,1,2].map(k=>[A[I[i+k]*3]+x,A[I[i+k]*3+1],A[I[i+k]*3+2]+z]),[0,1,2].map(k=>[N[I[i+k]*3],N[I[i+k]*3+1],N[I[i+k]*3+2]])); W.box(x-0.125,x+0.125,2.225,2.3,z-0.125,z+0.125,'t'); } }),
  // its bars: one every eleven centimetres, two bands across; in the middle they end over the hatch the coins go through
  bars:()=>yIron('sqbars',S=>{ const z=0.5; for(const [a,b,lo] of [[-1.03,-0.45,1.06],[-0.27,0.27,1.5],[0.45,1.03,1.06]]){ const n=Math.round((b-a)/0.105); for(let i=1;i<n;i++) S.stick([a+(b-a)*i/n,lo,z],[a+(b-a)*i/n,2.3,z],0.02,0.02,i+3,'z'+(lo<1.1?'a':'')); for(const y of lo<1.1?[1.42,1.86]:[1.5,1.86]) S.stick([a>0?0.41:a+(lo>1.1?-0.012:0),y,z+0.017],[b<0?-0.41:b+(lo>1.1?0.012:0),y,z+0.017],0.012,0.036,11,lo<1.1?'az':''); } }),
  door:()=>yWood('sqdoor',S=>{ for(let i=0;i<5;i++) S.stick([-0.36+i*0.18,0.17,-0.645],[-0.36+i*0.18,1.9,-0.645],0.176,0.05,3+i*4,'a'); }),
  doorIron:()=>yIron('sqdooriron',S=>{ for(const y of [0.45,1.05,1.65]){ S.stick([-0.44,y,-0.6735],[0.4,y,-0.6735],0.006,0.06,3); for(let i=0;i<5;i++) S.stick([-0.36+i*0.18,y-0.011,-0.6795],[-0.36+i*0.18,y+0.011,-0.6795],0.022,0.006,5+i); } S.stick([0.33,0.98,-0.71],[0.33,1.1,-0.71],0.02,0.014,9); for(const y of [0.98,1.1]) S.stick([0.33,y,-0.67],[0.33,y,-0.7175],0.02,0.014,10); }),
  frame:()=>yWall('sqframe',W=>{ for(const s of [-1,1]) W.box(Math.min(s*0.46,s*0.6),Math.max(s*0.46,s*0.6),0.16,2.04,-0.675,-0.62,'bf'); W.box(-0.46,0.46,1.905,2.04,-0.675,-0.62,'flr'); }),
  // the coin over its counter, a crown struck on it
  coin:()=>yWall('sqcoin',W=>{ const y=2.775, z=0.66, n=28, r=0.19; for(let i=0;i<n;i++){ const a=i/n*6.283185, b=(i+1)/n*6.283185, P=(t,q,k)=>[Math.cos(t)*q,y+Math.sin(t)*q,z+k], N=t=>[Math.cos(t),Math.sin(t),0]; W.face([P(a,r,0),P(b,r,0),P(b,r,0.035),P(a,r,0.035)],[N(a),N(b),N(b),N(a)]); W.face([P(a,r,0.035),P(b,r,0.035),P(b,r-0.022,0.035),P(a,r-0.022,0.035)],[0,0,1]); W.face([P(b,r-0.022,0.035),P(b,r-0.022,0.024),P(a,r-0.022,0.024),P(a,r-0.022,0.035)],[N(b+Math.PI),N(b+Math.PI),N(a+Math.PI),N(a+Math.PI)]); }
    const f=L=>W.face(L.map(([u,v])=>[u,y-0.02+v,z+0.034]),[0,0,1]); f([[-0.09,-0.045],[0.09,-0.045],[0.09,-0.02],[-0.09,-0.02]]); for(const x of [-0.062,0,0.062]) f([[x-0.03,-0.02],[x+0.03,-0.02],[x*1.3,0.075]]); }),

  coinField:()=>yWall('sqcoinfield',W=>{ const n=28, r=0.168, y=2.775, z=0.684; for(let i=0;i<n;i++){ const a=i/n*6.283185, b=(i+1)/n*6.283185; W.face([[0,y,z],[Math.cos(a)*r,y+Math.sin(a)*r,z],[Math.cos(b)*r,y+Math.sin(b)*r,z]],[0,0,1]); } }),

  // ---- the town's stable: a rail to tie a horse to, a saddle on it, water, hay, and a horseshoe over it all ----
  rail:()=>yWood('sqrail',S=>{ for(const s of [-1,1]) yRod(S,[[s*0.98,-0.35,-0.36],[s*0.98+0.012,0.5,-0.355],[s*0.98,1.2,-0.36]],[0.075,0.07,0.064],8,5+s,{no:'a'}); yRod(S,[[-1.2,1.06,-0.27],[0,1.045,-0.262],[1.2,1.065,-0.27]],[0.05,0.054,0.05],8,9);
    S.stick([1.16,-0.35,-0.56],[1.16,2.62,-0.56],0.12,0.12,13,'a'); S.stick([1.16,2.42,-0.5],[1.16,2.42,0.36],0.075,0.09,15,'a'); S.stick([1.16,2.02,-0.5],[1.16,2.375,-0.12],0.05,0.06,17); }),
  shoe:()=>yLoft('sqshoe',()=>yFill(-0.95,4.09,20,t=>[[-0.013,0.031],[0.013,0.031],[0.013,-0.031],[-0.013,-0.031]].map(([x,k])=>[1.16+x,1.98+(0.215+k)*Math.sin(t)*1.06,0.13+(0.18+k)*Math.cos(t)])),{hard:true,cap:3}),
  links:()=>yIron('sqlinks',S=>{ const z=0.13; for(const e of [-1,1]){ S.stick([1.16,2.238-0.03,z+e*0.075],[1.16,2.376,z+e*0.075],0.009,0.009,30,'az'); } for(const x of [-0.6,0.55]) for(let i=0;i<8;i++){ const a=i/8*6.283185, b=(i+1)/8*6.283185; S.stick([x,0.955+0.05*Math.sin(a),-0.205+0.05*Math.cos(a)],[x,0.955+0.05*Math.sin(b),-0.205+0.05*Math.cos(b)],0.011,0.011,40+i); } }),
  // a saddle astride the rail: high before and behind, its flaps down either side; under it a blanket; its girth hangs
  saddle:()=>yg('sqsaddle',()=>yWeld(armLoft(yFill(-1,1,14,v=>yFill(-1,1,10,u=>{ const q=Math.abs(v), t=Math.max(0,(q-0.3)/0.7), lift=0.115*Math.pow(Math.abs(u),2.4)*(1-Math.min(1,q*2.2)*0.75)*(u>0?1:1.25); return [-0.1+(0.245-0.075*t*t)*u-0.03*t,1.152+lift-0.03*q-0.4*t*t*0.98,-0.27+Math.sign(v)*(0.02+0.155*Math.sin(Math.min(1,q*1.5)*1.45)+0.035*t)]; })),{open:true,two:true}),'saddle',true)),
  blanket:edge=>ySheet('sqblanket'+edge,()=>yFill(-1,1,14,v=>yFill(-1,1,12,u=>{ const q=Math.abs(v), t=Math.max(0,(q-0.26)/0.74); return [-0.1+0.31*u,1.128-0.02*q-0.52*t,-0.27+Math.sign(v)*(0.015+0.142*Math.sin(Math.min(1,q*1.6)*1.45)+0.012*Math.sin(u*7+v*3)*t)]; })),{sides:edge?i=>i===0||i===11:i=>i>0&&i<11}),
  girth:()=>yIron('sqgirth',S=>{ for(const s of [-1,1]){ const z=-0.27+s*0.205; S.stick([-0.09,1.0,z],[-0.085,0.62,z],0.032,0.005,3+s); S.stick([-0.12,0.61,z],[-0.05,0.61,z],0.012,0.012,5); S.stick([-0.12,0.5,z],[-0.05,0.5,z],0.05,0.012,6); for(const e of [-0.12,-0.05]) S.stick([e,0.5,z],[e,0.61,z],0.01,0.01,7); } }),

  // ---- a market stall ----
  // (in: on a hall's flagstones they stand, out of doors they are let into the ground)
  pads:inn=>yWall('stpads'+(inn?'i':''),W=>{ for(const x of [-1,1]) for(const z of [-0.5,0.5]){ W.box(x-0.105,x+0.105,inn?0.0005:-0.1,0.06,z-0.105,z+0.105,'tb'); const c=[[-1,1],[1,1],[1,-1],[-1,-1]]; for(let i=0;i<4;i++){ const a=c[i], b=c[(i+1)%4], P=(q,r,y)=>[x+q[0]*r,y,z+q[1]*r]; W.face([P(a,0.105,0.06),P(b,0.105,0.06),P(b,0.078,0.082),P(a,0.078,0.082)],[(a[0]+b[0])*0.33,0.75,(a[1]+b[1])*0.33]); } W.face([[x-0.078,0.082,z+0.078],[x+0.078,0.082,z+0.078],[x+0.078,0.082,z-0.078],[x-0.078,0.082,z-0.078]],[0,1,0]); } }),
  stall:()=>yWood('ststall',S=>{ for(const s of [-1,1]){ S.stick([s,0.08,0.5],[s,2.06,0.5],0.095,0.095,3+s,'a'); S.stick([s,0.08,-0.5],[s,2.33,-0.5],0.095,0.095,7+s,'a'); S.stick([s,2.385,-0.6],[s,2.075,0.69],0.07,0.07,11+s); S.stick([s*0.98,1.734,0.5],[s*0.72,2.0,0.5],0.04,0.05,15+s,'a'); S.stick([s*0.98,2.016,-0.5],[s*0.72,2.27,-0.5],0.04,0.05,17+s,'a'); }
    S.stick([-1.04,2.05,0.5],[1.04,2.05,0.5],0.05,0.05,19); S.stick([-0.9535,2.3,-0.5],[0.9535,2.3,-0.5],0.05,0.06,21,'az');
    for(let i=0;i<10;i++) S.stick([-0.864+i*0.192,0.05,0.533],[-0.864+i*0.192,0.86,0.533],0.186,0.026,30+i*3,'z'); for(const s of [-1,1]) for(let i=0;i<2;i++) S.stick([s*0.975,0.05,0.105+i*0.21],[s*0.975,0.86,0.105+i*0.21],0.026,0.2,60+i*3+s,'z'); S.stick([-0.963,0.36,0.24],[0.963,0.36,0.24],0.44,0.028,66);
    for(let i=0;i<3;i++) S.stick([-1.07+0.007*(i%2),0.885,0.029+i*0.226],[1.07-0.009*((i+1)%2),0.885,0.029+i*0.226],0.222,0.05,70+i*5); }),
  awning:odd=>ySheet('stawning'+odd,()=>yFill(0,1,8,v=>yFill(0,1,24,u=>[-1.1+2.2*u,2.445-0.3*v-0.05*Math.sin(Math.PI*v)*Math.sin(Math.PI*u)-0.012*Math.sin(Math.PI*u),-0.62+1.34*v])),{sides:i=>(Math.floor(i/4)%2===1)===!!odd}),
  flap:odd=>ySheet('stflap'+odd,()=>[0.002,0.08,0.17].map((d,j)=>yFill(0,1,48,(u,i)=>[-1.1+2.2*u,2.145-0.012*Math.sin(Math.PI*u)-d+(j===2?0.06*(1-Math.sqrt(Math.max(0,1-Math.pow(((i%8)-4)/4,2)))):0),0.723+0.007*j*Math.sin(u*31)])),{sides:i=>(Math.floor(i/8)%2===1)===!!odd}),
  apron:()=>ySheet('stapron',()=>[[0.6,0.9135],[0.611,0.9],[0.613,0.8],[0.615,0.6],[0.617,0.45]].map(([z,y],j)=>yFill(-1,1,24,u=>[0.985*u,y,z+0.006*j*(1+Math.sin(u*17))/2]))),
  apronHem:()=>ySheet('stapronhem',()=>[0.449,0.36].map(y=>yFill(-1,1,24,u=>[0.985*u,y,0.6175+0.024*(1+Math.sin(u*17))/2])))
};
// a realm's colour as wool takes it in the vat: a little duller, a little darker
function sqDye(c){ const q=new THREE.Color(c), h={}; q.getHSL(h); return '#'+q.setHSL(h.h,h.s*0.7,h.l*0.92).getHexString(); }
// the shapes of stand s in a town whose realm's colour is fc: [shape, colour, surface, x (or [x, scale]), y, z, turn, its three scales]
function squareParts(s,fc){ fc=sqDye(fc);
  const L=[], P=(g,c,sf,x,y,z,ry)=>L.push([g,c,sf,x||0,y||0,z||0,ry||0]), linen=YC.linen;
  if(s.kind==='board'){ P(SQ.board(),SQC.oak,2); P(SQ.shingles(),SQC.roof,2); P(SQ.sheet(0),SQC.light,0); P(SQ.sheet(1),SQC.old,0); P(SQ.ink(),SQC.ink,0); P(SQ.wax(),SQC.wax,0); P(SQ.nails(),SQC.iron,0.3); }
  else if(s.kind==='market'){ P(SQ.booth(),SQC.oak,2); P(SQ.counter(),SQC.board,2); for(const o of [0,1]){ const c=o?fc:linen; P(SQ.cloth(o),c,CLOTH_S); for(const e of [-1,1]) P(SQ.valance(o,e),c,CLOTH_S); } for(const e of [-1,1]){ P(SQ.hem(e),YC.gold,CLOTH_S); P(CGEO.ball,YC.gold,0.3,[e*1.49,0.05],3.08); }
    P(SQ.front(),fc,CLOTH_S); P(SQ.frontHem(),YC.gold,CLOTH_S); P(SQ.mark(),YC.gold,CLOTH_S); P(SQ.scales(),SQC.iron,0.3,0.52,0.9895,0.45,-0.12); P(SQ.pans(),SQC.brass,0.3,0.52,0.9895,0.45,-0.12); P(SQ.coins(0),SQC.gold,0.3,0.1,0.9895,0.56,0.3);
    P(GTABLE.cover(),'#4a2a1c',3.7,-0.2,0.9895,0.44,0.14); P(GTABLE.book(),'#e9dfc6',0,-0.2,0.9895,0.44,0.14); P(GTABLE.ink(),'#4a3c2c',0,-0.2,0.9895,0.44,0.14); }
  else if(s.kind==='bank'){ P(SQ.strong(),SQC.stone,1.3); P(SQ.slab(),SQC.slab,STONE_S); P(SQ.gable(),SQC.stone,1.3); P(SQ.roof(),SQC.slab,STONE_S); P(SQ.column(),SQC.slab,STONE_S); P(SQ.bars(),SQC.iron,0.3); P(SQ.door(),SQC.dark,2); P(SQ.doorIron(),SQC.iron,0.3); P(SQ.frame(),SQC.slab,STONE_S); P(SQ.coin(),SQC.gold,0.3); P(SQ.coinField(),'#6f5423',0.3);
    P(SQ.coins(1),SQC.gold,0.3,-0.14,1.061,0.38,0.2); P(SQ.coins(0),SQC.gold,0.3,-0.68,1.061,0.37,1.1); P(SQ.scales(),SQC.iron,0.3,0.74,1.061,0.36,0.1); P(SQ.pans(),SQC.brass,0.3,0.74,1.061,0.36,0.1); }
  else if(s.kind==='coach'){ P(SQ.rail(),SQC.oak,2); P(SQ.shoe(),SQC.iron,0.3); P(SQ.links(),SQC.iron,0.3); P(SQ.blanket(0),fc,CLOTH_S); P(SQ.blanket(1),YC.gold,CLOTH_S); P(SQ.saddle(),SQC.leather,CLOTH_S); P(SQ.girth(),SQC.tan,0); P(YD.trough(),YC.elm,2,-0.12,0,0.3); P(YD.pool(),YC.water,0.3,-0.12,0.505,0.3); }
  for(const [g,x,y,z,ry,sx,sy,sz,c,sf] of squareSet(s).B||[]) L.push([g,c,sf===undefined?0:sf,x,y,z,ry||0,[sx,sy,sz]]);
  return L; }
// what lies on it that can be told apart: pieces of the shops' own goods, drawn near you (goodsTick)
function squareSet(s){ if(s._go) return s._go; s.ry=s.face; let S;
  if(s.kind==='market'){ S=goodsKit(s,[0,0.9815,0.43],[2.02,0],true); const q=S.on('basket',-0.93,-0.02,0.06,1); S.fruit(q,'apple',0.86,3,2); S.on('bolt',-0.12,-0.215,0,0.9,{rx:0,rz:QT,c:S.cloth(1),y:0.9895}); S.on('jar',0.88,-0.1,0.4,0.95); S.on('candle',0.34,-0.13,0,0.8); S.on('goblet',0.97,0.1,1,0.8);
    const at=(k,x,y,z,ry,c,m)=>furnAdd(S.L,k,0,x,z,ry||0,c||1,Object.assign({y,out:1,sm:Math.max(...FSZ[k])<0.24?1:undefined},m));
    for(const [k,x,ry,z,m] of [['jug',-0.98,0.5,1,{c:S.clay(0)}],['jug',-0.79,1.4,0.9,{c:S.clay(1)}],['crock',-0.36,0.05,0.5],['jar',0.1,0.2,1],['jar',0.32,0.9,0.9],['fpot',0.6,0.3,0.9,{c:S.clay(2)}],['books',0.92,0.1,1]]) at(k,x,1.3955,-0.485,ry,z,m);
    for(const [k,x,ry,z,m] of [['fold',-0.9,0.03,1,{c:S.cloth(0)}],['fold',-0.48,-0.03,1,{c:S.cloth(2)}],['fold',-0.05,0.03,0.96,{c:S.cloth(4)}],['basket',0.42,0,0.92],['boots',0.86,-0.2,0.9]]) at(k,x,1.8355,-0.487,ry,z,m);
    at('sack',-0.905,0,-0.22,0.15,0.9,{c:HEMP}); at('sack',-0.46,0,-0.28,-0.2,0.92,{c:HEMP}); at('crate',0.7,0,-0.22,QT,0.72); at('barrel',0.02,0,-0.24,0.6,0.64); }
  else if(s.kind==='bank'){ S=goodsKit(s,[0,1.061,0.38],[2.2,0],true); const at=(k,x,y,z,ry,c,m)=>furnAdd(S.L,k,0,x,z,ry||0,c||1,Object.assign({y,out:1,sm:Math.max(...FSZ[k])<0.24?1:undefined},m)); at('chest',0,0.16,-0.12,0,1.02); at('books',0.12,1.061,0.345,0.3,0.8); at('candle',-0.93,1.061,0.37,0,0.85); at('sack',-0.72,0.16,-0.1,0.5,0.85,{c:HEMP}); at('sack',0.74,0.16,-0.14,-0.4,0.8,{c:HEMP}); }
  else if(s.kind==='coach'){ S=goodsKit(s,[0,0,0],[2.2,0],true); const at=(k,x,z,ry,c,m)=>furnAdd(S.L,k,0,x,z,ry||0,c||1,Object.assign({y:0,out:1},m)); at('bucket',1.0,0.24,0.5,1); at('sack',0.62,-0.42,0.2,1,{c:HEMP}); }
  else S={L:[],B:[]};
  for(const p of S.L) p.fr=clamp(Math.max(...p.s)*130,24,58)**2; return s._go=S; }
// a stand comes nowhere where one of the square's benches stands (half its width, half its depth)
const SQROOM={board:[1.5,0.52],market:[1.5,0.95],bank:[1.5,0.8],coach:[1.3,0.72],guild:[1.1,0.5]};
function spotBench(c,kind,x,z,f){ const [hx,hz]=SQROOM[kind], C=Math.cos(f), S=Math.sin(f); for(const o of c.outsk||[]){ if(o.t!=='bench'&&o.t!=='dbench'||Math.abs(o.x-x)+Math.abs(o.z-z)>5) continue; for(let i=-3;i<=3;i++){ const q=rotL(o.x,o.z,o.ry,i*0.3,0), X=q[0]-x, Z=q[1]-z; if(Math.abs(X*C-Z*S)<hx+0.25&&Math.abs(X*S+Z*C)<hz+0.25) return true; } } return false; }
// how high over it its name hangs: over its roof, on the bank's own frieze
const SQPLATE={board:2.95,market:3.42,bank:2.41,coach:2.95,guild:2.6};
// ---- what holds you there: [half its width, half its depth, its middle before the spot, its height] ----
const SQHOLD={board:[[1.22,0.09,0,2.6]],market:[[1.24,0.3,0.36,1.0],[1.24,0.19,-0.5,2.0]],bank:[[1.38,0.7,0,3.2]],coach:[[1.02,0.36,0.3,0.6],[1.2,0.13,-0.33,1.15]],guild:[[1.06,0.36,0,0.9]]};
function squareHold(c){ if(c._sqh===c.cols) return; c._sqh=c.cols; for(const s of townSpots(c)) for(const [hx,hz,dz,h] of SQHOLD[s.kind]||[]){ const p=rotL(s.x,s.z,s.face,0,dz); addCol(c,{x:p[0],z:p[1],rot:s.face,hx,hz,hi:s.y+h,fx:1,spot:s.kind}); }
  // whoever walks through the town goes round them: a point of its ways that lies in one is moved to its side (`at`), a way that runs through
  // one goes by its corners (the third entry of a link: the points between; cityRoute)
  const N=c.nodes||[], B=townSpots(c).filter(s=>SQHOLD[s.kind]).map(s=>{ const H=SQHOLD[s.kind]; let x=0, a=1e9, b=-1e9; for(const [hx,hz,dz] of H){ x=Math.max(x,hx); a=Math.min(a,dz-hz); b=Math.max(b,dz+hz); } return {s,hx:x+0.5,z0:a-0.5,z1:b+0.5}; }), pos=n=>n.at||n;
  const loc=(b,p)=>{ const C=Math.cos(b.s.face), S=Math.sin(b.s.face), dx=p.x-b.s.x, dz=p.z-b.s.z; return [dx*C-dz*S,dx*S+dz*C]; }, wor=(b,x,z)=>{ const p=rotL(b.s.x,b.s.z,b.s.face,x,z); return {x:p[0],z:p[1]}; }, inB=(b,x,z)=>Math.abs(x)<b.hx&&z>b.z0&&z<b.z1;
  const cut=(b,p,q)=>{ const [x0,z0]=loc(b,p), [x1,z1]=loc(b,q); let t0=0, t1=1; for(const [o,d,a,e] of [[x0,x1-x0,-b.hx,b.hx],[z0,z1-z0,b.z0,b.z1]]){ if(Math.abs(d)<1e-9){ if(o<=a||o>=e) return false; continue; } const u=(a-o)/d, v=(e-o)/d; t0=Math.max(t0,Math.min(u,v)); t1=Math.min(t1,Math.max(u,v)); } return t1-t0>1e-6; };
  for(const n of N){ n.at=undefined; for(const b of B){ const [x,z]=loc(b,n); if(!inB(b,x,z)) continue; let best=null, bd=1e9; for(const [X,Z] of [[b.hx+0.1,z],[-b.hx-0.1,z],[x,b.z1+0.1],[x,b.z0-0.1]]){ const p=wor(b,X,Z), d=Math.hypot(X-x,Z-z)+(colsHit(p.x,p.z,0.4)?50:0); if(d<bd){ bd=d; best=p; } } n.at=best; } }
  // the points a way from P to Q goes by: the corners of the stand in it, on the side where that is shorter and nothing stands
  const by=(P,Q,n)=>{ const b=n>0&&B.find(b=>cut(b,P,Q)); if(!b) return []; const [x0,z0]=loc(b,P), [x1,z1]=loc(b,Q), dx=x1-x0, dz=z1-z0, W=[[],[]]; for(const [X,Z] of [[b.hx+0.05,b.z1+0.05],[-b.hx-0.05,b.z1+0.05],[b.hx+0.05,b.z0-0.05],[-b.hx-0.05,b.z0-0.05]]) W[dx*(Z-z0)-dz*(X-x0)>0?0:1].push([X,Z,(X-x0)*dx+(Z-z0)*dz]);
    let best=[], bd=1e9; for(const L of W){ if(!L.length) continue; L.sort((a,b)=>a[2]-b[2]); const R=L.map(q=>wor(b,q[0],q[1])); for(let i=R.length-1;i>=0&&R.length>1;i--) if(!cut(b,i?R[i-1]:P,i<R.length-1?R[i+1]:Q)) R.splice(i,1); let d=0, p=P; for(const q of [...R,Q]){ d+=Math.hypot(q.x-p.x,q.z-p.z)+(B.some(o=>o!==b&&cut(o,p,q))?20:0); p=q; } for(const q of R) if(colsHit(q.x,q.z,0.35)) d+=50; if(d<bd){ bd=d; best=R; } }
    const out=[]; let p=P; for(const q of best){ out.push(...by(p,q,n-1),q); p=q; } out.push(...by(p,Q,n-1)); return out; };
  for(let u=0;u<N.length;u++) for(const e of N[u].adj||[]){ const v=e[0]; if(v<u) continue; const L=by(pos(N[u]),pos(N[v]),4), k=N[v].adj.find(q=>q[0]===u); e.length=2; if(k) k.length=2; if(L.length){ e[2]=L; if(k) k[2]=L.slice().reverse(); } } }
// somebody strolling comes to a stand now and then, and stands before it; nobody ends up inside one
const SQFRONT={board:1.1,market:1.35,bank:1.4,coach:1.5,guild:1.15};
function spotStroll(c,s){ const p=rotL(s.x,s.z,s.face,rand(-0.8,0.8),SQFRONT[s.kind]+rand(0,0.5)); return {x:p[0],z:p[1],face:s.face+Math.PI}; }
function strollPoint(c){ const L=c.townSpots; if(L&&L.length&&Math.random()<0.13) return spotStroll(c,L[(Math.random()*L.length)|0]); const p=strollPick(c), w=p&&(cityColsAt(p.x,p.z)||[]).find(w=>w.spot&&colHit(w,p.x,p.z,0.45)), s=w&&townSpots(c).find(s=>s.kind===w.spot); return s?spotStroll(c,s):p; }
function buildTownProps(c){
  squareHold(c); if(c.townMesh) return; const P=[], fc=facById[c.builtFac]?facById[c.builtFac].color:'#a0404a';
  for(const s of townSpots(c)){ if(s.kind==='guild'){ guildProp(P,s); continue; } for(const [g,col,sf,x,y,z,ry,q] of squareParts(s,fc)){ const X=Array.isArray(x)?x[0]:x, k=Array.isArray(x)?x[1]:1, p=rotL(s.x,s.z,s.face,X,z), [a,b,d]=q||[k,k,k]; P.push({g,m:TRS(p[0],s.y+y,p[1],s.face+ry,a,b,d),c:col,surf:sf}); } }
  if(!P.length){ c.townMesh=true; return; }
  const mesh=new THREE.Mesh(mergeIdx(P),vcMat); mesh.castShadow=mesh.receiveShadow=true; mesh.matrixAutoUpdate=false; mesh.updateMatrix(); scene.add(mesh); c.townMesh=mesh; }
// a market stall: oak posts on stone (or, on a slope and where you build one, down to the ground), a counter of planks, a striped cloth that
// sags over it, its apron with the realm's hem, the rail its goods hang from
function stallLegs(ft){ const n=Math.ceil(ft*10-1e-6), d=n/10; return yWood('stlegs'+n,S=>{ for(const x of [-1,1]) for(const z of [-0.5,0.5]) S.stick([x,-d,z],[x,0.08,z],0.095,0.095,(z>0?3:7)+x,'az'); for(let i=0;i<10;i++) S.stick([-0.864+i*0.192,-d,0.533],[-0.864+i*0.192,0.05,0.533],0.186,0.026,30+i*3,'az'); for(const x of [-1,1]) for(let i=0;i<2;i++) S.stick([x*0.975,-d,0.105+i*0.21],[x*0.975,0.05,0.105+i*0.21],0.026,0.2,60+i*3+x,'az'); }); }
function stallParts(s,B,put){ const ac=sqDye(s.fc||s.col), ft=s.foot||0, p0=PSURF, p=(g,c,sf)=>{ PSURF=sf; put(B,g,0,0,0,0,1,1,1,c); };
  p(SQ.stall(),SQC.oak,2); if(ft>0) p(stallLegs(ft),SQC.oak,2); else p(SQ.pads(!!s.hall),SQC.stone,STONE_S);
  for(const o of [0,1]){ const c=o?ac:YC.linen; p(SQ.awning(o),c,CLOTH_S); p(SQ.flap(o),c,CLOTH_S); } p(SQ.apron(),YC.linen,CLOTH_S); p(SQ.apronHem(),ac,CLOTH_S); PSURF=p0;
  goodsBits(stallSet(s),B,put); }
// their shapes made behind the loading card
function squareWarm(){ for(const kind of ['board','market','bank','coach']) squareParts({kind,x:0,y:0,z:0,face:0},'#777777'); SQ.stall(); SQ.pads(); SQ.pads(true); SQ.apron(); SQ.apronHem(); for(const o of [0,1]){ SQ.awning(o); SQ.flap(o); } }
