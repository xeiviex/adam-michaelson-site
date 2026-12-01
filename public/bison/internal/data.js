/* Sample data for the Bison internal portal prototype. Every company, person, lender and number is made up.
   Red Mesa Well Services is the same fictional customer as in the customer portal, seen from Bison's side. */

export const ME = { name: 'Maya Torres', first: 'Maya', role: 'Loan specialist', initials: 'MT' };
export const QUARTER = 'Q2 2027';

/* The six KPIs agreed for the roadmap. `fmt` says how to print value and target. */
export const KPIS = [
  { id: 'leads', name: 'Qualified leads', value: 420, target: 400, fmt: 'n' },
  { id: 'coverage', name: 'Offer coverage', value: 58, target: 60, fmt: '%', note: 'Applications with at least one offer' },
  { id: 'rate', name: 'Funded rate', value: 2.6, target: 2.5, fmt: '%1', note: 'Qualified leads that fund' },
  { id: 'volume', name: 'Funded volume', value: 14200000, target: 12000000, fmt: '$m' },
  { id: 'revenue', name: 'Net revenue', value: 318000, target: 300000, fmt: '$k' },
  { id: 'depth', name: 'Products per customer', value: 1.3, target: 1.2, fmt: 'x' }
];
export const FUNNEL = [
  { name: 'Qualified leads', n: 420 }, { name: 'Completed applications', n: 168 },
  { name: 'Received an offer', n: 97 }, { name: 'Funded', n: 11 }
];

export const LEADS = [
  { id: 'tallgrass', name: 'Tall Grass Trucking', city: 'Odessa, TX', source: 'Invoicing network', invoiced: 12400000, score: 768, need: 'Equipment, about $1.8M', status: 'New' },
  { id: 'redmesa', name: 'Red Mesa Well Services', city: 'Midland, TX', source: 'Invoicing network', invoiced: 8760000, score: 742, need: 'Equipment, $1.1M', status: 'Applied', full: true },
  { id: 'llano', name: 'Llano Wireline', city: 'Hobbs, NM', source: 'Partner API', invoiced: 9800000, score: 731, need: 'Equipment, about $1.4M', status: 'Invited' },
  { id: 'highplains', name: 'High Plains Crane', city: 'Woodward, OK', source: 'Dealer', invoiced: 7700000, score: 716, need: 'Equipment, $1.9M', status: 'Contacted' },
  { id: 'basinedge', name: 'Basin Edge Rentals', city: 'Pecos, TX', source: 'Dealer', invoiced: 5100000, score: 701, need: 'Equipment, $1.2M', status: 'New' },
  { id: 'kiowa', name: 'Kiowa Water Transfer', city: 'Elk City, OK', source: 'Invoicing network', invoiced: 6900000, score: 688, need: 'QuickPay, about $2.0M', status: 'Contacted' },
  { id: 'stonewall', name: 'Stonewall Chemical', city: 'Houston, TX', source: 'Web form', invoiced: 3200000, score: 655, need: 'QuickPay, about $1.0M', status: 'New' },
  { id: 'drycreek', name: 'Dry Creek Roustabout', city: 'Andrews, TX', source: 'Invoicing network', invoiced: 1400000, score: 590, need: 'Equipment, about $300,000', status: 'Not a fit', why: 'Below the $1M minimum' }
];
export const SOURCES = ['All', 'Invoicing network', 'Dealer', 'Partner API', 'Web form'];

export const BIZ = {
  id: 'redmesa', name: 'Red Mesa Well Services', legal: 'Red Mesa Well Services LLC', city: 'Midland, Texas', owner: 'Dana Whitfield', since: 2014,
  /* What we know, each fact with where it came from and when. This is the business-values table made visible. */
  values: [
    ['Invoiced, last 12 months', '$8,760,000', 'Invoicing network', 'Dec 1'],
    ['Average days to get paid', '47', 'Invoicing network, calculated', 'Dec 1'],
    ['Largest customer share', '31%', 'Invoicing network, calculated', 'Dec 1'],
    ['Average daily bank balance, 90 days', '$412,000', 'Bank connection', 'Dec 1'],
    ['Returned payments, 90 days', '0', 'Bank connection, calculated', 'Dec 1'],
    ['Business credit score', '78 of 100', 'Commercial bureau', 'Dec 1'],
    ['Owner credit score', '741', 'Consumer bureau, soft pull', 'Dec 1'],
    ['Years in business', '12', 'Application, self-reported', 'Dec 1'],
    ['Employees', '46', 'Application, self-reported', 'Dec 1'],
    ['Bison credit score', '742 (A)', 'Bison score model v3', 'Dec 1'],
    ['Bison fraud score', '12, low risk', 'Bison fraud model v2', 'Dec 1']
  ],
  months: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
  invoiced: [610, 640, 590, 700, 720, 680, 750, 790, 760, 810, 840, 870],
  payers: [
    ['Mesa Verde Operating', 31, 41], ['Caliche Energy', 22, 52], ['Three Forks Petroleum', 17, 38],
    ['Sandhill Resources', 12, 61], ['10 others', 18, 49]
  ],
  bank: [['Operating, ending 4471', '$388,200'], ['Payroll, ending 0926', '$61,900']],
  tradelines: [
    ['Equipment loan, First Basin Bank', '$214,000', 'Current'], ['Fleet lease, Lone Star Leasing', '$96,400', 'Current'],
    ['Business card', '$18,300', 'Current'], ['Supplier account, Permian Iron & Supply', '$42,700', 'Current']
  ],
  records: [['Lien filing, 2021, First Basin Bank', 'Released 2024']],
  checks: [
    ['Business verification', 'Pass'], ['Owner identity', 'Pass'], ['Watchlist screening', 'Pass'],
    ['Bank account ownership', 'Pass'], ['Device and location', 'Pass: one device, Midland, TX']
  ],
  /* How the Bison credit score was built. Base plus the points from each signal equals the score. */
  score: { value: 742, band: 'A', base: 490, model: 'Bison credit score, model v3',
    factors: [
      ['Invoicing consistency', 86, '12 of 12 months invoiced, rising'],
      ['Payment history on credit', 63, 'No late payments in 24 months'],
      ['Cash balance', 52, '$412,000 average daily balance'],
      ['Days to get paid', 41, '47 days, better than the 55-day median'],
      ['Time in business', 38, '12 years'],
      ['Customer concentration', -28, 'One customer is 31% of invoices']
    ] },
  timeline: [
    ['Dec 1, 9:02 am', 'Lead created from the invoicing network', 'System'],
    ['Dec 1, 9:05 am', 'Invitation emailed to Dana Whitfield', 'System'],
    ['Dec 1, 10:41 am', 'Dana Whitfield signed in', 'Customer'],
    ['Dec 1, 10:44 am', 'Application submitted: two coiled tubing units, $1,116,000 to finance', 'Customer'],
    ['Dec 1, 10:44 am', 'Bank connected: First Basin Bank, two accounts', 'Customer'],
    ['Dec 1, 10:45 am', 'Soft credit pull, business and owner', 'System'],
    ['Dec 1, 10:45 am', 'Five verification checks passed', 'System'],
    ['Dec 1, 10:45 am', 'Bison credit score 742 (A), fraud score 12', 'System'],
    ['Dec 1, 10:46 am', 'Opportunity created: equipment finance', 'System']
  ]
};

/* Each lender product's credit box, checked against the business values above. */
export const POLICIES = [
  { lender: 'Caprock Bank', product: 'Equipment loan', via: 'Email', rules: [
    ['Years in business', 'at least 5', '12', true], ['Invoiced, last 12 months', 'at least $5,000,000', '$8,760,000', true],
    ['Largest customer share', 'at most 35%', '31%', true], ['Bison credit score', 'at least 700', '742', true]] },
  { lender: 'Ironline Capital', product: 'Equipment loan', via: 'Direct connection', rules: [
    ['Years in business', 'at least 3', '12', true], ['Average days to get paid', 'at most 60', '47', true],
    ['Returned payments, 90 days', 'at most 2', '0', true], ['Bison fraud score', 'at most 30', '12', true]] },
  { lender: 'Prairie Equipment Finance', product: 'Lease to own', via: 'Direct connection', rules: [
    ['Owner credit score', 'at least 700', '741', true], ['Equipment condition', 'new, or under 5 years', 'New', true],
    ['Amount to finance', '$1,000,000 to $1,300,000', '$1,116,000', true]] },
  { lender: 'Red River Leasing', product: 'Equipment loan', via: 'Email', rules: [
    ['Years in business', 'at least 5', '12', true], ['Largest customer share', 'at most 25%', '31%', false]] }
];

export const OFFERS_API = [
  { lender: 'Ironline Capital', how: 'Direct connection', amount: '$900,000 to $1,500,000', rate: '9.6%', terms: '36 to 84 months', fee: '1.5%' },
  { lender: 'Prairie Equipment Finance', how: 'Direct connection', amount: '$1,000,000 to $1,300,000', rate: '8.9%', terms: '60 or 72 months', fee: '0.75%' }
];
export const KEYED = { lender: 'Caprock Bank', amount: '$800,000 to $1,250,000', rate: '8.4', terms: '48, 60 or 72 months', fee: '1.0%' };

/* Other deals on the board. Red Mesa is placed by the app according to how far the viewer has taken it. */
export const BOARD = ['Matched', 'Underwriting', 'With lenders', 'Offered', 'Closing', 'Funded'];
export const DEALS = [
  { col: 0, name: 'Llano Wireline', what: 'Equipment', amount: '$1.4M', days: 1 },
  { col: 1, name: 'Kiowa Water Transfer', what: 'QuickPay', amount: '$2.0M', days: 2 },
  { col: 2, name: 'High Plains Crane', what: 'Equipment', amount: '$1.9M', days: 4 },
  { col: 3, name: 'Basin Edge Rentals', what: 'Equipment', amount: '$1.2M', days: 3 },
  { col: 4, name: 'Tejas Coil Services', what: 'Equipment', amount: '$1.6M', days: 6 },
  { col: 5, name: 'Arbuckle Sand', what: 'Equipment', amount: '$1.1M', days: 12 },
  { col: 5, name: 'Cimarron Hot Oil', what: 'QuickPay', amount: '$3.0M', days: 20 }
];

export const CHOSEN = { lender: 'Caprock Bank', kind: 'Equipment loan', amount: 1000000, term: 60, rate: 8.55, payment: 20541, commissionPct: 2.0 };
export const CLOSE_DOCS = [
  { id: 'quote', name: 'Signed equipment quote', from: 'Uploaded by Dana Whitfield, Dec 2' },
  { id: 'insurance', name: 'Proof of insurance', from: 'Uploaded by Dana Whitfield, Dec 2' },
  { id: 'id', name: 'Owner photo ID', from: 'Uploaded by Dana Whitfield, Dec 2' }
];

export const LIVE = [
  { name: 'Arbuckle Sand', what: 'Equipment loan', lender: 'Ironline Capital', balance: '$1,062,300', next: 'Jul 20', status: 'On time' },
  { name: 'Cimarron Hot Oil', what: 'QuickPay line', lender: 'Bison', balance: '$1,840,000 in use', next: 'Revolving', status: 'On time' },
  { name: 'Tejas Coil Services', what: 'Equipment loan', lender: 'Prairie Equipment Finance', balance: '$1,571,900', next: 'Jul 8', status: '12 days late' },
  { name: 'Wolfcamp Vacuum', what: 'Equipment loan', lender: 'Caprock Bank', balance: '$0', next: 'None', status: 'Paid off' }
];
export const REQUESTS = [
  { id: 'sr1042', ref: 'SR-1042', name: 'Red Mesa Well Services', what: 'Payoff quote on the equipment loan', act: 'Send quote', done: 'Quote of $921,731 sent, good through July 10' },
  { id: 'sr1039', ref: 'SR-1039', name: 'Arbuckle Sand', what: 'Move payment date from the 20th to the 5th', act: 'Forward to lender', done: 'Forwarded to Ironline Capital' }
];

export const TASKS = [
  { id: 't1', text: 'Review the Red Mesa Well Services deal before it goes to lenders', go: 'opportunity' },
  { id: 't2', text: 'Key in the offer Caprock Bank sent by email', go: 'opportunity' },
  { id: 't3', text: 'Accept closing documents for Red Mesa Well Services', go: 'closing' },
  { id: 't4', text: 'Answer payoff quote request SR-1042', go: 'servicing' },
  { id: 't5', text: 'Invite Tall Grass Trucking: highest score among new leads', go: 'leads' }
];

export const NAV = [
  { id: 'dashboard', name: 'Dashboard' }, { id: 'leads', name: 'Leads' }, { id: 'pipeline', name: 'Pipeline' },
  { id: 'closing', name: 'Closing' }, { id: 'servicing', name: 'Servicing' }
];
