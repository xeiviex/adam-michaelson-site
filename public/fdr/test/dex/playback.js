<<<<<<< HEAD
import {setPaused,icon} from './dom.js?v=fdrtest8';
=======
import {setPaused,icon} from './dom.js?v=fdrtest4';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa

// Pause the existing enrollment clock in place. Timer-driven demos supply
// their own hold and resume functions so a tab switch cannot submit a step.
export function playback(active, hold=()=>setPaused(true), resume=()=>setPaused(false)){
 let modal,notice,expiry,returnTimer,away=false,leaving=false;
 function clearNotice(){
  clearTimeout(expiry);notice?.remove();notice=null;
 }
 function show(text){
  const control=document.querySelector('.dev');
  if(!control)return;
  clearNotice();
  notice=document.createElement('span');
  const paused=text==='Auto-paused';
  notice.className='play-notice '+(paused?'is-paused':'is-resuming');
  notice.setAttribute('role','status');
  notice.innerHTML='<span class="ico" aria-hidden="true">'+icon(paused?'pause':'play',17,2.5)+'</span>';
  notice.append(text);
  control.append(notice);
  expiry=setTimeout(()=>notice?.classList.add('out'),paused?3200:1850);
 }
 function status(on){
  modal.innerHTML='<span class="ico">'+icon(on?'play':'pause',20,2)+'</span><span role="status">'+(on?'Resuming auto-play':'Auto-play paused')+'</span>';
 }
 function leave(){
  if(leaving||(!active()&&!away))return;
  clearTimeout(returnTimer);clearNotice();
  if(!away){
   away=true;hold();
   modal=document.createElement('dialog');modal.className='play-status';
   modal.setAttribute('aria-label','Prototype playback');
   modal.oncancel=e=>e.preventDefault();
   document.body.append(modal);
   status(false);modal.showModal();
  }else{modal.classList.remove('out');status(false)}
 }
 function back(){
  if(!away||document.hidden)return;
  clearTimeout(returnTimer);
  modal.classList.add('out');
  returnTimer=setTimeout(()=>{
   if(document.hidden)return;
   modal.close();modal.remove();away=false;
   const announce=()=>{if(active()&&!away)show('Resuming auto-play')};
   if(window.DEX?.intro)window.DEX.intro.then(announce);else announce();
   resume();
  },250);
 }
 // Autofill popovers can take window focus while the page stays visible.
 document.addEventListener('visibilitychange',()=>document.hidden?leave():back());
 window.addEventListener('pagehide',e=>{
  if(e.persisted){leave();return}
  leaving=true;clearTimeout(returnTimer);clearNotice();
  if(away){modal.remove();away=false;setPaused(false)}
 });
 window.addEventListener('pageshow',()=>{leaving=false;if(document.hidden)leave();else back()});
 setTimeout(()=>{if(document.hidden)leave()},0);
 document.addEventListener('click',e=>{
  if(!e.composedPath().some(el=>el.matches?.('#devPlay,#devAuto,#demoNow,[data-route]')))return;
  if(active())show('Resuming auto-play');else clearNotice();
 });
 return ()=>{if(!away)show('Auto-paused')};
}
