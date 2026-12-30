/* CORE: the enrollment journey as persona-neutral data. No DOM, no wording in anyone's voice.
   Every surface (web /fdr and /achieve1, the phone mock, the ChatGPT version, later the original /achieve) renders THIS order and keeps its own thin layer for
   wording, rendering and context. Built off to the side: dex.js still has its own STAGES; scripts/check-core-parity.mjs fails if they drift, until dex.js switches.
   Fields: id, label (neutral), collects (data keys), sensitive (typed only, never spoken, never logged), gate (a rule that can stop or move the flow),
   meaning (id of the message-meaning from core/meaning.js the step needs), before/after rules are expressed by order. */
export const CORE_VERSION = 1;

export const STAGES = [
  { id: 'start', label: 'Get started', goal: 'Tell us about your debt', steps: [
    { id: 'debt', label: 'Debt amount', releases: ['debt'], collects: ['debt'], gate: 'min-debt (brand.minDebt; page accepts up to 100000+)' },
    { id: 'state', label: 'Where you live', releases: ['state'], collects: ['state'], gate: 'state-stop (NJ: not available, flow ends with a stop message)' },
    { id: 'contact', label: 'Contact details', collects: ['first', 'last', 'phone', 'email'] },
    { id: 'first', label: 'Your first look', releases: ['debt','ballpark'], collects: [], meaning: 'ballpark' },
  ] },
  { id: 'verify', label: 'Verify you', goal: 'Confirm your identity', steps: [
    { id: 'about', label: 'About you', collects: ['addr', 'city', 'zip', 'dob'], sensitive: ['dob'] },
    { id: 'id', label: 'Identity check', collects: ['idAnswers'], sensitive: ['idAnswers'] },
  ] },
  { id: 'debts', label: 'Your debts', goal: 'Review what we found', steps: [
    { id: 'review', label: 'Review your debts', releases: ['total_debt','accounts','minimums'], collects: ['debts'], meaning: 'plan-vs-options' },
    { id: 'hardship', label: 'Your situation', releases: ['hardship_category'], collects: ['hardship'], gate: 'hardship-fit (a real hardship; if none, advise it may not be the right fit)' },
    { id: 'why', label: 'Why it matters', collects: ['why'] },
    { id: 'after', label: 'Life after debt', collects: ['after', 'goal'] },
  ] },
  { id: 'budget', label: 'Your budget', goal: 'See what fits', steps: [
    { id: 'budget', label: 'Income and expenses', releases: ['left_each_month'], collects: ['employ', 'income', 'other', 'housing', 'transport', 'food', 'utilities', 'misc', 'otherdebt'], sensitive: ['income'] },
    { id: 'bsum', label: 'Budget summary', collects: [] },
  ] },
  { id: 'program', label: 'Your program', goal: 'Review your personalized plan', steps: [
    { id: 'offer', label: 'Your plan', releases: ['program','term','monthly_deposit','total_cost','savings_vs_minimums'], collects: ['term'], meaning: 'program', gate: 'deposit-fits-budget (flag when the deposit exceeds what is left each month)' },
    { id: 'fees', label: 'How Freedom gets paid', releases: ['fee_plan'], collects: [], gate: 'fee-visible (the fee is shown as a number, with the plan total it belongs to, before how it works)' },
    { id: 'expect', label: 'What to expect', collects: [], meaning: 'expect' },
    { id: 'commit', label: 'Your commitment', collects: [] },
  ] },
  { id: 'enroll', label: 'Enroll', goal: 'Confirm, sign and fund', steps: [
    { id: 'ssn', label: 'Confirm identity', collects: ['ssn'], sensitive: ['ssn'] },
    { id: 'real', label: 'The honest part', collects: ['reality.ack'], meaning: 'honest-part' },
    { id: 'sign', label: 'Agreement', collects: ['consents', 'signedName'], sensitive: ['signedName'], gate: 'the person signs; nobody signs or consents for them' },
    { id: 'bank', label: 'Bank and first deposit', releases: ['first_deposit','payday_rule'], collects: ['bank', 'freq', 'payday'], sensitive: ['bank'], meaning: 'payday', gate: 'payday-rule (first business day after payday; under 3 business days rolls to the next payday)' },
    { id: 'welcome', label: 'Welcome', releases: ['enrolled_summary'], collects: [], meaning: 'enrolled' },
  ] },
];

/* Order rules the surfaces must respect (kept as data so a test can read them). */
export const ORDER_RULES = [
  { id: 'comparison-before-honest-part', before: 'debts.review', after: 'enroll.real', why: 'show why the plan is the best option before the hard parts' },
  { id: 'honest-part-before-signing', before: 'enroll.real', after: 'enroll.sign', why: 'they hear the hard parts before they sign' },
  { id: 'bills-question-before-comparison', before: 'debts.review', after: 'debts.review', why: 'the bills question sits just before the comparison inside this step' },
  { id: 'budget-before-plan', before: 'budget.bsum', after: 'program.offer', why: 'the deposit is sized to what is left each month' },
];

/* Facts a step may release to a live agent (Liv's prompt, the ChatGPT agent). One list, so both read the same thing. Anything not listed is not released.
   Sensitive keys are never released and never sent to a model. */
export const releasesFor = (stepPath) => (flat().find((x) => x.path === stepPath) || {}).releases || [];

/* Moments that only exist on some surfaces. The core names them so every surface agrees what they mean; each surface renders them its own way. */
export const HOST_STEPS = [
  { id: 'connect', label: 'Approve what the host shares', surface: 'host', note: 'the person approves what a host assistant (for example ChatGPT) may see' },
  { id: 'pitch', label: 'Opening from the host', surface: 'host', note: 'the host assistant opens the offer; maps to start.debt' },
  { id: 'not-now', label: 'Not now', surface: 'host', note: 'the person declines for now; nothing is sent' },
  { id: 'think', label: 'Let me think about it', surface: 'host', note: 'pause with a way back' },
  { id: 'person', label: 'Talk to a person', surface: 'all', note: 'always available; honoured at once' },
  { id: 'loan-look', label: 'Loan look', surface: 'host', note: 'a loan-first entry; maps to the comparison and the loan-down-the-road block' },
  { id: 'partner', label: 'Partner path', surface: 'all', note: 'secondary option under the comparison; placeholder partner' },
  { id: 'state-stop', label: 'State stop', surface: 'all', note: 'flow ends with a clear message when the service is not available in their state' },
];
export const INTERRUPTS = ['continue', 'pause', 'talk to a person', 'show my debts', 'restart'];
export const AFTER_ENROLL = [
  { id: 'late-pay', meaning: 'payday', note: 'move money from savings, or shift one deposit up to two business days (prototype assumption)' },
  { id: 'settlement-offer', meaning: 'settlement', note: 'explain only; approval by Face ID or the surface equivalent' },
  { id: 'legal-letter', meaning: 'legal', note: 'a collection or legal letter: tell the specialist the same day' },
  { id: 'halfway', meaning: 'milestone', note: 'a halfway moment in the program' },
];

export const flat = () => STAGES.flatMap((s) => s.steps.map((x) => ({ ...x, stage: s.id, path: s.id + '.' + x.id })));
export const sensitiveKeys = () => [...new Set(flat().flatMap((x) => x.sensitive || []))];
export const isSensitive = (key) => sensitiveKeys().includes(key);
/* The shape dex.js uses today (stage -> [id, label] pairs), for the parity check and for the later switch. */
export const asDexStages = () => STAGES.map((s) => ({ id: s.id, label: s.label, goal: s.goal, subs: s.steps.map((x) => [x.id, x.label]) }));
