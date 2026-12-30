<<<<<<< HEAD
import {preview} from './preview.js?v=fdrtest8';
import { h, icon, sleep, reduced } from './dom.js?v=fdrtest8';
import { PL_BANKS, bankMark } from './banks.js?v=fdrtest8';
=======
import {preview} from './preview.js?v=fdrtest4';
import { h, icon, sleep, reduced } from './dom.js?v=fdrtest4';
import { PL_BANKS, bankMark } from './banks.js?v=fdrtest4';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa
let plRoot = null;
export function plaidLink(mode = 'add') {
  if (plRoot) return Promise.resolve(null);
  return new Promise(resolve => {
    let bank, acct, result, timer;
    const previous=document.activeElement, locked=document.body.classList.contains('modal-open');
    const box=h('div',{class:'pl-box',role:'dialog','aria-modal':'true','aria-labelledby':'pl-title'});
    const overlay=h('div',{class:'pl'},box);
    plRoot=overlay; document.body.append(overlay); document.body.classList.add('modal-open');
    function close() {
      if (plRoot!==overlay) return;
      clearTimeout(timer); overlay.remove(); plRoot=null;
      if(!locked) document.body.classList.remove('modal-open');
      previous?.focus({preventScroll:true}); resolve(result || null);
    }
    box.addEventListener('keydown',e=>{
      if(e.key==='Escape') {e.stopPropagation();close();}
      if(e.key!=='Tab') return;
      const items=Array.from(box.querySelectorAll('input,button:not(:disabled)'));
      const first=items[0], last=items.at(-1);
      if(e.shiftKey && (document.activeElement===first || document.activeElement.id==='pl-title')) {e.preventDefault();last.focus();}
      else if(!e.shiftKey && document.activeElement===last) {e.preventDefault();first.focus();}
    });
    const action=(label,fn,id,cls='btn')=>h('button',{type:'button',class:cls,id,onclick:fn},label);
    const symbol=(key,size)=>h('span',{class:'ico',html:icon(key,size,2.2),'aria-hidden':'true'});
    function view(title,sub,...nodes) {
      const heading=h('h3',{id:'pl-title',tabindex:-1},title);
      box.replaceChildren(h('div',{class:'pl-top'},h('span',{class:'pl-sec'},symbol('lock',16),'Bank connection'),
        h('button',{type:'button',class:'pl-x','aria-label':'Close',onclick:close},symbol('x',18))),
        heading,sub?h('p',{class:'pl-sub'},sub):'',...nodes);
      box.scrollTop=0; heading.focus({preventScroll:true});
    }
    function pick() {
      const q=h('input',{class:'inp',placeholder:'Search banks','aria-label':'Search banks',type:'search'});
      const list=h('div',{class:'pl-list'});
      const clean=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
      function draw() {
        const matches=PL_BANKS.filter(b=>clean(b).includes(clean(q.value)));
        list.replaceChildren(...matches.map(b=>h('button',{type:'button',class:'pl-row','data-bank':b,onclick:()=>{bank=b;authorize();}},
          bankMark(b),b,symbol('chevR',16))));
        if (!matches.length) list.append(h('p',{class:'pl-sub'},'No matching banks. Try another name.'));
      }
      q.addEventListener('input',draw); draw();
      view('Select your bank','Choose the bank you want to link.',q,list);
    }
    function authorize() {
      const connect=action('Connect to '+bank,start,'pl_go');
      function start(){
        view('Connecting to '+bank,null,h('div',{class:'pl-spin'}));
        timer=setTimeout(accounts,reduced()?0:650);
      };
      view('Connect to '+bank,'Choose an account to share its balance and activity.',
        h('div',{class:'pl-record'},bankMark(bank),h('b',null,bank)),connect,action('Choose another bank',pick,null,'lnk'));
    }
    function accounts() {
      acct=null;
      const submit=action(mode==='change'?'Use for future deposits':'Link account',finish,'pl_ok');
      submit.disabled=true;
      const l4=k=>{try{const s='fdr-test-l4-'+k;let v=sessionStorage.getItem(s);if(!v){v=String(1000+Math.floor(Math.random()*9000));sessionStorage.setItem(s,v)}return v}catch(_){return k==='c'?'4821':'9037'}};
      const opts=[['Checking',l4('c')],['Savings',l4('s')]].map(([n,l])=>h('button',{type:'button',class:'opt','data-acct':n,'aria-pressed':'false',onclick:e=>{
        acct=n+' ••'+l; submit.disabled=false;
        opts.forEach(x=>{const on=x===e.currentTarget;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on));});
      }},h('span',null,n+' ••'+l)));
      view('Choose an account',mode==='add'?'Link this account for balances and activity. Your deposit plan stays the same.':'Choose the account for your monthly program deposits.',
        h('div',{class:'pl-record'},bankMark(bank),h('b',null,bank)),h('div',{class:'choice'},opts),submit,action('Choose another bank',pick,null,'lnk'));
    }
    function finish() {
      if(!acct) return;
      result=bank+' '+acct;
      const status=h('div',{class:'pl-confirm',role:'status'},
        h('div',{class:'pl-record'},bankMark(bank),h('div',null,h('b',null,bank),h('small',null,acct)),
          h('span',{class:'pl-status'},symbol('check',14),'Linked')),
        h('div',{class:'pl-next'},symbol('lock',16),'No money moved'));
      const next=mode==='fund'?'Review this account before continuing.':mode==='enroll'?'Choose your first deposit date next.':mode==='change'?'Future program deposits will use this account.':'You can now see this account in Accounts. Your deposit plan is unchanged.';
      view(mode==='change'?'Deposit account updated':'Account connected',next,status,
        action(mode==='enroll'?'Choose deposit date':'Done',close,'pl_done'));
    }
    pick();
  });
}
export async function plaidAuto(wait=sleep) {
  const overlay=plRoot;
  const click=async(selector,pause)=>{
    for(let i=0;i<60 && plRoot===overlay;i++){
      const element=overlay?.querySelector(selector);
      if(element) {await wait(reduced()?0:pause);if(plRoot===overlay && element.isConnected){
        if(!await preview(element,()=>plRoot===overlay))return;
        await wait(0);
        if(plRoot===overlay&&element.isConnected)element.click();
      }return;}
      await wait(80);
    }
  };
  await click('.pl-row[data-bank]',650);await click('#pl_go',750);
  await click('.opt[data-acct]',650);await click('#pl_ok',600);await click('#pl_done',1500);
}

