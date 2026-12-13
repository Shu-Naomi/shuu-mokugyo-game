// Team犬小屋豆柴工房 • common opening v1. No storage, game loop or audio policy of its own.
(function(root){
  'use strict';
  const frames=new URL('assets/studio-shu.webp',document.currentScript.src).href;

  function play({title,onBark=()=>{}}){
    if(!title || !document.body || document.getElementById('studio-launch'))return;
    const host=document.createElement('div');
    host.id='studio-launch';
    const shadow=host.attachShadow({mode:'open'});
    shadow.innerHTML=`<style>
:host {
  display:block; position:fixed; inset:0; z-index:2147483600; container-type:size;
  --safe-right:env(safe-area-inset-right,0px); --safe-bottom:env(safe-area-inset-bottom,0px);
}
* { box-sizing:border-box; }
button { font:inherit; color:inherit; cursor:pointer; touch-action:manipulation; }
#opening {
  position:absolute; inset:0; overflow:hidden; isolation:isolate;
  background:#05142e;
  color:#fff4d1; user-select:none; -webkit-user-select:none;
  --edge-x:max(2cqw,var(--safe-right)); --edge-y:max(2cqh,var(--safe-bottom));
}
#opening button { position:absolute; border:0; padding:0; background:transparent; }
#opening button:focus-visible { outline-offset:-4px; }
#opening :is(#studio-intro):focus-visible { outline:0; }
#studio-intro:focus-visible .studio-skip {
  text-decoration:underline; text-decoration-color:#ffdc8e; text-underline-offset:.33em;
}
#opening .paw { width:1.25em; height:1.2em; fill:currentColor; }
#opening #studio-intro {
  inset:0; width:100%; height:100%; display:grid; place-items:center;
  background:radial-gradient(ellipse 54% 60% at 50% 46%,#10375a,#0c2a47 55%,#071b32 100%);
}
.studio-stage {
  width:min(100cqw,177.78cqh); aspect-ratio:16/9; position:relative;
  container-type:inline-size; pointer-events:none;
}
.studio-stage canvas {
  position:absolute; top:1%; left:-50%; width:200%; height:auto;
  mask-image:linear-gradient(transparent 0,#000 14%,#000 95.6%,transparent 100%);
}
.studio-stage::before {
  content:""; position:absolute; left:26%; top:58.1%; width:48%; height:1px;
  background:linear-gradient(90deg,transparent,#99cded,transparent);
}
.studio-stage::after {
  content:""; position:absolute; top:15%; left:14%; width:2px; height:2px; border-radius:50%;
  background:#d4f2ff; box-shadow:8cqw 11cqw 3px #abeaff,-6cqw 15cqw #bce5ff,
   58cqw -2cqw #c2eaff,70cqw 6cqw 2px #e1ffff,78cqw 15cqw #a8eaff;
}
.studio-name {
  position:absolute; font-weight:900; white-space:nowrap;
  top:59.5%; left:0; width:100%; font-size:6.45cqw; letter-spacing:.06em; line-height:1.25;
  color:#fff5dc; opacity:0; transition:opacity .35s,text-shadow .28s;
}
.studio-stage.arriving .studio-name { opacity:.43; }
.studio-stage.signed .studio-name {
  opacity:1;
  text-shadow:0 .24cqw #a86732,0 .44cqw #061328,0 0 1.5cqw #ffd08f88;
}
.studio-name small {
  display:block; font:700 2.4cqw/1.2 system-ui,sans-serif; letter-spacing:.32em;
  color:#bde6ff; text-transform:uppercase; margin:0 0 .3cqw .32em; text-shadow:none;
}
.studio-seal {
  display:flex; align-items:center; justify-content:center; gap:1.4cqw; margin-top:1.6cqw;
  color:#a7e0ff; font-size:2.2cqw;
}
.studio-stage.signed .studio-seal .paw { animation:seal-stamp .36s ease-out; }
@keyframes seal-stamp { 0% { transform:scale(1.85); opacity:0; } 72% { transform:scale(.92); } }
.studio-seal::before,.studio-seal::after {
  content:""; width:13cqw; height:1px; background:linear-gradient(90deg,transparent,#98d7ff);
}
.studio-seal::after { transform:scaleX(-1); }
.studio-skip {
  position:absolute; bottom:var(--edge-y); font:600 clamp(12px,1.5cqw,18px)/1.25 system-ui,sans-serif;
  color:#e2f6ff; text-shadow:0 1px 4px #001333;
}
.studio-skip { right:var(--edge-x); padding:10px 0; }

@media (prefers-reduced-motion:reduce) {
  #opening *,#opening *::before,#opening .studio-stage.signed .studio-seal .paw { animation:none; transition:none; }
}
</style><div id="opening">
    <button type="button" id="studio-intro" aria-label="Team犬小屋豆柴工房　ロゴをスキップ">
      <span class="studio-stage" aria-hidden="true">
        <img id="studio-frames" hidden alt="">
        <canvas width="1536" height="247"></canvas>
        <span class="studio-name"><small>Team</small>犬小屋豆柴工房<span class="studio-seal"><svg class="paw" viewBox="0 0 24 23" aria-hidden="true"><ellipse cx="4" cy="8" rx="3" ry="4" transform="rotate(-24 4 8)"/><ellipse cx="10" cy="4" rx="3" ry="4"/><ellipse cx="16" cy="4" rx="3" ry="4"/><ellipse cx="21" cy="9" rx="3" ry="4" transform="rotate(24 21 9)"/><path d="M12 11c-4 0-8 5-8 8 0 5 5 3 8 2 3 1 8 3 8-2 0-3-4-8-8-8z"/></svg></span></span>
      </span>
      <span class="studio-skip">スキップ  〉</span>
    </button>
</div>`;
    const sheet=shadow.getElementById('studio-frames');
    sheet.src=frames;
    const stage=shadow.querySelector('.studio-stage');
    const skip=shadow.getElementById('studio-intro');
    const reduce=root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prior=document.activeElement;
    const wasInert=title.inert;
    let raf;
    function key(event){
      if(event.altKey || event.ctrlKey || event.metaKey)return;
      if(!['Enter',' ','Escape'].includes(event.key))return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if(!event.repeat)finish();
    }
    function finish(){
      cancelAnimationFrame(raf);
      root.removeEventListener('keydown',key,true);
      host.remove();
      title.inert=wasInert;
      if(title.contains(prior))prior.focus({preventScroll:true});
    }
    skip.addEventListener('click',event=>{
      event.stopPropagation();
      finish();
    });
    root.addEventListener('keydown',key,true);
    title.inert=true;
    document.body.appendChild(host);
    skip.focus({preventScroll:true});
    const draw=studioRenderer(stage.querySelector('canvas'),sheet);
    if(!draw){finish();return;}
    const requested=performance.now();
    let start;
    let barked=false, last=-1;
    function tick(now){
      // Wait for the first cel without trapping anyone on a stalled request.
      if(!sheet.complete){
        if(now-requested>2000)finish();
        else raf=requestAnimationFrame(tick);
        return;
      }
      if(!sheet.naturalWidth){finish();return;}
      start??=now;
      const time=Math.max(0,(now-start)/1000);
      if(time>=4){finish();return;}
      // Hold on a still signature when the player prefers reduced motion.
      const t=reduce?3.6:time;
      const pose=studioPose(t);
      const barking=pose.cel===3;
      if(barking && !barked){
        barked=true;
        if(!document.hidden){
          try { onBark(); } catch { /* Optional sound must never block the title. */ }
        }
      }
      if(t-last>=1/30){
        draw(pose);
        stage.classList.toggle('arriving',t>=.32);
        stage.classList.toggle('signed',t>=1.72);
        last=t;
      }
      raf=requestAnimationFrame(tick);
    }
    tick(requested);

  }

// Six illustrated cels, ordered left to right in two rows. Keep the original
// silhouettes and use the centre of the chest as a consistent running anchor.
function studioPose(t){
  if(t<1.26){
    const p=t/1.26;
    const cel=Math.floor(t*8)%2;
    return {cel,x:Math.round(-310+694*p*(1.46-.46*p))};
  }
  if(t<1.72)return {cel:2,x:384};
  if(t<2.46)return {cel:3,x:384};
  return {cel:4+Math.floor((t-2.46)*5)%2,x:384};
}

function studioRenderer(canvas,sheet){
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  // Only the illustrated strip is part of the animation. The typography and
  // controls below it in the storyboard are replaced with native controls.
  const anchors=[111,175,266,270,268,268];
  return ({cel,x})=>{
    // Extend the runway beyond the central 16:9 composition on wide phones.
    const centre=x+384;
    const left=centre-anchors[cel]+10;
    ctx.clearRect(0,0,1536,247);
    ctx.drawImage(sheet,(cel%3)*553+10,Math.floor(cel/3)*466+10,533,238,left,9,533,238);
    // Feather the empty side margins into the wide background.
    const edge=ctx.createLinearGradient(left,0,left+533,0);
    edge.addColorStop(0,'transparent');
    edge.addColorStop(cel===0 ? .012 : cel===1 ? .084 : .16,'black');
    edge.addColorStop(cel<2 ? (anchors[cel]+80)/533 : .86,'black');
    if(cel<2)edge.addColorStop((anchors[cel]+138)/533,'transparent');
    edge.addColorStop(1,'transparent');
    ctx.globalCompositeOperation='destination-in';
    ctx.fillStyle=edge;
    ctx.fillRect(0,0,1536,247);
    ctx.globalCompositeOperation='source-over';
  };
}

  root.InugoyaStudio=Object.freeze({play});
})(globalThis);
