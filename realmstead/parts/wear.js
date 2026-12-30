// ================= what people wear (edits204) =================
// (the owner, 27 December: "A vibrant and almost real sense of community"; 28 December: "I want it to be realistic assets")
// Everyone in a town went in the same dark trousers and vest: the artist made one outfit for the men and one for the women.
// Now real cloth lies over the artist's two townspeople, dyed as cloth was dyed, by trade, by wealth and by the person's own dice:
// - the garments (art/clothes.json, clothes.webp; art-tools/clothes/) are draped on the bodies as they stand and moved by their
//   bones: a dress's skirt, a tunic, a long gown, aprons, coif, straw hat, felt cap, kerchief, and a hood with its cape, worn down
//   or up. They are further parts of the body's own shape, each in three plainnesses, so an outfit costs no draw more;
// - each body is cut into parts (its shirt, its legs, the shafts of its boots, its hair ...); what lies hidden beneath a
//   garment is not drawn when that is worn. What someone shows is one number, a bit a part (`L.show`): the graphics card folds
//   the parts not shown into one spot for the crowd (CROWD_VS), the nearest have a list of triangles of their own (`wearGeo`);
// - their pictures hold no colour but how bright the cloth is (red, 150 its dye as it is), how much of a dot is the second
//   cloth (green: lining, band, collar) and how much leather or metal (blue): the colours are the person's (`L.dye`).
// Soldiers and rulers' guards are dressed as they were. If the art does not come, everyone is as before.
const WEAR={img:null,mark:null,j:null,ok:false,fail:false,at:0,far:0};
function wearLoad(pic){ return Promise.all([pic('clothes.webp').then(b=>{ WEAR.img=b; }),pic('clothesm.webp').then(b=>{ WEAR.mark=b; }),artGet('clothes.json',r=>r.json()).then(j=>{ WEAR.j=j; })]).catch(e=>{ WEAR.fail=true; throw e; }); }
// is the art still on its way? (the people's pictures are laid together once it is here)
const wearWait=()=>CROWD.on&&!WEAR.fail&&!ART.err&&!(WEAR.j&&WEAR.img&&WEAR.mark&&(CROWD.img||CROWD.ok));
// one square of their pictures, how bright and what of it is which put together (the marks are kept apart: they must stay sharp)
function wearTile(get,i,out,o){ const S=512, a=get(WEAR.img,0,S*i,S,S,0,0,S,S), b=get(WEAR.mark,0,S*i,S,S,0,0,S,S); for(let k=0;k<a.length;k+=4){ out[o+k]=a[k]; out[o+k+1]=b[k]; out[o+k+2]=b[k+1]; out[o+k+3]=255; } }
// what a dot of someone shows: below 50 a painted picture times the part's colour (below 0 the colour alone), from 50 on a picture of cloth
const WEAR_GLSL=`vec3 wearCol(vec2 uv,float l,vec3 dye,vec3 trim,vec3 hide,float bias){ bool d=l>49.5; vec3 t=texture(uArr,vec3(uv,max(d?l-50.0:l,0.0)),bias).rgb; return d?t.r*1.7*mix(mix(dye,trim,t.g),hide,t.b):l<0.0?dye:dye*t; }\n`;
// cloth over cloth: however someone moves, what lies over another thing is drawn as if a finger's breadth nearer to the eye, and
// the shirt under a coat and the legs under a skirt a little farther off, so no fold of what is beneath comes through (metres, by
// the colour's slot)
const WPULL=[0,0,0,0,-0.02,-0.06,0.01,0.03,0.025], wearZ=p=>p.z===undefined?WPULL[p.c]:p.z;
const wearPull=v=>`#include <project_vertex>\n{ float wz=min(-0.02,mvPosition.z+${v}); if(projectionMatrix[2][3]<-0.5) gl_Position.z=(projectionMatrix[2][2]*wz+projectionMatrix[3][2])*mvPosition.z/wz; }`;
const wearLayer=(B,p)=>{ if(p.d) return 50+WEAR.at+(p.l||0); const t=B.texs[p.g], l=t?PPLA.layer.get(t):undefined; return l===undefined?-1:l; };
// the bodies cut into their parts and the garments added to them, once
function wearInit(){ const W=WEAR; if(W.ok||W.fail||!W.j||!W.img||!W.mark) return W.ok;
  for(const k in W.j.b){ const B=PEOPLE.bodies[k], J=W.j.b[k], n0=B.geo.attributes.position.count, np=J.parts.length, own=new Uint8Array(n0).fill(255), dup=new Map(), src=[];
    // (a corner two parts share is doubled: a triangle is of one part)
    const at=(v,p)=>{ if(own[v]===255) own[v]=p; if(own[v]===p) return v; const q=v*32+p; let i=dup.get(q); if(i===undefined){ i=n0+src.length; dup.set(q,i); src.push([v,p]); } return i; };
    const lv=B.lod.map((G,l)=>{ const I=G.index.array, P=pplB64(J.t[l],Uint8Array), by=Array.from({length:np},()=>[]); for(let t=0;t<P.length;t++){ const p=P[t]; if(p<np) by[p].push(at(I[t*3],p),at(I[t*3+1],p),at(I[t*3+2],p)); } return by.map(a=>Uint16Array.from(a)); });
    const names=Object.keys(J.g); let n=n0+src.length; const from=n; for(const g of names) for(const q of J.g[g].lv) n+=q.n;
    const A=B.geo.attributes, pos=new Float32Array(n*3), nrm=new Float32Array(n*3), uv=new Float32Array(n*2), sj=new Uint8Array(n*4), sw=new Uint8Array(n*4), pp=new Uint8Array(n);
    pos.set(A.position.array); nrm.set(A.normal.array); uv.set(A.uv.array); sj.set(A.skinIndex.array); sw.set(A.skinWeight.array); pp.set(own);
    src.forEach(([v,p],i)=>{ const o=n0+i; for(let c=0;c<3;c++){ pos[o*3+c]=pos[v*3+c]; nrm[o*3+c]=nrm[v*3+c]; } for(let c=0;c<2;c++) uv[o*2+c]=uv[v*2+c]; for(let c=0;c<4;c++){ sj[o*4+c]=sj[v*4+c]; sw[o*4+c]=sw[v*4+c]; } pp[o]=p; });
    let o=from; const parts=J.parts.map(p=>({n:p.n,c:p.c,g:p.g,d:p.d,base:new THREE.Color(p.b||'#ffffff')})), g=[];
    names.forEach((nm,i)=>{ const G=J.g[nm], p=np+i; parts.push({n:nm,c:G.c,l:G.l,d:1,base:new THREE.Color(G.b||'#ffffff'),of:nm}); g.push({n:nm,p,lv:G.lv.map(q=>{ const P=pplB64(q.p,Uint16Array), N=pplB64(q.m,Int8Array), U=pplB64(q.u,Uint16Array), j=pplB64(q.j,Uint8Array), w=pplB64(q.w,Uint8Array), X=pplB64(q.x,Uint16Array), o0=o;
        for(let v=0;v<q.n;v++,o++){ for(let c=0;c<3;c++){ pos[o*3+c]=q.lo[c]+P[v*3+c]*q.sc[c]; nrm[o*3+c]=N[v*3+c]/127; } uv[o*2]=U[v*2]/65535; uv[o*2+1]=U[v*2+1]/65535; for(let c=0;c<4;c++){ sj[o*4+c]=j[v*4+c]; sw[o*4+c]=w[v*4+c]; } pp[o]=p; }
        return X.map(v=>v+o0); })}); });
    for(const G of B.lod){ G.dispose(); G.userData.shp=G.userData.pic=undefined; }
    const S={position:[pos,3],normal:[nrm,3],uv:[uv,2],skinIndex:[sj,4],skinWeight:[sw,4,true],ppart:[pp,1]}; for(const a in S){ const X=new THREE.BufferAttribute(...S[a]); for(const G of B.lod) G.setAttribute(a,X); }
    B.w={parts,lv,g,np,hide:J.hide,far:J.f.map(f=>({t:pplB64(f.t,Uint8Array),d:f.d,l:f.l})),geo:new Map(),by:Object.fromEntries(parts.map((p,i)=>[p.n,i]))}; }
  // (whoever was lent a figure, or made, before the clothes were here puts them on)
  for(const F of PPL_POOL.slice()) if(PEOPLE.bodies[F.key].w){ pplTake(F); pplDrop(F); } for(const m of mobs) if(m.rig&&m.rig.pl&&m.rig.pl.wear){ m.pplGear=null; m.ck=null; }
  return W.ok=true; }
// the triangles of the parts one shows, at a level of the body: a shape over the body's own corners, drawn in one draw
function wearGeo(B,show,l){ const w=B.w, key=show*4+l; let g=w.geo.get(key); if(g) return g; const gl=l>1?1:0, L=[]; let n=0; const take=a=>{ if(a.length){ L.push(a); n+=a.length; } };
  w.lv[l].forEach((a,p)=>{ if(show>>p&1) take(a); }); for(const q of w.g) if(show>>q.p&1) take(q.lv[gl]);
  const I=new Uint16Array(n); let o=0; for(const a of L){ I.set(a,o); o+=a.length; }
  g=new THREE.BufferGeometry(); for(const k in B.geo.attributes) g.setAttribute(k,B.geo.attributes[k]); g.setIndex(new THREE.BufferAttribute(I,1)); g.addGroup(0,n,0); g.boundingSphere=B.geo.boundingSphere; g.boundingBox=B.geo.boundingBox; g.userData.one=true;
  // (some fifty of them are kept; the oldest nobody wears now are let go, the body's own corners not with them)
  if(w.geo.size>=48){ const on=new Set(); for(const F of SHP.rigs) on.add(F.mesh.geometry); for(const [k,q] of w.geo){ if(on.has(q)) continue; for(const a in q.attributes) q.deleteAttribute(a); q.dispose(); w.geo.delete(k); if(w.geo.size<40) break; } }
  w.geo.set(key,g); return g; }
// all a body can show at a level, for the crowd: the vertices of what someone does not wear are folded away as they are read
function wearAll(B,l,gl){ const w=B.w, L=[...w.lv[l],...w.g.map(q=>q.lv[gl])]; let n=0; for(const a of L) n+=a.length; const I=new Uint16Array(n); let o=0; for(const a of L){ I.set(a,o); o+=a.length; } return {attributes:B.geo.attributes,index:new THREE.BufferAttribute(I,1)}; }

// a far shape of the body (art/crowd.json) with the garments at the level `gl`: each part's corners of its own, dyed cloth's in the picture of dyes
function wearFar(B,q,i,gl){ const w=B.w, F=w.far[i], G=B.geo.attributes, v=pplB64(q.v,Uint16Array), u=pplB64(q.u,Uint16Array), m=q.m?pplB64(q.m,Int8Array):null, x=pplB64(q.x,Uint16Array), at=new Map(), C=[], I=[];
  const add=(k,c,ux,uy,nx,ny,nz,p)=>{ let o=at.get(k); if(o===undefined){ o=C.length; at.set(k,o); C.push([c,ux,uy,nx,ny,nz,p]); } I.push(o); };
  F.t.forEach((p,f)=>{ if(p>=w.np) return; const d=w.parts[p].d; for(let c=0;c<3;c++){ const e=x[f*3+c], b=v[e]; add(e*32+p,b,u[e*2]/65535+(d?F.d[0]:0),u[e*2+1]/65535+(d?F.d[1]:0),m?m[e*3]/127:G.normal.getX(b),m?m[e*3+1]/127:G.normal.getY(b),m?m[e*3+2]/127:G.normal.getZ(b),p); } });
  for(const g of w.g) for(const b of g.lv[gl]) add(-1-b,b,G.uv.getX(b),G.uv.getY(b),G.normal.getX(b),G.normal.getY(b),G.normal.getZ(b),g.p);
  const n=C.length, P=new Float32Array(n*3), N=new Float32Array(n*3), U=new Float32Array(n*2), sj=new Uint8Array(n*4), sw=new Uint8Array(n*4), pp=new Uint8Array(n);
  C.forEach(([b,ux,uy,nx,ny,nz,p],o)=>{ for(let c=0;c<3;c++) P[o*3+c]=G.position.array[b*3+c]; N[o*3]=nx; N[o*3+1]=ny; N[o*3+2]=nz; U[o*2]=ux; U[o*2+1]=uy; for(let c=0;c<4;c++){ sj[o*4+c]=G.skinIndex.array[b*4+c]; sw[o*4+c]=G.skinWeight.array[b*4+c]; } pp[o]=p; });
  const g=new THREE.BufferGeometry(), S={position:[P,3],normal:[N,3],uv:[U,2],skinIndex:[sj,4],skinWeight:[sw,4,true],ppart:[pp,1]}; for(const a in S) g.setAttribute(a,new THREE.BufferAttribute(...S[a])); g.setIndex(new THREE.BufferAttribute(Uint16Array.from(I),1)); return g; }

// ---- who wears what ----
// what plants and beasts gave: undyed wool and linen, madder, woad, weld, walnut, kermes; leather and straw. As the cloth is, before light
const WDYE={linen:'#a79d85',white:'#b9b09b',grey:'#77726a',brown:'#614c38',dark:'#44372b',cream:'#9b8b6d',madder:'#7f3a2b',rose:'#94604d',woad:'#43576c',sky:'#6b7d8b',navy:'#313f50',weld:'#9b7d3f',ochre:'#886735',green:'#4c5e39',olive:'#605e3b',russet:'#704731',murrey:'#5a3443',black:'#2c2926',straw:'#a3854f',straw2:'#8d7447'};
const WHIDE=['#57402b','#4b3524','#66492f','#3d2c20'], WTRIM={linen:'cream',white:'linen',grey:'black',brown:'dark',dark:'brown',cream:'brown',madder:'dark',rose:'linen',woad:'navy',sky:'linen',navy:'sky',weld:'russet',ochre:'dark',green:'dark',olive:'brown',russet:'cream',murrey:'grey',black:'grey'};
// by trade: g how likely a long gown, a an apron (linen, or l: leather), the colours of the coat, what is on the head (m, f), c how likely a hood lies on the shoulders
const WPLAIN='brown grey russet linen olive brown cream', WGOOD='madder woad green weld russet sky ochre rose';
const WJOB={
  farmer:{a:[0.1,0.55],coat:WPLAIN,m:'hat hat hat hat coif -',f:'hat hat hat coif veil',c:0.12},
  woodcutter:{coat:'green russet brown olive dark',m:'cap hood - cap',f:'veil hood coif',c:0.5},
  water:{a:[0,0.5],coat:WPLAIN+' sky',m:'coif cap -',f:'coif veil',c:0.15},
  baker:{a:[1,1],coat:'linen cream grey brown',m:'coif coif cap',f:'coif veil'},
  miller:{a:[1,1],coat:'linen grey cream',m:'coif cap',f:'coif veil'},
  cook:{a:[1,1],coat:WPLAIN+' '+WGOOD,m:'coif cap -',f:'coif veil veil'},
  craft:{a:[1,1],l:1,coat:'brown grey dark olive woad russet',m:'- coif cap -',f:'coif veil'},
  miner:{a:[0.5,0.4],l:1,coat:'brown grey dark russet',m:'hood hood coif',f:'hood coif veil'},
  cloth:{a:[0.2,0.5],coat:WGOOD,m:'cap - coif',f:'veil coif'},
  fine:{g:1,coat:'murrey navy green madder black russet woad',m:'cap cap cap -',f:'veil'},
  noble:{g:1,own:1,m:'cap',f:'veil'}, priest:{g:1,coat:'black',m:'hood',f:'hood'},
  child:{coat:WGOOD+' '+WPLAIN,m:'- - - coif',f:'- - coif',c:0.18},
  folk:{g:0.14,a:[0.05,0.3],coat:WPLAIN+' '+WGOOD+' '+WGOOD,m:'cap cap coif hat - - -',f:'veil veil veil coif coif hat -',c:0.24}};
const WKEEP={merchant:'fine',keeper:'cook',smith:'craft',k_baker:'baker',k_butcher:'cook',k_grocer:'cook',k_fishmonger:'cook',k_potter:'craft',k_weaver:'cloth',k_chandler:'cook',k_pieshop:'cook',k_tailor:'cloth',k_cobbler:'craft',k_carpenter:'craft',k_cooper:'craft',k_apothecary:'fine',k_barber:'cook',k_jeweller:'fine',k_miller:'miller',k_smith:'craft',k_stable:'woodcutter',k_coach:'woodcutter',k_tavern:'cook',k_market:'fine',k_bank:'fine',k_guild:'fine'};
// your settlers and every realm's, by the work they were given
const WVIL={lumber:'woodcutter',icecut:'woodcutter',mine:'miner',cavemine:'miner',claypit:'miner',farm:'farmer',pasture:'farmer',bakery:'baker',watermill:'miller',sawmill:'craft',kiln:'craft',forge:'craft',mint:'craft',market:'cloth',florist:'cloth',school:'fine',healer:'fine',library:'fine',chapel:'priest'};
// a person's clothes, drawn from dice made of what was drawn for them already (the same person, the same clothes, whoever is asked first)
function wearPick(L,fid){ if(L.key!=='peasant_m'&&L.key!=='peasant_f') return; const f=L.key==='peasant_f'?1:0, r=mulberry(Math.round(L.sc*1e8)^strHash(L.hair+L.skin+(L.job||''))), S=styleOf(fid), one=s=>{ const a=s.split(' '); return a[(r()*a.length)|0]; };
  const j=L.kind==='king'?'noble':L.vj||L.job||'folk', J=WJOB[j]||WJOB[WKEEP[j]]||WJOB.folk, w=L.wear={}, d=L.dye={}, own=(c,k,v)=>{ const q=new THREE.Color(c), m=(q.r+q.g+q.b)/3; return q.lerp(new THREE.Color(m,m,m),k).multiplyScalar(v); };
  const gown=r()<(J.g||0), head=one(f?J.f:J.m), apron=r()<(J.a?J.a[f]:0), cape=r()<(J.c||0), a=one(J.coat||'black'), b=one(WGOOD+' '+WPLAIN), q=r();
  w.skirt=gown?'robe':f?'kirtle':'tunic'; if(apron) w.apron=J.l?'leather':'apron'; if(head==='hood') w.cape='hood'; else { if(head!=='-') w.head=head; if(cape){ w.cape='cape'; if(w.head==='veil') w.head='coif'; } }   // (a kerchief's ends lie on the breast, where the cape is)
  if(L.crown){ delete w.head; delete w.cape; }
  const D=k=>new THREE.Color(WDYE[k]).multiplyScalar(0.9+0.2*r());
  d.coat=J.own?own(S.a,0.28,0.72):D(a); d.trim=J.own?D('white'):j==='priest'||r()<0.25?own(S.b,0.3,0.7):D(gown?one('white cream dark grey'):WTRIM[a]);
  d.shirt=D(gown?r()<0.5?a:'dark':q<0.55?'linen':q<0.75?'white':q<0.88?'cream':'grey'); d.legs=D(one('brown grey dark olive navy russet black'));
  // (a hood in the land's own colour now and then: whose town it is shows on its people too)
  d.cape=j==='priest'?own(S.b,0.3,0.7):r()<0.3?own(S.a,0.3,0.7):D(b===a?WTRIM[a]:b); d.head=w.head==='hat'?D(r()<0.5?'straw':'straw2'):D(w.head==='cap'?one('black madder navy murrey brown green russet'):r()<0.75?'white':'linen');
  d.apron=w.apron==='leather'?new THREE.Color(one('#59402b #4c3726 #654a33')):D(r()<0.8?'linen':one('grey sky cream')); d.leather=new THREE.Color(WHIDE[(r()*WHIDE.length)|0]); }
// which parts someone shows: the garments they have on and of their body what those leave to be seen; `up`: with the hood up
function wearSet(L,up){ const w=L.wear, on=[w.skirt]; if(w.apron) on.push('apron'); if(up){ on.push('hood'); } else { if(w.head) on.push(w.head); if(w.cape) on.push(w.cape); } return on; }
function wearBits(B,on){ const w=B.w; let s=0; for(let p=0;p<w.np;p++) if(!on.some(g=>w.hide[g]&&w.hide[g].includes(p))) s|=1<<p; for(const g of on) if(w.by[g]!==undefined) s|=1<<w.by[g]; return s; }
function wearShow(L){ const B=PEOPLE.bodies[L.key]; if(!B) return 0; if(!B.w||!L.wear){ let s=0; B.groups.forEach((g,i)=>{ if(!(/Hair/.test(g.k)&&(L.helm||L.hood))) s|=1<<i; }); return s; }
  L.showUp=L.wear.cape?wearBits(B,wearSet(L,true)):0; return wearBits(B,wearSet(L)); }
// a colour as one number for the graphics card (24 bits: a float keeps them all); s: the brightest it can be
const wearNum=(c,s)=>{ const q=v=>Math.max(0,Math.min(255,Math.round(v/s*255))); return q(c.r)*65536+q(c.g)*256+q(c.b); };
// skin, hair, then coat, shirt, legs, head, cape, apron, trim, leather
function wearPack(L){ const p=L.pk||(L.pk=new Float64Array(10)), d=L.wear&&WEAR.ok?L.dye:null; L.pc=L.coat; L.ps=L.skinT; L.ph=L.hairT; L.pw=WEAR.ok; L.pq=L.key; p[0]=wearNum(L.skinT,2.5); p[1]=wearNum(L.hairT,2.5); p[2]=wearNum(d?d.coat:L.coat,1.25);
  if(d) ['shirt','legs','head','cape','apron','trim','leather'].forEach((k,i)=>{ p[3+i]=wearNum(d[k],1.25); }); L.show=wearShow(L); return L; }
const wearLook=L=>L.pk&&L.pc===L.coat&&L.ps===L.skinT&&L.ph===L.hairT&&L.pw===WEAR.ok&&L.pq===L.key?L:wearPack(L);
// what they show just now: a settler given other work dresses for it, and the hood is up in rain and snow, down again after: each in their own time, and not while you look at them from close by
function wearNow(m,L){ if(m.kind==='villager'&&L.wear){ const v=m.job?WVIL[m.job.type]:undefined; if(v!==L.vj){ L.vj=v; wearPick(L,m.fac); wearPack(L); } }
  if(!L.showUp||L.showUp===L.show) return L.show; if(m.hoodT===undefined||simT>m.hoodT){ const w=weather.kind!=='clear'&&weather.amt>0.3&&!(m.home&&m.goal==='home'), first=m.hoodT===undefined; if(!!m.hoodUp!==w&&(first||!ctrSeen(m.x,m.z,9))) m.hoodUp=w; m.hoodT=simT+2+3*Math.random(); } return m.hoodUp?L.showUp:L.show; }
// one part's colour for a person: its slot (0 its own, 1 coat, 2 skin, 3 hair, 4 shirt, 5 legs, 6 head, 7 cape, 8 apron) and its base
function wearTint(L,p,out){ const d=L.dye, c=p.c; out.copy(p.base); return c===1?out.multiply(d.coat):c===2?out.multiply(L.skinT):c===3?out.multiply(L.hairT):c===4?out.multiply(d.shirt):c===5?out.multiply(d.legs):c===6?out.multiply(d.head):c===7?out.multiply(d.cape):c===8?out.multiply(d.apron):out; }
// someone lent a figure of their own puts their clothes on: its one material takes their colours, a part at a time
function wearOn(F,m,L){ const B=F.model.B; if(!WEAR.ok||!PPLA.ok||!B.w||!L.wear){ F.show=undefined; return; }
  wearLook(L); const U=pplArrMat(F).userData; B.w.parts.forEach((p,i)=>{ wearTint(L,p,U.tint[i]); U.layer[i]=wearLayer(B,p); U.pull[i]=wearZ(p); }); U.trim.copy(L.dye.trim); U.hide.copy(L.dye.leather); F.show=wearNow(m,L); F.mesh.geometry=wearGeo(B,F.show,F.lodL||0); }

