// Fish signature move reveal. The fight clock owns both the start and the
// deadline. Cycling the HUD, pausing or holding a button cannot replay a cue.
(function(root){
  'use strict';
  const palettes={
    stream:['#011632','#006595','#26efff','#fff8c6'],
    shark:['#080d36','#2741a5','#83cfff','#fff2a9'],
    lord:['#150936','#611ba0','#ed9cff','#ffea8c'],
    abyss:['#180821','#940e34','#ff5939','#ffe48b']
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
    @media(prefers-reduced-motion:reduce){#rodCutin{display:none!important}}
  `;

  function layer(parent,name,w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;c.className='cut-'+name;parent.append(c);
    return c.getContext('2d');
  }
  function mount(scene){
    const style=document.createElement('style');style.textContent=css;document.head.append(style);
    const wrap=document.createElement('div'),band=document.createElement('div');
    wrap.id='rodCutin';wrap.hidden=true;wrap.setAttribute('aria-hidden','true');
    band.className='cut-band';wrap.append(band);scene.append(wrap);
    return {wrap,band,base:layer(band,'base',960,180),face:layer(band,'face',640,240),
      spray:layer(band,'spray',1080,180),words:layer(band,'words',1600,300)};
  }
  function polygon(c,fill,...points){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fillStyle=fill;c.fill();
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

  function lettering(c,name,move,abyss,theme){
    c.clearRect(0,0,1600,300);c.save();
    const mid=1122;
    c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
    const width=Math.min(798,Math.max(490,move.length*132));
    const seal=abyss?'奥義':'必殺';
    c.font='900 44px sans-serif';
    const labelWidth=Math.min(590,c.measureText(name).width);
    const left=mid-(labelWidth+138)/2;
    for(const dir of [-1,1]){
      const x=mid+dir*((labelWidth+138)/2+8);
      polygon(c,theme[3],x,59,x+dir*110,62,x,65);
      polygon(c,theme[3],x+dir*13,56,x+dir*20,62,x+dir*13,68,x+dir*6,62);
    }
    c.save();c.translate(left+54,61);c.transform(1,0,-.14,1,0,0);
    c.fillStyle='#bd1a19';c.fillRect(-56,-29,112,58);
    c.strokeStyle='#ffda93';c.lineWidth=3;c.strokeRect(-53,-26,106,52);
    c.fillStyle='#fffae1';c.font='900 39px serif';c.fillText(seal,0,-1);c.restore();
    c.strokeStyle='#000d21';c.lineWidth=9;c.strokeText(name,left+130+labelWidth/2,60,labelWidth);
    c.fillStyle='#fff8df';c.fillText(name,left+130+labelWidth/2,60,labelWidth);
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
  function portrait(ctx,art,resolve,abyss,palette){
    const src=document.createElement('canvas');
    src.width=448;src.height=224;
    const c=src.getContext('2d',{willReadFrequently:true});
    const ready=im=>im?.complete&&im.naturalWidth>0;
    const jaws=abyss&&resolve(root.ShuWhiteShark.lordAtlas);
    if(ready(jaws)){
      src.width=src.height=256;
      c.setTransform(2,0,0,2,-320,-184);
      root.ShuWhiteShark.drawLordHead(c,1,jaws);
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
    const scale=ready(jaws)?300/h:Math.min(5.6,Math.max(275/h,535/w));
    ctx.clearRect(0,0,640,240);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    const right=ready(jaws)?350+w*scale/2:559;
    ctx.translate(right,125);ctx.rotate(ready(jaws)?0:-.07);
    ctx.shadowColor=palette[2];ctx.shadowBlur=12;ctx.shadowOffsetX=6;
    ctx.drawImage(src,sx,sy,w,h,-w*scale,-h*scale*.5,w*scale,h*scale);
    ctx.restore();
    return true;
  }

  // Only the opening signature and the first vortex at 5 m earn a banner.
  // No extra fight ticks, locks, damage, or time taken from the "just" cue.
  function reveal(d){
    if(d.phase==='final'&&d.attempt===0&&d.finale)return 'abyss';
    if(d.phase==='tell'&&d.event==='species'&&d.cycle===1&&d.part===0&&
       !d.answer&&!d.missed&&d.progress<d.justStart)return 'species';
    return null;
  }
  function create(resolve,variant){
    let view,duel,active,seen=0;
    function hide(){
      if(view)view.wrap.hidden=true;
      active=null;
    }
    function close(){hide();duel=null;seen=0;}
    function sync(b,level,name){
      const d=b.rodDuel;
      if(duel!==d){close();duel=d;}
      const kind=reveal(d),abyss=kind==='abyss',bit=abyss?2:1;
      if(active&&(!level||b.pausedAt||kind!==active.kind||d.elapsed>=active.end))hide();
      if(!kind||(seen&bit)||d.elapsed!==0)return;
      seen|=bit;
      if(!level||b.pausedAt||document.hidden)return;
      // Optional artwork must never block a normal arrow or the game clock.
      try{
        if(!view)view=mount(document.getElementById('fishScene'));
        const id=b.f.id;
        const key=abyss?'abyss':id==='kurouzu'||root.ShuRegional.legendary(id)?'lord':
          root.ShuAquariumMutations.isShark(id)?'shark':'stream';
        const palette=palettes[key];
        if(!portrait(view.face,variant(id),resolve,abyss,palette))return;
        const move=abyss?'黒潮大渦':d.name;
        paintSea(view.base,view.spray,palette,abyss);
        lettering(view.words,name,move,abyss,palette);
        active={kind,end:abyss?13:Math.min(9,Math.round(d.duration*d.justStart))};
        const wrap=view.wrap;
        wrap.dataset.fx=level;wrap.dataset.theme=key;wrap.dataset.move=move;
        wrap.style.setProperty('--span',active.end*120+'ms');
        wrap.style.setProperty('--foam',palette[2]);
        wrap.hidden=false;
        return abyss?'abyssCutin':'cutin';
      }catch(error){
        hide();
        console.warn('Skipping rod move artwork',error);
      }
    }
    return {sync,hide,close};
  }
  const api=Object.freeze({create,reveal});
  root.ShuRodCutin=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
