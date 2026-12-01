/* The prototype's own controls, shared by every Bison prototype: the Auto-play button and Prototype menu bottom-left,
   the "auto-play paused" callout, and the dialog that ends a walkthrough. Styles are in /bison/proto.css.

   mountProto({
     intro        one sentence for the top of the menu
     jumps        [{ id, label }] for the "Jump to" buttons
     jump(id)     put the prototype in the state for that jump and show it
     restart()    put the prototype back at the very beginning and show it
     next()       what auto-play should do next (see /bison/customer/autoplay.js)
     end          { title, body } for the closing dialog
   })
   Returns { restart(auto) } so a page's own "start again" button can do the same thing as the dialog. */
import { initAuto, setAuto, autoOn, SPEEDS, getSpeed, setSpeed } from '/bison/customer/autoplay.js?v=2';

const IC_PAUSE = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3.5" y="2.5" width="3.2" height="11" rx="1" fill="currentColor"/><rect x="9.3" y="2.5" width="3.2" height="11" rx="1" fill="currentColor"/></svg>';
const IC_PLAY = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4.5 2.8v10.4a.6.6 0 0 0 .9.5l8.2-5.2a.6.6 0 0 0 0-1L5.4 2.3a.6.6 0 0 0-.9.5z" fill="currentColor"/></svg>';
const esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

export function mountProto(o) {
  const wrap = document.createElement('div');
  wrap.innerHTML =
    '<div class="dev" id="dev">' +
      '<div class="dev-menu" id="devMenu" hidden><p>' + esc(o.intro) + ' It plays by itself; touch anything to take over.</p>' +
        '<div class="dev-lbl2">Speed</div><div class="dev-seg" id="devSpeed" role="group" aria-label="Auto-play speed"></div>' +
        '<div class="dev-lbl2">Jump to</div><div class="dev-jumps" id="devJumps">' +
          o.jumps.map(function (j) { return '<button type="button" data-jump="' + esc(j.id) + '">' + esc(j.label) + '</button>'; }).join('') + '</div>' +
        '<button type="button" id="doReset">Start over</button>' +
        '<p class="dev-fine">Sample data. Nothing here is a real offer, lender or customer.</p></div>' +
      '<div class="dev-tip" id="devTip" role="status" hidden><span class="dev-tag">Prototype</span><b>Auto-play paused</b>' +
        '<p>It’s yours to explore now. Have fun, or let it play on.</p>' +
        '<div class="dev-tip-b"><button type="button" id="devResume">Resume auto-play</button><button type="button" class="q" id="devTipX">Keep exploring</button></div></div>' +
      '<div class="dev-combo">' +
        '<button type="button" class="dev-main" id="devToggle" aria-pressed="true"><span>Auto-play</span><span class="dev-ic" id="devIc"></span></button>' +
        '<button type="button" class="dev-caret" id="devBtn" aria-expanded="false" aria-controls="devMenu" aria-haspopup="true" aria-label="Prototype controls"><span>Prototype</span>' +
        '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>' +
    '</div>' +
    '<dialog class="endbox" id="endBox" aria-labelledby="endTitle">' +
      '<span class="end-ic" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4.5 10.5 8.5 14.5 15.5 6"/></svg></span>' +
      '<h2 id="endTitle">' + esc(o.end.title) + '</h2><p>' + esc(o.end.body) + ' Auto-play has stopped.</p>' +
      '<div class="end-acts"><button type="button" class="btn pri" id="endAgain">Watch it again</button><button type="button" class="btn" id="endExplore">Explore it myself</button></div>' +
      '<button type="button" class="link" id="endStay">Stay on this screen</button><p class="fine">Everything shown is sample data.</p></dialog>';
  while (wrap.firstChild) document.body.append(wrap.firstChild);

  const $ = function (id) { return document.getElementById(id); };
  const dev = $('dev'), menu = $('devMenu'), btn = $('devBtn'), tipEl = $('devTip'), end = $('endBox');
  function tip(show) { clearTimeout(tip.t); tipEl.hidden = !show; if (show) tip.t = setTimeout(function () { tip(false); }, 14000); }
  function setMenu(open) { if (open) tip(false); menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); }
  function paint(on) {
    const t = $('devToggle');
    $('devIc').innerHTML = on ? IC_PAUSE : IC_PLAY;
    t.setAttribute('aria-pressed', String(on)); t.setAttribute('aria-label', on ? 'Auto-play is on. Pause' : 'Auto-play is paused. Play'); t.classList.toggle('paused', !on);
    $('devSpeed').innerHTML = Object.keys(SPEEDS).map(function (k) { return '<button type="button" data-speed="' + k + '" aria-pressed="' + (getSpeed() === k) + '">' + SPEEDS[k].label + '</button>'; }).join('');
    if (on) tip(false);
  }
  /* Back to the very beginning, with auto-play on or off. */
  function restart(auto) { if (end.open) end.close(); setMenu(false); tip(false); o.restart(); setAuto(!!auto); }
  /* Pressing play when the walkthrough has nothing left to do starts it again from the top. */
  function play() { if (o.next().end) o.restart(); setAuto(true); }

  btn.addEventListener('click', function () { setMenu(menu.hidden); });
  $('devToggle').addEventListener('click', function () { if (autoOn()) setAuto(false); else play(); });
  $('devResume').addEventListener('click', play);
  $('devTipX').addEventListener('click', function () { tip(false); });
  $('devSpeed').addEventListener('click', function (e) { const b = e.target.closest('[data-speed]'); if (!b) return; setSpeed(b.dataset.speed); paint(autoOn()); });
  $('devJumps').addEventListener('click', function (e) { const b = e.target.closest('[data-jump]'); if (!b) return; setMenu(false); o.jump(b.dataset.jump); });
  $('doReset').addEventListener('click', function () { restart(true); });
  $('endAgain').addEventListener('click', function () { restart(true); });
  $('endExplore').addEventListener('click', function () { restart(false); });
  $('endStay').addEventListener('click', function () { end.close(); });
  document.addEventListener('pointerdown', function (e) { if (!menu.hidden && !dev.contains(e.target)) setMenu(false); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); btn.focus(); } });

  initAuto({
    next: o.next, onChange: paint,
    onInterrupt: function () { tip(true); },
    onEnd: function () { tip(false); setMenu(false); if (!end.open) end.showModal(); },
    product: function (n) { return !dev.contains(n) && !end.contains(n); }
  });
  return { restart: restart };
}
