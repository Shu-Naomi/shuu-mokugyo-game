// Input and the HUD share one prompt. Arrows describe the player's rod, not the fish.
(function(root){
  'use strict';
  const arrows={up:'↑',left:'←',right:'→',down:'↓'};
  const angles={up:0,right:90,down:180,left:270};
  const labels={up:'上げる',left:'左へ',right:'右へ',down:'いなす'};
  const css=`
    #rodWater{position:absolute;inset:0;width:100%;height:100%;z-index:2;image-rendering:pixelated;pointer-events:none}
    #fishScene.duel-rod #battleUi,#fishScene.duel-rod #fightHint,#rodPanel[hidden],#rodWater[hidden]{display:none!important}
    #rodPanel{--key:clamp(44px,12vh,54px);--edge:clamp(8px,2vw,24px);position:absolute;inset:0;z-index:8;pointer-events:none;color:#f5ffff;font-weight:800;text-shadow:1px 2px #09223b}
    #rodPad{position:absolute;bottom:var(--edge);left:var(--edge);display:grid;grid-template:repeat(3,var(--key))/repeat(3,var(--key));gap:1px}
    #rodPad button{pointer-events:auto;touch-action:none;display:grid;place-items:center;min-width:0;min-height:0;height:100%;width:100%;margin:0;padding:0;font:900 27px/1 sans-serif;color:#fffced;border:2px solid #acdbdd;border-radius:10px;background:linear-gradient(#295778ed,#12304ded);box-shadow:inset 0 2px #bdfcff33,inset 0 -4px #07152d9c,0 2px #061b30;outline-offset:0}
    #rodPad [data-rod=up]{grid-area:1/2}#rodPad [data-rod=left]{grid-area:2/1}#rodPad [data-rod=right]{grid-area:2/3}#rodPad [data-rod=down]{grid-area:3/2}
    #rodPad span{grid-area:2/2;place-self:center;color:#f9e9b7;font-size:14px;background:#081e37cd;border-radius:50%;padding:8px;border:1px solid #76b6ce}
    #rodPad button.lit{background:linear-gradient(#fff6a8,#ffae36);color:#34200c;border-color:#fffade;box-shadow:inset 0 -4px #9c53177d,0 0 12px #ffd66b}
    #rodPad svg{display:block;width:56%;height:56%;fill:currentColor;filter:drop-shadow(0 2px 0 #08213a55)}
    #rodPad button:active{transform:translateY(2px);filter:brightness(1.18)}
    #fishScene.duel-rod .battle-actions{bottom:clamp(8px,2vw,24px)!important;right:clamp(8px,2vw,24px)!important;gap:7px!important}
    #fishScene.duel-rod .battle-actions button{width:clamp(62px,10vw,96px)!important;height:clamp(58px,17vh,82px)!important;min-width:0!important;padding:1px!important;line-height:1.12}
    #fishScene.duel-rod .battle-actions button small{font-size:clamp(10px,1.45vw,14px)!important}
    #fishScene.duel-rod #pull.rod-on,#fishScene.duel-rod #wait.rod-on{outline:2px solid #fff6be;outline-offset:1px;box-shadow:0 0 14px #ffd85a99}
    #rodCard,#rodCue,#rodNote{position:absolute;box-sizing:border-box;border:2px solid #88cbd4;box-shadow:inset 0 0 0 2px #163452,0 3px #061a35ac;border-radius:9px;background:linear-gradient(#153958f5,#081a31f5);line-height:1.25}
    #rodCard{left:calc(var(--edge) + var(--key) * 3 + 12px);right:calc(var(--edge) + clamp(124px,20vw,192px) + 20px);bottom:var(--edge);max-width:455px;margin:auto;padding:6px 12px;font-size:clamp(12px,1.65vw,16px)}
    #rodRow,#rodBars,#rodCue{display:flex;gap:8px;align-items:center}
    #rodRow{justify-content:space-between;white-space:nowrap}
    #rodWho{overflow:hidden;text-overflow:ellipsis}
    #rodChain{color:#ffe58c;font-size:.93em}
    #rodDistance{color:#c2f7ff}
    #rodBars{font-size:11px;gap:5px;margin:4px 0}
    #rodBars i{height:7px;flex:1;border-radius:3px;overflow:hidden;background:#020d20;box-shadow:0 0 0 1px #4c718b}
    #rodBars b{display:block;height:100%;background:#65e2d6}
    #rodBars #rodStamina{background:#ffdc88}
    #rodHelp{text-align:center;color:#fbefbc;white-space:nowrap}
    #rodCue,#rodNote{left:50%;transform:translateX(-50%);white-space:nowrap;padding:5px 13px;text-align:center;border-color:#e7bd65}
    #rodCue{top:3%;font-size:clamp(15px,2vw,21px);padding-bottom:9px;overflow:hidden}
    #rodCue[hidden],#rodNote[hidden]{display:none}
    #rodCue strong{color:#ffe47a;font:900 26px/1 sans-serif}
    #rodCue em{position:absolute;height:5px;bottom:0;left:0;background:#7fe5eb}
    #rodCue.just{border-color:#fff3b4;color:#ffec99;box-shadow:0 0 13px #ffbd4270}
    #rodCue.just em{background:#ffd054}
    #rodNote{top:4%;font-size:clamp(14px,2.3vw,26px);color:#c9fff6;border-color:#79f1d9}
    #rodNote[data-kind=perfect]{color:#ffed9b;border-color:#ffd273;background:linear-gradient(#5f411e,#251831)}
    #rodNote[data-kind=miss]{color:#ffd3b6;border-color:#f58e76}
    #rodNote.pop{animation:rod-pop .29s ease-out}
    @keyframes rod-pop{0%{transform:translateX(-50%) scale(.83)}42%{transform:translateX(-50%) scale(1.09)}}
    @media(max-width:670px),(max-height:340px){#rodCard{padding:5px 7px}#rodRow{gap:4px}#rodPad{--key:42px}#rodBars{margin:2px 0}#rodCue{top:2%}}
    @media(prefers-reduced-motion:reduce){#rodNote.pop{animation:none}}
  `;
  let ui;
  function mount(scene,press){
    if(!ui){
      const style=document.createElement('style');style.textContent=css;document.head.append(style);
      const panel=document.createElement('div');panel.id='rodPanel';
      panel.innerHTML=`<div id="rodPad" role="group" aria-label="竿の方向"><span>竿</span>`+
        Object.keys(arrows).map(k=>'<button type="button" data-rod="'+k+'" aria-label="竿を'+labels[k]+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path transform="rotate('+angles[k]+' 12 12)" d="M12 1 1 12h7v10h8V12h7Z"/></svg></button>').join('')+
        `</div><div id="rodCard">
          <div id="rodRow"><span id="rodWho"></span><span id="rodChain"></span><span id="rodDistance"></span></div>
          <div id="rodBars">張り<i><b id="rodStrain"></b></i>魚の体力<i><b id="rodStamina"></b></i></div>
          <div id="rodHelp" role="status"></div></div>
          <div id="rodCue" hidden><span></span><strong></strong><em></em></div><div id="rodNote" hidden></div>`;
      scene.append(panel);
      const q=id=>document.getElementById(id);
      ui={panel,pad:[...panel.querySelectorAll('[data-rod]')],cue:q('rodCue'),note:q('rodNote'),
        who:q('rodWho'),chain:q('rodChain'),distance:q('rodDistance'),help:q('rodHelp'),
        strain:q('rodStrain'),stamina:q('rodStamina'),pull:q('pull'),feed:q('wait'),canvas:q('rodWater')};
      for(const el of ui.pad){
        el.addEventListener('pointerdown',e=>{e.preventDefault();press(el.dataset.rod);});
        el.addEventListener('click',e=>{if(!e.detail)press(el.dataset.rod);});
      }
    }
    scene.classList.add('duel-rod');ui.panel.hidden=ui.canvas.hidden=false;
    ui.pull.innerHTML='A<br><small>押して巻く</small>';ui.feed.innerHTML='B<br><small>糸を送る</small>';
  }
  function close(scene){
    if(!ui)return;
    ui.panel.hidden=ui.canvas.hidden=true;scene.classList.remove('duel-rod');
    ui.pull.classList.remove('rod-on');ui.feed.classList.remove('rod-on');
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
    const reel=!b.awaitFightRelease&&!cue&&!entry&&!miss&&!weak&&d.phase!=='land'&&(!danger||d.phase==='open');
    write(ui.who,name);write(ui.distance,'残り '+meter+'m');
    write(ui.chain,d.finale?(d.finalHits>=2?'大渦 成功 '+d.finalHits+'回':'大渦 '+d.finalHits+'/2'):d.chain?d.chain+' 連続':'竿さばき');
    ui.strain.style.width=b.ten+'%';ui.strain.style.background=danger?'#ff6b5c':b.ten>54?'#ffbd61':'';
    ui.stamina.style.width=(1-d.fatigue)*100+'%';
    const help=weak?(d.releaseUntil>d.tick?'もう一度 B で逃がす':'竿の強さ不足・B 2回で逃がす'):
      d.phase==='land'?'水面へ！':entry?'３回中２回、矢印どおりに！':
      b.awaitFightRelease?'いったん A を離そう':miss?'A を離して耐えよう':
      cue?(d.missed?'矢印と同じ方向を押そう':just?'今！ '+arrows[d.dir]+' を押す':'A を離して '+arrows[d.dir]+' を押す'):
      danger&&d.phase!=='open'?'張りすぎ！ B で糸を送る':
      d.phase==='open'?'巻きどき！ A 長押し':d.finale?(d.part===2?'渦をしのごう':'次の合図に備えよう'):
      d.phase==='calm'&&d.cycle===0?'A 長押しで巻く・矢印で竿操作':'A 長押しで巻こう';
    write(ui.help,help);
    ui.pull.classList.toggle('rod-on',reel&&!d.finale);ui.feed.classList.toggle('rod-on',danger&&!cue&&d.phase!=='open');
    for(const el of ui.pad)el.classList.toggle('lit',cue&&el.dataset.rod===d.dir);
    ui.cue.hidden=!cue&&!entry;
    if(cue||entry){
      write(ui.cue.firstElementChild,entry?'黒潮大渦':d.name+(d.total>1?'  '+(d.part+1)+'/'+d.total:''));
      write(ui.cue.children[1],cue?arrows[d.dir]:'');
      ui.cue.classList.toggle('just',just);
      ui.cue.lastElementChild.style.width=(entry?d.progress:d.phase==='run'?1:d.progress)*100+'%';
    }
    ui.note.hidden=!notice||cue||entry;
    if(!ui.note.hidden&&notice.id!==d.painted){
      d.painted=notice.id;write(ui.note,notice.text);ui.note.dataset.kind=notice.kind;
      ui.note.classList.remove('pop');
      if(fx){void ui.note.offsetWidth;ui.note.classList.add('pop');}
    }
    return help;
  }
  root.ShuRodPanel={mount,close,paint};
})(globalThis);
