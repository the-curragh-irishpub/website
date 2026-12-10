"""R61: offline full-page regression of the two exact R61 snapshots.
Usage: python qa/r61/test_site.py /NEW/OUTPUT/DIRECTORY
Requires an authenticated checkout (all snapshot files present) and local
Playwright + Chromium. No network, deployment, credentials or CMS writes.
"""
import hashlib, json, os, sys
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[2]
out = Path(sys.argv[1]).resolve()
if out == root or root in out.parents or out.exists():
    raise SystemExit("Choose a NEW output directory outside repository")
manifest = json.loads((Path(__file__).parent / "manifest.json").read_text())["siteFiles"]
payloads = {}
for mode, files in manifest.items():
    base = root / "qa/r61" / mode
    actual = {str(p.relative_to(base)) for p in base.rglob("*") if p.is_file()}
    assert actual == set(files), (mode, "unexpected file set")
    for name, sha in files.items():
        p = base / name
        assert not p.is_symlink() and p.resolve() == p
        data = p.read_bytes()
        assert hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest() == sha, name
        payloads[f"/{mode}/{name}"] = data
out.mkdir()
widths = [320, 360, 390, 520, 768, 1024, 1440]
langs = ["ja", "en", "zh-Hans", "ko", "pt", "fr", "de"]
report = {"scope":"actual R61 snapshots, offline routed HTTP, real Chromium", "cases":[], "errors":[], "blockedRequests":[]}
def route(r):
    u = urlsplit(r.request.url)
    data = payloads.get(u.path) if u.scheme == "http" and u.netloc == "curragh.test" else None
    if data is None:
        report["blockedRequests"].append(r.request.url)
        r.abort()
        return
    mime = "text/html; charset=utf-8" if u.path.endswith(".html") else "text/javascript; charset=utf-8" if u.path.endswith(".js") else "application/json; charset=utf-8" if u.path.endswith(".json") else "application/octet-stream"
    r.fulfill(status=200, body=data, content_type=mime)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"), headless=True)
    report["browser"] = b.version
    for mode in manifest:
        ctx = b.new_context(service_workers="block")
        ctx.route("**/*", route)
        page = ctx.new_page()
        page.on("pageerror", lambda e: report["errors"].append(str(e)))
        page.goto(f"http://curragh.test/{mode}/index.html")
        page.wait_for_function("document.documentElement.dataset.contentStatus !== undefined")
        for width in widths:
            page.set_viewport_size({"width":width,"height":900})
            for lang in langs:
                page.locator("#language").select_option(lang)
                checks = page.evaluate("""({lang,mode})=>{
                  const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
                  const selected=document.querySelector('#language');
                  const nav=[...document.querySelectorAll('nav.links a')].filter(visible);
                  const menu=[...document.querySelectorAll('.menu-list li')];
                  const hero=document.querySelector('h1');
                  const active=[...hero.querySelectorAll('span[data-lang]')].filter(visible);
                  return {loaded:document.documentElement.dataset.contentStatus==='loaded',
                    language:document.documentElement.lang===lang&&selected.value===lang,
                    overflow:document.documentElement.scrollWidth<=innerWidth+1,
                    selector:visible(selected)&&selected.getBoundingClientRect().width>=120&&selected.getBoundingClientRect().height>=44,
                    navTargets:nav.every(a=>a.getBoundingClientRect().height>=44&&a.getBoundingClientRect().left>=-1&&a.getBoundingClientRect().right<=innerWidth+1),
                    menu57:menu.length===57&&menu.every(e=>visible(e)),
                    categories:JSON.stringify([...document.querySelectorAll('.menu-preview article[data-category]')].map(e=>[e.dataset.category,e.querySelectorAll('.menu-list li').length]))===JSON.stringify([['beer',9],['whiskey',11],['cocktails',14],['soft',6],['food',17]]),
                    overnight:visible(document.querySelector('#overnight-note'))&&visible(document.querySelector('#hours-note')),
                    dynamicFallback:menu.every(e=>[...e.querySelectorAll('span[data-lang]')].filter(visible).length===1),
                    hero:active.length===1&&active[0].querySelector('em')!==null,
                    fallbackNote:lang==='ja'?!visible(document.querySelector('#translation-note')):visible(document.querySelector('#translation-note')),
                    event:visible(document.querySelector('#events'))&&document.querySelectorAll('.event-card').length===1,
                    link:visible(document.querySelector('#external-links'))&&document.querySelectorAll('.link-card').length===1,
                    noPhotos:document.querySelectorAll('.asset-slots img').length===0,
                    noSpecial:!visible(document.querySelector('#special-hours')),
                    noindex:document.querySelector('meta[name=robots]').content.includes('noindex'),
                    provenance:[...document.querySelectorAll('[data-field][data-structured]')].every(e=>['hours','holiday','seating','admission'].includes(e.dataset.field)),
                    contact:visible(document.querySelector('#map-link'))&&document.querySelector('#phone-value').textContent.trim()!=='—',
                    noFailure:!visible(document.querySelector('#content-failure')),
                    prices:menu.every(e=>{const p=e.querySelector('[data-price-jpy]');return !!p&&visible(p)&&!!p.textContent.trim()})};
                }""", {"mode":mode,"lang":lang})
                report["cases"].append({"mode":mode,"width":width,"language":lang,"checks":checks})
                if not all(checks.values()):
                    page.screenshot(path=str(out / f"failure-{mode}-{width}-{lang}.png"), full_page=True)
        ctx.close()
    b.close()
report["passedCases"] = sum(all(c["checks"].values()) for c in report["cases"])
report["totalCases"] = len(report["cases"])
(out / "site-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2)+"\n")
print(f'{report["passedCases"]}/{report["totalCases"]} cases; report: {out}')
if report["passedCases"] != report["totalCases"] or report["errors"] or report["blockedRequests"]:
    raise SystemExit(1)
