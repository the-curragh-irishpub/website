# THE CURRAGH 管理画面の使い方

## 管理画面
https://the-curragh-irishpub.github.io/website/admin.html

金額・ゲストビール・商品の表示／非表示（オン／オフ）・追加・削除ができます。
保存すると `data/menu.json` が更新され、公開サイトへ1〜2分ほどで反映されます。
イベント情報はInstagramを更新してください。サイトの埋め込みへ自動で表示されます。

## 初回だけ：保存用キーの作成（管理者）
保存にはGitHubの「保存用キー」（Fine-grained personal access token）が必要です。
キーは管理画面を開いた端末のブラウザ内だけに保存されます。チャットやメールで送らないでください。

1. GitHubにログインし、Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token
2. Resource owner: `the-curragh-irishpub`、Repository access: Only select repositories → `website`
3. Permissions → Repository permissions → Contents: Read and write（他は不要）
4. 有効期限を設定して生成し、表示されたキーを管理画面の「保存用キー」欄へ貼って「この端末に保存」

期限が切れたら同じ手順で再発行してください。端末を替えた場合は新しい端末で貼り直します。

## 日常の使い方
1. 管理画面を開く
2. ゲストビール欄／カテゴリを選んで商品の金額などを編集（非表示はチェック、削除はボタン、追加は「＋ 商品を追加」）
3. 「変更を保存して公開」→ 確認ダイアログでOK
4. 1〜2分後に公開サイトで確認

## 注意
- 説明文を変更した場合、他言語表示では新しい説明文が日本語のまま表示されることがあります（翻訳は別途反映）。
- 間違えて保存した場合は、GitHubの履歴から前の状態へ戻せます。困ったら管理者へ連絡してください。
