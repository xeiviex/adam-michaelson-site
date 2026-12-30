<<<<<<< HEAD
import {icon} from './dom.js?v=fdrtest8';
=======
import {icon} from './dom.js?v=fdrtest4';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa
const narrow=matchMedia('(max-width:899px)');
function sheet(title,content){
 const box=document.createElement('dialog');
 box.className='mSheet';
 box.setAttribute('aria-label',title);
 box.innerHTML='<header><strong></strong><button aria-label="Close">'+icon('x',20)+'</button></header>';
 box.querySelector('strong').textContent=title;
 box.append(content);
 document.body.append(box);
 const close=()=>box.close();
 box.querySelector('button').onclick=close;
 box.onclick=e=>{if(e.target===box||e.target.closest('a'))close()};
 box.onclose=()=>{narrow.removeEventListener('change',close);box.remove()};
 narrow.addEventListener('change',close);
 box.showModal();
 return box;
}
function trigger(label,glyph,handler){
 const b=document.createElement('button');
 b.className='mTrigger';b.type='button';b.setAttribute('aria-label',label);
 b.setAttribute('aria-haspopup','dialog');b.innerHTML=icon(glyph,21);b.onclick=handler;
 return b;
}
export function homeMenu(){
 const nav=document.querySelector('.mast nav');
 nav.parentElement.append(trigger('Open menu','menu',()=>sheet('Menu',nav.cloneNode(true))));
}
export function mobileHelp(suggestions){
 const row=document.querySelector('.dock-row');
 const qLabel=()=>document.body.dataset.lang==='es'?'Preguntas sugeridas':'Suggested questions';
 const qBtn=trigger(qLabel(),'list',()=>{
  const list=document.createElement('div');
  const dialog=sheet(qLabel(),list);
  qBtn.setAttribute('aria-expanded','true');dialog.addEventListener('close',()=>{qBtn.setAttribute('aria-expanded','false');qBtn.focus({preventScroll:true})});
  for(const original of suggestions.children){
   const b=document.createElement('button');b.textContent=original.textContent;
   b.onclick=()=>{dialog.close();original.click()};
   list.append(b);
  }
 });
 qBtn.innerHTML='<span class="qm" aria-hidden="true">?</span>';qBtn.setAttribute('aria-expanded','false');qBtn.title=qLabel();
 new MutationObserver(()=>{qBtn.setAttribute('aria-label',qLabel());qBtn.title=qLabel()}).observe(document.body,{attributes:true,attributeFilter:['data-lang']});
 row.prepend(qBtn);
 const viewport=window.visualViewport;
 if(viewport){
  const resize=()=>{
   document.documentElement.style.setProperty('--visible-height',viewport.height+'px');
   document.body.classList.toggle('mTyping',innerHeight-viewport.height>130&&viewport.scale===1);
  };
  viewport.addEventListener('resize',resize);resize();
 }
}
export function mobileSteps(){
 const side=document.querySelector('.xp aside');
 const label=side.querySelector('h3').textContent;
 const b=trigger('View progress for '+label,'chevD',()=>sheet(label,side.querySelector('ol').cloneNode(true)));
 side.append(b);
}
export function accountTabs(tab,select){
 const page=document.querySelector('.xa');
 const nav=document.createElement('nav');
 nav.className='mTabs';nav.setAttribute('aria-label','Account sections');
 for(const [id,name,glyph] of [['overview','Overview','home'],['goals','Goals','star'],['activity','Activity','list']]){
  const b=document.createElement('button');
  b.innerHTML=icon(glyph,21)+name;
  b.onclick=()=>{select(id);scrollTo(0,0)};
  nav.append(b);b.dataset.page=id;
 }
 page.append(nav);
 select(tab);
}
