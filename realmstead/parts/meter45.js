// (edits45) The frame meter: the owner's own frames, read on their own machine (the owner, 20 December: "Feels so choppy
// right now"). Switched on in the pause panel (Frame meter), remembered; while playing a small panel by the menu shows the
// frames a second (the median frame of the last 2 s), the slowest frame of the last 5 s, the hitches (frames over 50 ms)
// of the last minute, the game's own work per frame (the frame's time in `frame`, drawing calls included, not the
// graphics card's) and the sharpness the game has settled on (`QUAL`). Where frames are slow, a line says which is the limit.
const FM={on:false,el:null,iv:[],cpu:[],t:[],shown:0,last:-1};
try{ FM.on=localStorage.getItem('realmstead.fps')==='on'; }catch(e){}
function fmLabel(){ $('fps-toggle').textContent='Frame meter: '+(FM.on?'on':'off'); if(FM.el) FM.el.style.display=FM.on?'':'none'; }
$('fps-toggle').addEventListener('click',()=>{ FM.on=!FM.on; FM.last=-1; FM.shown=0; FM.iv.length=FM.cpu.length=FM.t.length=0; try{ localStorage.setItem('realmstead.fps',FM.on?'on':'off'); }catch(e){} fmLabel(); });
fmLabel();
function fmTick(now,cpu){
  if(!FM.el){ const d=document.createElement('div'); d.id='fpsmeter';
    d.style.cssText='position:absolute;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(70px + env(safe-area-inset-bottom,0px));background:rgba(20,16,12,.72);color:#efe3c6;font:600 12px ui-monospace,Menlo,Consolas,monospace;padding:4px 9px;border-radius:8px;pointer-events:none;white-space:pre;text-align:right;z-index:7';
    $('hud').appendChild(d); FM.el=d; }
  if(FM.last>=0){ FM.iv.push(now-FM.last); FM.cpu.push(cpu); FM.t.push(now); }
  FM.last=now;
  let k=0; while(k<FM.t.length&&now-FM.t[k]>60000) k++;
  if(k){ FM.iv.splice(0,k); FM.cpu.splice(0,k); FM.t.splice(0,k); }
  if(now-FM.shown<500) return; FM.shown=now;
  const N=FM.t.length; if(!N){ FM.el.textContent='…'; return; }
  const from=ms=>{ let i=N-1; while(i>0&&now-FM.t[i-1]<=ms) i--; return i; }, i2=from(2000), i5=from(5000);
  const med=(a,i)=>{ const b=a.slice(i).sort((x,y)=>x-y); return b[b.length>>1]||0; }, mIv=med(FM.iv,i2), mCpu=med(FM.cpu,i2);
  let worst=0, hitches=0; for(let i=i5;i<N;i++) if(FM.iv[i]>worst) worst=FM.iv[i]; for(let i=0;i<N;i++) if(FM.iv[i]>50) hitches++;
  const f=mIv>0?1000/mIv:0, fps=f<10?f.toFixed(1):Math.round(f), sharp=Math.round(QUAL.steps[QUAL.lvl][0]*100);
  const lim=mIv>22?(mCpu<mIv*0.45?'\ndrawing is the limit':mCpu>mIv*0.75?'\nthe game\u2019s work is the limit':''):'';
  FM.el.textContent=fps+' fps · slowest '+Math.round(worst)+' ms · hitches '+hitches+'/min\ngame '+(mCpu<10?mCpu.toFixed(1):Math.round(mCpu))+' ms · sharpness '+sharp+'%'+lim;
}
