# THE CURRAGH · R30-R08 independent QA

起業計画 · 2026-12-16 JST · Private candidate only

Integrity PASS. Synthetic replay qualified MATCH. P04 incomplete. I0 HOLD. No integration or release.

Independent QA applies only to this review. Original NOT_RUN remains historical. No production conversation used. Prior records verified as bytes, not their underlying operational assertions.

## Integrity

GitHub private repository, fixed revisions. All six R08 source triples and the encoded blob match. Strict Base64 plus one LF. Four payloads match both lists, five ZIP members including the manifest itself. No independent manifest self-hash in the record. CRC and current retrieval corroborate integrity. Historical transfer, original replay and original runtime cannot be witnessed retrospectively. R08 itself has a measured hash with Git blob validation, no prior SHA-256 supplied. Assessment aligns on base, date, version, gates, HOLD and unsent draft. It omits P01 and P05, supplies no live proof and has no independent member list.

## Probe

14/14 synthetic expected outcomes matched in two runs. Eleven bounded assertions and three known limitations. Zero operational boundaries cleared. Identical local stdout across runs, semantic reproduction of every check and count. Archived stdout differs only in Python 3.13.5 to 3.12.16 and SQLite 3.46.1 to 3.55.0. Archived cryptography 46.0.4 is a record claim. Local version 50.0.0. No false equality flags. Exit 0 counts expected unsafe outcomes too. Fixed inputs and sequential execution do not establish scheduling determinism.

Two fresh temporary directories, isolated Python mode, stripped environment, no network code. Reproduce using verify.py with the UTF-8 inputs below. Use the exact blob for ledger. Run python verify.py without optimization. Compare checks separately from runtime metadata.

### TB01 · independent current authority · HOLD

1–4 accept fixture, reject nonce mismatch, changed bytes and None. 5 accepts freshly signed stale epoch when minimum drops. Real Ed25519, public fixture seed, same signer and verifier process. No digest-to-delivery comparison, nonce consumption or actual outage. F41 modeled floor, F42 common account and mutable refs. A fixed commit proves content only.

**To lift** Identify an existing current source and independent issuer. Supply sanitized issuance, revocation, read and restore rights, locator, authenticated nonce-bound reads of epoch/digest/tombstones and evidence of replay and outage denial outside joint recovery.

**Risk** An old approval can be signed again or replayed after rollback.

### TB02 · persistent generation floor · HOLD

6, 7, 11 reopen one local SQLite row, compare epoch 1 with 2 and fail read-only open after rename. Any OperationalError satisfies the exception test. No real pair restored. R25/R28 describe local persistence and joint rollback limits.

**To lift** Show separately recoverable durable checkpoint, monotonic compare-and-swap, equal-epoch digest conflict rejection and persistent tombstones. Demonstrate missing-state stop, externally reconciled recovery, dual restore, split writes and crash tests under separate authorization.

**Risk** Joint rollback or conflicting writes could reinstate withdrawn content.

### TB03 · trusted time · HOLD

8–9 compare constants below and at 1001. 10 accepts 999999. Clock supplied by caller, equality in auth is not freshness. No advancement or reboot evidence. R28 also reports caller-time limits.

**To lift** Identify authenticated clock, bound age and uncertainty, show advancing lower bound outside restore scope and tests for restart, rollback, unavailable time and future skew.

**Risk** Expired information could appear current or valid service could stop prematurely.

### TB04 · revocation and delivery boundary · HOLD

12 and 14 deny commitments after revoke. 13 preserves already returned fixture bytes. A lock in one thread gives two scripted orders. No transport, authenticated final read or durable cancellation. R28 reports local byte checks and outstanding race.

**To lift** Approve the exact ordering of response commitment and cancellation, including in-flight limits. Show durable tombstones, fresh final immutable byte verification, concurrent interleavings and post-confirmation denial on Worker/D1, GET, direct assets, HEAD, Range, CDN/cache and stale fallback paths without grace.

**Risk** New deliveries could escape after cancellation. Already delivered copies cannot be recalled.

## Master draft review

**Status** Unsent, unfilled draft only. The role options allow refusal or consultation. No owner response, master consent, fact approval, authority provisioning or release follows. R05 is policy only. F43 and R29 separately require technical independence even after role consent.

**Parties and scope** Master reviews facts, publication eligibility and withdrawal per item. Translation and photo rights may be held. Identify shop, authorized representative, named operator and deputy, delegation limits and conflict handling. Define or remove the exception for routine changes under agreed rules. No such rules are attached. Bind any reuse to approved values, context, channels, language, media rights, revision and expiry. Otherwise require fresh review.

**Data and privacy** Draft names private GitHub, version, time, choices and withdrawal, existing access and minimal personal data. Specify repository, custodian, reader roles, minimum identity evidence, retention and history/backups, correction and withdrawal effects. Exclude credentials, keys, customer details and unnecessary personal data from replies and logs. Separate permission to keep the audit record from permission to publish.

**Cost and permissions** No GitHub work, passwords, keys, administration, restoration, billing setup or routine technical release requested. Make explicit that no spending, paid features, contract, new access, deployment, disclosure, deletion, rights transfer or irreversible operation is authorized. No guarantee of zero cost follows.

**Duration and withdrawal** No start, expiry, renewal or revalidation terms. Distinguish withdrawal of the role from withdrawal of a specific fact or asset. Define authenticated contact, backup, emergency stop, acknowledgement, effective boundary, pending suspension, receipt and escalation before assent. No promised latency. Saved copies, caches and audit history need separate treatment.

**Delivery and capture** Blank date and choices do not bind respondent or version. Specify private delivery and return channel, identity check, dated pack ID/hash, explicit choice, timestamp and zone, conditions, operator receipt and copy for master. Silence, edits and conditional replies grant nothing. Keep O01–O08, individual approvals and site launch separate. Future-tense CMS controls are unverified.

## Other gates

**P01** R02 relays Free plan identity only. PASS must be limited to reported identity. No raw screenshot or independent current contract, billing period and additional charge verification.

**P02** Partial reported headroom and R06 workers.dev topology only. No zone route reported does not prove stop behavior. Require current account-wide aligned usage, reset, CPU, paid inventory, exceptions and effective cost limits.

**P03** R07 names the correct organization. Four zero budgets and Usage blocked are relayed, no raw captures. 100% of a zero cap does not prove exhaustion. 2000 included minutes and 500 MB are not remaining balances. R05 stop belongs to another account. Verify actual period, remaining minutes/storage, detailed stop, applicability and exceptions. Exclude AI credits. Tool-name discovery proves no billing condition.

**P04 and P05** Role consent absent. Technical P04 unsatisfied. P05 still waiting for explicit versioned decision and cancellation scope. A remains conditional. No automatic B.

**I0** HOLD under F43. Contract, residual quota, cost stop, independent fresh read and restoration evidence incomplete. No new validation of deployed code, schema, Access or same-version C01–C12.

**Related** IQ01–03 PARTIAL and G01–05 HOLD carried only. R16 IG01–05 remain HOLD for composed 371 replay, signing/currentness, restore/races, live HTTP and costs respectively. No prior suite re-certified.

**Ledger** Direct blob verified with zero items. No approvals evidenced there. 0/456, sports 0/6 and O01–O08 unanswered are historical reports. Denominators, current binding and answers were not independently inventoried.

## Not run

- Master contact, delivery, consent or approval capture
- Live authority, clock, restore, concurrency, cancellation, Worker/D1, HTTP and cache
- Billing, quota enforcement, Actions launch, dashboard or raw screenshot verification
- Full regression, prior probe suites, release, ledger modifications, Notion sync

## Evidence index

GitHub repository the-curragh-irishpub/website. Each ref below is a commit. The ledger has only a blob locator.

**arc** qa/r109/f55-r02-r30-r08-evidence.zip.b64 @ bfaea588012f29d6a37e5f005b96b71c72f6ae08  
Blob 0b23976e39f391bee5f983042c2fcba9bb45dc75  
7269 bytes · SHA-256 35e81661b31a34a7f1247fcd194a5bb04995b9fdbc335ac0eb9cb2376a0d8d47

**f40** qa/r109/f40-persistent-epoch-authority-receipt.json @ f971aff148026a74f7b2424979a1e9aed5d33e45  
Blob acdf049508bf76767d7af9cc1c185cefd21b5e49  
13476 bytes · SHA-256 abf0d8dfe13f65be0b8eac38f85a9e2dacf9985cb35639db9060fec370fc34b5

**f41** qa/r109/f41-persistent-epoch-independent-qa.json @ 798edb49c5504a603639071ae6cac2da42fa8465  
Blob f02cd80d3bbb69df2f9e8d66d74bde023dd93720  
6269 bytes · SHA-256 c8fa1a7f57965d9cb6b2aa99263c2671f341cf5727428feeb479b8bd22405d9c

**f42** qa/r109/f42-minimum-independent-anchor-feasibility.md @ 798edb49c5504a603639071ae6cac2da42fa8465  
Blob 107d5c248498d32cfa456efcfcff161762004aea  
27567 bytes · SHA-256 fb5514902c4b881257a75d59e78c332b886d2ecbb594105e74a2f5d802c71fed

**f43** qa/r109/f43-minimum-release-boundary-decision.md @ 798edb49c5504a603639071ae6cac2da42fa8465  
Blob 05fa99a3da9908182263c6d8bcb1ee13e7c76104  
34533 bytes · SHA-256 3a30739050f7c1fec7f3973ce3513c49eb93fade5b17c7bc438c95739dc8d2ef

**ledger** ledger @ blob only  
Blob 189020e18bc9acace96439ae7cb707449522be03  
34 bytes · SHA-256 da6fa0fb6dc64a3faf1f81f830b8696ccf02b9c654135111429090fa240870f8

**r16** qa/r109/f55-r02-r16-pre-integration-gate-inventory.json @ f971aff148026a74f7b2424979a1e9aed5d33e45  
Blob bb8c03055b6ccb99c854eb445825a9f3b41b6999  
2077 bytes · SHA-256 39df680116068b95a21530139bebcb53fb62273bf9607eed1bc653faba09a27a

**r2** qa/r109/f55-r02-r30-r02-authority-evidence-reassessment.json @ 2d49f9343ca8047881f3c7b94fbae5ee0a0220aa  
Blob 90abe0ec15ab56078f36b9844dc72307da394a3f  
4734 bytes · SHA-256 203309c248a6fb956282724f962a89216f70d1f3055efd00baf1ac6ecc16300e

**r25** qa/r109/f55-r02-r25-persistent-delivery-receipt.json @ f971aff148026a74f7b2424979a1e9aed5d33e45  
Blob 030811ae5d178c0aee9bf522ed03d173360833aa  
3007 bytes · SHA-256 7d184ce18dc7dff3b54126f53df09e4fe28ad1df06a9fbb31bee25b112cc67ae

**r28** qa/r109/f55-r02-r28-independent-byte-identity-closeout-qa.json @ 798edb49c5504a603639071ae6cac2da42fa8465  
Blob 947e603b154e45a9aab17defc6869f8db7c513ba  
5122 bytes · SHA-256 9798769480a01e8f34d2c0ee6bf9bc8e5dbee35728041f942eee288a04f16997

**r29** qa/r109/f55-r02-r29-independent-authority-trust-boundary-plan.json @ 798edb49c5504a603639071ae6cac2da42fa8465  
Blob f31102a919ff57249d9a7a2a33a30333a70073de  
6205 bytes · SHA-256 cabd433f34581476d10f9d2b10d6532eda25e33c46b47af88a14cd7603666372

**r3** qa/r109/f55-r02-r30-r03-remaining-i0-evidence-intake.json @ b41a43413f44f84a1c843f6f99900e8563b7aa0d  
Blob f10b98cdcd28cd32b6a775ff62efc3e22789d8f4  
4439 bytes · SHA-256 f5642105c03c3f0950da85a3d808078a33cb9d2cccfe19db9c9351e5e54badcb

**r30** qa/r109/f55-r02-r30-existing-authority-evidence-intake.json @ 965ed41f35dcc2958afcfefd6dea4f5c20231ee6  
Blob 49d8f4d0a0243e748dbfe6dadfe1790c61dfe925  
7043 bytes · SHA-256 89301778c989b38a160d850c92ab74eaf1c32fec2bb31f5462e776988ad51cc6

**r4** qa/r109/f55-r02-r30-r04-remaining-i0-evidence-intake.json @ 40581849ca350881d4c61738a1122ddafb6e43b6  
Blob 61dbf7e3bee3f2731ce8ffe8df2e7eeb578726a5  
4977 bytes · SHA-256 18bd139fa4ee3187a11c5cd425a59ee531a36391cb9e708f6f136c903dfb1386

**r5** qa/r109/f55-r02-r30-r05-remaining-i0-evidence-intake.json @ 62b99d4c788ce44dd944863547e0d15799ce53d7  
Blob 4b87df37f0e40d5c71375a59df13c7f3068ab3a6  
6016 bytes · SHA-256 e43372e268ba33dbd9bdf1e3df9b2a3faba7283f0d7e886007c1b58037ec34b7

**r6** qa/r109/f55-r02-r30-r06-target-scope-and-authority-evidence-intake.json @ 8543fcda0c2650d5bbd60039b2db13da53b657e0  
Blob d8c1e04a4da38cc4941ed866e61f6651692dd3a9  
4212 bytes · SHA-256 bbad9d5a468081d05aa012669ca076140e34546084b245c5b76a48addd2e6fba

**r7** qa/r109/f55-r02-r30-r07-remaining-cost-scope-and-trust-evidence-intake.json @ 798edb49c5504a603639071ae6cac2da42fa8465  
Blob b4794df717f1b4d401ee3c46009a9162a61d13d3  
5933 bytes · SHA-256 f6f1e636a07a7788460b1d274d703da1e0c54126ccb6b3b9877b7757db8b6aad

**r8** qa/r109/f55-r02-r30-r08-trust-boundary-and-remaining-cost-evidence-intake.json @ 0e4923c85c6d6dfd2f91afed74bcf30d31135b2d  
Blob d80f96bf5a2478c983f94490057de31c98a867b5  
4567 bytes · SHA-256 d43318868c301de7914eb6b2fcc7c2dd940d8af01cad0b87ef6796b9696f1725

**Decoded arc** 5451 bytes · SHA-256 755ec513c7975ed01f5ad1fd8ca12fe645e82cd4b098c45d9884c9c6293cfb03 

**master-consent.md** 2542 bytes · SHA-256 5235ed75af5ead03589dce2b7c1902637a55be950be071f01b93d4c1d2c244ac 1517cce4

**probe.py** 3667 bytes · SHA-256 bd8ddc97f239792a33b82d31baf31da8e0ddb9c929bc10bc840485ca2b953c08 057e2858

**report.json** 2443 bytes · SHA-256 8b5e26cda6a954b5b7f09e3daaad1ab830929d58ef9df7282657e8a3ba4d57ec 82f37414

**assessment.json** 2498 bytes · SHA-256 6dc1c66e9d79e224676c248b98e14d1cebaeeddccda1035046ec2f94a9f92202 8dedf0ed

**manifest.json** 506 bytes · SHA-256 ebf9d7a772639313393cdc39bfb525e248acaf9e1b41c86ad47e468fa5977f88 18ab80c1
