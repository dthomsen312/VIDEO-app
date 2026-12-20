# edits35: furniture that stands clear of the rest (the owner, 19 December: "fix the spacing on some of the furniture
# inside of the house, or the layout of the houses themselves"). Inside only: no world changes.

# A home cut down to one storey after its workbench was placed (the poorer towns, tier 4 and under) kept the workbench
# where a narrow two-storey home's goes, by the stair's head: in a one-storey home that is the hearth's corner, so the
# workbench stood inside the fireplace. It goes back to the middle of the back wall.
r("""if(tr<=2&&!pl.hall){ pl.style='plain'; pl.fl=1;""","""if(tr<=2&&!pl.hall){ pl.style='plain'; pl.fl=1; pl.benchX=0.22;""")
r("""if(pl.fl===2&&!pl.hall&&zone!=='inner'&&rnd()<0.5) pl.fl=1; }""","""if(pl.fl===2&&!pl.hall&&zone!=='inner'&&rnd()<0.5){ pl.fl=1; pl.benchX=0.22; } }""")

# A household's craft (loom, wheel, quern, larder) stood in the second bed upstairs of every two-storey home with two
# bedrooms, and in the settle of a short one-storey home: it is set at the first of its places where it stands clear of
# the home's furniture, the door's way in and the stair (and one can stand at it), or left out.
r("""else if((h.doorX||0)>-0.3) r={k,x:-h.w/2+0.8,z:h.d/2-1.0,y:0,s:-1}; }""","""else if((h.doorX||0)>-0.3) r={k,x:-h.w/2+0.8,z:h.d/2-1.0,y:0,s:-1};
      if(r&&h.fl<=2){ h._craft=null; const C=[r];
        if(h.fl===2){ const S=stairOf(h); C.push({k,x:h.w/2-0.8,z:h.d/2-1.0,y:0,s:1},{k,x:S.x1+0.9,z:h.d/2-1.0,y:HOUSE_G,s:-1}); }
        else C.push({k,x:h.w/2-0.8,z:h.d/2-1.0,y:0,s:1});
        r=C.find(c=>craftClear(h,c))||null; } }""")
r("""const CRAFT_NAME={""","""// (edits35) does a craft's place (its box 1.1 by 1.2 m, a metre high) stand clear of the home's furniture on its floor,
// its inner walls, the stair and, on the ground floor, the door's way in and the stair's foot; and is there room to stand
// at it (0.3 m round the place a metre into the room)?
function craftClear(h,c){
  const w=h.w, d=h.d, t=HT, lo=b=>b[4]===undefined?-1:b[4], hi=b=>b[5]===undefined?99:b[5];
  const B=houseWalls(h).filter(b=>!(b[2]<0.17&&Math.abs(Math.abs(b[0])-(w/2-t/2))<0.03)&&!(b[3]<0.17&&Math.abs(Math.abs(b[1])-(d/2-t/2))<0.03));
  const D=houseDoor(h); if(D&&c.y<1) B.push([D.dx,d/2-0.9,D.dw/2+0.25,0.65]);
  if(h.fl>=2){ const S=stairOf(h); B.push([(S.x0+S.x1)/2,(S.zt+S.zb)/2,(S.x1-S.x0)/2,(S.zb-S.zt)/2]); if(c.y<1) B.push([(S.x0+S.x1)/2,S.zb+0.5,0.45,0.5]); }
  const y0=c.y>0?c.y-0.3:-1, y1=c.y+1.0, sx=c.x-c.s*1.0;
  if(Math.abs(c.x)+0.55>w/2-t/2+0.05||Math.abs(c.z)+0.6>d/2-t/2+0.05) return false;
  return B.every(b=>{ if(Math.min(hi(b),y1)-Math.max(lo(b),y0)<=0.05) return true;
    if(Math.abs(b[0]-c.x)<b[2]+0.57&&Math.abs(b[1]-c.z)<b[3]+0.62) return false;
    const dx=Math.max(0,Math.abs(sx-b[0])-b[2]), dz=Math.max(0,Math.abs(c.z-b[1])-b[3]); return dx*dx+dz*dz>=0.09; });
}
const CRAFT_NAME={""")

# A library's bookcase on the hearth's side ran 10 cm into the fireplace: it stops 10 cm short of it (libCase gives
# each case's ends, for its drawing and its collider alike).
r("""for(const sxs of [-1,1]){ const x=sxs*(w/2-0.45); put(B,box,x,1.4,-0.3,0,0.4,2.8,d-2.4,wood); for(let k=0;k<5;k++) for(let j=0;j<Math.floor((d-2.6)/0.2);j++) put(B,box,x-sxs*0.12,0.35+k*0.55,-0.3-(d-2.6)/2+j*0.2+0.1,""",
  """for(const sxs of [-1,1]){ const x=sxs*(w/2-0.45), [z0,z1]=libCase(h,sxs); put(B,box,x,1.4,(z0+z1)/2,0,0.4,2.8,z1-z0,wood); for(let k=0;k<5;k++) for(let j=0;j<Math.floor((z1-z0-0.2)/0.2);j++) put(B,box,x-sxs*0.12,0.35+k*0.55,z0+0.2+j*0.2,""")
r("""if(h.shop==='library') for(const s of [-1,1]) out.push([s*(w/2-0.45),-0.3,0.2,(d-2.4)/2]);""",
  """if(h.shop==='library') for(const s of [-1,1]){ const [z0,z1]=libCase(h,s); out.push([s*(w/2-0.45),(z0+z1)/2,0.2,(z1-z0)/2]); }""")
r("""function craftClear(h,c){""","""function libCase(h,s){ const x=s*(h.w/2-0.45), hx=hearthX(h), z1=h.d/2-1.5; return [Math.abs(hx-x)<0.72+0.2?-h.d/2+1.1:-h.d/2+0.9,z1]; }
function craftClear(h,c){""")
