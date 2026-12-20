// The compass shares one input path. 黒渦 telegraphs with its body instead of a lit key.
(function(root){
  'use strict';
  const arrows={up:'↑',left:'←',right:'→',down:'↓'};
  const angles={up:0,right:90,down:180,left:270};
  const labels={up:'上',left:'左',right:'右',down:'下'};
  const css=`
    #rodWater{position:absolute;inset:0;width:100%;height:100%;z-index:2;image-rendering:pixelated;pointer-events:none}
    #fishScene.duel-rod #battleUi,#fishScene.duel-rod #fightHint,#rodPanel[hidden],#rodWater[hidden]{display:none!important}
    #rodPanel{--key:clamp(44px,12vh,54px);--edge:clamp(8px,2vw,24px);position:absolute;inset:0;z-index:8;pointer-events:none;color:#f5ffff;font-weight:800;text-shadow:1px 2px #09223b}
    #rodPad{position:absolute;bottom:var(--edge);left:var(--edge);display:grid;grid-template:repeat(3,var(--key))/repeat(3,var(--key));gap:1px;touch-action:none;-webkit-tap-highlight-color:transparent}
    #fishScene.duel-rod{touch-action:none;user-select:none}
    #rodPad,#rodCard{pointer-events:auto}
    #rodPad.guarding .rod-shield{filter:drop-shadow(0 0 4px #64fcff);fill:#bfffff}
    #rodPad.guarding::after{
      content:"";position:absolute;pointer-events:none;left:50%;top:50%;width:20px;height:14px;margin:-7px -10px;
      transform:rotate(var(--aim)) translateY(calc(var(--key) * -.43));
      background:linear-gradient(white,#ffdb50);clip-path:polygon(50% 0,100% 55%,100% 100%,50% 55%,0 100%,0 55%)
    }
    #rodPad.aiming .rod-shield{fill:white;filter:drop-shadow(0 0 5px #fff2a8)}
    @keyframes rod-guide{from{transform:rotate(var(--aim)) translateY(calc(var(--key) * -.31));opacity:.65}75%,to{transform:rotate(var(--aim)) translateY(calc(var(--key) * -.48))}}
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
      #rodPanel.rod-motion #rodPad.guarding::after{animation:rod-guide .52s ease-out infinite}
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
    #rodGain{
      position:absolute;bottom:calc(100% + 4px);right:5px;pointer-events:none;
      background:linear-gradient(105deg,#09243ae6,#11556a 70%,#082037);
      border:1px solid #6de9e1;border-bottom:2px solid #f5ce73;border-radius:9px 9px 3px 3px;
      padding:2px 8px;color:#acfff5;font-weight:800;white-space:nowrap;
      text-shadow:0 2px #06162d;box-shadow:0 1px 3px #031327;
    }
    #rodGain:before{content:'»';color:#fff6b2;margin-right:4px}
    #rodGain b{color:#fff2a3;font-size:1.18em;font-variant-numeric:tabular-nums;margin-left:4px}
    #rodRow,#rodBars,#rodCue,#rodNote{display:flex;gap:8px;align-items:center}
    #rodRow{justify-content:space-between;white-space:nowrap}
    #rodWho{overflow:hidden;text-overflow:ellipsis}
    #rodIdentity,#rodGuide{display:flex;align-items:center;gap:.45em;min-width:0}
    #rodGuide{justify-content:center;line-height:1.32;min-height:1.4em}
    #rodRank,#rodRead,#rodLimit{flex:none;font-size:.88em;line-height:1.14;padding:.11em .46em;border-radius:4px;
      font-weight:900;letter-spacing:.02em}
    #rodRank{color:#ffe598;background:#061934;box-shadow:inset 0 0 0 1px #f5ce7999}
    #rodRank[data-stage]{color:#fff9dc;box-shadow:inset 0 0 0 1px #ffa385;
      background:linear-gradient(105deg,#a6353c,#54183f 75%)}
    #rodRank[data-stage]::after{content:attr(data-stage);margin-left:.36em;padding-left:.36em;border-left:1px solid #ffa385}
    #rodRead{color:#ffcaee;background:#380f37;box-shadow:inset 0 0 0 1px #f780be}
    #rodRead:empty,#rodRank:empty,#rodLimit:empty{display:none}
    #rodLimit{color:#071a2d;text-shadow:0 1px #fff5;background:linear-gradient(#fff,var(--signal) 40%)}
    #rodChain,#rodDistance{flex:none}
    #rodChain{color:#ffe58c;font-size:.93em;font-variant-numeric:tabular-nums}
    #rodChain[data-tier=gold]{color:#ffda59;text-shadow:0 1px 1px #0b102b,0 0 7px #ff9011}
    #rodChain[data-tier=star]{color:#fff6cb;text-shadow:0 1px 1px #0b102b,0 0 5px #ffae43,0 0 9px #ff47d7}
    #rodChain:is([data-tier=gold],[data-tier=star]):before{content:"✦ ";color:#ffe16b}
    #rodDistance{color:#c2f7ff}
    #rodBars{font-size:11px;gap:5px;margin:4px 0}
    #rodBars i{height:7px;flex:1;border-radius:2px;overflow:hidden;background:#020d20;box-shadow:0 0 0 1px #4c718b}
    #rodBars b{display:block;height:100%;background:#45dccc;box-shadow:inset 0 2px #ffffff80,inset 0 -2px #10214855}
    #rodBars #rodStamina{background:linear-gradient(to right,#ffa539,#ffe481)}
    #rodHelp{text-align:center;color:#fbefbc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #rodPanel.can-flick #rodHelp{color:#ffdf54}
    #rodPanel.can-flick #rodCard{border-color:#ffd265;box-shadow:0 0 0 2px #061629,0 0 12px #ffac3270,inset 0 0 0 2px #09182e}
    #rodPanel.can-flick #rodHelp:before{
      content:"";display:inline-block;width:1.48em;height:.78em;vertical-align:-.02em;margin-right:.35em;
      background:linear-gradient(90deg,#f47c22,#ffed74 70%,white);
      clip-path:polygon(0 90%,60% 30%,47% 19%,100% 0,79% 85%,71% 55%)
    }
    /* The limit and text carry the same warning as the color, even with effects off. */
    #rodPanel[data-signal=spent]{--signal:#80faff}
    #rodPanel[data-signal=spent] #rodStamina{background:#fff9ca}
    #rodPanel[data-signal=safe]{--signal:#8bffce}
    #rodPanel[data-signal=risk]{--signal:#ffe16d}
    #rodPanel[data-signal=stop],#rodPanel[data-signal=brace]{--signal:#ff9882}
    #rodPanel[data-signal=fake]{--signal:#ffbf77}
    #rodPanel[data-signal=wind]{--signal:#e2acff}
    #rodPanel[data-signal=finish]{--signal:#fff18a}
    #rodPanel[data-signal] #rodCard{border-color:var(--signal);box-shadow:0 0 0 2px #061629,0 0 10px var(--signal),inset 0 0 0 2px #09182e}
    #rodPanel[data-signal] #rodHelp{color:var(--signal)}
    #rodPanel[data-signal=stop] #rodHelp::before{display:none}
    #rodPanel[data-signal=stop] #rodCard,#rodPanel[data-signal=brace] #rodCard{
      background:linear-gradient(165deg,#532743,#151831 65%,#502339)}
    #rodPanel[data-signal=finish] #rodCard{background:linear-gradient(165deg,#753817,#271937 65%,#612536)}
    #rodPanel[data-signal=finish] #rodHelp{letter-spacing:.1em}
    #rodDamage{
      position:absolute;z-index:1;transform:translate(-50%,-50%) skewX(-9deg);color:#ffec37;
      font:1000 clamp(29px,5vw,56px)/1 "Arial Black",sans-serif;letter-spacing:-.04em;
      font-variant-numeric:tabular-nums;paint-order:stroke fill;-webkit-text-stroke:.13em #25132b;
      text-shadow:0 .065em #f39416,0 .12em #311624,0 .15em .1em #051229;
      pointer-events:none;white-space:nowrap
    }
    #rodDamage[hidden]{display:none}
    #rodStroke,#rodCross,#rodGuard{
      position:absolute;height:auto;opacity:0;pointer-events:none;overflow:visible;
      filter:drop-shadow(0 0 3px currentColor) drop-shadow(0 0 8px #008eff9c)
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
    #rodCue{padding-bottom:15px;overflow:hidden;min-width:min(34vw,220px);justify-content:center}
    #rodCue[hidden],#rodNote[hidden],#rodNote [hidden],#rodCue strong:empty{display:none}
    #rodCue strong{display:block;width:23px;height:23px;font-size:0;background:#ffdf79;transform:rotate(var(--heading));
      clip-path:polygon(50% 0,100% 50%,68% 50%,68% 100%,32% 100%,32% 50%,0 50%)}
    #rodCue::before,#rodCue::after,#rodCue em{position:absolute;bottom:0;height:10px;left:0}
    #rodCue::before{content:"";width:100%;background:#041831;box-shadow:0 -1px #78edff80}
    #rodCue::after{content:"";box-sizing:border-box;left:var(--gold-start);width:var(--gold-width);
      background:repeating-linear-gradient(120deg,#fff4 0 3px,transparent 3px 7px),linear-gradient(#ffdf5b,#ec810a);
      border-inline:2px solid #fff3a4}
    #rodCue em{background:linear-gradient(90deg,#094b89,#17b9d4)}
    #rodCue em::after{content:"";position:absolute;z-index:1;bottom:0;right:-2px;width:4px;height:13px;
      background:#fff;box-shadow:0 0 0 1px #032246,0 0 6px 1px #bdfbff;border-radius:2px}
    #rodCue.vortex::after{display:none}
    #rodCue.just::after{background:linear-gradient(#ffffdc,#ffca23);box-shadow:0 0 8px #ffb221}
    #rodChain[data-slices]{display:flex;gap:5px;align-items:center;color:#ffe45e;font-style:italic}
    #rodChain[data-slices]::before{content:"";width:29px;height:12px;transform:skew(-23deg);filter:drop-shadow(0 1px #131327);
      background:linear-gradient(90deg,#ffeb73 var(--fill),#7e99a6 var(--fill));
      clip-path:polygon(0 0,26% 0,26% 100%,37% 100%,37% 0,63% 0,63% 100%,74% 100%,74% 0,100% 0,100% 100%,0 100%)}
    #rodChain[data-slices="1"]{--fill:26%}#rodChain[data-slices="2"]{--fill:63%}
    #rodChain[data-slices="3"]{--fill:100%;color:#fff6b8;text-shadow:0 1px #9d1c00,0 0 7px #ff9000}
    #rodCue.just{border-color:#fff3b4;color:#ffec99;box-shadow:0 0 0 2px #152740,0 0 14px #ffae16}
    #rodCue.just em{background:linear-gradient(90deg,#077f9b,#91ffff)}
    #rodCue.just strong{background:white}
    #rodPanel[data-signal] #rodCue.vortex{border-color:var(--signal);color:var(--signal);
      background:linear-gradient(166deg,#381935,#0a1733)}
    #rodPanel[data-signal] #rodCue.vortex em{background:var(--signal)}
    #rodPanel[data-signal] #rodCue.vortex em::after{display:none}
    #rodPanel[data-signal=finish] #rodCue{font-size:clamp(17px,2.35vw,25px);letter-spacing:.08em;
      box-shadow:0 0 0 2px #061629,0 0 16px #ff991d,inset 0 0 12px #ff750a88}
    #rodPanel[data-signal=fake] .rod-shield,#rodPanel[data-signal=wind] .rod-shield,
    #rodPanel[data-signal=brace] .rod-shield{fill:var(--signal);filter:drop-shadow(0 0 4px var(--signal))}
    #rodPanel[data-signal=fake] #rodPad::after,#rodPanel[data-signal=fake] #rodCue span::before{
      content:"";width:2.1em;height:1.08em;display:inline-block;margin-right:.45em;vertical-align:-.1em;
      background:radial-gradient(circle at 55% 35%,white 7%,transparent 9%),
        radial-gradient(ellipse 45% 85%,#240d20 24%,#ff621a 26%,#ffdd6c 45%,#fff4ae 52%,#ffaf32 90%);
      clip-path:polygon(0 13%,25% 22%,54% 8%,75% 14%,100% 37%,79% 80%,57% 98%,38% 92%,16% 66%)}
    #rodPanel[data-signal=fake] #rodPad::after{position:absolute;width:calc(var(--key) * .83);height:calc(var(--key) * .47);
      margin:0;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none}
    #rodPanel[data-signal=fake] .rod-shield{opacity:0}
    #rodPanel:is([data-signal=wind],[data-signal=brace]) #rodCue span:before{content:"!";display:inline-block;
      color:#2d1229;text-shadow:none;background:var(--signal);border-radius:50%;width:1.25em;margin-right:.45em}
    @keyframes rod-glisten{0%,100%{filter:brightness(1)}50%{filter:brightness(1.8)}}
    @media(prefers-reduced-motion:no-preference){
      #rodPanel.rod-motion[data-signal=fake] #rodPad::after,#rodPanel.rod-motion[data-signal=fake] #rodCue span::before{
        animation:rod-glisten .46s ease-in-out infinite}
    }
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
    #rodNote[data-effect=punish]{--lit:#ffdfba;--glow:#ff542d;background:linear-gradient(#8a2332,#350d2a)}
    #rodNote[data-effect=stun]{--lit:#c7ffff;--glow:#40dbff;background:linear-gradient(170deg,#04317b,#07354a)}
    #rodNote[data-effect=ultimate]{--lit:#fff7b5;--glow:#ff7e39;
      background:linear-gradient(120deg,#911346,#230f41 65%,#77227c)}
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
      #fishScene.duel-rod #pull.rod-winding.rod-motion.rod-fast::after{animation-duration:.18s}
      #rodPanel.rod-motion #rodBars b{transition:width .105s linear}
    }
    @media(max-width:670px),(max-height:340px){#rodCard{padding:5px 7px}#rodRow{gap:4px}#rodPad{--key:42px}#rodBars{margin:2px 0}#rodCue,#rodNote{top:2%}#rodCue strong{width:19px;height:19px}}
    @media(max-width:690px){#rodIdentity,#rodGuide{gap:4px}#rodRank,#rodLimit,#rodRead{padding-inline:.3em}#rodPanel.can-flick #rodHelp::before{display:none}}
    @media(max-width:605px){#rodRank{display:none}#rodChain:before{display:none}#rodHelp{font-size:11px}}
    @media(max-width:530px){#rodHelp{white-space:normal;text-wrap:balance}}
    @media(prefers-reduced-motion:reduce){#rodNote.pop,#rodNote.pop b{animation:none}}
    /* In the black current, keep the four tap zones but never mark a correct one. */
    #rodCall{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
    #rodPad .rod-abyss-face,#rodPanel.rod-reading #rodPad :is(.rod-standard-face,.rod-key),
    #rodPanel.rod-reading #rodHelp::before{display:none}
    #rodPanel.rod-reading #rodPad .rod-abyss-face{display:inline}
    #rodPad .rod-abyss-face{color:#78d6eb}
    #rodPad.aiming .rod-abyss-face{color:#eeffff}
    #rodPad.guard-gold .rod-abyss-face{color:#ffe180}
    #rodPad .rod-halo{opacity:0;transform-origin:72px 72px}
    #rodPad.guard-gold .rod-halo{opacity:1;filter:drop-shadow(0 0 3px #ffa919)}
    #rodPad.guard-gold .rod-crest{filter:drop-shadow(0 0 6px #ffa919)}
    @media(prefers-reduced-motion:no-preference){
      #rodPanel.rod-motion #rodPad.guard-gold .rod-halo{animation:rod-halo .36s ease-out}
    }
    @keyframes rod-halo{from{transform:scale(.82);opacity:.1}55%{transform:scale(1.04)}to{transform:scale(1);opacity:1}}
    #rodPanel.rod-reading[data-signal=finish] #rodGuide::after{
      content:"";position:absolute;left:4%;bottom:1px;height:3px;width:92%;background:#fff1a8;
      transform:scaleX(var(--left));transform-origin:left;box-shadow:0 0 5px #ffcf5b;border-radius:2px
    }
  `;
  // The shield and gaps are part of the flick surface, alongside the tap targets.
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
        <radialGradient id="rodLagoon" cx=".47" cy=".22" r=".8">
          <stop stop-color="#1a7691"/><stop offset=".52" stop-color="#0b375c"/><stop offset="1" stop-color="#05132b"/>
        </radialGradient>
        <g id="rodGrip">
          <path d="M57 21Q72 14 87 21" fill="none" stroke="#030e23" stroke-width="10" stroke-linecap="round"/>
          <path d="M57 20Q72 13 87 20" fill="none" stroke="url(#rodBrass)" stroke-width="6" stroke-linecap="round"/>
          <path d="M60 23Q72 18 84 23" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        </g>
      </defs>
      <g class="rod-standard-face">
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
      </g>
      <g class="rod-abyss-face">
        <circle cx="72" cy="72" r="60" fill="#041128" stroke="#040f23" stroke-width="4"/>
        <circle cx="72" cy="72" r="59" fill="none" stroke="url(#rodBrass)" stroke-width="2.6"/>
        <circle cx="72" cy="72" r="51" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="1.25 3.2"/>
        <circle cx="72" cy="72" r="44" fill="url(#rodLagoon)" stroke="url(#rodBrass)" stroke-width="2"/>
        <circle cx="72" cy="72" r="40.5" fill="none" stroke="currentColor" opacity=".68"/>
        <use href="#rodGrip"/><use href="#rodGrip" transform="rotate(90 72 72)"/>
        <use href="#rodGrip" transform="rotate(180 72 72)"/><use href="#rodGrip" transform="rotate(270 72 72)"/>
        <g class="rod-crest">
          <path d="M72 41Q82 49 99 50L96 75Q95 90 72 104 49 90 48 75L45 50Q62 49 72 41Z"
            fill="url(#rodBrass)" stroke="#001025" stroke-width="3"/>
          <path d="M72 48Q82 54 93 55L91 74Q90 87 72 97 54 87 53 74L51 55Q62 54 72 48Z"
            fill="url(#rodBlue)" stroke="#172543" stroke-width="1.8"/>
          <path d="M72 49Q62 55 52 56L54 74Q55 86 72 96Z" fill="currentColor" opacity=".24"/>
          <path d="M55 74Q65 76 70 65C75 55 86 58 86 66Q83 62 80 66C75 72 89 70 80 81Q83 72 75 76T58 80Z"
            fill="currentColor" stroke="#081a34" stroke-width="1.3"/>
          <path d="M60 82Q70 85 76 80T85 80Q82 86 73 89Z" fill="#f0fbff"/>
          <path d="M62 58 64 62 68 64 64 65 62 70 61 65 56 64 61 62Z" fill="#fffbd7"/>
        </g>
        <circle class="rod-halo" cx="72" cy="72" r="64" fill="none" stroke="currentColor" stroke-width="4"/>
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
    return '<div id="rodPad" role="group">'+dial+Object.keys(arrows).map(key).join('')+'</div>';
  }
  function effects(){
    return `<svg id="rodStroke" aria-hidden="true" viewBox="-125 -55 250 110">
      <defs>
        <linearGradient id="rodEdge"><stop stop-color="#43fdff" stop-opacity="0"/><stop offset=".45" stop-color="currentColor"/><stop offset="1" stop-color="#fffde7"/></linearGradient>
      </defs>
      <path fill="url(#rodEdge)" opacity=".62" d="M-122 43Q-12 -35 123 9Q12 -12 -122 43"/>
      <path fill="currentColor" d="M-118 38Q-24 -23 125 6Q28 -4 -118 38"/>
      <path fill="#fff" d="M-109 32Q-3 -21 125 6Q14 -9 -109 32M-85 1Q-10 -28 72 -10Q2 -20 -85 1"/>
      <path fill="currentColor" d="M-64 33 7 10 -39 29M20 -23 83 -15 57 -22M-100 10 -40 -16 -65 -9M12 11 59 5 39 12"/>
      <path fill="#fffde9" d="M0 -35 4 -5 25 8 4 4 -4 35 -5 4 -24 0 -3 -6Z"/>
      <path fill="#fff" d="M-16 -37 -10 -16 -17 -24M19 -14 41 -39 31 -21M35 17 58 32 42 26M-39 22 -53 43 -39 30Z"/>
    </svg>
    <svg id="rodGuard" aria-hidden="true" viewBox="-70 -70 140 140">
      <defs>
        <linearGradient id="rodSteel" x2=".32" y2="1"><stop stop-color="white"/><stop offset=".28" stop-color="currentColor"/><stop offset=".48" stop-color="white"/><stop offset=".68" stop-color="currentColor"/><stop offset="1" stop-color="#fff"/></linearGradient>
        <linearGradient id="rodEnamel" x2="0" y2="1"><stop stop-color="#19bdf9"/><stop offset=".54" stop-color="#1451b1"/><stop offset="1" stop-color="#071947"/></linearGradient>
      </defs>
      <g fill="none" stroke="currentColor">
        <circle r="53" opacity=".66" stroke-dasharray="26 8 3 5"/>
        <circle r="47" opacity=".6" stroke-width="2"/>
      </g>
      <path fill="currentColor" d="M-32 -26 -60 -52 -39 -28M31 -29 57 -58 39 -28M-35 13 -70 29 -43 12M38 11 69 25 42 9M-26 31 -44 51 -35 34M28 29 53 59 39 36"/>
      <path fill="url(#rodSteel)" stroke="#031936" stroke-width="2" d="M0 -46Q14 -35 39 -32L36 0Q32 30 0 48Q-32 30 -36 0L-39 -32Q-14 -35 0 -46Z"/>
      <path fill="url(#rodEnamel)" stroke="#063358" stroke-width="2" d="M0 -38Q14 -28 32 -27L29 0Q27 21 0 39Q-27 21 -29 0L-32 -27Q-14 -28 0 -38Z"/>
      <path fill="#acffff" opacity=".43" d="M0 -37Q-14 -27 -31 -26L-28 0Q-24 23 0 38Z"/>
      <path fill="currentColor" stroke="#12487a" stroke-width="2" d="M0 -29 6 -8 23 -2 6 5 0 28 -6 5 -23 -2 -6 -8Z"/>
      <path fill="white" d="M0 -25 0 -2 -19 -2 -5 -7ZM0 -2 19 -2 5 4 0 24ZM32 -52 35 -34 52 -31 35 -28 32 -10 29 -28 12 -31 29 -34ZM-42 -12 -40 -2 -30 0 -40 2 -42 12 -44 2 -54 0 -44 -2Z"/>
    </svg>`;
  }
  function guardEffect(perfect){
    const fish=ui.fish.getBoundingClientRect(), panel=ui.panel.getBoundingClientRect();
    const x=fish.left+fish.width/2-panel.left;
    const y=fish.top+fish.height/2-panel.top;
    const size=Math.max(78,Math.min(148,panel.height*(perfect?.37:.32)));
    const side=x>panel.width/2?-1:1;
    const shield=ui.guard;
    ui.block?.cancel();
    shield.style.width=size+'px';
    shield.style.left=(x+side*Math.min(panel.width*.23,fish.width*.24+size*.42))+'px';
    shield.style.top=Math.max(size*.65,Math.min(panel.height-82-size*.4,y))+'px';
    shield.style.color=perfect?'#ffbf30':'#58eeff';
    ui.block=shield.animate?.([
      {transform:'translate(-50%,-50%) scale(.48)',opacity:.85},
      {transform:'translate(-50%,-50%) scale(1.14)',opacity:1,offset:.14},
      {transform:'translate(-50%,-50%) scale(.96)',opacity:1,offset:.33},
      {transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.62},
      {transform:'translate(-50%,-50%) scale(1.22)',opacity:0}
    ],{duration:perfect?490:410,easing:'ease-out'});
  }
  function slashEffect(hit,x,y,width,ultimate){
    const stroke=ui.stroke;
    stroke.style.left=x+'px';stroke.style.top=y+'px';
    // A fifth perfect can deal damage without any matching swipe vector.
    const angle=Number.isFinite(hit.angle)?hit.angle:-Math.PI/4;
    const finish=hit.strike===3||ultimate;
    const second=hit.strike===2;
    stroke.style.width=Math.min(finish?340:second?286:234,
      Math.max(finish?212:second?172:142,width*(finish?1.4:second?1.18:1)))+'px';
    stroke.style.color=ultimate?'#8bfffb':finish?'#ffad19':hit.strike===2?'#d79bff':hit.perfect?'#ffb730':'#43eaff';
    if(finish){
      const cross=ui.cross;
      cross.style.cssText=stroke.style.cssText;
      cross.style.color='#ffeb72';
      const tilt='translate(-50%,-50%) rotate('+(angle+1.37)+'rad) ';
      ui.finisher=cross.animate?.([
        {transform:tilt+'scale(.28,.58)',opacity:.5},
        {transform:tilt+'scale(1.12,1.04)',opacity:1,offset:.28},
        {transform:tilt+'scale(1.25,.1)',opacity:0}
      ],{duration:360,easing:'ease-out'});
    }
    const pose='translate(-50%,-50%) rotate('+angle+'rad) ';
    ui.trace=stroke.animate?.([
      {transform:pose+'translateX(-19%) scale(.3,.5)',opacity:.86},
      {transform:pose+'scale(1,1.12)',opacity:1,offset:.22},
      {transform:pose+'translateX(5%) scale(1.09,.85)',opacity:1,offset:.46},
      {transform:pose+'translateX(15%) scale(1.22,.12)',opacity:0}
    ],{duration:305,easing:'ease-out'});
  }
  // Project the finger segment onto the moving fish in normalized coordinates.
  // Transparent sprite margins do not count. Small fish keep a thumb-sized target.
  function contact(s,e){
    const fish=ui.fish.getBoundingClientRect();
    if(!fish.width||!fish.height)return false;
    const rx=Math.max(27,fish.width*.30+12),ry=Math.max(24,fish.height*.29+11);
    const x=(e.clientX-fish.left-fish.width*.5)/rx;
    const y=(e.clientY-fish.top-fish.height*.54)/ry;
    const dx=x-(s.px??x),dy=y-(s.py??y);
    const t=Math.min(1,Math.max(0,(x*dx+y*dy)/(dx*dx+dy*dy||1)));
    s.px=x;s.py=y;
    return Math.hypot(x-t*dx,y-t*dy)<=1;
  }
  let ui;
  function clearGuard(){
    if(!ui.guardSwipe)return;
    ui.guardSwipe=null;
    ui.dial.classList.remove('aiming');
  }
  function cancelFlick(){
    if(!ui)return;
    ui.swipe=null;clearGuard();
  }
  function bindCompass(dial,press){
    dial.addEventListener('pointerdown',e=>{
      if(ui.panel.hidden||ui.guardSwipe||ui.swipe||e.button>0)return;
      e.preventDefault();
      const key=e.target.closest('[data-rod]')?.dataset.rod;
      // The boss rim never answers on touch-down. A flick can begin on any
      // notch, so all four use the same release-based tap, even a correct one.
      if(!ui.reading&&key&&key===ui.guardDir){press(key);return;}
      // During a feint, nothing lights. An early guard still reaches the duel
      // engine so a premature tap and a premature flick have the same cost.
      if(!ui.reading&&key&&!ui.guardDir){if(ui.warning)press(key);return;}
      ui.guardSwipe={id:e.pointerId,x:e.clientX,y:e.clientY,key:ui.guardDir||ui.warning?key:null,start:e.timeStamp,
        distance:Math.max(20,dial.clientWidth*.15)};
      dial.classList.add('aiming');
      dial.setPointerCapture?.(e.pointerId);
    });
    function read(e){
      const s=ui.guardSwipe;
      if(!s||s.id!==e.pointerId)return;
      const up=e.type==='pointerup';
      const dx=e.clientX-s.x,dy=e.clientY-s.y,x=Math.abs(dx),y=Math.abs(dy);
      const travel=Math.max(x,y);
      if(travel<8&&!s.moving){
        if(up){
          clearGuard();
          if(s.key&&(ui.guardDir||ui.warning))press(s.key);
        }
        return;
      }
      // A resting thumb can wait on the shield. Movement before the cue,
      // a slow drag or a cancelled contact must not answer the next arrow.
      if(!ui.guardDir&&!ui.warning){clearGuard();return;}
      if(!s.moving){s.moving=true;if(!up)s.start=e.timeStamp;}
      if(e.timeStamp-s.start>380){clearGuard();return;}
      if(travel>=s.distance&&travel>Math.min(x,y)*1.12){
        clearGuard();
        press(x>y?(dx<0?'left':'right'):(dy<0?'up':'down'));
      }else if(up)clearGuard();
    }
    dial.addEventListener('pointermove',read);
    dial.addEventListener('pointerup',read);
    for(const type of ['pointercancel','lostpointercapture']){
      dial.addEventListener(type,e=>{if(ui.guardSwipe?.id===e.pointerId)clearGuard();});
    }
  }
  function bindFlick(scene,press){
    scene.addEventListener('pointerdown',e=>{
      if(ui.panel.hidden||ui.swipe||e.button!==0||!ui.ready||
         e.target.closest('button, a, input, select, #rodPad, #rodCard, .battle-actions, .modal'))return;
      ui.swipe={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.timeStamp};
      ui.swipe.hit=contact(ui.swipe,e);
      scene.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    });
    scene.addEventListener('pointermove',e=>{
      const s=ui.swipe;
      if(s&&s.id===e.pointerId&&!s.hit)s.hit=contact(s,e);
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
        if(!s.hit&&!contact(s,e)){
          write(ui.help,'魚をねらってフリック！');
          return;
        }
        press('flick',dir,Math.atan2(dy,dx));
      });
    }
  }
  function clearHit(){
    ui.flash?.cancel();ui.flash=null;
    ui.trace?.cancel();ui.finisher?.cancel();ui.trace=null;
    ui.block?.cancel();ui.block=null;
    ui.damage.hidden=true;
    ui.damage.classList.remove('leap');
  }
  function showHit(hit,fx,ultimate){
    clearHit();
    const fish=ui.fish.getBoundingClientRect(),panel=ui.panel.getBoundingClientRect();
    const x=fish.left+fish.width*.5-panel.left,y=fish.top+fish.height*.5-panel.top;
    const number=ui.damage;
    const shift=hit.strike===2?-36:hit.strike===3?32:0;
    number.style.left=Math.max(55,Math.min(panel.width-55,x+shift))+'px';
    number.style.top=Math.max(86,Math.min(panel.height-108,y-Math.min(84,fish.height*.55)))+'px';
    // The decisive sweep still lands after the stamina meter reaches zero.
    number.textContent=hit.amount?'−'+hit.amount:'';number.hidden=!hit.amount;
    if(!fx)return;
    if(hit.dir)slashEffect(hit,x,y,fish.width,ultimate);
    void number.offsetWidth;
    number.classList.add('leap');
    // Animate the fish's existing alpha mask. Leave the pose, water and line alone.
    const white={filter:'brightness(0) invert(1) drop-shadow(0 0 5px #fff6bc)'};
    const normal={filter:getComputedStyle(ui.fish).filter||'none'};
    const double=fx===2&&hit.strike===3;
    ui.flash=ui.fish.animate?.(double?[white,normal,white,normal]:[white,normal],
      {duration:double?290:155,easing:'linear'});
  }
  function mount(scene,press){
    if(!ui){
      const style=document.createElement('style');style.textContent=css;document.head.append(style);
      const panel=document.createElement('div');panel.id='rodPanel';
      panel.innerHTML=rodPad()+effects()+
        `<span id="rodCall" role="status" aria-live="assertive" aria-atomic="true"></span>
        <span id="rodDamage" hidden></span><div id="rodCard">
          <span id="rodGain" aria-hidden="true" hidden>速巻き<b></b></span>
          <div id="rodRow">
            <span id="rodIdentity"><span id="rodRank"></span><span id="rodWho"></span><span id="rodRead"></span></span>
            <span id="rodChain"></span><span id="rodDistance"></span>
          </div>
          <div id="rodBars">張り<i><b id="rodStrain"></b></i>魚の体力<i><b id="rodStamina" role="meter" aria-label="魚の体力" aria-valuemin="0" aria-valuemax="100"></b></i></div>
          <div id="rodGuide" role="status"><span id="rodLimit"></span><span id="rodHelp"></span></div></div>
          <div id="rodCue" hidden><span></span><strong></strong><em></em></div><div id="rodNote" hidden><strong></strong><span></span><b></b></div>`;
      scene.append(panel);
      const q=id=>document.getElementById(id);
      ui={panel,pad:[...panel.querySelectorAll('[data-rod]')],cue:q('rodCue'),note:q('rodNote'),
        dial:q('rodPad'),fish:q('battleFish'),damage:q('rodDamage'),stroke:q('rodStroke'),guard:q('rodGuard'),
        who:q('rodWho'),chain:q('rodChain'),distance:q('rodDistance'),gain:q('rodGain'),help:q('rodHelp'),
        rank:q('rodRank'),read:q('rodRead'),limit:q('rodLimit'),call:q('rodCall'),
        strain:q('rodStrain'),stamina:q('rodStamina'),pull:q('pull'),feed:q('wait'),canvas:q('rodWater')};
      ui.cross=ui.stroke.cloneNode(true);
      ui.cross.id='rodCross';
      ui.cross.querySelector('defs')?.remove();
      ui.stroke.after(ui.cross);
      bindFlick(scene,press);
      bindCompass(ui.dial,press);
      for(const el of ui.pad){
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
    cancelFlick();clearHit();ui.ready=false;ui.guardDir=null;ui.warning=null;
    write(ui.call,'');
    ui.panel.hidden=ui.canvas.hidden=true;scene.classList.remove('duel-rod');
    ui.gain.hidden=true;
    ui.pull.classList.remove('rod-on','rod-winding','rod-motion','rod-fast');ui.feed.classList.remove('rod-on');
    delete ui.feed.dataset.uiSound;
    ui.canvas.getContext('2d')?.clearRect(0,0,ui.canvas.width,ui.canvas.height);
  }
  function write(el,text){if(el.textContent!==text)el.textContent=text;}
  function readingMode(enabled){
    if(ui.reading===enabled)return;
    ui.reading=enabled;
    ui.panel.classList.toggle('rod-reading',enabled);
    ui.dial.setAttribute('aria-label',enabled?
      '羅針盤を黒渦の鼻先が向く方へフリック、またはその縁をタップ':
      '羅針盤でガード。矢印の方向にフリック、または矢印をタップ');
    if(enabled){
      ui.dial.style.removeProperty('--aim');
      ui.cue.children[1].style.removeProperty('--heading');
      write(ui.cue.children[1],'');
      write(ui.cue.firstElementChild,'');
    }
  }
  const warnings={fake:'フェイント！',wind:'溜めている…',brace:'反撃が来る！'};
  const limits={safe:'３連OK',risk:'２撃まで',stop:'攻撃ストップ'};
  function openingSignal(d){
    // A counter can be decided before the engine enters the brace phase.
    // Show it as soon as the last guard lands, without a false attack prompt.
    if(d.exhausted)return 'spent';
    if(d.phase==='finish')return 'finish';
    if(warnings[d.phase])return d.phase;
    if(d.finale)return '';
    const lastGuard=(d.phase==='tell'||d.phase==='run')&&d.answer==='turn'&&d.part+1===d.total;
    if(!lastGuard&&d.phase!=='open'&&d.phase!=='calm')return '';
    if(d.windowKind==='counter')return 'brace';
    if(d.windowKind==='risk'&&d.hits>=2)return 'stop';
    return ui.ready?d.windowKind:'';
  }
  function streak(d){
    if(d.phase==='victory'||d.phase==='land')return '釣り上げ成功';
    if(d.exhausted)return '失速';
    if(d.phase==='final')return '最後の抵抗';
    if(d.phase==='finish')return '決着の一撃';
    if(d.finale)return d.finalHits>=d.required?'突破！ '+d.finalHits+'回':'成功 '+d.finalHits+'/'+d.required;
    if(d.hits)return d.hits+' HIT';
    if(d.ultimate)return '必殺反撃';
    if(d.stunned)return '体勢崩し';
    if(d.justChain)return 'ジャスト '+d.justChain+'連';
    return d.chain?d.chain+' 連続':'竿さばき';
  }
  function guide(d,signal,{weak,entry,miss,cue,just,motion,danger,moreGuards,release}){
    if(weak)return d.releaseUntil>d.tick?'もう一度 B で逃がす':'竿の強さ不足・B 2回で逃がす';
    if(d.phase==='land'||d.phase==='victory')return d.phase==='land'?'水面へ！':'黒渦を制した！';
    if(d.phase==='shift')return '第'+d.stage+'形態　'+d.name;
    if(entry)return d.total+'回中'+d.required+(d.boss?'回、頭の向きにガード！':'回、矢印どおりに！');
    if(release)return 'いったん A を離そう';
    if(signal==='spent')return d.boss&&!d.weak?'A 長押しで残り５mへ':'A 長押しで一気に巻こう！';
    if(signal==='finish')return '黒渦をフリック！';
    if(motion)return d.cycle===1&&!d.part?'羅針盤を鼻先の向きへフリック':'頭の向きにフリック　目の光でジャスト！';
    if(signal==='fake')return 'まだ！ 本当の矢印を待とう';
    if(signal==='wind')return 'A を離して矢印を待とう';
    if(signal==='brace')return '攻撃を止めてガードの準備！';
    if(miss)return 'A を離して耐えよう';
    if(cue)return (just?'今！ ':'Aを離し ')+arrows[d.dir]+' フリックでガード';
    if(danger&&d.phase!=='open')return '張りすぎ！ B で糸を送る';
    if(moreGuards)return d.boss?'次の動きを見よう':'次の矢印もガード！';
    if(d.finale)return d.part+1===d.total?'突進をしのごう':'次の合図に備えよう';
    if(signal==='stop')return '３撃目は危険！ A で速巻き';
    if(d.phase==='open'&&d.answer==='turn'&&signal!=='risk'){
      if(root.ShuRodDuel.reelBonus(d))return 'A 長押しで速巻き！';
      if(d.species.tactic==='land'&&d.elapsed<5)return '着水後にAで速巻き';
      if(d.species.tactic==='pair'&&d.hits<2)return '２撃で止め Aで速巻き';
      if(d.species.tactic==='chase'&&!d.hits&&d.elapsed<5)return '速攻！ 魚をフリック';
    }
    if(ui.ready&&d.hits)return 'あと'+((signal==='risk'?2:3)-d.hits)+'撃！ 魚をフリック';
    if(d.hits===3)return '３連斬！ A で巻こう';
    if(ui.ready)return d.answer==='turn'?'魚をフリックで反撃！':'魚をフリックで攻撃！';
    if(d.phase==='open')return '巻きどき！ A 長押し';
    return d.phase==='calm'&&d.cycle===0?'Aで巻く・羅針盤をフリック':'A 長押しで巻こう';
  }
  // Measure only line taken by the reel, once per fishing tick. A stored
  // guard/strike advance consumes the available distance first at a cap.
  const pulls=new WeakMap();
  function release(b){
    pulls.delete(b.rodDuel);
    if(ui){ui.gain.hidden=true;ui.pull.classList.remove('rod-fast');}
  }
  function track(b,previous,bonus=0){
    const d=b.rodDuel;
    if(!b.reeling||d.phase!=='open'||!(d.answer==='turn'||d.exhausted)){
      pulls.delete(d);return;
    }
    const gain=Math.max(0,b.retrieval-previous-bonus)*b.startMeters;
    const pull=pulls.get(d)||{meters:0,speed:0};
    if(gain>1e-6){
      pull.meters+=gain;
      pull.speed=Math.min(1,.32+pull.meters*.16+gain*.4);
      pull.until=d.tick+4;
      pulls.set(d,pull);
    }else pull.speed=0;
  }
  function rush(b){
    return b.reeling&&!b.pausedAt&&b.rodDuel?.phase==='open'?pulls.get(b.rodDuel)?.speed||0:0;
  }
  // One short impulse for the line and the fish. Stop at the next telegraph.
  function kick(d,now){
    const s=d.spark;
    if(!s||!d.answer||!['parry','stun','ultimate'].includes(s.effect))return 0;
    const t=Math.min(1,Math.max(0,now-s.at)/330);
    return Math.sin(Math.PI*t)*(1-t)*1.7;
  }
  function accent(b,pose,now){
    const d=b.rodDuel;
    // Leave the visible target and every playable swipe window intact.
    if(b.pausedAt||root.ShuRodDuel.canFlick(b,true))return;
    const surge=rush(b);
    pose.offsetX-=Math.min(15,Math.max(0,b.x-20))*surge;
    pose.offsetY-=7*surge;
    const impact=kick(d,now);
    pose.offsetX-=d.bendX*impact*14;
    pose.offsetY-=d.bendY*impact*9;
    if(d.phase==='victory'&&d.spark?.effect==='finish'){
      const t=Math.min(1,Math.max(0,now-d.spark.at)/820);
      const lift=Math.sin(Math.PI*Math.sqrt(t));
      pose.rotation+=lift*17*pose.displayFacing;
      pose.offsetY-=lift*24;
      pose.offsetX-=lift*19;
    }
  }
  function paint(b,name,fx){
    const d=b.rodDuel,engine=root.ShuRodDuel;
    const pull=pulls.get(d);
    ui.gain.hidden=!fx||!pull||!b.reeling||d.phase!=='open'||pull.until<=d.tick||pull.meters<.05;
    if(!ui.gain.hidden)write(ui.gain.firstElementChild,'−'+pull.meters.toFixed(1)+'m');
    ui.pull.classList.toggle('rod-fast',!!fx&&rush(b)>0);
    const cue=engine.pending(d),just=engine.just(d),entry=d.phase==='final';
    const meter=Math.max(0,Math.ceil((1-b.retrieval)*b.startMeters-.00001));
    const notice=d.notice?.until>d.tick?d.notice:null;
    const danger=b.ten>=75,miss=d.phase==='run'&&!d.answer&&!cue;
    const weak=d.weak&&(b.retrieval>=.59||d.releaseUntil>d.tick);
    ui.ready=engine.canFlick(b,true);
    if(!ui.ready)ui.swipe=null;
    readingMode(!!d.boss);
    const signal=openingSignal(d);
    const warning=warnings[d.phase]?d.phase:null;
    const finish=signal==='finish',transition=d.phase==='shift'||d.phase==='victory';
    const deceptive=d.boss&&(warning==='fake'||warning==='wind');
    // Keep one quiet prompt through a cut-in, a feint and the real wind-up.
    // Only the playable part of the move gets a spoken direction.
    const motion=deceptive||d.boss&&(cue||d.phase==='tell'&&!d.answer);
    if(signal&&!deceptive)ui.panel.dataset.signal=signal;
    else delete ui.panel.dataset.signal;
    if(d.boss&&finish)ui.panel.style.setProperty('--left',1-d.progress);
    const dir=cue?d.dir:null;
    if((ui.guardDir&&ui.guardDir!==dir)||(ui.warning!==warning&&ui.guardSwipe?.moving))clearGuard();
    if(ui.reading&&ui.guardSwipe&&ui.warning!==warning)ui.guardSwipe.key=null;
    ui.warning=warning;
    ui.guardDir=dir;
    if(dir&&!d.boss)ui.dial.style.setProperty('--aim',angles[dir]+'deg');
    ui.panel.classList.toggle('can-flick',ui.ready&&signal!=='stop');
    ui.dial.classList.toggle('guarding',!d.boss&&cue);
    ui.dial.classList.toggle('guard-gold',!!d.boss&&just);
    write(ui.call,d.boss&&cue?labels[d.dir]+'へガード':'');
    if(d.damage&&d.damage!==d.shownDamage&&d.tick>=4){
      d.shownDamage=d.damage;d.damageUntil=d.tick+7;
      showHit(d.damage,fx,notice?.effect==='ultimate');
    }
    if(notice&&notice.id!==d.shownGuard&&['guard','parry','stun','ultimate'].includes(notice.effect)){
      d.shownGuard=notice.id;
      if(fx)guardEffect(notice.effect!=='guard');
    }
    if(d.tick>=d.damageUntil)ui.damage.hidden=true;
    const moreGuards=d.answer==='turn'&&d.part+1<d.total;
    const canAct=!warning&&!motion&&!transition&&!finish&&!d.finale&&signal!=='brace'&&d.phase!=='land';
    const bracing=d.exhausted&&d.boss&&!d.weak&&meter<=5;
    const reel=canAct&&!bracing&&!moreGuards&&!b.awaitFightRelease&&!cue&&!miss&&!weak&&(!danger||d.phase==='open');
    const tier=d.justChain>=5||d.ultimate?'star':d.justChain>=3||d.stunned?'gold':'base';
    ui.chain.dataset.tier=d.finale?'base':tier;
    ui.panel.classList.toggle('rod-motion',!!fx);
    ui.pull.classList.toggle('rod-motion',!!fx);
    ui.pull.classList.toggle('rod-winding',!!b.reeling);
    const stage=d.boss||d.stage>1?['','Ⅰ','Ⅱ','Ⅲ'][d.stage]:'';
    if(stage)ui.rank.dataset.stage=stage;
    else delete ui.rank.dataset.stage;
    write(ui.rank,d.rank?'★'+d.rank:'');
    write(ui.who,name);write(ui.distance,'残り '+meter+'m');
    write(ui.read,d.read&&!transition&&!d.finale&&(!d.boss||!!d.answer||notice?.effect==='punish')?d.read:'');
    if(d.hits&&!d.exhausted&&!d.finale&&!transition&&d.phase!=='land')ui.chain.dataset.slices=d.hits;
    else delete ui.chain.dataset.slices;
    const move=motion&&!d.finale?d.name+(d.total>1?' '+(d.part+1)+'/'+d.total:''):'';
    write(ui.chain,move||streak(d));
    ui.strain.style.width=Math.min(100,b.ten)+'%';ui.strain.style.background=danger?'#ff6b5c':b.ten>54?'#ffbd61':'';
    const hp=engine.stamina(d);
    ui.stamina.style.width=hp+'%';
    ui.stamina.style.minWidth=hp?'3px':'';
    ui.stamina.setAttribute('aria-valuenow',String(hp));
    const help=bracing?'最後の抵抗！ A を離そう':guide(d,signal,{weak,entry,miss,cue,just,motion,danger,moreGuards,release:b.awaitFightRelease});
    write(ui.limit,limits[signal]||'');
    write(ui.help,help);
    ui.pull.classList.toggle('rod-on',reel);ui.feed.classList.toggle('rod-on',canAct&&danger&&!cue&&d.phase!=='open');
    for(const el of ui.pad){
      const active=!d.boss&&el.dataset.rod===d.dir;
      el.classList.toggle('lit',active&&cue);
      el.classList.toggle('rod-fx',!!fx);
      el.classList.toggle('rod-ready',active&&just);
      el.classList.toggle('rod-hit',active&&d.answer==='turn'&&!!notice);
    }
    ui.cue.hidden=!!d.boss||(!cue&&!entry&&!warning&&!finish);
    if(!ui.cue.hidden){
      const premature=warning&&notice?.kind==='miss'&&(d.missed||notice.effect==='punish');
      const prompt=finish?'決めろ！':premature?notice.text:warning?warnings[warning]:entry?(notice?.text||d.name):
        d.name+(d.total>1?'  '+(d.part+1)+'/'+d.total:'');
      write(ui.cue.firstElementChild,prompt);
      write(ui.cue.children[1],cue?arrows[d.dir]:'');
      ui.cue.children[1].style.setProperty('--heading',(angles[d.dir]||0)+'deg');
      ui.cue.classList.toggle('vortex',!cue);
      ui.cue.classList.toggle('just',just);
      if(cue){
        ui.cue.style.setProperty('--gold-start',d.justStart*100+'%');
        ui.cue.style.setProperty('--gold-width',(d.justEnd-d.justStart)*100+'%');
      }
      ui.cue.lastElementChild.style.width=(finish?1-d.progress:d.phase==='run'?1:d.progress)*100+'%';
    }
    // Clear the field for each movement, but let the player see the result
    // of a wrong early guard or a greedy third hit.
    const reading=d.boss&&(motion||entry||warning||finish);
    ui.note.hidden=!notice||!ui.cue.hidden||transition||(reading&&notice.kind!=='miss'&&notice.kind!=='info');
    if(!ui.note.hidden&&notice.id!==d.painted){
      d.painted=notice.id;
      const [result,action,count]=ui.note.children;
      const perfect=notice.kind==='perfect',success=perfect||notice.kind==='good'||notice.kind==='breakthrough';
      result.hidden=!perfect;count.hidden=!success||d.chain<2||!!d.hits;
      write(result,perfect?'PERFECT!':'');
      write(action,notice.text.replace(/^PERFECT!\s+/,''));
      write(count,count.hidden?'':d.chain+'連続');
      ui.note.dataset.kind=notice.kind;
      ui.note.dataset.effect=notice.effect||'';
      ui.note.dataset.tier=success?tier:'base';
      ui.note.classList.remove('pop');
      if(fx===2){void ui.note.offsetWidth;ui.note.classList.add('pop');}
    }
    return help;
  }
  root.ShuRodPanel={mount,close,paint,cancelFlick,track,rush,release,accent,kick};
})(globalThis);
