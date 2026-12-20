# edits47: frame reports (the owner, 20 December: "It's literally unplayable because it's so choppy and so laggy"). The
# tests draw with software graphics and cannot see the owner's laptop; on the live site the page now sends its own server
# a short report every 30 s of play (parts/perf47.js: `PERF`, `perfTick`; server/src/perf.js writes it to the Worker's
# log). The frame meter's record (`FM`) is kept whether or not the meter shows, and the meter's panel made only once it
# is switched on.
r("""  if(FM.on) fmTick(now,performance.now()-_fm0);""", """  fmTick(now,performance.now()-_fm0);""")
r("""  if(!FM.el){ const d=document.createElement('div'); d.id='fpsmeter';""", """  if(FM.on&&!FM.el){ const d=document.createElement('div'); d.id='fpsmeter';""")
r("""  if(now-FM.shown<500) return; FM.shown=now;""", """  perfTick(now);
  if(!FM.on||now-FM.shown<500) return; FM.shown=now;""")
r("""function fmTick(now,cpu){""", rd('perf47.js')+"""function fmTick(now,cpu){""")
r("""window.realmstead={""", """window.realmstead={PERF,""")
