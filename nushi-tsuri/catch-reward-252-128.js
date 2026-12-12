/* Presentation only. The game has already awarded the fish and written its
   records before show(). A cast can never be scored by the animation clock. */
(function (root) {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `
    #surfaceSplash:has(.landing-crest)::after {display:none}
    .catch-showcase:has(.catch-measure) .catch-rig {left:54%}
    .catch-measure {
      position:absolute; z-index:4; left:-2%; top:50%; transform:translateY(-50%);
      width:min(33%,210px); pointer-events:none; text-align:left;
      font:bold clamp(11px,min(1.8vw,3.8vh),19px)/1.3 sans-serif;
      font-variant-numeric:tabular-nums; text-shadow:0 2px 1px #06101c;
      display:flex; flex-direction:column; gap:clamp(3px,1.2vh,9px);
      --ruler:#9ce4e4;
    }
    .catch-measure[data-best] {--ruler:#ffde76}
    .catch-measure .measurement {
      padding:.23em .36em .47em; color:#f8fcff;
      background:linear-gradient(95deg,#081a2ada 20%,#07182488 79%,transparent);
      white-space:nowrap; position:relative; isolation:isolate;
    }
    .catch-measure .measurement::after {
      content:"";position:absolute;left:0;right:0;bottom:0;height:.42em;
      background:repeating-linear-gradient(90deg,var(--ruler) 0 1px,transparent 1px 5%),
        repeating-linear-gradient(90deg,var(--ruler) 0 2px,transparent 2px 20%);
      border-bottom:2px solid var(--ruler); clip-path:inset(0 var(--unmeasured,0%) 0 0)
    }
    .catch-measure .measurement b {
      font-size:clamp(17px,min(3.1vw,6.7vh),38px); color:var(--ruler);
      letter-spacing:-.035em; margin-right:.12em; font-family:monospace;
    }
    .catch-measure .award {
      display:flex;align-items:center;gap:.38em;color:var(--ink);
      border-left:3px solid currentColor;padding:.2em 0 .2em .4em;
      background:linear-gradient(95deg,#071826ee 15%,#071826b5 78%,transparent);
      white-space:nowrap;
    }
    .catch-measure .award canvas { width:1.32em; height:1.32em; image-rendering:pixelated }
    .catch-measure .arrive { animation:shu-raise .24s ease-out both;transform-origin:20% 50% }
    @keyframes shu-raise {
      from {transform:translateX(-.7em) scale(.92);opacity:.35}
      40% {transform:scale(1.06);opacity:1}
      to {transform:none}
    }
    @media(prefers-reduced-motion:reduce){ .catch-measure .arrive{animation:none} }
  `;
  document.head.append(style);

  const level = () => typeof shuFxLevel === 'function' ? shuFxLevel() : 0;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = id => document.getElementById(id);
  let streak = 0, frame = 0, finishNow = null, spray = null, sprayFrame = 0;
  // Each row is a 12-bit silhouette. Shade the top edge and the foot of
  // each stroke independently, keeping one source pixel per painted block.
  const marks = {
    book:  [0,0,0x786,0xfee,0x8a2,0x8a2,0xeae,0x8a2,0xfee,0x71c,0x0a0,0],
    peak:  [0,0x060,0x0f0,0x1f8,0x3fc,0x7fe,0x0f0,0x0f0,0x0f0,0x0f0,0x3fc,0],
    crown: [0,0x060,0x060,0x861,0xcf3,0xfff,0x7fe,0x7fe,0x3fc,0,0x3fc,0],
    gem:   [0,0x3fc,0x792,0xd2b,0xfff,0xa45,0x54a,0x294,0x168,0x0f0,0x060,0],
    chain: [0,0x300,0x180,0x1a0,0x1b0,0x3b8,0x7bc,0x7fc,0x79c,0x39c,0x1f8,0]
  };
  function award(parent, glyph, label, ink) {
    const row = document.createElement('div');
    row.className = 'award';
    row.style.setProperty('--ink', ink);
    const icon = document.createElement('canvas');
    icon.width = icon.height = 12;
    const c = icon.getContext('2d'), pixels = marks[glyph];
    if (c) for(let y=0;y<12;y++) for(let x=0;x<12;x++) {
      const bit = 2048 >> x;
      if (!(pixels[y]&bit)) continue;
      c.fillStyle = !(pixels[y-1]&bit) ? '#fffcec' : !(pixels[y+1]&bit) ? '#b98350' : ink;
      c.fillRect(x,y,1,1);
    }
    row.append(icon, document.createTextNode(label));
    parent.append(row);
    return row;
  }
  function skip() { finishNow?.(); }
  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    finishNow = null;
    byId('catchCard')?.removeEventListener('pointerdown',skip);
    document.querySelector('.catch-measure')?.remove();
  }
  function show(state, fish, specimen, record) {
    clear();
    streak++;
    const fx = level(), card = byId('catchCard'), showcase = card?.querySelector('.catch-showcase');
    if (!fx || !showcase || !card.classList.contains('show')) return;
    const animated = fx > 1 && !reduced();
    const size = Number(specimen?.hundredths) || 0;
    const best = record.newSizeRecord && record.previousBest > 0 && size > record.previousBest;
    const first = record.first;
    const form = root.ShuAquariumMutations?.mutationForm({species:fish.id, mutation:specimen?.mutation});
    const wild = state.fishCatchRecords?.[fish.id]?.wildCatches;
    const newColour = form?.wild && wild?.length === 1 && wild[0].kind === form.kind;
    const panel = document.createElement('div'), rows = [];
    panel.className = 'catch-measure';
    panel.setAttribute('aria-hidden','true');
    let number, ruler;
    if (size > 0) {
      ruler = document.createElement('div');
      ruler.className = 'measurement';
      number = document.createElement('b');
      ruler.append(number, document.createTextNode('cm'));
      panel.append(ruler);
    }
    if (best) rows.push(award(panel,'peak','自己新記録','#ffdc69'));
    if (first) rows.push(award(panel,'book','図鑑に登録','#8aeeef'));
    if (record.newCrown) rows.push(award(panel,'crown',record.newCrown==='tiny'?'極小金冠':'巨大金冠','#ffdc69'));
    if (form) rows.push(award(panel,'gem',newColour?'変異初記録':'突然変異','#eac0ff'));
    if (streak>1) rows.push(award(panel,'chain',streak+'連続成功','#ffad76'));
    if (!panel.childElementCount) return;
    showcase.append(panel);
    // A tap reveals all awards immediately; the existing buttons and keys
    // still act on their first press. No timer is added to the result screen.
    const write = (raw, progress) => {
      if (!number) return;
      number.textContent = (raw / 100).toFixed(2);
      ruler.style.setProperty('--unmeasured',(100-100*progress).toFixed(1)+'%');
    };
    const complete = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      finishNow = null;
      card.removeEventListener('pointerdown',skip);
      write(size,1);
      if (best) panel.dataset.best = '';
      for (const row of rows) row.style.removeProperty('visibility');
    };
    if (!animated) return complete();
    finishNow = complete;
    card.addEventListener('pointerdown',skip,{passive:true});
    for (const row of rows) row.style.visibility = 'hidden';
    const start = performance.now(), count = streak;
    const duration = best ? 610 : 400;
    const initial = best ? record.previousBest : 0;
    let seen = 0, lastTick = -1;
    write(initial,0);
    function update(now) {
      if (!card.classList.contains('show') || document.hidden || !level()) return clear();
      const t = Math.max(0,now-start);
      const tick = Math.floor(t/35);
      if (tick !== lastTick) {
        const fraction = Math.min(t/duration,1);
        // Never display a tie as a beaten record, even for a 0.01 cm gain.
        write(initial + Math.floor((size-initial)*fraction),fraction);
        lastTick = tick;
      }
      const due = Math.min(rows.length, 1+Math.floor((t-Math.max(duration,500))/185));
      if (due > seen) {
        for (;seen<due;seen++) {
          const row = rows[seen];
          row.style.removeProperty('visibility');
          row.classList.add('arrive');
        }
        if (best && !panel.hasAttribute('data-best')) {
          panel.dataset.best='';
          ruler.classList.add('arrive');
        }
        // Leave the authored giant and legendary jingles alone.
        if (card.dataset.specialCatch === 'normal' && state.soundEnabled && gameAudio.unlocked) {
          const pitch = [523,659,784,880,1047,1319,1568];
          scheduleAudioTone({frequency:pitch[Math.min(6,Math.min(3,count-1)+seen-1)],
            type:'triangle',duration:.16,attack:.009,volume:.073});
        }
      }
      if (t>=duration && seen===rows.length) return complete();
      frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
  }

  function stopSpray() {
    cancelAnimationFrame(sprayFrame);
    sprayFrame = 0;
    spray?.remove();
    spray = null;
  }
  function finish(battle) {
    stopSpray();
    // A failed committed cast breaks the chain. Training and backing out
    // before the cast do not spend bait or alter this session-only counter.
    if (battle?.baitCommitted && !battle.practice && !battle.catchRecorded) streak = 0;
  }
  function land(battle) {
    stopSpray();
    if (level()<2 || reduced() || battle?.practice) return;
    const anchor = byId('surfaceSplash');
    if (!anchor) return;
    const heavy = battle?.specimen?.tierId === 'giant';
    const canvas = document.createElement('canvas');
    canvas.className = 'landing-crest';
    canvas.width = 144; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.style.cssText = 'position:absolute;left:50%;top:63%;transform:translate(-50%,-55%);image-rendering:pixelated;pointer-events:none;width:'+(heavy?154:126)+'%;';
    anchor.append(canvas);
    spray = canvas;
    // A short hold at the crest, followed by ballistic droplets. Only the
    // spray clock is held, never the fish, line, hit logic or landing timer.
    const start = performance.now();
    // Keep celebration particles deterministic and independent of fishing RNG.
    const jets = [];
    for(let i=0;i<64;i++) {
      const angle = .09 + (i*47%67)/67 * 1.04;
      const speed = 43 + (i*53%71);
      jets.push({x:(i%2 ? -1:1)*(4+i%7), y:34+i%4,
        vx:(i%2 ? -1:1)*speed*Math.sin(angle),
        vy:-speed*Math.cos(angle), size:1+(i*7%3), delay:(i*31%13)/100});
    }
    let last = -1;
    function paint(now) {
      const elapsed = now-start;
      if (elapsed>=880 || !anchor.classList.contains('show') || document.hidden) return stopSpray();
      const t = (elapsed<152 ? Math.max(0,elapsed) : Math.max(152,elapsed-65))/815;
      const step = Math.floor(t*25);
      if (last!==step) {
        last = step;
        ctx.clearRect(0,0,144,64);
        ctx.globalAlpha = Math.min(1,(1-t)*3);
        const r = 4+60*(1-(1-t)**2);
        for(let side=-1;side<=1;side+=2) {
          for(let j=0;j<38;j++) {
            const a=(j/37-.54)*Math.PI;
            const x=Math.round(72+side*r*Math.cos(a));
            const y=Math.round(35+r*.13*Math.sin(a));
            ctx.fillStyle= j%4 ? '#a6eeff' : '#f9ffef';
            if((j+step)%7<5)ctx.fillRect(x,y,3,1);
          }
        }
        for (const drop of jets) {
          const age=t-drop.delay;
          if (age<0) continue;
          const x=Math.floor(72+drop.x+drop.vx*age);
          const y=Math.floor(drop.y+drop.vy*age+114*age*age);
          if (y>39) continue;
          const w=drop.size;
          ctx.fillStyle='#549abd';ctx.fillRect(x,y+1,w,w);
          ctx.fillStyle='#c8efff';ctx.fillRect(x,y,w,Math.max(1,w-1));
          ctx.fillStyle='#fff';ctx.fillRect(x,y,1,1);
        }
      }
      sprayFrame = requestAnimationFrame(paint);
    }
    sprayFrame = requestAnimationFrame(paint);
  }
  root.ShuCatchReward = Object.freeze({land, finish, show, clear, skip});
})(window);
