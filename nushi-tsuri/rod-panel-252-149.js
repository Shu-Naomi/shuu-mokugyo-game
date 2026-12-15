// Input and the HUD share one prompt. Arrows describe the player's rod, not the fish.
(function(root){
  'use strict';
  const arrows={up:'↑',left:'←',right:'→',down:'↓'};
  const angles={up:0,right:90,down:180,left:270};
  const labels={up:'上',left:'左',right:'右',down:'下'};
  const css=`
    #rodWater{position:absolute;inset:0;width:100%;height:100%;z-index:2;image-rendering:pixelated;pointer-events:none}
    #fishScene.duel-rod #battleUi,#fishScene.duel-rod #fightHint,#rodPanel[hidden],#rodWater[hidden]{display:none!important}
    #rodPanel{--key:clamp(44px,12vh,54px);--edge:clamp(8px,2vw,24px);position:absolute;inset:0;z-index:8;pointer-events:none;color:#f5ffff;font-weight:800;text-shadow:1px 2px #09223b}
    #rodPad{position:absolute;bottom:var(--edge);left:var(--edge);display:grid;grid-template:repeat(3,var(--key))/repeat(3,var(--key));gap:1px}
    #fishScene.duel-rod{touch-action:none;user-select:none}
    #rodPad,#rodCard{pointer-events:auto}
    #rodPad.guarding .rod-shield{filter:drop-shadow(0 0 4px #64fcff);fill:#bfffff}
    #rodPad svg{pointer-events:none;display:block;width:100%;height:100%;overflow:visible}
    #rodPad .rod-reel{position:absolute;inset:0;filter:drop-shadow(0 3px 1px #031025cc)}
    #rodPad button{pointer-events:auto;touch-action:none;position:relative;width:100%;height:100%;min-width:0;min-height:0;margin:0;padding:0;background:none;border:none;border-radius:22%;box-shadow:none;outline-offset:1px;transform:none;-webkit-tap-highlight-color:transparent;--cap:url(#rodBlue);--lip:#70ebff;--tip:#fffdfa;--edgeMark:#76daff;--outline:#00162b}
    #rodPad [data-rod=up]{grid-area:1/2}#rodPad [data-rod=left]{grid-area:2/1}#rodPad [data-rod=right]{grid-area:2/3}#rodPad [data-rod=down]{grid-area:3/2}
    #rodPad button:focus-visible{outline:3px solid #fff}
    #rodPad button.lit{--cap:url(#rodAmber);--lip:#fffdd5;--tip:#291732;--edgeMark:#955319;--outline:#fff0a3;filter:drop-shadow(0 0 5px #ffb52a)}
    #rodPad .rod-key{transform:rotate(var(--turn))}
    #rodPad .rod-cap{transform-origin:24px 24px}
    #rodPad button:active .rod-cap{transform:translateY(3px) scale(.91);filter:brightness(1.32)}
    #rodPad .rod-spray{opacity:0;transform-origin:24px 24px}
    #rodPad button.lit.rod-ready{--cap:url(#rodSun);filter:drop-shadow(0 0 5px #ffe78d)}
    @media(prefers-reduced-motion:no-preference){
      #rodPad .rod-ready.rod-fx .rod-spray{animation:rod-spray .4s ease-out infinite}
      #rodPad .rod-hit.rod-fx .rod-cap{animation:rod-hit .24s ease-out}
      #rodPad .rod-hit.rod-fx .rod-spray{animation:rod-spray .32s ease-out}
      #rodPad .lit.rod-fx .rod-cap{animation:rod-rise .19s ease-out}
    }
    @keyframes rod-spray{from{transform:scale(.78);opacity:0}24%{opacity:1}to{transform:scale(1.24);opacity:0}}
    @keyframes rod-hit{0%{transform:translateY(3px) scale(.88);filter:brightness(1.95)}52%{transform:scale(1.08);filter:brightness(1.25)}to{transform:scale(1)}}
    @keyframes rod-rise{from{transform:scale(.95)}60%{transform:scale(1.09)}to{transform:scale(1)}}
    #fishScene.duel-rod .battle-actions{bottom:clamp(8px,2vw,24px)!important;right:clamp(8px,2vw,24px)!important;gap:7px!important}
    #fishScene.duel-rod .battle-actions button{width:clamp(62px,10vw,96px)!important;height:clamp(58px,17vh,82px)!important;min-width:0!important;padding:1px!important;line-height:1.12}
    #fishScene.duel-rod .battle-actions button small{font-size:clamp(10px,1.45vw,14px)!important}
    #fishScene.duel-rod .battle-actions button{
      --rim:#ffc75c;--glow:#ffe692;--keytop:#97552b;--keybase:#432137;
      position:relative;color:#fff8d8;border:2px solid var(--rim);border-radius:14px;
      box-shadow:0 0 0 2px #061629,0 4px 0 1px #061221,inset 0 0 0 2px #07182c,inset 0 5px 0 #ffffff52,inset 0 -6px 0 #07142b66;
      background:linear-gradient(173deg,var(--keytop) 5%,var(--keybase) 93%);
      text-shadow:0 2px 0 #130e21;font:bold italic clamp(19px,2.6vw,26px)/1 sans-serif
    }
    #fishScene.duel-rod #wait{--rim:#67dbeb;--glow:#62e9ff;--keytop:#187999;--keybase:#07234b;color:#ecffff}
    #fishScene.duel-rod .battle-actions button small{font-style:normal;font-weight:bold;letter-spacing:0}
    #fishScene.duel-rod .battle-actions button.rod-on{
      color:#2d1722;text-shadow:0 1px #fff6ab;--keytop:#fff5ad;--keybase:#f4971c;border-color:#fff6bc;
      box-shadow:0 0 0 2px #061629,inset 0 0 0 2px #8e4d24,inset 0 5px 0 #fffbd9,inset 0 -6px 0 #dc7217,0 0 14px var(--glow)
    }
    #fishScene.duel-rod #wait.rod-on{
      --keytop:#ecfffc;--keybase:#37d1f9;color:#0b1a3d;text-shadow:0 1px #fff;
      box-shadow:0 0 0 2px #061629,inset 0 0 0 2px #12628a,inset 0 -6px 0 #2d89b5,0 0 14px var(--glow)
    }
    #fishScene.duel-rod .battle-actions button:active,#fishScene.duel-rod #pull.rod-winding{
      transform:translateY(2px);box-shadow:0 0 0 2px #061629,inset 0 2px 5px #0b1c42bf,0 0 11px var(--glow)
    }
    #fishScene.duel-rod #pull.rod-winding::after{
      content:"";position:absolute;inset:4px 14% auto;height:3px;border-radius:2px;
      background:repeating-linear-gradient(112deg,#004868 0 4px,#ffffff9c 4px 8px)
    }
    #rodCard,#rodCue,#rodNote{position:absolute;box-sizing:border-box;line-height:1.25}
    #rodCard{
      left:calc(var(--edge) + var(--key) * 3 + 12px);right:calc(var(--edge) + clamp(124px,20vw,192px) + 20px);
      bottom:var(--edge);max-width:455px;margin:auto;padding:6px 12px;font-size:clamp(12px,1.65vw,16px);
      border:2px solid #deb66d;border-radius:11px;box-shadow:0 0 0 2px #061629,0 4px 0 #020f20ab,inset 0 0 0 2px #09182e,inset 0 3px 0 #58b2be;
      background:linear-gradient(170deg,#164360f7,#06172bf9 69%,#0d3255f7)
    }
    #rodCard:before,#rodCard:after{content:"";position:absolute;top:42%;width:6px;height:6px;background:#f5d684;border:2px solid #162c47;transform:rotate(45deg)}
    #rodCard:before{left:-6px}#rodCard:after{right:-6px}
    #rodRow,#rodBars,#rodCue,#rodNote{display:flex;gap:8px;align-items:center}
    #rodRow{justify-content:space-between;white-space:nowrap}
    #rodWho{overflow:hidden;text-overflow:ellipsis}
    #rodChain{color:#ffe58c;font-size:.93em;font-variant-numeric:tabular-nums}
    #rodChain[data-tier=gold]{color:#ffda59;text-shadow:0 1px 1px #0b102b,0 0 7px #ff9011}
    #rodChain[data-tier=star]{color:#fff6cb;text-shadow:0 1px 1px #0b102b,0 0 5px #ffae43,0 0 9px #ff47d7}
    #rodChain:is([data-tier=gold],[data-tier=star]):before{content:"✦ ";color:#ffe16b}
    #rodDistance{color:#c2f7ff}
    #rodBars{font-size:11px;gap:5px;margin:4px 0}
    #rodBars i{height:7px;flex:1;border-radius:2px;overflow:hidden;background:#020d20;box-shadow:0 0 0 1px #4c718b}
    #rodBars b{display:block;height:100%;background:#45dccc;box-shadow:inset 0 2px #ffffff80,inset 0 -2px #10214855}
    #rodBars #rodStamina{background:linear-gradient(to right,#ffa539,#ffe481)}
    #rodHelp{text-align:center;color:#fbefbc;white-space:nowrap}
    #rodPanel.can-flick #rodHelp{color:#ffdf54}
    #rodPanel.can-flick #rodCard{border-color:#ffd265;box-shadow:0 0 0 2px #061629,0 0 12px #ffac3270,inset 0 0 0 2px #09182e}
    #rodPanel.can-flick #rodHelp:before{
      content:"";display:inline-block;width:1.48em;height:.78em;vertical-align:-.02em;margin-right:.35em;
      background:linear-gradient(90deg,#f47c22,#ffed74 70%,white);
      clip-path:polygon(0 90%,60% 30%,47% 19%,100% 0,79% 85%,71% 55%)
    }
    #rodDamage{
      position:absolute;z-index:1;transform:translate(-50%,-50%) skewX(-9deg);color:#ffec37;
      font:1000 clamp(29px,5vw,56px)/1 "Arial Black",sans-serif;letter-spacing:-.04em;
      font-variant-numeric:tabular-nums;paint-order:stroke fill;-webkit-text-stroke:.13em #25132b;
      text-shadow:0 .065em #f39416,0 .12em #311624,0 .15em .1em #051229;
      pointer-events:none;white-space:nowrap
    }
    #rodDamage[hidden]{display:none}
    #rodStroke{
      position:absolute;left:0;top:0;width:1px;height:12px;transform-origin:0 50%;
      background:linear-gradient(90deg,#39c6ff00,#a5fcff 42%,white 75%,#ffdb72);
      clip-path:polygon(0 47%,67% 16%,89% 10%,100% 50%,88% 90%,55% 69%);
      opacity:0;pointer-events:none
    }
    #rodDamage.leap{animation:rod-number .82s ease-out both}
    @keyframes rod-number{
      0%{transform:translate(-50%,-15%) scale(.66) skewX(-9deg)}
      16%{transform:translate(-50%,-56%) scale(1.2) skewX(-9deg)}
      34%{transform:translate(-50%,-46%) skewX(-9deg)}
      70%{opacity:1}
      100%{transform:translate(-50%,-102%) skewX(-9deg);opacity:0}
    }
    @media(prefers-reduced-motion:reduce){#rodDamage.leap{animation:none}}
    #rodCue,#rodNote{
      left:50%;top:3%;transform:translateX(-50%);white-space:nowrap;text-align:center;color:white;
      padding:4px 12px;border:2px solid #edc466;border-radius:8px;box-shadow:0 0 0 2px #061629,0 4px 0 #061a35ac;
      background:linear-gradient(#174564f5,#071733fa);font-size:clamp(15px,2vw,21px)
    }
    #rodCue{padding-bottom:9px;overflow:hidden}
    #rodCue[hidden],#rodNote[hidden],#rodNote [hidden],#rodCue strong:empty{display:none}
    #rodCue strong{display:block;width:23px;height:23px;font-size:0;background:#ffdf79;transform:rotate(var(--heading));
      clip-path:polygon(50% 0,100% 50%,68% 50%,68% 100%,32% 100%,32% 50%,0 50%)}
    #rodCue em{position:absolute;height:5px;bottom:0;left:0;background:#7fe5eb}
    #rodCue::after{content:"";position:absolute;height:6px;bottom:0;left:64%;right:0;border-left:2px solid #fff1af;background:#ffc64445}
    #rodCue.vortex::after{display:none}
    #rodCue.just{border-color:#fff3b4;color:#ffec99;box-shadow:0 0 0 2px #152740,0 0 14px #ffae16}
    #rodCue.just em{background:#ffd054}
    #rodCue.just strong{background:white}
    #rodNote{
      --lit:#8fffe8;--glow:#03a3cd;--dark:#0a2549;top:3%;isolation:isolate;
      color:var(--lit);border-color:var(--lit);background:linear-gradient(175deg,#0e4861,var(--dark) 75%);
      box-shadow:0 0 0 2px #070d23,0 0 12px var(--glow),inset 0 1px #fff4;
      font-size:clamp(13px,1.85vw,21px);padding:5px 13px;gap:.6em
    }
    #fishScene.abyss-fight:has(#scatterShoal:not([hidden])) #rodNote{left:max(125px,19%)}
    #rodNote[data-kind=perfect],#rodNote[data-kind=breakthrough]{
      --lit:#ffeb93;--glow:#fb9d16;--dark:#391933;
      background:linear-gradient(165deg,#944318 -10%,var(--dark) 44%,#0b1833 90%)
    }
    #rodNote[data-tier=star]{--glow:#c977ff;--dark:#39195e}
    #rodNote[data-kind=breakthrough]{--lit:#fff2a0;--glow:#ffc956;font-size:clamp(15px,2.5vw,28px)}
    #rodNote[data-kind=miss]{--lit:#ffe0be;--glow:#be4c30;--dark:#5f2226}
    #rodNote strong{font:italic 1000 1.33em/1.14 sans-serif;letter-spacing:.01em;color:#fff7c0;text-shadow:0 2px #cf6219,0 3px #411931,0 0 8px #ffe26980}
    #rodNote b{border-left:1px solid #ffc85488;padding-left:.58em;color:#fff}
    #rodNote::before,#rodNote::after{
      content:"";position:absolute;top:11%;width:2.4em;height:78%;left:calc(100% + 3px);
      background:linear-gradient(90deg,var(--lit),var(--glow));filter:drop-shadow(0 2px #112439);
      clip-path:polygon(0 9%,100% 9%,69% 30%,0 30%,0 39%,67% 39%,48% 55%,0 55%,0 64%,44% 64%,26% 77%,0 77%)
    }
    #rodNote::before{right:calc(100% + 3px);left:auto;transform:scaleX(-1)}
    #rodNote.pop{animation:rod-pop .28s cubic-bezier(.14,.72,.24,1)}
    #rodNote.pop b{animation:rod-coin .38s ease-out}
    @keyframes rod-pop{0%{transform:translateX(-50%) scale(.76)}48%{transform:translateX(-50%) scale(1.12)}}
    @keyframes rod-coin{0%{transform:translateY(6px);opacity:.4}55%{color:#ffde55;transform:translateY(-2px)}}
    @keyframes rod-spool{to{background-position:24px 0}}
    @media(prefers-reduced-motion:no-preference){
      #fishScene.duel-rod #pull.rod-winding.rod-motion::after{animation:rod-spool .35s linear infinite}
      #rodPanel.rod-motion #rodBars b{transition:width .105s linear}
    }
    @media(max-width:670px),(max-height:340px){#rodCard{padding:5px 7px}#rodRow{gap:4px}#rodPad{--key:42px}#rodBars{margin:2px 0}#rodCue,#rodNote{top:2%}#rodCue strong{width:19px;height:19px}}
    @media(prefers-reduced-motion:reduce){#rodNote.pop,#rodNote.pop b{animation:none}}
  `;
  // The dial is decorative. Only the four full-size square targets accept input.
  function rodPad(){
    const dial=`<svg class="rod-reel" viewBox="0 0 144 144" aria-hidden="true">
      <defs>
        <linearGradient id="rodBrass" x2=".42" y2="1">
          <stop stop-color="#ffefaf"/><stop offset=".3" stop-color="#c88734"/><stop offset=".56" stop-color="#fff9cc"/><stop offset=".8" stop-color="#edb446"/><stop offset="1" stop-color="#8f561d"/>
        </linearGradient>
        <linearGradient id="rodBlue" x2="0" y2="1">
          <stop stop-color="#248caa"/><stop offset=".3" stop-color="#105782"/><stop offset=".75" stop-color="#0e2957"/><stop offset="1" stop-color="#155177"/>
        </linearGradient>
        <linearGradient id="rodAmber" x2="0" y2="1">
          <stop stop-color="#fffaaa"/><stop offset=".58" stop-color="#ffbf26"/><stop offset="1" stop-color="#f46e06"/>
        </linearGradient>
        <linearGradient id="rodSun" x2="0" y2="1">
          <stop stop-color="#fff"/><stop offset=".5" stop-color="#fff7a7"/><stop offset="1" stop-color="#ffaa1a"/>
        </linearGradient>
        <g id="rodRivet">
          <path fill="url(#rodBrass)" stroke="#081728" stroke-width="2" d="M72 4 81 20 72 39 63 20Z"/>
          <path fill="#0e537c" d="M72 11 77 20 72 31 67 20Z"/>
          <path fill="#8dfffb" d="M72 14 72 25 68 20Z"/>
        </g>
      </defs>
      <circle cx="72" cy="72" r="61" fill="#061933" stroke="#031124" stroke-width="4"/>
      <circle cx="72" cy="72" r="59.5" fill="none" stroke="url(#rodBrass)" stroke-width="3"/>
      <circle cx="72" cy="72" r="53" fill="none" stroke="#76cfe5" stroke-width="5" stroke-dasharray="1.8 5.14"/>
      <circle cx="72" cy="72" r="47" fill="url(#rodBlue)" stroke="#487b9c" stroke-width="1.5"/>
      <circle cx="72" cy="72" r="36" fill="#081731" stroke="#0a2644" stroke-width="9"/>
      <circle cx="72" cy="72" r="36" fill="none" stroke="#40b9ca" stroke-width="3" stroke-dasharray="1.7 3.01"/>
      <use href="#rodRivet" transform="rotate(45 72 72)"/><use href="#rodRivet" transform="rotate(135 72 72)"/>
      <use href="#rodRivet" transform="rotate(225 72 72)"/><use href="#rodRivet" transform="rotate(315 72 72)"/>
      <circle cx="72" cy="72" r="22" fill="#05152c" stroke="url(#rodBrass)" stroke-width="2.5"/>
      <circle cx="72" cy="72" r="18" fill="url(#rodBlue)" stroke="#41c6dc"/>
      <g class="rod-shield" fill="url(#rodBrass)">
        <path stroke="#091630" stroke-width="1.6" d="M72 57 85 62 84 74Q83 81 72 88 61 81 60 74L59 62Z"/>
        <path fill="#124b86" d="M72 61 81 65 80 74Q78 79 72 83 66 79 64 74L63 65Z"/>
        <path fill="#58dfff" d="M72 62 80 65 79 74 72 81Z"/>
        <path fill="#fffadd" d="M72 64 74 70 79 72 74 74 72 79 70 74 65 72 70 70Z"/>
      </g>
    </svg>`;
    const key=k=>`<button type="button" data-ui-sound="none" data-rod="${k}" aria-label="${labels[k]}ガード" style="--turn:${angles[k]}deg">
      <svg class="rod-key" aria-hidden="true" viewBox="0 0 48 48">
        <path d="M4 10 13 2H35L44 10V37L36 45H12L4 37Z" stroke="#04132d" stroke-width="5" fill="#624120"/>
        <g class="rod-cap">
          <path d="M3 10 12 1H36L45 10V35L37 43H11L3 35Z" fill="url(#rodBrass)" stroke="#021224" stroke-width="1.6"/>
          <path d="M6 11 13 4H35L42 11V34L36 40H12L6 34Z" fill="var(--cap)" stroke="#031a2b" stroke-width="1.5"/>
          <path d="M7 21V12L14 5H34L41 12V21" fill="none" stroke="var(--lip)" stroke-width="1.8"/>
          <path d="M9 25V32L13 36H17M39 25V32L35 36H31" fill="none" stroke="var(--edgeMark)" stroke-width="2"/>
          <path d="M24 8 9 23H18V34L24 31 30 34V23H39Z" fill="var(--tip)" stroke="var(--outline)" stroke-width="1.6"/>
          <path fill="var(--edgeMark)" d="M19 34 24 32 29 34 24 37Z"/>
        </g>
        <path class="rod-spray" d="M4 4 10 -1H38L44 4M0 11V30M48 11V30" stroke="#fff6b2" stroke-width="2.5" fill="none"/>
      </svg></button>`;
    return '<div id="rodPad" role="group" aria-label="羅針盤でガード">'+dial+Object.keys(arrows).map(key).join('')+'</div>';
  }
  let ui;
  function cancelFlick(){if(ui)ui.swipe=null;}
  function bindFlick(scene,press){
    scene.addEventListener('pointerdown',e=>{
      if(ui.panel.hidden||ui.swipe||e.button!==0||!ui.ready||
         e.target.closest('button, a, input, select, #rodPad, #rodCard, .battle-actions, .modal'))return;
      ui.swipe={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.timeStamp};
      scene.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    });
    for(const type of ['pointercancel','lostpointercapture','pointerup']){
      scene.addEventListener(type,e=>{
        const s=ui.swipe;
        if(!s||s.id!==e.pointerId)return;
        cancelFlick();
        if(type!=='pointerup'||e.timeStamp-s.start>380)return;
        const dx=e.clientX-s.x,dy=e.clientY-s.y;
        if(Math.hypot(dx,dy)<Math.max(28,Math.min(46,scene.clientHeight*.09)))return;
        const dir=Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
        if(!press('flick',dir)||!ui.panel.classList.contains('rod-motion'))return;
        const box=ui.panel.getBoundingClientRect();
        const pose='translate('+(s.x-box.left)+'px,'+(s.y-box.top-6)+'px) rotate('+Math.atan2(dy,dx)+'rad)';
        ui.stroke.style.width=Math.hypot(dx,dy)+'px';
        ui.trace=ui.stroke.animate?.([
          {opacity:1,transform:pose},
          {opacity:0,transform:pose+' translateX(35%) scaleY(.1)'}
        ],{duration:260,easing:'ease-out'});
      });
    }
  }
  function clearHit(){
    ui.flash?.cancel();ui.flash=null;
    ui.trace?.cancel();ui.trace=null;
    ui.damage.hidden=true;
    ui.damage.classList.remove('leap');
  }
  function showHit(hit,fx){
    clearHit();
    const fish=ui.fish.getBoundingClientRect(),panel=ui.panel.getBoundingClientRect();
    const x=fish.left+fish.width*.5-panel.left,y=fish.top+fish.height*.5-panel.top;
    const number=ui.damage;
    number.style.left=Math.max(55,Math.min(panel.width-55,x))+'px';
    number.style.top=Math.max(86,Math.min(panel.height-108,y-Math.min(84,fish.height*.55)))+'px';
    number.textContent='−'+hit.amount;number.hidden=false;
    if(!fx)return;
    void number.offsetWidth;
    number.classList.add('leap');
    // Animate the fish's existing alpha mask. Leave the pose, water and line alone.
    const white={filter:'brightness(0) invert(1) drop-shadow(0 0 5px #fff6bc)'};
    const normal={filter:getComputedStyle(ui.fish).filter||'none'};
    const double=fx===2&&hit.dir;
    ui.flash=ui.fish.animate?.(double?[white,normal,white,normal]:[white,normal],
      {duration:double?290:155,easing:'linear'});
  }
  function mount(scene,press){
    if(!ui){
      const style=document.createElement('style');style.textContent=css;document.head.append(style);
      const panel=document.createElement('div');panel.id='rodPanel';
      panel.innerHTML=rodPad()+
        `<span id="rodStroke" aria-hidden="true"></span><span id="rodDamage" hidden></span><div id="rodCard">
          <div id="rodRow"><span id="rodWho"></span><span id="rodChain"></span><span id="rodDistance"></span></div>
          <div id="rodBars">張り<i><b id="rodStrain"></b></i>魚の体力<i><b id="rodStamina"></b></i></div>
          <div id="rodHelp" role="status"></div></div>
          <div id="rodCue" hidden><span></span><strong></strong><em></em></div><div id="rodNote" hidden><strong></strong><span></span><b></b></div>`;
      scene.append(panel);
      const q=id=>document.getElementById(id);
      ui={panel,pad:[...panel.querySelectorAll('[data-rod]')],cue:q('rodCue'),note:q('rodNote'),
        dial:q('rodPad'),fish:q('battleFish'),damage:q('rodDamage'),stroke:q('rodStroke'),
        who:q('rodWho'),chain:q('rodChain'),distance:q('rodDistance'),help:q('rodHelp'),
        strain:q('rodStrain'),stamina:q('rodStamina'),pull:q('pull'),feed:q('wait'),canvas:q('rodWater')};
      bindFlick(scene,press);
      for(const el of ui.pad){
        el.addEventListener('pointerdown',e=>{e.preventDefault();press(el.dataset.rod);});
        // Some touch browsers also dispatch click with detail=0. Keep the click
        // fallback for keyboard and assistive activation only.
        el.addEventListener('click',e=>{
          if(!e.detail&&!e.pointerType&&!e.sourceCapabilities?.firesTouchEvents)press(el.dataset.rod);
        });
      }
    }
    scene.classList.add('duel-rod');ui.panel.hidden=ui.canvas.hidden=false;
    ui.feed.dataset.uiSound='none';
    ui.pull.innerHTML='A<br><small>押して巻く</small>';ui.feed.innerHTML='B<br><small>糸を送る</small>';
  }
  function close(scene){
    if(!ui)return;
    cancelFlick();clearHit();ui.ready=false;
    ui.panel.hidden=ui.canvas.hidden=true;scene.classList.remove('duel-rod');
    ui.pull.classList.remove('rod-on','rod-winding','rod-motion');ui.feed.classList.remove('rod-on');
    delete ui.feed.dataset.uiSound;
    ui.canvas.getContext('2d')?.clearRect(0,0,ui.canvas.width,ui.canvas.height);
  }
  function write(el,text){if(el.textContent!==text)el.textContent=text;}
  function paint(b,name,fx){
    const d=b.rodDuel,engine=root.ShuRodDuel;
    const cue=engine.pending(d),just=engine.just(d),entry=d.phase==='final';
    const meter=Math.max(0,Math.ceil((1-b.retrieval)*b.startMeters-.00001));
    const notice=d.notice?.until>d.tick?d.notice:null;
    const danger=b.ten>=75,miss=d.phase==='run'&&!d.answer&&!cue;
    const weak=d.weak&&(b.retrieval>=.59||d.releaseUntil>d.tick);
    ui.ready=engine.canFlick(b);
    if(!ui.ready)cancelFlick();
    ui.panel.classList.toggle('can-flick',ui.ready);
    ui.dial.classList.toggle('guarding',cue);
    if(d.damage&&d.damage!==d.shownDamage&&d.tick>=4){
      d.shownDamage=d.damage;d.damageUntil=d.tick+7;
      showHit(d.damage,fx);
    }
    if(d.tick>=d.damageUntil)ui.damage.hidden=true;
    const moreGuards=!d.finale&&d.answer==='turn'&&d.part+1<d.total;
    const reel=!moreGuards&&!b.awaitFightRelease&&!cue&&!entry&&!miss&&!weak&&d.phase!=='land'&&(!danger||d.phase==='open');
    const tier=d.chain>=5?'star':d.chain>=3?'gold':'base';
    ui.chain.dataset.tier=d.finale?'base':tier;
    ui.panel.classList.toggle('rod-motion',!!fx);
    ui.pull.classList.toggle('rod-motion',!!fx);
    ui.pull.classList.toggle('rod-winding',!!b.reeling);
    write(ui.who,name);write(ui.distance,'残り '+meter+'m');
    write(ui.chain,d.finale?(d.finalHits>=2?'大渦 成功 '+d.finalHits+'回':'大渦 '+d.finalHits+'/2'):d.chain?d.chain+' 連続':'竿さばき');
    ui.strain.style.width=b.ten+'%';ui.strain.style.background=danger?'#ff6b5c':b.ten>54?'#ffbd61':'';
    ui.stamina.style.width=engine.stamina(d)+'%';
    const help=weak?(d.releaseUntil>d.tick?'もう一度 B で逃がす':'竿の強さ不足・B 2回で逃がす'):
      d.phase==='land'?'水面へ！':entry?'３回中２回、矢印どおりに！':
      b.awaitFightRelease?'いったん A を離そう':miss?'A を離して耐えよう':
      cue?(just?'今！ ':'A を離して ')+arrows[d.dir]+' ガード':
      danger&&d.phase!=='open'?'張りすぎ！ B で糸を送る':
      moreGuards?'次の矢印もガード！':
      ui.ready?(d.answer==='turn'?'水中をフリックで反撃！':'水中をフリックで攻撃！'):
      d.phase==='open'?'巻きどき！ A 長押し':d.finale?(d.part===2?'渦をしのごう':'次の合図に備えよう'):
      d.phase==='calm'&&d.cycle===0?'A で巻く・羅針盤でガード':'A 長押しで巻こう';
    write(ui.help,help);
    ui.pull.classList.toggle('rod-on',reel&&!d.finale);ui.feed.classList.toggle('rod-on',danger&&!cue&&d.phase!=='open');
    for(const el of ui.pad){
      const active=el.dataset.rod===d.dir;
      el.classList.toggle('lit',active&&cue);
      el.classList.toggle('rod-fx',!!fx);
      el.classList.toggle('rod-ready',active&&just);
      el.classList.toggle('rod-hit',active&&d.answer==='turn'&&!!notice);
    }
    ui.cue.hidden=!cue&&!entry;
    if(cue||entry){
      write(ui.cue.firstElementChild,entry?'黒潮大渦':d.name+(d.total>1?'  '+(d.part+1)+'/'+d.total:''));
      write(ui.cue.children[1],cue?arrows[d.dir]:'');
      ui.cue.children[1].style.setProperty('--heading',(angles[d.dir]||0)+'deg');
      ui.cue.classList.toggle('vortex',entry);
      ui.cue.classList.toggle('just',just);
      ui.cue.lastElementChild.style.width=(entry?d.progress:d.phase==='run'?1:d.progress)*100+'%';
    }
    ui.note.hidden=!notice||cue||entry;
    if(!ui.note.hidden&&notice.id!==d.painted){
      d.painted=notice.id;
      const [result,action,count]=ui.note.children;
      const perfect=notice.kind==='perfect',success=perfect||notice.kind==='good'||notice.kind==='breakthrough';
      result.hidden=!perfect;count.hidden=!success||d.chain<2;
      write(result,perfect?'PERFECT!':'');
      write(action,notice.text.replace(/^PERFECT!\s+/,''));
      write(count,count.hidden?'':d.chain+'連続');
      ui.note.dataset.kind=notice.kind;
      ui.note.dataset.tier=success?tier:'base';
      ui.note.classList.remove('pop');
      if(fx===2){void ui.note.offsetWidth;ui.note.classList.add('pop');}
    }
    return help;
  }
  root.ShuRodPanel={mount,close,paint,cancelFlick};
})(globalThis);
