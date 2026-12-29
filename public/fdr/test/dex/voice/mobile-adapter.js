/* Flow adapter for /achieve/mobile (the iMessage-style prototype). Same contract as flow-adapter.js:
   Liv reads the open message step and drives it through the page's own controls. Sensitive values never come back. */
import { isSensitive, redact as redact0 } from './flow-adapter.js';

const P = () => window.__liv;
const $ = (s, r) => (r || document).querySelector(s);
const norm = (t) => String(t || '').replace(/\s+/g, ' ').trim();

function question() {
  const bots = Array.from(document.querySelectorAll('[role=log] .b:not(.me)'));
  const last = bots[bots.length - 1];
  return last ? norm(last.textContent) : '';
}
function options() {
  return Array.from(P().choices.querySelectorAll('button:not(.aux)')).filter((b) => norm(b.textContent)).map((b) => ({ label: norm(b.textContent), selected: b.getAttribute('aria-pressed') === 'true', disabled: b.disabled, primary: b.classList.contains('primary'), el: b }));
}
function setNative(el, value) {
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

export { isSensitive };
export function redact(t) { return redact0(t); }

export function getFlowState() {
  const p = P(); if (!p) return { step: null, note: 'The messages app is not ready.' };
  const k = p.k, q = question();
  const base = { stage: (p.stages[k] || '').trim(), stageOf: k, progress: '' };
  if (p.busy) return { ...base, step: null, note: 'Liv is still replying on screen. Wait a moment.' };
  const opts = options();
  const isTyped = p.typedNow;
  const sens = isTyped && isSensitive(k + ' ' + q, p.field);
  const filled = !!p.field.value.trim();
  const fields = isTyped ? [{ id: 'message', label: q.slice(0, 120), kind: 'text', sensitive: sens, state: filled ? 'filled' : 'empty', ...(!sens && filled ? { value: p.field.value } : {}), ...(!sens && !filled && opts[0] ? { hint: opts[0].label } : {}) }] : [];
  const choices = opts.map((o) => ({ label: o.label, selected: o.selected }));
  const primary = opts.find((o) => o.primary);
  return { ...base, step: q.slice(0, 400) || base.stage, fields, choices, consents: [],
    mainButton: isTyped ? { label: 'Send', ready: filled } : primary ? { label: primary.label, ready: !primary.disabled } : null,
    hasSensitiveEmpty: fields.some((f) => f.sensitive && f.state === 'empty') };
}

export function setField(id, value) {
  const p = P(); if (!p || !p.typedNow) return { ok: false, error: 'no_open_step', note: 'This step has no text field. Use choose_option.' };
  if (isSensitive(p.k + ' ' + question(), p.field)) return { ok: false, error: 'sensitive_field_must_be_typed', action: 'Call request_typed_input and ask the person to type it.' };
  p.pause(); setNative(p.field, String(value).slice(0, 240));
  return { ok: true, id: 'message', state: 'filled' };
}

/* The page ignores taps while it is still typing its last reply, so wait for it, tap, then confirm the screen really changed. */
export async function chooseOption(label) {
  const p = P(); if (!p) return { ok: false, error: 'no_open_step' };
  for (let i = 0; i < 40 && p.busy; i++) await sleep(100);
  if (p.busy) return { ok: false, error: 'still_replying', action: 'Wait a moment and try again.' };
  p.pause();
  const want = norm(label).toLowerCase(), opts = options().filter((o) => !o.disabled);
  const hit = opts.find((o) => o.label.toLowerCase() === want) || opts.find((o) => o.label.toLowerCase().includes(want));
  if (!hit) return { ok: false, error: 'no_such_choice', available: opts.map((o) => o.label) };
  if (/face id|securely|secure plaid/i.test(hit.label)) return { ok: false, error: 'face_id_must_be_confirmed_by_the_person', action: 'Tell the person to tap this button themselves; a secure page confirms it.' };
  const before = screenKey(), wasSel = hit.selected, bubbles = document.querySelectorAll('[role=log] .b').length;
  hit.el.click();
  for (let i = 0; i < 50; i++) {
    await sleep(100);
    if (hit.el.isConnected && hit.el.getAttribute('aria-pressed') === 'true' !== wasSel) return { ok: true, chose: hit.label, toggled: true, now_on_screen: getFlowState() };
    if (document.querySelectorAll('[role=log] .b').length > bubbles && !p.busy) break;
    if (!p.busy && screenKey() !== before) break;
  }
  await sleep(300);
  if (screenKey() === before && document.querySelectorAll('[role=log] .b').length === bubbles) return { ok: false, error: 'selection_did_not_apply', action: 'Nothing changed on screen. Check get_flow_state and try again, or ask the person to tap it.' };
  return { ok: true, chose: hit.label, now_on_screen: getFlowState(), instruction: 'Do not say the selection was made. Ask the question in now_on_screen.step, naturally.' };
}

export function requestTypedInput() {
  const p = P(); if (!p) return { ok: false, error: 'no_open_step' };
  p.pause();
  p.field.setAttribute('data-sensitive-wait', '');
  try { p.field.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  document.dispatchEvent(new CustomEvent('vo:sensitive-wait', { detail: { id: 'message' } }));
  return { ok: true, waiting_for_person_to_type: 'message' };
}

export function screenKey() { const p = P(); return p ? (p.k || '') + '|' + question().slice(0, 80) : ''; }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function submitStep() {
  const p = P(); if (!p) return { ok: false, error: 'no_open_step' };
  for (let i = 0; i < 40 && p.busy; i++) await sleep(100);
  const st = getFlowState();
  if (st.hasSensitiveEmpty) return { ok: false, error: 'a_sensitive_field_is_empty', action: 'Ask the person to type it first.' };
  const before = screenKey();
  p.pause();
  if (p.typedNow) {
    if (!p.field.value.trim()) return { ok: false, error: 'not_ready', fields: ['message'] };
    p.field.closest('form').requestSubmit();
  } else {
    const prim = options().find((o) => o.primary && !o.disabled);
    if (!prim) return { ok: false, error: 'no_main_button', note: 'Use choose_option with one of the choices.' };
    if (/face id|securely|secure plaid/i.test(prim.label)) return { ok: false, error: 'face_id_must_be_confirmed_by_the_person', action: 'Tell the person to tap the button; Face ID confirms it.' };
    prim.el.click();
  }
  for (let i = 0; i < 50; i++) { await sleep(100); const k = screenKey(); if (k && k !== before && !p.busy) break; }
  await sleep(300);
  return { ok: true, now_on_screen: getFlowState(), instruction: 'Do not mention that the step was completed. Ask the question shown in now_on_screen.step, naturally, in your own words, and offer to fill it for them.' };
}

export function contextSummary() {
  const s = getFlowState(); if (!s.step) return s.note || '';
  const empties = (s.fields || []).filter((f) => f.state === 'empty').map((f) => f.label + (f.sensitive ? ' (type)' : ''));
  return `Stage: ${s.stage || s.stageOf}. Step: ${s.step}. Open fields: ${empties.join(', ') || 'none'}. Main button: ${s.mainButton ? s.mainButton.label : 'none'}.`;
}
export function activeCard() { return null; }
