/* Mountain picker logic (spec 7C). Owner: Claude. Data in mountains.json, art and geometry come from ChatGPT as files
   (img/<id>-hero|far|thumb.webp, geometry/<id>.json). Nothing here depends on those files existing: missing art falls back to a generic ridge. */
const KEY = 'dex.mountains.v1';
let DATA = null;
const GEO = {};                       // id -> geometry json (or false when it failed to load)
const base = new URL('./', import.meta.url).href;

export const ready = fetch(base + 'mountains.json?v=mt1').then((r) => r.json()).then((d) => (DATA = d)).catch(() => null);
export const all = () => (DATA ? DATA.mountains : []);
export const byId = (id) => all().find((m) => m.id === id) || null;
const order = () => (DATA && DATA.friendlyOrder) || [];

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { byGoal: {} }; } catch (e) { return { byGoal: {} }; } };
const write = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* private mode */ } };
export function forget() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }

/* Mountains follow goals: the choice is stored per goal id, so reordering goals moves the mountains with them.
   ranks = goalRanks(env): [{ id, kind, name }...] in rank order. Returns the ids for rank 1 (foreground) and rank 2 (background). */
export function slots(ranks) {
  const p = read(), used = new Set(), out = [];
  const want = [0, 1].map((i) => (ranks[i] && p.byGoal[ranks[i].id] && byId(p.byGoal[ranks[i].id]) ? p.byGoal[ranks[i].id] : null));
  want.forEach((w) => w && used.add(w));
  [0, 1].forEach((i) => {
    if (want[i]) { out[i] = want[i]; return; }
    const pref = i === 0 && ranks[0] && ranks[0].kind === 'debt' ? 'everest' : i === 1 ? 'k2' : null;
    let id = pref && !used.has(pref) ? pref : order().find((x) => !used.has(x)) || 'fuji';
    used.add(id); out[i] = id;
  });
  return out;
}
export const isDefault = (ranks) => { const s = slots(ranks); return s[0] === 'everest' && s[1] === 'k2'; };

/* slot 0 = main climb (foreground), 1 = next climb (background). Picking a mountain already used in the other slot swaps them. */
export function setSlot(ranks, slot, id) {
  const m = byId(id); if (!m) return { ok: false, error: 'unknown_mountain' };
  if (slot !== 0 && slot !== 1) return { ok: false, error: 'bad_slot' };
  if (!ranks[slot]) return { ok: false, error: 'no_goal_for_slot' };
  const cur = slots(ranks), p = read(), other = 1 - slot;
  if (cur[slot] === id) return { ok: true, unchanged: true, mountain: m };
  let swapped = false;
  if (cur[other] === id) { if (!ranks[other]) return { ok: false, error: 'no_goal_for_slot' }; p.byGoal[ranks[other].id] = cur[slot]; swapped = true; }
  p.byGoal[ranks[slot].id] = id; write(p);
  return { ok: true, swapped, mountain: m, slots: slots(ranks) };
}

/* Voice and search: tolerant name match ("fuji", "mount fuji", "kili"). */
export function find(q) {
  const t = String(q || '').toLowerCase().replace(/^(mount|mt\.?|the)\s+/, '').trim(); if (!t) return null;
  const a = all();
  return a.find((m) => m.id === t) || a.find((m) => m.name.toLowerCase().replace(/^mount\s+/, '') === t)
    || a.find((m) => m.name.toLowerCase().includes(t) || m.id.includes(t.replace(/\s+/g, '-'))) || (t.startsWith('kili') ? byId('kilimanjaro') : null) || (t.startsWith('half') ? byId('half-dome') : null);
}
export function list() { return all().map((m) => ({ id: m.id, name: m.name, country: m.country, summitM: m.summitM, route: m.route, difficulty: m.difficulty })); }

export const art = (id, kind) => base + 'img/' + id + '-' + kind + '.webp?v=mt1';
export function geometry(id) {
  const m = byId(id);
  if (!m || !m.assets.geometry || m.assets.builtin) return Promise.resolve(null);
  if (GEO[id] !== undefined) return Promise.resolve(GEO[id] || null);
  return fetch(base + 'geometry/' + id + '.json?v=mt1').then((r) => (r.ok ? r.json() : false)).catch(() => false).then((g) => { GEO[id] = g; return g || null; });
}
export const geoNow = (id) => GEO[id] || null;
/* A mountain renders its own art only when both the image and the geometry are available; otherwise the generic ridge. */
export const hasArt = (id) => { const m = byId(id); return !!(m && m.assets.hero && (m.assets.builtin || GEO[id])); };

/* ---------- generic ridge (fallback art, drawn by code in 2172 x 724 hero space) ---------- */
const pts = (a) => a.map((p) => p.join(',')).join(' ');
export function ridgeWorld(trail, name, meters) {
  const S = trail[trail.length - 1];
  const left = [[0, 650], [200, 610], [450, 500], [700, 380], [900, 230], S], right = [S, [1250, 170], [1520, 330], [1800, 500], [2172, 620]];
  const poly = [[0, 724], ...left, ...right.slice(1), [2172, 724]];
  const face = [S, [1250, 170], [1520, 330], [1800, 500], [2172, 620], [2172, 724], [1100, 724], [1060, 420]];
  const cap = [S, [S[0] - 70, S[1] + 70], [S[0] - 20, S[1] + 56], [S[0] + 10, S[1] + 84], [S[0] + 52, S[1] + 52], [S[0] + 70, S[1] + 72]];
  const lab = esc(name) + (meters ? ' · ' + meters.toLocaleString('en-US') + ' m' : '');
  return `<defs><linearGradient id="rgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd6f0"/><stop offset="1" stop-color="#f3f4f9"/></linearGradient>
    <linearGradient id="rgMt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3f9"/><stop offset=".35" stop-color="#9db3c9"/><stop offset="1" stop-color="#5f7893"/></linearGradient></defs>
    <rect width="2172" height="724" fill="url(#rgSky)"/>
    <polygon points="${pts([[0, 724], [0, 520], [260, 430], [520, 470], [820, 330], [1100, 450], [1500, 380], [1900, 470], [2172, 420], [2172, 724]])}" fill="#c9d7e6" opacity=".75"/>
    <polygon points="${pts(poly)}" fill="url(#rgMt)"/>
    <polygon points="${pts(face)}" fill="#3d5878" opacity=".22"/>
    <polygon points="${pts(cap)}" fill="#fff" opacity=".9"/>
    <text x="${S[0] + 96}" y="${S[1] + 30}" font-size="30" font-weight="700" fill="#243b57" opacity=".82" font-family="Figtree,system-ui,sans-serif">${lab}</text>`;
}
/* Distant background mountain: the delivered far cutout if present, otherwise a faint generic peak with a summit marker. */
export function farMarkup(id) {
  const m = byId(id), g = GEO[id];
  if (m && m.assets.far && !m.assets.builtin && g) { const fs = g.farSummit || [700, 150], k = 0.5; return `<image href="${art(id, 'far')}" x="${(1700 - fs[0] * k).toFixed(0)}" y="${(150 - fs[1] * k).toFixed(0)}" width="700" height="300" opacity=".55" preserveAspectRatio="xMidYMid meet"/>`; }
  return `<polygon points="${pts([[1450, 430], [1640, 250], [1700, 160], [1760, 150], [1830, 230], [2172, 440]])}" fill="#b9c8da" opacity=".55"/><polygon points="${pts([[1700, 160], [1740, 150], [1760, 150], [1790, 190], [1740, 182], [1722, 196]])}" fill="#fff" opacity=".8"/>`;
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/* ---------- copy (contract v1.4): one table, EN and ES. Use t(key, vars). ---------- */
export const COPY = {
  en: { title: 'Choose your mountain', open: 'Choose your mountain', slots: 'Which climb is this for?', slot_main: 'Main climb', slot_next: 'Next climb', search: 'Search mountains', region_all: 'All regions', difficulty_all: 'Any difficulty',
    d_easy: 'Easy', d_moderate: 'Moderate', d_hard: 'Hard', d_technical: 'Technical', soon: 'Coming soon', no_match: 'No mountains match.', select_prompt: 'Select a mountain to preview its route and milestones.',
    milestones: 'Milestones along the route', verifying: 'Route details are being verified against official sources.', use: 'Use this mountain', current: 'Current', cancel: 'Cancel',
    status_preview: 'Previewing {name} for your {slot}.', swap_title: 'This swaps your two climbs:', swap_line: '{slot}: {name}', toast: '{name} is now your {slot}.', toast_swap: '{name} is now your {slot}, and {other} moved to your {otherSlot}.' },
  es: { title: 'Elige tu montaña', open: 'Elige tu montaña', slots: '¿Para qué ascenso es?', slot_main: 'Ascenso principal', slot_next: 'Próximo ascenso', search: 'Buscar montañas', region_all: 'Todas las regiones', difficulty_all: 'Cualquier dificultad',
    d_easy: 'Fácil', d_moderate: 'Moderada', d_hard: 'Difícil', d_technical: 'Técnica', soon: 'Próximamente', no_match: 'Ninguna montaña coincide.', select_prompt: 'Elige una montaña para ver su ruta e hitos.',
    milestones: 'Hitos en la ruta', verifying: 'Los detalles de la ruta se están verificando con fuentes oficiales.', use: 'Usar esta montaña', current: 'Actual', cancel: 'Cancelar',
    status_preview: 'Vista previa de {name} para tu {slot}.', swap_title: 'Esto intercambia tus dos ascensos:', swap_line: '{slot}: {name}', toast: '{name} es ahora tu {slot}.', toast_swap: '{name} es ahora tu {slot}, y {other} pasó a tu {otherSlot}.' },
};
/* Prototype switch: while art is missing, cards for mountains without delivered art stay selectable (generic ridge). Set false for production: they become aria-disabled. */
export const ALLOW_FALLBACK = true;
export const t = (lang, key, vars) => String((COPY[lang] || COPY.en)[key] ?? COPY.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? vars[k] : ''));
