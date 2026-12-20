# edits55: a friend drawn walking as they walk (the owner, 20 December: "It's literally unplayable because it's so choppy
# and so laggy"). Where a friend is came about every 100 ms (sent on a timer that ran with the frames), was taken up only
# on a 100 ms timer (online.js firePeers: the newest kept, the rest dropped), and their figure ran after the newest place
# each frame (a tenth to a fifth of the way a frame), fast when far behind and slow when near: a lurch with every update.
# A friend walking a steady 5 m/s was drawn at a median 3.65 m/s, 74% of frames over a third too fast or too slow
# (tests/online/motion.test.mjs). Now each place goes with the moment it was sent (ts, the sender's clock), is kept the
# moment it comes (onPres: each 'pres' as it arrives, not batched), and a friend is drawn where they were 140 ms ago by
# their own clock, between the two places either side of that moment (presAt); a little past the newest place when one
# comes late (at most 120 ms on), still at the last place when they stand still. Their clock is mapped to ours by the
# quickest a place has come in the last 3 s (presSnap), and the mapping eases to a new value at a tenth of real time.
# A place sent after a pause (nothing changed for 250 ms) starts from where they stood 100 ms before it. The figure eases
# onto the drawn place in about 40 ms, so a place that came late is joined, not jumped to; over 15 m it is jumped to.
# The players' list is written again only when what it shows changes (it was rewritten with every place that came).
r("""        case 'pres': { const o=others.get(m.peer); if(o){ o.p=m.p||{}; firePeers(); } return; }""",
  """        case 'pres': { const o=others.get(m.peer); if(o){ o.p=m.p||{}; for(const h of presH.slice()) safe(h,m.peer,o.p); firePeers(); } return; }""")
r("""  const topicH=Object.create(null), peerH=[], connH=[], pending=new Map(), names=new Map([[uid,name]]);""",
  """  const topicH=Object.create(null), peerH=[], connH=[], presH=[], pending=new Map(), names=new Map([[uid,name]]);""")
r("""      onPeers(fn){ peerH.push(fn); setTimeout(()=>safe(fn,{peers:peers(),joined:[],left:[],updated:[]}),0); return ()=>{ const i=peerH.indexOf(fn); if(i>=0) peerH.splice(i,1); }; },
      connected:()=>up,""",
  """      onPeers(fn){ peerH.push(fn); setTimeout(()=>safe(fn,{peers:peers(),joined:[],left:[],updated:[]}),0); return ()=>{ const i=peerH.indexOf(fn); if(i>=0) peerH.splice(i,1); }; },
      // (edits55) each player's presence the moment it comes in: (peer, presence)
      onPres(fn){ presH.push(fn); return ()=>{ const i=presH.indexOf(fn); if(i>=0) presH.splice(i,1); }; },
      connected:()=>up,""")
# the moment a place was sent goes with it (not in the comparison, so a player standing still sends nothing new)
r("""  const sig=JSON.stringify(pr); if(!force&&sig===MP.lastPres) return;
  MP.lastPres=sig; MP.room.presence(pr).catch(()=>{});""",
  """  const sig=JSON.stringify(pr); if(!force&&sig===MP.lastPres) return;
  MP.lastPres=sig; if(pr.x!==undefined) pr.ts=Math.round(performance.now()); MP.room.presence(pr).catch(()=>{});""")
# ten a second on average, whatever the frames
r("""  MP.presT-=dt; if(MP.presT<=0){ MP.presT=0.1; sendPresence(); }""",
  """  MP.presT-=dt; if(MP.presT<=0){ MP.presT+=0.1; if(MP.presT<=0) MP.presT=0.1; sendPresence(); }""")
r("""  R.onPeers(()=>{ if(MP.inWorld) refreshPeers(); },()=>{});""",
  """  R.onPeers(()=>{ if(MP.inWorld) refreshPeers(); },()=>{});
  if(R.onPres) R.onPres((peer,p)=>{ const a=MP.avatars.get(peer); if(a&&MP.inWorld) presSnap(a,p); });""")
r("""const tagV=new THREE.Vector3();
function mpRender(dt){""",
  """// (edits55) a friend's places as they were sent, and where they were at a moment of their own clock
const PRES_D=140, PRES_X=120;
function presSnap(a,p){
  if(p.x===undefined||p.py===undefined) return;
  const rt=performance.now(), ts=typeof p.ts==='number'&&isFinite(p.ts)?p.ts:rt, S=a.snaps||(a.snaps=[]), O=a.offs||(a.offs=[]);
  const s={t:ts,x:+p.x,y:+p.py,z:+p.z,f:+p.f||0}, last=S[S.length-1];
  if(last&&s.t<=last.t) return;
  // after a pause in what they sent they stood at their last place until just before this one
  if(last&&s.t-last.t>250) S.push({t:s.t-100,x:last.x,y:last.y,z:last.z,f:last.f});
  S.push(s); while(S.length>10) S.shift();
  O.push([rt,rt-ts]); while(O.length&&(O[0][0]<rt-3000||O.length>40)) O.shift();
  let off=Infinity; for(const o of O) if(o[1]<off) off=o[1];
  a.off=off; if(a.offS===undefined) a.offS=off;
}
function presAt(a,T,out){
  const S=a.snaps, n=S.length; let i=n-1;
  if(T>=S[i].t){
    const s=S[i], p=n>1?S[i-1]:null, k=p&&s.t>p.t?Math.min(T-s.t,PRES_X)/(s.t-p.t):0;
    if(!p||k<=0||Math.hypot(s.x-p.x,s.z-p.z)>15){ out.x=s.x; out.y=s.y; out.z=s.z; out.f=s.f; return; }
    out.x=s.x+(s.x-p.x)*k; out.y=s.y+(s.y-p.y)*k; out.z=s.z+(s.z-p.z)*k; out.f=s.f; return;
  }
  while(i>0&&S[i-1].t>T) i--;
  if(i===0){ const s=S[0]; out.x=s.x; out.y=s.y; out.z=s.z; out.f=s.f; return; }
  const p=S[i-1], s=S[i], k=(T-p.t)/(s.t-p.t);
  if(Math.hypot(s.x-p.x,s.z-p.z)>15){ const q=k<0.5?p:s; out.x=q.x; out.y=q.y; out.z=q.z; out.f=q.f; return; }
  out.x=p.x+(s.x-p.x)*k; out.y=p.y+(s.y-p.y)*k; out.z=p.z+(s.z-p.z)*k;
  let df=s.f-p.f; df=((df+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; out.f=p.f+df*k;
}
const presO={x:0,y:0,z:0,f:0};
const tagV=new THREE.Vector3();
function mpRender(dt){""")
r("""    const dx=a.tx-a.x, dz=a.tz-a.z, d=Math.hypot(dx,dz);
    if(!a.placed||d>15){ a.x=a.tx; a.z=a.tz; a.y=a.ty; a.placed=true; }
    else { const k=Math.min(1,dt*12); a.x+=dx*k; a.z+=dz*k; a.y+=(a.ty-a.y)*k; a.walk+=d*k*0.55; }""",
  """    if(a.snaps&&a.snaps.length){
      // where they were a moment ago by their own clock, eased onto in about 40 ms
      const ms=dt*1000, lim=ms*0.1; a.offS+=clamp(a.off-a.offS,-lim,lim);
      presAt(a,performance.now()-a.offS-PRES_D,presO);
      const dx=presO.x-a.x, dz=presO.z-a.z, d=Math.hypot(dx,dz);
      if(!a.placed||d>15){ a.x=presO.x; a.z=presO.z; a.y=presO.y; a.placed=true; a.faceS=presO.f; }
      else { const k=Math.min(1,dt*25); a.x+=dx*k; a.z+=dz*k; a.y+=(presO.y-a.y)*k; a.walk+=d*k*0.55; }
      a.tfaceI=presO.f;
    } else {
    const dx=a.tx-a.x, dz=a.tz-a.z, d=Math.hypot(dx,dz);
    if(!a.placed||d>15){ a.x=a.tx; a.z=a.tz; a.y=a.ty; a.placed=true; }
    else { const k=Math.min(1,dt*12); a.x+=dx*k; a.z+=dz*k; a.y+=(a.ty-a.y)*k; a.walk+=d*k*0.55; }
    a.tfaceI=undefined; }""")
r("""    a.faceS=angLerp(a.faceS,a.tface,dt*12); R.g.rotation.y=a.faceS;""",
  """    a.faceS=a.tfaceI!==undefined?angLerp(a.faceS,a.tfaceI,Math.min(1,dt*25)):angLerp(a.faceS,a.tface,dt*12); R.g.rotation.y=a.faceS;""")
# the players' list written again only when what it shows changes
r("""  box.innerHTML='<div class="h"><span>Shared world · '""", """  const html='<div class="h"><span>Shared world · '""")
r("""(r.host?' <span class="muted">· hosting</span>':'')+'</span></div>'; }).join('');
}""", """(r.host?' <span class="muted">· hosting</span>':'')+'</span></div>'; }).join('');
  if(box._html!==html){ box._html=html; box.innerHTML=html; }
}""")
