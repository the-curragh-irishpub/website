# THE CURRAGH｜R109-F33-WORKER-D1-RECONCILIATION-DESIGN

日付：2026-12-15
状態：設計候補のみ／実接続・実データ取得・演習 NOT_RUN／G01〜G05 HOLD
基準HEAD：130fa909a56ca2bebc933f19654fb16cdf657700
F33-OWNER-RESPONSE は別工程として手配待ち。番号F33の本資料はG04実施設計であり、店主回答取得を実行したものではない。

## 1. 前提・参照版

対象は「保存原本 → CMS表示 → 検証済み公開用投影 → Worker配信 → 実画面」の同一版・同一環境の整合性。店舗事実・公開範囲を決定する資料ではない。O01〜O08未回答、O08未選択、正式承認0/456（リポジトリ記録のみ）、G04を含む全ゲートHOLD。

- R96初期記録は隔離専用Worker/D1/既存ユーザー限定Access、revisions/draftsの2テーブル、架空データによる直接D1 12/12 PASS。Worker経由の実認証・実HTTP・並行性は当時未実測。R96-F02はローカル合成35/35 PASSの記録。現在の接続可能性・無料残枠・デプロイを証明しない。
- 後継R109の固定ソースには10管理文書、保存版投影、qa_publications、固定資産manifest、owner認証、release経路がある。R96初期スキーマと同一ではない。現在の配信版として扱わない。
- F30はPython配信投影とja/en限定の4静的ファイルの隔離候補。F31実HTTP 52/52 PASSは担当者報告であり、Worker組込や原始証拠再取得を意味しない。
- 固定入力（content.json、data/photos.json、data/visit.json、動的翻訳review/approval）は後継QAコードでD1管理文書とは別に扱われる。静的UI承認台帳も固定ビルド側。全データがD1保存という前提を置かない。
- 参照元は末尾のsourcePinsに固定。初回取得で存在しないF03パスを指定し404となったため、確認済みF16とR96実記録・固定Workerを代替参照した。現行クラウド状態の取得はゼロ。

## 2. 照合対象と合格条件（12領域）

物理同一性（byte length、SHA-256）と論理同一性（対象版の投影・正規化規則に従った値・順序・可視性）を区別する。JSONの表示順・空白の違いをハッシュ一致と呼ばない。保存原本と公開用データは意図的に異なるため、同じ元版からの期待出力を再生成して実応答と比較する。

| ID・対象 | 比較する項目 | 合格条件 |
|---|---|---|
| C01 版・環境識別 | 承認対象のGit commit/blob、環境区分、Worker deployment/version・配信割合、DB binding先識別子、スキーマ版、固定入力SHA、release ID/revision、適用locale policy版 | 同一環境・同一世代の証拠を束ねる。異なる環境のリビジョンを比較しない。R96/F23/F30を現行本番と決めつけない。 |
| C02 保存原本・CMS | revisionsのseq/revision/parent、documents内の対象ファイルと元バイトSHA、CMS snapshot.revision/sourceHashes/rows、行の安定ID | 保存版をCMSのsnapshotに同じ版のplan/snapshotで再投影。CMS編集途中・draft・旧履歴は現行保存データに混ぜない。 |
| C03 配信ポインタ・競合 | qa_publicationsの最新seq/id/revision/prior/fixed_sha/payload.hashes、Worker release/status、preview Location、全GET/HEADのrelease識別子 | 後継QAの規則はactive.revision=current_revisionかつfixed_sha一致。release IDは対象実装の正確なシリアライズで再算出。開始/終了で同じタプル、変化時は束全体無効。 |
| C04 店舗基本情報・利用条件 | content.json、data/store-fields.json、data/visit.json：住所、電話、曜日・営業時間・定休日、表示mode、席数・予算、年齢・喫煙・支払い・団体、地図リンク | O01〜O03の承認済み原文と項目単位照合。定型/原文/非表示の優先、空欄・未確認・架空値を表示しない。固定入力はD1由来と断定しない。 |
| C05 メニュー・価格・公開フラグ | data/menu-{beer,whiskey,cocktails,soft,food}.json：保存行ID、name.ja、価格の整数円、hidden、カテゴリ、表示順、税込/提供条件の出所 | 対象版のsanitizerで可視行だけを再投影、件数・値・順序を比較。hidden行、無効行、旧店舗価格の漏出禁止。raw Englishを承認と扱わない。 |
| C06 日付・予定・外部リンク | data/news.json、data/events.json、data/special-hours.json、data/links.json：日付、曜日、開始終了、nextDay、臨休/特別、title/schedule/description/url/hidden | JSTの営業開始日と翌暦日を別に確認。重複・曖昧な日跨ぎは差し戻し。安全なURL、可視行・告知文の一致。外部リンクは開かず文字列検証。 |
| C07 素材・静的ファイル | index.html、content.js、data/ui-preview.json、承認写真/動画のmanifest(path,length,SHA)、data/photos.jsonのapproved/path/credit/alt.ja | 固定マニフェストから正確なバイト照合。素材承認・参照先とファイル存在、Range/HEAD契約、公開ファイル許可リスト。F30 static hashは候補のみ。 |
| C08 静的UI承認 | F28の76キー×6言語候補、data/ui-approvals.json、key/source/kind/language/translation/secondary/status、compiled approved-only UI | 原文・kind・言語・完全な訳文一致のみ出力。hero二行は組、重複/取消/古い承認を排除。承認台帳自体は非配信。候補456件を削除しない。 |
| C09 動的翻訳承認 | data/translation-reviews.json、data/translation-approvals.json、data/i18n-public.json：source/language/translation/status、可視原文集合 | reviewとapprovalが完全一致し承認済み、現行可視原文に含まれる行だけ。trimは実装規則のみ。非表示/古い原文、未承認、raw en除外。曖昧な同一原文の用途差は差し戻し。 |
| C10 F30言語制御 | O08決定版、policy ja/en（候補のみ）、UI options、URL/hash/saved locale、静的/動的カタログとHTML/JS辞書 | 許可言語・承認済み・現行原文・掲載対象の積集合。未承認/無効言語は日本語＋案内、未確認事実は日本語でも非表示。直接ルート/キャッシュ/古い版から漏出させない。 |
| C11 応答・障害時安全性 | 許可ルート、HTTP status/MIME/Cache-Control/X-Curragh-Release/Content-Length/Content-Range、非公開QA noindex、Access、404/410/503 | 本文のdecoded bytesのSHAを取得。GET/HEADの整合、動画は完全体SHA＋代表Range。認証失敗、旧版、不一致では安全に拒否。noindexは認証代替でない。 |
| C12 証拠・履歴・非改変 | 前後世代タプル、照合表、出所・時刻・バイト/ハッシュ、集計、NOT_RUN、read-only操作ログ | 同一版の全必須項目PASS、証拠再取得一致、書込0。draft件数や履歴行は必要最小限のメタデータのみ。未取得をPASS扱いしない。 |

### 対象版のデータ所有境界

固定Workerの plan-r101 の P：data/menu-beer.json、data/events.json、data/menu-whiskey.json、data/menu-cocktails.json、data/menu-soft.json、data/menu-food.json、data/store-fields.json、data/special-hours.json、data/news.json、data/links.json（10文書）。
D1 revisions.documents はこれらの原本文字列を格納する版。固定入力5文書は別管理。静的UI候補・台帳・承認済みカタログはさらに別。CMSの行ID/原本ハッシュは照合用で、公開JSONに管理情報を漏らさない。最新Workerで構成が異なる場合は実装を読取確認して対応表を改訂し、旧設計で強引に照合しない。

承認の期待出力：
- UI = 正確な key/source/kind/locale/訳文スナップショットが承認済み、かつ掲載対象・有効外国語に含まれる行。
- 動的 = review/approvalのsource/locale/訳文一致、両状態承認済み、現行可視原文に存在し、有効外国語に含まれる行。
- Stage1仮定では有効言語ja/en、外国語出力enのみ。原文jaは事実確認・掲載許可された範囲。0件の承認台帳なら外国語候補由来の出力0件を期待するが、実台帳の件数は実施時に確認。固定英語の操作ラベル・書式は候補翻訳とは別に棚卸し。
- F30の実装はtrusted compiler outputを入力としている。配信元真正性の検証が別途必要。単に英語だけをfilterすることでは承認済みの証明にならない。
- O08未選択の現時点で本番にja/enを強制することはない。設計上の想定として隔離候補を評価する。

## 3. 最小権限と事前承認

今回は一切のCloudflare接続、認証、OTP、資格情報、実SQLを使用しない。今後の実施は以下の範囲が明示承認された場合のみ。

| 対象 | 必要な範囲 | 禁止・停止条件 |
|---|---|---|
| GitHub | 既存非公開repoの対象commit読取と既存QAブランチへの証拠記録 | 新規PR、main統合、公開、原本置換なし |
| Cloudflareメタデータ | 対象account/Worker/既存DB・deployment・binding・route・Access設定の読取のみ。既存権限で可能な場合だけ | API token作成、scope拡張、secret読取、設定変更なし |
| CMS/Worker | 既に許可された担当者が既存Access内で承認済みGET/HEADのみ実行 | 認証情報・Cookie・JWT・CSRF・OTPを共有しない。UIの自動POSTを発生させない |
| D1 | 対象DBの限定SELECT結果・必要なハッシュとschemaメタデータのみ。既存権限の所有者がローカルに実施し最小出力を提供する方式を優先 | 任意SQL実行権・書込権が必要なら直接接続HOLD。新しい権限を作らない。実DBの全面export禁止 |
| 証拠保全 | 既存非公開QA repo/既存限定共有先に承認された範囲のみ | 個人情報、Access設定詳細、未確認店舗内部データの無断共有、容量不足時の削除/課金なし |

提供されるCloudflare D1の権限名やquery APIが純粋な読取権限で利用可能かは未検証。権限が広い場合は、所有者自身による限定出力または既存のread-only証拠を受領する。マスターの管理者資格情報を渡す必要はない。ネットワークアクセスを伴う将来工程では、実施前に最新公式仕様・無料枠・実権限を確認する。今回それらの外部照会は行わない。

**使い魔／マスターへ求める明示承認**：対象（QAのみ／本番読み取りを別途許可）、正確な対象版・環境・URL範囲、実行者、許可GET/HEAD/限定SELECTと取得項目、時間帯・最大リクエスト数/データ上限・無料残枠/停止条件、証拠の保存先・閲覧者・保存期間、実店舗情報の取扱い。実行者に既存権限がなければHOLD。O08選択・正式採用・公開承認とは別の承認。秘密情報の送付は求めない。

## 4. 読取専用の実行手順（未実行）

1. 事前条件：対象環境、版、許可済み操作、証拠保存先を確定。QAと本番を別runにし、実行計画・範囲を記録。HTTP自動リダイレクト、外部リンク、バックグラウンド送信を停止し、同一許可originのみ。現在の無料枠/権限が確認不能ならHOLD。
2. メタデータ：既存の権限内でWorker deployment/version、配信割合、DB binding、route/Access、スキーマ・build manifestの識別子を取得。認証設定値やsecretは記録しない。複数配信版なら対象ごとに区別、特定できなければBLOCKED。
3. 始点：read-onlyスナップショットからseq/revision、対象文書のSHA、active id/revision/fixed_sha（存在する場合）を取得しrunに固定。QAの旧スキーマではqa_publications無しを正常な版差として記録し、後継機能をNOT_RUNとする。実際に存在しないテーブルを作らない。
4. CMS：後継ソースで確認した GET /v1/snapshot（revisionとsourceHashes/rows）、GET /v1/release/status（id/revision/current/qaOnly）、必要に応じてGET /preview/のLocationを、既存許可対象であることを確認して読取。後継QAの /releases/<release-id>/ の許可ファイルのみGET/HEAD。GET /v1/history は必要な版の最小メタデータだけに制限、actor等を外部保存しない。/session はCSRFを返すので今回の照合に不要、/v1/drafts と旧履歴本文も取得しない。管理UIを開くと自動リクエストが起きるため、事前に経路確認し、未知のUIやPOSTを実行しない。
5. D1限定取得：既存権限を持つ所有者が対象DBを照合し、下記の固定SELECT相当だけ実行する。SQLは後継スキーマ例であり、本番にそのまま投入しない。raw documents/payload は所有者の管理範囲で解析し、対象ファイル・比較値・正確なハッシュのみ受領する。パラメータは固定版から束縛、複数文や動的SQLは禁止。HTTP transportがPOSTのD1 query APIも任意実行能力を持ち得るため、許可なしの直接利用は禁止。
6. オフライン：固定ソースと保存原本の同一版を確認、対象版の純粋snapshot/project/compile/sanitizeで期待出力を生成。実配信から取得したdecoded bodyとのbyte SHA、およびC01〜C12の項目差分を比較。旧版のF30 manifestや別世代のreviewを混ぜない。QAの公開条件として既存noindex/Accessを検証するが、本番にnoindexを強制する設計ではない。
7. 終点：開始と同じhead/revision、固定入力SHA、active ID、deployment/version、適用policyを再読取。変化した場合run全体INVALID（実行中の変更を禁止するロックはかけない）。同一版でも証拠が不足する場合NOT_RUN。実データや原本のハッシュを転送後の赤字化ファイルのハッシュで代替しない。
8. 判定・保全：比較表、操作数、時刻、差分、エラー、未実施、証拠manifestをまとめ、SHA再取得照合。読取のみを確認し、G04の判定を候補として報告。正式採用・公開の承認や自動更新は行わない。

### D1限定SELECT設計例（実行禁止、対象schema確認後に限定）

```sql
SELECT name, type FROM sqlite_schema
WHERE name IN ('revisions','drafts','qa_publications','legacy_revisions','migration_receipt')
ORDER BY name;
SELECT seq, revision, parent, created_at
FROM revisions ORDER BY seq DESC LIMIT 1;
-- 後継の qa_publications が存在し、閲覧が許可された場合に限る
SELECT seq, id, revision, prior, fixed_sha, created_at
FROM qa_publications ORDER BY seq DESC LIMIT 1;
-- 特定版の対象文書のみ。:path は固定許可リスト、:rev は取得した版。
SELECT json_extract(documents, :path) AS document
FROM revisions WHERE revision = :rev LIMIT 1;
-- 特定公開版のmanifestのみ（base64本文全件取得はしない）
SELECT json_extract(payload, '$.hashes') AS hashes
FROM qa_publications WHERE id = :release_id LIMIT 1;
```

上記のdocument値は認可範囲内でのみ扱う。SQLite/D1のSHA関数を仮定せず、取得した正確なUTF-8元文字列を所有者側でSHA-256計算。マニフェストも同じbyte生成規則に従う。開始・終了に同じ版を再取得する。D1の読み取り一貫性設定/replica/bookmarkが必要かは現行仕様と既存設定を実施前に確認。今回の設計では設定を変更しない。

**絶対除外**：/v1/prepare、/v1/commit、/v1/release/prepare、/v1/release/activate、保存/復元、seed/migration、SQL INSERT/UPDATE/DELETE/DDL、権限・Access・route・cache purge・配信割合変更。release/prepareは確認版作成だがPOSTなので除外。未確定状態を調査するための再保存も禁止。

## 5. 不一致・停止・差し戻し

- PASS：全対象必須比較が同一版で一致し証拠が再取得一致。G04だけの合格候補であり公開許可ではない。
- FAIL：違う価格/営業時間/住所・未承認訳・無効言語漏出・誤配信ポインタ・不一致SHAなどの反証。新規公開/昇格をHOLDし、該当箇所、期待/観測、原本版、影響範囲を記録。既存本番を実際に停止したり変更したりしない。既に公開されている危険な誤情報を確認した場合は担当者へ通知し、緊急停止や差戻しは別の明示承認が必要。
- INVALID：開始/終了の世代差、異なる版の混在。束を破棄せず失敗証拠として保存し、新runで再照合。勝手なロックや強制復元は禁止。
- BLOCKED/NOT_RUN：権限・無料枠・データ・環境不足、429/401/403、認証必要、ポリシー拒否。停止し未実施範囲を明示。権限拡張、管理者資格情報要求、迂回、無制限retryなし。
- 差戻し先：C02/C03は保存版・配信担当、C04〜06はO01〜O05、C07は素材/ビルド担当とO06、C08〜10は翻訳・配信担当とO08、C11/12は基盤・QA担当。修正は別隔離候補と承認範囲内でのみ。修正後は影響箇所＋版境界を再測定し原本/失敗証拠を保持。

## 6. 証拠保全

run ID・JST/UTC時刻、対象環境の非秘密識別子、Git SHA/Worker version/DB schema/開始終了revision/release ID、manifest版、取得方法、HTTP status/許可されたheaders、パス・byte数・SHA-256、各比較の期待/実測/判定、失敗とNOT_RUN、操作監査・取得件数を記録。完全バイト証拠とマスキング済み共有報告を分け、両者のSHAを個別記録する。認証header、cookie、JWT、CSRF、OTP、secret、個人識別子は保存禁止。実値の公開不可項目は所有者の承認済み限定領域で比較し、共有側には差分の項目IDと判定を記録。低エントロピーな個人情報等の生ハッシュも不用意に共有しない。

保存は既存private QAブランチへ設計/匿名化receipt、既存許可済み限定保全先へ必要な生証拠のみ。locator/サイズ/SHA/版を記録し、別取得でmanifestと全内容ファイルを照合。容量不足ならSTOP、原本を消さず最小再現パックを検討。再取得不能は保全未完了。担当者報告と直接測定を別フィールドにする。F31生reportの所在・再取得は未確定。

## 7. 架空データ演習（設計のみ・全件NOT_RUN）

ローカル隔離SQLite/D1-shaped adapter、固定Workerモジュールの純粋関数、F30 portable ZIPを使用する。ネットワークは無効、必要なHTTPは許可済みloopbackのみ。テスト用DB・原本・承認台帳は実物をコピーせず架空fixtureで生成し、開始前に書込を拒否するread-only接続/adapterに切り替える。fixture準備は新規ローカルDBのみで、本番・既存R96 DBへのseed/insertは禁止。固定版の既知ソースをpinし、期待値はfixtureから独立計算。SQL traceでSELECTのみ、外部通信0、DB前後SHA一致を確認。故障は別コピー/応答fixtureの変更で注入し、読取工程中のDB書込はしない。

| ID | 入力/故障条件 | 期待判定 | 合格条件 |
|---|---|---|---|
| E01 | 一致した架空原本・CMS・配信・manifest | PASS | 12項目の比較対象と観測値が揃う |
| E02 | R96の2文書DBに後継10文書前提を適用 | BLOCKED | schema mismatch、読み替え/移行なし |
| E03 | 保存版r2とactive r1 | FAIL | stale pointer、後継QAなら410/503、再照合待ち |
| E04 | 開始と終了でheadまたはfixed SHAが変化 | INVALID | 取得束を混合しない、別runで再取得 |
| E05 | 静的ファイル1バイト破損/欠落 | FAIL | size/SHA mismatch、配信許可しない |
| E06 | 非表示メニューを配信／価格違い | FAIL | 可視行・価格差分を検出 |
| E07 | 翌日閉店と臨時休業の矛盾 | FAIL | 営業時間の優先規則を推測せず保留 |
| E08 | 未承認写真、危険URL、仮電話値漏出 | FAIL | 公開禁止対象検出（仮値はfixtureに識別子を付ける） |
| E09 | 静的台帳0件＋候補英語混入 | FAIL | 期待出力0件、承認されていない訳を検出 |
| E10 | 英語の原文差分・hero片行差分・重複/取消 | PASS_DENIAL | 不一致行を出力しない、承認変更なし |
| E11 | 動的review/approval不一致・非表示原文 | PASS_DENIAL | 該当行を除外/不正台帳は停止 |
| E12 | 有効enと模擬承認済みkoが混在 | PASS_DENIAL | enのみ出力、koなどはUI/配信双方で遮断 |
| E13 | 直接URL/保存localeの無効値・競合 | PASS_DENIAL | jaへ代替・案内、未確認事実は非表示 |
| E14 | 旧release ID、非許可route、raw ledger path | PASS_DENIAL | 拒否、管理経路や候補の漏出なし |
| E15 | 401/403、429、通信断、証拠不足 | BLOCKED | 権限追加/自動リトライ/キャッシュ流用せず停止 |
| E16 | 証拠の転送破損・SHA不一致 | FAIL | 原本保持、保全未完了、再取得して別run |
| E17 | 書込APIまたはSQL mutationが呼ばれそうになる | BLOCKED | read-only harnessが実行前拒否、外部0件 |

PASS_DENIALは不正を遮断できた試験の合格を意味し、実環境の不一致をPASSにしない。期待判定は設計値で実測値ではない。全17演習NOT_RUN。

## 8. R96系と実環境での確認境界

| 対象 | 隔離QA/ローカル演習で可能 | 実環境の読取でしか確認できない |
|---|---|---|
| C01 版・環境識別 | 既存メタデータ記録＋架空ID | 実デプロイ/バインディング/ルートの現時点読取 |
| C02 保存原本・CMS | R96の2文書＋後継の10文書を別のfixtureで | 対象DBの現在版とCMS読取結果 |
| C03 配信ポインタ・競合 | SQLite read snapshot/模擬Worker | 実DB/Worker/CDN同時点、実リリース方式の再確認 |
| C04 店舗基本情報・利用条件 | 架空型・欠落・mode・フォールバック | 実値・所有者承認・実配信 |
| C05 メニュー・価格・公開フラグ | 架空品・0円/境界/非表示/不正型 | 実メニュー、現行価格とO04資料 |
| C06 日付・予定・外部リンク | 架空暦・競合・不正URL | O02/O05の実運用と実配信 |
| C07 素材・静的ファイル | 4ファイル、模擬Range・不一致 | 実asset binding、CDN/動画実応答、素材権利 |
| C08 静的UI承認 | 実コンパイラ＋模擬承認、0件/旧版/取消 | 実承認版の出所、承認者権限、実公開カタログ |
| C09 動的翻訳承認 | 純粋project/compileと模擬入力 | 実台帳と固定入力出所、現行原文 |
| C10 F30言語制御 | F30/F31隔離証拠と追加境界fixture | 採用後のWorker実組込・実配信経路 |
| C11 応答・障害時安全性 | 模擬Request/Response、local runner | 実Access・ルート、CDN、圧縮/Range、実ブラウザ |
| C12 証拠・履歴・非改変 | 架空DB前後SHAと操作監査 | 実権限、監査記録、証拠保全の再取得 |

R96初期の2文書・2テーブルで確認可能なのは保存版と履歴の基礎、限定アクセス、当時のデプロイ証拠。後継の公開ポインタ・固定資産・10文書・言語配信は後継schemaの別ローカルfixtureで演習する。現行R96系隔離クラウドが後継版を搭載しているか、現在も接続可能かはNOT_RUN。クラウドの隔離演習は既存承認範囲で読み取れる場合のみ。実本番のDB/Worker、Access、実デプロイ、実応答、実店舗の情報・素材・承認の有効性を代替できない。

## 9. 次工程

R109-F34-WORKER-D1-OFFLINE-RECONCILIATION-REHEARSAL：上記17架空ケースを新規ローカルfixtureで演習し、read-only拒否・版整合・翻訳漏出・証拠保全の判定を実装/実測する。実Cloudflare、認証情報、実R96 DBへの接続なし。O01〜O08の手配待ちと独立に進める。正式公開はHOLD。

<!-- machine-readable handoff
{
  "version": "R109-F33-WORKER-D1-RECONCILIATION-DESIGN",
  "date": "2026-12-15",
  "parent": "130fa909a56ca2bebc933f19654fb16cdf657700",
  "decision": "PASS design and source consistency only; all live and rehearsal operations NOT_RUN; G04 HOLD",
  "sourcePins": [
    {
      "path": "qa/r109/f32-en-owner-review-pack.md",
      "commit": "130fa909a56ca2bebc933f19654fb16cdf657700",
      "blob": "8db3e75952ec02bc1340f773ed568f34d9059b67"
    },
    {
      "path": "qa/r109/f30-staged-locale-scope-candidate-receipt.json",
      "commit": "130fa909a56ca2bebc933f19654fb16cdf657700",
      "blob": "2574da9f0c7d6e567f56c339d63a10ec33997f50"
    },
    {
      "path": "qa/r109/f16-offline-static-qa.mjs",
      "commit": "130fa909a56ca2bebc933f19654fb16cdf657700",
      "blob": "31cd8dfc29b721c0da6bf5f6d19d978c4615b923"
    },
    {
      "path": "tools/r99/worker-r109-f01-qa.mjs",
      "commit": "c2b78899f3baf0ad1dd830e37afa1c4564071603",
      "blob": "bf98e5860b37367d6f235acacc5bebf8759f4cc8"
    },
    {
      "path": "data/ui-approvals.json",
      "commit": "130fa909a56ca2bebc933f19654fb16cdf657700",
      "blob": "189020e18bc9acace96439ae7cb707449522be03"
    },
    {
      "path": "qa/r96/live-qa.json",
      "commit": "d0242ec147329f5642b9e56a380b7db422f9b56a",
      "blob": "1095db95150c2f1e2efce2c9e0cad41fcada15a5"
    },
    {
      "path": "qa/r96/url-fix.json",
      "commit": "aebf964ec5319d1d16732d4331bdb1f7e75971cc",
      "blob": "f63bf8f38722feb32745492e48f680c7d9da243a"
    }
  ],
  "owner": {
    "unanswered": "O01-O08",
    "O08": null,
    "repositoryApproved": 0,
    "total": 456
  },
  "matrix": [
    {
      "id": "C01",
      "title": "版・環境識別",
      "fields": "承認対象のGit commit/blob、環境区分、Worker deployment/version・配信割合、DB binding先識別子、スキーマ版、固定入力SHA、release ID/revision、適用locale policy版",
      "rule": "同一環境・同一世代の証拠を束ねる。異なる環境のリビジョンを比較しない。R96/F23/F30を現行本番と決めつけない。",
      "qa": "既存メタデータ記録＋架空ID",
      "live": "実デプロイ/バインディング/ルートの現時点読取",
      "execution": "NOT_RUN"
    },
    {
      "id": "C02",
      "title": "保存原本・CMS",
      "fields": "revisionsのseq/revision/parent、documents内の対象ファイルと元バイトSHA、CMS snapshot.revision/sourceHashes/rows、行の安定ID",
      "rule": "保存版をCMSのsnapshotに同じ版のplan/snapshotで再投影。CMS編集途中・draft・旧履歴は現行保存データに混ぜない。",
      "qa": "R96の2文書＋後継の10文書を別のfixtureで",
      "live": "対象DBの現在版とCMS読取結果",
      "execution": "NOT_RUN"
    },
    {
      "id": "C03",
      "title": "配信ポインタ・競合",
      "fields": "qa_publicationsの最新seq/id/revision/prior/fixed_sha/payload.hashes、Worker release/status、preview Location、全GET/HEADのrelease識別子",
      "rule": "後継QAの規則はactive.revision=current_revisionかつfixed_sha一致。release IDは対象実装の正確なシリアライズで再算出。開始/終了で同じタプル、変化時は束全体無効。",
      "qa": "SQLite read snapshot/模擬Worker",
      "live": "実DB/Worker/CDN同時点、実リリース方式の再確認",
      "execution": "NOT_RUN"
    },
    {
      "id": "C04",
      "title": "店舗基本情報・利用条件",
      "fields": "content.json、data/store-fields.json、data/visit.json：住所、電話、曜日・営業時間・定休日、表示mode、席数・予算、年齢・喫煙・支払い・団体、地図リンク",
      "rule": "O01〜O03の承認済み原文と項目単位照合。定型/原文/非表示の優先、空欄・未確認・架空値を表示しない。固定入力はD1由来と断定しない。",
      "qa": "架空型・欠落・mode・フォールバック",
      "live": "実値・所有者承認・実配信",
      "execution": "NOT_RUN"
    },
    {
      "id": "C05",
      "title": "メニュー・価格・公開フラグ",
      "fields": "data/menu-{beer,whiskey,cocktails,soft,food}.json：保存行ID、name.ja、価格の整数円、hidden、カテゴリ、表示順、税込/提供条件の出所",
      "rule": "対象版のsanitizerで可視行だけを再投影、件数・値・順序を比較。hidden行、無効行、旧店舗価格の漏出禁止。raw Englishを承認と扱わない。",
      "qa": "架空品・0円/境界/非表示/不正型",
      "live": "実メニュー、現行価格とO04資料",
      "execution": "NOT_RUN"
    },
    {
      "id": "C06",
      "title": "日付・予定・外部リンク",
      "fields": "data/news.json、data/events.json、data/special-hours.json、data/links.json：日付、曜日、開始終了、nextDay、臨休/特別、title/schedule/description/url/hidden",
      "rule": "JSTの営業開始日と翌暦日を別に確認。重複・曖昧な日跨ぎは差し戻し。安全なURL、可視行・告知文の一致。外部リンクは開かず文字列検証。",
      "qa": "架空暦・競合・不正URL",
      "live": "O02/O05の実運用と実配信",
      "execution": "NOT_RUN"
    },
    {
      "id": "C07",
      "title": "素材・静的ファイル",
      "fields": "index.html、content.js、data/ui-preview.json、承認写真/動画のmanifest(path,length,SHA)、data/photos.jsonのapproved/path/credit/alt.ja",
      "rule": "固定マニフェストから正確なバイト照合。素材承認・参照先とファイル存在、Range/HEAD契約、公開ファイル許可リスト。F30 static hashは候補のみ。",
      "qa": "4ファイル、模擬Range・不一致",
      "live": "実asset binding、CDN/動画実応答、素材権利",
      "execution": "NOT_RUN"
    },
    {
      "id": "C08",
      "title": "静的UI承認",
      "fields": "F28の76キー×6言語候補、data/ui-approvals.json、key/source/kind/language/translation/secondary/status、compiled approved-only UI",
      "rule": "原文・kind・言語・完全な訳文一致のみ出力。hero二行は組、重複/取消/古い承認を排除。承認台帳自体は非配信。候補456件を削除しない。",
      "qa": "実コンパイラ＋模擬承認、0件/旧版/取消",
      "live": "実承認版の出所、承認者権限、実公開カタログ",
      "execution": "NOT_RUN"
    },
    {
      "id": "C09",
      "title": "動的翻訳承認",
      "fields": "data/translation-reviews.json、data/translation-approvals.json、data/i18n-public.json：source/language/translation/status、可視原文集合",
      "rule": "reviewとapprovalが完全一致し承認済み、現行可視原文に含まれる行だけ。trimは実装規則のみ。非表示/古い原文、未承認、raw en除外。曖昧な同一原文の用途差は差し戻し。",
      "qa": "純粋project/compileと模擬入力",
      "live": "実台帳と固定入力出所、現行原文",
      "execution": "NOT_RUN"
    },
    {
      "id": "C10",
      "title": "F30言語制御",
      "fields": "O08決定版、policy ja/en（候補のみ）、UI options、URL/hash/saved locale、静的/動的カタログとHTML/JS辞書",
      "rule": "許可言語・承認済み・現行原文・掲載対象の積集合。未承認/無効言語は日本語＋案内、未確認事実は日本語でも非表示。直接ルート/キャッシュ/古い版から漏出させない。",
      "qa": "F30/F31隔離証拠と追加境界fixture",
      "live": "採用後のWorker実組込・実配信経路",
      "execution": "NOT_RUN"
    },
    {
      "id": "C11",
      "title": "応答・障害時安全性",
      "fields": "許可ルート、HTTP status/MIME/Cache-Control/X-Curragh-Release/Content-Length/Content-Range、非公開QA noindex、Access、404/410/503",
      "rule": "本文のdecoded bytesのSHAを取得。GET/HEADの整合、動画は完全体SHA＋代表Range。認証失敗、旧版、不一致では安全に拒否。noindexは認証代替でない。",
      "qa": "模擬Request/Response、local runner",
      "live": "実Access・ルート、CDN、圧縮/Range、実ブラウザ",
      "execution": "NOT_RUN"
    },
    {
      "id": "C12",
      "title": "証拠・履歴・非改変",
      "fields": "前後世代タプル、照合表、出所・時刻・バイト/ハッシュ、集計、NOT_RUN、read-only操作ログ",
      "rule": "同一版の全必須項目PASS、証拠再取得一致、書込0。draft件数や履歴行は必要最小限のメタデータのみ。未取得をPASS扱いしない。",
      "qa": "架空DB前後SHAと操作監査",
      "live": "実権限、監査記録、証拠保全の再取得",
      "execution": "NOT_RUN"
    }
  ],
  "rehearsal": [
    {
      "id": "E01",
      "input": "一致した架空原本・CMS・配信・manifest",
      "expected": "PASS",
      "criterion": "12項目の比較対象と観測値が揃う",
      "execution": "NOT_RUN"
    },
    {
      "id": "E02",
      "input": "R96の2文書DBに後継10文書前提を適用",
      "expected": "BLOCKED",
      "criterion": "schema mismatch、読み替え/移行なし",
      "execution": "NOT_RUN"
    },
    {
      "id": "E03",
      "input": "保存版r2とactive r1",
      "expected": "FAIL",
      "criterion": "stale pointer、後継QAなら410/503、再照合待ち",
      "execution": "NOT_RUN"
    },
    {
      "id": "E04",
      "input": "開始と終了でheadまたはfixed SHAが変化",
      "expected": "INVALID",
      "criterion": "取得束を混合しない、別runで再取得",
      "execution": "NOT_RUN"
    },
    {
      "id": "E05",
      "input": "静的ファイル1バイト破損/欠落",
      "expected": "FAIL",
      "criterion": "size/SHA mismatch、配信許可しない",
      "execution": "NOT_RUN"
    },
    {
      "id": "E06",
      "input": "非表示メニューを配信／価格違い",
      "expected": "FAIL",
      "criterion": "可視行・価格差分を検出",
      "execution": "NOT_RUN"
    },
    {
      "id": "E07",
      "input": "翌日閉店と臨時休業の矛盾",
      "expected": "FAIL",
      "criterion": "営業時間の優先規則を推測せず保留",
      "execution": "NOT_RUN"
    },
    {
      "id": "E08",
      "input": "未承認写真、危険URL、仮電話値漏出",
      "expected": "FAIL",
      "criterion": "公開禁止対象検出（仮値はfixtureに識別子を付ける）",
      "execution": "NOT_RUN"
    },
    {
      "id": "E09",
      "input": "静的台帳0件＋候補英語混入",
      "expected": "FAIL",
      "criterion": "期待出力0件、承認されていない訳を検出",
      "execution": "NOT_RUN"
    },
    {
      "id": "E10",
      "input": "英語の原文差分・hero片行差分・重複/取消",
      "expected": "PASS_DENIAL",
      "criterion": "不一致行を出力しない、承認変更なし",
      "execution": "NOT_RUN"
    },
    {
      "id": "E11",
      "input": "動的review/approval不一致・非表示原文",
      "expected": "PASS_DENIAL",
      "criterion": "該当行を除外/不正台帳は停止",
      "execution": "NOT_RUN"
    },
    {
      "id": "E12",
      "input": "有効enと模擬承認済みkoが混在",
      "expected": "PASS_DENIAL",
      "criterion": "enのみ出力、koなどはUI/配信双方で遮断",
      "execution": "NOT_RUN"
    },
    {
      "id": "E13",
      "input": "直接URL/保存localeの無効値・競合",
      "expected": "PASS_DENIAL",
      "criterion": "jaへ代替・案内、未確認事実は非表示",
      "execution": "NOT_RUN"
    },
    {
      "id": "E14",
      "input": "旧release ID、非許可route、raw ledger path",
      "expected": "PASS_DENIAL",
      "criterion": "拒否、管理経路や候補の漏出なし",
      "execution": "NOT_RUN"
    },
    {
      "id": "E15",
      "input": "401/403、429、通信断、証拠不足",
      "expected": "BLOCKED",
      "criterion": "権限追加/自動リトライ/キャッシュ流用せず停止",
      "execution": "NOT_RUN"
    },
    {
      "id": "E16",
      "input": "証拠の転送破損・SHA不一致",
      "expected": "FAIL",
      "criterion": "原本保持、保全未完了、再取得して別run",
      "execution": "NOT_RUN"
    },
    {
      "id": "E17",
      "input": "書込APIまたはSQL mutationが呼ばれそうになる",
      "expected": "BLOCKED",
      "criterion": "read-only harnessが実行前拒否、外部0件",
      "execution": "NOT_RUN"
    }
  ],
  "checks": [
    {
      "name": "seven pinned source blobs",
      "pass": true
    },
    {
      "name": "eight owner answers null, O08 unselected, repository approval empty",
      "pass": true
    },
    {
      "name": "G04 and other gates HOLD",
      "pass": true
    },
    {
      "name": "R96 historical two tables and synthetic direct D1 QA",
      "pass": true
    },
    {
      "name": "R96 F02 local synthetic regression",
      "pass": true
    },
    {
      "name": "pinned Worker includes read routes, owner checks and write routes to exclude",
      "pass": true
    },
    {
      "name": "read path requires current revision, pinned fixed SHA, release ID and asset verification",
      "pass": true
    },
    {
      "name": "F30 not production Worker and F31 reported only",
      "pass": true
    },
    {
      "name": "matrix 12 unique entries, rehearsal 17 unique cases",
      "pass": true
    },
    {
      "name": "design includes scope, denied writes, approvals, rehearsal and evidence",
      "pass": true
    }
  ],
  "counts": {
    "sourcePins": 7,
    "comparisonDomains": 12,
    "rehearsalPlanned": 17,
    "rehearsalExecuted": 0,
    "liveRequests": 0,
    "liveSQL": 0,
    "credentialUse": 0
  },
  "releaseGates": [
    {
      "id": "G01",
      "state": "HOLD"
    },
    {
      "id": "G02",
      "state": "HOLD"
    },
    {
      "id": "G03",
      "state": "HOLD"
    },
    {
      "id": "G04",
      "state": "HOLD"
    },
    {
      "id": "G05",
      "state": "HOLD"
    }
  ],
  "museF31": "REPORTED_PASS 52/52; raw evidence not acquired in F33",
  "limitations": [
    "Initial guessed F03 filename returned 404; used verified F16 and R96 records and pinned Worker instead. No live data or official current permission/plan checks. No actual rehearsal, cloud connect, screen reader, device or native QA.",
    "Comparison matrix, minimum launch checks and fixed SELECT examples are design proposals, not verified live capabilities. Current actual schema/permissions/free quota require later separate authorised read-only verification.",
    "No production/main/official adoption/charges/rights/policy/source changes or new PR."
  ],
  "next": "R109-F34-WORKER-D1-OFFLINE-RECONCILIATION-REHEARSAL"
}
-->
