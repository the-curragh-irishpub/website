# THE CURRAGH｜R109-F43-MINIMUM-RELEASE-BOUNDARY-DECISION

日付：2026-12-15 JST／candidate only
基準HEAD：3a99c7fc384ec5b12f8de1d455ce2bb449a66233

## 1. 結論・決定台帳

**A案「既存基盤による安全な動的配信」を設計方針として選択。実環境の成立条件は未証明、実統合・正式採用・公開はHOLD。**

DEC-F43-01｜2026-12-15｜使い魔の判断を伝えるMuseからの明示指示：Aを選択、Bへの自動縮退なし。F42の二案比較に対する方針決定。F42の観測結果・原本は置換しない。店主回答、O08選択、実環境への変更、正式承認とは区別。

今回の範囲は読み取り専用の証拠確認と実装計画の固定、既存private QAブランチへの記録追加。実環境への変更・新規サービス・課金・権限拡張なし。新たな抽象隔離モデルの追加や過去の合格試験の反復は終了し、未証明の実統合境界に集中する。

## 2. 根拠と成立確認

F42（同日取得）を再取得しSHA/容量一致。F41、F33、F30、F35、F36、F38、F40と承認台帳の固定参照を照合。F42と同じGETを再度呼び出さず、取得時点の観測として再利用した。Cloudflareの現在版・契約をF43で再取得したとは主張しない。GitHubの現行HEAD確認と関連branchのopen PR一覧は今回読取済み。open PR結果は空配列（既存ブランチを保全先に継続、PR新設なし）。

| 対象 | F42取得証拠 | F43成立判定 |
|---|---|---|
| GitHub | private組織repo、main/QAともprotected=false、rulesets/protection detail 403 | 監査保全可、独立非巻戻し元不可 |
| Worker/D1 | R109 QAとR96 QAの別DB結合、同一account、read_replication disabled、対象versionはF42記録参照 | 基盤存在確認済み（F42時点）、独立性未証明 |
| Access | QAアプリ各email allow 1件、1h session | 制作/承認/検証/復旧の役割分離を証明しない |
| 実契約・無料残枠 | Cloudflare契約403、D1日次集計空、GitHub billing経路未確認 | BLOCKED/UNVERIFIED |
| 独立承認元 | 有効な最新epoch/digest/tombstoneを同時restore外で取得可能という証拠なし | HOLD |

今回のツール探索で既存GitHub billing専用操作は見つからなかった。権限不足の請求APIを再試行せず、既存管理担当の通常画面による読取確認に切替。新規ログイン、OTP、パスワード、API token、秘密鍵、cookieの受渡しは不要。第三者の認証や管理操作は代行しない。F42のアカウント/DB IDやAccess email/secretはここでも保存しない。

### 管理担当が行う確認票（全項目未回答、確認のみ）

**P01｜既存Cloudflareアカウント管理者／請求閲覧担当｜BLOCKED**

既存根拠：F42 subscriptions GET 403; D1日次集計空配列。再試行なし。

確認手順：本人が通常の管理画面へ既存認証でログインし、対象アカウントのBilling/SubscriptionsとWorkers & Pagesの契約を閲覧。Workers Free/Paid、D1、関連従量製品、現在の請求状態を確認。設定変更しない。

必要証拠：対象を識別できる最小記録、プラン名、対象期間、追加請求有無、取得時刻JST/UTC。カード番号・メール・認証情報は除外。

回答・locator：未取得

**P02｜同Cloudflare管理担当｜UNVERIFIED**

既存根拠：F42 一般仕様のみ。実Workers残枠・D1請求計数・超過停止未確認。

確認手順：Workers使用状況とD1 Billable Usage/Analyticsを同一のUTC日次窓で閲覧。アカウント全体のrequest/CPU/rows read/write/storage、他用途と合算の消費、リセット時刻、実プラン上限・超過時動作を照合。Paidなら現行の支出制限の対象・除外費用・反映遅延も確認し、0追加課金を保証できなければHOLD。通知だけを停止と認めない。

必要証拠：使用値・上限・残量・期間・リセット・超過動作の根拠。空/遅延データは不明と明記。

回答・locator：未取得

**P03｜既存GitHub組織owner又はbilling manager｜UNVERIFIED**

既存根拠：F42 GitHub billing読取用の接続経路なし。

確認手順：組織SettingsのBilling and licensingでOverview/Usage、Budgets and alertsを閲覧（画面名は現行表示に従う）。実プラン、Actions含有枠、当月残量、保存枠、支出額、Actionsに適用される予算とStop usage when budget limit is reachedの有無/適用期間を確認。個別SKUと組織全体の重複、通知のみ、初回請求周期の制約にも注意。新設・変更しない。

必要証拠：組織と対象期間、残枠、実際のハードストップの有無・適用範囲、課金額（支払情報除外）。保証不可ならActions起動なし。

回答・locator：未取得

**P04｜既存Cloudflare管理担当＋既存独立承認担当（実在未確認）｜UNVERIFIED / HOLD**

既存根拠：F42 QA2DBは同一account、GitHub両branch unprotected、Access email allowのみ。独立性の証拠なし。

確認手順：既存メンバー・役割・対象リソース・Accessポリシーを本人権限で読取確認。承認発行/取消/配信検証/復旧権限を役割ごとに整理し、制作入力や配信payloadから独立して、現在のepoch/digest/tombstoneを取得できる既存の経路を1つ特定。双方のDB・Worker復元から外れる保管/復元範囲、書換・巻戻し権限、認証付きfresh readの実在、失敗時停止を証拠化。権限を作ったり付与したりしない。

必要証拠：匿名化した役割・権限マトリクス、保管先locator、復元境界、fresh read方式・認証主体と現在性根拠、実施可能な既存読取経路。手元の古いSHA、同一可変ref、署名だけでは不可。

回答・locator：未取得

**P05｜使い魔（最終決定）＋既存制作・運用担当｜WAITING**

既存根拠：F43 A案選択済み。正式採用、公開、O08選択は未承認。

確認手順：P01〜P04証拠を受領し、適用範囲/費用停止条件/復旧責任者/重要情報の取消境界を確認。証明不能ならA案の配信実装・公開はHOLDし、B案に自動変更しない。必要な後続実統合操作は別途承認。

必要証拠：決定ID・日付・対象版・許可範囲・取消境界・未確認一覧。

回答・locator：未取得


提出は必要最小限の転記又はマスク済み画面、JST/UTC日時・対象・期間・根拠を添える。証拠を既存認可済み領域へ保全し、locator/容量/SHA/再取得を記録する。課金条件は公式一般仕様と実契約を区別。Cloudflare Freeの一般上限（100000 Worker requests/日、10ms CPU/回、D1 500万read行/日・10万write行/日）だけでは残量を証明しない。GitHubの予算停止は適用範囲・周期を確認、アラートのみでは不可。公式資料は下記。

## 3. A案の固定実装計画

### 運用境界

マスターは現行CMSで編集・事実確認・掲載可否確認だけ。署名鍵、DB復旧、毎回の技術的公開承認を求めない。制作/管理担当が初期公開範囲・自動反映規則・例外・撤回・復旧を担当。初回の正式承認範囲内の通常変更だけを自動検証・自動世代生成候補にし、未確認、新しい原文/訳文/権利、対象外変更は保留。確認済み情報を日本語で出す場合も事実許可を照合。承認の省略や自動的な権限拡張ではない。

既存CMS → 確認済み原本/承認台帳 → 既存Workerの生成/照合 → D1世代・取消・履歴 → 独立認証済み最新元との照合 → 許可配信。GitHubは版・監査・失敗証拠のみ。新規有料基盤、公開repo化、R96の無断転用、毎request GitHub API、全件再コンパイルを前提としない。

### 実装順序と受入条件（すべて将来工程、未実行）

**I0 着手前の証拠固定（HOLD）**

前提：P01–P05、既存コード/デプロイ/DB schema/Access境界、O08は未選択

作業：既存環境で真正な独立最新元が成立することと0追加課金を確認。読み取りだけ。F33のC01〜C12を同一版に固定。

受入：既存権限・現行契約・残枠・停止条件・独立fresh read/復元境界が全て確認済み。1件でも欠ければ実統合へ進まない。

**I1 既存CMSと確認済み事実（PLANNED_NOT_RUN）**

前提：F33/F35/F36、既存CMS編集・確認フロー

作業：原本、draft、確認済み掲載許可を分離。マスターは編集と事実/掲載可否確認のみ。値・field/row ID・文脈・revision・期限/取消・素材権利を結び付ける。確認済み値の再利用は明示承認範囲内のみ。必須情報未確認ならrelease HOLD、任意情報は除外。

受入：全配信経路のfield inventoryを実ソースから確定し、未確認日本語・仮価格・電話・スポーツ・旧HTML等の漏出なし。

**I2 承認済み配信データ生成（PLANNED_NOT_RUN）**

前提：F28/F30/F35/F36/F38の固定コードと既存承認台帳

作業：既存コンパイラをリリース生成時に実行、原文/訳文/kind/localeと事実許可、現行可視原文の積集合のみ出力。新規言語/スポーツは既存候補に混ぜない。O08決定後に範囲を固定（ja/enは候補のみ）。固定テンプレート、全ファイルmanifest、release ID、固定入力SHA、独立確認証拠を結合。毎リクエストで再コンパイルしない。

受入：既存台帳0/456で候補由来外国語出力0、スポーツ0/6。承認済み形式偽装とmanifest同時改変拒否。F30の全ルートを対象に確認。

**I3 D1世代・履歴と独立承認元（PLANNED_NOT_RUN）**

前提：F38/F40/F41、I0で証明した既存独立元

作業：既存D1の対象schemaに最小追加を設計。epoch/digest/withdrawal/tombstone/expiry/release pointer/確定履歴の同一トランザクションCAS、認証後checkpoint確定。欠落時の自動初期化禁止。独立元を既存認証でfresh readし、同epoch異内容・旧epoch・時刻巻戻し・未認証高epoch拒否。復旧では両DBの外の最新証拠を必須とし、一致不能なら停止。具体的schema/鍵/接続は確認済み既存環境に合わせる。

受入：実D1の原子性・同時競合、再起動、取消、部分/同時restore、認証不能、時計異常を統合環境で確認。二重rollbackを独立元で拒否できなければHOLD。

**I4 Worker配信境界（PLANNED_NOT_RUN）**

前提：I1〜I3の正本とF23/F30静的候補

作業：公開許可リスト、現在の認証済みepoch、release digest、実bytes/manifestの照合。配信直前に最新性/取消/期限再確認。照合不能・quota/DB障害時は503又は安全な情報非表示（固定の非事実障害案内のみ、旧版なし）。取消後旧URLは410/拒否。公開データを含むキャッシュは検証前に返さない、直接asset/Range/HEAD/no-JS/APIも同じ境界。ブラウザ既取得情報を消せない限界を明示。認証済み完全版は世代単位で生成し、静的資産は内容固定かつ機密/取消対象を含まないものだけキャッシュを検討。

受入：実HTTP、390/1440、実保存設定/直接指定、承認済み言語のみ、旧route/cache/CDN/Range/障害時の漏出0。最終read後のin-flight競合を測定し許容境界を別途確定。

**I5 実統合QAと費用確認（PLANNED_NOT_RUN）**

前提：同一候補版、架空データのみの既存隔離QA。実店舗データ投入は別承認

作業：F33 C01〜C12とF40 REQ01〜10の実際の未検証境界だけを測定。既定隔離試験の無目的再実行なし。対象版の変更箇所・統合回帰のみ。独立QA、実CPU/DB scanned rows/requests/認証read負荷を計測し、全account残枠と突合。必要な追加操作は事前承認。

受入：G04合格候補の証拠（同一版、許可経路、前後epoch、SHA再取得、失敗・NOT_RUN）と他ゲートの未確認を分離。公開許可ではない。


I0は実環境統合への必須ゲート。I1〜I4の隔離/リポジトリ実装の実行は別の作業指示に従い、実Worker/D1への書込・デプロイは別明示承認まで行わない。I0が未成立のまま署名サービス・独立DB等を増やさない。実装に必要な具体schema、認証主体、配信時のfresh read方式はI0証拠に従い最小化する。F33の12照合領域、F40の10要件を受入の正本として再利用する。実統合で失敗した項目だけ差し戻し、変更箇所と必要回帰を再測定。

### 追加課金防止の判定方法

実行前の全アカウント残枠を R（Worker request）、D_r/D_w（D1行読/書）、C（CPU上限）等で固定。統合実測の最大課金対象request数・scan行数・書込行数（索引含む）・CPU時間に、テスト件数/想定ピーク/他用途/再試行上限/予約余裕を反映する。上限/残量の不明、越境見込み、停止条件不明なら実行しない。具体値は実測でのみ決定、仮の余裕率を採用しない。新規Actions実行なし。今回の設計は利用料無料を保証するものではない。

## 4. 残存リスクと非許容条件

- **R1 管理権限・独立承認元の侵害**：正当な承認者が虚偽を承認することは暗号で判別不能。既存役割分離、監査、取消・復旧手順が必要。管理者全面侵害を耐える保証なし。許容判断未実施。
- **R2 複数ストアと信頼元の同時巻戻し**：F40/F41実証。復元範囲外に独立最新証拠が必要。証明不能なら起動・復旧・配信HOLD。GitHub可変branchは監査のみ。
- **R3 取消反映時間・配信中request**：F41最終signed read後の競合で当該応答が返ることを実証。取消確定をまたぐ未送信応答の拒否を実統合で測る。送信済みbyteの回収は不可能。許容境界・上限は未承認、測定前に秒数を決めない。重要情報の撤回後の新規応答/旧版再表示は許容しない。厳密な同時性が必要で達成不能ならHOLD。
- **R4 キャッシュ・端末残存**：未確認/撤回情報の再配信禁止。データ応答no-store候補、CDN/直接asset/旧release URL/304/HEAD/Rangeの実測必須。既取得画面やオフラインコピーは消去保証不可。旧キャッシュ代替なし。
- **R5 無料枠・信頼元障害・運用停止**：0追加課金。照合不可で対象配信停止。負荷見積は実測scanned rows/CPU/全account使用量を使う。無制限retry、全閲覧者のGitHub API、全件再compileは禁止候補。
- **R6 店舗事実・権利の変化**：所有者確認は真偽の根拠であり永続保証でない。期限/取消を確認、未確認項目は除外。スポーツ権利・価格等の変化は新しい確認が必要。

未確認情報・撤回済み重要情報の再表示は許容しない。照合不能時の安全停止による一時的利用不能は設計方針として受け入れるが、既存本番の停止や実運用のリスク受容を今回実行しない。現行の公開ゲートを緩和しない。F41で最終読取後の競合は実証済みであり、即時完全取消保証を宣言しない。実統合で境界を測定し、達成不能なら公開HOLD。

## 5. 現在地・次工程

O01〜O08未回答、O08未選択、正式承認0/456、スポーツ0/6、公開ゲート5/5 HOLD。F34完全版の永続保全未完了は別課題として保持。Notion同期なし（既存repoの技術計画・監査記録として保全）。実環境データの読取追加、実HTTP、実SQL、統合実装、独立元の実在確認、負荷試験はNOT_RUN。P01〜P05は未回答で、使い魔のA選択以外の実施承認は取得していない。

次工程は1件：**R109-F44-A-FOUNDATION-EVIDENCE-INTAKE**。既存管理担当がP01〜P04を通常の閲覧権限で取得し、使い魔がP05でI0成立可否を判断する。必要証拠が得られない場合は理由を記録してHOLDし、隔離モデルの反復追加や代替案の自動採用は行わない。新規課金・権限・設定変更は許可されない。

## 参照公式資料（2026-12-15確認）

- https://developers.cloudflare.com/workers/platform/pricing/：Workersプラン・日次上限と課金の一般仕様。実アカウント契約ではない。
- https://developers.cloudflare.com/d1/platform/pricing/：D1課金行数はscan/書込に依存。実計数はdashboard/meta等で確認。
- https://docs.github.com/en/billing/how-tos/set-up-budgets：既存組織owner/billing managerが予算・停止設定を確認するための公式資料。
- https://docs.github.com/en/billing/concepts/budgets-and-alerts：予算作成初回周期等の制約あり。通知だけでは停止ではない。

<!-- machine-readable handoff
{
  "version": "R109-F43-MINIMUM-RELEASE-BOUNDARY-DECISION",
  "date": "2026-12-15",
  "parent": "3a99c7fc384ec5b12f8de1d455ce2bb449a66233",
  "decision": "A_SELECTED_DESIGN_ONLY / FEASIBILITY_NOT_ESTABLISHED / G04_HOLD",
  "decisionRecord": {
    "id": "DEC-F43-01",
    "authority": "User message conveying 使い魔 decision via Muse",
    "selected": "A",
    "notSelected": "B",
    "scope": "design direction only, no release or implementation authorisation"
  },
  "sourcePins": {
    "qa/r109/f42-minimum-independent-anchor-feasibility.md": "107d5c248498d32cfa456efcfcff161762004aea",
    "qa/r109/f41-persistent-epoch-independent-qa.json": "f02cd80d3bbb69df2f9e8d66d74bde023dd93720",
    "qa/r109/f35-sports-section-candidate.md": "0d3e74130fbe65e159a827209be1794a2552ec1e",
    "qa/r109/f32-en-owner-review-pack.md": "8db3e75952ec02bc1340f773ed568f34d9059b67",
    "data/ui-approvals.json": "189020e18bc9acace96439ae7cb707449522be03",
    "qa/r109/f38-trusted-authority-freshness.mjs": "4901eecf539453987bc57cf38c8618e9f6f9dfef",
    "qa/r109/f33-worker-d1-reconciliation-design.md": "cf61897dba1765dec970798a2dae8c0f8c38e1a8",
    "qa/r109/f30-staged-locale-scope-candidate-receipt.json": "2574da9f0c7d6e567f56c339d63a10ec33997f50",
    "qa/r109/f36-fact-approval-binding-receipt.json": "5c7c64ad2e98765ffbae454bcf899fccd44e839b",
    "qa/r109/f40-persistent-epoch-authority-receipt.json": "acdf049508bf76767d7af9cc1c185cefd21b5e49"
  },
  "sourceDigests": {
    "qa/r109/f42-minimum-independent-anchor-feasibility.md": {
      "bytes": 27567,
      "sha256": "fb5514902c4b881257a75d59e78c332b886d2ecbb594105e74a2f5d802c71fed"
    },
    "qa/r109/f41-persistent-epoch-independent-qa.json": {
      "bytes": 6269,
      "sha256": "c8fa1a7f57965d9cb6b2aa99263c2671f341cf5727428feeb479b8bd22405d9c"
    },
    "qa/r109/f35-sports-section-candidate.md": {
      "bytes": 26459,
      "sha256": "17e21299c7830f6135f12da67aa47fa66025994e17bb93389e17fc6cee5df8e6"
    },
    "qa/r109/f32-en-owner-review-pack.md": {
      "bytes": 30831,
      "sha256": "e8154d584f2e63c6340bf6a278c8de1fa8c671b300c2a14ae82fe5e48d5b51bc"
    },
    "data/ui-approvals.json": {
      "bytes": 34,
      "sha256": "da6fa0fb6dc64a3faf1f81f830b8696ccf02b9c654135111429090fa240870f8"
    },
    "qa/r109/f38-trusted-authority-freshness.mjs": {
      "bytes": 17109,
      "sha256": "8bba18d2b7cb2e6e3358170644ce3bfe45b03a63c2daddc79f1d63d114dbad86"
    },
    "qa/r109/f33-worker-d1-reconciliation-design.md": {
      "bytes": 39444,
      "sha256": "29eda75f5d7d1d0285bf827bfefdf199ba5a9cdfd554d604b242a13495af47a7"
    },
    "qa/r109/f30-staged-locale-scope-candidate-receipt.json": {
      "bytes": 10387,
      "sha256": "2130aa63775aa380a14f36333be1dcf189c22aabfdd88988d2e5abaf6faea291"
    },
    "qa/r109/f36-fact-approval-binding-receipt.json": {
      "bytes": 15534,
      "sha256": "97a14f5bbaad6de04548abc01d2536e989396e6aa2986cce126a356346a94eef"
    },
    "qa/r109/f40-persistent-epoch-authority-receipt.json": {
      "bytes": 13476,
      "sha256": "abf0d8dfe13f65be0b8eac38f85a9e2dacf9985cb35639db9060fec370fc34b5"
    }
  },
  "checks": [
    {
      "name": "F42 exact bytes and SHA",
      "pass": true
    },
    {
      "name": "F41 exact source",
      "pass": true
    },
    {
      "name": "all ten pinned sources exact",
      "pass": true
    },
    {
      "name": "F42 negative evidence retained",
      "pass": true
    },
    {
      "name": "F41 independent external floor and final read residual",
      "pass": true
    },
    {
      "name": "F33 twelve domains F40 ten requirements",
      "pass": true
    },
    {
      "name": "actual approval ledger empty and sports 0/6",
      "pass": true
    },
    {
      "name": "owner unanswered O08 unselected",
      "pass": true
    },
    {
      "name": "all five gates HOLD",
      "pass": true
    },
    {
      "name": "five intake items and six integration phases, all unexecuted",
      "pass": true
    }
  ],
  "observations": {
    "reuse": "F42 same-day audit, exact source acquired; no repeat Cloudflare reads in F43",
    "githubCurrentHead": "3a99c7fc384ec5b12f8de1d455ce2bb449a66233",
    "relatedOpenPRs": [],
    "billing": "BLOCKED/UNVERIFIED",
    "independentAuthority": "UNVERIFIED"
  },
  "intake": [
    {
      "id": "P01",
      "owner": "既存Cloudflareアカウント管理者／請求閲覧担当",
      "status": "BLOCKED",
      "prior": "F42 subscriptions GET 403; D1日次集計空配列。再試行なし。",
      "how": "本人が通常の管理画面へ既存認証でログインし、対象アカウントのBilling/SubscriptionsとWorkers & Pagesの契約を閲覧。Workers Free/Paid、D1、関連従量製品、現在の請求状態を確認。設定変更しない。",
      "evidence": "対象を識別できる最小記録、プラン名、対象期間、追加請求有無、取得時刻JST/UTC。カード番号・メール・認証情報は除外。"
    },
    {
      "id": "P02",
      "owner": "同Cloudflare管理担当",
      "status": "UNVERIFIED",
      "prior": "F42 一般仕様のみ。実Workers残枠・D1請求計数・超過停止未確認。",
      "how": "Workers使用状況とD1 Billable Usage/Analyticsを同一のUTC日次窓で閲覧。アカウント全体のrequest/CPU/rows read/write/storage、他用途と合算の消費、リセット時刻、実プラン上限・超過時動作を照合。Paidなら現行の支出制限の対象・除外費用・反映遅延も確認し、0追加課金を保証できなければHOLD。通知だけを停止と認めない。",
      "evidence": "使用値・上限・残量・期間・リセット・超過動作の根拠。空/遅延データは不明と明記。"
    },
    {
      "id": "P03",
      "owner": "既存GitHub組織owner又はbilling manager",
      "status": "UNVERIFIED",
      "prior": "F42 GitHub billing読取用の接続経路なし。",
      "how": "組織SettingsのBilling and licensingでOverview/Usage、Budgets and alertsを閲覧（画面名は現行表示に従う）。実プラン、Actions含有枠、当月残量、保存枠、支出額、Actionsに適用される予算とStop usage when budget limit is reachedの有無/適用期間を確認。個別SKUと組織全体の重複、通知のみ、初回請求周期の制約にも注意。新設・変更しない。",
      "evidence": "組織と対象期間、残枠、実際のハードストップの有無・適用範囲、課金額（支払情報除外）。保証不可ならActions起動なし。"
    },
    {
      "id": "P04",
      "owner": "既存Cloudflare管理担当＋既存独立承認担当（実在未確認）",
      "status": "UNVERIFIED / HOLD",
      "prior": "F42 QA2DBは同一account、GitHub両branch unprotected、Access email allowのみ。独立性の証拠なし。",
      "how": "既存メンバー・役割・対象リソース・Accessポリシーを本人権限で読取確認。承認発行/取消/配信検証/復旧権限を役割ごとに整理し、制作入力や配信payloadから独立して、現在のepoch/digest/tombstoneを取得できる既存の経路を1つ特定。双方のDB・Worker復元から外れる保管/復元範囲、書換・巻戻し権限、認証付きfresh readの実在、失敗時停止を証拠化。権限を作ったり付与したりしない。",
      "evidence": "匿名化した役割・権限マトリクス、保管先locator、復元境界、fresh read方式・認証主体と現在性根拠、実施可能な既存読取経路。手元の古いSHA、同一可変ref、署名だけでは不可。"
    },
    {
      "id": "P05",
      "owner": "使い魔（最終決定）＋既存制作・運用担当",
      "status": "WAITING",
      "prior": "F43 A案選択済み。正式採用、公開、O08選択は未承認。",
      "how": "P01〜P04証拠を受領し、適用範囲/費用停止条件/復旧責任者/重要情報の取消境界を確認。証明不能ならA案の配信実装・公開はHOLDし、B案に自動変更しない。必要な後続実統合操作は別途承認。",
      "evidence": "決定ID・日付・対象版・許可範囲・取消境界・未確認一覧。"
    }
  ],
  "phases": [
    {
      "id": "I0",
      "title": "着手前の証拠固定",
      "state": "HOLD",
      "input": "P01–P05、既存コード/デプロイ/DB schema/Access境界、O08は未選択",
      "work": "既存環境で真正な独立最新元が成立することと0追加課金を確認。読み取りだけ。F33のC01〜C12を同一版に固定。",
      "accept": "既存権限・現行契約・残枠・停止条件・独立fresh read/復元境界が全て確認済み。1件でも欠ければ実統合へ進まない。"
    },
    {
      "id": "I1",
      "title": "既存CMSと確認済み事実",
      "state": "PLANNED_NOT_RUN",
      "input": "F33/F35/F36、既存CMS編集・確認フロー",
      "work": "原本、draft、確認済み掲載許可を分離。マスターは編集と事実/掲載可否確認のみ。値・field/row ID・文脈・revision・期限/取消・素材権利を結び付ける。確認済み値の再利用は明示承認範囲内のみ。必須情報未確認ならrelease HOLD、任意情報は除外。",
      "accept": "全配信経路のfield inventoryを実ソースから確定し、未確認日本語・仮価格・電話・スポーツ・旧HTML等の漏出なし。"
    },
    {
      "id": "I2",
      "title": "承認済み配信データ生成",
      "state": "PLANNED_NOT_RUN",
      "input": "F28/F30/F35/F36/F38の固定コードと既存承認台帳",
      "work": "既存コンパイラをリリース生成時に実行、原文/訳文/kind/localeと事実許可、現行可視原文の積集合のみ出力。新規言語/スポーツは既存候補に混ぜない。O08決定後に範囲を固定（ja/enは候補のみ）。固定テンプレート、全ファイルmanifest、release ID、固定入力SHA、独立確認証拠を結合。毎リクエストで再コンパイルしない。",
      "accept": "既存台帳0/456で候補由来外国語出力0、スポーツ0/6。承認済み形式偽装とmanifest同時改変拒否。F30の全ルートを対象に確認。"
    },
    {
      "id": "I3",
      "title": "D1世代・履歴と独立承認元",
      "state": "PLANNED_NOT_RUN",
      "input": "F38/F40/F41、I0で証明した既存独立元",
      "work": "既存D1の対象schemaに最小追加を設計。epoch/digest/withdrawal/tombstone/expiry/release pointer/確定履歴の同一トランザクションCAS、認証後checkpoint確定。欠落時の自動初期化禁止。独立元を既存認証でfresh readし、同epoch異内容・旧epoch・時刻巻戻し・未認証高epoch拒否。復旧では両DBの外の最新証拠を必須とし、一致不能なら停止。具体的schema/鍵/接続は確認済み既存環境に合わせる。",
      "accept": "実D1の原子性・同時競合、再起動、取消、部分/同時restore、認証不能、時計異常を統合環境で確認。二重rollbackを独立元で拒否できなければHOLD。"
    },
    {
      "id": "I4",
      "title": "Worker配信境界",
      "state": "PLANNED_NOT_RUN",
      "input": "I1〜I3の正本とF23/F30静的候補",
      "work": "公開許可リスト、現在の認証済みepoch、release digest、実bytes/manifestの照合。配信直前に最新性/取消/期限再確認。照合不能・quota/DB障害時は503又は安全な情報非表示（固定の非事実障害案内のみ、旧版なし）。取消後旧URLは410/拒否。公開データを含むキャッシュは検証前に返さない、直接asset/Range/HEAD/no-JS/APIも同じ境界。ブラウザ既取得情報を消せない限界を明示。認証済み完全版は世代単位で生成し、静的資産は内容固定かつ機密/取消対象を含まないものだけキャッシュを検討。",
      "accept": "実HTTP、390/1440、実保存設定/直接指定、承認済み言語のみ、旧route/cache/CDN/Range/障害時の漏出0。最終read後のin-flight競合を測定し許容境界を別途確定。"
    },
    {
      "id": "I5",
      "title": "実統合QAと費用確認",
      "state": "PLANNED_NOT_RUN",
      "input": "同一候補版、架空データのみの既存隔離QA。実店舗データ投入は別承認",
      "work": "F33 C01〜C12とF40 REQ01〜10の実際の未検証境界だけを測定。既定隔離試験の無目的再実行なし。対象版の変更箇所・統合回帰のみ。独立QA、実CPU/DB scanned rows/requests/認証read負荷を計測し、全account残枠と突合。必要な追加操作は事前承認。",
      "accept": "G04合格候補の証拠（同一版、許可経路、前後epoch、SHA再取得、失敗・NOT_RUN）と他ゲートの未確認を分離。公開許可ではない。"
    }
  ],
  "risks": [
    {
      "id": "R1",
      "risk": "管理権限・独立承認元の侵害",
      "boundary": "正当な承認者が虚偽を承認することは暗号で判別不能。既存役割分離、監査、取消・復旧手順が必要。管理者全面侵害を耐える保証なし。許容判断未実施。"
    },
    {
      "id": "R2",
      "risk": "複数ストアと信頼元の同時巻戻し",
      "boundary": "F40/F41実証。復元範囲外に独立最新証拠が必要。証明不能なら起動・復旧・配信HOLD。GitHub可変branchは監査のみ。"
    },
    {
      "id": "R3",
      "risk": "取消反映時間・配信中request",
      "boundary": "F41最終signed read後の競合で当該応答が返ることを実証。取消確定をまたぐ未送信応答の拒否を実統合で測る。送信済みbyteの回収は不可能。許容境界・上限は未承認、測定前に秒数を決めない。重要情報の撤回後の新規応答/旧版再表示は許容しない。厳密な同時性が必要で達成不能ならHOLD。"
    },
    {
      "id": "R4",
      "risk": "キャッシュ・端末残存",
      "boundary": "未確認/撤回情報の再配信禁止。データ応答no-store候補、CDN/直接asset/旧release URL/304/HEAD/Rangeの実測必須。既取得画面やオフラインコピーは消去保証不可。旧キャッシュ代替なし。"
    },
    {
      "id": "R5",
      "risk": "無料枠・信頼元障害・運用停止",
      "boundary": "0追加課金。照合不可で対象配信停止。負荷見積は実測scanned rows/CPU/全account使用量を使う。無制限retry、全閲覧者のGitHub API、全件再compileは禁止候補。"
    },
    {
      "id": "R6",
      "risk": "店舗事実・権利の変化",
      "boundary": "所有者確認は真偽の根拠であり永続保証でない。期限/取消を確認、未確認項目は除外。スポーツ権利・価格等の変化は新しい確認が必要。"
    }
  ],
  "officialDocs": [
    {
      "url": "https://developers.cloudflare.com/workers/platform/pricing/",
      "note": "Workersプラン・日次上限と課金の一般仕様。実アカウント契約ではない。"
    },
    {
      "url": "https://developers.cloudflare.com/d1/platform/pricing/",
      "note": "D1課金行数はscan/書込に依存。実計数はdashboard/meta等で確認。"
    },
    {
      "url": "https://docs.github.com/en/billing/how-tos/set-up-budgets",
      "note": "既存組織owner/billing managerが予算・停止設定を確認するための公式資料。"
    },
    {
      "url": "https://docs.github.com/en/billing/concepts/budgets-and-alerts",
      "note": "予算作成初回周期等の制約あり。通知だけでは停止ではない。"
    }
  ],
  "owner": {
    "unanswered": "O01-O08",
    "O08": null,
    "existingApproved": 0,
    "total": 456,
    "sportsApproved": 0,
    "sportsTotal": 6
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
  "notRun": [
    "current Cloudflare metadata re-read (F42 reused), account billing/usage receipt, actual independent authority, live data/SQL/HTTP, implementation, integration QA, performance/cost, owner replies, Notion sync"
  ],
  "limits": [
    "A preference is explicit user decision, architecture sequence and role allocations are proposed implementation plan; named existing operators/authority not yet verified. No security requirement relaxed.",
    "F42 denied or unavailable data not retried; actual plans and remaining quota cannot be inferred. No real account access beyond existing repo read and authorised evidence write.",
    "No actual deployment, production mutation, main merge, permission or policy change, new PR, charges, formal adoption, or original deletion."
  ],
  "next": "R109-F44-A-FOUNDATION-EVIDENCE-INTAKE"
}
-->
