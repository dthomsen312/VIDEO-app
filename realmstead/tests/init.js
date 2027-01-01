(()=>{ if(window.__raf) return; const q=[]; let id=0,now=performance.now(); window.__raf=q;
const real=window.requestAnimationFrame.bind(window); window.__real=real;
window.requestAnimationFrame=f=>{ q.push(f); return ++id; };
window.__pump=(n=1,dt=33)=>{ for(let i=0;i<n;i++){ now=Math.max(now+dt,0); const a=q.splice(0); for(const f of a) f(now); } return q.length; };
// the mouse is only said to be caught: this headless browser floods a page that really holds the pointer with mouse events,
// gigabytes of them while a check keeps the page busy (stable.test grew to 14 GB, long runs of others to 4 or 5)
let held=null; const tell=()=>setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);
Element.prototype.requestPointerLock=function(){ held=this; tell(); return Promise.resolve(); };
Document.prototype.exitPointerLock=function(){ if(held){ held=null; tell(); } };
Object.defineProperty(Document.prototype,'pointerLockElement',{configurable:true,get:()=>held});
// (edits88) the tests were written for the full drawing size: no timing of the picture behind the loading card (startlevel.test turns it on)
window.__noBench=true;
window.__near=1;   // (edits187) all there is to do near you is offered, as before; tests/play/aim.test.mjs turns it off and plays by looking at things
// (edits252) what fails inside a frame is caught there and only told to the console: a check hears of it as of any other error of the page
{ const say=console.error; console.error=function(e){ if(e instanceof Error&&!window.__quiet) setTimeout(()=>{ throw e; },0); return say.apply(this,arguments); }; }
// (edits147) towns have a shape only near you: every town's made and kept, for a test that looks at towns all over the world. Their
// colours and normals are bytes, which this three.js reads as they lie: read here as the numbers they stand for
window.__townsAll=()=>{ const T=THREE.InterleavedBufferAttribute.prototype; if(!T.__num){ T.__num=1; for(const k of ['getX','getY','getZ']){ const f=T[k]; T[k]=function(i){ const v=f.call(this,i); return this.normalized?v/(this.data.array instanceof Int8Array?127:255):v; }; } } if(realmstead.townsAll) realmstead.townsAll(); };
})();
