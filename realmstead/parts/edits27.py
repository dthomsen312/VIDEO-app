# edits27: homes that differ (the owner, 19 December: "I want different types of houses. They shouldn't all be the exact
# same, with different things around them"). Every world: their limewash in colours, a lantern by the door of about a
# third of them. A new world (version 26): things by their walls, a woodpile, a water butt, a bench by the door, barrels.

# ---- limewash in colours (looks only). A tint mixed 0.4 into the walls' beige left nine homes in ten one beige.
r("""const HOME_TINT=['#f4ecdc','#ead6aa','#ece0c8','#ddd4c4','#efd9b8'];""","""const HOME_TINT=['#f4ecdc','#ead6aa','#ece0c8','#ddd4c4','#efd9b8'];
// (edits27) limewash came in colours: a home is white, cream, ochre, pink or a pale sage, each washed strongly enough to
// tell from the others. [colour, how much of it over the walls' own, the share of homes]
const HOME_WASH=[['#f8f3e9',0.8,0.3],['#ead8b0',0.55,0.26],['#d6a45c',0.7,0.17],['#d4917c',0.62,0.14],['#a7b487',0.62,0.13]];
const _hslW={};   // a wash deep in colour stays light enough to read as plaster (l 0.64 at least)
const homeWash=h=>{ let v=hash2(Math.round(h.x*3),Math.round(h.z*3),771); for(const w of HOME_WASH){ if(v<w[2]) return w; v-=w[2]; } return HOME_WASH[0]; };""")
r("""const v=hash2(Math.round(h.x*3),Math.round(h.z*3),771), c='#'+_rcA.set(base).lerp(_rcB.set(HOME_TINT[Math.floor(v*5)%5]),0.4).getHexString();""",
  """const W=homeWash(h); _rcA.set(base).lerp(_rcB.set(W[0]),W[1]).getHSL(_hslW); if(_hslW.s>=0.16&&_hslW.l<0.64) _rcA.setHSL(_hslW.h,_hslW.s,0.64); const c='#'+_rcA.getHexString();""")

# ---- a lantern by the door (looks only): an iron plate, arm and brace on the wall, the lantern hung from the arm, its
# glass lit at dusk with the street lamps' (HGLOW). Past the door hood's end (1.25 m from the door's middle: nearer, its
# bracket hid the lantern), its tray just over the hood of a window beside it; none on a shop (its sign and shutters
# are there).
r("""function lampParts(B,put,glow){""","""function doorLamp(B,put,x,z0){ const ir='#2b2723', box=CGEO.box, y=2.17, lz=z0+0.29;
  put(B,box,x,y+0.42,z0+0.015,0,0.09,0.2,0.03,ir); put(B,box,x,y+0.5,z0+0.17,0,0.03,0.03,0.32,ir);
  put(B,box,x,y+0.4,z0+0.12,0,0.02,0.22,0.02,ir,0,-0.75); put(B,box,x,y+0.47,lz,0,0.012,0.06,0.012,ir);
  put(B,CGEO.cone4,x,y+0.4,lz,Math.PI/4,0.13,0.1,0.13,ir); put(B,box,x,y+0.345,lz,0,0.16,0.025,0.16,ir);
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) put(B,box,x+a*0.07,y+0.22,lz+b*0.07,0,0.018,0.24,0.018,ir);
  if(HGLOW) HGLOW.push({g:box,m:M4().multiplyMatrices(B,TRS(x,y+0.22,lz,0,0.13,0.24,0.13)),c:'#fff6d8'}); else put(B,box,x,y+0.22,lz,0,0.13,0.24,0.13,'#ffcf5a');
  put(B,box,x,y+0.09,lz,0,0.16,0.03,0.16,ir); put(B,CGEO.cone4,x,y+0.05,lz,Math.PI/4,0.05,0.06,0.05,ir,0,Math.PI); }
function lampParts(B,put,glow){""")
r("""'#4a3a2c',HR); }""","""'#4a3a2c',HR); }
  // (edits27) a lantern on the wall by the door of about a third of the homes, past the door hood, not over a window's middle
  if(D&&!h.shop&&hash2(Math.round(h.x*3),Math.round(h.z*3),779)<0.38){ const s0=hash2(Math.round(h.x*3),Math.round(h.z*3),780)<0.5?-1:1;
    for(const s of [s0,-s0]){ const lx=D.dx+s*(D.dw/2+0.75); if(Math.abs(lx)>w/2-0.3||front.some(o=>o.shop||(!o.door&&Math.abs(o.c-lx)<0.12))) continue; doorLamp(B,put,lx,d/2); break; } }""")

# ---- things by a home's walls (world version 26). Shapes: a barrel bellied between its heads, a six-sided log.
r("""CGEO.pot=new THREE.LatheGeometry(""","""CGEO.barrel=new THREE.LatheGeometry([[0,0],[0.4,0],[0.43,0.04],[0.5,0.5],[0.43,0.96],[0.4,1],[0,1]].map(p=>new THREE.Vector2(p[0],p[1])),10);
CGEO.log=new THREE.CylinderGeometry(1,1,1,6);
CGEO.pot=new THREE.LatheGeometry(""")
# (a woodpile is left out of the low things drawn within 115 m: its logs, each small, go with the details drawn within
# 58 m; its dark core and the board it stands on with the walls, so from afar it is a stack against the wall)
r("""'lych','tomb']);""","""'lych','tomb','wbutt','dbench','barrels']);""")
r("""    case 'bench': put(B,box,0,0.42,0,0,1.8,0.08,0.4,'#7a5a3e');""","""    // (edits27) things by a home's walls: x along the wall, z out from it
    case 'woodpile': { const L=o.hx*2, n=Math.max(4,Math.floor(L/0.17)), sp=L/n, q=mulberry(((o.x*73)^(o.z*91)^0x3b)>>>0), LC=['#b08a5c','#9f7a50','#c29c6a'];
      put(B,box,0,0.04,0,0,L+0.06,0.08,0.56,'#5a4434'); put(B,box,0,0.45,0,0,L-0.06,0.74,0.44,'#4a3826');   // the rails it stands on; the dark of the stack behind its ends
      for(let r=0;r<5;r++) for(let i=0;i<n-(r%2);i++){ const rr=0.071+q()*0.016; put(B,CGEO.log,-L/2+sp*(i+0.5+(r%2)*0.5),0.155+r*0.15,(q()-0.5)*0.04,0,rr,0.5+q()*0.06,rr,LC[Math.floor(q()*3)],0,Math.PI/2); }
      break; }
    case 'wbutt': { const e=o.e||2.6;
      put(B,box,0,0.07,0,0,0.64,0.14,0.64,'#8f8a80'); put(B,CGEO.barrel,0,0.14,0,0.3,0.66,0.82,0.66,'#8a6440');
      for(const y of [0.3,0.72]) put(B,CGEO.cyl8,0,0.14+y,0,0,0.322,0.035,0.322,'#3a3530');
      put(B,box,0,(1.06+e)/2,-0.31,0,0.08,e-1.06,0.08,'#4d4842'); put(B,box,0,1.0,-0.2,0,0.07,0.07,0.26,'#4d4842',0,0.5); break; }
    case 'barrels': { const q=mulberry(((o.x*53)^(o.z*67)^0x51)>>>0);
      for(const [x,z,s] of [[0.12,0.04,1],[-0.48,-0.02,0.9],[0.63,-0.07,0.72]]){ put(B,CGEO.barrel,x,0,z,q()*6,0.6*s,0.82*s,0.6*s,['#8a6440','#7d5a3a','#946c46'][Math.floor(q()*3)]); for(const y of [0.22,0.6]) put(B,CGEO.cyl8,x,y*0.82*s,z,0,0.292*s,0.034,0.292*s,'#3a3530'); }
      break; }
    case 'dbench': { const L=o.hx*2; put(B,box,0,0.44,0.02,0,L,0.07,0.36,'#7a5a3e'); for(const x of [-L/2+0.14,L/2-0.14]) put(B,box,x,0.205,0.02,0,0.06,0.41,0.32,'#6b4f37'); put(B,box,0,0.12,0.02,0,L-0.28,0.05,0.05,'#6b4f37'); break; }
    case 'bench': put(B,box,0,0.42,0,0,1.8,0.08,0.4,'#7a5a3e');""")
r("""function colsHit(x,z,r){""","""function colsHitBut(x,z,r,own){ const i=Math.floor(x/CG), j=Math.floor(z/CG); for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const L=cityGrid.get(cgKey(i+a,j+b)); if(L) for(const w of L) if(w.own!==own&&colHit(w,x,z,r)) return true; } return false; }
function colsHit(x,z,r){""")
r("""  yield;
  // green corners: trees and a bench wherever a good piece of ground is left over""","""  yield;
  // (world version 26, edits27) things by a home's walls: a woodpile under the eaves of a side wall, a water butt at a
  // corner, a bench beside the door, barrels by the back wall. Each stands against its home, off the streets, out of every
  // doorway, with a way of 1.1 m left between it and any other home or yard piece and nothing standing right before it
  if(GEN>=26){ const E0=new Map();
    const wallPiece=(h,t,lx,lz,lry,hx,hz,extra,hi)=>{ const cs=Math.cos(h.ry), sn=Math.sin(h.ry), x=h.x-c.x+lx*cs+lz*sn, z=h.z-c.z-lx*sn+lz*cs, ry=h.ry+lry, b=box23(x,z,ry,hx,hz);
      if(!fits23(c,p,E0,b,0,0.25)) return false;
      const ox=h.x-c.x, oz=h.z-c.z, i0=Math.floor((b.x-b.q-12)/16), i1=Math.floor((b.x+b.q+12)/16), j0=Math.floor((b.z-b.q-12)/16), j1=Math.floor((b.z+b.q+12)/16);
      for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const L=G.get(i*4099+j); if(L) for(const o of L){ if(Math.abs(o.x-ox)<1e-6&&Math.abs(o.z-oz)<1e-6&&Math.abs(o.hx-h.w/2)<1e-6) continue; if(SAT23(o,b,1.1)) return false; } }
      const bc=Math.cos(ry), bs=Math.sin(ry), W=(u,v)=>[c.x+x+u*bc+v*bs,c.z+z-u*bs+v*bc], notMine=w=>w.h!==h, far=w=>w.h!==h&&!w.door;
      for(const [u,v] of [[-hx,-hz],[hx,-hz],[-hx,hz],[hx,hz],[0,hz],[0,0]]){ const [X,Z]=W(u*0.94,v*0.94); if(colsHitBut(X,Z,0.3,h)||footHit(c,X,Z,0.3,notMine)||groundAt(X,Z)<0.8) return false; }
      for(const u of [-hx,0,hx]){ const [X,Z]=W(u*0.94,hz); if(footHit(c,X,Z,1.0,far)) return false; }
      { const [X,Z]=W(0,hz+0.9); if(colsHitBut(X,Z,0.5,h)) return false; }
      if(!flat25(c.x+x,c.z+z,ry,hx,hz)) return false;
      keep23(G,b); c.outsk.push(Object.assign({t,x:r2(c.x+x),z:r2(c.z+z),ry:r2(ry),cx:r2(c.x+x),cz:r2(c.z+z),hx,hz},extra||{}));
      col({x:c.x+x,z:c.z+z,house:true,rot:ry,hx,hz,hi:groundAt(c.x+x,c.z+z)+hi}); return true; };
    let nh=0; for(const h of c.houses){ if((++nh&15)===0) yield; if(h.kind!=='house'||h.sp||h.hall) continue;
      const q=mulberry((Math.round(h.x*29)^Math.round(h.z*23)^0x5d1)>>>0), D=houseDoor(h), w=h.w, d=h.d, side=s=>!(s<0&&h.ostair)&&!(s>0&&h.wing);
      // a woodpile along a side wall
      if(q()<0.5){ const s=q()<0.5?-1:1, L=Math.min(d-1.6,1.3+q()*0.9), f0=q(); if(L>=1.1&&side(s)) for(const f of [f0,0.5,0.15,0.85]){ if(wallPiece(h,'woodpile',s*(w/2+0.31),-d/2+0.8+L/2+f*(d-1.6-L),s*Math.PI/2,L/2,0.3,null,0.86)) break; } }
      // a water butt at a corner, its pipe down the wall from under the eaves
      if(q()<0.42){ const s=q()<0.5?-1:1, fz=q()<0.6?1:-1, lz=fz*(d/2-0.5), cs=Math.cos(h.ry), sn=Math.sin(h.ry), lx=s*(w/2+0.36);
        const gy=groundAt(h.x+lx*cs+lz*sn,h.z-lx*sn+lz*cs), e=r2(h.y+(h.fl>=4?11.4:h.fl>=3?8.6:h.fl>=2?5.8:HOUSE_G)-0.12-gy);
        if(side(s)&&e>1.6) wallPiece(h,'wbutt',lx,lz,s*Math.PI/2,0.36,0.36,{e},1.0); }
      // a bench beside the door
      if(D&&!h.shop&&q()<0.4){ const s=q()<0.5?-1:1; for(const k of [s,-s]){ const lx=D.dx+k*(D.dw/2+0.55+0.65); if(Math.abs(lx)+0.65<=w/2-0.1&&wallPiece(h,'dbench',lx,d/2+0.22,0,0.65,0.22,null,0.5)) break; } }
      // barrels by the back wall
      if(q()<0.32){ const lx=(q()-0.5)*Math.max(0,w-2.2); wallPiece(h,'barrels',lx,-d/2-0.37,Math.PI,0.85,0.36,null,0.9); } } }
  yield;
  // green corners: trees and a bench wherever a good piece of ground is left over""")

# ---- (edits27) fittings made solid in every world are marked as fittings (fx): the smithy's anvil and tub (edits25),
# the cathedral door's shafts (edits26). Nothing moved in a saved world; its walls, houses and gates are counted apart.
r("[0.6,0.2,0.25,0.2,undefined,0.9],[w/2-0.9,0.9,0.33,0.33,undefined,0.6]);",
  "[0.6,0.2,0.25,0.2,undefined,0.9,1],[w/2-0.9,0.9,0.33,0.33,undefined,0.6,1]);")
r("out.push([D.dx+sx*(D.dw/2+0.16+k*0.3),d/2+0.14-k*0.04,0.13,0.13]); }",
  "out.push([D.dx+sx*(D.dw/2+0.16+k*0.3),d/2+0.14-k*0.04,0.13,0.13,undefined,undefined,1]); }")
r("col({x:p[0],z:p[1],rot:hs.ry,hx:w[2],hz:w[3],house:true,own:hs,lo:w[4]===undefined?undefined:hs.y+w[4],hi:w[5]===undefined?undefined:hs.y+w[5]}); }",
  "col({x:p[0],z:p[1],rot:hs.ry,hx:w[2],hz:w[3],house:true,own:hs,lo:w[4]===undefined?undefined:hs.y+w[4],hi:w[5]===undefined?undefined:hs.y+w[5],fx:w[6]?1:undefined}); }")

# ---- (edits27) a thatched home is thatch all over its roof: the darker layer under its eaves, its door hood's little roof
# and its dormers' roofs took their surface from their colour, and thatch darkened or aged past straw was taken for tiles
# (the tile picture keeps little of a part's colour and has moss on it: a green streak under every eave)
r("  put(B,CGEO.prismN,0,wh-0.13,0,Math.PI/2,od+0.66,rh,ow+0.6,shade(rc,0.68),HR);",
  "  PSURF=isThatchC(rc0)?5:undefined; put(B,CGEO.prismN,0,wh-0.13,0,Math.PI/2,od+0.66,rh,ow+0.6,shade(rc,0.68),HR); PSURF=undefined;")
r("put(B,CGEO.prismO,D.dx,D.dh+0.27,d/2+0.36,Math.PI/2,1.2,0.52,D.dw+1.1,rc,HR); }",
  "PSURF=isThatchC(rc0)?5:undefined; put(B,CGEO.prismO,D.dx,D.dh+0.27,d/2+0.36,Math.PI/2,1.2,0.52,D.dw+1.1,rc,HR); PSURF=undefined; }")
r("put(B,CGEO.prismN,x,y+1.0,zf,0,1.45,0.7,1.5,rc,HR);",
  "PSURF=isThatchC(rc0)?5:undefined; put(B,CGEO.prismN,x,y+1.0,zf,0,1.45,0.7,1.5,rc,HR); PSURF=undefined;")
