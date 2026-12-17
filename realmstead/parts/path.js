// ================= the path (v200): goals, levels, gifts, treasure, the compass and the feel of it =================
// One goal is always on screen, from the first log to the crown, and every one pays. Everything you do earns a little
// renown; a level brings a gift to choose. Chests lie out in the wilds, each with a shaft of light over it. All of it
// is yours alone (a shared world is not changed by it) and it is kept inside `skills`, so it travels with every save,
// old and new, and a save from before it opens with the goals it has plainly met already behind it.
const IC=(b,v)=>'<svg viewBox="0 0 '+(v||24)+' '+(v||24)+'" aria-hidden="true">'+b+'</svg>';
const RIC={
  wood:IC('<rect x="2" y="8" width="17" height="9" rx="4.5" fill="#8f5c34"/><path d="M5 11h8M6 14h6" stroke="#6d4325" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="18" cy="12.5" rx="3.6" ry="4.5" fill="#e0b27a"/><ellipse cx="18" cy="12.5" rx="1.6" ry="2.1" fill="none" stroke="#a9743f" stroke-width="1.2"/>'),
  stone:IC('<path d="M3 16l3-8 7-3 7 5 1 7-5 3H6z" fill="#a9aaa8"/><path d="M6 8l7-3 2 6-6 2z" fill="#cfd0ce"/><path d="M9 13l6-2 6 6-5 3z" fill="#8a8b89"/>'),
  iron:IC('<path d="M3 16l3-8 7-3 7 5 1 7-5 3H6z" fill="#8a5238"/><path d="M6 8l7-3 2 6-6 2z" fill="#b97350"/><circle cx="9" cy="16" r="2.3" fill="#ff9a55"/><circle cx="16" cy="14" r="2.7" fill="#ff9a55"/><circle cx="12.200" cy="8.700" r="1.600" fill="#ffc08a"/>'),
  coal:IC('<path d="M3 16l3-8 7-3 7 5 1 7-5 3H6z" fill="#3b3d45" stroke="#6b6e79" stroke-width="1"/><path d="M6 8l7-3 2 6-6 2z" fill="#5d606b"/>'),
  clay:IC('<path d="M3 17c0-5 4-9 9-9s9 4 9 9c0 2-18 2-18 0z" fill="#c4754c"/><path d="M6 14c1-3 3-4 6-4" stroke="#e6a27c" stroke-width="1.8" fill="none" stroke-linecap="round"/>'),
  grain:IC('<path d="M12 22V9" stroke="#c99a35" stroke-width="1.8"/><g fill="#f0c75a"><ellipse cx="12" cy="5" rx="2" ry="3.2"/><ellipse cx="8.4" cy="8.6" rx="1.8" ry="3" transform="rotate(-32 8.4 8.6)"/><ellipse cx="15.6" cy="8.6" rx="1.8" ry="3" transform="rotate(32 15.6 8.6)"/><ellipse cx="8.4" cy="13.6" rx="1.8" ry="3" transform="rotate(-32 8.4 13.6)"/><ellipse cx="15.6" cy="13.6" rx="1.8" ry="3" transform="rotate(32 15.6 13.6)"/></g>'),
  fiber:IC('<path d="M12 22c0-5 0-8 0-11M12 18c-3 0-5-2-5-4M12 17c3 0 5-2 5-4" stroke="#7fae5c" stroke-width="1.8" fill="none" stroke-linecap="round"/><g fill="#8fb0f0"><circle cx="12" cy="4.2" r="2.6"/><circle cx="8.6" cy="7" r="2.6"/><circle cx="15.4" cy="7" r="2.6"/><circle cx="10" cy="10.4" r="2.4"/><circle cx="14" cy="10.4" r="2.4"/></g><circle cx="12" cy="7.6" r="1.7" fill="#ffe08a"/>'),
  ice:IC('<path d="M4 8l8-4 8 4v8l-8 4-8-4z" fill="#a9dcf0"/><path d="M4 8l8 4 8-4-8-4z" fill="#e2f6fd"/><path d="M12 12v8l8-4V8z" fill="#7cc0dc"/>'),
  earth:IC('<path d="M2 18c2-6 5-9 10-9s8 3 10 9z" fill="#8a6444"/><circle cx="9" cy="14.5" r="1.2" fill="#b58a62"/><circle cx="14.5" cy="13" r="1" fill="#b58a62"/><circle cx="16" cy="16" r="1.2" fill="#654630"/>'),
  silver:IC('<path d="M6 9h12l3 8H3z" fill="#c3cad6"/><path d="M6 9h12l-2-3H8z" fill="#eef2f8"/><path d="M5 14h14" stroke="#98a2b3" stroke-width="1.2"/>'),
  gold:IC('<path d="M6 9h12l3 8H3z" fill="#e7b02e"/><path d="M6 9h12l-2-3H8z" fill="#ffe58f"/><path d="M5 14h14" stroke="#b8821a" stroke-width="1.2"/>'),
  planks:IC('<g transform="rotate(-14 12 12)"><rect x="2" y="5" width="20" height="4" rx="1" fill="#dcae72"/><rect x="2" y="10" width="20" height="4" rx="1" fill="#c99556"/><rect x="2" y="15" width="20" height="4" rx="1" fill="#b27f43"/></g>'),
  bricks:IC('<g fill="#c4563c"><rect x="2" y="13" width="9" height="5" rx="1"/><rect x="13" y="13" width="9" height="5" rx="1"/></g><rect x="7.5" y="7" width="9" height="5" rx="1" fill="#e07354"/>'),
  flour:IC('<path d="M7 6h10c-1 2 4 6 3 11-.5 3-15.500 3-16 0C3 12 8 8 7 6z" fill="#f2e8d2"/><path d="M7 6h10" stroke="#b79a6a" stroke-width="2" stroke-linecap="round"/><path d="M12 11v5M9.500 13.500h5" stroke="#d9b85a" stroke-width="1.6"/>'),
  steel:IC('<path d="M6 9h12l3 8H3z" fill="#7f9cbc"/><path d="M6 9h12l-2-3H8z" fill="#cfe2f5"/><path d="M5 14h14" stroke="#567392" stroke-width="1.2"/>'),
  coins:IC('<ellipse cx="9" cy="16.500" rx="6.500" ry="3" fill="#c28f1e"/><ellipse cx="9" cy="14" rx="6.500" ry="3" fill="#f0bf45"/><circle cx="15" cy="9" r="6" fill="#ffd65c" stroke="#c28f1e" stroke-width="1.400"/><path d="M15 5.800l1 2.100 2.300.3-1.700 1.600.4 2.300-2-1.100-2 1.100.4-2.300-1.700-1.600 2.300-.3z" fill="#c28f1e"/>'),
  berries:IC('<path d="M12 7c0-3 2-5 5-5-1 3-2 4-5 5z" fill="#76b055"/><circle cx="8.500" cy="13" r="4.200" fill="#e0403f"/><circle cx="15.500" cy="13" r="4.200" fill="#c92d35"/><circle cx="12" cy="18" r="4.200" fill="#ef5552"/><circle cx="7.200" cy="11.700" r="1" fill="#ffb3ad"/><circle cx="10.700" cy="16.700" r="1" fill="#ffc4bf"/>'),
  mushrooms:IC('<path d="M9 12h6l1 8H8z" fill="#f1e5cd"/><path d="M2.500 13C3 7 7 4 12 4s9 3 9.500 9z" fill="#d9583f"/><circle cx="8.500" cy="9" r="1.500" fill="#fff0da"/><circle cx="14" cy="7.500" r="1.700" fill="#fff0da"/><circle cx="17" cy="11" r="1.100" fill="#fff0da"/>'),
  meat:IC('<path d="M4 11c0-4 5-6 10-5s8 4 7 8-6 6-10 5-7-4-7-8z" fill="#e46a6a"/><path d="M7 11.500c1-2 4-3 7-2.200" stroke="#ffd0ca" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="15.500" cy="13.500" r="2.200" fill="#fbe6dc"/>'),
  cooked:IC('<path d="M14 3c4 0 7 3 7 7s-3 6-6 6l-4 4-3-3 3-4c0-4 0-10 3-10z" fill="#b86a30"/><path d="M15 6c2 0 3 1.500 3 3.500" stroke="#eaa463" stroke-width="1.800" fill="none" stroke-linecap="round"/><circle cx="7" cy="20" r="2.200" fill="#f6ead6"/><circle cx="4.600" cy="17.600" r="2" fill="#f6ead6"/>'),
  bread:IC('<path d="M2.500 14c0-5 4-8 9.500-8s9.500 3 9.500 8v3.500h-19z" fill="#d1924a"/><path d="M8 9l1.500 4M12.500 8l1 4M17 9.500l-.5 3.500" stroke="#8f5a24" stroke-width="1.700" stroke-linecap="round"/>'),
  fish:IC('<path d="M2 12c3-5 10-6 15-1l5-4v10l-5-4c-5 5-12 4-15-1z" fill="#7fb6d6"/><circle cx="6.500" cy="11" r="1.200" fill="#16202a"/>')};
const resIc=k=>'<span class="ri">'+(RIC[k]||RIC.stone)+'</span>';
// what a thing costs, each as a little picture and a number; what you are short of is marked
const costChips=(cost,have)=>Object.keys(cost).map(k=>{ const h=inv[k]||0, ok=h>=cost[k]; return '<span class="cc'+(ok?'':' short')+'" title="'+(RES_NAME[k]||k)+'">'+resIc(k)+(have&&!ok?h+'/':'')+cost[k]+'</span>'; }).join('');
const GIC={star:IC('<path d="M12 2l3 6.500 7 .9-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.9z" fill="currentColor"/>'),
  flag:IC('<path d="M6 22V3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7 4h12l-3.500 4L19 12H7z" fill="currentColor"/>')};

Object.assign(ICONS,{
  roost:'<svg viewBox="0 0 32 32"><path d="M2 27C4 16 9 13 16 13s12 3 14 14z" fill="#8f8a80"/><path d="M6 27c2-7 5-9 10-9s8 2 10 9z" fill="#3a2f24"/><ellipse cx="12.5" cy="23" rx="3" ry="4" fill="#c24a3a"/><ellipse cx="19.5" cy="23" rx="3" ry="4" fill="#4a8ac2"/><path d="M16 3l3 5 6-1-4 5H11L7 7l6 1z" fill="#ffd24d"/></svg>',
  ladder:'<svg viewBox="0 0 32 32"><path d="M10 30L14 2M19 30l4-28" stroke="#b07a46" stroke-width="3" stroke-linecap="round"/><path d="M11.5 25h8.500M12.200 19.500h8.500M13 14h8.500M13.700 8.500h8.500" stroke="#d9a870" stroke-width="2.500" stroke-linecap="round"/></svg>',
  ram:'<svg viewBox="0 0 32 32"><path d="M4 12L16 4l12 8" fill="none" stroke="#b07a46" stroke-width="3" stroke-linejoin="round"/><rect x="2" y="15" width="22" height="5" rx="2" fill="#8a5a32"/><path d="M23 13l7 4.500-7 4.500z" fill="#a9aeb6"/><circle cx="9" cy="26" r="3.500" fill="#6b4f37"/><circle cx="22" cy="26" r="3.500" fill="#6b4f37"/></svg>',
  trebuchet:'<svg viewBox="0 0 32 32"><path d="M5 29L15 12l10 17" fill="none" stroke="#b07a46" stroke-width="3" stroke-linejoin="round"/><path d="M3 29h25" stroke="#8a5a32" stroke-width="3" stroke-linecap="round"/><path d="M8 19L26 4" stroke="#d9a870" stroke-width="3" stroke-linecap="round"/><rect x="4" y="17" width="7" height="7" rx="1.500" fill="#8f949c"/><circle cx="27" cy="5" r="3" fill="#a9aeb6"/></svg>',
  barracks:'<svg viewBox="0 0 32 32"><path d="M2 14L16 5l14 9z" fill="#8a3f32"/><rect x="5" y="14" width="22" height="14" fill="#c9b89a"/><path d="M11 17l10 9M21 17l-10 9" stroke="#59616c" stroke-width="2.600" stroke-linecap="round"/></svg>'});
// ---- gifts: one to choose at each level, each up to three times ----
const GIFTS=[
  {id:'arm',name:'Strong arm',fx:n=>'+'+n*15+'% damage',ic:'<path d="M5 19c-1-5 1-8 4-9l1-6c3-1 5 0 5 2l-1 4c4 0 6 3 6 6 0 4-3 6-8 6-4 0-6-1-7-3z" fill="currentColor"/>'},
  {id:'feet',name:'Swift feet',fx:n=>'+'+n*7+'% speed',ic:'<path d="M8 3h6l1 9 5 3c2 1 2 5 0 5H7z" fill="currentColor"/><path d="M1 8h5M2 12h4M1 16h5" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/>'},
  {id:'hide',name:'Thick hide',fx:n=>'-'+n*10+'% hurt',ic:'<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z" fill="currentColor"/>'},
  {id:'mend',name:'Quick to mend',fx:n=>'+'+n*60+'% healing',ic:'<path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 3-2 7-10 13z" fill="currentColor"/>'},
  {id:'bounty',name:'Green hands',fx:n=>n*20+'% to gather double',ic:'<path d="M12 22V11" stroke="currentColor" stroke-width="2"/><path d="M12 12C5 12 3 8 3 3c6 0 9 3 9 9zM12 14c0-5 3-8 9-8 0 5-3 8-9 8z" fill="currentColor"/>'},
  {id:'belly',name:'Iron belly',fx:n=>'-'+n*20+'% hunger',ic:'<path d="M3 11h18c0 6-4 9-9 9s-9-3-9-9z" fill="currentColor"/><path d="M8 8c0-2 2-2 2-5M13 8c0-2 2-2 2-5" stroke="currentColor" stroke-width="1.800" fill="none" stroke-linecap="round"/>'},
  {id:'blood',name:'Warm blood',fx:n=>'-'+n*25+'% cold',ic:'<path d="M12 2c4 5 7 8 7 12a7 7 0 0 1-14 0c0-3 2-5 3-8 2 1 3 3 3 4 2-2 1-5 1-8z" fill="currentColor"/>'},
  {id:'crit',name:'Keen edge',fx:n=>'+'+n*8+'% to strike true',ic:'<path d="M20 3l1 1-1 5-9 9-4-4 9-9zM6 15l3 3-2 1-1 2-3-3 2-1z" fill="currentColor"/>'},
  {id:'luck',name:'Fortune',fx:n=>'+'+n*30+'% treasure',ic:'<path d="M4 10h16v9H4zM5 9c0-4 2-5 7-5s7 1 7 5z" fill="currentColor"/><rect x="10.500" y="9" width="3" height="5" fill="#0c0a07"/>'},
  {id:'build',name:'Master builder',fx:n=>'-'+n*8+'% building cost',ic:'<path d="M3 5l5-3 7 6-3 3 9 9-2 2-9-9-2 2z" fill="currentColor"/>'},
  {id:'leech',name:'Second wind',fx:n=>'+'+n*6+' health a kill',ic:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8a3 3 0 1 1-3 3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'},
  {id:'eye',name:'Far sight',fx:n=>'+'+n*30+'% map seen',ic:'<path d="M1 12c5-8 17-8 22 0-5 8-17 8-22 0z" fill="currentColor"/><circle cx="12" cy="12" r="3.500" fill="#0c0a07"/>'}];
const lvNeed=l=>40+l*32;
// your own record (made the first time it is asked for)
function pth(){ if(!skills) return PTH_NONE; let p=skills.path; if(!p||!p.b){ p=skills.path={v:1,l:1,xp:0,pk:0,off:null,b:{},c:{},done:{},ch:{},bio:{},wp:null}; pthMeet(p); } return p; }
const PTH_NONE={v:0,l:1,xp:0,pk:0,b:{},c:{},done:{},ch:{},bio:{}};
const gift=id=>(skills&&skills.path&&skills.path.b&&skills.path.b[id])||0;
const cnt=k=>pth().c[k]||0;
function tally(k,n){ if(!skills) return; const c=pth().c; c[k]=(c[k]||0)+(n===undefined?1:n); PT.due=0; }
// a save from before the path: the goals it has met count as met, and its skills give it a fair level
function pthMeet(p){ const worn=SKILLS.reduce((s,k)=>s+(skills[k.id]||0),0); if(worn<30||!player) return; PT.old=true;
  let x=worn; while(x>=lvNeed(p.l)&&p.l<12){ x-=lvNeed(p.l); p.l++; } p.xp=Math.min(x,lvNeed(p.l)-1); p.pk=Math.min(3,p.l-1); }

function renown(n){ if(!skills||!player||!running) return; const p=pth(); p.xp+=n; let up=false; while(p.xp>=lvNeed(p.l)){ p.xp-=lvNeed(p.l); p.l++; p.pk++; up=true; } if(up) levelUp(p); PT.hud=''; }
function levelUp(p){
  sfx('level'); flash('#ffd24d',0.3); banner('Level '+p.l,p.l%5===0?'Your name is known':'','level');
  for(const c of ['#ffd24d','#fff3c4','#e9a52e']) burst(player.x,player.y+1.6,player.z,c,13);
}
function giftList(){ const p=pth(); if(p.off&&p.off.length) return p.off; const free=GIFTS.filter(g=>gift(g.id)<3).map(g=>g.id), out=[]; while(free.length&&out.length<3) out.push(free.splice((Math.random()*free.length)|0,1)[0]); return p.off=out; }
const giftOpen=()=>!$('gift').hidden;
function openGift(){ const p=pth(); if(!p.pk||!giftList().length) return; showOverlay('gift'); renderGift(); sfx('chime'); }
function renderGift(){ const p=pth(), L=giftList(); $('gift-cards').innerHTML=L.map((id,i)=>{ const g=GIFTS.find(q=>q.id===id), n=gift(id); return '<button class="gcard" data-g="'+id+'"><kbd>'+(i+1)+'</kbd><span class="gic">'+IC(g.ic)+'</span><b>'+g.name+'</b><span class="gfx">'+g.fx(n+1)+'</span><span class="pips">'+[0,1,2].map(q=>'<i class="'+(q<=n?'on':'')+'"></i>').join('')+'</span></button>'; }).join('');
  $('gift-cards').querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click',()=>takeGift(b.dataset.g))); }
function takeGift(id){ const p=pth(), g=GIFTS.find(q=>q.id===id); if(!p.pk||!g) return; p.b[id]=(p.b[id]||0)+1; p.pk--; p.off=null; sfx('quest'); renderRes(); PT.hud='';
  toast(g.name+' · '+g.fx(p.b[id]),'#ffd24d'); if(p.pk&&giftList().length) renderGift(); else { hideOverlay('gift'); requestLock(); } }

// ---- the goals ----
const ownsRealm=()=>!!player.fac&&playerRules(), topFire=()=>ownsRealm()?facTowers(player.fac).reduce((m,t)=>Math.max(m,t.tier),-1):-1;
const near=(list,f)=>{ let b=null,bd=1e12; for(const o of list){ if(f&&!f(o)) continue; const d=(o.x-player.x)**2+(o.z-player.z)**2; if(d<bd){ bd=d; b=o; } } return b; };
const nearKind=(...k)=>near(objsNear(player.x,player.z,75),o=>k.includes(o.t)), nearWoody=()=>near(objsNear(player.x,player.z,60),o=>isWoody(o.t)&&!o.giant);
const homeFire=()=>player.fac?near(towers,t=>t.fac===player.fac):null, hasS=t=>structs.some(s=>s.type===t&&(s.owner===MY_ID||(!!player.fac&&s.fac===player.fac)));
const gateOf=c=>{ const g=c&&c.gates&&c.gates.length?near(c.gates):null; return g||c; }, myTown=c=>c.t&&c.t.fac&&rulesFac(c.t.fac);
// (the nearest town whose gates stand open to you; failing that, the nearest of any)
const nearTown=()=>near(CITIES,c=>!myTown(c)&&c.t&&c.t.fac&&!gateHostile(c,player))||near(CITIES,c=>!myTown(c));
// goodwill: gifts of coin warm a realm to you, and the warmer it is the likelier it takes your hand
const good=f=>(pth().good&&pth().good[f.id])||0;
function allyChance(f){ const me=player.fac; if(!me) return 0; const common=factions.some(c=>!c.fallen&&atWar(me,c.id)&&atWar(f.id,c.id)); return clamp((common?0.65:0.2)-f.aggression*0.3+(facTowers(me).length>=facTowers(f.id).length?0.1:0)+good(f)/100,0.03,0.97); }
const GIFT_COST=15;
function sendGift(f){ if((inv.coins||0)<GIFT_COST) return; inv.coins-=GIFT_COST; const p=pth(); p.good=p.good||{}; p.good[f.id]=Math.min(100,(p.good[f.id]||0)+Math.round(22-f.aggression*14)); setGrudge(f,MY_ID,-1); sfx('coin'); renderRes(); renderRealm(); }
const boardAt=()=>{ const c=nearTown(); if(!c) return null; if(!cityOf(player.x,player.z,0)) return gateOf(c); return townSpots(c).find(s=>s.kind==='board')||gateOf(c); };
const fireGoal=(id,tier,rw)=>({id,ic:'torch',key:'U',t:'Raise a '+TIERS[tier].name,when:ownsRealm,ok:()=>topFire()>=tier,need:()=>topFire()===tier-1?TIERS[tier].cost:null,at:homeFire,rw});
const CHAPTERS=[
 {n:'First light',g:[
  {id:'wood',ic:'wood',t:'Gather wood',n:10,v:()=>Math.max(inv.wood||0,cnt('got_wood')),at:nearWoody,rw:[5,20]},
  {id:'torch',ic:'torch',key:'B',t:'Light a torch',ok:()=>!!player.fac,need:()=>({wood:10}),rw:[5,30]},
  {id:'stone',ic:'stone',t:'Gather stone',n:10,v:()=>Math.max(inv.stone||0,cnt('got_stone')),at:()=>nearKind(ROCK),rw:[5,20]},
  {id:'hatchet',ic:'wood',key:'C',t:'Make a hatchet',ok:()=>inv.hatchet>0,need:()=>({wood:8,stone:4}),rw:[5,25]},
  {id:'pickaxe',ic:'stone',key:'C',t:'Make a pickaxe',ok:()=>inv.pickaxe>0,need:()=>({wood:8,stone:6}),rw:[5,25]},
  {id:'berries',ic:'food',t:'Pick berries',n:3,v:()=>Math.max(starterFood(),cnt('got_berries')),at:()=>nearKind(BUSH),rw:[5,20]},
  {id:'chest',ic:'chest',t:'Open a chest',ok:()=>cnt('chest')>0,at:()=>nearChest(900),rw:[10,40]}]},
 {n:'A warm hearth',g:[
  fireGoal('camp',1,[10,40]),
  {id:'hunt',ic:'food',t:'Hunt for meat',ok:()=>cnt('got_meat')>0||(inv.meat||0)+(inv.cooked||0)>0,at:()=>near(mobs,m=>!m.dead&&FAUNA[m.kind]&&FAUNA[m.kind].meat&&m.kind!=='horse'&&m.kind!=='fish'&&!FAUNA[m.kind].chase&&!m.tamed),rw:[10,35]},
  {id:'cook',ic:'food',key:'C',t:'Cook it',ok:()=>cnt('craft_cook')>0,at:homeFire,rw:[10,30]},
  {id:'dawn',ic:'sun',t:'See the next dawn',ok:()=>cnt('dawn')>0,rw:[10,50]},
  fireGoal('hearth',2,[15,60])]},
 {n:'The open road',g:[
  {id:'ally',ic:'flag',key:'R',t:'Make an ally',when:()=>ownsRealm()&&!net.active,ok:()=>factions.some(f=>allied(player.fac,f.id)),rw:[25,80]},
  {id:'town',ic:'town',t:()=>{ const c=nearTown(); return c?'Find '+townName(c):'Find a town'; },ok:()=>!!cityOf(player.x,player.z,0)||cnt('town')>0,at:()=>gateOf(nearTown()),rw:[15,50]},
  {id:'job',ic:'flag',t:'Take a job',ok:()=>cnt('jobtake')>0,at:boardAt,rw:[10,30]},
  {id:'paid',ic:'coins',t:'Get paid',ok:()=>cnt('jobdone')>0,at:()=>{ const j=colony&&jobsState().jobs.find(j=>j.to); return j?j.to:null; },rw:[20,70]},
  {id:'sword',ic:'sword',t:'Get a sword',ok:()=>inv.sword>0,need:()=>({wood:6,iron:6}),at:boardAt,rw:[15,60]},
  {id:'horse',ic:'horse',t:'Ride a horse',ok:()=>cnt('ride')>0||mobs.some(m=>m.kind==='horse'&&m.tamed&&m.owner===MY_ID),need:()=>({grain:2}),at:()=>near(mobs,m=>m.kind==='horse'&&!m.dead&&!m.ridden),rw:[15,70]},
  {id:'three',ic:'chest',t:'Open chests',n:5,v:()=>cnt('chest'),at:()=>nearChest(900),rw:[30,80]}]},
 {n:'In their service',when:()=>!!player.fac&&!playerRules()&&!net.active,g:[1,2,3].map(r=>({id:'rank'+r,ic:'flag',t:'Become a '+RANKS[r].name,ok:()=>!!player.fac&&(rankOf(facById[player.fac])>=r||playerRules()),n:RANKS[r].at,v:()=>Math.floor((facById[player.fac]||{}).standing||0),at:()=>{ const c=capitalOf(player.fac); return c||null; },rw:[r*25,r*80]})).concat([{id:'throne',ic:'crown',t:'Take the throne',ok:playerRules,at:()=>capitalOf(player.fac)||null,rw:[150,300]}])},
 {n:'A realm of your own',when:ownsRealm,g:[
  Object.assign(fireGoal('square',3,[40,120]),{at:()=>hasCost(TIERS[3].cost)?homeFire():(inv.planks||0)<TIERS[3].cost.planks?boardAt():(inv.iron||0)<TIERS[3].cost.iron?nearKind(IRON)||homeFire():homeFire()}),
  {id:'house',ic:'hut',key:'B',t:'Build a house',ok:()=>hasS('hut'),need:()=>effCost({wood:30,stone:10}),at:homeFire,rw:[20,60]},
  {id:'lumber',ic:'wood',key:'B',t:'Build a lumber camp',ok:()=>hasWork('lumber')||cnt('build_lumber')>0,need:()=>effCost({wood:30,stone:10}),at:homeFire,rw:[20,60]},
  {id:'farm',ic:'grain',key:'B',t:'Build a farm',ok:()=>hasWork('farm')||cnt('build_farm')>0,need:()=>effCost({wood:20,stone:5}),at:homeFire,rw:[20,60]},
  {id:'school',ic:'star',key:'B',t:'Build a school',ok:()=>hasWork('school')||cnt('build_school')>0,need:()=>effCost({wood:40,stone:20}),at:homeFire,rw:[25,70]},
  {id:'learn',ic:'star',key:'K',t:'Learn something new',ok:()=>Object.keys((colony&&colony.tech)||{}).length>0,rw:[30,90]}]},
 {n:'Strength',when:ownsRealm,g:[
  {id:'barracks',ic:'sword',key:'B',t:'Build a barracks',ok:()=>hasWork('barracks')||cnt('build_barracks')>0,need:()=>effCost({wood:60,stone:40,iron:10}),at:homeFire,rw:[40,100]},
  {id:'troops',ic:'sword',t:'Raise troops',n:10,v:()=>Math.max(Math.floor((colony&&colony.army)||0),cnt('recruit')),at:()=>near(structs,s=>s.type==='barracks'&&s.fac===player.fac),rw:[40,110]},
  fireGoal('center',4,[80,200]),
  {id:'outgrow',ic:'flag',t:()=>{ const r=nextRival(); return r?'Outgrow '+r.f.name:'Outgrow a rival'; },ok:()=>{ const L=powerRanks(), i=L.findIndex(r=>r.f.id===player.fac); return i>=0&&i<L.length-1; },n:()=>{ const r=nextRival(); return r?r.p:1; },v:()=>powerOf(facById[player.fac]),rw:[60,150]},
  {id:'two',ic:'torch',t:'Hold two fires',n:2,v:()=>facTowers(player.fac).length,rw:[80,180]}]},
 {n:'Legend',g:[
  {id:'peak',ic:'peak',t:'Stand on a summit',ok:()=>cnt('peak')>0,at:()=>near(peaks),rw:[60,200]},
  {id:'egg',ic:'egg',t:'Take a dragon egg',ok:()=>((colony&&colony.eggs)||[]).length>0||cnt('egg')>0||mobs.some(m=>m.kind==='dragon'&&m.tamed),at:()=>near(structs,s=>s.type==='nest'&&s.egg>=0),rw:[80,250]},
  {id:'fly',ic:'egg',t:'Ride a dragon',ok:()=>cnt('fly')>0,rw:[150,400]},
  {id:'crown',ic:'crown',t:'Wear the crown',when:ownsRealm,ok:()=>{ const L=powerRanks(); return !!L.length&&L[0].f.id===player.fac; },n:()=>{ const L=powerRanks(); return L.length?L[0].p:1; },v:()=>powerOf(facById[player.fac]),rw:[300,800]}]}];
function nextRival(){ const L=powerRanks().filter(r=>r.f.id!==player.fac); return L.length?L[L.length-1]:null; }
const PIC={wood:RIC.wood,stone:RIC.stone,grain:RIC.grain,coins:RIC.coins,star:GIC.star,flag:GIC.flag,food:RIC.berries,
  torch:IC('<rect x="10.500" y="11" width="3" height="11" rx="1" fill="#8a6440"/><path d="M12 1c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 3-4 3.500-7 .8.800 1.200 1.500 1.500 2z" fill="#ffab3d"/><path d="M12 7c1.400 1.800 2.200 2.800 2.200 4a2.200 2.200 0 0 1-4.400 0c0-1.200 1.200-2.200 2.200-4z" fill="#fff0a8"/>'),
  chest:IC('<path d="M3 11h18v9H3z" fill="#9a5f2c"/><path d="M3 11c0-5 2-7 9-7s9 2 9 7z" fill="#c07d3c"/><path d="M3 11h18M7 4.500V20M17 4.500V20" stroke="#ffd24d" stroke-width="1.700"/><rect x="10" y="9" width="4" height="5" rx="1" fill="#ffd24d"/>'),
  sun:IC('<circle cx="12" cy="12" r="5" fill="#ffd24d"/><g stroke="#ffd24d" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M19 5l-1.400 1.400M6.400 17.600L5 19"/></g>'),
  town:IC('<path d="M2 21V9h4V6h3v3h2V4h3v5h2V6h3v3h3v12z" fill="#cbb9a0"/><rect x="10" y="14" width="4" height="7" rx="2" fill="#4a3524"/>'),
  hut:IC('<path d="M2 12L12 3l10 9z" fill="#b3653c"/><rect x="4.500" y="12" width="15" height="9" fill="#e0c9a4"/><rect x="10" y="15" width="4" height="6" fill="#6b4630"/>'),
  sword:IC('<path d="M19 2l3 3-11 11-3-3z" fill="#dfe5ec"/><path d="M5 11l8 8-2 2-3-3-4 4-2-2 4-4-3-3z" fill="#c9963a"/>'),
  horse:IC('<path d="M6 21c0-7-2-9 1-13 1-3 4-4 6-4l1-2 1 3c3 2 5 5 5 8l-2 1-4-2c0 4 3 5 3 9z" fill="#b5793f"/><circle cx="14" cy="8" r="1" fill="#1d130a"/>'),
  crown:IC('<path d="M2 18L3.500 7l5 5L12 4l3.500 8 5-5L22 18z" fill="#ffd24d"/><rect x="2" y="18.500" width="20" height="3" rx="1" fill="#e0a52e"/>'),
  peak:IC('<path d="M1 21L9 6l4 7 3-4 7 12z" fill="#8d93a5"/><path d="M9 6l3 5.300-1.500 1.200L9 11l-1.800 1.500-1.200-1z" fill="#fff"/>'),
  egg:IC('<path d="M12 2c4 0 7 7 7 12a7 7 0 0 1-14 0C5 9 8 2 12 2z" fill="#c24a3a"/><path d="M8 11l3 2 2-3 3 3" stroke="#ffd24d" stroke-width="1.600" fill="none"/>')};
const PT={due:0,hud:'',cur:null,at:null,old:false,flashT:-1e9,first:true};
const val=x=>typeof x==='function'?x():x;
const goalOk=g=>{ try{ return g.ok?!!g.ok():(g.v()||0)>=val(g.n); }catch(e){ return false; } };
const goalOn=(C,g)=>{ try{ return (!C.when||C.when())&&(!g.when||g.when()); }catch(e){ return false; } };
function curGoal(){ const p=pth(); for(const C of CHAPTERS) for(const g of C.g) if(!p.done[g.id]&&goalOn(C,g)) return {C,g}; return null; }
function pathTick(dt){
  PT.due-=dt; if(PT.due>0) return; PT.due=0.4; if(!player||!player.alive) return; const p=pth();
  // a world well under way when the path first meets it: what is plainly done is done
  if(PT.old||PT.first){ if(PT.old) for(const C of CHAPTERS) for(const g of C.g) if(!p.done[g.id]&&goalOn(C,g)&&goalOk(g)) p.done[g.id]=1; PT.old=false; PT.first=false; }
  let c=curGoal();
  if(c&&goalOk(c.g)){ const g=c.g; p.done[g.id]=1; PT.flashT=performance.now(); const [coins,xp]=g.rw; inv.coins=(inv.coins||0)+coins; feed('coins',coins); renderRes(); sfx('quest');
    const left=c.C.g.some(q=>!p.done[q.id]&&goalOn(c.C,q)); if(!left){ const nx=curGoal(); banner(c.C.n,nx?'Next · '+nx.C.n:'Your legend is complete','chapter'); flash('#ffd24d',0.22); for(const q of ['#ffd24d','#fff3c4']) burst(player.x,player.y+1.8,player.z,q,16); }
    renown(xp); c=curGoal(); PT.hud=''; }
  PT.cur=c; let at=null; if(c&&c.g.at){ try{ at=c.g.at()||null; }catch(e){ at=null; } } PT.at=at&&isFinite(at.x)?at:null;
}
function pathHud(){
  const el=$('goals'); if(!el||!player) return; const p=pth(), c=PT.cur, now=performance.now(), lit=now-PT.flashT<900;
  let h='', g=c&&c.g, need=null;
  if(g){ const t=val(g.t), n=g.n!==undefined?val(g.n):0, v=n?Math.min(n,Math.max(0,g.v()||0)):0, L=c.C.g.filter(q=>goalOn(c.C,q)), i=L.filter(q=>p.done[q.id]).length; need=g.need&&!n?g.need():null;
    h='<div class="gi">'+(PIC[g.ic]||GIC.star)+'</div><div class="gb"><div class="gc">'+c.C.n+' <i>'+i+'/'+L.length+'</i></div><div class="gt">'+(g.key?'<kbd>'+g.key+'</kbd>':'')+esc(t)+(n?' <em>'+v+'/'+n+'</em>':'')+'</div>'+(n?'<div class="gp"><i style="width:'+(v/n*100).toFixed(1)+'%"></i></div>':'')+(need?'<div class="gn">'+costChips(need,true)+'</div>':'')+'</div><div class="gr">'+resIc('coins')+g.rw[0]+'</div>'; }
  const lv='<b>'+p.l+'</b>', k=h+'|'+p.l+'|'+p.xp+'|'+p.pk+'|'+lit; if(k===PT.hud) return; PT.hud=k;
  el.hidden=!g; el.innerHTML=h; el.classList.toggle('lit',lit);
  const R=$('lv'); R.style.setProperty('--p',(p.xp/lvNeed(p.l)*100).toFixed(1)+'%'); R.firstElementChild.innerHTML=lv; $('giftbtn').hidden=!p.pk||!giftList().length;
}

// ---- treasure: in the places you would look for it (16 Dec, the owner: too many lay about with lights on them): the far
// ends of caves, the foot of a ruined hold, and once in a long while something hidden in the wild ----
const CHC=120, CHESTS=new Map(), CH_TIER=[{c:'#ffb866',n:'chest',xp:15},{c:'#cfe6ff',n:'silver',xp:35},{c:'#ffd23d',n:'gold',xp:70}];
const chBody=matOf('#7a4a26'), chLid=matOf('#8f5a30'), chBand=[matOf('#8d8f94'),matOf('#cfd6e0'),matOf('#e9b53a')];
const beamGeo=new THREE.CylinderGeometry(0.55,0.85,15,20,6,true); beamGeo.translate(0,7.5,0);
// a soft shaft: brightest down its middle and at its foot, with no edge to it
const beamMat=c=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)},o:{value:0.4}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false,
  vertexShader:'varying vec3 vN,vV; varying float vY; void main(){ vec4 p=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-p.xyz); vY=position.y/15.0; gl_Position=projectionMatrix*p; }',
  fragmentShader:'uniform vec3 c; uniform float o; varying vec3 vN,vV; varying float vY; void main(){ float e=abs(dot(normalize(vN.xz+vec2(1e-5)),normalize(vV.xz+vec2(1e-5)))); float k=e*e*e*pow(max(0.0001,1.0-vY),1.7)*smoothstep(0.0,0.03,vY+0.01); gl_FragColor=vec4(c*k*o,1.0); }'});
const lidGeo=(()=>{ const g=new THREE.CylinderGeometry(0.36,0.36,1,10,1,false,0,Math.PI); g.rotateZ(Math.PI/2); g.rotateX(-Math.PI/2); return g; })();
function chestAt(i,j){ const k=SEED+':'+i+'_'+j; let c=CHESTS.get(k); if(c!==undefined) return c; c=null;
  const home=Math.abs((i+0.5)*CHC-spawnPt.x)<CHC*1.6&&Math.abs((j+0.5)*CHC-spawnPt.z)<CHC*1.6;
  if(hash2(i,j,9101)<0.045&&!home) for(let t=0;t<8;t++){ const x=(i+0.1+0.8*hash2(i*7+t,j,9102))*CHC, z=(j+0.1+0.8*hash2(i,j*7+t,9103))*CHC, y=groundAt(x,z);
    if(y<1.2||y>90||slopeAt(x,z)>0.42||featAt(x,z)||onRoad(x,z,4)||(CITIES.length&&cityOf(x,z,14))||Math.hypot(x-spawnPt.x,z-spawnPt.z)<34) continue;
    const far=Math.hypot(x-spawnPt.x,z-spawnPt.z), r=hash2(i,j,9104)+Math.min(0.22,far/6000)+(y>35?0.12:0); c={k:i+'_'+j,x,z,y,tier:r>0.93?2:r>0.68?1:0,ry:hash2(j,i,9105)*6.283,g:null,open:0}; break; }
  CHESTS.set(k,c); return c; }
const chTaken=c=>!!pth().ch[c.k];
// the chests of caves and ruins
const CHX=new Map();
function placedChests(){ const out=[]; for(const f of features){ if(f.kind!=='cave'||Math.abs(f.mouth.x-player.x)>420||Math.abs(f.mouth.z-player.z)>420) continue; let L=CHX.get(f); if(!L){ L=[]; const k='c'+Math.round(f.mouth.x)+'_'+Math.round(f.mouth.z)+'_', add=(x,z,y,tier,n)=>L.push({k:k+n,x,z,y,tier,ry:hash2(Math.round(x),Math.round(z),9105)*6.283,g:null,open:0});
      if(f.ends) f.ends.forEach((e,n)=>{ const h=e.hall, q=hash2(Math.round(e.x),Math.round(e.z),9107); if(!e.great&&q>0.55) return; const a=q*40, x=h?h.x+Math.cos(a)*h.rx*0.5:e.x, z=h?h.z+Math.sin(a)*h.rz*0.5:e.z, y=floorAt(x,(h?h.f:e.y)+1.2,z); if(Math.abs(y-(h?h.f:e.y))<3) add(x,z,y,e.great?2:f.mouth.y-e.y>26?1:0,n); });
      else if(f.ch) add(f.ch.x,f.ch.z,f.ch.f,hash2(Math.round(f.ch.x),Math.round(f.ch.z),9107)<0.4?1:0,0);
      CHX.set(f,L); } out.push(...L); }
  for(const s of towers) if(s.ruinName&&!s.fac){ let L=CHX.get(s); if(!L){ L=[]; for(let n=0;n<16&&!L.length;n++){ const a=s.id*2.4+n*0.8, x=s.x+Math.cos(a)*(6.5+n*0.3), z=s.z+Math.sin(a)*(6.5+n*0.3), y=groundAt(x,z); if(Math.abs(y-s.y)<3&&slopeAt(x,z)<0.6&&y>0.6) L.push({k:'r'+Math.round(s.x)+'_'+Math.round(s.z),x,z,y,tier:1,ry:-a+Math.PI/2,g:null,open:0}); } CHX.set(s,L); } out.push(...L); }
  return out; }
function chestsNear(r){ const out=placedChests().filter(c=>!chTaken(c)&&Math.hypot(c.x-player.x,c.z-player.z)<r), i0=Math.floor((player.x-r)/CHC), i1=Math.floor((player.x+r)/CHC), j0=Math.floor((player.z-r)/CHC), j1=Math.floor((player.z+r)/CHC); for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const c=chestAt(i,j); if(c&&!chTaken(c)&&Math.hypot(c.x-player.x,c.z-player.z)<r) out.push(c); } return out; }
const nearChest=r=>near(chestsNear(r));
function chestMesh(c){ const g=new THREE.Group(), b=chBand[c.tier];
  addMesh(g,G.box,chBody,0,0.26,0,1,0.5,0.68); for(const x of [-0.36,0.36]) addMesh(g,G.box,b,x,0.26,0,0.1,0.53,0.72);
  const lid=new THREE.Group(); lid.position.set(0,0.51,-0.34); const L=new THREE.Mesh(lidGeo,chLid); L.position.z=0.34; L.castShadow=true; lid.add(L); for(const x of [-0.36,0.36]){ const q=new THREE.Mesh(lidGeo,b); q.scale.set(0.1,1.06,1.06); q.position.set(x,0,0.34); lid.add(q); } addMesh(lid,G.box,b,0,0,0.71,0.2,0.24,0.06); g.add(lid);
  g.position.set(c.x,c.y-0.03,c.z); g.rotation.y=c.ry; scene.add(g); c.g=g; c.lid=lid; }
function chestDrop(c){ if(c.g){ scene.remove(c.g); c.g=null; c.lid=null; } }
let chT=0;
function chestTick(dt){ const t=performance.now()/1000; chT-=dt;
  if(chT<=0){ chT=0.8; const on=new Set(); for(const c of chestsNear(90)){ on.add(c); if(!c.g) chestMesh(c); } for(const c of allChests()) if(c&&c.g&&!on.has(c)&&!(c.open>0)) chestDrop(c); }
  for(const c of allChests()){ if(!c||!c.g) continue; if(c.open>0){ c.open+=dt; const u=Math.min(1,c.open/0.45), e=1-Math.pow(1-u,3); c.lid.rotation.x=-1.9*e; if(c.open>9) { c.open=0; chestDrop(c); } else if(c.open>7.5) c.g.scale.setScalar(Math.max(0.01,(9-c.open)/1.5)); } } }
const allChests=()=>{ const L=[]; for(const c of CHESTS.values()) if(c) L.push(c); for(const a of CHX.values()) L.push(...a); return L; };
function chestClear(){ for(const c of allChests()) chestDrop(c); CHESTS.clear(); CHX.clear(); }
function openChest(c){ if(c.open>0||chTaken(c)) return; const p=pth(); p.ch[c.k]=1; c.open=0.001; if(!c.g) chestMesh(c); c.open=0.001; tally('chest');
  const T=c.tier, f=1+0.3*gift('luck'), R=(a,b)=>Math.max(1,Math.round((a+Math.random()*(b-a))*f)), pick=a=>a[(Math.random()*a.length)|0];
  const loot={coins:T===2?R(50,90):T===1?R(20,38):R(7,15)};
  if(T===0){ loot[pick(['wood','stone','fiber'])]=R(8,15); loot[pick(['berries','bread','cooked'])]=R(2,4); }
  else if(T===1){ loot[pick(['iron','planks'])]=R(4,8); loot[pick(['coal','bricks','bread'])]=R(3,6); }
  else { loot.gold=R(1,3); loot[pick(['steel','silver','planks'])]=R(4,8); }
  const tool=T>0&&Math.random()<(T===2?0.9:0.3)?['pickaxe','sword','gear','glider','shovel'].find(k=>!inv[k]):null;
  sfx('chest'); let i=0; for(const k in loot){ const n=loot[k]; setTimeout(()=>give(k,n),280+(i++)*170); }
  if(tool) setTimeout(()=>{ inv[tool]=1; buildHotbar(); feed(null,0,(CRAFT.find(q=>q.id===tool)||{}).name,ICONS[tool]); sfx('quest'); },280+i*170);
  const col=CH_TIER[T].c; setTimeout(()=>{ burst(c.x,c.y+0.8,c.z,col,T===2?26:14); flyBits(c.x,c.y+0.7,c.z,'#ffd24d',T===2?12:7); },200); nudge(0.05); renown(CH_TIER[T].xp); }
function chestActions(acts){ const c=near(chestsNear(4)); if(c&&Math.hypot(c.x-player.x,c.z-player.z)<2.7&&Math.abs(c.y-player.y)<2.4) acts.push({key:'E',label:'Open',ok:true,run:()=>openChest(c)}); }

// ---- blows: every third in a row lands heavy, some strike true, and the number flies up ----
function strike(){ const now=performance.now(), C=player.combo&&now-player.combo.t<1300?player.combo:{n:0}; C.n++; C.t=now; player.combo=C; const heavy=C.n%3===0, crit=Math.random()<0.08+0.08*gift('crit'); return {k:(heavy?1.6:1)*(crit?2:1),heavy,crit}; }
function strikeFeel(m,S,done){ if(S.heavy||S.crit){ nudge(S.crit&&S.heavy?0.16:0.11,0.075); burst(m.x,m.y+1.2,m.z,S.crit?'#ffd24d':'#ffffff',9); sfx('crit'); if(!m.pup&&!m.dead&&m.kind!=='dragon'){ const a=Math.atan2(m.x-player.x,m.z-player.z); m.x+=Math.sin(a)*0.7; m.z+=Math.cos(a)*0.7; } } else nudge(0.045,0.035);
  if(done>0) popNum(m.x,m.y+(m.kind==='dragon'?3:1.9),m.z,Math.max(1,Math.round(done)),S.crit?'crit':S.heavy?'heavy':''); if(!m.dead) HPB.set(m,performance.now()); }
function onKill(kind,fac){ tally('kill'); tally('kill_'+kind); const h=gift('leech')*6; if(h&&player.hp<100){ player.hp=Math.min(100,player.hp+h); popNum(player.x,player.y+2.1,player.z,'+'+h,'heal'); } renown(FAUNA[kind]?(FAUNA[kind].chase?8:3):12); }
// a quick step aside (the right button, or X when nothing else wants it): nothing touches you while it lasts
function dash(){ if(!player||!player.alive||player.riding||player.boat||player.sit||player.swimming||player.gliding||player.fishing||player.climbing) return; const now=performance.now(); if(now<(player.dashAt||0)||!player.grounded&&player.y-groundAt(player.x,player.z)>2) return;
  const f=camFwd(), rt={x:-f.z,z:f.x}; let x=0,z=0; if(keys.KeyW||keys.ArrowUp){x+=f.x;z+=f.z;} if(keys.KeyS||keys.ArrowDown){x-=f.x;z-=f.z;} if(keys.KeyA||keys.ArrowLeft){x-=rt.x;z-=rt.z;} if(keys.KeyD||keys.ArrowRight){x+=rt.x;z+=rt.z;} if(!x&&!z){ x=-f.x; z=-f.z; player.dashBack=true; } else player.dashBack=false;
  const L=Math.hypot(x,z)||1; player.dashX=x/L; player.dashZ=z/L; player.dash=0.26; player.dashAt=now+620; player.food=Math.max(0,player.food-0.35); sfx('dash'); burst(player.x,player.y+0.15,player.z,'#cbbf9f',7); }
function dashStep(dt){ if(!(player.dash>0)) return; player.dash-=dt; const v=6+13*Math.max(0,player.dash/0.26); player.vx=player.dashX*v; player.vz=player.dashZ*v; }
const dodging=()=>player.dash>0;

// ---- what rises off the world onto the glass: numbers, health bars, the marker over your goal ----
const FXN=[], HPB=new Map(), _pv=new THREE.Vector3();
function onGlass(x,y,z){ _pv.set(x,y,z).project(camera); return _pv.z<1&&Math.abs(_pv.x)<1.1&&Math.abs(_pv.y)<1.1?[(_pv.x*0.5+0.5)*window.innerWidth,(0.5-_pv.y*0.5)*window.innerHeight]:null; }
function popNum(x,y,z,txt,cls){ const box=$('fx'); let e=FXN.length>=16?FXN.shift().e:document.createElement('div'); e.className='fxn '+(cls||''); e.textContent=txt; if(!e.parentNode) box.appendChild(e); FXN.push({e,x:x+rand(-0.35,0.35),y,z:z+rand(-0.35,0.35),t:0}); }
function glassTick(dt){
  for(let i=FXN.length-1;i>=0;i--){ const f=FXN[i]; f.t+=dt; if(f.t>0.95){ f.e.remove(); FXN.splice(i,1); continue; } const p=onGlass(f.x,f.y+1.1*(1-Math.pow(1-Math.min(1,f.t/0.8),2)),f.z), s=f.t<0.12?0.5+f.t/0.12*0.75:Math.max(1,1.25-(f.t-0.12)*1.8); f.e.style.cssText=p?'opacity:'+Math.min(1,(0.95-f.t)/0.3).toFixed(2)+';transform:translate('+p[0].toFixed(1)+'px,'+p[1].toFixed(1)+'px) translate(-50%,-50%) scale('+s.toFixed(3)+')':'opacity:0'; }
  const now=performance.now(), bars=$('hpbars'); let h='';
  for(const [m,t] of HPB){ if(m.dead||now-t>5000){ HPB.delete(m); continue; } const p=onGlass(m.x,m.y+(m.kind==='dragon'?4:2.25),m.z); if(p) h+='<div class="hpb" style="transform:translate('+p[0].toFixed(0)+'px,'+p[1].toFixed(0)+'px) translate(-50%,-50%)"><i style="width:'+clamp(m.hp/m.maxHp*100,0,100).toFixed(0)+'%"></i></div>'; }
  if(bars._h!==h){ bars.innerHTML=h; bars._h=h; }
  const mk=$('mark'), a=PT.at, big=anyOverlay(); let show=null;
  if(a&&!big&&!player.indoors){ const d=Math.hypot(a.x-player.x,a.z-player.z); if(d>2.6){ const y=a.y!==undefined&&a.kind!=='x'?a.y:groundAt(a.x,a.z); show=onGlass(a.x,y+(d>60?6:2.6)+Math.sin(now/300)*0.12,a.z); if(show) { const tx=d>999?(d/1000).toFixed(1)+' km':Math.round(d)+' m'; if(mk._t!==tx){ mk.lastElementChild.textContent=tx; mk._t=tx; } } } }
  mk.style.opacity=show?1:0; if(show) mk.style.transform='translate('+show[0].toFixed(1)+'px,'+show[1].toFixed(1)+'px) translate(-50%,-100%)';
  const v=$('hurtfx'), low=player.alive?clamp((32-player.hp)/32,0,1):0, hit=Math.max(0,player.hurt||0)/0.35, o=Math.min(0.95,hit*0.65+low*(0.5+0.18*Math.sin(now/260))); if(Math.abs((v._o||0)-o)>0.01){ v.style.opacity=o.toFixed(2); v._o=o; }
}
// the compass along the top: where north lies, your goal, home, the towns you know, work, chests near you, danger
const CMP={n:0};
function compassDraw(){ if((CMP.n=(CMP.n+1)&1)) return; const cv=$('compass'), W=cv.clientWidth, H=cv.clientHeight; if(!W) return; const D=Math.min(2,window.devicePixelRatio||1); if(cv.width!==Math.round(W*D)||cv.height!==Math.round(H*D)){ cv.width=Math.round(W*D); cv.height=Math.round(H*D); }
  const g=cv.getContext('2d'); g.setTransform(D,0,0,D,0,0); g.clearRect(0,0,W,H); const head=Math.atan2(Math.sin(cam.yaw),-Math.cos(cam.yaw)), span=2.5, wrap=a=>{ while(a>Math.PI) a-=6.28319; while(a<-Math.PI) a+=6.28319; return a; };
  const X=b=>W/2+wrap(b-head)/span*W, vis=x=>x>10&&x<W-10, fade=x=>clamp((W/2-Math.abs(x-W/2))/60,0,1), to=(x,z)=>Math.atan2(x-player.x,-(z-player.z));
  const y0=17; g.textAlign='center'; g.textBaseline='middle'; g.shadowColor='rgba(0,0,0,.9)'; g.shadowBlur=4;
  for(let i=0;i<48;i++){ const b=i*Math.PI/24, x=X(b); if(!vis(x)) continue; const big=i%6===0; g.globalAlpha=fade(x)*(big?0.9:0.42); g.fillStyle='#fff'; if(i%12===0){ g.font='800 16px "Baloo 2",sans-serif'; g.fillStyle=i===0?'#ffd24d':'#fff'; g.fillText(['N','E','S','W'][i/12],x,y0+1); } else if(big){ g.font='700 10px Nunito,sans-serif'; g.fillText(['NE','SE','SW','NW'][(i-6)/12],x,y0+1); } else g.fillRect(x-0.75,y0-4,1.5,8); }
  const now=performance.now(); let lx=[]; const put=(x,z,col,draw,label,clampIt)=>{ let px=X(to(x,z)); const off=!vis(px); if(off){ if(!clampIt) return; px=wrap(to(x,z)-head)<0?14:W-14; } g.globalAlpha=off?1:Math.max(clampIt?0.95:0.15,fade(px)); g.fillStyle=col; draw(px,y0,off); if(label&&!off&&!lx.some(q=>Math.abs(q-px)<52)){ lx.push(px); g.font='700 11px Nunito,sans-serif'; g.fillStyle='#fff'; g.fillText(label,px,y0+19); } };
  const dia=r=>(x,y)=>{ g.beginPath(); g.moveTo(x,y-r); g.lineTo(x+r,y); g.lineTo(x,y+r); g.lineTo(x-r,y); g.closePath(); g.fill(); g.lineWidth=1.5; g.strokeStyle='#0c0a07'; g.stroke(); }, dot=r=>(x,y)=>{ g.beginPath(); g.arc(x,y,r,0,6.2832); g.fill(); g.lineWidth=1.5; g.strokeStyle='#0c0a07'; g.stroke(); };
  const dist=(x,z)=>{ const d=Math.hypot(x-player.x,z-player.z); return d>999?(d/1000).toFixed(1)+' km':Math.round(d)+' m'; };
  for(const m of mobs){ if(m.dead) continue; if(m.enemy===player||m.chasing>0){ const d=Math.abs(m.x-player.x)+Math.abs(m.z-player.z); if(d<70) put(m.x,m.z,'#ff5646',(x,y)=>{ g.beginPath(); g.moveTo(x-6,y-9); g.lineTo(x+6,y-9); g.lineTo(x,y+1); g.closePath(); g.fill(); },'',true); } }
  const W0=pth().wp; if(W0) put(W0.x,W0.z,'#63c7ff',dia(7),dist(W0.x,W0.z),true);
  if(PT.at&&Math.hypot(PT.at.x-player.x,PT.at.z-player.z)>2.6) put(PT.at.x,PT.at.z,'#ffd24d',(x,y,off)=>{ const r=7.5+Math.sin(now/280)*0.8; dia(r)(x,y); },dist(PT.at.x,PT.at.z),true);
  for(const c of CMP.ch||[]) if(!chTaken(c)) put(c.x,c.z,CH_TIER[c.tier].c,(x,y)=>{ g.fillRect(x-5,y-4,10,8); g.fillStyle='#0c0a07'; g.fillRect(x-5,y-1,10,1.5); g.fillRect(x-1.5,y-2,3,4); });
  const hf=homeFire(); if(hf&&Math.hypot(hf.x-player.x,hf.z-player.z)>25&&hf!==PT.at) put(hf.x,hf.z,'#ff9a3c',(x,y)=>{ g.beginPath(); g.moveTo(x,y-8); g.quadraticCurveTo(x+8,y,x+4,y+5); g.quadraticCurveTo(x,y+8,x-4,y+5); g.quadraticCurveTo(x-8,y,x,y-8); g.fill(); },dist(hf.x,hf.z));
  for(const j of colony?jobsState().jobs:[]) if(j.to&&j.to!==PT.at) put(j.to.x,j.to.z,'#b9f08a',dot(5),dist(j.to.x,j.to.z));
  for(const c of CITIES){ if(!c.found||Math.hypot(c.x-player.x,c.z-player.z)<c.R) continue; const F=c.t&&facById[c.t.fac]; put(c.x,c.z,F?F.color:'#bdb5a3',(x,y)=>{ g.fillRect(x-6,y-3,12,8); g.fillRect(x-6,y-7,3,5); g.fillRect(x-1.5,y-7,3,5); g.fillRect(x+3,y-7,3,5); },townName(c)); }
  g.globalAlpha=1; g.shadowBlur=0; g.fillStyle='#ffd24d'; g.beginPath(); g.moveTo(W/2-5,0); g.lineTo(W/2+5,0); g.lineTo(W/2,6); g.closePath(); g.fill();
}
// the goal and your own mark on both maps
function pathMarks(g,toPx,round){ const put=(x,z,col)=>{ let [px,py]=toPx(x,z); if(round){ const S=$('mini').width/2, dx=px-S, dy=py-S, d=Math.hypot(dx,dy), m=S-9; if(d>m){ px=S+dx/d*m; py=S+dy/d*m; } } const r=round?5.5:8; g.fillStyle=col; g.strokeStyle='#0c0a07'; g.lineWidth=2; g.beginPath(); g.moveTo(px,py-r); g.lineTo(px+r,py); g.lineTo(px,py+r); g.lineTo(px-r,py); g.closePath(); g.fill(); g.stroke(); };
  for(const c of CMP.ch||[]) if(!chTaken(c)){ const [x,y]=toPx(c.x,c.z); g.fillStyle=CH_TIER[c.tier].c; g.strokeStyle='#0c0a07'; g.lineWidth=1.5; g.fillRect(x-4,y-3,8,6); g.strokeRect(x-4,y-3,8,6); }
  const w=pth().wp; if(w) put(w.x,w.z,'#63c7ff'); if(PT.at) put(PT.at.x,PT.at.z,'#ffd24d'); }
function setMark(x,z){ const p=pth(), S=MAP_SCALES[BIGMAP.zi]; if(p.wp&&Math.hypot(p.wp.x-x,p.wp.z-z)<S*12) p.wp=null; else p.wp={x:r2(x),z:r2(z)}; sfx('click'); BIGMAP.key=''; }

// ---- banners, toasts and the take ----
const BN={q:[],t:0,on:false};
function banner(title,sub,kind){ if(BN.q.length>3) BN.q.shift(); BN.q.push({title,sub:sub||'',kind:kind||''}); if(!BN.on) bannerNext(); }
function bannerNext(){ const b=BN.q.shift(), el=$('banner'); if(!b){ BN.on=false; return; } BN.on=true; el.className=b.kind; el.innerHTML='<div class="bt">'+esc(b.title)+'</div>'+(b.sub?'<div class="bs">'+esc(b.sub)+'</div>':''); void el.offsetWidth; el.classList.add('in'); setTimeout(()=>{ el.classList.remove('in'); el.classList.add('out'); setTimeout(bannerNext,360); },b.kind==='place'?2600:2300); }
function flash(col,a){ const f=$('flashfx'); f.style.transition='none'; f.style.background=col; f.style.opacity=a; void f.offsetWidth; f.style.transition='opacity .45s ease-out'; f.style.opacity=0; }
function toast(t,c){ notesList.unshift({text:t,color:c||'#fff',t:performance.now()}); if(notesList.length>4) notesList.length=4; NOTE_K=''; drawNotes(); }
const FEED=[];
function feed(k,n,name,ic){ if(!running) return; const now=performance.now(), old=k&&FEED.find(f=>f.k===k&&now-f.t<1500); if(old){ old.n+=n; old.t=now; old.e.querySelector('b').textContent='+'+old.n; old.e.classList.remove('bump'); void old.e.offsetWidth; old.e.classList.add('bump'); return; }
  const e=document.createElement('div'); e.className='fd'; e.innerHTML=(ic?'<span class="ri">'+ic+'</span>':resIc(k))+(n?'<b>+'+n+'</b>':'')+'<span>'+esc(name||RES_NAME[k]||'')+'</span>'; $('feed').prepend(e); FEED.push({k,n,e,t:now}); if(FEED.length>5){ const o=FEED.shift(); o.e.remove(); } }
function feedTick(){ const now=performance.now(); for(let i=FEED.length-1;i>=0;i--){ const f=FEED[i]; if(now-f.t>2100){ f.e.remove(); FEED.splice(i,1); } else if(now-f.t>1700) f.e.classList.add('go'); } }

// ---- coming into the world: the view sweeps down to you, and the glass comes up as it lands ----
const INTRO={on:false,t:0,d:3,yaw:0};
const calm=()=>{ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
function beginPlay(fresh){ PT.first=true; PT.due=0; PT.hud=''; PT.at=null; CMP.ch=[]; HPB.clear(); BN.q.length=0; chestClear(); pth();
  if(!calm()&&!botOn){ Object.assign(INTRO,{on:true,t:0,d:fresh?3.4:2.2,yaw:cam.yaw}); $('hud').classList.add('wait'); }
  setTimeout(()=>{ if(running) banner(fresh?SEASONS[SB.s]:player.fac&&facById[player.fac]?facById[player.fac].name:SEASONS[SB.s],fresh?'A new land':'Day '+(Math.floor(time)+1),'place'); },fresh?1500:900); }
function introTick(dt){ if(!INTRO.on) return; INTRO.t+=Math.min(dt||0.016,0.05); const u=Math.min(1,INTRO.t/INTRO.d), e=u*u*(3-2*u), k=1-Math.pow(1-e,1.6); cam.dist=lerp(64,8,k); cam.pitch=lerp(0.95,0.32,k); cam.yaw=INTRO.yaw+(1-k)*0.9; if(u>0.72) $('hud').classList.remove('wait'); if(u>=1) INTRO.on=false; }
function introSkip(){ if(INTRO.on&&INTRO.t>0.3) INTRO.t=Math.max(INTRO.t,INTRO.d-0.35); }
window.addEventListener('keydown',introSkip); window.addEventListener('mousedown',introSkip);

// ---- each frame, and a few times a second ----
let pthSlow=0, dayWas=-1;
function pathFrame(dt){ if(!running||!player) return; const run=!paused||net.active;
  if(run){ pathTick(dt); chestTick(dt); feedTick(); }
  pthSlow-=dt; if(pthSlow<=0){ pthSlow=0.6; CMP.ch=chestsNear(26); DISC.R=100*(1+0.3*gift('eye')); pathPlaces(); }
  if(!$('hud').hidden&&$('hud').style.visibility!=='hidden'){ compassDraw(); glassTick(dt); pathHud(); } }
// new kinds of country, the dawn, a summit, a mark reached
function pathPlaces(){ if(!player.alive) return; const p=pth(), x=player.x, z=player.z, h=groundAt(x,z), b=biomeAt(x,z,h,moistAt(x,z),0);
  const first=!Object.keys(p.bio).length; if(BIOME_NAME[b]&&!p.bio[b]&&h>0.5&&!cityOf(x,z,6)){ p.bio[b]=1; if(!first&&!INTRO.on){ banner(BIOME_NAME[b],'','place'); renown(20); } }
  const d=Math.floor(time); if(dayWas>=0&&d>dayWas&&d-dayWas<3){ tally('dawn'); renown(10); banner('Day '+(d+1),SEASONS[SB.s],'place'); } dayWas=d;
  if(!p.c.peak&&peaks.some(k=>Math.hypot(k.x-x,k.z-z)<9)) tally('peak');
  if(p.wp&&Math.hypot(p.wp.x-x,p.wp.z-z)<7){ p.wp=null; sfx('chime'); } }
// the pages of it in the Realm panel: your level and gifts, then every chapter
function pathPage(){ const p=pth(), c=curGoal(); let h='<div class="pl"><div class="plv"><b>'+p.l+'</b><div class="xp"><i style="width:'+(p.xp/lvNeed(p.l)*100).toFixed(1)+'%"></i></div><span>'+p.xp+' / '+lvNeed(p.l)+'</span></div><div class="plg">'+(GIFTS.filter(g=>gift(g.id)).map(g=>'<span class="pg" title="'+g.name+'"><span class="gic">'+IC(g.ic)+'</span>'+g.name+' <em>'+g.fx(gift(g.id))+'</em></span>').join('')||'<span class="muted">Nothing</span>')+'</div></div><div class="chs">';
  for(const C of CHAPTERS){ if(C.when&&!C.when()&&!C.g.some(g=>p.done[g.id])) continue; const L=C.g.filter(g=>p.done[g.id]||goalOn(C,g)), n=L.filter(g=>p.done[g.id]).length; if(!L.length) continue; const on=c&&c.C===C;
    h+='<div class="cp'+(on?' on':'')+(n===L.length?' full':'')+'"><h3>'+C.n+' <em>'+n+'/'+L.length+'</em></h3>'+L.map(g=>'<div class="cg'+(p.done[g.id]?' ok':on&&c.g===g?' now':'')+'">'+(PIC[g.ic]||GIC.star)+'<span>'+esc(p.done[g.id]||!(g.id==='town'||g.id==='outgrow')||(on&&c.g===g)?val(g.t):g.id==='town'?'Find a town':'Outgrow a rival')+'</span></div>').join('')+'</div>'; }
  return h+'</div>'; }


// ---- the title looks out over the nearest great town, in late sun ----
const TV={k:'',t:0,x:0,y:0,z:0,fx:0,fz:0,yaw:0,d:110,p:0.3};
function titlePick(){ const k=SEED+':'+CITIES.length+':'+spawnPt.x; if(TV.k===k) return; TV.k=k; TV.t=0;
  const set=(x,y,z,yaw,d,p,fx,fz)=>Object.assign(TV,{x,y,z,yaw,d,p,fx,fz});
  set(spawnPt.x,groundAt(spawnPt.x,spawnPt.z)+14,spawnPt.z,cam.yaw,110,0.42,spawnPt.x,spawnPt.z);
  let best=null; const near=CITIES.slice().sort((a,b)=>Math.hypot(a.x-spawnPt.x,a.z-spawnPt.z)-Math.hypot(b.x-spawnPt.x,b.z-spawnPt.z)).slice(0,4);
  near.forEach((c,ci)=>{ const D=clamp(c.R*1.35+34,90,190), h=groundAt(c.x,c.z);
    for(let i=0;i<20;i++){ const yaw=i/20*6.2832, fx=Math.sin(yaw), fz=Math.cos(yaw), cx=c.x-fx*D, cz=c.z-fz*D, cy=h+10+D*0.3; let over=1e9, wet=0;
      for(let s=0;s<=10;s++){ const u=s/10*0.8, x=cx+(c.x-cx)*u, z=cz+(c.z-cz)*u, g=groundAt(x,z); over=Math.min(over,cy+(h+14-cy)*u-g); if(g<0) wet++; }
      if(over<15) continue; const bg=heightAt(c.x+fx*260,c.z+fz*260)-h;
      const sc=Math.min(over,34)/34+clamp(bg/90,-0.4,1)*0.9+Math.min(wet,4)*0.07+fx*0.5-ci*0.22+(c.R>70?0.3:0); if(!best||sc>best.sc) best={sc,c,yaw,D,h,fx,fz}; } });
  if(best){ const b=best, off=b.D*0.36; set(b.c.x+Math.cos(b.yaw)*off,b.h+10,b.c.z-Math.sin(b.yaw)*off,b.yaw,b.D,0.29,b.c.x-b.fx*b.D*0.4,b.c.z-b.fz*b.D*0.4); } }
function titleView(dt){ titlePick(); TV.t+=Math.min(dt||0.016,0.05); cam.yaw=TV.yaw+(calm()?0:Math.sin(TV.t*0.07)*0.16); cam.pitch=TV.p; cam.dist=TV.d; return new THREE.Vector3(TV.x,TV.y,TV.z); }
