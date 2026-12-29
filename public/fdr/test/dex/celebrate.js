// Paint only inside the mountain artwork. All positions use the artwork's local bounds.
export function celebrate(hero,title,detail){
  if(!hero?.isConnected)return;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layer=document.createElement('div');
  layer.setAttribute('role','status');
  layer.style.cssText='position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden;display:grid;place-items:center;text-align:center;color:white;border-radius:inherit;background:linear-gradient(180deg,#081a42b8,#09224dbd 55%,#10285099);container-type:inline-size';
  const canvas=document.createElement('canvas');
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%';
  const message=document.createElement('div');
  message.style.cssText='position:relative;text-shadow:0 2px 14px #07183faa;padding:0 12px;max-width:94%';
  const headline=document.createElement('div'),sub=document.createElement('div');
  headline.textContent=title;
  headline.style.cssText='font-size:clamp(26px,6.3cqw,74px);font-weight:800;line-height:1.06;letter-spacing:-.045em;text-wrap:balance';
  sub.textContent=detail;
  sub.style.cssText='font-size:clamp(13px,2cqw,21px);font-weight:600;line-height:1.35;margin-top:8px;text-wrap:balance';
  message.append(headline,sub);
  layer.append(canvas,message);
  if(getComputedStyle(hero).position==='static')hero.style.position='relative';
  hero.append(layer);
  const ctx=canvas.getContext('2d');
  const colors=['#ffcb5a','#a2f7ff','#ff927b','#fff3c3','#bba9ff'];
  const bursts=[[.16,.28,.5,0],[.82,.32,.83,1],[.54,.15,1.18,3],[.08,.58,1.55,4],[.91,.63,1.92,2],[.30,.22,2.3,1],[.71,.20,2.55,0]];
  const stars=bursts.map(()=>Array.from({length:64},(_,i)=>{
    const a=i*2.4, speed=.35+Math.random()*.9;
    return [Math.cos(a)*speed,Math.sin(a)*speed,.86+Math.random()*.72];
  }));
  let prev,elapsed=0,width,height;
  function draw(now){
    if(!layer.isConnected)return;
    if(!document.hidden&&!document.querySelector('.play-status[open]'))elapsed+=Math.min(100,now-(prev??now));
    prev=now;
    const t=elapsed/1000;
    if(t>=4.35){layer.remove();return}
    if(still){requestAnimationFrame(draw);return}
    layer.style.opacity=Math.min(1,t*4,(4.35-t)*2.5);
    const enter=1-Math.pow(1-Math.min(1,t*1.55),3);
    message.style.transform='scale('+(.86+.14*enter)+')';
    message.style.opacity=enter;
    if(ctx){
      if(width!==layer.clientWidth||height!==layer.clientHeight){
        width=layer.clientWidth;height=layer.clientHeight;
        const scale=Math.min(devicePixelRatio,2);
        canvas.width=width*scale;canvas.height=height*scale;ctx.scale(scale,scale);
      }
      ctx.clearRect(0,0,width,height);
      const size=Math.min(width*.185,height*.45);
      ctx.lineCap='round';
      bursts.forEach(([x,y,start,c],i)=>{
        const age=t-start;
        if(age<-.4||age>1.6)return;
        const cx=width*x,cy=height*y;
        ctx.strokeStyle=colors[c];ctx.lineWidth=Math.max(1.45,size*.018);
        if(age<0){
          const tip=cy+height*age*age*5;
          ctx.globalAlpha=.9;ctx.beginPath();ctx.moveTo(cx,tip);ctx.lineTo(cx,tip+size*.18);ctx.stroke();return;
        }
        for(const [vx,vy,life] of stars[i]){
          if(age>=life)continue;
          ctx.globalAlpha=Math.min(1,(life-age)*1.85);
          ctx.beginPath();
          for(const u of [Math.max(0,age-.12),age]){
            const d=size*(1-Math.exp(-2.45*u));
            ctx.lineTo(cx+vx*d,cy+vy*d+size*.37*u*u);
          }
          ctx.stroke();
          ctx.fillStyle=age<.45?'#fff6d9':colors[c];
          const r=size*(1-Math.exp(-2.45*age));
          ctx.fillRect(cx+vx*r,cy+vy*r+size*.37*age*age,2,2);
        }
      });
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
