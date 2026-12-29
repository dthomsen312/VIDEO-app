document.getElementById('hud').style.visibility='hidden';
const R=realmstead,P=R.player,c=__c; __sky(0.27); const d=c.decor.filter(d=>d.k==='tree').sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))[1]; const a=Math.atan2(c.x-d.x,c.z-d.z);
__go(d.x+Math.sin(a)*6.5,d.z+Math.cos(a)*6.5); P.face=a+Math.PI; __cam(5.2,0.12,a+Math.PI+0.2); await __settle(50); return [c.decor.filter(d=>d.k==='tree').length,(c.outsk||[]).filter(o=>o.t==='tree').length];
