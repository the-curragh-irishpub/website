import json, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parent
prefix=(p/'prefix.txt').read_text().rstrip('\n'); script=(p/'script.js').read_text().rstrip('\n')
def fnv(s):
 h=14695981039346656037
 for c in s:h=((h^ord(c))*1099511628211)&((1<<64)-1)
 return format(h,'x')
assert (len(prefix),fnv(prefix),len(script),fnv(script))==(3277,'735d84132319231',9696,'79cf407b0d2d2d6')
wrap=lambda items:dict(version=1,items=items)
rows=[dict(source=f'架空商品{i:02}',language='en',translation=f'Fixture {i}',status='確認待ち') for i in range(396)]
ui=[dict(source=f'架空見出し{i:02}',language='de',translation='Überschrift '+str(i),status='確認待ち',key=f'ui-{i:03}',kind='text',secondary='') for i in range(366)]
ui[0].update(kind='hero',secondary='Zweite Zeile')
rows[0]['translation']='<script>no execution</script>'
current=rows[1].copy(); protected={**rows[2], 'status':'承認済み'}
snapshot=dict(sourceHead='c01a9840c3af06010494a0dc4cecfa6557800a43',rows=[dict(**r,type='store',registered=i in (1,2)) for i,r in enumerate(rows)]+[dict(**r,type='ui',registered=False) for r in ui],store=wrap([current]),protected=wrap([protected]),ui=wrap([]))
fixture=prefix+json.dumps(snapshot,ensure_ascii=False).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')+'</script><script>'+script+'</script></body></html>'
(p/'fixture.html').write_text(fixture)
checks={};errors=[];requests=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=browser.new_page(viewport={'width':320,'height':800});page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url));page.route('**/*',lambda route:route.abort());page.set_content(fixture)
 l=page.locator
 def check(k,v):checks[k]=bool(v)
 def run(items):l('#input').fill(json.dumps(wrap(items),ensure_ascii=False));l('#check').click()
 def output():return json.loads(l('#output').input_value())['items']
 check('initialHidden',l('#result').is_hidden() and l('#export').is_hidden())
 check('headDisplayed',snapshot['sourceHead'] in l('#revision').inner_text())
 run([rows[0],rows[1],*rows[3:]])
 check('storeCounts',l('#before').inner_text()=='1' and l('#after').inner_text()=='395' and l('#added').inner_text()=='394' and l('#unchanged').inner_text()=='1')
 check('storeOutput',len(output())==394 and all(x['status']=='確認待ち' and 'key' not in x for x in output()))
 check('literalMarkup',l('#changes').inner_text().find('<script>no execution</script>')>=0)
 check('page20',l('#changes article').count()==20);l('#next').click();check('pageNext','2・20' in l('#count').inner_text());l('#prev').click();check('pagePrev','1・20' in l('#count').inner_text());l('#select').click();check('selectJSON',l('#output').evaluate('(e)=>e.selectionStart===0&&e.selectionEnd===e.value.length'))
 l('#input').fill('{');check('invalidateInput',l('#result').is_hidden() and l('#export').is_hidden() and l('#output').input_value()=='');l('#check').click();check('badJSON','JSONの形式が不正' in l('#status').inner_text())
 run([rows[0],rows[2]]);check('atomicProtection',l('#export').is_hidden() and l('#added').inner_text()=='0' and '承認記録が存在します' in l('#issues').inner_text());check('blockedLabel','停止中（追加されません）' in l('#changes').inner_text());check('compareProtected','承認済み' in l('#issues').inner_text())
 run([dict(rows[1],translation='別訳')]);check('existingConflict','既存記録との不一致' in l('#issues').inner_text());check('compareExisting','別訳' in l('#issues').inner_text() and rows[1]['translation'] in l('#issues').inner_text())
 run([dict(rows[0],translation='changed')]);check('candidateConflict','翻訳候補が変更されています' in l('#issues').inner_text());check('compareCandidate','changed' in l('#issues').inner_text())
 run([rows[0],rows[0]]);check('duplicate','入力内の重複' in l('#issues').inner_text() and l('#export').is_hidden())
 run([dict(rows[0],status='承認済み')]);check('approvalRejected','入力形式が不正' in l('#issues').inner_text())
 run([rows[1]]);check('idempotent',l('#unchanged').inner_text()=='1' and l('#added').inner_text()=='0' and l('#export').is_hidden())
 run([rows[0]]);l('#type').select_option('ui');check('invalidateType',l('#export').is_hidden() and l('#output').input_value()=='')
 run(ui);check('ui366',l('#added').inner_text()=='366' and len(output())==366);check('heroTwoLines',output()[0]['secondary']=='Zweite Zeile');check('uiDestination','data/ui-approvals.json' in l('#destination').inner_text());check('uiLastPage',l('#count').inner_text().endswith('19ページ'))
 run([dict(ui[0],secondary='違う')]);check('heroMismatch','翻訳候補が変更されています' in l('#issues').inner_text() and l('#export').is_hidden())
 run([rows[0]]);check('mixedReject','入力形式が不正' in l('#issues').inner_text());run([dict(ui[0],source='変更した原文')]);check('staleSource','原文が存在しない' in l('#issues').inner_text())
 l('#type').select_option('store');run([dict(rows[0],language='ja')]*101);check('errorCap',l('#issues article').count()==100 and '先頭100件' in l('#issues').inner_text())
 run([rows[0]]);widths=[320,360,390,520,768,1024,1440];layouts=[]
 for width in widths:
  page.set_viewport_size({'width':width,'height':800});page.wait_for_timeout(50)
  scroll=page.evaluate('document.documentElement.scrollWidth');target=l('#check').bounding_box()['height'];layouts.append(dict(width=width,scrollWidth=scroll,buttonHeight=target));check('noOverflow'+str(width),scroll<=width);check('target44_'+str(width),target>=44)
 l('#reset').click();check('reset',l('#input').input_value()=='' and l('#output').input_value()=='' and l('#result').is_hidden());check('noPageErrors',not errors);check('noNetwork',not requests);version=browser.version;browser.close()
report=dict(scope='R57 exact prefix/script checksum; 762 synthetic rows and actual Chromium; no live data or CMS',browser=version,checksums=dict(prefix=fnv(prefix),script=fnv(script)),checks=checks,layouts=layouts,errors=errors,requests=requests,passed=sum(checks.values()),total=len(checks));(p/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False,indent=2));assert all(checks.values())
