# edits75: the land's height without garbage (the owner, 20 December: "It's literally unplayable because it's so choppy and
# so laggy ... It needs to play smooth as possible"). After edits74 the land's height (`rawH26`) still threw away about 1 MB
# a frame standing in a new world's first minutes (seed 4242, a sampling heap profile): its fourteen calls of fbm a point
# each boxed the two coordinates handed over and the answer handed back (fbm is too big for the optimizer to fold in), and
# with so many calls the optimizer's budget for folding in ran out before its 18 smooth and 5 lerp calls, each of which
# boxed what it was handed and what it gave back; and Math.hypot makes an array of its arguments every call.
# Now rawH26 (and rawCont, tempAt and moistAt, which it calls) hands fbm and ridged26 their point and takes their answer
# through a Float64Array (`FBA`, read by `fbmA` and `ridged26A`, the same bodies), smooth and lerp are written out in place
# with local temporaries, and Math.hypot is `hyp2`: V8's own arithmetic for two numbers (each over the larger, the squares
# summed, the root times the larger), the same to the last bit in Chrome (3 million pairs and the edge cases compared),
# with no array; the buttes' hash2 is written out too (`_h`, a whole number). The same operations in the same order: the
# same land to the last bit.
import re as _re

def _calls(txt, name):
    # each call `name(...)` in txt (not part of a longer name, not after a dot): (start, end, [arguments at the top level])
    out=[]; i=0; pat=_re.compile(r'(?<![A-Za-z0-9_$.])'+_re.escape(name)+r'\(')
    while True:
        m=pat.search(txt,i)
        if not m: break
        ls=txt.rfind('\n',0,m.start())+1
        assert '//' not in txt[ls:m.start()], ('call in a comment', name, txt[ls:m.end()])
        a=m.end(); d=1; k=a; st=a; args=[]
        while d:
            ch=txt[k]
            assert ch!='\n', ('call across lines', name, txt[m.start():k])
            if ch in '([{': d+=1
            elif ch in ')]}': d-=1
            elif ch==',' and d==1: args.append(txt[st:k]); st=k+1
            k+=1
        args.append(txt[st:k-1]); out.append((m.start(),k,args)); i=k
    return out

def _sub(txt, name, make):
    # every call of name replaced by make(args, n) (n counts from 1, left to right); no call of name within another's
    cs=_calls(txt,name)
    for (_,_,args) in cs:
        for a in args: assert not _re.search(r'(?<![A-Za-z0-9_$.])'+_re.escape(name)+r'\(',a), ('nested', name, a)
    for n,(a,b,args) in reversed(list(enumerate(cs,1))): txt=txt[:a]+make(args,n)+txt[b:]
    return txt, len(cs)

_CONST=_re.compile(r'^[0-9]+$')
def _fbmA(args,n):
    A,B,S,O=args; assert _CONST.match(S.strip()) and _CONST.match(O.strip()), args
    return '(FBA[0]='+A+',FBA[1]='+B+',fbmA('+S+','+O+'),FBA[2])'
def _ridA(args,n):
    A,B,S,O=args; assert _CONST.match(S.strip()) and _CONST.match(O.strip()), args
    return '(FBA[0]='+A+',FBA[1]='+B+',ridged26A('+S+','+O+'),FBA[2])'
def _smooth(args,n):
    A,B,V=args; assert '(' not in A and '(' not in B, args   # a and b read twice: no calls in them
    t='_s'+str(n); return '('+t+'=(('+V+')-('+A+'))/(('+B+')-('+A+')),'+t+'='+t+'<0?0:'+t+'>1?1:'+t+','+t+'*'+t+'*(3-2*'+t+'))'
def _lerp(args,n):
    A,B,T=args; t='_l'+str(n); return '('+t+'=('+A+'),'+t+'+(('+B+')-'+t+')*('+T+'))'
def _hyp(args,n):
    P,Q=args; return 'hyp2('+P+','+Q+')'
def _hash(args,n):
    # hash2 written out: the same int32 steps, its answer never boxed
    X,Y,S=args; assert _re.match(r'^[A-Za-z_][A-Za-z0-9_]*$',X.strip()) and _re.match(r'^[A-Za-z_][A-Za-z0-9_]*$',Y.strip()) and _CONST.match(S.strip()), args
    return ('(_h=Math.imul('+X+'|0,374761393)^Math.imul('+Y+'|0,668265263)^Math.imul((('+S+'|0)+Math.imul(SEED,31))|0,1442695041),'
            '_h=Math.imul(_h^(_h>>>13),1274126177),_h=Math.imul(_h^(_h>>>16),2246822519),_h^=_h>>>15,(_h>>>0)/4294967296)')

# fbmA and ridged26A: fbm's and ridged26's bodies, the point read from FBA and the answer left there
_i=s.index('function fbm(x,y,s,o){ let t=0,a=1,f=1,n=0;'); _j=s.index('return t/n; }',_i)+len('return t/n; }')
_fa=s[_i:_j].replace('function fbm(x,y,s,o){ let t=0,a=1,f=1,n=0;','function fbmA(s,o){ const x=FBA[0], y=FBA[1]; let t=0,a=1,f=1,n=0;',1)
assert _fa.endswith('\n  return t/n; }'); _fa=_fa[:-len('return t/n; }')]+'FBA[2]=t/n; }'
_i2=s.index('function ridged26(x,y,s,o){ let t=0,a=0.5,f=1,w=1,n=0;'); _j2=s.index('return t/n*1.6; }',_i2)+len('return t/n*1.6; }')
_ra=s[_i2:_j2].replace('function ridged26(x,y,s,o){ let t=0,a=0.5,f=1,w=1,n=0;','function ridged26A(s,o){ let x=FBA[0], y=FBA[1]; let t=0,a=0.5,f=1,w=1,n=0;',1)
assert _ra.endswith('return t/n*1.6; }') and _ra.count('function ridged26A(s,o)')==1; _ra=_ra[:-len('return t/n*1.6; }')]+'FBA[2]=t/n*1.6; }'
r("  return t/n; }\nfunction ridged(x,y,s,o){", "  return t/n; }\n"
  "// (edits75) fbm with the point read from FBA and the answer left there (nothing boxed), and Math.hypot of two numbers\n"
  "// worked out as V8 works it out, with no array made\n"
  "const FBA=new Float64Array(3);\n"+_fa+"\n"
  "function hyp2(a,b){ const A=Math.abs(a), B=Math.abs(b); if(A===Infinity||B===Infinity) return Infinity; if(A!==A||B!==B) return NaN; const m=A>B?A:B; if(m===0) return 0; const p=A/m, q=B/m; return Math.sqrt(p*p+q*q)*m; }\n"
  "function ridged(x,y,s,o){")
r("  return t/n*1.6; }\nfunction rawH26(x,z){", "  return t/n*1.6; }\n"+_ra+"\nfunction rawH26(x,z){")

def _rewrite(head, end, want):
    global s
    i=s.index(head); j=s.index(end,i); txt=s[i:j]; got={}
    for name,make in [('fbm',_fbmA),('ridged26',_ridA),('smooth',_smooth),('lerp',_lerp),('Math.hypot',_hyp),('hash2',_hash)]:
        txt,got[name]=_sub(txt,name,make)
    assert got==want, (head, got)
    s=s[:i]+txt+s[j:]
_rewrite('function rawH26(x,z){','function rawCont(x,z){',{'fbm':14,'ridged26':2,'smooth':18,'lerp':5,'Math.hypot':2,'hash2':5})
_rewrite('function rawCont(x,z){','function rawH5(x,z){',{'fbm':3,'ridged26':0,'smooth':0,'lerp':0,'Math.hypot':1,'hash2':0})
_rewrite('function tempAt(x,z){','\n',{'fbm':1,'ridged26':0,'smooth':0,'lerp':0,'Math.hypot':0,'hash2':0})
_rewrite('function moistAt(x,z){','\n',{'fbm':1,'ridged26':0,'smooth':0,'lerp':0,'Math.hypot':0,'hash2':0})
# the temporaries, one for each smooth and lerp written out
r("function rawH26(x,z){\n", "function rawH26(x,z){\n  let "+",".join(['_s'+str(k) for k in range(1,19)]+['_l'+str(k) for k in range(1,6)])+",_h=0;   // (edits75) smooth's, lerp's and hash2's, written out\n")
