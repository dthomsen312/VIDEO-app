// ---- (edits217) a horse's jump ----
// (the owner's recording, 31 December: the horse goes up and its legs gallop on in the air, as if it floated) One motion, read not by the clock but by how the
// horse goes up and comes down: 0 off the ground, .5 at the top, 1 about to land. Off its hind legs, the forelegs folded under the chest, the hind legs drawn
// up after them, the neck stretched over the top, down on its forefeet
const LEAP={N:20,
  // the share of the jump; how high the toe is and how far ahead of where it stands (of the leg's length), how the foot is turned, how far the blade swings
  f:[[0,0.30,0.12,1.35,-0.20],[0.2,0.50,0.22,2.05,-0.34],[0.5,0.53,0.25,2.15,-0.36],[0.74,0.33,0.40,1.0,-0.38],[1,0.03,0.46,-0.05,-0.34]],
  h:[[0,0,-0.60,0.85,0],[0.2,0.17,-0.62,1.2,0],[0.5,0.32,-0.38,1.35,0],[0.78,0.38,-0.16,1.2,0],[1,0.27,0.10,0.45,0]],
  neck:[[0,-0.05],[0.3,0.09],[0.55,0.13],[1,0.02]]};
// a row of such points read at any share of the way, smoothly through each
function leapOf(K,u){ let i=0; while(i<K.length-2&&u>K[i+1][0]) i++; const a=K[Math.max(0,i-1)], b=K[i], c=K[i+1], d=K[Math.min(K.length-1,i+2)], h=c[0]-b[0], t=Math.min(1,Math.max(0,(u-b[0])/h)), t2=t*t, t3=t2*t;
  return b.slice(1).map((v,j)=>{ const k=j+1; return v*(2*t3-3*t2+1)+(c[k]-a[k])/((c[0]-a[0])||1)*h*(t3-2*t2+t)+c[k]*(3*t2-2*t3)+(d[k]-b[k])/((d[0]-b[0])||1)*h*(t3-t2); }); }
function leapMake(G){ const Q=[], T=[], H=G.H, nk=['Neck1','Neck2','Neck3'].map(n=>G.id(n)).filter(i=>i>=0), hd=G.id('Head'), tl=G.id('Tail1');
  for(let i=0;i<=LEAP.N;i++){ const u=i/LEAP.N, q=G.q0.map(x=>x.slice()), t=G.t0.map(x=>x.slice()), n=leapOf(LEAP.neck,u)[0]; for(const b of nk) q[b]=gMul(q[b],gRx(n)); if(hd>=0) q[hd]=gMul(q[hd],gRx(-n*1.4)); if(tl>=0) q[tl]=gMul(q[tl],gRx(0.42-0.25*u));
    const W=gFK(G.par,q,t); G.L.forEach((l,k)=>{ const [up,ah,pt,sg]=leapOf(l.f?LEAP.f:LEAP.h,Math.max(0,u-(k&1?0.045:0))); l.x=W.p[l.c[0]][0]; gaitLeg(G,l,q,t,W,[up*H,l.toe[2]+ah*H],pt,l.f?sg:0); }); Q.push(q); T.push(t); }
  return gaitTracks(G,Q,T,LEAP.N); }
// how far a ridden horse is through its jump (B.lu) and how much of it shows (B.leap); your own by your own fall, a friend's by how its height goes
function leapStep(B,m,dt){ const y=m.y||0, own=player&&player.riding===m, f=beastGround(m,m.x,m.z), off=y-(f===null?groundAt(m.x,m.z):f); if(!own&&dt>0) B.lv=B.ly===undefined?0:lerp(B.lv||0,clamp((y-B.ly)/dt,-20,12),Math.min(1,dt*14)); B.ly=y;
  // (a hop over a bump at a gallop is no jump)
  const v=own?player.vy:B.lv||0, air=!!m.ridden&&(own?!player.grounded&&!player.swimming&&(B.air||v>3||off>0.35):off>0.22&&Math.abs(v)>0.5);
  if(air){ if(!B.air){ B.air=true; B.l0=Math.max(5,v); } let u=clamp(0.5-0.5*v/B.l0,0,1); if(v<0) u=Math.max(u,1-0.5*clamp(off/0.9,0,1)); B.lu=u; }
  // down again: it goes on with the forefoot that comes down first
  else if(B.air){ B.air=false; if(B.cur&&B.cur.getClip().o){ const c=B.cur.getClip(); B.cur.time=gFr(c.o[3]+0.02)*c.duration; B.ph=B.cur.time; B.lu=1; } }
  B.leap=clamp((B.leap||0)+(air?dt*26:-dt*9),0,1); return B.leap; }
// its share of the motion, over whatever else the horse is doing (its other motions give way by as much)
function leapPlay(B){ const k=B.leap||0; if(!(k>0)){ if(B.jp){ B.jp=false; B.acts.Jump.stop(); } return; } if(!B.C.Jump) return; const a=B.acts.Jump||(B.acts.Jump=B.mixer.clipAction(B.C.Jump)); if(!B.jp){ B.jp=true; a.reset(); a.play(); }
  a.timeScale=0; a.time=B.lu*0.9999*a.getClip().duration; a.setEffectiveWeight(k); for(const o of [B.cur,B.prev,B.shot]) if(o) o.setEffectiveWeight(o.getEffectiveWeight()*(1-k)); }
