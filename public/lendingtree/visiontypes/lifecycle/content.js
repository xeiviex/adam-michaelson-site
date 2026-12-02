/* Visiontype A: every word and every step definition lives here, so the wording is easy to edit.
   The engine (app.js) reads these and never hard-codes copy. Sample data comes from ../shared/data.js. */
import { PERSON, BANKS, HELOC_OFFERS, HELOC_ESTIMATE, AUTO_QUOTES, AUTO_CURRENT, POLICIES, LOANS, money } from '../shared/data.js';

const day = (n, opts) => new Date(Date.now() + n * 86400000).toLocaleDateString('en-US', opts || { month: 'short', day: 'numeric' });
const chase = BANKS.find((b) => b.primary);
const acct = (b) => `${b.bank} ${b.name} ••${b.last4}`;
const home = POLICIES.find((p) => p.id === 'home');
const mortgage = LOANS.find((l) => l.id === 'mortgage');

/* ---------- prototype chrome (outside the product) ---------- */
export const PROTO = {
  back: 'Back to the slides',
  label: 'LendingTree full lifecycle',
  note: 'Prototype controls. Not part of the product.',
  fiction: 'Every person, offer and quote here is fictional.',
  paths: { loan: 'Loan', insurance: 'Insurance' },
  jumps: { shop: 'Shopping', home: 'Home base', servicing: 'Servicing' },
  restart: 'Start over',
  afterClose: {
    title: 'That is the purchase, start to finish.',
    body: 'Next comes the part most marketplaces skip: what happens after the close.',
    primary: 'Jump ahead to servicing', secondary: 'Restart', countdown: 'Jumping ahead to servicing in',
  },
  theEnd: {
    title: 'That is the whole lifecycle.',
    body: 'From first question to renewal, all on LendingTree’s own website and app.',
    primary: 'Restart', other: { loan: 'Play the insurance path', insurance: 'Play the loan path' }, self: 'Play with it yourself',
  },
  skips: { servicing: 'Three months later', engagement: 'Six months in' },
};

/* ---------- product shell ---------- */
export const SHELL = {
  tabs: [{ id: 'guide', label: 'Guide' }, { id: 'loans', label: 'Loans' }, { id: 'insurance', label: 'Insurance' }],
  guideName: 'LendingTree guide', signIn: 'Sign in',
  /* the small label on a notification, by tone */
  pop: { good: 'Good news', alert: 'Needs your attention', info: 'From your guide' },
  /* asked in the chat once the path is under way, when someone brings up the other kind of product */
  switchAsk: {
    insurance: { q: 'Would you like to switch to insurance? We would start that one from the top.', yes: 'Switch to insurance', no: 'Keep going with my loan' },
    loan: { q: 'Would you like to switch to a loan? We would start that one from the top.', yes: 'Switch to a loan', no: 'Keep going with my insurance' },
    both: 'I want to do both',
    bothReply: 'OK. Let’s keep going on this track, and we can do the other one separately.',
    keepReply: 'OK. Carrying on where we were.',
  },
  /* a question at any point, answered by the guide */
  ask: { placeholder: 'Ask a question', short: 'Ask', label: 'Ask the LendingTree guide a question', send: 'Send', hide: 'Hide the answer', thinking: 'LendingTree guide is thinking', back: 'Pick up where you left off' },
  /* a calm stopping point when someone wants to think it over */
  rest: {
    title: 'Saved for later',
    shop: 'Nothing has been submitted, and nothing here touched your credit.',
    app: (name) => `Your application with ${name} is saved as it stands. Nothing is final until you sign.`,
    resume: 'Pick up where I left off',
    back: 'Welcome back. Here is where we left off.',
    home: 'No rush. I have set that aside, and nothing has changed.', homeResume: 'Pick it back up',
  },
};

/* ---------- the path: the steps from a goal to money in hand, or to being covered. Shown until servicing begins. ---------- */
/* Each stage covers the journey's steps from..to: 0 sign-up, 1 their details, 2 soft credit check, 3 compare,
   4 choose, 5 the lender's or carrier's checklist and the signature, 6 signed. */
export const PATHNAV = {
  step: (i, n) => `Step ${i} of ${n}`, open: 'Your path', close: 'Close',
  loan: {
    title: 'Your path to funding',
    stages: [
      { t: 'Application', d: 'A few details, then a soft credit check', from: 0, to: 2, subs: ['Create your account', 'Your home', 'Soft credit check'] },
      { t: 'Offers', d: 'Real offers, side by side', from: 3, to: 4, subs: ['Compare', 'Choose'] },
      { t: 'Closing', d: 'Finish with your lender, then sign', from: 5, to: 5 },
      { t: 'Funding', d: 'Your money is on the way', from: 6, to: 6 },
    ],
  },
  insurance: {
    title: 'Your path to coverage',
    stages: [
      { t: 'About you', d: 'A few details, then a soft credit check', from: 0, to: 2, subs: ['Create your account', 'You and your car', 'Soft credit check'] },
      { t: 'Quotes', d: 'Real quotes, next to what you pay now', from: 3, to: 3 },
      { t: 'Your choice', d: 'Pick the policy that fits you', from: 4, to: 4 },
      { t: 'Final setup', d: 'Switch over, pick a start date and sign', from: 5, to: 5 },
      { t: 'Covered', d: 'Your new policy is in place', from: 6, to: 6 },
    ],
  },
};

/* Sign-up and the soft credit check are the same on both paths, apart from what the check is used for. */
const SIGNUP = {
  id: 'signup', title: 'Create your account', sub: 'This saves your application and your offers, and tells us how to reach you.',
  fields: [
    { id: 'name', label: 'Full name', value: `${PERSON.first} ${PERSON.last}` },
    { id: 'email', label: 'Email', value: 'alex.rivera@example.com', mode: 'email' },
    { id: 'phone', label: 'Mobile phone', value: '(630) 555-0142', mode: 'tel' },
  ],
  agree: 'I agree to LendingTree’s Terms of Use and Privacy Policy, and to LendingTree contacting me about this request by call, text or email.',
  promise: 'Only LendingTree will reach out. No one else. Your details go to a lender or carrier only when you choose one.',
  cta: 'Create my account', working: 'Creating your account…', done: 'Account created',
};
const CREDIT_FIELDS = [
  { id: 'dob', label: 'Date of birth', value: '04/12/1987', mode: 'numeric' },
  { id: 'ssn', label: 'Social Security number', value: '123456789', mode: 'numeric', secret: true },
];

/* ---------- what the live agent is told about the screen (sent with a question, never shown) ---------- */
export const NOW = {
  landing: { stage: 'landing', step: 'The opening screen asks "What are you trying to do?". Next: say what they want in the field, or pick a suggestion.' },
  opening: { stage: 'questions', step: 'The guide is introducing what it can do. The visitor has not signed up and nothing is known about them yet. Next: a few quick questions.' },
  ready: { stage: 'options', step: 'The guide said there are options and what happens next: an application, shopping it around, offers, then help choosing, all before anyone reaches out. Next: create an account.' },
  signup: (f) => ({ stage: 'sign up', step: `A "${f.title}" form asks for name, email and mobile phone, with a box to accept the terms. Only LendingTree will contact them, no one else. Next: fill it in, tick the box and press "${f.cta}".` }),
  details: (f) => ({ stage: 'your details', step: `A "${f.title}" form asks for ${f.fields.map((x) => x.label.toLowerCase()).join(' and ')}. Next: fill it in and press "${f.cta}".` }),
  credit: (f) => ({ stage: 'credit check', step: `A soft credit check form asks for date of birth and Social Security number, with a box to authorize a soft inquiry that does not affect their credit score. Offers come only after it. Next: fill it in, tick the box and press "${f.cta}".` }),
  qualify: (q, i, n) => ({ stage: 'questions', step: `Question ${i} of ${n}: "${q.q}" Choices: ${q.options.join('; ')}. Next: pick one of the choices.` }),
  onfile: (o) => ({ stage: 'details on file', step: `A card titled "${o.title}" shows the application, filled in from their answers and a records lookup. Next: press "${o.ok}", or "${o.edit}".` }),
  checking: { stage: 'gathering offers', step: 'LendingTree is checking with providers. Next: the offers appear in a moment.' },
  offers: (names, rec, think) => ({ stage: 'offers', step: `Comparing ${names.join(', ')}, with a chart. The guide recommends ${rec}. Next: press "Choose" on one, open its details, or press "${think}".` }),
  watch: { stage: 'thinking it over', step: 'They want to think about it, and the guide asked whether to keep watching for a better deal. Next: answer yes or no, then come back to the offers whenever they like.' },
  rested: (resume) => ({ stage: 'paused', step: `They paused. Everything is saved and nothing is submitted. Next: press "${resume}" when they are ready.` }),
  picked: (name) => ({ stage: 'application', step: `They chose ${name}. Next: a short application that LendingTree mostly fills in.` }),
  app: (title, s, i, n) => ({ stage: 'application', step: `"${title}", step ${i} of ${n}: ${s.title}. Next: ${s.cta ? `press "${s.cta}"` : s.questions ? 'answer the question on the card' : 'this step finishes by itself'}.` }),
  sign: (sub, cta) => ({ stage: 'signing', step: `The plain-English agreement for the ${sub} is on screen. Nothing is final yet. Next: type their full name and press "${cta}".` }),
  done: (d) => ({ stage: 'closed', step: `It is signed. The confirmation reads "${d.title}". Next: press "${d.cta}".` }),
  tour: (title) => ({ stage: 'home base', step: `The "${title}" home base shows everything they hold, including the new one. Next: tap anything to look closer. Servicing comes next.` }),
  nudge: (stage, gist, yes, no) => ({ stage, step: `On the home base, the guide suggests ${gist}. Next: press "${yes}" or "${no}".` }),
  flow: (title) => ({ stage: 'servicing', sheet: true, step: `The "${title}" panel is open on the home base. Next: finish it with the button at the bottom, or close it.` }),
  between: (title) => ({ stage: 'home base', step: `The "${title}" home base. Next: the guide will bring up the next thing worth doing in a moment.` }),
  renewalQ: (q) => ({ stage: 'renewal', step: `The guide asked "${q.q}" Choices: ${q.options.join('; ')}. Next: pick one.` }),
  end: { stage: 'the end', step: 'The whole lifecycle has been shown. Next: look around the home base, or start again.' },
  elsewhere: (tab) => ` Right now they are looking at the ${tab} tab instead.`,
  panel: (title) => ` They also have the "${title}" panel open.`,
};

export const LANDING = {
  hello: 'Welcome to LendingTree.',
  q: 'What are you trying to do?',
  sub: 'Say it in your own words. I will take it from there.',
  placeholder: 'I want to…',
  choices: [
    { label: 'Pay for a home project', path: 'loan', text: 'I want to pay for a home project: a deck in my back yard' },
    { label: 'Review my coverage', path: 'insurance', text: 'I want to review my car insurance coverage' },
    { label: 'Something else', focus: true },
  ],
  typed: { loan: 'I want to build a deck in my back yard', insurance: 'I’m not happy with Progressive' },
  insuranceWords: /insur|progressive|geico|policy|premium|car |auto|coverage|deductible/i,
};

/* ---------- the two paths ---------- */
export const PATHS = {
  loan: {
    homeView: 'loans',
    offers: HELOC_OFFERS, recommend: 'figure',
    opening: [
      'A deck is a great project.',
      'If you own your home, a home equity line is often the lowest-cost way to pay for one. A few quick questions and I can tell you what is possible. No sign-up yet.',
    ],
    /* the opening when someone switches here by asking, rather than from the first screen */
    switched: [
      'Happy to. Let us look at paying for that backyard deck.',
      'If you own your home, a home equity line is often the lowest-cost way to do it. A few quick questions and I can tell you what is possible.',
    ],
    qualify: [
      { id: 'amount', q: 'Roughly what do you expect the deck to cost?', options: ['Under $25,000', `About ${money(HELOC_ESTIMATE.deckBudget)}`, '$60,000 or more', 'Not sure yet'], auto: 1 },
      { id: 'credit', q: 'What do you think your credit score is?', sub: 'A guess is fine. Nothing is checked yet.', options: ['Excellent, 740 or higher', 'Good, 670 to 739', 'Fair, 580 to 669', 'Not sure'], auto: 1 },
      { id: 'income', q: 'What is your estimated annual income?', sub: 'Your household, before taxes.', options: ['Under $75,000', '$75,000 to $150,000', 'More than $150,000'], auto: 1 },
      { id: 'priority', q: 'What matters most to you?', options: ['The lowest rate', 'Getting funds quickly', 'No closing costs'], auto: 1 },
    ],
    ready: [
      'We have some options for you!',
      'Let’s put together an application and shop this around, get you some offers, and then we’ll help you choose, all before anyone reaches out. You are in the driver’s seat.',
    ],
    signup: { ...SIGNUP, after: `Nice to meet you, ${PERSON.first}. Now your application. It is short.` },
    about: {
      id: 'about', title: 'Your home', sub: 'I will look up the rest in public records, so there is nothing else to type.',
      fields: [{ id: 'address', label: 'Home address', value: PERSON.address }],
      cta: 'Look up my home', working: 'Looking up public records…', done: 'Found your home',
    },
    onfile: {
      intro: 'I found your home, and filled in the rest from what you told me.',
      title: 'Your application',
      rows: (a) => [['Name', `${PERSON.first} ${PERSON.last}`], ['Home', PERSON.address], ['Estimated value', money(PERSON.homeValue)], ['Borrowing for', `A deck, ${String(a.amount || 'amount to be decided').toLowerCase()}`], ['Household income', `${a.income || 'Not given'} (your estimate)`], ['Credit score', `${String(a.credit || 'Not sure').split(',')[0]} (your estimate)`]],
      ok: 'Looks right', edit: 'Update something',
    },
    credit: {
      id: 'credit', intro: 'One last step before your offers: a soft credit check. It does not affect your score.',
      title: 'Soft credit check', sub: 'This confirms your score and what you owe on your home, so the offers you see are real ones and not estimates.',
      fields: CREDIT_FIELDS,
      agree: 'I authorize LendingTree to obtain my credit report through a soft inquiry and to use it to match me with lenders. This will not affect my credit score. A lender makes a hard inquiry only if I choose an offer and apply.',
      promise: 'Encrypted, and seen by a lender only when you choose one.',
      cta: 'Check my credit', working: 'Checking your credit…', done: 'Soft check complete. Your score is not affected',
      result: (a) => `Your score is ${PERSON.creditScore}${/^Excellent/.test(a.credit || '') ? ', just as you thought' : ', better than you guessed'}. I can also see your mortgage, so I know your equity: you could borrow up to about ${money(HELOC_ESTIMATE.max)}. Let me shop this around.`,
    },
    checking: { text: 'Checking with lenders. This does not affect your credit.', names: ['Figure', 'Rocket Mortgage', 'Bank of America', 'and 9 more'] },
    offersIntro: (n) => `${n} lenders came back with a line that covers your deck. Here is how they compare.`,
    chart: { title: 'Rate and time to funding', x: 'Days until funds arrive', y: 'APR', hint: 'Lower and further left is better' },
    advisor: 'You said speed matters. Figure funds in 5 days with no closing costs. Rocket is a quarter point lower, about $9 a month on $42,000, but takes three weeks. I would go with Figure.',
    choose: 'Choose', details: 'Details', think: 'I want to think about it',
    offerDetails: (o) => [['Credit limit', money(o.limit)], ['Draw period', o.draw], ['Funding', o.fund], ['Costs', o.fee], ['Rate type', 'Variable, with an option to lock']],
    picked: (o) => `Good choice. I will get this finished with ${o.lender}. Most of it I can do for you.`,
    app: {
      title: (o) => `Finish your application with ${o.lender}`,
      steps: [
        { id: 'bank', title: 'Share bank statements', bodyFor: (o) => `${o.lender} needs two months of statements. Connect your bank and I will share them for you. No downloading or uploading.`, cta: `Connect ${chase.bank}`, working: `Connecting to ${chase.bank}…`, done: 'Two months of statements shared' },
        { id: 'income', title: 'Verify your income', body: 'I can confirm it directly with your employer’s payroll. No pay stubs to find.', cta: 'Verify with payroll', working: 'Checking with payroll…', done: `${money(PERSON.income)} a year, verified` },
        { id: 'property', title: 'Confirm your property', body: 'Pulling public records, an automated valuation and a title check.', working: 'Looking up your property…', done: `Valued at ${money(PERSON.homeValue)}, clear title` },
        { id: 'questions', title: 'Two last questions', questions: [{ q: 'Is this your primary home?', options: ['Yes', 'No'], auto: 0 }, { q: 'How much would you like to draw at closing?', options: ['$25,000', money(HELOC_ESTIMATE.deckBudget), 'The full line'], auto: 1 }], done: (a) => `Primary home: ${a[0]}. First draw: ${a[1]}` },
        { id: 'stips', title: 'Final items', body: `The lender asks for proof of homeowners insurance and a photo ID. I can request the proof from ${home.carrier}, and confirm your identity from the credit check.`, cta: 'Send both', working: 'Sending…', done: 'Insurance and ID sent' },
      ],
      finished: (o) => `${o.lender} has approved everything. All that is left is your signature.`,
    },
    sign: {
      title: 'Your agreement, in plain English',
      sub: (o) => `${o.lender} home equity line`,
      terms: (o) => [
        ['What you get', `A credit line of ${money(o.limit)}. You draw only what you need, starting with ${money(HELOC_ESTIMATE.deckBudget)}.`],
        ['What it costs', `${o.apr.toFixed(2)}% APR, variable. On ${money(HELOC_ESTIMATE.deckBudget)} that is about ${money(Math.round(386 * o.apr / 7.9))} a month.`],
        ['Fees', `${o.fee}. No penalty for paying it off early.`],
        ['What secures it', `Your home at ${PERSON.address.split(',')[0]}. You have three business days to change your mind.`],
      ],
      fullLabel: 'Read the full agreement', full: 'The complete 14-page agreement would open here, with each section linked to the plain-English summary above.',
      nameLabel: 'Type your full name to sign', cta: 'Sign and finish',
    },
    done: {
      title: 'Your line is open',
      body: (o) => `${money(HELOC_ESTIMATE.deckBudget)} is on its way from ${o.lender} to your ${acct(chase)}. It should arrive by ${day(parseFund(o.fund), { weekday: 'long', month: 'short', day: 'numeric' })}.`,
      facts: (o) => [['Line', money(o.limit)], ['First draw', money(HELOC_ESTIMATE.deckBudget)], ['Rate', `${o.apr.toFixed(2)}% APR`]],
      cta: 'See all your loans',
    },
    watch: {
      say: 'Take all the time you need. These three offers are saved, and nothing here touched your credit.',
      ask: 'Want me to keep watching for a better deal while you decide?',
      yes: 'Yes, keep watching', no: 'No thanks',
      card: { on: 'Watching home equity rates for you', onSub: (o) => `I will let you know the moment something beats ${o.lender} at ${o.apr.toFixed(2)}%.`, off: 'Your offers are saved', offSub: 'They are good for 30 days. Come back whenever you are ready.', back: 'See the offers again' },
    },
    tour: 'Your new line sits alongside everything else you owe. Tap any loan to see more.',
    servicing: [
      { kind: 'transfer', text: `Heads up: your ${mortgage.lender} payment of ${money(mortgage.payment)} comes out of Fifth Third Joint Checking in 3 days, and that account has ${money(1885.4, 2)}. Want to move money over from savings?`, yes: 'Move money', no: 'Not now', gist: `moving ${money(1000)} from savings into Fifth Third Joint Checking so the ${mortgage.lender} mortgage payment clears in 3 days`, from: 'ally', to: 'fifththird', amount: 1000, why: `${mortgage.lender} payment on the 1st` },
      { kind: 'payoff', text: 'Twelve on-time payments in a row on your auto loan. Nicely done. A little extra each month would finish it sooner and save you interest. Want to see the numbers?', yes: 'Show me', no: 'Not now', gist: 'paying a little extra each month on the auto loan to finish it sooner and save interest', loan: 'auto', extra: 100 },
    ],
    renewal: {
      nudge: `I ran a quick check on your loans. ${mortgage.lender} has a home equity special for existing customers, and with your mortgage in good standing and your home now worth about $655,000, you could get up to $75,000. That is enough to redo a bathroom.`,
      shop: 'Shop it around', direct: 'Start with Rocket', no: 'Not now', directId: 'rocket',
      gist: `a home equity special from ${mortgage.lender} for existing customers, up to $75,000, enough to redo a bathroom`,
      opening: 'Happy to. I already know your home, your income and the line you have with Figure, so this will be quick.',
      question: { q: 'How much are you thinking for the bathroom?', options: ['About $25,000', 'About $40,000', 'The full $75,000'], auto: 0 },
      offersIntro: 'Three lenders, including the Rocket special. None of them needs anything new from you.',
      chart: { title: 'Rate and time to funding', x: 'Days until funds arrive', y: 'APR', hint: 'Lower and further left is better' },
      advisor: 'Rocket’s special is the lowest rate here and waives the origination fee because they hold your mortgage. Figure could simply raise your current line, which is the least paperwork.',
      offers: [
        { id: 'rocket', lender: 'Rocket Mortgage', apr: 7.15, limit: 75000, draw: '10-year draw', fund: 'Funds in 10 days', fee: '$0 origination for existing customers', tag: 'Existing customer special' },
        { id: 'figure', lender: 'Figure', apr: 7.6, limit: 60000, draw: '5-year draw', fund: 'Funds in 5 days', fee: '$0 closing costs', tag: 'Adds to your current line' },
        { id: 'bofa', lender: 'Bank of America', apr: 7.95, limit: 75000, draw: '10-year draw', fund: 'Funds in 4 weeks', fee: '$0 closing costs', tag: 'Longest draw period' },
      ],
      recommend: 'rocket',
      app: {
        title: (o) => `A short application with ${o.lender}`,
        steps: [
          { id: 'reuse', title: 'Reuse what is on file', body: 'Income, bank statements and property records from your first application are still current.', working: 'Refreshing your details…', done: 'Income, statements and property confirmed' },
          { id: 'stips', title: 'Final items', body: 'Your homeowners policy and ID carry over. One tap sends them.', cta: 'Send both', working: 'Sending…', done: 'Insurance and ID sent' },
        ],
        finished: (o) => `${o.lender} is ready. One signature and it is done.`,
      },
      signTerms: (o) => [
        ['What you get', `A credit line of ${money(o.limit)} for your bathroom project.`],
        ['What it costs', `${o.apr.toFixed(2)}% APR, variable. ${o.fee}.`],
        ['What secures it', 'Your home, the same as your current line. You have three business days to change your mind.'],
      ],
      done: { title: 'Your new line is open', body: (o) => `${o.lender} approved a ${money(o.limit)} line. Draw from it whenever the bathroom work starts.`, cta: 'See all your loans' },
      newLoan: (o) => ({ id: 'heloc2', type: 'Home equity line', lender: o.lender, balance: 0, limit: o.limit, rate: o.apr, payment: 0, due: 'after your first draw', isNew: true }),
    },
  },

  insurance: {
    homeView: 'insurance',
    offers: AUTO_QUOTES, recommend: 'geico',
    opening: [
      'Sorry to hear that. Let us see if someone can do better.',
      'A few quick questions and I can tell you what is possible. No sign-up yet.',
    ],
    switched: [
      'Happy to. Let us see if someone can do better on your car insurance.',
      'A few quick questions and I can tell you what is possible.',
    ],
    qualify: [
      { id: 'why', q: 'What is bothering you most?', options: ['The price keeps climbing', 'Slow service', 'The coverage does not fit', 'All of it'], auto: 0 },
      { id: 'credit', q: 'What do you think your credit score is?', sub: 'Most insurers use it to set a price. A guess is fine, and nothing is checked yet.', options: ['Excellent, 740 or higher', 'Good, 670 to 739', 'Fair, 580 to 669', 'Not sure'], auto: 1 },
      { id: 'record', q: 'How is your driving record?', options: ['Clean', 'One ticket or accident', 'More than one'], auto: 0 },
      { id: 'deductible', q: 'What deductible feels comfortable?', options: ['$250', '$500', '$1,000', 'Show me a mix'], auto: 1 },
    ],
    ready: [
      'We have some options for you!',
      'Let’s put together your details and shop this around, get you some quotes, and then we’ll help you choose, all before anyone reaches out. You are in the driver’s seat.',
    ],
    signup: { ...SIGNUP, after: `Nice to meet you, ${PERSON.first}. Now a couple of details. It is short.` },
    about: {
      id: 'about', title: 'You and your car', sub: 'I will look up your vehicle and the coverage you have today, so there is nothing else to type.',
      fields: [{ id: 'address', label: 'Home address', value: PERSON.address }, { id: 'vehicle', label: 'Vehicle', value: PERSON.vehicle }],
      cta: 'Find my current policy', working: 'Looking up your vehicle and coverage…', done: 'Found your vehicle and current policy',
    },
    onfile: {
      intro: `I found your vehicle and your ${AUTO_CURRENT.carrier} policy, so there is nothing else to type.`,
      title: 'Your details',
      rows: [['Driver', `${PERSON.first} ${PERSON.last}`], ['Vehicle', PERSON.vehicle], ['Garaged at', PERSON.address], ['Current policy', `${AUTO_CURRENT.carrier}, ${money(AUTO_CURRENT.premium)} a year`], ['Liability', AUTO_CURRENT.liability], ['Deductible', money(AUTO_CURRENT.deductible)]],
      ok: 'Looks right', edit: 'Update something',
    },
    credit: {
      id: 'credit', intro: 'One last step before your quotes: a soft credit check. It does not affect your score.',
      title: 'Soft credit check', sub: 'Most carriers price a policy partly on credit, so this makes the quotes you see real ones and not estimates.',
      fields: CREDIT_FIELDS,
      agree: 'I authorize LendingTree to obtain my credit-based insurance score through a soft inquiry and to use it to gather quotes from carriers. This will not affect my credit score.',
      promise: 'Encrypted, and seen by a carrier only when you choose one.',
      cta: 'Check my credit', working: 'Checking your credit…', done: 'Soft check complete. Your score is not affected',
      result: () => 'Your credit is strong, which earns you the better price tier with most carriers. Let me shop this around.',
    },
    checking: { text: 'Gathering quotes from carriers. This does not affect your credit.', names: ['GEICO', 'State Farm', 'Liberty Mutual', 'and 14 more'] },
    offersIntro: (n) => `${n} carriers beat what you pay today. Here they are next to your ${AUTO_CURRENT.carrier} policy.`,
    chart: { title: 'Yearly premium, next to what you pay now', today: 'Today' },
    advisor: `GEICO matches your current liability limits, halves your deductible and saves ${money(AUTO_CURRENT.premium - AUTO_QUOTES[0].premium)} a year. State Farm costs a bit more but raises your liability protection and bundles with your home policy.`,
    choose: 'Choose', details: 'Details', think: 'I want to think about it',
    offerDetails: (q) => [['Liability', q.liability], ['Collision deductible', money(q.deductible)], ['Comprehensive deductible', money(q.deductible)], ['Roadside and rental', 'Included'], ['Paid monthly', `${money(Math.round(q.premium / 12))} a month`]],
    picked: (q) => `Good choice. I will set this up with ${q.carrier} and handle the switch from ${AUTO_CURRENT.carrier}.`,
    app: {
      title: (q) => `Finish your policy with ${q.carrier}`,
      steps: [
        { id: 'mvr', title: 'Check your driving record', body: 'With your OK, I will pull your record from the state so the price is final, not an estimate.', cta: 'Check my record', working: 'Requesting your record…', done: 'Clean record, no violations in five years' },
        { id: 'import', title: 'Bring over your current policy', body: `I will import your coverage, vehicle and VIN from ${AUTO_CURRENT.carrier} so nothing gets missed.`, cta: `Import from ${AUTO_CURRENT.carrier}`, working: `Connecting to ${AUTO_CURRENT.carrier}…`, done: 'Coverage, vehicle and VIN imported' },
        { id: 'questions', title: 'Two last questions', questions: [{ q: 'About how many miles do you drive in a year?', options: ['Under 8,000', '8,000 to 12,000', 'More than 12,000'], auto: 1 }, { q: 'Who else drives the Highlander?', options: ['Just me', 'My partner too'], auto: 0 }], done: (a) => `${a[0]} miles a year. Drivers: ${a[1].toLowerCase()}` },
        { id: 'start', title: 'Pick a start date', body: `I suggest ${day(6)}. I will cancel ${AUTO_CURRENT.carrier} the same day so there is no gap, and request your refund for the unused months.`, cta: `Start on ${day(6)}`, working: 'Scheduling the switch…', done: `Starts ${day(6)}. ${AUTO_CURRENT.carrier} cancels the same day` },
        { id: 'pay', title: 'Choose how to pay', questions: [{ q: 'How would you like to pay?', options: ['Monthly', 'Once a year, save 5%'], auto: 0 }], done: (a) => `${a[0]}, from your bank account` },
      ],
      finished: (q) => `${q.carrier} has confirmed your final price. All that is left is your signature.`,
    },
    sign: {
      title: 'Your policy, in plain English',
      sub: (q) => `${q.carrier} auto policy`,
      terms: (q) => [
        ['What is covered', `Your ${PERSON.vehicle}, and you as the driver, anywhere in the US and Canada.`],
        ['If you cause an accident', `Up to ${q.liability.split('/').map((n) => '$' + n + ',000').join(' / ')} for injuries and damage to others.`],
        ['If your car is damaged', `You pay the first ${money(q.deductible)}. ${q.carrier} pays the rest.`],
        ['What it costs', `${money(q.premium)} a year, or ${money(Math.round(q.premium / 12))} a month. Cancel any time.`],
      ],
      fullLabel: 'Read the full policy', full: 'The complete policy document would open here, with each section linked to the plain-English summary above.',
      nameLabel: 'Type your full name to sign', cta: 'Sign and start my policy',
    },
    done: {
      title: 'You are covered',
      body: (q) => `Your ${q.carrier} policy takes effect on ${day(6, { weekday: 'long', month: 'short', day: 'numeric' })}. ${AUTO_CURRENT.carrier} is cancelled the same day, and your ID card is ready now.`,
      facts: (q) => [['Premium', `${money(q.premium)} a year`], ['You save', `${money(AUTO_CURRENT.premium - q.premium)} a year`], ['Deductible', money(q.deductible)]],
      cta: 'See all your insurance',
    },
    watch: {
      say: 'Take all the time you need. These three quotes are saved, and nothing here touched your credit.',
      ask: `Your ${AUTO_CURRENT.carrier} policy renews on Mar 14. Want me to keep watching for a better price until then?`,
      yes: 'Yes, keep watching', no: 'No thanks',
      card: { on: 'Watching auto rates for you', onSub: (q) => `I will let you know if anything beats ${q.carrier} at ${money(q.premium)} before your renewal.`, off: 'Your quotes are saved', offSub: 'They are good for 30 days. Come back whenever you are ready.', back: 'See the quotes again' },
    },
    tour: 'Your new policy sits alongside everything else that protects you. Tap any policy to see more.',
    servicing: [
      { kind: 'transfer', text: `Heads up: your ${home.carrier} homeowners premium of ${money(home.premium)} comes out of Fifth Third Joint Checking in 4 days, and that account has ${money(1885.4, 2)}. Want to move money over from savings?`, yes: 'Move money', no: 'Not now', gist: `moving ${money(500)} from savings into Fifth Third Joint Checking so the ${home.carrier} homeowners premium clears in 4 days`, from: 'ally', to: 'fifththird', amount: 500, why: `${home.carrier} premium on ${home.renews}` },
      { kind: 'claim', text: (p) => `Sorry about that fender-bender. I hope everyone is okay. I can start the claim with ${p.carrier} now. I already have your policy and your car, so it takes about two minutes.`, yes: 'Start my claim', no: 'Not now', gist: 'starting an auto claim for a fender-bender, which takes about two minutes', policy: 'auto' },
    ],
    renewal: {
      nudge: (p) => `I ran a quick check on your policies. Your ${home.carrier} homeowners renews on ${home.renews} at ${money(home.premium)}. ${p.carrier} will cover the house for ${money(1608)} if you bundle it with your auto policy. Same coverage, ${money(home.premium - 1608)} less a year.`,
      shop: 'Shop it around', direct: (p) => `Start with ${p.carrier}`, no: 'Not now',
      gist: `bundling the homeowners policy with the auto carrier for ${money(1608)} a year instead of renewing with ${home.carrier} at ${money(home.premium)}`,
      watchAsk: `Your ${home.carrier} policy renews on ${home.renews}. Want me to keep watching for a better price until then?`,
      opening: 'Happy to. I already know the house and the coverage you carry, so this will be quick.',
      question: { q: 'Keep the same $1,000 home deductible?', options: ['Yes, keep it', 'Show me $2,500 too'], auto: 0 },
      offersIntro: `Three carriers, next to your ${home.carrier} renewal. None of them needs anything new from you.`,
      chart: { title: 'Yearly premium, next to your renewal price', today: 'Renewal' },
      advisor: (p) => `Bundling with ${p.carrier} is the clear winner: same coverage and the lowest price, with one bill for home and auto.`,
      current: { carrier: home.carrier, icon: home.icon, premium: home.premium, deductible: 1000, liability: '$300,000' },
      offers: (p) => [
        { id: 'bundle', carrier: p.carrier, icon: p.icon, premium: 1608, deductible: 1000, liability: '$300,000', tag: 'Bundle with your auto policy' },
        { id: 'travelers', carrier: 'Travelers', icon: 'travelers', premium: 1742, deductible: 1000, liability: '$500,000', tag: 'Most liability cover' },
        { id: 'nationwide', carrier: 'Nationwide', icon: 'nationwide', premium: 1795, deductible: 500, liability: '$300,000', tag: 'Lowest deductible' },
      ].filter((q, i) => i === 0 || q.carrier !== p.carrier),
      recommend: 'bundle',
      offerDetails: (q) => [['Dwelling', '$640,000 replacement cost'], ['Personal liability', q.liability], ['Deductible', money(q.deductible)], ['Paid monthly', `${money(Math.round(q.premium / 12))} a month`]],
      app: {
        title: (q) => `A short application with ${q.carrier}`,
        steps: [
          { id: 'reuse', title: 'Reuse what is on file', body: 'Your home details, claims history and current coverage carry over.', working: 'Refreshing your details…', done: 'Home details and coverage confirmed' },
          { id: 'start', title: 'Line up the switch', body: `The new policy starts ${home.renews}, the day ${home.carrier} would renew. I will tell your mortgage servicer too.`, cta: `Start on ${home.renews}`, working: 'Scheduling…', done: `Starts ${home.renews}. ${mortgage.lender} notified` },
        ],
        finished: (q) => `${q.carrier} is ready. One signature and it is done.`,
      },
      signTerms: (q) => [
        ['What is covered', `Your home at ${PERSON.address.split(',')[0]}, your belongings and your liability.`],
        ['If something happens', `You pay the first ${money(q.deductible)} of a claim. ${q.carrier} pays the rest.`],
        ['What it costs', `${money(q.premium)} a year. Cancel any time.`],
      ],
      done: { title: 'Your home is covered', body: (q) => `${q.carrier} takes over on ${home.renews}. You save ${money(home.premium - q.premium)} a year, and there is nothing else to do.`, cta: 'See all your insurance' },
    },
  },
};

export function parseFund(s) { const m = /(\d+)\s*(day|week)/.exec(s) || [0, 7, 'day']; return Number(m[1]) * (m[2] === 'week' ? 7 : 1); }

/* ---------- home bases ---------- */
export const HOME = {
  loans: {
    title: 'Your loans', sub: (n, total, monthly) => `${n} loans, ${money(total)} owed. ${money(monthly)} a month.`,
    newTag: 'New',
    actions: { pay: 'Pay now', extra: 'Pay extra', details: 'Details' },
    accountsTitle: 'Your accounts', accountsSub: (total) => `${money(total, 2)} across your banks`,
    acctActions: { transfer: 'Transfer', activity: 'Recent activity' },
    connect: 'Connect another account', connectSub: 'Pick your bank. You sign in with them, and LendingTree only sees balances and transactions.', connectNone: 'Every bank in this sample is already connected.', connectSearch: 'Search for your bank', connectPopular: 'Popular', connectResults: 'Results', connectEmpty: 'No bank by that name in this sample. Try another.',
    /* More institutions for the search. Only names: each gets a sample checking account when connected. */
    bankCatalog: ['Ally Bank', 'American Express', 'Bank of America', 'Capital One', 'Charles Schwab', 'Chase', 'Chime', 'Citi', 'Citizens', 'Discover', 'Fidelity', 'Fifth Third Bank', 'Huntington', 'KeyBank', 'Navy Federal Credit Union', 'PNC', 'Regions', 'SoFi', 'TD Bank', 'Truist', 'U.S. Bank', 'USAA', 'Wells Fargo'],
    nothingDue: 'Nothing is due on this line yet.',
    move: 'Move money',
    moveOptions: [
      { id: 'pay', label: 'Make a loan payment', sub: 'Pay any loan from any account' },
      { id: 'transfer', label: 'Transfer between accounts', sub: 'Move money between your banks' },
      { id: 'bill', label: 'Pay a bill', sub: 'Utilities, cards and more' },
    ],
    banksToConnect: [{ bank: 'Capital One', name: '360 Checking', last4: '7714', balance: 3120.77 }, { bank: 'Schwab', name: 'Investor Checking', last4: '5530', balance: 9482.1 }, { bank: 'SoFi', name: 'Savings', last4: '0192', balance: 12050 }, { bank: 'Wells Fargo', name: 'Everyday Checking', last4: '8846', balance: 2214.36 }],
    bills: [['ComEd electric', 142.18], ['Nicor Gas', 86.4], ['Naperville water', 61.05]],
    activity: [['Payroll deposit', 4120.5], ['Whole Foods', -86.12], ['ComEd electric', -142.18], ['Transfer from savings', 500]],
  },
  insurance: {
    title: 'Your insurance', sub: (n, watching) => `${n} policies in one place. Watching ${watching} renewals for a better rate.`,
    newTag: 'New',
    actions: { card: 'ID card', coverage: 'Coverage', claim: 'File a claim', reshop: 'Re-shop' },
    watch: 'Watch for better rates', watchOn: 'I will check prices 45 days before renewal.', employer: 'Through your employer. Changes happen at open enrollment.',
    add: 'Add a policy',
    addWays: { title: 'Add a policy', sub: 'Three ways. Pick the easiest.', email: 'add@mail.lendingtree.example', quoted: [{ carrier: 'Progressive', icon: 'progressive', type: 'Motorcycle', premium: 46, per: 'month', renews: 'Jun 9', covers: '2019 Triumph Bonneville' }],
      uploaded: { carrier: 'Travelers', icon: 'travelers', type: 'Umbrella', premium: 34, per: 'month', renews: 'Aug 2', covers: '$1,000,000 liability' }, uploadedAlready: 'That policy is already here.' },
    nextTitle: 'Coming up',
    coverage: {
      Auto: [['Liability', (p) => p.liability || '100/300/100'], ['Collision', (p) => `${money(p.deductible || 500)} deductible`], ['Comprehensive', (p) => `${money(p.deductible || 500)} deductible`], ['Uninsured motorist', () => '100/300'], ['Roadside and rental', () => 'Included']],
      Homeowners: [['Dwelling', () => '$640,000'], ['Personal property', () => '$320,000'], ['Liability', () => '$300,000'], ['Deductible', () => '$1,000']],
      Life: [['Death benefit', () => '$750,000'], ['Term', () => '20 years, to 2046'], ['Beneficiary', () => 'Spouse']],
      Medical: [['Plan', () => 'Family PPO'], ['Deductible', () => '$3,000 family'], ['Out-of-pocket max', () => '$8,000']],
      'Vision and dental': [['Cleanings', () => 'Two a year, covered'], ['Eye exam', () => 'One a year, covered'], ['Annual max', () => '$2,000 per person']],
      Pet: [['Covers', () => 'Accidents and illness'], ['Reimbursement', () => '90%'], ['Deductible', () => '$250']],
      Motorcycle: [['Liability', () => '100/300/50'], ['Collision', () => '$500 deductible']],
      Umbrella: [['Extra liability', () => '$1,000,000'], ['Sits on top of', () => 'Your home and auto policies']],
    },
    reshopCarriers: [['GEICO', 'geico', 0.84], ['Travelers', 'travelers', 0.88], ['Nationwide', 'nationwide', 0.93]],
  },
};

/* ---------- servicing flows (shown in a sheet on the app, a dialog on the website) ---------- */
export const FLOWS = {
  transfer: { title: 'Move money', from: 'From', to: 'To', amount: 'Amount', chips: [500, 1000, 2000], cta: (n) => `Transfer ${money(n)}`, doneTitle: 'Transfer complete', done: (b, why) => `${b.bank} ${b.name} now has ${money(b.balance, 2)}${why ? `, enough for your ${why}` : ''}.`, close: 'Done' },
  payoff: {
    title: 'Pay it off sooner', sub: (l) => `${l.lender} ${l.type.toLowerCase()}, ${money(l.balance)} at ${l.rate}%`, pick: 'Extra each month', chips: [50, 100, 200],
    now: 'Today’s plan', next: 'With extra', saved: 'Interest saved', sooner: (m) => `${m} month${m === 1 ? '' : 's'} sooner`,
    cta: (n) => `Add ${money(n)} a month`, doneTitle: 'Extra payments are on', done: (n, d) => `${money(n)} extra goes toward principal each month, starting with your next payment. New payoff date: ${d}.`, close: 'Done',
  },
  pay: { title: 'Make a payment', from: 'Pay from', cta: (n) => `Pay ${money(n)}`, doneTitle: 'Payment scheduled', done: (l) => `Your ${l.lender} payment will post tomorrow.`, close: 'Done' },
  bill: { title: 'Pay a bill', cta: (n) => `Pay ${money(n, 2)}`, doneTitle: 'Bill paid', close: 'Done' },
  claim: {
    title: 'Start a claim', steps: ['What happened', 'When and where', 'Photos', 'Other driver'],
    what: { q: 'What happened?', options: ['Another car hit mine', 'I hit another car', 'My parked car was hit', 'Something else'], auto: 0 },
    when: { q: 'When and where?', date: 'Date', time: 'Time', place: 'Location', timeVal: '5:40 PM', placeVal: 'Ogden Ave and Washington St, Naperville', next: 'Continue' },
    photos: { q: 'Add a few photos', sub: 'They help the adjuster settle things faster. You can add more later.', tiles: ['Your car', 'Other car', 'The scene', 'Their plate'], next: 'Continue', autoTiles: [0, 1] },
    other: { q: 'The other driver', sub: 'Whatever you have is fine.', fields: [['name', 'Name', 'Jordan Lee'], ['plate', 'License plate', 'DR 48213'], ['insurer', 'Their insurer', 'Allstate']], next: 'Submit claim', none: 'No one else was involved' },
    done: {
      title: 'Your claim is filed', number: 'Claim number',
      steps: (c) => [['Today', `${c} has your claim and photos.`], ['Within one business day', 'An adjuster calls you to confirm the details.'], ['This week', 'Pick a repair shop near you. A rental car is covered while yours is in the shop.']],
      close: 'Done', note: 'I will keep the status here under your auto policy.',
    },
  },
};
