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
    const rush = ease(415,1030,ms)**2;
    const closeUp = ease(1010,1115,ms)*(1-ease(1120,1330,ms));
    const gape = ease(635,1030,ms)*(1-ease(1115,1280,ms));
    const leave = ease(1180,1790,ms);
    const focus = enter*(1-leave);
    return {
      focus, rush, closeUp, gape,
      heading: mix(course, 3, enter*(1-ease(1280,1660,ms))),
      light: mix(1, .105+ease(510,1000,ms)*1.20, focus),
      // Rise out of the blue and bank away from the lens.
      x: .598-.038*rush, y: .49-.102*rush-.098*closeUp,
      roll: -4+6*rush,
    };
  }

  // The 448 x 224 turn strip carries the swimming body and hook. At two
  // pixels per unit the projected upper lip is still exactly (224,157).
  const lordAtlas='assets/kurouzu-strike-252-148.webp';
  function lordMix(frame){
    return 1-ease(.005,.195,Math.abs(frame-3));
  }
  function drawLordHead(ctx,gape,sheet,opacity=1,dx=0,dy=0){
    const frame=Math.round(19*Math.max(0,Math.min(1,gape)));
    ctx.save();
    ctx.globalAlpha=opacity;
    ctx.translate(160+dx,92+dy);
    ctx.drawImage(sheet,0,0,256,112,0,0,128,56);
    ctx.drawImage(sheet,(frame%5)*256,112+Math.floor(frame/5)*144,256,144,0,56,128,72);
    ctx.restore();
  }

  // Frame the face inside the actual HUD gap. Move the shared pose, so the
  // line follows the same transform as the fish even at peak magnification.
  function frameLord(pose,shot,fish,scene,x,y,rod){
    if(!shot.focus || !shot.rush)return;
    const pixelH=fish.offsetHeight*Math.abs(pose.squash)/224;
    const pixelW=fish.offsetWidth*Math.abs(pose.stretch)/448;
    if(!(pixelH>0 && pixelW>0))return;
    if(rod){
      const floor=scene.querySelector('#rodCard')?.offsetTop;
      if(!floor)return; // The first paint can precede the controls.
      // The crown starts at y=95. Allow 128 pixels for the head and roll.
      pose.displayScale=Math.min(pose.displayScale,(floor-15)/(128*pixelH));
      const bottom=y*.01*scene.clientHeight+pose.offsetY+
        (79+29*shot.gape)*pixelH*pose.displayScale;
      pose.offsetY-=Math.max(0,bottom-floor+9)*shot.focus;
    }else{
      const hud=scene.querySelector('#battleUi');
      const left=hud.offsetLeft+hud.offsetWidth+4;
      const right=scene.querySelector('.battle-actions').offsetLeft-4;
      if(right<=left)return;
      const span=114*pixelW; // 110-pixel brow and a little roll.
      pose.displayScale=Math.min(pose.displayScale,(right-left)/span);
      const radius=pose.displayScale*span/2;
      const center=x*.01*scene.clientWidth+pose.offsetX;
      const target=Math.max(left+radius,Math.min(right-radius,center));
      pose.offsetX+=(target-center)*shot.focus;
    }
  }

  // Great white and fallback during a delayed or failed atlas load.
  // The hook stays at the upper lip (224,157). Hinge, lower jaw and the
  // roots of both tooth rows follow the same expanding mouth contour.
  function drawJaws(ctx,gape,boss){
    if(!(gape>0))return;
    const hinge=171+7*gape,chin=180+28*gape,rx=37+3*gape;
    ctx.save();ctx.translate(223.5,hinge);ctx.globalAlpha=ease(0,.3,gape);
    function mouth(w,top,bottom,color){
      ctx.fillStyle=color;ctx.beginPath();
      ctx.ellipse(0,0,w,hinge-top,0,Math.PI,Math.PI*2);
      ctx.ellipse(0,0,w,bottom-hinge,0,0,Math.PI);ctx.fill();
    }
    const bone=ctx.createLinearGradient(0,0,0,chin+10-hinge);
    bone.addColorStop(0,boss?'#38798e':'#baa79f');
    bone.addColorStop(.55,boss?'#9ee8ef':'#fff6df');
    bone.addColorStop(1,boss?'#042338':'#526375');
    mouth(rx+2,155,chin+10,boss?'#03131d':'#38414a');
    mouth(rx+1,154.5,chin+8,bone);
    mouth(rx,156,chin+3,boss?'#77253f':'#994452');
    mouth(rx-1,157,chin,'#340c20');
    const throat=ctx.createRadialGradient(0,1,5,0,0,rx);
    throat.addColorStop(0,'#01030a');throat.addColorStop(.65,'#130511');
    throat.addColorStop(1,boss?'#8d1230':'#652837');
    mouth(rx-2,159,chin-2,throat);
    // The teeth shorten and angle inwards near the jaw hinges.
    for(const side of [-1,1]){
      const h=side<0?hinge-157:chin-hinge;
      for(const back of [true,false]){
        const count=back?18:15,step=2.92/count;
        for(let i=0;i<count;i++){
          const angle=(i-(count-1)/2)*step;
          const root=a=>[(rx-(back?4:1))*Math.sin(a),side*(h-(back?3:0))*Math.cos(a)];
          const [x,y]=root(angle),tip=[x*.91,y-side*(2+(side<0?8:6)*gape*Math.cos(angle))];
          const left=root(angle-step*.47),right=root(angle+step*.47);
          ctx.fillStyle=back?'#ae7777':'#fff8de';
          ctx.beginPath();ctx.moveTo(...left);ctx.lineTo(...right);ctx.lineTo(...tip);ctx.fill();
          if(!back){
            ctx.fillStyle='#b5a6a3';ctx.beginPath();ctx.moveTo(x+1,y);
            ctx.lineTo(...right);ctx.lineTo(...tip);ctx.fill();
          }
        }
      }
    }
    ctx.restore();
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
      ctx.fillStyle=boss?'#7ccde41d':'#8bb5d624';
      ctx.beginPath();ctx.moveTo(x,-148);ctx.lineTo(x+19,-148);
      ctx.lineTo(.55*x+38,145);ctx.lineTo(.55*x-13,145);ctx.fill();
    }
    if(boss){
      // Silt streaks expand toward the viewer at the instant of impact.
      const surge=ease(820,1120,ms);
      const spray=surge*(1-ease(1120,1370,ms));
      ctx.strokeStyle='#b8f6ff';
      for(let i=0;i<67;i++){
        const angle=2.4*i+.00055*ms;
        const r=(51+i*37%134)*(.46+surge*1.16);
        const dx=Math.cos(angle),dy=Math.sin(angle)*.78;
        const near=r+(i%8+1)*1.6*spray;
        ctx.globalAlpha=spray*(.06+i%5*.065);
        ctx.lineWidth=.4+(i%3)*.36;
        ctx.beginPath();ctx.moveTo(r*dx,r*dy);ctx.lineTo(near*dx,near*dy);
        ctx.stroke();
      }
      ctx.globalAlpha=depth;
      ctx.scale(1,.56);
      for(let j=0;j<8;j++){
        ctx.lineWidth=1+j%3;
        ctx.strokeStyle=j%2?'#d94c4152':'#07061590';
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
      ctx.fillStyle=boss?'#ffbf93':'#acfaff';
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
      shot.light*=.53+.38*ease(640,970,ms)+.09*ease(1160,1600,ms);
      // On the recoil the head passes under the overhang. Let the body
      // turn in silhouette, then pick up the surface light on its flank.
      shot.light*=1-.88*ease(1165,1310,ms)*(1-ease(1390,1625,ms));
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
    const zoom = mix(.23*pose.displayScale, scale*(1+.48*shot.closeUp), shot.rush);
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
    const shadow=state.boss ? .44*ease(1165,1310,ms)*(1-ease(1390,1625,ms)) : 0;
    const strength=reduced?0:Math.min(1,dark+shadow);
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

  const undertone=[[40,196,73,.8,.085],[736,247,55,.54,.11],[1090,370,68,.18,.105],[1610,117,82,.73,.075]];
  const abyss=[[40,138,43,1.05,.14],[258,146,52,.84,.09],[720,220,41,.74,.13],
    [929,277,63,.51,.08],[1090,392,46,.24,.135],[1130,98,32,.67,.115],[1410,82,48,.92,.11],[2150,109,54,.8,.08],[2980,79,43,.81,.07]];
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
  return Object.freeze({id,begin,tick,frame,pressure,end,drawJaws,drawLordHead,frameLord,lordAtlas,lordMix});
});
