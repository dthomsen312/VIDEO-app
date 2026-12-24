# edits121: first person by the wheel, or always (the owner, playing on 20 December: "I also think that you should be
# able to scroll your wheel on your mouse into being first person, or you can zoom it out and view the character from a
# third person view, period. But I do want somebody to have the option to play the game in first person all the time.")
# The wheel turned in past the closest view (3 m) puts the camera in your eyes, as indoors (v163: the camera eases into
# your eyes and your own figure is hidden); turned out a notch, it is behind you at the closest again, and on out as
# before. "First person: always" in the pause menu keeps you in your eyes whatever the wheel does, and is kept for the
# next visit (localStorage realmstead.fp). Riding a dragon, dead, on the battle map, or while the camera comes down at
# the start of a world, the camera stays behind you; on a horse your eyes are the rider's (1.05 m up). In
# your eyes the mouse looks up to about 54 degrees (the sky); behind you the camera keeps its own limit.

# the choice: by the wheel (CAMV.fp), or always (CAMV.always)
r("let FPON=false, FPHOLD=0;   // (v163) the camera is your eyes (indoors)",
  "let FPON=false, FPHOLD=0;   // (v163) the camera is your eyes (indoors)\n"
  "// (edits121) or by your choice: the wheel turned in past the closest view (fp), or always (a setting)\n"
  "const CAMV={fp:false,always:false};\n"
  "try{ CAMV.always=localStorage.getItem('realmstead.fp')==='always'; }catch(e){}")

# in your eyes by choice too (not on a dragon, not dead); the roofs of the room you stand in are shown only indoors, as
# before (a walk through all the buildings each frame is not for the open air)
r("  FPON=(player.indoors||performance.now()<FPHOLD)&&!BM.open&&running;\n"
  "  if(FPON){ hidU.value=-1;",
  "  const fpIn=player.indoors||performance.now()<FPHOLD;\n"
  "  FPON=(fpIn||((CAMV.fp||CAMV.always)&&!INTRO.on&&player.alive!==false&&!(player.riding&&player.riding.kind==='dragon')))&&!BM.open&&running;   // (edits121: by choice too, but not while the camera comes down at the start)\n"
  "  if(!FPON&&cam.pitch<-0.25) cam.pitch=-0.25;   // (behind you, the camera's own limit)\n"
  "  if(FPON&&fpIn){ hidU.value=-1;")

# the wheel: past the closest view into your eyes, and out again
r("cvs.addEventListener('wheel',e=>{ e.preventDefault(); cam.dist=clamp(cam.dist+Math.sign(e.deltaY)*0.8,3,16); },{passive:false});",
  "cvs.addEventListener('wheel',e=>{ e.preventDefault(); const s=Math.sign(e.deltaY);\n"
  "  // (edits121) one notch in past the closest view: into your eyes; one notch out of them: behind you at the closest\n"
  "  if(CAMV.always) return;\n"
  "  if(CAMV.fp){ if(s>0){ CAMV.fp=false; cam.dist=3; } return; }\n"
  "  if(s<0&&cam.dist<=3.001){ CAMV.fp=true; return; }\n"
  "  cam.dist=clamp(cam.dist+s*0.8,3,16); },{passive:false});")

# in your eyes the mouse looks further up
r("cam.pitch=clamp(cam.pitch+e.movementY*0.0024,-0.25,1.25);",
  "cam.pitch=clamp(cam.pitch+e.movementY*0.0024,FPON?-0.6:-0.25,1.25);")
r("lp=clamp(cam.pitch-0.35,-0.6,0.9)",
  "lp=clamp(cam.pitch-0.35,-0.95,0.9)")

# the setting, in the pause menu beside the frame meter
r('<button class="btn" id="fps-toggle">Frame meter: off</button>',
  '<button class="btn" id="fps-toggle">Frame meter: off</button><button class="btn" id="fp-toggle">First person: wheel</button>')
r("\nfmLabel();\n",
  "\nfmLabel();\n"
  "// (edits121) first person always, or by the wheel\n"
  "function fpLabel(){ $('fp-toggle').textContent='First person: '+(CAMV.always?'always':'wheel'); }\n"
  "$('fp-toggle').addEventListener('click',()=>{ CAMV.always=!CAMV.always; CAMV.fp=false; try{ localStorage.setItem('realmstead.fp',CAMV.always?'always':'wheel'); }catch(e){} fpLabel(); });\n"
  "fpLabel();\n")

# on a horse the eye is the rider's (the figure sits 1.05 m up on its back)
r("ex=player.x+fx*0.08, ey=player.y+1.82, ez=player.z+fz*0.08;",
  "ex=player.x+fx*0.08, ey=player.y+1.82+(player.riding&&player.riding.kind!=='dragon'?1.05:0), ez=player.z+fz*0.08;")
