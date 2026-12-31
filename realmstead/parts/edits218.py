# (edits218) A browser that shows only thirty pictures a second. The owner's reports of 31 December (02:03 to 02:13, version 212): 900 frames in every half minute, each 33.3 ms, the quickest 32.2 and
# the longest 34, with the game's own work at 8 to 12 ms. So it goes with a battery saver (Chrome's comes on by itself off the charger or when the battery is low; so does Low Power Mode). The chooser
# of the picture's size took it for a card that is too slow: it put the card's clock away as one that tells nonsense and drew ten minutes at the second smallest size, for nothing.
# How such a browser is told from a slow card: by drawing nothing. After a second of frames that all take two sixtieths, the game's own work being short, the picture is left standing for two or
# three frames: with nothing to draw a card keeps up with anything, so pictures that are asked for every thirtieth even then are the browser's doing. `QUAL.V` is the time between two pictures, a
# sixtieth or a thirtieth of a second, and all that was judged by the sixtieth is judged by it.
r("  sl:{s:0,a:0,n:0,k:0,t:0},S:[],un:-1,","  sl:{s:0,a:0,n:0,k:0,t:0},V:1000/60,hush:0,hn:0,hc:0,tw:0,pw:0,pbAt:0,pb:0,pn:0,l2:0,l60:0,top:0,fa:0,sk:0,st:0,vt:0,said:0,asks:0,S:[],un:-1,")
r("function qualityTick(ms,own=0,pic=0){","""// (edits218) V: the time between two pictures as this browser shows them; hush: nothing is drawn while the question is put (hn frames of it, hc of them slow all the same); tw: frames on end that
// took two sixtieths; l2: the size as they began; l60: the size for sixty a second, while it shows thirty; top: the largest size then; fa: quick frames seen since; pbAt: when it may be asked
// again, pb and pn: how often the answer was the card, the browser
const qualK=()=>QUAL.V*0.06;
function qualBeatSet(V){ const Q=QUAL, s=Q.sl, was=Q.V; Q.V=V; Q.hush=Q.tw=Q.pw=Q.fa=Q.vt=0; if(Math.abs(V-was)<1) return; const slow=V>20;
  if(slow){ Q.l60=Math.min(Q.lvl,Q.l2); Q.top=Math.max(0,(Q.base>=0?Math.min(Q.l60,Q.base):Q.l60)-1); } else Q.top=0;
  // what was learned at the other beat says nothing at this one; the card's clock had told the truth
  Q.okG=Q.odd=Q.easy=Q.chk=Q.fail=Q.block=0; Q.un=-1; Q.wait=6; Q.no=[]; Q.S.length=0; s.s=s.a=s.n=s.k=s.t=0; if(CLK.e) CLK.on=true; CLK.m.length=CLK.s.length=0; CLK.ms=0; Q.pbAt=Q.clock+30; Q.pn=0; if(slow) Q.pb=0; Q.tr+=slow?'<30>':'<60>';
  const l=slow?Q.l60:Math.max(Q.lvl,Q.l60); if(l!==Q.lvl) qualSet(l); }
// has the view stood still for a while? (then nobody sees that the picture did)
function qualStill(dt){ const Q=QUAL, p=player||cam, k=cam.yaw*7+cam.pitch*13+(p.x||0)+(p.z||0)*3; if(Math.abs(k-Q.sk)>2e-3){ Q.sk=k; Q.st=0; } else Q.st+=dt; return Q.st>0.35; }
// once a frame, before all else: true while the question is put
function qualBeat(ms,own){ const Q=QUAL, dt=Math.min(ms,250)/1000, still=qualStill(dt);
  if(Q.hush){ if(++Q.hn>1){   // (the first may still wait for the picture before it)
      if(ms<27){ const back=Q.V>20; Q.hush=Q.tw=0; Q.pb=Math.min(Q.pb+1,5); Q.pbAt=Q.clock+15*2**Q.pb; if(back) qualBeatSet(1000/60); return true; }
      if(own<14.5&&ms<60) Q.hc++; if(Q.hc>1){ Q.hush=0; Q.pbAt=Q.clock+Math.min(120,30*2**Q.pn++); if(Q.V<20) qualBeatSet(1000/30); return true; } }
    if(Q.hn>6){ Q.hush=0; Q.pbAt=Q.clock+5; Q.tw=0; } return true; }
  if(Q.V<20){ if(ms<=29) Q.tw=Q.pw=0; else if(ms<38&&own<14.5&&!Q.tw++) Q.l2=Q.lvl;
    if(Q.tw>29&&Q.clock>=Q.pbAt){ Q.pw+=dt; if(still||Q.pw>1.2){ Q.hush=1; Q.hn=Q.hc=0; Q.pw=0; } } return false; }
  // shown thirty: two quick frames within two seconds and it is over; with nothing quick to be seen (a picture made for thirty may take that long) it is asked again now and then
  Q.vt+=dt; Q.fa=Math.max(0,Q.fa-dt*0.5); if(ms<27&&(Q.fa+=1)>1.2){ qualBeatSet(1000/60); return false; }
  if(Q.vt>12&&!Q.said){ Q.said=1; note(BEAT_SAY); }
  if(Q.clock>=Q.pbAt&&(still||Q.clock>Q.pbAt+60)){ Q.hush=1; Q.hn=Q.hc=0; } return false; }
// the charger in or out, or back from another page (the browser's own settings): asked at once
const qualAsk=()=>{ if(!document.hidden) QUAL.pbAt=Math.min(QUAL.pbAt,QUAL.clock-58); };
document.addEventListener('visibilitychange',qualAsk); window.addEventListener('focus',qualAsk);
try{ if(navigator.getBattery) navigator.getBattery().then(b=>b.addEventListener('chargingchange',qualAsk)).catch(()=>{}); }catch(e){}
const BEAT_SAY='Battery saver? Your browser shows only 30 pictures a second';
function pauseBeat(){ const e=$('beat'); e.hidden=QUAL.V<20; e.textContent=BEAT_SAY; }
function qualityTick(ms,own=0,pic=0){""")
r("const qualFit=()=>clamp(QUAL.okG||18,14.5,24), qualOver=G=>G>1.15*clamp(QUAL.okG,22.5,24);","const qualFit=()=>qualK()*clamp(QUAL.okG/qualK()||18,14.5,24), qualOver=G=>G>1.15*qualK()*clamp(QUAL.okG/qualK(),22.5,24);")
r("told=CLK.on&&CLK.seen>5, G=told?CLK.ms:0;\n","told=CLK.on&&CLK.seen>5, G=told?CLK.ms:0, K=qualK();\n  if(!long&&Q.clock>3&&(!window.__noBench||Q.asks)&&qualBeat(ms,own)){ Q.clock+=dt; return; }   // (a check that plays its frames 33 ms apart is no battery saver)\n")
r("if(!$('mapview').hidden){ s.s=","if(!$('mapview').hidden){ Q.hush=0; s.s=")
r("if(long&&Q.longN<6){ s.s=","if(long) Q.hush=0; if(long&&Q.longN<6){ s.s=")
r("function qualFresh(){ const Q=QUAL, s=Q.sl; Q.clock=Q.easy=Q.chk=0;","function qualFresh(){ const Q=QUAL, s=Q.sl; Q.clock=Q.easy=Q.chk=Q.hush=Q.tw=Q.pw=Q.pbAt=0;")
r("  const V=1000/60, late=ms>22, w=own","  const V=Q.V, late=ms>22*K, w=own")
r("spare=G>0&&G<10; if(late)","spare=G>0&&G<10*K; if(late)")
r("function qualSlot(q,G){\n  const Q=QUAL, S=Q.S,","function qualSlot(q,G){\n  if(QUAL.tw>14&&QUAL.V<20&&QUAL.clock>=QUAL.pbAt-1) return;   // (edits218) is it the browser? The answer first\n  const Q=QUAL, K=qualK(), S=Q.S,")
r("let l=Math.min(low,Q.lvl+(Q.ema>45?2:1));","let l=Math.min(low,Q.lvl+(Q.ema>45*K?2:1));")
r("  if(Q.lvl>0&&!Q.chk&&Q.easy>=(G>0&&clkAt(Q.lvl-1)<10.5?2:Q.bench&&Q.bench.ms[Q.lvl-1]>17&&","  if(Q.lvl>Q.top&&!Q.chk&&Q.easy>=(G>0&&clkAt(Q.lvl-1)<10.5*K?2:Q.bench&&Q.bench.ms[Q.lvl-1]>17*K&&")
r("  if(!Q.chk&&Q.clock-Math.max(Q.upAt,Q.downAt)>30){","  if(!Q.chk&&Q.V<20&&Q.clock-Math.max(Q.upAt,Q.downAt)>30){")
# nothing drawn while the question is put; the picture before it stands
r("if(!mapOpen||(mapFrameN=(mapFrameN+1)%3)===0){ const q0=performance.now();","if(!QUAL.hush&&(!mapOpen||(mapFrameN=(mapFrameN+1)%3)===0)){ const q0=performance.now();")
# the picture is gathered over frames; at thirty each of them counts for more while the view moves, or what has moved on would linger twice as long
r("U.k.value=POST.reset?1:0.2;","U.k.value=POST.reset?1:QUAL.V>20?0.32-0.12*(POST.still||0):0.2;")
# what is made beside the picture (land, towns, walls, people) has the time there is
r("function jobMs(nom,min){ if(!running||window.__noDraw) return nom; const now=performance.now(); if(!JOB.end) JOB.end=Math.max(JOB.t0+JOB.tgt-JOB.after,now+clamp(14.5-JOB.after-(now-JOB.t0),0.7,JOB.floor));",
  "function jobMs(nom,min){ if(!running||window.__noDraw) return nom; const now=performance.now(), k=QUAL.V>20?1.8:1; nom*=k; if(!JOB.end) JOB.end=Math.max(JOB.t0+JOB.tgt*k-JOB.after,now+clamp(14.5*k-JOB.after-(now-JOB.t0),0.7,JOB.floor*k));")
# the pause menu says so
r('<button class="btn" id="totitle">Back to title</button></div>\n','<button class="btn" id="totitle">Back to title</button></div>\n    <div class="muted" id="beat" style="margin-top:12px;font-size:14px" hidden></div>\n')
r("function pauseGame(){ paused=true;","function pauseGame(){ paused=true; pauseBeat();")
r("bl:QUAL.bench?QUAL.bench.lvl:-1,","bl:QUAL.bench?QUAL.bench.lvl:-1,bv:Math.round(QUAL.V),")
# (a size kept from an evening of battery saver is forgotten)
r("'realmstead.qual6'","'realmstead.qual7'",s.count("'realmstead.qual6'"))
r("for(const k of ['','2','3','4','5']) localStorage.removeItem('realmstead.qual'+k)","for(const k of ['','2','3','4','5','6']) localStorage.removeItem('realmstead.qual'+k)")
