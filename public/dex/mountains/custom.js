/* Custom peaks (spec 7C extension). Owner: Claude. A person names a real mountain that is not in the 20; the server verifies it, finds a licensed
   reference photo, paints it in the house style and places the most common route; or the person uploads their own photo. Everything is stored
   on the device only: metadata in localStorage, images in IndexedDB (memory only if the browser refuses storage). "Forget me" clears it. */
/* Feature flag, OFF by default: open any page with ?custompeak=1 to turn the custom peak flow on for this browser, ?custompeak=0 to turn it off. */
const FLAG = 'dex.flag.custompeak';
export function enabled() {
  try {
    const q = new URLSearchParams(location.search).get('custompeak');
    if (q === '1') localStorage.setItem(FLAG, '1'); else if (q === '0') localStorage.removeItem(FLAG);
    return localStorage.getItem(FLAG) === '1';
  } catch (e) { return false; }
}
const META_KEY = 'dex.mountains.custom.v1', DB = 'dex-mountains-custom', API = '/api/mountains/custom';
const mem = new Map();          // id -> { hero:url, thumb:url, heroBlob, thumbBlob }
let list = [];                  // committed and staged custom mountains (catalog entries)
const staged = new Set();

const readMeta = () => { try { return JSON.parse(localStorage.getItem(META_KEY)) || []; } catch (e) { return []; } };
const writeMeta = () => { try { localStorage.setItem(META_KEY, JSON.stringify(list.filter((m) => !staged.has(m.id)))); } catch (e) { /* private mode: stays in memory */ } };

function idb() {
  return new Promise((res) => {
    try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null); } catch (e) { res(null); }
  });
}
const tx = (db, mode, fn) => new Promise((res) => { try { const t = db.transaction('img', mode), st = t.objectStore('img'), out = fn(st); t.oncomplete = () => res(out && 'result' in out ? out.result : true); t.onerror = t.onabort = () => res(null); } catch (e) { res(null); } });

const urls = (id, heroBlob, thumbBlob, farBlob) => mem.set(id, { heroBlob, thumbBlob, farBlob, hero: URL.createObjectURL(heroBlob), thumb: URL.createObjectURL(thumbBlob), far: farBlob ? URL.createObjectURL(farBlob) : '' });

export async function load() {
  list = readMeta(); staged.clear();
  const db = list.length ? await idb() : null;
  if (db) for (const m of list) {
    const rec = await tx(db, 'readonly', (st) => st.get(m.id));
    if (rec && rec.hero && rec.thumb) urls(m.id, rec.hero, rec.thumb, rec.far);
  }
  list = list.filter((m) => mem.has(m.id)); // drop entries whose images are gone
  return list;
}
export const customs = () => list;
export const isCustom = (id) => typeof id === 'string' && id.startsWith('my-');
export const imageUrl = (id, kind) => { const r = mem.get(id); return r ? (kind === 'thumb' ? r.thumb : kind === 'far' ? r.far : r.hero) : ''; };
export const credit = (id) => { const m = list.find((x) => x.id === id); return m ? m.credit : null; };

/* Staged mountains exist for previewing only; commit() stores them, discard() throws them away. */
export function stage(entry, heroBlob, thumbBlob, farBlob) {
  list = list.filter((m) => m.id !== entry.id).concat(entry); staged.add(entry.id); urls(entry.id, heroBlob, thumbBlob, farBlob);
}
export async function commit(id) {
  const m = list.find((x) => x.id === id), r = mem.get(id); if (!m || !r) return false;
  staged.delete(id); writeMeta();
  const db = await idb(); if (db) await tx(db, 'readwrite', (st) => st.put({ hero: r.heroBlob, thumb: r.thumbBlob, far: r.farBlob }, id));
  return true;
}
export function discard(id) {
  const r = mem.get(id); if (r) { URL.revokeObjectURL(r.hero); URL.revokeObjectURL(r.thumb); if (r.far) URL.revokeObjectURL(r.far); mem.delete(id); }
  staged.delete(id); list = list.filter((m) => m.id !== id);
}
export async function remove(id) { discard(id); writeMeta(); const db = await idb(); if (db) await tx(db, 'readwrite', (st) => st.delete(id)); }
export async function forgetAll() {
  [...mem.keys()].forEach(discard); list = [];
  try { localStorage.removeItem(META_KEY); } catch (e) { /* ignore */ }
  try { indexedDB.deleteDatabase(DB); } catch (e) { /* ignore */ }
}

/* ---------- pipeline ---------- */
const slug = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').slice(0, 40) || 'peak';
const post = async (body) => {
  let r; try { r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch (e) { return { error: 'network' }; }
  let j = {}; try { j = await r.json(); } catch (e) { /* not json */ }
  if (!r.ok || j.error) console.warn('[custom peak]', body.step, r.status, j);
  return r.ok ? j : { error: j.error || (r.status === 429 ? 'rate_limited' : 'upstream'), hint: j.hint, status: r.status, detail: j.detail };
};
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const toBlob = (c, type, q) => new Promise((res) => c.toBlob(res, type, q));
const blobUrl = (b) => URL.createObjectURL(b);

/* Downscale a person's photo so the upload stays small (longest side 1536, JPEG). Returns a data URL. */
export async function prepareUpload(file) {
  if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('bad_type');
  if (file.size > 25e6) throw new Error('too_big');
  const url = blobUrl(file); try {
    const img = await loadImg(url), k = Math.min(1, 1536 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.86);
  } finally { URL.revokeObjectURL(url); }
}

/* Banner = rows 15% to 65% of the 3:2 painting (R-041). Raw hero first; the thumb is a center crop 1920x720 of the raw hero (no stretch); the far
   cutout is a center crop 1680x720 with the sky keyed out, soft sides, fading to transparent, tinted like the delivered far layers; then the
   #F3F4F9 fade is baked into the hero ONCE over its last 130px. */
const HERO_BANNER = { y: 0.15 };
async function finish(pngB64) {
  const img = await loadImg('data:image/png;base64,' + pngB64);
  const cropH = img.width / 3, y0 = Math.max(0, Math.min(img.height - cropH, img.height * HERO_BANNER.y));
  const c = document.createElement('canvas'); c.width = 2172; c.height = 724; const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, y0, img.width, cropH, 0, 0, 2172, 724);
  const t = document.createElement('canvas'); t.width = 640; t.height = 240; t.getContext('2d').drawImage(c, 126, 2, 1920, 720, 0, 0, 640, 240);
  const f = document.createElement('canvas'); f.width = 1400; f.height = 600; const fx = f.getContext('2d', { willReadFrequently: true });
  fx.drawImage(c, 246, 2, 1680, 720, 0, 0, 1400, 600);
  const d = fx.getImageData(0, 0, 1400, 600), px = d.data, sky = [px[4 * 8], px[4 * 8 + 1], px[4 * 8 + 2]];
  for (let j = 0; j < 600; j++) for (let i = 0; i < 1400; i++) {
    const k = 4 * (j * 1400 + i), dist = Math.hypot(px[k] - sky[0], px[k + 1] - sky[1], px[k + 2] - sky[2]);
    let a = Math.max(0, Math.min(1, (dist - 18) / 42));                       // key out the sky
    a *= Math.min(1, i / 120, (1399 - i) / 120);                                // feather the sides
    a *= j < 240 ? 1 : Math.max(0, 1 - (j - 240) / 360);                         // fade from y240 to transparent at the bottom
    const g = (px[k] + px[k + 1] + px[k + 2]) / 3;                              // modulate: desaturate to 60%, then 23% #D3E8FA tint
    px[k] = (g + (px[k] - g) * 0.6) * 0.77 + 211 * 0.23; px[k + 1] = (g + (px[k + 1] - g) * 0.6) * 0.77 + 232 * 0.23; px[k + 2] = (g + (px[k + 2] - g) * 0.6) * 0.77 + 250 * 0.23; px[k + 3] = Math.round(a * 255);
  }
  fx.putImageData(d, 0, 0);
  const r = document.createElement('canvas'); r.width = 1024; r.height = 341; r.getContext('2d').drawImage(c, 0, 0, 1024, 341);
  const routeShot = r.toDataURL('image/jpeg', 0.8);
  const g = x.createLinearGradient(0, 724 - 130, 0, 724); g.addColorStop(0, 'rgba(243,244,249,0)'); g.addColorStop(1, 'rgba(243,244,249,1)'); x.fillStyle = g; x.fillRect(0, 724 - 130, 2172, 130);
  return { hero: await toBlob(c, 'image/webp', 0.84), thumb: await toBlob(t, 'image/webp', 0.87), far: await toBlob(f, 'image/webp', 0.82), routeShot };
}

/* Route rules (R-041): 24 to 40 vertices in hero pixels, start in x380-520 / y560-593, everything inside x330-1990, last point = summit.
   The summit is expected near 51% across; the banner puts it ~16% down. A fallback zigzag is used when the model's placement fails the checks. */
const START = [450, 577], SUMMIT_FALLBACK = [1108, 116];
function fallbackRoute() {
  const S = SUMMIT_FALLBACK, A = START, pts = [];
  for (let i = 0; i <= 27; i++) { const t = i / 27, wob = i && i < 27 ? (i % 2 ? 22 : -22) * (1 - t) : 0; pts.push([A[0] + (S[0] - A[0]) * t + wob, A[1] + (S[1] - A[1]) * (1 - Math.pow(1 - t, 1.15))]); }
  pts[pts.length - 1] = S; return pts.map((p) => [Math.round(p[0]), Math.round(p[1])]);
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function conform(r) {
  const out = r.map((p) => [clamp(p[0], 330, 1990), clamp(p[1], 40, 700)]);
  out[0] = [clamp(out[0][0], 380, 520), clamp(out[0][1], 560, 593)];
  while (out.length < 28) { let bi = 1, bd = -1; for (let i = 1; i < out.length; i++) { const d = Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); if (d > bd) { bd = d; bi = i; } } out.splice(bi, 0, [(out[bi][0] + out[bi - 1][0]) / 2, (out[bi][1] + out[bi - 1][1]) / 2]); }
  while (out.length > 40) out.splice(1 + Math.floor((out.length - 2) / 2), 1);
  return out.map((p) => [Math.round(p[0]), Math.round(p[1])]);
}
const routeOk = (r) => {
  if (!Array.isArray(r) || r.length < 8) return false;
  const first = r[0], last = r[r.length - 1], len = r.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : 0), 0);
  return first[1] - last[1] > 724 * 0.35 && len > 700 && r.every((p) => p[0] > 100 && p[0] < 2100 && p[1] > 20 && p[1] < 704) && r.filter((p, i) => i && p[1] > r[i - 1][1] + 60).length < 3;
};
function along(route, f) {
  const seg = [], L = route.reduce((a, p, i) => { if (i) { const d = Math.hypot(p[0] - route[i - 1][0], p[1] - route[i - 1][1]); seg.push(d); return a + d; } return a; }, 0);
  let want = Math.max(0, Math.min(1, f)) * L;
  for (let i = 0; i < seg.length; i++) { if (want <= seg[i] || i === seg.length - 1) { const k = seg[i] ? want / seg[i] : 0; return [route[i][0] + (route[i + 1][0] - route[i][0]) * k, route[i][1] + (route[i + 1][1] - route[i][1]) * k]; } want -= seg[i]; }
  return route[route.length - 1];
}
function geometryFor(id, route, milestones, summitM) {
  const lo = milestones[0].elevM || 0, hi = summitM || milestones[milestones.length - 1].elevM || 1;
  const n = milestones.length;
  const waypoints = milestones.map((m, i) => {
    const at = i === 0 ? 0 : i === n - 1 ? 1 : Math.max(0.04, Math.min(0.96, hi > lo && m.elevM ? (m.elevM - lo) / (hi - lo) : i / (n - 1)));
    const p = along(route, at); return { id: m.id, at: Math.round(at * 100) / 100, point: [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10], labelSide: i % 2 ? 'right' : 'left' };
  });
  const sm = route[route.length - 1];
  return { id, imageSize: [2172, 724], route, summit: sm, waypoints, farSummit: [Math.round((sm[0] - 246) * 1400 / 1680), Math.round(sm[1] * 600 / 720)] };
}

/* create(): returns { status:'ok', id, refs } with the mountain STAGED (preview it, then commit or discard), or { status, ... } for a handled failure.
   status: not_found | region_required | no_images | rate_limited | disabled | network | upstream | org_verification | bad_upload.
   input: { name, country, region, upload? (data URL), refIndex? }. onStage(key) reports progress: check, photos, paint, route. */
export async function create(input, onStage = () => {}) {
  const name = String(input.name || '').trim(), country = String(input.country || '').trim(), region = String(input.region || '').trim();
  onStage('check');
  const idn = await post({ step: 'identify', name, country, region });
  let facts = idn.facts, refs = idn.refs || [];
  if (idn.error === 'region_required') return { status: 'region_required' };
  if (idn.error && idn.error !== 'not_found') { if (!input.upload) return { status: idn.error === 'rate_limited' ? 'rate_limited' : idn.error === 'network' ? 'network' : 'upstream' }; }
  if (idn.ok === false && !input.upload) return { status: 'not_found', reason: idn.reason };
  if (!facts) facts = { name, country, region, summitM: 0, route: '', difficulty: 'hard', hikeTime: '', summary: '', milestones: [] };
  if (!input.upload && !refs.length) return { status: idn.busy ? 'photos_busy' : 'no_images', facts };
  onStage(input.upload ? 'paint' : 'photos');
  const order = input.upload ? [null] : refs.slice(input.refIndex || 0, (input.refIndex || 0) + 2);
  let painted = null, used = null, lastErr = null;
  for (const ref of order) {
    onStage('paint');
    const r = await post(input.upload ? { step: 'paint', upload: input.upload, facts } : { step: 'paint', ref: { url: ref.url }, facts });
    if (r.ok) { painted = r.png; used = ref; break; }
    if (r.error === 'rate_limited' || r.error === 'disabled' || r.error === 'network' || r.hint === 'org_verification') return { status: r.hint === 'org_verification' ? 'org_verification' : r.error };
    lastErr = r;
    if (r.error === 'bad_upload') return { status: 'bad_upload' };
  }
  if (!painted) return { status: 'upstream', facts, refs, code: lastErr ? [lastErr.error, lastErr.status, lastErr.detail].filter(Boolean).join(' ') : '' };
  const art = await finish(painted);
  onStage('route');
  let route = null, routeSource = 'fallback';
  const rr = await post({ step: 'route', image: art.routeShot, facts });
  if (rr.ok && rr.confidence >= 0.4) { const cand = rr.route.map((p) => [Math.round(p[0] * 2172), Math.round(p[1] * 724)]); const sm = [Math.round(rr.summit[0] * 2172), Math.round(rr.summit[1] * 724)]; cand[cand.length - 1] = sm; if (routeOk(cand)) { route = conform(cand); route[route.length - 1] = [clamp(sm[0], 330, 1990), clamp(sm[1], 40, 700)]; routeSource = 'ai'; } }
  if (!route) route = fallbackRoute();
  const id = 'my-' + slug(facts.name || name) + '-' + Math.random().toString(36).slice(2, 6);
  const ms = (facts.milestones && facts.milestones.length >= 3 ? facts.milestones : [{ name: 'Trailhead', elevM: 0 }, { name: 'Halfway', elevM: 0 }, { name: 'Summit', elevM: 0 }])
    .map((m, i, a) => ({ id: slug(m.name) + '-' + i, name: m.name, elevM: m.elevM || undefined, i }));
  ms[ms.length - 1].id = 'summit';
  const entry = {
    id, name: facts.name || name, country: [facts.region, facts.country].filter(Boolean).join(', ') || country, region: 'custom', summitM: facts.summitM || 0,
    route: routeSource === 'fallback' ? (input.lang === 'es' ? 'Ruta ilustrativa' : 'Illustrative path') : facts.route || '', difficulty: facts.difficulty || 'hard', hikeTime: facts.hikeTime || '', summary: facts.summary || '',
    verify: true, custom: true, routeSource, verified: !isEmpty(facts), assets: { hero: true, far: true, thumb: true, geometry: true, builtin: false },
    milestones: ms.map(({ i, ...m }) => m),
    credit: input.upload ? { upload: true } : used ? { title: used.title, author: used.author, license: used.license, page: used.page } : null, created: Date.now()
  };
  entry.geometry = geometryFor(id, route, entry.milestones, entry.summitM);
  stage(entry, art.hero, art.thumb, art.far);
  return { status: 'ok', id, refs, refIndex: (input.refIndex || 0) + Math.max(0, order.indexOf(used)), routeSource };
}
const isEmpty = (f) => !f || !f.summitM;

/* United States states and Canadian provinces: the region field is required for these two countries. */
export const REGIONS = {
  us: ['Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'District of Columbia', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'],
  ca: ['Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador', 'Northwest Territories', 'Nova Scotia', 'Nunavut', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Yukon']
};
export const regionKind = (country) => { const t = String(country || '').trim().toLowerCase().replace(/\./g, ''); return /^(us|usa|united states|united states of america|america)$/.test(t) ? 'us' : /^(ca|canada)$/.test(t) ? 'ca' : null; };
