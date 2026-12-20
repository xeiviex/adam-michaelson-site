/* Liv voice client. Phase 1-2 skeleton: mic control, pre-permission sheet, WebRTC to OpenAI Realtime,
   live indicator, captions, speaker toggle, tool bridge to the flow adapter.
   Contract: body[data-voice], [data-vo="..."] hooks (see docs/dex/UNIFIED-PROTOTYPE-SPEC.md section 3.5). */
import * as F from './flow-adapter.js';

const B = document.body;
const BASE = new URL('./', import.meta.url).href;
const FLAG = 'liv.voice.seen';
let lastKey = '', watch = null, watchTimer = 0, capUser = null, capLiv = null, pc = null, dc = null, stream = null, audioEl = null, analyser = null, raf = 0, capTimer = 0, capLive = '', cap = null;
let state = 'off', cutoff = 0, ac = null, speakerOn = true, pendingSensitiveItem = false;

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k === 'text') n.textContent = v; else n.setAttribute(k, v); }
  kids.forEach((k) => n.append(k)); return n;
};
const brand = () => (window.DEX && window.DEX.brand) || 'achieve1';
const lang = () => B.dataset.lang || ((navigator.language || 'en').slice(0, 2) === 'es' ? 'es' : 'en');

let COPY = { indicator: { listening: 'Listening', thinking: 'Thinking', speaking: 'Liv is speaking', muted: 'Mic muted' }, speaker: { on: 'Spoken replies on', off: 'Spoken replies off' }, mic: { start: 'Talk to Liv', stop: 'Stop voice' } };
async function loadCopy() {
  const l = lang(); B.dataset.lang = l; B.dataset.brand = brand();
  try { const r = await fetch(BASE + 'copy.' + l + '.json?v=voice4'); if (r.ok) COPY = await r.json(); } catch (_) {}
  labels();
}
function labels() {
  const m = $('[data-vo="mic"]'), sp = $('[data-vo="speaker"]');
  if (m) m.setAttribute('aria-label', state === 'off' || state === 'prompting' || state === 'error' || state === 'denied' ? COPY.mic.start : COPY.mic.stop);
  if (sp) sp.setAttribute('aria-label', speakerOn ? COPY.speaker.on : COPY.speaker.off);
}
function setState(s) { state = s; B.dataset.voice = s; labels(); announce(s); }
function announce(s) {
  const lab = $('[data-vo="indicator"] .vo-label');
  const key = { listening: 'listening', hearing: 'listening', thinking: 'thinking', speaking: 'speaking', muted: 'muted', connecting: 'thinking' }[s];
  if (lab) lab.textContent = key ? COPY.indicator[key] : '';
}

/* ---------- UI ---------- */
function mount() {
  if ($('[data-vo="mic"]')) return;
  const row = $('.dock-row'), dockIn = $('.dock-in');
  if (!row || !dockIn) return;
  if (!navigator.mediaDevices || !window.RTCPeerConnection) return; // typing stays the whole experience
  const mic = el('button', { type: 'button', 'data-vo': 'mic', 'aria-label': COPY.mic.start, 'aria-pressed': 'false' });
  row.insertBefore(mic, row.firstChild); // beside the chat field
  mic.addEventListener('click', onMic);

  const bar = el('div', { class: 'vo-bar', hidden: '' });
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
  const copy = {
    preprompt: ['Talk with Liv', 'Your browser will ask to use your microphone. Liv listens only while voice is on, and anything private, like your Social Security number, is always typed, never spoken.', 'Continue'],
    denied: ['Microphone is off', 'No problem. You can keep typing, or allow the microphone in your browser settings and tap the mic again.', 'Got it'],
    error: ['Voice is not available right now', 'You can keep typing and Liv will answer there.', 'Got it'],
  }[kind];
  const s = el('div', { class: 'vo-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': copy[0], 'data-vo': kind });
  const box = el('div', { class: 'vo-sheet-in' }, el('h3', { text: copy[0] }), el('p', { text: copy[1] }));
  const go = el('button', { type: 'button', class: 'btn vo-go', text: copy[2] });
  const cancel = el('button', { type: 'button', class: 'lnk vo-cancel', text: kind === 'preprompt' ? 'Not now' : 'Close' });
  box.append(go, cancel); s.append(box); document.body.append(s); go.focus();
  return new Promise((res) => {
    go.onclick = () => { closeSheet(); res(true); };
    cancel.onclick = () => { closeSheet(); res(false); };
    s.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeSheet(); res(false); } });
  });
}
function closeSheet() { const had = document.querySelector('.vo-sheet'); document.querySelectorAll('.vo-sheet').forEach((n) => n.remove()); const m = $('[data-vo="mic"]'); if (had && m) m.focus({ preventScroll: true }); }

function caption(text, final, who = 'liv') {
  if (!cap) return;
  const node = who === 'user' ? capUser : capLiv;
  node.textContent = F.redact(text).text;
  if (who === 'user') capLiv.textContent = '';
  clearTimeout(capTimer); if (final && who === 'liv') capTimer = setTimeout(() => { capUser.textContent = ''; capLiv.textContent = ''; }, 8000);
  cap.scrollTop = cap.scrollHeight;
}

/* ---------- controls ---------- */
async function onMic() {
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
async function start() {
  pauseAuto();
  setState('connecting');
  $('.vo-bar').hidden = false; $('[data-vo="mic"]').setAttribute('aria-pressed', 'true');
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch (e) {
    setState('denied'); teardown(); await sheet('denied'); return setState('off');
  }
  let sess;
  try {
    const r = await fetch('/api/liv/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ brand: brand(), lang: lang(), context: F.contextSummary() }) });
    sess = await r.json(); if (!r.ok || !sess.value) throw new Error(sess.error || 'session');
  } catch (e) { return fail(); }
  try {
    pc = new RTCPeerConnection();
    audioEl = el('audio'); audioEl.autoplay = true; audioEl.muted = !speakerOn; document.body.append(audioEl);
    pc.ontrack = (ev) => { audioEl.srcObject = ev.streams[0]; };
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));
    meter(stream);
    dc = pc.createDataChannel('oai-events');
    dc.onmessage = (m) => { try { onEvent(JSON.parse(m.data)); } catch (_) {} };
    dc.onopen = () => { setState('listening'); lastKey = F.screenKey(); startWatch(); send({ type: 'response.create' }); }; // Liv speaks first
    pc.onconnectionstatechange = () => { if (pc && ['failed', 'disconnected', 'closed'].includes(pc.connectionState) && state !== 'off') fail(); };
    const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
    const r = await fetch('https://api.openai.com/v1/realtime/calls', { method: 'POST', body: offer.sdp, headers: { Authorization: 'Bearer ' + sess.value, 'Content-Type': 'application/sdp' } });
    if (!r.ok) throw new Error('sdp');
    await pc.setRemoteDescription({ type: 'answer', sdp: await r.text() });
    cutoff = setTimeout(() => { caption('Voice time is up for now. You can start again anytime.', true); stop(); }, (sess.maxSeconds || 900) * 1000);
  } catch (e) { fail(); }
}
async function fail() { teardown(); setState('error'); await sheet('error'); setState('off'); }
function stop() { teardown(); setState('off'); }
function teardown() {
  stopWatch(); clearTimeout(cutoff); cancelAnimationFrame(raf);
  try { dc && dc.close(); } catch (_) {} try { pc && pc.close(); } catch (_) {}
  stream && stream.getTracks().forEach((t) => t.stop());
  audioEl && audioEl.remove(); try { ac && ac.close(); } catch (_) {}
  pc = dc = stream = audioEl = ac = analyser = null;
  const bar = $('.vo-bar'); if (bar) bar.hidden = true;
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
      } else caption(t, true, 'user');
      break;
    }
    case 'response.created': aiText = ''; setState('thinking'); break;
    case 'output_audio_buffer.started': setState('speaking'); break;
    case 'response.output_audio_transcript.delta': aiText += e.delta || ''; setState('speaking'); caption(aiText, false); break;
    case 'response.output_audio_transcript.done': caption(e.transcript || aiText, true); break;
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
  handoff_human: () => { const b = $('#humanBtn'); if (b) b.click(); return { ok: true }; },
  show_helpline: () => { helpline(); return { ok: true }; },
  set_language: (a) => { B.dataset.lang = a.lang === 'es' ? 'es' : 'en'; return { ok: true }; },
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
  send({ type: 'response.create' });
}
function helpline() {
  if ($('.vo-help')) return;
  const n = el('div', { class: 'vo-help', 'data-vo': 'helpline', role: 'alert' }, el('b', { text: 'You are not alone.' }), el('span', { text: ' In the US you can call or text 988 any time to reach the Suicide and Crisis Lifeline.' }));
  const a = el('a', { href: 'tel:988', class: 'btn', text: 'Call 988' }); n.append(a);
  const d = $('.dock-in'); d && d.prepend(n);
}

export async function initVoice() { await loadCopy(); mount(); }
initVoice();
