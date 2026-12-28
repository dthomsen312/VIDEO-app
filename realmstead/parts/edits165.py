# (28 Dec) The owner, of the rivers that run through towns: "the tunnels that go out from the city under the wall don't really make sense… It should be a great,
# like a metal fence or a wire fence that stops people from swimming through the water into the city. And I also want that bridge to follow the perimeter of the
# wall… I don't want steps that just go into the water completely. I kind of want a platform there… chains as guardrails between the posts that stand at the
# water's edge." The shapes and how they are fitted to a town: river2.js.

# 1. The stonework itself, in place of the old blocks, and the fitting of it once a town's plan stands (the plan is asked as it always was)
cut("// how the river's stonework is drawn (from outskirtParts): heights are the river's own (o.top, o.bed), not the ground's\nfunction riverParts24(o,B,put){","\n// ================= hillside villages",rd('river2.js')+'\n')
r("const v=c.rv24, top=r2(c.h+0.06), R=c.R, walled=!!c.K.wallH&&!!c.Rf, Wq=v.W, S=v.S, F=v.F, wq=S-Wq, bed=v.bed;","const v=c.rv24, top=r2(c.h+0.06), R=c.R, walled=!!c.K.wallH&&!!c.Rf, Wq=v.W, S=v.S, F=v.F, wq=S-Wq, bed=v.bed, K=c._rvw={gates:[],st:[],par:[],br:null}, own=w=>{ col(w); return w; };   // (K: what riverFit moves)")
r("put({t:'quay',ry:r2(ryQ),L:r2(L),w:r2(wq),ps,st:s,sd:s?ts:0,k:i},x,z);","put({t:'quay',ry:r2(ryQ),L:r2(L),w:r2(wq),ps,ts,t0,t1,st:s,sd:s?ts:0,k:i},x,z);")
r("c.ramps.push({x:rx,z:rz,rot:ryQ,hx:L/2,hz:0.85,y0:ts>0?ST24:top,y1:ts>0?top:ST24,flat:true,qs:1,ws:-ps}); });","const q={x:rx,z:rz,rot:ryQ,hx:L/2,hz:0.85,y0:ts>0?ST24:top,y1:ts>0?top:ST24,flat:true,qs:1,ws:-ps}; c.ramps.push(q); K.st.push({o:c.outsk[c.outsk.length-1],r:q}); });")
r("put({t:'bridge',ry:r2(ryB),W:Wq,S,F,n:v.n},x,z);","put({t:'bridge',ry:r2(ryB),W:Wq,S,F,n:v.n},x,z); K.br=c.outsk[c.outsk.length-1];")
r("      col({x:qx,z:qz,rot:ryB,hx:Wq+0.4,hz:0.25,hi:top+1.05,lo:top-0.6,house:true}); } }","      K.par.push(own({x:qx,z:qz,rot:ryB,hx:Wq+0.4,hz:0.25,hi:top+1.05,lo:top-0.6,house:true})); } }")
r("put({t:'wgate',ry:r2(ry),hx:r2(hx),hz,Wx:r2(Wq/g.sn),n:v.n},g.x,g.z); col({x:g.x,z:g.z,rot:ry,hx,hz,hi:top,walk:true,house:true});","put({t:'wgate',ry:r2(ry),hx:r2(hx),hz,Wx:r2(Wq/g.sn),n:v.n},g.x,g.z); const G={o:c.outsk[c.outsk.length-1],box:own({x:g.x,z:g.z,rot:ry,hx,hz,hi:top,walk:true,house:true})}; K.gates.push(G);")
r("    col({x:g.x-sn*(hz-0.3),z:g.z-cs*(hz-0.3),rot:ry,hx,hz:0.3,hi:top+1.4,house:true});\n    col({x:g.x+sn*(hz-0.25),","    G.out=own({x:g.x-sn*(hz-0.3),z:g.z-cs*(hz-0.3),rot:ry,hx,hz:0.3,hi:top+1.4,house:true});\n    G.inn=own({x:g.x+sn*(hz-0.25),")
r("  yield* towersFit(c,col);   // (edits164)","  riverFit(c,col); yield* towersFit(c,col);   // (edits165, 164)")

# 2. The river's bed runs on under the bridge that carries the wall: the land there is drawn as low as the channel (groundAt stays as it was)
r("const N=CS, i0=c.cx*N, j0=c.cz*N;\n  const pos=[], info=[], fcell=[];","const N=CS, i0=c.cx*N, j0=c.cz*N, gridH=riverOpen((i0-2)*CELL,(j0-2)*CELL,(i0+N+2)*CELL,(j0+N+2)*CELL);\n  const pos=[], info=[], fcell=[];")

r("const h00=gridH(gi,gj), h10=gridH(gi+1,gj), h01=gridH(gi,gj+1), h11=gridH(gi+1,gj+1);\n    const X0=gi*CELL","const cap=gridH.cell?gridH.cell(gi,gj):1e9, h00=Math.min(cap,gridH(gi,gj)), h10=Math.min(cap,gridH(gi+1,gj)), h01=Math.min(cap,gridH(gi,gj+1)), h11=Math.min(cap,gridH(gi+1,gj+1));\n    const X0=gi*CELL")

# 3. Standing on a landing over deep water you are not swimming; whoever swims up to one hauls themselves out onto it
r("swimming=gw<-1.3&&!frozen()&&player.y<0.4;","swimming=gw<-1.3&&!frozen()&&player.y<0.4&&!(player.standTop>-0.5&&player.y>player.standTop-0.1);")
r("if(ey<h-(ey<-0.6?1.35:0.75)){ const nz=r.ws*","if(ey<h-(ey<-0.6?(r.land?1.6:1.35):0.75)){ const nz=r.ws*")

# 4. The chains: the camera swings over them; those near you are drawn link by link
r("for(const w of L) if(!w.gate&&!w.animal&&(!skip||w.own!==skip)&&inBox(w)&&tall(w)) return true; }","for(const w of L) if(!w.gate&&!w.animal&&!w.chain&&(!skip||w.own!==skip)&&inBox(w)&&tall(w)) return true; }")
r("shopCoins(t); towerFlags(t);","shopCoins(t); towerFlags(t); chainsTick(t);")

# 5. Drawn within 115 m only, without a shadow far off: what a shape says of itself (userData.mid)
r("else if(p.det===2) key='m'+p.t;","else if(p.det===2||p.g.userData.mid) key='m'+p.t;")

# 6. No white rim where water meets a wall: only a shore that slopes under it foams (how steep what lies behind the water is, from its own depth)
r("float lap=0.5+0.5*sin(vd*9.0-uT*1.7+a.z*7.0), fo=(1.0-smoothstep(0.02,0.42,vd+(b.z-0.5)*0.35))*","vec3 bp=cameraPosition-V*(dist*zs/zw), bn=cross(dFdx(bp),dFdy(bp)); float vf=vd+0.8*(1.0-smoothstep(0.25,0.7,abs(bn.y)/max(length(bn),1e-7))), lap=0.5+0.5*sin(vf*9.0-uT*1.7+a.z*7.0), fo=(1.0-smoothstep(0.02,0.42,vf+(b.z-0.5)*0.35))*")

# 7. A river's stone is wet over the water: dark and smooth in an uneven band, green where it never dries (surf 1.25 a wall's, 1.46 one stone's)
r("  else c=tinted(a,L,col*col,keep)*(0.8+0.4*mac);\n","""  else c=tinted(a,L,col*col,keep)*(0.8+0.4*mac);
  if(vClayP.y<1.5&&((vSurf>1.22&&vSurf<1.28)||(vSurf>1.453&&vSurf<1.467))){ float u=dot(vClayP.xz,vec2(0.8,0.6))+uv.x*0.5, q=vnz(vec2(u*0.9,3.0))*0.6+vnz(vec2(u*3.7,9.0))*0.4, lv=smoothstep(0.5,0.9,g.y), y=vClayP.y-(vnz(uv*9.0)-0.5)*0.12, w=(1.0-smoothstep(0.26+0.3*q,0.46+0.66*q,y))*(1.0-0.5*lv), m=(1.0-smoothstep(0.02+0.2*q,0.14+0.42*q,y))*(1.0-0.75*lv)*(0.5+0.5*vnz(uv*5.0+30.0));
    c*=mix(1.0,0.46,w); c=mix(c,vec3(0.030,0.040,0.016),m*0.62); sRough=mix(sRough,0.42,w*0.8); }
""")
