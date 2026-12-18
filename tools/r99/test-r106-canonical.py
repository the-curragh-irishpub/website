"""Canonical visitor DOM rehearsal from an authorized checkout. Not a deployment.
R106 prepared this script but could not execute it against canonical bytes locally.
The browser uses explicit local HTTP fetch/image doubles, not native transport.
"""
from pathlib import Path
import base64,hashlib,json,shutil,subprocess,tempfile,urllib.request
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
fixture=root/'fixture-r106-canonical.json'
expected={'index.html':'2d338ebfebf2e67e2513a5d15383217853fb1d4a','content.js':'1e70770650606d9cebbd45d3513155fa9f578549','data/ui-preview.json':'8f292efacd1be7a5ef216ce13ac4462a3635f951','data/ui-approvals.json':'189020e18bc9acace96439ae7cb707449522be03'}
config=json.loads(fixture.read_text())
for name,h in expected.items():
    b=base64.b64decode(config['staticFiles'][name],validate=True)
    assert hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()==h,name
work=Path(tempfile.mkdtemp(prefix='curragh-r106-canonical-'))
for name in ['build-r105.cjs','gateway-r105.mjs','admin-r105.html','admin-r105.js','admin-r101.css','plan-r99.cjs','plan-r101.cjs','store-r101.cjs','api-r104.cjs','sanitize-preview-data.cjs','translation-approval.cjs','ui-approval.cjs','project-r102.cjs','release-r103.cjs','store-interface-r105.cjs','release-r105.cjs','schema-r99.sql','schema-r105.sql','migrate-r104.cjs','fixture-docs-r105.json','test-r105.mjs']:
    shutil.copy2(root/name,work/name)
shutil.copytree(root/'prior',work/'prior')
(work/'canonical.json').write_text(json.dumps(config,ensure_ascii=False,separators=(',',':')))
alt=json.loads(json.dumps(config));c=json.loads(base64.b64decode(alt['fixed']['content.json']));c['address']['ja']='R106 QA 固定情報変更';alt['fixed']['content.json']=base64.b64encode(json.dumps(c,ensure_ascii=False).encode()).decode()
(work/'canonical-alt.json').write_text(json.dumps(alt,ensure_ascii=False,separators=(',',':')))
for name,out in [('canonical.json','worker-r105.mjs'),('canonical-alt.json','worker-r105-alt.mjs')]:
    subprocess.run(['node','build-r105.cjs',name,out],cwd=work,check=True)
server=subprocess.Popen(['node','test-r105.mjs','--serve'],cwd=work,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
checks=[]
def ok(name,condition):
    assert condition,name
    checks.append(name)
try:
    assert server.stdout.readline().strip()=='PASS 26'
    port=server.stdout.readline().strip();assert port.isdigit();base='http://127.0.0.1:'+port
    with urllib.request.urlopen(base+'/preview/') as r:
        prefix=r.url.removeprefix(base);html=r.read().decode();release=r.headers['X-Curragh-Release']
    assert prefix=='/releases/'+release+'/'
    def fetch_path(path):
        assert isinstance(path,str) and path.startswith('./') and '..' not in path and '?' not in path and '#' not in path
        with urllib.request.urlopen(base+prefix+path[2:],timeout=10) as r:
            assert r.headers['X-Curragh-Release']==release
            return {'body':r.read().decode(),'status':r.status}
    script=fetch_path('./content.js')['body'];assert html.count('<script defer="defer" src="content.js"></script>')==1
    with urllib.request.urlopen(base+prefix+'assets/photos/qa.jpg') as r:
        assert r.headers['X-Curragh-Release']==release
        photo='data:image/jpeg;base64,'+base64.b64encode(r.read()).decode()
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=browser.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/*',lambda route:route.abort());page.expose_function('qaRead',fetch_path)
        page.set_content(html.replace('<script defer="defer" src="content.js"></script>',''))
        page.evaluate("""photo=>{const seen=[];window.qaImages=seen;window.fetch=async(path,o={})=>{const r=await qaRead(path);return new Response(r.body,{status:r.status});};const s=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...s,set(v){seen.push(v);if(v==='./assets/photos/qa.jpg')return s.set.call(this,photo);return s.set.call(this,v);}});}""",photo)
        page.add_script_tag(content=script);page.wait_for_function("['loaded','partial','fallback'].includes(document.documentElement.dataset.contentStatus)")
        ok('canonical render loaded',page.evaluate('document.documentElement.dataset.contentStatus')=='loaded')
        ok('updated notice visible','R105 新しいお知らせ' in page.locator('#notices').inner_text())
        ok('release-relative photo requested',page.evaluate("window.qaImages.includes('./assets/photos/qa.jpg')"))
        for w in [390,1440]:
            page.set_viewport_size({'width':w,'height':844})
            for lang in ['ja','en','zh-Hans','ko','pt','fr','de']:
                page.locator('#language').select_option(lang)
                ok(f'{w}/{lang} locale',page.evaluate('document.documentElement.lang')==lang)
                ok(f'{w}/{lang} notice retained','R105 新しいお知らせ' in page.locator('#notices').inner_text())
                ok(f'{w}/{lang} horizontal overflow absent',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            page.locator('#language').select_option('ja');page.screenshot(path=str(work/f'canonical-{w}.png'),full_page=True)
        ok('no JS errors',not errors);browser.close()
    (work/'qa-r106-canonical.json').write_text(json.dumps({'checks':checks,'pass':len(checks),'total':len(checks),'scope':'canonical DOM, explicit test transport/image doubles, synthetic data and SQLite, no Cloudflare'},ensure_ascii=False,indent=2)+'\n')
    print('PASS',len(checks),work)
except Exception as e:
    (work/'qa-r106-canonical-failure.json').write_text(json.dumps({'checks':checks,'error':str(e)},ensure_ascii=False,indent=2)+'\n');raise
finally:
    server.terminate();server.wait(timeout=5)
