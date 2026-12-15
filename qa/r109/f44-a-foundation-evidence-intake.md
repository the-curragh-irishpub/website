# R109-F44-A-FOUNDATION-EVIDENCE-INTAKE
2026-12-15 JST / candidate only
Base HEAD: 421f943d0f94d0946f7bdd5521f2899d5c9cee5f
DEC-F43-01 remains in force.

## 結論
P01-P03: 使い魔見立て：問題なし（実測証拠なし）。P04: 未確認。P05: 今回の明示指示により隔離準備・設計・検証のみ着手可。I0成立、実統合、正式採用、公開はHOLD。Bへの自動変更なし。

## 根拠・実測
F43 blob 05fa99a3da9908182263c6d8bcb1ee13e7c76104 と branch HEAD を取得し一致。repo private。F42の403/空集計/課金経路未確認は維持。P04の独立元は未証明。data/ui-approvals.json blob 189020e18bc9acace96439ae7cb707449522be03 は version 1/items空。F30/F36 receipt blobs 2574da9f0c7d6e567f56c339d63a10ec33997f50 / 5c7c64ad2e98765ffbae454bcf899fccd44e839b を取得。承認0/456、スポーツ0/6、O01-O08未回答、G01-G05 HOLDを維持（スポーツと店主回答は引継ぎ値）。

選択した隔離準備 I1a: 既存Workerの静的ソース監査。F33 C02/C04-C09を対象に、tools/r99/worker-r109-f01-qa.mjs blob bf98e5860b37367d6f235acacc5bebf8759f4cc8 の実コードを読取。新規抽象モデルなし。
- 管理原本10文書: menu-beer, events, menu-whiskey, menu-cocktails, menu-soft, menu-food, store-fields, special-hours, news, links (data/*.json)。plan-r101.P は既存Pとfilesの重複排除。projectSavedHeadはrevisions最新行を取得しdraftを参照しない。
- 固定入力5文書: content.json, data/photos.json, data/visit.json, data/translation-reviews.json, data/translation-approvals.json。project-r102.INPUTSはJSON_FILESとreview/approvalの和集合。静的UIは別経路。
- C04: sanitizerは電話・住所・営業時間等を型/表示modeで投影。phone:str(store.phone,30) は事実許可の照合ではない。
- C05: 可視メニューはname/priceを投影。hidden排除・価格型検証は掲載許可とは別。
- C06: news notice、events title/date/time/schedule/description/url、links title/url/description、special-hours date/kind/time。構文・重複等の検証は所有者事実許可を代替しない。
- C07: photos interior/drinks/entrance のapproved flag/path/credit/alt検証は権利期限・取消の独立証明ではない。固定manifest必須3ファイル index.html/content.js/data/ui-preview.json、写真・動画追加。
- C08/C09: UI compiler別経路。動的翻訳はreview/approval完全一致と可視source集合の積。候補の翻訳承認と店舗事実許可は別。
- C11: /preview/ と /releases/<id>/ の直接path、管理GET /v1/snapshot と /v1/release/status を確認。旧版pointer拒否はあるが独立最新元を証明しない。
- スポーツは旧sanitizer inventoryに存在しない。F35候補を既存配信に追加しない。
静的監査実施済み。全ルート/全フィールドの完全性、実行時漏出0、統合済みとは判定しない。F36隔離試験は既存証拠であり今回再実行なし。追加の自動文字列検査は取得エラーでNOT_RUN。AGENTS.md取得404。Notion guide v0.0.7取得、検索に専用正本なし、Skills呼出はinstructions_version非対応で失敗。Notion書込なし。

## 証拠差替え
既存担当がF43確認票に従い通常画面で取得。P01契約/請求、P02同一UTC窓の使用・上限・残量・リセット・停止、P03組織Actions含有枠/保存/適用予算停止、P04既存独立元の役割・復元境界・認証付きfresh readをそれぞれ固定。取得者/対象/期間/時刻/locator/bytes/SHA256/再取得結果を追記し、見立てと失敗記録を残す。欠落・期限切れ・通知のみ・対象不一致はHOLD。証拠が揃った時点でP05の実統合判断を別途受ける。資格情報・個人情報は保存しない。

## 未実施・残課題
実契約/残枠/停止/独立元/実HTTP/SQL/デプロイ/Actions起動/負荷/独立QA/I1実装/I2-I5はNOT_RUN。F34完全保全課題継続。原本削除、承認台帳変更、実環境書込、権限・ポリシー変更、追加課金、main統合、新規PRなし。既存QAブランチに本記録のみ追加予定。

## 次工程
R109-F45-I1-FIELD-PERMIT-MAPPING: 固定Workerの公開フィールドとF36許可境界を照合し、未対応フィールド/経路を差分表として確定。隔離のみ。I0/公開HOLD維持。
