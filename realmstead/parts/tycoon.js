// ================= the tycoon side (edits185): invest in your work sites and in the people who work them =================
// (the owner: "Players can invest in resource gathering. They can invest in workers. Those workers can gather resources quicker and faster, so
// long as they're happy and their needs are met … And if they don't, they will suffer the repercussions of those things." docs/tycoon.md)
// One economy: runWork gives what it always gave, times tyK, which is 1 for a site without investment at its usual hours, its people in an
// ordinary mood and nobody restless, and always 1 in a realm no player rules.
// On a site (the host's word, sent and saved): iv its levels {t tools, c carts, h a second shift, f a foreman}, hr its hours (0 to 3, none = 1,
// the usual), ur how restless its people are (1 slow, 2 half of them talk in the square, 3 tools down) and us since when.
// On a realm: cu, when it last had a feast, a day of rest, a tavern night.
const TY={SITES:new Set(['lumber','mine','cavemine','claypit','farm','pasture','bakery','icecut','kiln','sawmill','watermill','forge','mint','market']),
  BATCH:new Set(['kiln','sawmill','watermill','forge','mint','bakery']), TOP:{t:5,c:3,h:1,f:1}, MAX:60, FEAST:0.25, REST:0.5, WAGE:5, SELL:0.45, SLOW:[1,0.7,0.4,0],
  // a: work begins, b: it ends, k: what they do in it, r: how restless it makes them, a hundredth a day, m: what they think of it, w: how much more tired a day of it leaves them (0 to TIRED)
  TIRED:10, HOURS:[{n:'Short',a:8,b:16,k:0.75,r:0,m:3,w:-3},{n:'Usual',a:6,b:18,k:1,r:0,m:0,w:-1.5},{n:'Long',a:5,b:21,k:1.25,r:6,m:-6,w:1},{n:'Day and night',a:0,b:24,k:1.45,r:14,m:-14,w:2.2}],
  COST:{t:[{wood:15,stone:10},{wood:20,iron:8},{planks:16,iron:14},{planks:24,steel:9},{steel:20,coins:75}],
    c:[{wood:30,fiber:10},{planks:24,iron:5},{planks:40,iron:14}], h:[{wood:40,stone:20,coins:30}], f:[{coins:40}]},
  LOAD:{lumber:0.6,farm:0,pasture:0,mine:'stone',cavemine:'stone',claypit:'clay',icecut:'ice',sawmill:'plank',kiln:'brick'}, CLIP:[null,'Idle_Talking_Loop','Idle_FoldArms_Loop']};
const TYR={t:-1,h:0,F:[],sq:{},day:new Map(),spots:new Map()};   // worked out as it is needed, never saved
const tyInt=(v,hi)=>{ v=Math.floor(+v); return v>0?Math.min(v,hi):0; };
const tyIv=s=>{ const q=s&&s.iv||{}; return {t:tyInt(q.t,5),c:tyInt(q.c,3),h:tyInt(q.h,1),f:tyInt(q.f,1)}; };
const tyHr=s=>s.hr===undefined?1:s.hr, tyDef=s=>WORK.find(w=>w.id===s.type), tyFor=s=>TY.SITES.has(s.type)&&humanRealm(facById[s.fac]);
const tySlots=s=>{ const n=tyDef(s).slots; return tyFor(s)&&tyIv(s).h?2*n:n; };
const tyCost=(s,k)=>TY.COST[k][tyIv(s)[k]]||null;
// what a save or a friend's page tells of a site, held to what there is
function tyClean(d){ const o={iv:undefined,hr:undefined,ur:undefined,us:undefined,td:undefined}, v=tyIv(d), w=+d.td; if(w>0) o.td=Math.min(TY.TIRED,w); if(v.t||v.c||v.h||v.f) o.iv=v; if(d.hr!==undefined&&d.hr!==null&&isFinite(+d.hr)&&tyInt(d.hr,3)!==1) o.hr=tyInt(d.hr,3); const u=tyInt(d.ur,3); if(u){ o.ur=u; o.us=isFinite(+d.us)&&d.us!==null?+d.us:time; } return o; }
const tySince=(fac,k)=>{ const c=facById[fac]&&facById[fac].cu, d=c&&c[k]!==undefined?time-c[k]:1e9; return d>=0?d:1e9; };   // days since a realm's last feast, rest or tavern night
const tyResting=fac=>tySince(fac,'rest')<TY.REST, tyFeasting=fac=>tySince(fac,'feast')<TY.FEAST;

// ---- what a site gives ----
const tyGlad=m=>m>=70?1+(m-70)/150:m<50?1-(50-m)/100:1;   // content people work faster, discontent ones slower
function tyK(s){ if(!tyFor(s)) return 1; const v=tyIv(s), C=rulesFac(s.fac)&&colony;
  return !s.calm&&(tyResting(s.fac)||tyFeasting(s.fac))?0:(s.type==='market'?1:1+0.3*v.t)*(1+0.1*v.c)*(v.f&&!(C&&C.fu)?1.15:1)*TY.HOURS[tyHr(s)].k*tyGlad(moodOf(s.fac))*TY.SLOW[s.ur|0]; }
// a market's stalls sell what the stores hold far too much of, for less than it is worth: [good, what stays]
const TY_KEEP={wood:150,stone:150,iron:80,coal:80,clay:120,fiber:80,planks:100,bricks:80,steel:40,ice:20,silver:30,gold:10,grain:200,flour:150,bread:200,milk:60,eggs:60,meat:60,cooked:60};
function tySell(s,st,n){ const lv=tyIv(s).t; if(!lv||!n) return; let best=null, bv=0; for(const k in TY_KEEP){ const v=((st[k]||0)-TY_KEEP[k])*(VALUE[k]||1); if(v>bv){ bv=v; best=k; } }
  if(!best){ s.status='Nothing to spare'; return; } const acc=s.acc||(s.acc={}); acc.sale=(acc.sale||0)+1.25*lv*n/(VALUE[best]||1); const q=Math.min(Math.floor(acc.sale),Math.floor(st[best]-TY_KEEP[best])); if(q<=0) return; acc.sale=Math.min(acc.sale-q,1); st[best]-=q;
  acc.coins=(acc.coins||0)+q*(VALUE[best]||1)*TY.SELL; const c=Math.floor(acc.coins); acc.coins-=c; st.coins=(st.coins||0)+c; s.status='Selling '+(RES_NAME[best]||best).toLowerCase(); }
// a day of it, tried out on a copy: what it gives (more than 0) and takes (less), as runWork itself would. o: {up: one level more of that, hr: other hours, n: so many hands}
function tyDay(s,o){
  o=o||{}; const n=o.n===undefined?(s.workers||[]).filter(m=>!m.dead).length:o.n, own=rulesFac(s.fac)&&colony, C=own||{stats:{},tech:{}}; if(!n) return {};
  const v=tyIv(s); if(o.up) v[o.up]=Math.min(TY.TOP[o.up],v[o.up]+1); const q=Object.assign({},s,{iv:v,calm:1,acc:{},rp:0,herd:s.herd?Object.assign({},s.herd):undefined,workers:Array.from({length:n},()=>({working:true}))}); if(o.hr!==undefined) q.hr=o.hr;
  const mk=s.type==='market', st={}, a={}; if(mk) Object.assign(st,own?inv:{}); else { for(const k of ['clay','wood','grain','iron','coal','silver','flour']) st[k]=1e6; if(own){ if(!inv.coal) st.coal=s.type==='kiln'?0:1e6; if(!inv.flour&&inv.grain) st.flour=0; } } Object.assign(a,st);
  for(let i=0;i<25;i++) runWork(q,C.hungry?0.5:1,st,C.stats,C.tech); const r={}; for(const k in q.acc) if(k!=='sale'&&k!=='tk') r[k]=Math.round((st[k]||0)-(a[k]||0)+q.acc[k]+1e-6); for(const k in st) if(r[k]===undefined&&st[k]!==(a[k]||0)) r[k]=st[k]-(a[k]||0);
  if(!mk) for(const k in r) if(!r[k]&&(s.ur|0)<3) delete r[k];
  if((s.ur|0)===3){ const g=tyDay(Object.assign({},s,{ur:0}),o); for(const k in g) r[k]=0; } return r; }
const tyWorth=d=>{ let v=0; for(const k in d) v+=d[k]*(VALUE[k]||1); return v; }, tyGain=(s,o)=>{ const d=tyDay(s,o); return s.type==='market'?d.coins||0:tyWorth(d); };   // (a market sells what is over: the coins are the gain)
// what a level more brings, in minutes until it has paid for itself (null: nothing to reckon by)
function tyBack(s,k){ const c=tyCost(s,k); if(!c) return null; const n=(s.workers||[]).length||tyDef(s).slots, o=k==='h'?{up:k,n:2*n}:{up:k,n}, g=tyGain(s,o)-tyGain(s,{n})-(k==='f'?TY.WAGE:0); return g>0.5?Math.max(1,Math.round(tyWorth(c)/g*DAY_SEC/60)):null; }

// ---- how restless its people are ----
// what holds for all of a realm's sites
function tyRealm(fac){ const F=facById[fac], own=rulesFac(fac)&&colony, has={}; for(const s of structs) if(s.fac===fac&&(s.type==='chapel'||s.type==='library')) has[s.type]=1; for(const c of CITIES) if(c.t&&c.t.fac===fac&&c.houses) for(const h of c.houses){ if(h.kind==='chapel'||h.kind==='cathedral') has.chapel=1; if(h.shop==='library') has.library=1; if(h.shop==='tavern') has.tavern=1; }
  const f=tySince(fac,'feast'), r=tySince(fac,'rest'), t=tySince(fac,'tav'); return {mood:moodOf(fac),hungry:own?!!own.hungry:!!(F&&F.hg&1),idle:own?!!own.fu:!!(F&&F.hg&2),roof:citizensOf(fac).length?clamp(-newcomerRoom(fac,own&&own.stats.health>=2?3:2),0,8):0,has,feast:f<2?20*(1-f/2):0,rest:r<1.5?12*(1-r/1.5):0,tav:t<1?8:0}; }
// the chance a day, in a hundred, that they grow restless, and what makes it up
function tyRisk(s,R){ const P=[], add=(n,x)=>{ x=Math.round(x*10)/10; if(x) P.push([n,x]); }; if(!(s.workers||[]).length||!tyFor(s)) return {p:0,parts:P};
  R=R||tyRealm(s.fac); const v=tyIv(s), h=tyHr(s);
  add('Hours',TY.HOURS[h].r); add('Tired',3*(s.td||0)); if(R.hungry) add('Hungry',h>1?25:15); add('No roof',R.roof); if(R.mood<50) add('Low spirits',(50-R.mood)/2.5); if(R.mood>70) add('High spirits',-(R.mood-70)/5);
  if(v.c) add('Carts',-v.c); if(v.f&&!R.idle) add('Foreman',-4); if(R.has.chapel) add('Chapel',-3); if(R.has.library) add('Library',-2); if(R.has.tavern) add('Tavern',-2); add('Feast',-R.feast); add('Rest',-R.rest); add('Tavern night',-R.tav);
  let p=0; for(const q of P) p+=q[1]; return {p:Math.round(clamp(p,0,TY.MAX)*10)/10,parts:P}; }
const tyP=p=>1-Math.pow(1-Math.min(p,99)/100,0.04);   // that chance for one of a day's twenty-five hours
const TY_SAY=['Back to work','Restless','They talk in the square','Tools down'], TY_COL=['#9cc47a','#d8ae57','#e0954a','#e0634f'];
function tyStage(s,u,still){ const was=s.ur|0; u=clamp(u,0,3); s.ur=u||undefined; s.us=u?time:undefined; if(u!==was&&!still){ const top=u===3||!u&&was===3; if(u||was>1) noteFac(s.fac,tyDef(s).name+': '+TY_SAY[u].toLowerCase(),TY_COL[u],top); if(top&&rulesFac(s.fac)) chron(u?'✊':'⚒',TY_SAY[u]+' at the '+tyDef(s).name,TY_COL[u],1); } }
const tyHere=fac=>rulesFac(fac)||net.avatars.some(a=>!a.gone&&a.fac===fac&&facById[fac]&&facById[fac].ruler===a.uid);
// one of the day's twenty-five hours (the host): feasts end, and the dice fall for every site of the realms players rule while they are in the world
function tyTick(){
  if(net.guest()) return;
  for(let i=structs.length-1;i>=0;i--){ const s=structs[i]; if(s.type==='feast'&&!(tySince(s.fac,'feast')<TY.FEAST)) removeStruct(s); }
  for(const F of factions){ if(!humanRealm(F)||F.fallen||!tyHere(F.id)) continue; let R=null;
    for(const s of structs){ if(s.fac!==F.id||!TY.SITES.has(s.type)) continue; const u=s.ur|0; if(!(s.workers||[]).length){ s.td=undefined; if(u&&time-s.us>0.5) tyStage(s,0,1); continue; }
      const w=tyResting(F.id)?-8:TY.HOURS[tyHr(s)].w; s.td=clamp((s.td||0)+w*0.04,0,TY.TIRED)||undefined; const p=tyRisk(s,R||(R=tyRealm(F.id))).p;
      if(!u){ if(p>0&&Math.random()<tyP(p)) tyStage(s,1); }
      else if(p<=3*(s.td||0)+0.05) tyStage(s,u-1);   // what troubled them is put right, tired as they may be still
      else if(u===3){ if(time-s.us>1){ const m=s.workers.find(m=>!m.dead&&!m.hiredUntil); if(m) tyLeave(m,s); s.us=time-0.5; } }   // a day with their tools down: one goes for good, then one every half day
      else if(Math.random()<tyP(Math.min(95,4*p))) tyStage(s,u+1); else if(time-s.us>0.5) tyStage(s,u-1); } } }
// one who has had enough: out of the realm on foot, no longer one of its people
function tyLeave(m,s){ const t=capitalOf(m.fac)||s; let best=null, bs=-1e9; for(let i=0;i<16;i++){ const a=i*0.3927+0.1, x=m.x+Math.cos(a)*78, z=m.z+Math.sin(a)*78; let ok=1; for(let d=8;d<=78;d+=10) if(groundAt(m.x+Math.cos(a)*d,m.z+Math.sin(a)*d)<0.3||slopeAt(m.x+Math.cos(a)*d,m.z+Math.sin(a)*d)>MAX_WALK) ok-=0.2; const q=ok*60+Math.hypot(x-t.x,z-t.z)+Math.min(60,Math.hypot(x-player.x,z-player.z)); if(q>bs){ bs=q; best=[x,z]; } }
  woodDrop(m); s.workers=s.workers.filter(o=>o!==m); tyUp(m); if(m.toolMesh){ if(m.toolMesh.parent) m.toolMesh.parent.remove(m.toolMesh); m.toolMesh=null; } Object.assign(m,{job:null,working:false,cpath:null,nav:null,via:null,stuck:0,leaves:true,traffic:true,role:'traveler',lane:0,idx:0,route:[[m.x,m.z],best]}); noteFac(s.fac,'A worker leaves your realm','#e0634f'); }

// ---- a ruler's word: paid on their own page, done by the host ----
function tyAct(fac,d){ const F=facById[fac]; if(!F||!d) return false;
  if(d.op==='site'){ const s=structById.get(+d.id), v=s&&tyIv(s); if(!s||s.fac!==fac||!TY.SITES.has(s.type)||!TY.TOP[d.k]||+d.lv!==v[d.k]+1||+d.lv>TY.TOP[d.k]) return false; v[d.k]=+d.lv; s.iv=v; s.tyT=performance.now(); rebuildStruct(s); return true; }
  if(d.op==='hours'){ const h=tyInt(d.hr,3); for(const s of structs) if(s.fac===fac&&TY.SITES.has(s.type)&&(!d.id||s.id===+d.id)){ s.hr=h===1?undefined:h; s.tyT=performance.now(); } return true; }
  if(d.op==='cure'&&(d.k==='feast'||d.k==='rest'||d.k==='tav')){ (F.cu||(F.cu={}))[d.k]=time; for(const s of structs) if(s.fac===fac){ if(s.td) s.td=Math.max(0,s.td-(d.k==='feast'?3:d.k==='tav'?1:0))||undefined; if(s.ur){ tyStage(s,d.k==='tav'?s.ur-1:0,1); s.tyT=performance.now(); } } if(d.k==='feast'&&!net.guest()) tyFeast(fac); return true; }
  return false; }
const tySend=d=>{ if(net.guest()) net.req(d); return tyAct(player.fac,d); };
function tyInvest(s,k){ const c=tyCost(s,k); if(!c||!playerRules()||s.fac!==player.fac||!hasCost(c)) return false; const lv=tyIv(s)[k]+1; pay(c); tySend({op:'site',id:s.id,k,lv}); tally('invest'); sfx('build'); return true; }
function tyHours(s,h){ if(!playerRules()) return false; return tySend({op:'hours',id:s?s.id:0,hr:clamp(h|0,0,3)}); }
const tyFolk=()=>citizensOf(player.fac).length;
const tyPrice=k=>k==='feast'?{coins:Math.max(40,2*tyFolk())}:k==='tav'?{coins:Math.max(15,tyFolk())}:{};
const tyDone=k=>{ const c=facById[player.fac]&&facById[player.fac].cu, K=colony&&colony.court; return !!(c&&c[k]!==undefined&&Math.floor(c[k])===Math.floor(time))||k==='feast'&&!!K&&K.feastDay===Math.floor(time); };   // each once a day
function tyCure(k){ const C=playerRules()&&courtState(); if(!C||tyDone(k)||!hasCost(tyPrice(k))) return false; pay(tyPrice(k));
  if(k==='feast'){ C.feastDay=Math.floor(time); C.houses.forEach(o=>{ if(!o.jail) o.loyal=clamp(o.loyal+(o.trait==='proud'?14:8),0,100); }); C.mood=clamp(C.mood+5,0,100); } else C.mood=clamp(C.mood+2,0,100);
  tySend({op:'cure',k}); sfx('chime'); floatText(k==='feast'?'🍗 A feast in the square':k==='rest'?'A day of rest':'🍺 The first round is yours'); return true; }
// the foremen's wages, a little every hour; a day behind, and they do nothing until they are paid
function tyPay(C){ let n=0; for(const s of structs) if(s.fac===player.fac&&s.iv&&s.iv.f&&TY.SITES.has(s.type)) n++; const was=!!C.fu; if(!n){ C.fw=0; C.fu=false; return; }
  C.fw=(C.fw||0)+n*TY.WAGE/25; while(C.fw>=1){ if((inv.coins||0)>=1) inv.coins--; else if((C.bank||0)>=1) C.bank--; else break; C.fw--; } C.fw=Math.min(C.fw,n*TY.WAGE*2+1); C.fu=C.fw>n*TY.WAGE; if(C.fu!==was) note(C.fu?'Your foremen go unpaid':'Your foremen are paid',C.fu?'#e0634f':'#d8ae57'); }
// what they think of their hours, by how many work them; and how long a feast is spoken of
function tyMind(fid){ if(!humanRealm(facById[fid])) return [0,0]; let n=0, v=0; for(const s of structs) if(s.fac===fid&&TY.SITES.has(s.type)){ const k=(s.workers||[]).length; n+=k; v+=k*TY.HOURS[tyHr(s)].m*(1+(tyHr(s)>1?(s.td||0)/TY.TIRED:0)); } const f=tySince(fid,'feast'); return [n?Math.round(v/n)||0:0,f<3?Math.round(8*(1-f/3)):0]; }

// ---- in the world: their hours, their rest, their trouble, the feast ----
function tyNow(){ if(TYR.t===simT) return; TYR.t=simT; TYR.h=(time*24+6)%24; TYR.F=structs.filter(s=>s.type==='feast'); }
const tyOff=(s,i)=>{ const H=TY.HOURS[tyHr(s)], h=i>=tyDef(s).slots?(TYR.h+12)%24:TYR.h; return h<H.a||h>=H.b; };   // is the i-th of its people off shift
const TY_E={x:0,z:0,r:0.42,y0:0,fac:null};
function tyClear(x,z,fac){ const e=TY_E; if(groundAt(x,z)<0.3) return false; e.x=x; e.z=z; e.y=undefined; e.y0=groundAt(x,z); e.fac=fac; pushOut(e,2); return Math.abs(e.x-x)+Math.abs(e.z-z)<0.05; }
// the open place by a realm's highest fire where its people meet: a castle town's square, else the clearest, most level spot near the fire
function tySquare(fac){ const t=capitalOf(fac); if(!t) return null; const Q=TYR.sq[fac], key=t.id+':'+t.tier+':'+(t.city?1:0); if(Q&&Q.key===key&&(Q.ver===structVer||tyOpen(Q.x,Q.z,fac,t)[0]<=Q.bad)){ Q.ver=structVer; return Q; }
  const c=t.city, S=c&&c.square; let best=null; const look=(x,z,far)=>{ const [bad,un]=tyOpen(x,z,fac,t), v=bad*2+un*3+far*0.05; if(!best||v<best.v) best={x,z,v,bad}; };
  if(S) for(let i=0;i<9;i++){ const a=i*0.785, r=i?S.r*0.45:0; look(S.x+Math.cos(a)*r,S.z+Math.sin(a)*r,i?4:0); }
  if(!best||best.bad>2) for(let d=TOWER_CLEAR[t.tier]+6.4;d<TOWER_CLEAR[t.tier]+22;d+=2.6) for(let i=0;i<20;i++){ const a=i*0.31416+d; look(t.x+Math.cos(a)*d,t.z+Math.sin(a)*d,d); }
  return TYR.sq[fac]={x:r2(best.x),z:r2(best.z),r:6.5,f:r2(Math.atan2(t.x-best.x,t.z-best.z)),bad:best.bad,key,ver:structVer}; }
// how much stands in the way of a feast there (of 25 places), and how uneven the ground is
function tyOpen(x,z,fac,t){ let bad=0, lo=1e9, hi=-1e9; for(let i=0;i<25;i++){ const r=i?i<9?2.3:4.9:0, a=i<9?i*0.7854:i*0.3927, X=x+Math.cos(a)*r, Z=z+Math.sin(a)*r, h=groundAt(X,Z); lo=Math.min(lo,h); hi=Math.max(hi,h); if(!tyClear(X,Z,fac)||onRoad(X,Z,0.4)) bad++; }
  for(const s of structs) if(s.type!=='feast'&&s!==t&&BSIZE[s.type]&&Math.hypot(s.x-x,s.z-z)<footR(s.type)*0.85+4.6) bad+=4; return [bad,hi-lo]; }
// a place in the square for each who talks there, in rings of four who face each other
function tyRing(sq,i,r){ const g=Math.floor(i/4), a=g*2.4+0.6, d=r===undefined?(g?3.1+0.35*g:0):r, x=sq.x+Math.cos(a)*d, z=sq.z+Math.sin(a)*d, b=(i%4)*1.5708+g; return {x:x+Math.cos(b)*0.78,z:z+Math.sin(b)*0.78,f:Math.atan2(-Math.cos(b),-Math.sin(b))}; }
function tySpot(m){ if(m.tq) return m.tq; const sq=tySquare(m.fac); if(!sq) return {x:m.x,z:m.z,f:m.face||0}; const used=new Set(); for(const o of mobs) if(o!==m&&!o.dead&&o.tq&&o.fac===m.fac) used.add(o.tq.i); let q=null; for(let i=0;i<60;i++){ if(used.has(i)) continue; q=tyRing(sq,i); q.i=i; if(tyClear(q.x,q.z,m.fac)) break; } return m.tq=q; }
// where one off shift rests: round the fire when it is near enough to walk to, else a little way from the work
function tyRest(m,s,i){ if(m.trs&&m.trs.s===s&&m.trs.t>simT) return m.trs; const t=capitalOf(m.fac), n=(m.id||0)*2.4; let q=null;
  if(t&&!t.city&&Math.hypot(t.x-s.x,t.z-s.z)<75) for(let k=0;k<14&&!q;k++){ const a=n+k*0.9, r=TOWER_CLEAR[t.tier]+1.5+(k>6?1.4:0), x=t.x+Math.cos(a)*r, z=t.z+Math.sin(a)*r; if(tyClear(x,z,m.fac)) q={x,z,f:Math.atan2(t.x-x,t.z-z)}; }
  for(let k=0;k<20&&!q;k++){ const g=Math.floor(i/3), a=g*1.9+0.5+k*0.32, r=footR(s.type)+0.9+(k>9?1.6:0), b=(i%3)*2.094, x=s.x+Math.cos(a)*r+Math.cos(b)*0.7, z=s.z+Math.sin(a)*r+Math.sin(b)*0.7; if(tyClear(x,z,m.fac)) q={x,z,f:Math.atan2(-Math.cos(b),-Math.sin(b))}; }
  q=q||{x:m.x,z:m.z,f:m.face||0}; q.s=s; q.t=simT+90; return m.trs=q; }
// on foot to a place (through a town by its streets), true once there; standing there, they are left standing
function tyTo(m,p,spd,dt){ const d=Math.hypot(p.x-m.x,p.z-m.z); if(d<0.35||m.tat===p&&d<1.1){ m.tat=p; m.moving=false; m.cpath=null; m.stuck=0; m.face=angLerp(m.face||0,p.f,Math.min(1,dt*5)); return true; }
  m.tat=null; m.tact=0; if((d>25||m.cpath)&&commute(m,p.x,p.z,spd,dt)) return false; if(m.stuck>5&&d<4){ m.tat=p; m.stuck=0; return true; } moveMob(m,p.x,p.z,spd,dt); return false; }
// a person of a player's realm, before their work: true when they are about something else
function tyGo(m,dt){
  tyNow(); let f=null; for(const q of TYR.F) if(q.fac===m.fac) f=q; if(m.fsat&&(!f||f.id!==m.fsat)) tyUp(m);
  if(m.traffic||m.envoy) return false; if(!humanRealm(facById[m.fac])){ m.sh=0; m.tact=0; return false; }
  if(f){ if(!m.fsat){ m.fsat=f.id; m.fq=tyChair(m,f); if(m.tree) woodDrop(m); m.wback=false; m.cpath=null; } m.working=false; m.sh=1; m.tq=null; tyDine(m,f,dt); return true; }
  const s=m.job, W=s&&s.workers, i=W?W.indexOf(m):-1; if(i<0||!TY.SITES.has(s.type)){ m.tact=0; m.sh=0; m.tq=null; return false; }
  const u=s.ur|0, talk=u===3||u===2&&i>=Math.floor(W.length/2), away=talk||tyResting(m.fac)||tyOff(s,i);
  if(!talk) m.tq=null;
  if(!away){ m.tact=0; m.tat=null; if(m.sh){ m.duty=(m.duty||0)+dt; if(m.working||m.duty>60){ m.sh=0; m.duty=0; } }
    // slow at it: they stand a while with their arms folded
    if(u&&m.working|0||m.idl>0){ m.idl=(m.idl===undefined?-6-((m.id||0)%5)*2:m.idl)+(m.idl>0?-dt:dt); if(m.idl>0){ m.working=false; m.moving=false; m.sh=1; m.duty=0; m.tact=2; if(m.idl<0.05) m.idl=-14; return true; } if(m.idl>-0.05) m.idl=9; }
    return false; }
  if(m.tree) woodDrop(m); m.wback=false; m.working=false; m.sh=1; m.duty=0; m.idl=undefined;
  if(tyTo(m,talk?tySpot(m):tyRest(m,s,i),talk?2.6:1.9,dt)) m.tact=talk?((m.id||0)+Math.floor(simT/7))%3===0?2:1:[0,1,2][(m.id||0)%3];
  return true; }

// a friend's page: how the host says they stand or sit; what it says of a site, kept until our own word has been round
function tyPup(m,bits,ex){ m.tact=bits>>11&3; m.sh=bits&8192?1:0; if(bits&1024&&isFinite(+ex[2])){ m.pose='sit'; m.lift=+ex[2]; m.fsat=1; } else if(m.fsat){ m.pose=null; delete m.lift; m.fsat=0; } }
function tyTake(s,d){ const o=tyClean(d); s.ur=o.ur; s.us=o.us; s.td=o.td; if(s.tyT&&performance.now()-s.tyT<4000){ s.tyP=d; return; } s.tyP=null; const a=JSON.stringify(tyIv(s)); s.iv=o.iv; s.hr=o.hr; if(JSON.stringify(tyIv(s))!==a) rebuildStruct(s); }
// each second: open cards are kept true
function tyEach(){ if(net.guest()) for(const s of structs) if(s.tyP&&performance.now()-s.tyT>=4000) tyTake(s,s.tyP); if(!$('site').hidden) renderSite(); if(!$('colony').hidden&&ptab==='work') renderColony(); }

// ---- the feast ----
function tyFeast(fac){ for(const s of structs.filter(s=>s.type==='feast'&&s.fac===fac)) removeStruct(s); const q=tySquare(fac), F=facById[fac]; if(!q) return null; return addStruct('feast',q.x,q.z,{fac,owner:F.ruler||null,face:q.f,lvl:citizensOf(fac).length>8?2:1,noClear:true}); }
// a seat for each while there are some to spare (friends may want to sit), a place to stand for the rest
function tyChair(m,f){ const S=(f.stations||[]).filter(q=>q.kind==='seat'), used=new Set(), st=new Set(); for(const o of mobs) if(o!==m&&!o.dead&&o.fsat===f.id&&o.fq){ if(o.fq.seat!==undefined) used.add(o.fq.seat); else st.add(o.fq.i); }
  if(used.size<S.length-3){ let best=-1, bs=1e9; for(let i=0;i<S.length;i++){ if(used.has(i)||m.fno&&m.fno.has(i)) continue; const v=Math.hypot(S[i].x-f.x,S[i].z-f.z)+hash2(i,m.id||0,7)*2.2; if(v<bs&&!seatTaken(S[i].x,S[i].z,S[i].fy,m)){ bs=v; best=i; } }
    if(best>=0){ const q=S[best]; return {seat:best,q,x:q.x-Math.sin(q.face)*0.72,z:q.z-Math.cos(q.face)*0.72,f:q.face}; } }
  for(let i=0;i<70;i++){ if(st.has(i)) continue; const q=tyRing(f,i,5.5+(i>=20?1.7:0)); q.i=i; if(tyClear(q.x,q.z,m.fac)) return q; } return {x:m.x,z:m.z,f:0,i:99}; }
// round the tables, the fire and the barrels, not at them: the way to a place, worked out once (again when someone stands in it)
const tyCross=(a,b,c,k)=>{ let u=0, v=1; for(const i of [0,1]){ const d=b[i]-a[i], p=a[i]-c[i], h=c[i+2]-k; if(Math.abs(d)<1e-6){ if(Math.abs(p)>=h) return false; continue; } const s=(-h-p)/d, t=(h-p)/d; u=Math.max(u,Math.min(s,t)); v=Math.min(v,Math.max(s,t)); } return v-u>1e-4; };
function tyWay(f,m,p){ const h=(f.lvl||1)>1?2.65:1.35, ry=f.ry||0, bx=h+1.55, C=[[0,2.75,h+0.36,1.18],[0,-2.75,h+0.36,1.18],[0,0,1.48,1.16],[bx,0.05,0.78,1.41]];
  const N=[rotL(0,0,-ry,m.x-f.x,m.z-f.z),rotL(0,0,-ry,p.x-f.x,p.z-f.z),[bx,1.64],[bx,-1.54]]; for(const i of [-1,1]) for(const j of [-1,1]) N.push([i*(h+0.44),j*3.99],[i*(h+0.47),j*1.38]);
  const D=N.map(()=>1e9), from=[], done=[]; D[0]=0; for(;;){ let a=-1; for(let i=0;i<N.length;i++) if(!done[i]&&D[i]<1e9&&(a<0||D[i]<D[a])) a=i; if(a<0||a===1) break; done[a]=1;
    for(let i=1;i<N.length;i++){ if(done[i]) continue; const l=D[a]+Math.hypot(N[i][0]-N[a][0],N[i][1]-N[a][1]); if(l<D[i]&&!C.some(c=>tyCross(N[a],N[i],c,a?0:0.3))){ D[i]=l; from[i]=a; } } }
  const L=[]; if(D[1]<1e9) for(let i=from[1];i>0;i=from[i]){ const w=rotL(f.x,f.z,ry,N[i][0],N[i][1]); L.unshift({x:w[0],z:w[1]}); } return L; }
function tyWalk(m,f,p,dt){ if(Math.hypot(m.x-f.x,m.z-f.z)>12){ m.fw=null; return tyTo(m,p,2.4,dt); }
  if(!m.fw||m.fw.p!==p||m.stuck>1.5&&simT>m.fw.t){ m.fw={p,L:tyWay(f,m,p),t:simT+3}; m.stuck=0; m.nav=null; m.via=null; m.cpath=null; }
  const L=m.fw.L; while(L.length&&Math.hypot(L[0].x-m.x,L[0].z-m.z)<0.4) L.shift(); if(!L.length) return tyTo(m,p,2.4,dt); m.tat=null; m.tact=0; moveMob(m,L[0].x,L[0].z,2.4,dt); return false; }
function tyDine(m,f,dt){ const p=m.fq; if(m.pose==='sit'){ m.moving=false; return; }
  if(p.seat===undefined){ if(tyWalk(m,f,p,dt)) m.tact=((m.id||0)+Math.floor(simT/9))%4?1:2; return; }
  if(seatTaken(p.q.x,p.q.z,p.q.fy,m)){ (m.fno||(m.fno=new Set())).add(p.seat); m.fq=tyChair(m,f); m.fgl=0; return; }
  if(!m.fgl){ if(!tyWalk(m,f,p,dt)) return; m.fgl=0.001; m.fx=m.x; m.fz=m.z; }
  // over the bench and down
  m.fgl+=dt/0.55; const q=sitAt(p.q.x,p.q.z,p.q.y+p.q.top,p.q.fy,p.q.face,1), k=Math.min(1,m.fgl); if(k<1){ m.x=lerp(m.fx,q.x,k); m.z=lerp(m.fz,q.z,k); m.face=q.face; m.moving=true; m.speedNow=1.6; return; }
  m.fgl=0; m.pose='sit'; m.x=q.x; m.z=q.z; m.lift=q.y; m.face=m.faceS=q.face; m.moving=false; m.tact=0; }
function tyUp(m){ if(m.pose==='sit'&&m.fq){ m.pose=null; delete m.lift; m.x=m.fq.x; m.z=m.fq.z; m.y=groundAt(m.x,m.z); } m.fsat=0; m.fq=null; m.fno=null; m.fw=null; m.fgl=0; m.tact=0; m.tat=null; }
// cleared away: everyone stands up, you too
function tyOver(s){ for(const m of mobs) if(m.fsat===s.id) tyUp(m); if(player&&player.sit&&Math.hypot(player.x-s.x,player.z-s.z)<8){ const q=player.sit; player.sit=null; player.x=q.ox; player.z=q.oz; } }

// ---- what stands at a site for what was put into it ----
// a cart's load, in the cart's own frame (its bed from -1.1 to 1, half a metre to either side): stones, clay, ice, boards, bricks
function tyLoad(k,put,C,q){ const L=(sf,g,c,x,y,z,ry,a,b,d)=>{ const p0=PSURF; PSURF=sf; put(C,g,x,y,z,ry,a,b,d,c,0,0); PSURF=p0; };
  if(k==='plank'){ L(2,yWood('tyboards',S=>{ for(let j=0;j<9;j++) for(let i=0;i<4;i++) S.stick([-0.35+i*0.232+0.01*((i+j)%2),0.243+j*0.044,-1.02+0.05*((i*3+j)%4)],[-0.35+i*0.232-0.008*(j%2),0.243+j*0.044,0.86+0.06*((i+j*2)%3)],0.216,0.036,60+i+j*4); }),'#b39467',0,0,0,0,1,1,1); return; }
  if(k==='brick'){ for(let j=0;j<4;j++) for(let i=0;i<4;i++) for(let n=0;n<(j===3?4:7);n++) L(STONE_S,CGEO.fbox,['#9a5241','#8b4737','#a55f49','#93503c'][Math.floor(q()*4)],-0.345+i*0.23+(q()-0.5)*0.012,0.272+j*0.1,-0.92+n*0.27+(q()-0.5)*0.012,(q()-0.5)*0.05,0.215,0.095,0.25); return; }
  const col=k==='clay'?['#8d6246','#7f563c','#99704f']:k==='ice'?['#d3e6ec','#c4dbe4','#deedf0']:['#77716a','#6a6660','#7f7668']; for(let j=0;j<3;j++) for(let i=0;i<3-j;i++) for(let n=0;n<6-j;n++){ const r=0.155+q()*0.05; L(STONE_S,(k==='ice'?fieldStone:brokenStone)(Math.floor(q()*6)),col[Math.floor(q()*3)],(i-(2-j)/2)*0.32+(q()-0.5)*0.05,0.3+j*0.19,-0.93+j*0.17+n*0.34+(q()-0.5)*0.06,q()*6.28,r,r*0.82,r); } }
// or sacks, laid on its sloping bed
function tySacks(K,x,z,r,i){ const c=Math.cos(r), n=Math.sin(r), g=K.gy(x,z), f=Math.asin(clamp((0.585-(K.gy(x+2.5*n,z+2.5*c)-g))/2.45,-0.05,0.42)), L=[]; for(let j=0;j<(i%2?8:6);j++) L.push([(j%2?1:-1)*0.235+0.02*Math.sin(j*7),-0.86+(j>>1)*0.42+0.02*Math.cos(j*5)]);
  K.goods(x,z,r,L.map(([a,b],j)=>['sack',a,b,(j%4)*1.5708+0.2*Math.sin(j*3),0.92,{up:0.55+0.215*Math.cos(f)-b*Math.sin(f)-(K.gy(x+a*c+b*n,z-a*n+b*c)-g),sm:0}])); }
// free spots round the building's own things: a tool rack and more, one to three carts, a bell on its frame, lamp posts for the night shift
// what else stands near a site; and that as one word, to see when it has changed (a yard gives way to every building, and to the yards that were there first)
const tyNear=s=>structs.filter(o=>o!==s&&Math.abs(o.x-s.x)<34&&Math.abs(o.z-s.z)<34&&o.type!=='vent'&&o.type!=='ruin'&&o.type!=='feast');
const tyKey=s=>tyNear(s).map(o=>o.id+'.'+(o.lvl||o.tier||0)+(o.id<s.id&&o.dress?'.'+o.dress.map(d=>Math.round(d.x*2)+','+Math.round(d.z*2)).join(';'):'')).join();
// one site a quarter second, on every page: laid out anew if something was put up by it, and nothing grows where its things stand
function tyYard(dt){ if((TYR.yt=(TYR.yt||0)-dt)>0) return; TYR.yt=0.25; const n=structs.length; for(let k=0;k<n;k++){ const s=structs[TYR.yi=((TYR.yi||0)+1)%n]; if(!s.iv||!s.group||!TY.SITES.has(s.type)) continue;
    if(tyKey(s)!==s.dk){ rebuildStruct(s); return; } if(s.dress&&s.db!==s.dk){ s.db=s.dk; for(const d of s.dress){ const w=rotL(s.x,s.z,s.ry||0,d.x,d.z), r=Math.max(d.e[0],d.e[1])+1; if(!clearZones.some(c=>Math.abs(c.x-w[0])<0.05&&Math.abs(c.z-w[1])<0.05&&c.r>=r-0.05)) clearArea(w[0],w[1],r); } } return; } }
function tyDress(s,K){
  s.dress=null; if(!s.iv||!TY.SITES.has(s.type)) return; const v=tyIv(s), D=[], n0=K.cols.length, b=BSIZE[s.type], hx=b[0]/2, hz=b[1]/2, ry=s.ry; const inFrame=(x,z)=>rotL(0,0,-ry,x-s.x,z-s.z);
  const boxes=K.cols.map(c=>{ const p=inFrame(c.x,c.z), a=c.rot-ry, ca=Math.abs(Math.cos(a)), sa=Math.abs(Math.sin(a)); return [p[0],p[1],ca*c.hx+sa*c.hz,sa*c.hx+ca*c.hz]; });
  for(const h of K.mini.houses){ const D0=houseDoor(h)||{dx:0}, p=rotL(h.x,h.z,h.ry,D0.dx,h.d/2+1.3), q=inFrame(p[0],p[1]); boxes.push([q[0],q[1],1.1,1.4]); }
  for(const o of K.mini.outsk) if(o._go){ const p=inFrame(o.x,o.z); boxes.push([p[0],p[1],0.8,0.8]); } for(const o of K.mini.stalls){ const p=inFrame(o.x,o.z); boxes.push([p[0],p[1]+1.1,1.3,1.6]); }
  if(s.type==='pasture') boxes.push([0,0,pastureR(s)+0.4,pastureR(s)+0.4]); if(s.type==='farm') boxes.push([0,0,hx,hz],[0,hz,1.5,2.4]);   // (its rails, and the way in at its gateway)
  if(s.type==='mine'&&s.adit) boxes.push([0,1,1.5,6.5]);
  s.dk=tyKey(s); const yard=(o,x,z,ex,ez)=>{ const r=o.ry||0, w=rotL(o.x,o.z,r,x,z), p=inFrame(w[0],w[1]), a=r-ry, ca=Math.abs(Math.cos(a)), sa=Math.abs(Math.sin(a)); boxes.push([p[0],p[1],ca*ex+sa*ez,sa*ex+ca*ez]); };
  for(const o of tyNear(s)){ const f=BSIZE[o.type], c=o.type==='tower'?TOWER_CLEAR[o.tier|0]:o.type==='pasture'?pastureR(o)+0.5:o.type==='cave'?4:1.5; if(f&&o.type!=='pasture') yard(o,0,0.6,f[0]/2+0.4,f[1]/2+1); else yard(o,0,0,c,c); if(o.type==='pasture'){ const h=penHouseAt(o), p=inFrame(h.x,h.z); boxes.push([p[0],p[1],5,5]); }
    if(o.id<s.id&&o.dress) for(const d of o.dress) yard(o,d.x,d.z,d.e[0]+0.3,d.e[1]+0.3); }
  const free=(x,z,ex,ez)=>boxes.every(q=>Math.abs(q[0]-x)>=q[2]+ex||Math.abs(q[1]-z)>=q[3]+ez)&&Math.abs(K.high(x,z,Math.max(ex,ez))-K.low(x,z,Math.max(ex,ez)))<1.3;
  // out from the building's edge, its front first, until there is room for a thing of that size
  const find=(ex,ez,side)=>{ for(let o=0;o<6;o+=0.6){ const X=hx+ex*0.4+o, Z=hz+ez*0.4+o, L=[]; for(let u=0;u<=1.001;u+=0.125) for(const e of [1,-1]){ L.push([e*u*X,Z]); L.push([side*X,e*u*Z]); L.push([-side*X,e*u*Z]); } for(const [x,z] of L) if(Math.hypot(x,z)<15&&free(x,z,ex,ez)&&!onRoad(...K.W(x,z),0.8)&&groundAt(...K.W(x,z))>0.3&&!cityBlocks(...K.W(x,z),Math.max(ex,ez))&&!innFoot(...K.W(x,z))) return [x,z]; } return null; };
  const take=(k,p,ex,ez)=>{ boxes.push([p[0],p[1],ex+0.35,ez+0.35]); D.push({k,x:p[0],z:p[1],e:[ex,ez]}); };
  if(v.t){ const p=find(0.95,0.75,1); if(p){ pickRack(K,p[0],p[1]); K.col(p[0],p[1]+0.05,0.78,0.3); take('tools',p,0.95,0.75);
    if(v.t>1){ const q=find(0.75,0.5,1); if(q){ K.goods(q[0],q[1],0,[['grind',0,0,0,1]]); K.col(q[0],q[1],0.52,0.28); take('tools',q,0.75,0.5); } }
    if(v.t>2){ const q=find(1,0.7,-1); if(q){ K.goods(q[0],q[1],0,[['bench',0,0,0,WBEN],['hammer',-0.37,0.07,0.95,1.08,Object.assign({up:0.91,sm:1},LIE)],['plane',0.05,0.1,0.1,1,{up:0.91,sm:1}],['mallet',-0.45,-0.2,1.63,1,Object.assign({up:0.858,sm:1},LIE)]]); K.col(q[0],q[1],0.77,0.35); take('tools',q,1,0.7); } }
    if(v.t>3){ const q=find(1.05,0.7,1); if(q){ K.goods(q[0],q[1],0,[['crate',-0.5,0,0.1,1.1],['crate',0.35,-0.08,1.45,1],['crate',-0.42,0.02,0.5,0.8,{up:0.72*0.9}],['hammer',0.33,0,0.7,1.2,Object.assign({up:0.66,sm:1},LIE)]]); K.col(q[0]-0.08,q[1],0.85,0.4); take('tools',q,1.05,0.7); } }
    if(v.t>4){ const q=find(0.7,0.7,-1); if(q){ K.goods(q[0],q[1],0.2,[['barrel',0,0,0,1],['spade',0.11,0.05,0.3,1,{up:0.5}],['fork',-0.1,0.08,1.2,0.8,{up:0.45}],['maul',0.02,-0.13,2,1.1,{up:0.62}]]); K.col(q[0],q[1],0.4,0.4); take('tools',q,0.7,0.7); } } } }
  for(let i=0;i<v.c;i++){ const p=find(2.05,1.1,i%2?-1:1); if(!p) break; const r=(hash2(Math.round(s.x),Math.round(s.z),i)-0.5)*0.14, w=TY.LOAD[s.type]; K.yard('cart',p[0]-0.75,p[1],r,{load:w===undefined?1:w}); if(w===undefined) tySacks(K,p[0]-0.75,p[1],r,i); K.col(p[0]-0.6,p[1],1.35,0.85); take('cart',p,2.05,1.1); }
  if(v.f){ const p=find(0.85,0.6,1); if(p){ bellFrame(K,p[0],p[1]); take('bell',p,0.85,0.6); } }
  if(v.h) for(const e of [1,-1]){ const p=find(0.3,0.45,e); if(!p) break; K.thing(); const y=K.high(p[0],p[1],0.2); K.post(p[0],p[1]-0.06,y+2.9,0.13,BWOOD.old); K.beam([p[0]-0.2,y+2.92,p[1]-0.06],[p[0]+0.2,y+2.92,p[1]-0.06],0.16,0.05,BWOOD.dark); K.lamp(p[0],p[1],y); K.col(p[0],p[1]-0.06,0.09,0.09); take('lamp',p,0.3,0.45); }
  if(D.length) s.dress=D; }

// ---- the tables ----
const tyFlag=()=>ySheet('tyflag',()=>yFill(0,1,4,u=>[1,0,-1].map(v=>[v*0.13*(1-u),-0.36*u,0.035*Math.sin(u*3+v)*u])));
BUILT.feast=(s,K,g)=>{ const q=K.q, two=(s.lvl||1)>1, L=two?5.3:2.7, wood=BWOOD.old, pale=BWOOD.pale;
  // a long table on trestles, a runner in your colour along it, a bench on either side, all of one height
  for(const e of [-1,1]){ const z=e*2.75, y0=K.high(0,z,0.9)*0.5+Math.max(K.high(-L/3,z,1),K.high(L/3,z,1))*0.5, T=y0+0.77; K.thing();
    for(let i=0;i<3;i++) for(let j=0;j<(two?2:1);j++){ const x0=-L/2+j*L/2+0.006, x1=two?-L/2+(j+1)*L/2-0.006:L/2; K.beam([x0+(q()-0.5)*0.03*(j?0:1),T-0.024,z+(i-1)*0.262],[x1+(q()-0.5)*0.03*(j||!two?1:0),T-0.024,z+(i-1)*0.262],0.255,0.045,i===1?wood:pale); }
    const legs=two?[-2.2,-0.45,0.45,2.2]:[-0.95,0.95]; for(const x of legs){ for(const t of [-1,1]) K.beam([x,K.gy(x,z-t*0.34)-0.06,z-t*0.36],[x,T-0.07,z+t*0.22],0.07,0.09,wood); K.beam([x,T-0.075,z-0.36],[x,T-0.075,z+0.36],0.09,0.07,wood); }
    K.P(CLOTH_S,CGEO.fbox,K.fc,0,T+0.003,z,0,0,L-0.24,0.007,0.3); K.col(0,z,L/2,0.4,0,undefined,T);
    for(const w of [-1,1]){ const bz=z+w*0.66, B=y0+0.46; K.thing(); K.beam([-L/2+0.05,B-0.025,bz],[L/2-0.05,B-0.025,bz],0.29,0.05,pale); for(const x of two?[-2.25,0,2.25]:[-1,1]){ const f=K.low(x,bz,0.15)-0.06; K.beam([x,f,bz],[x,B-0.05,bz],0.26,0.055,wood,'a'); } K.col(0,bz,L/2-0.05,0.14,0,undefined,B);
      const n=two?6:3; for(let i=0;i<n;i++){ const x=(i-(n-1)/2)*0.84; K.station('seat',x,bz,B-0.47,{face:s.ry+(w>0?Math.PI:0),top:0.47,fy:groundAt(...K.W(x,bz-w*0.3))}); } }
    // what is on it: bread, meat, cheese, pies, a jug for every few, a bowl or a plate and a cup before each seat
    const on=[], y=(x,zz)=>T-K.gy(x,zz)+0.009, put=(k,x,dz,r,S,m)=>on.push([k,x,z+dz,r,S,Object.assign({sm:1,up:y(x,z+dz)},m)]), n=two?6:3;
    for(const w of [-1,1]) for(let i=0;i<n;i++){ const x=(i-(n-1)/2)*0.84, v=q(); put(v<0.55?'plate':'bowl',x+(q()-0.5)*0.08,w*0.235,q()*6,v<0.55?0.85:1.3); if(v<0.5) put(v<0.25?'loaf':'cheese',x+(q()-0.5)*0.05,w*0.235,q()*6,v<0.25?0.55:0.42,{up:y(x,z)+0.03}); put('goblet',x+0.27,w*0.2+(q()-0.5)*0.04,q()*6,0.62); }
    const M=['ham','loaf','pie','jug','cheese','candle','long','apple','ham','jug','loaf','pie']; for(let i=0,x=-L/2+0.36;x<L/2-0.25;i++,x+=0.42){ const k=M[(i+(e>0?0:5))%12], dz=(q()-0.5)*0.05; if(k==='apple'){ put('bowl',x,dz,0,1.7); for(let j=0;j<4;j++) put('apple',x+Math.cos(j*1.6)*0.05,dz+Math.sin(j*1.6)*0.05,j,0.8,{up:y(x,z)+(j===3?0.1:0.05)}); } else if(k==='ham'){ put('board',x,dz,q()*0.4,0.95); put('ham',x,dz,1.5+q()*0.4,0.62,Object.assign({up:y(x,z)+0.04},LIE)); } else put(k,x,dz,k==='long'?0.5:q()*6,k==='loaf'?1:k==='long'?1.05:k==='jug'?0.72:k==='pie'?1.05:k==='candle'?0.8:0.9); }
    K.goods(0,0,0,on); K.bare(0,z,L/2+0.25,1.15); }
  // the fire between them, and a joint turning over it
  K.thing(); for(let i=0;i<12;i++){ const a=i*0.5236+(q()-0.5)*0.1, r=0.7, x=Math.cos(a)*r, z=Math.sin(a)*r, k=0.14+q()*0.04; K.stone(x,K.low(x,z,0.12)+k*0.42,z,k*1.1,k*0.88,k,undefined,i); } const y0=K.gy(0,0);
  K.P(0,ashBed(0),'#4a4541',0,y0-0.01,0,0.4); K.P(0,ashBed(1),'#211d1b',0,y0+0.012,0,0.4); K.P(8,ashBed(2),'#d9581e',0,y0+0.026,0,0.4); K.thing();
  for(let i=0;i<6;i++){ const a=0.4+i*1.047, c=Math.cos(a), n=Math.sin(a), r=0.055, f=[c*0.46,Math.max(y0,K.gy(c*0.46,n*0.46))+r+0.05,n*0.46], e=[c*0.06,y0+0.3+0.02*i,n*0.06], m=f.map((v,j)=>v+(e[j]-v)*0.55); K.log(f,m,r); K.log(m,e,r*0.93,'#1d1917',0); }
  K.thing(); for(const e of [-1,1]){ const x=e*1.08; K.post(x,0,y0+1.2,0.075,BWOOD.dark); for(const t of [-1,1]) K.beam([x,y0+1.14,0],[x,y0+1.34,t*0.13],0.05,0.05,BWOOD.dark); } K.iron([-1.35,y0+1.24,0],[1.35,y0+1.24,0],0.03,0.03); K.iron([1.35,y0+1.24,0],[1.35,y0+1.02,0],0.03,0.03); K.iron([1.35,y0+1.02,0],[1.53,y0+1.02,0],0.03,0.03);
  K.goods(0,0,0,[[ 'ham',-0.24,0,0,1.35,{up:0.93,sm:0}],['ham',0.24,0,1.6,1.25,{up:0.95,sm:0}]]); K.col(0,0,1.12,0.8,0,undefined,y0+0.5);
  const f1=new THREE.Mesh(G.flame,FLAME.outer); f1.position.y=y0+0.5; f1.renderOrder=1; g.add(f1); const f2=new THREE.Mesh(G.flame,FLAME.inner); f2.renderOrder=2; f2.position.y=y0+0.42; f2.scale.set(0.55,0.6,0.55); g.add(f2); s.flames=[f1,f2];
  // barrels on their stand with a jug under the tap; four poles, lanterns on them, strings of pennants between
  const bx=L/2+1.55; K.goods(bx,0,Math.PI/2,[['barrel',-0.55,0,0.2,1.05],['barrel',0.5,0.05,1.1,1],['crate',0,0.72,0.1,0.8],['jug',0.08,0.7,0.5,0.8,{up:0.56,sm:1}],['goblet',-0.16,0.74,0,0.65,{up:0.56,sm:1}],['goblet',-0.08,0.58,0,0.65,{up:0.56,sm:1}]]); K.col(bx,0.05,0.42,1.05);
  const X=L/2+0.75, Z=4.35, P=[[-X,-Z],[X,-Z],[X,Z],[-X,Z]], top=P.map(([x,z])=>K.gy(x,z)+3.15); P.forEach(([x,z],i)=>{ K.thing(); K.post(x,z,top[i],0.1,wood); K.lamp(x,z+0.05,top[i]-2.95); K.P(0.3,CGEO.ball,YC.gold,x,top[i]+0.05,z,0,0,0.07); K.col(x,z,0.07,0.07); });
  P.forEach(([x,z],i)=>{ const j=(i+1)%4, b=P[j], l=Math.hypot(b[0]-x,b[1]-z), n=Math.round(l/0.46), r=Math.atan2(b[0]-x,b[1]-z), at=u=>[x+(b[0]-x)*u,top[i]+(top[j]-top[i])*u-0.12-0.09*l*0.5*(4*u*(1-u))*0.5,z+(b[1]-z)*u]; K.thing(); let p=at(0); for(let k=1;k<=8;k++){ const e=at(k/8); K.beam(p,e,0.014,0.014,YC.rope); p=e; } for(let k=1;k<n;k++){ const c=at(k/n); if(i%2&&c[2]<0.75-Z) continue; K.P(CLOTH_S,tyFlag(),k%2?K.fc:YC.linen,c[0],c[1],c[2],r+Math.PI/2); } }); };

// ---- music for it: a jig on the lute with a drum under it, as loud as you are near ----
function tyTune(){ const C=SND.ctx, now=C.currentTime; if(!TYR.mt||now>TYR.mt){ TYR.mt=now+0.5; let d=1e9; for(const s of structs) if(s.type==='feast'&&player) d=Math.min(d,Math.hypot(s.x-player.x,s.z-player.z)); TYR.near=d<48?1-Math.max(0,d-14)/34:0; if(TYR.near&&!TYR.on){ TYR.on=1; TYR.next=now+0.15; TYR.i=0; } if(!TYR.near) TYR.on=0; }
  if(!TYR.on) return false; if(TYR.next<now-0.3) TYR.next=now+0.05; const R=293.66, st=60/132/2, N=n=>R*Math.pow(2,n/12), v=0.13*TYR.near;
  // three quavers to a beat; two strains of eight bars, each played twice
  const A=[7,4,7,12,11,9, 7,4,0,2,4,2, 0,4,7,9,7,5, 4,2,4,5,2,-1, 7,4,7,12,11,9, 7,9,11,12,7,4, 5,9,5,4,7,4, 2,4,2,0,0,-99], B=[12,16,12,11,14,11, 9,12,9,7,4,7, 5,9,12,9,5,9, 7,11,14,11,7,11, 12,16,12,11,14,11, 9,12,9,7,9,11, 12,9,5,7,5,2, 0,4,2,0,0,-99], H=[0,0,0,7,0,0,5,7, 0,5,5,7,0,5,7,0];
  while(TYR.next<now+0.5){ const i=TYR.i, two=Math.floor(i/96)%2, S=two?B:A, k=i%48, n=S[k], t=TYR.next, b=k%6, bar=Math.floor(k/6); if(n>-50){ pluck(N(n),t,0.42,v*(b%3?0.72:1),3400); if(b%3===0&&i%2===0) pluck(N(n+12),t,0.3,v*0.28,4200); } if(b===0||b===3) pluck(N(H[(two?8:0)+bar]-12),t,0.7,v*0.7,1500); if(b===0) drum(t,105,v*1.5); if(b===3||b===5) drum(t,165,v*0.8); TYR.next+=st*0.92; TYR.i=(i+1)%192; }
  return true; }
