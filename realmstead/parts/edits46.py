# edits46: smooth on any machine (the owner, 20 December: "It's literally unplayable because it's so choppy and so laggy
# ... It needs to play smooth as possible"). The game's own drawing-size steps (`QUAL`) went only to 0.55 of full
# sharpness, stepped down only under about 31 frames a second, never at all on a machine drawing a frame in over a quarter
# of a second (every such frame was taken for a one-off), and began each visit at full size again. Now:
# - three more steps (0.47, 0.4 and 0.33 of full sharpness), and on the way down the costly passes go: the distance blur
#   and the sun's rays from the fifth step, the bloom from the sixth, a shadow picture of 512 and drawn every third frame
#   at the last; from the fourth step the history pass (a copy once TAA and the shade are off) is not drawn at all;
# - slow is under about 45 frames a second (an average frame over 22 ms), easy is about a full 60 (under 18 ms);
# - frames over a quarter of a second count when they keep coming (from the sixth in a row), and under about 22 frames a
#   second it steps down two at a time;
# - the level a machine settles at is remembered (`realmstead.qual`) and the next visit starts there; a machine with room
#   to spare still climbs back a step every 12 s of easy frames.
r("""const QUAL={ema:16,lvl:0,steps:[[1,4096],[0.85,2048],[0.7,2048],[0.55,1024]],slow:0,easy:0,was:0,chk:0,fail:0,block:0,wait:12,upAt:-1e9,downAt:0,clock:0};""",
  """const QUAL={ema:16,lvl:0,steps:[[1,4096],[0.85,2048],[0.7,2048],[0.55,1024],[0.47,1024],[0.4,1024],[0.33,512]],slow:0,easy:0,was:0,chk:0,fail:0,block:0,wait:12,upAt:-1e9,downAt:0,clock:0,jump:1,longN:0,kept:-1};""")
cut("""function qualityTick(ms){""", """let last=performance.now(), mapFrameN=0;""", """function qualityTick(ms){
  if(!running||document.hidden) return;
  if(!$('mapview').hidden){ QUAL.slow=QUAL.easy=0; QUAL.longN=0; return; }
  // a single long frame (loading, a tab left and come back to) says nothing about the machine; (edits46) frames that keep
  // coming slow do: from the sixth frame over a quarter of a second in a row, each counts (a machine drawing four frames a
  // second or fewer was never stepped down at all)
  const long=ms>250; QUAL.longN=long?QUAL.longN+1:0;
  if(long&&QUAL.longN<6){ QUAL.slow=QUAL.easy=0; return; }
  const dt=Math.min(ms,1000)/1000, m=long?Math.min(ms,1000):Math.min(ms,100);
  // (v124) nor do a world's first twelve seconds: roads and towns are still being built and every frame runs slow, whatever the drawing size
  if(QUAL.clock<12){ QUAL.clock+=dt; QUAL.ema=lerp(QUAL.ema,m,0.05); return; }
  QUAL.ema=lerp(QUAL.ema,m,long?0.25:0.05); QUAL.clock+=dt; if(QUAL.block>0) QUAL.block-=dt;
  // (edits46) under about 45 frames a second is slow (it was 31); about a full 60 is easy (it was 50)
  QUAL.slow=QUAL.ema>22?QUAL.slow+dt:0; QUAL.easy=QUAL.ema<18?QUAL.easy+dt:0;
  if(QUAL.chk){   // a step down is on trial for four seconds
    if(QUAL.clock-QUAL.downAt<4) return;
    QUAL.chk=0;
    if(QUAL.ema>QUAL.was*0.9){ QUAL.lvl-=QUAL.jump; QUAL.fail++; QUAL.block=Math.min(600,60*Math.pow(2,QUAL.fail-1)); QUAL.slow=0; applyQuality(); return; }
    QUAL.fail=0; qualKeep();
  }
  if(QUAL.slow>=2&&QUAL.lvl<QUAL.steps.length-1&&QUAL.block<=0){
    if(QUAL.clock-QUAL.upAt<15) QUAL.wait=Math.min(300,QUAL.wait*2);   // it had only just stepped up: try that less often
    QUAL.jump=Math.min(QUAL.ema>45?2:1,QUAL.steps.length-1-QUAL.lvl);   // (edits46) under about 22 frames a second, two steps at once
    QUAL.was=QUAL.ema; QUAL.chk=1; QUAL.downAt=QUAL.clock; QUAL.lvl+=QUAL.jump; QUAL.slow=0; applyQuality(); }
  else if(QUAL.easy>=QUAL.wait&&QUAL.lvl>0){ QUAL.lvl--; QUAL.easy=0; QUAL.upAt=QUAL.clock; applyQuality(); }
  else if(QUAL.lvl===0&&QUAL.easy>90) QUAL.wait=12;
  // (edits46) a level held for half a minute is remembered for the next visit (and one that passed its trial at once)
  if(!QUAL.chk&&QUAL.kept!==QUAL.lvl&&QUAL.clock-Math.max(QUAL.upAt,QUAL.downAt)>30) qualKeep();
}
function qualKeep(){ QUAL.kept=QUAL.lvl; try{ localStorage.setItem('realmstead.qual',String(QUAL.lvl)); }catch(e){} }
try{ const v=+localStorage.getItem('realmstead.qual'); if(v>0&&v<QUAL.steps.length){ QUAL.lvl=v|0; QUAL.kept=QUAL.lvl; applyQuality(); } }catch(e){}
""")
# the drawing passes by level (counted from 0): no history pass once TAA and the shade are both off (from 3; it was a
# full-size copy), no distance blur or sun's rays from 4, no bloom from 5
r("""  { const U=fxTAA.uniforms; U.t.value=src.texture; U.h.value=POST.h0.texture;""",
  """  const hist=taa||ao; if(!hist) POST.reset=true;
  if(hist){ const U=fxTAA.uniforms; U.t.value=src.texture; U.h.value=POST.h0.texture;""")
r("""  let t=POST.h0; for(let i=0;i<6;i++){""", """  const col=hist?POST.h0:src, bl=QUAL.lvl<5; let t=col; if(bl) for(let i=0;i<6;i++){""")
r("""  for(let i=4;i>=0;i--){ fxUp.uniforms.t.value=POST.dn[i].texture;""", """  if(bl) for(let i=4;i>=0;i--){ fxUp.uniforms.t.value=POST.dn[i].texture;""")
r("""U.tColor.value=POST.h0.texture; U.tBloom.value=POST.up[0].texture;""", """U.tColor.value=col.texture; U.tBloom.value=POST.up[0].texture;""")
r("""U.dof.value=L.dof===undefined?1:L.dof;""", """U.dof.value=QUAL.lvl>=4?0:L.dof===undefined?1:L.dof;""")
r("""U.bloom.value=L.bloom*lerp(1.5,1,dl)*(1+dusk*0.4);""", """U.bloom.value=bl?L.bloom*lerp(1.5,1,dl)*(1+dusk*0.4):0;""")
r("""*(1-smooth(1,1.4,Math.max(Math.abs(_sunP.x),Math.abs(_sunP.y)))):0;
  fxPass(postFinal,null);""", """*(1-smooth(1,1.4,Math.max(Math.abs(_sunP.x),Math.abs(_sunP.y)))):0;
  if(QUAL.lvl>=4) U.sunVis.value=0;
  fxPass(postFinal,null);""")
# the shadow picture every third frame at the last step (every second frame before)
r("""const shFrame=((SHADOW_N++)&1)===0||!running;""", """const shFrame=(QUAL.lvl>=6?(SHADOW_N++)%3:(SHADOW_N++)&1)===0||!running;""")
# the grass and the far trees thinner on the small steps
r("""U.uK.value=QUAL.lvl>=2?0.45:QUAL.lvl===1?0.72:1;""", """U.uK.value=QUAL.lvl>=5?0.25:QUAL.lvl>=4?0.33:QUAL.lvl>=2?0.45:QUAL.lvl===1?0.72:1;""")
r("""const q=QUAL.lvl>=2?0.6:QUAL.lvl===1?0.8:1,""", """const q=QUAL.lvl>=4?0.5:QUAL.lvl>=2?0.6:QUAL.lvl===1?0.8:1,""")
r("""window.realmstead={""", """window.realmstead={applyQuality,""")
