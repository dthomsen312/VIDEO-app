// ================= the castle: its ruler's choices, kept, shared and laid on the building =================
// Kept with the world by each castle's fire (KEEP.m), told to friends whole when it changes; the host decides, a friend asks (keepAsk).
const keepRec=(id,make)=>KEEP.m[id]||(make?KEEP.m[id]={}:null);
function keepClean(d){ const M={}; if(!d||typeof d!=='object') return M; const RM=/^[A-Za-z]{1,5}\d?[a-c]?$/;
  for(const id in d){ const k=d[id], o={}; if(!/^\d+$/.test(id)||!k||typeof k!=='object') continue; if(k.u&&typeof k.u==='object'){ const U={}; for(const r in k.u) if(RM.test(r)&&CASV[k.u[r]]) U[r]=k.u[r]; if(Object.keys(U).length) o.u=U; }
    if(k.v&&typeof k.v==='object'){ const v=k.v, w=o.v={n:clamp(v.n|0,0,4),d:clamp(v.d|0,0,2),g:clamp(v.g|0,0,2),c:clamp(Math.floor(+v.c||0),0,1e6)}; if(+v.t>0) w.t=Math.floor(+v.t); }
    if(k.s&&typeof k.s==='object'){ const S={}, had=new Set(); for(const p in k.s) if(/^[A-Za-z]{1,5}\d?[a-c]?\.[pbh]\d$/.test(p)&&typeof k.s[p]==='string'&&casFind(k.s[p])&&!had.has(k.s[p])){ S[p]=k.s[p]; had.add(k.s[p]); } if(Object.keys(S).length) o.s=S; }
    if(k.c) o.c=clamp(k.c|0,0,CASCLOTH.length-1); if(Object.keys(o).length) M[id]=o; } return M; }
function keepReset(d){ KEEP.m=keepClean(d); KEEP.sent='{}'; KEEP.cn=null; }
function keepSend(full){ const j=JSON.stringify(KEEP.m); if(j!==KEEP.sent||full&&j!=='{}'){ KEEP.sent=j; mpSend('h',{t:'keep',m:KEEP.m}); } }
function keepTold(m){ KEEP.m=keepClean(m); KEEP.cn=null; if(!$('keep').hidden) renderKeep(); }
const casFind=k=>typeof FINDS!=='undefined'&&!!FINDS[k];
// whose a castle is: the ruler of the realm that holds its fire
const keepMine=(t,uid)=>{ const F=t&&t.fac&&facById[t.fac]; return !!F&&!F.fallen&&(uid===undefined||uid===MY_ID?rulesFac(F.id):F.ruler===uid); };
// one's own page does it, or asks the host to; what it costs is paid here and comes back if the host will not
function keepAsk(d,cost){ if(cost&&!hasCost(cost)) return false; if(net.guest()){ if(cost) pay(cost); net.req(Object.assign({op:'keep',cost},d)); return true; } if(!keepDo(d,MY_ID)) return false; if(cost) pay(cost); return true; }
function keepHost(d,uid){ if(uid===MY_ID) return; if(!keepDo(d,uid)&&d.cost&&typeof d.cost==='object'){ const c={}; for(const k in d.cost) if(RES.includes(k)&&+d.cost[k]>0) c[k]=Math.min(1e5,+d.cost[k]); net.toPeer(uid,{t:'give',cargo:c,why:'quiet'}); } keepSend(); }
// the acts themselves: true when done
const KEEPDO={
  use(t,d){ const r=t.plan.rooms[d.r]; if(!casCan(r)||!CASV[d.u]||!casFits(t.plan,d.r,d.u)) return false; const K=keepRec(t.id,1), U=K.u||(K.u={}); if(U[d.r]===d.u) return false; U[d.r]=d.u; return true; },
  cloth(t,d){ const c=d.c|0; if(c<1||c>=CASCLOTH.length||(keepRec(t.id)||{}).c===c) return false; keepRec(t.id,1).c=c; return true; } };
function keepDo(d,uid){ const t=structById.get(+d.id); if(!t||!t.plan||!keepMine(t,uid)||!KEEPDO[d.a]) return false; if(!KEEPDO[d.a](t,d,uid)) return false; KEEP.cn=null; casApply(t); casHome(t,uid); return true; }
// ---- what is chosen, laid on the building ---- each room whose use, cloth or coins changed is furnished anew; its shape is made again while the old one still stands
function casApply(t){ const Q=t.plan; if(!Q||!Q.signs) return; const K=KEEP.m[t.id]||{}, U=K.u||{}, F=t.fac&&facById[t.fac], own=!!F&&(rulesFac(F.id)||humanRealm(F)), ch=[], near=new Set(); for(const id in Q.rooms){ const r=Q.rooms[id]; if(!casCan(r)) continue; if(r.use0===undefined) r.use0=r.use; const w=CASV[U[id]]?U[id]:r.use0; if(r.use!==w){ r.use=w; ch.push(id); for(const g of Q.signs) if(g.id===id) near.add(g.at); } }
  const vl=own?casVaultLook(K.v||{}):undefined, bed=Object.keys(Q.rooms).find(i=>Q.rooms[i].use==='bed'); if(JSON.stringify(vl)!==JSON.stringify(Q.vl)){ Q.vl=vl; if(Q.rooms.R0b) ch.push('R0b'); } if((K.c||0)!==(Q.bc||0)){ Q.bc=K.c||0; if(bed) ch.push(bed); }
  if(!ch.length) return; const set=new Set(ch); for(const id of ch) casRefit(Q,id); if(player&&player.sit){ const p=castleRoomAt(Q,player.x-t.x,player.y-t.y,player.z-t.z,0.6); if(p&&set.has(p.id)){ const s=player.sit; player.sit=null; player.x=s.ox; player.z=s.oz; } }
  if(t.cols) t.cols=t.cols.filter(b=>!set.has(b.rm)).concat(...ch.map(id=>casRoomBoxes(Q.lay[id],id).map(b=>casBoxW(t,b)))); if(t.stations) t.stations=t.stations.filter(s=>!set.has(s.rm)).concat(...ch.map(id=>casRoomSt(Q,id).map(s=>casStW(t,s))));
  if(CAS.Q===Q) for(const id of new Set([...ch,...near])) CAS.redo.add(id); }
// a box and a station of the castle's own frame, set in the world
const casBoxW=(t,b)=>({x:t.x+b.x,z:t.z+b.z,rot:b.rot||0,hx:b.hx,hz:b.hz,br:b.br||Math.hypot(b.hx,b.hz)+1.2,house:true,walk:!!b.walk,ax:t.plan&&!b.rot&&!b.rd?1:undefined,rd:b.rd,post:b.post,pr:b.pr,rm:b.rm,lo:b.lo===undefined?undefined:t.y+b.lo,hi:b.hi===undefined?undefined:t.y+b.hi});
const casStW=(t,s)=>Object.assign({kind:s.kind,x:t.x+s.x,z:t.z+s.z,y:t.y+(s.y||0),t,cell:s.cell,pdz:s.pdz},s.kind==='seat'&&s.aim?{fy:t.y+s.y}:null,s.face===undefined?null:{face:s.face,two:s.two},s.rm===undefined?null:{rm:s.rm},s.room===undefined?null:{room:s.room},s.pl?{pl:s.pl,pk:s.pk,top:t.y+s.top,px:t.x+s.px,pz:t.z+s.pz,pd:s.pd,ry:s.ry}:null,s.aim?{aim:Object.assign({},s.aim,{x:t.x+s.aim.x,z:t.z+s.aim.z,y0:t.y+s.aim.y0,y1:t.y+s.aim.y1})}:null);
// the finds a room has no place for any more go home with its ruler
function casHome(t,uid){ const K=KEEP.m[t.id], Q=t.plan; if(!K||!K.s) return; const L=castleLay(Q), back=[]; for(const p in K.s){ const [id,pl]=p.split('.'); if(!(L[id]||[]).some(q=>q.pl===pl)){ back.push(K.s[p]); delete K.s[p]; } } if(back.length) findsTo(uid,back); if(!Object.keys(K.s).length) delete K.s; }
const findsTo=(uid,L)=>{ if(uid===undefined||uid===MY_ID){ if(colony) colony.finds=[...new Set((colony.finds||[]).concat(L))]; } else net.toPeer(uid,{t:'finds',k:L}); };
// ---- what the rooms give ---- counted once a second: how many rooms of a use a realm's castles were given (as built they are only furniture)
function casCount(fac,use){ const now=performance.now(); if(!KEEP.cn||now-KEEP.cnT>900){ const C=KEEP.cn={}; KEEP.cnT=now; for(const id in KEEP.m){ const t=structById.get(+id), k=KEEP.m[id]; if(!t||!t.fac||!t.city||!t.city.castle||t.tier<4) continue; const c=C[t.fac]||(C[t.fac]={}); for(const r in k.u||{}) c[k.u[r]]=(c[k.u[r]]||0)+1; for(const p in k.s||{}) if((k.u||{})[p.split('.')[0]]==='trophy') c.shown=(c.shown||0)+1; if(k.v) c.coins=(c.coins||0)+(k.v.c||0); } }
  const c=fac&&KEEP.cn[fac]; return c?Math.min(c[use]||0,CASV[use]?CASV[use].m:1e9):0; }
const casMood=fid=>casCount(fid,'oratory')*2+casCount(fid,'feast')*3;
function casIncome(){ const f=player.fac, n=casCount(f,'guest')*8+casCount(f,'shown')*6; if(n>0){ give('coins',n); note('Guests at your castle: +'+n,'#d8ae57'); } }
// ---- the panel ---- a room's cards, one for each use; the bedchamber's cloths; the vault
const KP={id:null,room:null,pg:''};
function openKeep(t,room,pg){ KP.id=t.id; KP.room=room; KP.pg=pg; showOverlay('keep'); $('keep-body').scrollTop=0; tcFirst('keep'); }
const keepPages={
  room(t,r){ const U=(keepRec(t.id)||{}).u||{}, now=U[r.id]; $('keep-title').innerHTML=cic(CASV[r.use]?CASV[r.use].i:'key')+'<span>'+esc(casName(r.use))+'</span><em>'+resIc('coins')+Math.floor(inv.coins||0)+'</em>';
    return Object.keys(CASV).filter(u=>now===u||casFits(t.plan,r.id,u)).map(u=>{ const V=CASV[u], c=casPrice(r,u), own=now===u; return tcard({id:'use'+u,ic:cic(V.i),n:V.n,v:V.v,pip:V.m>1?[Math.min(V.m,casCount(t.fac,u)),V.m]:undefined,c:own?undefined:c,b:own?undefined:'Furnish',st:own?'own':hasCost(c)?'can':'dear',a:{'data-keep':'use:'+u}}); }); },
  cloth(t,r){ const now=(keepRec(t.id)||{}).c||0, c={coins:25}; $('keep-title').innerHTML=cic('bed')+'<span>Bedchamber</span><em>'+resIc('coins')+Math.floor(inv.coins||0)+'</em>';
    return CASCLOTH.slice(1).map((q,i)=>tcard({id:'cloth'+i,ic:IC('<path d="M4 3h16v15l-4 3-4-3-4 3-4-3z" fill="'+q[2][0]+'"/><path d="M5.500 4.500h13v12.600l-2.500 1.900-4-3-4 3-2.500-1.900z" fill="'+q[1]+'"/><path d="M12 6.500l2.800 4-2.800 4-2.800-4z" fill="'+q[2][1]+'"/><path d="M3 2.500h18" stroke="#8a6a48" stroke-width="1.800" stroke-linecap="round"/>'),n:q[0],c:now===i+1?undefined:c,b:now===i+1?undefined:'Hang',st:now===i+1?'own':hasCost(c)?'can':'dear',a:{'data-keep':'cloth:'+(i+1)}})); } };
function renderKeep(){ const el=$('keep-body'); if(!el||$('keep').hidden) return; const t=structById.get(KP.id), r=t&&t.plan&&t.plan.rooms[KP.room]; if(!r||!keepMine(t)||!keepPages[KP.pg]){ hideOverlay('keep'); return; } const L=keepPages[KP.pg](t,r); el.className='pg-'+KP.pg; tcDraw(el,tcFlow(el,L)); tcMark('keep'); }
const keepPress={
  use(t,r,u){ if(!keepAsk({id:t.id,a:'use',r:r.id,u},casPrice(r,u))) return; sfx('build'); banner(CASV[u].n,CASV[u].v,'place'); renown(8); hideOverlay('keep'); requestLock(); },
  cloth(t,r,c){ if(keepAsk({id:t.id,a:'cloth',c:+c},{coins:25})){ sfx('build',0.7); hideOverlay('keep'); requestLock(); } } };
$('keep-body').addEventListener('click',e=>{ const b=e.target.closest('[data-keep]'), t=structById.get(KP.id), r=t&&t.plan&&t.plan.rooms[KP.room]; if(!b||b.disabled||!r) return; const [k,v]=b.dataset.keep.split(':'); if(keepPress[k]) keepPress[k](t,r,v); renderRes(); renderKeep(); });
$('keep').addEventListener('mousedown',e=>{ if(e.target===$('keep')){ hideOverlay('keep'); requestLock(); } });
// ---- what E does at a castle's own things ---- what stands in a room is offered only in that room
const KEEPK=new Set(['csign','cread','cmeal','cvault','cplace']);
const keepIn=s=>{ const Q=s.t&&s.t.plan, q=Q&&castleRoomAt(Q,player.x-s.t.x,player.y-s.t.y,player.z-s.t.z,0.5); return !!q&&(s.rm[0]==='#'?(Q.signs.find(g=>g.id===s.room)||{}).at===q.id:q.id===s.rm); };
// (one that has nothing to offer now is passed over, so that it hides nothing else)
const keepCan={ csign:s=>keepMine(s.t), cread:s=>player.readDay!==Math.floor(time), cmeal:s=>player.mealDay!==Math.floor(time)&&player.fac===s.t.fac, cvault:s=>keepMine(s.t), cplace:s=>false };
const keepSee=s=>!KEEPK.has(s.kind)||(keepIn(s)&&keepCan[s.kind](s));
const keepActs={
  csign(s,acts){ const r=s.t.plan.rooms[s.room], pg=r.use==='bed'?'cloth':'room'; acts.push({of:s,key:'E',label:casName(r.use)+' · what this room is for',say:casName(r.use),ok:true,run:()=>openKeep(s.t,s.room,pg)}); },
  cread(s,acts){ acts.push({of:s,key:'E',label:'Read a while',say:'Read',ok:true,run:()=>casRead(s)}); },
  cmeal(s,acts){ acts.push({of:s,key:'E',label:'Eat at the long table',say:'Eat',ok:true,run:()=>{ player.mealDay=Math.floor(time); player.food=Math.min(100,player.food+60); player.hp=Math.min(100,player.hp+15); sfx('eat',0.8); floatText('+60 food'); }}); },
  cvault(s,acts){ acts.push({of:s,key:'E',label:'Your vault',say:'Vault',ok:true,run:()=>openKeep(s.t,s.rm,'vault')}); } };
// an hour with a book: a little of what one is worst at
function casRead(s){ player.readDay=Math.floor(time); const k=['wood','mining','combat','athletics','building','intrigue'].sort((a,b)=>skills[a]-skills[b])[0]; addXp(k,6+2*lvlOf(skills[k])); sfx('chime',0.6); }
// ---- every half second ---- a castle is brought to what was chosen for it (a world just loaded, a host's word, a crown taken)
function keepTick(dt){ KEEP.t=(KEEP.t||0)-(dt||0); if(KEEP.t>0||!player) return; KEEP.t=0.5; for(const t of towers) if(t.plan&&t.stations) casApply(t); }
