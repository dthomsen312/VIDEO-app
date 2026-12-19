# edits13: people who look the same near and far (the owner, 19 Dec: "there's a weird thing that happens when I first
# see NPCs. They have a different skin than when I load in further")

# ---- one look for each person, worn by all three ways they are drawn ----
# A person is drawn as the artist's model near (the twelve nearest within 32 m), as the old jointed figure in a crowd,
# and as the far glimpse past 34 m. Each chose its own clothes, skin, hair and height: a villager in their realm's red
# robe and hood, pale, 2.2 m tall far off, was a tan peasant of 1.5 m in brown near; a child grew to a man's size.
r("""function pplLend(F,m){ F.m=m; m.ppl=F;""","""// the artist's people as painted, measured unlit from eight sides in their idle pose: for each band of their height
// (boots to 0.25 of it, legs to 0.45, body to 0.8, head) the share of what shows that is outfit (the part a dye or a
// realm's colour tints), outfit kept its own colour, skin and hair, each with its mean colour
const PPL_TONE={
  peasant_m:{h:1.809,boots:{coat:[1,'#4c3b20']},legs:{coat:[1,'#22150c']},body:{coat:[0.856,'#695f4b'],skin:[0.144,'#b68664']},head:{coat:[0.321,'#8d836a'],skin:[0.377,'#af8060'],hair:[0.3,'#9b9c99']},
    alt:{boots:{coat:[1,'#332c1e']},legs:{coat:[1,'#1f1812']},body:{coat:[0.856,'#30271d'],skin:[0.144,'#b68664']},head:{coat:[0.321,'#3a3023'],skin:[0.377,'#af8060'],hair:[0.3,'#9b9c99']}}},
  peasant_f:{h:1.772,boots:{coat:[1,'#4f3e21']},legs:{coat:[1,'#2b1e0f']},body:{coat:[1,'#50412c']},head:{coat:[0.271,'#684d2c'],skin:[0.256,'#b18160'],hair:[0.47,'#9e9f9c']},
    alt:{boots:{coat:[1,'#342c1e']},legs:{coat:[1,'#1e1a14']},body:{coat:[1,'#454031']},head:{coat:[0.271,'#504d36'],skin:[0.256,'#b18160'],hair:[0.47,'#9e9f9c']}}},
  soldier_m:{h:1.809,boots:{gear:[0.98,'#4d3c20'],coat:[0.02,'#655c4c']},legs:{coat:[0.991,'#695e4f'],gear:[0.009,'#473117']},body:{coat:[0.987,'#564a33'],skin:[0.013,'#b27d5e']},head:{coat:[0.394,'#443820'],skin:[0.328,'#af805f'],hair:[0.277,'#9b9c99']}},
  ranger_m:{h:1.847,boots:{coat:[1,'#5d432e']},legs:{coat:[1,'#192515']},body:{coat:[0.988,'#47482e'],skin:[0.012,'#b47f60']},head:{coat:[0.871,'#3a5327'],skin:[0.121,'#ae8160'],hair:[0.007,'#a1a09a']}}};
const PPL_CLAY_H=2.21, PPL_FAR_H=2.05;   // (the old figure's height at scale 1 to the top of its hair, and the far glimpse's)
const PPL_HELM_C={spike:'#6a6c72',plume:'#c8ccd4',gilt:'#a07c2c',leather:'#9b7a52',plain:'#a9aeb6'};   // (the helms' domes, pplHelmGeo)
// a person's look: which of the artist's bodies and its colourway, the skin and hair the old figure was given them, the
// dye of their clothes, and their height (1.55 to 1.77 m grown, a child about 1.25)
function pplPerson(kind,fid,o,job){
  const r=Math.random, key=kind==='soldier'||job==='guard'?'soldier_m':kind==='king'?'peasant_m':r()<0.5?'peasant_m':'peasant_f';
  const L={kind,job:job||null,key,alt:key!=='soldier_m'&&r()<1/3,hair:o.hair||HAIR[(r()*HAIR.length)|0],skin:o.skin||SKIN[(r()*SKIN.length)|0],
    helm:key==='soldier_m'&&o.helm?(o.helm===true?'plain':o.helm):null,crown:!!o.crown,sc:(0.86+r()*0.12)*(job==='child'?0.78:(o.scale||1))};
  L.coat=pplCoat(L,fid,r);
  const T=PPL_TONE[key], sb=new THREE.Color(T.head.skin[1]), hb=new THREE.Color(T.head.hair[1]), s=new THREE.Color(L.skin), h=new THREE.Color(L.hair);
  L.skinT=new THREE.Color(clamp(s.r/sb.r,0.3,2.4),clamp(s.g/sb.g,0.3,2.4),clamp(s.b/sb.b,0.3,2.4));
  L.hairT=new THREE.Color(clamp(h.r/hb.r,0,1.8),clamp(h.g/hb.g,0,1.8),clamp(h.b/hb.b,0,1.8));
  return L;
}
// the dye of their clothes: a soldier's and a ruler's their realm's colour, as before (v151: a lighter coat, the dark
// leather sank to black in the shade; v177: the ruler's coat in nearly the full colour); a courtier, a merchant and a
// priest in their realm's colours; a third of the rest in a light wash of them, the others undyed
function pplCoat(L,fid,r){ const S=styleOf(fid), W=new THREE.Color(1,1,1), dye=(c,k)=>W.clone().lerp(new THREE.Color(c),k);
  if(L.key==='soldier_m') return dye(S.a,0.45).multiplyScalar(1.18);
  if(L.kind==='king') return dye(S.a,0.8).multiplyScalar(1.12);
  const j=L.job; if(j==='noble') return dye(S.a,0.7); if(j==='merchant') return dye(S.a,0.5); if(j==='priest') return dye(S.b,0.55);
  if(L.wash===undefined) L.wash=r&&r()<0.35?(r()<0.5?1:2):0;
  return L.wash?dye(L.wash===1?S.a:S.b,0.35):W; }
// what the model shows of a band of its height for the person's dye, skin and hair (one part of it, or all it shows)
function pplShows(L,band,part){ const T=PPL_TONE[L.key], B=(L.alt&&T.alt?T.alt:T)[band], c=new THREE.Color(0,0,0), q=new THREE.Color(); let n=0;
  for(const k in B){ if(part&&k!==part) continue; const w=B[k][0]; q.set(B[k][1]); if(k==='coat') q.multiply(L.coat); else if(k==='skin') q.multiply(L.skinT); else if(k==='hair') q.multiply(L.hairT); c.r+=q.r*w; c.g+=q.g*w; c.b+=q.b*w; n+=w; }
  return n>0?c.multiplyScalar(1/n):c; }
// the old figure dressed as the model is: its clothes in the colours the model's show, without the hat, robe, collar or
// cape the model has not got, the model's hair and skin, at its height; a soldier's tabard and shield as the model's
function pplClay(o,L){
  const hex=c=>'#'+c.getHexString(), coat=pplShows(L,'body','coat'), legs=pplShows(L,'legs'), boots=pplShows(L,'boots');
  if(L.key==='soldier_m'){ o.tabard=hex(coat); o.tunic=o.sleeve=hex(coat.clone().multiplyScalar(0.8)); o.legs=hex(legs); o.boots=hex(boots);
    for(const p of o.parts||[]) if(p.slot==='shield'&&p.c){ p.c0=p.c0||p.c; const c=new THREE.Color(p.c0), v=(c.r+c.g+c.b)/3; c.lerp(new THREE.Color(v,v,v),0.32).multiplyScalar(0.78); p.c=hex(c); } }
  else { o.tunic=o.sleeve=hex(coat); o.legs=hex(legs); o.boots=hex(boots); o.belt='#3a2a1c'; o.robe=o.collar=o.hat=o.hatC=o.hatTrim=o.cape=undefined;
    o.hairStyle=L.key==='peasant_f'?'long':'short'; o.beard=false; }
  o.hair=L.hair; o.skin=L.skin; o.scale=L.sc*PPL_TONE[L.key].h/PPL_CLAY_H;
  return o; }
// the far glimpse dressed as the model is: its body and legs as the model's show, the face, and the hair, helm or crown
function pplFar(R){ const L=R&&R.pl, F=R&&R.far; if(!L||!F) return; const hex=c=>'#'+c.getHexString();
  F.body=hex(pplShows(L,'body')); F.legs=hex(pplShows(L,'legs')); F.boots=hex(pplShows(L,'boots')); F.skin=L.skin;
  F.top=L.helm?PPL_HELM_C[L.helm]||PPL_HELM_C.plain:L.crown?hex(new THREE.Color(L.hair).lerp(new THREE.Color('#e2b33a'),0.45)):L.hair;   // (the crown's gold, as RG.crown is painted, over their hair)
  F.w=L.sc*PPL_TONE[L.key].h/PPL_FAR_H; F.cb=null; }
function pplRig(kind,fid,o,job){ const L=pplPerson(kind,fid,o,job), R=makeRig(pplClay(o,L)); R.pl=L; pplFar(R); return R; }
// (one made some other way takes a look from what it wears: its colours and cut stay, its height and far glimpse follow)
function pplAdopt(m){ const R=m.rig, o=Object.assign({},R.look||{}), L=pplPerson(m.kind,m.fac,o,m.job); R.pl=L;
  R.g.scale.setScalar(L.sc*PPL_TONE[L.key].h/PPL_CLAY_H); pplFar(R); return L; }
// the model wears the person's look: the outfit's colourway and dye (a soldier's borrowed boots stay their own colour),
// their hair (tucked away under a helm: it stood up through the dome) and skin, at their height
function pplWear(F,m){ const L=m.rig.pl||pplAdopt(m), B=F.model.B, coat=F.key==='soldier_m'?/Ranger/:/Ranger|Peasant/;
  F.mesh.material.forEach((x,i)=>{ const k=B.groups[i].k, t=L.alt&&B.alt[i]?B.alt[i]:B.texs[i]; if(t&&x.map!==t) x.map=t;
    if(coat.test(k)) x.color.copy(L.coat); else if(/Hair/.test(k)){ x.color.copy(L.hairT); x.visible=!L.helm; } else if(/Regular_|Superhero_/.test(k)) x.color.copy(L.skinT); });
  F.mesh.scale.setScalar(L.sc); }
function pplLend(F,m){ F.m=m; m.ppl=F;""")
r("""  // the outfit in the kingdom's colour for its soldiers and its ruler (a ruler a head taller); townsfolk in their own
  // (v177, the critic: "make the king's shirt the full realm colour ... the one saturated thing inside a ring of muted
  // shields") the ruler's coat in nearly the full colour
  const armed=m.kind==='soldier'||m.kind==='king', c=armed?new THREE.Color('#ffffff').lerp(new THREE.Color(styleOf(m.fac).a),m.kind==='king'?0.8:0.45).multiplyScalar(m.kind==='king'?1.12:1.18):new THREE.Color('#ffffff');   // (v151) a lighter coat: the dark leather sank to black in the shade
  const coat=F.key==='soldier_m'?/Ranger/:/Ranger|Peasant/; F.mesh.material.forEach((x,i)=>{ if(coat.test(M.B.groups[i].k)) x.color.copy(c); });   // (a soldier's borrowed boots stay their own colour)
  // (v177) under a helm the hair is tucked away (it stood up through the dome)
  const helmed=m.kind==='soldier'&&!!(m.rig.look&&m.rig.look.helm); F.mesh.material.forEach((x,i)=>{ if(/Hair/.test(M.B.groups[i].k)) x.visible=!helmed; });
  F.mesh.scale.setScalar(F.sc0*(m.kind==='king'?1.12:1));
  if(armed) for(const q of pplGear(m))""","""  // the person's own look (pplWear), and what they carry: a soldier's arms, the ruler's crown, the townsfolk's tools,
  // buckets, loaves and crates as the old figure carries them
  pplWear(F,m);
  for(const q of pplGear(m))""")
# (the model's pool: any free model of the person's body, worn as they wear it)
r("""  for(const m of want){ if(m.ppl) continue; if(m.pplH===undefined) m.pplH=strHash(String(m.id||'')+Math.round(m.x*7)+Math.round(m.z*3)); const h=m.pplH, key=m.kind==='soldier'?'soldier_m':m.kind==='king'||h%2!==0?'peasant_m':'peasant_f'; if(!PEOPLE.bodies[key]) continue;
    let F=PPL_POOL.find(f=>!f.m&&f.key===key);
    if(!F&&PPL_POOL.length<PPL_MAX+4){ F=makeModelRig(key,{own:true,alt:h%3===0,hair:PPL_HAIR[(h>>3)%PPL_HAIR.length],scale:0.9+((h>>6)%7)*0.012}); if(!F) return; F.key=key; F.calm=true; F.g.visible=false; PPL_POOL.push(F); }""",
  """  for(const m of want){ if(m.ppl) continue; const key=(m.rig.pl||pplAdopt(m)).key; if(!PEOPLE.bodies[key]) continue;
    let F=PPL_POOL.find(f=>!f.m&&f.key===key);
    // (a full pool gives up a free model of another body: full of townsfolk's, it had none for a soldier)
    if(!F&&PPL_POOL.length>=PPL_MAX+4){ const D=PPL_POOL.find(f=>!f.m&&f.key!==key); if(D) pplDrop(D); }
    if(!F&&PPL_POOL.length<PPL_MAX+4){ F=makeModelRig(key,{own:true}); if(!F) return; F.key=key; F.calm=true; F.g.visible=false; PPL_POOL.push(F); }""")
r("""function pplPick(dt){""","""function pplDrop(F){ const i=PPL_POOL.indexOf(F); if(i>=0) PPL_POOL.splice(i,1); if(F.g.parent) F.g.parent.remove(F.g);
  F.model.mixer.stopAllAction(); F.model.mixer.uncacheRoot(F.mesh); for(const x of F.mat) x.dispose(); if(F.mesh.skeleton) F.mesh.skeleton.dispose(); }
function pplPick(dt){""")
# a soldier's shield near in the realm's colour as before (the old figure's now greyer, as pplShieldGeo paints it); the
# city watch wears its helm near as soldiers do
r("""    const sh=p.slot==='shield'&&p.c, col=sh?null:p.c;
    const mesh=new THREE.Mesh(sh?pplShieldGeo(p.c):p.g,""","""    const sh=p.slot==='shield'&&(p.c0||p.c), col=sh?null:p.c;
    const mesh=new THREE.Mesh(sh?pplShieldGeo(sh):p.g,""")
r("""  if(m.kind==='soldier'&&m.rig.look&&m.rig.look.helm){ const h=new THREE.Mesh(pplHelmGeo(""","""  if((m.kind==='soldier'||m.job==='guard')&&m.rig.look&&m.rig.look.helm){ const h=new THREE.Mesh(pplHelmGeo(""")
# everyone is made with their look
r("""    rig=makeRig(Object.assign(soldierLook(fid,el),{skin:SKIN[(Math.random()*SKIN.length)|0],parts})); hp=el?180:ar?55:90; }
  else if(kind==='villager'){ rig=makeRig(Object.assign(folkLook(fid),{skin:SKIN[(Math.random()*SKIN.length)|0],hair:HAIR[(Math.random()*HAIR.length)|0],pack:!!(extra&&extra.pack)})); hp=35; }
  else { const S=styleOf(fid); rig=makeRig({""","""    rig=pplRig('soldier',fid,Object.assign(soldierLook(fid,el),{skin:SKIN[(Math.random()*SKIN.length)|0],parts})); hp=el?180:ar?55:90; }
  else if(kind==='villager'){ rig=pplRig('villager',fid,Object.assign(folkLook(fid),{skin:SKIN[(Math.random()*SKIN.length)|0],hair:HAIR[(Math.random()*HAIR.length)|0],pack:!!(extra&&extra.pack)})); hp=35; }
  else { const S=styleOf(fid); rig=pplRig('king',fid,{""")
r("""  const R=makeRig(o);
  const m={kind:'citizen',job,""","""  const R=pplRig('citizen',fac,o,job);
  const m={kind:'citizen',job,""")
# a unit that changes sides is dressed again in its new realm's colours, near and far
r("""function setUnitFaction(m,fid){
  m.fac=fid;
  const S=styleOf(fid), R=m.rig;""","""function setUnitFaction(m,fid){
  m.fac=fid;
  const S=styleOf(fid), R=m.rig;
  if(R&&R.pl){ const L=R.pl, o=(L.coat=pplCoat(L,fid),pplClay({},L));
    for(const k of ['tabard','tunic','sleeve','legs','boots']) if(o[k]) rigColor(R,k,o[k]);
    if(L.key==='soldier_m'){ const c=new THREE.Color(S.a), v=(c.r+c.g+c.b)/3; c.lerp(new THREE.Color(v,v,v),0.32).multiplyScalar(0.78); rigColor(R,'shield','#'+c.getHexString()); rigColor(R,'trim',S.t); rigColor(R,'plume',S.a);
      if(R.look){ R.look.plume=S.a; for(const p of R.look.parts||[]) if(p.slot==='shield') p.c0=S.a; } }
    pplFar(R);
    if(m.pplGear){ for(const q of m.pplGear) if(q.mesh.parent) q.mesh.parent.remove(q.mesh); m.pplGear=null; }
    const F=m.ppl; if(F){ pplWear(F,m); for(const q of pplGear(m)) (q.bone==='handL'?F.handL:q.bone==='spine'?F.spineA:q.bone==='head'?F.headA:F.handR).add(q.mesh); }
    return; }""")
# the far glimpse's legs and boots in their own colours (they were the coat's, darker)
r("""    [{g:CGEO.cyl,m:M(0.11,0.47,0,0.1,0.94,0.1),c:'#6a6a6a'},{g:CGEO.cyl,m:M(-0.11,0.47,0,0.1,0.94,0.1),c:'#6a6a6a'},{g:S,m:M(0,1.22,0,0.24,0.42,0.19),c:'#ffffff'},
     {g:CGEO.cyl,m:M(0.29,1.2,0,0.075,0.6,0.075),c:'#ffffff'},{g:CGEO.cyl,m:M(-0.29,1.2,0,0.075,0.6,0.075),c:'#ffffff'}],
    [{g:S,m:M(0,1.79,0.01,0.19,0.22,0.2),c:'#ffffff'}],
    [{g:S,m:M(0,1.9,-0.035,0.205,0.15,0.205),c:'#ffffff'}]];""","""    [{g:S,m:M(0,1.22,0,0.24,0.42,0.19),c:'#ffffff'},{g:CGEO.cyl,m:M(0.29,1.2,0,0.075,0.6,0.075),c:'#ffffff'},{g:CGEO.cyl,m:M(-0.29,1.2,0,0.075,0.6,0.075),c:'#ffffff'}],
    [{g:S,m:M(0,1.79,0.01,0.19,0.22,0.2),c:'#ffffff'}],
    [{g:S,m:M(0,1.9,-0.035,0.205,0.15,0.205),c:'#ffffff'}],
    [{g:CGEO.cyl,m:M(0.11,0.725,0,0.1,0.43,0.1),c:'#ffffff'},{g:CGEO.cyl,m:M(-0.11,0.725,0,0.1,0.43,0.1),c:'#ffffff'}],
    [{g:CGEO.cyl,m:M(0.11,0.255,0,0.105,0.51,0.105),c:'#ffffff'},{g:CGEO.cyl,m:M(-0.11,0.255,0,0.105,0.51,0.105),c:'#ffffff'}]];""")
r("""    const Fc=R.far; if(Fc.cb!==Fc.body){ Fc.cb=Fc.body; Fc.cols=[new THREE.Color(Fc.body),new THREE.Color(Fc.skin),new THREE.Color(Fc.top)]; }
    for(let k=0;k<3;k++){""","""    const Fc=R.far; if(Fc.cb!==Fc.body){ Fc.cb=Fc.body; Fc.cols=[new THREE.Color(Fc.body),new THREE.Color(Fc.skin),new THREE.Color(Fc.top),new THREE.Color(Fc.legs||shade(Fc.body,0.42)),new THREE.Color(Fc.boots||Fc.legs||shade(Fc.body,0.42))]; }
    for(let k=0;k<5;k++){""")
# a player as everyone sees them, themselves too: the artist's ranger, with the hair and skin their id gives them
# (friends saw each other as the old figure, 2.2 m with a big round head, and each saw themselves as the ranger)
r("""function makeAvatar(peer,uid){
  const key=uid||peer;
  const rig=makeRig({""","""function pplPlayerRig(key){ const R=makeModelRig('ranger_m',{own:true,farBody:'#3c6b34',farTop:'#3c6b34'}); if(!R) return null;
  const T=PPL_TONE.ranger_m, hb=new THREE.Color(T.head.hair[1]), sb=new THREE.Color(T.head.skin[1]), h=new THREE.Color(HAIR[strHash(key)%HAIR.length]), s=new THREE.Color(SKIN[strHash(key+'s')%SKIN.length]);
  R.mesh.material.forEach((x,i)=>{ const k=R.model.B.groups[i].k;
    if(/Hair/.test(k)) x.color.setRGB(clamp(h.r/hb.r,0,1.8),clamp(h.g/hb.g,0,1.8),clamp(h.b/hb.b,0,1.8));
    else if(/Regular_|Superhero_/.test(k)) x.color.setRGB(clamp(s.r/sb.r,0.3,2.4),clamp(s.g/sb.g,0.3,2.4),clamp(s.b/sb.b,0.3,2.4)); });
  return R; }
function makeAvatar(peer,uid){
  const key=uid||peer;
  const rig=pplPlayerRig(key)||makeRig({""")
r("""  for(const t of ['hatchet','pickaxe','sword','shovel']){ const m=new THREE.Mesh(RG[t],vcMat); m.visible=false; m.castShadow=true; rig.handR.add(m); tools[t]=m; }""",
  """  for(const t of ['hatchet','pickaxe','sword','shovel']){ const m=new THREE.Mesh(RG[t],vcMat); m.visible=false; m.castShadow=true; if(rig.model) m.rotation.x={hatchet:-1.6,pickaxe:-1.6,sword:1.3,shovel:1.2}[t]||0; rig.handR.add(m); tools[t]=m; }""")
r("""  player.rig=makeModelRig('ranger_m',{farBody:'#3c6b34',farTop:'#3c6b34'})||makeRig(""","""  player.rig=pplPlayerRig(MY_ID)||makeRig(""")
r("""window.realmstead={aggressionBy,""","""window.realmstead={makeAvatar,PPL_TONE,PPL_POOL,aggressionBy,""")
# the ruler's crown near sits on their head, a little wider than it, its band round the top of the head above the brow
# (v177 made it half as big again to be seen from afar, a gold ring twice the head's width hanging over their hair; far
# off the glimpse's gold top shows it)
r("""c.position.set(0,0.245,0.005); c.scale.set(0.62,0.95,0.62); L.push({bone:'head',mesh:c}); }""","""c.position.set(0,0.165,0.03); c.scale.set(0.37,0.58,0.37); L.push({bone:'head',mesh:c}); }""")
