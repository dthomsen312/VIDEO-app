# (edits210) The picture no larger than the card has time for, however long the game's own work takes. (The owner, 26 December: "I want it to be a smooth experience to play"; measured in their
# play of 30 December, build 208, an Apple M1.) For three minutes the game's own work took 24 to 34 ms a frame. Every late frame was put down to it (edits141), rightly: but the frames then tell
# nothing of the picture, and what tells nothing was taken for room to spare. The picture grew from 0.7 to 1.27 dots, its card told 34 to 50 ms where it had told 17 to 21; and as the work grew
# short again (17 ms), that a frame took 33 ms was still put down to the work, for three minutes more, at 28 frames a second.
# - What the card tells is asked first: more than it ever told of a picture it had in time (`qualFit`, by a sixth: `qualOver`) is the picture's fault, whatever the work.
# - Where most frames tell nothing of the picture, it grows only as far as the card had in time before.
# - A size left because the card told too much is not gone back to for want of proof that leaving it helped.
r("function qualityTick(ms,own=0,pic=0){","""// (edits210) the most this card told of a picture it had in time (`okG`; 18 while nothing is known of it). The Apple one counts passes that overlap twice, so up to 22 ms are in time; a reading of
// 36 beside frames that were (another program at work on the card) is no measure, hence never over 24. A sixth more than that is too much, whatever the game's own work takes
const qualFit=()=>clamp(QUAL.okG||18,14.5,24), qualOver=G=>G>1.15*clamp(QUAL.okG,22.5,24);
function qualityTick(ms,own=0,pic=0){""")
r("work=w>V&&ms<=Math.ceil(w/V)*V+6, spare=G>0&&G<10;","work=w>V&&ms<=Math.ceil(w/V)*V+6&&!qualOver(G), spare=G>0&&G<10;")
r("    if(few||!(p<Q.p0*0.5||a<Q.was*0.86||Q.tm<2)){\n","    if(!(few&&Q.byG)&&(few||!(p<Q.p0*0.5||a<Q.was*0.86||Q.tm<2))){\n")
r("    if(T<(few?12:4)) return;\n","    if(T<(few&&!Q.byG?12:4)) return;\n")
r("Q.ta=Q.tn=Q.tm=Q.tt=0; Q.chk=1;\n","Q.ta=Q.tn=Q.tm=Q.tt=0; Q.chk=1; Q.byG=qualOver(G);\n")
r("if(G>0){ const lim=Math.max(14.5,Q.okG); while(l<low&&clkAt(l)>lim) l++; }","if(G>0) while(l<low&&clkAt(l)>qualFit()) l++;")
r("  if(q.n) Q.easy=q.k?","  let tn=0, ta=0; for(const o of S){ tn+=o.n; ta+=o.a; }   // (edits210: do most frames of the last six seconds tell of the picture?)\n  if(q.n) Q.easy=q.k?")
r("Math.max(60,Q.wait):Q.wait)){ Q.upAt=Q.clock;","Math.max(60,Q.wait):Q.wait)&&(tn>ta*0.6||G>0&&clkAt(Q.lvl-1)<=qualFit())){ Q.upAt=Q.clock;")
# (a size kept from such an evening is forgotten)
r("'realmstead.qual5'","'realmstead.qual6'",s.count("'realmstead.qual5'"))
r("for(const k of ['','2','3','4']) localStorage.removeItem('realmstead.qual'+k)","for(const k of ['','2','3','4','5']) localStorage.removeItem('realmstead.qual'+k)")
