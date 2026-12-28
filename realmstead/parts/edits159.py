# ================= edits159: what shops sell is real =================
# (the owner, 27 December: "I think a lot of these things look very fake and plastic. I want you to find a good packet for internal
# furniture", "I want to make sure that these things don't clip anymore") Homes had real furniture since edits152; the shops, the market
# stalls and the crafts in homes still sold and used balls, boxes and tubes. Twenty more pieces are baked (art-tools/furniture.py): loaves,
# pears, a cross-peen hammer, a saw, a board and a flower pot from scans, and sacks, bolts and folds of cloth, hams, sausages, fish, pies,
# cheese, boots, horseshoes, an anvil, candles and cabbages made and painted for this. parts/goods.js sets them out. Here:
# 1 their sizes; 2 a shop's board, sign and workshop; 3 a market stall; 4 homes' crafts and the sacks beside houses; 5 how they are drawn:
# pieces turned over, lit by the day outside, near ones with shadows, far ones left out.

# ---- 1: sizes (furn.json's own, in metres) ----
r("const LID_OPEN=-1.75;","""Object.assign(FSZ,{loaf:[0.2702,0.0872,0.1632],long:[0.4405,0.1068,0.1568],pears:[0.1263,0.0721,0.1661],hammer:[0.0988,0.2996,0.0239],saw:[0.0423,0.166,0.6315],board:[0.4491,0.0412,0.2462],fpot:[0.2513,0.2219,0.2513],sack:[0.4272,0.6173,0.3646],bolt:[0.158,0.62,0.154],fold:[0.36,0.128,0.26],
  fish:[0.3495,0.0305,0.109],ham:[0.2175,0.46,0.1528],links:[0.1814,0.3471,0.0429],pie:[0.258,0.08,0.258],cheese:[0.2934,0.092,0.2837],boots:[0.2375,0.27,0.2639],shoe:[0.1357,0.009,0.1385],anvil:[0.625,0.256,0.21],tapers:[0.0679,0.2513,0.0634],cabbage:[0.179,0.1406,0.179]});
const LID_OPEN=-1.75;""")
r("// ---- the pieces' shapes and pictures ----\n",rd('goods.js')+"\n// ---- the pieces' shapes and pictures ----\n")

# ---- 2: a shop ----
cut("  // the iron bracket and the sign\n","// trading at a city shop (E and G): fair prices in coin","""  // its goods on the board and under the awning (what hangs, from a rail there), its sign (signOn), its workshop in the room behind; a school's blackboard
  const S=boardSet(h); if(S.L.some(p=>p.cord)||S.B.some(b=>b[2]>2&&!b.sign)) put(B,CGEO.fbox,cx,2.27,fz+0.52,0,1.78,0.05,0.04,'#3a3a40');
  goodsBits(S,B,put); goodsBits(workshop(h),B,put);
  if(K==='school'){ PK=4; put(B,box,0,1.6,-d/2+0.345,0,w*0.55,1.1,0.06,'#2e3a34'); put(B,box,0,2.2,-d/2+0.35,0,w*0.6,0.1,0.1,wood); PK=0; }
}
""")

# ---- 3: a market stall ----
cut("  const hang=(x,len)=>put(B,box,x,2.05-len/2,0.5,0,0.02,len,0.02,'#3a3028');\n  if(K==='grocer'){","function wellParts(B,put){","  goodsBits(stallSet(s),B,put);\n}\n")

# ---- 4: homes ----
# the workshop's things are furniture like the rest: drawn, stood on, walked round
r("const M=furnMain(h); if(!furnished(h)) return h._fu=M;","const M=furnMain(h); if(!furnished(h)) return h._fu=h.shop?M.concat(workshop(h).L):M;")
r("      furnAdd(out,'shield',0,hx,-D+0.80,0,0.72,{y:1.66,shelf:1.66}); } }\n  return out;\n}","      furnAdd(out,'shield',0,hx,-D+0.80,0,0.72,{y:1.66,shelf:1.66}); } }\n  if(h.shop) out.push(...workshop(h).L);\n  return out;\n}")
r("    if(h.shop){ out.push([shopX(h),d/2+0.33,0.9,0.33,undefined,1.0]);","    if(h.shop&&!main) out.push(...workshop(h).W);\n    if(h.shop){ out.push([shopX(h),d/2+0.33,0.9,0.33,undefined,1.0]);")
# a potter's jugs, a miller's grain, a larder's sacks, jars and ham
r("own('barrel',L,C.x+C.s*0.2,C.z+e,[0.54,0.8,0.54]); }","""own('barrel',L,C.x+C.s*0.2,C.z+e,[0.54,0.8,0.54]);
    const s=C.s, wx=s*((C.y&&h.style==='jetty'?h.w+0.5:h.w)/2-HT), by=Math.abs(C.x)>h.w/2-1.2, on=(k,x,y,z,ry,q,o)=>furnAdd(out,k,L,x,z,ry,q,Object.assign({y:C.y+y,shelf:C.y+y,sm:1},o)), pot=i=>({c:CLAYS[Math.floor(V(1720)*5+i)%5]}),
      sack=(x,z,ry,q)=>{ const p=furnAdd(out,'sack',L,x,z,ry,q,{c:HEMP}), b=furnTurn(p.s,ry); T[L].push([x,z,b[0],b[1],p.y,p.y+p.s[1]]); };   // (within the craft's own bump)
    if(C.k==='wheel'){ on('jug',C.x-s*0.05,0.645,C.z,1,0.95,{c:'#8c5d42'}); if(by) for(let i=0;i<3;i++) on(i===1?'jug':'jar',wx-s*0.12,1.325,C.z-0.25+i*0.35,i*2,0.74,pot(i)); }
    else if(C.k==='quern') sack(C.x-s*0.1,C.z-0.65,0.25,0.95);
    else if(C.k==='larder'){ for(const e of [-0.3,0.3]) sack(C.x-s*0.45,C.z+e,e,e<0?0.94:0.86);
      if(by){ for(let i=0;i<4;i++) on('jar',wx-s*0.13,1.425,C.z-0.36+i*0.24,i*2,[0.7,0.6,0.7,0.64][i],pot(i)); const p=on('ham',wx-s*0.26,1.83,C.z+0.62,0,0.9); p.cord=[p.y,0,p.x,p.z]; p.y-=p.s[1]; } } }""")
r("    put(B,SHOP_BALL,x-s*0.05,y+0.75,z,0,0.16,0.14,0.16,'#c07a52',tag);\n","")
r(" if(by) for(let i=0;i<3;i++) put(B,SHOP_BALL,wx-s*0.12,y+1.45,z-0.25+i*0.35,0,0.11,0.14,0.11,['#c07a52','#a8553e','#d9a070'][i],tag); PK=0;"," PK=0;")
r("    put(B,SHOP_BALL,x-s*0.1,y+0.3,z-0.65,0,0.3,0.3,0.26,'#d9c49a',tag); put(B,box,x-s*0.1,y+0.32,z+0.75","    put(B,box,x-s*0.1,y+0.32,z+0.75")
r("    put(B,SHOP_BALL,x-s*0.45,y+0.28,z-0.3,0,0.28,0.28,0.24,'#d9c49a',tag); put(B,SHOP_BALL,x-s*0.45,y+0.25,z+0.3,0,0.26,0.25,0.22,'#c9b48a',tag);\n","")
r(" if(by) for(let i=0;i<4;i++) put(B,cyl,wx-s*0.13,y+1.52,z-0.36+i*0.24,0,0.06,0.2,0.06,['#c0504a','#e0a52e','#6a9a3a','#9b7be0'][i],tag);","")
r(" put(B,SHOP_BALL,wx-s*0.26,y+1.68,z+0.62,0,0.13,0.2,0.13,'#c97a5a',tag); } PK=0;"," } PK=0;")
r("    case 'sacks': for(let q=0;q<5;q++) put(B,ball,(q%3)*0.5-0.5,0.3+(q>2?0.45:0),(q>2?0.1:0),q*0.7,0.3,0.36,0.27,OS.sack); break;","    case 'sacks': break;   // (drawn as pieces: sackSet)")

# a library's right wall is bookcases: no shelf with pots through them
r("  if(!(RW&&!two)){ PK=1; put(B,box,w/2-0.32,1.75,d*0.12+1.0,","  if(!(RW&&!two)&&h.shop!=='library'){ PK=1; put(B,box,w/2-0.32,1.75,d*0.12+1.0,")

# ---- 5: drawing them ----
r("const FURN_MANY=new Set(['goblet','bowl','plate','pot','apple','onion','jar','jug','crock']);","const FURN_MANY=new Set(['goblet','bowl','plate','pot','apple','onion','jar','jug','crock','loaf','long','pears','fish','shoe','tapers','cabbage','links','fold','boots','books','pie','herbs','candle','ham','sack']);")
r("const FURN_LOW=new Set(['rug','goblet','bowl','plate','books','candle','pillow','basket','pan']);","const FURN_LOW=new Set(['rug','goblet','bowl','plate','books','candle','pillow','basket','pan','loaf','long','pears','fish','pie','cheese','shoe','hammer','saw','board','tapers','apple','onion']);")
r("furnMesh(k,FURN_MANY.has(k)?48:12);","furnMesh(k,FURN_MANY.has(k)?128:32);")
r("m[12]=h.x+p.x*c+p.z*n; m[13]=h.y+p.y; m[14]=h.z-p.x*n+p.z*c; m[15]=1;\n","m[12]=h.x+p.x*c+p.z*n; m[13]=h.y+p.y; m[14]=h.z-p.x*n+p.z*c; m[15]=1; if(p.rx||p.rz) furnTipped(m,p,c,n,ca,sa,[sx,sy,sz]);\n")
r("if(!p._c){ FURN.c.set(c||'#ffffff'); p._c=[FURN.c.r,FURN.c.g,FURN.c.b]; }","if(!p._c){ FURN.c.set(c||'#ffffff'); const e=p.out?2:0; p._c=[FURN.c.r+e,FURN.c.g+e,FURN.c.b+e]; }   // (2 more: it stands out in the open)\n ")
# in the open a piece is lit by the sky and the sun, and the clouds' shadows pass over it
r("float fOwn=0.0;\\n'+(inside?","float fOwn=0.0, fOut=0.0;\\n'+(inside?")
r(" if(ck>0.25&&ck<0.75) diffuseColor.rgb*=vColor*1.42;"," fOut=step(1.5,vColor.r); if(ck>0.25&&ck<0.75) diffuseColor.rgb*=(vColor-2.0*fOut)*1.42;")
r("clayIndoor=1.0; sAO=mix(0.62,0.8,smoothstep(0.3,0.9,sWN.y));\n if(uCut>0.5){ vec2 dl=","clayIndoor=1.0-fOut; sAO=mix(mix(0.62,0.8,smoothstep(0.3,0.9,sWN.y)),mix(0.66,0.95,smoothstep(-0.2,0.9,sWN.y)),fOut);\n if(uCut>0.5&&fOut<0.5){ vec2 dl=")
r("irradiance=mix(irradiance,vec3(dot(irradiance,vec3(0.3,0.55,0.15))),0.55);","irradiance=mix(irradiance,vec3(dot(irradiance,vec3(0.3,0.55,0.15))),0.55-0.3*fOut);")
r("  for(const k of F.ids) F.ns[k]=F.low?0:F.q[k].length;\n","  const late=goodsTick(P);\n  for(const k of F.ids) F.ns[k]=F.low?0:F.q[k].length;\n")
r("  FL.sort(winNear); for(const f of FL) if(fires.length<4) fires.push(f[1]);\n","  FL.sort(winNear); for(const f of FL) if(fires.length<4) fires.push(f[1]);\n  for(const p of late) F.q[p.k].push(p);\n")
r("function furnTick(dt){\n","""// what stands out in the street round you: on the shops' boards, on the stalls and beside the houses. The near and bigger pieces go into the
// queue now, with those that cast shadows; the others are given back, to be drawn after
const GOODF=[];
function goodsTick(P){
  const F=FURN, late=GOODF, f=F.f, g=!BM.open&&CITIES.length?cityOf(P.x,P.z,58):null; late.length=0; if(!g||!g.mesh) return late; let fresh=0;
  const see=(o,x,y,z,make)=>{ const dx=x-P.x, dy=y-P.y, dz=z-P.z, d=dx*dx+dy*dy+dz*dz, a=dx*f.x+dy*f.y+dz*f.z; if(d>3600||a<-2||(d>144&&a<0.35*Math.sqrt(d))) return;
    if(!o._go&&fresh++>2){ F.dirty=true; return; } const L=make(o).L, fr=o._gf||o;
    for(const p of L){ const m=furnM(fr,p), ax=m[12]-P.x, ay=m[13]-P.y, az=m[14]-P.z, q=ax*ax+ay*ay+az*az; if(q>p.fr||ax*f.x+ay*f.y+az*f.z<-0.4) continue; furnTint(o,p); (q<196&&!p.sm&&!FURN_LOW.has(p.k)?F.q[p.k]:late).push(p); } };
  for(const h of g.houses) if(h.shop){ const lx=shopX(h), lz=h.d/2+0.33, c=Math.cos(h.ry), n=Math.sin(h.ry); see(h,h.x+lx*c+lz*n,h.y+1.4,h.z-lx*n+lz*c,boardSet); }
  for(const s of g.stalls) if(s.kind) see(s,s.x,s.y+1.4,s.z,stallSet);
  if(g.outsk) for(const o of g.outsk) if(o.t==='sacks') see(o,o.x,P.y-1.5,o.z,sackSet);
  return late;
}
function furnTick(dt){
""")
