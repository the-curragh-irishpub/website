// THE CURRAGH 管理画面 Worker
// - Cloudflare Access（メール One-time PIN / Google）がこのWorker全体の前段で認証する
// - GET  /            : 管理画面（公開サイトの admin.html をそのまま配信）
// - GET  /api/menu    : 公開メニューJSON（公開サイトが読む。CORS許可）
// - PUT  /api/menu    : 保存（Access認証済み＋許可メールのみ。KVへ保存）
// 保存用キーやGitHubトークンは一切使わない。
const MENU_KEY = 'menu';
const SEED_URL = 'https://the-curragh-irishpub.github.io/website/data/menu.json';
const ADMIN_HTML_URL = 'https://the-curragh-irishpub.github.io/website/admin.html';
const CORS = {
  'Access-Control-Allow-Origin': 'https://the-curragh-irishpub.github.io',
  'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS, ...extra },
  });
}

async function loadMenu(env) {
  const stored = await env.MENU_KV.get(MENU_KEY);
  if (stored) return JSON.parse(stored);
  // 初回は公開サイトの現在のメニューを初期値にする
  const r = await fetch(SEED_URL, { cf: { cacheTtl: 0 } });
  if (!r.ok) throw new Error('seed fetch failed: ' + r.status);
  const seed = await r.json();
  await env.MENU_KV.put(MENU_KEY, JSON.stringify(seed));
  return seed;
}

function allowed(env, request) {
  // Access が付与する認証済みメール。未設定の許可リストでは誰も保存できない（fail-closed）
  const email = (request.headers.get('Cf-Access-Authenticated-User-Email') || '').toLowerCase();
  const list = (env.ALLOWED_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  return email && list.includes(email);
}

function validMenu(d) {
  return d && Array.isArray(d.categories) && d.categories.length > 0 &&
    d.categories.every(c => c && typeof c.id === 'string' && Array.isArray(c.items) &&
      c.items.every(x => x && typeof x.name === 'string' && x.name.trim() &&
        Number.isFinite(Number(x.price)) && Number(x.price) >= 0));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });

    if (url.pathname === '/api/menu' && request.method === 'GET') {
      try {
        return json(await loadMenu(env), 200, { 'Cache-Control': 'no-store' });
      } catch (e) {
        return json({ error: 'menu unavailable' }, 502);
      }
    }

    if (url.pathname === '/api/menu' && request.method === 'PUT') {
      if (!allowed(env, request)) return json({ error: 'forbidden' }, 403);
      let data;
      try { data = await request.json(); } catch { return json({ error: 'bad json' }, 400); }
      if (!validMenu(data)) return json({ error: 'invalid menu' }, 400);
      data.updatedAt = new Date().toISOString();
      await env.MENU_KV.put(MENU_KEY, JSON.stringify(data));
      return json({ ok: true, updatedAt: data.updatedAt });
    }

    if (url.pathname === '/' || url.pathname === '/admin.html') {
      // Access 認証済みの人だけがここへ到達する
      const r = await fetch(ADMIN_HTML_URL, { cf: { cacheTtl: 60 } });
      if (!r.ok) return new Response('管理画面を取得できませんでした', { status: 502 });
      return new Response(await r.text(), {
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }

    return new Response('Not found', { status: 404 });
  },
};
