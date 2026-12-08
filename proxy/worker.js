// Small CORS proxy for mini ICN (Cloudflare Workers, free plan).
// The ADS-B APIs used by the page do not send CORS headers, so a browser page on another site cannot read them directly.
// Deploy this worker, then open the page as  index.html?api=https://<your-worker>.workers.dev
// It forwards only the two paths the page needs, to api.adsb.lol, and caches positions for 5 seconds.
const UP = 'https://api.adsb.lol';
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type' };
export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    const point = /^\/v2\/point\/-?\d+(\.\d+)?\/-?\d+(\.\d+)?\/\d+$/.test(url.pathname);
    const routes = url.pathname === '/api/0/routeset' && req.method === 'POST';
    if (!point && !routes) return new Response('not found', { status: 404, headers: CORS });
    const cache = caches.default, key = new Request(UP + url.pathname);
    if (point) { const hit = await cache.match(key); if (hit) return withCors(hit); }
    const r = await fetch(UP + url.pathname, { method: req.method, headers: { 'content-type': 'application/json', 'user-agent': 'mini-icn-proxy' }, body: routes ? await req.text() : undefined });
    const out = new Response(r.body, { status: r.status, headers: { 'content-type': 'application/json', 'cache-control': 'max-age=5' } });
    if (point && r.ok) ctx.waitUntil(cache.put(key, out.clone()));
    return withCors(out);
  }
};
function withCors(r) { const h = new Headers(r.headers); for (const [k, v] of Object.entries(CORS)) h.set(k, v); return new Response(r.body, { status: r.status, headers: h }); }
