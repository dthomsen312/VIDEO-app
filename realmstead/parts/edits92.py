# edits92: the first animal near you without a long frame (the owner, 20 December: "It's literally unplayable because it's so choppy
# and so laggy ... It needs to play smooth as possible"). An animal within 62 m is drawn as the artist's model, and the first of
# each kind made its shape, its motions and each coat's colours in the frame it came near (1.5 to 2.7 ms a kind on seed 4242, 8 ms
# the first of all), and a herd coming near was lent its models all in one frame. Now every kind in every coat is made behind the
# loading card (`beastWarmAll`, and one model made and moved once, unseen, so the code that makes and moves one is ready), or, when
# the art comes after it, a little each frame in what the frame has left (`BWARM`, `beastWarm`: a kind's shape, its motions, a
# coat's colours, each a step); an animal is lent its model at most one a frame (`BEASTS.took`). And the white of a blow on a
# figure (`rigFlashMat`) has its shader made behind the loading card with the rest (a stand-in in `warmKinds`): the first blow of
# the first fight made it, in that frame.

# which beast, coat and colours an animal wears: worked out apart from lending it, so they can be made before it is wanted
r("function beastTake(R,m){ const L=BCOAT[R.kind], b=L[(R.v|0)%L.length]; let c=b.c, key=R.kind+(R.v|0); if(R.kind==='horse'&&(m.coat||R.coatC)){ const k=m.coat||R.coatC, pale=new THREE.Color(k).getHSL({h:0,s:0,l:0}).l>0.68; c={Main:k,Main_Dark:shade(k,0.72),Main_Light:shade(k,1.25),Hair:pale?'#cfc6b4':shade(k,0.36)}; key='horse'+k; }\n"
  "  const B=makeBeast(b.k,key,c,b.f,b.s);",
  "// (edits92) which beast, coat and colours an animal wears, by its kind, its variety and a horse's coat\n"
  "function beastPick(kind,v,coat){ const L=BCOAT[kind], b=L[(v|0)%L.length]; let c=b.c, key=kind+(v|0); if(kind==='horse'&&coat){ const k=coat, pale=new THREE.Color(k).getHSL({h:0,s:0,l:0}).l>0.68; c={Main:k,Main_Dark:shade(k,0.72),Main_Light:shade(k,1.25),Hair:pale?'#cfc6b4':shade(k,0.36)}; key='horse'+k; } return {b,c,key}; }\n"
  "// (edits92) every kind in every coat made before it is wanted: behind the loading card all at once, or when the art comes after it\n"
  "// a step each frame in what the frame has left (a kind's shape, its motions, a coat's colours: each a step)\n"
  "const BWARM={q:null,done:false,jit:false,asked:new Set()};\n"
  "function beastWarmQ(){ const q=[], seen=new Set(), add=(kind,v,coat)=>{ const {b,c,key}=beastPick(kind,v,coat); if(!seen.has(b.k)){ seen.add(b.k); q.push(()=>beastBase(b.k),()=>beastClips(b.k)); } q.push(()=>beastGeo(b.k,key,c,b.f)); };\n"
  "  for(const kind in BCOAT) for(let v=0;v<BCOAT[kind].length;v++) add(kind,v,null); for(const k of COATS) add('horse',0,k); return q; }\n"
  "// (one step at least; another only while the last one's time still fits in what is left: a step takes up to 1.7 ms)\n"
  "function beastWarm(ms){ if(BWARM.done||!BEASTS.ready) return; if(!BWARM.q) BWARM.q=beastWarmQ(); const t0=performance.now(), q=BWARM.q; let last=0;\n"
  "  while(q.length){ const t=performance.now(); if(last&&t-t0+last>ms) break; q.shift()(); last=performance.now()-t||1e-3; } if(!q.length) BWARM.done=true; }\n"
  "// behind the loading card: all of them, and one model made and moved once, unseen, so the code that makes and moves one is ready\n"
  "function beastWarmAll(){ if(!BEASTS.ready) return; beastWarm(1e9); if(BWARM.jit) return; BWARM.jit=true;\n"
  "  const p=beastPick('deer',0,null), B=makeBeast(p.b.k,p.key,p.c,p.b.f,p.b.s); try{ beastPlay(B,'Walk',1,1/60); beastPlay(B,'Idle',1,1/60); } finally { B.mixer.stopAllAction(); B.mesh.skeleton.dispose(); } }\n"
  "// an animal coming near before its kind is made waits as it is drawn now, its kind made first, a step a frame\n"
  "function beastWant(R,m){ if(BWARM.done) return true; const p=beastPick(R.kind,R.v,m.coat||R.coatC), id=p.b.k+'|'+p.key; if(BEASTS.geo.has(id)&&BEASTS.clips.has(p.b.k)) return true;\n"
  "  if(!BWARM.q) BWARM.q=beastWarmQ(); if(!BWARM.asked.has(id)){ BWARM.asked.add(id); BWARM.q.unshift(()=>beastBase(p.b.k),()=>beastClips(p.b.k),()=>beastGeo(p.b.k,p.key,p.c,p.b.f)); } return false; }\n"
  "function beastTake(R,m){ const {b,c,key}=beastPick(R.kind,R.v,m.coat||R.coatC);\n"
  "  const B=makeBeast(b.k,key,c,b.f,b.s);")

# at most one animal lent its model a frame: a herd coming near is lent over as many frames as it has heads
r("  if(!B){ if(d>BNEAR||BEASTS.list.size>=BMAX||!R.mesh||m.pup) return false; B=beastTake(R,m); }",
  "  if(!B){ if(d>BNEAR||BEASTS.list.size>=BMAX||!R.mesh||m.pup||BEASTS.took||!beastWant(R,m)) return false; BEASTS.took=1; B=beastTake(R,m); }")
r("function beastsTick(dt){ for(const R of BEASTS.list)",
  "function beastsTick(dt){ BEASTS.took=0; for(const R of BEASTS.list)")

# in play: the art that came after the loading card, a step a frame in what the frame has left
r("  else if(wallsFor!==claimVersion&&wallTimer<=0){ wallTimer=0.5; wallJob=wallJobNew(); }\n",
  "  else if(wallsFor!==claimVersion&&wallTimer<=0){ wallTimer=0.5; wallJob=wallJobNew(); }\n"
  "  if(!BWARM.done&&BEASTS.ready){ const L=running?jobMs(1,0):3; if(L>0) beastWarm(L); }   // (edits92) the animals' art come after the loading card\n")

# behind the loading card
r("try{ farLandNow(); }catch(e){ console.error(e); }",
  "try{ farLandNow(); }catch(e){ console.error(e); } try{ beastWarmAll(); }catch(e){ console.error(e); }")

# the white of a blow: a figure's flash drawn behind the loading card, on a skinned stand-in as the figures are
r("  mesh(ghostPool[0].mt); inst(capM23); inst(crysMat23[0]); mesh(pool23);\n",
  "  mesh(ghostPool[0].mt); inst(capM23); inst(crysMat23[0]); mesh(pool23);\n"
  "  { const sg=g.clone(); sg.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Array(12).fill(0),4)); sg.setAttribute('skinWeight',new THREE.Float32BufferAttribute([1,0,0,0,1,0,0,0,1,0,0,0],4));\n"
  "    const sk=new THREE.SkinnedMesh(sg,rigFlashMat), bone=new THREE.Bone(); sk.add(bone); sk.bind(new THREE.Skeleton([bone])); L.push(sk); }   // (edits92) the white of a blow on a figure\n")
