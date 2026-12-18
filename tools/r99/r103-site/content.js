'use strict';
// R52 isolated static UI candidate and approved-only store translations. No credentials, build server, or external runtime dependencies.
(()=>{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const MENU_CATEGORIES=['beer','whiskey','cocktails','soft','food'];
const STRUCTURED_FIELDS=['hours','holiday','seating','admission'];
// R64: bound the entire request, including body read; keep failures local.
async function readText(path,max,timeoutMs=10000){
 const controller=new AbortController();let timer;
 const operation=async()=>{const r=await fetch(path,{cache:'no-cache',credentials:'same-origin',signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status);const raw=await r.text();if(raw.length>max)throw Error('response too large');return raw;};
 const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{reject(Error('request timeout'));controller.abort();},timeoutMs);});
 try{return await Promise.race([operation(),deadline]);}finally{clearTimeout(timer);}
}
function setContentStatus(status){
 document.documentElement.dataset.contentStatus=status;
 const partial=$('#content-partial');if(partial)partial.hidden=status!=='partial';
 const failure=$('#content-failure');if(failure)failure.hidden=status!=='fallback';
}

function validate(d){
  if(!d||d.schema!==1)throw Error('invalid schema');
  const warnings=[];
  const txt=(v,n)=>typeof v==='string'&&v.length<=n?v.trim():null;
  const fallback={ja:'所在地は店舗にご確認ください',en:'Please contact the pub for its address'};
  function pair(v,n,k,required=false){
    const ja=txt(v?.ja??'',n);
    if(ja===null||required&&!ja){warnings.push(k);return required?null:{ja:'',en:''};}
    if(!ja)return {ja:'',en:''};
    const en=txt(v?.en??'',n);
    return {ja,en:en||ja};
  }
  const x={address:pair(d.address,240,'address',true)||fallback,hours:pair(d.hours,160,'hours'),holiday:pair(d.holiday,100,'holiday'),notice:pair(d.notice,1000,'notice'),phone:txt(d.phone??'',30),menu:[],photos:{},overnightNote:d.overnightNote===true,structuredFields:Array.isArray(d.structuredFields)?d.structuredFields.filter(k=>STRUCTURED_FIELDS.includes(k)):[],warnings};
  for(const k of ["station","seating","payment","admission","groups"])x[k]=pair(d.visit?.[k],240,'visit '+k);
  if(x.phone===null||!/^[-+0-9() ]*$/.test(x.phone)|| (x.phone&&!/\d/.test(x.phone))){warnings.push('phone');x.phone='';}
  if(!Array.isArray(d.menu)){if(d.menu!=null)warnings.push('menu');}else{
    if(d.menu.length>400)warnings.push('menu limit');
    for(const m of d.menu.slice(0,400)){
      if(m?.hidden===true)continue;
      if(m?.hidden!=null&&typeof m.hidden!=='boolean'){warnings.push('menu hidden flag');continue;}
      if(!m||!MENU_CATEGORIES.includes(m.category)||!Number.isInteger(m.price)||m.price<0||m.price>1000000){warnings.push('menu item');continue;}
      const name=pair(m.name,100,'menu name',true);if(name)x.menu.push({category:m.category,name,price:m.price});
    }
  }
  for(const k of ['interior','drinks','entrance']){
    const p=d.photos?.[k];if(!p||!p.path||p.approved!==true)continue;
    const credit=txt(p.credit,160),v=p.path;
    if(!credit||typeof v!=='string'||v.length>240||!/^\/assets\/photos\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(jpg|jpeg|png|webp)$/i.test(v)||v.includes('..')){warnings.push('photo '+k);continue;}
    const alt=pair(p.alt,160,'photo alt '+k,true);if(alt)x.photos[k]={src:'.'+v,alt,credit};
  }
  return x;
}
function element(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
function apply(d){for(const e of all('[data-field]')){const v=d[e.dataset.field][e.dataset.lang];e.textContent=v||(e.dataset.field==='hours'?'店舗にご確認ください':'');if(v&&d.structuredFields.includes(e.dataset.field))e.dataset.structured='1';else delete e.dataset.structured;}let anyVisit=false;for(const k of ["station","seating","payment","admission","groups"]){const row=$('[data-visit-row="'+k+'"]');const show=!!(d[k].ja||d[k].en);if(row)row.hidden=!show;anyVisit=anyVisit||show;}const visitNote=$('#visit-review-note');if(visitNote)visitNote.hidden=!anyVisit;$('#phone-value').textContent=d.phone||'—';const map=$('#map-link');if(d.address.ja==='所在地は店舗にご確認ください'){map.hidden=true;map.removeAttribute('href');}else{map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d.address.ja);map.hidden=false;}$('#hours-note').hidden=false;$('#overnight-note').hidden=!d.overnightNote;$('#holiday-row').hidden=!d.holiday.ja;$('#notices').hidden=!d.notice.ja;for(const cat of MENU_CATEGORIES){const art=$('[data-category="'+cat+'"]'),items=d.menu.filter(m=>m.category===cat);if(!art)continue;art.hidden=d.menu.length>0&&!items.length;if(!items.length)continue;art.querySelector('p').hidden=true;const ul=element('ul');ul.className='menu-list';for(const m of items){const li=element('li'),name=element('span');for(const lang of ['ja','en']){const t=element('span',m.name[lang]);t.dataset.lang=lang;t.dataset.dynamic='1';name.append(t);}const price=element('span',moneyJPY(m.price,'ja'));price.className='menu-price';price.dataset.priceJpy=String(m.price);li.append(name,price);ul.append(li);}art.append(ul);}if(d.menu.length)for(const e of all('.menu-intro [data-lang]')){e.textContent=e.dataset.lang==='ja'?'掲載内容は店主確認用です。':'Menu for owner review.';if(e.dataset.lang==='ja')e.dataset.uiKey='menu-active';}for(const [k,p] of Object.entries(d.photos)){const el=$('[data-photo-slot="'+k+'"]'),fig=element('figure'),img=element('img'),caption=element('figcaption',p.credit);img.alt=p.alt[document.documentElement.lang==='en'?'en':'ja'];img.dataset.altJa=p.alt.ja;img.dataset.altEn=p.alt.en;img.loading='lazy';img.addEventListener('error',()=>{fig.remove();el.classList.remove('has-photo');for(const lang of ['ja','en']){const e=element('span',lang==='ja'?'写真を表示できません':'Photo unavailable');e.dataset.lang=lang;if(lang==='ja')e.dataset.uiKey='photo-error';el.append(e);}renderLanguage(activeLanguage);});img.src='./'+p.src.slice(1);fig.append(img,caption);el.replaceChildren(fig);el.classList.add('has-photo');}}
// R45: parse only explicit Japanese formats; never infer missing facts.
const STRUCT_LOCALES={
 ja:{days:['月','火','水','木','金','土','日'],range:'〜',next:'翌',age:n=>n+'歳未満入店不可',smoke:'全席喫煙可',listed:'（掲載情報）',seats:n=>n+'席',yen:n=>n.toLocaleString('ja-JP')+'円',tax:'税込'},
 en:{days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],range:'–',next:' (next day)',age:n=>'Admission for ages '+n+' and over only',smoke:'Smoking permitted throughout',listed:' (listed information)',seats:n=>n+' seats',tax:'Tax included'},
 'zh-Hans':{days:['周一','周二','周三','周四','周五','周六','周日'],range:'至',next:'次日',age:n=>'未满'+n+'岁不得入内',smoke:'所有座位允许吸烟',listed:'（公开资料）',seats:n=>n+'座',tax:'含税'},
 ko:{days:['월','화','수','목','금','토','일'],range:'~',next:'다음 날 ',age:n=>n+'세 미만 입장 불가',smoke:'전 좌석 흡연 가능',listed:'(공개 정보)',seats:n=>n+'석',tax:'세금 포함'},
 pt:{days:['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'],range:'–',next:' (dia seguinte)',age:n=>'Entrada permitida a partir de '+n+' anos',smoke:'Fumo permitido em todos os lugares',listed:' (informação publicada)',seats:n=>n+' lugares',tax:'Impostos incluídos'},
 fr:{days:['Lun.','Mar.','Mer.','Jeu.','Ven.','Sam.','Dim.'],range:'–',next:' (lendemain)',age:n=>'Entrée à partir de '+n+' ans uniquement',smoke:'Tabac autorisé dans tout l’établissement',listed:' (information publiée)',seats:n=>n+' places',tax:'Taxes comprises'},
 de:{days:['Mo','Di','Mi','Do','Fr','Sa','So'],range:'–',next:' (Folgetag)',age:n=>'Einlass erst ab '+n+' Jahren',smoke:'Rauchen an allen Plätzen erlaubt',listed:' (veröffentlichte Angabe)',seats:n=>n+' Plätze',tax:'Inkl. MwSt.'}
};
const weekdayKeys='月火水木金土日';
const LOCALE_MAP={ja:'ja-JP',en:'en-GB','zh-Hans':'zh-CN',ko:'ko-KR',pt:'pt-BR',fr:'fr-FR',de:'de-DE'};
const integer=(s,min,max)=>/^(?:0|[1-9]\d*)$/.test(s)&&Number(s)>=min&&Number(s)<=max?Number(s):null;
function moneyJPY(n,lang){
 if(!Number.isSafeInteger(n)||n<0||n>1000000||!Object.hasOwn(LOCALE_MAP,lang))return null;
 const amount=n.toLocaleString(LOCALE_MAP[lang]);
 return lang==='ja'?'¥'+amount:amount+' JPY';
}
function structuredText(field,source,lang){
 if(!Object.hasOwn(STRUCT_LOCALES,lang)||typeof source!=='string')return null;
 if(lang==='ja')return source;
 const l=STRUCT_LOCALES[lang],s=source.normalize('NFKC').trim().replace(/～/g,'〜');
 const day=k=>l.days[weekdayKeys.indexOf(k)];
 if(field==='hours'){
  const m=s.match(/^([月火水木金土日])(?:〜([月火水木金土日]))?(?:曜(?:日)?)?\s+(\d{1,2}):([0-5]\d)〜(翌)?(\d{1,2}):([0-5]\d)$/);
  if(!m)return null;
  const open=Number(m[3]),close=Number(m[6]),next=!!m[5];
  if(open>23||close>23||(!next&&close*60+Number(m[7])<=open*60+Number(m[4]))||(next&&close*60+Number(m[7])>open*60+Number(m[4])))return null;
  const time=(h,min)=>String(h).padStart(2,'0')+':'+min;
  const start=time(open,m[4]),end=time(close,m[7]),days=day(m[1])+(m[2]?l.range+day(m[2]):'');
  const before=lang==='zh-Hans'||lang==='ko';
  return days+' '+start+l.range+(next&&before?l.next:'')+end+(next&&!before?l.next:'');
 }
 if(field==='holiday'){
  const m=s.match(/^([月火水木金土日])曜日$/);
  return m?day(m[1]):null;
 }
 if(field==='admission'){
  const m=s.match(/^(\d{1,3})歳未満入店不可(?:・全席喫煙可)?(\(掲載情報\))?$/);
  if(!m)return null;const n=integer(m[1],1,120);if(n===null)return null;
  return l.age(n)+(s.includes('全席喫煙可')?'; '+l.smoke:'')+(m[2]?l.listed:'');
 }
 if(field==='seating'){
  const m=s.match(/^(\d{1,4})席\s*\/\s*(\d{1,3}(?:,\d{3})*|\d+)〜(\d{1,3}(?:,\d{3})*|\d+)円$/);
  if(!m)return null;const n=integer(m[1],1,9999),a=integer(m[2].replace(/,/g,''),0,1000000),b=integer(m[3].replace(/,/g,''),0,1000000);
  if(n===null||a===null||b===null||a>b)return null;
  return l.seats(n)+' / '+moneyJPY(a,lang)+l.range+moneyJPY(b,lang);
 }
 return null;
}
function displayDate(iso,lang){
 if(!Object.hasOwn(LOCALE_MAP,lang)||typeof iso!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(iso))return null;
 const t=new Date(iso+'T00:00:00Z');
 if(!Number.isFinite(t.getTime())||t.toISOString().slice(0,10)!==iso)return null;
 return new Intl.DateTimeFormat(LOCALE_MAP[lang],{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(t);
}

// R47: local calendar dates and explicitly day-spanning times, no machine translation.
const scheduleLabels={
 ja:{heading:'臨時休業・特別営業',closed:'臨時休業',special:'特別営業',priority:'記載の日付は通常営業時間より優先します。',unknown:'臨時営業情報は店舗にご確認ください。',time:'日本時間'},
 en:{heading:'Changes to opening hours',closed:'Closed',special:'Special opening hours',priority:'These dates take precedence over regular opening hours.',unknown:'Please contact the pub to confirm any changes to opening hours.',time:'JST'},
 'zh-Hans':{heading:'临时停业与特别营业',closed:'临时停业',special:'特别营业时间',priority:'所列日期以本公告为准。',unknown:'临时营业安排请向酒吧确认。',time:'日本时间'},
 ko:{heading:'임시 휴무·특별 영업',closed:'임시 휴무',special:'특별 영업시간',priority:'기재된 날짜에는 이 안내가 정규 영업시간보다 우선합니다.',unknown:'임시 영업시간은 매장에 문의해 주세요.',time:'일본 시간'},
 pt:{heading:'Alterações ao horário',closed:'Fechado',special:'Horário especial',priority:'Nestes dias, este aviso prevalece sobre o horário habitual.',unknown:'Confirme com o pub eventuais alterações ao horário.',time:'JST'},
 fr:{heading:'Horaires exceptionnels',closed:'Fermeture exceptionnelle',special:'Horaires exceptionnels',priority:'Pour ces dates, cet avis prévaut sur les horaires habituels.',unknown:'Veuillez confirmer les horaires exceptionnels auprès du pub.',time:'JST'},
 de:{heading:'Abweichende Öffnungszeiten',closed:'Geschlossen',special:'Besondere Öffnungszeiten',priority:'An diesen Tagen gelten diese Angaben statt der regulären Öffnungszeiten.',unknown:'Bitte erkundigen Sie sich beim Pub nach abweichenden Öffnungszeiten.',time:'JST'}
};
function calendarDate(x){
 if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x)||x<'2000-01-01'||x>'2100-12-31')return null;
 const t=new Date(x+'T00:00:00Z');return Number.isFinite(t.getTime())&&t.toISOString().slice(0,10)===x?x:null;
}
function tokyoDate(now){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const get=k=>p.find(x=>x.type===k).value;return get('year')+'-'+get('month')+'-'+get('day');
}
function followingDate(iso){const t=new Date(iso+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+1);return t.toISOString().slice(0,10);}
function timeRange(x,required=false){
 const a=x.startTime,b=x.endTime,n=x.nextDay;
 const empty=v=>v===undefined||v===null||v==='';
 const time=v=>typeof v==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
 const min=v=>Number(v.slice(0,2))*60+Number(v.slice(3));
 if(!empty(n)&&typeof n!=='boolean')return null;
 if(empty(a)&&empty(b))return required||n===true?null:{start:'',end:'',nextDay:false};
 if(!time(a))return null;
 if(empty(b))return required||n===true?null:{start:a,end:'',nextDay:false};
 if(!time(b))return null;
 const len=min(b)-min(a)+(n===true?1440:0);if(len<=0||len>1440)return null;
 return {start:a,end:b,nextDay:n===true};
}
function formatTimeRange(range,lang){
 if(!range?.start||!Object.hasOwn(STRUCT_LOCALES,lang))return '';
 const l=STRUCT_LOCALES[lang],before=['ja','zh-Hans','ko'].includes(lang);
 return range.start+(range.end?l.range+(range.nextDay&&before?l.next:'')+range.end+(range.nextDay&&!before?l.next:''):'')+' ('+scheduleLabels[lang].time+')';
}
function validSpecialHours(data,now=new Date()){
 const warnings=[],items=[],today=tokyoDate(now),byDate=new Map(),badDates=new Set(),conflicts=new Set();
 const warn=k=>{if(!warnings.includes(k))warnings.push(k);};
 if(!data||typeof data!=='object'||Array.isArray(data)||!Array.isArray(data.items))return {items,warnings:['special hours unavailable']};
 if(data.items.length>50)return {items,warnings:['special hours limit']};
 for(const x of data.items){
  if(x?.hidden===true)continue;
  const date=calendarDate(x?.date);
  if(!date){warn('special date');continue;}
  if(followingDate(date)<today)continue;
  if(byDate.has(date)){badDates.add(date);warn('duplicate special date');continue;}
  byDate.set(date,null);
  if(!x||x.hidden!=null&&x.hidden!==false||!['臨時休業','特別営業'].includes(x.kind)){badDates.add(date);warn('special type');continue;}
  const range=x.kind==='特別営業'?timeRange(x,true):null;
  if(x.kind==='特別営業'&&!range){badDates.add(date);warn('special hours');continue;}
  byDate.set(date,{date,kind:x.kind==='臨時休業'?'closed':'special',range});
 }
 // Half-open intervals: midnight and exact next opening do not overlap.
 for(const [date,row] of byDate){
  if(!row?.range?.nextDay||row.range.end==='00:00')continue;
  const next=followingDate(date);
  if(next<today||!byDate.has(next))continue;
  const other=byDate.get(next);
  if(badDates.has(date)||badDates.has(next)||!other||other.kind==='closed'||other.range.start<row.range.end){
   conflicts.add(date);conflicts.add(next);warn('overnight special conflict');
  }
 }
 // Invalid or duplicate previous-day rows may have an unknown carryover.
 for(const date of badDates){
  const next=followingDate(date);
  if(next>=today&&byDate.has(next)){conflicts.add(date);conflicts.add(next);warn('ambiguous adjacent special date');}
 }
 for(const [date,row] of byDate){
  if(!row||badDates.has(date)||conflicts.has(date))continue;
  const endDate=row.range?.nextDay&&row.range.end!=='00:00'?followingDate(date):date;
  if(endDate>=today)items.push(row);
 }
 return {items:items.sort((a,b)=>a.date.localeCompare(b.date)),warnings};
}
function renderSpecialHours(special){
 const section=$('#special-hours'),list=$('#special-hours-list');list.replaceChildren();
 const label=(tag,key)=>{const n=element(tag,scheduleLabels.ja[key]);n.dataset.scheduleLabel=key;return n;};
 for(const x of special.items){const a=element('article');a.className='special-card';const t=element('time',x.date);t.dateTime=x.date;t.dataset.eventDate=x.date;a.append(t,label('h3',x.kind));
  if(x.range){const time=element('p');time.dataset.scheduleRange=JSON.stringify(x.range);time.textContent=formatTimeRange(x.range,'ja');a.append(time);}list.append(a);}
 if(special.items.length)list.append(label('p','priority'));
 if(special.warnings.length)list.append(label('p','unknown'));
 section.hidden=!special.items.length&&!special.warnings.length;
}

const localeCodes=['ja','en','zh-Hans','ko','pt','fr','de'];
let activeLanguage='ja',translationCatalog={};
function translated(catalog,source,lang){if(lang==="ja")return source;const v=Object.hasOwn(catalog,source)?catalog[source]?.[lang]:null;return typeof v==="string"&&v.trim()&&v.length<=5000?v:null;}
const missingNotes={ja:'',en:'Some recently updated content is shown in Japanese until translations are available.','zh-Hans':'部分新更新的内容在翻译完成前以日文显示。',ko:'새로 갱신된 일부 내용은 번역이 준비될 때까지 일본어로 표시됩니다.',pt:'Alguns conteúdos atualizados aparecem em japonês até a tradução ficar disponível.',fr:'Certains contenus récemment modifiés restent en japonais en attendant leur traduction.',de:'Einige aktualisierte Inhalte erscheinen bis zur Übersetzung auf Japanisch.'};
let uiCatalog=Object.create(null),uiMode='unavailable';
const uiLabels={ja:['メインナビゲーション','表示言語','写真受領予定'],en:['Main navigation','Language','Photo slots'],'zh-Hans':['主导航','显示语言','待提供照片'],ko:['주 메뉴','표시 언어','사진 등록 예정'],pt:['Navegação principal','Idioma','Espaços para fotos'],fr:['Navigation principale','Langue','Emplacements des photos'],de:['Hauptnavigation','Sprache','Platzhalter für Fotos']};
function staticUI(catalog,key,source,lang){
 if(!Object.hasOwn(catalog,key??''))return null;
 const e=catalog[key];if(e?.source!==source)return null;
 const t=e.translations?.[lang];
 if(e.kind==='hero')return Array.isArray(t)&&t.length===2&&t.every(x=>typeof x==='string'&&x.trim()&&x.length<=500)?t:null;
 return e.kind==='text'&&typeof t==='string'&&t.trim()&&t.length<=5000?t:null;
}
function setUI(node,value){
 if(Array.isArray(value))node.replaceChildren(document.createTextNode(value[0]),element('em',value[1]));
 else node.textContent=value;
}
async function loadStaticUI(){
 uiCatalog=Object.create(null);uiMode='unavailable';
 try{const raw=await readText('./data/ui-preview.json',150000);const v=JSON.parse(raw);if(v.version!==1||!['preview-candidate','approved-only'].includes(v.status)||!v.entries||typeof v.entries!=='object'||Array.isArray(v.entries))throw Error('invalid UI catalog');uiCatalog=v.entries;uiMode=v.status;return true;}catch(e){console.warn('Static UI candidate unavailable',e.message);return false;}
}
// R61: never infer structured provenance from the wording of free text.
function dynamicTranslation(field,source,lang,structured){
 return (structured===true&&STRUCTURED_FIELDS.includes(field)?structuredText(field,source,lang):null)??translated(translationCatalog,source,lang);
}
function renderLanguage(lang){
 if(!localeCodes.includes(lang))lang='ja';activeLanguage=lang;document.documentElement.lang=lang;
 for(const e of all('[data-generated-locale]'))e.remove();
 let incomplete=false;
 for(const ja of all('span[data-lang="ja"]')){
   const en=ja.nextElementSibling;if(!en||en.dataset.lang!=='en')continue;
   const source=ja.textContent.trim(),dynamic=ja.hasAttribute('data-field')||ja.dataset.dynamic==='1';
   ja.hidden=lang!=='ja';en.hidden=lang!=='en';
   const visible=!ja.parentElement.closest('[hidden]:not([data-lang])');
   if(lang==='ja')continue;
   const t=dynamic?(dynamicTranslation(ja.dataset.field,source,lang,ja.dataset.structured==='1')):staticUI(uiCatalog,ja.dataset.uiKey,source,lang);
   const dest=lang==='en'?en:element('span');
   if(lang!=='en'){dest.dataset.lang=lang;dest.dataset.generatedLocale='1';en.after(dest);}
   if(t!==null){setUI(dest,t);dest.lang=lang;}
   else {if(!dynamic&&ja.dataset.uiKey==='ui-08'){dest.replaceChildren(...Array.from(ja.childNodes,n=>n.cloneNode(true)));}else dest.textContent=source;dest.lang='ja';if(source&&visible)incomplete=true;}
 }
 for(const im of all('[data-alt-ja]')){const source=im.dataset.altJa,t=translated(translationCatalog,source,lang);im.alt=t??source;if(lang!=='ja'&&source&&!t&&!im.closest('[hidden]'))incomplete=true;}
 for(const e of all('[data-price-jpy]')){const n=Number(e.dataset.priceJpy);e.textContent=moneyJPY(n,lang)??'';e.title=STRUCT_LOCALES[lang].tax;}
 for(const e of all('time[data-event-date]'))e.textContent=displayDate(e.dataset.eventDate,lang)??e.dataset.eventDate;
 for(const e of all('[data-schedule-label]'))e.textContent=scheduleLabels[lang][e.dataset.scheduleLabel];
 for(const e of all('[data-schedule-range]'))e.textContent=formatTimeRange(JSON.parse(e.dataset.scheduleRange),lang);
 const note=$('#translation-note');if(note){note.textContent=missingNotes[lang];note.hidden=!incomplete||lang==='ja';}
 const labels=uiLabels[lang];const nav=$('nav.links');if(nav)nav.setAttribute('aria-label',labels[0]);const selector=$('#language');if(selector){selector.value=lang;selector.setAttribute('aria-label',labels[1]);}const photos=$('.asset-slots');if(photos)photos.setAttribute('aria-label',labels[2]);
}
const localeSelect=$('#language');localeSelect?.addEventListener('change',()=>{renderLanguage(localeSelect.value);try{localStorage.setItem('curragh-language',activeLanguage);}catch{}});
try{const saved=localStorage.getItem('curragh-language');if(localeCodes.includes(saved))activeLanguage=saved;}catch{}

function validExtras(events,links){
 const str=(x,max)=>typeof x==="string"&&x.length<=max?x.trim():"";
 function https(x){if(typeof x!=="string"||x.length>1000||/[\s\\\u0000-\u001f\u007f]/.test(x))return "";return /^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}(?:[/?#][^\s\\]*)?$/i.test(x)?x:"";}
 function date(x){if(!x)return "";if(typeof x!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(x))return null;const t=new Date(x+"T00:00:00Z");return Number.isFinite(t.getTime())&&t.toISOString().slice(0,10)===x?x:null;}
 const warnings=[];
 const rows=(x,label)=>{if(!Array.isArray(x?.items)){warnings.push(label+' schema');return [];}if(x.items.length>50)warnings.push(label+' limit');return x.items.slice(0,50).filter(v=>{if(!v||typeof v!=='object'||Array.isArray(v)||v.hidden!==undefined&&typeof v.hidden!=='boolean'){warnings.push(label+' row');return false;}return true;});};
 const visible=x=>x.hidden!==true;
 const a=rows(events,'events').filter(visible).flatMap(x=>{const title=str(x.title,120),d=date(x.date),range=timeRange(x);if(!title||d===null||!range){warnings.push('event date or time');return [];}return [{title,date:d,range,schedule:str(x.schedule,120),description:str(x.description,1000),url:https(x.url)}];});
 const b=rows(links,'links').filter(visible).flatMap(x=>{const title=str(x.title,100),url=https(x.url);if(!title||!url){warnings.push('link title or URL');return [];}return [{title,url,description:str(x.description,240)}];});
 return {events:a,links:b,warnings};
}
function renderExtras(extras){
 const pair=(tag,ja)=>{const node=element(tag),a=element("span",ja),b=element("span",ja);a.dataset.lang="ja";b.dataset.lang="en";a.dataset.dynamic="1";b.dataset.dynamic="1";node.append(a,b);return node;};
 const link=(url,label)=>{const a=pair("a",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.className="external-link";return a;};
 const eventBox=$("#event-list"),linkBox=$("#external-list");eventBox.replaceChildren();linkBox.replaceChildren();
 for(const e of extras.events){const a=element("article");a.className="event-card";a.append(pair("h3",e.title));if(e.date){const t=element("time",e.date);t.dateTime=e.date;t.dataset.eventDate=e.date;a.append(t);}if(e.range.start){const t=element('p',formatTimeRange(e.range,'ja'));t.dataset.scheduleRange=JSON.stringify(e.range);a.append(t);}if(e.schedule)a.append(pair("p",e.schedule));if(e.description)a.append(pair("p",e.description));if(e.url)a.append(link(e.url,"イベント詳細"));eventBox.append(a);}
 for(const l of extras.links){const a=element("article");a.className="link-card";a.append(link(l.url,l.title));if(l.description)a.append(pair("p",l.description));linkBox.append(a);}
 $("#events").hidden=extras.events.length===0;$("#external-links").hidden=extras.links.length===0;const nav=$("#events-nav");if(nav)nav.hidden=extras.events.length===0;
}
// R46: structured editing source. Missing or malformed settings fail closed.
function resolveStoreFields(data,settings){
 const warnings=[],out={...data,visit:{...data.visit},structuredFields:[]};
 const valid=settings&&settings.schema===1;
 const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const day=x=>typeof x==='string'&&x.length===1&&'月火水木金土日'.includes(x);
 const time=x=>typeof x==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x);
 const minutes=x=>Number(x.slice(0,2))*60+Number(x.slice(3));
 const format=x=>x.toLocaleString('ja-JP');
 function source(k,make,legacy){
  const f=valid?settings[k]:null;
  if(f?.mode==='原文表示')return legacy;
  if(f?.mode==='非表示')return {ja:'',en:''};
  let ja=null;
  if(f?.mode==='定型表示')ja=make(f);
  if(ja===null){warnings.push('structured '+k);return {ja:'',en:''};}
  out.structuredFields.push(k);return {ja,en:ja};
 }
 out.hours=source('hours',f=>{
  if(!day(f.first)||!day(f.last)||!time(f.open)||!time(f.close)||typeof f.nextDay!=='boolean')return null;
  const length=minutes(f.close)-minutes(f.open)+(f.nextDay?1440:0);
  if(length<=0||length>1440)return null;
  return f.first+(f.first===f.last?'':'〜'+f.last)+' '+f.open+'〜'+(f.nextDay?'翌':'')+f.close.replace(/^0(?=\d:)/,'');
 },data.hours);
 out.holiday=source('holiday',f=>day(f.day)?f.day+'曜日':null,data.holiday);
 // Regular weekday range denotes opening days, not calendar days of closing.
 // Reject an explicit conflict; do not infer the shop's overnight holiday policy.
 const h=settings?.hours,closed=settings?.holiday;
 if(valid&&h?.mode==='定型表示'&&closed?.mode==='定型表示'&&out.hours.ja&&out.holiday.ja){
  const days='月火水木金土日',first=days.indexOf(h.first),last=days.indexOf(h.last),holiday=days.indexOf(closed.day);
  const span=(last-first+7)%7,offset=(holiday-first+7)%7;
  if(offset<=span){warnings.push('regular hours conflict with closing day');out.hours={ja:'',en:''};out.structuredFields=out.structuredFields.filter(k=>k!=='hours');}
 }
 out.overnightNote=!!(valid&&h?.mode==='定型表示'&&h.nextDay===true&&out.hours.ja);

 out.visit.seating=source('seating',f=>int(f.seats,1,9999)&&int(f.budgetMin,0,1000000)&&int(f.budgetMax,0,1000000)&&f.budgetMin<=f.budgetMax?f.seats+'席 / '+format(f.budgetMin)+'〜'+format(f.budgetMax)+'円':null,data.visit?.seating);
 out.visit.admission=source('admission',f=>{
  if(!int(f.minimumAge,1,120)||!['全席喫煙可','喫煙条件を掲載しない'].includes(f.smoking)||typeof f.provisional!=='boolean')return null;
  return f.minimumAge+'歳未満入店不可'+(f.smoking==='全席喫煙可'?'・全席喫煙可':'')+(f.provisional?'（掲載情報）':'');
 },data.visit?.admission);
 return {data:out,warnings};
}

async function loadContent(){
  async function read(path){const raw=await readText('./'+path,150000);const v=JSON.parse(raw);if(!v||typeof v!=='object'||Array.isArray(v))throw Error('invalid content object');return v;}
  const basePromise=read('content.json');
  const paths=['data/news.json','data/photos.json','data/menu-beer.json','data/menu-whiskey.json','data/menu-cocktails.json','data/menu-soft.json','data/menu-food.json','data/visit.json','data/events.json','data/links.json','data/store-fields.json','data/special-hours.json'];
  const [baseResult,...outcomes]=await Promise.allSettled([basePromise,...paths.map(read)]);if(baseResult.status!=='fulfilled')throw baseResult.reason;const base=baseResult.value;if(base.schema!==1)throw Error('invalid schema');const warnings=[];
  const get=i=>{if(outcomes[i].status==='fulfilled')return outcomes[i].value;warnings.push(paths[i]);return {};};
  const notice=get(0).notice??{},photos=get(1),menu=[];
  for(let i=2;i<7;i++){const v=get(i).items;if(!Array.isArray(v)){warnings.push(paths[i]);continue;}if(v.length>80)warnings.push(paths[i]);for(const item of v.slice(0,80)){menu.push({...item,category:MENU_CATEGORIES[i-2]});}}
  const resolved=resolveStoreFields({...base,notice,photos,menu,visit:get(7),extras:validExtras(get(8),get(9))},get(10));
  const special=validSpecialHours(outcomes[11].status==='fulfilled'?outcomes[11].value:null);
  return {data:{...resolved.data,special},warnings:[...new Set([...warnings,...resolved.warnings,...resolved.data.extras.warnings,...special.warnings])]};
}
// R50: browser reads only the staged, approved catalog. No review or candidate files fetched.
async function loadTranslations(){
 translationCatalog=Object.create(null);
 try{
  const raw=await readText('./data/i18n-public.json',1500000);
  const v=JSON.parse(raw);if(v.version!==1||!v.entries||typeof v.entries!=='object'||Array.isArray(v.entries))throw Error('invalid public catalog');
  const entries=Object.create(null);
  for(const [source,row] of Object.entries(v.entries)){
   if(!source||source.length>5000||source!==source.trim()||!row||typeof row!=='object'||Array.isArray(row))throw Error('invalid public catalog row');
   const values=Object.create(null);
   for(const [lang,t] of Object.entries(row)){
    if(!['en','zh-Hans','ko','pt','fr','de'].includes(lang)||typeof t!=='string'||!t.trim()||t.length>5000)throw Error('invalid public translation');
    values[lang]=t;
   }
   entries[source]=values;
  }
  translationCatalog=entries;return true;
 }catch(e){console.warn('Approved translation catalog unavailable',e.message);return false;}
}
// Clear partially applied content as well as the initial HTML fallback.
function clearFailedContent(){
 for(const e of all('[data-field]')){delete e.dataset.structured;e.textContent=e.dataset.field==='address'?'所在地は店舗にご確認ください':e.dataset.field==='hours'?'店舗にご確認ください':'';}
 const phone=$('#phone-value');if(phone)phone.textContent='—';
 const map=$('#map-link');if(map){map.hidden=true;map.removeAttribute('href');}
 for(const sel of ['#holiday-row','#notices','#events','#events-nav','#external-links','#special-hours','#overnight-note','#visit-review-note','[data-visit-row]'])for(const e of all(sel))e.hidden=true;
 for(const sel of ['#event-list','#external-list','#special-hours-list']){const e=$(sel);if(e)e.replaceChildren();}
 for(const e of all('.menu-list,.asset-slots figure'))e.remove();
 for(const e of all('.menu-preview article,.menu-preview article p'))e.hidden=false;
 for(const e of all('[data-photo-slot]')){e.classList.remove('has-photo');}
 const note=$('#content-failure');if(note)note.hidden=false;
}
async function start(){
 const [result,translation,ui]=await Promise.allSettled([loadContent(),loadTranslations(),loadStaticUI()]);
 try{if(result.status!=='fulfilled')throw result.reason;const value=result.value,d=validate(value.data);d.warnings.push(...value.warnings);if(translation.status!=='fulfilled'||!translation.value)d.warnings.push('translation catalog');if(ui.status!=='fulfilled'||!ui.value)d.warnings.push('static UI catalog');apply(d);renderExtras(value.data.extras);renderSpecialHours(value.data.special);renderLanguage(activeLanguage);setContentStatus(d.warnings.length?'partial':'loaded');if(d.warnings.length)console.warn('Content fields need review',d.warnings);}
 catch(e){console.warn('R64 multilingual content unavailable',e.message);clearFailedContent();setContentStatus('fallback');renderLanguage(activeLanguage);}
}
start();})();
