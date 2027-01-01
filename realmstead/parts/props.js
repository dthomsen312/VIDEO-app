// ================= REAL THINGS FOR HOUSES, STREETS AND CHURCHES (edits235) =================
// (the owner: "Do a ton of research, find me as many assets as you can for this age, time range, and period in terms of props and decor." and "Players should be able
// to construct buildings … with lighting, furniture, and anything else that they can afford to build in it.") A second pack beside the furniture's (furn.js): scans of
// things that stand in museums and models of things as they were, lights, church, kitchen, study, armour, tools, tapestries woven before 1550, each cut down to a near
// and a slim shape, all on one sheet (art-tools/props.py). Each is a row of PROPS, which the shops and whoever builds a house may read: its name, its group, what it
// goes on (floor, wall, top of a piece, beam, yard), its size in metres, its price, its light (what burns, how high over its foot, its colour, how far it reaches),
// what one can do with it; low: it throws no shadow of its own.
// not in the pack: ['hornofking', 'creel', 'hurdy']
const PROPS={
 ironcrown:{name:'Iron crown of candles',group:'light',on:'beam',w:.901,h:1.016,d:1.032,cost:{iron:12,coins:80},light:{kind:'candle',y:.457,colour:'#ffb45e',r:8},does:null},
 wallcresset:{name:'Wall cresset',group:'light',on:'wall',w:.195,h:.644,d:.332,cost:{iron:3,coins:10},light:{kind:'fire',y:.592,colour:'#ff8b3d',r:7},does:null,low:1},
 standcresset:{name:'Standing cresset',group:'light',on:'floor',w:.527,h:1.869,d:.463,cost:{iron:6,coins:14},light:{kind:'fire',y:1.815,colour:'#ff8b3d',r:8},does:null},
 sconce:{name:'Wall candle',group:'light',on:'wall',w:.124,h:.314,d:.146,cost:{iron:2,coins:8},light:{kind:'candle',y:.239,colour:'#ffb45e',r:3},does:null,low:1},
 brazier:{name:'Brazier',group:'light',on:'floor',w:1.083,h:.662,d:1.083,cost:{iron:8,coins:20},light:{kind:'fire',y:.49,colour:'#ff8b3d',r:7},does:null},
 firebasket:{name:'Fire basket',group:'light',on:'floor',w:.717,h:1.031,d:.793,cost:{iron:7,coins:18},light:{kind:'fire',y:.72,colour:'#ff8b3d',r:7},does:null},
 firepit:{name:'Ring of hearthstones',group:'light',on:'yard',w:1.118,h:.299,d:1.108,cost:{stone:14,coins:12},light:{kind:'fire',y:.097,colour:'#ff8b3d',r:8},does:'cook',low:1},
 woodcandle:{name:'Turned candlestick',group:'light',on:'top',w:.098,h:.225,d:.1,cost:{wood:1,coins:5},light:{kind:'candle',y:.225,colour:'#ffb45e',r:3},does:null,low:1},
 stagcandle:{name:'Stag candlestick',group:'light',on:'top',w:.049,h:.159,d:.116,cost:{iron:1,coins:22},light:{kind:'candle',y:.159,colour:'#ffb45e',r:3},does:null,low:1},
 brasscandle:{name:'Brass candlestick',group:'light',on:'top',w:.189,h:.392,d:.187,cost:{iron:1,coins:18},light:{kind:'candle',y:.392,colour:'#ffb45e',r:3},does:null,low:1},
 candlebranch:{name:'Branched candlestick',group:'light',on:'top',w:.208,h:.487,d:.308,cost:{iron:3,coins:40},light:{kind:'candle',y:.468,colour:'#ffb45e',r:5},does:null,low:1},
 altarstick:{name:'Altar candlestick',group:'light',on:'top',w:.227,h:.635,d:.227,cost:{iron:2,coins:30},light:{kind:'candle',y:.635,colour:'#ffb45e',r:3},does:null,low:1},
 stonelamp:{name:'Stone oil lamp',group:'light',on:'top',w:.152,h:.298,d:.151,cost:{stone:2,coins:10},light:{kind:'candle',y:.285,colour:'#ffa648',r:3},does:null,low:1},
 rood:{name:'Rood',group:'pray',on:'wall',w:.977,h:1.468,d:.277,cost:{wood:6,coins:80},light:null,does:'pray',low:1},
 madonna:{name:'Madonna and Child',group:'pray',on:'top',w:.26,h:.77,d:.175,cost:{wood:3,coins:120},light:null,does:'pray',low:1},
 sorrow:{name:'Our Lady of Sorrows',group:'pray',on:'floor',w:.373,h:1.22,d:.285,cost:{wood:6,coins:90},light:null,does:'pray'},
 bishop:{name:'Carved bishop',group:'pray',on:'floor',w:.425,h:1.203,d:.258,cost:{wood:6,coins:110},light:null,does:'pray'},
 kingwood:{name:'Carved king',group:'pray',on:'floor',w:.351,h:1.008,d:.203,cost:{wood:5,coins:120},light:null,does:null},
 font:{name:'Font',group:'pray',on:'floor',w:.749,h:.954,d:.746,cost:{stone:20,coins:90},light:null,does:'wash'},
 pulpit:{name:'Pulpit',group:'pray',on:'floor',w:.973,h:1.12,d:.696,cost:{wood:14,coins:150},light:null,does:null},
 palmass:{name:'Palm Sunday ass',group:'pray',on:'floor',w:.918,h:1.535,d:1.169,cost:{wood:16,coins:140},light:null,does:'pray'},
 kingtomb:{name:'Tomb of a king',group:'pray',on:'floor',w:2.441,h:1.341,d:1.39,cost:{stone:60,coins:350},light:null,does:'pray'},
 chalice:{name:'Chalice',group:'pray',on:'top',w:.136,h:.213,d:.135,cost:{coins:90},light:null,does:null,low:1},
 churchbell:{name:'Church bell',group:'pray',on:'beam',w:.621,h:.799,d:.621,cost:{iron:10,coins:120},light:null,does:null},
 songdesk:{name:'Song desk',group:'read',on:'floor',w:.66,h:1.281,d:.66,cost:{wood:8,coins:70},light:null,does:'read'},
 altarfront:{name:'Altar frontal',group:'pray',on:'wall',w:1.66,h:.86,d:.023,cost:{fiber:10,coins:70},light:null,does:null,low:1},
 altarpiece:{name:'Altarpiece',group:'pray',on:'top',w:1.72,h:.72,d:.09,cost:{wood:6,coins:220},light:null,does:'pray',low:1},
 stmichael:{name:'Saint Michael on gold',group:'pray',on:'wall',w:1.07,h:1.09,d:.045,cost:{wood:3,coins:200},light:null,does:'pray',low:1},
 stjohn:{name:'Saint John, painted',group:'pray',on:'wall',w:1.04,h:1.42,d:.045,cost:{wood:3,coins:180},light:null,does:'pray',low:1},
 saints:{name:'Two saints on gold',group:'pray',on:'wall',w:.49,h:.67,d:.045,cost:{wood:1,coins:90},light:null,does:'pray',low:1},
 stmartin:{name:'Saint Martin, painted',group:'pray',on:'wall',w:1.48,h:1.361,d:.075,cost:{wood:4,coins:160},light:null,does:'pray',low:1},
 cauldron:{name:'Cauldron',group:'cook',on:'floor',w:.399,h:.301,d:.45,cost:{iron:6,coins:24},light:null,does:'cook',low:1},
 copperpan:{name:'Copper pan',group:'cook',on:'floor',w:.451,h:.402,d:.575,cost:{iron:3,coins:28},light:null,does:'cook'},
 hangpot:{name:'Hearth pot',group:'cook',on:'top',w:.345,h:.249,d:.345,cost:{iron:3,coins:24},light:null,does:'cook',low:1},
 kettle:{name:'Kettle',group:'cook',on:'top',w:.266,h:.189,d:.256,cost:{iron:2,coins:20},light:null,does:'cook',low:1},
 dipper:{name:'Dipper',group:'cook',on:'top',w:.46,h:.12,d:.14,cost:{iron:1,coins:4},light:null,does:null,low:1},
 marmortar:{name:'Marble mortar',group:'cook',on:'top',w:.403,h:.29,d:.393,cost:{stone:3,coins:14},light:null,does:'cook',low:1},
 gothmortar:{name:'Bronze mortar',group:'cook',on:'top',w:.171,h:.17,d:.166,cost:{iron:2,coins:26},light:null,does:'cook',low:1},
 washtub:{name:'Wash tub',group:'work',on:'floor',w:.903,h:.401,d:.391,cost:{wood:8,coins:18},light:null,does:'wash'},
 widetub:{name:'Wide tub',group:'work',on:'floor',w:.615,h:.35,d:.615,cost:{wood:5,coins:10},light:null,does:'wash'},
 sieve:{name:'Sieve',group:'cook',on:'top',w:.296,h:.137,d:.3,cost:{wood:1,fiber:2,coins:4},light:null,does:null,low:1},
 quern:{name:'Hand quern',group:'cook',on:'floor',w:.536,h:.386,d:.533,cost:{stone:8,coins:16},light:null,does:'cook'},
 burlbowl:{name:'Burl bowl',group:'eat',on:'top',w:.301,h:.09,d:.297,cost:{wood:1,coins:4},light:null,does:null,low:1},
 potrack:{name:'Pot rack',group:'cook',on:'wall',w:.78,h:.145,d:.084,cost:{iron:3,coins:9},light:null,does:null,low:1},
 pottjug:{name:'Brown jug',group:'eat',on:'top',w:.208,h:.239,d:.187,cost:{clay:2,coins:4},light:null,does:null,low:1},
 greenjug:{name:'Green jug',group:'eat',on:'top',w:.172,h:.25,d:.169,cost:{clay:2,coins:7},light:null,does:null,low:1},
 stonejug:{name:'Stoneware jug',group:'eat',on:'top',w:.218,h:.34,d:.202,cost:{clay:3,coins:8},light:null,does:null,low:1},
 aquahorse:{name:'Horse ewer',group:'eat',on:'top',w:.292,h:.28,d:.083,cost:{iron:3,coins:45},light:null,does:'wash',low:1},
 pewtercup:{name:'Pewter cup',group:'eat',on:'top',w:.114,h:.201,d:.114,cost:{iron:1,coins:6},light:null,does:null,low:1},
 grainark:{name:'Grain ark',group:'store',on:'floor',w:1.051,h:.821,d:.621,cost:{wood:14,coins:40},light:null,does:'store'},
 cassone:{name:'Carved chest',group:'store',on:'floor',w:1.569,h:.528,d:.558,cost:{wood:16,coins:110},light:null,does:'store'},
 guildchest:{name:'Guild chest',group:'store',on:'floor',w:.663,h:.352,d:.462,cost:{wood:8,iron:2,coins:70},light:null,does:'store'},
 tablecab:{name:'Inlaid cabinet',group:'store',on:'floor',w:1.307,h:.863,d:.571,cost:{wood:14,coins:140},light:null,does:'store'},
 sidebox:{name:'Side cupboard',group:'store',on:'floor',w:1.1,h:.646,d:.687,cost:{wood:14,coins:60},light:null,does:'store'},
 bookcase:{name:'Open shelves',group:'store',on:'floor',w:1.25,h:1.75,d:.375,cost:{wood:12,coins:45},light:null,does:'store'},
 wallshelf:{name:'Hanging shelf',group:'store',on:'wall',w:.432,h:.95,d:.31,cost:{wood:4,coins:18},light:null,does:'store',low:1},
 trestle:{name:'Trestle table',group:'eat',on:'floor',w:2.41,h:.778,d:.98,cost:{wood:16,coins:30},light:null,does:null},
 jointstool:{name:'Joined stool',group:'sit',on:'floor',w:.326,h:.5,d:.344,cost:{wood:3,coins:6},light:null,does:'sit'},
 milkstool:{name:'Low stool',group:'sit',on:'floor',w:.436,h:.3,d:.303,cost:{wood:2,coins:4},light:null,does:'sit',low:1},
 logbox:{name:'Oak box',group:'store',on:'floor',w:.825,h:.348,d:.41,cost:{wood:8,iron:1,coins:16},light:null,does:'store',low:1},
 folio:{name:'Great book',group:'read',on:'top',w:.139,h:.319,d:.263,cost:{coins:60},light:null,does:'read',low:1},
 openbook:{name:'Herbal, open',group:'read',on:'top',w:.416,h:.052,d:.301,cost:{coins:70},light:null,does:'read',low:1},
 globe:{name:'Globe of the stars',group:'read',on:'top',w:.727,h:.69,d:.727,cost:{wood:6,coins:180},light:null,does:'read',low:1},
 astrolabe:{name:'Astrolabe',group:'read',on:'wall',w:.201,h:.251,d:.024,cost:{iron:1,coins:150},light:null,does:null,low:1},
 pocketsun:{name:'Pocket sundial',group:'read',on:'top',w:.073,h:.128,d:.127,cost:{coins:40},light:null,does:null,low:1},
 gamebox:{name:'Inlaid games board',group:'read',on:'top',w:.478,h:.132,d:.478,cost:{wood:2,coins:45},light:null,does:null,low:1},
 harness:{name:'Horse and man in armour',group:'arms',on:'floor',w:1.649,h:3.7,d:1.862,cost:{iron:60,coins:900},light:null,does:null},
 armstand:{name:'Armour on its stand',group:'arms',on:'floor',w:.699,h:1.767,d:.484,cost:{iron:14,wood:4,coins:160},light:null,does:null},
 sallet:{name:'Sallet',group:'arms',on:'top',w:.229,h:.27,d:.41,cost:{iron:4,coins:70},light:null,does:null,low:1},
 closehelm:{name:'Close helm',group:'arms',on:'top',w:.329,h:.391,d:.239,cost:{iron:5,coins:110},light:null,does:null,low:1},
 flangemace:{name:'Flanged mace',group:'arms',on:'wall',w:.651,h:.081,d:.086,cost:{iron:3,coins:40},light:null,does:null,low:1},
 halberd:{name:'Halberd',group:'arms',on:'wall',w:.149,h:2.1,d:.051,cost:{wood:2,iron:2,coins:22},light:null,does:null,low:1},
 roundshield:{name:'Round shield',group:'arms',on:'wall',w:.75,h:.75,d:.093,cost:{wood:4,iron:1,coins:18},light:null,does:null,low:1},
 fieldgun:{name:'Field gun',group:'arms',on:'yard',w:2.584,h:1.131,d:2.11,cost:{iron:40,wood:20,coins:500},light:null,does:null},
 firkin:{name:'Firkin',group:'store',on:'floor',w:.421,h:.319,d:.411,cost:{wood:4,coins:9},light:null,does:'store',low:1},
 weights:{name:'Nest of weights',group:'work',on:'top',w:.25,h:.278,d:.234,cost:{iron:4,coins:35},light:null,does:null,low:1},
 sawhorse:{name:'Saw trestle',group:'work',on:'yard',w:1.07,h:.62,d:.492,cost:{wood:4,coins:5},light:null,does:null},
 ladder:{name:'Ladder',group:'work',on:'yard',w:.334,h:3,d:.068,cost:{wood:6,coins:8},light:null,does:null},
 bellows:{name:'Bellows',group:'work',on:'wall',w:.269,h:.618,d:.095,cost:{wood:2,fiber:3,coins:12},light:null,does:null,low:1},
 skep:{name:'Bee skep',group:'yard',on:'yard',w:.468,h:.42,d:.463,cost:{fiber:8,coins:12},light:null,does:null},
 staddle:{name:'Staddle stone',group:'yard',on:'yard',w:.509,h:.62,d:.509,cost:{stone:10,coins:6},light:null,does:null},
 wallfountain:{name:'Wall fountain',group:'yard',on:'wall',w:1.153,h:1.57,d:.565,cost:{stone:24,coins:70},light:null,does:'wash',low:1},
 wayshrine:{name:'Wayside shrine',group:'yard',on:'yard',w:.557,h:2.446,d:.776,cost:{wood:16,coins:45},light:null,does:'pray'},
 anchor:{name:'Anchor',group:'yard',on:'yard',w:.803,h:1.2,d:.141,cost:{iron:14,coins:30},light:null,does:null},
 cartwheel:{name:'Cartwheel',group:'yard',on:'yard',w:.9,h:.9,d:.05,cost:{wood:8,iron:2,coins:9},light:null,does:null},
 huntinghorn:{name:'Hunting horn',group:'wall',on:'wall',w:.232,h:.5,d:.104,cost:{coins:9},light:null,does:null,low:1},
 rebec:{name:'Rebec',group:'wall',on:'top',w:.629,h:.121,d:.34,cost:{wood:2,coins:45},light:null,does:null,low:1},
 toyhorse:{name:'Toy horse',group:'floor',on:'floor',w:.39,h:.24,d:.272,cost:{wood:1,coins:7},light:null,does:null,low:1},
 tapunicorn:{name:'Tapestry: the unicorn',group:'wall',on:'wall',w:2.749,h:3.559,d:.069,cost:{fiber:60,coins:420},light:null,does:null,low:1},
 tapfountain:{name:'Tapestry: hounds at the fountain',group:'wall',on:'wall',w:3.999,h:3.639,d:.092,cost:{fiber:80,coins:480},light:null,does:null,low:1},
 taparms:{name:'Tapestry: arms on flowers',group:'wall',on:'wall',w:3.699,h:3.659,d:.086,cost:{fiber:80,coins:380},light:null,does:null,low:1},
 tapshepherd:{name:'Tapestry: shepherds',group:'wall',on:'wall',w:3.299,h:2.959,d:.081,cost:{fiber:60,coins:300},light:null,does:null,low:1},
 taphawk:{name:'Tapestry: the falconers',group:'wall',on:'wall',w:3.999,h:3.459,d:.079,cost:{fiber:80,coins:360},light:null,does:null,low:1},
 tapyouth:{name:'Tapestry: the time of youth',group:'wall',on:'wall',w:4.699,h:3.159,d:.085,cost:{fiber:90,coins:420},light:null,does:null,low:1},
 tapmille:{name:'Tapestry: a thousand flowers',group:'wall',on:'wall',w:5.499,h:2.259,d:.088,cost:{fiber:70,coins:360},light:null,does:null,low:1},
 tapharvest:{name:'Tapestry: the grape harvest',group:'wall',on:'wall',w:2.399,h:2.149,d:.083,cost:{fiber:40,coins:220},light:null,does:null,low:1},
 tapherald:{name:'Tapestry: a coat of arms',group:'wall',on:'wall',w:1.399,h:2.259,d:.088,cost:{fiber:24,coins:140},light:null,does:null,low:1},
 clothestate:{name:'Cloth of estate',group:'wall',on:'wall',w:1.849,h:2.859,d:.089,cost:{fiber:30,coins:240},light:null,does:null,low:1},
 huntpic:{name:'Painting: the stag hunt',group:'wall',on:'wall',w:1.76,h:1.26,d:.045,cost:{wood:3,coins:260},light:null,does:null,low:1},
 couplepic:{name:'Painting: a couple',group:'wall',on:'wall',w:.59,h:.91,d:.045,cost:{wood:2,coins:180},light:null,does:null,low:1},
 carpetred:{name:'Red carpet',group:'floor',on:'floor',w:1.07,h:.016,d:1.78,cost:{fiber:16,coins:120},light:null,does:null,low:1},
 carpetstar:{name:'Star carpet',group:'floor',on:'floor',w:2.1,h:.016,d:3.95,cost:{fiber:50,coins:320},light:null,does:null,low:1}};
// ---- the pack ---- one sheet of colours, one of slopes and metal, one file of shapes: asked for once the game runs, unpacked away from the
// page's own work, sent to the graphics card in strips, one a tick; until all of it is there nothing of it is drawn
const PROP={ids:Object.keys(PROPS),lit:Object.keys(PROPS).filter(k=>PROPS[k].light),ask:0,ready:false,J:null,buf:null,geo:{},mesh:{},col:{value:null},nrm:{value:null},mat:null,up:[],t:0,n:0,tri:0,fr:null};
for(const k of PROP.ids){ const p=PROPS[k]; FSZ[k]=[p.w,p.h,p.d]; FURN.q[k]=[]; FURN.n[k]=FURN.ns[k]=0; }
function propLoad(){ const H=PROP; if(H.ask) return; H.ask=1; const small=(navigator.deviceMemory&&navigator.deviceMemory<4)||renderer.capabilities.maxTextureSize<4096, ST=256,
    img=(u,to)=>artGet(u,r=>r.blob()).then(b=>small?createImageBitmap(b).then(m=>createImageBitmap(m,{resizeWidth:m.width/2,resizeHeight:m.height/2,resizeQuality:'medium'})):createImageBitmap(b)).then(m=>{ const t=new THREE.DataTexture(null,m.width,m.height,THREE.RGBAFormat); t.flipY=false; t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter; t.anisotropy=anisoK; t.generateMipmaps=false; t.needsUpdate=true; to.value=t; const L=[]; for(let y=0;y<m.height;y+=ST) L.push(createImageBitmap(m,0,y,m.width,Math.min(ST,m.height-y)).then(p=>({t,p,y}))); return Promise.all(L); }).then(L=>{ L[L.length-1].end=true; H.up.push(...L); });
  Promise.all([img('props.webp',H.col),img('propsn.jpg',H.nrm),Promise.all([artGet('props.bin',r=>r.arrayBuffer()),artGet('props.json',r=>r.json())]).then(([b,j])=>{ H.buf=b; H.J=j.items; for(const k of H.ids) delete FURN.shape[k]; })]).then(()=>{ H.up.push({done:1}); }).catch(()=>{ H.ask=0; H.t=-30; H.up.length=0; }); }
const _prV=new THREE.Vector2();
function propTick(dt){ const H=PROP; if(H.ready) return; if(!H.ask){ if(running&&ART.ready&&(H.t+=dt||0)>1.5) propLoad(); return; } const u=H.up.shift(); if(!u) return;
  if(u.done){ propMats(); H.ready=true; FURN.dirty=true; return; } if(u.end) u.t.generateMipmaps=true; renderer.copyTextureToTexture(_prV.set(0,u.y),{image:u.p},u.t); u.p.close(); }
function propMats(){ const H=PROP; if(H.mat) return; const m=H.mat=toonMat({map:H.col.value}); m.onBeforeCompile=sh=>{ furnShader(sh,true); sh.uniforms.map=H.col; sh.uniforms.uFurnN=H.nrm; sh.uniforms.uTint={value:new THREE.Vector3(1,1,1)}; }; m.customProgramCacheKey=()=>'furnIn'; }   // (the furniture's own shader, with these pictures)
// a shape out of the file, when it is first wanted: 0 near, 1 the slim one for the distance; the middle of its foot at the origin
function propRead(k,f){ const it=PROP.J&&PROP.J[k]; if(!it) return null; const [o,n,i,c]=f?it.s:[it.o,it.n,it.i,it.c], b=PROP.buf, u=new Uint16Array(b,o,n*6), q=new Int8Array(b,o,n*12), sg=v=>v<0?-1:1, M=[it.mn[0]+it.sz[0]/2,it.mn[1],it.mn[2]+it.sz[2]/2], p=new Float32Array(n*3), nk=new Int8Array(n*4), uv=new Float32Array(n*2);
  for(let v=0;v<n;v++){ const w=v*6; for(let a=0;a<3;a++) p[v*3+a]=(a===1?u[w+1]&0xfffc:u[w+a])/65535*it.sz[a]+it.mn[a]-M[a]; uv[v*2]=u[w+4]/65535; uv[v*2+1]=u[w+5]/65535;
    let x=q[v*12+6]/127, z=q[v*12+7]/127; const y=1-Math.abs(x)-Math.abs(z); if(y<0){ const t=x; x=(1-Math.abs(z))*sg(t); z=(1-Math.abs(t))*sg(z); } const l=127/Math.hypot(x,y,z); nk[v*4]=Math.round(x*l); nk[v*4+1]=Math.round(y*l); nk[v*4+2]=Math.round(z*l); nk[v*4+3]=[0,64,127][u[w+1]&3]||0; }
  const B=new Uint8Array(b), ix=new Uint16Array(c); for(let t=0,j=i,m=0;t<c;t++){ let d=B[j++]; if(d===255){ d=B[j]|B[j+1]<<8; j+=2; } ix[t]=m-d; if(!d) m++; }   // (how far back from the newest corner)
  return {p,nk,uv,ix,sz:it.sz}; }
function propGeo(k,f){ const S=f?propRead(k,1):furnShape(k), ib=new THREE.InterleavedBuffer(S.nk,4), g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(S.p,3)); g.setAttribute('normal',new THREE.InterleavedBufferAttribute(ib,3,0,true)); g.setAttribute('cutV',new THREE.InterleavedBufferAttribute(ib,1,3,true)); g.setAttribute('uv',new THREE.BufferAttribute(S.uv,2)); g.setIndex(new THREE.BufferAttribute(S.ix,1)); return g; }
// ---- drawing it ---- as the furniture (furn.js), a kind at a time and only the kinds that are in sight: one draw for the near ones, one for
// those past 14 m in their slim shape (or all in one, where that saves a draw and costs little)
function propMesh(k,f,cap){ const M=PROP.mesh[k]||(PROP.mesh[k]=[null,null]), old=M[f]; if(old){ scene.remove(old); old.dispose(); } const G=PROP.geo[k]||(PROP.geo[k]=[null,null]), m=new THREE.InstancedMesh(G[f]||(G[f]=propGeo(k,f)),PROP.mat,cap);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.count=0; m.frustumCulled=false; m.visible=false; m.castShadow=!f&&!PROPS[k].low; m.receiveShadow=true; m.matrixAutoUpdate=false; m.userData={cap,n:0,ns:0,prop:k};
  m.onBeforeRender=function(){ this.count=this.userData.n; }; m.onAfterRender=function(){ this.count=this.userData.ns; }; scene.add(m); return M[f]=m; }
const PRQ=[[],[]];
function propClear(){ for(const k of PROP.ids) FURN.q[k].length=0; }
function propMark(){ for(const k of PROP.ids) FURN.ns[k]=FURN.low?0:FURN.q[k].length; }
function propDraw(P){ const F=FURN, H=PROP; H.n=H.tri=0; for(const k of H.ids){ const L=F.q[k], n=F.n[k]=L.length, M=H.mesh[k]; if(!n||!H.ready||!H.J[k]){ if(M) for(const m of M) if(m) m.visible=false; continue; }
    const it=H.J[k], A=PRQ[0], B=PRQ[1]; A.length=B.length=0; let ns=0; for(let i=0;i<n;i++){ const p=L[i], m=p._m, x=m[12]-P.x, y=m[13]-P.y, z=m[14]-P.z; if(x*x+y*y+z*z<196){ A.push(p); if(i<F.ns[k]) ns++; } else B.push(p); }
    if(A.length&&B.length&&B.length*(it.c-it.s[3])<9000){ A.push(...B); B.length=0; }
    for(let f=0;f<2;f++){ const Q=PRQ[f], q=Q.length; let m=M&&M[f]||(H.mesh[k]&&H.mesh[k][f]); if(!q){ if(m) m.visible=false; continue; } if(!m||q>m.userData.cap) m=propMesh(k,f,Math.max(4,q*2)); m.visible=true; m.userData.n=q; m.userData.ns=m.castShadow&&!f?ns:0; m.count=m.userData.ns; const a=m.instanceMatrix.array, c=m.instanceColor.array; for(let i=0;i<q;i++){ a.set(Q[i]._m,i*16); c.set(Q[i]._c,i*3); } imSend(m.instanceMatrix,q); imSend(m.instanceColor,q); H.n++; H.tri+=q*(f?it.s[3]:it.c)/3; } }
  propFires(P); }
// ---- what burns ---- a candle's flame is the lamps' own little one (lampSprites), by night; coals and torches burn with the tongues of the
// game's fires (fire.js), all of them in one drawing. Where the flames are came out of the bake with the shape
const propAt=(m,f)=>[m[0]*f[0]+m[4]*f[1]+m[8]*f[2]+m[12],m[1]*f[0]+m[5]*f[1]+m[9]*f[2]+m[13],m[2]*f[0]+m[6]*f[1]+m[10]*f[2]+m[14]];
const propBurns=(p,m)=>p.lit||lampOn(lampSeed(m[12],m[14]),LMP.U.e.value)>0;
function propFlames(put,P){ if(!PROP.ready) return; for(const k of PROP.lit){ const fl=(PROP.J[k]||{}).fl, fire=PROPS[k].light.kind==='fire'; if(!fl) continue; for(const p of FURN.q[k]){ const m=p._m; if(!m) continue; const sd=lampSeed(m[12],m[14]), d=(m[12]-P.x)**2+(m[14]-P.z)**2; if(d>(fire?3400:900)) continue; for(const f of fl){ const a=propAt(m,f), u=f[3]*p.s[1]/PROPS[k].h; if(fire){ if(propBurns(p,m)) put(a[0],a[1]+0.12*u,a[2],0.42*u,0,sd,0,0.9); continue; } put(a[0],a[1]-0.004,a[2],0.062*u,1,sd,0,1); if(fl.length<4||f!==fl[1]) put(a[0],a[1]+0.03,a[2],fl.length>3?0.24:0.34,0,sd,0,fl.length>3?0.7:0.8); } } } }
function propFireM(){ if(PROP.fr) return PROP.fr; const N=24, g=new THREE.InstancedBufferGeometry(), V=[], U=[], I=[], T=[]; for(const s of [0,1]){ const w=s?0.34:0.5, h=s?0.8:1.1, n=V.length/3; V.push(-w,-0.06*h,0,w,-0.06*h,0,-w,h,0,w,h,0); U.push(0,0,1,0,0,1,1,1); I.push(n,n+1,n+2,n+2,n+1,n+3); T.push(s,s,s,s); }
  g.setAttribute('position',new THREE.Float32BufferAttribute(V,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setAttribute('aIn',new THREE.Float32BufferAttribute(T,1)); g.setIndex(I); const a=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP',a); g.instanceCount=0;
  const o=FLAME.outer, i=FLAME.inner, c=[o,i].flatMap(m=>[m.uniforms.uFoot.value,m.uniforms.uMid.value,m.uniforms.uTip.value]), m=new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]),{uT:FLAME.U.uT,uC:{value:c}}),side:THREE.DoubleSide,fog:true,
    vertexShader:'attribute vec4 aP; attribute float aIn; varying float vIn;\n'+o.vertexShader.replace('attribute vec3 root;','').replace('(modelMatrix*vec4(root,1.0)).xyz','aP.xyz').replace('length(modelMatrix[0].xyz)','aP.w').replace('length(modelMatrix[1].xyz)','aP.w').replace('vQ=uv;','vQ=uv; vIn=aIn;'),
    fragmentShader:o.fragmentShader.replace('uniform vec3 uFoot,uMid,uTip; uniform float uT,uIn;','uniform vec3 uC[6]; uniform float uT; varying float vIn;').replace('void main(){','void main(){ float uIn=vIn; vec3 uFoot=mix(uC[0],uC[3],vIn), uMid=mix(uC[1],uC[4],vIn), uTip=mix(uC[2],uC[5],vIn);')},MOVBLEND));
  const M=new THREE.Mesh(g,m); M.frustumCulled=false; M.visible=false; M.renderOrder=1; M.matrixAutoUpdate=false; scene.add(M); return PROP.fr={M,a,g,N}; }
function propFires(P){ const R=propFireM(); let n=0; for(const k of PROP.lit) if(PROP.ready&&PROPS[k].light.kind==='fire') for(const p of FURN.q[k]) for(const f of (PROP.J[k]||{}).fl||[]) if(n<R.N&&propBurns(p,p._m)){ const q=propAt(p._m,f); R.a.setXYZW(n++,q[0],q[1],q[2],0.24*f[3]*p.s[1]/PROPS[k].h); } R.g.instanceCount=n; R.M.visible=n>0; if(n) imSend(R.a,n); }
// (made ready behind the loading card with the other shaders)
function propWarm(on){ const R=propFireM(); R.M.visible=on; R.g.instanceCount=on?1:0; if(!on) FURN.dirty=true; }
// what they give a room of its lamps' light (lampRoom takes the six nearest of its list: how far, where, how strong)
function propLamps(h,l,L,U){ for(const p of propHome(h)){ const s=(PROPS[p.k]||0).light; if(!s||p.dark||p.L!==l) continue; const m=furnM(h,p), on=p.lit?1:lampOn(lampSeed(m[12],m[14]),U.e.value); if(on>0) L.push([Math.hypot(m[12]-player.x,m[14]-player.z)*(s.r>5?0.6:1),m[12],m[13]+s.y*p.s[1]/PROPS[p.k].h+0.05,m[14],s.r*0.3*on]); } }
// ---- where a town has them ---- worked out from the house alone, so the same on every visit and for every friend: each thing only where nothing
// of the house's own stands and no window is covered. What was there keeps its place and its number (homeAll, stock.js); your own home is left to you
const PRH=2350, PRHANG={kettle:[0,1],hangpot:[0,1],dipper:[0,-1],sieve:[1,0]};   // (their dice: furnDice; how a pot hangs by its ear, a ladle by its handle, a sieve by its rim)
function propHome(h){ if(h._ph) return h._ph; const L=h._ph=[]; if(h.kind==='chapel') propChapel(h,L); else if(h.kind==='cathedral') propMinster(h,L); else if(h.kind==='guild') propGuild(h,L); else if(tavOf(h)) propTavern(h,L); else if(h.kind==='house'&&!h.own) h.hall?propBarracks(h,L):furnished(h)&&propHearth(h,L);
  for(const [x,y,z,s] of h._pch||[]) furnAdd(L,'ironcrown',0,x,z,0.2,s,{y,dark:1,hang:1}); return L; }
const propBumps=h=>furnBumps({},propHome(h));
// a home's furniture and these after it
function propWith(h,L){ const X=propHome(h), w=h._pw; if(!X.length) return L; return w&&w.src===L&&w.n===L.length&&w.x===X?w:(h._pw=Object.assign(L.concat(X),{src:L,n:L.length,x:X})); }
// is a box of a storey free: (own: over the hearth, where only the things on the mantel count)
function propSpace(h,l,L){ const W=h.w/2-HT, D=h.d/2-HT, T=h.kind==='house'&&!tavOf(h)?furnTaken(h)[l]:[], all=homeAll(h);
  return (x,z,hx,hz,y0,y1,own)=>{ if(Math.abs(x)+hx>W+0.004||Math.abs(z)+hz>D+0.004) return false; if(!own) for(const b of T) if(Math.abs(b[0]-x)<b[2]+hx&&Math.abs(b[1]-z)<b[3]+hz&&Math.min(b[5],y1)-Math.max(b[4],y0)>0.004) return false;
    for(const M of [all,L]) for(const p of M){ if((p.L||0)!==l) continue; const t=p.rx||p.rz?furnTip(p):null, q=furnTurn(t?[t.w,t.h,t.d]:p.s,p.ry); if(Math.abs(p.x-x)<q[0]+hx+0.012&&Math.abs(p.z-z)<q[1]+hz+0.012&&Math.min(p.y+(t?t.h:p.s[1]),y1)-Math.max(p.y,y0)>0.004) return false; } return true; }; }
// one thing on a hook at x, y, z on a wall that looks along ry, its back to the wall
function propHook(L,k,l,x,y,z,ry,s,o){ const H=PRHANG[k], p=furnAdd(L,k,l,x,z,ry,s,Object.assign({sm:1},o)); let dp=p.s[2], hh=p.s[1]; if(H){ if(H[0]) p.rx=QT; else { p.rz=H[1]*QT; p.ry=ry-H[1]*QT; } const t=furnTip(p); hh=t.h; dp=H[0]?t.d:t.w; } p.y=y-hh+0.012; p.x+=Math.sin(ry)*(dp/2+0.012); p.z+=Math.cos(ry)*(dp/2+0.012); return p; }
// an iron rack on a wall with what hangs from it (K: for its first, third and fifth hook)
function propRack(L,l,x,y,z,ry,K,o){ const P=PROPS.potrack, c=Math.cos(ry), n=Math.sin(ry); furnAdd(L,'potrack',l,x+n*P.d/2,z+c*P.d/2,ry,1,Object.assign({y,sm:1},o)); K.forEach((k,i)=>{ if(k){ const u=(i-1)*0.312; propHook(L,k,l,x+c*u,y+0.01,z-n*u,ry,k==='ham'?0.8:1,o); } }); }
// by a home's hearth: pots, a sieve and a ham on a rack over the mantel or beside it, a copper pan or a cauldron on the floor; upstairs in a tall house a hanging
function propHearth(h,L){ const V=n=>furnDice(h,PRH+n), D=h.d/2, W=h.w/2, F=FLOOR_TOP(), hx=hearthX(h); if(!h.cold){ const ok=propSpace(h,0,L), P=PROPS.potrack, v=V(1), y=1.81, K=v<0.35?['kettle','ham','hangpot']:v<0.65?['hangpot','sieve','kettle']:['sieve','kettle','links'];
    if(V(0)<0.8){ if(ok(hx,-D+0.75+0.16,0.45,0.15,1.44,1.97,1)) propRack(L,0,hx,y,-D+0.752,0,K,{wall:4}); else for(const e of [1.42,-1.42,1.6,-1.6]) if(ok(hx+e,-D+HT+0.17,0.46,0.165,1.42,1.97)){ propRack(L,0,hx+e,y,-D+HT+0.002,0,K,{wall:4}); break; } }
    if(V(2)<0.6){ const k=V(3)<0.55?'copperpan':'cauldron', p=PROPS[k]; for(const [x,z] of [[1.15,0.62],[-1.15,0.62],[1.15,0.95],[-1.15,0.95],[1.3,1.3],[-1.3,1.3]]) if(ok(hx+x,-D+z,p.w/2+0.03,p.d/2+0.03,F,F+0.45)){ furnAdd(L,k,0,hx+x,-D+z,0.3-x*0.2,1,{top:F+p.h*0.8,fx:1}); break; } } }
  if(h.fl>=3&&V(4)<0.7){ const ok=propSpace(h,1,L), k=['tapherald','tapharvest','clothestate','couplepic'][Math.floor(V(5)*4)], p=PROPS[k], y0=furnY(1), s=Math.min(1,2.05/p.h), y=y0+(k==='couplepic'?1.25:2.5-p.h*s), a=p.w*s/2+0.05, e=0.07; let b=null; for(let i=0;i<14&&!b;i++) for(const [x,z,ry,wl] of [[-W+HT,-D+1+i*0.35,QT,2],[W-HT,-D+1+i*0.35,-QT,1],[-W+1.2+i*0.35,-D+HT,0,4]]){ const c=Math.abs(Math.cos(ry)), n=1-c, X=x+Math.sin(ry)*e, Z=z+Math.cos(ry)*e; if(ok(X,Z,a*c+e*n,a*n+e*c,y,y+p.h*s)){ b=furnAdd(L,k,1,x+Math.sin(ry)*(p.d*s/2+0.004),z+Math.cos(ry)*(p.d*s/2+0.004),ry,s,{y,wall:wl}); break; } } } }
// a tavern: the rack over its firewood; stoneware and pewter where the counter is free
function propTavern(h,L){ const P=tavPlan(h), V=n=>furnDice(h,PRH+n), x0=P.S.x1+0.12, x1=P.hx-0.94, ok=propSpace(h,0,L), z=-P.D+HT; if(x1-x0>=0.8&&ok((x0+x1)/2,z+0.17,0.42,0.165,1.4,2.0)) propRack(L,0,(x0+x1)/2,1.86,z+0.002,0,V(1)<0.5?['kettle','dipper','hangpot']:['sieve','dipper','kettle'],{wall:4});
  const zb=(P.bar.z0+P.bar.z1)/2, K=['stonejug','pewtercup','greenjug','pewtercup']; let i=0; for(let x=P.bar.x0+0.16;x<P.bar.x1-0.1&&i<4;x+=0.14){ const k=K[i], p=PROPS[k]; if(ok(x,zb+0.03,p.w/2,p.d/2,1.12,1.12+p.h)){ furnAdd(L,k,0,x,zb+0.03,V(6+i)*6,1,{y:1.12,sm:1}); i++; } } }
function propGuild(h,L){ const v=h.d/2, F=FLOOR_TOP(), ok=propSpace(h,0,L); for(const x of [0.12,0.2,0.02]) if(ok(x,-v+1.3,0.13,0.12,F+1.0205,F+1.35)){ furnAdd(L,'weights',0,x,-v+1.3,0.5,1,{y:F+1.0205,sm:1}); break; }
  for(const x of [1.72,1.6,-1.72,-1.6]) if(ok(x,-v+HT+0.27,0.36,0.25,F,F+0.5)){ furnAdd(L,'guildchest',0,x,-v+HT+0.27,0,1,{wall:4,top:F+0.33,fx:1}); break; } }
// a barracks: two harnesses on their stands, shields on the wall
function propBarracks(h,L){ const W=h.w/2-HT, D=h.d/2-HT, F=FLOOR_TOP(), ok=propSpace(h,0,L), p=PROPS.armstand; let n=0; for(const z of [D-0.45,D-0.8,-D+0.45,D-1.2,0.6,-0.6]) for(const s of [-1,1]) if(n<2&&ok(s*(W-0.38),z,0.32,0.37,F,F+1.8)){ furnAdd(L,'armstand',0,s*(W-0.30),z,-s*QT,1,{top:F+1.7,fx:1,wall:s>0?1:2}); n++; }
  n=0; for(let z=-D+0.8;z<D-0.5&&n<3;z+=0.7) for(const s of [-1,1]) if(n<3&&ok(s*(W-0.06),z,0.055,0.42,F+1.4,F+2.25)){ furnAdd(L,'roundshield',0,s*(W-PROPS.roundshield.d/2-0.003),z,-s*QT,1,{y:F+1.45,wall:s>0?1:2}); n++; } }
// ---- churches ---- a chapel's altar gets its frontal and painted boards, a rood over it, a desk for the song book, a font that is a font; a cathedral
// far more. `glow`: whose light lies on the floor about it (propScan)
function propChapel(h,L){ const u=h.w/2, v=h.d/2, F=FLOOR_TOP(), add=(k,x,y,z,ry,s,o)=>furnAdd(L,k,0,x,z,ry||0,s||1,Object.assign({y:F+y},o)), P=PROPS, z=-v+0.9;
  add('altarfront',0,0.09,z+0.347+P.altarfront.d/2,0,1); add('altarpiece',0,1.108,z-0.34,0,1); add('rood',0,2.35,-v+HT+P.rood.d/2+0.004,0,1,{wall:4}); add('chalice',0.02,1.108,z+0.08,0.4,1,{sm:1,glow:1});
  add('songdesk',2.05,0,z+0.42,Math.PI-0.25,1,{top:F+1.2,fx:1}); add('sorrow',-2.0,0,-v+HT+0.25,0.12,1,{top:F+1.2,fx:1});
  add('stmartin',-u+HT+P.stmartin.d/2+0.004,1.5,-0.2,QT,1,{wall:2}); }
function propMinster(h,L){ const w=h.w/2, v=h.d/2, t=0.6, zb=-v+t, F=FLOOR_TOP(), add=(k,x,y,z,ry,s,o)=>furnAdd(L,k,0,x,z,ry||0,s||1,Object.assign({y},o)), P=PROPS, za=-v+1.6, top=1.492, st=0.502, fx=k=>({top:F+P[k].h*0.95,fx:1}), side=(k,s,y,z,q,o)=>add(k,s*(w-t-P[k].d*(q||1)/2-0.006),y,z,-s*QT,q,o);
  // the altar and the wall behind it
  add('altarfront',0,0.53,za+0.506+P.altarfront.d/2,0,1.0); add('altarpiece',0,top,za-0.33,0,1.32); for(const s of [-1,1]) for(let i=0;i<3;i++) add('altarstick',s*(0.62+i*0.3),top,za+0.06+i*0.04,0,1.2,i?{}:{glow:1}); add('chalice',0,top,za+0.12,0.3,1.1,{sm:1});
  add('rood',0,4.0,zb+P.rood.d*1.05+0.006,0,2.1); for(const s of [-1,1]){ add('clothestate',s*2.15,2.3,zb+P.clothestate.d*0.525+0.006,0,1.05); add(s<0?'tapunicorn':'taparms',s*5.05,1.9,zb+P.tapunicorn.d/2+0.02,0,s<0?1.12:0.98); }
  add('bishop',-1.55,st,za+0.1,0.15,1,{top:st+1.2,fx:1}); add('kingwood',1.55,st,za+0.1,-0.15,1.1,{top:st+1.1,fx:1}); add('carpetstar',0,F+0.045,-v+4.75,0,0.92);
  // the choir and the nave
  add('songdesk',-2.35,F,-v+3.75,Math.PI+0.3,1.08,fx('songdesk')); add('pulpit',2.55,F,-v+4.05,-0.35,1.1,fx('pulpit'));
  add('kingtomb',-5.05,F,-v+6.9,QT,1,fx('kingtomb')); add('palmass',5.1,F,-v+6.4,-0.5,1,fx('palmass')); add('sorrow',-6.0,F,-v+3.0,0.7,1.15,fx('sorrow')); { const z=-v+16.6, x=-w+t+P.cassone.d/2+0.05; add('cassone',x,F,z,QT,1,fx('cassone')); add('madonna',x-0.05,F+P.cassone.h,z,QT,1.3); for(const s of [-1,1]) add('altarstick',x,F+P.cassone.h,z+s*0.5,0,1,s>0?{glow:1}:{}); }   // a side altar
  side('stmartin',-1,1.35,-v+9.8,1.15); side('stjohn',1,1.25,-v+9.8,1.2); side('stmichael',-1,1.45,-v+13.2,1.2); side('saints',1,1.6,-v+13.2,1.4); side('clothestate',1,0.35,-v+16.6,0.92);
  for(const z of PRNAVE) add('ironcrown',0,PRNAVE.y-P.ironcrown.h*1.9,-v+z,0.3,1.9,{glow:1,hang:1}); }
const PRNAVE=Object.assign([8.4,15.2],{y:6.9});   // (two crowns over the nave, on long rods: cathedralParts)
// the churches near you: all of one you are in, of another what its open door lets one see
function propNear(g,P,late){ const F=FURN, f=F.f; for(const h of g.houses){ if(h.kind!=='chapel'&&h.kind!=='cathedral') continue; const dx=P.x-h.x, dz=P.z-h.z; if(dx*dx+dz*dz>2500) continue; const c=Math.cos(h.ry), n=Math.sin(h.ry), w=h.w/2, d=h.d/2, X=player.x-h.x, Z=player.z-h.z, lx=dx*c-dz*n, lz=dx*n+dz*c, px=X*c-Z*n, pz=X*n+Z*c, inn=Math.abs(px)<w&&Math.abs(pz)<d||Math.abs(lx)<w&&Math.abs(lz)<d; if(!inn&&(lz<d||lz>d+16||Math.abs(lx)>1.2+(lz-d)*0.4)) continue;
    for(const p of propHome(h)){ if(!inn&&Math.abs(p.x)>3) continue; if(p.wall&&player.inHouse===h&&wallLow(p)) continue; const m=furnM(h,p), ax=m[12]-P.x, ay=m[13]-P.y, az=m[14]-P.z, q=ax*ax+ay*ay+az*az; if(q>(p.sm?200:1600)||ax*f.x+ay*f.y+az*f.z<-1.6) continue; furnTint(h,p); (q<196&&!p.sm&&!PROPS[p.k].low?F.q[p.k]:late).push(p); } } }
// what their candles throw on floor and walls: rows among the town's lamps (lampScan), as a lit window's, without a flame of their own there
function propScan(near){ const P=camera.position; for(const c of CITIES) if(c.mesh&&c._glow&&Math.hypot(c.x-P.x,c.z-P.z)<c.R+60){ if(c._plG!==c._glow){ c._plG=c._glow; c._pl=[]; for(const h of c.houses) if(h.kind==='chapel'||h.kind==='cathedral') for(const p of propHome(h)) if(p.glow){ const m=furnM(h,p), l=lampAt(m[12],m[13]+0.6,m[14],2,lampSeed(m[12],m[14])); l.own=h; c._pl.push(l); } } near(c._pl); } }
// ---- a crown of candles in place of the wooden wheel ---- in taverns of walled towns and in the guild halls; how high its top hangs, or 0 where the wheel stays
function propHung(h,x,z,top,s){ const g=cityOf(h.x,h.z,2); if(!g||!g.K||!g.K.wallH) return 0; if(!h._lfw.length){ h._pch=[]; h._ph=null; } const H=PROPS.ironcrown.h*s, y=top-H; h._pch.push([x,y,z,s]); h._lfw.push([x,y+PROPS.ironcrown.light.y*s+0.08,z]); return top; }
// ---- in the castles ---- after a room has been furnished (casFill): burning cressets for the candles of its passages and vaults, woven hangings for its plain
// cloths, and what belongs to its use, each on a free length of wall or floor
const PRSEAT=0.818, PRTORCH=new Set(['passage','lower','landing','cellar','under','gaol','winch','brew','kitchen','stair','guard']), PRTAPS=['tapharvest','tapherald','tapshepherd','taphawk','tapunicorn','tapmille','taparms','tapfountain'];
function propCastle(U,H,P){ const {r,f,V,X,cx,cz,lx,lz,big,wall,walls,pin,nook,mid,at,on}=H, y=r.y0, hh=r.y1-r.y0, S=(k,s)=>FSZ[k].map(v=>v*s), have=k=>P.filter(p=>p.k===k), v0=Math.floor(V(701)*PRTAPS.length);
  const swap=(p,k)=>{ const z=FSZ[k], up=p.y+p.h, a=p.ax==='x'?'z':'x'; let q=Math.min(p.w/z[0],p.h/z[1]); for(const c of P) if(c.k==='wallcresset'&&Math.abs(c[p.ax]-p.wa)<0.4&&c.y<up&&c.y+c.h>p.y) q=Math.min(q,2*(Math.abs(c[a]-p[a])-c.w/2-0.05)/z[0]); if(q*z[1]<1.1) return; Object.assign(p,{k,s:z.map(v=>v*q),b:undefined}); p.w=p.s[0]; p.h=p.s[1]; p.d=p.s[2]; p.y=up-p.h; const e=p.wa+p.sg*(p.d/2+0.006); if(p.ax==='x') p.x=e; else p.z=e; },
    top=(p,k,up,x,z,ry,s)=>p&&FSZ[k]&&on(p,k,up,x,z,ry||0,s||1), pic=(k,up,s)=>pin(k,{up,size:S(k,s||1)}), free=(p,k,s)=>{ const q=Math.max(FSZ[k][0],FSZ[k][2])*(s||1)/2, c=Math.cos(p.ry), n=Math.sin(p.ry); for(let i=0;i<9;i++){ const a=(i%2?-1:1)*Math.ceil(i/2)*0.2; if(Math.abs(a)+q>p.w/2) continue; const x=p.x+a*c, z=p.z-a*n; if(P.every(o=>o===p||Math.abs(o.y-p.y-p.h)>0.12||Math.hypot(o.x-x,o.z-z)>q+Math.max(o.w,o.d)/2+0.01)) return on(p,k,p.h,a,0,V(710+i)*0.6-0.3,s||1); } return null; };
  if(PRTORCH.has(U)) for(const l of f.lamps) if(l.wall&&(!l.fire||l.cress)){ l.fire=true; l.cress=1; l.k=0.6; const d=PROPS.wallcresset, x=l.x-l.nx*(0.216-d.d/2), z=l.z-l.nz*(0.216-d.d/2); const y0=l.y-0.56; let y=y0; for(const o of P) if(Math.hypot(o.x-x,o.z-z)<(o.w+d.w)/2+0.05&&o.y<y0+d.h+0.02&&o.y+o.h>y0-0.02) y=Math.max(y,o.y+o.h+0.03); if(y>y0){ if(y+d.h+0.5>r.y1) y=y0; else l.y=y+0.56; } P.push({k:'wallcresset',L:0,x,y,z,ry:Math.atan2(l.nx,l.nz),s:FSZ.wallcresset.slice(),w:d.w,h:d.h,d:d.d,no:1,up:1,lit:1,sm:0}); }
  if(U==='hall'){ for(const p of have('tap')) P.splice(P.indexOf(p),1); const K=['tapfountain','tapunicorn','taparms','taphawk']; for(let i=0;i<(big?6:4);i++){ const k=K[(i+v0)%4]; for(const q of [1,0.8,0.62]) if(1.2+FSZ[k][1]*q<hh-0.5&&wall(k,{up:1.2,size:S(k,q),side:'lr',by:'mid'})) break; }
    if(hh>5) for(const q of big?[-1,1]:[1]){ let done=0; for(let z=r.z1-(r.gal||0)-2.2;z>cz-1&&!done;z-=0.5) for(const x of [0.78,0.66,0.55]) if(!done&&at('harness',cx+q*x*lx/2,z,-q*QT,{gap:0.25})) done=1; } walls('armstand',big?4:2,{side:'lr',by:'end',gap:0.1}); have('long').forEach((t,i)=>{ free(t,i%2?'candlebranch':'aquahorse'); }); }
  else if(U!=='bed') have('tap').forEach((p,i)=>swap(p,PRTAPS[(v0+(i%2)*3)%PRTAPS.length]));
  if(U==='chapel'||U==='oratory'){ const a=have('altar')[0]; if(a){ const n=Math.sin(a.ry), c=Math.cos(a.ry), z=PROPS; top(a,'altarfront',0.12,0,a.d/2+z.altarfront.d/2+0.006,0,1.0); top(a,'altarpiece',a.h,0,-a.d/2+0.12,0,1); top(a,'chalice',a.h,0.02,0.12,0.3); for(const p of have('candle')) if(Math.abs(p.y-a.y-a.h)<0.1&&Math.hypot(p.x-a.x,p.z-a.z)<1.4){ p.k='altarstick'; p.s=S('altarstick',0.92); p.w=p.s[0]; p.h=p.s[1]; p.d=p.s[2]; p.lit=1; } }
    if(U==='chapel'){ pic('rood',2.2); nook('songdesk',{gap:0.1}); nook('madonna',{size:S('madonna',1.25),gap:0.05}); pic('stjohn',1.3); pic('stmichael',1.4); } else pic('saints',1.45,1.2); }
  else if(U==='armoury'||U==='guard'||U==='barracks'||U==='trophy'){ walls('armstand',U==='armoury'?3:1,{by:'end',gap:0.08}); if(U!=='barracks') for(let i=0;i<(U==='armoury'?4:2);i++) pin('halberd',{up:0.32}); for(let i=0;i<(U==='trophy'?1:2);i++) pin('roundshield',{up:1.5}); if(U!=='guard') pin('flangemace',{up:1.7}); const b=have('bench')[0], t=have('table')[0]||have('long')[0]; if(b) top(b,'closehelm',b.h*PRSEAT,-0.32,0.09,0.4); else if(t) free(t,'closehelm'); }
  else if(U==='study'||U==='steward'||U==='library'||U==='observatory'){ const d=have('desk')[0]; if(d) free(d,'openbook',0.9); const c=wall('tablecab',{gap:0.1}); if(c&&U!=='steward') top(c,'globe',c.h,0.2,0,0.4,0.76); if(U!=='steward') pic('astrolabe',1.55,1.2); for(const t of have('long')) free(t,'openbook'); if(c) top(c,'folio',c.h,-0.45,0,0.3); }
  else if(U==='solar'||U==='music'||U==='chamber'||U==='guest'||U==='gallery'){ wall('cassone',{gap:0.1}); const t=have('round')[0], d=have('drawers')[0]; if(U==='music'){ if(d) top(d,'rebec',d.h,0,0,0.2); } if(d&&U==='chamber') top(d,'gamebox',d.h,-0.2,0,0); if(t&&U!=='gallery') free(t,'candlebranch',0.9); pic(U==='guest'?'couplepic':'huntpic',1.45); if(U==='gallery') pic('couplepic',1.45); }
  else if(U==='wardrobe'||U==='robing') wall('cassone',{gap:0.1});
  else if(U==='kitchen'){ for(let i=0;i<2;i++){ const p=pin('potrack',{up:1.78,tall:0.2}); if(p) for(const [j,k] of [['kettle','dipper','hangpot'],['sieve','ham','kettle']][i].entries()){ const L=[], n=(j-1)*0.312, c=Math.cos(p.ry), q=Math.sin(p.ry), e=p.d/2+0.004, o=propHook(L,k,0,p.x-q*e+c*n,p.y+0.01,p.z-c*e-q*n*1,p.ry,k==='ham'?0.8:1,{no:1,up:1}); o.w=o.s[0]; o.h=o.s[1]; o.d=o.s[2]; P.push(o); } }
    walls('copperpan',2,{by:'hearth',gap:0.05}); wall('cauldron',{by:'hearth',gap:0.05}); wall('quern',{gap:0.1}); wall('grainark',{gap:0.1}); wall('washtub',{gap:0.1}); const L=have('long'); if(L[0]) free(L[0],'marmortar'); if(L[1]) free(L[1],'gothmortar'); }
  else if(U==='larder'||U==='pantry'||U==='brew'){ wall('grainark',{gap:0.1}); walls('firkin',2,{by:'end',gap:0.05}); } else if(U==='cellar'||U==='under') walls('firkin',3,{by:'end',gap:0.05});
  else if(U==='buttery'){ walls('firkin',2,{by:'end',gap:0.05}); for(const t of have('long')) free(t,'stonejug'); } else if(U==='bath'){ wall('washtub',{gap:0.1}); const d=have('drawers')[0]; if(d) top(d,'aquahorse',d.h,0.1,0,0.4); }
  else if(U==='herbs'){ const t=have('long')[0]; if(t) free(t,'gothmortar'); wall('quern',{gap:0.1}); } else if(U==='workshop'){ pin('bellows',{up:1.3}); const t=have('table')[0]; if(t) free(t,'weights'); }
  else if(U==='vault'){ walls('guildchest',2,{gap:0.15}); const t=have('table')[0]; if(t) free(t,'chalice')||free(t,'weights'); } else if(U==='feast') have('long').forEach((t,i)=>free(t,i?'aquahorse':'candlebranch')); }
