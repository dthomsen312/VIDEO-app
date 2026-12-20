# edits57: the host's people and animals drawn walking as they walk on a friend's screen (the owner, 20 December: "It's
# literally unplayable because it's so choppy and so laggy"). The host sends where its people and animals are four times
# a second (those within 170 m of a guest; the rest every 2 s), and a guest's copy of each ran after the newest place, seven
# times its distance a second, fast just after each message and slow before the next, and turned at once to the newest
# facing (tests/online/motion.test.mjs, the second test). Now each message goes with the moment it was sent (ts, the host's
# clock) and a guest draws each one where it was 320 ms ago by the host's clock, between the places either side of that
# moment (presAt, as a friend is drawn, edits55; up to 250 ms past the newest when a message comes late), eased onto in
# about 40 ms and turned smoothly. The host's clock is mapped to the guest's as a friend's is, afresh for a new host. One
# whose places come over 600 ms apart (far from every guest) is chased as before.
r("""  sendChunks({t:'mobs'},{g:gone,a});""", """  sendChunks({t:'mobs',ts:Math.round(performance.now())},{g:gone,a});""")
r("""    case 'mobs': applyMobs(d.a||[],d.g||[]); return;""", """    case 'mobs': applyMobs(d.a||[],d.g||[],d.ts); return;""")
r("""function applyMobs(list,gone){
  const now=performance.now();""", """const MOB_D=320;
function applyMobs(list,gone,ts){
  const now=performance.now(), hasTs=typeof ts==='number'&&isFinite(ts);
  // (edits57) the host's clock mapped to ours by the quickest a message came in the last 3 s; a new host has a clock of its own
  if(hasTs){
    if(MP.mobClock!==MP.hostPeer){ MP.mobClock=MP.hostPeer; MP.mobOffs=[]; MP.mobOff=undefined; MP.mobOffS=undefined; for(const m of MP.pups.values()) m.snaps=null; }
    const O=MP.mobOffs; O.push([now,now-ts]); while(O.length&&(O[0][0]<now-3000||O.length>40)) O.shift();
    let off=Infinity; for(const o of O) if(o[1]<off) off=o[1];
    MP.mobOff=off; if(MP.mobOffS===undefined) MP.mobOffS=off;
  }""")
r("""    m.tx=x10/10; m.tz=z10/10; m.tface=f100/100;
""", """    m.tx=x10/10; m.tz=z10/10; m.tface=f100/100;
    if(hasTs){ const S=m.snaps||(m.snaps=[]), last=S[S.length-1];
      if(!last||ts>last.t){ if(last&&ts-last.t>600) S.length=0; S.push({t:ts,x:m.tx,y:0,z:m.tz,f:m.tface}); if(S.length>6) S.shift(); } }
""")
r("""function presAt(a,T,out){""", """function presAt(a,T,out,X){""")
r("""    const s=S[i], p=n>1?S[i-1]:null, k=p&&s.t>p.t?Math.min(T-s.t,PRES_X)/(s.t-p.t):0;""",
  """    const s=S[i], p=n>1?S[i-1]:null, k=p&&s.t>p.t?Math.min(T-s.t,X||PRES_X)/(s.t-p.t):0;""")
r("""  if(player.riding===m) return;
  const dx=m.tx-m.x, dz=m.tz-m.z, d=Math.hypot(dx,dz);
  if(d>14){ m.x=m.tx; m.z=m.tz; }
  else if(d>0.001){ const k=Math.min(1,dt*7); m.x+=dx*k; m.z+=dz*k; m.walk+=d*k; }
  m.moving=m.netMoving||d>0.15; m.face=m.tface;""",
  """  if(player.riding===m) return;
  if(m.snaps&&m.snaps.length>1&&MP.mobOffS!==undefined){
    // where it was a moment ago by the host's clock, eased onto in about 40 ms
    presAt(m,performance.now()-MP.mobOffS-MOB_D,presO,250);
    const dx=presO.x-m.x, dz=presO.z-m.z, d=Math.hypot(dx,dz), k=Math.min(1,dt*25);
    if(d>14){ m.x=presO.x; m.z=presO.z; m.face=presO.f; }
    else { m.x+=dx*k; m.z+=dz*k; m.walk+=d*k; m.face=angLerp(m.face||0,presO.f,k); }
    m.moving=m.netMoving||d*k>dt*0.3;
  } else {
  const dx=m.tx-m.x, dz=m.tz-m.z, d=Math.hypot(dx,dz);
  if(d>14){ m.x=m.tx; m.z=m.tz; }
  else if(d>0.001){ const k=Math.min(1,dt*7); m.x+=dx*k; m.z+=dz*k; m.walk+=d*k; }
  m.moving=m.netMoving||d>0.15; m.face=m.tface; }""")
r("""    MP.gcT-=dt;
""", """    MP.gcT-=dt;
    if(MP.mobOffS!==undefined){ const lim=dt*100; MP.mobOffS+=clamp(MP.mobOff-MP.mobOffS,-lim,lim); }
""")
