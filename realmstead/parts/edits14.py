# edits14: people built as people are (the owner, 19 Dec: "I just want to see the game look more realistic and feel
# more real"). The old jointed figure, drawn for the townsfolk past the twelve nearest, was a big round head with a
# cartoon face (eye whites, a glint, a flush on the cheek) on a chunky body, swollen hands and limbs: its head a third of
# its height and two and a half times the artist's model's width. The far glimpse past 34 m was an egg with a big head
# and two posts for arms. Both are now built as the artist's people are, measured from them: a head an eighth of their
# height on a neck, shoulders broader than the head, a chest over a narrower waist, slim arms and legs, hands and feet
# their true size, and a plain face of small dark eyes under brows, a nose and a mouth.

# ---- the old figure ----
cut("""const TORSO_PTS=[[0,0.96],""","""// smooth, weighted body motion: blends between idle, walking, running, climbing, gliding and swimming""","""// (v178) the body as people have it, a little over a man's height at scale 1 (1.86 m to the top of the hair): hips, a
// narrower waist, the chest, shoulders sloping up to the neck; across the shoulders, arms and all, a quarter of their
// height and a little more (0.27), as the artist's people are (0.23 to 0.28, as their arms move)
const TORSO_PTS=[[0,0.9],[0.15,0.905],[0.165,0.96],[0.158,1.04],[0.15,1.12],[0.152,1.21],[0.158,1.3],[0.162,1.39],[0.16,1.45],[0.142,1.515],[0.088,1.565],[0,1.585]];
const ROBE_PTS=[[0.3,0.12],[0.29,0.16],[0.26,0.4],[0.22,0.7],[0.185,0.95],[0.17,1.1]];
// hats and helms were made for the old head, two and a half times this one: carried over, a size down about the
// middle of the new head
const HEADWEAR=m=>new THREE.Matrix4().makeTranslation(0,1.706,-0.008).multiply(new THREE.Matrix4().makeScale(0.455,0.455,0.455)).multiply(new THREE.Matrix4().makeTranslation(0,-1.706,0)).multiply(m);
function makeRig(o){
  const B=new SkinB();
  // (v178, the owner: "I just want to see the game look more realistic") built as the artist's people are, who are
  // drawn nearer: a head an eighth of their height, a neck, shoulders broader than the head, slim arms and legs, hands
  // and feet their true size, a face of small dark eyes under brows, a nose and a mouth. (Before, v120 to v177: a big
  // round head a third of their height, eyes with whites and a glint, a flush on the cheek, swollen hands and limbs.)
  const W=o.build||(0.93+Math.random()*0.14), sk=o.skin||SKIN[0], hair=o.hair||HAIR[0];
  const hairStyle=o.hairStyle||['short','short','long','bun','short','bald','long'][(Math.random()*7)|0];
  const beard=o.beard!==undefined?o.beard:(hairStyle!=='long'&&hairStyle!=='bun'&&Math.random()<0.35);
  // (v178) the right arm on the right: it was on the left (the legs were right), so a spearman's spear and a ruler's
  // sword changed hands as they came within the model's reach, and everyone walked swinging the arm and the leg of one
  // side together. The arms' motion, made for the old sides, is mirrored to them (animRig).
  const ax=(o.shoulder||0.185)*W;
  B.bone('root',null,0,0,0);
  B.bone('legL','root',0.1,0.96,0); B.bone('shinL','legL',0.1,0.52,0);
  B.bone('legR','root',-0.1,0.96,0); B.bone('shinR','legR',-0.1,0.52,0);
  B.bone('spine','root',0,1.04,0);
  B.bone('head','spine',0,1.6,0);
  B.bone('armR','spine',-ax,1.49,0); B.bone('foreR','armR',-ax,1.2,0); B.bone('handR','foreR',-ax,0.885,0.02);
  B.bone('armL','spine',ax,1.49,0); B.bone('foreL','armL',ax,1.2,0); B.bone('handL','foreL',ax,0.885,0.02);
  if(o.cape) B.bone('cape','spine',0,1.5,-0.16);
  const legs=o.legs||'#3a3a40', boots=o.boots||'#2a2420', tunic=o.tunic||'#5a4a3c', sleeve=o.sleeve||tunic;
  // legs and boots
  for(const [sx,L,S] of [[0.1,'legL','shinL'],[-0.1,'legR','shinR']]){
    B.add(L,uLimb(0.086,0.062,0.43),MX(sx,0.96,0,1),legs,'legs');
    B.add(S,uLimb(0.062,0.044,0.4),MX(sx,0.52,0,1),legs,'legs');
    B.add(S,uSph(10,7),MX(sx,0.05,0.045,0.052,0.05,0.13),boots,'boots');
    B.add(S,uCyl(9),MX(sx,0.17,0,0.053,0.24,0.056),boots,'boots');
  }
  B.add('root',uSph(12,8),MX(0,0.95,0,0.165*W,0.1,0.13),legs,'legs');
  // body
  B.add('spine',uLathe('torso178',TORSO_PTS,14),MX(0,0,0,W,1,0.78),tunic,'tunic');
  B.add('spine',uCyl(14),MX(0,1.04,0,0.172*W,0.05,0.136),o.belt||'#4a3a2c','belt');
  if(o.robe) B.add('root',uLathe('robe178',ROBE_PTS,14),MX(0,0,0,W,1,0.82),o.robe,'robe');
  if(o.tabard){
    B.add('spine',uBox(),MX(0,1.13,0.15,0.3*W,0.6,0.02,0.1),o.tabard,'tabard');
    B.add('spine',uBox(),MX(0,1.13,-0.15,0.3*W,0.6,0.02,-0.1),o.tabard,'tabard');
    if(o.trim) B.add('spine',uBox(),MX(0,0.85,0.124,0.32*W,0.04,0.025,0.1),o.trim,'trim');
  }
  if(o.collar) B.add('spine',uTor(),MX(0,1.565,0,0.1*W,0.09,0.1,Math.PI/2),o.collar,'collar');
  if(o.scarf) B.add('spine',uTor(),MX(0,1.565,0.008,0.095*W,0.09,0.11,Math.PI/2),o.scarf,'scarf');
  if(o.pack){ B.add('spine',uSph(10,8),MX(0,1.3,-0.2,0.15,0.19,0.09),'#7a5a3a'); B.add('spine',uCyl(8),MX(0,1.52,-0.2,0.055,0.36,0.055,0,0,Math.PI/2),'#c9b89a'); }
  if(o.cape) B.add('cape',uBox(),MX(0,1.0,-0.185,0.44*W,1.0,0.02),o.cape,'cape');
  // arms
  for(const [sx,A,F,H] of [[-ax,'armR','foreR','handR'],[ax,'armL','foreL','handL']]){
    B.add(A,uSph(10,8),MX(sx,1.47,0,0.058),sleeve,'sleeve');
    B.add(A,uLimb(0.058,0.048,0.29),MX(sx,1.49,0,1),sleeve,'sleeve');
    B.add(F,uLimb(0.048,0.038,0.27),MX(sx,1.2,0,1),o.fore||sleeve,o.fore?'skin':'sleeve');
    B.add(H,uSph(10,8),MX(sx,0.87,0.02,0.036,0.064,0.052),sk,'skin');
    B.add(H,uSph(7,5),MX(sx*0.93,0.885,0.062,0.016,0.028,0.016,0.4),sk,'skin');
  }
  // the neck, and a head as long as a hand: the skull, the jaw, ears, eyes, brows, a nose and a mouth
  B.add('head',uCyl(10),MX(0,1.61,0.005,0.05,0.1,0.05),sk,'skin');
  B.add('head',uSph(16,12),MX(0,1.748,-0.005,0.08,0.1,0.098),sk,'skin');
  B.add('head',uSph(12,9),MX(0,1.675,0.028,0.064,0.062,0.07),sk,'skin');
  const lip='#'+new THREE.Color(sk).lerp(new THREE.Color('#7a3a34'),0.45).getHexString();
  for(const s of [1,-1]){
    B.add('head',uSph(8,6),MX(s*0.079,1.738,-0.005,0.013,0.028,0.019),shade(sk,0.94),'skin');
    B.add('head',uSph(8,6),MX(s*0.031,1.752,0.083,0.011,0.007,0.007),'#2a1c14');
    B.add('head',uBox(),MX(s*0.032,1.768,0.087,0.03,0.007,0.01,0,0,s*0.12),shade(hair,0.9),'hair');
  }
  B.add('head',uSph(8,6),MX(0,1.722,0.096,0.011,0.02,0.016),shade(sk,0.95),'skin');
  B.add('head',uSph(8,6),MX(0,1.69,0.093,0.018,0.0045,0.007),lip);
  if(beard&&!o.helm){ B.add('head',uSph(10,8),MX(0,1.655,0.05,0.062,0.05,0.056),hair,'hair'); B.add('head',uBox(),MX(0,1.704,0.098,0.04,0.008,0.01),hair,'hair'); }
  // (hats as they sat in the old head's frame, centre 0.28 tall, then a size down onto this head)
  const HS=(x,y,z,m)=>HEADWEAR(new THREE.Matrix4().makeTranslation(0,1.81,0).multiply(new THREE.Matrix4().makeScale(0.75,0.75,0.75)).multiply(m||new THREE.Matrix4().makeTranslation(x,y,z)));
  const H1=(...a)=>HEADWEAR(MX(...a));
  const helmHair=()=>{ if(hairStyle!=='bald') B.add('head',uSph(14,10),H1(0,1.78,-0.05,0.19,0.13,0.185),hair,'hair'); };
  if(o.helm){
    // rounded helms that leave the face clear, worn down to the brows: a dome, a rim, and each kingdom's crest
    const hs=o.helm===true?'plain':o.helm, dome=(c,sl)=>{ B.add('head',uDome(),H1(0,1.855,-0.01,0.218,0.22,0.228),c,sl||'helm'); B.add('head',uCyl(14),H1(0,1.86,-0.01,0.225,0.025,0.235),shade(c,0.8),sl||'helm'); };
    if(hs==='spike'){ dome('#5a5c62'); B.add('head',uCone(6),H1(0,2.12,-0.01,0.035,0.14,0.035),'#4a4c52','helm'); B.add('head',uBox(),H1(0,1.8,0.24,0.03,0.11,0.015),'#4a4c52','helm'); }
    else if(hs==='plume'){ dome('#b8bcc4'); B.add('head',uSph(10,8),H1(0,2.1,-0.06,0.035,0.1,0.2,-0.3),o.plume||'#6a3fa6','plume'); B.add('head',uCone(6),H1(0,2.04,-0.25,0.05,0.28,0.05,-2.2),o.plume||'#6a3fa6','plume'); }
    else if(hs==='gilt'){ dome('#d9b04a'); B.add('head',uBox(),H1(0,2.07,-0.01,0.025,0.06,0.36),'#c99a2e','helm'); for(const s of [1,-1]) B.add('head',uBox(),H1(s*0.17,1.79,0.1,0.02,0.12,0.12,0,s*0.5,0),'#c99a2e','helm'); }
    else if(hs==='leather'){ dome('#6b4f37'); B.add('head',uBox(),H1(0,1.87,0.2,0.26,0.02,0.1,0.2),'#5a4030','helm'); }
    else dome('#a9aeb6');
    helmHair();
  }
  else {
    // the hair back off the forehead, a fringe swept to one side, the hair at the temples
    if(hairStyle!=='bald'){ const hs2=o.hairSide||(sk.charCodeAt(2)%2?1:-1), hl=shade(hair,1.1);
      B.add('head',uSph(14,10),MX(0,1.772,-0.024,0.086,0.084,0.104),hair,'hair');
      B.add('head',uSph(10,7),MX(hs2*0.02,1.825,0.04,0.06,0.026,0.03,0,0,-hs2*0.3),hl,'hair');
      for(const s of [1,-1]) B.add('head',uSph(8,6),MX(s*0.075,1.748,0.022,0.012,0.032,0.026),hair,'hair'); }
    else B.add('head',uSph(12,8),MX(0,1.735,-0.022,0.083,0.042,0.1),hair,'hair');
    if(hairStyle==='long') B.add('head',uSph(12,9),MX(0,1.66,-0.07,0.084,0.13,0.05),hair,'hair');
    if(hairStyle==='bun') B.add('head',uSph(10,8),MX(0,1.8,-0.11,0.038),hair,'hair');
    if(hairStyle==='buns') for(const s of [1,-1]){ B.add('head',uSph(10,8),MX(s*0.088,1.8,-0.035,0.056,0.052,0.054),hair,'hair');   // (the artist's peasant woman wears hers so, high on each side,
      B.add('head',uSph(8,7),MX(s*0.07,1.722,0.032,0.024,0.078,0.042,0,0,-s*0.12),hair,'hair'); }   // a lock down each side of her face)
    const hc=o.hatC||'#4a3a2c';
    if(o.hat==='hood'){ B.add('head',uSph(14,10),H1(0,1.84,-0.07,0.218,0.238,0.22),hc,'hat'); B.add('head',uCone(8),H1(0,1.97,-0.23,0.09,0.24,0.09,-1.0),hc,'hat'); }
    else if(o.hat==='beret') B.add('head',uCyl(12),HS(0,0,0,MX(0.04,0.27,-0.02,0.3,0.1,0.3,0,0,-0.25)),hc,'hat');
    else if(o.hat==='brim'){ B.add('head',uCyl(14),HS(0,0,0,MX(0,0.2,0,0.46,0.04,0.46)),hc,'hat'); B.add('head',uCyl(10),HS(0,0,0,MX(0,0.32,0,0.22,0.24,0.22)),hc,'hat'); }
    else if(o.hat==='cap'){ B.add('head',uSph(12,8),HS(0,0,0,MX(0,0.08,0,0.32,0.27,0.32)),hc,'hat'); B.add('head',uCyl(12),HS(0,0,0,MX(0,0.1,0,0.33,0.1,0.33)),o.hatTrim||'#d9c49a','hatTrim'); }
    else if(o.hat==='straw'){ B.add('head',uCyl(14),HS(0,0,0,MX(0,0.2,0,0.53,0.04,0.53)),'#d9b85a'); B.add('head',uCyl(10),HS(0,0,0,MX(0,0.32,0,0.22,0.24,0.22)),'#c9a84a'); }
  }
  // the crown sits round the head above the brows, its band no wider than the hair under it calls for
  if(o.crown) B.add('head',RG.crown,MX(0,1.82,-0.008,0.326,0.36,0.326),null);
  // things carried for good (a spear, a shield, a bow...) are part of the body; tools that come and go hang off the hands.
  // (v178) Placed for the arms' old sides, they go over with the arms (mirrored about the body's middle, S·m·S: the
  // place mirrored, the thing itself not turned inside out). At rest they are carried as the artist's people carry them
  // (pplGear): a spear upright, its butt on the ground (animRig keeps it upright); a sword point down by the leg (held
  // straight out before them, a spear lay across the fire and through the man in front); the shield theirs, by its grip
  // beside the left thigh, its face turned out (it was a flat board in the full colour, held out at the side like a door)
  const SX=new THREE.Matrix4().makeScale(-1,1,1), ARM=/^(arm|fore|hand)[RL]$/; let pole=false, shieldL=false;
  if(o.parts) for(const p of o.parts){ const w=B.bones[p.bone].userData.w, M=new THREE.Matrix4().makeTranslation(w[0],w[1],w[2]);
    let pm=p.m?p.m.clone():new THREE.Matrix4(), g=p.g, c=p.c||null;
    if(ARM.test(p.bone)) pm=SX.clone().multiply(pm).multiply(SX);
    if(p.slot==='shield'&&(p.c0||p.c)){ const s=new THREE.Vector3(); pm.decompose(new THREE.Vector3(),new THREE.Quaternion(),s); g=pplShieldGeo(p.c0||p.c); c=null; shieldL=true;
      M.multiply(MX(0.05,0.04,0.06,0.82*s.x,0.82*s.x,0.82*s.x,0,Math.PI/2+0.95,0)); }   // (beside the thigh, its face turned out 54 degrees)
    else { M.multiply(pm);
      if(p.bone==='handR'){ if(!g.boundingBox) g.computeBoundingBox(); const b=g.boundingBox, L=b.max.z-b.min.z;
        if(L>0.9&&L>2*(b.max.y-b.min.y)){ M.multiply(new THREE.Matrix4().makeRotationX(L>1.5?-Math.PI/2:Math.PI*0.42)); if(L>1.5){ pole=true; M.premultiply(new THREE.Matrix4().makeTranslation(0,0.03-w[1]-b.min.z,0)); } } } }
    B.add(p.bone,g,M,c,p.slot); }
  const {mesh,slots}=B.build(), g=new THREE.Group(); g.add(mesh);
  if(o.scale) g.scale.setScalar(o.scale);
  scene.add(g);
  const b=B.bones;
  // the colours a far glimpse of them shows: coat, face, and the hair, hat or helm on top
  const far={body:o.tabard||o.robe||o.tunic||tunic,skin:sk,top:o.helm?({gilt:'#d9b04a',leather:'#6b4f37',spike:'#5a5c62',plume:'#b8bcc4'}[o.helm]||'#a9aeb6'):o.hat&&o.hat!=='straw'?(o.hatC||'#4a3a2c'):o.hat==='straw'?'#d9b85a':hair,w:W*(o.scale||1),wide:!!o.helm};
  return {g,mesh,slots,far,look:o,inner:b.root,legL:b.legL,legR:b.legR,shinL:b.shinL,shinR:b.shinR,armR:b.armR,armL:b.armL,foreR:b.foreR,foreL:b.foreL,handR:b.handR,handL:b.handL,torso:b.spine,head:b.head,cape:b.cape||null,pole,shieldL,phase:0,amt:0,swimK:0};
}
""")

# the heights the old figure and the far glimpse are drawn to (scale 1, to the top of the hair)
r("""const PPL_CLAY_H=2.21, PPL_FAR_H=2.05;""","""const PPL_CLAY_H=1.856, PPL_FAR_H=1.856;""")
# dressed as the model: the artist's peasant woman wears her hair in two buns; no one of theirs has a beard
r("""    o.hairStyle=L.key==='peasant_f'?'long':'short'; o.beard=false; }
  o.hair=L.hair; o.skin=L.skin; o.scale=""","""    o.hairStyle=L.key==='peasant_f'?'buns':'short'; }
  o.hair=L.hair; o.skin=L.skin; o.beard=false; o.scale=""")

# ---- the far glimpse: the old figure's build, in five meshes of copies ----
cut("""    // the coat (legs darker), arms at the sides
""","""  for(const P of parts){ const m=new THREE.InstancedMesh(merge(P),vcMat,FOLK_MAX);""","""    // (v178) built as the old figure is, a few faces fewer: the coat over the body and the arms hanging at its sides;
    // the face, neck and hands; the hair, a helm or a crown; the trousers to the knee; the boots
    [P(uLathe('torsoF',TORSO_PTS,7),M(0,0,0,1,1,0.78)),...[FAX,-FAX].flatMap(x=>[P(uLimb(0.058,0.048,0.29,5),M(x,1.49,0,1,1,1)),P(uLimb(0.048,0.038,0.27,5),M(x,1.2,0,1,1,1))])],
    [P(uCyl(6),M(0,1.61,0.005,0.05,0.1,0.05)),P(uSph(7,5),M(0,1.748,-0.005,0.08,0.1,0.098)),P(uSph(7,5),M(0,1.675,0.028,0.064,0.062,0.07)),...[FAX,-FAX].map(x=>P(uSph(5,3),M(x,0.87,0.02,0.036,0.064,0.052)))],
    [P(uSph(7,5),M(0,1.772,-0.024,0.088,0.086,0.106))],
    [P(uSph(7,5),M(0,0.95,0,0.165,0.1,0.13)),...[0.1,-0.1].map(x=>P(uLimb(0.086,0.06,0.49,5),M(x,0.96,0,1,1,1)))],
    [0.1,-0.1].flatMap(x=>[P(uLimb(0.06,0.044,0.37,5),M(x,0.47,0,1,1,1)),P(uSph(5,3),M(x,0.05,0.045,0.052,0.05,0.13))])];
""")
r("""  const parts=[
    // (v178) built as the old figure is""","""  const P=(g,m)=>({g,m,c:'#ffffff'}), FAX=0.185, parts=[
    // (v178) built as the old figure is""")

# the heights, for the tests
r("""window.realmstead={makeAvatar,PPL_TONE,""","""window.realmstead={makeAvatar,PPL_TONE,PPL_CLAY_H,PPL_FAR_H,""")
r("""  const M=(x,y,z,sx,sy,sz)=>new THREE.Matrix4().makeTranslation(x,y,z).multiply(new THREE.Matrix4().makeScale(sx,sy,sz)), S=new THREE.SphereGeometry(1,10,7);
  const P=(g,m)=>""","""  const M=(x,y,z,sx,sy,sz)=>new THREE.Matrix4().makeTranslation(x,y,z).multiply(new THREE.Matrix4().makeScale(sx,sy,sz));
  const P=(g,m)=>""")

# bare forearms where the model's are (its body shows skin: the peasant man's short sleeves)
r("""  o.hair=L.hair; o.skin=L.skin; o.beard=false; o.scale=""","""  { const bs=PPL_TONE[L.key].body.skin; o.fore=bs&&bs[0]>0.08?L.skin:undefined; }
  { const B=PPL_BUILD[L.key]; o.build=B?B.w:1; o.shoulder=B?B.ax:undefined; }   // (as broad as the model, who is one build: it was 0.93 to 1.07 at random)
  o.hair=L.hair; o.skin=L.skin; o.beard=false; o.scale=""")
# the far glimpse of someone in a helm: its top as broad as the helm
r("""  F.w=L.sc*PPL_TONE[L.key].h/PPL_FAR_H; F.cb=null; }""","""  F.w=L.sc*PPL_TONE[L.key].h/PPL_FAR_H; F.wide=!!L.helm; F.cb=null; }""")
r("""const folkM=new THREE.Matrix4(),""","""const folkHelm=new THREE.Matrix4().makeTranslation(0,1.77,-0.02).multiply(new THREE.Matrix4().makeScale(1.22,1.12,1.16)).multiply(new THREE.Matrix4().makeTranslation(0,-1.77,0.02)), folkM2=new THREE.Matrix4();
const folkBuns=new THREE.Matrix4().makeTranslation(0,1.77,-0.02).multiply(new THREE.Matrix4().makeScale(1.7,1.04,1)).multiply(new THREE.Matrix4().makeTranslation(0,-1.77,0.02));   // (the peasant woman's buns, as broad as hers)
const folkM=new THREE.Matrix4(),""")
r("""    for(let k=0;k<5;k++){ folkIM[k].setMatrixAt(n,folkM); folkIM[k].setColorAt(n,Fc.cols[k]); }""","""    if(Fc.wide) folkM2.multiplyMatrices(folkM,Fc.wide===2?folkBuns:folkHelm);
    for(let k=0;k<5;k++){ folkIM[k].setMatrixAt(n,k===2&&Fc.wide?folkM2:folkM); folkIM[k].setColorAt(n,Fc.cols[k]); }""")

# the old figure's motion, made for its arms on the other sides, mirrored to them (makeRig); a spear carried upright
# stays upright in the hand, and the arms that carry a spear and a shield swing less as they walk
r("""function animRig(R,walk,moving,swing,climb,dt,swim,run){
  if(R.model){ animModel(R,walk,moving,swing,climb,dt,swim,run); return; }   // (v147) an artist-made figure moves by its own animations
""","""// (v178) each arm's turn about the upright and the forward line, and the twist of the body and head that go with the
// arms, mirrored: worked out as before, then mirrored, the last frame's mirroring undone first (some poses keep a turn)
function rigMirror(R){ for(const b of [R.armR,R.armL,R.foreR,R.foreL]){ b.rotation.y=-b.rotation.y; b.rotation.z=-b.rotation.z; } R.torso.rotation.y=-R.torso.rotation.y; R.head.rotation.y=-R.head.rotation.y; }
function animRig(R,walk,moving,swing,climb,dt,swim,run){
  if(R.model){ animModel(R,walk,moving,swing,climb,dt,swim,run); return; }   // (v147) an artist-made figure moves by its own animations
  if(R.mir) rigMirror(R);
  animRig0(R,walk,moving,swing,climb,dt,swim,run); rigMirror(R); R.mir=true;
  const walking=moving&&!climb&&!R.riding&&!R.sitting&&!R.gliding&&R.swimK<0.5;
  if(R.shieldL&&walking) R.armL.rotation.x*=0.5;
  if(R.pole){ if(walking&&!(swing>0)) R.armR.rotation.x*=0.4;
    if(swing>0) R.handR.quaternion.identity(); else R.handR.quaternion.copy(R.armR.quaternion).multiply(R.foreR.quaternion).invert(); }
}
function animRig0(R,walk,moving,swing,climb,dt,swim,run){
""")
# at rest the arms hang a little out from a body now as slim as a person's (6 degrees, not 14: the hands were out
# past the hips, as a gunfighter's)
r("""R.armL.rotation.z-=(0.12+0.02*Math.sin(now*1.6))*idle; R.armR.rotation.z+=(0.13+0.02*Math.sin(now*1.6))*idle;""",
  """R.armL.rotation.z-=(0.03+0.015*Math.sin(now*1.6))*idle; R.armR.rotation.z+=(0.035+0.015*Math.sin(now*1.6))*idle;""")
# a spear as thick as a spear (a shaft 3.6 cm through, not 7; a head 7 cm across, not 14): it read as a post
r("""  spear:merge([{g:new THREE.CylinderGeometry(0.035,0.035,2.0,5),m:RT(Math.PI/2,0,0,0,0,0.5),c:'#6b4f37'},{g:new THREE.CylinderGeometry(0.045,0.04,0.12,6),m:RT(Math.PI/2,0,0,0,0,1.52),c:'#4a4f57',surf:0},{g:new THREE.ConeGeometry(0.07,0.3,4),m:new THREE.Matrix4().compose(new THREE.Vector3(0,0,1.73),""",
  """  spear:merge([{g:new THREE.CylinderGeometry(0.017,0.019,2.0,6),m:RT(Math.PI/2,0,0,0,0,0.5),c:'#6b4f37'},{g:new THREE.CylinderGeometry(0.024,0.021,0.14,6),m:RT(Math.PI/2,0,0,0,0,1.53),c:'#4a4f57',surf:0},{g:new THREE.ConeGeometry(0.035,0.34,4),m:new THREE.Matrix4().compose(new THREE.Vector3(0,0,1.77),""")

# each of the artist's bodies is one build: the peasant woman narrower and her arms closer in (her shoulders, arms and
# all, 0.23 to 0.28 of her height as her arms move; the others' 0.26 to 0.34); her two buns high on each side of her head
r("""function pplFar(R){ const L=R&&R.pl, F=R&&R.far; if(!L||!F) return;""","""const PPL_BUILD={peasant_f:{w:0.94,ax:0.168,fx:0.91}};
function pplFar(R){ const L=R&&R.pl, F=R&&R.far; if(!L||!F) return;""")
r("""  F.w=L.sc*PPL_TONE[L.key].h/PPL_FAR_H; F.wide=!!L.helm; F.cb=null; }""","""  F.w=L.sc*PPL_TONE[L.key].h/PPL_FAR_H; F.wide=L.helm?1:L.key==='peasant_f'&&!L.crown?2:0; F.sx=(PPL_BUILD[L.key]||{}).fx||1; F.cb=null; }""")
r("""    folkQ.setFromAxisAngle(folkY,R.g.rotation.y); folkS.setScalar(R.far.w); folkM.compose(R.g.position,folkQ,folkS);""",
  """    folkQ.setFromAxisAngle(folkY,R.g.rotation.y); folkS.set(R.far.w*(R.far.sx||1),R.far.w,R.far.w); folkM.compose(R.g.position,folkQ,folkS);""")
