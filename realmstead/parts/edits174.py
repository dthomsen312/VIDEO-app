# The owner, 29 December: "when I'm in first person, I think the sword is a little bit too big. I want to be able to see the tip of the sword as well and make
# sure that it's not out of the frame. Also, I want you to increase the field of vision period. Right now it feels a little bit small. Don't make it insane, but
# just frame it out a little bit more." and "If they want to use the tutorial at the top, they can, but if they want to not use it, they can also press a button
# that will get rid of it for them".
# 1. The sword in your own hand (HAND_REST, handSword) is in parts/hands.js.

# 2. The view: 70 degrees up and down behind you (it was 62), 80 in your eyes (72): a sixth more each way. "View" in the pause menu makes it wider or narrower
# (the number is that of your eyes; behind you it is ten less), kept for the next visit.
r("const fov=62+10*FPK*FPK*(3-2*FPK)+FOVK;","const fov=VIEWA.v-10+10*FPK*FPK*(3-2*FPK)+FOVK;")
r("let FPK=0; const _fpT=new THREE.Vector3();","const VIEWA={v:80,def:80,min:65,max:100}; try{ const a=+localStorage.getItem('realmstead.fov'); if(a>=VIEWA.min&&a<=VIEWA.max) VIEWA.v=a; }catch(e){}   // (edits174)\nlet FPK=0; const _fpT=new THREE.Vector3();")
r("new THREE.PerspectiveCamera(62,1,0.1,3600)","new THREE.PerspectiveCamera(70,1,0.1,3600)")
r("""<button class="btn" id="guide-open">Guide</button></div>
""","""<button class="btn" id="goals-toggle">Goals: on</button><button class="btn" id="guide-open">Guide</button></div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><label class="muted" style="display:flex;gap:8px;align-items:center">View <input type="range" id="fov" min="65" max="100" step="1" style="width:220px"><b id="fov-v"></b></label></div>
""")

# 3. The goals at the top: I (or a click on the cross) puts them away, arrow, compass mark and banners with them, and brings them back; so does the pause menu.
# What they ask for still pays when it is done.
r("const PT={due:0,","const GOALS={off:false}; try{ GOALS.off=localStorage.getItem('realmstead.goals')==='off'; }catch(e){}   // (edits174)\nconst PT={due:0,")
r("PT.at=at&&isFinite(at.x)?at:null;\n}","PT.at=!GOALS.off&&at&&isFinite(at.x)?at:null;\n}")
r("banner(c.C.n,nx?'Next · '+nx.C.n:'Your legend is complete','chapter'); flash('#ffd24d',0.22); for(const q of ['#ffd24d','#fff3c4']) burst(player.x,player.y+1.8,player.z,q,16); }","if(!GOALS.off){ banner(c.C.n,nx?'Next · '+nx.C.n:'Your legend is complete','chapter'); flash('#ffd24d',0.22); for(const q of ['#ffd24d','#fff3c4']) burst(player.x,player.y+1.8,player.z,q,16); } }")
r("+'</div><div class=\"gr\">'+resIc('coins')+g.rw[0]+'</div>'; }","+'</div><div class=\"gr\">'+resIc('coins')+g.rw[0]+'</div><button id=\"goalx\" title=\"Put the goals away\" aria-label=\"Put the goals away\"><kbd>I</kbd><b>✕</b></button>'; }")
r("  el.hidden=!g; el.innerHTML=h;","  el.hidden=!g||GOALS.off; el.innerHTML=h;")
r("k=h+'|'+p.l+'|'+p.xp+'|'+p.pk+'|'+lit;","k=h+'|'+p.l+'|'+p.xp+'|'+p.pk+'|'+lit+'|'+GOALS.off;")
r("  if(c==='KeyH'){ toggleOverlay('guide'); return; }","  if(c==='KeyH'){ toggleOverlay('guide'); return; }\n  if(c==='KeyI'&&!anyOverlay()){ goalsSet(!GOALS.off); return; }   // (edits174)")
r("#goals.lit{","#goalx{pointer-events:auto;flex:none;align-self:stretch;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;margin:-8px -12px -9px 0;padding:0 9px;border:0;border-left:1.5px solid rgba(255,205,95,.22);border-radius:0 14px 14px 0;background:transparent;color:#d9c79c;font:800 13px/1 var(--body);cursor:pointer}#goalx kbd{font-size:11px;padding:1px 6px;margin:0}#goalx b{font-weight:800;opacity:.75}#goalx:hover{background:rgba(255,205,95,.14);color:#fff}\n#goals.lit{")
r("// (edits121) first person always, or by the wheel\n","""// (edits174) the goals shown or put away, and how wide you see
function goalsSet(off){ GOALS.off=off; try{ localStorage.setItem('realmstead.goals',off?'off':'on'); }catch(e){} PT.due=0; PT.hud=''; if(off) PT.at=null; $('goals-toggle').textContent='Goals: '+(off?'off':'on'); if(running&&player){ pathHud(); if(off&&!anyOverlay()) floatText('Goals put away · I'); } }
$('goals-toggle').textContent='Goals: '+(GOALS.off?'off':'on'); $('goals-toggle').addEventListener('click',()=>goalsSet(!GOALS.off));
$('goals').addEventListener('mousedown',e=>{ if(e.target.closest('#goalx')){ e.stopPropagation(); e.preventDefault(); goalsSet(true); } });
{ const f=$('fov'), show=()=>{ $('fov-v').textContent=VIEWA.v+'°'; }; f.value=VIEWA.v; show(); f.addEventListener('input',()=>{ VIEWA.v=clamp(+f.value||VIEWA.def,VIEWA.min,VIEWA.max); show(); try{ localStorage.setItem('realmstead.fov',String(VIEWA.v)); }catch(e){} }); }
// (edits121) first person always, or by the wheel
""")
r("  <tr><td><kbd>H</kbd></td><td>This guidebook</td></tr>","  <tr><td><kbd>H</kbd></td><td>This guidebook</td></tr>\n  <tr><td><kbd>I</kbd></td><td>Put the goals at the top away, or bring them back</td></tr>")

# 4. "able to walk through a boulder ... the boulders don't really work a lot of the time. I gotta walk through them. Same with parts of the log. Yeah, the hitbox
# on the logs are wrong. Bushes I should be able to walk through." Stones, veins, ice and logs hold you by their drawn shape (parts/hold.js); trees by their trunk's
# circle as before. None lies across a road, a mountain path or the way out of a cave.
r("function pushOut(e,withObjs){",rd('hold.js')+"function pushOut(e,withObjs){")
r("      const D=OBJ[o.t]; if(!D.col) continue;\n      if(ey!==undefined&&(o.y-ey>2.4||","      const D=OBJ[o.t]; if(!D.col||D.top) continue;\n      if(ey!==undefined&&(o.y-ey>2.4||")
r("""      const cr=D.col*(D.top?o.s*1.15:o.s*Math.min(1.2,o.ys));
      const top=D.top?o.y-0.35*o.s+D.top*o.s*1.25:1e9;
""","""      const cr=D.col*o.s*Math.min(1.2,o.ys);
""")
r("""      if(d>=min) continue;
      if(e.y!==undefined&&e.y>=top-0.25){ if(d<cr*0.9+0.2) e.standTop=Math.max(e.standTop,top); continue; }
      if(d>0.0001){ e.x=o.x+dx/d*min; e.z=o.z+dz/d*min; }
    }
""","""      if(d>=min) continue;
      if(d>0.0001){ e.x=o.x+dx/d*min; e.z=o.z+dz/d*min; }
    }
    holdAll(e,ey);   // (edits174)
""")
# (a hop onto what lies low in your way, as onto a ledge; no rail at a boulder's edge)
r("top=mobFloor(ax,player.y+1.4,az,0.42), dh=top-player.y;","top=Math.max(mobFloor(ax,player.y+1.4,az,0.42),holdLow(ax,az,player.y)), dh=top-player.y;")
r("player.offBuilt=player.y>ground+0.9; player.offJump=false;","player.offBuilt=player.y>ground+0.9&&player.standTop!==HOLD.top; player.offJump=false;")
# (struck from its far end, a great one's middle is more than 7 m away)
r("o.t===BUSH||o.t===CLAY||o.t===WHEAT?0.8:o.t===LOG?1.2:0.55,o,'obj'); }\n","o.t===BUSH||o.t===CLAY||o.t===WHEAT?0.8:o.t===LOG?1.2:0.55,o,'obj'); }\n  holdNear(player.x,player.z,o=>{ if(Math.hypot(o.x-player.x,o.z-player.z)>=7) consider(o.x,o.z,o.s*1.1,o,'obj'); });\n")
r("onRoad(x,z,o.t===BOULDER?2.2:GEN>=14&&isWoody(t)?Math.max(0.9,OBJ[t].col*s*1.2+0.7):0.9)||(extra","(t===BOULDER||t===LOG?lieRoad(o):onRoad(x,z,GEN>=14&&isWoody(t)?Math.max(0.9,OBJ[t].col*s*1.2+0.7):0.9))||(extra")
r("    if(o.crag){ o.s=3+hash2(gx,gz,192)*4.5; o.ys=0.75+hash2(gx,gz,193)*0.9; o.y=h-o.s*0.25; }\n","    if(o.crag){ o.s=3+hash2(gx,gz,192)*4.5; o.ys=0.75+hash2(gx,gz,193)*0.9; o.y=h-o.s*0.25; if(!o.cleared&&(lieRoad(o)||(CITIES.length&&cityClearOf(x,z,lieReach(o)-3)))){ o.alive=false; o.cleared=true; } }\n")
r("  for(const f of featuresIn(x0,x0+CHUNK,z0,z0+CHUNK)) for(const p of f.ores){","  if(GEN>=23) for(const f of features) if(f.mouth&&Math.abs(f.mouth.x-x0-CHUNK/2)<60&&Math.abs(f.mouth.z-z0-CHUNK/2)<60){ const M=f.mouth, sx=Math.sin(M.face), cx=Math.cos(M.face); for(const o of objs) if(!o.cleared&&(o.t===BOULDER||o.t===LOG)){ const q=lieReach(o), dx=o.x-M.x, dz=o.z-M.z, al=dx*sx+dz*cx, pe=Math.abs(dx*cx-dz*sx); if(al>-2-q&&al<9+q&&pe<2.4+q){ o.alive=false; o.cleared=true; } } }   // (edits174)\n  for(const f of featuresIn(x0,x0+CHUNK,z0,z0+CHUNK)) for(const p of f.ores){")
r("    if(c.objs) for(const o of c.objs) if(!o.cleared&&!o.ore&&onRoad(o.x,o.z,o.t===BOULDER?2.2:isWoody(o.t)?1.6:0.9)){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; writeObj(o); }\n","    if(c.objs) for(const o of c.objs) if(!o.cleared&&!o.ore&&(o.t===BOULDER||o.t===LOG?lieRoad(o):onRoad(o.x,o.z,isWoody(o.t)?1.6:0.9))){ if(o.faded) unfade(o); o.alive=false; o.cleared=true; writeObj(o); }\n    for(let a=-1;a<2;a++) for(let b=-1;b<2;b++){ const q=(a||b)&&chunks.get(ck(c.cx+a,c.cz+b)); if(q&&q.objs&&!touched.has(ck(q.cx,q.cz))) for(const o of lieList(q)) if(!o.cleared&&!o.ore&&(o.t===BOULDER||o.t===LOG)&&lieRoad(o)) objOff(o); }   // (edits174: one of the next square may reach over)\n")

# 5. "when I jump on top of a table, I'm able to see through the roof and the ceiling, which I don't like". Under a home's ceiling a jump ends at it, and where you
# stand too high for your height your eyes stay a hand's breadth under it.
r("function updateInteriors(){","""// how high the underside of what is over you is, in the home you are in: its ceiling, the next one where a stair goes up through it, the slope of its wing's roof
function roofOver(e){ const h=e.inHouse; if(!h||h.kind!=='house') return 1e9; const dx=e.x-h.x, dz=e.z-h.z, c=Math.cos(h.ry), s=Math.sin(h.ry), lx=dx*c-dz*s, lz=dx*s+dz*c, y=e.y-h.y, fl=h.fl||1;
  if(e.inWing){ const W=wingOf(h); return h.y+wingY(W,Math.min(lx+0.12,W.x1-HT))-ROOF_T.board; }
  for(let i=1;i<=fl;i++){ const u=2.8*i+0.08; if(y>u-0.9) continue; if(i<fl){ const S=i===2?stairOf2(h):stairOf(h); if(i===2?lx>S.x0-0.07&&lz>S.zt:lx<S.x1+0.07&&lz>S.zt&&lz<S.zb+0.05) continue; } return h.y+u; } return 1e9; }
function updateInteriors(){""")
r("blockHead(player.x,player.y,player.z,0.42)||towerCeil(player))){","blockHead(player.x,player.y,player.z,0.42)||towerCeil(player)||player.y+1.99>roofOver(player))){")
r("ey=y0+((q?q.y:player.y)+1.24-y0)*SITK;","ey=Math.min(y0+((q?q.y:player.y)+1.24-y0)*SITK,roofOver(player)-0.16);")

# 6. "I want a door to open away from the player so that the door doesn't hit the player, period." A leaf swings out of either side of its frame, away from whoever
# opens it (parts/doors.js: d.way, doorOut, doorAway). The posts beside a front door stand clear of it wide open, and the little roof over a doorstep lies flatter, so
# that it passes under it.
r("put(B,box,D.dx+s*(D.dw/2+0.094),D.dh/2,z,0,0.212,D.dh+0.1,t+0.2,bc,0);","put(B,box,D.dx+s*(D.dw/2+0.105),D.dh/2,z,0,0.19,D.dh+0.1,t+0.2,bc,0);")
r("pentPieces(hw,0.98,0.46,0,0,{k:0.8})","pentPieces(hw,0.98,0.31,0,0,{k:0.8})")
# (a balcony's two posts hung in the air under it, one of them before the door: now struts carry it from the wall, clear of the doorway)
r("for(const sx of [-0.8,0.8]) put(B,fb,sx,g-0.45,bz+0.35,0,0.1,0.9,0.1,bc,H); }","PSURF=2; for(const sx of [-1,1]){ let x=sx*1.067; if(D&&Math.abs(x-D.dx)<D.dw/2+0.3) x=D.dx+(x<D.dx?-1:1)*(D.dw/2+0.3); if(Math.abs(x)<1.16) put(B,bitOf('balstrut',S=>S.stick([0,0.02,0.03],[0,0.9,0.86],0.09,0.1,13,'az')),x,g-0.97,od/2,0,1,1,1,bc,H); } PSURF=undefined; }")
# (and on a table, a chest or a bed you stand: until now you slid off it)
r("function houseWalls(h,main){","const standsOn=b=>b[5]!==undefined&&Math.min(b[2],b[3])>=0.2&&[0.13,3,5.8,8.6].some(f=>b[5]-f>0.3&&b[5]-f<1.3&&(b[4]===undefined?f<1:b[4]>f-0.6&&b[4]<f+0.3))||undefined;\nfunction houseWalls(h,main){")
r("fx:w[6]?1:undefined}); }","fx:w[6]?1:undefined,walk:standsOn(w)}); }")
r("hi:b[5]===undefined?undefined:h.y+b[5]}); }","hi:b[5]===undefined?undefined:h.y+b[5],walk:standsOn(b)}); }")
# (land dug or packed round a stone: what of it shows is worked out anew)
r("function settleObj(o){\n","function settleObj(o){\n  HOLD.S.delete(o);\n")
