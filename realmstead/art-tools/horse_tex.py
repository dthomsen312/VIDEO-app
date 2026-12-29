# the horse's painting made one that takes any coat: the photographs of its hide and hair (the ranch horse, CC0: art-tools/horse.py) as light and dark alone,
# their own colours, the white of the face and feet and the slow changes evened out; a half's worth is no change. Left the hide, right the hair, one picture.
# Run: <python with PIL, numpy and scipy> -I art-tools/horse_tex.py <folder with the pack's horse.zip unpacked> public/art
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
SRC,OUT=sys.argv[-2],sys.argv[-1]; N=1024
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
load=lambda f,m='RGB': np.asarray(Image.open(SRC+'/'+f).convert(m).resize((N,N),Image.LANCZOS),float)/255
im=load('HorseMain2k00.png'); ao=load('HorseMain2k00AO00.png','L'); L=(im**2.2)@np.array([.25,.6,.15]); mx=im.max(2); sat=(mx-im.min(2))/np.maximum(mx,1e-3)
bg=np.abs(im-np.array([207,196,183])/255).max(2)<.03; m=1-G(bg.astype(float),1.2)   # (the picture's empty ground)
wh=sm(.34,.16,sat)*sm(.42,.6,mx)
def even(L,w,s): return G(L*w,s)/np.maximum(1e-4,G(w,s))
s=26; a=even(L,(1-wh)*m+1e-4,s); b=even(L,wh*m+1e-4,s); d=L/np.maximum(.004,a*(1-wh)+b*wh); d=np.clip(d,.12,3); e=G(wh,2.5); e=np.clip(5*e*(1-e),0,1); d=d*(1-e)+G(d,4)*e   # (where white meets colour: the seam smoothed away)
# soft hollows and folds from the pack's own shading, the photograph's own slower shading a little
slow=np.clip(G(L*m,14)/np.maximum(1e-4,G(m,14))/np.maximum(.004,even(L,(1-wh)*m+1e-4,90)*(1-G(wh,14))+even(L,wh*m+1e-4,90)*G(wh,14)),.4,2)
ao=ao/np.percentile(ao[m>.5],75); v=np.sqrt(d*slow**.35)*np.clip(.5+.5*ao,.45,1.05); v/=np.median(v[m>.5]); v=np.where(m>.5,v,1)
im=np.asarray(Image.open(SRC+'/Hair12Main2k.png').convert('RGBA').resize((N,N),Image.LANCZOS),float)/255; h=(im[:,:,:3]**2.2)@np.array([.25,.6,.15]); al=im[:,:,3]; q=np.where(al>.5,h,0); w=(al>.5).astype(float); hd=np.sqrt(np.clip(h/np.maximum(.004,G(q,30)/np.maximum(1e-3,G(w,30))),.1,3)); hd=np.where(al>.5,hd,.9)
A=np.concatenate([v,hd],1); print('hide',v[m>.5].mean(),'hair',hd[al>.5].mean()); Image.fromarray(np.round(np.clip(A*.5,0,1)*255).astype(np.uint8)).convert('L').save(OUT+'/horse.webp',quality=82,method=6)
