# R63 公開前資格検証と実行境界（非公開）
対象: R62 HEAD 5822d8b134e703ac009ef878888baeece5a19963。R61 site snapshot の正本は変更していない。

## 実行済み
Chromium 144.0.7559.96、Playwright。content.js blob 35e3cc3fe62f8cae3ac81268b024f837d56a81b2 の6区間（6080文字、FNVコードポイント8d166591c9ae5c66）を実ブラウザで起動。架空DOM・start依存スタブ、117/117。実コードの定型/自由記述境界、承認済み完全一致、11起動状態、5障害時の実DOM消去を確認。実通信、全ページ、実CMSではない。test_critical.py / report.json が実行原本と一致。checkoutから再現: python qa/r63/test_critical.py /tmp/curragh-r63-new-report.json（新規出力のみ）。

## 一度限りの取得障害解消
認証済みPC/Workで既存権限のGitHub checkoutを利用するか、認証済みGitHubのR62（またはR63）ブランチの Download ZIP を利用し、この会話に添付する。認証情報やトークンは会話に貼らない。ZIPは非公開情報として扱い外部公開しない。取得後は qa/r61/manifest.json の全36 blob SHA と現行正本を照合する。ローカルの認証済みcheckoutなし、接続ブラウザは originating browser context required で失敗。既存のActions実行・追加課金・外部ストレージ転送は行わない。

## 次の合格条件
- 実ファイル全36 blob確認のうえ、python qa/r61/test_site.py /tmp/curragh-r63-site-new を実行（2モード×7言語×7幅=98ケース）。失敗証拠を保全し、必要な修正候補を分離。
- 全ページの実fetch障害・辞書障害・言語切替・モバイル表示を検証。R63の部品試験と区別。
- 実CMSで限定保存・再取得・復元、履歴と原本保護。権限拡張や正式承認なし。
- 店主の店舗事実確認、翻訳母語確認、Android実機、独立QA。
- 正式公開時のみ別途承認された配信先で許可リスト、認証・公開境界、公開後QA。noindexはアクセス制御ではない。

R63時点で公開判定は保留。未実施の検証を完了扱いしない。
