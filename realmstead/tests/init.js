(()=>{ if(window.__raf) return; const q=[]; let id=0,now=performance.now(); window.__raf=q;
const real=window.requestAnimationFrame.bind(window); window.__real=real;
window.requestAnimationFrame=f=>{ q.push(f); return ++id; };
window.__pump=(n=1,dt=33)=>{ for(let i=0;i<n;i++){ now=Math.max(now+dt,0); const a=q.splice(0); for(const f of a) f(now); } return q.length; };
// no pointer lock in headless
})();
