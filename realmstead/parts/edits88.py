# edits88: the drawing size a first visit starts at, timed behind the loading card (the owner, 20 December: "It's literally
# unplayable because it's so choppy and so laggy ... It needs to play smooth as possible"). See parts/qual88.js.

# what the last picture was drawn with, so the drawing sizes can be timed drawing it again
r("function renderFrame(dl,dusk){",
  "// (edits88) what the last picture was drawn with, so the drawing sizes can be timed drawing it again (qualMeasure)\n"
  "const RFA={dl:1,dusk:0};\nfunction renderFrame(dl,dusk){ RFA.dl=dl; RFA.dusk=dusk;")

r("function qualKeep(){ QUAL.kept=QUAL.lvl; try{ localStorage.setItem('realmstead.qual',String(QUAL.lvl)); }catch(e){} }",
  "function qualKeep(){ QUAL.kept=QUAL.lvl; try{ localStorage.setItem('realmstead.qual',String(QUAL.lvl)); }catch(e){} }\n"
  + rd('qual88.js'))

# timed once the stand-ins for every kind of thing are out of the scene again, before the shaders are kept
r("  for(const o of kinds) scene.remove(o);\n  pinShaders(); PROF.warm=performance.now()-t0; }",
  "  for(const o of kinds) scene.remove(o);\n  qualStart();   // (edits88) a first visit's drawing size, timed here\n"
  "  pinShaders(); PROF.warm=performance.now()-t0; }")

r("window.realmstead={", "window.realmstead={qualBench,")

# the frame reports say what was timed, and the quickest frames (about the screen's own rate)
r("    cores:navigator.hardwareConcurrency||0};",
  "    cores:navigator.hardwareConcurrency||0,\n"
  "    bl:QUAL.bench?QUAL.bench.lvl:-1,bt:QUAL.bench?Math.round(QUAL.bench.t0):0,min:q(iv,0),p10:q(iv,0.1)};   // (edits88)")
r("const o={k:'perf',b:47,", "const o={k:'perf',b:88,")
