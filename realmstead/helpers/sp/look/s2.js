document.getElementById('hud').style.visibility='hidden';
const c=__c, h=c.houses.filter(h=>h.style==='plain'&&!h.shop&&h.fl===2)[0]||c.houses.find(h=>h.style==='plain'); __sky(0.27);
const f=h.ry, d=h.d/2+7; __go(h.x+Math.sin(f)*d+Math.cos(f)*3,h.z+Math.cos(f)*d-Math.sin(f)*3); realmstead.player.face=f+Math.PI; __cam(5,0.10,f+Math.PI+0.35); await __settle(40); return [h.style,h.fl];
