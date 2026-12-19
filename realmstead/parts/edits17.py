# edits17: a home's stair has room in front of its foot and no hearth behind it (the owner, 19 December: "the
# staircases usually start at the wall with no space for the user to walk in the front of the staircase and then walk
# up it ... make sure it's not the case that the fireplace sits right behind the staircase"); and a test may make a
# new world of an older version.

# (tests) a new world of an older version (window.__gen), to replay a place the bots or the critic found on it: the
# land of version 26 is not the land those places were found on
r("OLD_BIAS=false; GEN=26; fieldGen();","OLD_BIAS=false; GEN=window.__gen||26; fieldGen();")

# A home's stair starts a metre in from its front wall, not 17 cm: one stands before its foot and walks straight up it
# (the run is still 5.4 m or more for the 3 m rise, as homes with an upper floor are 8 m deep or more; never under
# 3.4 m). Its hearth stands on the back wall clear of the stair's top: in the middle where nothing else is, between the
# stair and the workbench in a home wide enough for both, and where the bench stood in a narrower one, the bench going
# to the corner by the stair's head. A one-storey home has no stair, and its hearth stays in its back chamber's corner.
r("const stairOf=h=>({x0:-h.w/2+HT,x1:-h.w/2+HT+0.9,zb:h.d/2-0.45,zt:-h.d/2+1.3});",
  "const stairOf=h=>{ const zt=-h.d/2+1.3; return {x0:-h.w/2+HT,x1:-h.w/2+HT+0.9,zb:Math.max(zt+3.4,Math.min(h.d/2-0.45,h.d/2-HT-1.0)),zt}; };\n"
  "const hearthX=h=>{ if(h.kind!=='house'||!(h.fl>=2)) return -h.w/2+1.0; if(!h.bench) return 0; if(h.benchX<0) return 0.22; const a=stairOf(h).x1, b=h.benchX-0.75; return Math.max(a+1.16,(a+b)/2); };")
r("pl.bench=rnd()<0.4; pl.benchX=0.22;","pl.bench=rnd()<0.4; pl.benchX=pl.fl===2&&pl.w<8.06?-pl.w/2+1.03:0.22;")
r("out.push([-w/2+1.0,-d/2+0.62,0.72,0.38,undefined,g-0.2]);","out.push([hearthX(h),-d/2+0.62,0.72,0.38,undefined,g-0.2]);")
r("{ const hx=-w/2+1.0, fz=-d/2;","{ const hx=hearthX(h), fz=-d/2;")
r("PK=4; put(B,box,-w/2+1.0,1.9,-d/2+0.5,0,0.8,1.8,0.5,'#7d786f'); PK=0;","PK=4; put(B,box,hearthX(h),1.9,-d/2+0.5,0,0.8,1.8,0.5,'#7d786f'); PK=0;")
r("put(B,CGEO.cyl,-w/2+1.0,0.2,-d/2+0.9,0,0.2,0.26,0.2,'#2e2e32'); put(B,box,-w/2+1.0,0.36,-d/2+0.9,","put(B,CGEO.cyl,hearthX(h),0.2,-d/2+0.9,0,0.2,0.26,0.2,'#2e2e32'); put(B,box,hearthX(h),0.36,-d/2+0.9,")
r("{ const cx=-w/2+1.0, cz=-od/2+0.75,","{ const cx=hearthX(h), cz=-od/2+0.75,")
r("if(h.chim) put(B,box,-w/2+1.0,wh+rh*0.5,-d/2+0.5,","if(h.chim) put(B,box,hearthX(h),wh+rh*0.5,-d/2+0.5,")
r("at(h,'hearth',-h.w/2+1.0,-h.d/2+1.25)","at(h,'hearth',hearthX(h),-h.d/2+1.25)")
r("q=rotL(hh.x,hh.z,hh.ry,-hh.w/2+1.0,-hh.d/2+1.15)","q=rotL(hh.x,hh.z,hh.ry,hearthX(hh),-hh.d/2+1.15)")
# the floor above closes over the room before the stair's foot (the stairwell is over the stair alone), and one walks on it
r("put(B,box,(-w/2+S.x1+0.05)/2,g-0.06,(-d/2+S.zt)/2,0,S.x1+0.05+w/2,0.12,S.zt+d/2,FLC,H); PSURF=undefined;",
  "put(B,box,(-w/2+S.x1+0.05)/2,g-0.06,(-d/2+S.zt)/2,0,S.x1+0.05+w/2,0.12,S.zt+d/2,FLC,H); put(B,box,(-w/2+S.x1+0.05)/2,g-0.06,(S.zb+0.05+d/2)/2,0,S.x1+0.05+w/2,0.12,d/2-S.zb-0.05,FLC,H); PSURF=undefined;")
r("put(B,box,(-w/2+S.x1+0.05)/2,g3-0.06,(-d/2+S.zt)/2,0,S.x1+0.05+w/2,0.12,S.zt+d/2,FLC,H4); PSURF=undefined;",
  "put(B,box,(-w/2+S.x1+0.05)/2,g3-0.06,(-d/2+S.zt)/2,0,S.x1+0.05+w/2,0.12,S.zt+d/2,FLC,H4); put(B,box,(-w/2+S.x1+0.05)/2,g3-0.06,(S.zb+0.05+d/2)/2,0,S.x1+0.05+w/2,0.12,d/2-S.zb-0.05,FLC,H4); PSURF=undefined;")
r("const hole=lx<S.x1+0.07&&lz>S.zt;","const hole=lx<S.x1+0.07&&lz>S.zt&&lz<S.zb+0.05;")
r("if(!(lx<S.x1+0.07&&lz>S.zt)&&ey>=h.y+g3-0.7","if(!(lx<S.x1+0.07&&lz>S.zt&&lz<S.zb+0.05)&&ey>=h.y+g3-0.7")
r("stairOf,HOUSE_G","stairOf,hearthX,houseWalls,HOUSE_G")
