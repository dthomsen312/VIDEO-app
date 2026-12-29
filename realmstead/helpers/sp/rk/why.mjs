import { openGame } from '../open.mjs';
const { page, browser } = await openGame(process.argv[2], {});
const r = await page.evaluate(() => { const R=realmstead, E=__E; __pump(5); R.INTRO.on=false; const o={x:-94,z:-1208}; const out=[]; const c=R.chunkAt(Math.floor(-94/48),Math.floor(-1208/48));
  const O=c.objs.filter(q=>q.crag&&Math.hypot(q.x+94,q.z+1208)<3)[0]; if(!O) return 'none'; for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++) for(const q of R.chunkAt(c.cx+i,c.cz+j).objs) if(q!==O&&E('OBJ')[q.t].col&&Math.hypot(q.x-O.x,q.z-O.z)<60) q.alive=false;
  const D=O.s*1.7+2, a=3/12*6.2832+0.05, x0=O.x+Math.sin(a)*D, z0=O.z+Math.cos(a)*D, e=R.player; e.x=x0; e.z=z0; e.y=R.groundAt(x0,z0); const L=Math.hypot(O.x-x0,O.z-z0), ux=(O.x-x0)/L, uz=(O.z-z0)/L;
  let sx=e.x,sz=e.z; for(let i=0;i<150;i++){ sx=e.x; sz=e.z; e.x+=ux*0.1; e.z+=uz*0.1; const bx=e.x, bz=e.z; R.pushOut(e,false); const p1=Math.hypot(e.x-bx,e.z-bz); e.x=bx; e.z=bz; R.pushOut(e,true); const p2=Math.hypot(e.x-bx,e.z-bz); const g=R.groundAt(e.x,e.z); const st=e.standTop; e.y=Math.max(g,st>-1e8?st:-1e9); if((p2>0.01&&Math.hypot(e.x-sx,e.z-sz)<0.03)||i%25===0) out.push([i,+(e.x-O.x).toFixed(2),+(e.z-O.z).toFixed(2),+(e.y-O.y).toFixed(2),+g.toFixed(2),'st',+(st-O.y).toFixed(2),'noobj',+p1.toFixed(3),'obj',+p2.toFixed(3)]); }
  return {s:O.s,y:O.y,D,out:out.slice(0,12).concat(out.slice(-4))}; });
console.log(JSON.stringify(r)); await browser.close();
