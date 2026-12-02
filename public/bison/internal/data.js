/* Sample data for the Bison internal portal prototype, second design. Every company, person, lender and number is
   made up. The premise: the system does the work and a person is brought in only when one is needed.
   Red Mesa Well Services is the same fictional customer as in the customer portal, seen from Bison's side. */

export const ME = { name: 'Maya Torres', first: 'Maya', role: 'Specialist', initials: 'MT' };
export const NAV = [{ id: 'today', name: 'Today' }, { id: 'inbox', name: 'Inbox' }, { id: 'activity', name: 'Activity' }, { id: 'work', name: 'Work' }, { id: 'results', name: 'Results' }];
export const TOTALS = { deals: 47, noTouch: 91, minutes: 4 };

/* The only things that reach a person. `tone` is the colour reserved for that kind of case everywhere it appears:
   blue when a person was asked for, green for a milestone approval, red for fraud risk, yellow when the system
   could not decide.
    Each has the system's reason, its summary, the evidence, and the options with
   what each would set in motion. `rec` is the option the system recommends. */
export const CASES = [
  { id: 'person', tone: 'blue', kind: 'A person was asked for', biz: 'Red Mesa Well Services', wait: '2 min',
    title: 'Dana Whitfield asked to talk to someone',
    why: 'A customer can ask for a person at any point. I never refuse or delay that.',
    summary: 'Dana is comparing three equipment offers for $1,116,000. She told me lowest total cost matters most, then no personal guarantee. I recommended Caprock Bank, which costs least but asks for a guarantee. She opened the guarantee explanation twice, then asked for a person.',
    facts: [['Where she is', 'Offers, comparing', 'Customer portal'], ['Her priorities', 'Lowest total cost, then no personal guarantee', 'Told me at 10:06'],
      ['What I recommended', 'Caprock Bank, $271,531 total cost', 'Worked out from her priorities'], ['The trade-off', 'Ironline Capital has no guarantee but costs $46,467 more', 'The three offers'],
      ['What she wrote', '“I want to talk to a human”', 'Chat, 10:12']],
    rec: 0, options: [
      { label: 'Call her now', then: 'I’ll connect the call and put her offers and the guarantee terms on your screen.',
        after: ['Call connected and logged: 6 minutes', 'Summary written: Dana will go with Caprock Bank once her partner agrees to the guarantee', 'Check-in set for tomorrow at 10 am', 'The deal is back with me'] },
      { label: 'Offer her a time', then: 'I’ll text her three times today and book the one she picks.',
        after: ['Texted Dana three times: 11:30 am, 2:00 pm and 4:15 pm', 'She picked 2:00 pm; it is on your calendar', 'Her offers and the guarantee terms will be on your screen when the call starts', 'I’m holding her offers as they are until then'] },
      { label: 'Reply in the chat yourself', then: 'I’ll hand you the conversation. She’ll see your name.',
        after: ['Conversation handed to you: Dana sees “Maya Torres, Bison”', 'Her offers and the guarantee terms are beside the chat', 'I’ve stopped replying in this conversation', 'When you close the chat I’ll write the summary and take the deal back'] }] },
  { id: 'milestone', tone: 'green', kind: 'Milestone approval', biz: 'Cimarron Hot Oil', wait: '18 min',
    title: 'Approve funding of $3,400,000',
    why: 'Unsecured funding above $2,500,000 always gets a final human check. That is a rule Bison set, not a doubt I have.',
    summary: 'Everything has passed. This raises Cimarron’s QuickPay line from $3.0M to $3.4M, unsecured. They have used the line for 14 months with no late repayments, invoicing is up 31%, and every fraud and verification check is clean.',
    facts: [['Bison credit score', '781 (A)', 'Score model v3, today'], ['Bison fraud score', '6, low risk', 'Fraud model v2, today'], ['Invoiced, 12 months', '$21,400,000', 'Invoicing network'],
      ['Largest customer share', '24%', 'Invoicing network, calculated'], ['Repayment record', '14 months, none late', 'Bison servicing'], ['Documents', 'Signed and checked', 'Closing, today']],
    rec: 0, options: [
      { label: 'Approve funding', then: 'I’ll release the funds today and tell the customer.',
        after: ['Funds released: line raised to $3,400,000', 'Customer told by text', 'Live product record updated', 'Your approval recorded with your name and the time'] },
      { label: 'Ask a question first', then: 'I’ll hold funding and send your question to the customer.',
        after: ['Funding on hold; nothing has been released', 'Your question is ready to send to Cimarron Hot Oil once you write it', 'I’ll bring the approval back to you with their answer', 'Hold recorded with your name and the time'] },
      { label: 'Decline', then: 'I’ll stop the increase and explain why to the customer.',
        after: ['Increase stopped; the line stays at $3,000,000', 'Customer told, with the reason', 'Lender told that the increase will not go ahead', 'Your decision recorded with your name and the time'] }] },
  { id: 'fraud', tone: 'red', kind: 'Elevated fraud risk', biz: 'Stonewall Chemical', wait: '41 min',
    title: 'Possible fraud on a new application',
    why: 'The fraud score is 71 and the limit is 60, so I stopped and asked.',
    summary: 'Three things don’t fit. The bank account is in a different name from the applicant, the same device has been used on three other applications this month, and the business address is a mail drop.',
    facts: [['Bison fraud score', '71 (limit 60)', 'Fraud model v2, today'], ['Bank account holder', 'R. Castell; the applicant is J. Morrow', 'Bank account ownership check'],
      ['Device', 'Seen on 3 other applications this month', 'Device check'], ['Business address', 'A commercial mail-receiving address', 'Business verification'], ['Invoicing history', 'None: this lead came from the web form', 'Invoicing network']],
    rec: 0, options: [
      { label: 'Ask for more proof', then: 'I’ll ask for a voided check and a utility bill, and hold the application until they arrive.',
        after: ['Request sent to the applicant for a voided check and a utility bill', 'Application on hold', 'I’ll bring it back when the documents arrive, or in 5 days if they don’t'] },
      { label: 'Clear it', then: 'I’ll continue the application and record that you cleared it.',
        after: ['Application moving again: reading bank statements', 'Cleared by you, recorded with your name and the time', 'The three things that didn’t fit stay on the record for the lender', 'I’ll stop again if the fraud score rises'] },
      { label: 'Stop the application', then: 'I’ll close it and add the device and account to the watch list.',
        after: ['Application closed', 'Device and bank account added to the watch list', 'Applicant told that the application will not go ahead', 'The three other applications from this device are flagged for review'] }] },
  { id: 'unsure', tone: 'yellow', kind: 'I couldn’t decide', biz: 'High Plains Crane', wait: '1 hr',
    title: 'Two numbers disagree by $300,000',
    why: 'The quote and the application give different prices, and the gap is too large for me to choose one on my own.',
    summary: 'The seller’s quote says $1,940,000. The customer typed $1,640,000. Which lenders match depends on which is right.',
    facts: [['Price on the quote', '$1,940,000', 'Read from the PDF, high confidence'], ['Price typed by the customer', '$1,640,000', 'Application'],
      ['Difference', '$300,000', 'Calculated'], ['Most likely cause', 'A typing slip: one digit differs', 'My reading']],
    rec: 0, options: [
      { label: 'Use the quote', then: 'I’ll use $1,940,000, tell the customer, and match lenders again.',
        after: ['Amount set to $1,940,000', 'Customer told, with a way to correct it', 'Lenders matched again: 2 of 4'] },
      { label: 'Ask the customer', then: 'I’ll text them both numbers and wait for an answer.',
        after: ['Text sent to the customer with both numbers', 'Application paused at matching', 'I’ll use their answer and carry on without you', 'If there is no answer in 2 days I’ll bring it back'] },
      { label: 'Use the typed amount', then: 'I’ll use $1,640,000 and note that it differs from the quote.',
        after: ['Amount set to $1,640,000', 'Note added: differs from the seller’s quote by $300,000', 'Lenders matched again on the new amount', 'Lenders will see both figures'] }] }
];

/* What the system is doing as you watch. New lines arrive at the top. */
export const FEED = [
  ['Kiowa Water Transfer', 'Finished reading 12 months of bank statements'], ['Llano Wireline', 'Third offer received; showing all three to the customer'],
  ['Basin Edge Rentals', 'Proof of insurance checked and accepted'], ['Tall Grass Trucking', 'Invitation opened on a phone'],
  ['Wolfcamp Vacuum', 'Lender finished its final review'], ['Arbuckle Sand', 'Payment 7 of 60 collected on time'],
  ['Kiowa Water Transfer', 'Scored 688 (B); matched 2 of 4 lenders'], ['Tejas Coil Services', 'Reminder sent for proof of insurance'],
  ['Wolfcamp Vacuum', 'Funds released: $1,300,000'], ['Llano Wireline', 'Customer chose Ironline Capital']
];

export const STAGES = ['Application', 'Offers', 'Closing', 'Funding', 'Servicing'];
export const DEALS = [
  { id: 'redmesa', biz: 'Red Mesa Well Services', what: 'Equipment', amount: '$1.12M', stage: 'Offers', now: 'Dana asked for a person while choosing an offer', next: 'Collect closing documents', age: '2 min', needs: 'person', open: true },
  { id: 'cimarron', biz: 'Cimarron Hot Oil', what: 'QuickPay', amount: '$3.4M', stage: 'Funding', now: 'Waiting for your approval to fund', next: 'Release funds', age: '18 min', needs: 'milestone' },
  { id: 'stonewall', biz: 'Stonewall Chemical', what: 'QuickPay', amount: '$1.0M', stage: 'Application', now: 'On hold for a fraud review', next: 'Depends on your decision', age: '41 min', needs: 'fraud' },
  { id: 'highplains', biz: 'High Plains Crane', what: 'Equipment', amount: '$1.9M', stage: 'Application', now: 'Two prices disagree; waiting for you', next: 'Match lenders', age: '1 hr', needs: 'unsure' },
  { id: 'llano', biz: 'Llano Wireline', what: 'Equipment', amount: '$1.4M', stage: 'Offers', now: 'Two offers in, waiting on a third', next: 'Show offers within the hour', age: '9 min' },
  { id: 'kiowa', biz: 'Kiowa Water Transfer', what: 'QuickPay', amount: '$2.0M', stage: 'Application', now: 'Reading 12 months of bank statements', next: 'Score and match lenders', age: '1 min' },
  { id: 'tallgrass', biz: 'Tall Grass Trucking', what: 'Equipment', amount: '$1.8M', stage: 'Application', now: 'Invitation opened, not started', next: 'Remind tomorrow at 9 am', age: '3 hr' },
  { id: 'basinedge', biz: 'Basin Edge Rentals', what: 'Equipment', amount: '$1.2M', stage: 'Closing', now: 'Checking proof of insurance', next: 'Send the agreement for signature', age: '4 min' },
  { id: 'tejas', biz: 'Tejas Coil Services', what: 'Equipment', amount: '$1.6M', stage: 'Closing', now: 'Third reminder sent for proof of insurance', next: 'Escalate to you on day 8', age: '6 days', slow: 'Usually 2 days' },
  { id: 'wolfcamp', biz: 'Wolfcamp Vacuum', what: 'Equipment', amount: '$1.3M', stage: 'Funding', now: 'Lender is doing its final review', next: 'Release funds', age: '2 hr' },
  { id: 'arbuckle', biz: 'Arbuckle Sand', what: 'Equipment', amount: '$1.1M', stage: 'Servicing', now: 'Payment 7 of 60 collected', next: 'Check for a further offer in March', age: 'Today' }
];

/* One deal in full: every step the system took, with its reason. */
export const DEAL = {
  id: 'redmesa', biz: 'Red Mesa Well Services', line: 'Equipment finance · two coiled tubing units · $1,116,000 to finance',
  summary: 'I invited Red Mesa this morning from its payments history and took the application to three real offers in 26 minutes without anyone at Bison touching it. It is paused only because Dana asked for a person.',
  steps: [
    ['9:41', 'Texted Dana an invitation', 'Payments history showed steady growth and a pre-qualified range up to $5,000,000'],
    ['10:02', 'Dana signed in with her passkey', ''],
    ['10:03', 'Showed her what Bison already knows', 'Invoicing and the connected bank account, each with its source'],
    ['10:05', 'Read the seller’s quote she added', 'Four fields found: equipment, seller, price and deposit'],
    ['10:06', 'Recorded what matters to her', 'Lowest total cost, then no personal guarantee'],
    ['10:06', 'Ran a soft credit check and five verification checks', 'All passed'],
    ['10:06', 'Scored the business 742 (A), fraud 12', 'Score model v3. Customer concentration cost 28 points'],
    ['10:06', 'Matched 3 of 4 lenders', 'Red River Leasing left out: the largest customer is 31% of invoices and its limit is 25%'],
    ['10:07', 'Received three offers in 5 seconds', 'Two by direct connection, one read from an email'],
    ['10:07', 'Recommended Caprock Bank', 'Lowest total cost by $8,571. It asks for a guarantee, and I told her so'],
    ['10:12', 'Dana asked for a person', 'Sent to your inbox', 'you']
  ]
};
export const BIZ = {
  summary: 'An oilfield services company in Midland, Texas, owned by Dana Whitfield and trading since 2014. Invoicing has grown 22% in a year across 14 customers, cash is steady, and nothing in its credit or verification checks raises a concern. The one weakness is that a single customer accounts for 31% of invoices.',
  values: [
    ['Invoiced, last 12 months', '$8,760,000', 'Invoicing network', 'Dec 1'], ['Average days to get paid', '47', 'Invoicing network, calculated', 'Dec 1'],
    ['Largest customer share', '31%', 'Invoicing network, calculated', 'Dec 1'], ['Average daily bank balance, 90 days', '$412,000', 'Bank connection', 'Dec 1'],
    ['Returned payments, 90 days', '0', 'Bank connection, calculated', 'Dec 1'], ['Owner credit score', '741', 'Consumer bureau, soft check', 'Dec 1'],
    ['Equipment, seller and price', 'Two coiled tubing units, Permian Iron & Supply, $1,240,000', 'Seller’s quote, read by the system', 'Dec 1'],
    ['Years in business', '12', 'Bison Payments account', 'Dec 1']
  ],
  score: { value: 742, band: 'A', base: 490, factors: [
    ['Invoicing consistency', 86, '12 of 12 months invoiced, rising'], ['Payment history on credit', 63, 'No late payments in 24 months'], ['Cash balance', 52, '$412,000 average daily balance'],
    ['Days to get paid', 41, '47 days, better than the 55-day median'], ['Time in business', 38, '12 years'], ['Customer concentration', -28, 'One customer is 31% of invoices']] }
};

/* The six KPIs agreed for the roadmap, then how much of the work needed a person. */
export const QUARTER = 'Q2 2027';
export const KPIS = [
  { name: 'Qualified leads', value: '420', target: '400', ratio: 1.05 }, { name: 'Offer coverage', value: '58%', target: '60%', ratio: 0.97 },
  { name: 'Funded rate', value: '2.6%', target: '2.5%', ratio: 1.04 }, { name: 'Funded volume', value: '$14.2M', target: '$12.0M', ratio: 1.18 },
  { name: 'Net revenue', value: '$318K', target: '$300K', ratio: 1.06 }, { name: 'Products per customer', value: '1.3', target: '1.2', ratio: 1.08 }
];
export const AUTO = { deals: 378, touched: 34,
  why: [
    { name: 'A person was asked for', n: 14, deals: ['Red Mesa Well Services, today', 'Arbuckle Sand, May 28', 'Basin Edge Rentals, May 21'] },
    { name: 'Milestone approval', n: 9, deals: ['Cimarron Hot Oil, today', 'Wolfcamp Vacuum, May 30', 'Tejas Coil Services, May 12'] },
    { name: 'I couldn’t decide', n: 7, deals: ['High Plains Crane, today', 'Llano Wireline, May 19', 'Kiowa Water Transfer, May 6'] },
    { name: 'Elevated fraud risk', n: 4, deals: ['Stonewall Chemical, today', 'Dry Creek Roustabout, May 14', 'Caprock Hauling, April 29'] }
  ] };

/* The journey every business is on, and where each one stands on it (an index into FUNNEL). */
export const FUNNEL = ['Invited', 'Application', 'Offers', 'Closing', 'Funding', 'Servicing'];
export const AT = { tallgrass: 0, kiowa: 1, stonewall: 1, highplains: 1, redmesa: 2, llano: 2, basinedge: 3, tejas: 3, cimarron: 4, wolfcamp: 4, arbuckle: 5 };
/* Businesses with something happening this minute. `by` is who is acting: the customer, the system, or someone at
   Bison. `lines` is what is happening, in order; the portal types them in one after another, as they would arrive. */
export const LIVE = {
  llano: { by: 'Customer', who: 'Ray Ortiz, owner', lines: ['Ray Ortiz is comparing three offers', 'Moved the Ironline Capital term to 60 months', 'Opened “What is a personal guarantee?”', 'Looking at the Caprock Bank offer again'] },
  redmesa: { by: 'Customer', who: 'Dana Whitfield, owner', lines: ['Dana Whitfield asked to talk to someone', 'Still on the offers screen, waiting', 'Re-reading the Caprock Bank guarantee terms'] },
  kiowa: { by: 'System', who: 'The system', lines: ['Reading bank statement 9 of 12', 'Average monthly deposits so far: $612,000', 'Reading bank statement 10 of 12', 'No returned payments found so far'] },
  basinedge: { by: 'System', who: 'The system', lines: ['Checking proof of insurance', 'Policy dates cover the whole loan term', 'The lender is named on the policy', 'Preparing the agreement for signature'] }
};
/* What Red Mesa's live activity becomes once someone at Bison has picked up Dana's request. */
/* Red Mesa once the request has been picked up: what is live depends on what the person chose (by option). */
export const LIVE_TEAM = [
  { by: 'Team', who: 'Maya Torres, specialist', lines: ['Maya Torres is on a call with Dana Whitfield', 'Her offers and the guarantee terms are on Maya’s screen', 'Call in progress'] },
  { by: 'Customer', who: 'Dana Whitfield, owner', lines: ['Dana Whitfield picked 2:00 pm for a call with Maya Torres', 'Looking at the Caprock Bank offer again', 'Still on the offers screen'] },
  { by: 'Team', who: 'Maya Torres, specialist', lines: ['Maya Torres is chatting with Dana Whitfield', 'Dana asked what the personal guarantee covers', 'Chat in progress'] }
];

/* ---------- the business record for Red Mesa: details, contacts, financials, documents ---------- */
export const PROFILE = [
  ['Legal name', 'Red Mesa Well Services, LLC', 'Secretary of State, Texas', 'Dec 1'], ['Structure', 'Limited liability company, formed 2014', 'Secretary of State, Texas', 'Dec 1'],
  ['Tax ID', '••-•••4417, matches the IRS record', 'Business verification', 'Dec 1'], ['Address', '4410 W Industrial Ave, Midland, TX 79703', 'Business verification', 'Dec 1'],
  ['Industry', 'Support activities for oil and gas operations (213112)', 'Bison Payments account', 'Dec 1'], ['Employees', '38', 'Payroll deposits, estimated', 'Dec 1'],
  ['Customers invoiced', '14', 'Invoicing network', 'Dec 1']
];
export const CONTACTS = [
  { name: 'Dana Whitfield', title: 'Owner and chief executive', own: 80, score: 741, note: 'Consumer bureau, soft check · Dec 1', phone: '(432) 555-0148', email: 'dana@redmesawell.example', tags: ['Primary contact', 'Signer', 'Guarantor if required'] },
  { name: 'Cole Whitfield', title: 'Co-owner, operations', own: 20, score: 702, note: 'Consumer bureau, soft check · Dec 1', phone: '(432) 555-0177', email: 'cole@redmesawell.example', tags: ['Owner', 'Must agree to any guarantee'] },
  { name: 'Priya Nair', title: 'Controller', own: 0, score: null, note: 'Not an owner, so no credit check', phone: '(432) 555-0102', email: 'priya@redmesawell.example', tags: ['Sends documents', 'Accounting contact'] }
];
export const FIN = {
  labels: ['Feb 25', 'May 25', 'Aug 25', 'Nov 25', 'Feb 26', 'May 26', 'Aug 26', 'Nov 26'],
  revenue: { name: 'Revenue, last 12 months', value: 8760000, change: 22, series: [1.66, 1.74, 1.83, 1.95, 2.05, 2.14, 2.21, 2.36], unit: 'M', source: 'Invoicing network · Dec 1' },
  profit: { name: 'Net profit, last 12 months', value: 1140000, change: 10, series: [0.22, 0.25, 0.27, 0.30, 0.25, 0.27, 0.29, 0.33], unit: 'M', note: '13% of revenue', source: 'Accounting connection · Dec 1' },
  loans: [
    { lender: 'West Basin Bank', what: 'Equipment loan, pump truck', original: 640000, balance: 212400, pay: 11900, opened: 'Mar 2023', status: 'Open', record: 'Never late' },
    { lender: 'Lone Mesa Auto Finance', what: 'Vehicle loans, three trucks', original: 186000, balance: 48700, pay: 3450, opened: 'Aug 2023', status: 'Open', record: 'Never late' },
    { lender: 'First Llano Bank', what: 'Equipment loan, nitrogen unit', original: 420000, balance: 0, pay: 0, opened: 'Jan 2020', status: 'Paid off', record: 'Paid off Mar 2025, two months early' },
    { lender: 'West Basin Bank', what: 'Working capital line', original: 150000, balance: 0, pay: 0, opened: 'Jun 2019', status: 'Paid off', record: 'Closed Nov 2022, never late' }
  ],
  loanSource: 'Business credit bureau and bank statements · Dec 1',
  accounts: [
    { id: 'op', name: 'Operating', bank: 'West Basin Bank', kind: 'Business checking', last4: '4821', balance: 386450, sync: 'Connected Nov 3 · updated 9:40 am today',
      tx: [['Dec 2', 'Halvorsen Energy, invoice 2291', 96400], ['Dec 1', 'Fuel, Pilot Travel Centers', -4180], ['Dec 1', 'West Basin Bank, equipment loan payment', -11900], ['Nov 29', 'Transfer to Payroll ••7730', -118500],
        ['Nov 28', 'Tall City Operating, invoice 2284', 142750], ['Nov 26', 'Permian Iron & Supply, parts', -22640], ['Nov 25', 'Mesquite Petroleum, invoice 2279', 68300], ['Nov 24', 'Insurance premium, Lone Star Mutual', -9850],
        ['Nov 21', 'Halvorsen Energy, invoice 2270', 104200], ['Nov 20', 'Lone Mesa Auto Finance, truck payments', -3450], ['Nov 19', 'Yard lease, W Industrial Ave', -8200], ['Nov 18', 'Caliche Resources, invoice 2266', 57900],
        ['Nov 15', 'Transfer to Payroll ••7730', -116900], ['Nov 14', 'Tall City Operating, invoice 2258', 88100], ['Nov 13', 'Fuel, Pilot Travel Centers', -3920], ['Nov 12', 'State sales tax', -14300]] },
    { id: 'pay', name: 'Payroll', bank: 'West Basin Bank', kind: 'Business checking', last4: '7730', balance: 61200, sync: 'Connected Nov 3 · updated 9:40 am today',
      tx: [['Nov 30', 'Payroll, 38 employees', -109400], ['Nov 30', 'Payroll taxes', -8750], ['Nov 29', 'Transfer from Operating ••4821', 118500], ['Nov 16', 'Payroll, 38 employees', -108600], ['Nov 16', 'Payroll taxes', -8690], ['Nov 15', 'Transfer from Operating ••4821', 116900]] },
    { id: 'sav', name: 'Reserve', bank: 'West Basin Bank', kind: 'Business savings', last4: '0915', balance: 38650, sync: 'Connected Nov 3 · updated 9:40 am today',
      tx: [['Nov 30', 'Interest', 112], ['Oct 31', 'Interest', 109], ['Oct 14', 'Transfer from Operating ••4821', 10000], ['Sep 30', 'Interest', 81]] }
  ]
};
export const DOCS = [
  { id: 'quote', name: 'Seller quote, Permian Iron & Supply.pdf', type: 'Quote', from: 'Uploaded by Dana Whitfield', date: 'Dec 2', size: '184 KB', read: [['Equipment', 'Two coiled tubing units'], ['Seller', 'Permian Iron & Supply'], ['Price', '$1,240,000'], ['Deposit', '$124,000']] },
  { id: 'bank', name: 'Bank statements, Dec 2025 to Nov 2026.pdf', type: 'Bank statements', from: 'Acquired through the bank connection', date: 'Dec 1', size: '2.1 MB', read: [['Accounts', 'Three, all at West Basin Bank'], ['Average daily balance, 90 days', '$412,000'], ['Returned payments, 90 days', '0']] },
  { id: 'bureau', name: 'Business credit report.pdf', type: 'Credit report', from: 'Acquired from the business credit bureau', date: 'Dec 1', size: '96 KB', read: [['Open loans', '2'], ['Paid-off loans', '2'], ['Late payments, 24 months', '0']] },
  { id: 'soft', name: 'Soft credit check, Dana Whitfield.pdf', type: 'Credit report', from: 'Acquired from the consumer bureau', date: 'Dec 1', size: '71 KB', read: [['Score', '741'], ['Kind of check', 'Soft: no effect on her credit']] },
  { id: 'formation', name: 'Certificate of formation.pdf', type: 'Company record', from: 'Acquired from the Secretary of State, Texas', date: 'Dec 1', size: '58 KB', read: [['Legal name', 'Red Mesa Well Services, LLC'], ['Formed', '2014'], ['Standing', 'Active']] },
  { id: 'insurance', name: 'Certificate of insurance.pdf', type: 'Insurance', from: 'Uploaded by Priya Nair', date: 'Nov 18', size: '212 KB', read: [['Insurer', 'Lone Star Mutual'], ['General liability', '$2,000,000'], ['Expires', 'Jun 30, 2027']] },
  { id: 'tax', name: 'Federal tax return, 2025.pdf', type: 'Tax return', from: 'Uploaded by Priya Nair', date: 'Nov 18', size: '1.4 MB', read: [['Gross receipts', '$7,410,000'], ['Net income', '$1,060,000']] }
];
export const DOC_TYPES = ['Quote', 'Bank statements', 'Credit report', 'Company record', 'Insurance', 'Tax return', 'Identification', 'Other'];
