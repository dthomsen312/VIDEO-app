# edits136: the bakery (#80, the realm ladder's second rung of food; the owner, 20 December: "I want somebody to be able
# to build a school a bakery, if they have some grain"). A work building (bakery: 30 wood, 15 stone and 10 grain, one
# baker): a bakehouse with a brick oven against its back wall and its flue up through the roof. The baker bakes your flour
# into as much bread (2 flour, 3 days of food, into 2 loaves, 6); with no flour, grinds grain by hand into half as much
# (2 grain into a loaf): so a farm's grain feeds half as many again through a bakery, and three times as many through a
# mill and a bakery. The oven is a fire you can bake at (an 'oven' station), and its chimney smokes while the baker bakes
# (the town smoke, `SMOKE`, takes a working bakery's plume, `s.plume`, `plumeLit`). The farmhouse (edits135) and the
# bakery get their pictures in the list of works (`ICONS`).

# ---- the tables
r("pasture:{name:'Farmhouse',hp:220},", "pasture:{name:'Farmhouse',hp:220},bakery:{name:'Bakery',hp:200},")
r("pasture:[20,27],", "pasture:[20,27],bakery:[9,7],")
r("'farm','pasture','icecut','kiln'", "'farm','pasture','bakery','icecut','kiln'")
r("""  {id:'pasture',name:'Farmhouse',cost:{wood:40},slots:1,desc:'A paddock for animals you lead home. Two of a kind breed.'},""",
  """  {id:'pasture',name:'Farmhouse',cost:{wood:40},slots:1,desc:'A paddock for animals you lead home. Two of a kind breed.'},
  {id:'bakery',name:'Bakery',cost:{wood:30,stone:15,grain:10},slots:1,desc:'Bakes flour into bread. Without flour, grinds grain by hand for half as much.'},""")
# their pictures in the list of works
r("""  farm:'<svg viewBox="0 0 32 32"><rect x="3" y="22" width="26" height="6" fill="#6e5136"/>""",
  """  pasture:'<svg viewBox="0 0 32 32"><path d="M5 17l8-7 8 7v8H5z" fill="#d8c8a8"/><path d="M3 18l10-9 10 9" fill="none" stroke="#7a5236" stroke-width="2.4" stroke-linejoin="round"/><rect x="11" y="19" width="4" height="6" fill="#5a4434"/><g stroke="#8a6744" stroke-width="1.8" stroke-linecap="round"><path d="M2 24h28M2 28.5h28M4 22.5v7.5M11 22.5v7.5M18 22.5v7.5M25 22.5v7.5"/></g><ellipse cx="25.5" cy="18.5" rx="3.8" ry="2.7" fill="#efeadf"/><circle cx="28.8" cy="17.6" r="1.4" fill="#3a3430"/></svg>',
  bakery:'<svg viewBox="0 0 32 32"><path d="M3 27c0-9 5.5-14 12-14s12 5 12 14z" fill="#a8553e"/><rect x="18" y="3" width="4" height="12" fill="#8a4430"/><path d="M10 27v-4.5a5 5 0 0 1 10 0V27" fill="#2a1a14"/><path d="M12 27c.5-2.5 1.7-3.5 3-3.5s2.5 1 3 3.5z" fill="#ff9a40"/><ellipse cx="25" cy="27.5" rx="6" ry="3" fill="#c98a4a"/><path d="M22 26.5l1.5 1.5M25 26l1.5 1.5" stroke="#8a5a2e" stroke-width="1.1" stroke-linecap="round"/></svg>',
  farm:'<svg viewBox="0 0 32 32"><rect x="3" y="22" width="26" height="6" fill="#6e5136"/>""")

# ---- the oven: a station, a fire to bake at, named over it
r("saw:'saw bench'};", "saw:'saw bench',oven:'oven'};")
r("s.kind==='furnace'||s.kind==='hearth'||s.craft==='loom'", "s.kind==='furnace'||s.kind==='hearth'||s.kind==='oven'||s.craft==='loom'")
r(".some(s=>s.kind==='furnace'||s.kind==='hearth'); }", ".some(s=>s.kind==='furnace'||s.kind==='hearth'||s.kind==='oven'); }")

# ---- the baker's day
r("    case 'pasture': {", """    case 'bakery':   // (edits136) flour baked into as much bread; with none, grain ground by hand into half as much
      if(has({flour:2})){ batch({flour:2},{bread:2},reps); s.status='Baking'; }
      else if(has({grain:2})){ batch({grain:2},{bread:1},reps); s.status='Grinding grain by hand'; }
      else s.status='Waiting for flour or grain';
      break;
    case 'pasture': {""")

# ---- the bakehouse
r("  else if(t==='school'){", r"""  else if(t==='bakery'){   // (edits136) a brick oven against the back wall, its flue up through the roof; a table of loaves
    bbRoom(b,5.6,4.6,2.9,'#d2c3a5',{roof:'#8a4a32',beams:'#5a4434'});
    const ox=-1.25, oz=-1.3, brick=()=>{ b.P[b.P.length-1].surf=1; };   // (laid courses: by its colour it would be painted as boards, as tiles it read as a roof)
    b.put(B,ox,0.42,oz,2.1,0.7,1.7,0,'#8f8a80');
    b.put(CGEO.ball,ox,0.77,oz,1.0,0.78,0.82,0,'#a8553e'); brick();
    b.put(B,ox,1.02,oz+0.8,0.62,0.44,0.12,0,'#2a1a14'); b.put(B,ox,1.28,oz+0.83,0.8,0.08,0.16,0,'#8a4430'); brick();
    b.put(B,ox,3.6,oz+0.25,0.5,4.6,0.5,0,'#8a4430'); brick(); b.put(B,ox,5.95,oz+0.25,0.62,0.1,0.62,0,'#6e3a2a'); brick();
    b.col(ox,oz,1.05,0.85); b.station('oven',ox,oz+1.35);
    bbTable(b,1.2,-1.1,0); for(let i=0;i<4;i++) b.put(CGEO.ball,0.75+i*0.3,0.93,-0.92,0.15,0.08,0.11,0.3*i,'#c08a4a');
    for(const [x,z] of [[2.1,0.85],[2.15,1.5]]) b.put(CGEO.ball,x,0.34,z,0.32,0.36,0.3,0,'#e6dcc6');
    bbLogs(b,3.65,-0.6,5,Math.PI/2);
    const f=new THREE.Mesh(G.flame,FLAME.outer); f.position.set(ox,0.88,oz+0.8); f.scale.set(0.28,0.24,0.28); g.add(f); s.flames=[f];
    s.inner={hx:2.6,hz:2.1};
    const cp=rotL(s.x,s.z,ry,ox,oz+0.25); s.plume={x:cp[0],y:groundAt(s.x,s.z)+6.0,z:cp[1],s:((s.id||1)*0.618)%1,h:null};
  }
  else if(t==='school'){""")

# ---- its smoke: a working bakery's chimney among the town plumes in sight
r("function smokePick(cx,cz,inH){ const S=SMOKE, L=[];",
  "const plumeLit=s=>s.status===undefined||/^(Baking|Grinding)/.test(s.status);   // (edits136) another's, whose day this page does not keep, smokes\nfunction smokePick(cx,cz,inH){ const S=SMOKE, L=[];")
r("  if(L.length>S.MAXS){ L.sort((a,b)=>a[0]-b[0]); L.length=S.MAXS; }",
  "  for(const st of structs){ const p=st.plume; if(!p||!plumeLit(st)) continue; const d=Math.hypot(p.x-cx,p.z-cz); if(d<S.RANGE) L.push([d,p]); }   // (edits136)\n  if(L.length>S.MAXS){ L.sort((a,b)=>a[0]-b[0]); L.length=S.MAXS; }")

# ---- (a fix for every building) the grass under a building raised near you goes at once: the meadow round you was laid
# before it stood, and grew through its floor until the meadow's slow round (40 of its cells a frame, ten seconds or more
# for all of them) came to it
r("  s.roofs=null; s.inner=null; s.cols=null;", "  s.roofs=null; s.inner=null; s.cols=null;\n  if(BSIZE[s.type]&&player&&Math.hypot(s.x-player.x,s.z-player.z)<160) mdwRedo(s.x,s.z,footR(s.type)+1);   // (edits136)")
