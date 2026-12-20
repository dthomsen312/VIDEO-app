# edits62: the undergrowth drawn only for the land in view (the owner, 20 December: "It's literally unplayable because it's
# so choppy and so laggy"). A square of land's undergrowth (flowers, ferns, reeds, shrubs, spikes: `DECO`, gathered from the
# squares whose `decor` shows) was drawn while a sphere 30 m wider than the square's own touched the view (`cullChunks`: the
# margin is for the trees' shadows); the undergrowth casts no shadow, so squares well behind and beside the camera sent theirs
# every frame. Now a square's undergrowth shows while the box of its own plants is in view (within 100 m, as before).

r("""window.realmstead={""", """window.realmstead={get chunks(){ return chunks; },DECO,""")

# a square's box holds every plant of it that is drawn (`decorBox`: the kinds `syncDecor` draws, not the old grass tufts the
# thick grass took the place of, worked out with the plants' colours and how many of each
# show, `colorDecor`): each plant's own sphere (its shape's bounding sphere, turned and scaled as the plant is, kept in
# `c.dS`) and 0.3 m more for its sway in the wind
r("""  c.decorKey=SB.key; DECO.dirty=true;
}""", """  decorBox(c); c.decorKey=SB.key; DECO.dirty=true;
}
const DBOX_R={}, DBOX_K=['flower','fern','reed','shrub','spike'];
function decorBox(c){
  const B=c.dBox||(c.dBox=new THREE.Box3()); B.makeEmpty();
  let n=0; for(const k of DBOX_K) if(c.decorList[k]) n+=c.decorN[k]||0;
  const S=c.dS=new Float32Array(n*4); let o=0;
  for(const k of DBOX_K){ const q=c.decorList[k]?c.decorN[k]||0:0; if(!q) continue;
    let b=DBOX_R[k]; if(!b){ const g=GEO[k]; if(!g.boundingSphere) g.computeBoundingSphere(); const G=g.boundingSphere; b=DBOX_R[k]=[G.center.x,G.center.y,G.center.z,G.radius]; }
    const L=c.decorList[k];
    for(let i=0;i<q;i++,o+=4){ const it=L[i], s=it.s, co=Math.cos(it.rot), si=Math.sin(it.rot);
      const x=it.x+s*(co*b[0]+si*b[2]), y=it.y-0.05+s*b[1], z=it.z+s*(co*b[2]-si*b[0]), r=s*b[3]+0.3;
      S[o]=x; S[o+1]=y; S[o+2]=z; S[o+3]=r;
      if(x-r<B.min.x) B.min.x=x-r; if(x+r>B.max.x) B.max.x=x+r;
      if(y-r<B.min.y) B.min.y=y-r; if(y+r>B.max.y) B.max.y=y+r;
      if(z-r<B.min.z) B.min.z=z-r; if(z+r>B.max.z) B.max.z=z+r; }
  }
}""")
# a box wholly inside the view shows; one across its edge shows only if one of its plants is in view (a box is square to the
# land and the view's sides run aslant, so a square's box can reach into the view at a corner while every plant of it stands
# 3-6 m outside: seed 4242, two squares of some 150 plants in every look back or to the side)
r("""    if(c.decor) c.decor.visible=vis&&d<100;""",
  """    if(c.decor){ const B=c.dBox; let v=d<100&&!!B&&!B.isEmpty()&&frustum.intersectsBox(B); if(v&&!boxWithin(frustum,B)) v=decorSeen(c,frustum); c.decor.visible=v; }""")
r("""function decorBox(c){""", """// is the whole box inside the view (its nearest corner to each side inside it)
function boxWithin(F,B){
  for(const p of F.planes){ const n=p.normal; if(n.x*(n.x>0?B.min.x:B.max.x)+n.y*(n.y>0?B.min.y:B.max.y)+n.z*(n.z>0?B.min.z:B.max.z)+p.constant<0) return false; }
  return true;
}
// is any drawn plant of the square in view (each plant's sphere, `c.dS`)
function decorSeen(c,F){
  const P=F.planes, S=c.dS;
  for(let o=0;o<S.length;o+=4){ const x=S[o], y=S[o+1], z=S[o+2], r=-S[o+3]; let j=0;
    for(;j<6;j++){ const n=P[j].normal; if(n.x*x+n.y*y+n.z*z+P[j].constant<r) break; }
    if(j===6) return true; }
  return false;
}
function decorBox(c){""")
