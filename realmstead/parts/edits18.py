# edits18: water you can hear (the owner, 19 December: "change the water sounds when you're at a still body of water
# versus when you're near the river or the ocean. A pond should sound like a pond. And a river should sound like a
# river. The ocean should feel like you're at the ocean"). One hiss played for all water, 22 m round you, is now three:
# the sea's surf, a river's babble and a pond's lapping, each heard as far as such water is.

# what water a point is in or beside: the sea's out where the land's coast value is below the shore (the river noise's
# middle line runs on through the sea, but no river is cut there), a river's (that line, where rivers are cut, with its
# banks), the sea's along the coast, or still water (a pond, a lake, a lagoon); and how loud each is
# from a place: the nearest of each kind on rings out to 70 m, the sea heard to 70 m, a river to 34 m (more for a
# fast one), still water to 18 m
r('''function waterNear(x,z){''','''function waterKind(x,z){ const c=GEN>=6?rawCont(x,z):1; if(c<0) return 'sea'; if(Math.abs(fbm(x/560,z/560,7,4)-0.5)<0.03) return 'river'; return c<0.08?'sea':'still'; }
const WMIX_R=[2.5,5,8,12,17,23,30,38,47,58,70];
function waterMix(x,z){
  const best={sea:99,river:99,still:99}; let fast=1;
  if(groundAt(x,z)<-0.45){ const k=waterKind(x,z); best[k]=0; }
  for(const r of WMIX_R){ if(r>=best.sea) break;
    for(let i=0;i<12;i++){ const a=i*0.5236+r*0.37, px=x+Math.cos(a)*r, pz=z+Math.sin(a)*r; if(groundAt(px,pz)>=-0.45) continue;
      const k=waterKind(px,pz); if(r<best[k]){ best[k]=r; if(k==='river'){ const f=riverFlow(px,pz); if(f) fast=f.speed; } } } }
  const fall=(d,R)=>{ const v=clamp(1-d/R,0,1); return v*v*(3-2*v); };
  return {sea:fall(best.sea,70),river:fall(best.river,30+fast*4),still:fall(best.still,18),near:best};
}
function waterNear(x,z){''')

# the sounds: the sea's low roar swells and falls with two slow waves (about 9 and 15 s), and the hiss of each wave
# breaking follows its roar by 1.3 s; a river's babble flutters quickly and its pitch wanders, with a bright ripple over
# it; a pond is played as it comes, in sndTick: a soft lap now and then, and once in a while a plop
r('''SND.loops={wind:loop('lowpass',360),water:loop('bandpass',650,0.5),rain:loop('highpass',2600),mur1:loop('bandpass',470,1.6),mur2:loop('bandpass',1150,2.2)};''',
  '''SND.loops={wind:loop('lowpass',360),water:loop('bandpass',650,0.5),rain:loop('highpass',2600),mur1:loop('bandpass',470,1.6),mur2:loop('bandpass',1150,2.2)};
    { const mk=(type,f,q,base)=>{ const s=ctx.createBufferSource(); s.buffer=b; s.loop=true; const fl=ctx.createBiquadFilter(); fl.type=type; fl.frequency.value=f; fl.Q.value=q; const sw=ctx.createGain(); sw.gain.value=base; const g=ctx.createGain(); g.gain.value=0; s.connect(fl); fl.connect(sw); sw.connect(g); g.connect(SND.out); s.start(0,Math.random()*1.9); return {fl,sw,g}; };
      const W={seaLo:mk('lowpass',420,0.6,0.6),seaHi:mk('bandpass',1500,0.6,0.5),riv:mk('bandpass',900,0.8,0.85),rivHi:mk('bandpass',2500,1.1,0.5),lfo:[]};
      const osc=f=>{ const o=ctx.createOscillator(); o.frequency.value=f; o.start(); W.lfo.push(o); return o; }, to=(o,depth,dst,delay)=>{ const k=ctx.createGain(); k.gain.value=depth; o.connect(k); if(delay){ const dl=ctx.createDelay(4); dl.delayTime.value=delay; k.connect(dl); dl.connect(dst); } else k.connect(dst); };
      const w1=osc(0.107), w2=osc(0.068); to(w1,0.26,W.seaLo.sw.gain); to(w2,0.16,W.seaLo.sw.gain); to(w1,0.3,W.seaHi.sw.gain,1.3); to(w2,0.18,W.seaHi.sw.gain,1.3);
      to(osc(4.3),0.08,W.riv.sw.gain); to(osc(6.7),0.05,W.riv.sw.gain); to(osc(0.7),120,W.riv.fl.frequency); to(osc(9.1),0.15,W.rivHi.sw.gain); to(osc(5.3),0.12,W.rivHi.sw.gain); to(osc(1.3),400,W.rivHi.fl.frequency);
      SND.wv=W; }''')
r('''function sTone(type,f0,f1,dur,vol,when){''','''// (edits18) a lap of still water against its shore: low filtered noise that rises softly and dies away
function sLap(f,dur,vol){
  const C=SND.ctx, t=C.currentTime, s=C.createBufferSource(), fl=C.createBiquadFilter(), g=C.createGain();
  s.buffer=SND.noise; fl.type='lowpass'; fl.frequency.setValueAtTime(f,t); fl.frequency.exponentialRampToValueAtTime(f*0.6,t+dur); fl.Q.value=1.2;
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+dur*0.3); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(fl); fl.connect(g); g.connect(SND.out); s.start(t,Math.random()*1.5); s.stop(t+dur+0.05);
}
function sTone(type,f0,f1,dur,vol,when){''')
r('''nextBird:0,nextCricket:0,nextCrackle:0};''','''nextBird:0,nextCricket:0,nextCrackle:0,nextLap:0,wmix:null,wv:null};''')
r('''  let wd=99; for(let a=0;a<6.283;a+=0.785) for(const r of [5,11,18]){ if(r>=wd) break; if(groundAt(player.x+Math.cos(a)*r,player.z+Math.sin(a)*r)<-0.45){ wd=r; break; } }
  SND.loops.water.gain.setTargetAtTime(wd<99?0.06*(1-wd/22)*(inside?0.4:1):0,t,0.5);''',
  '''  // the water about you: the sea's surf, a river's babble, a pond's lapping (edits18)
  const WM=waterMix(player.x,player.z), wk=inside?0.4:1; SND.wmix=WM; SND.loops.water.gain.setTargetAtTime(0,t,0.5);
  if(SND.wv){ const W=SND.wv; W.seaLo.g.gain.setTargetAtTime(0.11*WM.sea*wk,t,0.8); W.seaHi.g.gain.setTargetAtTime(0.045*WM.sea*wk,t,0.8); W.riv.g.gain.setTargetAtTime(0.07*WM.river*wk,t,0.6); W.rivHi.g.gain.setTargetAtTime(0.02*WM.river*wk,t,0.6); }
  if(sndOn()&&WM.still>0.05&&t>SND.nextLap){ SND.nextLap=t+0.7+Math.random()*1.9; sLap(300+Math.random()*260,0.45+Math.random()*0.35,0.05*WM.still*wk); if(Math.random()<0.06) sTone('sine',420,1250,0.06,0.03*WM.still*wk,0.2); }''')
r('''window.realmstead={makeAvatar,''','''window.realmstead={waterMix,waterKind,rawCont,fbm,roomForVillage,makeAvatar,''')
