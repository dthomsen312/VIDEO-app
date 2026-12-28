# (28 Dec) The owner, of who defends a town: "I also want all the soldiers to wear, and only the soldiers of these places to wear, the helmet with the color of
# the land that they're defending. So if someone's attacking, they can also see the color of these people's helmets and roughly sort out how many people there
# are in the garrison by looking at them visually. It's a good way to distinguish the citizens from the army/ garrison."

# 1. The colour a land is known by, as its cloth is dyed and its helms are painted: the map's colour, deeper (the sun pales it). Outlaws and men of no land have none.
# (A realm founded in play could come out with no helm at all: half of all names gave a place before the list's beginning.)
r("function styleOf(fid){","""const LANDC=new Map();
function landTone(c){ let t=LANDC.get(c); if(!t){ const C=new THREE.Color(c), h={}; C.getHSL(h); const d=h.h*360, g=smooth(60,100,d)*(1-smooth(185,215,d)); C.setHSL(h.h+0.03*g*(1-smooth(165,195,d)),h.s<0.08?h.s:Math.min(0.82+0.08*g,h.s*1.04+0.02+0.2*g),clamp(h.l*0.66,0.2,0.38)*(1-0.08*g)); LANDC.set(c,t='#'+C.getHexString()); } return t; }
const landOf=fid=>{ const F=facById[fid]; return F&&!F.outlaw&&F.color?landTone(F.color):null; };
function styleOf(fid){""")
r("helm:['spike','plume','gilt','leather'][(h>>3)%4],dress:['robe','coat','tunic'][(h>>6)%3]};","helm:['spike','plume','gilt','leather'][(h>>>3)%4],dress:['robe','coat','tunic'][(h>>>6)%3]};")
r("function soldierLook(fid,elite){ const S=styleOf(fid); return {tunic:S.b,","function soldierLook(fid,elite){ const S=styleOf(fid), F=facById[fid]; if(F&&F.outlaw) return {tunic:'#3a3029',sleeve:'#3a3029',legs:'#2b2621',tabard:'#4a3e34',trim:'#6b5a45',belt:'#5a4632',hood:true};   // (no land's helm: a hood)\n  return {land:landOf(fid),rich:!!elite,tunic:S.b,")

# 2. The helm itself: its plates painted in that colour (or its leather dyed), band, ribs and guards of bare steel; a leader's of gilt
r("function armHelm(st,pl,low){ const K=HELM_K[st]||HELM_K.plain, A=0.0995,","function armHelm(st,pl,low,land,rich){ const K0=HELM_K[st]||HELM_K.plain, K=land?Object.assign({},K0,{c:land,b:rich?ARM_C.gold:K0.b}):K0, A=0.0995,")
r("n=low?8:26, S=K.soft?0:0.3;","n=low?8:26, S=K.soft?(land?0.22:0):land?0.24:0.3;")
r("P.push([armLoft(F.map(f=>ringF(f)).concat([ringF(Math.PI/2-0.001)]),{cap:2}),K.c,S]);","{ const D=F.map(f=>ringF(f)).concat([ringF(land?Math.PI/2:Math.PI/2-0.001)]); P.push([armLoft(D,land?{cap:0,uv:(j,i)=>{ const p=D[j][i%n]; return [p[0]*100,p[2]*100]; }}:{cap:2}),K.c,S]); }   // (the paint's place on it in centimetres from the crown)")
r("{loop:true,hard:true}),K.b,S]);\n","{loop:true,hard:true}),K.b,K.soft?0:0.3]);\n")
r("t?[0,0,1]:[-1,0,0],{hard:true}),K.b,S]);","t?[0,0,1]:[-1,0,0],{hard:true}),K.b,K.soft?0:0.3]);")
r("[0,1,0]),K.soft?ARM_C.iron:K.c,0.3]); }\n  if(K.spike)","[0,1,0]),K.soft?ARM_C.iron:land?'#9da1a7':K.c,0.3]); }\n  if(K.spike)")
r("P.push([armLoft(R,{open:true,two:true,flip:s>0}),st==='gilt'?K.b:K.c,S]); }","const G=st==='gilt'; P.push([armLoft(R,{open:true,two:true,flip:s>0,uv:land&&!G?(j,i)=>[3+I[i%I.length]*4,3+J[j]*5]:undefined}),G?K.b:K.c,G?0.3:S]); }")
r("""function pplHelmGeo(st,pl,low){ if(st!=='plume') pl=''; const key=st+'|'+pl+(low?'|low':''); let g=PPL_HELM.get(key); if(g) return g;
  g=armMerge(armHelm(st,pl||'#8a8a86',low)); PPL_HELM.set(key,g); if(!low) g.userData.low=()=>pplHelmGeo(st,pl,true); return g; }""",
"""function pplHelmGeo(st,pl,low,land,rich){ if(st!=='plume') pl=''; const key=st+'|'+pl+'|'+(land||'')+(rich?'|r':'')+(low?'|low':''); let g=PPL_HELM.get(key); if(g) return g;
  g=armMerge(armHelm(st,pl||'#8a8a86',low,land,rich)); PPL_HELM.set(key,g); if(!low) g.userData.low=()=>pplHelmGeo(st,pl,true,land,rich); return g; }""")
r("add('head',pplHelmGeo(K.helm===true?'plain':K.helm,K.plume||'#8a8a86')).quaternion.copy(SKULL_Q);","add('head',pplHelmGeo(K.helm===true?'plain':K.helm,K.plume||'#8a8a86',false,K.land,K.rich)).quaternion.copy(SKULL_Q);")
r("if(S.helm==='plume') pplHelmGeo('plume',S.a).userData.low(); } }","for(const e of [false,true]) pplHelmGeo(S.helm,S.a,false,landOf(f.id),e).userData.low(); } }")

# 3. Oil paint on hand-beaten steel, as the light finds it: shallow dents, brushed unevenly, dull, rubbed thin in places, dirty towards the band and the ribs, and
# knocked off to the steel there most of all (all of it fades out where it would be finer than the picture)
r("function metalShader(sh){","""const PAINT_GLSL=`if(vSurf<0.27){ vec2 pu=vCut; float pf=max(length(fwidth(pu)),0.001), pr=length(pu), pn=vnz(pu*1.15+3.0)*0.6+vnz(pu*3.1+7.3)*0.4, rib=1.0-smoothstep(0.7,2.4,min(abs(pu.x),abs(pu.y))), pe=max(smoothstep(7.6,11.2,pr),rib*0.8);
 float chip=smoothstep(0.0,0.05+pf*0.12,pn-mix(0.83,0.60,pe))*(1.0-smoothstep(0.5,1.6,pf)), thin=smoothstep(0.42,0.85,vnz(pu*0.4+11.0));
 vec3 pc=diffuseColor.rgb*(0.76+0.34*vnz(pu*vec2(0.45,1.5)+1.7)); pc=mix(pc,vec3(dot(pc,vec3(0.3,0.59,0.11)))*vec3(1.06,1.0,0.94),0.04+0.16*thin); pc*=1.0-0.36*pe*(0.55+0.45*vnz(pu*2.1+20.0));
 // (dyed leather: creased, rubbed to the hide, no steel under it)
 if(vSurf<0.23){ chip=0.0; float q1=abs(vnz(pu*0.75+2.0)-0.5), q2=abs(vnz(pu*1.9+8.0)-0.5), kr=max(1.0-smoothstep(0.0,0.05+pf*0.2,q1),0.6*(1.0-smoothstep(0.0,0.06+pf*0.4,q2)))*(1.0-smoothstep(0.6,1.8,pf)); pc*=1.0-0.36*kr; pc=mix(pc,vec3(0.36,0.25,0.16),0.34*pe*smoothstep(0.35,0.7,pn)+0.2*thin); }
 // (from afar only its colour counts: clean and a little brighter)
 pc=mix(pc,diffuseColor.rgb*1.4,smoothstep(25.0,90.0,length(vViewPosition)));
 mtPaint=1.0-chip; diffuseColor.rgb=mix(pc,vec3(0.40,0.385,0.37)*(0.8+0.4*pn),chip); sRough=mix(0.42,0.66-0.1*thin,mtPaint); sSpec=mix(1.0,0.045,mtPaint);
 // beaten by hand: shallow dents the width of a thumb
 { float h=(0.0011*vnz(pu*0.62+5.0)+0.00035*vnz(pu*1.9)-0.0002*chip)*(1.0-smoothstep(0.5,1.5,pf)); vec3 qx=dFdx(vClayP), qy=dFdy(vClayP), qn=normalize(vClayN), r1=cross(qy,qn), r2=cross(qn,qx); float dt=dot(qx,r1); sWN=normalize(abs(dt)*qn-sign(dt)*(dFdx(h)*r1+dFdy(h)*r2)); sOn=1.0; } }
`;
function metalShader(sh){ sh.fragmentShader='float mtPaint=0.0;\\n'+sh.fragmentShader; """)
r("clayWeather(diffuseColor.rgb);','if(vSurf>0.2&&vSurf<0.45){ sRough=0.36; sSpec=1.0; ","clayWeather(diffuseColor.rgb);','if(vSurf>0.2&&vSurf<0.45){ sRough=0.36; sSpec=1.0; '+PAINT_GLSL+'")
r("const METAL_GLSL=`if(vSurf>0.2&&vSurf<0.45){ vec3 mN=","const METAL_GLSL=`if(vSurf>0.2&&vSurf<0.45){ vec3 mP=outgoingLight, mN=")
r("reflectedLight.indirectDiffuse*mix(0.2,0.6,mail); }\n`","reflectedLight.indirectDiffuse*mix(0.2,0.6,mail);\n outgoingLight=mix(outgoingLight,mP+sky*(open*0.16*pow(1.0-nv,4.0)+diffuseColor.rgb*0.6*smoothstep(25.0,90.0,length(vViewPosition))),mtPaint); }\n`")

# 4. The simplest figures and those drawn without the crowd: the same colour. Won over, a soldier takes the new land's
r("const hs=o.helm===true?'plain':o.helm, dome=(c,sl)=>{ B.add(","const hs=o.helm===true?'plain':o.helm, dome=(c,sl)=>{ c=o.land||c; B.add(")
r("far={body:o.tabard||o.robe||o.tunic||tunic,skin:sk,top:o.helm?({gilt:","far={body:o.tabard||o.robe||o.tunic||tunic,skin:sk,top:o.helm?o.land||({gilt:")
r("helm:key==='soldier_m'&&o.helm?(o.helm===true?'plain':o.helm):null,","helm:key==='soldier_m'&&o.helm?(o.helm===true?'plain':o.helm):null,land:o.land||null,")
r("F.top=L.helm?PPL_HELM_C[L.helm]||PPL_HELM_C.plain:","F.top=L.helm?L.land||PPL_HELM_C[L.helm]||PPL_HELM_C.plain:")
r("  if(R&&R.pl){ const L=R.pl, o=(L.coat=pplCoat(L,fid),pplClay({},L));","  if(R&&R.pl){ const L=R.pl; if(L.helm&&S.helm){ L.helm=S.helm; L.land=landOf(fid); if(R.look){ R.look.helm=S.helm; R.look.land=L.land; } rigColor(R,'helm',L.land); }\n    const o=(L.coat=pplCoat(L,fid),pplClay({},L));")

# 5. An outlaw's hood; from twenty-five metres on a helm is drawn a little large (two thirds as wide again at ninety, where it is a few dots), so that its colour can still be told
r("rig=pplRig('soldier',fid,Object.assign(soldierLook(fid,el),","const LK=soldierLook(fid,el); if(LK.hood) parts.push({bone:'head',g:citizenGeo().hood,c:el?'#5a2f26':'#40362d',m:new THREE.Matrix4().makeRotationFromQuaternion(SKULL_Q)});\n    rig=pplRig('soldier',fid,Object.assign(LK,")
r("      let x=q.x, lo=q.lo; if(q.bow){","      if(L.helm&&q.bone==='head'){ const k=1+0.66*smooth(25,90,Math.hypot(p.x-camera.position.x,p.z-camera.position.z)); if(k>1.01){ const e=_cwX.identity().elements; e[0]=e[5]=e[10]=k; e[13]=0.16*(1-k); _cwT.multiply(_cwX); } }\n      let x=q.x, lo=q.lo; if(q.bow){")

# 6. The same colour on the flags and the cloths that hang from the walls
r("const F=facById[s.fac]; if(!F) continue; flagCol.set(F.color);","const F=facById[s.fac]; if(!F) continue; flagCol.set(landTone(F.color));")
r("const F=facById[c.t.fac]; if(!F) continue; flagCol.set(F.color);","const F=facById[c.t.fac]; if(!F) continue; flagCol.set(landTone(F.color));")
r("flagCol.set(m.col); for(const f of m.fl)","flagCol.set(landTone(m.col)); for(const f of m.fl)")
r("d?dc:fc)","d?dc:landTone(fc))",3)

# 7. What a garrison shows: all of a small one, of a greater one some two in five of those over eighteen; by the gates, on the towers, in the castle's court and at
# the corners of the streets, in such an order that however many there are they are spread over the whole town. (It was twenty-two at any walled town, eighteen of
# them at the gates and four side by side on the wall of an empire's hundred and two towers.) One who falls is stepped in for behind your back or farther off than
# can be told, never out of the air before your eyes: in the place that stands empty, or on a side you are not at. They are there, and drawn, from as far as they
# can be told: 170 m; the townsfolk as before
r("function garrisonTick(){","""const garrShow=g=>{ g=Math.ceil(g||0); return g<=18?Math.max(0,g):Math.round(18+(g-18)*0.42); };
function garrPosts(c){
  const key=c.guardPosts.length+'|'+c.wtowers.length+'|'+c.nodes.length+'|'+(c.court?1:0); if(c._gp&&c._gp.key===key) return c._gp.L;
  // (one here, the next a good third of the way round, and so on: any number of the first of them are well apart)
  const round=L=>{ const A=L.map(p=>[p,Math.atan2(p.x-c.x,p.z-c.z)]).sort((u,v)=>u[1]-v[1]).map(q=>q[0]), n=A.length, used=new Uint8Array(n), o=[]; for(let k=0;k<n;k++){ let i=Math.floor((k*0.6180339887%1)*n); while(used[i]) i=(i+1)%n; used[i]=1; o.push(A[i]); } return o; };
  const gate=round(c.guardPosts).map(g=>({x:g.x,z:g.z,face:g.face})), court=[], street=[];
  const tower=round(c.wtowers).map((w,i)=>{ if(w.top===undefined){ const L=Math.hypot(w.x-c.x,w.z-c.z)||1, k=Math.min(0.9,w.r*0.45); return {x:w.x+(w.x-c.x)/L*k,z:w.z+(w.z-c.z)/L*k,perch:w.y+w.h+0.15,face:Math.atan2(w.x-c.x,w.z-c.z)}; }
    // (close up to the breastwork, before a gap between two merlons: from the middle of the deck the merlons hid them)
    const q=w.r-0.44, lx=(i%2?1:-1)*0.8, lz=Math.sqrt(q*q-0.64), cs=Math.cos(w.ry||0), sn=Math.sin(w.ry||0); return {x:w.x+cs*lx+sn*lz,z:w.z-sn*lx+cs*lz,perch:w.top+(w.corner?0.01:2.95),face:Math.atan2(sn,cs)}; });
  if(c.court) for(let i=0;i<4;i++) court.push({x:c.court.x+(i-1.5)*2.2,z:c.court.z+2.5});
  // beside the street where it bends or meets another, each as far from the rest as may be
  { const C=[]; for(const n of c.nodes){ if(!n.adj||!n.adj.length) continue; const o=c.nodes[n.adj[0][0]], dx=o.x-n.x, dz=o.z-n.z, l=Math.hypot(dx,dz)||1; for(const s of [1,-1]){ const x=n.x-dz/l*1.35*s, z=n.z+dx/l*1.35*s; if(!colsHit(x,z,0.5)&&groundAt(x,z)>0.4){ C.push({x,z,face:Math.atan2(dz*s,-dx*s),d:1e9}); break; } } }
    const near=p=>{ for(const q of C) q.d=Math.min(q.d,Math.hypot(q.x-p.x,q.z-p.z)); }; gate.forEach(near); court.forEach(near); for(let k=0;k<(tower.length?10:18);k++){ let b=null; for(const q of C) if(!b||q.d>b.d) b=q; if(!b||b.d<3) break; street.push({x:b.x,z:b.z,face:b.face}); near(b); } }
  const S=[[gate,1],[tower,2],[court,0.4],[street,tower.length?0.45:1]].filter(q=>q[0].length), n=S.map(()=>0), L=[]; let W=0; for(const q of S) W+=q[1];
  for(;;){ let b=-1, bv=-1e9; for(let i=0;i<S.length;i++){ if(n[i]>=S[i][0].length) continue; const v=(L.length+1)*S[i][1]/W-n[i]; if(v>bv){ bv=v; b=i; } } if(b<0) break; L.push(S[b][0][n[b]++]); }
  c._gp={key,L}; return L; }
// where someone looks on, so that nobody may come out of the air there
function lookedAt(x,z){ const n=nearestHuman(x,z); if(n.d<28||(n.h!==player&&n.d<70)) return true; const e=camera.matrixWorld.elements, dx=x-camera.position.x, dz=z-camera.position.z, L=Math.hypot(dx,dz); return L<120&&-(dx*e[8]+dz*e[10])>0.5*L*Math.hypot(e[8],e[10]); }
function garrisonTick(){""")
r("const near=nearestHuman(c.x,c.z).d<c.R+130||SIEGE_SEEN.has(t.id);","const near=nearestHuman(c.x,c.z).d<c.R+(c.garr?190:170)||SIEGE_SEEN.has(t.id);")
cut("    c.garr=(c.garr||[]).filter(m=>!m.dead&&m.fac===F.id);\n    const want=Math.min(Math.ceil(F.garrison||0),c.K.wallH?22:12);","  // fires outside cities: their guards keep the gateways","""    if(!c.garr) c.gFill=true;
    c.garr=(c.garr||[]).filter(m=>!m.dead&&m.fac===F.id);
    const posts=garrPosts(c), want=Math.min(garrShow(F.garrison),posts.length);
    thinShown(c.garr,want);   // (edits134)
    if(c.garr.length>=want){ c.gFill=false; continue; }
    const held=new Set(c.garr.map(m=>m.gi));
    while(c.garr.length<want){
      let i=-1; if(c.gFill){ i=0; while(held.has(i)) i++; }
      else { let bd=1e9; for(let k=0;k<posts.length;k++){ if(held.has(k)) continue; const q=posts[k], d=nearestHuman(q.x,q.z).d+(k<want?0:400); if(d<bd&&!lookedAt(q.x,q.z)){ bd=d; i=k; } } if(i<0) break; }
      if(!appearOk()){ APPEAR.garr=true; break; } const tA=performance.now();   // (edits94)
      const p=posts[i], m=spawnUnit('soldier',F.id,p.x,p.z,'garrison',{post:Object.assign({},p),archer:p.perch!==undefined,traffic:true,garrOf:c.t.id,gi:i});
      if(p.perch!==undefined) m.perch=p.perch; held.add(i);
      giveWound(c,m); c.garr.push(m); appearMade(tA);
    }
  }
""")
r("const want=Math.min(Math.ceil(t.guard),8);","const want=Math.min(Math.ceil(t.guard),14);")
r("const d=Math.abs(m.x-player.x)+Math.abs(m.z-player.z), vis=(!m.hidden||!!m.pose)&&d<(m.kind==='citizen'||m.kind==='villager'?80:130);","const ex=m.x-player.x, ez=m.z-player.z, vis=(!m.hidden||!!m.pose)&&(m.kind==='citizen'||m.kind==='villager'?Math.abs(ex)+Math.abs(ez)<80:ex*ex+ez*ez<28900);")
r("const near=far.some(v=>Math.abs(v.x-m.x)+Math.abs(v.z-m.z)<170);","const near=far.some(v=>m.kind==='soldier'||m.kind==='king'?Math.hypot(v.x-m.x,v.z-m.z)<185:Math.abs(v.x-m.x)+Math.abs(v.z-m.z)<170);")

# 8. Their leather coats are one brown: the artist's picture of it was pressed so small that it fell apart into brown and olive patches (art-tools/crowd/coat.py)
_i=pack.index('"soldier_m":{"skel"'); _a=pack.index('"tex":["data:image/jpeg;base64,',_i)+len('"tex":["data:image/jpeg;base64,'); pack=pack[:_a]+rd('soldiercoat.txt').strip()+pack[pack.index('"',_a):]
r("body:{coat:[0.987,'#564a33'],skin:[0.013,'#b27d5e']},head:{coat:[0.394,'#443820']","body:{coat:[0.987,'#5c4e38'],skin:[0.013,'#b27d5e']},head:{coat:[0.394,'#493b23']")

# 9. A soldier on his way over a wall by a ladder: jostled past its foot he went in under it and pushed at the wall from there for two minutes (more archers on
# the walls send your men running along them, and back to the ladder from the side). He starts only from straight before it, and goes back out to its foot
r("    const E=R.from>0?L.A:L.B; if(Math.hypot(E[0]-m.x,E[1]-m.z)>0.7) return E;",
  "    const E=R.from>0?L.A:L.B; if(Math.hypot(E[0]-m.x,E[1]-m.z)>0.7||Math.abs((m.x-L.W[0])*L.t[0]+(m.z-L.W[1])*L.t[1])>0.35) return E;")
r("  const X=R.from>0?L.B:L.A; if(Math.hypot(X[0]-m.x,X[1]-m.z)<0.6){ m.ladR=null; return null; }",
  """  if(!m.onLad){ const u=((m.x-L.W[0])*L.n[0]+(m.z-L.W[1])*L.n[1])*R.from, a=R.from>0?L.segs[0].u0:-L.segs[L.segs.length-1].u1; if(u>0&&u<a-0.25){ if(m.y>L.T-1) return L.at(u*R.from,0); R.st=0; return R.from>0?L.A:L.B; } }   // (edits166) (on the wall's top: back onto the ladder's own line)
  const X=R.from>0?L.B:L.A; if(Math.hypot(X[0]-m.x,X[1]-m.z)<0.6){ m.ladR=null; return null; }""")
