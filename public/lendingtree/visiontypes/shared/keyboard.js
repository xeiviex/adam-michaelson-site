/* Keep what is being typed into above the on-screen keyboard, and anchored to it.
   On iPhones the keyboard does not resize the page: it slides over the bottom of it, and Safari may also pan the
   page up to show the field. What is left visible is the "visual viewport". While the keyboard is up, the page is
   pinned to exactly that rectangle (wherever Safari has panned to), so the layout fits above the keyboard and
   anything at its bottom edge sits on top of the keys. Pages can then use html.kb to tidy up, for example to drop
   a tab bar and put the ask field on the bottom edge.
   Where the browser resizes the page itself (most Android browsers) the two heights agree and this does nothing. */
export function fitKeyboard() {
  const vv = window.visualViewport;
  if (!vv) return;
  let was = false;
  const B = document.body.style;
  const fit = () => {
    const open = innerHeight - vv.height > 120;
    if (open) {
      B.position = 'fixed'; B.left = '0'; B.right = '0'; B.width = '100%';
      B.top = `${Math.max(0, Math.round(vv.offsetTop))}px`;
      B.height = `${Math.round(vv.height)}px`;
    } else if (was) { B.position = ''; B.left = ''; B.right = ''; B.width = ''; B.top = ''; B.height = ''; }
    if (open !== was) { was = open; document.documentElement.classList.toggle('kb', open); }
  };
  vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit);
  fit();
}
