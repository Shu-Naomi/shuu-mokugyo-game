// The camera follows the hooked fish. Neither the simulation position nor
// the tension and reel windows advance on this presentation clock.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShuWhiteShark = api;
})(globalThis, function () {
  'use strict';
  const id = 'hoojirozame';
  const mix = (a,b,t) => a+(b-a)*t;
  function ease(a,b,t) {
    const u = Math.max(0, Math.min(1, (t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  // The first 360ms of bait fishing are seen through the diving transition.
  // A lure strike already has a fish on screen, so start on its actual course.
  function approach(ms, course, lure) {
    const enter = lure ? ease(0,520,ms) : 1;
    const rush = ease(718,1010,ms);
    const leave = ease(1180,1790,ms);
    const focus = enter*(1-leave);
    return {
      focus, rush,
      heading: mix(course, 3, enter*(1-ease(1100,1780,ms))),
      light: mix(1, .085+ease(748,1000,ms)*1.22, focus),
      // Rise out of the blue and bank away from the lens.
      x: .598-.042*rush, y: .54-.118*rush,
      roll: -4+6*rush,
    };
  }

  // Small silver fish part above the trench. Fixed lane parameters keep
  // presentation independent of the RNG used for bites and fight choices.
  function scatter(canvas, ms, boss) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (ms >= 1780) return;
    ctx.save();
    ctx.scale(canvas.width/640,canvas.height/320);
    // Receding light shafts above the trench. The lord drags the shoal
    // into a spiral instead of only scattering it with the initial rush.
    const depth=1-ease(1090,1770,ms);
    ctx.save();ctx.translate(357,141);ctx.globalAlpha=depth;
    for(let i=-3;i<=3;i++){
      const x=i*64+9*Math.sin(i+ms*.002);
      ctx.fillStyle=boss?'#208d9840':'#8bb5d624';
      ctx.beginPath();ctx.moveTo(x,-148);ctx.lineTo(x+19,-148);
      ctx.lineTo(.55*x+38,145);ctx.lineTo(.55*x-13,145);ctx.fill();
    }
    if(boss){
      ctx.scale(1,.56);
      for(let j=0;j<8;j++){
        ctx.lineWidth=2+j%3;
        ctx.strokeStyle=j%2?'#3dcfca80':'#010610';
        ctx.beginPath();
        for(let i=0;i<92;i++){
          const a=ms*.003+j*.785+i*.038,r=47+i*3.8;
          ctx.lineTo(Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r));
        }
        ctx.stroke();
      }
    }
    ctx.restore();
    for (let i=0;i<23;i++) {
      const dir = i%2 ? 1 : -1;
      const drift = i*17.83;
      const turn = ease(415+(i*53)%210,1370+(i*89)%400,ms);
      const x = Math.round(370+dir*(15+i*4.8+turn*415));
      const y = Math.round(129+31*Math.sin(drift)-turn*(20+110*Math.cos(i*9)));
      if (x < -18 || x > 658) continue;
      ctx.save();
      ctx.translate(x,y);
      const size = .54+(i%4)*.22;
      ctx.scale(dir*size,size);
      ctx.rotate(-turn*.34*Math.cos(i*9));
      ctx.globalAlpha = (.45+.3*Math.sin(drift+ms*.006))*(1-turn*.6);
      ctx.fillStyle = '#05202e';
      ctx.fillRect(-5,-1,10,3);
      ctx.fillRect(-3,-2,6,1);
      ctx.fillRect(-8,-2,2,4);
      ctx.fillStyle = '#72aeaf';
      ctx.fillRect(-6,0,9,1);
      ctx.fillRect(3,-1,2,1);
      ctx.fillRect(-8, Math.sin(ms*.022+i)>0 ? -1 : 1,3,1);
      ctx.restore();
    }
    // A short radial spray of backlit plankton, behind the fin tips.
    const wake = ease(790,1720,ms);
    if (wake>0 && wake<1) {
      ctx.fillStyle='#acfaff';
      for (let i=0;i<60;i++) {
        const angle=i*2.4, radius=19+(i*73)%61+wake*(92+i*2.7);
        ctx.globalAlpha=Math.sin(wake*Math.PI)*(.13+(i%5)*.1);
        ctx.fillRect(Math.round(357+radius*Math.cos(angle)),
          Math.round(141+radius*.72*Math.sin(angle)-wake*32),1+i%3,1);
      }
    }
    ctx.restore();
  }

  // Trigger only cues crossed recently, never a burst of missed sounds when
  // returning from the background. All use the existing sound effects bus.
  const beats = [[380, 116, .115], [595, 98, .085], [922, 154, .19]];
  function tick(state, now, course, reduced, tone) {
    const ms=Math.max(0,now-state.start);
    if (state.done) return null;
    if (reduced || ms>=1790) {
      state.done=true;
      state.canvas.hidden=true;
      return null;
    }
    while (state.beat<beats.length && ms>=beats[state.beat][0]) {
      const [at,frequency,volume] = beats[state.beat++];
      if (ms-at>160 || !tone) continue;
      tone({frequency,endFrequency:48,volume,duration:.34,attack:.035});
      tone({frequency:frequency*1.97,endFrequency:101,volume:volume*.38,duration:.23,attack:.028});
    }
    scatter(state.canvas,ms,state.boss);
    const shot=approach(ms,course,state.lure);
    if(state.boss){
      shot.light*=.53+.86*ease(640,970,ms)-.39*ease(1160,1600,ms);
      shot.y+=.18*(1-ease(420,930,ms));
      shot.roll+=8*Math.sin(ms*.005)*shot.focus;
    }
    return shot;
  }

  // Use this transform for *both* the visible fish and its line attachment.
  // Return to the moving simulation smoothly without touching combat bounds.
  function frame(pose, shot, fish, scene, x, y) {
    const w=scene.clientWidth, h=scene.clientHeight;
    const scale = Math.min(w*.87/Math.max(1,fish.offsetWidth),
      h*.972/Math.max(1,fish.offsetHeight));
    const zoom = mix(.48*pose.displayScale, scale, shot.rush);
    pose.displayScale=mix(pose.displayScale,zoom,shot.focus);
    pose.offsetX=mix(pose.offsetX,(shot.x-x/100)*w,shot.focus);
    pose.offsetY=mix(pose.offsetY,(shot.y-y/100)*h,shot.focus);
    pose.rotation=mix(pose.rotation,shot.roll,shot.focus);
    pose.displayFacing=1;
  }

  // Let light drain away before the lunge. The two slower pulses that
  // follow use the same pause-aware timebase as the approach and line.
  function pressure(state,scene,now,reduced,tone){
    if(!scene.style)return;
    const ms=Math.max(0,now-state.start);
    const pulse=(at,span)=>Math.max(0,1-Math.abs((ms-at)/span))**2;
    const recoil=pulse(1040,435);
    const echo=pulse(2280,620)+.72*pulse(3590,780);
    const dark=.35+.47*(1-ease(615,1070,ms))+.13*Math.sin(ms*.0019)+.2*echo;
    const strength=reduced?0:Math.min(1,dark);
    const rim=reduced?0:recoil*.85+echo*.43;
    const key=Math.round(strength*32)+':'+Math.round(rim*32);
    if(state.shade!==key){
      state.shade=key;
      scene.style.setProperty('--shark-black',strength.toFixed(3));
      scene.style.setProperty('--shark-rim',rim.toFixed(3));
    }
    // Skip missed beats when muted or resuming after a long frame.
    const echoes=state.boss?[1360,1560,1900,2080,2430,2580,3360,3590]:[2120,2310,3360,3590];
    // Cross each cue once, with no scheduled sounds after the fight is over.
    const motif=state.boss?abyss:undertone;
    while(state.note<motif.length && ms>=motif[state.note][0]){
      const [at,frequency,endFrequency,duration,volume]=motif[state.note++];
      if(reduced||!tone||ms-at>170)continue;
      tone({frequency,endFrequency,duration,volume,attack:.06,type:'triangle'});
    }
    while(state.echo<echoes.length && ms>=echoes[state.echo]){
      const at=echoes[state.echo++];
      if(reduced||!tone||ms-at>130)continue;
      const first=state.echo%2;
      tone({frequency:first?128:98,endFrequency:43,volume:(first?.1:.067)*(state.echo>2?.68:1),duration:first?.32:.24,attack:.026});
    }
  }

  const undertone=[[40,196,73,.8,.085],[736,247,55,.54,.11],[1610,117,82,.73,.075]];
  const abyss=[[40,138,43,1.05,.14],[258,146,52,.84,.09],[720,220,41,.74,.13],
    [929,277,63,.51,.08],[1410,82,48,.92,.11],[2150,109,54,.8,.08],[2980,79,43,.81,.07]];
  function begin(scene, canvas, now, lure, boss=false) {
    if(boss)scene.classList.add('abyss-fight');
    scene.classList.add('white-shark-fight');
    canvas.hidden=false;
    return {start:now,lure,canvas,boss,note:0,echo:0,beat:0,done:false};
  }
  function end(scene, state) {
    if (!state) return;
    scene.classList.remove('white-shark-fight');
    scene.classList.remove('abyss-fight');
    scene.style?.removeProperty('--shark-black');
    scene.style?.removeProperty('--shark-rim');
    state.canvas.hidden=true;
    state.done=true;
  }
  return Object.freeze({id,begin,tick,frame,pressure,end});
});
