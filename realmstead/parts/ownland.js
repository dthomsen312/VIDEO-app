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
// the towns' own well, that one looks down into and drinks from, and their benches, each on the ground at its place; all of it holds you
function owlSquare(t,g,gy,gLo,gHi){
  const P=[], C=[{x:t.x,z:t.z,post:true,pr:TIERS[3].col,br:3}], S=[], put=(B,G,x,y,z,r,sx,sy,sz,c)=>{ const m=TRS(x,y,z,r,sx,sy,sz); if(B) m.premultiply(B); P.push({g:G,m,c,surf:PSURF}); }, p0=PSURF;
  { const x=4.2, z=-2.7, lo=gLo(x,z,1.2), hi=gHi(x,z,1.0), y=hi+0.1; wellParts(TRS(x,y,z,0,1,1,1),put); PSURF=STONE_S; if(y-lo>0.14) put(null,CGEO.cyl,x,(lo-0.12+y+0.015)/2,z,0,1.34,y+0.015-lo+0.12,1.34,'#8d867a');   // (on a slope: a kerb of stone under it, down to the low side)
    t.well={x:t.x+x,y:t.y+y,z:t.z+z}; C.push({x:t.x+x,z:t.z+z,post:true,pr:1.25,br:3}); S.push({kind:'well',x:t.x+x,z:t.z+z,y:t.y+y,s:t}); }
  for(let i=0;i<3;i++){ const a=i*1.571+1.0, x=Math.cos(a)*4.4, z=Math.sin(a)*4.4, r=-a+Math.PI/2, c=Math.cos(r), n=Math.sin(r), u=gy(x-c*0.72,z+n*0.72), v=gy(x+c*0.72,z-n*0.72), k=clamp(Math.atan2(v-u,1.44),-0.35,0.35), y=(u+v)/2+0.1; PSURF=2; put(TRS(x,y,z,r,1,1,1).multiply(new THREE.Matrix4().makeRotationZ(k)),YD.bench(),0,0,0,0,1,1,1,YC.elm);
    C.push({x:t.x+x,z:t.z+z,rot:r,hx:0.92,hz:0.2,br:2.2,house:true,hi:t.y+y+0.5}); S.push({kind:'seat',x:t.x+x,z:t.z+z,y:t.y+y,face:Math.atan2(-x,-z),two:true,s:t}); }
  PSURF=p0; const m=new THREE.Mesh(mergeIdx(P),cityMat); m.customDepthMaterial=cityDepthMat; m.castShadow=m.receiveShadow=true; g.add(m); t._sq=[C,S]; }
// after the fire is made: what holds you there and what one does there. Without a square of its own, none of it is left over
function owlMade(t){ const q=t._sq; t._sq=null; if(q){ t.cols=q[0]; t.stations=q[1]; t.mini={houses:[],stalls:[],outsk:[],well:t.well}; } else if(t.well){ t.well=null; t.mini=null; } else return; MINI.ver=-1; WELLV.t=0; }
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

