// Visual cues consume the resolved specimen only. Nothing in this module rolls
// a fish, changes the bite window, writes to battle or schedules its own clock.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShuFishTells = api;
})(globalThis, function () {
  'use strict';
  const clamp = n => Math.max(0, Math.min(1, n));
  function ease(a, b, t) {
    const k = clamp((t - a) / (b - a));
    return k * k * (3 - 2 * k);
  }
  const white = 'hoojirozame';
  let current = null, layer = null, quiet = '';
  function ambience(id) {
    if (!quiet) return 1;
    if (id.endsWith('Birds')) return 0;
    return quiet === 'dive' ? .14 : .76;
  }
  function music() { return quiet === 'dive' ? 0 : 1; }
  function mix(mode) {
    if (quiet === mode) return;
    quiet = mode;
    current?.remix?.();
  }
  function end() {
    if (layer) {
      layer.hidden = true;
      delete layer.dataset.frame;
      delete layer.dataset.cue;
      delete layer.dataset.dog;
    }
    mix('');
    current = null;
  }
  function classify(b, form, rarity, legendary, shark) {
    if (!b?.f || b.practice || b.tutorial) return '';
    if ((b.f.id === white || b.f.id === 'kurouzu')) return 'hide';
    if (form) return 'wag';
    if (shark) return 'back';
    if (legendary || rarity >= 4) return 'watch';
    if (['large', 'giant'].includes(b.specimen?.tierId)) return 'ears';
    return '';
  }
  function resolve(b, form, rarity, legendary, shark, remix) {
    end();
    const cue = classify(b, form, rarity, legendary, shark);
    if (!cue) return;
    current = {battle:b, fish:b.f, form, shark, cue, remix, start:null, surface:null, revealed:false, beat:0};
  }
  function active(b) {
    return current && current.battle === b && current.fish === b.f;
  }
  function name(b, level) {
    return level && active(b) && current.form && !current.revealed
      ? current.form.name : b.f.name;
  }
  function resume(b, elapsed) {
    if (!active(b)) return;
    if (current.start !== null) current.start += elapsed;
    if (current.surface !== null) current.surface += elapsed;
  }

  // Draw into a separate, low-resolution layer: the atlas remains cached at
  // native resolution, the line and float stay on top, the dog can pass behind
  // the angler. Reuse the actual registered paw baseline of each companion.
  function shoreLayer(actor) {
    const surface = actor.parentElement.parentElement;
    if (!layer || layer.ownerDocument !== actor.ownerDocument) {
      layer = actor.ownerDocument.createElement('canvas');
      layer.id = 'castFishSigns';
      layer.setAttribute('aria-hidden', 'true');
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:5;pointer-events:none;image-rendering:pixelated';
    }
    if (layer.parentElement !== surface) surface.insertBefore(layer, actor.parentElement);
    const h = Math.max(1, Math.round(640 * actor.height / actor.width));
    if (layer.width !== 1280 || layer.height !== h*2) { layer.width = 1280; layer.height = h*2; }
    layer.hidden = false;
    return layer.getContext('2d');
  }
  function dog(ctx, model, actor, state, draw, cue, ms, subtle,b,now) {
    if (!state.dogFollowing || !state.dog || !model?.box) return;
    const unit = 640 / actor.width, box = model.box;
    const z = unit * box.scale, size = Math.round(56 * z);
    const gx = (box.x + 62 * box.scale) * unit, gy = (box.y + 102 * box.scale) * unit;
    const p = subtle ? .55 : ease(30, 635, ms);
    const retreat = cue === 'back' || cue === 'hide';
    // Stay on the open side of the angler, clear of the lower-left message.
    const shift = cue === 'hide' ? -32 * p : cue === 'back' ? -15 * p : cue === 'watch' ? 3 * p : 0;
    const x = Math.round(Math.max(size / 2, Math.min(640 - size / 2, gx + (44 + shift) * z)));
    const y = Math.round(gy - (cue === 'hide' ? 4 * p : -2) * z);
    if(globalThis.ShuCompanion?.partner?.(ctx,layer,b,x,y,size,gx,gy,z,now,cue)){
      layer.dataset.dog=state.dog;return;
    }
    const lift = !subtle && cue === 'ears' ? Math.sin(Math.PI * clamp(ms / 420)) * 3 : 0;
    const crouch = retreat ? .18 * p : cue === 'watch' ? .065 * p : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
    ctx.fillStyle = '#1421215c';
    ctx.beginPath(); ctx.ellipse(0, 0, size * .34, size * .06, 0, 0, Math.PI * 2); ctx.fill();
    ctx.scale(1, 1 - crouch + lift / 48);
    const step = !subtle && retreat && p > 0 && p < 1;
    const anim = Math.floor(ms / 119) % 2 ? 'walk-a' : 'walk-b';
    layer.dataset.facing='water';
    const paint = pose => globalThis.ShuCompanion?.watch?.(ctx,state.dog,0,0,size,pose==='walk-b'?230:0,pose!=='stand') || draw(ctx, state.dog, -size / 2, -size * .9, pose, size);
    if (!subtle && (cue === 'wag' || cue === 'ears')) {
      // The two walking cells contain distinct tail and ear positions. Only
      // animate the relevant part, so planted paws stay attached to shore.
      const wag = cue === 'wag';
      const sx = wag ? -.18 : -.5, sy = wag ? -.9 : -.61;
      ctx.save();
      ctx.beginPath(); ctx.rect(sx * size, sy * size, size, size); ctx.clip();
      paint('stand'); ctx.restore();
      ctx.beginPath();
      if (wag) ctx.rect(-size / 2, -size, size * .32 + .2, size * 1.3);
      else ctx.rect(-size / 2, -size, size, size * .39 + .2);
      ctx.clip();
      paint(anim);
    } else paint(step ? anim : 'stand');
    ctx.restore();
    if (!subtle && (cue === 'ears' || retreat) && ms < 760) {
      const h = Math.round(y - size * .8 - 4);
      ctx.fillStyle = '#352831';
      ctx.fillRect(x + 5, h - 9, 4, 7); ctx.fillRect(x + 5, h, 4, 4);
      ctx.fillStyle = '#ffdf88';
      ctx.fillRect(x + 6, h - 8, 2, 5); ctx.fillRect(x + 6, h + 1, 2, 2);
    }
    layer.dataset.dog = state.dog;
  }
  function wake(ctx, point, ms, cue, subtle) {
    const sudden = cue === 'hide', span = sudden ? 48 : cue === 'back' ? 36 : 23;
    const x = Math.round(point.x * 6.4), y = Math.round(point.y * layer.height / 200);
    const pass = clamp(ms / (sudden ? 1380 : 1770));
    const fade = Math.sin(Math.PI * pass);
    if (!subtle && fade > 0) {
      ctx.save();
      ctx.translate(x + Math.round((.55 - pass) * span), y + 4);
      ctx.scale(span / 34, span / 34);
      ctx.globalAlpha = (sudden ? .54 : .33) * fade;
      ctx.fillStyle = '#021f2c';
      for (let i = -26; i <= 26; i++) {
        const u = (i + 26) / 52;
        const body = Math.round(Math.sqrt(1 - (2 * u - 1) ** 2) * (9 - 7 * u));
        const offset = Math.round(3 * u * u * Math.sin(7 * u - ms * .009));
        ctx.fillRect(i, offset - body, 1, body * 2);
      }
      for (let i = 0; i <= 7; i++) {
        const dy = Math.round(2.4 * Math.sin(7 - ms * .009));
        ctx.fillRect(26 + i, dy - i, 1, i * 2 + 1);
        ctx.fillRect(-10 + i, -7 - i, 1, 8 + i);
      }
      ctx.restore();
    }
    // Leave the centre clear. Never animate the bobber or signal an input.
    ctx.save();
    for (let i = 0; i < 2; i++) {
      const k = subtle ? .45 + .22 * i : (ms / 1300 + i * .48) % 1;
      const r = 5 + k * span;
      ctx.globalAlpha = (subtle ? .25 : .50) * Math.sin(k * Math.PI);
      ctx.fillStyle = '#e0ffff';
      for (let a = 0; a < 40; a++) {
        if ((a * 11 + i) % 7 < 2) continue;
        const t = Math.PI * a / 20;
        ctx.fillRect(x + Math.round(r * Math.cos(t)), y + Math.round(.29 * r * Math.sin(t)), 3, 1);
      }
    }
    ctx.restore();
  }
  // The shadow circles below the cork. It never changes the line or fake-bites.
  function undertow(ctx,point,ms,boss){
    const x=point.x*6.4,y=point.y*layer.height/200;
    const span=boss?124:86,pass=ease(0,1760,ms);
    ctx.save();
    const gloom=ctx.createRadialGradient(x,y,12,x,y,390);
    gloom.addColorStop(0,'#01162500');gloom.addColorStop(1,boss?'#010517bb':'#100a236b');
    ctx.fillStyle=gloom;ctx.fillRect(0,0,640,layer.height/2);
    ctx.translate(x,y);ctx.scale(1,.33);
    if(boss){
      for(let j=0;j<4;j++){
        ctx.strokeStyle=j%2?'#6abbc080':'#031324c0';ctx.lineWidth=j%2?2:7;
        ctx.beginPath();
        for(let i=0;i<105;i++){
          const a=j*1.57+i*.052-ms*.0023,r=19+i*(1.08+.13*Math.sin(ms*.005));
          ctx.lineTo(Math.round(r*Math.cos(a)),Math.round(r*Math.sin(a)));
        }
        ctx.stroke();
      }
    }
    if(ms<1760){
      ctx.globalAlpha=.84*Math.sin(pass*Math.PI);ctx.translate(span*(1-2*pass),-39);
      ctx.rotate(-.24+.32*pass);ctx.scale(boss?1.55:1,boss?1.38:1);
      ctx.fillStyle='#020c19';
      ctx.beginPath();ctx.moveTo(-72,5);ctx.quadraticCurveTo(-55,-22,-2,-12);
      ctx.lineTo(15,-39);ctx.lineTo(14,-9);ctx.lineTo(63,2);ctx.lineTo(86,-20);
      ctx.lineTo(79,5);ctx.lineTo(88,17);ctx.lineTo(62,10);ctx.lineTo(-7,18);
      ctx.lineTo(-1,34);ctx.lineTo(-29,17);ctx.quadraticCurveTo(-65,15,-72,5);ctx.fill();
    }
    ctx.restore();
  }
  function surface(b, model, actor, point, state, draw, level, now, tone) {
    const cue = active(b) ? current.cue : '';
    if (!level || b.practice || b.tutorial || !actor.width || !actor.height ||
        (!state.dogFollowing && !cue)) {
      if (layer) { layer.hidden = true; delete layer.dataset.frame; }
      mix('');
      return;
    }
    const flight = b.phase === 'cast-flight';
    const show = (!flight || (b.method === 'lure' && model?.released)) ? cue : '';
    const subtle = level < 2 || actor.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (show && current.surface === null) current.surface = now;
    const ms = show && !subtle ? Math.max(0, now - current.surface) : 0;
    const ctx = shoreLayer(actor);
    if (!ctx) return;
    // All companions animate after a lost fish. Resume the cached idle
    // frame for Riku and Grey as soon as their last step has finished.
    const miss = state.dogFollowing && globalThis.ShuCompanion?.missPose(b,now);
    const shu = state.dogFollowing && (state.dog==='shuu' || miss) && globalThis.ShuCompanion;
    const frame = [shu || layer.dataset.paired ? Math.floor(now/40) : '', show || 'idle', level, subtle, Math.floor(ms / 110), state.dog, state.dogFollowing, layer.height,
      model?.box?.x, model?.box?.y, show && point.x, show && point.y, b.phase].join(':');
    if (layer.dataset.frame === frame) return;
    layer.dataset.frame = frame;
    layer.dataset.cue = show || 'idle';
    delete layer.dataset.dog;
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0, 0, 640, layer.height/2);
    ctx.imageSmoothingEnabled = false;
    mix(show && !subtle && b.phase === 'wait' ? 'shore' : '');
    if(show==='hide' && !flight && !subtle && b.phase==='wait'){
      const boss=b.f.id==='kurouzu';
      undertow(ctx,point,ms,boss);
      if(!current.dread){
        current.dread=true;
        if(tone && !b.pausedAt && ms<170){
          tone({frequency:boss?132:172,endFrequency:49,duration:.87,volume:.105,attack:.08,type:'triangle'});
          if(boss)tone({frequency:87,endFrequency:42,duration:1.24,volume:.12,attack:.18});
        }
      }
    }
    if (show && !flight && b.phase === 'wait') wake(ctx, point, ms, cue, subtle);
    layer.style.zIndex='5';
    delete layer.dataset.paired;
    if (shu) shu.surface(ctx,layer,actor,model,b,show,current,now,ms,subtle,point,miss,state.dog);
    else dog(ctx, model, actor, state, draw, show || '', ms, subtle,b,now);
    if (layer.parentElement.classList.contains('time-night') || layer.parentElement.classList.contains('time-evening')) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = layer.parentElement.classList.contains('time-night') ? '#13244266' : '#80332622';
      ctx.fillRect(0, 0, layer.width, layer.height);
      ctx.restore();
    }
  }

  function hook(b, now, level, remix) {
    if (!active(b)) resolve(b, null, 0, false, false, remix);
    if (!active(b)) return;
    current.start = now;
    current.remix = remix;
    if (layer) layer.hidden = true;
    mix(level === 2 && (b.f.id === white || b.f.id === 'kurouzu') ? 'dive' : '');
  }

  // This is added to the existing moving shoal and camera shot. The hooked
  // animal and line use exactly the same camera transform as before.
  function pressure(b, ms) {
    const shot = b.sharkShot, canvas = b.whiteShark?.canvas;
    if (!shot || !canvas || ms < 520 || ms > 1480) return;
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(canvas.width / 640, canvas.height / 320);
    ctx.translate(shot.x * 640, shot.y * 320);
    const rush = ease(520, 1100, ms);
    ctx.save();
    ctx.scale(1, .5);
    const radius = 144 + 62 * rush;
    const shade = ctx.createRadialGradient(0, 0, 10, 0, 0, radius);
    shade.addColorStop(0, '#010c19');
    shade.addColorStop(1, '#010c1900');
    ctx.fillStyle = shade;
    ctx.globalAlpha = .75 * (1 - rush);
    ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
    ctx.restore();
    ctx.fillStyle = '#a1eaec';
    const u = clamp((ms - 735) / 745);
    for (let i = 0; i < 54 && u > 0; i++) {
      const t = i * 2.4, r = 38 + i * 1.24 + u * (130 + i % 5 * 15);
      const dx = Math.cos(t) * 1.35, dy = Math.sin(t) * .85;
      ctx.globalAlpha = .31 * Math.sin(u * Math.PI);
      for (let n = 0; n < 2 + i % 5; n++) {
        ctx.fillRect(Math.round(dx * (r + n)), Math.round(dy * (r + n)), 1 + i % 2, 1);
      }
    }
    ctx.restore();
  }
  function frame(b, el, now, level, reduced, light, color, tone) {
    if (!active(b)) return;
    const state = current;
    const started = state.start !== null && b.phase === 'fight';
    const ms = started ? Math.max(0, now - state.start) : 0;
    const full = level === 2 && !reduced;
    const loud = full && started && (b.f.id === white || b.f.id === 'kurouzu') && b.sharkShot;
    if (quiet === 'dive' && (!loud || ms >= 1460)) mix('');
    if (loud) {
      pressure(b, ms);
      // A second, softer ventricular beat follows each existing low thump.
      const beats = [487, 712, 1045];
      while (state.beat < beats.length && ms >= beats[state.beat]) {
        const delay = ms - beats[state.beat++];
        if (delay < 98 && tone && !b.pausedAt) tone({frequency:90,endFrequency:43,attack:.014,duration:.16,volume:.085});
      }
    }
    if (!state.form || state.revealed) return;
    const progress = !level || reduced ? 1 : !started ? 0 : ease(250, level === 1 ? 660 : 1370, ms);
    if (progress === 1) {
      state.revealed = true;
      if (started) el.ownerDocument.getElementById('fishName').textContent = b.f.name;
      if (started && full && tone && !b.pausedAt && ms < 1540) {
        tone({frequency:830,endFrequency:1046,volume:.036,duration:.25});
        tone({frequency:1245,volume:.024,duration:.26,start:.085});
      }
    } else {
      const shimmer = full ? Math.sin(progress * Math.PI) : 0;
      const intensity = (.72 + .28 * progress + .29 * shimmer) * (b.sharkShot?.light ?? 1);
      el.style.setProperty('--fish-light', (light * intensity).toFixed(2));
      el.style.setProperty('--fish-color', (color * (.15 + .85 * progress + .24 * shimmer)).toFixed(2));
    }
  }
  return Object.freeze({resolve, classify, surface, name, hook, frame, music, ambience, resume, end});
});
