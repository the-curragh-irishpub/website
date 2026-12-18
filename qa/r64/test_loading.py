"""R64 component QA using exact source slices; not whole site.
python qa/r64/test_loading.py NEW_REPORT [EXACT_FRAGMENT]
"""
import hashlib,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]).resolve(); assert not out.exists()
if len(sys.argv)==3: source=Path(sys.argv[2]).read_text()
else:
 raw=(Path(__file__).resolve().parents[2]/'content.js').read_bytes()
 assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()=='1e70770650606d9cebbd45d3513155fa9f578549'
 s=raw.decode();bounds=[('const $=s=>','function validate'),('function timeRange(','function formatTimeRange('),('function validExtras(','function renderExtras(')]
 source='\n'.join(s[s.index(a):s.index(b,s.index(a))] for a,b in bounds)
h=14695981039346656037
for c in source:h=((h^ord(c))*1099511628211)&((1<<64)-1)
assert len(source)==3284 and h==0x7a971baa8efdd798
checks={};errors=[];requests=[];outside=[];timings={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);p=b.new_page()
 p.on('pageerror',lambda e:errors.append(str(e)));p.on('request',lambda r:requests.append(r.url))
 p.route('**/*',lambda r:r.abort())
 p.set_content('<style>[hidden]{display:none!important}</style><p id="content-partial" hidden>partial</p><p id="content-failure" hidden>failure</p>')
 p.evaluate(r'''(s)=>{window.fetch=async(path,o)=>{if(path==='/ok')return {ok:true,text:async()=>"abc"};if(path==='/bad')return {ok:false,status:503};if(path==='/slow')return new Promise((resolve,reject)=>o.signal.addEventListener('abort',()=>reject(Error('aborted'))));throw Error('unexpected path')};window.qa=new Function(s+"\nreturn {readText,setContentStatus,validExtras};")()}''',source)
 def read(path,maxlen=100,ms=1000):
  return p.evaluate('async ([path,max,ms])=>{const t=performance.now();try{return {value:await qa.readText(path,max,ms),elapsed:performance.now()-t}}catch(e){return {error:e.message,elapsed:performance.now()-t}}}',[path,maxlen,ms])
 checks['httpSuccess']=read('/ok')['value']=='abc';checks['http503']=read('/bad')['error']=='HTTP 503';checks['oversize']=read('/ok',2)['error']=='response too large'
 slow=read('/slow',100,100);timings['headersTimeoutMs']=slow['elapsed'];checks['headerTimeout']=slow.get('error')=='request timeout' and 50<=slow['elapsed']<1500
 # Body stall test uses a synthetic response, real browser Promise/timer/AbortController.
 body=p.evaluate('''async()=>{const old=window.fetch;let aborted=false;window.fetch=async(p,o)=>{o.signal.addEventListener('abort',()=>aborted=true);return {ok:true,text:()=>new Promise(()=>{})}};const t=performance.now();try{await qa.readText('/body',100,50);return {bad:true}}catch(e){return {error:e.message,aborted,elapsed:performance.now()-t}}finally{window.fetch=old}}''')
 timings['bodyTimeoutMs']=body['elapsed'];checks['bodyTimeout']=body.get('error')=='request timeout';checks['bodyAborted']=body['aborted'];checks['bodyBounded']=50-10<=body['elapsed']<1500
 checks['recovery']=read('/ok')['value']=='abc'
 for state,partial,fail in [('loaded',False,False),('partial',True,False),('fallback',False,True),('loaded',False,False)]:
  p.evaluate('(s)=>qa.setContentStatus(s)',state);checks['status_'+state]=p.locator('html').get_attribute('data-content-status')==state and p.locator('#content-partial').is_visible()==partial and p.locator('#content-failure').is_visible()==fail
 def extras(events,links):return p.evaluate('([a,b])=>qa.validExtras(a,b)',[events,links])
 empty={'items':[]};x=extras({},{});checks['missingSchema']=x['warnings']==['events schema','links schema'];checks['emptyValid']=extras(empty,empty)['warnings']==[]
 checks['badVisibility']=extras({'items':[{'hidden':'true'}]},empty)['warnings']==['events row'];checks['hiddenValid']=extras({'items':[{'hidden':True}]},empty)['warnings']==[]
 checks['limit']=extras({'items':[{'hidden':True}]*51},empty)['warnings']==['events limit'];checks['invalidLink']=extras(empty,{'items':[{'title':'Fixture','url':'javascript:alert(1)'}]})['warnings']==['link title or URL']
 checks['validLink']=extras(empty,{'items':[{'title':'Fixture','url':'https://example.com/'}]})['links'][0]['url']=='https://example.com/'
 checks['invalidDate']=extras({'items':[{'title':'Fixture','date':'2026-02-30'}]},empty)['warnings']==['event date or time'];checks['overnight']=extras({'items':[{'title':'Fixture','date':'2026-12-10','startTime':'18:00','endTime':'03:00','nextDay':True}]},empty)['events'][0]['range']['nextDay'] is True
 checks['noPageErrors']=not errors;checks['noExternalRequests']=not requests and not outside;version=b.version;b.close()
report={'sourceBlob':'1e70770650606d9cebbd45d3513155fa9f578549','fragmentChars':3284,'fragmentFNV':'7a971baa8efdd798','scope':'real Chromium with synthetic fetch responses, real timers/AbortController and DOM; exact three slices; not full site or real HTTP','browser':version,'checks':checks,'timings':timings,'requests':requests,'outside':outside,'errors':errors,'passed':sum(checks.values()),'total':len(checks)}
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False,indent=2));assert all(checks.values())
