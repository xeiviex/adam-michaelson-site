import { BRANDS } from './brands.js';
<<<<<<< HEAD
import { icon } from './dom.js?v=fdrtest8';
=======
import { icon } from './dom.js?v=fdrtest4';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa
export const B=BRANDS[window.DEX.brand], fdr=B.id==='fdr', base='/fdr/test/';
export const ico=(key,size=20)=>'<span class="ico" aria-hidden="true">'+icon(key,size,2)+'</span>';
export const money=(v)=>Number(v).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2,minimumFractionDigits:0});
export const nav=(compact=false)=>`<header class="mast"><div class="bound"><a href="${base}" class="logo"><img src="${B.logo}" alt="${B.name}"></a>
${compact?'':`<nav>${fdr?'<a href="#process">How it works</a><a href="#eligible">Eligible debts</a>':'<a href="?path=debt&auto=0">Debt relief</a><a href="?path=borrow">Loans</a><a href="?path=invest">Banking & investing</a>'}<a href="#answers">FAQs</a></nav>`}
${compact?'<span class="demo-tag">Interactive demo</span>':fdr?'<a class="phone-link" href="tel:+18004875303">'+ico('phone',18)+'<span>(800) 487-5303</span></a>':''}
<a class="account-link" href="${compact?base:base+'account/'}">${compact?'Exit':fdr?'Client login':'My account'} ${ico('chevR',15)}</a></div></header>`;
document.body.className='public-site '+(fdr?'freedom':'ach');
