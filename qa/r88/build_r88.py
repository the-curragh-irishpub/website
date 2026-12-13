from pathlib import Path
import hashlib,base64,re,sys
p=Path(sys.argv[1]); out=Path(sys.argv[2]); js=Path(__file__).with_name('ai-intake.js').read_text()
s=p.read_text(); assert hashlib.sha256(p.read_bytes()).hexdigest()=='dc6e9c3c41b67d29521c62f4f2f280fb241720e296a3533afeef3ee6f2b3cf97'
ui='''<section id="aiPanel"><h2>AIで更新案を作る</h2><p>ChatGPT・Geminiなど、普段使うAIに指示できます。追加API契約不要。ここからAIへ自動送信はしません。</p><label>変更したい内容<textarea id="aiRequest" rows="3" placeholder="例：新しいゲストビールを1,100円で追加"></textarea></label><button type="button" id="aiMake">AI用の指示文を作成・選択</button><label>生成した指示文（コピーしてAIへ）<textarea id="aiPrompt" rows="4" readonly></textarea></label><p class="notice">店舗情報のうち、銘柄・価格・イベントの登録内容が指示文に含まれます。送信前に確認し、パスワードや個人情報は入力しないでください。</p><label>AIの回答（JSON）を貼り付け<textarea id="aiAnswer" rows="5"></textarea></label><button type="button" id="aiCheck">検証して手入力欄へ取り込む</button><p id="aiStatus" role="status" class="notice"></p></section>'''
s=s.replace('<form id="editor">', '<form id="editor">'+ui,1).replace('店主用更新案 R85','店主用更新案 R88').replace('</style>','textarea{width:100%;min-width:0;padding:10px;font:inherit;border:1px solid #a2ac9e;border-radius:6px;resize:vertical}#aiPanel{border-top:4px solid #ad8647}#aiStatus{overflow-wrap:anywhere}</style>',1)
old=re.search(r'<script>(.*?)</script>',s,re.S); assert old
script=old.group(1)+'\n'+js
s=s[:old.start(1)]+script+s[old.end(1):]
hash=base64.b64encode(hashlib.sha256(script.encode()).digest()).decode();s=re.sub(r"script-src 'sha256-[^']+'",f"script-src 'sha256-{hash}'",s,count=1)
out.write_text(s)
