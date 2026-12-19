# edits29: transitions (the owner, 19 December: "the quality of transitions"). Looks only, every world.
#
# A town's small details (shutters, trims, the yards' things) are drawn within 58 m or 115 m of the camera, a 30 m square
# of them at a time: they came on all at once, a pop as one walked up to a town. They dissolve in now as one comes near, and
# out as one goes, over half a second, through a fine screen dither (`DFADE`, `detailMat`). Only while one is fading does
# it carry its own copy of the town's material with its fade (one shader for all of them); at rest it is drawn with the
# town's own, so a still frame costs what it did. The first detail on show warms that shader behind the loading card.

r("cityMat.customProgramCacheKey=()=>'cityHideSeeWallCut';",
  """cityMat.customProgramCacheKey=()=>'cityHideSeeWallCut';
// (edits29) a town's detail on its way in or out: the town's material with a fade, a fine dither (interleaved gradient noise)
// leaving out the share of its pixels not yet in
const DETAIL_BUILD=function(sh){ clayShader(sh); hideShader(sh); seeShader(sh); wallShader(sh); cutShader(sh); sh.uniforms.uFade=this.userData.uFade;
  sh.fragmentShader='uniform float uFade;\\n'+sh.fragmentShader.replace('void main() {','void main() {\\n  if(uFade<0.999){ float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))); if(dn>=uFade) discard; }'); };
function detailMat(f){ const m=cityMat.clone(); m.onBeforeCompile=DETAIL_BUILD; m.customProgramCacheKey=()=>'cityHideSeeWallCutFade'; m.userData={uFade:{value:f}}; return m; }
const DFADE=new Set(); let DETAIL_WARM=false;""")

r("m.userData.cz=c.z+(tj-50+0.5)*TS; m.visible=false; }",
  """m.userData.cz=c.z+(tj-50+0.5)*TS;
      { const far=Math.hypot(c.x-camera.position.x,c.z-camera.position.z)>c.R+120, on=!far&&Math.hypot(m.userData.cx-camera.position.x,m.userData.cz-camera.position.z)<m.userData.dr;   // (edits29) as it should be at once: a town made again as it grows does not fade its near details out and in
        m.userData.f=m.userData.ft=on?1:0; m.visible=on;
        if(on&&!DETAIL_WARM){ DETAIL_WARM=true; m.userData.fm=detailMat(1); m.material=m.userData.fm; m.userData.warm=3; DFADE.add(m); } } }""")

r("""function cityDetailTick(dt){
  detailT-=dt; if(detailT>0) return; detailT=0.25;
  const cx=camera.position.x, cz=camera.position.z;
  for(const c of CITIES){ if(!c.mesh) continue; const far=Math.hypot(c.x-cx,c.z-cz)>c.R+120;
    for(const m of c.mesh.children){ if(!m.userData.detail) continue; const v=!far&&Math.hypot(m.userData.cx-cx,m.userData.cz-cz)<(m.userData.dr||58); if(m.visible!==v) m.visible=v; } }
}""",
"""function cityDetailTick(dt){
  detailT-=dt;
  if(detailT<=0){ detailT=0.25;
    const cx=camera.position.x, cz=camera.position.z;
    for(const c of CITIES){ if(!c.mesh) continue; const far=Math.hypot(c.x-cx,c.z-cz)>c.R+120;
      for(const m of c.mesh.children){ if(!m.userData.detail) continue; const dr=m.userData.dr||58, d=far?1e9:Math.hypot(m.userData.cx-cx,m.userData.cz-cz);
        const t=d<dr?1:d>dr+4?0:m.userData.ft;   // (edits29) 4 m between coming on and going, so one standing on the line does not set it flickering
        if(t!==m.userData.ft){ m.userData.ft=t; if(!m.userData.fm) m.userData.fm=detailMat(m.userData.f); m.material=m.userData.fm; DFADE.add(m); } } } }
  // (edits29) each frame the details on their way in or out go a frame's share of half a second; at rest they are drawn
  // with the town's own material again
  if(DFADE.size){ const k=Math.min(1,dt/0.5);
    for(const m of DFADE){ let f=m.userData.f; const t=m.userData.ft; f=t>f?Math.min(t,f+k):Math.max(t,f-k); m.userData.f=f; m.userData.fm.userData.uFade.value=f;
      const v=f>0; if(m.visible!==v) m.visible=v;
      if(f===t&&!(m.userData.warm>0&&m.userData.warm--)){ m.material=cityMat; DFADE.delete(m); } } }
}""")
