import json, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path('/mnt/data/r55-qa')
prefix=(p/'prefix.txt').read_text().rstrip('\n'); script=(p/'script.js').read_text().rstrip('\n')
def checksum(s):
 h=14695981039346656037
 for c in s:h=((h^ord(c))*1099511628211)&((1<<64)-1)
 return f'{h:016x}'
assert checksum(prefix)=='f40c676ba0339a4b' and checksum(script)=='d910bb604de23632'
rows=[dict(type='store',registered=i==0,source=f'架空商品{i:02}',language='en' if i%2==0 else 'de',status='確認待ち' if i==0 else '既存試作訳・未正式承認',translation='Fixture product '+str(i),secondary='',location='data/menu-beer.json/items/'+str(i)) for i in range(24)]
rows += [dict(type='ui',key=f'ui-{i:02}',kind='hero' if i==0 else 'text',registered=i==2,source=f'架空UI{i:02}',language='fr',status='確認待ち',translation='Fixture UI '+str(i),secondary='Second line' if i==0 else '',location=f'ui-{i:02}') for i in range(4)]
rows.append(dict(type='store',registered=False,source='<script>bad</script>',language='en',status='未翻訳',translation='',secondary='',location='fixture'))
fixture=prefix+json.dumps(rows,ensure_ascii=False).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')+'</script><script>'+script+'</script></body></html>'
(p/'fixture.html').write_text(fixture)
results={}; errors=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':320,'height':800})
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(fixture);page.wait_for_selector('.entry')
 def check(k,v): results[k]=bool(v)
 def out():return json.loads(page.locator('#output').input_value())['items']
 def selected():return page.locator('#selected').inner_text()
 check('initial29',page.locator('#count').inner_text().startswith('29件'))
 check('page20',page.locator('.entry').count()==20)
 check('emptyExportDisabled',page.locator('#export-store').is_disabled() and page.locator('#export-ui').is_disabled())
 check('registeredDisabled',page.locator('.entry input').first.is_disabled())
 page.locator('#pick-page').click();check('pageSelection19','店舗情報 19件' in selected())
 page.locator('#next').click();check('next9',page.locator('.entry').count()==9)
 page.locator('#pick-page').click();check('persistAcrossPages','店舗情報 24件 / 固定UI 3件' in selected())
 page.locator('#export-store').click();x=out();check('store24',len(x)==24 and all('key' not in a and a['status']=='確認待ち' for a in x))
 check('registeredExcluded',all(a['source']!='架空商品00' for a in x))
 check('storeDestination','data/translation-reviews.json' in page.locator('#message').inner_text())
 page.locator('#export-ui').click();x=out();check('ui3',len(x)==3 and all('key' in a and a['status']=='確認待ち' for a in x));check('heroSecond',x[0]['secondary']=='Second line')
 check('uiDestination','data/ui-approvals.json' in page.locator('#message').inner_text())
 page.locator('#type').select_option('ui');check('typeFilter4',page.locator('#count').inner_text().startswith('4件'))
 page.locator('#lang').select_option('fr');check('languageFilter4',page.locator('.entry').count()==4)
 page.locator('#query').fill('NO MATCH');check('emptyState',page.locator('.empty').inner_text()=='該当する項目はありません。')
 check('selectionRetained','店舗情報 24件 / 固定UI 3件' in selected())
 page.locator('#clear').click();check('clear',page.locator('#output').input_value()=='' and page.locator('#export-store').is_disabled() and '店舗情報 0件 / 固定UI 0件' in selected())
 page.locator('#query').fill('');page.locator('#type').select_option('');page.locator('#lang').select_option('');page.locator('#query').fill('<script>');check('escapedText',page.locator('.entry').count()==1 and '<script>bad</script>' in page.locator('.entry').inner_text())
 page.locator('.entry input').check();page.locator('#export-store').click();check('individualSelection',len(out())==1 and out()[0]['source']=='<script>bad</script>')
 page.locator('#select').click();check('selectJSON',page.locator('#output').evaluate('(e)=>e.selectionStart===0&&e.selectionEnd===e.value.length'))
 page.locator('#query').fill('');page.locator('#clear').click()
 for width in [320,360,390,520,768,1024,1440]:
  page.set_viewport_size({'width':width,'height':800});page.wait_for_timeout(100)
  check(f'noOverflow{width}',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
  check(f'target44_{width}',page.locator('#pick-page').bounding_box()['height']>=44)
 check('noPageErrors',not errors)
 version=browser.version;browser.close()
report={'scope':'synthetic rows; exact prefix and script length + FNV codepoint checksum from GitHub readback; no live CMS or full site','browser':version,'checksums':{'prefix':checksum(prefix),'script':checksum(script)},'tests':results,'passed':sum(results.values()),'total':len(results),'errors':errors}
(p/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False,indent=2))
