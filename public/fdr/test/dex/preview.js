<<<<<<< HEAD
import {sleep,reduced,isPaused} from './dom.js?v=fdrtest8';
=======
import {sleep,reduced,isPaused} from './dom.js?v=fdrtest4';
>>>>>>> 8a79b846472bbeb7a6ef9b1d370e46da2e7c17aa

// Work in viewport coordinates, but move only the surface owning this action.
function measure(el){
 const root=document.scrollingElement;
 let scroller=root;
 for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){
  if(/^(auto|scroll)$/.test(getComputedStyle(p).overflowY)&&p.scrollHeight>p.clientHeight+1){scroller=p;break}
 }
 const r=el.getBoundingClientRect(),v=window.visualViewport;
 let top=v?.offsetTop||0,bottom=top+(v?.height||innerHeight);
 if(scroller!==root){
  const bounds=scroller.getBoundingClientRect();
  top=Math.max(top,bounds.top+scroller.clientTop);
  bottom=Math.min(bottom,bounds.top+scroller.clientTop+scroller.clientHeight);
 }
 if(el.closest('.stream'))top=Math.max(top,el.closest('.stream').getBoundingClientRect().top+65);
 const above=el.closest('.xp')?'.mast,.xp aside':el.closest('.path-grid,.estimate,.xp')?'.mast':'';
 if(above)for(const bar of document.querySelectorAll(above)){
  if((!bar.matches('.xp aside')||innerWidth<900)&&['fixed','sticky'].includes(getComputedStyle(bar).position))top=Math.max(top,bar.getBoundingClientRect().bottom);
 }
 const below=el.closest('.hb-scroll')?'.hb-tabs':el.closest('.path-grid,.estimate,.xp')?'.dev':'';
 const bar=below&&document.querySelector(below);
 if(bar?.offsetHeight&&r.left<bar.getBoundingClientRect().right&&bar.getBoundingClientRect().top>innerHeight/2)bottom=Math.min(bottom,bar.getBoundingClientRect().top);
 const room=bottom-top-r.height;
 const margin=Math.min(20,Math.max(0,room/4));
 let delta=0;
 if(r.bottom>bottom-margin||r.top<top+margin){
  delta=r.top-(top+Math.max(0,room)*(r.bottom>bottom-margin ? .76 : .28));
 }
 const end=Math.min(scroller.scrollHeight-scroller.clientHeight,Math.max(0,scroller.scrollTop+delta));
 const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
 const visible=r.width>0&&r.height>0&&r.top>=top-1&&r.bottom<=bottom+1&&el.contains(hit);
 return {scroller,end,visible,r};
}
const frame=()=>new Promise(requestAnimationFrame);
async function move(scroller,end,live){
 const from=scroller.scrollTop,delta=end-from;
 if(Math.abs(delta)<2)return;
 const duration=reduced()?0:Math.min(560,265+Math.abs(delta)*.28);
 const start=performance.now();
 do{
  if(!live()||isPaused())return;
  const t=duration?Math.min(1,(performance.now()-start)/duration):1;
  scroller.scrollTo({top:from+delta*t*t*(3-2*t),behavior:'instant'});
  if(t===1)return;
  await frame();
 }while(true);
}
// Wait again if a disclosure, late image, resize or transition moved the target.
export async function preview(el,active=()=>true,dwell=1050){
 const live=()=>el?.isConnected&&active();
 for(let i=0;i<7&&live();i++){
  await sleep(0);
  if(!live())return false;
  const {scroller,end}=measure(el);
  await move(scroller,end,live);
  if(!live())return false;
  await sleep(85);
  if(!live())return false;
  const first=measure(el);
  if(!first.visible)continue;
  await sleep(dwell);
  if(!live())return false;
  const last=measure(el);
  if(last.visible&&Math.abs(first.r.top-last.r.top)<2&&Math.abs(first.r.left-last.r.left)<2)return true;
 }
 return false;
}
