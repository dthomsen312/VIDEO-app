(() => {
  const T = THREE, R = realmstead, S = __E('scene'), cam = R.camera, rd = R.renderer, gl = rd.getContext(), P = R.player;
  const keep = new Set([__E('sky'), __E('stars'), __E('hemi'), __E('sun'), __E('sun').target]);
  // the world as the test asks for it: nothing in it but the sky, its light and what is put there
  window.__bare = d => { R.setTime(Math.floor(R.time) + d); const w = R.weather; w.kind = 'clear'; w.until = R.time + 1; w.amt = 0; R.INTRO.on = false; window.__noDraw = true; window.__pump(3, 16.7); window.__noDraw = false;
    for (const o of S.children) if (!keep.has(o) && !o.isLight) o.visible = false; if (window.__put) for (const o of __put) S.remove(o); window.__put = []; const none = new T.DataTexture(new Uint8Array(4), 1, 1, T.RGBAFormat); none.needsUpdate = true; const X = R.TEXU; X.tC.value = X.tC2.value = none; };
  window.__box = (sx, sy, sz, x, y, z, ry, c) => { const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), __E('toonMat')({ color: c || 0x24221c })); m.position.set(x, y, z); m.rotation.y = ry || 0; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; S.add(m); __put.push(m); return m; };
  window.__look = (from, to) => { cam.position.set(...from); cam.up.set(0, 1, 0); cam.lookAt(...to); cam.updateMatrixWorld(); };
  // the picture as shown, gathered over n frames of a view that stays: 640 by 360, whatever the canvas is
  const c1 = document.createElement('canvas'); c1.width = 640; c1.height = 360; const g1 = c1.getContext('2d', { willReadFrequently: true });
  window.__shot = (n = 24) => { const h = R.RFA || { dl: 1, dusk: 0 }; for (let i = 0; i < n; i++) { rd.shadowMap.needsUpdate = i === 0; R.renderFrame(h.dl, h.dusk); } const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const c0 = document.createElement('canvas'); c0.width = W; c0.height = H; c0.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px), W, H), 0, 0); g1.setTransform(1, 0, 0, -1, 0, 360); g1.drawImage(c0, 0, 0, 640, 360); return g1.getImageData(0, 0, 640, 360).data; };
  window.__lvl = l => { R.QUAL.block = 1e9; R.QUAL.lvl = l; R.applyQuality(); };
  // where a direction (degrees round and up from where the camera looks) falls on that picture, and the mean of the picture there
  window.__at = (d, az, el, r = 2) => { const f = 180 / Math.tan(cam.fov * Math.PI / 360), a = az * Math.PI / 180, e = el * Math.PI / 180, x = Math.round(320 + f * Math.tan(a)), y = Math.round(180 - f * Math.tan(e) / Math.cos(a)), t = [0, 0, 0]; let n = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const o = ((y + j) * 640 + x + i) * 4; for (let k = 0; k < 3; k++) t[k] += d[o + k]; n++; } return t.map(v => v / n); };
  window.__dif = (a, b) => (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])) / 3;
})();

const out={}; const R=realmstead; __bare(0.04); __lvl(2); const C=[R.player.x,22,R.player.z];
 __look(C,[C[0],C[1],C[2]-10]); const q=3000,a=32*Math.PI/180; __box(q*0.13,q*0.12,1,C[0]+Math.sin(a)*q,C[1]+q*0.02,C[2]-Math.cos(a)*q,-a);
 const f=v=>v.map(x=>+x.toFixed(0)), go=(k)=>{ const s=__shot(12); out[k]=[0.3,0.7,1.2,2,3,5].map(e=>f(__at(s,32,e)).join(',')+' | '+f(__at(s,24,e)).join(',')); };
 go('all'); const b=R.LOOK.beam; R.LOOK.beam=0; go('nobeam'); R.LOOK.beam=b; const ak=R.LOOK.ao; R.LOOK.ao=0; go('noao'); R.LOOK.ao=ak; const y=R.LOOK.rays; R.LOOK.rays=0; go('norays'); R.LOOK.rays=y; const bl=R.LOOK.bloom; R.LOOK.bloom=0; go('nobloom'); R.LOOK.bloom=bl; const m=R.LOOK.mist; R.TEXU.uMist.value.x=0; go('nomist');
return out;