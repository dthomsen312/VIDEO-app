const R=realmstead, P=R.player;
window.__sky=d=>{ R.setTime(Math.floor(R.time)+d); const w=R.weather; w.kind='clear'; w.until=R.time+1; w.amt=0; };
window.__settle=async(n=40)=>{ for(let i=0;i<n;i++){ P.hp=100; P.food=90; P.warm=100; __pump(1,16.7); if(i%25===0) await new Promise(r=>setTimeout(r,0)); } };
window.__view=async(x,z,yaw,o={})=>{ __sky(o.t||0.36); P.x=x; P.z=z; P.y=R.groundAt(x,z)+0.02+(o.up||0); P.vx=P.vz=P.vy=0; R.cam.dist=o.dist||5; R.cam.pitch=o.pitch===undefined?0.1:o.pitch; R.cam.yaw=P.face=yaw; for(let k=0;k<(o.n||260);k+=20){ P.x=x; P.z=z; if(o.up) P.y=R.groundAt(x,z)+o.up; await __settle(20); } __sky(o.t||0.36); document.getElementById('hud').style.display='none'; return {y:+P.y.toFixed(1), g:+R.groundAt(x,z).toFixed(1)}; };
// (the wind, the sky and the water run on the real clock: at two seconds a frame here they would leap and smear, so they go a sixtieth of a second a draw)
if(!window.__wt){ window.__wt=[100]; for(const o of [__E('windU').time,__E('skyU').uTime,__E('WATR').U.uT]) if(o) Object.defineProperty(o,'value',{configurable:true,get:()=>__wt[0],set:()=>{}}); const f=R.renderer.render.bind(R.renderer); const p0=window.__pump; window.__pump=(n=1,dt=33)=>{ let r; for(let i=0;i<n;i++){ __wt[0]+=1/60; r=p0(1,dt); } return r; }; }
return 'ok';
