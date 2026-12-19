// ================= world version 26: the land worn smooth =================
// The owner, 19 December: "things are very pointy and like jagged right now and kind of like very geometric in a
// sense, which kind of makes it hard to traverse naturally". The same lands as version 25 (the same coasts, rivers,
// hills, biomes and the places of the mountain ranges), worn as weather wears land:
// - a mountain is a broad massif, not a cluster of needles: its ridges are rounded at the crest (ridged26, a soft
//   crease), each octave turned against the one before so no ridge runs along the noise's grid, and its height rises
//   from its foot as r^1.5, not r^2, over ranges a third wider;
// - a range falls away toward a river (vf): the rivers run in valleys between the mountains, not in gorges cut
//   straight through them;
// - no crags of spikes on the high ground, no stepped ledges down its faces: a little rough rock instead;
// - tablelands rise by slopes, badlands step down by gentle benches, spires are broad buttes and fewer;
// - a river's valley widens with the height it cuts through, smoothly (it changed at once at 22 m: a step along it).
function softAbs26(t,k){ return Math.sqrt(t*t+k*k)-k; }
const RIDGE26_K=0.16, RIDGE26_M=Math.sqrt(1+RIDGE26_K*RIDGE26_K)-RIDGE26_K, RIDGE26_C=Math.cos(0.62), RIDGE26_S=Math.sin(0.62);
function ridged26(x,y,s,o){ let t=0,a=0.5,f=1,w=1,n=0;
  for(let i=0;i<o;i++){ let v=1-softAbs26(vnoise(x*f,y*f,s+i*13)*2-1,RIDGE26_K)/RIDGE26_M; v*=v; v*=w; w=clamp(v*1.6,0,1); t+=v*a; n+=a; a*=0.5; f*=2.1;
    const nx=x*RIDGE26_C-y*RIDGE26_S; y=x*RIDGE26_S+y*RIDGE26_C; x=nx; }
  return t/n*1.6; }
function rawH26(x,z){
  const d=Math.hypot(x,z);
  const wx=x+(fbm(x/520,z/520,201,3)-0.5)*440, wz=z+(fbm(x/520+7,z/520-3,202,3)-0.5)*440;
  let cont=(fbm(wx/1250,wz/1250,11,5)-0.5)*3.0+0.34+0.45*Math.max(0,1-d/720);
  // island chains along the coasts
  const coast=1-smooth(0,0.32,Math.abs(cont-0.02));
  if(coast>0) cont+=(fbm(x/150,z/150,207,3)-0.5)*0.9*coast;
  const land=smooth(-0.05,0.33,cont);
  let h=cont*24;
  // rolling hills, gentle enough to walk and ride over
  h+=(fbm(x/130,z/130,3,3)-0.5)*10*(0.3+land);
  // how far from a river's middle line (nought on it): the mountains fall away toward the rivers
  const rv=Math.abs(fbm(x/560,z/560,7,4)-0.5), vf=smooth(0.012,0.2,rv);
  // mountains stand apart in ranges, broad massifs climbed by the winding paths cut up them
  const mm=smooth(0.54,0.67,fbm(x/700+31,z/700-17,5,3))*vf;
  if(mm>0){ const r=Math.min(1.3,ridged26(wx/340,wz/340,6,4)); h+=mm*land*(Math.pow(r,1.5)*110+8); }
  let T=0.5, m=-1;
  if(land>0.05){
    // the rare great ranges
    const mg=smooth(0.63,0.72,fbm(x/1500-60,z/1500+90,31,3))*vf;
    if(mg>0){ const r=Math.min(1.3,ridged26(wx/460,wz/460,33,4)); h+=mg*land*Math.pow(r,1.6)*170; }
    // the high ground is rough with rock, a metre or two, never spikes
    if(h>22){ const rk=smooth(22,58,h)*Math.min(1,Math.max(mm,mg)*1.5)*land; if(rk>0.01) h+=rk*(fbm(x/40+5,z/40-3,71,3)-0.5)*4; }
    T=tempAt(x,z); m=moistAt(x,z);
    // tablelands: broad flat tops, risen to by steep slopes
    const pl=fbm(x/430-50,z/430+80,61,3);
    if(pl>0.518&&h>3){ const k=smooth(0.518,0.71,pl)*land, top=16+Math.floor(fbm(x/900,z/900,63,2)*5)*8; if(top>h) h=lerp(h,top,k); }
    // badlands and dry uplands step down in gentle benches
    if(T>0.6&&m<0.46&&h>6){ const st=7, f=h/st, n=Math.floor(f); h=lerp(h,(n+smooth(0.55,0.97,f-n))*st,0.55*smooth(0.6,0.68,T)*smooth(0.46,0.38,m)); }
    // rolling dunes in hot, dry land
    if(T>0.66&&h>2&&h<30&&m<0.44) h+=(Math.sin(x*0.05+z*0.02+fbm(x/70,z/70,41,2)*7)*0.5+0.5)*3.2*smooth(0.66,0.74,T)*smooth(0.44,0.36,m);
    // shallow pools in warm wetlands, rounded (one octave of the noise made them squares)
    if(T>0.36&&T<0.72&&h>0.5&&h<9&&m>0.68){ const p=fbm(x/22,z/22,43,2); if(p>0.56) h-=(p-0.56)*30*smooth(0.68,0.75,m); }
  }
  // rivers, in valleys whose sides grow steeper the higher the land they cut through, but no gorges
  if(h>-2){
    const v=smooth(0.003,0.075,rv);
    const h0r=h; h=-2.2+(h+2.2)*Math.pow(v,lerp(0.85,0.62,smooth(14,44,h)));
    // every river has a walkable bank: a low, level strip of ground beside the water
    if(h0r>1.5){ const bank=smooth(0.005,0.009,rv)*(1-smooth(0.022,0.04,rv)); if(bank>0) h=lerp(h,Math.min(Math.max(h,0.7),0.7+Math.max(0,rv-0.009)*45),bank); }
  }
  // buttes in dry lands, sea stacks off the coast: broad and rounded, and fewer
  { const SC=46, cx=Math.floor(x/SC), cz=Math.floor(z/SC);
    for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){
      const hx=cx+a, hz=cz+b, p=hash2(hx,hz,601); if(p>0.12) continue;
      const sx=hx*SC+8+hash2(hx,hz,602)*30, sz=hz*SC+8+hash2(hx,hz,603)*30, dd=Math.hypot(x-sx,z-sz), rad=6+hash2(hx,hz,604)*6;
      if(dd>rad*1.7) continue;
      const tt=tempAt(sx,sz), mo=moistAt(sx,sz), base=rawCont(sx,sz);
      const dry=tt>0.6&&mo<0.48, sea=base>-0.12&&base<0.06;
      if(!dry&&!(sea&&p<0.07)) continue;
      const ht=(dry?9:8)+hash2(hx,hz,605)*(dry?14:10), k=1-smooth(rad*0.45,rad*1.7,dd);
      h=Math.max(h,lerp(h,(sea?Math.max(h,0):h)+ht*(0.9+0.1*fbm(x/5,z/5,606,2)),k*k*(3-2*k)));
    }
  }
  if(h<0&&h>-7&&T<0.3) h=0.06;
  return h;
}
