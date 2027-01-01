// ================= what stands in a drawn house, and what its rooms are for (docs/blueprint.md, part D; the half that knows no page) =================
// A shelf of things one can put into a room: the towns' own furniture and, where they are there, the real objects of parts/props.js. Each has its shelf, its size, its price, and where it
// goes: on the floor, flat on it, on a wall, on a piece that has a top, from a beam. What a room is for follows from what stands in it; nothing is chosen from a list.
// tests/unit/planuse.test.mjs runs this with plan.js and planhand.js in node.
const PLT={ G:['sleep','sit','table','store','light','wall','floor','work','sell','study','pray','arms'], FLOOR:0, FLAT:1, WALL:2, TOP:3, BEAM:4, H:2.62, A:null,
  // name, shelf, width, depth, height, price, what it is to a room, and: t the height of its top, l where it goes, y how high it hangs
  T:{ bed:['Bed','sleep',1.11,1.95,1.0,{wood:10,fiber:8,coins:12},'bed',{t:0.62}], gbed:['Great bed','sleep',1.49,2.04,1.54,{wood:26,fiber:24,coins:120},'bed',{t:0.66}],
    bench:['Bench','sit',1.4,0.3,0.46,{wood:5,coins:3},'seat'], stool:['Stool','sit',0.43,0.44,0.48,{wood:2,coins:2},'seat',{t:0.48}], chair:['Chair','sit',0.59,0.62,1.06,{wood:4,coins:8},'seat'], settle:['Settle','sit',1.1,0.46,0.84,{wood:10,coins:16},'seat'], rocker:['Rocking chair','sit',0.7,0.83,0.99,{wood:6,coins:18},'seat'], throne:['Throne','sit',0.69,0.66,2.27,{wood:24,coins:260},'seat'],
    table:['Table','table',1.8,0.72,0.77,{wood:10,coins:10},'table',{t:0.77}], round:['Round table','table',1.1,1.1,0.79,{wood:10,coins:18},'table',{t:0.79}], hearth:['Hearth','table',1.6,0.8,2.9,{stone:12,coins:10},'cook'],
    bowl:['Bowl','table',0.19,0.19,0.07,{wood:1,coins:1},'',{l:3}], plate:['Plate','table',0.24,0.23,0.03,{clay:1,coins:1},'',{l:3}], goblet:['Goblet','table',0.1,0.1,0.18,{iron:1,coins:6},'',{l:3}], jug:['Jug','table',0.16,0.16,0.31,{clay:2,coins:2},'',{l:3}],
    chest:['Chest','store',0.81,0.44,0.53,{wood:6,iron:1,coins:12},'chest',{t:0.53}], shelves:['Shelves','store',1.3,0.42,1.95,{wood:10,coins:12},'shelf'], press:['Wardrobe','store',1.45,0.86,1.99,{wood:20,coins:60},'chest'], drawers:['Chest of drawers','store',1.2,0.58,1.21,{wood:12,coins:30},'chest',{t:1.21}], cask:['Cask on a stand','store',0.8,0.8,0.9,{wood:6,iron:2,coins:6},'cask'], barrel:['Barrel','store',0.72,0.72,0.83,{wood:5,iron:1,coins:4},'cask',{t:0.83}], crate:['Crate','store',0.53,1.17,0.46,{wood:3,coins:2},'chest',{t:0.46}], bucket:['Bucket','store',0.36,0.34,0.55,{wood:2,coins:1},''], basket:['Basket','store',0.38,0.3,0.12,{fiber:3,coins:1},'',{l:3}], crock:['Crock','store',0.65,0.5,0.37,{clay:4,coins:3},''],
    candle:['Candle','light',0.09,0.09,0.33,{fiber:1,coins:2},'light',{l:3}], lantern:['Lantern','light',0.22,0.23,0.53,{iron:2,coins:8},'light',{l:3}],
    shield:['Long shield','wall',0.54,0.13,1.39,{wood:4,iron:2,coins:16},'arms',{l:2}], rug:['Rug','floor',1.01,1.5,0.02,{fiber:14,coins:24},'',{l:1}],
    wheel:['Spinning wheel','work',0.49,1.02,0.97,{wood:10,coins:22},'spin'], anvil:['Anvil','work',0.62,0.4,0.72,{iron:14,wood:4,coins:30},'smith'], counter:['Counter','sell',2,0.6,0.95,{wood:12,coins:14},'counter',{t:0.95}],
    desk:['Writing desk','study',1.13,0.71,0.8,{wood:10,coins:24},'desk',{t:0.8}], books:['Books','study',0.19,0.16,0.24,{coins:30},'book',{l:3}] },
  // the real objects: their shelf by their group, and what they are to a room
  S:{light:'light',pray:'pray',cook:'table',eat:'table',store:'store',sit:'sit',read:'study',arms:'arms',work:'work',wall:'wall',floor:'floor'},
  R:{trestle:'table',jointstool:'seat',milkstool:'seat',grainark:'chest',cassone:'chest',guildchest:'chest',logbox:'chest',tablecab:'chest',sidebox:'chest',bookcase:'shelf',wallshelf:'shelf',firkin:'cask',washtub:'wash',widetub:'wash',songdesk:'desk',folio:'book',openbook:'book',globe:'book',astrolabe:'book',rood:'altar',altarfront:'altar',altarpiece:'altar',font:'altar',armstand:'arms',harness:'arms',sallet:'arms',closehelm:'arms',flangemace:'arms',halberd:'arms',roundshield:'arms',weights:'sell',bellows:'smith',firepit:''},
  // (what small things may stand on; the rest of the real objects have no top one would use)
  TT:{trestle:0.778,grainark:0.821,cassone:0.528,guildchest:0.352,tablecab:0.863,sidebox:0.646,jointstool:0.5,logbox:0.348,firkin:0.319},
  N:{ bed:'Bedroom', dorm:'Sleeping hall', kitchen:'Kitchen', hall:'Hall', dine:'Dining room', tavern:'Tavern', shop:'Shop', smith:'Smithy', spin:'Spinning room', work:'Workshop', store:'Store room', strong:'Strongroom', study:'Study', pray:'Chapel', arms:'Armoury', wash:'Wash house', sit:'Parlour' } };
// every thing there is: id -> {k, n, g, w, d, h, c, r, l, y, t}. A hanging taller than a storey is hung smaller (q)
function pltAll(){ if(PLT.A) return PLT.A; const A=PLT.A=new Map(), add=(k,n,g,w,d,h,c,r,o)=>{ const l=o.l||0, q=l===2&&h>2.2?2.2/h:1; w*=q; h*=q; A.set(k,{k,n,g,w,d,h,c,r:r||'',l,q,t:o.t||0,y:l===2?o.y!==undefined?o.y:h>1.5?Math.max(0.22,PLT.H-0.12-h):Math.max(0.9,1.62-h/2):l===4?PLT.H-h:0}); };
  for(const k in PLT.T){ const [n,g,w,d,h,c,r,o]=PLT.T[k]; add(k,n,g,w,d,h,c,r,o||{}); }
  if(typeof PROPS!=='undefined') for(const k in PROPS){ const P=PROPS[k], g=PLT.S[P.group]; if(!g||P.on==='yard'||P.h>PLT.H) continue; add(k,P.name,g,P.w,P.d,P.h,P.cost,PLT.R[k]!==undefined?PLT.R[k]:P.light?'light':P.does==='pray'?'altar':'',{l:P.on==='wall'?2:P.on==='top'?3:P.on==='beam'?4:P.h<0.03?1:0,t:PLT.TT[k]}); }
  return A; }
const pltOf=k=>pltAll().get(k)||null, pltShelf=g=>[...pltAll().values()].filter(t=>t.g===g);
// what the hand asks (planhand.js): [wide, deep, where it goes, tall, how high it hangs, its top]
const pltSize=k=>{ const t=pltOf(k); return t?[t.w,t.d,t.l,t.h,t.y,t.t]:[1,0.6,0,0.6,0,0]; };
// ---- what the rooms are for ---- a Map: room -> [use, its name], for the rooms in which something tells
function pltUse(p){ const W=plnWork(p), G=plnShape(p), M=new Map(); for(const r of W.rooms){ const N={}, kinds=new Set(); let bed=0; for(const f of p.f){ if(f[0]!==r.s||plhId(G.M[f[0]],f[2]*0.25,f[3]*0.25)!==r.id) continue; const t=pltOf(f[1]); if(!t) continue; kinds.add(f[1]); if(t.r) N[t.r]=(N[t.r]||0)+1; if(t.r==='bed') bed+=f[1]==='gbed'?2:1; }
    const n=k=>N[k]||0, seats=n('seat'), street=W.walls.some(w=>w.s===r.s&&w.out&&(w.a===r.id||w.b===r.id)&&w.open.some(o=>PLN.WAY.includes(o.kind))), iron=(p.s[r.s].m[r.id]||p.m)==='iron';
    const u=n('altar')&&(seats>=2||n('altar')>1)?'pray':n('counter')&&n('cask')&&n('table')>=2&&seats>=2?'tavern':n('counter')&&(n('shelf')||n('sell')||n('chest'))&&street&&!r.s?'shop':iron&&n('chest')?'strong':bed>=4?'dorm':bed?'bed':n('smith')?'smith':n('cook')&&n('table')?'kitchen':n('table')&&seats>=2?(r.area>=16?'hall':'dine'):n('spin')?'spin':n('desk')&&(n('book')||n('shelf'))?'study':n('arms')>=2?'arms':n('wash')?'wash':n('chest')+n('shelf')+n('cask')>=2?'store':n('cook')&&seats?'hall':seats>=2?'sit':'';
    if(u) M.set(r.s+'.'+r.id,[u,PLT.N[u],bed]); } return M; }
// how many sleep in it
const pltBeds=p=>p.f.reduce((n,f)=>n+(f[1]==='gbed'?2:(pltOf(f[1])||{}).r==='bed'?1:0),0);
// what all that stands in it costs (but for hearths: with their chimneys they are in the house's own sum, plnWork)
function pltCost(p){ const c={}; for(const f of p.f){ const t=f[1]==='hearth'||f[1]==='oven'?null:pltOf(f[1]); if(t) for(const k in t.c) c[k]=(c[k]||0)+t.c[k]; } return c; }
// two prices in one
const pltSum=(a,b)=>{ const c=Object.assign({},a); for(const k in b) c[k]=(c[k]||0)+b[k]; return c; };
