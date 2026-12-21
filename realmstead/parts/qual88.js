// (edits88) The drawing size a first visit starts at (the owner, 20 December: "It's literally unplayable because it's so
// choppy and so laggy"; friends join by link, each of them on a first visit). The steps above began a first visit at full
// size, left a world's first 12 s alone and then stepped down a step or two every six seconds or so: on a laptop whose
// graphics take 60 ms over a full-size picture, the first half minute of play came at about 15 frames a second. With no level
// remembered, the opening's picture is now timed behind the loading card (`qualStart`, from `prewarm`): drawn at full size
// three times, the shadow picture with each as in play, each waited for (`qualSync`: a pixel read back, for the graphics
// card's work is done only when its result is read; `gl.finish` waits for nothing in Chrome), the last two taken; if that is
// over 13 ms, the sharpest step whose picture takes at most 13 ms is looked for by halves (three more sizes at most), and play
// begins there. A picture over 150 ms is taken at its first drawing, and past 1.5 s of timing the search stops at the
// smallest size still in question (software graphics: about 2 s a full-size picture). The steps go on from there as before
// (a level held 30 s is remembered, and the next visit starts there untimed). `QUAL.bench` keeps what was timed.
QUAL.benchT=13; QUAL.benchSlow=150; QUAL.benchMax=1500;
const QUAL_PX=new Uint8Array(4);
function qualSync(gl){ renderer.setRenderTarget(null); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,QUAL_PX); }
function qualMeasure(){ const gl=renderer.getContext(), d=[];
  for(let i=0;i<3;i++){ renderer.shadowMap.needsUpdate=true; const t=performance.now(); renderFrame(RFA.dl,RFA.dusk); qualSync(gl); d.push(performance.now()-t);
    if(i===0&&d[0]>QUAL.benchSlow) return d[0]; }   // far over the aim however it is timed
  return (d[1]+d[2])/2; }
function qualBench(meas){ const t00=performance.now(); if(!meas){ meas=qualMeasure; qualSync(renderer.getContext()); }   // what was drawn before, done first
  const T=QUAL.benchT, ms={}, t1=performance.now();
  const at=l=>{ QUAL.lvl=l; applyQuality(); return ms[l]=+meas(l).toFixed(2); };
  const t0=at(0); let best=0, cut=false;
  if(t0>T){ let lo=1, hi=QUAL.steps.length-1; best=hi;
    while(lo<=hi){ if(performance.now()-t1>QUAL.benchMax){ cut=true; break; }
      const mid=(lo+hi)>>1; if(at(mid)<=T){ best=mid; hi=mid-1; } else lo=mid+1; } }
  if(QUAL.lvl!==best){ QUAL.lvl=best; applyQuality(); }
  QUAL.bench={t0,ms,lvl:best,cut,drain:+(t1-t00).toFixed(1),took:+(performance.now()-t1).toFixed(1)}; return best; }
function qualStart(){ if(window.__noBench||QUAL.bench) return;
  let v=null; try{ v=localStorage.getItem('realmstead.qual'); }catch(e){} if(v!==null) return;
  try{ qualBench(); }catch(e){ console.error(e); } }
