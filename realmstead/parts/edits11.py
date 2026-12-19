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

# ---- (18 Dec, the bots) a bot crossing a city on a long walk goes by its streets and gates ----
# The road route treats a whole town as one place, so a walk that set off inside a big city, or crossed one, went
# straight across it between two of its road ends: through walls and homes, stalling, and when the bot was set down
# further along to carry on, sometimes on top of the city wall, where it stalled again (seed 4242, travel: "could not
# reach The Golden Fox: stuck repeatedly", three stalls on The Ashen Dominion's wall walk at 28.6 m). Now a walk that
# starts in a town leaves it by the gate that faces where it is going, and a crossing of a town on the way follows the
# town's own walking network when the step-by-step search cannot reach across it.
r("""    // far: keep to the roads
    const rr=roadRoute(x0,z0,x1,z1);
    if(rr&&Math.hypot(rr[0].x-x0,rr[0].z-z0)<200&&Math.hypot(rr[rr.length-1].x-x1,rr[rr.length-1].z-z1)<200){
      const a=rr[0], b=rr[rr.length-1], into=walk(x0,z0,player.y,a.x,a.z,()=>[a]), out=walk(b.x,b.z,mobFloor(b.x,undefined,b.z,0.4),x1,z1,()=>[{x:x1,z:z1}]);
      // where the road route crosses a town, walk its streets step by step
      const mid=[]; for(let k=0;k<rr.length;k++){ const q=rr[k]; if(k&&Math.hypot(q.x-rr[k-1].x,q.z-rr[k-1].z)>10){ const p=rr[k-1]; mid.push(...leg(p.x,p.z,mobFloor(p.x,undefined,p.z,0.4),q.x,q.z,()=>[q])); } else mid.push(q); }
      return [...into,...mid,...out];
""","""    // far: keep to the roads (leaving a town by the gate that faces the way, and crossing a town by its streets)
    let ox=x0, oz=z0; const exit=[];
    if(ca&&ca!==cb&&ca.gates.length){ const g=outGate(ca,{x:x0,z:z0},x1,z1); ox=g.x+Math.cos(g.a)*6; oz=g.z+Math.sin(g.a)*6;
      exit.push(...walk(x0,z0,player.y,ox,oz,()=>[...cityRoute(ca,x0,z0,g.x,g.z).map(P),{x:ox,z:oz}])); }
    const across=(p,q)=>{ const c=cityOf(p.x,p.z,10)||cityOf(q.x,q.z,10)||cityOf((p.x+q.x)/2,(p.z+q.z)/2,10); return c?[...cityRoute(c,p.x,p.z,q.x,q.z).map(P)]:[q]; };
    const rr=roadRoute(ox,oz,x1,z1);
    if(rr&&Math.hypot(rr[0].x-ox,rr[0].z-oz)<200&&Math.hypot(rr[rr.length-1].x-x1,rr[rr.length-1].z-z1)<200){
      const a=rr[0], b=rr[rr.length-1], into=exit.length?[...exit,...leg(ox,oz,mobFloor(ox,undefined,oz,0.4),a.x,a.z,()=>[a])]:walk(x0,z0,player.y,a.x,a.z,()=>[a]), out=walk(b.x,b.z,mobFloor(b.x,undefined,b.z,0.4),x1,z1,()=>[{x:x1,z:z1}]);
      // where the road route crosses a town, walk its streets step by step
      const mid=[]; for(let k=0;k<rr.length;k++){ const q=rr[k]; if(k&&Math.hypot(q.x-rr[k-1].x,q.z-rr[k-1].z)>10){ const p=rr[k-1]; mid.push(...leg(p.x,p.z,mobFloor(p.x,undefined,p.z,0.4),q.x,q.z,()=>across(p,q))); } else mid.push(q); }
      return [...into,...mid,...out];
""")

# ---- (18 Dec, the bots) a town that grows keeps the land's stairs and bridges underfoot ----
# Found by the bots on seed 4242: walking hard at a railed stair up a town wall, the bot fell 4.2 m straight down from the
# middle of the stair. Whenever a town anywhere grew, the game emptied the list every stair, wall walk and bridge deck in
# the land is found by, and left it to the realms' walls being worked out again to fill it; since smooth frames that is
# done a few milliseconds a frame, after up to half a second's wait, so for a second or so anyone on a stair fell through
# it, and townsfolk and animals on a bridge into the river. Now only the grown town's own stairs and deck are filed again,
# where they are, and the rest of the land's stay as they were.
r("for(const c of CITIES) for(const r of (c.ramps||[])) gridAdd(rampGrid,r,r.hx+1);",
  "for(const c of CITIES) for(const r of (c.ramps||[])){ r._town=c; gridAdd(rampGrid,r,r.hx+1); }")
r("c.stations=null; rampGrid=new Map(); if(running) cityMeshLater(c);", "c.stations=null; rampsRefile(c); if(running) cityMeshLater(c);")
r('c.stations=null; rampGrid=new Map(); } lap("ground");', 'c.stations=null; rampsRefile(c); } lap("ground");')
r("""function deckAt(x,z){""","""// a grown town's stairs and bridge deck filed again where they are (in the walls being worked out too, if they are)
function rampsRefile(c){
  const now=new Set(c.ramps||[]);
  for(const G of wallJob?[rampGrid,wallJob.st[2]]:[rampGrid]){
    for(const L of G.values()) for(let i=L.length-1;i>=0;i--){ const r=L[i]; if(r._town===c&&!now.has(r)) L.splice(i,1); }
    for(const r of (c.ramps||[])){ r._town=c; gridAdd(G,r,r.hx+1); }
  }
}
function deckAt(x,z){""")

# ---- (18 Dec, the bots) the tour of the cities visits as a friend of each city's realm ----
# Since the owner's rule (v133: sworn to one realm, another's gates shut on you as you come near), the bots, who found a
# realm of their own early on, met a shut gate at every city of the tour, stalled at it and were set down past it; a great
# city with rings of walls cost a walk two or three of the four allowed, and the walk timed out ("too slow (147s for
# 306m)", seed 993368). The tour is of the streets, thrones and homes, so while it is in a city it is that city's realm's
# ally (as one is who has made a pact with it), and after, as it was.
r("""    for(const c of order){
      const nm=(facById[c.builtFac]||{}).name||c.kind;""","""    for(const c of order){
      const pk=c.t&&c.t.fac&&player.fac&&c.t.fac!==player.fac?relKey(player.fac,c.t.fac):null, had=pk?pacts[pk]:1; if(!had) pacts[pk]=1;
      try{
      const nm=(facById[c.builtFac]||{}).name||c.kind;""")
r("""        place(out.x,out.z);
      }
    }
    return {ok:fails===0, info:fails?res.join('; '):'visited '+order.length+' cities, their thrones and homes'};""","""        place(out.x,out.z);
      }
      } finally { if(!had) delete pacts[pk]; }
    }
    return {ok:fails===0, info:fails?res.join('; '):'visited '+order.length+' cities, their thrones and homes'};""")

# (a great city has rings of walls, and its inner gates are among its gates: a walk leaving or entering the city goes by a
# gate in its outer wall, or it would "leave" only into the next ring)
r("""    const P=p=>({x:p.x!==undefined?p.x:p[0],z:p.z!==undefined?p.z:p[1]});
    // near at hand""","""    const P=p=>({x:p.x!==undefined?p.x:p[0],z:p.z!==undefined?p.z:p[1]});
    const outGate=(c,m,gx,gz)=>{ const G=c.gates.filter(g=>!g.ring), L=G.length?G:c.gates;
      // (out of a town whose gates shut on you, the nearest way out: its streets through its inner rings are shut to you too)
      return gateHostile(c,player)?L.reduce((a,g)=>Math.hypot(g.x-m.x,g.z-m.z)<Math.hypot(a.x-m.x,a.z-m.z)?g:a):cityGate({gates:L},m,gx,gz); };
    // near at hand""")
r("if(ca&&ca.gates.length){ const g=cityGate(ca,{x:x0,z:z0},x1,z1); sx=", "if(ca&&ca.gates.length){ const g=outGate(ca,{x:x0,z:z0},x1,z1); sx=")
r("if(cb&&cb.gates.length){ g2=cityGate(cb,{x:sx,z:sz},x1,z1);", "if(cb&&cb.gates.length){ g2=outGate(cb,{x:sx,z:sz},x1,z1);")

# ---- (18 Dec, the bots) a gate shut on a stranger keeps them out, never in ----
# The owner's rule (v133, 28 Nov): sworn to one realm, you cannot go past the first ring of another's town; its gate shuts
# as you come near. But a sworn stranger can be inside such a town: the coach sets you down in the town you ride to, a boat
# at its landing stage, a town of yours may be taken while you are in it, you may swear to a realm while in another's. The
# gate shut on them both ways, and there was no walking out (found by the bots, who found a realm early and were then set
# down in other realms' cities: "could not reach The Silver Hound: stuck repeatedly", seed 993368). From the town side of
# a gate, you go out through it; it still shuts on you coming in.
r("  if(w.gate){ const g=w.city.gates[w.gi]; if(!g||g.broken||!gateHostile(w.city,e)) return; }",
  "  if(w.gate){ const g=w.city.gates[w.gi]; if(!g||g.broken||!gateHostile(w.city,e)) return; if((e.x-g.x)*(g.x-w.city.x)+(e.z-g.z)*(g.z-w.city.z)<0) return; }")

# ---- (18 Dec, the bots) a long walk goes round a town whose gates shut on you ----
# The road route treats a town as one place on the roads, and went through any town on the way; a town whose gates shut on
# you (sworn to another realm) is no way through: the bots, sworn to a realm of their own, set off by The Ashen Dominion's
# west wall for The Golden Fox and were sent across the city, stalled at its gates and among its homes ("stuck repeatedly",
# seed 4242). Now such a town is left out of the way, unless you are in it or bound into it (and if there is no way round,
# the way through, as before).
r("""    const S=near(x0,z0), E=near(x1,z1); if(S<0||E<0) return null;
    const dist=new Float64Array(P.length).fill(Infinity), prev=new Int32Array(P.length).fill(-1), at=new Array(P.length), open=new Heap();
    dist[S]=0; open.push([0,S]);
    while(open.size){ const [d,u]=open.pop(); if(d>dist[u]) continue; if(u===E) break; for(const [v,L,x,z] of adj[u]){ const nd=d+L; if(nd<dist[v]){ dist[v]=nd; prev[v]=u; at[v]={x,z}; open.push([nd,v]); } } }
    if(!isFinite(dist[E])) return null;""","""    const shut=new Set(), own=new Set(); for(let i=0;i<CITIES.length;i++){ const v=id.get('c'+i); if(v===undefined) continue; if(gateHostile(CITIES[i],player)) shut.add(v); }
    for(const c of [cityOf(x0,z0,2),cityOf(x1,z1,2)]) if(c){ const v=id.get('c'+CITIES.indexOf(c)); if(v!==undefined) own.add(v); }
    const run=(round)=>{ const ok=i=>!round||!shut.has(i)||own.has(i);
      const near2=(x,z)=>{ let b=-1,bd=1e18; for(let i=0;i<P.length;i++){ if(!ok(i)) continue; const d=(P[i].x-x)**2+(P[i].z-z)**2; if(d<bd){ bd=d; b=i; } } return b; };
      const S=near2(x0,z0), E=near2(x1,z1); if(S<0||E<0) return null;
      const dist=new Float64Array(P.length).fill(Infinity), prev=new Int32Array(P.length).fill(-1), at=new Array(P.length), open=new Heap();
      dist[S]=0; open.push([0,S]);
      while(open.size){ const [d,u]=open.pop(); if(d>dist[u]) continue; if(u===E) break; for(const [v,L,x,z] of adj[u]){ if(!ok(v)) continue; const nd=d+L; if(nd<dist[v]){ dist[v]=nd; prev[v]=u; at[v]={x,z}; open.push([nd,v]); } } }
      return isFinite(dist[E])?{S,E,prev,at}:null; };
    const W=(shut.size&&run(true))||run(false); if(!W) return null; const {S,E,prev,at}=W;""")
# (the road to take can be further off than 200 m, where no road comes near, as by a great city's gateless side: the walk
# to it is looked ahead for further, to find its way round outside the wall; else the walk went cross-country, and the
# land's path finder knows no towns, straight through the city)
r("    const leg=(ax,az,ay,bx,bz,fb)=>{ const n=navPath(ax,az,ay,bx,bz,{max:40000,fac:player.fac}); return n.reached?[...n.pts,{x:bx,z:bz}]:fb(); };",
  "    const leg=(ax,az,ay,bx,bz,fb,max)=>{ const n=navPath(ax,az,ay,bx,bz,{max:max||40000,fac:player.fac}); return n.reached?[...n.pts,{x:bx,z:bz}]:fb(); };")
r("if(rr&&Math.hypot(rr[0].x-ox,rr[0].z-oz)<200&&", "if(rr&&Math.hypot(rr[0].x-ox,rr[0].z-oz)<320&&")
r("into=exit.length?[...exit,...leg(ox,oz,mobFloor(ox,undefined,oz,0.4),a.x,a.z,()=>[a])]:walk(x0,z0,player.y,a.x,a.z,()=>[a]),",
  "into=exit.length?[...exit,...leg(ox,oz,mobFloor(ox,undefined,oz,0.4),a.x,a.z,()=>[a],Math.hypot(a.x-ox,a.z-oz)>150?160000:0)]:Math.hypot(a.x-x0,a.z-z0)>150?leg(x0,z0,player.y,a.x,a.z,()=>[a],160000):walk(x0,z0,player.y,a.x,a.z,()=>[a]),")
r("    const W=(shut.size&&run(true))||run(false); if(!W) return null; const {S,E,prev,at}=W;",
  "    const W0=shut.size?run(true):null, W=W0||run(false); if(!W) return null; const {S,E,prev,at}=W;")
r("    const out=[]; for(let v=E;v!==S;v=prev[v]) out.push(at[v]); out.push({x:P[S].x,z:P[S].z}); return out.reverse();\n  }",
  "    const out=[]; for(let v=E;v!==S;v=prev[v]) out.push(at[v]); out.push({x:P[S].x,z:P[S].z}); return out.reverse();\n  }")

# ---- (18 Dec, the bots) when a line does not form, the drill says who stood off and why ----
# The command test failed now and then on seed 993368 ("fallback (only 50% in their places)") and passed on the next run;
# its report said no more. Now a failed order logs the field, and the troops not in their places: how far off, whether
# they were fighting or routed, their order, the ground at their place (height above the water, slope), how long they
# had been stuck, and what stood round them.
r("""    for(const o of ['hold','shield','fallback']){ issueOrder(o,'all'); await tick(240); const d=off(); if(d<0.75) bad.push(o+' (only '+Math.round(d*100)+'% in their places)'); }""",
  """    for(const o of ['hold','shield','fallback']){ issueOrder(o,'all'); await tick(240); const d=off(); if(d<0.75){ bad.push(o+' (only '+Math.round(d*100)+'% in their places)');
        log('formation',{order:o,field:field?[Math.round(field.x),Math.round(field.z)]:null,at:[Math.round(player.x),Math.round(player.z)],face:+(player.face||0).toFixed(2),
          off:mine().map(m=>({m,g:squadGoal(m)})).filter(q=>q.g&&Math.hypot(q.g.x-q.m.x,q.g.z-q.m.z)>=2.5).slice(0,8).map(({m,g})=>({d:+Math.hypot(g.x-m.x,g.z-m.z).toFixed(1),
            fight:!!(m.enemy&&!m.enemy.dead),rout:!!m.rout,ord:m.order,archer:!!m.archer,at:[Math.round(m.x),Math.round(m.z)],g:[Math.round(g.x),Math.round(g.z)],gy:+groundAt(g.x,g.z).toFixed(1),sl:+slopeAt(g.x,g.z).toFixed(2),stuck:+(m.stuck||0).toFixed(1),way:inWay(m.x,m.z,2).slice(0,3)}))}); } }""")

# ---- (18 Dec, the bots) your troops keep to the land ----
# Hold, lock shields and fall back lay a line out round you, so many paces to each side and behind; each place was moved
# off anything solid, never out of the water. On a shore half the line's places lay in water deeper than a soldier wades,
# and those men stood jostling at its edge (the bots' drill on seed 993368, with no open field near, drilled on a shore);
# and following you, your troops took their ranks behind you wherever that was, so with the water at your back they waded
# out into it. A place in water deeper than a soldier's knees is now the clear ground nearest it on the dry way to it from
# you (from the one who gave the order), short of any bank too steep to climb back up, so no one wades out to it, no line
# stands at the foot of a bank it cannot climb, and none stands on the far side of a creek; a rank
# that would stand in the water forms in front of you instead, or, if that is water too, at the water's edge.
# tests/play/squads.test.mjs.
r("""function clearSpot(x,z,taken,a0){ const free=(px,pz)=>(!taken||taken.every(t=>Math.hypot(t.x-px,t.z-pz)>1.1))&&navStep(px,pz,groundAt(px,pz)); if(free(x,z)) return [x,z]; for(let r=1;r<=6;r+=0.75) for(let a=0;a<6.28;a+=0.6){ const px=x+Math.cos(a+(a0||0))*r, pz=z+Math.sin(a+(a0||0))*r; if(free(px,pz)) return [px,pz]; } return [x,z]; }""",
  """const dryFoot=(x,z)=>groundAt(x,z)>-0.3||deckAt(x,z)>-1e8;
// the last dry ground on the straight way from one spot toward another, short of any bank too steep to climb back up
// (null when the first is in the water itself)
function dryToward(fx,fz,tx,tz){ if(!dryFoot(fx,fz)) return null; const L=Math.hypot(tx-fx,tz-fz); let q=[fx,fz]; for(let s=0.5;s<=L;s+=0.5){ const px=fx+(tx-fx)*s/L, pz=fz+(tz-fz)*s/L; if(!dryFoot(px,pz)||slopeAt(px,pz)>0.8) break; q=[px,pz]; } return q; }
function clearSpot(x,z,taken,a0,to){ const free=(px,pz)=>(!taken||taken.every(t=>Math.hypot(t.x-px,t.z-pz)>1.1))&&dryFoot(px,pz)&&navStep(px,pz,groundAt(px,pz)); if(free(x,z)) return [x,z];
  // (a place out in the water: the clear ground nearest it on the dry way to it from the one who gave the order)
  if(to&&!dryFoot(x,z)&&dryFoot(to.x,to.z)){ const L=Math.hypot(x-to.x,z-to.z); let best=null; for(let s=0;s<=L;s+=0.5){ const px=to.x+(x-to.x)*s/L, pz=to.z+(z-to.z)*s/L; if(!dryFoot(px,pz)||(s&&slopeAt(px,pz)>0.8)) break; let f=null; for(let r=0;r<=1.5&&!f;r+=0.75) for(let a=0;a<(r?6.28:0.1)&&!f;a+=0.6){ const qx=px+Math.cos(a+(a0||0))*r, qz=pz+Math.sin(a+(a0||0))*r; if(free(qx,qz)) f=[qx,qz]; } if(f) best=f; } if(best) return best; }
  for(let r=1;r<=6;r+=0.75) for(let a=0;a<6.28;a+=0.6){ const px=x+Math.cos(a+(a0||0))*r, pz=z+Math.sin(a+(a0||0))*r; if(free(px,pz)) return [px,pz]; } return [x,z]; }""")
r("""if(g){ const f=clearSpot(g.x,g.z,taken,i*2.4); g.x=f[0]; g.z=f[1];""",
  """if(g){ const f=clearSpot(g.x,g.z,taken,i*2.4,LD); g.x=f[0]; g.z=f[1];""")
# Which place in the line each man takes is counted only every twenty seconds or so (with the squad chip), so an order
# given soon after men joined or fell sent two to one place and left another empty. An order now counts them first.
r("""  sq=sq||player.sq||'all'; player.ord=player.ord||{};""",
  """  sq=sq||player.sq||'all'; player.ord=player.ord||{}; squadIndex();""")
# A person may not walk into water deeper than their chest, but the rule asked only how deep the next step was, not
# whether it went deeper: someone who found themselves out there (shoved off a rock on the shore, or by a broken rank)
# could take no step at all, not even toward the shore, and stood in the water for good. Now only a step deeper is refused.
# (How deep one stands is the ground's depth, but on a bridge's deck it is the deck's: dry boards, however deep the river
# under them, so no one steps off a deck into the water, not even toward shallower water. The same for land animals.)
r("""  if(groundAt(nx,nz)<-1.2&&!frozen()&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; }
  if(FAUNA[m.kind]&&!FAUNA[m.kind].water&&!m.ridden&&!frozen()){ const gN=groundAt(nx,nz); if(gN<-0.3&&gN<groundAt(m.x,m.z)-0.01&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; } }""",
  """  const standH=deckAt(m.x,m.z)>-1e8?0:groundAt(m.x,m.z);
  { const gN=groundAt(nx,nz); if(gN<-1.2&&gN<standH-0.01&&!frozen()&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; } }
  if(FAUNA[m.kind]&&!FAUNA[m.kind].water&&!m.ridden&&!frozen()){ const gN=groundAt(nx,nz); if(gN<-0.3&&gN<standH-0.01&&deckAt(nx,nz)<-1e8){ m.stuck+=dt; m.moving=false; return false; } }""")
r("""      if(m.troop||m.myTroop){ const k=m.slot||0, row=Math.floor(k/4)+1, col=k%4-1.5, p=rotL(L.x,L.z,L.face||0,col*1.4,-row*1.5-0.5); gx=p[0]; gz=p[1]; }""",
  """      if(m.troop||m.myTroop){ const k=m.slot||0, row=Math.floor(k/4)+1, col=k%4-1.5, p=rotL(L.x,L.z,L.face||0,col*1.4,-row*1.5-0.5); gx=p[0]; gz=p[1]; if(!dryFoot(gx,gz)){ const f=rotL(L.x,L.z,L.face||0,col*1.4,row*1.5+0.5), q=dryFoot(f[0],f[1])?f:dryToward(L.x,L.z,gx,gz); if(q){ gx=q[0]; gz=q[1]; } } }""")

# ---- (18 Dec, the bots) a walk that runs out of time says where the time went ----
# The tour's walk to a town 300 m off ran out of time on seed 993368 ("too slow (159s for 336m)") with no stall logged:
# it kept gaining ground, only slowly. A walk that times out now notes its way: where it was every few seconds, how
# long it swam, how long it walked for want of breath, and how long its planned route was.
r("""    let pts=route(x,z), i=0, t=0, chk=0, last={x:player.x,z:player.z}, tries=0, skips=0, detour=0, detourT=0, lastD=Math.hypot(pts[0].x-player.x,pts[0].z-player.z), lastI=0, spots=[], deaths=0;
    say(label);""","""    let pts=route(x,z), i=0, t=0, chk=0, last={x:player.x,z:player.z}, tries=0, skips=0, detour=0, detourT=0, lastD=Math.hypot(pts[0].x-player.x,pts[0].z-player.z), lastI=0, spots=[], deaths=0;
    const x0=player.x, z0=player.z, tr=[]; let swimT=0, walkT=0, nTry=0, wayLen=0; for(let k=1;k<pts.length;k++) wayLen+=Math.hypot(pts[k].x-pts[k-1].x,pts[k].z-pts[k-1].z);
    say(label);""")
r("""      keys.KeyW=true; keys.ShiftLeft=o.walk?false:(player.stamina===undefined||player.stamina>15);
      await tick(3); t+=3*DT; chk+=3*DT;""","""      keys.KeyW=true; keys.ShiftLeft=o.walk?false:(player.stamina===undefined||player.stamina>15);
      if(player.swimming) swimT+=3*DT; if(!keys.ShiftLeft) walkT+=3*DT;
      await tick(3); t+=3*DT; chk+=3*DT;""")
r("""        if(o.trace) o.trace.push([Math.round(player.x),Math.round(player.z),i,pts.length,tries,+gained.toFixed(1),Math.round(t)]);
        if(gained<1.2&&detourT<=0){
          tries++;""","""        { const q=[Math.round(player.x),Math.round(player.z),i,pts.length,tries,+gained.toFixed(1),Math.round(t)]; tr.push(q); if(o.trace) o.trace.push(q); }
        if(gained<1.2&&detourT<=0){
          tries++; nTry++;""")
r("""    release(); return {ok:false,why:'too slow ('+Math.round(t)+'s for '+Math.round(dist0)+'m)',skips};
  }""","""    release(); log('slow',{going:label,from:[Math.round(x0),Math.round(z0)],to:[Math.round(x),Math.round(z)],way:Math.round(wayLen),left:Math.round(Math.hypot(x-player.x,z-player.z)),swim:Math.round(swimT),walk:Math.round(walkT),tries:nTry,skips,trace:tr.filter((q,k)=>k%3===0).map(q=>[q[0],q[1],q[6]])});
    return {ok:false,why:'too slow ('+Math.round(t)+'s for '+Math.round(dist0)+'m)',skips};
  }""")

# ---- (18 Dec, the bots) the tour rides to a city whose way round is long, not only to one far off ----
# Seed 993368: your own town and Hollowmere stand 314 m apart with a mountain between them (270 m high, its sides cliffs),
# and the way round it by the roads is 3.1 km. The tour walked any city nearer than 350 m in a straight line, so it set out
# on foot on the 3.1 km road with the time for 314 m, and ran out ("Hollowmere: too slow (151s for 314m)"). A traveller
# takes the coach for a journey that long, and so does the tour now: it rides when the way it would walk is over 900 m.
r("""      if(Math.hypot(c.anchor.x-player.x,c.anchor.z-player.z)>350){ let best=null, bd=1e9; const R0=(c.grid?c.gS*1.42:c.R)+25, R1=R0+70;""",
  """      const wayLen=w=>{ let L=0; for(let k=1;k<w.length;k++) L+=Math.hypot(w[k].x-w[k-1].x,w[k].z-w[k-1].z); return L; };
      if(Math.hypot(c.anchor.x-player.x,c.anchor.z-player.z)>350||wayLen(route(c.anchor.x,c.anchor.z))>900){ let best=null, bd=1e9; const R0=(c.grid?c.gS*1.42:c.R)+25, R1=R0+70;""")

# ---- (18 Dec, the bots) the tour climbs to a great keep's throne by its grand staircase ----
# In every run, on every seed, the walk to an empire's throne stalled at the keep's tower: the way found step by step
# does not climb the grand staircase to the terrace, so the walk fell back on the streets, which led round to the back of
# the keep, and the bot walked into its wall from behind (seeds 993368 and 4242, "by tower"). The way in is fixed, as the
# ruler walks it: the foot of the staircase, up to the terrace, through the great door. The tour now takes it.
r("""      if(c.throne){ const th=await goTo(c.throne.x,c.throne.z,{label:'Climbing to the throne of '+nm,r:2.2}); if(!th.ok){ fails++; res.push(nm+' throne: '+th.why); } }""",
  """      if(c.throne){ let th={ok:true};
        for(const p of (c.keepRoute||[])){ th=await goTo(p.x,p.z,{label:'Climbing to the throne of '+nm,r:1.4,timeout:60}); if(!th.ok) break; }
        if(th.ok) th=await goTo(c.throne.x,c.throne.z,{label:'Climbing to the throne of '+nm,r:2.2});
        if(!th.ok){ fails++; res.push(nm+' throne: '+th.why); } }""")

# ---- (18 Dec, the bots' townsfolk count) a fire's guards keep to the land ----
# Round a fire that is not a capital its guards walk a round of six points, about fifty metres out, and the round took no
# notice of water: in a town astride a river (seed 31337, the Dominion's river town at 926,-481) its first point lay in the
# middle of the channel and the next across it, so the guards were set down in the river and walked its flat bed toward
# the far bank for ever. A round's points now stay on the fire's own ground (one with water between it and the fire comes
# back to the dry ground before the water's edge), and no one is set down over deep water: a place in it gives way to the
# nearest dry ground with nothing standing on it.
r("""function spawnUnit(kind,fid,x,z,role,extra){""",
  """// (a place over deep water gives way to the nearest dry ground with nothing standing on it, within 40 m; null: none needed)
function dryNear(x,z){
  if(!(groundAt(x,z)<-1.2&&deckAt(x,z)<-1e8)) return null;
  for(let r=1.5;r<=40;r+=1.5){ const n=Math.ceil(6.283*r/1.5);
    for(let i=0;i<n;i++){ const a=i/n*6.283, px=x+Math.cos(a)*r, pz=z+Math.sin(a)*r, g=groundAt(px,pz), d=deckAt(px,pz);
      if((g>=-0.3||d>-1e8)&&navStep(px,pz,Math.max(g,d))) return {x:px,z:pz}; } }
  return null;
}
// (a point of a fire's round with water between it and the fire comes back toward the fire, to the dry ground 3 m short
// of the water's edge; one with none stays where it was)
function landward(t,x,z){
  const dx=x-t.x, dz=z-t.z, L=Math.hypot(dx,dz)||1;
  for(let k=1;;k=Math.min(L,k+1)){ if(groundAt(t.x+dx*k/L,t.z+dz*k/L)<-0.3){ const s=Math.max(0,k-3); return {x:t.x+dx*s/L,z:t.z+dz*s/L}; } if(k>=L) return {x,z}; }
}
function spawnUnit(kind,fid,x,z,role,extra){
  { const d=dryNear(x,z); if(d){ x=d.x; z=d.z; } }""")
r("""      else { const rr=Math.max(TOWER_CLEAR[t.tier]+3,t.r*0.55), a0=i*2.1+0.3, route=[]; for(let k=0;k<6;k++){ const a=a0+k*1.047; route.push({x:t.x+Math.cos(a)*rr*(k%2?0.8:1),z:t.z+Math.sin(a)*rr*(k%2?0.8:1)}); }""",
  """      else { const rr=Math.max(TOWER_CLEAR[t.tier]+3,t.r*0.55), a0=i*2.1+0.3, route=[]; for(let k=0;k<6;k++){ const a=a0+k*1.047; route.push(landward(t,t.x+Math.cos(a)*rr*(k%2?0.8:1),t.z+Math.sin(a)*rr*(k%2?0.8:1))); }""")
# (the bots' townsfolk count knows a bridge's deck and the stonework over a river from the water, and fails when more than a
# few stand in deep water; it says where the first one is)
r("""      if(groundAt(m.x,m.z)<-1.3&&!frozen()) wet++;""",
  """      if(groundAt(m.x,m.z)<-1.3&&!frozen()&&deckAt(m.x,m.z)<-1e8&&!(m.y>0.3)&&!(FAUNA[m.kind]&&FAUNA[m.kind].water)&&!m.ridden){ wet++; if(!wetAt) wetAt=Math.round(m.x)+','+Math.round(m.z)+' ('+m.kind+(m.role?' '+m.role:'')+')'; }""")
r("""    let stuck=0, wet=0, inWall=0, n=0; const where={};""","""    let stuck=0, wet=0, inWall=0, n=0, wetAt=''; const where={};""")
r("""    return {ok:stuck<=Math.max(2,n*0.05)&&inWall<=Math.max(1,n*0.03), info:n+' folk: '+stuck+' stuck'+(stuck?' ('+Object.entries(where).map(([k,v])=>v+' in '+k).join(', ')+')':'')+', '+wet+' in deep water, '+inWall+' inside walls'};""",
  """    return {ok:stuck<=Math.max(2,n*0.05)&&inWall<=Math.max(1,n*0.03)&&wet<=Math.max(1,n*0.03), info:n+' folk: '+stuck+' stuck'+(stuck?' ('+Object.entries(where).map(([k,v])=>v+' in '+k).join(', ')+')':'')+', '+wet+' in deep water'+(wet?' (first at '+wetAt+')':'')+', '+inWall+' inside walls'};""")
# ---- (18 Dec, the bots' roads test) a road from a mountain path's foot is tried before it is laid (parts/roads23.js,
# spurStep23): the test hooks count the roads refused (n), the feet left without one (lost), and keep where each was refused
# when asked to (log) ----
r("""bots:BOTS,realmsGrow,""","""bots:BOTS,spurStep23,realmsGrow,""")

# ---- (18 Dec, smooth frames) clearing a place makes no land: land not yet made leaves a cleared place bare when it is made ----
# A dragon's nest set at the top of a high peak's path cleared the ground round it, and objsNear made the trees and rocks of
# the land there to do it: far off and unseen, a frame of 20 to 32 ms with the path's own laying (tests/play/hitches.test.mjs).
# mkObj leaves anything in a cleared place dead as it is made, so only the land already made needs clearing now.
r("""  clearZones.push({x:r2(x),z:r2(z),r});
  for(const o of objsNear(x,z,r+1)) if(Math.hypot(o.x-x,o.z-z)<r){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; writeObj(o); }
}""","""  clearZones.push({x:r2(x),z:r2(z),r});
  const R=r+1, cx0=Math.floor((x-R)/CHUNK), cx1=Math.floor((x+R)/CHUNK), cz0=Math.floor((z-R)/CHUNK), cz1=Math.floor((z+R)/CHUNK);
  for(let cz=cz0;cz<=cz1;cz++) for(let cx=cx0;cx<=cx1;cx++){ const c=chunks.get(ck(cx,cz)); if(!c||!c.objs) continue;
    for(const o of c.objs) if(o.alive&&Math.hypot(o.x-x,o.z-z)<r){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; writeObj(o); } }
}""")

# ---- (18 Dec, smooth frames) a chunk's ground in short slices: the test hooks ----
r("""bots:BOTS,spurStep23,realmsGrow,""","""bots:BOTS,spurStep23,terrainGen,colorGen,realmsGrow,""")

# ---- (18 Dec, smooth frames) carved land worked out in short slices ----
# Where the rock is carved a chunk's ground is tens of thousands of triangles (world 2024's at 600,400: over 30,000), and
# three slices of its working out were whole passes over every corner: the colours softened, the normals softened, the
# paving softened. Each took 11 to 20 ms in one go (tests/play/hitches.test.mjs). They pause every few thousand corners
# now, and come out the same.
r("""    for(let i=0;i<n;i++){ const k=ks[i]=(Math.round(pos[i*3]*8)*73856093)^(Math.round(pos[i*3+1]*8)*19349663)^(Math.round(pos[i*3+2]*8)*83492791); let s=acc.get(k); if(!s){ s=[0,0,0,0]; acc.set(k,s); } s[0]+=a[i*3]; s[1]+=a[i*3+1]; s[2]+=a[i*3+2]; s[3]++; }
    for(let i=0;i<n;i++){ const s=acc.get(ks[i]); a[i*3]=""","""    for(let i=0;i<n;i++){ if((i&4095)===4095) yield; const k=ks[i]=(Math.round(pos[i*3]*8)*73856093)^(Math.round(pos[i*3+1]*8)*19349663)^(Math.round(pos[i*3+2]*8)*83492791); let s=acc.get(k); if(!s){ s=[0,0,0,0]; acc.set(k,s); } s[0]+=a[i*3]; s[1]+=a[i*3+1]; s[2]+=a[i*3+2]; s[3]++; }
    yield;
    for(let i=0;i<n;i++){ if((i&4095)===4095) yield; const s=acc.get(ks[i]); a[i*3]=""")
r("""        if(cityNear.length) for(let f=0;f<N;f++){ if(info[f*6+5]) continue;""","""        if(cityNear.length) for(let f=0;f<N;f++){ if((f&1023)===1023) yield; if(info[f*6+5]) continue;""")
r("""          for(let i=0;i<n;i++){ const k=ks[i]=(Math.round(pos[i*3]*8)*73856093)^(Math.round(pos[i*3+1]*8)*19349663)^(Math.round(pos[i*3+2]*8)*83492791); let s=acc.get(k); if(!s){ s=[0,0]; acc.set(k,s); } s[0]+=pv[i]; s[1]++; }""",
  """          for(let i=0;i<n;i++){ if((i&4095)===4095) yield; const k=ks[i]=(Math.round(pos[i*3]*8)*73856093)^(Math.round(pos[i*3+1]*8)*19349663)^(Math.round(pos[i*3+2]*8)*83492791); let s=acc.get(k); if(!s){ s=[0,0]; acc.set(k,s); } s[0]+=pv[i]; s[1]++; }
          yield;""")
r("""          for(let i=0;i<n;i++){ const s=acc.get(ks[i]); pv[i]=s[0]/s[1]; } } }""","""          for(let i=0;i<n;i++){ if((i&4095)===4095) yield; const s=acc.get(ks[i]); pv[i]=s[0]/s[1]; } } }""")
r("""function smoothNormals(geo){
  const P=geo.attributes.position.array""","""function smoothNormals(geo){ const g=smoothNormalsGen(geo); while(!g.next().done); }
function* smoothNormalsGen(geo){
  const P=geo.attributes.position.array""")
r("""  for(let i=0;i<n;i++){ const k=ks[i]=key(i); let a=acc.get(k); if(!a){ a=[0,0,0]; acc.set(k,a); } a[0]+=N[i*3]; a[1]+=N[i*3+1]; a[2]+=N[i*3+2]; }
  for(let i=0;i<n;i++){ const a=acc.get(ks[i]),""","""  for(let i=0;i<n;i++){ if((i&4095)===4095) yield; const k=ks[i]=key(i); let a=acc.get(k); if(!a){ a=[0,0,0]; acc.set(k,a); } a[0]+=N[i*3]; a[1]+=N[i*3+1]; a[2]+=N[i*3+2]; }
  yield;
  for(let i=0;i<n;i++){ if((i&4095)===4095) yield; const a=acc.get(ks[i]),""")
r("geo.computeVertexNormals(); yield; smoothNormals(geo); geo.computeBoundingSphere();","geo.computeVertexNormals(); yield; yield* smoothNormalsGen(geo); geo.computeBoundingSphere();")
r("""bots:BOTS,spurStep23,terrainGen,colorGen,realmsGrow,""","""bots:BOTS,spurStep23,terrainGen,colorGen,stepMap,minimap,cityMapColor,cityDecorBlocked,colHit,cityOf,aiSite,expand,facTowers,buildDecor,buildDecorGen,disposeDecor,flattenRoad,onRoad,get dJob(){ return dJob; },get objWant(){ return OBJWANT; },realmsGrow,""")
# The round map draws its rows while the frame has the time for them (one row at least): 2 ms a frame, not ten rows whatever
# they cost (9 to 18 ms over carved land or a town).
r("""function stepMap(M,rows){""","""function stepMap(M,rows,ms){
  const t0=ms?performance.now():0;""")
r("""  for(let n=0;n<rows&&M.row<Sz;n++,M.row++){
    const y=M.row; let hl=0;""","""  for(let n=0;n<rows&&M.row<Sz;n++,M.row++){
    if(n&&ms&&performance.now()-t0>ms) break;
    const y=M.row; let hl=0;""")
r("""stepMap(minimap,10); mapPrewarm(); } rtMark('maps');""","""stepMap(minimap,10,2); mapPrewarm(); } rtMark('maps');""")
# The map's colours and the grass and trees over a town try only the footprints of the point's own grid square (footHit,
# the same answer: a footprint holding a point is filed under that point's square), not each of a great city's thousand.
r("""  if(c.foot&&c.foot.some(w=>!w.door&&colHit(w,x,z,0.01))) return "#a0563c";""","""  if(c.foot&&footHit(c,x,z,0.01,w=>!w.door)) return "#a0563c";""")
r("""  if(c.foot&&c.foot.some(w=>colHit(w,x,z,0.3))) return true;""","""  if(c.foot&&footHit(c,x,z,0.3)) return true;""")
# A realm looking for a place for a lumber camp, a mine or its next fire counts the trees and rocks round the spots it
# tries only where the land is made (objsNearMade): it made the land there (up to twenty-four spots, four chunks each,
# 5 to 41 ms at once). Land it would look at that is not made yet is made after, one chunk a frame while no ground is
# being built round the player (objWantStep), for the realm's next look (an economy tick later). A place for a new fire
# on land not yet made is weighed without its trees and rocks.
r("""function objsNear(x,z,r){""","""const OBJWANT=new Set();
function objsNearMade(x,z,r){
  const cx0=Math.floor((x-r)/CHUNK), cx1=Math.floor((x+r)/CHUNK), cz0=Math.floor((z-r)/CHUNK), cz1=Math.floor((z+r)/CHUNK); let ok=true;
  for(let cz=cz0;cz<=cz1;cz++) for(let cx=cx0;cx<=cx1;cx++){ const c=chunks.get(ck(cx,cz)); if(!c||!c.objs){ OBJWANT.add(ck(cx,cz)); ok=false; } }
  return ok?objsNear(x,z,r):null;
}
function objWantStep(){
  if(!OBJWANT.size||gJob) return;
  for(const k of OBJWANT){ OBJWANT.delete(k); const c=chunks.get(k); if(c&&c.objs) continue; chunkAt(Math.floor(k/65536)-32768,(k%65536)-32768); return; }
}
function objsNear(x,z,r){""")
r("""    if(type==='lumber'&&objsNear(x,z,22).filter(o=>isWoody(o.t)).length<6) continue;""","""    if(type==='lumber'){ const near=objsNearMade(x,z,22); if(!near||near.filter(o=>isWoody(o.t)).length<6) continue; }""")
r("""    if(type==='mine'){ const pm=planMine(x,z,Math.random()*6.283), rocks=objsNear(x,z,22).filter(o=>isRock(o.t));""","""    if(type==='mine'){ const near=objsNearMade(x,z,22); if(!near) continue; const pm=planMine(x,z,Math.random()*6.283), rocks=near.filter(o=>isRock(o.t));""")
r("""const reg=regionAt(x,z,groundAt(x,z),moistAt(x,z),0), near=objsNear(x,z,20);""","""const reg=regionAt(x,z,groundAt(x,z),moistAt(x,z),0), near=objsNearMade(x,z,20)||[];""")
r("""streamChunks(focusX,focusZ,running?1:3); rtMark('chunks');""","""streamChunks(focusX,focusZ,running?1:3); objWantStep(); rtMark('chunks');""")

# A chunk's grass, flowers and bushes (its decor) are made a row a step (buildDecorGen), and while playing a few rows a
# frame (dJob, 3 ms a frame) instead of all at once as it comes within 120 m (about 10 ms in one frame, a frame in forty
# on a run through new land). They come out as made at once. A job whose chunk lost its decor meanwhile (disposeDecor
# counts c.decorV), went out of range or got its decor some other way is dropped.
r("""function buildDecor(c){
  const lists={grass:[],flower:[],fern:[],reed:[],shrub:[],tall:[],spike:[]};
  const x0=c.cx*CHUNK, z0=c.cz*CHUNK, N=CHUNK/2;
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){""","""function buildDecor(c){ const g=buildDecorGen(c); while(!g.next().done); }
function* buildDecorGen(c){
  const lists={grass:[],flower:[],fern:[],reed:[],shrub:[],tall:[],spike:[]};
  const x0=c.cx*CHUNK, z0=c.cz*CHUNK, N=CHUNK/2;
  for(let j=0;j<N;j++){ if(j) yield; for(let i=0;i<N;i++){""")
r("""    else if(r>0.66&&r<0.66+0.22*drift&&forest<0.8) lists.grass.push(item);
  }
  // order flowers so a season can show a prefix of them""","""    else if(r>0.66&&r<0.66+0.22*drift&&forest<0.8) lists.grass.push(item);
  } }
  // order flowers so a season can show a prefix of them""")
r("""function disposeDecor(c){ if(!c.decor) return; c.decor=null;""","""function disposeDecor(c){ c.decorV=(c.decorV||0)+1; if(!c.decor) return; c.decor=null;""")
r("""function streamChunks(px,pz,budget){""","""let dJob=null;
function streamChunks(px,pz,budget){""")
r("""    if(!c.decor&&w[0]<=DECOR_R*DECOR_R&&built<(budget<=1?1:budget+1)){ const _t=performance.now(); buildDecor(c);""","""    if(budget<=1&&!c.decor&&w[0]<=DECOR_R*DECOR_R){ if(!dJob) dJob={c,g:buildDecorGen(c),v:c.decorV||0}; }
    else if(!c.decor&&w[0]<=DECOR_R*DECOR_R&&built<(budget<=1?1:budget+1)){ const _t=performance.now(); buildDecor(c);""")
r("""  for(const c of chunks.values()){
    const dx=c.cx-pcx, dz=c.cz-pcz, d2=dx*dx+dz*dz;
    if(c.decor&&d2>(DECOR_R+1)**2) disposeDecor(c);""","""  if(dJob){ const c=dJob.c, dx=c.cx-pcx, dz=c.cz-pcz;
    if(c.decor||(c.decorV||0)!==dJob.v||dx*dx+dz*dz>(DECOR_R+1)**2||chunks.get(ck(c.cx,c.cz))!==c) dJob=null;
    else { const t0=performance.now(); for(;;){ if(dJob.g.next().done){ dJob=null; PROF.decorJobs=(PROF.decorJobs||0)+1; break; } if(performance.now()-t0>3) break; }
      const d=performance.now()-t0; if(d>(PROF.decorStepMax||0)) PROF.decorStepMax=d; } }
  for(const c of chunks.values()){
    const dx=c.cx-pcx, dz=c.cz-pcz, d2=dx*dx+dz*dz;
    if(c.decor&&d2>(DECOR_R+1)**2) disposeDecor(c);""")

# A chunk's grass half made by the job (dJob) is made again when anything makes it stale, as made grass is thrown away:
# a road laid across it (markTrail, relayStep), a house or camp set down on it (addStruct), a town's ground cleared
# (clearCityGround), an inn's ground (innMesh), its objects settled on new ground (settleObjs). Each of these asked
# disposeDecor only of a chunk that had its grass; disposeDecor counts c.decorV either way, and the job stops when it moves.
r("""    o.y=ny; writeObj(o);
  }
  if(c.decor) disposeDecor(c);
}""","""    o.y=ny; writeObj(o);
  }
  disposeDecor(c);
}""")
r("""    if(ch.decor) disposeDecor(ch); ch.terrainDirty=true; ch.colorKey='';""","""    disposeDecor(ch); ch.terrainDirty=true; ch.colorKey='';""")
r("""if(ch){ ch.colorKey=''; ch.terrainDirty=true; if(ch.decor) disposeDecor(ch); } }
  relayJob=null;""","""if(ch){ ch.colorKey=''; ch.terrainDirty=true; disposeDecor(ch); } }
  relayJob=null;""")
r("""    if(c.decor) disposeDecor(c);
  }
  wallsFor=-1;""","""    disposeDecor(c);
  }
  wallsFor=-1;""")
r("""for(const c of chunks.values()) if(c.decor&&Math.abs(c.cx*CHUNK+CHUNK/2-x)<CHUNK/2+R&&""","""for(const c of chunks.values()) if((c.decor||dJob&&dJob.c===c)&&Math.abs(c.cx*CHUNK+CHUNK/2-x)<CHUNK/2+R&&""")
r("""for(const c of chunks.values()) if(c.decor&&Math.abs(c.cx*CHUNK+CHUNK/2-n.x)<CHUNK/2+12&&""","""for(const c of chunks.values()) if((c.decor||dJob&&dJob.c===c)&&Math.abs(c.cx*CHUNK+CHUNK/2-n.x)<CHUNK/2+12&&""")

# Laying a road's ground (flattenRoad) cell by cell: the same road map, in the same order, and the same squares touched in
# the same order, in well under half the time (a long road took up to 11 ms in one go, a foot road's trial slice up to 13),
# in arrays kept from one road to the next.
r("""function flattenRoad(pts,touched,mtn,hsIn,force){""","""// (the arrays the road laying works in are kept and reused, grown as needed: making them afresh for every stretch of
// every road kept the garbage collector busy, and frames slow, while the first roads were laid)
const FLATB={B:new Int32Array(256),cnt:new Int32Array(8192),at:new Int32Array(8192),seen:new Uint8Array(8192),vc:new Int32Array(8192),vk:new Int32Array(8192),vt:new Float64Array(8192),vd:new Float64Array(8192),ord:new Int32Array(8192),tf:new Int32Array(64)};
function flatBuf(k,n){ let a=FLATB[k]; if(a.length<n){ a=FLATB[k]=new a.constructor(Math.max(n,a.length*2)); } return a; }
function flattenRoad(pts,touched,mtn,hsIn,force){""")

r("""  for(let k=0;k<pts.length-1;k++){
    const [ax,az]=pts[k], [bx,bz]=pts[k+1], dx=bx-ax, dz=bz-az, L2=dx*dx+dz*dz||1;
    const i0=Math.floor((Math.min(ax,bx)-SH)/CELL), i1=Math.ceil((Math.max(ax,bx)+SH)/CELL), j0=Math.floor((Math.min(az,bz)-SH)/CELL), j1=Math.ceil((Math.max(az,bz)+SH)/CELL);
    for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){
      const x=i*CELL, z=j*CELL, tc=CITIES.length?cityOf(x,z,force?3:10):null;
      if(tc&&!(GEN>=18&&tc.grid&&tc.gS&&Math.max(Math.abs(x-tc.x),Math.abs(z-tc.z))>tc.gS+3)) continue;   // near a town wall the town's own slope stands; a road doesn't dig into it (world version 18: a square-walled town's ground ends at its wall, so its gate roads are laid right up to the gate; they used to stop 25 m short in grass)
      const t=clamp(((x-ax)*dx+(z-az)*dz)/L2,0,1), d=Math.hypot(x-(ax+dx*t),z-(az+dz*t)); if(d>SH) continue;
      const w=d<=HW?1:1-smooth(HW,SH,d), h=lerp(hs[k],hs[k+1],t), key=gk(i,j), old=roadH.get(key);
      // a mountain path keeps its shelf where other roads meet it
      if(old&&old[3]&&!mtn&&old[1]>0.25) continue;
      if(old&&!mtn&&!force&&old[1]>=0.95) continue;   // where roads cross, the first one laid keeps its surface
      if(force||!old||(mtn&&!old[3]&&w>=0.4)||w>old[1]+1e-3||(Math.abs(w-old[1])<=1e-3&&d<old[2])) roadH.set(key,mtn?[r2(h),w,d,1]:[r2(h),Math.max(w,force&&old?old[1]:0),d]);
      if(touched) touched.add(ck(Math.floor(x/CHUNK),Math.floor(z/CHUNK)));
    }
  }
""","""  // (cell by cell, with the same answers as segment by segment. A cell was looked at by every segment whose box held it,
  // and each time the towns were searched for it; now each segment notes only the cells within reach of it, each cell
  // takes its own visits together in the order of the road's segments, as they always came, and is written once. The
  // cells are laid down in the order they were first reached, so the road map keeps the order the easing goes by, and
  // the squares touched are noted in the order they were first touched. The road is taken 64 segments at a time, which
  // gives the same answers, since a later piece's visits all came after an earlier piece's)
  const NS=pts.length-1, SHM=SH*SH*(1+1e-9)+1e-9, pad=force?3:10;
  for(let s0=0;s0<NS;s0+=64){ const s1=Math.min(NS,s0+64), B=flatBuf('B',(s1-s0)*4); let I0=Infinity,I1=-Infinity,J0=Infinity,J1=-Infinity,NV=0;
    for(let k=s0;k<s1;k++){ const ax=pts[k][0], az=pts[k][1], bx=pts[k+1][0], bz=pts[k+1][1], q=(k-s0)*4;
      const i0=Math.floor((Math.min(ax,bx)-SH)/CELL), i1=Math.ceil((Math.max(ax,bx)+SH)/CELL), j0=Math.floor((Math.min(az,bz)-SH)/CELL), j1=Math.ceil((Math.max(az,bz)+SH)/CELL);
      B[q]=i0; B[q+1]=i1; B[q+2]=j0; B[q+3]=j1; NV+=(i1-i0+1)*(j1-j0+1); if(i0<I0) I0=i0; if(i1>I1) I1=i1; if(j0<J0) J0=j0; if(j1>J1) J1=j1; }
    const NJ=J1-J0+1, NC=(I1-I0+1)*NJ, cnt=flatBuf('cnt',NC+1), vc=flatBuf('vc',NV), vk=flatBuf('vk',NV), vt=flatBuf('vt',NV), vd=flatBuf('vd',NV); let nv=0; cnt.fill(0,0,NC+1);
    for(let k=s0;k<s1;k++){ const ax=pts[k][0], az=pts[k][1], dx=pts[k+1][0]-ax, dz=pts[k+1][1]-az, L2=dx*dx+dz*dz||1, q=(k-s0)*4;
      for(let i=B[q];i<=B[q+1];i++){ const x=i*CELL; for(let j=B[q+2];j<=B[q+3];j++){
        const z=j*CELL, t=clamp(((x-ax)*dx+(z-az)*dz)/L2,0,1), ex=x-(ax+dx*t), ez=z-(az+dz*t); if(ex*ex+ez*ez>SHM) continue;
        const d=Math.hypot(ex,ez); if(d>SH) continue;
        const c=(i-I0)*NJ+(j-J0); vc[nv]=c; vk[nv]=k; vt[nv]=t; vd[nv]=d; nv++; cnt[c+1]++; } } }
    // only the towns that reach this stretch are asked (in their own order, so the same one answers)
    const X0=I0*CELL, X1=I1*CELL, Z0=J0*CELL, Z1=J1*CELL, CC=[];
    for(const c of CITIES){ const r=c.R+pad, qx=c.x<X0?X0:c.x>X1?X1:c.x, qz=c.z<Z0?Z0:c.z>Z1?Z1:c.z; if((qx-c.x)*(qx-c.x)+(qz-c.z)*(qz-c.z)<r*r+1) CC.push(c); }
    for(let c=0;c<NC;c++) cnt[c+1]+=cnt[c];
    const at=flatBuf('at',NC), ord=flatBuf('ord',nv); for(let c=0;c<NC;c++) at[c]=cnt[c]; for(let v=0;v<nv;v++) ord[at[vc[v]]++]=v;
    const seen=flatBuf('seen',NC), CX0=Math.floor(X0/CHUNK), CZ0=Math.floor(Z0/CHUNK), NCZ=Math.floor(Z1/CHUNK)-CZ0+1, NTF=(Math.floor(X1/CHUNK)-CX0+1)*NCZ, tf=touched?flatBuf('tf',NTF):null; seen.fill(0,0,NC); if(tf) tf.fill(-1,0,NTF);
    for(let v0=0;v0<nv;v0++){ const c=vc[v0]; if(seen[c]) continue; seen[c]=1;
      const i=I0+Math.floor(c/NJ), j=J0+c%NJ, x=i*CELL, z=j*CELL; let tc=null;
      for(let n=0;n<CC.length;n++){ const cc=CC[n], r=cc.R+pad; if((x-cc.x)*(x-cc.x)+(z-cc.z)*(z-cc.z)<r*r){ tc=cc; break; } }
      if(tc&&!(GEN>=18&&tc.grid&&tc.gS&&Math.max(Math.abs(x-tc.x),Math.abs(z-tc.z))>tc.gS+3)) continue;   // near a town wall the town's own slope stands; a road doesn't dig into it (world version 18: a square-walled town's ground ends at its wall, so its gate roads are laid right up to the gate; they used to stop 25 m short in grass)
      const key=gk(i,j), old0=roadH.get(key); let has=!!old0, ch=has?old0[0]:0, cw=has?old0[1]:0, cd=has?old0[2]:0, cm=has?old0[3]:undefined, set=false, first=-1;
      for(let p=cnt[c];p<cnt[c+1];p++){ const v=ord[p], d=vd[v];
        // a mountain path keeps its shelf where other roads meet it
        if(has&&cm&&!mtn&&cw>0.25) continue;
        if(has&&!mtn&&!force&&cw>=0.95) continue;   // where roads cross, the first one laid keeps its surface
        const w=d<=HW?1:1-smooth(HW,SH,d);
        if(force||!has||(mtn&&!cm&&w>=0.4)||w>cw+1e-3||(Math.abs(w-cw)<=1e-3&&d<cd)){ const k=vk[v]; ch=r2(lerp(hs[k],hs[k+1],vt[v])); cw=mtn?w:Math.max(w,force&&has?cw:0); cd=d; cm=mtn?1:undefined; has=true; set=true; }
        if(first<0) first=v; }
      if(set) roadH.set(key,mtn?[ch,cw,cd,1]:[ch,cw,cd]);
      if(tf&&first>=0){ const s=(Math.floor(x/CHUNK)-CX0)*NCZ+(Math.floor(z/CHUNK)-CZ0); if(tf[s]<0||first<tf[s]) tf[s]=first; } }
    if(tf){ const L=[]; for(let s=0;s<NTF;s++) if(tf[s]>=0) L.push(s); L.sort((a,b)=>tf[a]-tf[b]); for(const s of L) touched.add(ck(CX0+Math.floor(s/NCZ),CZ0+s%NCZ)); }
  }
""")

# ---- the bots, played over and over (seed 20261218: "could not reach the bakery: stuck repeatedly") ----
# The far realms test set the player down 60 m off a fire's corner to watch a great host come, and left them there: on that
# world inside a house of another realm's town, whose doorway the step-by-step path finder (a 1 m grid) cannot thread.
# Each test now starts where the one before it found the player: the far test puts them back where it found them.
r("""  T.far=async()=>{
    const bad=[], n=FAR.length,""","""  T.far=async()=>{
    const px0=player.x, pz0=player.z;
    const bad=[], n=FAR.length,""")
r("""    if(FAR.length!==n||!FAR.find(f=>f.id===fr.id).built) bad.push('far realms lost on loading');
""","""    if(FAR.length!==n||!FAR.find(f=>f.id===fr.id).built) bad.push('far realms lost on loading');
    place(px0,pz0); await tick(3);
""")
# The bakery test went to the first bakery in the list of towns, though a bot that has lit its own fire is sworn to its own
# realm, and every other realm's gates shut on it (v133): it stood at the capital's gates. It goes, as a player would,
# to the nearest bakery in a town that lets it in (its own, an ally's, or one with no gates); where there is none (seed 7:
# every bakery stands inside another realm's walls), to the nearest, as that realm's ally for the visit, as the tour goes.
r("""  T.shop=async()=>{
    for(const c of CITIES){ const h=c.houses.find(h=>h.shop==='baker'); if(!h) continue;
      const p=hw(h,shopX(h),h.d/2+1.1); const w=await goTo(p.x,p.z,{label:'Going to the bakery',r:1.2}); if(!w.ok) return {ok:false,info:'could not reach the bakery: '+w.why};
      give('coins',10); const b=inv.bread||0; face(h.x,h.z); await tick(2);
      const a=getActions().find(a=>/bread/i.test(a.label)); if(!a) return {ok:false,info:'no bakery trade offered at its counter'};
      a.run(); return {ok:(inv.bread||0)>b, info:'bought bread'};
    }
    return {ok:true,info:'no bakery in this world'};
  };""","""  T.shop=async()=>{
    const far=c=>Math.hypot(c.x-player.x,c.z-player.z), open=c=>!c.gates.length||!gateHostile(c,player);
    const L=CITIES.filter(c=>c.houses.some(h=>h.shop==='baker')).sort((a,b)=>far(a)-far(b)), c=L.find(open)||L[0];
    if(!c) return {ok:true,info:'no bakery in this world'};
    const pk=!open(c)&&c.t&&c.t.fac&&player.fac?relKey(player.fac,c.t.fac):null, had=pk?pacts[pk]:1; if(!had) pacts[pk]=1;
    try{
      const h=c.houses.find(h=>h.shop==='baker'), p=hw(h,shopX(h),h.d/2+1.1); const w=await goTo(p.x,p.z,{label:'Going to the bakery',r:1.2}); if(!w.ok) return {ok:false,info:'could not reach the bakery: '+w.why};
      give('coins',10); const b=inv.bread||0; face(h.x,h.z); await tick(2);
      const a=getActions().find(a=>/bread/i.test(a.label)); if(!a) return {ok:false,info:'no bakery trade offered at its counter'};
      a.run(); return {ok:(inv.bread||0)>b, info:'bought bread'+(had?'':' (as an ally of '+((facById[c.t.fac]||{}).name||'its realm')+')')};
    } finally { if(!had) delete pacts[pk]; }
  };""")

# ---- (18 Dec, the bots on seed 90210: "no town grew round your Town Square") a new world's towns keep room for a town of
# the player's own round a fire lit anywhere within 40 m of the start (startGap23 in parts/roads23.js, asked by the river
# and hill sites too). Only new worlds: every town's place is saved with its world, and so is the start ----
r("""(avoid&&Math.hypot(avoid.x-px,avoid.z-pz)<K.R+50)) continue;""","""(avoid&&Math.hypot(avoid.x-px,avoid.z-pz)<K.R+startGap23())) continue;""")

# ---- (18 Dec, #40) a realm founding a town in its lands leaves room for a town round every fire of a player's realm that
# has none yet: a Town Square grows one only with no other town within the two towns' reach and 20 m more (playerTown).
# Measured over forty days of growth in six worlds: one realm's new town in 73 stood within that of such a fire ----
r("""    if(Math.hypot(s.x-player.x,s.z-player.z)<K.R+60) continue;
""","""    if(Math.hypot(s.x-player.x,s.z-player.z)<K.R+60) continue;
    if(towers.some(o=>!o.city&&humanRealm(facById[o.fac])&&Math.hypot(o.x-s.x,o.z-s.z)<K.R+cityK('town').R+20)) continue;
""")

# ---- (18 Dec, #41) a new world's roads are searched for in play a slice at a time, and the slices are kept short: the
# search up a mountain gave the frame back every 150 of its steps (5 to 12 ms a slice, the most of a new world's road
# work), the way between towns every 128 (parts/roads23.js, now 32) ----
r("""    if(++n%150===0) yield null;
""","""    if(++n%30===0) yield null;
""")

# ---- (18 Dec, the visual pass) the triangle that closes each end of the storybook roof was drawn from outside only.
# Under a home's roof there is always a ceiling, on every floor, so from a room it is never seen; but an open roof on
# posts (the village well, the saw and ice-cutting sheds, a lych gate, a door's canopy, a keep's porch and its court's
# well, a ram's frame) is seen from under it, and from beside the well one saw the sky through its far end. Those roofs
# take a second shape (CGEO.prismO) whose ends have their inner faces as well, on vertices of their own so they are lit
# from under the roof; the homes keep the plain shape, so no town gains a triangle it never shows ----
r("""const PRISM=(()=>{
  const NS=7, NZ=6, EX=0.575, ZX=0.538, pos=[], idx=[];""","""const prismGeo=open=>{
  const NS=7, NZ=6, EX=0.575, ZX=0.538, pos=[], idx=[];""")
r("""  for(const zs of [1,-1]){ const base=pos.length/3; pos.push(0,-0.02,zs*0.5); for(let i=-NS;i<=NS;i++){ const u=Math.abs(i)/NS*(0.5/EX); pos.push(Math.sign(i)*0.5*Math.abs(i)/NS,Math.max(0,prof(u))*sag(0.5),zs*0.5); }
    for(let i=0;i<2*NS;i++){ const p=base+1+i, q=p+1; if(zs>0) idx.push(base,q,p); else idx.push(base,p,q); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.roof=true; return g; })();""","""  for(const zs of [1,-1]) for(const inn of open?[false,true]:[false]){ const base=pos.length/3; pos.push(0,-0.02,zs*0.5); for(let i=-NS;i<=NS;i++){ const u=Math.abs(i)/NS*(0.5/EX); pos.push(Math.sign(i)*0.5*Math.abs(i)/NS,Math.max(0,prof(u))*sag(0.5),zs*0.5); }
    for(let i=0;i<2*NS;i++){ const p=base+1+i, q=p+1; if((zs>0)!==inn) idx.push(base,q,p); else idx.push(base,p,q); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.roof=true; return g; };
const PRISM=prismGeo(false), PRISMO=prismGeo(true);""")
r("""prism:PRISM,ball:""","""prism:PRISM,prismO:PRISMO,ball:""")
r("""b.roof(CGEO.prism,0,2.8,-1.4,3.4,1.2,6,Math.PI/2,'#7a5236');""","""b.roof(CGEO.prismO,0,2.8,-1.4,3.4,1.2,6,Math.PI/2,'#7a5236');""")
r("""b.roof(CGEO.prism,0,2.6,-0.7,3,1,4.6,Math.PI/2,'#7a5236');""","""b.roof(CGEO.prismO,0,2.6,-0.7,3,1,4.6,Math.PI/2,'#7a5236');""")
r("""b.roof(CGEO.prism,0,2.8,0,2.6,1.2,4.4,0,'#6b4f37'); b.put(B,0,2.75,0,2.2,0.1,4,0,'#5a4434');""","""b.roof(CGEO.prismO,0,2.8,0,2.6,1.2,4.4,0,'#6b4f37'); b.put(B,0,2.75,0,2.2,0.1,4,0,'#5a4434');""")
r("""put(B,CGEO.prism,D.dx,D.dh+0.27,d/2+0.36,Math.PI/2,1.2,0.52,D.dw+1.1,rc,HR);""","""put(B,CGEO.prismO,D.dx,D.dh+0.27,d/2+0.36,Math.PI/2,1.2,0.52,D.dw+1.1,rc,HR);""")
r("""put(B,CGEO.prism,0,2.35,0,Math.PI/2,1.5,0.8,2.5,'#7a5236');""","""put(B,CGEO.prismO,0,2.35,0,Math.PI/2,1.5,0.8,2.5,'#7a5236');""")
r("""put(B,CGEO.prism,0,2.32,0,Math.PI/2,1.7,0.95,3.3,'#6f6c69');""","""put(B,CGEO.prismO,0,2.32,0,Math.PI/2,1.7,0.95,3.3,'#6f6c69');""")
r("""P.push({g:CGEO.prism,m:TRS(0,Y0+ph+0.5,(K/2+pz)/2+0.2,0,2*px+1.6,2.2,pz-K/2+0.9),c:roofC});""","""P.push({g:CGEO.prismO,m:TRS(0,Y0+ph+0.5,(K/2+pz)/2+0.2,0,2*px+1.6,2.2,pz-K/2+0.9),c:roofC});""")
r("""P.push({g:CGEO.prism,m:TRS(wx,2.6,wz,0,2.8,0.9,1.6),c:'#7a5236'});""","""P.push({g:CGEO.prismO,m:TRS(wx,2.6,wz,0,2.8,0.9,1.6),c:'#7a5236'});""")

# ---- (18 Dec, the visual pass) the path's page put a lone "Nothing" beside your level before your first gift: the
# gifts' place stays empty until there is one ----
r("""<em>'+g.fx(gift(g.id))+'</em></span>').join('')||'<span class="muted">Nothing</span>')+'</div></div><div class="chs">';""","""<em>'+g.fx(gift(g.id))+'</em></span>').join(''))+'</div></div><div class="chs">';""")

# ---- (18 Dec, late in a world) an army's way was searched for all at once, in the frame the army was raised, sent home
# or re-aimed, and for every army in the field when a new host took over: by road, and failing that across the land,
# up to 45,000 steps (seed 4242 aged 21 days: a frame of 200 ms, raiseArmy → astar; a new world's army on a fire away
# from the towns, 100 to 190 ms). It is now searched for a few ms a frame (armyJobs); until it is found the army stands
# where it was. And those searches mostly failed: the way from the road up to a fire on high ground was searched for
# from the road, where the low ground round it costs far less than the climb, so the search spent its 9,000 steps there
# and never climbed; the army then walked straight from its capital, 1.7 to 2.8 km over rivers and hills. An army's
# way is now searched for by road as before, then by road from the far end (from the fire down), then by road as far as
# the roads go and from there by a way searched for boldly from the fire (straight on only where none is found); across
# the land as before only if all of those fail ----
# (byRoad23 is searched for a slice at a time as well, its legs off the road with it; byRoad23() answers as before)
r("""function byRoad23(x0,z0,x1,z1){
  const W=net23();""","""function byRoad23(x0,z0,x1,z1){ const G=byRoad23Gen(x0,z0,x1,z1,false); let r=G.next(); while(!r.done) r=G.next(); return r.value; }
// loose: an end may be up to 600 m from the roads (not 240), and the leg between it and the roads is searched for from
// that end, boldly (heading for the road more than weighing the climb), and walked straight only where no way is found
function* byRoad23Gen(x0,z0,x1,z1,loose){
  const W=net23();""")
r("""} else { const p=near(x,z,240); if(p>=0) out.push(""","""} else { const p=near(x,z,loose?600:240); if(p>=0) out.push(""")
r("""for(const s of S){ D.set(s[0],s[1]); src.set(s[0],s); H.push([s[1],s[0]]); } let best=1e12, bt=null;
  while(H.size){ const [d,i]=H.pop();""","""for(const s of S){ D.set(s[0],s[1]); src.set(s[0],s); H.push([s[1],s[0]]); } let best=1e12, bt=null, pops=0;
  while(H.size){ if((++pops&255)===0) yield null; const [d,i]=H.pop();""")
r("""} else { const a=astar(x0,z0,M[0][0],M[0][1],'near',9000); if(!a) return null; M=a.concat(M.slice(1)); }""",
  """} else { const a=loose?((yield* astarGen(x0,z0,M[0][0],M[0][1],'near',20000,2.5,new Map()))||[[x0,z0],M[0]]):(yield* astarGen(x0,z0,M[0][0],M[0][1],'near',9000,undefined,new Map())); if(!a) return null; M=a.concat(M.slice(1)); }""")
r("""} else { const e=M[M.length-1], a=astar(e[0],e[1],x1,z1,'near',9000); if(!a) return null; M=M.concat(a.slice(1)); }""",
  """} else { const e=M[M.length-1], a=loose?((yield* astarGen(x1,z1,e[0],e[1],'near',20000,2.5,new Map()))||[[x1,z1],e]).reverse():(yield* astarGen(e[0],e[1],x1,z1,'near',9000,undefined,new Map())); if(!a) return null; M=M.concat(a.slice(1)); }""")
r("""function raiseArmy(fac,from,target,n,arch){
  if(n<4) return null;
  const route=astar(from.x,from.z,target.x,target.z,'caravan',45000)||[[from.x,from.z],[target.x,target.z]];
  const a={id:++armySeq,fac,n,arch:arch||Math.floor(n*0.25),x:from.x,z:from.z,route,idx:0,target:target.id,state:'march',vis:[],home:{x:from.x,z:from.z},t:0};
  armies.push(a);""","""function* armyPathGen(x0,z0,x1,z1){
  if(GEN>=23&&Math.hypot(x1-x0,z1-z0)>250){
    let p=yield* byRoad23Gen(x0,z0,x1,z1,false); if(p) return p;
    p=yield* byRoad23Gen(x1,z1,x0,z0,false); if(p) return p.reverse();
    p=yield* byRoad23Gen(x0,z0,x1,z1,true); if(p) return p;
  }
  return yield* astarGen(x0,z0,x1,z1,'near',45000,undefined,new Map());
}
function armyPath(x0,z0,x1,z1){ const G=armyPathGen(x0,z0,x1,z1); let r=G.next(); while(!r.done) r=G.next(); return r.value; }
// the armies whose way is being searched for; armyJobs(ms) works on them for ms, and answers whether any is left
const ARMYJ=new Set();
function armyRoute(a,x1,z1){ a.route=[[a.x,a.z]]; a.idx=0; a._rj=armyPathGen(a.x,a.z,x1,z1); a._rjFrom=[a.x,a.z]; a._rjTo=[x1,z1]; ARMYJ.add(a); }
function armyJobs(ms){
  const t0=performance.now();
  for(const a of ARMYJ){
    if(!a._rj||a.gone||!armies.includes(a)){ ARMYJ.delete(a); a._rj=null; continue; }
    let r=a._rj.next(); while(!r.done&&performance.now()-t0<ms) r=a._rj.next();
    if(!r.done) return true;
    ARMYJ.delete(a); a._rj=null; const R=r.value||[a._rjFrom,a._rjTo]; let bi=0, bd=Infinity;
    for(let k=0;k<R.length;k++){ const d=Math.hypot(R[k][0]-a.x,R[k][1]-a.z); if(d<bd){ bd=d; bi=k; } }
    a.route=R; a.idx=bi;
    if(performance.now()-t0>=ms) break;
  }
  return ARMYJ.size>0;
}
function raiseArmy(fac,from,target,n,arch){
  if(n<4) return null;
  const a={id:++armySeq,fac,n,arch:arch||Math.floor(n*0.25),x:from.x,z:from.z,route:[[from.x,from.z]],idx:0,target:target.id,state:'march',vis:[],home:{x:from.x,z:from.z},t:0};
  armies.push(a); armyRoute(a,target.x,target.z);""")
r("""function armyHome(a){ a.state='home'; const cap=capitalOf(a.fac); if(cap){ a.route=astar(a.x,a.z,cap.x,cap.z,'caravan',45000)||[[a.x,a.z],[cap.x,cap.z]]; a.idx=0; } }""",
  """function armyHome(a){ a.state='home'; const cap=capitalOf(a.fac); if(cap) armyRoute(a,cap.x,cap.z); }""")
r("""      a.state='home'; const cap=capitalOf(a.fac); if(cap){ a.route=astar(a.x,a.z,cap.x,cap.z,'caravan',45000)||[[a.x,a.z],[cap.x,cap.z]]; a.idx=0; }
    }""","""      armyHome(a);
    }""")
# (an army whose way is still being searched for keeps its place on the way it has: on the next to come, it takes up
# the point nearest where it stands, so an army moved meanwhile goes on from there)
r("""const p=a.route[a.idx]; if(p&&Math.hypot(p[0]-a.x,p[1]-a.z)<6) a.idx++;""","""const p=a.route[a.idx]; if(p&&!a._rj&&Math.hypot(p[0]-a.x,p[1]-a.z)<6) a.idx++;""")
r("""if(p&&a.state!=="battle"){ const dx=p[0]-a.x, dz=p[1]-a.z, d=Math.hypot(dx,dz), st=3*dt;""","""if(p&&a.state!=="battle"&&!a._rj){ const dx=p[0]-a.x, dz=p[1]-a.z, d=Math.hypot(dx,dz), st=3*dt;""")
r("""else { a.route=astar(a.x,a.z,T.x,T.z,'caravan',45000)||[[a.x,a.z],[T.x,T.z]]; a.idx=0; }""","""else armyRoute(a,T.x,T.z);""")
r("""  if(!guest){ armyT+=dt; if(armyT>=0.5){ armyTick(armyT); armyT=0; } }""","""  if(!guest){ armyT+=dt; if(armyT>=0.5){ armyTick(armyT); armyT=0; } if(ARMYJ.size) armyJobs(2); }""")
r("""BEASTS,raiseArmy,""","""BEASTS,raiseArmy,armyJobs,armyPath,""")

# (18 Dec, the bots on seed 31337) a drill that found the player fallen: "only 0 troops came", and the walk after it
# logged a death to "wolves in the dark" with no wolf there. Nothing between two bot tests raised a fallen player (the
# drill heals you, but a fallen player stays fallen and no troops come to one), and the bots name a death by the last
# blow taken (player.cause), which a death that is no blow (lost to the deep) never set: that wolf was the fight
# test's, minutes before. die() now names the death; the bots raise a fallen player before their next test, and log it.
r("""  player.alive=false; player.rig.g.visible=false; if(player.boat){""","""  player.alive=false; if(cause) player.cause=cause; player.rig.g.visible=false; if(player.boat){""")
r("""      for(const k of list){
        const t0=performance.now(), g0=time; let r;""","""      for(const k of list){
        if(!player.alive){ release(); log('death',{at:placeName(player.x,player.z),x:Math.round(player.x),z:Math.round(player.z),cause:player.cause||'?',before:k}); respawn(); await tick(3); }
        const t0=performance.now(), g0=time; let r;""")

# (18 Dec, the bots on seed 27182) the tour's ride to a far town is set down at the road point in a ring round the town
# nearest the bot: its own function (dropOff), so a test can ask where it sets one down.
r("""      if(Math.hypot(c.anchor.x-player.x,c.anchor.z-player.z)>350||wayLen(route(c.anchor.x,c.anchor.z))>900){ let best=null, bd=1e9; const R0=(c.grid?c.gS*1.42:c.R)+25, R1=R0+70;
        for(const r of roads){ if(r.mtn) continue; for(const [x,z] of r.pts){ const d=Math.hypot(x-c.x,z-c.z); if(d<R0||d>R1) continue; const dp=Math.hypot(x-player.x,z-player.z); if(dp<bd){ bd=dp; best=[x,z]; } } }
        if(best){ place(best[0],best[1]); await tick(10); } }""","""      if(Math.hypot(c.anchor.x-player.x,c.anchor.z-player.z)>350||wayLen(route(c.anchor.x,c.anchor.z))>900){ const best=dropOff(c);
        if(best){ place(best[0],best[1]); await tick(10); } }""")
r("""  T.tour=async()=>{""","""  // where a ride to a far town sets one down: a road just outside it
  function dropOff(c){ let best=null, bd=1e9; const R0=(c.grid?c.gS*1.42:c.R)+25, R1=R0+70;
    for(const r of roads){ if(r.mtn) continue; for(const [x,z] of r.pts){ const d=Math.hypot(x-c.x,z-c.z); if(d<R0||d>R1) continue; const dp=Math.hypot(x-player.x,z-player.z); if(dp<bd){ bd=dp; best=[x,z]; } } }
    return best; }
  T.tour=async()=>{""")
r("""  return {run,watch,stop:()=>{stopReq=true;},goTo,route,roadRoute,T,get last(){return report;}};""","""  return {run,watch,stop:()=>{stopReq=true;},goTo,route,roadRoute,dropOff,T,get last(){return report;}};""")

# (18 Dec, seed 27182) the ride set the bot down on a road that only passes by the Ashen Dominion's town, 100 m from its
# north-west gate, and the way in by the roads went 4.2 km round to the south gate: "too slow (175s for 375m)". A ride
# sets one down on a road that leads into the town (one with a point in it), on any road only where none does.
r("""  function dropOff(c){ let best=null, bd=1e9; const R0=(c.grid?c.gS*1.42:c.R)+25, R1=R0+70;
    for(const r of roads){ if(r.mtn) continue; for(const [x,z] of r.pts){ const d=Math.hypot(x-c.x,z-c.z); if(d<R0||d>R1) continue; const dp=Math.hypot(x-player.x,z-player.z); if(dp<bd){ bd=dp; best=[x,z]; } } }
    return best; }""","""  function dropOff(c){ const R0=(c.grid?c.gS*1.42:c.R)+25, R1=R0+70, into=r=>r.pts.some(([x,z])=>cityOf(x,z,6)===c);
    for(const lead of [true,false]){ let best=null, bd=1e9;
      for(const r of roads){ if(r.mtn||(lead&&!into(r))) continue; for(const [x,z] of r.pts){ const d=Math.hypot(x-c.x,z-c.z); if(d<R0||d>R1) continue; const dp=Math.hypot(x-player.x,z-player.z); if(dp<bd){ bd=dp; best=[x,z]; } } }
      if(best) return best; }
    return null; }""")

# (18 Dec, the visual pass's deferred minor) the opening descends from the air over the start, and the thick grass round
# you (the living meadow, 36 m across) was drawn from its first moment: from 50 m up it showed as a dark disc on the
# paler land, the first thing a new player saw (seed 777: the ground round the start at 0.57 of the brightness of the land
# beyond). The grass now grows in as the camera comes down (uA, from nothing at 55% of the descent to full at 85%);
# outside the opening it is always full, so play is as it was.
r("""const U={uT:{value:0},uMe:{value:new THREE.Vector4(0,0,0,1)},uR:{value:R},uK:{value:1},uW:{value:1}};""","""const U={uT:{value:0},uMe:{value:new THREE.Vector4(0,0,0,1)},uR:{value:R},uK:{value:1},uW:{value:1},uA:{value:1}};""")
r("""uniform float uT,uR,uK,uW; uniform vec4 uMe;""","""uniform float uT,uR,uK,uW,uA; uniform vec4 uMe;""")
r("""float sz=aP.w*fd*step(fract(aC.w*7.31),uK);""","""float sz=aP.w*fd*uA*step(fract(aC.w*7.31),uK);""")
r("""U.uK.value=QUAL.lvl>=2?0.45:QUAL.lvl===1?0.72:1;""","""U.uK.value=QUAL.lvl>=2?0.45:QUAL.lvl===1?0.72:1; U.uA.value=INTRO.on?smooth(0.55,0.85,INTRO.t/INTRO.d):1;""")

# The meadow's far edge: the thick grass's blades carry their own green (the blade picture's colour, squared, on the
# land's tint) and are lit as thin leaves (light through them), the land's grass only the tint, lit as ground; so past
# the 36 m of blades the land showed as a paler, yellower band. The land's grass is drawn in the blades' colour and lit
# as they are (MDW.tint: a factor on its tint and its share of light through it, uGF) where the thick grass grows
# (`grow`, worked out with the land's colours: the biome's grass, none on paths, ploughed land, corn and vegetable
# fields or a city's trodden ground, less on the bare earth at a house's walls; on the far backdrop by its biome).
# Set each frame with the grass: none on the title or in deep winter (no blades; the land as it was), and grown in
# with the opening's grass from the air
r("""const PAINTU={snow:{value:new THREE.Vector4(0,0,0,0)},""","""const PAINTU={gf:{value:new THREE.Vector4(1,1,1,0)},snow:{value:new THREE.Vector4(0,0,0,0)},""")
r("""vec3 gA; vec2 gN; float gW, gR, gH;""","""uniform vec4 uGF; varying float vGrow; vec3 gA; vec2 gN; float gW, gR, gH, gG;""")
r("""gR+=rough*hw; gW+=hw; }""","""gR+=rough*hw; gW+=hw; if(L<0.5||abs(L-2.0)<0.5) gG+=hw; }""")
r("""gA=vec3(0.0); gN=vec2(0.0); gW=0.0001; gR=0.0; gH=0.0;""","""gA=vec3(0.0); gN=vec2(0.0); gW=0.0001; gR=0.0; gH=0.0; gG=0.0;""")
r("""vec3 gc=mix(c2*vec3(1.08,0.96,0.66),c2*vec3(0.66,0.86,0.66),n2)*mac*0.86;""","""vec3 gc=mix(c2*vec3(1.08,0.96,0.66),c2*vec3(0.66,0.86,0.66),n2)*mac*0.86*mix(vec3(1.0),uGF.xyz,vGrow);""")
r("""A=mix(A,R,k); nw=normalize""","""A=mix(A,R,k); gG*=1.0-k; nw=normalize""")
r("""sAO=mix(0.6,1.0,smoothstep(0.0,0.5,hh)); sRough=ro; sWN=nw; sOn=1.0; c=sqrt(max(A,0.0)); }""","""sAO=mix(0.6,1.0,smoothstep(0.0,0.5,hh)); sRough=ro; sWN=nw; sOn=1.0; sTrans=gG/gW*uGF.w*vGrow; c=sqrt(max(A,0.0)); }""")
r("""const landShader=sh=>{ clayShader(sh); sh.vertexShader='attribute float pave;\\nvarying float vPave;\\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\\nvPave=pave;');""","""const landShader=sh=>{ clayShader(sh); sh.uniforms.uGF=PAINTU.gf; sh.vertexShader='attribute float pave;\\nattribute float grow;\\nvarying float vPave;\\nvarying float vGrow;\\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\\nvPave=pave; vGrow=grow;');""")
r("""uK:{value:1},uW:{value:1},uA:{value:1}};""","""uK:{value:1},uW:{value:1},uA:{value:1},uGF:PAINTU.gf};""")
r("""return {N,S,n,mesh,U,p4,c4,aP,aC,at,off,ptr:0,ci:1e9,cj:1e9,roll:0,key:'',on}; })();""","""return {N,S,n,mesh,U,p4,c4,aP,aC,at,off,ptr:0,ci:1e9,cj:1e9,roll:0,key:'',on,tint:[0.30,0.48,0.05,0.6]}; })();""")
r("""function meadowTick(dt){ const M=MDW; M.mesh.visible=""","""function meadowTick(dt){ const M=MDW, gk=running&&SB.w<0.6?(INTRO.on?smooth(0.55,0.85,INTRO.t/INTRO.d):1):0, t=M.tint; PAINTU.gf.value.set(lerp(1,t[0],gk),lerp(1,t[1],gk),lerp(1,t[2],gk),t[3]*gk); M.mesh.visible=""")
# how thick the meadow grows on a biome at a height (as mdwCell has it), for the land's own grass colour
r("""function mdwCell(i,j){""","""function mdwDensity(bio,h){ if(h<0.85||h>44||h>SB.snow-3) return 0; let d=bio===B_DESERT||bio===B_MESA||bio===B_ICE?0:bio===B_TUNDRA?0.25:bio===B_TAIGA?0.42:bio===B_SAVANNA?0.85:bio===B_SWAMP?0.75:bio===REG_CLAY?0.25:1; if(h<1.9) d*=0.5; return d; }
function mdwCell(i,j){""")
r("""geo.setAttribute('pave',new THREE.BufferAttribute(new Float32Array(nf*3),1));""","""geo.setAttribute('pave',new THREE.BufferAttribute(new Float32Array(nf*3),1)); geo.setAttribute('grow',new THREE.BufferAttribute(new Float32Array(nf*3),1));""")
r("""const info=T.info, a=T.terrain.geometry.attributes.color.array, pos=T.terrain.geometry.attributes.position.array;""","""const info=T.info, a=T.terrain.geometry.attributes.color.array, pos=T.terrain.geometry.attributes.position.array, GA=T.terrain.geometry.attributes.grow, gw=GA?GA.array:new Float32Array(T.nf*3);""")
r("""const o=f*6, kind=info[o+5];""","""const o=f*6, kind=info[o+5]; let gv=0;""")
r("""      if(cityNear.length&&!isPath&&info[o+1]>0.8) for(const cc of cityNear){ if(cc.kind==='village'||cc.site) continue; const dx=fpx-cc.x, dz=fpz-cc.z; if(dx*dx+dz*dz<cc.R*cc.R){ tmpC.lerp(CITY_DUST,0.26+0.3*vnoise(fpx/5.5,fpz/5.5,61)); break; } }""","""      gv=isPath?0:mdwDensity(info[o+4],info[o])*smooth(0.72,0.86,info[o+1]);
      if(cityNear.length&&!isPath&&info[o+1]>0.8) for(const cc of cityNear){ if(cc.kind==='village'||cc.site) continue; const dx=fpx-cc.x, dz=fpz-cc.z; if(dx*dx+dz*dz<cc.R*cc.R){ tmpC.lerp(CITY_DUST,0.26+0.3*vnoise(fpx/5.5,fpz/5.5,61)); gv=0; break; } }""")
r("""if(fl) fieldColor(fl,tmpC,info[o+3]); }""","""if(fl){ fieldColor(fl,tmpC,info[o+3]); if(fl.B.kind===1||fl.B.kind===2||fl.B.kind===5) gv=0; } }""")
r("""if(k>0) tmpC.lerp(APRON_C,Math.min(1,0.85*k*(0.45+1.1*vnoise(fpx/3.1,fpz/3.1,57)))); }""","""if(k>0){ const am=Math.min(1,0.85*k*(0.45+1.1*vnoise(fpx/3.1,fpz/3.1,57))); tmpC.lerp(APRON_C,am); gv*=1-am; } }""")
r("""for(let v=0;v<3;v++){ a[f*9+v*3]=tmpC.r; a[f*9+v*3+1]=tmpC.g; a[f*9+v*3+2]=tmpC.b; }""","""for(let v=0;v<3;v++){ a[f*9+v*3]=tmpC.r; a[f*9+v*3+1]=tmpC.g; a[f*9+v*3+2]=tmpC.b; gw[f*3+v]=gv; }""")
r("""if(!s){ s=[0,0,0,0]; acc.set(k,s); } s[0]+=a[i*3]; s[1]+=a[i*3+1]; s[2]+=a[i*3+2]; s[3]++; }""","""if(!s){ s=[0,0,0,0,0]; acc.set(k,s); } s[0]+=a[i*3]; s[1]+=a[i*3+1]; s[2]+=a[i*3+2]; s[3]++; s[4]+=gw[i]; }""")
r("""a[i*3+2]=a[i*3+2]*0.06+s[2]/s[3]*0.94; } }""","""a[i*3+2]=a[i*3+2]*0.06+s[2]/s[3]*0.94; gw[i]=s[4]/s[3]; } }""")
r("""  T.terrain.geometry.attributes.color.needsUpdate=true;
}
const dummy=new THREE.Object3D()""","""  T.terrain.geometry.attributes.color.needsUpdate=true; if(GA) GA.needsUpdate=true;
}
const dummy=new THREE.Object3D()""")
# the far backdrop: grass by its biome, none over a city
r("""FARL.job={cx,cz,k:0,n,pos:new Float32Array(n*3),col:new Float32Array(n*3)};""","""FARL.job={cx,cz,k:0,n,pos:new Float32Array(n*3),col:new Float32Array(n*3),grow:new Float32Array(n)};""")
r("""let c=mapColor(h,m,h,biomeAt(x,z,h,m,0)); if(CITIES.length){ const cc=cityMapColor(x,z); if(cc) c=tmpC.set(cc); }""","""const bio=biomeAt(x,z,h,m,0); let c=mapColor(h,m,h,bio), gv=mdwDensity(bio,h); if(CITIES.length){ const cc=cityMapColor(x,z); if(cc){ c=tmpC.set(cc); gv=0; } } J.grow[J.k]=gv;""")
r("""g.setAttribute('color',new THREE.BufferAttribute(J.col,3)); g.setIndex(idx);""","""g.setAttribute('color',new THREE.BufferAttribute(J.col,3)); g.setAttribute('grow',new THREE.BufferAttribute(J.grow,1)); g.setIndex(idx);""")

# A corn plot's crop round you: the thick grass drew a corn plot's crop as tufts of the wild grass's colour the year
# round, so round you a plot of ripe wheat showed dark green (2.6 times greener against red than the plot, 0.42 of its
# brightness) and only past the 36 m of tufts gold; the lifted peas in autumn and the bare plots at the end of winter
# grew them too. A plot's tufts take the plot's own colour (fieldColor: corn, fallow, pasture), on a corn plot as its rows
# are through the year: shoots in spring, the ripe crop in summer (the peas lower), stubble in autumn where the wheat and
# barley stood, none on bare earth (the lifted peas, the plots in winter, market greens in winter). The ripe crop and the
# stubble, drawn by the land as bare earth, are drawn so by the tufts (the blade picture's own green left out, a factor
# uCK on the colour and its share of light through it); the green rows (shoots, peas) as the wild grass is, the land
# under them tinted as the grass's is (`grow`)
r("""const _mc=new THREE.Color();""","""const _mc=new THREE.Color();
// a corn plot's crop as the thick grass draws it, by the season and the row's crop (as fieldColor has them): how thick it
// stands (d), how tall (s), drawn as the land's bare earth (b: the ripe crop, stubble) or green (g: shoots, peas)
const CROP_T=[{d:0.75,s:0.5,b:0,g:1},{d:0.85,s:0.62,b:0,g:1},{d:0.9,s:1.0,b:1,g:0},{d:0.55,s:0.32,b:1,g:0},{d:0,s:0,b:0,g:0}];
function cropTuft(fl){ const B=fl.B, g=(Math.floor((B.along?fl.v:fl.u)/(FB_L*2))+B.crop)%3, s=SB.s; return s===0?CROP_T[0]:s===1?CROP_T[g===2?1:2]:s===2&&g!==2?CROP_T[3]:CROP_T[4]; }""")
r("""const corn=fl&&fl.B.kind===2; if(fl&&fl.B.kind===1) d=0; else if(corn) d=0.8;""","""const corn=fl&&fl.B.kind===2, ct=corn?cropTuft(fl):null; if(fl&&fl.B.kind===1) d=0; else if(corn) d=ct.d; else if(fl&&fl.B.kind===5&&SB.s===3) d=0;""")
r("""*(bio===B_SAVANNA?1.3:corn?0.72:1);""","""*(bio===B_SAVANNA?1.3:corn?ct.s:1);""")
r("""terrainColor(h,0.97,m,0.5,_mc,bio,0,x,z); const v=0.95+0.16*hash2(i,j,615); M.c4[k*4]=_mc.r*v; M.c4[k*4+1]=_mc.g*v; M.c4[k*4+2]=_mc.b*v*0.95; M.c4[k*4+3]=r1*6.283; }""","""terrainColor(h,0.97,m,0.5,_mc,bio,0,x,z); let crop=0; if(fl&&fl.B.kind>=2&&fl.B.kind<=4){ fieldColor(fl,_mc,0.5); if(corn&&ct.b&&fl.m>2.9) crop=100; } const v=0.95+0.16*hash2(i,j,615); M.c4[k*4]=_mc.r*v; M.c4[k*4+1]=_mc.g*v; M.c4[k*4+2]=_mc.b*v*0.95; M.c4[k*4+3]=r1*6.283+crop; }""")
r("""uniform float uT,uR,uK,uW,uA; uniform vec4 uMe; varying float vH; varying vec3 vG; varying vec2 vMu;\\n'""","""uniform float uT,uR,uK,uW,uA; uniform vec4 uMe; varying float vH; varying vec3 vG; varying vec2 vMu; varying float vCrop;\\n'""")
r("""'vec3 transformed=position; vH=aH; vG=aC.rgb; vMu=uv;',""","""'vec3 transformed=position; vH=aH; vG=aC.rgb; vMu=uv; vCrop=step(50.0,aC.w);',""")
r("""uniform sampler2DArray tL; varying float vH; varying vec3 vG; varying vec2 vMu;\\n'""","""uniform sampler2DArray tL; uniform vec4 uCK; varying float vH; varying vec3 vG; varying vec2 vMu; varying float vCrop;\\n'""")
r("""vec3 c2=vG*vG, gt=mix(c2*vec3(1.08,0.96,0.66),c2*vec3(0.66,0.86,0.66),n2)*(0.74+0.34*n1+0.18*n2);""","""vec3 c2=vG*vG, gt=mix(mix(c2*vec3(1.08,0.96,0.66),c2*vec3(0.66,0.86,0.66),n2),c2*uCK.xyz,vCrop)*(0.74+0.34*n1+0.18*n2);""")
r("""diffuseColor.rgb=sqrt(gt*t.rgb*t.rgb*mix(3.6,5.6,vH)*mix(0.82,1.2,vnz(vClayP.xz*1.1))); sTrans=0.4+0.4*vH;""","""vec3 t2=t.rgb*t.rgb; t2=mix(t2,vec3(dot(t2,vec3(0.2126,0.7152,0.0722))),vCrop); diffuseColor.rgb=sqrt(gt*t2*mix(3.6,5.6,vH)*mix(0.82,1.2,vnz(vClayP.xz*1.1))); sTrans=(0.4+0.4*vH)*mix(1.0,uCK.w,vCrop);""")
r("""uA:{value:1},uGF:PAINTU.gf};""","""uA:{value:1},uGF:PAINTU.gf,uCK:{value:new THREE.Vector4(1.8,1.8,2.6,0.35)}};""")
# the land under a corn plot's green rows (shoots, peas) tinted as the wild grass's is, the tufts on it drawn as the grass
r("""if(fl){ fieldColor(fl,tmpC,info[o+3]); if(fl.B.kind===1||fl.B.kind===2||fl.B.kind===5) gv=0; } }""","""if(fl){ fieldColor(fl,tmpC,info[o+3]); if(fl.B.kind===1||fl.B.kind===5||(fl.B.kind===2&&!cropTuft(fl).g)) gv=0; } }""")

# The bots never ate: a whole run (half an hour of play and more) starved you in the safety test, a death no play would
# come to, raised and logged. A hungry bot stops to eat, as you would (food under 20: a meal, logged)
r("""      if(stopReq) throw new Error('stopped');
      if(watching) await new Promise(r=>requestAnimationFrame(()=>r()));""","""      if(stopReq) throw new Error('stopped');
      if(player&&player.alive&&player.food<20){ log('meal',{food:Math.round(player.food),x:Math.round(player.x),z:Math.round(player.z)}); player.food=100; }
      if(watching) await new Promise(r=>requestAnimationFrame(()=>r()));""")

# A tower stands astride the wall walk with a passage through it, walled at its sides up at the walk; those side walls had a
# top and no bottom, so they stood from the ground up, and their ends stood out past the round tower's foot (0.8 m at a gate
# tower): unseen corners at the foot of every tower (seed 31337: the tour stopped dead 2 m short of a gateway against one;
# seed 4242: 1585 of 2979 points on open ground just outside a tower pushed a walker away). They stand from the walk up
r("""col({x:x+ix*sd*1.75,z:z+iz*sd*1.75,rot:ry,hx:1.6,hz:0.22,hi:TOP+2.6,city:c,br:3});""","""col({x:x+ix*sd*1.75,z:z+iz*sd*1.75,rot:ry,hx:1.6,hz:0.22,lo:TOP,hi:TOP+2.6,city:c,br:3});""")
r("""col({x:t.x+ix*sd*2.1,z:t.z+iz*sd*2.1,rot:t.ry,hx:2,hz:0.22,hi:TOP+2.6,city:c,br:3});""","""col({x:t.x+ix*sd*2.1,z:t.z+iz*sd*2.1,rot:t.ry,hx:2,hz:0.22,lo:TOP,hi:TOP+2.6,city:c,br:3});""")
r("""col({x:gx+ox*2.1,z:gz+oz*2.1,rot:ry,hx:2,hz:0.22,hi:TOP+2.6,city:c,br:3});""","""col({x:gx+ox*2.1,z:gz+oz*2.1,rot:ry,hx:2,hz:0.22,lo:TOP,hi:TOP+2.6,city:c,br:3});""")
r("""col({x:x-ox*sd*1.75,z:z-oz*sd*1.75,rot:ry,hx:1.6,hz:0.22,hi:TOP+2.6,city:c,br:3});""","""col({x:x-ox*sd*1.75,z:z-oz*sd*1.75,rot:ry,hx:1.6,hz:0.22,lo:TOP,hi:TOP+2.6,city:c,br:3});""")

# A realm set a new building anywhere its claim reached, up to 3 m short of its edge. A fire's claim reaches 16 m past its
# town and the tall wall stands on that edge, and a farm (10.7 m from its middle) was set 12 to 13 m past the town: across
# the wall at every walled town (seed 4242: 67 of 362 places picked; seed 31337: the bots stood stuck between such a farm
# and the wall). Nothing a realm builds now stands across a realm wall or on the stairs up the inside of one
r("""    const h=groundAt(x,z); if(h<1.2||ownerAt(x,z)!==F.id||(CITIES.length&&cityOf(x,z,3))) continue;""","""    const h=groundAt(x,z); if(h<1.2||ownerAt(x,z)!==F.id||(CITIES.length&&cityOf(x,z,3))) continue;
    if(wallNear(x,z,footR(type)+3)) continue;""")
r("""// find a spot inside a kingdom's claim that suits a building
function aiSite(F,type){""","""// is a stretch of realm wall within r of (x,z) (to the nearest face of it)?
function wallNear(x,z,r){ const i0=Math.floor((x-r)/WG)-1, i1=Math.floor((x+r)/WG)+1, j0=Math.floor((z-r)/WG)-1, j1=Math.floor((z+r)/WG)+1;
  for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const L=wallGrid.get((i+5000)*10007+(j+5000)); if(L) for(const w of L){ if(!w.wall) continue;
    const dx=x-w.x, dz=z-w.z, c=Math.cos(w.rot), s=Math.sin(w.rot), lx=dx*c-dz*s, lz=dx*s+dz*c; if(Math.hypot(Math.max(0,Math.abs(lx)-w.hx),Math.max(0,Math.abs(lz)-w.hz))<r) return true; } }
  return false; }
// find a spot inside a kingdom's claim that suits a building
function aiSite(F,type){""")

# The roads meet at a great city, and with a fire of its own every other realm's gates shut on the bot: where the way by
# road had no way round (seeds 4242 and 993368, the Ashen Dominion's city), it went in at one gate and out at another,
# and the walker stood at the shut gate, was set down further on and stood at the next. Past a town whose gates shut on
# it the walk now goes round, a ring between the town's wall and the realm wall, a short step search from point to point
r("""    const across=(p,q)=>{ const c=cityOf(p.x,p.z,10)||cityOf(q.x,q.z,10)||cityOf((p.x+q.x)/2,(p.z+q.z)/2,10); return c?[...cityRoute(c,p.x,p.z,q.x,q.z).map(P)]:[q]; };""","""    const across=(p,q)=>{ const c=cityOf(p.x,p.z,10)||cityOf(q.x,q.z,10)||cityOf((p.x+q.x)/2,(p.z+q.z)/2,10); return c?[...cityRoute(c,p.x,p.z,q.x,q.z).map(P)]:[q]; };
    const shutOn=(p,q)=>{ const c=cityOf(p.x,p.z,10)||cityOf(q.x,q.z,10)||cityOf((p.x+q.x)/2,(p.z+q.z)/2,10); return c&&c!==ca&&c!==cb&&c.gates.length&&gateHostile(c,player)?c:null; };
    const round=(c,p,q)=>{ const Rr=townReach(c)+6, a0=Math.atan2(p.z-c.z,p.x-c.x); let da=Math.atan2(q.z-c.z,q.x-c.x)-a0; while(da>Math.PI) da-=6.2832; while(da<-Math.PI) da+=6.2832;
      const n=Math.max(1,Math.ceil(Math.abs(da)*Rr/10)), out=[]; let px=p.x, pz=p.z;
      for(let i=0;i<=n;i++){ const a=a0+da*i/n, x=c.x+Math.cos(a)*Rr, z=c.z+Math.sin(a)*Rr; out.push(...leg(px,pz,mobFloor(px,undefined,pz,0.4),x,z,()=>[{x,z}],6000)); px=x; pz=z; }
      out.push(...leg(px,pz,mobFloor(px,undefined,pz,0.4),q.x,q.z,()=>[q],6000)); return out; };""")
r("""const mid=[]; for(let k=0;k<rr.length;k++){ const q=rr[k]; if(k&&Math.hypot(q.x-rr[k-1].x,q.z-rr[k-1].z)>10){ const p=rr[k-1]; mid.push(...leg(p.x,p.z,mobFloor(p.x,undefined,p.z,0.4),q.x,q.z,()=>across(p,q))); } else mid.push(q); }""","""const mid=[]; for(let k=0;k<rr.length;k++){ const q=rr[k]; if(k&&Math.hypot(q.x-rr[k-1].x,q.z-rr[k-1].z)>10){ const p=rr[k-1], sc=shutOn(p,q); mid.push(...(sc?round(sc,p,q):leg(p.x,p.z,mobFloor(p.x,undefined,p.z,0.4),q.x,q.z,()=>across(p,q)))); } else mid.push(q); }""")

# A load takes down whatever of a realm's own stands in the way of its town (absorbStructs: a work, a hut or a fire within
# 3 m and its own reach of the town's edge), as a town growing over it does; but a realm set its new buildings from 4 m
# past its town's edge (aiSite: cityOf(x,z,3), on the town's round reach), so a market, a kiln, a lumber camp or a hut
# reached over that line and was gone after a save and load (seed 4242: 26 of 193 places picked; seed 27182: ten such
# standing after the bots' run, a new world's own claypit among them). One rule now says what stands in a town's way
# (inWayOf), and a realm builds nowhere in any town's way
r("""    const dx=s.x-c.x, dz=s.z-c.z;
    if(!(c.grid?Math.max(Math.abs(dx),Math.abs(dz))<c.gS+lim:Math.hypot(dx,dz)<(c.Rf?c.Rf(Math.atan2(dz,dx)):c.R)+lim)) continue;""","""    if(!inWayOf(c,s.x,s.z,lim)) continue;""")
r("""function absorbStructs(c){""","""// does (x,z) stand within lim of the town's edge or inside it (a square-built town by its square, any other by its wall)?
function inWayOf(c,x,z,lim){ const dx=x-c.x, dz=z-c.z; return c.grid?Math.max(Math.abs(dx),Math.abs(dz))<c.gS+lim:Math.hypot(dx,dz)<(c.Rf?c.Rf(Math.atan2(dz,dx)):c.R)+lim; }
function absorbStructs(c){""")
r("""    if(wallNear(x,z,footR(type)+3)) continue;""","""    if(wallNear(x,z,footR(type)+3)) continue;
    if(CITIES.some(c=>inWayOf(c,x,z,4+footR(type)*0.8))) continue;""")

# The bots' save test said only "fires 62→61" (seed 27182), counted after ten more ticks of play, so neither what was lost
# nor whether the load took it was known, and the run that found it was never seen again. It now names whatever the load
# itself took down, each with the town in whose way it stood (absorbStructs' own reach, wayLim)
r("""    const rad=tw?Math.max(TIERS[s.tier].col||0,TOWER_CLEAR[Math.min(s.tier,TOWER_CLEAR.length-1)]||2):footR(s.type)*0.8, lim=3+rad;""","""    const lim=wayLim(s);""")
r("""function absorbStructs(c){""","""// how far past a town's edge a work, a hut or a fire of its realm is in the town's way: 3 m and its own reach
function wayLim(s){ return 3+(s.type==='tower'?Math.max(TIERS[s.tier].col||0,TOWER_CLEAR[Math.min(s.tier,TOWER_CLEAR.length-1)]||2):footR(s.type)*0.8); }
function absorbStructs(c){""")
r("""    if(CITIES.some(c=>inWayOf(c,x,z,4+footR(type)*0.8))) continue;""","""    if(CITIES.some(c=>inWayOf(c,x,z,1+wayLim({type})))) continue;""")
r("""    const s=JSON.parse(JSON.stringify(serialize())), px=player.x, pz=player.z, nT=towers.length, nC=CITIES.length, coins=inv.coins||0;
    loadGame(s); await tick(10);
    const bad=[]; if(Math.hypot(player.x-px,player.z-pz)>2) bad.push('you moved'); if(towers.length!==nT) bad.push('fires '+nT+'→'+towers.length);""","""    const s=JSON.parse(JSON.stringify(serialize())), px=player.x, pz=player.z, nT=towers.length, nC=CITIES.length, coins=inv.coins||0, was=structs.slice();
    loadGame(s); const nT1=towers.length, gone=was.filter(o=>!structById.has(o.id)); await tick(10);
    const lostAs=o=>{ const c=CITIES.find(c=>c.t&&c.t.fac===o.fac&&inWayOf(c,o.x,o.z,wayLim(o)));
      return (o.type==='tower'?'fire #'+o.id+' ('+TIERS[o.tier].name+')':o.type+' #'+o.id)+' of '+(facById[o.fac]?facById[o.fac].name:'no realm')+' at '+Math.round(o.x)+','+Math.round(o.z)+(c?' in the way of '+townName(c):''); };
    const bad=[]; if(Math.hypot(player.x-px,player.z-pz)>2) bad.push('you moved'); if(nT1!==nT) bad.push('fires '+nT+'→'+nT1);
    if(gone.length) bad.push('the load took down '+gone.slice(0,6).map(lostAs).join('; ')+(gone.length>6?' and '+(gone.length-6)+' more':''));""")

# Seed 27182, the Ashen Dominion's city shut to the bot (it has a fire of its own), walks to an inn north of the city:
# - from its west side, 480 m off, the road nearest the bot ran the other way and the way by the roads was 4.3 km (the
#   travel test ran out of time), though the land between was open;
# - from its east side the nearest road was over 320 m off, and the way was the game's own path finder with the towns
#   left out (astar, CITIES emptied), which knows no walls: through the realm wall and along the city's wall, the walker
#   stalled four times ("stuck repeatedly"), and once inside the city.
# A walk under a kilometre now goes across the land by the step search, which knows the walls and the gates shut on you,
# where that way is there: in place of the path finder, and in place of the roads where they are over twice as long as
# the crow flies. (A cost on steps beside a wall, to keep the bots' searches off walls, was tried and not needed: from
# eight places round the city every walk got there without a stall with or without it.)
r("""    const leg=(ax,az,ay,bx,bz,fb,max)=>{ const n=navPath(ax,az,ay,bx,bz,{max:max||40000,fac:player.fac}); return n.reached?[...n.pts,{x:bx,z:bz}]:fb(); };""","""    const leg=(ax,az,ay,bx,bz,fb,max)=>{ const n=navPath(ax,az,ay,bx,bz,{max:max||40000,fac:player.fac}); return n.reached?[...n.pts,{x:bx,z:bz}]:fb(); };
    // under a kilometre: the way across the land, step by step (it knows the walls, and the gates shut on you)
    const D=Math.hypot(x1-x0,z1-z0), lenOf=a=>{ let L=0, px=x0, pz=z0; for(const q of a){ L+=Math.hypot(q.x-px,q.z-pz); px=q.x; pz=q.z; } return L; };
    const direct=()=>{ if(D>=1000) return null; const n=navPath(x0,z0,player.y,x1,z1,{max:200000,fac:player.fac}); return n.reached?[...n.pts,{x:x1,z:z1}]:null; };""")
r("""      return [...into,...mid,...out];""","""      const way=[...into,...mid,...out];
      if(D<1000&&lenOf(way)>2*D){ const alt=direct(); if(alt&&lenOf(alt)<lenOf(way)) return alt; }
      return way;""")
r("""    let sx=x0, sz=z0;
    if(ca&&ca.gates.length){ const g=outGate(ca,{x:x0,z:z0},x1,z1);""","""    { const alt=direct(); if(alt) return alt; }
    let sx=x0, sz=z0;
    if(ca&&ca.gates.length){ const g=outGate(ca,{x:x0,z:z0},x1,z1);""")

# The land is built in pieces 48 m across (chunks), and each one's slopes were smoothed over its own triangles only: a
# vertex on the edge between two pieces took only its own side's half of the slope, so the light stepped along every
# edge, a straight seam every 48 m (seed 2468: 4 to 6 degrees on average, up to 70). Grass hides it; on the desert's
# sand it showed as a lighter patch with a straight edge in every picture. The smoothing now counts the triangles of the
# cells just outside the piece as well (not drawn), so both sides of an edge take the same slope. Only the light changes:
# no ground moves. (A cave or arch cell just outside the piece is left out: rare, and its edge keeps its old light.)
r("""function* smoothNormalsGen(geo){""","""function* smoothNormalsGen(geo,ghost){""")
r("""  for(let i=0;i<n;i++){ if((i&4095)===4095) yield; const k=ks[i]=key(i); let a=acc.get(k); if(!a){ a=[0,0,0]; acc.set(k,a); } a[0]+=N[i*3]; a[1]+=N[i*3+1]; a[2]+=N[i*3+2]; }
  yield;""","""  for(let i=0;i<n;i++){ if((i&4095)===4095) yield; const k=ks[i]=key(i); let a=acc.get(k); if(!a){ a=[0,0,0]; acc.set(k,a); } a[0]+=N[i*3]; a[1]+=N[i*3+1]; a[2]+=N[i*3+2]; }
  // (the triangles just outside, nine numbers each: their facets count where they meet this piece's edge, as the next
  // piece's own do there; placed as the drawn ones are, in 32-bit floats, so the keys match)
  if(ghost) for(let t=0;t<ghost.length;t+=9){
    const ax=Math.fround(ghost[t]), ay=Math.fround(ghost[t+1]), az=Math.fround(ghost[t+2]), bx=Math.fround(ghost[t+3]), by=Math.fround(ghost[t+4]), bz=Math.fround(ghost[t+5]), cx=Math.fround(ghost[t+6]), cy=Math.fround(ghost[t+7]), cz=Math.fround(ghost[t+8]);
    const ux=cx-bx, uy=cy-by, uz=cz-bz, vx=ax-bx, vy=ay-by, vz=az-bz; let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx; const l=Math.hypot(nx,ny,nz); if(l<1e-9) continue; nx/=l; ny/=l; nz/=l;
    for(let q=0;q<9;q+=3){ const x=q?q===3?bx:cx:ax, y=q?q===3?by:cy:ay, z=q?q===3?bz:cz:az, a=acc.get((Math.round(x*16)*73856093)^(Math.round(y*16)*19349663)^(Math.round(z*16)*83492791)); if(a){ a[0]+=nx; a[1]+=ny; a[2]+=nz; } } }
  yield;""")
r("""  geo.computeVertexNormals(); yield; yield* smoothNormalsGen(geo); geo.computeBoundingSphere();""","""  // the cells round the piece, for the light on its edge (as the cells inside are laid: two triangles each)
  const ghost=[];
  for(let j=-1;j<=N;j++) for(let i=-1;i<=N;i++){ if(i>=0&&i<N&&j>=0&&j<N) continue; const gi=i0+i, gj=j0+j; if(cellFeat(gi,gj)) continue;
    const h00=gridH(gi,gj), h10=gridH(gi+1,gj), h01=gridH(gi,gj+1), h11=gridH(gi+1,gj+1), X0=gi*CELL, Z0=gj*CELL, X1=X0+CELL, Z1=Z0+CELL;
    ghost.push(X0,h00,Z0, X0,h01,Z1, X1,h10,Z0, X1,h10,Z0, X0,h01,Z1, X1,h11,Z1); }
  geo.computeVertexNormals(); yield; yield* smoothNormalsGen(geo,ghost); geo.computeBoundingSphere();""")

# Seed 2468's jungle at spring noon drew its floor as near pure green: saturation 0.98 against the temperate wood's 0.61,
# black trunks standing in neon grass (pictures of every land at noon, dusk and night). The jungle's ground colour was
# a pure green (hue 121, red no more than blue), the one green the critic's "a fifth less saturated" never reached; the
# thick grass draws the ground's colour squared, which strips out what little red there is, and the jungle's floor is
# nearly all shade, lit by the blue sky alone, where nothing softens a colour. Now the woods' yellow-green (hue 103 to
# 108), a little darker: in the shade the grass's colour comes out about as strong as the temperate wood's
r("""  jungle:['#3fa140','#36963a','#45983a','#55a044'],""",
  """  jungle:['#52823f','#4b7d3a','#5a7f3c','#578746'],   // (the jungle's floor, nearly all shade, drew neon: from a pure green to the woods' yellow-green, a little darker)""")

# Every land grew the one berry bush, in the temperate wilds' fresh lime green: bright on the taiga's snow under its dark
# pines, and on the tundra's pale grass among the dead trees (pictures of every land at noon). A bush now keeps the land
# it grew in (o.bio, set as it is placed: nothing about the world changes) and takes that land's colour: in the taiga a
# dark, blue juniper green, on the tundra an olive drab, on the savanna a dry olive; everywhere else as before
r("""    const o=mkObj(t,x,z,h,gx,gz,c,extra);
    if(o.crag)""","""    const o=mkObj(t,x,z,h,gx,gz,c,extra); if(t===BUSH) o.bio=reg;
    if(o.crag)""")
r("""const PINE_C=new THREE.Color('#3d7246'),""","""const BUSH_C0=new THREE.Color('#5d8f3f'), BUSH_C={[B_TAIGA]:new THREE.Color('#42706a'),[B_TUNDRA]:new THREE.Color('#a88a58'),[B_SAVANNA]:new THREE.Color('#8f9050')};
const PINE_C=new THREE.Color('#3d7246'),""")
r("""    else if(o.t===BUSH){ M.bush.setColorAt(o.mi,tmpC.set('#5d8f3f').multiply(SB.pal.bush).multiplyScalar(o.v)); }""",
  """    else if(o.t===BUSH){ M.bush.setColorAt(o.mi,tmpC.copy(BUSH_C[o.bio]||BUSH_C0).multiply(SB.pal.bush).multiplyScalar(o.v)); }""")

# The undergrowth's shrubs (the big-leafed bushes round you, many more than the berry bushes: 116 to 503 in the nine
# chunks round a spot) were one fresh green in every land: lush on the desert's sand, bright on the taiga's snow and the
# tundra's pale grass. Each already kept its land (`rg`, for the grass's colour); now it takes that land's colour, the
# season showing through a little: a dusty sage in the desert and the badlands, a dark blue juniper green in the taiga,
# an olive on the tundra, a dry olive on the savanna; everywhere else as before
r("""function colorDecor(c){""","""const SHRUB_C={[B_DESERT]:new THREE.Color('#9a9a70'),[B_MESA]:new THREE.Color('#9a9a70'),[B_TAIGA]:new THREE.Color('#4a6e5c'),[B_TUNDRA]:new THREE.Color('#80804e'),[B_SAVANNA]:new THREE.Color('#8f9050')};
function colorDecor(c){""")
r("""      else if(k==='shrub') tmpC.copy(SB.pal.fern).lerp(tmpC2.set('#7f9a4a'),0.35+0.1*it.hue).multiplyScalar(it.v*1.08);""",
  """      else if(k==='shrub'){ const lc=SHRUB_C[it.rg]; tmpC.copy(SB.pal.fern).lerp(lc||tmpC2.set('#7f9a4a'),lc?0.75+0.05*it.hue:0.35+0.1*it.hue).multiplyScalar(it.v*1.08); }""")
