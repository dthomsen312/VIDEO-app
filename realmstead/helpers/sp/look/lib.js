// helpers left on the page: a drawing of any small scene to a PNG
const T=THREE, R=realmstead;
window.toPng=(px,w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'), im=x.createImageData(w,h); for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const a=(j*w+i)*4, b=((h-1-j)*w+i)*4; im.data[a]=px[b]; im.data[a+1]=px[b+1]; im.data[a+2]=px[b+2]; im.data[a+3]=255; } x.putImageData(im,0,0); return c.toDataURL('image/png'); };
window.shootScene=(S,cam,w,h)=>{ const r=R.renderer, rt=new T.WebGLRenderTarget(w,h), px=new Uint8Array(w*h*4); r.setRenderTarget(rt); r.setClearColor(window.__bg||0x20242a,1); r.clear(true,true,true); r.render(S,cam); r.readRenderTargetPixels(rt,0,0,w,h,px); r.setRenderTarget(null); rt.dispose(); return px; };
window.sheet=(mat,surf,colour,W,H,o={})=>{ const g=new T.PlaneGeometry(W,H,1,1), n=4, C=new T.Color(colour), P=g.attributes.position, col=new Float32Array(12), sf=new Float32Array(4), hid=new Float32Array(4), wall=new Float32Array(16);
  for(let i=0;i<n;i++){ col[i*3]=C.r; col[i*3+1]=C.g; col[i*3+2]=C.b; sf[i]=surf; const y=P.getY(i)+H/2; if(o.wall!==false){ wall[i*4]=1-y/16; wall[i*4+1]=1-(H-y)/16; } }
  g.setAttribute('color',new T.BufferAttribute(col,3)); g.setAttribute('surf',new T.BufferAttribute(sf,1)); g.setAttribute('hid',new T.BufferAttribute(hid,1)); g.setAttribute('wall',new T.BufferAttribute(wall,4)); return new T.Mesh(g,mat); };
return 'lib ok';
