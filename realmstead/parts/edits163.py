# What you build, the second group (task 144; parts/build2.js): the healer's, the school, the library, the flower shop, the barracks, the mint,
# the chapel, the mills, the workshops, the statue, the windmill, the gas well, laid out with the kit of edits162 from the towns' own parts.
# The owner on 27 December: "a lot of these things look very fake and plastic", "nothing really clips".

# ---- 1: the buildings ----
r('function smokeLit(L){',rd('build2.js')+'\nfunction smokeLit(L){')

# ---- 2: a shop you build has a shop's front and a room fitted by hand: the room's pieces once, not twice ----
r("  if(h.shop) shopParts(h,B,put,fc); if(h.fit) goodsBits(h._ws,B,put);","  if(h.shop) shopParts(h,B,put,fc); else if(h.fit) goodsBits(h._ws,B,put);")
r("    if(h.shop&&!main) out.push(...workshop(h).W);","    if(h.shop&&!h.fit&&!main) out.push(...workshop(h).W);")
# (what you build is roofed as its maker says; a library's many books; grass kept off a bed of flowers)
r("function roofColor(h,fc){ return h.style==='plain'&&h.roofC?h.roofC:","function roofColor(h,fc){ return (h.style==='plain'||h.own)&&h.roofC?h.roofC:")
r("furnMesh(k,FURN_MANY.has(k)?128:32); } }","furnMesh(k,k==='books'?256:FURN_MANY.has(k)?128:32); } }")
r("R=Math.hypot(b[0],b[1])/2+pad+(s.mini?2:0); if(dx*dx+dz*dz>R*R) continue;","R=Math.hypot(b[0],b[1])/2+pad+(s.mini||s.bare?2:0); if(dx*dx+dz*dz>R*R) continue; if(s.bare) for(const q of s.bare) if(insideBox(x,z,q[0],q[1],q[4],q[2]+pad,q[3]+pad)) return s;")

# ---- 3: the smithy and the chapel, the towns' and yours ----
cut("function smithyForge(h,B,put,w,d,g,H){ const box=CGEO.box, fx=","function houseParts(h,B,put,fc){","")
r("    put(B,CGEO.prismN,0,g,0,Math.PI/2,d+0.6,1.9,w+0.6,roofColor(h,fc),H); townGables(B,put,w,d,g,t,1.9,d+0.6,w+0.6,wc,H);\n    for(const sx","    { const RF=ridgeRoof(w,d,1.9,{f:0.32,b:0.32,l:0.3,r:0.3}), rc=roofColor(h,fc), straw=isThatchC(rc), G=gableGeo(d/2,d+0.8,1.9,0.055,1-0.055*(1-Math.pow(w/(w+0.7),2))), he=RF.Y(0,d/2)-(straw?0.2:0.08); putRoof(B,put,roofPieces(RF,straw),0,g,0,0,straw,rc,'#5a4434',H); for(const s of [-1,1]){ put(B,G,s*(w/2-t/2),g,0,Math.PI/2,1,1,t,wc,H); put(B,box,0,g+he/2,s*(d/2-t/2),0,w-2*t,he,t,s>0?'#5a4434':wc,H); } }   // (edits163) the homes' own roof\n    for(const sx")
r("    for(const s of g.stalls) if(s.kind) see(","    for(const h of g.houses) if(h.kind==='smithy'||h.kind==='chapel') see(h,h.x,h.y+1.2,h.z,h.kind==='smithy'?smithSet:chapelSet);   // (edits163)\n    for(const s of g.stalls) if(s.kind) see(")

# ---- 4: what turns: the sails as the towns' turn, the saw and the hammer with the wheel; a statue waiting for its figure ----
r("    if(s.spin) s.spin.rotation.z+=dt*1.2;","    if(s.spin) s.spin.rotation.z-=dt*0.9;")
r("  for(const s of structs) if(s.wheel) s.wheel.rotation.x-=dt*(s.current||2)*0.5;","  for(const s of structs) if(s.wheel){ s.wheel.rotation.x-=dt*(s.current||2)*0.5; if(s.beat) s.beat(-s.wheel.rotation.x); }")
r("for(const c of YWAIT) if(c.mesh&&CITIES.includes(c)) cityMeshLater(c); YWAIT.clear(); }","for(const c of YWAIT){ if(c.group){ if(structs.includes(c)) rebuildStruct(c); } else if(c.mesh&&CITIES.includes(c)) cityMeshLater(c); } YWAIT.clear(); }")
r("if(!yStatueReady(n)){ const c=cityOf(o.x,o.z,60); if(c) YWAIT.add(c); return false; }","if(!yStatueReady(n)){ const c=o.own||cityOf(o.x,o.z,60); if(c) YWAIT.add(c); return false; }")
# (the chapel is built whole by chapelParts, build2.js)
r("  if(h.kind==='guild'){ guildParts(h,B,put,fc); return; }\n","  if(h.kind==='guild'){ guildParts(h,B,put,fc); return; }\n  if(h.kind==='chapel'){ chapelParts(h,B,put,fc); return; }   // (edits163)\n")
cut("  if(h.kind==='chapel'){\n    const tx=-w/2+1.4;","  if(h.kind==='smithy'){\n","")
r("const g=h.kind==='chapel'?5:h.kind==='smithy'?2.9:3.0, wc=h.kind==='chapel'?'#d4cdbd':h.kind==='smithy'?'#8f8a80':h.wallC;","const g=2.9, wc='#8f8a80';")
# (what stands in them is in your way: pews and font, bellows, barrel and chest; with the fittings' mark, for the saved worlds' checks)
r("  if(h.kind==='chapel') out.push([0,-d/2+0.9,1.1,0.45]);","  if(h.kind==='chapel'){ const [x,z]=chapelFont(h); out.push([0,-d/2+0.9,1.1,0.45],[x,z,0.32,0.32,undefined,1.1,1]); for(let r=0;r<3;r++) for(const e of [-1,1]) out.push([e*1.64,-0.78+r*0.98,0.9,0.24,undefined,1.05,1]); }")
r("[w/2-0.9,0.9,0.33,0.33,undefined,0.6,1]);","[w/2-0.9,0.9,0.33,0.33,undefined,0.6,1],[-w/2+2.45,-d/2+0.9,0.5,0.26,undefined,1.1,1],[-w/2+HT+0.4,0.72,0.27,0.42,undefined,0.65,1]), h.trip||out.push([w/2-HT-0.46,-d/2+HT+1.02,0.33,0.33,undefined,0.9,1]);")

# ---- 5: coals on a smith's hearth, wherever one stands: black lumps with the glow between them ----
cut("for(const [a,b,r] of [[-0.2,-0.05,0.24],[0.16,0.08,0.2],[0.05,-0.14,0.17]]) S.bit('heap',x+a,F+0.75,z+b,","S.bit('hood',x,F+1.45,z,","coals(S.bit,x-0.02,F+0.775,z,0.4,0.22,22); ")

# ---- 6: what you build stands clear of the trees' crowns, not only of their trunks (a chapel had a tree's leaves through its roof): a clearing made for a
# building keeps off whatever would reach in over it; a world saved before finds its buildings' clearings again when it is loaded, so nothing new is saved
r("let clearZones=[];\nfunction inClear(x,z){ for(const c of clearZones){ const dx=x-c.x,dz=z-c.z; if(dx*dx+dz*dz<c.r*c.r) return true; } return false; }",
"""let clearZones=[];
const CROWN_MAX=5.5, crownR=(t,s)=>isWoody(t)&&TALL[t]?Math.min(CROWN_MAX,TALL[t][1]*s*0.8):0;
function inClear(x,z,w=0){ for(const c of clearZones){ const dx=x-c.x,dz=z-c.z,r=c.w?c.r+w:c.r; if(dx*dx+dz*dz<r*r) return true; } return false; }""")
r("  if(inClear(x,z)||thClear(x,z)","  if(inClear(x,z,crownR(t,s))||thClear(x,z)")
r("""function clearArea(x,z,r){
  clearZones.push({x:r2(x),z:r2(z),r});
  const R=r+1,""","""function clearArea(x,z,r,w){
  clearZones.push(w?{x:r2(x),z:r2(z),r,w:1}:{x:r2(x),z:r2(z),r});
  const R=r+(w?CROWN_MAX:1),""")
r("    for(const o of c.objs) if(o.alive&&Math.hypot(o.x-x,o.z-z)<r){ if(o.faded) unfade(o);","    for(const o of c.objs) if(o.alive&&Math.hypot(o.x-x,o.z-z)<(w?r+crownR(o.t,o.s):r)){ if(o.faded) unfade(o);")
r("clearArea(x,z,type==='cave'?3:BSIZE[type]?footR(type)*0.85:1.2);","clearArea(x,z,type==='cave'?3:BSIZE[type]?footR(type)*0.85:1.2,!!BSIZE[type]&&type!=='cave');")
r("clearArea(h.x,h.z,5); } }   // (edits135)","clearArea(h.x,h.z,5,true); } }   // (edits135)")
r("""  for(const c of CITIES){
    const t=towers.find(t=>Math.hypot(t.x-c.x,t.z-c.z)<1); c.t=t||null;""","""  { const M=new Set(); for(const s of structs) if(BSIZE[s.type]&&s.type!=='cave'){ M.add(r2(s.x)+','+r2(s.z)); if(s.type==='pasture'){ const h=penHouseAt(s); M.add(r2(h.x)+','+r2(h.z)); } } for(const c of clearZones) if(M.has(c.x+','+c.z)) c.w=1; }   // (edits163)
  for(const c of CITIES){
    const t=towers.find(t=>Math.hypot(t.x-c.x,t.z-c.z)<1); c.t=t||null;""")

# ---- 7: a chapel's windows seen from outside: by day dark glass between dark leads with a breath of their colours; at night they glow
r("if(vSurf>8.5){ vec2 gq=vClayP.xy+vClayP.zy;","if(vSurf>9.5){ vec2 gq=vClayP.xy+vClayP.zy; outgoingLight=mix(outgoingLight*0.3,diffuseColor.rgb*(0.75+0.5*vnz(gq*3.3)),uNight); } else if(vSurf>8.5){ vec2 gq=vClayP.xy+vClayP.zy;")
