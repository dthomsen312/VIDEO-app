// ---- (edits208) letters and signs drawn once, then stamped ----
// The compass and the small map wrote every letter, number and sign anew each time they were drawn, thirty times a second and most
// of them with a soft shadow: up to 8 ms of a frame. Now each is drawn once into a small picture of its own.
const STAMP=new Map(), CMPL={cv:null,g:null,D:0,m:new Map(),n:0}, CMPW={cv:null,W:0,D:0,H:0,P:0,fade:null};
if(document.fonts&&document.fonts.addEventListener) document.fonts.addEventListener('loadingdone',()=>{ STAMP.clear(); CMPL.m.clear(); CMPW.cv=null; });
// a sign drawn about (0,0), r to each side of it, at d dots a unit; kept by its key
function stampOf(key,r,d,draw){ let s=STAMP.get(key); if(s) return s; if(STAMP.size>200) STAMP.clear(); const cv=document.createElement('canvas'), n=Math.ceil(r*2*d); cv.width=cv.height=n; const g=cv.getContext('2d'); g.setTransform(d,0,0,d,n/2,n/2); g.textAlign='center'; draw(g); s={cv,w:n/d}; STAMP.set(key,s); return s; }
const stampAt=(g,s,x,y,k)=>{ const w=s.w*(k||1); g.drawImage(s.cv,x-w/2,y-w/2,w,w); };
// a line of small letters on the compass, in one of forty places of one picture: the place used longest ago is written anew
function labelAt(g,text,x,y,D){ const L=CMPL, w=128, h=24; if(!L.cv||L.D!==D){ L.cv=document.createElement('canvas'); L.cv.width=w*4*D; L.cv.height=h*10*D; L.g=L.cv.getContext('2d'); L.D=D; L.m.clear(); }
  let e=L.m.get(text); if(!e){ let i=L.m.size; if(i>=40){ let old=null; for(const q of L.m) if(!old||q[1].t<old[1].t) old=q; i=old[1].i; L.m.delete(old[0]); } e={i,t:0}; L.m.set(text,e);
    const c=L.g, X=(i%4)*w, Y=(i>>2)*h; c.setTransform(D,0,0,D,0,0); c.clearRect(X,Y,w,h); c.save(); c.beginPath(); c.rect(X,Y,w,h); c.clip(); c.textAlign='center'; c.textBaseline='middle'; c.shadowColor='rgba(0,0,0,.9)'; c.shadowBlur=4; c.font='700 11px Nunito,sans-serif'; c.fillStyle='#fff'; c.fillText(text,X+w/2,Y+h/2); c.restore(); }
  e.t=++L.n; g.drawImage(L.cv,(e.i%4)*w*D,(e.i>>2)*h*D,w*D,h*D,x-w/2,y-h/2,w,h); }
// the compass's signs, each drawn about (0,0) in its colour
const cmpEdge=g=>{ g.lineWidth=1.5; g.strokeStyle='#0c0a07'; g.stroke(); }, CMPG={
  dia:g=>{ g.beginPath(); g.moveTo(0,-8); g.lineTo(8,0); g.lineTo(0,8); g.lineTo(-8,0); g.closePath(); g.fill(); cmpEdge(g); },
  dot:g=>{ g.beginPath(); g.arc(0,0,5,0,6.2832); g.fill(); cmpEdge(g); },
  foe:g=>{ g.beginPath(); g.moveTo(-6,-9); g.lineTo(6,-9); g.lineTo(0,1); g.closePath(); g.fill(); },
  chest:g=>{ g.fillRect(-5,-4,10,8); g.fillStyle='#0c0a07'; g.fillRect(-5,-1,10,1.5); g.fillRect(-1.5,-2,3,4); },
  fire:g=>{ g.beginPath(); g.moveTo(0,-8); g.quadraticCurveTo(8,0,4,5); g.quadraticCurveTo(0,8,-4,5); g.quadraticCurveTo(-8,0,0,-8); g.fill(); },
  town:g=>{ g.fillRect(-6,-3,12,8); g.fillRect(-6,-7,3,5); g.fillRect(-1.5,-7,3,5); g.fillRect(3,-7,3,5); }};
// the letters and strokes all the way round, once: P wide, which is a whole turn, its ends meeting
function cmpStrip(W,H,D){ const C=CMPW; C.W=W; C.H=H; C.D=D; C.P=Math.round(6.2832/2.5*W*D)/D; const cv=C.cv=document.createElement('canvas'); cv.width=Math.round(C.P*D); cv.height=Math.round(H*D); const g=cv.getContext('2d'), y0=17; g.setTransform(D,0,0,D,0,0); g.textAlign='center'; g.textBaseline='middle'; g.shadowColor='rgba(0,0,0,.9)'; g.shadowBlur=4;
  for(let i=0;i<=48;i++){ const x=i/48*C.P, big=i%6===0, q=i%48; g.globalAlpha=big?0.9:0.42; g.fillStyle='#fff'; if(q%12===0){ g.font='800 16px "Baloo 2",sans-serif'; g.fillStyle=q===0?'#ffd24d':'#fff'; g.fillText(['N','E','S','W'][q/12],x,y0+1); } else if(big){ g.font='700 10px Nunito,sans-serif'; g.fillText(['NE','SE','SW','NW'][(q-6)/12],x,y0+1); } else g.fillRect(x-0.75,y0-4,1.5,8); } }
function compassDraw(){ if((CMP.n=(CMP.n+1)&1)) return; const cv=$('compass'), W=cv.clientWidth, H=cv.clientHeight; if(!W) return; const D=Math.min(2,window.devicePixelRatio||1), C=CMPW; if(cv.width!==Math.round(W*D)||cv.height!==Math.round(H*D)){ cv.width=Math.round(W*D); cv.height=Math.round(H*D); C.fade=null; }
  const g=cv.getContext('2d'); g.setTransform(D,0,0,D,0,0); g.globalAlpha=1; g.clearRect(0,0,W,H); if(!C.cv||C.W!==W||C.H!==H||C.D!==D) cmpStrip(W,H,D);
  const head=Math.atan2(Math.sin(cam.yaw),-Math.cos(cam.yaw)), span=2.5, y0=17, wrap=a=>{ while(a>Math.PI) a-=6.28319; while(a<-Math.PI) a+=6.28319; return a; };
  // the strip under the mark, faded to both sides
  { const h=((head%6.2832)+6.2832)%6.2832, x=Math.round((W/2-h/6.2832*C.P)*D)/D; for(let k=-1;k<2;k++) if(x+k*C.P<W&&x+(k+1)*C.P>0) g.drawImage(C.cv,x+k*C.P,0,C.P,H);
    if(!C.fade){ const f=C.fade=g.createLinearGradient(0,0,W,0); f.addColorStop(0,'rgba(0,0,0,0)'); f.addColorStop(5/W,'rgba(0,0,0,0)'); f.addColorStop(62/W,'#000'); f.addColorStop(1-62/W,'#000'); f.addColorStop(1-5/W,'rgba(0,0,0,0)'); f.addColorStop(1,'rgba(0,0,0,0)'); }
    g.globalCompositeOperation='destination-in'; g.fillStyle=C.fade; g.fillRect(0,0,W,H); g.globalCompositeOperation='source-over'; }
  const X=b=>W/2+wrap(b-head)/span*W, vis=x=>x>10&&x<W-10, fade=x=>clamp((W/2-Math.abs(x-W/2))/60,0,1), to=(x,z)=>Math.atan2(x-player.x,-(z-player.z)), lx=[];
  const put=(x,z,col,kind,label,clampIt,k,draw)=>{ let px=X(to(x,z)); const off=!vis(px); if(off){ if(!clampIt) return; px=wrap(to(x,z)-head)<0?14:W-14; } g.globalAlpha=off?1:Math.max(clampIt?0.95:0.15,fade(px));
    stampAt(g,stampOf('c|'+kind+'|'+col+'|'+D,16,D,q=>{ q.shadowColor='rgba(0,0,0,.9)'; q.shadowBlur=4*D/2; q.fillStyle=col; (draw||CMPG[kind])(q); }),px,y0,k); if(label&&!off&&!lx.some(q=>Math.abs(q-px)<52)){ lx.push(px); labelAt(g,label,px,y0+19,D); } };
  // (far off to the nearest five metres: a number one can read, not one that runs)
  const dist=(x,z)=>{ const d=Math.hypot(x-player.x,z-player.z); return d>999?(d/1000).toFixed(1)+' km':(d>100?Math.round(d/5)*5:Math.round(d))+' m'; };
  for(const m of mobs){ if(m.dead) continue; if(m.enemy===player||m.chasing>0){ const d=Math.abs(m.x-player.x)+Math.abs(m.z-player.z); if(d<70) put(m.x,m.z,'#ff5646','foe','',true); } }
  const W0=pth().wp; if(W0) put(W0.x,W0.z,'#63c7ff','dia',dist(W0.x,W0.z),true,0.875);
  if(PT.at&&Math.hypot(PT.at.x-player.x,PT.at.z-player.z)>2.6) put(PT.at.x,PT.at.z,'#ffd24d','dia',dist(PT.at.x,PT.at.z),true,(7.5+Math.sin(performance.now()/280)*0.8)/8);
  for(const c of CMP.ch||[]) if(!chTaken(c)) put(c.x,c.z,CH_TIER[c.tier].c,'chest');
  const hf=myNearFire(); if(hf&&Math.hypot(hf.x-player.x,hf.z-player.z)>25&&hf!==PT.at) put(hf.x,hf.z,'#ff9a3c','fire',dist(hf.x,hf.z));
  for(const p of colony?pouchList():[]) put(p.x,p.z,pouchCol(p),'pouch',dist(p.x,p.z),true,1,q=>pouchGlyph(q,0,0,6,pouchCol(p)));
  for(const [,m] of SHOPM) if(m.full>=0.5&&Math.hypot(m.x-player.x,m.z-player.z)>4) put(m.cx,m.cz,'#ffc83a','dot');
  for(const j of colony?jobsState().jobs:[]) if(j.to&&j.to!==PT.at) put(j.to.x,j.to.z,'#b9f08a','dot',dist(j.to.x,j.to.z));
  for(const c of CITIES){ if(!c.found||Math.hypot(c.x-player.x,c.z-player.z)<c.R) continue; const F=c.t&&facById[c.t.fac]; put(c.x,c.z,F?F.color:'#bdb5a3','town',townName(c)); }
  g.globalAlpha=1; g.fillStyle='#ffd24d'; g.beginPath(); g.moveTo(W/2-5,0); g.lineTo(W/2+5,0); g.lineTo(W/2,6); g.closePath(); g.fill();
}
