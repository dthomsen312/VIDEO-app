# static server: / -> given html, plus three + fonts, rewriting the two CDN links only in what is served for testing
import http.server,sys,os,re
L='/home/claude/rs/lib/node_modules/'
F={}
css=''
for w in (600,700,800): css+=f"@font-face{{font-family:'Baloo 2';font-weight:{w};src:url(/f/baloo-2/files/baloo-2-latin-{w}-normal.woff2)}}"
for w in (500,600,700,800): css+=f"@font-face{{font-family:'Nunito';font-weight:{w};src:url(/f/nunito/files/nunito-latin-{w}-normal.woff2)}}"
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def out(s,b,t):
        s.send_response(200); s.send_header('Content-Type',t); s.send_header('Content-Length',str(len(b))); s.send_header('Cache-Control','no-store'); s.end_headers(); s.wfile.write(b)
    def do_GET(s):
        p=s.path.split('?')[0]
        if p.startswith('/f/'): return s.out(open(L+'@fontsource/'+p[3:].replace('..',''),'rb').read(),'font/woff2')
        if p=='/three.js': return s.out(open(L+'three/build/three.min.js','rb').read(),'text/javascript')
        if p=='/fonts.css': return s.out(css.encode(),'text/css')
        if p.startswith('/art/'):
            import mimetypes; return s.out(open('/home/claude/art/out/'+p[5:].replace('..',''),'rb').read(),mimetypes.guess_type(p)[0] or 'application/octet-stream')
        f={'/':'src/index.html','/orig':'orig.html','/dbg':'dbg.html'}.get(p)
        if not f: s.send_error(404); return
        h=open('/home/claude/rs/'+f,encoding='utf8',newline='').read()
        h=re.sub(r'https://cdnjs\.cloudflare\.com/ajax/libs/three\.js/r128/three\.min\.js','/three.js',h)
        h=re.sub(r'https://fonts\.googleapis\.com/css2\?[^"]*','/fonts.css',h)
        h=re.sub(r'<link rel="preconnect"[^>]*>','',h)
        s.out(h.encode(),'text/html; charset=utf-8')
http.server.ThreadingHTTPServer(('127.0.0.1',8123),H).serve_forever()
