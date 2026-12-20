// (edits47) Frame reports (the owner, 20 December: "It's literally unplayable because it's so choppy and so laggy"). The
// tests draw with software graphics and cannot see the owner's laptop, so on the live site the page sends its own server a
// short report every 30 s of play: how the last 30 s of frames came (the frame meter's own record, `FM`, now kept whether
// or not the meter shows), the game's own work, the drawing size it settled at, the graphics card's name and the screen,
// and whether it plays alone, hosts or joins. No name, id or world code. The Worker writes it to its log (server/src/perf.js).
const PERF={on:location.protocol==='https:',next:0,gpu:undefined};
function perfGpu(){
  if(PERF.gpu!==undefined) return PERF.gpu;
  try{ const gl=renderer.getContext(), e=gl.getExtension('WEBGL_debug_renderer_info'); PERF.gpu=String(e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)).slice(0,140); }catch(e){ PERF.gpu='?'; }
  return PERF.gpu;
}
function perfTick(now){
  if(!PERF.on||!running||document.hidden){ PERF.next=0; return; }
  if(!PERF.next){ PERF.next=now+30000; return; }   // the first report 30 s into play (a world's first seconds are slow on every machine)
  if(now<PERF.next) return; PERF.next=now+30000;
  const N=FM.t.length; let i=N; while(i>0&&now-FM.t[i-1]<=30000) i--;
  const iv=FM.iv.slice(i).sort((a,b)=>a-b), cpu=FM.cpu.slice(i).sort((a,b)=>a-b);
  if(!iv.length) return;
  const q=(a,p)=>Math.round(a[Math.min(a.length-1,Math.floor(a.length*p))]*10)/10;
  let hitch=0; for(const x of iv) if(x>50) hitch++;
  const mem=performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):0;
  const o={k:'perf',b:47,n:iv.length,p50:q(iv,0.5),p90:q(iv,0.9),p99:q(iv,0.99),max:Math.round(iv[iv.length-1]),hitch,
    cpu:q(cpu,0.5),cpu90:q(cpu,0.9),lvl:QUAL.lvl,pr:Math.round(renderer.getPixelRatio()*100)/100,ema:Math.round(QUAL.ema*10)/10,
    w:innerWidth,h:innerHeight,dpr:window.devicePixelRatio||1,gpu:perfGpu(),fx:POST.on?1:0,grass:MDW.on?1:0,
    mp:net.active?(net.isHost?'host':'guest'):'solo',np:net.active?1+MP.avatars.size:1,mobs:mobs.length,structs:structs.length,heap:mem,
    cores:navigator.hardwareConcurrency||0};
  try{ fetch('/perf',{method:'POST',body:JSON.stringify(o),keepalive:true}).catch(()=>{}); }catch(e){}
}
