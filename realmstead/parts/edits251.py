# edits251: nothing one builds has two faces on one level (they flicker as you walk past). Found by a scan of every kind at many places (tests/play/flush.test.mjs)
# the hay rack's two rails were laid twice, one in the other
r("for(const t of [-1,1]) S.stick([-0.98,1.12,t*0.34],[0.98,1.12,t*0.34],0.05,0.07,e+t*4+20);", "if(e>0) for(const t of [-1,1]) S.stick([-0.98,1.12,t*0.34],[0.98,1.12,t*0.34],0.05,0.07,t*4+21);")
# the two arms of the saw's crank, across each other: the second a little thinner
r("k?[0,0.07,0]:[0,0,0.075],[0.03,0,0],7+k);", "k?[0,0.07,0]:[0,0,0.075],[0.03-k*0.006,0,0],7+k);")
# the crossed legs of the feast's trestles: one let into the other
r("K.beam([x,K.gy(x,z-t*0.34)-0.06,z-t*0.36],[x,T-0.07,z+t*0.22],0.07,0.09,wood);", "K.beam([x,K.gy(x,z-t*0.34)-0.06,z-t*0.36],[x,T-0.07,z+t*0.22],t>0?0.058:0.07,0.09,wood);")
# the red band of the crown over the mint stands out of the gold by six millimetres, not four
r("E.box('#a4262b',0,-0.212,0.212,0.222,0.262,q*0.046-0.003,q*0.046+0.003,0.001);", "E.box('#a4262b',0,-0.212,0.212,0.222,0.262,q*0.0475-0.0035,q*0.0475+0.0035,0.001);")
# a roof's long bars hung three millimetres over the underside of the ties they cross: six now
r("S.stick([a-(a<=-W?0.1:0),-0.047,z],[b+(b>=W?0.1:0),-0.047,z],w,0.14,", "S.stick([a-(a<=-W?0.1:0),-0.044,z],[b+(b>=W?0.1:0),-0.044,z],w,0.14,")
# two windows close together: their shutters hung one in the other; each has half the wall between them now (and the school's two stand further apart)
r("-D.dw/2-0.215:9)-o.w/2);", "-D.dw/2-0.215:9)-o.w/2).map((v,i)=>{ for(const q of winRow(h,o)) if(q!==o&&!q.door&&!q.shop&&(i?q.c>o.c:q.c<o.c)&&q.b<o.t&&q.t>o.b) v=Math.min(v,Math.abs(q.c-o.c)/2-(q.w+o.w)/4); return v; });")
r("function homeWins(h){\n", """// the windows that stand in one wall with this one
function winRow(h,o){ const W=homeWins(h); for(const g of [W,...(W.up||[])]) if(g) for(const k of ['front','back','left','right']) if(Array.isArray(g[k])&&g[k].includes(o)) return g[k]; return []; }
function homeWins(h){
""")
r("FITS.school=h=>fitOut(h,{front:[-2.2,2.2],left:[-0.15,1.35],", "FITS.school=h=>fitOut(h,{front:[-2.2,2.2],left:[-0.5,1.45],")
# the arms of the altar's cross a little thinner than its shaft
r("S.stick([-0.17,0.43,0],[0.17,0.43,0],0.03,0.035,1);", "S.stick([-0.17,0.43,0],[0.17,0.43,0],0.02,0.035,1);")
# the boards on the roof of the miller's sign lay five in one: each course lies on the one below it now
r("E.box('#2c2723',0,-0.004,0.262,-0.004,0.004,-0.137,0.137,0.001,sgAt(s*0.19,0.128,0,s<0?0:Math.PI,0,0).multiply(new THREE.Matrix4().makeRotationZ(0.855)).multiply(new THREE.Matrix4().makeTranslation(0.0,0.014+i*0,0)).multiply(new THREE.Matrix4().makeScale(0.2*(i+0.6),1,1)));",
  "E.box('#2c2723',0,-0.004+i*0.0532,0.262,i*0.005-0.003,i*0.005+0.004,-0.141,0.141,0.001,sgAt(s*0.19,0.128,0,s<0?0:Math.PI,0,0).multiply(new THREE.Matrix4().makeRotationZ(0.855)));")
# the hanging end of the weaver's bolt is a finger narrower than the roll and hangs clear of its front
r("yFill(0,8,8,i=>[-X+i*X/4,-0.60+0.012*Math.cos(i*1.9)]).concat([[X,y],[-X,y]]),0.007,{e:0.002,z:0.081}", "yFill(0,8,8,i=>[(i/4-1)*(X-0.007),-0.60+0.012*Math.cos(i*1.9)]).concat([[X-0.007,y],[0.007-X,y]]),0.007,{e:0.002,z:0.0845}")
# the chapel's altar cloth, turned with its fall to the back (edits235), ended flush with the slab under it: it reaches a finger over its edge
if "on(CLOTH_S,clothG(),'#ddd2bc',0,F+1.096,z,0);" in s: r("on(CLOTH_S,clothG(),'#ddd2bc',0,F+1.096,z,0);","on(CLOTH_S,clothG(),'#ddd2bc',0,F+1.096,z+0.008,0);")
# and its stripes and its fringe with it: the stripes a good hair over the cloth on both sides, the fringe in the thick of it
r("for(const z of [0.0900,0.0720])","for(const z of [0.0936,0.0754])")
r("-0.645,-0.597+0.012*Math.cos(i*0.4),0.0785,0.0825,0)","-0.645,-0.597+0.012*Math.cos(i*0.4),0.0825,0.0865,0)")
