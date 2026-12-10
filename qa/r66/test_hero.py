import json,sys,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]); out=Path(sys.argv[2]); assert not out.exists()
manifest=json.loads((root/'manifest.json').read_text());html=(root/'R66-preview.html').read_text();checks={};errors=[];requests=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 page=b.new_page(viewport={'width':1440,'height':900});page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url) if not r.url.startswith('data:') else None);page.route('**/*',lambda r:r.abort())
 page.set_content(html,wait_until='domcontentloaded');page.wait_for_function("document.documentElement.dataset.contentStatus==='loaded'",timeout=15000)
 page.wait_for_function("!document.querySelector('#r65-video').hidden && document.querySelector('#r65-video').currentTime>0.1",timeout=15000)
 v=page.locator('#r65-video');checks['playing']=v.evaluate('(v)=>!v.paused&&v.currentTime>0');checks['mutedLoop']=v.evaluate('(v)=>v.muted&&v.loop&&v.playsInline');checks['menu57']=page.locator('.menu-list li').count()==57
 checks['videoDuration']=v.evaluate('(v)=>Math.abs(v.duration-12)<.09');page.locator('#r65-motion').click();checks['pause']=v.evaluate('(v)=>v.paused');page.locator('#r65-motion').click();page.wait_for_function("!document.querySelector('#r65-video').paused");checks['resume']=True
 # Real wrap near end rather than wait 12 seconds.
 v.evaluate('(v)=>{v.currentTime=v.duration-.2}');page.wait_for_function("document.querySelector('#r65-video').currentTime<1",timeout=4000);checks['loopWrap']=True
 for width in [320,390,768,1440]:
  page.set_viewport_size({'width':width,'height':850});checks[f'layout{width}']=page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  for lang in ['ja','en','zh-Hans','ko','pt','fr','de']:
   page.locator('#language').select_option(lang);checks[f'{width}-{lang}']=page.locator('html').get_attribute('lang')==lang and page.locator('.menu-list li').count()==57 and page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 reduced=b.new_page(viewport={'width':390,'height':850},reduced_motion='reduce');reduced.route('**/*',lambda r:r.abort());reduced.set_content(html,wait_until='domcontentloaded');reduced.wait_for_function("document.documentElement.dataset.contentStatus==='loaded'");reduced.wait_for_function("!document.querySelector('#r65-poster').hidden");checks['reducedMotion']=reduced.locator('#r65-video').is_hidden();checks['poster']=reduced.locator('#r65-poster').evaluate('(i)=>i.naturalWidth>0');checks['noindex']=page.locator('meta[name=robots]').get_attribute('content')=='noindex,nofollow,noarchive';checks['noExternalNetwork']=not requests;checks['noExceptions']=not errors
 version=b.version;b.close()
for name,v in manifest['outputs'].items():
 checks['hash-'+name]=hashlib.sha256((root/'media'/name).read_bytes()).hexdigest()==v['sha256']
report={'scope':'synthetic fixture; actual encoded media and full R65 embedded preview DOM; no real pub/stock footage, no HTTP/CMS','browser':version,'checks':checks,'passed':sum(checks.values()),'total':len(checks),'errors':errors,'requests':requests,'media':{k:{'bytes':v['bytes'],'sha256':v['sha256'],'duration':v['probe']['format'].get('duration'),'width':v['probe']['streams'][0].get('width'),'height':v['probe']['streams'][0].get('height'),'audio':any(s['codec_type']=='audio' for s in v['probe']['streams'])} for k,v in manifest['outputs'].items()}}
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False,indent=2));assert all(checks.values())
