const R=realmstead,P=R.player,S=R.spawn; let best=null; const G=(x,z)=>R.groundAt(x,z);
let hi=[]; for(let a=0;a<64;a++) for(const d of [60,120,180,240,320,420,520]){ const x=S.x+Math.sin(a/64*6.2832)*d,z=S.z+Math.cos(a/64*6.2832)*d,y=G(x,z); hi.push([y,x,z]); }
hi.sort((a,b)=>b[0]-a[0]); hi=hi.slice(0,30); const out=[];
for(const [y,x,z] of hi.slice(0,30)){ for(let b=0;b<16;b++){ const f=b/16*6.2832; let mx=-9,far=0; for(let d=60;d<1500;d+=30){ const h=G(x+Math.sin(f)*d,z+Math.cos(f)*d),s=(h-y-2)/d; if(s>mx){ mx=s; far=d; } } out.push([far,mx,+y.toFixed(0),+x.toFixed(0),+z.toFixed(0),+f.toFixed(2)]); } }
out.sort((a,b)=>b[0]*(b[1]<0.02?1:0.6)-a[0]*(a[1]<0.02?1:0.6)); return out.slice(0,12);
