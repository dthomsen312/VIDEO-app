# ---- one town, one day (docs/community.md, slice 4) ----
# (the owner, 27 December: "A vibrant and almost real sense of community") The bell, work, the square at noon, the children's game, the tavern's
# regulars, lanterns, the night watch: parts/day.js. Here it is put in, and what was there gives way to it.
r('function clearCities(){', rd('day.js')+'function clearCities(){')
r("folkStep(); ctrTick(dt); talkTick(dt);", "folkStep(); dayTick(dt); ctrTick(dt); talkTick(dt);")
# ---- what someone does (citizenAI): their day; the watch ----
cut("  const night=nightAmount()>0.55;\n  if(m.hidden){ if(night) return;", "// soldiers and villagers off duty walk the streets instead of through houses", "  dayAI(m,dt);   // (edits202)\n}\n")
r("  if(m.job==='guard'&&!m.st27){\n    const p=m.post;", "  if(m.nw){ nwAI(m,dt); return; }\n  if(m.job==='guard'&&!m.st27){\n    const p=m.post;")
r("function unpose(m){ if(m.pose==='sleep') FURN.dirty=true;", "function unpose(m){ if(m.poseB){ const p=m.poseB; m.poseB=null; m.sitF=null; m.pose=null; delete m.lift; m.x=p.x; m.z=p.z; return; } if(m.pose==='sleep') FURN.dirty=true;")
# ---- a town's people are made where their day has them ----
r("  c.folkQ={i:0,n:c.K.folk,g:0,d:0,D:drillers27(c),G:c.guardPosts.slice(0,4),homes,J:folkJobs(c),night:nightAmount()>0.55,fac};", "  c.folkQ={i:0,L:dayNames(c).L,g:0,d:0,D:drillers27(c),G:c.guardPosts.slice(0,4),homes,fac};")
cut("function folkMore(c){", "// (edits96) each frame, on every page: the towns whose folk are still being made go on", """function folkMore(c){
  const Q=c.folkQ, homes=Q.homes, fac=Q.fac;
  while(Q.i<Q.L.length){
    if(!folkOk()){ APPEAR.folk.add(c); return; }
    const t=performance.now(), q=Q.L[Q.i++]; if(Q.have&&Q.have.has(q.i)||!homes.includes(q.home)) continue;
    const m=folkAs(q.s,()=>makeCitizen(c,q.job,fac,q.home.door.x,q.home.door.z,q.home)); m.roll=q.roll; m.nm=q; c.folk.push(m); dayPlace(m); appearMade(t);
  }
  while(Q.g<Q.G.length){
    if(!folkOk()){ APPEAR.folk.add(c); return; }
    const t=performance.now(), gp=Q.G[Q.g++], m=folkAs(folkSeed(c,1000+Q.g),()=>makeCitizen(c,'guard',fac,gp.x,gp.z,null)); m.post=gp; c.folk.push(m); appearMade(t);
  }
  while(Q.d<Q.D.length){ if(!folkOk()){ APPEAR.folk.add(c); return; } const t=performance.now(); { const st=Q.D[Q.d++], m=folkAs(folkSeed(c,2000+Q.d),()=>drillMade27(c,fac,st,homes,2000+Q.d)); c.folk.push(m); dayPlace(m); } appearMade(t); }
  if(!folkOk()){ APPEAR.folk.add(c); return; } { const t=performance.now(); tavKeeper(c,fac); appearMade(t); }
  c.folkQ=null; APPEAR.folk.delete(c);
}
""")
r("const day27=()=>{ const t=time-Math.floor(time); return nightAmount()<=0.3&&!(t>0.42&&t<0.7); };", "const day27=()=>{ const t=time-Math.floor(time); return t>=dayMorn()&&t<DAYP.eve; };")
cut("function drillMade27(c,fac,st,homes,night){", "const drillGap27=", "function drillMade27(c,fac,st,homes,i){ const h=c.houses.find(q=>q.hall)||homes[Math.floor(dice()*homes.length)], m=makeCitizen(c,'guard',fac,st.x,st.z,h,st.k); m.st27=st; m.nm=Object.assign(dayName(c,i,'guard',h),{st}); m.workT=rand(0.2,2.5); return m; }\n")
r("if(c.folk&&c.folk.length||c.folkQ) spawnFolk(c,c.folkFac); return", "if(c.folk&&c.folk.length||c.folkQ) folkGrown(c); return")
# (a village has two children at least: one cannot play tag alone)
r("'merchant','farmer','townsfolk','child','townsfolk'];\n  if(c.smithy)", "'merchant','farmer','townsfolk','child','townsfolk']; if(c.K.folk<=10) J[7]='child';\n  if(c.smithy)")
# ---- the way through a town, found from a heap and toward its end: it went over every point of the town for each one on the way (1.8 ms in a capital) ----
cut("  const N=c.nodes, n=N.length, dist=new Float64Array(n).fill(Infinity), prev=new Int32Array(n).fill(-1), done=new Uint8Array(n);\n  dist[a]=0;", "  const path=[]; if(dist[b]<Infinity)", """  const N=c.nodes, n=N.length, dist=new Float64Array(n).fill(Infinity), prev=new Int32Array(n).fill(-1), done=new Uint8Array(n), K=[0], V=[a], B=N[b];
  const push=(k,v)=>{ let i=K.length; K.push(k); V.push(v); while(i){ const p=(i-1)>>1; if(K[p]<=k) break; K[i]=K[p]; V[i]=V[p]; i=p; } K[i]=k; V[i]=v; };
  const pop=()=>{ const v=V[0], k=K.pop(), u=V.pop(), m=K.length; if(m){ let i=0; for(;;){ let q=2*i+1; if(q>=m) break; if(q+1<m&&K[q+1]<K[q]) q++; if(K[q]>=k) break; K[i]=K[q]; V[i]=V[q]; i=q; } K[i]=k; V[i]=u; } return v; };
  dist[a]=0;
  while(K.length){
    const u=pop(); if(done[u]) continue; if(u===b) break; done[u]=1; const du=dist[u];
    for(const [v,w] of N[u].adj){ const nd=du+w; if(nd<dist[v]){ dist[v]=nd; prev[v]=u; push(nd+0.99*Math.hypot(N[v].x-B.x,N[v].z-B.z),v); } }
  }
""")
# ---- the stalls close one after another from the evening bell on, and open so in the morning; talk goes on till everyone is in ----
r("  const open=time-Math.floor(time)<0.5, free=simT<KPR.free; let n=0;", "  const now=time-Math.floor(time), morn=dayMorn(), free=simT<KPR.free; let n=0;")
r("const W=open&&c.folkFac?ctrSpots(c).map(", "const W=now<0.5&&c.folkFac?ctrSpots(c).filter(K=>ctrOpen(K,now,morn)).map(")
r("||!n||nightAmount()>0.45) return;", "||!n||(t=>t>=DAYP.bed||t<0.01)(time-Math.floor(time))) return;")
r("&&!m.greet&&m.job!=='guard'&&m.job!=='keeper'&&!(m.st27&&m.atWork)", "&&!m.greet&&m.job!=='guard'&&m.job!=='keeper'&&!(m.job==='child'&&(m.goal==='play'||m.goal==='home'))&&!(m.kp&&!ctrOpen(m.kp,time-Math.floor(time),dayMorn()))&&!(m.st27&&m.atWork)")
# (who stands together at noon talks more, and sooner again)
r("Math.random()>(o.kp?0.6:o.home&&o.home===m.home?0.75:0.4)", "Math.random()>(o.kp?0.6:m.goal==='rest'&&o.goal==='rest'?0.9:o.home&&o.home===m.home?0.75:0.4)")
r("m.talkT=simT+45+70*Math.random(); return false; };", "m.talkT=simT+(m.goal==='rest'?9+20*Math.random():45+70*Math.random()); return false; };")
# ---- a third evening's seat is one's own ----
r("  for(let i=0;i<P.seats.length;i++){ if(taken.has(i)) continue; const s=P.seats[i], q=sitAt(", "  const own=m.nm?m.nm.reg:-1; for(let j=own>=0?-1:0;j<P.seats.length;j++){ const i=j<0?own:j; if(i>=P.seats.length||taken.has(i)) continue; const s=P.seats[i], q=sitAt(")
# ---- a lantern in the hand ----
r("  // a ruler's crown: a band to the measure of the head and hair", """  // (edits202) a lantern by its ring: an iron foot and hood, four bars, panes of horn with the light behind them
  lantern:low=>{ const C=ARM_C, n=low?6:12, P=[], ring=(r,y)=>armOval(n,r).map(p=>[p[0],y,p[1]]), iron='#4a4742';
    P.push([armLoft([ring(0.041,-0.314),ring(0.0455,-0.285),ring(0.0455,-0.215),ring(0.041,-0.186)],{cap:0}),'#ffc56b',8]);
    P.push([armLoft(low?[ring(0.056,-0.335),ring(0.05,-0.31)]:[ring(0.053,-0.338),ring(0.058,-0.333),ring(0.058,-0.322),ring(0.047,-0.312),ring(0.036,-0.312)],{cap:1,flat:true}),iron,0.3],[armLoft(low?[ring(0.06,-0.19),ring(0.016,-0.125)]:[ring(0.036,-0.188),ring(0.056,-0.189),ring(0.061,-0.182),ring(0.05,-0.164),ring(0.022,-0.14),ring(0.021,-0.122),ring(0.027,-0.117),ring(0.012,-0.104)],{cap:3,flat:true}),iron,0.3]); if(low) return P;
    for(let i=0;i<4;i++){ const a=i*Math.PI/2+0.4, x=0.0485*Math.cos(a), z=0.0485*Math.sin(a); P.push([armAlong([[x,-0.318,z],[x*1.05,-0.25,z*1.05],[x,-0.184,z]],()=>armOval(5,0.0036),[1,0,0]),iron,0.3]); } P.push([armLoft([ring(0.0466,-0.2535),ring(0.0486,-0.2525),ring(0.0486,-0.2465),ring(0.0466,-0.2455)],{cap:0}),iron,0.3]);
    return P.concat(armBail(0.034,-0.11,iron)); },
  // a ruler's crown: a band to the measure of the head and hair""")
r("hang:/^(pail|basket|coffer)$/.test(p.arm)}:{});", "hang:/^(pail|basket|coffer|lantern)$/.test(p.arm),lan:p.arm==='lantern'}:{});")
r("rest:q.rest,bow:q.bow,hang:q.hang});", "rest:q.rest,bow:q.bow,hang:q.hang,lan:q.lan});")
r("      gearAdd(W.L>0?lo:x,q.k,_cwT); } } }", "      if(q.lan){ const e=_cwT.elements, a=m.lanP||(m.lanP=[0,0,0]); a[0]=e[12]; a[1]=e[13]-0.23; a[2]=e[14]; }\n      gearAdd(W.L>0?lo:x,q.k,_cwT); } } }")
r("  S.g.instanceCount=n; S.M.visible=n>0; if(n){ imSend(S.a,n); imSend(S.b,n); }\n  if(L.length&&U.n.value.x===0)", "  if(running&&renderer.capabilities.isWebGL2&&e<0.24) n=handLamps(S,L,P,e,n);   // (edits202)\n  S.g.instanceCount=n; S.M.visible=n>0; if(n){ imSend(S.a,n); imSend(S.b,n); }\n  if(L.length&&U.n.value.x===0)")
# ---- the bell: its sound, and where a town has no chapel a small one hung out from the end of the notice board's ridge ----
r("    case 'clash': sNoise('highpass',3100,0.12,0.16*v);", "    case 'bell': { const f=BELL.f, T=BELL.d; for(const [k,a,d] of [[0.5,0.26,1],[1,0.34,0.72],[1.2,0.24,0.55],[1.5,0.13,0.42],[2,0.34,0.36],[2.67,0.11,0.24],[3.01,0.13,0.2],[4.2,0.07,0.12],[5.4,0.04,0.08]]) sTone('sine',f*k,f*k,T*d,0.17*v*a); sNoise('bandpass',Math.min(9000,f*5),0.05,0.05*v,2); break; }   // (edits202)\n    case 'clash': sNoise('highpass',3100,0.12,0.16*v);")
r("  // two courses of shingles a side, the upper over the lower, and the board along the ridge\n", """  // (edits202) the arm its bell hangs from, e the side it is on: the ridge carried on past the roof, a brace under it; the strap, the cord to its clapper
  bellarm:e=>yWood('sqbellarm'+e,S=>{ S.stick([e*1.44,2.47,0],[e*1.99,2.47,0],0.088,0.098,71,'a'); S.stick([e*1.2,2.02,0],[e*1.6,2.425,0],0.055,0.065,73,'az'); }),
  bellstrap:e=>yIron('sqbellstrap'+e,S=>{ S.stick([e*1.8,2.34,0],[e*1.8,2.425,0],0.03,0.022,75,'az'); }),
  bellcord:e=>yWood('sqbellcord'+e,S=>{ S.stick([e*1.8,1.36,0],[e*1.8,2.17,0],0.011,0.011,77); S.stick([e*1.8,1.33,0],[e*1.8,1.385,0],0.028,0.028,79); },true),
  // two courses of shingles a side, the upper over the lower, and the board along the ridge
""")
r("P(SQ.wax(),SQC.wax,0); P(SQ.nails(),SQC.iron,0.3); }", "P(SQ.wax(),SQC.wax,0); P(SQ.nails(),SQC.iron,0.3); if(s.bell){ P(SQ.bellarm(s.bell),SQC.oak,2); P(SQ.bellstrap(s.bell),SQC.iron,0.3); P(bellG(),YC.bronze,0.3,[s.bell*1.8,0.72],2.085); P(SQ.bellcord(s.bell),YC.rope,0); } }")
r("  squareHold(c); if(c.townMesh) return; const P=[],", "  squareHold(c); if(c.townMesh) return; bellOf(c); const P=[],")
r("squareParts({kind,x:0,y:0,z:0,face:0},'#777777');", "squareParts({kind,x:0,y:0,z:0,face:0,bell:1},'#777777');")
# ---- chimneys by the hour: supper's fires draw nearly every one ----
r("return L.slice(0,Math.max(2,Math.round(L.length*0.42))); }", "const n=Math.max(2,Math.round(L.length*0.42)), O=L.slice(0,n); O.more=L.slice(n); return O; }   // (edits202: and the rest of them, for supper)")
r("function smokePick(cx,cz,inH){ const S=SMOKE, L=[];", "function smokePick(cx,cz,inH){ const S=SMOKE, L=[], sh=smokeShare(), jump=S.was===undefined||Math.abs(time-S.was)>0.02; let turn=false; S.was=time;")
r("    for(const s of c.smoke){ if(s.h===inH) continue; const d=Math.hypot(s.x-cx,s.z-cz); if(d<S.RANGE) L.push([d,s]); } }", """    // (edits202) as many as the hour has; one that is lit or goes out does so over a quarter of a minute
    const Z=c.smoke, X=Z.more||[], n=Z.length+X.length, m=X.length?Math.max(1,Math.round(n*sh)):n;
    for(let i=0;i<n;i++){ const s=i<Z.length?Z[i]:X[i-Z.length], on=i<m; if(jump||s.a===undefined) s.a=on?1:0; else if(on?s.a<1:s.a>0){ s.a=clamp(s.a+(on?0.04:-0.04),0,1); turn=true; } if(s.a<=0||s.h===inH) continue; const d=Math.hypot(s.x-cx,s.z-cz); if(d<S.RANGE) L.push([d,s]); } }""")
r("  if(same) return;\n  S.list=L.map(e=>e[1]); const K=S.K;", "  if(same&&!turn&&!jump) return;\n  S.list=L.map(e=>e[1]); const K=S.K;")
r("S.aP[o*4+1]=s.g?st*0.72:st; S.aP[o*4+2]=s.k||1;", "S.aP[o*4+1]=(s.g?st*0.72:st)*(s.a===undefined?1:Math.min(1,s.a*1.6)); S.aP[o*4+2]=(s.k||1)*(s.a===undefined?1:0.3+0.7*s.a);")
