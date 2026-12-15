"""R109-F17: isolated, loopback-only Chromium QA. Never deploys or writes approvals."""
import argparse, hashlib, json, pathlib, threading, time, tempfile, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

PIN = {'assets/photos/qa.jpg': ('b4df169b9a5c53b2b40395a754cf48729d6e7ea374a365843396529f2a518826', 869), 'content.js': ('00b45e60f921c3924d12fa95aa22d34a5c3b4901e1e023238ae37c0ebf827de9', 34976), 'data/ui-preview.json': ('c92c8cb6b175904534928156459cc6dfb58542eb2f39dfd497d5baf843036d10', 52), 'index.html': ('04f47d11cbd268d7927542998119a6ab6be57f56716994ebf0bda1ae9b359141', 44102)}
LANGS = ['ja','en','zh-Hans','ko','pt','fr','de']

def encode(x): return json.dumps(x, ensure_ascii=False).encode('utf-8')
def fixtures():
    def pair(s): return {'ja':s,'en':s}
    d = {'content.json': {'schema':1,'address':pair('架空QA住所'),'hours':pair(''),'holiday':pair(''),'phone':'000-0000-0000'}, 'data/news.json':{'notice':pair('')}, 'data/photos.json':{}, 'data/visit.json':{}, 'data/events.json':{'items':[]}, 'data/links.json':{'items':[]}, 'data/store-fields.json':{'schema':1, **{k:{'mode':'非表示'} for k in ('hours','holiday','seating','admission')}}, 'data/special-hours.json':{'items':[]}, 'data/i18n-public.json':{'version':1,'entries':{}}}
    for k in ('beer','whiskey','cocktails','soft','food'): d['data/menu-'+k+'.json']={'items':[]}
    return {k:encode(v) for k,v in d.items()}

def read_static(root):
    root=pathlib.Path(root); base=root/'static'
    expected={k:{'sha256':h,'bytes':n} for k,(h,n) in PIN.items()}
    if json.loads((root/'qa-manifest.json').read_text())!=expected: raise ValueError('manifest drift')
    paths=list(base.rglob('*'))
    if base.is_symlink() or any(p.is_symlink() for p in paths): raise ValueError('symlink denied')
    if {p.relative_to(base).as_posix() for p in paths if p.is_file()}!=set(PIN): raise ValueError('static inventory drift')
    files={k:(base/k).read_bytes() for k in PIN}
    for k,b in files.items():
        if (hashlib.sha256(b).hexdigest(),len(b))!=PIN[k]: raise ValueError('asset drift '+k)
    if json.loads(files['data/ui-preview.json'])!={'version':1,'status':'approved-only','entries':{}}: raise ValueError('approval leak')
    return files

def response(path, static, dynamic, scenario, delay=11.5):
    if path=='/': path='/index.html'
    if not path.startswith('/') or path[1:] not in (static.keys()|dynamic.keys()): return 404,b'not found','text/plain',0
    k=path[1:]; b=(static|dynamic)[k]
    if scenario=='partial' and k=='data/news.json': return 503,b'unavailable','text/plain',0
    if scenario=='failure' and k=='content.json': return 503,b'unavailable','text/plain',0
    if scenario=='invalid' and k=='content.json': b=b'{bad'
    if scenario=='oversize' and k=='content.json': b=b'x'*150001
    if scenario=='missing' and k=='content.json':
        v=json.loads(b);v['address']={'ja':'','en':''};b=encode(v)
    mime={'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','json':'application/json; charset=utf-8','jpg':'image/jpeg'}[k.rsplit('.',1)[1]]
    return 200,b,mime,delay if scenario=='timeout' and k=='content.json' else 0

def start_server(static,scenario,delay=11.5):
    log=[]; dynamic=fixtures()
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            status,b,mime,wait=response(self.path,static,dynamic,scenario,delay)
            log.append({'path':self.path,'status':status,'delay':wait})
            if wait: time.sleep(wait)
            try:
                self.send_response(status);self.send_header('Content-Type',mime);self.send_header('Content-Length',str(len(b)));self.send_header('Cache-Control','no-store');self.send_header('X-Robots-Tag','noindex,nofollow,noarchive');self.end_headers();self.wfile.write(b)
            except (BrokenPipeError,ConnectionResetError): pass
        def log_message(self,*args): pass
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler);server.daemon_threads=True
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    return server,thread,'http://127.0.0.1:'+str(server.server_port),log

def run(static,out,chromium,selftest=False):
    checks=[];cases=[]
    def check(name,value): checks.append({'name':name,'pass':bool(value)})
    def case(browser,scenario,width,js=True):
        server,thread,url,log=start_server(static,scenario,0.05 if selftest else 11.5)
        ctx=browser.new_context(viewport={'width':width,'height':900},java_script_enabled=js,service_workers='block');errors=[];blocked=[]
        def route(r):
            if r.request.url.startswith(url+'/'): r.continue_()
            else: blocked.append(r.request.url);r.abort()
        ctx.route('**/*',route);page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));name=f'{scenario}-{width}-{js}'
        try:
            t=time.monotonic();page.goto(url+'/',wait_until='domcontentloaded',timeout=20000)
            if selftest:
                check(name+' browser loopback fetch',page.locator('#probe').inner_text(timeout=20000)=='fixture-ok')
            elif not js:
                check(name+' Japanese noscript',page.locator('noscript .content-noscript[lang="ja"]').is_visible())
                check(name+' no content JS requests',not any(x['path']=='/content.js' for x in log))
            else:
                expected={'normal':'loaded','partial':'partial','missing':'partial'}.get(scenario,'fallback')
                page.wait_for_function("document.documentElement.dataset.contentStatus === "+json.dumps(expected),timeout=22000)
                check(name+' status',page.locator('html').get_attribute('data-content-status')==expected)
                check(name+' 15 requested endpoints',set('/'+k for k in fixtures())|{'/data/ui-preview.json'} <= {x['path'] for x in log})
                check(name+' map safety',page.locator('#map-link').is_visible()==(expected!='fallback' and scenario!='missing'))
                if expected=='fallback': check(name+' cleared phone',page.locator('#phone-value').inner_text()=='—' and page.locator('#map-link').get_attribute('href') is None)
                if scenario=='timeout': check(name+' real timeout',time.monotonic()-t>=9.5)
                for lang in (LANGS+['ja'] if scenario in ('normal','partial','failure') else ['en']):
                    page.locator('#language').select_option(lang)
                    check(name+' '+lang+' locale',page.locator('html').get_attribute('lang')==lang)
                    check(name+' '+lang+' accessible selector',page.locator('label[for="language"]').inner_text()==page.locator('#language').get_attribute('aria-label'))
                    check(name+' '+lang+' no horizontal overflow',page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'))
                    check(name+' '+lang+' private title',page.title()=='THE CURRAGH | 非公開開発・店舗確認用')
                    if expected!='loaded':
                        node=page.locator('#content-partial' if expected=='partial' else '#content-failure')
                        check(name+' '+lang+' unapproved fallback',node.is_visible() and node.get_attribute('lang')=='ja')
                page.screenshot(path=str(out/(name+'.png')),full_page=True)
            check(name+' page errors',not errors)
        except Exception as e: check(name+' execution: '+str(e),False)
        finally:
            cases.append({'case':name,'requests':log,'pageErrors':errors,'blockedExternal':blocked});ctx.close();server.shutdown();server.server_close();thread.join()
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=chromium,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        version=browser.version
        if selftest: case(browser,'normal',390)
        else:
            for width in (390,1440):
                for scenario in ('normal','partial','failure','missing','invalid','oversize','timeout'): case(browser,scenario,width)
                case(browser,'normal',width,False)
        browser.close()
    return {'scope':'harness smoke only' if selftest else 'full pinned static page with synthetic local HTTP; not live or native-device QA','chromium':version,'checks':checks,'cases':cases,'pass':sum(c['pass'] for c in checks),'total':len(checks)}

def smoke(out,chromium):
    static={'index.html':b'<p id="probe">loading</p><script>fetch("/content.json").then(r=>r.json()).then(x=>document.querySelector("#probe").textContent=x.schema===1?"fixture-ok":"bad")</script>'}
    d=fixtures(); checks=[]
    for name,path,scenario,want in [('normal','/content.json','normal',200),('partial','/data/news.json','partial',503),('failure','/content.json','failure',503),('unknown','/qa/candidate.json','normal',404),('traversal','/../content.json','normal',404),('query','/content.json?x=1','normal',404)]:
        server,thread,url,log=start_server(static,scenario,.05)
        try:
            try:
                with urllib.request.urlopen(url+path,timeout=3) as r: actual=r.status
            except urllib.error.HTTPError as e: actual=e.code
            checks.append({'name':name+' real HTTP','pass':actual==want})
        finally: server.shutdown();server.server_close();thread.join()
    checks.extend([{'name':'fixture endpoints','pass':len(d)==14},{'name':'timeout delay policy','pass':response('/content.json',static,d,'timeout')[3]==11.5},{'name':'invalid JSON body','pass':response('/content.json',static,d,'invalid')[1]==b'{bad'},{'name':'oversize body','pass':len(response('/content.json',static,d,'oversize')[1])==150001}])
    r=run(static,out,chromium,True);r['checks']=checks+r['checks'];r['pass']=sum(c['pass'] for c in r['checks']);r['total']=len(r['checks']);return r

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--root');ap.add_argument('--out',required=True);ap.add_argument('--chromium',default='/usr/bin/chromium');ap.add_argument('--selftest',action='store_true');a=ap.parse_args()
    if not a.selftest and not a.root: ap.error('--root required for full QA')
    static=None if a.selftest else read_static(a.root)
    out=pathlib.Path(a.out);out.mkdir(exist_ok=False)
    result=smoke(out,a.chromium) if a.selftest else run(static,out,a.chromium)
    (out/'report.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'scope':result['scope'],'chromium':result['chromium'],'pass':result['pass'],'total':result['total']}));raise SystemExit(0 if result['pass']==result['total'] else 1)
