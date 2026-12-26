# edits141: a sharp picture on a machine whose own work is the limit, and fewer calls to the graphics card (the owner, 26
# December: "I also want it to not be laggy, not buffer. I want it to be a smooth experience to play and to operate the
# mechanics of", "I don't see the quality of the game going through the roof"). The live page's frame reports, for the first time
# from the owner's own laptop (an Apple M1, 69 of them, 22 December), showed why both were true at once: its card had drawn the
# opening in under 13 ms at level 2 (1.05 pixels to one), yet it played most of two sessions at level 6, 800x451 stretched over a
# 2880x1624 screen, and went on dropping frames. The drawing-size steps took every late frame for the card's; there, the late frames were the
# game's own work (7 to 17 ms a frame at the median, 10 to 20 at the slowest tenth), which comes in spells, so a step down was
# often followed by a quiet spell, passed its trial, and stayed. Now:
# 1. Only frames that say something about the picture count (qualityTick). A frame whose own work (without the drawing calls' time
#    past 8 ms: there the page was waiting for the card) and 3 ms for the browser's own part took longer than a sixtieth, and
#    whose length that explains, is left out of the average, the share of late frames and the trials. While under a quarter of the
#    others come late, the size never goes more than two steps under the one the card was timed at (QUAL.base); it comes back up to
#    that size on their word, and past it only when no frame at all comes late, tried once a minute. And where most frames are late,
#    a step that shows no gain is followed by up to two more before the sharpness comes back: a 60 Hz screen shows a picture every
#    sixtieth, so a picture of 25 ms made 20 comes no sooner (the old trial gave up there, at 30 frames a second).
# 2. The size is remembered under a new key ('realmstead.qual2', the level and the timed level), so a machine the old steps had
#    sunk is timed afresh.
# 3. A frame sent some 3,900 calls to the card, nearly half of them only repeating what it had: three.js r128 sets every vertex
#    attribute of an instanced mesh again each time it draws it (WebGLBindingStates.setup). `glThin`, a layer on the drawing
#    context, remembers what each vertex array holds and leaves the repeats out; the picture is the same to the pixel.
# 4. The frame report says which build it is (@@BUILD@@: the newest edits file build.py lists), how long the drawing takes, how many
#    late frames were the work's and how many the picture's, what is drawn, and the parts of a frame that take longest.

# ---------- 3. the layer that leaves the repeats out ----------
r("""const renderer=new THREE.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance'});
""","""const renderer=new THREE.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance'});
// (edits141) what each vertex array holds is remembered (its attributes' buffers and layouts, its index buffer), and a call that would
// only set it again is left out; a buffer is bound for attributes only when a call that needs it goes through. WebGL 2 only
const GLT={on:true};
function glThin(gl){
  if(!gl.bindVertexArray||!gl.vertexAttribIPointer) return;
  const AB=gl.ARRAY_BUFFER, EB=gl.ELEMENT_ARRAY_BUFFER, bind=gl.bindBuffer, ptr=gl.vertexAttribPointer, iptr=gl.vertexAttribIPointer, bva=gl.bindVertexArray, delB=gl.deleteBuffer, delV=gl.deleteVertexArray;
  const fresh=()=>({a:[],e:null}); let base=fresh(), V=base, want=null, real=null;   // the vertex array in use; the buffer asked for and the one bound
  const reset=()=>{ V=base=fresh(); want=real=null; }, flush=()=>{ if(real!==want){ bind.call(gl,AB,want); real=want; } };
  gl.bindBuffer=(t,b)=>{ b=b||null; if(t===AB){ want=b; if(!GLT.on) flush(); return; } if(t===EB){ if(GLT.on&&V.e===b) return; V.e=b; } bind.call(gl,t,b); };
  const same=(i,n,t,z,s,o)=>{ const q=V.a[i]; if(q){ if(GLT.on&&q.b===want&&q.n===n&&q.t===t&&q.z===z&&q.s===s&&q.o===o) return true; q.b=want; q.n=n; q.t=t; q.z=z; q.s=s; q.o=o; } else V.a[i]={b:want,n,t,z,s,o}; flush(); return false; };
  gl.vertexAttribPointer=(i,n,t,z,s,o)=>{ if(!same(i,n,t,!!z,s,o)) ptr.call(gl,i,n,t,z,s,o); };
  gl.vertexAttribIPointer=(i,n,t,s,o)=>{ if(!same(i,n,t,2,s,o)) iptr.call(gl,i,n,t,s,o); };
  gl.bindVertexArray=v=>{ const q=v?v.__t||(v.__t=fresh()):base; if(GLT.on&&q===V) return; V=q; bva.call(gl,v); };
  for(const k of ['bufferData','bufferSubData','getBufferParameter','getBufferSubData','copyBufferSubData']){ const f=gl[k]; gl[k]=function(){ flush(); return f.apply(gl,arguments); }; }
  // a deleted buffer leaves the vertex array in use, not the others; a deleted vertex array in use gives way to the page's own
  gl.deleteBuffer=b=>{ if(b){ if(want===b) want=null; if(real===b) real=null; if(V.e===b) V.e=null; for(let i=0;i<V.a.length;i++) if(V.a[i]&&V.a[i].b===b) V.a[i]=undefined; } delB.call(gl,b); };
  gl.deleteVertexArray=v=>{ if(v&&v.__t===V) V=base; delV.call(gl,v); };
  const c=gl.canvas; if(c&&c.addEventListener) for(const k of ['webglcontextlost','webglcontextrestored']) c.addEventListener(k,reset,true);
}
glThin(renderer.getContext());
""")

# ---------- 1. the drawing size follows the picture alone ----------
r("""const QUAL={mr:0,mrWas:0,""","""// (edits141) own, pic: the last frame's own work and its drawing's share, ms; late: the share of all frames late; base: the level the
// card was timed at (-1: not timed); nw, np: late frames the work explains, and the rest, since the last report
const QUAL={own:0,pic:0,late:0,base:-1,nw:0,np:0,ta:0,picMax:8,over:3,mr:0,mrWas:0,""")
r("""function qualityTick(ms){
""","""function qualityTick(ms,own=0,pic=0){
""")
r("""  QUAL.ema=lerp(QUAL.ema,m,long?0.25:0.05); QUAL.clock+=dt; if(QUAL.block>0) QUAL.block-=dt;
  const miss=ms>22; QUAL.mr+=((miss?1:0)-QUAL.mr)/120; QUAL.tn++; if(miss) QUAL.tm++;   // (edits66) frames the screen showed late
  // (edits46) under about 45 frames a second is slow (it was 31); about a full 60 is easy (it was 50)
  QUAL.slow=QUAL.ema>22||QUAL.mr>0.05?QUAL.slow+dt:0; QUAL.easy=QUAL.ema<18&&QUAL.mr<0.01?QUAL.easy+dt:0;
  if(QUAL.chk){   // a step down is on trial for four seconds
    if(QUAL.clock-QUAL.downAt<4) return;
    QUAL.chk=0;
    if(QUAL.ema>QUAL.was*0.9&&QUAL.tm>Math.max(1,QUAL.tn*QUAL.mrWas*0.5)){""","""  QUAL.clock+=dt; if(QUAL.block>0) QUAL.block-=dt;
  const miss=ms>22; QUAL.late+=((miss?1:0)-QUAL.late)/120;   // (edits66) frames the screen showed late
  // (edits141) a frame whose own work (not the drawing's wait for the card) took longer than a sixtieth, and whose length that
  // explains, says nothing about the picture
  const V=1000/60, w=own-Math.max(0,pic-QUAL.picMax)+QUAL.over, work=w>V&&ms<=Math.ceil(w/V)*V+6;
  if(miss) work?QUAL.nw++:QUAL.np++;
  if(!work){ QUAL.ema=lerp(QUAL.ema,m,long?0.25:0.05); QUAL.mr+=((miss?1:0)-QUAL.mr)/120; QUAL.tn++; if(miss) QUAL.tm++;
    // (edits46) under about 45 frames a second is slow (it was 31); about a full 60 is easy (it was 50)
    QUAL.slow=QUAL.ema>22||QUAL.mr>0.05?QUAL.slow+dt:0; }
  const under=QUAL.base<0||QUAL.lvl>QUAL.base;   // (edits141) sharper than the size the card was timed at: only while no frame at all comes late
  QUAL.easy=QUAL.ema<18&&QUAL.mr<0.01&&(under||QUAL.late<0.01)?QUAL.easy+dt:0;
  const N=QUAL.steps.length-1, low=QUAL.base>=0&&QUAL.mr<0.25?Math.min(N,QUAL.base+2):N;   // (edits141) the smallest size to try
  if(QUAL.chk){   // a step down is on trial for four seconds (edits141: twelve while most frames say nothing about the picture)
    QUAL.ta++; const few=QUAL.tn<40&&QUAL.tn<QUAL.ta*0.5;
    if(QUAL.clock-QUAL.downAt<(few?12:4)) return;
    QUAL.chk=0;
    if(few||QUAL.ema>QUAL.was*0.9&&QUAL.tm>Math.max(1,QUAL.tn*QUAL.mrWas*0.5)){
      // (edits141) a screen shows a picture every sixtieth: with most frames late a step can save 5 ms and show nothing for it, so up
      // to two more are tried before the sharpness comes back
      if(!few&&QUAL.tm>QUAL.tn*0.5&&QUAL.jump<3&&QUAL.lvl<low){ QUAL.jump++; QUAL.lvl++; QUAL.chk=1; QUAL.tn=QUAL.tm=QUAL.ta=0; QUAL.downAt=QUAL.clock; applyQuality(); return; }
     """)
r("""QUAL.block=Math.min(600,60*Math.pow(2,QUAL.fail-1));""","""QUAL.block=Math.min(1800,60*Math.pow(2,QUAL.fail-1));""")
r("""QUAL.mrWas=QUAL.mr; QUAL.tn=QUAL.tm=0;""","""QUAL.mrWas=QUAL.mr; QUAL.tn=QUAL.tm=QUAL.ta=0;""")
r("""  if(QUAL.slow>=2&&QUAL.lvl<QUAL.steps.length-1&&QUAL.block<=0){""","""  if(QUAL.slow>=2&&QUAL.lvl<low&&QUAL.block<=0){""")
r("""    QUAL.jump=Math.min(QUAL.ema>45?2:1,QUAL.steps.length-1-QUAL.lvl);""","""    QUAL.jump=Math.min(QUAL.ema>45?2:1,low-QUAL.lvl);""")
r("""  else if(QUAL.easy>=QUAL.wait&&QUAL.lvl>0){""","""  else if(QUAL.easy>=(under?QUAL.wait:Math.max(60,QUAL.wait))&&QUAL.lvl>0){""")

# ---------- 2. remembered under a new key ----------
r("""function qualKeep(){ QUAL.kept=QUAL.lvl; try{ localStorage.setItem('realmstead.qual',String(QUAL.lvl)); }catch(e){} }""",
  """function qualKeep(){ QUAL.kept=QUAL.lvl; try{ localStorage.setItem('realmstead.qual2',QUAL.lvl+','+QUAL.base); }catch(e){} }   // (edits141) a new key: the old one held sizes sunk for late frames that were not the picture's""")
r("""  if(QUAL.lvl!==best){ QUAL.lvl=best; applyQuality(); }
""","""  if(QUAL.lvl!==best){ QUAL.lvl=best; applyQuality(); } QUAL.base=best;
""")
r("""  let v=null; try{ v=localStorage.getItem('realmstead.qual'); }catch(e){} if(v!==null) return;""",
  """  let v=null; try{ v=localStorage.getItem('realmstead.qual2'); }catch(e){} if(v!==null) return;""")
r("""try{ const v=+localStorage.getItem('realmstead.qual'); if(v>0&&v<QUAL.steps.length){ QUAL.lvl=v|0; QUAL.kept=QUAL.lvl; applyQuality(); } }catch(e){}""",
  """try{ localStorage.removeItem('realmstead.qual'); const v=(localStorage.getItem('realmstead.qual2')||'').split(',').map(Number), n=QUAL.steps.length; if(v[1]>=0&&v[1]<n) QUAL.base=v[1]|0; if(v[0]>0&&v[0]<n){ QUAL.lvl=v[0]|0; QUAL.kept=QUAL.lvl; applyQuality(); } }catch(e){}""")

# ---------- a frame's own work and its drawing, told apart ----------
r("""if(!mapOpen||(mapFrameN=(mapFrameN+1)%3)===0){ renderFrame(dl,dusk); pinShaders(); } rtMark('draw');""",
  """if(!mapOpen||(mapFrameN=(mapFrameN+1)%3)===0){ const q0=performance.now(); renderFrame(dl,dusk); QUAL.pic=performance.now()-q0; pinShaders(); } rtMark('draw');""")
r("""  qualityTick(Math.max(0,now-last)); const dt=""","""  qualityTick(Math.max(0,now-last),QUAL.own,QUAL.pic); QUAL.pic=0; const dt=""")
r("""  if(net.active) mpTick(dt);
  render(dt); if(JOB.te)""","""  if(net.active) mpTick(dt); FRAME_MS.world=(FRAME_MS.world||0)*0.9+(performance.now()-_fm0)*0.1;
  render(dt); if(JOB.te)""")
r("""  fmTick(now,performance.now()-_fm0);
""","""  QUAL.own=performance.now()-_fm0; fmTick(now,QUAL.own);
""")

# ---------- 4. the frame report ----------
r("""  renderer.setRenderTarget(POST.rt); renderer.render(scene,camera);
""","""  renderer.setRenderTarget(POST.rt); renderer.render(scene,camera); POST.dc=renderer.info.render.calls; POST.tri=renderer.info.render.triangles;
""")
r("""const FM={on:false,el:null,iv:[],cpu:[],t:[],""","""const FM={on:false,el:null,iv:[],cpu:[],pic:[],t:[],""")
r("""FM.cpu.push(cpu); FM.t.push(now); }""","""FM.cpu.push(cpu); FM.pic.push(QUAL.pic); FM.t.push(now); }""")
r("""FM.cpu.splice(0,k); FM.t.splice(0,k); }""","""FM.cpu.splice(0,k); FM.pic.splice(0,k); FM.t.splice(0,k); }""")
r("""cpu=FM.cpu.slice(i).sort((a,b)=>a-b);
  if(!iv.length) return;""","""cpu=FM.cpu.slice(i).sort((a,b)=>a-b), pic=FM.pic.slice(i).sort((a,b)=>a-b), seg={};
  if(!iv.length) return; for(const k in FRAME_MS) if(FRAME_MS[k]>=0.4) seg[k]=Math.round(FRAME_MS[k]*10)/10;""")
r("""k:'perf',b:88,""","""k:'perf',b:@@BUILD@@,""")
r("""min:q(iv,0),p10:q(iv,0.1)};   // (edits88)""","""min:q(iv,0),p10:q(iv,0.1),   // (edits88)
    pic:q(pic,0.5),pic90:q(pic,0.9),nw:QUAL.nw,np:QUAL.np,base:QUAL.base,dc:POST.dc||0,tri:Math.round((POST.tri||0)/1000),seg};   // (edits141) the drawing's time; late frames the work explains, and the rest; what is drawn (tri in thousands); a frame's longest parts
  QUAL.nw=QUAL.np=0;""")
r("""VCUL,vnormGen,qualBench,""","""VCUL,vnormGen,qualBench,qualityTick,GLT,glThin,""")
