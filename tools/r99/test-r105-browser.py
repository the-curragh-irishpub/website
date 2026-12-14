from pathlib import Path
import json,subprocess,urllib.request,urllib.error
from playwright.sync_api import sync_playwright
root=Path(__file__).parent
checks=[]
def ok(name,cond):
    assert cond,name
    checks.append(name)
server=subprocess.Popen(['node','test-r105.mjs','--serve'],cwd=root,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
try:
    assert server.stdout.readline().strip()=='PASS 26'
    port=server.stdout.readline().strip();assert port.isdigit();base='http://127.0.0.1:'+port
    def state():return json.load(urllib.request.urlopen(base+'/__qa/state'))
    def relay(path,options):
        assert path in ['/session','/v1/snapshot','/v1/drafts','/v1/history','/v1/prepare','/v1/commit','/v1/release/prepare','/v1/release/activate','/v1/release/status','/v1/legacy-history/1']
        req=urllib.request.Request(base+path,headers=dict(options.get('headers') or {}),method=options.get('method','GET'),data=options['body'].encode() if options.get('body') else None)
        try:r=urllib.request.urlopen(req,timeout=5)
        except urllib.error.HTTPError as e:r=e
        with r:return {'status':r.status,'body':r.read().decode()}
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        html=(root/'admin-r105.html').read_text().replace('<link rel="stylesheet" href="/admin-r101.css">','<style>'+(root/'admin-r101.css').read_text()+'</style>').replace('<script defer src="/admin-r105.js"></script>','')
        page.expose_function('qaHttp',relay);page.set_content(html)
        page.evaluate("()=>{const d={};Object.defineProperty(window,'sessionStorage',{configurable:true,value:{getItem:k=>d[k]??null,setItem:(k,v)=>d[k]=v,removeItem:k=>delete d[k]}});window.fetch=async(path,o={})=>{const r=await qaHttp(path,{method:o.method,headers:o.headers,body:o.body});return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json'}});};}")
        page.add_script_tag(content=(root/'admin-r105.js').read_text());page.wait_for_function('!document.querySelector("#workspace").hidden&&!document.querySelector("#workspace").inert')
        before=state();ok('initial state exactly 2 revisions and 2 releases',before=={'revisions':2,'releases':2})
        page.locator('details:has(#notice) summary').click();page.locator('#notice textarea').fill('R105 ブラウザ試験のお知らせ')
        page.locator('#releasePrepare').click();page.wait_for_function('!document.querySelector("#workspace").inert');ok('unsaved edit cannot prepare preview',page.locator('#releaseActivate').is_hidden() and state()==before)
        page.locator('#prepare').click();page.wait_for_function('document.querySelectorAll("#drafts button").length===1&&!document.querySelector("#workspace").inert');ok('review before data write',state()==before)
        page.locator('#drafts button').click();page.wait_for_function('document.querySelector("#status").textContent.includes("保存完了")&&!document.querySelector("#workspace").inert');ok('save commits data without activation',state()=={'revisions':3,'releases':2})
        page.locator('#releasePrepare').click();page.wait_for_function('!document.querySelector("#releaseActivate").hidden&&!document.querySelector("#workspace").inert');ok('prepare creates no activation',state()=={'revisions':3,'releases':2});ok('candidate identifies saved revision','保存版' in page.locator('#releaseInfo').inner_text());page.locator('#releaseActivate').scroll_into_view_if_needed();page.screenshot(path=str(root/'r105-preview-confirm-390.png'))
        page.locator('#releaseActivate').click();page.wait_for_function('document.querySelector("#status").textContent.includes("確認版の切替完了")&&!document.querySelector("#workspace").inert');ok('explicit activation creates one release',state()=={'revisions':3,'releases':3});ok('no duplicate confirm button',page.locator('#releaseActivate').is_hidden())
        page.locator('#legacyRefresh').click();page.wait_for_function('document.querySelectorAll("#legacyHistory .draft").length===1&&!document.querySelector("#workspace").inert');ok('legacy history still available',page.locator('#legacyHistory .draft').count()==1)
        for w in [320,390,768,1440]:
            page.set_viewport_size({'width':w,'height':844});ok('no horizontal overflow '+str(w),page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        ok('no JS errors',not errors);b.close()
    (root/'qa-r105-browser.json').write_text(json.dumps({'pass':len(checks),'total':len(checks),'checks':checks,'scope':'Chromium explicit fetch/sessionStorage relay to actual bundled Worker local HTTP adapter, synthetic identity and SQLite; not native browser transport or actual Cloudflare'},ensure_ascii=False,indent=2)+'\n');print('PASS',len(checks))
except Exception as e:
    (root/'qa-r105-browser-failure.json').write_text(json.dumps({'checks':checks,'error':str(e)},ensure_ascii=False,indent=2)+'\n');raise
finally:
    server.terminate();server.wait(timeout=5)
