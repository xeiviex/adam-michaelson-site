/* The assistant behind the internal portal's conversations.
   ask(scope, where, messages) asks the live agent (/api/bison-agent) and, if that cannot be reached or answers
   badly, falls back to local(), a rule-based stand-in that gives the same shape of answer from the sample data.
   Either way the answer is { say, go?, blocks? }:
     say     what the system says, in the first person
     go      where to take the person: { view: 'today' | 'inbox' | 'activity' | 'work' | 'results' | 'case' | 'deal',
             filter? (work: 'all' | 'slow' | 'you' | a stage), case? (a case id), tab? ('activity' | 'details' | 'contacts' | 'financials' | 'documents') }
     blocks  things drawn under the answer:
             { type: 'report', title, columns: [..], rows: [[..]] }
             { type: 'chart', kind: 'bar' | 'column' | 'line' | 'pie' | 'donut', title, bars: [{ label, value, show }] }
             { type: 'setting', title, from, to, effect }
     remind  a follow-up the person asked to be reminded of: { deal, biz, when }. The portal adds it to the
             bottom of their list. */
import { KINDS } from './chart.js';
import { TOTALS, CASES, DEALS, STAGES, DEAL, KPIS, AUTO } from './data.js';

const VIEWS = ['today', 'inbox', 'activity', 'work', 'results', 'case', 'deal'];
/* Numbers are shown whole: 36.4% reads as 36%, 2.6 days as 3 days. Money keeps its short form ($1.6M). */
export const round = function (s) { return String(s).replace(/(\$\s?)?(\d[\d,]*\.\d+)(\s?(?:[MBK]\b|million|billion))?/g, function (m, cur, num, unit) { return cur || unit ? m : Math.round(parseFloat(num.replace(/,/g, ''))).toLocaleString('en-US'); }); };
const str = function (v, n) { return round(String(v == null ? '' : v).replace(/\s+/g, ' ').trim()).slice(0, n); };

/* Keep only what the portal knows how to show, whoever produced it. */
export function tidy(o) {
  if (!o || typeof o !== 'object') return null;
  const out = { say: str(o.say, 900) };
  if (!out.say) return null;
  const g = o.go;
  if (g && VIEWS.includes(g.view)) {
    out.go = { view: g.view };
    if (g.view === 'work') out.go.filter = ['all', 'slow', 'you'].concat(STAGES).includes(g.filter) ? g.filter : 'all';
    if (g.view === 'case') { if (!CASES.some(function (c) { return c.id === g.case; })) delete out.go; else out.go.case = g.case; }
    if (g.view === 'deal') out.go.tab = g.tab === 'business' ? 'details' : ['details', 'contacts', 'financials', 'documents'].includes(g.tab) ? g.tab : 'activity';
  }
  if (o.remind && typeof o.remind === 'object') {
    const want = str(o.remind.biz, 80).toLowerCase(), d = want && DEALS.find(function (x) { return x.biz.toLowerCase() === want || x.id === want; });
    if (d) out.remind = { deal: d.id, biz: d.biz, when: str(o.remind.when, 30) || 'Tomorrow' };
  }
  out.blocks = (Array.isArray(o.blocks) ? o.blocks : []).slice(0, 3).map(function (b) {
    if (!b) return null;
    if (b.type === 'report' && Array.isArray(b.columns) && Array.isArray(b.rows)) return { type: 'report', title: str(b.title, 90), columns: b.columns.slice(0, 7).map(function (c) { return str(c, 40); }), rows: b.rows.slice(0, 40).map(function (r) { return (Array.isArray(r) ? r : []).slice(0, 7).map(function (c) { return str(c, 90); }); }) };
    if (b.type === 'chart' && Array.isArray(b.bars)) return { type: 'chart', kind: KINDS.includes(b.kind) ? b.kind : 'bar', title: str(b.title, 90), bars: b.bars.slice(0, 12).map(function (x) { return { label: str(x && x.label, 40), value: Math.max(0, +(x && x.value) || 0), show: str(x && (x.show != null ? x.show : x.value), 20) }; }) };
    if (b.type === 'setting') return { type: 'setting', title: str(b.title, 90), from: str(b.from, 60), to: str(b.to, 60), effect: str(b.effect, 200) };
    return null;
  }).filter(Boolean);
  return out;
}

const dealRows = function (list) { return list.map(function (d) { return [d.biz, d.what, d.amount, d.stage, d.now, d.age]; }); };
const DEAL_COLS = ['Business', 'Product', 'Amount', 'Stage', 'What I’m doing', 'In this state'];

/* A stand-in for the live agent: the same answers, from rules. */
export function local(scope, text) {
  const t = text.toLowerCase(), c = scope.indexOf('case-') === 0 ? CASES.find(function (x) { return 'case-' + x.id === scope; }) : null;
  if (c) {
    if (/why/.test(t)) return { say: c.why };
    if (/recommend|would you|should i|what do you/.test(t)) return { say: 'I’d choose “' + c.options[c.rec].label + '”. ' + c.options[c.rec].then };
    if (/sure|confiden|risk|wrong/.test(t)) return { say: 'I’m going on ' + c.facts.length + ' facts, each shown below with its source. If one of them looks wrong to you, tell me which and I’ll check it again before you decide.' };
  }
  if (/^deal-/.test(scope)) { const d = DEALS.find(function (x) { return 'deal-' + x.id === scope; }); if (d && /next|happen|now|doing|status|where/.test(t)) return { say: d.biz + ': ' + d.now.charAt(0).toLowerCase() + d.now.slice(1) + '. Next, I will ' + d.next.charAt(0).toLowerCase() + d.next.slice(1) + '.' }; }
  if (scope === 'deal') {
    if (/red river|left out|excluded/.test(t)) return { say: 'Red River Leasing won’t lend where one customer is more than 25% of invoices. Red Mesa’s largest is 31%, so I left it out and matched the other three.' };
    if (/caprock|recommend/.test(t)) return { say: 'Dana said lowest total cost mattered most, then no personal guarantee. Caprock Bank costs $8,571 less than the next offer. It does ask for a guarantee, and I told her that Ironline Capital doesn’t but costs $46,467 more.' };
  }
  if (/remind me|reminder|follow.?up with|nudge me/.test(t)) {
    const d = DEALS.find(function (x) { return t.indexOf(x.biz.toLowerCase()) >= 0; }) || DEALS.find(function (x) { return t.indexOf(x.biz.toLowerCase().split(' ')[0]) >= 0; });
    if (!d) return { say: 'Which business should I remind you about? Name one that is in progress and I’ll add it to your list.' };
    const w = t.match(/tomorrow|today|this afternoon|next week|monday|tuesday|wednesday|thursday|friday|in \d+ (?:days?|hours?)/), when = w ? w[0].charAt(0).toUpperCase() + w[0].slice(1) : 'Tomorrow';
    return { say: 'Done. I’ve added “Follow up with ' + d.biz + '” to the bottom of your list for ' + when.toLowerCase() + '. Right now: ' + d.now.charAt(0).toLowerCase() + d.now.slice(1) + '. If that resolves first, I’ll clear the reminder for you.', remind: { biz: d.biz, when: when } };
  }
  if (scope === 'today' && /first|start|priorit|order|begin/.test(t)) return { say: 'Dana. She has waited two minutes and is in the middle of choosing, so a short call is worth the most. The $3.4M approval is next: everything has passed and it only needs your sign-off. The fraud review and the price mismatch can wait; both are safely on hold.' };

  if (/(raise|lower|change|set|increase|decrease).*(limit|threshold|rule)|configure|approval limit/.test(t)) {
    const m = text.match(/\$?\s?([\d.,]+)\s?(m|million)?/i); let to = '$3,000,000';
    if (m) { const n = parseFloat(m[1].replace(/,/g, '')) * (m[2] ? 1e6 : 1); if (n >= 100000) to = '$' + Math.round(n).toLocaleString('en-US'); }
    return { say: 'I can do that. Here is the change, and what it would have meant this quarter. Nothing changes until you apply it.', blocks: [{ type: 'setting', title: 'Final human check before unsecured funding', from: 'Above $2,500,000', to: 'Above ' + to, effect: 'Three of the nine approvals sent to a person this quarter would have gone straight through. Applies to new deals only.' }] };
  }
  if (/activity|live|right now|happening|who is active|online/.test(t)) return { say: 'You asked what is happening right now. Four businesses are active this minute: two customers in their offers, and two I am working on myself.', go: { view: 'activity' } };
  if (/slow|stuck|late|behind|taking too long/.test(t)) return { say: 'You asked which deals are slower than normal. One is: Tejas Coil Services has waited 6 days for proof of insurance, against a usual 2. I’ve sent three reminders and will bring it to you on day 8.', go: { view: 'work', filter: 'slow' } };
  if (/need(s)? (me|you|a person)|inbox|waiting (on|for) me|my queue/.test(t)) return { say: 'Here is what needs a person right now.', go: { view: 'inbox' } };
  if (/fraud/.test(t)) return { say: 'This is the one fraud review open today.', go: { view: 'case', case: 'fraud' } };
  if (/dana|red mesa/.test(t)) return { say: 'Here is everything I’ve done on Red Mesa Well Services, step by step.', go: { view: 'deal', tab: 'activity' } };
  if (/report|export|download|spreadsheet|table|summar|chart|graph|pie|donut|visual/.test(t)) {
    const kind = /pie/.test(t) ? 'pie' : /donut|doughnut/.test(t) ? 'donut' : /column|vertical/.test(t) ? 'column' : /line|trend/.test(t) ? 'line' : 'bar';
    const rows = STAGES.map(function (s) { const l = DEALS.filter(function (d) { return d.stage === s; }); return [s, String(l.length), l.map(function (d) { return d.biz; }).join(', '), String(l.filter(function (d) { return d.needs; }).length)]; });
    const rep = { type: 'report', title: 'Deals in progress by stage', columns: ['Stage', 'Deals', 'Businesses', 'Waiting on a person'], rows: rows }, pic = { type: 'chart', kind: kind, title: 'Deals by stage', bars: rows.map(function (r) { return { label: r[0], value: +r[1], show: r[1] }; }) };
    return { say: 'Here is a report of the deals on screen by stage. You can download it, or tell me how to change it.', blocks: kind === 'bar' ? [rep, pic] : [pic, rep] };
  }
  const stage = STAGES.find(function (s) { return t.indexOf(s.toLowerCase()) >= 0; });
  if (stage && /deal|show|find|which|what|list/.test(t)) return { say: 'You asked for deals in ' + stage.toLowerCase() + '. There ' + (DEALS.filter(function (d) { return d.stage === stage; }).length === 1 ? 'is one' : 'are ' + DEALS.filter(function (d) { return d.stage === stage; }).length) + ' on screen.', go: { view: 'work', filter: stage } };
  if (/target|kpi|quarter|how are we|performance|results|doing/.test(t)) return { say: 'You asked how we’re doing against target. Five of the six are ahead; offer coverage is two points short at 58%. And ' + TOTALS.noTouch + '% of deals needed no one at Bison.', go: { view: 'results' } };
  if (/find|show|list|which|deals?/.test(t)) {
    const hit = DEALS.filter(function (d) { return t.indexOf(d.what.toLowerCase()) >= 0 || t.indexOf(d.biz.toLowerCase().split(' ')[0]) >= 0; });
    if (hit.length) return { say: 'I found ' + hit.length + (hit.length === 1 ? ' deal.' : ' deals.'), blocks: [{ type: 'report', title: 'Deals found', columns: DEAL_COLS, rows: dealRows(hit) }] };
    return { say: 'Here is everything in progress.', go: { view: 'work', filter: 'all' } };
  }
  return { say: 'I can find deals, build a report you can download, take you to anything in the portal, or change a rule. Try “which deals are slower than normal”, “a pie chart of deals by stage” or “raise the approval limit to $3,000,000”.' };
}

/* Ask the live agent; fall back to the local stand-in. `offline` skips the live agent (auto-play, tests). */
export async function ask(scope, where, messages, offline) {
  const last = messages[messages.length - 1].content;
  if (!offline) {
    try {
      const ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 20000);
      const res = await fetch('/api/bison-agent', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scope: scope, where: where, messages: messages.slice(-12) }), signal: ctl.signal });
      clearTimeout(timer);
      if (res.ok) { const out = tidy(await res.json()); if (out) return out; }
    } catch (e) { /* not reachable: use the stand-in */ }
  }
  return tidy(local(scope, last));
}
export const facts = function () { return { totals: TOTALS, cases: CASES, deals: DEALS, stages: STAGES, deal_in_detail: DEAL, kpis: KPIS, automation: AUTO }; };
