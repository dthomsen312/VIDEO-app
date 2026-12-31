// ================= a town of your own: shops you buy and set down (edits221) =================
// (the owner, 31 December: "They should be things that somebody can buy that will be added to their land wherever they place them ... a player
// should be able to add or construct their city or town or buildings however they want") The build wheel's page "Town" sells the towns' trades,
// each a real house of the towns' own kind (houseParts, its counter, workshop, sign and furniture). It stands before you as it will be, where you
// look, its door toward you; the mouse wheel turns it; one click pays and it stands. From then on it is a shop like any you hold in a realm's town:
// till, stock, sizes, a trader by day, customers. Its key is its place, as theirs (`shopKey`), so the world's list of shops, what is saved and what
// friends are told stay as they were. Any number may stand on your own land; one after another of the same trade beside a fire takes less.
// Later parts: raising by builders, moving and taking down (docs/owntown.md)

// trade: [wide, deep, how its walls are made, storeys, the fire it needs, timber, stone, more goods, wall, beams, roof, shutters]
const SETD={}, SET_KIND={
  butcher:[6.8,8.6,'timber',1,2,40,14,{},'#d9c7a4','#4a3828','#8a4532','#6b4f37'],
  grocer:[6.4,8.4,'plain',1,2,36,12,{},'#c9b993','#5a4434','#7b6a4c','#5a7a4a'],
  fishmonger:[6.4,8.2,'timber',1,2,36,12,{},'#bcc3bd','#46392d','#5d6a72','#3a5a7a'],
  pieshop:[6.6,8.6,'stone',1,2,32,26,{},'#a39e94','#4a3a2c','#9a5138','#7a3a2a'],
  miller:[7.0,9.0,'stone',1,2,36,30,{},'#b0aa9e','#5a4434','#8f7f66','#8a6a3a'],
  weaver:[6.8,9.0,'timber',1,2,42,12,{},'#ddd0b4','#50402f','#6f7566','#4a6a7a'],
  cobbler:[6.2,8.2,'plain',1,2,36,10,{},'#c2a986','#4a3a2c','#8b5c40','#6b4f37'],
  stable:[7.2,9.0,'timber',1,2,46,12,{},'#c8ae83','#4f3c2a','#75604a','#7a3a2a'],
  carpenter:[7.0,9.2,'timber',1,2,50,10,{},'#d3bd93','#6a4c33','#7e7b77','#8a6a3a'],
  cooper:[6.8,8.8,'plain',1,2,44,12,{},'#cdb68d','#5a4434','#85714f','#5a7a4a'],
  potter:[6.6,8.6,'stone',1,2,32,26,{clay:6},'#b59f88','#5a4434','#a65f40','#6b4f37'],
  chandler:[6.4,8.4,'plain',1,2,36,12,{},'#d8c8a2','#4a3a2c','#6f6c69','#8a6a3a'],
  barber:[6.4,8.6,'timber',1,2,38,12,{},'#e0d6c0','#5b3a30','#7e5148','#7a3a2a'],
  tailor:[6.6,8.8,'timber',1,3,44,16,{fiber:6},'#dccfb0','#443629','#65504a','#5a3a5a'],
  smith:[7.4,9.2,'stone',1,3,40,36,{iron:8},'#8f8a80','#3e3226','#6f6c69','#4a3a2c'],
  apothecary:[6.6,8.8,'timber',1,3,44,18,{},'#cfd0b6','#4b4a34','#5f7058','#4a7a5a'],
  tavern:[8.4,9.6,'timber',2,3,90,40,{planks:12},'#dcc79c','#4a3424','#8e4a34','#5a7a4a'],
  jeweller:[6.8,9.0,'stone',1,4,46,46,{planks:8},'#bdb5a4','#3e3226','#50586a','#7a5a2a']};
// the wheel's page: what stands under which head, the cheapest first
const TOWNB=[], TOWN_SEC=[['Food',['pieshop','grocer','fishmonger','miller','butcher','tavern']],['Cloth',['cobbler','weaver','stable','tailor']],['Crafts',['cooper','potter','carpenter','chandler','smith','jeweller']],['Care',['barber','apothecary']]];
const SET_TELLS={pieshop:'Hot pies to buy, and flour or cooked meat of yours sells here',grocer:'Sells the vegetables, fruit, eggs and milk of your farms',fishmonger:'Sells your fish',miller:'Sells your grain as flour',butcher:'Sells the meat of your farms and hunts',tavern:'Two floors: a bar below, rooms for the night above',
  cobbler:'Boots and shoes; sells your flax',weaver:'Blankets; sells your flax',stable:'Saddles and tack; sells your grain',tailor:'Warm cloaks; sells your flax',cooper:'Casks and buckets; sells your planks and wood',potter:'Jars and bowls; sells your bricks and clay',carpenter:'Furniture; sells your planks and wood',chandler:'Candles; sells your coal',smith:'An anvil of your own, and your steel and iron sold',jeweller:'Sells your gold and silver',
  barber:'Dresses wounds',apothecary:'Healing draughts; sells your mushrooms and berries'};
for(const [k,q] of Object.entries(SET_KIND)){
  const id='s_'+k, [w,d,style,fl,tier,wood,stone,more,wallC,beamC,roofC,shutC]=q;
  SETD[id]={id,shop:k,w,d,tier,o:Object.assign({w,d,style,fl,shop:k,doorX:w/2-1.1,wallC,beamC,roofC,shutC},fl>1?{flowers:true,flowerC:'#c0455a'}:{})};
  const it={id,name:SHOP_NAME[k],cost:Object.assign({wood,stone},more,{coins:SHOP_WORTH[k]}),desc:SET_TELLS[k]+'.',tier}; Object.defineProperty(it.cost,'firm',{value:1}); TOWNB.push(it); ALLB.push(it);   // (firm: a builder's skill saves timber and stone, not coins)
  STRUCT[id]={name:SHOP_NAME[k],hp:fl>1?620:420}; BSIZE[id]=[w,d]; DISTRICT_TYPES.add(id);
  WGIVE[id]=()=>'+'+Math.round(3.2*Math.pow(SHOP_WORTH[k],0.6))+' <small>coins a day</small>';
  Object.defineProperty(ICONS,id,{configurable:true,enumerable:true,get:()=>{ const c=player&&player.fac&&facById[player.fac]; return shopPic(1,c?c.color:PLAYER_DEF.color,false); }});
  BUILT[id]=(s,K)=>setShop(s,K,SETD[id]);
}
WSEC.town=TOWN_SEC.map(([n,L])=>[n,L.map(k=>'s_'+k)]); WNAME.town='Town';
const SET_SAY={pieshop:'cookshop',grocer:'greengrocer’s',fishmonger:'fishmonger’s',miller:'miller’s',butcher:'butcher’s',tavern:'tavern',cobbler:'cobbler’s',weaver:'weaver’s',stable:'saddler’s',tailor:'tailor’s',cooper:'cooper’s',potter:'potter’s',carpenter:'carpenter’s',chandler:'chandler’s',smith:'smithy',jeweller:'goldsmith’s',barber:'barber-surgeon’s',apothecary:'apothecary'};
const FIRE_AT=['Torch','Campfire','Hearth','Town Square','City Centre'];

// ---- the house itself ----
// its record is a town home's; its own things by the wall
function setShop(s,K,D){
  const h=K.house(0,0,0,Object.assign({},D.o)); if(s._ghost) return; OWNT.v=-1;
  for(const q of cityStations({houses:[h],stalls:[],outsk:[],townSpots:[],well:null,x:s.x,z:s.z})){ q.s=s; if(q.kind==='shop'||q.city) Object.defineProperty(q,'city',{configurable:true,get:()=>setTown(s)}); K.st.push(q); }
  const z=-D.d*0.18, x=-D.w/2-0.5, g=(a,b,r,L)=>K.goods(a,b,r,L);
  switch(D.shop){
    case 'cooper': g(x,z,0.1,[['barrel',0,0,0.2,1],['barrel',0.05,0.78,1.4,0.92]]); break;
    case 'carpenter': K.pile(-x+0.35,z,2.6,3,0.12,2,Math.PI/2); break;
    case 'miller': g(x,z,0,[['sack',0,0,0.2,1],['sack',0.06,0.55,1.1,0.95],['sack',-0.02,1.1,0.5,1.03]]); break;
    case 'smith': g(x,z,0,[['barrel',0,0,0.4,0.9],['bucket',0.05,0.66,1.1,1]]); break;
    case 'stable': K.yard('trough',-x+0.35,z,Math.PI/2); break;
    case 'potter': g(x,z,0,[['jar',0,0,0.2,2.4,{c:'#a8744e'}],['jar',0.05,0.5,1.1,2.0,{c:'#8c5d42'}],['crate',0,1.1,0.05,1]]); break;
    case 'tavern': g(x,z,0,[['barrel',0,0,0.2,1],['barrel',0,0.8,0.9,1],['crate',0.02,1.6,0.05,1]]); break;
    case 'fishmonger': g(x,z,0,[['barrel',0,0,0.3,0.95],['basket',0.02,0.7,0.8,1.2]]); break;
    case 'grocer': g(x,z,0,[['crate',0,0,0.05,1],['basket',0.02,0.8,0.8,1.2]]); break;
    default: g(x,z,0,[['crate',0,0,0.08,1]]);
  }
}

// ---- the towns they make ----
// the shops round one fire stand together as a town does for the towns' own code: its houses, its counters, who stands behind them, what a
// shop takes (a town square takes more than a hearth). Worked out again when a building comes or goes
const OWNT={v:-1,n:-1,L:[],all:null,cn:-1,by:new Map(),of:new Map()};
const setKey=()=>structVer+claimVersion*1e6;
function setTownsMake(){
  const T=OWNT, old=T.of, M=T.of=new Map(); T.v=setKey(); T.n=structs.length; T.L=[]; T.by=new Map(); T.all=null;
  for(const s of structs){ const h=SETD[s.type]&&s.mini&&s.mini.houses[0]; if(!h) continue; let t=null, bd=1e9; for(const f of towers){ const d=Math.hypot(f.x-s.x,f.z-s.z)-(f.fac===s.fac?1e5:0); if(d<bd){ bd=d; t=f; } }
    const id=t?t.id:0; let c=M.get(id); if(!c){ const o=old.get(id); c=o&&o.t===t?o:setTownNew(t||{fac:s.fac,x:s.x,z:s.z,tier:2}); c.was=c.houses; c.set=[]; M.set(id,c); T.L.push(c); } c.set.push(s); }
  for(const c of T.L){ c.set.sort((a,b)=>a.id-b.id); const H=c.set.map(s=>s.mini.houses[0]), n={}; if(H.length!==c.was.length||H.some((h,i)=>h!==c.was[i])){ c.houses=H; c.stations=null; c._tavH=undefined; } c.was=null; c.R=0; c.folk=c.folk.filter(m=>!m.dead&&mobs.includes(m));
    for(const s of c.set){ c.R=Math.max(c.R,Math.hypot(s.x-c.x,s.z-c.z)+8); s.nth=n[s.type]=(n[s.type]||0)+1; } for(const q of shopList(c)){ q.set=c.set.find(s=>shopKey(s.x,s.z)===q.k); if(q.set) T.by.set(q.k,q); } }
  for(const [id,c] of old) if(M.get(id)!==c) for(const m of c.folk) if(!m.dead){ m.dead=true; scene.remove(m.rig.g); } }
// (its name is the town's that has grown there, else its realm's; it takes what a town of its fire's stage would)
const setTownNew=t=>({own:true,t,x:t.x,z:t.z,anchor:t,R:0,houses:[],stalls:[],outsk:[],townSpots:[],well:null,stations:null,folk:[],spawned:true,seed:Math.round(t.x*7)^Math.round(t.z*13),
  get folkFac(){ return t.fac; }, get kind(){ return t.city?t.city.kind:t.tier>=5?'city':t.tier>=4?'town':'village'; }, get name(){ const F=facById[t.fac]; return t.city?townName(t.city):F?F.name:'the wilds'; }});
const ownTowns=()=>{ if(OWNT.v!==setKey()||OWNT.n!==structs.length) setTownsMake(); return OWNT.L; };
// every town, those you have made among them
function setTowns(){ const L=ownTowns(); if(!L.length) return CITIES; if(!OWNT.all||OWNT.cn!==CITIES.length||OWNT.c0!==CITIES[0]){ OWNT.all=[...CITIES,...L]; OWNT.cn=CITIES.length; OWNT.c0=CITIES[0]; } return OWNT.all; }
function setTown(s){ ownTowns(); for(const c of OWNT.L) if(c.set.includes(s)) return c; return null; }
function setBy(k){ ownTowns(); return OWNT.by.get(k)||null; }
// how many a player holds in the realms' towns: only those count against the rank's limit
const shopsHeld=()=>shopsMine().filter(k=>!setBy(k));
// the second of a trade by one fire takes half, the third a third
const setShare=s=>s.set?1/(s.set.nth||1):1;

// ---- yours: the till, the world's list, and what comes back ----
// whoever rules the land it stands on holds it: you, till another realm takes the fire beside it (then it is theirs, as big as it was; or nobody's). Every
// page can tell for itself; the host's writes it into the world's list, and each player's own keeps the till
function setHolder(s){ const F=s.fac&&facById[s.fac]; return F&&!F.fallen&&F.ruler&&F.ruler!=='ai'?F.ruler:null; }
function setOwned(){
  ownTowns(); const R=shopRecs(), host=!net.guest(), now=performance.now();
  // (s: 1 marks a shop set down; the host strikes it out once no such building stands there)
  if(host) for(const k in SHOPS) if(SHOPS[k].s&&!OWNT.by.has(k)&&!structs.some(s=>SETD[s.type]&&shopKey(s.x,s.z)===k)) delete SHOPS[k];
  for(const [k,q] of OWNT.by){ const u=setHolder(q.set); let o=SHOPS[k]; if(host){ if(!u) delete SHOPS[k]; else if(!o||o.o!==u||!o.s) SHOPS[k]={o:u,lv:o?o.lv:1,s:1}; o=SHOPS[k]; }
    if(R[k]&&R[k].sd&&R[k].sd!==q.set.type){ const n=shopClear(k); if(n>0) give('coins',n); }
    if(u===MY_ID&&!R[k]&&o&&o.o===MY_ID&&!(now-(SHOPR.sold[k]||-1e9)<8000)){ const b=ALLB.find(b=>b.id===q.set.type); R[k]={lv:o.lv,t:0,st:{},at:time,w:shopWorth(q),sd:q.set.type,pd:b?b.cost.coins:0}; if(SDN.new&&SDN.new.k===k){ SDN.new=null; renown(20); tally('shop'); shopCheer(q,shopName(q),'Yours'); chron('🪙','You open a '+(SET_SAY[q.kind]||'shop')+' on your own land','#ffd24d',1); } } } }
// (asked of each of your records: does it still stand, and on your land? If not, its till and stock are yours; the price is not given back twice)
function setKeep(k,q){ const s=OWNT.by.get(k); if(s&&setHolder(s.set)===MY_ID){ q.miss=0; return true; } if((q.miss=(q.miss||0)+1)<=(net.guest()&&!s&&SHOPS[k]?40:3)) return false;
  const nm=(SET_SAY[(q.sd||'').slice(2)]||'shop'), n=shopClear(k); if(!net.guest()&&!s) delete SHOPS[k]; if(n>0) give('coins',n); note('Your '+nm+' was '+(s?'taken':'lost')+(n>0?' · '+n+' 🪙 saved from its till':''),'#d8ae57'); STAND.at=-1e9; renderRes(); return false; }
// given up by you at its counter: seven tenths of the coins it cost, and the building comes down
const setValue=k=>{ const q=shopRecs()[k]; return Math.floor((q&&q.pd||0)*0.7); };
function setSell(s){ shopSettle(s.k); const n=setValue(s.k)+shopClear(s.k); shopSet(s.k,0); if(!net.guest()) setDown(s.set); give('coins',n); return true; }
function setDown(s){ if(!s||structs.indexOf(s)<0) return; burst(s.x,s.y+1.6,s.z,'#c9b79a',26); sfxAt('thud',s.x,s.z,0.8); removeStruct(s); }

// ---- where it stands ----
// Your houses, bakery, school and the other buildings that ask nothing of the land but room stand where you look, too, and turn the same way (what belongs by a river, a hillside,
// a wood or a cave's mouth finds its place as before). SET_ROW: those with a front, which line up along a street
const SETF=new Set(['hut','bakery','florist','market','school','library','chapel','healer','mint','barracks','warroom','statue','yard','farm','pasture','stable']), SET_ROW=new Set(['hut','bakery','florist','school','library','chapel','healer','mint',...Object.keys(SETD)]);
const setWay=id=>!!SETD[id]||!AIM.near&&SETF.has(id);
// SDN.ry: the heading you gave it (null: its door toward you); w: what the mouse wheel has turned and not yet used; g: the ghost
const SDN={id:null,ry:null,w:0,wt:0,g:null,q:null,G:new Map(),M:new Map(),x:0,z:0,f:0};
// the point of the ground you look at, from your own eyes or, from behind you, through the middle of the picture; no nearer than its own depth asks, no farther than 26 m (looking up: the farthest)
function setLook(near){
  const P=player, fp=FPK>0.5, yaw=cam.yaw, fx=Math.sin(yaw), fz=Math.cos(yaw), sh=fp?0:Math.min(1.1,cam.dist*0.13), x0=P.x-fz*sh, z0=P.z+fx*sh, y0=P.y+(fp?1.82:lerp(1.75,2.3,clamp((cam.dist-3)/3,0,1))), t=Math.tan(fp?clamp(cam.pitch-0.35,-0.95,1.22):cam.pitch+INPITCH), hit=r=>groundAt(x0+fx*r,z0+fz*r)>=y0-r*t;
  let d=26; for(let r=0.5;r<26;r+=0.25) if(hit(r)){ let lo=r-0.25, hi=r; for(let i=0;i<6;i++){ const m=(lo+hi)/2; if(hit(m)) hi=m; else lo=m; } d=hi; break; }
  d=Math.max(d,near); return [x0+fx*d,z0+fz*d,Math.atan2(-fx,-fz)]; }
const angD=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// do two rectangles on the ground (x, z, heading, half wide, half deep) come nearer each other than m?
function rectsMeet(a,b,m){
  const dx=b[0]-a[0], dz=b[1]-a[1]; if(dx*dx+dz*dz>(Math.hypot(a[3],a[4])+Math.hypot(b[3],b[4])+m)**2) return false;
  for(const [p,q] of [[a,b],[b,a]]){ const c=Math.cos(p[2]), n=Math.sin(p[2]), k=Math.cos(q[2]-p[2]), t=Math.sin(q[2]-p[2]); if(Math.abs(dx*c-dz*n)>=p[3]+Math.abs(k)*q[3]+Math.abs(t)*q[4]+m||Math.abs(dx*n+dz*c)>=p[4]+Math.abs(t)*q[3]+Math.abs(k)*q[4]+m) return false; }
  return true; }
const setRect=s=>BSIZE[s.type]?[s.x,s.z,s.ry!==undefined?s.ry:s.face||0,BSIZE[s.type][0]/2,BSIZE[s.type][1]/2]:null;
// the ground before a front is cleared, as the ground under it is: no boulder or stump on a doorstep or where customers stand
const SET_DOOR=new Set([...SET_ROW,'market','barracks','warroom']);
function setFront(s){ const [w,d]=BSIZE[s.type], f=s.face!==undefined?s.face:s.rot?Math.PI/2:0, b=d/2+0.5; clearArea(s.x+Math.sin(f)*b,s.z+Math.cos(f)*b,w/2); }
// what the building itself asks, before any place is looked at
function setAsks(id,b,cost){
  if(!hasCost(cost)) return 'Needs '+costStr(cost);
  if(!player.fac) return 'Build this inside your own land'; if(id!=='stable'&&!playerRules()) return 'Only a ruler can build here';
  if(b.tech&&!colony.tech[b.tech]) return 'Research '+TECHS.find(t=>t.id===b.tech).name+' first (K)'; if(b.stat&&colony.stats[b.stat[0]]<b.stat[1]) return 'Needs '+STATS.find(s=>s.id===b.stat[0]).name+' level '+b.stat[1];
  return id==='warroom'&&wrNeed(player.fac)||''; }
// why it cannot stand there ('' if it can)
function setBad(id,x,z,ry){
  const D=SETD[id], [w,d]=BSIZE[id], c=Math.cos(ry), n=Math.sin(ry), hw=w/2, hd=d/2, at=(a,b)=>[x+a*c+b*n,z-a*n+b*c], tier=D?D.tier:id==='hut'?3:0, front=SET_ROW.has(id)?1.3:0.2;
  if(tier&&!towers.some(t=>t.fac===player.fac&&t.tier>=tier&&Math.hypot(t.x-x,t.z-z)<NEIGHBOURHOOD)) return 'Needs a '+FIRE_AT[tier]+' of yours nearby';
  if(ownerAt(x,z)!==player.fac) return 'Build this inside your own land';   // (its middle; a corner may reach past the edge of your land, not into another's)
  let lo=1e9, hi=-1e9; const mid=groundAt(x,z); for(let i=-2;i<=2;i++) for(let j=-2;j<=3;j++){ const p=at(i/2*(hw+0.2),j===3?hd+front:j/2*(hd+0.2)), g=groundAt(p[0],p[1]); lo=Math.min(lo,g); hi=Math.max(hi,g); if(g<0.6) return 'Cannot build on water'; const o=ownerAt(p[0],p[1]); if(o&&o!==player.fac) return 'This land belongs to '+facById[o].name; }
  if(id==='farm'||id==='pasture'){ if(slopeAt(x,z)>(id==='farm'?0.35:0.5)||hi-lo>(id==='farm'?3.4:6)) return id==='farm'?'Farms need flat ground':'A paddock needs gentle ground'; if(id==='pasture'&&penHouseBad(x,z,ry)) return 'The farmhouse needs level ground'; }
  else if(hi-lo>2.4||Math.max(hi-mid,mid-lo)>1.7) return 'Too steep to build here';
  if(id==='stable'){ const w=stableBad(x,z,ry); if(w) return w; }
  const ku=Math.max(1,Math.ceil(hw/3)), kv=Math.max(1,Math.ceil(hd/3)); for(let i=-ku;i<=ku;i++) for(let j=-kv;j<=kv;j++){ const p=at(i/ku*hw,j/kv*hd); if(featAt(p[0],p[1])) return 'Not here: the rock is broken and hollow'; if(onRoad(p[0],p[1],1.2)) return 'Keep the road clear'; if(CITIES.length&&cityBlocks(p[0],p[1],1)) return 'There is no room here among the city’s streets and houses'; if(findFoot(p[0],p[1],0.8)) return 'Something is in the way'; const q=innAt(p[0],p[1]); if(q&&innClose(q,p[0],p[1],1)) return 'Something is in the way'; }
  const R=[x,z,ry,hw,hd];
  for(const s of structs){ if(s.type==='vent'||Math.abs(s.x-x)>44||Math.abs(s.z-z)>44) continue;
    if(s.type==='tower'){ const k=TOWER_CLEAR[Math.min(s.tier,TOWER_CLEAR.length-1)]+0.6; if(rectsMeet(R,[s.x,s.z,0,k*0.8,k*0.8],0)) return 'Too close to the fire'; continue; }
    const q=setRect(s); if(q?rectsMeet(R,q,0.6):s.type==='cave'?Math.hypot(s.x-x,s.z-z)<3+hd:rectsMeet(R,[s.x,s.z,s.ry||0,1,1],0.4)) return 'Something is in the way'; }
  if(blocks.size) for(const b of blocks.values()) if(Math.abs(b.i-x)<16&&Math.abs(b.j-z)<16&&insideBox(b.i,b.j,x,z,ry,hw+0.8,hd+0.8)) return 'Something is in the way';
  if(insideBox(player.x,player.z,x,z,ry,hw+0.5,hd+0.5)&&id!=='farm'&&id!=='pasture') return 'Step back';
  return ''; }
// the spot for what is in your hand, worked out once a frame
function setSpot(id){
  const S=SDN, B=BSIZE[id]; if(S.id!==id){ S.id=id; S.ry=null; S.w=0; }
  const it=ALLB.find(b=>b.id===id), key=[player.x,player.z,player.y,cam.yaw,cam.pitch,cam.dist,FPK,S.ry,structVer,claimVersion,player.fac].concat(Object.keys(it.cost).map(k=>inv[k]|0)).join(); if(S.q&&S.qk===key&&S.qi===id) return S.q;
  const L=setLook(B[1]/2+5.5); let x=L[0], z=L[1], ry=S.ry===null?L[2]:S.ry;
  // a street makes itself: near a neighbour it takes the same heading and the same line of fronts
  if(SET_ROW.has(id)){ let bd=9, b=null; for(const s of structs){ if(!SET_ROW.has(s.type)||s.face===undefined) continue; const d=Math.hypot(s.x-x,s.z-z)-(BSIZE[s.type][0]+B[0])/2; if(d<bd){ bd=d; b=s; } }
    if(b){ const Q=BSIZE[b.type]; let o=1e9, t=0; for(let i=0;i<4;i++){ const a=b.face+i*Math.PI/2, e=Math.abs(angD(a,ry)); if(e<o){ o=e; t=i; } }
      if(S.ry===null?o<0.14:o<0.002){ if(S.ry===null) ry=b.face+t*Math.PI/2; if(t===0){ const c=Math.cos(b.face), n=Math.sin(b.face), dx=x-b.x, dz=z-b.z, u=dx*c-dz*n, v=dx*n+dz*c, w=(Q[1]-B[1])/2; if(Math.abs(v-w)<0.5&&Math.abs(u)>(Q[0]+B[0])/2-0.5){ x=b.x+u*c+w*n; z=b.z-u*n+w*c; } } } } }
  x=r2(x); z=r2(z); ry=r2(Math.atan2(Math.sin(ry),Math.cos(ry)));
  const cost=effCost(it.cost), why=setAsks(id,it,cost)||setBad(id,x,z,ry); S.qk=key; S.qi=id; return S.q={x,z,y:groundAt(x,z),rot:0,ok:!why,why,face:ry,cave:null,wn:null,cost,mine:null}; }
// the mouse wheel: a notch is fifteen degrees, small steps add up to it
function setTurn(e){ const S=SDN, now=performance.now(); if(!setWay(player.build)||AIM.open) return false; const p=setSpot(player.build); if(now-S.wt>300) S.w=0; S.wt=now; S.w+=e.deltaY*(e.deltaMode===1?33:1); const n=Math.round(S.w/33.3); if(n){ S.w-=n*33.3; const a=(S.ry===null?p.face:S.ry)-n*Math.PI/36; S.ry=Math.atan2(Math.sin(a),Math.cos(a)); sfx('click',0.25); } return true; }

// ---- what stands before you: the building itself, its own walls and roof in the world's light, a little see-through and tinted ----
const setHouse=id=>!!SETD[id]||id==='hut'||id==='bakery'||id==='florist';
// a building's material as it is drawn before it stands: first its depth alone, so that nothing behind its front shows through, then its picture (the same shader, nothing new to make)
function setMat(base){ const S=SDN; let L=S.M.get(base); if(!L){ L=[0,1].map(i=>{ const m=toonMat({vertexColors:true,transparent:true,opacity:i?0.88:1,colorWrite:!!i,side:base.side}); m.onBeforeCompile=base.onBeforeCompile; m.customProgramCacheKey=base.customProgramCacheKey; return m; }); S.M.set(base,L); } return L; }
function setGhost(id){
  const S=SDN; let g=S.G.get(id); if(g) return g; const was=groundAt, s={type:id,x:0,z:0,y:0,face:0,id:-1,fac:player.fac,owner:MY_ID,workers:[],lvl:1,hp:1,maxHp:1,_hid:[90001,90002,90003],_ghost:1}, sq=houseSeq, L=[]; g=new THREE.Group(); g.userData.id=id;
  try{ groundAt=()=>0; if(BUILT[id]){ const K=builtKit(s,new THREE.Group(),0); BUILT[id](s,K,new THREE.Group()); const B=K.bits(); L.push([mergeIdx(B.big.concat(B.sm)),cityMat]); } else { const q=new THREE.Group(), b=buildWorkMesh(q,s,0); for(const A of [b.P,b.R]) if(A.length) L.push([merge(A),vcMat]); q.updateMatrixWorld(true); q.traverse(m=>{ if(m.isMesh&&!m.isInstancedMesh&&m.geometry.attributes.color) L.push([m.geometry,m.material,m.matrixWorld]); }); } } catch(e){ console.error(e); } finally{ groundAt=was; houseSeq=sq; }
  for(const [G,base,W] of L) setMat(base).forEach((mat,i)=>{ const m=new THREE.Mesh(G,mat); m.receiveShadow=true; m.renderOrder=5+i; if(W){ m.applyMatrix4(W); } g.add(m); });
  // (the last four kinds are kept)
  if(S.G.size>3){ const k=S.G.keys().next().value; for(const m of S.G.get(k).children) m.geometry.dispose(); S.G.delete(k); } S.G.set(id,g); return g; }
// each frame: it glides to its spot, green where it may stand and red where it may not
function setDraw(dt){
  const S=SDN, id=running&&player&&player.alive&&player.build; if(!id||!setWay(id)){ if(S.g){ scene.remove(S.g); S.g=null; } S.q=null; if(!player||!player.build) S.id=null; return; }
  const p=setSpot(id); let g=S.g; if(!g||g.userData.id!==id){ if(g) scene.remove(g); g=S.g=setGhost(id); scene.add(g); S.x=p.x; S.z=p.z; S.f=p.face; }
  const k=Math.min(1,dt*16), far=Math.hypot(p.x-S.x,p.z-S.z); if(far>8||far<0.02){ S.x=p.x; S.z=p.z; } else { S.x+=(p.x-S.x)*k; S.z+=(p.z-S.z)*k; } const da=angD(p.face,S.f); S.f=Math.abs(da)<0.004?p.face:S.f+da*k;
  // (a home's floor lies over the highest ground under it: K.house)
  let y=groundAt(S.x,S.z); if(setHouse(id)){ const [w,d]=BSIZE[id], c=Math.cos(S.f), n=Math.sin(S.f); let hi=-1e9; for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++){ const a=i/2*(w/2-0.2), b=j/2*(d/2-0.2); hi=Math.max(hi,groundAt(S.x+a*c+b*n,S.z-a*n+b*c)); } y=Math.max(y,hi-FLOOR_TOP()+0.03); }
  g.position.set(S.x,y,S.z); g.rotation.y=S.f; for(const L of S.M.values()){ L[1].color.set(p.ok?'#e2ffd2':'#ff8f80'); L[1].emissive.set(p.ok?'#101c0a':'#3a0d08').multiplyScalar(lerp(0.12,1,clamp(RFA.dl,0,1))); } }

// ---- customers from among your own people ----
// one of yours with nothing to do comes by a counter you hold, stands a while, and pays
function setErrand(m,dt){
  if(m.sdT===undefined) m.sdT=simT+rand(4,30); const g=m.sdG;
  if(g){ if(!SHOPS[g.k]||simT>g.end){ m.sdG=null; m.sdT=simT+rand(40,110); return false; }
    if(!g.at){ if(moveMob(m,g.x,g.z,1.7,dt)||Math.hypot(m.x-g.x,m.z-g.z)<0.8){ g.at=simT; g.end=simT+rand(8,18); g.pay=simT+rand(4,7); } else if(m.stuck>4){ m.sdG=null; m.stuck=0; m.sdT=simT+60; return false; } return true; }
    m.moving=false; m.face=g.f; if(g.pay&&simT>g.pay){ g.pay=0; SHOPR.paid++; const d=Math.hypot(g.x-player.x,g.z-player.z), s=setBy(g.k); if(s&&d<26){ burst(s.cx-Math.sin(s.face)*0.75,s.y+1.15,s.cz-Math.cos(s.face)*0.75,'#ffd24d',5); sfx('coin',0.6*(1-d/26)); } } return true; }
  if(simT<m.sdT) return false; m.sdT=simT+rand(20,60); const now=time-Math.floor(time); if(now<0.03||now>DAYP.eve) return false; const L=[]; for(const [k,s] of OWNT.by) if(SHOPS[k]&&s.set.fac===m.fac&&Math.hypot(s.cx-m.x,s.cz-m.z)<70) L.push(s); if(!L.length) return false;
  const s=L[(Math.random()*L.length)|0], u=rand(-0.7,0.7), v=rand(0.05,0.5), c=Math.cos(s.face), n=Math.sin(s.face); m.sdG={k:s.k,x:s.cx+c*u+n*v,z:s.cz-n*u+c*v,f:s.face+Math.PI,end:simT+60,at:0}; return true; }

// ---- the wheel's page ----
// (the house with its trade's own thing beside it)
const SET_IC={potter:'jar',chandler:'candles'}, setIc=id=>SETD[id]?'<i class="in">'+(SET_IC[SETD[id].shop]?cic(SET_IC[SETD[id].shop]):shopIc(SETD[id].shop))+'</i>':'';
// what opens it: a fire of yours of that stage
function townLock(it){ if(!player.fac||!playerRules()) return ['Fire','Torch']; return towers.some(t=>t.fac===player.fac&&t.tier>=it.tier)?null:['Fire',FIRE_AT[it.tier]]; }

// ---- who keeps them ----
// (their traders come and go with the towns': ctrTick.) A tavern's innkeeper stands behind each bar while you are near; one who was killed is there again the next morning
const SETK={t:0};
function setKeepers(dt){ SETK.t-=dt; if(SETK.t>0||!player) return; SETK.t=0.6; for(const c of ownTowns()){ const near=Math.hypot(player.x-c.x,player.z-c.z)<c.R+60;
    for(const m of c.folk) if(m.tvH){ if(m.dead){ if(!m.let){ m.let=true; m.tvH._dead=Math.floor(time)+1.02; } } else if(!near||!c.houses.includes(m.tvH)||m.fac!==c.folkFac){ m.let=true; m.dead=true; scene.remove(m.rig.g); } } if(!near||!c.folkFac) continue;
    for(const h of c.houses){ if(!tavOf(h)||time<(h._dead||0)||c.folk.some(m=>m.tvH===h&&!m.dead)) continue; if(!folkOk()) return; const m=folkAs(folkSeed(h,3000),()=>makeCitizen(c,'keeper',c.folkFac,h.x,h.z,null)); m.tvH=h; m.kk='t'+Math.round(h.x)+','+Math.round(h.z); c.folk.push(m); keeperAI(m); m.faceS=m.face; return; } } }
