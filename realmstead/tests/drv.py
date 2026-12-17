# attach to the test browser and run a python snippet with `page`
import sys,os,time,re
def short(m):
    t=m.text
    if 'shader error' not in t: return m.type+' '+t[:300]
    E=re.findall(r'ERROR: 0:(\d+): ([^\n]*?)(?=\n|\d+: #version|$)',t); o=['SHADER']
    for n,e in E[:6]:
        ln=re.search(r'\n%s: ([^\n]*)'%n,t); o.append(n+': '+e[:160]+' || '+(ln.group(1)[:420] if ln else '?'))
    return '\n  '.join(o)
from playwright.sync_api import sync_playwright
os.environ['NO_PROXY']='127.0.0.1,localhost'
code=sys.stdin.read()
with sync_playwright() as pw:
    b=pw.chromium.connect_over_cdp('http://127.0.0.1:9333'); c=b.contexts[0]
    page=c.pages[0] if c.pages else c.new_page()
    errs=[]
    page.on('pageerror',lambda e:errs.append('ERR '+str(e.stack or e)[:600])); page.on('console',lambda m:m.type in('error','warning') and errs.append(short(m)))
    def shot(n,**k):
        p='/home/claude/rs/shots/'+n+'.png'; page.evaluate("()=>new Promise(r=>{ if(window.__real&&window.__raf) __real(()=>{ __pump(1); r(); }); else r(); })"); page.screenshot(path=p,timeout=180000,**k); return p
    def ev(s,*a): return page.evaluate(s,*a)
    vp=[int(x) for x in os.environ.get('VP','1280x720').split('x')]; page.set_viewport_size({'width':vp[0],'height':vp[1]}); t=time.time()
    try: exec(code)
    except Exception as e: print('PYERR',str(e)[:500])
    for e in list(dict.fromkeys(errs))[:14]: print(e)
    print('t=%.1fs'%(time.time()-t))
# SHADER
