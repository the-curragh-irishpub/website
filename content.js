'use strict';
// R36 candidate. No credentials, build server, or external runtime dependencies.
(()=>{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
function validate(d){
  if(!d||d.schema!==1)throw Error('invalid schema');
  const warnings=[];
  const txt=(v,n)=>typeof v==='string'&&v.length<=n?v.trim():null;
  const fallback={ja:'所在地は店舗にご確認ください',en:'Please contact the pub for its address'};
  function pair(v,n,k,required=false){
    if(v==null&&!required)return {ja:'',en:''};
    let ja=txt(v?.ja??'',n),en=txt(v?.en??'',n);
    if(ja===null||en===null){warnings.push(k);ja=ja??'';en=en??'';}
    if(Boolean(ja)!==Boolean(en)){warnings.push(k);ja=ja||en;en=en||ja;}
    if(required&&!ja){warnings.push(k);return null;}
    return {ja,en};
  }
  const x={address:pair(d.address,240,'address',true)||fallback,hours:pair(d.hours,160,'hours'),holiday:pair(d.holiday,100,'holiday'),notice:pair(d.notice,1000,'notice'),phone:txt(d.phone??'',30),menu:[],photos:{},warnings};
  for(const k of ["station","seating","payment","admission","groups"])x[k]=pair(d.visit?.[k],240,'visit '+k);
  if(x.phone===null||!/^[-+0-9() ]*$/.test(x.phone)|| (x.phone&&!/\d/.test(x.phone))){warnings.push('phone');x.phone='';}
  if(!Array.isArray(d.menu)){if(d.menu!=null)warnings.push('menu');}else{
    if(d.menu.length>400)warnings.push('menu limit');
    for(const m of d.menu.slice(0,400)){
      if(m?.hidden===true)continue;
      if(m?.hidden!=null&&typeof m.hidden!=='boolean'){warnings.push('menu hidden flag');continue;}
      if(!m||!['food','drinks'].includes(m.category)||!Number.isInteger(m.price)||m.price<0||m.price>1000000){warnings.push('menu item');continue;}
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
function apply(d){for(const e of all('[data-field]')){const v=d[e.dataset.field][e.dataset.lang];e.textContent=v||(e.dataset.field==='hours'?(e.dataset.lang==='ja'?'店舗にご確認ください':'Please contact the pub'):'');}let anyVisit=false;for(const k of ["station","seating","payment","admission","groups"]){const row=$('[data-visit-row="'+k+'"]');const show=!!(d[k].ja||d[k].en);if(row)row.hidden=!show;anyVisit=anyVisit||show;}const visitNote=$('#visit-review-note');if(visitNote)visitNote.hidden=!anyVisit;$('#phone-value').textContent=d.phone||'—';const map=$('#map-link');if(d.address.ja==='所在地は店舗にご確認ください'){map.hidden=true;map.removeAttribute('href');}else{map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d.address.ja);}$('#hours-note').hidden=!!d.hours.ja;$('#holiday-row').hidden=!d.holiday.ja;$('#notices').hidden=!d.notice.ja;for(const cat of ['drinks','food']){const art=$('[data-category="'+cat+'"]'),items=d.menu.filter(m=>m.category===cat);if(!items.length)continue;art.querySelector('p').hidden=true;const ul=element('ul');ul.className='menu-list';for(const m of items){const li=element('li'),name=element('span');for(const lang of ['ja','en']){const t=element('span',m.name[lang]);t.dataset.lang=lang;name.append(t);}const price=element('span','¥'+m.price.toLocaleString('ja-JP'));price.className='menu-price';li.append(name,price);ul.append(li);}art.append(ul);}if(d.menu.length)for(const e of all('.menu-intro [data-lang]'))e.textContent=e.dataset.lang==='ja'?'掲載内容は店主確認用です。':'Menu for owner review.';for(const [k,p] of Object.entries(d.photos)){const el=$('[data-photo-slot="'+k+'"]'),fig=element('figure'),img=element('img'),caption=element('figcaption',p.credit);img.alt=p.alt[document.documentElement.lang==='en'?'en':'ja'];img.dataset.altJa=p.alt.ja;img.dataset.altEn=p.alt.en;img.loading='lazy';img.addEventListener('error',()=>{fig.remove();el.classList.remove('has-photo');for(const lang of ['ja','en']){const e=element('span',lang==='ja'?'写真を表示できません':'Photo unavailable');e.dataset.lang=lang;el.append(e);}});img.src=p.src;fig.append(img,caption);el.replaceChildren(fig);el.classList.add('has-photo');}}
$('#language')?.addEventListener('click',()=>{for(const im of all('[data-alt-ja]'))im.alt=document.documentElement.lang==='ja'?im.dataset.altJa:im.dataset.altEn;});
async function loadContent(){
  async function read(path){const r=await fetch('./'+path,{cache:'no-cache',credentials:'same-origin'});if(!r.ok)throw Error('HTTP '+r.status);const raw=await r.text();if(raw.length>150000)throw Error('content too large');const v=JSON.parse(raw);if(!v||typeof v!=='object'||Array.isArray(v))throw Error('invalid content object');return v;}
  const basePromise=read('content.json');
  const paths=['data/news.json','data/photos.json','data/menu-beer.json','data/menu-whiskey.json','data/menu-cocktails.json','data/menu-soft.json','data/menu-food.json','data/visit.json'];
  const [baseResult,...outcomes]=await Promise.allSettled([basePromise,...paths.map(read)]);if(baseResult.status!=='fulfilled')throw baseResult.reason;const base=baseResult.value;if(base.schema!==1)throw Error('invalid schema');const warnings=[];
  const get=i=>{if(outcomes[i].status==='fulfilled')return outcomes[i].value;warnings.push(paths[i]);return {};};
  const notice=get(0).notice??{},photos=get(1),menu=[];
  for(let i=2;i<7;i++){const v=get(i).items;if(v==null)continue;if(!Array.isArray(v)){warnings.push(paths[i]);continue;}if(v.length>80)warnings.push(paths[i]);for(const item of v.slice(0,80)){menu.push({...item,category:i===6?'food':'drinks'});}}
  return {data:{...base,notice,photos,menu,visit:get(7)},warnings};
}
async function start(){try{const result=await loadContent();const d=validate(result.data);d.warnings.push(...result.warnings);apply(d);document.documentElement.dataset.contentStatus=d.warnings.length?'partial':'loaded';if(d.warnings.length)console.warn('Content fields need review',d.warnings);}catch(e){document.documentElement.dataset.contentStatus='fallback';console.warn('R36 content unavailable',e.message);}}
start();})();
