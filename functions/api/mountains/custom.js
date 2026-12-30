/* POST /api/mountains/custom
   Custom peak generator (spec 7C extension). Three steps, each a separate call so the browser can show progress:
   { step:'identify', name, country, region? }  -> verified facts, common route, milestones, licensed reference photos (Wikimedia Commons)
   { step:'paint', ref:{ url } | upload: dataURL, facts }           -> AI illustration in the house style, painted from the reference photo (base64 PNG)
   { step:'route', image: dataURL, facts }        -> route polyline and summit placed on the finished art (normalized 0..1)
   The OpenAI key never reaches the browser. Generation spends on the owner's key, so every step is origin-checked and rate-limited. */
import { paintPrompt } from '../../_lib/mountain-style.js';

const JSON_HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
/* A 5xx from a Pages Function can be replaced by Cloudflare's own HTML error page, which hid every reason. Our own errors go out as 200 with ok:false and the code in the body. */
const json = (obj, status = 200) => status >= 500 ? new Response(JSON.stringify({ ok: false, ...obj, httpStatus: status }), { status: 200, headers: JSON_HEADERS }) : new Response(JSON.stringify(obj), { status, headers: JSON_HEADERS });
const TEXT_MODEL = 'gpt-4.1-mini', VISION_MODEL = 'gpt-4.1', IMAGE_MODEL = 'gpt-image-1';

/* Best-effort limits kept in the isolate's memory (no storage binding in the prototype). The browser also caps itself, and the OpenAI project spend cap is the hard stop.
   env.MOUNTAIN_GEN_DISABLED=1 switches paint off without a deploy of code; env.MOUNTAIN_GEN_DAILY and MOUNTAIN_GEN_PER_IP override the numbers. */
const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now(), arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(key, arr);
  if (hits.size > 4000) hits.clear();
  return arr.length > max;
}
function originAllowed(request, env) {
  const origin = request.headers.get('Origin'); if (!origin) return false;
  let host; try { host = new URL(origin).host; } catch (e) { return false; }
  const extra = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim().replace(/^https?:\/\//, '')).filter(Boolean);
  return host === new URL(request.url).host || host === 'adam-michaelson.com' || host === 'www.adam-michaelson.com' || /\.adam-michaelson-site\.pages\.dev$/.test(host) || extra.includes(host);
}
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const US_CA = /^(us|usa|united states( of america)?|canada)$/i;

async function chat(env, model, messages, max = 900) {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST', headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, temperature: 0.2, max_tokens: max, response_format: { type: 'json_object' }, messages })
  });
  if (!r.ok) throw new Error('upstream_' + r.status);
  const j = await r.json();
  return JSON.parse(String(j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '{}'));
}

/* ---------- step 1: identify ---------- */
/* Wikimedia asks automated clients for a descriptive User-Agent with a way to reach the operator, and throttles anonymous shared IPs (HTTP 429) hard. */
const UA = { 'User-Agent': 'MountainPickerPrototype/1.0 (mountain picker prototype)', 'Api-User-Agent': 'MountainPickerPrototype/1.0' };
const LICENSE_OK = /^(cc[ -]?by|cc0|cc[ -]?zero|public domain|pd\b|pdm|attribution|free art|gfdl)/i;
const BAD_TITLE = /\b(map|maps|diagram|logo|satellite|poster|painting|drawing|chart|flag|coat of arms|icon|stamp|postcard|panorama stitch|temple|church|cathedral|chapel|mosque|monastery|hotel|resort|building|house|museum|statue|monument|bridge|airport|station|stadium|university|campus|skyline|downtown|street|road sign|lake house|cabin|restaurant|interior|sign|signs|plaque|memorial|scouts?|troop|group|portrait|people|crowd|family|selfie|black and white|b&w|bw|vintage|historic)\b|\b(18\d\d|19[0-8]\d)\b/i;
const lic = (meta) => clean(meta.LicenseShortName && meta.LicenseShortName.value, 40);
const authorOf = (meta) => {
  let a = String((meta.Artist && meta.Artist.value) || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
  a = a.replace(/no machine[- ]readable author provided\.?/ig, '').replace(/\b(assumed|own work|unknown author|see page for author|author unknown)\b\.?/ig, '').replace(/\(?\s*based on copyright claim[^)]*\)?/ig, '').replace(/\(talk\)/ig, '').replace(/[\s,;:.\-–]+$/g, '').replace(/\s+/g, ' ').trim();
  a = clean(a, 60);
  return a.length >= 3 ? a : 'Wikimedia Commons contributors';
};
function accept(p, nameTokens, why, placeTokens) {
  const ii = p.imageinfo && p.imageinfo[0]; if (!ii) { why.noinfo++; return null; }
  if (!/^image\/jpe?g$/.test(ii.mime || '')) { why.mime++; return null; }
  const meta = ii.extmetadata || {}, l = lic(meta), title = String(p.title || '').replace(/^File:/, '').replace(/_/g, ' ');
  if (!LICENSE_OK.test(l)) { why.license++; return null; }
  const ratio = ii.width / ii.height;
  if (ii.width < 1000 || ratio < 1.1 || ratio > 3.2) { why.size++; return null; }
  if (BAD_TITLE.test(title)) { why.title++; return null; }
  let score = Math.min(ii.width, 5000) / 1000 + (ratio >= 1.35 && ratio <= 2 ? 2 : 0);
  const lt = title.toLowerCase(); nameTokens.forEach((t) => { if (lt.includes(t)) score += 3; });
  if (/summit|peak|mount|mountain|north face|south face|from /i.test(title)) score += 1;
  /* the right place: a title naming the mountain's own country or region wins; a named national park or range that is not part of the mountain's name loses */
  (placeTokens || []).forEach((t) => { if (lt.includes(t)) score += 8; });
  const np = lt.match(/\b([a-z]+(?: [a-z]+)?) national park\b/); if (np && !nameTokens.some((t) => np[1].includes(t)) && !(placeTokens || []).some((t) => lt.includes(t))) score -= 6;
  return { score, title, url: ii.thumburl || ii.url, page: ii.descriptionurl, author: authorOf(meta), license: l, width: ii.width, height: ii.height };
}
const IIPROP = 'prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getJson(u, dbg) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(u, { headers: UA });
      if (r.ok) return await r.json();
      if (dbg) (dbg.http ||= []).push(r.status);
      if (r.status === 429 || r.status >= 500) { await sleep(Math.min(5000, (Number(r.headers.get('retry-after')) || 1) * 1000)); continue; }
      return null;
    } catch (e) { if (dbg) (dbg.http ||= []).push('net'); await sleep(500); }
  }
  return null;
}
async function commons(facts, nameTokens, dbg, placeTokens) {
  const why = { noinfo: 0, mime: 0, license: 0, size: 0, title: 0 }; dbg.rejected = why; dbg.sources = {};
  const out = [];
  /* 1) the Wikipedia article's lead image: always freely licensed and the editors' own pick of the best photo */
  for (const t of [...new Set([facts.wikiTitle, facts.name].filter(Boolean).map((x) => clean(x, 80)))]) {
    const w = await getJson('https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&titles=' + encodeURIComponent(t), dbg);
    const pg = w && w.query && Object.values(w.query.pages || {})[0], file = pg && pg.pageimage;
    if (file) {
      const c = await getJson('https://commons.wikimedia.org/w/api.php?action=query&format=json&' + IIPROP + '&titles=' + encodeURIComponent('File:' + file), dbg);
      const p = c && c.query && Object.values(c.query.pages || {})[0], a = p && accept(p, nameTokens, why, placeTokens);
      if (a) { a.score += 6; out.push(a); dbg.sources.wikipedia = (dbg.sources.wikipedia || 0) + 1; break; }
    }
  }
  /* 2) Commons search with several phrasings (spelling is already corrected by the lookup step) */
  const terms = [...new Set([facts.name, facts.name + ' ' + (facts.region || facts.country), ...(Array.isArray(facts.commonsTerms) ? facts.commonsTerms : [])].map((x) => clean(x, 90)).filter(Boolean))].slice(0, 4);
  for (const term of terms) {
    const j = await getJson('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=' + encodeURIComponent(term + ' filetype:bitmap') + '&' + IIPROP, dbg);
    const pages = Object.values((j && j.query && j.query.pages) || {}); dbg.sources['search:' + term] = pages.length;
    for (const p of pages) { const a = accept(p, nameTokens, why, placeTokens); if (a) out.push(a); }
    if (out.length >= 5) break;
  }
  const seen = new Set(); return out.sort((a, b) => b.score - a.score).filter((c) => !seen.has(c.url) && seen.add(c.url)).slice(0, 5).map(({ score, ...c }) => c);
}
async function identify(env, b) {
  const name = clean(b.name, 80), country = clean(b.country, 60), region = clean(b.region, 60);
  if (name.length < 2 || country.length < 2) return json({ error: 'bad_request' }, 400);
  if (US_CA.test(country) && region.length < 2) return json({ error: 'region_required' }, 400);
  const facts = await chat(env, TEXT_MODEL, [
    { role: 'system', content: 'You identify real, publicly hikeable or climbable mountains for a goal-tracking app. Be accurate. The name may be misspelled, so correct it to the real mountain standard name (for example Timanogos means Mount Timpanogos in Utah). If you are not sure the mountain exists at that place, say found:false. Return JSON only: {"found":bool,"reason":string,"name":string,"country":string,"region":string,"summitM":number,"route":string (the single most commonly used route, short),"difficulty":"easy|moderate|hard|technical","hikeTime":string like "About 2 days","summary":string under 140 chars,"milestones":[{"name":string,"elevM":number}] 5 to 8 real stops in order from trailhead to summit, last is the summit,"wikiTitle":string (exact English Wikipedia article title),"commonsTerms":[2 short search phrases for photos of the mountain itself]}' },
    { role: 'user', content: `Mountain: ${name}\nCountry or region: ${country}${region ? '\nState or province: ' + region : ''}` }
  ]);
  if (!facts.found || !facts.name || !Array.isArray(facts.milestones) || facts.milestones.length < 3 || !(facts.summitM > 100)) return json({ ok: false, error: 'not_found', reason: clean(facts.reason, 160) });
  facts.milestones = facts.milestones.slice(0, 8).map((m) => ({ name: clean(m.name, 60), elevM: Math.round(Number(m.elevM) || 0) })).filter((m) => m.name);
  const tokens = String(facts.name).toLowerCase().replace(/^(mount|mt\.?)\s+/, '').split(/\s+/).filter((t) => t.length > 2);
  const dbg = {}, place = [facts.country, facts.region].filter(Boolean).flatMap((x) => String(x).toLowerCase().split(/[\s,]+/)).filter((x) => x.length > 3), refs = await commons(facts, tokens, dbg, place);
  console.log('identify', facts.name, 'refs', refs.length, JSON.stringify(dbg));
  const diff = ['easy', 'moderate', 'hard', 'technical'].includes(facts.difficulty) ? facts.difficulty : 'hard';
  const busy = !refs.length && (dbg.http || []).some((c) => c === 429 || c === 'net' || c >= 500);
  return json({ ok: true, busy, debug: dbg, facts: { name: clean(facts.name, 80), country: clean(facts.country || country, 60), region: clean(facts.region || region, 60), summitM: Math.round(facts.summitM), route: clean(facts.route, 120), difficulty: diff, hikeTime: clean(facts.hikeTime, 40), summary: clean(facts.summary, 160), milestones: facts.milestones }, refs });
}

/* ---------- step 2: paint ---------- */
const REF_HOST = /^https:\/\/(upload|commons|thumb)\.wikimedia\.org\//;
/* OpenAI retires image models on a schedule (gpt-image-1 was due Oct 2026; -mini and 1.5 Dec 2026), so ask the key which gpt-image models it can see and try the newest first. */
let imgModels = { at: 0, list: null };
async function imageModels(env) {
  if (imgModels.list && Date.now() - imgModels.at < 600000) return imgModels.list;
  let list = [];
  try {
    const ml = await fetch('https://api.openai.com/v1/models', { headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY } });
    if (ml.ok) {
      const ids = ((await ml.json()).data || []).map((m) => m.id).filter((id) => /^gpt-image/.test(id) && !/\d{4}-\d{2}-\d{2}$/.test(id));
      const ver = (id) => { const m = id.match(/gpt-image-(\d+(?:\.\d+)?)/); return m ? parseFloat(m[1]) : 0; };
      list = ids.sort((x, y) => (/mini/.test(x) - /mini/.test(y)) || (ver(y) - ver(x)) || (x < y ? 1 : -1)).slice(0, 4);
    }
  } catch (e) { /* fall back below */ }
  if (!list.length) list = [IMAGE_MODEL, 'gpt-image-1-mini', 'gpt-image-1.5'];
  imgModels = { at: Date.now(), list }; return list;
}
async function paint(env, b) {
  if (env.MOUNTAIN_GEN_DISABLED) return json({ error: 'disabled' }, 503);
  const f = b.facts || {}, name = clean(f.name, 80); if (!name) return json({ error: 'bad_request' }, 400);
  let buf, mime = 'image/jpeg';
  if (typeof b.upload === 'string') { /* the person's own photo, already downscaled by the browser */
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(b.upload); if (!m || b.upload.length > 3.2e6) return json({ error: 'bad_upload' }, 400);
    mime = m[1]; const bin = atob(m[2]); buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  } else {
    let url = b.ref && (b.ref.url || b.ref.thumburl || b.ref.src); if (typeof url === 'string') url = url.trim().replace(/^\/\//, 'https://').replace(/^http:\/\//, 'https://');
    if (typeof url !== 'string' || !REF_HOST.test(url)) { try { console.log('bad_reference', typeof url, typeof url === 'string' ? new URL(url, 'https://x.invalid').host : '', Object.keys(b.ref || {}).join(',')); } catch (e) { console.log('bad_reference parse'); } return json({ error: 'bad_reference', got: typeof url === 'string' ? url.replace(/^(https?:\/\/[^/]+).*$/, '$1') : typeof url, keys: Object.keys(b.ref || {}), step: b.step }, 400); }
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 20000); let img;
    try { img = await fetch(url, { headers: { ...UA, Accept: 'image/jpeg,image/png,image/webp,image/*;q=0.8' }, signal: ac.signal }); } catch (e) { console.log('reference fetch failed', String(e && e.message || e)); return json({ error: 'reference_unavailable', detail: 'fetch_failed' }, 502); } finally { clearTimeout(to); }
    if (!img.ok || !/^image\/(jpeg|png|webp)/.test(img.headers.get('content-type') || '')) return json({ error: 'reference_unavailable', detail: 'ref ' + img.status + ' ' + clean(img.headers.get('content-type') || '', 40) }, 502);
    buf = await img.arrayBuffer(); if (buf.byteLength > 8e6) return json({ error: 'reference_too_large' }, 413);
  }
  const mk = (model) => {
    const fd = new FormData();
    fd.append('model', model); fd.append('prompt', paintPrompt({ name, country: clean(f.country, 60), region: clean(f.region, 60) }));
    fd.append('size', '1536x1024'); fd.append('quality', 'medium'); fd.append('n', '1');
    fd.append('image[]', new Blob([buf], { type: mime }), 'reference.' + (mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg'));
    return fd;
  };
  /* The key may not have the first image model (OpenAI says "does not exist" when the org is not verified or the model is not allowed): try the next one, then say which image models the key can see. */
  const models = env.IMAGE_MODEL ? [env.IMAGE_MODEL] : await imageModels(env);
  let r, lastMsg = '', tried = [];
  for (const model of models) {
    const ac2 = new AbortController(), to2 = setTimeout(() => ac2.abort(), 90000);
    try { r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY }, body: mk(model), signal: ac2.signal }); } catch (e) { console.log('images/edits aborted or failed', model, String(e && e.message || e)); return json({ error: 'upstream', detail: 'image_edit_timeout_or_network' }, 504); } finally { clearTimeout(to2); }
    if (r.ok) break;
    const tx = await r.text().catch(() => ''); let msg = ''; try { msg = (JSON.parse(tx).error || {}).message || ''; } catch (e) { msg = tx; }
    lastMsg = msg; tried.push(model); console.log('images/edits failed', model, r.status, msg.slice(0, 300));
    if (!(r.status === 400 || r.status === 403 || r.status === 404) || !/does not exist|not have access|verif|not found|unsupported|not supported|unknown parameter|invalid value|deprecated|retired/i.test(msg)) break;
  }
  if (!r.ok) {
    let avail = '';
    try { const ml = await fetch('https://api.openai.com/v1/models', { headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY } }); if (ml.ok) { const mj = await ml.json(); avail = (mj.data || []).map((m) => m.id).filter((id) => /image|dall/i.test(id)).slice(0, 8).join(','); } } catch (e) { /* ignore */ }
    return json({ error: 'upstream', status: r.status, detail: 'openai ' + r.status + (lastMsg ? ': ' + clean(lastMsg, 120) : '') + ' | tried ' + tried.join(',') + ' | key sees image models: ' + (avail || 'none'), hint: /verif/i.test(lastMsg) ? 'org_verification' : undefined }, 502);
  }
  const j = await r.json(); const png = j.data && j.data[0] && j.data[0].b64_json;
  if (!png) return json({ error: 'upstream_empty' }, 502);
  return json({ ok: true, png });
}

/* ---------- step 3: route ---------- */
async function route(env, b) {
  const image = String(b.image || ''); if (!/^data:image\/(jpeg|png|webp);base64,/.test(image) || image.length > 1.5e6) return json({ error: 'bad_request' }, 400);
  const f = b.facts || {};
  const out = await chat(env, VISION_MODEL, [
    { role: 'system', content: 'You place a hiking route on an illustration of a mountain. The image is a wide panorama. Coordinates are normalized: x 0..1 left to right, y 0..1 top to bottom. Return JSON only: {"summit":[x,y],"route":[[x,y],...],"confidence":0..1}. The route starts in the foothills at about x 0.21, y 0.79 (lower left), climbs along the most plausible ridge or slope that a real climbing route would follow, and ends exactly at the summit. 18 to 30 points, a gentle zig-zag is fine; the summit is expected near x 0.51, y 0.16, y must generally decrease, never leave the image, never cross the sky.' },
    { role: 'user', content: [{ type: 'text', text: `Mountain: ${clean(f.name, 80)}. Common route: ${clean(f.route, 120)}. Place the route.` }, { type: 'image_url', image_url: { url: image } }] }
  ], 700);
  const ok = (p) => Array.isArray(p) && p.length === 2 && p.every((v) => typeof v === 'number' && v >= 0 && v <= 1);
  if (!Array.isArray(out.route) || out.route.length < 8 || !out.route.every(ok) || !ok(out.summit)) return json({ ok: false, error: 'no_route' });
  return json({ ok: true, route: out.route.slice(0, 24), summit: out.summit, confidence: Math.max(0, Math.min(1, Number(out.confidence) || 0)) });
}

export async function onRequestPost({ request, env }) {
  if (!originAllowed(request, env)) return json({ error: 'forbidden' }, 403);
  if (!env.OPENAI_API_KEY) return json({ error: 'not_configured' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400); }
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown', hour = 3600e3, day = 24 * hour, step = b && b.step;
  try {
    if (step === 'identify') { if (limited('i:' + ip, 12, hour)) return json({ error: 'rate_limited' }, 429); return await identify(env, b); }
    if (step === 'paint') {
      if (limited('p:' + ip, Number(env.MOUNTAIN_GEN_PER_IP) || 3, day) || limited('p:all', Number(env.MOUNTAIN_GEN_DAILY) || 80, day)) return json({ error: 'rate_limited' }, 429);
      return await paint(env, b);
    }
    if (step === 'route') { if (limited('r:' + ip, 12, day)) return json({ error: 'rate_limited' }, 429); return await route(env, b); }
  } catch (e) { console.log('custom peak step failed', step, String(e && e.message || e)); return json({ error: 'upstream', detail: clean(String(e && e.message || e), 120) }, 502); }
  return json({ error: 'bad_request' }, 400);
}
