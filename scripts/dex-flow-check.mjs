/* Run the whole /fdr or /achieve1 flow with auto-play and fail on any page error, console error, recovery message or stall.
   Usage: node scripts/dex-flow-check.mjs <baseUrl> <path> <amount> [playwrightModulePath]
   Example: node scripts/dex-flow-check.mjs http://localhost:8123 /fdr/ 10000
   Run it for both brands at several amounts (the page offers $5,000/$7,500 up to $100,000) before merging changes to the flow. */
const [base, path, amount, pw] = process.argv.slice(2);
const { chromium } = (await import(pw || 'playwright')).default || (await import(pw || 'playwright'));
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: +(process.env.VW||1100), height: +(process.env.VH||900) } });
const errs = [];
pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text().slice(0, 200)); });
await pg.route('**/api/**', (r) => r.abort());
await pg.goto(`${base}${path}${path.includes("?") ? "&" : "?"}amount=${amount}&auto=1`);
let last = '', still = 0, result = 'TIMEOUT';
for (let i = 0; i < 560; i++) {
  await pg.waitForTimeout(1000);
  const t = await pg.evaluate(() => document.body.innerText);
  if (/something went wrong on my side|something is not working on my side/.test(t)) { result = 'RECOVERY SHOWN'; break; }
  if (/Stage \d of \d/.test(t) === false && /Done\b/.test(await pg.evaluate(() => (document.querySelector('#stripStep') || {}).textContent || '')) || /You(’|')re enrolled|Welcome to .*(Freedom|Achieve)/i.test(t) && i > 30 && /Done/.test(t)) { result = 'COMPLETED'; break; }
  if (t === last) still++; else { still = 0; last = t; }
  if (still > 60) { result = 'STUCK'; console.log(t.slice(-400)); break; }
}
console.log(`${path} amount=${amount}: ${result}${errs.length ? ' ' + JSON.stringify(errs.slice(0, 3)) : ''}`);
await b.close();
process.exit(result === 'COMPLETED' && !errs.length ? 0 : 1);
