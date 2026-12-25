// Public identifiers (no credentials).
export const GA4_MEASUREMENT_ID = 'G-1TRY7CFCFG';
export const CLARITY_PROJECT_ID = 'zw79mz26w9';
// Session replay stays OFF until masking is verified (Clarity Strict mode, Liv transcript, vault, balances,
// typed fields masked in a real replay) and Adam approves. Flip to true in a reviewed PR; see Issue #7.
export const CLARITY_ENABLED = false;

const TESTER_RE = /^[a-z0-9_-]{1,24}$/;
const IDLE_THRESHOLD_MS = 30_000;
const MAX_STR_LEN = 40;

const COMMON_KEYS = new Set([
  'tester_id',
  'brand',
  'env',
  'device',
  'language',
  'step',
  'liv_mode',
]);

export const EVENT_ALLOWLIST = {
  page_view: new Set(['page_path']),
  step_view: new Set(['step_id', 'stage']),
  step_duration: new Set(['step_id', 'step_duration_ms', 'active_ms', 'idle_ms']),
  field_focus: new Set(['field_id', 'field_type']),
  field_change: new Set(['field_id', 'field_type']),
  field_error: new Set(['field_id', 'field_type', 'error_type']),
  button_tap: new Set(['element_id']),
  chip_tap: new Set(['element_id']),
  liv_chat_start: new Set(['trigger']),
  liv_chat_stop: new Set(['reason']),
  liv_voice_start: new Set(['trigger']),
  liv_voice_stop: new Set(['reason']),
  liv_hangup: new Set(['reason']),
  liv_human_handoff: new Set(['step_id']),
  layer_open: new Set(['layer_id']),
  layer_close: new Set(['layer_id']),
  faceid_prompt: new Set(['step_id']),
  faceid_result: new Set(['outcome']),
  vault_action: new Set(['action_type']),
  goal_step: new Set(['goal_type', 'step_id']),
  celebration_trigger: new Set(['tier', 'goal_type']),
  celebration_action: new Set(['tier', 'action']),
  drop_off: new Set(['step_id', 'session_duration_ms', 'active_ms', 'idle_ms']),
};

let state = {
  initialized: false,
  disabled: false,
  testerId: 'anonymous',
  brand: 'unknown',
  env: 'preview',
  device: 'desktop',
  language: 'en',
  step: 'entry',
  livMode: 'none',
  sessionStartMs: 0,
  stepStartMs: 0,
  lastActivityMs: 0,
  activeMs: 0,
  idleMs: 0,
  stepActiveMs: 0,
  stepIdleMs: 0,
  stepFlushed: false,
  dropped: false,
  sink: null,
};

function safeStr(val) {
  if (typeof val !== 'string') return val;
  return val.length > MAX_STR_LEN ? null : val;
}

export function sanitizeParams(eventName, rawParams = {}) {
  const allowed = EVENT_ALLOWLIST[eventName];
  if (!allowed) return null;
  const out = {};
  for (const [k, v] of Object.entries(rawParams || {})) {
    if (!allowed.has(k) && !COMMON_KEYS.has(k)) continue;
    if (v === undefined || v === null) continue;
    if (typeof v === 'string') {
      const s = safeStr(v);
      if (s !== null) out[k] = s;
    } else if (typeof v === 'number' || typeof v === 'boolean') {
      out[k] = v;
    }
  }
  return out;
}

export function validateTesterId(raw) {
  if (typeof raw !== 'string') return 'anonymous';
  const clean = raw.trim().toLowerCase();
  return TESTER_RE.test(clean) ? clean : 'anonymous';
}

function detectDevice(w = typeof window !== 'undefined' ? window.innerWidth : 1280) {
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function detectEnv(host = typeof location !== 'undefined' ? location.hostname : '') {
  return host === 'adam-michaelson.com' || host === 'www.adam-michaelson.com' ? 'prod' : 'preview';
}

function isTrackingDisabled() {
  try {
    if (typeof navigator !== 'undefined' && navigator.doNotTrack === '1') return true;
    if (typeof location !== 'undefined') {
      const q = new URLSearchParams(location.search);
      if (q.get('notrack') === '1') return true;
    }
  } catch {}
  return false;
}

function resolveTesterId() {
  try {
    const q = new URLSearchParams(location.search);
    const param = q.get('t');
    if (param) {
      const valid = validateTesterId(param);
      sessionStorage.setItem('dex_tester_id', valid);
      return valid;
    }
    const stored = sessionStorage.getItem('dex_tester_id');
    if (stored) return validateTesterId(stored);
  } catch {}
  return 'anonymous';
}

function accountElapsed(now) {
  const delta = Math.max(0, now - state.lastActivityMs);
  if (delta >= IDLE_THRESHOLD_MS) {
    state.idleMs += delta;
    state.stepIdleMs += delta;
  } else {
    state.activeMs += delta;
    state.stepActiveMs += delta;
  }
  state.lastActivityMs = now;
}

function emit(eventName, params = {}, useBeacon = false) {
  if (state.disabled) return;
  try {
    const enriched = {
      tester_id: state.testerId,
      brand: state.brand,
      env: state.env,
      device: state.device,
      language: state.language,
      step: state.step,
      liv_mode: state.livMode,
      ...params,
    };
    const clean = sanitizeParams(eventName, enriched);
    if (!clean) return;

    if (typeof state.sink === 'function') {
      state.sink(eventName, clean, useBeacon);
      return;
    }
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      if (useBeacon) clean.transport_type = 'beacon';
      window.gtag('event', eventName, clean);
    }
  } catch {}
}

export function track(eventName, params = {}) {
  if (!state.initialized && typeof window !== 'undefined') init();
  emit(eventName, params, false);
}

export function setStep(stepId, stage) {
  if (!stepId || typeof stepId !== 'string') return;
  const now = Date.now();
  if (state.initialized && state.step && !state.stepFlushed) {
    accountElapsed(now);
    emit('step_duration', {
      step_id: state.step,
      step_duration_ms: Math.max(0, now - state.stepStartMs),
      active_ms: state.stepActiveMs,
      idle_ms: state.stepIdleMs,
    });
  }
  state.step = stepId;
  state.stepStartMs = now;
  state.stepActiveMs = 0;
  state.stepIdleMs = 0;
  state.stepFlushed = false;
  emit('step_view', { step_id: stepId, ...(stage ? { stage } : {}) });
  clarityTag('step', stepId);
}

export function setLivMode(mode) {
  if (mode === 'text' || mode === 'voice' || mode === 'none') {
    state.livMode = mode;
    clarityTag('liv_mode', mode);
  }
}

function flushStep(useBeacon) {
  if (state.disabled || !state.initialized || state.stepFlushed) return;
  const now = Date.now();
  accountElapsed(now);
  state.stepFlushed = true;
  emit(
    'step_duration',
    {
      step_id: state.step,
      step_duration_ms: Math.max(0, now - state.stepStartMs),
      active_ms: state.stepActiveMs,
      idle_ms: state.stepIdleMs,
    },
    useBeacon
  );
}

// A hidden tab is not a drop-off: close out the step timing, then resume cleanly on return.
function onHidden() {
  flushStep(true);
}

function onVisible() {
  if (state.disabled || !state.initialized) return;
  const now = Date.now();
  state.stepStartMs = now;
  state.lastActivityMs = now;
  state.stepActiveMs = 0;
  state.stepIdleMs = 0;
  state.stepFlushed = false;
  state.dropped = false;
}

// drop_off fires only when the page is really going away.
function onPageHide() {
  if (state.disabled || !state.initialized) return;
  flushStep(true);
  if (state.dropped) return;
  state.dropped = true;
  const now = Date.now();
  emit(
    'drop_off',
    {
      step_id: state.step,
      session_duration_ms: Math.max(0, now - state.sessionStartMs),
      active_ms: state.activeMs,
      idle_ms: state.idleMs,
    },
    true
  );
}

function clarityTag(key, value) {
  try {
    if (!state.disabled && typeof window !== 'undefined' && typeof window.clarity === 'function') {
      window.clarity('set', key, value);
    }
  } catch {}
}

function loadVendorsAfterPaint() {
  if (state.disabled || typeof document === 'undefined') return;
  const load = () => {
    try {
      if (GA4_MEASUREMENT_ID && !GA4_MEASUREMENT_ID.includes('XXXX')) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function gtag() {
          window.dataLayer.push(arguments);
        };
        window.gtag('js', new Date());
        window.gtag('config', GA4_MEASUREMENT_ID, { send_page_view: false });
        const s = document.createElement('script');
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_MEASUREMENT_ID)}`;
        document.head.appendChild(s);
      }

      if (CLARITY_ENABLED && CLARITY_PROJECT_ID && !CLARITY_PROJECT_ID.includes('XXXX')) {
        (function (c, l, a, r, i, t, y) {
          c[a] =
            c[a] ||
            function () {
              (c[a].q = c[a].q || []).push(arguments);
            };
          t = l.createElement(r);
          t.async = 1;
          t.src = 'https://www.clarity.ms/tag/' + i;
          y = l.getElementsByTagName(r)[0];
          y.parentNode.insertBefore(t, y);
        })(window, document, 'clarity', 'script', CLARITY_PROJECT_ID);
        window.clarity('set', 'tester', state.testerId);
        window.clarity('set', 'brand', state.brand);
        window.clarity('set', 'env', state.env);
        window.clarity('set', 'step', state.step);
        window.clarity('set', 'liv_mode', state.livMode);
      }
    } catch {}
  };

  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => setTimeout(load, 0));
  } else {
    setTimeout(load, 0);
  }
}

function attachDelegatedListeners() {
  if (typeof document === 'undefined') return;
  const bump = () => accountElapsed(Date.now());
  ['pointerdown', 'keydown', 'scroll'].forEach((ev) =>
    document.addEventListener(ev, bump, { passive: true })
  );

  document.addEventListener('click', (e) => {
    const el = e.target?.closest?.('[data-track]');
    if (!el) return;
    const id = el.getAttribute('data-track');
    const isChip = el.classList?.contains('chip') || el.getAttribute('role') === 'option';
    track(isChip ? 'chip_tap' : 'button_tap', { element_id: id });
  });

  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (!el || !['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) return;
    const fieldId = el.getAttribute?.('data-track');
    if (fieldId) track('field_focus', { field_id: fieldId, field_type: el.type || el.tagName.toLowerCase() });
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (!el || !['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) return;
    const fieldId = el.getAttribute?.('data-track');
    if (fieldId) track('field_change', { field_id: fieldId, field_type: el.type || el.tagName.toLowerCase() });
  });

  document.addEventListener(
    'invalid',
    (e) => {
      const el = e.target;
      if (!el) return;
      const fieldId = el.getAttribute?.('data-track');
      if (fieldId) track('field_error', { field_id: fieldId, field_type: el.type || 'unknown', error_type: 'validation' });
    },
    true
  );

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') onHidden();
    else onVisible();
  });
  window.addEventListener('pagehide', onPageHide);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) onVisible();
  });
}

export function init(opts = {}) {
  if (state.initialized) return;
  const now = Date.now();
  state.initialized = true;
  state.disabled = isTrackingDisabled();
  state.sink = opts.sink || null;
  state.testerId = opts.testerId ? validateTesterId(opts.testerId) : resolveTesterId();
  state.brand = opts.brand || (typeof window !== 'undefined' && window.DEX?.brand) || 'unknown';
  state.env = opts.env || detectEnv();
  state.device = opts.device || detectDevice();
  state.language = opts.language || (typeof document !== 'undefined' ? document.documentElement.lang : 'en') || 'en';
  state.sessionStartMs = now;
  state.stepStartMs = now;
  state.lastActivityMs = now;
  state.stepFlushed = false;

  if (!state.disabled && typeof document !== 'undefined') {
    document.body?.setAttribute('data-clarity-mask', 'true');
    attachDelegatedListeners();
    loadVendorsAfterPaint();
    emit('page_view', { page_path: typeof location !== 'undefined' ? location.pathname : '/' });
  }
}

// Test hooks: lifecycle handlers and a re-init that works under node:test.
export const _lifecycle = { onHidden, onVisible, onPageHide };
export function _resetForTest(opts) {
  state.initialized = false;
  state.step = 'entry';
  state.livMode = 'none';
  state.dropped = false;
  init(opts);
}

if (typeof window !== 'undefined') {
  window.DexAnalytics = { init, track, setStep, setLivMode };
}
