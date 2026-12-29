const E=__E, R=realmstead, P=R.player;
const TRS=E('TRS'), houseParts=E('houseParts'), mergeIdx=E('mergeIdx'), M4=E('M4');
const out=[];
const mk=(w,d,o)=>Object.assign({x:P.x+40,z:P.z+40,y:R.groundAt(P.x+40,P.z+40),ry:0,w,d,kind:'house',style:'plain',fl:1,wallC:'#b49c74',roofC:'#c4a45a',beamC:'#4a3a2c',shutC:'#3a5a7a',flowerC:'#d9779a',doorX:0,chim:1,banner:false,flowers:false,bench:false,hid:900000+Math.floor(Math.random()*1000)},o||{});
for(const [w,d] of [[6,5],[6,5],[5.2,4.4],[5,4],[7,5.2],[7,5.2]]){
  const h=mk(w,d); const t0=performance.now(); let err=null, n=0, tri=0, geo=null, L=[];
  try{
    const put=(B,g,lx,ly,lz,lry,sx,sy,sz,col,hid,rx)=>{ L.push({g,m:M4().multiplyMatrices(B,TRS(lx,ly,lz,lry,sx,sy,sz,rx)),c:col,hid:hid||-h.hid,by:0,ty:3,k:E('PK'),surf:E('PSURF'),pn:E('PANE')}); };
    houseParts(h,M4(),put,'#aa3333');
  }catch(e){ err='parts '+e.message+' '+(e.stack||'').split('\n')[1]; }
  const t1=performance.now();
  if(!err) try{ geo=mergeIdx(L); tri=geo.index.count/3; }catch(e){ err='merge '+e.message; }
  const t2=performance.now();
  out.push({w,d,err,n:L.length,tri,parts:+(t1-t0).toFixed(1),merge:+(t2-t1).toFixed(1),wins:JSON.stringify(E('homeWins')(h)).slice(0,300)});
}
return out;
