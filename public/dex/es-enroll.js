/* Spanish for the enrollment flow (?lang=es on /fdr and /achieve1). Owner: Claude (mechanism). Wording: ChatGPT (see es-enroll-dict.js).
   How it works: typed lines go through tr() inside typeInto; everything else is translated in place by a MutationObserver walker.
   Numbers and dollar amounts are lifted out as {n} so one entry covers every amount ("About {n} months" matches "About 48 months").
   Anything with no entry stays English (never blank). Add ?esdebug=1 to list the missing strings in the console. */
import RAW from './es-enroll-dict.js?v=rel1230r';
const ap = (s) => s.replace(/[’‘]/g, "'");
const DICT = {}; for (const k in RAW) DICT[ap(k)] = RAW[k];

const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
let stored = null; try { stored = sessionStorage.getItem('dex.lang'); } catch (_) {}
const asked = q.get('lang');
if (asked === 'es' || asked === 'en') { try { sessionStorage.setItem('dex.lang', asked); } catch (_) {} stored = asked; }
export const esOn = () => stored === 'es';
export const setLang = (l) => { try { sessionStorage.setItem('dex.lang', l); } catch (_) {} };

const NUM = /\$?\d(?:[\d,]*\d)?(?:\.\d+)?%?/g;
const miss = new Set(), outs = new Set();
const SPANISH = /[áéíóúñ¿¡]|\b(de|el|la|los|las|tu|tus|con|para|una|un|por|que|del|al)\b/i;
const norm = (s) => { const nums = []; const k = s.replace(NUM, (m) => { nums.push(m); return '{n}'; }); return { k, nums }; };
const fill = (t, nums) => { let i = 0; return t.replace(/\{n\}/g, () => (i < nums.length ? nums[i++] : '')); };
/* money in Spanish copy keeps the $ and the English grouping: this is a US product */
const GOAL = { 'Buy a home': 'Comprar una casa', 'New car': 'Auto nuevo', 'Celebrate': 'Celebrar', 'Career move': 'Cambio de carrera', 'Retirement': 'Retiro', 'Learn a new skill': 'Aprender una nueva habilidad' };
const g = (x) => GOAL[x] || x;
const PAT = [
  [/^You[’']re (\d+%) of the way through your program\. Your goal: (.+)\.$/, (m) => 'Llevas ' + m[1] + ' del camino en tu programa. Tu meta: ' + g(m[2]) + '.'],
  [/^(\d+)\. (.+?) · Everest, fixed$/, (m) => m[1] + '. ' + g(m[2]) + ' · Everest, fija'],
  [/^(\d+)\. (.+?) · up next$/, (m) => m[1] + '. ' + g(m[2]) + ' · sigue'],
  [/^(\d+)\. (.+)$/, (m) => (GOAL[m[2]] ? m[1] + '. ' + GOAL[m[2]] : null)],
];
export function tr(text) {
  if (!esOn() || !text) return text;
  if (text.includes('\n')) { const parts = text.split('\n'), out = parts.map((l) => tr(l)); return out.join('\n'); }
  { const c0 = text.trim(); for (const [re, f] of PAT) { const m = c0.match(re); if (m) { const v = f(m); if (v) return text.replace(c0, v); } } }
  const lead = text.match(/^\s*/)[0], tail = text.match(/\s*$/)[0], core = text.trim();
  if (!core) return text;
  if (outs.has(core)) return text;
  const kc = ap(core), hit = DICT[kc];
  if (hit != null) { outs.add(hit); return lead + hit + tail; }
  const { k: k0, nums } = norm(core), k = ap(k0);
  if (nums.length) { const h2 = DICT[k]; if (h2 != null) { const o = fill(h2, nums); outs.add(o); return lead + o + tail; } }
  if (/[A-Za-z]{3}/.test(core) && !/^[A-Z]{2}$/.test(core) && !SPANISH.test(core)) { if (q.get('esdebug') === '1' && !miss.has(k)) { miss.add(k); console.info('[es-missing] ' + k); } }
  return text;
}

const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
const SKIP = /^(SCRIPT|STYLE|SVG|svg|TEXTAREA|INPUT|CODE)$/;
function walk(n) {
  if (n.nodeType === 3) {
    const p = n.parentElement;
    if (p && p.closest('.typing,[data-no-es]')) return;
    const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; return;
  }
  if (n.nodeType !== 1 || SKIP.test(n.tagName) || n.closest('[data-no-es]')) {
    if (n.nodeType === 1 && n.tagName === 'INPUT') attrs(n);
    if (n.nodeType === 1 && n.tagName === 'TEXTAREA') attrs(n);
    return;
  }
  attrs(n);
  n.childNodes.forEach(walk);
}
function attrs(n) { for (const a of ATTRS) { const v = n.getAttribute && n.getAttribute(a); if (v) { const t = tr(v); if (t !== v) n.setAttribute(a, t); } } }

let started = false;
export function startEs(root) {
  if (!esOn() || started) return; started = true;
  document.documentElement.lang = 'es'; document.body.dataset.lang = 'es';
  walk(root);
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') walk(m.target);
      else if (m.type === 'attributes') attrs(m.target);
    }
  }).observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
