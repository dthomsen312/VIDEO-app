// (edits208: each sign drawn once, then stamped, and only where the map shows it)
const mapSign=(g,t,x,y,big)=>stampAt(g,stampOf('m|'+t+(big?'|1':''),14,2,q=>{ q.textAlign='center'; if(big){ q.font='14px Georgia'; q.fillStyle='#fff3c4'; q.strokeStyle='#2a2018'; q.lineWidth=3; q.strokeText(t,0,5); } else { q.font='12px Georgia'; q.fillStyle='#fff'; } q.fillText(t,0,big?5:4); }),x,y);
function jobMarks(g,toPx,round){ harbourMarks(g,toPx,round,false); if(!colony) return; const w=g.canvas.width+10, h=g.canvas.height+10, on=(x,z)=>{ const q=toPx(x,z); return q[0]>-10&&q[1]>-10&&q[0]<w&&q[1]<h?q:null; }; let q;
  for(const n of INNS) if((q=on(n.x,n.z))&&discAt(n.x,n.z)) mapSign(g,'🍺',q[0],q[1]); for(const d of DOCKS) if(!d.harbour&&(q=on(d.x,d.z))&&discAt(d.x,d.z)) mapSign(g,'⛵',q[0],q[1]);
  for(const j of jobsState().jobs) if(j.to&&(q=on(j.to.x,j.to.z))) mapSign(g,j.icon,q[0],q[1],1); }
