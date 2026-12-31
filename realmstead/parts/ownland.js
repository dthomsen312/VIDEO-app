// ================= the land round your own Town Square stays open (edits225) =================
// (the owner, 31 December: "I don't like the way that the markets are positioned ... They shouldn't just be random stands next to the fire, period. They should be
// things that somebody can buy that will be added to their land wherever they place them ... a player should be able to add or construct their city or town or
// buildings however they want") A fire that a player raised to a Town Square grew a whole town of its own round it: streets, some seventy homes, stands and a wall of
// its own, on ground levelled for it. What was left of the land was a ring a dozen metres deep. Now it grows none. The ground, the trees and the space stay as they
// are; the land is yours out to ninety metres and further with each greater fire (OWL_R), as wide while the fire burns at all; the realm's wall stands at its edge.
// What stood on the grown town's square is yours to buy and set down (OWK), your market is a trading post, the bank is a building. A fire that is so is marked (t.open),
// saved and told to friends with it. Towns that grew in older worlds stay, and grow on (t.city); so do those of the realms the game rules.
// (OWL.all: open in the tests' pages too, which keep the old way of building for all else: AIM.near)
const OWL={on:true,all:false}, owlOn=()=>OWL.on&&(OWL.all||!AIM.near);
const OWL_R=[0,0,0,92,104,116,126,134,140];
// how far such a fire's land reaches: by its stage, ending twenty metres before a town, though never nearer than any fire of its stage reaches
function owlR(t){ let r=OWL_R[Math.min(t.tier,8)]||0; for(const c of CITIES) r=Math.min(r,Math.hypot(c.x-t.x,c.z-t.z)-c.R-20); return Math.round(Math.max(r,TIERS[t.tier].radius)); }
// how far any fire's own ground reaches (its neighbourhood, for all that asks: attackers, the people who defend it, what falls with it)
const owlReach=t=>t.open&&!t.city?Math.max(TIERS[t.tier].radius,t.r||0):TIERS[t.tier].radius;
// what its land will be one stage up, for the card (from, to)
const owlNext=t=>{ const at=n=>{ const o={tier:n,x:t.x,z:t.z}; return n>=3&&(t.open||owlOn()&&!t.city)?owlR(o):TIERS[n].radius; }; return [t.city?Math.round(t.r):at(t.tier),t.city?Math.round(Math.max(t.r,TIERS[t.tier+1].radius)):at(t.tier+1)]; };
function owlOpen(t,friend){ const first=!t.open; t.open=1; updateClaim(t,true); wallsFor=-1; OWNT.v=-1; if(first&&friend) noteFac(t.fac,'Room to build a town of your own',facById[t.fac].color,true); }
// a player's Town Square without a town, from an older world or taken from another realm: its land opens too
function owlMark(t){ if(!t.open&&!t.city&&t.tier>=3&&t.fac&&!net.guest()&&owlOn()&&humanRealm(facById[t.fac])) owlOpen(t); }

// ---- the square at the fire itself ---- (its well was a tub under a pointed hat, its benches were planks on two blocks, one of them stood in the well)
// where something of the square may stand: at an angle and so far from the fire, or the nearest place beside it that no building and nothing else of it takes
function owlSpot(t,L,a,d,r){ for(let k=0;k<25;k++){ const q=a+(k&1?1:-1)*Math.ceil(k/2)*0.26, x=t.x+Math.cos(q)*d, z=t.z+Math.sin(q)*d; if(L.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+r)) continue; if(structs.some(s=>{ if(s===t||Math.abs(s.x-x)>16||Math.abs(s.z-z)>16) return false; const R=setRect(s); return !!R&&rectsMeet([x,z,q,r,r],R,0); })) continue; L.push([x,z,r]); return [Math.cos(q)*d,Math.sin(q)*d]; } return null; }
// the towns' own well, that one looks down into and drinks from, and their benches, each on the ground at its place; all of it holds you. dw, db: how far off they stand; P0, C0: the fire's own stone and what holds you of it
function owlSquare(t,g,gy,gLo,gHi,dw,db,P0,C0){
  const P=P0||[], C=C0||[{x:t.x,z:t.z,post:true,pr:TIERS[3].col,br:3}], S=[], L=[], put=(B,G,x,y,z,r,sx,sy,sz,c)=>{ const m=TRS(x,y,z,r,sx,sy,sz); if(B) m.premultiply(B); P.push({g:G,m,c,surf:PSURF}); }, p0=PSURF;
  const w=owlSpot(t,L,-0.5713,dw,1.25); t.well=null; if(w){ const [x,z]=w, lo=gLo(x,z,1.2), hi=gHi(x,z,1.0), y=hi+0.1; wellParts(TRS(x,y,z,0,1,1,1),put); PSURF=STONE_S; if(y-lo>0.14) put(null,CGEO.cyl,x,(lo-0.12+y+0.015)/2,z,0,1.34,y+0.015-lo+0.12,1.34,'#8d867a');   // (on a slope: a kerb of stone under it, down to the low side)
    t.well={x:t.x+x,y:t.y+y,z:t.z+z}; C.push({x:t.x+x,z:t.z+z,post:true,pr:1.25,br:3}); S.push({kind:'well',x:t.x+x,z:t.z+z,y:t.y+y,s:t}); }
  for(let i=0;i<3;i++){ const q=owlSpot(t,L,i*1.571+1.0,db,0.6); if(!q) continue; const [x,z]=q, a=Math.atan2(z,x), r=-a+Math.PI/2, c=Math.cos(r), n=Math.sin(r), u=gy(x-c*0.72,z+n*0.72), v=gy(x+c*0.72,z-n*0.72), k=clamp(Math.atan2(v-u,1.44),-0.35,0.35), y=(u+v)/2+0.1; PSURF=2; put(TRS(x,y,z,r,1,1,1).multiply(new THREE.Matrix4().makeRotationZ(k)),YD.bench(),0,0,0,0,1,1,1,YC.elm);
    C.push({x:t.x+x,z:t.z+z,rot:r,hx:0.92,hz:0.2,br:2.2,house:true,hi:t.y+y+0.5}); S.push({kind:'seat',x:t.x+x,z:t.z+z,y:t.y+y,face:Math.atan2(-x,-z),two:true,s:t}); }
  PSURF=p0; const m=new THREE.Mesh(mergeIdx(P),cityMat); m.customDepthMaterial=cityDepthMat; m.castShadow=m.receiveShadow=true; g.add(m); t._sq=[C,S,L]; }
// ---- the great fire, from the City Center on ---- (on a grown town a castle bore it; without one it was a ring of pillars on three slabs, and a stage later four blocks on one another)
// a round place with the well, the benches and the lamps of the square; steps, as many more as the ground falls away; on them a carved pier with the realm's cloths on it, higher with each stage, that bears the bowl
const OWP=11.2, owlPave=t=>t.open&&!t.city&&t.tier>=4?OWP+0.1:FIRE_PAVE[Math.min(t.tier|0,5)];
function owlFire(t,g,gy,gLo,gHi,lampPost,flag,pave,pave2){
  const big=t.tier>=5, K=casKit(), n=44, W2=Math.PI*2, r0=big?3.9:3.2, Rm=6.7, hi=r=>Math.max(0,gHi(0,0,r),gHi(0,0,r*0.55)), lo=r=>Math.min(gLo(0,0,r),gLo(0,0,r*0.55));
  // how many steps, how high, how deep: as stately as the fall of the ground across it allows, so that one steps onto the lowest from the low side too
  let hs, ds, m, N, T; for(const q of [[0.2,0.46,big?5:4],[0.2,0.46,big?4:3],[0.2,0.46,big?3:2],[0.2,0.46,2],[0.2,0.38,2],[0.24,0.36,2],[0.28,0.34,2],[0.3,0.32,1]]){ [hs,ds,m]=q; N=Math.floor((Rm-r0)/ds+0.001)+1; T=hi(r0+(m-1)*ds)+0.1+hs*m; if(T-hs*(N-1)<=lo(r0+(N-1)*ds)+0.3) break; }
  const F={w:'#a39c8f',d:'#bcb3a3',f:'#857e73',p:'#928b7f',q:'#9b9487'}, C=[], St=[], turn=(L,k)=>K.turn(0,0,L.map(([r,y])=>[r,T+y]),k||n);
  g.add(drapeOct(gy,0,OWP-0.55,0.1,pave)); g.add(drapeOct(gy,OWP-0.55,OWP,0.05,pave2));
  for(let i=0;i<N;i++){ const r=r0+i*ds, y=T-i*hs; if(i>=m&&y<lo(r)+0.12) break; St.push([r,y]); }
  St.forEach(([r,y],i)=>{ const yb=i+1<St.length?y-hs-0.03:Math.min(y-hs,gLo(0,0,r)-0.1); K.ink(i&1?F.q:F.p,1); K.turn(0,0,[[r,yb],[r,y-0.04],[r-0.012,y-0.012],[r-0.04,y]],n); K.disc(0,0,r-0.04,y,true,n,i?St[i-1][0]-0.03:0.8); C.push({x:t.x,z:t.z,post:true,pr:r,hi:t.y+y,walk:true,br:r+1.6}); });
  // small pillars standing round it
  const ring=(k,rr,r,y0,y1)=>{ K.ink(F.d,1); for(let i=0;i<k;i++){ const a=(i+0.5)/k*W2; K.turn(Math.cos(a)*rr,Math.sin(a)*rr,[[r*1.55,T+y0],[r*1.55,T+y0+r*0.7],[r,T+y0+r*1.5],[r,T+y1-r*1.7],[r*1.6,T+y1-r*0.6],[r*1.6,T+y1]],10); } };
  let top, rim, heap;
  if(!big){
    K.ink(F.d,1); turn([[1.7,0],[1.7,0.16],[1.62,0.22],[1.5,0.24],[1.42,0.36],[1.2,0.45],[1.02,0.5]]); K.ink(F.w,1); turn([[0.95,0.48],[0.95,1.34]]); ring(8,1.0,0.1,0.49,1.33);
    K.ink(F.d,1); turn([[0.95,1.3],[1.12,1.33],[1.16,1.42],[1.16,1.5],[1.02,1.57],[1.14,1.67],[1.5,1.87],[1.72,2.05],[1.84,2.21],[1.84,2.31],[1.7,2.33]]); top=T+2.3; rim=1.73; C.push({x:t.x,z:t.z,post:true,pr:1.5,br:3.4}); }
  else { const H=7+0.45*Math.min(t.tier-5,12), r1=2.1, r2=1.42, rb=r1-0.2, a=0.5, y0=T+0.74, ys=T+1.5, R=0.64, o=u=>Math.sqrt(Math.max(0.01,r1*r1-u*u)), ib=u=>Math.sqrt(Math.max(0.01,rb*rb-u*u))-0.012, ops=[];
    K.ink(F.d,1); turn([[2.75,0],[2.75,0.2],[2.66,0.27],[2.5,0.3],[2.4,0.44],[2.22,0.53],[r1,0.6]]);
    // its foot, eight blind arches between the pillars
    for(let i=0;i<8;i++){ const q=i/8*W2, L=casRim(a,y0,ys,R,5).slice(1,-1), E=casWay(0,0,q,0,1); ops.push({U:L.map(p=>q+Math.asin(p[0]/r1)),S:L.map(()=>y0),T:L.map(p=>p[1])});
      K.ink(F.d,1); casTrim(K,E,0,[[a+0.13,y0,ys,R+0.13,o],[a+0.13,y0,ys,R+0.13,u=>o(u)+0.045],[a,y0,ys,R,u=>o(u)+0.045],[a,y0,ys,R,ib]],5); K.quad(E.P(-a,y0,o(a)+0.045),E.P(a,y0,o(a)+0.045),E.P(a,y0,ib(a)),E.P(-a,y0,ib(a)),[0,1,0]); }
    K.ink(F.w,1); casFace(K,casRound(0,0,r1,1),-W2/16,W2*15/16,T+0.58,T+2.52,ops,{su:W2/n}); K.ink(F.f,1); turn([[rb,0.6],[rb,2.4]]); ring(8,r1+0.02,0.14,0.58,2.5);
    K.ink(F.d,1); turn([[r1,2.48],[r1+0.2,2.56],[r1+0.28,2.68],[r1+0.28,2.8],[r1+0.1,2.88],[r2+0.16,3.3],[r2,3.4]]);
    // its shaft in courses, the bowl over it
    K.ink(F.w,1); turn([[r2,3.36],[r2,H+0.02]]); const k=Math.max(1,Math.round((H-3.4)/2.5)); K.ink(F.d,1); for(let i=1;i<k;i++){ const y=3.4+(H-3.4)*i/k; turn([[r2,y-0.1],[r2+0.09,y-0.03],[r2+0.09,y+0.06],[r2,y+0.15]]); } ring(8,r2+0.01,0.1,3.4,H-0.02);
    K.ink(F.d,1); turn([[r2,H-0.04],[r2+0.2,H+0.04],[r2+0.26,H+0.16],[r2+0.26,H+0.27],[r2+0.1,H+0.35],[1.78,H+0.52],[2.18,H+0.84],[2.42,H+1.1],[2.55,H+1.34],[2.55,H+1.47],[2.36,H+1.5]]); top=T+H+1.46; rim=2.4; C.push({x:t.x,z:t.z,post:true,pr:2.55,br:4.4}); }
  K.ink('#3a3632',STONE_S); K.disc(0,0,rim*0.99,top-0.05,true,24);
  const P=K.parts(), p0=PSURF, put=(B,G,x,y,z,r,sx,sy,sz,c)=>{ const M=TRS(x,y,z,r,sx,sy,sz); M.premultiply(B); P.push({g:G,m:M,c,surf:PSURF}); };
  if(big&&t.fac){ const H=top-T-1.46, fc=facById[t.fac].color, [dc,dk]=bannerDev(fc), l=Math.round(Math.min(3.4,H-4.2)*5)/5; for(let i=0;i<4;i++){ const B=TRS(0,0,0,i*Math.PI/2,1,1,1), y=T+H-0.35, z=1.42+0.24; PSURF=2; put(B,bannerRod(1.2),0,y,z,0,1,1,1,'#4f4031'); PSURF=CLOTH_S; for(const d of [0,1]) put(B,wallBanner(1.2,l,dk,d),0,y,z,0,1,1,1,d?dc:fc); } PSURF=p0; }
  owlSquare(t,g,gy,gLo,gHi,8.7,8.3,P,C); const L=t._sq[2]; for(let i=0;i<4;i++){ const q=owlSpot(t,L,i*1.571+0.4,9.5,0.3); if(q) lampPost(q[0],q[1]); } for(let i=0;i<4;i++){ const q=owlSpot(t,L,i*1.571+1.185,10,0.15); if(q) flag(q[0],0,q[1],big?6:5.6,big?1.5:1.3,1); }
  return {top,heap:[PILE_K[big?5:4],PILE_HK[big?5:4],top+0.005,null],rim}; }
// after the fire is made: what holds you there and what one does there. Without a square of its own, none of it is left over
function owlMade(t){ const q=t._sq; t._sq=null; if(q){ t.cols=q[0]; t.stations=q[1]; if(t.tier>=4) t.big=160; t.mini={houses:[],stalls:[],outsk:[],well:t.well}; } else if(t.well){ t.well=null; t.mini=null; } else return; MINI.ver=-1; WELLV.t=0;
  // (no flower or fern stands on its paving)
  if(q&&t._dk!==t.tier){ t._dk=t.tier; const R=owlPave(t); for(const c of chunks.values()) if((c.decor||dJob&&dJob.c===c)&&Math.abs((c.cx+0.5)*CHUNK-t.x)<CHUNK/2+R&&Math.abs((c.cz+0.5)*CHUNK-t.z)<CHUNK/2+R) disposeDecor(c); } }
// every well there is, for the water in them and whoever leans over one
function owlWells(){ const L=[]; for(const c of CITIES) if(c.mesh&&!c.bare) L.push(c.well,c.bwell); for(const t of towers) if(t.well) L.push(t.well); return L; }
const owlWell=by=>{ for(const t of towers) if(t.well&&by(t.well)) return t.well; return null; };

// ---- what stood on a grown town's square, to buy and set down ----
const OWK={t_board:{kind:'board',n:'Notice board',w:3.0,d:1.1,cost:{wood:14,planks:4},v:'Work',say:'Work from your people and your neighbours, paid in coins'},
  t_coach:{kind:'coach',n:'Coach stand',w:2.7,d:1.5,cost:{wood:24,iron:4},v:'Horses, the coach',say:'Hire or buy a horse, and the coach to every town you know'},
  t_guild:{kind:'guild',n:'Guild table',w:3.1,d:1.2,cost:{wood:20,coins:30},v:'Rank, lessons',say:'Your rank, lessons and workers for hire'}};
for(const [id,q] of Object.entries(OWK)){
  const it={id,name:q.n,cost:q.cost,desc:q.say+'.',tier:3}; Object.defineProperty(it.cost,'firm',{value:1}); TOWNB.push(it); ALLB.push(it);
  STRUCT[id]={name:q.n,hp:160}; BSIZE[id]=[q.w,q.d]; WGIVE[id]=()=>q.v; ICONS[id]=cic(q.kind); SET_TELLS[id]=q.say; BUILT[id]=(s,K)=>{ s.spots=[]; owlStand(s,K,q.kind,0,0); }; }
WSEC.town.unshift(['Square',Object.keys(OWK)]);
// one of them as it stands on a town's square (squareParts, squareSet, squareHold), on the ground at its own place. Its spot is what a town's stand is to all that asks
// for one: who stands beside it, what lies on it, what E opens there
function owlStand(s,K,kind,x,z){
  const [w,d]=SQROOM[kind], P=[]; let lo=1e9, hi=-1e9; for(const a of [-1,0,1]) for(const b of [-1,0,1]){ const g=K.gy(x+a*(w-0.2),z+b*(d-0.1)); lo=Math.min(lo,g); hi=Math.max(hi,g); } const y=lo+Math.min(0.32,hi-lo); K.thing();   // (their feet go down a third of a metre)
  if(kind==='guild') guildProp(P,{x,y,z,face:0}); else for(const [g,c,surf,x1,y1,z1,ry,q] of squareParts({kind,x:0,y:0,z:0,face:0,bell:0},K.fc)){ const X=Array.isArray(x1)?x1[0]:x1||0, k=Array.isArray(x1)?x1[1]:1, [a,b,e]=q||[k,k,k]; P.push({g,c,surf,m:TRS(x+X,y+(y1||0),z+(z1||0),ry||0,a,b,e)}); }
  const p0=PSURF; for(const q of P){ PSURF=q.surf; K.put(q.m,q.g,0,0,0,0,1,1,1,q.c); } PSURF=p0; if(s._ghost) return;
  const p=K.W(x,z), o={kind,x:p[0],y:s.y+y,z:p[1],face:s.ry,ry:s.ry,bell:0,s}; s.spots.push(o); OWNT.v=-1; for(const [hx,hz,dz,h] of SQHOLD[kind]) K.col(x,z+dz,hx,hz,0,y-0.6,y+h);
  if(kind!=='board'&&kind!=='guild') K.mini.outsk.push({t:'sacks',x:o.x,z:o.z,ry:o.ry,_gf:{x:o.x,y:o.y,z:o.z,ry:o.ry},_go:squareSet(o)});
  K.station(kind,x,z,y,{spot:o}); const q=K.st[K.st.length-1]; Object.defineProperty(q,'city',{configurable:true,get:()=>owlTown(s)}); if(kind==='guild') q.aim={x:o.x,z:o.z,y0:o.y,y1:o.y+1.15,hx:1.08,hz:0.44,ry:o.face}; }
// whose page a stand of yours opens: beside a town that grew in an older world, that town's (one place has one price); else your own
function owlTown(s){ const c=setTown(s); return c&&c.t.city||c; }
// what stands for a town's square in one of your own: its stands and trading posts
const owlPub=s=>!!OWK[s.type]||s.type==='market'&&!!(s.fac&&facById[s.fac]&&humanRealm(facById[s.fac]));
// the nearest of yours of a kind, for the path and the coach
const owlNear=kind=>{ let b=null, bd=1e9; if(player&&player.fac) for(const c of ownTowns()) if(c.t.fac===player.fac) for(const o of c.townSpots) if(o.kind===kind){ const d=Math.hypot(o.x-player.x,o.z-player.z); if(d<bd){ bd=d; b=o; } } return b; };
const owlHave=(kind,not)=>ownTowns().filter(c=>c!==not&&!c.t.city&&player.fac&&c.t.fac===player.fac&&c.townSpots.some(o=>o.kind===kind));
// why another building may not stand here for a stand's sake: people stand before it
function owlBars(id,x,z,ry,R){ const F=(x,z,f,w,d)=>[x+Math.sin(f)*(d/2+0.65),z+Math.cos(f)*(d/2+0.65),f,w/2,0.65], me=OWK[id]?F(x,z,ry,OWK[id].w,OWK[id].d):null;
  for(const s of structs){ const q=OWK[s.type]; if(!q&&!me||Math.abs(s.x-x)>24||Math.abs(s.z-z)>24) continue; if(q&&rectsMeet(R,F(s.x,s.z,s.ry||0,q.w,q.d),0)) return 'Keep the front of it clear'; const r=me&&setRect(s); if(r&&rectsMeet(me,r,0)) return 'Its front needs room'; } return ''; }
// a town by its number: those of the land as ever, your own ones below nothing (their fire's)
const cityBy=i=>+i<=-2?(ownTowns(),OWNT.of.get(-2-i))||null:CITIES[i];

