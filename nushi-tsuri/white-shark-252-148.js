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

  // The native turn strip is 448 x 224. Work outwards from the snout,
  // keeping the upper lip under the hook (224, 157) throughout the bite.
  function ramp(c, x0, y0, x1, y1, ...colors) {
    const gradient=c.createLinearGradient(x0,y0,x1,y1);
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
    return gradient;
  }
  function patch(c, color, ...xy) {
    c.fillStyle=color;
    c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.closePath();c.fill();
  }
  function drawLordHead(c,gape) {
    c.save();c.translate(224,0);
    // Recess the eyes under ridges of blue-black skin; carry the broken
    // tide markings into the brows instead of running them through the eyes.
    const dome=ramp(c,0,106,0,152,'#07214200','#0f3558cf','#091a33','#061126');
    patch(c,dome, -38,108,38,108,47,125,51,143,46,156,-46,156,-51,143,-47,125);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const cheek=ramp(c,22,151,52,136,'#1f5d71','#0b2c44','#06182d','#020a19');
      patch(c,cheek, 23,130,45,121,51,128,54,138,53,151,49,162,39,172,28,163,16,154);
      patch(c,'#010512', 18,145,30,133,45,126,52,129,47,142,39,146,33,145,27,149);
      patch(c,'#26607a', 48,142,52,137,49,148,44,150,36,150);
      patch(c,'#102d48', 34,146,42,144,49,140,43,147,33,153,27,151);
      patch(c,'#071429', 48,146,44,152,36,155,40,150);
      // The ember iris is lit below the overhang, with a narrow pupil.
      patch(c,'#720d1d', 24,143,33,135,47,129,45,137,42,141,35,143);
      patch(c,'#ff3816', 27,142,36,135,46,131,43,138,39,141,34,142);
      patch(c,'#ffae24', 30,141,38,135,44,133,41,138,37,140);
      patch(c,'#ffe679', 33,140,39,135,41,135,38,139);
      patch(c,'#230718', 35,134,39,134,38,138,36,141,35.3,138);
      patch(c,'#fffdd4', 39,135,42,134,40,136,39,136);
      patch(c,'#030b18', 20,141,40,128,50,128,37,136,26,142);
      const brow=ramp(c,33,123,39,136,'#1e5271','#193e5d','#08162c');
      patch(c,brow, 4,134,28,124,43,118,50,127,39,130,21,142);
      patch(c,'#2f7791', 15,135,32,124,44,121,34,125,24,131);
      patch(c,'#55c8da', 30,126,35,123,43,122,36,124);
      patch(c,'#102b45', 22,132,27,123,39,117,32,123);
      patch(c,'#3b91a7', 20,105,23,106,28,117,24,115,26,121,18,127,22,118);
      patch(c,'#62e2e4', 20,104,22,105,25,113,23,111,23,115);
      patch(c,'#81e7e9', 46,123,50,128,52,136,49,130);
      c.restore();
    }
    // Broad foreshortened snout; the nostrils sit above the pale lip.
    const nose=ramp(c,0,122,0,156,'#193e5d00','#306784','#163656','#051426');
    patch(c,nose, -28,129,-9,124,9,124,28,129,20,137,33,149,30,154,0,157,-30,154,-33,149,-20,137);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      patch(c,'#5089a3', 1,135,7,134,13,135,6,135);
      patch(c,'#246281', 2,141,9,139,16,136,12,140);
      patch(c,'#133550', 4,145,16,136,28,146,20,143);
      patch(c,'#357890', 15,133,26,145,21,141);
      patch(c,'#030819', 13,150,19,146,26,146,30,151,22,149,17,151);
      patch(c,'#4c909f', 13,149,19,145,25,145,19,146);
      patch(c,'#193b57', 6,149,12,144,17,143,12,145);
      patch(c,'#28455e', 32,146,38,144,46,140,40,144);
      patch(c,'#1a435c', 4,152,11,150,13,151,9,151);
      c.restore();
    }
    c.restore();
    drawLordJaw(c,gape);
    // The cheek creases belong to the fixed face, above the jaw hinge.
    for(const side of [-1,1]){
      c.save();c.translate(224,0);c.scale(side,1);
      patch(c,'#10324c', 23,153,35,155,48,151,41,156,35,161,30,156);
      patch(c,'#6aabb9', 39,158,50,151,44,162,41,164);
      c.restore();
    }
  }

  function drawLordJaw(c,gape) {
    const g=Math.max(0,Math.min(1,gape));
    const chin=190+25*g, hinge=167+5*g;
    c.save();c.translate(224,0);
    // The corners remain tucked into the cheeks as the mandible drops.
    const shell=ramp(c,0,156,0,chin,'#244b63','#10415b','#619db0','#06203c');
    function outline(color, inset){
      const y=chin-inset;
      patch(c,color, -50+inset,155,50-inset,155,46-inset,172,
        41-inset,y-17,35-inset,y-11,25,y-5,13,y-1,0,y,-13,y-1,
        -25,y-5,-35+inset,y-11,-41+inset,y-17,-46+inset,172);
    }
    outline('#010a1c',0);outline(shell,2);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const lip=ramp(c,0,155,49,165,'#809daa','#bed4cc','#6495a0','#20516b');
      patch(c,lip, 0,153,16,153,28,156,36,154,48,153,40,171,31,166,0,159);
      patch(c,'#102842', 44,164,48,160,45,173,38,chin-19,30,chin-14);
      patch(c,'#0b2c45', 2,chin-3,20,chin-6,35,chin-15,27,chin-7,16,chin-3);
      patch(c,'#94d6d8', 1,chin-7,14,chin-7,24,chin-10,14,chin-5);
      c.restore();
    }
    // Rows run from the midline to the hinge. The throat, gums and
    // enamel use the same vertices even between the closed and open poses.
    const upper=[[0,157],[9,157.5],[17,159],[25,161],[32,163],[38,164],[42,165]];
    const lower=[[0,chin-10],[7,chin-10.5],[14,chin-11],[21,chin-13],
      [27,chin-16],[32,174+20*g],[36,172+14*g],[39,170+8*g],[42,hinge]];
    const throat=ramp(c,0,157,0,chin-10,'#2f0818','#08030f','#020310','#14041a','#520e24');
    const half=upper.concat(lower.slice().reverse());
    c.fillStyle=throat;c.beginPath();
    for(const [x,y] of half)c.lineTo(x,y);
    for(let i=half.length-2;i>0;i--)c.lineTo(-half[i][0],half[i][1]);
    c.fill();
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      patch(c,'#3a0b1e', 0,chin-16,17,chin-19,23,chin-21,16,chin-16,0,chin-14);
      patch(c,'#37071d', 26,hinge-4,38,hinge,28,hinge+4,33,hinge);
      for(const top of [false,true]){
        const edge=top?upper:lower, signY=top?1:-1;
        const lengths=top?[10,14,11,12,9,6]:[8,11,8,10,9,7,6,4];
        for(let i=edge.length-2;i>=0;i--){
          const [x,y]=edge[i], [r,v]=edge[i+1];
          const width=r-x, center=x+width*.5;
          const root=(y+v)*.5;
          const inner=top ? i*.65 : i*i*g*.16;
          const tip=center-1-inner;
          const end=root+signY*lengths[i]*(.48+.52*g);
          // Recessed second row, red gum line, then a faceted blade.
          patch(c,'#640f2c', x,y-signY*1.45,r,v-signY*1.45,r,v+signY*2,x,y+signY*2);
          patch(c,'#8e354b', center,root,r+1,v,tip+width*.6,end-signY*2.4);
          patch(c,top?'#e3ccae':'#9fbac4', x+.34,y,r-.34,v,tip,end);
          patch(c,top?'#805563':'#406183', center+.48,root,r-.34,v,tip,end);
          patch(c,top?'#fff4d4':'#d1e7dd', x+.5,y,center,root+signY,tip,end);
        }
      }
      c.restore();
    }
    c.restore();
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
        (81+25*shot.gape)*pixelH*pose.displayScale;
      pose.offsetY-=Math.max(0,bottom-floor+9)*shot.focus;
    }else{
      const hud=scene.querySelector('#battleUi');
      const left=hud.offsetLeft+hud.offsetWidth+4;
      const right=scene.querySelector('.battle-actions').offsetLeft-4;
      if(right<=left)return;
      const span=110*pixelW; // 108-pixel brow and a little roll.
      pose.displayScale=Math.min(pose.displayScale,(right-left)/span);
      const radius=pose.displayScale*span/2;
      const center=x*.01*scene.clientWidth+pose.offsetX;
      const target=Math.max(left+radius,Math.min(right-radius,center));
      pose.offsetX+=(target-center)*shot.focus;
    }
  }

  // Head-on turn cell only, in the same 448 x 224 space as fightLip.
  // The hook stays at the upper lip (224,157). Hinge, lower jaw and the
  // roots of both tooth rows follow the same expanding mouth contour.
  function drawJaws(ctx,gape,boss){
    if(boss)return drawLordJaw(ctx,gape);
    if(!(gape>0))return;
    const hinge=171+7*gape,chin=180+28*gape,rx=37+3*gape;
    ctx.save();ctx.translate(223.5,hinge);ctx.globalAlpha=ease(0,.3,gape);
    function mouth(w,top,bottom,color){
      ctx.fillStyle=color;ctx.beginPath();
      ctx.ellipse(0,0,w,hinge-top,0,Math.PI,Math.PI*2);
      ctx.ellipse(0,0,w,bottom-hinge,0,0,Math.PI);ctx.fill();
    }
    const bone=ctx.createLinearGradient(0,0,0,chin+10-hinge);
    bone.addColorStop(0,'#baa79f');
    bone.addColorStop(.55,'#fff6df');
    bone.addColorStop(1,'#526375');
    mouth(rx+2,155,chin+10,'#38414a');
    mouth(rx+1,154.5,chin+8,bone);
    mouth(rx,156,chin+3,'#994452');
    mouth(rx-1,157,chin,'#340c20');
    const throat=ctx.createRadialGradient(0,1,5,0,0,rx);
    throat.addColorStop(0,'#01030a');throat.addColorStop(.65,'#130511');
    throat.addColorStop(1,'#652837');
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
      ctx.fillStyle=boss?'#ff726440':'#8bb5d624';
      ctx.beginPath();ctx.moveTo(x,-148);ctx.lineTo(x+19,-148);
      ctx.lineTo(.55*x+38,145);ctx.lineTo(.55*x-13,145);ctx.fill();
    }
    if(boss){
      ctx.scale(1,.56);
      for(let j=0;j<8;j++){
        ctx.lineWidth=2+j%3;
        ctx.strokeStyle=j%2?'#ff553c91':'#1e0011';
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
      shot.light*=.53+.59*ease(640,970,ms)-.12*ease(1160,1600,ms);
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
  return Object.freeze({id,begin,tick,frame,pressure,end,drawJaws,drawLordHead,frameLord});
});
