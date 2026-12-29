# The owner, 29 December: "make sure that the skeletons underneath the horses and the animals and the players kind of make sense, and they contact the ground when
# they run ... there should be like animal tracks, maybe, that follow them and then disappear shortly behind them." and "I want the horses to have different colors
# and patterns as well. I want them to be way more intentional in the detail."

# 1. The horse: a new shape, coats, patterns and tack (parts/horse.js, art/horse.bin and horse.webp, made by art-tools/horse.py and horse_tex.py), and every beast's
# gaits worked out anew so that a foot on the ground stays where it is (parts/gait.js).
cut("function beastTake(R,m){","// it falls where it stood, and lies there a while\n","")
r("// ---- lent to the creatures near you ----\n",rd('gait.js')+"\n"+rd('horse.js')+"\n// ---- lent to the creatures near you ----\n")
r("const beastFetch=()=>artGet('beasts.json',r=>r.json()).then(j=>{ ","const beastFetch=()=>Promise.all([artGet('beasts.json',r=>r.json()),steedFetch().catch(e=>(console.warn('horse',e),null))]).then(([j,hz])=>{ ")
r("beastLoad(u.buffer); }).catch(e=>console.warn('beasts',e));","beastLoad(u.buffer); if(hz) steedLoad(hz[0],hz[1]); }).catch(e=>console.warn('beasts',e));")
r("function beastPick(kind,v,coat){ ","function beastPick(kind,v,coat){ if(kind==='horse'&&coat&&steedOn()) return {b:STEED.pick,c:null,key:'steed'}; ")
r("function beastBase(k){ let g=BEASTS.geo.get(k); if(g) return g; ","function beastBase(k){ let g=BEASTS.geo.get(k); if(g) return g; if(k==='steed'){ BEASTS.geo.set(k,STEED.geo[1]); return STEED.geo[1]; } ")
r("function beastGeo(k,key,coat,fn){ const id=k+'|'+key; let g=BEASTS.geo.get(id); if(g) return g; ","function beastGeo(k,key,coat,fn){ const id=k+'|'+key; let g=BEASTS.geo.get(id); if(g) return g; if(k==='steed'){ BEASTS.geo.set(id,STEED.geo[1]); return STEED.geo[1]; } ")
r("function makeBeast(k,key,coat,fn,size){","function makeBeast(k,key,coat,fn,size,mat){")
r("const ib=bAt(Float32Array,h.ibm,h.names.length*16), mesh=new THREE.SkinnedMesh(beastGeo(k,key,coat,fn),beastMat||(","const ib=h.ib||bAt(Float32Array,h.ibm,h.names.length*16), mesh=new THREE.SkinnedMesh(beastGeo(k,key,coat,fn),mat||beastMat||(")
# (a gait goes on from where the last one was: the same foot comes down next)
r("if(!B.prev) a.time=Math.random()*a.getClip().duration; B.cur=a; B.base=want; }","if(!B.prev) a.time=Math.random()*a.getClip().duration; else { const o=a.getClip().o, p=B.prev.getClip().o; if(o&&p) a.time=gFr(B.prev.time-p[1]+o[1]); } B.cur=a; B.base=want; }")
r("for(const k of COATS) add('horse',0,k); return q; }","for(const k of COATS){ add('horse',0,k); if(steedOn()) q.push(()=>BEASTS.geo.set('horse|horse'+k,STEED.geo[1])); } return q; }")
r("if(!seen.has(b.k)){ seen.add(b.k); q.push(()=>beastBase(b.k),()=>beastClips(b.k)); }","if(!seen.has(b.k)){ seen.add(b.k); q.push(()=>beastBase(b.k),()=>beastClips(b.k),()=>BWARM.q.unshift(...gaitSteps(b.k))); }")
r("if(BEASTS.geo.has(id)&&BEASTS.clips.has(p.b.k)) return true;","if(BEASTS.geo.has(id)&&BEASTS.clips.has(p.b.k)&&BEASTS.clips.get(p.b.k).ok) return true;")
r("BWARM.q.unshift(()=>beastBase(p.b.k),()=>beastClips(p.b.k),()=>beastGeo(p.b.k,p.key,p.c,p.b.f));","BWARM.q.unshift(()=>beastBase(p.b.k),()=>beastClips(p.b.k),()=>BWARM.q.unshift(...gaitSteps(p.b.k)),()=>beastGeo(p.b.k,p.key,p.c,p.b.f));")
r("if(!B||!B.C.Die) return; const g=R.g;","if(!B||!B.C.Die) return; const g=R.g; beastUnland(B); B.mesh.position.y=0;")
r("B.mesh.material=beastMat; if(B.saddle) B.saddle.visible=false; scene.add(B.g);","B.mesh.material=B.mat||beastMat; if(B.mat) B.mat.opacity=1; scene.add(B.g);")
r("function beastsTick(dt){ BEASTS.took=0; ","function beastsTick(dt){ BEASTS.took=0; BLAND.n=0; ")
# the plain figure's two boxes are gone: `R.saddle` only says whether it is saddled
r("R.saddle=new THREE.Mesh(G.box,matOf('#5a3a24')); R.saddle.scale.set(0.7,0.12,0.6); R.saddle.position.set(0,1.67,0.05); R.saddle.visible=false; b.root.add(R.saddle); }","R.saddle=new THREE.Object3D(); R.saddle.visible=false; R.coatC=coat; }")
r("cart.position.set(0,0,small?-2.1:-2.6); R.inner.add(cart);","cart.position.set(0,0,small?-2.1:-2.6); R.inner.add(cart); R.cart=cart;")
# a horse's own number, kept, and told to friends
r("function innHorse(n,s){ const h=innV(n,45+s),","function innHorse(n,s){ const h=innV(n,45+s), hn=Math.floor(h*65535),")
r("coat,v,rig:R,roll:h,swing:0,hurt:0,walk:0,moving:false,s}); }","coat,v,rig:R,roll:h,hn,tack:true,swing:0,hurt:0,walk:0,moving:false,s}); }")
r("m?{coat:m.coat,v:m.v}:null)); }","m?{coat:m.coat,v:m.v,hn:m.hn}:null)); }")
r("e.push([Math.max(0,COATS.indexOf(m.coat)),m.owner||0]);","e.push([Math.max(0,COATS.indexOf(m.coat)),m.owner||0,horseNum(m)]);")
r("kind==='horse'?{coat:COATS[(ex&&ex[0])|0]}:","kind==='horse'?{coat:COATS[(ex&&ex[0])|0],hn:(ex&&ex[2])|0}:")
r("map(m=>({coat:m.coat,tamed:m.tamed,","map(m=>({coat:m.coat,hn:m.kind==='horse'?horseNum(m):undefined,tamed:m.tamed,")
r("spawnAnimal('horse',m.x,m.z,{coat:m.coat,tamed:m.tamed,owner:m.owner}); continue; }","spawnAnimal('horse',m.x,m.z,{coat:m.coat,tamed:m.tamed,owner:m.owner,hn:m.hn!==undefined?m.hn:Math.floor(hash2(Math.round(m.x),Math.round(m.z),71)*65535)}); continue; }")

# 2. People: feet that stay where they are put at a run, soles on the ground and not in it, and riders in the saddle (parts/rider.js)
r("// ---- lent to the creatures near you ----\n",rd('rider.js')+"\n"+rd('tracks.js')+"\n// ---- lent to the creatures near you ----\n")
r("const names=PEOPLE.bodies[Object.keys(PEOPLE.bodies)[0]].names; for(const c of P.clips) PEOPLE.clips[c.n]=pplClip(c,names);\n    neckSet(); armClips(); PEOPLE.ready=true; }","const names=PEOPLE.bodies[Object.keys(PEOPLE.bodies)[0]].names; for(const c of P.clips) PEOPLE.clips[c.n]=pplClip(c,names);\n    neckSet(); try{ pplRun(); }catch(e){ console.warn('run',e); } armClips(); try{ pplSoles(); pplRide(); }catch(e){ console.warn('ride',e); } PEOPLE.ready=true; }")
# (the hips were to come up as the feet come in; they went back instead, and everyone at ease stood 2.4 cm deeper: up is the third number in the root's own frame)
r("make(name,R.n,f=>{ const L=pose(R,f), W=fk(L), pel=id('pelvis'); L[pel].p.y+=up;","make(name,R.n,f=>{ const L=pose(R,f), W=fk(L), pel=id('pelvis'); L[pel].p.z+=up;")
r("['Sprint_Loop',3.2]];","['Sprint_Loop',3.6,3.4]];")
r("want=g[0]; ts=clamp(M.spd/g[1],0.6,1.9); }","want=g[0]; ts=clamp(M.spd/g[1],0.6,g[2]||1.9); }")
r("o.c=g[0]; o.ts=clamp(spd/g[1],0.6,1.9); }","o.c=g[0]; o.ts=clamp(spd/g[1],0.6,g[2]||1.9); }")
r("if(R.riding||R.sitting) want='Sitting_Idle_Loop';","if(R.riding&&C.Ride_Loop) want='Ride_Loop'; else if(R.riding||R.sitting) want='Sitting_Idle_Loop';")
r("const hn=R.shotClip||armHit(R.m), a=act(hn);","const hn=R.shotClip||(R.riding&&C.Ride_Shot?'Ride_Shot':armHit(R.m)), a=act(hn);")
r("held=n=>n.indexOf('~')>0, all=Object.keys(PEOPLE.clips),","held=n=>n.indexOf('~')>0, all=Object.keys(PEOPLE.clips).filter(n=>n.slice(0,4)!=='Ride'),")
r("  beastsTick(dt); rtMark('characters'); mpRender(dt);","  beastsTick(dt); rtMark('characters'); mpRender(dt); rideTick(); tracksTick(dt);")
r("else if(R.g.rotation.x!==0){ R.g.rotation.x=0; player.leanK=0; }","else if(R.g.rotation.x!==0||R.g.rotation.z!==0){ R.g.rotation.x=R.g.rotation.z=0; player.leanK=0; }")
r("R.riding=a.riding; R.sitting=!!a.sit;","R.riding=a.riding; if(!a.riding&&R.g.rotation.z!==0) R.g.rotation.x=R.g.rotation.z=0; R.sitting=!!a.sit;")
r("player.riding.kind!=='dragon'?1.05:0),","player.riding.kind!=='dragon'?0.68:0),")

# 3. The other beasts: hair instead of flat facets; the plain figures farther off walk by the ground they cover (parts/fur.js)
r("// ---- lent to the creatures near you ----\n",rd('fur.js')+"\n// ---- lent to the creatures near you ----\n")
r("mat||beastMat||(beastMov=toonMat({skinning:true,vertexColors:true,opacity:0}),beastMat=toonMat({skinning:true,vertexColors:true}))","mat||beastMat||(beastMov=furMat({skinning:true,vertexColors:true,opacity:0}),beastMat=furMat({skinning:true,vertexColors:true}))")
cut("  // diagonal gait: front-left with back-right","  if(!m.moving){ m.grazeT=(m.grazeT||0)-dt; if(m.grazeT<-4) m.grazeT=rand(2,5); } else m.grazeT=-1;\n  const graze=","  const big=m.kind==='bear'||m.kind==='cow', ph=m.walk*(m.kind==='deer'?2.0:big?1.7:2.4)+(m.roll||0)*6;\n  if(R.legs.length===4&&R.legs[2].userData.w) walkLegs(R,m,dt);\n  // grazers stop to graze now and then\n")
r("L.push(sk); }   // (edits92) the white of a blow on a figure","L.push(sk);\n    for(const mt of [steedMat(COATS[0],0),furMat({skinning:true,vertexColors:true})]){ const s2=new THREE.SkinnedMesh(sg,mt), b2=new THREE.Bone(); s2.add(b2); s2.bind(new THREE.Skeleton([b2])); L.push(s2); } }   // (edits92) the white of a blow on a figure; (edits179) the horses' coats, the beasts' hair\n  inst(trkMesh().material);")

# 4. Hides and fleeces as they are in nature (no orange deer, tiger or fox, no pink pig), near model and plain figure alike
for a,b in [("{k:'stag',s:0.42},{k:'doe',s:0.36},","{k:'stag',s:0.42,c:{'Material':'#7f664c','Material.003':'#b7a78f','Material.010':'#4d3f30'}},{k:'doe',s:0.36,c:{Main:'#8b6d50',Main_Light:'#bfae95',Main_Dark:'#644d38',Hooves:'#2c2621'}},"),
            ("horse:[{k:'horse',s:0.5}], mule:[{k:'donkey',s:0.46}],","horse:[{k:'horse',s:0.5}], mule:[{k:'donkey',s:0.46,c:{Main:'#6e675f'}}],"),
            ("{k:'cow',s:0.36,c:{Main:'#ece6da'},f:","{k:'cow',s:0.36,c:{Main:'#ddd6c8',Main_Light:'#cfc4b2',Muzzle:'#a88c7e',Hooves:'#4a4038'},f:"),
            (",{k:'cow',s:0.36},{k:'bull',s:0.37,c:{Main:'#a4562a'}},{k:'cow',s:0.36,c:{Main:'#2d2825',Main_Light:'#6b5f55'}}],",",{k:'cow',s:0.36,c:{Main:'#7b5a40',Main_Light:'#b7a58b',Muzzle:'#5c4b42',Hooves:'#3f3630'}},{k:'bull',s:0.37,c:{Main:'#6e4631'}},{k:'cow',s:0.36,c:{Main:'#2d2825',Main_Light:'#6b5f55',Muzzle:'#4a403a',Hooves:'#2c2723'}}],"),
            ("wolf:[{k:'wolf',s:0.33},","wolf:[{k:'wolf',s:0.33,c:{Main:'#77736b',Main_Light:'#b0a999'}},"),
            ("fox:[{k:'fox',s:0.2},","fox:[{k:'fox',s:0.2,c:{Main:'#95593a',Main_Light:'#cdc3b2',Black:'#2b2521',Grey:'#8a8076'}},"),
            ("c:{Main:'#d47a24',Main_Light:'#f0e4cf'}","c:{Main:'#ac7446',Main_Light:'#d8ccb6'}"),("c:{Main:'#ebe6dc',Main_Light:'#faf8f2'}","c:{Main:'#d9d3c6',Main_Light:'#e6e1d6'}"),
            ("c:{Main:'#c08c4c',Main_Light:'#dcbc8a',Mane:'#5a3418'}","c:{Main:'#a68559',Main_Light:'#cbb591',Mane:'#4b3322'}"),("c:{Main:'#c69656',Main_Light:'#e2c698'}","c:{Main:'#aa8a5f',Main_Light:'#cfbb98'}"),
            ("goat:[{k:'goat',s:0.25,c:{Main:'#e6dfd0',Main_Light:'#f4efe4',Main_Dark:'#b9b0a0'}},{k:'goat',s:0.25,c:{Main:'#76563a'}},","goat:[{k:'goat',s:0.25,c:{Main:'#d8d0c0',Main_Light:'#e2dccf',Main_Dark:'#aca293'}},{k:'goat',s:0.25,c:{Main:'#6e543d',Main_Light:'#a8967d',Main_Dark:'#4a3a2c'}},"),
            ("pig:[{k:'pig',s:0.17},{k:'pig',s:0.17,f:","pig:[{k:'pig',s:0.17,c:{'Material.003':'#c39c8d','Material':'#8b6a5b'}},{k:'pig',s:0.17,c:{'Material.003':'#c5a595','Material':'#7d6355'},f:"),
            ("sheep:[{k:'sheep',s:0.25,c:{White:'#ece6d8'}}","sheep:[{k:'sheep',s:0.25,c:{White:'#d6cdba',Black:'#2f2a26'}}"),("c:{White:'#98755a',Black:'#33261e'}","c:{White:'#7f6853',Black:'#33281f'}"),
            ("{k:'dog',s:0.24,c:{'Material':'#8a5a34'}}","{k:'dog',s:0.24,c:{'Material':'#77583f'}}"),
            ("{n:'Stag',c:'#a5744a',ant:1},{n:'Doe',c:'#a5744a'}","{n:'Stag',c:'#7f664c',ant:1},{n:'Doe',c:'#8b6d50'}"),("{n:'Tiger',c:'#d9822b'},{n:'White tiger',c:'#ece8de'}","{n:'Tiger',c:'#ac7446'},{n:'White tiger',c:'#d9d3c6'}"),
            ("{n:'Lion',c:'#c99a5a',mane:1},{n:'Lioness',c:'#c99a5a'}","{n:'Lion',c:'#a68559',mane:1},{n:'Lioness',c:'#aa8a5f'}"),("{n:'Fox',c:'#b8622c'}","{n:'Fox',c:'#95593a'}"),("{n:'Dog',c:'#8a5a34'}]","{n:'Dog',c:'#77583f'}]"),
            ("{n:'Sheep',c:'#ece6d6',f:'#2a2420'}","{n:'Sheep',c:'#d6cdba',f:'#2a2420'}"),("{n:'Brown sheep',c:'#a07a5a'","{n:'Brown sheep',c:'#7f6853'"),("goat:[{n:'Goat',c:'#ece6d6'},{n:'Goat',c:'#7a5a3a'}","goat:[{n:'Goat',c:'#d8d0c0'},{n:'Goat',c:'#6e543d'}"),
            ("{n:'Cow',c:'#8a5a3a'},{n:'Highland cow',c:'#b0602e',shag:1}","{n:'Cow',c:'#7b5a40'},{n:'Highland cow',c:'#6e4631',shag:1}"),("{n:'Pig',c:'#e8a8a0'},{n:'Spotted pig',c:'#e8b8a8'","{n:'Pig',c:'#c39c8d'},{n:'Spotted pig',c:'#c5a595'")]: r(a,b)
r("if(c){ q.set(c); for(let j=0;j<3;j++){ const v=I[t+j]; col[v*3]=q.r;","if(typeof c==='number'){ for(let j=0;j<3;j++){ const v=I[t+j]*3; if(col[v]<2) for(let u=0;u<3;u++) col[v+u]+=2*c; } } else if(c){ q.set(c); for(let j=0;j<3;j++){ const v=I[t+j]; col[v*3]=q.r;")
r("f:(m,x,y,z)=>m==='Main'&&Math.sin(x*2.1+z*1.3)+Math.sin(z*1.7-y*1.9+2)>0.35?'#27221f':null}","f:m=>m==='Main'?1:null}")
r("f:(m,x,y,z)=>m==='Material.003'&&Math.sin(x*1.7+z)+Math.sin(y*1.9-z*1.3)>0.7?'#3a2c26':null}","f:m=>m==='Material.003'?2:null}")
r("f:(m,x,y,z)=>m==='Main'&&Math.sin(z*7.5+Math.sin(y*3+x*2)*1.1)>0.5?'#1c1613':null}","f:m=>m==='Main'?3:null}")
r("f:(m,x,y,z)=>m==='Main'&&Math.sin(z*7.5+Math.sin(y*3+x*2)*1.1)>0.5?'#2a2522':null}","f:m=>m==='Main'?3:null}")
r("c:{'Material':'#5f4029','Material.001':'#7a563a','Material.002':'#241a14','Material.003':'#4a3222','Material.006':'#3a2819'}","c:{'Material':'#4d3b2d','Material.001':'#665040','Material.002':'#231b16','Material.003':'#3e3025','Material.006':'#30251d'}")
r("{n:'Brown bear',c:'#6b4a2e'}","{n:'Brown bear',c:'#4d3b2d'}")
