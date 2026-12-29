/* Liv voice client. Phase 1-2 skeleton: mic control, pre-permission sheet, WebRTC to OpenAI Realtime,
   live indicator, captions, speaker toggle, tool bridge to the flow adapter.
   Contract: body[data-voice], [data-vo="..."] hooks (see docs/dex/UNIFIED-PROTOTYPE-SPEC.md section 3.5). */
import * as F0 from './flow-adapter.js';
import * as L from './layer.js';
import * as H from './helpline.js?v=voice59';
import * as M from './milestone.js?v=voice59';
import * as K from './confirm.js';
const TK = (e, p) => { try { window.DexAnalytics && window.DexAnalytics.track(e, p); } catch (_) {} };

let F = F0; // the flow adapter can be swapped (the iMessage prototype brings its own)
export function useAdapter(a) { F = a; }
const B = document.body;
const BASE = new URL('./', import.meta.url).href;
const FLAG = 'liv.voice.seen';
let pendingEnd = false, endTimer = 0, reconnecting = false, hadLive = false, lastKey = '', watch = null, watchTimer = 0, capUser = null, capLiv = null, pc = null, dc = null, stream = null, audioEl = null, analyser = null, raf = 0, capTimer = 0, capLive = '', cap = null;
let state = 'off', cutoff = 0, ac = null, speakerOn = true, pendingSensitiveItem = false;

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k === 'text') n.textContent = v; else n.setAttribute(k, v); }
  kids.forEach((k) => n.append(k)); return n;
};
const brand = () => (window.DEX && window.DEX.brand) || 'achieve1';
const lang = () => B.dataset.lang || ((navigator.language || 'en').slice(0, 2) === 'es' ? 'es' : 'en');

let COPY = { indicator: { listening: 'Listening', thinking: 'Thinking', speaking: 'Liv is speaking', muted: 'Mic muted', connecting: 'Connecting' }, speaker: { on: 'Spoken replies on', off: 'Spoken replies off' }, mic: { start: 'Talk to Liv', stop: 'Stop voice' }, preprompt: { title: 'Talk to Liv', body: 'Your browser will ask for microphone access so that Liv can work with you vocally. She\'ll have you type any sensitive data. You can mute or stop through the on-screen controls. Hit Continue if you\'re ready.', allow: 'Continue', notnow: 'Not now' }, denied: { title: 'Your microphone is off', body: 'You can still type to Liv. To talk, allow microphone access for this site in your browser settings, then tap the mic again.' }, error: { title: 'Voice is unavailable', reconnecting: 'Reconnecting\u2026', fallback: 'You can keep typing to Liv right where you left off. To try voice again, tap the mic.', blocked: 'Something on your network, browser or device is blocking voice, such as a security setting or a work or school restriction. Our service is up and running. You can keep typing to Liv right where you left off, or try voice again from another network or device.' }, dismiss: 'Got it', layer: { back: 'Back', nodata: 'No data' }, confirm: { go: 'Confirm with Face ID', cancel: 'Cancel', save: 'Save order', voice_hint: 'Say \u201cyes\u201d or tap below to save.', retry: 'Try again', canceled: 'Canceled. No money moved.', prototype_note: 'Prototype: no real money moves.' }, faceid: { title: 'Face ID', waiting: 'Look at your device to confirm.', failed: 'Face ID couldn\u2019t verify you. Nothing has changed.', retry: 'Try Face ID again', success_title: 'Identity verified', success_body: 'Face ID confirmed your identity.', failed_title: 'Face ID' } };
async function loadCopy() {
  const l = lang(); B.dataset.lang = l; B.dataset.brand = brand();
  try { const r = await fetch(BASE + 'copy.' + l + '.json?v=voice59'); if (r.ok) COPY = await r.json(); } catch (_) {}
  labels();
}
function labels() {
  const m = $('[data-vo="mic"]'), sp = $('[data-vo="speaker"]');
  if (m) m.setAttribute('aria-label', state === 'off' || state === 'prompting' || state === 'error' || state === 'denied' ? COPY.mic.start : COPY.mic.stop);
  if (sp) sp.setAttribute('aria-label', speakerOn ? COPY.speaker.on : COPY.speaker.off);
  const hl = $('[data-vo="human"]'); if (hl && COPY.human) hl.textContent = COPY.human.link;
  const Hh = COPY.host; if (Hh) {
    const sm = $('.vo-id small'); if (sm) sm.textContent = Hh.ai_assistant;
    if (cap) cap.setAttribute('aria-label', Hh.captions);
    const qt = $('#questionsToggle'); if (qt && qt.firstChild && qt.firstChild.nodeType === 3) qt.firstChild.nodeValue = Hh.questions;
    const ai = $('#askInput'); if (ai) { ai.placeholder = Hh.ask_placeholder; ai.setAttribute('aria-label', Hh.ask_label); fitAsk(ai, Hh); }
    const sb = $('#sendBtn'); if (sb) sb.setAttribute('aria-label', Hh.send);
  }
}
function setState(s) {
  const was = state; state = s; B.dataset.voice = s; labels(); announce(s);
  const on = (x) => x && x !== 'off' && x !== 'error' && x !== 'denied';
  if (!on(was) && on(s)) { TK('liv_voice_start', { trigger: 'mic' }); try { window.DexAnalytics.setLivMode('voice'); } catch (_) {} }
  else if (on(was) && !on(s)) { TK('liv_voice_stop', { reason: s === 'error' ? 'error' : 'user' }); try { window.DexAnalytics.setLivMode(document.body.dataset.liv === 'open' ? 'text' : 'none'); } catch (_) {} }
}
function announce(s) {
  const lab = $('[data-vo="indicator"] .vo-label');
  const key = { listening: 'listening', hearing: 'listening', thinking: 'thinking', speaking: 'speaking', muted: 'muted', connecting: 'connecting' }[s];
  if (lab) lab.textContent = reconnecting && s === 'connecting' ? COPY.error.reconnecting : key ? COPY.indicator[key] : '';
}

/* ---------- UI ---------- */
/* Compact placeholder when the field is narrow (320px phones) so the Spanish text never clips; the full accessible label stays. */
function fitAsk(ai, Hh) {
  if (ai.__fit) { ai.__fit(); return; }
  const fit = () => { const es = document.body.dataset.lang === 'es'; ai.placeholder = ai.clientWidth && ai.clientWidth < 230 ? (es ? 'Pregunta a Liv…' : 'Ask Liv…') : Hh.ask_placeholder; };
  ai.__fit = fit; addEventListener('resize', fit); new ResizeObserver(fit).observe(ai); fit();
}
function mount() {
  if ($('[data-vo="mic"]')) return;
  const row = $('.dock-row'), dockIn = $('.dock-in');
  if (!row || !dockIn) return;
  if (!navigator.mediaDevices || !window.RTCPeerConnection) return; // typing stays the whole experience
  const mic = el('button', { type: 'button', 'data-vo': 'mic', 'aria-label': COPY.mic.start, 'aria-pressed': 'false' });
  row.insertBefore(mic, row.firstChild); // beside the chat field
  mic.addEventListener('click', onMic);

  const bar = el('div', { class: 'vo-dock', hidden: '' });
  const ind = el('div', { class: 'vo-ind', 'data-vo': 'indicator', role: 'status' });
  ind.append(el('span', { 'data-vo': 'level', 'aria-hidden': 'true' }), el('span', { class: 'vo-label' }));
  const spk = el('button', { type: 'button', 'data-vo': 'speaker', 'aria-label': COPY.speaker.on, 'aria-pressed': 'true' });
  spk.addEventListener('click', toggleSpeaker);
  cap = el('div', { 'data-vo': 'caption', tabindex: '0', role: 'log', 'aria-label': 'Captions' });
  capUser = el('p', { 'data-vo-line': 'user' }); capLiv = el('p', { 'data-vo-line': 'liv' });
  cap.append(capUser, capLiv);
  const who = el('span', { class: 'vo-who' }, el('img', { src: new URL('../liv.webp', import.meta.url).href, alt: '', width: '28', height: '28' }), el('span', { class: 'vo-id' }, el('b', { text: 'Liv' }), el('small', { text: 'AI assistant' })));
  const top = el('div', { class: 'vo-top' }, who, spk, ind); // speaker sits right beside Liv, before the waveform
  bar.append(top, cap);
  dockIn.insertBefore(bar, row);
  B.dataset.speaker = 'on';
}

function sheet(kind) {
  closeSheet();
  const c = COPY[kind];
  const title = kind === 'error' ? c.title : c.title;
  const body = kind === 'error' ? (failWhy === 'blocked' && c.blocked ? c.blocked : c.fallback) : c.body;
  /* A modal <dialog> so it stacks above any Liv drawer already open in the top layer (a plain fixed div would sit behind it). */
  const s = el('dialog', { class: 'vo-sheet', 'aria-label': title, 'data-vo': kind });
  const box = el('div', { class: 'vo-sheet-in', 'data-vo': 'sheet' }, el('h3', { 'data-vo': 'sheet-title', text: title }), el('p', { 'data-vo': 'sheet-body', text: body }));
  const single = kind !== 'preprompt';
  const go = el('button', { type: 'button', class: 'btn vo-go', 'data-vo': 'sheet-primary', text: single ? COPY.dismiss : c.allow });
  box.append(go);
  let cancel = null;
  if (!single) { cancel = el('button', { type: 'button', class: 'lnk vo-cancel', 'data-vo': 'sheet-secondary', text: c.notnow }); box.append(cancel); }
  s.append(box); document.body.append(s);
  if (typeof s.showModal === 'function') { try { s.showModal(); } catch (e) { s.setAttribute('open', ''); } } else s.setAttribute('open', '');
  go.focus();
  /* Whatever opens a modal after this sheet (the Liv drawer, a layer), the sheet is raised back above it. */
  sheetWatch = new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (n !== s && n.nodeType === 1 && (n.matches('dialog') || n.querySelector('dialog')) && s.isConnected) {
        queueMicrotask(() => { if (!s.isConnected) return; const f = document.activeElement; try { s.close(); s.showModal(); } catch (e) { /* keep as is */ } if (f && s.contains(f)) f.focus({ preventScroll: true }); else go.focus({ preventScroll: true }); });
        return;
      }
    }
  });
  sheetWatch.observe(document.body, { childList: true });
  const focusables = () => Array.from(s.querySelectorAll('button'));
  return new Promise((res) => {
    go.onclick = () => { closeSheet(); res(!single); };
    if (cancel) cancel.onclick = () => { closeSheet(); res(false); };
    s.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeSheet(); res(false); }
      if (e.key === 'Tab') { const f = focusables(); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
  });
}
let sheetWatch = null;
function closeSheet() { if (sheetWatch) { sheetWatch.disconnect(); sheetWatch = null; } const had = document.querySelector('.vo-sheet'); document.querySelectorAll('.vo-sheet').forEach((n) => n.remove()); const m = $('[data-vo="mic"]'); if (had && m && !document.querySelector('dialog[open]:modal')) m.focus({ preventScroll: true }); }

/* Captions only ever show English or Spanish (Latin script). Anything else is a mis-heard transcript and is not displayed. */
const latin = (t) => !/[^\u0000-\u024F\u2000-\u206F\u20AC]/.test(String(t || ''));
function caption(text, final, who = 'liv') {
  if (!cap) return;
  if (!latin(text)) return;
  const node = who === 'user' ? capUser : capLiv;
  node.textContent = F.redact(text).text;
  if (who === 'user') capLiv.textContent = '';
  clearTimeout(capTimer); if (final && who === 'liv') capTimer = setTimeout(() => { capUser.textContent = ''; capLiv.textContent = ''; }, 8000);
  cap.scrollTop = cap.scrollHeight;
}

/* ---------- conversation history (R-028) ----------
   Live partials stay in the caption area. A finished, safe turn moves once into the conversation: the page stream when it is visible,
   otherwise a log above the dock inside the open layer. Kept for the whole page session (silence, Stop voice); never persisted. */
const HIST = [];
function histNode(who, s) { const n = el('div', { class: 'vo-turn', 'data-who': who }); n.textContent = s; return n; }
function histLog() {
  const dock = $('.dock'); if (!dock || !dock.parentNode) return null;
  let log = document.querySelector('[data-vo="history"]');
  if (log && log.nextElementSibling !== dock && log.parentNode !== dock.parentNode) { log.remove(); log = null; }
  if (!log) {
    log = el('div', { 'data-vo': 'history', class: 'vo-history', role: 'log', 'aria-live': 'off', 'aria-label': (COPY.host && COPY.host.conversation) || 'Conversation', tabindex: '0' });
    HIST.forEach((t) => log.append(histNode(t.who, t.s)));
    dock.parentNode.insertBefore(log, dock);
    log.scrollTop = log.scrollHeight;
  }
  return log;
}
function commit(who, text) {
  const node = who === 'user' ? capUser : capLiv; if (node) node.textContent = '';
  if (!latin(text)) return false;
  const r = F.redact(text); if (r.hit) return false; // sensitive turns never enter history
  const s = r.text.trim(); if (!s) return false;
  HIST.push({ who, s });
  if (window.DEX && window.DEX.addTurn && window.DEX.addTurn(who, s)) return true;
  const had = !!document.querySelector('[data-vo="history"]');
  const log = histLog(); if (!log) return true;
  if (!had) return true; // a new log is built from HIST, which already holds this turn
  const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
  log.append(histNode(who, s)); if (atBottom) log.scrollTop = log.scrollHeight;
  return true;
}

/* ---------- controls ---------- */
async function onMic() {
  if (window.DEX && window.DEX.openLiv) window.DEX.openLiv();
  if (state !== 'off' && state !== 'error' && state !== 'denied') {
    // the mic control itself ends voice mode (tapping elsewhere never does)
    return stop();
  }
  if (!localStorage.getItem(FLAG)) {
    setState('prompting');
    if (!(await sheet('preprompt'))) return setState('off');
    localStorage.setItem(FLAG, '1');
  }
  start();
}
function toggleSpeaker() {
  speakerOn = !speakerOn; B.dataset.speaker = speakerOn ? 'on' : 'off';
  $('[data-vo="speaker"]').setAttribute('aria-pressed', String(speakerOn)); labels();
  if (audioEl) audioEl.muted = !speakerOn;
}

function pauseAuto() { const b = $('#devPlay'); if (b && /pause/i.test(b.getAttribute('aria-label') || '')) b.click(); }

/* ---------- connection ---------- */
/* Why voice failed: 'blocked' = something on the person's side (network, browser or device policy), 'service' = our side. */
let failWhy = 'service';
async function start() {
  failWhy = 'service';
  pauseAuto();
  setState('connecting');
  $('.vo-dock').hidden = false; $('[data-vo="mic"]').setAttribute('aria-pressed', 'true');
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch (e) {
    setState('denied'); teardown(); await sheet('denied'); return setState('off');
  }
  hadLive = false; reconnecting = false;
  await connect();
}
async function connect() {
  let sess;
  try {
    const r = await fetch('/api/liv/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ brand: brand(), lang: lang(), mode: (window.DEX && window.DEX.voiceMode) || 'enroll', context: (window.DEX && window.DEX.voiceContext) ? window.DEX.voiceContext() : F.contextSummary() }) });
    sess = await r.json(); if (!r.ok || !sess.value) throw new Error(sess.error || 'session');
  } catch (e) { if (e instanceof TypeError) failWhy = 'blocked'; return drop(); }
  try {
    const mine = (pc = new RTCPeerConnection());
    if (!audioEl) { audioEl = el('audio'); audioEl.autoplay = true; audioEl.muted = !speakerOn; document.body.append(audioEl); }
    pc.ontrack = (ev) => { audioEl.srcObject = ev.streams[0]; };
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));
    if (!analyser) meter(stream);
    dc = pc.createDataChannel('oai-events');
    dc.onmessage = (m) => { try { onEvent(JSON.parse(m.data)); } catch (_) {} };
    dc.onopen = () => {
      const again = reconnecting; hadLive = true; reconnecting = false;
      setState('listening'); lastKey = F.screenKey(); startWatch();
      // first connection: Liv speaks first. After a reconnect she picks up quietly with the current screen.
      send({ type: 'response.create' }); void again;
    };
    pc.onconnectionstatechange = () => { if (pc === mine && ['failed', 'disconnected', 'closed'].includes(pc.connectionState) && state !== 'off') { if (!hadLive) failWhy = 'blocked'; drop(); } };
    const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
    const r = await fetch('https://api.openai.com/v1/realtime/calls', { method: 'POST', body: offer.sdp, headers: { Authorization: 'Bearer ' + sess.value, 'Content-Type': 'application/sdp' } });
    if (!r.ok) { failWhy = r.status >= 500 || r.status === 401 || r.status === 429 ? 'service' : 'blocked'; throw new Error('sdp'); }
    await pc.setRemoteDescription({ type: 'answer', sdp: await r.text() });
    if (!cutoff) cutoff = setTimeout(() => { caption('Voice time is up for now. You can start again anytime.', true); stop(); }, (sess.maxSeconds || 900) * 1000);
  } catch (e) { if (e instanceof TypeError || (e && /RTCPeerConnection|not defined|NotSupported|Security/i.test(String(e.name) + String(e.message)))) failWhy = 'blocked'; drop(); }
}
/* One quiet reconnect attempt that keeps the conversation on screen; then the text fallback. */
async function drop() {
  if (state === 'off') return;
  try { dc && dc.close(); } catch (_) {} try { pc && pc.close(); } catch (_) {}
  pc = dc = null;
  if (hadLive && !reconnecting) { reconnecting = true; setState('connecting'); return connect(); }
  return fail();
}
async function fail() { teardown(); setState('error'); await sheet('error'); setState('off'); }
function stop() { teardown(); setState('off'); }
function teardown() {
  stopWatch(); clearTimeout(cutoff); cancelAnimationFrame(raf);
  try { dc && dc.close(); } catch (_) {} try { pc && pc.close(); } catch (_) {}
  stream && stream.getTracks().forEach((t) => t.stop());
  audioEl && audioEl.remove(); try { ac && ac.close(); } catch (_) {}
  pc = dc = stream = audioEl = ac = analyser = null; pendingEnd = false; clearTimeout(endTimer); cutoff = 0; reconnecting = false; hadLive = false;
  const bar = $('.vo-dock'); if (bar) bar.hidden = true;
  const m = $('[data-vo="mic"]'); if (m) m.setAttribute('aria-pressed', 'false');
  if (capUser) { capUser.textContent = ''; capLiv.textContent = ''; }
  B.style.removeProperty('--vo-level');
}
function meter(s) {
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); analyser = ac.createAnalyser(); analyser.fftSize = 256;
    ac.createMediaStreamSource(s).connect(analyser);
    const buf = new Uint8Array(analyser.frequencyBinCount); let last = 0;
    const tick = (t) => {
      raf = requestAnimationFrame(tick); if (!analyser || t - last < 66) return; last = t;
      analyser.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128));
      B.style.setProperty('--vo-level', Math.min(1, m / 64).toFixed(2));
    };
    raf = requestAnimationFrame(tick);
  } catch (_) {}
}
/* When the screen changes without Liv pressing anything (the person tapped Continue, or the app moved on), tell Liv what is on screen and let her ask the next question. */
function startWatch() {
  const st = document.getElementById('stream'); if (!st) return;
  watch = new MutationObserver(() => {
    clearTimeout(watchTimer);
    watchTimer = setTimeout(() => {
      const k = F.screenKey();
      if (!k || k === lastKey || !dc || state === 'speaking' || state === 'hearing' || state === 'thinking') return;
      lastKey = k;
      send({ type: 'conversation.item.create', item: { type: 'message', role: 'system', content: [{ type: 'input_text', text: 'The screen changed. Now on screen: ' + JSON.stringify(F.getFlowState()) + ' Ask the question on this screen naturally, without saying the previous step was completed.' }] } });
      send({ type: 'response.create' });
    }, 900);
  });
  watch.observe(st, { childList: true, subtree: true });
}
function stopWatch() { clearTimeout(watchTimer); if (watch) watch.disconnect(); watch = null; }
const send = (o) => { if (dc && dc.readyState === 'open') dc.send(JSON.stringify(o)); };

/* ---------- ending voice ---------- */
const END_RE = /\b(hang up|stop listening|end (the )?(voice|call|conversation|chat)|turn off (the )?(voice|mic|microphone)|that'?s all,? (liv|thanks|thank you)|goodbye|good bye|bye liv|cuelga|deja de escuchar|termina (la )?(voz|llamada|conversaci[oó]n)|apaga (el )?(micr[oó]fono|voz)|adi[oó]s)\b/i;
function endVoice(farewell = true) {
  if (pendingEnd) return; pendingEnd = true; TK('liv_hangup', { reason: 'spoken' });
  clearTimeout(endTimer);
  if (!farewell) return stop();
  // let Liv say one short goodbye, then hang up when her audio ends (or after a short cap)
  send({ type: 'response.create', response: { instructions: 'Say one very short, warm goodbye in the language the person is using. Do not ask anything and do not call tools.' } });
  endTimer = setTimeout(() => { pendingEnd = false; stop(); }, 6000);
}

/* ---------- events ---------- */
let aiText = '';
function onEvent(e) {
  switch (e.type) {
    case 'input_audio_buffer.speech_started': setState('hearing'); break;
    case 'input_audio_buffer.speech_stopped': setState('thinking'); break;
    case 'conversation.item.input_audio_transcription.completed': {
      const t = e.transcript || '';
      if (F.redact(t).hit) { // a person spoke sensitive digits: remove the turn from the model's memory
        send({ type: 'conversation.item.delete', item_id: e.item_id });
        caption('Please type that one. I will wait.', true, 'user');
      } else { commit('user', t); if (K.pendingKind() === 'goal' && /^\s*(yes|yeah|yep|sure|save( it)?|confirm|do it|s[ií]|claro|guardar?)[.! ]*$/i.test(t)) K.spokenConfirm(); else if (END_RE.test(t) && t.length < 80) endVoice(); }
      break;
    }
    case 'response.created': aiText = ''; setState('thinking'); break;
    case 'output_audio_buffer.started': setState('speaking'); break;
    case 'output_audio_buffer.stopped': case 'output_audio_buffer.cleared': if (pendingEnd) { clearTimeout(endTimer); setTimeout(() => { pendingEnd = false; stop(); }, 400); } break;
    case 'response.output_audio_transcript.delta': aiText += e.delta || ''; setState('speaking'); caption(aiText, false); break;
    case 'response.output_audio_transcript.done': commit('liv', e.transcript || aiText); break;
    case 'response.done': if (state === 'speaking' || state === 'thinking') setState('listening'); handleCalls(e.response && e.response.output); break;
    case 'error': if (!/cancel|buffer/i.test((e.error && e.error.message) || '')) { /* surface only hard failures */ if (e.error && e.error.type === 'server_error') fail(); } break;
  }
}

/* ---------- tools ---------- */
const TOOLS = {
  get_flow_state: () => F.getFlowState(),
  set_field: (a) => F.setField(a.id, a.value),
  choose_option: (a) => F.chooseOption(a.label),
  request_typed_input: (a) => F.requestTypedInput(a.id),
  submit_step: () => F.submitStep(),
  handoff_human: () => { if (window.DEX && window.DEX.handoff) { window.DEX.handoff('call'); setTimeout(() => endVoice(false), 4500); return { ok: true, note: 'A person is being connected by phone now. Say one short sentence that you are connecting them, then stop talking.' }; } const b = $('#humanLink'); if (b) b.click(); return { ok: true }; },
  show_helpline: () => { H.showHelpline(COPY); return { ok: true, note: 'The 988 card is showing. Stay with the person, warmly and briefly. Do not continue the application or celebrate.' }; },
  celebrate: async (a) => { const r = await M.celebrate({ event: String(a.event || ''), headline: a.headline, message: a.message, copy: COPY }); return r; },
  show_layer: (a) => L.openLayer({ title: String(a.title || ''), summary: a.summary, rows: (a.rows || []).map((r) => ({ label: String(r.label), value: r.value == null ? null : String(r.value), n: typeof r.number === 'number' ? r.number : null })), kind: a.chart === 'bars' ? 'bars' : 'list', content: a.content || (a.chart === 'bars' ? 'spending' : 'info'), total: a.total && a.total.value ? { label: String(a.total.label || ''), value: String(a.total.value) } : null, note: a.note, backLabel: (COPY.layer && COPY.layer.back) || 'Back', noData: (COPY.layer && COPY.layer.nodata) || 'No data' }),
  propose_action: (a) => {
    if (K.hasPending()) return { ok: false, error: 'a_proposal_is_already_open' };
    const kind = ['transfer', 'offer', 'goal'].includes(a.kind) ? a.kind : null; if (!kind) return { ok: false, error: 'unknown_kind' };
    K.propose({ kind, moved: a.moved, title: String(a.title || ''), amount: a.amount ? String(a.amount) : '', rows: (a.rows || []).map((r) => ({ label: String(r.label), value: r.value == null ? null : String(r.value) })), notice: a.notice, copy: COPY, onDone: (status) => {
      let applied = null; if (kind === 'goal' && status === 'confirmed' && window.DEX.goalOrder) applied = window.DEX.goalOrder.apply((a.rows || []).map((r) => String(r.label))); // the order changes only after the explicit confirmation
      send({ type: 'conversation.item.create', item: { type: 'message', role: 'system', content: [{ type: 'input_text', text: status === 'simulated' ? 'This device cannot verify identity, so the person ran a clearly simulated walkthrough. Nothing was approved or verified and no money moved. Say so plainly.' : status === 'confirmed' ? (kind === 'goal' ? (applied && !applied.ok ? 'The person confirmed, but the order could not be applied because the goal names did not match. Say so and ask which goal to move.' : 'The person confirmed the new goal order. It is saved.') : 'The person passed Face ID. Verification alone does not mean it posted. Say it is ready to submit, and do not claim any money moved (this is a prototype).') : 'The person canceled. Nothing changed. ' + (COPY.confirm && COPY.confirm.canceled || '') }] } });
      send({ type: 'response.create' });
    } });
    return { ok: true, shown: true, note: 'The person must tap to confirm. Money moves and settlements need Face ID. You cannot approve for them. Wait for their decision.' };
  },
  list_mountains: () => (window.DEX && window.DEX.mountains ? window.DEX.mountains.list() : { ok: false, error: 'not_available_here' }),
  set_mountain: (a) => (window.DEX && window.DEX.mountains ? window.DEX.mountains.set(a.mountain, a.slot) : { ok: false, error: 'not_available_here' }),
  close_layer: () => L.closeLayer(),
  end_voice: () => ({ ok: true, note: 'A short goodbye is handled for you.' }),
  set_language: (a) => { const l = a.lang === 'es' ? 'es' : 'en'; B.dataset.lang = l; send({ type: 'session.update', session: { type: 'realtime', audio: { input: { transcription: { model: 'gpt-4o-mini-transcribe', language: l } } } } }); loadCopy(); return { ok: true }; },
};
async function handleCalls(output) {
  const calls = (output || []).filter((o) => o.type === 'function_call'); if (!calls.length) return;
  for (const c of calls) {
    let out;
    try { out = await (TOOLS[c.name] || (() => ({ ok: false, error: 'unknown tool' })))(JSON.parse(c.arguments || '{}')); }
    catch (err) { out = { ok: false, error: 'failed' }; }
    send({ type: 'conversation.item.create', item: { type: 'function_call_output', call_id: c.call_id, output: JSON.stringify(out) } });
  }
  lastKey = F.screenKey();
  if (calls.some((c) => c.name === 'end_voice')) return endVoice();
  send({ type: 'response.create' });
}
export async function initVoice() { await loadCopy(); mount(); labels(); }
/* Used by the account hub, which has no enrollment dock: it creates one, then asks for the voice UI to mount there. */
export { commit as commitTurn };
window.DEX = window.DEX || {}; window.DEX.voiceEnd = () => { try { endVoice(false); } catch (_) {} }; window.DEX.voiceTurn = commit; // typed turns made while a layer or the hub covers the stream
export async function mountVoice() { await loadCopy(); mount(); labels(); }
window.DEX = window.DEX || {}; window.DEX.milestone = (event, headline, message) => M.celebrate({ event, headline, message, copy: COPY });
initVoice();
