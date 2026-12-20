# edits45: the frame meter (the owner, 20 December: "Feels so choppy right now"). Measurements made here draw with software
# graphics, so they cannot say what the owner's own laptop does: a switch in the pause panel shows a small meter of the
# frames as their machine runs them (parts/meter45.js: `FM`, `fmTick`, called at the end of each `frame`).
r('''<button class="btn" id="mdw-toggle">Grass: on</button>''',
  '''<button class="btn" id="mdw-toggle">Grass: on</button><button class="btn" id="fps-toggle">Frame meter: off</button>''')
r("""function frame(now){
  if(botHold){""", """function frame(now){ const _fm0=performance.now();
  if(botHold){""")
r("""  }catch(e){ if(FAULTS++<5) console.error(e); }
  requestAnimationFrame(frame);
}""", """  }catch(e){ if(FAULTS++<5) console.error(e); }
  if(FM.on) fmTick(now,performance.now()-_fm0);
  requestAnimationFrame(frame);
}""")
r("""function mdwLabel(){ $('mdw-toggle').textContent='Grass: '+(MDW.on?'on':'off'); } mdwLabel();""",
  """function mdwLabel(){ $('mdw-toggle').textContent='Grass: '+(MDW.on?'on':'off'); } mdwLabel();
"""+rd('meter45.js'))
