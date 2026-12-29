# The guild hall made real (#130, #152, #175; parts/guild.js): brick and dressed stone, cross windows of leaded glass one sees through both ways,
# a stepped gable; within a framed roof, long tables laid, a fire that burns, wheels of candles. It becomes one of the buildings whose walls fold
# away before you, and its glass, furniture, fire and candles go the homes' ways: glassy(h) where only homes were asked for.
cut("// a guild hall in the Flemish way: a tall timber-framed hall","// (edits25) a smithy's forge, anvil, tub and tools",rd('guild.js'))
r("if(h.kind==='markethall'){} else if(GEN>=8){ PK=8;","if(h.kind==='markethall'||h.kind==='guild'){} else if(GEN>=8){ PK=8;")
r("const cutKind=h=>h.kind==='house'||","const cutKind=h=>glassy(h)||")
r("y1=!house?(h.kind==='chapel'?5:2.9)","y1=!house?(h.kind==='chapel'?5:h.kind==='guild'?GLG:2.9)")
r("cap:1.62,pk:0});\n  else if(k==='chapel')","cap:1.62,pk:3});\n  else if(k==='chapel')")
# its windows: their places, the glass drawn when near, the light that falls out of them, who sees you through them
r("if(h._win) return h._win; if(tavOf(h))","if(h._win) return h._win; if(h.kind==='guild') return h._win=guildWins(h); if(tavOf(h))")
r("const homeEaves=h=>h.fl>=4?","const homeEaves=h=>h.kind==='guild'?GLG:h.fl>=4?")
r("(!L&&h.shop==='tavern'||","(!L&&(h.shop==='tavern'||h.kind==='guild')||")
r("for(let L=0;L<Math.min(4,h.fl+1);L++) if(winLit(h,L))","for(let L=0,n=h.kind==='guild'?1:Math.min(4,h.fl+1);L<n;L++) if(winLit(h,L))")
r("for(const h of c.houses) if(h.kind==='house'&&h.hid){ const i=h.hid%8192","for(const h of c.houses) if(glassy(h)&&h.hid){ const i=h.hid%8192")
r("for(const h of c.houses){ if(h.kind!=='house'||!h.hid) continue; const d=Math.hypot(h.x-P.x,h.z-P.z)","for(const h of c.houses){ if(!glassy(h)||!h.hid) continue; const d=Math.hypot(h.x-P.x,h.z-P.z)")
r("for(const h of c.houses) if(h.kind==='house'&&Math.abs(h.x-x)+Math.abs(h.z-z)<(h.w+h.d)*0.75+1","for(const h of c.houses) if(glassy(h)&&Math.abs(h.x-x)+Math.abs(h.z-z)<(h.w+h.d)*0.75+1")
r("if(GEN<9||h.fl<2||h.hall||hv<=0.45) return L;","if(GEN<9||!(h.fl>=2)||h.hall||hv<=0.45) return L;")
r("for(const h of houses||[]) if(h.kind==='house'&&winLit(h,0)){","for(const h of houses||[]) if(glassy(h)&&winLit(h,0)){")
# its fire, candles and furniture
r("const hearthX=h=>{ if(h.hx!==undefined) return h.hx;","const hearthX=h=>{ if(h.hx!==undefined) return h.hx; if(h.kind==='guild') return guildX(h);")
r("function homeAll(h){ if(!h.wing) return homeFurn(h);","function homeAll(h){ if(h.kind==='guild') return guildSet(h); if(!h.wing) return homeFurn(h);")
r("h=on&&player.inHouse&&player.inHouse.kind==='house'?player.inHouse:null, l=h?Math.round((player.y-h.y)/2.8):0, P=camera.position; F.t-=dt||0;","h=on&&player.inHouse&&glassy(player.inHouse)?player.inHouse:null, l=h?Math.round((player.y-h.y)/2.8):0, P=camera.position; F.t-=dt||0;")
r("if(o===h||o.kind!=='house') continue; const dx=P.x-o.x","if(o===h||!glassy(o)) continue; const dx=P.x-o.x")
r("h=player&&player.inHouse&&player.inHouse.kind==='house'?player.inHouse:null, l=h?Math.max(0,","h=player&&player.inHouse&&glassy(player.inHouse)?player.inHouse:null, l=h?Math.max(0,")
r("for(const p of homeFurn(h)){ if(p.L!==l||p.k!=='candle'&&p.k!=='lantern') continue;","for(const p of h.kind==='guild'?guildSet(h):homeFurn(h)){ if(p.L!==l||p.k!=='candle'&&p.k!=='lantern') continue;")
r("(l===(h.fl||1)-1&&roofIn(h)?12:2.95)","(h.kind==='guild'||l===(h.fl||1)-1&&roofIn(h)?12:2.95)")
r("if(running&&player&&player.inHouse&&player.inHouse.kind==='house'&&!player.inHouse.cold","if(running&&player&&player.inHouse&&glassy(player.inHouse)&&!player.inHouse.cold")
# what holds you: as many as it had, the fire now at its back wall; its press, chest, settle and chair with the fittings' mark
r("out.push([-w/2+0.7,-0.5,0.45,1.1]);\n    return out; }","out.push([guildX(h),-d/2+0.66,1.12,0.4]);\n    for(const p of guildSet(h)) if(p.top){ const q=Math.abs(Math.sin(p.ry))>0.7; out.push([p.x,p.z,p.s[q?2:0]/2,p.s[q?0:2]/2,undefined,p.top,1]); } return out; }")
r("squareWarm(); hallWarm();","squareWarm(); hallWarm(); guildWarm();")
# the coloured panes of a round window looked into the wall (chapels' too): one saw the dark ground behind them
r("P.push([Math.cos(u)*r,0.018,Math.sin(u)*r]); W.face(P.reverse(),[0,1,0]);","P.push([Math.cos(u)*r,0.018,Math.sin(u)*r]); W.face(P,[0,1,0]);")
