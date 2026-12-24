# edits129: people's walking keeps its own clock when time runs fast (the critic's survey: at 10x and 60x workers walk in
# real seconds and the AI realms starve) (#87)
# People walk in real seconds whatever the speed of time (T: 10x, 60x, in a world of your own), but the timers of their
# walking were kept on the game's clock (seconds / DAY_SEC): a worker's way to its work lasted 300 game seconds, 5 real
# seconds at 60x, and was planned again from where it stood, so workers 150-700 m from their farms walked to and fro and
# never got there (at 60x, six days on, 3 of 48 of the kingdoms' workers at work; every kingdom hungry by the third day,
# the Dominion's garrison 108 -> 9); a soldier's way round an obstacle lasted 12 game seconds (0.2 real), a way to a gate
# 36, a ladder 120, a flank order 16, your slide along a wall 1. Now they run on `simT`, seconds of play as people live
# them (the frame's step, slowed with the battle map like their walking), so at 1x nothing changes.
r('let time=0.1, timeSpeed=1, running=false, paused=false;',
  'let time=0.1, timeSpeed=1, running=false, paused=false;\nlet simT=0;   // (edits129) seconds of play as people live them: the clock of their walking, at any speed of time')
r('  time+=dDays;\n',
  '  time+=dDays; simT+=dt;   // (edits129)\n')
r('m.ladR={L:best.L,from:best.from,st:0,t:time+120/DAY_SEC};',
  'm.ladR={L:best.L,from:best.from,st:0,t:simT+120};')
r('if(!L.live||time>R.t){ m.ladR=null; return null; }',
  'if(!L.live||simT>R.t){ m.ladR=null; return null; }')
r('if(sg._lr&&Math.abs(time-sg._lr.t)<10/DAY_SEC) return sg._lr.ok;',
  'if(sg._lr&&Math.abs(simT-sg._lr.t)<10) return sg._lr.ok;')
r('sg._lr={t:time,ok}; return ok;',
  'sg._lr={t:simT,ok}; return ok;')
r('||time>N.t) m.nav=null;',
  '||simT>N.t) m.nav=null;')
r('!(m.navCool>time)',
  '!(m.navCool>simT)')
r('m.navCool=time+5/DAY_SEC;',
  'm.navCool=simT+5;')
r('m.nav={pts:n.pts,i:1,gx,gz,t:time+12/DAY_SEC};',
  'm.nav={pts:n.pts,i:1,gx,gz,t:simT+12};')
r('if(m.via&&!ladT){ if(time>m.via.t||',
  'if(m.via&&!ladT){ if(simT>m.via.t||')
r('m.via={x:g.x,z:g.z,t:time+0.06};',
  'm.via={x:g.x,z:g.z,t:simT+36};')
r('if(P&&(Math.abs(P.gx-px)+Math.abs(P.gz-pz)>4||time>P.t)) P=m.cpath=null;',
  'if(P&&(Math.abs(P.gx-px)+Math.abs(P.gz-pz)>4||simT>P.t)) P=m.cpath=null;')
r('if(m.cpathCool>time) return false; m.cpathCool=time+6/DAY_SEC;',
  'if(m.cpathCool>simT) return false; m.cpathCool=simT+6;')
r('P=m.cpath={pts,i:0,gx:px,gz:pz,t:time+300/DAY_SEC};',
  'P=m.cpath={pts,i:0,gx:px,gz:pz,t:simT+300};')
r('player.ord[s]={o,at:{x:cx,z:cz},face,fp,t:time};',
  'player.ord[s]={o,at:{x:cx,z:cz},face,fp,t:simT};')
r('L.ord[s]={o:O.o,at:pt(O.at)||{x:h.x,z:h.z},face:+O.face||0,fp:pt(O.fp),t:time};',
  'L.ord[s]={o:O.o,at:pt(O.at)||{x:h.x,z:h.z},face:+O.face||0,fp:pt(O.fp),t:simT};')
r('||time-O.t>16/DAY_SEC) m.flankDone=true;',
  '||simT-O.t>16) m.flankDone=true;')
r('player.slideSide&&time-player.slideT<1/DAY_SEC?player.slideSide:0;',
  'player.slideSide&&simT-player.slideT<1?player.slideSide:0;')
r('if(r){ player.slideSide=side; player.slideT=time; }',
  'if(r){ player.slideSide=side; player.slideT=simT; }')
# and while time runs fast a worker on its way to its work counts as at it: its walk, in real seconds, is a moment of the
# world's time (a farm 200-700 m from its workers' homes is 10-25 game days' walk at 60x), and an hour of fast time would
# otherwise go by with the kingdoms' workers on the road and their granaries empty
r("  const n=(s.workers||[]).filter(m=>m.working).length*fm;",
  "  const n=(s.workers||[]).filter(m=>m.working||timeSpeed>1&&m.job===s&&!m.threat&&!m.dead).length*fm;   // (edits129) on its way, at fast time")
