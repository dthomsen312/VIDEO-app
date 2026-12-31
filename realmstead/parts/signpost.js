// ---- what a signpost is made of (edits216) ----
// (the owner, 30 December: a picture with a black bracket hanging in the air over a bridge.) It was a signpost: its post and boards were of a plain
// material that knew neither the game's light nor its haze, so at dusk they stood black and sharp before a pale distance; and each side of each
// board was a draw of its own. Now an oak post with pointed boards nailed to its side and the towns' names painted on them, two draws a signpost.
function signLetters(lines){ const key=lines.map(l=>l.text).join('|'); let t=signTex.get(key); if(t) return t; const n=lines.length, W=512, H=80, cv=document.createElement('canvas'); cv.width=W; cv.height=H*n; const g=cv.getContext('2d');
  lines.forEach((l,i)=>{ const y=i*H; g.fillStyle='#b7a888'; g.fillRect(0,y,W,H); for(let k=0;k<26;k++){ g.fillStyle=k%3?'rgba(120,98,68,0.13)':'rgba(224,212,184,0.16)'; g.fillRect(W*hash2(k,i,81)-60,y+H*hash2(k,i,82),90+260*hash2(k,i,83),1+3*hash2(k,i,84)); }
    g.fillStyle='#2b2018'; g.font='600 42px Georgia'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(l.text,W/2,y+H/2+2,W-36); });
  t=new THREE.CanvasTexture(cv); t.anisotropy=4; signTex.set(key,t); return t; }
function signMake(grp,px,gy,pz,lines){ const S=roofShell(), K=roofShell(), n=lines.length, P=[], N=[], U=[], I=[], sd=Math.floor(hash2(Math.round(px),Math.round(pz),85)*60);
  yRod(S,[[0,-0.6,0],[0.012,0.9,0.008],[0,2.74,0]],[0.09,0.084,0.076],8,sd); brBar(S,[[-0.12,2.74,-0.12],[0.12,2.74,-0.12],[0.12,2.74,0.12],[-0.12,2.74,0.12]],[[-0.03,2.86,-0.03],[0.03,2.86,-0.03],[0.03,2.86,0.03],[-0.03,2.86,0.03]],sd+3);
  lines.forEach((l,i)=>{ const y=2.45-i*0.42, a=0.107, tl=(hash2(sd,i,86)-0.5)*0.05, at=(u,v,w)=>[l.hx*u-l.hz*w,y+v+u*tl,l.hz*u+l.hx*w], ring=(u,h)=>[at(u,h,a-0.022),at(u,h,a+0.022),at(u,-h,a+0.022),at(u,-h,a-0.022)];
    brBar(K,ring(-0.17,0.15),ring(1.5,0.15),sd+i*7,[5]); brBar(K,ring(1.5,0.15),ring(1.68,0.008),sd+i*7+2,[4]);
    for(const s of [-1,1]){ const k=P.length/3, w=a+s*0.028; for(const [u,v] of [[0.12,-0.115],[1.5,-0.115],[1.5,0.115],[0.12,0.115]]){ P.push(...at(u,v,w)); N.push(-l.hz*s,0,l.hx*s); U.push(s>0?(u-0.12)/1.38:1-(u-0.12)/1.38,1-(i+0.5-v/0.23)/n); } if(s>0) I.push(k,k+1,k+2,k,k+2,k+3); else I.push(k,k+2,k+1,k,k+3,k+2); } });
  const m=new THREE.Mesh(mergeIdx([{g:S.geo('signpost'),m:M4(),c:'#6d5a45',surf:2},{g:K.geo('signboard'),m:M4(),c:'#7d6a52',surf:2}]),cityMat); m.customDepthMaterial=cityDepthMat; m.castShadow=m.receiveShadow=true; m.position.set(px,gy,pz); grp.add(m);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I);
  const t=new THREE.Mesh(g,toonMat({map:signLetters(lines)})); t.receiveShadow=true; t.userData.own=true; t.position.copy(m.position); grp.add(t); }
