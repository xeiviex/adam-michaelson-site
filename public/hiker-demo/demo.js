import { hikerSVG, HIKER_CSS, SKINS, HAIRS, STYLES, COATS, PRESETS, GEAR, owned, stageGear, gearName } from './hiker.js?v=1';
import { runSummit } from './summit.js?v=1';

const $ = (s) => document.querySelector(s);
const st = document.createElement('style'); st.textContent = HIKER_CSS; document.head.appendChild(st);
const KEY = 'hikerDemo1';
const S = Object.assign({ look: { ...PRESETS[0] }, stage: 0, step: 0, days: 0, cons: { water: 0, mix: 0, aid: 0 }, sound: false, songs: {} },
  (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
let cheer = 0; /* timestamp until which the hiker cheers */

/* ---- energy model ----
   Days since a completed step: 0-4 energized, 5-9 steady, 10+ winded. Winded is the floor (never empty). */
const energy = () => (S.days <= 3 ? 100 - S.days * 6 : S.days < 10 ? 70 - (S.days - 4) * 6 : 25);
const moodOf = () => (performance.now() < cheer ? 'energized' : energy() >= 66 ? 'energized' : energy() >= 34 ? 'steady' : 'winded');
const MOOD = {
  energized: ['Feeling strong', 'Smiling, loosening up, ready to move.'],
  steady: ['Steady pace', 'Looking around, taking it all in.'],
  winded: ['Resting at camp', 'Catching their breath. Nothing is lost, and one small step gets them moving again.'],
};

/* ---- route ---- */
const PTS = [[450, 620], [640, 570], [540, 505], [770, 455], [670, 385], [910, 335], [830, 262], [1040, 222], [990, 165], [1100, 122]];
const d = 'M' + PTS.map((p) => p.join(' ')).join(' L');
const map = $('#map');
map.innerHTML = `<image href="/dex/mountain.jpg" width="2172" height="724"/>
<path id="rt" class="route" d="${d}"/><path id="rd" class="done" d="${d}"/><g id="flags"></g>`;
const rt = $('#rt'), rdn = $('#rd'), len = rt.getTotalLength();
const frac = (i) => i / 7; /* flags: 1..6 milestones, 7 summit */
function at(f) { const p = rt.getPointAtLength(len * Math.min(1, f)); return p; }
const progress = () => (S.stage + S.step / 3) / 7;
function nextLabel() { return S.stage < 6 ? `Milestone ${S.stage + 1}` : 'Summit'; }
function nextReveal() {
  if (S.stage >= 6) return { name: 'Plant your flag on the summit', hint: 'The view from the top' };
  const items = stageGear(S.stage + 1).map((g) => gearName(g.id, 1)).concat(S.stage + 1 === 2 ? [] : []);
  const one = S.step >= 2;
  return { name: one ? items.join(' + ') || 'Better gear' : 'A new piece of gear', hint: one ? 'One step away' : 'Complete more steps to reveal it' };
}

function drawMap() {
  rdn.style.strokeDasharray = `${len * progress()} ${len}`;
  $('#flags').innerHTML = [1, 2, 3, 4, 5, 6, 7].map((i) => {
    const p = at(frac(i)), reached = S.stage >= i, next = i === S.stage + 1;
    return `<g class="flag" data-i="${i}" transform="translate(${p.x} ${p.y})"><circle r="${i === 7 ? 24 : 19}" fill="${reached ? '#38aa3a' : next ? '#fff' : 'rgba(255,255,255,.75)'}" stroke="${next ? '#3300ff' : '#fff'}" stroke-width="${next ? 5 : 3}"/><text y="7" text-anchor="middle" font-size="${i === 7 ? 22 : 19}" font-weight="800" fill="${reached ? '#fff' : '#1f2a44'}">${i === 7 ? '★' : reached ? '✓' : i}</text></g>`;
  }).join('');
  const p = at(progress());
  const dot = $('#dot');
  dot.style.left = (p.x / 2172 * 100) + '%'; dot.style.top = (p.y / 724 * 100) + '%';
  $('#mapSub').textContent = S.stage < 6 ? `Stage ${S.stage + 1} of 6` : 'Final stretch';
}
$('#flags') ; map.addEventListener('click', (e) => {
  const f = e.target.closest('.flag'); if (!f) return;
  const i = +f.dataset.i; const tip = $('#tip'); const p = at(frac(i));
  let t;
  if (i <= S.stage) t = i === 7 ? 'Summit' : `Milestone ${i}: ` + stageGear(i).map((g) => gearName(g.id, 1)).join(' + ');
  else if (i === S.stage + 1) { const r = nextReveal(); t = `${nextLabel()}: ${r.name}`; }
  else t = i === 7 ? 'The summit' : `Milestone ${i}: a surprise`;
  tip.hidden = false; tip.textContent = t; tip.style.left = (p.x / 2172 * 100) + '%'; tip.style.top = (p.y / 724 * 100) + '%';
  clearTimeout(tip._t); tip._t = setTimeout(() => (tip.hidden = true), 3200);
});

/* ---- gear glyphs ---- */
const G = {
  boots: '<path d="M6 6h8v8l7 3v4H6z" fill="#8a6038"/>', poles: '<path d="M8 4l-3 20M18 4l3 20" stroke="#8d93a3" stroke-width="2.4" stroke-linecap="round"/>',
  water: '<rect x="9" y="7" width="8" height="16" rx="3" fill="#3d9bd9"/><rect x="10" y="3" width="6" height="4" rx="1.5" fill="#bfc4d0"/>',
  pack: '<rect x="5" y="5" width="16" height="19" rx="5" fill="#6b7a94"/><rect x="8" y="13" width="10" height="7" rx="2" fill="#4c5a73"/>',
  food: '<path d="M5 20c0-8 4-14 8-14s8 6 8 14z" fill="#c9a24a"/>', rain: '<path d="M4 17a9 9 0 0 1 18 0z" fill="#f2b705"/><path d="M9 19v4M13 19v5M17 19v4" stroke="#3d9bd9" stroke-width="2" stroke-linecap="round"/>',
  coat: '<path d="M7 5l-4 6 4 2v11h12V13l4-2-4-6-3 3h-6z" fill="#2f6fed"/>', aid: '<rect x="4" y="7" width="18" height="14" rx="3" fill="#fff" stroke="#d63a2f" stroke-width="2"/><path d="M13 10v8M9 14h8" stroke="#d63a2f" stroke-width="2.4"/>',
  camp: '<path d="M2 22L13 4l11 18z" fill="#c46a2b"/><path d="M13 12l-4 10h8z" fill="#7a3f14"/>', rope: '<circle cx="13" cy="13" r="8" fill="none" stroke="#d9b36a" stroke-width="3"/><circle cx="13" cy="13" r="3.6" fill="none" stroke="#d9b36a" stroke-width="3"/>',
};
const glyph = (id) => `<svg viewBox="0 0 26 26" aria-hidden="true">${G[id]}</svg>`;
const TIERN = ['Basic', 'Trail', 'Premium'];

/* ---- hiker render ---- */
const hk = (o) => hikerSVG(Object.assign({ skin: S.look.skin, hair: S.look.hair, hairStyle: S.look.style, coat: S.look.coat, view: 'front', geared: true, gear: owned(S.stage), mood: moodOf() }, o));

/* ---- drill-in card ---- */
function renderCard() {
  const m = moodOf(), e = energy(), g = owned(S.stage), n = Object.keys(g).length;
  const nextItems = S.stage < 6 ? stageGear(S.stage + 1) : [];
  const one = S.step >= 2;
  const packPct = Math.round(((n / 10) * 0.7 + Math.min(1, (S.cons.water + S.cons.mix + S.cons.aid) / 12) * 0.3) * 100);
  $('#card').innerHTML = `<button class="x" aria-label="Close" id="cx">×</button>
  <div class="cardrow"><div class="stage-art" id="art">${hk({ mood: m, camp: m === 'winded' })}</div>
  <div><p class="mood">${MOOD[m][0]}</p><p class="moodsub">${MOOD[m][1]}</p>
   <div class="meter nrg"><label><span>Energy</span><span>${m === 'winded' ? 'Resting' : m === 'steady' ? 'Steady' : 'Strong'}</span></label><div class="bar"><i style="width:${e}%"></i></div></div>
   <div class="meter pck"><label><span>Pack</span><span>${packPct}%</span></label><div class="bar"><i style="width:${packPct}%"></i></div></div></div></div>
  ${m === 'winded' ? `<p class="moodsub" style="margin-top:10px"><b>Liv:</b> Your hiker is ready when you are. One small step today gets them back on the trail.</p>` : ''}
  <div class="h4">Gear</div><div class="pack">${Object.entries(g).map(([id, t]) => `<div class="tile t${t}"><span class="tier">${TIERN[t]}</span>${glyph(id)}${gearName(id, t)}</div>`).join('')}
  ${nextItems.map((it) => `<div class="tile sil${one ? ' reveal' : ''}">${glyph(it.id)}${one ? gearName(it.id, 1) : 'Next at ' + nextLabel()}</div>`).join('')}</div>
  <div class="cons"><span>Water ×${S.cons.water}</span><span>Trail mix ×${S.cons.mix}</span><span>Bandages ×${S.cons.aid}</span></div>
  <div class="row"><button class="btn sm" id="cstep">Complete a small step (demo)</button><button class="btn sm alt" id="cman">Manage my hiker</button></div>`;
  $('#cx').onclick = closeCard; $('#cstep').onclick = () => { doStep(); }; $('#cman').onclick = () => { closeCard(); openHiker(); };
}
function placeFromDot(on) {
  const c = $('#card'), dot = $('#dot'), h = $('#hero');
  const r = dot.getBoundingClientRect();
  c.style.left = on ? '50%' : (r.left + r.width / 2) + 'px'; c.style.top = on ? '50%' : (r.top + r.height / 2) + 'px';
}
function openCard() { renderCard(); const c = $('#card'); c.classList.remove('on'); placeFromDot(false); void c.offsetWidth; $('#scrim').classList.add('on'); c.classList.add('on'); placeFromDot(true); $('#tip').hidden = true; }
function closeCard() { const c = $('#card'); c.classList.remove('on'); placeFromDot(false); $('#scrim').classList.remove('on'); }
$('#dot').onclick = openCard; $('#scrim').onclick = closeCard;
addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeCard(); document.querySelectorAll('.modal.on').forEach((m) => m.classList.remove('on')); } });

/* ---- toast ---- */
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 3600); }

/* ---- progress actions ---- */
const CONS = ['water', 'mix', 'aid']; let ci = 0;
function doStep() {
  S.days = Math.max(0, S.days - 3);
  S.cons[CONS[ci++ % 3]]++; S.step++;
  if (S.step >= 3) { if (S.stage >= 6) { save(); sync(); return playSummit(); } S.step = 0; S.stage++; S.days = 0; milestone(); }
  else { cheer = performance.now() + 2500; toast('Step complete: ' + ['a water', 'trail mix', 'a bandage'][(ci - 1) % 3] + ' added to the pack'); }
  save(); sync();
}
function milestone() {
  cheer = performance.now() + 5000;
  const items = stageGear(S.stage).map((g) => gearName(g.id, S.stage >= 6 ? 2 : 1));
  toast(`Milestone ${S.stage}: ${items.join(' + ')}${S.stage >= 6 ? ' and premium upgrades for everything' : ''}`);
  playClip('milestone', 10);
  setTimeout(sync, 5100);
}
function sync() { drawMap(); if ($('#card').classList.contains('on')) renderCard(); drawControls(); }

/* ---- music (iTunes preview clips, like /me/music/) ---- */
let audio, fadeT;
function chime() {
  try { const c = new (window.AudioContext || window.webkitAudioContext)(); [523, 659, 784].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.connect(g); g.connect(c.destination); const t = c.currentTime + i * 0.18; g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7); o.start(t); o.stop(t + 0.75); }); } catch {}
}
function playClip(which, secs) {
  if (!S.sound) return;
  const s = S.songs[which]; stopClip();
  if (!s) { if (which === 'milestone') chime(); return; }
  audio = new Audio(s.url); audio.volume = 0; audio.play().catch(() => toast('Tap Sound on first so the browser allows audio'));
  let v = 0; clearInterval(fadeT); const t0 = Date.now();
  fadeT = setInterval(() => { const el = (Date.now() - t0) / 1000; v = Math.min(1, el / 1.2, Math.max(0, (secs - el) / 1.5)); audio.volume = Math.max(0, Math.min(1, v)) * 0.8; if (el >= secs) stopClip(); }, 80);
}
function stopClip() { clearInterval(fadeT); if (audio) { audio.pause(); audio = null; } }
function search(q) { return new Promise((res, rej) => { const cb = 'jp' + Date.now(); const sc = document.createElement('script'); window[cb] = (r) => { res(r.results || []); sc.remove(); delete window[cb]; }; sc.onerror = () => { rej(); sc.remove(); }; sc.src = `https://itunes.apple.com/search?media=music&entity=song&limit=6&callback=${cb}&term=${encodeURIComponent(q)}`; document.head.appendChild(sc); setTimeout(() => rej(), 8000); }); }

/* ---- manage hiker (Profile > My hiker) ---- */
function openHiker() {
  const sh = $('#sHiker'); $('#mHiker').classList.add('on');
  const sw = (arr, key, round) => `<div class="chips">${arr.map((c, i) => `<button class="sw${S.look[key] === i ? ' on' : ''}" data-k="${key}" data-v="${i}" style="background:${c}" aria-label="${key} ${i + 1}"></button>`).join('')}</div>`;
  sh.innerHTML = `<button class="x" id="hx" aria-label="Close">×</button><h2 style="margin:0 0 10px">My hiker</h2>
  <div class="mgrid"><div class="stage-art" style="height:230px">${hk({ mood: 'steady' })}</div><div>
   <label class="val">Quick picks</label><div class="chips">${PRESETS.map((p, i) => `<button class="chip" data-p="${i}">${p.name}</button>`).join('')}</div>
   <label>Skin tone</label>${sw(SKINS, 'skin')}<label>Hair color</label>${sw(HAIRS, 'hair')}
   <label>Hair style</label><div class="chips">${STYLES.map(([k, n]) => `<button class="chip${S.look.style === k ? ' on' : ''}" data-st="${k}">${n}</button>`).join('')}</div>
   <label>Jacket color</label>${sw(COATS, 'coat')}</div></div>
  <div class="h4">Gear collection</div><div class="pack">${GEAR.map((g) => { const t = owned(S.stage)[g.id]; return t === undefined ? `<div class="tile sil">${glyph(g.id)}Locked</div>` : `<div class="tile t${t}"><span class="tier">${TIERN[t]}</span>${glyph(g.id)}${gearName(g.id, t)}</div>`; }).join('')}</div>
  <div class="h4">Music</div>
  <div id="songs"></div><input type="search" id="q" placeholder="Search a song (30-second previews)"><div id="res"></div>
  <div class="row"><button class="btn sm alt" id="hdress">Replay getting dressed</button><button class="btn sm" id="hdone">Done</button></div>`;
  const close = () => { $('#mHiker').classList.remove('on'); sync(); save(); };
  $('#hx').onclick = close; $('#hdone').onclick = close; $('#hdress').onclick = () => { close(); dressUp(); };
  sh.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { S.look[b.dataset.k] = +b.dataset.v; save(); openHiker(); }));
  sh.querySelectorAll('[data-st]').forEach((b) => (b.onclick = () => { S.look.style = b.dataset.st; save(); openHiker(); }));
  sh.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { const p = PRESETS[+b.dataset.p]; S.look = { ...p }; save(); openHiker(); }));
  const songs = () => { $('#songs').innerHTML = ['milestone', 'summit'].map((w) => `<div class="song"><div><b>${w === 'milestone' ? 'Milestone song' : 'Summit song'}</b><span>${S.songs[w] ? S.songs[w].title + ' · ' + S.songs[w].artist : 'None chosen'}</span></div><button class="btn sm alt" data-play="${w}">Preview</button></div>`).join(''); document.querySelectorAll('[data-play]').forEach((b) => (b.onclick = () => { const was = S.sound; S.sound = true; playClip(b.dataset.play, 8); S.sound = was; })); };
  songs();
  let qt; $('#q').oninput = (e) => { clearTimeout(qt); const q = e.target.value.trim(); if (q.length < 2) return; qt = setTimeout(async () => {
    $('#res').innerHTML = '<p class="moodsub">Searching…</p>';
    try { const r = (await search(q)).filter((x) => x.previewUrl); $('#res').innerHTML = r.map((x, i) => `<div class="song"><img src="${x.artworkUrl60}" alt=""><div><b>${x.trackName}</b><span>${x.artistName}</span></div><button class="btn sm alt" data-w="milestone" data-i="${i}">Milestone</button><button class="btn sm alt" data-w="summit" data-i="${i}">Summit</button></div>`).join('') || '<p class="moodsub">No previews found.</p>';
      $('#res').querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { const x = r[+b.dataset.i]; S.songs[b.dataset.w] = { url: x.previewUrl, title: x.trackName, artist: x.artistName }; save(); songs(); })); }
    catch { $('#res').innerHTML = '<p class="moodsub">Could not reach the music search from here. It works on the live site.</p>'; } }, 350); };
}

/* ---- getting-dressed animation ---- */
function dressUp() {
  const sh = $('#sDress'); $('#mDress').classList.add('on');
  const frames = [
    ['Everyday clothes', { geared: false, gear: {} }],
    ['Hiking pants and boots', { geared: true, gear: { boots: 0 }, pants: 1 }],
    ['A light jacket', { geared: true, gear: { boots: 0, coat: 0 } }],
    ['A daypack', { geared: true, gear: { boots: 0, coat: 0, pack: 0 } }],
    ['And a water bottle', { geared: true, gear: { boots: 0, coat: 0, pack: 0, water: 0 } }],
    ['Ready to climb', { geared: true, gear: { boots: 0, coat: 0, pack: 0, water: 0 }, mood: 'energized' }],
  ];
  sh.innerHTML = `<button class="x" id="dx" aria-label="Close">×</button><div class="dress-cap" id="dcap"></div><div class="dress-stage" id="dst"></div><div class="row"><button class="btn sm" id="dagain">Replay</button></div>`;
  let timers = [];
  const play = () => { timers.forEach(clearTimeout); frames.forEach(([cap, o], i) => timers.push(setTimeout(() => { $('#dcap').textContent = cap; $('#dst').innerHTML = hk(Object.assign({ mood: 'steady' }, o)); $('#dst svg').classList.add('dress'); }, i * 1100))); };
  $('#dx').onclick = () => { timers.forEach(clearTimeout); $('#mDress').classList.remove('on'); }; $('#dagain').onclick = play; play();
}

/* ---- summit ---- */
let summitRun;
function playSummit() {
  const root = $('#summit'), end = $('#end'); root.classList.add('on'); end.classList.remove('on'); closeCard();
  const back = hikerSVG({ skin: S.look.skin, hair: S.look.hair, hairStyle: S.look.style, coat: S.look.coat, view: 'back', geared: true, gear: owned(6), mood: 'steady' }).replace('>', '><style>.biceps,.sweat,.mouth{display:none}</style>');
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(back);
  summitRun = runSummit({ root, hikerImg: url, playMusic: () => playClip('summit', 34),
    onDone: () => { end.innerHTML = '<h2 style="margin:0 0 4px">You made it.</h2><p class="moodsub">Liv: Take a breath. What would you like to climb next?</p><div class="row" style="justify-content:center"><button class="btn sm" id="sreplay">Replay</button><button class="btn sm alt" id="sclose">Close</button></div>'; end.classList.add('on'); $('#sreplay').onclick = () => { stopSummit(); playSummit(); }; $('#sclose').onclick = stopSummit; } });
}
function stopSummit() { stopClip(); summitRun && summitRun.stop(); summitRun = null; $('#summit').classList.remove('on'); }
$('#skip').onclick = stopSummit;

/* ---- demo controls ---- */
function drawControls() {
  const e = energy(), m = moodOf();
  $('#controls').innerHTML = `
  <div class="box"><h3>Hiker</h3><div class="chips">${PRESETS.map((p, i) => `<button class="chip${S.look.name === p.name ? ' on' : ''}" data-pre="${i}">${p.name}</button>`).join('')}</div>
   <div class="row"><button class="btn sm" id="cman2">My hiker (Profile)</button><button class="btn sm alt" id="cdress">Getting dressed</button></div></div>
  <div class="box"><h3>Energy</h3><label>Days since the last completed step: <span class="val">${S.days}</span></label><input type="range" id="cdays" min="0" max="14" value="${S.days}">
   <p class="moodsub" style="margin:8px 0 0">State: <b>${m}</b> (energized to 4 days, steady to 9, winded at 10+; never empty)</p></div>
  <div class="box"><h3>Progress</h3><label>Milestones reached: <span class="val">${S.stage} of 6</span></label><input type="range" id="cstage" min="0" max="6" value="${S.stage}">
   <label>Small steps in this stage: <span class="val">${S.step} of 3</span></label><input type="range" id="cstepr" min="0" max="2" value="${S.step}">
   <div class="row"><button class="btn sm" id="cdo">Complete a small step</button><button class="btn sm alt" id="csum">Play summit sequence</button></div></div>
  <div class="box"><h3>Sound</h3><div class="chips"><button class="chip${S.sound ? ' on' : ''}" id="csnd">${S.sound ? 'Sound on' : 'Sound off (default)'}</button></div>
   <p class="moodsub" style="margin:8px 0 0">Pick songs in My hiker. With none chosen, milestones play a soft chime.</p></div>`;
  document.querySelectorAll('[data-pre]').forEach((b) => (b.onclick = () => { S.look = { ...PRESETS[+b.dataset.pre] }; save(); sync(); }));
  $('#cman2').onclick = openHiker; $('#cdress').onclick = dressUp; $('#cdo').onclick = doStep; $('#csum').onclick = playSummit;
  $('#cdays').oninput = (ev) => { S.days = +ev.target.value; save(); drawControlsKeep('cdays'); if ($('#card').classList.contains('on')) renderCard(); };
  $('#cstage').oninput = (ev) => { S.stage = +ev.target.value; S.step = 0; S.days = 0; save(); drawMap(); if ($('#card').classList.contains('on')) renderCard(); drawControlsKeep('cstage'); };
  $('#cstepr').oninput = (ev) => { S.step = +ev.target.value; save(); drawMap(); if ($('#card').classList.contains('on')) renderCard(); drawControlsKeep('cstepr'); };
  $('#csnd').onclick = () => { S.sound = !S.sound; save(); if (S.sound) chime(); drawControls(); };
}
function drawControlsKeep(id) { /* re-render labels without losing slider drag */
  const v = document.getElementById(id).value; drawControls(); const el = document.getElementById(id); el.value = v;
  const f = document.getElementById(id); f.focus();
}
drawMap(); drawControls();
if (location.hash === '#card') setTimeout(openCard, 400);
if (location.hash === '#summit') setTimeout(playSummit, 400);
if (location.hash === '#dress') dressUp();
if (location.hash === '#hiker') openHiker();
