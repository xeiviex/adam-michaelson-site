/* Voice for /achieve/mobile: the shared Liv voice layer on top of the iMessage-style prototype.
   The page keeps its own flow; mobile-adapter.js lets Liv read and drive it. Brand-neutral: Achieve or FDR from the page. */
const V = '?v=rel1221b';
const off = new URLSearchParams(location.search).get('voice') === 'off';
if (!off) (async () => {
  const L = window.__liv; if (!L) return;
  const base = '/dex/voice/';
  for (const f of ['voice-base.css', 'voice-ui.css']) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + f + V; document.head.append(l); }
  const st = document.createElement('style');
  st.textContent = `:root{--acc:#38aa3a;--ind-d:color-mix(in srgb,var(--ind) 80%,#000);--ind-t:color-mix(in srgb,var(--ind) 8%,#fff);--ind-m:color-mix(in srgb,var(--ind) 28%,#fff);--ind-a:color-mix(in srgb,var(--ind) 14%,transparent);--ink:#1f2120;--mut:#666877;--line:#e4e5ee;--line-d:#d3d5e2;--tint:#f6f7fb;--r:8px}
footer.dock-in .row{align-items:center}footer .vo-dock{position:relative;z-index:3;margin:0 10px 6px;pointer-events:auto}
footer .row [data-vo="mic"]{width:44px;height:44px;margin:0 0 0 6px}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}`;
  document.head.append(st);
  const B = (await import('/dex/brands.js' + V)).BRANDS, br = B[L.fdr ? 'fdr' : 'achieve1'] || B.achieve1 || Object.values(B)[0];
  document.body.dataset.brand = L.fdr ? 'fdr' : 'achieve1';
  window.DEX = Object.assign(window.DEX || {}, { brand: L.fdr ? 'fdr' : 'achieve1', mobile: true, humanInfo: () => br.dc || null,
    addTurn: (who, text) => { try { L.bubble(String(text), who === 'user'); return true; } catch (e) { return false; } } });
  const footer = document.querySelector('footer'), row = footer.querySelector('.row');
  footer.classList.add('dock-in'); row.classList.add('dock-row');
  const V2 = await import(base + 'voice.js' + '?v=voice33'), A = await import(base + 'mobile-adapter.js' + '?v=voice33');
  V2.useAdapter(A);
  await V2.mountVoice();
  const mic = footer.querySelector('[data-vo="mic"]');
  if (mic) { row.insertBefore(mic, row.querySelector('form')); mic.addEventListener('click', () => L.pause(), true); }
})();
