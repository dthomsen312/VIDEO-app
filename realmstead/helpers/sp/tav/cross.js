// every kind of crossing in taverns of all sizes: how many, one example each
const T0=(w,d,style)=>{ const h=R.cities[0].houses.find(h=>h.shop==='tavern'); return {kind:'house',shop:'tavern',fl:2,x:h.x,y:h.y,z:h.z,ry:h.ry,w,d,style,wallC:h.wallC,roofC:h.roofC,beamC:h.beamC,shutC:h.shutC,flowerC:h.flowerC,bench:false,doorX:w/2-1.1,hid:9001,door:h.door,zone:h.zone}; };
const L=[]; let k=0; for(const w of [6.08,6.4,6.8,7.2,7.6,8.0,8.35,8.8]) for(const d of [7.0,7.4,7.8,8.2,8.6,9.0,9.4,9.8]) if(k++%STEP===0) L.push(T0(w,d,['timber','stone','plain'][k%3])); for(const c of R.cities) for(const h of c.houses) if(h.shop==='tavern'&&h.fl===2) L.push(h);
const S={}, seen=new Map(); let n=0; const add=(o,h,g)=>{ const key=g+' '+o.what.replace(/\d+\.\d+x\d+\.\d+x\d+\.\d+ /,''); (S[key]=S[key]||{n:0,ex:h.w.toFixed(2)+'x'+h.d.toFixed(2)+' '+h.style+(h.wing?' wing':'')+' '+(o.at?o.at.join():'')+' '+(o.what.match(/\d+\.\d+x\d+\.\d+x\d+\.\d+/)||[''])[0]}).n++; };
for(const h of L){ n++; for(const o of F.intoHouse(h)) add(o,h,'H'); for(const o of F.intoEach(h,seen)) add(o,h,'E'); }
return [n,...Object.entries(S).sort((a,b)=>b[1].n-a[1].n).map(([k,v])=>v.n+'x '+k+' ['+v.ex+']')];
