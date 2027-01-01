// ================= drawing a house: the hand over the plan (docs/blueprint.md, part C; the half that knows no page) =================
// What lies under the pointer, and what a press, a drag and a key mean there. A stroke becomes a list of the plan's own acts (parts/plan.js), is done whole or not at all, and is one
// step back. plhAct(H) says at any moment what letting go would do: { q the plan as it would be, or no the word against it, show what to draw under the hand }.
// Lengths in metres in the plan's frame, on the floor of the storey one draws in (H.s). tests/unit/planhand.test.mjs runs this with plan.js in node.
const PLH={ TOOLS:['room','wall','open','stair','roof','thing','look'], ON:0.35, WALL:0.6, REACH:0.95, SEEK:9, WAY:0.85, KIND:{room:'',wall:'w',open:'d',stair:'s',roof:'gable',thing:'bed',look:'frame'} };
const plhNew=(p,W)=>({p,W:W||null,s:0,tool:'room',kind:Object.assign({},PLH.KIND,{look:p.m}),g:2,turn:0,spin:0,free:false,back:[],fore:[],at:[0,0],from:null,o:{},size:()=>[1,0.6],pitch:false});
function plhTool(H,t,k){ if(!PLH.TOOLS.includes(t)) return; if(H.tool!==t||(k!==undefined&&H.kind[t]!==k)){ H.free=false; H.spin=0; } H.tool=t; if(k!==undefined) H.kind[t]=k; H.from=null; }
function plhAim(H,x,z,o){ H.at=[x,z]; H.o=o||{}; }
function plhDown(H){ H.from=H.at.slice(); }
function plhDrop(H){ H.from=null; }
// lets go: null when it is done (or there was nothing to do), else the word against it
function plhUp(H){ const r=plhAct(H); H.from=null; if(!r) return null; if(!r.q) return r.no||null; plhSet(H,r.q); return null; }
function plhSet(H,q,same){ if(q===H.p) return; if(!same){ H.back.push(H.p); if(H.back.length>200) H.back.shift(); } H.fore.length=0; H.p=q; H.pitch=!!same||false; H.s=Math.min(H.s,q.s.length); }
function plhUndo(H){ if(!H.back.length) return; H.fore.push(H.p); H.p=H.back.pop(); H.from=null; H.pitch=false; H.s=Math.min(H.s,H.p.s.length); }
function plhRedo(H){ if(!H.fore.length) return; H.back.push(H.p); H.p=H.fore.pop(); H.from=null; H.pitch=false; }
function plhStorey(H,d){ H.s=Math.max(0,Math.min(H.s+d,H.p.s[0].r.length?H.p.s.length:0,(H.W&&H.W.storeys||2)-1)); H.from=null; }
// the wheel: turns a stair by quarters, a thing by fifteen degrees, makes a roof steeper; false where it means nothing here (the view comes nearer then)
function plhWheel(H,n){ if(H.tool==='stair') H.turn=(H.turn+n+4)&3; else if(H.tool==='thing'){ H.spin=(H.spin+n+24)%24; H.free=true; } else if(H.tool==='roof'){ const v=Math.max(0.4,Math.min(1.6,Math.round((H.p.r.p+n*0.05)*100)/100)), q=plnDo(H.p,['roof','p',v]), same=H.pitch; plhSet(H,q,same); H.pitch=true; } else return false; return true; }

// ---- what is there ----
const plhTry=(p,acts,W)=>{ let q=p; for(const a of acts){ const no=plnCan(q,a,W); if(no) return {no}; q=plnDo(q,a); } return {q,acts}; };
const plhId=(M,x,z)=>{ const i=Math.floor(x*2), j=Math.floor(z*2); return !M||i<0||j<0||i>63||j>63?0:M[plnK(i,j)]; };
const plhMany=p=>p.s.reduce((n,S)=>n+new Set(S.r.map(r=>r[0])).size,0);
const plhSnap=(v,g)=>Math.round(v*2/g)*g, plhRoomRects=(p,s,id)=>p.s[s].r.filter(r=>r[0]===id).map(r=>r.slice(1));
// the wall nearest to a place: [wall, how far off, where along it (from its beginning)]
function plhWall(H,x,z,reach,p=H.p){ const L=(plnShape(p).W[H.s]||{L:[]}).L; let b=null, bd=reach; for(const w of L){ const d=Math.abs(w.dir?x-w.x0:z-w.z0), u=w.dir?z-w.z0:x-w.x0, n=w.n*0.5, over=Math.max(0,-u,u-n); if(over>0.3) continue; if(d+over<bd){ bd=d+over; b=[w,d,Math.max(0,Math.min(n,u))]; } } return b; }
// that wall and those that go on from it in one line: between the same two rooms, or (all) along the whole side
function plhLine(H,w,all){ const L=plnShape(H.p).W[H.s].L.filter(v=>v.dir===w.dir&&(w.dir?v.x0===w.x0:v.z0===w.z0)&&(all?!v.a===!w.a&&!v.b===!w.b:v.a===w.a&&v.b===w.b)), c=v=>w.dir?[v.z0,v.z1]:[v.x0,v.x1], on=[w]; for(let go=true;go;){ go=false; for(const v of L) if(!on.includes(v)&&on.some(u=>c(u)[0]===c(v)[1]||c(u)[1]===c(v)[0])){ on.push(v); go=true; } } return on; }
// the same as few stretches: [x, z, cells long]
const plhRuns=L=>{ const o=[]; for(const v of L.map(w=>[Math.round(w.x0*2),Math.round(w.z0*2),w.n,w.dir,w.a,w.b]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])){ const l=o[o.length-1]; if(l&&l[4]===v[4]&&l[5]===v[5]&&(v[3]?l[1]+l[2]===v[1]:l[0]+l[2]===v[0])) l[2]+=v[2]; else o.push(v); } return o; };
function plhOpenAt(H,x,z){ const h=plhWall(H,x,z,PLH.WALL); if(!h) return -1; const [w,,u]=h; let b=-1, bd=9; H.p.s[H.s].o.forEach((o,i)=>{ if(plnWallOf(plnShape(H.p),H.s,o[0],o[1],o[2])!==w) return; const [a,c]=plnWide(w,o), d=Math.max(0,a-u,u-c); if(d<0.2&&d<bd){ bd=d; b=i; } }); return b; }
const plhIn=(r,x,z)=>x*2>=r[0]&&x*2<r[0]+r[2]&&z*2>=r[1]&&z*2<r[1]+r[3];
// a stair of this storey, or the hole of one that comes up into it: [storey, its number]
function plhStairAt(H,x,z){ for(const s of [H.s,H.s-1]) if(H.p.s[s]){ const i=H.p.s[s].t.findIndex(t=>{ const q=plnStair(t); return plhIn(s===H.s?q.r:q.hole,x,z); }); if(i>=0) return [s,i]; } return null; }
// what a thing covers: [x, z, half its width, half its depth, its angle]; and whether two of them stand in each other
const plhFoot=(H,f)=>{ const k=H.size(f[1])||[1,0.6]; return [f[2]*0.25,f[3]*0.25,k[0]/2,k[1]/2,f[4]*Math.PI/12,k[2]]; };
function plhClash(A,B,by=0.05){ for(const t of [A[4],A[4]+Math.PI/2,B[4],B[4]+Math.PI/2]){ const c=Math.cos(t), s=Math.sin(t), r=q=>Math.abs(Math.cos(t-q[4]))*q[2]+Math.abs(Math.sin(t-q[4]))*q[3]; if(Math.abs((A[0]-B[0])*c-(A[1]-B[1])*s)>=r(A)+r(B)-by) return false; } return true; }
// before a doorway, on both sides of it, it stays free as deep as a step: what such a place covers; and is this thing of the plan in it?
const plhWay=o=>{ const w=PLN.OPEN[o[3]][0]/2; return o[0]?[o[1]*0.25,o[2]*0.25,PLH.WAY,w,0]:[o[1]*0.25,o[2]*0.25,w,PLH.WAY,0]; }, plhInWay=(H,o,f)=>{ const q=plhFoot(H,f); return PLN.WAY.includes(o[3])&&!q[5]&&plhClash(q,plhWay(o)); };
function plhThingAt(H,x,z){ let b=-1, bd=9; H.p.f.forEach((f,i)=>{ if(f[0]!==H.s) return; const q=plhFoot(H,f), c=Math.cos(q[4]), s=Math.sin(q[4]), dx=x-q[0], dz=z-q[1], u=Math.abs(dx*c-dz*s), v=Math.abs(dx*s+dz*c); if(u>Math.max(q[2],0.2)||v>Math.max(q[3],0.2)) return; const d=q[2]*q[3]; if(d<bd){ bd=d; b=i; } }); return b; }

// ---- what letting go would do ----
function plhAct(H){ return PLHDO[H.tool](H); }
const PLHDO={
  room(H){ const {p,g,o,from:f}=H, s=Math.min(H.s,p.s.length), G=plnShape(p), M=G.M[s], [x,z]=H.at;
    if(o.x){ const id=plhId(M,x,z); return id?Object.assign(plhTry(p,[['lay',s,plhRoomRects(p,s,id),-1]],H.W),{show:{away:1,room:id}}):null; }
    if(o.move){ const id=plhId(M,...(f||H.at)); if(!id) return null; const dx=f?plhSnap(x-f[0],g):0, dz=f?plhSnap(z-f[1],g):0; return dx||dz?Object.assign(plhTry(p,[['move',s,id,dx,dz]],H.W),{show:{room:id,by:[dx*0.5,dz*0.5]}}):{show:{room:id}}; }
    // a wall under the hand, pulled straight, moves; pulled aslant it is the beginning of a new room
    const h=M?plhWall(H,...(f||H.at),PLH.ON):null; if(h){ const w=h[0], across=f?(w.dir?x-f[0]:z-f[1]):0, along=f?Math.abs(w.dir?z-f[1]:x-f[0]):0;
      if(!f||along<=1||along<Math.abs(across)*0.35){ const R=plhRuns(plhLine(H,w,o.wide)), line=w.dir?w.x0:w.z0, show=by=>({push:{dir:w.dir,runs:R.map(r=>[r[0]*0.5,r[1]*0.5,r[2]*0.5]),by:by*0.5},say:Math.abs(by*0.5)+' m'}); let by=f?plhSnap((w.dir?x:z)-line,g):0, no=null; const by0=by, d=by>0?g:-g;
        for(;by;by-=d){ const r=plhTry(p,R.map(q=>['push',s,w.dir,q[0],q[1],q[2],by]),H.W); if(r.q&&plhMany(r.q)<plhMany(p)){ no=no||['Small',s,x,z]; continue; } if(r.q) return Object.assign(r,{show:show(by)}); no=no||r.no; } return {no:by0?no:null,show:show(0)}; } }
    if(!f) return {show:{at:[plhSnap(x,g)*0.5,plhSnap(z,g)*0.5]}};
    const W=H.W&&H.W.w||PLN.SIZE, D=H.W&&H.W.d||PLN.SIZE, c=(v,m)=>Math.max(0,Math.min(m,plhSnap(v,g))), x0=Math.min(c(f[0],W),c(x,W)), x1=Math.max(c(f[0],W),c(x,W)), z0=Math.min(c(f[1],D),c(z,D)), z1=Math.max(c(f[1],D),c(z,D));
    const say=(x1-x0)*0.5+' × '+(z1-z0)*0.5+' m', sg=(a,b)=>a>b?0.4:-0.4, home=plhId(M,f[0]+(h?sg(x,f[0]):0),f[1]+(h?sg(z,f[1]):0)), B=s?G.M[s-1]:null, heavy=PLN.MAKE[(home&&p.s[s].m[home])||p.m].heavy, T=new Int16Array(4356); let n=0;
    for(let j=z0;j<z1;j++) for(let i=x0;i<x1;i++){ const k=plnK(i,j); if((M?M[k]:0)!==home||(B&&!B[k]&&(heavy||![k-1,k+1,k-66,k+66,k-65,k-67,k+65,k+67].some(q=>B[q]>0)))) continue; T[k]=1; n++; }
    const show={rects:[[x0*0.5,z0*0.5,(x1-x0)*0.5,(z1-z0)*0.5]],say}; if(!n) return {no:x1>x0&&z1>z0?[B?'In the air':'Taken',s,x0*0.5,z0*0.5]:null,show}; plhLargest(T); const R=plnRects(T).map(r=>r.slice(1)); show.rects=R.map(r=>r.map(v=>v*0.5));
    if(x1-x0<PLN.ROOM||z1-z0<PLN.ROOM) return {no:['Small',s,x0*0.5,z0*0.5],show}; return Object.assign(plhTry(p,[['lay',s,R,0]],H.W),{show}); },
  wall(H){ const {p,g,o,from:f,s}=H, k=H.kind.wall, G=plnShape(p), M=G.M[s], [x,z]=H.at; if(!M) return null; const drawn=f&&Math.hypot(x-f[0],z-f[1])>0.45, h=plhWall(H,...(f||H.at),PLH.WALL), set=(R,dir,kind)=>plhTry(p,R.map(r=>['edge',s,dir,r[0],r[1],r[2],kind]),H.W), see=(R,dir)=>({line:{dir,runs:R.map(r=>[r[0]*0.5,r[1]*0.5,r[2]*0.5])}});
    if(o.x){ if(!h) return null; const w=h[0], R=plhRuns(plhLine(H,w)), show=Object.assign(see(R,w.dir),{away:1}); if(w.a===w.b) return Object.assign(set(R,w.dir,''),{show}); if(!w.a||!w.b) return null; const n=id=>p.s[s].r.reduce((v,r)=>v+(r[0]===id?r[3]*r[4]:0),0), [to,it]=n(w.a)>=n(w.b)?[w.a,w.b]:[w.b,w.a]; return Object.assign(plhTry(p,[['lay',s,plhRoomRects(p,s,it),to]],H.W),{show}); }
    if(k!=='w'||!drawn){ if(!h) return k!=='w'&&f?{no:['No wall',s,x,z]}:null; const w=h[0]; let R=plhRuns(plhLine(H,w)); if(k==='w'&&!w.kind) return null; if(drawn){ const a=plhSnap(w.dir?f[1]:f[0],1), b=plhSnap(w.dir?z:x,1); R=R.map(r=>{ const u=w.dir?r[1]:r[0], lo=Math.max(u,Math.min(a,b)), hi=Math.min(u+r[2],Math.max(a,b)); return hi>lo?(w.dir?[r[0],lo,hi-lo]:[lo,r[1],hi-lo]):null; }).filter(Boolean); if(!R.length) return null; } return Object.assign(set(R,w.dir,k==='w'?(w.a===w.b?'w':''):k),{show:see(R,w.dir)}); }
    // a line drawn: as far as one room goes on both its sides; an end that all but meets a wall meets it
    const dir=Math.abs(x-f[0])>=Math.abs(z-f[1])?0:1, c=plhSnap(dir?(f[0]+x)/2:(f[1]+z)/2,g), a=plhSnap(dir?f[1]:f[0],g), b=plhSnap(dir?z:x,g), E=G.E[s], at=i=>dir?plnK(c,i):plnK(i,c), id=i=>i<0||i>63||c<1||c>63?0:M[at(i)-(dir?1:66)]===M[at(i)]?M[at(i)]:0, lo0=Math.min(a,b), hi0=Math.max(a,b); let m=-1; for(let i=0;i<hi0-lo0&&m<0;i++){ const t=(lo0+hi0>>1)+(i&1?-(i+1>>1):i>>1); if(t>=lo0&&t<hi0&&id(t)) m=t; } if(m<0) return {no:hi0>lo0?['No room',s,x,z]:null};
    const r=id(m); let lo=m, hi=m+1; while(lo>lo0&&id(lo-1)===r) lo--; while(hi<hi0&&id(hi)===r) hi++; for(let i=0;i<2&&lo>0&&id(lo-1)===r;i++) if(id(lo-1-(1-i))!==r) lo--; for(let i=0;i<2&&id(hi)===r;i++) if(id(hi+(1-i))!==r) hi++;
    const line=[dir?c:lo,dir?lo:c,hi-lo], show=Object.assign(see([line],dir),{say:(hi-lo)*0.5+' m'}), cut=new Set(); for(let i=lo;i<hi;i++) cut.add(dir*4356+at(i)); const side=plhFlood(M,E,at(m),cut); if(side[at(m)-(dir?1:66)]) return Object.assign(set([line],dir,'w'),{show});
    const other=plhFlood(M,E,at(m)-(dir?1:66),cut), n=T=>T.reduce((v,q)=>v+q,0), T=n(side)<=n(other)?side:other; return Object.assign(plhTry(p,[['lay',s,plnRects(T).map(q=>q.slice(1)),0]],H.W),{show}); },
  open(H){ const {p,o,from:f,s}=H, [x,z]=H.at; if(!p.s[s]) return null; if(o.x){ const i=plhOpenAt(H,x,z); return i<0?null:Object.assign(plhTry(p,[['shut',s,i]],H.W),{show:{open:p.s[s].o[i].slice(),away:1}}); }
    const held=f?plhOpenAt(H,...f):-1, far=f&&Math.hypot(x-f[0],z-f[1])>0.2; if(held>=0&&!far) return {show:{open:p.s[s].o[held].slice()}}; const take=held>=0?[['shut',s,held]]:[], q=held>=0?plnDo(p,take[0]):p, kind=held>=0?p.s[s].o[held][3]:H.kind.open, h=plhWall(H,x,z,PLH.REACH,q); if(!h) return {no:f?['No wall',s,x,z]:null,show:{lost:kind,at:[x,z]}};
    const w=h[0], G=plnShape(q), steps=q.s.map(S=>S.t), flip=(w.dir?x>w.x0:z>w.z0)?1:0, put=v=>w.dir?[1,Math.round(w.x0*4),v,kind,flip]:[0,v,Math.round(w.z0*4),kind,flip], u0=Math.round((w.dir?w.z0:w.x0)*4), n=w.n*2;
    if(o.wide&&held<0){ const c=Math.max(1,Math.floor(n*0.25/(PLN.OPEN[kind][0]+1.4))), L=[], has=q.s[s].o.slice(); for(let i=0;i<c;i++){ const v=put(u0+Math.round((i+0.5)*n/c)); if(!plnOpenBad(G,s,v,has,steps)&&!q.f.some(t=>t[0]===s&&plhInWay(H,v,t))){ has.push(v); L.push(v); } } if(L.length) return Object.assign(plhTry(p,L.map(v=>['open',s,...v]),H.W),{show:{opens:L}}); }
    const m=u0+Math.round(h[2]*4); let no=''; for(let i=0;i<=PLH.SEEK*2;i++){ const v=m+(i&1?i+1>>1:-(i>>1)); if(v<u0||v>u0+n) continue; const c=put(v), t=plnOpenBad(G,s,c,q.s[s].o,steps)||(q.f.some(v=>v[0]===s&&plhInWay(H,c,v))?'Blocked':''); if(!t) return Object.assign(plhTry(p,[...take,['open',s,...c]],H.W),{show:{open:c}}); no=no||t; } return {no:[no||'Blocked',s,x,z],show:{open:put(Math.max(u0,Math.min(u0+n,m))),bad:1}}; },
  stair(H){ const {p,o,s}=H, [x,z]=H.at; if(!p.s[s]) return null; if(o.x){ const t=plhStairAt(H,x,z); return t?Object.assign(plhTry(p,[['down',t[0],t[1]]],H.W),{show:{stair:p.s[t[0]].t[t[1]].slice(),away:1}}):null; }
    const G=plnShape(p), id=plhId(G.M[s],x,z), kind=H.kind.stair, [w,l]=PLN.STAIR[kind], r=H.turn&1?[l,w]:[w,l], cx=Math.round(x*2-r[0]/2), cz=Math.round(z*2-r[1]/2), bare=[kind,cx,cz,H.turn]; if(!id) return {no:H.from?['No room',s,x,z]:null,show:{stair:bare,bad:1}};
    // a stair into nothing brings the floor above with it, over the room it stands in
    const up=G.M[s+1]&&plhRoomRects(p,s,id).some(q=>!plnEach(q,(i,j)=>!G.M[s+1][plnK(i,j)])), first=up?[]:[['lay',s+1,plhRoomRects(p,s,id),0]], base=first.length?plhTry(p,first,H.W):{q:p}; if(!base.q) return {no:base.no,show:{stair:bare,bad:1}};
    const g=plnShape(base.q), T=base.q.s.map(S=>S.t); let no=null; for(const e of [0,2,1,3]){ const n=(H.turn+e)&3, [a,b]=n&1?[l,w]:[w,l], ox=Math.round(x*2-a/2), oz=Math.round(z*2-b/2), C=[]; for(let j=-7;j<=7;j++) for(let i=-7;i<=7;i++) C.push([i*i+j*j,ox+i,oz+j]); C.sort((a,b)=>a[0]-b[0]); let tries=0;
      for(const [,i,j] of C){ const t=[kind,i,j,n], bad=plnStairBad(g,s,t,T); if(bad){ no=no||[bad,s,x,z]; continue; } const v=plhTry(p,[...first,['stair',s,...t]],H.W); if(v.q) return Object.assign(v,{show:{stair:t}}); no=v.no; if(++tries>8) break; } } return {no:no||['Blocked',s,x,z],show:{stair:bare,bad:1}}; },
  roof(H){ const k=H.kind.roof; return H.from?plhTry(H.p,[['roof',PLN.END.includes(k)?'g':'c',k]],H.W):null; },
  thing(H){ const {p,o,from:f,s}=H, [x,z]=H.at; if(!p.s[s]) return null; if(o.x){ const i=plhThingAt(H,x,z); return i<0?null:Object.assign(plhTry(p,[['take',i]],H.W),{show:{thing:p.f[i].slice(),away:1}}); }
    const held=f?plhThingAt(H,...f):-1, it=held>=0?p.f[held]:null; if(it&&Math.hypot(x-f[0],z-f[1])<0.15) return {show:{thing:it.slice()}}; const kind=it?it[1]:H.kind.thing, tx=it?it[2]*0.25+x-f[0]:x, tz=it?it[3]*0.25+z-f[1]:z, G=plnShape(p), M=G.M[s], id=plhId(M,x,z), k=H.size(kind)||[1,0.6]; if(!id) return {no:f?['No room',s,x,z]:null,show:{lost:kind,at:[x,z]}};
    // its back to the wall one holds it near; never through a wall
    const L=G.W[s].L.filter(w=>(w.a===id||w.b===id)&&w.kind!=='o'), side=w=>w.a===w.b?((w.dir?tx>w.x0:tz>w.z0)?1:-1):w.b===id?1:-1; let turn=it&&!H.free?it[4]:H.spin; if(!H.free){ let bd=k[1]/2+0.45; for(const w of L){ const d=Math.abs(w.dir?tx-w.x0:tz-w.z0), u=w.dir?tz-w.z0:tx-w.x0; if(u<-0.1||u>w.n*0.5+0.1||d>=bd) continue; bd=d; turn=w.dir?(side(w)>0?6:18):(side(w)>0?0:12); } }
    const t=turn*Math.PI/12, c=Math.abs(Math.cos(t)), q=Math.abs(Math.sin(t)), ex=(k[0]*c+k[1]*q)/2, ez=(k[0]*q+k[1]*c)/2, lo=[-1e9,-1e9], hi=[1e9,1e9]; for(const w of L){ const u=w.dir?tz-w.z0:tx-w.x0, e=w.dir?ez:ex, r=(w.dir?ex:ez)+w.th/2+0.02, i=w.dir?0:1, at=w.dir?w.x0:w.z0; if(u<-e+0.05||u>w.n*0.5+e-0.05||Math.abs((w.dir?tx:tz)-at)>r+0.6) continue; if(side(w)>0) lo[i]=Math.max(lo[i],at+r); else hi[i]=Math.min(hi[i],at-r); }
    const fit=(v,i)=>{ let n=Math.round(Math.max(lo[i],Math.min(hi[i],v))*4); if(n*0.25<lo[i]-1e-6) n++; if(n*0.25>hi[i]+1e-6) n--; return n; }, put=[s,kind,fit(tx,0),fit(tz,1),turn], show={thing:put}; if(lo[0]>hi[0]||lo[1]>hi[1]) return {no:['Blocked',s,x,z],show:Object.assign(show,{bad:1})};
    const me=plhFoot(H,put), rc=r=>[(r[0]+r[2]/2)*0.5,(r[1]+r[3]/2)*0.5,r[2]*0.25,r[3]*0.25,0]; if(!me[5]&&(p.f.some((v,i)=>i!==held&&v[0]===s&&!plhFoot(H,v)[5]&&plhClash(me,plhFoot(H,v)))||p.s[s].t.some(v=>plhClash(me,rc(plnStair(v).r)))||(s&&p.s[s-1].t.some(v=>plhClash(me,rc(plnStair(v).hole)))))) return {no:['Taken',s,x,z],show:Object.assign(show,{bad:1})}; if(p.s[s].o.some(v=>plhInWay(H,v,put))) return {no:['Blocked',s,x,z],show:Object.assign(show,{bad:1})};
    return Object.assign(plhTry(p,[...(it?[['take',held]]:[]),['put',...put]],H.W),{show}); },
  look(H){ const {p,s,o}=H, id=p.s[s]?plhId(plnShape(p).M[s],...H.at):0, show={room:id}; if(!id) return H.from?{no:['No room',s,...H.at],show}:null; return Object.assign(plhTry(p,[['make',s,o.wide?0:id,H.kind.look]],H.W),{show}); } };
// the cells one comes to from one of them without a wall between
function plhFlood(M,E,k0,cut){ const T=new Int16Array(4356), L=[k0], id=M[k0]; T[k0]=1; for(let i=0;i<L.length;i++){ const k=L[i]; for(const [q,e] of [[k-1,4356+k],[k+1,4357+k],[k-66,k],[k+66,k+66]]) if(!T[q]&&M[q]===id&&!cut.has(e)&&E.get(e)!=='w'){ T[q]=1; L.push(q); } } return T; }
// of a set in pieces only the largest stays
function plhLargest(T){ const E=new Map(), cut=new Set(), seen=new Uint8Array(4356); let best=null, n=0; for(let k=67;k<4290;k++) if(T[k]&&!seen[k]){ const F=plhFlood(T,E,k,cut); let c=0; for(let i=0;i<4356;i++) if(F[i]){ seen[i]=1; c++; } if(c>n){ n=c; best=F; } } if(best) T.set(best); }
// takes up what lies under the hand: its tool and its kind
function plhPick(H){ const [x,z]=H.at, p=H.p, s=H.s; if(!p.s[s]) return; let i=plhThingAt(H,x,z); if(i>=0){ plhTool(H,'thing',p.f[i][1]); return; } i=plhOpenAt(H,x,z); if(i>=0){ plhTool(H,'open',p.s[s].o[i][3]); return; } const t=plhStairAt(H,x,z); if(t){ const v=p.s[t[0]].t[t[1]]; plhTool(H,'stair',v[0]); H.turn=v[3]; return; }
  const h=plhWall(H,x,z,PLH.ON); if(h&&h[0].kind){ plhTool(H,'wall',h[0].kind); return; } const id=plhId(plnShape(p).M[s],x,z); if(id) plhTool(H,'look',p.s[s].m[id]||p.m); }

// ---- walking through a house that is only drawn ----
// One step: walls, half walls and rails hold one (a hand's breadth beside a door one slips in), a door, a gate and an arch let one through, stairs are climbed, and where
// no floor is one comes down. W: plnWork(plan); me: {x,z,y} in the plan's metres, y over the ground floor
function plhWalk(W,me,dx,dz){ const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/0.1)), R=0.3; for(let i=0;i<n;i++){ me.x+=dx/n; me.z+=dz/n;
    for(let k=0;k<2;k++) for(const w of W.walls){ if(w.kind==='o'||me.y<w.y0-1.7||me.y>w.y0+2.4) continue; const a=w.dir?w.z0:w.x0, b=w.dir?w.z1:w.x1, c=w.dir?w.x0:w.z0, r=w.th/2+R, u=w.dir?me.z:me.x, v=(w.dir?me.x:me.z)-c; if(Math.abs(v)>=r||u<=a-r||u>=b+r) continue; const at=u-a, o=w.open.find(o=>PLN.WAY.includes(o.kind)&&at>o.u0-0.1&&at<o.u1+0.1); let du=0, dv=0;
      if(o){ du=Math.max(o.u0+R,Math.min(o.u1-R,at))-at; } else { const e=u<a?u-a:u>b?u-b:0, d=Math.hypot(e,v); if(d>=r) continue; if(e&&d>0.01){ du=e/d*(r-d); dv=v/d*(r-d); } else dv=(v<0?-r:r)-v; } if(w.dir){ me.z+=du; me.x+=dv; } else { me.x+=du; me.z+=dv; } }
    let h=0; const up=me.y+0.5, cx=me.x*2, cz=me.z*2, in1=r=>cx>=r[0]&&cx<r[0]+r[2]&&cz>=r[1]&&cz<r[1]+r[3]; for(const f of W.floors) if(f.s&&f.s*PLN.FL<=up&&f.s*PLN.FL>h&&f.rects.some(in1)&&!(f.holes||[]).some(in1)) h=f.s*PLN.FL;
    for(const q of W.stairs) if(in1(q.r)){ const t=q.turn===0?q.r[1]+q.r[3]-cz:q.turn===1?cx-q.r[0]:q.turn===2?cz-q.r[1]:q.r[0]+q.r[2]-cx, y=(q.s+Math.min(1,t/(q.turn&1?q.r[2]:q.r[3])))*PLN.FL; if(y<=up&&y>h) h=y; } me.y+=Math.max(-0.16,Math.min(0.16,h-me.y)); } return me; }
