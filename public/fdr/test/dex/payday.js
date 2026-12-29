/* Draft scheduling rule (Dennis Harrison, 2026-12-23): every program draft, the first and all later ones, is scheduled for the first
   business day AFTER a payday, so the money is in the account when the draft runs. Pure date logic, no DOM, shared by /fdr, /achieve1
   and their account pages, /achieve/mobile and the original /achieve prototype. Owner: Claude. Dates are local calendar dates.
   "Business day" = Monday to Friday, not a US federal bank holiday. */
export const FREQS = [
  { id: 'weekly', label: 'Every week', es: 'Cada semana', perYear: 52 },
  { id: 'biweekly', label: 'Every two weeks', es: 'Cada dos semanas', perYear: 26 },
  { id: 'twice', label: 'Twice a month', es: 'Dos veces al mes', perYear: 24 },
  { id: 'monthly', label: 'Once a month', es: 'Una vez al mes', perYear: 12 }
];
export const freqById = (id) => FREQS.find((f) => f.id === id) || FREQS[3];
/* Assumed minimum lead time before the first draft: the bank link and agreement need a few business days to clear. */
export const MIN_LEAD_BUSINESS_DAYS = 3;

const D = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => { const x = D(d); x.setDate(x.getDate() + n); return x; };
const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
const addMonthsClamped = (d, n) => { const y = d.getFullYear(), m = d.getMonth() + n, day = Math.min(d.getDate(), daysIn(y + Math.floor(m / 12), ((m % 12) + 12) % 12)); return new Date(y, m, day); };
export const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/* US federal bank holidays (observed). */
export function bankHoliday(d) {
  const y = d.getFullYear(), nth = (m, wd, n) => { const f = new Date(y, m, 1); return new Date(y, m, 1 + ((wd - f.getDay() + 7) % 7) + (n - 1) * 7); };
  const last = (m, wd) => { const l = new Date(y, m + 1, 0); return new Date(y, m, l.getDate() - ((l.getDay() - wd + 7) % 7)); };
  const obs = (m, day) => { const x = new Date(y, m, day); if (x.getDay() === 6) x.setDate(day - 1); if (x.getDay() === 0) x.setDate(day + 1); return x; };
  const hs = [obs(0, 1), nth(0, 1, 3), nth(1, 1, 3), last(4, 1), obs(5, 19), obs(6, 4), nth(8, 1, 1), nth(9, 1, 2), obs(10, 11), nth(10, 4, 4), obs(11, 25)];
  if (new Date(y + 1, 0, 1).getDay() === 6 && d.getMonth() === 11 && d.getDate() === 31) return true; // New Year's Day on a Saturday is observed Dec 31
  return hs.some((x) => x.getMonth() === d.getMonth() && x.getDate() === d.getDate());
}
export const isBusinessDay = (d) => d.getDay() > 0 && d.getDay() < 6 && !bankHoliday(d);
/* The first business day strictly after `d`. A Friday payday gives Monday; a payday before a holiday weekend gives the Tuesday. */
export function businessDayAfter(d) { let x = addDays(d, 1); while (!isBusinessDay(x)) x = addDays(x, 1); return x; }
export function addBusinessDays(d, n) { let x = D(d); while (n > 0) { x = addDays(x, 1); if (isBusinessDay(x)) n--; } return x; }

/* A payday on a weekend or bank holiday is paid on the business day before (the usual employer rule). Display only: the draft is the same either way. */
export function effectivePayday(p) { let x = D(p); while (!isBusinessDay(x)) x = addDays(x, -1); return x; }

/* The paydays that follow `next` (inclusive), by pay frequency. Twice a month uses the entered day and the day about half a month away. */
export function paydays(next, freq, count) {
  const out = [], start = D(next);
  if (freq === 'weekly' || freq === 'biweekly') { const step = freq === 'weekly' ? 7 : 14; for (let i = 0; i < count; i++) out.push(addDays(start, step * i)); return out; }
  if (freq === 'twice') {
    const day = start.getDate(), other = day <= 15 ? day + 15 : day - 15;
    for (let m = 0; out.length < count; m++) {
      const base = addMonthsClamped(new Date(start.getFullYear(), start.getMonth(), 1), m), dim = daysIn(base.getFullYear(), base.getMonth());
      [day, other].map((x) => new Date(base.getFullYear(), base.getMonth(), Math.min(x, dim))).sort((a, b) => a - b).forEach((p) => { if (p >= start && out.length < count) out.push(p); });
    }
    return out;
  }
  for (let i = 0; i < count; i++) out.push(addMonthsClamped(start, i));
  return out;
}

/* The draft dates (one business day after each chosen payday). Every payday gets a draft, so the deposit per draft is the monthly deposit
   spread over the year: weekly 52, every two weeks 26, twice a month 24, monthly 12 (original /achieve prototype model). */
export function draftSchedule({ nextPayday, freq, count = 6, today = new Date(), leadBusinessDays = MIN_LEAD_BUSINESS_DAYS }) {
  const earliest = addBusinessDays(today, leadBusinessDays), list = [];
  for (const p of paydays(nextPayday, freq, count + 60)) {
    const d = businessDayAfter(p);
    if (d < earliest) continue; // too soon to set up: the first draft rolls to the next payday
    list.push({ payday: effectivePayday(p), draft: d });
    if (list.length >= count) break;
  }
  return list;
}
/* The hub and the account pages keep one monthly deposit. For that view the draft recurs once per month, still right after a payday:
   monthly and twice-a-month payers use the same payday each month; weekly and every-two-weeks payers every fourth week. */
export function monthlyDrafts({ nextPayday, freq, count = 6, today = new Date(), leadBusinessDays = MIN_LEAD_BUSINESS_DAYS }) {
  const earliest = addBusinessDays(today, leadBusinessDays);
  let p = D(nextPayday); while (businessDayAfter(p) < earliest) p = stepMonthly(p, freq);
  const out = []; for (let i = 0; i < count; i++) { out.push({ payday: effectivePayday(p), draft: businessDayAfter(p) }); p = stepMonthly(p, freq); }
  return out;
}
const stepMonthly = (p, freq) => (freq === 'weekly' || freq === 'biweekly' ? addDays(p, 28) : addMonthsClamped(p, 1));
/* Next draft on or after `from` for a saved payday plan { payday: 'YYYY-MM-DD', freq }. */
export function nextDraftFrom(plan, from = new Date()) {
  if (!plan || !plan.payday) return null;
  const [y, m, d] = String(plan.payday).split('-').map(Number); if (!y) return null;
  let p = new Date(y, m - 1, d), n = 0; const f = D(from);
  while (businessDayAfter(p) < f && n++ < 400) p = stepMonthly(p, plan.freq);
  return businessDayAfter(p);
}
export const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const parseIso = (s) => { const [y, m, d] = String(s).split('-').map(Number); return y ? new Date(y, m - 1, d) : null; };
const LONG = { en: 'en-US', es: 'es-US' };
export const fmtLong = (d, lang = 'en') => d.toLocaleDateString(LONG[lang] || 'en-US', { weekday: 'long', month: 'long', day: 'numeric' });
export const fmtShort = (d, lang = 'en') => d.toLocaleDateString(LONG[lang] || 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });
/* Plain-language explanation shown wherever the first draft date appears. */
export function explain(payday, draft, lang = 'en') {
  return lang === 'es'
    ? `Tu primer depósito es el ${fmtLong(draft, 'es')}, el primer día hábil después de tu día de pago (${fmtLong(payday, 'es')}).`
    : `Your first deposit is ${fmtLong(draft)}, the first business day after your payday (${fmtLong(payday)}).`;
}
/* Validation for a typed or picked payday: a real date, not in the past, within the next 45 days. */
export function checkPayday(d, today = new Date()) {
  if (!d || isNaN(d)) return 'invalid';
  if (D(d) < D(today)) return 'past';
  if (D(d) > addDays(D(today), 45)) return 'far';
  return null;
}
