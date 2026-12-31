# edits232: level ground before you build (the owner, 31 December: "I want a player to have to make the ground flat, maybe with a tool or something, similar to
# a shovel, but that compacts the ground down to a certain extent before they're able to build on that land."). The code is parts/rammer.js; here are the places
# that take it in: a tool of its own (a rammer: an oak block shod with iron on a pole), what you set down begins as a plot (s.lv), and nobody builds on it before
# its ground is level and firm.
LV=rd('rammer.js')
r("// ================= title & boot =================\n",LV+"\n// ================= title & boot =================\n")

# ---- the tool ----
r("const TOOLS=['hand','hatchet','pickaxe','sword','shovel'];","const TOOLS=['hand','hatchet','pickaxe','sword','shovel','rammer'];")
r("sword:'Iron Sword',shovel:'Shovel'};","sword:'Iron Sword',shovel:'Shovel',rammer:'Rammer'};")
r("""desc:'Dig, raise ground, flatten and lay paths. Press Q to switch.',tool:1},
""","""desc:'Dig, raise ground, flatten and lay paths. Press Q to switch.',tool:1},
  {id:'rammer',name:'Rammer',cost:{wood:6},desc:'Stamps ground level and firm, ready to build on.',tool:1},
""")
r("""  shovel:'<svg viewBox="0 0 32 32"><rect x="15" y="2" width="2.6" height="18" fill="#8a6440" transform="rotate(30 16 16)"/>""","""  rammer:'<svg viewBox="0 0 32 32"><rect x="14.8" y="2" width="2.4" height="15" rx="1" fill="#8a6440"/><path d="M11.6 15.6h8.8l.9 9.4H10.7z" fill="#7a5a3a"/><path d="M11.4 17.2h9.2l.1 1.6h-9.4z" fill="#55565a"/><path d="M10.4 23.2h11.2l.5 3.4H9.9z" fill="#8f9196"/><path d="M5 28.6h22v1.4H5z" fill="#6b5236"/></svg>',
  shovel:'<svg viewBox="0 0 32 32"><rect x="15" y="2" width="2.6" height="18" fill="#8a6440" transform="rotate(30 16 16)"/>""")
r("for(const k of ['hatchet','pickaxe','sword','gear','shovel','glider']) inv[k]=0;","for(const k of ['hatchet','pickaxe','sword','gear','shovel','rammer','glider']) inv[k]=0;")
r("for(const t of ['hatchet','pickaxe','sword','shovel','hammer']){ const m=armMesh(t);","for(const t of ['hatchet','pickaxe','sword','shovel','hammer','rammer']){ const m=armMesh(t);",2)
r("const POUCH_TOOLS=['hatchet','pickaxe','sword','shovel','gear','glider']","const POUCH_TOOLS=['hatchet','pickaxe','sword','shovel','rammer','gear','glider']")
r("sword:24,shovel:8}[curTool()]","sword:24,shovel:8,rammer:9}[curTool()]")
r("<kbd>1–5</kbd></td><td>Hands, hatchet, pickaxe, sword, shovel ·","<kbd>1–6</kbd></td><td>Hands, hatchet, pickaxe, sword, shovel, rammer ·")
r("if(n>=1&&n<=5){ if(player.rsb) rseStop();","if(n>=1&&n<=5||n===6&&inv.rammer>0){ if(player.rsb) rseStop();")
r("['hatchet','pickaxe','ipick','shovel','sword','gear','glider']],['Food'","['hatchet','pickaxe','ipick','shovel','rammer','sword','gear','glider']],['Food'")
r("shovel:()=>'Digs',","shovel:()=>'Digs',rammer:()=>'Levels',")
# (its place among the tools is there once you have one)
r("let html=TOOLS.map((it,i)=>{ const have=it==='hand'||inv[it]>0,","let html=TOOLS.map((it,i)=>{ if(it==='rammer'&&!(inv.rammer>0)) return ''; const have=it==='hand'||inv[it]>0,")
r("  if(tool==='shovel'){ player.cd=0.34; player.swing=1;","  if(tool==='rammer'){ lvgBlow(); return; }   // (edits232)\n  if(tool==='shovel'){ player.cd=0.34; player.swing=1;")

# ---- its shape: a pole of ash, a block of oak bound and shod with iron; its foot is at its far end (+z), the hands hold the pole ----
r("  // a bow of yew, strung: its hand's hole runs along it","""  rammer:low=>{ const C=ARM_C, n=low?6:12, O=(z,q,k)=>{ const L=[]; for(let i=0;i<n;i++){ const a=(i+0.5)/n*6.28318, e=q*(low?1:1+0.016*Math.sin(i*2.4+k)); L.push([Math.cos(a)*e,Math.sin(a)*e,z]); } return L; };
    const P=[[armRod(low?5:9,low?[[-0.42,0.018],[0.695,0.0185]]:[[-0.42,0.0155],[-0.412,0.0188],[-0.2,0.0182],[0.1,0.0178],[0.45,0.0184],[0.675,0.0198],[0.7,0.0198]]),C.haft,2],[armLoft(low?[O(0.69,0.112,0),O(0.98,0.12,0)]:[O(0.675,0.094,1),O(0.688,0.111,1),O(0.795,0.115,2),O(0.905,0.119,3),O(0.975,0.1195,3)],{hard:true}),C.old,2.1]];
    // (iron: a band round its top, with the key that holds it, and the shoe under it with its rim turned up)
    if(!low){ P.push([armLoft([O(0.707,0.1115,1),O(0.707,0.1255,1),O(0.739,0.1265,1),O(0.739,0.1125,1)],{hard:true,cap:0}),C.dark,0.3]); P.push([armRod(6,[[0.693,0.027],[0.701,0.031],[0.717,0.026]]),C.dark,0.3]); for(const a of [0.4,2.5,4.6]) P.push([armRod(5,[[-0.004,0.011],[0.004,0.0095],[0.0075,0.004]]).applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI/2)).translate(0.1255,0,0.723).rotateZ(a),C.iron,0.3]); }
    P.push([armLoft(low?[O(0.915,0.1275,0),O(0.985,0.123,0)]:[O(0.913,0.1185,3),O(0.915,0.1275,3),O(0.967,0.129,3),O(0.981,0.126,3),O(0.985,0.118,3)],{hard:true,cap:2}),C.dark,0.3]); return P; },
  // a bow of yew, strung: its hand's hole runs along it""")

# ---- holding it: both fists on the upright pole, the block on the ground; lifted and dropped ----
r("L:{p:[-0.05,1.478,0.72],z:[0,1,0],y:[0.18,0,-0.98],pole:[0.6,-0.8,0],kt:1,kr:0},yaw:-0.95} };","""L:{p:[-0.05,1.478,0.72],z:[0,1,0],y:[0.18,0,-0.98],pole:[0.6,-0.8,0],kt:1,kr:0},yaw:-0.95},
  ram:{R:{p:[-0.035,1.005,0.38],z:[0,1,0.02],y:[-0.42,0,-0.9],pole:[-0.8,-0.5,-0.5],kt:0,kr:0},L:{on:0.25,y:[0.42,0,-0.9],pole:[0.8,-0.5,-0.5]}} };""")
r("const ARM_TURN={king:Math.PI},","const ARM_TURN={king:Math.PI,ram:Math.PI},")
r("'Bow_Shot~bow':1.3}","'Bow_Shot~bow':1.3,Ram_Drop:0.55}")
r("hammer:0.55,shovel:1.0,hoe:0.85,","hammer:0.55,shovel:1.0,rammer:1.05,hoe:0.85,")
r("L:F.L}); },32/24); }","""L:F.L}); },32/24);
  // the rammer (edits232): fist height, bend of the back, hips, the pole's way out from the feet
  { const G=ARM_POSE.ram, at=(L,k)=>{ twist(L,0,k[1]); L[id('pelvis')].p.z+=k[2]; return arms(L,{R:{...G.R,p:[G.R.p[0],k[0],G.R.p[2]+k[3]]},L:G.L}); }, KR=[[0,1.005,0.2,0,0],[0.2,1.36,-0.03,0.012,-0.05],[0.31,0.99,0.36,-0.055,0.02],[0.39,0.994,0.33,-0.05,0.02],[0.55,1.005,0.2,0,0]];
    make('Idle_Loop~ram',idle.n,f=>at(pose(idle,f),[1.005,0.2,0,0]),C.Idle_Loop.duration); make('Ram_Drop',14,f=>at(pose(idle,0),key(KR,f/24)),0.55); } }""")
r("v=/^(Sword|Spear|Bow|TreeChop|Farm|ClimbUp|Swim|Death)/.test(c)?0:","v=/^Ram/.test(c)?2:/^(Sword|Spear|Bow|TreeChop|Farm|ClimbUp|Swim|Death)/.test(c)?0:")
r("const armMix=(rest,c,prev,w,sk)=>{ let a=armTurn(rest,c); if(prev&&w>0) a+=(armTurn(rest,prev)-a)*w; return a*(1-(sk||0)); };","const armMix=(rest,c,prev,w,sk,hit)=>{ let a=armTurn(rest,c); if(prev&&w>0) a+=(armTurn(rest,prev)-a)*w; return a+((hit&&armFree(hit)===2?Math.PI:0)-a)*(sk||0); };")
r("armFree(M.shot.getClip().name)===0?M.shotW:0):rest","armFree(M.shot.getClip().name)!==1?M.shotW:0,M.shot?M.shot.getClip().name:null):rest")
r("armMix(q.rest,W.clip,W.prev,W.w,W.st>=0?W.sk:0)","armMix(q.rest,W.clip,W.prev,W.w,W.st>=0?W.sk:0,W.st>=0?W.hit:null)")
r("on=s&&/^(Sword|Spear|Bow)/.test(s)","on=s&&/^(Sword|Spear|Bow|Ram)/.test(s)")
r("n=c+'~'+a+(m.hotT>0||/^(Jog|Sprint)/.test(c)?'F':'')","n=c+'~'+a+(a!=='ram'&&(m.hotT>0||/^(Jog|Sprint)/.test(c))?'F':'')")
r("n=a==='spear'||a==='watch'?'Spear_Hit~'+a:","n=a==='ram'?'Ram_Drop':a==='spear'||a==='watch'?'Spear_Hit~'+a:")
r("Spear_Hit:3,Bow_Shot:2}, cwFast","Spear_Hit:3,Bow_Shot:2,Ram_Drop:3}, cwFast")
r("?all:all.filter(n=>!held(n));","?all:all.filter(n=>!held(n)||n==='Idle_Loop~ram');")
r("  if(R.m) want=armWant(want,R.m,dt); const same=","  if(R.m) want=armWant(want,R.m,dt); else if(R.hold&&C[want+'~'+R.hold]) want+='~'+R.hold; const same=")
r("    animRig(R,player.walk,player.moving&&","    R.hold=!player.build&&!player.rsb&&curTool()==='rammer'?'ram':null;   // (edits232)\n    animRig(R,player.walk,player.moving&&")
r("    animRig(R,a.walk,a.moving,a.swing,a.climb,dt,a.swim,a.sprint);","    { const h=a.tool==='rammer'; R.hold=h?'ram':null; if(h&&PEOPLE.clips.Ram_Drop) R.shotClip='Ram_Drop'; else if(R.shotClip==='Ram_Drop') R.shotClip=null; }   // (edits232)\n    animRig(R,a.walk,a.moving,a.swing,a.climb,dt,a.swim,a.sprint);")
# your own two hands
r("  shovel:[-0.20,-0.26,0.32, 0.55,0.16,0.80, 0.4,-0.85,0.2],\n","  shovel:[-0.20,-0.26,0.32, 0.55,0.16,0.80, 0.4,-0.85,0.2],\n  rammer:[-0.16,-0.30,0.42, 0.10,-0.50,0.86, -0.42,-0.75,-0.40],\n")
r("  shovel:[-0.21,-0.31,0.30, 0.66,0.28,0.70, 0.4,-0.85,0.35] };","  shovel:[-0.21,-0.31,0.30, 0.66,0.28,0.70, 0.4,-0.85,0.35],\n  rammer:[-0.18,-0.34,0.36, 0.42,-0.42,0.80, -0.42,-0.75,-0.40] };")
r("0.44,0.24,0.87, 0.35,-0.85,0.1],[0.33]],\n","0.44,0.24,0.87, 0.35,-0.85,0.1],[0.33]],\n  rammer:[[0.18,-0.13,-0.09,0.46, 0.08,-0.42,0.90, -0.42,-0.80,-0.34],[0.30,-0.11,-0.24,0.92, 0.03,-0.64,0.77, -0.42,-0.70,-0.55],[0.36,-0.11,-0.235,0.91, 0.03,-0.63,0.78, -0.42,-0.70,-0.55],[0.55]],\n")
r("const HAND_TWO={shovel:[0.30, 0.75,-0.1,-0.65]}","const HAND_TWO={shovel:[0.30, 0.75,-0.1,-0.65],rammer:[-0.27, 0.42,-0.75,-0.40]}")
r("const shot=R&&R.shotClip; H.t=0;","const shot=R&&R.shotClip&&R.shotClip!=='Ram_Drop'; H.t=0;")
r("for(const k of ['hatchet','pickaxe','ipick','sword','shovel','hammer']) handTool(k).visible=true;","for(const k of ['hatchet','pickaxe','ipick','sword','shovel','hammer','rammer']) handTool(k).visible=true;")

# ---- the ring and the line under the dot ----
r("else if(tl==='shovel'||tl==='pickaxe'){ const a=aimRay(5.5);","else if(tl==='rammer'){ if(!player.riding&&!player.boat&&!player.swimming) lvgRing(); }  else if(tl==='shovel'||tl==='pickaxe'){ const a=aimRay(5.5);")
r("const tl=running&&player.alive&&!player.build?curTool():'';  digRing.visible=false;","const tl=running&&player.alive&&!player.build?curTool():'';  digRing.visible=false; if(tl!=='rammer'&&LVG.ring){ LVG.ring=0; digRing.material.color.set(0xf1d48a); }")
r("  else if(curTool()==='shovel'&&player.alive){ tg.innerHTML=","  else if(LVG.at=player.alive&&curTool()==='rammer'?lvgAim():null) tg.innerHTML=lvgSay(LVG.at);\n  else if(curTool()==='shovel'&&player.alive){ tg.innerHTML=")
r("(s.rz!==undefined?' · '+rsePct(s):'')","(s.lv?' · '+lvgWord(s):s.rz!==undefined?' · '+rsePct(s):'')")
r("    } else tg.innerHTML='';\n    $('cross')","    } else { const q=player.alive?lvgAim():null; tg.innerHTML=q?lvgSay(q):''; }\n    $('cross')")

# ---- a site is a plot first ----
r("hutN:d.type==='hut'?clamp(d.hutN||2,2,3):undefined}); }\n","hutN:d.type==='hut'?clamp(d.hutN||2,2,3):undefined,lv:lvgAsks(owner,fac,d.type)?lvgNew(d.type,d.x,d.z,d.face!==undefined?+d.face:d.rot?Math.PI/2:0,fac):undefined}); }\n")
r("function rseMesh(s){\n","function rseMesh(s){\n  if(s.lv){ lvgMesh(s); return; }   // (edits232)\n")
r("  if(RSE.none) return 0; const near=nearestHuman(s.x,s.z).d,","  if(s.lv){ if(beat) lvgCrew(s); return 0; }   // (edits232)\n  if(RSE.none) return 0; const near=nearestHuman(s.x,s.z).d,")
r("function rseTake(m,s){ m.bld=s.id; m.atw=0; m.bst=0; m.bt=null; m.cpath=null; if(!m.toolMesh){","function rseTake(m,s){ m.bld=s.id; m.atw=0; m.bst=0; m.bt=null; m.cpath=null; if(s.lv) lvgHand(m,'rammer'); else if(!m.toolMesh){")
r("m.toolMesh=null; m.bham=false; } m.bld=undefined; m.atw=0; m.bu=undefined; m.working=false;","m.toolMesh=null; m.bham=false; } if(m.arms==='ram') m.arms=undefined; m.lvt=-1; m.lvb=0; m.bld=undefined; m.atw=0; m.bu=undefined; m.working=false;")
r("rseLeave(m,s); return m.role==='traveler'; } const R=rseRing(s)","rseLeave(m,s); return m.role==='traveler'; } if(s.lv) return lvgAI(m,s,dt); const R=rseRing(s)")
r("function rsePuppets(L){ const S=new Set(L.map(s=>s.id)); for(const m of mobs){ if(m.kind!=='villager'||m.dead) continue; const w=S.has(m.jobId); if(w&&!m.toolMesh&&m.rig){","function rsePuppets(L){ const S=new Map(L.map(s=>[s.id,s])); for(const m of mobs){ if(m.kind!=='villager'||m.dead) continue; const w=S.get(m.jobId); if(w&&m.rig&&(w.lv?m.arms!=='ram':m.arms==='ram')){ lvgHand(m,w.lv?'rammer':'hammer'); RSE.pup=true; } else if(w&&!m.toolMesh&&m.rig){")
r("else if(!w&&m.bham&&m.toolMesh){ if(m.toolMesh.parent) m.toolMesh.parent.remove(m.toolMesh); m.toolMesh=null; m.bham=false; }","else if(!w&&m.bham&&m.toolMesh){ if(m.toolMesh.parent) m.toolMesh.parent.remove(m.toolMesh); m.toolMesh=null; m.bham=false; if(m.arms==='ram') m.arms=undefined; }")
r("for(const s of rseSites()){ if(!s.rg||P.fac&&","for(const s of rseSites()){ if(!s.rg||s.lv||P.fac&&")
r("if(!s||s.rz===undefined||!s.rg||!a||rseOff(s,a.x,a.z)>7) return;","if(!s||s.rz===undefined||s.lv||!s.rg||!a||rseOff(s,a.x,a.z)>7) return;")
r("  if(!rseNow()&&rseWay(id)){ if(!RSE.told){ RSE.told=1; note('Builders are on their way',col); } }","  if(!rseNow()&&rseWay(id)){ if(lvgAsks(MY_ID,player.fac,id)){ if(!LVG.told){ LVG.told=1; note('Level the ground first',col); } } else if(!RSE.told){ RSE.told=1; note('Builders are on their way',col); } }")
r("run:()=>rseJoin(b)}); }   // (edits224)","run:()=>rseJoin(b)}); lvgActs(acts); }   // (edits224, edits232)")
r("function aimStruct(s){ const y=s.y===undefined?groundAt(s.x,s.z):s.y, z=aimSize(s), ry=s.ry||0;\n","function aimStruct(s){ const y=s.y===undefined?groundAt(s.x,s.z):s.y, z=aimSize(s), ry=s.ry||0;\n  if(s.lv) return [aimB(s.x,s.z,y-1.4,y+0.95,z[0]/2,z[1]/2,ry,{big:1})];   // (edits232: a plot, its cord round it)\n")
# (what grows on a plot goes as it is stamped, not before)
r("const s=structs[i], b=BSIZE[s.type]; if(s.bare)","const s=structs[i], b=BSIZE[s.type]; if(s.lv) continue; if(s.bare)")
# steeper land can be built on, now that it is made level first; what stands before you shows at the level it will get
r(":hi-lo>2.4||Math.max(hi-mid,mid-lo)>1.7)",":hi-lo>(lvgOn(id)?3.6:2.4)||Math.max(hi-mid,mid-lo)>(lvgOn(id)?2.4:1.7))")
r("  let y=groundAt(S.x,S.z); if(setHouse(id)){","  let y=groundAt(S.x,S.z); if(lvgOn(id)){ if(p.lvy===undefined) p.lvy=lvgLevel(id,p.x,p.z,p.face,player.fac); y=p.lvy; } else if(setHouse(id)){")

# ---- saved, and told to friends ----
r("rz:s.rz!==undefined?r2(s.rz):undefined,rn:s.rn,pk:s.pk,hutN:s.hutN,open:s.open","rz:s.rz!==undefined?r2(s.rz):undefined,rn:s.rn,pk:s.pk,hutN:s.hutN,lv:s.lv?lvgPack(s):undefined,open:s.open")
r("pk:clamp(+d.pk||1,0.2,1)}; };","pk:clamp(+d.pk||1,0.2,1),lv:lvgClean(d.type,d.lv)}; };")
r("+Math.round((s.rr||0)*2):'')+(s.open?'|o':''); }","+Math.round((s.rr||0)*2):'')+(s.lv?'|l'+s.lv.c.join(''):'')+(s.open?'|o':''); }")
r("rr:s.rr?r2(s.rr):undefined}; }","rr:s.rr?r2(s.rr):undefined,lv:s.lv?lvgPack(s):s.rz!==undefined?0:undefined}; }")
r("if(s.rz!==undefined&&typeof d.rz==='number') rseTold(s,d);","if(s.rz!==undefined&&typeof d.rz==='number') rseTold(s,d); if(s.rz!==undefined&&d.lv!==undefined) lvgTold(s,d.lv);")
r("    case 'raise': rseAsk(uid,d); return;","    case 'raise': rseAsk(uid,d); return;\n    case 'lvg': lvgAsk(uid,d); return;")
