# edits251: nothing one builds has two faces on one level (they flicker as you walk past). Found by a scan of every kind at many places (tests/play/flush.test.mjs)
# the hay rack's two rails were laid twice, one in the other
r("for(const t of [-1,1]) S.stick([-0.98,1.12,t*0.34],[0.98,1.12,t*0.34],0.05,0.07,e+t*4+20);", "if(e>0) for(const t of [-1,1]) S.stick([-0.98,1.12,t*0.34],[0.98,1.12,t*0.34],0.05,0.07,t*4+21);")
# the two arms of the saw's crank, across each other: the second a little thinner
r("k?[0,0.07,0]:[0,0,0.075],[0.03,0,0],7+k);", "k?[0,0.07,0]:[0,0,0.075],[0.03-k*0.006,0,0],7+k);")
# the crossed legs of the feast's trestles: one let into the other
r("K.beam([x,K.gy(x,z-t*0.34)-0.06,z-t*0.36],[x,T-0.07,z+t*0.22],0.07,0.09,wood);", "K.beam([x,K.gy(x,z-t*0.34)-0.06,z-t*0.36],[x,T-0.07,z+t*0.22],t>0?0.058:0.07,0.09,wood);")
# the red band of the crown over the mint stands out of the gold by six millimetres, not four
r("E.box('#a4262b',0,-0.212,0.212,0.222,0.262,q*0.046-0.003,q*0.046+0.003,0.001);", "E.box('#a4262b',0,-0.212,0.212,0.222,0.262,q*0.0475-0.0035,q*0.0475+0.0035,0.001);")
