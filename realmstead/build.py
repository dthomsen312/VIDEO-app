import os
HERE=os.path.dirname(os.path.abspath(__file__))
import re
src=open(HERE+'/parts/orig.html',encoding='utf8',newline='').read()
L=src.split('\n'); pack=L[401]; assert pack.startswith('<script id="people-pack">'); L[401]='@@PACK@@'; s='\n'.join(L)
def r(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:110])
    s=s.replace(a,b)
def cut(a,b,new):   # replace from a up to (not including) b
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
rd=lambda f:open(HERE+'/parts/'+f,encoding='utf8').read()
exec(rd('edits.py'))
exec(rd('edits2.py'))
exec(rd('edits3.py'))
exec(rd('edits4.py'))
exec(rd('edits5.py'))
exec(rd('edits6.py'))
exec(rd('edits7.py'))
exec(rd('edits8.py'))
exec(rd('edits9.py'))
exec(rd('edits10.py'))
exec(rd('edits11.py'))
exec(rd('edits12.py'))
exec(rd('edits13.py'))
exec(rd('edits14.py'))
exec(rd('edits15.py'))
exec(rd('edits16.py'))
exec(rd('edits17.py'))
exec(rd('edits18.py'))
exec(rd('edits19.py'))
exec(rd('edits20.py'))
s=s.replace('@@PACK@@',pack)
OUT=os.environ.get('RS_OUT',HERE+'/public/index.html')   # RS_OUT: build somewhere else (to test without touching public/)
open(OUT,'w',encoding='utf8',newline='').write(s); print('built',len(s.encode()))
