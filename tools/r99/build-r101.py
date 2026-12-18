from pathlib import Path
r=Path(__file__).parent

def change(name, output, edits):
    s=(r/name).read_text()
    for a,b in edits:
        assert s.count(a)==1,(name,a,s.count(a))
        s=s.replace(a,b)
    (r/output).write_text(s)
change('store-r99.cjs','store-r101.cjs',[("require('./plan-r99.cjs')","require('./plan-r101.cjs')")])
change('api-r99.cjs','api-r101.cjs',[("require('./plan-r99.cjs')","require('./plan-r101.cjs')"),("require('./store-r99.cjs')","require('./store-r101.cjs')")])
sections=[('hours','通常営業時間',False),('holiday','定休日',False),('special','臨時休業・特別営業',True),('notice','お知らせ',False),('link','外部リンク',True)]
extra=''.join(f'<details class="panel"><summary>{label}</summary><div id="{k}"></div>'+ (f'<button id="add-{k}" class="secondary">＋ 登録を追加</button>' if add else '')+'</details>' for k,label,add in sections)
change('admin.html','admin-r101.html',[('R99 QA','R101 QA'),('R99 試験版','R101 試験版'),('<div class="actions">',extra+'<p>営業時間は営業開始曜日で指定します。日跨ぎ・定休日・臨時営業の矛盾は保存前に検証します。既存翻訳は保持しますが、変更後の公開には別途翻訳確認が必要です。</p><div class="actions">'),('href="/admin.css"','href="/admin-r101.css"'),('src="/admin.js"','src="/admin-r101.js"')])
change('admin.js','admin-r101.js',[
("const isMenu=t=>", "const storeTypes={hours:'通常営業時間',holiday:'定休日',special:'臨時休業・特別営業',notice:'お知らせ',link:'外部リンク'};\nconst allTypes={...menuTypes,...storeTypes};\nconst addTypes=[...Object.keys(menuTypes),'special','link'];\nblank.special={date:'',kind:'臨時休業',startTime:'',endTime:'',nextDay:false,hidden:false};\nblank.link={title:'',url:'',description:'',hidden:false};\nconst isMenu=t=>"),
("k==='hidden'&&type==='event'?'イベントを非表示':", "k==='hidden'&&['special','link'].includes(type)?'非表示':k==='title'&&type==='link'?'リンク名':k==='date'&&type==='special'?'対象日':k==='hidden'&&type==='event'?'イベントを非表示':"),
("const labels={name:","const labels={mode:'表示方式',first:'営業開始曜日',last:'営業終了曜日',open:'開店時刻',close:'閉店時刻',day:'定休日',kind:'営業区分',ja:'お知らせ（日本語）',name:"),
("...Object.keys(menuTypes).map(k=>[k,k])","...Object.keys(allTypes).map(k=>[k,k])"),
("const input=make(k==='description'?'textarea':'input');", "const choices=k==='kind'?['臨時休業','特別営業']:k==='mode'?['定型表示','原文表示','非表示']:['first','last','day'].includes(k)?['','月','火','水','木','金','土','日']:null;const input=make(choices?'select':['description','ja'].includes(k)?'textarea':'input');if(choices)for(const opt of choices){const item=make('option',opt||'未設定');item.value=opt;input.append(item);}"),
("else if(k.endsWith('Time'))input.type='time';", "else if(k.endsWith('Time')||['open','close'].includes(k)){input.type='text';input.placeholder='HH:MM（24時間）';input.pattern='[0-9]{2}:[0-9]{2}';input.maxLength=5;input.autocomplete='off';input.spellcheck=false;}"),
("k==='description'||k==='schedule'", "k==='ja'||k==='description'||k==='schedule'"),
("...Object.keys(menuTypes).map(k=>'add-'+k)","...addTypes.map(k=>'add-'+k)"),
("['guests','events','drafts',...Object.keys(menuTypes)]","['guests','events','drafts',...Object.keys(allTypes)]"),
("menuTypes[o.type]","allTypes[o.type]"),
("['guests','events','drafts','history',...Object.keys(menuTypes)]","['guests','events','drafts','history',...Object.keys(allTypes)]"),
("...Object.keys(menuTypes).map(k=>['add-'+k,k])","...addTypes.map(k=>['add-'+k,k])"),
("o.type==='event'&&!dateOK(o.value.date)","(['event','special'].includes(o.type)&&!dateOK(o.value.date)||o.type==='special'&&!o.value.date)"),
("kind:'CURRAGH-R99-review'","kind:'CURRAGH-R101-review'"),
("curragh-r94-pending","curragh-r101-pending")])
(r/'admin-r101.css').write_text((r/'admin.css').read_text()+'\nselect{font:inherit;min-width:0;max-width:100%;width:100%;padding:10px;border:1px solid #a8b4ad;border-radius:8px;background:white;color:#173b30}textarea[data-field=ja]{min-height:100px}details.panel{background:white;border-radius:14px;margin:12px 0;padding:12px 16px;border:1px solid #dce2d8}details.panel summary{font-size:17px}\n')
