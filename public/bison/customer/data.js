/* Sample data for the customer portal prototype. Every company, person, lender and number here is made up. */

export const BUSINESS = {
  name: 'Red Mesa Well Services', legal: 'Red Mesa Well Services LLC', city: 'Midland, Texas',
  founded: 2014, employees: 46, owner: 'Dana Whitfield', first: 'Dana', initials: 'DW'
};
export const SITE = 'portal.bisonpayments.com';
export const PREQUAL = 5000000;
export const SMS = {
  from: 'Bison', time: 'Today 9:41 AM',
  text: 'Hi Dana, it’s Bison. Based on your payments history, Red Mesa Well Services is pre-qualified for up to $5,000,000 in financing. See your options in about three minutes:',
  linkTitle: 'Your financing options', linkSub: 'Red Mesa Well Services · pre-qualified'
};

/* What Bison already holds as the payments provider. Monthly invoiced, in $ thousands. */
export const INVOICING = {
  months: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
  invoiced: [610, 640, 590, 700, 720, 680, 750, 790, 760, 810, 840, 870],
  customers: 14, daysToPay: 47, growth: 22
};
/* The connected operating account. Daily closing balance for the last 90 days, in $ thousands. */
export const BANK = {
  name: 'First Basin Bank', account: 'Operating account', mask: '4471',
  balance: 388200, average: 412000, revenue: 870000, trend: 22,
  daily: (function () { const out = []; let v = 372; for (let i = 0; i < 90; i++) { v += Math.sin(i / 4.2) * 9 + Math.cos(i / 1.7) * 6 + (i % 14 === 0 ? 46 : -2.4); out.push(Math.round(Math.max(300, Math.min(520, v)))); } return out; })()
};

/* What the assistant reads off the seller's quote once the customer adds it. Nothing is known before that. */
export const QUOTE = { file: 'Quote 2291, Permian Iron & Supply.pdf' };
export const EQUIPMENT = { description: 'Two coiled tubing units', vendor: 'Permian Iron & Supply', price: 1240000, down: 124000 };
export const MIN_DEAL = 1000000;

export const PREFS = [
  { id: 'cost', label: 'Lowest total cost' }, { id: 'payment', label: 'Lowest monthly payment' },
  { id: 'speed', label: 'Fastest funding' }, { id: 'noguarantee', label: 'No personal guarantee' },
  { id: 'early', label: 'Freedom to pay off early' }
];

export const OFFERS = [
  { id: 'caprock', lender: 'Caprock Bank', kind: 'Equipment loan', min: 800000, max: 1250000, rate: 8.4, termStep: 0.15, terms: [48, 60, 72], feePct: 1.0, fundDays: 9,
    guarantee: true, early: 0.5, notes: ['First lien on the equipment', 'Personal guarantee from the owner', 'No fee to pay off early after month 12'] },
  { id: 'ironline', lender: 'Ironline Capital', kind: 'Equipment loan', min: 900000, max: 1500000, rate: 9.6, termStep: 0.1, terms: [36, 48, 60, 84], feePct: 1.5, fundDays: 5,
    guarantee: false, early: 1, notes: ['First lien on the equipment', 'No personal guarantee', 'Pay off early any time, no fee'] },
  { id: 'prairie', lender: 'Prairie Equipment Finance', kind: 'Lease to own', min: 1000000, max: 1300000, rate: 8.9, termStep: 0.2, terms: [60, 72], feePct: 0.75, fundDays: 7,
    guarantee: true, early: 0, notes: ['You own the equipment for $1 at the end', 'Personal guarantee from the owner', 'First and last payment due at signing'] }
];
export const QUICKPAY = { name: 'QuickPay line', limit: 900000, blurb: 'Get paid on approved invoices in a day instead of 47. Sized from your invoicing history.' };

/* `have` marks what Bison collected itself, so the customer is never asked for it. */
export const CLOSING_DOCS = [
  { id: 'quote', name: 'Signed equipment quote', hint: 'The quote you gave me when you applied', ask: 'From the seller', have: true },
  { id: 'insurance', name: 'Proof of insurance', hint: 'A photo or PDF listing the lender on the equipment' },
  { id: 'id', name: 'Your photo ID', hint: 'Driver license or passport' }
];
export const SPECIALIST = { name: 'Maya Torres', role: 'Bison specialist' };

/* The path shown in the progress nav. Each turn of the conversation belongs to one stage and, where listed, one step. */
export const STAGES = [
  { id: 'apply', name: 'Application', note: 'Mostly filled in already', subs: ['What we know', 'Your business', 'What you need', 'What matters to you', 'Permission'] },
  { id: 'offers', name: 'Offers', note: 'Real offers, side by side', subs: ['Compare', 'Choose'] },
  { id: 'closing', name: 'Closing', note: 'Two documents and a signature', subs: ['Documents', 'Sign'] },
  { id: 'funding', name: 'Funding', note: 'The lender pays your seller', subs: [] },
  { id: 'account', name: 'Your account', note: 'Everything in one place', subs: [] }
];
export const TURNS = [
  { id: 'know', stage: 0, sub: 0 }, { id: 'business', stage: 0, sub: 1 }, { id: 'need', stage: 0, sub: 2 }, { id: 'prefs', stage: 0, sub: 3 },
  { id: 'consent', stage: 0, sub: 4 }, { id: 'working', stage: 1, sub: 0 }, { id: 'offers', stage: 1, sub: 0 }, { id: 'docs', stage: 2, sub: 0 },
  { id: 'sign', stage: 2, sub: 1 }, { id: 'funding', stage: 3 }, { id: 'account', stage: 4 }, { id: 'more', stage: 4 }
];

/* What the assistant says when asked. First match wins; the last entry is the fallback. */
export const ANSWERS = [
  [/human|person|someone|agent|call me|talk to|speak/i, 'Of course. I’ve asked Maya Torres, a Bison specialist, to call you at the number on your account within 15 minutes. Everything you’ve done so far is saved, and you can keep going while you wait.'],
  [/pay ?off|payoff/i, 'Your payoff amount today is $921,731, good through July 10. That is your balance of $918,059 plus interest to that date. I’ve sent the formal quote to your email.'],
  [/guarantee/i, 'A personal guarantee means that if the business can’t repay, the lender can ask you personally to. Ironline Capital doesn’t ask for one; Caprock Bank and Prairie Equipment Finance do.'],
  [/apr|rate/i, 'The rate is what the lender charges on the balance each year. The estimated APR also counts the origination fee, so it is the better number for comparing offers.'],
  [/credit|score/i, 'This is a soft check. It doesn’t affect your credit score and other lenders can’t see it.'],
  [/.*/, 'Good question. In this prototype I can explain the offers, your rate, guarantees and payoff, or get you a person. Try asking for one of those.']
];
