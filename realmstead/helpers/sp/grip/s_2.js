const E=__E,R=realmstead,m=window.__hl[1], f=m.face, rx=-Math.cos(f), rz=Math.sin(f), hx=m.x+rx*0.265+Math.sin(f)*0.235, hz=m.z+rz*0.265+Math.cos(f)*0.235, a=f+-0.9, d=0.75; const ex=hx+Math.sin(a)*d, ez=hz+Math.cos(a)*d;
const q=await __eye(ex,m.y-0.35,ez,hx,m.y+1.17,hz,{t:0.25,n:60}); return JSON.stringify(q).slice(0,200);
