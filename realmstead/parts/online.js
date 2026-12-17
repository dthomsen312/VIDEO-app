// ================= online =================
// The page's link to a shared world on this site: one WebSocket to /ws?w=<code>. It gives the game the same
// room, db and user it had on claude.ai, so the shared-world code runs as it did there. Nothing on the page is
// touched here; localStorage and location are read only when asked for.
(function(){
'use strict';
const CODE_CHARS='abcdefghjkmnpqrstuvwxyz23456789', B36='abcdefghijklmnopqrstuvwxyz0123456789';
const MAX_FRAME=2*1024*1024, MAX_PRES=1500;
const cleanName=s=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,28)||'A traveller';
function rand(n,chars){ const b=new Uint8Array(n); crypto.getRandomValues(b); let s=''; for(const x of b) s+=chars[x%chars.length]; return s; }

function newCode(){ return rand(6,CODE_CHARS); }
function wsUrl(code,loc){ loc=loc||location; return (loc.protocol==='https:'?'wss://':'ws://')+loc.host+'/ws?w='+encodeURIComponent(code); }

// who you are in this browser: an id made once, and the name you go by
function readMe(){ try{ return JSON.parse(localStorage.getItem('realmstead.me')||'null'); }catch(e){ return null; } }
function writeMe(o){ try{ localStorage.setItem('realmstead.me',JSON.stringify(o)); }catch(e){} }
function me(){
  let o=readMe();
  if(!o||typeof o.uid!=='string'||!/^u_[a-z0-9]{16}$/.test(o.uid)){ o={uid:'u_'+rand(16,B36),name:o&&typeof o.name==='string'?o.name:''}; writeMe(o); }
  return {uid:o.uid,name:typeof o.name==='string'?o.name:''};
}
function setName(s){ const o=me(); o.name=cleanName(s); writeMe(o); return o.name; }

// join a world; resolves once the server has welcomed us, with {room, db, user}
function connect(opts){
  const url=opts.url, uid=opts.uid, tab=opts.tab||rand(10,B36), name=cleanName(opts.name), timeout=opts.timeout||20000;
  let ws=null, peer=null, up=false, ended=false, tries=0, retryT=null, staleT=null, peersT=null, openedAt=0, lastRx=0, pingAt=0, seq=0;
  let myPres={}, others=new Map();   // others: peer -> {peer, by, name, p}
  const topicH=Object.create(null), peerH=[], connH=[], pending=new Map(), names=new Map([[uid,name]]);
  const safe=(fn,...a)=>{ try{ fn(...a); }catch(e){ console.error(e); } };

  function peers(){
    const out=[{peer,by:uid,kind:'viewer',guest:false,presence:myPres,sameTab:true,isMe:true}];
    for(const o of others.values()) out.push({peer:o.peer,by:o.by,kind:'viewer',guest:false,presence:o.p||{},sameTab:false,isMe:o.by===uid});
    return out;
  }
  function firePeers(){ if(peersT) return; peersT=setTimeout(()=>{ peersT=null; const ps=peers(); for(const h of peerH.slice()) safe(h,{peers:ps,joined:[],left:[],updated:[]}); },100); }
  function setUp(v){ if(up===v) return; up=v; for(const h of connH.slice()) safe(h,v); }
  function deliver(topic,msg){ for(const h of (topicH[topic]||[]).slice()) safe(h,msg); }
  function sendText(s){ if(!up||!ws||ws.readyState!==1) return false; ws.send(s); return true; }

  return new Promise((resolve,reject)=>{
    let settled=false;
    const settle=(ok,v)=>{ if(settled) return; settled=true; clearTimeout(giveUp); ok?resolve(v):reject(v); };
    const giveUp=setTimeout(()=>{ if(!settled){ end(); settle(false,{code:'unreachable'}); } },timeout);

    function open(){
      if(ended) return;
      let s; try{ s=new WebSocket(url); }catch(e){ return retry(); }
      ws=s; openedAt=Date.now(); pingAt=0;
      s.onopen=()=>{ if(ws!==s) return; lastRx=Date.now(); s.send(JSON.stringify({t:'hello',v:1,uid,name,tab,p:myPres})); };
      s.onmessage=e=>{
        if(ws!==s) return; lastRx=Date.now();
        if(typeof e.data!=='string'||e.data==='pong') return;
        let m; try{ m=JSON.parse(e.data); }catch(x){ return; }
        if(m&&typeof m==='object') onFrame(m);
      };
      s.onclose=()=>{ if(ws===s) dropped(); };
      s.onerror=()=>{};   // a close always follows
    }
    function onFrame(m){
      switch(m.t){
        case 'welcome':
          peer=m.peer; tries=0; clearTimeout(staleT); staleT=null;
          others=new Map();
          for(const p of m.peers||[]){ others.set(p.peer,{peer:p.peer,by:p.by,name:p.name,p:p.p||{}}); if(p.by&&p.name) names.set(p.by,p.name); }
          setUp(true); firePeers(); settle(true,api);
          return;
        case 'join': others.set(m.peer,{peer:m.peer,by:m.by,name:m.name,p:m.p||{}}); if(m.by&&m.name) names.set(m.by,m.name); firePeers(); return;
        case 'leave': if(others.delete(m.peer)) firePeers(); return;
        case 'pres': { const o=others.get(m.peer); if(o){ o.p=m.p||{}; firePeers(); } return; }
        case 'ev': deliver(m.topic,{topic:m.topic,data:m.data,peer:m.peer,by:m.by,isMe:m.by===uid,sameTab:false,kind:'viewer',guest:false}); return;
        case 'res': { const r=pending.get(m.id); if(r){ pending.delete(m.id); clearTimeout(r.t); if(m.ok) r.res(m); else r.rej({code:m.code||'error'}); } return; }
        case 'bye':
          // refused outright (a bad id), or this tab took over from itself elsewhere: stop for good
          if(m.code==='hello'||m.code==='replaced'){ end(); settle(false,{code:m.code}); }
          return;
      }
    }
    function dropped(){
      ws=null;
      for(const r of pending.values()){ clearTimeout(r.t); r.rej({code:'unavailable'}); }
      pending.clear();
      setUp(false);
      // the others stay listed through a short blip; after a long one they are cleared until we are back
      if(!staleT&&!ended) staleT=setTimeout(()=>{ staleT=null; if(!up&&others.size){ others.clear(); firePeers(); } },10000);
      retry();
    }
    function retry(){
      if(ended||retryT) return;
      const d=Math.min(5000,500*Math.pow(2,tries++));
      retryT=setTimeout(()=>{ retryT=null; open(); },d);
    }
    // a connection can die without closing (wifi gone, laptop asleep): ask now and then, and start again if nothing answers
    const beat=setInterval(()=>{
      const s=ws; if(!s) return;
      const now=Date.now();
      const stuck=s.readyState===0&&now-openedAt>10000;
      const silent=s.readyState===1&&pingAt&&lastRx<pingAt&&now-pingAt>10000;
      if(stuck||silent){ ws=null; try{ s.close(); }catch(e){} dropped(); return; }
      if(s.readyState===1&&!(pingAt&&lastRx<pingAt)&&now-lastRx>20000){ pingAt=now; try{ s.send('ping'); }catch(e){} }
    },5000);
    function end(){
      if(ended) return;
      ended=true; clearInterval(beat); clearTimeout(retryT); clearTimeout(staleT); clearTimeout(peersT);
      const s=ws; ws=null; if(s) try{ s.close(); }catch(e){}
      for(const r of pending.values()){ clearTimeout(r.t); r.rej({code:'unavailable'}); }
      pending.clear(); setUp(false);
    }
    function req(frame){
      return new Promise((res,rej)=>{
        if(!up) return rej({code:'unavailable'});
        const id=++seq; frame.id=id;
        const s=JSON.stringify(frame); if(s.length>MAX_FRAME) return rej({code:'too-big'});
        const t=setTimeout(()=>{ pending.delete(id); rej({code:'timeout'}); },20000);
        pending.set(id,{res,rej,t});
        if(!sendText(s)){ pending.delete(id); clearTimeout(t); rej({code:'unavailable'}); }
      });
    }

    const room={
      emit(topic,data){
        if(data===undefined) data=null;
        const s=JSON.stringify({t:'emit',topic,data});
        if(s.length>MAX_FRAME) return Promise.reject({code:'too-big'});
        if(!sendText(s)) return Promise.reject({code:'unavailable'});
        const msg={topic,data,peer,by:uid,isMe:true,sameTab:true,kind:'viewer',guest:false};
        return Promise.resolve().then(()=>deliver(topic,msg));
      },
      on(topic,fn){ (topicH[topic]||(topicH[topic]=[])).push(fn); return ()=>{ const a=topicH[topic], i=a.indexOf(fn); if(i>=0) a.splice(i,1); }; },
      presence(patch){
        const p=Object.assign({},myPres);
        for(const k in patch||{}){ if(patch[k]===null||patch[k]===undefined) delete p[k]; else p[k]=patch[k]; }
        if(JSON.stringify(p).length>MAX_PRES) return Promise.reject({code:'invalid_argument'});
        myPres=p; sendText(JSON.stringify({t:'pres',p}));   // while offline it goes with the next hello
        return Promise.resolve();
      },
      peers,
      onPeers(fn){ peerH.push(fn); setTimeout(()=>safe(fn,{peers:peers(),joined:[],left:[],updated:[]}),0); return ()=>{ const i=peerH.indexOf(fn); if(i>=0) peerH.splice(i,1); }; },
      connected:()=>up,
      // when anything last came in on this line (Date.now()), and a ping the server answers at once
      heard:()=>lastRx,
      ping(){ const s=ws; if(up&&s&&s.readyState===1) try{ s.send('ping'); }catch(e){} },
      onConnection(fn){ connH.push(fn); setTimeout(()=>safe(fn,up),0); return ()=>{ const i=connH.indexOf(fn); if(i>=0) connH.splice(i,1); }; },
      _sock:()=>ws,
      _close:end,
    };
    const doc=path=>({path,id:String(path).split('/').pop(),
      async get(){ const r=await req({t:'get',path}); const d=r.data; return {exists:!!r.exists,id:String(path).split('/').pop(),data:()=>d==null?undefined:d,metadata:{fromCache:false,hasPendingWrites:false}}; },
      async set(obj){ await req({t:'set',path,data:obj}); },
    });
    const db={doc};
    const user={
      id:async()=>uid,
      isOwner:()=>false,
      canEdit:()=>true,
      async profiles(ids){
        ids=[...new Set((ids||[]).filter(i=>typeof i==='string'))];
        const ask=ids.filter(i=>i!==uid);
        if(ask.length&&up){ try{ const r=await req({t:'names',uids:ask}); for(const k in r.names||{}) names.set(k,r.names[k]); }catch(e){} }
        const out={}; for(const i of ids) if(names.has(i)) out[i]={name:names.get(i)};
        return out;
      },
    };
    const api={room,db,user};
    open();
  });
}

const ONLINE={connect,wsUrl,newCode,me,setName,cleanName};
if(typeof window!=='undefined') window.ONLINE=ONLINE;
if(typeof module!=='undefined'&&module&&module.exports) module.exports=ONLINE;
})();
