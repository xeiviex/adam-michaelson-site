// Load the single variable face alongside the route, before first render.
// Keep the system stack for this visit if the font is unavailable or stalls.
const face=document.fonts.load('700 16px Figtree').then(f=>f.length>0,()=>false);
const ready=Promise.race([face,new Promise(resolve=>setTimeout(()=>resolve(false),750))]);
const q=new URLSearchParams(location.search);
const account=location.pathname.endsWith('/account/');
const achieve=window.DEX.brand==='achieve1';
if(!await ready)document.documentElement.style.setProperty('--font','system-ui, sans-serif');
let saved;
try { if(achieve) saved=JSON.parse(sessionStorage.getItem('achieve-demo')); } catch {}
if(account && saved?.goals?.length && !q.has('debt')) {
  import('./paths.js?v=20261219v').then(m=>m.account(saved));
} else if(account || q.has('stage') || q.has('amount') || q.get('path')==='debt' || (q.has('auto')&&!q.has('path'))) {
  import('./dex.js?v=20261219v');
} else if(achieve && ['borrow','invest'].includes(q.get('path'))) {
  import('./paths.js?v=20261219v').then(m=>m.start(q.get('path')));
} else import('./front.js?v=20261219v');
