// ================= your bag: all you carry (edits242) =================
// (the owner, 31 December: "I also want you to invent a way so that the player can look inside their inventory and see what they have of each thing. If they don't
// have anything of that item, don't even show the item, but only show the inventory that they do have multiples, or that they do have singles of.") I opens it, or
// the first card under Tab: one card for each thing there is, with how many of it, and nothing that you have none of. Food is eaten there, the kind you choose; a
// tool is taken in hand. It is drawn again whenever what you carry changes (renderRes, buildHotbar), and not at all while it is shut.
const BAG={pic:'<path d="M8 8V5.500a4 4 0 0 1 8 0V8" fill="none" stroke="#7a5432" stroke-width="2"/><path d="M5 8.500h14l1.500 11a2.200 2.200 0 0 1-2.200 2.500H5.700a2.200 2.200 0 0 1-2.200-2.500z" fill="#a86c3a"/><path d="M4.800 9.500 5 8.500h14l.2 1c0 4-3 6-7.200 6s-7.200-2-7.200-6z" fill="#c58a4e"/><path d="M10.600 13.800h2.800v3.600h-2.800z" fill="#e2ab3c"/>',rich:['coins','gold','silver'],hold:['hatchet','pickaxe','sword','shovel','rammer'],wear:['gear','glider']};
CIC.satchel=BAG.pic; CIC.bagegg='<path d="M12 2c4 0 7 7 7 12a7 7 0 0 1-14 0C5 9 8 2 12 2z" fill="COL"/><path d="M8 11l3 2 2-3 3 3" stroke="#ffe7a8" stroke-width="1.500" fill="none" stroke-linejoin="round"/>';
const bagN=k=>Math.floor((inv[k]||0)+1e-6), bagFood=()=>[...new Set(POUCH_FOOD.concat(typeof NEWG==='undefined'?[]:Object.keys(NEWG).filter(k=>NEWG[k].eat)))];
// the food you point at: eat() takes the best there is, so all other food is out of its sight for that moment
function bagEat(k){ if(!(bagN(k)>0)||!player.alive) return; const away={}; for(const f of bagFood()) if(f!==k&&inv[f]){ away[f]=inv[f]; inv[f]=0; } try{ eat(); } finally{ for(const f in away) inv[f]=away[f]; } renderRes(); }
function bagHold(k){ const i=TOOLS.indexOf(k); if(i<0||!(inv[k]>0)) return; if(player.rsb) rseStop(); player.sel=i; player.build=null; buildHotbar(); hideOverlay('bag'); requestLock(); }
function bagList(){
  const out=[], F=bagFood(), all=[...new Set(RES.concat('fish'))], head=(id,n)=>out.push(tcHead(id,n)), good=(k,o)=>out.push(tcard(Object.assign({id:'b-'+k,ic:resIc(k),n:RES_NAME[k]||k,v:bagN(k),st:'own2'},o)));
  const some=(id,n,L,f)=>{ if(L.length){ head(id,n); L.forEach(f); } };
  some('food','Food',F.filter(k=>bagN(k)>0),k=>good(k,{b:'Eat',st:'can',a:{'data-eat':k}}));
  some('mat','Materials',all.filter(k=>!F.includes(k)&&!BAG.rich.includes(k)&&bagN(k)>0),k=>good(k));
  some('rich','Riches',BAG.rich.filter(k=>bagN(k)>0),k=>good(k));
  const now=curTool(), tool=k=>k==='pickaxe'&&inv.pickaxe>=2?'ipick':k;
  some('tool','Tools',BAG.hold.concat(BAG.wear).filter(k=>inv[k]>0),k=>{ const q=tool(k), h=BAG.hold.includes(k), o={id:'b-'+k,ic:ICONS[q],n:TOOL_NAME[q]||(k==='gear'?'Climbing gear':'Paraglider'),v:1,st:'own2'}; out.push(tcard(h&&(now!==k||player.build)?Object.assign(o,{b:'Hold',st:'can',a:{'data-hold':k}}):Object.assign(o,h?{cl:'mine',x:'<span class="s">In hand</span>'}:null))); });
  some('wear','Worn',Object.keys(KIT).filter(k=>kit(k)>0),k=>{ const n=kit(k); out.push(tcard({id:'b-kit-'+k,ic:cic(KIT[k].ic),n:KIT[k].n[n-1],v:KIT[k].fx(n),s:KIT[k].w,st:'own2'})); });
  const eggs={}; for(const e of colony&&colony.eggs||[]) eggs[e]=(eggs[e]||0)+1; const E=Object.keys(eggs), S=findsMine(), Y=factions.filter(f=>f.keyHeld&&!f.fallen&&!rulesFac(f.id));
  if(E.length+S.length+Y.length){ head('rare','Rare'); for(const e of E){ const D=DRAGON_COLS[e]; if(D) out.push(tcard({id:'b-egg'+e,ic:IC(CIC.bagegg.replace('COL',D.a)),n:D.name+' egg',v:eggs[e],st:'own2'})); }
    for(const k of S) out.push(tcard({id:'b-f-'+k,ic:cic('cup'),n:FINDS[k].n,v:1,st:'own2'})); for(const f of Y) out.push(tcard({id:'b-key-'+f.id,ic:cic('key'),n:'Key of '+f.name.replace(/^The /,'the '),v:1,st:'own2'})); }
  return out; }
function renderBag(){ const el=$('bag-body'); if(!el||$('bag').hidden||!player) return; const L=bagList(), f=Math.round(player.food||0), h='<span>'+IC(CIC.satchel)+'Your bag</span><em title="Hunger">'+IC('<path d="M14 3c4 0 7 3 7 7s-3 6-6 6l-4 4-3-3 3-4c0-4 0-10 3-10z" fill="#ffb13d"/><circle cx="7" cy="20" r="2.200" fill="#fff0d6"/><circle cx="4.600" cy="17.600" r="2" fill="#fff0d6"/>')+f+'</em>';
  if(BAG.t!==h) $('bag-title').innerHTML=BAG.t=h; el.classList.toggle('none',!L.length); if(!L.length){ el.textContent='Empty'; el._tc=null; TCV.el=null; return; }
  tcDraw(el,tcFlow(el,L)); tcMark('bag'); if(!TCV.el||!el.contains(TCV.el)) tcFirst('bag'); }
$('bag-body').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||b.disabled) return; if(b.dataset.eat) bagEat(b.dataset.eat); else if(b.dataset.hold) bagHold(b.dataset.hold); });
