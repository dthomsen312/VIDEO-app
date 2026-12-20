# edits54: a friend's game takes the host's roads without a stall (the owner, 20 December: "It's literally unplayable
# because it's so choppy and so laggy"). In a new world's first minutes the host lays a road every few seconds and sends
# each one ('rd'); a guest laid each again the moment it came, in the message's handler, outside any frame's budget:
# 64 roads in a test, median 8.7 ms, up to 352 ms (tests/online/roads.test.mjs). A mountain path came as its peak alone
# and the guest searched for its trail again with an older rule than the host's (mtnRoute; the host's mtnRouteGen
# levels the summit as the land now stands), so 15 of 16 mountain paths a guest walked were not the host's.
# Now the guest queues what comes (MP.rdQ) and lays it 3 ms a frame (guestRoadGen: addRoadGen, sliced as the host's
# own roads are, edits49), and a mountain path comes with its trail and heights (p, hs), laid as the host laid it;
# from a host without them (an older page) it is searched for as before.
r("""if(r.pk) mpSend('h',{t:'rd',i,m:1,pk:r.pk}); else mpSend('h',{t:'rd',i,p:pts.flat().map(r2),f:r.from});""",
  """if(r.pk) mpSend('h',{t:'rd',i,m:1,pk:r.pk,p:pts.flat().map(r2),hs:r.hs}); else mpSend('h',{t:'rd',i,p:pts.flat().map(r2),f:r.from});""")
r("""roadsSent:0,roadSeen:new Set(),""", """roadsSent:0,roadSeen:new Set(),rdQ:[],rdJob:null,""")
r("""MP.roadsSent=roads.length; MP.roadSeen=new Set(roads.map((r,i)=>i));""",
  """MP.roadsSent=roads.length; MP.roadSeen=new Set(roads.map((r,i)=>i)); MP.rdQ=[]; MP.rdJob=null;""")
r("""    case 'rd': if(d.m&&Array.isArray(d.pk)&&!MP.roadSeen.has(d.i)){ MP.roadSeen.add(d.i); const mp=mtnRoute({x:d.pk[0],z:d.pk[1],h:d.pk[2]}); if(mp) addRoad(mp.pts,null,true,mp.hs).pk=d.pk; return; }
      if(!MP.roadSeen.has(d.i)){ MP.roadSeen.add(d.i); const pts=[]; for(let i=0;i+1<d.p.length;i+=2) pts.push([d.p[i],d.p[i+1]]); if(pts.length>1) addRoad(pts,d.f||null); } return;""",
  """    case 'rd': if(!MP.roadSeen.has(d.i)){ MP.roadSeen.add(d.i); MP.rdQ.push(d); } return;""")
r("""function onHostMsg(d){""", """// (edits54) the host's roads, laid a slice a frame in the order they came
function* guestRoadGen(){
  while(MP.rdQ.length){ const d=MP.rdQ.shift(), pts=[]; if(Array.isArray(d.p)) for(let i=0;i+1<d.p.length;i+=2) pts.push([+d.p[i],+d.p[i+1]]);
    if(d.m&&Array.isArray(d.pk)){
      const mp=Array.isArray(d.hs)&&d.hs.length===pts.length&&pts.length>1?{pts,hs:d.hs.map(Number)}:mtnRoute({x:d.pk[0],z:d.pk[1],h:d.pk[2]}); yield;
      if(mp){ const r=yield* addRoadGen(mp.pts,null,true,mp.hs); r.pk=d.pk; } }
    else if(pts.length>1) yield* addRoadGen(pts,d.f||null);
    yield; }
}
function guestRoadTick(){ if(!MP.rdJob){ if(!MP.rdQ.length) return; MP.rdJob=guestRoadGen(); }
  const t0=performance.now(); for(;;){ if(MP.rdJob.next().done){ MP.rdJob=null; return; } if(performance.now()-t0>3) return; } }
function onHostMsg(d){""")
r("""envoyTick(); rtMark('grow');""", """envoyTick(); guestRoadTick(); rtMark('grow');""")
