# edits34: fish and dragons made as fish and dragons (the owner, 19 December: "find some better assets for the dragons and
# the fish if you can. Right now they feel very limited"). Looks only. A fish was an egg with a flat pyramid for a tail,
# apart from it (a gap where its tail stalk should be), all four kinds one shape.

# a skinned part may share each point's weight between two bones by where it lies along the rig's length (z): `wz` is
# [[bone, z], ...] from the head back; a point between two stations is weighted between their bones, so a body bends as
# one (before, every part hung on one bone, a chain of pieces)
r("""SkinB.prototype.add=function(bone,g,m,c,slot){ this.parts.push({g,m,c,bone,slot}); };""",
"""SkinB.prototype.add=function(bone,g,m,c,slot,wz){ this.parts.push({g,m,c,bone,slot,wz}); };   // (edits34) wz: weights shared along z""")
r("""      si[(v+i)*4]=bi; sw[(v+i)*4]=1;""",
"""      if(typeof p.wz==='function'){ const q=p.wz(i,pos[o],pos[o+1],pos[o+2]);   // (edits34) or a weight per point: [bone, bone, share of the second], or up to four [bone, weight]
        if(Array.isArray(q[0])) for(let k=0;k<4;k++){ const e=q[k]; si[(v+i)*4+k]=e?this.bones[e[0]].userData.i:0; sw[(v+i)*4+k]=e?e[1]:0; }
        else { si[(v+i)*4]=this.bones[q[0]].userData.i; sw[(v+i)*4]=1-q[2]; si[(v+i)*4+1]=this.bones[q[1]].userData.i; sw[(v+i)*4+1]=q[2]; } }
      else if(p.wz){ const W=p.wz, z=pos[o+2]; let j=0; while(j<W.length-2&&z<W[j+1][1]) j++; const t=Math.min(1,Math.max(0,(W[j][1]-z)/(W[j][1]-W[j+1][1]))); si[(v+i)*4]=this.bones[W[j][0]].userData.i; sw[(v+i)*4]=1-t; si[(v+i)*4+1]=this.bones[W[j+1][0]].userData.i; sw[(v+i)*4+1]=t; }
      else { si[(v+i)*4]=bi; sw[(v+i)*4]=1; }""")

# a fish shaped as a fish: its body turned along its length as a fish's is (a blunt head, deepest a third of the way back,
# narrowing to a slim stalk before its tail, flattened at the sides), dark on the back and pale beneath, marked as its kind
# is (a trout's spots and pink band, a salmon's steel and silver, a carp's bronze scales, a perch's bars and red fins), its
# fins thin (a forked tail, the back fin, a trout's and a salmon's little fin behind it, the fin under the tail, the paired
# fins behind the gills and under the belly), its eyes ringed; its body shares its weight between three bones along its
# length, and swims by a wave running down them
r("""function makeAnimal(kind,coat,v){""",
"""// (edits34) the kinds of fish: length (m), depth and tail stalk (of the length), tail height, fork, colours
const FISH_SP={
  Trout:{L:0.56,D:0.1,P:0.3,T:0.13,fork:0.07,back:'#55623f',flank:'#b8aa7b',band:'#c98478',belly:'#ece4cf',fin:'#7c7756',spots:'#2a281b',eye:'#c9a24a',adip:1},
  Salmon:{L:0.72,D:0.1,P:0.27,T:0.14,fork:0.09,back:'#4b5e6c',flank:'#c3cacb',belly:'#f0f1ec',fin:'#56636a',spots:'#1d2125',eye:'#8e8a70',adip:1},
  Carp:{L:0.62,D:0.13,P:0.34,T:0.15,fork:0.12,back:'#5c4a25',flank:'#bd9245',belly:'#e6d49c',fin:'#86672f',eye:'#d6b04a',scales:1},
  Perch:{L:0.36,D:0.125,P:0.3,T:0.14,fork:0.1,back:'#3e4b24',flank:'#a2a346',belly:'#e4dfb8',fin:'#6d6a3a',fin2:'#c9602c',bars:'#2d3317',eye:'#d8b440',spiny:1},
};
function fishParts(B,V){
  const sp=FISH_SP[V.n]||FISH_SP.Trout, L=sp.L, z0=0.48*L, D=sp.D, P=sp.P, v3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const zu=u=>z0-u*L;
  const hd=u=>L*(u<0.28?D*Math.pow(Math.sin(Math.PI/2*u/0.28),0.7):D*(P+(1-P)*Math.pow(Math.cos(Math.PI/2*Math.min(1,(u-0.28)/0.52)),1.3)));
  const hw=u=>hd(u)*(0.6-0.16*smooth(0.25,0.8,u));
  const yc=u=>L*D*(0.1*Math.sin(Math.PI*Math.min(1,u/0.84))-(u<0.25?0.16*(1-u/0.25)*(1-u/0.25):0));
  const top=u=>yc(u)+hd(u), bot=u=>yc(u)-hd(u);
  const col=h=>new THREE.Color(h), cB=col(sp.back), cF=col(sp.flank), cU=col(sp.belly), cN=col(sp.fin), cN2=col(sp.fin2||sp.fin), cS=sp.spots?col(sp.spots):null, cK=sp.bars?col(sp.bars):null, cR=sp.band?col(sp.band):null, c=new THREE.Color();
  B.bone('tail0','root',0,0,zu(0.62)); B.bone('tail1','tail0',0,0,zu(0.8));
  const W=[['root',zu(0.42)],['tail0',zu(0.62)],['tail1',zu(0.82)]];
  // the body: rings from the snout back to the tail stalk, a point at each end
  const NU=30, NA=16, U1=0.84, pos=[], cl=[], ix=[];
  pos.push(0,yc(0),zu(0)); c.copy(cB).lerp(cU,0.5).multiplyScalar(0.7); cl.push(c.r,c.g,c.b);
  for(let i=1;i<=NU;i++){ const u=U1*i/NU, h=hd(u), w=hw(u), y0=yc(u);
    for(let j=0;j<NA;j++){ const a=j/NA*Math.PI*2, s=Math.sin(a); pos.push(w*Math.cos(a),y0+h*s,zu(u));
      c.copy(cU).lerp(cF,smooth(-0.8,-0.15,s)).lerp(cB,smooth(0.1,0.85,s));
      if(cR) c.lerp(cR,0.55*Math.exp(-Math.pow((s-0.02)/0.22,2))*smooth(0.18,0.3,u)*(1-smooth(0.72,0.82,u)));
      if(cK){ const k=(u-0.3)/0.46; if(k>0&&k<1){ const t=(k*6)%1, wv=1-Math.abs(t-0.5)*2; c.lerp(cK,0.7*smooth(0.55,0.85,wv)*smooth(-0.5,0.2,s)); } }
      if(cS&&s>-0.3&&u>0.1&&u<0.8&&Math.abs(Math.sin(i*12.9898+j*78.233)*43758.5453)%1>0.8) c.lerp(cS,0.7);
      if(sp.scales) c.multiplyScalar(0.93+0.07*Math.sin(i*2.3+(j%2)*1.57));
      c.multiplyScalar(1-0.2*Math.exp(-Math.pow((u-0.21)/0.012,2))*smooth(-0.7,0.1,s));   // the gill cover's edge
      if(u<0.05&&s<-0.02&&s>-0.4) c.multiplyScalar(0.6);   // the mouth
      cl.push(c.r,c.g,c.b); } }
  const tip=pos.length/3; pos.push(0,yc(U1),zu(U1+0.006)); cl.push(cF.r,cF.g,cF.b);
  for(let j=0;j<NA;j++) ix.push(0,1+j,1+(j+1)%NA);
  for(let i=0;i<NU-1;i++) for(let j=0;j<NA;j++){ const j2=(j+1)%NA, a=1+i*NA+j, b=1+i*NA+j2, a2=a+NA, b2=b+NA; ix.push(a,a2,b, b,a2,b2); }
  for(let j=0;j<NA;j++) ix.push(1+(NU-1)*NA+j,tip,1+(NU-1)*NA+(j+1)%NA);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3)); g.setIndex(ix); g.computeVertexNormals(); g.userData.clayI=g;
  B.add('root',g,new THREE.Matrix4(),null,null,W);
  // a fin: a thin slab, a fan from `cen` round its outline, its faces turned along n
  const th=0.009*L;
  const fin=(cen,out,n,cc)=>{ const Pp=[], C=[], o=n.clone().normalize().multiplyScalar(th/2);
    const tri=(a,b,d)=>{ for(const q of [a,b,d]){ Pp.push(q.x,q.y,q.z); C.push(cc.r,cc.g,cc.b); } };
    for(let i=0;i<out.length;i++){ const a=out[i], b=out[(i+1)%out.length];
      tri(cen.clone().add(o),a.clone().add(o),b.clone().add(o)); tri(cen.clone().sub(o),b.clone().sub(o),a.clone().sub(o));
      tri(a.clone().add(o),a.clone().sub(o),b.clone().add(o)); tri(b.clone().add(o),a.clone().sub(o),b.clone().sub(o)); }
    const fg=new THREE.BufferGeometry(); fg.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3)); fg.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); fg.computeVertexNormals(); fg.userData.clay=fg;
    B.add('root',fg,new THREE.Matrix4(),null,null,W); };
  const X=v3(1,0,0), T=sp.T*L, fk=sp.fork, ub=0.8;
  // the tail, forked
  fin(v3(0,yc(0.85),zu(0.85)),[v3(0,top(ub)-0.002,zu(ub)),v3(0,T*0.62,zu(0.885)),v3(0,T,zu(1)),v3(0,T*0.42,zu(1-fk*0.45)),v3(0,0,zu(1-fk)),v3(0,-T*0.4,zu(1-fk*0.45)),v3(0,-T*0.95,zu(1)),v3(0,-T*0.6,zu(0.885)),v3(0,bot(ub)+0.002,zu(ub))],X,cN);
  // the back fin (a perch's two, the first spiny); a trout's and a salmon's little fin behind it; the fin under the tail
  if(sp.spiny){ fin(v3(0,top(0.38),zu(0.38)),[v3(0,top(0.29)-0.01*L,zu(0.29)),v3(0,top(0.31)+0.1*L,zu(0.31)),v3(0,top(0.36)+0.085*L,zu(0.36)),v3(0,top(0.42)+0.07*L,zu(0.42)),v3(0,top(0.47)+0.02*L,zu(0.47)),v3(0,top(0.47)-0.01*L,zu(0.47))],X,cN);
    fin(v3(0,top(0.58),zu(0.58)),[v3(0,top(0.5)-0.01*L,zu(0.5)),v3(0,top(0.52)+0.065*L,zu(0.52)),v3(0,top(0.6)+0.055*L,zu(0.6)),v3(0,top(0.66)+0.012*L,zu(0.66)),v3(0,top(0.66)-0.01*L,zu(0.66))],X,cN); }
  else fin(v3(0,top(0.46)+0.005*L,zu(0.46)),[v3(0,top(0.36)-0.01*L,zu(0.36)),v3(0,top(0.385)+0.085*L,zu(0.385)),v3(0,top(0.44)+0.072*L,zu(0.44)),v3(0,top(0.5)+0.045*L,zu(0.5)),v3(0,top(0.56)+0.012*L,zu(0.56)),v3(0,top(0.56)-0.01*L,zu(0.56))],X,cN);
  if(sp.adip) fin(v3(0,top(0.72),zu(0.72)),[v3(0,top(0.69)-0.005*L,zu(0.69)),v3(0,top(0.71)+0.025*L,zu(0.715)),v3(0,top(0.74)+0.016*L,zu(0.745)),v3(0,top(0.75)-0.005*L,zu(0.75))],X,cN);
  fin(v3(0,bot(0.67),zu(0.67)),[v3(0,bot(0.62)+0.01*L,zu(0.62)),v3(0,bot(0.645)-0.06*L,zu(0.645)),v3(0,bot(0.7)-0.04*L,zu(0.7)),v3(0,bot(0.73)-0.012*L,zu(0.73)),v3(0,bot(0.73)+0.01*L,zu(0.73))],X,cN2);
  // the paired fins: behind the gills, low on the flanks; under the belly
  const onB=(u,a,s)=>v3(s*hw(u)*Math.cos(a),yc(u)+hd(u)*Math.sin(a),zu(u));
  for(const s of [1,-1]) for(const [u1,u2,a,dx,dy,dz,cc] of [[0.22,0.27,-0.6,0.03,-0.045,-0.1,cN],[0.49,0.54,-1.2,0.022,-0.05,-0.08,cN2]]){
    const r1=onB(u1,a,s), r2=onB(u2,a,s), o=v3(s*dx*L,dy*L,dz*L), t1=r1.clone().add(o), p1=r1.clone().addScaledVector(o,0.55).add(v3(0,0,0.012*L)), t2=r2.clone().addScaledVector(o,0.42);
    const n=t1.clone().sub(r1).cross(r2.clone().sub(r1)); fin(r1.clone().add(r2).add(t1).add(p1).add(t2).multiplyScalar(0.2),[r1,p1,t1,t2,r2],n,cc); }   // a tapered fin, drooping down and back
  // the eyes: a ringed iris, a dark pupil, a glint
  for(const s of [1,-1]){ const a=0.3, e=onB(0.075,a,s), nn=v3(s*Math.cos(a),Math.sin(a)*0.5,0.25).normalize();
    B.add('root',uSph(12,9),MX(e.x-nn.x*0.006*L,e.y,e.z,0.013*L,0.024*L,0.022*L),sp.eye);   // set into the head: a low dome
    B.add('root',uSph(10,8),MX(e.x+nn.x*0.002*L,e.y+nn.y*0.002*L,e.z+nn.z*0.002*L,0.008*L,0.016*L,0.015*L),'#0e0c0a');
    B.add('root',uSph(6,5),MX(e.x+nn.x*0.009*L,e.y+0.007*L,e.z+0.005*L,0.0035*L),'#f4f0e8'); }
}
function makeAnimal(kind,coat,v){""")
r("""  } else if(kind==='fish'){
    const c=V.c||'#7a8a6a', b2=V.b||'#c9a07a';
    E('root',0,0,0.05,0.08,0.13,0.3,c); E('root',0,-0.04,0.07,0.07,0.08,0.25,b2);
    eye('root',0.06,0.03,0.25,0.018);
    Cn('root',0,0.13,0.05,0.05,0.12,c,0,0,0);
    tail(0,0,-0.22); B.add('tail0',uCone(4),MX(0,0,-0.36,0.015,0.2,0.14,Math.PI/2,0,0),b2);
  } else {""",
"""  } else if(kind==='fish'){
    fishParts(B,V);   // (edits34)
  } else {""")
# swimming: a wave runs from the head down the body to the tail
r("""  if(m.kind==='fish'){
    R.inner.rotation.y=Math.sin(now*(m.moving?9:3)+m.roll*6)*0.12;
    if(R.tail) R.tail.rotation.y=Math.sin(now*(m.moving?12:4)+m.roll*6)*0.55;""",
"""  if(m.kind==='fish'){
    { const ph=now*(m.moving?9:3.2)+m.roll*6, k=m.moving?1:0.45; R.inner.rotation.y=Math.sin(ph)*0.07*k;   // (edits34) a wave down the body
      if(R.tails[0]) R.tails[0].rotation.y=Math.sin(ph-1.1)*0.28*k; if(R.tails[1]) R.tails[1].rotation.y=Math.sin(ph-2.2)*0.45*k; }""")
# (edits34) the tests make a dragon where they want one
r("""window.realmstead={homeWall,""","""window.realmstead={spawnDragon,makeDragonRig,animDragon,DRAGON_FOLD,homeWall,""")
# (edits34) the dragon: one skin from snout to tail, wings of skin between finger bones (parts/dragon34.js)
cut("""function makeDragonRig(ci){""","""function spawnDragon(x,z,y,extra){""",rd('dragon34.js'))
