/* Keep what is being typed into above the on-screen keyboard, and anchored to it.
   On iPhones the keyboard does not resize the page: it slides over the bottom of it, and Safari may also pan the
   page up to show the field. What is left visible is the "visual viewport". While the keyboard is up, the page is
   pinned to exactly that rectangle (wherever Safari has panned to), so the layout fits above the keyboard and
   anything at its bottom edge sits on top of the keys. Pages can then use html.kb to tidy up, for example to drop
   a tab bar and put the ask field on the bottom edge.

   The keyboard counts as up only when a field has the cursor AND the visible area is clearly shorter than it was
   with no field in use. Comparing against the window height alone is not safe: on some phone browsers the visible
   area is always shorter than the window by the height of their toolbars, which would pin the page on first load
   and push its top edge under the address bar.
   Where the browser resizes the page itself (most Android browsers) the heights agree and this does nothing. */
export function fitKeyboard() {
  const vv = window.visualViewport;
  if (!vv) return;
  let was = false, rest = vv.height; /* rest: the tallest the visible area has been with no keyboard */
  const B = document.body.style;
  const typing = () => { const a = document.activeElement; return !!(a && a.matches && a.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, [contenteditable=""], [contenteditable="true"]')); };
  const fit = () => {
    if (!typing() || vv.height > rest) rest = Math.max(rest, vv.height);
    const open = typing() && rest - vv.height > 120;
    if (!typing() && !was) rest = vv.height; /* toolbars come and go: follow them while no keyboard is involved */
    if (open) {
      B.position = 'fixed'; B.left = '0'; B.right = '0'; B.width = '100%';
      B.top = `${Math.max(0, Math.round(vv.offsetTop))}px`;
      B.height = `${Math.round(vv.height)}px`;
    } else if (was) { B.position = ''; B.left = ''; B.right = ''; B.width = ''; B.top = ''; B.height = ''; }
    if (open !== was) { was = open; document.documentElement.classList.toggle('kb', open); }
  };
  vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit);
  document.addEventListener('focusin', () => setTimeout(fit, 0)); document.addEventListener('focusout', () => setTimeout(fit, 0));
  fit();
}
