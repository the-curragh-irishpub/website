# THE CURRAGH｜R109-F35-SPORTS-SECTION-CANDIDATE

2026-12-15／非公開の設計・文言候補／未送信・未採用
基準HEAD：7fdac82fb29afe66cf6aaeddb8d5b87e059c703a

## 1. マスター確認資料 O05 追記（F32のQ05に対応）

使い魔からの希望：ラグビー・サッカー・野球などのスポーツ観戦もWebサイトで訴求したい。これは制作上の希望であり、店舗での放映実態や放映権の確認結果ではありません。既存F32のO01〜O08回答はすべて未回答。O05も未回答のまま、本追記をF32のQ05と併用します。質問の重複を避け、O02/O03/O04/O06の回答は再利用します。

マスターへ：スポーツ観戦の魅力もホームページで紹介したいと考えています。次の点を教えてください。分からないことは「未定」、掲載しないものは「掲載保留」で構いません。確認前に放映の約束はしません。

- **O05-S1 対象競技（掲載時必須）**：ラグビー／サッカー／野球／その他／放映なし・未定のうち、実際に店内で放映できるものは？ 複数回答可。常時か特定試合のみか。
  回答：未回答
- **O05-S2 放映範囲・権利（掲載時必須）**：商用店舗での放映が許可されている契約・チャンネル・試合の範囲、告知に使える名称や画像の範囲は？ 契約詳細や認証情報そのものは送らず、確認済み範囲・期限を回答。
  回答：未回答
- **O05-S3 営業時間との関係（掲載時必須）**：深夜・翌日・臨時営業の扱いは？ 放映開始／終了と通常営業・定休日が重なる場合の判断は？ O02回答を再利用。
  回答：未回答
- **O05-S4 予定の更新（予定掲載時必須）**：誰が、どこで、いつ更新しますか？ 確定・変更・中止をサイトとSNSでどう知らせますか？
  回答：未回答
- **O05-S5 来店・予約条件（該当情報掲載時必須）**：予約可否、予約先、席の確約可否、料金・最低注文・入店条件などは？ O03/O04回答を再利用。
  回答：未回答
- **O05-S6 公式SNS・素材（導線・素材掲載時必須）**：掲載する公式SNSのURLと告知担当、店内写真や動画・ロゴの使用許可は？ O06回答を再利用。
  回答：未回答

O05の既存定例イベント・リンク・告知担当の質問は維持。スポーツ放映が確認できない場合は、通常のイベント案内のみを検討し、スポーツ欄・スポーツへの導線を非表示とする。放映権・名称/画像利用の適否は店主の確認に加え、実施時点の契約・必要に応じて権利者確認が必要。法的判断を本設計で確定しない。

## 2. セクションの文言候補（日英）

以下はマスター確認用の条件付き候補。公開版では条件を満たしたもののみを使う。具体的大会名、日程、全試合放映、予約保証、料金、契約済みという表現は設定しない。球技の列挙自体も事実確認が必要。初期状態はスポーツ欄全体を非表示。非公開の確認資料でのみ候補文と未確定の注記を併記する。

| ID | 用途 | 日本語原文候補 | English candidate | 使用条件 |
|---|---|---|---|---|
| sports-c01 | 見出し | スポーツ観戦、仲間とともに。 | Sport is better together. | 店舗で観戦できることと紹介方針をO05で確認後。 |
| sports-c02 | 本文 | ラグビー、サッカー、野球。仲間と一杯を楽しみながら、スポーツ観戦のひとときを。放映する競技や試合は、店舗で確認できた予定からご案内します。 | Rugby, football and baseball. Enjoy a drink and the atmosphere of watching sport with friends. We’ll share screening details once they have been confirmed by the pub. | 3競技それぞれの実施・表現をO05で確認。未確認・対象外の競技は原文から除外し再翻訳。 |
| sports-c03 | 予定欄見出し | スポーツ放映予定 | Sports screening schedule | スポーツ欄の公開許可後。 |
| sports-c04 | 確定予定0件の案内 | 現在、掲載できる確定済みの放映予定はありません。 | There are currently no confirmed screenings listed here. | スポーツ欄承認済み、正常に取得した公開可能な確定予定が0件の場合のみ。通信障害には使わない。 |
| sports-c05 | 公式SNSへの導線 | 公式SNSで最新のお知らせを見る | Latest updates on our official social media | 店舗が確認した公式アカウントURL・運用担当・掲載許可が揃った場合のみ。 |
| sports-c06 | 非公開確認用の注記 | 確認用候補：ラグビー・サッカー・野球の放映実態、予定、利用条件は店舗確認待ちです。 | For owner review only: rugby, football and baseball screenings, schedules and visitor arrangements are awaiting confirmation. | 非公開の店主確認資料のみ。正式公開禁止。 |

英国・アイルランド式の football / sport を暫定使用。日本語のサッカーに対応し、競技の実態を追加で推測しない。既存ui-29/44/05を変更せず、sports-c01〜06は独立した6組の新規候補（日本語6原文＋英語6訳、承認0/6、うち1組は非公開確認専用）。既存76英語・456外国語候補とは別計数。採用時にはui-29と重複する訴求をどちらに寄せるか決め、正式な台帳追加・原文変更・承認は別途行う。英語独立QA 67 PASS／0 REVISE／9 HOLDの既存判定を新規候補に継承しない。

## 3. 配置と放映予定設計

- トップ：hero直下に大型バナーを増設せず、既存「楽しみ方」のスポーツ紹介カード（ui-29の位置）を将来の導線候補にする。見出し・短文・イベント欄へのページ内リンク。O05承認なしでは新カードも導線も非表示。
- イベント欄：既存ui-44の位置にスポーツ放映予定をイベントの種別としてまとめる。通常イベントとスポーツを明確に区別。スマホは日付順の縦カード、PCは同じ情報構造の一覧。写真・チームロゴ・大会ロゴは許可確認前に使用しない。
- 放映予定の項目設計（値なし）：安定ID、種別、競技、タイトル、開始/終了時刻、翌日フラグ、JST日付、放映可否と確定状態、公開許可、掲載期間、権利確認参照、予約条件/URL、更新時刻、情報出所。タイトルや日程は店主が確認したものだけ。既存events schemaにないフィールドは将来の隔離実装で検討し、現行schemaを変更しない。
- 状態：未確認・下書き・取消・期限切れは配信対象外。確定済み・放映許可・公開許可・掲載期間内の交差だけを出す。通常営業との日跨ぎ矛盾は掲載停止。正常取得で0件の場合のみsports-c04。通信失敗は既存障害案内で区別し、古い予定を最新情報として出さない。中止通知は別途確認・許可された内容に限る。
- SNS：CMSの確認済み予定を一次情報とし、公式SNSへは同じ版の確定内容を担当者が告知。サイトには確認済みSNSへの通常リンクのみ（自動投稿・埋込・外部追跡・API連携は今回なし）。変更/中止はサイトとSNS双方の担当者確認を促す。外部アカウント・URL・予約を仮生成しない。
- 段階1：ja/enのみを想定。承認済み英訳だけ表示し、確認済み日本語に代替する場合は既存の言語案内を使用。未確認日本語も出さない。O08未選択のため実際の有効言語設定を変えない。レイアウト・アクセシビリティ・実ブラウザは設計のみNOT_RUN。

## 4. GAP01：版に紐付く事実・掲載許可（設計）

F34では架空の未確認電話が既存projectを通過した。値の型・文字列の健全性と、事実の正しさ・掲載許可は別である。F33のC04〜C07/C10に以下を追加する候補。

1. 所有者確認記録を既存O01〜O08の回答に紐付け、制作候補側で「事実の根拠」と「掲載許可」を別に扱う。確認主体・確認日時・根拠参照・対象field ID/row ID・承認した値のSHA・型/単位/日跨ぎ等の文脈・対象source revision・適用範囲・必要な権利期限・取消状態を明示する。実際の台帳schema追加は未承認なので設計のみ。ハッシュだけで事実が真になるわけではない。
2. 既定拒否。許可された原文・構造化値・静的紹介文・写真・リンク・各予定行だけを投影。D1 revisionと固定入力SHA、公開方針、該当field hashが一致し、取消/期限切れなしであること。承認はデータ変更後に自動継承せず、初期実装は世代全体の一致を要求。将来の部分再承認は別設計。
3. 必須フィールドが未確認ならrelease生成/有効化をHOLD。任意項目は承認された掲載範囲から除外。空の値に架空情報を補完しない。HTML内の紹介文、データ属性、JS辞書、no-JS、キャッシュ・旧配信URL、地図/電話リンクにも同じ許可を適用。F30の日本語代替は「確認済み原文」だけに限定。
4. スポーツ欄の場合は競技別の実施確認・放映可能な範囲・告知権・掲載期間・個別予定の確定を別に束縛する。店主確認HOLDの現時点で本候補を実際の配信に入れない。

## 5. GAP02：承認出力と配信版の真正性結合（設計）

F34では承認済み形式を装うカタログがF30の言語フィルタを通過した。statusやschemaを信頼の根拠にしない。F33 C08〜C12の対策候補。

- 信頼する既存非公開repoの固定commit/Worker versionと、認可済みの承認記録の出所を先に固定する。正確な原文候補・review・approval snapshot、コンパイラ版、fact scope、locale policy、D1 revision、固定入力のbyte SHAを入力とする。各承認は対象行の原文/訳文/kind/language（hero二行も含む）に厳密一致。動的は現行可視原文と用途の一致が必要。同一原文の用途が曖昧ならHOLD。
- 隔離ビルド側で既存コンパイラを実行し、承認済み・事実/掲載許可済み・有効言語の積集合から静的/動的カタログを生成する。外部から渡された approved-only JSON をそのまま配信入力にしない。台帳・候補・生英訳・非表示言語を配信しない。変更・重複・取消は拒否または差し戻し。
- release manifestに上記入力の識別子とSHA、生成された全配信ファイルのpath/size/SHA、policy版、release ID、ビルド手順版を束縛する。厳密なUTF-8 byte生成と固定inventory、曖昧なJSON/重複キー拒否。release ID生成規則を実装時に固定する。manifestとカタログを同時改竄できるならSHAだけでは真正性を担保できないため、期待manifest digestを別の既存認可済み信頼境界（固定コード/固定リリース記録等）に固定し、検証する側が同じ未信頼応答から取得しない。具体的な鍵・署名・新規権限は今回導入しない。利用可能な独立信頼境界がなければBLOCKED。
- 配信時に現行release pointer/revision/fixed SHA/policy/manifestと実bytesを照合し、許可ルート以外は拒否。旧版や開始/終了世代ずれはINVALID/HOLD。将来の有効化は別承認・既存方式に従う原子的な版確認が必要で、今回POST/SQL mutationは行わない。取消時には対象配信を続けない設計を検討するが、実際の停止・キャッシュ変更は別承認。
- 承認済み出力のbyte一致だけでは承認者の正当性・店舗事実・権利は証明できない。GAP01の確認記録、実施時の権限・出所確認と独立QAを合わせる。現行承認0/456なら既存候補由来の翻訳配信0件。新規6件も未承認で配信0件。G04/G01/G02は閉鎖しない。

## 6. 次工程の受入試験（設計のみ）

| ID | 故障/正常入力 | 期待判定 |
|---|---|---|
| T01 | 事実許可なし・電話や紹介文を含む入力 | 公開候補から該当項目を除外／必須項目欠落でHOLD |
| T02 | 許可対象の値・表示条件・原文・対象版のいずれか変更 | 旧許可失効、対象行を停止 |
| T03 | スポーツ競技・試合・放映権の期限・中止変更 | 該当予定を除外。未確認の代替予定を生成しない |
| T04 | 未確認日本語へのフォールバック | 値の非表示。日本語だから許可しない |
| T05 | schema-valid forged approved-only catalog | 信頼済みコンパイラ再計算との不一致で拒否 |
| T06 | カタログと同梱manifestを同時差替え | 独立した信頼アンカー不一致で拒否 |
| T07 | 旧revision/approval snapshot/locale policyの再利用 | 世代不一致で拒否、現行ポインタ変更なし |
| T08 | 他言語の模擬承認・非表示原文・取消 | 許可範囲の積集合から除外 |
| T09 | 固定HTML、JS辞書、API、古いasset URLから未許可文言を要求 | 全配信経路の許可リストを検査、漏出時FAIL |
| T10 | 途中の保存版変更・承認取消・素材権利期限切れ | INVALIDまたはHOLD、同一世代を再取得 |
| T11 | 証拠不足・信頼アンカー不明・想定外の経路 | BLOCKED、公開しない |
| T12 | 正常な架空の事実許可とコンパイラ出力 | ja/en限定、許可された項目のみ。実台帳は不変 |

全12ケースNOT_RUN。F34の既存17ケース、実release追加14ケースは繰り返さない。F34独立QAも未実施。実Cloudflare/D1接続なし。F34完全版の永続保全未完了は既存receipt参照（小型パック保全済みとの記録）。今回原本・証拠の削除なし。

## 7. 引き継ぎ

O05は使い魔の希望のみ追記、回答null。O01〜O08未回答、O08未選択、既存承認台帳0/456、公開ゲートG01〜G05 HOLD。F35は設計資料のみで、サイト・CMS・台帳・リリース・正本を更新しない。英語新規候補の独立審査、実装、権利確認、ブラウザ、実環境照合はNOT_RUN。正式採用・本番公開・main統合・追加課金・権限拡張・管理ポリシー変更なし。

次工程：R109-F36-FACT-APPROVAL-BINDING-CANDIDATE。架空データだけでGAP01/GAP02を同じ隔離配信境界に実装し、上記12ケースを対象に実測する。O05回答を待たずに進められるが、実際のスポーツ欄公開は店主確認と別承認までHOLD。

<!-- machine-readable handoff
{
  "version": "R109-F35-SPORTS-SECTION-CANDIDATE",
  "date": "2026-12-15",
  "parent": "7fdac82fb29afe66cf6aaeddb8d5b87e059c703a",
  "decision": "PASS design and inventory checks only; candidate only; implementation and independent QA NOT_RUN",
  "sourcePins": {
    "qa/r109/f34-worker-d1-offline-reconciliation-receipt.json": "5fe317f31007fa4ac4bd212739a8024e3d050173",
    "qa/r109/f32-en-owner-review-pack.md": "8db3e75952ec02bc1340f773ed568f34d9059b67",
    "qa/r109/f33-worker-d1-reconciliation-design.md": "cf61897dba1765dec970798a2dae8c0f8c38e1a8",
    "qa/r109/f28-en-targeted-revision.json": "9077624c6a570a60ab4ac7dc3ee53b0145e59e23",
    "qa/r109/f30-staged-locale-scope-candidate-receipt.json": "2574da9f0c7d6e567f56c339d63a10ec33997f50",
    "data/ui-approvals.json": "189020e18bc9acace96439ae7cb707449522be03"
  },
  "owner": {
    "O01_O08": "unanswered",
    "O08": null,
    "O05": {
      "state": "確認待ち",
      "answer": null,
      "request": "使い魔希望：ラグビー・サッカー・野球などのスポーツ観戦訴求",
      "base": "F32 Q05",
      "questions": [
        {
          "id": "O05-S1",
          "title": "対象競技",
          "question": "ラグビー／サッカー／野球／その他／放映なし・未定のうち、実際に店内で放映できるものは？ 複数回答可。常時か特定試合のみか。",
          "priority": "掲載時必須",
          "answer": null
        },
        {
          "id": "O05-S2",
          "title": "放映範囲・権利",
          "question": "商用店舗での放映が許可されている契約・チャンネル・試合の範囲、告知に使える名称や画像の範囲は？ 契約詳細や認証情報そのものは送らず、確認済み範囲・期限を回答。",
          "priority": "掲載時必須",
          "answer": null
        },
        {
          "id": "O05-S3",
          "title": "営業時間との関係",
          "question": "深夜・翌日・臨時営業の扱いは？ 放映開始／終了と通常営業・定休日が重なる場合の判断は？ O02回答を再利用。",
          "priority": "掲載時必須",
          "answer": null
        },
        {
          "id": "O05-S4",
          "title": "予定の更新",
          "question": "誰が、どこで、いつ更新しますか？ 確定・変更・中止をサイトとSNSでどう知らせますか？",
          "priority": "予定掲載時必須",
          "answer": null
        },
        {
          "id": "O05-S5",
          "title": "来店・予約条件",
          "question": "予約可否、予約先、席の確約可否、料金・最低注文・入店条件などは？ O03/O04回答を再利用。",
          "priority": "該当情報掲載時必須",
          "answer": null
        },
        {
          "id": "O05-S6",
          "title": "公式SNS・素材",
          "question": "掲載する公式SNSのURLと告知担当、店内写真や動画・ロゴの使用許可は？ O06回答を再利用。",
          "priority": "導線・素材掲載時必須",
          "answer": null
        }
      ]
    }
  },
  "existing": {
    "englishRows": 76,
    "foreignRows": 456,
    "repositoryApproved": 0,
    "independentEnglish": {
      "PASS": 67,
      "REVISE": 0,
      "HOLD": 9
    },
    "ui29": "OWNER_HOLD"
  },
  "newCandidates": {
    "rows": [
      {
        "key": "sports-c01",
        "role": "見出し",
        "ja": "スポーツ観戦、仲間とともに。",
        "en": "Sport is better together.",
        "condition": "店舗で観戦できることと紹介方針をO05で確認後。",
        "status": "preview-candidate",
        "approval": "確認待ち"
      },
      {
        "key": "sports-c02",
        "role": "本文",
        "ja": "ラグビー、サッカー、野球。仲間と一杯を楽しみながら、スポーツ観戦のひとときを。放映する競技や試合は、店舗で確認できた予定からご案内します。",
        "en": "Rugby, football and baseball. Enjoy a drink and the atmosphere of watching sport with friends. We’ll share screening details once they have been confirmed by the pub.",
        "condition": "3競技それぞれの実施・表現をO05で確認。未確認・対象外の競技は原文から除外し再翻訳。",
        "status": "preview-candidate",
        "approval": "確認待ち"
      },
      {
        "key": "sports-c03",
        "role": "予定欄見出し",
        "ja": "スポーツ放映予定",
        "en": "Sports screening schedule",
        "condition": "スポーツ欄の公開許可後。",
        "status": "preview-candidate",
        "approval": "確認待ち"
      },
      {
        "key": "sports-c04",
        "role": "確定予定0件の案内",
        "ja": "現在、掲載できる確定済みの放映予定はありません。",
        "en": "There are currently no confirmed screenings listed here.",
        "condition": "スポーツ欄承認済み、正常に取得した公開可能な確定予定が0件の場合のみ。通信障害には使わない。",
        "status": "preview-candidate",
        "approval": "確認待ち"
      },
      {
        "key": "sports-c05",
        "role": "公式SNSへの導線",
        "ja": "公式SNSで最新のお知らせを見る",
        "en": "Latest updates on our official social media",
        "condition": "店舗が確認した公式アカウントURL・運用担当・掲載許可が揃った場合のみ。",
        "status": "preview-candidate",
        "approval": "確認待ち"
      },
      {
        "key": "sports-c06",
        "role": "非公開確認用の注記",
        "ja": "確認用候補：ラグビー・サッカー・野球の放映実態、予定、利用条件は店舗確認待ちです。",
        "en": "For owner review only: rugby, football and baseball screenings, schedules and visitor arrangements are awaiting confirmation.",
        "condition": "非公開の店主確認資料のみ。正式公開禁止。",
        "status": "preview-candidate",
        "approval": "確認待ち"
      }
    ],
    "englishCount": 6,
    "approved": 0,
    "privateOnlyCount": 1,
    "mergedIntoLedger": false
  },
  "gaps": [
    {
      "id": "F34-GAP01",
      "severity": "release blocker",
      "evidence": "Synthetic UNCONFIRMED_QA_PHONE survives actual source projection; fixture-marker rehearsal gate detects it but is not general fact verification.",
      "needed": "Version-bound verified fact and publication field allowlist; exclude unconfirmed facts regardless of locale, no fictitious source values.",
      "state": "OPEN_DESIGN_PROPOSED",
      "implementation": "NOT_RUN"
    },
    {
      "id": "F34-GAP02",
      "severity": "release blocker",
      "evidence": "F30 project_static accepts schema-valid forged approved-only English input. Empty real compiler output comparison catches mismatch.",
      "needed": "Bind exact trusted compiler results to review/approval snapshots and release identity; no trust from status label alone.",
      "state": "OPEN_DESIGN_PROPOSED",
      "implementation": "NOT_RUN"
    }
  ],
  "rehearsal": [
    {
      "id": "T01",
      "input": "事実許可なし・電話や紹介文を含む入力",
      "expected": "公開候補から該当項目を除外／必須項目欠落でHOLD",
      "execution": "NOT_RUN"
    },
    {
      "id": "T02",
      "input": "許可対象の値・表示条件・原文・対象版のいずれか変更",
      "expected": "旧許可失効、対象行を停止",
      "execution": "NOT_RUN"
    },
    {
      "id": "T03",
      "input": "スポーツ競技・試合・放映権の期限・中止変更",
      "expected": "該当予定を除外。未確認の代替予定を生成しない",
      "execution": "NOT_RUN"
    },
    {
      "id": "T04",
      "input": "未確認日本語へのフォールバック",
      "expected": "値の非表示。日本語だから許可しない",
      "execution": "NOT_RUN"
    },
    {
      "id": "T05",
      "input": "schema-valid forged approved-only catalog",
      "expected": "信頼済みコンパイラ再計算との不一致で拒否",
      "execution": "NOT_RUN"
    },
    {
      "id": "T06",
      "input": "カタログと同梱manifestを同時差替え",
      "expected": "独立した信頼アンカー不一致で拒否",
      "execution": "NOT_RUN"
    },
    {
      "id": "T07",
      "input": "旧revision/approval snapshot/locale policyの再利用",
      "expected": "世代不一致で拒否、現行ポインタ変更なし",
      "execution": "NOT_RUN"
    },
    {
      "id": "T08",
      "input": "他言語の模擬承認・非表示原文・取消",
      "expected": "許可範囲の積集合から除外",
      "execution": "NOT_RUN"
    },
    {
      "id": "T09",
      "input": "固定HTML、JS辞書、API、古いasset URLから未許可文言を要求",
      "expected": "全配信経路の許可リストを検査、漏出時FAIL",
      "execution": "NOT_RUN"
    },
    {
      "id": "T10",
      "input": "途中の保存版変更・承認取消・素材権利期限切れ",
      "expected": "INVALIDまたはHOLD、同一世代を再取得",
      "execution": "NOT_RUN"
    },
    {
      "id": "T11",
      "input": "証拠不足・信頼アンカー不明・想定外の経路",
      "expected": "BLOCKED、公開しない",
      "execution": "NOT_RUN"
    },
    {
      "id": "T12",
      "input": "正常な架空の事実許可とコンパイラ出力",
      "expected": "ja/en限定、許可された項目のみ。実台帳は不変",
      "execution": "NOT_RUN"
    }
  ],
  "checks": [
    {
      "name": "six source pins exact",
      "pass": true
    },
    {
      "name": "eight owner answers null and O08 unselected",
      "pass": true
    },
    {
      "name": "English original 76 and full 456 candidate rows",
      "pass": true
    },
    {
      "name": "ui-29 still OWNER_HOLD",
      "pass": true
    },
    {
      "name": "F34 two gaps identified",
      "pass": true
    },
    {
      "name": "zero actual repository approvals and all five gates HOLD",
      "pass": true
    },
    {
      "name": "six new unique keys separate from 76 original",
      "pass": true
    },
    {
      "name": "O05 questions unanswered and unique",
      "pass": true
    },
    {
      "name": "12 design probes NOT_RUN",
      "pass": true
    },
    {
      "name": "design includes both gaps, private-only, O05 and F36",
      "pass": true
    }
  ],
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
  "limitations": [
    "Design only. No factual verification, owner response, rights review, native/independent review, UI implementation, browser, Worker/D1, F34 independent QA or archive recovery. New copy, placement, sports fields, fail-closed release binding and test cases are proposed design choices. F34 full persistent preservation remains incomplete as recorded."
  ],
  "next": "R109-F36-FACT-APPROVAL-BINDING-CANDIDATE"
}
-->
