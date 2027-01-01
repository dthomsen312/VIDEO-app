// ================= what one put into a drawn house, standing in the real one (docs/blueprint.md, part D; the half that knows the page) =================
// parts/planmake.js sets out bed, table, bench, chair, stool, settle, chest, shelves, counter, cask, desk, hearth and oven, dressed as people leave them. Everything else from the shelves
// (planuse.js) stands here, in the same list through which the towns' real objects come (propHome): so it is drawn, lit and solid like those.
const PLTM={own:new Set(['bed','table','bench','chair','stool','settle','chest','shelves','counter','cask','desk','hearth','oven']),on:false,SEAT:{throne:0.52,rocker:0.43,jointstool:0.5,milkstool:0.35}};
// (the feet of each, and what has its back at a wall: tables and seats stay where they were put)
function pltFeet(){ if(PLTM.on) return; PLTM.on=true; for(const [k,t] of pltAll()) if(!PLTM.own.has(k)){ if(t.l===0) PLM_FOOT[k]=[t.w,t.d]; if(t.l===2||t.l===0&&(k==='throne'||t.r!=='table'&&t.r!=='seat')) PLM_BACK[k]=[t.w,t.d]; } }
const pltH=h=>h._pH||(h._pH={p:h.pb.p,size:pltSize});
// where the thing i of the plan stands in the house's own frame: up at its wall and clear of the timbers; what stands on it comes along
function pltAt(h,i){ const B=h.pb, H=pltH(h), f=H.p.f[i], q=plhFoot(H,f), x=q[0]-B.cx, z=q[1]-B.cz; if(q[5]===3){ const j=plhAtop(H,f[0],q[0],q[1]); if(j<0) return [x,z]; const g=H.p.f[j], b=pltAt(h,j); return [x+b[0]-(g[2]/4-B.cx),z+b[1]-(g[3]/4-B.cz)]; }
  if(q[5]===1||q[5]===4) return [x,z]; const p=plmLean(h,plmShell(h),f[0],f[1],x,z,q[4]); return q[5]===2?p:plmFit(B,f[0],f[1],p[0],p[1],q[4]); }
// called by plmThings when its own pieces are out: a table on which one has put something of one's own is not laid by the house; then the rest of the things
function pltLay(h,L){ if(h._pl) return; const B=h.pb, H=pltH(h), F=H.p.f, O=h._pl=[], R=h._st; pltFeet();
  F.forEach((f,i)=>{ if(!plhOn(H,i).length) return; const k=pltOf(f[1]), c=Math.cos(f[4]*Math.PI/12), n=Math.sin(f[4]*Math.PI/12), [x,z]=pltAt(h,i); for(let j=L.length-1;j>=0;j--){ const p=L[j], dx=p.x-x, dz=p.z-z; if(p.sm&&p.L===f[0]&&Math.abs(dx*c-dz*n)<k.w/2&&Math.abs(dx*n+dz*c)<k.d/2&&p.y>(f[0]?3*f[0]:0.13)+k.t-0.05) L.splice(j,1); } });
  F.forEach((f,i)=>{ const [s,k]=f, t=pltOf(k); if(!t||PLTM.own.has(k)) return; const q=plhFoot(H,f), ry=q[4], y=(s?3*s:0.13)+q[6], [x,z]=pltAt(h,i), c=Math.cos(ry), n=Math.sin(ry), at=(a,b)=>[x+a*c+b*n,z-a*n+b*c], o={y};
    if(t.l===0){ o.top=y+t.h; if(t.h>0.3) o.fx=1; } else if(t.l===1){ o.flat=1; o.y=y+0.002; } else if(t.l===2) o.wall=Math.abs(n)>0.7?(n<0?1:2):c<0?3:4; else if(t.l===4) o.hang=1; if(t.w<0.3&&t.h<0.5) o.sm=1;
    if(k==='rug'||k==='gbed') o.c=dyeC(h,970+i); else if(k==='jug') o.c=clayC(h,980+i); furnAdd(O,k,s,x,z,ry,[t.w,t.h,t.d],o);
    if(t.r==='bed'){ const b={s,x,z,ry}; for(const e of furnDice(h,1700+i)<0.5?[1,-1]:[-1,1]){ const p=at(e*(t.w/2+0.42),0.1); if(!b.p&&plmRoomy(h,plmShell(h),s,p[0],p[1],0.3)) b.p=p; } if(!b.p) b.p=at(0,t.d/2+0.42); R.beds.push(b); }
    else if(t.r==='chest'&&t.l===0) R.chests.push({s,x,z,ry,p:at(0,t.d/2+0.5)}); else if(t.r==='seat') R.seats.push({s,x,z,f:ry,top:y+(PLTM.SEAT[k]||Math.min(0.46,t.h))}); }); }
const pltHome=(h,L)=>{ plmThings(h); L.push(...h._pl||[]); };
// what the house itself puts up on its walls leaves room for what one has hung there: keep(x0,z0,x1,z1,margin) in metres of the plan (plmBoards)
function pltKeep(B,s,keep){ const H={p:B.p,size:pltSize}; for(const f of B.p.f) if(f[0]===s){ const q=plhFoot(H,f); if(q[5]===2||q[5]===0&&q[7]>1.3&&!PLTM.own.has(f[1])){ const c=Math.abs(Math.cos(q[4])), n=Math.abs(Math.sin(q[4])), a=q[2]*c+q[3]*n+(q[5]===2?0.12*n:0), b=q[2]*n+q[3]*c+(q[5]===2?0.12*c:0); keep(q[0]-a,q[1]-b,q[0]+a,q[1]+b,0.08); } } }
// for the view (plmShowGen): all that stands in it, as far as its shapes have come
const pltSeen=h=>plmThings(h).concat(propHome(h).filter(p=>!PROPS[p.k]||PROP.ready&&PROP.J[p.k])), pltGeo=k=>{ const G=PROP.geo[k]||(PROP.geo[k]=[null,null]); return G[0]||(G[0]=propGeo(k,0)); };
