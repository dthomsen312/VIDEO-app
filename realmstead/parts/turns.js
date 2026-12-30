// ---- (edits208) the clock's work, a step a frame ----
// Every 24 seconds of play each realm feeds its people and fires, builds, trades and marches; each morning some of them rise and found
// new towns. All of it was done in the one frame the clock struck in: 60 to 200 ms. Now each piece is a step (TURN.q), one a frame at
// least and more while there is time for it, and what a step sets going (a hut to put up, a town to lay out) is a step of its own
// after it (turnSoon). Called by themselves, econTick() and dailyTick(day) do all of it at once, as before.
// (a step that gives 1 waits, for another town to be laid out: it goes behind the others, and the rest comes in the next frame)
const TURN={q:[],on:false,ms:1.5};
function turnSoon(f){ if(TURN.on) TURN.q.push(f); else if(typeof f==='function') f(); else while(!f.next().done); }
function turnTick(){ const Q=TURN.q; if(!Q.length){ if(SAVEJ&&SAVEJ.next().done) SAVEJ=null; return; } const t0=performance.now(), ms=window.__noDraw?0:TURN.ms; TURN.on=true;
  try{ do{ const J=Q[0]; if(typeof J==='function'){ Q.shift(); J(); } else { const r=J.next(); if(r.done) Q.shift(); else if(r.value===1){ if(Q.length>1) Q.push(Q.shift()); break; } } } while(Q.length&&performance.now()-t0<ms); } finally{ TURN.on=false; } }
// what is left of it, at once: before the world is saved, and should ever too much of it lie waiting
function turnAll(){ const Q=TURN.q; while(Q.length){ const J=Q.shift(); if(typeof J==='function') J(); else while(!J.next().done); } }
function turnEcon(){ TURN.q.push(lowrLook,...factions.map(f=>()=>econTick([f])),pastureTick,tyTick); }
function turnDay(day){ TURN.q.push(courtDay,contentDay,fiefDay,()=>farDay(day),()=>raidDay(day)); if(GEN>=9&&!net.guest()) TURN.q.push(lowrLook,...factions.map(f=>()=>realmsGrow(day,[f]))); TURN.q.push(powerDay,()=>dayTurn(day)); }
// the save every two minutes, over three frames, once the clock's work is done: what is saved is taken down in the first of them
let SAVEJ=null;
function saveSoon(id){ if(!player||!running||botOn||SAVEJ) return; SAVEJ=(function*(){ yield; const seed=SEED, d=serialize(); yield; const s=JSON.stringify(d); yield; if(running&&SEED===seed) writeSlot(id,JSON.parse(s)); })(); }
// what a town has before it is laid out: a realm's new one stands as bare ground for the moment it takes to plan it
const CITY0=()=>({_tav:false,decor:[],outsk:[],houses:[],foot:[],stalls:[],well:null,chapel:null,smithy:null,segs:[],wtowers:[],arches:[],gates:[],guardPosts:[],nodes:[],cols:[],gateOut:[],southIn:undefined,ramps:[],stations:null,lads:[]});
