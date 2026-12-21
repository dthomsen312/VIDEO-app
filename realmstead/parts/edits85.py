# edits85: the first moments of play without a freeze (the owner, 20 December: "It's literally unplayable because it's so choppy
# and so laggy ... It needs to play smooth as possible"). The game's first steps were taken in the first frames of play, after the
# loading card had gone: in a new world on seed 4242 the first step took about 40 ms (each soldier's first round, the herds round
# you made), the next four 13 to 19 ms (each villager's first way to work), the first frame drew the new herds for the first time,
# and for the next 30 frames the thick grass round you was grown 5 ms a frame. Now the first five steps and the whole of the grass
# are done behind the loading card (playSettle, in startGame before prewarm, so what the steps make is drawn in its two unseen
# frames first).

r("function startGame(setup,msg){",
  """// (edits85) the game's first steps taken behind the loading card, and the thick grass round you grown whole there: each step as a
// frame takes it (the jobs' clock started as frame starts it), the grass with no limit on its time (MDW.all)
const SETTLE={n:5};
function playSettle(){
  if(!running||!player) return;
  for(let i=0;i<SETTLE.n;i++){ JOB.t0=performance.now(); JOB.te=0; JOB.end=0; update(1/60); }
  MDW.all=true; try{ meadowTick(0); } finally { MDW.all=false; }
}
function startGame(setup,msg){""")
r("cvs.focus(); beginPlay(!msg&&time<0.11); prewarm(); done();",
  "cvs.focus(); beginPlay(!msg&&time<0.11); try{ playSettle(); }catch(e){ console.error(e); } prewarm(); done();")
r("if((++q&15)===0&&performance.now()-t0>(INTRO.on?5:2)) break;",
  "if((++q&15)===0&&performance.now()-t0>(M.all?1e9:INTRO.on?5:2)) break;")
