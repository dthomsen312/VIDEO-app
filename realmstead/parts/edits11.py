# edits11: the owner's notes from playing, 18 Dec ("the steps in the rivers don't work"; bridges you can swim under
# and walk over; the shops and the gear in homes labelled; iron worked only at an anvil)

# a stair of solid stone (the river stairs, which have ws: the side the water is on): whoever is too far below its
# steps to step onto them is kept out of it, to the water's side, as by a wall (a swimmer used to swim into the steps)
r("""function rampOne(e,ey,r){
  const dx=e.x-r.x, dz=e.z-r.z, c=Math.cos(r.rot), s=Math.sin(r.rot), lx=dx*c-dz*s, lz=dx*s+dz*c;
  if(Math.abs(lx)>r.hx+0.1||Math.abs(lz)>r.hz+0.1) return;
  const h=r.y0+(r.y1-r.y0)*clamp((lx+r.hx)/(2*r.hx),0,1);""",
"""function rampOne(e,ey,r){
  const dx=e.x-r.x, dz=e.z-r.z, c=Math.cos(r.rot), s=Math.sin(r.rot), lx=dx*c-dz*s, lz=dx*s+dz*c;
  // (someone in the water, feet well under it, hauls themselves onto a step up to a hand's breadth above it)
  if(r.ws&&e.r&&Math.abs(lx)<r.hx&&Math.abs(lz)<r.hz+e.r){ const h=r.y0+(r.y1-r.y0)*clamp((lx+r.hx)/(2*r.hx),0,1);
    if(ey<h-(ey<-0.6?1.35:0.75)){ const nz=r.ws*(r.hz+e.r); e.x=r.x+lx*c+nz*s; e.z=r.z-lx*s+nz*c; return; }
    if(ey<h-0.75){ if(Math.abs(lz)<=r.hz+0.1) e.standTop=Math.max(e.standTop,h); return; } }
  if(Math.abs(lx)>r.hx+0.1||Math.abs(lz)>r.hz+0.1) return;
  const h=r.y0+(r.y1-r.y0)*clamp((lx+r.hx)/(2*r.hx),0,1);""")

# ---- real bridges (river24.js since 18 Dec): the river runs on under a bridge, and the deck is walked over ----
# a bridge's deck where (x, z) is on one (the flat ramp a river town's bridge carries, marked deck), else -1e9
r("""function rampAt(e,ey){""","""function deckAt(x,z){ const L=rampGrid.get((Math.floor(x/WG)+5000)*10007+(Math.floor(z/WG)+5000)); if(!L) return -1e9;
  for(const r of L){ if(!r.deck) continue; const dx=x-r.x, dz=z-r.z, c=Math.cos(r.rot), s=Math.sin(r.rot); if(Math.abs(dx*c-dz*s)<=r.hx&&Math.abs(dx*s+dz*c)<=r.hz) return r.y0; }
  return -1e9; }
function rampAt(e,ey){""")
# the stone under a deck (a bridge's piers) is no bar to the walkers' network, which runs over it
r("""  if(w.gate) return false;""","""  if(w.gate||w.under) return false;""")
# where a person or a beast stands: people and beasts never swim, so on a bridge they are always on its deck
r("""    m.y=m.perch!==undefined?m.perch:m.lift!==undefined?m.lift:m.kind==='fish'?Math.max(groundAt(m.x,m.z)+0.3,-0.7):Math.max(mobFloor(m.x,m.y,m.z,m.r),!m.pup&&m.standTop>-1e8?m.standTop:-1e9,frozen()?0:-0.9);""",
  """    m.y=mobY(m);""")
r("""function moveMob(m,gx,gz,spd,dt){""","""function mobY(m){ return m.perch!==undefined?m.perch:m.lift!==undefined?m.lift:m.kind==='fish'?Math.max(groundAt(m.x,m.z)+0.3,-0.7):Math.max(mobFloor(m.x,m.y,m.z,m.r),!m.pup&&m.standTop>-1e8?m.standTop:-1e9,deckAt(m.x,m.z),frozen()?0:-0.9); }
function moveMob(m,gx,gz,spd,dt){""")
# deep water turns people back, but not a bridge over it
r("""  if(groundAt(nx,nz)<-1.2&&!frozen()){ m.stuck+=dt; m.moving=false; return false; }""",
  """  if(groundAt(nx,nz)<-1.2&&!frozen()&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; }""")
r("""&&!m.ridden&&!m.pose&&groundAt(gx,gz)>-1){""","""&&!m.ridden&&!m.pose&&(groundAt(gx,gz)>-1||deckAt(gx,gz)>-1e8)){""")
# a way found on foot: a step on a bridge's deck is dry
r("""return {y:Math.max(f,-0.9),wet:g<-1.3};""","""return {y:Math.max(f,-0.9),wet:g<-1.3&&f<-0.3};""")
# you wade, and the current takes you, only with your feet in the water (not on a bridge over it)
r("""  else if(g0<-0.3&&!frozen()) spd*=0.62;""","""  else if(g0<-0.3&&!frozen()&&player.y<0.2) spd*=0.62;""")
r("""  if(g0<-0.3&&!frozen()){ const fl=riverFlow(player.x,player.z);""","""  if(g0<-0.3&&!frozen()&&player.y<0.2){ const fl=riverFlow(player.x,player.z);""")
r("""  if((g0<-0.2||(g0<3&&(player.blockedSteep||0)>0))&&!frozen()) player.wetT""","""  if(((g0<-0.2&&player.y<0.2)||(g0<3&&(player.blockedSteep||0)>0))&&!frozen()) player.wetT""")
# no paving under the water (a street over a bridge is the deck's; the river's bed under it is not paved)
r("""        for(const cc of cityNear){ const v=paveOne(cc,px,pz); if(v){ isPath=v+2; break; }""",
  """        const py=(pos[f*9+1]+pos[f*9+4]+pos[f*9+7])/3;
        for(const cc of cityNear){ const v=py<-0.5?0:paveOne(cc,px,pz); if(v){ isPath=v+2; break; }""")
r("""        if(cityNear.length) for(let f=0;f<N;f++){ if(info[f*6+5]) continue; const px=(pos[f*9]+pos[f*9+3]+pos[f*9+6])/3, pz=(pos[f*9+2]+pos[f*9+5]+pos[f*9+8])/3; for(const cc of cityNear) if(paveOne(cc,px,pz)){""",
  """        if(cityNear.length) for(let f=0;f<N;f++){ if(info[f*6+5]) continue; const px=(pos[f*9]+pos[f*9+3]+pos[f*9+6])/3, pz=(pos[f*9+2]+pos[f*9+5]+pos[f*9+8])/3; if((pos[f*9+1]+pos[f*9+4]+pos[f*9+7])/3<-0.5) continue; for(const cc of cityNear) if(paveOne(cc,px,pz)){""")
# (for tests) a person walked a step toward a point, and stood where they would stand
r("""window.realmstead={smoke:SMOKE,""","""window.realmstead={walkMob:(m,gx,gz,dt)=>{ const d=moveMob(m,gx,gz,1.6,dt); m.y=mobY(m); return d; },deckAt,smoke:SMOKE,""")
# on a bridge's deck the ground below (the river's bed, its steep banks) neither slows a walker nor turns one back
r("""  if(len>0&&!player.gliding){ const tx=player.x+mx, tz=player.z+mz; if(groundAt(tx,tz)>g0+0.01) spd*=uphillK(player.x,player.z,tx,tz); }""",
  """  if(len>0&&!player.gliding){ const tx=player.x+mx, tz=player.z+mz; if(groundAt(tx,tz)>g0+0.01&&!(onBuilt&&player.standTop>g0+0.5)) spd*=uphillK(player.x,player.z,tx,tz); }""")
r("""  if(!featAt(nx,nz)&&m.kind!=="bird"){ const gN=groundAt(nx,nz);""","""  if(!featAt(nx,nz)&&m.kind!=="bird"&&deckAt(m.x,m.z)<-1e8&&deckAt(nx,nz)<-1e8){ const gN=groundAt(nx,nz);""")

# ---- (the owner, 18 Dec: beasts "walk into the water sometimes", "kind of on an angle ... headed into the water") ----
# beasts of the land keep out of the water: no step into it above their knees (a step back out of it is always allowed)
r("""  if(groundAt(nx,nz)<-1.2&&!frozen()&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; }""",
  """  if(groundAt(nx,nz)<-1.2&&!frozen()&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; }
  if(FAUNA[m.kind]&&!FAUNA[m.kind].water&&!m.ridden&&!frozen()){ const gN=groundAt(nx,nz); if(gN<-0.3&&gN<groundAt(m.x,m.z)-0.01&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; } }""")
# a beast running from you runs along the bank rather than into the water
r("""  const away=(spd,from)=>{ const a=Math.atan2(m.x-from.x,m.z-from.z); moveMob(m,m.x+Math.sin(a)*5,m.z+Math.cos(a)*5,spd,dt); };""",
  """  const away=(spd,from)=>{ const a0=Math.atan2(m.x-from.x,m.z-from.z); for(const da of [0,0.6,-0.6,1.2,-1.2,1.8,-1.8]){ const gx=m.x+Math.sin(a0+da)*5, gz=m.z+Math.cos(a0+da)*5; if(da===-1.8||frozen()||groundAt(gx,gz)>-0.3||deckAt(gx,gz)>-1e8){ moveMob(m,gx,gz,spd,dt); return; } } };""")
# and ambles about on dry ground
r("""    m.goal={x:home.x+Math.cos(a)*r,z:home.z+Math.sin(a)*r};""",
  """    m.goal={x:home.x+Math.cos(a)*r,z:home.z+Math.sin(a)*r};
    for(let k=0;k<5&&!frozen()&&groundAt(m.goal.x,m.goal.z)<0.1&&deckAt(m.goal.x,m.goal.z)<-1e8;k++){ const b=Math.random()*6.28; m.goal={x:home.x+Math.cos(b)*r,z:home.z+Math.sin(b)*r}; }""")

# ---- (the owner, 18 Dec: "the anvil will be the only place where you can make a pickaxe or a sword out of metal or
# iron") iron is worked at an anvil and nowhere else: the Iron Sword was already; now an Iron Pickaxe too, which gets
# twice what a stone one does from rock, ore and ice. The pickaxe in your hand turns to iron (inv.pickaxe 2), and every
# anvil one sees can be worked: the blacksmith's shops' anvils, behind their stalls, too ----
r("""  {id:'pickaxe',name:'Stone Pickaxe',cost:{wood:8,stone:6},desc:'Triples stone and lets you mine iron and boulders.',tool:1},""",
  """  {id:'pickaxe',name:'Stone Pickaxe',cost:{wood:8,stone:6},desc:'Triples stone and lets you mine iron and boulders.',tool:1},
  {id:'ipick',name:'Iron Pickaxe',cost:{wood:4,iron:5},desc:"Twice the stone, iron and coal from every blow. Forge it at an anvil (in a smithy, a blacksmith's, a forge or a barracks).",tool:1,needs:'anvil'},""")
r("""desc:'A real weapon. Double damage against towers. Forge it at an anvil (in a smithy, a forge or a barracks).',tool:1,needs:'anvil'},""",
  """desc:"A real weapon. Double damage against towers. Forge it at an anvil (in a smithy, a blacksmith's, a forge or a barracks).",tool:1,needs:'anvil'},""")
r("""note('Stand at an anvil to forge this (in a smithy, a forge or a barracks).','#d8ae57');""",
  """note("Stand at an anvil to forge this (in a smithy, a blacksmith's, a forge or a barracks).",'#d8ae57');""")
r("""  pickaxe:'<svg viewBox="0 0 32 32"><rect x="15" y="6" width="3" height="24" rx="1" fill="#8a6440" transform="rotate(25 16 18)"/><path d="M3 12C9 4 21 3 29 8l-1 2C20 7 11 8 5 14z" fill="#9a9994"/></svg>',""",
  """  pickaxe:'<svg viewBox="0 0 32 32"><rect x="15" y="6" width="3" height="24" rx="1" fill="#8a6440" transform="rotate(25 16 18)"/><path d="M3 12C9 4 21 3 29 8l-1 2C20 7 11 8 5 14z" fill="#9a9994"/></svg>',
  ipick:'<svg viewBox="0 0 32 32"><rect x="15" y="6" width="3" height="24" rx="1" fill="#8a6440" transform="rotate(25 16 18)"/><path d="M2 13C8 3 22 2 30 8l-1.5 2.5C20 6 11 7 4.5 15z" fill="#d4dae2" stroke="#6f7782" stroke-width="1"/><rect x="13.6" y="7.6" width="5" height="3.4" rx="0.8" fill="#4a4e56" transform="rotate(25 16 9)"/></svg>',""")
r("""const TOOL_NAME={hand:'Bare hands',hatchet:'Stone Hatchet',pickaxe:'Stone Pickaxe',sword:'Iron Sword',shovel:'Shovel'};""",
  """const TOOL_NAME={hand:'Bare hands',hatchet:'Stone Hatchet',pickaxe:'Stone Pickaxe',ipick:'Iron Pickaxe',sword:'Iron Sword',shovel:'Shovel'};
// (an Iron Pickaxe is the pickaxe made of iron: inv.pickaxe 2)
const ownsTool=it=>it.id==='ipick'?(inv.pickaxe||0)>=2:inv[it.id]>0;""")
r("""  pickaxe:merge([{g:new THREE.CylinderGeometry(0.035,0.035,0.85,5),m:RT(Math.PI/2,0,0,0,0,0.32),c:'#6b4f37'},{g:new THREE.ConeGeometry(0.045,0.55,4),m:T(0,0.1,0.7),c:'#8b8a86'},{g:new THREE.ConeGeometry(0.045,0.3,4),m:RT(Math.PI,0,0,0,-0.12,0.7),c:'#8b8a86'}]),""",
  """  pickaxe:merge([{g:new THREE.CylinderGeometry(0.035,0.035,0.85,5),m:RT(Math.PI/2,0,0,0,0,0.32),c:'#6b4f37'},{g:new THREE.ConeGeometry(0.045,0.55,4),m:T(0,0.1,0.7),c:'#8b8a86'},{g:new THREE.ConeGeometry(0.045,0.3,4),m:RT(Math.PI,0,0,0,-0.12,0.7),c:'#8b8a86'}]),
  ipick:merge([{g:new THREE.CylinderGeometry(0.035,0.035,0.85,5),m:RT(Math.PI/2,0,0,0,0,0.32),c:'#6b4f37'},{g:new THREE.BoxGeometry(0.08,0.1,0.12),m:T(0,0,0.7),c:'#3e4249',surf:0},{g:new THREE.ConeGeometry(0.042,0.62,4),m:T(0,0.12,0.7),c:'#a3abb5',surf:0},{g:new THREE.ConeGeometry(0.042,0.36,4),m:RT(Math.PI,0,0,0,-0.14,0.7),c:'#a3abb5',surf:0}]),""")
r("""  if(r.tool&&inv[r.id]>0) return;""","""  if(r.tool&&ownsTool(r)) return;""")
r("""  else { inv[r.id]=1; const i=TOOLS.indexOf(r.id);""","""  else if(r.id==='ipick'){ inv.pickaxe=2; player.sel=TOOLS.indexOf('pickaxe'); }
  else { inv[r.id]=1; const i=TOOLS.indexOf(r.id);""")
r("""  craft:[['Tools',['hatchet','pickaxe','shovel','sword','gear','glider']],""","""  craft:[['Tools',['hatchet','pickaxe','ipick','shovel','sword','gear','glider']],""")
r("""  if(pth().vet||FIRST_CARDS.has(it.id)||(it.tool&&inv[it.id]>0)) return true;""","""  if(pth().vet||FIRST_CARDS.has(it.id)||(it.tool&&ownsTool(it))) return true;""")
r("""const owned=it.tool&&inv[it.id]>0, cost=""","""const owned=it.tool&&ownsTool(it), cost=""")
# what a blow gets: twice as much with the iron pickaxe from what a pickaxe works (rock, boulders, ore, coal, ice)
r("""  else if(o.t===SHROOM){ item='mushrooms'; n=2; }
  if(sk){ n=rollAmt(n*skillMul(sk)); addXp(sk,1); }""","""  else if(o.t===SHROOM){ item='mushrooms'; n=2; }
  if(tool==='pickaxe'&&(inv.pickaxe||0)>=2&&(o.t===ROCK||o.t===BOULDER||o.t===IRON||o.t===COAL||o.t===ICE)) n*=2;
  if(sk){ n=rollAmt(n*skillMul(sk)); addXp(sk,1); }""")
# the pickaxe in your hand, and on the hotbar, is of iron once you have forged one
r("""    const tool=curTool(); for(const k in player.tools) player.tools[k].visible=k===tool&&!player.build&&!player.swimming;""",
  """    const tool=curTool(); for(const k in player.tools) player.tools[k].visible=k===tool&&!player.build&&!player.swimming;
    if(player.tools.pickaxe){ const pg=(inv.pickaxe||0)>=2?RG.ipick:RG.pickaxe; if(player.tools.pickaxe.geometry!==pg) player.tools.pickaxe.geometry=pg; }""")
r("""  let html=TOOLS.map((it,i)=>{ const have=it==='hand'||inv[it]>0; return '<button class="slot'+(i===player.sel&&!player.build?' sel':'')+(have?'':' off')+'" data-i="'+i+'" title="'+TOOL_NAME[it]+'"><span class="k">'+(i+1)+'</span>'+ICONS[it]+'</button>'; }).join('');""",
  """  let html=TOOLS.map((it,i)=>{ const have=it==='hand'||inv[it]>0, ic=it==='pickaxe'&&(inv.pickaxe||0)>=2?'ipick':it; return '<button class="slot'+(i===player.sel&&!player.build?' sel':'')+(have?'':' off')+'" data-i="'+i+'" title="'+TOOL_NAME[ic]+'"><span class="k">'+(i+1)+'</span>'+ICONS[ic]+'</button>'; }).join('');""")
r("""(stn.kind==='anvil'?' · forge a sword':' · tools, climbing gear, a paraglider')""","""(stn.kind==='anvil'?' · forge an iron pickaxe, an iron sword':' · tools, climbing gear, a paraglider')""")
r("""smithies, forges, barracks and castle armouries have an <b>anvil</b>""","""smithies, blacksmith's shops, forges, barracks and castle armouries have an <b>anvil</b>""")
r("""an <b>Iron Sword</b> is forged at an anvil;""","""an <b>Iron Pickaxe</b> and an <b>Iron Sword</b> are forged at an anvil, and nowhere else;""")
# the blacksmith's anvil, on its stump behind the stall (see shopParts, 'smith'), can be worked; and a shop's counter
# knows where its name hangs: over the stall's awning, against the front (pl: x, z, y)
r("""if(h.shop){ at(h,'shop',shopX(h),h.d/2+1.1); L[L.length-1].shop=h.shop; }""",
  """if(h.shop){ at(h,'shop',shopX(h),h.d/2+1.1); L[L.length-1].shop=h.shop; L[L.length-1].pl=[...rotL(h.x,h.z,h.ry,shopX(h),h.d/2+0.5),h.y+2.75]; if(h.shop==='smith') at(h,'anvil',shopX(h)+0.7,h.d/2-1.1); }""")

# ---- (the owner, 18 Dec: "label all the stores and different equipment that's inside the houses") name plates: over a
# shop's stall its name, over a workstation what it is and what it makes; seen only by someone near enough to read
# them (a shop's from 16 m, a workstation's from across its room), dark and gold like the rest of the interface, hidden
# by walls like anything else in the world; eight at most, the nearest ----
r("""const STATION_NAME={bench:'workbench',anvil:'anvil',furnace:'furnace',hearth:'hearth',bed:'bed'};""",
  """const STATION_NAME={bench:'workbench',anvil:'anvil',furnace:'furnace',hearth:'hearth',bed:'bed'};
const PLATE_OF={anvil:['Anvil','iron pickaxe · iron sword'],bench:['Workbench','tools · climbing gear · paraglider'],furnace:['Furnace','cook · bake bread'],hearth:['Hearth','cook · bake bread'],
  altar:['Altar','pray'],market:['Trading post','buy · sell'],coach:['Coach house','travel'],board:['Notice board','jobs · bounties'],bank:['Bank','savings · loans'],guild:['Guild','work · learn'],
  loom:['Loom','cloth · a cloak'],wheel:["Potter's wheel",'pots'],quern:['Hand quern','flour'],larder:['Larder','bread']};
const PLATES={pool:[],on:[],t:0,px:1e9,pz:1e9,tex:new Map(),fw:new THREE.Vector3()};
// what a station is called and where its plate floats: {a name, b what it is for, x, y, z, far (m), big (a shop)}
function plateOf(s){
  if(s.kind==='shop'){ const a=SHOP_NAME[s.shop]; if(!a) return null; if(s.pl) return {a,b:'',x:s.pl[0],z:s.pl[1],y:s.pl[2],far:16,big:1}; return s.stall?{a,b:'',x:s.x,z:s.z,y:(s.y||0)+2.6,far:12,big:1}:null; }
  const L=PLATE_OF[s.kind==='craft'?s.craft:s.kind]; if(!L) return null;
  const town=s.kind==='market'||s.kind==='coach'||s.kind==='board'||s.kind==='bank'||s.kind==='guild';
  return {a:L[0],b:L[1],x:s.x,z:s.z,y:(s.y||0)+(town?2.6:s.kind==='furnace'||s.kind==='hearth'||s.craft==='loom'||s.craft==='larder'?2.05:1.65),far:town?12:7};
}
// a plate's picture: the name in gold, what it is for beneath in the muted bone of the interface, on dark glass
function plateTex(a,b){
  const ready=!document.fonts||document.fonts.check('700 56px "Baloo 2"'), k=a+'|'+b+'|'+ready;
  if(PLATES.tex.has(k)) return PLATES.tex.get(k);
  const cv=document.createElement('canvas'), g=cv.getContext('2d'), F1='800 56px "Baloo 2", "Trebuchet MS", sans-serif', F2='800 42px Nunito, "Segoe UI", sans-serif';
  g.font=F1; let w=g.measureText(a).width; if(b){ g.font=F2; w=Math.max(w,g.measureText(b).width); }
  cv.width=Math.ceil(w+60); cv.height=b?150:90;
  const W=cv.width, H=cv.height, r=16; g.beginPath(); g.moveTo(3+r,3); g.arcTo(W-3,3,W-3,H-3,r); g.arcTo(W-3,H-3,3,H-3,r); g.arcTo(3,H-3,3,3,r); g.arcTo(3,3,W-3,3,r); g.closePath();
  g.fillStyle='rgba(10,9,7,0.84)'; g.fill(); g.lineWidth=4; g.strokeStyle='rgba(255,205,95,0.45)'; g.stroke();
  g.textAlign='center'; g.textBaseline='middle'; g.font=F1; g.fillStyle='#ffc94d'; g.fillText(a,W/2,b?52:H/2+3);
  if(b){ g.font=F2; g.fillStyle='#e8d6b4'; g.fillText(b,W/2,108); }
  // (mip-mapped: drawn large and shown small, the letters stay clean)
  const t=new THREE.CanvasTexture(cv); t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=4;
  const o={t,w:W,h:H}; PLATES.tex.set(k,o); return o;
}
function platesTick(dt){
  // (only while one plays: not over the title's world, not before there is a player)
  const on=running&&!!player&&player.alive&&!player.build, moved=on&&Math.abs(player.x-PLATES.px)+Math.abs(player.z-PLATES.pz)>0.5;
  // (the list again when one has moved half a metre, and four times a second)
  if(on&&(moved||!((PLATES.t-=Math.max(0,dt||0))>0))){ PLATES.t=0.25; PLATES.px=player.x; PLATES.pz=player.z;
    const want=[];
    for(const s of stationsNear(player.x,player.z,17)){ const p=plateOf(s); if(!p) continue; const d=Math.hypot(p.x-player.x,p.z-player.z); if(d>p.far||Math.abs((s.y||0)-player.y)>(p.big?5:2.4)) continue; p.d=d; want.push(p); }
    want.sort((p,q)=>p.d-q.d); PLATES.on=want.slice(0,8);
  }
  if(!on) PLATES.on=[];
  // the nearest eight, their names the size of the interface's own words (about 17 px) wherever they are in view (sized
  // by their depth in it, not their distance, which drew those at the sides bigger), a little smaller far off, fading
  // out at the edge of reading; a workstation's fades too as one comes within reach of it, where its prompt says what
  // it does; each drawn a little toward the eye from where it hangs, so that it never sinks into the eaves or the anvil
  // it names, while a wall between still hides it
  const th=2*Math.tan((camera.fov||60)*Math.PI/360), vh=Math.max(240,innerHeight||540), C=camera.position, F=PLATES.fw.set(0,0,-1).applyQuaternion(camera.quaternion);
  for(let i=0;i<8;i++){ const p=PLATES.on[i]; let sp=PLATES.pool[i];
    if(!p){ if(sp) sp.visible=false; continue; }
    if(!sp){ sp=PLATES.pool[i]=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,toneMapped:false})); sp.renderOrder=6; }
    if(sp.parent!==scene) scene.add(sp);
    const T=plateTex(p.a,p.b); if(sp.material.map!==T.t){ sp.material.map=T.t; sp.material.needsUpdate=true; }
    const dx=C.x-p.x, dy=C.y-p.y, dz=C.z-p.z, L=Math.hypot(dx,dy,dz)||1, pull=Math.min(1.2,L*0.45), dp=Math.hypot(p.x-player.x,p.z-player.z);
    sp.position.set(p.x+dx/L*pull,p.y+dy/L*pull,p.z+dz/L*pull); p.sp=sp;
    const depth=(sp.position.x-C.x)*F.x+(sp.position.y-C.y)*F.y+(sp.position.z-C.z)*F.z;
    const k=(p.big?20:18)*(1-0.2*smooth(6,16,dp))/56*th*Math.max(0.05,depth)/vh; sp.scale.set(T.w*k,T.h*k,1);
    sp.material.opacity=(1-smooth(p.far-2.5,p.far,dp))*(p.big?1:smooth(2.1,2.9,dp)); sp.visible=depth>0.05&&sp.material.opacity>0.01; }
}""")
r("""townBannerTick(); signpostTick(dt);""","""townBannerTick(); signpostTick(dt); platesTick(dt);""")
r("""deckAt,smoke:SMOKE,""","""deckAt,smoke:SMOKE,SHOP_NAME,TIERS,placementSpot,plates:()=>PLATES.on.filter(p=>p.sp&&p.sp.visible).map(p=>({a:p.a,b:p.b,x:p.x,y:p.y,z:p.z,o:p.sp.material.opacity,sp:p.sp})),""")

# ---- (the bots, 18 Dec, seed 909: "no town grew round your Town Square (ground too steep or crowded)") a realm grows
# from its first fire, and most players light it near where they start; on about a third of seeds the start lay on a
# mountainside where no town could ever grow round it. A new world now begins where a village could grow round a fire:
# the rule playerTown asks (the land within a village's reach no more than 12 m above or below the fire out to half way,
# 18 m to its edge, and dry), there and 6 m round it, for the few steps one takes before lighting it. A start that had
# that room is where it was; and the start is saved with every world, so no saved or shared world moves ----
r("""function findSpawn(){
  for(let r=0;r<2400;r+=60){""","""function findSpawn(){ let first=null;
  for(let r=0;r<2400;r+=60){""")
r("""      if(landFrac(x,z,110,14)>=0.86&&landFrac(x,z,280,22)>=0.72&&landFrac(x,z,480,24)>=0.6) return {x:r2(x),z:r2(z)};
    }
  }
  return findSite(0,0,10);
}""","""      if(landFrac(x,z,110,14)>=0.86&&landFrac(x,z,280,22)>=0.72&&landFrac(x,z,480,24)>=0.6){ if(GEN<25||roomForVillage(x,z)) return {x:r2(x),z:r2(z)}; if(!first) first={x:r2(x),z:r2(z)}; }
    }
  }
  return first||findSite(0,0,10);
}
// room for a village round a fire lit at (x, z) or a few steps from it, on the land as it is before any town or road
function roomForVillage(x,z){ const K=cityK('village');
  const fits=(fx,fz)=>{ const g0=heightAt(fx,fz); if(!(g0>1.5)) return false; let low=0;
    for(const rr of [K.R*0.5,K.R]) for(let i=0;i<12;i++){ const b=i/12*6.283, h=heightAt(fx+Math.cos(b)*rr,fz+Math.sin(b)*rr); if(h<1&&++low>6) return false; if(Math.abs(h-g0)>(rr<K.R?12:18)) return false; }
    return true; };
  if(!fits(x,z)) return false;
  for(let i=0;i<6;i++){ const b=i/6*6.283; if(!fits(x+Math.cos(b)*6,z+Math.sin(b)*6)) return false; }
  return true; }""")

# ---- (18 Dec, the bots) a fire burning low gives up the farmland round its town, never the town itself ----
# Below a quarter of its wood a fire's claim shrinks (to 0.4 of it when nearly out), and the tall wall on the claim's
# edge came with it, through the homes of the town round it: in the bots' runs of ten minutes, three seeds in four,
# doors and stairs in the player's own town stood behind "realm wall" (seed 4242 at stage 11: at 12% fuel the wall ran
# through 3 homes, at 2% through 13). A town's seat now never claims less than all its town has built and a lane of
# about 3 m round it (townReach + 5): for a round town c.R+8, the wall about 7 m out from the town's edge (at a full fire
# 15 m out). A square-built town (the Order of the Pale Sun's) sets round bastions out beyond its corners, 93 m from the
# centre of a town: the wall on its claim (92 m) stood in them even at a full fire; its claim is now 98 m, fire full or
# low. Not saved: worked out again.
r("""  return (t.city?Math.max(T.radius,t.city.R+16):T.radius)*(f>=0.25?1:0.4+0.6*f/0.25);
}""","""  const r=(t.city?Math.max(T.radius,t.city.R+16):T.radius)*(f>=0.25?1:0.4+0.6*f/0.25);
  return t.city?Math.max(r,townReach(t.city)+5):r;
}
// how far from its centre a town's own works reach: its wall and the towers on it, or a square-built town's corner bastions
const townReach=c=>c.grid?(c.K.wallH?(c.gS+3.4)*1.415+2.6:c.gS*1.415):c.R+3;""")
