// ================= wide homes (edits188, world version 27) =================
// The owner: "the inside of the houses a little bit larger ... it doesn't need to be a square house". A home ten to fifteen metres wide had the
// windows and the furniture of one half as wide: blank walls outside, bare boards inside.
// ---- windows ----
// (so wide a home has five windows along its upper storeys, and the carved beds there stand between two of them)
const wide27=h=>GEN>=27&&h.w>=12.4, bedX27=h=>(wide27(h)?0.1:0.15)*h.w;
// into every stretch of a wall longer than `most` without an opening go as many windows as it asks for, evenly. L: the openings, q: half the wall
// from corner to corner inside, o(x): a window there, busy: [x, half as wide as] what stands before the wall
function spread27(L,q,most,o,busy){ for(let n=0;n<9;n++){ let at=-q, hit=null; for(const [a,b] of L.map(e=>[e.c-e.w/2,e.c+e.w/2]).concat((busy||[]).map(b=>[b[0]-b[1],b[0]+b[1]]),[[q,q]]).sort((a,b)=>a[0]-b[0])){ if(a-at>most&&(!hit||a-at>hit[1]-hit[0])) hit=[at,a]; at=Math.max(at,b); }
    if(!hit) break; const g=hit[1]-hit[0], k=Math.max(1,Math.floor(g/3.1)); for(let i=1;i<=k;i++) L.push(o(r2(hit[0]+g*i/(k+1)))); } return L; }
// a window upstairs makes way for a loom that stands before it, or is left out where the next one is too near
function past27(h,C,y,L){ if(GEN<27||!C||C.k!=='loom'||Math.abs(C.y-y)>0.2) return L; const o=L.find(o=>Math.abs(o.c-C.x)<0.9); if(!o) return L; const c=C.x-C.s*0.95; if(L.some(q=>q!==o&&Math.abs(q.c-c)<1.4)) return L.filter(q=>q!==o); o.c=c; return L; }
// ---- furniture ----
// Where the widest bare square of a floor is, there the next thing goes: by the wall if the square lies along one, or out on the floor with room
// to walk all round it; and so on until no bare square is wider than a few steps. F: homeFurn's own ways of setting things (fits, put, lay, top)
function stock27(h,F){ const {out,T,fits,put,lay,top,V}=F, W=h.w/2, D=h.d/2, Q=Math.PI/2, PI=Math.PI, S=0.25, nx=Math.floor((h.w-0.6)/S), nz=Math.floor((h.d-0.6)/S), G=new Uint8Array(nx*nz), M=new Uint8Array(nx*nz), RW=h.rooms?roomWall(h):null, two=h.fl>=2, B=houseWalls(h,1);
  const paint=(x,z,a,b)=>{ const i0=Math.max(0,Math.ceil((x-a)/S+nx/2-0.5)), i1=Math.min(nx-1,Math.floor((x+a)/S+nx/2-0.5)), j0=Math.max(0,Math.ceil((z-b)/S+nz/2-0.5)), j1=Math.min(nz-1,Math.floor((z+b)/S+nz/2-0.5)); if(i1>=i0) for(let j=j0;j<=j1;j++) G.fill(1,j*nx+i0,j*nx+i1+1); };
  const pick=(A,n)=>A.map((a,i)=>[V(n+i),a]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
  for(let L=0;L<h.fl;L++){ const y=furnY(L), y1=y+1.2, m0=(L?0.335:0.295), lim=L?4:3.5; G.fill(0); let had=out.length;
    for(const b of B) if((b[4]===undefined?-1:b[4])<y1&&(b[5]===undefined?99:b[5])>y+0.12) paint(b[0],b[1],b[2],b[3]);
    const seen=from=>{ for(let i=from;i<out.length;i++){ const p=out[i]; if(p.L!==L||p.sm||p.flat||p.hang||p.shelf!==undefined||p.y>y+0.6) continue; const q=furnTurn(p.s,p.ry); paint(p.x,p.z,q[0],q[1]); } }; seen(0);
    // a wall: along it x (or z), its inner face, which way into the room. The rooms' own cross wall has two faces
    const walls=[[0,-D+m0,0,1],[0,D-m0,0,-1],[-W+m0,0,1,0],[W-m0,0,-1,0]]; if(RW&&L===(two?1:0)) walls.push([0,RW.z+0.2,0,1],[0,RW.z-0.2,0,-1]);
    // by a wall: [kind, size, how it is turned besides facing the room, what is set on it]
    const shelf=p=>{ for(let i=1;i<6;i++) furnShelf(h,out,p,CUP_Y[i],(V(2752+L)+i*0.27)%1); }, soft=p=>lay(p,'pillow',0.462,0,V(2750+L)<0.5?0.26:-0.26,0.62,Q,{c:dyeC(h,2751+L)});
    const by=L?pick([['bed',[1.111,0.86,1.95],0,null,1],['drawers',0.9,0,p=>top(p,2720+L)],['crate',1,Q,soft],['press',[1.34,2.0,0.63],0],['desk',0.95,0,p=>{ const a=Math.sin(p.ry), b=Math.cos(p.ry); put('chair',0.95,[[L,p.x+a*0.53,p.z+b*0.53,p.ry+PI]],0,null,p.box); lay(p,'books',p.s[1],0.3,-0.02,1,0.2); lay(p,'candle',p.s[1],-0.34,0.04,0.9); }]],2700+L*8)
      :pick([['settle',[1.5,0.667,0.5],0,p=>lay(p,'pillow',0.488,0.44,0,0.68,0,{c:dyeC(h,2751)})],['press',[1.34,2.0,0.63],0],['drawers',0.9,0,p=>top(p,2720)],['shelves',[1.30,1.95,0.42],0,shelf],['crate',1,Q,soft],['barrel',0.9,0,p=>{ const a=p.ry, c=Math.cos(a), n=Math.sin(a), e=V(2754)<0.5?1:-1, q=put('barrel',0.8,[[L,p.x+e*0.68*c-0.03*n,p.z-e*0.68*n-0.03*c,1],[L,p.x-e*0.68*c-0.03*n,p.z+e*0.68*n-0.03*c,1]],1); lay(p,V(2755)<0.5?'basket':'lantern',0.84*0.9,0,0,0.9,1); if(q) put('sack',1,[[L,(p.x+q.x)/2+0.52*n,(p.z+q.z)/2+0.52*c,a+0.3]]); }]],2700);
    // out on the floor: [half as wide, half as deep, its pieces: kind, size, x, z, turned, stands in one's way, what is set on it; what sort of thing it is]
    const seat=(k,x,z,ry)=>[k,k==='stool'?1.098:0.95,x,z,ry,0], on=(k,x,z,s,n)=>p=>lay(p,k,p.s[1],x,z,s,n||0), dish=p=>{ on('candle',0.03,0,0.9)(p); on('bowl',-0.26,0.16,1.6)(p); on('jug',0.26,-0.14,0.85)(p); };
    const out27=pick([[1.08,1.08,[['round',[1.1,0.78,1.1],0,0,PI/4,1,dish],seat('stool',0,-0.86,0.3),seat('stool',0.84,0.18,1.2),seat('stool',-0.62,0.6,2)],'table'],
      [0.8,0.98,[['table',[1.5,0.77,0.8],0,0,0,1,dish],['table',[1.3,0.47,0.3],0,-0.79,0,0],['table',[1.3,0.47,0.3],0,0.79,0,0]],'table'],
      [0.82,0.62,[['wheel',1,0.28,0,0.1,1],seat('stool',-0.5,0.02,0.4),['basket',1,-0.12,0.44,0.4,0]],'wheel'],
      [0.8,0.36,[['settle',[1.5,0.667,0.5],0,0,PI,1,p=>lay(p,'pillow',0.488,-0.44,0,0.68,0,{c:dyeC(h,2756)})]],'fire'],
      [1.2,0.42,[['table',[0.72,0.5,0.6],0,0,0,1,p=>{ on('jug',-0.14,0.05,0.85)(p); on('goblet',0.14,-0.1,0.8)(p); on('goblet',0.1,0.15,0.8)(p); }],seat('chair',-0.85,0.02,Q+0.12),seat(L?'chair':'rocker',0.86,0,-Q-0.1)],'chairs']],2740+L*6).filter(g=>L?g[3]!=='fire'&&g[0]!==0.8:g[3]!=='fire'||two), rug=L?out.find(p=>p.k==='rug'&&p.L===L):null;
    let nw=0, last=-1;
    for(let k=0;k<14;k++){ let best=0, bi=0, bj=0; for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ const q=j*nx+i; if(G[q]){ M[q]=0; continue; } const m=i&&j?1+Math.min(M[q-1],M[q-nx],M[q-nx-1]):1; M[q]=m; if(m>best){ best=m; bi=i; bj=j; } }
      const m=best*S; if(m<=lim) break; const cx=(bi+1-best/2-nx/2)*S, cz=(bj+1-best/2-nz/2)*S; had=out.length; let done=false;
      const wall=()=>{ for(const [wx,wz,ix,iz] of walls){ if((ix?Math.abs(cx-ix*m/2-wx):Math.abs(cz-iz*m/2-wz))>0.42) continue; const ry=Math.atan2(ix,iz);
          for(let t=0;t<by.length;t++){ const [kd,s,tn,then,low]=by[(nw+t)%by.length], z=typeof s==='number'?FSZ[kd].map(v=>v*s):s, dp=(tn?z[0]:z[2])/2+0.004; if(kd==='bed'&&(m<3.4||by.beds>1)) continue; const at=[0,0.35,-0.35,0.7,-0.7,1.05,-1.05].map(e=>ix?[L,wx+ix*dp,cz+e,ry+tn]:[L,cx+e,wz+iz*dp,ry+tn]);
            const p=put(kd,s,at,1,kd==='bed'?{c:quiltC(dyeC(h,2760+L*3+(by.beds||0)))}:undefined); if(!p) continue; if(then) then(p); if(kd==='bed') by.beds=(by.beds||0)+1; nw+=t+1; const f=furnTurn(p.s,p.ry), a=(ix?f[0]:f[1])+0.34; T[L].push([p.x+ix*a,p.z+iz*a,0.3,0.3,-1,99]); return true; } } return false; };
      // (a rug that lies there bare gets two chairs and a table, or a round one, and is as large as they ask for)
      const carpet=()=>{ if(!rug||rug.used||Math.abs(rug.x-cx)>m/2-0.8||Math.abs(rug.z-cz)>m/2-0.8) return false; const b=T[L].find(b=>b[5]-b[4]<0.03&&Math.abs(b[0]-rug.x)+Math.abs(b[1]-rug.z)<0.01); for(const g of out27){ if(g.used||g[3]!=='chairs'&&g[0]!==1.08) continue; const P=g[2].map(p=>[p[0],typeof p[1]==='number'?FSZ[p[0]].map(v=>v*p[1]):p[1],rug.x+p[2],rug.z+p[3],p[4],p[5],p[6]]); if(!P.every(p=>fits(p[1],L,p[2],p[3],p[4],b))) continue;
          const w=g[0]*2+0.3, d=Math.max(1.5,g[1]*2+0.3); if(out.some(p=>{ if(p===rug||p.L!==L||p.y>y+0.1) return false; const q=furnTurn(p.s,p.ry); return Math.abs(p.x-rug.x)<w/2+q[0]&&Math.abs(p.z-rug.z)<d/2+q[1]; })) continue;
          rug.used=g.used=true; rug.s=Math.abs(Math.sin(rug.ry))>0.5?[d,0.0227,w]:[w,0.0227,d]; if(b){ b[2]=w/2; b[3]=d/2; } set(P,rug.y-0.002+RUG_UP); return true; } return false; };
      const set=(P,y0)=>{ const made=P.map(p=>{ const o=furnAdd(out,p[0],L,p[2],p[3],p[4],p[1],Object.assign({y:y0},p[5]?{top:y0+p[1][1],fx:1}:null)), b=furnTurn(p[1],p[4]); T[L].push([p[2],p[3],b[0],b[1],o.y,o.y+p[1][1]]); return o; }); P.forEach((p,i)=>p[6]&&p[6](made[i])); };
      const mid=()=>{ if(carpet()) return true; for(const g of out27){ if(g.used||g[3]==='table'&&out27.some(o=>o.used&&o[3]==='table')) continue; for(const r of g[3]==='fire'?[0]:[0,Q]){ const gx=r?g[1]:g[0], gz=r?g[0]:g[1]; if(m/2<Math.max(gx,gz)+0.66) continue; const c=Math.cos(r), n=Math.sin(r);
            for(const [ex,ez] of [[0,0],[0.25,0],[-0.25,0],[0,0.25],[0,-0.25]]){ const P=g[2].map(p=>[p[0],typeof p[1]==='number'?FSZ[p[0]].map(v=>v*p[1]):p[1],cx+ex+p[2]*c+p[3]*n,cz+ez-p[2]*n+p[3]*c,p[4]+r,p[5],p[6]]); if(!P.every(p=>fits(p[1],L,p[2],p[3],p[4]))) continue;
              set(P,furnY(L)); g.used=true; return true; } } } return false; };
      done=last===0?mid()||wall():wall()||mid(); if(done){ last=last===0?1:0; seen(had); } else paint(cx,cz,0.6,0.6); } } }
