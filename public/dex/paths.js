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
 business:['Business financing','Working capital, expansion or equipment','career',['SBA-style loan','Business line of credit','Equipment loan']],
 checking:['Checking','Manage spending and direct deposits','card'],
 savings:['Savings','Put money aside for a goal','shield'],
 market:['Money market','Save with flexible access to cash','bag'],
 ira:['IRA','Choose a retirement account','sparkle',['Traditional IRA','Roth IRA']],
 brokerage:['Individual brokerage','Invest for a longer horizon','list']
};
const peaks={home:['Buy a home',40000],car:['Buy a car',12000],career:['Grow my business',20000],trip:['Take a dream trip',4500],retire:['Retire comfortably',500000],reserve:['Build an emergency fund',6000]};
const pic=k=>k==='reserve'?'/dex/summit.webp':'/dex/peaks/'+k+'.jpg';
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
 let epoch=0;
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
    <p>${esc(name||(loan?'Get a loan':'Invest in the future'))} · Sample data</p>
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
   while(i<to){const before=i;stepForward(true);if(i===before)break}
  });
  syncPlay();
  stepForward=instant=>{
   const form=$('.xp form');
   if(!form)return;
   let el;
   if(i===0)el=document.querySelector('[data-pick="'+(key||sampleProduct)+'"]');
   else if(isType)el=[...form.querySelectorAll('[data-pick]')].find(b=>b.dataset.pick===d.type)||form.querySelector('[data-pick]');
   else{
    if(stage===3&&!form.peak0.value){
     form.peak0.value=({home:'home',auto:'car',business:'career',ira:'retire'})[key]||'reserve';
     form.peak0.dispatchEvent(new Event('change',{bubbles:true}));
    }
    const box=form.querySelector('[type=checkbox]:not(:checked)');
    if(box){
     if(!instant)return animateTap(box,()=>{box.click();later(()=>stepForward(false),1200)});
     box.click();
    }
    el=form.querySelector('.xpNext');
   }
   if(!el||el.disabled){pause();form.reportValidity();return}
   const advance=()=>{const before=i;el.click();if(before===i)pause()};
   if(instant)advance();else animateTap(el,advance);
  };
  later(()=>stepForward(false),stage===5?5200:i===0?4300:3100);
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
 function draw(){
 cancel();
 const [title,hint,icon,types]=products[key]||[],name=d.type||title, line=key==='card'||name?.includes('line of credit')||name==='HELOC',invest=['ira','brokerage'].includes(key);
 const steps=['Choose '+(loan?'financing':'an account'),...(types?['Choose a '+(key==='ira'?'plan':'loan type')]:[]),({home:'Property & financing',auto:'Vehicle details',card:'Credit limit',business:'Business finances',personal:'Purpose & amount',ira:'Retirement profile',brokerage:'Investor profile',checking:'Debit card setup',market:'Savings plan',savings:'Savings plan'})[key]||(loan?'Loan details':'Account setup'),'Your profile','Your goals',loan?'Repayment account':invest?'Initial funding':'Opening deposit',loan?'Review & apply':'Review & open'];
 const stage=i-(types&&i>1?1:0),isType=types&&i===1;
 const field=(k,label,value,min=1,max=10000000)=>`<label>${label}${Array.isArray(value)?`<select name="${k}">${value.map(v=>`<option ${d[k]===v?'selected':''}>${esc(v)}</option>`).join('')}</select>`:`<input type="number" required name="${k}" value="${esc(d[k]??value)}" min="${min}" max="${max}">`}</label>`;
 const amount=+(d.amount||0),months=+d.term,rate=line?18:key==='home'?6.5:9,r=rate/1200;
 const payment=line?0:Math.round(100*amount*r/(1-(1+r)**-months))/100;
 const metrics=loan?[[line?'Requested limit':'Loan amount',money(amount)],['Illustrative APR',rate+'%'],...(line?[['Opening balance','$'+'0'],['Monthly interest on $1,000',money(1000*r)]]:[['Term',months+' months'],['Monthly payment',money(payment)],['Estimated interest',money(payment*months-amount)]])]:[['Initial funding',money(amount)],...(invest?[['Investment', 'Uninvested cash'],['Objective',d.objective],['Risk tolerance',d.risk]]:[['Sample APY',key==='checking'?'0%':'3.5%'],['Monthly fee','$0']])];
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
 document.body.innerHTML=nav(true)+`<main class="xp bound"><section><button class="xpBack">${ico('chevL',16)} Back</button><h1 tabindex="-1">${esc(heading)}</h1><p>${esc(sub)}</p><form>${content}<p role="alert"></p>${cta?next(cta):''}</form></section><aside class="${entering?"xpEnter":""}"><small>STEP ${i+1} OF ${steps.length}</small><h3>${esc(name||(loan?'Get a loan':'Invest in the future'))}</h3><progress value="${i+1}" max="${steps.length}"></progress><ol>${steps.map((s,j)=>`<li class="${j<i?'past':''}" ${j===i?'aria-current="step"':''}><b>${j<i?'✓':j+1}</b>${j===i?steps[i]:s}</li>`).join('')}</ol></aside></main>`;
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
 document.body.innerHTML=nav(true)+`<main class="xa bound"><section class="xaHero"><small>FIRST PEAK · 01</small><h1>${peaks[g.k][0]}</h1><p>${money(g.progress)} of ${money(g.total)}</p><progress value="${g.progress}" max="${g.total}"></progress><button id="trackGoal">Update progress ${ico('chevR',16)}</button></section>
 <div class="xaGrid"><section><small>${s.loan?'DEMO APPROVED':'DEMO ACCOUNT OPEN'} · ••9031</small><h3>${esc(s.name)}</h3><h2>${money(s.balance)}</h2><p>${s.line?money(s.amount-s.balance)+' available':s.loan?'Principal remaining':s.invest?'Available cash':'Available balance'}</p>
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
 s.goals=keys.map(k=>s.goals.find(x=>x.k===k)||{k,total:peaks[k][1],progress:0});update('Goals updated')});
 function change(goal,repay=false){
 const max=goal?g.total-g.progress:repay?s.balance:s.line?s.amount-s.balance:1000000;
 open(goal?'Update goal progress':repay?'Make a payment':action,'<p>'+(goal?'Log progress toward '+peaks[g.k][0]+'. This leaves your balance unchanged.':'Demo only · '+esc(s.bank))+'</p><label>Amount ($)<input type="number" name="amount" step=".01" min=".01" max="'+max+'" value="'+Math.min(100,max)+'" required></label>',()=>{
 const amount=+f.amount.value;
 if(!goal){s.balance=+(s.balance+(repay?-amount:amount)).toFixed(2);return update((repay?'Principal payment':s.line?'Draw':'Deposit')+' · '+money(amount))}
 g.progress=+(g.progress+amount).toFixed(2);
 if(g.progress>=g.total){
 const k=Object.keys(peaks).find(k=>!s.goals.some(x=>x.k===k));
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
 $('#trackGoal').onclick=()=>change(true);
 }
 render();
}
