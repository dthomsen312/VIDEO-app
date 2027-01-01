# edits230 (posts): every wooden post, pole and lamp standard is real timber (parts/posts.js)
r("function lampPut(B,put,k,x,y,z,glow,sx,sz){", rd('posts.js')+"\nfunction lampPut(B,put,k,x,y,z,glow,sx,sz){")
# the tone of each point (userData.vt), where shapes are joined
r("      col.push(c.r,c.g,c.b); hid.push(p.hid||0); if(wd){", "      { const t=g.userData.vt; if(t) col.push(c.r*t[i*3],c.g*t[i*3+1],c.b*t[i*3+2]); else col.push(c.r,c.g,c.b); } hid.push(p.hid||0); if(wd){", 2)
r("    if(g.index){ const I=g.index.array, m=g.index.count; for(let i=0;i<m;i++) idx[k+i]=I[i]+v; k+=m; } else { for(let i=0;i<n;i++) idx[k+i]=v+i; k+=n; }",
  "    { const t=p.g.userData.vt; if(t) for(let i=0,j=0,q=v*4;i<n;i++,j+=3,q+=4){ col[q]=Math.min(255,col[q]*t[j]+0.5); col[q+1]=Math.min(255,col[q+1]*t[j+1]+0.5); col[q+2]=Math.min(255,col[q+2]*t[j+2]+0.5); } }\n    if(g.index){ const I=g.index.array, m=g.index.count; for(let i=0;i<m;i++) idx[k+i]=I[i]+v; k+=m; } else { for(let i=0;i<n;i++) idx[k+i]=v+i; k+=n; }")
r("w.v[i]=U.wd.v[j]; } V.wd=w; } return U.plain=q; }", "w.v[i]=U.wd.v[j]; } V.wd=w; } if(U.vt){ const I=g.index, n=I.count, t=V.vt=new Float32Array(n*3); for(let i=0;i<n;i++) for(let c=0;c<3;c++) t[i*3+c]=U.vt[I.getX(i)*3+c]; } return U.plain=q; }")
# a street's lamps
cut("function lampParts(B,put,glow){ const box=CGEO.box", "\n// ---- its glass ----", "")
r("lampParts(at(d.x,y,d.z,lampAng(c,d,h*6.28)),put,glow);", "lampParts(at(d.x,y,d.z,lampAng(c,d,h*6.28)),put,glow,pstPick(c,d));")
# the posts round a fire
r("t.flagDefs=[]; const flag=(x,y,z,h,s,gnd)=>{ if(gnd) y=gLo(x,z,0.1); addMesh(g,G.pole,woodMat,x,y+h/2,z,1,h,1); if(t.fac) t.flagDefs.push({x,y:y+h-0.55*s,z,sx:s,sy:s}); };", "t.flagDefs=[]; const PS=pstFire(t,g,(x,z,r)=>gLo(x,z,r)), flag=PS.flag;")
cut("  const lampPost=(x,z)=>{ const I=matOf('#33302b')", "  t.dais=null;\n  if(t.tier===0){", "  const lampPost=PS.lamp;\n")
r("if(t.tier===0){ addMesh(g,G.pole,woodMat,0,1.2,0,1.1,2.4,1.1);", "if(t.tier===0){ PS.torch();")
r("  bakeGroup(g,new Set([...t.flags,...t.flames]));", "  PS.done(); bakeGroup(g,new Set([...t.flags,...t.flames]));")
r("t.boxes=null; t.cols=castleBoxes||null;", "t.boxes=null; t.cols=castleBoxes||PS.cols();")
# fences
cut("  post:()=>yWood('post',S=>yRod(S,", "  // ---- a wall of field stone, 3.2 m of it", "")
r("if(J.a) P(2,YD.post(),YC.old,-L,a,0,q()*6); if(J.b) P(2,YD.post(),YC.old,L,b,0,q()*6);", "if(J.a) pstSet(P,q,-L,a,0,[o.x-L*ca,o.z+L*sa]); if(J.b) pstSet(P,q,L,b,0,[o.x+L*ca,o.z-L*sa]);")
r("const u=q(), f=q()<0.5, e=0.03*(q()-0.5); lay(2,YD.rail(u<0.5?0:1),[f?L:-L,(f?b:a)+y+e,0],[f?-L:L,(f?a:b)+y-e,0],q()<0.5?YC.old:YC.oak); }", "const u=q(), f=q()<0.5, e=0.075*(q()-0.5); lay(2,pstRail(Math.floor(u*4)*2+(y>0.6?1:0)),[f?L+0.09:-L-0.09,(f?b:a)+y+e,f?-0.026:0.026],[f?-L-0.09:L+0.09,(f?a:b)+y-e,f?0.026:-0.026],PSTC[Math.floor(q()*4)]); }")
r("K.P(2,YD.post(),YC.old,x,gy(x,z),z,q()*6); });", "pstSet(K.P,q,x,gy(x,z),z,W(x,z)); });")
r("K.P(2,YD.rail(q()<0.5?0:1),q()<0.5?YC.old:YC.oak,", "K.P(2,pstRail(Math.floor(q()*4)*2+(y>0.6?1:0)),PSTC[Math.floor(q()*4)],")
# the finger posts on the roads, the post of a hanging sign, the staffs on a town's towers
r("  yRod(S,[[0,-0.6,0],[0.012,0.9,0.008],[0,2.74,0]],[0.09,0.084,0.076],8,sd); brBar(S,[[-0.12,2.74,-0.12],[0.12,2.74,-0.12],[0.12,2.74,0.12],[-0.12,2.74,0.12]],[[-0.03,2.86,-0.03],[0.03,2.86,-0.03],[0.03,2.86,0.03],[-0.03,2.86,0.03]],sd+3);", "  const F=pstFinger(sd);")
r("at=(u,v,w)=>[l.hx*u-l.hz*w,y+v+u*tl,l.hz*u+l.hx*w], ring=", "Q=F.at(y), at=(u,v,w)=>[Q[0]+l.hx*u-l.hz*w,y+v+u*tl,Q[2]+l.hz*u+l.hx*w], ring=")
r("mergeIdx([{g:S.geo('signpost'),m:M4(),c:'#6d5a45',surf:2},", "mergeIdx([...F.L.map(([g,c,surf])=>({g,m:M4(),c,surf})),")
cut("E.put('#64472f',2,armLoft([ring(-D,0.004,a)", "\n  E.put('#7d766b',STONE_S,armLoft([ring(-D,0.02,0.19)", "")
r("L=sgParts(E,'post'+k,false); L.H=H;", "L=pstSign(H,D).concat(sgParts(E,'post'+k,false)); L.H=H;")
r("const flagStaff=()=>yWood('twstaff',S=>{ yRod(S,[[0,-0.03,0],[0,4.3,0]],[0.048,0.03],6,77); });", "const flagStaff=()=>pstSpar(4.3,9).L[0][0];")
r("try{ pilePrep(); wagWarm(); }catch(e)", "try{ pilePrep(); wagWarm(); pstWarm(); }catch(e)")
# a pen's gates hang on two hooks driven into the post, by an iron eye each, clear of it on a slope too (the posts are no longer all of one thickness)
r("for(const k of [n-1,n/2-1]){ const a=L[k], b=L[(k+1)%n], r=Math.atan2(b[0]-a[0],b[1]-a[1])+1.75, x=a[0]+Math.sin(r)*0.09, z=a[1]+Math.cos(r)*0.09, y=K.gy(x,z); K.thing(); K.P(2,penGate(),YC.old,x,y,z,r,-Math.atan((K.gy(x+Math.sin(r)*1.95,z+Math.cos(r)*1.95)-y)/1.95)); }",
  "const gtH=[n-1,n/2-1].map(k=>{ const a=L[k], b=L[(k+1)%n], r=Math.atan2(b[0]-a[0],b[1]-a[1])+1.75, si=Math.sin(r), co=Math.cos(r), p=Math.atan((K.gy(a[0]+si*2.1,a[1]+co*2.1)-K.gy(a[0]+si*0.15,a[1]+co*0.15))/1.95), u=0.15+Math.max(0,Math.sin(p))*1.12, x=a[0]+si*u, z=a[1]+co*u, y=K.gy(x,z), at=(d,h)=>[a[0]+si*d+co*0.036,y+h,a[1]+co*d-si*0.036], H=[0.36,0.88].map(h=>[h,u+0.0125-h*Math.sin(p)]);\n    for(const [h,f] of H){ K.iron(at(0.02,h),at(f-0.055,h),0.018,0.018); K.iron(at(f-0.05,h-0.012),at(f-0.05,h+0.055),0.014,0.014); } return [at,H,x,y,z,r,p]; });\n  for(const [at,H,x,y,z,r,p] of gtH){ K.thing(); for(const [h,f] of H) K.iron(at(f-0.04,h+0.022),at(f+0.085,h+0.022),0.009,0.034); K.P(2,penGate(),YC.old,x,y,z,r,-p); }")
