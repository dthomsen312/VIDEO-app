
// ================= garden beds =================
// (edits178) The owner: "I don't like the way that things are spilling out the sides of the wooden frames of the farm beds ... they should be
// interactable ... pumpkins, corn, tomatoes, whatever it is". A town's garden bed is a frame of weathered boards pegged to posts, raked earth
// lying below its rim, and one crop in rows, told by the bed's place. The frame is in the town's own mesh (outskirtParts); its earth is drawn
// near you only, in the land's own shader; the plants are drawn many at once, each crop in three finenesses, the last a whole bed at a time.
// What was taken from a bed is the world's (BEDT: the bed's place -> {which plant: when}) and is grown again a day of the world later.
const BED_DAYS=1, BED_BARE=0.35, BEDT={m:{},sent:'{}',own:[],eye:false}, BED_RIM=0.246, BEDD={dirty:true,t:0,x:1e9,y:0,z:1e9,q:-1,gt:0,im:{},geo:{},soil:new Map(),S:new Set(),uT:{value:null},mat:null,dep:null,job:null,out:null,grow:false,want:false,sj:null};
// what grows: the words for one plant's worth of it, what that puts in your bag, its rows (from the bed's middle), how many a row, how far they
// reach along it, how much each stands off its place (j) and differs in size; hill: how its earth is raked; tall: throws a shadow further off
const CROPS={
  cabbage:{h:0.5,one:'a cabbage',g:'veg',n:2,rows:[-0.335,0.335],per:10,hx:2.84,j:0.03,s:[0.9,0.2],w:0.15,bit:'#7a9558'},
  carrot:{h:0.6,one:'a carrot',g:'veg',n:1,rows:[-0.44,0,0.44],per:15,hx:2.84,j:0.05,s:[0.85,0.3],w:0.1,bit:'#d9721f'},
  onion:{h:0.7,one:'an onion',g:'veg',n:1,rows:[-0.44,0,0.44],per:15,hx:2.84,j:0.05,s:[0.85,0.3],w:0.1,bit:'#c08a45'},
  pumpkin:{h:0.55,one:'a pumpkin',g:'veg',n:3,rows:[0],per:5,hx:2.92,j:0,s:[0.94,0.1],hill:1,fruit:1,turn:Math.PI,bit:'#d9761f'},
  corn:{h:2.15,one:'corn',g:'veg',n:2,rows:[-0.33,0.33],per:10,hx:2.72,j:0.04,s:[0.92,0.14],w:0.15,fruit:1,tall:1,turn:Math.PI,wob:0.4,bit:'#e8b52e'},
  tomato:{h:1.6,one:'tomatoes',g:'veg',n:2,rows:[-0.34,0.34],per:7,hx:2.72,j:0,s:[0.94,0.1],w:0.15,fruit:1,tall:1,turn:Math.PI/3,bit:'#c4261a'},
  beans:{h:2.1,one:'beans',g:'veg',n:2,rows:[-0.46,0.46],per:8,hx:2.72,j:0,s:[1,0],w:0.11,fruit:1,tall:1,lean:1,bit:'#6fa03a'},
  wheat:{h:1.0,one:'wheat',g:'grain',n:2,rows:[-0.29,0,0.29],per:12,hx:2.74,j:0.05,s:[0.58,0.12],w:0.1,own:'wheat',col:'#d3b25e',bit:'#d9b85a'},
  flax:{h:0.8,one:'flax',g:'fiber',n:2,rows:[-0.42,0,0.42],per:12,hx:2.74,j:0.07,s:[0.5,0.14],w:0.1,own:'fiber',col:'#8aa35a',bit:'#9ab06a'}};
function bedCrop(o){ const q=hash2(Math.round(o.x*3),Math.round(o.z*3),178), k=o.k||0; return k===3?(q<0.6?'wheat':'corn'):k===2?(q<0.3?'flax':q<0.62?'beans':'corn'):k===1?(q<0.5?'pumpkin':'tomato'):q<0.4?'cabbage':q<0.7?'carrot':'onion'; }
// ---- where the beds of a town are, found by place (a grid of 4 m) ----
const bedCell=(x,z)=>(Math.floor(x/4)+50000)*100003+Math.floor(z/4)+50000;
function bedsOf(c){
  const a=c.outsk, n=a?a.length:0; if(c._bdL&&c._bdA===a&&c._bdN===n) return c._bdL;
  const L=[]; L.x0=L.z0=1e9; L.x1=L.z1=-1e9; L.g=new Map(); c._bdA=a; c._bdN=n; c._bdL=L; BEDD.dirty=true;
  for(const o of a||[]) if(o.t==='bed'&&!bedOff(o)){ const b={o,c,k:Math.round(o.x*2)+','+Math.round(o.z*2),crop:bedCrop(o),x:o.x,z:o.z,y:groundAt(o.x,o.z),ry:o.ry||0,cs:Math.cos(o.ry||0),sn:Math.sin(o.ry||0)}; L.push(b);
    L.x0=Math.min(L.x0,b.x-5); L.x1=Math.max(L.x1,b.x+5); L.z0=Math.min(L.z0,b.z-5); L.z1=Math.max(L.z1,b.z+5);
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const q=bedCell(b.x+i*4,b.z+j*4), g=L.g.get(q); if(g) g.push(b); else L.g.set(q,[b]); } }
  return L; }
const bedAcross=(b,x,z)=>[(x-b.x)*b.cs-(z-b.z)*b.sn,(x-b.x)*b.sn+(z-b.z)*b.cs];
function bedAt(x,z,pad){ for(const c of CITIES){ const L=bedsOf(c); if(!L.length||x<L.x0||x>L.x1||z<L.z0||z>L.z1) continue; const q=L.g.get(bedCell(x,z)); if(q) for(const b of q){ const dx=x-b.x, dz=z-b.z; if(Math.abs(dx*b.cs-dz*b.sn)<3.085+pad&&Math.abs(dx*b.sn+dz*b.cs)<0.765+pad) return b; } } return null; }
const bedUnder=(x,z)=>!!bedAt(x,z,0.3);   // (no grass so near that its blades reach through the boards)
// what you stand on there: its earth, or the edge of its boards
function bedTop(x,z){ const b=bedAt(x,z,0); if(!b) return -1e9; const p=bedAcross(b,x,z); return b.y+(Math.abs(p[0])>3.03||Math.abs(p[1])>0.6875?BED_RIM:0.19); }
// how high the raked earth lies: a ridge under each row, a hill under each pumpkin; never over the rim
function bedRidge(K,x,z){ let h=0; if(K.hill){ for(let i=0;i<K.per;i++){ const dx=x-(-1+2*(i+0.5)/K.per)*K.hx; h=Math.max(h,Math.exp(-(dx*dx*5+z*z*7))); } } else for(const r of K.rows){ const d=(z-r)/K.w; h=Math.max(h,Math.exp(-d*d)); } return 0.166+0.046*h; }
// ---- where each plant stands: its place, turn and size, a little different in every bed ----
function bedPlants(b){
  if(b.P) return b.P; const K=CROPS[b.crop], q=mulberry((Math.round(b.x*11)^Math.round(b.z*23)^0x51b)>>>0), P=[], col=new THREE.Color(K.col||'#ffffff');
  for(const r of K.rows) for(let i=0;i<K.per;i++){ const lx=(-1+2*(i+0.5)/K.per)*K.hx+(q()-0.5)*2*K.j, lz=r+(q()-0.5)*K.j, s=K.s[0]+q()*K.s[1], v=0.88+q()*0.2, w=q();
    const ry=K.lean?(r>0?0:Math.PI):K.turn?K.turn*Math.floor(q()*6.2832/K.turn)+(q()-0.5)*(K.wob||0.12):q()*6.2832;
    P.push({lx,lz,x:b.x+lx*b.cs+lz*b.sn,z:b.z-lx*b.sn+lz*b.cs,y:b.y+bedRidge(K,lx,lz)-0.012,ry:b.ry+ry,s,c:[col.r*v*(0.96+w*0.08),col.g*v,col.b*v*(1.04-w*0.08)]}); }
  return b.P=P; }
const bedGrown=(k,i)=>{ const T=BEDT.m[k], t=T?T[i]:undefined; return t===undefined?1:clamp((time-t)/BED_DAYS,0,1); };

// ---- the frame, for a town's mesh: two boards a side one over the other, their ends covered by the end boards, pegged to posts within the
// corners and to stakes without; two shades of old wood, four frames that differ. Nothing of it further than 3.1 by 0.8 m from the middle ----
const bedFrame=(v,part)=>yWood('bedf'+part+v,S=>{ const h=(i,j)=>hash2(i+v*13+3,j+5,178.5|0)-0.5, sd=(i,j)=>Math.floor((h(i,j)+0.5)*60);
  if(part==='a'||part==='b') for(const s of [-1,1]) for(const u of [0,1]){ if((u+(s>0?1:0)+v)%2!==(part==='a'?0:1)) continue;
      const y0=u?0.1195:-0.05, y1=u?0.2425:0.115, y=(y0+y1)/2, t=0.055-0.004*(h(u,s+3)+0.5), j=(h(s+2,u)*1.1), e=0.0025*h(s+4,u+6);
      // (a side is two boards long, butted behind a stake)
      S.stick([-3.029,y+e,s*0.715],[j-0.002,y,s*0.715],t,y1-y0,sd(1+u,s+2),u?'':'a'); S.stick([j+0.002,y,s*0.715],[3.029,y-e,s*0.715],t,y1-y0,sd(3+u,s+2),u?'':'z');
      S.stick([s*3.0575,y,-0.752-0.008*h(s+2,u+2)],[s*3.0575,y+e,0.752+0.008*h(s+1,u+3)],t,y1-y0,sd(5+u,s+2)); }
  if(part==='c') for(const s of [-1,1]) for(const q of [-1,1]){ S.stick([q*2.981,-0.05,s*0.638],[q*2.981+0.004*h(q+2,s),0.292+0.02*h(s,q+3),s*0.638],0.086,0.086,sd(q+7,s+2),'a');
      for(const x of [1.02,2.02]){ const X=q*x+0.12*h(q+3,Math.round(x*3)+s); S.stick([X,-0.05,s*0.7665],[X+0.006*h(q,s+5),0.272+0.03*h(q+6,s+Math.round(x)),s*0.7665],0.062,0.04,sd(q+9,s+Math.round(x*2)),'a'); } } });
// its pegs, and the wood heads of the trenails: seen near you only
const bedPegs=v=>yWood('bedp'+v,S=>{ for(const s of [-1,1]) for(const q of [-1,1]) for(const y of [0.045,0.185]){ yRod(S,[[q*2.981,y,s*0.7435],[q*2.981,y+0.002,s*0.752]],0.0115,6,7,{no:'a'}); yRod(S,[[q*3.0855,y+0.012,s*0.638],[q*3.0935,y+0.012,s*0.638]],0.0115,6,9,{no:'a'}); } },true);
// tomato stakes and the poles beans climb: two rows leaning to a ridge pole they are crossed over
const bedStakes=(crop,v)=>yWood('beds'+crop+v,S=>{ const K=CROPS[crop], h=(i,j)=>hash2(i+v*17+3,j+7,179)-0.5;
  for(let i=0;i<K.per;i++) for(const r of K.rows){ const x=(-1+2*(i+0.5)/K.per)*K.hx, s=r>0?1:-1;
    if(crop==='tomato') yRod(S,[[x,0.12,r],[x+0.012*h(i,s),0.8,r+0.012*h(i,s+3)],[x+0.03*h(i,s+5),1.44+0.12*h(i,s+7),r+0.02*h(i,s+9)]],[0.0165,0.0155,0.013],6,(i*7+s*3+20)&63,{no:'a',bark:i%3===0});
    else yRod(S,[[x+s*0.022,0.12,r],[x+s*0.022,1.05,r*0.5],[x+s*0.022,2.02+0.1*h(i,s),-r*0.033]],[0.0165,0.015,0.0115],6,(i*7+s*3+20)&63,{no:'a',bark:i%2===0}); }
  if(crop==='beans') yRod(S,[[-2.9,1.985,0],[0,1.978,0.004],[2.9,1.99,0]],[0.017,0.016,0.0135],6,31,{bark:1}); },true);
function bedParts(o,B,put){
  const v=(hash2(Math.round(o.x*5),Math.round(o.z*5),180)*4)|0, w=hash2(Math.round(o.x*5),Math.round(o.z*5),181), crop=bedCrop(o), sh=(c,k)=>shade(c,k); PSURF=2;
  put(B,bedFrame(v,'a'),0,0,0,0,1,1,1,sh(w<0.5?YC.old:'#837867',0.86+w*0.2)); put(B,bedFrame(v,'b'),0,0,0,0,1,1,1,sh(w<0.5?YC.oak:'#8a7f70',0.88+w*0.16)); put(B,bedFrame(v,'c'),0,0,0,0,1,1,1,sh('#6a5a48',0.9+w*0.2)); put(B,bedPegs(v),0,0,0,0,1,1,1,'#4f4132');
  if(crop==='tomato'||crop==='beans') put(B,bedStakes(crop,v%2),0,0,0,0,1,1,1,crop==='beans'?'#8d7a5e':'#9a8a6c');
  // the earth as it is seen from afar; near you the raked earth lies on it (bedSoil)
  PSURF=0; put(B,CGEO.box,0,0.075,0,0,6.08,0.15,1.386,'#463425'); PSURF=undefined; }

// ---- the earth: raked in ridges, crumbs and clods on it, below the rim and within the boards; in the land's own soil ----
function* bedSoilGen(L){
  const P=[], C=[], I=[], A=new THREE.Color('#4b3828'), D=new THREE.Color('#6e553f'), NX=52, NZ=16, c=new THREE.Color();
  for(const b of L){ const K=CROPS[b.crop], o=P.length/3, h=(i,j)=>hash2(Math.round(b.x*7)+i*3,Math.round(b.z*7)+j*5,182), at=(lx,y,lz,k)=>{ P.push(b.x+lx*b.cs+lz*b.sn,b.y+y,b.z-lx*b.sn+lz*b.cs); c.copy(A).lerp(D,clamp(k,0,1)); C.push(c.r,c.g,c.b); };
    for(let j=0;j<=NZ;j++) for(let i=0;i<=NX;i++){ const u=i/NX*2-1, w=j/NZ*2-1, edge=i===0||i===NX||j===0||j===NZ, lx=u*3.027+(edge?0:(h(i,j)-0.5)*0.07), lz=w*0.6845+(edge?0:(h(i+90,j)-0.5)*0.05), r=bedRidge(K,lx,lz), y=Math.min(0.224,r+(h(i,j+60)-0.5)*0.026+(edge?0.006:0)); at(lx,y,lz,(r-0.166)*13+(h(i+30,j+30)-0.5)*0.6+0.12); }
    for(let j=0;j<NZ;j++) for(let i=0;i<NX;i++){ const a=o+j*(NX+1)+i; I.push(a,a+NX+1,a+1,a+1,a+NX+1,a+NX+2); }
    // clods: small broken lumps half sunk in it
    for(let q=0;q<46;q++){ const n=P.length/3, lx=(h(q,200)*2-1)*2.9, lz=(h(q,201)*2-1)*0.6, r=0.012+0.018*h(q,202)*h(q,203), y=Math.min(bedRidge(K,lx,lz),0.232-r*0.8), t=h(q,204)*6.283, k=0.2+h(q,205)*0.6; for(let i=0;i<5;i++) at(lx+Math.cos(t+i*1.257)*r*(0.8+0.5*h(q,i+210)),y-0.006,lz+Math.sin(t+i*1.257)*r*(0.8+0.5*h(q,i+220)),k); at(lx,y+r*0.75,lz,k+0.15); for(let i=0;i<5;i++) I.push(n+i,n+5,n+(i+1)%5); } yield; }
  const G=new THREE.BufferGeometry(), n=P.length/3; G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); G.setAttribute('pave',new THREE.Float32BufferAttribute(new Float32Array(n),1)); G.setAttribute('grow',new THREE.Float32BufferAttribute(new Float32Array(n).fill(-1),1)); G.setIndex(I); G.computeVertexNormals(); G.computeBoundingSphere();
  const m=new THREE.Mesh(G,terrainMat); m.receiveShadow=true; return m; }
const bedSoil=L=>{ const J=bedSoilGen(L); let q; do q=J.next(); while(!q.done); return q.value; };

// ---- the leaves and skins, painted once as the game loads: 16 pictures. A leaf's foot is at the bottom and its tip at the top, its outline in
// the picture's alpha; a skin (0, 1, 10 to 15) keeps how rough it is there ----
const BEDW=512;
function* bedPaint(out){
  const W=BEDW, mk=()=>{ const c=document.createElement('canvas'); c.width=c.height=W; return c.getContext('2d',{willReadFrequently:true}); }, g=mk(), a=mk(), T=6.283185; let R=mulberry(178);
  const rr=(x,y)=>x+R()*(y-x), rgba=(c,k)=>{ const q=new THREE.Color(c); return 'rgba('+[q.r,q.g,q.b].map(v=>Math.round(v*255)).join(',')+','+k+')'; };
  const poly=(c,L)=>{ c.beginPath(); L.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); };
  // a vein: along a bent line, thick at its foot and thin at its end
  const vein=(c,x0,y0,xc,yc,x1,y1,w0,w1,col)=>{ const A=[], B=[]; for(let i=0;i<=14;i++){ const t=i/14, u=1-t, x=u*u*x0+2*u*t*xc+t*t*x1, y=u*u*y0+2*u*t*yc+t*t*y1, dx=2*u*(xc-x0)+2*t*(x1-xc), dy=2*u*(yc-y0)+2*t*(y1-yc), l=Math.hypot(dx,dy)||1, w=(w0+(w1-w0)*t)/2; A.push([x-dy/l*w,y+dx/l*w]); B.push([x+dy/l*w,y-dx/l*w]); } c.fillStyle=col; poly(c,A.concat(B.reverse())); c.fill(); };
  const blot=(n,r0,r1,cols,k)=>{ for(let i=0;i<n;i++){ const x=rr(0,W), y=rr(0,W), r=rr(r0,r1), q=g.createRadialGradient(x,y,0,x,y,r), c=cols[(R()*cols.length)|0]; q.addColorStop(0,rgba(c,k)); q.addColorStop(1,rgba(c,0)); g.fillStyle=q; g.fillRect(x-r,y-r,r*2,r*2); } };
  const lay=(k,seed,paint)=>{ R=mulberry(seed); g.globalAlpha=1; a.fillStyle='#000'; a.fillRect(0,0,W,W); paint(); const d=g.getImageData(0,0,W,W).data, m=a.getImageData(0,0,W,W).data, o=k*W*W*4; for(let i=0;i<d.length;i+=4){ out[o+i]=d[i]; out[o+i+1]=d[i+1]; out[o+i+2]=d[i+2]; out[o+i+3]=m[i]; } };
  const cut=L=>{ a.fillStyle='#fff'; poly(a,L); a.fill(); }, all=v=>{ const h=Math.round(v*255); a.fillStyle='rgb('+h+','+h+','+h+')'; a.fillRect(0,0,W,W); };
  // 2: a cabbage's leaf, broad and waved, a thick pale rib and its branches, puckered between them
  const cab=(k,seed,c0,c1,rib)=>lay(k,seed,()=>{ const q=g.createRadialGradient(256,330,20,256,250,330); q.addColorStop(0,c0); q.addColorStop(1,c1); g.fillStyle=q; g.fillRect(0,0,W,W); blot(150,14,44,['#abbd85','#5b7746','#879f63'],0.17);
    const V=[]; for(let i=0;i<8;i++) for(const s of [-1,1]){ const y=458-i*50+rr(-7,7)+(s>0?14:0), L=220-Math.abs(i-3.4)*17, up=70+i*13; V.push([256+s*(17-i*1.7),y,256+s*L*0.5,y-up*0.24,256+s*L,y-up]); }
    // (light on each swelling, shade where the veins hold it down)
    for(const v of V){ g.strokeStyle=rgba('#47633a',0.30); g.lineWidth=22; g.lineCap='round'; g.beginPath(); g.moveTo(v[0],v[1]+13); g.quadraticCurveTo(v[2],v[3]+14,v[4],v[5]+12); g.stroke(); g.strokeStyle=rgba('#d2ddb0',0.24); g.lineWidth=15; g.beginPath(); g.moveTo(v[0],v[1]-23); g.quadraticCurveTo(v[2],v[3]-25,v[4],v[5]-18); g.stroke(); }
    for(const v of V){ for(let j=1;j<6;j++){ const t=j/6, u=1-t, x=u*u*v[0]+2*u*t*v[2]+t*t*v[4], y=u*u*v[1]+2*u*t*v[3]+t*t*v[5], s=v[4]>256?1:-1; for(const e of [-1,1]) vein(g,x,y,x+s*rr(8,18),y+e*13,x+s*rr(16,30),y+e*rr(22,36),3.2,1,rgba(rib,0.55)); } vein(g,...v,9.5,2.2,rgba(rib,0.95)); }
    vein(g,256,520,250,250,257,26,52,4,rib); vein(g,250,520,246,260,255,60,13,1,rgba('#ffffff',0.35));
    const O=[]; for(const s of [1,-1]) for(let i=0;i<=60;i++){ const t=s>0?i/60:1-i/60, y=W-2-t*(W-16), w=y>232?68+172*Math.pow(1-(y-232)/280,0.62):240*Math.sqrt(Math.max(0,1-((232-y)/220)**2)); O.push([256+s*Math.max(1,w+(t>0.12&&t<0.97?8*Math.sin(t*31+s)+5*Math.sin(t*67+s*2):0)),y]); } cut(O); });
  cab(2,3,'#a7b981','#6a864d','#dde3c4'); yield;
  // 3: a pumpkin's: five lobes, toothed, pale along its veins, where its stalk holds it a third of the way up
  lay(3,5,()=>{ g.fillStyle='#587f39'; g.fillRect(0,0,W,W); blot(170,12,42,['#7ba04f','#446a2c','#6b9144'],0.22); const X=256, Y=330, E=[[0,-308],[-0.98,-262],[0.98,-262],[-1.86,-222],[1.86,-222]], tip=e=>[X+Math.sin(e[0])*-e[1]*0.97,Y+Math.cos(e[0])*e[1]*0.97];
    for(const e of E){ const p=tip(e), dx=p[0]-X, dy=p[1]-Y; for(let j=1;j<7;j++) for(const s of [-1,1]){ const t=0.12+j*0.12, x=X+dx*t, y=Y+dy*t, l=(1-t)*86+16, n=[-dy,dx].map(v=>v/Math.hypot(dx,dy)*s), f=[dx,dy].map(v=>v/Math.hypot(dx,dy)); const x1=x+n[0]*l+f[0]*l*0.75, y1=y+n[1]*l+f[1]*l*0.75; g.strokeStyle=rgba('#b9cc92',0.26); g.lineWidth=13; g.lineCap='round'; g.beginPath(); g.moveTo(x,y); g.lineTo((x+x1)/2,(y+y1)/2); g.stroke(); vein(g,x,y,x+n[0]*l*0.4+f[0]*l*0.2,y+n[1]*l*0.4+f[1]*l*0.2,x1,y1,4.4,1.2,rgba('#b7cc8c',0.85)); } vein(g,X,Y,X+dx*0.5+dy*0.04,Y+dy*0.5-dx*0.04,p[0],p[1],12,2,'#c3d59a'); }
    const O=[]; for(let i=0;i<220;i++){ const f=i/220*T-Math.PI, b=Math.abs(f), t=i%4<2?1:0.945, r=(252+56*Math.max(0,1-b/0.9))*(0.77+0.23*Math.pow(Math.abs(Math.cos(b*3.2)),0.8))*t*(1-0.82*Math.exp(-(((Math.PI-b)/0.36)**2))); O.push([X+Math.sin(f)*r*0.98,Math.min(W-2,Math.max(3,Y-Math.cos(f)*r))]); } cut(O); }); yield;
  // 4: a blade of corn: long lines and a pale rib
  lay(4,7,()=>{ const q=g.createLinearGradient(0,0,W,0); for(const [t,c] of [[0,'#5c8a36'],[0.3,'#74a146'],[0.5,'#86ad55'],[0.7,'#709d42'],[1,'#557f33']]) q.addColorStop(t,c); g.fillStyle=q; g.fillRect(0,0,W,W); for(let i=0;i<72;i++){ const x=i*7.1+rr(-2,2); g.strokeStyle=rgba(i%2?'#a5c474':'#3f6a28',rr(0.14,0.4)); g.lineWidth=rr(1.4,3.4); g.beginPath(); g.moveTo(x,W); g.quadraticCurveTo(x+rr(-5,5),256,256+(x-256)*0.9,0); g.stroke(); } blot(40,18,60,['#93b45a','#49752c'],0.14);
    vein(g,256,516,256,250,256,0,34,8,'#c9d9a0'); vein(g,250,516,250,250,254,0,8,2,rgba('#f0f5d8',0.6)); const s=g.createLinearGradient(0,0,0,120); s.addColorStop(0,rgba('#b79d5a',0.75)); s.addColorStop(1,rgba('#b79d5a',0)); g.fillStyle=s; g.fillRect(0,0,W,120); const O=[]; for(const e of [1,-1]) for(let i=0;i<=50;i++){ const t=e>0?i/50:1-i/50; O.push([256+e*250*Math.min(1,0.55+t*3)*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(t-0.3)/0.7),2.2))),W-t*(W-3)]); } cut(O); }); yield;
  // a leaflet of a leaf of many: from its foot out along `an` (0 up), its edge toothed, its rib and its side veins
  const let_=(x,y,an,L,w,n,c,v,sh)=>{ const at=(t,s)=>{ const k=w*Math.pow(Math.sin(Math.PI*Math.pow(t,sh||0.72)),0.85)*s, d=t*L; return [x+Math.sin(an)*d+Math.cos(an)*k,y-Math.cos(an)*d+Math.sin(an)*k]; }, O=[], m=(n||6)*4; for(const s of [1,-1]) for(let i=0;i<=m;i++){ const t=s>0?i/m:1-i/m; O.push(at(t,s*(i%4<2||!n?1:0.86))); }
    g.fillStyle=c; poly(g,O); g.fill(); g.save(); poly(g,O); g.clip(); g.fillStyle=rgba('#ffffff',0.07); poly(g,[at(0,0),...[0.2,0.4,0.6,0.8,1].map(t=>at(t,1.2))]); g.fill(); for(let j=1;j<7;j++) for(const s of [-1,1]){ const p=at(j/8,0), q=at(Math.min(1,j/8+0.2),s*0.92); g.strokeStyle=rgba('#1f3a14',0.2); g.lineWidth=7; g.beginPath(); g.moveTo(p[0],p[1]+4); g.lineTo(q[0],q[1]+4); g.stroke(); vein(g,p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2-2,q[0],q[1],3.2,1,rgba(v,0.8)); } const p=at(1,0); vein(g,x,y,(x+p[0])/2,(y+p[1])/2,p[0],p[1],6,1.4,v); g.restore(); cut(O); };
  const stem=(x0,y0,xc,yc,x1,y1,w0,w1,c)=>{ vein(g,x0,y0,xc,yc,x1,y1,w0,w1,c); vein(a,x0,y0,xc,yc,x1,y1,w0+2,w1+2,'#fff'); };
  // 5: a tomato's, of many leaflets
  lay(5,11,()=>{ g.fillStyle='#4f7d38'; g.fillRect(0,0,W,W); const G5=['#5b8c40','#4f7e37','#659747'], c=()=>G5[(R()*3)|0]; stem(256,512,250,300,256,150,13,6,'#7f9f55'); for(const [y,L,w] of [[418,176,48],[306,186,52],[208,150,44]]) for(const s of [-1,1]) let_(256,y+(s>0?10:0),s*rr(1.0,1.18),L,w,6,c(),'#a5c47d'); for(const y of [364,258]) for(const s of [-1,1]) let_(256,y,s*1.25,64,20,2,c(),'#a5c47d'); let_(256,176,rr(-0.06,0.06),168,58,6,c(),'#a5c47d'); }); yield;
  // 6: a bean's: three leaflets on a stalk
  lay(6,13,()=>{ g.fillStyle='#639640'; g.fillRect(0,0,W,W); stem(256,512,258,400,256,262,11,7,'#93b563'); let_(256,300,-1.36,246,92,0,'#659a42','#b5d18c',0.66); let_(256,300,1.36,246,92,0,'#5d9140','#b5d18c',0.66); let_(256,268,0,258,104,0,'#6fa54a','#bcd693',0.66); }); yield;
  // 7: a carrot's frond, fine as a fern
  lay(7,17,()=>{ g.fillStyle='#5f9a3c'; g.fillRect(0,0,W,W); g.lineCap=a.lineCap='round'; const st=(x0,y0,x1,y1,w,c)=>{ for(const q of [g,a]){ q.strokeStyle=q===a?'#fff':c; q.lineWidth=w; q.beginPath(); q.moveTo(x0,y0); q.lineTo(x1,y1); q.stroke(); } }, GR=['#6aa644','#578f38','#7bb552','#4d8232']; stem(256,512,252,280,256,24,14,5,'#8db45c');
    // (side fronds well apart, so that you see between them)
    for(let i=0;i<8;i++) for(const s of [-1,1]){ const y=446-i*54+(s>0?20:0), L=i<2?150+i*46:236-(i-2)*30, an=s*(1.02-i*0.045), dx=Math.sin(an), dy=-Math.cos(an); st(256,y,256+dx*L,y+dy*L,6,'#7ca851'); for(let j=1;j<9;j++) for(const e of [-1,1]){ const t=(j+(e>0?0.4:0))/9, x=256+dx*L*t, z=y+dy*L*t, l=(1-t*0.62)*32*Math.min(1,L/150), b=an+e*0.8, u=Math.sin(b), w=-Math.cos(b), c=GR[(R()*4)|0]; st(x,z,x+u*l,z+w*l,6.5,c); if(j%2) st(x+u*l*0.5,z+w*l*0.5,x+u*l*0.5+Math.sin(b-e*0.7)*l*0.5,z+w*l*0.5-Math.cos(b-e*0.7)*l*0.5,5.5,c); } } }); yield;
  // 8: a petal; 9: a corn plant's plume
  lay(8,19,()=>{ const q=g.createLinearGradient(0,W,0,0); q.addColorStop(0,'#d98a1c'); q.addColorStop(0.5,'#f0ab22'); q.addColorStop(1,'#f3bd3c'); g.fillStyle=q; g.fillRect(0,0,W,W); for(let i=-3;i<=3;i++) vein(g,256+i*16,512,256+i*62,260,256+i*26,20,i?7:12,2,rgba('#b7701a',0.5)); const O=[]; for(const e of [1,-1]) for(let i=0;i<=30;i++){ const t=e>0?i/30:1-i/30; O.push([256+e*(70+178*Math.sin(Math.min(1,t*1.5)*1.57))*(t>0.6?Math.pow(1-(t-0.6)/0.4,0.7):1),W-t*(W-4)]); } cut(O); }); yield;
  lay(9,23,()=>{ g.fillStyle='#b9974f'; g.fillRect(0,0,W,W); for(const q of [g,a]){ q.save(); q.scale(7,1); } vein(g,36.5,512,36.5,256,36.5,8,4,2,'#9b8a45'); vein(a,36.5,512,36.5,256,36.5,8,4.6,2.6,'#fff');
    for(let j=0;j<21;j++) for(const s of [-1,1]){ const y=462-j*21.5+(s>0?9:0), n=s*(0.5-j*0.012), X=36.5+s*(12.5-j*0.32), rx=rr(5.6,7.4), ry=rr(13,17); a.fillStyle='#fff'; a.beginPath(); a.ellipse(X,y,rx,ry,n,0,T); a.fill(); g.fillStyle=['#d9ba6a','#c6a455','#b48d57','#ad7f58'][(R()*4)|0]; g.beginPath(); g.ellipse(X,y,rx,ry,n,0,T); g.fill(); g.strokeStyle=rgba('#6f5426',0.45); g.lineWidth=1.1; g.beginPath(); g.moveTo(X-Math.sin(n)*-ry*0.8,y-Math.cos(n)*ry*0.8); g.lineTo(X+Math.sin(n)*-ry*0.8,y+Math.cos(n)*ry*0.8); g.stroke(); } for(const q of [g,a]) q.restore(); }); yield;
  // ---- skins ----
  // 0: a pumpkin's: ten ribs round, darker in the grooves, paler below, greenish by the stalk
  lay(0,29,()=>{ for(let i=0;i<10;i++){ const x=i*51.2, q=g.createLinearGradient(x,0,x+51.2,0); q.addColorStop(0,'#a4500f'); q.addColorStop(0.2,'#cf6c18'); q.addColorStop(0.5,'#e3862a'); q.addColorStop(0.8,'#cc6917'); q.addColorStop(1,'#a4500f'); g.fillStyle=q; g.fillRect(x-0.5,0,52.2,W); } blot(240,3,13,['#f0a550','#b85c14','#e8954a'],0.3); for(let i=0;i<90;i++){ const x=rr(0,W), y=rr(60,W-60); g.strokeStyle=rgba('#f3b56a',0.2); g.lineWidth=rr(1,3); g.beginPath(); g.moveTo(x,y); g.lineTo(x+rr(-3,3),y+rr(20,70)); g.stroke(); } let q=g.createLinearGradient(0,0,0,110); q.addColorStop(0,rgba('#6f6a2c',0.95)); q.addColorStop(0.5,rgba('#a8762a',0.5)); q.addColorStop(1,rgba('#c8741e',0)); g.fillStyle=q; g.fillRect(0,0,W,110); q=g.createLinearGradient(0,W,0,W-120); q.addColorStop(0,rgba('#e3b070',0.8)); q.addColorStop(1,rgba('#e3b070',0)); g.fillStyle=q; g.fillRect(0,W-120,W,120); all(0.47); }); yield;
  // 1: corn on its cob: rows of grains
  lay(1,31,()=>{ g.fillStyle='#8f5a12'; g.fillRect(0,0,W,W); const nx=12, ny=26; for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const w=W/nx, h=W/ny, x=i*w, y=j*h, c=['#edbb35','#e6ad27','#f2c84a','#dca222'][(R()*4)|0], q=g.createRadialGradient(x+w*0.45,y+h*0.4,1,x+w*0.5,y+h*0.5,w*0.62); q.addColorStop(0,'#fbe08a'); q.addColorStop(0.35,c); q.addColorStop(1,'#a86a14'); g.fillStyle=q; const r=6; g.beginPath(); g.moveTo(x+2+r,y+1.4); g.lineTo(x+w-2-r,y+1.4); g.quadraticCurveTo(x+w-2,y+1.4,x+w-2,y+1.4+r); g.lineTo(x+w-2,y+h-1.4-r); g.quadraticCurveTo(x+w-2,y+h-1.4,x+w-2-r,y+h-1.4); g.lineTo(x+2+r,y+h-1.4); g.quadraticCurveTo(x+2,y+h-1.4,x+2,y+h-1.4-r); g.lineTo(x+2,y+1.4+r); g.quadraticCurveTo(x+2,y+1.4,x+2+r,y+1.4); g.fill(); } all(0.42); }); yield;
  // 10: a carrot's; 11: an onion's; 12: a tomato's
  lay(10,37,()=>{ const q=g.createLinearGradient(0,0,0,W); q.addColorStop(0,'#7c7a35'); q.addColorStop(0.16,'#b8691f'); q.addColorStop(0.35,'#dd741f'); q.addColorStop(1,'#d2651a'); g.fillStyle=q; g.fillRect(0,0,W,W); for(let i=0;i<60;i++){ const y=rr(60,W), x=rr(-60,W), l=rr(60,260); g.strokeStyle=rgba(i%3?'#a8480f':'#f0a35c',rr(0.2,0.5)); g.lineWidth=rr(1.5,5); g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+l/2,y+rr(-7,7),x+l,y+rr(-5,5)); g.stroke(); } all(0.62); });
  lay(11,41,()=>{ const q=g.createLinearGradient(0,0,0,W); q.addColorStop(0,'#cdb98a'); q.addColorStop(0.2,'#cf9a52'); q.addColorStop(0.7,'#b97a38'); q.addColorStop(1,'#d8c39a'); g.fillStyle=q; g.fillRect(0,0,W,W); for(let i=0;i<54;i++){ const x=i*9.5+rr(-3,3); g.strokeStyle=rgba(i%3?'#8a5422':'#ecc98f',rr(0.25,0.55)); g.lineWidth=rr(1.4,4.5); g.beginPath(); g.moveTo(x,0); g.quadraticCurveTo(x+rr(-10,10),256,x+rr(-5,5),W); g.stroke(); } all(0.5); }); yield;
  lay(12,43,()=>{ const q=g.createLinearGradient(0,0,0,W); q.addColorStop(0,'#9a4a1c'); q.addColorStop(0.16,'#c8391b'); q.addColorStop(0.5,'#cc2a1a'); q.addColorStop(1,'#b81f16'); g.fillStyle=q; g.fillRect(0,0,W,W); blot(60,30,90,['#e0442a','#b51d15'],0.25); for(let i=0;i<260;i++){ g.fillStyle=rgba('#f0906a',0.28); g.fillRect(rr(0,W),rr(0,W),2,2); } all(0.3); });
  // 13: a green stalk; 14: the husk round a cob; 15: straw twine
  lay(13,47,()=>{ g.fillStyle='#86a552'; g.fillRect(0,0,W,W); for(let i=0;i<64;i++){ const x=i*8+rr(-2,2); g.strokeStyle=rgba(i%2?'#5f7f36':'#b3cb80',rr(0.2,0.5)); g.lineWidth=rr(2,5); g.beginPath(); g.moveTo(x,0); g.lineTo(x+rr(-5,5),W); g.stroke(); } blot(30,20,60,['#a3bd6c','#6d8c40'],0.22); all(0.68); }); yield;
  lay(14,53,()=>{ const q=g.createLinearGradient(0,0,0,W); q.addColorStop(0,'#c9b981'); q.addColorStop(0.3,'#b3bf78'); q.addColorStop(1,'#8fab58'); g.fillStyle=q; g.fillRect(0,0,W,W); for(let i=0;i<58;i++){ const x=i*8.9+rr(-2,2); g.strokeStyle=rgba(i%2?'#7f9a4a':'#d9dfae',rr(0.25,0.55)); g.lineWidth=rr(1.6,4); g.beginPath(); g.moveTo(256+(x-256)*0.75,0); g.quadraticCurveTo(x,200,x,W); g.stroke(); } all(0.7); });
  lay(15,59,()=>{ g.fillStyle='#b3965f'; g.fillRect(0,0,W,W); for(let i=-20;i<40;i++){ g.strokeStyle=rgba(i%2?'#7d6236':'#dcc48c',0.6); g.lineWidth=8; g.beginPath(); g.moveTo(i*22,0); g.lineTo(i*22+220,W); g.stroke(); } all(0.85); }); yield; }

// ---- the shapes. fl of each point: which picture (24 and more: a skin, that many less), how open to the light, how much of the plant's own
// colour it takes, how it moves in the wind ----
const BEDSK={pumpkin:24,grain:25,carrot:34,onion:35,tomato:36,stalk:37,husk:38,twine:39};
function plantShape(){
  const P=[], N=[], U=[], F=[], I=[]; let n=0;
  const S={
    // rows of points, each row across, the rows going on along it. ly: its picture; f(u,v): [light, tint, wind]; ring: its ends meet; o.u, o.v: which part of the picture
    sheet(R,ly,f,o){ o=o||{}; const h=R.length, w=R[0].length, b=n, u0=o.u?o.u[0]:0, u1=o.u?o.u[1]:1, v0=o.v?o.v[0]:0, v1=o.v?o.v[1]:1;
      for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const a=R[j?j-1:0][i], c=R[j<h-1?j+1:j][i], d=R[j][i?i-1:o.ring?w-2:0], e=R[j][i<w-1?i+1:o.ring?1:i], x=[e[0]-d[0],e[1]-d[1],e[2]-d[2]], y=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]; let q=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]], l=Math.hypot(q[0],q[1],q[2]); if(l<1e-9){ q=o.pole?[0,j?1:-1,0]:[0,1,0]; l=1; }
        const p=R[j][i], u=i/(w-1), v=j/(h-1), k=f(u,v); P.push(p[0],p[1],p[2]); N.push(q[0]/l,q[1]/l,q[2]/l); U.push(u0+(u1-u0)*u,v0+(v1-v0)*v); F.push(ly,k[0],k[1],k[2]); n++; }
      for(let j=0;j<h-1;j++) for(let i=0;i<w-1;i++){ const a=b+j*w+i; I.push(a,a+1,a+w,a+1,a+w+1,a+w); } },
    // a leaf: from its foot out along yaw, rising at e0 and bent to e1 at its tip, w broad and l long, cupped (its edges up) and waved
    leaf(o){ const nv=o.nv||4, nu=o.nu||2, R=[], cy=Math.cos(o.yaw), sy=Math.sin(o.yaw), p=o.at.slice(), tw=o.tw||0; if(o.back){ const e=o.e0; p[0]-=Math.cos(e)*cy*o.back*o.l; p[1]-=Math.sin(e)*o.back*o.l; p[2]-=Math.cos(e)*sy*o.back*o.l; }
      for(let j=0;j<=nv;j++){ const t=j/nv, e=o.e0+(o.e1-o.e0)*Math.pow(t,o.bend||1), cx=Math.cos(e), sx=Math.sin(e), d=[cx*cy,sx,cx*sy], up=[-sx*cy,cx,-sx*sy], a=tw*t, sd=[-sy*Math.cos(a)+up[0]*Math.sin(a),up[1]*Math.sin(a),cy*Math.cos(a)+up[2]*Math.sin(a)], row=[];
        for(let i=0;i<=nu;i++){ const s=i/nu*2-1, k=(o.cup||0)*(s*s-0.3)*o.w/2+(o.wave||0)*Math.sin(t*(o.wf||9)+s*1.9+(o.ph||0))*Math.abs(s)*Math.min(1,t*3), q=s*o.w/2; row.push([p[0]+sd[0]*q+up[0]*k,p[1]+sd[1]*q+up[1]*k,p[2]+sd[2]*q+up[2]*k]); }
        R.push(row); for(let c=0;c<3;c++) p[c]+=d[c]*o.l/nv; }
      const a0=o.ao?o.ao[0]:0.55, a1=o.ao?o.ao[1]:1, tk=o.tk===undefined?0.4:o.tk, w0=o.sw?o.sw[0]:0, w1=o.sw?o.sw[1]:0.3; S.sheet(R,o.ly,(u,v)=>[a0+(a1-a0)*v,tk,w0+(w1-w0)*v]); return p; },
    // a stalk through the points L, r thick at each, k sides
    tube(L,r,k,ly,o){ o=o||{}; const m=L.length, A=L[0], Z=L[m-1], up=Math.abs(Z[1]-A[1])>Math.hypot(Z[0]-A[0],Z[2]-A[2])*1.2, R=[]; for(let j=0;j<m;j++){ const a=L[j?j-1:0], c=L[j<m-1?j+1:j], t=[c[0]-a[0],c[1]-a[1],c[2]-a[2]], l=Math.hypot(t[0],t[1],t[2])||1, d=t.map(v=>v/l), h=up?[1,0,0]:[0,1,0]; let s=[d[1]*h[2]-d[2]*h[1],d[2]*h[0]-d[0]*h[2],d[0]*h[1]-d[1]*h[0]]; const q=Math.hypot(s[0],s[1],s[2])||1; s=s.map(v=>v/q); const w=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]], rr=Array.isArray(r)?r[j]:r, row=[]; for(let i=0;i<=k;i++){ const f=-i/k*6.283185, c1=Math.cos(f)*rr, s1=Math.sin(f)*rr; row.push([L[j][0]+s[0]*c1+w[0]*s1,L[j][1]+s[1]*c1+w[1]*s1,L[j][2]+s[2]*c1+w[2]*s1]); } R.push(row); }
      const a=o.ao||[0.75,1], w=o.sw||[0,0.2]; S.sheet(R,ly,(u,v)=>[a[0]+(a[1]-a[0])*v,o.tk||0,w[0]+(w[1]-w[0])*v],{ring:1,u:o.u,v:o.v}); },
    // a round thing: its outline [out, up] turned about its axis in k steps; m: where it lies; rib: [how many, how deep]
    turn(Q,k,ly,o){ o=o||{}; const V=new THREE.Vector3(), R=Q.map(([r,y])=>{ const row=[]; for(let i=0;i<=k;i++){ const f=-i/k*6.283185, e=o.rib?1-o.rib[1]*Math.pow(Math.abs(Math.cos(i/k*o.rib[0]*3.141593)),2.2)*Math.min(1,r*9):1; V.set(Math.cos(f)*r*e,y,Math.sin(f)*r*e); if(o.m) V.applyMatrix4(o.m); row.push([V.x,V.y,V.z]); } return row; }), a=o.ao||[0.6,1], w=o.sw||0; S.sheet(R,ly,(u,v)=>[a[0]+(a[1]-a[0])*v,o.tk||0,w],{ring:1,u:o.u,v:o.v}); },
    geo(){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setAttribute('fl',new THREE.Float32BufferAttribute(F,4)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); return g; },
    P,N,U,F,I,add(o,m){ // another shape set in at a place (m: where), its light turned with it
      const b=n, V=new THREE.Vector3(), M=new THREE.Matrix3().setFromMatrix4(m); for(let i=0;i<o.P.length;i+=3){ V.set(o.P[i],o.P[i+1],o.P[i+2]).applyMatrix4(m); P.push(V.x,V.y,V.z); V.set(o.N[i],o.N[i+1],o.N[i+2]).applyMatrix3(M).normalize(); N.push(V.x,V.y,V.z); n++; } U.push(...o.U); F.push(...o.F); for(const i of o.I) I.push(i+b); } };
  return S; }
const BEDGA=2.39996, bedDome=(r,y0,h,n)=>{ const o=[]; for(let i=0;i<=n;i++){ const t=i/n*Math.PI; o.push([Math.max(0.0005,Math.sin(t)*r),y0+(1-Math.cos(t))*h/2]); } return o; };
// each crop, l: how finely (0 beside you, 1 across the garden, 2 the slim one a whole bed of which is drawn at once), f: how far its fruit has
// come (0 none yet, 1 small and green, 2 nearly, 3 ripe)
const BEDPL={
  cabbage(S,l){ const h=(i,j)=>hash2(i+3,j+11,183);
    if(l===2){ for(let i=0;i<4;i++) S.leaf({at:[0,0.02,0],yaw:i*1.571+0.4,l:0.29,w:0.27,e0:0.75,e1:0.05,nv:1,nu:1,ly:2,ao:[0.5,1]}); S.turn([[0.07,0.03],[0.128,0.125],[0.0005,0.25]],5,26,{ao:[0.6,1.15],v:[0.3,0.75],tk:0.12}); return; }
    const A=l?6:9, B=l?0:6, nv=l?2:5, nu=l?1:4;
    for(let i=0;i<A;i++) S.leaf({at:[0,0.012+i*0.002,0],yaw:i*BEDGA+h(i,1)*0.4,l:0.285+h(i,2)*0.035,w:0.27+h(i,3)*0.03,e0:0.52+h(i,4)*0.34,e1:-0.12-h(i,5)*0.35,cup:0.34,wave:0.013,wf:13,ph:i*2,nv,nu,ly:2,ao:[0.42,1],sw:[0,0.14]});
    for(let i=0;i<B;i++) S.leaf({at:[0,0.03,0],yaw:i*BEDGA+1+h(i,6)*0.4,l:0.265+h(i,7)*0.03,w:0.265,e0:1.02+h(i,8)*0.16,e1:0.34-h(i,9)*0.3,cup:0.5,wave:0.012,wf:12,ph:i*3,nv,nu,ly:2,ao:[0.4,1.05],tk:0.36,sw:[0,0.1]});
    // the head: leaves wrapped over each other round a ball, each lying a little over the last
    const w=l?3:6, cy=0.134; for(let i=0;i<w;i++){ const yaw=i*BEDGA+0.5, r=0.119+i*(l?0.004:0.0028), R=[], mv=l?3:7, mu=l?2:5, el=0.62-(i%3)*0.16, c=Math.cos(yaw), s=Math.sin(yaw); for(let j=0;j<=mv;j++){ const a=(j/mv*2-1)*1.36+el, row=[]; for(let q=0;q<=mu;q++){ const b=(q/mu*2-1)*1.12, k=r*(1+0.05*Math.pow(Math.abs(q/mu*2-1),4)+(j===mv?0.035:0)+0.012*Math.sin(j*2.1+q*1.7+i)), x=Math.cos(b)*Math.cos(a)*k, y=Math.cos(b)*Math.sin(a)*k*0.92, z=-Math.sin(b)*k; row.push([x*c-z*s,cy+y,x*s+z*c]); } R.push(row); } S.sheet(R,2,(u,v)=>[0.62+0.5*Math.min(1,v*1.5),0.12,0]); }
    S.turn(bedDome(0.112,0.03,0.208,l?3:5),l?6:10,26,{ao:[0.5,0.95],tk:0.2,v:[0.35,0.7]}); },
  carrot(S,l){ const h=(i,j)=>hash2(i+3,j+17,184), n=l===2?3:l?6:11; for(let i=0;i<n;i++) S.leaf({at:[0,0.02,0],yaw:l===2?i*1.047:i*BEDGA+h(i,1)*0.5,l:0.3+h(i,2)*0.08,w:l===2?0.24:0.15+h(i,3)*0.03,e0:1.42-h(i,4)*0.16,e1:l===2?0.95:0.42+h(i,5)*0.35,bend:1.5,cup:-0.18,wave:0.012,wf:8,ph:i*2,nv:l===2?1:l?2:6,nu:l?1:2,ly:7,ao:[0.5,1.1],tk:0.3,sw:[0,0.4]});
    if(l===2) return; const k=l?6:10; S.turn(l?[[0.03,-0.03],[0.031,0.006],[0.016,0.026]]:[[0.026,-0.04],[0.0305,-0.01],[0.031,0.006],[0.0265,0.019],[0.015,0.026],[0.0005,0.027]],k,BEDSK.carrot,{ao:[0.45,1],v:[0.2,1]}); },
  onion(S,l){ const h=(i,j)=>hash2(i+3,j+23,185), n=l===2?0:l?4:7, k=l?3:5, m=l?3:6; if(l===2) for(let i=0;i<3;i++) S.leaf({at:[0,0.04,0],yaw:i*2.1,l:0.38,w:0.022,e0:1.4,e1:0.75,nv:1,nu:1,ly:4,ao:[0.7,1.05],tk:0.3,sw:[0,0.35]}); for(let i=0;i<n;i++){ const y=i*BEDGA+h(i,1)*0.6, L=0.32+h(i,2)*0.13, e0=1.45-h(i,3)*0.16, e1=0.9-h(i,4)*0.6, P=[], r=[], kn=i%3===1&&l<2?0.62:9; let p=[Math.cos(y)*0.009,0.05,Math.sin(y)*0.009]; for(let j=0;j<=m;j++){ const t=j/m, e=t>kn?e1-1.1:e0+(e1-e0)*t*t; P.push(p.slice()); r.push(0.0092*(0.75+0.7*Math.sin(Math.min(1,t*1.4)*1.8))*(1-Math.pow(t,3)*0.86)); p=[p[0]+Math.cos(e)*Math.cos(y)*L/m,p[1]+Math.sin(e)*L/m,p[2]+Math.cos(e)*Math.sin(y)*L/m]; } S.tube(P,r,k,BEDSK.stalk,{ao:[0.75,1.05],tk:0.2,sw:[0,0.35],v:[0,0.8]}); }
    S.turn(l===2?[[0.044,0],[0.02,0.05]]:l?[[0.034,-0.02],[0.045,0.012],[0.026,0.045],[0.009,0.066]]:[[0.026,-0.034],[0.041,-0.012],[0.0465,0.01],[0.042,0.03],[0.028,0.047],[0.0145,0.06],[0.0095,0.078]],l===2?4:l?6:11,BEDSK.onion,{ao:[0.45,1],v:[0.1,1]}); },
  // a vine creeping along the bed: its leaves stand off it on stalks of their own and leave the fruit in the open
  pumpkin(S,l,f){ const h=(i,j)=>hash2(i+3,j+29,186), V=[[[-0.02,0.02,0.02],[0.1,0.05,-0.12],[0.27,0.03,-0.3],[0.42,0.045,-0.42],[0.53,0.03,-0.5]],[[-0.02,0.02,0.02],[-0.16,0.055,0.02],[-0.3,0.03,-0.1],[-0.42,0.045,-0.3],[-0.52,0.03,-0.42]],[[-0.02,0.02,0.02],[-0.13,0.05,0.16],[-0.29,0.03,0.29],[-0.44,0.04,0.42]]];
    const on=(L,t)=>{ const q=t*(L.length-1), i=Math.min(L.length-2,Math.floor(q)), u=q-i; return [0,1,2].map(c=>L[i][c]+(L[i+1][c]-L[i][c])*u); };
    if(l<2) for(const L of V) S.tube(l?L:Array.from({length:9},(q,i)=>on(L,i/8)),l?0.009:Array.from({length:9},(q,i)=>0.0105-i*0.0006),l?3:5,BEDSK.stalk,{ao:[0.5,0.7],sw:[0,0]});
    // [vine, how far along it, which way the stalk leans, how tall, how broad the leaf]
    const E=[[0,0.3,-2.2,0.17,0.25],[0,0.55,-0.3,0.21,0.29],[0,0.78,-1.9,0.16,0.26],[0,1,-0.7,0.13,0.2],[1,0.28,2.0,0.2,0.27],[1,0.52,-2.4,0.18,0.28],[1,0.8,2.6,0.2,0.27],[1,1,-1.7,0.13,0.21],[2,0.4,1.0,0.17,0.25],[2,0.68,2.9,0.19,0.27],[2,1,1.7,0.14,0.22]];
    E.forEach(([q,t,a,H,w],i)=>{ if(l===2&&i%2) return; const p=on(V[q],t), lx=Math.cos(a)*0.05, lz=Math.sin(a)*0.05, top=[p[0]+lx,p[1]+H,p[2]+lz]; if(l<2) S.tube(l?[p,top]:[p,[p[0]+lx*0.2,p[1]+H*0.5,p[2]+lz*0.2],top],l?0.006:[0.0085,0.0065,0.0055],l?3:5,BEDSK.stalk,{ao:[0.45,0.9],sw:[0,0.12]});
      S.leaf({at:top,back:0.34,yaw:a+(h(i,1)-0.5)*0.5,l:w,w:w*1.04,e0:0.42-h(i,2)*0.3,e1:-0.42-h(i,3)*0.35,cup:l?0.2:0.34,wave:0.014,wf:7,ph:i*2,nv:l===2?1:l?2:5,nu:l===2?1:l?2:4,ly:3,ao:[0.85,1.05],tk:0.34,sw:[0.12,0.24]}); });
    if(l===0){ const at=[0.02,0.1,-0.07]; S.tube([[0.03,0.03,-0.03],at],[0.005,0.007],4,BEDSK.stalk); for(let i=0;i<5;i++) S.leaf({at,yaw:i*1.2566+0.3,l:0.085,w:0.062,e0:1.2,e1:0.1,cup:0.3,nv:3,nu:2,ly:8,ao:[0.7,1.1],tk:0,sw:[0.1,0.2]}); }
    if(!f) return; const k=[0,0.42,0.74,1][f], M=new THREE.Matrix4().compose(new THREE.Vector3(0.23,0,0.24),new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1,0.5,-0.14)),new THREE.Vector3(k,k,k)), R=0.185, sk=f<2?BEDSK.stalk:BEDSK.pumpkin;
    const Q=l===2?[[0.1,-0.01],[R,0.12],[0.1,0.235]]:l?[[0.09,-0.012],[R*0.95,0.05],[R,0.13],[R*0.72,0.218],[0.03,0.212]]:[[0.05,0.0],[0.115,-0.012],[0.163,0.028],[R,0.088],[R*0.995,0.14],[0.166,0.19],[0.122,0.226],[0.07,0.234],[0.03,0.219],[0.012,0.206]]; S.turn(Q,l===2?6:l?10:40,sk,{m:M,rib:l===2?null:[l?5:10,l?0.05:0.105],ao:[0.42,1.06]});
    const st=[[0,0.205,0],[0.004,0.245,0.004],[0.022,0.278,0.012],[0.052,0.294,0.02]].map(p=>new THREE.Vector3(...p).applyMatrix4(M).toArray()); if(l<2) S.tube(l?[st[0],st[2]]:st,l?0.014:[0.026*k,0.0155*k,0.0135*k,0.0165*k],l?4:7,BEDSK.stalk,{ao:[0.7,0.95],tk:0.15}); },
  corn(S,l,f){ const h=(i,j)=>hash2(i+3,j+31,187), H=1.62, X=y=>0.018*Math.sin(y*2.3), Z=y=>0.012*Math.sin(y*3.1+1), n=l===2?1:l?2:9;
    S.tube(Array.from({length:n+1},(q,i)=>{ const y=i/n*H-0.02; return [X(y),y,Z(y)]; }),Array.from({length:n+1},(q,i)=>0.0165-0.0095*i/n+(l||i%2?0:0.0016)),l?3:7,BEDSK.stalk,{ao:[0.55,1.05],tk:0.15,sw:[0,0.2]});
    const L=l===2?4:l?7:10; for(let i=0;i<L;i++){ const y=0.16+i*(1.36/L)+h(i,1)*0.05, s=i%2, up=i/L; S.leaf({at:[X(y),y,Z(y)],yaw:s*Math.PI+(h(i,2)-0.5)*0.75,l:0.6-Math.abs(up-0.5)*0.24+h(i,3)*0.06,w:0.082+h(i,4)*0.014,e0:1.18-h(i,5)*0.12,e1:-1.02+up*0.75-h(i,6)*0.35,bend:0.9,cup:-0.5,wave:l?0:0.011,wf:19,ph:i*2.3,tw:(h(i,7)-0.5)*0.9,nv:l===2?2:l?4:9,nu:l?1:2,ly:4,ao:[0.62,1.08],tk:0.35,sw:[0.12,0.42]}); }
    const nb=l===2?2:l?4:8, wb=l===2?0.05:l?0.038:0.03; S.leaf({at:[X(H),H-0.04,Z(H)],yaw:0.3,l:0.29,w:wb,e0:1.56,e1:1.4,nv:l?1:3,nu:1,ly:9,ao:[0.9,1.1],tk:0,sw:[0.2,0.45]});
    for(let i=0;i<nb;i++) S.leaf({at:[X(H),H-0.03+i*(l?0.02:0.01),Z(H)],yaw:i*BEDGA+0.8,tw:i%2?1.2:-1.2,l:0.215+h(i,40)*0.05-i*(l?0.02:0.008),w:wb,e0:1.35,e1:0.62+h(i,41)*0.35,nv:l?1:4,nu:1,ly:9,ao:[0.9,1.1],tk:0,sw:[0.2,0.45]});
    if(!f) return; const k=[0,0.5,0.8,1][f]; [[0.72,1,0.95],[0.98,-1,1],[1.17,1,0.8]].slice(0,l===2?2:3).forEach(([y,s,z],i)=>{ const a=(h(i,8)-0.5)*0.9+(s>0?1.2:-1.2)+(s>0?0:0.4), z1=z*k, M=new THREE.Matrix4().compose(new THREE.Vector3(X(y)+Math.cos(a)*0.012,y,Z(y)+Math.sin(a)*0.012),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.cos(a)*0.44,0.9,Math.sin(a)*0.44).normalize()),new THREE.Vector3(z1,z1,z1)), to=p=>new THREE.Vector3(...p).applyMatrix4(M).toArray();
      // a ripe cob: its husk drawn back from the grains; one still coming is shut in it
      if(l===2){ S.turn([[0.026,0.02],[0.037,0.12],[0.012,0.25]],3,f<3?BEDSK.husk:BEDSK.grain,{m:M,ao:[0.8,1.1],sw:0.15}); return; }
      if(f===3) S.turn(l?[[0.031,0.06],[0.0335,0.13],[0.024,0.21],[0.004,0.245]]:[[0.031,0.05],[0.0345,0.09],[0.0345,0.14],[0.0305,0.188],[0.021,0.226],[0.0095,0.245],[0.0005,0.249]],l?6:12,BEDSK.grain,{m:M,ao:[0.75,1.1],sw:0.15});
      S.turn(l?[[0.012,0],[0.037,0.05],[0.036,0.1]]:f===3?[[0.011,-0.004],[0.024,0.014],[0.035,0.045],[0.0385,0.08],[0.037,0.108],[0.0335,0.12]]:[[0.011,-0.004],[0.024,0.014],[0.035,0.05],[0.038,0.11],[0.032,0.18],[0.014,0.235],[0.004,0.25]],l?5:9,BEDSK.husk,{m:M,ao:[0.65,1],sw:0.15,v:[0,f===3?0.5:1]});
      if(!l&&f===3) for(let q=0;q<4;q++){ const b=q*1.571+0.5, R=[]; for(let j=0;j<=4;j++){ const t=j/4, e=0.034+0.052*t*t, wd=0.03*(1-t*t*0.86), v=0.07+0.115*t-0.05*t*t*t; R.push([-1,0,1].map(c=>to([Math.cos(b)*(e+(c?0.004:0))-Math.sin(b)*c*wd,v,Math.sin(b)*(e+(c?0.004:0))+Math.cos(b)*c*wd]))); } S.sheet(R,BEDSK.husk,(u,v)=>[0.75+0.3*v,0.1,0.15],{v:[0.2,1]}); }
      if(!l) for(let q=0;q<5;q++){ const b=q*1.2566; S.tube([to([0,0.24,0]),to([Math.cos(b)*0.012,0.268,Math.sin(b)*0.012]),to([Math.cos(b)*0.032,0.27+0.012*(q%2),Math.sin(b)*0.032])],[0.0035,0.0028,0.0008],3,BEDSK.twine,{ao:[0.5,0.7],sw:[0.15,0.2]}); } }); },
  // tied to its stake, which stands in the bed's own frame of things (bedStakes)
  tomato(S,l,f){ const h=(i,j)=>hash2(i+3,j+37,188), at=y=>{ const a=y*4.2+0.6, r=0.03+0.012*Math.sin(y*7); return [Math.cos(a)*r,y,Math.sin(a)*r]; }, n=l===2?1:l?3:12;
    S.tube(Array.from({length:n+1},(q,i)=>at(i/n*1.24)),Array.from({length:n+1},(q,i)=>0.0095-0.0055*i/n),l?3:5,BEDSK.stalk,{ao:[0.5,0.95],sw:[0,0.03]});
    const L=l===2?5:l?8:13; for(let i=0;i<L;i++){ const y=0.13+i*(1.12/L), p=at(y), u=i/L; S.leaf({at:p,yaw:i*BEDGA+h(i,1)*0.5,l:0.3-u*0.05+h(i,2)*0.03,w:0.27-u*0.04,e0:0.72-h(i,3)*0.35,e1:-0.62-h(i,4)*0.4,cup:0.2,wave:0.012,wf:9,ph:i*2,nv:l===2?1:l?2:5,nu:l?1:3,ly:5,ao:[0.5,1.05],tk:0.36,sw:[0.03,0.26]}); }
    if(!l) for(const y of [0.42,0.92]){ const p=at(y); S.turn([[0.024,y-0.009],[0.029,y],[0.024,y+0.009]].map(q=>q),9,BEDSK.twine,{m:new THREE.Matrix4().makeTranslation(p[0]*0.5,0,p[2]*0.5),ao:[0.8,1]}); }
    if(!f) return; const k=[0,0.5,0.82,1][f], sk=f<2?BEDSK.stalk:BEDSK.tomato; const TR=[[0.34,0.3],[0.58,2.5],[0.78,4.5],[0.98,1.2]]; TR.forEach(([y,a],i)=>{ const p=at(y), m=i===1?4:3, c=Math.cos(a), s=Math.sin(a), E=[p[0]+c*0.115,y-0.025,p[2]+s*0.115]; if(!l) S.tube([p,[p[0]+c*0.07,y+0.014,p[2]+s*0.07],E,[E[0]+c*0.02,y-0.1,E[2]+s*0.02]],[0.005,0.0042,0.0036,0.0028],4,BEDSK.stalk,{ao:[0.7,0.9],sw:[0.03,0.05]});
      for(let q=0;q<(l===2?1:m);q++){ const r=(0.033+h(i,q)*0.007)*k*(l===2?1.7:1), b=a+(q-1)*1.35, R0=q===0?0.034:0.037, T0=new THREE.Vector3(E[0]+Math.cos(b)*R0+c*0.012,y-0.055-q*0.022,E[2]+Math.sin(b)*R0+s*0.012), M=new THREE.Matrix4().compose(T0,new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25*Math.sin(b),q,-0.25*Math.cos(b))),new THREE.Vector3(1,1,1));
        S.turn(l===2?[[r*0.6,-r*0.8],[r,0],[0.0005,r*0.8]]:l?[[r*0.55,-r*0.78],[r,-r*0.05],[r*0.5,r*0.74]]:[[0.0005,-r*0.9],[r*0.62,-r*0.74],[r*0.98,-r*0.2],[r*0.95,r*0.28],[r*0.58,r*0.7],[r*0.18,r*0.68]],l===2?4:l?5:9,sk,{m:M,ao:[0.62,1.08],sw:0.05}); if(!l) for(let j=0;j<5;j++){ const g=j*1.2566, R=[[0.2,0.7],[0.62,0.8],[1.0,0.62]].map(([o,v],w)=>[-1,1].map(e=>new THREE.Vector3(Math.cos(g)*r*o-Math.sin(g)*e*r*(w===2?0.02:0.13),r*v,Math.sin(g)*r*o+Math.cos(g)*e*r*(w===2?0.02:0.13)).applyMatrix4(M).toArray())); S.sheet(R,BEDSK.stalk,()=>[0.85,0.2,0.05]); } } }); },
  // up a pole that leans in to the bed's middle (-z)
  beans(S,l,f){ const h=(i,j)=>hash2(i+3,j+41,189), on=y=>[0.022,y,-y*0.254], n=l===2?1:l?4:34, r=l?0.02:0.0245; S.tube(Array.from({length:n+1},(q,i)=>{ const t=i/n, y=t*1.84, a=t*(l?5:27), p=on(y); return [p[0]+Math.cos(a)*r,y,p[2]+Math.sin(a)*r]; }),l?0.006:0.0052,l?3:4,BEDSK.stalk,{ao:[0.55,1],sw:[0,0.03]});
    const L=l===2?7:l?12:21; for(let i=0;i<L;i++){ const y=0.1+i*(1.76/L), p=on(y), a=i*BEDGA+h(i,1)*0.6, c=Math.cos(a), s=Math.sin(a), w=0.2-0.05*i/L+h(i,2)*0.025; S.leaf({at:[p[0]+c*0.026,y,p[2]+s*0.026],yaw:a,l:w*1.02,w:w*1.05,e0:0.5-h(i,3)*0.5,e1:-0.75-h(i,4)*0.4,cup:-0.12,wave:0.008,wf:7,ph:i*2,nv:l===2?1:l?2:4,nu:l===2?1:l?1:3,ly:6,ao:[0.55,1.05],tk:0.34,sw:[0.03,0.26]}); }
    if(!f) return; const k=[0,0.45,0.75,1][f], m=l===2?4:l?8:14; for(let i=0;i<m;i++){ const y=0.42+i*(1.3/m)+h(i,5)*0.04, p=on(y), a=1.5708+(h(i,6)-0.5)*3.4+(i%2?0.35:-0.35), c=Math.cos(a), s=Math.sin(a), q=0.052+h(i,7)*0.022, x=p[0]+c*q, z=p[2]+s*q, len=(0.135+h(i,8)*0.035)*k, b=(h(i,9)-0.5)*0.03; if(l){ S.tube([[x,y,z],[x+c*0.012,y-len*(l===2?1.2:1),z+s*0.012]],[0.0095,0.007],3,BEDSK.stalk,{ao:[0.95,1.15],sw:[0.04,0.04]}); continue; }
      S.tube([[p[0]+c*0.02,y+0.012,p[2]+s*0.02],[x-c*0.012,y+0.018,z-s*0.012],[x,y-0.004,z],[x+c*0.008+b,y-len*0.35,z+s*0.008],[x+c*0.013+b*1.2,y-len*0.7,z+s*0.013],[x+c*0.01+b*0.6,y-len,z+s*0.01]],[0.0026,0.0026,0.0052,0.0086,0.0082,0.0012],6,BEDSK.stalk,{ao:[0.9,1.12],sw:[0.04,0.05]}); } } };
// what is left of one that was taken, till another comes up there: its stalk cut off, stubs of straw; a root leaves bare earth
function bedCut(S,crop){
  const h=(i,j)=>hash2(i+3,j+51,191), cut=(x,z,r,y,k,e)=>{ S.tube([[x,-0.02,z],[x+e*y*0.5,y*0.5,z],[x+e*y,y,z+e*y*0.4]],[r*1.08,r,r],k,BEDSK.stalk,{ao:[0.5,0.95]}); S.turn([[r,0],[r*0.5,0.0015],[0.0004,0.002]],k,BEDSK.husk,{m:new THREE.Matrix4().makeTranslation(x+e*y,y,z+e*y*0.4),ao:[1.1,1.1],v:[0.85,0.9]}); };
  if(crop==='cabbage'){ cut(0,0,0.019,0.055,9,0.1); for(const y of [0.6,2.9]) S.leaf({at:[0,0.012,0],yaw:y,l:0.17,w:0.16,e0:0.3,e1:-0.3,cup:0.3,wave:0.01,ph:y,nv:3,nu:2,ly:2,ao:[0.4,0.85]}); }
  else if(crop==='corn'){ cut(0,0,0.0165,0.14,7,0.14); S.leaf({at:[0,0.06,0],yaw:2,l:0.24,w:0.05,e0:0.7,e1:-1.1,cup:-0.4,nv:4,nu:1,ly:4,ao:[0.5,0.85],tk:0}); }
  else if(crop==='tomato') cut(0.02,0,0.0085,0.085,6,0.2); else if(crop==='beans') cut(0.022,0,0.0062,0.08,5,0.1);
  else if(crop==='pumpkin'){ S.tube([[0,-0.02,0],[0.03,0.02,0.004],[0.1,0.017,0.02],[0.19,0.022,0.01]],[0.0095,0.009,0.008,0.0075],6,BEDSK.stalk,{ao:[0.5,0.9]}); S.leaf({at:[0.1,0.02,0.02],yaw:1.4,l:0.17,w:0.18,e0:0.2,e1:-0.2,cup:0.2,nv:3,nu:2,ly:3,ao:[0.4,0.8]}); }
  else if(crop==='wheat'||crop==='flax') for(let i=0;i<18;i++){ const a=i*BEDGA, q=0.012+0.13*Math.sqrt(i/18), y=0.07+0.05*h(i,1), x=Math.cos(a)*q, z=Math.sin(a)*q; S.tube([[x,-0.02,z],[x*1.12+0.01*(h(i,2)-0.5),y,z*1.12]],0.0034,3,crop==='flax'?BEDSK.stalk:BEDSK.twine,{ao:[0.6,1.1]}); }
  else return false; return true; }

// ---- their shapes and materials: the plants' own pictures in the same shader as every other leaf (nothing new to make ready) ----
function bedMats(){
  if(BEDD.mat) return; const m=makeFlora(false), f=m.onBeforeCompile; m.onBeforeCompile=sh=>{ f(sh); sh.uniforms.tL=BEDD.uT; }; m.zo=2;
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}), k=floraDepth.onBeforeCompile; d.onBeforeCompile=sh=>{ k(sh); sh.uniforms.tL=BEDD.uT; }; d.customProgramCacheKey=()=>'floraDepth'; BEDD.mat=m; BEDD.dep=d; }
// a picture at a time while the title stands, the rest at once behind the loading card
function bedArt(all){
  if(BEDD.uT.value) return true; if(!BEDD.job){ BEDD.out=new Uint8Array(BEDW*BEDW*4*16); BEDD.job=bedPaint(BEDD.out); }
  do{ if(BEDD.job.next().done){ const t=texArr(BEDD.out,BEDW,BEDW,16); t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; t.anisotropy=4; BEDD.uT.value=t; BEDD.out=BEDD.job=null; bedMats(); return true; } }while(all); return false; }
function bedGeo(crop,l,f){
  const key=crop+l+f; let g=BEDD.geo[key]; if(g!==undefined) return g; const K=CROPS[crop], F=K.own&&FLORA[K.own]; if(f<0){ const S=plantShape(); return BEDD.geo[key]=bedCut(S,crop)?S.geo():null; }
  const one=j=>{ if(F){ const a=F[Math.min(F.length-1,j+1)].attributes, i=F[Math.min(F.length-1,j+1)].index.array; return {P:a.position.array,N:a.normal.array,U:a.uv.array,F:a.fl.array,I:i}; } const S=plantShape(); BEDPL[crop](S,j,f); return S; };
  if(l<2) g=F?F[Math.min(F.length-1,l)]:one(l).geo();
  else { const W=plantShape(), o=one(2), q=mulberry(strHash(crop)>>>0), M=new THREE.Matrix4(), Q=new THREE.Quaternion(), Y=new THREE.Vector3(0,1,0); for(const r of K.rows) for(let i=0;i<K.per;i++){ const x=(-1+2*(i+0.5)/K.per)*K.hx, s=K.s[0]+q()*K.s[1]; Q.setFromAxisAngle(Y,K.lean?(r>0?0:Math.PI):K.turn?K.turn*Math.floor(q()*6.2832/K.turn):q()*6.283); W.add(o,M.compose(new THREE.Vector3(x,bedRidge(K,x,r)-0.012,r),Q,new THREE.Vector3(s,s,s))); } g=W.geo(); }
  return BEDD.geo[key]=g; }
// everything of them that a first sight would need, handed to the graphics card behind the loading card
// (a bed is seldom near where one starts: a stand-in is drawn there behind the loading card, or the first bed's shadow could ask for a shader in play. WARM's list takes it away again)
function bedsWarm(){ try{ bedArt(true); bedMats(); if(WARM.list){ let o=BEDD.wk; if(!o){ o=BEDD.wk=new THREE.InstancedMesh(WARM.list[0].geometry,BEDD.mat,1); o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array([1,1,1]),3); o.customDepthMaterial=BEDD.dep; o.castShadow=o.receiveShadow=true; o.frustumCulled=false; WARM.list.push(o); } o.position.copy(camera.position); scene.add(o); } renderer.initTexture(BEDD.uT.value); for(const k in CROPS) for(const l of [0,1,2]) bedGeo(k,l,3); BEDD.t=0; BEDD.dirty=true; bedsTick(1); }catch(e){ console.error(e); } }
function bedBatch(crop,l,f){ const key=crop+l+f; return BEDD.im[key]||(BEDD.im[key]={n:0,cap:0,m:null,crop,l,f}); }
function bedPut(B,A,o,C,p,s){
  if(B.n>=B.cap){ const cap=B.cap?B.cap*2:32, K=CROPS[B.crop], w=!!K.own&&B.f>=0, m=new THREE.InstancedMesh(bedGeo(B.crop,B.l,B.f),w?floraMat:BEDD.mat,cap), old=B.m; m.zo=2+B.l*0.1; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.frustumCulled=false; m.castShadow=!w&&(B.l===0||B.l===1&&!!K.tall); m.receiveShadow=true; m.customDepthMaterial=w?floraDepth:BEDD.dep;
    if(old){ m.instanceMatrix.array.set(old.instanceMatrix.array); m.instanceColor.array.set(old.instanceColor.array); scene.remove(old); old.dispose(); } scene.add(m); B.m=m; B.cap=cap; }
  const M=B.m.instanceMatrix.array, D=B.m.instanceColor.array, i=B.n*16, j=B.n*3; for(let q=0;q<16;q++) M[i+q]=A[o+q]*(q<12?s:1); D[j]=C[p]; D[j+1]=C[p+1]; D[j+2]=C[p+2]; B.n++; }
// each plant's place as the drawing takes it, worked out once; and the whole bed's
function bedWx(b){ if(b.W) return; dummy.position.set(b.x,b.y,b.z); dummy.rotation.set(0,b.ry,0); dummy.scale.setScalar(1); dummy.updateMatrix(); b.W=new Float32Array(dummy.matrix.elements); const c=new THREE.Color(CROPS[b.crop].col||'#ffffff'), v=0.92+0.1*hash2(Math.round(b.x*3),Math.round(b.z*3),190); b.WC=[c.r*v,c.g*v,c.b*v]; }
function bedMx(b){ if(b.M) return; const P=bedPlants(b); b.M=new Float32Array(P.length*16); b.C=new Float32Array(P.length*3); P.forEach((p,i)=>{ dummy.position.set(p.x,p.y,p.z); dummy.rotation.set(0,p.ry,0); dummy.scale.setScalar(p.s); dummy.updateMatrix(); b.M.set(dummy.matrix.elements,i*16); b.C.set(p.c,i*3); }); }
function bedsTick(dt){
  const D=BEDD; if(!D.uT.value){ bedArt(false); return; } if(D.want) bedSoilTick(); D.t-=dt; if(D.t>0) return; D.t=0.12;
  const cx=camera.position.x, cy=camera.position.y, cz=camera.position.z, lo=QUAL.lvl, mv=Math.abs(cx-D.x)+Math.abs(cz-D.z)+Math.abs(cy-D.y); if(D.grow&&(D.gt-=0.12)<=0){ D.gt=0.5; D.dirty=true; }
  for(const c of CITIES) if(c._bdA!==c.outsk) D.dirty=true;   // (a town grown or raised since)
  if(!D.dirty&&mv<1.1&&lo===D.q) return;
  D.dirty=false; D.x=cx; D.y=cy; D.z=cz; D.q=lo; D.grow=false; D.want=true; D.S.clear(); for(const k in D.im) D.im[k].n=0;
  const n2=(lo>=3?5:7)**2, m2=(lo>=3?24:32)**2, f2=(lo>=3?96:115)**2, s2=(lo>=3?36:46)**2;
  for(const c of CITIES){ const L=bedsOf(c); if(!L.length||cx<L.x0-115||cx>L.x1+115||cz<L.z0-115||cz>L.z1+115) continue;
    for(const b of L){ const dx=cx-b.x, dz=cz-b.z, lx=Math.max(0,Math.abs(dx*b.cs-dz*b.sn)-3), lz=Math.max(0,Math.abs(dx*b.sn+dz*b.cs)-0.7), dy=Math.max(0,Math.abs(cy-b.y-0.8)-0.8), d=lx*lx+lz*lz+dy*dy; if(d>f2) continue;
      const T=BEDT.m[b.k], K=CROPS[b.crop]; if(d<s2) D.S.add(b); if(d>m2&&!T){ bedWx(b); bedPut(bedBatch(b.crop,2,3),b.W,0,b.WC,0,1); continue; } bedMx(b);
      const P=b.P, M=b.M; for(let i=0;i<P.length;i++){ const o=i*16, ex=cx-M[o+12], ez=cz-M[o+14], l=d<n2&&ex*ex+ez*ez+dy*dy<n2?0:1; let f=3, s=1;
        if(T&&T[i]!==undefined){ const g=clamp((time-T[i])/BED_DAYS,0,1); if(g<1){ D.grow=true; if(g<BED_BARE){ if(d<n2*9&&bedGeo(b.crop,0,-1)) bedPut(bedBatch(b.crop,0,-1),M,o,b.C,i*3,1); continue; } const q=(g-BED_BARE)/(1-BED_BARE); if(K.fruit){ if(q<0.6){ f=0; s=0.14+0.86*Math.sin(q/0.6*1.5708); } else f=q<0.8?1:2; } else s=0.14+0.86*Math.pow(q,0.8); } }
        bedPut(bedBatch(b.crop,l,f),M,o,b.C,i*3,s); } } }
  for(const k in D.im){ const B=D.im[k]; if(!B.m) continue; B.m.count=B.n; B.m.visible=B.n>0; if(B.n){ imSend(B.m.instanceMatrix,B.n); imSend(B.m.instanceColor,B.n); } }
  }
// the raked earth of the beds round you: a square of 20 m is one shape, made a bed a frame; let go once you are well away
function bedSoilTick(){
  const D=BEDD; if(D.sj){ const J=D.sj; if(J.c._bdL!==J.L) D.sj=null; else { const q=J.g.next(); if(!q.done) return; D.sj=null; scene.add(q.value); D.soil.set(J.k,{m:q.value,c:J.c,L:J.L,x:J.x,z:J.z}); } return; }
  const want=new Map(); for(const b of D.S){ const k=Math.floor(b.x/20)+','+Math.floor(b.z/20); if(!want.has(k)) want.set(k,b.c); }
  for(const [k,e] of D.soil) if(e.c._bdL!==e.L||!want.has(k)&&Math.hypot(e.x-D.x,e.z-D.z)>72){ scene.remove(e.m); e.m.geometry.dispose(); D.soil.delete(k); }
  // (the nearest first)
  let n=null, nd=1e18; for(const [k,c] of want) if(!D.soil.has(k)){ const p=k.split(','), d=(p[0]*20+10-D.x)**2+(p[1]*20+10-D.z)**2; if(d<nd){ nd=d; n=[k,c]; } }
  if(!n){ D.want=false; return; } const L=bedsOf(n[1]), q=L.filter(b=>Math.floor(b.x/20)+','+Math.floor(b.z/20)===n[0]); D.sj={k:n[0],c:n[1],L,g:bedSoilGen(q),x:q[0].x,z:q[0].z}; }

// ---- what has been taken: the world's, and the host's to say ----
function bedClean(d){ const o={}; let n=0; if(d&&typeof d==='object') for(const k of Object.keys(d).slice(0,3000)){ if(!SHOP_KEY.test(k)||!d[k]||typeof d[k]!=='object') continue; const q={}; let m=0; for(const i in d[k]){ const t=+d[k][i]; if(/^\d{1,2}$/.test(i)&&isFinite(t)&&n++<6000){ q[i]=Math.min(t,time); m++; } } if(m) o[k]=q; } return o; }
function bedsReset(d){ BEDT.m=bedClean(d); BEDT.sent='{}'; BEDT.own=[]; BEDD.dirty=true; for(const e of BEDD.soil.values()){ scene.remove(e.m); e.m.geometry.dispose(); } BEDD.soil.clear(); BEDD.sj=null; }
function bedMark(k,i,t){ (BEDT.m[k]||(BEDT.m[k]={}))[i]=Math.round(t*1e4)/1e4; BEDD.dirty=true; }
function bedsTold(m){ BEDT.m=bedClean(m); const now=performance.now(); BEDT.own=BEDT.own.filter(o=>now-o[3]<3000); for(const [k,i,t] of BEDT.own) bedMark(k,i,t); BEDD.dirty=true; }
// what has grown again is forgotten; the list goes out with the news of the second, and whole now and then for whoever came in since
function bedsOld(){ for(const k in BEDT.m){ let n=0; for(const i in BEDT.m[k]){ if(time-BEDT.m[k][i]>=BED_DAYS) delete BEDT.m[k][i]; else n++; } if(!n) delete BEDT.m[k]; } }
function bedSend(full){ bedsOld(); const j=JSON.stringify(BEDT.m); if(j!==BEDT.sent||full&&j!=='{}'){ BEDT.sent=j; mpSend('h',{t:'beds',m:BEDT.m}); } }
function bedBy(k){ if(!SHOP_KEY.test(k)) return null; const p=k.split(','), b=bedAt(p[0]/2,p[1]/2,0.4); return b&&b.k===k?b:null; }
function bedAsk(d,uid){ const b=bedBy(String(d.k||'')), i=d.i|0, a=avByUid(uid); BEDT.sent=''; if(!b||!a||i<0||i>=bedPlants(b).length||Math.hypot(a.x-b.x,a.z-b.z)>9||bedGrown(b.k,i)<1) return; bedMark(b.k,i,time); const K=CROPS[b.crop]; net.toPeer(uid,{t:'give',cargo:{[K.g]:K.n},why:'quiet'}); }

// ---- taking: the ripe plant nearest your hands, one a press ----
// free to you: nobody's land, your own, the realm you belong to, its allies'
const bedFree=c=>{ const f=c.t&&c.t.fac; return !f||!facById[f]||!!facById[f].fallen||rulesFac(f)||!!player.fac&&(player.fac===f||allied(player.fac,f)); };
// the bed as a thing you look at: its middle, how it is turned, half its sizes
const bedOf=b=>b.of||(b.of={kind:'bed',x:b.x,y:b.y+CROPS[b.crop].h/2,z:b.z,ry:b.ry,hx:3.1,hy:CROPS[b.crop].h/2,hz:0.8});
const BEDV=new THREE.Vector3();
function bedReach(){
  if(player.inHouse||player.swimming||!CITIES.length) return null; const px=player.x, pz=player.z; let L=null; for(const c of CITIES){ const l=bedsOf(c); if(l.length&&px>l.x0&&px<l.x1&&pz>l.z0&&pz<l.z1){ L=l.g.get(bedCell(px,pz)); break; } } if(!L) return null;
  // the ripe plant within your reach that lies nearest to your line of sight; looking elsewhere, the one before your hands
  const d=camera.getWorldDirection(BEDV), cx=camera.position.x, cy=camera.position.y, cz=camera.position.z, hx=px+Math.sin(player.face||0)*0.5, hz=pz+Math.cos(player.face||0)*0.5, dh=d.x*d.x+d.z*d.z; let S=null, sd=0.75, H=null, hd=1.45;
  for(const b of L){ const q=bedAcross(b,px,pz); if(Math.abs(q[0])>4.1||Math.abs(q[1])>1.8||Math.abs(player.y-b.y)>1.4) continue; const P=bedPlants(b), top=CROPS[b.crop].h;
    for(let i=0;i<P.length;i++){ const p=P[i], r=Math.hypot(p.x-px,p.z-pz); if(r>1.95||bedGrown(b.k,i)<1) continue; const g=Math.hypot(p.x-hx,p.z-hz); if(g<hd){ hd=g; H={b,i}; }
      const x=p.x-cx, z=p.z-cz, u=dh>1e-3?(x*d.x+z*d.z)/dh:0, y=p.y-cy+(u>0?clamp(d.y*u-p.y+cy,0,top):top/2), t=x*d.x+y*d.y+z*d.z; if(t<0) continue; const e=Math.hypot(x-d.x*t,y-d.y*t,z-d.z*t)+r*0.05; if(e<sd){ sd=e; S={b,i}; } } }
  return S||H; }
// (one action a bed, on E: `of` says whose it is, for what you look at to be told by; beside an E that does not say, that one goes first)
function bedActs(acts){
  BEDT.eye=false; if(acts.some(a=>a.key==='E'&&!a.of)) return; const r=bedReach(); if(!r) return; const free=bedFree(r.b.c); BEDT.eye=!free;
  acts.push({key:'E',label:free?'Pick':'Steal',ok:true,bad:free?0:1,of:bedOf(r.b),run:()=>bedTake(r.b,r.i)}); }
function bedTake(b,i){
  if(bedGrown(b.k,i)<1) return; const K=CROPS[b.crop], p=bedPlants(b)[i], c=b.c, F=c.t&&facById[c.t.fac], free=bedFree(c), y=p.y+(K.tall?0.8:0.18);
  { const R=player.rig; if(R&&R.model){ R.shotClip='PickUp_Table'; player.swing=1; setTimeout(()=>{ R.shotClip=null; },420); } } sfx('rustle'); burst(p.x,p.y+0.12,p.z,'#4a3828',5); burst(p.x,y,p.z,'#6f9a4a',5); flyBits(p.x,y,p.z,K.bit,Math.min(5,2+K.n));
  bedMark(b.k,i,time); if(net.guest()){ BEDT.own.push([b.k,i,time,performance.now()]); net.req({op:'bed',k:b.k,i}); } else give(K.g,K.n);
  if(free||!F) return; HEAT.hot[K.g]=(HEAT.hot[K.g]||0)+K.n; HEAT.worth+=K.n*(WORTH23[K.g]||1);
  const W=watchers().filter(m=>m.fac===F.id); if(W.length) crime23(F,c,W); }

// ================= seen stealing: two chances in half an hour =================
// (edits178) The owner: "you're able to steal once, and if somebody sees you, they will yell at you or give you a warning, and then if they see you do
// it again, then you will be chased away from the kingdom, and you won't be able to return for 30 minutes". One rule for every theft that is
// seen (crime23). A realm keeps a record of each player (F.law: who -> {w: seconds the first time is still remembered, b: seconds they are
// still barred, g: seconds they are let go in peace}), counted in seconds really played while they are there; the host's word goes for all.
const LAW_S=1800, LAW={t:0,wit:null,k:'',out:0,say:0}, LAW_FIRST=['I saw that! Once more and you’re out!','Thief! Do that again and we throw you out!','Hands off! Next time you’re out!'], LAW_BACK=['Out!','Get out, thief!','You’re not welcome here!'];
const lawOf=(F,uid)=>F&&F.law&&F.law[uid]||null, barred=(uid,fid)=>{ const r=lawOf(facById[fid],uid); return !!r&&r.b>0&&!(uid===MY_ID&&rulesFac(fid)); };
const barTown=(x,z,fid)=>{ const c=CITIES.length?cityOf(x,z,2):null; return c&&c.t&&c.t.fac===fid?c:null; };
// is this person where they are barred from being? (one let go is left to walk out)
function barHere(h,f){ if(!f.law) return false; const u=h===player?MY_ID:h.uid, r=f.law[u]; return !!r&&r.b>0&&!(r.g>0)&&!(h===player&&rulesFac(f.id))&&!!barTown(h.x,h.z,f.id); }
function lawSeen(F,uid){ if(!F.law||typeof F.law!=='object') F.law={}; const r=F.law[uid]; if(r&&(r.w>0||r.b>0)){ F.law[uid]={w:0,b:LAW_S}; return 2; } F.law[uid]={w:LAW_S,b:0}; return 1; }
// what comes of it, on the page of the one who was seen. 1: they shout at you, heads turn, and you keep what you took. 2: out with you
function lawDone(k,F,c,W){
  W=W.filter(m=>!m.dead); const m0=W[0], d0=m0?Math.hypot(m0.x-player.x,m0.z-player.z):8; sfx('shout',clamp(1.15-d0/28,0.4,1)); LAW.t=9;
  if(k===1){ HEAT.hot={}; HEAT.worth=0; HEAT.c=null; if(m0){ if(m0.pose==='sleep') unpose(m0); say23(m0,LAW_FIRST[LAW.say++%LAW_FIRST.length],4.2); } lawLook(); return; }
  W.slice(0,3).forEach(m=>say23(m,'Thief!',2.4)); sfx('alarm23'); if(net.active&&!net.isHost){ hunt23(); return; }
  const g=W.find(m=>m.kind==='soldier'||m.kind==='king'); if(g||!m0){ hunt23(g); return; }
  // a townsman runs for the nearest guard: you have until he gets there
  const G=mobs.filter(m=>m.kind==='soldier'&&!m.dead&&m.fac===F.id&&!m.myTroop&&!m.troop).sort((a,b)=>Math.hypot(a.x-m0.x,a.z-m0.z)-Math.hypot(b.x-m0.x,b.z-m0.z))[0], d=G?Math.hypot(G.x-m0.x,G.z-m0.z):40;
  HEAT.tell={t:clamp(d/5.2,1.6,11),m:m0}; for(const m of W){ m.threat=player; m.think=2.5; if(m.pose) unpose(m); } }
// whoever is about stops and looks at you
function lawLook(){ let n=0; for(const m of mobs){ if(n>7) break; if(m.dead||m.pose||m.hidden||m.greet||m.enemy||m.threat||!(m.kind==='citizen'||m.kind==='villager'||m.kind==='soldier')||Math.hypot(m.x-player.x,m.z-player.z)>17||Math.abs(m.y-player.y)>3) continue; m.greet={k:'eye',t:-Math.random()*0.8,T:GRK.eye.T}; GREET.L.push(m); n++; } }
// the watch sent after someone: those near, and two more from the nearest post where there are none
function watch23(F,c,h){
  const A=mobs.filter(m=>m.kind==='soldier'&&!m.dead&&m.fac===F.id&&!m.myTroop&&!m.troop&&m.perch===undefined&&Math.hypot(m.x-h.x,m.z-h.z)<75); for(const m of A.slice(0,6)){ m.enemy=h; m.think=3; if(h===player) m.hunt23=1; }
  if(A.length<2&&c){ const gp=(c.guardPosts&&c.guardPosts.length?c.guardPosts:c.nodes).slice().sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z)).find(p=>Math.hypot(p.x-h.x,p.z-h.z)>16); if(gp) for(let i=0;i<2-A.length;i++){ const m=spawnUnit('soldier',F.id,gp.x+i*1.2,gp.z,'patrol'); if(m){ m.enemy=h; m.think=3; if(h===player) m.hunt23=1; } } } }
const lawGo=()=>{ const F=facById[HEAT.fac], r=lawOf(F,MY_ID); if(!r||!(r.b>0)) return; r.g=30; if(net.guest()) net.req({op:'thief',f2:F.id,on:0,g:1}); };
// the realm that will not serve you here, if any (a shop of your own there is yours still)
function lawShut(s){ if(!(TOWN_KIND[s.kind]||s.kind==='shop'||s.kind==='guild')||s.sk&&SHOPS[s.sk]&&SHOPS[s.sk].o===MY_ID) return false; const c=s.city||cityOf(s.x,s.z,8), f=c&&c.t&&c.t.fac; return !!f&&barred(MY_ID,f); }
const lawNo=s=>({key:'',label:'Shut to you',ok:false,of:{kind:s.kind,x:s.x,y:(s.y===undefined?groundAt(s.x,s.z):s.y)+1,z:s.z,ry:0,hx:0.7,hy:1,hz:0.7}});
const lawWire=F=>{ if(!F.law) return 0; const o={}; let n=0; for(const u in F.law){ const r=F.law[u]; o[u]={w:Math.ceil((r.w||0)/15)*15,b:Math.ceil((r.b||0)/15)*15,g:r.g>0?Math.ceil(r.g):0}; n++; } return n?o:0; };
const lawSave=F=>{ if(!F.law) return undefined; const o={}; let n=0; for(const u in F.law){ const r=F.law[u], w=Math.round(r.w||0), b=Math.round(r.b||0); if(w>0||b>0){ o[u]={w,b}; n++; } } return n?o:undefined; };
const lawLoad=l=>{ const o={}; let n=0; if(l&&typeof l==='object') for(const u of Object.keys(l).slice(0,200)){ const r=l[u]||{}, w=clamp(+r.w||0,0,LAW_S), b=clamp(+r.b||0,0,LAW_S); if(w>0||b>0){ o[u]={w,b}; n++; } } return n?o:undefined; };
const LAW_GATE=()=>IC('<path d="M4 21V10a8 8 0 0 1 16 0v11" fill="none" stroke="#ff8a68" stroke-width="2.4" stroke-linecap="round"/><path d="M8.200 9v12M12 7.500v13.500M15.800 9v12M5 13.200h14M5 17.400h14" stroke="#ff8a68" stroke-width="1.700"/>');
// twice a second: the half hours run while you play; those barred are kept out; the chip that says where from and for how long
function lawTick(dt){
  LAW.t+=dt; if(LAW.t<0.5) return; const d=Math.min(LAW.t,1), host=!net.guest(); LAW.t=0; let bar=null;
  for(const F of factions){ const L=F.law; if(!L) continue; let n=0;
    for(const u in L){ const r=L[u], me=u===MY_ID, h=me?player:host?avByUid(u):null; if(h&&!h.gone){ const was=r.b>0; if(r.w>0) r.w=Math.max(0,r.w-d); if(r.b>0) r.b=Math.max(0,r.b-d); if(r.g>0) r.g=Math.max(0,r.g-d);
          if(me&&was&&!(r.b>0)) feed(null,0,F.name+' lets you in again',LAW_GATE());
          if(host&&!me&&r.b>0&&h.alive!==false&&barHere(h,F)&&(r.t=(r.t||0)-d)<=0){ r.t=8; watch23(F,barTown(h.x,h.z,F.id),h); } }
      if(!(r.w>0)&&!(r.b>0)){ delete L[u]; continue; } n++; if(me&&r.b>0&&!F.fallen&&(!bar||barTown(player.x,player.z,F.id)||r.b>bar.r.b)) bar={F,r}; }
    if(!n) F.law=0; }
  // back in where you are not wanted: whoever sees you says so, and the watch comes
  if(player.alive&&!HEAT.on&&!HEAT.tell&&bar){ const F=factions.find(f=>barHere(player,f)); if(F&&(LAW.out-=d)<=0){ const W=watchers().filter(m=>m.fac===F.id&&m.pose!=='sleep'); LAW.out=W.length?4+Math.random()*3:0.5; if(W.length){ say23(W[(Math.random()*W.length)|0],LAW_BACK[(Math.random()*LAW_BACK.length)|0]); sfx('shout',0.8); if(host) watch23(F,barTown(player.x,player.z,F.id),player); } } }
  const el=$('barchip'), m=bar?Math.ceil(bar.r.b/60):0, k=bar?bar.F.id+m:''; if(el&&k!==LAW.k){ LAW.k=k; el.hidden=!bar; if(bar) el.innerHTML=LAW_GATE()+'<span>'+esc(bar.F.name)+'</span><b>'+m+' min</b>'; } }
function lawTold(d){ const F=facById[d.f2]; if(!F||!(d.k===1||d.k===2)) return; if(!F.law||typeof F.law!=='object') F.law={}; F.law[MY_ID]=d.k===1?{w:LAW_S,b:0}:{w:0,b:LAW_S}; HEAT.fac=F.id; lawDone(d.k,F,HEAT.c,LAW.wit||[]); LAW.wit=null; }
