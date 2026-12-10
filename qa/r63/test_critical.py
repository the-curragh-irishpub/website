"""R63 real Chromium component test: exact JS slices, synthetic DOM/dependencies.
Usage: python test_critical.py NEW_REPORT [EXACT_FRAGMENT]
Without EXACT_FRAGMENT, extract the slices from content.js in the checkout.
"""
import hashlib, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]).resolve()
assert not out.exists()
if len(sys.argv)==3:
    source=Path(sys.argv[2]).read_text()
else:
    raw=(Path(__file__).resolve().parents[2]/'content.js').read_bytes()
    assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()=='35e3cc3fe62f8cae3ac81268b024f837d56a81b2'
    s=raw.decode()
    bounds=[('const $=s=>','function validate'),('const STRUCT_LOCALES=','function displayDate'),('function translated(','const missingNotes='),('function dynamicTranslation(','function renderLanguage('),('function clearFailedContent(','async function start('),('async function start(','start();})();')]
    source='\n'.join(s[s.index(a):s.index(b,s.index(a))] for a,b in bounds)
h=14695981039346656037
for c in source:h=((h^ord(c))*1099511628211)&((1<<64)-1)
assert len(source)==6080 and h==0x8d166591c9ae5c66
fields=['address','hours','holiday','notice','station','seating','payment','admission','groups']
ids=['holiday-row','notices','events','events-nav','external-links','special-hours','overnight-note','visit-review-note']
fixture='<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>[hidden]{display:none!important}</style></head><body>'+''.join(f'<span data-field="{k}" data-lang="{l}" data-structured="1">fixture old</span>' for k in fields for l in ['ja','en'])+'<p id="phone-value">fixture phone</p><a id="map-link" href="https://example.invalid/">map</a>'+''.join(f'<section id="{k}">fixture</section>' for k in ids)+'<section data-visit-row="station">fixture</section>'+''.join(f'<div id="{k}"><p>fixture</p></div>' for k in ['event-list','external-list','special-hours-list'])+'<div class="menu-preview"><article hidden><p hidden>placeholder</p><ul class="menu-list"><li>fixture item</li></ul></article></div><div class="asset-slots"><div class="has-photo" data-photo-slot="interior"><figure>fixture photo</figure></div></div><p id="content-failure" hidden>failed</p></body></html>'
# Only dependencies of start() are stubs. The six extracted sections are unchanged.
wrapper='''let translationCatalog=Object.create(null),activeLanguage='en',scenario='normal',calls=[];
async function loadContent(){if(scenario==='baseReject')throw Error('fixture rejection');return {data:{extras:{},special:{}},warnings:scenario==='sourcePartial'?['fixture warning']:[]};}
async function loadTranslations(){if(scenario==='translationReject')throw Error('fixture translation');return scenario!=='translationFalse';}
async function loadStaticUI(){if(scenario==='uiReject')throw Error('fixture UI');return scenario!=='uiFalse';}
function validate(){if(scenario==='validationReject')throw Error('fixture validation');return {warnings:[]};}
function apply(){calls.push('apply');if(scenario==='applyReject')throw Error('fixture apply');}
function renderExtras(){calls.push('extras');if(scenario==='extrasReject')throw Error('fixture extras');}
function renderSpecialHours(){calls.push('special');if(scenario==='specialReject')throw Error('fixture special');}
function renderLanguage(lang){calls.push('language:'+lang);}
'''
checks={}; errors=[]; network=[]; scenarios=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']); page=browser.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:network.append(r.url));page.route('**/*',lambda r:r.abort())
    def load():
        page.set_content(fixture)
        page.evaluate('(source)=>{window.qa=new Function(source+"\\nreturn {dynamicTranslation,moneyJPY,clearFailedContent,start,setScenario:v=>scenario=v,setCatalog:v=>translationCatalog=v,calls:()=>calls};")()}',wrapper+source)
    load()
    samples={'hours':'金 18:00〜翌3:00','holiday':'日曜日','seating':'28席 / 2,001〜3,000円','admission':'20歳未満入店不可・全席喫煙可（掲載情報）'}
    for field,src in samples.items():
        for lang in ['en','zh-Hans','ko','pt','fr','de']:
            a=page.evaluate('([f,s,l])=>[qa.dynamicTranslation(f,s,l,true),qa.dynamicTranslation(f,s,l,false)]',[field,src,lang])
            checks[f'{field}_{lang}_structured']=isinstance(a[0],str) and bool(a[0]) and a[0]!=src
            checks[f'{field}_{lang}_unapproved']=a[1] is None
    checks['approved_exact']=page.evaluate('(s)=>{qa.setCatalog({[s]:{en:"Approved fixture"}});return qa.dynamicTranslation("hours",s,"en",false)==="Approved fixture"}',samples['hours'])
    checks['approved_changed_rejected']=page.evaluate('(s)=>qa.dynamicTranslation("hours",s+"変更","en",false)===null',samples['hours'])
    checks['unknown_field_rejected']=page.evaluate('(s)=>qa.dynamicTranslation("address",s,"de",true)===null',samples['hours'])
    checks['invalid_hour_rejected']=page.evaluate('()=>qa.dynamicTranslation("hours","金 25:00〜翌3:00","en",true)===null')
    checks['price_jpy']=page.evaluate('()=>qa.moneyJPY(950,"ja")==="¥950"&&qa.moneyJPY(950,"en")==="950 JPY"')
    for name,expected in [('normal','loaded'),('sourcePartial','partial'),('translationReject','partial'),('translationFalse','partial'),('uiReject','partial'),('uiFalse','partial'),('baseReject','fallback'),('validationReject','fallback'),('applyReject','fallback'),('extrasReject','fallback'),('specialReject','fallback')]:
        load();page.evaluate('(s)=>qa.setScenario(s)',name);page.evaluate('()=>qa.start()')
        actual=page.locator('html').get_attribute('data-content-status');checks['status_'+name]=actual==expected
        if expected=='fallback':
            cleared=page.evaluate('''()=>({fields:[...document.querySelectorAll('[data-field]')].every(e=>!e.hasAttribute('data-structured')&&e.textContent===(e.dataset.field==='address'?'所在地は店舗にご確認ください':e.dataset.field==='hours'?'店舗にご確認ください':'')),phone:document.querySelector('#phone-value').textContent==='—',map:document.querySelector('#map-link').hidden&&!document.querySelector('#map-link').hasAttribute('href'),sections:['holiday-row','notices','events','events-nav','external-links','special-hours','overnight-note','visit-review-note'].every(k=>document.getElementById(k).hidden)&&document.querySelector('[data-visit-row]').hidden,lists:['event-list','external-list','special-hours-list'].every(k=>!document.getElementById(k).children.length),menu:!document.querySelector('.menu-list')&&!document.querySelector('.menu-preview article').hidden&&!document.querySelector('.menu-preview article p').hidden,photo:!document.querySelector('.asset-slots figure')&&!document.querySelector('[data-photo-slot]').classList.contains('has-photo'),notice:!document.querySelector('#content-failure').hidden,language:qa.calls().at(-1)==='language:en'})''')
            checks.update({name+'_'+k:v for k,v in cleared.items()})
        else:checks['retained_'+name]=page.locator('#phone-value').inner_text()=='fixture phone' and page.locator('#content-failure').is_hidden()
        scenarios.append({'scenario':name,'expected':expected,'actual':actual})
    version=browser.version;browser.close()
checks['noPageErrors']=not errors;checks['noNetwork']=not network
report={'sourceBlob':'35e3cc3fe62f8cae3ac81268b024f837d56a81b2','fragmentFNV':'8d166591c9ae5c66','fragmentChars':6080,'browser':version,'scope':'actual Chromium; exact six function sections; synthetic DOM and start dependency stubs, not full site or real fetch','checks':checks,'scenarios':scenarios,'errors':errors,'network':network,'passed':sum(checks.values()),'total':len(checks)}
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='checks'},ensure_ascii=False)); print('FAIL:',[k for k,v in checks.items() if not v]);assert all(checks.values())
