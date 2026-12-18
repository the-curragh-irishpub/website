# R109-F46-I1-TEMPLATE-DEPENDENCY-INVENTORY
2026-12-15 JST / candidate only
Base HEAD 33cc93167301ce397da90e6da5d898c0208ae9ee
DEC-F43-01 remains. P01-P03 opinion only; P04 unverified; I0/live integration/release HOLD.

## Source evidence
At fixed HEAD, retrieved these exact text sources (path / blob / bytes / SHA256):
- index.html / 2d338ebfebf2e67e2513a5d15383217853fb1d4a / 43881 / 5664e30bfd5138a849040c2cad97b2e172f8652ef326e8b8479816b0057faaeb
- content.js / 1e70770650606d9cebbd45d3513155fa9f578549 / 32382 / 2b929906a481f022509f4ca412361ae04e8a66e61aebd6bf4e476abf77cb22be
- data/ui-preview.json / 8f292efacd1be7a5ef216ce13ac4462a3635f951 / 31739 / a7960ace92de06d83664cb4a56d746443b72c23291941d8ab307168cdb03fdf1
- tools/r99/worker-r109-f01-qa.mjs / bf98e5860b37367d6f235acacc5bebf8759f4cc8 / 202787 / 3e6825acab6c9fa5e829990f7d6735831c217112bf8d4d637529c9961765d362
- data/ui-approvals.json / 189020e18bc9acace96439ae7cb707449522be03 / 34 / da6fa0fb6dc64a3faf1f81f830b8696ccf02b9c654135111429090fa240870f8
SHA helper F36 runner 21925 bytes, bdaa3842cfca00c46f8a7f518a22752f8bd0c87befebe076f5640a264cc7ba06.

## Version gap (blocker)
Root catalog: 65 distinct keys, 390 language entries, 66 HTML key occurrences/63 unique keys, plus JS menu-active/photo-error. Missing/unknown key count 0 by static inventory. Root is preview-candidate, NOT approved-only. F28+ handoff 76/456 remains separate. Do not overwrite either. Worker embedded asset path digests: index.html 5664e30bfd5138a849040c2cad97b2e172f8652ef326e8b8479816b0057faaeb (matches root digest), content.js a43261222e9dec4fd0e8f2bc86100af866bd901d0e21ea4da1c9f6a953843042, data/ui-preview.json 7bf511b325c1c3d73407669abd16c2b2817fb515808dc78e22f8cf61fe4c59dd (latter two differ from root). These are path-declared digests, not independently verified embedded byte hashes. Follow-up decoding/F28 fetch failed UNKNOWN, NOT_RUN. Do not assume root/F30/embedded assets identical.

## Root UI key inventory (all 65, proposed classification, not owner approval)
- Structural navigation/labels (32): ui-00,02,03,04,05,06,07,10,11,12,14,18,23,30,36,38,41,42,43,45,46,47,49,52,54,56,58,60,62,64,68, photo-error. Context-dependent labels and links suppressed when corresponding content unavailable; brand names require confirmed identity. Structural translation still needs approval or explicitly approved fixed-label policy.
- Fact/claim or mixed marketing (16): ui-08,09,15,20,21,24,25,26,27,28,29,39,40,44,66,67. Bind whole copy to actual location/history/product/facilities/marketing or sports/rights dependencies; omit if any missing. ui-08 hero pair atomic. ui-29 and ui-44 sports wording plus SPORTS literal/card must be excluded until confirmed; ordinary events may use separately approved neutral label. ui-40 includes entrance floor assertion; ui-67 map eligibility depends on address permit. ui-20/26/28 conservatively treat marketing as copy approval, not proof of fact.
- QA/provisional copy (12): ui-01,16,22,31,32,33,37,51,55,69,74,menu-active. Not public defaults; remove from public build or replace with approved neutral no-data copy. ui-32/33 do not authorize historical prices/tax or current availability.
- Category headings (4): ui-70,71,72,73. Only with corresponding permitted inventory or explicitly approved neutral navigation.
- Derived rule (1): ui-75 next-day closing/holiday note, depends on approved hours and overnight rule, do not imply resolved holiday policy.
Unkeyed literals: wordmark/sr-only THE CURRAGH, IRISH PUB · NAGOYA, IRISH HOSPITALITY / SAKAE, NAGOYA · SAKAE, Est. 2013, IRISH/PUB, DRINK/PUB/SPORTS, section eyebrows, aria labels, metadata/title/noindex, language options, noscript/error messages, raw English sibling spans. All factual literals including hidden spans must be stripped from public bytes until authorized, not CSS-hidden. QA markers remain private. No new factual values.

## JS dependency inventory
D01 data-field nine distinct IDs: hours,address,notice,holiday,station,seating,payment,admission,groups. apply writes paired spans; validate(pair) accepts raw en or ja fallback. Permit upstream before either language; neutral empty message only when approved. Address fallback must never create map.
D02 apply map.href from d.address.ja (Google Maps query), checks a specific fallback string; replace with explicit permitted address presence. phone-value uses d.phone or dash; omit row if unpermitted. Same address permit for hero strip/access/map.
D03 resolveStoreFields source modes raw/structured/hidden for hours/holiday/seating/admission; structuredText only when explicit structured provenance. Bind atomic source tuple + mode + derivation rule; calendar conflict checks before and after omission. overnightNote/ui-75 follows permitted nextDay and policy.
D04 menu uses category/name/price; moneyJPY and title tax from STRUCT_LOCALES hardcode tax included; tax status needs explicit evidence or neutral omit, no price or category claim if not permitted. Hidden rows not sufficient. menu-active JS key QA only.
D05 events/external links renderExtras: title,date,time range,schedule,description,url; event detail label is dynamic string; bind event row, date/time and link destination, neutral detail label approval. events-nav and headings depend on permitted rows; sports claims separate.
D06 validSpecialHours/renderSpecialHours: date,kind,time/range, current Tokyo date and scheduleLabels; permission and expiry/holiday consistency; no claim of normal hours if unconfirmed exception affects them.
D07 photo slots: approved flag, relative path, alt/credit; image error inserts photo-error key; require rights + exact asset bytes; no unapproved media or stale image. No video element in inspected root template body; Worker video delivery remains separate gate.
D08 renderLanguage: staticUI exact source, dynamicTranslation, Japanese fallback including cloned hero nodes, raw English sibling content, alt translation, numeric/date/time formatting, UI labels/aria. Enforce approved locale scope (O08 unresolved), permit before fallback/translation, remove candidate catalog and raw unauthorized literal bytes. Fixed labels/formatters do not authorize store facts.
D09 loadContent fetches 13 JSON documents; loadTranslations/loadStaticUI separately => 15 requests, Promise.allSettled partial path. Require coherent release manifest generation, fail closed on missing required evidence, optional omission only without misleading outcome. loadStaticUI accepts preview-candidate OR approved-only; public path must accept verified approved-only only.
D10 clearFailedContent clears dynamic data but does not clear factual static HTML; removes photo figures without restoring original safe placeholders, menu-active text may remain. Need deterministic neutral reset and no-JS safe HTML; do not rely on browser as security boundary.
D11 saved locale localStorage curragh-language and selector seven languages; root code differs from F30 scope. No O08 selection inferred.
D12 raw HTML source, direct asset/JSON/HEAD/Range and old release paths: gate server-side before bytes; no stale cache. Actual HTTP/DOM/CDN NOT_RUN.

## CMS row identity audit
R85 legacy guest/event id = SHA(JSON([path, document hash, index])); R99 menu id same tuple; R101 typed rows SHA(JSON([path, sourceHashes[path], type, index])). Existing snapshots omit index from returned rows, keep id/type/value. IDs are revision-scoped, not persistent across document edit/reorder; even unchanged row can receive new id after other row edit. R85 guest prefix, R99 ordinary menu, R101 singleton hours/holiday/notice and typed rows must not be conflated. Reuse existing IDs + exact revision/fixed SHA/type/path/value/context for initial permit; no automatic carry-forward based on name/index/hash alone. New revision invalidates prior evidence unless separately authorized rule with proven unique mapping. Fixed docs use path+field/slot and revision/fixed SHA, not invented CMS row. Unknown/duplicate/ambiguous identity => HOLD. No permanent ID schema change this round.

## Minimal integration scope
1. Resolve exact F28/F30/embedded/root source version gaps first; preserve originals. Complete actual 76-key inventory and approved-only build provenance; no new translation review needed merely for old root.
2. Existing project-r102 validation and CMS snapshot retained; permit adapter after full validation and before public projection/source collection. Atomic group handling for hours/menu/events/rights; do not mutate originals.
3. Existing template build produces safe HTML/JS with fact-bearing static content removed unless permitted, verified approved-only UI catalog, neutral failures, no raw alternate locale. Existing JSON route contract retained; no new facts schema adopted.
4. releaseAPI candidate/configFixed/cache/manifest/CAS and media paths need same permit generation/expiry/independent authority, I3/I4 later. Do not expose owner-only CMS or bypass authentication. No new services or runtime compilers per request.
5. F36 fixture key IDs are not real mappings (e.g. fixture ui-29 intro/ui-44 sport vs real ui-29 sports); explicitly use real keys.

## Status and next
Static inventory completed for root files only; full release-template mapping PARTIAL PASS due version gap. No code changes, no live writes, settings, permissions, new PR, main merge, deletion, publication or manual Actions launch. Actual billing/auto CI unverified. P01-P04, embedded byte decode/F28 full inventory, DOM/HTTP/independent QA, I1 implementation/I2-I5 NOT_RUN. F34 full preservation outstanding. Notion guide reused from F44, skill version argument failure carried forward, no Notion write. Ledger empty at base; 0/456 and sports 0/6 (handoff), O01-O08 unanswered/O08 unselected, G01-G05 HOLD.
Next: R109-F47-I1-PINNED-TEMPLATE-VERSION-RECONCILIATION: recover exact F28/F30 and embedded static bytes, verify digest, reconcile 65/76 keys and source/route differences before isolated implementation.
