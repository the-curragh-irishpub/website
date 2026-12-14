# CURRAGH R107 / isolated static-asset split and warm preparation optimization

Parent: R106 `256131f209e49c93605de05c8985d1349fb29c93` (no production or Cloudflare mutation).

## Design
- At build time compile approved static UI, rewrite the existing photo reference to a relative path, validate the exact approved photo inventory, and separate HTML/JS/static UI/photo bytes from dynamic JSON. An optional QA video requires a matching relative HTML source, explicit approval, exact SHA-256 and byte length, and MP4 signature. Only synthetic video and photos are used here; no real store media approval is implied.
- Content-addressed internal asset keys `/__r107_static/<sha256>/<logical-path>` are available only to the trusted binding. The QA gateway still verifies the owner JWT on every request. No internal asset path is served directly by the gateway. A future Cloudflare deployment MUST use a version-pinned `QA_ASSETS` binding, `run_worker_first=true` for ALL paths, no fallback/automatic HTML redirects (`html_handling=none`, `not_found_handling=none`), no preview URL, and the same owner-only Access policy. Verify those settings and direct-path rejection before enabling the URL. Never use the static asset router to bypass authorization.
- One D1 row holds only projected JSON and a combined hash manifest. The committed revision, active pointer and pinned build hash govern availability; a save invalidates the previous release. No old-history deletion. Missing static binding blocks preparation. Static file bytes are checked for length and SHA before being returned; mismatch fails closed. Video supports single byte range, suffix range, invalid-range rejection and HEAD; QA implementation reads and hashes the whole file, including on ranges. This is conservative, not a claim of free-tier video scalability. Cloudflare static asset responses may lack content-length or perform normalization: actual runtime must be checked; do not relax integrity on failure.
- Cache a single prepared candidate per exact database object, pinned build, revision and committed document string. Each preparation checks the current head and pointer; activation uses authoritative CAS. Cached bytes do not convey any authorization. Compare warm and forced-candidate-cache-miss results separately.

## Reproduce (isolated local only)
Node 22.16.0, Python 3 with Playwright, Chromium; all fixtures fictional. From the repository `tools/r99` (or extracted ZIP root):

```sh
# Fresh output paths only. Generate the synthetic clip if not included:
# ffmpeg -f lavfi -i testsrc2=size=320x180:rate=24 -t 1 -c:v libx264 -pix_fmt yuv420p -movflags +faststart fixtures/qa.mp4
# Then add an ISO-BMFF free box to reach exactly 1048576 bytes, or use the archived exact clip.
node make-r107-fixtures.cjs
node build-r107.cjs static-a/pinned.json worker-r107.mjs
node build-r107.cjs static-alt/pinned.json worker-r107-alt.mjs
node build-r107.cjs static-video/pinned.json worker-r107-video.mjs
node test-r107.mjs
node test-r107-build.cjs
node build-r105.cjs fixture-r105.json worker-r105.mjs
node build-r105.cjs fixture-r105-alt.json worker-r105-alt.mjs
node test-r107-budget-baseline.mjs
node test-r107-budget-new.mjs
node test-r107-budget-cold.mjs
python test-r107-video-browser.py
```
In this ZIP generated bundles and static directories are already present: run tests directly or build in a fresh directory. Preserve the included evidence; run tests in a copy rather than overwriting archived reports. The gateway fragment is intentionally not a standalone module; bundled ESM syntax and integrated tests passed. Standalone `node --check gateway-r107.mjs` failed because `P` comes from the bundler; retained as a test-invocation failure, not a runtime success claim.

Canonical visitor source fixture is pinned on GitHub at `tools/r99/fixture-r106-canonical.json`; `prepare-canonical-r107.cjs` checks the four actual Git blob IDs and prepares a separate generation. Canonical bytes were not available in this local runtime; this script was syntax-checked only, not run. Full canonical browser integration remains blocked; R107 Chromium test is decoding the exact synthetic served video bytes via data URI, not native HTTP/range playback.

## Limits / deployment gate
Cloudflare official docs: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ ; https://developers.cloudflare.com/workers/static-assets/binding/ ; https://developers.cloudflare.com/workers/platform/limits/ . Static files max 25 MiB, free static asset requests differ from Worker-routed requests. Authenticated Worker-routed requests count against quota. No actual Worker CPU, static asset binding, real video, billing entitlement, Access or Muse run. Account free-plan read was HTTP 403 in R106; no new live resource creation or upgrade. Existing R96, all history, main, existing preview, and permissions unchanged. R104 anomaly acknowledgment and actual import remain separately gated. The current prototype stops previews after save; production availability policy still needs a deliberate decision. R108: authorized checkout canonical DOM, isolated Cloudflare Free runtime and binding proof after explicit approval; range CPU improvement (chunked verified assets or different approved architecture), real media approval separate.
