# edits59: the opening's first frames make no new shaders (the owner, 20 December: "It's literally unplayable because it's so
# choppy and so laggy"). A shader the graphics card has not drawn with before is made the first time something is drawn with
# it, and the frame waits: on some machines a tenth of a second or more each. The opening's first two frames made five (the
# scene's three, the points', and the shadow picture's for a new kind of thing; tests/play/prewarm.test.mjs). Now they are made
# behind the loading card, in the same moment the world is: every material of the scene, the hidden ones too, into the frame's
# own target (renderer.compile), and two frames drawn as the first two will be (the shadow picture is drawn every second
# frame), unseen: the next frame draws over them before the page shows.
r("""function startGame(setup,msg){""",
  """function prewarm(){ if(window.__noDraw||!running) return; const t0=performance.now();
  try{ if(POST.on) postTargets(); const rt=renderer.getRenderTarget(); renderer.setRenderTarget(POST.on?POST.rt:null); renderer.compile(scene,camera); renderer.setRenderTarget(rt); render(0.001); render(0.001); }
  catch(e){ console.error(e); }
  PROF.warm=performance.now()-t0; }
function startGame(setup,msg){""")
r("""    cvs.focus(); beginPlay(!msg&&time<0.11); done(); },60));""",
  """    cvs.focus(); beginPlay(!msg&&time<0.11); prewarm(); done(); },60));""")
r("""get featCols(){return featCols;},""", """get featCols(){return featCols;}, get renderer(){return renderer;},""")
