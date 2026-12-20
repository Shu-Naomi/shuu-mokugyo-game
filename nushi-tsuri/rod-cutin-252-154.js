// Fish signature move reveal. The fight clock owns both the start and the
// deadline. Cycling the HUD, pausing or holding a button cannot replay a cue.
(function(root){
  'use strict';
  const palettes={
    stream:['#011632','#006595','#26efff','#fff8c6'],
    shark:['#080d36','#2741a5','#83cfff','#fff2a9'],
    lord:['#150936','#611ba0','#ed9cff','#ffea8c'],
    tempest:['#0b0729','#3927a4','#57fcf7','#fdf6ae'],
    wrath:['#180315','#861538','#ff3351','#ffd767'],
    abyss:['#08031b','#750c26','#ff5b33','#ffea8b'],
    dawn:['#071335','#345588','#ffbb44','#ffffcf']
  };
  const css=`
    #rodCutin{position:absolute;inset:0;z-index:7;pointer-events:none;overflow:hidden;isolation:isolate}
    #rodCutin[hidden]{display:none!important}
    #rodCutin::before{content:"";position:absolute;inset:0;background:linear-gradient(#0103180d,#010514bb 37%,#01051488 59%,transparent 90%)}
    #rodCutin .cut-band{position:absolute;top:41%;width:100%;height:min(41%,21vw);
      transform:translateY(-50%) skewY(-2.3deg);background:#080d23;
      border-block:2px solid #fff6bf;box-shadow:0 -2px #14091e,0 3px #0c0a21,0 0 14px var(--foam);
      overflow:hidden}
    #rodCutin canvas{position:absolute;display:block;inset:0;width:100%;height:100%;pointer-events:none}
    #rodCutin .cut-face{width:47%;image-rendering:pixelated;transform-origin:73% 50%}
    #rodCutin .cut-spray{width:114%;left:-4%}
    #rodCutin .cut-words{transform-origin:70% 56%}
    #rodCutin .cut-band::after{content:"";position:absolute;inset:0;
      background:linear-gradient(110deg,transparent 41%,#fff4,transparent 57%);transform:translateX(85%)}
    #rodCutin[data-fx="2"]{animation:rod-slice var(--span) linear both}
    #rodCutin[data-fx="2"] .cut-face{animation:rod-lunge var(--span) ease-out both}
    #rodCutin[data-fx="2"] .cut-words{animation:rod-stamp var(--span) ease-out both}
    #rodCutin[data-fx="2"] .cut-spray{animation:rod-foam var(--span) linear both}
    #rodCutin[data-fx="2"] .cut-band::after{animation:rod-polish var(--span) ease-out both}
    /* Show the contact and first spray before revealing the victory portrait. */
    #rodCutin[data-fx="2"][data-theme=dawn],
    #rodCutin[data-fx="2"][data-theme=dawn] canvas,
    #rodCutin[data-fx="2"][data-theme=dawn] .cut-band::after{animation-delay:360ms}
    @keyframes rod-slice{
      0%{clip-path:polygon(0 48%,100% 36%,100% 36%,0 48%)}
      12%,83%{clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}
      100%{clip-path:polygon(0 48%,100% 36%,100% 36%,0 48%)}
    }
    @keyframes rod-lunge{
      0%{transform:translateX(-43%) scale(.8)}
      16%{transform:translateX(1%) scale(1.045)}
      26%{transform:scale(1)}
      87%{transform:translateX(2%) scale(1.11)}
      100%{transform:translateX(13%) scale(1.18)}
    }
    @keyframes rod-stamp{
      0%,7%{transform:translateX(28%) scale(1.7);opacity:0}
      16%{transform:scale(.95);opacity:1}
      24%,86%{transform:scale(1)}
      100%{transform:translateX(-8%);opacity:.5}
    }
    @keyframes rod-polish{0%,15%{transform:translateX(-72%)}70%,100%{transform:translateX(76%)}}
    @keyframes rod-foam{from{transform:translateX(3%)}to{transform:translateX(-8%)}}
    #rodCutin[data-theme="tempest"] .cut-band{transform:translateY(-50%) skewY(2.1deg)}
    #rodCutin[data-theme="wrath"] .cut-band{height:min(46%,23vw);border-color:#ffdcc8}
    #rodCutin[data-theme="dawn"] .cut-band{
      transform:translateY(-50%);height:min(44%,21vw);border:0;
      border-block:3px double #ffed92;box-shadow:0 0 18px #fe9616b3}
    #rodCutin[data-theme="dawn"][data-fx="2"],
    #rodCutin[data-theme="dawn"][data-fx="2"] canvas,
    #rodCutin[data-theme="dawn"][data-fx="2"] .cut-band::after{animation-delay:.24s}
    /* Keep the world effect behind both the swimming sprite and the HUD. */
    #rodTrench{position:absolute;inset:0;z-index:2;overflow:hidden;pointer-events:none;
      background:radial-gradient(ellipse at 50% 41%,#1d458a1c,#08062875 64%,#0b021dba)}
    #rodTrench[hidden]{display:none!important}
    #rodTrench[data-depth="3"]{background:radial-gradient(ellipse at 50% 41%,#10071c44,#10041dba 45%,#4e011c99 77%,#06000bdf)}
    #rodTrench[data-depth="4"]{background:radial-gradient(ellipse at 50% 41%,#0f061424,#4c082ea3 55%,#070310f6)}
    #rodTrench[data-depth="5"]{background:radial-gradient(ellipse at 50% 41%,#fff6bc81,#ffbc3452 34%,#05164199 78%)}
    #rodTrench .cut-whorl{position:absolute;left:50%;top:41%;width:min(125%,215vh);height:auto;
      pointer-events:none;transform:translate(-50%,-50%);opacity:.3}
    #rodTrench[data-depth="4"] .cut-whorl{opacity:.76}
    #rodTrench[data-depth="5"] .cut-whorl{opacity:.64}
    #rodTrench[data-fx="2"] .cut-whorl{transition:transform .12s linear}
    @media(prefers-reduced-motion:reduce){#rodCutin,#rodTrench{display:none!important}}
  `;

  function layer(parent,name,w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;c.className='cut-'+name;parent.append(c);
    return c.getContext('2d');
  }
  function mount(scene){
    const style=document.createElement('style');style.textContent=css;document.head.append(style);
    const trench=document.createElement('div');
    trench.id='rodTrench';trench.hidden=true;trench.setAttribute('aria-hidden','true');scene.append(trench);
    const wrap=document.createElement('div'),band=document.createElement('div');
    wrap.id='rodCutin';wrap.hidden=true;wrap.setAttribute('aria-hidden','true');
    band.className='cut-band';wrap.append(band);scene.append(wrap);
    return {wrap,band,trench,base:layer(band,'base',960,180),face:layer(band,'face',640,240),
      spray:layer(band,'spray',1080,180),words:layer(band,'words',1600,300)};
  }
  function polygon(c,fill,...points){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fillStyle=fill;c.fill();
  }
  // Socket path on the authored black shark turn sheet, sampled in its
  // 448x224 fight coordinates. The second eye appears only as the snout
  // turns towards us. Draw in sprite space, including the double-size jaw
  // sheet, so the glints follow the same roll, mirroring and dive as the hook.
  const nearEye=[[0,351,125],[4,340,125],[8,330,127],[16,308,129],[24,277,133],
    [32,246,136],[36,226,137],[40,208,137],[45,191,138],[46,188,138],[47,182,139],[48,178,140]];
  function glare(c,cells,frame,gold=false,quiet=false,finish=false){
    const i=cells===7?Math.round(Math.max(0,Math.min(6,frame))*16):0;
    const yaw=Math.min(i,96-i);
    const j=nearEye.findIndex(row=>row[0]>=yaw);
    if(j<0)return;
    const [a,x,y]=nearEye[Math.max(0,j-1)],[b,u,v]=nearEye[j],t=(yaw-a)/(b-a||1);
    const k=c.canvas.width/448;
    c.save();c.scale(k,k);
    if(i>48){c.translate(448,0);c.scale(-1,1);}
    function kindle(cx,cy){
      if(gold&&quiet){
        polygon(c,'#ffdc55',cx-11,cy,cx,cy-7,cx+11,cy,cx,cy+7);
        c.fillStyle='#fffde6';c.fillRect(cx-3,cy-3,6,6);
        return;
      }
      if(gold){
        const sun=c.createRadialGradient(cx,cy,0,cx,cy,30);
        sun.addColorStop(0,'#fffbd9');sun.addColorStop(.18,'#ffc94bdb');
        sun.addColorStop(.48,'#ff942374');sun.addColorStop(1,'#ffa31100');
        c.fillStyle=sun;c.fillRect(cx-30,cy-30,60,60);
        polygon(c,'#ffe16e',cx-42,cy+2,cx,cy-4,cx+38,cy-2,cx,cy+4);
        polygon(c,'#fffde6',cx,cy-19,cx+3,cy-3,cx+18,cy,cx+3,cy+3,cx,cy+19,cx-3,cy+3,cx-18,cy,cx-3,cy-3);
        return;
      }
      if(finish){
        polygon(c,'#ff3633cc',cx-52,cy+2,cx,cy-5,cx+44,cy-2,cx,cy+5);
        polygon(c,'#ff8778',cx,cy-14,cx+4,cy,cx,cy+14,cx-4,cy);
      }
      const bloom=c.createRadialGradient(cx,cy,0,cx,cy,18);
      bloom.addColorStop(0,'#ff1500');bloom.addColorStop(.26,'#fc1012a9');bloom.addColorStop(1,'#ff003300');
      c.fillStyle=bloom;c.fillRect(cx-18,cy-18,36,36);
      polygon(c,'#ff3723b8',cx-25,cy-1,cx,cy-2,cx+20,cy+1,cx,cy+2);
      polygon(c,'#fff9be',cx-4,cy-1.4,cx+3,cy,cx-1,cy+1.5);
    }
    kindle(x+(u-x)*t,y+(v-y)*t);
    if(yaw>=45)kindle([276,273,272,270][yaw-45],y+(v-y)*t);
    c.restore();
  }
  // Paint the tide once per depth. Reuse that plate on the fight clock;
  // neither a second timer nor a particle loop can run while paused.
  function current(view,d,level){
    const {trench}=view;
    const depth=d.phase==='victory'?5:d.finale||d.phase==='finish'?4:d.stage;
    if(!level||!d.boss||!(depth>=2)){trench.hidden=true;return;}
    const c=view.whorl||(view.whorl=layer(trench,'whorl',640,640));
    if(+trench.dataset.depth!==depth){
      const palette=[null,null,palettes.tempest,palettes.wrath,palettes.abyss,palettes.dawn][depth];
      c.clearRect(0,0,640,640);c.save();c.translate(320,320);
      for(let n=0;n<84;n++){
        const radius=53+(n*71)%201,start=n*2.4,span=.16+(n%9)*.17;
        c.globalAlpha=.14+(n%5)*.09;
        c.beginPath();
        for(let i=0;i<=48;i++){
          const t=i/48,a=start+span*t,r=radius+t*54;
          c.lineTo(r*Math.cos(a),r*Math.sin(a));
        }
        for(let i=48;i>=0;i--){
          const t=i/48,a=start+span*t,r=radius+t*54+(1+(n%8)**2*.24)*Math.sin(Math.PI*t);
          c.lineTo(r*Math.cos(a),r*Math.sin(a));
        }
        c.fillStyle=palette[n%4===3?3:n%3===0?1:2];c.fill();
      }
      for(let i=0;i<240;i++){
        const a=i*2.4,r=47+i*67%262,x=r*Math.cos(a),y=r*Math.sin(a);
        c.globalAlpha=.15+i%8*.1;
        polygon(c,palette[i%3?2:3],x-1,y,x,y-1-i%4,x+2,y,x,y+1);
      }
      c.restore();trench.dataset.depth=depth;
    }
    trench.dataset.fx=level;
    if(c.canvas.style&&level===2){
      const p=d.phase==='final'?Math.min(1,d.progress*1.6):0;
      const angle=-d.tick*1.1-p*46;
      c.canvas.style.transform='translate(-50%,-50%) rotate('+angle+'deg) scale('+(1+p*.35)+')';
    }else if(c.canvas.style)c.canvas.style.transform='';
    trench.hidden=false;
  }
  // A local sequence keeps visual variation separate from fishing rolls.
  function paintSea(c,spray,palette,abyss){
    let seed=925;
    function rnd(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296;}
    const [deep,blue,cyan,ice]=palette;
    const glow=c.createRadialGradient(302,95,4,302,95,445);
    glow.addColorStop(0,'#fff');glow.addColorStop(.23,cyan);glow.addColorStop(.57,blue);glow.addColorStop(1,deep);
    c.fillStyle=glow;c.fillRect(0,0,960,180);
    for(let i=0;i<165;i++){
      const x=rnd()*1080,y=rnd()*180,w=45+rnd()*358,h=rnd()**3*8+.5;
      c.globalAlpha=.05+rnd()*.45;
      polygon(c,[deep,cyan,ice,blue][i%4],x-w,y+(y-90)*.24,x,y-h,x+24,y,x-65,y+h*.4);
    }
    c.globalAlpha=1;
    // Ink edge behind the kanji; keep the portrait side luminous.
    polygon(c,deep+'ea',398,165,478,9,960,19,960,153,486,176);
    for(let i=0;i<42;i++){
      const x=430+rnd()*110,y=rnd()*186;
      polygon(c,i%4?deep:blue,x,y-15,x+255,y-26,x-62-rnd()*60,y+9);
    }
    if(abyss){
      for(let i=0;i<6;i++){
        const x=20+rnd()*890;
        polygon(c,cyan+'cc',x,0,x-46,71,x-21,61,x-120,180,x-54,77,x-79,88);
      }
    }
    // Flat-topped foam curls with a second, darker wave under the crest.
    for(const [x,y,size] of [[259,190,1.2],[50,161,.86],[850,186,.9],[930,140,.55]]){
      c.save();c.translate(x,y);c.scale(size,size);
      for(const [color,dy] of [[cyan,0],[blue,5],[deep,11]]){
        c.save();c.translate(0,dy);
        c.beginPath();c.moveTo(-130,18);c.bezierCurveTo(30,12,39,-122,116,-77);
        c.quadraticCurveTo(78,-85,73,-57);c.quadraticCurveTo(84,-75,99,-62);
        c.bezierCurveTo(51,-63,71,4,0,19);c.fillStyle=color;c.fill();c.restore();
      }
      c.restore();
    }
    spray.clearRect(0,0,1080,180);
    for(let i=0;i<130;i++){
      const x=rnd()*1080,y=rnd()*180;
      if(y>21&&y<155&&x>540&&x<960)continue;
      if(x>245&&x<490&&y>33&&y<133)continue;
      const r=.6+rnd()**2*3;
      spray.globalAlpha=.28+rnd()*.72;
      if(i%4===0)polygon(spray,i%8?cyan:ice,x-62*r,y+r,x,y,x+5,y+.4*r);
      else polygon(spray,i%3?'#fff':cyan,x,y-r,x+r*1.6,y,x-r*1.5,y+r*1.4,x-r,y);
    }
    spray.globalAlpha=1;
    for(const [x,y,r] of [[112,37,10],[449,134,12],[506,45,7],[1032,104,14],[791,12,7]]){
      polygon(spray,'#fffbd9',x,y-r,x+2,y-2,x+r*1.6,y,x+2,y+2,x,y+r,x-2,y+2,x-r*1.6,y,x-2,y-2);
    }
  }

  function lettering(c,name,move,abyss,theme,seal){
    c.clearRect(0,0,1600,300);c.save();
    const mid=1122;
    c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
    const width=Math.min(798,Math.max(490,move.length*132));
    const badge=seal.length*44+24;
    c.font='900 44px sans-serif';
    const labelWidth=Math.min(590,c.measureText(name).width);
    const left=mid-(labelWidth+badge+26)/2;
    for(const dir of [-1,1]){
      const x=mid+dir*((labelWidth+badge+26)/2+8);
      polygon(c,theme[3],x,59,x+dir*110,62,x,65);
      polygon(c,theme[3],x+dir*13,56,x+dir*20,62,x+dir*13,68,x+dir*6,62);
    }
    c.save();c.translate(left+badge/2,61);c.transform(1,0,-.14,1,0,0);
    c.fillStyle=theme===palettes.dawn?'#164570':'#bd1a19';c.fillRect(-badge/2,-29,badge,58);
    c.strokeStyle='#ffda93';c.lineWidth=3;c.strokeRect(3-badge/2,-26,badge-6,52);
    c.fillStyle='#fffae1';c.font='900 39px serif';c.fillText(seal,0,-1);c.restore();
    c.strokeStyle='#000d21';c.lineWidth=9;c.strokeText(name,left+badge+18+labelWidth/2,60,labelWidth);
    c.fillStyle='#fff8df';c.fillText(name,left+badge+18+labelWidth/2,60,labelWidth);
    c.translate(mid,181);c.transform(1,-.023,-.16,1,0,0);
    const gold=c.createLinearGradient(0,-69,0,69);
    for(const [pos,color] of [[0,'#fffdeb'],[.33,'#fff9aa'],[.52,'#ffdf52'],[.56,'#ffb11b'],[.94,'#ff7619'],[1,'#ffe796']])gold.addColorStop(pos,color);
    c.font='900 136px "Yu Mincho","Noto Serif CJK JP",serif';
    for(const [line,color,y] of [[23,'#040415',9],[16,abyss?'#b0140e':'#452140',4],[11,'#170d20',0],[3,'#fff6ce',0]]){
      c.strokeStyle=color;c.lineWidth=line;c.strokeText(move,0,y,width);
    }
    c.fillStyle=gold;c.fillText(move,0,0,width);c.restore();
  }

  function silhouette(canvas){
    const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d');
    const bytes=ctx.getImageData(0,0,w,h).data;
    let x0=w,y0=h,x1=-1,y1=-1;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(bytes[4*(y*w+x)+3]<48)continue;
      if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y;
    }
    if(x1>=x0)return [x0,y0,x1+1-x0,y1+1-y0];
  }
  function portrait(ctx,art,resolve,abyss,palette,kind){
    const src=document.createElement('canvas');
    src.width=448;src.height=224;
    const c=src.getContext('2d',{willReadFrequently:true});
    const ready=im=>im?.complete&&im.naturalWidth>0;
    const jaws=abyss&&resolve(root.ShuWhiteShark.lordAtlas);
    if(ready(jaws)){
      src.width=src.height=256;
      c.setTransform(2,0,0,2,-320,-184);
      root.ShuWhiteShark.drawLordHead(c,kind==='tempest'?.23:kind==='wrath'?.72:1,jaws);
      if(kind==='wrath'||kind==='abyss'){
        c.setTransform(2,0,0,2,-320,-184);
        for(const x of [178,270]){
          const glow=c.createRadialGradient(x,140,1,x,140,22);
          glow.addColorStop(0,'#ff4215');glow.addColorStop(1,'#ee000000');
          c.fillStyle=glow;c.fillRect(x-22,118,44,44);
          polygon(c,'#ff1806c9',x-27,140,x,137,x+28,140,x,143);
          polygon(c,'#fff8b8',x-6,139,x+6,140,x,141.6);
        }
        c.resetTransform();
      }
    }else if(root.ShuRiverFish.supports(art)){
      root.ShuRiverFish.draw(c,art,{portrait:true});
    }else{
      const images=root.ShuFishArt.assets(art).map(resolve);
      if(!images.every(ready))return false;
      if(root.ShuFishArt.draw(c,images[0],art,7,0,resolve)===false)return false;
    }
    const bounds=silhouette(src);
    if(!bounds)return false;
    const [sx,sy,w,h]=bounds;
    const trophy=kind==='victory';
    const scale=trophy?Math.min(214/h,486/w):ready(jaws)?300/h:Math.min(5.6,Math.max(275/h,535/w));
    ctx.clearRect(0,0,640,240);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    const right=trophy?310+w*scale/2:ready(jaws)?350+w*scale/2:559;
    ctx.translate(right,125);ctx.rotate(ready(jaws)?0:trophy?-.15:-.07);
    ctx.shadowColor=palette[2];ctx.shadowBlur=12;ctx.shadowOffsetX=6;
    ctx.drawImage(src,sx,sy,w,h,-w*scale,-h*scale*.5,w*scale,h*scale);
    ctx.restore();
    if(trophy){
      // A gilt rim on the actual catch silhouette, over a sunrise medal.
      ctx.save();ctx.globalCompositeOperation='source-atop';
      const gold=ctx.createLinearGradient(0,45,0,227);
      gold.addColorStop(0,'#fffabebb');gold.addColorStop(.4,'#fcbb3944');gold.addColorStop(.93,'#f8920dbb');
      ctx.fillStyle=gold;ctx.fillRect(0,0,640,240);ctx.restore();
      ctx.save();ctx.globalCompositeOperation='destination-over';ctx.translate(310,126);
      const sun=ctx.createRadialGradient(0,0,0,0,0,152);
      sun.addColorStop(0,'#ffffd4');sun.addColorStop(.85,'#ffe05e');sun.addColorStop(1,'#ff9c1f00');
      ctx.fillStyle=sun;ctx.fillRect(-152,-152,304,304);
      for(let i=0;i<36;i++){
        ctx.rotate(Math.PI/18);
        polygon(ctx,i%2?'#ffc01fbd':'#fff6adb8',133,-6,168+i%3*34,0,133,6);
      }
      ctx.strokeStyle='#fff1aa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,144,0,Math.PI*2);ctx.stroke();
      ctx.restore();
    }
    return true;
  }

  // The duel selects the move. The banner may only use free presentation
  // time or the part of a tell *before* its first perfect-guard tick.
  function reveal(d){
    if(d.phase==='shift')return d.boss?(d.stage===3?'wrath':'tempest'):'awaken';
    if(d.phase==='victory'&&d.boss)return 'victory';
    if(d.phase==='final'&&d.attempt===0&&d.finale)return 'abyss';
    if(d.phase==='tell'&&d.part===0&&!d.answer&&!d.missed&&d.progress<d.justStart){
      if(d.event==='species'&&d.cycle===1)return 'species';
      if(d.event==='maelstrom'&&d.boss&&Math.round(d.duration*d.justStart)>=5)return 'maelstrom';
    }
    return null;
  }
  const seals={species:'必殺',awaken:'覚醒',tempest:'第二形態',wrath:'最終形態',
    maelstrom:'奥義',abyss:'大奥義',victory:'勝利'};
  const themes={tempest:'tempest',wrath:'wrath',maelstrom:'tempest',abyss:'abyss',victory:'dawn'};
  const stings={species:'cutin',awaken:'cutin',tempest:'abyssCutin',wrath:'abyssCutin',
    maelstrom:'abyssCutin',abyss:'abyss',victory:'victory'};
  function create(resolve,variant){
    let view,duel,active;
    const seen=new Set();
    function dismiss(){
      if(view)view.wrap.hidden=true;
      active=null;
    }
    function hide(){
      dismiss();
      if(view)view.trench.hidden=true;
    }
    function close(){hide();duel=null;seen.clear();}
    function sync(b,level,name){
      const d=b.rodDuel;
      if(duel!==d){close();duel=d;}
      const kind=reveal(d);
      if(active&&(kind!==active.kind||d.elapsed>=active.end))dismiss();
      const first=kind&&!seen.has(kind)&&d.elapsed===0;
      if(first)seen.add(kind);
      if(!level||b.pausedAt||document.hidden){hide();return;}
      if(!first&&!(d.boss&&d.stage>=2))return;
      // Optional artwork must never block an arrow, gesture or fight tick.
      try{
        if(!view)view=mount(document.getElementById('fishScene'));
        if(d.boss)current(view,d,level);
        if(!first)return;
        const id=b.f.id;
        const key=themes[kind]||(id==='kurouzu'||root.ShuRegional.legendary(id)?'lord':
          root.ShuAquariumMutations.isShark(id)?'shark':'stream');
        const palette=palettes[key];
        const front=kind==='abyss'||kind==='tempest'||kind==='wrath';
        if(!portrait(view.face,variant(id),resolve,front,palette,kind))return;
        const move=kind==='victory'?'黒渦を制した！':kind==='abyss'?'深淵喰らい':
          kind==='maelstrom'?'黒潮大渦':d.name;
        paintSea(view.base,view.spray,palette,front);
        lettering(view.words,kind==='victory'?'潮目のぬし':name,move,front, palette,seals[kind]);
        const end=d.phase==='tell'?(d.leadTicks||Math.min(9,Math.round(d.duration*d.justStart))):
          kind==='abyss'?8:d.duration-1;
        active={kind,end};
        const wrap=view.wrap;
        wrap.dataset.fx=level;wrap.dataset.theme=key;wrap.dataset.move=move;
        wrap.style.setProperty('--span',(end-(kind==='victory'?5:0))*120+'ms');
        wrap.style.setProperty('--foam',palette[2]);
        wrap.hidden=false;
        return stings[kind];
      }catch(error){
        hide();
        console.warn('Skipping rod move artwork',error);
      }
    }
    return {sync,hide,close};
  }
  const api=Object.freeze({create,reveal,glare});
  root.ShuRodCutin=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
