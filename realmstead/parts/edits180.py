# edits180: caves without beams, real rock, ore, clay and gold; no tall made-up flowers (parts/rocks.js, art/rocks.*, art-tools/rocks.py)
# ---- the pictures and shapes ----
r(*(lambda m:(m.group(0),"const ART={n:0,need:%d,"%(int(m.group(1))+2)))(__import__('re').search(r"const ART=\{n:0,need:(\d+),",s)))
r("furnLoad(pic,small), crowdLoad(pic)","furnLoad(pic,small), roxLoad(pic,small), crowdLoad(pic)")
r("const floraMat=Object.assign(makeFlora(false),{zo:2}), floraDepth=",rd('rocks.js')+"const floraMat=Object.assign(makeFlora(false),{zo:2}), floraDepth=")
# ---- veins and clay banks ----
# (what a square's list holds, and in what order, is as it was)
r("if(isRock(o.t)) return ROCKS[(hash2(Math.round(o.x*7),Math.round(o.z*7),55)*3.999)|0]; return OBJ[o.t].mesh; }","if(o.dk) return o.dk; if(isRock(o.t)){ const q=hash2(Math.round(o.x*7),Math.round(o.z*7),55), V=OREK[o.t]; return V?V[q<0.5?0:1]:ROCKS[(q*3.999)|0]; } return OBJ[o.t].mesh; }")
r("SMALL_KEYS=new Set(['fiber','shroom','log','clay'])","SMALL_KEYS=new Set(['fiber','shroom','log','clay','rubble'])")
r("function objMatrix(o,part){\n","function objMatrix(o,part){\n  if(o.dM) return o.dM; if(OREK[o.t]||o.t===CLAY) return oreStands(o);\n")
r("  if(mk){ M[mk].setMatrixAt(o.mi,show?objMatrix(o,'main'):ZERO); M[mk].instanceMatrix.needsUpdate=true; }\n}","  if(mk){ M[mk].setMatrixAt(o.mi,show?objMatrix(o,'main'):o.t===CLAY&&!o.cleared?oreSpent(o):ZERO); M[mk].instanceMatrix.needsUpdate=true; }\n  if(o.ri!==undefined&&M.rubble) M.rubble.setMatrixAt(o.ri,o.alive||o.cleared?ZERO:oreSpent(o));\n}")
cut("    else if(o.t===IRON){ tmpC.setRGB(0.62*o.v,0.42*o.v,0.32*o.v);","    else if(o.t===WHEAT){ M.wheat.setColorAt(","    else if(OREK[o.t]){ M[meshKey(o)].setColorAt(o.mi,oreColor(o,tmpC)); if(o.ri!==undefined&&M.rubble) M.rubble.setColorAt(o.ri,oreColor(o,tmpC,true)); }\n    else if(o.t===CLAY) M.clay.setColorAt(o.mi,oreColor(o,tmpC));\n")
r("  const d0=FOREST.dirty, cnt={}; for(const o of c.objs){ if(hasTrunk(o)){ const k=trunkKey(o); o.ti=cnt[k]||0; cnt[k]=o.ti+1; } const mk=meshKey(o); if(mk){ o.mi=cnt[mk]||0; cnt[mk]=o.mi+1; } }","  const d0=FOREST.dirty, cnt={}; for(const o of c.objs){ if(hasTrunk(o)){ const k=trunkKey(o); o.ti=cnt[k]||0; cnt[k]=o.ti+1; } const mk=meshKey(o); if(mk){ o.mi=cnt[mk]||0; cnt[mk]=o.mi+1; } if(OREK[o.t]){ o.ri=cnt.rubble||0; cnt.rubble=o.ri+1; } }")
r("m=F.m[kk]=new THREE.InstancedMesh(H?H[l]:GEO[k],G?floraMat:vcMat,cap);","m=F.m[kk]=new THREE.InstancedMesh(H?H[l]:GEO[k],G?floraMat:ROX.G[k]?ROX.mat:vcMat,cap);")
r("m.castShadow=l<2&&k!=='shroom'&&k!=='fiber'&&k!=='wheat';","m.castShadow=l<2&&k!=='shroom'&&k!=='fiber'&&k!=='wheat'&&k!=='rubble';")
# they hold you by the shape that is drawn, smaller with every blow; so do the great dripstones and fallen stones of a cave
r("lieReach=o=>o.s*(o.t===LOG?1.5:1.35);","lieReach=o=>o.dk?o.s:o.s*(o.t===LOG?1.5:OREK[o.t]?2:1.35);")
r("  const k=o.mi===undefined?-1:o.mi; let S=HOLD.S.get(o);","  const k=(o.mi===undefined?-1:o.mi)+(OREK[o.t]?o.hp*4096:0); let S=HOLD.S.get(o);")
r("    for(let i=0;i<L.length;i++) if(L[i].alive) f(L[i],a,b); } }","    for(let i=0;i<L.length;i++) if(L[i].alive) f(L[i],a,b); }\n  for(const g of CAVES23.values()) for(const o of g.userData.hold){ const dx=o.x-x, dz=o.z-z, q=o.s+1.2; if(dx*dx+dz*dz<q*q) f(o,a,b); } }")
# ---- the caves' dress ----
cut("const CRYS23=['#57d9ff'","function caves23Tick(dt){","")
r("// ---- what grows and stands in the dark: crystals that give light, pale glowing caps, fangs of stone, pools, old pit props ----","// ---- what stands and hangs in the dark: dripstone, fallen stone, pools (caveDress23, parts/rocks.js) ----")
r("  cv23T-=dt; if(cv23T>0) return; cv23T=0.5; if(GEN<23||!player) return;","  for(const g of CAVES23.values()) if(g.userData.job) dressRun(g,player&&player.under?3:1.2);\n  cv23T-=dt; if(cv23T>0) return; cv23T=0.5; if(GEN<23||!player) return;")
r("  for(const [f,g] of CAVES23) if(!on.has(f)){ scene.remove(g);","  for(const g of CAVES23.values()) dressLay(g,x,z);\n  for(const [f,g] of CAVES23) if(!on.has(f)){ scene.remove(g);")
# ---- warmed behind the loading card ----
r("mesh(wingMat); inst(wingMat); inst(rock23); inst(birdMat);","mesh(wingMat); inst(wingMat); inst(ROX.mat).instanceColor=new THREE.InstancedBufferAttribute(new Float32Array([1,1,1]),3); inst(birdMat);")
r("mesh(ghostPool[0].mt); inst(capM23); inst(crysMat23[0]); mesh(pool23);","mesh(ghostPool[0].mt); { const q=g.clone(); q.setAttribute('color',new THREE.Float32BufferAttribute(new Array(12).fill(1),4)); mesh(pool23).geometry=q; }")
r("the caves' caps, crystals,\n// rocks and pools,","the caves'\n// rocks and pools,")
r("    renderer.initTexture(FURN.col.value); renderer.initTexture(FURN.nrm.value);","    renderer.initTexture(FURN.col.value); renderer.initTexture(FURN.nrm.value); renderer.initTexture(ROX.col.value); renderer.initTexture(ROX.nrm.value);")
# ---- the tall spires of flowers are gone; where one stood a small flower stands ----
r("else if(r>0.93&&b===B_PLAINS) lists.spike.push(item);","else if(r>0.93&&b===B_PLAINS) lists.flower.push(item);")
r("(hash2(gx,gz,78)<0.22?lists.spike:lists.flower).push(item); continue; }","lists.flower.push(item); continue; }")
r("else if(r>0.915&&forest<0.5) lists.spike.push(item);","else if(r>0.915&&forest<0.5) lists.flower.push(item);")
r("shrub:[],tall:[],spike:[]};","shrub:[],tall:[]};")
r("lists.flower.sort((a,b)=>a.v-b.v); lists.spike.sort((a,b)=>a.v-b.v);","lists.flower.sort((a,b)=>a.v-b.v);")
r("if(k==='flower'||k==='spike') tmpC.copy(FLOWERS[it.hue]);","if(k==='flower') tmpC.copy(FLOWERS[it.hue]);")
r("c.decorN[k]=k==='flower'||k==='spike'?","c.decorN[k]=k==='flower'?")
r("DBOX_K=['flower','fern','reed','shrub','spike'];","DBOX_K=['flower','fern','reed','shrub'];")
r("for(const k of ['flower','fern','reed','shrub','spike']){","for(const k of ['flower','fern','reed','shrub']){")
# ---- the caves' own rock, close to ----
# (a face well inside the rock is marked -2 in 'grow', -1 to -2 on the way in, where land has its grass and a dry face under the sea's level -1. There the
# picture of rock is laid three times finer, for a wall is an arm's length off, not across a valley; water has run down it in dark wet
# streaks and left ochre and pale lime; the floor is trodden earth with broken stone and gravel in it)
r("  const N=T.nf, trailF=new Uint8Array(N);\n","  const N=T.nf, trailF=new Uint8Array(N), hollow=features.some(q=>q.deep&&q.x1>x0-2&&q.x0<x0+CHUNK+2&&q.z1>z0-2&&q.z0<z0+CHUNK+2);\n")
r("pos[f*9+8])/3)) gv=-1;\n","pos[f*9+8])/3)) gv=-1;\n    if(hollow&&kind===1&&info[o]<-1.2) gv=-1-smooth(1.2,3.4,-info[o]);\n")
r("float steep=1.0-smoothstep(0.72,0.86,","float cave=step(0.5,-vGrow-1.0+(n3-0.5)*0.9); float steep=1.0-smoothstep(0.72,0.86,")
r("    if(bare*(1.0-sand)-scree>0.01) lay(1.0,","    if(cave>0.5){ float ck=smoothstep(0.54,0.74,vnz(p.xz*0.62+11.0)*0.6+n3*0.4), cw=smoothstep(0.52,0.76,n2*0.6+vnz(p.xz*0.23+31.0)*0.4); vec3 fc=dot(c2,LUM)*mix(vec3(1.62,1.02,0.60),vec3(1.40,1.02,0.70),n3)*mac; lay(1.0,u*0.52,g*0.52,bare*(1.0-0.75*ck),fc*mix(1.10,0.62,cw),0.3,mix(0.93,0.45,cw),1.0,fk*0.5); lay(6.0,u*0.80,g*0.80,bare*ck*0.75,fc*mix(1.05,0.70,cw),0.4,mix(0.9,0.5,cw),1.2,fk*0.5); scree=0.0; bare=0.0; }\n    if(bare*(1.0-sand)-scree>0.01) lay(1.0,")
r("const float S1=0.105; vec2 wz=","float S1=mix(0.105,0.34,cave); vec2 wz=")
r("    // red rock lies in beds, dark and pale, that run level round a hill\n","""    if(cave>0.5){ float al=p.x*0.72+p.z*0.69, bl=p.x*0.69-p.z*0.72, run=vnz(vec2(al*1.15+n1*2.0+0.35*vnz(p.xy*1.7),p.y*0.13+4.0))*0.55+vnz(vec2(bl*1.05+n2,p.y*0.17+9.0))*0.45, where=vnz(p.xz*0.11+p.y*0.05+21.0);
      caveW=smoothstep(0.50,0.66,run*0.62+where*0.38); float och=smoothstep(0.50,0.72,vnz(vec2(al*0.55+3.0,p.y*0.30+n2*1.4))*0.6+where*0.4), lime=smoothstep(0.66,0.78,vnz(vec2(bl*1.9+7.0,p.y*0.24+n1))*0.7+n3*0.3)*(1.0-caveW);
      R=mix(R,R*vec3(1.42,1.02,0.60),och*0.55); R=mix(R,vec3(0.30,0.27,0.22)*(0.55+0.9*rh),lime*0.42); R*=mix(1.10,0.50,caveW); rn*=1.25; }
    // red rock lies in beds, dark and pale, that run level round a hill
""")
r("ro=mix(ro,0.86,k); hh=mix(hh,rh,k); }","ro=mix(ro,mix(0.86,0.42,caveW),k); hh=mix(hh,rh,k); }")
r("vec3 gA; vec2 gN; float gW, gR, gH, gG, gS;","vec3 gA; vec2 gN; float gW, gR, gH, gG, gS, caveW=0.0;")
# ---- a mine's own timber stands where it goes into earth, better made; none at a cave's mouth, where the walls are rock ----
# (the owner: "you don't need beams in the caves. They don't look realistic")
cut("// a set of round timber: two props and a cap on them,","const pickRack=(K,x,z)=>","""// a set of round timber: two props on their sills, heads let into the cap, driven tight with wedges; at z; x how far out they stand, h how high, r how thick
const propSet=(K,z,x,h,r)=>{ for(const e of [-1,1]){ const X=e*(x+0.09), y=K.fl(e*x,z); K.log([X,y-0.3,z],[e*x,h+r*0.3,z],r*(0.94+K.q()*0.14)); K.beam([X-0.26,y+0.02,z],[X+0.26,y+0.02,z],0.3,0.07,BWOOD.old); K.beam([e*(x+r*1.7),h+r*2.02,z],[e*(x-r*0.6),h+r*2.3,z],0.13,0.05,BWOOD.pale,'az'); } K.log([-x-r*2.5,h+r*0.92,z],[x+r*2.5,h+r*0.92,z],r*1.16); };
// boards over the caps and behind the props, from one set to the next, as they came to hand
const lagging=(K,z0,z1,x,h,r)=>{ const q=K.q, C=[BWOOD.old,BWOOD.dark,BWOOD.pale,BWOOD.old]; for(let i=0;i<7;i++){ const X=(i-3)*0.31+(q()-0.5)*0.06, y=h+r*2.16+q()*0.03; if(q()<0.9) K.beam([X,y,z0+0.16+q()*0.2],[X+(q()-0.5)*0.06,y,z1-0.12-q()*0.25],0.22+q()*0.07,0.036,C[(q()*4)|0]); }
  for(const e of [-1,1]) for(let i=0;i<5;i++){ const y=K.fl(e*x,(z0+z1)/2)+0.42+i*0.42+(q()-0.5)*0.06, X=e*(x+r*1.25+0.03); if(y<h&&q()<0.86) K.beam([X,y,z0+0.16+q()*0.2],[X+e*(q()-0.5)*0.05,y+(q()-0.5)*0.06,z1-0.12-q()*0.25],0.036,0.23+q()*0.08,C[(q()*4)|0]); } };
""")
r("for(let i=1;i<=3;i++) propSet(K,zp-i*2.2,1.36,2.62,0.14);","for(let i=1;i<=3;i++){ propSet(K,zp-i*2.2,1.36,2.62,0.14); lagging(K,zp-i*2.2,zp-(i-1)*2.2,1.36,2.62,0.14); }")
cut("BUILT.cavemine=(s,K)=>{ const z0=-2.4;","K.tub(0,1.4,0,'#8d929b',K.rails(-9,3.5));","""// (no timber in a cave: its walls are rock and stand by themselves. The lamp hangs on a pole beside the mouth)
BUILT.cavemine=(s,K)=>{ K.thing(); { const x=2.35, z=-1.1, y=K.fl(x,z); K.log([x,y-0.4,z],[x+0.04,y+2.88,z],0.075); K.col(x,z,0.12,0.12); K.lamp(x+0.02,z+0.07,y+0.18); } """)
# ---- the clay pit's sides are the same clay as the banks: cut back with the spade, in beds ----
r("BUILT.claypit=(s,K)=>{ const q=K.q;","BUILT.claypit=(s,K,g)=>{ const q=K.q;")
r("K.col(X,Z,0.4,0.8,r,undefined,y+0.7); } };","""K.col(X,Z,0.4,0.8,r,undefined,y+0.7); }
  { const L=[[0.3,-2.45,1.12],[-2.4,-0.45,1.0],[-0.7,1.9,0.94]], m=new THREE.InstancedMesh(ROX.G.clay[0],ROX.mat,L.length), o=new THREE.Object3D(); L.forEach(([x,z,k],i)=>{ o.position.set(x,K.gy(x*0.8,(z+0.3)*0.8-0.3)-0.05,z); o.rotation.set(0,Math.atan2(-x,-0.3-z)+(q()-0.5)*0.3,0); o.scale.set(k,k*1.3,k); o.updateMatrix(); m.setMatrixAt(i,o.matrix); m.setColorAt(i,tmpC.setRGB(3,1,1)); }); m.frustumCulled=false; m.castShadow=m.receiveShadow=true; m.zo=2; g.add(m); } };""")
