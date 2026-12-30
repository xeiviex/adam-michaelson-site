/* Embedded cards for the Freedom Debt Relief assistant prototype. Every card carries Freedom Debt Relief attribution in its header.
   Each renderer takes (step, ctx) and returns { el, wait?, auto? }:
     wait   a promise that resolves when the person finishes the card (cards without one do not block the conversation)
     auto   how auto-play completes it, the way a person would. It gets A = { pause, tap, type, slide }.
   ctx = { val (resolve copy that may be a function of state), S (state), pick (choose an offer), pause (a cancellable sleep) } */
import { h, $, $$, icon, ico, LEAF, reduced, rich } from './kit.js?v=rel1230f';
import { BANKS, BRAND, FOUND, LEGAL, M, money, lenderIcon, totalOf } from './data.js';
<<<<<<< HEAD
import * as FEES from '../../dex/fees.js?v=rel1230f';
import { compare, OPTIONS, PARTNER, LOAN_PATH, recommend } from '../../dex/compare.js?v=rel1230f';
=======
import { compare, OPTIONS, PARTNER, LOAN_PATH, recommend } from '../../dex/compare.js?v=rel1230b';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa

const check = (size) => icon('check', size || 14, 2.6);

function shell(step, ctx, cls, ...body) {
  const context = ctx.val(step.context) || '';
  const el = h('section', { class: 'ltc ' + (cls || ''), 'aria-label': BRAND.name + ': ' + context },
    h('header', { class: 'ltc-h' }, h('img', { src: LEAF, alt: '', width: 16, height: 16 }), h('b', null, BRAND.name), context && h('span', { class: 'ltc-c' }, context), h('span', { class: 'ltc-m', title: 'Connected through the Model Context Protocol' }, 'via MCP')),
    h('div', { class: 'ltc-b' }, body));
  const foot = ctx.val(step.foot);
  if (foot || step.credit) el.append(h('footer', { class: 'ltc-f' }, foot && h('span', null, foot), step.credit && h('span', { class: 'qw' }, step.credit)));
  return el;
}
const logo = (o) => (lenderIcon(o.name)
  ? h('span', { class: 'lg' }, h('img', { src: lenderIcon(o.name), alt: '', loading: 'lazy' }))
  : h('span', { class: 'lg mono', style: 'color:#25408F' }, o.name[0]));
/* Change-an-answer copy (design studio, Change-an-answer-v1). */
export const EDS = { change: 'Change', changeLabel: (f) => 'Change answer: ' + f, later: 'Later steps will update when you save.', save: 'Save changes', cancel: 'Cancel',
  beforeSign: 'If your plan changes, you’ll need to sign again.', beforePay: 'If your payment details change, you’ll need to confirm your payments again.', beforeBoth: 'If your plan changes, you’ll need to sign again and confirm your payments.',
  title: 'Edit answer', saved: 'Answer updated', discard: 'Discard changes?', keep: 'Keep editing', discardAction: 'Discard changes', monthly: 'Estimated monthly deposit', delta: (f, a, b) => f + ' changed from ' + a + ' to ' + b + '.', sign: 'You’ll need to sign again.', pay: 'You’ll need to confirm your payments again.', both: 'You’ll need to sign again and confirm your payments.', noPayment: 'Saving this answer didn’t authorize a payment.' };
/* Opened to change an earlier answer: Save changes and Cancel, what happens to later steps, and whether signing or payments will be asked again. */
const editUi = (el, btn, ctx, cancel) => {
  if (!ctx.edit) return;
  if (btn) btn.textContent = EDS.save;
  const i = ctx.editInfo || {}, body = $('.ltc-b', el);
  const snap = () => JSON.stringify([$$('input,select,textarea', el).map((e) => (e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value)), $$('.chip,.sgb,.opt', el).map((b) => b.classList.contains('on') || b.classList.contains('sel') || b.getAttribute('aria-pressed') === 'true'), $$('.dbt-row, .dbt', el).length]);
  let base = null;
  setTimeout(() => { base = snap(); const f = $('input:not([type=hidden]),select,textarea', el); if (f && !f.disabled) { try { f.focus({ preventScroll: true }); } catch { /* ignore */ } } }, 80);
  const leave = () => { cancel(); const c = $('.chg', el); if (c) { try { c.focus({ preventScroll: true }); } catch { /* ignore */ } } };
  const ask = () => {
    if (base === null || snap() === base) return leave();
    if ($('.edit-discard', el)) return;
    const d = h('div', { class: 'edit-discard', role: 'alertdialog', 'aria-label': EDS.discard }, h('b', null, EDS.discard),
      h('button', { type: 'button', class: 'btn sm', onclick: () => { d.remove(); const f = $('input,select,textarea', el); if (f) f.focus(); } }, EDS.keep),
      h('button', { type: 'button', class: 'btn ghost sm', onclick: () => { d.remove(); leave(); } }, EDS.discardAction));
    body.append(d); $('button', d).focus();
  };
  body.prepend(h('div', { class: 'edit-title' }, EDS.title));
  if (i.sign || i.pay) body.append(h('p', { 'data-edit': 'resign', class: 'edit-resign' }, i.sign && i.pay ? EDS.beforeBoth : i.sign ? EDS.beforeSign : EDS.beforePay));
  body.append(h('div', { class: 'edit-actions' }, h('button', { type: 'button', class: 'btn ghost sm', 'data-edit-cancel': '', onclick: ask }, EDS.cancel)), h('p', { class: 'edit-hint' }, EDS.later));
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.classList.contains('locked')) { e.preventDefault(); ask(); } });
};
const doneLine = (text) => h('div', { class: 'done-line' }, h('span', { class: 'dl-ic', html: check(12) }), text);
function lock(el, btn, text) {
  el.classList.add('locked');
  $$('.edit-actions, .edit-resign, .edit-hint, .edit-title, .edit-discard', el).forEach((n) => n.remove());
  $$('button, input', el).forEach((b) => { b.disabled = true; });
  if (btn) btn.replaceWith(doneLine(text));
  /* A Change control on answered cards: it rewinds to this step and replays forward (app.js, rewind). */
  if (el.__chg && !$('.chg', el)) $('.ltc-b', el).append(h('button', { type: 'button', class: 'chg', 'data-edit': 'answer', 'aria-label': EDS.changeLabel(($('h3', el) || {}).textContent || ''), onclick: el.__chg }, EDS.change));
}

/* ---------- pre-filled application review ---------- */
export function review(step, ctx) {
  let go;
  const wait = new Promise((r) => { go = r; });
  const btn = h('button', { type: 'button', class: 'btn', onclick: () => { lock(el, btn, step.done || 'Confirmed'); go({}); } }, step.cta);
  const el = shell(step, ctx, 'review', h('h3', null, ctx.val(step.title)),
    h('dl', { class: 'kv' }, ctx.val(step.rows).map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, v)))), btn);
  return { el, wait, auto: async (A) => { await A.pause(2200); await A.tap(btn); } };
}

/* ---------- forms: only what the assistant would not already know ---------- */
function accountField(f, ctx, set) {
  const wrap = h('div', { class: 'accts', role: 'radiogroup', 'aria-label': ctx.val(f.label) });
  f.ids.forEach((id) => {
    const b = BANKS.find((x) => x.id === id);
    const btn = h('button', { type: 'button', class: 'acct', role: 'radio', 'aria-checked': 'false', 'data-v': id, onclick: () => { $$('.acct', wrap).forEach((x) => x.setAttribute('aria-checked', String(x === btn))); set(id); } },
      (lenderIcon(b.bank) ? h('span', { class: 'ac-ic logo' }, h('img', { src: lenderIcon(b.bank), alt: '' })) : h('span', { class: 'ac-ic', html: icon('bank', 18) })), h('span', { class: 'ac-n' }, h('b', null, b.bank + ' ' + b.name), h('small', null, '••' + b.last4)), h('span', { class: 'ac-b' }, money((f.balances && f.balances[id]) || b.balance, 2)), h('span', { class: 'radio' }));
    wrap.append(btn);
  });
  return wrap;
}
const fmtVal = (f, v) => (f.fmt === 'money' ? money(v) : String(v));
/* what a text field does to what is typed */
const FMT = {
  phone: (s) => { const d = s.replace(/\D/g, '').slice(0, 10); return d.length > 6 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : d.length > 3 ? '(' + d.slice(0, 3) + ') ' + d.slice(3) : d; },
  dob: (s) => { const d = s.replace(/\D/g, '').slice(0, 8); return d.length > 4 ? d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4) : d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; },
  zip: (s) => s.replace(/\D/g, '').slice(0, 5),
  state: (s) => s.replace(/[^a-zA-Z]/g, '').slice(0, 2).toUpperCase(),
  ssn: (s) => { const d = s.replace(/\D/g, '').slice(0, 9); return d.length > 5 ? d.slice(0, 3) + '-' + d.slice(3, 5) + '-' + d.slice(5) : d.length > 3 ? d.slice(0, 3) + '-' + d.slice(3) : d; },
};
const noteEl = (f, ctx) => h('div', { class: 'nt ' + (f.kind || 'soft') }, f.secure && ico('lock', 15, 2), h('span', null, rich(String(ctx.val(f.text)))));
export function form(step, ctx) {
  const values = {}, need = new Set(), autos = [], valid = {}, pf = ctx.prefill || {};
  let go, btn, liveEl;
  const wait = new Promise((r) => { go = r; });
  const okAll = () => [...need].every((k) => values[k] != null && values[k] !== '' && values[k] !== false && (!valid[k] || valid[k](values[k])));
  const paintLive = () => { const n = step.live.calc(values); liveEl.querySelector('b').textContent = money(n); liveEl.classList.toggle('neg', n < 0); };
  const refresh = () => { if (btn) btn.disabled = !okAll(); if (liveEl) paintLive(); };
  const set = (k) => (v) => { values[k] = v; refresh(); };
  const fields = step.fields.map((f, fi) => {
    if (f.type === 'note') return h('div', { class: 'fld', style: '--d:' + fi }, noteEl(f, ctx));
    const label = ctx.val(f.label), id = 'f' + Math.random().toString(36).slice(2, 8);
    let body;
    if (f.type === 'slider') {
      const v0 = pf[f.k] != null ? pf[f.k] : f.value;
      values[f.k] = v0;
      const out = h('output', { class: 'sl-v', for: id }, fmtVal(f, v0));
      const inp = h('input', { type: 'range', id, min: f.min, max: f.max, step: f.step, value: v0, 'aria-label': label });
      const plus = f.max === 100000 ? '+' : '';
      const paint = () => { inp.style.setProperty('--p', ((inp.value - f.min) / (f.max - f.min)) * 100 + '%'); out.textContent = fmtVal(f, inp.value) + (Number(inp.value) >= f.max ? plus : ''); values[f.k] = Number(inp.value); refresh(); };
      inp.addEventListener('input', paint); paint();
      body = h('div', { class: 'sl' }, out, inp, h('div', { class: 'sl-r' }, h('span', null, fmtVal(f, f.min)), h('span', null, fmtVal(f, f.max) + plus)));
      if (pf[f.k] == null) autos.push(async (A) => { await A.slide(inp, f.auto); });
    } else if (f.type === 'chips') {
      need.add(f.k);
      const opts = ctx.val(f.options);
      const wrap = h('div', { class: 'chips', role: 'radiogroup', 'aria-label': label });
      opts.forEach((o) => { const b = h('button', { type: 'button', class: 'chip', role: 'radio', 'aria-checked': 'false', onclick: () => { $$('.chip', wrap).forEach((x) => x.setAttribute('aria-checked', String(x === b))); set(f.k)(o); } }, o); wrap.append(b); });
      body = wrap;
      const pre = pf[f.k] != null ? pf[f.k] : f.preset;
      if (pre != null) { const pi = typeof pre === 'number' ? pre : opts.indexOf(pre); if (pi >= 0 && wrap.children[pi]) { wrap.children[pi].setAttribute('aria-checked', 'true'); values[f.k] = opts[pi]; } }
      else autos.push(async (A) => { await A.tap(wrap.children[f.auto || 0]); });
    } else if (f.type === 'account') {
      need.add(f.k);
      body = accountField(f, ctx, set(f.k));
      autos.push(async (A) => { await A.tap($('[data-v="' + f.auto + '"]', body)); });
    } else if (f.type === 'check') {
      values[f.k] = false;
      if (!f.optional) need.add(f.k);
      const cb = h('input', { type: 'checkbox', id });
      if (pf[f.k] === true) { cb.checked = true; values[f.k] = true; }
      cb.addEventListener('change', () => set(f.k)(cb.checked));
      const row = h('label', { class: 'agree sm', for: id }, cb, h('span', { class: 'cbx', html: check(12) }), h('span', null, ctx.val(f.text)));
      if (pf[f.k] == null) autos.push(async (A) => { if (f.auto && !cb.checked) await A.tap(row); });
      return h('div', { class: 'fld', style: '--d:' + fi }, row);
    } else if (f.type === 'text') {
      const fmt = f.fmt && FMT[f.fmt];
      if (f.ok) valid[f.k] = f.ok;
      const t0 = pf[f.k] != null ? pf[f.k] : f.value;
      if (!t0) need.add(f.k);
      values[f.k] = t0 || '';
      const inp = f.area
        ? h('textarea', { id, rows: 3, placeholder: f.placeholder || '', autocomplete: 'off' })
        : h('input', { type: f.secret ? 'password' : 'text', id, value: t0 || '', placeholder: f.placeholder || '', autocomplete: 'off', inputmode: f.mode || 'text' });
      inp.addEventListener('input', () => { if (fmt) { const v = fmt(inp.value); if (v !== inp.value) inp.value = v; } set(f.k)(inp.value.trim()); });
      body = h('div', { class: 'txt' + (f.area ? ' area' : '') }, inp);
      if (f.hint) body.append(h('small', { class: 'hint' }, f.hint));
      if (f.auto && pf[f.k] == null) autos.push(async (A) => { await A.type(inp, f.auto); });
    }
    return h('div', { class: 'fld', style: '--d:' + fi }, f.type === 'slider' || f.type === 'text' ? h('label', { class: 'fl', for: id }, label) : h('div', { class: 'fl' }, label), body, f.type === 'chips' && f.hint && h('small', { class: 'hint' }, f.hint));
  });
  if (step.live) liveEl = h('div', { class: 'live', role: 'status' }, h('span', null, step.live.label), h('b'));
  btn = h('button', { type: 'submit', class: 'btn' }, step.submit);
  const formEl = h('form', { class: 'fm', autocomplete: 'off', onsubmit: (e) => { e.preventDefault(); if (btn.disabled) return; lock(el, btn, ctx.edit ? 'Saved' : step.doneText || 'Sent to the ' + BRAND.agent); const out = { ...values }; step.fields.forEach((f) => { if (f.secret) delete out[f.k]; }); go(out); } }, fields, liveEl, btn);
  const el = shell(step, ctx, 'formc', h('h3', null, ctx.val(step.title)), formEl);
  if (!step.noChange) el.__chg = ctx.change;
  editUi(el, btn, ctx, () => { lock(el, btn, 'No changes made'); go({ ...pf }); });
  refresh();
  return { el, wait, auto: async (A) => { await A.pause(900); for (const a of autos) { await a(A); await A.pause(450); } await A.pause(350); await A.tap(btn); } };
}

/* ---------- connections and documents ---------- */
export function checklist(step, ctx) {
  let go;
  const wait = new Promise((r) => { go = r; });
  const rows = step.items.map((it) => h('li', { class: 'ck-r' }, h('span', { class: 'ck-ic', html: icon(it.icon, 19) }), h('div', { class: 'ck-n' }, h('b', null, it.title), h('small', null, it.sub)), h('span', { class: 'ck-s', 'aria-hidden': 'true' }, h('i', { class: 'spin' }), h('i', { class: 'ok', html: check(13) }))));
  const run = async () => {
    btn.disabled = true; btn.classList.add('busy');
    for (let i = 0; i < rows.length; i++) {
      rows[i].classList.add('run'); await ctx.pause(1150);
      rows[i].classList.replace('run', 'ok'); $('small', rows[i]).textContent = step.items[i].done; await ctx.pause(320);
    }
    lock(el, btn, step.doneText || 'All set'); go({});
  };
  const btn = h('button', { type: 'button', class: 'btn', onclick: () => { run().catch(() => {}); } }, h('span', { class: 'ico', html: icon('lock', 15, 2) }), step.cta);
  const el = shell(step, ctx, 'check', h('h3', null, ctx.val(step.title)), h('ul', { class: 'ck' }, rows), btn);
  return { el, wait, auto: async (A) => { await A.pause(1700); await A.tap(btn); } };
}

/* ---------- the agreement, in plain English, then the signature ---------- */
export function contract(step, ctx) {
  let go;
  const wait = new Promise((r) => { go = r; });
  const secs = ctx.val(step.sections).map((s, i) => h('li', { class: 'ct-s' }, h('span', { class: 'ct-n' }, i + 1), h('div', null, h('div', { class: 'ct-h' }, h('span', null, s.h), h('b', null, s.v)), h('p', null, s.p))));
  const consents = step.consents || [step.consent];
  const agrees = consents.map(() => h('input', { type: 'checkbox', id: 'ag' + Math.random().toString(36).slice(2, 7) }));
  const name = h('input', { type: 'text', class: 'sig-in', placeholder: 'Type your full name', 'aria-label': 'Type your full name to sign', autocomplete: 'off' });
  const line = h('div', { class: 'sig-line', 'aria-hidden': 'true' });
  const btn = h('button', { type: 'submit', class: 'btn', disabled: true }, h('span', { class: 'ico', html: icon('lock', 15, 2) }), step.cta);
  const refresh = () => { line.textContent = name.value; btn.disabled = !(agrees.every((x) => x.checked) && name.value.trim().length > 2); };
  agrees.forEach((x) => x.addEventListener('change', refresh)); name.addEventListener('input', refresh);
  const signBox = h('form', { class: 'sig', autocomplete: 'off', onsubmit: (e) => { e.preventDefault(); if (btn.disabled) return; lock(el, btn, 'Signed by ' + name.value.trim()); go({}); } },
    consents.map((c, n) => h('label', { class: 'agree' }, agrees[n], h('span', { class: 'cbx', html: check(12) }), h('span', null, c))),
    h('div', { class: 'sig-f' }, name, line), btn);
  const el = shell(step, ctx, 'contract', h('h3', null, ctx.val(step.title)), h('ol', { class: 'ct' }, secs), signBox);
  /* the assistant walks through it: sections arrive one at a time, then the signature opens */
  const walk = async () => {
    for (const s of secs) { s.classList.add('in'); await ctx.pause(reduced() ? 250 : 1000); }
    signBox.classList.add('in');
  };
  const walked = walk();
  walked.catch(() => {});
  return { el, wait, auto: async (A) => { await walked; await A.pause(900); for (const x of agrees) { if (!x.checked) { await A.tap(x.parentNode); await A.pause(300); } } await A.type(name, step.signer); await A.pause(500); await A.tap(btn); } };
}

/* ---------- done: funds on the way, or coverage in effect ---------- */
const CONFETTI = ['#25408F', '#D2242A', '#4f6bc2', '#f5b83d', '#ef6b6b', '#0d0d0d'];
function burst(host) {
  if (reduced()) return;
  const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < 36; i++) {
    const a = (-90 + (Math.random() - 0.5) * 150) * (Math.PI / 180), d = 70 + Math.random() * 130;
    box.append(h('i', { style: '--x:' + Math.cos(a) * d + 'px;--y:' + Math.sin(a) * d + 'px;--r:' + (Math.random() * 720 - 360) + 'deg;--c:' + CONFETTI[i % CONFETTI.length] + ';--t:' + (0.9 + Math.random() * 0.7) + 's;--w:' + (5 + Math.random() * 4) + 'px' }));
  }
  host.append(box);
  setTimeout(() => box.remove(), 2600);
}
export function celebrate(step, ctx) {
  const mark = h('div', { class: 'cb-mark' }, h('span', { html: '<svg viewBox="0 0 52 52" width="52" height="52" aria-hidden="true"><circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M15.5 27l7 7 14.5-15.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' }));
  const body = [mark, h('h3', null, ctx.val(step.title)), h('p', { class: 'cb-sub' }, ctx.val(step.sub))];
  if (step.track) body.push(h('ol', { class: 'trk' }, step.track.map((t, i) => h('li', { class: i < step.at ? 'done' : i === step.at ? 'now' : '' }, h('i'), h('span', null, t)))), h('p', { class: 'cb-note' }, ctx.val(step.note)));
  const el = shell({ ...step, context: 'Confirmed' }, ctx, 'celebrate' + (step.small ? ' small' : ''), body);
  requestAnimationFrame(() => setTimeout(() => burst(mark), 450));
  return { el };
}

/* ---------- the LendingTree app ---------- */
export function app(step) {
  const btn = h('button', { type: 'button', class: 'btn sm', onclick: () => { btn.replaceWith(doneLine(step.done)); } }, h('span', { class: 'ico', html: icon('phone', 15, 2) }), step.cta);
  const el = h('section', { class: 'ltc appc', 'aria-label': step.title },
    h('div', { class: 'ap-ic' }, h('img', { src: LEAF, alt: '', width: 30, height: 30 })),
    h('div', { class: 'ap-m' }, h('h3', null, step.title), h('p', null, step.sub),
      h('ul', null, step.points.map((p) => h('li', null, h('span', { html: check(12) }), p))),
      h('div', { class: 'ap-a' }, btn, h('span', null, step.alt))));
  return { el };
}

/* ---------- confirmations ---------- */
export function receipt(step, ctx) {
  const el = shell(step, ctx, 'receipt',
    h('div', { class: 'rc-t' }, h('span', { class: 'rc-ic', html: check(15) }), h('h3', null, ctx.val(step.title))),
    h('dl', { class: 'kv' }, ctx.val(step.rows).map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, v)))),
    step.next && h('div', { class: 'rc-n' }, h('b', null, step.nextTitle), h('ol', null, step.next.map((n) => h('li', null, n)))));
  return { el };
}

/* ---------- what the person already holds ---------- */
export function holdings(step, ctx) {
  const rows = step.rows.map((r) => h('li', { class: 'hd-r' }, logo(r),
    h('div', { class: 'hd-n' }, h('b', null, r.name), h('span', null, r.kind)),
    h('div', { class: 'hd-v' }, h('b', null, r.big), h('small', null, r.sub))));
  return { el: shell(step, ctx, 'holdings', h('ul', { class: 'hd' }, rows)) };
}


/* ---------- a summary: one big figure, a few rows, notes and fine print ---------- */
export function figures(step, ctx) {
  const m = step.main;
  const body = [
    h('h3', null, ctx.val(step.title)),
    h('div', { class: 'fg-main' }, h('div', { class: 'k' }, m.k), h('div', { class: 'v' }, ctx.val(m.v), m.small && h('small', null, m.small))),
    h('dl', { class: 'kv' }, ctx.val(step.rows).map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, v)))),
    (step.notes || []).map((n) => h('div', { class: 'nt ' + n.kind }, h('span', null, rich(n.text)))),
    step.legal && h('div', { class: 'legal' }, step.legal.map((t) => h('p', null, t))),
  ];
  return { el: shell(step, ctx, 'figs', body) };
}

/* ---------- the accounts found on the credit report: change, remove, add, confirm ---------- */
export function debts(step, ctx) {
  let go;
  const wait = new Promise((r) => { go = r; });
  const rows = (ctx.prefill && ctx.prefill.debtRows ? ctx.prefill.debtRows : step.list).map((d) => ({ ...d }));
  const list = h('ul', { class: 'dbt' });
  const totalEl = h('b');
  const totalOf2 = () => rows.reduce((n, r) => n + M.num(r.amt), 0);
  const paint = () => { totalEl.textContent = money(totalOf2()); btn.disabled = !rows.length; };
  const draw = () => {
    list.textContent = '';
    rows.forEach((r, i) => {
      const amt = h('input', { class: 'dbt-in', value: Number(r.amt).toLocaleString('en-US'), inputmode: 'numeric', 'aria-label': r.name + ' balance' });
      amt.addEventListener('input', () => { const n = M.num(amt.value); amt.value = n ? n.toLocaleString('en-US') : ''; r.amt = n; paint(); });
      list.append(h('li', { class: 'dbt-r' }, logo(r), h('div', { class: 'dbt-n' }, h('b', null, r.name), h('small', null, r.id ? r.kind + ' · on your credit report' : r.kind + ' · added by you')),
        h('span', { class: 'dbt-m' }, h('i', null, '$'), amt),
        h('button', { type: 'button', class: 'dbt-x', 'aria-label': 'Remove ' + r.name, onclick: () => { rows.splice(i, 1); draw(); paint(); }, html: icon('x', 15, 2) })));
    });
  };
  const nm = h('input', { class: 'dbt-in wide', placeholder: 'Creditor name', 'aria-label': 'Creditor name' });
  const am = h('input', { class: 'dbt-in', placeholder: 'Balance', inputmode: 'numeric', 'aria-label': 'Balance' });
  am.addEventListener('input', () => { const n = M.num(am.value); am.value = n ? n.toLocaleString('en-US') : ''; });
  const add = h('button', { type: 'button', class: 'btn ghost sm', onclick: () => { if (!nm.value.trim() || !M.num(am.value)) return; rows.push({ name: nm.value.trim(), kind: 'Credit card', amt: M.num(am.value) }); nm.value = ''; am.value = ''; draw(); paint(); } }, 'Add');
  const btn = h('button', { type: 'button', class: 'btn', onclick: () => { lock(el, btn, ctx.edit ? 'Saved' : 'Confirmed'); $$('.dbt-in, .dbt-x', el).forEach((x) => { x.disabled = true; }); go({ total: totalOf2(), count: rows.length, debtRows: rows.map((r) => ({ ...r })) }); } }, step.cta);
  const el = shell(step, ctx, 'debtc', h('h3', null, ctx.val(step.title)),
    h('p', { class: 'dbt-s' }, 'You told me about ' + money(step.stated) + '. The accounts below are on your credit report.'),
    list, h('div', { class: 'dbt-add' }, h('span', { class: 'fl' }, 'Missing one?'), nm, am, add),
    h('div', { class: 'dbt-t' }, h('span', null, 'Total'), totalEl), btn);
  el.__chg = ctx.change;
  editUi(el, btn, ctx, () => { lock(el, btn, 'No changes made'); $$('.dbt-in, .dbt-x', el).forEach((x) => { x.disabled = true; }); go({ ...ctx.prefill }); });
  draw(); paint();
  return { el, wait, auto: async (A) => { await A.pause(2600); await A.tap(btn); } };
}

/* ---------- the personalized program: length, payment, comparison, disclosures ---------- */
export function program(step, ctx) {
  let go;
  const wait = new Promise((r) => { go = r; });
  const v = ctx.S.v, debt = v.total, mp = M.minPath(debt);
  const left = M.budget({ income: v.income, other: v.other, housing: v.housing, misc: v.living, otherdebt: v.otherdebt }).left;
  let term = ctx.prefill && M.termOptions(debt).includes(ctx.prefill.term) ? ctx.prefill.term : M.recTerm(debt);
  const top = h('div'), cmp = h('div'), FCTX = { brand: { id: 'fdr' } };
  let gapOpen = false;
  const opts = M.termOptions(debt);
  const seg = h('div', { class: 'tseg', role: 'group', 'aria-label': 'Program length' }, opts.map((t) => h('button', { type: 'button', class: 'sgb' + (t === term ? ' on' : ''), 'data-t': t, 'aria-pressed': String(t === term), onclick: () => { term = t; $$('.sgb', seg).forEach((x) => { const on = Number(x.dataset.t) === t; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }); paint(); } },
    t + ' months', h('small', null, t === opts[opts.length - 1] ? 'Lowest payment' : t === opts[0] ? 'Fastest' : ' '))));
  const paint = () => {
    const p = M.program(debt, term), fz = FEES.fit(left, p.monthly);
    top.replaceChildren(
      h('div', { class: 'fg-main' }, h('div', { class: 'k' }, 'Estimated monthly deposit'), h('div', { class: 'v' }, money(p.monthly), h('small', null, ' /month'))),
      h('dl', { class: 'kv' }, [['Estimated program length', p.term + ' months'], ['Estimated total you’ll pay', money(p.total)], ['', M.scheduleText(p) + ' Fees included, 0% interest.'], ['Estimated savings vs. full balance', money(p.savings)]].map(([k, x]) => h('div', null, h('dt', null, k), h('dd', null, x)))),
<<<<<<< HEAD
      fz.state === 'fits' ? h('div', { class: 'nt mint' }, h('span', null, rich(fz.spare === 0 ? 'Matches the **' + money(left) + '** you have left each month.' : 'Fits inside the **' + money(left) + '** you have left each month, with **' + money(left - p.monthly) + '** to spare.'))) : FEES.gapNodes(fz, FCTX), fz.state === 'fits' ? null : FEES.gapActions({ ...FCTX, onReview: () => ctx.reviewBudget && ctx.reviewBudget(), onSpecialist: () => ctx.talk && ctx.talk() }));
    btn.hidden = fz.state !== 'fits'; gapOpen = fz.state !== 'fits';
=======
      h('div', { class: 'nt ' + (fits ? 'mint' : 'soft') }, h('span', null, rich(fits ? 'Fits inside the **' + money(left) + '** you have left each month, with **' + money(left - p.monthly) + '** to spare.' : 'This is more than the **' + money(left) + '** left in your budget. A longer program would be easier to keep up.'))));
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa
    cmp.replaceChildren(h('table', { class: 'cmpt' }, h('thead', null, h('tr', null, h('td'), h('th', null, 'Minimum creditor payments'), h('th', null, h('img', { src: LEAF, alt: BRAND.name, width: 22, height: 22 })))),
      h('tbody', null,
        h('tr', null, h('th', null, 'Est. monthly payment', h('sup', null, '1')), h('td', null, money(mp.monthly) + '/mo'), h('td', null, money(p.monthly) + '/mo')),
        h('tr', null, h('th', null, 'Est. time to pay off debt', h('sup', null, '2')), h('td', null, mp.years + (mp.capped ? '+' : '') + ' yrs'), h('td', null, Math.round((p.term / 12) * 10) / 10 + ' yrs')),
        h('tr', null, h('th', null, 'Est. total cost of debt', h('sup', null, '3')), h('td', null, money(mp.total)), h('td', null, money(p.total))))));
  };
  const btn = h('button', { type: 'button', class: 'btn', onclick: () => { if (gapOpen) return; lock(el, btn, ctx.edit ? 'Saved: ' + term + ' months' : M.program(debt, term).monthly ? 'Chosen: ' + term + ' months' : 'Chosen'); $$('.sgb', seg).forEach((x) => { x.disabled = true; }); go({ term }); } }, step.cta);
  const el = shell(step, ctx, 'prog', h('h3', null, ctx.val(step.title)), h('div', { class: 'fl' }, 'Choose a program length'), seg, top, cmp,
    h('details', { class: 'dtl' }, h('summary', null, 'How we calculate your total'), h('p', null, FEES.feeSummary(FEES.snapshot(debt, M.program(debt, term)), FCTX).join(' ') + ' Actual results vary. Fees may vary by state.')),
    h('div', { class: 'legal' }, h('p', null, '1. Minimum payments across your accounts today. 2. Time to pay off if you only make minimum payments. 3. Total of all payments, including interest. Program estimates include fees.'), LEGAL.estimate.map((t) => h('p', null, t))),
    btn);
  el.__chg = ctx.change;
  editUi(el, btn, ctx, () => { lock(el, btn, 'No changes made'); $$('.sgb', seg).forEach((x) => { x.disabled = true; }); go({ ...ctx.prefill }); });
  paint();
  return { el, wait, auto: async (A) => { await A.pause(2800); if (!gapOpen) await A.tap(btn); } };
}

/* ---------- how Freedom gets paid (the fee step) ---------- */
export function fees(step, ctx) {
  let go;
  const wait = new Promise((r) => { go = r; });
  const v = ctx.S.v, debt = v.total, term = M.termOptions(debt).includes(v.term) ? v.term : M.recTerm(debt);
  const s = FEES.snapshot(debt, M.program(debt, term)), F = FEES.feeNodes(s, { brand: { id: 'fdr' }, onAsk: () => ctx.ask && ctx.ask(), onPerson: () => ctx.talk && ctx.talk() });
  const btn = h('button', { type: 'button', class: 'btn', onclick: () => { lock(el, btn, 'Understood'); go({ fees: true }); } }, step.cta);
  const el = shell(step, ctx, 'fees', F.nodes, btn);
  el.__chg = ctx.change;
  editUi(el, btn, ctx, () => { lock(el, btn, 'No changes made'); go({ ...ctx.prefill }); });
  return { el, wait, auto: async (A) => { await A.pause(4500); await A.tap(btn); } };
}

/* ---------- what to expect, then the acknowledgement ---------- */
export function expect(step, ctx) {
  let go;
  const wait = new Promise((r) => { go = r; });
  const p = M.program(ctx.S.v.total, ctx.S.v.term);
  const pts = [
    ['lock', 'One monthly deposit', 'You deposit ' + money(p.monthly) + ' into a dedicated, FDIC-insured account in your name. You control it and can see it any time.'],
    ['chat', BRAND.name + ' negotiates', 'Our team contacts your creditors to negotiate reduced settlements. We never collect a fee until an account is settled and you approve it.'],
    ['check', 'You approve every settlement', 'Each offer comes to you for sign-off before any money moves.'],
    ['info', 'The hard parts', 'Your credit will take a hit and creditors may contact you or take legal action while you save. I will walk you through exactly what to expect before you sign.'],
    ['shield', 'Staying on track', 'Programs take about ' + p.term + ' months. Not everyone completes a program, most often because deposits become hard to keep up, and results are not guaranteed. That is why we size your deposit to your budget, and a specialist is there if things change.'],
  ];
  const ack = h('input', { type: 'checkbox', id: 'ack' + Math.random().toString(36).slice(2, 7) });
  const row = h('label', { class: 'agree' }, ack, h('span', { class: 'cbx', html: check(12) }), h('span', null, 'I understand this is a debt relief plan, not a loan. I have read and understand how the program works, including the effect on my credit and that results are not guaranteed. I understand I will review all program materials before I enroll.'));
  const btn = h('button', { type: 'button', class: 'btn', disabled: true, onclick: () => { lock(el, btn, 'Understood'); go({}); } }, step.cta);
  ack.addEventListener('change', () => { btn.disabled = !ack.checked; });
  const el = shell(step, ctx, 'expc', h('h3', null, ctx.val(step.title)),
    h('ul', { class: 'ex' }, pts.map(([ic, t, d]) => h('li', null, h('span', { class: 'ex-i', html: icon(ic, 16, 2) }), h('div', null, h('b', null, t), h('span', null, d))))), row, btn);
  return { el, wait, auto: async (A) => { await A.pause(3200); await A.tap(row); await A.pause(500); await A.tap(btn); } };
}

/* ---------- your options, side by side (data from public/dex/compare.js, the person's own numbers) ---------- */
export function options(step, ctx) {
  const debt = ctx.S.v.total || totalOf(FOUND);
  const C = compare(debt), O = OPTIONS(debt), name = Object.fromEntries(O.map((o) => [o.id, o.name]));
  const BK = { 'I cannot always pay all of my bills': 'cant', 'I am behind on some of them': 'behind', 'I am keeping up, but it is a stretch': 'stretch' };
  const rec = recommend(debt, { hardship: ctx.S.v.hardship, bills: BK[ctx.S.v.bills], accounts: ctx.S.v.count });
  const recCard = rec && h('div', { class: 'op-rec', role: 'group', 'aria-label': 'Your best option' }, h('small', null, 'Freedom Debt Relief recommends'), h('b', null, 'Based on what you shared, a Freedom Debt Relief plan looks like your best option'),
    h('ul', null, rec.reasons.map((r) => h('li', null, h('span', { html: check(12) }), h('div', null, r)))), h('p', { class: 'op-w' }, 'Where another option comes out ahead below, it is marked, with why this plan still wins for you.'));
  const panel = h('div', { class: 'nt', hidden: true, role: 'region', 'aria-live': 'polite' });
  const paths = h('div', { class: 'op-paths' }, h('h4', null, 'Prefer a different path?'), h('div', { class: 'op-pb' }, O.filter((o) => o.cta).map((o) => h('button', { type: 'button', class: 'op-alt', onclick: () => {
    panel.hidden = false; panel.replaceChildren(h('span', null, h('p', null, h('b', null, o.name)), h('p', null, PARTNER.body(o.name)), h('p', { class: 'op-w' }, PARTNER.note),
      h('button', { type: 'button', class: 'op-alt', onclick: () => { panel.hidden = true; } }, PARTNER.back))); } }, o.cta.label))), panel);
  const bars = [['min', C.figs.min.total], ['loan', C.figs.loan.total], ['cc', C.figs.cc.total], ['plan', C.figs.plan.total]];
  const top = Math.max(...bars.map((b) => b[1]));
  const chart = h('div', { class: 'op-bars', role: 'img', 'aria-label': 'Total paid. ' + bars.map(([id, v]) => name[id] + ': ' + money(v)).join('. ') },
    h('div', { class: 'op-bt' }, 'What you pay back in total, on about ' + money(debt)),
    bars.map(([id, v], i) => h('div', { class: 'op-b' + (id === 'plan' ? ' mine' : ''), style: '--d:' + i },
      h('span', { class: 'op-bn' }, name[id]), h('div', { class: 'op-bar' }, h('i', { style: '--w:' + (v / top) * 100 + '%' })), h('b', null, money(v)))),
    h('small', null, 'Bankruptcy often erases much of what you owe, but adds court and attorney fees and a severe credit hit, so it is not on the chart.'));
  const rows = C.rows.map((r) => h('section', { class: 'op-r' }, h('h4', null, r.label),
    h('ul', null, O.map((o) => h('li', { class: (o.mine ? 'mine ' : '') + (r.win.includes(o.id) ? 'win' : '') },
      h('span', { class: 'op-n' }, o.name, r.win.includes(o.id) && h('em', null, h('span', { html: check(10) }), 'Strongest here')), h('span', { class: 'op-c' }, r.cells[o.id])))),
    r.why && h('p', { class: 'op-w' }, r.why)));
  const el = shell(step, ctx, 'opts', h('h3', null, ctx.val(step.title)),
    recCard, h('p', { class: 'op-s' }, (rec ? 'The tradeoffs, side by side. ' : '') + 'Using about ' + money(debt) + ' of debt. I marked who is strongest in each row, and a debt relief plan does not win every row.'),
    chart, rows, h('div', { class: 'nt mint' }, h('span', null, h('p', null, h('b', null, 'Where each one fits. '), C.honest))),
    h('div', { class: 'nt' }, h('span', null, h('p', null, h('b', null, LOAN_PATH.title)), h('p', null, LOAN_PATH.body), h('p', { class: 'op-w' }, LOAN_PATH.placeholder))), paths, h('div', { class: 'legal' }, h('p', null, C.legal)));
  return { el };
}
