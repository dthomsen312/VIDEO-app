// ============ what stands in a home ============
// (edits152; the owner, 27 Dec, with six pictures: "find a good packet for internal furniture ... make sure that these things don't
// clip anymore") A home's furniture is a list of real pieces (Poly Haven's, CC0, baked small by art-tools/furniture.py into
// art/furn.*): what kind, on which storey, where, how big, turned how. The list is the one truth about a room. What is drawn comes
// from it (furnTick), what stands in your way (houseWalls), the soft patch under a piece (homeBlobs), where one sits, sleeps and
// opens a chest (cityStations, homeSpot). tests/play/furniture.test.mjs goes through every home of a world and finds any piece that
// cuts into its house or into another piece, hangs in the air, stands across a window or shuts you out.
// A piece: {k: kind, L: storey 0 to 3, x, y, z: its foot's middle in the house's frame, ry, s: [width, height, depth] in metres along
// its own axes, c: its cloth's colour, top: how high its bump reaches over the house's foot (no bump without it), fx: 1 for a bump
// older worlds did not have, sm: 1 for a small thing, flat: 1 for a rug, shelf: the height of the part of the house it stands on, hang: 1 when it hangs from
// the ceiling}
const FSZ={gbed:[1.4927,1.5363,2.0359],bed:[1.2625,1.1412,2.0707],press:[1.7212,2.36,1.0156],drawers:[1.2032,1.212,0.5814],shelves:[1.3728,2.063,0.5797],table:[1.7996,0.5488,0.6572],desk:[1.1344,0.7995,0.706],round:[1.4005,1.0043,1.3984],settle:[1.1649,0.8893,0.4965],chair:[0.5788,1.0334,0.6025],throne:[0.6889,2.2689,0.6618],rocker:[0.7051,0.9931,0.8349],stool:[0.4262,0.438,0.4449],chest:[0.9588,0.4259,0.5144],lid:[0.8971,0.2005,0.5201],crate:[0.5274,0.4617,1.1671],barrel:[0.761,0.8713,0.761],bucket:[0.3637,0.5517,0.3403],basket:[0.3832,0.1174,0.295],wheel:[0.4924,0.9656,1.0243],books:[0.1856,0.2374,0.1636],goblet:[0.1497,0.272,0.1474],bowl:[0.1273,0.0453,0.1254],plate:[0.2718,0.0384,0.2705],pot:[0.3005,0.2908,0.3005],pan:[0.365,0.1091,0.3008],candle:[0.097,0.3655,0.0976],lantern:[0.2196,0.5278,0.2343],shield:[0.5429,1.394,0.1316],pillow:[0.6187,0.1732,0.422],rug:[1.0129,0.0227,1.5019],crock:[0.6537,0.3712,0.4988],jar:[0.2164,0.3105,0.2206],jug:[0.1802,0.3429,0.183],onion:[0.0711,0.0841,0.0688],apple:[0.0996,0.0837,0.0964],herbs:[0.2457,0.616,0.2505]};   // each piece's own size in metres (width, height, depth), as art/furn.json has it
const LID_OPEN=-1.75;   // how far a chest's lid turns back on its hinge
const RUG_UP=0.019;    // how high a rug's pile stands over the boards
const furnished=h=>h.kind==='house'&&h.shop!=='library'&&h.shop!=='school';
const furnY=L=>L?[0,HOUSE_G,5.8,8.6][L]:FLOOR_TOP();   // the top of a storey's boards, over the house's foot
const furnDice=(h,n)=>hash2(Math.round(h.x*3),Math.round(h.z*3),n);   // (never the town's own dice: old worlds must fall the same)
const DYES=['#4d5b69','#74473d','#87734f','#596048','#998f7d','#63523f'], CLAYS=['#8c5d42','#5f4636','#626a50','#a59a82','#717370'];   // woad, madder, weld, moss, undyed, walnut; terracotta, brown and green glaze, cream, grey
const dyeC=(h,n)=>DYES[Math.floor(furnDice(h,n)*DYES.length)%DYES.length], clayC=(h,n)=>CLAYS[Math.floor(furnDice(h,n)*CLAYS.length)%CLAYS.length];
const furnTurn=(s,ry)=>{ const c=Math.abs(Math.cos(ry)), n=Math.abs(Math.sin(ry)); return [(c*s[0]+n*s[2])/2,(n*s[0]+c*s[2])/2]; };   // half the footprint of a turned piece
const tavX=h=>h.w/2-1.5, TAV_S=0.62;   // a tavern's long table and its benches: one can walk in behind it, to the bench by the wall
const HERBS=['#6f7a52','#857f58','#7d777c'], tav0=h=>h.shop==='tavern';   // sage, hay, lavender
const cupZ=h=>h.fl>=2?-0.65:-h.d/2+4.55, setZ=h=>h.fl>=2?settle2Z(h):-h.d/2+4.3, potShelfZ=h=>h.rooms&&h.fl<2?setZ(h):-0.4;   // where along the room the cupboard, the settle and the left wall's shelf of pots are
function furnAdd(out,k,L,x,z,ry,s,o){ const S=FSZ[k], p={k,L,x,y:furnY(L),z,ry,s:typeof s==='number'?[S[0]*s,S[1]*s,S[2]*s]:s}; if(o) Object.assign(p,o); out.push(p); return p; }
// a small thing set on a piece, `up` over the piece's foot, at lx, lz in the piece's own frame
function furnOn(out,p,k,up,lx,lz,ry,s,o){ const c=Math.cos(p.ry), n=Math.sin(p.ry); return furnAdd(out,k,p.L,p.x+lx*c+lz*n,p.z-lx*n+lz*c,p.ry+ry,s,Object.assign({y:p.y+up,sm:1},o)); }

// every window of a home, by storey and wall: the walls are cut to these (homeParts) and no tall piece is stood across one.
// (v128, the critic: "windows are small boxes stuck on ... half as big again") ground-floor windows are 0.88 m square, and a side
// window is moved along its wall, or left out, so that nothing tall stands across it. A back window upstairs stands clear of the
// chimney breast, which runs up through every storey
function homeWins(h){
  if(h._win) return h._win;
  const w=h.w, d=h.d, two=h.fl>=2, g=HOUSE_G, D=houseDoor(h), RW=h.rooms?roomWall(h):null, hx=hearthX(h), ow=two&&h.style==='jetty'?w+0.5:w, study=h.shop==='library'||h.shop==='school'||!!h.hall;
  const W=(c,b,tp,ww)=>({c,w:ww,b,t:tp}), G=c=>W(c,1.12,2.0,0.88), U=(c,y)=>W(c,y+0.9,y+1.6,0.62), front=[];
  if(D) front.push({c:D.dx,w:D.dw,b:-0.1,t:D.dh,door:true});
  if(h.shop) front.push({c:shopX(h),w:1.7,b:0.95,t:2.15,shop:true}); else { const k=homeCraft(h), m=k&&!k.y&&k.k==='loom'?k:null;   // (a loom in the corner reaches past a window there: the window makes way)
    for(const s of [-1,1]){ const x=s*(m&&m.s===s?Math.min(w*0.3,Math.abs(m.x)-0.57):w*0.3); if(!D||Math.abs(x-D.dx)>1.25) front.push(G(x)); } }
  const back=two||h.bench?[]:[G(0.15)], side=RW&&!two?[G(-d/2+1.7),G(d*0.2)]:[G(d*0.12)], oL=[], oR=[], C=homeCraft(h);
  if(RW){ oR.push([cupZ(h),0.72]); if(!two){ oL.push([RW.z,0.2]); oR.push([RW.z,0.2]); } }
  if(!(RW&&!two)) oR.push([d*0.12+1.0,0.5]);
  if(GEN>=9&&!study&&!two) oL.push([potShelfZ(h),0.6]);
  if(two){ const S=stairOf(h); oL.push([(S.zt+S.zb)/2,(S.zb-S.zt)/2]); } else oL.push([-d/2+0.62,0.62]);   // the stair; the mantel in the corner
  if(h.shop&&!study&&h.shop!=='tavern') oL.push([d/2-1.5,1.3]);   // a shop's forge, oven or racks
  if(C&&!C.y&&C.k!=='quern') (C.s<0?oL:oR).push(C.k==='loom'?[C.z,0.6]:[C.z+0.1,0.6]);   // a loom, or the shelf over a potter's wheel or a larder
  const clear=(list,obs)=>{ const out=[]; for(const o of list){ const hit=c=>Math.abs(c)>d/2-0.8||obs.some(([z,hz])=>Math.abs(c-z)<o.w/2+hz+0.12)||out.some(q=>Math.abs(c-q.c)<(o.w+q.w)/2+0.6);
      let c=hit(o.c)?null:o.c; for(let k=1;k<=30&&c===null;k++) for(const s of [1,-1]) if(c===null&&!hit(o.c+s*k*0.1)) c=o.c+s*k*0.1;
      if(c!==null) out.push(Object.assign({},o,{c})); } return out; };
  // upstairs, a stair that climbs along a side wall leaves the window its low end; a craft in the garret keeps its wall
  const up=(L,y,b)=>{ const l=[], q=[], S=two&&stairOf(h), S2=stairOf2(h), run=(A,B)=>[(A+B)/2,Math.abs(A-B)/2]; if(L===1&&h.fl>=3) q.push(run(S2.zt+(S2.zb-S2.zt)*0.26,S2.zb)); if(L===2&&h.fl===4) l.push(run(S.zt,S.zb-(S.zb-S.zt)*0.26));
    if(C&&C.y>1&&C.k!=='quern'&&(C.y>8?3:C.y>5?2:1)===L) (C.s<0?l:q).push([C.z+0.1,0.7]);
    return [[U(-ow*0.3,y),U(0,y),U(ow*0.3,y)],[U(hx+b,y)],clear([U(0,y)],l),clear([U(0,y)],q)]; };   // front, back, left, right
  return h._win={front,back,left:h.shop==='library'?[]:clear(side,oL),right:h.shop==='library'?[]:clear(side,oR),up:[null,two?up(1,g,-0.92):null,h.fl>=3?up(2,5.8,0.92):null,h.fl===4?up(3,8.6,-0.92):null]};
}

// the pieces every home has, each at a place of its own that is clear in every size of home: beds, the chest, the cupboard, the
// settle, the press, the table and its seats. h._st says where one sits and sleeps: {x, z, f: turned how, top: the seat's height}
function furnMain(h){
  if(h._fm) return h._fm;
  const out=h._fm=[], st=h._st={}; if(!furnished(h)) return out;
  const W=h.w/2, D=h.d/2, two=h.fl>=2, tall=h.fl>=3, Q=Math.PI/2, PI=Math.PI, tav=h.shop==='tavern', add=(k,L,x,z,ry,s,o)=>furnAdd(out,k,L,x,z,ry,s,o),
    chest=(L,x,z,ry,o)=>{ const c=add('chest',L,x,z,ry,0.84,o); c.lid=add('lid',L,x,z,ry,0.84); return c; };
  if(h.hall){   // a barracks: beds down both walls, heads to the wall (the left row begins past the hearth), and the long table with its benches
    for(const s of [-1,1]) for(let z=-D+(s<0?2.65:1.0);z<D-1.4;z+=1.3) add('bed',0,s*(W-1.12),z,-s*Q,[1.01,0.8,1.657],{c:'realm'});
    const l=h.d*0.18; for(const e of [-1,1]){ add('table',0,0,-0.3+e*l/2,Q,[l-0.01,0.77,0.8],{tab:1}); for(const s of [-1,1]) add('table',0,s*0.68,-0.3+e*l/2,Q,[l-0.12,0.45,0.28]); }
    return out; }
  // the beds: the best one in a rich house has carved posts
  if(tall){ add('gbed',0,W-0.962,-D+1.275,0,[1.344,1.382,1.95],{top:0.75,c:dyeC(h,970)}); st.bed={x:W-0.962,lie:W-1.212,side:W-2.0,top:0.544}; }
  else { add('bed',0,W-0.845,-D+1.275,0,[1.111,1.0043,1.95],{top:0.75,c:dyeC(h,970)}); st.bed={x:W-0.845,side:W-1.77,top:0.645}; }
  if(two&&!tall) add('bed',1,W-0.88,-D+1.30,0,[1.111,0.9358,1.95],{top:HOUSE_G+0.75,c:dyeC(h,971)});
  if(tall) for(let L=1;L<h.fl;L++) add('gbed',L,0.15*h.w,D-1.305,PI,[1.344,1.382,1.95],{top:furnY(L)+0.75,c:dyeC(h,970+L)});
  // the chests: their backs stand off the wall by as much as an open lid needs
  if(tall) chest(1,-1.3,D-0.846,PI,{top:HOUSE_G+0.6}); else if(two) chest(1,0.3,D-0.846,PI,{top:HOUSE_G+0.6,fx:1}); else if(h.rooms) chest(0,W-0.716,-D+2.70,-Q,{top:0.65});
  if(h.fl===4) chest(3,W-0.9,-D+0.75,0,{top:9.2});
  if(h.rooms){
    add('shelves',0,W-0.50,cupZ(h),-Q,[1.30,1.95,0.42],{top:2.08});
    const sx=two?-W+1.53:-W+0.54, sz=setZ(h); add('settle',0,sx,sz,Q,[1.5,0.667,0.5],{top:0.8}); st.settle={x:sx+0.08,z:sz,f:Q,top:0.618};
    if(two){ add('bed',1,W-0.88,D-1.395,PI,[1.111,0.86,1.95],{top:HOUSE_G+0.75,c:quiltC(h.flowerC||'#9a6a58')}); add('press',1,W-1.95,-D+3.795,0,[1.34,2.0,0.63],{top:HOUSE_G+2.0}); } }
  // the table: long with two benches, round with stools, or long with chairs; a bench before the front wall only where there is
  // room to walk behind it
  const tz=tableZ(h), rug=!!h.rooms||tall, y=furnY(0)+(rug?RUG_UP:0), v=furnDice(h,941), kind=tav?1:h.shop||(!tall&&v<0.6)?0:v<0.85&&!tall?1:2, tx=h.shop?(tav?0.23:0.3):0.2, far=kind===0?0.88:1.04, room=tz+far<=D-1.42&&D-HT-tz-far>=0.95, sit=(x,z,f,top)=>{ if(!st.seat) st.seat={x,z,f,top:y+top}; };
  if(rug){ const e=far+0.07, z0=tz-e, z1=Math.min(tz+e,D-1.42); add('rug',0,tall?0.4:0.2,(z0+z1)/2,Q,[z1-z0,0.0227,tall?3.3:2.7],{y:furnY(0)+0.002,flat:1}); }   // (short of the door's leaf in a shallow home)
  if(tav){ const x=tavX(h), tl=h.d*0.4; for(const e of [-1,1]) add('table',0,x,TAV_Z+e*tl/4,Q,[tl/2-0.01,0.77,0.7],{top:0.9,fx:1,tab:1}); for(const s of [-1,1]) add('table',0,x+s*TAV_S,TAV_Z,Q,[tl-0.1,0.45,0.28]); }
  if(!tav||h.w>=7.6){
    if(kind===0){ const L=h.shop?1.3:1.5, dz=h.shop?0.7:0.8, o=dz/2+0.32; add('table',0,tx,tz,0,[L,0.77,dz],{y,top:0.9,fx:1,tab:1}); for(const s of [1,-1]) if(s<0||room){ add('table',0,tx,tz+s*o,0,[L-0.2,0.45,0.3],{y}); sit(tx,tz+s*o,s>0?PI:0,0.45); } }
    else if(kind===1){ add('round',0,tx,tz,(v-0.72)*1.6,[1.1,0.78,1.1],{y,top:0.9,fx:1,tab:1,b:[0.42,0.42]}); for(const s of [1,-1]) if(s<0||room){ add('stool',0,tx,tz+s*0.79,v*5*s,1,{y}); sit(tx,tz+s*0.79,s>0?PI:0,0.428); } if(!tav) add('stool',0,tx+(furnDice(h,943)<0.5?-0.8:0.8),tz+0.05,v*7,1,{y}); }
    else { const X=tall?[-0.36,0.36]:[0]; add('table',0,tx,tz,0,[tall?1.7:1.5,0.77,0.8],{y,top:0.9,fx:1,tab:1}); for(const s of [1,-1]) if(s<0||room) for(const a of X){ add('chair',0,tx+a,tz+s*0.72,s>0?PI:0,1,{y}); sit(tx+a,tz+s*0.72,s>0?PI:0,0.459); }
      if(tall) add('throne',0,tx+0.85+0.35,tz,-Q,1,{y,top:1.2,fx:1}); } }
  if(!st.seat) st.seat={x:tavX(h)-TAV_S,z:TAV_Z,f:Q,top:0.58};   // a small tavern has only its long table
  // rugs upstairs
  if(two&&h.rooms) add('rug',1,0.35,1.5,Q,[1.25,0.0227,1.9],{y:furnY(1)+0.002,flat:1}); else if(two) add('rug',1,0.4,-0.1,Q,[1.2,0.0227,1.78],{y:furnY(1)+0.002,flat:1});
  if(tall) add('rug',2,0,0.3,Q,[1.3,0.0227,1.9],{y:furnY(2)+0.002,flat:1}); if(h.fl===4) add('rug',3,0.3,-0.6,Q,[1.2,0.0227,1.78],{y:furnY(3)+0.002,flat:1});
  return out;
}
const homeSt=h=>{ furnMain(h); return h._st; };
// what a home's pieces put in your way: [x, z, half-width, half-depth, bottom, top] and a mark where older worlds had none
function furnBumps(h,L){ const out=[]; for(const p of L){ if(p.top===undefined) continue; const q=p.b||(p.k==='barrel'?[p.s[0]/2,p.s[2]/2]:furnTurn(p.s,p.ry)), b=[p.x,p.z,q[0],q[1],p.L?furnY(p.L)-0.1:undefined,p.top]; if(p.fx) b.push(1); out.push(b); }
  if(h.hall){ const x=h.w/2-1.12, z=h.d/2; out.push([-x,0.55,0.83,z-1.55,undefined,0.7],[x,0,0.83,z-1.0,undefined,0.7],[0,-0.3,0.4,h.d*0.18,undefined,0.9]); } return out; }

// what is taken on each storey: walls, stairs and their ways, hearth and breast, workbench, craft, the main pieces, the places one
// stands to use a thing, and each window from its sill up: [x, z, half-width, half-depth, from, to], heights over the house's foot
function furnTaken(h){
  const W=h.w/2, D=h.d/2, t=HT, two=h.fl>=2, tall=h.fl>=3, T=[[],[],[],[]], hx=hearthX(h), C=homeCraft(h), N=homeWins(h), dr=houseDoor(h),
    box=(L,x0,x1,z0,z1,lo,hi)=>T[L].push([(x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,lo===undefined?-1:lo,hi===undefined?99:hi]), spot=(L,x,z,r)=>box(L,x-(r||0.42),x+(r||0.42),z-(r||0.42),z+(r||0.42));
  for(const b of houseWalls(h,1)){ if((b[2]<0.17&&Math.abs(Math.abs(b[0])-(W-t/2))<0.03)||(b[3]<0.17&&Math.abs(Math.abs(b[1])-(D-t/2))<0.03)) continue;
    const lo=b[4]===undefined?-1:b[4], hi=b[5]===undefined?99:b[5]; for(let L=0;L<h.fl;L++){ const y=furnY(L); if(Math.min(hi,y+2.7)-Math.max(lo,y)>0.05) T[L].push([b[0],b[1],b[2],b[3],lo,hi]); } }
  for(const p of furnMain(h)){ const q=furnTurn(p.s,p.ry); T[p.L].push([p.x,p.z,q[0],q[1],p.y,p.y+p.s[1]]); }
  box(0,hx-0.88,hx+0.88,-D+0.28,-D+1.2); spot(0,hx,-D+1.25,0.5); if(h.bench){ box(0,h.benchX-0.78,h.benchX+0.78,-D+0.28,-D+0.98); spot(0,h.benchX,-D+1.0,0.5); }
  if(dr) box(0,dr.dx-dr.dw/2-0.34,dr.dx+dr.dw/2+0.14,D-1.7,D);
  { const s=h._st; spot(0,W-1.72,-D+1.3); if(h.rooms){ spot(0,W-1.3,cupZ(h)); spot(0,s.settle.x+0.55,s.settle.z); if(!two) spot(0,W-1.5,-D+2.72); }
    if(two){ spot(1,tall?-1.3:0.3,D-1.75); if(!tall) spot(1,W-1.75,-D+1.3); for(let L=1;tall&&L<h.fl;L++) spot(L,0.15*h.w,D-2.75); } }
  if(C){ const L=C.y>8?3:C.y>5?2:C.y>1?1:0; box(L,C.x-0.62,C.x+0.62,C.z-0.95,C.z+0.95); spot(L,C.x-C.s,C.z); }
  if(!(h.rooms&&!two)) box(0,W-0.5,W,h.d*0.12+0.45,h.d*0.12+1.55,1.6,2.2); if(!two) box(0,-W,-W+0.6,potShelfZ(h)-0.65,potShelfZ(h)+0.65,1.6,2.2);
  if(h.rooms){ const R=roomWall(h), L=two?1:0; box(L,R.x0,R.dx-0.55,R.z-0.18,R.z+0.18); box(L,R.dx+0.55,W,R.z-0.18,R.z+0.18); box(L,R.dx-0.6,R.dx+0.6,R.z-0.85,R.z+0.85); }
  if(two){ const S=stairOf(h), S2=stairOf2(h);
    box(0,S.x0-0.1,S.x1+0.12,S.zt-0.02,S.zb); box(0,S.x0-0.1,S.x1+0.25,S.zb,S.zb+0.95);
    box(1,S.x0-0.1,S.x1+0.12,S.zt,S.zb+0.05); box(1,-W,S.x1+0.5,-D,S.zt); if(h.rooms) box(1,S.x1,S.x1+1.55,-D,-D+3.3);
    if(tall){ box(1,S2.x0-0.12,W,S2.zt,S2.zb); box(1,S2.x0-0.7,W,-D,S2.zt); box(1,S.x1,S2.x0,-D+1.0,-D+2.0);
      box(2,S2.x0-0.12,W,S2.zt,S2.zb+0.05); box(2,S2.x0-0.75,W,S2.zb-1.3,D); if(h.fl===4){ box(2,S.x0-0.1,S.x1+0.12,S.zt,S.zb); box(2,S.x0-0.1,S.x1+0.8,S.zb-0.2,D); box(3,S.x0-0.1,S.x1+0.12,S.zt,S.zb+0.05); box(3,-W,S.x1+0.6,-D,S.zt); } } }
  if(h.shop) box(0,-W,shopX(h)+1.4,D-2.75,D);   // a shop's own goods and tools
  if(h.shop==='tavern'){ spot(0,shopX(h)+1.6,D-1.2,0.5); box(0,W-2.2,W,TAV_Z-h.d*0.2-0.1,TAV_Z+h.d*0.2+0.1); }
  const win=(L,o,s,k)=>{ if(o.door) return; const a=o.c-o.w/2-0.2, b=o.c+o.w/2+0.2, r=0.66, lo=o.b-0.19, hi=o.t+0.12; if(k===0) box(L,a,b,D-t-r,D,lo,hi); else if(k===1) box(L,a,b,-D,-D+t+r,lo,hi); else if(s<0) box(L,-W,-W+t+r,a,b,lo,hi); else box(L,W-t-r,W,a,b,lo,hi); };
  for(const o of N.front) win(0,o,0,0); for(const o of N.back) win(0,o,0,1); for(const o of N.left) win(0,o,-1,2); for(const o of N.right) win(0,o,1,2);
  for(let L=1;L<h.fl;L++){ const [f,b,l,q]=N.up[L]; for(const o of f) win(L,o,0,0); for(const o of b) win(L,o,0,1); for(const o of l) win(L,o,-1,2); for(const o of q) win(L,o,1,2); }
  return T;
}
// the boards of a cupboard, over its foot (it stands 1.95 m high), and what can be set out on one
const CUP_Y=[0.101,0.370,0.634,0.907,1.206,1.572];
function furnShelf(h,out,p,up,v){ const on=(k,x,s,ry,c)=>furnOn(out,p,k,up,x,0.01,ry||0,s,c&&{c}), cl=n=>clayC(h,980+Math.round(up*10)+n);
  if(v<0.18){ on('pot',-0.4,0.72,v*9); on('crock',0.02,0.42,0.1); on('pot',0.41,0.66,1+v*9); }
  else if(v<0.38) for(let i=0;i<4;i++) i===2?on('jug',0.14,0.61,v*20,cl(i)):on('jar',-0.42+i*0.28,[0.68,0.58,0,0.64][i],i*1.3,cl(i));
  else if(v<0.5) for(let i=0;i<4;i++) on('bowl',-0.42+i*0.28,1.7,i*1.7);
  else if(v<0.66){ for(let i=0;i<4;i++) furnOn(out,p,'plate',up+i*0.0162,-0.34,0.01,0,0.92); for(let i=0;i<3;i++) on('goblet',0.02+i*0.2,0.78,i*2.2); }
  else if(v<0.82) for(const s of [-1,1]) on('basket',s*0.28,0.98,s*0.05); else { on('books',-0.4,0.92,0.1); on('books',-0.17,0.92,-0.06); on('bowl',0.12,1.7,1); on('goblet',0.38,0.8,2); } }

// all of a home's furniture: the main pieces and, round them, what makes each home its own. Each of these has a few places to try,
// by a wall or in a corner, and is left out where none is free
function homeFurn(h){
  if(h._fu) return h._fu;
  const M=furnMain(h); if(!furnished(h)) return h._fu=M;
  const out=h._fu=M.slice(), W=h.w/2, D=h.d/2, two=h.fl>=2, tall=h.fl>=3, Q=Math.PI/2, PI=Math.PI, V=n=>furnDice(h,n), hx=hearthX(h), wool=dyeC(h,975);
  const tabs=M.filter(p=>p.tab), tb=tabs[0], fruit=(p,up,x,z,n)=>{ const b=furnOn(out,p,'bowl',up,x,z,0,[0.25,0.1,0.25]); for(let i=0;i<3;i++) furnOn(out,b,'apple',0.0425,0.052*Math.cos(i*2.0944+n),0.052*Math.sin(i*2.0944+n),i*2+n,0.85); };
  // on the table: a light or a pot in the middle, and places laid
  for(const t of tabs){ const y=t.s[1], on=(k,x,z,s,r)=>furnOn(out,t,k,y,x,z,r||0,s), n=t===tb?0:20;
    if(t.k==='round'){ on(V(942)<0.6?'candle':'pot',0,0,V(942)<0.6?0.9:0.7); on('plate',0,-0.33,0.85,1); on('goblet',0.24,-0.2,0.8,2); V(945)<0.6?fruit(t,y,-0.05,0.36,V(944)*6):on('bowl',-0.05,0.36,1.7); }
    else { const X=t.s[0]*0.26; on(V(942+n)<0.55?'candle':'pot',V(944+n)*0.16-0.08,0,V(942+n)<0.55?0.9:0.72);
      on('plate',-X,0.22,0.9,1); on('goblet',-X+0.24,0.24,0.8,2); if(V(945+n)<0.7) t.s[2]>0.75?fruit(t,y,X,0.2,V(944+n)*6):on('bowl',X,0.22,1.6); on(V(946+n)<0.5?'plate':'bowl',X,-0.22,V(946+n)<0.5?0.9:1.6,2); if(V(947+n)<0.6) on('goblet',X-0.22,-0.25,0.8,1); } }
  if(h.hall) return out;
  const T=furnTaken(h), C=homeCraft(h), own=(k,L,x,z,s,solid)=>{ const p=furnAdd(out,k,L,x,z,V(990+Math.round(z*10))*6.283,s), b=furnTurn(p.s,p.ry); if(solid){ p.top=p.y+p.s[1]; p.fx=1; } T[L].push([x,z,b[0],b[1],p.y,p.y+p.s[1]]); };
  if(h.shop==='tavern') for(let i=0;i<3;i++) own('barrel',0,shopX(h)-0.55+i*0.7,D-2.1,0.9,1);
  if(C){ const L=C.y>8?3:C.y>5?2:C.y>1?1:0; if(C.k==='loom') own('stool',L,C.x-C.s*0.56,C.z,1); else if(C.k==='wheel') own('stool',L,C.x-C.s*0.64,C.z,1); else if(C.k==='larder') for(const e of [-0.35,0.35]) own('barrel',L,C.x+C.s*0.2,C.z+e,[0.54,0.8,0.54]); }
  const fits=(s,L,x,z,ry,skip)=>{ const q=furnTurn(s,ry), y0=furnY(L)+0.01, y1=furnY(L)+s[1], m=L?0.325:0.285; if(Math.abs(x)+q[0]>W-m+1e-6||Math.abs(z)+q[1]>D-m+1e-6) return false;
      for(const b of T[L]) if(b!==skip&&Math.abs(b[0]-x)<b[2]+q[0]+0.012&&Math.abs(b[1]-z)<b[3]+q[1]+0.012&&Math.min(b[5],y1)-Math.max(b[4],y0)>0) return false; return true; },
    put=(k,s,spots,solid,o,skip)=>{ const S=FSZ[k], q=typeof s==='number'?S.map(a=>a*s):s; for(const [L,x,z,ry] of spots){ if(L>=h.fl||!fits(q,L,x,z,ry,skip)) continue; const p=furnAdd(out,k,L,x,z,ry,q,o), b=furnTurn(q,ry); if(solid){ p.top=p.y+q[1]; p.fx=1; } T[L].push(p.box=[x,z,b[0],b[1],p.y,p.y+q[1]]); return p; } return null; },
    lay=(p,k,up,x,z,s,ry,o)=>p&&furnOn(out,p,k,up,x,z,ry||0,s,o);
  // on the mantel, the workbench, the settle and the cupboard's boards
  furnAdd(out,'candle',0,hx+0.55,-D+1.04,0,0.72,{y:1.22,shelf:1.22,sm:1}); if(V(950)<0.6) furnAdd(out,'goblet',0,hx+0.16,-D+1.03,1,0.8,{y:1.22,shelf:1.22,sm:1});
  furnAdd(out,'crock',0,hx-0.52,-D+1.03,0.2,0.4,{y:1.22,shelf:1.22,sm:1});
  if(!two&&GEN>=9){ const z=potShelfZ(h); for(let i=0;i<4;i++){ const k=['jar','jug','crock','jar'][(i+Math.floor(V(953)*4))%4]; furnAdd(out,k,0,-W+0.42,z-0.44+i*0.3,k==='crock'?Q:i*1.7,k==='jar'?[0.7,0,0,0.6][i]||0.66:k==='jug'?0.78:0.4,{y:1.775,shelf:1.775,sm:1,c:k==='crock'?undefined:clayC(h,984+i)}); } }
  if(!(h.rooms&&!two)) for(const e of [-0.24,0.2]) furnAdd(out,e<0?'jar':'jug',0,W-0.42,h.d*0.12+1.0+e,e*9,e<0?0.72:0.8,{y:1.78,shelf:1.78,sm:1,c:clayC(h,e<0?988:989)});
  if(GEN>=9&&(!h.shop||tav0(h))){ const z=tableZ(h), top=HOUSE_G-0.12; for(let i=0;i<3;i++){ const x=-0.2+i*0.4; if(i===1){ for(let j=0;j<9;j++){ const a=j*2.0944+Math.floor(j/3)*1.05; furnAdd(out,'onion',0,x+0.045*Math.cos(a),z+0.045*Math.sin(a),a,1,{y:top-0.62+Math.floor(j/3)*0.092,sm:1,hang:1}); } } else furnAdd(out,'herbs',0,x,z,i*1.7+V(954)*6,0.92,{y:top-0.616*0.92,sm:1,hang:1,c:HERBS[(i+Math.floor(V(956)*3))%3]}); } }
  if(h.bench) furnAdd(out,'candle',0,h.benchX+0.62,-D+0.42,0,0.8,{y:0.91,shelf:0.91,sm:1});
  const set=M.find(p=>p.k==='settle'); lay(set,'pillow',0.488,V(951)<0.5?-0.44:0.44,0.0,0.68,0,{c:wool});
  const cup=M.find(p=>p.k==='shelves')||(tall?put('shelves',[1.30,1.95,0.42],[[0,W-0.50,cupZ(h),-Q]],1):null); if(cup) for(let i=1;i<6;i++) furnShelf(h,out,cup,CUP_Y[i],(V(952)+i*0.27)%1);
  // a chest of drawers with something on it
  const top=(p,n)=>{ if(!p) return; const y=p.s[1], v=V(n); if(v<0.4){ lay(p,'candle',y,-0.3,0,0.9); lay(p,'books',y,0.24,0,1,0.2); } else if(v<0.7){ lay(p,'pot',y,0.28,0,0.8,1); lay(p,'jug',y,-0.24,0.03,0.85,n,{c:clayC(h,n)}); } else { lay(p,'lantern',y,-0.28,0,0.8,0.4); lay(p,'goblet',y,0.2,0.03,0.9); } };
  // a cask, a box or a basket in a corner, with something on it
  const cask=(n,spots,s)=>{ const p=put('barrel',s||0.9,spots,1); if(p&&V(n)<0.6) V(n)<0.3?lay(p,'basket',0.84*(s||0.9),0,0,0.95,V(n)*8):lay(p,'lantern',0.84*(s||0.9),0,0,0.85,V(n)*8); return p; };
  const w1=0.285;
  if(h.rooms&&!two){
    // the chamber: a desk and its chair, or a spinning wheel, by the back wall or in the corner; a chest of drawers
    const v=V(955), desk=!h.bench&&v<0.5?put('desk',0.95,[0.12,-0.1,-0.35,-0.6].map(x=>[0,x,-D+0.64,0]),1):null;
    if(desk){ put('chair',0.95,[[0,desk.x,-D+1.17,PI],[0,desk.x-0.1,-D+1.3,PI]],0,null,desk.box); lay(desk,'books',desk.s[1],0.3,-0.02,1,0.2); lay(desk,'candle',desk.s[1],-0.34,0.04,0.9); lay(desk,'plate',desk.s[1],-0.02,0.1,0.8); }
    else if(!h.bench){ const c=put('crate',1,[0.15,-0.15,-0.45].map(x=>[0,x,-D+0.57,Q]),1); lay(c,'pillow',0.462,0,0.26,0.62,Q,{c:wool}); }
    if(v>0.35&&v<0.75&&!desk){ const p=put('wheel',1,[[0,-W+0.86,-D+2.86,Q]],1); if(p) put('stool',1,[[0,-W+1.2,-D+2.3,0.4],[0,-W+0.7,-D+2.3,0.4]]); } else top(put('drawers',0.9,[[0,-W+0.85,-D+2.86,PI]],1),956);
    // the hall: a cask, a box and a basket along the front wall
    const a=V(957)<0.5, B=[[0,-W+w1+0.345,D-w1-0.345,0],[0,W-w1-0.345,D-w1-0.345,0]]; cask(958,a?B:B.slice().reverse());
    put('crate',1,[[0,W-w1-0.265,D-w1-0.6,0],[0,-W+w1+0.265,D-w1-0.6,0],[0,-W+w1+1.35,D-w1-0.265,Q],[0,W-w1-1.35,D-w1-0.265,Q]],1);
    put('basket',1,[[0,-W+0.62,D-1.25,0.3],[0,W-0.62,D-1.25,0.3],[0,-W+1.25,D-0.55,0.2]]); put('bucket',0.85,[[0,hx+1.02,-D+0.55,0.5],[0,hx+1.02,-D+0.75,0.5]]);
  }
  if(two){
    const S=stairOf(h);
    // behind the stair's head, a cask and a pail; by the fire, a chair to rock in; by the right wall, a chest of drawers or a box
    const n=cask(959,[[0,-W+0.66,-D+0.66,0]]); if(!n) put('basket',1,[[0,-W+0.6,-D+0.6,0]]);
    put('bucket',0.85,[[0,hx+1.08,-D+0.52,0.5],[0,hx-1.08,-D+0.52,0.5]]);
    if(h.w>7.4) put('rocker',0.92,[[0,hx-1.35,-D+1.55,PI*0.78],[0,hx+1.35,-D+1.6,-PI*0.78],[0,hx-1.2,-D+1.8,PI*0.8]]);
    top(put('drawers',0.9,[[0,W-w1-0.265,D-w1-0.6,-Q],[0,W-w1-0.265,0.75,-Q],[0,W-w1-0.6,D-w1-0.265,PI]],1),960);
    put('crate',1,[[0,W-w1-0.265,1.15,0],[0,W-w1-0.265,0.9,0],[0,W-w1-0.265,-D+2.95,0],[0,W-w1-0.265,D-w1-0.6,0],[0,W-1.6,D-w1-0.265,Q]],1);
    put('barrel',0.82,[[0,W-w1-0.32,D-w1-0.32,0],[0,W-w1-0.32,D-1.35,0]],1);
    // upstairs
    if(!tall){ top(put('drawers',0.9,[[1,-W+3.41,-D+2.86,PI],[1,-W+3.6,-D+2.86,PI]],1),961); const c=put('crate',1,[[1,W-0.92,-D+2.62,Q]],1); lay(c,'pillow',0.462,0,-0.2,0.6,Q,{c:wool});
      put('chair',0.95,[[1,-W+0.72,D-0.75,PI*0.8]]); put('basket',1,[[1,W-1.75,D-0.55,0.3],[1,1.2,D-0.6,0.2]]);
      put('stool',1,[[1,W-1.72,-D+0.62,0.3]]); }
    else {
      put('press',[1.34,2.0,0.63],[[1,1.22,-D+0.655,0],[1,1.35,-D+0.655,0]],1); top(put('drawers',0.9,[[1,-1.05,-D+0.6,0],[1,W-0.63,0.8,-Q]],1),962); put('chair',1,[[1,-W+0.72,D-0.75,PI*0.8]]); put('crate',1,[[1,0.15*h.w,D-2.75,Q]],1);
      put('press',[1.34,2.0,0.63],[[2,-1.25,-D+0.655,0],[2,-1.45,-D+0.655,0]],1); top(put('drawers',0.9,[[2,-W+0.62,0.9,Q],[2,-W+0.62,-0.9,Q],[2,2.2,-D+0.62,0]],1),963); put('chair',1,[[2,-W+0.8,D-0.85,PI*0.8],[2,-W+0.8,-D+0.9,PI*0.25]]); cask(964,[[2,-W+0.75,-D+0.75,0]],0.82);
      if(h.fl===4){ const d=put('desk',0.95,[[3,1.3,-D+0.68,0],[3,1.6,-D+0.68,0]],1); if(d){ put('chair',0.95,[[3,d.x,-D+1.21,PI]],0,null,d.box); lay(d,'books',d.s[1],0.3,0,1,0.2); lay(d,'candle',d.s[1],-0.34,0.04,0.9); } top(put('drawers',0.9,[[3,W-0.63,0.9,-Q],[3,W-0.63,-1.0,-Q]],1),965); }
      furnAdd(out,'shield',0,hx,-D+0.80,0,0.72,{y:1.66,shelf:1.66}); } }
  return out;
}

// ---- the pieces' shapes and pictures ----
// art/furn.bin holds the shapes (16 bytes a corner: place, what it is made of, slope, spot on the picture; see furnRead), furn.json
// where each one starts, furn.webp their colours with the shade of their own nooks, furnn.jpg their small slopes and where they are metal.
// Until they come, or if they never do, each piece is a plain brown box of its size
const FURN={ids:[...Object.keys(FSZ),'cover','gcover'],shape:{},geo:{},mesh:{},n:{},ns:{},q:{},col:{value:null},nrm:{value:null},mat:null,wild:[],t:0,h:null,hu:0,ru:0,l:0,dirty:true,warm:false,p:new THREE.Vector3(1e9,0,0),d:new THREE.Vector3(),f:new THREE.Vector3(),c:new THREE.Color()};
const FURN_MANY=new Set(['goblet','bowl','plate','pot','apple','onion','jar','jug','crock']);
const FURN_LOW=new Set(['rug','goblet','bowl','plate','books','candle','pillow','basket','pan']);   // (too low or too small for the shadow map)
{ const one=(r,g,b)=>{ const t=new THREE.DataTexture(new Uint8Array([r,g,b,255]),1,1,THREE.RGBAFormat); t.needsUpdate=true; return t; }; FURN.col.value=one(112,82,56); FURN.nrm.value=one(128,128,0); }
function furnShape(k){
  let S=FURN.shape[k]; if(S) return S; if(COVER[k]) return FURN.shape[k]=coverShape(k);
  const s=FSZ[k], g=new THREE.BoxGeometry(s[0],s[1],s[2]), p=new Float32Array(g.attributes.position.array), N=g.attributes.normal.array, nk=new Int8Array(p.length/3*4), up=(k==='lid'?0.4178:0)+s[1]/2;
  for(let i=0;i<p.length/3;i++){ p[i*3+1]+=up; for(let a=0;a<3;a++) nk[i*4+a]=N[i*3+a]*127; }
  S=FURN.shape[k]={p,nk,uv:new Float32Array(p.length/3*2),ix:new Uint16Array(g.index.array),sz:s.slice()}; if(k==='lid') S.hinge=[FSZ.chest[1],-FSZ.chest[2]/2]; g.dispose(); return S;
}
// the shapes out of the file: each with the middle of its foot at the origin (a lid keeps its place over its chest)
function furnRead(buf,j){
  const mid=k=>{ const it=j.items[k]; return [it.mn[0]+it.sz[0]/2,it.mn[1],it.mn[2]+it.sz[2]/2]; };
  for(const k of FURN.ids){ const it=j.items[k]; if(!it) continue; const n=it.n, u=new Uint16Array(buf,it.o,n*8), b=new Int8Array(buf,it.o,n*16), o=mid(k==='lid'?'chest':k), p=new Float32Array(n*3), nk=new Int8Array(n*4), uv=new Float32Array(n*2);
    for(let i=0;i<n;i++){ for(let a=0;a<3;a++){ p[i*3+a]=u[i*8+a]/65535*it.sz[a]+it.mn[a]-o[a]; nk[i*4+a]=b[i*16+8+a]; } nk[i*4+3]=[0,64,127][u[i*8+3]]||0; uv[i*2]=u[i*8+6]/65535; uv[i*2+1]=u[i*8+7]/65535*j.full/j.h; }
    const S=FURN.shape[k]={p,nk,uv,ix:new Uint16Array(buf.slice(it.i,it.i+it.c*2)),sz:it.sz}; if(k==='lid') S.hinge=[j.items.chest.sz[1],-j.items.chest.sz[2]/2]; }
}
function furnLoad(pic,small){
  const flat=(u,to)=>pic(u).then(b=>{ const c=document.createElement('canvas'), k=small?0.5:1; c.width=b.width*k; c.height=b.height*k; c.getContext('2d').drawImage(b,0,0,c.width,c.height); const t=new THREE.CanvasTexture(c); t.flipY=false; t.anisotropy=anisoK; t.onUpdate=()=>{ c.width=c.height=1; }; to.value=t; });
  return Promise.all([flat('furn.webp',FURN.col),flat('furnn.jpg',FURN.nrm),Promise.all([artGet('furn.bin',r=>r.arrayBuffer()),artGet('furn.json',r=>r.json())]).then(([b,j])=>furnRead(b,j))]);
}
function furnGeo(k){ let g=FURN.geo[k]; if(g) return g; const S=furnShape(k), ib=new THREE.InterleavedBuffer(S.nk,4); g=FURN.geo[k]=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(S.p,3)); g.setAttribute('normal',new THREE.InterleavedBufferAttribute(ib,3,0,true)); g.setAttribute('cutV',new THREE.InterleavedBufferAttribute(ib,1,3,true)); g.setAttribute('uv',new THREE.BufferAttribute(S.uv,2)); g.setIndex(new THREE.BufferAttribute(S.ix,1)); return g; }

// ---- what they are painted with ----
// The piece's own picture: cloth takes the household's dye, slopes and metal come from the second picture (its frame worked out from
// how the picture lies on the surface). `inside`: under a roof the sky lights a thing less, no cloud's shadow falls on it, and in the
// home you are in the room's own warm light is added, as for its walls (cutShader). The other kind is for chests out in the wild,
// whose bands are iron, silver or gold (uTint)
function furnShader(sh,inside){
  clayShader(sh);
  sh.uniforms.map=FURN.col; sh.uniforms.uFurnN=FURN.nrm; sh.uniforms.uCut=SEE.cut; sh.uniforms.uHouse=SEE.house; sh.uniforms.uHouseH=SEE.houseH; sh.uniforms.uFloorY=SEE.floorY; sh.uniforms.uFill=SEE.fill;
  sh.vertexShader=sh.vertexShader.replace('cn=mat3(instanceMatrix)*cn;','mat3 im=mat3(instanceMatrix); cn/=vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])); cn=im*cn;');   // (a stretched piece keeps its slopes true)
  sh.fragmentShader='uniform sampler2D uFurnN;\nuniform float uCut;\nuniform vec4 uHouse;\nuniform vec2 uHouseH;\nuniform float uFloorY;\nuniform vec3 uFill;\nuniform vec3 uTint;\nfloat fOwn=0.0;\n'+sh.fragmentShader
    .replace(/#include <color_fragment>[\s\S]*?clayWeather\(diffuseColor\.rgb\);/,`{ vec3 q=texture2D(uFurnN,vUv).xyz, N=normalize(vClayN); float ck=abs(vCut.y), fd=1.0;
#ifdef DOUBLE_SIDED
 if(!gl_FrontFacing){ N=-N; fd=-1.0; }
#endif
#ifdef USE_COLOR
 if(ck>0.25&&ck<0.75) diffuseColor.rgb*=vColor*1.42;
#endif
 vec2 nt=q.xy*2.0-1.0, s0=dFdx(vUv), s1=dFdy(vUv); vec3 p0=dFdx(vClayP), p1=dFdy(vClayP), a1=cross(p1,N), a0=cross(N,p0), S=a1*s0.x+a0*s1.x, V=a1*s0.y+a0*s1.y; float dt=max(dot(S,S),dot(V,V)), sc=dt==0.0?0.0:fd*inversesqrt(dt);
 sWN=normalize((S*nt.x-V*nt.y)*sc+N*sqrt(max(0.05,1.0-dot(nt,nt)))); sOn=1.0;
 float me=smoothstep(0.3,0.7,q.z); sRough=mix(ck>0.25?0.95:0.74,0.4,me); sSpec=mix(ck>0.25?0.02:0.04,0.45,me);
${inside?` clayIndoor=1.0; sAO=mix(0.62,0.8,smoothstep(0.3,0.9,sWN.y));
 if(uCut>0.5){ vec2 dl=vClayP.xz-uHouse.xy, hl=vec2(dl.x*uHouse.z-dl.y*uHouse.w,dl.x*uHouse.w+dl.y*uHouse.z), he=abs(hl)-uHouseH; if(max(he.x,he.y)<0.05){ fOwn=1.0; float fy=vClayP.y-uFloorY; if(abs(N.y)<0.5) diffuseColor.rgb*=mix(1.0,0.84,(1.0-smoothstep(0.0,0.6,fy))*step(-0.05,fy)); } }`
:` diffuseColor.rgb=mix(diffuseColor.rgb,min(vec3(1.0),dot(diffuseColor.rgb,vec3(0.3,0.6,0.1))*uTint),me);`}
}`)
    .replace(' gl_FragColor = vec4( outgoingLight, diffuseColor.a );','outgoingLight+=diffuseColor.rgb*uFill*fOwn;\n gl_FragColor = vec4( outgoingLight, diffuseColor.a );');
}
const FURN_WILD=function(sh){ furnShader(sh,false); sh.uniforms.uTint=this.userData.uTint; };
function furnMats(){ if(FURN.mat) return; const m=FURN.mat=toonMat({map:FURN.col.value}); m.onBeforeCompile=sh=>{ furnShader(sh,true); sh.uniforms.uTint={value:new THREE.Vector3(1,1,1)}; }; m.customProgramCacheKey=()=>'furnIn';
  for(const t of [[1.25,1.28,1.36],[2.1,2.25,2.5],[3.0,2.2,0.95]]){ const w=toonMat({map:FURN.col.value}); w.onBeforeCompile=FURN_WILD; w.customProgramCacheKey=()=>'furnWild'; w.userData={uTint:{value:new THREE.Vector3(...t)}}; FURN.wild.push(w); } }

// ---- drawing them ----
// One mesh a kind, its copies those pieces that can be seen now: in the home you are in, all on your storey and the ones beside it
// (none that folded away); in other homes near the camera only what is in view through the open door. Only your own home's pieces go into
// the shadow map: the mesh counts those until it is drawn for the eye, then all
function furnMesh(k,cap){
  const old=FURN.mesh[k]; if(old){ scene.remove(old); old.dispose(); }
  const m=new THREE.InstancedMesh(furnGeo(k),FURN.mat,cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
  m.count=0; m.frustumCulled=false; m.visible=false; m.castShadow=!FURN_LOW.has(k); m.receiveShadow=true; m.userData={cap,n:0,ns:0};
  m.onBeforeRender=function(){ this.count=this.userData.n; }; m.onAfterRender=function(){ this.count=this.userData.ns; };
  scene.add(m); return FURN.mesh[k]=m; }
function furnInit(){ furnMats(); for(const m of [FURN.mat,...FURN.wild]) m.map=FURN.col.value; for(const k of FURN.ids){ FURN.q[k]=[]; FURN.n[k]=0; furnMesh(k,FURN_MANY.has(k)?48:12); } }
// where a piece stands in the world, and how a lid lies open on its hinge (worked out once; a lid's again while it turns)
function furnM(h,p){
  const o=p.open||0; if(p._m&&p._o===o) return p._m; p._o=o;
  const S=FSZ[p.k]||FSZ[COVER[p.k].bed], c=Math.cos(h.ry), n=Math.sin(h.ry), a=h.ry+p.ry, ca=Math.cos(a), sa=Math.sin(a), sx=p.s[0]/S[0], sy=p.s[1]/S[1], sz=p.s[2]/S[2], m=p._m||(p._m=new Float32Array(16));
  m[0]=ca*sx; m[1]=0; m[2]=-sa*sx; m[3]=0; m[4]=0; m[5]=sy; m[6]=0; m[7]=0; m[8]=sa*sz; m[9]=0; m[10]=ca*sz; m[11]=0; m[12]=h.x+p.x*c+p.z*n; m[13]=h.y+p.y; m[14]=h.z-p.x*n+p.z*c; m[15]=1;
  if(o){ const H=furnShape('lid').hinge, co=Math.cos(o), so=Math.sin(o), ty=H[0]-H[0]*co+H[1]*so, tz=H[1]-H[0]*so-H[1]*co; for(let i=0;i<3;i++){ const u=m[4+i], v=m[8+i]; m[12+i]+=ty*u+tz*v; m[4+i]=co*u+so*v; m[8+i]=-so*u+co*v; } }
  return m; }
function furnTint(h,p){ let c=p.c; if(c==='realm'){ const t=cityOf(h.x,h.z,2), f=t&&t.t&&facById[t.t.fac]; c=f?f.color:'#6a6560'; if(p._r!==c){ p._r=c; p._c=null; c='#'+FURN.c.set(c).lerp(new THREE.Color('#5a4d42'),0.6).getHexString(); } } if(!p._c){ FURN.c.set(c||'#ffffff'); p._c=[FURN.c.r,FURN.c.g,FURN.c.b]; } return p._c; }
function furnTick(dt){
  hearthFires(dt);
  const F=FURN; if(!F.mat||F.warm) return;
  const on=running&&player&&!BM.open&&CITIES.length>0, h=on&&player.inHouse&&player.inHouse.kind==='house'?player.inHouse:null, l=h?Math.round((player.y-h.y)/2.8):0, P=camera.position; F.t-=dt||0;
  camera.getWorldDirection(F.f);
  if(!F.dirty&&h===F.h&&l===F.l&&hidU.value===F.hu&&roofU.value===F.ru&&on===F.on&&F.t>0&&P.distanceToSquared(F.p)<0.25&&F.f.dot(F.d)>0.985) return;
  F.dirty=false; F.h=h; F.l=l; F.hu=hidU.value; F.ru=roofU.value; F.on=on; F.t=1; F.p.copy(P); F.d.copy(F.f);
  for(const k of F.ids) F.q[k].length=0;
  const fires=HFIRE.h; fires.length=0; if(h&&l<=1) fires.push(h);
  if(h){ const H=h.hid, U=F.hu, R=F.ru; for(const p of homeFurn(h)){ if(Math.abs(p.L-l)>1) continue; const T=p.L?H+[0,0,0.12,0.2][p.L]:p.hang?H:0; if(T>0.5&&((T>U-0.01&&T<U+0.4)||Math.abs(T-R)<0.02)) continue; furnM(h,p); furnTint(h,p); F.q[p.k].push(p); } furnCover(h,l); }
  for(const k of F.ids) F.ns[k]=F.low?0:F.q[k].length;
  const c=on?cityOf(P.x,P.z,2):null; if(c) for(const o of c.houses){ if(o===h||o.kind!=='house') continue; const dx=P.x-o.x, dz=P.z-o.z; if(dx*dx+dz*dz>400) continue;
    const cs=Math.cos(o.ry), sn=Math.sin(o.ry), lx=dx*cs-dz*sn, lz=dx*sn+dz*cs, dr=houseDoor(o); if(!dr||lz<o.d/2-0.3||lz>o.d/2+13||Math.abs(lx-dr.dx)>2+(lz-o.d/2)*1.6||P.y>o.y+6) continue;
    const kx=(lx-dr.dx)/Math.max(0.5,lz-o.d/2);   // (what one sees through the doorway lies along the line from the eye through it)
    if(fires.length<4&&Math.abs(hearthX(o)-(dr.dx-kx*(o.d-0.7)))<1.3+(o.d-0.7)*0.75/Math.max(0.5,lz-o.d/2)) fires.push(o);
    for(const p of homeFurn(o)){ if(p.L||(p.sm&&lz>o.d/2+5)) continue; const into=o.d/2-p.z, r=Math.hypot(p.s[0],p.s[2])/2; if(Math.abs(p.x-(dr.dx-kx*into))>r+0.8+into*0.75/Math.max(0.5,lz-o.d/2)) continue; const m=furnM(o,p); if((m[12]-P.x)*F.f.x+(m[13]-P.y)*F.f.y+(m[14]-P.z)*F.f.z<-r) continue; furnTint(o,p); F.q[p.k].push(p); } furnCover(o,0); }
  for(const k of F.ids){ const L=F.q[k], n=L.length; let m=F.mesh[k]; F.n[k]=n; if(n>m.userData.cap) m=furnMesh(k,n*2); m.visible=n>0; m.userData.n=n; m.userData.ns=m.castShadow?F.ns[k]:0; m.count=m.userData.ns; if(!n) continue;
    const A=m.instanceMatrix.array, C=m.instanceColor.array; for(let i=0;i<n;i++){ A.set(L[i]._m,i*16); C.set(L[i]._c,i*3); } imSend(m.instanceMatrix,n); imSend(m.instanceColor,n); }
}
// behind the loading card, one picture with every kind in it, none of them drawn: their shapes go to the graphics card there
function furnWarm(on){ if(!FURN.mat) return; FURN.warm=on; if(on) for(const k of FURN.ids){ const m=FURN.mesh[k]; m.visible=true; m.count=m.userData.n=m.userData.ns=0; } else FURN.dirty=true; }
// ---- someone asleep: on their back under the quilt, the head on the pillow ----
// The quilt over them is the bed's own once more, its corners raised over the body and let down to the bed on either side, so it meets the
// bed's without a seam. Of them only what shows is there: head, shoulders and upper arms (bedRig draws in the rest, what the hands hold and
// the hat), so nothing comes through the quilt or hangs over the bed's end
const COVER={cover:{bed:'bed',s:[1.111,1.0043,1.95],x:0,z:[-0.527,0.94],y:0.55},gcover:{bed:'gbed',s:[1.344,1.382,1.95],x:-0.25,z:[-0.475,0.965],y:0.42}};   // (x: where in the bed one lies; a wide one has two pillows)
// the body under it: from the breast down, [how far along, how high, half as wide as], metres; feet up at the end
const COVER_P=[[0,0.268,0.275],[0.15,0.29,0.29],[0.35,0.26,0.28],[0.55,0.225,0.23],[0.8,0.175,0.195],[1.02,0.145,0.16],[1.13,0.16,0.145],[1.23,0.2,0.135],[1.30,0.185,0.13],[1.39,0.02,0.12]];
function coverH(X,u){ const P=COVER_P, a=Math.abs(X); let i=0; while(i<P.length-2&&u>P[i+1][0]) i++; const p=P[i], q=P[i+1], k=smooth(p[0],q[0],u), H=p[1]+(q[1]-p[1])*k, w=p[2]+(q[2]-p[2])*k, t=clamp((a-w)/0.17,0,1);
  return (a<w?H*(1-0.26*a*a/w/w):H*0.74*Math.pow(1-t,1.7))+0.008*Math.sin(u*25+a*10+(X<0?2:0)+1.6*Math.sin(u*6))*smooth(0.4,1,a/w)*(1-t)-0.03*Math.pow(clamp(1-u/0.045,0,1),2)-0.012*smooth(0.75,1,t); }
function coverShape(k){ const C=COVER[k], B=furnShape(C.bed), S=FSZ[C.bed], kx=C.s[0]/S[0], ky=C.s[1]/S[1], kz=C.s[2]/S[2], T=[], out={p:new Float32Array(0),nk:new Int8Array(0),uv:new Float32Array(0),ix:new Uint16Array(0),sz:B.sz};
  // the bed's cloth where it lies level, cut finer until its corners are about 6 cm apart
  const V=i=>[B.p[i*3],B.p[i*3+1],B.p[i*3+2],B.uv[i*2],B.uv[i*2+1],B.nk[i*4]/127,B.nk[i*4+1]/127,B.nk[i*4+2]/127,B.nk[i*4+3]], H=v=>coverH(v[0]*kx-C.x,(v[2]-C.z[0])*kz)/ky;
  for(let i=0;i<B.ix.length;i+=3){ const t=[V(B.ix[i]),V(B.ix[i+1]),V(B.ix[i+2])]; if(t.every(v=>v[8]>30&&v[6]>0.3&&v[1]>C.y-0.06)&&t.some(v=>v[1]>C.y&&v[2]>C.z[0])&&t.some(v=>v[2]<C.z[1])) T.push(t); }
  if(!T.length) return out;
  const far=(a,b)=>Math.hypot((a[0]-b[0])*kx,(a[2]-b[2])*kz)>0.066, mid=(a,b)=>a.map((v,i)=>i===8?a[8]:(v+b[i])/2); let Q=T;
  for(let n=0;n<9;n++){ const O=[]; let cut=false; for(const t of Q){ const m=[0,1,2].map(i=>far(t[i],t[(i+1)%3])?mid(t[i],t[(i+1)%3]):null), c=m.filter(Boolean).length; if(!c){ O.push(t); continue; } cut=true;
      if(c===3) O.push([t[0],m[0],m[2]],[m[0],t[1],m[1]],[m[2],m[1],t[2]],[m[0],m[1],m[2]]);
      else if(c===1){ const i=m.findIndex(Boolean); O.push([t[i],m[i],t[(i+2)%3]],[m[i],t[(i+1)%3],t[(i+2)%3]]); }
      else { const i=m.findIndex(v=>!v), a=t[i], b=t[(i+1)%3], d=t[(i+2)%3], e=m[(i+1)%3], f=m[(i+2)%3]; O.push([a,b,e],[a,e,f],[f,e,d]); } }
    Q=O; if(!cut) break; }
  Q=Q.filter(t=>t.some(v=>v[2]>C.z[0]+0.004)&&t.every(v=>v[2]<C.z[1]+0.02)); for(const t of Q) for(const v of t) if(v[2]<C.z[0]) v[2]=C.z[0];   // (its upper edge straight)
  Q=Q.filter(t=>t.some(v=>H(v)>0)); const P=[], N=[], U=[], I=[], had=new Map();
  for(const t of Q) for(const v of t){ const key=v.map(q=>q.toFixed(4)).join(); let i=had.get(key); if(i===undefined){ i=P.length/3; had.set(key,i); const e=0.004, h=H(v), gx=(H([v[0]+e,0,v[2]])-H([v[0]-e,0,v[2]]))/(2*e), gz=(H([v[0],0,v[2]+e])-H([v[0],0,v[2]-e]))/(2*e), y=Math.max(0.3,v[6]), nx=v[5]/y-gx, nz=v[7]/y-gz, l=127/Math.hypot(nx,1,nz); P.push(v[0],v[1]+h,v[2]); N.push(nx*l,l,nz*l,v[8]); U.push(v[3],v[4]); } I.push(i); }
  out.p=new Float32Array(P); out.nk=new Int8Array(N); out.uv=new Float32Array(U); out.ix=new Uint16Array(I); return out; }
// the quilt over whoever sleeps in a home you can see into
function furnCover(h,l){ const m=h.abed; if(!m||l>1) return; if(m.pose!=='sleep'||m.poseH!==h||m.dead){ h.abed=null; return; }
  if(!h._cv){ const b=homeFurn(h).find(p=>p.L===0&&(p.k==='bed'||p.k==='gbed')); if(!b) return; h._cv={k:b.k==='bed'?'cover':'gcover',L:0,x:b.x,y:b.y,z:b.z,ry:b.ry,s:b.s,c:b.c}; }
  furnM(h,h._cv); furnTint(h,h._cv); FURN.q[h._cv.k].push(h._cv); }
function bedRig(R,on){ if(!R.legL||!R.torso||!!R.abed===on) return; R.abed=on; const s=R.g.scale.x, k=on?1/1024:1, r=R.inner.scale.x/k;
  R.inner.scale.setScalar(k); R.torso.scale.setScalar(1/k); R.torso.position.multiplyScalar(r); { const d=on?-0.4:0.4; R.inner.position.z+=d; R.torso.position.z-=on?d/k:d; } for(const b of [R.foreL,R.foreR,R.cape,R.hat,R.load]) if(b) b.scale.setScalar(k); R.g.scale.z=on?s*0.8:s; R.head.scale.z=on?1.25:1; }
const BED_TILT=0.13;   // (the head higher than the hips by the pillow)

// ---- the hearth: a recess in the stone, black with soot, logs over embers on a bed of ash, and the living flames of parts/fire.js
// for your own home and for those whose hearth you can see through the door ----
const HEARTH=(()=>{ const mk=(F)=>{ const P=[], N=[], I=[]; for(const [q,n] of F){ const b=P.length/3; for(const v of q) P.push(...v); for(let i=0;i<4;i++) N.push(...n); I.push(b,b+1,b+2,b,b+2,b+3); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setIndex(I); return g; };
  const X=0.72, Y=1.1, z0=0.24, z1=0.82, x=0.66, y=0.93, c=0.36;
  return {stone:mk([[[[-X,0,z0],[-X,0,z1],[-X,Y,z1],[-X,Y,z0]],[-1,0,0]],[[[X,0,z1],[X,0,z0],[X,Y,z0],[X,Y,z1]],[1,0,0]],[[[-X,Y,z1],[X,Y,z1],[X,Y,z0],[-X,Y,z0]],[0,1,0]]]),
    soot:mk([[[[-x,0,c],[x,0,c],[x,y,c],[-x,y,c]],[0,0,1]],[[[-x,0,z1],[-x,0,c],[-x,y,c],[-x,y,z1]],[1,0,0]],[[[x,0,c],[x,0,z1],[x,y,z1],[x,y,c]],[-1,0,0]],[[[-x,y,c],[x,y,c],[x,y,z1],[-x,y,z1]],[0,-1,0]]])}; })();
// its parts, over the house's foot: (hx: the middle of the hearth, fz: the back wall's line)
function hearthParts(B,put,hx,fz,pot){
  const box=CGEO.box, cyl=CGEO.cyl, y=FLOOR_TOP(), Q=Math.PI/2; PSURF=1; put(B,HEARTH.stone,hx,0,fz,0,1,1,1,'#7d786f'); PSURF=0; put(B,HEARTH.soot,hx,0,fz,0,1,1,1,'#2b2420');
  PSURF=1; put(B,box,hx,y+0.015,fz+0.6,0,1.3,0.03,0.46,'#4a443e'); put(B,CGEO.ball,hx,y+0.015,fz+0.6,0,0.5,0.06,0.19,'#59534c'); PSURF=8;
  for(const [x,z,q,a] of [[-0.27,0.71,0.06,0.4],[-0.12,0.62,0.075,1.1],[0.05,0.60,0.09,0.2],[0.13,0.72,0.05,0.7],[0.24,0.60,0.07,0.8],[-0.22,0.55,0.07,0.9]]) put(B,box,hx+x,y+0.06,fz+z,a,q,q*0.8,q,q>0.065?'#ff7a2c':'#d8481a'); PSURF=2.25;
  for(const [x,h,z,a,l,q] of [[-0.03,0.115,0.51,0.06,0.78,0.066],[0.04,0.11,0.70,-0.1,0.70,0.06],[0.02,0.225,0.60,0.42,0.62,0.056]]) put(B,cyl,hx+x,y+h,fz+z,Q+a,q,l,q,'#4a3728',0,Q);
  PSURF=0; if(pot){ put(B,CGEO.pot,hx+0.17,y+0.40,fz+0.68,0,0.27,0.22,0.27,'#2c2c30'); put(B,box,hx+0.17,y+0.71,fz+0.68,0,0.012,0.2,0.012,'#2c2c30'); }
  PSURF=undefined; }
const HFIRE={h:[],m:null,t:0,S:0.62};
function hearthFires(dt){ const F=HFIRE; if(!F.m) F.m=[0,1,2,3].map(()=>[FLAME.outer,FLAME.inner].map((mt,k)=>{ const m=new THREE.Mesh(G.flame,mt); m.visible=false; m.renderOrder=k+1; scene.add(m); return m; }));
  F.t+=dt||0; for(let i=0;i<4;i++){ const h=F.h[i], M=F.m[i]; if(!h){ if(M[0].visible) M[0].visible=M[1].visible=false; continue; }
    const p=rotL(h.x,h.z,h.ry,hearthX(h)-0.05,-h.d/2+0.6), y=h.y+FLOOR_TOP()+0.09, k=0.94+Math.sin(F.t*13+h.x)*0.07; for(let j=0;j<2;j++){ const a=F.S*(j?0.56:1)*k, m=M[j]; m.scale.set(a,a*1.06,a); m.position.set(p[0],y+0.45*a*1.06,p[1]); m.visible=true; } } }
// ---- the chest you open at home ----
// its lid turns back on its hinge as you take from it, and is shut again once you leave
const HOMEB={h:null,lid:null,open:null,ot:0};
function homeBoxTick(dt){
  const h=player.inHouse&&player.inHouse.kind==='house'?player.inHouse:null; if(h!==HOMEB.h){ if(HOMEB.lid&&HOMEB.lid.open){ HOMEB.lid.open=0; FURN.dirty=true; } HOMEB.h=h; HOMEB.open=null; HOMEB.ot=0; const c=h&&homeFurn(h).find(p=>p.lid); HOMEB.lid=c?c.lid:null; }
  if(HOMEB.lid&&HOMEB.ot>0&&HOMEB.ot<0.6&&HOMEB.open&&HOMEB.open.kind==='chest'){ HOMEB.ot+=dt; HOMEB.lid.open=LID_OPEN*(1-Math.pow(1-Math.min(1,HOMEB.ot/0.4),3)); FURN.dirty=true; }
}
