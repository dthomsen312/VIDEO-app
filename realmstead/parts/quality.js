// ================= the picture's size (edits173) =================
// A picture is drawn at one of seven sizes (`steps`). Wanted is the sharpest whose pictures the card has ready in time, on a machine nobody knows anything of.
// What a frame says of it: on time, the card was in time; late because the game's own work took that long, nothing; late for no work of the game's, that the
// picture may be too heavy, or that something else held the page up (a shader made, a town's pictures sent to the card, the browser tidying its memory, another
// program), which no smaller picture mends. These two are told apart by how the late frames lie. A picture too heavy makes some late in every half second for as
// long as it is looked at; a hold-up makes a handful on end and is over. So frames are counted by the half second (`S`: a frames, n that say something, k of them
// late, t ms in all), and one half second alone never makes the picture smaller. (Before: any six late frames within two seconds did, one after a world's first
// road was laid as well as another. The owner's laptop, whose card has the fourth size ready in 11 ms of 16.7, spent half its play at the sixth; 29 December.)
// CLK, the card's own clock, is a hint and no more: an Apple card counts the time its passes overlap twice and slows down when it has little to do, so it told 19
// ms for pictures that were all in time. `okG` is the most it has told while every frame was on time: that much is no sign of a picture too heavy.
const QUAL={own:0,pic:0,picMax:8,over:3,base:-1,kept:-1,lvl:0,steps:[[1,2048],[0.85,2048],[0.7,2048],[0.55,1024],[0.47,1024],[0.4,1024],[0.33,512]],clock:0,longN:0,ema:16,easy:0,wait:6,block:0,
  sl:{s:0,a:0,n:0,k:0,t:0},S:[],un:-1,uh:0,um:0,ur:0,chk:0,fail:0,jump:1,p0:0,was:0,ta:0,tn:0,tm:0,tt:0,upAt:-1e9,upL:-1,downAt:-1e9,tri:0,ft:0,odd:0,okG:0,no:[],nw:0,np:0,ups:0,uf:0,tr:''};
const qualTells=q=>q.n>=8||q.n>=q.a*0.5, qualHeavy=q=>qualTells(q)&&q.k>=q.n*0.2, qualLate=q=>qualTells(q)&&q.k>0;
function qualSet(l){ const Q=QUAL, s=Q.sl; Q.lvl=l; Q.easy=0; Q.S.length=0; s.s=s.a=s.n=s.k=s.t=0; Q.tr+='|'+l+'|'; applyQuality(); }
// a new world: nothing known of it yet
function qualFresh(){ const Q=QUAL, s=Q.sl; Q.clock=Q.easy=Q.chk=0; Q.un=-1; Q.S.length=0; s.s=s.a=s.n=s.k=s.t=0; }
// once a frame: ms since the last one, `own` the game's work in it, `pic` what of that was spent in drawing calls (waiting for the card, where it is long)
function qualityTick(ms,own=0,pic=0){
  if(!running||document.hidden) return;
  const Q=QUAL, s=Q.sl; if(!$('mapview').hidden){ s.s=s.a=s.n=s.k=s.t=Q.longN=0; return; }
  // a single long frame (loading, a tab left and come back to) says nothing; frames that keep coming that slow do, from the sixth
  const long=ms>250; Q.longN=long?Q.longN+1:0; if(long&&Q.longN<6){ s.s=s.a=s.n=s.k=s.t=0; return; }
  const dt=Math.min(ms,1000)/1000, m=long?Math.min(ms,1000):Math.min(ms,100), ml=Math.min(ms,1000), told=CLK.on&&CLK.seen>5, G=told?CLK.ms:0;
  if(Q.clock<(told?6:12)){ Q.clock+=dt; Q.ema=lerp(Q.ema,m,0.05); return; }   // nor do a world's first seconds
  Q.clock+=dt; if(Q.block>0) Q.block-=dt; Q.tri+=((POST.tri||0)-Q.tri)/60;
  // the game's own work: longer than a sixtieth without the wait for the card, and the frame no longer than that explains. While the card tells of time to spare
  // no late frame is the picture's, unless one in four is: then that clock tells nonsense and is not asked again
  const V=1000/60, late=ms>22, w=own-Math.max(0,pic-Q.picMax)+Q.over, work=w>V&&ms<=Math.ceil(w/V)*V+6, spare=G>0&&G<10; if(late) work?Q.nw++:Q.np++;
  if(spare){ Q.odd+=((late&&!work?1:0)-Q.odd)/120; if(Q.odd>0.25){ CLK.on=false; Q.odd=0; } }
  s.s+=dt; s.a++; if(!late||!work&&!spare){ Q.ema=lerp(Q.ema,m,long?0.25:0.05); s.n++; s.t+=ml; if(late) s.k++;
    // a size on trial that makes most frames late is given up within half a second (a card takes a quarter of one to get up to speed)
    if(Q.un>=0){ Q.uf0=(Q.uf0||0)+1; Q.ur=Q.ur*0.9+(late?Q.uf0>15?1:0.2:0); if(Q.ur>4.5){ qualBack(2); return; } } }
  if(s.s<0.5) return;
  const q={s:s.s,a:s.a,n:s.n,k:s.k,t:s.t}; s.s=s.a=s.n=s.k=s.t=0; Q.S.push(q); if(Q.S.length>12) Q.S.shift(); if(Q.tr.length<400) Q.tr+=q.n?Math.min(35,q.k).toString(36):'.'; qualSlot(q,G); }
// a larger size that was too heavy: back, and it is tried again after three quarters of a minute, then after twice as long each time
function qualBack(k){ const Q=QUAL; Q.un=-1; Q.uf++; Q.no[Q.lvl]=(Q.no[Q.lvl]||0)+1; Q.wait=clamp(Q.wait*k,k<2?20:45,300); Q.ft=Q.tri; Q.downAt=Q.clock; qualSet(Q.lvl+1); }
// every half second: is the picture too heavy, has it room, did the last step help?
function qualSlot(q,G){
  const Q=QUAL, S=Q.S, N=Q.steps.length-1, heavy=qualHeavy(q), low=Q.base>=0&&!(q.k>q.n*0.25)?Math.min(N,Q.base+2):N;   // (the smallest size to try: two under the one timed at the start, where not most frames are late)
  if(G>0&&!q.k&&q.n>=20) Q.okG=Math.max(Q.okG*0.999,G);
  if(Q.un>=0){ if(++Q.un>1&&q.k||q.k>7){ Q.um++; if(heavy) Q.uh++; } if(Q.uh>=2||Q.um>=4){ qualBack(Q.uh>=2?2:1.5); return; } if(Q.un<9) return; Q.un=-1; }
  // a view with a quarter fewer triangles than where the larger size failed: that failure tells little here
  if(Q.wait>12&&Q.wait<=300&&Q.tri<Q.ft*0.75){ Q.wait=12; Q.ft=0; }
  if(Q.chk){   // a step down is on trial for four seconds (twelve while most frames say nothing of the picture)
    Q.ta+=q.a; Q.tn+=q.n; Q.tm+=q.k; Q.tt+=q.t; const few=Q.tn<40&&Q.tn<Q.ta*0.5, T=Q.clock-Q.downAt, p=Q.tm/Math.max(1,Q.tn), a=Q.tt/Math.max(1,Q.tn);
    // still most frames late a second and a half after it: on to the next size at once
    if(S.length>2&&S.slice(-2).every(q=>qualTells(q)&&q.k>q.n*0.5)&&Q.jump<3&&Q.lvl<low){ Q.jump++; Q.ta=Q.tn=Q.tm=Q.tt=0; Q.downAt=Q.clock; qualSet(Q.lvl+1); return; }
    if(T<(few?12:4)) return;
    // did it help? Half as many late frames as in the half seconds that led to it, or the mean frame shorter by a seventh: yes. If not that plain, six seconds more tell: a
    // quarter fewer, or a fourteenth shorter. A screen shows a picture every sixtieth: with most frames late a step can save 5 ms and show nothing for it, so up to two
    // more are tried before the sharpness comes back
    if(few||!(p<Q.p0*0.5||a<Q.was*0.86||Q.tm<2)){
      if(!few&&p>0.5&&Q.jump<3&&Q.lvl<low){ Q.jump++; Q.ta=Q.tn=Q.tm=Q.tt=0; Q.downAt=Q.clock; qualSet(Q.lvl+1); return; }
      if(!few&&T<10) return;
      if(few||!(p<Q.p0*0.75||a<Q.was*0.93)){ Q.chk=0; Q.fail++; Q.block=Math.min(1800,90*Math.pow(2,Q.fail-1)); qualSet(Q.lvl-Q.jump); return; } }
    Q.chk=0; Q.fail=0; }
  // too heavy: a fifth of the frames late in three half seconds of the last four (all four in a world's first half minute, while it is being built), four fifths of them
  // in the last two, or some late in eight of the last twelve
  const L=S.filter(qualTells), l4=L.slice(-4), young=Q.clock<30, plain=l4.filter(qualHeavy).length>=(young?4:3)||L.length>1&&L.slice(-2).every(q=>q.k>=q.n*0.8), some=!young&&L.filter(qualLate).length>=8;
  if((plain||some)&&Q.lvl<low&&Q.block<=0){ const B=plain?l4:L, sum=f=>B.reduce((a,q)=>a+q[f],0), n=Math.max(1,sum('n')); Q.p0=sum('k')/n; Q.was=sum('t')/n; Q.ta=Q.tn=Q.tm=Q.tt=0; Q.chk=1;
    // (two steps at once under about 22 frames a second; as many as it takes, where the card's clock tells)
    let l=Math.min(low,Q.lvl+(Q.ema>45?2:1)); if(G>0){ const lim=Math.max(14.5,Q.okG); while(l<low&&clkAt(l)>lim) l++; } Q.jump=l-Q.lvl;
    // had it not long stepped up to this size, it is tried less often; else soon again
    Q.no[Q.lvl]=(Q.no[Q.lvl]||0)+1; Q.wait=Q.clock-Q.upAt<60&&Q.upL===Q.lvl?clamp(Q.wait*2,45,300):Q.wait>300?Q.wait:8; Q.ft=Math.max(Q.tri,POST.tri||0); Q.downAt=Q.clock; qualSet(l); return; }
  // room to spare: as many seconds without a late frame as `wait` says (two, where the card tells of plenty; a minute at first, where that size was timed as too
  // heavy behind the loading card), and the next larger size is on trial for four
  if(q.n) Q.easy=q.k?Math.max(0,Q.easy-(heavy?4:q.k>2?1.5:0.5)):Q.easy+q.s;
  if(Q.lvl>0&&!Q.chk&&Q.easy>=(G>0&&clkAt(Q.lvl-1)<10.5?2:Q.bench&&Q.bench.ms[Q.lvl-1]>17&&!Q.no[Q.lvl-1]?Math.max(60,Q.wait):Q.wait)){ Q.upAt=Q.clock; Q.upL=Q.lvl-1; Q.un=Q.uh=Q.um=Q.ur=Q.uf0=0; Q.ups++; qualSet(Q.lvl-1); return; }
  // a size held for half a minute is remembered for the next visit: a smaller one than before only if the next larger was tried and found too heavy
  if(!Q.chk&&Q.clock-Math.max(Q.upAt,Q.downAt)>30){ if(Q.lvl<Q.base){ Q.base=Q.lvl; Q.kept=-1; } if(Q.kept!==Q.lvl&&(Q.kept<0||Q.lvl<Q.kept||Q.no[Q.lvl-1])) qualKeep(); } }
