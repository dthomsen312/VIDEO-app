// ---- (edits144) shops of your own (the owner, 26 December: "a tycoon that genuinely feels like there is a lot of social
// mobility and upward mobility ... even if you're starting at the bottom with nothing. You'll be able to figure it out"):
// every counter in a town can be bought, from a market stall for the pay of one job to a tavern. Who holds which, and its
// size, is the world's (SHOPS: the shop's place -> {o: owner, lv: 1 to 3}; online the host keeps it); the till and the stock
// are the owner's own, saved with them (colony.shops: the place -> {lv, t: coin in the till, st: goods, at: when the till was
// last worked out, w: its worth}). The till fills with the world's time, whether you are there or not, until it is full.
const SHOP_WORTH={pieshop:40,miller:45,cooper:45,grocer:45,potter:45,fishmonger:45,carpenter:50,chandler:50,cobbler:50,butcher:55,baker:55,weaver:55,stable:60,barber:60,tailor:65,smith:70,apothecary:80,jeweller:160,tavern:220};
const SHOP_CITY={village:1,town:1.25,city:1.6,grand:1.9,empire:2.2};
// what each sells from your own stores, the dearest first
const SHOP_GOODS={butcher:['meat'],baker:['flour','grain'],grocer:['berries','mushrooms','eggs','milk'],tailor:['fiber'],weaver:['fiber'],cobbler:['fiber'],smith:['steel','iron'],carpenter:['planks','wood'],cooper:['planks','wood'],potter:['bricks','clay'],apothecary:['mushrooms','berries'],chandler:['coal'],fishmonger:['fish'],pieshop:['flour','cooked'],jeweller:['gold','silver'],miller:['grain'],stable:['grain'],tavern:['cooked','bread','milk'],barber:[]};
// by size: how much more it takes, what that size costs (times its worth), how many days' takings the till holds, room for stock
const SHOP_SIZE=[0,1,1.8,3], SHOP_COST=[0,1,1.5,3], SHOP_HOLD=[0,2,3,3], SHOP_ROOM=[0,20,40,60], SHOP_LIMIT=[1,2,3,5,8,12,20];
let SHOPS={};
const SHOPM=new Map(), SHOPR={t:0,paid:0,coins:0,pg:'',at:null,sure:0,sold:{},im:null,near:null,nearT:-1e9,nx:1e9,nz:1e9};
const shopKey=(x,z)=>Math.round(x)+','+Math.round(z), SHOP_KEY=/^-?\d{1,6},-?\d{1,6}$/;
// the shops of a town: each by its place, with the spot before its counter where you and its customers stand
function shopList(c){
  if(c._shL&&c._shH===c.houses&&c._shT===c.stalls&&c._shN===c.houses.length) return c._shL; const L=[];
  for(const h of c.houses) if(h.kind==='house'&&SHOP_WORTH[h.shop]){ const p=rotL(h.x,h.z,h.ry,shopX(h),h.d/2+1.1); L.push({k:shopKey(h.x,h.z),kind:h.shop,x:h.x,z:h.z,y:h.y,face:h.ry,cx:p[0],cz:p[1],w:h.w,d:h.d,c,stall:false}); }
  c.stalls.forEach((s,i)=>{ if(s.work) L.push({k:shopKey(s.x,s.z),kind:STALL_KINDS[i%8],x:s.x,z:s.z,y:s.y,face:s.ry,cx:s.work.x,cz:s.work.z,w:2.2,d:1.2,c,stall:true}); });
  c._shH=c.houses; c._shT=c.stalls; c._shN=c.houses.length; return c._shL=L; }
function shopBy(k){ if(!k) return null; const i=k.indexOf(','), c=cityOf(+k.slice(0,i),+k.slice(i+1),8); if(c) for(const s of shopList(c)) if(s.k===k) return s; return null; }
const shopWorth=s=>Math.round((s.stall?25:SHOP_WORTH[s.kind])*(SHOP_CITY[s.c.kind]||1)), shopPrice=(s,lv)=>Math.round(shopWorth(s)*SHOP_COST[lv]);
const shopTake=(s,lv)=>3.2*Math.pow(shopWorth(s),0.6)*SHOP_SIZE[lv], shopCap=(s,lv)=>shopTake(s,lv)*SHOP_HOLD[lv];
const shopSum=(w,lv)=>{ let n=0; for(let i=1;i<=lv;i++) n+=Math.round(w*SHOP_COST[i]); return n; };
const shopPt=s=>s.stall?2:s.kind==='tavern'||s.kind==='jeweller'?6:4, shopName=s=>SHOP_NAME[s.kind]+(s.stall?' stall':'');
// shut: 'war' while your realm is at war with the one that holds the town, 'out' when nobody does
function shopShut(s){ const f=s.c.t&&s.c.t.fac; return !f||!facById[f]?'out':player&&player.fac&&player.fac!==f&&atWar(player.fac,f)?'war':''; }
const shopRecs=()=>colony.shops||(colony.shops={}), shopsMine=()=>Object.keys(SHOPS).filter(k=>SHOPS[k].o===MY_ID), shopLimit=()=>SHOP_LIMIT[myStep().i];
function shopsClean(d){ const o={}; if(d&&typeof d==='object') for(const k of Object.keys(d).slice(0,400)){ const v=d[k]; if(SHOP_KEY.test(k)&&v&&typeof v.o==='string'&&v.o&&v.o.length<80&&(v.lv===1||v.lv===2||v.lv===3)) o[k]={o:v.o,lv:v.lv}; } return o; }
function shopsReset(d){ SHOPS=shopsClean(d); for(const m of SHOPM.values()) shopHide(m); SHOPM.clear(); SHOPR.coins=0; SHOPR.sold={}; SHOPR.near=null; SHOPR.t=0; if(SHOPR.im) SHOPR.im.count=0; }
// the till up to now: the shop's own trade, and as much again from your stock while it lasts; both stop at a full till
const shopStock=q=>{ let n=0; for(const g in q.st) n+=q.st[g]*2*(VALUE[g]||0); return n; };
function shopSettle(k){
  const o=SHOPS[k], q=shopRecs()[k], s=shopBy(k); if(!o||!q||!s) return; const dt=time-q.at; q.at=time; q.w=shopWorth(s); if(!(dt>0)||shopShut(s)) return;
  const rate=shopTake(s,o.lv), cap=shopCap(s,o.lv), room=cap-q.t; if(room<=0) return;
  const t1=Math.min(dt,shopStock(q)/rate); let v=Math.min(rate*t1,room/2); q.t=Math.min(cap,q.t+v+(v<rate*t1?v:rate*dt));
  for(const g of SHOP_GOODS[s.kind]){ if(v<=0||!q.st[g]) continue; const e=2*VALUE[g], u=Math.min(q.st[g],v/e); q.st[g]-=u; v-=u*e; if(q.st[g]<1e-6) delete q.st[g]; } }
// yours, bigger, or given up: noted here at once, and with the host of a shared world
function shopSet(k,lv){ if(lv) SHOPS[k]={o:MY_ID,lv}; else { delete SHOPS[k]; SHOPR.sold[k]=performance.now(); } if(net.active) net.req({op:'shop',k,lv}); STAND.at=-1e9; SHOPR.t=0; SHOPR.near=null; renderRes(); }
function shopCheer(s,t,sub){ banner(t,sub,'place'); flash('#ffd24d',0.18); for(const q of ['#ffd24d','#fff3c4']) burst(s.cx,s.y+1.6,s.cz,q,18); sfx('quest'); }
function shopBuy(s){
  const w=shopWorth(s); if(SHOPS[s.k]||shopShut(s)||shopsMine().length>=shopLimit()||(inv.coins||0)<w) return false;
  inv.coins-=w; delete SHOPR.sold[s.k]; shopRecs()[s.k]={lv:1,t:0,st:{},at:time,w}; shopSet(s.k,1); tally('shop'); renown(20);
  shopCheer(s,shopName(s),'Yours · '+townName(s.c)); chron('🪙','You buy the '+shopName(s).toLowerCase()+' in '+townName(s.c),'#ffd24d',1); return true; }
function shopGrow(s){
  const o=SHOPS[s.k], q=shopRecs()[s.k]; if(!o||o.o!==MY_ID||!q||o.lv>=3||shopShut(s)) return false; const p=shopPrice(s,o.lv+1); if((inv.coins||0)<p) return false;
  shopSettle(s.k); inv.coins-=p; q.lv=o.lv+1; shopSet(s.k,q.lv); renown(25); shopCheer(s,shopName(s),q.lv===3?'The finest in '+townName(s.c):'Bigger'); return true; }
// what is in the till and on the shelves comes with you
function shopClear(k){ const q=shopRecs()[k]; if(!q) return 0; const n=Math.floor(q.t+1e-6); for(const g in q.st){ const u=Math.floor(q.st[g]+0.01); if(u>0&&RES_NAME[g]) inv[g]=(inv[g]||0)+u; } delete shopRecs()[k]; return n; }
function shopSell(s){ const o=SHOPS[s.k]; if(!o||o.o!==MY_ID) return false; shopSettle(s.k); const n=Math.floor(shopSum(shopWorth(s),o.lv)*0.7)+shopClear(s.k); shopSet(s.k,0); give('coins',n); return true; }
function shopTill(s){ const q=shopRecs()[s.k]; if(!q) return 0; shopSettle(s.k); const n=Math.floor(q.t+1e-6); if(n<1) return 0; q.t-=n; give('coins',n); tally('till'); burst(s.cx-Math.sin(s.face)*0.7,s.y+1.2,s.cz-Math.cos(s.face)*0.7,'#ffd24d',Math.min(34,8+n/3)); SHOPR.t=0; return n; }
// what you carry that it sells, as much as there is room for: [good, how many]
function shopFill(s){ const q=shopRecs()[s.k], o=SHOPS[s.k]; if(!q||!o) return []; let room=SHOP_ROOM[o.lv]; for(const g in q.st) room-=Math.ceil(q.st[g]-1e-6); const out=[]; for(const g of SHOP_GOODS[s.kind]){ const n=Math.min(room,Math.floor(inv[g]||0)); if(n>0){ out.push([g,n]); room-=n; } } return out; }
function shopStow(s){ const L=shopFill(s), q=shopRecs()[s.k]; if(!L.length) return false; shopSettle(s.k); for(const [g,n] of L){ inv[g]-=n; q.st[g]=(q.st[g]||0)+n; } sfx('thud',0.5); renderRes(); return true; }
// ---- the world's list and your own made to agree ----
// a shop another came to first, or one the town has built over, is paid back whole; one the host has not heard of is asked for
// again; one the world says is yours and your own record has lost is taken up anew
function shopBack(k,why){ const q=shopRecs()[k], n=shopSum(q.w||0,q.lv||1)+shopClear(k); if(n>0) give('coins',n); note('🪙 '+why+' You have your '+n+' coins back.','#d8ae57'); STAND.at=-1e9; }
function shopAgree(){
  const R=shopRecs(), now=performance.now();
  for(const k in R){ const o=SHOPS[k], q=R[k]; if(!q.st) q.st={}; if(!q.lv) q.lv=o?o.lv:1; if(!(q.t>=0)) q.t=0; if(!isFinite(q.at)) q.at=time;
    if(o&&o.o!==MY_ID){ shopBack(k,nameOf(o.o)+' came to that shop first.'); continue; }
    if(!shopBy(k)){ if(!growJob&&!growQ.length&&(q.miss=(q.miss||0)+1)>(net.guest()?120:3)){ shopBack(k,'The town has built over your shop.'); shopSet(k,0); } continue; } q.miss=0;
    if(!o||o.lv!==q.lv){ SHOPS[k]={o:MY_ID,lv:q.lv}; if(net.active&&!(now-(SHOPR.ask||-1e9)<400)){ SHOPR.ask=now; net.req({op:'shop',k,lv:q.lv}); } } }
  for(const k in SHOPS) if(SHOPS[k].o===MY_ID&&!R[k]){ if(now-(SHOPR.sold[k]||-1e9)<8000) delete SHOPS[k]; else { const s=shopBy(k); if(s) R[k]={lv:SHOPS[k].lv,t:0,st:{},at:time,w:shopWorth(s)}; } } }
// the host's side: a claim, a size or a giving up, from whoever holds it or for a shop nobody does; the list goes back out
// with the next second's news either way, so a claim that came second is known at once
function shopReq(d,uid){ const k=String(d.k||''), lv=d.lv|0, o=SHOPS[k]; MP.shSent=null; if(!SHOP_KEY.test(k)||lv<0||lv>3||(o&&o.o!==uid)) return; if(!lv){ delete SHOPS[k]; return; } if(!shopBy(k)||(!o&&Object.keys(SHOPS).filter(q=>SHOPS[q].o===uid).length>=20)) return; SHOPS[k]={o:uid,lv}; }
function shopSend(full){ const j=JSON.stringify(SHOPS); if(full||j!==MP.shSent){ MP.shSent=j; mpSend('h',{t:'shops',s:SHOPS}); } }
function shopTold(s){ SHOPS=shopsClean(s); SHOPR.t=0; }
// ---- twice a second: the tills, the coin the greatest shops bring you at dawn, customers, what is seen from the street ----
function shopTick(dt){
  SHOPR.t-=dt; if(SHOPR.t>0||!running||!player||!colony) return; SHOPR.t=0.5; shopAgree();
  const day=Math.floor(time), R=shopRecs(); let n=0; for(const k in R) shopSettle(k);
  if(colony.shopDay===undefined||day<colony.shopDay) colony.shopDay=day; else if(day>colony.shopDay){ colony.shopDay=day; for(const k in R) if(R[k].lv===3){ const u=Math.floor(R[k].t+1e-6); R[k].t-=u; n+=u; } if(n>0){ give('coins',n); floatText('Your shops bring you '+n+' 🪙'); } }
  shopCustomers(); shopLook(); if(!$('shop').hidden) renderShop(); }
// half of those out for a stroll come by a shop somebody holds in their town, stand at its counter a while, and pay
function shopStroll(c){ let L=null; for(const k in SHOPS){ const s=shopBy(k); if(s&&s.c===c&&(SHOPS[k].o!==MY_ID||!shopShut(s))) (L=L||[]).push(s); } if(!L||Math.random()>=0.5) return null;
  const s=L[(Math.random()*L.length)|0], a=s.face, u=rand(-0.75,0.75), v=rand(0.05,0.55); return {x:s.cx+Math.cos(a)*u+Math.sin(a)*v,z:s.cz-Math.sin(a)*u+Math.cos(a)*v,face:a+Math.PI,sk:s.k}; }
function shopCustomers(){
  const c=cityOf(player.x,player.z,12); if(!c||!c.folk) return;
  for(const m of c.folk){ const T=m.tgt; if(!T||!T.sk||m.path||m.dead||!(m.waitT>0)) continue;
    if(m.paidT!==T){ m.paidT=T; m.payW=Math.max(0.4,m.waitT-rand(1.5,3.5)); continue; }
    if(m.payW===null||m.waitT>m.payW) continue; m.payW=null; const s=SHOPS[T.sk]&&shopBy(T.sk); if(!s) continue; SHOPR.paid++;
    const d=Math.hypot(s.cx-player.x,s.cz-player.z); if(d<26){ burst(s.cx-Math.sin(s.face)*0.75,s.y+1.15,s.cz-Math.cos(s.face)*0.75,'#ffd24d',5); sfx('coin',0.6*(1-d/26)); } } }
// ---- what is seen from the street ----
// your realm's colours, or the ones you would raise; every other player's their own
function shopCol(uid){ const F=factions.find(f=>f.ruler===uid&&!f.fallen&&isFounded(f)); return F?F.color:net.active?realmColorFor(uid):PLAYER_DEF.color; }
const SHOP_GOLD='#e0a93a';
// the first size: your colours over the counter and on a staff; the second: a striped awning; the third: gilding, lanterns and
// a second flag. All of it over people's heads or flat against the counter. In the shop's own frame, its counter toward +z.
// Returns the parts, where the flags fly from, and where the coin turns
function shopDress(s,lv,col){
  const P=[], fl=[], box=CGEO.box, cream='#efe6d4', wood='#5a4434', iron='#33302b', put=(g,x,y,z,sx,sy,sz,c,rx,ry,surf)=>P.push({g,m:TRS(x,y,z,ry||0,sx,sy,sz,rx||0),c,surf});
  const staff=(x,y0,z,h)=>{ put(CGEO.cyl8,x,y0+h/2,z,0.024,h,0.024,wood); put(CGEO.ball,x,y0+h+0.03,z,0.05,0.05,0.05,lv>2?SHOP_GOLD:'#8a6744'); fl.push({x,y:y0+h-0.31,z,sx:0.58,sy:0.58}); };
  // cloth over the front of the counter: your colour, a pale hem, gold at the third size
  const cloth=(x,y,z,w,h)=>{ put(box,x,y,z,w,h,0.02,col); put(box,x,y-h/2+0.045,z+0.004,w,0.05,0.02,lv>2?SHOP_GOLD:cream); const n=Math.round(w/0.3); for(let i=0;i<n;i++) put(CGEO.cone4,x-w/2+(i+0.5)*w/n,y-h/2-0.05,z,w/n*0.7,0.1,0.014,i%2?cream:col,Math.PI); };
  // an awning from (yb, zb) at the back down to (yf, zf), in stripes, on a beam at each side, scallops along its edge
  const awn=(x0,x1,yb,zb,yf,zf)=>{ const n=Math.max(4,Math.round((x1-x0)/0.36)), w=(x1-x0)/n, a=Math.atan2(yb-yf,zf-zb), L=Math.hypot(zf-zb,yb-yf), yc=(yb+yf)/2, zc=(zb+zf)/2;
    for(const x of [x0+0.05,x1-0.05]) put(box,x,yc-0.05,zc,0.05,0.05,L-0.06,wood,a); put(box,(x0+x1)/2,yf-0.02,zf-0.02,x1-x0,0.045,0.045,wood);
    for(let i=0;i<n;i++){ const x=x0+w*(i+0.5), c=i%2?cream:col; put(box,x,yc,zc,w+0.002,0.022,L,c,a); put(box,x,yf-0.085,zf+0.012,w+0.002,0.15,0.014,c); put(CGEO.cyl,x,yf-0.16,zf+0.012,w*0.48,0.013,0.055,c,Math.PI/2); if(lv>2) put(box,x,yf-0.015,zf+0.022,w+0.002,0.03,0.014,SHOP_GOLD); } };
  const lantern=(x,y,z)=>{ put(box,x,y+0.2,z,0.014,0.16,0.014,iron); put(CGEO.cone4,x,y+0.115,z,0.14,0.08,0.14,iron,0,Math.PI/4); put(box,x,y-0.1,z,0.15,0.025,0.15,iron); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) put(box,x+a*0.06,y-0.01,z+b*0.06,0.016,0.18,0.016,iron); put(box,x,y-0.01,z,0.1,0.16,0.1,'#ffd98a',0,0,8); };
  if(s.stall){
    cloth(0,0.6,0.595,1.98,0.5); staff(-1,2.4,-0.5,1.55);
    if(lv>1){ awn(-1.28,1.28,2.86,-0.78,2.42,1.12); for(const x of [-1,1]){ put(box,x,2.33,0.5,0.09,0.4,0.09,wood); put(box,x,2.58,-0.5,0.09,0.38,0.09,wood); } }
    if(lv>2){ lantern(-1.2,2.05,1.06); lantern(1.2,2.05,1.06); staff(1,2.4,-0.5,1.55); put(box,0,2.98,0.62,1.3,0.34,0.05,'#4a3524'); for(const y of [2.8,3.16]) put(box,0,y,0.63,1.38,0.045,0.07,SHOP_GOLD); for(const x of [-0.67,0.67]) put(box,x,2.98,0.63,0.045,0.4,0.07,SHOP_GOLD); for(let i=-1;i<2;i++) put(CGEO.ball,i*0.3,2.98,0.655,0.09,0.09,0.03,SHOP_GOLD); }
    return {P,fl,cy:lv>1?4.05:3.3,cx:0,cz:Math.hypot(s.cx-s.x,s.cz-s.z)+0.15}; }
  const cx=-(s.w/2-1.25), sx=-s.w/2+0.25, fz=s.d/2; cloth(cx,0.66,fz+0.675,1.8,0.44); staff(sx,3.03,fz+0.98,1.55);
  const x0=sx+0.17, x1=cx+1.2;
  if(lv>1){ awn(x0,x1,2.96,fz+0.06,2.5,fz+1.42); for(const x of [x0+0.1,x1-0.1]) put(box,x,2.2,fz+0.66,0.04,0.04,1.3,iron,-0.36); }
  if(lv>2){ lantern(x0+0.12,2.12,fz+1.36); lantern(x1-0.12,2.12,fz+1.36); staff(x1-0.05,2.5,fz+1.42,1.45);
    for(const y of [2.22,2.88]) put(box,sx,y,fz+0.75,0.1,0.05,0.8,SHOP_GOLD); for(const z of [-0.375,0.375]) put(box,sx,2.55,fz+0.75+z,0.1,0.7,0.05,SHOP_GOLD); for(let i=-1;i<2;i++) put(CGEO.cone4,sx,3.0+(i?0.07:0.12),fz+0.75+i*0.2,0.06,i?0.14:0.24,0.06,SHOP_GOLD,0,Math.PI/4); }
  return {P,fl,cy:lv>1?4.0:3.45,cx,cz:fz+(lv>1?1.65:0.75)}; }
function shopHide(m){ if(!m.g) return; scene.remove(m.g); m.g.geometry.dispose(); m.g=null; }
// shops somebody holds within 90 m wear their dress (one put up at a time); a coin turns over a till of yours half full
function shopLook(){
  let made=false; const cx=player.x, cz=player.z; SHOPR.coins=0;
  for(const [k,m] of SHOPM){ if(!SHOPS[k]||Math.hypot(m.x-cx,m.z-cz)>104){ shopHide(m); SHOPM.delete(k); } }
  for(const k in SHOPS){ const o=SHOPS[k], i=k.indexOf(','), x=+k.slice(0,i), z=+k.slice(i+1); if(Math.hypot(x-cx,z-cz)>90) continue; const s=shopBy(k); if(!s) continue;
    const col=shopCol(o.o), sig=o.lv+col+s.kind+s.y; let m=SHOPM.get(k);
    if((!m||m.sig!==sig)&&!made){ made=true; if(m) shopHide(m); const D=shopDress(s,o.lv,col), g=new THREE.Mesh(merge(D.P),vcMat); g.position.set(s.x,s.y,s.z); g.rotation.y=s.face; g.castShadow=g.receiveShadow=true; scene.add(g);
      const at=(a,b)=>rotL(s.x,s.z,s.face,a,b), c=at(D.cx,D.cz); m={g,sig,x:s.x,z:s.z,col,cx:c[0],cz:c[1],cy:s.y+D.cy,full:0,fl:D.fl.map(f=>{ const p=at(f.x,f.z); return {x:p[0],z:p[1],y:s.y+f.y,sx:f.sx,sy:f.sy}; })}; SHOPM.set(k,m); }
    if(!m) continue; const q=o.o===MY_ID&&shopRecs()[k]; m.full=q?q.t/shopCap(s,o.lv):0; if(m.full>=0.5) SHOPR.coins++; } }
// a gold coin with a raised rim and a crown on each face
const SHOP_COIN=(()=>{ const V=(x,y)=>new THREE.Vector2(x,y), g=new THREE.LatheGeometry([V(0,-0.02),V(0.175,-0.02),V(0.188,-0.036),V(0.224,-0.036),V(0.24,-0.02),V(0.24,0.02),V(0.224,0.036),V(0.188,0.036),V(0.175,0.02),V(0,0.02)],28); g.rotateX(Math.PI/2);
  const P=[{g,m:M4(),c:'#b87a1a'}]; for(const z of [-0.022,0.022]){ P.push({g:CGEO.box,m:TRS(0,-0.062,z,0,0.19,0.045,0.018),c:'#e2ab3c'}); for(const [x,y,h] of [[-0.075,-0.005,0.1],[0,0.02,0.15],[0.075,-0.005,0.1]]){ P.push({g:CGEO.cone4,m:TRS(x,y,z,0,0.06,h,0.014),c:'#e2ab3c'}); P.push({g:CGEO.ball,m:TRS(x,y+h/2+0.005,z,0,0.028,0.028,0.014),c:'#f0c45c'}); } } return merge(P); })();
// every frame: the flags (n: the next free place in the town flags' own batch) and the turning coins
function shopFlags(n,t){ for(const m of SHOPM.values()){ flagCol.set(m.col); for(const f of m.fl){ if(n>=FLAG_MAX) return n; dummy.position.set(f.x,f.y,f.z); dummy.rotation.set(0,FLAGCLOTH.yaw+Math.sin(t*1.3+f.x)*0.12,0); dummy.scale.set(f.sx,f.sy,1); dummy.updateMatrix(); flagIM.setMatrixAt(n,dummy.matrix); flagIM.setColorAt(n,flagCol); n++; } } return n; }
function shopCoins(t){
  if(!SHOPR.coins){ if(SHOPR.im) SHOPR.im.count=0; return; }
  if(!SHOPR.im){ SHOPR.im=new THREE.InstancedMesh(SHOP_COIN,new THREE.MeshPhongMaterial({vertexColors:true,emissive:'#2e1a00',specular:'#d8a848',shininess:38,opacity:0}),24); SHOPR.im.frustumCulled=false; SHOPR.im.castShadow=true; }
  if(SHOPR.im.parent!==scene) scene.add(SHOPR.im); let n=0;
  for(const m of SHOPM.values()){ if(m.full<0.5||n>=24) continue; dummy.position.set(m.cx,m.cy+Math.sin(t*2+m.x)*0.07,m.cz); dummy.rotation.set(0,t*1.9+m.z,0); dummy.scale.setScalar(0.8+0.45*m.full); dummy.updateMatrix(); SHOPR.im.setMatrixAt(n++,dummy.matrix); }
  SHOPR.im.count=n; SHOPR.im.instanceMatrix.needsUpdate=true; }
// what the plate over a counter says beneath the trade: whose it is; its price once you could pay it and may hold another
function shopPlate(st){ const o=SHOPS[st.sk]; if(o) return o.o===MY_ID?'Yours':nameOf(o.o)+'’s'; const s=shopBy(st.sk); return s&&(inv.coins||0)>=shopWorth(s)&&shopsMine().length<shopLimit()&&!shopShut(s)?'For sale · '+shopWorth(s)+' coins':''; }
const shopRaise=st=>{ const o=SHOPS[st.sk]; return o&&o.lv>1?(st.stall?0.75:0.55):0; };
// ---- at the counter ----
const shopGoods=L=>L.map(([g,n])=>n+' '+(RES_NAME[g]||g).toLowerCase()).join(', ');
function shopActs(st,acts){
  const s=st.sk&&shopBy(st.sk), o=s&&SHOPS[s.k], q=o&&o.o===MY_ID&&shopRecs()[s.k]; if(!q) return false; const n=Math.floor(q.t+1e-6), shut=shopShut(s), L=shopFill(s), G=SHOP_GOODS[s.kind];
  acts.push({key:'E',label:shut?'🔒 '+shopName(s)+' · shut '+(shut==='war'?'by the war':'while the town has no fire'):n?'🪙 Take '+n+' from the till':'🪙 The till is empty',ok:n>0,run:()=>shopTill(s)});
  if(G.length) acts.push({key:'G',label:L.length?'📦 Stock it with '+shopGoods(L)+' · sells at twice the price':'📦 It sells '+G.map(g=>(RES_NAME[g]||g).toLowerCase()).join(', '),ok:L.length>0,run:()=>shopStow(s)});
  acts.push({key:'L',label:'📒 '+shopName(s)+(o.lv<3?' · make it bigger':''),ok:true,run:()=>openShop(s)}); return true; }
function shopSale(st,acts){ const s=st.sk&&shopBy(st.sk); if(!s||SHOPS[s.k]||shopShut(s)) return; acts.push({key:'L',label:'🏷 Buy it · '+shopWorth(s)+' 🪙 · brings you '+Math.round(shopTake(s,1))+' a day',ok:true,run:()=>openShop(s)}); }
// ---- its ledger ----
function openShop(s){ SHOPR.at=s.k; SHOPR.sure=0; SHOPR.pg=''; showOverlay('shop'); }
// the shop front at each size, in your colours
function shopPic(lv,col,stall){
  const R=(x,y,w,h,c,r)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"'+(r?' rx="'+r+'"':'')+'/>', D=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>', gold='#ffcf4a', cream='#efe6d4';
  let h='<svg viewBox="0 0 160 104" aria-hidden="true">'+D('M0 104V96h160v8z','#2c251a');
  if(stall) h+=R(36,40,5,58,'#7d5c3c')+R(119,40,5,58,'#7d5c3c')+D('M28 40l8-16h88l8 16z',lv<2?'#8f8878':'#5b5546');
  else h+=D('M14 40 38 12h84l24 28z','#5d5a57')+R(22,40,116,58,'#cdbb95')+R(22,40,116,4,'#4a3a2c')+R(108,56,20,42,'#4a3524')+R(38,54,52,20,'#2b2620');
  h+=R(stall?34:36,72,stall?92:56,5,'#9a7650')+R(stall?38:39,77,stall?84:50,20,'#7d5c3c');
  if(lv) h+=R(stall?38:39,77,stall?84:50,13,col)+R(stall?38:39,87,stall?84:50,3,lv>2?gold:cream);
  if(lv>1){ const x0=stall?22:28, w=stall?116:72, n=stall?8:6, y=stall?22:42, y1=stall?44:58; for(let i=0;i<n;i++){ const a=x0+4+i*(w-8)/n, b=a+(w-8)/n, c=x0+i*w/n, d=c+w/n, q=i%2?cream:col; h+=D('M'+a+' '+y+'H'+b+'L'+d+' '+y1+'a'+w/n/2+' 5 0 0 1 '+(-w/n)+' 0z',q); } if(lv>2) h+=R(x0,y1-2,w,2.500,gold); }
  const pole=(x,y)=>R(x,y,2,34,'#8a6744')+'<circle cx="'+(x+1)+'" cy="'+y+'" r="2.600" fill="'+(lv>2?gold:'#8a6744')+'"/>'+D('M'+(x+2)+' '+(y+2)+'q8-3 14 0t13 0v13q-7 3-13 0t-14 0z',col);
  if(lv) h+=stall?pole(28,4):pole(24,4); if(lv>2){ h+=stall?pole(124,4):pole(100,8); for(const x of stall?[26,134]:[32,96]) h+='<circle cx="'+x+'" cy="'+(stall?56:68)+'" r="9" fill="#ffd98a" opacity=".3"/>'+R(x-3,(stall?56:68)-5,6,9,'#ffe7a8',1.5); if(!stall) h+=R(112,44,12,9,gold,2); else h+=R(62,12,36,8,'#4a3524',2)+R(66,14,28,4,gold,2); }
  return h+'</svg>'; }
function renderShop(){
  const el=$('shop-body'); if(!el||$('shop').hidden) return; const s=shopBy(SHOPR.at); if(!s){ hideOverlay('shop'); return; }
  const o=SHOPS[s.k], mine=!!(o&&o.o===MY_ID), lv=mine?o.lv:0, q=mine?shopRecs()[s.k]:null, shut=shopShut(s), col=shopCol(MY_ID), have=Math.floor(inv.coins||0), n=shopsMine().length, lim=shopLimit(), full=!mine&&n>=lim, R1=v=>Math.round(v), coin=resIc('coins');
  let h='<div class="shs">'; for(let i=1;i<=3;i++){ const p=shopPrice(s,i), nx=i===lv+1&&!(o&&!mine)&&!shut; h+='<div class="shc'+(i===lv?' on':i<lv?' was':'')+(nx?' nx':'')+'">'+shopPic(i,col,s.stall)+'<b>'+R1(shopTake(s,i))+'<small> a day</small></b>'+(nx?'<button class="btn primary" data-shop="'+(lv?'grow':'buy')+'"'+(have<p||full?' disabled':'')+'>'+(lv?'Grow':'Buy')+' '+coin+p+'</button>':'<i>'+(i<=lv?i===lv?'Yours':'':coin+p)+'</i>')+'</div>'; } h+='</div>';
  if(q){ const cap=shopCap(s,lv), t=Math.floor(q.t+1e-6), L=shopFill(s), G=SHOP_GOODS[s.kind], room=SHOP_ROOM[lv];
    h+='<div class="shr"><span>Till</span><div class="shb"><i style="width:'+(q.t/cap*100).toFixed(1)+'%"></i><em>'+t+' / '+R1(cap)+'</em></div><button class="btn" data-shop="till"'+(t?'':' disabled')+'>Take '+coin+t+'</button></div>';
    if(G.length){ const S=G.filter(g=>q.st[g]>0), u=S.reduce((a,g)=>a+q.st[g],0); h+='<div class="shr"><span>Stock</span><div class="shb st"><i style="width:'+(u/room*100).toFixed(1)+'%"></i><em>'+(S.length?S.map(g=>resIc(g)+Math.ceil(q.st[g]-1e-6)).join(' '):G.map(g=>resIc(g)+(RES_NAME[g]||g)).join(' '))+'</em></div><button class="btn" data-shop="stow"'+(L.length?'':' disabled')+'>'+(L.length?'Add '+L.map(([g,k])=>resIc(g)+k).join(' '):'Add')+'</button></div>'; } }
  const T=SHOP_TRADE[s.kind]||[]; h+='<div class="sht">'+T.map((t,i)=>'<button class="btn" data-shop="t'+i+'"'+(Object.keys(t.give).every(k=>(inv[k]||0)>=t.give[k])?'':' disabled')+'>'+esc(t.label)+'</button>').join('')+'</div>';
  h+='<div class="shf">'+(shut?'<b class="bad">Shut '+(shut==='war'?'by the war':'· the town has no fire')+'</b>':mine?'<span>Shops '+n+' / '+lim+'</span>':o?'<span>'+esc(nameOf(o.o))+'’s</span>':full?'<b class="bad">'+STEPS[myStep().i].n+' · '+lim+' shop'+(lim===1?'':'s')+' at most</b>'+(STEPS[myStep().i+1]?'<span>'+STEPS[myStep().i+1].n+' · '+SHOP_LIMIT[myStep().i+1]+'</span>':''):'<span>Pays for itself in '+R1(shopWorth(s)/shopTake(s,1)*DAY_SEC/60)+' minutes</span>')+'<span class="shc-h">'+coin+have+'</span>'+(mine?'<button class="btn" data-shop="sell">'+(SHOPR.sure>performance.now()?'Sure? ':'Sell ')+coin+Math.floor(shopSum(shopWorth(s),lv)*0.7)+'</button>':'')+'</div>';
  if(h===SHOPR.pg&&el.firstChild) return; SHOPR.pg=h; $('shop-title').innerHTML=esc(shopName(s))+' <small>'+esc(townName(s.c))+'</small>'; el.innerHTML=h;
  el.querySelectorAll('[data-shop]').forEach(b=>b.onclick=()=>{ const a=b.dataset.shop; if(a==='buy') shopBuy(s); else if(a==='grow') shopGrow(s); else if(a==='till') shopTill(s); else if(a==='stow') shopStow(s); else if(a==='sell'){ if(SHOPR.sure>performance.now()){ SHOPR.sure=0; shopSell(s); } else SHOPR.sure=performance.now()+4000; } else if(T[+a.slice(1)]) shopTrade(T[+a.slice(1)]); renderShop(); }); }
// ---- in your place in the world ----
const stepMark=i=>i>0&&STEPS[i]?'<span class="stm" title="'+STEPS[i].n+'">'+STEPS[i].ic+'</span>':'';
function tradePt(){ let n=0; for(const k of shopsMine()){ const s=shopBy(k); if(s) n+=shopPt(s)*SHOPS[k].lv; } return n; }
function tradeRow(){
  const S=shopsMine().map(k=>[shopBy(k),SHOPS[k].lv]).filter(q=>q[0]); if(!S.length) return ['None','A market stall',2];
  const day=Math.round(S.reduce((a,q)=>a+shopTake(q[0],q[1]),0)), more=S.length<shopLimit(), up=S.filter(q=>q[1]<3).sort((a,b)=>shopPrice(a[0],a[1]+1)-shopPrice(b[0],b[1]+1))[0];
  return [S.length+' shop'+(S.length===1?'':'s')+' · '+day+' a day',more?'Another shop':up?'A bigger '+shopName(up[0]).toLowerCase():'',more?4:up?shopPt(up[0]):0]; }
function shopCards(){
  const L=shopsMine().map(shopBy).filter(Boolean); if(!L.length) return '';
  return '<div class="pshops">'+L.map(s=>{ const o=SHOPS[s.k], q=shopRecs()[s.k], cap=shopCap(s,o.lv), t=q?q.t:0, d=Math.hypot(s.cx-player.x,s.cz-player.z); return '<button class="pshop'+(t/cap>=0.5?' full':'')+'" data-goshop="'+s.k+'"><b>'+esc(shopName(s))+'</b><span>'+esc(townName(s.c))+' · '+(d>999?(d/1000).toFixed(1)+' km':Math.round(d)+' m')+'</span><div class="shb"><i style="width:'+(t/cap*100).toFixed(0)+'%"></i><em>'+resIc('coins')+Math.floor(t+1e-6)+' / '+Math.round(cap)+'</em></div></button>'; }).join('')+'</div>'; }
function shopWay(k){ const s=shopBy(k); if(!s) return; pth().wp={x:r2(s.cx),z:r2(s.cz)}; BIGMAP.key=''; sfx('click'); hideOverlay('place'); requestLock(); }
// the nearest stall for sale, for the path: looked up again every few seconds or as you move
function stallNear(){
  const now=performance.now(); if(now-SHOPR.nearT<4000&&Math.abs(player.x-SHOPR.nx)+Math.abs(player.z-SHOPR.nz)<40&&SHOPR.near) return SHOPR.near; let b=null, bd=1e9;
  for(const c of CITIES){ const d0=Math.hypot(c.x-player.x,c.z-player.z)-c.R; if(d0>bd||!c.stalls.length||!c.t||!c.t.fac||gateHostile(c,player)) continue; for(const s of shopList(c)) if(s.stall&&!SHOPS[s.k]&&!shopShut(s)){ const d=Math.hypot(s.cx-player.x,s.cz-player.z); if(d<bd){ bd=d; b=s; } } }
  Object.assign(SHOPR,{near:b,nearT:now,nx:player.x,nz:player.z}); return b; }
const shopNext=()=>{ let b=null; for(const k of shopsMine()){ const s=shopBy(k), lv=SHOPS[k].lv; if(!s||lv>2) continue; const p=shopPrice(s,lv+1); if(!b||p<b.p) b={s,p}; } return b; };
const stallAt=()=>{ const s=stallNear(); return s?{x:s.cx,z:s.cz}:null; };
