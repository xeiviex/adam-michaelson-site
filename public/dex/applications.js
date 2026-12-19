// Session-only simulations. No external submissions, identity data collection or credit pulls.
import { num, budget } from './model.js';
import { h } from './dom.js';

const note = text => h('p', { class: 'ap-note' }, text);
const button = (text, onclick) => h('button', { class: 'btn', type: 'button', onclick }, text);
const cash = n => Math.round(n * 100) / 100;
const rates = { personal: 11.9, auto: 8.5, home: 6.5 };
const terms = { personal: [24,36,48,60], auto: [36,48,60,72], home: [180,240,360] };

export function apply(k, goal, { H, data, product, sheet, field, row, usd, acctName, active, done }) {
  const loan = product.kind === 'loan', home = k === 'home', car = k === 'auto', personal = k === 'personal';
  const ira = k === 'ira', investing = ira || k === 'invest', checking = k === 'checking';
  const title = product.t, s = sheet(title, h('div'));
  const profile = { ...data, ...H.prof };
  const banks = H.accts.filter(a => !a.brokerage);
  const name = [data.first || H.first, data.last].filter(Boolean).join(' ');
  const d = { name, phone: profile.phone, email: profile.email,
    address: [profile.addr,profile.city,profile.state,profile.zip].filter(Boolean).join(', '),
    employment: H.b.employ, housing: Number(String(H.b.housing).replace(/[^0-9.]/g,'')) || 0,
    source: (banks.find(a=>a.bank===H.bank && a.last===H.last) || banks[0]).id, nickname: goal || '', amount: loan ? (home ? 350000 : car ? 25000 : 10000) : investing ? 100 : 25,
    down: home ? 70000 : 3000, term: home ? 360 : car ? 60 : 36, trust: profile.trusted || '',
    property: '120 Maple Lane, Lehi, UT 84043', vehicle: '2025 Toyota Camry', seller: 'Valley Auto',
    gross: H.grossIncome || '', taxes: 320, insurance: 105, other: num(H.b.otherdebt), prior: 0 };
  const stages = loan ? ['Request','Your details','Compare','Apply','Sign'] : ['Setup','Your details','Funding','Review'];
  let complete = false, quote, details, error;
  const value = key => String(d[key] ?? '').trim();
  const input = (key, label, type = 'text', options = {}) => {
    const el = h('input', { type, name: key, class: 'inp', value: value(key), required: true,
      autocomplete: 'off', ...options, oninput: e => { d[key] = e.target.value; } });
    return field(label, el);
  };
  const money = (key,label,min=0,max=9999999) => input(key,label,'number',{ min,max,step:'0.01',inputmode:'decimal' });
  function choose(key,label,opts) {
    const el = h('select',{class:'inp',name:key,required:true,onchange:e=>{ d[key]=e.target.value; }},
      opts.map(x=>h('option',{value:Array.isArray(x)?x[0]:x},Array.isArray(x)?x[1]:x)));
    if (d[key] != null) el.value = d[key];
    if (el.selectedIndex < 0) el.selectedIndex=0;
    d[key]=el.value;
    return field(label,el);
  }
  const consent = t => h('label',{class:'ap-consent'},h('input',{type:'checkbox',required:true}),h('span',null,t));
  const source = label => choose('source',label,banks.map(a=>[a.id,acctName(a)+' · '+usd(a.bal)]));
  const bank = () => banks.find(a=>a.id===d.source);
  const summary = rows => h('div',{class:'ap-summary'},rows.map(([key,v])=>row(key,String(v))));
  const fail = t => { error.textContent=t; error.scrollIntoView({block:'nearest'}); };
  function page(index, heading, nodes, action, next, back) {
    error = h('div',{role:'alert',class:'ap-error'});
    const form = h('form',{class:'ap-form',onsubmit:e=>{
      e.preventDefault();
      if (!complete && s.el.contains(form)) next();
    }},
      h('div',{class:'ap-progress'},stages.map((label,i)=>h('i',{class:i<=index?'filled':''}))),
      h('div',{class:'ap-meta'},'Step '+(index+1)+' of '+stages.length+' · '+stages[index]+' · Simulation'),
      h('h4',null,heading),nodes.filter(Boolean),error,h('button',{type:'submit',class:'btn'},action));
    form.addEventListener('invalid',e=>{
      const panel=e.target.closest('details');
      if(panel) panel.open=true;
    },true);
    const panel=form.querySelector('details');
    if(panel) {
      const preview=panel.nextElementSibling;
      const sync=()=>{preview.hidden=panel.open;panel.querySelector('b').textContent=d.name || 'Your details';
        panel.querySelector('span').textContent=panel.open?'Done':'Edit details';
        preview.replaceChildren(row('Address',d.address),row('Contact',d.email+' · '+d.phone));};
      panel.addEventListener('toggle',sync);
      if(!d.phone||!d.email||!d.address||!d.name) panel.open=true;
    }
    s.set(title,form,{back});
    form.querySelector('h4').tabIndex=-1;
    form.querySelector('h4').focus({preventScroll:true});
  }
  const amount = () => cash(Number(d.amount)-(home||car?Number(d.down):0));
  const schedule = months => {
    const rate = rates[k]/1200, principal = amount();
    const payment = principal*rate/(1-Math.pow(1+rate,-months));
    return {months,payment,total:cash(payment*months),principal};
  };
  function setup() {
    const config = loan ? [
      active && note('New payments can slow debt resolution. Compare them with your current '+usd(H.monthly+H.extra)+' monthly program deposit.'),
      personal && choose('purpose','Loan purpose',['Home improvement','Debt consolidation','Major purchase','Other personal expense']),
      car && choose('condition','Vehicle',['Used','New']),
      home && choose('use','Property use',['Primary residence','Second home','Investment property']),
      money('amount',home?'Purchase price ($)':car?'Out-the-door price ($)':'Amount requested ($)',1000,home?3000000:car?200000:100000),
      !personal && money('down','Down payment ($)'),
      home && note('This sample purchase assumes at least 20% down and no mortgage insurance.'),
      choose('term','Preferred term',terms[k].map(m=>[m,home?m/12+' years':m+' months']))
    ] : [
      note(checking?'No monthly fee or minimum. Debit purchases that exceed your balance are declined.':investing?'Individual cash account. No margin or options. Investments can lose value and are not FDIC insured.':'4.00% sample variable APY. No minimum balance or monthly fee.'),
      ira && choose('ira','Retirement account',['Traditional IRA','Roth IRA']),
      ira && note('Traditional contributions may be deductible. Roth contributions use after-tax money and eligibility depends on income.'),
      checking && choose('card','Debit card',['Mail to my confirmed address','No debit card']),
      !investing && input('nickname','Account nickname (optional)','text',{required:false,maxlength:32}),
      investing && choose('objective','Investment objective',['Long-term growth','Income','Capital preservation']),
      investing && choose('risk','Comfort with market declines',['Low','Moderate','High']),
      investing && choose('horizon','When might you need this money?',['Over 10 years','5–10 years','Under 5 years']),
      investing && choose('experience','Investment experience',['New investor','Some experience','Experienced']),
      investing && note('Opening funds stay in cash until you choose investments. No securities are purchased here.')
    ];
    page(0,loan?'What do you need?':'Make it yours',[
      note('Use sample information only. Nothing leaves this demo.'),...config
    ],'Review my details',()=>{
      if (loan && amount()<1000) return fail('Leave at least $1,000 to finance.');
      if (home && Number(d.down)<Number(d.amount)*.2) return fail('Use a down payment of at least 20% in this example.');
      identity();
    });
  }
  function identity() {
    page(1,'Confirm what we have',[
      note('From enrollment · Use sample details only. Changes here do not edit your profile.'),
      summary([['Date of birth',data.dob?'On file · '+String(data.dob).slice(-4):'Sample verified'],['Tax ID','On file · simulated verification']]),
      h('details',{class:'ap-details'},
        h('summary',null,h('b',null,d.name),h('span',null,'Edit details')),
        input('name','Legal name','text',{pattern:'.*\\S.*'}),input('address','Residential address'),input('email','Email','email'),
      input('phone','Mobile phone','tel',{pattern:'(?:[^0-9]*[0-9]){10,15}[^0-9]*'}),
      ),
      summary([['Address',d.address],['Contact',d.email+' · '+d.phone]]),
      (loan||investing) && input('employment','Employment status'),
      loan && note('Your budget lists '+usd(Number(String(H.b.income).replace(/[^0-9.]/g,'')))+' monthly take-home pay. Enter annual income before taxes separately.'),
      loan && money('gross','Gross annual income ($)',1),
      loan && money('housing','Monthly housing payment ($)'),
      loan && money('other','Other required monthly debt payments ($)'),
      home && input('property','Property address'),
      home && money('taxes','Estimated monthly property tax ($)'),
      home && money('insurance','Monthly homeowners insurance ($)'),
      investing && choose('income','Annual income range',['Under $50,000','$50,000–$99,999','$100,000 or more']),
      investing && input('trust','Trusted contact and phone (optional)','text',{required:false}),
      investing && note('A trusted contact can help us reach you and cannot trade or move money.'),
      investing && consent('I am not a securities professional or a control person of a public company in this example.'),
      !loan && consent('I confirm U.S. tax residency, the taxpayer ID on file and no backup withholding for this sample account.'),
      consent(loan?'I confirm my details and authorize a simulated soft credit check for estimates. No real inquiry will occur.':'I confirm my details and authorize the simulated identity check.')
    ],loan?'Compare payments':'Choose funding',()=>{
      if (!value('name')||!value('address')||((loan||investing)&&!value('employment'))||(home&&!value('property'))) return fail('Complete the required details.');
      if(loan) compare(); else funding();
    },setup);
  }
  function compare() {
    const impact=h('div',{class:'ap-impact','aria-live':'polite'});
    function updateImpact() {
      const payments=H.records.reduce((sum,r)=>sum+(r.monthly || 0),0);
      const replacesHousing=home && d.use==='Primary residence';
      const left=budget({...H.b,housing:replacesHousing?0:d.housing,otherdebt:d.other}).left
        - (active ? H.monthly+H.extra : 0) - payments - schedule(+d.term).payment
        - (home ? +d.taxes + +d.insurance : 0);
      impact.replaceChildren(summary([['Estimated monthly '+(left<0?'shortfall':'remaining'),usd(Math.abs(left))]]),
        note('Uses your take-home budget, existing payments and this loan.'+(replacesHousing?' Replaces current housing with principal, interest, tax and insurance.':'')+(left<0?' Consider a smaller amount before continuing.':'')));
    }
    updateImpact();
    const cards = terms[k].map(m=>{
      const q=schedule(m);
      return h('label',{class:'ap-option'},h('input',{type:'radio',name:'term',value:m,checked:+d.term===m,onchange:()=>{d.term=m;updateImpact();}}),
        h('span',null,h('b',null,home?m/12+' years':m+' months'),h('small',null,usd(q.total-q.principal)+' interest')),
        h('strong',null,usd(q.payment),h('small',null,'per month')));
    });
    page(2,'Choose a payment',[
      note(usd(amount())+' financed · '+rates[k].toFixed(2)+'% sample fixed APR · no lender fees. Estimates only.'),
      ...cards,home && note('Principal and interest only. Taxes and insurance add '+usd(+d.taxes + +d.insurance)+' monthly.'),
      impact, note('A soft check is simulated. You have not submitted an application yet.')
    ],'Continue with this term',()=>{quote=schedule(+d.term);application();},identity);
  }
  function costs() {
    const q=quote;
    return [['Amount financed',usd(q.principal)],['Fixed rate / APR',rates[k].toFixed(2)+'%'],['Term',q.months+' months'],
      ['Principal & interest',usd(q.payment)+'/mo'],['Finance charge',usd(q.total-q.principal)],['Total payments',usd(q.total)],
      ...(home?[['With tax & insurance',usd(q.payment + +d.taxes + +d.insurance)+'/mo'],['Estimated cash to close',usd(+d.down + q.principal*.02)]]:[])];
  }
  function application() {
    page(3,home?'Review your loan estimate':'Review your application',[
      summary([['Applicant',d.name],[home?'Property':car?'Vehicle type':'Purpose',home?d.property:car?d.condition:d.purpose],...costs()]),
      home && note('Sample purchase only. Cash to close includes your down payment and 2% estimated third-party costs. The home secures the loan. Actual costs and disclosures vary.'),
      personal && source('Deposit proceeds into'),
      car && input('vehicle','Year, make and model'),car && input('seller','Selling dealer'),
      car && consent('Attach the sample purchase order, vehicle ID and proof of insurance.'),
      note('Demo verification uses sample identity, income and bank records. No documents or credentials needed.'),
      consent('I confirm the information and agree to electronic delivery.'),
      consent('I authorize a simulated hard credit inquiry and submit this application. A real inquiry could affect my credit.'),
      home && consent('I intend to proceed with this sample mortgage.')
    ],'Submit application',()=>{
      if(car&&(!value('vehicle')||!value('seller'))) return fail('Enter a vehicle and dealer.');
      H.grossIncome=d.gross;
      details=[['Applicant',d.name],['Disbursement',personal?acctName(bank()):car?d.seller:'Closing agent'],
        ...(personal?[['Purpose',d.purpose]]:car?[['Vehicle',d.vehicle],['Down payment',usd(+d.down)]]:[['Property',d.property],['Down payment',usd(+d.down)]]),...costs()];
      sign();
    },compare);
  }
  function sign() {
    page(4,home?'Review closing disclosure':'Review the loan agreement',[
      note('Simulated approval · No real credit decision. Identity and income checks completed in the demo.'),
      home && note('Time jump • The demo assumes appraisal, title, insurance and underwriting are complete and the three-business-day disclosure period has passed. Real closing requires separate documents and may require notarization.'),
      car && note('Sample vehicle and insurance verified. The vehicle secures this loan. Funds go directly to the dealer.'),
      summary(details),
      note('Sample fixed monthly payments begin one month after funding. No origination fee or prepayment penalty. Late payments may affect credit.'+(home||car?' Missed payments may result in loss of the collateral.':'')),
      consent('I accept these sample terms and electronically sign as '+d.name+'.')
    ],home?'Simulate closing':'Sign and fund demo loan',finish);
  }
  function funding() {
    page(2,'Choose your opening deposit',[
      source('From your linked accounts'),money('amount',ira?'2026 contribution ($)':'Opening deposit ($)',investing?5:0),
      note(investing?'$5 minimum in this example. Cash remains uninvested.':'You can open with $0 and fund later.'),
      ira && money('prior','2026 contributions to other traditional and Roth IRAs ($)'),
      ira && money('earned','2026 eligible compensation ($)'),
      ira && note('This example uses the 2026 individual limit of $7,500 across IRAs, without catch-up or spousal contributions. Roth income restrictions may reduce eligibility.'),
      ira && consent('I confirm that I qualify for this contribution, including any Roth income limits.'),
      ira && input('beneficiary','Beneficiary name (optional)','text',{required:false})
    ],'Review account',()=>{
      if (+d.amount>bank().bal) return fail('Choose a smaller deposit or another funding account.');
      const prior = H.accts.filter(a=>a.type==='ira').reduce((sum,a)=>sum+a.bal,0);
      if (ira && cash(+d.prior+prior+Number(d.amount))>Math.min(7500,+d.earned)) return fail('This exceeds the remaining compensation or contribution limit for the example, including IRAs opened here.');
      review();
    },identity);
  }
  function review() {
    details=[['Owner',d.name],['Account',ira?d.ira:title],['Address',d.address],['Email',d.email],
      ...(investing?[['Objective',d.objective],['Risk tolerance',d.risk],['Horizon',d.horizon],['Trusted contact',d.trust||'None']]:[['Nickname',d.nickname||title]]),
      ...(ira?[['Contribution year','2026'],['Beneficiary',d.beneficiary||'Not designated']]:[]),
      ...(checking?[['Debit card',d.card]]:[]),...(k==='savings'?[['Variable APY','4.00% sample']]:[]),
      ['Opening deposit',usd(+d.amount)],...(+d.amount?[['From',acctName(bank())],['Balance after transfer',usd(cash(bank().bal-d.amount))]]:[])];
    page(3,'Review and open',[
      summary(details),
      note(investing?'Individual cash brokerage · No monthly account fee. Fund expenses may apply. Cash and investments in this demo carry no bank insurance or return guarantee.':'Individual account · $0 monthly fee, no minimum balance. No overdraft coverage. Transfers use the selected linked account.'),
      ira && note('The sample custodial agreement covers retirement savings. Withdrawals may incur taxes and penalties.'),
      consent('I agree to the sample '+(ira?'IRA custodial and brokerage':investing?'cash brokerage':'deposit account')+' agreement, fees, privacy terms and electronic statements.'),
      +d.amount>0 && consent('I authorize the simulated transfer of '+usd(+d.amount)+' from '+acctName(bank())+'.'),
      consent('I electronically sign as '+d.name+' for this demo.')
    ],'Open account',finish,funding);
  }
  function finish() {
    const src = bank(), v = +d.amount;
    if (!loan && v>src.bal) return fail('The source balance changed. Go back and update the deposit.');
    complete=true;
    const ref='DEMO-'+String(10000+H.seq++);
    const post=(acct,amt,desc,transfer=true)=>{
      acct.bal=cash(acct.bal+amt);
      H.tx.push({id:H.seq++,acct:acct.id,date:new Date(),desc,amt,cat:transfer?'Transfer':'Loan proceeds',status:'Posted',transfer});
    };
    let message;
    if (loan) {
      if (personal) post(src,quote.principal,'Personal loan proceeds',false);
      message=usd(quote.principal)+' sent to '+(personal?acctName(src):car?d.seller:'the closing agent')+' in this simulation.';
    } else {
      const account={id:'a'+H.seq++,bank:H.B.short||H.B.name,name:ira?d.ira:value('nickname')||title,
        last:String(1000+(H.seq*37)%9000),bal:0,type:k,own:true,brokerage:investing};
      H.accts.push(account);
      if(v) {post(src,-v,'Transfer to '+account.name);post(account,v,'Opening deposit from '+src.name);}
      details.push(['Account number','••'+account.last]);
      message=account.name+' ••'+account.last+' is open with '+usd(v)+(investing?' in cash.':'.');
    }
    const record={ref,monthly:loan?quote.payment+(home?+d.taxes + +d.insurance:0):0,title:ira?d.ira:title,loan,details,status:loan?(home?'Closed':'Funded'):'Open',message};
    H.records.unshift(record);
    s.set(title,h('div',{class:'ap-form'},h('div',{class:'ap-meta'},'Simulation complete · '+ref),
      h('h4',null,loan?(home?'Closing complete':'Loan funded'):'Account opened'),note(message),
      note('Find your confirmation in Documents for this session. No real application, transfer or credit inquiry took place.'),
      button('View accounts',()=>{s.close(); done();})));
  }
  setup();
}
