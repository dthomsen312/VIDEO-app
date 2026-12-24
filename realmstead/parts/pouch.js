// ---- (edits115) the pouch: all you carry when you fall (the owner, 20 December: "lose all items, coins and tools but keep
// realm status"; "all of their stuff to sit in a pouch ... If bandits kill you, they take your pouch. And you have to fight
// them to get it back. But if an animal kills you, they won't take your pouch ... They'll just eat the food that you had in
// it"). Death takes every good, the pocket coin, the fish, every tool and a carried dragon egg, and leaves them in one
// leather pouch where you fell: a beast that kills you eats the food in it; bandits carry it to their camp (or, for a band
// of the road, to a hideout) and stand over it; another player who cuts you down gets it all ('give', why 'loot').
// colony.pouches (saved with the colony): {id,x,y,z,f (1: on a floor, deck or cave floor, not the land),goods,tools,eggs,
// t,ate (a beast had it),held:null|{x,z,job}|{x,z,hide:1} (the camp or hideout that keeps it)}. What is drawn of it (its
// mesh and glint), and a hideout's band and tents, are kept apart in POUCHRT, never in the colony.
const POUCH_TOOLS=['hatchet','pickaxe','sword','shovel','gear','glider'], POUCH_FOOD=['bread','cooked','berries','mushrooms','meat','fish'];
const POUCHRT=new Map(), PCH={dry:null,line:null,t:0};
const BEAST_A={wolf:'A wolf',bear:'A bear',tiger:'A tiger',lion:'A lion',snake:'A snake',boar:'A boar',dragon:'A dragon'};
function pouchList(){ return colony.pouches||(colony.pouches=[]); }
// who dealt a blow, as the blow carries it (the 4th argument of hurtPlayer, hurtHuman, net.hurtRemote and die): a beast
// {k:'beast',kind}, an outlaw or a soldier {k,id} (a tourney's champion counts as a soldier), another player {k:'player',uid}
const killerOf=m=>({k:m.fac===OUT&&!m.duelist?'outlaw':'soldier',id:m.id});
// a killer as another player's page sent it: only what one page may know of another's world (no mob ids)
function pouchBy(b){ if(!b||typeof b!=='object') return null;
  if(b.k==='beast'&&(b.kind==='dragon'||Object.prototype.hasOwnProperty.call(FAUNA,b.kind))) return {k:'beast',kind:String(b.kind)};
  if(b.k==='outlaw'||b.k==='soldier') return {k:b.k}; return null; }
// where what you carried comes to rest: where you fell, on what you stood on (the land, a floor, a deck, a cave's floor);
// out of deep water onto the nearest dry ground; after a fall into the deep, the last dry ground you stood on
function pouchSpot(){
  let x=player.x, z=player.z; const y=player.y, onLand=(x,z,y)=>!featAt(x,z)&&Math.abs(y-groundAt(x,z))<0.06;
  if(!(y>-30)){ if(PCH.dry) return Object.assign({},PCH.dry); return {x,z,y:groundAt(x,z),f:0}; }
  if(groundAt(x,z)<-1.2&&deckAt(x,z)<-1e8){ const w=dryNear(x,z);
    if(w){ const g=groundAt(w.x,w.z), dk=deckAt(w.x,w.z); return dk>g+0.06?{x:w.x,z:w.z,y:dk,f:1}:{x:w.x,z:w.z,y:g,f:0}; }
    if(PCH.dry) return Object.assign({},PCH.dry); }
  const fy=player.grounded?y:mobFloor(x,y,z); return {x,z,y:fy,f:onLand(x,z,fy)?0:1};
}
// the band that killed you keeps the pouch: a job's camp (the one who struck the blow, or the nearest outlaw, is one of its
// men), else a hideout off in the wilds (the one such a band already keeps nearby, or a new one 70-180 m away)
function pouchHold(by,S){
  let m=by.id?mobs.find(o=>o.id===by.id&&!o.dead&&!o.pup):null;
  if(!m){ let bd=30; for(const o of mobs){ if(o.dead||o.pup||o.fac!==OUT||o.duelist) continue; const d=Math.hypot(o.x-player.x,o.z-player.z); if(d<bd){ bd=d; m=o; } } }
  if(m&&colony) for(const j of jobsState().jobs){ const r=JOBRT.get(j.id); if(r&&r.units&&r.units.includes(m)&&j.to) return {x:j.to.x,z:j.to.z,job:j.id}; }
  for(const o of pouchList()) if(o.held&&!o.held.job&&Math.hypot(o.held.x-S.x,o.held.z-S.z)<260) return {x:o.held.x,z:o.held.z,hide:1};
  const n=(colony.pouchN||0)+1, c=campSpot({x:S.x,z:S.z},70,180,n*31+7)||campSpot({x:S.x,z:S.z},20,300,n*17+3)||{x:S.x,z:S.z};
  return {x:r2(c.x),z:r2(c.z),hide:1};
}
// death: everything carried leaves your hands; returns the pouch it went into (null: none, or another player took it)
function pouchDrop(by){
  const goods={}, tools={}, eggs=((colony&&colony.eggs)||[]).slice();
  for(const k in inv){ if(k==='hand') continue; const v=+inv[k]||0; if(v>0){ if(POUCH_TOOLS.includes(k)) tools[k]=v; else goods[k]=v; } inv[k]=0; }
  if(colony) colony.eggs=[];
  player.sel=0; player.build=null; player.gliding=false; buildHotbar();
  const pvp=player.lastPvp&&performance.now()-player.lastPvp.t<4000?player.lastPvp.uid:null; player.lastPvp=null;
  if(!by&&pvp) by={k:'player',uid:pvp};
  PCH.line=null;
  if(!colony||!(Object.keys(goods).length||Object.keys(tools).length||eggs.length)) return null;
  // cut down by another player: they take it all
  if(by&&by.k==='player'&&by.uid&&net.active){ net.toPeer(by.uid,{t:'give',cargo:goods,tools,eggs,why:'loot'}); PCH.line=(nameOf(by.uid)||'A traveller')+' took all you carried.'; return null; }
  const S=pouchSpot(), p={id:(colony.pouchN=(colony.pouchN||0)+1),x:r2(S.x),y:r2(S.y),z:r2(S.z),goods,tools,eggs,t:r2(time),ate:0,held:null};
  if(S.f) p.f=1;
  const beast=by&&by.k==='beast';
  if(by&&by.k==='outlaw'){
    // carried off to the band's camp or hideout: it lies by their fire, 2 m from its middle
    const H=pouchHold(by,S), a=hash2(p.id,7,3)*6.283; p.held=H; p.x=r2(H.x+Math.cos(a)*2); p.z=r2(H.z+Math.sin(a)*2); p.y=r2(groundAt(p.x,p.z)); delete p.f;
    PCH.line=H.job?'Bandits carried your pouch to their camp.':'Bandits carried your pouch to their hideout.';
  } else PCH.line='Your pouch lies where you fell.';
  // a second fall where a pouch already lies (or to the band that already keeps one) adds to that one
  const L=pouchList(), same=L.find(o=>p.held?!!(o.held&&(p.held.job?o.held.job===p.held.job:!o.held.job&&o.held.x===p.held.x&&o.held.z===p.held.z)):!o.held&&Math.hypot(o.x-p.x,o.z-p.z)<4&&Math.abs((o.y||0)-p.y)<2);
  const q=same||p;
  if(same){ for(const k in goods) same.goods[k]=(same.goods[k]||0)+goods[k]; for(const k in tools) same.tools[k]=Math.max(same.tools[k]||0,tools[k]); same.eggs=(same.eggs||[]).concat(eggs); pouchForget(same.id); }
  else L.push(p);
  // a beast that killed you noses through it and eats the food
  if(beast){ let ate=0; for(const k of POUCH_FOOD) if(q.goods[k]){ delete q.goods[k]; ate=1; } q.ate=1; if(ate) PCH.line=(BEAST_A[by.kind]||'A beast')+' ate the food in your pouch.'; }
  pouchTick(0);
  return q;
}
// ---- the model: a small pouch of worn, dark leather, its neck cinched by a drawstring, a strap loop, one brass clasp ----
const POUCH_PC=[[0.001,0],[0.05,0.002],[0.083,0.012],[0.103,0.034],[0.112,0.064],[0.109,0.098],[0.097,0.13],[0.076,0.158],[0.052,0.178],[0.036,0.192],[0.033,0.2],[0.042,0.212],[0.056,0.228],[0.06,0.242],[0.048,0.252],[0.022,0.257],[0.001,0.258]];
const POUCH_PO=[[0.001,0],[0.05,0.002],[0.083,0.012],[0.103,0.034],[0.112,0.064],[0.11,0.098],[0.1,0.13],[0.086,0.16],[0.072,0.18],[0.068,0.196],[0.074,0.212],[0.08,0.226]];
// lathed, then worked a little out of round, as leather sags
const pouchBody=open=>prim(open?'pouch115o':'pouch115c',()=>{ const g=new THREE.LatheGeometry((open?POUCH_PO:POUCH_PC).map(q=>new THREE.Vector2(q[0],q[1])),14), P=g.attributes.position;
  for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), a=Math.atan2(z,x), k=1+0.055*Math.sin(3*a+0.7)+0.03*Math.sin(5*a+y*31)-(y<0.02?0.04:0); P.setX(i,x*k); P.setZ(i,z*k*0.9); }
  g.computeVertexNormals(); return g; });
const POUCH_G={cord:()=>prim('pouch115cord',()=>new THREE.TorusGeometry(1,0.17,6,18)),end:()=>prim('pouch115end',()=>new THREE.CylinderGeometry(0.004,0.0035,0.075,5)),knot:()=>prim('pouch115knot',()=>new THREE.IcosahedronGeometry(0.01,0)),
  loop:()=>prim('pouch115loop',()=>new THREE.TorusGeometry(0.024,0.0055,5,12,Math.PI*1.25)),clasp:()=>prim('pouch115clasp',()=>new THREE.BoxGeometry(0.026,0.02,0.011)),dark:()=>prim('pouch115dark',()=>new THREE.CircleGeometry(0.07,14))};
function pouchMesh(p,rt){
  const g=new THREE.Group(), b=new THREE.Group(); g.add(b);
  const open=!!p.ate, leather=matOf('#5a3d26'), cord=matOf('#3a2716'), part=(geo,mat,x,y,z)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; b.add(m); return m; };
  part(pouchBody(open),leather,0,0,0);
  const nr=open?0.07:0.037, ny=open?0.198:0.197, c=part(POUCH_G.cord(),cord,0,ny,0); c.rotation.x=Math.PI/2; c.scale.set(nr,nr,0.038);
  part(POUCH_G.knot(),cord,0,ny-0.004,nr+0.004);
  for(const s of [-1,1]){ const e=part(POUCH_G.end(),cord,s*0.009,ny-0.04,nr+0.008); e.rotation.z=s*0.22; e.rotation.x=-0.18; }
  const lp=part(POUCH_G.loop(),matOf('#4a311d'),0,ny+0.012,-nr-0.002); lp.rotation.y=Math.PI/2; lp.rotation.z=-Math.PI*0.12;
  part(POUCH_G.clasp(),matOf('#b08d4a'),nr*0.62,ny+0.002,nr*0.75).rotation.y=0.7;
  if(open){ const d=part(POUCH_G.dark(),matOf('#1e140b'),0,0.214,0); d.rotation.x=-Math.PI/2; d.castShadow=false; }
  // the glint: a tiny soft light off the brass every couple of seconds (a sprite, so it is no part of the pouch's shape)
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:FIREFX.tex,color:0xfff0c8,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
  s.position.set(nr*0.62,ny+0.01,nr*0.75+0.012); s.scale.setScalar(0.01); b.add(s);
  if(open){ b.rotation.z=Math.PI/2*0.95; b.rotation.y=0.3; }
  scene.add(g); rt.mesh=g; rt.glint=s; pouchSeat(p,rt);
}
// sets the pouch on what it lies on: tilted to the land's slope (a floor is level), its lowest point 1.2 cm into the ground
// under that point, so it rests with weight, neither floating nor sunk
const _pv36=new THREE.Vector3(), _up36=new THREE.Vector3(0,1,0), _n36=new THREE.Vector3(), _q36=new THREE.Quaternion();
function pouchSeat(p,rt){
  const g=rt.mesh; if(!g) return; const land=!p.f, e=0.25, yaw=hash2(p.id,3,11)*6.283;
  if(land){ const gx=(groundAt(p.x+e,p.z)-groundAt(p.x-e,p.z))/(2*e), gz=(groundAt(p.x,p.z+e)-groundAt(p.x,p.z-e))/(2*e); _n36.set(-gx,1,-gz).normalize(); } else _n36.set(0,1,0);
  g.quaternion.setFromUnitVectors(_up36,_n36).multiply(_q36.setFromAxisAngle(_up36,yaw));
  g.position.set(p.x,p.y||0,p.z); g.updateMatrixWorld(true);
  let lo=1e9; g.traverse(o=>{ if(!o.isMesh) return; const P=o.geometry.attributes.position; for(let i=0;i<P.count;i++){ _pv36.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld); const d=_pv36.y-(land?groundAt(_pv36.x,_pv36.z):p.y); if(d<lo) lo=d; } });
  g.position.y-=lo+0.012; g.updateMatrixWorld(true);
  if(land){ rt.g0=groundAt(p.x,p.z); p.y=r2(rt.g0); }
}
// what is drawn of a pouch goes (taken, merged, out of reach, a new world or a load)
function pouchUnmesh(rt){ if(rt.mesh){ scene.remove(rt.mesh); if(rt.glint) rt.glint.material.dispose(); } rt.mesh=null; rt.glint=null; }
function pouchForget(id){ const rt=POUCHRT.get(id); if(!rt) return; pouchUnmesh(rt); if(rt.tents){ scene.remove(rt.tents); rt.tents=null; }
  for(const m of rt.band||[]) if(!m.dead&&!m.yielded&&!m.captive){ m.role='camp'; m.post=null; m.pouchBand=null; } POUCHRT.delete(id); }
function pouchClear(){ for(const id of [...POUCHRT.keys()]) pouchForget(id); POUCHRT.clear(); PCH.dry=null; PCH.line=null; PCH.t=0; }
// a hideout's band: three of them (one an archer) on posts round its fire, with tents, as a job's camp is
function pouchBandRaise(p,rt){
  const H=p.held; outlawFac(); rt.band=[];
  for(let i=0;i<3;i++){ const a=i/3*6.283+0.4, m=spawnUnit('soldier',OUT,H.x+Math.cos(a)*3.5,H.z+Math.sin(a)*3.5,'camp',{traffic:true,archer:i===2}); m.post={x:m.x,z:m.z}; m.role='garrison'; m.roll=0.1; m.pouchBand=p.id; rt.band.push(m); }
  if(!rt.tents){ const sj={id:'pouch'+p.id,to:{x:H.x,z:H.z}}; buildCampProp(sj); const r=JOBRT.get(sj.id); rt.tents=r&&r.prop; JOBRT.delete(sj.id); }
}
// the band that keeps a held pouch, raised if it is not out yet; how many of them stand within reach of it
function pouchBandUp(p){ const H=p.held; if(!H) return; const rt=POUCHRT.get(p.id)||(POUCHRT.set(p.id,{}),POUCHRT.get(p.id));
  if(H.job){ const j=jobsState().jobs.find(o=>o.id===H.job); if(j&&!JR(j).units) campRaise(j); } else if(!rt.band) pouchBandRaise(p,rt); }
function pouchGuards(p){ const H=p.held; if(!H) return 0; let U=null;
  if(H.job){ const r=JOBRT.get(H.job); U=r&&r.units; } else { const rt=POUCHRT.get(p.id); U=rt&&rt.band; }
  return (U||[]).filter(m=>!m.dead&&!m.yielded&&!m.captive&&!m.jailed&&Math.hypot(m.x-p.x,m.z-p.z)<18).length; }
// a job's camp cleared: what it kept is yours to take
function pouchFreeJob(j){ if(colony) for(const p of pouchList()) if(p.held&&p.held.job===j.id) p.held=null; }
// every frame, on every page, alive or not: what is drawn of each pouch, its glint, its seat on dug ground, a hideout's band
function pouchTick(dt){
  if(!colony||!player) return;
  if(player.alive&&player.grounded&&!player.swimming&&player.y>-30&&groundAt(player.x,player.z)>0.2) PCH.dry={x:player.x,z:player.z,y:player.y,f:featAt(player.x,player.z)||Math.abs(player.y-groundAt(player.x,player.z))>=0.06?1:0};
  const L=pouchList(); if(!L.length&&!POUCHRT.size) return;
  PCH.t-=dt; const slow=PCH.t<=0; if(slow) PCH.t=0.5;
  const now=performance.now()/1000, cp=camera.position;
  for(const p of L){
    let rt=POUCHRT.get(p.id); if(!rt){ rt={}; POUCHRT.set(p.id,rt); }
    const d=Math.hypot(p.x-player.x,p.z-player.z);
    if(!rt.mesh&&d<90) pouchMesh(p,rt); else if(rt.mesh&&d>140) pouchUnmesh(rt);
    if(rt.glint){ const dc=Math.hypot(p.x-cp.x,p.z-cp.z,(p.y||0)-cp.y), ph=(now*0.42+p.id*0.37)%1, k=ph<0.09?Math.sin(ph/0.09*Math.PI):0, far=clamp((78-dc)/12,0,1);
      rt.glint.material.opacity=(0.1+0.9*k)*far; rt.glint.scale.setScalar((0.035+0.2*k)*(1+dc/26)); rt.glint.visible=far>0; }
    if(!slow) continue;
    if(rt.mesh&&!p.f&&Math.abs(groundAt(p.x,p.z)-(rt.g0===undefined?groundAt(p.x,p.z):rt.g0))>0.02) pouchSeat(p,rt);   // dug or raised under it
    const H=p.held; if(!H) continue;
    if(H.job&&!jobsState().jobs.some(j=>j.id===H.job)){ delete H.job; H.hide=1; }   // the camp's job ran out: its men keep it at a hideout there
    if(H.job) continue;
    const dh=Math.hypot(H.x-player.x,H.z-player.z);
    if(rt.band){ if(!rt.band.some(m=>!m.dead&&!m.yielded&&!m.captive&&!m.jailed)){ p.held=null; rt.band=null; }   // beaten: yours to take
      else if(dh>320){ for(const m of rt.band) if(!m.dead){ m.dead=true; scene.remove(m.rig.g); } rt.band=null; if(rt.tents){ scene.remove(rt.tents); rt.tents=null; } } }
    else if(dh<140&&player.alive) pouchBandRaise(p,rt);
  }
  if(slow) for(const id of [...POUCHRT.keys()]) if(!L.some(p=>p.id===id)) pouchForget(id);
}
// E by a pouch: Take. Refused, gently, while any of the band that keeps it stands within reach of it
function pouchActions(acts){ if(!colony) return; let best=null, bd=2.6;
  for(const p of pouchList()){ const d=Math.hypot(p.x-player.x,p.z-player.z); if(d<bd&&Math.abs((p.y||0)-player.y)<2.4){ bd=d; best=p; } }
  if(best) acts.push({key:'E',label:'Take',ok:true,run:()=>takePouch(best)}); }
function takePouch(p){
  const L=pouchList(); if(!L.includes(p)) return false;
  if(p.held){ pouchBandUp(p); if(pouchGuards(p)){ floatText('The bandits guard your pouch'); return false; } p.held=null; }
  L.splice(L.indexOf(p),1); pouchForget(p.id);
  for(const k in p.goods){ const n=+p.goods[k]||0; if(n>0) give(k,n); }
  // a tool comes back as it was, never twice: one you have made again since stays one
  const got=[]; for(const k of POUCH_TOOLS){ const n=Math.min(+(p.tools||{})[k]||0,k==='pickaxe'?2:1); if(n>(inv[k]||0)){ inv[k]=n; got.push(k); } }
  if(p.eggs&&p.eggs.length) colony.eggs=(colony.eggs||[]).concat(p.eggs);
  if(got.length){ buildHotbar(); for(const k of got){ const id=k==='pickaxe'&&inv.pickaxe>=2?'ipick':k; feed(null,0,(CRAFT.find(q=>q.id===id)||{}).name||k,ICONS[id]||''); } }
  renderRes(); sfx('rustle',0.9);
  return true;
}
// marks: a small pouch on the compass (pinned to its edge when behind you) and on both maps; one bandits keep, darker
function pouchGlyph(g,x,y,r,col){ g.fillStyle=col; g.beginPath(); g.moveTo(x-r*0.42,y-r); g.lineTo(x+r*0.42,y-r); g.lineTo(x+r*0.22,y-r*0.55);
  g.bezierCurveTo(x+r*1.2,y-r*0.3,x+r*1.05,y+r,x,y+r); g.bezierCurveTo(x-r*1.05,y+r,x-r*1.2,y-r*0.3,x-r*0.22,y-r*0.55); g.closePath(); g.fill(); g.lineWidth=1.5; g.strokeStyle='#0c0a07'; g.stroke(); }
const pouchCol=p=>p.held?'#b0563c':'#e2b06a';
function pouchMapMarks(g,toPx,round){ if(!colony) return;
  for(const p of pouchList()){ let [px,py]=toPx(p.x,p.z); if(round){ const S=$('mini').width/2, dx=px-S, dy=py-S, d=Math.hypot(dx,dy), m=S-9; if(d>m){ px=S+dx/d*m; py=S+dy/d*m; } } pouchGlyph(g,px,py,round?5:7,pouchCol(p)); } }
// a save the moment you fall (as you will rise: by your fire, whole, empty-handed, your pouch where you fell) and again as
// you rise, so a reload never undoes a death
function pouchSave(dead){
  if(!player||!running||botOn) return;
  if(net.active&&!MP.inWorld) return;
  const keep=dead?{x:player.x,z:player.z,y:player.y,hp:player.hp,food:player.food,warm:player.warm}:null;
  try{ if(dead){ const pt=riseAt(); Object.assign(player,{x:pt.x,z:pt.z,y:groundAt(pt.x,pt.z)+0.5,hp:100,food:70,warm:80}); }
    if(net.active) saveMine(); else saveGame('auto'); }
  catch(e){} finally{ if(keep) Object.assign(player,keep); }
}
