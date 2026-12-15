# THE CURRAGH｜R109-F42-MINIMUM-INDEPENDENT-ANCHOR-FEASIBILITY

2026-12-15（JST）／読取専用監査＋最小構成判断（candidate only）
基準HEAD：33ff0e1068eb1f9b75e5f998a097bf738c742762
結論：**調査完了・厳格な独立最新承認元の成立は未証明（HOLD）**。既存QAブランチへの本記録追加のみを許可済み保全作業として行う。実環境への書込み・設定変更・公開・課金なし。

## 1. 根拠・実測

F41の6,269 bytes／SHA-256 c8fa1a7f57965d9cb6b2aa99263c2671f341cf5727428feeb479b8bd22405d9c を実取得照合。独立8/8・41/41と外部floor拒否、最終署名読取直後の取消競合を既存報告として確認した。再演習は行わない。F41は外部floorを架空のメモリ観測として実証しただけで、実運用の独立信頼元ではない。

### GitHub（現行API読取）

- private、組織所有、mainがdefault。repo metadataのpermissionsはadmin/maintain/push/triage/pull=true。ただし全管理APIが実行可能という証明ではない。
- main 568d8942006165192c5bb3c77ebcb04f13b743e8 と QA 33ff0e1068eb1f9b75e5f998a097bf738c742762 はいずれも protected=false。詳細保護のGETは双方403（integration制約）。
- 親を含むrulesetsの一覧GETは403（Proへの変更または公開repo化を案内するAPI応答）。有料化・公開化・設定変更はしない。現時点でこのrepoの可変refを非巻戻しアンカーと認めない。署名コミット・固定SHAは内容/出所の証拠になり得るが現在の最新世代とは別。
- GitHub Actionsの実契約、月次残枠、予算超過停止は未確認。追加ワークフローを起動しない。公式の現行表は無料組織の月次計算枠を金額換算で表示している。昔の分数表示を現行契約と決めつけない。

### Cloudflare（既存接続・GETのみ）

アカウント一覧1件。対象Worker名・version/deployment・DB結合のメタデータを取得。アカウント識別子、認証値、Access email、DB IDは本資料に保存しない。

| Worker | 最新version（100%） | DB binding |
|---|---|---|
| the-curragh-r109-qa | 3ea0ba07-7101-41de-a732-42690688000f | the-curragh-r109-qa |
| the-curragh-r96-qa | f7011343-8a59-4deb-a296-ca57240e063a | the-curragh-r96-qa |
| the-curragh-preview | 14ba73a5-bb1c-4982-9b23-b98b2ac0416c | なし |

| D1 | 容量 | テーブル数 | 読取レプリケーション |
|---|---:|---:|---|
| the-curragh-r109-qa | 114688 bytes | 6 | disabled |
| the-curragh-r96-qa | 45056 bytes | 2 | disabled |

R109 versionはF03の履歴と同じID。D1 metadataのversion=productionはD1製品側の表記で、公開本番への接続を意味しない。R96とR109は別DBだが同一アカウント上の別QA用途であり、独立権限・別復元境界を確認できていない。R96を勝手にアンカーとして再利用しない。Workerのusage_model=standardは契約Free/Paidを証明しない。設定にはAccess関連のbindingがあるが値は保存せず。独立アンカー用service bindingは取得した設定に見当たらない。外部fetchによる読取能力や実装全体の不存在までは断定しない。

Access：対象QAアプリ2件、各self_hosted・session 1h・email条件によるallow 1件。これは既存の限定アクセスの構成証拠であって、制作/事実確認/独立承認/検証の権限分離や実認証の成功証明ではない。初回フィルタコードの構文エラー後、GETのみで再取得成功。

### 無料枠・認可

契約一覧 GET /accounts/{account_id}/subscriptions は403（Billing権限不足）。再接続・権限拡張禁止。D1集計GETは当日UTC 00:00からの結果が空配列。利用ゼロ・無料残量を証明しない。実際のWorker日次利用、D1請求集計、GitHub月次利用・超過課金停止を未確認として扱う。公開前に既存の管理担当が権限を増やさず読取可能なダッシュボード等で確認する必要がある。必要な閲覧経路自体が無いならHOLD。

公式一般上限（2026-12-15確認、契約/残枠とは別）：Workers Free 100,000リクエスト/日・CPU 10ms/回。D1 Free 5,000,000読取行/日・100,000書込行/日。GitHub Free組織のActions付与額は月USD12、Actions保存500MB。追加利用を許可しない。必要CPU、実際の課金対象呼出数、全account共有消費、失敗リトライ、インデックス書込を別途実測する。静的ファイルの全部をWorker/D1で都度再コンパイルする方式や全閲覧者の毎回GitHub API呼出しは最小構成にしない。

## 2. 最小構成の判断

| 判定項目 | 結果 | 根拠 |
|---|---|---|
| F01 GitHub audit evidence | PASS | Existing private repo and candidate branch readable; append-only intent not technical guarantee. |
| F02 GitHub independent nonrollback anchor | NO_GO | main and QA unprotected, writable; rulesets 403, protection detail 403. Fixed commit establishes bytes not latest generation. |
| F03 Existing Worker/D1 metadata | PASS | Three named Workers and two D1 bindings/deployments identified; no new services required for metadata. |
| F04 Independent current authority runtime | UNVERIFIED / HOLD | No verified separate principal with independently durable current epoch, no verified runtime authenticated access, and no proven restore boundary outside both stores. |
| F05 Access separation | PARTIAL | QA Access apps each have one email allow policy, 1h session. Does not establish author/approver/runtime separation or authenticated fresh epoch reads. |
| F06 Actual billing plan and free headroom | BLOCKED / HOLD | Subscriptions 403; D1 insight empty; Workers and GitHub actual account allowance/spend stops NOT_RUN. |
| F07 Recovery/revocation boundary | UNVERIFIED / HOLD | F41 external floor model and final-read race are isolated. Live atomicity, clock, restore and cache/CDN behavior NOT_RUN. |
| F08 Owner minimal operation | DESIGN_ONLY | Existing CMS editing and factual confirmation; automated compile/validation under already authorised scope, operator handles exceptional releases/withdrawals/recovery. No owner key management. |
| F09 Overall strict launch feasibility | NOT_ESTABLISHED | No independent latest authority proven under current free/existing permissions; do not publish or close G04. |

### A. 採るべき最小構成（設計判断。成立条件未証明）

既存CMS＋Worker＋D1を維持する。新サービス、新しい課金、公開repo、権限拡張なし。GitHubは版・SHA・監査証拠に限定する。F38/F40の原本を保護し、実装を無限に拡大しない。

マスター：既存CMSで編集し、新規事実・変更事実・素材許可を確認するだけ。鍵操作、DB復元、毎回の公開承認は不要。制作/管理担当：初期公開範囲・権限・変更区分を確認し、例外、取消、復旧、初回/範囲変更の正式公開を担当。通常の編集後は、既存承認範囲に明示的に収まる変更に限り、確認済み値・承認済み翻訳・固定テンプレートを自動検証し、新世代を自動生成する候補。未確認値や対象外変更は公開せず保留。今のHOLDを解除したわけではない。独立した発行者の承認を省略するのではなく、許可済み規則の自動処理にする。真正性・権限分離の実体が確認できなければ自動公開しない。

D1：同一トランザクションで確認済み事実・翻訳・release pointer・epoch/digest・withdrawalを結合。primary/一貫性・CASを検証。必要な安全情報は配信直前に現在世代を確認し、失敗時は動的/対象配信を拒否、旧版フォールバックなし。正規の確認済み公開物の静的配信と、更新/取消が必要な情報を区別し、古いasset URLやcacheで境界を迂回できないようにする。現行コードに実装済みと扱わない。

独立最新証拠：復元範囲外に真正な最新epoch/digest/撤回を保持し、起動・復旧時に認証付きで照合、運用中はfresh readと取消の時間境界を定める。既存の管理担当が別の既存権限で保持する証拠、または既存Workerの固定version floorは候補に過ぎない。後者はD1単独巻戻しを検出できてもWorkerとD1の同時巻戻しを防げず、前者の手元記録は復旧時の照合には使えても自動で現在性を証明しない。同一可変ref・同一restore範囲・同じ管理権限の複製は独立とは扱わない。既存の認証経路、独立権限、最新性、無料枠を確認できるまで厳格構成AはNO-GO。

### B. 代替の縮退構成（承認を求める案であり、今回は採用しない）

安全な少数の確認済み静的情報だけを対象にする。価格・営業時間変更・スポーツ日程など頻繁に変わる情報と未確認項目は動的配信から除外し、CMSは引き続き編集/確認用に維持。公開物は管理担当が承認済みスナップショットで更新し、再配信・障害復旧では別保全の直近記録と実版を照合できなければ停止。マスターの鍵操作は不要。日常的な即時自動公開の利便性は下がる。

BはF39の厳格な独立最新性要件を満たしたと扱わない。明示的にリスク境界の変更を許可する場合だけ検討する。残存リスク候補：管理者/信頼元の侵害、同時巻戻し、確認後の店舗事情の変化、既に送信中の応答、ブラウザに残った旧画面やキャッシュ、管理担当の対応遅延、照合不能時の一時停止。特に未確認情報や撤回済みの高影響情報が再表示されるリスクは許容しない。古い公開情報をどの時間まで許容するか未決定（既定はstale fallbackなし）。低影響の固定紹介に限るなど掲載範囲と復旧条件を具体化し、使い魔の明示判断が必要。F41で再現した最終読取後のin-flight応答は即時取消保証と矛盾するため、許可された送信済み応答の境界・次回要求での拒否・cache方針を定義して検証する。許容時間を今回独断で設定しない。

### C. 現在の安全側結論

Aの条件が未確認、Bも未承認のため、今回の正式判断はHOLD。サイトを既に運用している場合も停止/変更は行わない。課金・新規権限・GitHub公開化で解決しない。独立最新性を保証できないままG04 PASSにしない。

## 3. 未実施と残課題

実SQL・D1内の最新epoch/tombstone・実Worker HTTP・実Accessログイン・実際の役割権限・runtime GitHub認証・独立floor配置/永続化・実復元・実キャッシュ/取消時間・trusted clock・負荷/無料枠はNOT_RUNまたはBLOCKED。過去のF40/F41試験を再実行しない。O01〜O08未回答、O08未選択、既存承認0/456、スポーツ新規0/6、G01〜G05 HOLD。F34完全版永続保全は別の残課題として維持。今回の書込は既存QAブランチへのF42記録追加のみ。

## 4. 次工程（1件）

R109-F43-MINIMUM-RELEASE-BOUNDARY-DECISION：既存管理担当から、利用プラン/残枠/超過停止と既存の独立承認主体・復元範囲外floorを読取証拠として取得し、Aが成立しない場合はBの限定静的公開のリスク境界を使い魔が明示判断する。必要証拠が揃わなければHOLDを継続する。実装反復、実環境変更、公開の承認ではない。マスターのO01〜O08回答手配とは独立に進める。

## 参照した公式仕様

- CF-WORKERS https://developers.cloudflare.com/workers/platform/pricing/（2026-12-15確認）：Free plan 100000 Worker requests/day and 10ms CPU per invocation; static asset requests have distinct pricing. Actual plan/quota not inferred.
- CF-D1 https://developers.cloudflare.com/d1/platform/pricing/（2026-12-15確認）：Free plan 5000000 rows read/day, 100000 rows written/day; scanned rows and index writes matter. Actual account consumption unknown.
- CF-D1-BILLING https://developers.cloudflare.com/d1/observability/billing/（2026-12-15確認）：Billable Usage dashboard covers account aggregate; need actual billing/usage view.
- CF-D1-READ https://developers.cloudflare.com/d1/best-practices/read-replication/（2026-12-15確認）：Sessions/primary consistency and replica behavior; current target replica mode disabled, actual runtime consistency NOT_RUN.
- GH-PROTECTION https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches（2026-12-15確認）：Private branch protection requires qualifying paid tier; public Free support does not authorise changing visibility.
- GH-RULESETS https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository（2026-12-15確認）：Private rulesets require qualifying tier. Actual repo returned 403.
- GH-ALLOWANCE https://docs.github.com/en/billing/reference/product-usage-included（2026-12-15確認）：Current docs express included private Actions compute as monthly monetary allowance, GitHub Free organisations USD12 plus 500MB Actions storage. Actual organisation plan/remaining/budget not verified; not a spend authorisation.

<!-- machine-readable handoff
{
  "version": "R109-F42-MINIMUM-INDEPENDENT-ANCHOR-FEASIBILITY",
  "date": "2026-12-15",
  "parent": "33ff0e1068eb1f9b75e5f998a097bf738c742762",
  "decision": "READ_ONLY_AUDIT_COMPLETE / STRICT_FEASIBILITY_NOT_ESTABLISHED / HOLD",
  "sourcePins": {
    "qa/r109/f41-persistent-epoch-independent-qa.json": "f02cd80d3bbb69df2f9e8d66d74bde023dd93720",
    "qa/r109/f40-persistent-epoch-authority-receipt.json": "acdf049508bf76767d7af9cc1c185cefd21b5e49",
    "qa/r109/f35-sports-section-candidate.md": "0d3e74130fbe65e159a827209be1794a2552ec1e",
    "qa/r109/f32-en-owner-review-pack.md": "8db3e75952ec02bc1340f773ed568f34d9059b67",
    "data/ui-approvals.json": "189020e18bc9acace96439ae7cb707449522be03",
    "qa/r109/f38-trusted-authority-freshness.mjs": "4901eecf539453987bc57cf38c8618e9f6f9dfef"
  },
  "sourceDigests": {
    "qa/r109/f41-persistent-epoch-independent-qa.json": {
      "bytes": 6269,
      "sha256": "c8fa1a7f57965d9cb6b2aa99263c2671f341cf5727428feeb479b8bd22405d9c"
    },
    "qa/r109/f40-persistent-epoch-authority-receipt.json": {
      "bytes": 13476,
      "sha256": "abf0d8dfe13f65be0b8eac38f85a9e2dacf9985cb35639db9060fec370fc34b5"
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
    }
  },
  "checks": [
    {
      "name": "F41 exact report SHA and bytes",
      "pass": true
    },
    {
      "name": "F40 receipt exact F41 source",
      "pass": true
    },
    {
      "name": "F41 independent 8/8 41/41 report",
      "pass": true
    },
    {
      "name": "F41 residual and final-read race preserved",
      "pass": true
    },
    {
      "name": "eight unanswered and O08 unselected",
      "pass": true
    },
    {
      "name": "actual ledger empty, six new candidates pending",
      "pass": true
    },
    {
      "name": "all release gates HOLD",
      "pass": true
    }
  ],
  "observations": {
    "github": {
      "repo": "the-curragh-irishpub/website",
      "private": true,
      "ownerType": "Organization",
      "defaultBranch": "main",
      "reportedPermissions": {
        "admin": true,
        "maintain": true,
        "push": true,
        "triage": true,
        "pull": true
      },
      "branches": [
        {
          "name": "main",
          "sha": "568d8942006165192c5bb3c77ebcb04f13b743e8",
          "protected": false
        },
        {
          "name": "curragh-r109-f01-route-fix",
          "sha": "33ff0e1068eb1f9b75e5f998a097bf738c742762",
          "protected": false
        }
      ],
      "rulesets": {
        "status": 403,
        "reason": "Upgrade to GitHub Pro or make this repository public to enable this feature."
      },
      "protectionDetails": {
        "main": 403,
        "qa": 403,
        "reason": "Resource not accessible by integration"
      },
      "billing": "NOT_RUN: no applicable existing billing read tool; actual organisation plan, remaining allowance and spend-stop setting unverified",
      "decision": "NOT_ELIGIBLE_AS_NONROLLBACK_SOURCE: private writable branches, neither reported protected; do not enable rules or change plan/visibility."
    },
    "cloudflare": {
      "accountCount": 1,
      "accountType": "standard",
      "accountIdentifier": "omitted",
      "workerList": "GET success",
      "d1List": "GET success; two matching DBs (total 2)",
      "workers": [
        {
          "name": "the-curragh-r109-qa",
          "version": "3ea0ba07-7101-41de-a732-42690688000f",
          "deployment": "43c9f798-6bb3-4844-9d7a-bc49c02fa6d7",
          "percentage": 100,
          "modified": "2026-12-14T02:41:52.321491Z",
          "bindings": {
            "d1": "the-curragh-r109-qa",
            "plain_text": 5,
            "secret_text": 1,
            "service": 0
          },
          "usage_model": "standard"
        },
        {
          "name": "the-curragh-r96-qa",
          "version": "f7011343-8a59-4deb-a296-ca57240e063a",
          "deployment": "fdbf3eb9-0635-4eb7-bf65-7728efaf0915",
          "percentage": 100,
          "modified": "2026-12-13T18:05:10.878965Z",
          "bindings": {
            "d1": "the-curragh-r96-qa",
            "plain_text": 5,
            "secret_text": 1,
            "service": 0
          },
          "usage_model": "standard"
        },
        {
          "name": "the-curragh-preview",
          "version": "14ba73a5-bb1c-4982-9b23-b98b2ac0416c",
          "deployment": "66385536-6b0e-4e3c-8586-c21e5649c40e",
          "percentage": 100,
          "modified": "2026-12-13T09:18:03.949442Z",
          "bindings": {
            "d1": null,
            "plain_text": 0,
            "secret_text": 0,
            "service": 0
          },
          "usage_model": "standard"
        }
      ],
      "d1": [
        {
          "name": "the-curragh-r109-qa",
          "file_size": 114688,
          "num_tables": 6,
          "read_replication": "disabled",
          "version": "production"
        },
        {
          "name": "the-curragh-r96-qa",
          "file_size": 45056,
          "num_tables": 2,
          "read_replication": "disabled",
          "version": "production"
        }
      ],
      "access": [
        {
          "name": "THE CURRAGH R109 QA ONLY",
          "type": "self_hosted",
          "session_duration": "1h",
          "policies": [
            {
              "decision": "allow",
              "include_rule_types": [
                "email"
              ],
              "require_rule_types": [],
              "exclude_rule_types": []
            }
          ]
        },
        {
          "name": "THE CURRAGH R96 QA ONLY",
          "type": "self_hosted",
          "session_duration": "1h",
          "policies": [
            {
              "decision": "allow",
              "include_rule_types": [
                "email"
              ],
              "require_rule_types": [],
              "exclude_rule_types": []
            }
          ]
        }
      ],
      "subscriptions": {
        "status": 403,
        "errorCode": 10000,
        "requiredAny": [
          "billing:read",
          "billing:write"
        ],
        "decision": "do not reconnect or expand scopes"
      },
      "d1Usage": {
        "method": "GET /accounts/{account_id}/d1/insights/databases",
        "since": "2026-12-15T00:00:00Z",
        "limit": 100,
        "result": [],
        "decision": "successful empty aggregate response; not proof of zero billable usage or remaining quota"
      },
      "workersUsage": "NOT_RUN: Workers request quota/billable usage not returned by verified metadata; no general GraphQL query endpoint found in searched connector specification; do not substitute observability event count",
      "decision": "Metadata reads proven. Existing session's write/independent approval permissions, actual D1 SELECT rights/current epoch, runtime GitHub access, trust identity and live routes/authentication not established. No secret values, Access email values, account or DB IDs retained. No live Worker URL request, SQL, mutations or deployment."
    },
    "errors": [
      {
        "operation": "GitHub rulesets GET",
        "status": 403
      },
      {
        "operation": "GitHub branch protection detail GET main and QA",
        "status": 403
      },
      {
        "operation": "Cloudflare subscriptions GET",
        "status": 403
      },
      {
        "operation": "Cloudflare Access filtered read initial invocation",
        "status": "INVALID_ARGUMENT",
        "detail": "Unexpected token ')' before result; corrected query syntax, second invocation succeeded."
      }
    ]
  },
  "officialDocs": [
    {
      "id": "CF-WORKERS",
      "url": "https://developers.cloudflare.com/workers/platform/pricing/",
      "checked": "2026-12-15",
      "summary": "Free plan 100000 Worker requests/day and 10ms CPU per invocation; static asset requests have distinct pricing. Actual plan/quota not inferred."
    },
    {
      "id": "CF-D1",
      "url": "https://developers.cloudflare.com/d1/platform/pricing/",
      "checked": "2026-12-15",
      "summary": "Free plan 5000000 rows read/day, 100000 rows written/day; scanned rows and index writes matter. Actual account consumption unknown."
    },
    {
      "id": "CF-D1-BILLING",
      "url": "https://developers.cloudflare.com/d1/observability/billing/",
      "checked": "2026-12-15",
      "summary": "Billable Usage dashboard covers account aggregate; need actual billing/usage view."
    },
    {
      "id": "CF-D1-READ",
      "url": "https://developers.cloudflare.com/d1/best-practices/read-replication/",
      "checked": "2026-12-15",
      "summary": "Sessions/primary consistency and replica behavior; current target replica mode disabled, actual runtime consistency NOT_RUN."
    },
    {
      "id": "GH-PROTECTION",
      "url": "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches",
      "checked": "2026-12-15",
      "summary": "Private branch protection requires qualifying paid tier; public Free support does not authorise changing visibility."
    },
    {
      "id": "GH-RULESETS",
      "url": "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository",
      "checked": "2026-12-15",
      "summary": "Private rulesets require qualifying tier. Actual repo returned 403."
    },
    {
      "id": "GH-ALLOWANCE",
      "url": "https://docs.github.com/en/billing/reference/product-usage-included",
      "checked": "2026-12-15",
      "summary": "Current docs express included private Actions compute as monthly monetary allowance, GitHub Free organisations USD12 plus 500MB Actions storage. Actual organisation plan/remaining/budget not verified; not a spend authorisation."
    }
  ],
  "feasibility": [
    {
      "id": "F01",
      "item": "GitHub audit evidence",
      "state": "PASS",
      "reason": "Existing private repo and candidate branch readable; append-only intent not technical guarantee."
    },
    {
      "id": "F02",
      "item": "GitHub independent nonrollback anchor",
      "state": "NO_GO",
      "reason": "main and QA unprotected, writable; rulesets 403, protection detail 403. Fixed commit establishes bytes not latest generation."
    },
    {
      "id": "F03",
      "item": "Existing Worker/D1 metadata",
      "state": "PASS",
      "reason": "Three named Workers and two D1 bindings/deployments identified; no new services required for metadata."
    },
    {
      "id": "F04",
      "item": "Independent current authority runtime",
      "state": "UNVERIFIED / HOLD",
      "reason": "No verified separate principal with independently durable current epoch, no verified runtime authenticated access, and no proven restore boundary outside both stores."
    },
    {
      "id": "F05",
      "item": "Access separation",
      "state": "PARTIAL",
      "reason": "QA Access apps each have one email allow policy, 1h session. Does not establish author/approver/runtime separation or authenticated fresh epoch reads."
    },
    {
      "id": "F06",
      "item": "Actual billing plan and free headroom",
      "state": "BLOCKED / HOLD",
      "reason": "Subscriptions 403; D1 insight empty; Workers and GitHub actual account allowance/spend stops NOT_RUN."
    },
    {
      "id": "F07",
      "item": "Recovery/revocation boundary",
      "state": "UNVERIFIED / HOLD",
      "reason": "F41 external floor model and final-read race are isolated. Live atomicity, clock, restore and cache/CDN behavior NOT_RUN."
    },
    {
      "id": "F08",
      "item": "Owner minimal operation",
      "state": "DESIGN_ONLY",
      "reason": "Existing CMS editing and factual confirmation; automated compile/validation under already authorised scope, operator handles exceptional releases/withdrawals/recovery. No owner key management."
    },
    {
      "id": "F09",
      "item": "Overall strict launch feasibility",
      "state": "NOT_ESTABLISHED",
      "reason": "No independent latest authority proven under current free/existing permissions; do not publish or close G04."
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
  "limits": [
    "Metadata only: actual SQL, authenticated runtime path, authoritative epoch and full role separation NOT_RUN. Billing GET denied and D1 aggregate empty; actual free headroom unverified. No account/DB ID, Access email or secret value retained.",
    "Design judgement: A preferred minimal existing stack, not verified feasible; B static downgrade only if explicitly accepted as changed risk boundary. No default relaxation or stale fallback.",
    "Read-only audit of actual infrastructure; QA repo evidence append only; no main merge, production release, setting/policy/permission change, new service, new PR, owner fact change, or charge authorised."
  ],
  "next": "R109-F43-MINIMUM-RELEASE-BOUNDARY-DECISION"
}
-->
