/* Sample data for the customer portal prototype. Every company, person, lender and number here is made up. */

export const BUSINESS = {
  name: 'Red Mesa Well Services',
  legal: 'Red Mesa Well Services LLC',
  city: 'Midland, Texas',
  founded: 2014,
  employees: 46,
  owner: 'Dana Whitfield',
  first: 'Dana',
  title: 'Owner'
};

/* What Bison already sees from the invoicing network, before the customer applies. Monthly invoiced, in $ thousands. */
export const INVOICING = {
  months: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
  invoiced: [610, 640, 590, 700, 720, 680, 750, 790, 760, 810, 840, 870],
  customers: 14,
  daysToPay: 47,
  topCustomerShare: 31,
  growth: 22
};

export const EQUIPMENT = {
  description: 'Two coiled tubing units',
  vendor: 'Permian Iron & Supply',
  condition: 'New',
  price: 1240000,
  down: 124000
};

export const BANKS = ['First Basin Bank', 'Lone Star National', 'Caprock Bank', 'Another bank'];

export const OFFERS = [
  { id: 'caprock', lender: 'Caprock Bank', kind: 'Equipment loan', stage: 'Pre-approved',
    min: 800000, max: 1250000, rate: 8.4, termStep: 0.15, terms: [48, 60, 72], feePct: 1.0, fundDays: 9,
    notes: ['First lien on the equipment', 'Personal guarantee from the owner', 'No fee to pay off early after month 12'] },
  { id: 'ironline', lender: 'Ironline Capital', kind: 'Equipment loan', stage: 'Pre-approved',
    min: 900000, max: 1500000, rate: 9.6, termStep: 0.1, terms: [36, 48, 60, 84], feePct: 1.5, fundDays: 5,
    notes: ['First lien on the equipment', 'No personal guarantee', 'Pay off early any time, no fee'] },
  { id: 'prairie', lender: 'Prairie Equipment Finance', kind: 'Lease to own', stage: 'Pre-approved',
    min: 1000000, max: 1300000, rate: 8.9, termStep: 0.2, terms: [60, 72], feePct: 0.75, fundDays: 7,
    notes: ['You own the equipment for $1 at the end', 'Personal guarantee from the owner', 'First and last payment due at signing'] }
];

export const QUICKPAY = {
  name: 'QuickPay line',
  limit: 900000,
  blurb: 'Get paid on approved invoices in a day, not 47. Sized from your invoicing history.'
};

export const CLOSING_DOCS = [
  { id: 'quote', name: 'Signed equipment quote', hint: 'From Permian Iron & Supply' },
  { id: 'insurance', name: 'Proof of insurance', hint: 'Listing the lender on the equipment' },
  { id: 'id', name: 'Owner photo ID', hint: 'Driver license or passport' }
];

export const SPECIALIST = { name: 'Maya Torres', role: 'Your Bison specialist', phone: '(405) 555-0142' };

export const NEXT_OFFERS = [
  { id: 'more', tag: 'Pre-approved', title: 'Another $600,000 for equipment',
    why: 'Six payments made on time, and your invoicing is up 22% since you funded.', cta: 'See my terms' },
  { id: 'quickpay', tag: 'Ready when you are', title: 'QuickPay line up to $900,000',
    why: 'Your customers take 47 days to pay on average. Get paid on approved invoices in a day.', cta: 'See how it works' },
  { id: 'deposit', tag: 'From a partner bank', title: 'Operating account with 3.1% on balances',
    why: 'Your average balance would have earned about $9,400 over the last year.', cta: 'Compare accounts' }
];

export const STAGES = [
  { id: 'home', name: 'Home' },
  { id: 'apply', name: 'Application' },
  { id: 'offers', name: 'Offers' },
  { id: 'closing', name: 'Closing' },
  { id: 'products', name: 'My products' },
  { id: 'next', name: 'More for you' }
];
