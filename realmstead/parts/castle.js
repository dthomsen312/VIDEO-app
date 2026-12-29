// ================= the castle as one building you walk through (29 December): its plan =================
// The owner: "the layout should be planned and modeled and walkable throughout the entire thing, the spaces should be connected by rooms and
// hallways and walkways and ways to walk down the stairs you came up on in the tower."
// Everything about a capital's castle is worked out here from its size (H, half its side) and style, as plain numbers: rooms with a floor and a
// ceiling, doorways between them, windows, stairs, towers, wall walks. Its shapes, what holds you, its furniture, its light and its tests all
// come from this one plan. Local metres: x to the right of whoever comes in, z toward the gate, y over the court.
// - One storey is the same height all over: a floor of the palace, of a tower and of the gatehouse meet, and one of them is the wall walk.
//   lv(0) the court and the undercroft, lv(1) the terrace and the great hall, lv(nh+1) the wall walk, lv(nh+2) the ruler's floor, lv(nh+3) the roof.
// - The palace: a great hall nh storeys high with galleries round it, a wing of rooms down each side, a passage behind the dais, a stair in each
//   back corner from the undercroft to the roof; over the hall the great chamber, with an open stair in its middle that goes up into the great tower.
// - Towers: a stair winds up along the outer wall, round after round, through a gap in each floor, so the way up is the way down.
const CASW={th:1.7,Y0:4.2,slab:0.45};
// how deep the gatehouse reaches into the court, and where the court's middle is (where the ruler comes out and guards stand)
const casGateIn=H=>H>=40?7:H>=30?5.6:4.4, casCourtZ=H=>H-casGateIn(H)-3.2;
function castlePlan(H,style){
  const fairy=style==='fairy', big=H>=40?2:H>=30?1:0, pick=(a,b,c)=>big===2?c:big?b:a;
  const s=H/15, W=8*s+1, gw=3*s+0.6, Y0=CASW.Y0, nh=pick(2,3,4), p=(W-Y0)/nh, SL=CASW.slab, th=CASW.th;
  // the palace: as broad and as deep, and where it always stood
  const K=Math.min(13.2*s,2*(H-th-11.2)), KZ=-H+th+1.8+K/2, Z0=KZ-K/2, Z1=KZ+K/2, X=K/2, TF=Z1+5, SF=TF+8.4, SW=Math.min(12,K/2);
  const to=pick(1.3,1.4,1.5), ti=pick(0.6,0.75,0.85), X1=X-to, ww=pick(3.7,5.2,7.6), Xh=X1-ww-ti, g=pick(2.3,2.6,3.2), bd=pick(3.8,4.8,6), Zb=Z0+to+bd+ti, Zf=Z1-to;
  const lv=k=>k<=0?0.12:Y0+p*(k-1), top=nh+2, RF=lv(nh+3);
  // the great tower: so many storeys above the roof that the castle stands as high as it always did
  const nt=pick(3,4,6), pt=pick(5,5.1,5.5), KH=RF+nt*pt;
  const Q={H,style,fairy,big,s,W,gw,Y0,nh,p,K,KZ,Z0,Z1,X,X1,Xh,ww,g,bd,Zb,Zf,TF,SF,SW,KH,to,ti,th,lv,top,RF,wing:Zf-Zb,rooms:{},doors:[],wins:[],coils:[],towers:[],blocks:[],walks:[],decks:[]};
  const R=Q.rooms;
  const room=(id,use,x0,x1,z0,z1,k,n,o)=>R[id]=Object.assign({id,use,x0,x1,z0,z1,k,n:n||1,y0:lv(k),y1:lv(k+(n||1))-SL,holes:[]},o);
  // a place that is not a room: where a doorway leads out to
  const place=(id,y,o)=>R[id]=Object.assign({id,out:true,y0:y,y1:y+30},o);
  // ---- doorways ---- u: along the wall; the way through runs from p0 to p1 (the faces of the two rooms), ax the way one walks
  const door=(a,b,u,o)=>{ o=o||{}; const A=R[a], B=R[b]; if(!A||!B) return null;
    const zz=Math.min(A.z1,B.z1)-Math.max(A.z0,B.z0), xx=Math.min(A.x1,B.x1)-Math.max(A.x0,B.x0), ax=o.ax||(xx<0.01?'x':'z'), lo=ax==='x'?'x':'z', c0=ax==='x'?'z0':'x0', c1=ax==='x'?'z1':'x1';
    const first=A[lo+'0']<B[lo+'0']?A:B, other=first===A?B:A, k=o.k!==undefined?o.k:Math.max(A.k||0,B.k||0);
    if(u===undefined||u===null) u=(Math.max(A[c0],B[c0])+Math.min(A[c1],B[c1]))/2;
    const d=Object.assign({a:first.id,b:other.id,ax,p0:first[lo+'1'],p1:other[lo+'0'],u,w:1.3,h:2.5,y:lv(k),k,arch:true,leaf:true},o); d.i=Q.doors.length; Q.doors.push(d); return d; };
  // out of a room through an outer wall: side l r b f (-x +x -z +z)
  const doorOut=(a,side,to_,u,plane,o)=>{ const A=R[a], ax=side==='l'||side==='r'?'x':'z', pos=side==='r'||side==='f', at=A[(ax)+(pos?'1':'0')];
    const d=Object.assign({a:pos?a:to_,b:pos?to_:a,ax,p0:pos?at:plane,p1:pos?plane:at,u,w:1.3,h:2.5,y:A.y0,k:A.k,arch:true,leaf:true,outer:true,side},o); d.i=Q.doors.length; Q.doors.push(d); return d; };
  const win=(a,side,u,plane,o)=>{ const A=R[a], ax=side==='l'||side==='r'?'x':'z', pos=side==='r'||side==='f', at=A[ax+(pos?'1':'0')];
    Q.wins.push(Object.assign({a,side,ax,p0:pos?at:plane,p1:pos?plane:at,u,w:1.3,h:2.6,y:A.y0+0.9,arch:true,lights:2},o)); };
  place('court',0.12,{x0:-H,x1:H,z0:SF,z1:H}); place('terrace',Y0,{x0:-H,x1:H,z0:Z1,z1:TF}); place('roof',RF,{x0:-X,x1:X,z0:Z0,z1:Z1}); place('walk',W,{}); place('town',0,{});
  const blk=(id,x0,x1,z0,z1,y0,y1,o)=>{ const b=Object.assign({id,x0,x1,z0,z1,y0,y1},o); Q.blocks.push(b); return b; };
  blk('palace',-X,X,Z0,Z1,-1.5,RF);
  // ================= the palace =================
  // ---- the great hall: from the door to the dais, a gallery along both sides and over the door on every storey but the first ----
  room('hall','hall',-Xh,Xh,Zb,Zf,1,nh,{gal:g});
  // ---- behind the dais, storey by storey: a passage from one corner stair to the other ----
  for(let k=0;k<=top;k++) room('back'+k,k===1?'robing':k===0?'lower':'passage',-Xh,Xh,Z0+to,Z0+to+bd,k,1);
  // ---- the corner stairs: one room each from the undercroft to the roof ----
  const well=(id,x0,x1,z0,z1,k0,k1,sw,at,turn)=>{ const w=room(id,'stair',x0,x1,z0,z1,k0,k1-k0+1,{well:true}); Q.coils.push({id,x:(x0+x1)/2,z:(z0+z1)/2,hx:(x1-x0)/2,hz:(z1-z0)/2,sw,k0,k1,at,turn,lands:[]}); return w; };
  const wsw=pick(1.45,1.7,2.2);
  well('wellL',-X1,-X1+ww,Z0+to,Z0+to+bd,0,nh+3,wsw,0,1); well('wellR',X1-ww,X1,Z0+to,Z0+to+bd,0,nh+3,wsw,Math.PI,-1);
  for(let k=0;k<=top;k++) for(const q of ['L','R']) door('well'+q,'back'+k,Z0+to+bd/2,{k,w:pick(1.3,1.5,1.7),h:2.6,leaf:false});
  // ---- the wings ---- each storey's rooms from the front to the back: [use, share of the length, storeys]
  const WL=pick(
    [null,{L:[['guard',.42],['chapel',.58,2]],R:[['war',.5],['buttery',.5]]},{L:[['armoury',.42],0],R:[['steward',.5],['guest',.5]]},{L:[['barracks',.55],['guest',.45]],R:[['study',.5],['workshop',.5]]},{L:[['bed',.58],['bath',.42]],R:[['solar',.55],['wardrobe',.45]]}],
    [null,{L:[['guard',.34],['chapel',.66,2]],R:[['war',.4],['pantry',.24],['buttery',.36]]},{L:[['armoury',.34],0],R:[['steward',.34],['music',.33],['guest',.33]]},{L:[['barracks',.5],['barracks',.5]],R:[['workshop',.34],['guest',.33],['guest',.33]]},{L:[['armoury',.4],['barracks',.6]],R:[['study',.34],['herbs',.33],['guest',.33]]},{L:[['bed',.44],['bath',.22],['wardrobe',.34]],R:[['solar',.42],['study',.24],['guest',.34]]}],
    [null,{L:[['guard',.32],['chapel',.68,2]],R:[['war',.4],['pantry',.24],['buttery',.36]]},{L:[['armoury',.32],0],R:[['steward',.34],['music',.33],['guest',.33]]},{L:[['barracks',.5],['barracks',.5]],R:[['workshop',.34],['guest',.33],['guest',.33]]},{L:[['trophy',.5],['guest',.5]],R:[['study',.34],['herbs',.33],['guest',.33]]},{L:[['armoury',.4],['barracks',.6]],R:[['guest',.34],['workshop',.33],['guest',.33]]},{L:[['bed',.4],['bath',.24],['wardrobe',.36]],R:[['solar',.4],['study',.26],['guest',.34]]}]);
  Q.wingRooms=[]; const wing=(k,q,L)=>{ const x0=q==='L'?-X1:X1-ww, x1=x0+ww, len=Zf-Zb-ti*(L.length-1); let z=Zf, i=0; const ids=[];
    for(const e of L){ const f=e?e[1]:1-L.reduce((a,b)=>a+(b?b[1]:0),0), d=len*f; if(e){ const id=q+k+'abc'[i]; room(id,e[0],x0,x1,z-d,z,k,e[2]||1,{wing:q}); ids.push(id); } else ids.push(null); z-=d+ti; i++; }
    // from one to the next, nearer the outer wall; a doorway each to the hall, the gallery or the chamber beside them
    for(let j=1;j<ids.length;j++) if(ids[j]&&ids[j-1]) door(ids[j-1],ids[j],q==='L'?x0+ww*0.38:x1-ww*0.38,{w:1.2});
    ids.forEach(id=>{ if(id) Q.wingRooms.push(id); }); return ids; };
  const cen=k=>k<=nh?'hall':null;
  for(let k=1;k<=nh;k++) for(const q of ['L','R']){ const ids=wing(k,q,WL[k][q]); for(const id of ids) if(id){ const A=R[id], L=A.z1-A.z0, n=L>13?2:1; for(let j=0;j<n;j++) door(id,'hall',n===1?(A.z0+A.z1)/2:A.z0+L*(j?0.78:0.22),{k,w:A.use==='chapel'?1.7:1.3,h:A.use==='chapel'?2.9:2.5}); } }
  // the chapel's upper half looks out of the gallery through open arches
  { const C=R.L1b, n=big?2:1; for(let j=0;j<n;j++) Q.wins.push({a:'L1b',b:'hall',side:'r',ax:'x',p0:C.x1,p1:-Xh,u:C.z0+(C.z1-C.z0)*(n===1?0.5:j?0.72:0.28),w:1.9,h:2.5,y:lv(2)+0.95,arch:true,open:true,lights:1}); }
  // ---- the great door, two behind the dais, and out to the terrace at the sides ----
  const gd=pick(2.6,3,3.4); doorOut('hall','f','terrace',0,Z1,{w:gd,h:pick(3.9,4.1,4.4),lh:pick(3.0,3.15,3.3),hm:p-0.62,y:lv(1),pair:true,great:true});
  for(const q of [-1,1]) door('back1','hall',q*(Xh-g/2),{k:1,w:1.5,h:2.8});
  for(let k=2;k<=nh;k++) for(const q of [-1,1]) door('back'+k,'hall',q*(Xh-g/2),{k,w:Math.min(1.8,g-0.4),h:2.8,leaf:false});
  { const a='L1a', b='R1'+(big?'c':'b'); doorOut(a,'l','terrace',(R[a].z0+R[a].z1)/2,-X,{w:1.3}); doorOut(b,'r','terrace',(R[b].z0+R[b].z1)/2,X,{w:1.3}); }
  // from the gallery over the door out onto the balcony over the porch
  place('balcony',lv(2),{x0:-2.6,x1:2.6,z0:Z1,z1:Z1+3}); doorOut('hall','f','balcony',0,Z1,{w:1.5,h:2.7,y:lv(2),k:2,leaf:true});
  Q.decks.push({id:'balcony',x0:-2.6,x1:2.6,z0:Z1,z1:Z1+3,y:lv(2)});
  // ---- over the hall: the great chamber with the open stair, and before it the library or the long gallery ----
  const gt=pick(4.6,6.6,8.5), gtw=pick(1,1.15,1.3), cq=pick(3.9,4.6,5.6), tz0=Zb-gtw, tz1=tz0+2*gt; Q.gt={x0:-gt,x1:gt,z0:tz0,z1:tz1,t:gtw,z:(tz0+tz1)/2};
  const cut=pick(0.62,0.56,0.54), zc=Zb+(Zf-Zb)*cut;
  for(const k of [nh+1,nh+2]){ const a='mid'+k, b='fore'+k; room(a,k===nh+1?'chamber':'gallery',-Xh,Xh,Zb,zc-ti/2,k,1); room(b,k===nh+1?'library':'trophy',-Xh,Xh,zc+ti/2,Zf,k,1);
    for(const q of [-1,1]){ door(a,b,q*Xh*0.55,{k,w:1.6,h:2.8}); door('back'+k,a,q*Xh*0.62,{k,w:1.4,h:2.6,leaf:false}); }
    for(const q of ['L','R']){ const ids=wing(k,q,WL[k][q]); for(const id of ids) if(id){ const A=R[id], m=(A.z0+A.z1)/2, to2=m>zc?b:a, B=R[to2]; door(id,to2,Math.min(Math.max(m,Math.max(A.z0,B.z0)+1),Math.min(A.z1,B.z1)-1),{k}); } } }
  // the open stair: from the great chamber's floor up through the ruler's floor and the roof to the top of the great tower
  Q.nt=nt; Q.pt=pt; const lt=j=>RF+pt*j;   // storeys of the great tower
  { const wC=room('wellC','stair',-cq/2,cq/2,Zb+0.001,Zb+cq,nh+1,1,{well:true,open:true,y1:KH+3.2}); wC.levels=[]; Q.coils.push({id:'wellC',x:0,z:Zb+cq/2,hx:cq/2,hz:cq/2,sw:pick(1.4,1.6,1.95),k0:nh+1,k1:nh+3,at:Math.PI/2,turn:1,more:nt,lands:[]});
    const wl=0.4, hole={x0:-cq/2-wl,x1:cq/2+wl,z0:Zb-0.01,z1:Zb+cq+wl}; for(const k of [nh+1,nh+2]){ R['mid'+k].holes.push(hole); door('wellC','mid'+k,0,{k,ax:'z',w:pick(1.3,1.5,1.7),h:2.5,leaf:false,p0:Zb+cq,p1:Zb+cq+wl,a:'wellC',b:'mid'+k}); }
    // ---- the great tower: a room on every storey round that stair ----
    const uses=['landing','solar','trophy','study','guest'], tx=gt-gtw; for(let j=0;j<nt;j++){ const id='T'+j; room(id,j===0?'landing':j===nt-1?'observatory':uses[j]||'solar',-tx,tx,Zb+0.002,tz1-gtw,nh+3,1,{y0:lt(j),y1:lt(j+1)-SL,k:nh+3+j,tower:true}); R[id].holes.push(hole);
      door('wellC',id,0,{ax:'z',w:pick(1.3,1.5,1.7),h:2.5,leaf:false,p0:Zb+cq,p1:Zb+cq+wl,y:lt(j),k:nh+3+j,a:'wellC',b:id}); }
    place('top',KH,{x0:-gt,x1:gt,z0:tz0,z1:tz1}); doorOut('wellC','f','top',0,Zb+cq+wl,{y:KH,w:1.2,h:2.3}); Q.decks.push({id:'top',x0:-gt,x1:gt,z0:tz0,z1:tz1,y:KH});
    blk('great',-gt,gt,tz0,tz1,RF,KH); for(const side of ['l','r','f']) doorOut('T0',side,'roof',side==='f'?0:(Zb+cq+tz1-gtw)/2,side==='l'?-gt:side==='r'?gt:tz1,{w:1.3});
    for(let j=1;j<nt;j++) for(const [side,u,pl] of [['l',(Zb+cq+tz1-gtw)/2,-gt],['r',(Zb+cq+tz1-gtw)/2,gt],['f',-gt*0.45,tz1],['f',gt*0.45,tz1]]) win('T'+j,side,u,pl,{w:1.4,h:pt-2.2,lights:2,seat:true}); }
  // the corner stairs come out on the roof, each in a turret of its own
  for(const [q,side,sg] of [['wellL','r',-1],['wellR','l',1]]){ const A=R[q]; A.y1=RF+3.2; blk(q+'T',A.x0-(sg<0?to:0.6),A.x1+(sg<0?0.6:to),Z0,A.z1+0.6,RF,RF+pick(5.5,7,9),{turret:true}); doorOut(q,side,'roof',(A.z0+A.z1)/2,sg<0?A.x1+0.6:A.x0-0.6,{y:RF,k:nh+3,w:1.2,h:2.3}); }
  // ---- windows of the palace: by the length of each outer wall of a room ----
  const row=(id,side,plane,step,o)=>{ const A=R[id], ax=side==='l'||side==='r'?'z':'x', a=A[ax+'0'], b=A[ax+'1'], L=b-a, n=Math.max(1,Math.round(L/step)); for(let i=0;i<n;i++){ const u=a+(i+0.5)*L/n; if(Q.doors.some(d=>d.outer&&(d.a===id||d.b===id)&&d.side===side&&Math.abs(d.u-u)<1.9)) continue; win(id,side,u,plane,o); } };
  for(const id of Q.wingRooms){ const A=R[id], q=A.wing, hh=A.y1-A.y0, ch=A.use==='chapel'; row(id,q==='L'?'l':'r',q==='L'?-X:X,ch?pick(3.6,4.2,4.6):pick(3.3,3.8,4.4),ch?{w:pick(1.7,2,2.4),h:hh-3.6,y:A.y0+2,lights:2,glass:'chapel'}:{w:pick(1.3,1.5,1.8),h:Math.min(3,hh-1.6),seat:true}); if(A.z1>Zf-0.01) row(id,'f',Z1,pick(3.7,5.2,4),{w:pick(1.3,1.5,1.7),h:Math.min(3,hh-1.6),seat:true}); }
  for(let k=nh+1;k<=top;k++) row('fore'+k,'f',Z1,pick(3.4,3.9,4.2),{w:pick(1.5,1.7,2),h:Math.min(3.2,p-1.6),lights:2,seat:true});
  // the hall's great windows over the door: tall lights through every gallery's storey
  { const y=lv(2)+0.9, h=lv(nh+1)-SL-y-1.2; for(const q of [-1,1]) win('hall','f',q*Xh*0.42,Z1,{w:pick(1.9,2.6,3.4),h,y,lights:pick(2,3,3),glass:'hall'}); for(const q of [-1,1]) if(big) win('hall','f',q*Xh*0.8,Z1,{w:pick(1.4,1.8,2.2),h:h-1.2,y,lights:2,glass:'hall'}); if(nh>2) win('hall','f',0,Z1,{w:pick(2,2.6,3.4),h:lv(nh+1)-SL-lv(3)-2,y:lv(3)+0.9,lights:3,glass:'hall'}); }
  for(const q of ['wellL','wellR']){ const A=R[q]; for(let k=1;k<=nh+2;k++) win(q,q==='wellL'?'l':'r',(A.z0+A.z1)/2,q==='wellL'?-X:X,{w:0.8,h:1.8,y:lv(k)+p*0.5,lights:1,stair:true}); }
  // ================= under the terrace =================
  const uz=Z0+to+bd+ti, kz=uz+(Zf-uz)*pick(0.44,0.44,0.42);
  room('kitchen','kitchen',-Xh,Xh,kz+ti,Zf,0,1,{vault:true}); room('cellar','cellar',-Xh,Xh,uz,kz,0,1,{vault:true}); door('kitchen','cellar',-Xh*0.4,{w:1.5}); door('cellar','back0',Xh*0.4,{w:1.4});
  room('front0','under',-X1,X1,Z1,TF-1,0,1,{vault:true}); door('kitchen','front0',0,{w:1.8,h:2.8});
  { const L=[['larder',.4],['brew',.6]], Rr=[['guard0',.4],['vault',.6]]; for(const [q,T] of [['L',L],['R',Rr]]){ const x0=q==='L'?-X1:X1-ww; let z=Zf; T.forEach((e,i)=>{ const d=(Zf-Zb-ti)*e[1]; room(q+'0'+'ab'[i],e[0],x0,x0+ww,z-d,z,0,1,{vault:true}); z-=d+ti; }); }
    door('L0a','front0',null,{}); door('L0a','L0b',null,{w:1.4}); door('L0a','kitchen',null,{w:1.4}); door('L0b','cellar',null,{w:1.4}); door('R0a','front0',null,{}); door('R0a','R0b',null,{w:1.2,strong:true}); door('R0a','kitchen',null,{}); }
  for(const q of [-1,1]) doorOut('front0','f','court',q*(SW/2+pick(1.9,2.4,2.6)),TF,{w:1.5,h:2.5});
  for(let i=0;i<pick(1,2,4);i++) for(const q of [-1,1]) win('front0','f',q*(SW/2+pick(3.4,4.4,5)+i*2.5),TF,{w:0.7,h:0.9,y:2.1,lights:1,bars:true});
  // ---- the dungeon, under the terrace beside the palace: a passage with cells to either side, and the gaoler's place ----
  { const c=2.3, cw=0.35, n=3, x0=X+0.7, L=n*c+(n-1)*cw, zm=(R.R0a.z0+R.R0a.z1)/2, cz=1.15; room('gaol','gaol',x0,x0+L,zm-cz,zm+cz,0,1,{vault:true}); door('R0a','gaol',zm,{w:1.3,h:2.4,strong:true});
    for(let i=0;i<5;i++){ const up=i<3, x=x0+(up?i:i-3+1)*(c+cw); room('cell'+i,'cell',x,x+c,up?zm-cz-cw-c:zm+cz+cw,up?zm-cz-cw:zm+cz+cw+c,0,1,{cell:i}); door('gaol','cell'+i,x+c/2,{w:1.0,h:2.1,bars:true}); }
    Q.dungeon={x0,x1:x0+L,z0:zm-cz-cw-c,z1:zm+cz+cw+c,z:zm}; }
  // ================= the towers =================
  // dir: the way in from the castle's side; each has its floors from base to the wall walk, then the stair goes on to its top
  const hT=fairy?1.6:1, tower=(id,x,z,r,h,dir,base,o)=>{ const t=Object.assign({id,x,z,r,h,dir,base,tw:r<4.6?1.05:r<6.5?1.25:1.45,W:nh+1,doors:[]},o), ri=t.ri=r-t.tw, sw=t.sw=ri<3?1.15:ri<4?1.35:ri<5.5?1.6:1.9, mid=ri-sw/2, D=Math.min(pick(2.85,2.9,2.9),p*1.12/mid);
    t.fa=dir+Math.PI-D/2; t.fd=D; t.ks=[]; const last=o&&o.top!==undefined?o.top:nh+1; for(let k=base;k<=last;k++){ t.ks.push(k); const rid=id+k; R[rid]={id:rid,use:k===nh+1?'watch':k===base?'towerfoot':'round',round:true,x,z,ri,x0:x-ri,x1:x+ri,z0:z-ri,z1:z+ri,k,n:1,y0:lv(k),y1:(k<last?lv(k+1):h)-SL,holes:[],tower:id,shaft:k===last}; }
    t.last=last; Q.towers.push(t); place(id+'top',h,{x0:x-ri,x1:x+ri,z0:z-ri,z1:z+ri}); return t; };
  // a doorway through a tower's wall: dir the way one walks out, off how far beside the middle (to the left of that way)
  const tdoor=(t,k,to_,dir,off,o)=>{ const d=Object.assign({k,to:to_,dir,off:off||0,w:1.15,h:2.3,y:lv(k),leaf:true},o); t.doors.push(d); return d; };
  const cr=(2.9*s+0.4)*(fairy?0.85:1), ch=W+7*s*hT, sr=2.1*s+0.3, sh=W+3.4*s*hT, br=Math.min(sr,th+2.6), gr=2.3*s+0.3, gh=W+4*s*hT, PI=Math.PI, gin=casGateIn(H), wo=1.0;   // (wo: the wall walk's middle, inside the wall's)
  Q.wo=wo; Q.wk={a:H+0.35,b:H-2.35};   // the walk's breadth on the sides and the front
  const T1=tower('FL',-H,H,cr,ch,-PI/4,0), T2=tower('FR',H,H,cr,ch,-3*PI/4,0), T3=tower('BL',-H,-H,cr,ch,PI/4,1), T4=tower('BR',H,-H,cr,ch,3*PI/4,1), T5=tower('SL',-H,0,sr,sh,0,1), T6=tower('SR',H,0,sr,sh,PI,1);
  const T7=tower('BK',0,-H,br,sh,PI/2,0,{top:sh>lv(top)+3?top:nh+1}), T8=tower('GL',-(gw+gr),H,gr,gh,-PI/2,0), T9=tower('GR',gw+gr,H,gr,gh,-PI/2,0);
  tdoor(T1,0,'court',-PI/4,0); tdoor(T2,0,'court',-3*PI/4,0); tdoor(T3,1,'terrace',PI/4,0); tdoor(T4,1,'terrace',3*PI/4,0); tdoor(T5,1,'terrace',0,-Math.min(1.2,sr*0.2)); tdoor(T6,1,'terrace',PI,Math.min(1.2,sr*0.2));
  // onto the wall walk: along the wall, its middle a metre inside the wall's
  { const w=nh+1; tdoor(T1,w,'walk',0,wo); tdoor(T1,w,'walk',-PI/2,-wo); tdoor(T2,w,'walk',PI,-wo); tdoor(T2,w,'walk',-PI/2,wo); tdoor(T3,w,'walk',0,-wo); tdoor(T3,w,'walk',PI/2,wo); tdoor(T4,w,'walk',PI,wo); tdoor(T4,w,'walk',PI/2,-wo);
    tdoor(T5,w,'walk',PI/2,wo); tdoor(T5,w,'walk',-PI/2,-wo); tdoor(T6,w,'walk',PI/2,-wo); tdoor(T6,w,'walk',-PI/2,wo); tdoor(T7,w,'walk',0,-wo); tdoor(T7,w,'walk',PI,wo); tdoor(T8,w,'walk',PI,-wo); tdoor(T8,w,'walk',0,wo); tdoor(T9,w,'walk',0,wo); tdoor(T9,w,'walk',PI,-wo); }
  // the back tower stands against the palace: a way through on every floor
  for(const k of T7.ks) if(R['back'+k]) tdoor(T7,k,'back'+k,PI/2,0,{leaf:k===0||k>=nh+1});
  // ================= the gatehouse ================= a vaulted way in between two towers, the portcullis room over it, soldiers' rooms above
  { const z0=H-gin, z1=H+1.2, xg=gw+0.35, pw=2.5, gt2=pick(0.9,1,1.1), side=xg-gt2-(pw+gt2)>=2.4; Q.gate={x0:-xg,x1:xg,z0,z1,pw,t:gt2,side,h:lv(2)-SL-0.12}; blk('gate',-xg,xg,z0,z1,-1.5,W);
    place('gateway',0.12,{x0:-pw,x1:pw,z0,z1}); const zz0=z0+gt2, zz1=z1-1.3;
    for(const q of [-1,1]){ const n=q<0?'l':'r', t=q<0?T8:T9, out=q<0?PI:0; if(side) for(const k of [0,1]){ const id='G'+n+k; room(id,k?'store':'guard',q<0?-xg+gt2:pw+gt2,q<0?-pw-gt2:xg-gt2,zz0,zz1,k,1); tdoor(t,k,id,q<0?0:PI,q<0?wo:-wo,{leaf:!k}); if(!k) door(id,'gateway',(zz0+zz1)/2+0.6,{ax:'x',p0:q<0?-pw-gt2:pw,p1:q<0?-pw:pw+gt2,a:q<0?id:'gateway',b:q<0?'gateway':id}); else win(id,'b',(R[id].x0+R[id].x1)/2,z0,{w:1.1,h:2}); }
      else tdoor(t,0,'gateway',q<0?0:PI,q<0?wo:-wo); tdoor(t,0,'court',-PI/2,q<0?-gr*0.28:gr*0.28); }
    for(let k=2;k<=nh;k++){ const id='GH'+k; room(id,k===2?'winch':'barracks',-xg+gt2,xg-gt2,zz0,zz1,k,1); tdoor(T8,k,id,0,wo,{leaf:false}); tdoor(T9,k,id,PI,-wo,{leaf:false}); for(const u of pick([-0.5,0.5],[-0.6,0,0.6],[-0.66,-0.22,0.22,0.66])) { win(id,'b',u*(xg-gt2),z0,{w:1.3,h:2.3}); win(id,'f',u*(xg-gt2),z1,{w:0.5,h:1.7,y:lv(k)+1.1,lights:1,loop:true}); } }
    Q.decks.push({id:'gate',x0:-xg,x1:xg,z0,z1,y:W}); }
  // ================= the wall walk ================= [along, across from, to]; at the back it is as broad as the ground between wall and palace
  { const a=Q.wk.a, b=Q.wk.b; Q.walks.push({side:'l',x0:-a,x1:-b,z0:-H,z1:H},{side:'r',x0:b,x1:a,z0:-H,z1:H},{side:'b',x0:-H,x1:H,z0:-a,z1:-b},{side:'b2',x0:-X,x1:X,z0:-b,z1:Z0},{side:'f',x0:-H,x1:-(gw+gr),z0:b,z1:a},{side:'f',x0:gw+gr,x1:H,z0:b,z1:a});
    // out of the passage behind the great chamber onto the walk, either side of the back tower
    for(const q of [-1,1]) doorOut('back'+(nh+1),'b','walk',q*Math.min(Xh-0.9,br+1.6),Z0,{w:1.2}); }
  // windows behind and above the walk
  for(const q of [-1,1]) win('back'+top,'b',q*(Xh-1.3),Z0,{w:1.2,h:2.4});
  return Q; }
// the ways of a plan as a net: what each place opens to (doorways, stairs and towers), to check that none is cut off
function castleNet(Q){ const N={}, to=(a,b,d)=>{ (N[a]=N[a]||[]).push([b,d]); (N[b]=N[b]||[]).push([a,d]); }; for(const d of Q.doors) to(d.a,d.b,d);
  for(const t of Q.towers){ for(let i=1;i<t.ks.length;i++) to(t.id+t.ks[i-1],t.id+t.ks[i],{stair:t.id,k:t.ks[i]}); to(t.id+t.last,t.id+'top',{stair:t.id,top:1}); for(const d of t.doors) to(t.id+d.k,d.to,d); }
  to('court','terrace',{stair:'grand'}); to('court','gateway',{open:1}); to('gateway','town',{open:1}); return N; }
