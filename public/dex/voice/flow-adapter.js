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

export function getFlowState() {
  const card = activeCard();
  const stage = ($('#stripStep') || {}).textContent || '';
  const pct = ($('#stripPct') || {}).textContent || '';
  const cur = $('#road .st.cur b');
  const base = { stage: (cur ? cur.textContent : '').trim(), stageOf: stage.trim(), progress: pct.trim() };
  if (!card) return { ...base, step: null, note: 'No step is open right now (the app may be showing a message, the account, or finishing).' };

  const fields = $$('.field', card).map((f) => {
    const el = f.querySelector('input, select, textarea');
    if (!el) return null;
    const id = fieldId(el);
    const label = labelOf(f);
    const sens = isSensitive(id + ' ' + label, el);
    const filled = el.type === 'checkbox' ? el.checked : String(el.value || '').trim() !== '';
    const out = { id, label, kind: el.tagName === 'SELECT' ? 'select' : (el.type || 'text'), sensitive: sens, state: filled ? 'filled' : 'empty' };
    if (el.tagName === 'SELECT') out.options = $$('option', el).map((o) => o.value).filter(Boolean).slice(0, 60);
    if (!sens && filled) out.value = String(el.value);
    const err = f.querySelector('.err');
    if (err && err.textContent.trim()) out.error = err.textContent.trim();
    if (!sens && !filled && el.placeholder) out.hint = el.placeholder;
    return out;
  }).filter(Boolean);

  // Inputs that are not inside a .field (for example a signature line or free text boxes).
  $$('input:not([type=checkbox]):not([type=range]), textarea', card).forEach((el) => {
    if (el.closest('.field')) return;
    const id = fieldId(el) || el.getAttribute('aria-label') || 'input';
    const label = el.getAttribute('aria-label') || el.placeholder || id;
    const sens = isSensitive(id + ' ' + label, el);
    const filled = String(el.value || '').trim() !== '';
    const out = { id, label, kind: el.type || 'text', sensitive: sens, state: filled ? 'filled' : 'empty' };
    if (!sens && filled) out.value = String(el.value);
    fields.push(out);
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

export function setField(id, value) {
  const card = activeCard();
  if (!card) return { ok: false, error: 'no_open_step' };
  const el = card.querySelector('#f_' + CSS.escape(String(id))) || card.querySelector('[id="' + String(id).replace(/"/g, '') + '"]');
  if (!el) return { ok: false, error: 'unknown_field' };
  const f = el.closest('.field');
  const label = f ? labelOf(f) : '';
  if (isSensitive(fieldId(el) + ' ' + label, el)) return { ok: false, error: 'sensitive_field_must_be_typed', action: 'Call request_typed_input and ask the person to type it.' };
  if (el.type === 'checkbox') return { ok: false, error: 'consents_must_be_affirmed_by_the_person' };
  if (el.tagName === 'SELECT') {
    const want = String(value).trim().toLowerCase();
    const opt = $$('option', el).find((o) => o.value.toLowerCase() === want || o.textContent.trim().toLowerCase() === want);
    if (!opt) return { ok: false, error: 'no_such_option' };
    setNative(el, opt.value);
  } else {
    setNative(el, String(value).slice(0, 400));
  }
  const err = f && f.querySelector('.err');
  return { ok: true, id, state: 'filled', error: err && err.textContent.trim() ? err.textContent.trim() : undefined };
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
  const el = card.querySelector('#f_' + CSS.escape(String(id))) || card.querySelector('[id="' + String(id).replace(/"/g, '') + '"]') || card.querySelector('.sigline');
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

export function submitStep() {
  const card = activeCard();
  if (!card) return { ok: false, error: 'no_open_step' };
  const st = getFlowState();
  if (st.hasSensitiveEmpty) return { ok: false, error: 'a_sensitive_field_is_empty', action: 'Ask the person to type it first.' };
  const unaffirmed = (st.consents || []).filter((c) => !c.affirmed);
  if (unaffirmed.length) return { ok: false, error: 'consent_not_affirmed_by_person', consents: unaffirmed.map((c) => c.label) };
  const btn = primaryButton(card);
  if (!btn) return { ok: false, error: 'no_main_button' };
  if (btn.getAttribute('aria-disabled') === 'true') return { ok: false, error: 'not_ready', fields: (st.fields || []).filter((f) => f.state === 'empty' || f.error).map((f) => f.id) };
  btn.click();
  return { ok: true, pressed: btn.textContent.replace(/\s+/g, ' ').trim(), note: 'Call get_flow_state after a moment to see the next step.' };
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
