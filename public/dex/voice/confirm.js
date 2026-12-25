/* Confirmation cards and Face ID (spec 5.6, Group D). Owner: Claude.
   Money moves and settlement approval need Face ID (WebAuthn user verification where the device has it; otherwise a labelled prototype stand-in).
   Speech and passcode never approve a transfer or settlement. A goal reorder can be confirmed by tap or by an explicit spoken yes.
   Verification alone never means the transaction posted. */
const TK = (e, p) => { try { window.DexAnalytics && window.DexAnalytics.track(e, p); } catch (_) {} };
import * as L from './layer.js';

const mk = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'text') n.textContent = v; else n.setAttribute(k, v); } kids.forEach((k) => k && n.append(k)); return n; };
const B = document.body;
let pending = null; // { kind, resolve, el, goBtn }
let fd = null;

export function abortFaceId() { if (fd) { fd.dispatchEvent(new Event('cancel', { cancelable: true })); } }
export function hasPending() { return !!pending; }
export function pendingKind() { return pending ? pending.kind : null; }

/* kind: 'transfer' | 'offer' | 'goal'. amount, rows and notice are caller values only. Returns a promise: {status:'confirmed'|'canceled'}. */
export function propose({ kind, title, amount, rows = [], moved, notice, copy, onDone }) {
  const C = copy;
  const sum = mk('div', { 'data-vo': 'confirm-summary' });
  if (amount) sum.append(mk('strong', { text: amount }));
  if (rows.length) { const dl = mk('dl'); const mv = moved ? String(moved).toLowerCase() : ''; rows.forEach((r) => { const em = mv && String(r.label).toLowerCase() === mv ? { 'data-emph': 'true' } : {}; dl.append(mk('dt', { text: r.label, ...em }), mk('dd', { text: r.value == null ? C.layer.nodata : String(r.value), ...em })); }); sum.append(dl); }
  if (notice) sum.append(mk('small', { text: notice }));
  const money = kind !== 'goal';
  const go = mk('button', { type: 'button', 'data-vo': 'confirm-go', text: money ? C.confirm.go : (C.confirm.save_order || C.confirm.save) });
  const cancel = mk('button', { type: 'button', 'data-vo': 'confirm-cancel', text: C.confirm.cancel });
  const card = mk('section', { 'data-vo': 'confirm', 'aria-label': title }, sum);
  if (!money) card.append(mk('small', { text: C.confirm.voice_hint }));
  else if (C.confirm.prototype_note) card.append(mk('small', { text: C.confirm.prototype_note }));
  card.append(go, cancel);
  L.openLayer({ title, content: kind, extra: card, backLabel: C.layer.back });
  return new Promise((resolve) => {
    const done = (status) => { pending = null; resolve({ status }); if (onDone) onDone(status); };
    pending = { kind, el: card, go, done };
    cancel.onclick = () => { L.closeLayer(); done('canceled'); };
    go.onclick = async () => {
      if (!money) { L.closeLayer(); return done('confirmed'); }
      const ok = await faceId(C, go);
      if (ok) { L.closeLayer(); done(ok === 'simulated' ? 'simulated' : 'confirmed'); }
      // on cancel the proposal is kept and focus returns to the original action
    };
    // closing the layer any other way (Escape, X) cancels the proposal
    document.addEventListener('vo:layer-closed', () => { if (pending && pending.el === card) done('canceled'); }, { once: true });
  });
}

/* Spoken yes: only for goal reorders. */
export function spokenConfirm() {
  if (pending && pending.kind === 'goal') { pending.go.click(); return true; }
  return false;
}

let vctl = null;
async function platformVerify() {
  if (vctl) vctl.abort(); vctl = new AbortController(); const signal = vctl.signal;
  try {
    if (!(window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())) return 'unsupported';
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const key = 'liv.proto.cred';
    const stored = localStorage.getItem(key);
    if (stored) {
      const id = Uint8Array.from(atob(stored), (c) => c.charCodeAt(0));
      await navigator.credentials.get({ publicKey: { challenge, allowCredentials: [{ id, type: 'public-key', transports: ['internal'] }], userVerification: 'required', timeout: 60000 }, signal });
    } else {
      const cred = await navigator.credentials.create({ publicKey: { challenge, rp: { name: 'Prototype' }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'prototype', displayName: 'Prototype user' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 }, signal });
      localStorage.setItem(key, btoa(String.fromCharCode(...new Uint8Array(cred.rawId))));
    }
    return 'ok';
  } catch (e) { return 'failed'; }
}

export const verify = (C, returnTo) => faceId(C, returnTo);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function faceId(C, returnTo) {
  for (;;) {
    fd = mk('dialog', { 'data-vo': 'faceid', 'aria-labelledby': 'vo-fd-title', 'aria-describedby': 'vo-fd-body' });
    const title = mk('h2', { 'data-vo': 'sheet-title', id: 'vo-fd-title', text: C.faceid.title });
    const body = mk('p', { 'data-vo': 'sheet-body', id: 'vo-fd-body', role: 'status', text: C.faceid.waiting });
    const actions = mk('div', { class: 'vo-fd-actions' });
    fd.append(title, body, actions);
    document.body.append(fd);
    B.dataset.faceid = 'waiting'; TK('faceid_prompt', { step_id: String((pending && pending.kind) || 'verify') });
    fd.showModal();
    // R-012: a visible Cancel while waiting (also on unsupported devices); Escape does the same. Stale completions are ignored.
    const cancelWait = mk('button', { type: 'button', 'data-vo': 'confirm-cancel', text: C.confirm.cancel });
    actions.append(cancelWait);
    const result = await Promise.race([platformVerify(), new Promise((r) => { cancelWait.onclick = () => r('canceled'); fd.addEventListener('cancel', (e) => { e.preventDefault(); r('canceled'); }, { once: true }); })]);
    let outcome = result; TK('faceid_result', { outcome: String(result) });
    if (result === 'unsupported') {
      // R-011: never report verified identity from a timer. Say so, and offer an explicitly simulated walkthrough.
      B.dataset.faceid = 'failed'; title.textContent = C.faceid.unavailable_title; body.textContent = C.faceid.unavailable_body;
      actions.textContent = '';
      const sim = mk('button', { type: 'button', 'data-vo': 'sheet-primary', text: C.faceid.simulate });
      const cancel2 = mk('button', { type: 'button', 'data-vo': 'confirm-cancel', text: C.confirm.cancel });
      actions.append(sim, cancel2); sim.focus();
      const pick = await new Promise((res) => { sim.onclick = () => res('simulated'); cancel2.onclick = () => res('canceled'); fd.addEventListener('cancel', (e) => { e.preventDefault(); res('canceled'); }, { once: true }); });
      if (pick === 'simulated') { closeFd(returnTo, false); return 'simulated'; }
      closeFd(returnTo, true); return false;
    }
    if (outcome === 'ok') {
      B.dataset.faceid = 'success'; title.textContent = C.faceid.success_title; body.textContent = C.faceid.success_body; actions.textContent = '';
      await sleep(800); closeFd(returnTo, false); return true;
    }
    if (outcome === 'canceled') { if (vctl) vctl.abort(); closeFd(returnTo, true); return false; }
    // failed: offer retry or cancel, keep the proposal
    B.dataset.faceid = 'failed'; title.textContent = C.faceid.failed_title; body.textContent = C.faceid.failed; actions.textContent = '';
    const choice = await new Promise((res) => {
      const retry = mk('button', { type: 'button', 'data-vo': 'sheet-primary', text: C.faceid.retry });
      const cancel = mk('button', { type: 'button', 'data-vo': 'confirm-cancel', text: C.confirm.cancel });
      actions.append(retry, cancel); retry.focus();
      retry.onclick = () => res('retry'); cancel.onclick = () => res('cancel');
      fd.addEventListener('cancel', (e) => { e.preventDefault(); res('cancel'); }, { once: true });
    });
    closeFd(returnTo, choice === 'cancel');
    if (choice === 'cancel') return false;
  }
}
function closeFd(returnTo, restore) {
  if (fd) { try { fd.close(); } catch (_) {} fd.remove(); fd = null; }
  B.dataset.faceid = 'idle';
  if (restore && returnTo && returnTo.isConnected) returnTo.focus({ preventScroll: true });
}
