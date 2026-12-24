# edits104: a lumber camp may stand where trees are within a walk (the owner, 23 December: "I want those workers to be able to
# walk a good distance to the forest nearby or trees nearby within their area to try and get wood. It doesn't have to be within
# the immediate surroundings of the village"). A camp needed six trees within 24 m of where it stood, so on the open land round
# a fire there was nowhere to put one. Six within 80 m will do now (`woodsNear`), counted on land already made: it looks only at
# squares whose trees are made, never makes one and asks for none (a full count takes about 0.01 ms, so placing, which asks
# every frame, needs no cache). A realm's own camps keep their rule (`aiSite`).

r("""function objsNearMade(x,z,r){""",
  """// (edits104) how many trees (up to want) stand within r of a place, on land already made: no square made or asked for
function woodsNear(x,z,r,want){
  const cx0=Math.floor((x-r)/CHUNK), cx1=Math.floor((x+r)/CHUNK), cz0=Math.floor((z-r)/CHUNK), cz1=Math.floor((z+r)/CHUNK), r2=r*r; let n=0;
  for(let cz=cz0;cz<=cz1;cz++) for(let cx=cx0;cx<=cx1;cx++){
    const c=chunks.get(ck(cx,cz)); if(!c||!c.objs) continue;
    for(const o of c.objs){ if(!o.alive||!isWoody(o.t)) continue; const dx=o.x-x, dz=o.z-z; if(dx*dx+dz*dz<r2&&++n>=want) return n; }
  }
  return n;
}
function objsNearMade(x,z,r){""")
r("""    else if(id==='lumber'&&objsNear(x,z,24).filter(o=>isWoody(o.t)).length<6){ok=false;why='Needs a forest nearby';}""",
  """    else if(id==='lumber'&&woodsNear(x,z,80,6)<6){ok=false;why='Needs trees nearby';}""")
