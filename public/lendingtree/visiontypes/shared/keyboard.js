/* Keep what is being typed into above the on-screen keyboard.
   On iPhones the keyboard does not resize the page: it slides over the bottom of it, and anything anchored there
   (the ask field, the composer) ends up underneath. The visual viewport is what is left visible, so while the
   keyboard is up the page is made exactly that tall and held at the top, and the layout fits above the keyboard.
   Where the browser resizes the page itself (most Android browsers), the two heights agree and this does nothing. */
export function fitKeyboard() {
  const vv = window.visualViewport;
  if (!vv) return;
  let was = false;
  const fit = () => {
    const open = innerHeight - vv.height > 120;
    if (open) {
      document.body.style.height = `${Math.round(vv.height)}px`;
      if (scrollX || scrollY || vv.offsetTop) scrollTo(0, 0);
    } else if (was) document.body.style.height = '';
    if (open !== was) {
      was = open; document.documentElement.classList.toggle('kb', open);
      /* once the layout has settled, make sure the field itself is in view */
      const a = document.activeElement;
      if (open && a && a.matches && a.matches('input, textarea, [contenteditable]')) setTimeout(() => { const r = a.getBoundingClientRect(); if (r.bottom > vv.height || r.top < 0) a.scrollIntoView({ block: 'nearest' }); }, 60);
    }
  };
  vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit);
  fit();
}
