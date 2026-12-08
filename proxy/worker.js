// Small CORS proxy for mini ICN (Cloudflare Workers, free plan).
// The ADS-B APIs used by the page do not send CORS headers, so a page on another site cannot read them directly.
// This worker forwards only the two paths the page needs, adds a CORS header and caches positions for 5 seconds.
// Positions come from api.adsb.lol, or from api.airplanes.live when adsb.lol fails. Routes come from adsb.lol.
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type' };
const POS = ['https://api.adsb.lol', 'https://api.airplanes.live'];
export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    if (url.pathname === '/' ) return new Response('mini ICN proxy is running', { headers: CORS });
    const point = /^\/v2\/point\/-?\d+(\.\d+)?\/-?\d+(\.\d+)?\/\d+$/.test(url.pathname);
    const routes = url.pathname === '/api/0/routeset' && req.method === 'POST';
    if (!point && !routes) return new Response('not found', { status: 404, headers: CORS });
    const ua = { 'content-type': 'application/json', 'user-agent': 'mini-icn-proxy (+https://github.com/SGPP-235/mini-icn)' };
    if (routes) {
      const r = await fetch('https://api.adsb.lol/api/0/routeset', { method: 'POST', headers: ua, body: await req.text() });
      return withCors(new Response(r.body, { status: r.status, headers: { 'content-type': 'application/json' } }));
    }
    const cache = caches.default, key = new Request('https://cache.mini-icn' + url.pathname);
    const hit = await cache.match(key); if (hit) return withCors(hit);
    let last = null;
    for (const base of POS) {
      try {
        const r = await fetch(base + url.pathname, { headers: ua, cf: { cacheTtl: 0 } });
        if (!r.ok) { last = r.status; continue; }
        const out = new Response(await r.text(), { headers: { 'content-type': 'application/json', 'cache-control': 'max-age=5' } });
        ctx.waitUntil(cache.put(key, out.clone()));
        return withCors(out);
      } catch (e) { last = String(e); }
    }
    return new Response(JSON.stringify({ error: 'upstream failed', last }), { status: 502, headers: { ...CORS, 'content-type': 'application/json' } });
  }
};
function withCors(r) { const h = new Headers(r.headers); for (const [k, v] of Object.entries(CORS)) h.set(k, v); return new Response(r.body, { status: r.status, headers: h }); }
