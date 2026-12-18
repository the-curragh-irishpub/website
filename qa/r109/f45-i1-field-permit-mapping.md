# R109-F45-I1-FIELD-PERMIT-MAPPING
2026-12-15 JST / candidate only
Base HEAD 29955060a1b666bfb1b6be18f7a99a5b97b0a198
DEC-F43-01 A design remains; P01-P03 opinion only, P04 unverified, P05 isolated work only; I0/live integration HOLD.

## Evidence and F44 preservation
F44 fixed locator: https://github.com/the-curragh-irishpub/website/blob/29955060a1b666bfb1b6be18f7a99a5b97b0a198/qa/r109/f44-a-foundation-evidence-intake.md
F44 blob ec30bd67f04a73780f0829c53e875bc88d13cd60, 4427 bytes, SHA-256 3787aba74076278016c029f586b8cc6f06fb70f4e11993b5b214a7ba9c182d68. Independently retrieved UTF-8 and base64 representations, re-encoded bytes exact. SHA function from F36 runner: abc vector PASS; runner 21925 bytes and SHA bdaa3842cfca00c46f8a7f518a22752f8bd0c87befebe076f5640a264cc7ba06 matches F36 receipt. F44 original unchanged, missing preservation metrics completed.
Worker tools/r99/worker-r109-f01-qa.mjs blob bf98e5860b37367d6f235acacc5bebf8759f4cc8, 202787 bytes, SHA256 3e6825acab6c9fa5e829990f7d6735831c217112bf8d4d637529c9961765d362.
F36 runner blob a4322c4eb03e891e27f7903a5ba8bd5832c404f9; receipt qa/r109/f36-fact-approval-binding-receipt.json blob 5c7c64ad2e98765ffbae454bcf899fccd44e839b. F36 synthetic 12/12,63/63 historical evidence only; not rerun.
Actual ledger blob 189020e18bc9acace96439ae7cb707449522be03, 34 bytes SHA256 da6fa0fb6dc64a3faf1f81f830b8696ccf02b9c654135111429090fa240870f8, items empty. O01-O08 unanswered/O08 unselected, sports 0/6 inherited; no owner facts created.

## Field mapping (static source audit; proposed adapter, no schema adoption)
Permit binds stable field/row identity, kind, exact value and visibility/context, revision, fixed SHA, locale policy hash, confirmed + publicationAllowed, not revoked, confirmation/expiry, evidenceRef; duplicate/unknown evidence blocks. F36 fixture's seven field IDs are not real schema. Atomic groups below avoid partially publishing misleading tuples. Required missing => HOLD, optional missing => omit with no stale/JA fallback. Only address is required in F36 fixture; actual required set awaits owner/release policy, do not infer it. Unknown requiredness => HOLD before release. Stable row identity must come from actual CMS and revision; never infer from display text or array index alone.
|ID|Existing public output / fields|Existing behavior|Permit mapping / remaining gap|
|---|---|---|---|
|M01|content.json address.ja, phone|trim/type|separate address and phone permits; F36 address/phone direct analogue, requiredness actual unresolved|
|M02|content.json hours.ja, holiday.ja; store-fields hours mode/first/last/open/close/nextDay, holiday mode/day|mode + day/time validation|atomic operating-hours/holiday tuple incl mode, O02; derived labels same permit; conflict HOLD|
|M03|store-fields seating mode/seats/budgetMin/budgetMax; admission mode/minimumAge/smoking/provisional|structured validation|atomic seating/budget and admission tuples, no provisional-as-fact|
|M04|visit.json station/seating/payment/admission/groups .ja|mode-dependent text|separate context-bound permits; station/location, payment and group conditions; no raw fallback without permit|
|M05|menu-beer/whiskey/cocktails/soft/food.json items[].name.ja,price|visible and valid rows|stable row+category+name+price+visibility group, O04; F36 menu text analogue insufficient for price|
|M06|news.json notice.ja|trim|notice and context/validity permit; F36 intro analogue|
|M07|events.json items title,date,startTime,endTime,nextDay,schedule,description,url|calendar/type/URL|stable event row atomic date/time/title/context, optional description/link separately if nonmisleading; event state/expiry; O05|
|M08|links.json items title,url,description|HTTPS format|stable link row title+URL/context, optional description permit; no unapproved destination|
|M09|special-hours.json items date,kind,startTime,endTime,nextDay|calendar validation|atomic exception tuple plus effective operating-day conflict check, O02; omission must not misrepresent hours: HOLD if conflict/unresolved|
|M10|photos.json interior/drinks/entrance approved,path,credit,alt.ja; photo bytes|flag/path/hash/signature|slot+path+bytes SHA+credit+alt+rights/expiry/withdrawal, O06; F36 media analogue insufficient without byte binding|
|M11|video assets and Range/HEAD|manifest/chunk integrity|asset identity/bytes/chunk manifest/rights/expiry; F36 media boundary extension; no raw asset bypass|
|M12|index.html/content.js literal text, metadata, intro, URLs, structured data, fallback, UI labels|fixed hashes|real template inventory required, distinguish structural labels from fact-bound keys; F36 placeholder HTML/JS not sufficient; unknown literals HOLD|
|M13|data/ui-preview.json approved catalog (legacy name)|ui compiler in release-r103; active releaseAPI uses pre-pinned catalog + approvedUI count|recompile trusted inputs, bind key/source/kind/locale/full value incl hero pair and fact dependencies, hash + policy; count/hash alone insufficient|
|M14|data/i18n-public.json dynamic entries|review/approval exact + visible source set; six foreign languages|use permitted fields only, source-purpose uniqueness, exact compiler and allowed locale; F36 rejects ambiguity; O08 unselected, no stage1 adoption|
|M15|F35 sports candidate not in legacy JSON_FILES|not connected|keep excluded; stable sport/event ID, confirmed state, fixture rights expiry + real broadcast permission only after owner review; 0/6|
|M16|schema/version/structural empty fields|fixed shape|not a store fact; preserve schema only where safe; never manufacture facts or hide necessary conditions|
M01-M16 are audit groups, not counts of individual actual rows. All mapped at source-contract level; actual DOM literals/row IDs/requiredness/current live schema NOT_RUN.

## Delivery route difference
|ID|Existing QA path|F36 / needed change|
|---|---|---|
|R01|GET /, admin assets, /session, /v1/snapshot, /v1/drafts, /v1/history, /v1/legacy-history/*|owner auth; keep administrative data out of public router, do not expose raw/drafts/history; public auth policy not adopted|
|R02|POST /v1/prepare,/v1/commit,/v1/release/prepare,/v1/release/activate|existing mutation/CAS; not part of public GET/HEAD; no calls this round; owner CMS workflow retained|
|R03|GET /v1/release/status, /preview/|active/revision/fixed_sha check; bind permit digest, expiry, policy, independent epoch/withdrawal; no stale redirect|
|R04|/releases/<id>/ and index.html/content.js|F36 safe placeholder only; actual template dependency mapping; fail closed if missing/mismatch|
|R05|/releases/<id>/ plus PUBLIC JSON_FILES + i18n-public.json|13 base JSON + dynamic catalog =14, exact allowlist and per-field permits; F36 data/facts.json is fixture, not new route requirement|
|R06|/releases/<id>/data/ui-preview.json|legacy path retained candidate, approved-only bytes proven; raw UI approval/review files denied; F36 ui-approved.json fixture path not forced|
|R07|photo and video paths, GET/HEAD/Range|same permit and independent latest checks before any bytes incl chunks; revoke old paths; existing integrity not rights proof|
|R08|internal /__r107_static/<sha>/<path>, QA module asset binding|binding-only path not public allowlist; test native/alternate route bypass in later integration; no actual fetch|
|R09|unknown paths, old release, query variants, caches, 304, no-JS|existing rejection logic partly present; F36 denial/recompile synthetic only; real cache/CDN and revocation race NOT_RUN; no stale fallback|
## Integration placement
Use existing project-r102 sanitization/validation and CMS snapshot; preserve structural validation on complete committed inputs first. Apply fact permit filtering to normalized values with stable IDs before constructing public files and translation source inventory; do not bypass visible-row validation or rewrite originals. Check dependencies/calendar after filtering, fail closed on incomplete required facts. Bind fact/source/approval/policy digest and expiry to release candidate; candidateCache key must include permit generation and expiry, no old cached candidate reuse. Static manifest must derive from permitted assets and trusted template build; compare compiler exact bytes. Existing release ID and D1 CAS require I3/I4 extensions, not implemented. P04 independent fresh authority remains unproven; do not use same-store hash as substitute. No schema, new service, or scope expansion.
## Executed source assertions
- store address/phone: PASS
- hours and holiday modes: PASS
- visit five fields: PASS
- menus name/price: PASS
- events/links/calendar: PASS
- photos flags: PASS
- dynamic six languages: PASS
- fixed static paths: PASS
- release path and manifest: PASS
- legacy management auth: PASS
- F36 field bound proof: PASS
- F36 ambiguity denial: PASS
- F36 expiry and revocation: PASS
- empty ledger: PASS
14/14 static assertions; not executable Worker tests or independent QA.
## NOT_RUN and next
No live writes, config changes, permission changes, charge-triggering jobs, publication, main merge, new PR, deletion, or ledger changes. Actual billing and Actions runs not verified. P01-P04, real HTTP/SQL, complete DOM inventory, actual row identifiers and owner answers, I1 implementation, I2-I5, independent QA remain NOT_RUN/HOLD. F34 full preservation separate outstanding issue. Notion no write; F44 guide read and skill failure carried forward.
Next: R109-F46-I1-TEMPLATE-DEPENDENCY-INVENTORY: inspect pinned real index.html/content.js and UI candidate key dependencies; complete static literal/derived fact and stable CMS ID inventory, without new abstraction or deployment. I0 and all five release gates HOLD.
