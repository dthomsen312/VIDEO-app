// ================= the beasts (16 Dec) =================
// (the owner, 16 Dec: "I do want you to work on the animals as well") animals made and moved by an artist (Quaternius's
// free CC0 packs; art/beasts.bin): they walk and gallop at the pace they really go, graze, look about, strike, flinch
// and fall. The bear, the great cats, the goat and the boar are reshaped from their nearest kin. Each stands in for the old figure while you are near enough to see it
const BEASTS={ready:false,meta:null,buf:null,o:0,geo:new Map(),clips:new Map(),list:new Set(),dying:[]};
function beastLoad(buf){ const n=new DataView(buf).getUint32(0,true); BEASTS.meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))); BEASTS.buf=buf; BEASTS.o=4+n; BEASTS.ready=true; }
const bAt=(T,o,n)=>new T(BEASTS.buf.slice(BEASTS.o+o,BEASTS.o+o+n*T.BYTES_PER_ELEMENT));
const lin2s=v=>v<=0.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-0.055;
function beastBase(k){ let g=BEASTS.geo.get(k); if(g) return g; const h=BEASTS.meta[k], n=h.nv, P=bAt(Uint16Array,h.pos,n*3), N=bAt(Int8Array,h.nrm,n*3), pos=new Float32Array(n*3), nrm=new Float32Array(n*3); for(let i=0;i<n*3;i++){ pos[i]=h.lo[i%3]+P[i]*h.sc[i%3]; nrm[i]=N[i]/127; }
  g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(nrm,3)); g.setAttribute('skinIndex',new THREE.BufferAttribute(bAt(Uint8Array,h.sj,n*4),4)); g.setAttribute('skinWeight',new THREE.BufferAttribute(bAt(Uint8Array,h.sw,n*4),4,true)); g.setIndex(new THREE.BufferAttribute(bAt(Uint16Array,h.idx,h.ni),1));
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,2,0),9); g.sl=bAt(Uint8Array,h.sl,n); BEASTS.geo.set(k,g); return g; }
// its coat: each part's colour by the name the artist gave it, or the pack's own; fn: a pattern over the main coat
function beastGeo(k,key,coat,fn){ const id=k+'|'+key; let g=BEASTS.geo.get(id); if(g) return g; const b=beastBase(k), h=BEASTS.meta[k], n=h.nv, col=new Float32Array(n*3), C=h.mats.map(([nm,c])=>coat&&coat[nm]?new THREE.Color(coat[nm]):new THREE.Color(lin2s(c[0]),lin2s(c[1]),lin2s(c[2]))), q=new THREE.Color(), I=b.index.array, P=b.attributes.position.array;
  for(let i=0;i<n;i++){ const c=C[b.sl[i]]; col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; }
  if(fn) for(let t=0;t<h.ni;t+=3){ const a=I[t], s=b.sl[a], x=(P[a*3]+P[I[t+1]*3]+P[I[t+2]*3])/3, y=(P[a*3+1]+P[I[t+1]*3+1]+P[I[t+2]*3+1])/3, z=(P[a*3+2]+P[I[t+1]*3+2]+P[I[t+2]*3+2])/3, c=fn(h.mats[s][0],x,y,z,h); if(c){ q.set(c); for(let j=0;j<3;j++){ const v=I[t+j]; col[v*3]=q.r; col[v*3+1]=q.g; col[v*3+2]=q.b; } } }
  g=new THREE.BufferGeometry(); for(const a of ['position','normal','skinIndex','skinWeight']) g.setAttribute(a,b.attributes[a]); g.setIndex(b.index); g.setAttribute('color',new THREE.BufferAttribute(col,3)); g.boundingSphere=b.boundingSphere; BEASTS.geo.set(id,g); return g; }
function beastClips(k){ let L=BEASTS.clips.get(k); if(L) return L; L={}; const h=BEASTS.meta[k]; for(const c of h.clips){ const tot=c.tr.reduce((s,t)=>s+t[2]*(t[1]?3:4),0), q=bAt(Int16Array,c.q,tot), T=[]; let o=0; for(const [b,kind,nf] of c.tr){ const dim=kind?3:4, times=new Float32Array(nf), vals=new Float32Array(nf*dim); for(let f=0;f<nf;f++) times[f]=nf===1?0:Math.min(c.d,f/c.fps); for(let i=0;i<nf*dim;i++) vals[i]=q[o++]/32767*(kind?c.m:1); T.push(kind?new THREE.VectorKeyframeTrack(h.names[b]+'.position',times,vals):new THREE.QuaternionKeyframeTrack(h.names[b]+'.quaternion',times,vals)); } const a=new THREE.AnimationClip(c.n,c.d,T); a.g=c.g||0; L[c.n]=a; } BEASTS.clips.set(k,L); return L; }
let beastMat=null;
function makeBeast(k,key,coat,fn,size){
  const h=BEASTS.meta[k], bones=h.names.map((n,i)=>{ const b=new THREE.Bone(), r=h.rest[i]; b.name=n; b.position.set(r[0],r[1],r[2]); b.quaternion.set(r[3],r[4],r[5],r[6]); b.scale.set(r[7],r[8],r[9]); return b; }), top=new THREE.Group(); new THREE.Matrix4().fromArray(h.arm).decompose(top.position,top.quaternion,top.scale); bones.forEach((b,i)=>{ if(h.par[i]>=0) bones[h.par[i]].add(b); else top.add(b); });
  const ib=bAt(Float32Array,h.ibm,h.names.length*16), mesh=new THREE.SkinnedMesh(beastGeo(k,key,coat,fn),beastMat||(beastMat=toonMat({skinning:true,vertexColors:true}))); mesh.add(top); mesh.bind(new THREE.Skeleton(bones,h.names.map((x,i)=>new THREE.Matrix4().fromArray(ib,i*16))),new THREE.Matrix4()); mesh.castShadow=true; mesh.receiveShadow=true; mesh.scale.setScalar(size);
  const g=new THREE.Group(); g.add(mesh); return {k,g,mesh,bones,size,mixer:new THREE.AnimationMixer(mesh),C:beastClips(k),acts:{},cur:null,base:null,prev:null,pw:0,shot:null,sw:0,spd:0,t:Math.random()*9,pitch:0,head:bones[h.names.indexOf('Head')]}; }
// one step of its motion. want: the clip, ts: how fast, dt
function beastPlay(B,want,ts,dt){ const act=n=>B.acts[n]||(B.acts[n]=B.mixer.clipAction(B.C[n])); if(!B.C[want]) want=B.C.Idle?'Idle':Object.keys(B.C)[0];
  if(want!==B.base){ if(B.prev&&B.prev!==B.cur) B.prev.stop(); B.prev=B.cur; B.pw=B.cur?1:0; const a=act(want); a.reset(); a.play(); if(!B.prev) a.time=Math.random()*a.getClip().duration; B.cur=a; B.base=want; }
  B.cur.timeScale=ts; B.pw=Math.max(0,B.pw-dt*4.5); if(B.prev&&B.pw<=0){ B.prev.stop(); B.prev=null; } const on=B.shot&&B.shot.isRunning(); B.sw=clamp(B.sw+(on?dt*12:-dt*5),0,1); if(!on&&B.sw<=0&&B.shot){ B.shot.stop(); B.shot=null; }
  B.cur.setEffectiveWeight((1-B.sw)*(1-B.pw)); if(B.prev) B.prev.setEffectiveWeight((1-B.sw)*B.pw); if(B.shot) B.shot.setEffectiveWeight(B.sw); B.mixer.update(dt); }
function beastShot(B,n,dur){ if(!B.C[n]) return; const a=B.mixer.clipAction(B.C[n]); if(B.shot&&B.shot!==a) B.shot.stop(); a.setLoop(THREE.LoopOnce,1); a.clampWhenFinished=true; a.reset(); a.timeScale=B.C[n].duration/dur; a.play(); B.shot=a; }
// which beast each kind is, its size, and its coats
const BCOAT={
  deer:[{k:'stag',s:0.42},{k:'doe',s:0.36},{k:'stag',s:0.42,c:{'Material':'#8d8174','Material.003':'#d8d0c2'}}],
  horse:[{k:'horse',s:0.5}], mule:[{k:'donkey',s:0.46}],
  cow:[{k:'cow',s:0.36,c:{Main:'#ece6da'},f:(m,x,y,z)=>m==='Main'&&Math.sin(x*2.1+z*1.3)+Math.sin(z*1.7-y*1.9+2)>0.35?'#27221f':null},{k:'cow',s:0.36},{k:'bull',s:0.37,c:{Main:'#a4562a'}},{k:'cow',s:0.36,c:{Main:'#2d2825',Main_Light:'#6b5f55'}}],
  wolf:[{k:'wolf',s:0.33},{k:'wolf',s:0.34,c:{Main:'#54443a',Main_Light:'#8d7864'}},{k:'wolf',s:0.34,c:{Main:'#dcd9d2',Main_Light:'#f4f2ec'}}],
  fox:[{k:'fox',s:0.2},{k:'fox',s:0.2,c:{Main:'#e8e6e0',Grey:'#d4d2cc',Black:'#b8b5ae'}}],
  bear:[{k:'bear',s:0.5,c:{'Material':'#5f4029','Material.001':'#7a563a','Material.002':'#241a14','Material.003':'#4a3222','Material.006':'#3a2819'}},{k:'bear',s:0.46,c:{'Material':'#2b2725','Material.001':'#4a3c32','Material.003':'#1f1c1a','Material.006':'#1c1917'}},{k:'bear',s:0.56,c:{'Material':'#ebe6da','Material.001':'#f6f3ea','Material.003':'#d8d2c4','Material.006':'#2a2624'}}],
  tiger:[{k:'tiger',s:0.42,c:{Main:'#d47a24',Main_Light:'#f0e4cf'},f:(m,x,y,z)=>m==='Main'&&Math.sin(z*7.5+Math.sin(y*3+x*2)*1.1)>0.5?'#1c1613':null},{k:'tiger',s:0.42,c:{Main:'#ebe6dc',Main_Light:'#faf8f2'},f:(m,x,y,z)=>m==='Main'&&Math.sin(z*7.5+Math.sin(y*3+x*2)*1.1)>0.5?'#2a2522':null}],
  lion:[{k:'lion',s:0.43,c:{Main:'#c08c4c',Main_Light:'#dcbc8a',Mane:'#5a3418'}},{k:'lioness',s:0.4,c:{Main:'#c69656',Main_Light:'#e2c698'}}],
  goat:[{k:'goat',s:0.25,c:{Main:'#e6dfd0',Main_Light:'#f4efe4',Main_Dark:'#b9b0a0'}},{k:'goat',s:0.25,c:{Main:'#76563a'}},{k:'goat',s:0.25,c:{Main:'#332e2b',Main_Light:'#6a6058'}},{k:'goat',s:0.31,c:{Main:'#d2cabb',Main_Light:'#efeae0'}}],
  pig:[{k:'pig',s:0.17},{k:'pig',s:0.17,f:(m,x,y,z)=>m==='Material.003'&&Math.sin(x*1.7+z)+Math.sin(y*1.9-z*1.3)>0.7?'#3a2c26':null},{k:'pig',s:0.17,c:{'Material.003':'#37302d','Material':'#1c1816'}}],
  boar:[{k:'boar',s:0.19,c:{'Material.003':'#4a382b','Material':'#241a15'}}],
  sheep:[{k:'sheep',s:0.25,c:{White:'#ece6d8'}},{k:'sheep',s:0.25,c:{White:'#3b3532',Black:'#1d1a18'}},{k:'sheep',s:0.25,c:{White:'#98755a',Black:'#33261e'}}],
  dog:[{k:'dog',s:0.24},{k:'dog',s:0.24,c:{'Material':'#8a5a34'}}]};
// ---- lent to the creatures near you ----
const BNEAR=62, BFAR=78, BMAX=30, BGRAZE=new Set(['deer','sheep','cow','goat','horse','mule','pig','boar']), bHide=new THREE.MeshBasicMaterial({visible:false,skinning:true});
const beastFetch=()=>fetch('art/beasts.json').then(r=>r.json()).then(j=>{ const s=atob(j.b), n=s.length, u=new Uint8Array(n); for(let i=0;i<n;i++) u[i]=s.charCodeAt(i); beastLoad(u.buffer); }).catch(e=>console.warn('beasts',e));
function beastTake(R,m){ const L=BCOAT[R.kind], b=L[(R.v|0)%L.length]; let c=b.c, key=R.kind+(R.v|0); if(R.kind==='horse'&&(m.coat||R.coatC)){ const k=m.coat||R.coatC, pale=new THREE.Color(k).getHSL({h:0,s:0,l:0}).l>0.68; c={Main:k,Main_Dark:shade(k,0.72),Main_Light:shade(k,1.25),Hair:pale?'#cfc6b4':shade(k,0.36)}; key='horse'+k; }
  const B=makeBeast(b.k,key,c,b.f,b.s); B.gr=BGRAZE.has(R.kind); B.hy=b.s; B.lx=m.x; B.lz=m.z;
  if(R.saddle){ B.g.updateMatrixWorld(true); const t=B.bones[BEASTS.meta[b.k].names.indexOf('Torso2')]||B.bones[0], S=new THREE.Group(); const a=new THREE.Mesh(G.box,matOf('#5a3a24')), q=new THREE.Mesh(G.box,matOf('#7a2f24')); a.scale.set(0.5,0.12,0.62); a.position.y=0.05; q.scale.set(0.72,0.05,0.8); for(const o of [a,q]){ o.castShadow=true; S.add(o); } const bx=new THREE.Box3().setFromObject(B.mesh); const M=new THREE.Matrix4().copy(t.matrixWorld).invert().multiply(new THREE.Matrix4().makeTranslation(0,1.63,0)); M.decompose(S.position,S.quaternion,S.scale); t.add(S); B.saddle=S; }
  R.beast=B; R.g.add(B.g); R.mesh.material=bHide; R.matOld=R.mat; BEASTS.list.add(R); return B; }
function beastDrop(R){ const B=R.beast; if(!B) return; B.mixer.stopAllAction(); B.g.parent&&B.g.parent.remove(B.g); B.mesh.skeleton.dispose(); R.beast=null; R.mesh.material=R.mat||rigMat; BEASTS.list.delete(R); }
function beastStep(R,m,dt){
  if(!BEASTS.ready||!BCOAT[R.kind]) return false; const fx=player?player.x:m.x, fz=player?player.z:m.z, d=Math.hypot(m.x-fx,m.z-fz); let B=R.beast;
  if(!B){ if(d>BNEAR||BEASTS.list.size>=BMAX||!R.mesh||m.pup) return false; B=beastTake(R,m); } else if(d>BFAR){ beastDrop(R); return false; }
  if(B.saddle) B.saddle.visible=R.saddle.visible;
  const v=dt>0?Math.hypot(m.x-B.lx,m.z-B.lz)/dt:0; B.lx=m.x; B.lz=m.z; B.spd=lerp(B.spd,Math.min(v,14),Math.min(1,dt*7)); B.t-=dt;
  const W=B.C.Walk, gw=(W&&W.g||5)*B.size, gr=(B.C.Run&&B.C.Run.g||gw*4/B.size)*B.size; let want='Idle', ts=1;
  if(B.spd>0.22){ const run=B.C.Run&&B.spd>Math.max(gw*1.9,(gw+gr)*0.36); want=run?'Run':'Walk'; ts=clamp(B.spd/(run?gr:gw),run?0.55:0.6,run?1.7:2.4); m.grazeT=-1; }
  else if(B.t<0){ const r=Math.random(); B.idle=B.gr&&!m.ridden&&r<0.62?'Eat':r<0.8?'Idle2':'Idle'; B.t=B.idle==='Eat'?rand(5,12):rand(3,7); } if(want==='Idle'&&B.idle) want=m.ridden||m.enemy?'Idle':B.idle;
  if(m.swing>0&&!(B.ls>0)) beastShot(B,'Hit',0.62); B.ls=m.swing; if(m.hurt>0.1&&!(B.lh>0.1)) beastShot(B,'Ouch',0.4); B.lh=m.hurt; const fm=m.hurt>0.23?rigFlashMat:beastMat; if(B.mesh.material!==fm) B.mesh.material=fm;
  // it stands square to the slope of what it stands on: the ground, a bridge's deck (not the river's bed below it),
  // the water's floor; a drop at its nose or tail (a quay's edge) is not a slope
  if((B.pt=(B.pt||0)-dt)<0&&!featAt(m.x,m.z)){ B.pt=0.2; const a=R.g.rotation.y, l=0.7, sx=Math.sin(a)*l, cx=Math.cos(a)*l; const sf=(x,z)=>{ const h=Math.max(groundAt(x,z),deckAt(x,z),frozen()?0:-0.9); return m.y!==undefined&&Math.abs(h-m.y)>0.9?m.y:h; }; B.pw2=clamp(Math.atan2(sf(m.x-sx,m.z-cx)-sf(m.x+sx,m.z+cx),l*2),-0.6,0.6); } B.pitch=lerp(B.pitch,B.pw2||0,Math.min(1,dt*6)); B.g.rotation.x=B.pitch;
  // (farther off it moves at half the rate: nobody can tell)
  B.acc=(B.acc||0)+dt; if(d>30&&(B.skip=!B.skip)) return true; beastPlay(B,want,ts,B.acc); B.acc=0; return true; }
// it falls where it stood, and lies there a while
function beastDie(m){ const R=m.rig, B=R&&R.beast; if(!B||!B.C.Die) return; const g=R.g; BEASTS.list.delete(R); R.beast=null; B.g.position.copy(g.position); B.g.rotation.set(B.pitch,g.rotation.y,0,'YXZ'); B.mesh.material=beastMat; if(B.saddle) B.saddle.visible=false; scene.add(B.g); beastShot(B,'Die',1.15); B.sw=0.6; BEASTS.dying.push({B,t:0,y:g.position.y}); }
function beastsTick(dt){ for(const R of BEASTS.list) if(!R.g.parent){ R.beast.mesh.skeleton.dispose(); R.beast=null; BEASTS.list.delete(R); }
  for(let i=BEASTS.dying.length-1;i>=0;i--){ const D=BEASTS.dying[i]; D.t+=dt; if(D.t<2){ const a=D.B.shot; D.B.sw=1; if(a){ a.setEffectiveWeight(1); if(D.B.cur) D.B.cur.setEffectiveWeight(0); D.B.mixer.update(dt); } } if(D.t>6) D.B.g.position.y=D.y-(D.t-6)*0.45; if(D.t>8.5){ scene.remove(D.B.g); D.B.mesh.skeleton.dispose(); BEASTS.dying.splice(i,1); } } }
