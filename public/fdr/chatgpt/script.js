/* The conversation, as data. All copy for the Freedom Debt Relief assistant prototype lives in this file.

   A scene is a list of steps the engine (app.js) plays in order:
     { t: 'bot', text, flag? }            the assistant speaks. **bold** and blank-line paragraphs are supported.
     { t: 'choice', options }             the person replies. Each option: label, say (what is typed), auto (auto-play picks it),
                                          go (jump to a scene), neg (a decline), names (other ways to type it), yes (a plain
                                          "yes" means this one), chip: false (hide the chip).
     { t: 'tool', lines, done }           the "Working with Freedom Debt Relief" status.
     { t: 'branch', test, scene }         jump to a scene when test(S) is true.
     { t: 'form' | 'review' | 'checklist' | 'contract' | 'figures' | 'debts' | 'program' | 'expect' | 'celebrate' | 'app' | 'receipt' }
                                          embedded cards. See cards.js for what each one reads.
     { t: 'divider', text }               time passing.
     { t: 'goto', scene }  { t: 'modal', kind }
   Any text can be a function of the state S (S.v holds form answers).

   Typed text that is plainly one of the current replies takes that reply (matchChoice, matchOpener). Anything else goes to
   the live agent; the last section of this file holds what the engine needs for that.

   The flow follows /fdr/ (public/dex): get started, verify you, your debts, your budget, your program, enroll. The same
   disclosures sit where they apply. Everything is sample content for a fictional person, Jordan Rivera. */

import { PERSON, BRAND, ASSISTANTS, BANKS, FOUND, DEBT_STATED, GOALS, HARDSHIPS, ID_QS, FDR, LEGAL, M, money, totalOf } from './data.js';

const first = PERSON.first;
const bank = (id) => BANKS.find((b) => b.id === id) || BANKS[0];
export const acct = (b) => b.bank + ' ' + b.name + ' ••' + b.last4;
const PAY_FROM = { ...bank('chase'), balance: 512.18 };   /* where the monthly deposit comes from, a few days before the first one */
const SAVINGS = bank('ally');
const DC = FDR.dc;
const debtOf = (S) => S.v.total || totalOf(FOUND);
const progOf = (S) => M.program(debtOf(S), S.v.term || M.recTerm(debtOf(S)));
const minOf = (S) => M.minPath(debtOf(S));
const budgetOf = (S) => M.budget({ income: S.v.income, other: S.v.other, housing: S.v.housing, misc: S.v.living, otherdebt: S.v.otherdebt });

export const TITLES = { debt: 'Credit card payments', other: ['Trip packing list', 'Weekend meal prep ideas', 'Explain compound interest', 'Birthday ideas for Sam'] };
export const HERO = 'What can I help with?';
export const PROTO_NOTE = 'Drawn as ' + ASSISTANTS[0] + '. It could just as easily be ' + ASSISTANTS.slice(1).join(', ') + ' or another assistant. The person, the accounts and every number are fictional.';

/* ---------- how a conversation can start ---------- */
export const OPENERS = [
  { text: 'I’m behind on my credit cards and I don’t know what to do', primary: true,
    lead: 'I’m sorry you’re dealing with that. It is more common than it feels, and there are real options.' },
  { text: 'Is debt relief a good idea for me?', primary: true,
    lead: 'It can be, for some people, and not for others. The honest answer depends on your numbers, so let’s look at them.' },
  { text: 'I want to get out of debt', lead: 'Good. Wanting out is the first step, and you don’t have to figure out the rest alone.' },
  { text: 'Help me with my credit card payments', lead: 'Happy to. When minimum payments mostly go to interest, it is hard to feel any progress.' },
];
const DEBT_WORDS = /\b(debt|debts|credit cards?|cards?|owe|owing|behind|minimums?|collections?|collectors?|creditors?|relief|settle\w*|balances?|payments?|bills|broke|drowning|overwhelmed|loans?)\b/;
const plain = (s) => String(s).toLowerCase().replace(/[’‘]/g, '\'').replace(/[^a-z0-9$' ]+/g, ' ').replace(/\s+/g, ' ').trim();
export function routeOpener(text) {
  const known = OPENERS.find((o) => plain(o.text) === plain(text));
  return known || { lead: 'I can help with that. A good place to start is what you owe and what it costs you each month.' };
}

/* ---------- is typed text one of the replies on offer? ----------
   Deliberately conservative. A reply is taken only when the text is plainly that reply: the same words, a bare yes or no
   where that can mean only one thing, or the name of an option. Questions and everything else return null and go to the
   live agent. */
const ASKING = /\?|^(what|what's|why|how|when|who|where|which|is|are|am|can|could|does|do i|do you|did|should|would|will|tell|explain|compare)\b/;
const LEAVING = /\b(start over|restart|new chat|instead)\b/;
const YES = /^(yes|yeah|yep|yup|ok|okay|sure|absolutely|definitely|of course|sounds good|go ahead|do it|go for it|let's do it|let's go|sure thing|why not)$/;
const NO = /^(no|nope|nah|no thanks|no thank you|not now|not right now|not yet|maybe later|later|skip|skip it|pass|i'll pass|never mind|nevermind|((i want to|i need to|i'd like to|let me|i'll) )?think (about it|it over))$/;
const FILLER = /\b(please|thanks|thank you|then|i think|i guess|just)\b/g;
const CHOOSING = /\b(let's|lets|i'll|i will|i'd like|i would like|i want|i choose|i pick|i like|go with|going with|go for|take|choose|pick|start with|the|one|option|to|yes|yeah|ok|okay|sure)\b/g;
export function matchChoice(text, options) {
  const t = plain(text);
  const same = options.find((o) => [o.label, o.say].some((x) => x && plain(x) === t));
  if (same) return same;
  if (!t || ASKING.test(String(text).toLowerCase().trim()) || LEAVING.test(t) || t.split(' ').length > 8) return null;
  const core = plain(t.replace(FILLER, ' ')), name = plain(core.replace(CHOOSING, ' '));
  if (YES.test(core)) { const open = options.filter((o) => !o.neg && o.chip !== false); return options.find((o) => o.yes) || (open.length === 1 ? open[0] : null); }
  if (NO.test(core)) { const neg = options.filter((o) => o.neg); return neg.length === 1 ? neg[0] : null; }
  const named = options.filter((o) => o.names && (o.names.includes(name) || o.names.includes(core)));
  if (named.length) return named.length === 1 ? named[0] : null;
  const flat = (x) => plain(x).replace(/'/g, ''), bare = flat(core.replace(/^((yes|yeah|yep|ok|okay|sure) )+/, ''));
  const said = options.filter((o) => [o.label, o.say].some((x) => x && flat(x) === bare));
  if (said.length === 1) return said[0];
  const words = bare.split(' ').filter(Boolean);
  if (words.length < 2) return null;
  const close = options.filter((o) => { const w = flat(o.label + ' ' + (o.say || '')).split(' '); return words.every((x) => w.includes(x)); });
  return close.length === 1 ? close[0] : null;
}
/* On the opening screen: a starter, or a short statement about debt. Otherwise the agent answers. */
export function matchOpener(text) {
  const t = plain(text);
  if (OPENERS.some((o) => plain(o.text) === t)) return true;
  if (!t || ASKING.test(String(text).toLowerCase().trim()) || LEAVING.test(t) || t.split(' ').length > 16) return false;
  return DEBT_WORDS.test(t);
}

const THINK = { label: 'I want to think about it', say: 'I want to think about it.', neg: true, go: 'think' };
const END_SHOP = { t: 'modal', kind: 'interstitial' };
const END_ALL = { t: 'modal', kind: 'final' };
const APP_CARD = {
  t: 'app', title: 'Get the ' + BRAND.app,
  sub: 'Follow your program in one place. It connects to this ' + ASSISTANTS[0] + ' conversation, so you can start here and finish there.',
  points: ['Your deposits and balance', 'Settlement offers to approve', 'Message your specialist'],
  cta: 'Text me the link', done: 'Link sent to your phone', alt: 'Or keep everything here',
};

/* Deposits are scheduled for the first business day AFTER a payday, so the money is already in the account when the draft runs.
   The person says when they are next paid; the first draft and every later one follow that. */
const HOLIDAYS = ['01-01', '06-19', '07-04', '11-11', '12-25'];
const md = (d) => String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const isBizDay = (d) => d.getDay() > 0 && d.getDay() < 6 && !HOLIDAYS.includes(md(d));
const fmtDay = (d) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const DRAFT = {};   /* payday label -> the draft label that follows it */
const bizAfter = (d) => { const n = new Date(d); do { n.setDate(n.getDate() + 1); } while (!isBizDay(n)); return n; };
const bizBetween = (a, b) => { let n = 0; const d = new Date(a); while (d < b) { d.setDate(d.getDate() + 1); if (isBizDay(d)) n++; } return n; };
/* Upcoming paydays whose draft is at least three business days away (a closer draft rolls to the following payday). */
function paydays() {
  const out = [], today = new Date(), d = new Date();
  while (out.length < 4) {
    d.setDate(d.getDate() + 1);
    if (!isBizDay(d)) continue;
    const next = bizAfter(d);
    if (bizBetween(today, next) < 3) continue;
    DRAFT[fmtDay(d)] = fmtDay(next); out.push(fmtDay(d));
  }
  return out;
}
export const whenOf = (S) => DRAFT[S.v.payday] || 'the first business day after your next payday';
const hoursRows = () => (DC.hours || []).map(([d, h]) => [d, h]);
export const PERSON_CARD = { context: 'Talk to a person', title: 'Call a Debt Consultant', rows: [['Phone', DC.phone], ...hoursRows()], foot: 'You can come back to this conversation any time.' };

/* ====================================================================================================================
   THE ENROLLMENT PATH
   ==================================================================================================================== */
function scenes() {
  return {
    pitch: [
      { t: 'bot', text: (S) => S.lead + '\n\nI can connect to ' + BRAND.name + ' and see whether their program fits. It starts with a soft credit check, so it won’t affect your score, and looking costs nothing. It is a plan, not a loan: they negotiate with your creditors and you make one monthly deposit sized to your budget.\n\nWant me to start?' },
      { t: 'choice', options: [{ label: 'Yes, let’s look', say: 'Yes, let’s look.', auto: true }, { label: 'Not right now', say: 'Not right now.', neg: true, go: 'notNow' }] },
      { t: 'goto', scene: 'intake' },
    ],
    agentOpen: [
      { t: 'bot', flag: { text: ASSISTANTS[0] + ' checked in', icon: 'spark' }, text: 'Hi ' + first + '. You have mentioned a few times this year that your card payments feel heavy. If it would help, I can connect to ' + BRAND.name + ' and see what a debt relief plan might look like for you.\n\nIt takes about ten minutes, looking is free, the credit check is soft, and nothing happens unless you say so.' },
      { t: 'choice', options: [{ label: 'Sure, show me', say: 'Sure, show me.', auto: true }, { label: 'Not right now', say: 'Not right now.', neg: true, go: 'notNow' }] },
      { t: 'goto', scene: 'intake' },
    ],
    notNow: [
      { t: 'bot', text: 'No problem, I’ll leave it there. If you want to pick it up later, just tell me. I won’t bring it up again unless you do.' },
      { t: 'tool', label: BRAND.name, lines: ['Saving your place'], done: 'Nothing submitted. Saved for later' },
      END_SHOP,
    ],
    think: [
      { t: 'bot', text: 'That makes sense. It is a real decision and there is no clock on it. Nothing has been signed or charged, and you can pick this back up any time.' },
      { t: 'tool', label: BRAND.name, lines: ['Saving your progress'], done: 'Progress saved. Nothing submitted' },
      END_SHOP,
    ],
    person: [
      { t: 'bot', text: 'Of course. A person at ' + BRAND.name + ' can talk it through with you, and whatever we have covered so far goes with you so you will not have to repeat it.' },
      { t: 'receipt', ...PERSON_CARD },
      { t: 'bot', text: 'Whenever you are ready, we can pick up where we left off.' },
    ],

    /* ----- get started ----- */
    intake: [
      { t: 'tool', lines: ['Connecting to the ' + BRAND.agent, 'Sharing only what you approve'], done: 'Connected' },
      { t: 'bot', text: 'Two quick questions first. A rough number is fine for the first one.' },
      { t: 'form', title: 'Your debt', context: 'Get started', submit: 'Continue', fields: [
        { k: 'debt', type: 'slider', label: 'About how much unsecured debt do you have?', min: FDR.minDebt, max: 100000, step: 500, value: 15000, auto: DEBT_STATED, fmt: 'money' },
        { type: 'note', text: 'Add up credit cards, personal loans, store cards and medical bills. Leave out your mortgage and car loan. Programs generally start at ' + money(FDR.minDebt) + ' in unsecured debt, and larger balances are welcome.' },
        { k: 'state', type: 'text', label: 'What state do you live in?', placeholder: 'For example, UT', fmt: 'state', ok: (v) => /^[A-Z]{2}$/.test(v), auto: PERSON.state, hint: 'Programs and consumer rules vary by state.' },
      ] },
      { t: 'branch', test: (S) => S.v.state === 'NJ', scene: 'nj' },
      { t: 'goto', scene: 'contact' },
    ],
    nj: [
      { t: 'bot', text: 'Thank you. I have to stop here for a moment. ' + BRAND.name + '’s program isn’t available in every state, and they can’t enroll residents of New Jersey in this flow. You can still talk with a person about other options.' },
      { t: 'receipt', context: 'Talk to a person', title: 'Call a Debt Consultant', rows: [['Phone', DC.phone], ...hoursRows()], foot: 'A person can help with other options.' },
      END_SHOP,
    ],
    contact: [
      { t: 'bot', text: (S) => 'About ' + money(S.v.debt) + ' of unsecured debt. To show you a first look, ' + BRAND.name + ' needs a way to reach you. You can share the name and email on your ' + ASSISTANTS[0] + ' account, and add a phone number. Checking your options won’t affect your credit score.' },
      { t: 'form', title: 'Your basic info', context: 'Get started', submit: 'See my estimate', fields: [
        { k: 'first', type: 'text', label: 'First name', value: PERSON.first },
        { k: 'last', type: 'text', label: 'Last name', value: PERSON.last },
        { k: 'phone', type: 'text', label: 'Mobile phone', placeholder: '(___) ___-____', fmt: 'phone', ok: (v) => v.replace(/\D/g, '').length === 10, auto: PERSON.phone, mode: 'tel' },
        { k: 'email', type: 'text', label: 'Email address', value: PERSON.email },
        { type: 'note', kind: 'mint', text: '**No upfront fees.** You pay nothing to see your estimate or to talk to us.' },
        { k: 'sms', type: 'check', optional: true, auto: true, text: LEGAL.sms },
        { k: 'calls', type: 'check', optional: true, auto: true, text: LEGAL.calls },
        { type: 'note', kind: 'legal', text: 'By pressing “See my estimate” you agree to the Terms of Use and Privacy Policy. Consent to texts and calls is optional and is not a condition of purchase. If you choose not to consent, you may call us to continue your inquiry.' },
      ] },
      { t: 'tool', lines: ['Sending your details to the ' + BRAND.agent, 'Building a first look'], done: 'First look ready' },
      { t: 'goto', scene: 'look' },
    ],
    look: [
      { t: 'bot', text: (S) => 'Here is a first look, ' + S.v.first + '. It is a rough range for about ' + money(S.v.debt) + ' of debt, before anything is checked. We will sharpen it in the next few steps.' },
      { t: 'figures', context: 'A first look', title: 'Your first look', main: { k: 'Estimated monthly deposit', v: (S) => { const b = M.ballpark(S.v.debt); return money(b.monthly[0]) + ' to ' + money(b.monthly[1]); }, small: ' /month' },
        rows: (S) => { const b = M.ballpark(S.v.debt); return [['Estimated time to be debt free', b.months[0] + ' to ' + b.months[1] + ' months'], ['Estimated total, fees included', 'about ' + money(b.total)]]; },
        notes: [
          { kind: 'soft', text: '**This is a plan, not a loan.** Instead of borrowing more, we negotiate with your creditors to settle for less than you owe, and you make one monthly deposit sized to your budget.' },
          { kind: 'mint', text: '**What this means for your credit.** Checking your options is a soft check and will not affect your score. Settling debts for less than you owe will likely lower your credit score for a while, and creditors may contact you or take collection action during the program. We will go through this before you decide anything.' },
        ], legal: [LEGAL.estimate[1]] },
      { t: 'bot', text: 'To tighten that range I need to find your actual accounts. That means a soft credit check, which you approve in the next step.' },
      { t: 'choice', options: [
        { label: 'Continue', say: 'Continue.', auto: true, yes: true },
        { label: 'I was hoping for a loan', say: 'I was hoping for a loan.', go: 'loan', names: ['loan', 'a loan', 'i wanted a loan', 'i want a loan'] },
        THINK,
      ] },
      { t: 'goto', scene: 'verify' },
    ],
    loan: [
      { t: 'bot', text: 'Fair question. ' + BRAND.name + ' is not a lender, so there is no new loan here. It is a plan: you stop paying the cards, make one monthly deposit, and they negotiate with your creditors to settle for less than you owe.\n\nIt is not right for everyone. It will likely lower your credit score for a while, and not every client finishes. If you would rather borrow to consolidate, that is a different path and I can’t compare loans in this conversation.' },
      { t: 'choice', options: [{ label: 'Keep looking at the plan', say: 'Keep looking at the plan.', auto: true, yes: true }, { ...THINK }] },
      { t: 'goto', scene: 'verify' },
    ],

    /* ----- verify you ----- */
    verify: [
      { t: 'bot', text: 'Next, a few details so ' + BRAND.name + ' can find your accounts. It uses a soft credit check, which does not affect your score.' },
      { t: 'form', title: 'About you', context: 'Verify you', submit: 'Check my credit (no score impact)', fields: [
        { k: 'addr', type: 'text', label: 'Street address', auto: PERSON.address },
        { k: 'city', type: 'text', label: 'City', auto: PERSON.city },
        { k: 'zip', type: 'text', label: 'ZIP code', fmt: 'zip', ok: (v) => v.length === 5, auto: PERSON.zip, mode: 'numeric' },
        { k: 'dob', type: 'text', label: 'Date of birth', placeholder: 'MM/DD/YYYY', fmt: 'dob', ok: (v) => /^\d\d\/\d\d\/\d{4}$/.test(v), auto: PERSON.dob, mode: 'numeric' },
        { type: 'note', kind: 'mint', secure: true, text: 'We keep your personal information secure. It goes to ' + BRAND.name + ' and not into this conversation.' },
        { k: 'creditAuth', type: 'check', auto: true, text: LEGAL.creditAuth.replace('“Check my credit”', '“Check my credit (no score impact)”') },
      ] },
      { t: 'tool', lines: ['Sending your details to the ' + BRAND.agent, 'Connecting to Experian', 'Reviewing your credit report'], done: 'Credit check complete. Your score is unchanged' },
      { t: 'bot', text: 'Now a quick identity check, so we know it is really you. Three questions from your credit file. Choose “None of the above” if nothing fits.' },
      { t: 'form', title: 'Quick identity check', context: 'Verify you', submit: 'Verify me', fields: ID_QS.map(([q, opts], i) => ({ k: 'id' + i, type: 'chips', label: q, options: opts, auto: opts.length - 1 })) },
      { t: 'tool', lines: ['Matching your answers', 'Pulling your accounts from your credit report'], done: 'Identity verified. 4 accounts found' },
      { t: 'goto', scene: 'debts' },
    ],

    /* ----- your debts ----- */
    debts: [
      { t: 'bot', text: 'Thank you, ' + first + '. You told me about ' + money(DEBT_STATED) + '. Your credit report shows the four accounts below. Change any balance, remove one that is not yours, or add one we missed.' },
      { t: 'debts', context: 'Your debts', title: 'Here is what we found', list: FOUND, cta: 'These look right', stated: DEBT_STATED },
      { t: 'bot', text: (S) => 'Thanks. **' + money(S.v.total) + '** across **' + S.v.count + ' accounts** is the number I will use from here on, so you won’t be asked to confirm it again.\n\nDebt relief is built for people whose finances were hit by something real. Nothing you share here is judged, and your specialist will see it too, so you won’t have to repeat yourself.' },
      { t: 'form', title: 'A bit about your situation', context: 'Your debts', submit: 'Continue', fields: [
        { k: 'hardship', type: 'chips', label: 'What made this hard to keep up with?', options: HARDSHIPS, auto: 0 },
        { k: 'goal', type: 'chips', label: 'What will being debt free make possible?', options: GOALS, auto: 0 },
        { k: 'why', type: 'text', area: true, label: 'In your own words, what will it change for you?', placeholder: 'It will let me…', auto: 'I will stop feeling sick every time the mail comes, and we can finally save for a house.' },
      ] },
      { t: 'form', title: 'One quick thing', context: 'Your debts', submit: 'Continue', fields: [
        { k: 'bills', type: 'chips', label: 'How are your bills going right now?', options: ['I cannot always pay all of my bills', 'I am behind on some of them', 'I am keeping up, but it is a stretch'], auto: 0 },
      ] },
      { t: 'bot', text: (S) => 'Thank you for telling me that. ' + (S.v.hardship === 'Something else' ? 'Whatever happened, it counts.' : 'That is exactly the kind of thing a debt relief plan is built for.') + ' I will remind you of your own words along the way: “' + S.v.why + '”\n\nRight now about ' + money(minOf(S).monthly) + ' a month goes to minimum payments, and most of that is interest. Before we go further, I want you to see this against your other choices, using your own numbers.' },
      { t: 'options', context: 'Your options', title: 'Your options, side by side' },
      { t: 'bot', text: 'A debt relief plan does not win every row. A loan or credit counseling can be the better choice if you can afford your full balances at a lower rate, and bankruptcy can be better when debt is far beyond what you could repay. If you would rather look at one of those, the “Prefer a different path?” row above connects you with a partner. Or we keep going with the plan.' },
      { t: 'choice', options: [
        { label: 'Keep going with the plan', say: 'Keep going with the plan.', auto: true, yes: true, names: ['keep going', 'the plan', 'continue', 'go on'] },
        { label: 'A loan, with a partner', say: 'I would like to look at a loan with a partner.', chip: false, go: 'partner', set: { path: 'a consolidation loan' }, names: ['loan', 'a loan', 'consolidation loan'] },
        { label: 'Credit counseling, with a partner', say: 'I would like to look at credit counseling with a partner.', chip: false, go: 'partner', set: { path: 'credit counseling' }, names: ['credit counseling', 'counseling'] },
        { label: 'Bankruptcy, with a partner', say: 'I would like to look at bankruptcy with a partner.', chip: false, go: 'partner', set: { path: 'bankruptcy' }, names: ['bankruptcy'] },
        THINK,
      ] },
      { t: 'bot', text: 'Good. Next, a quick look at your budget so the plan fits your life. It takes about two minutes.' },
      { t: 'goto', scene: 'budget' },
    ],

    partner: [
      { t: 'bot', text: (S) => 'Of course. That is a fair choice, and I would rather you pick what fits than something that does not. ' + BRAND.name + ' works with partners for ' + (S.v.path || 'other paths') + ', so I can introduce you to one. Only what you choose to share goes with you, and nothing is submitted until you say so.' },
      { t: 'receipt', context: 'A partner for another path', title: 'Introduction to a partner', rows: (S) => [['Path', S.v.path || 'Another path'], ['Partner', 'A ' + BRAND.name + ' partner (placeholder for the prototype)'], ['What happens', 'The partner takes it from here and contacts you'], ['What is shared', 'Only what you approve']], foot: 'Prototype placeholder. No partner is named or contacted.' },
      { t: 'bot', text: 'Whenever you want to look at the plan again, I will be here and your numbers will be just as you left them.' },
      { t: 'choice', options: [{ label: 'Back to the plan', say: 'Take me back to the plan.', auto: true, yes: true, names: ['back to the plan', 'the plan', 'back'] }, { label: 'I am done for now', say: 'I am done for now.', neg: true, go: 'think' }] },
      { t: 'goto', scene: 'budget' },
    ],

    /* ----- your budget ----- */
    budget: [
      { t: 'form', title: 'Your monthly budget', context: 'Your budget', submit: 'Continue', live: { label: 'Left each month', calc: (v) => M.budget({ income: v.income, other: v.other, housing: v.housing, misc: v.living, otherdebt: v.otherdebt }).left }, fields: [
        { k: 'employ', type: 'chips', label: 'Job status', options: ['Full-time', 'Part-time', 'Self-employed', 'Retired', 'Other'], auto: 0 },
        { k: 'income', type: 'slider', label: 'Take-home pay each month', min: 0, max: 15000, step: 100, value: 3000, auto: 5000, fmt: 'money' },
        { k: 'other', type: 'slider', label: 'Other income each month', min: 0, max: 5000, step: 100, value: 0, auto: 0, fmt: 'money' },
        { k: 'housing', type: 'slider', label: 'Housing (rent or mortgage)', min: 0, max: 6000, step: 50, value: 1000, auto: 2000, fmt: 'money' },
        { k: 'living', type: 'slider', label: 'Other living costs (transport, food, utilities)', min: 0, max: 5000, step: 50, value: 500, auto: 1000, fmt: 'money' },
        { k: 'otherdebt', type: 'slider', label: 'Other debt payments (car loan, student loans)', min: 0, max: 3000, step: 50, value: 0, auto: 0, fmt: 'money' },
        { type: 'note', text: 'Estimates are fine, and you can change them later. A deposit you can’t keep up with is the most common reason people don’t finish, so I size yours to what is left after your living costs.' },
      ] },
      { t: 'tool', lines: ['Sending your budget to the ' + BRAND.agent], done: 'Budget saved' },
      { t: 'figures', context: 'Your budget', title: 'Your budget summary', main: { k: 'Left each month, before any debt payments', v: (S) => money(budgetOf(S).left), small: '' },
        rows: (S) => { const b = budgetOf(S); return [['Monthly income', money(b.income)], ['Living expenses', money(b.living)]]; } },
      { t: 'bot', text: (S) => 'Your income is **' + money(budgetOf(S).income) + '** and your living costs come to **' + money(budgetOf(S).living) + '**. That leaves about **' + money(budgetOf(S).left) + '** each month before any debt payments. Let me build your program around that.' },
      { t: 'goto', scene: 'program' },
    ],

    /* ----- your program ----- */
    program: [
      { t: 'tool', lines: ['Sending your numbers to the ' + BRAND.agent, 'Building your personalized program'], done: 'Program ready' },
      { t: 'bot', text: (S) => { const r = M.program(debtOf(S), M.recTerm(debtOf(S))), m = minOf(S); return 'Here is your personalized program, ' + first + '. With this program, you would make one deposit of about **' + money(r.monthly) + ' a month for about ' + r.term + ' months**, and the estimated total is about **' + money(r.total) + '**, fees included. That ends the interest and ' + (S.v.goal === 'Buy a home' ? 'puts you in a position to buy a home' : 'gets you debt free sooner') + '.\n\nFor comparison, without the program, minimum payments would run about ' + money(m.monthly) + ' a month for roughly ' + m.years + (m.capped ? '+' : '') + ' years, and the total cost climbs to about ' + money(m.total) + '.' + (() => { const y = Math.floor(m.years - r.term / 12), u = Math.round((m.total - r.total) / 100) * 100; return y >= 1 && u > 0 ? '\n\nThat means with debt relief, you would be out of debt about **' + y + (y === 1 ? ' year' : ' years') + '** sooner and pay about **' + money(u) + '** less, based on estimates.' : ''; })(); } },
      { t: 'program', context: 'Your program', title: 'Your personalized program', cta: 'This works for me' },
      { t: 'bot', text: 'Here is how it works, and what I would want to know in your shoes.' },
      { t: 'expect', context: 'What to expect', title: 'Before you decide', cta: 'Enroll in this program' },
      { t: 'bot', text: (S) => 'One more thing, and it is the most important one. I will be honest with you, ' + first + ': this is not going to be easy. It will take about ' + progOf(S).term + ' months, and it will ask something of you.\n\n**What are you willing to give up to make this happen?** Time, money, small comforts, instant gratification.' },
      { t: 'form', title: 'Your commitment', context: 'Your program', submit: 'Continue', fields: [
        { k: 'commit', type: 'text', area: true, label: 'To get this done, I am willing to…', placeholder: 'To get this done, I am willing to…', auto: 'stop eating out and cancel my subscriptions, and pick up extra weekend shifts. It is worth it to get my life back.' },
      ] },
      { t: 'review', context: 'Your commitment', title: 'Your commitment, in your words', rows: (S) => [['Why', '“' + S.v.why + '”'], ['What comes after', S.v.goal], ['What I will give up', '“' + S.v.commit + '”']], cta: 'I am in', done: 'Committed', foot: 'These are your words. They come back whenever the climb gets hard.' },
      { t: 'goto', scene: 'enroll' },
    ],

    /* ----- enroll ----- */
    enroll: [
      { t: 'bot', text: 'Last stretch. First I need to confirm your identity so underwriting can open your dedicated account. About five minutes in all.' },
      { t: 'form', title: 'Confirm your identity', context: 'Secure form', submit: 'Confirm', doneText: 'Sent securely to ' + BRAND.name, fields: [
        { k: 'ssn', type: 'text', secret: true, label: 'Social Security number', placeholder: '___-__-____', fmt: 'ssn', ok: (v) => v.replace(/\D/g, '').length === 9, auto: '999-00-1234', mode: 'numeric', noSave: true },
        { type: 'note', kind: 'mint', secure: true, text: 'This form is ' + BRAND.name + '’s. Your number goes straight to them, encrypted. It is not shared with ' + ASSISTANTS[0] + ' and is not kept in this conversation.' },
      ] },
      { t: 'tool', lines: ['Verifying your Social Security number', 'Reviewing your information for approval', 'Setting up your dedicated account'], done: 'Approved' },
      { t: 'bot', text: 'You are approved, ' + first + '. Before you sign, let’s get real about what Freedom Debt Relief asks of you. This program works, but a few parts feel backwards, and a couple of them are scary. It is better to hear them now than be surprised later. There are four. We will take them one at a time.' },
      { t: 'bot', text: '**1. You will stop paying your creditors**\n\n**The reality.** Starting now, you stop sending payments to the cards and bills you enrolled. That money goes into your own dedicated account instead.\n\n**Why it matters.** That balance is what gives us something to negotiate with. Creditors settle when there is real money on the table, and every settlement comes out of your account, after you approve it.\n\n**Why it is still better.** If you keep paying minimums, most of each payment goes to interest and the balance barely moves. Here, your money builds toward paying less than you owe.' },
      { t: 'choice', options: [{ label: 'Ok, got it', say: 'Ok, got it.', auto: true, yes: true, names: ['got it', 'ok', 'okay', 'understood', 'i understand', 'ok got it'] }] },
      { t: 'bot', text: '**2. Collectors will probably call**\n\n**The reality.** Expect calls, letters and texts. Enrolling does not make them stop on its own, and for a while they may get more persistent.\n\n**Why it matters.** To a creditor, a stopped payment looks like a problem. That pressure is part of what makes them willing to settle.\n\n**Why it is still better.** It is noisy, but it has an end: each debt that settles goes quiet. Staying on minimums keeps the calls going for years. You never have to face them alone, so tell your specialist whenever it gets to be too much.' },
      { t: 'choice', options: [{ label: 'Ok, got it', say: 'Ok, got it.', auto: true, yes: true, names: ['got it', 'ok', 'okay', 'understood', 'i understand', 'ok got it'] }] },
      { t: 'bot', text: '**3. Your credit score will drop**\n\n**The reality.** Because payments stop, your score will fall, and it will stay low for a while.\n\n**Why it matters.** That drop is a big part of why creditors accept a settlement instead of waiting.\n\n**Why it is still better.** It comes back up. For many people that takes a year or two once their accounts are resolved. Staying stuck in high-interest debt keeps it down with no end in sight.' },
      { t: 'choice', options: [{ label: 'Ok, got it', say: 'Ok, got it.', auto: true, yes: true, names: ['got it', 'ok', 'okay', 'understood', 'i understand', 'ok got it'] }] },
      { t: 'bot', text: '**4. A creditor could sue you**\n\n**The reality.** It is not the most common outcome, but it can happen. Enrolling does not stop a lawsuit by itself.\n\n**Why it matters.** Some creditors escalate when payments stop.\n\n**Why it is still better.** If it happens, you will not face it alone. Legal assistance works with the creditor alongside us, and your specialist walks you through what to do. Going it alone, with no plan, is a lot riskier.' },
      { t: 'choice', options: [{ label: 'Ok, got it', say: 'Ok, got it.', auto: true, yes: true, names: ['got it', 'ok', 'okay', 'understood', 'i understand', 'ok got it'] }] },
      { t: 'bot', text: 'That is the real picture, ' + first + '. It is hard for a while, and that is exactly why it works. Freedom Debt Relief will be with you through all of it. Ready to sign?' },
      { t: 'choice', options: [{ label: 'Yes, I’m ready', say: 'Yes, I’m ready.', auto: true, yes: true, names: ['ready', 'im ready', 'ok', 'okay', 'got it'] }, { ...THINK }] },
      { t: 'bot', text: 'Here is your agreement, in plain English. The full agreement is one tap away.' },
      { t: 'contract', context: 'Your agreement', title: 'Your program agreement', sections: (S) => { const p = progOf(S); return [
        { h: 'Enrolled debt', v: money(debtOf(S)), p: S.v.count + ' unsecured accounts. Secured debt and federally backed student loans are not part of the program.' },
        { h: 'Your deposit', v: money(p.monthly) + ' a month', p: 'For about ' + p.term + ' months, into a dedicated, FDIC-insured account in your name. You control it and can see it any time.' },
        { h: 'Fees', v: 'Only when a debt settles', p: 'Our fee is charged only when a debt is settled and you have approved the settlement. Your estimated total of ' + money(p.total) + ' includes fees. Fees may vary by state.' },
        { h: 'How settlements work', v: 'You approve each one', p: 'We negotiate with your creditors and bring you each offer before any payment is made. Timing and amounts depend on your creditors.' },
        { h: 'Risks', v: 'Please read', p: 'This only works if you can make every monthly deposit. Not everyone finishes, and results are not guaranteed. Settling debts will likely lower your credit score for a while, creditors may still contact you or take legal action, and late fees and interest can keep adding to enrolled accounts until they settle.' },
      ]; },
        consents: ['I have read and understand the program agreement and all program materials.', 'I consent to sign electronically and to receive documents electronically (E-Sign Consent).', 'I authorize ' + BRAND.name + ' to open a dedicated account for me and to set up the monthly deposits I choose next.'],
        cta: 'Sign agreement', signer: PERSON.first + ' ' + PERSON.last },
      { t: 'bot', text: 'Signed. One last piece: connect the bank account your deposits will come from, and tell me when you get paid. I schedule your deposits for the first business day after a payday, so the money is already there.' },
      { t: 'checklist', context: 'Secure connection', title: 'Connect your bank', cta: 'Connect Chase', items: [
        { icon: 'bank', title: 'Chase Total Checking', sub: acct(bank('chase')), done: 'Linked. Read-only access to balance and account details' },
      ], foot: 'Read-only. You can disconnect it at any time.' },
      { t: 'form', title: 'When do you get paid?', context: 'Your deposits', submit: 'Confirm deposit plan', fields: [
        { k: 'payFreq', type: 'chips', label: 'How often are you paid?', options: ['Every week', 'Every two weeks', 'Twice a month', 'Once a month'], auto: 1 },
        { k: 'payday', type: 'chips', label: 'When is your next payday?', options: paydays, auto: 0, hint: 'Your deposit runs on the first business day after a payday. If that is less than 3 business days away, it rolls to your following payday. A payday on a weekend or bank holiday counts as the business day before it.' },
        { type: 'note', kind: 'mint', secure: true, text: (S) => 'Your deposit: ' + money(progOf(S).monthly) + ' a month from ' + acct(bank('chase')) + ', once a month, right after one of your paydays.' },
      ] },
      { t: 'tool', lines: ['Opening your dedicated account', 'Scheduling your deposits', 'Introducing your team'], done: 'Enrolled' },
      { t: 'celebrate', title: 'You’re enrolled', sub: (S) => 'Your first deposit of ' + money(progOf(S).monthly) + ' is scheduled for ' + whenOf(S) + ', the first business day after your payday. Every deposit after that follows the same rule, so it lands right after you get paid.', track: ['Signed', 'Account opened', 'First deposit', 'Settlements'], at: 2, note: 'Tell us right away if you receive any legal papers.' },
      { t: 'receipt', context: 'What happens next', title: 'What happens next', rows: (S) => [
        ['Today', 'Your agreement is signed and your account is being opened.'], ['Within a day', 'A specialist reaches out to welcome you and answer anything on your mind.'],
        [whenOf(S), 'Your first deposit of ' + money(progOf(S).monthly) + ', the first business day after your payday (' + (S.v.payday || 'your next payday') + '). After that, one deposit a month, right after a payday.'], ['Then', 'Settlements begin, each one sent to you to approve before any money moves.'],
        ['About ' + progOf(S).term + ' months', 'Your enrolled debts are resolved. Timing depends on your creditors.'],
      ], foot: 'Questions? Call ' + DC.phone + '.' },
      { t: 'bot', text: (S) => 'Congratulations, ' + first + '. That was a real step, and you did it in one conversation. I will keep an eye on your program through ' + BRAND.name + ', and bring you anything that needs a decision.\n\nOne more thing that will make it easier to live with:' },
      APP_CARD,
      { t: 'bot', text: 'The app is optional. If you skip it, you can still follow everything right here, and I will stay connected to ' + BRAND.name + ' through MCP.' },
      END_SHOP,
    ],

    /* ----- after enrolling ----- */
    svcTransfer: [
      { t: 'divider', text: 'The week of your first deposit' },
      { t: 'bot', flag: { text: 'Noticed through ' + BRAND.name }, text: (S) => 'Hi ' + first + '. Your first deposit of ' + money(progOf(S).monthly) + ' is set to run on ' + whenOf(S) + ', the first business day after your payday. But I noticed your paycheck has not landed in ' + PAY_FROM.name + ' ••' + PAY_FROM.last4 + ' yet, and the balance is ' + money(PAY_FROM.balance, 2) + '. A missed first deposit can delay your program.\n\nI can move money from savings to cover it, or shift this one draft a couple of days to follow your pay. Which would you like?' },
      { t: 'choice', options: [
        { label: 'Move money from savings', say: 'Move money from savings.', auto: true, yes: true, names: ['move money', 'transfer', 'savings'] },
        { label: 'Shift the draft', say: 'Shift the draft a couple of days.', go: 'svcShift', names: ['shift', 'shift the draft', 'move the draft', 'delay it'] },
        { label: 'No, I’m covered', say: 'No, I’m covered.', neg: true, go: 'svcNo' },
      ] },
      { t: 'tool', lines: ['Checking your linked accounts through the ' + BRAND.agent], done: '2 accounts linked' },
      { t: 'bot', text: 'I would pull from savings and leave your checking to cover everyday things. **$500** covers the deposit with room to spare.' },
      { t: 'form', title: 'Move money to ' + PAY_FROM.name + ' ••' + PAY_FROM.last4, context: 'Transfer', submit: 'Review transfer', fields: [
        { k: 'xferFrom', type: 'account', label: 'Move from', ids: ['ally'], auto: 'ally', balances: { ally: SAVINGS.balance } },
        { k: 'xferAmount', type: 'chips', label: 'Amount', options: ['$250', '$500', '$1,000'], auto: 1 },
      ] },
      { t: 'bot', text: (S) => 'Moving **' + (S.v.xferAmount || '$500') + '** from ' + acct(SAVINGS) + ' to ' + acct(PAY_FROM) + '. OK to send?' },
      { t: 'choice', options: [{ label: 'Confirm transfer', say: 'Confirm.', auto: true }, { label: 'Cancel', say: 'Cancel that.', neg: true, go: 'svcNo' }] },
      { t: 'tool', lines: ['Sending your transfer through the ' + BRAND.agent], done: 'Transfer complete' },
      { t: 'receipt', context: 'Transfer', title: 'Transfer sent', rows: (S) => { const n = M.num(S.v.xferAmount) || 500; return [['From', acct(SAVINGS)], ['To', acct(PAY_FROM)], ['Amount', money(n, 2)], ['New balance', money(PAY_FROM.balance + n, 2)]]; }, foot: 'Arrives today.' },
      { t: 'bot', text: 'Done. Your first deposit is covered. I will check the balance a few days before each deposit so this never sneaks up on you.' },
    ],
    svcNo: [{ t: 'bot', text: 'Got it, nothing moved. I will check again the day before the deposit in case anything changes.' }],
    svcShift: [
      { t: 'tool', lines: ['Asking the ' + BRAND.agent + ' to move this draft'], done: 'Draft moved' },
      { t: 'receipt', context: 'Deposit schedule', title: 'This draft is moved', rows: (S) => [['Was', whenOf(S)], ['Now', 'Up to two business days later, once your pay has landed'], ['Next months', 'Back to the business day after your payday']], foot: 'Moving one draft does not change your program length. A one-time change like this is a prototype assumption.' },
      { t: 'bot', text: 'Done. This one runs up to two business days later, after your paycheck lands, and your later deposits stay on the same schedule. If your payday ever changes, tell me and I will move every future deposit to follow it.' },
    ],

    svcSettle: [
      { t: 'divider', text: 'Five months in' },
      { t: 'bot', flag: { text: 'Offer from ' + BRAND.name }, text: 'Good news, ' + first + '. ' + BRAND.name + ' negotiated an offer on your Wells Fargo card. Nothing moves until you approve it.' },
      { t: 'tool', lines: ['Pulling the offer from the ' + BRAND.agent, 'Checking your dedicated account'], done: 'Offer ready' },
      { t: 'receipt', context: 'Settlement offer', title: 'Wells Fargo credit card', rows: [
        ['Balance', money(3000)], ['Offer to settle', money(1860) + ' (62% of the balance)'], ['You save on this account', money(1140)],
        ['Paid from', 'Your dedicated account, now ' + money(3220)], ['Our fee', 'Charged only now that you approve. It is included in your program estimate.'],
      ], foot: 'Estimates, not guarantees. This is the first of your four accounts.' },
      { t: 'bot', text: 'This is a good first one. It is the smallest balance, and it settles for well under what you owe. Whatever you decide, nothing is paid without your say.' },
      { t: 'choice', options: [
        { label: 'Approve this settlement', say: 'Approve it.', auto: true, yes: true, names: ['approve', 'approve it', 'approve this'] },
        { label: 'Ask for a lower offer', say: 'Ask for a lower offer.', go: 'svcCounter', names: ['counter', 'lower offer', 'ask for a lower offer'] },
        { label: 'Not yet', say: 'Not yet.', neg: true, go: 'svcHold' },
      ] },
      { t: 'tool', lines: ['Sending your approval to the ' + BRAND.agent, 'Paying Wells Fargo from your dedicated account'], done: 'Settled' },
      { t: 'celebrate', small: true, title: 'One account resolved', sub: 'Wells Fargo is settled in full, including fees and interest. Three to go.' },
      { t: 'bot', text: 'That is account one of four. Your next deposit stays the same, and I will bring you the next offer when it arrives.' },
    ],
    svcCounter: [
      { t: 'tool', lines: ['Sending your request to the ' + BRAND.agent], done: 'Counter sent' },
      { t: 'bot', text: 'I have asked ' + BRAND.name + ' to go back to Wells Fargo for a lower number. Creditors do not always agree, and the original offer may no longer be there if they don’t, so I will tell you the moment they answer and you can decide then.' },
    ],
    svcHold: [{ t: 'bot', text: 'No problem. I will hold the offer for you and remind you before it expires. Your program stays on track either way.' }],

    svcLegal: [
      { t: 'divider', text: 'Eight months in' },
      { t: 'bot', flag: { text: 'Noticed through ' + BRAND.name }, text: 'Heads up, ' + first + '. Bank of America has referred your enrolled account to a collection law firm, and a letter from them may reach you soon. That is common during a program and it does not change your plan.\n\nThe one rule: if anything arrives with a court name on it, tell us right away. Want me to alert your specialist so they are ready?' },
      { t: 'choice', options: [{ label: 'Yes, alert my specialist', say: 'Yes, alert my specialist.', auto: true }, { label: 'Not right now', say: 'Not right now.', neg: true, go: 'svcHold2' }] },
      { t: 'tool', lines: ['Alerting your specialist through the ' + BRAND.agent], done: 'Specialist alerted' },
      { t: 'receipt', context: 'Alert sent', title: 'Your specialist has been alerted', rows: [['Account', 'Bank of America credit card'], ['What to do', 'Take a photo of any letter or papers and send it to me or the app. Keep the envelope.'], ['If it has a court name', 'Tell us the same day. Do not ignore it.']], foot: 'Our legal partners can help negotiate with creditors on your enrolled accounts, and your specialist will guide you.' },
      { t: 'bot', text: 'Done. You are not alone in this, and a letter like this is a step in the process, not the end of your plan.' },
    ],
    svcHold2: [{ t: 'bot', text: 'No problem. If a letter arrives, tell me and I will alert your specialist right away.' }],

    svcHalfway: [
      { t: 'divider', text: 'Two years in' },
      { t: 'bot', flag: { text: ASSISTANTS[0] + ' checked in', icon: 'spark' }, text: 'You are halfway, ' + first + '. I did a quick check with ' + BRAND.name + ' to see how it is going.' },
      { t: 'tool', lines: ['Reviewing your program with the ' + BRAND.agent], done: 'On track' },
      { t: 'figures', context: 'Your progress', title: 'Halfway there', main: { k: 'Deposited so far', v: (S) => money(progOf(S).monthly * 24), small: '' },
        rows: [['Accounts resolved', '2 of 4'], ['Deposits made', '24 of 48, none missed']] },
      { t: 'bot', text: (S) => 'Do you remember what you told me this was for? “' + (S.v.why || 'To get my life back') + '” You are twenty-four deposits closer to it. If money ever gets tight, tell me and I will bring in your specialist the same day.' },
    ],
  };
}

/* ---------- what the engine imports ---------- */
export function getScenes() { return scenes(); }
/* The moments a viewer can pick from after enrolling, when they are driving. */
export const SERVICING = () => [
  { scene: 'svcTransfer', label: 'A first deposit is coming up and the balance is low' },
  { scene: 'svcSettle', label: 'A settlement offer arrives to approve' },
  { scene: 'svcLegal', label: 'A creditor sends a collection letter' },
  { scene: 'svcHalfway', label: 'The halfway check-in' },
];
export const MODALS = {
  interstitial: { title: 'That is the enrollment journey', text: 'From the first question to a funded program, without leaving the conversation. Next comes life after enrolling.', a: 'Restart', b: 'Jump ahead to after enrolling' },
  final: { title: 'That is the whole journey', text: 'Enrolling, settlements, a letter from a collector and the halfway check-in, all inside the assistant with ' + BRAND.name + ' behind it. Now it is your turn: type anything and it will answer.', a: 'Restart', b: 'Play with it yourself' },
  picker: 'Choose a moment after enrolling',
};

/* ====================================================================================================================
   THE LIVE AGENT: what the engine needs when the person types something that is not one of the replies on offer
   ==================================================================================================================== */
const SAVED = { t: 'tool', label: BRAND.name, lines: ['Saving your progress'], done: 'Progress saved. Nothing submitted' };
export const AGENT = {
  /* when a question is about one of these, the "Working with Freedom Debt Relief" status shows briefly before the answer */
  topics: [
    { re: /\b(my (debts?|accounts?|balances?|payments?|deposits?|program)|balance|owe|what do i have|what i owe|transfer)\b/i, line: 'Looking at your accounts', done: 'Checked your accounts' },
    { re: /\b(fees?|costs?|price|charge|upfront|free|how much|total|savings?|save)\b/i, line: 'Checking your estimate', done: 'Checked your estimate' },
    { re: /\b(credit|score|lawsuit|sue|collections?|collectors?|legal|tax|taxes|bankruptcy|loan)\b/i, line: 'Checking program details', done: 'Checked program details' },
    { re: /\b(next|steps?|how long|happens|sign|signing|enroll|enrol|documents?|verify|cancel|deposit|settle\w*)\b/i, line: 'Checking what comes next', done: 'Checked your next steps' },
  ],
  offline: 'Not reachable right now',
  /* after showing what they hold */
  homeBack: 'Whenever you are ready, we can get back to where we were.',
  /* a calm stop: nothing submitted, and a way to pick it back up */
  hold: {
    options: [
      { label: 'Pick up where we left off', say: 'Let’s pick up where we left off.', auto: true, yes: true, names: ['resume', 'continue', 'ready', 'i\'m ready', 'im ready', 'i\'m back', 'back', 'keep going', 'carry on', 'go on'] },
      { label: 'Start a new chat', say: 'Start a new chat.', fresh: true },
    ],
    back: 'Welcome back. Everything is just as you left it.',
    tool(scenes, scene, declineScene, S) {
      const from = (name) => (scenes[name] || []).find((x) => x.t === 'tool');
      if (declineScene) return from(declineScene) || null;
      if (S.held) return null;
      if (scene === 'pitch' || scene === 'agentOpen') return from('notNow');
      return SAVED;
    },
  },
};

/* What the person holds, shaped for the holdings card. */
export function holdings(S) {
  const list = (S.v.debtRows || FOUND);
  const rows = list.map((d) => ({ name: d.name, kind: d.kind + (S.held ? ' · enrolled' : ' · on your credit report'), big: money(d.amt), sub: S.held ? 'in your program' : 'balance' }));
  return { t: 'holdings', context: 'Your debts', rows, foot: (S.v.debtRows ? 'About ' : 'You told me about ' + money(DEBT_STATED) + '. ') + 'Your credit report shows ' + money(totalOf(list)) + ' across ' + list.length + ' accounts.' };
}

/* Context for the agent: where the person is, what is on screen and what the script does next. */
const q = (x) => '“' + x + '”';
const STAGES = {
  pitch: 'opening', agentOpen: 'opening', notNow: 'declined for now', think: 'thinking it over', person: 'talking to a person', intake: 'get started: debt amount and state', nj: 'state not available',
  contact: 'get started: basic info and consents', look: 'first look at the estimate', loan: 'asked about a loan', verify: 'verify you: credit check and identity', debts: 'your debts: confirm what was found',
  budget: 'your budget', partner: 'introduced to a partner for another path', program: 'your program: personalized plan', enroll: 'enroll: identity, agreement, bank and first deposit',
  svcTransfer: 'after enrolling: the first deposit is coming up and the balance is low', svcNo: 'after enrolling', svcSettle: 'after enrolling: a settlement offer to approve', svcCounter: 'after enrolling', svcHold: 'after enrolling',
  svcLegal: 'after enrolling: a collection letter', svcHold2: 'after enrolling', svcHalfway: 'after enrolling: halfway check-in',
};
function describe(s, S, val) {
  switch (s.t) {
    case 'choice': return 'a question from the assistant with suggested replies: ' + s.options.filter((o) => o.chip !== false).map((o) => o.label).join(' / ');
    case 'form': return 'the form ' + q(val(s.title)) + ' (' + s.fields.filter((f) => f.label).map((f) => val(f.label)).join('; ') + '), sent with the ' + q(s.submit) + ' button';
    case 'review': return 'the ' + q(val(s.title)) + ' card, confirmed with the ' + q(s.cta) + ' button';
    case 'checklist': return 'the ' + q(val(s.title)) + ' card, approved with the ' + q(s.cta) + ' button';
    case 'contract': return 'the plain-English summary of the agreement. To sign: tick the three boxes, type their name, press ' + q(s.cta);
    case 'debts': return 'the list of four accounts found on the credit report, where they can change a balance, remove one or add one, then press ' + q(s.cta);
    case 'program': return 'the personalized program card with a choice of program length, then the ' + q(s.cta) + ' button';
    case 'expect': return 'the "what to expect" card (credit impact, how settlements work, staying on track) with a box to tick, then ' + q(s.cta);
    case 'options': return 'the side-by-side comparison of paying minimums, a consolidation loan, bankruptcy and the debt relief plan, with where each one wins';
    case 'figures': return 'a summary card: ' + q(val(s.title));
    case 'celebrate': return 'confirmation that it is done';
    case 'app': return 'the optional ' + BRAND.app + ' card';
    case 'modal': return s.kind === 'final' ? 'the end of the journey' : 'the end of enrolling, then life after enrolling';
    default: return '';
  }
}
export const NOTES = {
  opener: { stage: 'opening screen, nothing started', step: 'An empty chat with starter ideas such as ' + OPENERS.filter((o) => o.primary).map((o) => q(o.text)).join(' and ') + '. Saying anything about debt, credit cards or getting out of debt starts the conversation.', back: 'Tell me what you are working on, or pick one of the ideas below.' },
  picker: () => ({ stage: 'after enrolling', step: 'A chooser of moments after enrolling is on screen: ' + SERVICING().map((x) => x.label).join(' / ') + '. They pick one to play it.', back: 'Pick a moment below whenever you like.' }),
  hold: (was) => ({ stage: 'paused, nothing submitted', step: 'They chose to stop for now. Suggested replies: ' + AGENT.hold.options.map((o) => o.label).join(' / ') + '. Picking up returns to: ' + was.step, back: 'Just say the word and we will pick up where we left off.' }),
};
/* What the live agent may know about this run: only what the person has already told the assistant or been shown. */
export function factsFor(S) {
  const v = S.v, out = {};
  if (v.debt) out.stated_debt = v.debt;
  if (v.state) out.state = v.state;
  if (S.v.total) { out.debts_found = (v.debtRows || FOUND).map((d) => ({ creditor: d.name, balance: d.amt })); out.total_debt = v.total; out.minimum_payments = minOf(S); }
  if (v.income != null && v.living != null) out.budget = budgetOf(S);
  if (v.term) { out.program = progOf(S); out.first_deposit = whenOf(S); out.deposit_rule = 'the business day after each payday'; }
  return out;
}
export function noteFor(scenes, at, waiting, S, val) {
  const list = scenes[at.name] || [], cur = list[at.i];
  const stage = STAGES[at.name] || 'conversation';
  let name = at.name, i = waiting ? at.i + 1 : at.i, next = '';
  for (let n = 0; n < 14 && !next; n++) {
    const s = (scenes[name] || [])[i];
    if (!s) break;
    if (s.t === 'goto') { name = s.scene; i = 0; continue; }
    next = describe(s, S, val); i++;
  }
  const on = (waiting && cur && describe(cur, S, val)) || 'the assistant is partway through its turn';
  const card = cur && (cur.title || cur.context);
  const back = !waiting ? 'Let’s keep going.' : cur.t === 'choice' ? 'Pick whichever reply fits when you are ready.' : 'The ' + (card ? q(val(card)) + ' card' : 'card') + ' is right here when you are ready.';
  return { stage, step: 'On screen: ' + on + '.' + (next ? ' Next in the script: ' + next + '.' : ''), back };
}
