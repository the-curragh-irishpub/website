# R108 | 隔離動画配信改善と実環境試験ゲート
2026-12-14 / parent 7890b46b3ba85f1d0a4450642b8e3b8f1964aa5e (R107)

## 実装・検証
- 承認済み動画を512KiBのSHA-256固定小片に分ける。試験用上限16MiB（最大32小片、全体SHAも版に固定）。D1に動画を格納しない。既存R107のJWT/CSRF/CAS/公開範囲を維持。
- Rangeは対象小片だけ読み、各小片を照合してから送出。単一小片は固定長バイト列、複数はWorkersでFixedLengthStream、Nodeでは通常ストリーム。後続破損時は通信中断（既に送ったバイトは回収不可）。HEADは固定manifestのメタデータのみ。無効・複数rangeは416。内部小片URLは直接アクセス禁止。
- 40/40 統合試験（35従来＋5追加）、13/13 動画/ビルド試験。8MiB合成H264動画で100Bのrangeは512KiB取得（全体の6.25%、93.75%削減）。合成動画は短いH264+paddingで、実店舗の動画ではない。FFmpegの実loopback HTTP Rangeからフレームをデコード。FixedLengthStream分岐はローカル代替実装で確認、実Workers未検証。
- 正本HTML/JSの現行DOMブラウザ検証は未実行。R106 canonical fixtureはGitHubにあるがローカルへの認可済みファイル転送経路なし。次は隔離実QAまたは認可checkoutを用いる。架空データでの旧デザイン試験を正本DOMの試験と扱わない。
- R106契約取得403。R108は追加読取でbilling/usage 403、R96 usage-model 415。無料契約・利用残枠は未確認。Workers Free 10ms CPU/100,000 requests/day、静的資産経由でもWorker firstならリクエスト制限。動画全体を読む場合のCPU制限・HEADヘッダ・実Range・認証・容量・実機再生は未検証。

## 再現（新規展開先、Node 22.16.0/Python/FFmpeg）
R107 ZIPを展開した新規作業ディレクトリにR108ソース4件を置く。GitHub checkoutの場合はtools/r99下にて既存READMEに従い合成fixtures/qa.mp4を復元する。既存出力ディレクトリ・ファイルは上書きせず、新規作業先で実行。
```
python build-r108.py
node make-r108-fixtures.cjs
for x in a alt video; do node build-worker-r108.cjs static-$x-r108/pinned.json worker-r108-$x.mjs; done
python make-test-r108.py
node test-r108.mjs
node test-r108-media.mjs
```

## 次の承認ゲート (R109)
本人がCloudflare Dashboardで Workers Free、D1無料枠、Zero Trust Free、追加費用なしを確認してから、別の新規QA Worker/D1/Accessアプリ（候補名 the-curragh-r109-qa）を作成する承認を受ける。現行R96/既存IdP/TWO/preview/正式サイトを変更しない。R106新規DB初期化を架空データに限定。既存メールOTP IdP・本人限定policyのみ利用、管理者秘密やOTPの共有は禁止。Worker-first全ルート、preview URLs無効、独立資産バインディング、html_handling=none、not_found_handling=noneを読戻し確認。認証なし・内部資産直接取得拒否・署名検証・旧版停止を最初に確認。実CPU/DB/HTTP/Range/HEADを測定し、無料枠に収まらない場合は停止（有料化禁止）。実店舗原本移行、例外承認、マスター権限付与、本番公開は別承認。ユーザーの明示承認まで作成しない。

公式仕様: https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ ; https://developers.cloudflare.com/workers/static-assets/binding/ ; https://developers.cloudflare.com/workers/runtime-apis/response/
