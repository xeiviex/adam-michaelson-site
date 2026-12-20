/* Flow adapter: lets Liv read and drive the enrollment screen through the DOM, with the guards from spec 5.5 and 6.3.
   Owner: Claude. Sensitive values are never returned: they show as "filled" or "empty". */

const SENSITIVE = /ssn|social security|dob|birth|income|salary|pay\s?stub|routing|account\s?(number|no)|acct|card\s?(number|no)|credit card number|cvv|cvc|security code|\bpin\b|passcode|password|one[- ]time|\botp\b|verification code|signature|sign(ed)?\b.*name|full name to sign|sigline|license|passport|\bid number/i;

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

export function activeCard() {
  const cards = $$('#stream .card').filter((c) => !c.classList.contains('out') && !c.classList.contains('done-ok') && !c.inert && c.isConnected);
  return cards.length ? cards[cards.length - 1] : null;
}

function labelOf(field) {
  const l = field.querySelector('label');
  return (l ? l.textContent : (field.querySelector('.flabel') || {}).textContent || '').replace(/\s+/g, ' ').trim();
}

function fieldId(el) { return (el.id || '').replace(/^f_/, '') || el.getAttribute('name') || ''; }

export function isSensitive(idOrLabel, el) {
  const t = String(idOrLabel || '');
  if (SENSITIVE.test(t)) return true;
  if (el && (el.classList.contains('sigline') || /sign/i.test(el.getAttribute('aria-label') || '') || el.type === 'password')) return true;
  return false;
}

function questionText(card) {
  const turn = card.closest('.turn') || card.parentElement;
  const q = turn && turn.querySelector('.q');
  return q ? q.textContent.replace(/\s+/g, ' ').trim() : '';
}

function primaryButton(card) {
  const btns = $$('button.btn', card).filter((b) => !b.classList.contains('line') && !b.classList.contains('ghost') && !b.classList.contains('lnk') && !b.hidden);
  return btns.length ? btns[btns.length - 1] : null;
}


let autoId = 0;
function controls(card) {
  return $$('input:not([type=checkbox]):not([type=hidden]):not([type=radio]), select, textarea', card).filter((el) => !el.disabled && el.type !== 'button');
}
function ctlId(el) {
  const own = fieldId(el);
  if (own) return own;
  if (!el.dataset.voId) el.dataset.voId = 'c' + (++autoId);
  return el.dataset.voId;
}
function ctlLabel(el, f) {
  return (f ? labelOf(f) : '') || el.getAttribute('aria-label') || el.placeholder || (el.closest('.slider') && (el.closest('.slider').querySelector('.flabel') || {}).textContent) || ctlId(el);
}
function findCtl(card, id) {
  const want = String(id);
  return controls(card).find((el) => ctlId(el) === want) || card.querySelector('#f_' + CSS.escape(want));
}

export function getFlowState() {
  const card = activeCard();
  const stage = ($('#stripStep') || {}).textContent || '';
  const pct = ($('#stripPct') || {}).textContent || '';
  const cur = $('#road .st.cur b');
  const base = { stage: (cur ? cur.textContent : '').trim(), stageOf: stage.trim(), progress: pct.trim() };
  if (!card) return { ...base, step: null, note: 'No step is open right now (the app may be showing a message, the account, or finishing).' };

  const fields = controls(card).map((el) => {
    const f = el.closest('.field');
    const id = ctlId(el);
    const label = ctlLabel(el, f);
    const sens = isSensitive(id + ' ' + label, el);
    const isRange = el.type === 'range';
    const filled = isRange ? true : String(el.value || '').trim() !== '';
    const out = { id, label, kind: el.tagName === 'SELECT' ? 'select' : (el.type || 'text'), sensitive: sens, state: filled ? 'filled' : 'empty' };
    if (el.tagName === 'SELECT') out.options = $$('option', el).map((o) => o.value).filter(Boolean).slice(0, 60);
    if (isRange) Object.assign(out, { min: Number(el.min), max: Number(el.max), step: Number(el.step) || 1 });
    if (!sens && filled) out.value = String(el.value);
    const err = f && f.querySelector('.err');
    if (err && err.textContent.trim()) out.error = err.textContent.trim();
    if (!sens && !filled && el.placeholder) out.hint = el.placeholder;
    return out;
  });

  const choices = $$('.choice button, .seg button', card).map((b) => ({
    label: b.textContent.replace(/\s+/g, ' ').trim(),
    selected: b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true'
  })).filter((c) => c.label);

  const consents = $$('input[type=checkbox]', card).map((cb) => {
    const lab = cb.closest('label') || (cb.id && $('label[for="' + cb.id + '"]', card));
    return { label: lab ? lab.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) : 'checkbox', affirmed: cb.checked, note: 'The person must tap this themselves.' };
  });

  const btn = primaryButton(card);
  return {
    ...base,
    step: questionText(card) || base.stage,
    fields, choices, consents,
    mainButton: btn ? { label: btn.textContent.replace(/\s+/g, ' ').trim(), ready: btn.getAttribute('aria-disabled') !== 'true' } : null,
    hasSensitiveEmpty: fields.some((f) => f.sensitive && f.state === 'empty')
  };
}

function setNative(el, value) {
  const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  setter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function parseNum(v) {
  let t = String(v).toLowerCase().replace(/[$,\s]/g, '');
  let m = 1;
  if (/k$/.test(t)) { m = 1e3; t = t.slice(0, -1); } else if (/m$/.test(t)) { m = 1e6; t = t.slice(0, -1); }
  const n = parseFloat(t); return Number.isFinite(n) ? n * m : NaN;
}
export function setField(id, value) {
  const card = activeCard();
  if (!card) return { ok: false, error: 'no_open_step' };
  const el = findCtl(card, id);
  if (!el) return { ok: false, error: 'unknown_field', fields: controls(card).map(ctlId) };
  const f = el.closest('.field');
  const label = ctlLabel(el, f);
  if (isSensitive(ctlId(el) + ' ' + label, el)) return { ok: false, error: 'sensitive_field_must_be_typed', action: 'Call request_typed_input and ask the person to type it.' };
  if (el.type === 'range') {
    const n = parseNum(value); if (!Number.isFinite(n)) return { ok: false, error: 'not_a_number' };
    const min = Number(el.min), max = Number(el.max), step = Number(el.step) || 1;
    const v = Math.min(max, Math.max(min, Math.round((n - min) / step) * step + min));
    setNative(el, String(v));
    return { ok: true, id: ctlId(el), set_to: v, clamped: v !== n || undefined };
  }
  if (el.tagName === 'SELECT') {
    const want = String(value).trim().toLowerCase();
    const opt = $$('option', el).find((o) => o.value.toLowerCase() === want || o.textContent.trim().toLowerCase() === want);
    if (!opt) return { ok: false, error: 'no_such_option' };
    setNative(el, opt.value);
  } else {
    setNative(el, String(value).slice(0, 400));
  }
  const err = f && f.querySelector('.err');
  return { ok: true, id: ctlId(el), state: 'filled', error: err && err.textContent.trim() ? err.textContent.trim() : undefined };
}

export function chooseOption(label) {
  const card = activeCard();
  if (!card) return { ok: false, error: 'no_open_step' };
  const want = String(label).trim().toLowerCase();
  const btns = $$('.choice button, .seg button', card);
  const hit = btns.find((b) => b.textContent.replace(/\s+/g, ' ').trim().toLowerCase() === want) || btns.find((b) => b.textContent.toLowerCase().includes(want));
  if (!hit) return { ok: false, error: 'no_such_choice' };
  hit.click();
  return { ok: true, chose: hit.textContent.replace(/\s+/g, ' ').trim() };
}

export function requestTypedInput(id) {
  const card = activeCard();
  if (!card) return { ok: false, error: 'no_open_step' };
  const el = findCtl(card, id) || card.querySelector('.sigline');
  $$('[data-sensitive-wait]').forEach((n) => n.removeAttribute('data-sensitive-wait'));
  if (!el) return { ok: false, error: 'unknown_field' };
  el.setAttribute('data-sensitive-wait', '');
  const field = el.closest('.field');
  if (field) field.setAttribute('data-sensitive-wait', '');
  try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* ignore */ }
  try { el.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  document.dispatchEvent(new CustomEvent('vo:sensitive-wait', { detail: { id } }));
  return { ok: true, waiting_for_person_to_type: id };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export function screenKey() { const c = activeCard(); return c ? questionText(c) + '|' + (($('#stripStep') || {}).textContent || '') : ''; }

export async function submitStep() {
  const card = activeCard();
  if (!card) return { ok: false, error: 'no_open_step' };
  const st = getFlowState();
  if (st.hasSensitiveEmpty) return { ok: false, error: 'a_sensitive_field_is_empty', action: 'Ask the person to type it first.' };
  const unaffirmed = (st.consents || []).filter((c) => !c.affirmed);
  if (unaffirmed.length) return { ok: false, error: 'consent_not_affirmed_by_person', consents: unaffirmed.map((c) => c.label) };
  const btn = primaryButton(card);
  if (!btn) return { ok: false, error: 'no_main_button' };
  if (btn.getAttribute('aria-disabled') === 'true') return { ok: false, error: 'not_ready', fields: (st.fields || []).filter((f) => f.state === 'empty' || f.error).map((f) => f.id) };
  const before = screenKey();
  btn.click();
  // wait for the next screen so Liv can ask its question right away
  for (let i = 0; i < 40; i++) { await sleep(100); const k = screenKey(); if (k && k !== before) break; }
  await sleep(350);
  const next = getFlowState();
  return { ok: true, now_on_screen: next, instruction: 'Do not mention that the step was completed. Ask the question shown in now_on_screen.step, naturally, in your own words, and offer to fill it for them.' };
}

/* A short, non-sensitive summary of the screen used when a session starts. */
export function contextSummary() {
  const s = getFlowState();
  if (!s.step) return s.note || '';
  const empties = (s.fields || []).filter((f) => f.state === 'empty').map((f) => f.label + (f.sensitive ? ' (type)' : ''));
  return `Stage: ${s.stage || s.stageOf}. Step: ${s.step}. Open fields: ${empties.join(', ') || 'none'}. Main button: ${s.mainButton ? s.mainButton.label : 'none'}.`;
}

/* Redaction for captions and logs (spec 5.5). Conservative: long digit runs, SSN and DOB shapes, card-like groups. */
export function redact(text) {
  let t = String(text || '');
  let hit = false;
  const sub = (re, r) => { t = t.replace(re, () => { hit = true; return r; }); };
  sub(/\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g, '[hidden]');
  sub(/\b(?:\d[ -]?){13,19}\b/g, '[hidden]');
  sub(/\b\d{9,}\b/g, '[hidden]');
  sub(/\b(0?[1-9]|1[0-2])[\/\-](0?[1-9]|[12]\d|3[01])[\/\-](19|20)?\d{2}\b/g, '[hidden]');
  return { text: t, hit };
}
