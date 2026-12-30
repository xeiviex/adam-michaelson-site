/* Sample data for the Freedom Debt Relief assistant prototype (/fdr/chatgpt/). Everything here is fictional and
   illustrative: the person, the accounts, the balances and the estimate. The numbers are the same ones /fdr/ uses
   (public/dex/model.js), so a $38,800 balance gives about $1,003 a month in minimums against $644 a month for 48 months. */
<<<<<<< HEAD
import * as M from '../../dex/model.js?v=rel1230f';
=======
import * as M from '../../dex/model.js?v=rel1230b';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa
import { BRANDS } from '../../dex/brands.js?v=rel1222f';

export const FDR = BRANDS.fdr;
export const PERSON = { first: 'Jordan', last: 'Rivera', city: 'Lehi', state: 'UT', stateName: 'Utah', address: '1420 Willow Creek Dr', zip: '84043', dob: '03/14/1984', phone: '(801) 555-0142', email: 'jordan.rivera@example.com' };
export const BRAND = { name: 'Freedom Debt Relief', short: 'Freedom', agent: 'Freedom agent', app: 'Freedom app' };
/* The assistant could be any of these; the prototype is drawn in ChatGPT. */
export const ASSISTANTS = ['ChatGPT', 'Muse', 'Grok', 'Instinct'];

/* What the credit check finds. Same four accounts as /fdr/. */
export const FOUND = [
  { id: 'chase', name: 'Chase', kind: 'Credit card', amt: 13300 },
  { id: 'bofa', name: 'Bank of America', kind: 'Credit card', amt: 12500 },
  { id: 'wells', name: 'Wells Fargo', kind: 'Credit card', amt: 3000 },
  { id: 'usbank', name: 'US Bank', kind: 'Credit card', amt: 10000 },
];
export const DEBT_STATED = 25000;      /* what the person says before anything is checked */
export const GOALS = ['Buy a home', 'Travel', 'Retirement', 'A new car', 'Start a business', 'Just be free of it'];
export const HARDSHIPS = ['Lost income', 'Medical bills', 'Family change', 'Higher costs', 'Something else'];

/* Identity questions from the credit file. The last answer is always "None of the above". */
export const ID_QS = [
  ['Which of these streets have you lived on?', ['Oakmont Lane', 'Harbor View Rd', 'Pinecrest Way', 'None of the above']],
  ['Which of these lenders holds an account in your name?', ['Summit Credit Union', 'Lakeshore Bank', 'Prairie Federal', 'None of the above']],
  ['Which of these cars have you owned or leased?', ['2009 Honda Civic', '2014 Ford Escape', '2017 Toyota Tacoma', 'None of the above']],
];

export const BANKS = [
  { id: 'chase', bank: 'Chase', name: 'Total Checking', last4: '4471', balance: 3180.42, primary: true },
  { id: 'ally', bank: 'Ally', name: 'Savings', last4: '9038', balance: 2415.77 },
];

export const lenderIcon = (name) => ({ Chase: 'chase', 'Bank of America': 'bank-of-america' }[name] ? '/fdr/chatgpt/img/' + { Chase: 'chase', 'Bank of America': 'bank-of-america' }[name] + '-icon.png' : null);
export const money = (n, d = 0) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export { M };

export const totalOf = (list) => list.reduce((n, d) => n + M.num(d.amt), 0);
export const LEGAL = FDR.legal;
