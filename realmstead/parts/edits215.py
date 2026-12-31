# (edits215) what you look at: the light lies on the thing itself; near trees make way without dots; a felled tree fits its stump;
# a tree house is built from the wheel (the owner, 31 December: five pictures and one word, "fix")

# ---- the woods make way ----
# what of a plant stands in the line from the camera to you: its leaves are not drawn there, of its trunk that piece is glass (aimlight.js: WGLS, updateFade)
r("function makeFlora(ghost){\n  const m=new THREE.MeshPhongMaterial({side:THREE.DoubleSide});",
  "const SEEW={value:0};   // (edits215) how far the way of sight is open: 1 from behind you, 0 out of your eyes, indoors, on the battle map\n"
  "function makeFlora(ghost){   // (ghost: the glass, laid over what is already drawn; the picture keeps its own word on what stands still, its alpha)\n"
  "  const m=new THREE.MeshPhongMaterial(ghost?{side:THREE.FrontSide,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}:{side:THREE.DoubleSide});")
r("tB:TEXU.tB,tBn:TEXU.tBn,uFrame:TEXU.uFrame});\n    sh.vertexShader=WIND_PARS+sh.vertexShader.replace('#include <begin_vertex>',WIND_GLSL);",
  "tB:TEXU.tB,tBn:TEXU.tBn,uSeeW:SEEW,uSeeA:SEE.a,uSeeB:SEE.b,uSeeC:SEEC});\n    sh.vertexShader=WIND_PARS+SEE_WAY+'varying float vSee;\\n'+sh.vertexShader.replace('#include <begin_vertex>',WIND_GLSL).replace('#include <project_vertex>',`#include <project_vertex>\n vSee=9.0;\n#ifdef USE_INSTANCING\n if(uSeeW>0.0&&fl.w>0.2&&fl.x>9.5&&fl.x<14.5) vSee=seeTrunk(instanceMatrix[3].xyz,length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));\n if(vSee"+"${ghost?'>=':'<'}"+"1.0) gl_Position=vec4(2.0,2.0,2.0,1.0);\n#endif`);")
r("uniform sampler2DArray tBn;\\nuniform float uFrame;\\n'.replace(","uniform sampler2DArray tBn;\\nvarying float vSee;\\nfloat seeK=1.0;\\n'.replace(")
r("""+LEAF_CUT+sh.fragmentShader
      .replace('#include <lights_fragment_begin>'""","""+LEAF_CUT+SEE_WAY+sh.fragmentShader
      .replace('#include <lights_fragment_begin>'""")
r("""+(ghost?'{ float dq=fract(52.9829189*fract(dot(gl_FragCoord.xy+uFrame*5.588238,vec2(0.06711056,0.00583715)))); if(dq>opacity) discard; }\\n':''))""",
  """+(ghost?'seeK=mix(0.34,1.0,smoothstep(0.6,1.0,vSee));\\n':'if(uSeeW>0.0&&vFl.w>0.2&&(isLeaf()||vFl.x>16.5)&&seeLeaf(vClayP,vFl.w>0.93?1.9:1.0)+(vnz(vClayP.xz*1.9+vClayP.y*1.3)-0.5)*0.4<1.0) discard;\\n'))""")
r(" sOn=1.0; diffuseColor=vec4(sqrt(max(al,0.0)),1.0); }`)\n    ; };\n  m.customProgramCacheKey=()=>'flora'"," sOn=1.0; diffuseColor=vec4(sqrt(max(al,0.0)),seeK); }`)\n    ; };\n  m.customProgramCacheKey=()=>'flora'")
r("const SEEW={value:0};","""// What stands in the way: the way is all that lies between the line from the camera (A) to you (B, at the chest) and the line of the dot in the middle of the
// picture, as far off as you are (C), and ends half a metre before you. seeLeaf: how near it a leaf hangs, seeTrunk: how near it a trunk stands (o its
// foot, a and b its scale across and up), under 1: in it. The same sum is done in updateFade, which lays the glass trunks
const SEE_WAY=`uniform float uSeeW; uniform vec3 uSeeA,uSeeB,uSeeC;
float seeLeaf(vec3 p,float r){ vec3 ab=uSeeB-uSeeA, w=p-uSeeA; float l=max(length(ab),0.01), t=clamp(dot(w,ab)/(l*l),0.0,max(1.0-0.5/l,0.0)); vec3 d=w-ab*t, S=(uSeeC-uSeeB)*t; return length(d-S*clamp(dot(d,S)/max(dot(S,S),1e-5),0.0,1.0))/(r*uSeeW); }
float seeTrunk(vec3 o,float a,float b){ vec2 ab=uSeeB.xz-uSeeA.xz, w=o.xz-uSeeA.xz; float l=max(length(ab),0.01), t=clamp(dot(w,ab)/(l*l),0.0,max(1.0-0.5/l,0.0)); vec2 d=w-ab*t, S=(uSeeC.xz-uSeeB.xz)*t; return max(length(d-S*clamp(dot(d,S)/max(dot(S,S),1e-5),0.0,1.0))/(0.25*a+0.8*uSeeW),(mix(uSeeA.y,uSeeB.y,t)-o.y)/(4.5*b)); }
`;
const SEEC={value:new THREE.Vector3()};
const SEEW={value:0};""")
# the old way: sixteen see-through copies, drawn as a screen of dots
cut("const ghostPool=[];\nfor(let i=0;i<16;i++){","const segTmp=new THREE.Vector3();","const faded=new Set(), unfade=o=>{ o.faded=null; };   // (edits215: nothing is taken out of the woods to be seen through any more)\n"+rd('aimlight.js')+"\n")
cut("const segTmp=new THREE.Vector3();\nfunction segDist(","function updateFade(dt){\n  if(!running||!player||BM.open) return;","")
upto("function updateFade(dt){\n  if(!running||!player||BM.open) return;","for(const g of ghostPool) if(g.obj){ g.mt.opacity=Math.max(0.35,g.mt.opacity-dt*4); g.mc.opacity=Math.max(0.16,g.mc.opacity-dt*4); }\n}\n","")
r("  mesh(ghostPool[0].mt); {","  inst(WGLS.mat).instanceColor=new THREE.InstancedBufferAttribute(new Float32Array([1,1,1]),3); {")
# two patterns of dots that stood still on the screen, so that the gathering (gather.js) could not even them out: a town's detail on its way in, a pane near the lens
r("if(uFade<0.999){ float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));","if(uFade<0.999){ float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy+uFrame*5.588238,vec2(0.06711056,0.00583715))));")
r("fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))>=wk) discard","fract(52.9829189*fract(dot(gl_FragCoord.xy+uFrame*5.588238,vec2(0.06711056,0.00583715))))>=wk) discard")
r("function cutShader(sh){\n  sh.uniforms.uCut=SEE.cut;","function cutShader(sh){\n  sh.uniforms.uFrame=TEXU.uFrame; sh.uniforms.uCut=SEE.cut;")
r("sh.fragmentShader='varying float vHid;\\nuniform float uCut;\\nuniform float uCutY;","sh.fragmentShader='varying float vHid;\\nuniform float uFrame;\\nuniform float uCut;\\nuniform float uCutY;")
# the fern's leaf
r("cut(a,512,13,o,0); cut(b,512,13,o,0,true);","cut(a,512,13,o,0); cut(b,512,13,o,0,true); fernLeaf(o,512,6);")

# ---- a felled tree and its stump ----
r("h.fell=!!fell; h.landed=false; }","h.fell=!!fell; h.landed=false; if(h.fell) fellStart(h); }")
r("HITS.splice(i,1); if(M) writeObj(o); continue; }","HITS.splice(i,1); if(h.q) fellEnd(h); else if(M) writeObj(o); continue; }")
r("    const bx=o.x, by=o.y-0.1, bz=o.z;\n    _hA.set(h.dz,0,-h.dx);","    if(h.fell&&fellDraw(h,ang,sc)) continue;\n    const bx=o.x, by=o.y-0.1, bz=o.z;\n    _hA.set(h.dz,0,-h.dx);")
r("// of leaves and chips. Done on the instance matrices for as long as it lasts; writeObj puts the object back after\n","// of leaves and chips. Done on the instance matrices for as long as it lasts; writeObj puts the object back after. (edits215: what falls is the tree\n// cut off above its stump, on its own: fellStart, fellDraw)\n")
cut("// ================= where a tree stood (edits190) =================","function getActions(){","// (where a tree stood: stumpTick, in aimlight.js)\n")

# ---- the light on what you look at ----
r("const postFinal=qmat({hiK:{value:0},hiO:{value:new THREE.Vector2(0.001,0.001)},hiS:{value:[new THREE.Vector4(-1,-1,-1,0),new THREE.Vector4(-1,-1,-1,0)]},hiM:{value:[new THREE.Matrix4(),new THREE.Matrix4()]},","const postFinal=qmat({hiK:{value:0},hiO:{value:new THREE.Vector2(0.001,0.001)},tHi:{value:null},")
r("uniform vec2 hiO; uniform vec4 hiS[2]; uniform mat4 hiM[2]; uniform sampler2D tColor,","uniform vec2 hiO; uniform sampler2D tHi,tColor,")
upto("// (edits187) how much of the thing you look at a dot of the picture is:","min((q.y+S.y)/w,S.w<0.0?e.y/w:e.y*20.0)))); } return m; }\n","// (edits215) tHi: where the thing you look at is seen (hiDraw). A thin rim of light where it ends against something farther off\nfloat hiR(vec2 o,float h,float z){ vec2 u=vUv+o; return texture2D(tHi,u).r<h*0.5&&lz(u)>z*1.02+0.12?1.0:0.0; }\n")
upto(" if(hiK>0.0){ float hm=hiAt(vUv);","c+=((c*0.36+vec3(0.0022,0.0018,0.0011))*hm+vec3(0.21,0.164,0.081)*hm*(1.0-n))*hiK; } }\n"," if(hiK>0.0){ float hm=texture2D(tHi,vUv).r; if(hm>0.0){ float z=lz(vUv); c+=((c*0.36+vec3(0.0022,0.0018,0.0011))*hm+vec3(0.21,0.164,0.081)*hm*max(max(hiR(vec2(hiO.x,0.0),hm,z),hiR(vec2(-hiO.x,0.0),hm,z)),max(hiR(vec2(0.0,hiO.y),hm,z),hiR(vec2(0.0,-hiO.y),hm,z))))*hiK; } }\n")
r("  POST.w=mk(W,H); {","  POST.w=mk(W,H); POST.hi=mk(W,H,THREE.UnsignedByteType,true); {")
r("  PU.value.set(PM[0],PM[5],camera.near,camera.far);\n","  PU.value.set(PM[0],PM[5],camera.near,camera.far); HIL.a=PM[8]; HIL.b=PM[9];\n")
cut("// ---- the glow in the picture (postFinal): where a dot","// ---- one menu for all the rest, on Tab","")
r("render(0.001); render(0.001); platesWarm();","hiWarm(); render(0.001); render(0.001); platesWarm();")

# ---- which thing is meant ----
cut("// the nearest of a thing's boxes the look meets:","// is a wall, or a shut door that is not the thing itself,","")
cut("// is a wall, or a shut door that is not the thing itself,","// a soldier or the ruler of a land, looked at,","")
cut("function aimPick(){ let on=null, t=1e9,","// ---- a word or two for each, and its price ----","// (which of them is meant: aimPick, in aimlight.js)\n\n")
r("  let b=AIM.on&&typeof AIM.on!=='string'?aimBoxes(AIM.on).filter(b=>!b.big):null, on=AIM.on; if(!b||!b.length){ on=AIM.hitO||null; b=on?aimHand(on,AIM.hitK):null; if(!b) on=null; }",
  "  let on=typeof AIM.on==='string'?null:AIM.on, b=on?(aimBoxes(on)||[]).filter(b=>!b.big):null; if(!on){ on=AIM.hitO||null; b=on?aimHand(on,AIM.hitK):null; } if(!b||!b.length) on=b=null;   // (never one thing lit and another meant)")
r("function pickTarget(){\n","function pickTarget(){ if(!AIM.near) return aimStrike();   // (edits215)\n")
r("    if(t){\n      let name='',hp=null;","    if(t&&aimNamed(t)){\n      let name='',hp=null;")

# ---- a tree house: from the wheel, not at every oak ----
upto("  // a giant tree with no house in it yet: raise one (on whichever action key is free)\n","ok:hasCost(TH_COST),run:()=>raiseTreeHouse(gt)}); } }\n","")
r("  {id:'woodstore',name:'Fuel Store',","  {id:'treehouse',name:'Tree house',cost:TH_COST,desc:'A platform in a giant tree, with stairs, a bed, a chest of your own and a bench. Stand at the giant.'},\n  {id:'woodstore',name:'Fuel Store',")
r("const TH_COST={wood:40};\n","")
r("const BUILD=[\n","const TH_COST={wood:40};\nconst BUILD=[\n")
r("['Home',['hut','roost']]","['Home',['hut','treehouse','roost']]")
r("function placementSpot(id){\n","function placementSpot(id){ if(id==='treehouse') return treeSpot();\n")
r("  const b=ALLB.find(b=>b.id===id);\n  pay(p.cost); addXp('building',3);","  if(p.tree){ raiseTreeHouse(p.tree); addXp('building',3); tally('build_'+id); sfx('build'); player.build=null; buildHotbar(); return; }\n  const b=ALLB.find(b=>b.id===id);\n  pay(p.cost); addXp('building',3);")
r("for(const k in ghostPlace){ ghostPlace[k].visible=false; scene.add(ghostPlace[k]); }","{ const B=(x,y,z,w,h,d)=>({g:new THREE.BoxGeometry(w,h,d),m:T(x,y,z),c:'#ffffff'}), A=4.6; ghostPlace.treehouse=new THREE.Mesh(merge([B(0,0,0,2*A,0.3,2*A),B(-A+1.5,1.4,-A+1.5,3,2.4,3),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z])=>B(x*(A-0.25),-5,z*(A-0.25),0.3,10,0.3))]),ghostMat); }\nfor(const k in ghostPlace){ ghostPlace[k].visible=false; scene.add(ghostPlace[k]); }")
r("Object.assign(ICONS,{\n  roost:","Object.assign(ICONS,{\n  treehouse:'<svg viewBox=\"0 0 32 32\"><path d=\"M14 31l1-13h3l1 13z\" fill=\"#7a5236\"/><circle cx=\"16\" cy=\"8\" r=\"7\" fill=\"#4f7d3d\"/><circle cx=\"9\" cy=\"12\" r=\"5\" fill=\"#5a8a45\"/><circle cx=\"23\" cy=\"12\" r=\"5\" fill=\"#466f37\"/><path d=\"M10 13l5-4 5 4v6H10z\" fill=\"#b98b54\"/><rect x=\"13.500\" y=\"14.500\" width=\"3\" height=\"4.500\" fill=\"#4a3524\"/><rect x=\"6\" y=\"19\" width=\"20\" height=\"2\" fill=\"#8a5a32\"/></svg>',\n  roost:")

# ---- a beast's box fits its figure: turned as it is drawn (it turns with a lag), the head before the middle, a deer taller, a cow lower than its breadth told (measured on the drawn models: how far forward, how high, half its width, half its length) ----
r("  const A=FAUNA[m.kind]; if(m.kind==='horse'||m.kind==='mule') return aimB(m.x,m.z,m.y+0.05,m.y+1.95,0.42,1.3,f,{soft:0.55}); if(A) return aimB(m.x,m.z,m.y+0.02,m.y+Math.max(0.35,A.r*2.5),Math.max(0.18,A.r*0.62),Math.max(0.25,A.r*1.7),f,{soft:Math.max(0.05,A.r*0.6)});",
  "  const A=FAUNA[m.kind], q=AIM_MOB[m.kind], F=m.rig&&m.rig.g?m.rig.g.rotation.y:f; if(q) return aimB(m.x+Math.sin(F)*q[0],m.z+Math.cos(F)*q[0],m.y-0.02,m.y+q[1],q[2],q[3],F,{soft:q[4]}); if(A) return aimB(m.x,m.z,m.y+0.02,m.y+Math.max(0.35,A.r*2.5),Math.max(0.18,A.r*0.62),Math.max(0.25,A.r*1.7),F,{soft:Math.max(0.05,A.r*0.6)});")
r("function aimMob(m){","const AIM_MOB={horse:[0.17,1.95,0.46,1.46,0.55],mule:[0.17,1.95,0.46,1.46,0.55],deer:[0.24,1.9,0.34,1.03,0.33],cow:[0.36,1.7,0.5,1.48,0.48]};\nfunction aimMob(m){")
