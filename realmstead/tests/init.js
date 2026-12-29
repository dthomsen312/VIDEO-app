(()=>{ if(window.__raf) return; const q=[]; let id=0,now=performance.now(); window.__raf=q;
const real=window.requestAnimationFrame.bind(window); window.__real=real;
window.requestAnimationFrame=f=>{ q.push(f); return ++id; };
window.__pump=(n=1,dt=33)=>{ for(let i=0;i<n;i++){ now=Math.max(now+dt,0); const a=q.splice(0); for(const f of a) f(now); } return q.length; };
// no pointer lock in headless
// (edits88) the tests were written for the full drawing size: no timing of the picture behind the loading card (startlevel.test turns it on)
window.__noBench=true;
window.__near=1;   // (edits187) all there is to do near you is offered, as before; tests/play/aim.test.mjs turns it off and plays by looking at things
// (edits147) towns have a shape only near you: every town's made and kept, for a test that looks at towns all over the world. Their
// colours and normals are bytes, which this three.js reads as they lie: read here as the numbers they stand for
window.__townsAll=()=>{ const T=THREE.InterleavedBufferAttribute.prototype; if(!T.__num){ T.__num=1; for(const k of ['getX','getY','getZ']){ const f=T[k]; T[k]=function(i){ const v=f.call(this,i); return this.normalized?v/(this.data.array instanceof Int8Array?127:255):v; }; } } if(realmstead.townsAll) realmstead.townsAll(); };
})();
