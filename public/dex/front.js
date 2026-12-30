import {preview} from './preview.js?v=rel1230r';
import {homeMenu} from './mobile.js?v=rel1230r';
const external='<svg class="outLink" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16 16 4M5.5 4H16v10.5"/></svg>';
import {playback} from './playback.js?v=rel1230r';
import { B,base,fdr,nav,ico,money } from './common.js?v=rel1230r';
import { speedGroup, menuMotion } from './devmenu.js?v=rel1230r';
import { speed } from './dom.js?v=rel1230r';
document.title=fdr?'Freedom Debt Relief | Explore your options':'Achieve | Choose your financial path';
const paths=[
 ['debt&auto=0','debt','Get out of debt','Explore a plan for your unsecured debt.'],
 ['borrow','home','Get a loan','Finance a home, a car or your business.'],
 ['invest','sparkle','Invest in the future','Start saving, banking or investing.']
];
const faqs=fdr?[
 ['Is debt relief a loan?','No. You build up funds in a dedicated account while negotiators work with creditors. You review each proposed settlement before any money goes to that creditor.'],
 ['When do I pay a fee?','There are no upfront settlement fees. For a debt, fees apply after you approve its settlement and make the first payment toward it. Terms vary by state.'],
 ['What happens to my credit?','Enrolling will likely hurt your credit. Unpaid balances can grow with interest and fees, and creditors may continue collection efforts or sue. Forgiven debt may have tax consequences.'],
 ['What if I need support?','A debt consultant can help you compare options. Enrolled clients have support from negotiators and client services, with access to a legal partner network for additional negotiation support.'],
 ['How long could this take?','Freedom describes programs of roughly 24 to 48 months. Your deposits and creditor responses affect timing. Results are not guaranteed.'],
 ['What else should I consider?','Compare direct repayment, nonprofit credit counseling, debt consolidation and bankruptcy. Each affects your budget and credit differently.']
]:[
 ['Where should I start?','If payments are becoming unmanageable, explore debt relief. If you need funding, compare credit options. For everyday banking or a longer-term goal, choose Invest in the future.'],
 ['Can I compare payments before I apply?','Yes. Choose a loan purpose and enter an amount. Compare monthly payments and the total cost before deciding whether to continue.'],
 ['What is a peak?','A peak is a goal you choose. Your account shows what you have set aside and how far you have to go. Reach it and the next goal moves into first place.'],
 ['Will this affect my credit or move money?','Exploring your options won’t move money or affect your credit.']
];
const action=fdr?'#estimate':'#paths';
const hero=fdr?`<section id="estimate" class="coast"><div class="bound">
<form class="estimate" method="get"><div class="eyebrow">Freedom Debt Relief</div>
<h1>Find your way<br>out of debt.</h1>
<p>Get a free estimate for credit cards, medical bills and other unsecured debt.</p>
<label for="amount">How much do you owe?</label><output for="amount">$38,500</output>
<input type="range" name="amount" id="amount" min="5000" max="100000" step="500" value="38500">
<div class="scale"><span>$5,000</span><span>$100K+</span></div><input type="hidden" name="auto" value="0">
<button class="cta">Get my free estimate ${ico('chevR')}</button><small>${ico('shield',16)} Checking your estimate won’t affect your credit.</small>
</form></div></section>
<div class="proof bound"><img src="/dex/proof0.webp" alt="Forbes Advisor Best of 2026"><img src="/dex/proof1.webp" alt="Money debt relief recognition"><a href="https://www.trustpilot.com/review/www.freedomdebtrelief.com">★ Trustpilot <small>Read client reviews ${external}</small></a><a href="https://www.freedomdebtrelief.com/">1 million+ clients<small>Since 2002 · View source ${external}</small></a></div>`:
`<section class="summit" id="paths"><div class="bound"><div class="eyebrow">Choose your path</div><h1>What will you<br><em>achieve</em> next?</h1><p>Start with what matters to you. Build a plan for the money you need today and the life you want tomorrow.</p></div></section>
<div class="path-grid bound">${paths.map(([path,i,t,d])=>`<a href="?path=${path}"><div>${ico(i,26)}${ico('chevR',20)}</div><h2>${t}</h2><p>${d}</p></a>`).join('')}</div>`;
const steps=fdr?[
 ['Share your starting point','Enter a rough balance, then review the debts you want help with.'],
 ['Build a monthly plan','Compare your current payments with an estimated deposit that fits your budget.'],
 ['Approve each settlement','Your deposits build up in a dedicated account. You decide whether to accept each negotiated offer.']
]:[
 ['Choose your first peak','A cash cushion. Your first home. A business of your own. Put a number on the goal that matters most.'],
 ['See how it fits','Compare payments or pick an opening deposit. Review the details before you sign.'],
 ['Keep the next peak in sight','Track your progress in your account and choose what you want to achieve after that.']
];
const host=fdr?'https://www.freedomdebtrelief.com':'https://www.achieve.com';
document.body.innerHTML=nav()+`<main>${hero}
<section id="process" class="bound story"><div class="story-art"><img loading="lazy" src="/dex/${fdr?'mountain.jpg?v=ev2':'peaks/home.jpg'}" alt=""></div><div><div class="eyebrow">${fdr?'How it works':'Your account'}</div><h2>${fdr?'A plan for the climb ahead.':'One goal at a time.'}</h2>
${steps.map(([t,p],i)=>`<article><span>0${i+1}</span><div><h3>${t}</h3><p>${p}</p></div></article>`).join('')}
<a class="textlink" href="${action}">${fdr?'Get my estimate':'Choose my path'} ${ico('chevR',16)}</a></div></section>
${fdr?`<section id="eligible"><div class="bound split"><div><div class="eyebrow">Eligibility</div><h2>Which debts count?</h2><p>Start with debt that isn’t backed by a home, car or other collateral.</p></div><div><h3>Often eligible</h3><p>Credit cards, medical bills, many personal loans and some collection accounts.</p><h3>Generally excluded</h3><p>Mortgages, auto loans, home equity lines, tax bills and federal student loans.</p></div></div></section>`:
`<section class="ideas"><div class="bound"><div class="eyebrow">Explore your options</div><h2>What’s on your horizon?</h2><div class="tiles">${[['car','Buy a car','borrow&product=auto'],['career','Grow my business','borrow&product=business'],['retire','Plan for retirement','invest&product=ira']].map(([i,t,path])=>`<a href="?path=${path}"><img src="/dex/peaks/${i}.jpg" loading="lazy" alt=""><span class="tileLabel">${t} ${ico('chevR')}</span></a>`).join('')}</div></div></section>`}
<section id="answers" class="bound split"><div><div class="eyebrow">FAQs</div><h2>Good questions.</h2><a class="textlink" href="${host}/">More about ${B.name} ${external}</a></div><div>${faqs.map(([q,a])=>`<details><summary>${q}${ico('plus',18)}</summary><p>${a}</p></details>`).join('')}</div></section>
<div class="final-band"><h2>${fdr?'Ready to explore debt relief?':'Where will you start?'}</h2><a class="cta" href="${action}">${fdr?'Get my free estimate':'Choose my path'} ${ico('up',17)}</a></div></main>
<footer><div class="bound"><div class="foot-links"><a href="${host}/">About ${B.name} ${external}</a><a href="tel:${B.phoneHref}">${B.phone}</a><a href="${base}account/">Demo account</a><a href="#answers">FAQs</a>${fdr?'<a href="https://www.freedomfinancialnetwork.com/privacy-policy.pdf">Privacy</a><a href="https://www.freedomfinancialnetwork.com/terms_of_service">Terms</a><a href="https://www.freedomfinancialnetwork.com/terms-of-use#Disclaimers">Disclosures</a>':'<a href="https://www.achieve.com/licenses">Licenses</a>'}</div>
${fdr?'<p>Freedom Debt Relief, LLC · NMLS 1248929. Debt settlement availability, fees and results vary. Clients may not complete the program. Missed payments can damage credit, increase balances and lead to collections or lawsuits. Debt forgiveness may be taxable. Freedom does not assume your debt. Any affiliated loan is a separate product subject to credit review and approval.</p>':'<p>Investment values can fall. Review each investment’s risks and fees before you invest.</p>'}
</div></footer>`;
if(fdr){
 const range=document.querySelector('#amount'),output=document.querySelector('output');
 const paint=()=>{output.textContent=money(range.value)+(+range.value===100000?'+':'');range.style.setProperty('--fill',100*(range.value-5000)/95000+'%')};
 range.addEventListener('input',paint);paint();
}

homeMenu();
// Allow time for visitors to take over before the demo navigates.
let target=document.querySelector(fdr?'.estimate .cta':'.path-grid a');
document.body.insertAdjacentHTML('beforeend',`<div class="dev home-demo">
 <div class="dev-menu" id="devMenu" hidden>
 <p>Prototype controls · ${fdr?'Free estimate':'Debt relief'}</p>
 <button type="button" class="sw" id="devAuto"></button>
 <button type="button" id="demoNow">${fdr?'Play from here':'Get out of debt'}</button>
 ${fdr?'':'<button type="button" data-route="borrow">Get a loan</button><button type="button" data-route="invest">Invest in the future</button>'}
 </div>
 <button class="dev-main dev-play" id="devPlay" type="button"></button>
 <button class="dev-main dev-lbl" id="devBtn" type="button" aria-controls="devMenu" aria-expanded="false">${ico('list',16)}<span>Prototype</span></button>
</div>`);
const panel=document.querySelector('.home-demo'), play=panel.querySelector('#devPlay'),
 menu=panel.querySelector('#devMenu'), toggle=panel.querySelector('#devBtn'), sw=menu.querySelector('#devAuto');
let active=false,timer,ring,epoch=0;
menuMotion(menu);
const spdWrap=document.createElement('div');sw.after(spdWrap);
const buildSpeed=()=>spdWrap.replaceChildren(...speedGroup(buildSpeed));buildSpeed();
function schedule(on,delay=5500){
 if(speed()==='normal')delay=Math.round(delay*1.1);
 epoch++;
 clearTimeout(timer);ring?.remove();target.classList.remove('demo-press');
 active=on;
 play.innerHTML=ico(on?'pause':'play',16);
 play.title=on?'Pause auto-play':'Start auto-play';
 play.setAttribute('aria-label',play.title);
 sw.textContent='Auto-play: '+(on?'on':'off');
 if(on){
  const id=epoch;
  if(window.DEX.intro)window.DEX.intro.then(()=>{if(active&&epoch===id)timer=setTimeout(reveal,1900)});
  else timer=setTimeout(reveal,delay);
 }
}
async function reveal(){
 const id=epoch;
 if(await preview(target,()=>active&&epoch===id))tap();
 else if(id===epoch)stop();
}
function tap(){
 const r=target.getBoundingClientRect();
 ring=document.createElement('span');
 ring.className='rip home-ripple';ring.setAttribute('aria-hidden','true');
 ring.style.left=r.left+r.width*.76+'px';ring.style.top=r.top+r.height/2+'px';
 document.body.append(ring);target.classList.add('demo-press');
 timer=setTimeout(()=>{
  if(fdr)document.querySelector('.estimate [name=auto]').value='1';
  else target.search=target.search.replace(/&auto=0/,'')+'&auto=1';
  target.click();
 },580);
}
function expand(open){
 menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
}
play.onclick=sw.onclick=()=>{expand(false);schedule(!active,1200)};
menu.querySelectorAll('#demoNow,[data-route]').forEach(btn=>btn.onclick=()=>{
 expand(false);schedule(false);
 if(!fdr)target=document.querySelector('.path-grid a[href*="path='+(btn.dataset.route||'debt')+'"]');
 schedule(true,150);
});
toggle.onclick=()=>{
 expand(menu.hidden);
 if(menu.hidden){if(active)schedule(true,1800)}
 else{epoch++;clearTimeout(timer);ring?.remove();target.classList.remove('demo-press')}
};
function stop(){
 if(active)schedule(false);
 if(fdr)document.querySelector('.estimate [name=auto]').value='0';
 else target.search=target.search.replace(/&auto=1/,'&auto=0');
}
for(const type of ['pointerdown','wheel','keydown','input']){
 document.addEventListener(type,e=>{
  if(e.key==='Escape'&&!menu.hidden){toggle.click();toggle.focus();return}
  if(!panel.contains(e.target)&&!e.target.closest?.('.play-status,.demo-curtain')){expand(false);if(active)notifyPause();stop()}
 },{passive:true});
}
const notifyPause=playback(()=>active,()=>{epoch++;clearTimeout(timer);ring?.remove();target.classList.remove('demo-press')},()=>{if(active&&menu.hidden)schedule(true,1900)});
window.addEventListener('pagehide',e=>{if(!e.persisted)stop()});
schedule(!location.hash&&(!document.hidden||!!window.DEX.intro)&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward');

// Keep the destination in history while allowing a new gesture to take over.
let scrollFrame;
for(const event of ['wheel','touchstart','pointerdown','keydown']){
 window.addEventListener(event,()=>cancelAnimationFrame(scrollFrame),{passive:true});
}
document.querySelectorAll('a[href="'+action+'"]').forEach(link=>link.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
 e.preventDefault();
 cancelAnimationFrame(scrollFrame);
 if(location.hash!==action)history.pushState(null,'',action);
 const start=performance.now(),from=scrollY;
 const duration=matchMedia('(prefers-reduced-motion:reduce)').matches?0:Math.min(660,300+from*.12);
 function tick(now){
  const t=duration?Math.max(0,Math.min(1,(now-start)/duration)):1;
  window.scrollTo({top:from*(1-t*t*(3-2*t)),behavior:'instant'});
  if(t<1)scrollFrame=requestAnimationFrame(tick);
  else document.querySelector(fdr?'#amount':'.path-grid a').focus({preventScroll:true});
 }
 tick(start);
}));

// Keep native summary keyboard handling. Measure the current height again
// on each tap so even a quick reversal starts where the last frame left off.
for(const row of document.querySelectorAll('#answers details')){
 const summary=row.querySelector('summary');
 let motion;
 summary.addEventListener('click',event=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!row.animate)return;
  event.preventDefault();
  const opening=!row.open||row.classList.contains('closing');
  const from=row.getBoundingClientRect().height;
  motion?.cancel();
  row.classList.toggle('closing',!opening);
  row.open=true;
  const to=opening?row.getBoundingClientRect().height:summary.getBoundingClientRect().height+1;
  motion=row.animate([{height:from+'px'},{height:to+'px'}],{duration:opening?350:275,easing:'cubic-bezier(.3,.08,.22,1)'});
  motion.onfinish=()=>{
   row.open=opening;
   row.classList.remove('closing');
   motion=null;
  };
  if(opening){
   const y=row.getBoundingClientRect().top;
   const gap=innerWidth<900?78:24;
   const offset=Math.min(y-gap,y+to+gap-innerHeight);
   if(offset>0)window.scrollBy({top:offset,behavior:'smooth'});
  }
 });
}

/* Start from this page and keep the test flags (first deposit, simulated deposit outcomes, tester tag, language, notes, edit) */
{
 const keep=['deposit','amt','depositsim','t','lang','notes','edit'],cur=new URLSearchParams(location.search),extra=keep.filter(k=>cur.has(k));
 if(extra.length){
  const form=document.querySelector('.estimate');
  if(form)extra.forEach(k=>{const i=document.createElement('input');i.type='hidden';i.name=k;i.value=cur.get(k);form.append(i)});
  document.querySelectorAll('a[href^="?"]').forEach(a=>{try{const u=new URL(a.getAttribute('href'),location.href);extra.forEach(k=>u.searchParams.set(k,cur.get(k)));a.setAttribute('href',u.pathname+u.search+u.hash)}catch(_){}});
 }
}
