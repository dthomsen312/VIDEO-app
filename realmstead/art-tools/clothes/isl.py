# The pieces the artist's clothes picture is laid out in: `islands(body)` a number for each triangle of the clothes (the largest piece 0,
# -1 for skin, eyes and hair). python -I isl.py peasant_m  lists them: how many triangles, where on the body, which of its separate parts.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from base import Body
def islands(B,part=0):
    # pieces of the picture: triangles joined by a shared corner number
    T=np.where(B.G==part)[0]; par=np.arange(B.n)
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for a,b,c in B.I[T]:
        a,b,c=f(a),f(b),f(c); par[b]=a; par[f(c)]=a
    r=np.array([f(t[0]) for t in B.I[T]]); u,inv,ct=np.unique(r,return_inverse=True,return_counts=True); o=np.argsort(-ct); rk=np.empty_like(o); rk[o]=np.arange(len(o)); L=np.full(len(B.I),-1); L[T]=rk[inv.reshape(-1)]; return L
if __name__=='__main__':
    B=Body(sys.argv[1]); L=islands(B); q=B.pieces()
    for i in range(L.max()+1):
        t=np.where(L==i)[0]; P=B.P[B.I[t]].reshape(-1,3); print(i,'triangles',len(t),'x %.2f %.2f  y %.2f %.2f  z %.2f %.2f'%(P[:,0].min(),P[:,0].max(),P[:,1].min(),P[:,1].max(),P[:,2].min(),P[:,2].max()),'part',sorted(set(q[t].tolist())))
