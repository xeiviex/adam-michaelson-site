/* Vault page and Forget me (spec section 10, Groups E/F). Owner: Claude.
   PROTOTYPE storage only: values are AES-GCM encrypted in this browser (IndexedDB) with a non-extractable key; opening, revealing and deleting are gated by device verification
   (Face ID where available, otherwise the labelled simulated walkthrough). Nothing here is production security. Liv never sees values. The log holds labels and times only. */
const TK = (e, p) => { try { window.DexAnalytics && window.DexAnalytics.track(e, p); } catch (_) {} };
import * as K from './confirm.js';
import * as L from './layer.js';

const BASE = new URL('./', import.meta.url).href;
const mk = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'text') n.textContent = v; else n.setAttribute(k, v); } kids.forEach((x) => x != null && n.append(x)); return n; };
const CATS = ['identity', 'contact', 'banks', 'income', 'ids', 'other'];
const LOGKEY = 'liv.vault.log';
let COPY = null, key = null, items = null, unlockTimer = 0, idle = 0;

async function copy() {
  if (COPY) return COPY;
  const lang = document.body.dataset.lang || ((navigator.language || 'en').slice(0, 2) === 'es' ? 'es' : 'en');
  try { const r = await fetch(BASE + 'copy.' + lang + '.json?v=voice58'); if (r.ok) COPY = await r.json(); } catch (_) {}
  return COPY || {};
}
/* ---- storage ---- */
const idb = () => new Promise((res, rej) => { const r = indexedDB.open('liv.vault', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const kv = async (mode, fn) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('kv', mode); const q = fn(t.objectStore('kv')); t.oncomplete = () => { db.close(); res(q && q.result); }; t.onerror = () => rej(t.error); }); };
const getKey = async () => { if (key) return key; key = await kv('readonly', (s) => s.get('key')); if (!key) { key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await kv('readwrite', (s) => s.put(key, 'key')); } return key; };
const loadItems = async () => (await kv('readonly', (s) => s.get('items'))) || [];
const saveItems = (list) => kv('readwrite', (s) => s.put(list, 'items'));
const enc = async (text) => { const k = await getKey(); const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(text)); return { iv, ct }; };
const dec = async (it) => new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: it.iv }, await getKey(), it.ct));
const mask = (v) => { const t = String(v).replace(/\s/g, ''); return t.length > 4 ? '•••• ' + t.slice(-4) : '••••'; };
const log = (event, label) => { TK('vault_action', { action_type: String(event) });  const l = JSON.parse(localStorage.getItem(LOGKEY) || '[]'); l.unshift({ at: Date.now(), event, label: label || '' }); localStorage.setItem(LOGKEY, JSON.stringify(l.slice(0, 50))); };
export const vaultCount = async () => { try { return (await loadItems()).length; } catch (_) { return 0; } };

function setState(s) { document.body.dataset.vault = s; }
function lock(page, C) { items = null; clearTimeout(idle); setState('locked'); if (page) draw(page, C); }
function touch(page, C) { clearTimeout(idle); idle = setTimeout(() => { log('auto_locked'); lock(page, C); }, 5 * 60 * 1000); }

function disclosure(C) {
  return mk('details', { 'data-vo': 'vault-details' }, mk('summary', { text: C.vault.details_link }), mk('strong', { text: C.vault.details_title }), mk('p', { text: C.vault.details_body }));
}
async function draw(page, C) {
  page.replaceChildren();
  const V = C.vault, n = await vaultCount();
  const card = mk('section', { 'data-vo': 'vault-card', 'aria-labelledby': 'vo-v-h' }, mk('h2', { id: 'vo-v-h', text: V.headline }), mk('p', { text: V.support }), mk('p', { text: V.privacy }));
  card.append(disclosure(C));
  if (!items) {
    setState(n ? 'locked' : 'empty');
    if (!n) card.append(mk('p', { text: V.empty }));
    const un = mk('button', { type: 'button', text: n ? V.title : V.add }); // locked: unlock; empty: add the first item (verification happens on save)
    un.onclick = async () => { const ok = await K.verify(C, un); if (!ok) return; items = await loadItems(); log('unlocked'); setState('unlocked'); touch(page, C); draw(page, C); };
    card.append(un); page.append(card); return;
  }
  setState('unlocked');
  const bar = mk('div'); const lk = mk('button', { type: 'button', 'data-vo': 'confirm-cancel', text: V.lock_now }); lk.onclick = () => { log('locked'); lock(page, C); }; bar.append(lk);
  card.append(bar); page.append(card);
  // add form
  const f = mk('form', { class: 'vo-vault-add', autocomplete: 'off' });
  const cat = mk('select', { 'aria-label': V.category, name: 'cat' }); CATS.forEach((c) => cat.append(mk('option', { value: c, text: V.categories[c] })));
  const label = mk('input', { type: 'text', 'aria-label': V.label, placeholder: V.label, required: '', maxlength: '60', autocomplete: 'off' });
  const val = mk('input', { type: 'password', 'aria-label': V.value, placeholder: V.value, required: '', maxlength: '120', autocomplete: 'off' });
  const save = mk('button', { type: 'submit', text: V.save_item });
  const lab = (txt, el) => { const l = mk('label', { class: 'vo-vault-f' }, mk('span', { text: txt }), el); return l; };
  f.append(lab(V.category, cat), lab(V.label_visible || V.label, label), lab(V.value_visible || V.value, val), save);
  f.onsubmit = async (e) => { e.preventDefault(); touch(page, C); const { iv, ct } = await enc(val.value); items.push({ id: crypto.randomUUID(), category: cat.value, label: label.value.trim(), mask: mask(val.value), iv, ct, createdAt: Date.now(), source: 'added here' }); await saveItems(items); log('item_added', label.value.trim()); val.value = ''; draw(page, C); };
  page.append(f);
  for (const c of CATS) {
    const rows = items.filter((i) => i.category === c); if (!rows.length) continue;
    const sec = mk('section', { 'aria-label': V.categories[c] }, mk('h3', { text: V.categories[c] }));
    rows.forEach((it) => {
      const out = mk('span', { class: 'vo-vault-val', 'data-masked': 'true', text: it.mask });
      const rv = mk('button', { type: 'button', text: V.reveal }), del = mk('button', { type: 'button', text: V.delete });
      rv.onclick = async () => { touch(page, C); if (out.dataset.masked === 'false') { out.textContent = it.mask; out.dataset.masked = 'true'; rv.textContent = V.reveal; return; } if (!(await K.verify(C, rv))) return; out.textContent = await dec(it); out.dataset.masked = 'false'; rv.textContent = V.hide; log('revealed', it.label); setTimeout(() => { out.textContent = it.mask; out.dataset.masked = 'true'; rv.textContent = V.reveal; }, 15000); };
      del.onclick = async () => { if (!(await K.verify(C, del))) return; items = items.filter((x) => x.id !== it.id); await saveItems(items); log('item_deleted', it.label); draw(page, C); };
      sec.append(mk('div', { class: 'vo-vault-row' }, mk('b', { text: it.label }), out, rv, del));
    });
    page.append(sec);
  }
  const lg = JSON.parse(localStorage.getItem(LOGKEY) || '[]');
  const act = mk('section', { 'aria-label': V.activity }, mk('h3', { text: V.activity }));
  if (!lg.length) act.append(mk('p', { text: V.no_activity })); else { const ul = mk('ul'); lg.slice(0, 10).forEach((e) => ul.append(mk('li', { text: new Date(e.at).toLocaleString() + ' · ' + (V.events[e.event] || e.event) + (e.label ? ' · ' + e.label : '') }))); act.append(ul); }
  page.append(act);
}
/* The Vault page element (hub tab). Fills itself once copy and storage are ready. */
export function vaultPage() {
  const page = mk('div', { class: 'vo-vault-page' });
  copy().then((C) => { if (!C.vault) return; draw(page, C); document.addEventListener('visibilitychange', () => { if (document.hidden && items) { log('auto_locked'); lock(page, C); } }); });
  return page;
}
/* Forget me: clears Liv's notes; also deletes the vault only when the person ticks the separate choice and passes verification. */
export async function forgetMe() {
  const C = await copy(); if (!C.forget) return;
  const F = C.forget;
  const both = mk('input', { type: 'checkbox', id: 'vo-forget-vault' });
  const go = mk('button', { type: 'button', 'data-vo': 'confirm-go', text: F.confirm });
  const cancel = mk('button', { type: 'button', 'data-vo': 'confirm-cancel', text: C.confirm.cancel });
  const status = mk('p', { role: 'status' });
  const card = mk('section', { 'data-vo': 'forget', 'aria-label': F.title }, mk('p', { text: F.body }), disclosure(C), mk('label', { for: 'vo-forget-vault' }, both, mk('span', { text: F.include_vault })), status, go, cancel);
  both.onchange = () => { go.textContent = both.checked ? F.confirm_both : F.confirm; };
  L.openLayer({ title: F.title, content: 'info', extra: card, backLabel: C.layer.back });
  cancel.onclick = () => L.closeLayer();
  const delDb = () => new Promise((res) => { let q; try { q = indexedDB.deleteDatabase('liv.vault'); } catch (_) { return res(false); } q.onsuccess = () => res(true); q.onerror = () => res(false); q.onblocked = () => setTimeout(() => res(false), 4000); /* blocked is not a result: success may still follow once other tabs close */ });
  const run = async () => {
    if (both.checked && !(await K.verify(C, go))) return; // cancel preserves both
    status.textContent = F.pending; go.disabled = true;
    Object.keys(localStorage).filter((k) => k.startsWith('liv.notes') || k === 'dex.mountains.v1' || k === 'dex.mountains.custom.v1').forEach((k) => localStorage.removeItem(k));
    try { indexedDB.deleteDatabase('dex-mountains-custom'); } catch (e) { /* ignore */ }
    let ok = true;
    if (both.checked) {
      key = null; items = null; // release anything this tab holds so the delete is not blocked by us
      ok = await delDb();
      if (ok) { localStorage.removeItem(LOGKEY); setState('empty'); document.querySelectorAll('.vo-vault-page').forEach((p) => p.replaceChildren()); }
    }
    go.disabled = false;
    if (!ok) { status.textContent = F.failed; go.textContent = F.retry; go.dataset.retry = 'true'; return; } // nothing is reported as deleted
    status.textContent = both.checked ? F.done_both : F.done; go.remove(); cancel.textContent = C.dismiss;
  };
  go.onclick = run;
}
