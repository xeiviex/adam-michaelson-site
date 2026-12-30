/* Fees and budget fit (design studio Plan-review-v3: Fees v3, Budget fit v2). Pure plan math in cents, EN/ES copy, and the two views.
   Everything that is a plan fact lives in FEE_CONFIG or comes from the plan: the rate, the basis, the account costs and the provider are
   data, never layout. Change a number here and the fee step, the plan footnote and the agreement all change together. */
import { h } from './dom.js?v=fdrtest21';

/* Placeholder until FDR confirms the real rate for the person's state and amount (public FAQ range: 15% to 28% of enrolled debt; 27% in most states, 28% in some; confirm with Dennis). */
export const FEE_CONFIG = { ratePct: 27, basis: 'enrolled', setupCents: 995, monthlyCents: 995 };

const COPY = {
 "en": {
  "fee.title": "How does Freedom get paid?",
  "fee.lead": "Freedom’s fee comes directly from the same account that pays your creditors.",
  "fee.debt": "Debt you enrolled",
  "fee.creditor": "To creditors (estimated)",
  "fee.fee": "Freedom’s fee",
  "fee.basis": "{rate} of {basis}",
  "fee.enrolled": "enrolled debt",
  "fee.total": "Estimated total",
  "fee.schedule": "{count} deposits of {regular} and a final deposit of {final}.",
  "fee.equal": "{months} monthly deposits of {regular}.",
  "fee.when": "No upfront fee from Freedom",
  "fee.timing": "You approve each settlement first. Freedom collects its fee for that debt only after your creditor gets the first payment.",
  "fee.ok": "I understand how Freedom is paid",
  "fee.ask": "Ask a question",
  "fee.person": "Talk to a person",
  "fee.pending": "We need to check these amounts before you continue.",
  "fee.term": "Your plan    /    {months} months",
  "fee.reassure": "There’s no separate payment to set up.",
  "fee.account": "Account fees paid to {provider}",
  "fee.breakdown": "{setup} to open the account, then {monthly} a month for {months} months.",
  "fee.savings": "You could save {savings}",
  "fee.comparison": "Even with Freedom’s fee and the account fees shown here, you’d pay {total} instead of the {enrolled} you owe today.",
  "fee.same": "Your estimated total matches what you owe today.",
  "fee.more": "Your estimated total is {difference} more than you owe today.",
  "fee.other": "{provider} may also charge for sending payments. Those fees aren’t in this estimate.",
  "budget.title": "Your monthly budget",
  "budget.available": "After expenses",
  "budget.under": "Your expenses exceed your income by {amount} a month.",
  "budget.near": "You’d need {gap} more each month for this plan.",
  "budget.far": "This deposit is more than you have left after expenses.",
  "budget.review": "Review my budget",
  "budget.options": "Explore my options",
  "plan.near": "Let’s check the numbers",
  "plan.far": "Let’s find a better fit",
  "plan.negative": "Let’s look at other options",
  "plan.deposit": "Monthly deposit",
  "plan.gap": "Monthly gap",
  "plan.nearBody": "You have {available} left after expenses. This plan would need {gap} more each month.",
  "plan.farBody": "This plan would leave you {gap} short each month. Let’s look at other options together.",
  "plan.negativeBody": "You’re already {amount} short each month before any deposit. This deposit would add to that gap.",
  "plan.nearHelp": "You can check your income and expenses and update anything that’s changed.",
  "plan.farHelp": "If those numbers look right, a specialist can help you explore other options.",
  "plan.help": "Talk to a specialist",
  "plan.return": "We’ll save your place and your answers.",
  "plan.pending": "Let’s check your budget before you decide.",
  "plan.fits": "Fits inside the {left} you have left each month, with {spare} to spare.",
  "plan.exact": "You have {available} left after expenses, the same as this deposit. That leaves no cushion.",
  "plan.pendingHelp": "Review your budget or talk to a specialist.",
  "fee.intro": "Before I show you how this works, one thing worth knowing: how does {brand} get paid?",
  "fee.question": "How much is the fee and when is it charged?",
  "fee.sumTotal": "Your estimated total of {total} is made up of estimated creditor payments of {creditors}, {brand}’s fee of {fee} ({rate} of {basis}) and account fees of {account} paid to {provider}.",
  "fee.zeroAccount": "Your estimated total of {total} is made up of estimated creditor payments of {creditors} and {brand}’s fee of {fee} ({rate} of {basis}).",
  "budget.explore": "Explore my options"
 },
 "es": {
  "fee.title": "¿Cómo cobra Freedom?",
  "fee.lead": "La comisión de Freedom sale de la misma cuenta que usas para pagar a tus acreedores.",
  "fee.debt": "Deuda inscrita",
  "fee.creditor": "Pago estimado a acreedores",
  "fee.fee": "Comisión de Freedom",
  "fee.basis": "{rate} de {basis}",
  "fee.enrolled": "la deuda inscrita",
  "fee.total": "Total estimado",
  "fee.schedule": "{count} depósitos de {regular} y uno final de {final}.",
  "fee.equal": "{months} depósitos mensuales de {regular}.",
  "fee.when": "Freedom no cobra por adelantado",
  "fee.timing": "Tú apruebas cada acuerdo. Freedom solo cobra su comisión por esa deuda después de que el acreedor recibe el primer pago.",
  "fee.ok": "Entiendo cómo cobra Freedom",
  "fee.ask": "Hacer una pregunta",
  "fee.person": "Hablar con alguien",
  "fee.pending": "Tenemos que verificar estos montos antes de continuar.",
  "fee.term": "Tu plan    /    {months} meses",
  "fee.reassure": "No tienes que programar otro pago.",
  "fee.account": "Cargos de {provider} por la cuenta",
  "fee.breakdown": "{setup} por abrir la cuenta y {monthly} al mes durante {months} meses.",
  "fee.savings": "Podrías ahorrar {savings}",
  "fee.comparison": "Pagarías {total} en vez de los {enrolled} que debes hoy, incluso con la comisión de Freedom y los cargos de cuenta que ves aquí.",
  "fee.same": "El total estimado es igual a lo que debes hoy.",
  "fee.more": "El total estimado supera lo que debes hoy por {difference}.",
  "fee.other": "{provider} podría cobrar por enviar pagos. Esos cargos no se incluyen en este cálculo.",
  "budget.title": "Tu presupuesto mensual",
  "budget.available": "Después de los gastos",
  "budget.under": "Tus gastos superan tus ingresos en {amount} al mes.",
  "budget.near": "Para este plan te faltarían {gap} al mes.",
  "budget.far": "El depósito supera lo que te queda después de cubrir tus gastos.",
  "budget.review": "Revisar mi presupuesto",
  "budget.options": "Ver mis opciones",
  "plan.near": "Revisemos las cifras",
  "plan.far": "Busquemos otra opción",
  "plan.negative": "Veamos otras opciones",
  "plan.deposit": "Depósito mensual",
  "plan.gap": "Diferencia mensual",
  "plan.nearBody": "Te quedan {available} después de cubrir tus gastos. Para este plan te faltarían {gap} al mes.",
  "plan.farBody": "Con este plan te faltarían {gap} al mes. Veamos otras opciones juntos.",
  "plan.negativeBody": "Ya te faltan {amount} al mes antes de hacer un depósito. Este depósito aumentaría esa diferencia.",
  "plan.nearHelp": "Puedes revisar tus ingresos y gastos y actualizar lo que haya cambiado.",
  "plan.farHelp": "Si las cifras son correctas, un especialista puede ayudarte a explorar otras opciones.",
  "plan.help": "Hablar con un especialista",
  "plan.return": "Guardaremos tu lugar y tus respuestas.",
  "plan.pending": "Revisemos tu presupuesto antes de que decidas.",
  "plan.fits": "Cabe en los {left} que te quedan cada mes, con {spare} de margen.",
  "plan.exact": "Te quedan {available} después de cubrir tus gastos, igual que este depósito. No te queda margen.",
  "plan.pendingHelp": "Revisa tu presupuesto o habla con un especialista.",
  "fee.intro": "Antes de explicarte cómo funciona, algo importante: ¿cómo cobra {brand}?",
  "fee.question": "¿Cuánto es la comisión y cuándo se cobra?",
  "fee.sumTotal": "Tu total estimado de {total} se compone de pagos estimados a acreedores de {creditors}, la comisión de {brand} de {fee} ({rate} de {basis}) y cargos de cuenta de {account} pagados a {provider}.",
  "fee.zeroAccount": "Tu total estimado de {total} se compone de pagos estimados a acreedores de {creditors} y la comisión de {brand} de {fee} ({rate} de {basis}).",
  "budget.explore": "Ver mis opciones"
 }
};

export const langNow = () => (typeof document !== 'undefined' && document.body && document.body.dataset.lang === 'es' ? 'es' : 'en');
export const brandFor = (b) => (b && b.id === 'fdr' ? { short: 'Freedom', provider: { en: 'CFT', es: 'CFT' } } : { short: (b && (b.short || b.name)) || 'Freedom', provider: { en: 'our account partner', es: 'nuestro socio de cuentas' } });

/* money in cents: whole dollars show no decimals; sign goes before the symbol; no signed zero */
export const usd = (c) => { const n = Math.round(Number(c) || 0); const neg = n < 0 && n !== 0; const a = Math.abs(n); const whole = a % 100 === 0; return (neg ? '−' : '') + '$' + (a / 100).toLocaleString('en-US', whole ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
const cents = (d) => Math.round((Number(d) || 0) * 100);

/* t('fee.lead', vars): copy for the current language; {slots} filled from vars; the brand name follows the brand */
export function t(key, vars = {}, ctx = {}) {
  const lang = ctx.lang || langNow(); const brand = brandFor(ctx.brand);
  let s = (COPY[lang] && COPY[lang][key]) || COPY.en[key] || key;
  const all = { brand: brand.short, provider: brand.provider[lang], ...vars };
  s = s.replace(/\{(\w+)\}/g, (m, k) => (all[k] != null ? all[k] : m));
  if (key === 'fee.other') s = s.charAt(0).toUpperCase() + s.slice(1);
  return brand.short === 'Freedom' ? s : s.replaceAll('Freedom', brand.short);
}

/* The plan as the fee step, the plan footnote and the agreement all show it. null when the plan is not complete. */
export function snapshot(debt, plan, cfg = FEE_CONFIG) {
  if (!plan || !debt || !plan.term || !plan.total || !plan.monthly) return null;
  const enrolled = cents(debt), total = plan.total * 100, months = plan.term;
  const fee = Math.round(enrolled * cfg.ratePct / 100), account = cfg.setupCents + cfg.monthlyCents * months;
  const regular = plan.monthly * 100, final = (plan.last != null ? plan.last : plan.monthly) * 100, count = months - 1;
  const settlements = total - fee - account;
  const scheduleOk = regular * count + final === total;
  return { ok: settlements > 0 && scheduleOk && fee >= 0 && enrolled > 0, enrolled, total, fee, account, setup: cfg.setupCents, monthly: cfg.monthlyCents, settlements, regular, final, count, months, equal: final === regular, savings: enrolled - total, ratePct: cfg.ratePct, basis: cfg.basis };
}

export const scheduleLine = (s, ctx) => (s.equal ? t('fee.equal', { months: s.months, regular: usd(s.regular) }, ctx) : t('fee.schedule', { count: s.count, regular: usd(s.regular), final: usd(s.final) }, ctx));
export const basisText = (s, ctx) => t('fee.basis', { rate: s.ratePct + '%', basis: t('fee.enrolled', {}, ctx) }, ctx);

/* One paragraph that says where the total comes from. The plan footnote and the agreement's Fees section use these same lines. */
export function feeSummary(s, ctx) {
  const vars = { total: usd(s.total), creditors: usd(s.settlements), fee: usd(s.fee), rate: s.ratePct + '%', basis: t('fee.enrolled', {}, ctx), account: usd(s.account) };
  return [t(s.account > 0 ? 'fee.sumTotal' : 'fee.zeroAccount', vars, ctx), scheduleLine(s, ctx), t('fee.timing', {}, ctx), t('fee.other', {}, ctx)];
}

/* Does the deposit fit what is left after expenses? Same-period spendable money BEFORE the deposit against the deposit. The deposit is
   never subtracted twice, and the account fees are already inside the deposit, so they are counted once. */
export function fit(left, deposit) {
  const l = Number(left), d = Number(deposit);
  if (left == null || deposit == null || !isFinite(l) || !isFinite(d) || d <= 0) return { state: 'pending', gap: 0 };
  const L = cents(l), D = cents(d), gap = Math.max(0, D - L);
  const state = gap === 0 ? 'fits' : L < 0 ? 'negative' : gap <= Math.round(D * 0.05) ? 'near' : 'far';
  return { state, gap, left: L, deposit: D, spare: L - D };
}

let cssDone = false;
function css() { if (cssDone || typeof document === 'undefined') return; cssDone = true; try { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./fees.css', import.meta.url).href + '?v=fdrtest21'; document.head.append(l); } catch (_) {} }

const row = (label, amount, cls, dot) => h('div', { class: 'fr ' + (cls || '') }, h('span', null, dot ? h('i', { class: 'fdot ' + dot }) : null, label), h('b', null, amount));

/* ---------- the fee step ---------- */
export function feeNodes(s, o = {}) {
  css(); const ctx = o; const T = (k, v) => t(k, v, ctx);
  const title = h('h2', { class: 'fee-h', tabindex: '-1', 'data-fee': 'title' }, T('fee.title'));
  const kids = [h('div', { class: 'fee-eyebrow' }, T('fee.term', { months: s ? s.months : '' })), title];
  const actions = h('div', { class: 'fee-actions' }, h('button', { type: 'button', class: 'lnk', 'data-fee': 'ask', onclick: () => o.onAsk && o.onAsk() }, T('fee.ask')), h('button', { type: 'button', class: 'lnk', 'data-fee': 'person', onclick: () => o.onPerson && o.onPerson() }, T('fee.person')));
  if (!s || !s.ok) { kids.push(h('p', { class: 'fee-lead', role: 'status' }, T('fee.pending')), actions); return { nodes: [h('div', { class: 'fee' }, kids)], actions }; }
  const share = (c) => Math.max(0.004, c / s.total);
  kids.push(h('p', { class: 'fee-lead' }, T('fee.lead'), h('strong', { class: 'fee-reassure' }, T('fee.reassure'))),
    h('div', { class: 'fr fr-debt' }, h('span', null, T('fee.debt')), h('b', null, usd(s.enrolled))),
    h('div', { class: 'fee-bar', 'aria-hidden': 'true' }, h('i', { style: { flex: String(share(s.settlements)) } }), h('i', { class: 'f', style: { flex: String(share(s.fee)) } }), s.account > 0 ? h('i', { class: 'p', style: { flex: String(share(s.account)) } }) : null),
    row(T('fee.creditor'), usd(s.settlements), '', ''), row(T('fee.fee'), '+ ' + usd(s.fee), 'fee-amt', 'f'), h('small', { class: 'fee-basis' }, basisText(s, ctx)));
  if (s.account > 0) kids.push(row(T('fee.account'), '+ ' + usd(s.account), '', 'p'), h('small', { class: 'fee-detail' }, T('fee.breakdown', { setup: usd(s.setup), monthly: usd(s.monthly), months: s.months })));
  const diff = s.total - s.enrolled;
  const sav = s.savings > 0 ? h('div', { class: 'fee-sav' }, h('strong', null, T('fee.savings', { savings: usd(s.savings) })), T('fee.comparison', { total: usd(s.total), enrolled: usd(s.enrolled) }))
    : h('div', { class: 'fee-sav neutral' }, diff === 0 ? T('fee.same') : T('fee.more', { difference: usd(diff) }));
  kids.push(h('div', { class: 'fee-sum' }, h('div', { class: 'fr' }, h('span', null, T('fee.total')), h('b', { 'data-fee': 'total' }, usd(s.total))), h('small', null, scheduleLine(s, ctx)), sav),
    h('div', { class: 'fee-note' }, h('b', null, T('fee.when')), h('p', null, T('fee.timing')), h('small', null, T('fee.other'))), actions);
  return { nodes: [h('div', { class: 'fee' }, kids)], actions, title };
}

/* ---------- the budget gap ---------- */
export function gapNodes(f, o = {}) {
  css(); const ctx = o; const T = (k, v) => t(k, v, ctx);
  const key = f.state === 'near' ? 'near' : f.state === 'negative' ? 'negative' : f.state === 'pending' ? 'far' : 'far';
  const head = f.state === 'pending' ? T('plan.pending') : T('plan.' + key);
  const body = f.state === 'pending' ? T('plan.pendingHelp') : f.state === 'near' ? T('plan.nearBody', { available: usd(f.left), gap: usd(f.gap) }) : f.state === 'negative' ? T('plan.negativeBody', { amount: usd(Math.abs(f.left)) }) : T('plan.farBody', { gap: usd(f.gap) });
  const help = f.state === 'near' ? T('plan.nearHelp') : f.state === 'pending' ? '' : T('plan.farHelp');
  const kids = [h('h3', { class: 'gap-h', tabindex: '-1', 'data-gap': 'title' }, head), h('p', { class: 'gap-body', role: 'status' }, body)];
  if (f.state !== 'pending') kids.push(row(T('budget.available'), usd(f.left)), row(T('plan.deposit'), usd(f.deposit)), h('div', { class: 'fee-sum gap-sum' }, row(T('plan.gap'), usd(f.gap))));
  if (help) kids.push(h('div', { class: 'gap-note' }, help));
  return h('div', { class: 'gap', 'data-gap': f.state }, kids);
}
/* The two actions, in this order for sight and keyboard: Review my budget (filled), Talk to a specialist (text), then the return line. */
export function gapActions(o = {}) {
  const ctx = o; const T = (k) => t(k, {}, ctx);
  return h('div', { class: 'gap-actions', 'data-gap': 'actions' }, h('button', { type: 'button', class: 'btn', 'data-gap': 'review', onclick: () => o.onReview && o.onReview() }, T('budget.review')),
    h('button', { type: 'button', class: 'lnk', 'data-gap': 'specialist', onclick: () => o.onSpecialist && o.onSpecialist() }, T('plan.help')), o.noReturn ? null : h('small', { class: 'gap-return' }, T('plan.return')));
}
