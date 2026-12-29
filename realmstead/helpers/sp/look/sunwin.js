// the homes with a window on the sunny side low in the morning or evening: which windows' own light falls into a room
const R=realmstead, H=__homes({min:200,fl:2}).slice(0,60), out=[]; const sd=R.TEXU.uSunD.value;
for(const T of [0.06,0.1,0.42]){ __sky(T); __pump(2); const a=Math.atan2(sd.x,sd.z); out.push([T,+a.toFixed(2),+sd.y.toFixed(2)]); }
return {out,h:H.slice(0,12).map(o=>[+(o.h.ry||0).toFixed(2),o.h.w,o.h.d,o.h.style])};
