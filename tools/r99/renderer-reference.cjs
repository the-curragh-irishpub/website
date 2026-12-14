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
function translated(catalog,source,lang){if(lang==="ja")return source;const v=Object.hasOwn(catalog,source)?catalog[source]?.[lang]:null;return typeof v==="string"&&v.trim()&&v.length<=5000?v:null;}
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
module.exports={validSpecialHours,translated,resolveStoreFields};
