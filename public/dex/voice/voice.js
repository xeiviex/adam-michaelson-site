/* Liv voice client. Phase 1-2 skeleton: mic control, pre-permission sheet, WebRTC to OpenAI Realtime,
   live indicator, captions, speaker toggle, tool bridge to the flow adapter.
   Contract: body[data-voice], [data-vo="..."] hooks (see docs/dex/UNIFIED-PROTOTYPE-SPEC.md section 3.5). */
import * as F from './flow-adapter.js';

const B = document.body;
const BASE = new URL('./', import.meta.url).href;
const FLAG = 'liv.voice.seen';
let pc = null, dc = null, stream = null, audioEl = null, analyser = null, raf = 0, capTimer = 0, capLive = '', cap = null;
let state = 'off', cutoff = 0, ac = null, speakerOn = true, pendingSensitiveItem = false;

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k === 'text') n.textContent = v; else n.setAttribute(k, v); }
  kids.forEach((k) => n.append(k)); return n;
};
const brand = () => (window.DEX && window.DEX.brand) || 'achieve1';
const lang = () => B.dataset.lang || ((navigator.language || 'en').slice(0, 2) === 'es' ? 'es' : 'en');

function setState(s) { state = s; B.dataset.voice = s; announce(s); }
function announce(s) {
  const live = $('[data-vo="indicator"] .vo-sr');
  const t = { listening: 'Liv is listening', hearing: 'Hearing you', thinking: 'Liv is thinking', speaking: 'Liv is speaking', muted: 'Microphone muted', error: 'Voice unavailable', connecting: 'Connecting' }[s];
  if (live && t) live.textContent = t;
}

/* ---------- UI ---------- */
function mount() {
  if ($('.vo-mic')) return;
  const form = $('#askForm'), dockIn = $('.dock-in');
  if (!form || !dockIn) return;
  if (!navigator.mediaDevices || !window.RTCPeerConnection) return; // typing stays the whole experience
  const mic = el('button', { type: 'button', class: 'vo-mic', 'data-vo': 'mic', 'aria-label': 'Talk to Liv', 'aria-pressed': 'false' });
  mic.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  form.insertBefore(mic, $('#sendBtn'));
  mic.addEventListener('click', onMic);

  const bar = el('div', { class: 'vo-bar', hidden: '' });
  const ind = el('div', { class: 'vo-ind', 'data-vo': 'indicator', role: 'status' });
  ind.append(el('span', { class: 'vo-dot', 'data-vo': 'level' }), el('span', { class: 'vo-sr', 'aria-live': 'polite' }));
  cap = el('div', { class: 'vo-cap', 'data-vo': 'caption', 'aria-live': 'off' });
  const spk = el('button', { type: 'button', class: 'vo-spk', 'data-vo': 'speaker', 'aria-label': 'Mute Liv\u2019s voice', 'aria-pressed': 'true' });
  spk.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>';
  spk.addEventListener('click', toggleSpeaker);
  const end = el('button', { type: 'button', class: 'vo-end', 'aria-label': 'End voice', text: 'End' });
  end.addEventListener('click', () => stop());
  bar.append(ind, cap, spk, end);
  dockIn.insertBefore(bar, $('.dock-row'));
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
function closeSheet() { document.querySelectorAll('.vo-sheet').forEach((n) => n.remove()); }

function caption(text, final) {
  if (!cap) return;
  cap.textContent = F.redact(text).text; cap.classList.toggle('final', !!final);
  clearTimeout(capTimer); if (final) capTimer = setTimeout(() => { cap.textContent = ''; }, 6000);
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
  const b = $('[data-vo="speaker"]'); b.setAttribute('aria-pressed', String(speakerOn));
  b.setAttribute('aria-label', speakerOn ? 'Mute Liv\u2019s voice' : 'Unmute Liv\u2019s voice');
  if (audioEl) audioEl.muted = !speakerOn;
}

function pauseAuto() { const b = $('#devPlay'); if (b && /pause/i.test(b.getAttribute('aria-label') || '')) b.click(); }

/* ---------- connection ---------- */
async function start() {
  pauseAuto();
  setState('connecting');
  $('.vo-bar').hidden = false; $('.vo-mic').setAttribute('aria-pressed', 'true');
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
    dc.onopen = () => { setState('listening'); send({ type: 'response.create' }); }; // Liv speaks first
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
  clearTimeout(cutoff); cancelAnimationFrame(raf);
  try { dc && dc.close(); } catch (_) {} try { pc && pc.close(); } catch (_) {}
  stream && stream.getTracks().forEach((t) => t.stop());
  audioEl && audioEl.remove(); try { ac && ac.close(); } catch (_) {}
  pc = dc = stream = audioEl = ac = analyser = null;
  const bar = $('.vo-bar'); if (bar) bar.hidden = true;
  const m = $('.vo-mic'); if (m) m.setAttribute('aria-pressed', 'false');
  if (cap) cap.textContent = '';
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
        caption('Please type that one. I will wait.', true);
      } else caption(t, true);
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
  send({ type: 'response.create' });
}
function helpline() {
  if ($('.vo-help')) return;
  const n = el('div', { class: 'vo-help', 'data-vo': 'helpline', role: 'alert' }, el('b', { text: 'You are not alone.' }), el('span', { text: ' In the US you can call or text 988 any time to reach the Suicide and Crisis Lifeline.' }));
  const a = el('a', { href: 'tel:988', class: 'btn', text: 'Call 988' }); n.append(a);
  const d = $('.dock-in'); d && d.prepend(n);
}

export function initVoice() { mount(); }
initVoice();
