// ---- (edits143) your place in the world (the owner, 26 December: "Players should be playing a tycoon that genuinely feels
// like there is a lot of social mobility and upward mobility for the player to navigate, and to make it always feel even if
// you're smart enough, even if you're starting at the bottom with nothing. You'll be able to figure it out.") ----
// One measure of where you stand, worked out afresh from what you have done and hold (nothing of it is saved but the
// highest step you have been told of, pth().st). Each way of life adds to it, up to a most of its own: paid work, the
// shops you hold, land if you rule, rank if you serve, fires won in war, your own renown. Seven steps on it, and the
// world's people treat you by the step: a Stranger is moved along by a guard; from a Notable on they stop and dip the
// head, then bow, then bow deep, one after another, once a day each.
const stI=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const STEPS=[
  {n:'Stranger',at:0,mg:0.12,ic:stI('<path d="M4 20.500 16 7" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/><circle cx="17" cy="7.500" r="4.800" fill="currentColor"/>')},
  {n:'Hand',at:3,mg:0.11,say:'The guards let you be',ic:stI('<path d="M5 20.500 13 11" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M9.500 6.200 12.300 3l8.700 7.500-2.800 3.200z" fill="currentColor"/>')},
  {n:'Freeholder',at:8,mg:0.10,say:'The shops know your name',ic:stI('<path d="M12 3 2.500 11.500h3V20.500h5v-5.500h3v5.500h5v-9h3z" fill="currentColor"/>')},
  {n:'Burgher',at:18,mg:0.08,say:'People wish you good day',ic:stI('<path d="M8.500 2.500h7L13.800 7c4 1.600 6 5.200 6 8.300 0 3.700-2.900 6-7.800 6s-7.800-2.300-7.800-6c0-3.100 2-6.700 6-8.300z" fill="currentColor"/>')},
  {n:'Notable',at:34,mg:0.06,say:'People stop for you',ic:stI('<path d="M6.500 2h4L12 6l1.500-4h4l-3 7.800h-5z" fill="currentColor"/><circle cx="12" cy="15.500" r="6.200" fill="currentColor"/>')},
  {n:'Noble',at:58,mg:0.04,say:'People bow to you',ic:stI('<path d="M12 2 20.500 4.800v6.700c0 5.200-3.600 8.700-8.500 10.500-4.900-1.800-8.500-5.300-8.500-10.500V4.800z" fill="currentColor"/>')},
  {n:'Sovereign',at:100,mg:0.02,say:'The world bows to you',ic:stI('<path d="M2.500 7l5 4.300L12 3l4.500 8.300 5-4.300-2 13h-15z" fill="currentColor"/>')}];
// the most each way of life can bring; land by the greatest of your fires, then the fires beside it; service by rank
const WAYS={work:{n:'Work',cap:30},trade:{n:'Trade',cap:60},land:{n:'Land',cap:60},service:{n:'Service',cap:45},war:{n:'War',cap:40},renown:{n:'Renown',cap:20}};
const LAND_PT=[1,3,6,14,24,34], RANK_PT=[0,4,14,28,45], STAND={at:-1e9,m:null,t:0,hud:'',pg:''};
const landPt=k=>k<0?0:LAND_PT[Math.min(k,5)]+Math.max(0,k-5)*2;
function tradePt(){ return 0; }
function standWays(){
  const p=pth(), c=p.c, F=player.fac&&facById[player.fac], W={work:0,trade:0,land:0,service:0,war:0,renown:0};
  W.work=(c.jobdone||0)*1.5; W.trade=tradePt(); W.war=(c.won||0)*8; W.renown=p.l-1;
  if(ownsRealm()){ const L=facTowers(player.fac); if(L.length) W.land=landPt(L.reduce((m,t)=>Math.max(m,t.tier),0))+Math.min(20,(L.length-1)*3); }
  else if(F) W.service=RANK_PT[rankOf(F)];
  for(const k in W) W[k]=Math.min(WAYS[k].cap,W[k]);
  return W; }
// where you stand: the step, the points, what the next step asks and how far along you are (looked up once a second)
function myStep(now){
  const t=performance.now(); if(!now&&STAND.m&&t-STAND.at<1000) return STAND.m;
  STAND.at=t; const w=standWays(); let pts=0, i=0; for(const k in w) pts+=w[k]; STEPS.forEach((s,j)=>{ if(pts>=s.at) i=j; });
  const nx=STEPS[i+1]; return STAND.m={i,pts,w,next:nx?nx.at:null,frac:nx?(pts-STEPS[i].at)/(nx.at-STEPS[i].at):1}; }
// a step up is told once, large; one lost is shown, not told
function standTick(dt){
  STAND.t-=dt; if(STAND.t>0||!skills||!player||!player.alive||INTRO.on) return; STAND.t=0.5;
  const m=myStep(), p=pth();
  if(m.i>(p.st||0)){ p.st=m.i; const S=STEPS[m.i]; banner(S.n,S.say,'chapter'); flash('#ffd24d',0.22); for(const q of ['#ffd24d','#fff3c4']) burst(player.x,player.y+1.8,player.z,q,16); sfx('quest'); chron('👣','You rise to '+S.n,'#ffd24d',1); const e=$('stchip'); e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); }
  const k=m.i+'|'+m.frac.toFixed(2); if(k!==STAND.hud){ STAND.hud=k; const e=$('stchip'); e.hidden=false; e.style.setProperty('--p',(m.frac*100).toFixed(0)+'%'); e.innerHTML=STEPS[m.i].ic+STEPS[m.i].n; }
  if(!$('place').hidden) renderPlace(); }
// what each way has brought you, and what it would take to bring more
function wayRows(){
  const m=myStep(1), c=pth().c, F=player.fac&&facById[player.fac], own=ownsRealm(), L=own?facTowers(player.fac):[], top=L.reduce((a,t)=>Math.max(a,t.tier),-1), r=F&&!own?rankOf(F):-1, out=[];
  const row=(k,now,next,gain)=>out.push({k,n:WAYS[k].n,v:m.w[k],cap:WAYS[k].cap,now,next:m.w[k]<WAYS[k].cap?next:'',gain:Math.round(Math.min(gain,WAYS[k].cap-m.w[k])*10)/10});
  row('work',(c.jobdone||0)+' paid job'+(c.jobdone===1?'':'s'),'A paid job',1.5);
  row('trade',...tradeRow());
  row('land',top<0?'None':TIERS[top].name+(L.length>1?' · '+L.length+' fires':''),top<0?(F?'A realm of your own':'Light a torch'):top<TOP_TIER?TIERS[top+1].name:'Another fire',top<0?1:top<TOP_TIER?landPt(top+1)-landPt(top):3);
  if(!net.active||m.w.service) row('service',r<0?own?'You rule':'None':RANKS[r].name+' of '+F.name,own?'':r<0?'Serve a realm':r<4?RANKS[r+1].name:'',r<0?4:r<4?RANK_PT[r+1]-RANK_PT[r]:0);
  row('war',(c.won||0)+' fire'+(c.won===1?'':'s')+' won','Win a fire',8);
  row('renown','Level '+pth().l,'Level '+(pth().l+1),1);
  return out; }
function tradeRow(){ return ['None','',0]; }
function renderPlace(){
  const m=myStep(1), S=STEPS[m.i], n1=x=>String(Math.round(x*10)/10);
  let h='<div class="pstair">'+STEPS.map((s,i)=>'<div class="pst'+(i<m.i?' was':i===m.i?' on':'')+'" data-n="'+s.n+'" style="--h:'+i+'">'+s.ic+'<b>'+s.n+'</b><div class="psb"><i style="height:'+(i<=m.i?100:i===m.i+1?m.frac*100:0).toFixed(0)+'%"></i><em>'+s.at+'</em></div></div>').join('')+'</div>';
  h+='<div class="pnow"><b>'+n1(m.pts)+'</b>'+(m.next!==null?'<span>/ '+m.next+' '+STEPS[m.i+1].n+'</span>':'')+(S.say?'<em>'+S.say+'</em>':'')+'</div><div class="pways">'+wayRows().map(w=>'<div class="pw'+(w.v?'':' nil')+'" data-w="'+w.k+'"><b>'+w.n+'</b><span class="pwn">'+esc(w.now)+'</span><div class="pwb"><i style="width:'+(w.v/w.cap*100).toFixed(1)+'%"></i></div><span class="pwv">'+n1(w.v)+'</span><span class="pwx">'+(w.next?esc(w.next)+' <u>+'+n1(w.gain)+'</u>':'')+'</span></div>').join('')+'</div>';
  if(h!==STAND.pg||!$('place-body').firstChild){ STAND.pg=h; $('place-body').innerHTML=h; } }
// a fire won from a realm in war counts for whoever rules the realm that took it, and for anyone of it who stood by
function wonFire(old,fid,t){ if(old&&fid&&old!==fid&&fid===player.fac&&(ownsRealm()||Math.hypot(t.x-player.x,t.z-player.z)<80)) tally('won'); }
// ---- how people treat you ----
// what each does by your step: nothing, a nod, a dip of the head, a bow, a deep one. s: how far the back bends, n: the
// neck and head besides (radians); T: how long it takes. Your own people think a little more of you than strangers do;
// soldiers dip the head at most, kings nod to a Noble; nobody does in a realm too unhappy to care (edits138), at war with
// you, or after you for a theft
const GRK={nod:{T:1.1,s:0.05,n:0.5},dip:{T:1.6,s:0.22,n:0.5,stop:1},bow:{T:2.3,s:0.95,n:0.2,stop:1},deep:{T:3,s:1.5,n:0.25,stop:1},eye:{T:2.2,s:0,n:0,stop:1}};
const GR_BY=['','','nod','nod','dip','bow','deep'], GR_SAY=['','','','Good day.','An honour.','Your grace.','Your majesty.'], GREET={t:0,say:-1e9,eye:-1e9,L:[]};
const GR_BONE=['spine_01','spine_02','spine_03','neck_01','Head','upperarm_l','upperarm_r'], _grA=new THREE.Vector3(), _grQ=new THREE.Quaternion();
function greetKind(m){
  const i=myStep().i, own=m.fac===player.fac&&ownsRealm(), k=own?Math.max(i,4):i, guard=m.kind==='soldier'||m.job==='guard';
  if(m.kind==='king') return k>=5?'nod':'';
  if(guard) return k>=4?'dip':k>=2?'nod':i===0&&time-GREET.eye>0.07?'eye':'';
  return GR_BY[k]; }
function greetTick(dt){
  for(let i=GREET.L.length-1;i>=0;i--){ const m=GREET.L[i], g=m.greet; if(g&&!m.dead){ g.t+=dt; if(g.t<g.T) continue; m.greet=null; } GREET.L.splice(i,1); }
  GREET.t-=dt; if(GREET.t>0||!player.alive||INTRO.on) return; GREET.t=0.2;
  const day=Math.floor(time), near=[];
  for(const m of mobs){ if(!m.ppl||m.greetD===day||m.greet) continue; const d=Math.hypot(m.x-player.x,m.z-player.z); if(d<5.5) near.push([d,m]); }
  near.sort((a,b)=>a[0]-b[0]);
  for(const [,m] of near){
    if(m.job==='child'||m.working||m.pose||m.enemy||m.threat||m.armed||m.swing>0||m.role==='army'||m.pup&&m.moving||bandOf(m.fac)===0||hostileToPlayer(m.fac,m)||!sees23(m)) continue;
    const F=facById[m.fac]; if(F&&grudgeOf(F,MY_ID)>time) continue;
    const k=greetKind(m); if(!k) continue;
    m.greetD=day; m.greet={k,t:0,T:GRK[k].T}; GREET.L.push(m); GREET.t=1.1;
    const now=performance.now(), i=myStep().i;
    if(k==='eye'){ GREET.eye=time; say23(m,'Move along.'); }
    else if(GR_SAY[i]&&now-GREET.say>7000&&!SAY23.length){ GREET.say=now; say23(m,GR_SAY[i]); }
    return; } }
// they stand still for it and turn to you, unless something else comes up
function greetHold(m){
  if(m.enemy||m.threat||m.hurt>0){ m.greet=null; return false; }
  if(!GRK[m.greet.k].stop) return false;
  m.moving=false; m.speedNow=0; m.face=Math.atan2(player.x-m.x,player.z-m.z); return true; }
// the back, neck and head bent forward over the hips, each a share, after the figure's own motion has been laid on; the
// arms hang from the shoulders as it goes down (one with a tool in its hand less, or the tool would go into the ground)
function greetBend(m,F){
  const g=m.greet, K=GRK[g.k], M=F.model, u=Math.min(1,g.t/g.T), e=u<0.4?smooth(0.08,0.4,u):1-smooth(0.68,1,u); if(e<0.002||!K.n) return;
  const r=F.g.rotation.y; _grA.set(Math.cos(r),0,-Math.sin(r)); if(!M.bq) M.bq=GR_BONE.map(()=>new THREE.Quaternion());
  GR_BONE.forEach((n,i)=>{ const b=M.bones[M.B.idx[n]]; M.bq[i].copy(b.quaternion); b.parent.getWorldQuaternion(_pplQ1); _pplQ2.setFromAxisAngle(_grA,e*(i<3?K.s/3:i<5?K.n/2:-K.s*(i===6&&m.toolMesh?0.4:0.85))); b.quaternion.premultiply(_grQ.copy(_pplQ1).invert().multiply(_pplQ2).multiply(_pplQ1)); });
  M.bent=1; }
function greetRise(M){ M.bent=0; GR_BONE.forEach((n,i)=>M.bones[M.B.idx[n]].quaternion.copy(M.bq[i])); }
