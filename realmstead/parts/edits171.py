# The owner, 29 December: "When I'm holding the sword in my hand, it doesn't actually look like my hand is holding the sword." and "I want you to be able to
# get animals to stop following you by clicking E again on each one".
# 1. The grip, the elbow that follows the hand and the blows a wrist can do are in parts/hands.js (HAND_GRIP, handReach, HAND_BLOW).

# 2. E on a beast: the one you look at. One that follows you is let go and stays where it stands, grazing, and does not shy from you while you are by it or
# for a while after; the others go on following. E once more and it follows again. A friend asks the host for it.
r("function leadAnimal(m){ if(net.guest()){ net.req({op:'lead',id:m.id}); m.led=MY_ID; } else leadBy(m,MY_ID); }\n","""function leadAnimal(m){ if(net.guest()){ net.req({op:'lead',id:m.id}); m.led=MY_ID; } else leadBy(m,MY_ID); }
function leadOff(m,uid){ if(!m||m.dead||!m.led||m.led!==uid) return; m.led=null; m.goal=null; m.flee=0; m.moving=false; m.think=rand(2,5); m.stayT=20; m.lair={x:m.x,z:m.z}; }   // (edits171) told to stay
function leaveAnimal(m){ if(net.guest()){ net.req({op:'lead',id:m.id,off:1}); m.led=0; } else leadOff(m,MY_ID); }
""")
r("leadReach(m)+2.5) leadBy(m,uid); return; }","leadReach(m)+2.5){ if(d.off) leadOff(m,uid); else leadBy(m,uid); } return; }")
r("  for(const m of mobs){ if(m.dead||!HERD[m.kind]||m.pen||m.led||m.fac||m.tamed) continue; const d=Math.hypot(m.x-player.x,m.z-player.z); if(d<ad&&d<leadReach(m)){ ad=d; am=m; } }\n","""  const sx=Math.sin(cam.yaw), sz=Math.cos(cam.yaw);   // (edits171) the one you look at, whether it follows you or not; one that follows is let go only when looked at
  for(const m of mobs){ if(m.dead||!HERD[m.kind]||m.pen||(m.led&&m.led!==MY_ID)||m.fac||m.tamed) continue; const dx=m.x-player.x, dz=m.z-player.z, d=Math.hypot(dx,dz); if(d>=leadReach(m)) continue; const c=(dx*sx+dz*sz)/Math.max(d,0.01); if(m.led&&c<0.5) continue; const e=(1-c)*12+d*0.35; if(e<ad){ ad=e; am=m; } }
""")
r("  if(am&&!player.riding){ const k=key(); if(k) acts.push({key:k,label:'Lead the '+am.kind,","  if(am&&am.led&&!player.riding){ const k=key(); if(k) acts.push({key:k,label:'Let the '+am.kind+' stay',ok:true,run:()=>leaveAnimal(am)}); }\n  else if(am&&!player.riding){ const k=key(); if(k) acts.push({key:k,label:'Lead the '+am.kind,")
r("  if(m.led&&ledStep(m,F,dt)) return;   // (edits135) led home, or kept in a paddock\n","""  if(m.led&&ledStep(m,F,dt)) return;   // (edits135) led home, or kept in a paddock
  if(m.stayT>0) m.stayT=m.flee>0?0:dp<F.shy+2?20:m.stayT-dt;   // (edits171) told to stay: used to you while you are near and for twenty seconds more, unless it is struck
  if(m.stayT>0&&!m.goal&&m.think>0){ m.moving=false; return; }
""")
r("  } else if(dp<F.shy||m.flee>0){ away(F.run*uphillK(","  } else if((dp<F.shy&&!(m.stayT>0))||m.flee>0){ away(F.run*uphillK(")
