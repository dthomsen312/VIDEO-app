// ================= ways worn by feet (edits222) =================
// (the owner, 31 December: "Pathways should form naturally in the land") Where people walk again and again the grass lies flat, then earth shows through in the middle,
// then there is a clear footpath; where nobody goes any more the grass is back after three days of the game.
// TROD.sq: squares of 16 m, made only where somebody has walked: for each half metre how many went over it lately (n, in 256ths, 40 at most) and when the last one did
// (t, in 64ths of a day). Nothing is worked out for a place while nobody walks there: how much is left of it follows from the time when it is read (trodLeft).
// Your own page counts when you play alone; in a shared world the host's does, and tells the others.
const TROD={S:0.5,sq:new Map(),lk:-1,lq:null,k:3.2,max:40,lo:3,hi:18,on:true,pull:0.45,half:8,clock:0,roll:0,seed:1,sweep:null,plant:null,q:[],sent:null,sendT:0,
  slot:new Float64Array(256).fill(-1),sv:new Int32Array(256),st:new Float32Array(256),has:new Uint8Array(256),data:new Uint8Array(512*512),tmp:new Uint8Array(1024),tex:null,U:null};
TROD.tex=new THREE.DataTexture(TROD.data,512,512,THREE.LuminanceFormat); TROD.tex.wrapS=TROD.tex.wrapT=THREE.RepeatWrapping; TROD.tex.magFilter=TROD.tex.minFilter=THREE.LinearFilter; TROD.tex.generateMipmaps=false; TROD.tex.needsUpdate=true;
TROD.U={tTrd:{value:TROD.tex},uTrdC:{value:new THREE.Vector3(0.4,0.26,0.11)}};
const trodKey=(i,j)=>(i+8192)*16384+j+8192, trodNow=()=>Math.floor(time*64)&65535;
// what is left of a use so long ago (64ths of a day): day by day less, nothing by the end of the third
const trodLeft=a=>a<=0?1:a<192?1-a/192:0, trodAge=(now,t)=>(now-t)<<16>>16;
function trodSq(i,j,make){ const k=trodKey(i,j); if(TROD.lk===k&&TROD.lq) return TROD.lq; let q=TROD.sq.get(k); if(!q){ if(!make) return null; q={i,j,n:new Uint16Array(1024),t:new Uint16Array(1024),v:1,big:0,s:'',pl:0,out:0}; TROD.sq.set(k,q); } TROD.lk=k; TROD.lq=q; return q; }
// how many went over the half metre with this place in it lately; how worn it is to look at (0 grass as it grows, 1 a clear way), smoothly between them
function trodRaw(x,z){ if(!TROD.sq.size) return 0; const i=Math.floor(x*2), j=Math.floor(z*2), q=trodSq(i>>5,j>>5); if(!q) return 0; const c=((j&31)<<5)|(i&31), n=q.n[c]; return n?n/256*trodLeft(trodAge(trodNow(),q.t[c])):0; }
const trodK=n=>n<=TROD.lo?0:n>=TROD.hi?1:(n-TROD.lo)/(TROD.hi-TROD.lo);
function trodV(x,z){ return TROD.sq.size?trodK(trodRaw(x,z)):0; }
function trodAt(x,z){ if(!TROD.sq.size) return 0; const a=x*2-0.5, b=z*2-0.5, i=Math.floor(a), j=Math.floor(b), u=a-i, v=b-j, f=(p,q)=>trodV((p+0.5)/2,(q+0.5)/2); return (f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v; }
// ---- who wears it ----
// feet at x,z: shared out over the four half metres nearest
function trodPut(x,z,a){ const X=x*2-0.5, Z=z*2-0.5, i=Math.floor(X), j=Math.floor(Z), u1=X-i, v1=Z-j, u=u1*u1*(3-2*u1), v=v1*v1*(3-2*v1), now=trodNow();
  for(let e=0;e<4;e++){ const p=i+(e&1), r=j+(e>>1), w=a*(e&1?u:1-u)*(e>>1?v:1-v); if(w<0.004) continue; const q=trodSq(p>>5,r>>5,true), c=((r&31)<<5)|(p&31); let n=q.n[c]; if(n) n*=trodLeft(trodAge(now,q.t[c]));
    n=Math.min(TROD.max*256,n+w*256); q.n[c]=n; q.t[c]=now; q.v++; q.out=1; if(n>q.big) q.big=n; } }
// may a way be worn here: not on roads, a shovel's path or a town's paving, not in water or on a floor
function trodFree(x,z){ const k=gk(Math.round(x/CELL),Math.round(z/CELL)); if(trails.size&&trails.has(k)||paths.size&&paths.has(k)) return false; if(CITIES.length){ const c=cityOf(x,z,0); if(c&&paveOne(c,x,z)) return false; } return true; }
// how much one of them wears it, against one person walking somewhere; those who only stroll about home tread lighter, beasts that graze leave no way
const trodKind=m=>{ const k=m.kind; if(k==='villager'||k==='citizen'||k==='soldier'||k==='king') return m.pose||m.hidden||m.inHouse?0:m.speedNow<1.7?0.3:1; if(k==='horse') return m.ridden||m.led||m.tamed&&m.speedNow>2.4?2.5:0; if(k==='caravan') return 3; return m.led?0.7:0; };
// one of them has come on more than half a metre since it was last looked at
function trodWalk(m,D,w){ const dx=m.x-D.x, dz=m.z-D.z, d=Math.sqrt(dx*dx+dz*dz); D.x=m.x; D.z=m.z; if(!(d<6)||!w) return; const g=groundAt(m.x,m.z); if(g<0.4||Math.abs((m.y===undefined?g:m.y)-g)>0.3||featAt(m.x,m.z)) return;
  // (nobody walks a line drawn with a ruler: a hand's breadth to one side or the other, slowly changing; wheels keep their two ruts)
  let s=TROD.seed=(TROD.seed*16807)%2147483647; D.o=D.o*0.93+(s/2147483647-0.5)*0.1; const n=Math.max(1,Math.round(d/0.6)), a=w*TROD.k*d/n, ux=dx/d, uz=dz/d, rut=m.kind==='caravan';
  for(let i=1;i<=n;i++){ const t=i/n-1, x=m.x+dx*t, z=m.z+dz*t; if(!trodFree(x,z)) continue; if(rut){ trodPut(x+uz*0.72,z-ux*0.72,a); trodPut(x-uz*0.72,z+ux*0.72,a); } else trodPut(x+uz*D.o,z-ux*D.o,a); } }
function trodStep(m){ const D=m.td; if(!D){ m.td={x:m.x,z:m.z,o:0}; return; } const dx=m.x-D.x, dz=m.z-D.z; if(dx*dx+dz*dz>0.3) trodWalk(m,D,trodKind(m)); }
// ---- each frame ----
function trodTick(dt){ const T=TROD; T.on=!net.guest(); T.clock+=dt; if(!player) return;
  if(T.on){ const me=(m,w)=>{ const D=m.td||(m.td={x:m.x,z:m.z,o:0}), dx=m.x-D.x, dz=m.z-D.z; if(dx*dx+dz*dz>0.3) trodWalk(m,D,w); };
    if(player.alive) me(player,player.riding||player.boat||player.swimming||player.gliding||player.grounded===false||player.inHouse?0:1);
    if(net.active) for(const a of net.avatars) if(a.x!==undefined) me(a,a.ride||a.riding||a.swim||a.sit?0:1); }
  if(T.sq.size||T.any){ trodMap(12); trodSweep(); trodPlants(); }
  if(T.on&&net.active&&MP.avatars.size){ T.sendT-=dt; if(T.sendT<=0){ T.sendT=1.5; trodSend(); } } }
// the map the ground's shader reads: 512 half metres each way, rolling along with the camera a square at a time; a square is written again when somebody has walked there
// (once a second at most) and now and then as it fades, its own 32 by 32 dots sent and no others
function trodMap(n){ const T=TROD, ci=Math.floor(camera.position.x/16)-8, cj=Math.floor(camera.position.z/16)-8; if(T.sea!==SB.key){ T.sea=SB.key; const c=SB.pal.trail; T.U.uTrdC.value.set(c.r*c.r,c.g*c.g,c.b*c.b); }
  let any=0; for(let r=0;r<n;r++){ const s=T.roll=(T.roll+1)&255, a=s&15, b=s>>4, i=ci+((a-ci)&15), j=cj+((b-cj)&15), k=trodKey(i,j), q=T.sq.get(k), same=T.slot[s]===k;
    if(!q){ if(!same){ T.slot[s]=k; if(T.has[s]) trodDraw(s,null); } else if(T.has[s]) trodDraw(s,null); continue; }
    any=1; if(same&&T.clock-T.st[s]<(T.sv[s]!==q.v?1:20)) continue; T.slot[s]=k; T.sv[s]=q.v; T.st[s]=T.clock; trodDraw(s,q); } T.any=any||T.sq.size>0||T.has.includes(1); }
function trodDraw(s,q){ const T=TROD, B=T.tmp, now=trodNow(); let m=0; if(!q||q.big<T.lo*256) B.fill(0); else for(let c=0;c<1024;c++){ const n=q.n[c]; const v=n?Math.round(255*trodK(n/256*trodLeft(trodAge(now,q.t[c])))):0; B[c]=v; if(v>m) m=v; }
  if(!m&&!T.has[s]) return; T.has[s]=m?1:0; const x=(s&15)*32, y=(s>>4)*32; for(let r=0;r<32;r++) T.data.set(B.subarray(r*32,r*32+32),(y+r)*512+x);
  const p=renderer.properties.get(T.tex), gl=renderer.getContext(); if(!p.__webglTexture||p.__version!==T.tex.version){ T.tex.needsUpdate=true; return; }   // (not there yet: all of it, with the first picture)
  renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D,p.__webglTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); gl.pixelStorei(gl.UNPACK_ALIGNMENT,1); gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,32,32,gl.LUMINANCE,gl.UNSIGNED_BYTE,B); }
// a square a frame looked over: what has grown back is forgotten, a square with nothing left is let go
function trodSweep(){ const T=TROD; if(!T.sweep) T.sweep=T.sq.values(); const r=T.sweep.next(); if(r.done){ T.sweep=null; return; } const q=r.value, now=trodNow(); let b=0;
  for(let c=0;c<1024;c++){ const n=q.n[c]; if(!n) continue; const f=trodLeft(trodAge(now,q.t[c])); if(f<=0){ q.n[c]=0; q.v++; } else if(n*f>b) b=n*f; } q.big=b; if(!b||T.sq.size>1200&&b<T.lo*256){ T.sq.delete(trodKey(q.i,q.j)); T.lk=-1; T.lq=null; } }
// ---- what grows on it ----
// how far the thick grass gives way: the most worn half metre beside a tuft counts too, for its blades lean out over the path
function trodGrass(x,z){ if(!TROD.sq.size) return 0; const i=Math.floor(x*2), j=Math.floor(z*2); if(!trodSq(i>>5,j>>5)&&(i&31)>0&&(i&31)<31&&(j&31)>0&&(j&31)<31) return 0; let b=trodV(x,z); const c=b; for(let a=0;a<4&&b<1;a++){ const v=trodV(x+(a<2?(a?0.55:-0.55):0),z+(a>1?(a>2?0.55:-0.55):0)); if(v>b) b=v; } return c>0.34?1:b*0.72; }
// flowers, ferns and tufts that stood where it is bare now go (a square a second at most)
function trodPlants(){ const T=TROD; if(T.clock<(T.pT||0)) return; T.pT=T.clock+1; if(!T.plant) T.plant=T.sq.values(); let q; for(;;){ const r=T.plant.next(); if(r.done){ T.plant=null; return; } q=r.value; if(q.pl!==q.v&&q.big>=(T.lo+7)*256&&Math.abs(q.i*16-player.x)<140&&Math.abs(q.j*16-player.z)<140) break; }
  const c=chunks.get(ck(Math.floor(q.i/3),Math.floor(q.j/3))); if(!c||!c.decorList||!c.decorM) return; q.pl=q.v; let any=false; const x0=q.i*16, z0=q.j*16;
  for(const k of Object.keys(c.decorList)){ const L=c.decorList[k], keep=L.filter(it=>it.x<x0||it.x>=x0+16||it.z<z0||it.z>=z0+16||trodV(it.x,it.z)<0.35); if(keep.length===L.length) continue; any=true; if(!keep.length){ delete c.decorList[k]; delete c.decorM[k]; delete c.decorC[k]; delete c.decorN[k]; continue; }
    const M=new Float32Array(keep.length*16); keep.forEach((it,n)=>{ dummy.position.set(it.x,it.y-0.05,it.z); dummy.rotation.set(0,it.rot,0); dummy.scale.set(it.s,it.s,it.s); dummy.updateMatrix(); dummy.matrix.toArray(M,n*16); }); c.decorList[k]=keep; c.decorM[k]=M; c.decorC[k]=new Float32Array(keep.length*3); }
  if(any) colorDecor(c); }
// ---- the way people take ----
// how much shorter a stretch of worn ground seems to whoever walks it (so ways draw together and grow clear, in place of a web of faint ones)
const trodC=n=>1-TROD.pull*n/(n+TROD.half);
// Someone sets out for a place: the straight way, or one that keeps to worn ground if that is worth it and no more than 15 in 100 longer. Looked for in lanes half a metre
// apart beside the straight line, from station to station along it, the cheapest way into each lane of each (navTick has it worked out, after those who are caught fast somewhere).
// On it they keep to its middle, a hand's breadth to the right of it (`e`), so those who meet pass each other
const TRW={L:33,a:new Float32Array(33),b:new Float32Array(33),ca:new Float32Array(33),cb:new Float32Array(33),from:new Int8Array(33*102)};
function* trodWayGen(x0,z0,x1,z1,e){ const none={pts:[],reached:true}, D=Math.hypot(x1-x0,z1-z0), K=Math.min(100,Math.max(6,Math.round(D/1.8))), st=D/K, ux=(x1-x0)/D, uz=(z1-z0)/D, H=Math.min(16,Math.floor(D*0.56)), R=TRW; let A=R.a, B=R.b, CA=R.ca, CB=R.cb, cs=1, sum=0, top=0;
  A.fill(1e9); A[16]=0; CA.fill(1); CA[16]=cs=trodC(trodRaw(x0,z0));
  for(let k=1;k<=K;k++){ if((k&7)===0) yield; B.fill(1e9); const px=x0+ux*st*k, pz=z0+uz*st*k, h=k===K?0:Math.min(H,Math.ceil(Math.min(k,K-k)*st*1.6));
    for(let o=-h;o<=h;o++){ const n=trodRaw(px-uz*o*0.5,pz+ux*o*0.5), c=trodC(n); if(n>top) top=n; CB[o+16]=c; let b=1e9, f=0; for(let d=-3;d<=3;d++){ const p=o+d+16; if(p<0||p>32||A[p]>=1e9) continue; const v=A[p]+Math.sqrt(st*st+d*d*0.25)*(CA[p]+c)*0.5; if(v<b){ b=v; f=d; } } B[o+16]=b; R.from[k*33+o+16]=f; }
    sum+=st*(cs+CB[16])*0.5; cs=CB[16]; let q=A; A=B; B=q; q=CA; CA=CB; CB=q; }
  const own=!(A[16]<sum*0.985); if(top<2||own&&sum>D*0.95) return none; yield;   // (own: their straight way is as good, and worn: they keep to its middle)
  const P=[]; let o=0, len=0; for(let k=K;k>=0;k--){ P.push(o); if(k&&!own){ const d=R.from[k*33+o+16]; len+=Math.sqrt(st*st+d*d*0.25); o+=d; } } if(len>D*1.15) return none; P.reverse();
  const pts=[]; for(let k=0;k<=K;k++){ let w=P[k]*0.5; const X=x0+ux*st*k, Z=z0+uz*st*k; if(k&&k<K){ if((k&7)===0) yield; if(P[k+1]-P[k]===P[k]-P[k-1]&&k%3) continue;
      let a=0, b=0; for(let i=-3;i<4;i++){ const n=trodRaw(X-uz*(w+i*0.2),Z+ux*(w+i*0.2)); a+=n; b+=n*i*0.2; } w+=(a>2?b/a:0)+(e||0); }
    const x=X-uz*w, z=Z+ux*w; if(k&&k<K&&(groundAt(x,z)<-0.4||structFootAt(x,z,0.35))) return none; pts.push({x,z}); }
  return {pts,reached:true}; }
// asked once for each place they set out for: the settlers, the townsfolk, guards on their rounds; nobody in a fight, in an army or out of the sight of all
function trodAsk(m,gx,gz){ const D=m.td; if(!D||Math.abs(gx-D.gx)+Math.abs(gz-D.gz)<3||D.no>simT) return; D.gx=gx; D.gz=gz; D.no=simT+3; const d=Math.abs(gx-m.x)+Math.abs(gz-m.z), k=m.kind; if(d<11||d>170||m.enemy||m.threat||m.ridden||!(k==='villager'||k==='citizen'||k==='soldier'&&m.role!=='army'&&!m.troop&&!m.myTroop)) return;
  if(TROD.q.length>40||!trodNear(m.x,m.z,gx,gz)) return; const J={m,gx,gz,life:d/1.1+8,trod:1,G:trodWayGen(m.x,m.z,gx,gz,0.03+(m.id||0)*0.618%1*0.1),pts:null,reached:false}; m.navJ=J; m.navR=null; TROD.q.push(J); }
// is there worn ground at all along there
function trodNear(x0,z0,x1,z1){ const D=Math.hypot(x1-x0,z1-z0), k=Math.ceil(D/8), px=-(z1-z0)/D*6, pz=(x1-x0)/D*6; for(let a=0;a<=k;a++) for(let b=-1;b<2;b++){ const q=trodSq(Math.floor((x0+(x1-x0)*a/k+px*b)/16),Math.floor((z0+(z1-z0)*a/k+pz*b)/16)); if(q&&q.big>512) return true; } return false; }
// ---- kept and shared ----
// a square as a short text: sixteen steps, a letter for each run of up to 26 places with nothing
function trodPack(q){ const now=trodNow(); let s='', z=0; for(let c=0;c<1024;c++){ const n=q.n[c], v=n?Math.min(15,Math.round(n/256*trodLeft(trodAge(now,q.t[c]))/TROD.max*15)):0; if(!v){ z++; continue; } while(z>0){ const r=Math.min(26,z); s+=String.fromCharCode(96+r); z-=r; } s+='0123456789ABCDEF'[v]; } return s; }
function trodUnpack(i,j,s){ if(![i,j].every(v=>Number.isInteger(v)&&Math.abs(v)<4000)||typeof s!=='string'||s.length>1100) return; if(!s){ TROD.sq.delete(trodKey(i,j)); TROD.lk=-1; TROD.lq=null; return; } const q=trodSq(i,j,true), now=trodNow(); q.n.fill(0); q.big=0; let c=0;
  for(let e=0;e<s.length&&c<1024;e++){ const u=s.charCodeAt(e); if(u>96&&u<123){ c+=u-96; continue; } const v=u>47&&u<58?u-48:u>64&&u<71?u-55:0; q.n[c]=v*TROD.max*256/15; q.t[c]=now; if(q.n[c]>q.big) q.big=q.n[c]; c++; } q.v++; }
// in a save: the squares on claimed land and by what was built, the most worn first, 20,000 letters at most
function trodSave(){ const L=[], C=claimCircles(); for(const q of TROD.sq.values()){ if(q.big<TROD.lo*256) continue; const x=q.i*16+8, z=q.j*16+8; let ok=false; for(const c of C){ const r=c.r+11, dx=c.x-x, dz=c.z-z; if(dx*dx+dz*dz<r*r){ ok=true; break; } } if(!ok) for(const s of structs) if(Math.abs(s.x-x)<30&&Math.abs(s.z-z)<30){ ok=true; break; } if(!ok) continue; const s=trodPack(q); if(s) L.push([q.big+s.length,[q.i,q.j,s]]); }
  L.sort((a,b)=>b[0]-a[0]); let n=0; const o=[]; for(const e of L){ n+=e[1][2].length+16; if(n>20000) break; o.push(e[1]); } return o.length?o:undefined; }
function trodReset(d){ const T=TROD; T.sq.clear(); T.lk=-1; T.lq=null; T.sweep=T.plant=null; T.any=true; T.sendT=0; if(Array.isArray(d)) for(const e of d.slice(0,1500)) if(Array.isArray(e)) trodUnpack(e[0],e[1],e[2]); }
// the host tells the others of the squares walked in since they last heard of them, each one every ten seconds at most, ten at a time
function trodSend(){ const T=TROD, L=[]; let n=0; if(!T.sent) T.sent=T.sq.values(); for(let e=0;e<80&&L.length<10;e++){ const r=T.sent.next(); if(r.done){ T.sent=null; break; } const q=r.value; if(!q.out||T.clock-(q.sT||-99)<10) continue; q.out=0; q.sT=T.clock; const s=trodPack(q); if(s===q.s) continue; q.s=s; L.push([q.i,q.j,s]); n+=s.length; } if(L.length) mpSend('h',{t:'trod',q:L}); }
function trodTake(L){ if(Array.isArray(L)) for(const e of L.slice(0,20)) if(Array.isArray(e)) trodUnpack(e[0],e[1],e[2]); TROD.any=true; }
