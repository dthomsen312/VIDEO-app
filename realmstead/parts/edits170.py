# (29 Dec) The owner, playing build 169: their laptop's reports (an Apple M1) showed the picture at its smallest size from the first second to the last, 800x451 dots
# stretched over a screen of 2880x1624, with every frame on time and the game at work for 5 ms of 16.7. "You're using a lot of credits, but I don't see the quality of
# the game going through the roof with every prompt update": whatever is made finer arrives blurred there. Two faults, both in how the picture's size was chosen:
# - the card's own clock (edits167) was believed. An Apple card slows down when it has little to do, just enough to be done in time, so it tells 15 to 18 ms at any
#   size. That was read as a card at its limit;
# - behind the loading card each size was timed one picture at a time, each waited for, the page's work and the card's added up. In play they work side by side.

# 1. What decides the size is whether the screen had its pictures in time. The card's clock only speeds up what is plain: far under its time, the next size at once and a
# late frame not the picture's; over it while frames come late, down at one go to the size it tells of
upto("function qualClock(dt){","  if(Q.kept!==Q.lvl&&Q.clock-Math.max(Q.upAt,Q.downAt)>30) qualKeep(); }\n","")
r("slow:0,easy:0,was:0,chk:0,fail:0,block:0,wait:12,upAt:-1e9,","slow:0,easy:0,was:0,chk:0,fail:0,block:0,wait:6,un:-1,um:0,odd:0,tri:0,ft:0,ups:0,uf:0,sn:0,sm:0,st:0,tt:0,p0:0,upAt:-1e9,")
r("""// what a picture would take at size l, by what it takes at this one: a tenth of it is the same at any size
""","""// what a picture would take at size l, by what it takes at this one: a tenth of it is the same at any size (edits170: only a card at full speed tells the truth here)
""")
upto("  // (edits167) the card's own clock, where there is one, tells all the size needs to know","  if(!QUAL.chk&&QUAL.kept!==QUAL.lvl&&QUAL.clock-Math.max(QUAL.upAt,QUAL.downAt)>30) qualKeep();\n","""  // (v124) nor do a world's first seconds: roads and towns are still being built and every frame runs slow, whatever the drawing size (six, where the card tells its time)
  const Q=QUAL, N=Q.steps.length-1, told=CLK.on&&CLK.seen>5, G=told?CLK.ms:0;
  if(Q.clock<(told?6:12)){ Q.clock+=dt; Q.ema=lerp(Q.ema,m,0.05); return; }
  Q.clock+=dt; if(Q.block>0) Q.block-=dt;
  const miss=ms>22; Q.late+=((miss?1:0)-Q.late)/120;   // (edits66) frames the screen showed late
  // (edits141) a late frame whose own work (not the drawing's wait for the card) took longer than a sixtieth, and whose length that explains, says nothing about the
  // picture; (edits170) nor does one that came while the card tells of time to spare. Every frame on time says that the card was on time too
  const V=1000/60, w=own-Math.max(0,pic-Q.picMax)+Q.over, work=w>V&&ms<=Math.ceil(w/V)*V+6, spare=G>0&&G<10;
  if(miss) work?Q.nw++:Q.np++;
  if(spare){ Q.odd+=((miss&&!work?1:0)-Q.odd)/120; if(Q.odd>0.25){ CLK.on=false; Q.odd=0; } }   // (edits170) one frame in four late for no reason told: that clock tells nonsense
  if(!miss||!work&&!spare){ Q.ema=lerp(Q.ema,m,long?0.25:0.05); Q.mr+=((miss?1:0)-Q.mr)/120; Q.tn++; Q.tt+=m; if(miss) Q.tm++;
    // (edits46) under about 45 frames a second is slow; (edits170) and so is one frame in forty late, for two seconds (for one, where the card says it is at its limit)
    Q.slow=Q.ema>22||Q.mr>0.025?Q.slow+dt*(G>13.5?2:1):0; if(Q.slow){ Q.sn++; Q.st+=m; if(miss) Q.sm++; } else Q.sn=Q.sm=Q.st=0; if(Q.un>=0){ Q.un++; if(miss) Q.um+=Q.un>30?1:0.2; } }
  Q.easy=Q.ema<18&&Q.mr<0.01?Q.easy+dt:0; Q.tri+=((POST.tri||0)-Q.tri)/60;
  // (edits170) a step up is on trial for 240 frames: with the fourth late one the picture goes back (the first thirty, in which a card gets up to speed, count a
  // fifth). That size is tried again after three quarters of a minute, then after twice as long each time; after three quarters of one again where the view is a good
  // deal lighter than it was then
  if(Q.un>=0){
    if(Q.um>=4){ Q.wait=clamp(Q.wait*2,45,300); Q.ft=Q.tri; Q.downAt=Q.clock; Q.un=-1; Q.uf++; Q.lvl++; Q.slow=Q.easy=0; applyQuality(); return; }
    if(Q.un<270&&Q.clock-Q.upAt<20) return; Q.un=-1; }
  if(Q.wait>45&&Q.wait<=300&&Q.tri<Q.ft*0.75) Q.wait=45;
  const low=Q.base>=0&&Q.mr<0.25?Math.min(N,Q.base+2):N;   // (edits141) the smallest size to try
  if(Q.chk){   // a step down is on trial for four seconds (edits141: twelve while most frames say nothing about the picture)
    Q.ta++; const few=Q.tn<40&&Q.tn<Q.ta*0.5, T=Q.clock-Q.downAt, p=Q.tm/Math.max(1,Q.tn), a=Q.tt/Math.max(1,Q.tn);
    if(T<(few?12:4)) return;
    // (edits170) did it help? Half as many late frames as in the slow seconds before it, or the mean frame shorter by a seventh: yes. If not that plain, six seconds more
    // tell: a quarter fewer, or a fourteenth shorter (judged by the last few frames alone, luck now and then kept a smaller picture that helped nothing)
    if(few||!(p<Q.p0*0.5||a<Q.was*0.86||Q.tm<2)){
      // (edits141) a screen shows a picture every sixtieth: with most frames late a step can save 5 ms and show nothing for it, so up
      // to two more are tried before the sharpness comes back
      if(!few&&p>0.5&&Q.jump<3&&Q.lvl<low){ Q.jump++; Q.lvl++; Q.chk=1; Q.tn=Q.tm=Q.ta=Q.tt=0; Q.downAt=Q.clock; applyQuality(); return; }
      if(!few&&T<10) return;
      if(few||!(p<Q.p0*0.75||a<Q.was*0.93)){ Q.chk=0; Q.lvl-=Q.jump; Q.fail++; Q.block=Math.min(1800,90*Math.pow(2,Q.fail-1)); Q.slow=0; applyQuality(); return; } }
    Q.chk=0; Q.fail=0; qualKeep();
  }
  if(Q.slow>=2&&Q.lvl<low&&Q.block<=0){
    // it had not long stepped up: that is tried less often. (edits46) Two steps at once under about 22 frames a second; (edits170) as many as it takes, where the card tells
    Q.wait=Q.clock-Q.upAt<60?clamp(Q.wait*2,45,300):Math.max(Q.wait,20); let l=Math.min(low,Q.lvl+(G<=13.5&&Q.ema>45?2:1)); if(G>13.5) while(l<low&&clkAt(l)>14.5) l++;
    Q.jump=l-Q.lvl; if(Q.jump>1) Q.wait=6; Q.ft=Q.tri;
    Q.was=Q.st/Math.max(1,Q.sn); Q.p0=Q.sm/Math.max(1,Q.sn); Q.tn=Q.tm=Q.ta=Q.tt=0; Q.chk=1; Q.downAt=Q.clock; Q.lvl=l; Q.slow=0; applyQuality(); }
  else if(Q.lvl>0&&Q.easy>=(G>0&&clkAt(Q.lvl-1)<10.5?2:Q.wait)){ Q.upAt=Q.clock; Q.un=Q.um=0; Q.ups++; Q.lvl--; Q.easy=0; applyQuality(); }
  // (edits46) a level held for half a minute is remembered for the next visit (and one that passed its trial at once); (edits170) one sharper than the size the card was
  // timed at shows that it was timed too low
  if(!Q.chk&&Q.clock-Math.max(Q.upAt,Q.downAt)>30){ if(Q.lvl<Q.base){ Q.base=Q.lvl; Q.kept=-1; } if(Q.kept!==Q.lvl) qualKeep(); }
""")

# 2. Behind the loading card a picture is timed as play draws it: one, then several one after another without a wait between them; what each more of them took
upto("function qualMeasure(){ const gl=renderer.getContext(), d=[];","  return (d[1]+d[2])/2; }\n","""function qualMeasure(){ const gl=renderer.getContext(), run=n=>{ const t=performance.now(); for(let i=0;i<n;i++){ renderer.shadowMap.needsUpdate=!(i&1); renderFrame(RFA.dl,RFA.dusk); } qualSync(gl); return performance.now()-t; };
  const a=run(1); if(a>QUAL.benchSlow) return a;   // far over the aim however it is timed
  const b=run(1), n=b>40?2:b>20?4:6; return (run(1+n)-b)/n; }
""")
r("""// three times, the shadow picture with each as in play, each waited for (`qualSync`: a pixel read back, for the graphics
// card's work is done only when its result is read; `gl.finish` waits for nothing in Chrome), the last two taken; if that is
""","""// once, once more and then several times on end, the shadow picture with every second one as in play, waited for at the end of each
// (`qualSync`: a pixel read back, for the graphics card's work is done only when its result is read; `gl.finish` waits for nothing in
// Chrome); a picture's time is what each more of them took (edits170: waited for one by one, a laptop that draws in 9 ms was timed at 15); if that is
""")

# 3. A new key: every machine is timed afresh (the old one holds sizes sunk by the two faults)
r("localStorage.setItem('realmstead.qual3',QUAL.lvl+','+QUAL.base)","localStorage.setItem('realmstead.qual4',QUAL.lvl+','+QUAL.base)")
r("try{ v=localStorage.getItem('realmstead.qual3'); }catch(e){} if(v!==null) return;","try{ v=localStorage.getItem('realmstead.qual4'); }catch(e){} if(v!==null) return;")
r("try{ localStorage.removeItem('realmstead.qual'); const v=(localStorage.getItem('realmstead.qual3')||'')","try{ for(const k of ['','2','3']) localStorage.removeItem('realmstead.qual'+k); const v=(localStorage.getItem('realmstead.qual4')||'')")

# 4. The reports tell of it: the steps up tried and taken back since the last one, the wait before the next, and what each size timed behind the loading card took; and
# where the card's time over what is laid over the scene goes: one timed picture in five is timed part by part (water, glow, air, film, gathering, showing)
r(".map(v=>Math.round(v*10)/10):0,seg};",".map(v=>Math.round(v*10)/10):0,pa:CLK.on&&CLK.pa?CLK.pa.map(v=>Math.round(v*10)/10):0,ups:[QUAL.ups,QUAL.uf,Math.round(QUAL.wait)],bm:QUAL.bench?QUAL.bench.ms:0,seg};")
r("ms:0,avg:0,sh:0,ma:0,af:0,cur:null};","ms:0,avg:0,sh:0,ma:0,af:0,cur:null,pa:null,fn:0};\nfunction clkFi(k){ if(CLK.f&&CLK.f.fine) clkTo(k); }")
r("C.f={q:[],lvl:QUAL.lvl,n:0}; clkTo('ma'); }","C.f={q:[],lvl:QUAL.lvl,n:0,fine:++C.fn%5===0}; clkTo('ma'); }")
r("for(const [k,q] of f.q){ if(!bad) o[k]+=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;","for(const [k,q] of f.q){ if(!bad) o[k]=(o[k]||0)+gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;")
r("  if(!bad&&f.lvl===QUAL.lvl) clkTake(o.ma,o.af,sh?o.sh:undefined); }","  if(bad||f.lvl!==QUAL.lvl) return; if(f.fine){ const w=C.pa&&C.paL===f.lvl?0.3:1, P=C.pa||[0,0,0,0,0,0]; C.pa=['w','b','a','f','t','s'].map((k,i)=>P[i]+((o[k]||0)-P[i])*w); C.paL=f.lvl; return; }\n  clkTake(o.ma,o.af,sh?o.sh:undefined); }")
r("renderer.render(scene,camera); if(CLK.f) clkTo('af'); POST.dc=","renderer.render(scene,camera); if(CLK.f) clkTo(CLK.f.fine?'w':'af'); POST.dc=")
r("  const ao=taa&&QUAL.lvl<3; SEE.shade.value=ao?0.33:1;","  clkFi('b'); const ao=taa&&QUAL.lvl<3; SEE.shade.value=ao?0.33:1;")
r("  airPass(col,bl,dl,rk);\n","  clkFi('a'); airPass(col,bl,dl,rk); clkFi('f');\n")
r("  fxPass(postFinal,POST.ldr); { const T=fxTAA.uniforms;","  fxPass(postFinal,POST.ldr); clkFi('t'); { const T=fxTAA.uniforms;")
r("  fxShow.uniforms.t.value=POST.h0.texture;","  clkFi('s'); fxShow.uniforms.t.value=POST.h0.texture;")
r("  QUAL.nw=QUAL.np=0;","  QUAL.nw=QUAL.np=QUAL.ups=QUAL.uf=0;")
