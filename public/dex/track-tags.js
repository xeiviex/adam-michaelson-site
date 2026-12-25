/* Gives every button, chip and form field a stable data-track id the moment someone first touches it, so analytics.js can count taps and field events.
   Ids come from data-vo, name or id when there is one, otherwise from the element's kind and its position inside the nearest labelled container.
   Never from visible text, so a name, amount or merchant can never end up in an id. Under 40 characters. */
const SEL = 'button, a.btn, [role=button], [role=option], .chip, input, select, textarea';
const clean = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
function idFor(el) {
  const own = el.getAttribute('data-vo') || el.getAttribute('name') || el.id;
  if (own) return clean(own).slice(0, 38);
  const scope = el.closest('[data-vo], [id], dialog, .card, .hb-sheet, section') || document.body;
  const sid = clean(scope.getAttribute('data-vo') || scope.id || scope.className.toString().split(' ')[0] || scope.tagName).slice(0, 20);
  const same = [...scope.querySelectorAll(el.tagName.toLowerCase())];
  const kind = el.classList.contains('chip') ? 'chip' : el.tagName === 'BUTTON' || el.tagName === 'A' ? 'btn' : (el.type || el.tagName.toLowerCase());
  return (sid + '-' + kind + same.indexOf(el)).slice(0, 38);
}
function tag(e) {
  const el = e.target && e.target.closest && e.target.closest(SEL);
  if (el && !el.hasAttribute('data-track')) el.setAttribute('data-track', idFor(el));
}
export function installTrackTags() {
  if (window.__trackTags) return; window.__trackTags = true;
  ['pointerdown', 'focusin', 'click', 'change'].forEach((ev) => document.addEventListener(ev, tag, true));
}
installTrackTags();
