# THE TOWNS' LIGHT, GROUND AND WALLS. The owner, 28 December: "It looks good, but it looks a little fake. It doesn't look realistic enough. I do
# like how peaceful it all looks, though", with twenty pictures: violet shade on floors and streets, plaster worn in grey smudges, pale stars of
# grass on the paving, blue roofs by night.
# 1. The sky's light. What the sun does not reach was lit by a blue two and a half times as strong as its red (violet at dusk, ultramarine by
#    night): so is the open sky, but the eye takes that out. Now a cool grey, as bright as before; the sun a breath less yellow, so that sun and
#    sky together stay white.
r("fire:2.5,lamp:1.5,lantern:0.85});", "fire:2.5,lamp:1.5,lantern:0.85});\nObject.assign(LOOK,{sunC:[1,0.925,0.79],skyC:[0.56,0.62,0.73],duskC:[0.60,0.51,0.57],shT:[0.985,1.0,1.02],nSkyC:[0.36,0.44,0.68],moonC:[0.58,0.70,0.97],nHiT:[0.94,0.98,1.07],nShT:[0.92,0.97,1.08]});   // (edits201) the shade a cool grey, not blue")
r("U.highTint.value.setRGB(lerp(0.9,L.hiT[0],dl)+dusk*0.08,lerp(0.96,L.hiT[1],dl),lerp(1.12,L.hiT[2],dl)-dusk*0.1); U.shadowTint.value.setRGB(lerp(0.82,L.shT[0],dl),lerp(0.92,L.shT[1],dl),lerp(1.2,L.shT[2],dl));",
  "U.highTint.value.setRGB(lerp(L.nHiT[0],L.hiT[0],dl)+dusk*0.08,lerp(L.nHiT[1],L.hiT[1],dl),lerp(L.nHiT[2],L.hiT[2],dl)-dusk*0.1); U.shadowTint.value.setRGB(lerp(L.nShT[0],L.shT[0],dl),lerp(L.nShT[1],L.shT[1],dl),lerp(L.nShT[2],L.shT[2],dl));")
# 2. The open ground inside a city's or town's walls: trodden earth, wherever the country is pale (in the cold lands it had been the broken
#    stone of the heights, bright and blue); where it is green, earth shows only in worn patches. The ground's shader knows it by the mark
#    dirt roads have, only weaker.
r("tmpC.lerp(CITY_DUST,0.26+0.3*vnoise(fpx/5.5,fpz/5.5,61)); gv=0; break; }",
  "const nd=vnoise(fpx/5.5,fpz/5.5,61), dry=rg===B_DESERT||rg===B_MESA, pale=dry?0:smooth(0.56,0.66,tmpC.b/Math.max(tmpC.r,0.02)); tmpC.lerp(CITY_DUST,0.26+0.3*nd); if(pale>0) tmpC.lerp(YARD_C,pale*(0.78+0.2*nd)); if(!dry) trailF[f]=2+Math.round(60*(0.16+0.40*vnoise(fpx/4.1,fpz/4.1,63)+pale*(0.42-0.12*vnoise(fpx/4.1,fpz/4.1,63)))); gv=0; break; }")
r("const CITY_DUST=new THREE.Color('#7a6850'),", "const CITY_DUST=new THREE.Color('#7a6850'), YARD_C=new THREE.Color('#6f5a3d'),")
r("if(trailF[f]&&!pv[f*3]){ pv[f*3]=pv[f*3+1]=pv[f*3+2]=-1; any=true; }", "if(trailF[f]&&!pv[f*3]){ pv[f*3]=pv[f*3+1]=pv[f*3+2]=trailF[f]>1?(2-trailF[f])/60:-1; any=true; }")
# (where paving or a road gives way to other ground, earth, not the slabs of a rock's foot; the mark goes through nought between them, so its slope counts too)
r("scree=bare*(1.0-sand)*smoothstep(0.55,0.66,br);", "scree=bare*(1.0-sand)*smoothstep(0.55,0.66,br)*(1.0-smoothstep(0.0,0.1,max(abs(vPave),0.35*max(abs(dFdx(vPave))/max(length(dx.xz),0.0001),abs(dFdy(vPave))/max(length(dy.xz),0.0001)))));")
# the grass that comes up in it: a duller green, and smaller
r("if(it.wl) tmpC.lerp(tmpC2.set('#665f40'),0.5).multiplyScalar(0.68); }", "if(it.tn===undefined){ const q=CITIES.length?cityOf(it.x,it.z,1):null; it.tn=!!q&&!q.site; } if(it.tn) tmpC.lerp(tmpC2.set('#56643a'),0.74).multiplyScalar(0.76); if(it.wl) tmpC.lerp(tmpC2.set('#665f40'),0.5).multiplyScalar(it.tn?0.59:0.68); }")
# 3. Worn plaster: a third as much of it off, what shows is the warm rubble and daub it was laid on, not a grey picture of stones
r("-0.62)-0.752; }", "-0.62)-0.785; }")
r("vec3 rb=tinted(ar,9.0,vec3(0.34,0.29,0.225),0.3)*(0.82+0.24*mac);", "vec3 rb=tinted(ar,9.0,vec3(0.33,0.255,0.175),0.12)*(0.82+0.24*mac);")
# 4. Roofs under a blue, green or violet flag are slate with a breath of its colour, not lavender tiles
r("_rcB.setHSL(_rcH.h,Math.min(_rcH.s,0.5),cool?0.4:0.44); _rcA.lerp(_rcB,cool?0.26:0.16);", "_rcB.setHSL(_rcH.h,Math.min(_rcH.s,0.42),cool?0.4:0.44); _rcA.lerp(_rcB,cool?0.12:0.14);")
