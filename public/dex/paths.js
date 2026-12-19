import {bankMark} from './banks.js';
import {celebrate} from './celebrate.js?v=1';
import {preview} from './preview.js?v=20261219v';
import {mobileSteps,accountTabs} from './mobile.js?v=20261219t';
import {playback} from './playback.js?v=20261219s';
import {base,nav,ico,money} from './common.js?v=20261219t';
import {esc} from './dom.js';
import {plaidLink} from './connect.js?v=20261219n';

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
const pic=k=>k==='reserve'||k==='paydown'?'/dex/summit.webp':'/dex/peaks/'+k+'.jpg';
const $=q=>document.querySelector(q);
const rows=ar=>'<dl class="xpRows">'+ar.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';
const check=t=>'<label class="xpCheck"><input type="checkbox" required>'+t+'</label>';
const next=t=>'<button class="xpNext">'+t+' '+ico('chevR',17)+'</button>';
const save=s=>sessionStorage.setItem('achieve-demo',JSON.stringify(s));
const goals=(list)=>list.map((g,i)=>`<label>Peak ${i+1} · ${['First goal','Next up','On the horizon'][i]}<select name="peak${i}" required><option value="">Choose a goal</option>${Object.entries(peaks).map(([k,[title]])=>`<option value="${k}" ${g===k?'selected':''}>${title}</option>`).join('')}</select></label>`).join('');
function unique(form){
 const values=[...form.querySelectorAll('[name^=peak]')].map(e=>e.value);
 if(new Set(values).size!==3){form.querySelector('[role=alert]').textContent='Choose three different goals.';return}
 return values;
}
export function start(path){
 const loan=path==='borrow',keys=Object.keys(products).slice(...(loan?[0,5]:[5]));
 let key=new URLSearchParams(location.search).get('product'),i=keys.includes(key)?1:0;
 if(!i)key='';
 let entering=true,d={},bank='Chase checking ••4821';
 let playing=new URLSearchParams(location.search).get('auto')!=='0',timer,stepForward;
 const sampleProduct=loan?'personal':'savings';
 let epoch=0,jumping=false;
 if(loan)peaks.paydown=['Pay off my loan',0];
 function cancel(){
  epoch++;
  clearTimeout(timer);
  document.querySelector('.home-ripple')?.remove();
  $('.demo-press')?.classList.remove('demo-press');
 }
 function pause(){
  playing=false;cancel();syncPlay();
 }
 function syncPlay(){
  $('.xp form')?.classList.toggle('playing',playing);
  const play=$('#devPlay');
  if(!play)return;
  play.innerHTML=ico(playing?'pause':'play',16);
  play.title=playing?'Pause auto-play':'Start auto-play';
  play.setAttribute('aria-label',play.title);
  $('#devAuto').textContent='Auto-play: '+(playing?'on':'off');
 }
 function later(fn,ms){
  clearTimeout(timer);
  const id=epoch;
  if(window.DEX.intro)window.DEX.intro.then(()=>{if(playing&&id===epoch)timer=setTimeout(fn,ms)});
  else if(playing)timer=setTimeout(fn,ms);
 }
 async function animateTap(el,done){
  const id=epoch;
  if(!await preview(el,()=>playing&&id===epoch)){
   if(id===epoch)pause();
   return;
  }
  const r=el.getBoundingClientRect(),ring=document.createElement('span');
  ring.className='rip home-ripple';ring.setAttribute('aria-hidden','true');
  ring.style.left=r.left+r.width*.72+'px';ring.style.top=r.top+r.height/2+'px';
  document.body.append(ring);el.classList.add('demo-press');
  later(()=>{cancel();done()},490);
 }
 function controls(steps,name,stage,isType){
  document.body.insertAdjacentHTML('beforeend',`<div class="dev home-demo">
   <div class="dev-menu" id="devMenu" hidden>
    <p>${esc(name||(loan?'Get a loan':'Invest in the future'))} · Simulation</p>
    <button class="sw" type="button" id="devAuto"></button>
    ${steps.map((label,j)=>`<button type="button" data-step="${j}" class="${j===i?'on':''}">${j+1}. ${esc(label)}</button>`).join('')}
    <button type="button" id="goHome">Back to homepage</button>
   </div>
   <button type="button" id="devPlay" class="dev-main dev-play"></button>
   <button type="button" id="devBtn" class="dev-main dev-lbl" aria-controls="devMenu" aria-expanded="false">${ico('list',16)}<span>Prototype</span></button>
  </div>`);
  const menu=$('#devMenu'),btn=$('#devBtn');
  const expand=open=>{menu.hidden=!open;btn.setAttribute('aria-expanded',String(open))};
  btn.onclick=()=>{
   expand(menu.hidden);
   if(menu.hidden)later(()=>stepForward(false),1500);else cancel();
  };
  $('#goHome').onclick=()=>location.assign(base+'#paths');
  $('#devPlay').onclick=$('#devAuto').onclick=()=>{
   expand(false);
   if(playing)pause();else{playing=true;syncPlay();later(()=>stepForward(false),1450)}
  };
  menu.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
   const to=Number(b.dataset.step);expand(false);pause();
   if(to<=i){i=to;draw();return}
   jumping=true;
   while(i<to){const before=i;stepForward(true);if(i===before)break}
   jumping=false;
  });
  syncPlay();
  stepForward=instant=>{
   const form=$('.xp form');
   if(!form)return;
   let el;
   if(i===0)el=document.querySelector('[data-pick="'+(key||sampleProduct)+'"]');
   else if(isType)el=[...form.querySelectorAll('[data-pick]')].find(b=>b.dataset.pick===d.type)||form.querySelector('[data-pick]');
   else{
    if(!loan&&stage===3&&!form.peak0.value){
     form.peak0.value=({home:'home',auto:'car',business:'career',ira:'retire'})[key]||'reserve';
     form.peak0.dispatchEvent(new Event('change',{bubbles:true}));
    }
    let box=form.querySelector('[type=checkbox]:not(:checked)');
    if(box){
     if(!instant)return animateTap(box,()=>{box.click();later(()=>stepForward(false),1200)});
     while(box){box.click();box=form.querySelector('[type=checkbox]:not(:checked)')}
    }
    el=form.querySelector('[data-offer]')||form.querySelector('.xpNext');
   }
   if(!el||el.disabled){pause();form.reportValidity();return}
   const advance=()=>{const before=i;el.click();if(before===i&&!(loan&&[4,5,10].includes(stage)))pause()};
   if(instant)advance();else animateTap(el,advance);
  };
  later(()=>stepForward(false),loan&&stage>=8?6300:stage===5?5200:i===0?4300:3100);
 }
 const notifyPause=playback(()=>playing,cancel,()=>later(()=>stepForward(false),750));
 function takeOver(e){
  if(!e.isTrusted||e.target.closest?.('.play-status,.demo-curtain'))return;
  if(e.key==='Escape'&&!$('#devMenu').hidden){$('#devBtn').click();$('#devBtn').focus();return}
  if(e.target.closest?.('.home-demo'))return;
  if(!$('#devMenu').hidden)$('#devBtn').click();
  // Picking a different product steers the demo without stopping playback.
  if(e.type==='pointerdown'&&e.target.closest?.('[data-pick]')){cancel();return}
  if(playing){pause();notifyPause()}
 }
 for(const event of ['pointerdown','wheel','keydown'])document.addEventListener(event,takeOver,{passive:true});

 window.addEventListener('pagehide',pause);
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
  const liv=t=>'<div class="lnLiv"><img alt="Liv" src="/dex/liv.webp"><div>'+t+'</div></div>';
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
  if(!i||isType){
   heading=isType?'Which fits your plans?':'What would you like to do?';
   content=liv(isType?'Let’s narrow down the financing that fits your goal.':'I’m Liv. Tell me what you want to do with the money and I’ll help you compare options.')+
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
   sub='Simulation only. Use the fictional profile below. No personal information is sent to a lender.';
   content=rows([['Full name','Jordan Rivera'],['Mobile','(801) 555-0142'],['Email','jordan.rivera@example.com'],['Date of birth','May 8, 1989'],['Address','1420 Willow Creek Dr, Lehi, UT 84043'],['Social Security number','•••-••-0142']])+check('Confirm my name, date of birth and contact information.')+check('Use the fictional SSN ending in 0142 to verify identity.');
  }else if(stage===4){
   heading='A quick face check.';
   sub='Center your face and turn slightly to the right. This simulation runs without your camera or an ID upload.';
   content='<div class="lnScan"><div>'+'<svg width="84" height="96" viewBox="0 0 84 96" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><ellipse cx="42" cy="41" rx="28" ry="35"/><path d="M30 34v3m24-3v3M33 54q9 8 18 0M6 94q36-23 72 0"/></svg>'+'</div><strong>Photo ID · Jordan Rivera</strong><span role="status">Ready to verify</span></div>';
   cta='Start face check';
  }else if(stage===5){
   heading='Check your credit safely.';
   content=liv('Identity verified. A soft credit check won’t affect your credit score.')+
    '<p>This walkthrough uses a fictional credit file. No report will be requested. A lender may require a hard inquiry later for a real application.</p>'+check('I authorize a soft credit check to see my financing options.');
   cta='Check my credit';
  }else if(stage===6){
   heading='You’re prequalified!';
   sub='Illustrative result based on a fictional credit file. Final approval would require underwriting.';
   content=liv('We found three options. Let’s confirm a few details before you compare them.')+rows([['Identity','Verified'],['Soft credit check','Complete'],['Product',name],['Requested amount',money(principal)]]);
   cta='Continue to '+detail.toLowerCase();
  }else if(stage===7){
   heading=detail;sub='Use fictional details only. Documents are simulated attachments.';
   const business=field('company','Business name','Summit Workshop LLC')+pair(field('entity','Legal structure',['LLC','Corporation','Partnership','Sole proprietor']),field('ownership','Ownership (%)',100,1,100));
   content=auto?field('vin','Vehicle identification number (VIN)','1HGCM82633A004352').replace('maxlength="80"','maxlength="17" pattern="[A-HJ-NPR-Za-hj-npr-z0-9]{17}"')+
    pair(field('condition','Condition',['New','Used']),field('price','Sale price ($)',principal+4000,principal))+field('seller','Dealer or seller','Valley Auto')+rows([['Financing',money(principal)]])+'<p data-down></p>':
    home?field('property','Property address','120 Maple Lane, Lehi, UT')+field('value','Property value ($)',Math.ceil(principal*1.4),principal)+(heloc?field('lien','Existing mortgage ($)',Math.round(principal*.2)):name==='Mortgage refinance'?field('payoff','Existing payoff ($)',principal,0,principal):'')+field('occupancy','Occupancy',['Primary residence','Second home','Investment'])+proof(['Income records and bank statements',name==='Purchase mortgage'?'Purchase agreement':'Current mortgage statement']):
    biz?business+(equipment?field('machine','Equipment, model and year','2026 CNC milling machine')+field('vendor','Supplier','Mountain Machinery')+pair(field('condition','Condition',['New','Used']),field('price','Invoice total ($)',principal+5000,principal))+proof(['Itemized supplier invoice','Equipment specifications and serial number']):
    field('purpose','Use of funds',['Expansion','Working capital','Inventory','Refinancing'])+proof(sba?['SBA Form 1919 · Borrower information and disclosures','Ownership schedule, affiliates and guarantor IDs','Formation records, licenses and operating agreement','Business and personal tax returns · 3 years','Year-to-date profit and loss and balance sheet','Debt schedule and business bank statements','Personal financial statements · Form 413','Business plan, projections and use of proceeds','Lease, collateral schedule and applicable purchase contracts']:['Business bank statements','Tax returns and financial statements'])):
    card?field('use','What matters most?',['Cash back','Travel rewards','Low interest']):field('use','Purpose',['Debt consolidation','Home improvement','Major purchase','Other'])+field('housing','Monthly housing cost ($)',1550);
   cta='Compare offers';
  }else if(stage===8){
   heading='Compare your three offers.';
   sub='Illustrative terms only. These are not quotes or commitments from the lenders shown.';
   content=offers.map(({lender,metrics},j)=>`<article class="lnOffer"><header>${bankMark(lender==='U.S. Bank'?'US Bank':lender).outerHTML}<strong>${lender}</strong></header>${rows(metrics.slice(1))}<button type="button" class="xpNext" data-offer="${j}">Select ${lender} ${ico('chevR',16)}</button></article>`).join('');
   cta='';
  }else if(stage===9){
   heading='Review and sign.';
   sub='Illustrative agreement · No binding obligation or movement of funds.';
   content='<h3>'+name+' agreement</h3>'+rows([['Borrower','Jordan Rivera'],...chosen.metrics,['Payment account',bank],['Automatic payments','Off']])+
   '<p>'+(line?'Interest accrues on amounts borrowed. Pay at least the statement minimum each month. The rate may change.':'Payments begin one month after funding. Early repayment is allowed without penalty. The last payment may vary by rounding.')+' Missed payments may result in default. '+(home?'Your home secures this financing. Taxes and insurance are excluded. A real mortgage requires additional disclosures and closing steps.':auto?'The vehicle secures this loan.':equipment?'The equipment secures this loan.':biz?'Personal guarantees may be required.':'')+'</p>'+
   check('I agree to the terms and electronic delivery of documents.')+check('Sign electronically as Jordan Rivera.')+'<div class="lnSignature">Jordan Rivera</div>';
   cta=line?'Sign and open':'Sign and finalize';
  }else{
   if(line)delete peaks.paydown;else peaks.paydown=['Pay off my loan',principal];heading='Congratulations, Jordan!';
   sub=line?'Your credit line is open.':'Your loan is finalized.';
   content='<div class="lnSummit"></div>'+rows([['Lender',chosen.lender],[name,money(principal)]])+'<p>Simulation complete. No funds have moved.</p><h3>Your next three peaks</h3>'+goals([line?'reserve':'paydown',biz?'career':'trip','retire']);
   cta='Go to my account';
  }
  document.title=name+' | Achieve';
  document.body.innerHTML=nav(true).replace("Interactive demo","Simulation")+`<style>
  .ln form,.ln .lnOffer,.ln label{min-width:0}
  .ln aside{max-height:calc(100dvh - 60px);overflow:auto}
  .ln li{padding:6px 0}
  .lnPair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  .lnLiv{display:flex;align-items:end;gap:10px;line-height:1.55}
  .lnLiv img{width:36px;height:36px;border-radius:50%;object-fit:cover}
  .lnLiv div{padding:16px 20px;background:#f2f2fb;border-radius:18px 18px 18px 4px}
  .lnOffer,.lnScan,.lnDoc{border:1px solid #dee3ef;border-radius:20px;padding:clamp(15px,3vw,26px);box-shadow:0 6px 28px #12245109}
  .public-site .ln .lnOffer .xpNext{position:static;box-shadow:none}
  .lnOffer .xpRows dd{font-variant-numeric:tabular-nums}
  @media(min-width:1150px){
   .public-site .ln:has(.lnOffer){max-width:1360px;grid-template-columns:minmax(0,1fr) 260px;gap:36px}
   .ln form:has(.lnOffer){grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
   .ln .lnOffer{display:flex;flex-direction:column;padding:18px}
   .ln .lnOffer .xpRows{flex:1;font-size:14px}
   .ln .lnOffer .xpRows div{display:grid;gap:2px;padding:7px 0}
   .ln .lnOffer .xpRows dd{text-align:left;max-width:100%;font-size:17px}
   .ln .lnOffer .xpNext{padding-inline:8px;font-size:15px}
  }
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
  .lnSummit{position:relative;background:url(/dex/summit.webp) 75% center/cover;border-radius:22px;height:clamp(210px,32vh,330px)}
  .ln [role=alert]:empty{display:none}
  @media(max-width:560px){.lnPair{grid-template-columns:1fr}.ln .xpRows{font-size:14px}.ln .xpRows dd{max-width:62%}.ln .xpPick{width:100%}}
  </style><main class="xp bound ln"><section><button class="xpBack">${ico('chevL',16)} Back</button><h1 tabindex="-1">${esc(heading)}</h1><p>${esc(sub)}</p><form autocomplete="off">${content}<p role="alert"></p>${cta?next(cta):''}</form></section><aside class="${entering?'xpEnter':''}"><small>STEP ${i+1} OF ${steps.length}</small><h3>${esc(name)}</h3><progress value="${i+1}" max="${steps.length}"></progress><ol>${steps.map((s,j)=>`<li class="${j<i?'past':''}" ${j===i?'aria-current="step"':''}><b>${j<i?'✓':j+1}</b>${s}</li>`).join('')}</ol></aside></main>`;
  mobileSteps();entering=false;scrollTo(0,0);$('h1').focus({preventScroll:true});
  const f=$('.ln form'),error=f.querySelector('[role=alert]');
  $('.xpBack').onclick=()=>{if(!i||stage===10)return location.assign(base);i--;draw()};
  document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
   const v=b.dataset.pick;
   if(isType){if(d.type!==v)d={type:v}}else if(key!==v){key=v;d={}}
   i++;draw();
  });
  document.querySelectorAll('[data-offer]').forEach(b=>b.onclick=()=>{d.choice=+b.dataset.offer;i++;draw()});
  controls(steps,name,stage,isType);
  if(!cta)return;
  if(stage===10)celebrate($('.lnSummit'),line?'Line opened!':'Loan finalized!',chosen.lender+' · '+money(principal));
  function sync(){
   error.textContent='';
   if($('[data-down]'))$('[data-down]').textContent='Down payment · '+money(Math.max(0,+f.price.value-principal));
   f.querySelectorAll('.lnDoc').forEach(l=>l.lastChild.textContent=l.firstChild.checked?'Attached':'Attach');
   $('.xpNext').disabled=!f.matches(':valid');
  }
  f.oninput=sync;sync();
  f.onsubmit=e=>{
   e.preventDefault();
   if(stage===10){
    const keys=unique(f);if(!keys)return;
    save({name,loan:true,line,invest:false,bank,amount:principal,payment:chosen.payment,metrics:chosen.metrics,balance:line?0:principal,activity:[chosen.lender+' · '+(line?'Credit line opened':'Loan finalized')],goals:keys.map(k=>({k,total:k==='paydown'?principal:peaks[k][1],progress:0}))});
    location.assign('/achieve/account/');return;
   }
   Object.assign(d,Object.fromEntries(new FormData(f)));
   if(stage===7&&home&&principal+(heloc?+d.lien:0)>+d.value){error.textContent='Check your financing against the property value.';return}
   const advance=()=>{if(f.isConnected){i++;draw()}};
   if(!jumping&&(stage===4||stage===5)){
    f.inert=true;
    const btn=$('.xpNext');btn.disabled=true;
    btn.textContent=stage===4?'Checking identity…':'Checking credit…';
    if(stage===4){
     $('.lnScan').classList.add('busy');$('.lnScan span[role=status]').textContent='Matching face to ID…';
     setTimeout(()=>{if(f.isConnected){$('.lnScan').classList.remove('busy');$('.lnScan span[role=status]').textContent='✓ Match confirmed'}},1500);
    }
    setTimeout(advance,stage===4?2350:1700);
   }else advance();
  };
 }
 function draw(){
 cancel();
 if(loan)return loanDraw();
 const [title,hint,icon,types]=products[key]||[],name=d.type||title, line=key==='card'||name?.includes('line of credit')||name==='HELOC',invest=['ira','brokerage'].includes(key);
 const steps=['Choose '+(loan?'financing':'an account'),...(types?['Choose a '+(key==='ira'?'plan':'loan type')]:[]),({home:'Property & financing',auto:'Vehicle details',card:'Credit limit',business:'Business finances',personal:'Purpose & amount',ira:'Retirement profile',brokerage:'Investor profile',checking:'Debit card setup',market:'Savings plan',savings:'Savings plan'})[key]||(loan?'Loan details':'Account setup'),'Your profile','Your goals',loan?'Repayment account':invest?'Initial funding':'Opening deposit',loan?'Review & apply':'Review & open'];
 const stage=i-(types&&i>1?1:0),isType=types&&i===1;
 const field=(k,label,value,min=1,max=10000000)=>`<label>${label}${Array.isArray(value)?`<select name="${k}">${value.map(v=>`<option ${d[k]===v?'selected':''}>${esc(v)}</option>`).join('')}</select>`:`<input type="number" required name="${k}" value="${esc(d[k]??value)}" min="${min}" max="${max}">`}</label>`;
 const amount=+(d.amount||0),months=+d.term,rate=line?18:key==='home'?6.5:9,r=rate/1200;
 const payment=line?0:Math.round(100*amount*r/(1-(1+r)**-months))/100;
 const metrics=loan?[[line?'Requested limit':'Loan amount',money(amount)],['Illustrative APR',rate+'%'],...(line?[['Opening balance','$'+'0'],['Monthly interest on $1,000',money(1000*r)]]:[['Term',months+' months'],['Monthly payment',dollars(payment)],['Estimated interest',money(payment*months-amount)]])]:[['Initial funding',money(amount)],...(invest?[['Investment', 'Uninvested cash'],['Objective',d.objective],['Risk tolerance',d.risk]]:[['Sample APY',key==='checking'?'0%':'3.5%'],['Monthly fee','$0']])];
 let heading,sub='',content='',cta='Continue';
 if(!i||isType){
 heading=isType?'Which option fits best?':loan?'What do you need financing for?':'Which account fits your plans?';
 sub=isType?hint:loan?'Choose what you want to finance to tailor your application.':'Start with one account. You’ll set your goals along the way.';
 content=(isType?types:keys).map(k=>{const [a,b,c]=isType?[k,'',icon]:products[k];return `<button class="xpPick" type="button" data-pick="${k}">${ico(c==='career'?'bag':c,24)}<span>${a}<small>${b}</small></span>${ico('chevR',18)}</button>`}).join('');
 cta='';
 }else if(stage===1){
 heading=loan?'Tell us about your financing.':'Set up your '+name+'.';
 sub='Use sample figures to explore this demo.';
 const details={
 home:()=>field('value','Property value ($)',450000)+(name==='Purchase mortgage'?field('down','Down payment ($)',90000,0):field('lien','Mortgage balance ($)',220000,0))+field('use','Occupancy',['Primary residence','Second home','Investment property']),
 auto:()=>field('use','Vehicle',['New','Used'])+field('price','Purchase price ($)',32000),
 card:()=>field('use','Primary use',['Everyday purchases','Balance transfer','Travel']),
 business:()=>field('use','Business purpose',['Expansion','Equipment','Working capital'])+field('years','Years operating',5,0,100)+field('sales','Annual revenue ($)',300000),
 personal:()=>field('use','Loan purpose',['Debt consolidation','Home improvement','Major purchase','Other'])
 };
 content=loan?details[key]()+field('amount',line?'Requested limit ($)':'Amount to borrow ($)',({home:line?50000:name==='Purchase mortgage'?360000:220000,auto:28000,business:60000,personal:15000,card:5000})[key])+(line?'':field('term','Repayment term in months',key==='home'?['360','180']:['48','36','60'])):
 invest?field('objective','Investment objective',['Long-term growth','Income','Capital preservation'])+field('risk','Risk tolerance',['Moderate','Conservative','Aggressive'])+field('horizon','Time horizon',['10+ years','5–10 years','Under 5 years'])+(key==='ira'?check('Assume this sample customer is eligible to contribute.'):''):'';
 if(!loan&&!invest)content=field('use','How will you use this account?',key==='checking'?['Daily spending','Household bills','Direct deposit']:['Emergency fund','Planned purchase','Long-term savings'])+field('preference',key==='checking'?'Debit card':'Savings plan',key==='checking'?['Digital and physical','Digital only']:['One-time deposit','Set up recurring transfers later']);
 }else if(stage===2){
 heading='Confirm your sample profile.';
 sub='This demo uses fictional information. No identity or credit checks will run.';
 content=rows([['Applicant','Jordan Rivera'],['Date of birth','May 8, 1989'],['Residence','Salt Lake City, UT'],['Tax ID','••• •• 0000'],['Email','jordan@example.com']])+field('job','Employment',['Employed','Self-employed','Retired','Other'])+field('income','Annual income ($)',95000,0)+(loan?field('cost','Monthly housing cost ($)',1800,0):'')+check('Use this demo profile and simulate identity verification.');
 }else if(stage===3){
 heading='What’s your first peak?';sub='Pick a goal to lead your dashboard. You can change all three anytime.';
 content=goals([d.peak0,d.peak1||'trip',d.peak2||'retire'])+field('target','First goal target ($)',6000);
 }else if(stage===4){
 heading=loan?'How will you make payments?':'Fund your new account.';
 sub=loan?'Choose a payment source. Automatic payments are off.':'Choose a sample source for your first transfer.';
 content=rows([['Linked bank',bank]])+'<button type="button" class="xpLink">Change bank</button>'+(loan?'':field('amount','Opening transfer ($)',500));
 }else{
 heading=loan?'Review your application.':'Review your new account.';
 sub='Illustrative terms only. No real application, credit inquiry or transfer will occur.';
 content=rows([['Product',name],['Applicant','Jordan Rivera'],...(d.use?[['Purpose',d.use]]:[]),...metrics,[loan?'Payment source':'Transfer from',bank],['First peak',peaks[d.peak0][0]]])+
 '<p>'+(loan?(line?'Variable rate illustration. Interest depends on what you draw.':'Fixed rate illustration with monthly payments and no fees.')+(key==='home'?' Your home would secure this financing. Taxes and insurance excluded.':'')+' A real lender would verify documents and eligibility before approval.':invest?'Cash remains uninvested until you place an order. Investments can lose value.':'Individual account with electronic statements. No overdraft coverage.')+'</p>'+check('Simulate electronic signature and accept the sample terms.');
 cta=loan?'Submit demo application':'Open demo account';
 }
 document.title=(name||(loan?'Get a loan':'Invest in the future'))+' | Achieve';
 document.body.innerHTML=nav(true).replace("Interactive demo","Simulation")+`<main class="xp bound"><section><button class="xpBack">${ico('chevL',16)} Back</button><h1 tabindex="-1">${esc(heading)}</h1><p>${esc(sub)}</p><form>${content}<p role="alert"></p>${cta?next(cta):''}</form></section><aside class="${entering?"xpEnter":""}"><small>STEP ${i+1} OF ${steps.length}</small><h3>${esc(name||(loan?'Get a loan':'Invest in the future'))}</h3><progress value="${i+1}" max="${steps.length}"></progress><ol>${steps.map((s,j)=>`<li class="${j<i?'past':''}" ${j===i?'aria-current="step"':''}><b>${j<i?'✓':j+1}</b>${j===i?steps[i]:s}</li>`).join('')}</ol></aside></main>`;
 mobileSteps();
 entering=false;scrollTo(0,0);$('h1').focus({preventScroll:true});
 $('.xpBack').onclick=()=>{if(!i)return location.assign(base);i--;draw()};
 document.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{let v=btn.dataset.pick;if(isType){if(d.type!==v)d={type:v}}else if(v!==key){key=v;d={}}i++;draw()});
 if($('.xpLink'))$('.xpLink').onclick=async()=>{const v=await plaidLink('fund');if(v){bank=v;$('.xpRows dd').textContent=v}};
 const f=$('form');
 controls(steps,name,stage,isType);
 if(!cta)return;
 function sync(){ $('.xpNext').disabled=!f.matches(':valid');f.querySelector('[role=alert]').textContent=''}
 f.oninput=sync;sync();
 if(f.peak0)f.peak0.onchange=()=>{const k=f.peak0.value;if(!k)return;f.elements.namedItem('target').value=peaks[k][1];for(let x of [f.peak1,f.peak2])if(x.value===k)x.value=Object.keys(peaks).find(v=>![k,f.peak1.value,f.peak2.value].includes(v));sync()};
 f.onsubmit=e=>{
 e.preventDefault();
 if(stage===3&&!unique(f))return;
 Object.assign(d,Object.fromEntries(new FormData(f)));
 if(stage===1&&((key==='auto'&&+d.amount>+d.price)||(key==='home'&&+d.amount+(line?+d.lien:+(d.down||0))>+d.value))){f.querySelector('[role=alert]').textContent='Check the amount against the asset value.';return}
 if(stage!==5){i++;draw();return}
 save({name,loan,line,invest,bank,amount,payment,metrics,balance:line?0:amount,activity:[loan?(line?'Credit line opened':'Loan funded'):'Opening transfer · '+money(amount)],goals:[d.peak0,d.peak1,d.peak2].map((k,j)=>({k,total:j?peaks[k][1]:+d.target,progress:0}))});
 location.assign(base+'account/');
 };
 }
 draw();
}

export function account(s){
 if(s.loan&&!s.line&&s.balance)peaks.paydown=['Pay off my loan',s.amount];
 let tab='overview';
 function selectTab(id){
  tab=id;
  $('.xa').dataset.tab=id;
  document.querySelectorAll('.mTabs button').forEach(b=>{
   if(b.dataset.page===id)b.setAttribute('aria-current','page');
   else b.removeAttribute('aria-current');
  });
 }
 document.title=s.name+' | Achieve';
 const update=event=>{s.activity.unshift(event);save(s);render()};
 function render(){
 const [g]=s.goals,action=s.loan?s.line?'Draw funds':'Make a payment':'Add money';
 document.body.innerHTML=nav(true).replace("Interactive demo","Simulation")+`<main class="xa bound"><section class="xaHero"><small>FIRST PEAK · 01</small><h1>${peaks[g.k][0]}</h1><p>${money(g.progress)} of ${money(g.total)}</p><progress value="${g.progress}" max="${g.total}"></progress><button id="trackGoal">${g.k==='paydown'?'Make a payment':'Update progress'} ${ico('chevR',16)}</button></section>
 <div class="xaGrid"><section><small>${s.loan?'ILLUSTRATIVE ACCOUNT':'DEMO ACCOUNT OPEN'} · ••9031</small><h3>${esc(s.name)}</h3><h2>${money(s.balance)}</h2><p>${s.line?money(s.amount-s.balance)+' available':s.loan?'Principal remaining':s.invest?'Available cash':'Available balance'}</p>
 <button class="xpNext" id="move" ${s.loan&&!s.line&&!s.balance||s.line&&s.balance>=s.amount?'disabled':''}>${action}</button>
 ${s.line&&s.balance?'<button class="xpLink" id="repay">Make a payment</button>':''}
 ${rows([...(s.loan&&!s.line?[['Estimated payment',money(Math.min(s.balance,s.payment))]]:[]),['Linked bank',s.bank]])}
 <details><summary>Account details</summary>${rows(s.metrics)}</details></section>
 <section><h3>Your next peaks</h3>${s.goals.slice(1).map(({k,total},j)=>`<div class="xaGoal"><img src="${pic(k)}" alt=""><div><small>PEAK 0${j+2}</small><h3>${peaks[k][0]}</h3><p>${money(total)}</p></div></div>`).join('')}<button class="xpLink" id="edit">Edit goals</button></section></div>
 <section><h3>Recent activity</h3>${s.activity.slice(0,6).map(a=>'<p class="xaEvent">'+esc(a)+'</p>').join('')}</section><dialog><form></form></dialog></main>`;
 accountTabs(tab,selectTab);
 const dialog=$('dialog'),f=$('form');
 function open(title,body,submit){
 f.innerHTML='<h3>'+title+'</h3>'+body+'<p role="alert"></p>'+next('Save')+'<button type="button" class="xpLink">Cancel</button>';
 f.querySelector('.xpLink').onclick=()=>dialog.close();
 f.onsubmit=e=>{e.preventDefault();submit()};dialog.showModal();
 }
 $('#edit').onclick=()=>open('Edit your peaks',goals(s.goals.map(x=>x.k)),()=>{
 const keys=unique(f);if(!keys)return;
 s.goals=keys.map(k=>s.goals.find(x=>x.k===k)||{k,total:peaks[k][1],progress:k==='paydown'?s.amount-s.balance:0});update('Goals updated')});
 function change(goal,repay=false){
 const max=goal?g.total-g.progress:repay?s.balance:s.line?s.amount-s.balance:1000000;
 open(goal?'Update goal progress':repay?'Make a payment':action,'<p>'+(goal?'Log progress toward '+peaks[g.k][0]+'. This leaves your balance unchanged.':'Simulation · '+esc(s.bank))+'</p><label>Amount ($)<input type="number" name="amount" step=".01" min=".01" max="'+max+'" value="'+Math.min(100,max)+'" required></label>',()=>{
 const amount=+f.amount.value;
 if(!goal){s.balance=+(s.balance+(repay?-amount:amount)).toFixed(2);const payoff=s.goals.find(x=>x.k==='paydown');
 if(repay&&payoff){
  payoff.progress=+(s.amount-s.balance).toFixed(2);
  if(!s.balance){
   const k=Object.keys(peaks).find(k=>!s.goals.some(x=>x.k===k));
   s.goals=s.goals.filter(x=>x!==payoff);s.goals.push({k,total:peaks[k][1],progress:0});
   delete peaks.paydown;update('Loan paid off · '+money(amount));celebrate($('.xaHero'),'Loan paid off!',money(s.amount)+' repaid');return;
  }
 }
 return update((repay?'Principal payment':s.line?'Draw':'Deposit')+' · '+money(amount))}
 g.progress=+(g.progress+amount).toFixed(2);
 if(g.progress>=g.total){
 const k=Object.keys(peaks).find(k=>k!=='paydown'&&!s.goals.some(x=>x.k===k));
 s.goals.shift();s.goals.push({k,total:peaks[k][1],progress:0});update('Peak reached · '+peaks[g.k][0]);
 const hero=$('.xaHero');
 hero.scrollIntoView({block:'center',behavior:'instant'});
 celebrate(hero,'You reached your goal!',peaks[g.k][0]+' · '+money(g.total));
 return}
 update(peaks[g.k][0]+' · '+money(amount)+' logged')
 });
 }
 $('#move').onclick=()=>change(false,s.loan&&!s.line);
 if($('#repay'))$('#repay').onclick=()=>change(false,true);
 $('#trackGoal').onclick=()=>g.k==='paydown'?change(false,true):change(true);
 }
 render();
}
