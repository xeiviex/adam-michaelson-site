const q=new URLSearchParams(location.search);
const account=location.pathname.endsWith('/account/');
const achieve=window.DEX.brand==='achieve1';
let saved;
try { if(achieve) saved=JSON.parse(sessionStorage.getItem('achieve-demo')); } catch {}
if(account && saved?.goals?.length && !q.has('debt')) {
  import('./paths.js?v=20261219s').then(m=>m.account(saved));
} else if(account || q.has('stage') || q.has('amount') || q.get('path')==='debt' || (q.has('auto')&&!q.has('path'))) {
  import('./dex.js?v=20261219s');
} else if(achieve && ['borrow','invest'].includes(q.get('path'))) {
  import('./paths.js?v=20261219s').then(m=>m.start(q.get('path')));
} else import('./front.js?v=20261219s');
