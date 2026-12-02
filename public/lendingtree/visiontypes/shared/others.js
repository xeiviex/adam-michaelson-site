/* The line at the foot of each prototype's end-of-run modals that leads to the other two visiontypes. */
const ALL = [['lifecycle', 'LendingTree website and app'], ['assistant', 'Inside ChatGPT'], ['embedded', 'Embedded in a partner']];
export const othersHtml = (me) => `<p class="pm-more" id="pmMore"><span>See the other visiontypes</span>${ALL.filter((a) => a[0] !== me).map(([id, t]) => `<a href="/lendingtree/visiontypes/${id}/">${t} <b aria-hidden="true">&rsaquo;</b></a>`).join('')}</p>`;
/* Put it at the bottom of the modal's card, once. */
export function addOthers(card, me) { if (card && !card.querySelector('#pmMore')) card.insertAdjacentHTML('beforeend', othersHtml(me)); }
