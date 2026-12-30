try { if (new URLSearchParams(location.search).has('edit')) sessionStorage.setItem('dexedit', '1'); } catch (_) {}
<<<<<<< HEAD
import { init as initAnalytics } from './analytics.js?v=fdrtest8';
=======
import { init as initAnalytics } from './analytics.js?v=fdrtest4';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa
initAnalytics();

// A direct visit or reload starts a tour. Internal handoffs continue the current one.
const q=new URLSearchParams(location.search);
const account=/^\/fdr\/test\/[^/]+/.test(location.pathname);
const achieve=window.DEX.brand==='achieve1';
let saved;
try { if(achieve) saved=JSON.parse(sessionStorage.getItem('achieve-demo')); } catch {}
const dashboard=account && saved?.goals?.length && !q.has('debt');
const navType=performance.getEntriesByType('navigation')[0]?.type;
const previous=document.referrer && new URL(document.referrer);
const handoff=navType==='navigate' && previous?.origin===location.origin &&
  previous.pathname===location.pathname && !previous.search && (q.has('path')||q.has('amount'));
const TEST=!!window.DEX.test; if(TEST)document.documentElement.classList.add('dex-test');
const showIntro=!TEST&&!dashboard&&!handoff&&!location.hash&&navType!=='back_forward'&&q.get('auto')!=='0';
let release;
if(showIntro)window.DEX.intro=new Promise(resolve=>{release=resolve});
else document.documentElement.classList.remove('demo-opening');

async function introduce(){
  const control=document.querySelector('.dev');
  if(!control)return;
  const ES=(q.get('lang')||navigator.language||'en').slice(0,2)==='es';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay=document.createElement('dialog');
  overlay.className='demo-curtain';
  overlay.setAttribute('aria-labelledby','demo-title');
  overlay.setAttribute('aria-describedby','demo-explanation');
  overlay.innerHTML=`<style>
  dialog.demo-curtain{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:16px;box-sizing:border-box;border:0;background:none;overflow:auto;color:#14243c;font-family:var(--font,Figtree,sans-serif);overscroll-behavior:contain}
  .demo-curtain[open]{display:grid;place-items:center;align-content:safe center}
  .demo-curtain::backdrop{background:transparent}
  .demo-shade{position:absolute;inset:0;background:#000;pointer-events:none}
  .demo-light{position:relative;width:min(410px,100%);max-height:none;box-sizing:border-box;padding:30px 28px 19px;background:#fff;border-radius:24px;box-shadow:0 24px 72px #06193455;text-align:center;opacity:0}
  .demo-light h2{margin:16px 0 9px;font:750 clamp(21px,4vw,24px)/1.18 var(--font,Figtree,sans-serif);letter-spacing:-.035em;color:#14243c;text-wrap:balance}
  .demo-light p{display:grid;margin:0 auto;max-width:330px;font-size:16px;line-height:1.48;color:#4b5b72;text-wrap:balance}
  .demo-light .typed,.demo-light .reserve{grid-area:1/1;min-width:0;overflow-wrap:anywhere}
  .demo-light .reserve{visibility:hidden}
  .demo-light button{margin:13px 0 0;border:0;background:none;color:var(--ind);font:inherit;font-size:14px;font-weight:700;min-height:42px;cursor:pointer;padding:0 14px}
  .demo-light button:hover{text-decoration:underline}
  .demo-emblem{display:inline-grid;place-items:center;background:var(--ind-t,#eef1fc);color:var(--ind);border-radius:50%;width:48px;height:48px}
  @media(max-height:450px){.demo-light{padding:12px 16px}.demo-emblem{display:none}.demo-light h2{margin-top:4px}.demo-light button{margin-top:4px}}
  </style><div class="demo-shade"></div><section class="demo-light">
  <span class="demo-emblem"><svg width="23" height="23" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5Q7 3 8.5 3.8L20 11Q21.5 12 20 13L8.5 20.2Q7 21 7 19.5Z"/></svg></span>
  <h2 id="demo-title" tabindex="-1" autofocus style="outline:none">${ES?'Este prototipo se reproduce automáticamente.':'This prototype is set to auto-play.'}</h2>
  <p id="demo-explanation"><span class="reserve"></span><span class="typed" aria-hidden="true"></span></p>
  <button type="button">${ES?'Empezar ahora':'Start now'}</button></section>`;
  const panel=overlay.querySelector('section'),shade=overlay.querySelector('.demo-shade');
  const typed=overlay.querySelector('.typed'),reserve=overlay.querySelector('.reserve');
  function locationText(){
    const r=control.getBoundingClientRect();
    const lo=r.y>innerHeight/2,ri=r.x+r.width/2>innerWidth/2;
    if(ES)return 'Usa el control de '+(lo?'abajo':'arriba')+' a la '+(ri?'derecha':'izquierda')+' para pausar, reanudar o saltar a otra parte.';
    return 'You can pause, play, or jump to a spot with the control in the '+(lo?'lower':'upper')+' '+(ri?'right':'left')+' of the screen.';
  }
  let text=locationText();
  reserve.textContent=text;
  overlay.querySelector('p').setAttribute('aria-label',text);
  document.body.append(overlay);
  const listeners=new AbortController();
  overlay.showModal();
  document.documentElement.classList.remove('demo-opening');
  try{
    await new Promise(resolve=>{
      let resizeNeeded=true;
      window.addEventListener('resize',()=>{resizeNeeded=true},{signal:listeners.signal});
      let shown=-1,prev,elapsed=0,frame,exiting=false;
      const ease=t=>1-(1-Math.min(1,Math.max(0,t)))**3;
      const start=reduced?0:900,duration=reduced?0:text.length*27;
      const finish=()=>{
        if(exiting)return;
        exiting=true;
        cancelAnimationFrame(frame);
        const r=control.getBoundingClientRect(), b=panel.getBoundingClientRect();
        const dx=r.left+r.width/2-b.left-b.width/2,dy=r.top+r.height/2-b.top-b.height/2;
        const timing={duration:reduced?150:670,fill:'forwards',easing:'cubic-bezier(.55,0,.18,1)'};
        shade.animate([{opacity:shade.style.opacity||1},{opacity:0}],timing);
        const fly=panel.animate(reduced?[{opacity:1},{opacity:0}]:[
          {transform:panel.style.transform||'none',opacity:panel.style.opacity||0},
          {offset:.69,opacity:.94},
          {transform:'translate('+dx+'px,'+dy+'px) scale(.08)',opacity:0}
        ],timing);
        fly.finished.then(resolve,resolve);
      };
      overlay.onclick=finish;
      overlay.oncancel=e=>{e.preventDefault();finish()};
      window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);resolve()},{once:true,signal:listeners.signal});
      function tick(now){
        if(!document.hidden&&!document.querySelector('.play-status[open]'))elapsed+=Math.min(80,now-(prev??now));
        prev=now;
        const enter=reduced?1:ease((elapsed-310)/510);
        shade.style.opacity=reduced ? .55:1-.45*ease(elapsed/780);
        panel.style.opacity=enter;
        panel.style.transform='translateY('+(1-enter)*12+'px) scale('+(.96+.04*enter)+')';
        const updated=resizeNeeded?locationText():text;resizeNeeded=false;
        if(updated!==text){
          text=updated;shown=-1;reserve.textContent=text;
          overlay.querySelector('p').setAttribute('aria-label',text);
        }
        const count=reduced?text.length:Math.max(0,Math.floor((elapsed-start)/27));
        if(shown!==Math.min(count,text.length)){
          shown=Math.min(count,text.length);
          typed.replaceChildren(text.slice(0,count),Object.assign(document.createElement('span'),{className:'reserve',textContent:text.slice(count)}));
        }
        if(elapsed>=start+duration+(reduced?4100:1750))finish();
        else frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    });
    control.style.borderRadius=getComputedStyle(control.querySelector('.dev-main') || control).borderTopLeftRadius;
    /* On phones the control is a full-width row, so the ring pulses inside it instead of spreading outside as a strip. */
    const wide=control.getBoundingClientRect().width>innerWidth*.8;
    return control.animate(wide?[{boxShadow:'inset 0 0 0 4px var(--ind)'},{boxShadow:'inset 0 0 0 4px transparent'}]:[{boxShadow:'0 0 0 0 var(--ind)'},{boxShadow:'0 0 0 11px transparent'}],{duration:reduced?0:780}).finished.catch(()=>{});
  }finally{listeners.abort();overlay.close();overlay.remove()}
}
// Load the single variable face alongside the route, before first render.
// Keep the system stack for this visit if the font is unavailable or stalls.
const face=document.fonts.load('700 16px Figtree').then(f=>f.length>0,()=>false);
const ready=Promise.race([face,new Promise(resolve=>setTimeout(()=>resolve(false),750))]);
if(!await ready)document.documentElement.style.setProperty('--font','system-ui, sans-serif');
try{
<<<<<<< HEAD
  if(dashboard) (await import('./paths.js?v=fdrtest8')).account(saved);
  else if(account || q.has('stage') || q.has('amount') || q.get('path')==='debt' || (q.has('auto')&&!q.has('path'))) await import('./dex.js?v=fdrtest8');
  else if(achieve && ['borrow','invest'].includes(q.get('path'))) (await import('./paths.js?v=fdrtest8')).start(q.get('path'));
  else await import('./front.js?v=fdrtest8');
=======
  if(dashboard) (await import('./paths.js?v=fdrtest4')).account(saved);
  else if(account || q.has('stage') || q.has('amount') || q.get('path')==='debt' || (q.has('auto')&&!q.has('path'))) await import('./dex.js?v=fdrtest4');
  else if(achieve && ['borrow','invest'].includes(q.get('path'))) (await import('./paths.js?v=fdrtest4')).start(q.get('path'));
  else await import('./front.js?v=fdrtest4');
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa
  if(showIntro)await introduce();
}finally{
  document.documentElement.classList.remove('demo-opening');
  release?.();
  delete window.DEX.intro;
}
