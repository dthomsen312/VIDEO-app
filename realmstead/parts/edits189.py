# edits189 (the owner, 29 December: "I want the player to be able to choose what happens in these castles, what happens in the rooms, what these rooms are
# dedicated for. A player should be able to buy a vault if they want … A player should also be able to have a bedroom that they can customize with their
# trophies and totems and random things that they find around the world … find a couple assets for really rare trophies and statues and cool artwork")
# In your own castle every room that is not fixed is given its use at the sign by its door (parts/castle8.js what it looks like, parts/castle9.js what is
# kept, shared, paid for and what it gives).
r("function castleParts(H,fc,tier,style){\n",rd('castle8.js')+"function castleParts(H,fc,tier,style){\n")
r("function furnTick(dt){\n  castleTick(dt);",rd('finds.js')+rd('castle9.js')+"function furnTick(dt){\n  keepTick(dt); castleTick(dt);")
# a room's lamps apart from its hearth, which stays where it was built
r("const F=Q.fit={}, R=Q.rooms; for(const id in R){ const r=R[id]; if(r.out||r.round) continue; const u=casUse(r), f=F[id]={hearth:null,hearths:[],lamps:[]}, S=castleSides(Q,r),","const F=Q.fit={}, R=Q.rooms; for(const id in R) if(!R[id].out&&!R[id].round) casFitRoom(Q,id,F); return F; }\nfunction casFitRoom(Q,id,F){ { const r=Q.rooms[id], old=F[id], u=casUse(r), f=F[id]={hearth:old?old.hearth:null,hearths:old?old.hearths:[],lamps:[]}, S=castleSides(Q,r),")
r("    if(u.h&&!r.well){ // its hearth:","    if(!old&&u.h&&!r.well){ // its hearth:")
r("    if(r.use==='hall') for(const s of S) if(s.k==='l'||s.k==='r'){ const L=casFree(","    if(!old&&r.use==='hall') for(const s of S) if(s.k==='l'||s.k==='r'){ const L=casFree(")
# the furniture of the new uses; what is tall or hangs keeps clear of the signs; the places for what one finds
r("  const U=r.use, tapsUp=()=>{","  const at=(k,x,z,ry,o)=>{ const D=dims(k,o&&o.size), c=Math.abs(Math.sin(ry)), n=Math.abs(Math.cos(ry)); return hit(x,z,(D.w*n+D.d*c)/2,(D.w*c+D.d*n)/2)?null:add(k,x,z,ry,o); }, PL={}, place=(k,q,p)=>{ if(p){ PL[q]=PL[q]||0; p.pl=q+PL[q]++; } return p; };\n  // a piece in a corner or along a wall, whichever way round it fits: clear of the windows it would stand before, its back to a wall if it can be\n  const nook=(k,o)=>{ o=o||{}; const D=dims(k,o.size); let b=null, bv=-1e9; for(let q=0;q<4;q++){ const ry=[0,Math.PI/2,Math.PI,-Math.PI/2][q], hx=(q&1?D.d:D.w)/2, hz=(q&1?D.w:D.d)/2, xa=r.x0+rail+hx, xb=r.x1-rail-hx, za=r.z0+rail+hz, zb=r.z1-rail-hz, sx=-Math.sin(ry), sz=-Math.cos(ry); if(xb<xa||zb<za) continue; const put=(x,z)=>{ if(hit(x,z,hx,hz)) return; let v=V(q+Math.round(x*3)+Math.round(z*7))*0.15; for(const s of S){ const X0=s.ax==='x', e=X0?Math.abs(x-s.sg*hx-s.at):Math.abs(z-s.sg*hz-s.at); if(e>rail+0.03) continue; const m=X0?z:x, h=X0?hz:hx; if(!casFree(s,y+0.05,y+D.h,0.05).some(([a,c])=>m-h>=a-0.01&&m+h<=c+0.01)) return; v+=-(X0?sx:sz)*s.sg>0.5?1.3:0.9; } if(v>bv){ bv=v; b=[x,z,ry]; } }; for(let i=0;i<=20;i++){ const x=xa+(xb-xa)*i/20, z=za+(zb-za)*i/20; put(x,za); put(x,zb); put(xa,z); put(xb,z); } } return b?add(k,b[0],b[1],b[2],o):null; };\n  // what hangs on a wall: near its middle, clear of every piece as high as it reaches (and of what will stand on it: tall); clear: nothing under it either, and off the ways that stay open\n  const pin=(k,o)=>{ const D=dims(k,o.size), h0=y+o.up, h1=h0+(o.tall||D.h); let b=null, bv=-1e9; for(const s of S) for(const [a,c] of casFree(s,h0,h1,0.1)){ if(c-a<D.w+0.06) continue; const n=Math.max(1,Math.ceil((c-a-D.w)/0.25)), X0=s.ax==='x', e=s.at+s.sg*D.d/2, hx=(X0?D.d:D.w)/2, hz=(X0?D.w:D.d)/2; for(let i=0;i<=n;i++){ const u=a+0.03+D.w/2+(c-a-D.w-0.06)*i/n, x=X0?e:u, z=X0?u:e; if(o.clear&&hit(X0?x+s.sg*0.04:x,X0?z:z+s.sg*0.04,hx,hz)) continue; if(P.some(p=>{ if(p.sm||p.flat) return false; const q=Math.abs(Math.cos(p.ry)), w=Math.abs(Math.sin(p.ry)), t=p.y+p.h+(p.pl&&p.pl[0]!=='h'?p.k==='base'?1.8:0.65:0); return p.y<h1-0.02&&t>h0+0.02&&Math.abs(p.x-x)<(p.w*q+p.d*w)/2+hx+0.1&&Math.abs(p.z-z)<(p.w*w+p.d*q)/2+hz+0.1; })) continue; const v=-Math.abs(u-(s.u0+s.u1)/2)+V(i+s.k.charCodeAt(0)*3+P.length)*0.12; if(v>bv){ bv=v; b=[x,z,s,u]; } } } if(!b) return null; const s=b[2], p=add(k,b[0],b[1],s.ax==='x'?s.sg*Math.PI/2:s.sg>0?0:Math.PI,{sd:s.k,at:b[3],ax:s.ax,wa:s.at,sg:s.sg,up:o.up,gap:0.1}); p.y=y+o.up; if(!o.clear){ O.pop(); p.no=1; } return p; };\n  const U=r.use, tapsUp=()=>{")
r("  if(U==='hall'){ const D=castleDais(Q), zd=","  const HF={Q,r,f,u,big,cx,cz,lx,lz,X,ends,cloth,V,S,hit,wall,walls,mid,at,nook,pin,on,table,board,stock,shelf,hang,shields,rug,byFire,tapsUp,place}; if(CASNEW[U]){ CASNEW[U](HF); return P; }\n  if(U==='hall'){ const D=castleDais(Q), zd=")
r("  else if(U==='winch'){ mid('winch',cx,cz,0,{gap:0.6}); walls('rack',2); stock('crate',2); wall('settle'); } else if(U==='lower'){ stock('barrel',3); stock('crate',2); }\n  return P; }","  else if(U==='winch'){ mid('winch',cx,cz,0,{gap:0.6}); walls('rack',2); stock('crate',2); wall('settle'); } else if(U==='lower'){ stock('barrel',3); stock('crate',2); }\n  if(CASADD[U]) CASADD[U](HF); return P; }")
r("for(let i=0;i<=n;i++){ const c=a+0.03+D.w/2+(b-a-D.w-0.06)*i/n, e=","for(let i=0;i<=n;i++){ const c=a+0.03+D.w/2+(b-a-D.w-0.06)*i/n; if(SG.length&&h[1]>y+1.2&&SG.some(g=>g.ax===s.ax&&g.wa===s.at&&g.sg===s.sg&&Math.abs(g.u-c)<D.w/2+0.26&&g.y+0.26>h[0]&&g.y-0.26<h[1])) continue; const e=")
r("  const wall=(k,o)=>{ o=o||{}; const D=dims(k,o.size), h=","  const SG=(Q.signs||[]).filter(g=>g.at===r.id), wall=(k,o)=>{ o=o||{}; const D=dims(k,o.size), h=")
r("    if(p.k==='long'||p.k==='form'){ const m=p.k==='long'?4:1,","    if(CASDR[p.k]) CASDR[p.k]({K,Q,p,C,c,n,A,st,F,bx,W,D,H,V}); else if(p.k==='long'||p.k==='form'){ const m=p.k==='long'?4:1,")
r("#a8853f','#6b4c2a']][Math.floor(V(1)*4)], m=6;","#a8853f','#6b4c2a']], G=p.tc||GG[Math.floor(V(1)*4)], m=6;")
r("K.quad(F.P(u0,y0,e),F.P(u1,y0,e),F.P(u1,y1,e),F.P(u0,y1,e),F.D); }, G=[['#3d2320'","K.quad(F.P(u0,y0,e),F.P(u1,y0,e),F.P(u1,y1,e),F.P(u0,y1,e),F.D); }, GG=[['#3d2320'")
r("  const U=r.use, tapsUp=()=>{ if(taps) hang('tap',taps,{","  const U=r.use, tapsUp=()=>{ if(taps) hang('tap',taps,{tc:U==='bed'&&CASCLOTH[Q.bc]?CASCLOTH[Q.bc][2]:undefined,")
r("yield; casDress(K,Q,r,C); return K; }","yield; casDress(K,Q,r,C); for(const g of castleSigns(Q)) if(g.at===id) casSign(K,Q,g); return K; }")
# what holds you and what one can do there, by the room, so that they go when its furniture does
cut("  { const L=castleLay(Q); for(const id in L) for(const p of L[id]){ if(p.no||p.h<0.3) continue; const o={lo:p.y-0.1,","\n","  { const L=castleLay(Q); for(const id in L) boxes.push(...casRoomBoxes(L[id],id)); }")
cut("  { const L=castleLay(Q); for(const id in L) for(const p of L[id]) if((p.k==='chair'||","\n","  castleLay(Q); st.push(...casSignSt(Q)); for(const id in R) st.push(...casRoomSt(Q,id));")
cut("castleBoxes=cp.boxes.map(b=>({x:t.x+b.x,z:t.z+b.z,rot:b.rot||0,","\n","castleBoxes=cp.boxes.map(b=>casBoxW(t,b));")
cut("t.stations=kp.stations.map(s=>Object.assign({kind:s.kind,","\n","t.stations=kp.stations.map(s=>casStW(t,s));")
r("  t.boxes=null; t.cols=castleBoxes||null; if(!castleBoxes){","  t.boxes=null; t.cols=castleBoxes||null; if(castleBoxes&&t.plan) casApply(t); if(!castleBoxes){")
# a room made again: the old one stands till the new one is ready, its furniture with it
r("made:0,ms:0};","made:0,ms:0,redo:new Set()};")
r("if(!best) return; C.R.set(best,{m:null,seen:C.time}); C.jid=best;","if((!best||bv>-50)&&C.redo.size){ const id=C.redo.values().next().value, r=C.R.get(id); C.redo.delete(id); if(r&&r.m){ C.jid=id; C.job=casMake(t,Q,id); } continue; } if(!best) return; C.R.set(best,{m:null,seen:C.time}); C.redo.delete(best); C.jid=best;")
r("const r=C.R.get(C.jid); if(r){ r.m=s.value; r.seen=C.time;","const r=C.R.get(C.jid); if(r){ if(r.m){ scene.remove(r.m); r.m.geometry.dispose(); } r.m=s.value; r.L=castleLay(Q)[C.jid]; r.seen=C.time;")
r("if(all){ C.job=null; C.jid=null; C.vis.clear();","if(all){ C.job=null; C.jid=null; C.redo.clear(); C.vis.clear();")
r("const R=C.R.get(id); if(!R||!R.m) continue; for(const p of L[id]||[]){ if(p.b) continue;","const R=C.R.get(id); if(!R||!R.m) continue; for(const p of R.L||L[id]||[]){ if(p.b) continue;")
# its panel, among the others
r("""<section id="shop" class="overlay" hidden>""","""<section id="keep" class="overlay" hidden><div class="sheet"><div class="sheet-head"><h2 id="keep-title"></h2><button class="btn" data-close="keep">Close <kbd>E</kbd></button></div><div id="keep-body"></div></div></section>
<section id="shop" class="overlay" hidden>""")
r("/* cards: all there is to buy, build, raise and learn (edits181) */\n","""/* a castle's rooms, vault and cloths (edits189) */
#keep .sheet{padding:20px 26px 18px;max-width:1080px;max-height:calc(100vh - 48px);display:flex;flex-direction:column}#keep .sheet-head{flex-wrap:nowrap;align-items:center}
#keep-body{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:11px;grid-auto-rows:max-content;align-content:start;overflow:auto;min-height:0;padding:4px 6px 6px 4px;scrollbar-width:thin}
#keep-title{flex:1;display:flex;align-items:center;gap:14px;font:800 32px/1 var(--display);min-width:0}#keep-title>svg{width:46px;height:46px;flex:none}#keep-title em{margin-left:auto;margin-right:6px;display:flex;align-items:center;gap:8px;font:800 26px/1 var(--body);color:var(--gold);font-variant-numeric:tabular-nums}#keep-title em .ri{width:28px;height:28px}
#keep-body .tc{min-height:150px;padding:11px 10px 10px;gap:5px}#keep-body .pic{width:46px;height:46px}#keep-body .n{font-size:18px}#keep-body .v{font-size:17px}
/* (twelve uses: three rows, all of them on a laptop's screen) */
#keep-body.pg-room .tc{min-height:0;padding:9px 10px 10px;gap:3px}#keep-body.pg-room .pic{width:38px;height:38px}#keep-body.pg-room .go{min-height:37px}#keep-body.pg-room .tcc{padding-top:2px;padding-bottom:2px}
@media(max-width:1100px){#keep-body{gap:9px}}@media(max-width:820px){#keep-body{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* cards: all there is to buy, build, raise and learn (edits181) */
""")
r("function showOverlay(id){ $(id).hidden=false;","function showOverlay(id){ $(id).hidden=false; if(id==='keep') renderKeep();")
r("function anyOverlay(){ return [","function anyOverlay(){ return ['keep',")
r("  if(anyOverlay()){ for(const id of [","  if(anyOverlay()){ for(const id of ['keep',")
r("]) if(!$(id).hidden){ hideOverlay(id); requestLock(); return; }",",'keep']) if(!$(id).hidden){ hideOverlay(id); requestLock(); return; }")
r("]) if(o!==id) $(o).hidden=true;",",'keep']) if(o!==id) $(o).hidden=true;")
r("].some(id=>!$(id).hidden), hud=$('hud');",",'keep'].some(id=>!$(id).hidden), hud=$('hud');")
r("const tcPan=()=>[","const tcPan=()=>['keep',")
r("]) tcBox(id).addEventListener('mousemove',",",'keep']) tcBox(id).addEventListener('mousemove',")
r("const CIC={\n","const CIC={\n  candles:'<path d=\"M12 2.500c1.700 2.200 2.300 3.300 2.300 4.500a2.300 2.300 0 0 1-4.600 0c0-1.200.6-2.300 2.300-4.500z\" fill=\"#ffb33c\"/><path d=\"M10 9.500h4V19h-4z\" fill=\"#fff3dc\"/><path d=\"M4.500 8c1.100 1.500 1.500 2.200 1.500 3a1.500 1.500 0 0 1-3 0c0-.8.4-1.500 1.500-3zM19.500 8c1.100 1.500 1.500 2.200 1.500 3a1.500 1.500 0 0 1-3 0c0-.8.4-1.500 1.500-3z\" fill=\"#ff9a3c\"/><path d=\"M3 13h3v6H3zM18 13h3v6h-3z\" fill=\"#ecd9b0\"/><path d=\"M2 19h20v2.500H2z\" fill=\"#d9a63a\"/>',\n")
# E at a castle's own things
r("s.kind!=='seat'&&s.kind!=='sign'&&Math.abs(s.y-player.y)<2.2), stn=","s.kind!=='seat'&&s.kind!=='sign'&&Math.abs(s.y-player.y)<2.2&&keepSee(s)), stn=")
r("  if(stn&&lawShut(stn)) acts.push(lawNo(stn));   // (edits178)\n","  if(stn&&KEEPK.has(stn.kind)) keepActs[stn.kind](stn,acts);   // (edits189)\n  else if(stn&&lawShut(stn)) acts.push(lawNo(stn));   // (edits178)\n")
# what the rooms give
r("const before=lvlOf(skills[id]); skills[id]+=n;","if(player&&player.fac) n*=1+0.1*casCount(player.fac,'library'); const before=lvlOf(skills[id]); skills[id]+=n;")
r("  P.acts+=kinds.size;\n","  P.acts+=kinds.size+casMood(fid);\n")
r("moodK*(1+0.06*seatSkill('steward')));","moodK*(1+0.06*seatSkill('steward')+0.05*casCount(player.fac,'study'))); casIncome();")
r("s.type==='barracks'&&s.fac===player.fac).length*30, n=","s.type==='barracks'&&s.fac===player.fac).length*30+casCount(player.fac,'barracks')*8, n=")
r("s.type==='barracks'&&s.fac===fac).length*30, k=","s.type==='barracks'&&s.fac===fac).length*30+casCount(fac,'barracks')*8, k=")
r("""  if(a.myTroop) k*=1+0.05*seatSkill("marshal");""","""  if(a.fac&&a.kind==='soldier') k*=1+0.02*casCount(a.fac,'armoury'); if(a.myTroop) k*=1+0.05*seatSkill("marshal");""")
r("(colony.tech.medicine?2:1)*(1+0.6*boon('mend'))","(colony.tech.medicine?2:1)*(1+0.6*boon('mend')+0.15*casCount(player.fac,'herbs'))")
r("vill.length*0.04*(1-0.15*S.health)","vill.length*0.04*(1-0.15*S.health)*(1-0.04*casCount(player.fac,'larder'))")
# kept with the world, shared with friends
r("shops:SHOPS, beds:BEDT.m,","shops:SHOPS, beds:BEDT.m, keep:KEEP.m, finds:KEEP.got,")
r("bedsReset(d.beds);","bedsReset(d.beds); keepReset(d.keep,d.finds);")
r("bedsReset(null);","bedsReset(null); keepReset(null);")
r("shopSend(full); bedSend(full);","shopSend(full); bedSend(full); keepSend(full);")
r("    case 'beds': bedsTold(d.m); return;","    case 'keep': keepTold(d.m,d.g); return;   // (edits189)\n    case 'beds': bedsTold(d.m); return;")
# (what the host sends to one player alone comes in here)
r("    case 'kill': killRewards(d.kind,d.fac,d.job); return;\n","    case 'finds': findTold(d.k,d.w); return;   // (edits189)\n    case 'kill': killRewards(d.kind,d.fac,d.job); return;\n")
# metal in a castle's room gleams in its lamplight: here and there, by the way each face turns, and as you walk; far off, evenly
r("if(vSurf<7.5) outgoingLight+=diffuseColor.rgb*(uCasW*vLit.y+uCasD.yzw)*vLit.z*(0.45+0.55*sAO);","if(vSurf<7.5) outgoingLight+=diffuseColor.rgb*(uCasW*vLit.y+uCasD.yzw)*vLit.z*(0.45+0.55*sAO); if(vSurf>0.2&&vSurf<0.45){ vec3 gR=reflect(normalize(vClayP-cameraPosition),normalize(vClayN)); float gl=pow(clamp(0.5+0.5*sin(gR.x*7.0+vClayP.x*0.9)*cos(gR.z*7.0+vClayP.z*0.9),0.0,1.0),4.0)*smoothstep(-0.15,0.45,gR.y); gl=mix(gl,0.2,smoothstep(0.25,0.9,length(fwidth(gR)))); outgoingLight+=diffuseColor.rgb*(uCasW*vLit.y+uCasD.yzw*0.5)*(vLit.z*gl*2.6); }")
r("  if(d.op==='bed'){ if(uid!==MY_ID) bedAsk(d,uid); return; }\n","  if(d.op==='bed'){ if(uid!==MY_ID) bedAsk(d,uid); return; }\n  if(d.op==='keep'){ keepHost(d,uid); return; }   // (edits189)\n  if(d.op==='find'){ if(uid!==MY_ID&&findGive(d.k,uid)) keepSend(); return; }   // (edits189)\n")
# the vault: soldiers' pay from it, a realm's purse counts it, a thief's own mind
r("else if((C.bank||0)>=1) C.bank--; else break; C.payDebt--; }","else if(vaultPay()); else if((C.bank||0)>=1) C.bank--; else break; C.payDebt--; }")
r("const purse=own?(inv.coins||0)+(colony.bank||0):(F.res||0);","const purse=own?(inv.coins||0)+(colony.bank||0)+casCount(fid,'coins'):(F.res||0);")
r("function soldierAI(m,dt){","function soldierAI(m,dt){\n  if(m.vth&&vaultThief(m,dt)) return;   // (edits189) a thief on his way to a vault")
r("const foe=!m.duelist&&","const foe=!(o.vth&&vaultHid(o,m))&&!m.duelist&&")
r("const st=step(ni,nj,y); if(!st) continue;","const st=step(ni,nj,y); if(!st||st.y>o.top) continue;   // (edits189: o.top, a way that keeps below a height)")
# the rare finds (parts/finds.js): taken where they lie, won by a deed
r("pouchActions(acts); chestActions(acts);","findActions(acts); pouchActions(acts); chestActions(acts);")
r("S.jobs=S.jobs.filter(o=>o!==j); tally('jobdone');","S.jobs=S.jobs.filter(o=>o!==j); tally('jobdone'); findDeed(j.kind);")
# (the people of the town take him for one of theirs too, till he is known)
r("const workerFoe=(o,m)=>beast(o)||(!!o.fac&&atWar(o.fac,m.fac)&&o.kind==='soldier');","const workerFoe=(o,m)=>beast(o)||(!!o.fac&&atWar(o.fac,m.fac)&&o.kind==='soldier'&&!(o.vth&&!o.vth.seen));")
r("if((beast(o)||(o.fac&&atWar(o.fac,m.fac)&&o.kind==='soldier'))&&Math.hypot(o.x-m.x,o.z-m.z)<12)","if(workerFoe(o,m)&&Math.hypot(o.x-m.x,o.z-m.z)<12)")
r("if((beast(o)||(o.kind==='soldier'&&atWar(o.fac,m.fac)))&&Math.abs(o.x-m.x)<10","if(workerFoe(o,m)&&Math.abs(o.x-m.x)<10")
# (nothing grows through a shrine, nobody digs under it or builds on it)
r("function innFoot(x,z){ const n=innAt(x,z); if(!n) return false;","function innFoot(x,z){ if(FIN.P.length&&findFoot(x,z)) return true; const n=innAt(x,z); if(!n) return false;")
r("  if(innFoot(x,z)) return 'Too close to a building';","  if(innFoot(x,z)||findFoot(x,z,1.5)) return 'Too close to a building';")
r("  if(ok){ const n=innAt(x,z); if(n&&innClose(n,x,z,foot)){ok=false;why='Something is in the way';} }","  if(ok&&findFoot(x,z,foot)){ok=false;why='Something is in the way';}\n  if(ok){ const n=innAt(x,z); if(n&&innClose(n,x,z,foot)){ok=false;why='Something is in the way';} }")
r("  if(innGrid.size){ const L=innGrid.get((Math.floor(e.x/WG)+5000)*10007+(Math.floor(e.z/WG)+5000)); if(L) for(const w of L) collideW(e,w); }\n","  if(innGrid.size){ const L=innGrid.get((Math.floor(e.x/WG)+5000)*10007+(Math.floor(e.z/WG)+5000)); if(L) for(const w of L) collideW(e,w); }\n  if(FIN.C.length) for(const w of FIN.C) collideW(e,w);   // (edits189) an old shrine and what stands on it\n")
# ---- a town that grows leaves its castle standing ---- (each time a city with a castle grew, anywhere, its castle was planned and shaped anew though nothing about it had changed:
# a tenth of a second in one frame, and whoever stood inside saw the rooms go and come). Now: the same castle, no work at all; a castle in new colours keeps its plan, and with
# it what was chosen for its rooms; a new one is made a part a frame
r("const Q=castlePlan(co.H,co.style), hold=castleHold(Q), keep=castleKeep(Q,hold);\n  const sets=castleSets(Q,fc); sets.push(castleCourt(Q,fc,t));\n  return {plan:Q,parts:","const G=castleMaking(t,co,fc); let s; do s=G.next(); while(!s.done); return s.value; }\nfunction* castleMaking(t,co,fc){ if(!fc) fc=t.fac?facById[t.fac].color:'#4a4744'; if(!(t.city&&t.city.v23)) return castleMade(t,co); const old=t.plan, Q=old&&old.H===co.H&&old.style===co.style?old:castlePlan(co.H,co.style); yield; const rev=Q.rev||0; castleLay(Q); yield; const hold=castleHold(Q); yield; const keep=castleKeep(Q,hold); yield;\n  const sets=castleSets(Q,fc); yield; sets.push(castleCourt(Q,fc,t));\n  return {plan:Q,rev,parts:")
r("  const co=castleOf(t.city,t), cp=castleMade(t,co); yield;","  const co=castleOf(t.city,t), cp=yield* castleMaking(t,co); yield;")
r("function towerSoon(t){ if(!running||!(t.city&&t.city.castle&&t.tier>=4)){ buildTowerMesh(t); return; }","function towerSoon(t){ if(!running||!(t.city&&t.city.castle&&t.tier>=4)){ buildTowerMesh(t); return; } if(t.plan&&t.group&&t.ckey===t.y+'|'+castleKey(t,castleOf(t.city,t))){ towerJobs.delete(t); return; }")
r("function buildTowerMesh(t){ towerJobs.delete(t);","function buildTowerMesh(t){ towerJobs.delete(t); t.ckey=null;")
# (a room given another use while the shapes were being made: its walls are the same, what stands in it is not)
r("cp=hit?pre.cp:castleMade(t,co);","cp=hit?pre.cp:castleMade(t,co); t.ckey=t.y+'|'+castleKey(t,co); if(cp.plan&&cp.rev!==(cp.plan.rev||0)){ const h=castleHold(cp.plan); cp.boxes=h.boxes; cp.keep=castleKeep(cp.plan,h); }")
