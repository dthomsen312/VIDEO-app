# edits135: the realm ladder's first rung of food: a Farmhouse and its paddock (#80, the owner, 20 December: "a farmhouse,
# if they have wood, and then they're able to bring animals to the farm that they find around the world. And once the
# animals are brought to the farm, they start reproducing and creating more food. Not an infinite supply, but a steady
# kind of supply. And as you keep upgrading it, that farm will grow bigger and bigger with more and more animals").
# A work building (pasture, 40 wood, one herder): a round paddock of split rails with a farmhouse behind it. Beside a
# sheep, goat, cow, pig or chicken you lead it (E, four at once); one you lead into a paddock of your realm joins the
# herd. The herd is kept as counts on the building (saved, sent to friends) and shown in the paddock while anyone is
# near, like a garrison. Two of a kind breed while the herder works (the host's page), up to the paddock's room; a full
# paddock's young go to the pot. Milk, eggs and that meat go to the ruler's stores (runWork, the ruler's own page), and
# your people eat what spoils first: milk, eggs and meat before grain. Enlarging the farmhouse (at its door) widens the
# paddock and its room: 6.5 m and 8 head, 8 m and 14, 9.5 m and 22 (a hen is half a head).

# the building, its size, its district, its foods
r("farm:{name:'Farm',hp:150},", "farm:{name:'Farm',hp:150},pasture:{name:'Farmhouse',hp:220},")
r("farm:[13,17],", "farm:[13,17],pasture:[20,27],")
r("'farm','icecut','kiln'", "'farm','pasture','icecut','kiln'")
r("'coins','berries','mushrooms','meat','cooked','bread'];", "'coins','berries','mushrooms','meat','cooked','bread','milk','eggs'];")
r("const PERISH=['berries','mushrooms','meat','cooked','bread'];", "const PERISH=['berries','mushrooms','meat','cooked','bread','milk','eggs'];")
r("bread:'#c08a4a'}", "bread:'#c08a4a',milk:'#f2efe6',eggs:'#e9dcc0'}")
r("bread:'Bread'};", "bread:'Bread',milk:'Milk',eggs:'Eggs'};")
r("coins:1};", "coins:1,milk:1.5,eggs:1.5};")
r("'meat','fish'];", "'meat','fish','milk','eggs'];")
r("""  fish:IC('<path d="M2 12c3-5 10-6 15-1l5-4v10l-5-4c-5 5-12 4-15-1z" fill="#7fb6d6"/>""",
  """  milk:IC('<path d="M6.500 8.500h11l-1.400 11.500H7.900z" fill="#ece7db"/><path d="M6 8.500h12" stroke="#8a6744" stroke-width="1.700" stroke-linecap="round"/><path d="M7.500 7.500c1-4.200 8-4.200 9 0" stroke="#8a6744" stroke-width="1.300" fill="none"/><path d="M7.800 12h8.400" stroke="#c7bfae" stroke-width="1"/>'),
  eggs:IC('<ellipse cx="9" cy="14.200" rx="4.200" ry="5.300" fill="#efe3c6"/><ellipse cx="15.600" cy="13" rx="4" ry="5.100" fill="#ddc59a"/><ellipse cx="7.800" cy="12" rx="1.100" ry="1.700" fill="#fffaf0"/>'),
  fish:IC('<path d="M2 12c3-5 10-6 15-1l5-4v10l-5-4c-5 5-12 4-15-1z" fill="#7fb6d6"/>""")
r("""  {id:'farm',name:'Farm',cost:{wood:20,stone:5},slots:2,desc:'Grows wheat. Best on golden fields. Water within 12 steps adds a third.'},""",
  """  {id:'farm',name:'Farm',cost:{wood:20,stone:5},slots:2,desc:'Grows wheat. Best on golden fields. Water within 12 steps adds a third.'},
  {id:'pasture',name:'Farmhouse',cost:{wood:40},slots:1,desc:'A paddock for animals you lead home. Two of a kind breed.'},""")
r("else if(id==='farm'&&slopeAt(x,z)>0.35){ok=false;why='Farms need flat ground';}",
  "else if(id==='farm'&&slopeAt(x,z)>0.35){ok=false;why='Farms need flat ground';}\n    else if(id==='pasture'&&slopeAt(x,z)>0.5){ok=false;why='A paddock needs gentle ground';}\n    else if(id==='pasture'&&penHouseBad(x,z,face)){ok=false;why='The farmhouse needs level ground';}\n    else if(id==='pasture'&&onRoad(x,z,7.5)){ok=false;why='Keep the road clear';}")

# what your people eat: what spoils first
r("const FOOD=[['bread',3],['cooked',2],['grain',1],['flour',1.5],['berries',0.5],['mushrooms',0.5]];",
  "const FOOD=[['bread',3],['cooked',2],['milk',1],['eggs',1],['meat',1.5],['grain',1],['flour',1.5],['berries',0.5],['mushrooms',0.5]];   // (edits135) milk, eggs and meat before what keeps")
r("const food=(inv.bread||0)*3+(inv.cooked||0)*2+(inv.grain||0)+(inv.flour||0)*1.5+((inv.berries||0)+(inv.mushrooms||0))*0.5;",
  "const food=(inv.bread||0)*3+(inv.cooked||0)*2+(inv.grain||0)+(inv.flour||0)*1.5+((inv.berries||0)+(inv.mushrooms||0))*0.5+(inv.milk||0)+(inv.eggs||0)+(inv.meat||0)*1.5;")
r("""  else if(inv.mushrooms>0){ inv.mushrooms--; player.food=Math.min(100,player.food+6); floatText('Mushrooms'); }""",
  """  else if(inv.mushrooms>0){ inv.mushrooms--; player.food=Math.min(100,player.food+6); floatText('Mushrooms'); }
  else if(inv.eggs>0){ inv.eggs--; player.food=Math.min(100,player.food+12); player.hp=Math.min(100,player.hp+3); floatText('Eggs'); }   // (edits135)
  else if(inv.milk>0){ inv.milk--; player.food=Math.min(100,player.food+10); player.hp=Math.min(100,player.hp+3); floatText('Fresh milk'); }""")

# the herd: its kinds, the paddock's reach and room, breeding on the host's page, leading, and the herd shown while near
r("function runWork(s,fm,st,S,tech){", r"""// (edits135) the farmhouse and its paddock. A kind's young: one a pair in so many days (the herder at work); a head of room
// each (a hen half); milk and eggs a day each, in days of food
const HERD={sheep:{breed:1.5,head:1,milk:0.3},goat:{breed:1.5,head:1,milk:0.4},cow:{breed:2,head:1,milk:1.2},pig:{breed:1,head:1},chicken:{breed:0.5,head:0.5,egg:0.15}};
const PEN_R=[6.5,8,9.5], PEN_CAP=[8,14,22], PEN_HZ=-12.9;
const pastureR=s=>PEN_R[clamp((s.lvl||1)-1,0,2)];
const pastureCap=s=>PEN_CAP[clamp((s.lvl||1)-1,0,2)];
const herdHead=H=>{ let n=0; for(const k in H||{}) if(HERD[k]) n+=(H[k]|0)*HERD[k].head; return n; };
const cleanHerd=h=>{ const o={}; for(const k in HERD){ const v=Math.floor(+h[k]||0); if(v>0) o[k]=Math.min(99,v); } return o; };
const pastureUpCost=s=>(s.lvl||1)>=3?null:(s.lvl||1)===1?{wood:60,planks:20}:{wood:80,planks:40,stone:20};
const penRy=s=>s.face!==undefined?s.face:s.rot?Math.PI/2:0;
// you call a beast to you from a little beyond the distance it shies from you at; a led one trots after you when it falls behind
const leadReach=m=>Math.max(2.6,((FAUNA[m.kind]||{}).shy||0)+1.2), LEAD_TROT=6.6;
let HAYG=null; const hayGeo=()=>HAYG||(HAYG=new THREE.LatheGeometry([[0,0],[1,0],[1.04,0.3],[0.98,0.7],[0.82,1.02],[0.56,1.28],[0.24,1.44],[0,1.48]].map(p=>new THREE.Vector2(p[0],p[1])),14));
// the ground a farmhouse takes from the grass: inside its fence, and under the farmhouse
function penFoot(s,x,z,pad){ const dx=x-s.x, dz=z-s.z, R=pastureR(s)+pad; if(dx*dx+dz*dz<R*R) return true; const r=s.ry||0, lx=dx*Math.cos(r)-dz*Math.sin(r), lz=dx*Math.sin(r)+dz*Math.cos(r); return Math.abs(lx)<2.9+pad&&Math.abs(lz-PEN_HZ)<2.5+pad; }
function penHouseAt(s){ const p=rotL(s.x,s.z,penRy(s),0,PEN_HZ); return {x:p[0],z:p[1]}; }
// the farmhouse stands 12.9 m behind the paddock's middle: on dry, level ground no higher than the paddock (lower is fine,
// its walls go down to the ground; higher, it would stand sunk in the ground), and off the road
function penHouseBad(x,z,face){ const y0=groundAt(x,z); let lo=1e9, hi=-1e9;
  for(const [u,v] of [[0,0],[-2.6,-2.2],[2.6,-2.2],[-2.6,2.2],[2.6,2.2]]){ const p=rotL(x,z,face||0,u,PEN_HZ+v), g=groundAt(p[0],p[1]); if(g<0.6) return true; lo=Math.min(lo,g); hi=Math.max(hi,g); }
  const p=rotL(x,z,face||0,0,PEN_HZ); return hi-y0>0.2||lo-y0<-1.6||hi-lo>0.9||onRoad(p[0],p[1],3.6); }
function farmhouseDoor(s){ const p=rotL(s.x,s.z,penRy(s),0,PEN_HZ+3.2); return {x:p[0],z:p[1]}; }
const herdWorking=s=>(s.workers||[]).some(m=>!m.dead&&(m.working||timeSpeed>1&&m.job===s&&!m.threat));
// (the host's page) every farmhouse's herd grows while its herder works, never past the paddock's room
function pastureTick(){
  for(const s of structs){
    if(s.type!=='pasture'||!s.herd||!herdWorking(s)) continue;
    const H=s.herd, B=s.bred||(s.bred={}), cap=pastureCap(s);
    for(const k in HERD){ const c=H[k]|0; if(c<2){ B[k]=0; continue; }
      B[k]=(B[k]||0)+Math.floor(c/2)*0.04/HERD[k].breed;
      if(B[k]>=1-1e-9){ if(herdHead(H)+HERD[k].head<=cap+1e-9){ H[k]=c+1; B[k]=Math.max(0,B[k]-1); } else B[k]=1; } }
  }
}
function penAt(x,z,fac){ if(!fac) return null; for(const s of structs) if(s.type==='pasture'&&s.fac===fac&&Math.hypot(s.x-x,s.z-z)<pastureR(s)-0.8) return s; return null; }
function rebuildStruct(s){ const old=s.group; if(old){ scene.remove(old); old.traverse(o=>{ if(o.geometry&&o.geometry.attributes.color) o.geometry.dispose(); }); } buildStructMesh(s); }
function penUp(s){ if(!s||s.type!=='pasture'||(s.lvl||1)>=3) return false; s.lvl=(s.lvl||1)+1; rebuildStruct(s); return true; }
function enlargePen(s){
  const c=pastureUpCost(s); if(!c||!hasCost(c)) return; pay(c);
  if(net.guest()) net.req({op:'penup',id:s.id,lvl:(s.lvl||1)+1}); else penUp(s);
  sfx('chime'); renderRes();
}
// leading: a beast follows whoever leads it (four at once); left 30 m behind, it is let go
function leadBy(m,uid){
  if(!m||m.dead||m.pen||m.led||m.fac||m.tamed||!HERD[m.kind]) return;
  if(mobs.filter(o=>!o.dead&&o.led===uid).length>=4) return;
  m.led=uid; m.flee=0; m.goal=null; m.fullTold=0;
}
function leadAnimal(m){ if(net.guest()){ net.req({op:'lead',id:m.id}); m.led=MY_ID; } else leadBy(m,MY_ID); }
function joinHerd(s,m){
  const H=s.herd||(s.herd={}), D=HERD[m.kind];
  if(herdHead(H)+D.head>pastureCap(s)+1e-9){ if(!m.fullTold){ m.fullTold=1; noteTo(m.led,'The paddock is full.','#d8ae57'); } return; }
  H[m.kind]=(H[m.kind]|0)+1; noteTo(m.led,'The '+m.kind+' joins your herd.','#d8ae57');
  m.led=null; m.pen=s.id; m.goal=null;
}
function ledStep(m,F,dt){
  const L=m.led===MY_ID?player:avByUid(m.led);
  if(!L||L.gone||L.alive===false||Math.hypot(L.x-m.x,L.z-m.z)>30){ m.led=null; return false; }
  const s=penAt(m.x,m.z,L.fac); if(s){ joinHerd(s,m); if(m.pen) return true; }
  const g=Math.hypot(L.x-m.x,L.z-m.z); if(g>2.4) moveMob(m,L.x,L.z,g>6?LEAD_TROT:F.walk*1.8,dt); else m.moving=false;   // it trots to keep up with you walking (6.2 m/s), not with you running
  return true;
}
// a beast of a herd grazes inside its fence; the farmhouse gone, it is free
function penStep(m,F,dt){
  const s=structById.get(m.pen);
  if(!s||s.type!=='pasture'){ m.pen=0; return; }
  const R=pastureR(s)-0.9;
  if(m.think<=0||!m.goal){ m.think=rand(4,9); const a=Math.random()*6.283, r=R*Math.sqrt(Math.random()); m.goal={x:s.x+Math.cos(a)*r,z:s.z+Math.sin(a)*r}; }
  if(moveMob(m,m.goal.x,m.goal.z,F.walk*0.6,dt)) m.goal=null; else if(m.stuck>1.5){ m.goal=null; m.stuck=0; }
  const dx=m.x-s.x, dz=m.z-s.z, d=Math.hypot(dx,dz); if(d>R){ m.x=s.x+dx/d*R; m.z=s.z+dz/d*R; }
}
function herdFell(m){ if(!m.pen) return; const s=structById.get(m.pen); if(s&&s.herd&&(s.herd[m.kind]|0)>0){ s.herd[m.kind]--; if(!s.herd[m.kind]) delete s.herd[m.kind]; } m.pen=0; }
// (the host's page) the herd stands in its paddock while anyone is within 110 m, as many as are kept; gone past 140 m
function herdShow(){
  for(const s of structs){
    if(s.type!=='pasture') continue;
    const near=nearestHuman(s.x,s.z).d; let shown=null; const sh=()=>shown||(shown=mobs.filter(m=>!m.dead&&m.pen===s.id));
    if(near>140){ for(const m of sh()){ m.dead=true; scene.remove(m.rig.g); } continue; }
    if(near>110) continue;
    const H=s.herd||{}, R=pastureR(s)-1.2;
    for(const k in HERD){ const want=H[k]|0, have=sh().filter(m=>m.kind===k);
      for(let i=want;i<have.length;i++){ have[i].dead=true; scene.remove(have[i].rig.g); }
      for(let i=have.length;i<want;i++){ const a=Math.random()*6.283, r=R*Math.sqrt(Math.random()); spawnAnimal(k,s.x+Math.cos(a)*r,s.z+Math.sin(a)*r,{pen:s.id}); } }
  }
}
function runWork(s,fm,st,S,tech){""")
# milk, eggs, and a full paddock's young, to the ruler's stores
r("    case 'school': s.status='Studying'; return n*(1+0.25*S.edu);",
  """    case 'pasture': { const H=s.herd||{}, k=Math.min(1,n), cap=pastureCap(s), hd=herdHead(H);   // (edits135)
      if(!hd){ s.status='No animals yet'; break; }
      for(const kd in H){ const D=HERD[kd], c=H[kd]|0; if(!D||!c) continue;
        if(D.milk) out('milk',D.milk*c*0.04*k); if(D.egg) out('eggs',D.egg*c*0.04*k);
        if(c>=2&&hd+D.head>cap+1e-9) out('meat',Math.floor(c/2)*0.04/D.breed*((FAUNA[kd]&&FAUNA[kd].meat)||1)*k); }
      s.status=hd+0.5>cap?'Paddock full':'Herding'; break; }
    case 'school': s.status='Studying'; return n*(1+0.25*S.edu);""")
r("while(lastEcon<et&&guard++<6){ lastEcon++; if(!guest) econTick(); colonyTick(); }",
  "while(lastEcon<et&&guard++<6){ lastEcon++; if(!guest){ econTick(); pastureTick(); } colonyTick(); }")

# the farmhouse and its paddock: the model
r("  else if(t==='mine'&&s.adit){", r"""  else if(t==='pasture'){
    // (edits135) a round paddock of split rails, a gate in front and one behind by the farmhouse door; a trough and a hay
    // rack in it; the farmhouse behind; a bigger farm adds an open cattle shed, the biggest a haystack
    const R=pastureR(s), lv=s.lvl||1, n=2*Math.max(6,Math.round(6.283*R/4.4));
    for(let k=0;k<n;k++){
      const a0=(k+0.5)/n*6.283, a1=(k+1.5)/n*6.283, px=Math.sin(a0)*R, pz=Math.cos(a0)*R, qx=Math.sin(a1)*R, qz=Math.cos(a1)*R;
      b.put(B,px,0.55,pz,0.14,1.1,0.14,0,'#6b4f37'); b.P[b.P.length-1].fence=1;
      if((k+1)%n===0||k+1===n/2) continue;
      const L=Math.hypot(qx-px,qz-pz), ry=Math.atan2(qx-px,qz-pz);
      for(const y of [0.45,0.85]){ b.put(B,(px+qx)/2,y,(pz+qz)/2,0.07,0.09,L,ry,'#8a6744'); b.P[b.P.length-1].fence=1; }
    }
    b.put(B,R*0.5,0.28,-R*0.3,1.9,0.5,0.62,0.4,'#6b4f37'); b.put(B,R*0.5,0.535,-R*0.3,1.66,0.02,0.42,0.4,'#33474d');   // (the water just over the rim, so it shows)
    { const hx=-R*0.5, hz=-R*0.2; for(const sx of [-0.8,0.8]) b.put(B,hx+sx,0.6,hz,0.12,1.2,0.12,0,'#5a4434'); b.put(CGEO.ball,hx,0.98,hz,0.95,0.32,0.32,0,'#a88d55'); b.put(B,hx,0.64,hz,1.8,0.08,0.6,0,'#6b4f37'); }
    { const h=BB(); bbRoom(h,5.2,4.4,2.8,'#b59a74',{roof:'#7a5236',beams:'#5a4434'}); bbTable(h,-1.2,-0.9,0); bbBed(h,1.6,-0.7,0);
      for(const p of h.P){ p.m.premultiply(T(0,0,PEN_HZ)); b.P.push(p); } for(const p of h.R){ p.m.premultiply(T(0,0,PEN_HZ)); b.R.push(p); }
      for(const c of h.cols){ c.z+=PEN_HZ; b.cols.push(c); } if(h.st) for(const w of h.st){ w.z+=PEN_HZ; (b.st||(b.st=[])).push(w); } }
    s.inner={hx:2.5,hz:2.1,oz:PEN_HZ};
    b.put(CGEO.barrel,1.75,0,PEN_HZ+2.75,0.42,0.9,0.42,0,'#b8b2a4'); b.put(CGEO.barrel,2.35,0,PEN_HZ+2.6,0.36,0.42,0.36,0,'#8a6744');
    if(lv>=2){ const sx=-6.6, sz=PEN_HZ+0.4;
      for(const [x,z] of [[-1.6,-1.4],[1.6,-1.4],[-1.6,1.4],[1.6,1.4]]) b.put(B,sx+x,1.2,sz+z,0.2,2.4,0.2,0,'#5a4434');
      b.put(B,sx,2.5,sz,3.8,0.14,3.4,0,'#7a5236'); b.put(B,sx,1.25,sz-1.45,3.4,2.5,0.12,0,'#8a6744'); b.col(sx,sz-1.45,1.7,0.1);
      b.put(CGEO.ball,sx-0.5,0.3,sz-0.5,0.9,0.55,0.6,0,'#a88d55'); }
    if(lv>=3){ b.put(hayGeo(),6.4,-0.1,PEN_HZ+0.6,1.5,1.7,1.5,0,'#b39556'); b.put(B,6.4,2.6,PEN_HZ+0.6,0.08,0.5,0.08,0,'#5a4434'); b.col(6.4,PEN_HZ+0.6,1.25,1.25);
      b.put(hayGeo(),8.1,-0.1,PEN_HZ+2.3,1.0,1.15,1.0,0.6,'#a88a4e'); b.col(8.1,PEN_HZ+2.3,0.8,0.8); }
    mdwRedo(s.x,s.z,R+3.5); { const hp=penHouseAt(s); mdwRedo(hp.x,hp.z,4); }   // the grass in the paddock grazed short, none under the house floor
  }
  else if(t==='mine'&&s.adit){""")
# a new farmhouse is of the first size; the ground under the farmhouse behind its paddock is cleared as well
r("    if(!o||!o.noClear) clearArea(x,z,type==='cave'?3:BSIZE[type]?footR(type)*0.85:1.2);",
  "    if(!o||!o.noClear) clearArea(x,z,type==='cave'?3:BSIZE[type]?footR(type)*0.85:1.2);\n    if(type==='pasture'){ s.lvl=clamp(s.lvl|0||1,1,3); if(!o||!o.noClear){ const h=penHouseAt(s); clearArea(h.x,h.z,5); } }   // (edits135)")

# animals: led home, kept in a paddock; the herd shown while near; a beast of a herd killed leaves it
r("  if(F.water){ fishAI(m,dt,P,dp); return; }",
  "  if(F.water){ fishAI(m,dt,P,dp); return; }\n  if(m.led&&ledStep(m,F,dt)) return;   // (edits135) led home, or kept in a paddock\n  if(m.pen){ penStep(m,F,dt); return; }")
r("if(m.dead||m.fac||m.tamed||m.pup||!FAUNA[m.kind]) continue;", "if(m.dead||m.fac||m.tamed||m.pup||m.pen||m.led||!FAUNA[m.kind]) continue;")
r("nestTick(); roostTick();", "nestTick(); roostTick(); herdShow();")
r("workerFell(m); defenderFell(m); moraleBlow(m);", "workerFell(m); defenderFell(m); moraleBlow(m); herdFell(m);")

# the actions: lead a beast; enlarge a farmhouse of yours at its door. Last, on the first action key no other action has
# (E first): a sheep wandering by your fire never takes E from the fire, nor a horse's
r("  cartActions(acts); duelActions(acts);\n  return acts;", "  cartActions(acts); duelActions(acts); herdActions(acts);   // (edits135)\n  return acts;")
r("function runWork(s,fm,st,S,tech){", r"""function herdActions(acts){   // (edits135)
  const key=()=>['E','G','X','U','Y'].find(k=>!acts.some(a=>a.key===k));
  let am=null, ad=1e9;
  for(const m of mobs){ if(m.dead||!HERD[m.kind]||m.pen||m.led||m.fac||m.tamed) continue; const d=Math.hypot(m.x-player.x,m.z-player.z); if(d<ad&&d<leadReach(m)){ ad=d; am=m; } }
  if(am&&!player.riding){ const k=key(); if(k) acts.push({key:k,label:'Lead the '+am.kind,ok:mobs.filter(m=>!m.dead&&m.led===MY_ID).length<4,run:()=>leadAnimal(am)}); }
  const ps=player.fac&&playerRules()?structs.find(s=>s.type==='pasture'&&s.fac===player.fac&&(s.lvl||1)<3&&(()=>{ const d=farmhouseDoor(s); return Math.hypot(d.x-player.x,d.z-player.z)<3.2; })()):null;
  if(ps){ const k=key(); if(k){ const c=pastureUpCost(ps); acts.push({key:k,label:'Enlarge the farmhouse · '+costStr(c),ok:hasCost(c),run:()=>enlargePen(ps)}); } }
}
function runWork(s,fm,st,S,tech){""")

# saved: the size and the herd
r("guarded:s.guarded,eggs:s.eggs})),", "guarded:s.guarded,eggs:s.eggs,lvl:s.lvl,herd:s.herd})),")
r("guarded:s.guarded,eggs:s.eggs};", "guarded:s.guarded,eggs:s.eggs,lvl:s.lvl,herd:s.herd&&typeof s.herd==='object'?cleanHerd(s.herd):undefined};")

# sent to friends: the size and the herd of a farmhouse; which beasts are led and penned
r("+'|'+(s.reserve||''); }", "+'|'+(s.reserve||'')+'|'+(s.lvl||'')+'|'+(s.herd?JSON.stringify(s.herd):''); }")
r("guard:s.guard?Math.round(s.guard):undefined,reserve:s.reserve||undefined}; }", "guard:s.guard?Math.round(s.guard):undefined,reserve:s.reserve||undefined,lvl:s.lvl||undefined,herd:s.herd||undefined}; }")
r("adit:!!d.adit,aditZ:+d.aditZ||undefined,egg:d.egg};", "adit:!!d.adit,aditZ:+d.aditZ||undefined,egg:d.egg,lvl:d.lvl|0||undefined,herd:d.herd&&typeof d.herd==='object'?cleanHerd(d.herd):undefined};")
r("  if(d.egg!==undefined) s.egg=d.egg;", "  if(d.egg!==undefined) s.egg=d.egg;\n  if(s.type==='pasture'){ if(d.herd&&typeof d.herd==='object') s.herd=cleanHerd(d.herd); const lv=clamp(d.lvl|0||1,1,3); if(lv!==(s.lvl||1)){ s.lvl=lv; rebuildStruct(s); } }   // (edits135)")
r("else if(FAUNA[m.kind]) e.push([m.v|0]);", "else if(FAUNA[m.kind]) e.push([m.v|0,m.pen||0,m.led||0]);")
r("    if(kind==='dragon'&&ex){ m.ty=ex[1]/10; m.age=ex[2]/10; m.flying=!!ex[3]; }",
  "    if(kind==='dragon'&&ex){ m.ty=ex[1]/10; m.age=ex[2]/10; m.flying=!!ex[3]; }\n    if(kind!=='horse'&&FAUNA[kind]&&Array.isArray(ex)){ m.pen=ex[1]||0; m.led=ex[2]||0; }   // (edits135)")

# the host: a friend leads a beast; a friend enlarges a farmhouse of theirs
r("    case 'newcomer': if(mine&&time-(F.ncT===undefined?-9:F.ncT)>=0.12&&newcomerRoom(fac,clamp(+d.h||2,2,3))>0){ F.ncT=time; newcomerCome(fac); } return;",
  """    case 'newcomer': if(mine&&time-(F.ncT===undefined?-9:F.ncT)>=0.12&&newcomerRoom(fac,clamp(+d.h||2,2,3))>0){ F.ncT=time; newcomerCome(fac); } return;
    case 'lead': { const m=M(d.id); if(m&&h&&Math.hypot(m.x-h.x,m.z-h.z)<leadReach(m)+2.5) leadBy(m,uid); return; }   // (edits135) (a friend seen a little late)
    case 'penup': { const s=S(d.id); if(s&&s.type==='pasture'&&s.fac===fac&&mine&&d.lvl===(s.lvl||1)+1) penUp(s); return; }""")

# the grass and ground cover keep off the paddock and the farmhouse, not off the whole square it stands in
r("if(dx*dx+dz*dz>R*R) continue; const r=s.ry||0, lx=dx*Math.cos(r)-dz*Math.sin(r), lz=dx*Math.sin(r)+dz*Math.cos(r); if(Math.abs(lx)<b[0]/2+pad",
  "if(dx*dx+dz*dz>R*R) continue; if(s.type==='pasture'){ if(penFoot(s,x,z,pad)) return s; continue; } const r=s.ry||0, lx=dx*Math.cos(r)-dz*Math.sin(r), lz=dx*Math.sin(r)+dz*Math.cos(r); if(Math.abs(lx)<b[0]/2+pad")
