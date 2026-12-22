/* Hiker avatar: layered SVG, built from options. Demo only.
   hikerSVG({skin, hair, hairStyle, coat, view:'front'|'back', geared, gear:{id:tier}, mood, camp}) -> string */
export const SKINS = ['#f6d7bd', '#e8b98f', '#c98f62', '#a46a43', '#7a4a2d', '#4f2f1e'];
export const HAIRS = ['#1d1612', '#4a2f1d', '#8a5a2b', '#c9a24a', '#a8a8a8', '#b3402a'];
export const STYLES = [['short', 'Short'], ['long', 'Long'], ['bun', 'Bun'], ['curly', 'Curly'], ['buzz', 'Buzz'], ['braids', 'Braids']];
export const COATS = ['#2f6fed', '#d9542b', '#2e8b57', '#7b4fd1', '#c2306b', '#1f2a44'];

export const PRESETS = [
  { name: 'Sam', skin: 0, hair: 2, style: 'short', coat: 0 },
  { name: 'Maya', skin: 3, hair: 0, style: 'curly', coat: 1 },
  { name: 'Jo', skin: 1, hair: 1, style: 'long', coat: 2 },
  { name: 'Dev', skin: 2, hair: 0, style: 'buzz', coat: 3 },
  { name: 'Ana', skin: 4, hair: 0, style: 'braids', coat: 4 },
  { name: 'Kai', skin: 5, hair: 4, style: 'bun', coat: 5 },
];

// Gear catalog. tiers[0] = basic, [1] = trail, [2] = premium (lighter, sleeker).
export const GEAR = [
  { id: 'boots', tiers: ['Worn boots', 'Trail boots', 'Premium featherlight boots'], start: 0, earn: 1 },
  { id: 'poles', tiers: ['', 'Trekking poles', 'Carbon trekking poles'], earn: 1 },
  { id: 'water', tiers: ['Small water bottle', 'Big bottle + water filter', 'Ultralight filter system'], start: 0, earn: 2 },
  { id: 'pack', tiers: ['Daypack', 'Trail backpack', 'Premium ultralight pack'], start: 0, earn: 3 },
  { id: 'food', tiers: ['', 'Food pack', 'Premium trail rations'], earn: 3 },
  { id: 'rain', tiers: ['', 'Rain jacket', 'Premium waterproof shell'], earn: 4 },
  { id: 'coat', tiers: ['Light jacket', 'Warm coat', 'Premium down coat'], start: 0, earn: 4 },
  { id: 'aid', tiers: ['', 'First-aid kit', 'Premium medical kit'], earn: 5 },
  { id: 'camp', tiers: ['', 'Tent, sleeping bag + pad', 'Premium ultralight camp set'], earn: 5 },
  { id: 'rope', tiers: ['', 'Climbing rope', 'Premium lightweight rope'], earn: 6 },
];
// Stage = milestones reached (0..6). Stage 6 also upgrades everything to premium.
export function owned(stage) {
  const o = {};
  for (const g of GEAR) {
    if (stage >= g.earn && g.earn > 0) o[g.id] = stage >= 6 ? 2 : 1;
    else if (g.start === 0) o[g.id] = stage >= 6 ? 2 : (stage >= g.earn && g.earn > 0 ? 1 : 0);
  }
  return o;
}
export const stageGear = (s) => GEAR.filter((g) => g.earn === s);
export const gearName = (id, tier) => GEAR.find((g) => g.id === id).tiers[tier];

const sh = (c, p) => `color-mix(in srgb, ${c} ${100 - p}%, #000)`;

function hair(style, c, view) {
  const back = view === 'back';
  const top = `<path d="M52 56a18 18 0 0 1 36 0v4H52z" fill="${c}"/>`;
  switch (style) {
    case 'long': return `<path d="M50 60a20 22 0 0 1 40 0v30c0 6-6 8-8 4l-1-30H59l-1 30c-2 4-8 2-8-4z" fill="${c}"/>${back ? '<rect x="52" y="52" width="36" height="42" rx="14" fill="' + c + '"/>' : top}`;
    case 'bun': return `<circle cx="70" cy="36" r="8" fill="${c}"/>${back ? '<circle cx="70" cy="62" r="19" fill="' + c + '"/>' : top}`;
    case 'curly': return `<g fill="${c}">${[[54, 52], [62, 45], [72, 43], [82, 46], [88, 54], [52, 62], [90, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join('')}${back ? '<circle cx="70" cy="62" r="19"/>' : ''}</g>`;
    case 'buzz': return `<path d="M52 58a18 17 0 0 1 36 0v-1c0 0-4-7-18-7s-18 7-18 7z" fill="${c}" opacity=".85"/>${back ? '<circle cx="70" cy="62" r="18.5" fill="' + c + '" opacity=".85"/>' : ''}`;
    case 'braids': return `${back ? '<circle cx="70" cy="62" r="19" fill="' + c + '"/>' : top}<path d="M52 60l-4 36M88 60l4 36" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
    default: return back ? `<circle cx="70" cy="60" r="19" fill="${c}"/>` : `${top}<path d="M52 56h36" stroke="${c}" stroke-width="4"/>`;
  }
}

const TIERC = [['#8a7a64', '#6b5d45'], ['#3f7d58', '#2f5e41'], ['#2b2f3a', '#111318']];

export function hikerSVG(o) {
  const skin = SKINS[o.skin], hc = HAIRS[o.hair], coat = COATS[o.coat];
  const g = o.gear || {}, geared = !!o.geared, back = o.view === 'back';
  const t = (id) => (g[id] === undefined ? -1 : g[id]);
  const pk = t('pack'), cl = t('coat');
  const prem = (id) => t(id) === 2;
  const jacket = !geared ? '#8c919e' : cl === 2 ? sh(coat, 25) : coat;
  const pants = !geared ? '#3b4a6b' : '#7a6a4f';
  const bootC = !geared ? '#f3f3f3' : TIERC[Math.max(0, t('boots'))][1].replace('#6b5d45', '#5a4632');
  const bootS = t('boots') === 2 ? '#d9d9de' : bootC;
  const slim = pk === 2 ? 0.8 : 1;
  const sleeve = jacket;
  const face = back ? '' : `
    <g class="eyes"><circle cx="63" cy="64" r="2" fill="#241a14"/><circle cx="77" cy="64" r="2" fill="#241a14"/></g>
    <path class="brows" d="M59 59l7-1.5M74 57.5l7 1.5" stroke="${sh(hc, 10)}" stroke-width="1.6" stroke-linecap="round"/>
    <path class="mouth m-smile" d="M62 72q8 7 16 0" stroke="#7a2e20" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path class="mouth m-flat" d="M64 73h12" stroke="#7a2e20" stroke-width="2" stroke-linecap="round"/>
    <ellipse class="mouth m-pant" cx="70" cy="73" rx="4.5" ry="3.4" fill="#7a2e20"/>
    <path class="sweat" d="M88 50c3 5 4 8 0 9-4-1-3-4 0-9z" fill="#7cc7f2"/>`;
  const packBack = geared ? `
    <g class="packb">
      <rect x="${70 - 24 * slim}" y="82" width="${48 * slim}" height="${pk === 0 ? 34 : 46}" rx="9" fill="${TIERC[Math.max(0, pk)][pk === 2 ? 1 : 0]}"/>
      ${pk >= 1 ? `<rect x="${70 - 16 * slim}" y="104" width="${32 * slim}" height="14" rx="5" fill="${TIERC[pk][1]}"/>` : ''}
      ${prem('pack') ? `<rect x="64" y="86" width="12" height="3" rx="1.5" fill="${coat}"/>` : ''}
      ${t('camp') >= 1 ? `<rect x="${70 - 22 * slim}" y="${pk === 0 ? 118 : 128}" width="${44 * slim}" height="8" rx="4" fill="${prem('camp') ? '#3a3f4d' : '#c46a2b'}"/>` : ''}
    </g>` : `<rect x="50" y="84" width="40" height="28" rx="8" fill="#6c7280" opacity=".0"/>`;
  const rainHood = t('rain') >= 1 ? `<path d="M56 82q14-14 28 0z" fill="${prem('rain') ? '#1f2a44' : '#f2b705'}"/>` : '';
  const hat = geared && cl < 0 ? '' : '';
  const poles = t('poles') >= 1 ? `
    <g class="poleL"><path d="M38 118L30 196" stroke="${prem('poles') ? '#20232b' : '#b9bcc6'}" stroke-width="3" stroke-linecap="round"/></g>
    <g class="poleR"><path d="M102 118L110 196" stroke="${prem('poles') ? '#20232b' : '#b9bcc6'}" stroke-width="3" stroke-linecap="round"/></g>` : '';
  const hip = !geared ? '' : `
    ${t('water') >= 0 && !back ? `<g><rect x="90" y="112" width="9" height="${t('water') === 0 ? 16 : 20}" rx="3" fill="${t('water') === 2 ? '#20232b' : '#3d9bd9'}"/>${t('water') >= 1 ? '<rect x="91" y="108" width="7" height="5" rx="2" fill="#d9d9de"/>' : ''}</g>` : ''}
    ${t('aid') >= 1 && !back ? `<g><rect x="42" y="114" width="12" height="11" rx="3" fill="${prem('aid') ? '#20232b' : '#fff'}" stroke="#d63a2f" stroke-width="1.5"/><path d="M48 116v7M44.5 119.5h7" stroke="#d63a2f" stroke-width="2"/></g>` : ''}
    ${t('food') >= 1 && !back ? `<rect x="55" y="118" width="11" height="8" rx="3" fill="${prem('food') ? '#c9a24a' : '#a0693a'}"/>` : ''}
    ${t('rope') >= 1 ? `<g fill="none" stroke="${prem('rope') ? '#e8a531' : '#d9b36a'}" stroke-width="3"><ellipse cx="${back ? 70 : 52}" cy="${back ? 134 : 96}" rx="${back ? 20 : 9}" ry="${back ? 5 : 14}" transform="${back ? '' : 'rotate(-20 52 96)'}"/></g>` : ''}`;
  const straps = geared && !back ? `<path d="M56 84v30M84 84v30" stroke="${TIERC[Math.max(0, pk)][1]}" stroke-width="4" opacity=".9"/>` : '';
  const everyday = !geared && !back ? '<path d="M58 80h24v6c-4 3-20 3-24 0z" fill="#767b88"/><path d="M62 96h16" stroke="#6b7080" stroke-width="2" stroke-linecap="round"/>' : '';
  return `<svg class="hiker m-${o.mood || 'steady'}${o.camp ? ' camp' : ''}${geared ? ' geared' : ''}" viewBox="0 0 140 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${o.label || 'Your hiker'}">
  ${o.camp ? '<g class="log"><rect x="20" y="186" width="100" height="12" rx="6" fill="#6b4a2d"/><circle cx="20" cy="192" r="6" fill="#8a6038"/><circle cx="120" cy="192" r="6" fill="#8a6038"/></g>' : ''}
  <ellipse cx="70" cy="204" rx="38" ry="6" fill="#000" opacity=".18"/>
  ${poles}
  <g class="root">
   <g class="legs">
    <g class="legL"><rect x="54" y="118" width="15" height="72" rx="7" fill="${pants}"/><path d="M50 186h22v10a4 4 0 0 1-4 4H52a4 4 0 0 1-4-4z" fill="${bootS}"/>${geared && t('boots') >= 1 ? `<rect x="52" y="184" width="18" height="4" fill="${TIERC[t('boots')][0]}" opacity=".8"/>` : ''}</g>
    <g class="legR"><rect x="71" y="118" width="15" height="72" rx="7" fill="${pants}"/><path d="M68 186h22v10a4 4 0 0 1-4 4H72a4 4 0 0 1-4-4z" fill="${bootS}"/></g>
   </g>
   <g class="upper">
    <rect x="48" y="80" width="44" height="50" rx="14" fill="${jacket}"/>
    ${back ? packBack : ''}
    ${everyday}
    ${geared && !back ? `<rect x="48" y="118" width="44" height="12" rx="6" fill="${sh(jacket, 18)}"/>` : ''}
    ${rainHood}
    ${straps}
    ${hip}
    <g class="armL"><rect x="38" y="84" width="14" height="44" rx="7" fill="${sleeve}"/><circle cx="45" cy="130" r="6.5" fill="${skin}"/></g>
    <g class="armR"><rect x="88" y="84" width="14" height="44" rx="7" fill="${sleeve}"/><circle class="biceps" cx="100" cy="95" r="8" fill="${sleeve}"/><circle cx="95" cy="130" r="6.5" fill="${skin}"/></g>
    <g class="head">
     <rect x="64" y="76" width="12" height="10" fill="${sh(skin, 8)}"/>
     <circle cx="70" cy="62" r="19" fill="${skin}"/>
     ${!back ? `<circle cx="51" cy="64" r="3.4" fill="${skin}"/><circle cx="89" cy="64" r="3.4" fill="${skin}"/>` : ''}
     ${hair(o.hairStyle, hc, o.view)}
     ${face}
    </g>
    ${!back && geared && pk >= 0 ? `<g opacity=".95"><rect x="38" y="88" width="9" height="${pk === 2 ? 28 : 36}" rx="4" fill="${TIERC[pk][1]}" opacity=".0"/></g>` : ''}
   </g>
  </g>
</svg>`;
}

/* Animation CSS shared by every hiker instance (moods by class on the svg). */
export const HIKER_CSS = `
.hiker{overflow:visible;display:block}
.hiker .root,.hiker .upper,.hiker .head,.hiker .armL,.hiker .armR,.hiker .legL,.hiker .legR,.hiker .biceps,.hiker .packb{transform-box:view-box}
.hiker .root{transform-origin:70px 200px}.hiker .upper{transform-origin:70px 125px}.hiker .head{transform-origin:70px 80px}
.hiker .armL{transform-origin:45px 90px}.hiker .armR{transform-origin:95px 90px}
.hiker .legL{transform-origin:61px 120px}.hiker .legR{transform-origin:78px 120px}
.hiker .mouth,.hiker .sweat,.hiker .biceps{display:none}
.hiker .eyes{transform-origin:70px 64px;animation:blink 5s infinite}
@keyframes blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
/* steady: look around, straight face */
.m-steady .m-flat{display:inline}
.m-steady .head{animation:look 7s ease-in-out infinite}
.m-steady .root{animation:breathe 4s ease-in-out infinite}
@keyframes look{0%,10%{transform:rotate(0)}25%,40%{transform:rotate(-7deg)}55%,70%{transform:rotate(7deg)}85%,100%{transform:rotate(0)}}
@keyframes breathe{50%{transform:translateY(-1.2px)}}
/* energized: smile, flex, run in place */
.m-energized .m-smile{display:inline}
.m-energized .root{animation:bounce .5s ease-in-out infinite}
.m-energized .legL{animation:runL .5s ease-in-out infinite}.m-energized .legR{animation:runR .5s ease-in-out infinite}
.m-energized .armL{animation:swingL .5s ease-in-out infinite}
.m-energized .armR{animation:flex 2.6s ease-in-out infinite}
.m-energized .biceps{display:inline;animation:bump 2.6s ease-in-out infinite;transform-origin:100px 95px}
@keyframes bounce{50%{transform:translateY(-4px)}}
@keyframes runL{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
@keyframes runR{0%,100%{transform:rotate(14deg)}50%{transform:rotate(-14deg)}}
@keyframes swingL{0%,100%{transform:rotate(18deg)}50%{transform:rotate(-18deg)}}
@keyframes flex{0%,25%{transform:rotate(0)}40%,70%{transform:rotate(-125deg)}85%,100%{transform:rotate(0)}}
@keyframes bump{0%,25%{opacity:0}40%,70%{opacity:1;transform:scale(1.4)}85%,100%{opacity:0}}
/* winded: bent over, hands on knees, wipes brow, sweat; then rests at camp */
.m-winded .m-pant{display:inline;animation:pant 1.6s ease-in-out infinite}
.m-winded .sweat{display:inline;animation:drip 3s ease-in infinite}
.m-winded .upper{animation:huff 1.8s ease-in-out infinite;transform-origin:70px 125px}
.m-winded .armL{transform:rotate(14deg);transform-origin:45px 90px}
.m-winded .armR{animation:wipe 7s ease-in-out infinite}
.m-winded .eyes{transform:scaleY(.55)}
.m-winded .legL,.m-winded .legR{transform:rotate(0)}
@keyframes huff{0%,100%{transform:rotate(22deg) translateY(6px) scale(1)}50%{transform:rotate(24deg) translateY(6px) scale(1.035)}}
@keyframes pant{50%{transform:scaleY(1.5)}}
@keyframes drip{0%,60%{opacity:0;transform:translateY(0)}65%{opacity:1}100%{opacity:0;transform:translateY(24px)}}
@keyframes wipe{0%,55%{transform:rotate(-14deg)}62%,78%{transform:rotate(-165deg)}85%,100%{transform:rotate(-14deg)}}
.camp .log{display:block}
@media (prefers-reduced-motion:reduce){.hiker *{animation:none!important}}
.dress .gearin{animation:gearin .7s both}
@keyframes gearin{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}
`;
