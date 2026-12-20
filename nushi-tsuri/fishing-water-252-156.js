/* Two small, independent pixel layers. The game owns the time of a bite,
 * fish motion, weather and catch RNG. These painters only observe them. */
(function(root) {
  'use strict';
  const TAU=Math.PI*2, clamp=v=>Math.min(1,Math.max(0,v));
  function hash(n){
    n=Math.imul(n+0x9e3779b9,0x45d9f3b);
    n=Math.imul(n^(n>>>16),0x45d9f3b);
    return ((n^(n>>>16))>>>0)/4294967296;
  }

  // Inner boundaries on the uncropped paintings, in percent. The broad
  // colour classifier alone mistakes blue mountains and white rocks for water.
  // A separate colour test below rejects small islands and reed clusters.
  const pond=[[19,49],[50,40],[79,46],[91,60],[74,73],[50,81],[18,69]];
  const marsh=[[15,55],[39,51],[58,42],[90,46],[83,60],[68,65],[52,74],[24,67]];
  const shapes={
    lake:[[2,45],[30,38],[56,37],[65,41],[74,38],[98,44],[97,65],[80,71],[72,90],[12,77],[3,68]],
    pond:[[4,51],[19,40],[48,34],[80,39],[97,51],[95,63],[71,79],[35,78],[6,62]],
    river:[[15,56],[43,40],[55,37],[58,44],[76,51],[99,63],[85,86],[50,75],[24,66]],
    harbor:[[3,44],[29,39],[50,41],[72,39],[76,53],[87,52],[99,62],[99,100],[1,100]],
    beach:[[1,34],[43,24],[68,26],[91,40],[99,42],[99,62],[70,67],[43,72],[4,66]],
    'coast-sand':[[2,34],[32,26],[72,26],[93,37],[98,58],[70,71],[28,71],[1,62]],
    'coast-reef':[[3,32],[21,18],[87,18],[99,34],[96,64],[78,73],[51,71],[14,68],[1,49]],
    'offshore-east':[[1,58],[9,39],[20,28],[45,22],[69,24],[99,27],[99,68],[89,78],[47,81],[11,76]],
    'offshore-west':[[5,34],[35,24],[93,24],[98,38],[92,58],[79,76],[61,80],[24,76],[10,60]],
    'offshore-cove':[[8,47],[23,27],[85,28],[94,49],[93,71],[62,82],[22,78],[6,64]],
    'stream-bridge-upstream':[[18,68],[49,46],[69,43],[85,55],[82,70]],
    'stream-bridge-downstream':[[18,72],[28,43],[55,42],[78,54],[91,72]],
    'marsh-bridge-north':[[6,40],[29,22],[51,24],[78,44],[91,22],[96,37],[93,64],[77,61],[75,42],[56,41],[55,59],[43,60],[41,42],[22,42],[21,64],[7,63]],
    'marsh-bridge-south':[[27,65],[39,64],[45,56],[54,55],[58,62],[72,64],[75,73],[61,81],[40,79],[27,82]],
    'mountain-stream':[[21,64],[49,52],[71,46],[80,58],[90,67],[83,78],[63,84],[41,76]],
    'mountain-pond':pond,'mountain-highPond':[[14,31],[81,28],[99,34],[97,62],[69,79],[23,81],[16,65]],'mountain-wetPond':[[25,42],[54,27],[81,35],[77,59],[62,84],[45,82],[32,61]],
    'mountain-marsh':marsh,'mountain-highMarsh':[[21,28],[82,30],[92,42],[78,60],[68,80],[26,78],[16,58]],'mountain-wetMarsh':[[14,32],[70,29],[93,39],[72,56],[56,82],[35,70]],
    'mountain-wetCreek':[[13,43],[57,28],[75,38],[91,48],[74,73],[43,76],[16,64]],
    'mountain-underground':[[5,40],[43,33],[96,40],[87,64],[60,83],[37,77],[18,61]],
    'mountain-canalCurrent':[[5,25],[97,24],[91,47],[97,63],[84,81],[9,81],[4,72]],
    'mountain-canalBackwater':[[13,26],[93,26],[86,69],[77,81],[19,81],[13,65]]
  };

  // Refract the painted crest itself. Adjacent pixels share an oscillating
  // displacement field, with the next row delayed as the wave comes ashore.
  // Work in art space, cache only wet pixels and never read the viewport.
  function breakers(canvas,source,kind,env){
    const sea=/coast|offshore|beach|harbor/.test(kind);
    const river=/river|wetCreek|canalCurrent/.test(kind);
    const w=canvas.width=Math.min(sea?960:800,source.width);
    const h=canvas.height=Math.round(w*source.height/source.width);
    canvas.style.objectFit='cover';
    canvas.style.objectPosition=kind==='harbor'?'center 20%':'center var(--cast-align, 100%)';
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(source,0,0,w,h);
    const src=ctx.getImageData(0,0,w,h).data;
    ctx.clearRect(0,0,w,h);
    ctx.beginPath();
    for(const [x,y] of shapes[kind])ctx.lineTo(x*w/100,y*h/100);
    ctx.closePath();ctx.fill();
    const frame=ctx.getImageData(0,0,w,h),out=frame.data;
    const wet=new Uint8Array(w*h),phase=new Uint8Array(w*h),gain=new Uint8Array(w*h);
    const night=env.period==='night',warm=/dawn|evening/.test(env.period);
    const indices=[];
    for(let i=0,k=0;i<wet.length;i++,k+=4){
      if(out[k+3]<200)continue;
      const r=src[k],g=src[k+1],b=src[k+2];
      const froth=r>105&&g>=r-6&&b>=r-5&&b>130;
      if(!(b>r*1.09 && b>g*.73 && g>r*.92 || froth || warm && r>g && g>b && g>r*.63))continue;
      wet[i]=1;
      const x=i%w,y=Math.floor(i/w);
      // Break up long bands of light on the river. Short crossed ripples
      // curve around the near rock bar rather than marching across the banks.
      const front=sea ? y*.108+x*.018 : river ?
        y*.43+.04*x*Math.tanh((y/h-.515)*13)+
          .94*Math.sin(x*.083-y*.23)+.45*Math.cos(x*.113+y*.47) :
        y*.25+x*.025+.43*Math.sin(.074*x-.28*y);
      phase[i]=Math.floor(40.74*(front+.74*Math.sin(.047*x+.022*y)+.28*Math.cos(.09*x-.18*y)))&255;
      gain[i]=Math.min(255,(sea?80:44)+Math.max(g,b)*(night?1.4:.81));
      indices.push(i);
    }
    out.fill(0);
    const cells=new Uint32Array(indices);
    const dx=new Int8Array(256),dy=new Int8Array(256),light=new Float32Array(256);
    const amount=sea?3.6:river?3.35:1.85;
    const speed=sea?3.45:river?4.35:2.34;
    const strength=night?.52:env.weather==='rain'?.94:1;
    return time=>{
      for(let j=0;j<256;j++){
        const a=j*TAU/256-speed*time,b=Math.sin(a+.38*Math.cos(1.7*time));
        dx[j]=Math.round(amount*(river?1.4:.82)*Math.cos(a+time*.49));
        dy[j]=Math.round(amount*b);
        light[j]=strength*((sea?52:river?32:27)*Math.max(0,b)**5-9*Math.cos(a));
      }
      for(let n=0;n<cells.length;n++){
        const i=cells[n],j=phase[i],k=i*4;
        const p=i+dx[j]+w*dy[j];
        const q=(wet[p]&&Math.abs(i%w-p%w)<7?p:i)*4;
        const l=light[j]*gain[i]/255;
        out[k]=src[q]+.78*l;out[k+1]=src[q+1]+l;out[k+2]=src[q+2]+l;
        out[k+3]=gain[i];
      }
      ctx.putImageData(frame,0,0);
    };
  }

  function surface(canvas,source,kind,env,view,polygonOnly=false) {
    const w=512,h=Math.round(w*source.height/source.width),shape=shapes[kind];
    if(!shape)return null;
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d'),port=kind==='harbor';
    canvas.style.objectFit='cover';
    canvas.style.objectPosition=polygonOnly?(source.style.backgroundPosition||'center'):
      port?'center 20%':'center var(--cast-align, 100%)';
    const current=/stream|river|wetCreek|canalCurrent/.test(kind);
    const sea=/harbor|coast|offshore|beach/.test(kind),cave=kind==='mountain-underground';
    const quiet=cave||/marsh|Marsh|Backwater/.test(kind);
    const warm=env.period==='evening'||env.period==='dawn';
    const rain=env.weather==='rain'&&!cave;
    const strength=(env.period==='night'||cave ? .61 : 1)*(rain ? .9 : 1);
    const sky=warm&&!cave?'#ffdda0':cave?'#80dbff':'#dbffff';
    // Read the small graded image once on a scratch canvas. Discard it
    // after finding safe crest positions; the HD background stays intact.
    const sample=canvas.ownerDocument.createElement('canvas');sample.width=w;sample.height=h;
    const g=sample.getContext('2d',{willReadFrequently:true});
    let pixels;
    if(!polygonOnly)try {
      g.drawImage(source,0,0,w,h);
      pixels=g.getImageData(0,0,w,h).data;
    }catch(error){
      // Browsers can protect the background's pixels on local installs.
      // Reset the tainted sample and retain just the traced water polygon.
      if(error.name!=='SecurityError')throw error;
      sample.width=w;
    }
    g.clearRect(0,0,w,h);
    g.beginPath();
    // In a CSS-only fallback the colour test cannot reject individual
    // reeds and rocks, so use only the inner water away from the bank.
    for(const [x,y] of shape)g.lineTo(
      (pixels?x:50+(x-50)*.72)*w/100,(pixels?y:54+(y-54)*.64)*h/100);
    g.closePath();g.fill();
    const mask=g.getImageData(0,0,w,h),alpha=mask.data;
    // Every crest, including the darker underside and secondary glint,
    // is clipped at the same shoreline. This also keeps a break in foam.
    for(let i=3;i<alpha.length;i+=4){
      if(!pixels||!alpha[i])continue;
      const r=pixels[i-3],green=pixels[i-2],blue=pixels[i-1];
      const water=blue>r*1.08&&green>r*.89&&blue>green*.69;
      const sunset=warm&&r>blue&&green>blue*1.02&&green>r*.53;
      if(!water&&!sunset)alpha[i]=0;
    }
    g.putImageData(mask,0,0);
    const crests=[];
    const count=port?310:sea?460:current?670:quiet?420:430;
    for(let i=0;i<count;i++) {
      const x=Math.floor(hash(i*7)*w),y=Math.floor(hash(i*7+1)*h),k=(y*w+x)*4;
      if(!alpha[k+3])continue;
      // Wider, faster foreground waves. Patches of reflected sky keep
      // their local colour and scatter more glints than shaded water.
      const depth=.55+y/h;
      crests.push({x,y,depth,phase:hash(i*7+2),rate:.76+hash(i*7+3)*.55,
        length:(3+hash(i*7+4)*9)*depth,shine:.24+.27*(pixels?.[k+1]??85)/255,
        offset:hash(i*7+5)*TAU});
    }
    const speed=current ? .82 : sea ? .5 : quiet ? .27 : .4;
    const direction=kind.endsWith('downstream')||kind==='mountain-canalCurrent'?-1:1;
    let landed=null,nibble=null,bite=null;
    // Target coordinates live in viewport %, not on the art. Invert the
    // cover transform, including the harbour's different vertical crop.
    function target(){
      const width=view.clientWidth,height=view.clientHeight;
      const scale=Math.max(width/w,height/h);
      const align=parseFloat(view.style.getPropertyValue('--cast-align'))/100;
      const px=parseFloat(view.style.getPropertyValue('--cast-target-x'));
      const py=parseFloat(view.style.getPropertyValue('--cast-target-y'));
      if(!(scale>0&&Number.isFinite(px)&&Number.isFinite(py)))return null;
      const x=(width*px/100-(width-w*scale)*.5)/scale;
      const y=(height*py/100-(height-h*scale)*(port ? .2 : Number.isFinite(align) ? align : 1)+5)/scale;
      return {x,y,scale};
    }
    function raindrops(time,focus){
      // Re-seed each cell on impact, never consuming the game's RNG.
      // The quiet ellipse around the bobber keeps bite cues easy to see.
      for(let row=0;row*28<h;row++)for(let col=0;col*38<w;col++){
        const id=col+row*17, clock=hash(id*59)+time*(.85+.46*hash(id*59+1));
        const age=clock%1;
        if(age>.68)continue;
        const seed=7919*Math.floor(clock)+id*53;
        const x=Math.floor((col+hash(seed))*38), y=Math.floor((row+hash(seed+1))*28);
        if(x>=w||y>=h||!alpha[(y*w+x)*4+3])continue;
        if(focus&&Math.abs(x-focus.x)<58/focus.scale+13&&Math.abs(y-focus.y)<34/focus.scale+6)continue;
        const fade=strength*(1-age/.68)**1.5;
        const r=Math.round(1+(6+7*y/h)*Math.sqrt(age/.68));
        const cx=x+(current?Math.round(direction*age*5):0);
        if(age<.13){
          ctx.globalAlpha=fade*.94;ctx.fillStyle=sky;ctx.fillRect(cx,y-2,1,3);
        }
        for(let i=-r;i<=r;i++){
          const dy=Math.round(Math.sqrt(r*r-i*i)*.32);
          ctx.fillStyle='#0c4156';ctx.globalAlpha=fade*.54;ctx.fillRect(cx+i,y+dy+1,1,1);
          ctx.fillStyle=sky;ctx.globalAlpha=fade*.72;ctx.fillRect(cx+i,y+dy,1,1);
          if(dy){ctx.globalAlpha=fade*.47;ctx.fillRect(cx+i,y-dy,1,1);}
        }
      }
    }
    return (time,battle)=>{
      ctx.clearRect(0,0,w,h);
      for (const p of crests) {
        const cycle=(p.phase+time*speed*p.rate)%1;
        const sway=Math.sin(p.offset+time*speed*3.4);
        const crest=Math.sin(Math.PI*cycle)**2;
        if(crest<.045)continue;
        const flow=cycle-.5;
        // The village river bends toward the viewer. Its far channel
        // crosses left, while the near reach turns around the rock bar.
        const bend=kind==='river'?Math.tanh((p.y/h-.515)*13):direction;
        const x=p.x+Math.round(p.depth*(current?bend*flow*34:sea?flow*13:sway*4));
        const y=p.y+Math.round(p.depth*(current?(kind==='river'?22:direction*13)*flow:sea?flow*11:sway*2));
        const length=Math.max(1,Math.round(p.length*(.32+.68*crest)));
        const left=x-(length>>1);
        const light=p.shine*crest*strength*(.84+.16*sway);
        ctx.globalAlpha=light*.72;ctx.fillStyle='#063752';
        ctx.fillRect(left+1,y+1,length,1);
        ctx.fillStyle=sky;ctx.globalAlpha=light;
        ctx.fillRect(left,y,length,1);
        if(length>5){
          ctx.fillRect(left-3,y+1,2,1);
          ctx.globalAlpha=light*.54;ctx.fillRect(x+2,y-2,length>>1,1);
          if(sway>.37){ctx.globalAlpha=light*(sway+.5);ctx.fillRect(x,y-1,2,1);}
        }
      }
      const focus=(battle.phase==='wait'||battle.phase==='bite')?target():null;
      if(rain)raindrops(time,focus);
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation='destination-in';ctx.drawImage(sample,0,0);
      ctx.globalCompositeOperation='source-over';

      if(focus){
        const {x,y,scale}=focus;
        landed??=time;
        if(battle.nibbleShown)nibble??=time;
        if(battle.phase==='bite')bite??=time;
        const ring=(phase,radius,opacity)=>{
          if(phase<0||phase>=1)return;
          const r=(3+radius*(1-(1-phase)**1.5))/scale;
          const cx=x+(current?direction*phase*6/scale:0);
          ctx.globalAlpha=opacity*(1-phase)**1.25;
          for(let n=0;n<Math.ceil(r*2.5);n++){
            const a=n*TAU/Math.ceil(r*2.5);
            const xx=Math.round(cx+Math.cos(a)*r);
            const yy=Math.round(y+Math.sin(a)*r*.31);
            if(xx<0||xx>=w||yy<0||yy>=h)continue;
            // A tight central ring also works at the edge of a deeply
            // cropped cast. Outer ripples stop before rocks and the shore.
            if(r*scale>13&&!alpha[(yy*w+xx)*4+3])continue;
            ctx.fillStyle=Math.sin(a*3+phase*4)>.15?sky:'#a4e3e3';
            ctx.fillRect(xx,yy,2,1);
          }
        };
        ring((time-landed)/1.68,82,.83);
        ring((time-landed-.22)/1.48,60,.73);
        ring(((time-landed)%1.45)/1.45,24,.55);
        if(nibble!==null)ring((time-nibble)/.8,37,.87);
        if(bite!==null)ring((time-bite)/1.16,61,.96);
        ctx.globalAlpha=1;
      }else landed=nibble=bite=null;
    };
  }

  // The same refracted light reaches three planes: dancing highlights
  // under the surface, slowly diverging shafts and caustics on the bed.
  function underwater(canvas,env,fish,view) {
    const w=384,h=192;
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d'),frame=ctx.createImageData(w,h);
    const rgba=frame.data, wave=new Float32Array(1024), rays=new Float32Array(w);
    for(let i=0;i<1024;i++)wave[i]=Math.sin(TAU*i/1024);
    const jets=[];
    let lastKick=-1;
    return (t,b)=>{
      const cave=b.mountainType==='underground',deep=b.depth==='deep';
      const current=b.waterZone==='river',travel=b.underwaterCamera?.shown||0;
      const open=b.fightMode==='nushi',night=env.period==='night';
      const strength=(cave ? .09:night ? .28:env.weather==='rain' ? .52:env.weather==='cloudy' ? .7:1)*
        (deep ? .43:b.depth==='mid' ? .74:1)*(b.sharkShot ? .15:1);
      const flow=t*(current?1.6:1);
      const offset=travel*40;
      for(let x=0;x<w;x++){
        const u=x+offset;
        const v=wave[(u*6+flow*69)&1023]+.55*wave[(u*22-flow*121)&1023]+.35*wave[(u*49+flow*77)&1023];
        rays[x]=(v+2)**2;
      }
      let i=0;
      for(let y=0;y<h;y++){
        const depth=y/h;
        const spread=1/(1+depth*.84);
        const attenuate=(1-depth)**2;
        const l=wave[(y*75-flow*195)&1023],m=wave[(y*26+flow*156)&1023];
        const bed=depth>.57&&!open&&!deep;
        const z=depth>.57?94/(depth-.35):0;
        const run=z+flow*5,stretch=1/(.6+depth);
        for(let x=0;x<w;x++){
          const beam=rays[Math.round((x-w*.52)*spread+w*.52)];
          let light=beam*attenuate*3.9;
          if(y<21){
            const ripple=l+.67*wave[(x*9+y*119+flow*274)&1023]+.55*wave[(x*28+y*39-flow*154)&1023];
            const crest=wave[(x*7+y*121-flow*232+86*ripple)&1023]
              +.66*wave[(x*31-y*51+flow*114)&1023];
            light+=(12+45*Math.max(0,ripple-.89)+98*Math.max(0,crest-.96))*(1-y/21);
          }else if(bed){
            // Crossed swells refract into curved, changing cusps, flattened
            // with distance. A sine table keeps the per-pixel work bounded.
            const u=(x-w/2)*stretch-offset;
            const warp=wave[(u*14+z*13+flow*97)&1023]*76;
            const a=wave[(u*32+run*11+warp+flow*67)&1023];
            const d=wave[(u*11-run*25+flow*92-warp)&1023];
            const r=wave[(u*23+run*34+flow*56+120*a)&1023];
            const focus=Math.abs(a+.86*d+.62*r);
            if(focus<.24)light+=(.24-focus)*(98+34*(1+m)+12*beam)*clamp((depth-.57)*8);
          }
          rgba[i++]=174;rgba[i++]=249;rgba[i++]=240;rgba[i++]=light*strength;
        }
      }
      ctx.putImageData(frame,0,0);
      // Deterministic rising microbubbles with a glint, shaded rim and
      // transparent core. Faster currents carry them further downstream.
      const bubble=(x,y,size,a)=>{
        x=Math.round(x);y=Math.round(y);
        ctx.fillStyle='#e2ffff';ctx.globalAlpha=a;
        ctx.fillRect(x,y,size,1);
        if(size>1){
          ctx.globalAlpha=a*.52;
          ctx.fillRect(x-1,y+1,1,size-1);ctx.fillRect(x+size,y+1,1,size-1);
          ctx.fillRect(x,y+size,size,1);
          ctx.fillStyle='#174660';ctx.fillRect(x,y+size-1,size,1);
        }
      };
      for(let j=0;j<26;j++){
        const life=(hash(j*5)+t*(.045+.082*hash(j*5+1)))%1;
        const drift=life*(current?85:18)+Math.sin(t*2+j)*2;
        const x=((hash(j*5+2)*w+drift-offset)%w+w)%w;
        bubble(x,h*(1-life),j%7===1?2:1,(.23+hash(j*5+4)*.32)*Math.sin(life*Math.PI));
      }
      if(b.tailKick&&b.phase==='fight'&&!b.sharkShot&&lastKick!==b.swimTick){
        lastKick=b.swimTick;
        const length=fish.offsetWidth*(b.specimenVisualScale||1)/Math.max(1,view.clientWidth);
        const sign=b.facing||1;
        for(let j=0;j<(b.mood?.danger?5:3);j++){
          jets.push({x:w*(b.x/100-.39*length*sign),y:h*b.y/100,
            birth:t,dx:-sign*(15+6*j+5*(b.speed||0)),dy:11+13*hash(lastKick+j*7),side:j%2?1:-1});
        }
      }
      for(let j=jets.length-1;j>=0;j--){
        const p=jets[j],age=t-p.birth;
        if(age>1.1||b.sharkShot){jets.splice(j,1);continue;}
        const x=p.x+p.dx*age*(1-age*.29), y=p.y+p.side*Math.sin(4*age)*4-age*age*p.dy;
        bubble(x,y,age<.38?2:1,.69*(1-age/1.1));
      }
      ctx.globalAlpha=1;
    };
  }

  function layer(id,parent,z){
    const canvas=document.createElement('canvas');
    canvas.id=id;canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;z-index:'+z;
    parent.append(canvas);
    return canvas;
  }
  let active=null;
  function stop(){
    if(!active)return;
    if(active.stripes)active.stripes.hidden=active.wasHidden;
    cancelAnimationFrame(active.frame);
    active.foam?.remove();active.top?.remove();active.deep?.remove();active.fallback?.remove();
    active=null;
  }
  function start(read,level,environment){
    // Preparing tackle and pressing A rebuild the battle object in the same
    // view. Keep the flowing water and its clock across that transition.
    if(active && active.scene===document.getElementById('fishScene') &&
        active.scene.classList.contains('surface-casting') && active.foam &&
        active.kind===document.getElementById('castBackdrop')?.dataset.locale &&
        active.envKey===environment().key && read()?.phase==='cast')return;
    stop();
    if(!root.requestAnimationFrame||!root.CanvasRenderingContext2D||!level())return;
    const scene=document.getElementById('fishScene'),view=document.getElementById('castSurface');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    if(!view||!scene||reduced.matches)return;
    const source=document.getElementById('castBackdrop'),env=environment();
    const state=active={frame:0,scene,envKey:env.key};
    let previous=0,time=0,drawSurface,drawDeep,drawFoam;
    // Ease off on busy devices. Slow frames only reduce redraw frequency,
    // never the speed of the current or the timing of bites and hook sets.
    let lastFrame=0, frameCost=16, slowUntil=0;
    function advanceFoam(){
      if(!drawFoam)return;
      try{drawFoam(time);}
      catch{
        // Restricted canvas reads must leave the original picture playable.
        state.foam.remove();state.foam=null;drawFoam=null;
      }
    }
    function tick(now){
      if(active!==state)return;
      const b=read();
      if(!b||!scene.classList.contains('active')||reduced.matches)return stop();
      state.frame=requestAnimationFrame(tick);
      if(document.hidden||b.pausedAt){lastFrame=previous=0;return;}
      if(lastFrame)frameCost+=.09*(Math.min(80,now-lastFrame)-frameCost);
      lastFrame=now;
      if(frameCost>26)slowUntil=now+1500;
      const intensity=level();
      if(!intensity)return stop();
      const hz=intensity===1||now<slowUntil?8:drawFoam?20:15;
      // Slice initial flow calculation across display frames even at low
      // detail, without forcing extra draws of the regular wave layer.
      if(now-previous<1000/hz-1){
        if(state.foam?.hidden&&!document.querySelector('.modal.open'))advanceFoam();
        return;
      }
      if(document.querySelector('.modal.open')){previous=now;return;}
      if(previous)time+=Math.min(.2,(now-previous)*.001);
      previous=now;
      if(scene.classList.contains('surface-casting')){
        if(!state.top){
          const motion=view.querySelector('.scenery-motion');
          const kind=source.dataset.locale;
          // A repeat cast can retain the previous overlay's locale while
          // its new background is still a CSS placeholder. Sampling now
          // would cache an empty mask for the entire cast, leaving rain only.
          const placeholder=source.style.backgroundImage && source.style.backgroundImage!=='none';
          if(motion?.dataset.scene!=='surface-'+kind||!source.width||!source.height||placeholder){
            // A local WebView may allow CSS artwork but reject its conversion
            // into pixel layers. The small inner mask still animates meanwhile.
            if(placeholder && shapes[kind] && time>.4 && source.width && source.height){
              if(!state.fallback){
                state.fallback=layer('castWaterDetail',view,2);
                try{state.skim=surface(state.fallback,source,kind,env,view,true);}
                catch{state.fallback.hidden=true;}
              }
              state.fallback.style.opacity=intensity===1?'.55':'1';
              state.skim?.(time,b);
            }
            return;
          }
          state.fallback?.remove();state.fallback=state.skim=null;
          state.kind=kind;
          if(root.ShuStreamFoam?.supported(kind)){
            state.foam=layer('streamWhitewater',view,2);
            try{
              drawFoam=root.ShuStreamFoam.create(state.foam,source,kind,env,true);
            }catch{
              state.foam.remove();state.foam=null;
            }
          }else if(shapes[kind]){
            state.foam=layer('castBreakers',view,2);
            try{
              drawFoam=breakers(state.foam,source,kind,env);
            }catch{
              state.foam.remove();state.foam=null;
            }
          }
          state.top=layer('castWaterDetail',view,2);
          try {
            drawSurface=surface(state.top,source,kind,env,view);
          } catch {
            // A restricted canvas read must never prevent a cast or bite.
            state.top.hidden=true;
          }
        }
        if(state.topOpacity!==intensity){
          state.topOpacity=intensity;state.top.style.opacity=intensity===1?'.55':'1';
          if(state.foam)state.foam.style.opacity=state.top.style.opacity;
        }
        advanceFoam();
        drawSurface?.(time,b);
      }else{
        state.fallback?.remove();state.fallback=state.skim=null;
        if(state.foam){state.foam.remove();state.foam=null;drawFoam=null;}
        if(state.top){state.top.remove();state.top=null;drawSurface=null;}
        if(!state.deep){
          state.deep=layer('underwaterDetail',scene.querySelector('.underwater-backdrop'),3);
          // The legacy CSS surface is a uniform comb of horizontal bars.
          // Keep it as the fallback when this dynamic surface is off.
          state.stripes=scene.querySelector('#lureWaterWorld > .surface');
          if(state.stripes){state.wasHidden=state.stripes.hidden;state.stripes.hidden=true;}
          drawDeep=underwater(state.deep,env,document.getElementById('battleFish'),scene);
        }
        if(state.deepOpacity!==intensity){state.deepOpacity=intensity;state.deep.style.opacity=intensity===1?'.5':'1';}
        drawDeep(time,b);
      }
    }
    state.frame=requestAnimationFrame(tick);
  }
  if(typeof module==='object'&&module.exports)module.exports={surface,underwater,breakers};
  else root.ShuFishingWater={start,stop};
})(globalThis);
