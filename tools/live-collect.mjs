// Live aircraft collector for GitHub Actions (no dependencies, Node 18+).
// The public ADS-B APIs send no CORS headers, so the page on GitHub Pages cannot read them directly.
// This script runs inside a scheduled workflow: every EVERY seconds for RUN_SECONDS it reads aircraft around
// Incheon (adsb.lol, then adsb.fi, then OpenSky), adds origin and destination from the adsb.lol route set,
// and force-pushes live.json as a single commit to the `live` branch. The page reads that file.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';

const RUN = +(process.env.RUN_SECONDS || 290), EVERY = +(process.env.EVERY || 30);
const REPO = process.env.REPO, TOKEN = process.env.GH_TOKEN;
const UA = { 'user-agent': 'mini-icn-collector (+https://github.com/' + (REPO || 'SGPP-235/mini-icn') + ')' };
const OS = 'https://opensky-network.org/api/states/all?lamin=37.08&lomin=125.96&lamax=37.84&lomax=126.92';
const SRC = [
  ['adsb.lol', 'https://api.adsb.lol/v2/point/37.46/126.44/40'],
  ['adsb.fi', 'https://opendata.adsb.fi/api/v3/lat/37.46/lon/126.44/dist/40'],
  ['OpenSky', OS],
];
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJSON(u, opt = {}) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(u, { ...opt, headers: { ...UA, ...(opt.headers || {}) }, signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
const num = v => (v == null || v === '' ? undefined : +v);
function norm(j) {
  if (Array.isArray(j.ac) || Array.isArray(j.aircraft)) return (j.ac || j.aircraft).map(a => ({ hex: a.hex, flight: (a.flight || '').trim(), lat: num(a.lat), lon: num(a.lon), alt_baro: a.alt_baro === 'ground' ? 'ground' : num(a.alt_baro ?? a.alt_geom), gs: num(a.gs), track: num(a.track ?? a.true_heading), baro_rate: num(a.baro_rate ?? a.geom_rate), squawk: a.squawk || '', t: a.t || '', r: a.r || '' }));
  if (Array.isArray(j.states)) return j.states.map(a => ({ hex: a[0], flight: (a[1] || '').trim(), lon: a[5], lat: a[6], alt_baro: a[8] ? 'ground' : a[7] != null ? Math.round(a[7] * 3.28084 / 25) * 25 : a[13] != null ? Math.round(a[13] * 3.28084 / 25) * 25 : undefined, gs: (a[9] || 0) * 1.94384, track: a[10], baro_rate: (a[11] || 0) * 196.85, squawk: a[14] || '' }));
  if (j.states === null) return [];
  return null;
}
const RT = new Map();
async function routes(ac) {
  const need = ac.filter(a => a.flight && /^[A-Z]{3}\d/.test(a.flight) && !RT.has(a.flight)).slice(0, 80);
  if (!need.length) return;
  const body = JSON.stringify({ planes: need.map(a => ({ callsign: a.flight, lat: a.lat, lng: a.lon })) });
  let done = false;
  for (const u of ['https://api.adsb.lol/api/0/routeset', 'https://adsb.im/api/0/routeset']) {
    try {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
      const r = await fetch(u, { method: 'POST', headers: { ...UA, 'content-type': 'application/json', accept: 'application/json' }, body, signal: c.signal }).finally(() => clearTimeout(t));
      const txt = await r.text();
      if (!r.ok || !txt.trim()) throw new Error('HTTP ' + r.status + ', ' + txt.length + ' bytes');
      const j = JSON.parse(txt);
      for (const it of Array.isArray(j) ? j : []) { const cs = (it.callsign || '').trim(), code = String(it._airport_codes_iata || it.airport_codes || '').split('-'); RT.set(cs, code.length >= 2 && code[0] !== 'unknown' ? [code[0], code[code.length - 1]] : null); }
      done = true; break;
    } catch (e) { console.log('routes failed', u, String(e.message || e)); }
  }
  if (done) for (const a of need) if (!RT.has(a.flight)) RT.set(a.flight, null);
}
const OUT = '/tmp/live-out';
function publish(data) {
  rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
  writeFileSync(OUT + '/live.json', JSON.stringify(data));
  const g = (...a) => execFileSync('git', a, { cwd: OUT, stdio: ['ignore', 'ignore', 'inherit'] });
  g('init', '-q'); g('checkout', '-q', '-b', 'live'); g('add', 'live.json');
  g('-c', 'user.name=mini-icn collector', '-c', 'user.email=actions@users.noreply.github.com', 'commit', '-q', '-m', 'live snapshot ' + new Date(data.now).toISOString());
  g('push', '-q', '-f', `https://x-access-token:${TOKEN}@github.com/${REPO}.git`, 'live');
}
const end = Date.now() + RUN * 1000;
let ok = 0;
while (Date.now() < end) {
  const t0 = Date.now();
  for (const [name, url] of SRC) {
    try {
      const ac = norm(await getJSON(url)), at = Date.now(); if (!ac) throw new Error('format');
      const list = ac.filter(a => a.lat != null && a.lon != null);
      await routes(list);
      for (const a of list) { const r = RT.get(a.flight); if (r) { a.org = r[0]; a.dst = r[1]; } }
      publish({ now: at, src: name, n: list.length, ac: list });
      ok++; console.log(new Date().toISOString(), name, list.length, 'aircraft');
      break;
    } catch (e) { console.log(name, 'failed:', String(e.message || e)); }
  }
  const wait = EVERY * 1000 - (Date.now() - t0);
  if (Date.now() + wait >= end) break;
  await sleep(Math.max(1000, wait));
}
if (!ok) { console.log('no source answered'); process.exitCode = 1; }
