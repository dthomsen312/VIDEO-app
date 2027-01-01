# edits247: a repair hammer; buildings show their damage and are hammered whole again, piece by piece (the owner, 31 December: "The player should also be able
# to craft a hammer that repairs buildings in their neighborhood for certain amounts of material cost, depending on the building that it is and what it took to
# build it and how damaged it is. Players should be able to hammer it back and watch it repair."). The code is parts/mend.js; here are the places that take it in.
MD=rd('mend.js')
r("// ================= title & boot =================\n",MD+"\n// ================= title & boot =================\n")

# ---- the tool: its shape and how it is swung have been there since the builders hammer ----
r("const TOOLS=['hand','hatchet','pickaxe','sword','shovel','rammer'];","const TOOLS=['hand','hatchet','pickaxe','sword','shovel','rammer','hammer'];")
r("sword:'Iron Sword',shovel:'Shovel',rammer:'Rammer'};","sword:'Iron Sword',shovel:'Shovel',rammer:'Rammer',hammer:'Hammer'};")
r("""desc:'Stamps ground level and firm, ready to build on.',tool:1},
""","""desc:'Stamps ground level and firm, ready to build on.',tool:1},
  {id:'hammer',name:'Hammer',cost:{wood:6,stone:4},desc:'Mends your damaged buildings.',tool:1},
""")
r("""  rammer:'<svg viewBox="0 0 32 32">""","""  hammer:'<svg viewBox="0 0 32 32"><g transform="rotate(38 16 16)"><path d="M14.8 9.5h2.6l.5 19.2c0 1.2-3.6 1.2-3.6 0z" fill="#8a6440"/><path d="M14.3 23.5h3.5l.1 5.2c0 1.2-3.7 1.2-3.7 0z" fill="#6f4f33"/><path d="M7.6 5.2c2.6-1.3 4.7-1.2 6.4-.7h7.4l1-.8h2.2v6.6h-2.2l-1-.8h-7.2c-2.4.2-4.4-.9-6.6-4.3z" fill="#8f9196"/><path d="M14 8.1h7.4l1 .8h2.2v1.4h-2.2l-1-.8h-7.2c-2.4.2-4.4-.9-6.6-4.3 1.700 1.600 3.700 2.900 6.400 2.900z" fill="#66686d"/></g></svg>',
  rammer:'<svg viewBox="0 0 32 32">""")
r("for(const k of ['hatchet','pickaxe','sword','gear','shovel','rammer','glider']) inv[k]=0;","for(const k of ['hatchet','pickaxe','sword','gear','shovel','rammer','hammer','glider']) inv[k]=0;")
r("const POUCH_TOOLS=['hatchet','pickaxe','sword','shovel','rammer','gear','glider']","const POUCH_TOOLS=['hatchet','pickaxe','sword','shovel','rammer','hammer','gear','glider']")
r("<kbd>1–6</kbd></td><td>Hands, hatchet, pickaxe, sword, shovel, rammer ·","<kbd>1–7</kbd></td><td>Hands, hatchet, pickaxe, sword, shovel, rammer, hammer ·")
r("if(n>=1&&n<=5||n===6&&inv.rammer>0){ if(player.rsb) rseStop();","if(n>=1&&n<=5||n===6&&inv.rammer>0||n===7&&inv.hammer>0){ if(player.rsb) rseStop();")
r("['hatchet','pickaxe','ipick','shovel','rammer','sword','gear','glider']],['Food'","['hatchet','pickaxe','ipick','shovel','rammer','hammer','sword','gear','glider']],['Food'")
r("shovel:()=>'Digs',rammer:()=>'Levels',","shovel:()=>'Digs',rammer:()=>'Levels',hammer:()=>'Mends',")
r("hold:['hatchet','pickaxe','sword','shovel','rammer'],wear:","hold:['hatchet','pickaxe','sword','shovel','rammer','hammer'],wear:")
# (its place among the tools is there once you have one)
r("let html=TOOLS.map((it,i)=>{ if(it==='rammer'&&!(inv.rammer>0)) return '';","let html=TOOLS.map((it,i)=>{ if((it==='rammer'||it==='hammer')&&!(inv[it]>0)) return '';")
r("  if(tool==='rammer'){ lvgBlow(); return; }   // (edits232)\n","  if(tool==='rammer'){ lvgBlow(); return; }   // (edits232)\n  if(tool==='hammer'){ mndBlow(); return; }   // (edits247)\n")

# ---- the line under the dot, the light on what is broken, E ----
r("  else if(LVG.at=player.alive&&curTool()==='rammer'?lvgAim():null) tg.innerHTML=lvgSay(LVG.at);\n","  else if(LVG.at=player.alive&&curTool()==='rammer'?lvgAim():null) tg.innerHTML=lvgSay(LVG.at);\n  else if(MND.at=player.alive&&curTool()==='hammer'?mndAim():null){ tg.innerHTML=mndSay(MND.at); AIM.hitO=MND.at; AIM.hitK='mend'; }\n")
r("function aimHand(o,k){ if(k==='mob') return [aimMob(o)];","function aimHand(o,k){ if(k==='mend') return mndBox(o); if(k==='mob') return [aimMob(o)];")
r("run:()=>rseJoin(b)}); lvgActs(acts); }","run:()=>rseJoin(b)}); lvgActs(acts); mndActs(acts); }")

# ---- by the clock; those who mend by themselves ----
r("  rseTick(dt);","  rseTick(dt); mndTick(dt);")
r("  const s=structById.get(m.bld); if(!s||!s.rg||m.job){ rseLeave(m,s);","  const s=mndStand(structById.get(m.bld)); if(!s||!s.rg||m.job){ rseLeave(m,s);")
r("rseKnock(m.x+Math.sin(q[2])*0.7,m.y+1.25,m.z+Math.cos(q[2])*0.7); } return true; }","rseKnock(m.x+Math.sin(q[2])*0.7,m.y+1.25,m.z+Math.cos(q[2])*0.7); if(s.of) mndMan(m,s.of,q[2]); } return true; }")
r("rseMake(); const L=rseSites(); if(!L.length&&!RSE.mine.size){","rseMake(); const L=rseSites(); if(!L.length&&!RSE.mine.size&&!(MND.low.length&&net.guest())){")
r("if(RSE.pup){ RSE.pup=false; rsePuppets(L); } return; }","if(RSE.pup){ RSE.pup=false; rsePuppets(L.concat(MND.low)); } return; }")
r("if(!host) rsePuppets(L); }","if(!host) rsePuppets(L.concat(MND.low)); }")

# ---- windows: a hole in a pane shows the dim room, as the pane does but without the sky in it; near you, where real glass stands in the window, its small panes
# are out there (windows.js: one draw for all of them as before; which are out comes in the number that was free) ----
r("outgoingLight=diffuseColor.rgb*1.45; } else if(vSurf>5.5&&vSurf<8.5){ if(vRm.z>0.0){","outgoingLight=diffuseColor.rgb*1.45; } else if(vSurf>5.5&&vSurf<5.7){ outgoingLight=vec3(0.020,0.017,0.014)*(1.0-0.9*uNight); if(vRm.z>0.0) outgoingLight+=uLampC*0.3*vRl.z; } else if(vSurf>5.5&&vSurf<8.5){ if(vRm.z>0.0){")
r("Q[i*4+2]=(q.h.hid*7+q.i*3)%97; Q[i*4+3]=0;","Q[i*4+2]=(q.h.hid*7+q.i*3)%97; Q[i*4+3]=q.h.own&&q.h.own.mnd?mndPanes(q.h.own.mnd,q):0;")
r("varying vec3 vN;\nvoid main(){ vec4 w=instanceMatrix*vec4(position,1.0); vP=position.xy*win.xy; vSeed=win.z;","varying vec3 vN;\nvarying vec4 vMs;\nvarying vec2 vMh;\nvoid main(){ vec4 w=instanceMatrix*vec4(position,1.0); float ms=max(win.w-65536.0,0.0); vMs=vec4(mod(ms,16.0),mod(floor(ms/16.0),16.0),mod(floor(ms/256.0),16.0),floor(ms/4096.0)); vMh=win.xy; vP=position.xy*win.xy; vSeed=win.z;")
r("varying vec3 vN;\n${WIN_SKY}","varying vec3 vN;\nvarying vec4 vMs;\nvarying vec2 vMh;\n${WIN_SKY}")
r("vec2(73.156,52.235))))*43758.5453)-0.5;\n vec3 n=normalize(N+vec3(N.z,0.0,-N.x)*h.x*0.10","""vec2(73.156,52.235))))*43758.5453)-0.5;
 // (edits247) broken: the sixteenth of the window a small pane lies in, and whether that one is out; now and then a shard in a corner, and some of the lead
 if(vMs.x+vMs.y+vMs.z+vMs.w>0.5&&h.x<0.4){ vec2 o=floor(vec2(a,b))+0.5, z=clamp(floor((vec2(o.x+o.y,o.x-o.y)*vec2(0.08,0.115)/vMh*0.5+0.5)*4.0),0.0,3.0); float ro=floor((z.y<0.5?vMs.x:z.y<1.5?vMs.y:z.y<2.5?vMs.z:vMs.w)+0.5), co=z.x<0.5?1.0:z.x<1.5?2.0:z.x<2.5?4.0:8.0;
  if(mod(floor(ro/co),2.0)>0.5&&dot(vec2(a,b)-o,vec2(cos(h.y*6.283),sin(h.y*6.283)))<0.42+0.5*h.z){ vec2 e=abs(a-floor(a+0.5))<abs(b-floor(b+0.5))?vec2(floor(a+0.5),floor(b)):vec2(floor(a)+31.0,floor(b+0.5)+57.0);
   gl_FragColor=vec4(vec3(0.17)*(1.0-0.7*uNight),1.0)*(L*step(0.5,fract(sin(dot(e+vSeed,vec2(12.9898,78.233)))*43758.5453))*k); return; } }
 vec3 n=normalize(N+vec3(N.z,0.0,-N.x)*h.x*0.10""")

# ---- a dragon's fire leaves soot ----
r("aggression(s.fac); damageStruct(s,wood?14:5,player.fac); }","aggression(s.fac); if(wood&&s.hp>14) s.brn=1; damageStruct(s,wood?14:5,player.fac); }")

# ---- saved, and told to friends ----
r("lv:s.lv?lvgPack(s):undefined,open:s.open","lv:s.lv?lvgPack(s):undefined,bn:s.brn,open:s.open")
r("mem:memClean(s.mem),...rseClean(s)};","mem:memClean(s.mem),brn:s.bn?1:undefined,...rseClean(s)};")
r("mem:memClean(d.mem),...rseClean(d)};","mem:memClean(d.mem),brn:d.bn?1:undefined,...rseClean(d)};")
r("lv:s.lv?lvgPack(s):s.rz!==undefined?0:undefined}; }","lv:s.lv?lvgPack(s):s.rz!==undefined?0:undefined,bn:s.brn?1:undefined}; }")
r("  if(d.hp!==undefined) s.hp=d.hp; if(d.owner!==undefined) s.owner=d.owner;","  if(d.hp!==undefined) s.hp=d.hp; s.brn=d.bn?1:undefined; if(d.owner!==undefined) s.owner=d.owner;")
r("    case 'lvg': lvgAsk(uid,d); return;","    case 'lvg': lvgAsk(uid,d); return;\n    case 'mnd': mndAsk(uid,d); return;")
r("  else if(d.t==='terra'&&Array.isArray(d.c)){","  else if(d.t==='mnd') mndTold(d);\n  else if(d.t==='terra'&&Array.isArray(d.c)){")
