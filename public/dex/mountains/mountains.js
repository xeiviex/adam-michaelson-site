/* Mountain picker logic (spec 7C). Owner: Claude. Data in mountains.json, art and geometry come from ChatGPT as files
   (img/<id>-hero|far|thumb.webp, geometry/<id>.json). Nothing here depends on those files existing: missing art falls back to a generic ridge. */
import * as CU from './custom.js?v=mt7';
const KEY = 'dex.mountains.v1';
let DATA = null;
const GEO = {};                       // id -> geometry json (or false when it failed to load)
const base = new URL('./', import.meta.url).href;

export const ready = Promise.all([fetch(base + 'mountains.json?v=mt3').then((r) => r.json()).catch(() => null), CU.load().catch(() => [])]).then(([d]) => (DATA = d));
/* The person's own custom peaks come first, then the 20. */
export const all = () => (DATA ? CU.customs().concat(DATA.mountains) : []);
export const custom = CU;
export const byId = (id) => all().find((m) => m.id === id) || null;
const order = () => (DATA && DATA.friendlyOrder) || [];

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { byGoal: {} }; } catch (e) { return { byGoal: {} }; } };
const write = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* private mode */ } };
export function forget() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } CU.forgetAll(); }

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

export const art = (id, kind) => (CU.isCustom(id) ? CU.imageUrl(id, kind) : base + 'img/' + id + '-' + kind + '.webp?v=mt3');
export function geometry(id) {
  const m = byId(id);
  if (m && m.custom) return Promise.resolve(m.geometry || null);
  if (!m || !m.assets.geometry || m.assets.builtin) return Promise.resolve(null);
  if (GEO[id] !== undefined) return Promise.resolve(GEO[id] || null);
  return fetch(base + 'geometry/' + id + '.json?v=mt3').then((r) => (r.ok ? r.json() : false)).catch(() => false).then((g) => { GEO[id] = g; return g || null; });
}
export const geoNow = (id) => { const m = CU.isCustom(id) ? byId(id) : null; return m ? m.geometry || null : GEO[id] || null; };
/* A mountain renders its own art only when both the image and the geometry are available; otherwise the generic ridge. */
export const hasArt = (id) => { const m = byId(id); return !!(m && m.assets.hero && (m.custom ? m.geometry : m.assets.builtin || GEO[id])); };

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
  const m = byId(id), g = geoNow(id);
  if (m && m.assets.far && !m.assets.builtin && g) { const fs = g.farSummit || [700, 150], k = 0.5; return `<image href="${art(id, 'far')}" x="${(1700 - fs[0] * k).toFixed(0)}" y="${(150 - fs[1] * k).toFixed(0)}" width="700" height="300" opacity=".55" preserveAspectRatio="xMidYMid meet"/>`; }
  return `<polygon points="${pts([[1450, 430], [1640, 250], [1700, 160], [1760, 150], [1830, 230], [2172, 440]])}" fill="#b9c8da" opacity=".55"/><polygon points="${pts([[1700, 160], [1740, 150], [1760, 150], [1790, 190], [1740, 182], [1722, 196]])}" fill="#fff" opacity=".8"/>`;
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/* ---------- copy (contract v1.4): one table, EN and ES. Use t(key, vars). ---------- */
export const COPY = {
  en: { title: "Choose your mountain", open: "Choose your mountain", slots: "Which climb is this for?", slot_main: "Main climb", slot_next: "Next climb", search: "Search mountains", d_easy: "Easy", d_moderate: "Moderate", d_hard: "Hard", d_technical: "Technical", custom_open: "Add a custom peak", custom_title: "Add your own peak", custom_intro: "Name a real mountain that isn't in the list. We'll look it up, find a photo, and paint it in the same style with its most common route.", custom_name: "Mountain name", custom_country: "Country or region", custom_us: "State", custom_ca: "Province or territory", custom_pick: "Choose one", custom_find: "Find my mountain", custom_back: "Back to the list", custom_need: "Please fill in the name, the country or region, and the {kind} if it is in the United States or Canada.", custom_kind_us: "state", custom_kind_ca: "province or territory", st_check: "Checking the mountain", st_photos: "Finding a photo you can use", st_paint: "Painting it in our style", st_route: "Placing the most common route", custom_working: "This takes about a minute.", custom_ai: "AI-generated illustration", custom_credit: "Based on a photo by {author} ({license}) from Wikimedia Commons.", custom_credit_up: "Based on a photo you uploaded.", custom_estimate: "Route and stops are suggestions. Check them before you rely on them.", custom_use: "Use for my {slot}", custom_other: "Try another photo", custom_upload: "Upload my own photo", custom_edit: "Edit details", custom_discard: "Start over", custom_remove: "Remove this peak", custom_badge: "Custom", err_not_found: "We couldn't find that mountain. Check the spelling and the place, or upload a photo and we'll build it from your details.", err_busy: "The photo library is busy right now. Try again in a minute, or upload your own photo.", err_no_images: "We found the mountain but no photo we're allowed to use. Upload one of your own and we'll paint it.", err_rate: "A lot of peaks were made in a short time. Please try again later.", err_disabled: "Custom peaks are switched off right now.", err_network: "We couldn't reach the service. Check your connection and try again.", err_upstream: "Something went wrong while making your peak. Please try again.", err_verify: "Image creation isn't set up for this prototype yet.", err_upload: "That photo couldn't be used. Choose a JPEG, PNG or WebP image.", custom_try: "Try again", soon: "Coming soon", no_match: "No matches. Try another name.", select_prompt: "Select a mountain to preview its route and milestones.", milestones: "Route landmarks", verifying: "Route details are being verified.", use: "Use this mountain", current: "Current", cancel: "Cancel", status_preview: "Previewing {name} for your {slot}.", swap_title: "Swap mountains?", swap_line: "{slot} · {name}", toast: "{name} is now your {slot}.", toast_swap: "{name} is now your {slot}, and {other} moved to your {otherSlot}." },
  es: { title: "Elige tu montaña", open: "Elige tu montaña", slots: "¿Para qué ascenso es?", slot_main: "Ascenso principal", slot_next: "Próximo ascenso", search: "Buscar montañas", d_easy: "Fácil", d_moderate: "Moderada", d_hard: "Difícil", d_technical: "Técnica", custom_open: "Añadir una cumbre propia", custom_title: "Añade tu propia cumbre", custom_intro: "Nombra una montaña real que no esté en la lista. La buscaremos, encontraremos una foto y la pintaremos con el mismo estilo y su ruta más común.", custom_name: "Nombre de la montaña", custom_country: "País o región", custom_us: "Estado", custom_ca: "Provincia o territorio", custom_pick: "Elige uno", custom_find: "Buscar mi montaña", custom_back: "Volver a la lista", custom_need: "Completa el nombre, el país o región y {kind} si está en Estados Unidos o Canadá.", custom_kind_us: "el estado", custom_kind_ca: "la provincia o territorio", st_check: "Comprobando la montaña", st_photos: "Buscando una foto que podamos usar", st_paint: "Pintándola con nuestro estilo", st_route: "Colocando la ruta más común", custom_working: "Tarda cerca de un minuto.", custom_ai: "Ilustración generada con IA", custom_credit: "Basada en una foto de {author} ({license}) de Wikimedia Commons.", custom_credit_up: "Basada en una foto que subiste.", custom_estimate: "La ruta y las paradas son sugerencias. Compruébalas antes de fiarte de ellas.", custom_use: "Usar para mi {slot}", custom_other: "Probar otra foto", custom_upload: "Subir mi propia foto", custom_edit: "Editar datos", custom_discard: "Empezar de nuevo", custom_remove: "Quitar esta cumbre", custom_badge: "Propia", err_not_found: "No encontramos esa montaña. Revisa el nombre y el lugar, o sube una foto y la crearemos con tus datos.", err_busy: "La biblioteca de fotos está ocupada. Inténtalo en un minuto o sube tu propia foto.", err_no_images: "Encontramos la montaña, pero no una foto que podamos usar. Sube una tuya y la pintaremos.", err_rate: "Se crearon muchas cumbres en poco tiempo. Inténtalo más tarde.", err_disabled: "Las cumbres propias están desactivadas por ahora.", err_network: "No pudimos conectar con el servicio. Revisa tu conexión e inténtalo de nuevo.", err_upstream: "Algo salió mal al crear tu cumbre. Inténtalo de nuevo.", err_verify: "La creación de imágenes aún no está configurada en este prototipo.", err_upload: "No se pudo usar esa foto. Elige una imagen JPEG, PNG o WebP.", custom_try: "Reintentar", soon: "Próximamente", no_match: "No hay coincidencias. Prueba con otro nombre.", select_prompt: "Elige una montaña para ver su ruta y sus hitos.", milestones: "Puntos de referencia de la ruta", verifying: "Estamos verificando los datos de la ruta.", use: "Usar esta montaña", current: "Actual", cancel: "Cancelar", status_preview: "Vista previa de {name} para tu {slot}.", swap_title: "¿Intercambiar montañas?", swap_line: "{slot} · {name}", toast: "{name} es ahora tu {slot}.", toast_swap: "Tu {slot} ahora es {name} y tu {otherSlot} es {other}." },
};
/* Prototype switch: while art is missing, cards for mountains without delivered art stay selectable (generic ridge). Set false for production: they become aria-disabled. */
export const ALLOW_FALLBACK = true;
export const t = (lang, key, vars) => String((COPY[lang] || COPY.en)[key] ?? COPY.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? vars[k] : ''));
