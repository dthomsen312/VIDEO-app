// the whole of the clouds' map as it is drawn, at W by H, as a picture (light where sunlit, blue where clear)
const T=THREE,C=__E('CLD'),R=realmstead.renderer,fx=__E('fxPass'),W=window.__mw||2048,H=window.__mh||512; const rt=new T.WebGLRenderTarget(W,H,{depthBuffer:false});
const u=C.U.uRes.value.clone(); C.U.uRes.value.set(W,H); const t0=performance.now(); fx(C.mat,rt); const px=new Uint8Array(W*H*4); R.readRenderTargetPixels(rt,0,0,W,H,px); const ms=performance.now()-t0; R.setRenderTarget(null); C.U.uRes.value.copy(u); rt.dispose();
const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'), I=g.createImageData(W,H);
for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=((H-1-y)*W+x)*4,o=(y*W+x)*4,s=px[i]/255,a=px[i+1]/255,b=px[i+2]/255,k=px[i+3]/255; const v=[1.25*s*s*2+0.30*a*a,1.15*s*s*2+0.36*a*a,1.0*s*s*2+0.46*a*a],q=[0.18,0.36,0.62]; for(let j=0;j<3;j++){ let z=v[j]*(0.18+0.82*b)+q[j]*(1-(0.18+0.82*b)); z=q[j]*(1-k)+z*k; I.data[o+j]=255*Math.sqrt(Math.min(1,z*0.8)); } I.data[o+3]=255; }
g.putImageData(I,0,0); return {ms:Math.round(ms),png:c.toDataURL('image/png')};
