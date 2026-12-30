<<<<<<< HEAD
import {bankMark} from './banks.js?v=fdrtest8';
import {celebrate} from './celebrate.js?v=1';
import {ico,money} from './common.js?v=fdrtest8';
import {esc,sleep,reduced} from './dom.js?v=fdrtest8';
import {plaidLink} from './connect.js?v=fdrtest8';
window.DEX.product=true;
const {productQuestion,productReset,productAccount}=await import('./dex.js?v=fdrtest8');
=======
import {bankMark} from './banks.js?v=fdrtest4';
import {celebrate} from './celebrate.js?v=1';
import {ico,money} from './common.js?v=fdrtest4';
import {esc,sleep,reduced} from './dom.js?v=fdrtest4';
import {plaidLink} from './connect.js?v=fdrtest4';
window.DEX.product=true;
const {productQuestion,productReset,productAccount}=await import('./dex.js?v=fdrtest4');
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa
const products={
 home:['Home financing','Mortgage, home equity line or refinance','home',['Purchase mortgage','HELOC','Mortgage refinance']],
 auto:['Auto loan','Buy a new or used car','bag'],
 card:['Credit card','Access a revolving credit line','card'],
 personal:['Personal loan','Consolidate debt or cover a large expense','debt'],
 business:['Business financing','Working capital, expansion or equipment','career',['SBA 7(a) loan','Business line of credit','Equipment loan']],
 checking:['Checking','Manage spending and direct deposits','card'],
 savings:['Savings','Put money aside for a goal','shield'],
 market:['Money market','Save with flexible access to cash','bag'],
 ira:['IRA','Choose a retirement account','sparkle',['Traditional IRA','Roth IRA']],
 brokerage:['Individual brokerage','Invest for a longer horizon','list']
};
const peaks={home:['Buy a home',40000],car:['Buy a car',12000],career:['Grow my business',20000],trip:['Take a dream trip',4500],retire:['Retire comfortably',500000],reserve:['Build an emergency fund',6000]};
const rows=ar=>'<dl class="xpRows">'+ar.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';
const check=t=>'<label class="xpCheck"><input type="checkbox" required>'+t+'</label>';
const save=s=>sessionStorage.setItem('achieve-demo',JSON.stringify(s));
const goals=(list)=>list.map((g,i)=>`<label>Peak ${i+1} · ${['First goal','Next up','On the horizon'][i]}<select name="peak${i}" required><option value="">Choose a goal</option>${Object.entries(peaks).map(([k,[title]])=>`<option value="${k}" ${g===k?'selected':''}>${title}</option>`).join('')}</select></label>`).join('');
export function account(s){
 if(s.loan&&!s.line&&s.balance)peaks.paydown=['Pay off my loan',s.amount];
 const manual=sessionStorage.getItem('achieve-manual')==='1';sessionStorage.removeItem('achieve-manual');return productAccount(s,peaks,manual);
}
function loanIntent(text){
 const t=text.toLowerCase().replace(/[’'-]/g,' ');
 const matches=(re)=>re.test(t);
 if(matches(/\b(equipment|machinery|excavator|tractor|forklift|commercial oven|cnc)\b/))return ['business','Let’s look at equipment financing. We’ll use the supplier’s invoice to work out how much to finance.',2];
 if(matches(/\bsba\b|small business administration/))return ['business','Let’s explore an SBA loan. I’ll ask about your business and walk you through the documents.',0];
 if(matches(/working capital|business (line|credit)|payroll|inventory/))return ['business','A business credit line could help cover expenses between payments. Let’s check what fits your cash flow.',1];
 if(matches(/car repairs?|fix my car|repair my (car|truck)|auto repairs?/))return ['personal','For a repair bill, a personal loan could help cover the work without financing another vehicle.',null,'Other'];
 if(matches(/business|startup|company|restaurant|expand my|open a (shop|store|bakery)/))return ['business','For your business, the type of financing depends on how you’ll use the money.'];
 if(matches(/heloc|home equity|equity in my/))return ['home','Let’s look at a home equity line of credit. You can compare what it would cost to borrow against your home.',1];
 if(matches(/refinanc|refi\b/) && matches(/home|house|mortgage|property/))return ['home','Let’s look at refinancing your mortgage and compare the payments and total cost.',2];
 if(matches(/debt|consolidat|pay (off|down).*cards?|credit card (balance|bill)|high interest/))return ['personal','It sounds like you want to simplify your payments. Let’s compare the cost of a personal loan with what you owe today.',null,'Debt consolidation'];
 if(matches(/\b(car|auto|vehicle|truck|suv|van|jeep|tesla|sedan|tacoma|hybrid|pickup)\b/))return ['auto','Let’s look at an auto loan. We can start with your budget and get the vehicle details later.'];
 if(matches(/renovat|remodel|kitchen|roof|home improvement|repair.*(home|house)|bathroom/))return ['personal','For home improvements, we can start with an unsecured personal loan. You won’t need to put your home up as collateral.',null,'Home improvement'];
 if(matches(/(buy|purchase|first|new|down payment).*(house|home|condo)|purchase mortgage/))return ['home','Buying a home is a big step. Let’s see what a purchase mortgage could look like for you.',0];
 if(matches(/mortgage|house|home|property/))return ['home','Let’s narrow down the kind of home financing you need.'];
 if(matches(/credit card|cash back|rewards|everyday (purchases|spending)/))return ['card','Let’s compare credit cards. I’ll ask about your income first, then what matters most in a card.'];
 if(matches(/personal loan|wedding|vacation|medical|bills?|emergency|moving|furniture|purchase|expenses|dental/))return ['personal','A personal loan could spread that expense over time. Let’s see what the monthly payment might look like.',null,'Other'];
 return null;
}

export function start(path){
 const loan=path==='borrow',keys=Object.keys(products).slice(...(loan?[0,5]:[5]));
 let key=new URLSearchParams(location.search).get('product'),i=keys.includes(key)?1:0;
 if(!i)key='';
 const entryProduct=key;
 if(loan){key='';i=0}
 let reply='',clarify=false;
 let d={},bank='Chase Checking ••4821',version=0;
 const defaultKey=loan?'personal':'savings';
 const style=document.createElement('style');
 style.textContent=`
  .lnPair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}


  .lnLiv div{padding:16px 20px;background:#f2f2fb;border-radius:18px 18px 18px 4px}
  .lnOffer,.lnScan,.lnDoc{border:1px solid #dee3ef;border-radius:20px;padding:clamp(15px,3vw,26px);box-shadow:0 6px 28px #12245109}

  .lnOffer .xpRows dd{font-variant-numeric:tabular-nums}
  .lnOffer header,.lnScan{display:flex;align-items:center;gap:14px;font-size:21px}
  .lnOffer img{width:40px;height:40px;object-fit:contain}
  .lnOffer .xpRows{margin:12px 0 22px}
  .lnOffer .xpRows div:nth-child(4){font-size:1.1em;color:var(--ind)}
  .lnScan{flex-direction:column;background:#f7f8fd;font-size:17px}
  .lnScan>div{display:grid;place-items:center;width:144px;height:174px;border-radius:50%;background:var(--ind-t);color:var(--ind);position:relative;overflow:hidden}
  .lnScan.busy>div:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 46%,#22ac91 50%,transparent 52%);animation:lnPass 1s alternate infinite}
  @keyframes lnPass{from{transform:translateY(-44%)}to{transform:translateY(44%)}}
  @media(prefers-reduced-motion:reduce){.lnScan.busy>div:after{animation:none}}
  .lnDoc{align-items:center;padding:16px;cursor:pointer;border-radius:14px}
  .lnDoc small{margin-left:auto;color:var(--ind)}
  .lnDoc:has(:checked){background:#effaf6;border-color:#97d5be}
  .lnSignature{display:none;font:italic 32px Georgia;border-bottom:1px solid #a5b1c5;padding:12px}
  .xpCheck:has(:checked)+.lnSignature{display:block}
  .lnSummit{position:relative;background:url(/fdr/test/dex/summit.webp) 75% center/cover;border-radius:22px;height:clamp(210px,32vh,330px)}
  .ln [role=alert]:empty{display:none}
  @media(max-width:560px){.lnPair{grid-template-columns:1fr}.ln .xpRows{font-size:14px}.ln .xpRows dd{max-width:62%}.ln .xpPick{width:100%}}

 .pathFields .xpRows div:has([data-profile]){display:grid;grid-template-columns:32% minmax(0,1fr);align-items:baseline}
 .pathFields .xpRows div dd[data-profile]{margin:0;max-width:none;width:100%;direction:ltr;text-align:left;overflow-wrap:anywhere}
 .pathFields dd[data-profile]{display:grid;grid-template-columns:minmax(0,1fr)}
 .pathFields dd[data-profile]::before{content:attr(data-profile);visibility:hidden;grid-area:1/1}
 .pathFields dd[data-profile]>span{grid-area:1/1}
 .pathFields :is(input,textarea,select){direction:ltr;text-align:left}
 .pathFields{display:grid;gap:16px;min-width:0}
 .pathFields label:not(.check){display:grid;gap:6px;font-size:14px;font-weight:500;min-width:0}
 .pathFields .inp{width:100%;min-width:0}
 .pathFields .opt{width:100%;padding-block:14px}
 .pathFields .opt .ico:first-child{display:none}
 .pathFields .opt span:nth-child(2){flex:1}
 .pathFields .opt small{font-size:14px}
 .pathFields .xpRows div{flex-wrap:wrap;padding:10px 0}
 .pathFields .xpRows dd{margin-left:auto}
 .pathFields .lnDoc{align-items:center}
 .pathFields [role=alert]{color:var(--bad)}
 .pathFields [role=alert]:empty{display:none}
 .pathFields p{line-height:1.5;font-size:15px;color:var(--mut)}
 .pathFields .lnOffer header{display:flex;align-items:center;gap:12px}
 .pathFields .lnOffer .btn{margin-top:12px}
 .pathFields .lnLiv{display:none}
 @media(max-width:560px){.pathFields .lnPair{grid-template-columns:1fr}.pathFields .lnOffer{padding:12px}.pathFields .xpRows{font-size:14px}}
 `;
 document.head.append(style);
 function groupSteps(steps,types){
  const extra=types?1:0;
  const plan=loan?[['Get started','Choose your financing',1+extra],['Your finances','Explore your options',2],['Verify you','Confirm your identity',2],['Credit check','See where you stand',2],['Your offers','Compare lenders',2],['Finalize','Sign and set your goals',2]]:
    [['Get started','Choose an account',1+extra],['Account setup','Personalize your account',1],['Verify you','Confirm your details',1],['Your goals','Plan your next peaks',1],['Funding','Link your bank',1],['Open account','Review and sign',1]];
  let n=0;
  return plan.map(([label,goal,size],id)=>({label,goal,id,subs:Array.from({length:size},()=>[n,steps[n++]])}));
 }
 function jump(to){
  version++;reply='';clarify=false;productReset();
  if(to===0){key='';d={}}
  else if(!key)key=defaultKey;
  if(to>1&&products[key]?.[3]&&!d.type)d.type=products[key][3][0];
  i=to;
  if(!loan&&to>1){d={peak0:'reserve',peak1:'trip',peak2:'retire',target:6000,amount:500,objective:'Income',risk:'Moderate',...d}}
  draw();
 }
 function draw(){return loan?loanDraw():depositDraw()}
 function depositDraw(){
  const [title,hint,icon,types]=products[key]||[],name=d.type||title||'Open an account',invest=['ira','brokerage'].includes(key);
  const steps=['Choose an account',...(types?['Retirement plan']:[]),'Account preferences','Personal information','Three peaks','Opening transfer','Agreement'];
  const isType=types&&i===1,stage=i-(types&&i>1?1:0);
  const field=(k,label,v,min=1)=>`<label>${label}${Array.isArray(v)?'<select name="'+k+'">'+v.map(x=>'<option>'+x+'</option>').join('')+'</select>':'<input required type="number" min="'+min+'" max="10000000" name="'+k+'" value="'+esc(v)+'">'}</label>`;
  const amount=+d.amount,metrics=[['Initial funding',money(amount)],...(invest?[['Investment','Uninvested cash'],['Objective',d.objective],['Risk tolerance',d.risk]]:[['Variable APY',key==='checking'?'0%':'3.5%'],['Monthly fee','$0']])];
  let heading,sub='',content='',cta='Continue';
  if(!i||isType){
   heading=isType?'Which retirement plan?':'Which account fits your plans?';
   sub=isType?hint:'Choose an account to get started.';
   content=(isType?types:keys).map(k=>{const [a,b,c]=isType?[k,'',icon]:products[k];return `<button class="xpPick" type="button" data-pick="${k}">${ico(c,24)}<span>${a}<small>${b}</small></span>${ico('chevR',18)}</button>`}).join('');
   cta='';
  }else if(stage===1){
   heading='Set up your '+name+'.';
   content= invest?field('objective','Investment objective',['Long-term growth','Income','Capital preservation'])+field('risk','Risk tolerance',['Moderate','Conservative','Aggressive'])+field('horizon','Time horizon',['10+ years','5–10 years','Under 5 years'])+(key==='ira'?check('Assume this applicant is eligible to contribute.'):''):'';
 if(!invest)content=field('use','How will you use this account?',key==='checking'?['Daily spending','Household bills','Direct deposit']:['Emergency fund','Planned purchase','Long-term savings'])+field('preference',key==='checking'?'Debit card':'Savings plan',key==='checking'?['Digital and physical','Digital only']:['One-time deposit','Set up recurring transfers later']);

  }else if(stage===2){
   heading='Confirm your information.';
   sub='Review the details we have on file.';
   content=rows([['Applicant','Jordan Rivera'],['Date of birth','May 8, 1989'],['Residence','Lehi, UT'],['Tax ID','••• •• 0142'],['Email','jordan.rivera@example.com']])+field('job','Employment',['Employed','Self-employed','Retired','Other'])+field('income','Annual income ($)',95000,0)+check('Confirm identity and tax information.');
  }else if(stage===3){
   heading='What’s your first peak?';sub='Choose your main goal, then two more to follow.';
   content=goals(invest?['retire','reserve','trip']:['reserve','trip','retire'])+field('target','First goal target ($)',invest?500000:6000);
  }else if(stage===4){
   heading='Fund your new account.';sub='Choose a linked bank and an opening amount.';
   content=rows([['Linked bank',bank]])+'<button type="button" class="lnk xpLink">Change bank</button>'+field('amount','Opening transfer ($)',500);
  }else{
   heading='Review your new account.';sub='Check your opening deposit and account terms.';
   content=rows([['Product',name],['Applicant','Jordan Rivera'],...(d.use?[['Purpose',d.use]]:[]),...metrics,['Transfer from',bank],['First peak',peaks[d.peak0][0]]])+'<p>'+(invest?'Cash remains uninvested until you place an order. Investments can lose value.':'Individual account with electronic statements. No overdraft coverage.')+'</p>'+check('I agree to the account terms and authorize the opening transfer.')+check('Sign electronically as Jordan Rivera.');
   cta='Open account';
  }
  return present({name,heading,sub,content,cta,steps,types,isType,stage,invest,metrics});
 }
 function loanDraw(){
  const [title,,glyph,types]=products[key]||[];
  const name=d.type||title||'Get a loan';
  const home=key==='home',auto=key==='auto',biz=key==='business',card=key==='card';
  const sba=name==='SBA 7(a) loan',equipment=name==='Equipment loan',heloc=name==='HELOC',line=card||heloc||name==='Business line of credit';
  const detail=sba?'SBA documents':equipment?'Equipment & invoice':auto?'Vehicle details':home?'Property details':biz?'Business details':card?'Card preferences':'Loan details';
  const steps=['Purpose',...(types?['Financing type']:[]),'Financial profile','Your options','Identity','Liveness check','Credit permission','Qualification',detail,'Compare offers','Review & sign','Finish'];
  const stage=i-(types&&i>=2?1:0),isType=types&&i===1;
  const principal=+(d.amount|| (home?heloc?60000:320000:auto?28000:card?8000:equipment?75000:sba?250000:biz?50000:18000));
  const pick=(v,t,desc,icon)=>`<button type="button" class="xpPick" data-pick="${v}">${ico(icon==='career'?'bag':icon,24)}<span>${t}<small>${desc}</small></span>${ico('chevR',18)}</button>`;
  const field=(k,label,v,min=0,max=10000000)=>`<label>${label}${Array.isArray(v)?`<select name="${k}">${v.map(x=>`<option ${x===d[k]?'selected':''}>${esc(x)}</option>`).join('')}</select>`:`<input required autocomplete="off" data-1p-ignore data-form-type="other" name="${k}" value="${esc(d[k]??v)}" ${typeof v==='number'?'type="number" min="'+min+'" max="'+max+'"':'maxlength="80"'}>`}</label>`;
  const pair=(...a)=>'<div class="lnPair">'+a.join('')+'</div>';
  const liv=t=>'<div class="lnLiv">'+t+'</div>';
  const proof=items=>items.map(t=>'<label class="xpCheck lnDoc"><input type="checkbox" required><span>'+t+'</span><small>Attach</small></label>').join('');
  const bankNames=biz||home?['U.S. Bank','Bank of America','PNC']:card?['Chase','Capital One','Citi']:auto?['PNC','Truist','Bank of America']:['PNC','Truist','U.S. Bank'];
  const monthlyIncome=+d.income/12,ratio=+d.debt/monthlyIncome;
  const rate=(card?19.49:heloc?8.25:home?6.375:auto?6.49:sba?10.25:equipment?8.25:biz?10.5:10.99)
    +(d.score==='760 or higher'?-.5:d.score==='670–699'?1.5:d.score==='Below 670'?4:0)+(ratio>.36?1:0)+(auto&&d.condition==='Used'?1:0);
  const terms=home?[360,240,180]:sba?[120,84,60]:equipment?[84,60,48]:[60,48,36];
  const dollars=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD'});
  const offers=bankNames.map((lender,j)=>{
   const apr=+(rate-j*(line?.5:.25)).toFixed(3),r=apr/1200,n=terms[j];
   const payment=line?0:+(principal*r/(1-(1+r)**-n)).toFixed(2);
   const metrics=[['Lender',lender],[line?'Credit limit':'Amount financed',money(principal)],[line?'Variable APR':'Fixed APR',apr+'%'],...(line?
    [['Initial balance','$0'],['First payment','$0 without draws'],['Interest per month on '+money(Math.min(1000,principal)),money(Math.min(1000,principal)*r)],['Billing','Monthly'],['Term',card?'Revolving':heloc?'10 years to draw, 20 to repay':'12 months, then review']]:
    [['Term',n+' months'],['Monthly payment',dollars(payment)],['Total interest',dollars(payment*n-principal)],['Total payments',dollars(payment*n)]]),['Fees','$0']];
   return {lender,apr,n,payment,metrics};
  });
  const chosen=offers[d.choice||0];
  let heading,sub='',content='',cta='Continue';
  if(!i&&!clarify){
   heading='What would you like to do with the money?';
   const example=({auto:'I need a reliable car for my commute. I’m looking at a used SUV.',business:'I want to buy new equipment for my business.',home:'We’re ready to buy our first home.',card:'I’d like a credit card for everyday purchases.'})[entryProduct]||'I want to pay off a few high-interest credit cards and have just one monthly payment.';
   content='<textarea class="inp ta" name="reason" aria-label="Loan purpose" maxlength="500" required rows="3" placeholder="I’d like to…">'+example+'</textarea>';
   cta='Send';
  }else if(!i||isType){
   heading=isType?'Which fits your plans?':'What would you like to do?';
   content=
    (isType?types.map((v,j)=>pick(v,v,(home?['Buy a home','Borrow against your equity','Replace your current mortgage']:['Expand an established business','Cover recurring expenses','Buy machinery or vehicles'])[j],glyph)):
    keys.map((v,j)=>pick(v,['Buy or refinance a home','Buy a car','Pay for everyday purchases','Consolidate debt or cover a big expense','Grow my business'][j],products[v][0],products[v][2]))).join('');
   cta='';
  }else if(stage===1){
   heading='Let’s start with the numbers.';
   sub='Estimates are fine. No personal details or credit check yet.';
   content=field('amount',line?'Desired credit limit ($)':'How much do you need? ($)',principal,500,card?50000:auto?150000:key==='personal'?50000:sba?5000000:2000000)
    +pair(field('income','Annual income before tax ($)',home?145000:96000,1),field('debt','Monthly debt payments ($)',850))
    +field('score','Estimated credit score',['700–759','760 or higher','670–699','Below 670','I’m not sure'])
    +field('work','Employment',['Employed','Self-employed','Retired','Other'])
    +(biz?pair(field('sales','Annual business revenue ($)',850000,1),field('years','Years in business',6)): '');
   cta='Check my options';
  }else if(stage===2){
   heading='We have options to explore.';
   content=liv('Before we show personalized terms, we’ll confirm your identity and ask permission for a soft credit check.')+
    rows([['Financing',name],['Requested',money(principal)],['Monthly income',money(monthlyIncome)],['Current debt-to-income ratio',Math.round(ratio*100)+'%']]);
   cta='Verify my identity';
  }else if(stage===3){
   heading='Confirm your identity.';
   sub='Review your details before we verify your identity.';
   content=rows([['Full name','Jordan Rivera'],['Mobile','(801) 555-0142'],['Email','jordan.rivera@example.com'],['Date of birth','May 8, 1989'],['Address','1420 Willow Creek Dr, Lehi, UT 84043'],['Social Security number','•••-••-0142']])+check('Confirm my name, date of birth and contact information.')+check('Use the SSN ending in 0142 to verify identity.');
  }else if(stage===4){
   heading='A quick face check.';
   sub='Center your face and turn slightly to the right.';
   content='<div class="lnScan"><div>'+'<svg width="84" height="96" viewBox="0 0 84 96" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><ellipse cx="42" cy="41" rx="28" ry="35"/><path d="M30 34v3m24-3v3M33 54q9 8 18 0M6 94q36-23 72 0"/></svg>'+'</div><strong>Photo ID · Jordan Rivera</strong><span role="status">Ready to verify</span></div>';
   cta='Start face check';
  }else if(stage===5){
   heading='Check your credit';
   content=liv('Identity verified. A soft credit check won’t affect your credit score.')+
    '<div data-authorization></div>'+check('I agree to the credit authorization above.');
   cta='Check my credit (no score impact)';
  }else if(stage===6){
   heading='You’re prequalified!';
   sub='Final approval is subject to underwriting.';
   content=liv('We found three options. Let’s confirm a few details before you compare them.')+rows([['Identity','Verified'],['Soft credit check','Complete'],['Product',name],['Requested amount',money(principal)]]);
   cta='Continue to '+detail.toLowerCase();
  }else if(stage===7){
   heading=detail;sub='Confirm the details for your financing.';
   const business=field('company','Business name','Summit Workshop LLC')+pair(field('entity','Legal structure',['LLC','Corporation','Partnership','Sole proprietor']),field('ownership','Ownership (%)',100,1,100));
   content=auto?field('vin','Vehicle identification number (VIN)','1HGCM82633A004352').replace('maxlength="80"','maxlength="17" pattern="[A-HJ-NPR-Za-hj-npr-z0-9]{17}"')+
    pair(field('condition','Condition',['New','Used']),field('price','Sale price ($)',principal+4000,principal))+field('seller','Dealer or seller','Valley Auto')+rows([['Financing',money(principal)]])+'<p data-down></p>':
    home?field('property','Property address','120 Maple Lane, Lehi, UT')+field('value','Property value ($)',Math.ceil(principal*1.4),principal)+(heloc?field('lien','Existing mortgage ($)',Math.round(principal*.2)):name==='Mortgage refinance'?field('payoff','Existing payoff ($)',principal,0,principal):'')+field('occupancy','Occupancy',['Primary residence','Second home','Investment'])+proof(['Income records and bank statements',name==='Purchase mortgage'?'Purchase agreement':'Current mortgage statement']):
    biz?business+(equipment?field('machine','Equipment, model and year','2026 CNC milling machine')+field('vendor','Supplier','Mountain Machinery')+pair(field('condition','Condition',['New','Used']),field('price','Invoice total ($)',principal+5000,principal))+proof(['Itemized supplier invoice','Equipment specifications and serial number']):
    field('purpose','Use of funds',['Expansion','Working capital','Inventory','Refinancing'])+proof(sba?['SBA Form 1919 · Borrower information and disclosures','Ownership schedule, affiliates and guarantor IDs','Formation records, licenses and operating agreement','Business and personal tax returns · 3 years','Year-to-date profit and loss and balance sheet','Debt schedule and business bank statements','Personal financial statements · Form 413','Business plan, projections and use of proceeds','Lease, collateral schedule and applicable purchase contracts']:['Business bank statements','Tax returns and financial statements'])):
    card?field('use','What matters most?',['Cash back','Travel rewards','Low interest']):(d.purpose?rows([['Purpose',d.purpose]]):field('use','Purpose',['Debt consolidation','Home improvement','Major purchase','Other']))+field('housing','Monthly housing cost ($)',1550);
   cta='Compare offers';
  }else if(stage===8){
   heading='Compare your three offers.';
   sub='Compare estimated costs side by side. Rates are estimates, not lender commitments.';
   content=offers.map(({lender,metrics},j)=>`<article class="lnOffer"><header>${bankMark(lender==='U.S. Bank'?'US Bank':lender).outerHTML}<strong>${lender}</strong></header>${rows(metrics.slice(1))}<button type="button" class="xpNext" data-offer="${j}">Select ${lender} ${ico('chevR',16)}</button></article>`).join('');
   cta='';
  }else if(stage===9){
   heading='Review and sign.';
   sub='Check your payment schedule and terms before signing.';
   content='<h3>'+name+' agreement</h3>'+rows([['Borrower','Jordan Rivera'],...chosen.metrics,['Payment account',bank],['Automatic payments','Off']])+
   '<p>'+(line?'Interest accrues on amounts borrowed. Pay at least the statement minimum each month. The rate may change.':'Payments begin one month after funding. Early repayment is allowed without penalty. The last payment may vary by rounding.')+' Missed payments may result in default. '+(home?'Your home secures this financing. Taxes and insurance are excluded. A mortgage requires additional disclosures and closing steps.':auto?'The vehicle secures this loan.':equipment?'The equipment secures this loan.':biz?'Personal guarantees may be required.':'')+'</p>'+
   check('I agree to the terms and electronic delivery of documents.')+check('Sign electronically as Jordan Rivera.')+'<div class="lnSignature">Jordan Rivera</div>';
   cta=line?'Sign and open':'Sign and finalize';
  }else{
   if(line)delete peaks.paydown;else peaks.paydown=['Pay off my loan',principal];heading='Congratulations, Jordan!';
   sub=line?'Your credit line is open.':'Your loan is finalized.';
   content='<div class="lnSummit"></div>'+rows([['Lender',chosen.lender],[name,money(principal)]])+'<h3>Your next three peaks</h3>'+goals([line?'reserve':'paydown',biz?'career':'trip','retire']);
   cta='Go to my account';
  }

  return present({name,heading,sub,content,cta,steps,types,isType,stage,line,principal,chosen,home,heloc});
 }
 async function present({name,heading,sub,content,cta,steps,types,isType,stage,line,principal,chosen,home,heloc,invest,metrics}){
  const gen=version;
  const form=document.createElement('form');
  form.className='pathFields';form.autocomplete='off';
  form.innerHTML=content+'<p role="alert"></p>';
  const find=q=>form.querySelector(q);
  const liv=find('.lnLiv');
  if(liv){sub=[liv.textContent,sub].filter(Boolean).join(' ');liv.remove()}
  if(loan&&stage===3||!loan&&stage===2){
    form.querySelectorAll('dd').forEach(el=>{el.dataset.profile=el.textContent;el.style.minHeight='1.4em';el.style.minWidth='1ch'});
  }

  form.querySelectorAll('[data-pick]').forEach(b=>b.classList.add('opt'));
  form.querySelectorAll('[data-offer]').forEach(b=>b.className='btn');
  const link=find('.xpLink');
  if(link)link.onclick=async()=>{const r=await plaidLink('fund');if(r){bank=r;find('dd').textContent=r}};
  if(find('[name=peak0]')&&!loan){
   form.peak0.onchange=()=>{
    const k=form.peak0.value;
    if(k)form.elements.namedItem('target').value=peaks[k][1];
   };
  }
  form.addEventListener('input',()=>{
   find('[role=alert]').textContent='';
   if(find('[data-down]'))find('[data-down]').textContent='Down payment · '+money(Math.max(0,+form.price.value-principal));
   form.querySelectorAll('.lnDoc').forEach(l=>l.lastChild.textContent=l.firstChild.checked?'Attached':'Attach');
  });
  const reason=find('textarea[name=reason]');
  const conversation=reason?['Hi, I’m Liv. I’ll help you explore your loan options.',heading]:loan&&!i?'I’d like to understand that a little better. Which of these comes closest to what you have in mind?':reply?[reply,isType?'Which of these best describes your plans?':'About how much do you need? Estimates are fine for your income, debt payments and credit score.']:null;
  reply='';
  const validate=()=>{
   if(reason&&!reason.value.trim())return false;
   const error=find('[role=alert]');
   if(form.peak0&&new Set([form.peak0.value,form.peak1.value,form.peak2.value]).size!==3){error.textContent='Choose three different goals.';return false}
   if(home&&stage===7&&principal+(heloc?+form.lien.value:0)>+find('[name=value]').value){error.textContent='Check the amount against the property value.';return false}
   return true;
  };
  const title=key?name+' · Your path':loan?'Your path to financing':'Your path to a new account';
  document.title=name+' | Achieve';
  const answer=await productQuestion({title,conversation,ready:()=>!reason||!!reason.value.trim(),groups:groupSteps(steps,types),index:i,form,heading,sub,cta,jump,validate,
   select:cta?null:()=>find('[data-pick="'+defaultKey+'"]')||find('[data-offer],[data-pick]'),
   onMount:()=>{if(find('.lnSummit'))celebrate(find('.lnSummit'),line?'Line opened!':'Loan finalized!',chosen.lender+' · '+money(principal))},
   summary:({pick,values:v})=>{
    if(loan&&stage===5)return 'Credit check authorized';
    if(v.reason)return v.reason.trim();
    if(pick)return pick.dataset.offer!=null?pick.textContent.trim():pick.querySelector('span:nth-child(2)').firstChild.textContent;
    if(v.peak0)return peaks[v.peak0][0];
    if(v.amount)return money(v.amount);
    if(v.price)return money(v.price);
    if(v.use||v.objective)return v.use||v.objective;
    if(v.job)return v.job;
    return cta;
   }});
  if(!answer||gen!==version)return;
  const {pick,values}=answer;
  if(values.reason){
   const intent=loanIntent(values.reason);
   if(!intent){clarify=true;return draw()}
   const [category,response,variant,purpose]=intent;
   key=category;reply=response;d={purpose};
   if(variant!=null){d.type=products[key][3][variant];i=2}else i=1;
   return draw();
  }
  if(pick?.dataset.pick){
    if(loan)reply=isType?'Got it. Let’s check your budget for that option.':'Thanks, that helps. Let’s take a closer look.';
    if(isType)d.type=pick.dataset.pick;
    else{key=pick.dataset.pick;d={}}
  }else if(pick)d.choice=+pick.dataset.offer;
  else Object.assign(d,values);
  if(loan&&stage===10||!loan&&stage===5){
    sessionStorage.setItem('achieve-manual',document.querySelector('#devPlay').getAttribute('aria-label').startsWith('Play')?'1':'0');
    const amount=loan?principal:+d.amount;
    save({name,loan,line:!!line,invest:!!invest,bank,amount,payment:chosen?.payment||0,metrics:chosen?.metrics||metrics,balance:line?0:amount,
      activity:[loan?chosen.lender+(line?' · Line opened':' · Loan finalized'):'Opening transfer · '+money(amount)],
      goals:[d.peak0,d.peak1,d.peak2].map((k,j)=>({k,total:!loan&&!j?+d.target:peaks[k][1],progress:0}))});
    location.assign('/achieve/account/');return;
  }
  i++;draw();
 }
 draw();
}
