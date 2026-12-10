'use strict';
// R51: allowlisted projection, never mutate source objects. Preview only.
const MENUS=['beer','whiskey','cocktails','soft','food'];
const JSON_FILES=['content.json','data/news.json','data/photos.json',...MENUS.map(x=>'data/menu-'+x+'.json'),'data/visit.json','data/events.json','data/links.json','data/store-fields.json','data/special-hours.json'];
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function requireObject(x){if(!plain(x))throw Error('Invalid object');return x;}
function str(x,max){return typeof x==='string'&&x.length<=max?x.trim():'';}
function pair(x,max){return {ja:str(x?.ja,max)};}
function visible(x){return plain(x)&&(x.hidden===undefined||x.hidden===null||x.hidden===false);}
function rows(x,max,strict=false){requireObject(x);if(!Array.isArray(x.items)||x.items.length>max)throw Error('Invalid rows or limit');return x.items.filter(v=>visible(v)&&(!strict||v.hidden!==null));}
const time=x=>typeof x==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x);
function times(x,required=false){
 const a=x.startTime,b=x.endTime,n=x.nextDay;
 const empty=v=>v===undefined||v===null||v==='';
 if(!empty(n)&&typeof n!=='boolean')return null;
 if(empty(a)&&empty(b))return required||n===true?null:{};
 if(!time(a))return null;
 if(empty(b))return required||n===true?null:{startTime:a};
 if(!time(b))return null;
 const minutes=v=>Number(v.slice(0,2))*60+Number(v.slice(3));
 const length=minutes(b)-minutes(a)+(n===true?1440:0);
 return length>0&&length<=1440?{startTime:a,endTime:b,nextDay:n===true}:null;
}
function date(x,optional=false){
 if(optional&&(x===undefined||x===null||x===''))return '';
 if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return null;
 const d=new Date(x+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===x?x:null;
}
function url(x){return typeof x==='string'&&x.length<=1000&&!/[\s\\\u0000-\u001f\u007f]/.test(x)&&/^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}(?:[/?#][^\s\\]*)?$/i.test(x)?x:'';}
function sanitize(read){
 const out=Object.create(null),settings=requireObject(read('data/store-fields.json'));
 if(settings.schema!==1)throw Error('Invalid store fields schema');
 const modes=['定型表示','原文表示','非表示'],spec={hours:['first','last','open','close','nextDay'],holiday:['day'],seating:['seats','budgetMin','budgetMax'],admission:['minimumAge','smoking','provisional']};
 const config={schema:1};
 const day=x=>typeof x==='string'&&x.length===1&&'月火水木金土日'.includes(x);
 const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const structured={hours:v=>day(v.first)&&day(v.last)&&typeof v.nextDay==='boolean'&&!!times({startTime:v.open,endTime:v.close,nextDay:v.nextDay},true),holiday:v=>day(v.day),seating:v=>int(v.seats,1,9999)&&int(v.budgetMin,0,1000000)&&int(v.budgetMax,0,1000000)&&v.budgetMin<=v.budgetMax,admission:v=>int(v.minimumAge,1,120)&&['全席喫煙可','喫煙条件を掲載しない'].includes(v.smoking)&&typeof v.provisional==='boolean'};
 for(const [k,keys] of Object.entries(spec)){
  const v=requireObject(settings[k]);if(!modes.includes(v.mode))throw Error('Invalid store mode '+k);
  const row={mode:v.mode};if(v.mode==='定型表示'){if(!structured[k](v))throw Error('Invalid structured field '+k);for(const field of keys)row[field]=v[field];}
  config[k]=row;
 }
 out['data/store-fields.json']=config;
 const store=requireObject(read('content.json'));if(store.schema!==1)throw Error('Invalid store schema');
 out['content.json']={schema:1,address:pair(store.address,240),phone:str(store.phone,30),hours:config.hours.mode==='原文表示'?pair(store.hours,160):{ja:''},holiday:config.holiday.mode==='原文表示'?pair(store.holiday,100):{ja:''}};
 const news=requireObject(read('data/news.json'));out['data/news.json']={notice:pair(news.notice,1000)};
 const visit=requireObject(read('data/visit.json'));out['data/visit.json']={};
 for(const k of ['station','seating','payment','admission','groups'])out['data/visit.json'][k]=config[k]&&config[k].mode!=='原文表示'?{ja:''}:pair(visit[k],240);
 for(const menu of MENUS){const p='data/menu-'+menu+'.json';out[p]={items:rows(read(p),80).flatMap(x=>{const name=pair(x.name,100);return name.ja&&Number.isInteger(x.price)&&x.price>=0&&x.price<=1000000?[{name,price:x.price}]:[];})};}
 out['data/events.json']={items:rows(read('data/events.json'),50,true).flatMap(x=>{const title=str(x.title,120),day=date(x.date,true),range=times(x);return title&&day!==null&&range?[{title,date:day,...range,schedule:str(x.schedule,120),description:str(x.description,1000),url:url(x.url)}]:[];})};
 out['data/links.json']={items:rows(read('data/links.json'),50,true).flatMap(x=>{const title=str(x.title,100),u=url(x.url);return title&&u?[{title,url:u,description:str(x.description,240)}]:[];})};
 // Retain invalid visible calendar rows as an error instead of hiding conflicting information.
 const calendar=requireObject(read('data/special-hours.json'));
 if(!Array.isArray(calendar.items)||calendar.items.some(x=>!plain(x)||x.hidden!=null&&typeof x.hidden!=='boolean'))throw Error('Invalid calendar visibility');
 out['data/special-hours.json']={items:rows(calendar,50).map(x=>{
  const day=date(x.date);if(!day||day<'2000-01-01'||day>'2100-12-31'||!['臨時休業','特別営業'].includes(x.kind))throw Error('Invalid special calendar row');
  if(x.kind==='臨時休業')return {date:day,kind:x.kind};
  const range=times(x,true);if(!range)throw Error('Invalid special opening times');return {date:day,kind:x.kind,...range};
 })};
 const photos=requireObject(read('data/photos.json'));out['data/photos.json']={};
 for(const slot of ['interior','drinks','entrance']){
  const p=photos[slot];if(p?.approved!==true)continue;
  if(typeof p.path!=='string'||p.path.length>240||!/^\/assets\/photos\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(jpg|jpeg|png|webp)$/i.test(p.path)||p.path.includes('..')||!str(p.credit,160)||!pair(p.alt,160).ja)throw Error('Invalid approved photo');
  out['data/photos.json'][slot]={approved:true,path:p.path,credit:str(p.credit,160),alt:pair(p.alt,160)};
 }
 return out;
}
module.exports={sanitize,JSON_FILES};
