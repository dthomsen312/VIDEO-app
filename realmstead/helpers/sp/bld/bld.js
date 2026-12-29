const R=realmstead, P=R.player, E=__E; R.INTRO.on=false;
const T=['campfire','hut','woodstore','farm','pasture','lumber','market','bakery','windmill','statue','chapel','library','florist','warroom','school','yard','healer','icecut','barracks','mine','cavemine','claypit','kiln','sawmill','watermill','forge','mint','gaswell','ram','trebuchet','roost','wall','stonewall'];
const g=R.groundAt, on=E('onRoad'), city=E('cityOf');
// a level, dry, open place of 6 x 6 lots, 30 m apart
let best=null; const lot=30, nx=6, nz=6;
for(let ox=-900;ox<=900;ox+=50) for(let oz=-900;oz<=900;oz+=50){ let lo=1e9,hi=-1e9,bad=0; for(let i=0;i<=nx*2;i++) for(let j=0;j<=nz*2;j++){ const x=ox+i*lot/2, z=oz+j*lot/2, y=g(x,z); lo=Math.min(lo,y); hi=Math.max(hi,y); if(y<1.5||city(x,z,20)) bad++; } if(bad) continue; let sl=0; for(let i=0;i<nx;i++) for(let j=0;j<nz;j++) sl+=R.slopeAt(ox+(i+0.5)*lot,oz+(j+0.5)*lot); const s=hi-lo+sl*2; if(!best||s<best.s) best={ox,oz,s,lo,hi}; }
window.__b={}; const out=[]; let k=0; const fac=P.fac, times={};
for(const t of T){ let x=best.ox+((k%nx)+0.5)*lot, z=best.oz+(Math.floor(k/nx)+0.5)*lot; k++;
  const o={fac,owner:E('MY_ID'),face:0,workers:[]}; if(t==='mine'||t==='cavemine'){ o.ores={iron:true}; } if(t==='pasture') o.lvl=3; if(t==='farm') o.field=true;
  const t0=performance.now(); let s; try{ s=E('addStruct')(t,x,z,o); }catch(e){ out.push(t+': '+e.message); continue; } times[t]=Math.round((performance.now()-t0)*10)/10; window.__b[t]=s; }
P.x=best.ox+90; P.z=best.oz+90; P.y=g(P.x,P.z); P.peakY=P.y; P.lpx=undefined;
return {best,out,times,tri:Object.fromEntries(Object.entries(window.__b).map(([t,s])=>[t,s.group?(()=>{ let n=0; s.group.traverse(m=>{ if(m.isMesh&&m.geometry){ const G=m.geometry; n+=(G.index?G.index.count:G.attributes.position.count)/3*(m.isInstancedMesh?m.count:1); } }); return Math.round(n); })():0]))};
