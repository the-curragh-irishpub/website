# THE CURRAGH 管理画面ガイド（メール／Googleログイン方式）

保存用キーは廃止しました。管理画面は **メール認証（ワンタイムコード）または
Googleアカウント** でログインして使います。ブックマークしておけばいつでも開けます。

- 管理画面（ブックマーク用）: https://the-curragh-admin.kyosuke2121.workers.dev/
- 入口ページ: https://the-curragh-irishpub.github.io/website/admin.html
- 公開サイト: https://the-curragh-irishpub.github.io/website/

## 日常の使い方（マスター）

1. ブックマークから管理画面を開く。
2. ログイン画面が出たら、許可されたメールアドレスを入力し、届いたコードを入れる
   （または Google アカウントでログイン）。ログイン状態は一定期間保持されます。
3. 金額・ゲストビール・商品の表示／非表示・追加・削除を編集する。
4. 「変更を保存して公開」を押す。公開サイトへすぐに反映されます。
5. イベント情報は Instagram を更新してください。サイトへ自動で表示されます。

コードやパスワードをチャット・メールで送る必要はありません。入力はログイン画面だけです。

## 初回セットアップ（管理者本人の操作が1回だけ必要・無課金）

Cloudflare の無料プラン（Workers / KV / Zero Trust）で完結します。
認証情報を第三者へ渡さず、本人が下記を行ってください。

### 1. KV（保存場所）を作る
Cloudflare ダッシュボード → Workers & Pages → KV → 名前空間を作成
（名前例: `curragh-menu`）。表示される ID を控える。

### 2. Worker を2つ作る
Workers & Pages → アプリケーションを作成 → Worker を作成。
- 名前 `the-curragh-admin`、コードは `worker/src/index.js` の内容を貼り付けてデプロイ。
- 同じコードでもう1つ、名前 `the-curragh-menu` も作る（公開メニュー読み取り用）。
- 両方に KV バインディング `MENU_KV`（手順1の名前空間）を付ける。
- `the-curragh-admin` 側だけ、変数 `ALLOWED_EMAILS` に保存できる人の
  メールアドレス（マスターと管理者、カンマ区切り）を設定する。

CLI派は `worker/wrangler.toml` の `REPLACE_WITH_KV_NAMESPACE_ID` と
`REPLACE_WITH_MASTER_EMAIL` を置き換えて `wrangler deploy` と
`wrangler deploy --env menu` でも同じことができます。

### 3. ログイン（Cloudflare Access）を付ける
Zero Trust ダッシュボード → Access → アプリケーション → アプリケーションを追加
→ セルフホスト型。
- ドメイン: `the-curragh-admin.kyosuke2121.workers.dev`
- ログイン方法: **One-time PIN（メール）** を有効化。Google を使う場合は
  設定 → 認証 → ログイン方法 → Google も追加する。
- ポリシー: 許可するメールアドレスをマスターと管理者だけに限定する
  （ドメイン全体や全員許可にしない）。
- セッション期間: まず 24時間〜1週間程度がおすすめ。

`the-curragh-menu` 側には Access を付けない（公開メニューの読み取り専用。
保存は認証情報が無いため常に拒否されます）。

### 4. 動作確認
1. 管理画面URLを開き、メールコード（またはGoogle）でログインできるか。
2. 金額を1件変えて保存し、公開サイトに反映されるか。
3. 許可していないメールでは入れないか。

## 注意
- 説明文を変更した場合、他言語表示では新しい説明文が日本語のまま出ることが
  あります（翻訳は別途反映）。
- メニューの初期値は現在の公開メニュー（data/menu.json）が自動で使われます。
- 保存データは KV に入ります。GitHub の data/menu.json は初期値／予備です。
